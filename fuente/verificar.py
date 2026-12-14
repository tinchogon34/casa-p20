#!/usr/bin/env python3
"""Verificador automático de la casa P20.

Lee la geometría del modelo 3D (3d/index.html?shot&geo → window.__GEO: los mismos muros con aberturas, cajas,
locales ROOMS y superficies que usa planos.py) y controla medidas mínimas, barridos, geometría, alturas, ventanas,
normas del barrio y del IPV, escalera y recorridos caminando con las físicas del 3D.

Uso:
  python3 verificar.py                 # combinaciones mínimas: 4 escaleras × lavandería × suite
  python3 verificar.py --todo          # todas las combinaciones válidas del menú Opciones
  python3 verificar.py --q "esc2=u&lav=ext"   # una sola combinación
  python3 verificar.py --json salida.json     # además guarda el detalle
Sale con código 1 si hay errores. Los AVISOS no cuentan como error.
"""
import sys, json, math, itertools, subprocess, pathlib, argparse, collections
import numpy as np

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent
FR, FO, LOTE = 17.21, 30.38, 522.68
RET_FR, RET_FR_MAX, RET_E, RET_O, RET_FO = 3.0, 5.0, 3.0, 1.0, 1.5
TOL = 0.005

OPC = {"com": ["comp", "full"], "coc": ["este", "tandem", "bahia"], "lav": ["ext", "placard", "frente"],
       "pat": ["desc", "medio", "perg"], "sui": ["actual", "amplia", "grande"], "bal": ["base", "escritorio"],
       "esc": ["no", "si"], "esc2": ["u", "abierta"]}
DEF = {"com": "comp", "coc": "bahia", "lav": "placard", "pat": "medio", "sui": "actual", "bal": "base", "esc": "no", "esc2": "abierta"}


def efectiva(o):
    """Las mismas reglas de incompatibilidad que el 3D, para no correr dos veces la misma casa."""
    o = dict(o)
    if o["lav"] == "frente" and o["coc"] == "bahia": o["coc"] = "este"
    if o["coc"] == "tandem": o["esc"] = "no"
    if o["esc2"] in ("balcon", "recta"): o["bal"] = "base"
    if o["lav"] == "placard" and False: pass
    return o


def combos(modo, opciones=None):
    opciones = opciones or OPC
    if modo == "todo":
        keys = list(OPC)
        seen, out = set(), []
        for vals in itertools.product(*[opciones[k] for k in keys]):
            e = efectiva(dict(zip(keys, vals)))
            t = tuple(e[k] for k in keys)
            if t not in seen: seen.add(t); out.append(e)
        return out
    out, seen = [], set()
    for e2 in opciones["esc2"]:
        for lv in opciones["lav"]:
            for su in opciones["sui"]:
                e = efectiva({**DEF, "esc2": e2, "lav": lv, "sui": su})
                t = tuple(sorted(e.items()))
                if t not in seen: seen.add(t); out.append(e)
    return out


def qs(o): return "&".join(f"{k}={v}" for k, v in o.items())


def cargar(lista_q, rutas=True, html="3d/index.html"):
    """Corre Chrome una sola vez y devuelve (q, geo) por cada combinación."""
    expr = ("JSON.stringify(Object.assign(window.__GEO,{walk:" + ("window.__GEO.rutas.map(r=>Object.assign({n:r[0]},window.__walkPath(r[1])))" if rutas else "[]") + "}))")
    jobs = [{"url": f"file://{RAIZ}/{html}?shot&geo&{q}", "wait": "!!window.__GEO", "expr": expr} for q in lista_q]
    p = subprocess.Popen(["node", str(AQUI / "cdp.mjs")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    p.stdin.write(json.dumps(jobs)); p.stdin.close()
    for line in p.stdout:
        r = json.loads(line)
        if not r["ok"]: yield lista_q[r["i"]], {"_error": r["error"]}
        else: yield lista_q[r["i"]], json.loads(r["value"])
    p.wait()


def n2(v): return f"{v:.2f}".replace(".", ",")


# --------------------------------------------------------------------------------------------------
class B:
    __slots__ = ("x1", "y1", "x2", "y2", "z1", "z2", "m", "g", "tag")
    def __init__(s, b):
        s.x1, s.y1, s.x2, s.y2, s.z1, s.z2, s.m, s.g = b[:8]; s.tag = b[8] if len(b) > 8 else None
    def contiene(s, x, y, e=0.0): return s.x1 - e <= x <= s.x2 + e and s.y1 - e <= y <= s.y2 + e
    def zcruza(s, a, b): return s.z1 < b and s.z2 > a
    def area(s): return (s.x2 - s.x1) * (s.y2 - s.y1)
    def __repr__(s): return f"[{s.x1:.2f},{s.y1:.2f}→{s.x2:.2f},{s.y2:.2f} z{s.z1:.2f}→{s.z2:.2f} {s.m}/{s.g}/{s.tag}]"


SOLIDO = {"int", "rev", "piedra", "anth", "metal", "top", "slat", "perg"}
MUEBLE_IGN = {"rug", "led"}
PISOS = {"pisoInt", "pisoExt", "deck", "walk", "tread", "grass"}


class Casa:
    def __init__(s, g):
        s.g = g
        s.S1, s.FL, s.C1 = g["S1"], g["FL"], g["C1"]
        s.box = [B(b) for b in g["box"]]
        s.walls = g["wall"]; s.rooms = g["rooms"]; s.sup = g["sup"]; s.opc = g["opc"]
        s.err, s.aviso = [], []
        s.res = 0.05; s.X0, s.Y0 = -1.0, -1.0; s.NX, s.NY = int(20 / s.res), int(33 / s.res)
        s._puertas = None

    # ---- utilidades ----
    def E(s, cat, local, x, y, med, exi, nota=""):
        s.err.append({"cat": cat, "local": local, "x": round(x, 2), "y": round(y, 2), "medido": med, "exigido": exi, "nota": nota})
    def A(s, cat, local, x, y, med, exi, nota=""):
        s.aviso.append({"cat": cat, "local": local, "x": round(x, 2), "y": round(y, 2), "medido": med, "exigido": exi, "nota": nota})
    def piso(s, lv): return s.FL if lv == 1 else s.S1
    def grupos(s, lv): return {"pb", "gal", "ext"} if lv == 1 else {"pa", "gal"}
    def nivel_de(s, b):
        if b.g == "furn": return 1 if b.z1 < s.S1 - 0.3 else 2
        if b.g == "pb": return 1
        if b.g == "pa": return 2
        if b.g == "gal": return 2 if b.z1 >= s.S1 - 0.2 else 1
        if b.g == "ext": return 1 if b.z1 < 2.5 else 2
        return 0
    def cajas(s, lv, za, zb, pred=None):
        f = s.piso(lv); out = []
        for b in s.box:
            if b.g == "roof" and lv == 1: continue
            if not b.zcruza(f + za, f + zb): continue
            if pred and not pred(b): continue
            out.append(b)
        return out
    def muros(s, lv, za=0.9, zb=1.3):
        """Lo que corta el plano: muros, piedra, ventanas, barandas (no muebles)."""
        return s.cajas(lv, za, zb, lambda b: b.g in s.grupos(lv) and (b.m in SOLIDO | {"glass", "rail", "wood"} and b.g != "furn" and b.tag not in ("escalon", "descanso", "mueble", "zanca")))
    def obst(s, lv, za=0.05, zb=1.9):
        """Muros y muebles fijos/sueltos (sin alfombras ni puertas)."""
        return s.cajas(lv, za, zb, lambda b: b.m not in MUEBLE_IGN and b.m not in ("grass",) and not (b.z2 - b.z1 < 0.025)
                       and (b.g in s.grupos(lv) or b.g == "furn") and b.m not in ("pisoInt", "pisoExt", "walk", "dry"))
    def rooms_lv(s, lv, kinds="cs dv"):
        return [(nm, rs, k) for nm, l, rs, k in s.rooms if l == lv and k in kinds]
    def room_at(s, lv, x, y, kinds="csdv"):
        best = None
        for nm, rs, k in s.rooms_lv(lv, kinds):
            for r in rs:
                if r[0] - 1e-6 <= x <= r[2] + 1e-6 and r[1] - 1e-6 <= y <= r[3] + 1e-6:
                    if best is None or (k == "c" and best[1] != "c"): best = (nm, k)
        return best
    @staticmethod
    def ray(cajas, x, y, dx, dy, lim=30):
        best = lim
        for b in cajas:
            if dx and b.y1 - 1e-6 <= y <= b.y2 + 1e-6:
                d = (b.x1 - x) if dx > 0 else (x - b.x2)
                if d > -1e-6 and not (b.x1 <= x <= b.x2): best = min(best, d)
            if dy and b.x1 - 1e-6 <= x <= b.x2 + 1e-6:
                d = (b.y1 - y) if dy > 0 else (y - b.y2)
                if d > -1e-6 and not (b.y1 <= y <= b.y2): best = min(best, d)
        return best
    def claro(s, cajas, x, y):
        """(ancho libre en x, en y) que pasa por el punto."""
        return (s.ray(cajas, x, y, -1, 0) + s.ray(cajas, x, y, 1, 0), s.ray(cajas, x, y, 0, -1) + s.ray(cajas, x, y, 0, 1))

    # ---- raster ----
    def grid(s): return np.zeros((s.NY, s.NX), bool)
    def ij(s, x, y): return int((y - s.Y0) / s.res), int((x - s.X0) / s.res)
    def pinta(s, G, x1, y1, x2, y2, v=True, shrink=0.0):
        if x2 - x1 < s.res * 1.01 and not shrink: m = (x1 + x2) / 2; x1, x2 = m - s.res * 0.51, m + s.res * 0.51
        if y2 - y1 < s.res * 1.01 and not shrink: m = (y1 + y2) / 2; y1, y2 = m - s.res * 0.51, m + s.res * 0.51
        i1, j1 = int(math.ceil((y1 + shrink - s.Y0) / s.res - 0.5)), int(math.ceil((x1 + shrink - s.X0) / s.res - 0.5))
        i2, j2 = int(math.floor((y2 - shrink - s.Y0) / s.res - 0.5)), int(math.floor((x2 - shrink - s.X0) / s.res - 0.5))
        i1, j1 = max(i1, 0), max(j1, 0); i2, j2 = min(i2, s.NY - 1), min(j2, s.NX - 1)
        if i2 >= i1 and j2 >= j1: G[i1:i2 + 1, j1:j2 + 1] = v
    def xy(s, i, j): return s.X0 + (j + 0.5) * s.res, s.Y0 + (i + 0.5) * s.res

    # ---- aberturas ----
    def puertas(s):
        """Todas las aberturas por donde se pasa: d/D (abatibles), c (corrediza), p a nivel de piso (paño corredizo), o (vano)."""
        if s._puertas is not None: return s._puertas
        out = []
        for w in s.walls:
            lv = 1 if w["g"] in ("pb", "gal", "ext") else 2
            f = s.piso(lv)
            for op in w["ops"]:
                oa, ob, sl, hd, k = op[:5]
                fl = op[5] if len(op) > 5 else ""
                if k in "vp" and not (k == "p" and sl <= f + 0.06): continue
                d = dict(w=w, lv=lv, dir=w["dir"], c=w["c"], t=w["t"], oa=oa, ob=ob, s=sl, h=hd, k=("c" if k == "p" else k), fl=fl, f=f)
                d["W"] = ob - oa
                d["mid"] = s.P(d, (oa + ob) / 2, 0)
                out.append(d)
        s._puertas = out
        return out
    @staticmethod
    def P(d, u, v):
        return (u, d["c"] + v) if d["dir"] == "x" else (d["c"] + v, u)
    def lados(s, d, off=0.3):
        """Locales a cada lado de la abertura (n+ y n-)."""
        u = (d["oa"] + d["ob"]) / 2; e = d["t"] / 2 + off
        a = s.room_at(d["lv"], *s.P(d, u, +e)); b = s.room_at(d["lv"], *s.P(d, u, -e))
        return a, b
    def lado_abre(s, d):
        """+1 si la hoja barre hacia +y (muro x) / -x (muro y), según la convención del 3D."""
        op = d["w"].get("open")
        if d["k"] == "D" and op is None:
            a, b = s.lados(d)
            # puertas exteriores: hacia adentro (lado cubierto)
            return 1 if (a and a[1] == "c") else -1
        if op is None: op = -1.25
        return 1 if op > 0 else -1
    def barrido(s, d, paso=0.04):
        """Puntos (x,y) del cuarto de círculo que barre la hoja (bisagra en oa)."""
        if d["k"] not in "dD": return []
        sg = s.lado_abre(d); L = d["W"] - 0.04
        if d["dir"] == "x": H = (d["oa"], d["c"]); u = (1, 0); n = (0, sg)
        else: H = (d["c"], d["oa"]); u = (0, 1); n = (-sg, 0)
        pts = []
        r = 0.08
        while r <= L + 1e-9:
            for a in np.linspace(0, math.pi / 2, max(3, int(r * math.pi / 2 / paso))):
                px, py = H[0] + r * (math.cos(a) * u[0] + math.sin(a) * n[0]), H[1] + r * (math.cos(a) * u[1] + math.sin(a) * n[1])
                perp = (py - d["c"]) if d["dir"] == "x" else (px - d["c"])
                if abs(perp) > d["t"] / 2 + 0.015: pts.append((px, py))
            r += paso
        return pts

    # ==================================================================================================
    def todo(s):
        for f in (s.superficies, s.normas, s.locales, s.alturas, s.geometria, s.acceso, s.puertas_chk, s.barridos,
                  s.circulaciones, s.cocina_comedor, s.banios, s.dormitorios, s.escalera, s.escalera_ext, s.bordes, s.cabeza, s.ventanas, s.recorridos):
            try: f()
            except Exception as e:
                import traceback; traceback.print_exc()
                s.E("interno", f.__name__, 0, 0, str(e), "")
        return s

    # ---- superficies y normas ----
    def superficies(s):
        for lv, key in ((1, "pb"), (2, "pa")):
            rs = [(nm, r) for nm, rr, k in s.rooms_lv(lv, "c") for r in rr]
            a = sum((r[2] - r[0]) * (r[3] - r[1]) for nm, r in rs)
            if abs(a - s.sup[key]) > 0.05:
                s.E("superficie", "PB" if lv == 1 else "PA", 0, 0, f"locales {n2(a)} m²", f"menú {n2(s.sup[key])} m²", "la suma de locales cubiertos no coincide con el menú")
            # superposición de locales
            todos = [(nm, r, k) for nm, rr, k in s.rooms_lv(lv) for r in rr]
            for (n1, r1, k1), (n2_, r2, k2) in itertools.combinations(todos, 2):
                ox = min(r1[2], r2[2]) - max(r1[0], r2[0]); oy = min(r1[3], r2[3]) - max(r1[1], r2[1])
                if ox > 0.02 and oy > 0.02:
                    s.E("superficie", f"{n1} / {n2_}", (max(r1[0], r2[0]) + min(r1[2], r2[2])) / 2, (max(r1[1], r2[1]) + min(r1[3], r2[3])) / 2, f"se pisan {n2(ox * oy)} m²", "0", "locales superpuestos")
            # piso vs locales
            f = s.piso(lv)
            slab = s.grid(); loc = s.grid(); locc = s.grid()
            for b in s.box:
                if b.m == "pisoInt" and b.g == ("pb" if lv == 1 else "pa") and abs(b.z2 - f) < 0.03: s.pinta(slab, b.x1, b.y1, b.x2, b.y2)
            for nm, rr, k in s.rooms_lv(lv):
                for r in rr:
                    s.pinta(loc, *r)
                    if k == "c": s.pinta(locc, *r)
            for G, msg in ((slab & ~loc, "piso cubierto sin local asignado"), (locc & ~slab, "local cubierto sin losa/piso")):
                n = int(G.sum())
                if n * s.res ** 2 > 0.15:
                    ii, jj = np.nonzero(G); x, y = s.xy(int(np.median(ii)), int(np.median(jj)))
                    s.E("superficie", "PB" if lv == 1 else "PA", x, y, f"{n2(n * s.res ** 2)} m²", "0", msg)
        tot = s.sup["pb"] + s.sup["pa"]
        if abs(tot - s.sup["tot"]) > 0.02: s.E("superficie", "total", 0, 0, n2(s.sup["tot"]), n2(tot), "total del menú ≠ PB + PA")
        if tot > 140.05: s.A("superficie", "total", 0, 0, f"{n2(tot)} m²", "≤ 140,00 m²", "excede el máximo del IPV (Alt. I)")

    def normas(s):
        o = s.opc
        semi = sum((r[2] - r[0]) * (r[3] - r[1]) for nm, rr, k in s.rooms_lv(1, "s") for r in rr if "tendedero" not in nm.lower())
        pb = s.sup["pb"]; fos = (pb + semi) / LOTE
        if fos > 0.50 + 1e-4: s.E("norma", "FOS", 0, 0, f"{fos:.3f}", "≤ 0,50", "PB cubierta + semicubiertos / lote")
        # retiros: todo lo construido (no muebles ni terreno)
        for b in s.box:
            if b.g not in ("pb", "pa", "gal", "roof"): continue
            if b.m in ("grass", "dry", "walk", "pisoExt", "led", "rail") and b.z2 < 0.2: continue
            if b.x1 < RET_O - 0.01: s.E("retiro", "oeste", b.x1, (b.y1 + b.y2) / 2, f"{n2(b.x1)} m", f"≥ {n2(RET_O)} m", f"{b.m}/{b.g}")
            if b.x2 > FR - RET_E + 0.01:
                if not (b.m == "metal" and b.z2 <= 2.5 + 0.01): s.E("retiro", "este", b.x2, (b.y1 + b.y2) / 2, f"{n2(FR - b.x2)} m", f"≥ {n2(RET_E)} m", f"{b.m}/{b.g} (solo pérgola metálica ≤2,50 sin cubrir)")
            if b.y1 < RET_FR - 0.01 and b.z2 > 0.3: s.E("retiro", "frente", (b.x1 + b.x2) / 2, b.y1, f"{n2(b.y1)} m", f"≥ {n2(RET_FR)} m", f"{b.m}/{b.g}")
            if b.y2 > FO - RET_FO + 0.01: s.E("retiro", "fondo", (b.x1 + b.x2) / 2, b.y2, f"{n2(FO - b.y2)} m", f"≥ {n2(RET_FO)} m", f"{b.m}/{b.g}")
            if b.z2 > 8.0 + 0.01 and b.g != "roof": s.E("norma", "altura máx.", b.x1, b.y1, n2(b.z2), "≤ 8,00", b.m)
        fr = min((b.y1 for b in s.box if b.g in ("pb", "pa") and b.z2 > 1.0), default=99)
        if fr > RET_FR_MAX + 0.01: s.E("retiro", "frente", 0, fr, f"{n2(fr)} m", f"≤ {n2(RET_FR_MAX)} m", "retiro de frente máximo")
        # tendedero (3.14)
        tend = [(nm, rr, k) for nm, rr, k in s.rooms_lv(1, "csd") if "tendedero" in nm.lower()]
        if not tend: s.E("norma", "tendedero", 0, 0, "no hay", "patio de servicio / tendedero", "reglamento 3.14")
        for nm, rr, k in tend:
            r = max(rr, key=lambda r: (r[2] - r[0]) * (r[3] - r[1])); cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
            mu = [b for b in s.cajas(1, 0.3, 1.5, lambda b: b.g in ("pb", "gal", "ext") and b.m in SOLIDO | {"glass", "slat"} and b.g != "furn")]
            ax, ay = s.claro(mu, cx, cy)
            if ax * ay < 4.5 - 0.01: s.E("norma", nm, cx, cy, f"{n2(ax)} × {n2(ay)} = {n2(ax * ay)} m²", "≥ 4,50 m²", "reglamento 3.14 (libre)")
            if min(ax, ay) < 1.75 - TOL: s.E("norma", nm, cx, cy, f"lado {n2(min(ax, ay))}", "≥ 1,75", "reglamento 3.14")
            # semicubierto ≤ 50%
            G = s.grid(); T = s.grid(); s.pinta(G, *r)
            for b in s.box:
                if b.g in ("gal", "pb", "pa", "roof") and b.z1 > 1.9 and b.z1 < 4.5 and b.m not in ("perg", "rail", "led", "glass") and b.area() > 0.3: s.pinta(T, b.x1, b.y1, b.x2, b.y2)
            fr_ = (G & T).sum() / max(1, G.sum())
            if fr_ > 0.5 + 0.02: s.E("norma", nm, cx, cy, f"{fr_ * 100:.0f}% techado", "≤ 50%", "reglamento 3.14")
        # programa mínimo IPV
        nombres = [nm.lower() for nm, l, rr, k in s.rooms]
        if not any("cocina" in n for n in nombres) or not any("comedor" in n for n in nombres): s.E("norma", "IPV", 0, 0, "falta", "cocina-comedor", "programa mínimo")
        if not any(("dorm" in n or n == "suite") for n in nombres): s.E("norma", "IPV", 0, 0, "falta", "≥ 1 dormitorio", "programa mínimo")
        lav_c = any(("lavand" in nm.lower() or "lavadero" in nm.lower()) and k == "c" for nm, l, rr, k in s.rooms)
        lav_fx = [b for b in s.box if b.tag == "lavarropas"]
        if not lav_c and not lav_fx: s.E("norma", "IPV", 0, 0, "falta", "lavadero cubierto", "programa mínimo")
        elif not lav_c: s.A("norma", "IPV", lav_fx[0].x1, lav_fx[0].y1, "lavadero en placard", "lavadero cubierto", "confirmar con el IPV que el placard vale como lavadero")

    # ---- locales: lados y superficies mínimas ----
    REGLAS = [  # (predicado nombre, lado mín, sup mín, etiqueta)
        (lambda n: n == "suite", 2.80, 10.0, "dormitorio principal"),
        (lambda n: n.startswith("dorm"), 2.50, 7.5, "dormitorio"),
        (lambda n: n == "cocina", 1.60, 5.0, "cocina"),
        (lambda n: n.startswith("baño"), 1.50, 3.2, "baño completo"),
        (lambda n: n == "toilette", 0.90, 0.9 * 1.3, "toilette"),
        (lambda n: n.startswith("lavand"), 1.50, 0, "lavadero"),
        (lambda n: n.startswith("estar"), 2.50, 7.5, "estar"),
    ]
    def libres(s, lv, nm, rr):
        r = max(rr, key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
        cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
        mu = s.muros(lv, 0.3, 1.5)
        ax, ay = s.claro(mu, cx, cy)
        return ax, ay, cx, cy, r
    def locales(s):
        s.libre = {}
        for lv in (1, 2):
            for nm, rr, k in s.rooms_lv(lv, "c"):
                ax, ay, cx, cy, r = s.libres(lv, nm, rr)
                s.libre[nm] = (ax, ay)
                n = nm.lower()
                for pred, lado, sup, et in s.REGLAS:
                    if pred(n):
                        if min(ax, ay) < lado - TOL: s.E("local", nm, cx, cy, f"lado libre {n2(min(ax, ay))} ({n2(ax)} × {n2(ay)})", f"≥ {n2(lado)}", et)
                        if ax * ay < sup - 0.01: s.E("local", nm, cx, cy, f"{n2(ax * ay)} m² libres", f"≥ {n2(sup)} m²", et)
                        break
        # living-comedor
        lc = [(nm, rr) for nm, rr, k in s.rooms_lv(1, "c") if nm in ("Living", "Comedor")]
        if lc:
            tot = 0
            for nm, rr in lc:
                ax, ay = s.libre[nm]; tot += ax * ay
                if nm == "Living" and min(ax, ay) < 3.0 - TOL: s.E("local", nm, 0, 0, f"lado libre {n2(min(ax, ay))}", "≥ 3,00", "living-comedor")
            if tot < 16: s.E("local", "Living + comedor", 0, 0, f"{n2(tot)} m²", "≥ 16 m²", "")
        # galería con mesa
        for nm, rr, k in s.rooms_lv(1, "s"):
            if nm == "Galería":
                mesas = [b for b in s.box if b.tag == "mesa" and any(r[0] <= (b.x1 + b.x2) / 2 <= r[2] and r[1] <= (b.y1 + b.y2) / 2 <= r[3] for r in rr)]
                if mesas:
                    ax, ay, cx, cy, r = s.libres(1, nm, rr)
                    if min(ax, ay) < 2.5 - TOL: s.E("local", nm, cx, cy, f"profundidad {n2(min(ax, ay))}", "≥ 2,50 con mesa", "")

    def techo_en(s, lv, x, y):
        f = s.piso(lv); z = 99
        for b in s.box:
            if b.g in ("pb", "pa", "roof", "gal") and b.contiene(x, y, -0.01) and b.z1 > f + 0.5 and b.m not in ("rail", "led", "glass", "tread", "perg") and b.tag not in ("escalon", "descanso", "zanca", "mueble"):
                if (b.x2 - b.x1) > 0.3 and (b.y2 - b.y1) > 0.3: z = min(z, b.z1)
        return z - f
    def alturas(s):
        for lv in (1, 2):
            for nm, rr, k in s.rooms_lv(lv, "cs"):
                r = max(rr, key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
                cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
                if nm == "Living": cx, cy = r[2] - 0.6, r[1] + 0.6
                h = s.techo_en(lv, cx, cy)
                if h > 50: continue
                n = nm.lower()
                req = 2.40 if (n.startswith("galer") or k == "s") else (2.40 if n.startswith(("baño", "toilette")) and lv == 1 and h < 3.0 else (3.0 if lv == 1 else 2.60))
                if n in ("zaguán", "cochera", "cochera en tándem"): req = 2.10
                if h < req - TOL: s.E("altura", nm, cx, cy, f"h libre {n2(h)}", f"≥ {n2(req)}", "")

    # ---- geometría de muros ----
    def wrect(s, w):
        t = w["t"]
        return (w["a"], w["c"] - t / 2, w["b"], w["c"] + t / 2) if w["dir"] == "x" else (w["c"] - t / 2, w["a"], w["c"] + t / 2, w["b"])
    def geometria(s):
        W = s.walls
        for w in W:
            # aberturas dentro del muro
            for op in w["ops"]:
                oa, ob, sl, hd, k = op[:5]
                if oa < w["a"] - 0.005 or ob > w["b"] + 0.005: s.E("geometría", "abertura", *s.P({"dir": w["dir"], "c": w["c"]}, oa, 0), f"{n2(oa)}→{n2(ob)}", f"dentro de {n2(w['a'])}→{n2(w['b'])}", "abertura fuera del muro")
                if sl < w["z1"] - 0.01 or hd > w["z2"] + 0.01: s.E("geometría", "abertura", *s.P({"dir": w["dir"], "c": w["c"]}, oa, 0), f"z {n2(sl)}→{n2(hd)}", f"muro z {n2(w['z1'])}→{n2(w['z2'])}", "abertura más alta que el muro")
                for w2 in W:
                    if w2 is w or w2["g"] != w["g"] or w2["dir"] == w["dir"]: continue
                    if not (w2["z1"] < hd and w2["z2"] > sl): continue
                    if w2["a"] - 0.001 < w["c"] < w2["b"] + 0.001 or (w2["a"] <= w["c"] + w["t"] / 2 and w2["b"] >= w["c"] - w["t"] / 2):
                        lo, hi = w2["c"] - w2["t"] / 2, w2["c"] + w2["t"] / 2
                        if lo < ob - 0.02 and hi > oa + 0.02 and (w2["a"] < w["c"] - w["t"] / 2 + 0.01 or w2["b"] > w["c"] + w["t"] / 2 - 0.01):
                            s.E("geometría", "abertura", *s.P({"dir": w["dir"], "c": w["c"]}, (lo + hi) / 2, 0), "un muro cruza la abertura", "abertura libre", f"muro en {n2(w2['c'])}")
        for w1, w2 in itertools.combinations(W, 2):
            if w1["g"] != w2["g"] or not (w1["z1"] < w2["z2"] - 0.05 and w2["z1"] < w1["z2"] - 0.05): continue
            r1, r2 = s.wrect(w1), s.wrect(w2)
            ox = min(r1[2], r2[2]) - max(r1[0], r2[0]); oy = min(r1[3], r2[3]) - max(r1[1], r2[1])
            if ox > 0.005 and oy > 0.005:
                tmax = max(w1["t"], w2["t"]) + 0.02
                if (ox > tmax and oy > 0.005 and w1["dir"] == w2["dir"] == "x") or (oy > tmax and ox > 0.005 and w1["dir"] == w2["dir"] == "y") or (ox > tmax and oy > tmax):
                    s.E("geometría", "muros", (max(r1[0], r2[0]) + min(r1[2], r2[2])) / 2, (max(r1[1], r2[1]) + min(r1[3], r2[3])) / 2, f"se superponen {n2(ox)} × {n2(oy)}", "0", "muros superpuestos")
        # huecos chicos entre la punta de un muro y otro
        for w in W:
            for end, sg in ((w["a"], -1), (w["b"], 1)):
                best = 9
                for w2 in W:
                    if w2 is w or w2["g"] != w["g"] or not (w2["z1"] < w["z2"] and w2["z1"] < w["z2"] - 0.3 and w2["z2"] > w["z1"] + 0.3): continue
                    r2 = s.wrect(w2)
                    if w["dir"] == "x":
                        if not (r2[1] - 0.001 <= w["c"] <= r2[3] + 0.001): continue
                        lo, hi = r2[0], r2[2]
                    else:
                        if not (r2[0] - 0.001 <= w["c"] <= r2[2] + 0.001): continue
                        lo, hi = r2[1], r2[3]
                    if lo - 0.001 <= end <= hi + 0.001: best = 0; break     # la punta ya está dentro de otro muro
                    g = (lo - end) if sg > 0 else (end - hi)
                    if g > -0.001: best = min(best, g)
                if 0.006 < best < 0.30:
                    s.E("geometría", "muros", *s.P({"dir": w["dir"], "c": w["c"]}, end, 0), f"hueco de {n2(best)}", "0 (o ≥ 0,30)", "hueco entre muros")

    # ---- acceso y cierre de locales (raster) ----
    def bloqueo(s, lv):
        """Muros a la altura de una persona (ventanas incluidas); paños a nivel de piso y puertas quedan libres."""
        f = s.piso(lv); G = s.grid()
        for b in s.box:
            if b.g not in s.grupos(lv) or not b.zcruza(f + 0.4, f + 1.6): continue
            if b.m == "glass" and b.z1 <= f + 0.1: continue
            if b.m in SOLIDO | {"glass", "rail"} or b.tag in ("cerco",) or (b.m == "hedge"):
                s.pinta(G, b.x1, b.y1, b.x2, b.y2)
        for b in s.box:   # cercos verdes del lote
            if b.m == "hedge" and lv == 1: s.pinta(G, b.x1, b.y1, b.x2, b.y2)
        return G
    def flood(s, G, seeds):
        R = s.grid(); st = []
        for x, y in seeds:
            i, j = s.ij(x, y)
            if 0 <= i < s.NY and 0 <= j < s.NX and not G[i, j]: R[i, j] = True; st.append((i, j))
        while st:
            i, j = st.pop()
            for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = i + di, j + dj
                if 0 <= a < s.NY and 0 <= b < s.NX and not R[a, b] and not G[a, b]: R[a, b] = True; st.append((a, b))
        return R
    def acceso(s):
        G1 = s.bloqueo(1); R1 = s.flood(G1, [(8.6, -1.0)])
        s.R = {1: R1}
        G2 = s.bloqueo(2)
        esc = [b for b in s.box if b.tag == "escalon"]
        seeds = []
        if esc:
            top = max(esc, key=lambda b: b.z2)
            seeds = [((top.x1 + top.x2) / 2, (top.y1 + top.y2) / 2)]
        R2 = s.flood(G2, seeds) if seeds else s.grid()
        s.R[2] = R2
        for lv, R in ((1, R1), (2, R2)):
            for nm, rr, k in s.rooms_lv(lv, "csd"):
                ok = False
                for r in rr:
                    T = s.grid(); s.pinta(T, *r, shrink=0.15)
                    if (T & R).any(): ok = True
                if not ok:
                    r = rr[0]; s.E("acceso", nm, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, "no se llega", "accesible", "local sin acceso" + (" (desde la escalera)" if lv == 2 else " (desde la vereda)"))
        # cierre: borde de locales cubiertos contra exterior
        for lv in (1, 2):
            G = s.bloqueo(lv).copy()
            for d in s.puertas():
                if d["lv"] != lv or d["k"] == "o": continue
                p1, p2 = s.P(d, d["oa"], -d["t"] / 2), s.P(d, d["ob"], d["t"] / 2)
                s.pinta(G, min(p1[0], p2[0]), min(p1[1], p2[1]), max(p1[0], p2[0]), max(p1[1], p2[1]))
            C = s.grid()
            for nm, rr, k in s.rooms_lv(lv, "cv"):
                for r in rr: s.pinta(C, *r)
            for nm, rr, k in s.rooms_lv(lv, "c"):
                for r in rr:
                    for (x1, y1, x2, y2) in ((r[0] + 0.1, r[1] - 0.03, r[2] - 0.1, r[1] + 0.03), (r[0] + 0.1, r[3] - 0.03, r[2] - 0.1, r[3] + 0.03), (r[0] - 0.03, r[1] + 0.1, r[0] + 0.03, r[3] - 0.1), (r[2] - 0.03, r[1] + 0.1, r[2] + 0.03, r[3] - 0.1)):
                        T = s.grid(); s.pinta(T, x1, y1, x2, y2)
                        T &= ~G
                        # celdas del eje que no son muro: del otro lado tiene que haber otro local cubierto o vacío
                        nx_, ny_ = (0, -0.12) if y2 - y1 < 0.1 and abs(y1 + 0.03 - r[1]) < 1e-6 else (0, 0.12) if y2 - y1 < 0.1 else (-0.12, 0) if abs(x1 + 0.03 - r[0]) < 1e-6 else (0.12, 0)
                        ii, jj = np.nonzero(T)
                        for i_, j_ in zip(ii, jj):
                            xx, yy = s.xy(i_, j_); o_ = s.room_at(lv, xx + nx_, yy + ny_, 'cv')
                            if o_: T[i_, j_] = False
                        # que el hueco atraviese: celdas libres también del lado de adentro
                        if T.sum() * s.res ** 2 > 0.04:
                            ii, jj = np.nonzero(T); x, y = s.xy(int(np.median(ii)), int(np.median(jj)))
                            # descartar huecos que sólo tocan otro local por diagonal
                            s.E("geometría", nm, x, y, f"abierto {n2(T.sum() * s.res / 2)} m de borde", "cerrado por muros o aberturas", "local cubierto sin cerrar")

    # ---- puertas: medidas, margen a la esquina ----
    def req_puerta(s, d, a, b):
        ns = [x[0].lower() for x in (a, b) if x]
        ks = [x[1] for x in (a, b) if x]
        if d["k"] == "D" and any(n in ("recibidor",) for n in ns): return 0.90, 2.10, "acceso principal"
        if d["k"] == "c" and ("s" in ks or "d" in ks or len(ks) < 2): return 0.90, 2.05, "paño corredizo a galería/patio (por hoja)"
        if any(n.startswith(("baño",)) for n in ns): return 0.70, 2.05, "baño"
        if any(n.startswith(("toilette", "lavand", "lavadero", "despensa", "guardado")) for n in ns): return 0.70, 2.05, "toilette/lavadero/despensa"
        if any(n.startswith(("dorm", "suite", "vestidor", "pasillo")) for n in ns): return 0.80, 2.05, "dormitorio / circulación a dormitorios"
        if any(n.startswith("cochera") for n in ns): return 0.80, 2.05, "cochera a la casa"
        return 0.80, 2.05, "puerta"
    def puertas_chk(s):
        for d in s.puertas():
            if d["k"] == "o": continue
            a, b = s.lados(d)
            nm = " / ".join(x[0] for x in (a, b) if x) or "exterior"
            req, hreq, et = s.req_puerta(d, a, b)
            x, y = d["mid"]
            if d["k"] == "c":
                n = max(1, math.ceil(d["W"] / 1.7)); hoja = d["W"] / max(2, n) if d["W"] > 1.2 else d["W"] - 0.1
                if hoja < req - TOL: s.E("puerta", nm, x, y, f"paso por hoja {n2(hoja)} (vano {n2(d['W'])})", f"≥ {n2(req)}", et)
            else:
                hoja = d["W"] - 0.10
                if hoja < req - TOL: s.E("puerta", nm, x, y, f"hoja {n2(hoja)} (vano {n2(d['W'])})", f"≥ {n2(req)}", et)
            hh = d["h"] - d["f"] - 0.05
            if hh < hreq - TOL: s.E("puerta", nm, x, y, f"hoja alto {n2(hh)} (vano {n2(d['h'] - d['f'])})", f"≥ {n2(hreq)}", et)
            # margen entre marco y esquina
            for jamb, sg in ((d["oa"], -1), (d["ob"], 1)):
                best = None
                for w2 in s.walls:
                    if w2["g"] != d["w"]["g"] or w2["dir"] == d["dir"]: continue
                    if not (w2["a"] - 0.02 <= d["c"] + d["t"] / 2 and w2["b"] + 0.02 >= d["c"] - d["t"] / 2): continue
                    if not (w2["z1"] < d["h"] and w2["z2"] > d["s"] + 0.5): continue
                    face = w2["c"] + w2["t"] / 2 if sg < 0 else w2["c"] - w2["t"] / 2
                    g = (jamb - face) if sg < 0 else (face - jamb)
                    if g > -0.01 and (best is None or g < best): best = g
                if best is None:
                    end = d["w"]["a"] if sg < 0 else d["w"]["b"]
                    best = abs(jamb - end) if abs(jamb - end) < 0.5 else None
                    if best is not None and best < 0.005: best = None   # abertura en la punta libre de un muro: no hay esquina
                if best is not None and best < 0.10 - TOL and d["k"] in "dD":
                    s.E("puerta", nm, *s.P(d, jamb, 0), f"marco a {n2(max(best, 0))} de la esquina", "≥ 0,10", "")
            # baño chico: corrediza o abre hacia afuera
            for side, sg_ in ((a, 1), (b, -1)):
                if side and side[0].lower().startswith(("baño", "toilette")) and d["k"] == "d":
                    abre = s.lado_abre(d)
                    hacia = 1 if (d["dir"] == "x" and abre > 0) or (d["dir"] == "y" and abre < 0) else -1
                    lib = s.libre.get(side[0], (9, 9)) if hasattr(s, "libre") else (9, 9)
                    if hacia == sg_ and lib[0] * lib[1] < 3.0: s.E("puerta", side[0], x, y, "abre hacia adentro de un baño chico", "corrediza o hacia afuera", "")

    # ---- barridos ----
    def barridos(s):
        P = s.puertas()
        sw = {id(d): s.barrido(d) for d in P}
        for lv in (1, 2):
            obs = [b for b in s.box if b.m not in MUEBLE_IGN and (b.z2 - b.z1) >= 0.025 and b.m not in ("pisoInt", "pisoExt", "walk", "grass", "dry", "deck", "aber")
                   and (b.g in s.grupos(lv) or b.g == "furn") and s.nivel_de(b) == lv]
            for d in [d for d in P if d["lv"] == lv and sw[id(d)]]:
                f = d["f"]; pts = sw[id(d)]
                cand = [b for b in obs if b.zcruza(f + 0.03, f + 2.0) and not (b.z2 <= f + 0.03)]
                golpes = collections.Counter()
                for (x, y) in pts:
                    for b in cand:
                        if b.x1 + 0.005 < x < b.x2 - 0.005 and b.y1 + 0.005 < y < b.y2 - 0.005:
                            golpes[(b.tag or b.m, round(b.x1, 2), round(b.y1, 2))] += 1
                a, bb = s.lados(d); nm = " / ".join(x[0] for x in (a, bb) if x)
                for (t, bx, by), n in golpes.items():
                    if n >= 2: s.E("barrido", nm, *d["mid"], f"la hoja choca con {t} en ({n2(bx)}, {n2(by)})", "barrido libre", "")
                for e in [e for e in P if e is not d and e["lv"] == lv and sw[id(e)]]:
                    if id(e) < id(d): continue
                    se = sw[id(e)]
                    if not se: continue
                    # puntos de d dentro del cuarto de círculo de e
                    Ga = set((round(x / 0.08), round(y / 0.08)) for x, y in pts); Gb = set((round(x / 0.08), round(y / 0.08)) for x, y in se)
                    if len(Ga & Gb) >= 3:
                        a2, b2 = s.lados(e); nm2 = " / ".join(x[0] for x in (a2, b2) if x)
                        s.E("barrido", nm, *d["mid"], f"se cruza con el barrido de la puerta {nm2} ({n2(e['mid'][0])}, {n2(e['mid'][1])})", "barridos sin cruzarse", "")

    # ---- circulaciones ----
    def ancho_min(s, lv, r, eje, cajas, paso=0.1, margen=0.25):
        """Ancho libre mínimo de una franja r medido perpendicular a 'eje' ('x' = el pasillo corre en x)."""
        out = []
        if eje == "x":
            cy = (r[1] + r[3]) / 2; x = r[0] + margen
            while x <= r[2] - margen + 1e-9:
                out.append((s.ray(cajas, x, cy, 0, -1) + s.ray(cajas, x, cy, 0, 1), x, cy)); x += paso
        else:
            cx = (r[0] + r[2]) / 2; y = r[1] + margen
            while y <= r[3] - margen + 1e-9:
                out.append((s.ray(cajas, cx, y, -1, 0) + s.ray(cajas, cx, y, 1, 0), cx, y)); y += paso
        return min(out) if out else (99, 0, 0)
    def circulaciones(s):
        for lv in (1, 2):
            caj = s.obst(lv, 0.05, 1.9)
            caj = [b for b in caj if b.tag not in ("escalon", "descanso", "zanca") or lv == 1]
            for nm, rr, k in s.rooms_lv(lv, "c"):
                if not nm.lower().startswith("pasillo"): continue
                for r in rr:
                    w, h = r[2] - r[0], r[3] - r[1]
                    if max(w, h) < 1.0: continue
                    eje = "x" if w >= h else "y"
                    a, x, y = s.ancho_min(lv, r, eje, caj)
                    largo = max(w, h)
                    # puertas en los dos lados largos
                    lados = set()
                    for d in s.puertas():
                        if d["lv"] != lv or d["k"] == "o": continue
                        mx, my = d["mid"]
                        if eje == "x" and d["dir"] == "x" and r[0] - 0.1 <= mx <= r[2] + 0.1 and abs(d["c"] - r[1]) < 0.15: lados.add("s")
                        if eje == "x" and d["dir"] == "x" and r[0] - 0.1 <= mx <= r[2] + 0.1 and abs(d["c"] - r[3]) < 0.15: lados.add("n")
                        if eje == "y" and d["dir"] == "y" and r[1] - 0.1 <= my <= r[3] + 0.1 and abs(d["c"] - r[0]) < 0.15: lados.add("o")
                        if eje == "y" and d["dir"] == "y" and r[1] - 0.1 <= my <= r[3] + 0.1 and abs(d["c"] - r[2]) < 0.15: lados.add("e")
                    req = 1.20 if (len(lados) >= 2 or largo > 5 or lv == 2) else 1.10
                    if a < req - TOL: s.E("circulación", nm, x, y, f"ancho libre {n2(a)}", f"≥ {n2(req)}", ("distribuidor PA" if lv == 2 else "puertas en los dos lados" if len(lados) >= 2 else "pasillo"))
        # recibidor: círculo de 1,50 detrás de la puerta de entrada
        for d in s.puertas():
            a, b = s.lados(d)
            if d["k"] != "D" or not any(x and x[0] == "Recibidor" for x in (a, b)): continue
            sg = 1 if (a and a[0] == "Recibidor") else -1
            cx, cy = s.P(d, (d["oa"] + d["ob"]) / 2, sg * (d["t"] / 2 + 0.76))
            caj = s.obst(1, 0.05, 1.9)
            for bx in caj:
                nx, ny = min(max(cx, bx.x1), bx.x2), min(max(cy, bx.y1), bx.y2)
                if math.hypot(nx - cx, ny - cy) < 0.75 - 0.01:
                    s.E("circulación", "Recibidor", cx, cy, f"{bx.tag or bx.m} a {n2(math.hypot(nx - cx, ny - cy))} del centro", "círculo libre Ø 1,50", "detrás de la puerta de entrada"); break
        # placares: frente libre
        for lv in (1, 2):
            caj = s.obst(lv, 0.05, 1.9)
            for b in [b for b in s.box if b.tag in ("placard", "placard_c") and s.nivel_de(b) == lv]:
                frente = s.frente(b, lv)
                if frente is None: continue
                lado, dist, x, y = frente
                req = 0.70 if b.tag == "placard_c" else 0.90 + 0.55
                if dist < req - TOL: s.E("circulación", "placard", x, y, f"frente libre {n2(dist)}", f"≥ {n2(req)}", "corredizo" if b.tag == "placard_c" else "hojas batientes: 0,90 + hoja")
    def frente(s, b, lv):
        """El lado del mueble que no toca muro y la distancia libre delante (sobre el eje del mueble)."""
        caj = [c for c in s.obst(lv, 0.05, 1.9) if c is not b and c.tag not in ("escalon", "descanso")]
        cx, cy = (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2
        best = None
        for dx, dy, px, py in ((1, 0, b.x2, cy), (-1, 0, b.x1, cy), (0, 1, cx, b.y2), (0, -1, cx, b.y1)):
            d = s.ray(caj, px + dx * 0.001, py + dy * 0.001, dx, dy)
            # el frente es el lado largo con más espacio
            largo = (b.y2 - b.y1) if dx else (b.x2 - b.x1)
            if best is None or (d, largo) > (best[1], best[4]): best = (dx, d, px, py, largo)
        return (best[0], best[1], best[2], best[3]) if best else None

    # ---- cocina y comedor ----
    def cocina_comedor(s):
        mes = [b for b in s.box if b.tag == "mesada"]; isl = [b for b in s.box if b.tag == "isla"]
        caj = s.obst(1, 0.05, 1.2)
        for i in isl:
            for m in mes:
                ox = min(i.x2, m.x2) - max(i.x1, m.x1); oy = min(i.y2, m.y2) - max(i.y1, m.y1)
                if ox > 0.3 and oy < 0:
                    g = max(i.y1, m.y1) - min(i.y2, m.y2)
                    if g < 1.10 - TOL or g > 1.6: s.E("cocina", "Cocina", (max(i.x1, m.x1) + min(i.x2, m.x2)) / 2, (i.y1 + m.y2) / 2, f"mesada–isla {n2(g)}", "1,10–1,20", "")
                if oy > 0.3 and ox < 0:
                    g = max(i.x1, m.x1) - min(i.x2, m.x2)
                    if g < 1.10 - TOL or g > 1.6: s.E("cocina", "Cocina", (i.x1 + m.x2) / 2, (max(i.y1, m.y1) + min(i.y2, m.y2)) / 2, f"mesada–isla {n2(g)}", "1,10–1,20", "")
            # alrededor de la isla: al menos un paso de 0,90 a un costado y 0,90 del lado de afuera
            for dx, dy, px, py in ((1, 0, i.x2, (i.y1 + i.y2) / 2), (-1, 0, i.x1, (i.y1 + i.y2) / 2), (0, 1, (i.x1 + i.x2) / 2, i.y2), (0, -1, (i.x1 + i.x2) / 2, i.y1)):
                d = s.ray([c for c in caj if c is not i and c.tag != "isla"], px, py, dx, dy)
                if 0.02 < d < 0.90 - TOL: s.E("cocina", "Cocina", px + dx * d / 2, py + dy * d / 2, f"paso junto a la isla {n2(d)}", "≥ 0,90 (o contra el muro)", "")
        # comedor: 0,90 detrás de cada silla
        mesas = [b for b in s.box if b.tag == "mesa" and b.z2 - b.z1 < 0.2 and s.nivel_de(b) == 1]
        for sl in [b for b in s.box if b.tag == "silla" and b.z1 < 0.3]:
            sx, sy = (sl.x1 + sl.x2) / 2, (sl.y1 + sl.y2) / 2
            if not mesas: break
            m = min(mesas, key=lambda m: math.hypot(min(max(sx, m.x1), m.x2) - sx, min(max(sy, m.y1), m.y2) - sy))
            mx, my = min(max(sx, m.x1), m.x2), min(max(sy, m.y1), m.y2)
            if abs(mx - sx) > abs(my - sy): dx, dy = (1 if sx > mx else -1), 0
            else: dx, dy = 0, (1 if sy > my else -1)
            px, py = (sl.x2 if dx > 0 else sl.x1 if dx < 0 else sx), (sl.y2 if dy > 0 else sl.y1 if dy < 0 else sy)
            d = s.ray([c for c in caj if c.tag not in ("silla", "mesa") or (c.tag == "silla" and c is not sl and not (c.x1 <= sx <= c.x2 or c.y1 <= sy <= c.y2))], px, py, dx, dy)
            loc = s.room_at(1, sx, sy)
            if d < 0.90 - TOL: s.E("comedor", loc[0] if loc else "comedor", sx, sy, f"detrás de la silla {n2(d)}", "≥ 0,90", "")

    # ---- baños ----
    def banios(s):
        for lv in (1, 2):
            for nm, rr, k in s.rooms_lv(lv, "c"):
                n = nm.lower()
                if not n.startswith(("baño", "toilette")): continue
                dentro = lambda b: any(r[0] - 0.05 <= (b.x1 + b.x2) / 2 <= r[2] + 0.05 and r[1] - 0.05 <= (b.y1 + b.y2) / 2 <= r[3] + 0.05 for r in rr) and s.nivel_de(b) == lv
                fx = collections.defaultdict(list)
                for b in s.box:
                    if b.tag in ("inodoro", "lavatorio", "ducha", "bidet") and dentro(b): fx[b.tag].append(b)
                r = rr[0]; cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
                pide = ["inodoro", "lavatorio"] + (["ducha"] if n.startswith("baño") else [])
                for p in pide:
                    if not fx[p]: s.E("baño", nm, cx, cy, f"falta {p}", p, "baño completo" if n.startswith("baño") else "toilette")
                caj = [c for c in s.obst(lv, 0.05, 1.6) if c.tag not in ("inodoro_tapa",)]
                for b in fx["inodoro"]:
                    fr = s.frente(b, lv)
                    if fr:
                        dxy, d, x, y = fr
                        if d < 0.60 - TOL: s.E("baño", nm, x, y, f"libre delante del inodoro {n2(d)}", "≥ 0,60", "")
                        # ancho 0,80 centrado
                        ex = (b.x1 + b.x2) / 2 if abs(b.x2 - b.x1) < abs(b.y2 - b.y1) or dxy in (0,) else None
                        cxx, cyy = (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2
                        ancho = s.claro([c for c in caj if c is not b], cxx, cyy)
                        lat = ancho[1] if abs(b.x2 - b.x1) > abs(b.y2 - b.y1) else ancho[0]
                        lat = ancho[0] if (b.y2 - b.y1) > (b.x2 - b.x1) else ancho[1]
                for b in fx["lavatorio"]:
                    fr = s.frente(b, lv)
                    if fr and fr[1] < 0.70 - TOL: s.E("baño", nm, fr[2], fr[3], f"libre delante del lavatorio {n2(fr[1])}", "≥ 0,70", "")
                for b in fx["ducha"]:
                    a1, a2 = sorted((b.x2 - b.x1, b.y2 - b.y1))
                    if a1 < 0.80 - TOL: s.E("baño", nm, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, f"ducha {n2(a1)} × {n2(a2)}", "≥ 0,80 × 0,80", "")
                    elif a1 < 0.90 - TOL or a2 < 1.20 - TOL: s.A("baño", nm, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, f"ducha {n2(a1)} × {n2(a2)}", "ideal 0,90 × 1,20", "")

    # ---- dormitorios: paso alrededor de la cama ----
    def dormitorios(s):
        for lv in (1, 2):
            caj = s.obst(lv, 0.05, 1.0)
            for b in [b for b in s.box if b.tag == "cama" and s.nivel_de(b) == lv and b.z2 - b.z1 > 0.3]:
                cx, cy = (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2
                loc = s.room_at(lv, cx, cy); nm = loc[0] if loc else "dormitorio"
                ancho = min(b.x2 - b.x1, b.y2 - b.y1); doble = ancho >= 1.35
                # cabecera: el lado corto más pegado a un muro
                ot = [c for c in caj if c is not b and c.tag not in ("cabecera", "mesa_luz")]
                if (b.x2 - b.x1) > (b.y2 - b.y1):   # cama a lo largo de x
                    lados_ = [(0, 1, cx + (b.x2 - b.x1) * 0.15, b.y2), (0, -1, cx + (b.x2 - b.x1) * 0.15, b.y1)]
                    pies = [(1, 0, b.x2, cy), (-1, 0, b.x1, cy)]
                else:
                    lados_ = [(1, 0, b.x2, cy + (b.y2 - b.y1) * 0.15), (-1, 0, b.x1, cy + (b.y2 - b.y1) * 0.15)]
                    pies = [(0, 1, cx, b.y2), (0, -1, cx, b.y1)]
                dp = [(s.ray(ot, px + dx * 0.002, py + dy * 0.002, dx, dy), px, py) for dx, dy, px, py in pies]
                cab = min(dp)  # la cabecera es el lado con menos espacio
                pie = max(dp)
                if pie[0] < 0.70 - TOL: s.E("dormitorio", nm, pie[1], pie[2], f"a los pies de la cama {n2(pie[0])}", "≥ 0,70", "")
                ls = [s.ray(ot, px + dx * 0.002, py + dy * 0.002, dx, dy) for dx, dy, px, py in lados_]
                if doble:
                    for (dx, dy, px, py), l in zip(lados_, ls):
                        if l < 0.70 - TOL: s.E("dormitorio", nm, px, py, f"al costado de la cama {n2(l)}", "≥ 0,70", "cama doble")
                else:
                    if max(ls) < 0.70 - TOL: s.E("dormitorio", nm, cx, cy, f"al costado de la cama {n2(max(ls))}", "≥ 0,70", "")

    # ---- escalera ----
    def escalera(s):
        tr = sorted([b for b in s.box if b.tag in ("escalon", "descanso") and b.g == "pb"], key=lambda b: b.z2)
        if not tr: s.E("escalera", "escalera", 0, 0, "no hay", "escalera a la PA", ""); return
        zs = [s.FL] + [b.z2 for b in tr] + [s.S1]
        alz = [b - a for a, b in zip(zs, zs[1:])]
        if max(alz) > 0.18 + 0.001: s.E("escalera", "escalera", tr[0].x1, tr[0].y1, f"alzada máx. {max(alz) * 100:.1f} cm", "≤ 18 cm", "IPV")
        if max(alz) - min(alz) > 0.006: s.E("escalera", "escalera", tr[0].x1, tr[0].y1, f"alzadas de {min(alz) * 100:.1f} a {max(alz) * 100:.1f} cm", "todas iguales", "")
        a = sum(alz) / len(alz)
        cen = [((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2) for b in tr]
        info = []
        for i, b in enumerate(tr):
            w, d_ = b.x2 - b.x1, b.y2 - b.y1
            desc = b.tag == "descanso" or (min(w, d_) > 0.6)
            if i + 1 < len(tr): nx, ny = cen[i + 1][0] - cen[i][0], cen[i + 1][1] - cen[i][1]
            else: nx, ny = cen[i][0] - cen[i - 1][0], cen[i][1] - cen[i - 1][1]
            info.append((b, desc, nx, ny))
        anchos, peds = [], []
        for i, (b, desc, nx, ny) in enumerate(info):
            if desc: continue
            w, d_ = b.x2 - b.x1, b.y2 - b.y1
            if abs(nx) > abs(ny): anchos.append(d_)
            else: anchos.append(w)
            if i + 1 < len(info) and not info[i + 1][1]:
                p = max(abs(nx), abs(ny))
                if abs(abs(nx) - abs(ny)) > 0.05 and min(abs(nx), abs(ny)) < 0.05: peds.append(p)
        if anchos:
            an = min(anchos)
            if an < 0.90 - TOL: s.E("escalera", "escalera", tr[0].x1, tr[0].y1, f"ancho libre {n2(an)}", "≥ 0,90", "")
            elif an < 1.00 - TOL: s.A("escalera", "escalera", tr[0].x1, tr[0].y1, f"ancho libre {n2(an)}", "1,00 recomendado", "")
        else: an = 1.0
        if peds:
            p = min(peds); P_ = max(peds)
            if p < 0.26 - TOL or P_ > 0.30 + TOL: s.E("escalera", "escalera", tr[0].x1, tr[0].y1, f"pedada {n2(p)}–{n2(P_)}", "0,26–0,30", "")
            v = 2 * a + p
            if not (0.60 - TOL <= v <= 0.65 + TOL): s.E("escalera", "escalera", tr[0].x1, tr[0].y1, f"2a+p = {v * 100:.1f} cm", "60–65 cm", "")
        s.esc_info = dict(n=len(zs) - 1, alz=a, ped=(min(peds) if peds else 0), ancho=an)
        # descansos
        for i, (b, desc, nx, ny) in enumerate(info):
            if desc and i > 0:
                pnx, pny = info[i - 1][2], info[i - 1][3]
                prof = (b.y2 - b.y1) if abs(pny) > abs(pnx) else (b.x2 - b.x1)
                if prof < an - TOL: s.E("escalera", "descanso", (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, f"descanso {n2(prof)}", f"≥ ancho {n2(an)}", "")
        # huecos entre escalones sin contrahuella
        for (b1, *_), (b2, *_) in zip(info, info[1:]):
            gap = (b2.z2 - (b2.z2 - b2.z1)) - b1.z2 if not any(c.tag == "contrahuella" for c in s.box) else 0
            g = b2.z1 - b1.z2
            if g > 0.10 + 0.002 and not any(c.tag == "contrahuella" for c in s.box): s.E("escalera", "escalón", (b2.x1 + b2.x2) / 2, (b2.y1 + b2.y2) / 2, f"hueco entre escalones {g * 100:.1f} cm", "≤ 10 cm", "sin contrahuella"); break
        # altura libre sobre cada pedada
        over = [c for c in s.box if c.g in ("pb", "pa", "roof", "gal") and c.tag not in ("escalon", "descanso", "zanca", "contrahuella") and c.m not in ("led", "rail", "glass", "tread")]
        for b in tr:
            zt = b.z2
            for c in over:
                if c.z1 > zt + 0.05 and c.x1 < b.x2 - 0.05 and c.x2 > b.x1 + 0.05 and c.y1 < b.y2 - 0.05 and c.y2 > b.y1 + 0.05:
                    if c.z1 - zt < 2.10 - TOL:
                        s.E("escalera", "altura de paso", (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, f"{n2(c.z1 - zt)} sobre el escalón a {n2(zt)}", "≥ 2,10", f"{c.m}/{c.g}"); break
        # pie de la escalera: ancho × 1,20 libre, en espacio abierto
        b0, _, nx, ny = info[0]
        if abs(nx) > abs(ny): sg = 1 if nx > 0 else -1; zona = (b0.x1 - 1.2, b0.y1, b0.x1, b0.y2) if sg > 0 else (b0.x2, b0.y1, b0.x2 + 1.2, b0.y2)
        else: sg = 1 if ny > 0 else -1; zona = (b0.x1, b0.y1 - 1.2, b0.x2, b0.y1) if sg > 0 else (b0.x1, b0.y2, b0.x2, b0.y2 + 1.2)
        s.zona_libre(1, zona, "pie de la escalera", "ancho × 1,20 libre")
        loc = s.room_at(1, (zona[0] + zona[2]) / 2, (zona[1] + zona[3]) / 2)
        if loc and loc[0].lower().startswith("pasillo"): s.E("escalera", "pie de la escalera", (zona[0] + zona[2]) / 2, (zona[1] + zona[3]) / 2, f"arranca en {loc[0]}", "espacio abierto", "")
        # llegada arriba: ancho × ancho libre de barridos
        bl, _, nx, ny = info[-1]
        if abs(nx) > abs(ny): sg = 1 if nx > 0 else -1; zona = (bl.x2, bl.y1, bl.x2 + an, bl.y2) if sg > 0 else (bl.x1 - an, bl.y1, bl.x1, bl.y2)
        else: sg = 1 if ny > 0 else -1; zona = (bl.x1, bl.y2, bl.x2, bl.y2 + an) if sg > 0 else (bl.x1, bl.y1 - an, bl.x2, bl.y1)
        s.zona_libre(2, zona, "llegada de la escalera", "ancho × ancho libre")
        # barandas en lados abiertos
        pisos = [c for c in s.box if (c.m in PISOS or c.tag in ("escalon", "descanso")) and c.g in ("pb", "pa", "gal")]
        for b, desc, nx, ny in info:
            zt = b.z2
            lados_ = ([(b.x1 - 0.12, b.y1 + 0.05, b.x1 - 0.02, b.y2 - 0.05), (b.x2 + 0.02, b.y1 + 0.05, b.x2 + 0.12, b.y2 - 0.05)] if abs(ny) >= abs(nx) or desc else []) + \
                     ([(b.x1 + 0.05, b.y1 - 0.12, b.x2 - 0.05, b.y1 - 0.02), (b.x1 + 0.05, b.y2 + 0.02, b.x2 - 0.05, b.y2 + 0.12)] if abs(nx) > abs(ny) or desc else [])
            for z in lados_:
                cx, cy = (z[0] + z[2]) / 2, (z[1] + z[3]) / 2
                pis = max([c.z2 for c in pisos if c is not b and c.x1 < z[2] and c.x2 > z[0] and c.y1 < z[3] and c.y2 > z[1] and c.z2 <= zt + 0.05] + [s.FL])
                if zt - pis < 0.45: continue
                prot = [c for c in s.box if c.x1 < z[2] + 0.03 and c.x2 > z[0] - 0.03 and c.y1 < z[3] + 0.03 and c.y2 > z[1] - 0.03 and c.z1 <= zt + 0.15 and c.z2 >= zt + 0.9 - 0.01
                        and (c.m in SOLIDO | {"rail", "glass", "wood"}) and c.tag not in ("escalon", "descanso")]
                if not prot: s.E("escalera", "baranda", cx, cy, f"lado abierto con caída de {n2(zt - pis)}", "baranda ≥ 0,90", f"escalón a {n2(zt)}"); break
    def escalera_ext(s):
        tr = sorted([b for b in s.box if b.tag == "escalon_ext"], key=lambda b: b.z2)
        if not tr: return
        top = max((b.z2 for b in s.box if b.g == "gal" and b.m == "deck"), default=s.S1 + 0.05)
        zs = [0.0] + [b.z2 for b in tr] + [top]
        alz = [b - a for a, b in zip(zs, zs[1:])]
        if max(alz) > 0.18 + 0.001: s.E("escalera", "escalera exterior", tr[0].x1, tr[0].y1, f"alzada máx. {max(alz) * 100:.1f} cm", "≤ 18 cm", "")
        if max(alz) - min(alz) > 0.006: s.E("escalera", "escalera exterior", tr[0].x1, tr[0].y1, f"alzadas de {min(alz) * 100:.1f} a {max(alz) * 100:.1f} cm", "todas iguales", "")
        ps = [abs(((a.y1 + a.y2) - (b.y1 + b.y2)) / 2) + abs(((a.x1 + a.x2) - (b.x1 + b.x2)) / 2) for a, b in zip(tr, tr[1:])]
        if ps and (min(ps) < 0.26 - TOL or max(ps) > 0.30 + TOL): s.E("escalera", "escalera exterior", tr[0].x1, tr[0].y1, f"pedada {n2(min(ps))}–{n2(max(ps))}", "0,26–0,30", "")
        an = min(min(b.x2 - b.x1, b.y2 - b.y1) if False else (b.x2 - b.x1 if abs(tr[0].y1 - tr[-1].y1) > abs(tr[0].x1 - tr[-1].x1) else b.y2 - b.y1) for b in tr)
        if an < 0.90 - TOL: s.E("escalera", "escalera exterior", tr[0].x1, tr[0].y1, f"ancho {n2(an)}", "≥ 0,90", "")
    def zona_libre(s, lv, z, nm, exi):
        f = s.piso(lv)
        caj = [c for c in s.obst(lv, 0.05, 1.9) if c.tag not in ("escalon", "descanso", "zanca") or lv == 2]
        for c in caj:
            if c.x1 < z[2] - 0.01 and c.x2 > z[0] + 0.01 and c.y1 < z[3] - 0.01 and c.y2 > z[1] + 0.01:
                s.E("escalera", nm, (z[0] + z[2]) / 2, (z[1] + z[3]) / 2, f"ocupado por {c.tag or c.m} ({n2(c.x1)},{n2(c.y1)})", exi, ""); return
        for d in s.puertas():
            if d["lv"] != lv: continue
            for x, y in s.barrido(d):
                if z[0] < x < z[2] and z[1] < y < z[3]:
                    s.E("escalera", nm, (z[0] + z[2]) / 2, (z[1] + z[3]) / 2, "barre una puerta", exi, ""); return

    # ---- bordes de PA y terraza sin baranda ----
    def bordes(s):
        f = s.S1; FLR = s.grid(); BAR = s.grid(); LOW = s.grid(); STP = s.grid()
        for b in s.box:
            if b.g in ("pa", "gal", "pb") and abs(b.z2 - f) < 0.12 and (b.m in PISOS or b.m in ("pisoInt",)) and b.x2 - b.x1 > 0.2 and b.y2 - b.y1 > 0.2: s.pinta(FLR, b.x1, b.y1, b.x2, b.y2)
            if b.g in ("pa", "gal", "pb", "roof") and b.z2 > f - 0.5 and b.z1 < f - 0.05: s.pinta(LOW, b.x1, b.y1, b.x2, b.y2)   # techos más bajos alrededor
            if b.g in ("pa", "gal", "pb") and b.z1 <= f + 0.2 and b.z2 >= f + 0.95 and (b.m in SOLIDO | {"rail", "glass", "wood"}): s.pinta(BAR, b.x1, b.y1, b.x2, b.y2)
            # los escalones no son borde de la PA ni vacío: sus barandas (0,90 desde la pedada) las controla escalera()
            if b.tag in ("escalon", "descanso", "escalon_ext") and b.z2 > f - 1.2: s.pinta(STP, b.x1, b.y1, b.x2, b.y2)
        Fv = FLR & ~BAR & ~STP
        vac = ~FLR & ~BAR & ~LOW & ~STP
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nb = np.roll(vac, (-di, -dj), (0, 1))
            E_ = Fv & nb
            if E_.sum() > 3:
                from collections import deque
                ii, jj = np.nonzero(E_)
                # agrupar por zonas de 1 m
                vistos = set()
                for i, j in zip(ii, jj):
                    k = (i // 20, j // 20)
                    if k in vistos: continue
                    vistos.add(k); x, y = s.xy(i, j)
                    s.E("baranda", "borde PA", x, y, "borde sin baranda", "baranda ≥ 1,00 (balcón/vacío)", "")

    # ---- nadie pasa por debajo de algo a menos de 2,10 ----
    def cabeza(s):
        for lv in (1, 2):
            f = s.piso(lv)
            R = s.R.get(lv) if hasattr(s, "R") else None
            if R is None: continue
            BAJO = s.grid(); ARR = s.grid(); PUER = s.grid()
            for b in s.box:
                if b.m in MUEBLE_IGN or b.m in ("grass", "dry", "pisoInt", "pisoExt", "walk", "water", "poolIn") or b.z2 - b.z1 < 0.025: continue
                if s.nivel_de(b) not in (lv, 0) and b.g != "roof" and b.tag not in ("escalon", "descanso", "zanca"): continue
                if b.zcruza(f + 0.05, f + 0.9): s.pinta(BAJO, b.x1, b.y1, b.x2, b.y2)
                elif f + 0.9 <= b.z1 < f + 2.10 - TOL and b.m != "aber" and b.x2 - b.x1 > 0.08 and b.y2 - b.y1 > 0.08: s.pinta(ARR, b.x1, b.y1, b.x2, b.y2)
            for d in s.puertas():
                if d["lv"] != lv: continue
                p1, p2 = s.P(d, d["oa"] - 0.05, -d["t"] / 2 - 0.05), s.P(d, d["ob"] + 0.05, d["t"] / 2 + 0.05)
                s.pinta(PUER, min(p1[0], p2[0]), min(p1[1], p2[1]), max(p1[0], p2[0]), max(p1[1], p2[1]))
            # guardados bajo escalera: no son paso; se informa la altura como aviso
            GU = s.grid()
            for nm, rr, k in s.rooms_lv(lv, "c"):
                if nm.lower().startswith(("guardado", "despensa")):
                    for r in rr: s.pinta(GU, *r)
            H0 = R & ~BAJO & ARR & ~PUER & GU
            if H0.any():
                ii, jj = np.nonzero(H0); zz = min(b.z1 for b in s.box if f + 0.9 <= b.z1 < f + 2.1 and any(b.contiene(*s.xy(i, j)) for i, j in zip(ii[::7], jj[::7])))
                s.A("altura", "guardado bajo escalera", *s.xy(int(np.median(ii)), int(np.median(jj))), f"h libre mín. {n2(zz - f)}", "no es local de paso", "")
            H = R & ~BAJO & ARR & ~PUER & ~GU
            # quitar bordes de 1 celda (muebles colgados contra muros)
            n = int(H.sum())
            if n * s.res ** 2 > 0.03:
                ii, jj = np.nonzero(H); vistos = set()
                for i, j in zip(ii, jj):
                    k = (i // 16, j // 16)
                    if k in vistos: continue
                    vistos.add(k); x, y = s.xy(i, j)
                    zz = min([b.z1 for b in s.box if b.contiene(x, y) and f + 0.9 <= b.z1 < f + 2.1] + [9])
                    s.E("cabeza", (s.room_at(lv, x, y) or ("?",))[0], x, y, f"se pasa por debajo de algo a {n2(zz - f)}", "≥ 2,10", "")

    # ---- ventanas ----
    def ventanas(s):
        luz = collections.defaultdict(float); ven = collections.defaultdict(float)
        for w in s.walls:
            lv = 1 if w["g"] in ("pb", "gal", "ext") else 2
            f = s.piso(lv)
            for op in w["ops"]:
                oa, ob, sl, hd, k = op[:5]; fl = op[5] if len(op) > 5 else ""
                if k not in "vpD" or (k == "D" and "vid" not in fl): continue
                W = ob - oa; H = hd - sl; A = W * H
                d = dict(dir=w["dir"], c=w["c"])
                mid = s.P(d, (oa + ob) / 2, 0)
                e = w["t"] / 2 + 0.3
                pa, pb_ = s.P(d, (oa + ob) / 2, e), s.P(d, (oa + ob) / 2, -e)
                ra, rb = s.room_at(lv, *pa), s.room_at(lv, *pb_)
                for rr_, side in ((ra, 1), (rb, -1)):
                    if not rr_: continue
                    nm = rr_[0]
                    if nm == "Doble altura": nm = "Living"
                    luz[nm] += A * (0.0 if "op" in fl and False else 1.0)
                    ven[nm] += A * (0.25 if ("ban" in fl or "fij" in fl or "op" in fl) else 0.5)
                exterior = not (ra and ra[1] == "c" and rb and rb[1] == "c")
                if not exterior: continue
                # ventanas a menos de 3 m de un lindero (reglamento 2.7) / vistas laterales (CCyC 1979)
                x1, y1 = s.P(d, oa, 0); x2, y2 = s.P(d, ob, 0)
                frontal = []
                if w["dir"] == "y":
                    frontal = [("oeste", w["c"]), ("este", FR - w["c"])]
                    lat = [("fondo", FO - max(y1, y2))]
                else:
                    frontal = [("fondo", FO - w["c"])]
                    lat = [("oeste", min(x1, x2)), ("este", FR - max(x1, x2))]
                for ln, dist in frontal:
                    if dist < 3.0 - TOL and "op" not in fl:
                        s.E("ventana", (ra or rb or ("?",))[0], *mid, f"a {n2(dist)} del lindero {ln}, vidrio transparente", "≥ 3,00 o vidrio opaco fijo/banderola", "reglamento 2.7")
                for ln, dist in lat:
                    if dist < 0.60 - TOL and "op" not in fl:
                        s.E("ventana", (ra or rb or ("?",))[0], *mid, f"vista lateral a {n2(dist)} del lindero {ln}", "≥ 0,60 (CCyC 1979) o vidrio opaco", "")
                # tapadas por muebles altos o la escalera
                for rr_, side in ((ra, 1), (rb, -1)):
                    if not rr_ or rr_[1] not in "cs": continue
                    za = max(sl, f + 0.05)
                    z0 = w["t"] / 2; z1_ = z0 + 0.45
                    q1, q2 = s.P(d, oa + 0.05, side * z0), s.P(d, ob - 0.05, side * z1_)
                    rx1, ry1, rx2, ry2 = min(q1[0], q2[0]), min(q1[1], q2[1]), max(q1[0], q2[0]), max(q1[1], q2[1])
                    for b in s.box:
                        if b.g not in ("furn", "pb", "pa") or b.m in MUEBLE_IGN or b.m == "aber" or b.m == "glass" and b.g != "furn": continue
                        if b.g in ("pb", "pa") and b.tag not in ("escalon", "descanso", "zanca", "placard", "placard_c", "mueble", "heladera", "lavarropas"): continue
                        if not (b.z2 > za + 0.12 and b.z1 < hd - 0.1): continue
                        ox = min(b.x2, rx2) - max(b.x1, rx1); oy = min(b.y2, ry2) - max(b.y1, ry1)
                        if ox > 0 and oy > 0 and (ox if w["dir"] == "x" else oy) > 0.3 * W:
                            s.E("ventana", rr_[0], *mid, f"tapada por {b.tag or b.m} (alto {n2(b.z2 - f)})", "ventana libre", ""); break
        for lv in (1, 2):
            for nm, rr, k in s.rooms_lv(lv, "c"):
                n = nm.lower()
                if not (n.startswith(("dorm", "suite", "living", "comedor", "cocina", "estar"))): continue
                a = sum((r[2] - r[0]) * (r[3] - r[1]) for r in rr)
                if nm in ("Living", "Comedor"):
                    pass
                r = rr[0]; cx, cy = (r[0] + r[2]) / 2, (r[1] + r[3]) / 2
                if luz[nm] < a / 8 - 0.01: s.E("ventana", nm, cx, cy, f"iluminación {n2(luz[nm])} m²", f"≥ 1/8 = {n2(a / 8)} m²", "")
                if ven[nm] < a / 12 - 0.01: s.E("ventana", nm, cx, cy, f"ventilación {n2(ven[nm])} m²", f"≥ 1/12 = {n2(a / 12)} m²", "")

    # ---- recorridos con las físicas del 3D ----
    def recorridos(s):
        for r in s.g.get("walk", []):
            if not r.get("ok"):
                at = r.get("at", [0, 0, 0])
                s.E("recorrido", r["n"], at[0], at[1], f"se traba en el tramo {r.get('seg')} (pies a {n2(at[2])})", "llegar", r.get("motivo", ""))


# --------------------------------------------------------------------------------------------------
def informe(res, f=sys.stdout):
    tot_e = sum(len(r["err"]) for r in res); tot_a = sum(len(r["aviso"]) for r in res)
    # errores comunes a todas las combinaciones primero
    clave = lambda e: (e["cat"], e["local"], e["x"], e["y"], e["medido"])
    cnt = collections.Counter(clave(e) for r in res for e in r["err"])
    comunes = {k for k, n in cnt.items() if n == len(res)}
    print(f"\n=== VERIFICADOR CASA P20: {len(res)} combinaciones · {tot_e} errores · {tot_a} avisos ===", file=f)
    if comunes:
        print(f"\n--- En todas las combinaciones ({len(comunes)}) ---", file=f)
        for e in res[0]["err"]:
            if clave(e) in comunes: print(f"  ✗ [{e['cat']}] {e['local']} ({n2(e['x'])}, {n2(e['y'])}): {e['medido']} · exigido {e['exigido']}" + (f" · {e['nota']}" if e['nota'] else ""), file=f)
    for r in res:
        prop = [e for e in r["err"] if clave(e) not in comunes]
        if not prop and not r["aviso"]: continue
        print(f"\n--- {r['q']} → {n2(r['sup']['tot'])} m² ---", file=f)
        for e in prop: print(f"  ✗ [{e['cat']}] {e['local']} ({n2(e['x'])}, {n2(e['y'])}): {e['medido']} · exigido {e['exigido']}" + (f" · {e['nota']}" if e['nota'] else ""), file=f)
        for e in r["aviso"]: print(f"  ⚠ [{e['cat']}] {e['local']}: {e['medido']} · {e['exigido']}" + (f" · {e['nota']}" if e['nota'] else ""), file=f)
    return tot_e


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--todo", action="store_true"); ap.add_argument("--q"); ap.add_argument("--json"); ap.add_argument("--sin-rutas", action="store_true")
    ap.add_argument("--solo", help="categorías separadas por coma"); ap.add_argument("--html", default="3d/index.html")
    ap.add_argument("--parte", help="k/n: corre solo una de n partes (para cortar --todo en tandas)")
    ap.add_argument("--unir", nargs="+", help="une varios --json y saca el informe")
    a = ap.parse_args()
    if a.unir:
        res = [r for f in a.unir for r in json.loads(pathlib.Path(f).read_text())]
        n = informe(res)
        if a.json: pathlib.Path(a.json).write_text(json.dumps(res, ensure_ascii=False, indent=1))
        sys.exit(1 if n else 0)
    lista = [a.q] if a.q else [qs(o) for o in combos("todo" if a.todo else "min")]
    if a.parte: k, n_ = map(int, a.parte.split("/")); lista = lista[k - 1::n_]
    res = []
    for q, g in cargar(lista, rutas=not a.sin_rutas, html=a.html):
        if "_error" in g:
            res.append({"q": q, "err": [{"cat": "carga", "local": "-", "x": 0, "y": 0, "medido": g["_error"][:200], "exigido": "", "nota": ""}], "aviso": [], "sup": {"tot": 0}}); continue
        c = Casa(g).todo()
        err = c.err
        if a.solo: err = [e for e in err if e["cat"] in a.solo.split(",")]
        res.append({"q": q, "err": err, "aviso": c.aviso, "sup": g["sup"], "esc": getattr(c, "esc_info", None)})
        print(f"{q}: {len(err)} errores, {len(c.aviso)} avisos, {g['sup']['tot']:.2f} m²", file=sys.stderr, flush=True)
    n = informe(res)
    if a.json: pathlib.Path(a.json).write_text(json.dumps(res, ensure_ascii=False, indent=1))
    sys.exit(1 if n else 0)


if __name__ == "__main__":
    main()
