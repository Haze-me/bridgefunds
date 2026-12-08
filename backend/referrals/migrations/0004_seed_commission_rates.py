from decimal import Decimal

from django.db import migrations


def seed_rates(apps, schema_editor):
    Rate = apps.get_model("referrals", "CommissionRate")
    for kind in ("deposit", "interest", "investment"):
        Rate.objects.using(schema_editor.connection.alias).get_or_create(
            kind=kind, defaults={"percent": Decimal("1.5000")},
        )


class Migration(migrations.Migration):
    dependencies = [("referrals", "0003_commissionrate_commission_source_entry_and_more")]
    operations = [migrations.RunPython(seed_rates, migrations.RunPython.noop)]
