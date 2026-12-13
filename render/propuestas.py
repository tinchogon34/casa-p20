"""Datos de cada propuesta para exportar.py, escena.py, tour.py y bake.py.

A = 2 plantas + terraza mirador (3d/index.html)
B = todo en planta baja, 140 m² (3d/pb140.html)
Coordenadas de plano: x este, y norte, z altura (m). Los nombres de VISTAS de B coinciden con la const V de pb140.html.
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.join(HERE, '..')


def rutas(k):
    """Archivos de entrada y salida de la propuesta k ('a' o 'b')."""
    k = k.lower()
    assert k in P, 'propuesta debe ser a o b'
    return dict(
        html=os.path.join(RAIZ, '3d', P[k]['html']),
        glb=os.path.join(HERE, f'casa_{k}.glb'),
        trees=os.path.join(HERE, f'trees_{k}.json'),
        blend=os.path.join(HERE, f'escena_{k}.blend'),
        out=os.path.join(HERE, f'out_{k}'),
        pano=os.path.join(RAIZ, P[k]['tour'], 'pano'),
        real=os.path.join(RAIZ, P[k]['real']),
    )


def propuesta(argv):
    """Saca 'a'/'b' del primer argumento después de '--' (por defecto 'a')."""
    if argv and argv[0].lower() in P:
        return argv[0].lower(), argv[1:]
    return 'a', argv


P = {
    'a': dict(
        html='index.html', tour='tour', real='real',
        # zonas sin pasto (casa, solados, cercos): (x0, y0, x1, y1)
        hard=[(1, 4, 9.6, 11), (0, 11, 5, 19.9), (9, 7.5, 14.25, 11.1), (0, 11, 1, 13.6), (5, 11, 12.8, 14.4), (5, 14.4, 10, 18.2),
              (7.6, 20.2, 13.4, 25.8), (9.6, 4, 11.8, 7.2), (14.25, 0, 17.15, 12.5), (9.5, 18.5, 10.5, 20.2),
              (3.4, 0.3, 4.4, 4.0), (-1, 0.5, 0.35, 10.9), (-1, 13.7, 0.35, 31), (16.95, 12.6, 18, 31), (-1, 30.05, 18, 31),
              (3.0, 3.4, 4.8, 5.2)],
        # luces de noche: (x, y, z, W)
        noche=[(6.5, 9.5, 2.9, 120), (6.2, 5.8, 2.9, 80), (10, 12.8, 2.85, 90), (3.0, 18.6, 2.9, 70), (10.3, 9.8, 2.8, 40),
               (4.4, 14, 2.9, 40), (6, 5.5, 5.8, 70), (7.8, 9.6, 5.8, 60), (3.9, 6.2, 2.9, 40), (7.5, 16.3, 2.7, 50), (2.0, 12.3, 2.3, 30),
               (8.0, 9.5, 5.8, 120),
               (3.9, 4.4, 2.75, 45), (11.4, 6.0, 2.6, 70), (2.0, 3.55, 0.25, 25), (7.0, 3.55, 0.25, 25), (13.5, 3.3, 0.3, 20)],
        pileta=((10.5, 23), (4.4, 3.8)),
        # nombre: (cámara, objetivo, lente mm, (estación, hora))
        vistas={
            'frente': ((12.8, -10.5, 1.6), (5.3, 6.0, 3.1), 24, ('verano', 19.0)),
            'jardin': ((12.6, 28.8, 1.65), (6.2, 12.0, 2.9), 22, ('otono', 16.5)),
            'aerea': ((25, 39, 12), (6.5, 13, 1.8), 30, ('otono', 16.5)),
            'galeria': ((12.2, 16.3, 1.6), (5.5, 9.4, 3.0), 18, ('otono', 16.5)),
            'living': ((5.3, 10.8, 1.6), (3.8, 4.0, 3.1), 16, ('invierno', 13.5)),
            'dorm4': ((6.9, 7.6, 4.95), (8.4, 10.8, 3.75), 16, ('otono', 16.5)),
            'lavanderia': ((2.6, 13.35, 1.6), (1.3, 11.2, 1.0), 16, ('otono', 16.5)),
            'comedor': ((10.8, 10.6, 1.6), (3.3, 9.0, 2.2), 16, ('otono', 16.5)),
            'balcon': ((8.6, 7.75, 4.95), (2.6, 10.6, 3.2), 16, ('otono', 16.5)),
            'pasillo': ((4.45, 11.35, 1.55), (4.45, 18.0, 1.3), 18, ('otono', 15.0)),
            'suite': ((4.6, 16.8, 1.6), (1.6, 20.4, 0.9), 16, ('otono', 9.5)),
            'terraza': ((12.4, 11.5, 5.05), (-40.0, 16.0, 2.2), 18, ('otono', 18.9)),
            'frente_noche': ((12.8, -10.5, 1.6), (5.3, 6.0, 3.1), 24, ('verano', 21.0)),
            'noche': ((12.6, 28.8, 1.65), (6.2, 12.0, 2.9), 22, ('otono', 21.0)),
        },
        expo={'frente_noche': 1.3, 'living': 0.4, 'pasillo': 1.0, 'suite': 0.9, 'balcon': 0.3, 'galeria': 0.2},
        aereas={'aerea'},
        # 360: nombre: (x, y, z ojo, exposición extra)
        puntos={
            'frente': (6.5, -4.5, 1.6, 0.0), 'hall': (3.9, 6.4, 1.6, 3.4), 'cocina': (7.6, 5.35, 1.6, 0.3),
            'living': (4.7, 10.15, 1.6, 1.0), 'galeria': (9.6, 12.9, 1.6, 0.2), 'jardin': (10.6, 19.4, 1.6, 0.0),
            'pasillo': (4.45, 15.2, 1.6, 0.9), 
            'suite': (4.2, 18.2, 1.6, 0.7), 'vestidor': (4.0, 14.2, 1.6, 1.0), 'lavanderia': (2.0, 12.3, 1.6, 0.8), 'comedor': (9.6, 9.0, 1.6, 0.5), 'balcon': (6.0, 7.7, 4.95, 1.8), 'dorm2': (4.0, 6.6, 4.95, 0.6),
            'dorm3': (7.3, 6.4, 4.95, 0.5), 'dorm4': (7.0, 8.6, 4.95, 0.6), 'terraza': (6.2, 12.7, 4.95, 0.0),
        },
        con_luz={'cocina', 'dorm2', 'dorm3', 'vestidor', 'lavanderia'},
        luces_techo=[(7.6, 5.6, 2.95), (4.2, 5.3, 5.85), (7.3, 5.3, 5.85), (4.0, 15.0, 2.95), (2.0, 12.3, 2.95)],
    ),
    'b': dict(
        html='pb140.html', tour='tour_b', real='real_b',
        hard=[(-0.2, 3.95, 4.3, 9.7), (4.1, 3.3, 9.5, 9.7), (0.85, 9.45, 9.55, 15.15), (0.9, 15.0, 9.5, 21.1),
              (9.3, 8.5, 14.3, 10.7), (9.25, 10.45, 14.35, 23.45), (9.3, 0, 14.3, 8.7), (2.0, 22.4, 8.6, 27.6),
              (4.8, 21.2, 5.8, 22.4), (1.6, 0.3, 2.7, 4.0), (-1, 9.5, 0.35, 31), (16.95, 8.5, 18, 31), (-1, 30.05, 18, 31)],
        noche=[(3.0, 12.3, 3.7, 120), (7.0, 12.3, 3.7, 120), (7.5, 6.5, 2.75, 90), (5.2, 16.7, 2.6, 70),
               (10.0, 14.0, 2.75, 40), (12.2, 14.4, 2.75, 50), (12.4, 17.6, 2.75, 50), (11.5, 21.5, 2.75, 60),
               (4.9, 8.5, 2.7, 25), (11.4, 6.0, 2.6, 70), (2.2, 6.8, 0.5, 25), (6.5, 3.6, 0.6, 25)],
        pileta=((5.3, 25.0), (5.4, 4.0)),
        vistas={
            'inicio': ((24, 37, 13), (7, 13, 1.5), 30, ('otono', 16.5)),
            'frente': ((11.5, -11, 1.7), (6.5, 6, 2.6), 24, ('verano', 19.0)),
            'patio': ((1.4, 4.8, 1.6), (6.5, 28, 1.6), 18, ('verano', 12.5)),
            'living': ((1.8, 10.0, 1.6), (9.0, 17.5, 1.6), 16, ('invierno', 13.5)),
            'cocina': ((8.4, 4.6, 1.6), (5.0, 16, 1.4), 16, ('otono', 15.0)),
            'galeria': ((8.6, 18.1, 1.6), (1.5, 11, 2.2), 18, ('otono', 16.5)),
            'pasillo': ((10.0, 11.0, 1.6), (10.0, 19.2, 1.3), 18, ('otono', 15.0)),
            'suite': ((11.9, 19.7, 1.6), (9.4, 23.3, 1.0), 16, ('otono', 9.5)),
            'jardin': ((12.5, 29.4, 1.7), (5, 14, 2.4), 22, ('otono', 16.5)),
            'frente_noche': ((11.5, -11, 1.7), (6.5, 6, 2.6), 24, ('verano', 21.0)),
            'noche': ((12.5, 29.4, 1.7), (5, 14, 2.4), 22, ('otono', 21.0)),
        },
        expo={'frente_noche': 1.3, 'patio': 0.2, 'living': 0.4, 'cocina': 0.8, 'galeria': 0.2, 'pasillo': 0.6, 'suite': 0.9},
        aereas={'inicio'},
        puntos={
            'frente': (7.0, -4.5, 1.6, 0.0), 'patio': (3.2, 5.0, 1.6, 0.3), 'cocina': (8.3, 8.6, 1.6, 0.4),
            'living': (4.8, 12.3, 1.6, 0.8), 'galeria': (7.8, 16.6, 1.6, 0.2), 'jardin': (9.6, 26.0, 1.6, 0.0),
            'pasillo': (10.0, 15.0, 1.6, 0.7), 'dorm2': (11.95, 14.4, 1.6, 0.7), 'dorm3': (11.95, 17.6, 1.6, 0.7),
            'suite': (11.0, 19.75, 1.6, 0.6),
        },
        con_luz={'cocina', 'dorm2', 'dorm3'},
        luces_techo=[(7.5, 6.8, 2.85), (12.4, 14.4, 2.85), (12.4, 17.6, 2.85)],
    ),
}
