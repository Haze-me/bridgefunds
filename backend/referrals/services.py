from decimal import Decimal, ROUND_DOWN
from django.db import transaction

from ledger.services import ZERO, lock_wallets, post, system_wallet
from wallets.models import Wallet
from .models import Commission, CommissionRate, Referral

EVENT_TYPES = {
    Commission.Kind.DEPOSIT: "deposit_confirmed",
    Commission.Kind.INTEREST: "interest_settled",
    Commission.Kind.INVESTMENT: "investment_opened",
}


class CommissionEvent:
    def __init__(self, user, kind, amount):
        self.kind = kind
        self.base_amount = amount
        self.referral = Referral.objects.filter(referred=user).exclude(referrer=user).first()
        self.percent = ZERO
        if self.referral:
            self.percent = (CommissionRate.objects.filter(kind=kind).values_list("percent", flat=True).first() or ZERO)
        self.amount = (amount * self.percent / Decimal(100)).quantize(ZERO, rounding=ROUND_DOWN)
        self.wallets = ()
        if self.amount:
            referral_wallet, _ = Wallet.objects.get_or_create(user_id=self.referral.referrer_id, kind=Wallet.Kind.REFERRAL)
            self.wallets = (system_wallet(), referral_wallet)

    def lock_with(self, *wallets):
        lock_wallets(*wallets, *self.wallets)

    @transaction.atomic
    def settle(self, source_entry):
        if not self.wallets:
            return
        if (source_entry.kind != EVENT_TYPES[self.kind] or source_entry.amount != self.base_amount
                or source_entry.credit.user_id != self.referral.referred_id):
            raise ValueError("The posted event does not match this commission.")
        # Callers lock source and commission wallets together before posting either entry.
        lock_wallets(*self.wallets)
        if Commission.objects.filter(source_entry=source_entry).exists():
            return
        system, referral_wallet = self.wallets
        entry = post(
            reference=f"referral-event:{source_entry.pk}", debit=system, credit=referral_wallet,
            amount=self.amount, kind=f"referral_{self.kind}", description="Simulated direct referral commission",
        )
        Commission.objects.create(referral=self.referral, source_entry=source_entry, entry=entry,
                                  level=1, percent=self.percent, kind=self.kind)
