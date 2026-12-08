from django import forms
from django.contrib import admin
from django.db import transaction
from .models import Reply, Ticket


class TicketForm(forms.ModelForm):
    reply = forms.CharField(required=False, max_length=5000, widget=forms.Textarea(attrs={"rows": 4}))

    class Meta:
        model = Ticket
        fields = ("status",)


class Conversation(admin.TabularInline):
    model = Reply
    fields = ("author", "from_staff", "message", "created_at")
    readonly_fields = fields
    extra = 0
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False

    def has_view_permission(self, request, obj=None):
        return request.user.has_perm("support.view_ticket") or request.user.has_perm("support.change_ticket")


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    form = TicketForm
    list_display = ("reference", "subject", "user", "category", "status", "updated_at")
    list_filter = ("category", "status")
    search_fields = ("reference", "subject", "user__username")
    fields = ("reference", "user", "subject", "category", "message", "status", "created_at", "updated_at", "reply")
    readonly_fields = ("reference", "user", "subject", "category", "message", "created_at", "updated_at")
    inlines = (Conversation,)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    @transaction.atomic
    def save_model(self, request, obj, form, change):
        ticket = Ticket.objects.select_for_update().get(pk=obj.pk)
        if "status" in form.changed_data:
            ticket.status = obj.status
        message = form.cleaned_data.get("reply")
        if message:
            Reply.objects.create(ticket=ticket, author=request.user, from_staff=True, message=message)
        if message or "status" in form.changed_data:
            ticket.save(update_fields=["status", "updated_at"])
