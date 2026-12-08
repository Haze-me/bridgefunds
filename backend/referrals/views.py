from rest_framework import generics, serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from .models import Commission, Referral

@api_view(["GET"])
def details(request):
    code = request.user.referral_code
    return Response({"code": code, "link": f"/register?ref={code}"})

class ReferredData(serializers.ModelSerializer):
    username = serializers.CharField(source="referred.username")
    name = serializers.SerializerMethodField()
    date = serializers.DateTimeField(source="created_at")

    class Meta:
        model = Referral
        fields = ["username", "name", "date"]

    def get_name(self, record):
        return record.referred.get_full_name() or record.referred.username

class CommissionData(serializers.ModelSerializer):
    date = serializers.DateTimeField(source="created_at")
    source = serializers.CharField(source="referral.referred.username")
    amount = serializers.DecimalField(source="entry.amount", max_digits=24, decimal_places=6)
    type = serializers.CharField(source="get_kind_display")

    class Meta:
        model = Commission
        fields = ["date", "source", "level", "percent", "amount", "type"]

class ReferredUsers(generics.ListAPIView):
    serializer_class = ReferredData

    def get_queryset(self):
        return Referral.objects.filter(referrer=self.request.user).select_related("referred").order_by("-pk")

class Commissions(generics.ListAPIView):
    serializer_class = CommissionData

    def get_queryset(self):
        rows = Commission.objects.filter(referral__referrer=self.request.user).select_related(
            "referral__referred", "entry",
        ).order_by("-pk")
        kind = self.request.query_params.get("kind")
        if kind is not None:
            if kind not in Commission.Kind.values:
                raise ValidationError({"kind": "Choose deposit, interest or investment."})
            rows = rows.filter(kind=kind)
        return rows
