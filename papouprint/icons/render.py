"""Render SVG master icons into existing firmware PNG resources (requires cairosvg)."""
from pathlib import Path
import cairosvg
from PIL import Image
from io import BytesIO

root = Path(__file__).resolve().parents[2]
for svg in sorted(Path(__file__).resolve().parent.glob("*.svg")):
    data = cairosvg.svg2png(url=str(svg), output_width=80, output_height=80)
    target = root / "src/gui/res/png" / (svg.stem + ".png")
    Image.open(BytesIO(data)).convert("RGBA").save(target)
    print(target.name)
