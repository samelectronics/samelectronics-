"""Every part in the same path-traced photo studio as the pallet and cartons (../palletfilm/blender).
1. node scripts/productshot/render-pose.mjs --match <regex> --w 300 --glb <dir>     the 3D models and their camera
2. python scripts/productshot/studio.py <dir> <out dir> <px> <samples> [id,id...]    PNG with a transparent ground and a real shadow
Same models, same camera, so every picture still lines up with the others."""
import bpy, sys, json, math, os, glob, time
from mathutils import Vector, Matrix
SRC, OUT, PX, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); IDS = sys.argv[5].split(',') if len(sys.argv) > 5 else sorted(os.path.basename(p)[:-4] for p in glob.glob(SRC + '/*.glb'))
os.makedirs(OUT, exist_ok=True)
Y2Z = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def area(sc, p, to, size, power, col=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col; o = bpy.data.objects.new('l', l); o.location = p; o.rotation_euler = (Vector(to) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); o.visible_camera = False
for ID in IDS:
    if os.path.exists(f'{OUT}/{ID}.png'): continue
    t0 = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='io_scene_gltf2'); sc = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f'{SRC}/{ID}.glb'); C = json.load(open(f'{SRC}/{ID}.json')); ar = '-ar' in ID
    for m in bpy.data.materials:                       # real plastics, glass and metal are never perfectly smooth, nor perfectly black
        if not m.use_nodes: continue
        b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        if m.name.startswith('ADDGLASS'):                # a clear pane: only its reflection is seen, whatever lies under it stays
            n, l = m.node_tree.nodes, m.node_tree.links; q = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); tr = n.new('ShaderNodeBsdfTransparent'); gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .04; fr = n.new('ShaderNodeFresnel'); fr.inputs['IOR'].default_value = 1.45; mx = n.new('ShaderNodeMixShader'); l.new(fr.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(gl.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], q.inputs['Surface']); continue
        b.inputs['Sheen Weight'].default_value = 0       # the file format turns a velvet sheen on by itself: a white haze over everything
        if 'Thin Film Thickness' in b.inputs:
            for q in list(b.inputs['Thin Film Thickness'].links): m.node_tree.links.remove(q)
            b.inputs['Thin Film Thickness'].default_value = 0      # no rainbow film: it turned sensor windows green
        r = b.inputs['Roughness']; bc = b.inputs['Base Color']
        rough = .5 if r.is_linked else r.default_value; n, l = m.node_tree.nodes, m.node_tree.links
        if not r.is_linked:
            r.default_value = max(.07, r.default_value)
            if rough < .42:                         # gloss: faint handling marks, so a reflection is never a flat stripe
                t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.7; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .66; g = n.new('ShaderNodeMapRange'); g.inputs['From Min'].default_value = .35; g.inputs['From Max'].default_value = .72; g.inputs['To Min'].default_value = r.default_value; g.inputs['To Max'].default_value = r.default_value + .07; c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], g.inputs['Value']); l.new(g.outputs[0], r)
        if rough >= .42 and not b.inputs['Normal'].is_linked:   # card, matte plastic, coverlay: a fine grain
            t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 95; t.inputs['Detail'].default_value = 4; u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .16; u.inputs['Distance'].default_value = .006; c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector']); l.new(t.outputs['Fac'], u.inputs['Height']); l.new(u.outputs['Normal'], b.inputs['Normal'])
        if not bc.is_linked: bc.default_value = tuple(max(.008, v) for v in bc.default_value[:3]) + (1,)
    cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(C['fov']); o = bpy.data.objects.new('c', cam); m = C['cam'] if 'cam' in C else C['m']; M = Matrix([m[i::4] for i in range(4)]); o.matrix_world = Y2Z @ M; sc.collection.objects.link(o); sc.camera = o
    if not os.environ.get('NOFLOOR'): bpy.ops.mesh.primitive_plane_add(size=60); f = bpy.context.object; f.is_shadow_catcher = True; f.visible_glossy = False; f.visible_diffuse = True
    s = -1 if ar else 1; at = (0, 0, 1.6)
    area(sc, (-5 * s, -6, 11), at, (8, 6), 900)                         # key: one big softbox over the left shoulder
    area(sc, (7.5 * s, -4, 3.2), at, (1.5, 8), 60, (1, .985, .96))             # a tall strip: the bright edge on every rounded side
    area(sc, (1.5 * s, 7, 6), at, (9, 3), 190)                                 # behind: rims the top edges
    area(sc, (-9 * s, -6, 3.4), at, (1.8, 8), 70)                             # a second strip on the shadow side of the lens: glass and gloss get one clean edge of light, never a haze over the print
    # what a flat glass face sees: a big card beside the camera, its slanted edge crossing the glass, brighter towards one side
    bpy.ops.mesh.primitive_plane_add(size=1); k = bpy.context.object; k.name = 'card'; k.scale = (9, 34, 1); k.location = (10.5 * s, -15, 6.5); k.rotation_euler = (Vector(at) - Vector(k.location)).to_track_quat('Z', 'Y').to_euler(); k.rotation_euler.rotate_axis('Z', math.radians(32 * s))
    k.visible_camera = k.visible_diffuse = k.visible_shadow = False; m = bpy.data.materials.new('card'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); g = n.nodes.new('ShaderNodeTexGradient'); c = n.nodes.new('ShaderNodeTexCoord'); r = n.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .46; r.inputs['To Max'].default_value = .1; q = n.nodes.new('ShaderNodeOutputMaterial')
    n.links.new(c.outputs['UV'], g.inputs['Vector']); n.links.new(g.outputs['Fac'], r.inputs['Value']); n.links.new(r.outputs['Result'], e.inputs['Strength']); n.links.new(e.outputs[0], q.inputs['Surface']); k.data.materials.append(m)
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.92, .95, 1, 1); bg.inputs[1].default_value = .24
    nt = sc.world.node_tree; lp = nt.nodes.new('ShaderNodeLightPath'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .26; mr.inputs['To Max'].default_value = .035; nt.links.new(lp.outputs['Is Glossy Ray'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], bg.inputs['Strength'])   # black glass mirrors a dark studio, not a grey sky
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 7; cy.transparent_max_bounces = 12; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .05; cy.sample_clamp_indirect = 6
    sc.render.resolution_x = PX; sc.render.resolution_y = round(PX / C['aspect']); sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = .5
    sc.render.filepath = f'{OUT}/{ID}.png'; bpy.ops.render.render(write_still=True); print('shot', ID, round(time.time() - t0, 1), flush=True)
