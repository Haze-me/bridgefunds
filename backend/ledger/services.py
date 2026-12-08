from decimal import Decimal
from django.db import transaction
from django.db.models import Sum
from rest_framework.exceptions import ValidationError
from wallets.models import Wallet
from .models import Entry

ZERO = Decimal("0.000000")

def balance(wallet):
    credits = wallet.credits.aggregate(total=Sum("amount", default=ZERO))["total"]
    debits = wallet.debits.aggregate(total=Sum("amount", default=ZERO))["total"]
    return credits - debits

def wallet_for(user, kind):
    return Wallet.objects.get(user=user, kind=kind)

def system_wallet():
    return Wallet.objects.get_or_create(user=None, kind=Wallet.Kind.SYSTEM)[0]

def lock_wallets(*wallets):
    list(Wallet.objects.select_for_update().filter(pk__in=[wallet.pk for wallet in wallets]).order_by("pk"))

@transaction.atomic
def post(*, reference, debit, credit, amount, kind, description):
    if not isinstance(amount, Decimal) or not amount.is_finite() or amount <= ZERO or decimal_precision(amount) > 6 or debit.pk == credit.pk:
        raise ValidationError("Invalid ledger movement.")
    lock_wallets(debit, credit)
    prior = Entry.objects.filter(reference=reference).first()
    if prior:
        if (prior.debit_id, prior.credit_id, prior.amount, prior.kind) != (debit.pk, credit.pk, amount, kind):
            raise ValidationError("Reference already used for another movement.")
        return prior
    if debit.user_id and balance(debit) < amount:
        raise ValidationError("Insufficient simulated funds.")
    return Entry.objects.create(reference=reference, debit=debit, credit=credit, amount=amount, kind=kind, description=description)

def decimal_precision(amount):
    return max(0, -amount.as_tuple().exponent)
