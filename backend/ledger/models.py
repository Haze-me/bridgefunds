from django.db import models
from wallets.models import Wallet

class Entry(models.Model):
    reference = models.CharField(max_length=128, unique=True)
    debit = models.ForeignKey(Wallet, on_delete=models.PROTECT, related_name="debits")
    credit = models.ForeignKey(Wallet, on_delete=models.PROTECT, related_name="credits")
    amount = models.DecimalField(max_digits=24, decimal_places=6)
    kind = models.CharField(max_length=32)
    description = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=models.Q(amount__gt=0), name="ledger_positive_amount"),
            models.CheckConstraint(condition=~models.Q(debit=models.F("credit")), name="ledger_distinct_wallets"),
        ]
