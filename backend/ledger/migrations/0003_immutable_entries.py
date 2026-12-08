from django.db import migrations

class Migration(migrations.Migration):
    dependencies = [("ledger", "0002_initial")]
    operations = [migrations.RunSQL(
        """
        CREATE FUNCTION protect_ledger_entry() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
            RAISE EXCEPTION 'Posted ledger entries cannot be updated or deleted';
        END;
        $$;
        CREATE TRIGGER immutable_ledger_entry BEFORE UPDATE OR DELETE ON ledger_entry
        FOR EACH ROW EXECUTE FUNCTION protect_ledger_entry();
        """,
        """
        DROP TRIGGER immutable_ledger_entry ON ledger_entry;
        DROP FUNCTION protect_ledger_entry();
        """,
    )]
