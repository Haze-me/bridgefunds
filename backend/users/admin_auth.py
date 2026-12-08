from django import forms
from django.contrib.admin.forms import AdminAuthenticationForm
from django.core.exceptions import ValidationError

from .security import check_login


class SecurityAdminLoginForm(AdminAuthenticationForm):
    code = forms.CharField(label="Authenticator or recovery code", max_length=40, required=False,
                           widget=forms.TextInput(attrs={"autocomplete": "one-time-code"}))

    def clean(self):
        data = super().clean()
        if self.get_user() is not None:
            result, _ = check_login(self.get_user(), data.get("code"))
            if result == "required":
                raise ValidationError("Enter your authenticator or recovery code.")
            if result == "blocked":
                raise ValidationError("Too many attempts. Try again in five minutes.")
            if result != "valid":
                raise ValidationError("Invalid or previously used verification credentials.")
        return data
