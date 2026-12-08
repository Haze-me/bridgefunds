from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from users.models import User

from .models import Reply, Ticket


class TicketData(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ("reference", "subject", "category", "message", "status", "created_at", "updated_at")
        read_only_fields = ("reference", "status", "created_at", "updated_at")


class ReplyData(serializers.ModelSerializer):
    class Meta:
        model = Reply
        fields = ("message", "from_staff", "created_at")
        read_only_fields = ("from_staff", "created_at")


class TicketList(generics.ListCreateAPIView):
    serializer_class = TicketData

    def get_queryset(self):
        return Ticket.objects.filter(user=self.request.user).order_by("-updated_at", "-pk")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(["GET"])
def ticket(request, reference):
    record = get_object_or_404(Ticket, user=request.user, reference=reference)
    return Response(conversation(record))


def conversation(record):
    return {**TicketData(record).data, "replies": ReplyData(record.replies.all(), many=True).data}


@api_view(["GET", "POST"])
def chat(request):
    tickets = Ticket.objects.filter(user=request.user, category=Ticket.Category.CHAT).order_by("-pk")
    if request.method == "GET":
        record = tickets.first()
        return Response({"ticket": conversation(record) if record else None})

    form = ReplyData(data=request.data)
    form.is_valid(raise_exception=True)
    with transaction.atomic():
        User.objects.select_for_update().get(pk=request.user.pk)
        record = tickets.select_for_update().first()
        if record and record.status in (Ticket.Status.OPEN, Ticket.Status.IN_PROGRESS):
            form.save(ticket=record, author=request.user)
            record.save(update_fields=["updated_at"])
        else:
            record = Ticket.objects.create(user=request.user, subject="Support chat",
                                           category=Ticket.Category.CHAT, message=form.validated_data["message"])
        return Response({"ticket": conversation(record)}, status=201)


@api_view(["POST"])
def reply(request, reference):
    form = ReplyData(data=request.data)
    form.is_valid(raise_exception=True)
    with transaction.atomic():
        record = get_object_or_404(Ticket.objects.select_for_update(), user=request.user, reference=reference)
        if record.status == Ticket.Status.CLOSED:
            raise ValidationError("This ticket is closed.")
        message = form.save(ticket=record, author=request.user)
        record.save(update_fields=["updated_at"])
    return Response(ReplyData(message).data, status=201)
