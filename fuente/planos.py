#!/usr/bin/env python3
"""Planos de arquitectura 2D de la casa P20 (blanco y negro, estilo CAD, A3 apaisado).
Toda la geometría (muros, aberturas, alturas, niveles, locales y superficies) sale del modelo 3D
(3d/index.html?shot&geo&<opciones> -> window.__GEO), leída con el driver fuente/cdp.mjs.

Uso:  python3 fuente/planos.py [--q="com=comp&coc=bahia&..."] [--geo=archivo.json] [--guardar-geo=archivo.json]
Salida: planos/v11_LXX_*.svg (una por lámina), planos/v11_laminas.html y planos/Casa_P20_planos_v11.pdf
"""
import sys, json, html, math, subprocess, pathlib, datetime
import numpy as np

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
OUT = RAIZ / "planos"
FR, FO, LOTE = 17.21, 30.38, 522.68
RET = {"fr": 3.0, "o": 1.0, "e": 3.0, "fo": 1.5}
Q_DEF = "com=comp&coc=bahia&lav=placard&pat=medio&sui=actual&bal=base&esc=no&esc2=abierta"
VER = "v11"
PW, PH = 420.0, 297.0                       # A3 apaisado (mm)
SOLID = {"int", "rev", "piedra", "anth", "metal", "perg", "slat"}
STAIR = {"escalon", "descanso", "zanca", "contrahuella"}
TECHO = {"roofTop", "pisoInt", "anth", "deck", "rev", "dark"}
PISO = {"pisoInt", "pisoExt", "deck", "walk"}
TIPOS = {"V": "Ventana", "VP": "Paño vidriado", "PV": "Puerta-ventana corrediza", "PE": "Puerta exterior",
         "P": "Puerta placa abatible", "PC": "Puerta corrediza"}
ORD = list(TIPOS)


def n2(v): return f"{v:.2f}".replace(".", ",")
def n1(v): return f"{v:.1f}".replace(".", ",")
def nv(v): return ("±" if abs(v) < 0.005 else "+" if v > 0 else "−") + n2(abs(v))
def esc(t): return html.escape(str(t), quote=True)


def cargar_geo(q):
    jobs = [{"url": f"file://{RAIZ}/3d/index.html?shot&geo&{q}", "wait": "!!window.__GEO", "expr": "JSON.stringify(window.__GEO)"}]
    r = subprocess.run(["node", str(AQUI / "cdp.mjs")], input=json.dumps(jobs), capture_output=True, text=True, timeout=300)
    d = json.loads(r.stdout.splitlines()[0])
    if not d["ok"]: sys.exit("no se pudo leer la geometría: " + d["error"])
    return json.loads(d["value"])


# ================================================================================================ modelo
class B:
    __slots__ = ("x1", "y1", "x2", "y2", "z1", "z2", "m", "g", "tag")
    def __init__(s, b):
        s.x1, s.y1, s.x2, s.y2, s.z1, s.z2, s.m, s.g = b[:8]; s.tag = b[8] if len(b) > 8 else None
    def en(s, x, y, e=0.0): return s.x1 - e <= x <= s.x2 + e and s.y1 - e <= y <= s.y2 + e


class Casa:
    def __init__(s, g):
        s.g = g; s.FL, s.S1, s.C1, s.C2 = g["FL"], g["S1"], g["C1"], g["C2"]
        s.box = [B(b) for b in g["box"]]; s.walls = g["wall"]; s.rooms = g["rooms"]; s.sup = g["sup"]; s.opc = g["opc"]
        s.ab = s._aberturas()
        tr = sorted([b for b in s.box if b.tag in ("escalon", "descanso") and b.g == "pb"], key=lambda b: b.z2)
        s.tr = tr
        if tr:
            zs = [s.FL] + [b.z2 for b in tr] + [s.S1]
            esc_ = [b for b in tr if b.tag == "escalon"]
            cen = [((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2) for b in esc_]
            peds = [math.hypot(c2[0] - c1[0], c2[1] - c1[1]) for c1, c2 in zip(cen, cen[1:])]
            peds = [p for p in peds if p < 0.4]
            anch = [min(b.x2 - b.x1, b.y2 - b.y1) if (b.x2 - b.x1) < 0.6 or (b.y2 - b.y1) < 0.6 else 0 for b in esc_]
            anch = [max(b.x2 - b.x1, b.y2 - b.y1) for b in esc_]
            s.esc = dict(n=len(zs) - 1, alz=(zs[-1] - zs[0]) / (len(zs) - 1), ped=sum(peds) / len(peds), ancho=min(anch))
    def piso(s, lv): return s.FL if lv == 1 else s.S1
    def zc(s, lv): return s.piso(lv) + 1.2
    def grupos(s, lv): return {"pb", "gal", "ext"} if lv == 1 else {"pa", "gal"}
    def rooms_lv(s, lv, kinds="csdv"): return [(nm, rs, k) for nm, l, rs, k in s.rooms if l == lv and k in kinds]
    def room_at(s, lv, x, y, kinds="csdv"):
        best = None
        for nm, rs, k in s.rooms_lv(lv, kinds):
            for r in rs:
                if r[0] - 1e-6 <= x <= r[2] + 1e-6 and r[1] - 1e-6 <= y <= r[3] + 1e-6:
                    if best is None or (k == "c" and best[1] != "c"): best = (nm, k)
        return best
    def cortados(s, lv):
        z = s.zc(lv)
        return [b for b in s.box if b.g in s.grupos(lv) and b.z1 < z < b.z2 and b.m in SOLID and b.tag not in STAIR
                and not (b.g == "ext" and b.m not in ("piedra", "anth"))]
    def techo(s, lv, x, y, zmax=99):
        f = s.piso(lv); z = None
        for b in s.box:
            if b.g in ("pb", "pa", "roof", "gal") and (b.m in TECHO or b.tag == "descanso") and b.x1 < x < b.x2 and b.y1 < y < b.y2 and f + 1.8 < b.z1 < zmax \
                    and b.z2 - b.z1 < 1.1 and b.x2 - b.x1 > 0.3 and b.y2 - b.y1 > 0.3:
                z = b.z1 if z is None else min(z, b.z1)
        return z
    def npt(s, lv, x, y):
        f = s.piso(lv); z = 0.0 if lv == 1 else None
        for b in s.box:
            if b.m in PISO and b.g != "furn" and b.en(x, y, -0.01) and b.z2 <= f + 0.3 and b.z2 > f - 0.6:
                z = b.z2 if z is None else max(z, b.z2)
        return z if z is not None else f
    def altura(s, lv, rs, k="c"):
        """Alturas libres (piso terminado a cielorraso / techo) que ocupan ≥ 15 % del local."""
        vals = []
        for r in rs:
            for x in np.arange(r[0] + 0.15, r[2] - 0.1, 0.3):
                for y in np.arange(r[1] + 0.15, r[3] - 0.1, 0.3):
                    t = s.techo(lv, x, y, s.piso(lv) + 4.0 if k == "s" else 99)
                    if t is not None: vals.append(round((t - s.npt(lv, x, y)) * 20) / 20)
        if not vals: return []
        u = sorted(set(vals))
        return [v for v in u if vals.count(v) >= 0.15 * len(vals)] or [max(set(vals), key=vals.count)]
    def area(s, rs): return sum((r[2] - r[0]) * (r[3] - r[1]) for r in rs)
    def _aberturas(s):
        out = []
        for w in s.walls:
            lv = 1 if w["g"] in ("pb", "gal", "ext") else 2; f = s.piso(lv)
            for op in w["ops"]:
                oa, ob, sl, hd, k = op[:5]; fl = op[5] if len(op) > 5 else ""
                if k == "o": continue
                if k == "p": k = "pc" if sl <= f + 0.06 else "p"
                cod = {"v": "V", "p": "VP", "pc": "PV", "d": "P", "D": "PE", "c": "PC"}[k]
                key = (cod, round(ob - oa, 2), round(hd - sl, 2), round(max(sl - f, 0), 2), fl == "op")
                out.append(dict(w=w, lv=lv, oa=oa, ob=ob, sl=sl, hd=hd, k=k, cod=cod, key=key, op=fl == "op", f=f))
        keys = sorted(set(a["key"] for a in out), key=lambda k: (ORD.index(k[0]), -k[1], -k[2], k[3], k[4]))
        cnt, s.num = {}, {}
        for k in keys: cnt[k[0]] = cnt.get(k[0], 0) + 1; s.num[k] = f"{k[0]}{cnt[k[0]]}"
        for a in out: a["n"] = s.num[a["key"]]
        return out
    @staticmethod
    def P(w, u, v): return (u, w["c"] + v) if w["dir"] == "x" else (w["c"] + v, u)
    def lados(s, a):
        w = a["w"]; u = (a["oa"] + a["ob"]) / 2; e = w["t"] / 2 + 0.3
        return s.room_at(a["lv"], *s.P(w, u, e)), s.room_at(a["lv"], *s.P(w, u, -e))
    def abre(s, a):
        op = a["w"].get("open")
        if a["k"] == "D" and op is None:
            p, m = s.lados(a); return 1 if (p and p[1] == "c") else -1
        if op is None: op = -1.25
        return 1 if op > 0 else -1


# ================================================================================================ dibujo
def tw(t, fs, bold=False):
    w = 0
    for ch in str(t):
        w += 0.68 if ch.isupper() else 0.56 if ch.isdigit() else 0.3 if ch in " ,.;:·'|()-/" else 0.6 if ch in "m²×" else 0.52
    return w * fs * (1.07 if bold else 1.0)


class Vista:
    """Modelo (m) -> hoja (mm). rot=True gira el dibujo 90° en sentido horario (el norte queda a la derecha)."""
    def __init__(s, ox, oy, k, rot=False): s.ox, s.oy, s.k, s.rot = ox, oy, k, rot
    def __call__(s, x, y):
        return (s.ox + y * s.k, s.oy + x * s.k) if s.rot else (s.ox + x * s.k, s.oy - y * s.k)
    def rect(s, x1, y1, x2, y2):
        a, b = s(x1, y1), s(x2, y2)
        return min(a[0], b[0]), min(a[1], b[1]), abs(b[0] - a[0]), abs(b[1] - a[1])


class Hoja:
    def __init__(s, nombre, titulo):
        s.nombre, s.titulo = nombre, titulo; s.e = []; s.tb = []; s.choques = []; s.nclip = 0
    def add(s, t): s.e.append(t)
    def L(s, p, q, w=0.13, dash=None, c="#000", cap=""):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        s.add(f'<line x1="{p[0]:.2f}" y1="{p[1]:.2f}" x2="{q[0]:.2f}" y2="{q[1]:.2f}" stroke="{c}" stroke-width="{w}"{d}{cap}/>')
    def PL(s, pts, w=0.13, fill="none", dash=None, close=False, extra=""):
        d = " ".join(f"{'M' if i == 0 else 'L'}{x:.2f},{y:.2f}" for i, (x, y) in enumerate(pts)) + (" Z" if close else "")
        dd = f' stroke-dasharray="{dash}"' if dash else ""
        s.add(f'<path d="{d}" fill="{fill}" stroke="{"#000" if w else "none"}" stroke-width="{w}"{dd}{extra}/>')
    def R(s, x, y, w, h, lw=0.13, fill="none", dash=None, extra=""):
        dd = f' stroke-dasharray="{dash}"' if dash else ""
        st = f'stroke="#000" stroke-width="{lw}"' if lw else 'stroke="none"'
        s.add(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{fill}" {st}{dd}{extra}/>')
    def bbox(s, x, y, t, fs, anchor, rot, bold):
        w = tw(t, fs, bold); a = {"start": 0, "middle": -w / 2, "end": -w}[anchor]
        pts = [(a, -0.74 * fs), (a + w, -0.74 * fs), (a, 0.2 * fs), (a + w, 0.2 * fs)]
        c, sn = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        P = [(x + u * c - v * sn, y + u * sn + v * c) for u, v in pts]
        return (min(p[0] for p in P), min(p[1] for p in P), max(p[0] for p in P), max(p[1] for p in P))
    def libre(s, bb, pad=0.35):
        return all(bb[2] + pad <= o[0] or o[2] + pad <= bb[0] or bb[3] + pad <= o[1] or o[3] + pad <= bb[1] for o in s.tb)
    def T(s, x, y, t, fs=2.0, w="400", anchor="middle", rot=0.0, alts=(), halo=False, reg=True, clase=""):
        bold = int(w) >= 600; pos = None
        for dx, dy in [(0, 0)] + list(alts):
            bb = s.bbox(x + dx, y + dy, t, fs, anchor, rot, bold)
            if not reg or s.libre(bb): pos = (x + dx, y + dy); break
        if pos is None:
            pos = (x, y); bb = s.bbox(x, y, t, fs, anchor, rot, bold); s.choques.append(t)
        if reg: s.tb.append(bb)
        r = f' transform="rotate({rot:.1f} {pos[0]:.2f} {pos[1]:.2f})"' if rot else ""
        h = ' stroke="#fff" stroke-width="0.55" paint-order="stroke" stroke-linejoin="round"' if halo else ""
        s.add(f'<text x="{pos[0]:.2f}" y="{pos[1]:.2f}" font-size="{fs}" font-weight="{w}" text-anchor="{anchor}"{r}{h}>{esc(t)}</text>')
        return pos
    def ocupar(s, x1, y1, x2, y2): s.tb.append((x1, y1, x2, y2))
    def clip(s, x, y, w, h):
        s.nclip += 1; i = f"c{s.nclip}"
        s.add(f'<clipPath id="{i}"><rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}"/></clipPath><g clip-path="url(#{i})">')
    def svg(s):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{PW}mm" height="{PH}mm" viewBox="0 0 {PW} {PH}" '
                f'font-family="Arial, \'Liberation Sans\', Helvetica, sans-serif">{DEFS}<rect width="{PW}" height="{PH}" fill="#fff"/>'
                + "".join(s.e) + "</svg>")


DEFS = ('<defs><pattern id="h45" width="1" height="1" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<rect width="1" height="1" fill="#fff"/><line x1="0" y1="0" x2="0" y2="1" stroke="#000" stroke-width="0.22"/></pattern>'
        '<pattern id="cub" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
        '<line x1="0" y1="0" x2="0" y2="1.4" stroke="#000" stroke-width="0.12"/></pattern>'
        '<pattern id="semi" width="1.4" height="1.4" patternUnits="userSpaceOnUse">'
        '<circle cx="0.7" cy="0.7" r="0.13" fill="#000"/></pattern>'
        '<pattern id="vid" width="1.2" height="1.2" patternUnits="userSpaceOnUse" patternTransform="rotate(60)">'
        '<line x1="0" y1="0" x2="0" y2="1.2" stroke="#000" stroke-width="0.06"/></pattern>'
        '<marker id="fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1 L10,5 L0,9 z"/></marker></defs>')


def ang_legible(p, q):
    a = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
    if a > 90.01: a -= 180
    if a <= -90.01: a += 180
    return a


def cota(h, v, p1, p2, t=None, lado=1, fs=1.6, ext=None, mover=True):
    """Cota alineada entre dos puntos del modelo. ext: puntos del modelo desde donde salen las líneas de extensión."""
    P1, P2 = v(*p1), v(*p2); L = math.dist(P1, P2)
    if L < 0.8: return
    t = t or n2(math.dist(p1, p2))
    if ext:
        for e, P in zip(ext, (P1, P2)):
            if e is None: continue
            E = v(*e); d = math.dist(E, P)
            if d > 1.2:
                u = ((P[0] - E[0]) / d, (P[1] - E[1]) / d)
                h.L((E[0] + u[0] * 0.8, E[1] + u[1] * 0.8), (P[0] + u[0] * 1.0, P[1] + u[1] * 1.0), 0.07)
    h.L(P1, P2, 0.1)
    u = ((P2[0] - P1[0]) / L, (P2[1] - P1[1]) / L)
    for P in (P1, P2):
        dx, dy = (u[0] - u[1]) * 0.6, (u[1] + u[0]) * 0.6
        h.L((P[0] - dx, P[1] - dy), (P[0] + dx, P[1] + dy), 0.3)
    a = ang_legible(P1, P2); ar = math.radians(a)
    n = (math.sin(ar), -math.cos(ar)); M = ((P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2)
    off = 0.6 if lado > 0 else -(0.6 + fs * 0.74)
    x, y = M[0] + n[0] * off, M[1] + n[1] * off
    alts = []
    if mover:
        w = tw(t, fs); dl = L / 2 + w / 2 + 1.0; uu = (math.cos(ar), math.sin(ar))
        o2 = -(1.2 + fs * 0.74) if lado > 0 else 1.2 + fs * 0.74
        for d in (dl, -dl, dl + w + 0.8, -dl - w - 0.8):
            alts.append((uu[0] * d, uu[1] * d))
        alts += [(n[0] * (o2 - off) * 1.0, n[1] * (o2 - off))]
        for k in (1.9, 3.8):
            alts += [(n[0] * k * (1 if lado > 0 else -1), n[1] * k * (1 if lado > 0 else -1))]
    h.T(x, y, t, fs, rot=a, alts=alts, halo=True)


def cadena(h, v, vals, at, horiz, lado, ext_at=None, minseg=0.04):
    vs = sorted(vals); w = [vs[0]]
    for x in vs[1:]:
        if x - w[-1] > minseg: w.append(x)
    for a, b in zip(w, w[1:]):
        if horiz: cota(h, v, (a, at), (b, at), lado=lado, ext=[(a, ext_at), (b, ext_at)] if ext_at is not None else None)
        else: cota(h, v, (at, a), (at, b), lado=lado, ext=[(ext_at, a), (ext_at, b)] if ext_at is not None else None)
    return w


def etiqueta(h, x, y, t, fs=1.7):
    """Código de abertura en un rectángulo redondeado (posición en hoja)."""
    w = tw(t, fs, True) + 1.4
    pos = h.T(x, y + fs * 0.36, t, fs, "700", alts=[(dx, dy) for dx, dy in ((0, -3.2), (0, 3.2), (3.5, 0), (-3.5, 0), (0, -5.5), (0, 5.5), (5, -3), (-5, 3), (5, 3), (-5, -3))])
    t_ = h.e.pop()
    h.add(f'<rect x="{pos[0] - w / 2:.2f}" y="{pos[1] - fs * 1.04:.2f}" width="{w:.2f}" height="{fs * 1.36:.2f}" rx="0.7" fill="#fff" stroke="#000" stroke-width="0.15"/>'); h.add(t_)
    return pos


def flecha_norte(h, x, y, r=6):
    h.add(f'<g transform="translate({x:.2f} {y:.2f}) rotate(-13)"><circle r="{r}" fill="none" stroke="#000" stroke-width="0.25"/>'
          f'<path d="M0,{-r} L{r * 0.35:.2f},{r * 0.6:.2f} L0,{r * 0.3:.2f} Z" fill="#000"/>'
          f'<path d="M0,{-r} L{-r * 0.35:.2f},{r * 0.6:.2f} L0,{r * 0.3:.2f} Z" fill="#fff" stroke="#000" stroke-width="0.2"/></g>')
    h.T(x + 1.4, y - r - 1.4, "N", 3.0, "700")


def escala_grafica(h, x, y, k, metros=5, titulo="Escala 1:100"):
    for i in range(metros):
        h.R(x + i * k, y, k, 1.0, 0.12, "#000" if i % 2 == 0 else "#fff")
    h.T(x, y + 3.6, "0", 1.6); h.T(x + metros * k, y + 3.6, f"{metros} m", 1.6)
    h.T(x, y - 1.2, titulo, 1.8, "700", anchor="start")


# ================================================================================================ planta
def planta(h, v, C, lv, det=False, ventana=None, corte_y=None, cotas_ext=True):
    """Dibuja una planta del nivel lv con la vista v. ventana=(x1,y1,x2,y2) recorta (detalles)."""
    f0, zc = C.piso(lv), C.zc(lv)
    G = C.grupos(lv); lvg = "pb" if lv == 1 else "pa"
    if ventana:
        rx, ry, rw, rh = v.rect(*ventana); h.clip(rx, ry, rw, rh)
    R = lambda b, **k: h.R(*v.rect(b.x1, b.y1, b.x2, b.y2), **k)
    # --- lote, línea municipal (solo en PB general)
    if not det and lv == 1:
        top = 23.0
        h.PL([v(0, top), v(0, 0), v(FR, 0), v(FR, top)], 0.35, dash="5 1 0.8 1")
        for x in (0, FR):      # corte de continuidad del lote
            a, b = v(x - 0.4, top), v(x + 0.4, top); h.L(a, b, 0.13)
        h.T(*v(FR / 2, -0.55), "LÍNEA MUNICIPAL (frente al sur) · VEREDA", 1.7, "700")
        h.T(*v(8.6, top - 0.35), "el lote sigue hasta 30,38 (ver lámina L01)", 1.5)
        h.T(*v(-0.25, 16.0), "Medianera lote 21 (oeste)", 1.5, rot=-90)
        h.T(*v(FR + 0.35, 16.0), "Medianera lote 19 (este)", 1.5, rot=-90)
    # --- exteriores de PB (finos)
    if lv == 1 and not det:
        for b in C.box:
            if b.g != "ext" or b.z2 > 2.5 or b.x1 < -1 or b.x2 > FR + 1 or b.y1 < 0: continue
            if b.m in ("walk", "pisoExt", "dry"): R(b, lw=0.07)
            elif b.m in ("car",): R(b, lw=0.1, dash="0.8 0.6")
            elif b.m == "poolIn":
                R(b, lw=0.25); h.T(*v((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2), f"PILETA {n2(b.x2 - b.x1)} × {n2(b.y2 - b.y1)}", 1.7, "700", halo=True)
    # --- vacíos: cruz
    for nm, rs, k in C.rooms_lv(lv, "v"):
        for r in rs:
            h.L(v(r[0], r[1]), v(r[2], r[3]), 0.1, "1.6 0.8"); h.L(v(r[0], r[3]), v(r[2], r[1]), 0.1, "1.6 0.8")
    # --- proyecciones superiores (trazos) y techos inferiores vistos (PA)
    for b in C.box:
        if b.m in ("led", "glass", "rail", "aber") or b.tag in STAIR: continue
        a = (b.x2 - b.x1) * (b.y2 - b.y1)
        if lv == 1 and b.g in ("pa", "roof", "gal") and zc + 0.4 < b.z1 < C.S1 + 0.3 and b.m in TECHO | {"perg"} and (a > 0.4 or b.m == "perg"):
            R(b, lw=0.1, dash="1.4 0.9")
        if lv == 2:
            if b.g == "roof" and b.z1 > zc and b.m in ("roofTop",) and a > 2: R(b, lw=0.1, dash="1.4 0.9")
            if b.g in ("roof", "gal") and C.S1 - 0.6 < b.z2 <= C.S1 + 0.65 and b.m in ("roofTop", "anth", "perg", "rev") and (a > 0.3 or b.m == "perg"):
                if not C.room_at(2, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, "c"): R(b, lw=0.08)
    # --- muebles y equipamiento (bajo el plano de corte)
    for b in C.box:
        if b.m in SOLID | {"glass", "aber", "pisoInt", "pisoExt", "rug", "led", "tread", "rail", "walk", "deck", "grass", "roofTop", "hedge", "water", "poolIn", "car", "asph"} or b.tag in STAIR: continue
        mine = (b.g == "furn" and (b.z1 < C.S1 - 0.3) == (lv == 1)) or (b.g == lvg) or (lv == 2 and b.g == "gal" and b.z1 > C.S1 - 0.1)
        if not mine or b.z2 - b.z1 < 0.03 or b.z1 > zc or b.z2 < f0 - 0.05: continue
        if b.m == "wood" and b.z1 < zc < b.z2 and b.g != "furn":
            R(b, lw=0.15); h.L(v(b.x1, b.y1), v(b.x2, b.y2), 0.06); h.L(v(b.x1, b.y2), v(b.x2, b.y1), 0.06)
        else: R(b, lw=0.08)
    # --- escalera
    if C.tr:
        corte_i = next((i for i, b in enumerate(C.tr) if b.z2 > zc), None) if lv == 1 else None
        for i, b in enumerate(C.tr):
            alto = lv == 1 and corte_i is not None and i > corte_i
            R(b, lw=0.13, fill="#fff", dash="0.9 0.6" if alto else None)
        for b in C.box:
            if b.tag == "zanca" and (lv == 2 or b.z1 < zc): R(b, lw=0.06)
        cen = [((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2) for b in C.tr]
        pts = [v(*c) for c in cen]
        h.add('<path d="' + " ".join(f"{'M' if i == 0 else 'L'}{x:.2f},{y:.2f}" for i, (x, y) in enumerate(pts))
              + '" fill="none" stroke="#000" stroke-width="0.18" marker-end="url(#fl)"/>')
        h.add(f'<circle cx="{pts[0][0]:.2f}" cy="{pts[0][1]:.2f}" r="0.6" fill="#000"/>')
        if lv == 1:
            b0 = C.tr[0]; p = v(cen[0][0], b0.y1 - 0.25) if not v.rot else v(cen[0][0], b0.y1 - 0.25)
            h.T(p[0], p[1] + 0.6, "SUBE", 1.7, "700", halo=True, alts=[(0, -2.5), (3, 0)])
            if corte_i is not None:
                b = C.tr[corte_i]; m = (b.y1 + b.y2) / 2
                z = [v(b.x1 - 0.08, m - 0.2), v((b.x1 + b.x2) / 2 - 0.08, m - 0.05), v((b.x1 + b.x2) / 2 + 0.08, m + 0.08), v(b.x2 + 0.08, m + 0.25)]
                h.PL(z, 0.3)
        else:
            h.T(*v(cen[-1][0], cen[-1][1] - 0.15), "BAJA", 1.6, "700", halo=True, alts=[(0, 2.5), (0, -2.5)])
        if det:
            for i, (b, c) in enumerate(zip(C.tr, cen)):
                if (not ventana or (ventana[0] < c[0] < ventana[2] and ventana[1] < c[1] < ventana[3])): h.T(*v(c[0] + 0.3, c[1]), str(i + 1) + (" descanso" if b.tag == "descanso" else ""), 1.4)
    # --- muros cortados (poché)
    for b in C.cortados(lv):
        if b.x2 - b.x1 < 0.004 or b.y2 - b.y1 < 0.004: continue
        R(b, lw=0.18 if b.m == "piedra" else 0, fill="url(#h45)" if b.m == "piedra" else "#000")
    for b in C.box:     # barandas cortadas
        if b.g in G and b.m == "rail" and b.z1 < zc < b.z2: R(b, lw=0.12, fill="#fff")
    # --- aberturas
    for a in C.ab:
        if a["lv"] != lv: continue
        w = a["w"]; t = w["t"]; oa, ob = a["oa"], a["ob"]; P = lambda u, vv: v(*C.P(w, u, vv)); W = ob - oa
        alta = a["sl"] > zc
        h.PL([P(oa, -t / 2), P(ob, -t / 2), P(ob, t / 2), P(oa, t / 2)], 0, fill="#fff", close=True)
        if a["k"] in ("v", "p"):
            h.PL([P(oa, -t / 2), P(ob, -t / 2), P(ob, t / 2), P(oa, t / 2)], 0.1, dash="0.8 0.5" if alta else None, close=True)
            for vv in (-0.025, 0.025): h.L(P(oa, vv), P(ob, vv), 0.1, "0.8 0.5" if alta else None)
        elif a["k"] == "pc":            # paño corredizo de paso: dos hojas
            m = (oa + ob) / 2
            h.PL([P(oa, -0.045), P(m + 0.05, -0.045), P(m + 0.05, -0.005), P(oa, -0.005)], 0.12, close=True)
            h.PL([P(m - 0.05, 0.005), P(ob, 0.005), P(ob, 0.045), P(m - 0.05, 0.045)], 0.12, close=True)
            h.L(P(oa, -t / 2), P(oa, t / 2), 0.1); h.L(P(ob, -t / 2), P(ob, t / 2), 0.1)
        elif a["k"] == "c":             # corrediza: hoja que corre por delante del muro
            s_ = 1 if (C.room_at(lv, *C.P(w, (oa + ob) / 2, t / 2 + 0.3), "c") or ("", ""))[0] else -1
            e0, e1 = s_ * (t / 2 + 0.01), s_ * (t / 2 + 0.05)
            h.PL([P(oa - 0.03, e0), P(ob + 0.03, e0), P(ob + 0.03, e1), P(oa - 0.03, e1)], 0.15, fill="#fff", close=True)
            h.L(P(ob + 0.05, (e0 + e1) / 2), P(ob + min(W, 0.6), (e0 + e1) / 2), 0.08, "0.6 0.4")
            p1, p2 = P(oa + W * 0.3, s_ * (t / 2 + 0.14)), P(oa + W * 0.7, s_ * (t / 2 + 0.14))
            h.add(f'<line x1="{p1[0]:.2f}" y1="{p1[1]:.2f}" x2="{p2[0]:.2f}" y2="{p2[1]:.2f}" stroke="#000" stroke-width="0.1" marker-end="url(#fl)" marker-start="url(#fl)"/>')
        else:                           # abatible: hoja + arco de barrido
            sg = C.abre(a)
            Hm = C.P(w, oa, 0)
            nrm = (0, sg) if w["dir"] == "x" else (-sg, 0)
            Em = (Hm[0] + W * nrm[0], Hm[1] + W * nrm[1]); Bm = C.P(w, ob, 0)
            Hp, Ep, Bp = v(*Hm), v(*Em), v(*Bm)
            h.L(Hp, Ep, 0.25)
            cr = (Bp[0] - Hp[0]) * (Ep[1] - Hp[1]) - (Bp[1] - Hp[1]) * (Ep[0] - Hp[0])
            h.add(f'<path d="M{Bp[0]:.2f},{Bp[1]:.2f} A{W * v.k:.2f},{W * v.k:.2f} 0 0 {1 if cr > 0 else 0} {Ep[0]:.2f},{Ep[1]:.2f}" fill="none" stroke="#000" stroke-width="0.09"/>')
    if ventana: h.add("</g>")
    # --- códigos de aberturas
    for a in C.ab:
        if a["lv"] != lv: continue
        w = a["w"]; u = (a["oa"] + a["ob"]) / 2
        if ventana and not (ventana[0] < C.P(w, u, 0)[0] < ventana[2] and ventana[1] < C.P(w, u, 0)[1] < ventana[3]): continue
        p, m = C.lados(a)
        sg = -1 if (p and p[1] == "c" and not (m and m[1] == "c")) else 1
        if a["k"] in ("d", "D"): sg = -C.abre(a)
        if a["k"] in ("d", "D", "c") and w["dir"] == "y": sg = -sg if a["k"] != "c" else sg
        off = w["t"] / 2 + 0.38 * (100 / (v.k * 10))
        etiqueta(h, *v(*C.P(w, u, sg * off)), a["n"], 1.6 if not det else 2.0)
    # --- locales: nombre, superficie, NPT y altura; cotas libres
    cort = [b for b in C.box if b.g in G and b.z1 < zc < b.z2 and (b.m in SOLID | {"glass"}) and b.tag not in STAIR]
    def ray(x, y, dx, dy):
        best = 99
        for b in cort:
            if dx and b.y1 <= y <= b.y2:
                d = (b.x1 - x) if dx > 0 else (x - b.x2)
                if d > 0.01: best = min(best, d)
            if dy and b.x1 <= x <= b.x2:
                d = (b.y1 - y) if dy > 0 else (y - b.y2)
                if d > 0.01: best = min(best, d)
        return best
    fsn = 2.0 if not det else 2.6
    for nm, rs, k in C.rooms_lv(lv):
        r = max(rs, key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
        if ventana and not (ventana[0] < (r[0] + r[2]) / 2 < ventana[2] and ventana[1] < (r[1] + r[3]) / 2 < ventana[3]): continue
        cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
        if k == "v":
            p = v(cx, cy); h.T(p[0], p[1] - 0.6, "VACÍO", fsn, "700", halo=True, alts=[(0, -4), (0, 4)])
            hs = C.altura(1, rs); t = ("doble altura" if nm == "Doble altura" else "hueco de escalera") + (f" · h {n2(max(hs))}" if hs else "")
            h.T(p[0], p[1] + 2.2, t, 1.5, halo=True, alts=[(0, -6.5), (0, 4.5), (0, 8), (0, -10), (10, 2), (-10, 2)]); continue
        if nm == "Escalera" and C.tr: r = min(rs, key=lambda r: r[1]); cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
        area = C.area(rs); npt = C.npt(lv, cx, cy); hs = C.altura(lv, rs, k) if k in "cs" else []
        lin = [(nm.upper(), fsn if tw(nm.upper(), fsn, True) < (r[2] - r[0]) * v.k - 1 else fsn * 0.8, "700"),
               (f"{n2(area)} m²" + ({"c": "", "s": " semicub.", "d": " descub."}[k]), 1.5, "400"),
               (f"NPT {nv(npt)}" + (f" · h {' / '.join(n2(x) for x in hs)}" if hs else ""), 1.4, "400")]
        if nm == "Escalera" and C.tr:
            e = C.esc; lin.insert(1, (f"{e['n']} alz. {n1(e['alz'] * 100)} × {n1(e['ped'] * 100)} cm", 1.4, "600"))
        p0 = v(cx, cy); tot = sum(l[1] * 1.15 for l in lin)
        y0 = p0[1] - tot / 2 + lin[0][1] * 0.8 - (2.0 if k in "cs" and not det else 0)
        cand = [(0, 0), (0, -4), (0, 4), (-5, 0), (5, 0), (0, -7), (0, 7), (-6, -4), (6, 4), (-6, 4), (6, -4), (0, -10), (0, 10)]
        ok = None
        for dx, dy in cand:
            bbs, yy = [], y0 + dy
            for t, fs, wgt in lin:
                bbs.append(h.bbox(p0[0] + dx, yy, t, fs, "middle", 0, wgt == "700")); yy += fs * 1.15
            if all(h.libre(bb) for bb in bbs): ok = (dx, dy); break
        dx, dy = ok or (0, 0)
        if ok is None: h.choques.append(nm)
        yy = y0 + dy
        for t, fs, wgt in lin:
            h.T(p0[0] + dx, yy, t, fs, wgt, halo=True, reg=False); h.tb.append(h.bbox(p0[0] + dx, yy, t, fs, "middle", 0, wgt == "700")); yy += fs * 1.15
        # cotas libres (entre caras) del rectángulo principal
        if k in "cs" and area > 1.2:
            def lib(x, y, dx_, dy_):
                ds = [ray(x + o * dy_, y + o * dx_, dx_, dy_) for o in (-0.3, 0, 0.3)]
                d = min(ds); lim = (r[2] - x if dx_ > 0 else x - r[0]) if dx_ else (r[3] - y if dy_ > 0 else y - r[1])
                return d if d < lim + 0.16 else lim
            xa, xb = lib(cx, cy, -1, 0), lib(cx, cy, 1, 0); ya, yb = lib(cx, cy, 0, -1), lib(cx, cy, 0, 1)
            yl = max(cy - ya + 0.35, min(cy - 0.9, cy + yb - 0.35)) if (r[3] - r[1]) > 1.6 else cy - ya + 0.3
            xl = cx + xb - 0.35
            cota(h, v, (cx - xa, yl), (cx + xb, yl), lado=1, fs=1.5)
            cota(h, v, (xl, cy - ya), (xl, cy + yb), lado=1, fs=1.5)
    # --- cotas exteriores (4 lados) y retiros
    if cotas_ext and not det:
        cb = [b for b in C.cortados(lv) if b.g != "ext" and (lv == 1 or b.g == "pa")]
        bx1, by1 = min(b.x1 for b in cb), min(b.y1 for b in cb); bx2, by2 = max(b.x2 for b in cb), max(b.y2 for b in cb)
        ws = [w for w in C.walls if w["g"] == lvg]
        xw = [w["c"] for w in ws if w["dir"] == "y"]; yw = [w["c"] for w in ws if w["dir"] == "x"]
        def fach(d, lado):
            ww = [w for w in ws if w["dir"] == d]
            c0 = min(w["c"] for w in ww) if lado < 0 else max(w["c"] for w in ww)
            ws_ = [w for w in ww if abs(w["c"] - c0) < 0.6]
            pts = [p for w in ws_ for p in (w["a"], w["b"])] + [p for a in C.ab if a["w"] in ws_ for p in (a["oa"], a["ob"])]
            return pts
        D = [0.9, 1.55, 2.2]
        # sur
        for i, vals in enumerate([fach("x", -1), xw + [bx1, bx2], [bx1, bx2]]):
            if len(vals) > 2 or i == 2: cadena(h, v, vals, by1 - D[i], True, -1, ext_at=by1 - 0.1 if i == 2 else None)
        for i, vals in enumerate([fach("x", 1), xw + [bx1, bx2], [bx1, bx2]]):
            nb = max([by2] + [b.y2 for b in C.box if lv == 2 and b.g == "gal" and b.m == "deck"])
            if len(vals) > 2 or i == 2: cadena(h, v, vals, nb + D[i], True, 1, ext_at=by2 + 0.1 if i == 2 else None)
        for i, vals in enumerate([fach("y", -1), yw + [by1, by2], [by1, by2]]):
            if len(vals) > 2 or i == 2: cadena(h, v, vals, bx1 - D[i] - (1.0 if lv == 1 else 0), False, 1, ext_at=bx1 - 0.1 if i == 2 else None)
        for i, vals in enumerate([fach("y", 1), yw + [by1, by2], [by1, by2]]):
            if len(vals) > 2 or i == 2: cadena(h, v, vals, bx2 + D[i], False, -1, ext_at=bx2 + 0.1 if i == 2 else None)
        if lv == 1:
            fy = min(b.y1 for b in cb if b.g == "pb" and b.m in ("int", "rev", "piedra"))
            cota(h, v, (0, 0.5), (bx1, 0.5), t=f"retiro O {n2(bx1)} (mín. {n2(RET['o'])})", lado=1, fs=1.5)
            cota(h, v, (bx2, 0.5), (FR, 0.5), t=f"retiro E {n2(FR - bx2)} (mín. {n2(RET['e'])})", lado=1, fs=1.5)
            cota(h, v, (-0.6, 0), (-0.6, fy), t=f"frente {n2(fy)} (mín. {n2(RET['fr'])})", lado=1, fs=1.5, ext=[None, (bx1, fy)])
            cota(h, v, (FR + 0.6, 0), (FR + 0.6, by1), t=f"cochera {n2(by1)}", lado=-1, fs=1.5, ext=[None, (bx2, by1)])
    # --- línea de corte A-A
    if corte_y is not None and not det:
        y = corte_y; xa, xb = -0.5 if lv == 1 else 0.3, 12.6
        h.L(v(xa, y), v(xb, y), 0.12, "4 1 0.8 1")
        for x in (xa, xb):
            h.L(v(x, y), v(x + (0.5 if x == xa else -0.5), y), 0.5)
            p = v(x, y + 0.55); q = v(x, y)
            h.add(f'<line x1="{q[0]:.2f}" y1="{q[1]:.2f}" x2="{p[0]:.2f}" y2="{p[1]:.2f}" stroke="#000" stroke-width="0.3" marker-end="url(#fl)"/>')
            c = v(x, y - 0.45); h.add(f'<circle cx="{c[0]:.2f}" cy="{c[1]:.2f}" r="2" fill="#fff" stroke="#000" stroke-width="0.25"/>')
            h.T(c[0], c[1] + 0.8, "A", 2.2, "700", reg=False); h.ocupar(c[0] - 2, c[1] - 2, c[0] + 2, c[1] + 2)


# ================================================================================================ corte / vista
def alzado(h, v, C, ys=None, titulo=""):
    """Corte por el plano y=ys mirando al norte (ys=None: fachada sur, todo visto)."""
    grupos = {"pb", "pa", "roof", "gal"}
    bx = [b for b in C.box if b.g in grupos and b.m not in ("led", "rug", "water") and b.z2 - b.z1 > 0.005]
    if ys is None: vis, cut = bx, []
    else:
        vis = [b for b in bx if b.y1 > ys + 1e-6]
        cut = [b for b in bx if b.y1 <= ys <= b.y2]
    vis.sort(key=lambda b: -b.y1)
    for b in vis:
        x, y, w, hh = v.rect(b.x1, b.z1, b.x2, b.z2)
        if w < 0.05 and hh < 0.05: continue
        h.R(x, y, w, hh, 0.08 if b.m not in ("int", "rev", "piedra", "roofTop") else 0.13,
            fill="url(#vid)" if b.m == "glass" else "url(#h45)" if (b.m == "piedra" and ys is None) else "#fff")
    for b in cut:
        x, y, w, hh = v.rect(b.x1, b.z1, b.x2, b.z2)
        if b.m in ("int", "rev", "anth", "metal", "roofTop", "pisoInt", "deck", "dark", "tread", "zanca", "perg", "slat"): h.R(x, y, w, hh, 0, fill="#000")
        elif b.m == "piedra": h.R(x, y, w, hh, 0.15, fill="url(#h45)")
        elif b.m in ("glass",): h.R(x, y, w, hh, 0.1, fill="#fff")
        else: h.R(x, y, w, hh, 0.12, fill="#fff")
    # terreno
    h.L(v(-1.2, 0), v(FR + 0.6, 0), 0.5)
    for x in (0, FR): h.L(v(x, -0.4), v(x, 0.6), 0.15, "2 0.8 0.5 0.8")
    h.T(*v(0, -0.75), "eje medianera O", 1.4); h.T(*v(FR, -0.75), "eje medianera E", 1.4)
    # niveles (izquierda)
    zr = max(b.z2 for b in C.box if b.g == "roof")
    nivs = [(0.0, "±0,00 terreno / vereda"), (C.FL, f"{nv(C.FL)} NPT planta baja"), (C.C1, f"{nv(C.C1)} cielorraso PB"),
            (C.S1, f"{nv(C.S1)} NPT planta alta"), (C.C2, f"{nv(C.C2)} cielorraso PA"), (zr, f"{nv(zr)} máx. techo/parapeto")]
    for z, t in nivs:
        p = v(-0.9, z)
        h.PL([(p[0], p[1]), (p[0] - 1.0, p[1] - 1.5), (p[0] + 1.0, p[1] - 1.5)], 0.15, fill="#fff", close=True)
        h.L((p[0] - 1.5, p[1]), (p[0] + 2.5, p[1]), 0.1); h.ocupar(p[0] - 1.0, p[1] - 1.5, p[0] + 1.0, p[1])
        h.T(p[0] - 1.6, p[1] - 0.4, t, 1.5, anchor="end", alts=[(0, 2.2), (0, -1.6), (0, 3.6)])
    # cadena de alturas (derecha)
    xr = max(b.x2 for b in bx if b.x2 < FR + 1) + 1.0
    cadena(h, v, [z for z, _ in nivs], xr, False, -1)
    cota(h, v, (xr + 0.7, 0), (xr + 0.7, zr), lado=-1)
    if ys is not None:      # locales cortados
        for lv in (1, 2):
            vistos = set()
            for x in np.arange(0.5, 14, 0.25):
                rr = C.room_at(lv, x, ys)
                if not rr or rr[0] in vistos: continue
                vistos.add(rr[0]); rs = [r for nm, rs_, k in C.rooms_lv(lv) if nm == rr[0] for r in rs_ if r[1] <= ys <= r[3]]
                if not rs: continue
                r = rs[0]; zm = C.piso(lv) + (0.45 if lv == 1 else 0.5)
                h.T(*v((r[0] + r[2]) / 2, zm), rr[0].upper(), 1.6, "700", halo=True, alts=[(0, -3), (0, -6)])


# ================================================================================================ láminas
LAMS = []
def lamina(nombre, titulo, escala):
    h = Hoja(nombre, titulo); h.escala = escala; LAMS.append(h); return h


def rotulo(h, C, n, tot):
    x0, y0, w, hh = 250, 250, 160, 37
    h.R(x0, y0, w, hh, 0.35)
    h.L((x0, y0 + 10), (x0 + w, y0 + 10), 0.2); h.L((x0, y0 + 21), (x0 + w, y0 + 21), 0.2); h.L((x0, y0 + 29), (x0 + w, y0 + 29), 0.2)
    h.L((x0 + 112, y0 + 10), (x0 + 112, y0 + hh), 0.2); h.L((x0 + 56, y0 + 29), (x0 + 56, y0 + hh), 0.2)
    h.T(x0 + 2, y0 + 4.6, "VIVIENDA UNIFAMILIAR · CASA P20", 3.0, "700", anchor="start")
    h.T(x0 + 2, y0 + 8.4, "Barrio Las Palmas · Cruz de Piedra, Maipú, Mendoza · Mz. P lote 20 · lote 17,21 × 30,38 m", 1.6, anchor="start")
    h.T(x0 + 2, y0 + 15, h.titulo, 2.8, "700", anchor="start")
    o = C.opc
    h.T(x0 + 2, y0 + 19, f"Combinación: com={o['com']} · coc={o['coc']} · lav={o['lav']} · pat={o['pat']} · sui={o['sui']} · esc2={o['esc2']}", 1.3, anchor="start")
    h.T(x0 + 114, y0 + 14.5, "Escala", 1.4, anchor="start"); h.T(x0 + 114, y0 + 19, h.escala, 2.4, "700", anchor="start")
    h.T(x0 + 138, y0 + 14.5, "Lámina", 1.4, anchor="start"); h.T(x0 + 138, y0 + 19, f"{h.nombre}  ({n}/{tot})", 2.4, "700", anchor="start")
    h.T(x0 + 2, y0 + 24, "Propietario: ............................................", 1.5, anchor="start")
    h.T(x0 + 2, y0 + 27.6, "Proyecto y dirección: .......................... Mat. ......", 1.5, anchor="start")
    h.T(x0 + 114, y0 + 24, f"Versión {VER} (modelo 3D)", 1.5, anchor="start")
    h.T(x0 + 114, y0 + 27.6, f"Fecha: {datetime.date.today().strftime('%d/%m/%Y')}", 1.5, anchor="start")
    h.T(x0 + 2, y0 + 33.6, "ANTEPROYECTO · no apto para obra", 1.6, "700", anchor="start")
    h.T(x0 + 58, y0 + 32.4, "Cotas en metros. Requiere cálculo estructural sismorresistente", 1.3, anchor="start")
    h.T(x0 + 58, y0 + 35.2, "y firma de profesional matriculado.", 1.3, anchor="start")
    h.ocupar(x0, y0, x0 + w, y0 + hh)


def marco(h):
    h.R(10, 10, PW - 20, PH - 20, 0.5)
    h.T(16, 20, h.titulo, 4.0, "700", anchor="start")


def tabla(h, x, y, cols, filas, fs=1.7, dy=3.3, cab=True):
    """cols: [(ancho, alineación, título)]; filas: listas de textos (o ('__b', fila) para negrita)."""
    W = sum(c[0] for c in cols); y0 = y
    if cab:
        h.R(x, y - dy + 0.7, W, dy, 0, fill="#e8e8e8")
        xx = x
        for c in cols:
            h.T(xx + (1 if c[1] == "start" else c[0] / 2 if c[1] == "middle" else c[0] - 1), y, c[2], fs * 0.92, "700", anchor=c[1]); xx += c[0]
        y += dy
    for f in filas:
        bold = isinstance(f, tuple); f = f[1] if bold else f; xx = x
        for c, t in zip(cols, f):
            h.T(xx + (1 if c[1] == "start" else c[0] / 2 if c[1] == "middle" else c[0] - 1), y, t, fs, "700" if bold else "400", anchor=c[1]); xx += c[0]
        h.L((x, y + 0.9), (x + W, y + 0.9), 0.06 if not bold else 0.15); y += dy
    h.R(x, y0 - dy + 0.7, W, y - y0 + dy - 2.4 + 0.6, 0.2)
    xx = x
    for c in cols[:-1]: xx += c[0]; h.L((xx, y0 - dy + 0.7), (xx, y - 1.7 + 0.6), 0.06)
    return y


def superficies(C):
    loc = [(nm, lv, k, C.area(rs)) for nm, lv, rs, k in C.rooms if k != "v"]
    pb = sum(a for nm, lv, k, a in loc if lv == 1 and k == "c"); pa = sum(a for nm, lv, k, a in loc if lv == 2 and k == "c")
    semi = sum(a for nm, lv, k, a in loc if lv == 1 and k == "s")
    pool = sum((b.x2 - b.x1) * (b.y2 - b.y1) for b in C.box if b.m == "poolIn")
    # parquizado: lote menos todo lo construido o pavimentado (raster 5 cm)
    res = 0.05; G = np.zeros((int(FO / res) + 1, int(FR / res) + 1), bool)
    def pinta(x1, y1, x2, y2):
        G[max(0, int(round(y1 / res))):max(0, int(round(y2 / res))), max(0, int(round(x1 / res))):max(0, int(round(x2 / res)))] = True
    for nm, lv, rs, k in C.rooms:
        if lv == 1:
            for r in rs: pinta(*r)
    for b in C.box:
        if b.g in ("ext", "gal") and (b.m in ("walk", "pisoExt", "poolIn", "deck") or b.tag in ("cantero",)) and b.z2 < 0.3 and b.x2 > 0 and b.y1 >= -0.01:
            pinta(b.x1, b.y1, b.x2, b.y2)
    parq = LOTE - G.sum() * res * res
    # superficie cubierta medida por fuera de muros (dilatar 10 cm los locales cubiertos)
    ext = 0
    for lv in (1, 2):
        r2 = 0.02; M = np.zeros((int(25 / r2), int(20 / r2)), bool)
        for nm, l, rs, k in C.rooms:
            if l == lv and k == "c":
                for r in rs: M[int(round(r[1] / r2)):int(round(r[3] / r2)), int(round(r[0] / r2)):int(round(r[2] / r2))] = True
        D = M.copy()
        for i in range(-5, 6):
            for j in range(-5, 6): D |= np.roll(np.roll(M, i, 0), j, 1)
        ext += (D.sum() - M.sum()) * r2 * r2
    return dict(loc=loc, pb=pb, pa=pa, semi=semi, pool=pool, parq=parq, ext=ext)


def lam_implantacion(C, S):
    h = lamina("L01", "IMPLANTACIÓN Y CUADRO DE SUPERFICIES", "1:200"); marco(h)
    v = Vista(48, 225, 5.0)
    k = v.k
    # edificación
    for nm, lv, rs, kk in C.rooms:
        if lv != 1: continue
        for r in rs:
            x, y, w, hh = v.rect(*r)
            h.R(x, y, w, hh, 0.12, fill="url(#cub)" if kk == "c" else "url(#semi)" if kk == "s" else "none", dash="1 0.6" if kk == "d" else None)
    pa = [r for nm, lv, rs, kk in C.rooms if lv == 2 and kk in "cv" for r in rs]
    for r in pa: h.R(*v.rect(*r), lw=0.1, dash="1.2 0.7")
    for b in C.box:
        if b.m == "poolIn": h.R(*v.rect(b.x1, b.y1, b.x2, b.y2), lw=0.3); h.R(*v.rect(b.x1 + 0.2, b.y1 + 0.2, b.x2 - 0.2, b.y2 - 0.2), lw=0.08)
        if b.g == "ext" and b.m in ("walk", "pisoExt") and b.y1 >= 0 and b.x1 >= -0.1: h.R(*v.rect(b.x1, b.y1, b.x2, b.y2), lw=0.06)
    # lote y retiros
    h.R(*v.rect(0, 0, FR, FO), lw=0.45, dash="5 1 0.8 1")
    h.R(*v.rect(RET["o"], RET["fr"], FR - RET["e"], FO - RET["fo"]), lw=0.12, dash="0.8 0.8")
    cota(h, v, (0, -2.6), (FR, -2.6), t=f"{n2(FR)}", lado=-1, ext=[(0, 0), (FR, 0)])
    cota(h, v, (FR + 2.8, 0), (FR + 2.8, FO), t=f"{n2(FO)}", lado=-1, ext=[(FR, 0), (FR, FO)])
    cota(h, v, (-1.2, 0), (-1.2, RET["fr"]), t="3,00", lado=1)
    cota(h, v, (0, 27.5), (RET["o"], 27.5), t="1,00", lado=1, mover=True)
    cota(h, v, (FR - RET["e"], 27.5), (FR, 27.5), t="3,00", lado=1)
    cota(h, v, (-1.2, FO - RET["fo"]), (-1.2, FO), t="1,50", lado=1)
    cb = [b for b in C.cortados(1) if b.g != "ext"]
    by2 = max(b.y2 for b in cb); bx2 = max(b.x2 for b in cb)
    cota(h, v, (3.0, by2), (3.0, FO), t=f"{n2(FO - by2)}", lado=1)
    h.T(*v(FR / 2, -6.2), "CALLE (frente al sur)", 2.0, "700")
    h.T(*v(FR / 2, -0.9), "línea municipal", 1.5)
    h.T(*v(-0.6, 15), "Lote 21", 1.6, rot=-90); h.T(*v(FR + 0.8, 15), "Lote 19", 1.6, rot=-90)
    h.T(*v(FR / 2, FO - 0.6), "línea de retiro de fondo", 1.3)
    for nm, x, y in (("PILETA", 10.5, 23.2), ("PÉRGOLA", 8.1, 16.6), ("GALERÍA", 8.9, 12.9), ("COCHERA", 11.3, 5.6), ("PB + PA", 5.0, 7.9), ("SUITE", 3.0, 18.2)):
        h.T(*v(x, y), nm, 1.6, "700", halo=True, alts=[(0, 3), (0, -3)])
    h.T(*v(FR / 2, 27.4), "jardín (parquizado)", 1.6, halo=True)
    flecha_norte(h, 150, 60)
    escala_grafica(h, 30, 275, 5 * 1.0 * 1, 10, "Escala 1:200")
    # referencias de implantación
    yy, X0 = 212, 175
    h.T(X0, yy - 5, "REFERENCIAS", 2.0, "700", anchor="start")
    for fill, t in (("url(#cub)", "Cubierto PB"), ("url(#semi)", "Semicubierto"), ("none", "Descubierto (pérgola)")):
        h.R(X0, yy - 2.2, 5, 3, 0.12, fill=fill, dash="1 0.6" if fill == "none" else None); h.T(X0 + 7, yy, t, 1.6, anchor="start"); yy += 4.5
    h.L((X0, yy - 0.8), (X0 + 5, yy - 0.8), 0.1, "1.2 0.7"); h.T(X0 + 7, yy, "Planta alta (proyección)", 1.6, anchor="start"); yy += 4.5
    h.L((X0, yy - 0.8), (X0 + 5, yy - 0.8), 0.12, "0.8 0.8"); h.T(X0 + 7, yy, "Línea de retiro mínimo", 1.6, anchor="start"); yy += 4.5
    # cuadro de superficies por local
    x0 = 175
    h.T(x0, 32, "CUADRO DE SUPERFICIES POR LOCAL (por ejes de muros)", 2.2, "700", anchor="start")
    cols = [(46, "start", "Local"), (12, "middle", "Planta"), (20, "middle", "Tipo"), (16, "end", "m²")]
    TT = {"c": "cubierto", "s": "semicub.", "d": "descub."}
    fil = []
    for lv in (1, 2):
        for kk in "csd":
            for nm, l, k_, a in S["loc"]:
                if l == lv and k_ == kk: fil.append([nm, "PB" if lv == 1 else "PA", TT[kk], n2(a)])
        if lv == 1: fil.append(("b", ["Subtotal cubierto PB", "PB", "", n2(S["pb"])]))
        else: fil.append(("b", ["Subtotal cubierto PA", "PA", "", n2(S["pa"])]))
    y = tabla(h, x0, 38, cols, fil, fs=1.6, dy=3.05)
    ok = abs(S["pb"] - C.sup["pb"]) < 0.05 and abs(S["pa"] - C.sup["pa"]) < 0.05
    h.T(x0, y + 1, f"Suma de locales = superficie del modelo ({n2(C.sup['pb'])} + {n2(C.sup['pa'])} = {n2(C.sup['tot'])} m²): {'verificado' if ok else 'NO COINCIDE'}", 1.4, anchor="start")
    # totales, FOS, parquizado
    x1 = 290
    h.T(x1, 32, "TOTALES E INDICADORES", 2.2, "700", anchor="start")
    fos = (S["pb"] + S["semi"]) / LOTE
    fil = [["Superficie del lote", n2(LOTE) + " m²"], ["Cubierta planta baja", n2(S["pb"]) + " m²"], ["Cubierta planta alta", n2(S["pa"]) + " m²"],
           ("b", ["TOTAL CUBIERTO", n2(S["pb"] + S["pa"]) + " m²"]), ["Semicubierta PB (galería, cochera, zaguán, patio)", n2(S["semi"]) + " m²"],
           ["Ocupación PB (cubierta + semicubierta)", n2(S["pb"] + S["semi"]) + " m²"],
           ("b", [f"FOS = {n2(S['pb'] + S['semi'])} / {n2(LOTE)}", f"{n2(fos)} ≤ 0,50 " + ("✓" if fos <= 0.5 else "✗")]),
           ["Superficie parquizada (absorbente)", f"{n2(S['parq'])} m² ({S['parq'] / LOTE * 100:.0f} %)"]]
    y = tabla(h, x1, 38, [(80, "start", "Concepto"), (38, "end", "Valor")], fil, fs=1.6, dy=3.3)
    h.T(x1, y + 0.6, "Parquizado = lote − ocupación PB − pileta − solados exteriores.", 1.35, anchor="start")
    # IPV
    y += 8
    h.T(x1, y, "IPV · CONSTRUYO MI CASA", 2.2, "700", anchor="start"); y += 6
    tot = S["pb"] + S["pa"]
    alt = "Alt. I (hasta 140 m²)" if tot <= 140.05 else "excede 140 m²"
    pr = lambda nm: sum(a for n_, l, k_, a in S["loc"] if n_ == nm)
    fil = [("b", ["FINANCIA IPV (cubierto)", ""]), ["Planta baja cubierta", n2(S["pb"])], ["Planta alta cubierta", n2(S["pa"])],
           ("b", [f"Total financiable · {alt}", n2(tot)]), ["Margen hasta 140 m²", n2(140 - tot)],
           ("b", ["FONDOS PROPIOS (fuera del IPV)", ""])]
    for nm in ("Galería", "Cochera", "Zaguán", "Patio-tendedero", "Terraza", "Pérgola"):
        if pr(nm): fil.append([nm + (" (semicub.)" if any(n_ == nm and k_ == "s" for n_, l, k_, a in S["loc"]) else " (descub.)"), n2(pr(nm))])
    fil.append(["Pileta (espejo de agua)", n2(S["pool"])])
    y = tabla(h, x1, y, [(80, "start", "Concepto"), (38, "end", "m²")], fil, fs=1.6, dy=3.3)
    y += 1.5
    for t in (f"Riesgo: si el IPV mide por fuera de muros, el cubierto sube ≈ {n2(S['ext'])} m²",
              f"(≈ {n2(tot + S['ext'])} m²){' y supera los 140 m² de la Alt. I' if tot + S['ext'] > 140 else ''}. Confirmar criterio con el IPV.",
              "Galería, cochera, zaguán y patio no se financian: se ejecutan con fondos propios."):
        h.T(x1, y, t, 1.45, "600" if t.startswith("Riesgo") else "400", anchor="start"); y += 3
    rotulo(h, C, 1, 6)
    return h


def lam_planta(C, lv, n, YS):
    h = lamina("L02" if lv == 1 else "L03", "PLANTA BAJA" if lv == 1 else "PLANTA ALTA", "1:100"); marco(h)
    v = Vista(46, 278, 10.0)
    planta(h, v, C, lv, corte_y=YS)
    flecha_norte(h, 228, 48)
    escala_grafica(h, 255, 240, 10, 5)
    # cuadro de locales de la planta
    x0, y = 250, 34
    h.T(x0, y - 5, "LOCALES DE ESTA PLANTA", 2.1, "700", anchor="start")
    fil = []
    for nm, rs, k in C.rooms_lv(lv, "csd"):
        r = max(rs, key=lambda r: (r[2] - r[0]) * (r[3] - r[1])); cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
        hs = C.altura(lv, rs, k) if k in "cs" else []
        fil.append([nm, {"c": "cub.", "s": "semic.", "d": "desc."}[k], n2(C.area(rs)), nv(C.npt(lv, cx, cy)), " / ".join(n2(x) for x in hs) or "—"])
    fil.append(("b", ["Total cubierto", "", n2(sum(C.area(rs) for nm, rs, k in C.rooms_lv(lv, "c"))), "", ""]))
    y = tabla(h, x0, y + 1, [(50, "start", "Local"), (14, "middle", "Tipo"), (16, "end", "m²"), (16, "end", "NPT"), (24, "end", "h libre")], fil, fs=1.55, dy=3.1)
    y += 6
    h.T(x0, y, "REFERENCIAS", 2.1, "700", anchor="start"); y += 4.5
    zc = C.zc(lv)
    ref = [("pochi", f"Muro cortado (plano de corte a {n2(zc)}: NPT + 1,20)"), ("piedra", "Muro / revestimiento de piedra cortado"),
           ("dash", "Proyección superior: losa, aleros, pérgola, techos"), ("cruz", "Vacío (doble altura / hueco de escalera)"),
           ("alta", "Ventana alta (antepecho sobre el plano de corte)"), ("cod", "Código de abertura: ver planilla L04")]
    if lv == 2: ref.insert(3, ("fino", "Techos de PB vistos desde arriba"))
    for kind, t in ref:
        if kind == "pochi": h.R(x0, y - 2, 6, 2.4, 0, fill="#000")
        elif kind == "piedra": h.R(x0, y - 2, 6, 2.4, 0.15, fill="url(#h45)")
        elif kind == "dash": h.L((x0, y - 0.8), (x0 + 6, y - 0.8), 0.12, "1.4 0.9")
        elif kind == "fino": h.R(x0, y - 2, 6, 2.4, 0.08)
        elif kind == "cruz": h.R(x0, y - 2, 6, 2.4, 0.1); h.L((x0, y - 2), (x0 + 6, y + 0.4), 0.08); h.L((x0, y + 0.4), (x0 + 6, y - 2), 0.08)
        elif kind == "alta": h.R(x0, y - 1.6, 6, 1.6, 0.1, fill="#fff", dash="0.8 0.5")
        elif kind == "cod": h.R(x0, y - 2, 6, 2.6, 0.15, extra=' rx="0.7"'); h.T(x0 + 3, y, "V1", 1.4, "700")
        h.T(x0 + 8, y, t, 1.5, anchor="start"); y += 3.6
    for t in ("NPT: nivel de piso terminado (±0,00 = vereda).", "h libre: piso terminado a cielorraso / techo.",
              "Cotas exteriores: aberturas, ejes y total (m).", "Cotas interiores: medidas libres entre caras.",
              "Corte A-A: ver lámina L05."):
        h.T(x0, y, t, 1.5, anchor="start"); y += 3.1
    rotulo(h, C, n, 6)
    return h


def lam_planilla(C):
    h = lamina("L04", "PLANILLA DE ABERTURAS", "s/e"); marco(h)
    filas = []
    for k, cod in sorted(C.num.items(), key=lambda kv: (ORD.index(kv[0][0]), int(kv[1][len(kv[0][0]):]))):
        its = [a for a in C.ab if a["key"] == k]
        locs = []
        for a in its:
            p, m = C.lados(a)
            for r in (p, m):
                if r and r[0] not in locs: locs.append(r[0])
        pls = sorted(set("PB" if a["lv"] == 1 else "PA" for a in its))
        a0 = its[0]
        tipo = TIPOS[k[0]] + (" (vidrio opaco)" if k[4] else "")
        loc = ", ".join(locs) if locs else "exterior"
        filas.append([cod, tipo, n2(k[1]), n2(k[2]), n2(k[3]) if k[0] in ("V", "VP") else "—", n2(a0["hd"] - a0["f"]),
                      str(len(its)), "/".join(pls), "sí" if k[4] else "no", loc if len(loc) < 62 else loc[:60] + "…"])
    cols = [(14, "middle", "Código"), (52, "start", "Tipo"), (16, "end", "Ancho"), (16, "end", "Alto"), (20, "end", "Antepecho"),
            (18, "end", "Dintel"), (14, "middle", "Cant."), (16, "middle", "Planta"), (18, "middle", "Opaco"), (200, "start", "Ubicación (locales a cada lado)")]
    y = tabla(h, 18, 36, cols, filas, fs=1.75, dy=3.7)
    y += 4
    tot = len(C.ab)
    for t in (f"Total de aberturas: {tot} (sin contar vanos libres). Medidas en metros, de vano terminado; tomadas del modelo 3D {VER}.",
              "Antepecho y dintel: altura sobre el NPT del local (PB +0,15 · PA +3,35). Puertas: el alto es de paso libre.",
              "V: ventana · VP: paño vidriado (fijo o ventanal sobre antepecho) · PV: puerta-ventana corrediza a piso (dos hojas) ·",
              "PE: puerta exterior abatible · P: puerta placa interior abatible · PC: puerta corrediza (hoja que corre por delante del muro).",
              "Vidrio opaco (esmerilado / laminado opaco) en baños, toilette y ventanas a medianera, según indica el modelo.",
              "Carpintería de aluminio con DVH en exteriores; verificar medidas en obra antes de fabricar.") :
        h.T(18, y, t, 1.7, anchor="start"); y += 3.8
    # esquemas de cada tipo (frente, 1:100 aprox.)
    y += 6; x = 22; k = 5.0
    h.T(18, y, "ESQUEMAS (vistos desde el exterior / lado de abrir · escala 1:200)", 2.0, "700", anchor="start"); y += 6
    base = y + 18
    for kk, cod in sorted(C.num.items(), key=lambda kv: (ORD.index(kv[0][0]), int(kv[1][len(kv[0][0]):]))):
        W, H, A = kk[1] * k, kk[2] * k, kk[3] * k
        if x + W > (400 if base < 222 else 240): x = 22; base += 27
        h.L((x - 2, base), (x + W + 2, base), 0.1)
        h.R(x, base - A - H, W, H, 0.2, fill="url(#vid)" if kk[0] in ("V", "VP", "PV") else "#fff")
        if kk[0] in ("P", "PE"): h.PL([(x, base - A - H), (x + W, base - A - H / 2), (x, base - A)], 0.08, dash="0.8 0.5")
        if kk[0] in ("PV", "PC"): h.L((x + W / 2, base - A - H), (x + W / 2, base - A), 0.12)
        h.T(x + W / 2, base + 3.6, cod, 1.7, "700"); h.T(x + W / 2, base + 6.6, f"{n2(kk[1])}×{n2(kk[2])}", 1.3)
        x += max(W, 14) + 6
    rotulo(h, C, 4, 6)
    return h


def lam_cortes(C, YS):
    h = lamina("L05", "CORTE A-A Y FACHADA SUR", "1:100"); marco(h)
    v1 = Vista(60, 118, 10.0); v2 = Vista(60, 228, 10.0)
    alzado(h, v1, C, YS)
    h.T(*v1(7, -1.6), f"CORTE A-A (plano y = {n2(YS)} m, mirando al norte: escalera y doble altura del living)", 2.4, "700")
    alzado(h, v2, C, None)
    h.T(*v2(7, -1.6), "FACHADA SUR (frente a la calle)", 2.4, "700")
    escala_grafica(h, 300, 238, 10, 5)
    y = 40
    h.T(300, y, "NOTAS", 2.0, "700", anchor="start"); y += 4.5
    e = C.esc
    for t in (f"Escalera: {e['n']} alzadas de {n1(e['alz'] * 100)} cm,", f"pedada {n1(e['ped'] * 100)} cm, ancho {n2(e['ancho'])}",
              f"(2a + p = {n1((2 * e['alz'] + e['ped']) * 100)} cm).", f"Doble altura del living: h {n2(C.C2 - C.FL)} libre.",
              "Corte: en negro lo cortado; piedra rayada.", "Vista: líneas finas; vidrio rayado fino.",
              "Niveles sobre vereda ±0,00.") :
        h.T(300, y, t, 1.6, anchor="start"); y += 3.4
    rotulo(h, C, 5, 6)
    return h


def lam_detalles(C):
    h = lamina("L06", "DETALLES 1:50 · ESCALERA, TOILETTE Y BAÑO PA", "1:50"); marco(h)
    k = 20.0; e = C.esc
    def vista(x0, y0, win):     # (x0, y0): esquina superior izquierda en la hoja
        return Vista(x0 - win[0] * k, y0 + win[3] * k, k)
    # escalera en PB
    win = (0.5, 5.0, 3.75, 11.25); ve = vista(28, 44, win)
    h.T(28, 37, "ESCALERA · PLANTA BAJA", 2.2, "700", anchor="start")
    h.T(28, 40.6, f"{e['n']} alzadas de {n1(e['alz'] * 100)} cm · pedada {n1(e['ped'] * 100)} cm · ancho {n2(e['ancho'])} · 2a+p = {n1((2 * e['alz'] + e['ped']) * 100)} cm", 1.6, anchor="start")
    planta(h, ve, C, 1, det=True, ventana=win)
    b0 = C.tr[0]; esc_ = [b for b in C.tr if b.tag == "escalon"]
    f1 = [b for b in esc_ if abs(b.x1 - b0.x1) < 0.01]
    cota(h, ve, (b0.x1, b0.y1 - 0.3), (b0.x2, b0.y1 - 0.3), lado=-1, fs=1.8)
    cota(h, ve, (0.75, f1[0].y1), (0.75, f1[-1].y2), t=f"{len(f1)} pedadas = {n2(f1[-1].y2 - f1[0].y1)}", lado=1, fs=1.8)
    # escalera en PA (llegada y hueco)
    win2 = (0.5, 6.8, 7.0, 11.3); vp = vista(115, 44, win2)
    h.T(115, 37, "ESCALERA · PLANTA ALTA (llegada, hueco y doble altura)", 2.2, "700", anchor="start")
    planta(h, vp, C, 2, det=True, ventana=win2)
    # toilette
    win3 = (0.5, 3.55, 3.45, 5.75); vt = vista(115, 160, win3)
    h.T(115, 153, "TOILETTE · PLANTA BAJA", 2.2, "700", anchor="start")
    planta(h, vt, C, 1, det=True, ventana=win3)
    # baño PA
    win4 = (0.5, 3.05, 3.2, 7.25); vb = vista(190, 160, win4)
    h.T(190, 153, "BAÑO · PLANTA ALTA", 2.2, "700", anchor="start")
    planta(h, vb, C, 2, det=True, ventana=win4)
    escala_grafica(h, 28, 200, k, 3, "Escala 1:50")
    y = 210
    h.T(28, y, "NOTAS", 2.0, "700", anchor="start"); y += 4.5
    for t in ("Escalones numerados desde el arranque (NPT +0,15).", "Línea quebrada: plano de corte de la planta baja (NPT + 1,20); trazos: escalones por encima.",
              "Cotas libres entre caras terminadas. Aberturas: ver planilla L04 (códigos).", "Vidrio opaco en toilette y baños (ver planilla)."):
        h.T(28, y, t, 1.6, anchor="start"); y += 3.4
    rotulo(h, C, 6, 6)
    return h


# ================================================================================================ verificación de textos
JS_CHOQUES = r"""(()=>{const o=[];for(const s of document.querySelectorAll('svg')){const t=[...s.querySelectorAll('text')].map(e=>{const r=e.getBoundingClientRect();const h=r.bottom-r.top,w=r.right-r.left;const sh=Math.abs(w)>Math.abs(h)?[0.22*h,0.02*w]:[0.02*h,0.22*w];return [r.left+sh[1],r.top+sh[0],r.right-sh[1],r.bottom-sh[0],e.textContent]});
const W=s.getBoundingClientRect();for(let i=0;i<t.length;i++){const a=t[i];if(a[0]<W.left||a[2]>W.right||a[1]<W.top||a[3]>W.bottom)o.push([s.id,'fuera',a[4]]);for(let j=i+1;j<t.length;j++){const b=t[j];const ix=Math.min(a[2],b[2])-Math.max(a[0],b[0]),iy=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(ix>0.3&&iy>0.3)o.push([s.id,a[4],b[4]]);}}}return JSON.stringify(o)})()"""


def main():
    q = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--q=")), Q_DEF)
    gf = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--geo=")), None)
    g = json.loads(pathlib.Path(gf).read_text()) if gf else cargar_geo(q)
    sv = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--guardar-geo=")), None)
    if sv: pathlib.Path(sv).write_text(json.dumps(g))
    C = Casa(g); S = superficies(C)
    if abs(S["pb"] - C.sup["pb"]) > 0.05 or abs(S["pa"] - C.sup["pa"]) > 0.05: print("AVISO: la suma de locales no coincide con sup", S["pb"], S["pa"], C.sup)
    # corte A-A: por el medio del primer tramo de la escalera y la doble altura
    dv = [r for nm, lv, rs, k in C.rooms if nm == "Doble altura" for r in rs]
    di = next(i for i, b in enumerate(C.tr) if b.tag == "descanso")
    t2 = [b for b in C.tr[di + 1:]] or C.tr
    YS = round((min(b.y1 for b in t2) + max(b.y2 for b in t2)) / 2, 2)
    lam_implantacion(C, S); lam_planta(C, 1, 2, YS); lam_planta(C, 2, 3, YS); lam_planilla(C); lam_cortes(C, YS); lam_detalles(C)
    OUT.mkdir(exist_ok=True)
    for f in OUT.glob(f"{VER}_L*.svg"): f.unlink()
    pag = []
    for h in LAMS:
        s = h.svg(); f = OUT / f"{VER}_{h.nombre}_{h.titulo.split(' ')[0].lower().replace('ó', 'o')}.svg"; f.write_text(s)
        pag.append(s.replace("<svg ", f'<svg id="{h.nombre}" ', 1))
        print(f"{h.nombre} {h.titulo}: {len(h.choques)} posibles choques (estimados)" + (f" {h.choques}" if h.choques else ""))
    hp = OUT / f"{VER}_laminas.html"
    hp.write_text('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Casa P20 · planos ' + VER + '</title><style>@page{size:420mm 297mm;margin:0}'
                  'body{margin:0}svg{display:block;page-break-after:always;break-after:page}</style></head><body>' + "".join(pag) + "</body></html>")
    pdf = OUT / f"Casa_P20_planos_{VER}.pdf"
    if "--sin-pdf" not in sys.argv:
        subprocess.run(["google-chrome", "--headless=new", "--no-pdf-header-footer", "--disable-gpu", f"--print-to-pdf={pdf}", f"file://{hp}"], capture_output=True, timeout=180)
    if "--verificar" in sys.argv:
        r = subprocess.run(["node", str(AQUI / "cdp.mjs")], input=json.dumps([{"url": f"file://{hp}", "wait": "document.readyState==='complete'", "expr": JS_CHOQUES}]),
                           capture_output=True, text=True, timeout=200)
        res = json.loads(json.loads(r.stdout.splitlines()[0])["value"])
        print(f"textos pisados (medidos en Chrome): {len(res)}")
        for x in res: print("  ", x)
    print("pdf", pdf, pdf.exists())


if __name__ == "__main__":
    main()
