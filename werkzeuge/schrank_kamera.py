"""Rechnet aus den Messpunkten für jedes Schrankfoto die Kamera zurück
(Lage, Blickrichtung) und zugleich die Höhen der Regalböden.
Ergebnis: daten/schraenke.json und die verkleinerten Fotos in assets/schrank.

Aufruf:  python3 schrank_kamera.py <Ordner mit den Originalfotos> [--ohne-bilder]
"""
import json, os, sys
os.environ['OMP_NUM_THREADS'] = os.environ['OPENBLAS_NUM_THREADS'] = '1'
from multiprocessing import Pool
import numpy as np, cv2
from PIL import Image, ImageOps
from schrank_messpunkte import SCHRAENKE
QUELLE = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..')
# Ultraweitwinkel des Fairphone 5: Brennweite in Einheiten der langen Bildkante
F0 = 0.382

def rot(r): return cv2.Rodrigues(np.asarray(r, float))[0]
def proj(p, P, f, k):
    """p: 6 Kamerawerte, P: Nx3 (Schrankkoordinaten), Ergebnis relativ zur langen Kante, Mitte = 0"""
    q = P @ rot(p[:3]).T + p[3:6]
    z = np.where(np.abs(q[:, 2]) < 1e-6, 1e-6, q[:, 2])
    x, y = q[:, 0] / z, q[:, 1] / z; r2 = x*x + y*y
    s = f * (1 + k * r2)
    return np.stack([x*s, y*s], 1), q[:, 2]

def lm(fun, x, it=200):
    lam = 1e-2; r = fun(x); c = r @ r
    for _ in range(it):
        J = np.empty((len(r), len(x)))
        for i in range(len(x)):
            d = 1e-6 * max(1, abs(x[i])); y = x.copy(); y[i] += d; J[:, i] = (fun(y) - r) / d
        A = J.T @ J; g = J.T @ r
        for _ in range(12):
            dx = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-9), -g); rn = fun(x + dx); cn = rn @ rn
            if np.isfinite(cn) and cn < c: break
            lam *= 4
        else: return x, r
        done = c - cn < 1e-12 * (1 + c); x, r, c, lam = x + dx, rn, cn, max(lam / 5, 1e-9)
        if done: break
    return x, r

def loese(s, fk=None):
    weich = False; n, W, H = s['n'], s['b'], s['hf']; fotos = list(s['fotos'])
    masse = {}
    for nr in fotos:
        im = Image.open(os.path.join(QUELLE, s['raum'], f'IMG_20261222_{nr}.jpg')); w, h = im.size
        if im.getexif().get(0x112, 1) >= 5: w, h = h, w
        masse[nr] = (w / max(w, h), h / max(w, h))
    def hoehe(b, x):
        return H if b == 't' else 0. if b == 0 else x[b - 1]
    def fun(x):
        out = []
        f, k = (x[-2], x[-1]) if fk is None else fk
        for i, nr in enumerate(fotos):
            p = x[n + 6*i:n + 6*i + 6]; w, h = masse[nr]
            for seite, b, px, py in s['fotos'][nr]:
                ziel = np.array([(px/100 - .5) * w, (py/100 - .5) * h]); y = hoehe(b, x)
                a, z = proj(p, np.array([[0, y, 0], [W, y, 0.]]), f, k)
                if (z < .05).any(): out += [5., 5.] if seite != 'M' else [5.]; continue
                if seite in ('HL', 'HR'):   # hintere Ecke, an der Rückwand
                    q, _ = proj(p, np.array([[0 if seite == 'HL' else W, y - (.02 if b not in ('t', 0) else 0), -s['t']]]), f, k); out += list((q[0] - ziel) * 60); continue
                if seite == 'M':
                    # Vorderkante ist wegen der Verzeichnung leicht krumm: Lot auf die Sehne am passenden Ort
                    t = np.linspace(-.3, 1.3, 33); q, z = proj(p, np.stack([t*W, np.full(33, y), np.zeros(33)], 1), f, k)
                    d = np.interp(ziel[0], q[:, 0], q[:, 1]) - ziel[1] if (np.diff(q[:, 0]) > 0).all() else 1.
                    out.append(d * 100)
                else: out += list((a[0 if seite == 'L' else 1] - ziel) * 100)
        # schwacher Zug zu gleichmäßigen Abständen; 'soll' = geschätzte Höhen, wenn die Punkte die Größe offenlassen
        soll = s['soll'] and [v * H / s['h'] for v in s['soll']] or [H * (1 - (i+1)/(n+1)) for i in range(n)]
        out += [(x[i] - soll[i]) * (20 if s['soll'] else .05) for i in range(n)]
        for i in range(len(fotos)): out += [x[n+6*i+j] * .02 for j in range(3) if j > 0]
        if fk is None: out += [(f - F0) * 60, k * 10]
        r = np.array(out); g = 3.          # Ausreißer dämpfen (Huber-artig)
        if not weich: return r
        a = np.abs(r); return np.where(a > g, np.sign(r) * np.sqrt(np.maximum(2*g*a - g*g, 0)), r)
    bestes = None
    # mehrere Startlagen: Höhe (Anteil der Schrankhöhe) und Abstand der Kamera
    for hoch, weit in ((.45, 1.2), (.65, .8), (.2, .9), (.9, .8), (.5, .5), (.5, 2.)):
        x = [H * (1 - (i+1)/(n+1)) for i in range(n)]
        for nr in fotos:
            # Blick auf den Schrank (Kamera schaut nach -z, y im Bild nach unten)
            R0 = np.diag([1., -1., -1.]); C = np.array([W/2, H*hoch, weit]); rv = cv2.Rodrigues(R0)[0].ravel()
            x += [np.pi, 0.001, 0.001] + list(-R0 @ C)
        if fk is None: x += [F0, 0.]
        x = np.array(x, float)
        for weich in (False, True): x, r = lm(fun, x, 60)
        # Kamera hinter dem Schrank ist Unsinn
        if any((-rot(x[n+6*i:n+6*i+3]).T @ x[n+6*i+3:n+6*i+6])[2] < .1 for i in range(len(fotos))): r = r + 50
        if bestes is None or r @ r < bestes[1] @ bestes[1]: bestes = (x, r)
        if np.abs(r).max() < 2: break
    return bestes, fotos, masse

def bild(raum, nr):
    im = ImageOps.exif_transpose(Image.open(os.path.join(QUELLE, raum, f'IMG_20261222_{nr}.jpg'))).convert('RGB')
    im.thumbnail((2048, 2048), Image.LANCZOS); im.save(os.path.join(ZIEL, f'assets/schrank/{nr}.webp'), quality=80, method=5)

if __name__ == '__main__':
    pool = Pool(12)
    fs = [(b[0][-2], b[0][-1]) for b, _, _ in pool.map(loese, [s for s in SCHRAENKE.values() if s['h'] == 1.9 and sum(len(v) for v in s['fotos'].values()) >= 10])]
    fs = np.array(fs); f, k = np.median(fs, 0); print('Brennweite, Verzeichnung:', f, k, '| Streuung', fs.std(0))
    erg = {}
    for (name, s), ((x, r), fotos, masse) in zip(SCHRAENKE.items(), pool.starmap(loese, [(s, (f, k)) for s in SCHRAENKE.values()])):
        n = s['n']; y = s['h'] / s['hf']
        eintrag = dict(raum=s['raum'], titel=s['titel'], b=s['b'], h=s['h'], t=s['t'], boeden=[round(v * y, 4) for v in x[:n]], faecher=s['faecher'], fotos=[])
        for i, nr in enumerate(fotos):
            p = x[n+6*i:n+6*i+6]; Rm = rot(p[:3]); C = -Rm.T @ p[3:6]; w, h = masse[nr]
            eintrag['fotos'].append(dict(bild=nr, R=[round(v, 6) for v in Rm.ravel()], t=[round(v, 5) for v in p[3:6]], f=round(float(f), 5), k=round(float(k), 5), w=w, h=h, **({} if y == 1 else dict(s=round(y, 5)))))
            print(f"{name:9} {nr} Kamera {np.round(C, 2)}", end=' ')
        print('| Böden', np.round(x[:n] * y, 2), f'| Fehler max {np.abs(r).max():.2f}%')
        erg[name] = eintrag
    json.dump(erg, open(os.path.join(ZIEL, 'daten/schraenke.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    if '--ohne-bilder' not in sys.argv:
        pool.starmap(bild, [(s['raum'], nr) for s in SCHRAENKE.values() for nr in s['fotos']])
