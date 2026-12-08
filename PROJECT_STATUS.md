# Project status

The public React site retains its original design and routes. Public content explains fictional USDT plans, investment education, group exercises, and scenario walkthroughs. The Contact page links to the existing account support workflow. The authenticated simulation uses Django, PostgreSQL, and rotating JWT cookies. The portal links to Dashboard, Investment, Deposit, Withdraw, Transactions, Referrals, and Account.

## Local development

Open the React workspace at `http://127.0.0.1:5173/staff` with both Vite and Django running. Staff sign in with their existing account, including 2FA when enabled. The old Django admin landing URLs redirect to React. Authorized staff can process simulated deposits and withdrawals and manage methods. React Management provides screens for member accounts, permission groups, investment plans, commission rates, support tickets and financial history. Financial history remains read-only. On production hosting, serve React at `/staff` and route `/api/` to Django. Set `STAFF_FRONTEND_ORIGIN` in the backend environment if the frontend uses a different origin.

From the project root in PowerShell:

```powershell
cd backend
.\venv\Scripts\python.exe manage.py runserver
```

In a separate PowerShell terminal from the project root:

```powershell
npm.cmd --prefix frontend run dev
```

Open `http://127.0.0.1:5173/`. Vite reads the local API origin from `frontend/.env`. Django reads `backend/.env` on Windows and WSL. Process environment variables take precedence. With an activated Windows virtual environment, run `python manage.py runserver` from `backend/`. For production, serve `frontend/dist/` and the API on one HTTPS origin and supply production environment settings.

Django uses `DATABASE_URL` from `backend/.env` when set. Otherwise it uses the individual PostgreSQL `PG*` settings. The private WSL environment file contains credentials for the original local database and is only needed for that fallback. Use `manage.py migrate` to initialize the selected database. Run `manage.py test --keepdb` against a dedicated development test database. The optional `manage.py seed_simulation` command creates six fictional plans, five deposit methods, and three withdrawal methods.

For local development, set `DJANGO_CSRF_ORIGINS=http://localhost:5173,http://127.0.0.1:5173` in `backend/.env`. Add the exact frontend origin if you use a different address or port. Django's development autoreloader watches this file.

Create an administrator with `manage.py createsuperuser` to confirm deposits and process withdrawals through Django admin. Run `manage.py advance_simulation` to accrue and settle matured positions. Use `manage.py help record_fictional_commission` for explicit referral test fixtures.

Account → Transfer Balance moves simulated USDT from Interest to Deposit. Withdrawals reserve funds and fees from the selected Deposit, Interest, or Referral Wallet. Bonus can fund investments only, and maturity returns principal to its original wallet and interest to Interest. Existing investments and withdrawals retain Deposit as their source.

Account → 2FA Security supports authenticator enrollment, one-time recovery codes, and password-plus-TOTP disable. Portal and Django admin logins enforce the second factor when enabled. Keep `TOTP_ENCRYPTION_KEY` stable and private across processes and deployments so previously enrolled devices remain usable. Install the backend requirements before running migrations on a fresh environment.

Account → Support Ticket lets users create and reply to their own tickets. Staff with ticket permissions manage statuses and replies in Django admin.

Referrals → Referred Users and Referral Commissions show the referral link and simulated history. Level 1 earns 1.5% by default on confirmed deposits, opened investments, and settled interest. Django admin → Commission Rates configures each percentage independently for future events. Credits use six-decimal USDT precision rounded down and appear in the Referral Wallet and dashboard.

Deposit opens an amount dialog, confirmation, and fictional slip upload before sending the user to Deposit History. Uploaded PNG/JPEG slips are private and available to authorized staff in Django admin. The deposit stays pending until staff confirm it.

Investment and withdrawal use a method or plan card, amount and wallet dialog, review, and dedicated history with user-scoped receipts. Investment history shows received interest and the next simulated maturity payment. The dashboard shows recent wallet activity with post-transaction balances. Profile settings, password changes, and new support tickets have separate pages.

Portal pages share a HazeMobile photo banner and breadcrumbs. The portal selector offers ten built-in languages with English fallback for untranslated labels. On supported desktop browsers, the on-device Translator API adds 29 languages for static interface text. The public site has the Google Translate widget.

The support welcome card appears on the first portal visit per tab. **Let’s chat** loads the in-page Smartsupp messenger using the widget ID from `VITE_SMARTSUPP_CHAT_URL` in `frontend/.env`. If Smartsupp fails to connect, the launcher opens local support chat and checks for staff replies every five seconds while open.
