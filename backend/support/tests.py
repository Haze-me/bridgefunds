from django.test import Client, TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from users.models import User
from .models import Ticket


class TicketAuthorizationTest(TestCase):
    def test_chat_is_owner_scoped_and_reads_staff_replies(self):
        owner = User.objects.create_user("chat_owner", "chat-owner@example.test")
        other = User.objects.create_user("chat_other", "chat-other@example.test")
        admin = User.objects.create_superuser("chat_admin", "chat-admin@example.test", None)
        member, outsider, staff = APIClient(), APIClient(), Client()
        member.force_authenticate(owner)
        outsider.force_authenticate(other)
        staff.force_login(admin)
        path = "/api/account/support/chat/"
        self.assertEqual(APIClient().get(path).status_code, 401)
        self.assertIsNone(member.get(path).data["ticket"])
        started = member.post(path, {"message": "Hello support"}, format="json")
        self.assertEqual(started.status_code, 201)
        reference = started.data["ticket"]["reference"]
        self.assertIsNone(outsider.get(path).data["ticket"])
        deposit_ticket = Ticket.objects.get(reference=reference)
        admin_path = reverse("admin:support_ticket_change", args=[deposit_ticket.pk])
        data = {"status": "in_progress", "reply": "Staff answer", "replies-TOTAL_FORMS": "0",
                "replies-INITIAL_FORMS": "0", "replies-MIN_NUM_FORMS": "0", "replies-MAX_NUM_FORMS": "1000"}
        self.assertEqual(staff.post(admin_path, data).status_code, 302)
        ticket = member.get(path).data["ticket"]
        self.assertEqual(ticket["replies"][0]["message"], "Staff answer")
        self.assertTrue(ticket["replies"][0]["from_staff"])
        continued = member.post(path, {"message": "Thanks"}, format="json").data["ticket"]
        self.assertEqual(continued["reference"], reference)
        self.assertEqual(len(continued["replies"]), 2)
        Ticket.objects.filter(pk=deposit_ticket.pk).update(status="closed")
        restarted = member.post(path, {"message": "Another question"}, format="json").data["ticket"]
        self.assertNotEqual(restarted["reference"], reference)

    def test_owner_conversation_admin_reply_and_closed_ticket(self):
        owner = User.objects.create_user("ticket_owner", "owner@example.test")
        other = User.objects.create_user("ticket_other", "other@example.test")
        admin_user = User.objects.create_superuser("ticket_admin", "admin@example.test", None)
        member, outsider, staff = APIClient(), APIClient(), Client()
        member.force_authenticate(owner)
        outsider.force_authenticate(other)
        staff.force_login(admin_user)
        base = "/api/account/support/"
        self.assertEqual(APIClient().get(base).status_code, 401)
        response = member.post(base, {"subject": "Fictional issue", "category": "account", "message": "Initial question",
                                      "status": "closed", "user": other.pk}, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["status"], "open")
        record = Ticket.objects.get(reference=response.data["reference"])
        self.assertEqual(record.user, owner)
        detail = f"{base}{record.reference}/"
        self.assertEqual(outsider.get(base).data["count"], 0)
        self.assertEqual(outsider.get(detail).status_code, 404)
        self.assertEqual(outsider.post(f"{detail}reply/", {"message": "No access"}, format="json").status_code, 404)
        user_reply = member.post(f"{detail}reply/", {"message": "User follow-up", "from_staff": True}, format="json")
        self.assertEqual(user_reply.status_code, 201)
        self.assertFalse(user_reply.data["from_staff"])

        admin_path = reverse("admin:support_ticket_change", args=[record.pk])
        payload = {"status": "in_progress", "reply": "Staff response", "replies-TOTAL_FORMS": "1",
                   "replies-INITIAL_FORMS": "1", "replies-MIN_NUM_FORMS": "0", "replies-MAX_NUM_FORMS": "1000",
                   "replies-0-id": str(record.replies.get().pk), "replies-0-ticket": str(record.pk)}
        self.assertEqual(staff.post(admin_path, payload).status_code, 302)
        conversation = member.get(detail).data
        self.assertEqual(conversation["status"], "in_progress")
        self.assertEqual([reply["message"] for reply in conversation["replies"]], ["User follow-up", "Staff response"])
        self.assertEqual([reply["from_staff"] for reply in conversation["replies"]], [False, True])
        self.assertGreater(conversation["updated_at"], conversation["created_at"])
        record.status = Ticket.Status.CLOSED
        record.save()
        self.assertEqual(member.post(f"{detail}reply/", {"message": "Closed"}, format="json").status_code, 400)
