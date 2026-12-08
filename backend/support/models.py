from uuid import uuid4

from django.conf import settings
from django.db import models


def ticket_reference():
    return f"SUP-{uuid4().hex.upper()}"


class Ticket(models.Model):
    class Status(models.TextChoices):
        OPEN = "open", "Open"
        IN_PROGRESS = "in_progress", "In Progress"
        RESOLVED = "resolved", "Resolved"
        CLOSED = "closed", "Closed"

    class Category(models.TextChoices):
        GENERAL = "general", "General"
        ACCOUNT = "account", "Account"
        WALLET = "wallet", "Wallet"
        INVESTMENTS = "investments", "Investments"
        TECHNICAL = "technical", "Technical"
        CHAT = "chat", "Support chat"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    reference = models.CharField(max_length=36, default=ticket_reference, unique=True, editable=False)
    subject = models.CharField(max_length=160)
    category = models.CharField(max_length=20, choices=Category.choices)
    message = models.TextField(max_length=5000)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.reference


class Reply(models.Model):
    ticket = models.ForeignKey(Ticket, on_delete=models.PROTECT, related_name="replies")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    from_staff = models.BooleanField(default=False)
    message = models.TextField(max_length=5000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("pk",)
