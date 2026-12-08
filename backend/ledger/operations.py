from datetime import timedelta
from decimal import Decimal, ROUND_DOWN
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from users.models import User
from wallets.models import INVESTMENT_SOURCES, WITHDRAWAL_SOURCES, Wallet
from deposits.models import Deposit
from withdrawals.models import Withdrawal
from investments.models import InterestAccrual, UserInvestment
from referrals.models import Commission
from referrals.services import CommissionEvent
from .services import ZERO, post, system_wallet, wallet_for

K = Wallet.Kind

def movement(record, label, debit, credit, amount):
    return post(reference=f"{record.reference}:{label}", debit=debit, credit=credit,
                amount=amount, kind=label, description=label.replace("_", " ").capitalize())

def existing(model, user, key, amount, relation, target, source=None):
    User.objects.select_for_update().get(pk=user.pk)
    record = model.objects.filter(user=user, request_key=key).first()
    if record and (record.amount != amount or getattr(record, f"{relation}_id") != target.pk
                   or (source is not None and record.source_wallet != source)):
        raise ValidationError("Request identifier already used with different details.")
    return record

@transaction.atomic
def deposit_request(user, key, amount, method):
    return existing(Deposit, user, key, amount, "method", method) or Deposit.objects.create(
        user=user, request_key=key, amount=amount, method=method,
    )

@transaction.atomic
def deposit_transition(pk, status):
    record = Deposit.objects.select_for_update().get(pk=pk)
    if record.status == status:
        return record
    if record.status != "pending" or status not in {"confirmed", "rejected", "expired"}:
        raise ValidationError("Invalid deposit status transition.")
    if status == "confirmed":
        system, deposit_wallet = system_wallet(), wallet_for(record.user, K.DEPOSIT)
        commission = CommissionEvent(record.user, Commission.Kind.DEPOSIT, record.amount)
        commission.lock_with(system, deposit_wallet)
        entry = movement(record, "deposit_confirmed", system, deposit_wallet, record.amount)
        commission.settle(entry)
    record.status = status
    record.save(update_fields=["status"])
    return record

@transaction.atomic
def withdraw_request(user, key, amount, method, source="deposit"):
    if source not in WITHDRAWAL_SOURCES:
        raise ValidationError({"source_wallet": "Choose Deposit, Interest or Referral."})
    prior = existing(Withdrawal, user, key, amount, "method", method, source)
    if prior:
        return prior
    record = Withdrawal.objects.create(user=user, request_key=key, amount=amount, method=method,
                                       fee=method.fee, source_wallet=source)
    movement(record, "withdrawal_reserved", wallet_for(user, source), wallet_for(user, K.RESERVED), amount + record.fee)
    return record

@transaction.atomic
def withdraw_transition(pk, status):
    record = Withdrawal.objects.select_for_update().get(pk=pk)
    if record.status == status:
        return record
    allowed = {"pending": {"approved", "rejected"}, "approved": {"completed", "rejected"}}
    if status not in allowed.get(record.status, set()):
        raise ValidationError("Invalid withdrawal status transition.")
    if status in {"completed", "rejected"}:
        destination = system_wallet() if status == "completed" else wallet_for(record.user, record.source_wallet)
        movement(record, f"withdrawal_{status}", wallet_for(record.user, K.RESERVED),
                 destination, record.amount + record.fee)
    record.status = status
    record.save(update_fields=["status"])
    return record

@transaction.atomic
def invest_request(user, key, amount, plan, source="deposit"):
    if source not in INVESTMENT_SOURCES:
        raise ValidationError({"source_wallet": "Choose Deposit or Bonus."})
    prior = existing(UserInvestment, user, key, amount, "plan", plan, source)
    if prior:
        return prior
    if not plan.minimum <= amount <= plan.maximum:
        raise ValidationError({"amount": "Amount is outside the illustrative plan limits."})
    now = timezone.now()
    record = UserInvestment.objects.create(
        user=user, plan=plan, request_key=key, amount=amount, illustrative_rate=plan.illustrative_rate, source_wallet=source,
        starts_at=now, matures_at=now + timedelta(days=plan.duration_days),
    )
    funding_wallet, invested_wallet = wallet_for(user, source), wallet_for(user, K.INVESTED)
    commission = CommissionEvent(user, Commission.Kind.INVESTMENT, amount)
    commission.lock_with(funding_wallet, invested_wallet)
    entry = movement(record, "investment_opened", funding_wallet, invested_wallet, amount)
    commission.settle(entry)
    return record

@transaction.atomic
def advance_investment(pk, now):
    record = UserInvestment.objects.select_for_update().get(pk=pk)
    if record.status != "active":
        return False
    duration = (record.matures_at - record.starts_at).days
    elapsed = min(duration, (now - record.starts_at).days)
    first = (record.accruals.order_by("-day").values_list("day", flat=True).first() or 0) + 1
    total = record.amount * record.illustrative_rate / Decimal(100)
    for day in range(first, elapsed + 1):
        cumulative = (total * day / duration).quantize(ZERO, rounding=ROUND_DOWN)
        previous = (total * (day - 1) / duration).quantize(ZERO, rounding=ROUND_DOWN)
        InterestAccrual.objects.create(investment=record, day=day, amount=cumulative - previous)
    if now < record.matures_at:
        return False
    credit = total.quantize(ZERO, rounding=ROUND_DOWN)
    principal_wallet = wallet_for(record.user, K.INVESTED)
    original_wallet = wallet_for(record.user, record.source_wallet)
    if credit:
        system = system_wallet()
        interest_wallet = wallet_for(record.user, K.INTEREST)
        commission = CommissionEvent(record.user, Commission.Kind.INTEREST, credit)
        commission.lock_with(principal_wallet, original_wallet, system, interest_wallet)
        entry = movement(record, "interest_settled", system, interest_wallet, credit)
        commission.settle(entry)
    movement(record, "investment_matured", principal_wallet, original_wallet, record.amount)
    record.status = "matured"
    record.save(update_fields=["status"])
    return True
