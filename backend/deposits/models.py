from django.db import models
from ledger.records import Method, RequestRecord

class DepositMethod(Method):
    identifier_label = models.CharField(max_length=64, blank=True, default="")

    @property
    def identifier(self):
        if self.identifier_label:
            return self.identifier_label
        return f"SIMULATION-ONLY:{self.identifier_label or self.code}:NON-PAYABLE"

class Deposit(RequestRecord):
    class Status(models.TextChoices):
        PENDING = "pending"
        CONFIRMED = "confirmed"
        REJECTED = "rejected"
        EXPIRED = "expired"

    method = models.ForeignKey(DepositMethod, on_delete=models.PROTECT)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)


class DepositProof(models.Model):
    deposit = models.OneToOneField(Deposit, on_delete=models.PROTECT, related_name="proof")
    image = models.BinaryField(editable=False)
    content_type = models.CharField(max_length=16, editable=False)
    digest = models.CharField(max_length=64, editable=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)
