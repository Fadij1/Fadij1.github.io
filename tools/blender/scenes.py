"""Looping page art for the projects in the /lab book.
   scenes.py -- OUTDIR still|anim [scene ...]
Each scene function builds its objects and returns update(t), with t running 0..1 over a seamless loop."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from common import *

FRAMES, FPS = 72, 24
TAU = 2 * math.pi
PI = math.pi
BOLD = 'C:/Windows/Fonts/segoeuib.ttf'
wave = lambda t, k=1, ph=0: math.sin(TAU * (t * k + ph))
smooth = lambda x: (lambda c: c * c * (3 - 2 * c))(max(0, min(1, x)))
pulse = lambda t, at, w: max(0, 1 - abs(((t - at + .5) % 1) - .5) / w)


def yolo():
    world('#16264a', '#05070d', (.62, .45), .7, '#5c79b8', .25)
    camera((0, -9, .5), (0, 0, 0), 42, (-.15, .08))
    p = empty()
    box((4.7, .16, 2.35), mat('#e9ecef', metal=.1, rough=.32, coat=.5), bevel=.07, parent=p)
    box((4.42, .05, 2.08), mat('#0b0d12', rough=.4), loc=(0, -.066, 0), bevel=.02, parent=p)
    box((4.34, .05, 2.0), mat('#eef0f2', metal=.1, rough=.35, coat=.4), loc=(0, -.073, 0), bevel=.02, parent=p)
    box((4.34, .05, .56), mat('#1c62c9', rough=.35, coat=.5), loc=(0, -.082, .72), bevel=.02, parent=p)
    ink, up = mat('#0a0b0e', rough=.35), (PI / 2, 0, 0)
    text('EGYPT', .40, mat('#ffffff', rough=.4), parent=p, rot=up, loc=(-1.4, -.12, .72), extrude=.012)
    text('مصر'.translate({0x645: 'ﻣ', 0x635: 'ﺼ', 0x631: 'ﺮ'})[::-1], .44, mat('#ffffff', rough=.4), font='C:/Windows/Fonts/arialbd.ttf', parent=p, rot=up, loc=(1.45, -.12, .74), extrude=.012)
    box((.035, .05, 1.3), ink, loc=(-.05, -.085, -.31), parent=p)
    for i, ch in enumerate('١٢٣٤'):
        text(ch, 1.15, ink, font='C:/Windows/Fonts/arialbd.ttf', parent=p, rot=up, loc=(-1.78 + i * .48, -.12, -.33), extrude=.03, bevel=.008)
    for i, ch in enumerate('مسف'):
        text(ch, .92, ink, font='C:/Windows/Fonts/arialbd.ttf', parent=p, rot=up, loc=(.45 + i * .68, -.12, -.27), extrude=.03, bevel=.008)
    for x in (-2.2, 2.2):
        cyl(.06, .1, mat('#9aa0a8', metal=1, rough=.3), parent=p, rot=up, loc=(x, -.09, .98))
    beam = box((5.3, .02, .028), mat('#6fe3ff', emit=14))
    light((-5, -6, 5), (0, 0, 0), 420, 3, '#cfe0ff'); light((6, 1, 1.5), (0, 0, 0), 700, 2, '#3f7dff'); light((-5, 1.5, -2), (0, 0, 0), 420, 2, '#ff8a3c')
    def update(t):
        p.rotation_euler = (.10 * wave(t, 1, .2), 0, .36 * wave(t))
        beam.location = (0, -1.05, 1.02 * math.sin(TAU * t) - .1)
    return update


def balancer():
    world('#2c1a66', '#07060f', (.55, .42), .75, '#7a6cff', .2)
    camera((-6.6, -9, 5.4), (.2, 0, .6), 39, (-.11, .10))
    dark, edge = mat('#2a2940', metal=.3, rough=.38), mat('#2a2a3a', metal=.8, rough=.3)
    box((13, 13, .1), mat('#0a0913', metal=.3, rough=.28), loc=(0, 0, -.05))
    core = mat('#a08bff', emit=5)
    hub = ball(.52, core, loc=(-2.6, 0, 1.15))
    lathe([(0, 0), (.8, 0), (.8, .12), (.5, .2), (.42, .45), (0, .45)], edge, loc=(-2.6, 0, 0))
    ring = torus(.8, .025, mat('#cfc4ff', emit=4), loc=(-2.6, 0, 1.15))
    leds, ports = [], []
    for k in range(4):
        x, y = 1.2 + .9 * (k % 2), -2.7 + 1.8 * k
        box((1.2, 1.15, 2.1), dark, loc=(x, y, 1.05), bevel=.06)
        for j in range(7):
            box((.05, .98, .19), edge, loc=(x - .6, y, .3 + j * .26), bevel=.015)
            m = mat('#7d6bff' if j % 2 else '#37d6ff', emit=2)
            box((.05, .42, .045), m, loc=(x - .635, y + .2, .3 + j * .26))
            leds.append((m, k, j))
        cap = mat('#ff5fc8', emit=1)
        box((.9, .85, .03), cap, loc=(x, y, 2.115))
        ports.append((x - .3, y, 2.0, cap))
    balls = [ball(.10, mat('#ffffff', emit=9, emit_color='#ffb3ec'), detail=14) for _ in range(12)]
    light((-6, -3, 6), (1, 0, 0), 1100, 3, '#bcb2ff'); light((0, -7, 3), (1, 0, 1), 700, 2, '#ff4fc3')
    def update(t):
        glow(core, 4 + 1.5 * wave(t, 4)); ring.rotation_euler = (.5 * wave(t), .5 * math.cos(TAU * t), 0)
        for m, k, j in leds:
            glow(m, .5 + 4 * max(0, wave(t, 2, k * .25 + j * .13)))
        for x, y, z, cap in ports: glow(cap, .4)
        for i, b in enumerate(balls):
            u = (t + i / 12) % 1
            x, y, z, cap = ports[i % 4]
            s = smooth(u)
            b.location = (-2.6 + (x + 2.6) * s, y * s, 1.15 + (z - 1.0) * s + 1.5 * math.sin(PI * s))
            glow(cap, .4 + 7 * max(0, u - .86) / .14)
    return update


def aegis():
    world('#0c4a4d', '#030b10', (.6, .45), .75, '#55c9c0', .2)
    camera((-2.6, -9.4, 3.1), (.3, 0, .2), 40, (-.05, .055))
    ringm = [mat('#38f2cf', emit=e) for e in (3, 3, 3)]
    rings = [torus(1.35, .035, ringm[i], loc=(-3 + 3 * i, 0, 0), rot=(0, PI / 2, 0)) for i in range(3)]
    for i in range(3): torus(1.52, .10, mat('#17302f', metal=.8, rough=.25), loc=(-3 + 3 * i, 0, 0), rot=(0, PI / 2, 0))
    glass, lost = mat('#7df5e2', rough=.12, emit=.35, coat=1), mat('#ff5a4d', rough=.2, emit=2.2)
    cubes = [box((.62, .62, .62), lost if i % 4 == 2 else glass, bevel=.09) for i in range(12)]
    acks = [ball(.085, mat('#eafffb', emit=8), detail=12) for _ in range(6)]
    light((-4, -6, 6), (0, 0, 0), 520, 3, '#d9fff8'); light((5, 3, -1), (0, 0, 0), 620, 2, '#2ab5ff')
    def update(t):
        for i, c in enumerate(cubes):
            s = ((i + 4 * t) % 12) * 1.25 - 7.5
            c.location = (s, 0, .06 * wave(t, 2, i * .25)); c.rotation_euler = (TAU * t * .25 + i * PI / 2, .3, 0)
            c.scale = (1, 1, 1)
            if i % 4 == 2 and s > .6:   # this packet is lost: it falls out of the stream
                f = min(1, (s - .6) / 2.4)
                c.location.z -= 3.6 * f * f; c.rotation_euler.x += 3 * f; c.scale = [1 - f] * 3
        for i, a in enumerate(acks):
            a.location = (7 - ((i + 2 * t) % 6) * 2.4, 0, -.92)
        for i, m in enumerate(ringm):
            glow(m, 2 + 6 * max(pulse((4 * t) % 1, (((-3 + 3 * i) + 7.5) / 1.25) % 1, .3), 0))
    return update


def marketplace():
    world('#ffd9a8', '#f2762e', (.6, .5), .8, '#fff1df', .75)
    camera((0, -10, 2.6), (0, 0, .3), 47, (-.13, .09))
    cream, navy, orange, white = mat('#fff6ea', rough=.55), mat('#16213f', rough=.45, coat=.3), mat('#ff5a1f', rough=.45, coat=.3), mat('#ffffff', rough=.4)
    bag = empty()
    box((2.0, .95, 2.35), cream, bevel=.05, parent=bag, taper=.94)
    box((1.82, .8, .05), mat('#c9b9a2', rough=.8), loc=(0, 0, 1.165), parent=bag)
    for y in (-.4, .4): torus(.42, .035, navy, arc=.5, parent=bag, loc=(0, y, 1.12), rot=(PI / 2, 0, 0))
    # a smile on the front of the bag
    torus(.42, .05, orange, arc=.5, parent=bag, loc=(0, -.485, .1), rot=(-PI / 2, 0, 0))
    for x in (-.34, .34): ball(.075, orange, detail=14, parent=bag, loc=(x, -.48, .42))
    things = []
    def parcel(s, m, tape, home, ph):
        e = empty(); box(s, m, bevel=.05, parent=e); box((s[0] * .2, s[1] + .02, s[2] + .02), tape, bevel=.02, parent=e); things.append((e, home, ph))
    parcel((1.1, .9, .8), navy, orange, (-2.25, .3, .0), 0)
    parcel((.75, .75, .75), white, orange, (2.05, -.2, -.85), .3)
    parcel((.55, .55, .55), orange, white, (2.35, .3, .9), .6)
    parcel((.5, .5, .5), white, navy, (-1.7, .2, 1.35), .8)
    coin = empty(); cyl(.38, .09, mat('#ffc23d', metal=.9, rough=.2), .02, parent=coin, rot=(PI / 2, 0, 0)); torus(.29, .02, mat('#d98a10', metal=.9, rough=.3), parent=coin, loc=(0, -.05, 0), rot=(PI / 2, 0, 0))
    light((-5, -6, 7), (0, 0, 0), 900, 4, '#fff6ea'); light((6, -2, 2), (0, 0, 0), 350, 3, '#ffd0b0')
    def update(t):
        bag.location = (0, 0, .13 * wave(t)); bag.rotation_euler = (.04, .05 * wave(t, 1, .25), .35 + .30 * wave(t, 1, .1))
        for i, (e, h, ph) in enumerate(things):
            e.location = (h[0], h[1], h[2] + .2 * wave(t, 1, ph)); e.rotation_euler = (.35 + .15 * wave(t, 1, ph), .2, TAU * t * (1 if i % 2 else -1) * .5 * 2 + i)
        coin.location = (.95, -1.0, 1.55 + .15 * wave(t, 1, .5)); coin.rotation_euler = (0, 0, TAU * t)
    return update


def locker():
    world('#0b2b7a', '#02040b', (.62, .42), .6, '#4d7dff', .18)
    camera((0, -8.0, 6.4), (0, 0, 0), 48, (-.12, .08))
    p = empty()
    body, key, blue = mat('#0d0f16', metal=.5, rough=.3), mat('#171a24', metal=.3, rough=.38, coat=.4), '#3d8bff'
    box((3.3, 4.1, .34), body, bevel=.22, parent=p, segments=8)
    rim = mat(blue, emit=5)
    box((3.42, 4.22, .10), rim, bevel=.05, loc=(0, 0, -.05), parent=p)
    screen = mat('#0a1f4d', emit=1.2, emit_color='#1c57d6', rough=.15)
    box((2.7, .62, .06), screen, loc=(0, 1.53, .17), bevel=.03, parent=p)
    dots = [ball(.075, mat('#dff0ff', emit=0), detail=12, parent=p, loc=(-.45 + i * .3, 1.53, .23)) for i in range(4)]
    keys = {}
    for i, ch in enumerate('123456789*0#'):
        r, c = divmod(i, 3)
        k = empty((-.92 + c * .92, .72 - r * .76, .2), parent=p)
        m, legend = mat('#171a24', metal=.2, rough=.38, coat=.4, emit=0, emit_color=blue), mat('#cfe3ff', emit=2.2, emit_color='#7fb4ff')
        box((.76, .60, .2), m, bevel=.07, parent=k)
        text(ch, .34, legend, parent=k, loc=(0, 0, .105), extrude=.006)
        keys[ch] = (k, m, legend)
    light((-5, -3, 7), (0, 0, 0), 520, 3, '#dbe6ff'); light((5, 4, 2), (0, 0, 0), 900, 2, '#2f6bff')
    code = '2580'
    def update(t):
        p.rotation_euler = (.08 * wave(t, 1, .1), .10 * wave(t), -.30 + .16 * wave(t, 1, .3))
        p.location.z = .08 * wave(t, 1, .4)
        for ch, (k, m, l) in keys.items():
            d = max(smooth(pulse(t, .12 + .15 * code.index(ch), .075)), 0) if ch in code else 0
            k.location.z = .2 - .11 * d; glow(m, 2.6 * d); glow(l, 2.2 + 6 * d)
        ok = smooth((t - .70) / .05) * (1 - smooth((t - .93) / .05))
        for i, d in enumerate(dots):
            glow(d.data.materials[0], 7 if .12 + .15 * i < t < .95 else 0); d.scale = [1 if .12 + .15 * i < t < .95 else .45] * 3
        glow(screen, 1.2 + 5 * ok); glow(rim, 4 + 9 * ok)
    return update


DINO = """
...........########.
..........##.#######
..........##########
..........##########
..........#####.....
..........########..
#........#####......
#.......######......
##....##########....
###..#########.#....
##############......
##############......
.############.......
..##########........
...########.........
....######..........
""".strip().split('\n')


def dino():
    world('#ffcf6b', '#e0463a', (.62, .40), .75, '#ffd9a0', .55)
    camera((-3.6, -11, 3.2), (.25, 0, 1.5), 45, (-.11, .11))
    skin, dark, sand, green = mat('#2f3a55', rough=.5, coat=.3), mat('#1d2438', rough=.5), mat('#f0a04b', rough=.9), mat('#2f7d5b', rough=.6)
    d, u = empty(), .16
    for layer, y in ((skin, -u * 1.5), (skin, -u * .5), (skin, u * .5), (skin, u * 1.5)):
        for r, row in enumerate(DINO):
            for c, ch in enumerate(row):
                if ch == '#': box((u * .97,) * 3, layer, parent=d, loc=((c - 9) * u, y, (15 - r) * u + .50))
    legs = []
    for side, x in ((-1, -.42), (1, .05)):
        l = empty((x, side * u, .7), parent=d)
        for z in range(4): box((u * 1.6, u * .97, u * .97), dark, parent=l, loc=(0, 0, -z * u))
        box((u * 2.6, u * .97, u * .97), dark, parent=l, loc=(u * .6, 0, -4 * u)); legs.append(l)
    box((60, 14, .3), sand, loc=(0, 2, -.15))
    cacti = []
    for i in range(4):
        e = empty()
        for s, l in (((.34, .34, 1.35), (0, 0, .67)), ((.24, .24, .6), (.42, 0, .85)), ((.24, .24, .5), (-.42, 0, .62)), ((.4, .22, .22), (.25, 0, .62)), ((.4, .22, .22), (-.25, 0, .45))):
            box(s, green, bevel=.05, parent=e, loc=l)
        cacti.append(e)
    random.seed(2)
    rocks = [(box((.12, .12, .06), mat('#c9742f', rough=.9), bevel=.02), random.uniform(0, 7), random.choice((-1.6, -1.1, 1.2, 1.9, 2.8)), k) for k in range(3) for _ in range(8)]
    light((-6, -7, 9), (0, 0, 1), 1500, 3, '#fff0d8'); light((6, 5, 3), (0, 0, 1), 900, 3, '#ff7a4a')
    GAP = 7.0
    def update(t):
        t = (t + .2) % 1                         # start the loop with no cactus near the caption
        for i, e in enumerate(cacti):
            x = (i - 1) * GAP + 3.5 - GAP * t    # they sink away on the left, where the caption is
            e.location = (x, 0, -1.6 * smooth((-1.6 - x) / 1.3))
        for r, x, y, k in rocks: r.location = (x + (k - 1) * GAP - GAP * t, y, .03)
        a = (t - .5) / .27                       # airborne around the moment the cactus passes
        jump = max(0, 1 - a * a); d.location.z = 1.45 * jump; d.rotation_euler.y = -.16 * a if jump else 0
        for i, l in enumerate(legs): l.location.z = .7 + (0 if jump else .22 * max(0, wave(t, 6, i * .5)))
    return update


def elearning():
    world('#d8efff', '#5aaeea', (.6, .5), .85, '#eaf6ff', .8)
    camera((0, -10, 3.4), (0, 0, .1), 46, (-.12, .09))
    navy, gold, paper = mat('#13264d', rough=.5, coat=.2), mat('#ffb52e', rough=.4, metal=.3), mat('#fbfaf6', rough=.8)
    def book(size, m, z, rot):
        e = empty((0, 0, z), (0, 0, rot)); x, y, h = size
        for s in (-1, 1): box((x, y, .06), m, bevel=.02, parent=e, loc=(0, 0, s * (h / 2 - .03)))
        box((.07, y, h), m, bevel=.02, parent=e, loc=(-x / 2 + .035, 0, 0)); box((x - .16, y - .14, h - .12), paper, parent=e, loc=(.02, 0, 0))
        return e
    stack = [book((3.0, 2.1, .5), mat('#ff6b4a', rough=.5), -1.25, .15), book((2.7, 1.95, .42), mat('#ffffff', rough=.5), -.78, -.18), book((2.45, 1.8, .46), mat('#2b6fe0', rough=.5), -.33, .32)]
    cap = empty()
    lathe([(0, .02), (.80, .02), (.86, -.42), (.80, -.42), (.74, 0)], navy, parent=cap)
    box((2.15, 2.15, .09), navy, bevel=.025, parent=cap, loc=(0, 0, .06), rot=(0, 0, PI / 4))
    cyl(.09, .06, gold, parent=cap, loc=(0, 0, .13))
    box((1.24, .035, .03), gold, parent=cap, loc=(.62, 0, .125))
    tassel = empty((1.25, 0, .12), parent=cap); box((.035, .035, .55), gold, parent=tassel, loc=(0, 0, -.28)); cyl(.085, .34, gold, .02, parent=tassel, loc=(0, 0, -.70))
    orbs = [(ball(r, mat(c, rough=.25, coat=.6)), h, ph) for r, c, h, ph in ((.24, '#ffb52e', (-2.4, .4, .9), 0), (.34, '#ffffff', (2.5, .6, 1.2), .4), (.16, '#ff6b4a', (2.25, -.6, -.4), .7), (.13, '#2b6fe0', (-2.1, -.5, -.6), .2))]
    light((-5, -6, 8), (0, 0, 0), 900, 4); light((6, 0, 3), (0, 0, 0), 300, 3, '#bfe0ff')
    def update(t):
        for i, b in enumerate(stack): b.rotation_euler.z = (.15, -.18, .32)[i] + .10 * wave(t, 1, i * .2)
        cap.location = (0, 0, .92 + .16 * wave(t)); cap.rotation_euler = (.14 + .06 * wave(t, 1, .3), .08 * wave(t, 1, .1), -.5 + .55 * wave(t, 1, .15))
        tassel.rotation_euler = (.25 * wave(t, 2, .1), .22 * wave(t, 2, .3), 0)
        for o, h, ph in orbs: o.location = (h[0], h[1], h[2] + .22 * wave(t, 1, ph))
    return update


def rating():
    world('#7b2a8f', '#170625', (.6, .42), .8, '#d58cff', .35)
    camera((0, -10, 1.2), (0, 0, 0), 43, (-.12, .09))
    gold = mat('#ffb01c', metal=.25, rough=.22, coat=.8, emit=.12)
    pts = [((1 if i % 2 == 0 else .50) * math.sin(PI * i / 5), (1 if i % 2 == 0 else .50) * math.cos(PI * i / 5)) for i in range(10)]
    stars = []
    for i in range(5):
        e = empty(); s = (.62, .74, .92, .74, .62)[i]
        prism([(x * s, y * s) for x, y in pts], .30 * s, gold, bevel=.075 * s, parent=e, rot=(PI / 2, 0, 0)); stars.append(e)
    tiles = []
    for c, h, ph in (('#ff4f7b', (.25, 1.3, 1.6), 0), ('#35c8ff', (2.5, 1.4, 1.05), .3), ('#7dff9a', (-1.0, 1.0, -1.45), .55), ('#ff9a3d', (2.1, 1.1, -1.5), .8), ('#b18bff', (1.45, 1.8, 2.0), .2)):
        tiles.append((box((.82, .2, .82), mat(c, rough=.3, coat=.7, emit=.12), bevel=.17, segments=7), h, ph))
    light((-4, -7, 6), (0, 0, 0), 800, 4, '#fff2df'); light((6, -1, -2), (0, 0, 0), 520, 2, '#ff4fa8'); light((-6, 2, 0), (0, 0, 0), 520, 2, '#5b7dff')
    def update(t):
        for i, e in enumerate(stars):
            k = smooth(pulse(t, .15 + i * .12, .13)); x = (i - 2) * 1.16
            e.location = (x, -.25 * (2 - abs(i - 2)), -.10 * abs(i - 2) ** 1.5 + .42 * k); e.rotation_euler = (0, -.10 * (i - 2), TAU * smooth((t - .05 - i * .12) / .32) + .12 * wave(t))
            e.scale = [1 + .13 * k] * 3
        for b, h, ph in tiles: b.location = (h[0], h[1], h[2] + .14 * wave(t, 1, ph)); b.rotation_euler = (.2 * wave(t, 1, ph), .15 * wave(t, 1, ph + .2), .35 * wave(t, 1, ph + .1))
    return update


def motor():
    world('#4a2413', '#0a0605', (.62, .42), .7, '#ffc9a6', .55)
    camera((-5.0, -8.8, 3.4), (0, .2, 0), 42, (-.17, .10))
    steel, dark, copper, hot = mat('#d5d9e0', metal=.75, rough=.32), mat('#24252c', metal=.4, rough=.35), mat('#e07a3a', metal=1, rough=.24), mat('#ff7a2e', emit=6)
    fwd = (PI / 2, 0, 0)
    cyl(1.15, 2.5, dark, .06, rot=fwd, loc=(0, 1.3, 0))
    for i in range(9): torus(1.16, .035, steel, loc=(0, .35 + i * .24, 0), rot=fwd)
    cyl(1.22, .22, steel, .04, rot=fwd, loc=(0, .02, 0))
    for i in range(6): cyl(.075, .08, dark, .01, 6, rot=fwd, loc=(1.02 * math.cos(TAU * i / 6), -.12, 1.02 * math.sin(TAU * i / 6)))
    cyl(.5, .3, copper, .04, rot=fwd, loc=(0, -.2, 0))
    ticks = []
    for i in range(48):
        a = TAU * i / 48; m = mat('#ff9d5c', emit=.4)
        box((.045 if i % 4 else .07, .03, .16 if i % 4 else .28), m, loc=(1.78 * math.sin(a), -.45, 1.78 * math.cos(a)), rot=(0, a, 0)); ticks.append((m, a))
    rotor = empty((0, -.55, 0))
    cyl(.16, .9, steel, .02, rot=fwd, parent=rotor); cyl(.62, .16, steel, .03, rot=fwd, parent=rotor, loc=(0, -.1, 0))
    box((.16, .10, 1.45), copper, bevel=.04, parent=rotor, loc=(0, -.2, .72)); ball(.10, hot, parent=rotor, loc=(0, -.24, 1.38))
    light((-5, -6, 6), (0, 0, 0), 1700, 4, '#fff3ea'); light((6, 0, 2), (0, 0, 0), 900, 2, '#ff6a2a'); light((-3, 2, -5), (0, 0, 0), 300, 3, '#6a8cff')
    # Step response of a slightly under-damped loop: swing to the set-point, overshoot, settle, swing back
    def step(x): return 1 - math.exp(-7 * x) * (math.cos(17 * x) + .41 * math.sin(17 * x)) if x > 0 else 0
    def update(t):
        a = -.9 + 2.3 * (step(t * 2) if t < .5 else 1 - step(t * 2 - 1))
        target = 1.4 if t < .5 else -.9
        rotor.rotation_euler.y = a
        for m, b in ticks:
            d = abs((b - a + PI) % TAU - PI); g = abs((b - target + PI) % TAU - PI)
            glow(m, .35 + 7 * max(0, 1 - d / .35) + (6 if g < .07 else 0))
    return update


def washer():
    world('#ffffff', '#c3d3e2', (.6, .5), .9, '#ffffff', .85)
    camera((-3.0, -10, 2.0), (0, 0, 0), 45, (-.15, .08))
    m = empty()
    white, grey, chrome = mat('#fbfcfd', rough=.28, coat=.6), mat('#c9d2db', rough=.4), mat('#dfe5ea', metal=1, rough=.16)
    box((3.1, 2.4, 3.7), white, bevel=.16, parent=m, segments=8)
    box((2.8, .04, .5), grey, bevel=.015, parent=m, loc=(0, -1.2, 1.42))
    knob = empty((-1.0, -1.28, 1.42), parent=m); cyl(.19, .16, chrome, .03, rot=(PI / 2, 0, 0), parent=knob); box((.03, .02, .12), mat('#1d6fe8', emit=1), parent=knob, loc=(0, -.09, .09))
    box((1.0, .03, .30), mat('#0b1a33', rough=.15), bevel=.01, parent=m, loc=(.72, -1.23, 1.42))
    bars = [mat('#38b6ff', emit=0) for _ in range(6)]
    for i, b in enumerate(bars): box((.10, .02, .16), b, parent=m, loc=(.36 + i * .145, -1.25, 1.42))
    torus(1.12, .12, chrome, parent=m, loc=(0, -1.22, -.25), rot=(PI / 2, 0, 0)); torus(.95, .09, mat('#20262e', rough=.4), parent=m, loc=(0, -1.25, -.25), rot=(PI / 2, 0, 0))
    cyl(.95, .06, mat('#16222f', metal=.6, rough=.3), parent=m, loc=(0, -1.20, -.25), rot=(PI / 2, 0, 0))
    drum = empty((0, -1.26, -.25), parent=m)
    for i in range(3): e = empty(parent=drum, rot=(0, TAU * i / 3, 0)); box((.10, .06, .34), chrome, bevel=.02, parent=e, loc=(0, 0, .74))
    for i in range(20): e = empty(parent=drum, rot=(0, TAU * i / 20, 0)); ball(.028, mat('#54677a', metal=.8, rough=.3), detail=8, parent=e, loc=(0, 0, .58 if i % 2 else .46))
    cloth = [ball(r, mat(c, rough=.75), scale=(1.25, .35, .85), parent=m, detail=18) for r, c in ((.30, '#ff5d5d'), (.27, '#ffc53d'), (.30, '#1d6fe8'), (.22, '#ffffff'), (.24, '#22b8a0'))]
    glassy = [ball(r, mat('#bfe6ff', rough=.08, coat=1, emit=.15), detail=16) for r in (.17, .11, .22, .13, .09, .15)]
    light((-5, -7, 7), (0, 0, 0), 950, 4); light((6, -3, 2), (0, 0, 0), 260, 3, '#cfe6ff')
    box((40, 40, .1), mat('#e9eff5', rough=.35), loc=(0, 0, -1.92))
    def update(t):
        drum.rotation_euler.y = TAU * t; knob.rotation_euler.y = .8 * wave(t); m.rotation_euler.z = .10 + .012 * wave(t, 9)
        for i, c in enumerate(cloth):
            a = TAU * (t + i / 5); r = .42 + .12 * wave(t, 2, i * .3)
            c.location = (r * math.sin(a), -1.29 - .015 * i, -.25 + r * math.cos(a) - .06); c.rotation_euler = (0, a * 1 + i, 0)
        for i, b in enumerate(bars): glow(b, 5 if (t * 7) % 7 > i else .15)
        for i, b in enumerate(glassy):
            u = (t + i / 6) % 1; b.location = ((-2.35, 2.3, -2.7, 2.7, 2.05, -2.1)[i] + .15 * wave(u, 2), -.7, -1.7 + 3.9 * u); b.scale = [math.sin(PI * u) ** .5] * 3
    return update


def mips():
    world('#0d3a36', '#03090b', (.6, .4), .7, '#6fe0c8', .15)
    camera((-4.6, -7.4, 6.0), (0, 0, 0), 46, (-.09, .10))
    gold, pcb, black = mat('#ffc56b', metal=1, rough=.25), mat('#07211f', metal=.2, rough=.4, coat=.5), mat('#101216', metal=.3, rough=.42, coat=.25)
    box((22, 22, .2), pcb, loc=(0, 0, -.1))
    box((3.3, 3.3, .12), mat('#0d3b34', rough=.5), bevel=.03, loc=(0, 0, .08)); box((2.9, 2.9, .34), black, bevel=.07, loc=(0, 0, .30)); box((2.1, 2.1, .06), mat('#23262d', metal=.9, rough=.25), bevel=.02, loc=(0, 0, .48))
    label = mat('#c9fff2', emit=2.5, emit_color='#4dffd8')
    text('MIPS', .62, label, loc=(0, .10, .52), extrude=.008); text('32-BIT', .20, label, loc=(0, -.42, .52), extrude=.006)
    trace, runners = mat('#1c6b5c', metal=.6, rough=.35), []
    for side in range(4):
        q = empty(rot=(0, 0, side * PI / 2))
        for i in range(11):
            y = (i - 5) * .27; bend = 2.3 + .22 * abs(i - 5); slope = (i - 5) * .16; L = 6
            box((.34, .12, .10), gold, bevel=.02, parent=q, loc=(1.72, y, .09))
            pts = [(1.85, y), (bend, y), (bend + 1.1, y + slope * 4), (L + 2, y + slope * 4)]
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                box((math.hypot(x1 - x0, y1 - y0) + .03, .045, .02), trace, parent=q, loc=((x0 + x1) / 2, (y0 + y1) / 2, .01), rot=(0, 0, math.atan2(y1 - y0, x1 - x0)))
            random.seed(side * 20 + i)
            r = box((.42, .055, .03), mat('#ffffff', emit=9, emit_color='#3dffd0' if i % 3 else '#ffb84d'), parent=q); runners.append((r, pts, random.random(), 1 if random.random() > .4 else -1))
    for x, y in ((3.4, 3.2), (-3.5, 3.1), (3.6, -3.3), (-3.3, -3.4)): cyl(.3, .55, mat('#2b2f38', metal=.6, rough=.3), .05, loc=(x, y, .27)); cyl(.24, .02, steel_top, loc=(x, y, .555)) if (steel_top := mat('#c7ccd4', metal=1, rough=.3)) else None
    light((-4, -5, 7), (0, 0, 0), 620, 3, '#e4fff9'); light((7, 6, 6), (0, 0, 0), 420, 4, '#ffb25c')
    def update(t):
        glow(label, 2.5 + 1.8 * wave(t))
        for r, pts, ph, dr in runners:
            u = (t * dr + ph) % 1; segs = [math.dist(a, b) for a, b in zip(pts, pts[1:])]; d = u * sum(segs)
            for (a, b), s in zip(zip(pts, pts[1:]), segs):
                if d <= s: break
                d -= s
            k = min(1, d / s); r.location = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, .03); r.rotation_euler.z = math.atan2(b[1] - a[1], b[0] - a[0]); r.scale.x = min(1, u * 8, (1 - u) * 8) + .001
    return update


def air():
    """Pollution by month: towers rise in winter, sink in the monsoon, and dust hangs over them."""
    world('#a9602a', '#1a0d0a', (.62, .40), .78, '#ffcf9a', .4)
    camera((-6.4, -9.6, 6.0), (.35, 0, .55), 37, (-.165, .125))
    box((400, 400, .1), fade(mat('#1c110d', metal=.2, rough=.55), 4, 15), loc=(0, 0, -.05))
    season = [1, .86, .7, .62, .58, .4, .24, .2, .28, .6, .88, 1]   # January to December
    scale = ['#3fbf7f', '#b9cf45', '#ffc23d', '#ff8a2e', '#f0472e']
    random.seed(4)
    towers = []
    for row in range(5):
        for m, level in enumerate(season):
            h = max(.12, level * (.72 + .14 * row) + random.uniform(-.09, .09))
            e = empty(((m - 5.5) * .56, (row - 2) * .62, 0))
            c = scale[min(4, int(h * 4.1))]
            box((.42, .46, 1), mat(c, rough=.35, coat=.5, emit=.18), bevel=.045, parent=e, loc=(0, 0, .5))
            towers.append((e, h * 2.0, m, row))
    dust = [(ball(random.uniform(.018, .05), mat('#ffd9a6', emit=3.2), detail=8), random.uniform(-3.6, 3.9), random.uniform(-2.2, 2.0), random.uniform(.9, 2.6), random.random()) for _ in range(70)]
    light((-5, -6, 8), (0, 0, 0), 1000, 4, '#fff0dc'); light((7, 2, 3), (0, 0, 0), 900, 3, '#ff7a3a'); light((-6, 4, 5), (0, 0, 0), 160, 4, '#5f8dff')
    def update(t):
        for e, h, m, row in towers:
            e.scale = (1, 1, max(.1, h * (1 + .16 * wave(t, 1, -m / 12 + row * .06))))
        for b, x, y, z, ph in dust:
            b.location = (x + .35 * wave(t, 1, ph), y, z + .28 * wave(t, 1, ph + .3))
    return update


def falcon():
    """A booster comes down on its pad, settles, and lifts off again for the loop."""
    world('#2f5f9e', '#050912', (.62, .45), .78, '#9cc4ff', .28)
    camera((-3.2, -10.5, 2.6), (.1, 0, 1.55), 40, (-.15, .06))
    white, dark, steel = mat('#f4f6f8', rough=.35, coat=.5), mat('#14171d', rough=.45, metal=.3), mat('#8d97a5', metal=.9, rough=.3)
    r = empty()
    cyl(.34, 3.0, white, .02, parent=r, loc=(0, 0, 2.0)); cyl(.345, .5, dark, .01, parent=r, loc=(0, 0, 3.62)); cyl(.345, .28, dark, .01, parent=r, loc=(0, 0, .56))
    lathe([(.0, .42), (.2, .42), (.27, .2), (.24, .2), (.17, .4)], steel, parent=r)
    for i in range(4):
        a = empty(rot=(0, 0, PI / 4 + i * PI / 2), parent=r)
        box((.34, .05, .3), steel, bevel=.012, parent=a, loc=(.54, 0, 3.55))                                      # grid fins
        box((1.12, .10, .07), dark, bevel=.02, parent=a, loc=(.74, 0, .42), rot=(0, .62, 0)); cyl(.13, .05, dark, .012, parent=a, loc=(1.2, 0, .10))   # legs
    flame, core = mat('#ff8a2e', emit=9), mat('#fff3d6', emit=16)
    f = empty((0, 0, .2), parent=r)
    lathe([(0, -1.5), (.10, -1.05), (.2, -.45), (.19, 0), (0, 0)], flame, parent=f); lathe([(0, -.85), (.08, -.5), (.11, 0), (0, .01)], core, parent=f)
    cyl(2.5, .2, mat('#1b222e', metal=.3, rough=.5), .05, loc=(0, 0, -.1), steps=96)
    marks = [mat('#ffc56b', emit=2) for _ in range(3)]
    for m, R in zip(marks, (.75, 1.4, 2.1)): torus(R, .028, m, loc=(0, 0, .012))
    box((60, 60, .1), mat('#0a1220', metal=.5, rough=.22), loc=(0, 0, -.32))
    random.seed(9)
    stars = [ball(random.uniform(.012, .03), mat('#dfeaff', emit=5), detail=6, loc=(random.uniform(-9, 11), 9, random.uniform(1.5, 9))) for _ in range(60)]
    smoke = [(ball(.2, mat('#c8d2e0', rough=.95), detail=12), TAU * i / 14, random.uniform(.75, 1.2)) for i in range(14)]
    light((-5, -7, 7), (0, 0, 1.5), 900, 3, '#eaf2ff'); light((6, 1, 3), (0, 0, 1.5), 900, 2, '#4d8dff'); under = light((0, -1.1, .5), (0, 0, 0), 0, 1, '#ffa04d')
    def update(t):
        high = smooth(t / .42) if t < .42 else 1 - smooth((t - .58) / .42)   # 0 in the air, 1 on the pad
        z = .95 * (1 - high); burn = min(1, z / .22)
        r.location = (0, 0, z + .02); r.scale = (.84, .84, .84); r.rotation_euler = (0, .035 * wave(t, 1, .1) * (1 - high), .25)
        f.scale = (max(.001, burn), max(.001, burn), max(.001, burn * (.3 + .48 * z / .95) * (1 + .12 * wave(t, 12) + .08 * wave(t, 19, .3))))
        under.data.energy = 260 * burn
        for i, m in enumerate(marks): glow(m, 1.2 + 6 * high * max(0, wave(t, 3, -i * .16)) + 1.5 * burn)
        near = max(0, 1 - z / .9) * burn
        for b, a, k in smoke:
            d = 1.0 + 1.1 * near * k; b.location = (d * math.cos(a), d * math.sin(a), .12 * near); b.scale = [max(.001, near * k)] * 3
    return update


def nova():
    """A conversation: the bot is typing, the customer's words float in, a person stands by."""
    world('#e6fff6', '#58bfa6', (.6, .5), .85, '#f0fffa', .8)
    camera((0, -10, 1.6), (0, 0, .1), 45, (-.12, .08))
    navy, white, coral, mint = mat('#14264a', rough=.4, coat=.5), mat('#ffffff', rough=.4, coat=.3), mat('#ff6f52', rough=.4, coat=.4), mat('#1f9d83', rough=.4, coat=.4)
    def bubble(w, h, m, tail):
        e = empty(); c = .30
        pts = []
        for cx, cy, a0 in ((w / 2 - c, h / 2 - c, 0), (-w / 2 + c, h / 2 - c, 1), (-w / 2 + c, -h / 2 + c, 2), (w / 2 - c, -h / 2 + c, 3)):
            pts += [(cx + c * math.cos(PI / 2 * (a0 + k / 8)), cy + c * math.sin(PI / 2 * (a0 + k / 8))) for k in range(9)]
        prism(pts, .34, m, bevel=.07, parent=e, rot=(PI / 2, 0, 0))
        x = tail * (w / 2 - .55)
        prism([(x - .24, -h / 2 + .06), (x + .24, -h / 2 + .06), (x + tail * .34, -h / 2 - .42)][::1 if tail > 0 else -1], .30, m, bevel=.05, parent=e, rot=(PI / 2, 0, 0))
        return e
    bot = bubble(2.9, 1.5, navy, -1)
    dots = [ball(.17, mat('#7dffe0', emit=1.6), parent=bot, loc=(-.62 + i * .62, -.24, 0)) for i in range(3)]
    user = bubble(2.3, 1.15, white, 1)
    for w, y, m in ((1.55, .2, mint), (1.05, -.14, mat('#b9d9d0', rough=.6))): box((w, .06, .15), m, bevel=.028, parent=user, loc=(-(1.55 - w) / 2, -.2, y))
    agent = bubble(1.5, .95, coral, -1)
    ball(.14, white, parent=agent, loc=(0, -.2, .14)); lathe([(0, -.2), (.26, -.2), (.24, -.06), (.12, .02), (0, .03)], white, parent=agent, loc=(0, -.2, -.05))
    bits = [(box((s, .14, .17), m, bevel=.06), h, ph) for s, m, h, ph in ((.6, white, (-1.15, .7, -1.75), 0), (.4, coral, (2.95, .6, -.55), .3), (.5, navy, (.1, .9, -1.95), .55), (.34, mint, (-1.7, .5, .1), .8), (.44, mint, (3.0, .8, 1.7), .15))]
    light((-5, -7, 7), (0, 0, 0), 900, 4); light((6, -2, 2), (0, 0, 0), 320, 3, '#c8fff0')
    def update(t):
        bot.location = (-.15, 0, -.25 + .10 * wave(t)); bot.rotation_euler = (0, .03 * wave(t, 1, .2), .16 + .10 * wave(t, 1, .1))
        user.location = (1.45, .5, 1.45 + .12 * wave(t, 1, .35)); user.rotation_euler = (0, -.04 * wave(t, 1, .1), -.22 + .10 * wave(t, 1, .4))
        agent.location = (2.12, -.35, -.72 + .12 * wave(t, 1, .65)); agent.rotation_euler = (0, .05 * wave(t, 1, .5), -.12 + .12 * wave(t, 1, .7))
        for i, d in enumerate(dots):
            k = max(0, wave(t, 3, -i * .14)); d.location.z = .30 * k; glow(d.data.materials[0], .9 + 2.4 * k)
        for b, h, ph in bits: b.location = (h[0], h[1], h[2] + .2 * wave(t, 1, ph)); b.rotation_euler = (.2 * wave(t, 1, ph), .3 * wave(t, 1, ph + .2), .4 * wave(t, 1, ph + .4))
    return update


def jarvis():
    """The assistant's particle core, breathing with its voice."""
    world('#0b4660', '#02060b', (.62, .45), .68, '#5cc8ff', .16)
    camera((0, -10, 1.7), (0, 0, 0), 39, (-.14, .05))
    core, cyan, gold = mat('#bff3ff', emit=6, emit_color='#6fdcff'), '#4fd2ff', mat('#ffc56b', emit=5)
    heart = ball(.42, core)
    N, shell, spin = 420, [], empty()
    tint = [mat(cyan, emit=e) for e in (2.2, 4, 7)]
    for i in range(N):
        z = 1 - 2 * (i + .5) / N; a = i * PI * (3 - math.sqrt(5)); q = math.sqrt(1 - z * z)
        shell.append((ball(.021 + .012 * (i % 3), tint[i % 3], detail=6, parent=spin), (q * math.cos(a), q * math.sin(a), z)))
    rings = [torus(R, w, m) for R, w, m in ((1.72, .016, mat(cyan, emit=4)), (1.94, .026, mat('#1a6f93', emit=1.6)), (2.14, .014, gold))]
    beads = [ball(.065, gold, detail=12) for _ in range(3)]
    bars = []
    for i in range(33):
        m = mat(cyan, emit=3); bars.append((box((.055, .04, 1), m, bevel=.015, loc=((i - 16) * .115, -.6, -2.42)), m, abs(i - 16) / 16))
    light((-4, -6, 5), (0, 0, 0), 300, 3, '#dff6ff'); light((5, 2, 1), (0, 0, 0), 500, 2, '#2a8dff')
    def update(t):
        voice = .5 + .3 * wave(t, 3) + .2 * wave(t, 5, .2)
        heart.scale = [.9 + .28 * voice] * 3; glow(core, 4 + 5 * voice)
        spin.rotation_euler = (.25, .1 * wave(t), TAU * t * .5 * 2)
        for b, (x, y, z) in shell:
            R = 1.24 + .18 * voice * math.sin(5 * z + TAU * 2 * t) * math.cos(3 * math.atan2(y, x)); b.location = (x * R, y * R, z * R)
        for i, o in enumerate(rings): o.rotation_euler = (PI / 2 + (.5, -.35, .2)[i] + .15 * wave(t, 1, i * .3), (.35, .6, -.5)[i], 0)
        for i, b in enumerate(beads):
            o = rings[i]; o_m = o.rotation_euler.to_matrix(); a = TAU * (t * (1 if i % 2 else -1) + i / 3); R = (1.72, 1.94, 2.14)[i]
            b.location = o_m @ Vector((R * math.cos(a), R * math.sin(a), 0))
        for i, (o, m, d) in enumerate(bars):
            h = (1 - d ** 1.5) * (.12 + .5 * abs(wave(t, 4, i * .07) * wave(t, 3, i * .11))) + .04; o.scale = (1, 1, h); glow(m, 1.5 + 9 * h)
    return update


SCENES = [air, falcon, nova, jarvis, yolo, balancer, aegis, marketplace, locker, dino, elearning, rating, motor, washer, mips]

args = sys.argv[sys.argv.index('--') + 1:]
out, mode, names = os.path.abspath(args[0]), args[1], args[2:]
os.makedirs(out, exist_ok=True)
for build in SCENES:
    if names and build.__name__ not in names: continue
    reset()
    s = bpy.context.scene
    s.render.engine = 'BLENDER_EEVEE'
    s.render.resolution_x, s.render.resolution_y = (1152, 768) if mode == 'anim' else (768, 512)
    s.eevee.taa_render_samples = 32
    s.eevee.use_raytracing = True
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.render.image_settings.file_format = 'JPEG'
    s.render.image_settings.quality = 95
    update = build()
    for f in (range(FRAMES) if mode == 'anim' else (14, 40)):
        update(f / FRAMES)
        s.render.filepath = f'{out}/{build.__name__}_{f:03d}.jpg'
        bpy.ops.render.render(write_still=True)
    print('done', build.__name__, flush=True)
