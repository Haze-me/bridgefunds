from django.db import models
from ledger.records import Method, RequestRecord
from wallets.models import WITHDRAWAL_SOURCES

class WithdrawalMethod(Method):
    fee = models.DecimalField(max_digits=18, decimal_places=6, default=0)

    class Meta:
        constraints = [models.CheckConstraint(condition=models.Q(fee__gte=0), name="withdrawal_method_nonnegative_fee")]

class Withdrawal(RequestRecord):
    class Status(models.TextChoices):
        PENDING = "pending"
        APPROVED = "approved"
        REJECTED = "rejected"
        COMPLETED = "completed"

    method = models.ForeignKey(WithdrawalMethod, on_delete=models.PROTECT)
    fee = models.DecimalField(max_digits=18, decimal_places=6)
    source_wallet = models.CharField(max_length=12, default="deposit")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)

    class Meta(RequestRecord.Meta):
        constraints = [
            *RequestRecord.Meta.constraints,
            models.CheckConstraint(condition=models.Q(source_wallet__in=WITHDRAWAL_SOURCES), name="withdrawal_allowed_source"),
        ]
