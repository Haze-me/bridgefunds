from django.db.models import Case, F, OuterRef, Q, Subquery, Sum, When
from django.db.models.functions import Coalesce
from rest_framework import generics, serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from ledger.models import Entry
from ledger.services import ZERO, wallet_for
from wallets.models import Wallet


def wallet_entries(wallet):
    earlier = Q(created_at__lt=OuterRef("created_at")) | Q(created_at=OuterRef("created_at"), pk__lte=OuterRef("pk"))

    def total(field):
        rows = Entry.objects.filter(earlier, **{field: wallet}).order_by().values(field)
        return Coalesce(Subquery(rows.annotate(total=Sum("amount")).values("total")), ZERO)

    return Entry.objects.filter(Q(debit=wallet) | Q(credit=wallet)).annotate(
        signed_amount=Case(When(credit=wallet, then=F("amount")), default=-F("amount")),
        post_balance=total("credit") - total("debit"),
    )

class TransactionData(serializers.ModelSerializer):
    date = serializers.DateTimeField(source="created_at")
    type = serializers.CharField(source="kind")
    amount = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    post_balance = serializers.DecimalField(max_digits=30, decimal_places=6)
    wallet = serializers.SerializerMethodField()

    class Meta:
        model = Entry
        fields = ["reference", "date", "amount", "description", "type", "status", "post_balance", "wallet"]

    def get_amount(self, entry):
        return str(entry.amount if entry.credit_id == self.context["wallet"].pk else -entry.amount)

    def get_status(self, entry):
        return "posted"

    def get_wallet(self, entry):
        return self.context["wallet"].kind


@api_view(["GET"])
def recent(request):
    kinds = (Wallet.Kind.DEPOSIT, Wallet.Kind.INTEREST, Wallet.Kind.BONUS, Wallet.Kind.REFERRAL)
    rows = []
    for wallet in Wallet.objects.filter(user=request.user, kind__in=kinds):
        rows.extend((entry, wallet) for entry in wallet_entries(wallet).order_by("-created_at", "-pk")[:8])
    rows.sort(key=lambda record: (record[0].created_at, record[0].pk), reverse=True)
    return Response([TransactionData(entry, context={"wallet": wallet}).data for entry, wallet in rows[:8]])

class History(generics.ListAPIView):
    serializer_class = TransactionData

    def get_serializer_context(self):
        return {**super().get_serializer_context(), "wallet": self.wallet}

    def get_queryset(self):
        kind = self.kwargs["kind"]
        if kind not in {"deposit", "interest"}:
            raise ValidationError({"wallet": "Choose deposit or interest."})
        self.wallet = wallet_for(self.request.user, kind)
        params = self.request.query_params
        rows = wallet_entries(self.wallet)
        if params.get("type"):
            rows = rows.filter(kind=params["type"])
        ordering = params.get("ordering", "-date")
        fields = {"date": ("created_at", "pk"), "-date": ("-created_at", "-pk"),
                  "amount": ("signed_amount", "pk"), "-amount": ("-signed_amount", "-pk")}
        if ordering not in fields:
            raise ValidationError({"ordering": "Choose date, -date, amount or -amount."})
        return rows.order_by(*fields[ordering])
