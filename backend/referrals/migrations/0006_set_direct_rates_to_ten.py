from decimal import Decimal

from django.db import migrations


def set_rates(apps, schema_editor):
    Rate = apps.get_model("referrals", "CommissionRate")
    for kind in ("deposit", "interest", "investment"):
        Rate.objects.using(schema_editor.connection.alias).update_or_create(
            kind=kind, defaults={"percent": Decimal("10.0000")},
        )


class Migration(migrations.Migration):
    dependencies = [("referrals", "0005_alter_commissionrate_percent")]
    operations = [migrations.RunPython(set_rates)]
