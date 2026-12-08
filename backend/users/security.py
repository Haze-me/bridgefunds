import base64
import hashlib
import re
from datetime import timedelta
from secrets import token_hex

import pyotp
from cryptography.fernet import Fernet
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.utils import timezone

from .models import User
from .security_models import RecoveryCode, TwoFactor

MAX_ATTEMPTS = 5
BLOCK_TIME = timedelta(minutes=5)


def cipher():
    key = settings.TOTP_ENCRYPTION_KEY
    if not key:
        key = base64.urlsafe_b64encode(hashlib.sha256(f"hazemobile:totp:{settings.SECRET_KEY}".encode()).digest())
    return Fernet(key)


def locked_device(user):
    locked = User.objects.select_for_update().get(pk=user.pk)
    device, _ = TwoFactor.objects.get_or_create(user=locked)
    return locked, device


def verify(device, code, *, pending=False, recovery=False, valid_password=True):
    now = timezone.now()
    if device.blocked_until and device.blocked_until > now:
        return "blocked"
    if device.blocked_until:
        device.blocked_until = None
        device.failures = 0
    encrypted = device.pending_secret if pending else device.secret
    if valid_password and encrypted and isinstance(code, str) and len(code) <= 40:
        code = code.strip()
        if re.fullmatch(r"[0-9]{6}", code):
            otp = pyotp.TOTP(cipher().decrypt(encrypted.encode()).decode())
            step = int(now.timestamp()) // otp.interval
            for candidate in (step, step - 1, step + 1):
                if otp.verify(code, for_time=candidate * otp.interval):
                    if candidate <= device.last_step:
                        break
                    device.last_step = candidate
                    device.failures = 0
                    device.blocked_until = None
                    device.save(update_fields=["last_step", "failures", "blocked_until"])
                    return "valid"
        if recovery and re.fullmatch(r"[a-f0-9]{8}-[a-f0-9]{24}", code.lower()):
            code = code.lower()
            item = device.recovery_codes.filter(identifier=code[:8], used_at__isnull=True).first()
            if item and check_password(code, item.digest):
                item.used_at = now
                item.save(update_fields=["used_at"])
                device.failures = 0
                device.blocked_until = None
                device.save(update_fields=["failures", "blocked_until"])
                return "valid"
    device.failures += 1
    if device.failures >= MAX_ATTEMPTS:
        device.blocked_until = now + BLOCK_TIME
    device.save(update_fields=["failures", "blocked_until"])
    return "blocked" if device.blocked_until else "invalid"


def recovery_codes(device):
    codes = []
    for _ in range(8):
        identifier = token_hex(4)
        while RecoveryCode.objects.filter(identifier=identifier).exists():
            identifier = token_hex(4)
        code = f"{identifier}-{token_hex(12)}"
        RecoveryCode.objects.create(device=device, identifier=identifier, digest=make_password(code))
        codes.append(code)
    return codes


@transaction.atomic
def check_login(user, code, *, issue=None):
    locked, device = locked_device(user)
    if not locked.is_active or locked.password != user.password:
        return "invalid", None
    if device.secret:
        if not code:
            return "required", None
        result = verify(device, code, recovery=True)
        if result != "valid":
            return result, None
    return "valid", issue(locked) if issue else None
