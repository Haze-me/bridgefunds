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


TRANSACTION_UPDATES = {
    ("Deposit", "pending"): (
        "received", "We received your deposit request. Our team will review it and email you with a decision.",
    ),
    ("Deposit", "confirmed"): (
        "approved", "We approved your deposit and credited the amount to your Available Wallet.",
    ),
    ("Deposit", "rejected"): (
        "rejected", "After review, we were unable to approve your deposit request. "
        "Your Available Wallet balance did not change.",
    ),
    ("Withdrawal", "pending"): (
        "received", "We received your withdrawal request. Our team will review it and email you with a decision.",
    ),
    ("Withdrawal", "approved"): (
        "approved", "We approved your withdrawal request. "
        "It is awaiting completion, and we will email you once it is complete.",
    ),
    ("Withdrawal", "rejected"): (
        "rejected", "After review, we were unable to approve your withdrawal request. "
        "We returned the reserved amount and any fee to the wallet you selected.",
    ),
    ("Withdrawal", "completed"): (
        "completed", "Your withdrawal request is complete.",
    ),
}


def queue_transaction_notice(record, operation):
    user = record.user
    update = TRANSACTION_UPDATES.get((operation, record.status))
    if not update or not user.email:
        return
    status, detail = update
    name = user.get_full_name() or user.username
    amount = f"{record.amount:,.6f}".rstrip("0").rstrip(".")
    NotificationEmail.objects.create(
        recipient=user.email,
        subject=f"BridgeFunds {operation.lower()} {status}",
        body=(
            f"Hello {name},\n\n"
            f"{detail}\n\n"
            f"{operation} amount: {amount} USDT\n"
            f"Request reference: {record.reference}\n\n"
            f"You can view the request in your {operation.lower()} history after signing in to BridgeFunds. "
            "If you have a question, contact BridgeFunds Support and include the request reference.\n\n"
            "Kind regards,\n"
            "BridgeFunds Support"
        ),
    )


def send_notification(message):
    try:
        if send_mail(message.subject, message.body, settings.DEFAULT_FROM_EMAIL, [message.recipient]) == 1:
            return True
        logger.warning("Mail backend did not accept notification %s", message.pk)
    except (OSError, ValueError) as error:
        logger.warning("Delivery failed for notification %s (%s)", message.pk, type(error).__name__)
    return False
