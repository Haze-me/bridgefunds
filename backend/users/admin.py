from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class SimulationUserAdmin(UserAdmin):
    readonly_fields = ("referral_code",)
    fieldsets = (*UserAdmin.fieldsets, ("Simulation", {"fields": ("referral_code",)}))
