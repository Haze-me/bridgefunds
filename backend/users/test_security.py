from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier
from unittest.mock import patch

import pyotp
from django.contrib.auth.hashers import check_password
from django.core.cache import cache
from django.db import connections
from django.test import Client, TestCase, TransactionTestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from .models import User
from .security import cipher, check_login
from .security_models import TwoFactor

FAST_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]


@override_settings(PASSWORD_HASHERS=FAST_HASHERS)
class TwoFactorTest(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient(enforce_csrf_checks=True)
        self.password = "Fictional-testing-only!493"
        self.user = User.objects.create_user("security_user", "security@example.test", self.password)
        self.login_data = {"identifier": self.user.username, "password": self.password}
        self.now = timezone.now()

    def post(self, path, data):
        csrf = self.client.get("/api/auth/csrf/").data["csrfToken"]
        return self.client.post(path, data, format="json", HTTP_X_CSRFTOKEN=csrf)

    def enroll(self):
        self.assertEqual(self.post("/api/auth/login/", self.login_data).status_code, 200)
        setup = self.post("/api/account/2fa/setup/", {})
        self.assertEqual(setup.status_code, 200)
        self.assertEqual(setup.headers["Cache-Control"], "no-store")
        self.assertTrue(setup.data["qr"].startswith("data:image/svg+xml;base64,"))
        otp = pyotp.TOTP(setup.data["manual_key"])
        device = TwoFactor.objects.get(user=self.user)
        self.assertNotEqual(device.pending_secret, otp.secret)
        self.assertFalse(device.secret)
        self.assertEqual(self.post("/api/account/2fa/enable/", {"code": "12345"}).status_code, 400)
        with patch("users.security.timezone.now", return_value=self.now):
            enabled = self.post("/api/account/2fa/enable/", {"code": otp.at(self.now)})
        self.assertEqual(enabled.status_code, 200, enabled.data)
        self.assertEqual(len(enabled.data["recovery_codes"]), 8)
        return otp, enabled.data["recovery_codes"]

    def test_qr_two_step_login_replay_recovery_and_session_invalidation(self):
        self.post("/api/auth/login/", self.login_data)
        old_access = self.client.cookies["sim_access"].value
        old_refresh = self.client.cookies["sim_refresh"].value
        otp, recovery = self.enroll()
        self.client.cookies["sim_access"] = old_access
        self.client.cookies["sim_refresh"] = old_refresh
        self.assertEqual(self.client.get("/api/account/").status_code, 401)
        self.assertEqual(self.post("/api/auth/refresh/", {}).status_code, 401)
        self.client.cookies.clear()
        challenge = self.post("/api/auth/login/", self.login_data)
        self.assertEqual(challenge.status_code, 202)
        self.assertTrue(challenge.data["two_factor_required"])
        self.assertNotIn("sim_access", challenge.cookies)
        self.assertNotIn("sim_refresh", challenge.cookies)
        with patch("users.security.timezone.now", return_value=self.now):
            replay = self.post("/api/auth/login/", {**self.login_data, "code": otp.at(self.now)})
        self.assertEqual(replay.status_code, 401)
        later = self.now + timedelta(seconds=30)
        with patch("users.security.timezone.now", return_value=later):
            verified = self.post("/api/auth/login/", {**self.login_data, "code": otp.at(later)})
        self.assertIn("sim_access", verified.cookies)
        saved = TwoFactor.objects.get(user=self.user).recovery_codes.get(identifier=recovery[0][:8])
        self.assertNotEqual(saved.digest, recovery[0])
        self.assertTrue(check_password(recovery[0], saved.digest))
        self.assertEqual(self.post("/api/auth/login/", {**self.login_data, "code": recovery[0]}).status_code, 200)
        self.assertEqual(self.post("/api/auth/login/", {**self.login_data, "code": recovery[0]}).status_code, 401)

    def test_disable_needs_password_and_totp(self):
        otp, recovery = self.enroll()
        later = self.now + timedelta(seconds=30)
        with patch("users.security.timezone.now", return_value=later):
            for data in [{"password": "incorrect", "code": otp.at(later)}, {"password": self.password, "code": recovery[0]}]:
                self.assertEqual(self.post("/api/account/2fa/disable/", data).status_code, 400)
            self.assertEqual(self.post("/api/account/2fa/disable/", {"password": self.password, "code": otp.at(later)}).status_code, 200)
        device = TwoFactor.objects.get(user=self.user)
        self.assertFalse(device.secret)
        self.assertEqual(device.recovery_codes.count(), 0)
        self.assertEqual(self.post("/api/auth/login/", self.login_data).status_code, 200)

    def test_lockout_precedes_valid_code_and_admin_requires_second_factor(self):
        otp, _ = self.enroll()
        self.user.is_staff = True
        self.user.save(update_fields=["is_staff"])
        admin = Client()
        self.assertEqual(admin.post("/admin/login/", {"username": self.user.username, "password": self.password}).status_code, 200)
        later = self.now + timedelta(seconds=30)
        code = otp.at(later)
        with patch("users.security.timezone.now", return_value=later):
            for expected in (401, 401, 401, 401, 429):
                self.assertEqual(self.post("/api/auth/login/", {**self.login_data, "code": "invalid"}).status_code, expected)
            self.assertEqual(self.post("/api/auth/login/", {**self.login_data, "code": code}).status_code, 429)
        unlocked = later + timedelta(minutes=6)
        with patch("users.security.timezone.now", return_value=unlocked):
            result = admin.post("/admin/login/", {"username": self.user.username, "password": self.password,
                                                  "code": otp.at(unlocked), "next": "/admin/"})
        self.assertEqual(result.status_code, 302)


@override_settings(PASSWORD_HASHERS=FAST_HASHERS)
class ConcurrentOtpTest(TransactionTestCase):
    def test_same_totp_cannot_complete_two_logins(self):
        user = User.objects.create_user("otp_race", "race@example.test", "unused")
        secret = pyotp.random_base32()
        TwoFactor.objects.create(user=user, secret=cipher().encrypt(secret.encode()).decode())
        code = pyotp.TOTP(secret).now()
        ready = Barrier(2)

        def request(_):
            try:
                ready.wait(timeout=10)
                return check_login(user, code)[0]
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertCountEqual(list(pool.map(request, range(2))), ["valid", "invalid"])
