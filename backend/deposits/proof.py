from hashlib import sha256
from io import BytesIO

from PIL import Image
from rest_framework.exceptions import ValidationError

MAX_BYTES = 2 * 1024 * 1024
MAX_PIXELS = 4_000_000


def read_proof(upload):
    if not 0 < upload.size <= MAX_BYTES:
        raise ValidationError({"proof": "Choose an image up to 2 MB."})
    original = upload.read()
    try:
        with Image.open(BytesIO(original)) as image:
            if image.format not in {"PNG", "JPEG"} or image.width * image.height > MAX_PIXELS:
                raise ValidationError({"proof": "Choose a PNG or JPEG image up to 4 megapixels."})
            output = BytesIO()
            image_format = image.format
            clean = image.convert("RGB")
            clean.info.clear()
            clean.save(output, format=image_format, optimize=True)
    except (OSError, ValueError, Image.DecompressionBombError) as error:
        raise ValidationError({"proof": "The file is not a readable PNG or JPEG image."}) from error
    if output.tell() > MAX_BYTES:
        raise ValidationError({"proof": "The processed image exceeds 2 MB."})
    return {
        "image": output.getvalue(),
        "content_type": "image/png" if image_format == "PNG" else "image/jpeg",
        "digest": sha256(original).hexdigest(),
    }
