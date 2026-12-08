from uuid import uuid4
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models.functions import Lower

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


from .security_models import RecoveryCode, TwoFactor  # noqa: F401
