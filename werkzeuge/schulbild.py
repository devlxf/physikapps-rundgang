#!/usr/bin/env python3
"""Startbild der Schule aus dem Drohnenvideo: assets/bilder/schule.webp und schule-tiefe.png

Aufruf:  python3 werkzeuge/schulbild.py VIDEO [Ordner für Zwischenbilder]
Braucht: ffmpeg, numpy, opencv, Pillow. Das Video wird nur gelesen.

1. 22 aufeinanderfolgende Bilder werden auf Bild 60 geschoben und gemittelt: weniger
   Rauschen und Kompressionsblöcke als im Einzelbild.
2. Retusche: Personen und die Laterne im Vordergrund verschwinden. Im Video sind einige
   Betonstelen verbogen und die weiße Linie auf dem Radweg hat dort einen Knick (Fehler
   im Video, in Wirklichkeit ist beides gerade). Sie werden aus geraden Nachbarn ersetzt.
3. Tiefe: Für jeden Bildpunkt die Entfernung zu einfachen Körpern in den Maßen der Schule
   (Meter, x Osten, y oben, z Süden wie in js/plan.js), dazu Baumkronen als Scheiben.
   js/schulansicht.js zieht das Bild über diese Tiefe, so bleibt der Anflug räumlich.
"""
import glob, os, subprocess, sys, tempfile
import cv2, numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..', 'assets', 'bilder')
BEZUG, VON, BIS, S = 60, 57, 78, 2                      # Bezugsbild, Stapel, Vergrößerung
# Kamera bei Bild 60, aus Eckpunkten von Dach und Fenster berechnet (Fehler wenige Bildpunkte)
ORT = np.array([20.94, 15.907, -51.185]); GIER, NEIGUNG, ROLLEN, F = .0225, .3752, -.0021, 1464.75


def stapel(video):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-frames:v', str(BIS), '-vsync', '0', f'{t}/%03d.png'], check=True)
        lies = lambda n: cv2.imread(f'{t}/{n:03d}.png'); b = lies(BEZUG); grau = lambda a: cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
        h, w = b.shape[:2]; y, x = np.mgrid[0:h * S, 0:w * S].astype(np.float32); fluss = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        gross = cv2.resize(b, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC).astype(np.float32); summe, gewicht = gross.copy(), np.ones((h * S, w * S, 1), np.float32)
        for n in range(VON, BIS + 1):
            if n == BEZUG: continue
            a = lies(n); f = cv2.resize(fluss.calc(grau(b), grau(a), None), (w * S, h * S)); mx, my = (x + .5) / S - .5 + f[..., 0], (y + .5) / S - .5 + f[..., 1]
            v = cv2.remap(a, mx, my, cv2.INTER_CUBIC).astype(np.float32); d = cv2.GaussianBlur(np.abs(v - gross).mean(2), (0, 0), 2.5)
            q = (((mx > 1) & (my > 1) & (mx < w - 2) & (my < h - 2)) * np.exp(-(d / 9) ** 2))[..., None].astype(np.float32); summe += v * q; gewicht += q
    return np.clip(summe / gewicht, 0, 255).astype(np.uint8)


def klone(b, vieleck, dx, dy, spiegeln=False):
    """Ersetzt das Vieleck durch die um (dx, dy) versetzte Stelle, Helligkeit angeglichen."""
    m = np.zeros(b.shape[:2], np.uint8); cv2.fillPoly(m, [np.array(vieleck, np.int32)], 255); x, y, w, h = cv2.boundingRect(m)
    q = np.roll(b, (-dy, -dx), (0, 1))
    if spiegeln: q[y:y + h, x:x + w] = q[y:y + h, x:x + w][:, ::-1]
    r = 12; Y0, Y1, X0, X1 = max(0, y - r), min(b.shape[0], y + h + r), max(0, x - r), min(b.shape[1], x + w + r)
    rand = np.zeros((h + 2 * r, w + 2 * r, 3), np.uint8); mm = np.zeros((h + 2 * r, w + 2 * r), np.uint8); ziel = cv2.copyMakeBorder(b, r, r, r, r, cv2.BORDER_REFLECT)
    rand = cv2.copyMakeBorder(q, r, r, r, r, cv2.BORDER_REFLECT)[y:y + h + 2 * r, x:x + w + 2 * r]; mm = cv2.copyMakeBorder(m, r, r, r, r, cv2.BORDER_CONSTANT)[y:y + h + 2 * r, x:x + w + 2 * r]
    bx, by, bw, bh = cv2.boundingRect(mm); aus = cv2.seamlessClone(rand, ziel, mm, (x + bx + bw // 2, y + by + bh // 2), cv2.NORMAL_CLONE); return aus[r:-r, r:-r].copy()


def retusche(b):
    # Personen (Bildpunkte im doppelt großen Bild)
    kasten = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    b = klone(b, [(1242, 1496), (1268, 1496), (1270, 1534), (1294, 1536), (1296, 1598), (1242, 1598)], 74, 6)
    b = klone(b, kasten(2046, 1462, 2146, 1600), 96, 72); b = klone(b, kasten(2368, 1494, 2430, 1622), -92, 0)
    zeichen = b[1564:1596, 1384:1444].copy(); m = np.zeros((32, 60), np.float32); cv2.ellipse(m, (30, 16), (25, 12), 0, 0, 360, 1, -1); m = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None]
    z = b[1562:1594, 2386:2446]; z[:] = (z * (1 - m) + zeichen * m).astype(np.uint8)          # Bodenaufkleber, den eine Person verdeckte
    for x0, y0, x1, y1 in [(2036, 1206, 2116, 1262)]: b[y0:y1, x0:x1] = cv2.GaussianBlur(b, (0, 0), 9)[y0:y1, x0:x1]  # Spiegelungen über der Tür
    # Laterne im Vordergrund: links und rechts daneben ist Pflaster, Weg und Wiese
    b = klone(b, [(1448, 1586), (1504, 1586), (1504, 1660), (1494, 1700), (1476, 1700), (1448, 1650)], -64, 0)
    alt = b.astype(np.float32)
    for y in range(1650, b.shape[0]):                       # Mast: jede Zeile aus den gespiegelten Streifen links und rechts davon
        x, k = round(1483 + (y - 1650) * .0535), 18; t = np.linspace(0, 1, 2 * k)[:, None]; t = t * t * (3 - 2 * t); b[y, x - k:x + k] = alt[y, x - 3 * k:x - k][::-1] * (1 - t) + alt[y, x + k:x + 3 * k][::-1] * t
    # Verbogene Stelen durch gerade ersetzen: Zelle i reicht von der linken Kante der Stele bis zur nächsten
    zelle = lambda i: np.float32([[2640 + (225 + 92.3 * (i - 1 + k) - 9) / 2.5, 1580 + 92 / 2.5] if o else [2640 + (212 + 91.25 * (i - 1 + k) - 9) / 2.5, 1580 + 517 / 2.5] for o, k in [(1, 0), (1, 1), (0, 1), (0, 0)]]); roh = b.copy()
    for ziel, quelle in [(3, 2), (4, 2), (5, 8), (6, 9), (7, 8), (10, 9)]:
        w = cv2.warpPerspective(roh, cv2.getPerspectiveTransform(zelle(quelle), zelle(ziel)), (b.shape[1], b.shape[0]), flags=cv2.INTER_CUBIC); m = np.zeros(b.shape[:2], np.float32); cv2.fillConvexPoly(m, zelle(ziel).round().astype(np.int32), 1); m = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None]; b = (b * (1 - m) + w * m).astype(np.uint8)
    # Weg: zwei helle Flecken mit einem Knick in der weißen Linie
    return klone(klone(b, kasten(2796, 1790, 2926, 1884), 134, 0), kasten(1572, 1792, 1714, 1916), 150, -2)


def achsen():
    d = np.array([np.sin(GIER) * np.cos(NEIGUNG), -np.sin(NEIGUNG), np.cos(GIER) * np.cos(NEIGUNG)]); r = np.cross(d, [0, 1, 0]); r /= np.linalg.norm(r); o = np.cross(r, d)
    return d, r * np.cos(ROLLEN) + o * np.sin(ROLLEN), -r * np.sin(ROLLEN) + o * np.cos(ROLLEN)


def tiefe(b, B=480, H=270):
    G, U, D, N = -12.85, -5.24, 5., -.3; d, r, o = achsen(); u, v = np.meshgrid(np.linspace(0, 1920, B + 1), np.linspace(0, 1080, H + 1)); R = d + r * ((u - 960) / F)[..., None] - o * ((v - 540) / F)[..., None]; w = np.full(u.shape, 1e4)
    def kasten(x0, x1, y0, y1, z0, z1):                  # vorderster Schnitt mit einem Quader, sonst unendlich
        a = (np.array([x0, y0, z0]) - ORT) / R; c = (np.array([x1, y1, z1]) - ORT) / R; nah, fern = np.minimum(a, c).max(-1), np.maximum(a, c).min(-1); return np.where((nah < fern) & (nah > 0), nah, 1e4)
    # Gelände: eben, ab z = 172 ein ansteigender Hang
    for t in np.geomspace(25, 1500, 900)[::-1]: p = ORT + R * t; h = np.maximum(0, p[..., 2] - 172); w = np.where(p[..., 1] < G + .085 * h + .00042 * h * h, t, w)
    eben = (G - ORT[1]) / R[..., 1]; w = np.where((eben > 0) & (ORT[2] + R[..., 2] * eben < 172), eben, w)
    haus = kasten(-.33, 52.6, U, D - .1, N, 24.75); p = ORT + R * haus[..., None]; loch = (haus < 1e4) & (p[..., 1] > D - .3) & (p[..., 0] > 15.97) & (p[..., 0] < 35.25) & (p[..., 2] > 0) & (p[..., 2] < 7.8); haus = np.where(loch, np.minimum((7.8 - ORT[2]) / R[..., 2], np.where(R[..., 1] < 0, (-3.4 - ORT[1]) / R[..., 1], 1e4)), haus); w = np.minimum(w, haus)
    KOERPER = [(-.33, 9.05, G, -8.1, N, 20), (35.9, 52.6, G, -8.1, N, 20), (-.33, 9.05, -8.1, U, 1.5, 20), (35.9, 52.6, -8.1, U, 1.5, 20), (9.05, 35.9, G, U, 3.36, 20), (30.5, 37.5, D - .4, D + 1.3, 11.7, 14), (26, 30.5, D - .4, D + 2.3, 11.7, 14.4),
        (.9, 8.6, G, -9.93, -10.25, -9.7), (8.75, 9.25, G, -9.93, -10.2, -2.2), (-8.4, -3.7, G, -9.93, -10, -9.5), (49.5, 64, G, -9.93, -3.4, -2.8), (36.2, 37, G, -10, -7.35, -7.05), (23.6, 29.3, G, -12.35, -8, -7.6),
        (-31, -.33, G, -8.8, 33.6, 41), (-25.8, -14.5, -8.8, -5.8, 35, 37.7), (-32.6, 14, G, -7.2, 41.2, 123), (-4, 23, G, -1, 95, 160), (3, 15.5, -1, 3, 95, 160), (-50, -13.8, G, -6.8, 163, 205), (-53, -46, G, -10.1, 38, 69), (113, 125, G, -1, 74, 111), (114, 126, G, -1, 134, 163), (33, 74, G, -5, 168, 186)] + [(x - .19, x + .19, G, U, N, .16) for x in (8.9, 15.5, 22.24, 28.96, 35.6)]
    for k in KOERPER: w = np.minimum(w, kasten(*k))
    # Baumkronen: Umriss aus dem Bild (GrabCut in einer Ellipse, dazu Zweige nach Farbton), Tiefe als leicht gewölbte Scheibe
    klein = cv2.resize(b, (960, 540), interpolation=cv2.INTER_AREA); hsv = cv2.cvtColor(cv2.bilateralFilter(klein, 5, 30, 3), cv2.COLOR_BGR2HSV).astype(int); fh, fs, fv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    laub = dict(gelb=(fh > 19) & (fh < 45) & (fs > 85) & (fv > 60), beet=(fh > 22) & (fh < 60) & (fs > 75) & (fv > 45), rot=((fh > 163) | (fh < 9)) & (fs > 85) & (fv > 80), orange=(fh < 24) & (fs > 95) & (fv > 105), dunkel=(fh > 28) & (fh < 75) & (fs > 60), rechts1=(fh > 17) & (fh < 50) & (fs > 80) & (fv > 40)); maske = {}
    for name, (x, y, rx, ry, z) in dict(robinie=(60, 540, 165, 230, -1.8), dunkel=(300, 605, 115, 180, -4.9), gelb=(488, 615, 170, 175, -7.3), orange=(100, 875, 115, 125, -14.9), rot=(310, 875, 122, 130, -14.9), beet=(885, 690, 138, 150, -5.9), rechts1=(1480, 625, 118, 180, -4.65), rechts2=(1655, 630, 140, 180, -7.7), rand=(1885, 640, 105, 190, -8)).items():
        g = np.full((540, 960), cv2.GC_BGD, np.uint8); e = lambda k, wert: cv2.ellipse(g, (x // 2, y // 2), (int(rx * k / 2), int(ry * k / 2)), 0, 0, 360, wert, -1); e(1.12, cv2.GC_PR_BGD); e(.93, cv2.GC_PR_FGD); e(.55, cv2.GC_FGD); cv2.grabCut(klein, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
        m = (g == 1) | (g == 3)
        if name in laub: rund = np.zeros((540, 960), np.uint8); cv2.ellipse(rund, (x // 2, y // 2), (int(rx * .64), int(ry * .6)), 0, 0, 360, 1, -1); m = (m if name != 'beet' else False) | (laub[name] & (rund > 0))
        if name == 'rot': m[412:, 208:] = False      # Ladesäule daneben
        m = m.astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, l, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(l, [i for i in range(1, n) if st[i, 4] > 400]).astype(np.uint8); maske[name] = m
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)));
        if name == 'rot': m[412:, 210:] = 0
        m = m[np.clip((v / 2).astype(int), 0, 539), np.clip((u / 2).astype(int), 0, 959)] > 0; q = np.clip(1 - ((u - x) / rx) ** 2 - ((v - y) / ry) ** 2, 0, 1); w = np.where(m, np.minimum(w, (z - 1.6 * np.sqrt(q) - ORT[2]) / R[..., 2]), w)
    return w, maske


if __name__ == '__main__':
    zw = sys.argv[2] if len(sys.argv) > 2 else None
    roh = cv2.imread(f'{zw}/stapel.png') if zw and os.path.exists(f'{zw}/stapel.png') else stapel(sys.argv[1]); b = retusche(roh); w, maske = tiefe(b)
    fein = cv2.addWeighted(b, 1.45, cv2.GaussianBlur(b, (0, 0), 2.2), -.45, 0); fein = cv2.resize(fein, (2560, 1440), interpolation=cv2.INTER_AREA)
    Image.fromarray(fein[..., ::-1]).save(f'{ZIEL}/schule.webp', quality=80, method=6)
    k = np.round(np.clip(1 / w, 0, .05) / .05 * 65535).astype(np.uint16); Image.fromarray(np.vstack([k >> 8, k & 255]).astype(np.uint8)).save(f'{ZIEL}/schule-tiefe.png', optimize=True)   # Kehrwert der Tiefe, oben hohes, unten niedriges Byte
    d, r, o = achsen(); print('Achsen', d.round(5).tolist(), r.round(5).tolist(), o.round(5).tolist()); print({n: os.path.getsize(f'{ZIEL}/{n}') // 1024 for n in ('schule.webp', 'schule-tiefe.png')}, 'KB')
    if zw:
        cv2.imwrite(f'{zw}/retusche.png', b); t = cv2.applyColorMap(np.clip(255 * (1 / w) / .03, 0, 255).astype(np.uint8), cv2.COLORMAP_TURBO); t = cv2.resize(t, (1920, 1080), interpolation=cv2.INTER_NEAREST); cv2.imwrite(f'{zw}/tiefe.jpg', cv2.addWeighted(t, .55, cv2.resize(b, (1920, 1080)), .45, 0))
