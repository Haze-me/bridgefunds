from decimal import Decimal

from django.db import transaction
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from deposits.models import DepositBonus
from ledger.services import lock_wallets
from users.notifications import queue_bonus_notices
from wallets.models import Wallet


class BonusOffer(serializers.Serializer):
    user_ids = serializers.ListField(child=serializers.IntegerField(min_value=1), min_length=1, max_length=100)
    amount = serializers.DecimalField(max_digits=24, decimal_places=6, min_value=Decimal("0.000001"))
    request_key = serializers.UUIDField()


@transaction.atomic
def create_offers(operator, user_ids, amount, request_key):
    wallets = list(Wallet.objects.select_related("user").filter(
        user_id__in=user_ids, user__is_active=True, user__is_staff=False, user__is_superuser=False,
        kind=Wallet.Kind.DEPOSIT,
    ).exclude(user__email=""))
    if len(wallets) != len(user_ids):
        raise ValidationError("Select active members with an email address and an Available Wallet.")
    lock_wallets(*wallets)
    prior = list(DepositBonus.objects.filter(offered_by=operator, request_key=request_key))
    if prior:
        if any(offer.user_id not in user_ids or offer.amount != amount for offer in prior):
            raise ValidationError("This offer request was already used with different details.")
        return len(prior), len(user_ids) - len(prior), True

    pending = set(DepositBonus.objects.filter(
        user_id__in=user_ids, claimed_with__isnull=True,
    ).values_list("user_id", flat=True))
    recipients = [wallet.user for wallet in wallets if wallet.user_id not in pending]
    DepositBonus.objects.bulk_create([
        DepositBonus(user=user, offered_by=operator, amount=amount, request_key=request_key)
        for user in recipients
    ])
    queue_bonus_notices(recipients, amount)
    return len(recipients), len(pending), False


@api_view(["POST"])
@permission_classes([IsAdminUser])
def offer_bonus(request):
    if not request.user.is_superuser:
        raise PermissionDenied()
    form = BonusOffer(data=request.data)
    form.is_valid(raise_exception=True)
    values = form.validated_data
    created, skipped, already_processed = create_offers(
        request.user, set(values["user_ids"]), values["amount"], values["request_key"],
    )
    return Response({"created": created, "already_processed": already_processed, "skipped": skipped})
