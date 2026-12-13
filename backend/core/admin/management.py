from dataclasses import dataclass

from django import forms
from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Exists, OuterRef, Q
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken

from deposits.models import DepositBonus
from investments.models import InterestAccrual, InvestmentPlan, UserInvestment
from ledger.models import Entry
from referrals.models import Commission, CommissionRate, Referral
from support.admin import TicketForm
from support.models import Ticket
from wallets.models import Wallet


@dataclass(frozen=True)
class Tool:
    group: str
    title: str
    model: type
    columns: tuple
    fields: tuple = ()
    allow_add: bool = False
    superuser_only: bool = False


User = get_user_model()
TOOLS = {
    "members": Tool("Members", "Member accounts", User,
                    ("username", "email", "first_name", "last_name", "is_active", "is_staff", "date_joined"),
                    ("email", "first_name", "last_name", "is_active", "is_staff", "groups"),
                    superuser_only=True),
    "groups": Tool("Members", "Staff permission groups", Group, ("name",), ("name", "permissions"), True, True),
    "plans": Tool("Investments", "Investment plans", InvestmentPlan,
                  ("name", "minimum", "maximum", "duration_days", "duration_months", "illustrative_rate", "payout_schedule", "active"),
                  ("name", "minimum", "maximum", "duration_days", "duration_months", "illustrative_rate", "payout_schedule", "active"), True),
    "investments": Tool("Investments", "Member investments", UserInvestment,
                        ("reference", "user", "plan", "amount", "source_wallet", "status", "matures_at")),
    "accruals": Tool("Investments", "Interest accruals", InterestAccrual, ("investment", "day", "amount")),
    "tickets": Tool("Support", "Support tickets", Ticket,
                    ("reference", "user", "subject", "category", "status", "updated_at"), ("status",)),
    "rates": Tool("Referrals", "Commission rates", CommissionRate, ("kind", "percent"), ("percent",)),
    "commissions": Tool("Referrals", "Commission history", Commission, ("referral", "kind", "level", "percent", "created_at")),
    "referrals": Tool("Referrals", "Referred members", Referral, ("referrer", "referred", "created_at")),
    "ledger": Tool("Balances", "Transaction ledger", Entry,
                   ("reference", "debit", "credit", "amount", "description", "created_at")),
    "wallets": Tool("Balances", "Member wallets", Wallet, ("user", "kind")),
    "sessions": Tool("Security", "Issued sessions", OutstandingToken,
                     ("user", "jti", "created_at", "expires_at")),
    "revoked": Tool("Security", "Revoked sessions", BlacklistedToken, ("token", "blacklisted_at")),
}


def access(request, tool):
    site = admin.site.get_model_admin(tool.model)
    can_write = not tool.superuser_only or request.user.is_superuser
    return {
        "view": site.has_view_permission(request),
        "change": can_write and bool(tool.fields) and site.has_change_permission(request),
        "add": can_write and tool.allow_add and site.has_add_permission(request),
    }


def catalog(request):
    groups = {}
    for key, tool in TOOLS.items():
        if any(access(request, tool).values()):
            groups.setdefault(tool.group, []).append({"key": key, "name": tool.title})
    return [{"name": name, "tools": tools} for name, tools in groups.items()]


def value_for(record, field):
    display = getattr(record, f"get_{field}_display", None)
    value = display() if display else getattr(record, field)
    if isinstance(value, (bool, int, str)) or value is None:
        return value
    if hasattr(value, "_meta"):
        return (getattr(value, "reference", None) or getattr(value, "jti", None)
                or (f"{value.user or 'System'} · {value.get_kind_display()}" if isinstance(value, Wallet) else str(value)))
    return value.isoformat() if hasattr(value, "isoformat") else str(value)


def form_fields(form):
    fields = []
    for bound in form:
        field = bound.field
        value = bound.value()
        field_type = "text"
        options = None
        if isinstance(field, forms.BooleanField):
            field_type = "checkbox"
        elif isinstance(field, forms.ModelMultipleChoiceField):
            field_type = "multiple"
            options = [[str(key), str(label)] for key, label in field.choices]
            value = [str(item) for item in (value or [])]
        elif isinstance(field, forms.ChoiceField):
            field_type = "select"
            options = [[str(key), str(label)] for key, label in field.choices]
        elif isinstance(field.widget, forms.Textarea):
            field_type = "textarea"
        fields.append({
            "name": bound.name, "label": str(bound.label), "type": field_type,
            "value": value if isinstance(value, (list, bool)) else ("" if value is None else str(value)),
            "options": options, "required": field.required, "help": str(field.help_text),
        })
    return fields


@api_view(["GET", "POST"])
@permission_classes([IsAdminUser])
@transaction.atomic
def manage(request, key, pk=None):
    tool = TOOLS.get(key)
    if tool is None:
        raise NotFound()
    perms = access(request, tool)
    creating = pk is None and (request.method == "POST" or request.query_params.get("new") == "1")
    if creating and not perms["add"]:
        raise PermissionDenied()
    if not creating and not perms["view"]:
        raise PermissionDenied()
    queryset = tool.model.objects.all()
    columns = [{"name": name, "label": str(tool.model._meta.get_field(name).verbose_name).capitalize()} for name in tool.columns]
    if pk is None and not creating:
        can_offer_bonus = key == "members" and request.user.is_superuser
        if key == "members":
            search = request.query_params.get("q", "").strip()[:254]
            if search:
                queryset = queryset.filter(
                    Q(username__icontains=search) | Q(email__icontains=search)
                    | Q(first_name__icontains=search) | Q(last_name__icontains=search),
                )
        if can_offer_bonus:
            queryset = queryset.annotate(
                pending_bonus=Exists(DepositBonus.objects.filter(user_id=OuterRef("pk"), claimed_with__isnull=True)),
                has_deposit_wallet=Exists(Wallet.objects.filter(user_id=OuterRef("pk"), kind=Wallet.Kind.DEPOSIT)),
            )
        page = Paginator(queryset.order_by("-pk"), 25).get_page(request.query_params.get("page"))
        return Response({
            "title": tool.title, "add": perms["add"], "columns": columns, "page": page.number,
            "pages": page.paginator.num_pages,
            "can_offer_bonus": can_offer_bonus,
            "rows": [{
                "id": row.pk, "values": [value_for(row, name) for name in tool.columns],
                **({
                    "pending_bonus": row.pending_bonus,
                    "bonus_eligible": bool(
                        row.is_active and not row.is_staff and not row.is_superuser and row.email
                        and row.has_deposit_wallet and not row.pending_bonus
                    ),
                } if can_offer_bonus else {}),
            } for row in page],
        })

    if request.method == "POST" and not creating and not perms["change"]:
        raise PermissionDenied()
    record = None if creating else get_object_or_404(
        queryset.select_for_update() if request.method == "POST" else queryset, pk=pk
    )
    protected_user = tool.model is User and record is not None and (
        record.pk == request.user.pk or record.is_superuser
    )
    editable = creating or (perms["change"] and not protected_user)
    if request.method == "POST" and not editable:
        raise PermissionDenied()
    model_admin = admin.site.get_model_admin(tool.model)
    form = None
    if editable:
        form_class = TicketForm if tool.model is Ticket else forms.modelform_factory(tool.model, fields=tool.fields)
        form = form_class(data=request.data if request.method == "POST" else None, instance=record)
    if request.method == "POST":
        if not form.is_valid():
            raise ValidationError(form.errors)
        saved = form.save(commit=False)
        model_admin.save_model(request, saved, form, not creating)
        form.save_m2m()
        if creating:
            model_admin.log_addition(request, saved, "Added in React staff workspace.")
        else:
            model_admin.log_change(request, saved, f"Updated {', '.join(form.changed_data)}.")
        return Response({"id": saved.pk, "message": "Changes saved."})

    details = [] if record is None else [
        {"label": column["label"], "value": value_for(record, column["name"])} for column in columns
    ]
    if isinstance(record, Ticket):
        details.append({"label": "Message", "value": record.message})
        for reply in record.replies.select_related("author"):
            details.append({"label": f"{reply.author} · {reply.created_at:%Y-%m-%d %H:%M}", "value": reply.message})
    return Response({"title": tool.title, "details": details, "fields": form_fields(form) if form else []})
