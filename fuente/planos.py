#!/usr/bin/env python3
"""Planos de arquitectura (PB y PA) de la casa P20, en blanco y negro, escala 1:100 sobre A3.
La geometría sale del modelo 3D (3d/index.html?geo), así plano y maqueta no se separan.
Uso: python3 planos.py [esc2 ...] [--q "com=comp&coc=bahia..."]  -> ../planos/*.svg + Planos_P20.pdf
"""
import sys, json, re, html, math, subprocess, pathlib, datetime

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
OUT = RAIZ / "planos"
FR, FO, LOTE = 17.21, 30.38, 522.68
NOM_ESC = {"u": "Escalera en U cerrada", "abierta": "Escalera en U abierta con despensa",
           "balcon": "Escalera recta junto al balcón", "recta": "Escalera recta contra la piedra"}

def geo(q):
    url = f"file://{RAIZ}/3d/index.html?shot&geo&{q}"
    d = subprocess.run(["google-chrome", "--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                        "--virtual-time-budget=15000", "--dump-dom", url], capture_output=True, text=True, timeout=120).stdout
    return json.loads(html.unescape(re.search(r'<pre id="geo">(.*?)</pre>', d, re.S).group(1)))

def n2(v): return f"{v:.2f}".replace(".", ",")

SOLID = {"int", "rev", "piedra", "anth", "metal", "perg", "top"}
OX, OY, K = 25.0, 345.0, 10.0          # mm: 1 m = 10 mm (1:100)
def X(x): return OX + x * K
def Y(y): return OY - y * K

class Hoja:
    def __init__(s): s.e = []
    def add(s, t): s.e.append(t)
    def line(s, x1, y1, x2, y2, w=0.18, c="#000", dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        s.add(f'<line x1="{X(x1):.2f}" y1="{Y(y1):.2f}" x2="{X(x2):.2f}" y2="{Y(y2):.2f}" stroke="{c}" stroke-width="{w}"{d}/>')
    def rect(s, x1, y1, x2, y2, fill="none", w=0.18, c="#000", dash=None, extra=""):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        st = f'stroke="{c}" stroke-width="{w}"' if w else 'stroke="none"'
        s.add(f'<rect x="{X(min(x1,x2)):.2f}" y="{Y(max(y1,y2)):.2f}" width="{abs(x2-x1)*K:.2f}" height="{abs(y2-y1)*K:.2f}" fill="{fill}" {st}{d} {extra}/>')
    def text(s, x, y, t, fs=1.8, w="400", anchor="middle", rot=0, mm=False, c="#000"):
        px, py = (x, y) if mm else (X(x), Y(y))
        r = f' transform="rotate({rot} {px:.2f} {py:.2f})"' if rot else ""
        s.add(f'<text x="{px:.2f}" y="{py:.2f}" font-size="{fs}" font-weight="{w}" text-anchor="{anchor}" fill="{c}"{r}>{html.escape(str(t))}</text>')

    # cota horizontal (y fija) o vertical, con tics a 45°
    def cota(s, a, b, at, horiz=True, t=None, off=0.0):
        if b - a < 0.05: return
        t = t or n2(b - a)
        if horiz:
            s.line(a, at, b, at, 0.13)
            for u in (a, b): s.add(f'<line x1="{X(u)-0.7:.2f}" y1="{Y(at)+0.7:.2f}" x2="{X(u)+0.7:.2f}" y2="{Y(at)-0.7:.2f}" stroke="#000" stroke-width="0.25"/>')
            s.text((a + b) / 2, at + 0.12 + off, t, 1.6)
        else:
            s.line(at, a, at, b, 0.13)
            for u in (a, b): s.add(f'<line x1="{X(at)-0.7:.2f}" y1="{Y(u)+0.7:.2f}" x2="{X(at)+0.7:.2f}" y2="{Y(u)-0.7:.2f}" stroke="#000" stroke-width="0.25"/>')
            px, py = X(at) - 0.8 - off * K, Y((a + b) / 2)
            s.text(px, py, t, 1.6, rot=-90, mm=True)

def cadena(h, vals, at, horiz, ext=None):
    v = sorted(set(round(x, 2) for x in vals))
    w = [v[0]]
    for x in v[1:]:
        if x - w[-1] >= 0.3: w.append(x)
    for a, b in zip(w, w[1:]): h.cota(a, b, at, horiz)
    if ext:
        for u in w: (h.line(u, ext, u, at - 0.15 if at < ext else at + 0.15, 0.08, "#555") if horiz
                     else h.line(ext, u, at - 0.15 if at < ext else at + 0.15, u, 0.08, "#555"))
    return w

def plano(g, nivel):
    S1, FL = g["S1"], g["FL"]
    f0 = FL if nivel == 1 else S1
    zc = f0 + 1.2
    grupos = {"pb", "gal", "ext"} if nivel == 1 else {"pa", "gal"}
    h = Hoja()
    # lote, línea municipal y retiros
    h.rect(0, 0, FR, FO, w=0.35, dash="4 1 0.6 1")
    if nivel == 1:
        for (x1, y1, x2, y2) in [(1, 3, 14.21, FO - 1.5)]:
            h.rect(x1, y1, x2, y2, w=0.1, c="#777", dash="1.2 1")
        h.text(8.6, 1.3, "VEREDA / LÍNEA MUNICIPAL", 1.8, "600"); h.text(8.6, -1.6, "CALLE (16 m)", 2.2, "600")
        h.text(15.6, 20, "Retiro lateral 3,00 (lote 19)", 1.6, rot=-90); h.text(0.5, 22, "Retiro 1,00 (lote 21)", 1.6, rot=-90)
        h.text(8.6, FO - 0.9, "Retiro de fondo 1,50", 1.6)
    boxes = g["box"]
    # pisos exteriores, pileta y autos (finos)
    if nivel == 1:
        for b in boxes:
            x1, y1, x2, y2, z1, z2, m, gr = b
            if m == "poolIn": h.rect(x1, y1, x2, y2, w=0.25); h.rect(x1 + 0.15, y1 + 0.15, x2 - 0.15, y2 - 0.15, w=0.1, c="#555"); h.text((x1+x2)/2, (y1+y2)/2, "PILETA 4,60 × 4,00", 2, "600")
            elif m in ("pisoExt", "walk") and z2 <= 0.1 and (x2 - x1) * (y2 - y1) < 60: h.rect(x1, y1, x2, y2, w=0.08, c="#888")
            elif m == "car" or (m == "white" and gr == "ext"): h.rect(x1, y1, x2, y2, w=0.1, c="#666", dash="0.8 0.6")
    # semicubiertos / descubiertos / vacíos (rayado)
    for nm, lv, rs, k in g["rooms"]:
        if lv != nivel: continue
        for r in rs:
            if k == "s": h.rect(*r, fill="url(#semi)", w=0)
            if k == "v":
                h.line(r[0], r[1], r[2], r[3], 0.1, "#444", "1.5 1"); h.line(r[0], r[3], r[2], r[1], 0.1, "#444", "1.5 1")
    # proyecciones por encima del corte (punteado): techos de galería, voladizos, cochera, losa de PA en PB
    for b in boxes:
        x1, y1, x2, y2, z1, z2, m, gr = b
        if gr in ("gal", "pa", "roof") and z1 > zc and z1 < (4.2 if nivel == 1 else 7.0) and (x2 - x1) * (y2 - y1) > 0.8 and m not in ("rail", "glass", "led", "deck"):
            if nivel == 2 and gr == "pa": continue
            h.rect(x1, y1, x2, y2, w=0.12, c="#333", dash="1.4 0.9")
    # muebles y equipamiento vistos (bajo el corte)
    for b in boxes:
        x1, y1, x2, y2, z1, z2, m, gr = b
        if gr == "furn" and (z1 < S1 - 0.3) == (nivel == 1) and z2 - z1 > 0.03:
            h.rect(x1, y1, x2, y2, w=0.1, c="#666")
        if gr in grupos and m in ("wood", "white", "steel", "fab", "sofa", "bed", "top", "dark") and z1 >= f0 - 0.1 and z1 < zc and z2 - z1 > 0.15 and not (z1 < zc < z2 and m == "wood"):
            h.rect(x1, y1, x2, y2, w=0.1, c="#666")
        if gr in grupos and m == "wood" and z1 < zc < z2:       # placares cortados
            h.rect(x1, y1, x2, y2, w=0.18); h.line(x1, y1, x2, y2, 0.08, "#555"); h.line(x1, y2, x2, y1, 0.08, "#555")
    # escalera: pedadas, zanca, flecha SUBE
    pz = [b for b in boxes if b[7] == "pb" and (b[6] == "tread" or (b[6] == "wood" and b[5] - b[4] <= 0.13 and b[5] > 0.2 and 1.0 <= b[0] <= 3.0 and 7.4 <= b[1] <= 11))]
    for x1, y1, x2, y2, z1, z2, m, gr in pz:
        h.rect(x1, y1, x2, y2, fill="#fff", w=0.15, dash="1 0.6" if (nivel == 1 and z2 > zc + 0.25) else None)
    pz.sort(key=lambda b: b[5])
    if pz:
        pts = [((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) for b in pz if (b[2]-b[0])*(b[3]-b[1]) < 1.2]
        if len(pts) > 1:
            d = " ".join(f"{'M' if i == 0 else 'L'}{X(x):.2f},{Y(y):.2f}" for i, (x, y) in enumerate(pts))
            h.add(f'<path d="{d}" fill="none" stroke="#000" stroke-width="0.2" marker-end="url(#fl)"/>')
            h.add(f'<circle cx="{X(pts[0][0]):.2f}" cy="{Y(pts[0][1]):.2f}" r="0.7" fill="#000"/>')
            h.text(pts[0][0], pts[0][1] - 0.45, "SUBE", 1.7, "700")
            # línea de corte de la escalera en PB
            if nivel == 1:
                i = next((j for j, b in enumerate(pz) if b[5] > zc), None)
                if i is not None:
                    b = pz[i]; h.line(b[0] - 0.1, b[1] - 0.1, b[2] + 0.1, b[3] + 0.1, 0.25)
    # muros cortados
    for b in boxes:
        x1, y1, x2, y2, z1, z2, m, gr = b
        if gr in grupos and m in SOLID and z1 < zc < z2 and (x2 - x1) > 0.005 and (y2 - y1) > 0.005:
            if gr == "ext" and m not in ("piedra", "anth"): continue
            h.rect(x1, y1, x2, y2, fill="url(#piedra)" if m == "piedra" else "#000", w=0.12 if m == "piedra" else 0)
        if gr in grupos and m == "rail" and z1 < zc < z2:
            h.rect(x1, y1, x2, y2, fill="#fff", w=0.15)
    # aberturas: ventanas, paños, puertas con barrido; códigos y planilla
    tipos, cods = {}, {"v": "V", "p": "V", "d": "P", "D": "PE"}
    for wl in g["wall"]:
        if wl["g"] != ("pb" if nivel == 1 else "pa"): continue
        c, t, dr = wl["c"], wl["t"], wl["dir"]
        for oa, ob, s_, hd, k in wl["ops"]:
            if k == "o": continue
            P = (lambda u, v: (u, c + v)) if dr == "x" else (lambda u, v: (c + v, u))
            W = ob - oa
            key = (cods[k], round(W, 2), round(hd - s_, 2), round(s_ - f0, 2) if k in "vp" else 0)
            tipos.setdefault(key, []).append(1); code = key
            (cx, cy) = P((oa + ob) / 2, 0)
            if k in "vp":
                alta = s_ >= zc
                a1, a2 = P(oa, -t / 2), P(ob, t / 2)
                h.rect(a1[0], a1[1], a2[0], a2[1], fill="#fff", w=0.15, dash="0.8 0.5" if alta else None)
                for v in (-0.03, 0.03):
                    p1, p2 = P(oa, v), P(ob, v); h.line(p1[0], p1[1], p2[0], p2[1], 0.1, "#000", "0.8 0.5" if alta else None)
            else:
                a1, a2 = P(oa, -t / 2), P(ob, t / 2)
                h.rect(a1[0], a1[1], a2[0], a2[1], fill="#fff", w=0)
                op = wl["open"] if wl["open"] is not None else (-1.25 if k == "d" else -1.0)
                sg = 1 if op > 0 else -1
                base = 0 if dr == "x" else math.pi / 2
                hx, hy = P(oa, 0); ang = base + sg * math.pi / 2
                ex, ey = hx + W * math.cos(ang), hy + W * math.sin(ang)
                bx, by = P(ob, 0)
                h.line(hx, hy, ex, ey, 0.22)
                sweep = 0 if sg > 0 else 1
                h.add(f'<path d="M{X(bx):.2f},{Y(by):.2f} A{W*K:.2f},{W*K:.2f} 0 0 {sweep} {X(ex):.2f},{Y(ey):.2f}" fill="none" stroke="#000" stroke-width="0.1" stroke-dasharray="0.8 0.5"/>')
            wl.setdefault("_c", []).append((key, cx, cy, dr, t))
    # numerar tipos
    orden = sorted(tipos, key=lambda k: (k[0], -k[1], -k[2]))
    num = {k: f"{k[0]}{i+1}" for i, k in enumerate([k for k in orden if k[0] == "V"])}
    num.update({k: f"{k[0]}{i+1}" for i, k in enumerate([k for k in orden if k[0] != "V"])})
    for wl in g["wall"]:
        for key, cx, cy, dr, t in wl.pop("_c", []):
            dx, dy = (0, 0.42) if dr == "x" else (0.42, 0)
            h.add(f'<ellipse cx="{X(cx+dx):.2f}" cy="{Y(cy+dy)-0.55:.2f}" rx="2.1" ry="1.05" fill="#fff" stroke="#000" stroke-width="0.12"/>')
            h.text(cx + dx, cy + dy - 0.13, num[key], 1.35, "700")
    # locales: nombre, superficie, medidas libres, nivel y altura
    solid = [b for b in boxes if b[7] in grupos and b[6] in SOLID | {"wood", "glass"} and b[4] < zc + 0.6 and b[5] > zc - 0.6]
    def ray(cx, cy, dx, dy):
        best = 99
        for x1, y1, x2, y2, *_ in solid:
            if dx and y1 <= cy <= y2:
                d = (x1 - cx) if dx > 0 else (cx - x2)
                if d > 0.02: best = min(best, d)
            if dy and x1 <= cx <= x2:
                d = (y1 - cy) if dy > 0 else (cy - y2)
                if d > 0.02: best = min(best, d)
        return best
    altura = {1: {"Living": g["C1"] * 0 + 5.85, "Galería": 2.80, "Cochera": 2.70, "Zaguán": 2.85}, 2: {}}
    for nm, lv, rs, k in g["rooms"]:
        if lv != nivel: continue
        area = sum((r[2] - r[0]) * (r[3] - r[1]) for r in rs)
        r = max(rs, key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
        cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
        if nm == "Living": cx, cy = r[2] - 1.0, r[1] + 1.1
        if k in "cs" and nm not in ("Doble altura",):
            # medidas libres entre caras de muros, medidas sobre la recta del centro
            xa, xb, ya, yb = ray(cx, cy, -1, 0), ray(cx, cy, 1, 0), ray(cx, cy, 0, -1), ray(cx, cy, 0, 1)
            if xa < 15 and xb < 15 and ya < 15: h.cota(cx - xa, cx + xb, cy - ya + 0.3, True)
            if ya < 15 and yb < 15 and xa < 15: h.cota(cy - ya, cy + yb, cx - xa + 0.3, False, off=-0.2)
        if k == "v":
            h.text(cx, cy + 0.2, "VACÍO", 2.0, "700"); h.text(cx, cy - 0.25, "doble altura h 5,85", 1.6); continue
        h.text(cx, cy + 0.32, nm.upper(), 2.1 if len(nm) < 11 else 1.6, "700")
        h.text(cx, cy - 0.05, f"{n2(area)} m²" + ("" if k == "c" else " · semicub." if k == "s" else " · descub."), 1.6)
        hh = altura[nivel].get(nm, (g["C1"] - g["FL"]) if nivel == 1 else 2.65)
        npt = n2(f0) if k == "c" or nivel == 2 else ("0,00" if nm != "Galería" else n2(f0))
        h.text(cx, cy - 0.32, f"NPT +{npt}" + (f" · h {n2(hh)}" if k in "cs" else ""), 1.4)
    # cotas exteriores: cadena de ejes y total
    ws = [w for w in g["wall"] if w["g"] == ("pb" if nivel == 1 else "pa") and w["t"] >= 0.11]
    xs = [w["c"] for w in ws if w["dir"] == "y"] + [w[k] for w in ws if w["dir"] == "x" for k in ("a", "b")]
    ys = [w["c"] for w in ws if w["dir"] == "x"] + [w[k] for w in ws if w["dir"] == "y" for k in ("a", "b")]
    yb_ = min(ys) - 1.6
    wx = cadena(h, xs, yb_, True); h.cota(min(wx), max(wx), yb_ - 0.7, True)
    xl = -0.4 if nivel == 2 else -0.45
    wy = cadena(h, ys, max(xl, 0.15) if False else 0.45, False); h.cota(min(wy), max(wy), -0.25, False)
    if nivel == 1:
        h.cota(max(wx), FR, 3.6, True, t="3,00 (retiro mín.)"); h.cota(0, min(wx), yb_ + 0.4, True)
        h.cota(0, 3.0, 2.3, False, t="3,00"); h.cota(max(wy), FO, 2.5, False)
    # norte y escala
    h.add(f'<g transform="translate(180 60) rotate(-13)"><circle r="7" fill="none" stroke="#000" stroke-width="0.25"/>'
          f'<path d="M0,-7 L2.4,4 L0,2 L-2.4,4 Z" fill="#000"/><text y="-8.5" font-size="3" font-weight="700" text-anchor="middle">N</text></g>')
    for i in range(5):
        h.rect(i, -3.4, i + 1, -3.2, fill="#000" if i % 2 == 0 else "#fff", w=0.12)
    h.text(0, -3.9, "0", 1.5); h.text(5, -3.9, "5 m", 1.5); h.text(2.5, -2.8, "Escala 1:100", 1.6, "600")
    return h, num, tipos

DEFS = ('<defs><pattern id="semi" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<line x1="0" y1="0" x2="0" y2="1.6" stroke="#000" stroke-width="0.07"/></pattern>'
        '<pattern id="piedra" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<rect width="1.2" height="1.2" fill="#fff"/><line x1="0" y1="0" x2="0" y2="1.2" stroke="#000" stroke-width="0.25"/></pattern>'
        '<marker id="fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>')

def hoja(g, nivel, esc2, idx, total):
    h, num, tipos = plano(g, nivel)
    sup = g["sup"]; o = g["opc"]
    rooms = [r for r in g["rooms"]]
    semi = sum((r[2]-r[0])*(r[3]-r[1]) for nm, lv, rs, k in rooms if k == "s" and nm != "Patio-tendedero" for r in rs)
    gal = sum((r[2]-r[0])*(r[3]-r[1]) for nm, lv, rs, k in rooms if nm == "Galería" for r in rs)
    coch = sum((r[2]-r[0])*(r[3]-r[1]) for nm, lv, rs, k in rooms if nm == "Cochera" for r in rs)
    ter = sup["ter"]; tot = sup["tot"]
    fos = (sup["pb"] + gal) / LOTE
    if 139 <= tot <= 140.05: alt, fin = "I (140 m²)", tot
    elif 120 <= tot < 139: alt, fin = "II (120 m²)", 120
    else: alt, fin = "a definir", min(tot, 140)
    R = 205   # columna derecha (mm)
    tx = []
    def T(y, t, fs=2.2, w="400"): tx.append(f'<text x="{R}" y="{y}" font-size="{fs}" font-weight="{w}">{html.escape(t)}</text>')
    y = 30
    T(y, "CASA P20 · BARRIO LAS PALMAS", 3.4, "700"); y += 5
    T(y, "Cruz de Piedra, Maipú, Mendoza · Mz. P lote 20", 2.1); y += 7
    T(y, ("PLANTA BAJA" if nivel == 1 else "PLANTA ALTA") + " · ESC. 1:100", 3.0, "700"); y += 5
    T(y, f"Variante: {NOM_ESC[esc2]}", 2.1); y += 4
    T(y, f"Comedor {o['com']} · cochera {o['coc']} · lavandería {o['lav']} · suite {o['sui']}", 1.8); y += 8
    T(y, "SUPERFICIES (por ejes de muros)", 2.4, "700"); y += 4.5
    filas = [("Cubierta planta baja", sup["pb"]), ("Cubierta planta alta", sup["pa"]), ("TOTAL CUBIERTO", tot),
             ("Semicubierta (galería, cochera, zaguán)", semi), ("Terraza descubierta (PA)", ter)]
    for nm, v in filas:
        tx.append(f'<text x="{R}" y="{y}" font-size="2.1" font-weight="{"700" if "TOTAL" in nm else "400"}">{nm}</text>'
                  f'<text x="{R+82}" y="{y}" font-size="2.1" text-anchor="end">{n2(v)} m²</text>'); y += 3.8
    y += 2
    T(y, "FOS (PB + galería) / lote", 2.1); tx.append(f'<text x="{R+82}" y="{y}" font-size="2.1" text-anchor="end">{n2(fos)} (máx. 0,50)</text>'); y += 3.8
    T(y, f"IPV Construyo mi Casa · Alternativa {alt}", 2.1, "700"); y += 3.8
    T(y, f"Financia IPV ≈ {n2(fin)} m² · fondos propios ≈ {n2(max(0, tot - fin))} m² + cochera {n2(coch)} m²", 1.8); y += 8
    # planilla de aberturas
    T(y, "PLANILLA DE ABERTURAS (de esta planta)", 2.4, "700"); y += 4.5
    T(y, "Cód.   Tipo                          Ancho × Alto     Antepecho   Cant.", 1.8, "600"); y += 3.4
    nomt = {"V": "Ventana / paño vidriado", "P": "Puerta interior", "PE": "Puerta exterior"}
    for k in sorted(num, key=lambda k: (k[0] != "V", int(num[k].lstrip("PEV")))):
        tx.append(f'<text x="{R}" y="{y}" font-size="1.8">{num[k]}</text><text x="{R+9}" y="{y}" font-size="1.8">{nomt[k[0]]}</text>'
                  f'<text x="{R+54}" y="{y}" font-size="1.8" text-anchor="end">{n2(k[1])} × {n2(k[2])}</text>'
                  f'<text x="{R+68}" y="{y}" font-size="1.8" text-anchor="end">{n2(k[3]) if k[0]=="V" else "—"}</text>'
                  f'<text x="{R+80}" y="{y}" font-size="1.8" text-anchor="end">{len(tipos[k])}</text>'); y += 3.1
    y += 6
    T(y, "REFERENCIAS", 2.4, "700"); y += 4.5
    for t in ["■ Muro cortado (h 1,20 sobre el piso)", "▨ Muro de piedra", "▧ Superficie semicubierta",
              "┅ Proyección superior (techos, voladizos)", "⌒ Barrido de puertas", "● SUBE: 18 alzadas de 17,8 cm",
              "NPT: nivel de piso terminado (vereda ±0,00)", "h: altura libre de piso a cielorraso",
              "Cotas en metros. Interiores: medidas libres", "Exteriores: entre ejes de muros"]:
        T(y, t, 1.9); y += 3.4
    y += 4
    T(y, "Anteproyecto para discusión: no apto para obra.", 1.9, "600"); y += 3.4
    T(y, "Requiere cálculo estructural sismorresistente y la firma", 1.9); y += 3.4
    T(y, "de un profesional matriculado.", 1.9); y += 3.4
    T(398, f"Lámina {idx}/{total} · {datetime.date.today().strftime('%d/%m/%Y')}", 2.0)
    marco = '<rect x="8" y="8" width="281" height="404" fill="none" stroke="#000" stroke-width="0.5"/><line x1="200" y1="8" x2="200" y2="412" stroke="#000" stroke-width="0.3"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="420mm" viewBox="0 0 297 420" font-family="Arial, Helvetica, sans-serif">'
            f'{DEFS}<rect width="297" height="420" fill="#fff"/>{marco}<g>{"".join(h.e)}</g>{"".join(tx)}</svg>')

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    q = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--q=")), "")
    escs = args or ["u", "abierta", "balcon", "recta"]
    OUT.mkdir(exist_ok=True)
    svgs = []
    for i, e in enumerate(escs):
        g = geo(f"esc2={e}&{q}")
        for nv in (1, 2):
            s = hoja(g, nv, e, len(svgs) + 1, len(escs) * 2)
            f = OUT / f"plano_{e}_{'pb' if nv == 1 else 'pa'}.svg"; f.write_text(s); svgs.append(f)
            print("ok", f.name)
    pag = "".join(f'<div class="p">{f.read_text()}</div>' for f in svgs)
    hp = OUT / "planos.html"
    hp.write_text(f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{{size:297mm 420mm;margin:0}}body{{margin:0}}.p{{page-break-after:always;width:297mm;height:420mm}}</style></head><body>{pag}</body></html>')
    pdf = OUT / "Planos_P20.pdf"
    subprocess.run(["google-chrome", "--headless=new", "--no-pdf-header-footer", f"--print-to-pdf={pdf}", f"file://{hp}"], capture_output=True, timeout=120)
    print("pdf", pdf)

if __name__ == "__main__":
    main()
