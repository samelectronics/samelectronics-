# The studio wall of the iPad film: a real circuit board in raised relief, path traced with the same renderer as the cartons.
# python wall.py <out.png> <g|w|y|long> <px wide> <samples>. One unit is 1/100 of the screen's width, y runs down, so the
# routes below are the same numbers the film uses for its moving sparks (components/home/film/engine.ts, ROUTES and LONG).
import bpy, sys, math, random
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT, KIND, PX, SPP = a[0], a[1], int(a[2]), int(a[3]); LONG = KIND == 'long'; TONE = 'g' if LONG else KIND
VW, VH = (300 if LONG else 100), 142
ROUTES = [
    [(-4, 70), (10, 70), (16, 76), (30, 76)], [(-4, 74), (8, 74), (14, 80), (26, 80)], [(-4, 104), (6, 104), (14, 112), (28, 112)],
    [(104, 58), (92, 58), (82, 68), (72, 68)], [(104, 62), (94, 62), (84, 72), (75, 72)], [(104, 96), (90, 96), (84, 102), (72, 102)],
    [(78, 146), (78, 134), (72, 128), (72, 118)], [(74, 146), (74, 136), (68, 130), (68, 121)],
    [(88, -4), (88, 4), (95, 11), (95, 40)], [(84, -4), (84, 6), (91.5, 13.5), (91.5, 30)], [(-4, 122), (1, 122), (5, 126), (5, 137)]]
LM = [(-6, 100)]
for i in range(3): LM += [(26 + i * 100, 100), (32 + i * 100, 94), (68 + i * 100, 94), (74 + i * 100, 100)]
LM += [(306, 100)]
LN = [[(-6 + i * 100 if i else -6, 104.5), (28 + i * 100, 104.5), (34 + i * 100, 98.5), (44 + i * 100, 98.5)] for i in range(3)]
LP = [[(56 + i * 100, 98.5), (66 + i * 100, 98.5), (72 + i * 100, 104.5), (92 + i * 100, 104.5)] for i in range(3)]
if LONG: ROUTES = [LM] + LN + LP
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
P = lambda x, y, z=0.: (x / 10, -y / 10, z)
def lin(h): return tuple(((c / 255) / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) for i in (1, 3, 5))) + (1,)
def mat(name, col, rough, metal=0., emit=0., grain=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emit
    if grain:  # a fine moulded skin, so the light has something real to catch
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 34; t.inputs['Detail'].default_value = 5; u = n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = grain; u.inputs['Distance'].default_value = .02
        c = n.nodes.new('ShaderNodeTexCoord'); n.links.new(c.outputs['Object'], t.inputs['Vector']); n.links.new(t.outputs['Fac'], u.inputs['Height']); n.links.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
wall, relief, acc, core = {
    'g': (mat('w', '#3B3C3F', .5, .25, 0, .25), mat('r', '#414246', .38, .45), mat('a', '#F7C032', .28, .35, .55), mat('c', '#1A1B1D', .4)),
    'w': (mat('w', '#EEF0F2', .5, 0, 0, .2), mat('r', '#F4F5F6', .35), mat('a', '#F7C032', .28, .2, .12), mat('c', '#3D3E3F', .4)),
    'y': (mat('w', '#F6B70F', .62, 0, 0, .2), mat('r', '#F9BC17', .45), mat('a', '#303235', .3, .3), mat('c', '#F7C032', .4))}[TONE]
def put(o, m): o.data.materials.append(m); sc.collection.objects.link(o); return o
def trace(pts, w, h, m):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for i, (x, y) in enumerate(pts): s.points[i].co = (*P(x, y), 1)
    c.bevel_depth = w / 20; c.bevel_resolution = 4; o = put(bpy.data.objects.new('t', c), m); o.scale.z = h; return o
def disc(x, y, r, z, m, bev=.02):
    bpy.ops.mesh.primitive_cylinder_add(radius=r / 10, depth=z * 2, vertices=48, location=P(x, y)); o = bpy.context.object; o.data.materials.append(m); b = o.modifiers.new('b', 'BEVEL'); b.width = min(bev, z * .8); b.segments = 3; bpy.ops.object.shade_smooth()
def pad(x, y, r, m, z): disc(x, y, r, z, m); disc(x, y, r * .46, z + .004, core if m is acc else wall, .004)
bpy.ops.mesh.primitive_plane_add(size=1, location=P(VW / 2, VH / 2)); o = bpy.context.object; o.scale = (VW / 10 + 6, VH / 10 + 6, 1); o.data.materials.append(wall)
# the raised pattern in the wall's own colour: routes on a grid that never cross each other or the yellow ones
G = 4; used = set(); rnd = random.Random(11)
def cells(pts):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0)))
        for k in range(n + 1): yield round((x0 + (x1 - x0) * k / n) / G), round((y0 + (y1 - y0) * k / n) / G)
for r in ROUTES:
    for (i, j) in cells(r): used.update({(i + p, j + q) for p in (-1, 0, 1) for q in (-1, 0, 1)})
DIR = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
for _ in range(1500 if LONG else 520):
    i, j, d = rnd.randrange(-1, VW // G + 2), rnd.randrange(-1, VH // G + 2), rnd.choice((0, 2, 4, 6))
    if (i, j) in used: continue
    p, own = [(i, j)], {(i, j)}
    for s in range(rnd.randrange(7, 20)):
        if rnd.random() < .24: d = (d + rnd.choice((1, -1))) % 8
        n = (p[-1][0] + DIR[d][0], p[-1][1] + DIR[d][1]); x = {(p[-1][0], n[1]), (n[0], p[-1][1])} if d % 2 else set()
        if n in used or n in own or x <= used and x or not (-2 <= n[0] <= VW // G + 3 and -2 <= n[1] <= VH // G + 3): break
        p.append(n); own.add(n)
    if len(p) < 4: continue
    used |= own; q = [(u * G, v * G) for u, v in p]; trace(q, .85, .28, relief); pad(*q[0], 1.05, relief, .032); pad(*q[-1], 1.05, relief, .032)
for r in ROUTES: trace(r, .82, .7, acc)
if LONG:
    for i in range(3): pad(50 + i * 100, 94, 2.1, acc, .085); pad(44 + i * 100, 98.5, 1.35, acc, .07); pad(56 + i * 100, 98.5, 1.35, acc, .07); pad(92 + i * 100, 104.5, 1.35, acc, .07)
else:
    for r in ROUTES: pad(*r[-1], 1.55, acc, .07)
def area(p, to, size, power):
    from mathutils import Vector
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
K, F = {'g': (1., 1.35), 'w': (.3, 1.12), 'y': (.36, 1.75)}[TONE]
# one long low light from the top corner: the relief is sharp there and melts away down the diagonal
for k in range(3 if LONG else 1): area((-2.5 + k * 10, 3.2, 2.6), (4 + k * 10, -6, 0), (5, 2.2), 620 * K)
area((VW / 20 + 3, -5, 11), (VW / 20, -7.5, 0), (VW / 10 + 4, 9), (260 if not LONG else 640) * F)
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = {'g': .16, 'w': .42, 'y': .4}[TONE]
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(VW, VH) / 10; o = bpy.data.objects.new('c', cam); o.location = P(VW / 2, VH / 2, 20); sc.collection.objects.link(o); sc.camera = o
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 5; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
sc.render.resolution_x = PX; sc.render.resolution_y = round(PX * VH / VW); sc.render.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = {'g': .42, 'w': .6, 'y': .5}[TONE]; sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
