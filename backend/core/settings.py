import os
from datetime import timedelta
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from psycopg import ProgrammingError
from psycopg.conninfo import conninfo_to_dict

local_env = Path(__file__).resolve().parents[1] / ".env"
local_settings = {}
if local_env.is_file():
    for number, line in enumerate(local_env.read_text(encoding="utf-8-sig").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        name, separator, value = line.partition("=")
        name = name.strip()
        if not separator or not name.isidentifier():
            raise ImproperlyConfigured(f"Invalid setting on backend/.env line {number}. Expected NAME=value.")
        value = value.strip()
        if len(value) >= 2 and value[0] in ("'", '"') and value[-1] == value[0]:
            value = value[1:-1]
        local_settings[name] = value


def setting(name, default=None):
    return os.getenv(name, local_settings.get(name, default))

MODULES = "users wallets ledger dashboard investments deposits withdrawals transactions referrals accounts support".split()
SECRET_KEY = setting("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    raise ImproperlyConfigured("Set DJANGO_SECRET_KEY in backend/.env or the process environment.")
DEBUG = setting("DJANGO_DEBUG") == "1"
STAFF_FRONTEND_ORIGIN = setting("STAFF_FRONTEND_ORIGIN", "").rstrip("/")
TOTP_ENCRYPTION_KEY = setting("TOTP_ENCRYPTION_KEY")
ALLOWED_HOSTS = [host.strip() for host in setting("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",") if host.strip()]
CSRF_TRUSTED_ORIGINS = [
    origin.strip() for origin in setting("DJANGO_CSRF_ORIGINS", "").split(",") if origin.strip()
]
ROOT_URLCONF = "core.urls"
INSTALLED_APPS = [
    "django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "rest_framework", "rest_framework_simplejwt.token_blacklist", *MODULES,
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware", "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware", "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware", "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
def postgres_config():
    url = setting("DATABASE_URL", "").strip()
    if url:
        if not url.startswith(("postgresql://", "postgres://")):
            raise ImproperlyConfigured("DATABASE_URL must be a PostgreSQL connection URL.")
        try:
            settings = conninfo_to_dict(url)
        except ProgrammingError:
            raise ImproperlyConfigured("DATABASE_URL contains invalid PostgreSQL connection settings.") from None
        if not settings.get("dbname"):
            raise ImproperlyConfigured("DATABASE_URL must name a PostgreSQL database.")
        fields = {"dbname": "NAME", "user": "USER", "password": "PASSWORD", "host": "HOST", "port": "PORT"}
        connection = {field: settings.pop(parameter, "") for parameter, field in fields.items()}
        return {**connection, "OPTIONS": settings}
    return {
        "NAME": setting("PGDATABASE"), "USER": setting("PGUSER"),
        "PASSWORD": setting("PGPASSWORD", ""), "HOST": setting("PGHOST", "127.0.0.1"),
        "PORT": setting("PGPORT", "5432"),
    }


DATABASES = {"default": {"ENGINE": "django.db.backends.postgresql", **postgres_config()}}
TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True,
              "DIRS": [Path(__file__).resolve().parent / "admin" / "templates"],
              "OPTIONS": {"context_processors": [
                  "django.template.context_processors.request", "django.contrib.auth.context_processors.auth",
                  "django.contrib.messages.context_processors.messages",
              ]}}]
AUTH_USER_MODEL = "users.User"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
USE_TZ = True
STATIC_URL = "/static/"
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = not DEBUG
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": f"django.contrib.auth.password_validation.{name}"} for name in (
        "UserAttributeSimilarityValidator", "MinimumLengthValidator",
        "CommonPasswordValidator", "NumericPasswordValidator",
    )
]
SIMPLE_JWT = {
    "ROTATE_REFRESH_TOKENS": True, "BLACKLIST_AFTER_ROTATION": True,
    "CHECK_REVOKE_TOKEN": True, "ACCESS_TOKEN_LIFETIME": timedelta(minutes=5),
}
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["users.auth.CookieJWT"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_THROTTLE_CLASSES": ["rest_framework.throttling.ScopedRateThrottle"],
    "DEFAULT_THROTTLE_RATES": {"auth": "15/minute"},
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 25,
}
