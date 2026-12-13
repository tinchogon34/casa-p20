"""Exporta el modelo 3D de una propuesta a render/casa_<p>.glb + render/trees_<p>.json.

Parchea una copia de la página (sin texturas, sin árboles, sin terreno infinito ni cordillera),
la abre en Chrome headless y lee el GLB en base64 del DOM.
Uso: python3 exportar.py [a|b]   (a = 3d/index.html, b = 3d/pb140.html)
"""
import base64, os, re, subprocess, sys, tempfile
from propuestas import propuesta, rutas

HERE = os.path.dirname(os.path.abspath(__file__))
K, _ = propuesta(sys.argv[1:])
RU = rutas(K)
s = open(RU['html'], encoding='utf-8').read()


def rep(a, b):
    global s
    assert s.count(a) == 1, a[:70]
    s = s.replace(a, b)


rep('<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js"></script>',
    '<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js"></script>\n'
    '<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/exporters/GLTFExporter.js"></script>')
rep('ground.receiveShadow = true; S.add(ground);', 'ground.receiveShadow = true; ground.userData.skip = 1; S.add(ground);')
rep("m.rotation.y = r(0, 3); S.add(m);", "m.rotation.y = r(0, 3); m.userData.skip = 1; S.add(m);")
rep("sn.rotation.y = m.rotation.y; S.add(sn);", "sn.rotation.y = m.rotation.y; sn.userData.skip = 1; S.add(sn);")
rep("function tree(x, y, s, mat, n = 6) {",
    "const TREES = [];\nfunction tree(x, y, s, mat, n = 6) {\n"
    "  TREES.push([x, y, s, mat === M.olive ? 'olive' : mat === M.leafA ? 'leafA' : 'leafB']); return;")
tail = r"""
Object.entries(M).forEach(([k, m]) => { m.name = k; m.map = null; });
const root = new THREE.Group(); S.updateMatrixWorld(true);
const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
let n = 0;
S.traverse(o => {
  if (!o.isMesh || o.userData.skip || !vis(o)) return;
  if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { const mm = new THREE.Matrix4(); o.getMatrixAt(i, mm); const c = new THREE.Mesh(o.geometry, o.material); mm.premultiply(o.matrixWorld); mm.decompose(c.position, c.quaternion, c.scale); c.name = 'i' + (n++); root.add(c); } }
  else { const c = new THREE.Mesh(o.geometry, o.material); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.name = 'm' + (n++); root.add(c); }
});
new THREE.GLTFExporter().parse(root, buf => {
  const u = new Uint8Array(buf); let b = ''; for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  document.body.innerHTML = '<pre id="glb">' + btoa(b) + '</pre><pre id="trees">' + JSON.stringify(TREES) + '</pre>';
}, e => { document.body.innerHTML = '<pre id="err">' + e + '</pre>'; }, { binary: true });
}
</script>"""
i = s.rindex('}\n</script>')
s = s[:i] + tail.lstrip('\n') + s[i + len('}\n</script>'):]

with tempfile.TemporaryDirectory() as td:
    p = os.path.join(td, 'export.html')
    open(p, 'w', encoding='utf-8').write(s)
    dom = subprocess.run(['google-chrome', '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                          '--virtual-time-budget=15000', '--dump-dom', 'file://' + p + '?shot#inicio'],
                         capture_output=True, text=True, timeout=180).stdout
err = re.search(r'<pre id="err">(.*?)</pre>', dom, re.S)
if err:
    raise SystemExit('Error del exportador: ' + err.group(1))
glb = re.search(r'<pre id="glb">(.*?)</pre>', dom, re.S).group(1)
trees = re.search(r'<pre id="trees">(.*?)</pre>', dom, re.S).group(1)
open(RU['glb'], 'wb').write(base64.b64decode(glb))
open(RU['trees'], 'w').write(trees)
print(os.path.basename(RU['glb']), os.path.getsize(RU['glb']), 'bytes ·', trees.count('[') - 1, 'árboles')
