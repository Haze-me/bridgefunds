from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as PasswordError
from django.db import IntegrityError, transaction
from django.db.models import Q
from django.middleware.csrf import get_token
from django.views.decorators.debug import sensitive_variables
from rest_framework import serializers
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.utils import get_md5_hash_password
from referrals.models import Referral
from wallets.models import Wallet
from .auth import check_csrf
from .models import User
from .security import check_login

class AuthThrottle(AnonRateThrottle):
    scope = "auth"

class InvalidSession(APIException):
    status_code = 401
    default_detail = "Invalid credentials or expired session."

class Registration(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    referral = serializers.CharField(required=False, allow_blank=True, max_length=32, write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "first_name", "password", "referral"]

    def validate_username(self, value):
        if "@" in value:
            raise serializers.ValidationError("Use a username without an @ character.")
        return value

    def create(self, data):
        code = data.pop("referral", "")
        password = data.pop("password")
        user = User(**data)
        try:
            validate_password(password, user)
        except PasswordError as error:
            raise ValidationError({"password": error.messages}) from error
        referrer = User.objects.filter(referral_code=code).first() if code else None
        if code and not referrer:
            raise ValidationError({"referral": "Unknown referral code."})
        user.set_password(password)
        try:
            with transaction.atomic():
                user.save()
                Wallet.open_for(user)
                if referrer:
                    Referral.objects.create(referrer=referrer, referred=user)
        except IntegrityError as error:
            raise ValidationError("Username or email is already registered.") from error
        return user

def set_tokens(access, refresh, data=None):
    response = Response(data or {"ok": True})
    response["Cache-Control"] = "no-store"
    for name, value, lifetime, path in [
        ("sim_access", access, api_settings.ACCESS_TOKEN_LIFETIME, "/api/"),
        ("sim_refresh", refresh, api_settings.REFRESH_TOKEN_LIFETIME, "/api/auth/"),
    ]:
        response.set_cookie(name, str(value), max_age=int(lifetime.total_seconds()),
                            path=path, secure=not settings.DEBUG, httponly=True, samesite="Lax")
    return response

def start_session(user, data=None):
    token = RefreshToken.for_user(user)
    token["auth_revision"] = user.auth_revision
    # Simple JWT stores the token during for_user(), before custom claims are added.
    OutstandingToken.objects.filter(jti=token["jti"]).update(token=str(token))
    return set_tokens(token.access_token, token, {"username": user.username, **(data or {})})

@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def csrf(request):
    return Response({"csrfToken": get_token(request)})

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def register(request):
    check_csrf(request)
    form = Registration(data=request.data)
    form.is_valid(raise_exception=True)
    return start_session(form.save())

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
@sensitive_variables("password")
def login(request):
    check_csrf(request)
    identifier = request.data.get("identifier")
    password = request.data.get("password")
    if not isinstance(identifier, str) or not isinstance(password, str) or len(identifier) > 254 or len(password) > 128:
        raise InvalidSession("Invalid credentials.")
    identifier = identifier.strip()
    lookup = Q(email__iexact=identifier) if "@" in identifier else Q(username__iexact=identifier)
    candidate = User.objects.filter(lookup).first()
    user = authenticate(request, username=candidate.username if candidate else identifier, password=password)
    if user is None:
        raise InvalidSession("Invalid credentials.")
    result, response = check_login(user, request.data.get("code"), issue=start_session)
    if result == "required":
        return Response({"two_factor_required": True}, status=202)
    if result == "blocked":
        return Response({"detail": "Too many attempts. Try again in five minutes."}, status=429)
    if result != "valid":
        raise InvalidSession("Invalid, expired or previously used verification credentials.")
    return response

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
def refresh(request):
    check_csrf(request)
    raw = request.COOKIES.get("sim_refresh", "")
    try:
        token = RefreshToken(raw)
        with transaction.atomic():
            outstanding = OutstandingToken.objects.select_for_update().filter(jti=token["jti"]).first()
            user = User.objects.filter(pk=token[api_settings.USER_ID_CLAIM], is_active=True).first()
            if (not outstanding or not user or token.get(api_settings.REVOKE_TOKEN_CLAIM) != get_md5_hash_password(user.password)
                    or token.get("auth_revision", 0) != user.auth_revision):
                raise InvalidSession("Session expired.")
            form = TokenRefreshSerializer(data={"refresh": raw})
            form.is_valid(raise_exception=True)
    except TokenError as error:
        raise InvalidSession("Session expired.") from error
    return set_tokens(form.validated_data["access"], form.validated_data["refresh"])

@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def logout(request):
    check_csrf(request)
    try:
        token = RefreshToken(request.COOKIES.get("sim_refresh", ""))
        with transaction.atomic():
            OutstandingToken.objects.select_for_update().filter(jti=token["jti"]).first()
            token.blacklist()
    except TokenError:
        pass
    response = Response({"ok": True})
    response.delete_cookie("sim_access", path="/api/", samesite="Lax")
    response.delete_cookie("sim_refresh", path="/api/auth/", samesite="Lax")
    return response
