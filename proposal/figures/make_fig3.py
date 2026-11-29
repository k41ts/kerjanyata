"""Compose Figure 3 (four prototype screenshots side by side) from s1..s4 PNGs made by shots.js."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
SHOTS = [("s1-brief", "1. Owner: generated brief"), ("s2-board", "2. Student: task board"),
         ("s3-review", "3. Owner: rubric review"), ("s4-proof", "4. Public proof card")]
W, H, GAP, PAD, CAP = 390, 844, 30, 30, 60  # panel size at 1x of the 2x screenshots

font = ImageFont.truetype("arialbd.ttf", 26)
canvas = Image.new("RGB", (PAD * 2 + W * 4 + GAP * 3, PAD + H + CAP + 4), "white")
draw = ImageDraw.Draw(canvas)
for i, (name, caption) in enumerate(SHOTS):
    img = Image.open(HERE / f"{name}.png").convert("RGB").resize((W, H), Image.LANCZOS)
    x = PAD + i * (W + GAP)
    canvas.paste(img, (x, PAD))
    draw.rectangle([x - 1, PAD - 1, x + W, PAD + H], outline="#c9c2b4", width=2)
    tw = draw.textlength(caption, font=font)
    draw.text((x + (W - tw) / 2, PAD + H + 16), caption, fill="#1d2621", font=font)
canvas.save(HERE / "fig3-prototype.png")
print("saved fig3-prototype.png", canvas.size)
