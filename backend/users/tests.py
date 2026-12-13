import re
from datetime import timedelta

from django.core import mail

from django.test import TestCase
from django.utils import timezone
from django.core.cache import cache
from rest_framework.test import APIClient
from referrals.models import Referral
from wallets.models import Wallet
from .models import AuthSession, EmailChallenge, NotificationEmail, User

class AuthenticationTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient(enforce_csrf_checks=True)
        self.password = "A-fictional-test!password-73"
        self.payload = {"username": "sam", "email": "sam@example.test", "password": self.password}

    def post(self, url, data):
        csrf = self.client.get("/api/auth/csrf/").data["csrfToken"]
        return self.client.post(url, data, format="json", HTTP_X_CSRFTOKEN=csrf)

    def verify(self, url, data):
        challenge = self.post(url, data)
        self.assertEqual(challenge.status_code, 202, challenge.data)
        code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        return self.post(url, {**data, "verification_id": challenge.data["verification_id"], "verification_code": code})

    def test_registration_code_is_bound_to_details_and_can_only_be_used_once(self):
        challenge = self.post("/api/auth/register/", self.payload)
        self.assertEqual(challenge.status_code, 202)
        self.assertFalse(User.objects.filter(username="sam").exists())
        self.assertFalse(NotificationEmail.objects.exists())
        self.assertNotIn("sim_access", challenge.cookies)
        self.assertEqual(mail.outbox[0].to, [self.payload["email"]])
        code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        data = {**self.payload, "verification_id": challenge.data["verification_id"], "verification_code": code}
        self.assertEqual(self.post("/api/auth/register/", {**data, "username": "other"}).status_code, 400)
        wrong = str((int(code) + 1) % 1_000_000).zfill(6)
        self.assertEqual(self.post("/api/auth/register/", {**data, "verification_code": wrong}).status_code, 400)
        self.assertEqual(self.post("/api/auth/register/", data).status_code, 200)
        self.assertEqual(self.post("/api/auth/register/", data).status_code, 400)
        notice = NotificationEmail.objects.get(recipient="admin@bridgefundsmanagement.com")
        self.assertIn(self.payload["email"], notice.body)
        self.assertNotIn(self.payload["password"], notice.body)

    def test_dashboard_provisions_missing_wallets_on_refresh(self):
        user = User.objects.create_user("partial_wallets", "partial-wallets@example.test")
        existing = Wallet.objects.create(user=user, kind=Wallet.Kind.DEPOSIT)
        self.client.force_authenticate(user)
        for _ in range(2):
            response = self.client.get("/api/dashboard/")
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data["interest_balance"], "0.000000")
            self.assertEqual(response.data["bonus_balance"], "0.000000")
        self.assertEqual(Wallet.objects.get(user=user, kind=Wallet.Kind.DEPOSIT).pk, existing.pk)
        self.assertEqual(Wallet.objects.filter(user=user).count(), 4)

    def test_registration_csrf_dashboard_refresh_and_logout(self):
        self.assertEqual(self.client.post("/api/auth/register/", self.payload, format="json").status_code, 403)
        response = self.verify("/api/auth/register/", self.payload)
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

    def test_staff_and_member_idle_limits(self):
        for username, staff, limit in (("member", False, 15), ("staff", True, 10)):
            with self.subTest(staff=staff):
                user = User.objects.create_user(
                    username, f"{username}@example.test", self.password, is_staff=staff,
                )
                login = self.post("/api/auth/login/", {"identifier": username, "password": self.password})
                self.assertEqual(login.status_code, 200)
                session = AuthSession.objects.get(user=user)
                AuthSession.objects.filter(pk=session.pk).update(
                    last_activity=timezone.now() - timedelta(minutes=limit) + timedelta(seconds=20),
                )
                self.assertEqual(self.client.get("/api/account/").status_code, 200)
                AuthSession.objects.filter(pk=session.pk).update(
                    last_activity=timezone.now() - timedelta(minutes=limit),
                )
                self.assertEqual(self.client.get("/api/account/").status_code, 401)
                self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 401)
                self.assertEqual(self.post("/api/session/activity/", {}).status_code, 401)

    def test_only_activity_post_extends_idle_time(self):
        self.assertEqual(self.verify("/api/auth/register/", self.payload).status_code, 200)
        session = AuthSession.objects.get()
        prior = timezone.now() - timedelta(minutes=13)
        AuthSession.objects.filter(pk=session.pk).update(last_activity=prior)
        response = self.client.get("/api/session/activity/")
        self.assertEqual(response.status_code, 200)
        self.assertLessEqual(response.data["idle_remaining_ms"], 120_000)
        self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 200)
        session.refresh_from_db()
        self.assertEqual(session.last_activity, prior)

        response = self.post("/api/session/activity/", {})
        self.assertEqual(response.status_code, 200)
        self.assertGreater(response.data["idle_remaining_ms"], 840_000)
        session.refresh_from_db()
        self.assertGreater(session.last_activity, prior)

    def test_email_login_and_referral(self):
        referrer = User.objects.create_user(username="referrer", email="refer@example.test", password=self.password)
        self.assertEqual(self.verify("/api/auth/register/", {**self.payload, "referral": referrer.referral_code}).status_code, 200)
        user = User.objects.get(username="sam")
        self.assertEqual(Referral.objects.get(referred=user).referrer, referrer)
        self.assertEqual(Wallet.objects.filter(user=user).count(), 6)
        self.assertEqual(self.client.get("/api/referrals/users/").data["count"], 0)
        self.post("/api/auth/logout/", {})
        self.assertEqual(self.post("/api/auth/login/", {"identifier": "SAM@EXAMPLE.TEST", "password": self.password}).status_code, 200)

    def test_password_change_requires_csrf_and_revokes_previous_tokens(self):
        self.assertEqual(self.verify("/api/auth/register/", self.payload).status_code, 200)
        old_refresh = self.client.cookies["sim_refresh"].value
        old_access = self.client.cookies["sim_access"].value
        new_password = "Different-fictional!password-91"
        update = {"current_password": self.password, "password": new_password}
        self.assertEqual(self.client.post("/api/account/password/", update, format="json").status_code, 403)
        self.assertEqual(self.verify("/api/account/password/", update).status_code, 200)
        self.client.cookies["sim_refresh"] = old_refresh
        self.client.cookies["sim_access"] = old_access
        self.assertEqual(self.client.get("/api/account/").status_code, 401)
        self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 401)
        self.assertEqual(self.post("/api/auth/login/", {"identifier": "SAM", "password": new_password}).status_code, 200)

    def test_email_address_change_requires_verification_from_current_address(self):
        user = User.objects.create_user("member", "member@example.test", self.password)
        self.client.force_authenticate(user)
        data = {"email": "updated@example.test"}
        pending = self.client.patch("/api/account/", data, format="json")
        self.assertEqual(pending.status_code, 202)
        user.refresh_from_db()
        self.assertEqual(user.email, "member@example.test")
        self.assertEqual(mail.outbox[-1].to, ["member@example.test"])
        code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        response = self.client.patch("/api/account/", {
            **data, "verification_id": pending.data["verification_id"], "verification_code": code,
        }, format="json")
        self.assertEqual(response.status_code, 200)
        user.refresh_from_db()
        self.assertEqual(user.email, data["email"])

    def test_staff_password_change_uses_staff_email(self):
        staff = User.objects.create_user("staff", "staff@example.test", self.password, is_staff=True)
        self.assertEqual(self.post("/api/auth/login/", {"identifier": staff.username, "password": self.password}).status_code, 200)
        data = {"current_password": self.password, "password": "Different-test-password!42"}
        pending = self.post("/api/account/password/", data)
        self.assertEqual(pending.status_code, 202)
        self.assertEqual(mail.outbox[-1].to, [staff.email])
        staff.refresh_from_db()
        self.assertTrue(staff.check_password(self.password))
        code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        changed = self.post("/api/account/password/", {
            **data, "verification_id": pending.data["verification_id"], "verification_code": code,
        })
        self.assertEqual(changed.status_code, 200)
        self.assertEqual(self.client.get("/api/staff/").status_code, 401)

    def test_password_recovery_replaces_resent_code_and_revokes_existing_sessions(self):
        user = User.objects.create_user("staff", "staff@example.test", self.password, is_staff=True)
        self.assertEqual(self.post("/api/auth/login/", {"identifier": user.username, "password": self.password}).status_code, 200)
        url = "/api/auth/password-reset/"
        email = {"email": user.email}
        first = self.post(url, email)
        self.assertEqual(first.status_code, 202)
        self.assertEqual(first.data["resend_after"], 60)
        original_code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        limited = self.post(url, email)
        self.assertEqual(limited.status_code, 429)
        self.assertGreater(int(limited["Retry-After"]), 0)

        EmailChallenge.objects.update(sent_at=timezone.now() - timedelta(minutes=2))
        second = self.post(url, email)
        self.assertEqual(second.status_code, 202)
        self.assertNotEqual(first.data["verification_id"], second.data["verification_id"])
        code = re.search(r"\b[0-9]{6}\b", mail.outbox[-1].body).group()
        new_password = "Different-test-password!42"
        data = {**email, "password": new_password, "confirm_password": new_password}
        self.assertEqual(self.post(url, {
            **data, "verification_id": first.data["verification_id"], "verification_code": original_code,
        }).status_code, 400)
        self.assertEqual(self.post(url, {
            **data, "verification_id": second.data["verification_id"], "verification_code": code,
        }).status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password(new_password))
        self.assertFalse(AuthSession.objects.filter(user=user).exists())
        self.assertEqual(self.client.get("/api/account/").status_code, 401)

    def test_password_recovery_has_same_initial_response_for_unknown_email(self):
        url = "/api/auth/password-reset/"
        user = User.objects.create_user("member", "member@example.test", self.password)
        known = self.post(url, {"email": user.email})
        unknown = self.post(url, {"email": "unknown@example.test"})
        self.assertEqual(known.status_code, 202)
        self.assertEqual(unknown.status_code, 202)
        self.assertEqual(set(known.data), set(unknown.data))
        self.assertEqual(len(mail.outbox), 1)

    def test_existing_account_cannot_register_as_its_own_referrer(self):
        self.assertEqual(self.verify("/api/auth/register/", self.payload).status_code, 200)
        user = User.objects.get(username="sam")
        self.assertEqual(self.post("/api/auth/register/", {**self.payload, "referral": user.referral_code}).status_code, 400)
        self.assertFalse(Referral.objects.exists())
