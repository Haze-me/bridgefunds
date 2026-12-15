from io import BytesIO
from uuid import uuid4

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase
from django.urls import reverse
from PIL import Image, PngImagePlugin
from rest_framework.test import APIClient

from ledger.models import Entry
from users.models import NotificationEmail, User
from wallets.models import Wallet
from .models import Deposit, DepositMethod, DepositProof


def slip(color="white"):
    metadata = PngImagePlugin.PngInfo()
    metadata.add_text("Test", "fictional-private-metadata")
    output = BytesIO()
    Image.new("RGB", (16, 16), color).save(output, format="PNG", pnginfo=metadata)
    return SimpleUploadedFile("sample.png", output.getvalue(), content_type="image/png")


class DepositProofTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            "slip_owner", "slip-owner@example.test", first_name="Alex", last_name="Morgan",
        )
        self.other = User.objects.create_user("other", "slip-other@example.test")
        Wallet.open_for(self.owner)
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        method = DepositMethod.objects.create(name="Fixture method", code="fixture")
        self.payload = {"target": str(method.pk), "amount": "50", "request_key": str(uuid4())}

    def upload(self, upload):
        return self.client.post("/api/deposits/with-proof/", {**self.payload, "proof": upload}, format="multipart")

    def test_private_pending_slip_and_idempotent_submission(self):
        result = self.upload(slip())
        self.assertEqual(result.status_code, 201, result.data)
        self.assertTrue(result.data["has_proof"])
        self.assertEqual(result.data["status"], "pending")
        self.assertEqual(Entry.objects.count(), 0)
        retry = self.upload(slip())
        self.assertEqual(retry.data["reference"], result.data["reference"])
        self.assertEqual(self.upload(slip("black")).status_code, 400)
        self.assertEqual(DepositProof.objects.count(), 1)
        self.assertEqual(Deposit.objects.count(), 1)
        notice = NotificationEmail.objects.get()
        self.assertEqual(notice.recipient, self.owner.email)
        self.assertEqual(notice.subject, "BridgeFunds deposit received")
        self.assertIn("Hello Alex Morgan,", notice.body)
        self.assertIn("Deposit amount: 50 USDT", notice.body)
        self.assertIn(result.data["reference"], notice.body)
        self.assertTrue(self.client.get("/api/deposits/").data["results"][0]["has_proof"])
        proof = DepositProof.objects.get()
        self.assertNotIn(b"fictional-private-metadata", proof.image)

        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get("/api/deposits/").data["count"], 0)
        url = reverse("admin:deposits_deposit_proof", args=[proof.deposit_id])
        visitor = Client()
        visitor.force_login(self.other)
        self.assertEqual(visitor.get(url).status_code, 302)
        staff = User.objects.create_user("unprivileged_staff", "slip-staff@example.test", is_staff=True)
        visitor.force_login(staff)
        self.assertEqual(visitor.get(url).status_code, 403)
        visitor.force_login(User.objects.create_superuser("slip_admin", "slip-admin@example.test", None))
        download = visitor.get(url)
        self.assertEqual(download.status_code, 200)
        self.assertEqual(download["X-Content-Type-Options"], "nosniff")
        self.assertTrue(download["Content-Disposition"].startswith("attachment"))

    def test_invalid_or_missing_upload_does_not_create_a_deposit(self):
        fake = SimpleUploadedFile("fake.png", b"<svg>not an image</svg>", content_type="image/png")
        self.assertEqual(self.upload(fake).status_code, 400)
        self.assertEqual(self.client.post("/api/deposits/with-proof/", self.payload).status_code, 400)
        self.assertFalse(Deposit.objects.exists())
        self.assertFalse(NotificationEmail.objects.exists())

    def test_large_slip_is_compressed_before_storage(self):
        output = BytesIO()
        Image.effect_noise((700, 700), 100).save(output, format="PNG")
        original = output.getvalue()
        self.assertGreater(len(original), 100_000)
        result = self.upload(SimpleUploadedFile("sample.png", original, content_type="image/png"))
        self.assertEqual(result.status_code, 201, result.data)
        proof = DepositProof.objects.get()
        self.assertLessEqual(len(proof.image), 100_000)
        self.assertEqual(proof.content_type, "image/jpeg")
        with Image.open(BytesIO(proof.image)) as saved:
            saved.verify()
