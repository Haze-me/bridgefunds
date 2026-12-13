from django.core.management.base import BaseCommand
from django.utils import timezone
from investments.models import UserInvestment
from ledger.operations import advance_investment

class Command(BaseCommand):
    help = "Accrue and settle eligible fictional investments."

    def handle(self, *args, **options):
        now = timezone.now()
        checked = matured = 0
        active_ids = UserInvestment.objects.filter(status=UserInvestment.Status.ACTIVE).values_list("pk", flat=True)
        for pk in active_ids.iterator():
            matured += advance_investment(pk, now)
            checked += 1
        self.stdout.write(f"Checked {checked} active investments for due interest. Matured {matured}.")
