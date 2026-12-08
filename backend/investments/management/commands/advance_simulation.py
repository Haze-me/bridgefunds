from django.core.management.base import BaseCommand
from django.utils import timezone
from investments.models import UserInvestment
from ledger.operations import advance_investment

class Command(BaseCommand):
    help = "Accrue and settle eligible fictional investments."

    def handle(self, *args, **options):
        now = timezone.now()
        settled = sum(advance_investment(pk, now) for pk in
                      UserInvestment.objects.filter(status="active").values_list("pk", flat=True).iterator())
        self.stdout.write(f"Settled {settled} simulated investments.")
