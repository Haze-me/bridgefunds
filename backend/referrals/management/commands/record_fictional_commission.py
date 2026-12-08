from decimal import Decimal, InvalidOperation
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from ledger.services import ZERO, post, system_wallet, wallet_for
from wallets.models import Wallet
from referrals.models import Commission, Referral

class Command(BaseCommand):
    help = "Post an isolated Level 1 fictional commission fixture."

    def add_arguments(self, parser):
        parser.add_argument("referral", type=int)
        parser.add_argument("reference")
        parser.add_argument("kind", choices=Commission.Kind.values)
        parser.add_argument("level", type=int)
        parser.add_argument("percent", type=Decimal)
        parser.add_argument("amount", type=Decimal)

    @transaction.atomic
    def handle(self, *args, **options):
        referral = Referral.objects.select_for_update().filter(pk=options["referral"]).first()
        amount, percent = options["amount"], options["percent"]
        level, kind = options["level"], options["kind"]
        reference = f"fictional-commission:{options['reference']}"
        if not referral or level != 1 or len(reference) > 128:
            raise CommandError("Invalid referral, reference or level.")
        try:
            if not (ZERO < amount < Decimal("1e18") and amount == amount.quantize(ZERO)
                    and ZERO <= percent <= 100 and percent == percent.quantize(Decimal(".0001"))):
                raise CommandError("Invalid amount or percent.")
        except InvalidOperation as error:
            raise CommandError("Invalid amount or percent.") from error
        entry = post(reference=reference, debit=system_wallet(),
                     credit=wallet_for(referral.referrer, Wallet.Kind.REFERRAL), amount=amount,
                     kind=f"referral_{kind}", description="Fictional referral commission fixture")
        commission, created = Commission.objects.get_or_create(entry=entry, defaults={
            "referral": referral, "level": level, "percent": percent, "kind": kind,
        })
        if not created and (commission.referral_id, commission.level, commission.percent, commission.kind) != (
            referral.pk, level, percent, kind,
        ):
            raise CommandError("Reference already used for another commission.")
        self.stdout.write("Fictional commission recorded.")
