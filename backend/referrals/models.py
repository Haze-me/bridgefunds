from django.conf import settings
from django.db import models

class Referral(models.Model):
    referrer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="referrals")
    referred = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="referral")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.CheckConstraint(condition=~models.Q(referrer=models.F("referred")), name="referral_no_self")]

class Commission(models.Model):
    class Kind(models.TextChoices):
        DEPOSIT = "deposit", "Deposit Commission"
        INTEREST = "interest", "Interest Commission"
        INVESTMENT = "investment", "Investment Commission"

    referral = models.ForeignKey(Referral, on_delete=models.PROTECT)
    entry = models.OneToOneField("ledger.Entry", on_delete=models.PROTECT)
    source_entry = models.OneToOneField("ledger.Entry", null=True, blank=True, on_delete=models.PROTECT,
                                        related_name="referral_commission")
    level = models.PositiveSmallIntegerField()
    percent = models.DecimalField(max_digits=8, decimal_places=4)
    kind = models.CharField(max_length=12, choices=Kind.choices)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(source_entry__isnull=True) | models.Q(level=1, percent__gt=0, percent__lte=100),
                name="commission_automatic_level_one_and_valid_percent",
            ),
        ]


class CommissionRate(models.Model):
    kind = models.CharField(max_length=12, choices=Commission.Kind.choices, unique=True)
    percent = models.DecimalField(max_digits=7, decimal_places=4, default="10.0000",
                                  help_text="Percentage of a new simulated event. Set to zero to disable.")

    class Meta:
        constraints = [models.CheckConstraint(
            condition=models.Q(kind__in=Commission.Kind.values, percent__gte=0, percent__lte=100),
            name="commission_rate_valid_kind_and_percent",
        )]

    def __str__(self):
        return self.get_kind_display()
