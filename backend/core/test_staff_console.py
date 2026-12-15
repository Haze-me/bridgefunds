from uuid import uuid4

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from deposits.models import Deposit, DepositMethod
from ledger.models import Entry
from support.models import Ticket
from wallets.models import Wallet
from withdrawals.models import WithdrawalMethod


class StaffConsoleTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        users = get_user_model().objects
        cls.customer = users.create_user(username="customer", email="customer@example.test")
        Wallet.open_for(cls.customer)
        cls.viewer = users.create_user(username="viewer", email="viewer@example.test", is_staff=True)
        cls.viewer.user_permissions.add(Permission.objects.get(codename="view_deposit"))
        cls.admin = users.create_user(username="operator", email="operator@example.test", is_staff=True, is_superuser=True)
        cls.method = DepositMethod.objects.create(name="Practice deposit", code="practice")
        cls.record = Deposit.objects.create(user=cls.customer, method=cls.method, amount=10, request_key=uuid4())

    def test_console_requires_staff(self):
        url = reverse("staff_console")
        self.assertEqual(self.client.get(url).status_code, 302)
        self.client.force_login(self.customer)
        self.assertEqual(self.client.get(url).status_code, 302)
        self.client.force_login(self.admin)
        self.assertContains(self.client.get(url), "Staff operations")

    def test_manual_payouts_require_superuser_and_post(self):
        client = APIClient()
        url = "/api/staff/process-payouts/"
        client.force_authenticate(self.viewer)
        self.assertContains(client.post(url), "Sign in with a super admin account to process due payouts.", status_code=403)
        self.assertFalse(client.get("/api/staff/").data["can_process_payouts"])
        client.force_authenticate(self.admin)
        self.assertTrue(client.get("/api/staff/").data["can_process_payouts"])
        self.assertEqual(client.get(url).status_code, 405)
        self.assertContains(client.post(url), "Checked 0 active investments for due interest. Matured 0.")

    def test_registered_management_is_available_under_staff(self):
        self.client.force_login(self.admin)
        index = reverse("admin:index")
        self.assertEqual(index, "/staff/manage/")
        self.assertRedirects(self.client.get(index), "/staff?section=management", fetch_redirect_response=False)
        for model in admin.site._registry:
            name = f"admin:{model._meta.app_label}_{model._meta.model_name}_changelist"
            with self.subTest(model=model):
                url = reverse(name)
                self.assertTrue(url.startswith(index))
                self.assertEqual(self.client.get(url).status_code, 200)

    def test_legacy_entry_points_open_react(self):
        for path in ("/admin/", "/staff/"):
            self.assertRedirects(self.client.get(path), "/staff", fetch_redirect_response=False)
        with self.settings(STAFF_FRONTEND_ORIGIN="http://127.0.0.1:5173"):
            self.assertRedirects(self.client.get("/admin/"), "http://127.0.0.1:5173/staff", fetch_redirect_response=False)

    def test_view_permission_does_not_grant_transition(self):
        self.client.force_login(self.viewer)
        url = reverse("staff_queue", args=["deposits"])
        self.assertContains(self.client.get(url), self.record.reference)
        self.assertEqual(self.client.post(url, {"record": self.record.pk, "status": "confirmed"}).status_code, 403)
        self.assertEqual(self.client.get(reverse("staff_queue", args=["withdrawals"])).status_code, 403)

    def test_method_visibility_and_withdrawal_fee(self):
        self.client.force_login(self.admin)
        edit = reverse("staff_method", args=["deposits", self.method.pk])
        self.assertContains(self.client.get(edit), "Active methods")
        self.assertEqual(self.client.post(edit, {"name": "Updated"}).status_code, 302)
        self.method.refresh_from_db()
        self.assertFalse(self.method.active)
        create = reverse("staff_method_new", args=["withdrawals"])
        response = self.client.post(create, {"name": "Practice", "code": "practice", "active": "on", "fee": "1.25", "coin": "USDT", "network": "TRC20"})
        self.assertEqual(response.status_code, 302)
        self.assertEqual(str(WithdrawalMethod.objects.get(code="practice").fee), "1.250000")

    def test_repeat_confirmation_posts_only_once(self):
        self.client.force_login(self.admin)
        url = reverse("staff_queue", args=["deposits"])
        payload = {"record": self.record.pk, "status": "confirmed"}
        self.assertEqual(self.client.post(url, payload).status_code, 302)
        self.record.refresh_from_db()
        self.assertEqual(self.record.status, Deposit.Status.CONFIRMED)
        entry_count = Entry.objects.count()
        self.assertGreater(entry_count, 0)
        self.assertEqual(self.client.post(url, payload).status_code, 302)
        self.assertEqual(Entry.objects.count(), entry_count)

    def test_react_staff_api_scopes_records_and_actions(self):
        client = APIClient()
        self.assertEqual(client.get("/api/staff/").status_code, 401)
        client.force_authenticate(self.customer)
        self.assertEqual(client.get("/api/staff/").status_code, 403)
        client.force_authenticate(self.viewer)
        self.assertEqual(set(client.get("/api/staff/").json()["sections"]), {"deposits"})
        records = client.get("/api/staff/deposits/").json()["records"]
        self.assertEqual(records[0]["reference"], self.record.reference)
        self.assertEqual(records[0]["actions"], [])
        url = f"/api/staff/deposits/records/{self.record.pk}/"
        self.assertEqual(client.post(url, {"status": "confirmed"}, format="json").status_code, 403)
        client.force_authenticate(self.admin)
        self.assertEqual(client.post(url, {"status": "confirmed"}, format="json").status_code, 200)
        self.assertEqual(client.post(url, {"status": "confirmed"}, format="json").status_code, 400)

    def test_react_staff_api_updates_method_visibility_and_fee(self):
        client = APIClient()
        client.force_authenticate(self.admin)
        url = "/api/staff/withdrawals/methods/"
        details = {"name": "Practice transfer", "coin": "USDT", "network": "TRC20"}
        self.assertEqual(client.post(url, {**details, "active": True, "fee": "1.25"}, format="json").status_code, 200)
        method = WithdrawalMethod.objects.get(name="Practice transfer")
        self.assertEqual(str(method.fee), "1.250000")
        self.assertEqual(client.post(f"{url}{method.pk}/", {**details, "active": False, "fee": "0"}, format="json").status_code, 200)
        method.refresh_from_db()
        self.assertFalse(method.active)

    def test_react_management_catalog_and_editors(self):
        client = APIClient()
        client.force_authenticate(self.admin)
        groups = client.get("/api/staff/").json()["management"]
        for group in groups:
            for tool in group["tools"]:
                with self.subTest(tool=tool["key"]):
                    self.assertNotIn("url", tool)
                    self.assertEqual(client.get(f'/api/staff/management/{tool["key"]}/').status_code, 200)
        plan = {"name": "Practice plan", "minimum": "1", "maximum": "20", "illustrative_rate": "2", "duration_days": "10", "payout_schedule": "term", "active": True}
        self.assertEqual(client.post("/api/staff/management/plans/", plan, format="json").status_code, 200)
        ticket = Ticket.objects.create(user=self.customer, subject="Question", message="How do I practise?")
        url = f"/api/staff/management/tickets/{ticket.pk}/"
        self.assertEqual(client.post(url, {"status": "resolved", "reply": "Open Deposit to practise."}, format="json").status_code, 200)
        ticket.refresh_from_db()
        self.assertEqual(ticket.status, "resolved")
        self.assertTrue(ticket.replies.get().from_staff)
        self.assertContains(client.get(url), "Open Deposit to practise.")
        client.force_authenticate(self.viewer)
        self.assertEqual(client.get(url).status_code, 403)
        self.assertEqual(client.post("/api/staff/management/groups/", {"name": "Elevated"}, format="json").status_code, 403)
