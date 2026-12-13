from django.db.models import Sum
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from deposits.models import Deposit
from withdrawals.models import Withdrawal
from investments.models import UserInvestment
from ledger.operations import investment_interest
from wallets.models import Wallet
from ledger.services import ZERO, balance, wallet_for, withdrawable_balance

@api_view(["GET"])
def dashboard(request):
    user = request.user
    def total(model, **conditions):
        return model.objects.filter(user=user, **conditions).aggregate(total=Sum("amount", default=ZERO))["total"]

    values = {kind: balance(wallet_for(user, kind)) for kind in (
        Wallet.Kind.DEPOSIT, Wallet.Kind.INTEREST, Wallet.Kind.BONUS, Wallet.Kind.REFERRAL,
    )}
    now = timezone.now()
    positions = UserInvestment.objects.filter(user=user, status=UserInvestment.Status.ACTIVE).only(
        "amount", "illustrative_rate", "payout_schedule", "starts_at", "matures_at", "paid_through_day",
    )
    pending_interest = sum((
        investment_interest(position, (now - position.starts_at).days)
        - investment_interest(position, position.paid_through_day)
        for position in positions
    ), ZERO)
    dashboard_values = {
        "balance": values["deposit"],
        "interest_balance": values["interest"],
        "interest_pending": max(ZERO, pending_interest),
        "bonus_balance": values["bonus"],
        "referral_earnings": values["referral"],
        "referral_withdrawable": withdrawable_balance(wallet_for(user, Wallet.Kind.REFERRAL)),
        "total_invest": total(UserInvestment),
        "total_deposit": total(Deposit, status="confirmed"),
        "total_withdraw": total(Withdrawal, status="completed"),
    }
    return Response({key: f"{amount:.6f}" for key, amount in dashboard_values.items()})
