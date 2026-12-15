from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from decimal import Decimal
from threading import Barrier
from uuid import uuid4
from django.db import DatabaseError, close_old_connections, transaction
from django.core.management import call_command
from django.test import TestCase, TransactionTestCase
from rest_framework.exceptions import ValidationError
from rest_framework.test import APIClient
from deposits.models import DepositMethod
from investments.models import InvestmentPlan
from users.models import NotificationEmail, User
from referrals.models import Commission, Referral
from wallets.models import Wallet
from withdrawals.models import WithdrawalMethod
from .models import Entry
from .operations import advance_investment, deposit_request, deposit_transition, invest_request, withdraw_request, withdraw_transition
from .services import balance, wallet_for

D = Decimal

def fixture():
    user = User.objects.create_user(username="trader", email="trader@example.test")
    Wallet.open_for(user)
    method = DepositMethod.objects.create(name="Test method", code="test")
    return user, method

def fund(user, method, amount):
    record = deposit_request(user, uuid4(), D(amount), method)
    deposit_transition(record.pk, "confirmed")
    return record

class SimulationTests(TestCase):
    def setUp(self):
        self.user, self.method = fixture()
        self.deposit = wallet_for(self.user, Wallet.Kind.DEPOSIT)

    def test_deposit_idempotency_and_immutability(self):
        key = uuid4()
        deposit = deposit_request(self.user, key, D("10"), self.method)
        self.assertEqual(deposit, deposit_request(self.user, key, D("10"), self.method))
        with self.assertRaises(ValidationError):
            deposit_request(self.user, key, D("11"), self.method)
        deposit_transition(deposit.pk, "confirmed")
        deposit_transition(deposit.pk, "confirmed")
        self.assertEqual(balance(self.deposit), D("10"))
        self.assertEqual(Entry.objects.count(), 1)
        rejected = deposit_request(self.user, uuid4(), D("3"), self.method)
        deposit_transition(rejected.pk, "rejected")
        deposit_transition(rejected.pk, "rejected")
        notices = NotificationEmail.objects.filter(recipient=self.user.email).order_by("pk")
        self.assertEqual(list(notices.values_list("subject", flat=True)), [
            "BridgeFunds deposit received", "BridgeFunds deposit approved",
            "BridgeFunds deposit received", "BridgeFunds deposit rejected",
        ])
        self.assertIn(rejected.reference, notices.last().body)
        with self.assertRaises(DatabaseError), transaction.atomic():
            Entry.objects.update(description="changed")

    def test_withdrawal_reserves_releases_and_settles_once(self):
        fund(self.user, self.method, "10")
        method = WithdrawalMethod.objects.create(name="Test", code="test", fee=D("1"))
        record = withdraw_request(self.user, uuid4(), D("8"), method)
        self.assertEqual(balance(self.deposit), D("1"))
        with self.assertRaises(ValidationError):
            withdraw_request(self.user, uuid4(), D("1"), method)
        withdraw_transition(record.pk, "rejected")
        self.assertEqual(balance(self.deposit), D("10"))
        new = withdraw_request(self.user, uuid4(), D("8"), method)
        withdraw_transition(new.pk, "approved")
        withdraw_transition(new.pk, "completed")
        withdraw_transition(new.pk, "completed")
        self.assertEqual(balance(self.deposit), D("1"))
        self.assertEqual(balance(wallet_for(self.user, "reserved")), D("0"))
        notices = NotificationEmail.objects.filter(recipient=self.user.email, subject__startswith="BridgeFunds withdrawal").order_by("pk")
        self.assertEqual(list(notices.values_list("subject", flat=True)), [
            "BridgeFunds withdrawal received", "BridgeFunds withdrawal rejected",
            "BridgeFunds withdrawal received", "BridgeFunds withdrawal approved", "BridgeFunds withdrawal completed",
        ])
        self.assertIn("Hello trader,", notices.last().body)
        self.assertIn("Withdrawal amount: 8 USDT", notices.last().body)
        self.assertIn(new.reference, notices.last().body)

    def test_investment_accrual_and_maturity(self):
        fund(self.user, self.method, "50")
        plan = InvestmentPlan.objects.create(name="Fictional", minimum=D("10"), maximum=D("50"),
                                             duration_days=3, illustrative_rate=D("2.5"))
        record = invest_request(self.user, uuid4(), D("40"), plan)
        self.assertFalse(advance_investment(record.pk, record.starts_at + timedelta(days=1)))
        self.assertEqual(record.accruals.get().amount, D("0.333333"))
        self.assertTrue(advance_investment(record.pk, record.matures_at))
        self.assertFalse(advance_investment(record.pk, record.matures_at))
        self.assertEqual(balance(self.deposit), D("50"))
        self.assertEqual(balance(wallet_for(self.user, "interest")), D("1"))
        self.assertEqual(sum(record.accruals.values_list("amount", flat=True)), D("1"))

    def test_user_isolation_and_staff_deposit_confirmation(self):
        member, other, staff = APIClient(), APIClient(), APIClient()
        second = User.objects.create_user(username="second", email="second@example.test")
        admin = User.objects.create_superuser(username="staff", email="staff@example.test", password=None)
        member.force_authenticate(self.user)
        other.force_authenticate(second)
        staff.force_authenticate(admin)
        request = {"request_key": str(uuid4()), "target": self.method.pk, "amount": "10"}
        created = member.post("/api/deposits/", request, format="json")
        self.assertEqual(created.status_code, 201, created.data)
        self.assertIn("NON-PAYABLE", created.data["identifier"])
        self.assertEqual(other.get("/api/deposits/").data["count"], 0)
        transition = f"/api/deposits/{self.user.deposit_set.get().pk}/transition/"
        self.assertEqual(member.post(transition, {"status": "confirmed"}).status_code, 403)
        self.assertEqual(staff.post(transition, {"status": "confirmed"}).status_code, 200)
        self.assertEqual(member.get("/api/transactions/deposit/?ordering=-amount").data["results"][0]["amount"],
                         "10.000000")

    def test_commission_fixture_does_not_duplicate(self):
        referred = User.objects.create_user(username="referred", email="referred@example.test")
        relationship = Referral.objects.create(referrer=self.user, referred=referred)
        for _ in range(2):
            call_command("record_fictional_commission", relationship.pk, "example", "interest", 1, D("1"), D("2"))
        self.assertEqual(Commission.objects.count(), 1)
        self.assertEqual(balance(wallet_for(self.user, "referral")), D("2"))

class ConcurrentTests(TransactionTestCase):
    def test_concurrent_withdrawals_cannot_overspend(self):
        user, deposit = fixture()
        fund(user, deposit, "10")
        method = WithdrawalMethod.objects.create(name="Test", code="test")
        start = Barrier(2)

        def attempt():
            close_old_connections()
            try:
                start.wait(timeout=10)
                withdraw_request(user, uuid4(), D("8"), method)
                return True
            except ValidationError:
                return False
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertCountEqual(list(pool.map(lambda _: attempt(), range(2))), [True, False])
        self.assertEqual(balance(wallet_for(user, "deposit")), D("2"))
