from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch
from uuid import uuid4

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from ledger.operations import withdraw_transition
from ledger.services import balance, post, system_wallet, wallet_for
from users.models import User
from wallets.models import Wallet
from .models import Withdrawal, WithdrawalMethod


class WithdrawalReviewTests(TestCase):
    def setUp(self):
        self.member = User.objects.create_user("withdraw_member", "withdraw@example.test")
        self.other = User.objects.create_user("withdraw_other", "other-withdraw@example.test")
        Wallet.open_for(self.member)
        Wallet.open_for(self.other)
        self.method = WithdrawalMethod.objects.create(name="Practice TRC20", code="practice-trc20", coin="USDT", network="TRC20", fee=2)
        self.client = APIClient()
        self.client.force_authenticate(self.member)
        for user in (self.member, self.other):
            post(reference=f"test-fund:{user.pk}", debit=system_wallet(), credit=wallet_for(user, Wallet.Kind.DEPOSIT),
                 amount=Decimal("200"), kind="test_funds", description="Simulated test balance")
        self.payload = {"target": self.method.pk, "amount": "50", "source_wallet": "deposit", "request_key": str(uuid4())}

    def quote(self):
        return self.client.post("/api/withdrawals/quote/", self.payload, format="json")

    def test_review_reserves_only_on_confirm_and_snapshots_destination(self):
        quote = self.quote().data
        self.assertEqual(Decimal(quote["remaining"]), Decimal("148"))
        self.assertEqual(Withdrawal.objects.count(), 0)
        terms = {key: quote[key] for key in ("coin", "network", "fee")}
        request = {**self.payload, **terms, "destination": "practice-wallet-01"}
        self.assertEqual(self.client.post("/api/withdrawals/", request, format="json").status_code, 201)
        self.assertEqual(self.client.post("/api/withdrawals/", request, format="json").status_code, 201)
        self.assertEqual(balance(wallet_for(self.member, Wallet.Kind.RESERVED)), 52)
        self.assertEqual(self.quote().data["destination"], "practice-wallet-01")
        self.assertEqual(self.client.post("/api/withdrawals/", {**request, "destination": "SIM-SECOND-01"}, format="json").status_code, 400)
        request.update(destination="SIM-SECOND-01", request_key=str(uuid4()))
        self.assertEqual(self.client.post("/api/withdrawals/", request, format="json").status_code, 201)
        self.assertEqual(self.quote().data["destination"], "SIM-SECOND-01")
        first = Withdrawal.objects.earliest("pk")
        self.assertEqual(first.destination, "practice-wallet-01")
        self.client.force_authenticate(self.other)
        self.assertEqual(self.quote().data["destination"], "")
        self.assertEqual(self.client.get(f"/api/withdrawals/records/{first.reference}/").status_code, 404)

    def test_confirm_rejects_blank_address_and_changed_terms(self):
        terms = {"coin": "USDT", "network": "TRC20", "fee": "2"}
        request = {**self.payload, **terms, "destination": "   "}
        self.assertEqual(self.client.post("/api/withdrawals/", request, format="json").status_code, 400)
        request["destination"] = "SIM-PRACTICE-01"
        WithdrawalMethod.objects.filter(pk=self.method.pk).update(fee=3)
        self.assertEqual(self.client.post("/api/withdrawals/", request, format="json").status_code, 400)
        self.assertFalse(Withdrawal.objects.exists())

    def test_referral_credits_unlock_individually_and_rejection_restores_eligibility(self):
        wallet = wallet_for(self.member, Wallet.Kind.REFERRAL)
        now = timezone.now()
        for reference, amount, credited_at in (
            ("old", "60", now - timedelta(days=7)),
            ("new", "40", now - timedelta(days=2)),
        ):
            with patch("django.utils.timezone.now", return_value=credited_at):
                post(reference=reference, debit=system_wallet(), credit=wallet,
                     amount=Decimal(amount), kind="referral_deposit", description="Fictional commission")
        self.payload["source_wallet"] = "referral"
        request = {**self.payload, "coin": "USDT", "network": "TRC20", "fee": "2", "destination": "SIM-REFERRAL"}
        with patch("ledger.services.timezone.now", return_value=now - timedelta(microseconds=1)):
            self.assertEqual(self.quote().status_code, 400)
            self.assertEqual(self.client.post("/api/withdrawals/", request, format="json").status_code, 400)
        with patch("ledger.services.timezone.now", return_value=now):
            self.assertEqual(Decimal(self.quote().data["available"]), 60)
            self.assertEqual(self.client.get("/api/dashboard/").data["referral_withdrawable"], "60.000000")
            submitted = self.client.post("/api/withdrawals/", request, format="json")
            self.assertEqual(submitted.status_code, 201)
            self.assertEqual(self.quote().status_code, 400)
            withdraw_transition(Withdrawal.objects.get(reference=submitted.data["reference"]).pk, "rejected")
            self.assertEqual(Decimal(self.quote().data["available"]), 60)
