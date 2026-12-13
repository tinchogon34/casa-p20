#!/bin/bash
# Regenera todo de una propuesta: GLB, renders, panos 360 y horneado de luz.
# Uso: ./correr_todo.sh a|b      (un proceso por vez: la RAM es justa)
set -e
cd "$(dirname "$0")"
P=${1:-a}
B=~/opt/blender-4.5.17-linux-x64/blender
python3 exportar.py $P
$B -b -P escena.py -- $P all 192 100 2>&1 | grep -E "LISTO|Error|Traceback"
$B -b escena_$P.blend -P tour.py -- $P all 160 4096 2>&1 | grep -E "LISTO|Error|Traceback"
$B -b escena_$P.blend -P bake.py -- $P 4096 384 2>&1 | grep -E "LISTO|TRIS|Error|Traceback"
echo TODO_OK
