from django.conf import settings
from django.db import models


class TwoFactor(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    secret = models.TextField(blank=True)
    pending_secret = models.TextField(blank=True)
    pending_until = models.DateTimeField(null=True)
    last_step = models.BigIntegerField(default=-1)
    failures = models.PositiveSmallIntegerField(default=0)
    blocked_until = models.DateTimeField(null=True)


class RecoveryCode(models.Model):
    device = models.ForeignKey(TwoFactor, on_delete=models.CASCADE, related_name="recovery_codes")
    identifier = models.CharField(max_length=8, unique=True)
    digest = models.CharField(max_length=128)
    used_at = models.DateTimeField(null=True)
