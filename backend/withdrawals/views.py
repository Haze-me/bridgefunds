from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from ledger.api import ActiveOptions, RecordAPI
from ledger.operations import withdraw_request, withdraw_transition
from .models import Withdrawal, WithdrawalMethod
from wallets.models import WITHDRAWAL_SOURCES

class MethodData(serializers.ModelSerializer):
    class Meta:
        model = WithdrawalMethod
        fields = ["id", "name", "fee"]

class WithdrawalData(serializers.ModelSerializer):
    method = serializers.StringRelatedField()

    class Meta:
        model = Withdrawal
        fields = ["reference", "amount", "fee", "method", "source_wallet", "status", "created_at"]

class WithdrawalOptions(ActiveOptions):
    model = WithdrawalMethod
    serializer_class = MethodData

class WithdrawalRecords(RecordAPI):
    source_choices = WITHDRAWAL_SOURCES
    model = Withdrawal
    target_model = WithdrawalMethod
    serializer_class = WithdrawalData
    operation = staticmethod(withdraw_request)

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
