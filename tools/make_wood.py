"""Black-ash desk texture for /lab -> public/lab/wood.webp  (python tools/make_wood.py; needs numpy + pillow)"""
import numpy as np
from PIL import Image, ImageFilter
N = 2048
rng = np.random.default_rng(7)


def noise(gx, gy):
    """Smooth value noise with gx * gy cells; wraps around, so the texture tiles."""
    g = rng.random((gy, gx))
    x, y = np.linspace(0, gx, N, endpoint=False), np.linspace(0, gy, N, endpoint=False)
    xi, yi = x.astype(int), y.astype(int)
    fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), (fy * fy * (3 - 2 * fy))[:, None]
    a, b = g[yi % gy][:, xi % gx], g[yi % gy][:, (xi + 1) % gx]
    c, d = g[(yi + 1) % gy][:, xi % gx], g[(yi + 1) % gy][:, (xi + 1) % gx]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


# Growth rings: mostly straight bands along X, pushed around a little so some of them arch
y = np.linspace(0, 1, N, endpoint=False)[:, None]
field = y * 26 + noise(2, 3) * 4 + noise(4, 9) * 1.1 + noise(9, 60) * .16
rings = field % 1
rings = np.where(rings < .82, rings / .82, (1 - rings) / .18) ** 1.5
pores = noise(26, 1024) * .5 + noise(60, 2048) * .5      # short dark strokes along the grain
fibre = noise(6, 640) * .6 + noise(3, 260) * .4
h = .17 * rings + .42 * fibre + .46 * pores + .14 * noise(3, 9)
h = (h - h.min()) / (h.max() - h.min())
h = np.clip((h - .22) / .56, 0, 1) ** 1.25
im = Image.fromarray((h * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))
im.save('public/lab/wood.webp', quality=72)
