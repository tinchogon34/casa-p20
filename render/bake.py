"""Hornea la luz de Cycles en un atlas para el modelo web navegable.

Uso: blender -b escena_<p>.blend -P bake.py -- [a|b] [tam_atlas] [muestras]
Salida: ../real/ (A) o ../real_b/ (B): casa_luz.glb, luz.jpg
"""
import bpy, math, os, sys

HERE = os.path.dirname(os.path.abspath(bpy.data.filepath))
sys.path.insert(0, HERE)
from propuestas import propuesta, rutas
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
K, argv = propuesta(argv)
OUT = rutas(K)['real']
os.makedirs(OUT, exist_ok=True)
SIZE = int(argv[0]) if argv else 4096
SAMPLES = int(argv[1]) if len(argv) > 1 else 384
sc = bpy.context.scene

prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = False

# sol: otoño 16:30
LAT = math.radians(-32.95)
H = math.radians((16.5 - 1.6 - 12) * 15)
sa = math.cos(LAT) * math.cos(H)
alt = math.asin(sa)
cz = (0 - sa * math.sin(LAT)) / (math.cos(alt) * math.cos(LAT))
az = math.acos(max(-1, min(1, cz)))
if H > 0:
    az = 2 * math.pi - az
sky = sc.world.node_tree.nodes['Sky Texture']
sky.sun_elevation = alt
sky.sun_rotation = az - math.radians(13)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.22
sc.view_settings.exposure = 0.35

def matnames(o):
    return [s.material.name if s.material else '' for s in o.material_slots]

# fuera: luces, cordillera, suelo grande, hojas instanciadas, pasto con hebras
for o in list(bpy.data.objects):
    if o.type == 'LIGHT' or o.type == 'CAMERA':
        if o.type == 'LIGHT':
            bpy.data.objects.remove(o)
        continue
    if o.type != 'MESH':
        continue
    n = matnames(o)
    if 'cordillera' in n or 'luz_pileta' in n or o.name.startswith('hoja'):
        bpy.data.objects.remove(o)
        continue
for o in bpy.data.objects:
    for m in list(o.modifiers):
        if m.type == 'PARTICLE_SYSTEM':
            o.modifiers.remove(m)
    o.show_instancer_for_render = True

# copas de árboles: dejan de ser emisores, pasan a ser follaje sólido
cerco = bpy.data.materials['cerco']
lejos = []
for o in bpy.data.objects:
    if o.type == 'MESH' and (o.name.startswith(('Icosphere', 'Cylinder')) or 'leafA' in matnames(o)):
        if not (-6 < o.location.x < 24 and -4 < o.location.y < 34):
            lejos.append(o)
        elif o.name.startswith('Icosphere') or 'leafA' in matnames(o):
            o.data.materials.clear()
            o.data.materials.append(cerco)
            d = o.modifiers.new('dsp', 'DISPLACE')
            d.texture = bpy.data.textures['follaje']
            d.strength = 0.35
            s = o.modifiers.new('sub', 'SUBSURF')
            s.levels = s.render_levels = 1
for o in lejos:
    bpy.data.objects.remove(o)

suelo = next(o for o in bpy.data.objects if o.type == 'MESH' and 'tierra_seca' in matnames(o))
SEP = {'vidrio', 'vidrio_baranda', 'agua'}
vidrios = [o for o in bpy.data.objects if o.type == 'MESH' and SEP & set(matnames(o))]
bakeables = [o for o in bpy.data.objects if o.type == 'MESH' and o not in vidrios and o is not suelo]

# aplicar modificadores y unir
bpy.ops.object.select_all(action='DESELECT')
for o in bakeables:
    o.select_set(True)
bpy.context.view_layer.objects.active = bakeables[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
casa = bpy.context.object
casa.name = 'casa'
print('TRIS', sum(len(p.vertices) - 2 for p in casa.data.polygons), flush=True)

# UV de luz
uv = casa.data.uv_layers.new(name='luz')
casa.data.uv_layers.active = uv
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0015, area_weight=0.0, correct_aspect=True, scale_to_bounds=True)
bpy.ops.object.mode_set(mode='OBJECT')
print('UV LISTO', flush=True)

img = bpy.data.images.new('luz', SIZE, SIZE, float_buffer=True)
for s in casa.material_slots:
    nt = s.material.node_tree
    n = nt.nodes.new('ShaderNodeTexImage')
    n.image = img
    for x in nt.nodes:
        x.select = False
    n.select = True
    nt.nodes.active = n
# las texturas de los materiales usan coordenadas de objeto → el UV original no importa; el atlas usa 'luz'
sc.render.bake.margin = 6
sc.render.bake.use_pass_direct = True
sc.render.bake.use_pass_indirect = True
sc.render.bake.use_pass_diffuse = True
sc.render.bake.use_pass_glossy = False
sc.render.bake.use_pass_transmission = True
sc.render.bake.use_pass_emit = True
bpy.ops.object.select_all(action='DESELECT')
casa.select_set(True)
bpy.context.view_layer.objects.active = casa
bpy.ops.object.bake(type='COMBINED', uv_layer='luz')
print('BAKE LISTO', flush=True)

# guardar con la misma transformación de color que los renders (AgX)
img.filepath_raw = os.path.join(OUT, 'luz.jpg')
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 88
img.save_render(os.path.join(OUT, 'luz.jpg'), scene=sc)

# exportar geometría sin materiales: el visor web pone el atlas
for u in list(casa.data.uv_layers):
    if u.name != 'luz':
        casa.data.uv_layers.remove(u)
casa.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT')
casa.select_set(True)
for o in vidrios:
    o.select_set(True)
    o.name = 'agua' if 'agua' in matnames(o) else 'vidrio'
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'casa_luz.glb'), export_format='GLB', use_selection=True,
                          export_draco_mesh_compression_enable=False,
                          export_materials='PLACEHOLDER', export_apply=True, export_yup=True)
print('EXPORT LISTO', flush=True)
