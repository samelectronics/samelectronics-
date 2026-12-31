"""One achievement token, struck in metal and enamel, as a path-traced product photo (Blender as a Python module).
python struck.py <icons.json> <out dir> <samples> <id:tier> …      tiers: bronze silver gold platinum, and badge (a six-sided track badge)"""
import bpy, sys, json, math, random
from mathutils import Vector
IC = json.load(open(sys.argv[1])); OUT, SPP = sys.argv[2], int(sys.argv[3])
TINT = {'bronze': ((.62, .27, .12), .24), 'silver': ((.62, .65, .69), .2), 'gold': ((.93, .52, .035), .2), 'platinum': ((.86, .88, .92), .1), 'badge': ((.2, .205, .215), .3)}
BADGE = {'badge-train': 'graduate', 'badge-explore': 'explorer', 'badge-shop': 'order', 'badge-bench': 'visit-repair'}
def run(tid, tier):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; R = random.Random(3)
    def mat(col, metal, rough, coat=0., emit=0.):
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
        b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
        if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
        return m
    col, ro = TINT[tier]; yel = tier == 'gold'; metal = mat((.93, .5, .03), .25, .3, 1.) if yel else mat(col, 1, ro); bright = mat(tuple(min(1, c * 1.25 + .04) for c in col), 1, ro * .6); dark = mat((.03, .031, .034), .5, .34, 1.); enamel = mat((.022, .023, .026), .2, .32, 1.); led = mat((.93, .5, .03), 0, 1, 0, 1.); led.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1); led.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
    if yel: bright = mat((.98, .6, .07), .3, .2, 1.); dark = mat((.03, .031, .034), .6, .3, 1.)
    def lathe(prof, m, seg=192, tooth=None):          # profile (radius, height) spun round the axis
        vs, fs = [], []; n = len(prof)
        for i in range(seg):
            a = 2 * math.pi * i / seg + (math.pi / 6 if seg == 6 else 0)
            for (r, z, *t) in prof:
                rr = r - (tooth if t and tooth and i % 4 < 2 else 0); vs.append((rr * math.cos(a), rr * math.sin(a), z))
        for i in range(seg):
            for j in range(n - 1): a, b = i * n + j, ((i + 1) % seg) * n + j; fs.append((a, b, b + 1, a + 1))
        me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.materials.append(m); o = bpy.data.objects.new('l', me); sc.collection.objects.link(o)
        for f in me.polygons: f.use_smooth = True
        mo = o.modifiers.new('e', 'EDGE_SPLIT'); mo.split_angle = math.radians(32); return o
    P = []; hexa = tier == 'badge'
    if hexa:                                          # a six-sided plate: graphite steel, a step, the light line, a yellow emblem
        steel = mat((.55, .57, .6), 1, .22); P.append(lathe([(0, -.24), (1.62, -.24), (1.7, -.16), (1.7, .1), (1.6, .2), (1.48, .2), (1.42, .12), (1.4, .06)], steel, 6)); P.append(lathe([(1.42, .06), (0, .06)], enamel, 6)); P.append(lathe([(1.36, .06), (1.355, .1), (1.315, .1), (1.31, .06)], led, 6)); bright = mat((.98, .6, .07), .3, .2, 1.)
    else: P.append(lathe([(0, -.2), (1.5, -.2), (1.56, -.16, 1), (1.56, .12, 1), (1.5, .17), (1.47, .2), (1.36, .2), (1.32, .17), (1.3, .08)], metal, 288, .035))   # milled body and raised rim
    if not hexa: P.append(lathe([(1.31, .08), (0, .08)], enamel))                                                                          # graphite enamel
    P.append(lathe([(1.05, .08), (1.045, .135), (1.02, .155), (.975, .155), (.95, .135), (.945, .08)], steel if hexa else bright))                     # inner ring
    P.append(lathe([(.945, .1), (.8, .125), (0, .15)], metal if tier not in ('platinum', 'badge') else enamel))                                 # raised centre
    if tier == 'platinum': P.append(lathe([(1.45, .2), (1.44, .225), (1.40, .225), (1.39, .2)], led))
    def tube(pts, r, m, closed=False, z=0., flat=1.):
        cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.use_fill_caps = True; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
        for q, p in zip(s.points, pts): q.co = (p[0], p[1], 0, 1)
        s.use_cyclic_u = closed; cu.materials.append(m); o = bpy.data.objects.new('c', cu); sc.collection.objects.link(o); o.location.z = z; o.scale.z = flat; P.append(o)
        if not closed:
            for p in (pts[0], pts[-1]):
                bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(p[0], p[1], z), segments=16, ring_count=8); e = bpy.context.object; e.scale.z = flat; e.data.materials.append(m); P.append(e); [setattr(f, 'use_smooth', True) for f in e.data.polygons]
    k = .062; icon = BADGE.get(tid) or (tid if tid in IC else 'rank')
    for L in IC[icon]:
        pts = L['p'][:-1] if L['c'] and len(L['p']) > 2 else L['p']; pts = [(x * k, y * k) for x, y in pts]
        if len(pts) == 1 or (len(pts) == 2 and math.dist(*pts) < .02): pts = [pts[0], (pts[0][0] + .004, pts[0][1])]
        tube(pts, .058 if tier in ('platinum', 'gold', 'badge') else .082, bright if tier in ('platinum', 'badge') else dark, L['c'], .128 if tier in ('platinum', 'badge') else .118, 1.1 if tier in ('platinum', 'gold', 'badge') else .75)
        if tier not in ('platinum', 'badge'): tube(pts, .040, dark if yel else bright, L['c'], .165, 1.1)
    # circuit traces and pads struck in the enamel ring
    for i in range(0 if hexa else 12):
        a = i * math.pi / 6; u = lambda r, d: (r * math.cos(a + d), r * math.sin(a + d)); s = 1 if i % 2 else -1
        q = [u(1.06, 0), u(1.13, 0), u(1.17, .09 * s), u(1.17, .2 * s)]
        tube(q, .02, bright, z=.092); bpy.ops.mesh.primitive_cylinder_add(radius=.042, depth=.05, location=(*q[-1], .09), vertices=24); e = bpy.context.object; e.data.materials.append(bright); P.append(e)
        bpy.ops.mesh.primitive_cylinder_add(radius=.028, depth=.05, location=(*u(1.24, math.pi / 12), .088), vertices=20); e = bpy.context.object; e.data.materials.append(metal); P.append(e)
    root = bpy.data.objects.new('r', None); sc.collection.objects.link(root)
    for o in P: o.parent = root
    root.rotation_euler = (math.radians(-13), math.radians(17), 0)
    def area(loc, size, e, col=(1, 1, 1), sy=None):
        l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col
        if sy: l.shape = 'RECTANGLE'; l.size_y = sy
        o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-3.6, 3.8, 5), 2.6, 420); area((4.2, .5, 3.2), .7, 170, sy=5); area((-.5, -5, 2.4), 3.5, 90); area((0, 1.5, 7.5), .5, 90, sy=6)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .52, .55, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .38
    c = bpy.data.cameras.new('c'); c.lens = 85; co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); co.location = (0, 0, 8.6); sc.camera = co
    r = sc.render; r.engine = 'CYCLES'; r.film_transparent = True; r.resolution_x = r.resolution_y = 512; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'Standard'; r.threads_mode = 'FIXED'; r.threads = 2
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = f'{OUT}/{tid}.png'; bpy.ops.render.render(write_still=True)
for a in sys.argv[4:]: run(*a.split(':'))
