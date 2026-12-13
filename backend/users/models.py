from uuid import uuid4
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower
from django.utils import timezone

def referral_code():
    return uuid4().hex

class User(AbstractUser):
    email = models.EmailField()
    referral_code = models.CharField(max_length=32, unique=True, default=referral_code, editable=False)
    auth_revision = models.PositiveIntegerField(default=0, editable=False)

    def _get_session_auth_hash(self, secret=None):
        base = super()._get_session_auth_hash(secret)
        if not self.auth_revision:
            return base
        from django.utils.crypto import salted_hmac
        return salted_hmac("hazemobile.session_revision", f"{base}:{self.auth_revision}",
                           secret=secret, algorithm="sha256").hexdigest()

    class Meta:
        constraints = [
            models.UniqueConstraint(Lower("email"), name="users_email_ci_unique"),
            models.UniqueConstraint(Lower("username"), name="users_username_ci_unique"),
        ]


class NotificationEmail(models.Model):
    recipient = models.EmailField()
    subject = models.CharField(max_length=120)
    body = models.TextField()
    attempts = models.PositiveSmallIntegerField(default=0)
    sent_at = models.DateTimeField(null=True, blank=True)


class AuthSession(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    last_activity = models.DateTimeField(default=timezone.now)


class EmailChallenge(models.Model):
    key = models.CharField(max_length=64, primary_key=True)
    nonce = models.UUIDField(default=uuid4)
    binding = models.CharField(max_length=64, blank=True)
    code_digest = models.CharField(max_length=64, blank=True)
    sent_at = models.DateTimeField(null=True)
    window_started_at = models.DateTimeField(default=timezone.now)
    attempts = models.PositiveSmallIntegerField(default=0)
    send_count = models.PositiveSmallIntegerField(default=0)


from .security_models import RecoveryCode, TwoFactor  # noqa: F401
