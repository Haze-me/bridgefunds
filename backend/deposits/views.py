from django.db import transaction
from django.db.models import Exists, OuterRef

from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from ledger.api import RecordAPI, ActiveOptions
from ledger.operations import deposit_request, deposit_transition
from .models import Deposit, DepositMethod, DepositProof
from .proof import read_proof

class MethodData(serializers.ModelSerializer):
    identifier = serializers.CharField(read_only=True)

    class Meta:
        model = DepositMethod
        fields = ["id", "name", "code", "identifier", "coin_type"]

class DepositData(serializers.ModelSerializer):
    method = serializers.StringRelatedField()
    identifier = serializers.CharField(source="method.identifier")
    has_proof = serializers.SerializerMethodField()

    def get_has_proof(self, record):
        if hasattr(record, "proof_attached"):
            return record.proof_attached
        return DepositProof.objects.filter(deposit=record).exists()

    class Meta:
        model = Deposit
        fields = ["reference", "amount", "method", "identifier", "status", "created_at", "has_proof"]

class DepositOptions(ActiveOptions):
    model = DepositMethod
    serializer_class = MethodData

    def get_queryset(self):
        return DepositMethod.in_display_order(super().get_queryset())

class DepositRecords(RecordAPI):
    model = Deposit
    target_model = DepositMethod
    serializer_class = DepositData
    operation = staticmethod(deposit_request)

    def get_queryset(self):
        return super().get_queryset().select_related("method").annotate(
            proof_attached=Exists(DepositProof.objects.filter(deposit_id=OuterRef("pk"))),
        )


class DepositWithProof(DepositRecords):
    http_method_names = ["post", "options"]

    def create(self, request, *args, **kwargs):
        upload = request.FILES.get("proof")
        if upload is None:
            raise ValidationError({"proof": "Upload a sample deposit slip to continue."})
        data = read_proof(upload)
        with transaction.atomic():
            response = super().create(request, *args, **kwargs)
            deposit = Deposit.objects.select_for_update().get(user=request.user, reference=response.data["reference"])
            prior = DepositProof.objects.filter(deposit=deposit).values_list("digest", flat=True).first()
            if prior is not None:
                if prior != data["digest"]:
                    raise ValidationError({"proof": "This request already has a different slip."})
            else:
                if deposit.status != Deposit.Status.PENDING:
                    raise ValidationError({"proof": "Only pending deposits can accept a slip."})
                DepositProof.objects.create(deposit=deposit, **data)
            response.data["has_proof"] = True
        return response

@api_view(["POST"])
@permission_classes([IsAdminUser])
def transition(request, pk):
    if not request.user.has_perm("deposits.change_deposit"):
        raise PermissionDenied()
    new_status = request.data.get("status")
    if not isinstance(new_status, str) or new_status not in {"confirmed", "rejected", "expired"}:
        raise ValidationError({"status": "Choose confirmed, rejected or expired."})
    try:
        record = deposit_transition(pk, new_status)
    except Deposit.DoesNotExist as error:
        raise NotFound() from error
    return Response(DepositData(record).data)
from django.db import transaction
from django.db.models import Exists, OuterRef
