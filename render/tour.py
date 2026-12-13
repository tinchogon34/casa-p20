"""Renderiza fotos 360° (equirectangulares) para el recorrido virtual.

Uso: blender -b escena_<p>.blend -P tour.py -- [a|b] [puntos separados por coma | all] [muestras] [ancho]
Salida: ../tour/pano/<punto>.jpg (A) o ../tour_b/pano/<punto>.jpg (B). Puntos y exposiciones en propuestas.py.
"""
import bpy, math, os, sys

HERE = os.path.dirname(os.path.abspath(bpy.data.filepath))
sys.path.insert(0, HERE)
from propuestas import P as PROP, propuesta, rutas

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
K, argv = propuesta(argv)
CFG = PROP[K]
OUT = rutas(K)['pano']
os.makedirs(OUT, exist_ok=True)
SEL = argv[0] if argv else 'all'
SAMPLES = int(argv[1]) if len(argv) > 1 else 160
W = int(argv[2]) if len(argv) > 2 else 4096

PUNTOS = CFG['puntos']  # nombre: (x, y, z ojo, exposición extra)

sc = bpy.context.scene
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'OPTIX'
prefs.get_devices()
for d in prefs.devices:
    d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'
sc.cycles.samples = SAMPLES
sc.render.resolution_x, sc.render.resolution_y = W, W // 2
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 86

# sol de otoño a las 16:30 (mismo cálculo que escena.py)
LAT = math.radians(-32.95)
d = 0.0
H = math.radians((16.5 - 1.6 - 12) * 15)
sa = math.sin(LAT) * math.sin(d) + math.cos(LAT) * math.cos(d) * math.cos(H)
alt = math.asin(sa)
cz = (math.sin(d) - sa * math.sin(LAT)) / (math.cos(alt) * math.cos(LAT))
az = math.acos(max(-1, min(1, cz)))
if H > 0:
    az = 2 * math.pi - az
sky = sc.world.node_tree.nodes['Sky Texture']
sky.sun_elevation = alt
sky.sun_rotation = az - math.radians(13)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.22
for o in bpy.data.objects:
    if o.type == 'LIGHT' or o.name.startswith('Plane.001'):
        o.hide_render = True
for o in bpy.data.objects:
    if o.data and getattr(o.data, 'materials', None) and any(m and m.name == 'luz_pileta' for m in o.data.materials):
        o.hide_render = True

CON_LUZ = CFG['con_luz']
LUCES = [o for o in bpy.data.objects if o.type == 'LIGHT' and o.location.z > 1.5]
# luces extra de techo en esos cuartos
for (x, y, z) in CFG['luces_techo']:
    ld = bpy.data.lights.new('techo', 'AREA')
    ld.energy, ld.size, ld.color = 160, 0.6, (1.0, 0.85, 0.68)
    lo = bpy.data.objects.new('techo', ld)
    lo.location = (x, y, z)
    sc.collection.objects.link(lo)
    LUCES.append(lo)

cam = sc.camera
cam.data.type = 'PANO'
cam.data.panorama_type = 'EQUIRECTANGULAR'
cam.data.clip_start = 0.05
cam.rotation_euler = (math.pi / 2, 0, 0)  # centro de la foto = norte del lote (fondo)

sc.frame_set(1)
for k in (PUNTOS if SEL == 'all' else SEL.split(',')):
    x, y, z, ex = PUNTOS[k]
    cam.location = (x, y, z)
    for o in LUCES:  # cuartos sin sol: luces de adentro prendidas
        o.hide_render = k not in CON_LUZ
    sc.view_settings.exposure = ex
    sc.render.filepath = os.path.join(OUT, k + '.jpg')
    bpy.ops.render.render(write_still=True)
    print('LISTO', k, flush=True)
