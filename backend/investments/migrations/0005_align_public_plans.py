from decimal import Decimal

from django.db import migrations


def align_public_plans(apps, schema_editor):
    Plan = apps.get_model("investments", "InvestmentPlan")
    plans = Plan.objects.using(schema_editor.connection.alias)
    for name, minimum, maximum, rate, months in (
        ("Classic Plan", 100, 4999, "1", 6),
        ("Professional Plan", 5000, 19999, "1.5", 6),
        ("Executive Plan", 20000, 49999, "2", 6),
        ("Standard Plan", 50000, 1000000, "3", 6),
        ("Platinum Plan", 100000, 1000000, "3.5", 6),
        ("Promo Plan", 15000, 1000000, "5", 1),
    ):
        plans.update_or_create(name=name, defaults={
            "minimum": minimum, "maximum": maximum, "illustrative_rate": Decimal(rate),
            "duration_days": 30 * months, "duration_months": months,
            "payout_schedule": "weekly" if months == 6 else "daily_maturity", "active": True,
        })
    plans.filter(name__in=[
        f"Fictional {topic}" for topic in ("Basics", "Allocation", "Diversification", "Risk", "Review", "Scenarios")
    ]).update(active=False)


class Migration(migrations.Migration):
    dependencies = [("investments", "0004_investmentplan_duration_months_and_more")]
    operations = [migrations.RunPython(align_public_plans)]
