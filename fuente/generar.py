#!/usr/bin/env python3
"""Genera el anteproyecto (HTML -> PDF con Chrome headless).
Uso: python3 generar.py  -> escribe ../Casa_P20_Las_Palmas_Anteproyecto_v1.pdf
"""
import math, re, subprocess, pathlib

AQUI = pathlib.Path(__file__).resolve().parent
SALIDA_HTML = AQUI / "anteproyecto.html"
SALIDA_PDF = AQUI.parent / "Casa_P20_Las_Palmas_Anteproyecto_v1.pdf"

# ---------------------------------------------------------------- datos lote
FR, FO = 17.21, 30.38          # frente, fondo (m)
R_FR_MIN, R_FR_MAX, R_O, R_E, R_FONDO = 3.0, 5.0, 1.0, 3.0, 1.5
ANCHO_EDIF = FR - R_O - R_E
FONDO_EDIF = FO - R_FR_MIN - R_FONDO
SUP = 522.68

C = dict(ink="#2b2a28", soft="#6d6a64", line="#b9b2a6", paper="#fbf8f3",
         acc="#b5603a", social="#ecc9a3", intimo="#c5d3bd", serv="#d8d2c7",
         gal="#f3e2c2", patio="#e3ecd9", agua="#bcdbe6", coch="#d9d9d9",
         pa="#7a5c99")

# ---------------------------------------------------------------- SVG helpers
class Plano:
    def __init__(self, s=15.0, pad=34):
        self.s, self.pad = s, pad
        self.w = FR * s + pad * 2
        self.h = FO * s + pad * 2
        self.el = []

    def X(self, x): return self.pad + x * self.s
    def Y(self, y): return self.pad + (FO - y) * self.s

    def rect(self, x0, y0, x1, y1, fill, stroke=C["ink"], sw=1.2, dash=None, op=1, label=None, sub=None, fs=9):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.el.append(f'<rect x="{self.X(x0):.1f}" y="{self.Y(y1):.1f}" width="{(x1-x0)*self.s:.1f}" '
                       f'height="{(y1-y0)*self.s:.1f}" fill="{fill}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{sw}"{d}/>')
        if label:
            cx, cy = self.X((x0 + x1) / 2), self.Y((y0 + y1) / 2)
            off = -4 if sub else 3
            self.el.append(f'<text x="{cx:.1f}" y="{cy+off:.1f}" font-size="{fs}" text-anchor="middle" fill="{C["ink"]}" font-weight="600">{label}</text>')
            if sub:
                self.el.append(f'<text x="{cx:.1f}" y="{cy+8:.1f}" font-size="{fs-1.5}" text-anchor="middle" fill="{C["soft"]}">{sub}</text>')

    def pergola(self, x0, y0, x1, y1, label=None, vertical=False):
        self.rect(x0, y0, x1, y1, "none", stroke=C["acc"], sw=1, dash="3 2")
        if vertical:
            y = y0 + 0.5
            while y < y1:
                self.el.append(f'<line x1="{self.X(x0):.1f}" y1="{self.Y(y):.1f}" x2="{self.X(x1):.1f}" y2="{self.Y(y):.1f}" stroke="{C["acc"]}" stroke-width=".6"/>')
                y += 0.6
        else:
            x = x0 + 0.5
            while x < x1:
                self.el.append(f'<line x1="{self.X(x):.1f}" y1="{self.Y(y0):.1f}" x2="{self.X(x):.1f}" y2="{self.Y(y1):.1f}" stroke="{C["acc"]}" stroke-width=".6"/>')
                x += 0.6
        if label:
            cx, cy = self.X((x0 + x1) / 2), self.Y((y0 + y1) / 2)
            self.el.append(f'<text x="{cx:.1f}" y="{cy+3:.1f}" font-size="8" text-anchor="middle" fill="{C["acc"]}" font-weight="600" '
                           f'paint-order="stroke" stroke="{C["paper"]}" stroke-width="3">{label}</text>')

    def text(self, x, y, t, fs=8, col=None, anchor="middle", w="400", rot=0):
        tr = f' transform="rotate({rot} {self.X(x):.1f} {self.Y(y):.1f})"' if rot else ""
        self.el.append(f'<text x="{self.X(x):.1f}" y="{self.Y(y):.1f}" font-size="{fs}" text-anchor="{anchor}" '
                       f'fill="{col or C["soft"]}" font-weight="{w}"{tr}>{t}</text>')

    def star(self, x, y):
        cx, cy, r = self.X(x), self.Y(y), 6
        pts = []
        for i in range(10):
            a = math.pi / 2 + i * math.pi / 5
            rr = r if i % 2 == 0 else r * 0.45
            pts.append(f"{cx + rr*math.cos(a):.1f},{cy - rr*math.sin(a):.1f}")
        self.el.append(f'<polygon points="{" ".join(pts)}" fill="{C["acc"]}"/>')

    def circle(self, x, y, r, fill, label=None):
        self.el.append(f'<circle cx="{self.X(x):.1f}" cy="{self.Y(y):.1f}" r="{r*self.s:.1f}" fill="{fill}" stroke="{C["ink"]}" stroke-width=".8"/>')
        if label:
            self.text(x, y - r - 0.55, label, fs=7)

    def base(self, envolvente=True):
        # lote
        self.rect(0, 0, FR, FO, C["paper"], sw=1.6)
        if envolvente:
            self.rect(R_O, R_FR_MIN, FR - R_E, FO - R_FONDO, "none", stroke=C["line"], sw=.8, dash="4 3")
            self.el.append(f'<rect x="{self.X(R_O):.1f}" y="{self.Y(R_FR_MAX):.1f}" width="{ANCHO_EDIF*self.s:.1f}" '
                           f'height="{(R_FR_MAX-R_FR_MIN)*self.s:.1f}" fill="{C["acc"]}" fill-opacity=".07"/>')
        # calle y norte
        self.el.append(f'<text x="{self.X(FR/2):.1f}" y="{self.Y(0)+22:.1f}" font-size="8.5" text-anchor="middle" fill="{C["soft"]}" letter-spacing="1">CALLE (16 m) · FRENTE SUR</text>')
        nx, ny = self.X(FR) + 16, self.Y(FO) + 4
        self.el.append(f'<g transform="translate({nx-8},{ny})"><polygon points="0,-14 5,0 0,-4 -5,0" fill="{C["ink"]}"/>'
                       f'<text x="0" y="10" font-size="8" text-anchor="middle" font-weight="700" fill="{C["ink"]}">N</text></g>')
        self.text(-0.15, FO / 2, "lote 21 (oeste)", fs=7, rot=-90)
        self.text(FR + 0.85, FO / 2, "lote 19 (este)", fs=7, rot=90)

    def svg(self, extra_w=0):
        return (f'<svg viewBox="0 0 {self.w+extra_w:.0f} {self.h:.0f}" width="{self.w+extra_w:.0f}" height="{self.h:.0f}" '
                f'xmlns="http://www.w3.org/2000/svg" font-family="Ubuntu, sans-serif">' + "".join(self.el) + "</svg>")


def plano_lote():
    p = Plano(s=15.5, pad=40)
    p.base()
    # cotas
    def cota_h(x0, x1, y, t):
        p.el.append(f'<line x1="{p.X(x0):.1f}" y1="{p.Y(y):.1f}" x2="{p.X(x1):.1f}" y2="{p.Y(y):.1f}" stroke="{C["acc"]}" stroke-width=".8" marker-start="url(#a)" marker-end="url(#a)"/>')
        p.text((x0 + x1) / 2, y + 0.25, t, fs=7.5, col=C["acc"], w="600")
    def cota_v(x, y0, y1, t):
        p.el.append(f'<line x1="{p.X(x):.1f}" y1="{p.Y(y0):.1f}" x2="{p.X(x):.1f}" y2="{p.Y(y1):.1f}" stroke="{C["acc"]}" stroke-width=".8" marker-start="url(#a)" marker-end="url(#a)"/>')
        p.text(x + 0.35, (y0 + y1) / 2, t, fs=7.5, col=C["acc"], w="600", rot=-90)
    p.el.insert(0, f'<defs><marker id="a" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="5" markerHeight="5" orient="auto"><circle cx="3" cy="3" r="1.6" fill="{C["acc"]}"/></marker></defs>')
    cota_h(0, R_O, 15, "1,00")
    cota_h(FR - R_E, FR, 15, "3,00")
    cota_h(R_O, FR - R_E, 12, f"{ANCHO_EDIF:.2f} m".replace(".", ","))
    cota_v(8.6, 0, R_FR_MIN, "3,00")
    cota_v(4, R_FR_MIN, R_FR_MAX, "≤5")
    cota_v(8.6, FO - R_FONDO, FO, "1,50")
    cota_v(13.3, R_FR_MIN, FO - R_FONDO, f"hasta {FONDO_EDIF:.2f} m".replace(".", ","))
    p.text(FR / 2, 21, "ZONA CONSTRUIBLE", fs=10, col=C["ink"], w="700")
    p.text(FR / 2, 19.9, f"{ANCHO_EDIF*FONDO_EDIF:.0f} m² de huella posible".replace(".", ","), fs=8)
    p.text(FR / 2, 4.05, "franja donde debe arrancar la fachada", fs=6.8, col=C["acc"])
    p.text(FR / 2, -0.5, "17,21 m", fs=8, col=C["ink"], w="600")
    p.text(-0.85, 8, "30,37 m", fs=8, col=C["ink"], w="600", rot=-90)
    p.text(FR - R_E / 2, 9, "pérgola-cochera", fs=6.5, col=C["acc"], rot=90)
    p.text(FR - R_E / 2, 22, "permitida aquí", fs=6.5, col=C["acc"], rot=90)
    p.text(R_O / 2, 20, "ventanas opacas", fs=6.3, rot=-90)
    return p.svg()


def leyenda():
    items = [("social", "Estar · comedor · cocina"), ("intimo", "Dormitorios / suite"), ("serv", "Baño · lavadero · escalera"),
             ("gal", "Galería (techada)"), ("patio", "Patio interno / jardín"), ("agua", "Pileta (reserva)"), ("coch", "Autos")]
    out = '<div class="ley">'
    for k, t in items:
        out += f'<span><i style="background:{C[k]}"></i>{t}</span>'
    out += f'<span><i style="background:repeating-linear-gradient(90deg,{C["acc"]} 0 1px,transparent 1px 4px);border:1px dashed {C["acc"]}"></i>Pérgola (no suma m²)</span>'
    out += f'<span><i style="border:1.5px dashed {C["pa"]};background:none"></i>Planta alta encima</span>'
    out += f'<span><b style="color:{C["acc"]}">★</b> Doble altura</span></div>'
    return out


def instalaciones(p, bio_x=3.2):
    # zanja pluvial al frente, biodigestor, cisterna riego
    p.rect(5.5, 0.6, 15.5, 1.6, "#9fb6c4", stroke=C["soft"], sw=.6, op=.6, label="zanja pluvial 10 m³", fs=6.3)
    p.circle(bio_x, 1.9, 0.55, "#c2b59b", label="")
    p.text(bio_x, 0.75, "biodigestor", fs=6)
    p.circle(13.8, 25.2, 0.5, C["agua"])
    p.text(13.8, 24.1, "cisterna riego", fs=6)


def propuesta_1():
    p = Plano(); p.base(envolvente=False)
    instalaciones(p)
    # ala sur  y 4 - 10.5   x 1 - 12.4
    p.rect(1, 4, 3.6, 7.2, C["serv"], label="baño", fs=7.5)
    p.rect(1, 7.2, 3.6, 10.5, C["serv"], label="escalera", fs=7.5)
    p.rect(3.6, 4, 6.2, 7.2, C["serv"], label="hall", sub="zaguán", fs=7.5)
    p.rect(6.2, 4, 10.2, 7.2, C["social"], label="cocina", fs=7.5)
    p.rect(10.2, 4, 12.4, 7.2, C["serv"], label="lavad.", fs=7)
    p.rect(3.6, 7.2, 12.4, 10.5, C["social"], label="estar · comedor", fs=8.5)
    p.star(9.8, 8.1)
    # ala oeste
    p.rect(1, 10.5, 5.5, 13.6, C["intimo"], label="dorm. 2", sub="hija", fs=7.5)
    p.rect(1, 13.6, 5.5, 19.2, C["intimo"], label="suite", sub="baño+vestidor", fs=8)
    # galeria + pergola
    p.rect(5.5, 10.5, 12.4, 13.4, C["gal"], label="galería + parrilla", fs=7.5)
    p.pergola(5.5, 13.4, 9.5, 17.0, "parra")
    # tendedero
    p.rect(12.4, 4.6, 14.21, 7.2, C["serv"], sw=.8, label="tend.", fs=6.3)
    # cochera
    p.rect(14.21, 3.2, FR, 14.2, C["coch"], sw=.6, op=.5)
    p.pergola(14.21, 3.2, FR, 14.2, "2 autos", vertical=True)
    # pileta reservada
    p.rect(7.5, 20.5, 12.5, 24.5, C["agua"], dash="3 2", label="pileta", sub="(reserva)", fs=7)
    p.rect(1, 4, 6.2, 10.5, "none", stroke=C["pa"], sw=1.6, dash="5 3")
    p.rect(1, 10.5, 5.5, 13.6, "none", stroke=C["pa"], sw=1.6, dash="5 3")
    p.text(FR / 2, 27.5, "PATIO / JARDÍN NORTE", fs=9, col=C["ink"], w="600")
    return p.svg()


def propuesta_2():
    p = Plano(); p.base(envolvente=False)
    instalaciones(p)
    p.rect(1, 4, 3.6, 7.2, C["serv"], label="escal.", fs=7)
    p.rect(3.6, 4, 6.2, 7.2, C["serv"], label="hall", sub="zaguán", fs=7.5)
    p.rect(6.2, 4, 10.2, 7.2, C["social"], label="cocina", fs=7.5)
    p.rect(10.2, 4, 12.4, 7.2, C["serv"], label="lavad.", fs=7)
    p.rect(3.6, 7.2, 12.4, 10.5, C["social"], label="estar · comedor", fs=8.5)
    p.star(9.8, 8.1)
    p.rect(1, 7.2, 3.6, 10.5, C["serv"], label="baño", fs=7.5)
    # pasillo vidriado + patio interno
    p.rect(3.6, 10.5, 5.5, 14.0, "#efe9df", label="", fs=6)
    p.text(4.55, 12.3, "pasillo", fs=6.3, rot=-90)
    p.rect(1, 10.5, 3.6, 14.0, C["patio"], label="patio", sub="interno", fs=7.5)
    p.circle(2.3, 12.9, 0.35, "#9db38b")
    p.rect(1, 14.0, 5.5, 17.0, C["intimo"], label="dorm. 2", sub="hija", fs=7.5)
    p.rect(1, 17.0, 5.5, 22.2, C["intimo"], label="suite", sub="baño+vestidor", fs=8)
    p.rect(5.5, 10.5, 12.4, 13.4, C["gal"], label="galería + parrilla", fs=7.5)
    p.pergola(5.5, 13.4, 9.0, 18.0, "parra")
    p.rect(12.4, 4.6, 14.21, 7.2, C["serv"], sw=.8, label="tend.", fs=6.3)
    p.rect(14.21, 3.2, FR, 14.2, C["coch"], sw=.6, op=.5)
    p.pergola(14.21, 3.2, FR, 14.2, "2 autos", vertical=True)
    p.rect(8.0, 21.0, 12.8, 25.0, C["agua"], dash="3 2", label="pileta", sub="(reserva)", fs=7)
    p.rect(1, 4, 6.2, 10.5, "none", stroke=C["pa"], sw=1.6, dash="5 3")
    p.text(FR / 2, 27.5, "PATIO / JARDÍN NORTE", fs=9, col=C["ink"], w="600")
    return p.svg()


def propuesta_3():
    p = Plano(); p.base(envolvente=False)
    instalaciones(p)
    p.rect(1, 4, 3.6, 7.2, C["serv"], label="baño", fs=7.5)
    p.rect(1, 7.2, 3.6, 10.0, C["serv"], label="escalera", fs=7.5)
    p.rect(3.6, 4, 6.2, 7.2, C["serv"], label="hall", sub="zaguán", fs=7.5)
    p.rect(6.2, 4, 12.4, 7.0, C["social"], label="cocina + isla", fs=7.5)
    p.rect(3.6, 7.0, 12.4, 10.0, C["social"], label="estar · comedor", fs=8.5)
    p.star(10.0, 8.0)
    p.rect(1, 10.0, 5.2, 13.2, C["intimo"], label="dorm. 2", sub="hija", fs=7.5)
    p.rect(1, 13.2, 5.2, 18.8, C["intimo"], label="suite", sub="baño+vestidor", fs=8)
    p.rect(1, 18.8, 5.2, 20.6, C["serv"], label="lavadero", fs=7)
    p.rect(5.2, 18.8, 7.0, 21.2, C["serv"], sw=.8, label="tend.", fs=6.3)
    # galeria en angulo: L interior
    p.rect(5.2, 10.0, 12.4, 12.8, C["gal"], label="galería", fs=7.5)
    p.rect(5.2, 12.8, 7.8, 18.8, C["gal"], label="", fs=7)
    p.text(6.5, 15.8, "galería", fs=7.5, col=C["ink"], w="600", rot=-90)
    p.rect(5.4, 12.9, 7.6, 13.8, "#a99e8c", label="parrilla", fs=6)
    p.pergola(7.8, 12.8, 12.4, 16.5, "parra")
    p.rect(12.4, 3.2, 14.21, 7.0, "none", stroke="none")
    p.rect(14.21, 3.2, FR, 14.2, C["coch"], sw=.6, op=.5)
    p.pergola(14.21, 3.2, FR, 14.2, "2 autos", vertical=True)
    p.rect(8.5, 20.5, 13.0, 24.5, C["agua"], dash="3 2", label="pileta", sub="(reserva)", fs=7)
    p.rect(1, 4, 6.2, 10.0, "none", stroke=C["pa"], sw=1.6, dash="5 3")
    p.rect(1, 10.0, 5.2, 13.2, "none", stroke=C["pa"], sw=1.6, dash="5 3")
    p.text(FR / 2, 27.5, "PATIO / JARDÍN NORTE", fs=9, col=C["ink"], w="600")
    return p.svg()


def corte_sol():
    """Corte norte-sur de la galería con ángulos de sol al mediodía, Mendoza (lat ~33° S)."""
    lat = 32.95
    inv = 90 - lat - 23.44
    ver = 90 - lat + 23.44
    equ = 90 - lat
    W, H, s = 600, 230, 38
    ox, oy = 400, 215  # pie de la ventana
    el = []
    def P(x, y): return ox + x * s, oy - y * s
    # suelo
    el.append(f'<line x1="20" y1="{oy}" x2="{W-10}" y2="{oy}" stroke="{C["ink"]}" stroke-width="1.4"/>')
    # muro/ventana
    x, y = P(0, 0); x2, y2 = P(0, 3.0)
    el.append(f'<rect x="{x-4}" y="{y2}" width="8" height="{y-y2}" fill="{C["serv"]}" stroke="{C["ink"]}"/>')
    el.append(f'<rect x="{x-2}" y="{P(0,2.6)[1]}" width="4" height="{2.6*s}" fill="#cfe3ee" stroke="{C["ink"]}" stroke-width=".6"/>')
    # interior
    el.append(f'<text x="{P(2,0)[0]}" y="{oy-110}" font-size="11" fill="{C["soft"]}">INTERIOR (living)</text>')
    # galeria techo
    gx0, gy = P(-3.0, 2.9)
    el.append(f'<rect x="{gx0}" y="{gy-8}" width="{3.0*s}" height="8" fill="{C["gal"]}" stroke="{C["ink"]}"/>')
    el.append(f'<line x1="{gx0+3}" y1="{gy}" x2="{gx0+3}" y2="{oy}" stroke="{C["ink"]}" stroke-width="2"/>')
    el.append(f'<text x="{P(-1.5,0)[0]}" y="{oy+14}" font-size="10" text-anchor="middle" fill="{C["soft"]}">galería 3,00 m</text>')
    el.append(f'<text x="30" y="{oy-8}" font-size="11" fill="{C["soft"]}">← NORTE (patio)</text>')
    # rayos desde el borde de la galeria
    ex, ey = P(-3.0, 2.9)
    rayos = [(ver, "#d98b2b", f"verano {ver:.0f}°", 5.0),
             (equ, "#c9a646", f"otoño/primavera {equ:.0f}°", 4.35),
             (inv, "#b5603a", ("invierno %.1f°" % inv).replace(".", ","), 3.7)]
    for ang, col, lab, ytop in rayos:
        dx = 1 / math.tan(math.radians(ang))
        xf = -3.0 + 2.9 * dx
        fx, fy = P(xf, 0)
        sx, sy = P(-3.0 - (ytop - 2.9) * dx, ytop)
        el.append(f'<line x1="{sx:.1f}" y1="{sy:.1f}" x2="{fx:.1f}" y2="{fy:.1f}" stroke="{col}" stroke-width="2" stroke-dasharray="6 3"/>')
        el.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="3" fill="{col}"/>')
        el.append(f'<text x="{sx-7:.1f}" y="{sy+4:.1f}" font-size="10.5" text-anchor="end" fill="{col}" font-weight="700">{lab}</text>')
        if xf > 0:
            el.append(f'<line x1="{ox}" y1="{oy-3}" x2="{fx:.1f}" y2="{oy-3}" stroke="{col}" stroke-width="5" opacity=".35"/>')
    entra = ("%.1f" % (-3.0 + 2.9 / math.tan(math.radians(inv)))).replace(".", ",")
    el.append(f'<text x="{P(0.15,0)[0]:.1f}" y="{oy+14}" font-size="10" fill="{C["acc"]}">el sol de invierno entra ~{entra} m en el living</text>')
    return f'<svg viewBox="0 0 {W} {H+20}" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Ubuntu, sans-serif">' + "".join(el) + "</svg>", inv, ver, equ


# ------------------------------------------------------- mini croquis catálogo
def mini(tipo):
    st = f'stroke="{C["ink"]}" stroke-width="1.3" fill="none"'
    g = []
    ground = f'<line x1="5" y1="78" x2="155" y2="78" stroke="{C["ink"]}" stroke-width="1.5"/>'
    if tipo == "galeria":
        g += [ground, f'<rect x="20" y="20" width="60" height="58" fill="{C["serv"]}" {st[:-11]}/>',
              f'<rect x="80" y="22" width="60" height="6" fill="{C["gal"]}" stroke="{C["ink"]}"/>',
              f'<line x1="136" y1="28" x2="136" y2="78" stroke="{C["ink"]}" stroke-width="2.5"/>',
              f'<rect x="78" y="34" width="4" height="44" fill="#cfe3ee" stroke="{C["ink"]}" stroke-width=".6"/>',
              f'<text x="108" y="60" font-size="9" text-anchor="middle" fill="{C["soft"]}">techada</text>']
    elif tipo == "pergola":
        g += [ground, f'<rect x="20" y="20" width="60" height="58" fill="{C["serv"]}" stroke="{C["ink"]}" stroke-width="1.3"/>']
        for x in range(84, 140, 9):
            g.append(f'<rect x="{x}" y="24" width="4" height="4" fill="{C["acc"]}"/>')
        g += [f'<line x1="80" y1="28" x2="140" y2="28" stroke="{C["acc"]}" stroke-width="1.5"/>',
              f'<line x1="136" y1="28" x2="136" y2="78" stroke="{C["acc"]}" stroke-width="2.5"/>',
              f'<path d="M84 24 q8 -10 16 0 q8 -10 16 0 q8 -10 16 0" stroke="#6f8f55" stroke-width="2" fill="none"/>',
              f'<text x="108" y="60" font-size="9" text-anchor="middle" fill="{C["soft"]}">parra / enredadera</text>']
    elif tipo == "alero":
        g += [ground, f'<rect x="40" y="20" width="60" height="58" fill="{C["serv"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<rect x="100" y="20" width="28" height="5" fill="{C["gal"]}" stroke="{C["ink"]}"/>',
              f'<rect x="98" y="30" width="4" height="40" fill="#cfe3ee" stroke="{C["ink"]}" stroke-width=".6"/>',
              f'<line x1="150" y1="0" x2="100" y2="40" stroke="#d98b2b" stroke-dasharray="4 2" stroke-width="1.5"/>']
    elif tipo == "listones":
        g += [ground, f'<rect x="20" y="20" width="60" height="58" fill="{C["serv"]}" stroke="{C["ink"]}" stroke-width="1.3"/>']
        for x in range(86, 146, 7):
            g.append(f'<rect x="{x}" y="22" width="3" height="56" fill="#a0764e"/>')
    elif tipo == "doble":
        g += [ground, f'<rect x="15" y="8" width="130" height="70" fill="none" stroke="{C["ink"]}" stroke-width="1.5"/>',
              f'<line x1="15" y1="43" x2="70" y2="43" stroke="{C["ink"]}" stroke-width="3"/>',
              f'<line x1="70" y1="35" x2="70" y2="43" stroke="{C["ink"]}" stroke-width="1"/>',
              f'<text x="40" y="38" font-size="8" text-anchor="middle" fill="{C["pa"]}">balcón</text>',
              f'<text x="108" y="50" font-size="9" text-anchor="middle" fill="{C["acc"]}">doble altura</text>',
              f'<rect x="125" y="12" width="14" height="10" fill="#cfe3ee" stroke="{C["ink"]}" stroke-width=".6"/>',
              f'<path d="M108 70 C108 40 128 30 132 18" stroke="#d98b2b" stroke-width="1.3" fill="none" stroke-dasharray="3 2" marker-end="url(#ar)"/>',
              f'<defs><marker id="ar" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="#d98b2b"/></marker></defs>']
    elif tipo == "patio":
        g += [f'<rect x="20" y="8" width="120" height="70" fill="{C["serv"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<rect x="60" y="25" width="40" height="36" fill="{C["patio"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<circle cx="80" cy="43" r="9" fill="#9db38b"/>',
              f'<text x="80" y="74" font-size="8" text-anchor="middle" fill="{C["soft"]}">visto desde arriba</text>']
    elif tipo == "zaguan":
        g += [f'<rect x="20" y="8" width="120" height="70" fill="{C["social"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<rect x="65" y="48" width="30" height="30" fill="{C["serv"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<rect x="20" y="48" width="45" height="30" fill="{C["intimo"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<line x1="74" y1="78" x2="86" y2="78" stroke="{C["paper"]}" stroke-width="3"/>',
              f'<text x="80" y="66" font-size="8" text-anchor="middle" fill="{C["ink"]}">hall</text>',
              f'<path d="M80 92 L80 52" stroke="{C["acc"]}" stroke-width="1.3" marker-end="url(#ar2)"/>',
              f'<defs><marker id="ar2" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L6 3 L0 6z" fill="{C["acc"]}"/></marker></defs>']
    elif tipo == "terraza":
        g += [ground, f'<rect x="20" y="40" width="120" height="38" fill="{C["serv"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<rect x="20" y="8" width="55" height="32" fill="{C["intimo"]}" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<line x1="75" y1="32" x2="140" y2="32" stroke="{C["ink"]}" stroke-width="1"/>',
              f'<line x1="140" y1="32" x2="140" y2="40" stroke="{C["ink"]}" stroke-width="1"/>',
              f'<text x="108" y="28" font-size="9" text-anchor="middle" fill="{C["acc"]}">terraza</text>']
    elif tipo == "cochera":
        g += [ground]
        for x in range(30, 140, 9):
            g.append(f'<rect x="{x}" y="22" width="4" height="4" fill="{C["acc"]}"/>')
        g += [f'<line x1="26" y1="26" x2="140" y2="26" stroke="{C["acc"]}" stroke-width="1.5"/>',
              f'<line x1="30" y1="26" x2="30" y2="78" stroke="{C["acc"]}" stroke-width="2.5"/>',
              f'<line x1="136" y1="26" x2="136" y2="78" stroke="{C["acc"]}" stroke-width="2.5"/>',
              f'<path d="M50 78 v-14 q4 -12 16 -12 h28 q12 0 16 12 v14z" fill="{C["coch"]}" stroke="{C["ink"]}"/>']
    elif tipo == "parrilla":
        g += [ground, f'<rect x="40" y="30" width="80" height="48" fill="#c9bba4" stroke="{C["ink"]}" stroke-width="1.3"/>',
              f'<rect x="52" y="42" width="56" height="22" fill="#3a3632"/>', f'<rect x="70" y="5" width="20" height="25" fill="#c9bba4" stroke="{C["ink"]}"/>',
              f'<path d="M62 60 q4 -10 8 0 q4 -12 8 0 q4 -9 8 0" stroke="#e07b39" stroke-width="2" fill="none"/>']
    return f'<svg viewBox="0 0 160 95" width="100%" xmlns="http://www.w3.org/2000/svg" font-family="Ubuntu, sans-serif">' + "".join(g) + "</svg>"


# ---------------------------------------------------------------- contenido
sol_svg, INV, VER, EQU = corte_sol()

def estrellas(n): return f'<span class="st">{"★"*n}<span class="off">{"★"*(3-n)}</span></span>'

catalogo = [
    ("galeria", "Galería", "Techo sobre el patio pegado al living. Con el mismo piso adentro y afuera, y ventanales corredizos de pared a pared, abierta se vuelve un solo ambiente.", 3, "Va sí o sí al norte. En el barrio suma al FOS; en el IPV, a averiguar."),
    ("pergola", "Pérgola", "Vigas abiertas, sin techo. Con parra o glicina: sombra en verano, sol en invierno (pierden la hoja). Clásico mendocino.", 3, "No suma m² en ningún lado. Debe ser metálica y permeable."),
    ("alero", "Alero", "Visera horizontal sobre las ventanas. Corta el sol alto de verano y deja pasar el bajo de invierno.", 2, "Útil al norte (0,8–1,2 m). Al este/oeste no sirve."),
    ("listones", "Parasoles / listones", "Listones verticales (madera o aluminio símil madera) delante de ventanas. Es el sector de madera del reel.", 2, "La única protección que funciona al este/oeste. Da estilo."),
    ("doble", "Doble altura + balcón interior", "Vacío de dos pisos; la planta alta se asoma con una baranda. Ventanas altas para sacar el calor de noche en verano.", 3, "Lo que pidieron. El vacío no suma m²."),
    ("zaguan", "Hall / recibidor (“zaguán”)", "Espacio de entrada que filtra: desde la puerta no se ve toda la casa. En el reel: hall con muro de piedra.", 2, "Da privacidad y efecto de llegada."),
    ("patio", "Patio interno o de luz", "Patio chico abierto al cielo, rodeado por la casa, con un árbol o plantas.", 2, "Ideal del lado oeste, donde las ventanas al vecino deben ser opacas."),
    ("terraza", "Terraza en planta alta", "El techo plano de la planta baja usado como terraza desde un dormitorio o el estudio.", 2, "No suma m². Vista y atardeceres."),
    ("cochera", "Cochera con pérgola", "Estacionamiento bajo pérgola metálica en el retiro este de 3 m.", 3, "Permitida por el reglamento, hasta 2,50 m de alto y el 60 % del lateral."),
    ("parrilla", "Parrilla en la galería", "Parrilla de piedra integrada a un extremo de la galería (como en el reel).", 3, "Se usa todo el año, sin quincho aparte."),
]

decisiones = [
    ("Baño de visitas", "¿Compartido con tu hija (1 baño completo en PB) o toilette aparte?", "Compartido. Ahorra ~4 m² que van al living; el toilette se puede sumar cuando ella use el de arriba."),
    ("Cuál L", "Propuesta 1 (simple), 2 (con patio interno) o 3 (galería en ángulo).", "La 2. Conviene decidirla viendo los dibujos."),
    ("Dónde va la doble altura", "¿Sobre el living o sobre la entrada (como el reel)?", "Sobre el living: es donde más tiempo pasan."),
    ("Cocina", "¿Integrada con isla, semi-integrada (vidrio o corrediza) o cerrada?", "Integrada con isla, mirando al patio."),
    ("Autos", "¿Cuántos? ¿Bajo pérgola o al aire libre?", "2 autos en fila bajo pérgola, lado este."),
    ("Parrilla", "¿En la galería o quincho aparte?", "En la galería."),
    ("Pileta", "¿Ahora, más adelante o nunca?", "Dejar el lugar reservado; hacerla después."),
    ("Techo", "¿Plano (como el reel) o inclinado con chapa o teja?", "Plano: estilo del reel, esconde tanques y equipos, y deja terraza."),
    ("Trabajo en casa", "¿Alguien trabaja desde casa?", "Si sí, el estudio de arriba pasa a ser un escritorio de verdad."),
    ("Planta alta", "¿Estudio abierto o tercer dormitorio desde el principio?", "Estudio abierto a la doble altura, preparado para cerrarse."),
]

averiguar = [
    ("IPV Mendoza", ["¿Financian casas de 2 plantas?", "¿Cómo computan galerías y semicubiertos (100 %, 50 % o nada)?",
                     "¿Aceptan panel de EPS? ¿Qué empresas tienen el CAT (certificado de aptitud técnica)?", "Monto del crédito y qué incluye (¿proyecto, dirección, conexiones?)."]),
    ("Comisión de Arquitectura del barrio", ["¿Aprueban panel EPS con revoque proyectado? (llevar ficha técnica y CAT)",
                                            "Ubicación de los gabinetes de medidores (los diagraman ellos, compartidos con el vecino).",
                                            "Detalle de vereda y puente (lo pide el reglamento)."]),
    ("Ustedes", ["Presupuesto propio aparte del crédito (galería, pérgola, parrilla, terminaciones, pileta).",
                 "Estudio de suelo: obligatorio para el barrio y para el cálculo estructural.", "Elegir el profesional matriculado en Mendoza (“Arquitecto del Propietario”)."]),
]

programa = [
    ("Planta baja", [("Estar · comedor · cocina (doble altura en parte)", "42"), ("Suite: dormitorio + baño + vestidor", "24"),
                     ("Dormitorio 2 (hija)", "11"), ("Baño completo (hija + visitas)", "5"), ("Lavadero", "4"),
                     ("Hall de entrada + circulación", "8"), ("Escalera", "6")], "~100"),
    ("Planta alta", [("Balcón / pasillo sobre la doble altura", "8"), ("Estudio abierto (futuro dorm. 4)", "12"),
                     ("Dormitorio 3", "11"), ("Baño", "5"), ("Llegada de escalera", "4")], "~40"),
]

CSS = f"""
@page {{ size: A4; margin: 16mm 15mm 16mm 15mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: Ubuntu, 'Liberation Sans', sans-serif; color: {C['ink']}; font-size: 9.6pt; line-height: 1.45; margin: 0; }}
h1 {{ font-size: 30pt; line-height: 1.05; margin: 0 0 6mm; font-weight: 700; letter-spacing: -.5pt; }}
h2 {{ font-size: 17pt; margin: 0 0 3mm; font-weight: 700; letter-spacing: -.2pt; }}
h2 .n {{ color: {C['acc']}; margin-right: 6px; }}
h3 {{ font-size: 11pt; margin: 5mm 0 1.5mm; }}
p {{ margin: 0 0 2.4mm; }}
.page {{ page-break-after: always; position: relative; }}
.page:last-child {{ page-break-after: auto; }}
.lead {{ font-size: 11pt; color: {C['soft']}; max-width: 150mm; }}
.kick {{ text-transform: uppercase; letter-spacing: 2px; font-size: 8pt; color: {C['acc']}; font-weight: 700; margin-bottom: 2mm; }}
table {{ border-collapse: collapse; width: 100%; margin: 2mm 0 4mm; font-size: 9pt; }}
th {{ text-align: left; font-size: 7.8pt; text-transform: uppercase; letter-spacing: .8px; color: {C['soft']}; border-bottom: 1.4px solid {C['ink']}; padding: 4px 6px; }}
td {{ border-bottom: 1px solid #e6e0d6; padding: 5px 6px; vertical-align: top; }}
td.num {{ text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }}
tr.tot td {{ font-weight: 700; border-bottom: 1.4px solid {C['ink']}; }}
.grid2 {{ display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }}
.grid3 {{ display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4mm; }}
.box {{ background: {C['paper']}; border: 1px solid #e6e0d6; border-radius: 6px; padding: 4mm; }}
.warn {{ border-left: 4px solid {C['acc']}; background: #fbefe8; padding: 3mm 4mm; border-radius: 0 6px 6px 0; margin: 3mm 0; }}
.ok {{ border-left: 4px solid #6f8f55; background: #eef3e8; padding: 3mm 4mm; border-radius: 0 6px 6px 0; margin: 3mm 0; }}
.st {{ color: {C['acc']}; letter-spacing: 1px; }} .st .off {{ color: #e3d8cc; }}
.cat {{ display: grid; grid-template-columns: 1fr 1fr; gap: 3.5mm; }}
.card {{ border: 1px solid #e6e0d6; border-radius: 6px; padding: 3mm; display: grid; grid-template-columns: 34mm 1fr; gap: 3mm; break-inside: avoid; }}
.card .fig {{ background: {C['paper']}; border-radius: 4px; padding: 1mm; }}
.card b {{ font-size: 10pt; }} .card .note {{ font-size: 8.2pt; color: {C['soft']}; margin-top: 1mm; }}
.card p {{ font-size: 8.6pt; margin: 1mm 0 0; }}
.ley {{ display: flex; flex-wrap: wrap; gap: 2mm 5mm; font-size: 8pt; color: {C['soft']}; margin: 2mm 0 3mm; }}
.ley i {{ display: inline-block; width: 11px; height: 11px; border-radius: 2px; margin-right: 4px; vertical-align: -1px; border: 1px solid #0002; }}
.prop {{ display: grid; grid-template-columns: 92mm 1fr; gap: 6mm; align-items: start; }}
.prop svg {{ width: 92mm; height: auto; }}
.pros li {{ margin-bottom: 1.2mm; }} ul {{ margin: 0 0 3mm; padding-left: 5mm; }}
.check {{ display: inline-block; width: 11px; height: 11px; border: 1.3px solid {C['ink']}; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }}
.dec td:first-child {{ width: 7mm; color: {C['acc']}; font-weight: 700; font-size: 11pt; }}
.rec {{ color: {C['acc']}; font-weight: 600; }}
.cover {{ height: 255mm; display: flex; flex-direction: column; justify-content: space-between; }}
.cover .band {{ background: {C['paper']}; border-radius: 10px; padding: 8mm; }}
.meta {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; margin-top: 6mm; }}
.meta div {{ border-top: 2px solid {C['ink']}; padding-top: 2mm; font-size: 8.5pt; color: {C['soft']}; }}
.meta b {{ display: block; font-size: 15pt; color: {C['ink']}; }}
.toc {{ columns: 2; font-size: 10pt; }} .toc div {{ margin-bottom: 2mm; }} .toc span {{ color: {C['acc']}; font-weight: 700; margin-right: 6px; }}
.foot {{ font-size: 7.5pt; color: {C['soft']}; }}
.small {{ font-size: 8.4pt; color: {C['soft']}; }}
"""

def page(html): return f'<section class="page">{html}</section>'

NUMRE = re.compile(r'(<b>)?[~≤≥]?[0-9][0-9.,–\s]*(</b>)?')
def esnum(c): return isinstance(c, str) and bool(NUMRE.fullmatch(c))

def tabla(headers, rows, cls=""):
    h = "".join(f"<th>{x}</th>" for x in headers)
    r = "".join("<tr>" + "".join(f"<td{' class=num' if esnum(c) else ''}>{c}</td>" for c in row) + "</tr>" for row in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table>'

fmt = lambda v, d=2: f"{v:,.{d}f}".replace(",", "X").replace(".", ",").replace("X", ".")

paginas = []

# 0 portada
paginas.append(page(f"""
<div class="cover">
 <div>
  <div class="kick">Anteproyecto · versión 1 · diciembre 2026</div>
  <h1>Casa en el lote P20<br>Barrio Las Palmas</h1>
  <p class="lead">Cruz de Piedra, Maipú, Mendoza. Documento de trabajo para decidir en familia qué casa queremos,
  antes de pasar a los planos. Junta el análisis del lote y del reglamento, el sol, el sistema constructivo,
  el programa de ambientes, un catálogo de ideas, tres propuestas de planta y las decisiones que faltan.</p>
  <div class="meta">
   <div><b>522,68 m²</b>terreno</div><div><b>17,21 × 30,37</b>metros</div>
   <div><b>~140 m²</b>cubiertos (tope IPV)</div><div><b>2 plantas</b>panel EPS</div>
  </div>
 </div>
 <div class="band">
  <div class="kick">Contenido</div>
  <div class="toc">
   <div><span>1</span>Lo que sabemos</div><div><span>2</span>El lote P20</div><div><span>3</span>Lo que exige el barrio</div>
   <div><span>4</span>Sol y orientación</div><div><span>5</span>Sistema constructivo y sismo</div><div><span>6</span>Etapas: ahora y después</div>
   <div><span>7</span>Programa de ambientes</div><div><span>8</span>Catálogo de ideas</div><div><span>9</span>Tres propuestas de L</div>
   <div><span>10</span>Instalaciones y confort</div><div><span>11</span>Decisiones pendientes</div><div><span>12</span>Qué averiguar y próximos pasos</div>
  </div>
 </div>
 <p class="foot">Este documento es un anteproyecto orientativo: las superficies y medidas son aproximadas. Los planos
 definitivos, el cálculo estructural antisísmico y las instalaciones deben estar firmados por profesionales matriculados en
 Mendoza (lo exigen el municipio, el IPV y el reglamento del barrio).</p>
</div>"""))

# 1 lo que sabemos
paginas.append(page(f"""
<div class="kick">1</div><h2>Lo que sabemos</h2>
<div class="grid2">
<div>
<h3>Quiénes y para qué</h3>
<p>Una familia (pareja y una hija, con lugar por si crece). Casa propia financiada con crédito del <b>IPV Mendoza</b>, que cubre
hasta <b>140 m² cubiertos</b>. La idea es que se sienta como unos 170 m² sumando galerías, pérgolas y espacios exteriores que
no cuentan como superficie cubierta.</p>
<h3>Lo que pidieron</h3>
<ul class="pros">
<li>Casa en <b>L</b>.</li>
<li><b>Suite principal</b> con baño y vestidor, en planta baja.</li>
<li><b>Dos dormitorios en planta baja</b>, para que la casa funcione completa aunque la planta alta se atrase.</li>
<li><b>Baño de visitas</b> en planta baja y un <b>lavadero</b> chico.</li>
<li><b>Planta alta</b> con 2–3 dormitorios y un baño.</li>
<li><b>Doble altura</b> con la planta alta asomándose a la planta baja.</li>
<li>Construcción <b>antisísmica</b> con <b>paneles de EPS con malla de acero y revoque proyectado</b>.</li>
</ul>
</div>
<div>
<h3>Estilo de referencia</h3>
<p>El reel que les gustó (una casa de 350 m² en Luján, Buenos Aires) muestra:</p>
<ul class="pros">
<li>Volúmenes <b>blancos y puros</b>, <b>techos planos</b>.</li>
<li>Base o muros revestidos en <b>piedra</b>.</li>
<li>Paños de <b>listones de madera</b> en la fachada.</li>
<li>Una <b>pérgola o alero grande en voladizo</b> sobre los autos.</li>
<li>Hall de entrada en <b>doble altura</b> con muro de piedra y la planta alta asomada.</li>
<li><b>Parrilla de piedra</b> y dormitorio con panel de madera.</li>
</ul>
<div class="ok">Todo eso se puede hacer con panel EPS: el blanco es el revoque, y la piedra y la madera van como
revestimiento. Lo que cambia es la escala: llevamos el estilo a 140 m².</div>
</div>
</div>
<h3>Fuentes usadas</h3>
<p class="small">Plano de loteo "Planimetría Las Palmas" (Campos Orgánicos S.A., AutoCAD 2017) · "Reglamento de Construcción
Provisorio Barrio Privado Las Palmas" revisión R02 del 01/05/2025 · reel de referencia de estilo · conversación con la familia.</p>
"""))

# 2 lote
paginas.append(page(f"""
<div class="kick">2</div><h2>El lote P20</h2>
<div class="prop">
<div>{plano_lote()}</div>
<div>
<p>Manzana P, lote 20. Prácticamente un rectángulo, con el frente a la calle interna de 16 m que separa las manzanas P y Q.
El frente mira al sur, girado unos 13° hacia el suroeste, así que <b>el fondo mira casi al norte</b>: la mejor orientación posible
en Mendoza para el living, los dormitorios y la galería.</p>
{tabla(["Dato", "Valor"], [
    ["Superficie", "522,68 m²"], ["Frente / contrafrente", "17,21 / 17,20 m"], ["Laterales", "30,37 / 30,39 m"],
    ["Vecinos", "lote 21 (oeste) · lote 19 (este)"],
    ["Ancho construible", f"{fmt(ANCHO_EDIF)} m"], ["Fondo construible", f"hasta {fmt(FONDO_EDIF)} m"],
    ["Huella posible", f"{fmt(ANCHO_EDIF*FONDO_EDIF,0)} m²"]])}
<div class="ok"><b>Lectura rápida:</b> con 13,2 m de ancho útil entra una L cómoda sin apretar, y queda un patio norte de 12 a 15 m
de profundidad. La casa ocupa poco más de un cuarto del lote.</div>
<div class="warn"><b>Lado oeste (1 m):</b> a menos de 3 m del vecino las ventanas tienen que ser de vidrio opaco y fijas o de banderola.
Para nosotros es bueno: es el lado del sol fuerte de la tarde, así que ahí van baños, lavadero, escalera y pared ciega.</div>
</div></div>
"""))

# 3 reglamento
FOS_MAX = SUP * .5
paginas.append(page(f"""
<div class="kick">3</div><h2>Lo que exige el barrio</h2>
<p class="lead">Resumen del reglamento (R02, mayo 2025) aplicado al lote P20. Todo esto lo revisa la Comisión de Arquitectura antes del trámite municipal.</p>
{tabla(["Tema", "Regla", "Para P20 significa"], [
    ["Retiro de frente", "mínimo 3 m, <b>máximo 5 m</b>", "La fachada va cerca de la calle; todo el patio queda al norte."],
    ["Retiro lateral A", "3 m (lado hacia la calle pública)", "<b>Este</b>, lindero con el lote 19. Único lugar para la pérgola-cochera."],
    ["Retiro lateral B", "1 m (lado hacia la Circulación 11)", "<b>Oeste</b>, lindero con el lote 21. Ventanas opacas."],
    ["Retiro de fondo", "1,50 m", "—"],
    ["FOS (ocupación en planta baja)", "≤ 0,50 · galerías y aleros cuentan 100 % · pérgolas 0 %", f"Hasta {fmt(FOS_MAX,0)} m² en planta baja. Holgado."],
    ["FOT (superficie total)", "mínimo 100 m² · máximo 80 % del lote", f"Entre 100 y {fmt(SUP*.8,0)} m². 140 m² entra de sobra."],
    ["Parquizado", "≥ 40 % del lote (las pérgolas no cuentan)", f"Al menos {fmt(SUP*.4,0)} m² de jardín."],
    ["Altura", "máximo 2 plantas y 8,00 m", "Dos plantas con techo plano: ~6,5 m. OK."],
    ["Estacionamiento", "1 auto mínimo, puede ser descubierto", "Proponemos 2 bajo pérgola."],
    ["Pérgolas", "metálicas, sin techar, ≤ 2,50 m de alto; en retiro solo en el lateral de 3 m y como cochera (≤ 60 % del lateral)", "Cochera de hasta ~18 m de largo al este."],
    ["Tendedero", "cerrado, ≥ 4,50 m², lado ≥ 1,75 m, ≤ 2 m de alto, fuera de retiros", "Junto al lavadero."],
    ["Quincho / parrilla", "quincho en el tercio de atrás; parrilla en la mitad posterior", "Parrilla en la galería norte."],
    ["Pileta", "≤ 40 m³, a ≥ 1 m de los límites, no adelante de la casa", "Lugar reservado en el patio norte."],
    ["Tanques y equipos", "tanques ocultos; equipos de aire en el techo, invisibles, a ≥ 1,5 m de los linderos", "Techo plano con parapeto."],
    ["Cloacas", "<b>no hay</b>: biodigestor obligatorio, enterrado, a ≥ 1,5 m de los linderos", "Puede ir en el retiro de frente."],
    ["Lluvia", "zanja de infiltración de 10 × 1 × 1 m dentro del lote", "Al frente, que es el punto de salida."],
    ["Riego", "cisterna enterrada: 7 litros por m² de jardín y vereda", "≈ 2 m³."],
    ["Sistema constructivo", "<b>prohíbe “construcciones precarias o de ejecución ligera”</b>; lo no tradicional necesita aprobación", "<b>Consultar el panel EPS antes</b> (ver punto 5)."],
    ["Obra", "lunes a viernes de 10 a 17 h; no más de 4 meses parada; no se habita sin final de obra", "Conviene un sistema rápido y hacer todo de una."],
    ["Fachadas", "las 4 caras con la misma calidad; caños de lluvia y ventilaciones ocultos", "Diseñar las cuatro fachadas."],
], cls="")}
"""))

# 4 sol
paginas.append(page(f"""
<div class="kick">4</div><h2>Sol y orientación</h2>
<p class="lead">Mendoza está a unos 33° de latitud sur. El sol del mediodía va por el <b>norte</b>: alto en verano y bajo en invierno.
Con el fondo del lote al norte, una galería bien medida hace dos cosas a la vez.</p>
<div class="box">{sol_svg}</div>
<div class="grid2" style="margin-top:4mm">
<div>
<h3>Qué muestra el corte</h3>
<ul class="pros">
<li><b>Verano ({VER:.0f}°):</b> el sol está casi encima; la galería de 3 m <b>tapa por completo</b> los ventanales del living.</li>
<li><b>Invierno ({fmt(INV,1)}°):</b> el sol entra por debajo del techo de la galería y <b>calienta el piso</b> del living.</li>
<li>Equinoccios ({EQU:.0f}°): mitad y mitad.</li>
</ul>
<p class="small">Ángulos del sol al mediodía solar para la latitud de Maipú. El giro de 13° del lote los cambia muy poco.</p>
</div>
<div>
<h3>Reglas por fachada</h3>
{tabla(["Fachada", "Qué poner"], [
    ["Norte (patio)", "Ventanales grandes + galería o alero. La mejor."],
    ["Este (cochera)", "Ventanas medianas; sol de mañana, agradable. Listones si hace falta."],
    ["Oeste (vecino a 1 m)", "Casi ciega: baños, lavadero, escalera. Sol de tarde muy fuerte."],
    ["Sur (calle)", "Entrada y ventanas chicas o altas. Sin sol directo: va la cocina o servicios."],
])}
</div></div>
<div class="ok"><b>Mendoza tiene mucha diferencia de temperatura entre el día y la noche.</b> En verano conviene abrir de noche
(ventanas en caras opuestas y ventanas altas en la doble altura) y cerrar de día. Así la casa se enfría sola.</div>
"""))

# 5 sistema
paginas.append(page(f"""
<div class="kick">5</div><h2>Sistema constructivo y sismo</h2>
<div class="grid2">
<div>
<h3>Panel de EPS con malla y revoque proyectado</h3>
<p>Cada panel es una plancha de EPS (telgopor) con una <b>malla de acero galvanizado de cada lado</b>, unidas con conectores.
Se para en obra, se ata a los hierros que salen de la base y se le proyecta <b>revoque de cemento de 3 a 3,5 cm por cada cara</b>.
El muro terminado mide unos 15–17 cm y funciona como una pared de hormigón armado delgada con el aislante adentro.</p>
<p>Con el mismo sistema se hacen las <b>losas</b> (entrepiso y techo) y la <b>escalera</b>.</p>
<h3>Por qué sirve en Mendoza</h3>
<ul class="pros">
<li><b>Liviano:</b> el sismo empuja en proporción al peso. Pesa bastante menos que el ladrillo con hormigón.</li>
<li><b>Muros que trabajan en las dos direcciones</b> y se arriostran entre sí: buen comportamiento antisísmico si se calcula y se ejecuta bien.</li>
<li><b>Aísla muy bien</b> del frío y del calor. Es la principal ventaja frente al ladrillo.</li>
<li><b>Rápido:</b> importa con el horario de obra del barrio (10 a 17 h).</li>
<li>Terminado se ve y suena como una casa "de material".</li>
</ul>
</div>
<div>
<h3>Lo que hay que cuidar</h3>
<ul class="pros">
<li><b>Certificado de aptitud técnica (CAT):</b> usar un fabricante que lo tenga. Lo piden el IPV y, seguramente, el barrio.</li>
<li><b>Mano de obra con experiencia en el sistema.</b> El revoque proyectado mal hecho es el punto débil.</li>
<li><b>Calcular desde hoy para dos plantas:</b> la base, los anclajes y los muros de planta baja tienen que estar pensados para la planta alta, aunque se haga después.</li>
<li><b>Inercia térmica:</b> el EPS aísla pero no guarda calor. Se compensa con pisos pesados (contrapiso con piso radiante o cerámico) y la galería norte.</li>
<li><b>Forma de la planta:</b> la L tiene que estar bien proporcionada. Si un ala es muy larga, el calculista puede pedir una junta sísmica.</li>
<li><b>La doble altura</b> abre un hueco en la losa: el calculista tiene que verificar que la losa siga atando bien los muros.</li>
</ul>
<div class="warn"><b>Primer paso concreto:</b> pedirle a la Comisión de Arquitectura del barrio que confirme por escrito que acepta el sistema, presentando la ficha técnica y el CAT del fabricante. El reglamento prohíbe "construcciones precarias o de ejecución ligera, por ejemplo casas prefabricadas".</div>
<p class="small">Normas que se aplican al cálculo: el reglamento antisísmico nacional INPRES-CIRSOC 103 (Gran Mendoza está en la zona de mayor peligro sísmico del país) y el código de construcciones de Mendoza. El cálculo lo firma un ingeniero matriculado y necesita el estudio de suelo.</p>
</div></div>
"""))

# 6 etapas
paginas.append(page(f"""
<div class="kick">6</div><h2>Etapas: ahora y después</h2>
<p class="lead">El crédito cubre 140 m². Ustedes quieren dos plantas. La pregunta es cuándo se hace la planta alta.</p>
{tabla(["", "A · Todo de una (~100 + 40 m²)", "B · Primero la planta baja (140 m²), después la alta"], [
    ["Qué hay al mudarse", "La casa completa", "Planta baja grande; la alta es una obra futura"],
    ["Crédito IPV", "Paga las dos plantas (si financian dos plantas)", "Paga la planta baja; la alta, con plata propia"],
    ["Obra futura viviendo adentro", "No", "Sí, con el horario del barrio y una nueva aprobación"],
    ["Estructura", "Se calcula y se construye una vez", "Hay que dejar todo preparado y pagarlo igual"],
    ["Riesgo", "Que el IPV no acepte dos plantas", "Que la segunda etapa nunca llegue o salga muy cara"],
])}
<h3>Propuesta: A, armada para que funcione como B</h3>
<p>Diseñamos la <b>planta baja autosuficiente</b>: suite, dormitorio de la hija, baño, cocina, living con doble altura y lavadero.
La <b>planta alta</b> (~40 m²) suma el dormitorio 3, un baño y un estudio asomado a la doble altura.</p>
<ul class="pros">
<li><b>Si el IPV financia dos plantas:</b> se presenta y se construye todo junto.</li>
<li><b>Si no:</b> se presenta la planta baja, con la base, los anclajes, la losa y la escalera preparados, y la planta alta se agrega después
sin tocar nada de abajo. Mientras tanto, la doble altura ya existe y la casa se vive completa.</li>
</ul>
<div class="ok">Así se cumple lo que pidió tu señora (dos dormitorios abajo, por si arriba se demora) y lo que preferís vos (todo de entrada si se puede).</div>
<div class="warn"><b>Sobre "sin proyección de ampliación":</b> lo correcto es presentar al IPV y al municipio lo que realmente se va a construir.
Dejar la estructura preparada para dos plantas es una práctica normal y prudente en zona sísmica. Conviene preguntarle
al IPV cómo lo toman, en vez de esconderlo.</div>
"""))

# 7 programa
filas = []
for planta, items, tot in programa:
    for nom, m2 in items:
        filas.append([planta if nom == items[0][0] else "", nom, m2])
    filas.append(["", f"<b>Subtotal {planta.lower()}</b>", f"<b>{tot}</b>"])
filas.append(["", "<b>Total cubierto</b>", "<b>~140</b>"])
paginas.append(page(f"""
<div class="kick">7</div><h2>Programa de ambientes</h2>
<p class="lead">Metros cuadrados aproximados por ambiente: es un punto de partida, se ajusta en el plano.</p>
<div class="grid2">
<div>{tabla(["Planta", "Ambiente", "m²"], filas)}</div>
<div>
<h3>Además, sin sumar al tope de 140 m² del IPV (a confirmar)</h3>
{tabla(["Espacio", "m² aprox.", "¿Cuenta?"], [
    ["Galería norte con parrilla", "20–25", "FOS del barrio: sí · IPV: averiguar"],
    ["Pérgola con parra", "15–20", "No cuenta en ningún lado"],
    ["Cochera con pérgola (2 autos)", "30", "No cuenta"],
    ["Patio interno (propuesta 2)", "8–9", "No cuenta (es descubierto)"],
    ["Terraza en planta alta", "10–20", "No cuenta (descubierta)"],
    ["Vacío de la doble altura", "15–20", "No es superficie"],
    ["Tendedero cerrado", "4,5", "Puede ser 50 % semicubierto"],
])}
<div class="ok">Con galería, pérgolas y doble altura, los 140 m² se viven como <b>170–190 m²</b>.</div>
<h3>Medidas mínimas de referencia</h3>
<p class="small">Dormitorio principal ≥ 3,30 m de lado · dormitorios secundarios ≥ 2,80 m · baño ≥ 1,60 m · escalera de 0,90–1,00 m de ancho con escalones de 17,5 × 28 cm · altura de los locales 2,60–2,70 m · doble altura ≈ 5,4 m. Las mínimas legales las fija el código de Maipú; estas son medidas cómodas.</p>
</div></div>
"""))

# 8 catalogo
cards = "".join(f'<div class="card"><div class="fig">{mini(k)}</div><div><b>{t}</b> {estrellas(n)}<p>{d}</p><div class="note">{nota}</div></div></div>'
                for k, t, d, n, nota in catalogo)
paginas.append(page(f"""
<div class="kick">8</div><h2>Catálogo de ideas</h2>
<p class="lead">Todo lo que se puede sumar, filtrado por lo que funciona en Mendoza y lo que permite el barrio. Las estrellas indican cuánto lo recomiendo para esta casa.</p>
<div class="cat">{cards}</div>
"""))

paginas.append(page(f"""
<div class="kick">8 · continuación</div><h2>Más ideas, terminaciones y confort</h2>
<div class="grid2">
<div>
<h3>Espacios</h3>
{tabla(["Idea", "", "Comentario"], [
    ["Galería continua al patio (mismo piso adentro y afuera)", estrellas(3), "Con un umbral sin escalón y ventanales que se esconden."],
    ["Ventanales corredizos de piso a techo al norte", estrellas(3), "En el living y la suite."],
    ["Escalera como pieza de diseño (de chapa plegada o con escalones volados)", estrellas(2), "Se ve desde la doble altura."],
    ["Lucernario (ventana en el techo)", estrellas(1), "Solo en la escalera o en un baño sin ventana; al norte calienta."],
    ["Cambio de nivel en el living (escalones como el reel)", estrellas(1), "Lindo, pero complica a chicos y abuelos."],
    ["Patio de servicio integrado al lavadero", estrellas(3), "Obligatorio; que quede cerca de la cocina."],
    ["Árboles al norte que pierden la hoja", estrellas(2), "A ≥ 3 m de los límites; palmeras y liquidámbar, a 2 m."],
    ["Pileta (≤ 40 m³)", estrellas(2), "Dejar el lugar y la cañería previstos."],
])}
</div>
<div>
<h3>Materiales, al estilo del reel</h3>
{tabla(["Lugar", "Opción"], [
    ["Fachada", "Revoque blanco texturado + paños de piedra (laja o símil) + listones de madera o aluminio símil madera."],
    ["Pisos de planta baja", "Porcelanato símil piedra o símil madera, de formato grande, continuo hasta la galería."],
    ["Dormitorios", "Piso vinílico o de madera; panel de listones detrás de la cama."],
    ["Ventanas", "Aluminio con corte térmico o PVC, con doble vidrio (DVH)."],
    ["Barandas", "Vidrio templado o planchuela de hierro negro."],
    ["Techo", "Plano, con parapeto que esconde tanques, equipos y paneles solares."],
])}
<h3>Confort y energía</h3>
{tabla(["Idea", "", "Comentario"], [
    ["Piso radiante (calefacción por el piso)", estrellas(3), "Ideal con doble altura: el calor queda abajo."],
    ["Ventilación cruzada y ventanas altas", estrellas(3), "Refresca gratis las noches de verano."],
    ["Termotanque solar o bomba de calor", estrellas(2), "Oculto en el techo plano."],
    ["Paneles solares fotovoltaicos", estrellas(2), "Dejar los caños previstos y ponerlos después."],
    ["Aire acondicionado por conductos o splits", estrellas(2), "Equipos en el techo, como pide el reglamento."],
])}
</div></div>
"""))

# 9 propuestas
props = [
    ("Propuesta 1 · L abrazando el patio", propuesta_1(),
     "El ala larga va contra el frente sur (entrada, cocina, lavadero y el living con doble altura mirando al norte). El ala corta sube por el oeste con la suite y el dormitorio de la hija. La galería ocupa el rincón y se prolonga en una pérgola con parra.",
     ["La más simple y económica.", "La mejor forma para el sismo: compacta.", "Todos los ambientes principales miran al patio."],
     ["Los dormitorios quedan cerca del living (menos privacidad acústica)."]),
    ("Propuesta 2 · L con patio interno", propuesta_2(),
     "Igual que la 1, pero los dormitorios se separan del ala social con un pasillo vidriado que mira a un patio interno contra el lado oeste. La suite y el dormitorio de la hija quedan al fondo, más tranquilos.",
     ["Más privacidad entre el living y los dormitorios.", "El patio interno da luz y verde a los dormitorios y al pasillo, y resuelve el lado oeste de ventanas opacas.", "Sensación de casa más grande."],
     ["Unos metros más de fachada (algo más de costo).", "El ala oeste es más larga: el calculista verifica si hace falta junta sísmica."]),
    ("Propuesta 3 · L con galería en ángulo", propuesta_3(),
     "La galería abraza el rincón interior de la L en sus dos lados, con la parrilla en el vértice. El lavadero y el tendedero van al final del ala de dormitorios. La cocina se estira a lo largo del frente con una isla.",
     ["La que más vida al aire libre da: galería en dos frentes.", "La parrilla queda en el centro de todo.", "Cocina más grande."],
     ["Más galería suma al FOS y, quizás, al IPV.", "La galería del ala oeste da al este: sombra a la tarde, sol a la mañana."]),
]
for i, (tit, svg, desc, pros, contras) in enumerate(props):
    head = f'<div class="kick">9 · tres propuestas</div><h2>{tit}</h2>' if i else f'<div class="kick">9</div><h2>{tit}</h2>'
    intro = '<p class="small">Esquemas de zonificación sobre el lote a escala, sin medidas finales. El violeta punteado marca lo que va con planta alta encima; la estrella, la doble altura.</p>' if i == 0 else ""
    paginas.append(page(f"""{head}{intro}{leyenda()}
<div class="prop"><div>{svg}</div><div>
<p>{desc}</p>
<h3>A favor</h3><ul class="pros">{''.join(f'<li>{x}</li>' for x in pros)}</ul>
<h3>En contra</h3><ul class="pros">{''.join(f'<li>{x}</li>' for x in contras)}</ul>
<h3>Planta alta (~40 m², las 3 iguales)</h3>
<p class="small">Encima de la escalera, el hall y el baño (lado oeste y sur): el dormitorio 3, el baño y un estudio con baranda hacia la doble altura del living.
Desde el estudio se puede salir a una terraza sobre el techo de los dormitorios.</p>
</div></div>"""))

# 10 instalaciones
pers = 4
paginas.append(page(f"""
<div class="kick">10</div><h2>Instalaciones y confort</h2>
<p class="lead">Predimensionado orientativo para presupuestar y ubicar en el plano. Los cálculos finales los firman los profesionales matriculados.</p>
<div class="grid2">
<div>
<h3>Agua potable</h3>
<p>Red de la Municipalidad de Maipú (el derecho de conexión y el medidor los paga el propietario). El reglamento recomienda
<b>200 litros de reserva por habitante</b>: para {pers} personas, unos <b>800 L</b>. El texto también dice "nunca mayor a 500 litros", lo cual es contradictorio: <b>hay que aclararlo con la administración</b>.
Va en un tanque oculto dentro del volumen del techo, o en una cisterna con bomba presurizadora.</p>
<h3>Cloacas: biodigestor</h3>
<p>No hay red de cloacas. El biodigestor va enterrado, a ≥ 1,5 m de los linderos, y se completa con un pozo o lecho de infiltración para el agua tratada.
El tamaño lo da el fabricante según la cantidad de personas: hay que dimensionarlo para la casa completa (4–5 personas). Conviene ubicarlo al frente, accesible para el desagote.</p>
<h3>Lluvia</h3>
<p>Prohibido tirar el agua a la calle. Zanja de infiltración de <b>10 × 1 × 1 m</b> (10 m³) rellena con piedra gruesa, al frente.
Con techo plano, los caños de lluvia van por adentro (el reglamento no permite que se vean).</p>
<h3>Riego</h3>
<p>Toma de agua de riego presurizada por lote, que llena una <b>cisterna enterrada</b> con bomba y aspersores. A 7 L/m² de jardín y vereda (≈ 300 m²), se necesitan unos <b>2,1 m³</b>. Prohibido conectar los aspersores directo a la red y hacer perforaciones.</p>
</div>
<div>
<h3>Electricidad</h3>
<p>Según el reglamento de la Asociación Electrotécnica Argentina (AEA 90364-7-770), una vivienda de 130–200 m² corresponde al <b>grado de electrificación "elevado"</b>:
varios circuitos separados (iluminación, tomas generales y tomas especiales para la cocina, el aire acondicionado y el termotanque eléctrico si lo hay), con disyuntor y llaves térmicas por circuito y puesta a tierra.
Dejar <b>caños vacíos de reserva</b> para la planta alta, los paneles solares y el cargador de auto eléctrico. Medidor en una pilastra compartida que define el barrio.</p>
<h3>Gas</h3>
<p>Hay gas natural. Ventilaciones de artefactos ocultas en el volumen (prohibido que se vean en los retiros). Si se elige piso radiante, conviene una caldera dual (calefacción + agua caliente).</p>
<h3>Clima</h3>
{tabla(["Sistema", "Recomendación"], [
    ["Calefacción", "Piso radiante con caldera a gas (o bomba de calor a futuro)."],
    ["Refrigeración", "Ventilación cruzada nocturna + splits o conductos con equipos en el techo."],
    ["Agua caliente", "Caldera dual o termotanque; previsión para solar."],
    ["Aislación", "El panel EPS ya aísla los muros; reforzar el techo (más espesor de EPS en la losa)."],
])}
<div class="warn">En el barrio, los equipos exteriores deben estar a ≥ 1,5 m de los linderos y no pueden pasar de 40 dB medidos en el límite del lote.</div>
</div></div>
"""))

# 11 decisiones
filas_dec = "".join(f'<tr><td>{i+1}</td><td><b>{t}</b><br>{q}</td><td><span class="rec">Recomendación:</span> {r}</td><td style="width:24mm"><span class="check"></span>OK<br><span class="check"></span>Otra</td></tr>'
                    for i, (t, q, r) in enumerate(decisiones))
paginas.append(page(f"""
<div class="kick">11</div><h2>Decisiones pendientes</h2>
<p class="lead">Para charlar en familia y marcar. Si están de acuerdo con todas las recomendaciones, alcanza con "OK a todo".</p>
<table class="dec"><thead><tr><th></th><th>Decisión</th><th>Lo que recomiendo</th><th>Marcar</th></tr></thead><tbody>{filas_dec}</tbody></table>
<p class="small">Lo demás lo propone el proyecto y ustedes lo corrigen sobre los dibujos: medidas de cada ambiente, ventanas, aleros, estructura e instalaciones.</p>
"""))

# 12 averiguar + proximos pasos
bloques = "".join(f'<div class="box"><b>{q}</b><ul class="pros" style="margin-top:2mm">{"".join(f"<li><span class=check></span>{x}</li>" for x in items)}</ul></div>' for q, items in averiguar)
paginas.append(page(f"""
<div class="kick">12</div><h2>Qué averiguar y próximos pasos</h2>
<div class="grid3">{bloques}</div>
<h3>Próximos pasos</h3>
{tabla(["#", "Paso", "Quién"], [
    ["1", "Decidir los puntos de la página 11 y elegir una de las 3 propuestas.", "Familia"],
    ["2", "Consultar al IPV y a la Comisión de Arquitectura (página anterior).", "Familia"],
    ["3", "Planta de arquitectura con medidas, cortes y fachadas de la propuesta elegida.", "Claude"],
    ["4", "Modelo 3D recorrible en el navegador, con selector de materiales (pisos, revestimientos, piedra, madera).", "Claude"],
    ["5", "Predimensionado de estructura e instalaciones y presupuesto estimado por rubro.", "Claude"],
    ["6", "Estudio de suelo.", "Laboratorio"],
    ["7", "Proyecto ejecutivo, cálculo antisísmico y trámites (barrio → municipio → IPV).", "Profesional matriculado"],
])}
<div class="warn"><b>Importante:</b> este anteproyecto sirve para decidir y para llegar al profesional con todo pensado, lo que ahorra tiempo y honorarios.
No reemplaza los planos firmados ni el cálculo estructural, que en zona sísmica tienen que hacerse con el estudio de suelo y la norma vigente.</div>
"""))

html = f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Casa P20 Las Palmas · Anteproyecto v1</title>
<style>{CSS}</style></head><body>{''.join(paginas)}</body></html>"""
SALIDA_HTML.write_text(html, encoding="utf-8")

subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                f"--print-to-pdf={SALIDA_PDF}", SALIDA_HTML.as_uri()], check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print("OK", SALIDA_PDF)
