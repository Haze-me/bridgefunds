from django.db.models import Sum
from rest_framework.decorators import api_view
from rest_framework.response import Response
from deposits.models import Deposit
from withdrawals.models import Withdrawal
from investments.models import UserInvestment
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
    return Response({
        "balance": str(values["deposit"]), "interest_balance": str(values["interest"]),
        "bonus_balance": str(values["bonus"]), "referral_earnings": str(values["referral"]),
        "referral_withdrawable": str(withdrawable_balance(wallet_for(user, Wallet.Kind.REFERRAL))),
        "total_invest": str(total(UserInvestment)),
        "total_deposit": str(total(Deposit, status="confirmed")),
        "total_withdraw": str(total(Withdrawal, status="completed")),
    })
