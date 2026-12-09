from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from decimal import Decimal
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

from django.core.management import CommandError, call_command
from django.db import IntegrityError, connections, transaction
from django.test import Client, TestCase, TransactionTestCase
from django.urls import reverse
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIClient

from deposits.models import DepositMethod
from investments.models import InvestmentPlan
from ledger.models import Entry
from ledger.operations import advance_investment, deposit_request, deposit_transition, invest_request, withdraw_request, withdraw_transition
from ledger.services import balance, wallet_for
from users.models import User
from wallets.models import Wallet
from withdrawals.models import WithdrawalMethod
from .models import Commission, CommissionRate, Referral

D = Decimal


def member(name):
    user = User.objects.create_user(username=name, email=f"{name}@example.test")
    Wallet.open_for(user)
    return user


def api_for(user):
    client = APIClient()
    client.force_authenticate(user)
    return client


def configure_rates():
    for kind in Commission.Kind.values:
        CommissionRate.objects.update_or_create(kind=kind, defaults={"percent": D("1.5")})


class ReferralCommissionTests(TestCase):
    def setUp(self):
        configure_rates()
        self.direct = member("direct")
        self.referrer = member("referrer")
        self.ancestor = member("ancestor")
        self.relation = Referral.objects.create(referrer=self.referrer, referred=self.direct)
        Referral.objects.create(referrer=self.ancestor, referred=self.referrer)
        self.deposit_method = DepositMethod.objects.create(name="Fictional deposit", code="fixture")
        self.plan = InvestmentPlan.objects.create(name="Fictional", minimum=D("1"), maximum=D("1000"),
                                                   duration_days=2, illustrative_rate=D("10"))

    def deposit(self, value):
        record = deposit_request(self.direct, uuid4(), D(value), self.deposit_method)
        deposit_transition(record.pk, "confirmed")
        return record

    def test_direct_only_commission_events_and_referral_wallet(self):
        deposit = self.deposit("1000")
        deposit_transition(deposit.pk, "confirmed")
        key = uuid4()
        investment = invest_request(self.direct, key, D("400"), self.plan)
        self.assertEqual(invest_request(self.direct, key, D("400"), self.plan), investment)
        with self.assertRaises(ValidationError):
            invest_request(self.direct, uuid4(), D("800"), self.plan)
        self.assertTrue(advance_investment(investment.pk, investment.matures_at))
        self.assertFalse(advance_investment(investment.pk, investment.matures_at))
        amounts = {"deposit": D("15"), "investment": D("6"), "interest": D("0.6")}
        client = api_for(self.referrer)
        for kind, expected in amounts.items():
            commission = Commission.objects.get(kind=kind)
            self.assertEqual(commission.level, 1)
            self.assertEqual(commission.percent, D("1.5"))
            self.assertEqual(commission.entry.amount, expected)
            self.assertEqual(commission.entry.credit.user_id, self.referrer.pk)
            self.assertEqual(commission.source_entry.credit.user_id, self.direct.pk)
            rows = client.get(f"/api/referrals/commissions/?kind={kind}").data["results"]
            self.assertEqual([(row["source"], D(row["amount"])) for row in rows], [("direct", expected)])
        referral_wallet = wallet_for(self.referrer, Wallet.Kind.REFERRAL)
        self.assertEqual(balance(referral_wallet), D("21.6"))
        self.assertEqual(D(client.get("/api/dashboard/").data["referral_earnings"]), D("21.6"))
        for user in (self.ancestor, self.direct):
            other = api_for(user)
            self.assertEqual(other.get("/api/referrals/commissions/").data["count"], 0)
            self.assertEqual(balance(wallet_for(user, Wallet.Kind.REFERRAL)), D("0"))
        self.assertEqual(client.post("/api/referrals/commissions/", {"amount": "100"}, format="json").status_code, 405)
        self.assertEqual(client.get("/api/referrals/commissions/?kind=unknown").status_code, 400)

        method = WithdrawalMethod.objects.create(name="Fictional withdrawal", code="fixture", fee=D("1"))
        with self.assertRaises(ValidationError):
            withdraw_request(self.referrer, uuid4(), D("10"), method, source="referral")
        with patch("django.utils.timezone.now", return_value=timezone.now() + timedelta(days=7)):
            withdrawal = withdraw_request(self.referrer, uuid4(), D("10"), method, source="referral")
        withdraw_transition(withdrawal.pk, "approved")
        withdraw_transition(withdrawal.pk, "completed")
        self.assertEqual(balance(referral_wallet), D("10.6"))
        self.assertEqual(Commission.objects.count(), 3)

    def test_rate_edits_apply_prospectively_and_zero_disables_only_one_kind(self):
        original = self.deposit("100")
        admin = Client()
        admin.force_login(User.objects.create_superuser("rate_admin", "admin@example.test", None))
        for kind, value in (("deposit", "2.5"), ("interest", "0")):
            rate = CommissionRate.objects.get(kind=kind)
            url = reverse("admin:referrals_commissionrate_change", args=[rate.pk])
            self.assertEqual(admin.post(url, {"percent": value, "_save": "Save"}).status_code, 302)
        deposit_transition(original.pk, "confirmed")
        self.deposit("100")
        investment = invest_request(self.direct, uuid4(), D("100"), self.plan)
        advance_investment(investment.pk, investment.matures_at)
        rates = list(Commission.objects.filter(kind="deposit").order_by("pk").values_list("percent", "entry__amount"))
        self.assertEqual(rates, [(D("1.5"), D("1.5")), (D("2.5"), D("2.5"))])
        self.assertFalse(Commission.objects.filter(kind="interest").exists())
        self.assertEqual(Commission.objects.get(kind="investment").percent, D("1.5"))

    def test_database_rejects_self_referral_and_second_level_events(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Referral.objects.create(referrer=self.ancestor, referred=self.ancestor)
        self.deposit("100")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Commission.objects.update(level=2)
        with self.assertRaises(CommandError):
            call_command("record_fictional_commission", self.relation.pk, "invalid", "deposit", 2, D("1.5"), D("1"))


class ConcurrentReferralTest(TransactionTestCase):
    def test_confirming_the_same_deposit_concurrently_credits_once(self):
        configure_rates()
        referrer, referred = member("concurrent_parent"), member("concurrent_child")
        Referral.objects.create(referrer=referrer, referred=referred)
        method = DepositMethod.objects.create(name="Fictional deposit", code="fixture")
        record = deposit_request(referred, uuid4(), D("100"), method)
        barrier = Barrier(2)

        def confirm(_):
            try:
                barrier.wait(timeout=10)
                return deposit_transition(record.pk, "confirmed").status
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertEqual(list(pool.map(confirm, range(2))), ["confirmed", "confirmed"])
        self.assertEqual(Commission.objects.count(), 1)
        self.assertEqual(Entry.objects.filter(kind="referral_deposit").count(), 1)
        self.assertEqual(balance(wallet_for(referrer, Wallet.Kind.REFERRAL)), D("1.5"))
