from time import monotonic

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from users.models import NotificationEmail
from users.notifications import send_notification

MAX_ATTEMPTS = 5


class Command(BaseCommand):
    help = "Send queued BridgeFunds registration and bonus emails."

    def handle(self, *args, **options):
        pending = NotificationEmail.objects.filter(sent_at__isnull=True, attempts__lt=MAX_ATTEMPTS)
        ids = list(pending.order_by("attempts", "pk").values_list("pk", flat=True)[:100])
        deadline = monotonic() + 25
        sent = failed = 0
        for pk in ids:
            if monotonic() >= deadline:
                break
            with transaction.atomic():
                message = pending.select_for_update(skip_locked=True).filter(pk=pk).first()
                if message is None:
                    continue
                message.attempts += 1
                if send_notification(message):
                    message.sent_at = timezone.now()
                    sent += 1
                else:
                    failed += 1
                message.save(update_fields=["attempts", "sent_at"])
        self.stdout.write(f"Notifications sent: {sent}. Failed attempts: {failed}.")
