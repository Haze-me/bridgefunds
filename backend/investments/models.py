from django.db import models
from ledger.records import RequestRecord
from wallets.models import INVESTMENT_SOURCES

class PayoutSchedule(models.TextChoices):
    TERM = "term", "Full-term rate · paid at maturity"
    WEEKLY = "weekly", "Daily rate · paid weekly"
    DAILY_MATURITY = "daily_maturity", "Daily rate · paid at maturity"


class InvestmentPlan(models.Model):
    name = models.CharField(max_length=100, unique=True)
    minimum = models.DecimalField(max_digits=18, decimal_places=6)
    maximum = models.DecimalField(max_digits=18, decimal_places=6)
    duration_days = models.PositiveSmallIntegerField()
    duration_months = models.PositiveSmallIntegerField(null=True, blank=True)
    illustrative_rate = models.DecimalField(max_digits=8, decimal_places=4, help_text="Fictional rate per day or full term, according to the payout schedule.")
    payout_schedule = models.CharField(max_length=16, choices=PayoutSchedule.choices, default=PayoutSchedule.TERM)
    active = models.BooleanField(default=True)

    class Meta:
        constraints = [models.CheckConstraint(
            condition=models.Q(minimum__gt=0, maximum__gte=models.F("minimum"),
                               duration_days__gt=0, illustrative_rate__gte=0),
            name="investment_valid_plan_terms",
        )]

    def __str__(self):
        return self.name

class UserInvestment(RequestRecord):
    class Status(models.TextChoices):
        ACTIVE = "active"
        MATURED = "matured"

    plan = models.ForeignKey(InvestmentPlan, on_delete=models.PROTECT)
    source_wallet = models.CharField(max_length=12, default="deposit")
    illustrative_rate = models.DecimalField(max_digits=8, decimal_places=4)
    payout_schedule = models.CharField(max_length=16, choices=PayoutSchedule.choices, default=PayoutSchedule.TERM)
    paid_through_day = models.PositiveSmallIntegerField(default=0)
    starts_at = models.DateTimeField()
    matures_at = models.DateTimeField()
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.ACTIVE)

    class Meta(RequestRecord.Meta):
        constraints = [
            *RequestRecord.Meta.constraints,
            models.CheckConstraint(condition=models.Q(source_wallet__in=INVESTMENT_SOURCES), name="investment_allowed_source"),
        ]

class InterestAccrual(models.Model):
    investment = models.ForeignKey(UserInvestment, on_delete=models.PROTECT, related_name="accruals")
    day = models.PositiveSmallIntegerField()
    amount = models.DecimalField(max_digits=24, decimal_places=6)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["investment", "day"], name="investment_unique_accrual_day"),
            models.CheckConstraint(condition=models.Q(day__gt=0, amount__gte=0), name="investment_valid_accrual"),
        ]
