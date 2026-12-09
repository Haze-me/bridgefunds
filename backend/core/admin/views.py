from django import forms
from django.contrib import admin, messages
from django.conf import settings
from django.core.exceptions import PermissionDenied
from django.core.paginator import Paginator
from django.db import transaction
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.views.decorators.http import require_http_methods
from rest_framework.exceptions import ValidationError

from deposits.models import Deposit, DepositMethod
from ledger.operations import deposit_transition, withdraw_transition
from withdrawals.models import Withdrawal, WithdrawalMethod


WORKFLOWS = {
    "deposits": (Deposit, DepositMethod, deposit_transition, {
        "pending": [("confirmed", "Confirm"), ("rejected", "Reject"), ("expired", "Expire")],
    }),
    "withdrawals": (Withdrawal, WithdrawalMethod, withdraw_transition, {
        "pending": [("approved", "Approve"), ("rejected", "Reject")],
        "approved": [("completed", "Complete"), ("rejected", "Reject")],
    }),
}


def workspace_redirect(request, management=False):
    origin = settings.STAFF_FRONTEND_ORIGIN
    if not origin:
        host = request.get_host().partition(":")[0]
        if host in {"localhost", "127.0.0.1"}:
            origin = f"http://{host}:5173"
    return redirect(f"{origin}/staff" + ("?section=management" if management else ""))


def console(request):
    sections = []
    for key, (model, method, _, _) in WORKFLOWS.items():
        can_view = admin.site.get_model_admin(model).has_view_permission(request)
        method_admin = admin.site.get_model_admin(method)
        if can_view or method_admin.has_view_or_change_permission(request) or method_admin.has_add_permission(request):
            sections.append({
                "key": key, "title": key.title(),
                "count": model.objects.filter(status="pending").count() if can_view else None,
            })
    return render(request, "bridgefunds_admin/console.html", {
        "sections": sections,
        "apps": admin.site.get_app_list(request),
    })


@require_http_methods(["GET", "POST"])
def queue(request, section):
    model, method, transition, actions = WORKFLOWS[section]
    model_admin = admin.site.get_model_admin(model)
    method_admin = admin.site.get_model_admin(method)
    can_view = model_admin.has_view_permission(request)
    can_manage = method_admin.has_view_or_change_permission(request)
    if not (can_view or can_manage or method_admin.has_add_permission(request)):
        raise PermissionDenied
    can_transition = can_view and request.user.has_perm(
        f"{model._meta.app_label}.change_{model._meta.model_name}"
    )
    if request.method == "POST":
        if not can_transition:
            raise PermissionDenied
        try:
            record_id = int(request.POST.get("record", ""))
        except ValueError:
            messages.error(request, "Select a valid record.")
            return redirect("staff_queue", section=section)
        with transaction.atomic():
            record = get_object_or_404(model.objects.select_for_update(), pk=record_id)
            target = request.POST.get("status")
            allowed = dict(actions.get(record.status, ()))
            if target not in allowed:
                messages.error(request, "This action is unavailable for the current status.")
            else:
                try:
                    transition(record.pk, target)
                except ValidationError as error:
                    messages.error(request, str(error.detail))
                else:
                    model_admin.log_change(request, record, f"Status changed to {target}.")
                    messages.success(request, f"Updated {record.reference}.")
        return redirect("staff_queue", section=section)

    status = request.GET.get("status", "")
    page = None
    if can_view:
        records = model.objects.select_related("user", "method").order_by("-created_at", "-pk")
        if status in model.Status.values:
            records = records.filter(status=status)
        page = Paginator(records, 25).get_page(request.GET.get("page"))
        for record in page:
            record.actions = actions.get(record.status, ()) if can_transition else ()
            record.details_url = reverse(
                f"admin:{model._meta.app_label}_{model._meta.model_name}_change", args=[record.pk]
            )
    return render(request, "bridgefunds_admin/queue.html", {
        "section": section, "page": page, "status": status, "statuses": model.Status.choices,
        "methods": method.objects.order_by("name") if can_manage else (),
        "can_edit_method": method_admin.has_change_permission(request),
        "can_add_method": method_admin.has_add_permission(request),
    })


@require_http_methods(["GET", "POST"])
def edit_method(request, section, pk=None):
    _, model, _, _ = WORKFLOWS[section]
    model_admin = admin.site.get_model_admin(model)
    method = get_object_or_404(model, pk=pk) if pk is not None else None
    allowed = (model_admin.has_add_permission(request) if method is None
               else model_admin.has_change_permission(request, method))
    if not allowed:
        raise PermissionDenied
    form_class = method_form(model, method)
    form = form_class(request.POST if request.method == "POST" else None, instance=method)
    if request.method == "POST" and form.is_valid():
        with transaction.atomic():
            saved = form.save()
            if method is None:
                model_admin.log_addition(request, saved, "Created in staff console.")
            else:
                model_admin.log_change(request, saved, f"Updated {', '.join(form.changed_data)}.")
        messages.success(request, "Method saved.")
        return redirect("staff_queue", section=section)
    return render(request, "bridgefunds_admin/method.html", {
        "form": form, "method": method, "section": section,
    })


def method_form(model, method):
    fields = ["name", "active"]
    if method is None:
        fields.insert(1, "code")
    if model is WithdrawalMethod:
        fields.extend(["coin", "network", "fee"])
    else:
        fields.append("identifier_label")
    return forms.modelform_factory(model, fields=fields)
