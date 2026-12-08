from django.contrib import admin
from django.contrib import messages
from django.core.exceptions import PermissionDenied
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.urls import path, reverse
from django.utils.html import format_html
from rest_framework.exceptions import ValidationError
from deposits.models import Deposit, DepositMethod, DepositProof
from withdrawals.models import Withdrawal, WithdrawalMethod
from investments.models import InterestAccrual, InvestmentPlan, UserInvestment
from .operations import deposit_transition, withdraw_transition
from .models import Entry
from wallets.models import Wallet
from referrals.models import Commission, Referral

class ReadOnlyAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

admin.site.register([Entry, Wallet, Referral, Commission], ReadOnlyAdmin)
admin.site.register([UserInvestment, InterestAccrual], ReadOnlyAdmin)
admin.site.register([DepositMethod, WithdrawalMethod, InvestmentPlan])

def apply_status(operation, status):
    @admin.action(description=f"Mark selected simulation records {status}", permissions=["view"])
    def action(model_admin, request, queryset):
        if not request.user.has_perm(f"{queryset.model._meta.app_label}.change_{queryset.model._meta.model_name}"):
            model_admin.message_user(request, "Change permission is required.", messages.ERROR)
            return
        for record in queryset:
            try:
                operation(record.pk, status)
            except ValidationError:
                model_admin.message_user(request, f"Invalid transition for {record.reference}.", messages.ERROR)
    action.__name__ = f"mark_{status}"
    return action

@admin.register(Deposit)
class DepositAdmin(ReadOnlyAdmin):
    list_display = ["reference", "user", "amount", "status"]
    readonly_fields = ["proof_link"]
    actions = [apply_status(deposit_transition, status) for status in ("confirmed", "rejected", "expired")]

    def get_urls(self):
        return [path("<int:deposit_id>/proof/", self.admin_site.admin_view(self.proof_download),
                     name="deposits_deposit_proof"), *super().get_urls()]

    @admin.display(description="Simulation slip")
    def proof_link(self, deposit):
        if not DepositProof.objects.filter(deposit=deposit).exists():
            return "No slip uploaded"
        url = reverse("admin:deposits_deposit_proof", args=[deposit.pk])
        return format_html('<a href="{}">Download simulation slip</a>', url)

    def proof_download(self, request, deposit_id):
        if not self.has_view_permission(request):
            raise PermissionDenied
        proof = get_object_or_404(DepositProof, deposit_id=deposit_id)
        if not self.has_view_permission(request, proof.deposit):
            raise PermissionDenied
        suffix = "png" if proof.content_type == "image/png" else "jpg"
        return HttpResponse(bytes(proof.image), content_type=proof.content_type, headers={
            "Content-Disposition": f'attachment; filename="simulation-slip.{suffix}"',
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-store",
        })

@admin.register(Withdrawal)
class WithdrawalAdmin(ReadOnlyAdmin):
    list_display = ["reference", "user", "source_wallet", "amount", "fee", "status"]
    actions = [apply_status(withdraw_transition, status) for status in ("approved", "rejected", "completed")]
