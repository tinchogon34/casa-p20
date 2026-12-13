"""Escena fotorrealista de la casa P20 para Blender 4.5 + Cycles (GPU OptiX).

Uso:
  blender -b -P escena.py -- [a|b] [vistas separadas por coma | all] [muestras] [porcentaje_resolucion]
Ej:  blender -b -P escena.py -- b frente,jardin 64 50
Lee casa_<p>.glb y trees_<p>.json (exportar.py); guarda escena_<p>.blend y renders en ./out_<p>/<vista>.png
Las vistas, luces y zonas sin pasto de cada propuesta están en propuestas.py.
"""
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from propuestas import P as PROP, propuesta, rutas

TEX = os.path.join(HERE, 'tex')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
K, argv = propuesta(argv)
CFG, RU = PROP[K], rutas(K)
OUT = RU['out']
os.makedirs(OUT, exist_ok=True)
VISTAS = argv[0] if argv else 'all'
SAMPLES = int(argv[1]) if len(argv) > 1 else 256
PCT = int(argv[2]) if len(argv) > 2 else 100
random.seed(4)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------- GPU ----------------
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'CUDA'):
    try:
        prefs.compute_device_type = kind
        prefs.get_devices()
        devs = [d for d in prefs.devices if d.type == kind]
        if devs:
            for d in prefs.devices:
                d.use = d.type == kind
            break
    except TypeError:
        pass
sc.render.engine = 'CYCLES'
sc.cycles.device = 'GPU'
sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True
sc.cycles.denoiser = 'OPTIX'
sc.cycles.max_bounces = 8
sc.cycles.diffuse_bounces = 4
sc.cycles.glossy_bounces = 4
sc.cycles.transmission_bounces = 8
sc.cycles.transparent_max_bounces = 16
sc.cycles.caustics_reflective = False
sc.cycles.caustics_refractive = False
sc.cycles.blur_glossy = 1.0
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = PCT
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.file_format = 'PNG'

# ---------------- importar geometría ----------------
bpy.ops.import_scene.gltf(filepath=RU['glb'])
meshes = [o for o in sc.objects if o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.make_single_user(object=True, obdata=True)
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
for o in sc.objects:
    if o.type == 'EMPTY':
        bpy.data.objects.remove(o)


def base(n):
    return n.split('.')[0]


# ---------------- materiales ----------------
def img(name, cs='sRGB'):
    i = bpy.data.images.load(os.path.join(TEX, name + '.jpg'), check_existing=True)
    i.colorspace_settings.name = cs
    return i


def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    return m, nt, out


def coords(nt, tile, rot=0.0):
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / tile, 1 / tile, 1 / tile)
    mp.inputs['Rotation'].default_value = (0, 0, rot)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    return mp.outputs['Vector']


def boxtex(nt, vec, image):
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = image
    t.projection = 'BOX'
    t.projection_blend = 0.3
    nt.links.new(vec, t.inputs['Vector'])
    return t


def pbr(name, tex=None, tile=1.0, tint=None, lum=None, rough=None, rough_mul=1.0, nstr=0.6,
        metal=0.0, val=1.0, sat=1.0, coat=0.0, rot=0.0):
    m, nt, out = new_mat(name)
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Metallic'].default_value = metal
    if coat:
        p.inputs['Coat Weight'].default_value = coat
    nt.links.new(p.outputs[0], out.inputs['Surface'])
    if tex:
        v = coords(nt, tile, rot)
        d = boxtex(nt, v, img(tex + '_diff'))
        col = d.outputs['Color']
        if lum:  # textura solo como variación de luminancia sobre un color
            bw = nt.nodes.new('ShaderNodeRGBToBW')
            nt.links.new(col, bw.inputs[0])
            mr = nt.nodes.new('ShaderNodeMapRange')
            mr.inputs['To Min'].default_value = lum
            mr.inputs['To Max'].default_value = 1.0
            nt.links.new(bw.outputs[0], mr.inputs['Value'])
            mx = nt.nodes.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            mx.blend_type = 'MULTIPLY'
            mx.inputs['Factor'].default_value = 1.0
            mx.inputs['A'].default_value = tint
            nt.links.new(mr.outputs[0], mx.inputs['B'])
            col = mx.outputs['Result']
        else:
            hs = nt.nodes.new('ShaderNodeHueSaturation')
            hs.inputs['Value'].default_value = val
            hs.inputs['Saturation'].default_value = sat
            nt.links.new(col, hs.inputs['Color'])
            col = hs.outputs['Color']
            if tint:
                mx = nt.nodes.new('ShaderNodeMix')
                mx.data_type = 'RGBA'
                mx.blend_type = 'MULTIPLY'
                mx.inputs['Factor'].default_value = 1.0
                mx.inputs['B'].default_value = tint
                nt.links.new(col, mx.inputs['A'])
                col = mx.outputs['Result']
        nt.links.new(col, p.inputs['Base Color'])
        if rough is None and os.path.exists(os.path.join(TEX, tex + '_rough.jpg')):
            r = boxtex(nt, v, img(tex + '_rough', 'Non-Color'))
            mt = nt.nodes.new('ShaderNodeMath')
            mt.operation = 'MULTIPLY'
            mt.inputs[1].default_value = rough_mul
            nt.links.new(r.outputs['Color'], mt.inputs[0])
            nt.links.new(mt.outputs[0], p.inputs['Roughness'])
        else:
            p.inputs['Roughness'].default_value = rough if rough is not None else 0.8
        if nstr and os.path.exists(os.path.join(TEX, tex + '_nor.jpg')):
            n = boxtex(nt, v, img(tex + '_nor', 'Non-Color'))
            nm = nt.nodes.new('ShaderNodeNormalMap')
            nm.inputs['Strength'].default_value = nstr
            nt.links.new(n.outputs['Color'], nm.inputs['Color'])
            nt.links.new(nm.outputs[0], p.inputs['Normal'])
    else:
        p.inputs['Base Color'].default_value = tint
        p.inputs['Roughness'].default_value = rough if rough is not None else 0.6
    return m


def glass(name, color=(0.92, 0.96, 0.96, 1), rough=0.0, ior=1.45):
    m, nt, out = new_mat(name)
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = color
    p.inputs['Roughness'].default_value = rough
    p.inputs['IOR'].default_value = ior
    p.inputs['Transmission Weight'].default_value = 1.0
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    tr.inputs[0].default_value = color
    lp = nt.nodes.new('ShaderNodeLightPath')
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0])
    nt.links.new(p.outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    return m


def water():
    m, nt, out = new_mat('agua')
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = (0.5, 0.8, 0.95, 1)
    p.inputs['Roughness'].default_value = 0.02
    p.inputs['IOR'].default_value = 1.33
    p.inputs['Transmission Weight'].default_value = 1.0
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 3.0
    nz.inputs['Detail'].default_value = 6
    bp = nt.nodes.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value = 0.08
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs[0], p.inputs['Normal'])
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    tr.inputs[0].default_value = (0.6, 0.85, 0.95, 1)
    lp = nt.nodes.new('ShaderNodeLightPath')
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0])
    nt.links.new(p.outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    return m


def foliage(name, c1, c2, translucent=0.35):
    m, nt, out = new_mat(name)
    oi = nt.nodes.new('ShaderNodeObjectInfo')
    pi = nt.nodes.new('ShaderNodeParticleInfo')
    mth = nt.nodes.new('ShaderNodeMath')
    mth.operation = 'FRACT'
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = 0.6180339
    nt.links.new(pi.outputs['Index'], mul.inputs[0])
    nt.links.new(mul.outputs[0], mth.inputs[0])
    ad = nt.nodes.new('ShaderNodeMath')
    ad.operation = 'ADD'
    nt.links.new(mth.outputs[0], ad.inputs[0])
    nt.links.new(oi.outputs['Random'], ad.inputs[1])
    fr = nt.nodes.new('ShaderNodeMath')
    fr.operation = 'FRACT'
    nt.links.new(ad.outputs[0], fr.inputs[0])
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = c1
    cr.color_ramp.elements[1].color = c2
    nt.links.new(fr.outputs[0], cr.inputs[0])
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Roughness'].default_value = 0.55
    nt.links.new(cr.outputs[0], p.inputs['Base Color'])
    t = nt.nodes.new('ShaderNodeBsdfTranslucent')
    nt.links.new(cr.outputs[0], t.inputs['Color'])
    mx = nt.nodes.new('ShaderNodeMixShader')
    mx.inputs[0].default_value = translucent
    nt.links.new(p.outputs[0], mx.inputs[1])
    nt.links.new(t.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    return m


def hair_grass():
    m, nt, out = new_mat('pasto_hebras')
    hi = nt.nodes.new('ShaderNodeHairInfo')
    cr = nt.nodes.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (0.05, 0.13, 0.025, 1)
    cr.color_ramp.elements[1].color = (0.16, 0.28, 0.05, 1)
    cr.color_ramp.elements.new(0.85).color = (0.26, 0.30, 0.09, 1)
    nt.links.new(hi.outputs['Random'], cr.inputs[0])
    grad = nt.nodes.new('ShaderNodeMix')
    grad.data_type = 'RGBA'
    grad.blend_type = 'MULTIPLY'
    nt.links.new(hi.outputs['Intercept'], grad.inputs['Factor'])
    grad.inputs['B'].default_value = (1.3, 1.3, 1.1, 1)
    nt.links.new(cr.outputs[0], grad.inputs['A'])
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Roughness'].default_value = 0.5
    nt.links.new(grad.outputs['Result'], p.inputs['Base Color'])
    t = nt.nodes.new('ShaderNodeBsdfTranslucent')
    nt.links.new(cr.outputs[0], t.inputs['Color'])
    mx = nt.nodes.new('ShaderNodeMixShader')
    mx.inputs[0].default_value = 0.25
    nt.links.new(p.outputs[0], mx.inputs[1])
    nt.links.new(t.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    return m


C = lambda h, a=1.0: tuple([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [a])
MATS = {
    'rev': pbr('revoque', 'painted_plaster_wall', 2.0, tint=C('#f1ede5'), lum=0.86, rough_mul=1.0, nstr=0.35),
    'int': pbr('pintura_int', 'painted_plaster_wall', 2.0, tint=C('#f5f3ee'), lum=0.92, nstr=0.15),
    'slat': pbr('listones', 'oak_veneer_01', 1.2, tint=C('#efd7bb'), val=1.05, sat=0.85, nstr=0.3, rot=math.pi / 2),
    'piedra': pbr('piedra', 'rustic_stone_wall_02', 1.6, val=1.0, sat=1.05, nstr=1.2),
    'anth': pbr('antracita', 'painted_plaster_wall', 2.0, tint=C('#2a2c2f'), lum=0.8, rough=0.85, nstr=0.3),
    'aber': pbr('aluminio_negro', None, tint=C('#1c1c1c'), rough=0.35, metal=0.6),
    'door': pbr('madera_puerta', 'oak_veneer_01', 1.0, tint=C('#f0d2b0'), nstr=0.2, rot=math.pi / 2),
    'extDoor': pbr('madera_oscura', 'oak_veneer_01', 1.0, val=0.45, nstr=0.2, rot=math.pi / 2),
    'glass': glass('vidrio'),
    'rail': glass('vidrio_baranda', (0.95, 0.98, 0.98, 1)),
    'pisoExt': pbr('piso_galeria', 'concrete_tiles', 1.6, val=1.1, sat=0.6, nstr=0.6),
    'pisoInt': pbr('porcelanato', 'large_floor_tiles_02', 1.8, tint=C('#efe9df'), lum=0.75, rough=0.18, nstr=0.4),
    'deck': pbr('deck', 'wood_floor_deck', 1.4, val=0.9, nstr=0.5),
    'perg': pbr('pergola', 'oak_veneer_01', 1.5, val=0.55, sat=1.1, nstr=0.3, rot=math.pi / 2),
    'metal': pbr('metal_negro', None, tint=C('#1e1e1e'), rough=0.45, metal=0.7),
    'roofTop': pbr('membrana', 'concrete', 3.0, val=1.0, nstr=0.5),
    'asph': pbr('asfalto', 'asphalt_02', 3.0, nstr=0.6),
    'walk': pbr('vereda', 'brushed_concrete', 2.0, val=1.15, nstr=0.4),
    'water': water(),
    'poolIn': pbr('venecitas', None, tint=C('#5fbcd6'), rough=0.2),
    'wood': pbr('madera_mueble', 'oak_veneer_01', 1.0, nstr=0.2, rough=0.35),
    'top': pbr('mesada', None, tint=C('#ecebe7'), rough=0.15),
    'sofa': pbr('tela_sofa', None, tint=C('#d6cdbf'), rough=0.95),
    'rug': pbr('alfombra', None, tint=C('#bfae93'), rough=1.0),
    'bed': pbr('ropa_cama', None, tint=C('#f1eee8'), rough=0.9),
    'fab': pbr('tela_verde', None, tint=C('#7f8f7d'), rough=0.9),
    'car': pbr('pintura_auto', None, tint=C('#56636e'), rough=0.18, metal=0.7, coat=1.0),
    'dark': pbr('oscuro', None, tint=C('#202224'), rough=0.3),
    'white': pbr('laca_blanca', None, tint=C('#f2f2ef'), rough=0.25),
    'steel': pbr('acero', None, tint=C('#cfcfcf'), rough=0.25, metal=1.0),
    'trunk': pbr('corteza', 'bark_brown_02', 1.0, nstr=1.0),
}
LEAF = {
    'leafA': foliage('hojas_a', C('#3c5a26'), C('#6f8c3a')),
    'leafB': foliage('hojas_b', C('#4b6a2a'), C('#8ea04a')),
    'olive': foliage('hojas_olivo', C('#5d6b48'), C('#a2ab86'), 0.25),
    'vine': foliage('hojas_parra', C('#4a7a24'), C('#9bb24a'), 0.45),
    'hedge': foliage('hojas_cerco', C('#2c4a1c'), C('#567a2e'), 0.3),
}
for n in MATS['anth'].node_tree.nodes:
    if n.type == 'BSDF_PRINCIPLED':
        n.inputs['Specular IOR Level'].default_value = 0.12


def led():
    m, nt, out = new_mat('led')
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = (1.0, 0.8, 0.55, 1)
    em.inputs['Strength'].default_value = 0.0
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m, em


MATS['led'], LED_EM = led()
GRASS_GROUND = pbr('tierra_pasto', None, tint=C('#4a5a2a'), rough=1.0)
HEDGE_CORE = pbr('cerco_interior', None, tint=C('#1e3012'), rough=1.0)

emit_vine, emit_hedge, grass_objs, emit_plant = [], [], [], []
for o in meshes:
    names = [base(s.material.name) if s.material else '' for s in o.material_slots]
    if 'leafA' in names:  # plantas de los canteros del frente
        emit_plant.append(o)
        continue
    if 'vine' in names:
        emit_vine.append(o)
        continue
    if 'hedge' in names:
        emit_hedge.append(o)
        o.material_slots[0].material = HEDGE_CORE
        continue
    if 'grass' in names:
        grass_objs.append(o)
        o.material_slots[0].material = GRASS_GROUND
        continue
    for s in o.material_slots:
        k = base(s.material.name) if s.material else ''
        if k in MATS:
            s.material = MATS[k]
    # bisel chico: los bordes atrapan luz y la caja deja de parecer caja
    if 'glass' not in names and 'rail' not in names and 'water' not in names:
        dims = sorted(o.dimensions)
        if dims[0] > 0.015:
            b = o.modifiers.new('bisel', 'BEVEL')
            b.width = min(0.012, dims[0] * 0.25)
            b.segments = 2
            b.limit_method = 'ANGLE'

# ---------------- terreno ----------------
bpy.ops.mesh.primitive_plane_add(size=1200, location=(8, 15, -0.05))
suelo = bpy.context.object
m, nt, out = new_mat('tierra_seca')
p = nt.nodes.new('ShaderNodeBsdfPrincipled')
nz = nt.nodes.new('ShaderNodeTexNoise')
nz.inputs['Scale'].default_value = 0.6
nz.inputs['Detail'].default_value = 8
cr = nt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].color = C('#8a7e62')
cr.color_ramp.elements[1].color = C('#a5977a')
nt.links.new(nz.outputs['Fac'], cr.inputs[0])
nt.links.new(cr.outputs[0], p.inputs['Base Color'])
p.inputs['Roughness'].default_value = 1.0
nt.links.new(p.outputs[0], out.inputs['Surface'])
suelo.data.materials.append(m)

# cordillera al oeste-suroeste (el lote está girado 13°)
rel = math.radians(270 - 13)
dx, dy = math.sin(rel), math.cos(rel)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=220, y_subdivisions=50, size=1)
mt_ = bpy.context.object
mt_.scale = (16000, 3000, 1)
bpy.ops.object.transform_apply(scale=True)
tx = bpy.data.textures.new('cerros', 'CLOUDS')
tx.noise_scale = 3200
tx.noise_depth = 2
dm = mt_.modifiers.new('cerros', 'DISPLACE')
dm.texture = tx
dm.strength = 1300
dm.mid_level = 0.35
mt_.location = (dx * 9000, dy * 9000, -250)
mt_.rotation_euler = (0, 0, -rel)
m, nt, out = new_mat('cordillera')
p = nt.nodes.new('ShaderNodeBsdfPrincipled')
p.inputs['Base Color'].default_value = C('#a3adbb')
p.inputs['Roughness'].default_value = 1.0
em = nt.nodes.new('ShaderNodeEmission')
em.inputs['Color'].default_value = C('#b9c6d6')
em.inputs['Strength'].default_value = 0.9
mxs = nt.nodes.new('ShaderNodeMixShader')
mxs.inputs[0].default_value = 0.55
nt.links.new(p.outputs[0], mxs.inputs[1])
nt.links.new(em.outputs[0], mxs.inputs[2])
nt.links.new(mxs.outputs[0], out.inputs['Surface'])
mt_.data.materials.append(m)
mt_.visible_shadow = False

# ---------------- pasto con hebras ----------------
HARD = CFG['hard']


def libre(x, y):
    return not any(a <= x <= c and b <= y <= d for a, b, c, d in HARD)


def grilla(name, x0, y0, x1, y1, h, cell=0.25):
    bm = bmesh.new()
    nx, ny = int((x1 - x0) / cell), int((y1 - y0) / cell)
    for i in range(nx):
        for j in range(ny):
            x, y = x0 + i * cell, y0 + j * cell
            if libre(x + cell / 2, y + cell / 2):
                vs = [bm.verts.new((x, y, h)), bm.verts.new((x + cell, y, h)),
                      bm.verts.new((x + cell, y + cell, h)), bm.verts.new((x, y + cell, h))]
                bm.faces.new(vs)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    ob.data.materials.append(GRASS_GROUND)
    ob.data.materials.append(hair_grass_mat)
    return ob, sum(f.calc_area() for f in bm.faces)


hair_grass_mat = hair_grass()


def pasto(ob, area, dens=330):
    ps_mod = ob.modifiers.new('pasto', 'PARTICLE_SYSTEM')
    ps = ps_mod.particle_system.settings
    ps.type = 'HAIR'
    ps.count = int(area * dens)
    ps.hair_length = 0.085
    ps.emit_from = 'FACE'
    ps.use_even_distribution = True
    ps.material = 2
    ps.child_type = 'INTERPOLATED'
    ps.child_percent = 2
    ps.rendered_child_count = 22
    ps.child_radius = 0.06
    ps.child_length = 1.0
    ps.child_length_threshold = 0.4
    ps.roughness_endpoint = 0.035
    ps.roughness_2 = 0.025
    ps.clump_factor = 0.1
    ps.factor_random = 0.04
    ps.normal_factor = 1.0
    ps.tangent_factor = 0.0
    ps.root_radius = 1.0
    ps.tip_radius = 0.0
    ps.radius_scale = 0.0025
    ps.display_step = 2
    ps.render_step = 3
    ps.hair_length = 0.07


g1, a1 = grilla('pasto_lote', 0, 0, 17.21, 30.38, 0.03)
pasto(g1, a1)
g2, a2 = grilla('pasto_vereda', -25, -2.0, 42, 0.0, 0.03, 0.5)
pasto(g2, a2, 140)

# ---------------- hojas: árboles, cercos, parra ----------------
bm = bmesh.new()
pts = [(0, 0, 0), (0.35, 0.18, 0), (1, 0, 0), (0.35, -0.18, 0)]
vs = [bm.verts.new(p) for p in pts]
bm.faces.new(vs)
me = bpy.data.meshes.new('hoja')
bm.to_mesh(me)
hoja = bpy.data.objects.new('hoja', me)
sc.collection.objects.link(hoja)
hoja.location = (0, 0, -50)
hojas_obj = {}
for k, mat in LEAF.items():
    h = hoja.copy()
    h.data = hoja.data.copy()
    h.data.materials.append(mat)
    h.name = 'hoja_' + k
    sc.collection.objects.link(h)
    hojas_obj[k] = h


def follaje(ob, kind, count, size, emit='VOLUME'):
    pm = ob.modifiers.new('hojas', 'PARTICLE_SYSTEM')
    ps = pm.particle_system.settings
    ps.type = 'EMITTER'
    ps.count = int(count)
    ps.frame_start = -1
    ps.frame_end = 0
    ps.lifetime = 10000
    ps.emit_from = emit
    ps.distribution = 'RAND'
    ps.physics_type = 'NO'
    ps.render_type = 'OBJECT'
    ps.instance_object = hojas_obj[kind]
    ps.particle_size = size
    ps.size_random = 0.5
    ps.use_rotations = True
    ps.rotation_mode = 'NONE'
    ps.rotation_factor_random = 1.0
    ps.display_percentage = 5
    ob.show_instancer_for_render = False
    ob.show_instancer_for_viewport = False


trees = json.load(open(RU['trees']))
for i, (x, y, s, kind) in enumerate(trees):
    near = -6 < x < 24 and -4 < y < 34
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.14 * s, depth=2.6 * s, location=(x, y, 1.3 * s))
    tr = bpy.context.object
    tr.data.materials.append(MATS['trunk'])
    for k in range(3):  # ramas
        ang = random.uniform(0, 6.28)
        bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.06 * s, depth=1.4 * s,
                                            location=(x + math.cos(ang) * 0.35 * s, y + math.sin(ang) * 0.35 * s, 2.5 * s),
                                            rotation=(math.sin(ang) * -0.7, math.cos(ang) * 0.7, 0))
        bpy.context.object.data.materials.append(MATS['trunk'])
    for k in range(5 if near else 3):
        r = random.uniform(0.9, 1.3) * s
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r,
                                              location=(x + random.uniform(-1, 1) * s, y + random.uniform(-1, 1) * s,
                                                        (2.9 + random.uniform(-0.3, 0.8)) * s))
        cz = bpy.context.object
        cz.scale.z = 0.8
        vol = 4.19 * r ** 3 * 0.8
        follaje(cz, kind, min(16000, vol * (1600 if near else 260)), (0.16 if near else 0.34) * s)

for o in emit_vine:
    follaje(o, 'vine', 900, 0.13)
for o in emit_plant:
    follaje(o, 'leafA', 500, 0.11)
# cercos y arbustos: malla desplazada con material de follaje
m, nt, out = new_mat('cerco')
tc = nt.nodes.new('ShaderNodeTexCoord')
vo = nt.nodes.new('ShaderNodeTexVoronoi')
vo.inputs['Scale'].default_value = 28
nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
nz = nt.nodes.new('ShaderNodeTexNoise')
nz.inputs['Scale'].default_value = 3
nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
cr = nt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].color = C('#1f3613')
cr.color_ramp.elements[1].color = C('#5d7f31')
mx = nt.nodes.new('ShaderNodeMath')
mx.operation = 'MULTIPLY'
nt.links.new(vo.outputs['Distance'], mx.inputs[0])
nt.links.new(nz.outputs['Fac'], mx.inputs[1])
nt.links.new(mx.outputs[0], cr.inputs[0])
bp = nt.nodes.new('ShaderNodeBump')
bp.inputs['Strength'].default_value = 0.9
nt.links.new(vo.outputs['Distance'], bp.inputs['Height'])
p = nt.nodes.new('ShaderNodeBsdfPrincipled')
p.inputs['Roughness'].default_value = 0.7
nt.links.new(cr.outputs[0], p.inputs['Base Color'])
nt.links.new(bp.outputs[0], p.inputs['Normal'])
nt.links.new(p.outputs[0], out.inputs['Surface'])
tx2 = bpy.data.textures.new('follaje', 'CLOUDS')
tx2.noise_scale = 0.18
arbustos = [x for x in meshes if x.material_slots and x.material_slots[0].material and base(x.material_slots[0].material.name) == 'leafB']
for o in emit_hedge + arbustos:
    o.material_slots[0].material = m
    sb = o.modifiers.new('sub', 'SUBSURF')
    sb.levels = 0
    sb.render_levels = 5
    sb.subdivision_type = 'SIMPLE' if o in emit_hedge else 'CATMULL_CLARK'
    dsp = o.modifiers.new('dsp', 'DISPLACE')
    dsp.texture = tx2
    dsp.strength = 0.12
    dsp.mid_level = 0.5

# ---------------- cielo y sol ----------------
LAT = math.radians(-32.95)
SEAS = {'verano': -23.44, 'otono': 0.0, 'invierno': 23.44}


def sol(est, hora):
    d = math.radians(SEAS[est])
    H = math.radians((hora - 1.6 - 12) * 15)
    sa = math.sin(LAT) * math.sin(d) + math.cos(LAT) * math.cos(d) * math.cos(H)
    alt = math.asin(sa)
    cz = (math.sin(d) - sa * math.sin(LAT)) / (math.cos(alt) * math.cos(LAT))
    az = math.acos(max(-1, min(1, cz)))
    if H > 0:
        az = 2 * math.pi - az
    return alt, az - math.radians(13)


world = bpy.data.worlds.new('cielo')
sc.world = world
world.use_nodes = True
wn = world.node_tree
wn.nodes.clear()
sky = wn.nodes.new('ShaderNodeTexSky')
sky.sky_type = 'NISHITA'
sky.altitude = 760
sky.air_density = 1.0
sky.dust_density = 1.6
sky.ozone_density = 1.0
sky.sun_disc = True
sky.sun_size = math.radians(0.545)
bg = wn.nodes.new('ShaderNodeBackground')
wout = wn.nodes.new('ShaderNodeOutputWorld')
wn.links.new(sky.outputs[0], bg.inputs[0])
wn.links.new(bg.outputs[0], wout.inputs[0])

# luces de noche (apagadas de día)
NOCHE = []
for (x, y, z, e) in CFG['noche']:
    bpy.ops.object.light_add(type='POINT', location=(x, y, z))
    l = bpy.context.object
    l.data.energy = e
    l.data.color = (1.0, 0.78, 0.55)
    l.data.shadow_soft_size = 0.15
    NOCHE.append(l)
(plx, ply), (plw, pld) = CFG['pileta']
bpy.ops.mesh.primitive_plane_add(size=1, location=(plx, ply, -0.3))
pl = bpy.context.object
pl.scale = (plw, pld, 1)
m, nt, out = new_mat('luz_pileta')
em = nt.nodes.new('ShaderNodeEmission')
em.inputs['Color'].default_value = (0.4, 0.8, 1.0, 1)
em.inputs['Strength'].default_value = 6
nt.links.new(em.outputs[0], out.inputs['Surface'])
pl.data.materials.append(m)
NOCHE.append(pl)


def set_luz(est, hora, noche=False):
    alt, rel_ = sol(est, hora)
    sky.sun_elevation = max(alt, math.radians(-4))
    sky.sun_rotation = rel_
    bg.inputs['Strength'].default_value = 0.05 if noche else 0.22
    for l in NOCHE:
        l.hide_render = not noche
    sc.view_settings.exposure = 1.3 if noche else 0.0
    LED_EM.inputs['Strength'].default_value = 4.0 if noche else 0.0


# ---------------- cámaras ----------------
VISTAS_DEF = CFG['vistas']
EXPO = CFG['expo']
cam_data = bpy.data.cameras.new('cam')
cam = bpy.data.objects.new('cam', cam_data)
sc.collection.objects.link(cam)
sc.camera = cam
cam_data.clip_start = 0.05
cam_data.clip_end = 20000
cam_data.sensor_width = 36

bpy.ops.wm.save_as_mainfile(filepath=RU['blend'])

sc.frame_set(1)
lista = list(VISTAS_DEF) if VISTAS == 'all' else VISTAS.split(',')
for v in lista:
    p, t, lens, (est, hora) = VISTAS_DEF[v]
    cam.location = p
    cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    cam_data.lens = lens
    set_luz(est, hora, noche=v in ('noche', 'frente_noche'))
    sc.view_settings.exposure += EXPO.get(v, 0.0)
    mt_.hide_render = v in CFG['aereas']
    sc.render.filepath = os.path.join(OUT, v + '.png')
    bpy.ops.render.render(write_still=True)
    print('LISTO', v, flush=True)
