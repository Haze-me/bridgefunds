from django.db import models
from django.conf import settings
from ledger.records import Method, RequestRecord
from wallets.models import WITHDRAWAL_SOURCES

class WithdrawalMethod(Method):
    coin = models.CharField(max_length=16, default="USDT")
    network = models.CharField(max_length=40, default="Simulation")
    fee = models.DecimalField(max_digits=18, decimal_places=6, default=0)

    class Meta:
        constraints = [models.CheckConstraint(condition=models.Q(fee__gte=0), name="withdrawal_method_nonnegative_fee")]


class WithdrawalDestination(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    coin = models.CharField(max_length=16)
    network = models.CharField(max_length=40)
    address = models.CharField(max_length=128)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "coin", "network"], name="withdrawal_destination_unique")]


class Withdrawal(RequestRecord):
    class Status(models.TextChoices):
        PENDING = "pending"
        APPROVED = "approved"
        REJECTED = "rejected"
        COMPLETED = "completed"

    method = models.ForeignKey(WithdrawalMethod, on_delete=models.PROTECT)
    fee = models.DecimalField(max_digits=18, decimal_places=6)
    coin = models.CharField(max_length=16, blank=True, default="")
    network = models.CharField(max_length=40, blank=True, default="")
    destination = models.CharField(max_length=128, blank=True, default="")
    source_wallet = models.CharField(max_length=12, default="deposit")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)

    class Meta(RequestRecord.Meta):
        constraints = [
            *RequestRecord.Meta.constraints,
            models.CheckConstraint(condition=models.Q(source_wallet__in=WITHDRAWAL_SOURCES), name="withdrawal_allowed_source"),
        ]
