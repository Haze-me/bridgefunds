from django.db.models import OuterRef, Subquery, Value
from django.db.models.functions import Coalesce, Concat
from rest_framework import serializers
from ledger.api import ActiveOptions, RecordAPI, RecordDetail
from ledger.models import Entry
from ledger.operations import invest_request
from ledger.services import ZERO
from .models import InvestmentPlan, UserInvestment
from wallets.models import INVESTMENT_SOURCES

class PlanData(serializers.ModelSerializer):
    class Meta:
        model = InvestmentPlan
        fields = ["id", "name", "minimum", "maximum", "duration_days", "illustrative_rate"]

class InvestmentData(serializers.ModelSerializer):
    plan = serializers.StringRelatedField()
    received = serializers.DecimalField(max_digits=24, decimal_places=6, default=ZERO)
    next_payment = serializers.SerializerMethodField()

    class Meta:
        model = UserInvestment
        fields = ["reference", "amount", "plan", "source_wallet", "illustrative_rate", "starts_at", "matures_at", "status", "received", "next_payment"]

    def get_next_payment(self, record):
        return serializers.DateTimeField().to_representation(record.matures_at) if record.status == record.Status.ACTIVE else None

class InvestmentOptions(ActiveOptions):
    model = InvestmentPlan
    serializer_class = PlanData


def with_receipt(records):
    receipt = Entry.objects.filter(reference=Concat(OuterRef("reference"), Value(":interest_settled"))).values("amount")
    return records.select_related("plan").annotate(received=Coalesce(Subquery(receipt), ZERO))

class InvestmentRecords(RecordAPI):
    source_choices = INVESTMENT_SOURCES
    model = UserInvestment
    target_model = InvestmentPlan
    serializer_class = InvestmentData
    operation = staticmethod(invest_request)

    def get_queryset(self):
        return with_receipt(super().get_queryset())


class InvestmentDetail(RecordDetail):
    model = UserInvestment
    serializer_class = InvestmentData

    def get_queryset(self):
        return with_receipt(super().get_queryset())
