from django.db import migrations


def seed_methods(apps, schema_editor):
    methods = apps.get_model("withdrawals", "WithdrawalMethod").objects.using(schema_editor.connection.alias)
    for code, name, coin, network in (
        ("sim-btc", "Bitcoin", "BTC", "Bitcoin"),
        ("sim-eth", "Ethereum", "ETH", "Ethereum"),
        ("sim-usdt-trc20", "Tether", "USDT", "TRC20"),
    ):
        methods.get_or_create(code=code, defaults={"name": name, "coin": coin, "network": network})
    for number in range(1, 4):
        methods.filter(code=f"fictional-{number}", name=f"Fictional method {number}").update(active=False)


class Migration(migrations.Migration):
    dependencies = [("withdrawals", "0003_withdrawal_coin_withdrawal_destination_and_more")]
    operations = [migrations.RunPython(seed_methods, migrations.RunPython.noop)]
