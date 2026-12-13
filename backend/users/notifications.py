import logging

from django.conf import settings
from django.core.mail import send_mail

from .models import NotificationEmail

logger = logging.getLogger(__name__)


def queue_registration_notice(user):
    NotificationEmail.objects.create(
        recipient="admin@bridgefundsmanagement.com",
        subject="New BridgeFunds registration",
        body=(
            f"A member verified their email and registered.\n\n"
            f"Name: {user.get_full_name() or 'Not provided'}\n"
            f"Username: {user.username}\nVerified email: {user.email}\n"
            f"Member ID: {user.pk}"
        ),
    )


def queue_bonus_notices(users, amount):
    displayed_amount = f"{amount:,.6f}".rstrip("0").rstrip(".")
    NotificationEmail.objects.bulk_create([
        NotificationEmail(
            recipient=user.email,
            subject="You have a BridgeFunds bonus",
            body=(
                f"Hi {user.get_short_name() or user.username},\n\n"
                f"You were selected for a bonus of {displayed_amount} USDT. "
                "To claim it, submit a new deposit of any positive amount. "
                "When staff approve the deposit, the bonus will be credited to your Bonus Wallet.\n\n"
                "This is a way BridgeFunds appreciates your support."
            ),
        ) for user in users
    ])


def send_notification(message):
    try:
        if send_mail(message.subject, message.body, settings.DEFAULT_FROM_EMAIL, [message.recipient]) == 1:
            return True
        logger.warning("Mail backend did not accept notification %s", message.pk)
    except (OSError, ValueError) as error:
        logger.warning("Delivery failed for notification %s (%s)", message.pk, type(error).__name__)
    return False
