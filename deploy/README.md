# Automatic deployment to the BridgeFunds VPS

GitHub Actions builds and tests each release on `main`, publishes commit-tagged images to GitHub Container Registry, and deploys them over SSH. Caddy serves the React site and handles HTTPS. Django, PostgreSQL, and the payout scheduler run on the same VPS.

## One-time setup

1. Install Docker Engine and the Compose plugin on the VPS. Give the deployment SSH account access to Docker. Docker access grants control of the host, so use a dedicated SSH key and keep it private.
2. Point the domain's DNS record at the VPS. Allow inbound SSH and ports 80 and 443. Keep the database off the public network.
3. Create `~/bridgefunds/.env` from [.env.example](.env.example) on the VPS and set permissions to `600`. Supply the site hostname and strong values for `DJANGO_SECRET_KEY` and `POSTGRES_PASSWORD`. Keep Django's secret and any separate TOTP key stable across releases. The first deployment uses a fresh PostgreSQL volume. Run migrations to initialize it, then create the first staff superuser. Local development data is not imported.
4. In GitHub, create a `production` environment and set its secrets `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, and `VPS_KNOWN_HOSTS`. Verify the VPS host key fingerprint through an existing trusted SSH session before saving the known-hosts entry. The frontend includes the BridgeFunds public Smartsupp widget key. To use a different widget, set `VITE_SMARTSUPP_WIDGET_KEY` or `VITE_SMARTSUPP_CHAT_URL` in the GitHub `production` environment. For a local override, set the variable in `frontend/.env.local` and restart Vite. Optionally set `VITE_WHATSAPP_NUMBER` in the production environment. Enter the WhatsApp support number in international format with digits only. A new frontend build applies changes to either variable.
5. For private container packages, authenticate Docker on the VPS once with a read-only GitHub Packages token for both images. Public packages can be pulled without logging in. GitHub Actions uses its built-in token to publish.

Push the deployment files to `main` after setup, or run **Deploy BridgeFunds** manually from Actions. GitHub will build both images, run the Django tests against a disposable PostgreSQL database, run migrations on the VPS, and wait for the backend to pass its health check.

## After the first deployment

Verify the HTTPS homepage and a signed-in member and staff session. Check `docker compose --env-file .env --env-file .release.env --project-directory . -f incoming/compose.yaml logs scheduler` from `~/bridgefunds` for a successful payout check. The payout scheduler runs every 15 minutes. The notification worker checks the Mailjet email queue about once a minute. Check its logs with the same Compose command using `logs notification-worker`. Set up encrypted off-server PostgreSQL backups and test a restore before relying on this VPS.

Container updates preserve the database volume and Caddy certificates. Older images are retained for an operator-managed rollback. A rollback across a database migration requires checking whether the old application image can still use the migrated schema. Monitor disk space and remove old images only after deciding which releases to keep.
