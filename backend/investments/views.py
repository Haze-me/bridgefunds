from datetime import timedelta

from django.db.models import OuterRef, Subquery, Sum, Value
from django.db.models.functions import Coalesce, Concat
from django.utils import timezone
from rest_framework import serializers
from ledger.api import ActiveOptions, RecordAPI, RecordDetail
from ledger.models import Entry
from ledger.operations import invest_request, investment_interest
from ledger.services import ZERO
from .models import InvestmentPlan, PayoutSchedule, UserInvestment
from wallets.models import INVESTMENT_SOURCES

class PlanData(serializers.ModelSerializer):
    class Meta:
        model = InvestmentPlan
        fields = ["id", "name", "minimum", "maximum", "duration_days", "duration_months", "illustrative_rate", "payout_schedule"]

class InvestmentData(serializers.ModelSerializer):
    plan = serializers.StringRelatedField()
    received = serializers.DecimalField(max_digits=24, decimal_places=6, default=ZERO)
    earned = serializers.SerializerMethodField()
    next_payment = serializers.SerializerMethodField()

    class Meta:
        model = UserInvestment
        fields = ["reference", "amount", "plan", "source_wallet", "illustrative_rate", "payout_schedule", "starts_at", "matures_at", "status", "earned", "received", "next_payment"]

    def get_earned(self, record):
        return str(investment_interest(record, (timezone.now() - record.starts_at).days))

    def get_next_payment(self, record):
        if record.status != record.Status.ACTIVE:
            return None
        due = record.matures_at
        if record.payout_schedule == PayoutSchedule.WEEKLY:
            due = min(due, record.starts_at + timedelta(days=record.paid_through_day + 7))
        return serializers.DateTimeField().to_representation(due)

class InvestmentOptions(ActiveOptions):
    model = InvestmentPlan
    serializer_class = PlanData


def with_receipt(records):
    receipt = Entry.objects.filter(
        kind="interest_settled", reference__startswith=Concat(OuterRef("reference"), Value(":interest_settled"))
    ).order_by().values("kind").annotate(total=Sum("amount")).values("total")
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
