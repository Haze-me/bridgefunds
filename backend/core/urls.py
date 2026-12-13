from django.contrib import admin
from django.urls import include, path, re_path
from core.admin import views as staff
from core.admin import api as staff_api
from core.admin.management import manage as staff_manage
from core.admin.bonuses import offer_bonus
from users import views as auth
from users import security_views
from users.admin_auth import SecurityAdminLoginForm
from support import views as support
from accounts import views as accounts
from dashboard.views import dashboard
from dashboard.market import market_quotes
from deposits import views as deposits
from withdrawals import views as withdrawals
from investments import views as investments
from transactions.views import History, recent
from ledger.api import RecordDetail
from referrals import views as referrals

admin.site.login_form = SecurityAdminLoginForm
admin.site.login_template = "admin/security_login.html"
admin.site.site_header = "BridgeFunds Staff"
admin.site.site_title = "BridgeFunds Staff"
admin.site.index_title = "Management"

urlpatterns = [
    path("api/staff/", staff_api.overview),
    path("api/staff/process-payouts/", staff_api.process_payouts),
    path("api/staff/bonus-offers/", offer_bonus),
    path("api/staff/management/<slug:key>/", staff_manage),
    path("api/staff/management/<slug:key>/<int:pk>/", staff_manage),
    path("api/staff/deposits/<int:pk>/proof/", staff_api.proof),
    re_path(r"^api/staff/(?P<section>deposits|withdrawals)/$", staff_api.workflow),
    re_path(r"^api/staff/(?P<section>deposits|withdrawals)/records/(?P<pk>[0-9]+)/$", staff_api.process),
    re_path(r"^api/staff/(?P<section>deposits|withdrawals)/methods/$", staff_api.save_method),
    re_path(r"^api/staff/(?P<section>deposits|withdrawals)/methods/(?P<pk>[0-9]+)/$", staff_api.save_method),
    path("api/dashboard/", dashboard),
    path("api/dashboard/market/", market_quotes),
    path("api/deposits/", deposits.DepositRecords.as_view()),
    path("api/deposits/with-proof/", deposits.DepositWithProof.as_view()),
    path("api/deposits/methods/", deposits.DepositOptions.as_view()),
    path("api/deposits/records/<slug:reference>/", RecordDetail.as_view(model=deposits.Deposit, serializer_class=deposits.DepositData)),
    path("api/deposits/<int:pk>/transition/", deposits.transition),
    path("api/withdrawals/", withdrawals.WithdrawalRecords.as_view()),
    path("api/withdrawals/quote/", withdrawals.quote),
    path("api/withdrawals/methods/", withdrawals.WithdrawalOptions.as_view()),
    path("api/withdrawals/records/<slug:reference>/", RecordDetail.as_view(model=withdrawals.Withdrawal, serializer_class=withdrawals.WithdrawalData)),
    path("api/withdrawals/<int:pk>/transition/", withdrawals.transition),
    path("api/investments/", investments.InvestmentRecords.as_view()),
    path("api/investments/plans/", investments.InvestmentOptions.as_view()),
    path("api/investments/records/<slug:reference>/", investments.InvestmentDetail.as_view()),
    path("api/transactions/recent/", recent),
    path("api/transactions/<str:kind>/", History.as_view()),
    path("api/referrals/", referrals.details),
    path("api/referrals/users/", referrals.ReferredUsers.as_view()),
    path("api/referrals/commissions/", referrals.Commissions.as_view()),
    path("staff/", staff.workspace_redirect, name="staff_workspace"),
    path("staff/classic/", admin.site.admin_view(staff.console), name="staff_console"),
    re_path(r"^staff/(?P<section>deposits|withdrawals)/$", admin.site.admin_view(staff.queue), name="staff_queue"),
    re_path(r"^staff/(?P<section>deposits|withdrawals)/methods/new/$", admin.site.admin_view(staff.edit_method), name="staff_method_new"),
    re_path(r"^staff/(?P<section>deposits|withdrawals)/methods/(?P<pk>[0-9]+)/$", admin.site.admin_view(staff.edit_method), name="staff_method"),
    path("staff/manage/", staff.workspace_redirect, {"management": True}),
    path("staff/manage/", admin.site.urls),
    path("admin/", staff.workspace_redirect),
    path("admin/", include((admin.site.get_urls(), "admin"), namespace="legacy_admin")),
    path("api/auth/csrf/", auth.csrf),
    path("api/auth/register/", auth.register),
    path("api/auth/login/", auth.login),
    path("api/auth/password-reset/", auth.reset_password),
    path("api/auth/refresh/", auth.refresh),
    path("api/session/activity/", auth.session_activity),
    path("api/auth/logout/", auth.logout),
    path("api/account/", accounts.me),
    path("api/account/password/", accounts.change_password),
    path("api/account/transfer/", accounts.transfer),
    path("api/account/2fa/", security_views.status),
    path("api/account/2fa/setup/", security_views.setup),
    path("api/account/2fa/enable/", security_views.enable),
    path("api/account/2fa/disable/", security_views.disable),
    path("api/account/support/", support.TicketList.as_view()),
    path("api/account/support/chat/", support.chat),
    path("api/account/support/<slug:reference>/", support.ticket),
    path("api/account/support/<slug:reference>/reply/", support.reply),
]
