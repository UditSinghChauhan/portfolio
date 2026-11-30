"""Portrait crops for the site. Crop only: no grading, no masks, no retouching, no resampling.

Source: Udit's own phone photo, graded on the phone (global exposure, contrast, warmth), no AI.
It arrived through WhatsApp, so EXIF is stripped; it carries no C2PA, JUMBF or AI-generator markers.

Every output pixel is asserted equal to the source pixel at the same position, and outputs are
exactly the crop size (never upscaled). next/image produces AVIF/WebP from the committed PNG.

Usage: python3 -I scripts/portrait.py SOURCE.jpeg
"""
import hashlib
import sys
from pathlib import Path

import numpy as np
from PIL import Image

# Boxes in source pixels (left, top, right, bottom). Both are exactly 4:5.
CROPS = {
    "hero": (240, 190, 880, 990),  # 640 x 800: top of the head to just below the raised hand; shown at 320 x 400 CSS px (2x)
    "about": (212, 170, 988, 1140),  # 776 x 970: waist-up; shown at up to 388 x 485 CSS px (2x)
}
OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "portrait"


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    source = Path(sys.argv[1])
    img = Image.open(source)
    icc = img.info.get("icc_profile")
    img = img.convert("RGB")
    src = np.asarray(img)
    print(f"source {source.name} {img.width}x{img.height} sha256 {hashlib.sha256(source.read_bytes()).hexdigest()}")
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (left, top, right, bottom) in CROPS.items():
        crop = img.crop((left, top, right, bottom))
        if not np.array_equal(np.asarray(crop), src[top:bottom, left:right]):
            print(f"FAIL {name}: crop pixels differ from the source", file=sys.stderr)
            return 1
        crop.save(OUT / f"{name}.png", optimize=True, icc_profile=icc)
        print(f"ok {name}: {crop.width}x{crop.height}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
