from calendar import monthrange
from datetime import timedelta
from decimal import Decimal, ROUND_DOWN
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from users.models import User
from users.notifications import queue_transaction_notice
from wallets.models import INVESTMENT_SOURCES, WITHDRAWAL_SOURCES, Wallet
from deposits.models import Deposit, DepositBonus
from withdrawals.models import Withdrawal, WithdrawalDestination, WithdrawalMethod
from investments.models import InterestAccrual, PayoutSchedule, UserInvestment
from referrals.models import Commission
from referrals.services import CommissionEvent
from .services import ZERO, balance, lock_wallets, post, system_wallet, wallet_for, withdrawable_balance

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
    prior = existing(Deposit, user, key, amount, "method", method)
    if prior:
        return prior
    record = Deposit.objects.create(user=user, request_key=key, amount=amount, method=method)
    queue_transaction_notice(record, "Deposit")
    return record

@transaction.atomic
def deposit_transition(pk, status):
    record = Deposit.objects.select_for_update().get(pk=pk)
    if record.status == status:
        return record
    if record.status != "pending" or status not in {"confirmed", "rejected", "expired"}:
        raise ValidationError("Invalid deposit status transition.")
    if status == "confirmed":
        system, deposit_wallet = system_wallet(), wallet_for(record.user, K.DEPOSIT)
        bonus_wallet = wallet_for(record.user, K.BONUS)
        commission = CommissionEvent(record.user, Commission.Kind.DEPOSIT, record.amount)
        commission.lock_with(system, deposit_wallet, bonus_wallet)
        entry = movement(record, "deposit_confirmed", system, deposit_wallet, record.amount)
        commission.settle(entry)
        bonus = DepositBonus.objects.filter(
            user_id=record.user_id, claimed_with__isnull=True, offered_at__lte=record.created_at,
        ).first()
        if bonus:
            movement(record, "deposit_bonus", system, bonus_wallet, bonus.amount)
            bonus.claimed_with = record
            bonus.save(update_fields=["claimed_with"])
    record.status = status
    record.save(update_fields=["status"])
    queue_transaction_notice(record, "Deposit")
    return record

@transaction.atomic
def withdraw_request(user, key, amount, method, source="deposit", *, destination="", quoted_terms=None):
    if source not in WITHDRAWAL_SOURCES:
        raise ValidationError({"source_wallet": "Choose Deposit, Interest or Referral."})
    prior = existing(Withdrawal, user, key, amount, "method", method, source)
    if prior:
        if destination and (prior.destination != destination or (prior.coin, prior.network, prior.fee) != quoted_terms):
            raise ValidationError("Request identifier already used with different withdrawal details.")
        return prior
    method = WithdrawalMethod.objects.select_for_update().get(pk=method.pk)
    if not method.active:
        raise ValidationError("This withdrawal method is no longer available. Choose another method.")
    terms = (method.coin, method.network, method.fee)
    if quoted_terms is not None and quoted_terms != terms:
        raise ValidationError("The withdrawal method changed. Review the request again.")
    funding_wallet = wallet_for(user, source)
    reserved_wallet = wallet_for(user, K.RESERVED)
    if source == K.REFERRAL:
        lock_wallets(funding_wallet, reserved_wallet)
        if withdrawable_balance(funding_wallet) < amount + method.fee:
            raise ValidationError("Insufficient eligible referral balance. Referral earnings unlock after seven days.")
    record = Withdrawal.objects.create(user=user, request_key=key, amount=amount, method=method,
                                       fee=method.fee, source_wallet=source, coin=method.coin,
                                       network=method.network, destination=destination)
    movement(record, "withdrawal_reserved", funding_wallet, reserved_wallet, amount + record.fee)
    if destination:
        WithdrawalDestination.objects.update_or_create(user=user, coin=record.coin, network=record.network,
                                                       defaults={"address": destination})
    queue_transaction_notice(record, "Withdrawal")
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
    queue_transaction_notice(record, "Withdrawal")
    return record

@transaction.atomic
def invest_request(user, key, amount, plan, source="deposit"):
    if source not in INVESTMENT_SOURCES:
        raise ValidationError({"source_wallet": "Choose Deposit or Bonus."})
    prior = existing(UserInvestment, user, key, amount, "plan", plan, source)
    if prior:
        return prior
    if not plan.minimum <= amount <= plan.maximum:
        raise ValidationError(f"Enter an amount between {plan.minimum:,.6f}".rstrip("0").rstrip(".")
                              + f" and {plan.maximum:,.6f}".rstrip("0").rstrip(".") + " USDT for this plan.")
    now = timezone.now()
    maturity = now + timedelta(days=plan.duration_days)
    if plan.duration_months:
        year, month = divmod(now.year * 12 + now.month - 1 + plan.duration_months, 12)
        maturity = now.replace(year=year, month=month + 1, day=min(now.day, monthrange(year, month + 1)[1]))
    record = UserInvestment.objects.create(
        user=user, plan=plan, request_key=key, amount=amount, illustrative_rate=plan.illustrative_rate, source_wallet=source,
        payout_schedule=plan.payout_schedule, starts_at=now, matures_at=maturity,
    )
    funding_wallet, invested_wallet = wallet_for(user, source), wallet_for(user, K.INVESTED)
    commission = CommissionEvent(user, Commission.Kind.INVESTMENT, amount)
    commission.lock_with(funding_wallet, invested_wallet)
    available = balance(funding_wallet)
    if available < amount:
        displayed = f"{available:,.6f}".rstrip("0").rstrip(".")
        raise ValidationError(f"Your {funding_wallet.get_kind_display()} Wallet has {displayed} USDT available. Enter a smaller amount or choose another wallet.")
    entry = movement(record, "investment_opened", funding_wallet, invested_wallet, amount)
    commission.settle(entry)
    return record

def investment_interest(record, day):
    duration = (record.matures_at - record.starts_at).days
    if duration <= 0:
        return ZERO
    total = record.amount * record.illustrative_rate / Decimal(100)
    if record.payout_schedule != PayoutSchedule.TERM:
        total *= duration
    return (total * min(duration, max(0, day)) / duration).quantize(ZERO, rounding=ROUND_DOWN)


@transaction.atomic
def advance_investment(pk, now):
    record = UserInvestment.objects.select_for_update().get(pk=pk)
    if record.status != "active":
        return False
    duration = (record.matures_at - record.starts_at).days
    elapsed = min(duration, (now - record.starts_at).days)
    first = (record.accruals.order_by("-day").values_list("day", flat=True).first() or 0) + 1

    def cumulative(day):
        return investment_interest(record, day)

    for day in range(first, elapsed + 1):
        InterestAccrual.objects.create(investment=record, day=day, amount=cumulative(day) - cumulative(day - 1))
    matured = now >= record.matures_at
    paid = record.paid_through_day
    checkpoints = []
    if record.payout_schedule == PayoutSchedule.WEEKLY:
        checkpoints.extend(range(paid + 7, elapsed + 1, 7))
    if matured and duration > (checkpoints[-1] if checkpoints else paid):
        checkpoints.append(duration)

    principal_wallets = ()
    if matured:
        principal_wallets = (wallet_for(record.user, K.INVESTED), wallet_for(record.user, record.source_wallet))
    payouts = []
    for day in checkpoints:
        credit = cumulative(day) - cumulative(paid)
        paid = day
        if credit:
            payouts.append((day, credit, CommissionEvent(record.user, Commission.Kind.INTEREST, credit)))
    if payouts:
        system = system_wallet()
        interest_wallet = wallet_for(record.user, K.INTEREST)
        lock_wallets(*principal_wallets, system, interest_wallet, *(wallet for _, _, event in payouts for wallet in event.wallets))
        for day, credit, commission in payouts:
            reference = f"{record.reference}:interest_settled"
            if record.payout_schedule != PayoutSchedule.TERM:
                reference = f"{reference}:{day}"
            entry = post(reference=reference, debit=system, credit=interest_wallet, amount=credit,
                         kind="interest_settled", description="Interest settled")
            commission.settle(entry)
    if matured:
        movement(record, "investment_matured", *principal_wallets, record.amount)
        record.status = "matured"
    if checkpoints or matured:
        record.paid_through_day = paid
        record.save(update_fields=["status", "paid_through_day"])
    return matured
