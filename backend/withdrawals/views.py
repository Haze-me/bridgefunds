from decimal import Decimal

from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from ledger.api import ActiveOptions, RecordAPI, RequestInput
from ledger.operations import withdraw_request, withdraw_transition
from ledger.services import wallet_for, withdrawable_balance
from .models import Withdrawal, WithdrawalDestination, WithdrawalMethod
from wallets.models import WITHDRAWAL_SOURCES

class MethodData(serializers.ModelSerializer):
    class Meta:
        model = WithdrawalMethod
        fields = ["id", "name", "coin", "network", "fee"]

class WithdrawalData(serializers.ModelSerializer):
    method = serializers.StringRelatedField()

    class Meta:
        model = Withdrawal
        fields = ["reference", "amount", "fee", "method", "coin", "network", "destination", "source_wallet", "status", "created_at"]


class WithdrawalInput(RequestInput):
    source_wallet = serializers.ChoiceField(choices=WITHDRAWAL_SOURCES, default="deposit")


class WithdrawalConfirmation(WithdrawalInput):
    destination = serializers.CharField(max_length=128)
    coin = serializers.CharField(max_length=16)
    network = serializers.CharField(max_length=40)
    fee = serializers.DecimalField(max_digits=18, decimal_places=6, min_value=Decimal("0"))

class WithdrawalOptions(ActiveOptions):
    model = WithdrawalMethod
    serializer_class = MethodData

class WithdrawalRecords(RecordAPI):
    model = Withdrawal
    serializer_class = WithdrawalData

    def create(self, request, *args, **kwargs):
        form = WithdrawalConfirmation(data=request.data)
        form.is_valid(raise_exception=True)
        data = form.validated_data
        method = WithdrawalMethod.objects.filter(pk=data["target"]).first()
        if method is None:
            raise ValidationError({"target": "Choose a withdrawal method from the list."})
        record = withdraw_request(
            request.user, data["request_key"], data["amount"], method, data["source_wallet"],
            destination=data["destination"], quoted_terms=(data["coin"], data["network"], data["fee"]),
        )
        return Response(self.get_serializer(record).data, status=201)


@api_view(["POST"])
def quote(request):
    form = WithdrawalInput(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    method = WithdrawalMethod.objects.filter(pk=data["target"], active=True).first()
    if method is None:
        raise ValidationError({"target": "This withdrawal method is no longer available. Choose another method."})
    available = withdrawable_balance(wallet_for(request.user, data["source_wallet"]))
    remaining = available - data["amount"] - method.fee
    if remaining < 0:
        message = "Your available balance does not cover the amount and fee."
        if data["source_wallet"] == "referral":
            message += " Referral earnings unlock after seven days."
        raise ValidationError({"amount": message})
    address = WithdrawalDestination.objects.filter(
        user=request.user, coin=method.coin, network=method.network,
    ).values_list("address", flat=True).first()
    return Response({
        "method": method.name, "coin": method.coin, "network": method.network,
        "fee": str(method.fee), "available": str(available), "remaining": str(remaining),
        "destination": address or "",
    })

@api_view(["POST"])
@permission_classes([IsAdminUser])
def transition(request, pk):
    if not request.user.has_perm("withdrawals.change_withdrawal"):
        raise PermissionDenied()
    new_status = request.data.get("status")
    if not isinstance(new_status, str) or new_status not in {"approved", "rejected", "completed"}:
        raise ValidationError({"status": "Choose approved, rejected or completed."})
    try:
        record = withdraw_transition(pk, new_status)
    except Withdrawal.DoesNotExist as error:
        raise NotFound() from error
    return Response(WithdrawalData(record).data)
