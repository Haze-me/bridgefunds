from django.test import TestCase
from django.core.cache import cache
from rest_framework.test import APIClient
from referrals.models import Referral
from wallets.models import Wallet
from .models import User

class AuthenticationTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient(enforce_csrf_checks=True)
        self.password = "A-fictional-test!password-73"
        self.payload = {"username": "sam", "email": "sam@example.test", "password": self.password}

    def post(self, url, data):
        csrf = self.client.get("/api/auth/csrf/").data["csrfToken"]
        return self.client.post(url, data, format="json", HTTP_X_CSRFTOKEN=csrf)

    def test_registration_csrf_dashboard_refresh_and_logout(self):
        self.assertEqual(self.client.post("/api/auth/register/", self.payload, format="json").status_code, 403)
        response = self.post("/api/auth/register/", self.payload)
        self.assertEqual(response.status_code, 200, response.data)
        self.assertTrue(response.cookies["sim_access"]["httponly"])
        dashboard = self.client.get("/api/dashboard/")
        self.assertEqual(dashboard.status_code, 200)
        self.assertTrue(all(value == "0.000000" for value in dashboard.data.values()))
        original = self.client.cookies["sim_refresh"].value
        self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 200)
        rotated = self.client.cookies["sim_refresh"].value
        self.assertNotEqual(original, rotated)
        self.client.cookies["sim_refresh"] = original
        self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 401)
        self.client.cookies["sim_refresh"] = rotated
        self.assertEqual(self.post("/api/auth/logout/", {}).status_code, 200)
        self.assertEqual(self.client.get("/api/dashboard/").status_code, 401)

    def test_email_login_and_referral(self):
        referrer = User.objects.create_user(username="referrer", email="refer@example.test", password=self.password)
        self.assertEqual(self.post("/api/auth/register/", {**self.payload, "referral": referrer.referral_code}).status_code, 200)
        user = User.objects.get(username="sam")
        self.assertEqual(Referral.objects.get(referred=user).referrer, referrer)
        self.assertEqual(Wallet.objects.filter(user=user).count(), 6)
        self.assertEqual(self.client.get("/api/referrals/users/").data["count"], 0)
        self.post("/api/auth/logout/", {})
        self.assertEqual(self.post("/api/auth/login/", {"identifier": "SAM@EXAMPLE.TEST", "password": self.password}).status_code, 200)

    def test_password_change_requires_csrf_and_revokes_previous_tokens(self):
        self.assertEqual(self.post("/api/auth/register/", self.payload).status_code, 200)
        old_refresh = self.client.cookies["sim_refresh"].value
        old_access = self.client.cookies["sim_access"].value
        new_password = "Different-fictional!password-91"
        update = {"current_password": self.password, "password": new_password}
        self.assertEqual(self.client.post("/api/account/password/", update, format="json").status_code, 403)
        self.assertEqual(self.post("/api/account/password/", update).status_code, 200)
        self.client.cookies["sim_refresh"] = old_refresh
        self.client.cookies["sim_access"] = old_access
        self.assertEqual(self.client.get("/api/account/").status_code, 401)
        self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 401)
        self.assertEqual(self.post("/api/auth/login/", {"identifier": "SAM", "password": new_password}).status_code, 200)

    def test_existing_account_cannot_register_as_its_own_referrer(self):
        self.assertEqual(self.post("/api/auth/register/", self.payload).status_code, 200)
        user = User.objects.get(username="sam")
        self.assertEqual(self.post("/api/auth/register/", {**self.payload, "referral": user.referral_code}).status_code, 400)
        self.assertFalse(Referral.objects.exists())
