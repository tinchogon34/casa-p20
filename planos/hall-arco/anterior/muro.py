"""Generar desde este directorio con blender -b -P muro.py. Metros, Z vertical."""
import os
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
altura = 6.15  # Solo para estudiar la proporción hasta resolver la planta alta.

def material(nombre, color, alpha=1, led=False):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Alpha'].default_value = alpha
    if alpha < 1:
        m.surface_render_method = 'BLENDED'
    if led:
        p.inputs['Emission Color'].default_value = (*color, 1)
        p.inputs['Emission Strength'].default_value = 2
    return m

def pieza(nombre, x, y, z, ancho, fondo, alto, acabado):
    # Origen en la cara del living. La biblioteca crece hacia Y negativo.
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x+ancho/2, y+fondo/2, z+alto/2))
    obj = bpy.context.object
    obj.name = nombre
    obj.dimensions = (ancho, fondo, alto)
    obj.data.materials.append(acabado)

piedra = material('Travertino', (.72,.54,.38))
yeso = material('Arena', (.87,.81,.71))
roble = material('Roble', (.51,.28,.13))
vidrio = material('Vidrio difusor esquemático', (.61,.77,.75), .76)
luz = material('LED cálido', (1,.57,.23), led=True)
pieza('Remate hall',0,0,0,.2,.12,altura,yeso)
for i in range(6):
    pieza('Piedra',.2,0,i*altura/6,1.96,.12,altura/6,piedra)
pieza('TV',.365,-.1,.70,1.63,.1,.92,material('Pantalla',(.018,.022,.023)))
pieza('Repisa TV',.31,-.24,.42,1.74,.24,.05,roble)
pieza('Zócalo',2.16,0,0,.50,.12,.1,yeso)
pieza('Sobre biblioteca',2.16,0,2.50,.50,.12,altura-2.50,yeso)
pieza('Paño fijo',2.16,0,.10,.50,.012,2.40,vidrio)
for i,z in enumerate([.10,.70,1.30,1.90,2.47]):
    pieza('Estante' if 0<i<4 else 'Encuentro',2.16,-.20,z,.50,.20,.03,roble)
    if 0<i<4:
        pieza('Luz',2.18,-.16,z-.012,.46,.01,.012,luz)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('muro.glb'),export_format='GLB')
