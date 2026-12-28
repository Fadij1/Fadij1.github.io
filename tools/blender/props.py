"""Desk props for /lab -> public/lab/props.glb
   blender -b --factory-startup -P tools/blender/props.py -- public/lab/props.glb"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from common import *

reset()
random.seed(4)

# ---- Coffee -------------------------------------------------------------
coffee = empty(); coffee.name = 'coffee'
china = mat('#f4f3f0', rough=0.22, coat=0.6)
lathe([(0, .03), (.36, .03), (.40, .045), (.62, .07), (.86, .135), (.985, .175), (1.0, .165), (.99, .15), (.86, .10), (.60, .02), (.42, 0), (0, 0)], china, 64, parent=coffee)
lathe([(.30, .05), (.34, .06), (.44, .14), (.54, .32), (.585, .55), (.60, .66), (.588, .672), (.572, .66), (.555, .55), (.51, .34), (.4, .17), (.0, .14)], china, 64, parent=coffee)
torus(.17, .042, china, 48, 14, parent=coffee, loc=(.70, 0, .42), rot=(math.pi / 2, 0, 0)).scale = (1, 1.12, .8)
lathe([(0, .585), (.561, .585)], mat('#8a4515', rough=.35, coat=.5), 72, parent=coffee)
lathe([(.44, .5866), (.561, .5866)], mat('#5f2c0c', rough=.35, coat=.5), 72, parent=coffee)
def heart(s):
    pts = []
    for i in range(56):
        a = 2 * math.pi * i / 56
        pts.append((s * 16 * math.sin(a) ** 3 / 16, s * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 16))
    return pts
prism(heart(.33), .004, mat('#c98a4e', rough=.4), parent=coffee, loc=(-.02, .03, .588))
prism(heart(.29), .004, mat('#fbeedb', rough=.4), parent=coffee, loc=(-.02, .03, .590))
steel = mat('#d9dce2', metal=1, rough=.22)
spoon = empty(parent=coffee, loc=(-.30, -.60, .15), rot=(0, math.radians(2), math.radians(-32)))
ball(.13, steel, detail=14, scale=(1.35, .85, .16), parent=spoon, loc=(-.32, 0, .0))
soften(box((.62, .035, .016), steel, loc=(.12, 0, .015), parent=spoon), .006, 2)
ball(.035, steel, detail=10, scale=(1.5, .9, .3), parent=spoon, loc=(.43, 0, .015))

# ---- Succulent ----------------------------------------------------------
plant = empty(); plant.name = 'plant'
lathe([(0, 0), (.44, 0), (.47, .02), (.56, .70), (.575, .78), (.56, .80), (.50, .80), (.48, .70), (0, .68)], mat('#8f8c86', rough=.85), 72, parent=plant)
stones = [mat(c, rough=.9) for c in ('#d9d4ca', '#a9a49a', '#6d6961', '#efece6')]
for i in range(110):
    a, r = random.random() * 6.283, .47 * math.sqrt(random.random())
    s = random.uniform(.025, .05)
    ball(s, random.choice(stones), scale=(1, random.uniform(.7, 1), .7), detail=6, parent=plant, loc=(r * math.cos(a), r * math.sin(a), .70))
leaves = [mat(c, rough=.55) for c in ('#5f9fae', '#74b3c0', '#8ec7d1', '#acdbe0')]
def leaf(length, width, m, parent, rot, loc):
    n, k, v, f = 7, 6, [], []
    for i in range(n + 1):
        u = i / n
        w = width * math.sin(math.pi * min(1, u * .86 + .1)) ** .8 * (1 - u ** 6)
        for j in range(k):
            b = 2 * math.pi * j / k
            v.append((u * length, w * math.cos(b), w * .34 * math.sin(b) + .22 * length * u * u))
    for i in range(n):
        for j in range(k):
            f.append((i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k))
    add(mesh(v, f), m, parent, loc, rot)
def rosette(x, y, z, size, count):
    for i in range(count):
        t = i / count
        leaf(size * (1 - .72 * t), size * .25 * (1 - .45 * t), leaves[min(3, int(t * 4.2))], plant,
             (0, -math.radians(8 + 66 * t), i * 2.39996), (x, y, z + .10 * t))
rosette(0, .02, .76, .40, 34)
rosette(.30, -.22, .74, .20, 18)
rosette(-.32, -.16, .74, .19, 18)
rosette(-.10, .36, .74, .17, 16)

# ---- Pencil (lies along X) ----------------------------------------------
pencil = empty(); pencil.name = 'pencil'
spin = (0, math.pi / 2, 0)
cyl(.045, 1.9, mat('#17171b', rough=.35, coat=.4), .008, 6, parent=pencil, rot=spin, loc=(0, 0, .045))
lathe([(.043, 0), (.014, .17)], mat('#d8b48a', rough=.8), 24, parent=pencil, rot=spin, loc=(.95, 0, .045))
lathe([(.014, 0), (0, .055)], mat('#222226', rough=.5), 16, parent=pencil, rot=spin, loc=(1.12, 0, .045))
cyl(.048, .13, mat('#c9ccd2', metal=1, rough=.3), .006, 32, parent=pencil, rot=spin, loc=(-1.0, 0, .045))
cyl(.043, .09, mat('#ece8e1', rough=.8), .014, 32, parent=pencil, rot=spin, loc=(-1.10, 0, .045))

# Merge each prop into one mesh per material so the page draws few objects
for root in (coffee, plant, pencil):
    kids = [o for o in root.children_recursive if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in kids: o.select_set(True)
    bpy.context.view_layer.objects.active = kids[0]
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    name = root.name
    for e in [root] + [c for c in root.children_recursive]: bpy.data.objects.remove(e)
    j.name = name
out = os.path.abspath(sys.argv[sys.argv.index('--') + 1])
os.makedirs(os.path.dirname(out), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_texcoords=False)
