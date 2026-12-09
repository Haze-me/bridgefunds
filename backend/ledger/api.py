from decimal import Decimal
from rest_framework import generics, serializers
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from .operations import deposit_request, withdraw_request, invest_request

class AmountRequest(serializers.Serializer):
    request_key = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=18, decimal_places=6, min_value=Decimal("0.000001"))

class RequestInput(AmountRequest):
    target = serializers.IntegerField(min_value=1)

class RecordAPI(generics.ListCreateAPIView):
    model = target_model = operation = serializer_class = None
    source_choices = None

    def get_queryset(self):
        return self.model.objects.filter(user=self.request.user).order_by("-created_at", "-pk")

    def create(self, request, *args, **kwargs):
        form = RequestInput(data=request.data)
        if self.source_choices:
            form.fields["source_wallet"] = serializers.ChoiceField(choices=self.source_choices, default="deposit")
        form.is_valid(raise_exception=True)
        target = self.target_model.objects.filter(pk=form.validated_data["target"]).first()
        if target is None:
            raise ValidationError({"target": "Choose an option from the list."})
        if not target.active and not self.get_queryset().filter(request_key=form.validated_data["request_key"]).exists():
            raise ValidationError({"target": "This option is no longer available. Choose another option."})
        source = {"source": form.validated_data["source_wallet"]} if self.source_choices else {}
        record = self.operation(request.user, form.validated_data["request_key"], form.validated_data["amount"], target, **source)
        return Response(self.get_serializer(record).data, status=201)

class ActiveOptions(generics.ListAPIView):
    model = None
    pagination_class = None

    def get_queryset(self):
        return self.model.objects.filter(active=True).order_by("pk")


class RecordDetail(generics.RetrieveAPIView):
    model = None
    lookup_field = "reference"

    def get_queryset(self):
        return self.model.objects.filter(user=self.request.user)
