"""Portrait crops for the site. Crop only: no grading, no masks, no retouching. The crops are never
resampled; the one exception is the small phone source (SMALL), a downscale of the hero crop.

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
# Derived sizes (name: (crop it comes from, (width, height))). Same 4:5 ratio, downscale only.
SMALL = {
    "hero-small": ("hero", (144, 180)),  # shown at 72 x 90 CSS px on phones (2x)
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
    # The one resample: the phone portrait (72 x 90 CSS px) gets its own 2x source, downscaled from the
    # hero crop, so phones never download a file sized for 320 px. Downscale only; never above the crop.
    for name, (src_name, size) in SMALL.items():
        crop = Image.open(OUT / f"{src_name}.png")
        if size[0] > crop.width or size[1] > crop.height or size[0] * crop.height != size[1] * crop.width:
            print(f"FAIL {name}: {size} is not a same-ratio downscale of {src_name}", file=sys.stderr)
            return 1
        crop.convert("RGB").resize(size, Image.Resampling.LANCZOS, reducing_gap=3.0).save(
            OUT / f"{name}.png", optimize=True, icc_profile=icc)
        print(f"ok {name}: {size[0]}x{size[1]} (downscaled from {src_name})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
