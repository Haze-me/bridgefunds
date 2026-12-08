from decimal import Decimal
from django.core.management.base import BaseCommand
from django.db import transaction
from deposits.models import DepositMethod
from withdrawals.models import WithdrawalMethod
from investments.models import InvestmentPlan

class Command(BaseCommand):
    help = "Create fictional testing plans and methods without updating existing configuration."

    @transaction.atomic
    def handle(self, *args, **options):
        for index, name in enumerate(("Basics", "Allocation", "Diversification", "Risk", "Review", "Scenarios"), 1):
            InvestmentPlan.objects.get_or_create(name=f"Fictional {name}", defaults={
                "minimum": Decimal("1"), "maximum": Decimal("1000"), "duration_days": 7 * index,
                "illustrative_rate": Decimal(index) / 2,
            })
        for method, count in [(DepositMethod, 5), (WithdrawalMethod, 3)]:
            for index in range(1, count + 1):
                method.objects.get_or_create(code=f"fictional-{index}", defaults={"name": f"Fictional method {index}"})
        self.stdout.write("Fictional configuration is ready.")
