"""Draws the blurred nature scenes behind the frosted glass.

Run:  python tools/make_backgrounds.py   (needs Pillow; not used by the app)
Writes backgrounds/nature-dark.webp (a forest lake at dusk),
backgrounds/nature-light.webp (a misty meadow in the morning), and
backgrounds/vine-dark.webp / vine-light.webp (vines falling from above,
behind the Meals, Sauces and search sheet). They are
painted with simple shapes and then blurred, so they read as a soft, out
of focus view through glass rather than a picture to look at.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H = 540, 960  # small on purpose: blurred, then stretched by the browser
OUT = Path(__file__).resolve().parent.parent / "backgrounds"


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def sky(draw, stops):
    """Vertical gradient through (y fraction, colour) stops."""
    for y in range(H):
        f = y / H
        for (f0, c0), (f1, c1) in zip(stops, stops[1:]):
            if f0 <= f <= f1:
                draw.line([(0, y), (W, y)], fill=mix(c0, c1, (f - f0) / (f1 - f0)))
                break


def ridge(draw, base, amp, colour, seed, waves=3):
    """A soft hill or mountain line, filled down to the bottom."""
    rnd = random.Random(seed)
    phases = [rnd.uniform(0, 6.3) for _ in range(waves)]
    points = []
    for x in range(0, W + 6, 6):
        y = base
        for i, p in enumerate(phases):
            y += amp / (i + 1) * math.sin(x / W * math.pi * (i + 1.3) + p)
        points.append((x, y))
    draw.polygon(points + [(W, H), (0, H)], fill=colour)


def pines(draw, base, height, colour, count, seed):
    rnd = random.Random(seed)
    for _ in range(count):
        x = rnd.uniform(-20, W + 20)
        h = height * rnd.uniform(0.6, 1.2)
        w = h * rnd.uniform(0.28, 0.38)
        y = base + rnd.uniform(-10, 14)
        draw.polygon([(x, y - h), (x - w / 2, y), (x + w / 2, y)], fill=colour)


def blobs(draw, area, colour, count, seed, size=(20, 60)):
    """Round soft shapes: tree crowns, bushes, flowers in the grass."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = area
    for _ in range(count):
        r = rnd.uniform(*size)
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        draw.ellipse([x - r, y - r * 0.85, x + r, y + r * 0.85], fill=colour)


def dark_scene():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    sky(d, [(0, (16, 22, 24)), (0.30, (30, 42, 40)), (0.46, (92, 84, 66)), (0.52, (60, 64, 52)), (1, (14, 18, 16))])
    # the last light low in the sky, soft as haze
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(glow).ellipse([W * 0.3, H * 0.38, W * 1.2, H * 0.54], fill=(120, 92, 56))
    img = ImageChops.screen(img, glow.filter(ImageFilter.GaussianBlur(60)))
    d = ImageDraw.Draw(img)
    # a few stars or fireflies, which the blur turns into soft dots
    blobs(d, (0, 0, W, H * 0.3), (60, 72, 70), 14, 7, (3, 6))
    ridge(d, H * 0.47, 40, (44, 54, 50), 1)
    ridge(d, H * 0.52, 26, (32, 42, 36), 2)
    pines(d, H * 0.56, 120, (22, 30, 25), 40, 3)
    # the lake: a dim mirror of the sky
    d.rectangle([0, H * 0.58, W, H], fill=(26, 34, 32))
    d.ellipse([W * 0.35, H * 0.6, W * 1.05, H * 0.7], fill=(64, 60, 46))
    d.ellipse([W * 0.5, H * 0.62, W * 0.95, H * 0.66], fill=(96, 84, 60))
    ridge(d, H * 0.78, 30, (20, 28, 22), 4)
    pines(d, H * 0.86, 260, (14, 20, 16), 14, 5)
    blobs(d, (0, H * 0.84, W, H), (24, 34, 26), 30, 6, (30, 80))
    return img


def light_scene():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    sky(d, [(0, (205, 214, 212)), (0.35, (228, 230, 222)), (0.5, (236, 233, 220)), (1, (200, 208, 190))])
    ridge(d, H * 0.44, 36, (188, 198, 188), 11)
    ridge(d, H * 0.5, 30, (166, 182, 158), 12)
    blobs(d, (0, H * 0.46, W, H * 0.56), (140, 160, 128), 22, 13, (24, 60))
    ridge(d, H * 0.6, 24, (176, 190, 150), 14)
    ridge(d, H * 0.72, 30, (150, 170, 126), 15)
    # birches: pale trunks with light crowns
    rnd = random.Random(16)
    for _ in range(7):
        x = rnd.uniform(0, W)
        d.rectangle([x - 5, H * 0.38, x + 5, H * 0.8], fill=(226, 224, 214))
        blobs(d, (x - 70, H * 0.3, x + 70, H * 0.5), (150, 172, 120), 6, rnd.random(), (30, 60))
    blobs(d, (0, H * 0.82, W, H), (128, 150, 104), 40, 17, (30, 70))
    blobs(d, (0, H * 0.8, W, H), (214, 196, 150), 18, 18, (6, 14))  # dry grass heads
    return img


def leaf(draw, x, y, size, angle, colour):
    """A pointed leaf: two arcs meeting at the tip, turned by angle."""
    points = []
    for i in range(13):
        t = i / 12
        points.append((t, 0.5 * math.sin(math.pi * t) ** 0.8))
    for i in range(12, -1, -1):
        t = i / 12
        points.append((t, -0.5 * math.sin(math.pi * t) ** 0.8))
    ca, sa = math.cos(angle), math.sin(angle)
    shape = [(x + (px * ca - py * sa) * size, y + (px * sa + py * ca) * size) for px, py in points]
    draw.polygon(shape, fill=colour)


def vine(draw, x0, length, sway, seed, stem, leaves, width, step=3, sizes=(36, 78)):
    """One lush vine hanging from the top edge, nearly straight down, with
    leaves on both sides (two at each knot) and a few short side shoots."""
    rnd = random.Random(seed)
    phase = rnd.uniform(0, 6.3)
    path = []
    for i in range(0, 81):
        t = i / 80
        y = -30 + t * length
        x = x0 + sway * math.sin(t * math.pi * 1.2 + phase) * (0.3 + t)
        path.append((x, y))
    draw.line(path, fill=stem, width=width)
    for i in range(1, len(path) - 1, step):
        x, y = path[i]
        fade = 1 - 0.3 * i / len(path)
        for side in (-1, 1):
            if rnd.random() < 0.2:
                continue  # a gap here and there, so it doesn't look like a rope
            size = rnd.uniform(*sizes) * fade
            # leaves hang outwards and down, some almost sideways
            angle = math.pi / 2 - side * rnd.uniform(0.9, 1.9)
            leaf(draw, x, y + rnd.uniform(-8, 8), size, angle, rnd.choice(leaves))
        # side shoots that wander out and droop, with their own leaves
        if rnd.random() < 0.35:
            side = rnd.choice((-1, 1))
            reach = rnd.uniform(50, 120)
            shoot = [(x + side * reach * (k / 8), y + reach * 0.9 * (k / 8) ** 1.6) for k in range(9)]
            draw.line(shoot, fill=stem, width=max(2, width // 2))
            for k in range(2, 9, 2):
                sx, sy = shoot[k]
                leaf(draw, sx, sy, rnd.uniform(22, 44), math.pi / 2 - side * rnd.uniform(0.6, 1.6), rnd.choice(leaves))


def vine_scene(dark):
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    if dark:
        sky(d, [(0, (20, 26, 24)), (0.45, (28, 35, 31)), (0.7, (36, 36, 30)), (1, (18, 22, 20))])
        # a faint warm glow low down, much softer than before
        glow = Image.new("RGB", (W, H), (0, 0, 0))
        ImageDraw.Draw(glow).ellipse([W * 0.1, H * 0.6, W * 1.1, H * 0.92], fill=(40, 33, 22))
        img = ImageChops.screen(img, glow.filter(ImageFilter.GaussianBlur(80)))
        d = ImageDraw.Draw(img)
        leaves = [(46, 66, 48), (56, 78, 54), (68, 88, 58), (40, 58, 42)]
        stem = (42, 54, 40)
    else:
        sky(d, [(0, (214, 222, 214)), (0.5, (230, 232, 222)), (1, (208, 214, 198))])
        leaves = [(132, 158, 112), (118, 146, 100), (148, 170, 122), (160, 180, 136)]
        stem = (122, 140, 106)
    # one vine, about two thirds of the way across
    vine(d, W * 0.66, H * 0.92, 26, 51, stem, leaves, 6)
    return img


def finish(img, name, blur):
    img = img.filter(ImageFilter.GaussianBlur(blur))
    img.save(OUT / name, "WEBP", quality=72, method=6)
    print(name, (OUT / name).stat().st_size, "bytes")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    finish(dark_scene(), "nature-dark.webp", 26)
    finish(light_scene(), "nature-light.webp", 28)
    finish(vine_scene(True), "vine-dark.webp", 7)
    finish(vine_scene(False), "vine-light.webp", 7)
