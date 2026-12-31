"""Small helpers shared by the Blender scripts that build the /lab assets."""
import bpy, math
from mathutils import Vector


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def rgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def mat(color, metal=0.0, rough=0.5, emit=0.0, glass=0.0, coat=0.0, emit_color=None):
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = rgb(color)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = glass
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Emission Color'].default_value = rgb(emit_color or color)
    b.inputs['Emission Strength'].default_value = emit
    m['bsdf'] = b.name
    return m


def glow(m, strength):
    m.node_tree.nodes[m['bsdf']].inputs['Emission Strength'].default_value = strength


def fade(m, near, far):
    """Dissolves a floor into the backdrop between two distances from the origin, so it has no horizon."""
    t = m.node_tree
    N, link = t.nodes.new, t.links.new
    out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL')
    geo, ln, ramp, clear, mix = (N(f'ShaderNode{k}') for k in ('NewGeometry', 'VectorMath', 'MapRange', 'BsdfTransparent', 'MixShader'))
    ln.operation, ramp.interpolation_type = 'LENGTH', 'SMOOTHSTEP'
    ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = near, far
    link(geo.outputs['Position'], ln.inputs[0]); link(ln.outputs['Value'], ramp.inputs['Value']); link(ramp.outputs['Result'], mix.inputs[0])
    link(t.nodes[m['bsdf']].outputs[0], mix.inputs[1]); link(clear.outputs[0], mix.inputs[2]); link(mix.outputs[0], out.inputs[0])
    m.surface_render_method = 'BLENDED'
    return m


def add(mesh, material=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    o = bpy.data.objects.new('o', mesh)
    bpy.context.scene.collection.objects.link(o)
    if material:
        mesh.materials.append(material)
    o.parent = parent
    o.location, o.rotation_euler = loc, rot
    for p in getattr(mesh, 'polygons', []):
        p.use_smooth = smooth
    return o


def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('e', None)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.parent = loc, rot, parent
    return o


def soften(o, width, segments=4):
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method = width, segments, 'ANGLE'
    o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o


def mesh(verts, faces):
    m = bpy.data.meshes.new('m')
    m.from_pydata(verts, [], faces)
    m.update()
    return m


def box(size, material, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0, parent=None, taper=1.0, segments=4):
    x, y, z = (s / 2 for s in size)
    v = [(-x * taper, -y * taper, -z), (x * taper, -y * taper, -z), (x * taper, y * taper, -z), (-x * taper, y * taper, -z),
         (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = add(mesh(v, f), material, parent, loc, rot, smooth=bevel > 0)
    return soften(o, bevel, segments) if bevel else o


def lathe(profile, material, steps=64, **kw):
    """Revolve [(radius, z), ...] around Z."""
    v, f, n = [], [], len(profile)
    for i in range(steps):
        a = 2 * math.pi * i / steps
        v += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(steps):
        for j in range(n - 1):
            a, b = i * n + j, ((i + 1) % steps) * n + j
            f.append((a, b, b + 1, a + 1))
    return add(mesh(v, f), material, **kw)


def cyl(r, h, material, bevel=0.0, steps=64, **kw):
    v, f = [], []
    for z in (-h / 2, h / 2):
        v += [(r * math.cos(2 * math.pi * i / steps), r * math.sin(2 * math.pi * i / steps), z) for i in range(steps)]
    f = [(i, (i + 1) % steps, (i + 1) % steps + steps, i + steps) for i in range(steps)]
    f += [tuple(reversed(range(steps))), tuple(range(steps, 2 * steps))]
    o = add(mesh(v, f), material, **kw)
    for p in list(o.data.polygons)[-2:]:
        p.use_smooth = False
    return soften(o, bevel or 0.004, 3)


def torus(R, r, material, steps=96, ring=20, arc=1.0, **kw):
    v, f = [], []
    n = steps if arc >= 1 else steps + 1
    for i in range(n):
        a = 2 * math.pi * arc * i / steps
        for j in range(ring):
            b = 2 * math.pi * j / ring
            d = R + r * math.cos(b)
            v.append((d * math.cos(a), d * math.sin(a), r * math.sin(b)))
    for i in range(steps):
        for j in range(ring):
            a, b = i * ring, ((i + 1) % n) * ring
            f.append((a + j, b + j, b + (j + 1) % ring, a + (j + 1) % ring))
    return add(mesh(v, f), material, **kw)


def ball(r, material, scale=(1, 1, 1), detail=24, **kw):
    n = detail
    o = lathe([(r * math.sin(math.pi * i / n), -r * math.cos(math.pi * i / n)) for i in range(n + 1)], material, steps=n * 3 // 2, **kw)
    o.scale = scale
    return o


def prism(points, depth, material, bevel=0.0, **kw):
    """Extrude a 2D outline (XY) along Z."""
    n = len(points)
    v = [(x, y, -depth / 2) for x, y in points] + [(x, y, depth / 2) for x, y in points]
    f = [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
    f += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    o = add(mesh(v, f), material, smooth=bevel > 0, **kw)
    return soften(o, bevel) if bevel else o


def text(body, size, material, font=None, extrude=0.02, bevel=0.0, **kw):
    c = bpy.data.curves.new('t', 'FONT')
    c.body, c.size, c.extrude, c.bevel_depth = body, size, extrude, bevel
    c.align_x, c.align_y = 'CENTER', 'CENTER'
    c.font = bpy.data.fonts.load(font or 'C:/Windows/Fonts/segoeuib.ttf', check_existing=True)
    return add(c, material, **kw)


def light(loc, target, energy, size, color='#ffffff', kind='AREA'):
    d = bpy.data.lights.new('l', kind)
    d.energy, d.color = energy, rgb(color)[:3]
    if kind == 'AREA':
        d.size = size
    o = bpy.data.objects.new('l', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(loc, target, lens=70, shift=(0, 0)):
    d = bpy.data.cameras.new('c')
    d.lens, d.shift_x, d.shift_y = lens, *shift
    o = bpy.data.objects.new('c', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    return o


def world(inner, outer, center=(0.5, 0.5), radius=0.8, ambient='#ffffff', strength=0.3):
    """Backdrop: a radial gradient in screen space for the camera, flat ambient light for everything else."""
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    t.nodes.clear()
    N, link = t.nodes.new, t.links.new
    tc, sub, ln, ramp = N('ShaderNodeTexCoord'), N('ShaderNodeVectorMath'), N('ShaderNodeVectorMath'), N('ShaderNodeValToRGB')
    sub.operation, ln.operation = 'SUBTRACT', 'LENGTH'
    sub.inputs[1].default_value = (*center, 0)
    ramp.color_ramp.interpolation = 'EASE'
    e = ramp.color_ramp.elements
    e[0].color, e[1].color, e[1].position = rgb(inner), rgb(outer), radius
    a, b, mix, lp, out = N('ShaderNodeBackground'), N('ShaderNodeBackground'), N('ShaderNodeMixShader'), N('ShaderNodeLightPath'), N('ShaderNodeOutputWorld')
    a.inputs[0].default_value, a.inputs[1].default_value = rgb(ambient), strength
    link(tc.outputs['Window'], sub.inputs[0]); link(sub.outputs[0], ln.inputs[0])
    link(ln.outputs['Value'], ramp.inputs[0]); link(ramp.outputs[0], b.inputs[0])
    link(lp.outputs['Is Camera Ray'], mix.inputs[0]); link(a.outputs[0], mix.inputs[1]); link(b.outputs[0], mix.inputs[2])
    link(mix.outputs[0], out.inputs[0])
