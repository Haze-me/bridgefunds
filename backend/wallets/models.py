from django.conf import settings
from django.db import models

WITHDRAWAL_SOURCES = ("deposit", "interest", "referral")
INVESTMENT_SOURCES = ("deposit", "bonus")

class Wallet(models.Model):
    class Kind(models.TextChoices):
        DEPOSIT = "deposit"
        INTEREST = "interest"
        BONUS = "bonus"
        REFERRAL = "referral"
        RESERVED = "reserved"
        INVESTED = "invested"
        SYSTEM = "system"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.PROTECT)
    kind = models.CharField(max_length=12, choices=Kind.choices)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "kind"], name="wallet_user_kind_unique"),
            models.UniqueConstraint(fields=["kind"], condition=models.Q(user__isnull=True), name="wallet_system_unique"),
            models.CheckConstraint(condition=models.Q(user__isnull=True, kind="system") | (models.Q(user__isnull=False) & ~models.Q(kind="system")), name="wallet_owner_matches_kind"),
        ]

    @classmethod
    def open_for(cls, user):
        cls.objects.bulk_create([cls(user=user, kind=key) for key in cls.Kind if key != cls.Kind.SYSTEM])
