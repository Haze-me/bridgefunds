from datetime import datetime, timedelta, timezone
from decimal import Decimal
from unittest.mock import patch
from uuid import uuid4

from django.test import TestCase
from rest_framework.test import APIClient

from deposits.models import DepositMethod
from ledger.operations import advance_investment, deposit_request, deposit_transition, invest_request
from ledger.services import balance, post, system_wallet, wallet_for
from referrals.models import Commission, CommissionRate, Referral
from users.models import User
from wallets.models import Wallet
from .models import InvestmentPlan


class PublicPlanPayoutTests(TestCase):
    def setUp(self):
        self.member = User.objects.create_user("learner", "learner@example.test")
        self.sponsor = User.objects.create_user("sponsor", "sponsor@example.test")
        Wallet.open_for(self.member)
        Wallet.open_for(self.sponsor)
        Referral.objects.create(referrer=self.sponsor, referred=self.member)
        for kind in Commission.Kind.values:
            CommissionRate.objects.update_or_create(kind=kind, defaults={"percent": Decimal("10")})
        for name, minimum, maximum, rate, months, schedule in (
            ("Classic Plan", 100, 4999, "1", 6, "weekly"),
            ("Promo Plan", 15000, 1000000, "5", 1, "daily_maturity"),
        ):
            InvestmentPlan.objects.update_or_create(name=name, defaults={
                "minimum": minimum, "maximum": maximum, "illustrative_rate": Decimal(rate),
                "duration_days": 30 * months, "duration_months": months, "payout_schedule": schedule,
            })
        self.start = datetime(2026, 1, 31, 12, tzinfo=timezone.utc)
        self.client = APIClient()
        self.client.force_authenticate(self.member)

    def open_investment(self, name, amount, source):
        plan = InvestmentPlan.objects.get(name=name)
        with patch("ledger.operations.timezone.now", return_value=self.start):
            return invest_request(self.member, uuid4(), Decimal(amount), plan, source)

    def test_weekly_payments_are_simple_interest_and_preserve_bonus_principal(self):
        bonus = wallet_for(self.member, Wallet.Kind.BONUS)
        interest = wallet_for(self.member, Wallet.Kind.INTEREST)
        post(reference="test:bonus", debit=system_wallet(), credit=bonus, amount=Decimal("1000"),
             kind="test_bonus", description="Fictional bonus")
        position = self.open_investment("Classic Plan", "1000", Wallet.Kind.BONUS)
        self.assertEqual(position.matures_at, datetime(2026, 7, 31, 12, tzinfo=timezone.utc))
        receipt = f"/api/investments/records/{position.reference}/"
        with patch("django.utils.timezone.now", return_value=self.start + timedelta(days=1)):
            data = self.client.get(receipt).data
            self.assertEqual(Decimal(data["earned"]), 10)
            self.assertEqual(Decimal(data["received"]), 0)
        with patch("django.utils.timezone.now", return_value=self.start + timedelta(days=2)):
            dashboard = self.client.get("/api/dashboard/").data
            self.assertEqual(Decimal(dashboard["interest_pending"]), 20)
            self.assertEqual(Decimal(dashboard["interest_balance"]), 0)
        for day, expected in ((6, 0), (7, 70), (7, 70), (21, 210)):
            advance_investment(position.pk, self.start + timedelta(days=day))
            self.assertEqual(balance(interest), expected)
            self.assertEqual(balance(bonus), 0)
        with patch("django.utils.timezone.now", return_value=self.start + timedelta(days=22)):
            dashboard = self.client.get("/api/dashboard/").data
            self.assertEqual(Decimal(dashboard["interest_pending"]), 10)
            self.assertEqual(Decimal(dashboard["interest_balance"]), 210)
        data = self.client.get(receipt).data
        self.assertEqual(Decimal(data["received"]), 210)
        self.assertEqual(datetime.fromisoformat(data["next_payment"]), self.start + timedelta(days=28))
        self.assertTrue(advance_investment(position.pk, position.matures_at))
        self.assertFalse(advance_investment(position.pk, position.matures_at))
        days = (position.matures_at - self.start).days
        self.assertEqual(balance(bonus), 1000)
        self.assertEqual(balance(interest), days * 10)
        self.assertEqual(Decimal(self.client.get(receipt).data["received"]), days * 10)
        self.assertEqual(Commission.objects.filter(kind="interest").count(), (days + 6) // 7)

    def test_promo_pays_only_at_maturity_and_commissions_use_ten_percent(self):
        method = DepositMethod.objects.create(name="Practice", code="practice")
        deposit = deposit_request(self.member, uuid4(), Decimal("15000"), method)
        deposit_transition(deposit.pk, "confirmed")
        position = self.open_investment("Promo Plan", "15000", Wallet.Kind.DEPOSIT)
        self.assertEqual(position.matures_at, datetime(2026, 2, 28, 12, tzinfo=timezone.utc))
        interest = wallet_for(self.member, Wallet.Kind.INTEREST)
        advance_investment(position.pk, self.start + timedelta(days=21))
        self.assertEqual(balance(interest), 0)
        advance_investment(position.pk, position.matures_at)
        self.assertEqual(balance(interest), 21000)
        self.assertEqual(balance(wallet_for(self.member, Wallet.Kind.DEPOSIT)), 15000)
        self.assertEqual(balance(wallet_for(self.sponsor, Wallet.Kind.REFERRAL)), 5100)
        self.assertEqual(set(CommissionRate.objects.values_list("percent", flat=True)), {Decimal("10")})
        self.assertEqual(set(Commission.objects.values_list("percent", flat=True)), {Decimal("10")})
