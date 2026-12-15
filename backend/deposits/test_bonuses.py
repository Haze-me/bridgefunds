from decimal import Decimal
from io import StringIO
from uuid import uuid4

from django.core import mail
from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from ledger.operations import deposit_request, deposit_transition
from ledger.services import balance, wallet_for
from users.models import NotificationEmail, User
from wallets.models import Wallet
from .models import DepositBonus, DepositMethod


class DepositBonusTests(TestCase):
    def test_batch_offers_notify_selected_members_and_reward_one_new_approved_deposit(self):
        admin = User.objects.create_user("admin", "admin@example.test", is_staff=True, is_superuser=True)
        staff = User.objects.create_user("staff", "staff@example.test", is_staff=True)
        first = User.objects.create_user("first", "first@example.test")
        second = User.objects.create_user("second", "second@example.test")
        for member in (first, second):
            Wallet.open_for(member)
        method = DepositMethod.objects.create(name="Practice coin", code="practice-coin")
        old = deposit_request(first, uuid4(), Decimal("1"), method)
        client = APIClient()
        payload = {"user_ids": [first.pk, second.pk], "amount": "7.50", "request_key": str(uuid4())}
        client.force_authenticate(staff)
        self.assertEqual(client.post("/api/staff/bonus-offers/", payload, format="json").status_code, 403)
        client.force_authenticate(admin)
        for _ in range(2):
            response = client.post("/api/staff/bonus-offers/", payload, format="json")
            self.assertEqual(response.status_code, 200, response.data)
            self.assertEqual(response.data["created"], 2)
        self.assertEqual(DepositBonus.objects.count(), 2)
        self.assertEqual(NotificationEmail.objects.filter(subject="You have a BridgeFunds bonus").count(), 2)
        for _ in range(2):
            call_command("send_notifications", stdout=StringIO())
        bonus_emails = [message for message in mail.outbox if message.subject == "You have a BridgeFunds bonus"]
        self.assertCountEqual([message.to[0] for message in bonus_emails], [first.email, second.email])
        self.assertTrue(all("Bonus Wallet" in message.body for message in bonus_emails))

        deposit_wallet = wallet_for(first, Wallet.Kind.DEPOSIT)
        bonus_wallet = wallet_for(first, Wallet.Kind.BONUS)
        self.assertEqual(balance(deposit_wallet), Decimal("0"))
        self.assertEqual(balance(bonus_wallet), Decimal("0"))
        deposit_transition(old.pk, "confirmed")
        self.assertEqual(balance(deposit_wallet), Decimal("1"))
        self.assertEqual(balance(bonus_wallet), Decimal("0"))
        rejected = deposit_request(first, uuid4(), Decimal("2"), method)
        deposit_transition(rejected.pk, "rejected")
        self.assertEqual(balance(deposit_wallet), Decimal("1"))
        self.assertEqual(balance(bonus_wallet), Decimal("0"))
        qualifying = deposit_request(first, uuid4(), Decimal("0.000001"), method)
        for _ in range(2):
            deposit_transition(qualifying.pk, "confirmed")
        later = deposit_request(first, uuid4(), Decimal("1"), method)
        deposit_transition(later.pk, "confirmed")
        self.assertEqual(balance(deposit_wallet), Decimal("2.000001"))
        self.assertEqual(balance(bonus_wallet), Decimal("7.500000"))
        client.force_authenticate(first)
        dashboard = client.get("/api/dashboard/").data
        self.assertEqual(dashboard["balance"], "2.000001")
        self.assertEqual(dashboard["bonus_balance"], "7.500000")
        self.assertEqual(DepositBonus.objects.get(user=first).claimed_with, qualifying)
        self.assertIsNone(DepositBonus.objects.get(user=second).claimed_with_id)
