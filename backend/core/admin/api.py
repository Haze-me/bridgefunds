from io import StringIO

from django.contrib import admin
from django.core.management import call_command
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Exists, OuterRef
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from uuid import uuid4
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from deposits.models import Deposit, DepositProof
from .views import WORKFLOWS, method_form
from .management import catalog


def permissions(request, section):
    model, method, _, _ = WORKFLOWS[section]
    records = admin.site.get_model_admin(model)
    methods = admin.site.get_model_admin(method)
    view_records = records.has_view_permission(request)
    return {
        "view_records": view_records,
        "process": view_records and request.user.has_perm(
            f"{model._meta.app_label}.change_{model._meta.model_name}"
        ),
        "view_methods": methods.has_view_or_change_permission(request),
        "add_method": methods.has_add_permission(request),
        "edit_method": methods.has_change_permission(request),
    }


@api_view(["GET"])
@permission_classes([IsAdminUser])
def overview(request):
    sections = {}
    for section, (model, _, _, _) in WORKFLOWS.items():
        access = permissions(request, section)
        if any(access.values()):
            sections[section] = {
                **access,
                "pending": model.objects.filter(status="pending").count() if access["view_records"] else None,
            }
    return Response({
        "name": request.user.get_short_name() or request.user.username,
        "sections": sections, "management": catalog(request),
        "can_process_payouts": request.user.is_superuser,
    })


class CanProcessPayouts(IsAdminUser):
    message = "Sign in with a super admin account to process due payouts."

    def has_permission(self, request, view):
        return super().has_permission(request, view) and request.user.is_superuser


@api_view(["POST"])
@permission_classes([CanProcessPayouts])
def process_payouts(request):
    output = StringIO()
    call_command("advance_simulation", stdout=output)
    return Response({"message": output.getvalue().strip()})


@api_view(["GET"])
@permission_classes([IsAdminUser])
def workflow(request, section):
    access = permissions(request, section)
    if not any(access.values()):
        raise PermissionDenied()
    model, method, _, actions = WORKFLOWS[section]
    result = {"access": access, "records": [], "methods": [], "statuses": model.Status.choices}
    if access["view_records"]:
        records = model.objects.select_related("user", "method").order_by("-created_at", "-pk")
        if model is Deposit:
            records = records.annotate(proof_available=Exists(DepositProof.objects.filter(deposit_id=OuterRef("pk"))))
        status = request.query_params.get("status")
        if status in model.Status.values:
            records = records.filter(status=status)
        page = Paginator(records, 25).get_page(request.query_params.get("page"))
        result.update(page=page.number, pages=page.paginator.num_pages)
        result["records"] = [{
            "id": record.pk, "reference": record.reference, "user": record.user.username,
            "method": record.method.name, "amount": str(record.amount), "status": record.get_status_display(),
            "created_at": record.created_at.isoformat(), "has_proof": getattr(record, "proof_available", False),
            "wallet": getattr(record, "source_wallet", ""),
            "fee": str(record.fee) if hasattr(record, "fee") else None,
            **({"coin": record.coin, "network": record.network, "destination": record.destination,
                "account_email": record.user.email, "account_name": record.user.get_full_name()}
               if section == "withdrawals" else {}),
            "actions": actions.get(record.status, ()) if access["process"] else (),
        } for record in page]
    if access["view_methods"]:
        methods = method.objects.all()
        methods = method.in_display_order(methods) if section == "deposits" else methods.order_by("name")
        result["methods"] = [{
            "id": item.pk, "name": item.name, "active": item.active,
            "fee": str(item.fee) if hasattr(item, "fee") else None,
            **({"coin": item.coin, "network": item.network} if section == "withdrawals"
               else {"identifier_label": item.identifier_label, "identifier": item.identifier}),
        } for item in methods]
    return Response(result)


@api_view(["POST"])
@permission_classes([IsAdminUser])
@transaction.atomic
def process(request, section, pk):
    if not permissions(request, section)["process"]:
        raise PermissionDenied()
    model, _, transition, actions = WORKFLOWS[section]
    record = get_object_or_404(model.objects.select_for_update(), pk=pk)
    target = request.data.get("status")
    if not isinstance(target, str) or target not in dict(actions.get(record.status, ())):
        raise ValidationError("This action is unavailable for the current status.")
    transition(record.pk, target)
    admin.site.get_model_admin(model).log_change(request, record, f"Status changed to {target}.")
    return Response({"message": f"Request {target}."})


@api_view(["POST"])
@permission_classes([IsAdminUser])
@transaction.atomic
def save_method(request, section, pk=None):
    _, model, _, _ = WORKFLOWS[section]
    access = permissions(request, section)
    if not access["add_method" if pk is None else "edit_method"]:
        raise PermissionDenied()
    method = None if pk is None else get_object_or_404(model.objects.select_for_update(), pk=pk)
    data = request.data.copy()
    if method is None:
        name = data.get("name")
        label = slugify(name)[:35] if isinstance(name, str) else ""
        data["code"] = f"{label or 'method'}-{uuid4().hex[:12]}"
    form = method_form(model, method)(data, instance=method)
    if not form.is_valid():
        raise ValidationError(form.errors)
    saved = form.save()
    model_admin = admin.site.get_model_admin(model)
    if method is None:
        model_admin.log_addition(request, saved, "Created in React staff workspace.")
    else:
        model_admin.log_change(request, saved, f"Updated {', '.join(form.changed_data)}.")
    return Response({"message": "Method saved."})


@api_view(["GET"])
@permission_classes([IsAdminUser])
def proof(request, pk):
    return admin.site.get_model_admin(Deposit).proof_download(request, pk)
