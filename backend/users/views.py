from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as PasswordError
from django.db import IntegrityError, transaction
from django.db.models import Q, Value
from django.db.models.functions import Greatest
from django.middleware.csrf import get_token
from django.utils import timezone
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
from .auth import active_sessions, check_csrf, idle_limit
from .email_verification import email_verification
from .models import AuthSession, User
from .notifications import queue_registration_notice
from .security import check_login

class AuthThrottle(AnonRateThrottle):
    scope = "auth"

class InvalidSession(APIException):
    status_code = 401
    default_detail = "Invalid credentials or expired session."

class Registration(serializers.ModelSerializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirm_password = serializers.CharField(required=False, write_only=True, trim_whitespace=False, max_length=128)
    referral = serializers.CharField(required=False, allow_blank=True, max_length=32, write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "first_name", "password", "confirm_password", "referral"]

    def validate_username(self, value):
        if "@" in value:
            raise serializers.ValidationError("Use a username without an @ character.")
        return value

    def validate(self, data):
        confirmation = data.pop("confirm_password", None)
        if confirmation is not None and data["password"] != confirmation:
            raise ValidationError({"confirm_password": "Passwords do not match."})
        user = User(**{key: value for key, value in data.items() if key not in {"referral", "password"}})
        try:
            validate_password(data["password"], user)
        except PasswordError as error:
            raise ValidationError({"password": error.messages}) from error
        if User.objects.filter(email__iexact=data["email"]).exists():
            raise ValidationError({"email": "Email is already in use."})
        if data.get("referral") and not User.objects.filter(referral_code=data["referral"]).exists():
            raise ValidationError({"referral": "Unknown referral code."})
        return data

    def create(self, data):
        code = data.pop("referral", "")
        password = data.pop("password")
        user = User(**data)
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
                queue_registration_notice(user)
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

@transaction.atomic
def start_session(user, data=None):
    now = timezone.now()
    AuthSession.objects.filter(user=user, last_activity__lte=now - idle_limit(user)).delete()
    session = AuthSession.objects.create(user=user, last_activity=now)
    token = RefreshToken.for_user(user)
    token["session_id"] = str(session.pk)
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
    email = form.validated_data["email"]
    return email_verification(
        request, purpose="register", recipient=email, identity=email.casefold(),
        payload=form.validated_data, action=lambda: start_session(form.save()),
    )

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

class RecoveryEmail(serializers.Serializer):
    email = serializers.EmailField()


class PasswordRecovery(RecoveryEmail):
    password = serializers.CharField(trim_whitespace=False, max_length=128)
    confirm_password = serializers.CharField(trim_whitespace=False, max_length=128)

    def validate(self, data):
        if data["password"] != data["confirm_password"]:
            raise ValidationError({"confirm_password": "Passwords do not match."})
        return data


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([AuthThrottle])
@sensitive_variables("password", "form")
def reset_password(request):
    check_csrf(request)
    form = RecoveryEmail(data=request.data)
    form.is_valid(raise_exception=True)
    email = form.validated_data["email"]
    user = User.objects.filter(email__iexact=email, is_active=True).first()
    credentials = [user.pk, user.password, user.auth_revision] if user else None

    def save_password():
        if not user:
            raise ValidationError("This code is invalid or has expired. Request a new code.")
        current = User.objects.select_for_update().get(pk=user.pk)
        if (not current.is_active or current.email != user.email
                or [current.pk, current.password, current.auth_revision] != credentials):
            raise ValidationError("Your account details have changed. Request a new code.")
        form = PasswordRecovery(data=request.data)
        form.is_valid(raise_exception=True)
        password = form.validated_data["password"]
        try:
            validate_password(password, current)
        except PasswordError as error:
            raise ValidationError({"password": error.messages}) from error
        current.set_password(password)
        current.auth_revision += 1
        current.save(update_fields=["password", "auth_revision"])
        AuthSession.objects.filter(user=current).delete()
        response = Response({"ok": True})
        response.delete_cookie("sim_access", path="/api/", samesite="Lax")
        response.delete_cookie("sim_refresh", path="/api/auth/", samesite="Lax")
        return response

    return email_verification(
        request, purpose="reset-password", recipient=user.email if user else email,
        identity=email.casefold(), payload=credentials, action=save_password,
        send=user is not None, hide_delivery_error=True,
    )


@api_view(["GET", "POST"])
def session_activity(request):
    now = timezone.now()
    sessions = active_sessions(request.user, request.auth, now)
    if request.method == "POST":
        sessions.update(last_activity=Greatest("last_activity", Value(now)))

    session = sessions.first()
    if session is None:
        raise InvalidSession("Session expired.")
    remaining = session.last_activity + idle_limit(request.user) - timezone.now()
    response = Response({"idle_remaining_ms": max(0, int(remaining.total_seconds() * 1000))})
    response["Cache-Control"] = "no-store"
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
                    or token.get("auth_revision", 0) != user.auth_revision
                    or not active_sessions(user, token, timezone.now()).exists()):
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
            AuthSession.objects.filter(pk=token.get("session_id"), user_id=token[api_settings.USER_ID_CLAIM]).delete()
            token.blacklist()
    except TokenError:
        pass
    response = Response({"ok": True})
    response.delete_cookie("sim_access", path="/api/", samesite="Lax")
    response.delete_cookie("sim_refresh", path="/api/auth/", samesite="Lax")
    return response
