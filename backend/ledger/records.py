from uuid import uuid4
from django.conf import settings
from django.db import models

def reference():
    return uuid4().hex

class RequestRecord(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    reference = models.CharField(max_length=32, unique=True, default=reference, editable=False)
    request_key = models.UUIDField()
    amount = models.DecimalField(max_digits=24, decimal_places=6)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True
        constraints = [
            models.UniqueConstraint(fields=["user", "request_key"], name="%(app_label)s_user_request_unique"),
            models.CheckConstraint(condition=models.Q(amount__gt=0), name="%(app_label)s_positive_amount"),
        ]

class Method(models.Model):
    name = models.CharField(max_length=100)
    code = models.SlugField(unique=True)
    active = models.BooleanField(default=True)

    class Meta:
        abstract = True

    def __str__(self):
        return self.name
