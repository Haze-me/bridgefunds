import base64
from datetime import timedelta
from io import BytesIO

import pyotp
import qrcode
from qrcode.image.svg import SvgPathImage
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .security import cipher, locked_device, recovery_codes, verify
from .security_models import TwoFactor
from .views import start_session


class Proof(serializers.Serializer):
    code = serializers.CharField(max_length=40)
    password = serializers.CharField(max_length=128, trim_whitespace=False, required=False)


def private(data, status=200):
    response = Response(data, status=status)
    response["Cache-Control"] = "no-store"
    return response


@api_view(["GET"])
def status(request):
    enabled = TwoFactor.objects.filter(user=request.user).exclude(secret="").exists()
    return private({"enabled": enabled})


@api_view(["POST"])
def setup(request):
    with transaction.atomic():
        user, device = locked_device(request.user)
        if user.auth_revision != request.user.auth_revision:
            return private({"detail": "Please sign in again."}, 401)
        if device.secret:
            return private({"detail": "2FA is already enabled."}, 409)
        if device.blocked_until and device.blocked_until > timezone.now():
            return private({"detail": "Too many attempts. Try again in five minutes."}, 429)
        secret = pyotp.random_base32()
        device.pending_secret = cipher().encrypt(secret.encode()).decode()
        device.pending_until = timezone.now() + timedelta(minutes=10)
        device.save(update_fields=["pending_secret", "pending_until"])
    uri = pyotp.TOTP(secret).provisioning_uri(name=user.username, issuer_name="BridgeFunds")
    image = BytesIO()
    qrcode.make(uri, image_factory=SvgPathImage).save(image)
    qr = "data:image/svg+xml;base64," + base64.b64encode(image.getvalue()).decode()
    return private({"qr": qr, "manual_key": secret})


def update(request, *, enable):
    form = Proof(data=request.data)
    form.is_valid(raise_exception=True)
    with transaction.atomic():
        user, device = locked_device(request.user)
        if user.auth_revision != request.user.auth_revision:
            return private({"detail": "Please sign in again."}, 401)
        if enable and (device.secret or not device.pending_secret or device.pending_until <= timezone.now()):
            return private({"detail": "Start a new 2FA setup first."}, 409)
        if not enable and not device.secret:
            return private({"detail": "2FA is not enabled."}, 409)
        valid_password = enable or user.check_password(form.validated_data.get("password", ""))
        result = verify(device, form.validated_data["code"], pending=enable, valid_password=valid_password)
        if result == "blocked":
            return private({"detail": "Too many attempts. Try again in five minutes."}, 429)
        if result != "valid":
            return private({"detail": "Invalid, expired or previously used verification credentials."}, 400)
        device.secret = device.pending_secret if enable else ""
        device.pending_secret = ""
        device.pending_until = None
        if not enable:
            device.last_step = -1
            device.recovery_codes.all().delete()
        device.save(update_fields=["secret", "pending_secret", "pending_until", "last_step"])
        user.auth_revision += 1
        user.save(update_fields=["auth_revision"])
        data = {"enabled": enable}
        if enable:
            data["recovery_codes"] = recovery_codes(device)
        response = start_session(user, data=data)
        response["Cache-Control"] = "no-store"
    return response


@api_view(["POST"])
def enable(request):
    return update(request, enable=True)


@api_view(["POST"])
def disable(request):
    return update(request, enable=False)
