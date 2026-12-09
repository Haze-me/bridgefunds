from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from decimal import Decimal
from threading import Barrier
from unittest.mock import patch
from uuid import uuid4

from django.db import connections
from django.test import TestCase, TransactionTestCase
from django.utils import timezone
from rest_framework.test import APIClient

from investments.models import InvestmentPlan, UserInvestment
from ledger.models import Entry
from ledger.operations import advance_investment, withdraw_transition
from ledger.services import balance, post, system_wallet, wallet_for
from users.models import User
from wallets.models import Wallet
from withdrawals.models import Withdrawal, WithdrawalMethod

D = Decimal


def make_user(username):
    user = User.objects.create_user(username=username, email=f"{username}@example.test")
    Wallet.open_for(user)
    return user


def client_for(user):
    client = APIClient()
    client.force_authenticate(user)
    return client


def fund(user, kind, amount="10"):
    post(reference=uuid4().hex, debit=system_wallet(), credit=wallet_for(user, kind),
         amount=D(amount), kind="test_credit", description="Fictional wallet fixture")


class WalletRulesTest(TestCase):
    def setUp(self):
        self.user = make_user("wallet_user")
        self.client = client_for(self.user)

    def available(self, kind):
        return balance(wallet_for(self.user, kind))

    def test_transfer_is_idempotent_and_visible_in_both_histories(self):
        fund(self.user, "interest")
        payload = {"amount": "4.125", "request_key": str(uuid4())}
        first = self.client.post("/api/account/transfer/", payload, format="json")
        retry = self.client.post("/api/account/transfer/", payload, format="json")
        self.assertEqual(first.status_code, 201, first.data)
        self.assertEqual(first.data, retry.data)
        self.assertEqual(self.client.post("/api/account/transfer/", {**payload, "amount": "5"}, format="json").status_code, 400)
        self.assertEqual(self.available("interest"), D("5.875"))
        self.assertEqual(self.available("deposit"), D("4.125"))
        other = client_for(make_user("isolated"))
        for kind, amount in (("deposit", "4.125"), ("interest", "-4.125")):
            path = f"/api/transactions/{kind}/?type=wallet_transfer"
            rows = self.client.get(path).data["results"]
            self.assertEqual([(row["reference"], D(row["amount"])) for row in rows], [(first.data["reference"], D(amount))])
            self.assertEqual(other.get(path).data["count"], 0)
        unauthorized = APIClient().post("/api/account/transfer/", payload, format="json")
        self.assertEqual(unauthorized.status_code, 401)

    def test_insufficient_invalid_and_prohibited_transfers(self):
        fund(self.user, "interest")
        fund(self.user, "bonus")
        for values in (
            {"amount": "11"}, {"amount": "0"}, {"amount": "-1"}, {"amount": "bad"}, {"amount": "0.0000001"},
            {"source_wallet": "deposit"}, {"source_wallet": "bonus"}, {"source_wallet": "referral"},
            {"destination_wallet": "bonus"}, {"destination_wallet": "interest"},
        ):
            with self.subTest(values=values):
                response = self.client.post("/api/account/transfer/", {"amount": "1", "request_key": str(uuid4()), **values}, format="json")
                self.assertEqual(response.status_code, 400, response.data)
        self.assertEqual(self.available("interest"), D("10"))
        self.assertEqual(self.available("bonus"), D("10"))
        self.assertEqual(self.available("deposit"), D("0"))

    def test_withdrawals_reserve_and_restore_the_selected_wallet(self):
        method = WithdrawalMethod.objects.create(name="Fictional method", code="fictional", fee=D("1"))
        terms = {"target": method.pk, "coin": method.coin, "network": method.network,
                 "fee": str(method.fee), "destination": "SIM-WALLET-01"}
        for source in ("deposit", "interest", "referral"):
            with self.subTest(source=source):
                if source == "referral":
                    with patch("django.utils.timezone.now", return_value=timezone.now() - timedelta(days=7)):
                        fund(self.user, source)
                else:
                    fund(self.user, source)
                values = {**terms, "amount": "5", "request_key": str(uuid4()), "source_wallet": source}
                response = self.client.post("/api/withdrawals/", values, format="json")
                self.assertEqual(response.status_code, 201, response.data)
                self.assertEqual(self.available(source), D("4"))
                self.assertEqual(self.available("reserved"), D("6"))
                change = "interest" if source == "deposit" else "deposit"
                self.assertEqual(self.client.post("/api/withdrawals/", {**values, "source_wallet": change}, format="json").status_code, 400)
                self.assertEqual(self.client.post("/api/withdrawals/", {**values, "request_key": str(uuid4())}, format="json").status_code, 400)
                record = Withdrawal.objects.get(reference=response.data["reference"])
                withdraw_transition(record.pk, "rejected")
                withdraw_transition(record.pk, "rejected")
                self.assertEqual(self.available(source), D("10"))
                self.assertEqual(self.available("reserved"), D("0"))
                completed = self.client.post("/api/withdrawals/", {**values, "request_key": str(uuid4())}, format="json")
                self.assertEqual(completed.status_code, 201, completed.data)
                pending = Withdrawal.objects.get(reference=completed.data["reference"])
                withdraw_transition(pending.pk, "approved")
                withdraw_transition(pending.pk, "completed")
                withdraw_transition(pending.pk, "completed")
                self.assertEqual(self.available(source), D("4"))
                self.assertEqual(self.available("reserved"), D("0"))
        self.assertEqual(Entry.objects.filter(kind="withdrawal_completed").count(), 3)
        fund(self.user, "bonus")
        blocked = self.client.post("/api/withdrawals/", {**terms, "amount": "1",
                                   "request_key": str(uuid4()), "source_wallet": "bonus"}, format="json")
        self.assertEqual(blocked.status_code, 400, blocked.data)
        self.assertEqual(self.available("bonus"), D("10"))

    def test_bonus_principal_is_returned_only_to_bonus(self):
        fund(self.user, "bonus", "100")
        plan = InvestmentPlan.objects.create(name="Fictional", minimum=D("1"), maximum=D("100"),
                                             duration_days=2, illustrative_rate=D("5"))
        payload = {"target": plan.pk, "amount": "80", "request_key": str(uuid4()), "source_wallet": "bonus"}
        for source in ("interest", "referral"):
            self.assertEqual(self.client.post("/api/investments/", {**payload, "source_wallet": source}, format="json").status_code, 400)
        result = self.client.post("/api/investments/", payload, format="json")
        self.assertEqual(result.status_code, 201, result.data)
        self.assertEqual(self.client.post("/api/investments/", {**payload, "source_wallet": "deposit"}, format="json").status_code, 400)
        self.assertEqual(self.available("bonus"), D("20"))
        investment = UserInvestment.objects.get(reference=result.data["reference"])
        self.assertTrue(advance_investment(investment.pk, investment.matures_at))
        self.assertFalse(advance_investment(investment.pk, investment.matures_at))
        self.assertEqual(self.available("bonus"), D("100"))
        self.assertEqual(self.available("deposit"), D("0"))
        self.assertEqual(self.available("interest"), D("4"))


class ConcurrentTransferTest(TransactionTestCase):
    def test_concurrent_duplicate_and_competing_transfers(self):
        for duplicate in (True, False):
            with self.subTest(duplicate=duplicate):
                user = make_user(f"wallet_race_{duplicate}")
                fund(user, "interest")
                ready = Barrier(2)
                key = uuid4()

                def transfer(index):
                    try:
                        ready.wait(timeout=10)
                        payload = {"amount": "8", "request_key": str(key if duplicate or index == 0 else uuid4())}
                        return client_for(user).post("/api/account/transfer/", payload, format="json").status_code
                    finally:
                        connections.close_all()

                with ThreadPoolExecutor(max_workers=2) as workers:
                    statuses = list(workers.map(transfer, range(2)))
                self.assertCountEqual(statuses, [201, 201] if duplicate else [201, 400])
                self.assertEqual(balance(wallet_for(user, "interest")), D("2"))
                self.assertEqual(balance(wallet_for(user, "deposit")), D("8"))
