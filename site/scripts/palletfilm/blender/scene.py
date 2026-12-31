"""The shipping pallet as a path-traced product photo (Blender as a Python module: pip install bpy).
python scene.py <textures dir> <out.png> <layer: full|pallet|carton|single|bare|hero|n1..n17> <width> <samples>
Same sizes and same isometric camera as ../scene.html, so src/content/palletCells.ts still fits; `hero` is a camera shot, n<k> is
the pallet with the first k cartons on it, each casting its real shadow."""
import bpy, sys, math, random
from mathutils import Vector
T, OUT, LAYER, W, SPP = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
R = random.Random(5); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
V = lambda x, y, z: Vector((x, -z, y))                       # the web scene is y-up
def mat(name, img=None, col=(.8, .8, .8, 1), rough=.8, bump=0., spec=.3, coat=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .18; b.inputs['Base Color'].default_value = col
    if img:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{T}/{img}.png', check_existing=True); t.interpolation = 'Cubic'; hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = R.uniform(.93, 1.06); l.new(t.outputs[0], hs.inputs['Color']); l.new(hs.outputs[0], b.inputs['Base Color'])
        if bump: bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .002; l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
def box(c, s, mats, bevel=.004, rot=0., bulge=0., along=0):
    """six faces, each with its own print; mats = [+x, -x, top, bottom, front(+z), back]"""
    x, y, z = [v / 2 for v in s]; vs = [(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z), (-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z)]
    fs = [(1, 5, 6, 2), (4, 0, 3, 7), (3, 2, 6, 7), (4, 5, 1, 0), (0, 1, 2, 3), (5, 4, 7, 6)]; me = bpy.data.meshes.new('b'); me.from_pydata([V(*p) for p in vs], [], fs); o = bpy.data.objects.new('b', me); sc.collection.objects.link(o); uv = me.uv_layers.new()
    for f in me.polygons:
        f.material_index = f.index if len(mats) == 6 else 0; q = [(0, 0), (1, 0), (1, 1), (0, 1)]
        for k, li in enumerate(f.loop_indices):
            u, v = q[k]
            if along: a, b_ = {2: (v, u), 3: (v, u), 0: (u, v), 1: (u, v), 4: (u, v), 5: (u, v)}[f.index] if along == 2 else (u, v); u, v = a, b_
            uv.data[li].uv = (u, v)
    for m in mats: me.materials.append(m)
    if bulge:
        s1 = o.modifiers.new('s', 'SUBSURF'); s1.subdivision_type = 'SIMPLE'; s1.levels = s1.render_levels = 4
        tx = bpy.data.textures.new('c', 'CLOUDS'); tx.noise_scale = .22; d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx; d.strength = bulge; d.texture_coords = 'GLOBAL'
    b = o.modifiers.new('v', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'; b.harden_normals = False
    for f in me.polygons: f.use_smooth = True
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True
    o.location = V(*c); o.rotation_euler = (0, 0, rot); return o
PW, PD, PH, CW, CD, CH = 1.8, .86, .16, .58, .4, .36
wood = [mat(f'w{k}', f'wood{k}', rough=.78, bump=.5) for k in range(5)]; iron = mat('nail', col=(.16, .16, .17, 1), rough=.45, spec=.6)
def nail(x, y, z):
    bpy.ops.mesh.primitive_cylinder_add(radius=.0058, depth=.0016, location=V(x, y, z), vertices=20); bpy.context.object.data.materials.append(iron)
def pallet():
    for z in (-.36, 0, .36): box((0, .011, z), (PW, .022, .13), [R.choice(wood)], .002)
    for x in (-.8, 0, .8):
        for z in (-.36, 0, .36): box((x, .0645, z), (.14, .085, .12), [R.choice(wood)], .003, R.uniform(-.02, .02))
    for z in (-.36, 0, .36): box((0, .118, z), (PW, .022, .13), [R.choice(wood)], .002)
    for i in range(7):
        x = -PW / 2 + .11 + i * ((PW - .22) / 6); box((x, .14, 0), (.2 + R.uniform(-.01, .012), .022, PD + R.uniform(-.008, .008)), [R.choice(wood)], .002, R.uniform(-.004, .004), along=2)
        for z in (-.385, -.335, .335, .385): nail(x + R.uniform(-.05, .05), .1515, z)
tape = mat('tape', 'tape', rough=.62, spec=.22); seam = mat('seam', col=(.05, .035, .02, 1), rough=1)
FRONT = 'plain' if LAYER == 'bare' else 'long'      # bare: no shipping label yet
def carton(x, y, z, rot=0.):
    k = [mat('s', 'short', rough=.86, bump=.25), mat('s', 'short', rough=.86, bump=.25), mat('t', 'top', rough=.88, bump=.25), mat('t', 'top', rough=.88), mat('l', FRONT, rough=.86, bump=.25), mat('l', FRONT, rough=.86, bump=.25)]
    o = [box((x, y, z), (CW - .006, CH - .003, CD - .006), k, .0055, rot, .0035)]
    def tp(c, s, turn=0):   # tape lies on the top seam and folds over both short sides
        me = bpy.data.meshes.new('t'); a = s[0] / 2; b = s[1] / 2; P = {'top': [(-a, .0, b), (a, .0, b), (a, .0, -b), (-a, .0, -b)], 'r': [(0, -a, b), (0, -a, -b), (0, a, -b), (0, a, b)]}[turn]
        me.from_pydata([V(*p) for p in P], [], [(0, 1, 2, 3)]); q = me.uv_layers.new(); UV = [(0, 0), (1, 0), (1, 1), (0, 1)] if turn == 'top' else [(0, 0), (0, 1), (.12, 1), (.12, 0)]
        for i in range(4): q.data[i].uv = UV[i]
        me.materials.append(tape); t = bpy.data.objects.new('t', me); sc.collection.objects.link(t); t.parent = o[0]; t.location = V(*c)
    tp((0, CH / 2 + .0006, 0), (CW - .012, .07), 'top'); tp((CW / 2 - .0012, CH / 2 - .036, 0), (.066, .07), 'r'); return o[0]
cell = lambda c, r, l: (-PW / 2 + .31 + c * .59, PH + CH / 2 + l * (CH + .004), -.21 + r * .42)
def strap(x):          # black packing straps round the load
    m = bpy.data.materials.get('strap') or mat('strap', col=(.022, .023, .025, 1), rough=.38, spec=.5); h = 3 * (CH + .004)
    box((x, PH + h + .0012, 0), (.017, .0016, .83), [m], .0004); box((x, PH + h / 2 - .02, .4155), (.017, h + .045, .0016), [m], .0004); box((x, PH + h / 2 - .02, -.4155), (.017, h + .045, .0016), [m], .0004)
    box((x, PH + h * .62, .418), (.024, .03, .004), [iron], .001)
LOAD = int(LAYER[1:]) if LAYER[1:].isdigit() else 18; STACK = LAYER in ('full', 'hero') or LOAD < 18
if LAYER == 'pallet' or STACK: pallet()
if STACK:
    k = 0
    for l in range(3):
        for r in range(2):
            for c in range(3):
                k += 1; p = cell(c, r, l)
                if k <= LOAD: carton(p[0] + R.uniform(-.002, .002), p[1], p[2] + R.uniform(-.003, .002), R.uniform(-.006, .006))
    for x in (-.295, .295) if LOAD == 18 else (): strap(x)
if LAYER == 'carton': carton(*cell(0, 0, 0))
if LAYER in ('single', 'bare'): carton(0, CH / 2, 0, .2)
def area(p, to, size, power, col=(1, 1, 1)):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = power; d.size = size; d.color = col; o = bpy.data.objects.new('a', d); o.location = V(*p); o.rotation_euler = (V(*to) - V(*p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((-2.6, 4.2, 3.0), (0, .5, 0), 1.5, 250, (1, .965, .92)); area((4.4, 2.4, 1.2), (0, .6, 0), 2.6, 60, (.93, .96, 1)); area((-.5, 3.2, -3.4), (0, .9, 0), 2.4, 130)
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.85, .88, .92, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .28
if LAYER != 'carton':
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); floor = bpy.context.object; floor.is_shadow_catcher = True
else: floor = None
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
if LAYER == 'hero': pos, look, asp = (2.45, 2.15, 4.05), (.0, .55, 0), .92; cd.lens = 62; cd.dof.use_dof = True; cd.dof.focus_distance = 4.55; cd.dof.aperture_fstop = 5.6
else: pos, look, asp = (5.2, 4.4, 6.4), ((0, .2, 0) if LAYER in ('single', 'bare') else (.12, .55, 0)), .84; cd.type = 'ORTHO'; cd.ortho_scale = 2 / .84
cam.location = V(*pos); cam.rotation_euler = (V(*look) - V(*pos)).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 6; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02
sc.render.resolution_x = W; sc.render.resolution_y = round(W * asp); sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
if floor:   # the shadow on its own first, then the object with a clean edge
    cy.samples = max(24, SPP // 3); sc.render.filepath = OUT[:-4] + '-sh.png'; bpy.ops.render.render(write_still=True); floor.hide_render = True; cy.samples = SPP
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True)
