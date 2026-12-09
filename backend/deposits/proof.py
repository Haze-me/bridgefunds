from hashlib import sha256
from io import BytesIO

from PIL import Image
from rest_framework.exceptions import ValidationError

MAX_BYTES = 2 * 1024 * 1024
MAX_PIXELS = 4_000_000
MAX_STORED_BYTES = 100_000


def encode_slip(image, image_format):
    output = BytesIO()
    image.save(output, format=image_format, optimize=True)
    if output.tell() <= MAX_STORED_BYTES:
        return output.getvalue(), image_format

    while True:
        for quality in (85, 75, 65, 50):
            output = BytesIO()
            image.save(output, format="JPEG", quality=quality, optimize=True)
            if output.tell() <= MAX_STORED_BYTES:
                return output.getvalue(), "JPEG"
        image = image.resize(
            (max(1, image.width * 4 // 5), max(1, image.height * 4 // 5)),
            Image.Resampling.LANCZOS,
        )


def read_proof(upload):
    if not 0 < upload.size <= MAX_BYTES:
        raise ValidationError({"proof": "Choose an image up to 2 MB."})
    original = upload.read()
    try:
        with Image.open(BytesIO(original)) as image:
            if image.format not in {"PNG", "JPEG"} or image.width * image.height > MAX_PIXELS:
                raise ValidationError({"proof": "Choose a PNG or JPEG image up to 4 megapixels."})
            clean = image.convert("RGB")
            clean.info.clear()
            stored, image_format = encode_slip(clean, image.format)
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        raise ValidationError({"proof": "The file is not a readable PNG or JPEG image."}) from error
    return {
        "image": stored,
        "content_type": "image/png" if image_format == "PNG" else "image/jpeg",
        "digest": sha256(original).hexdigest(),
    }
