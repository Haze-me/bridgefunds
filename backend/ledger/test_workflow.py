from decimal import Decimal
from secrets import token_urlsafe
from unittest.mock import patch
from uuid import uuid4

from django.core.management import call_command
from django.test import Client, TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from deposits.models import Deposit
from investments.models import InvestmentPlan, UserInvestment
from ledger.models import Entry
from ledger.services import balance, wallet_for
from users.models import User
from withdrawals.models import Withdrawal, WithdrawalMethod


class SimulationWorkflowTest(TestCase):
    def test_registered_member_and_admin_complete_simulation(self):
        call_command("seed_simulation")
        WithdrawalMethod.objects.get_or_create(code="workflow-test", defaults={"name": "Workflow test"})
        legacy = InvestmentPlan.objects.get(name="Fictional Basics")
        legacy.active = True
        legacy.save(update_fields=["active"])
        password = token_urlsafe(24)
        member = APIClient(enforce_csrf_checks=True)
        csrf = member.get("/api/auth/csrf/").data["csrfToken"]

        def post(path, data, expected=200):
            response = member.post(path, data, format="json", HTTP_X_CSRFTOKEN=csrf)
            self.assertEqual(response.status_code, expected, response.data)
            return response.data

        def dashboard(**expected):
            response = member.get("/api/dashboard/")
            self.assertEqual(response.status_code, 200)
            for key, value in expected.items():
                self.assertEqual(Decimal(response.data[key]), Decimal(value), key)

        post("/api/auth/register/", {"username": "simulation_workflow", "email": "workflow@example.test", "password": password})
        post("/api/auth/logout/", {})
        post("/api/auth/login/", {"identifier": "workflow@example.test", "password": password})
        dashboard(balance="0", interest_balance="0", total_deposit="0")
        user = User.objects.get(username="simulation_workflow")

        admin = Client()
        admin_password = token_urlsafe(24)
        User.objects.create_superuser("workflow_admin", "admin@example.test", admin_password)
        self.assertTrue(admin.login(username="workflow_admin", password=admin_password))

        def action(record, status):
            url = reverse(f"admin:{record._meta.app_label}_{record._meta.model_name}_changelist")
            response = admin.post(url, {"action": f"mark_{status}", "_selected_action": str(record.pk)})
            self.assertEqual(response.status_code, 302)
            record.refresh_from_db()
            self.assertEqual(record.status, status)

        methods = member.get("/api/deposits/methods/").data
        posted = post("/api/deposits/", {"target": methods[0]["id"], "amount": "1000", "request_key": str(uuid4())}, 201)
        deposit = Deposit.objects.get(reference=posted["reference"])
        self.assertEqual(member.get(f"/api/deposits/records/{deposit.reference}/").data["status"], "pending")
        action(deposit, "confirmed")
        action(deposit, "confirmed")
        dashboard(balance="1000", total_deposit="1000")
        self.assertEqual(Entry.objects.filter(kind="deposit_confirmed").count(), 1)

        plan = next(item for item in member.get("/api/investments/plans/").data if item["id"] == legacy.pk)
        posted = post("/api/investments/", {"target": plan["id"], "amount": "400", "request_key": str(uuid4())}, 201)
        investment = UserInvestment.objects.get(reference=posted["reference"])
        investment_path = f"/api/investments/records/{investment.reference}/"
        summary = member.get(investment_path).data
        self.assertEqual(Decimal(summary["received"]), Decimal("0"))
        self.assertIsNotNone(summary["next_payment"])
        dashboard(balance="600", total_invest="400")
        with patch("investments.management.commands.advance_simulation.timezone.now", return_value=investment.matures_at):
            call_command("advance_simulation")
            call_command("advance_simulation")
        investment.refresh_from_db()
        self.assertEqual(investment.status, "matured")
        interest = (Decimal("400") * Decimal(plan["illustrative_rate"]) / Decimal("100")).quantize(Decimal("0.000001"))
        self.assertEqual(sum(investment.accruals.values_list("amount", flat=True)), interest)
        dashboard(balance="1000", interest_balance=str(interest))
        summary = member.get(investment_path).data
        self.assertEqual(Decimal(summary["received"]), interest)
        self.assertIsNone(summary["next_payment"])
        interest_history = member.get("/api/transactions/interest/").data["results"]
        self.assertEqual([Decimal(row["amount"]) for row in interest_history], [interest])

        method = member.get("/api/withdrawals/methods/").data[0]
        fee = Decimal(method["fee"])

        def withdraw():
            request = {"target": method["id"], "amount": "100", "request_key": str(uuid4())}
            quote = post("/api/withdrawals/quote/", request)
            posted = post("/api/withdrawals/", {**request, "coin": quote["coin"], "network": quote["network"],
                                                "fee": quote["fee"], "destination": "SIM-WORKFLOW-01"}, 201)
            self.assertEqual(balance(wallet_for(user, "reserved")), Decimal("100") + fee)
            return Withdrawal.objects.get(reference=posted["reference"])

        rejected = withdraw()
        dashboard(balance=str(Decimal("900") - fee))
        action(rejected, "rejected")
        action(rejected, "rejected")
        dashboard(balance="1000", total_withdraw="0")
        completed = withdraw()
        action(completed, "approved")
        action(completed, "approved")
        self.assertEqual(balance(wallet_for(user, "reserved")), Decimal("100") + fee)
        dashboard(balance=str(Decimal("900") - fee), total_withdraw="0")
        action(completed, "completed")
        action(completed, "completed")
        dashboard(balance=str(Decimal("900") - fee), total_withdraw="100")
        withdrawal_path = f"/api/withdrawals/records/{completed.reference}/"
        self.assertEqual(member.get(withdrawal_path).data["status"], "completed")
        self.assertEqual(balance(wallet_for(user, "reserved")), Decimal("0"))
        self.assertEqual(Entry.objects.filter(kind="withdrawal_completed").count(), 1)
        rows = member.get("/api/transactions/deposit/").data["results"]
        self.assertEqual(sum(Decimal(row["amount"]) for row in rows), Decimal("900") - fee)
        self.assertEqual(Decimal(rows[0]["post_balance"]), Decimal("900") - fee)
        opened = member.get("/api/transactions/deposit/?type=investment_opened").data["results"]
        self.assertEqual(Decimal(opened[0]["post_balance"]), Decimal("600"))
        recent = member.get("/api/transactions/recent/")
        self.assertEqual(recent.status_code, 200)
        self.assertEqual(Decimal(recent.data[0]["post_balance"]), Decimal("900") - fee)
        outsider = APIClient()
        outsider.force_authenticate(User.objects.create_user("separate_workflow", "separate@example.test"))
        for path in (f"/api/deposits/records/{deposit.reference}/", investment_path, withdrawal_path):
            self.assertEqual(outsider.get(path).status_code, 404)
        self.assertEqual(outsider.get("/api/transactions/recent/").data, [])
