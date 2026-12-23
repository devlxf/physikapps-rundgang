#!/usr/bin/env python3
"""Aussicht nach Norden (Lichthof, Treppenhaus) aus dem Flurfoto 123109.

Das Foto blickt durch Glasfassade, Wendeltreppe und Gitter auf die Straße und
die Häuser gegenüber. Es wird auf die Fassadenebene entzerrt: Riegel liegen dann
waagrecht, Pfosten lotrecht und lassen sich herausrechnen. Danach wird es in den
Ausschnitt des Panoramas gelegt, der im Rundgang im Norden liegt (Kugelmitte wie
in js/draussen.js). Aufruf: python3 werkzeuge/nordblick.py [Fotoordner]
"""
import sys, pathlib, cv2, numpy as np
HIER = pathlib.Path(__file__).resolve().parent.parent
FOTOS = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path.home() / 'Zip/Fotos-Physik')

# ---------------------------------------------------------------- Entzerren
f = 3050.  # Brennweite in Pixeln
im = cv2.imread(str(FOTOS / 'Flur/IMG_20261222_123109.jpg')); c = np.array([im.shape[1] / 2, im.shape[0] / 2])
ost = np.array([7889 - c[0], 1273 - c[1], f]); ost /= np.linalg.norm(ost)           # Fluchtpunkt der Riegel
lot = np.array([1576 - c[0], 36900 - c[1], f]); lot -= ost * (ost @ lot); lot /= np.linalg.norm(lot)
ACHSEN = np.stack([ost, lot, np.cross(ost, lot)])
S, u0, v0 = 1800, .06, -.10  # Pixel je Einheit; u = nach Osten, v = nach unten, je Meter Abstand nach Norden
U, V = np.meshgrid(np.arange(u0, 1.22, 1 / S), np.arange(v0, .22, 1 / S)); p = np.stack([U, V, np.ones_like(U)], -1) @ ACHSEN
r = cv2.remap(im, (p[..., 0] / p[..., 2] * f + c[0]).astype('f4'), (p[..., 1] / p[..., 2] * f + c[1]).astype('f4'), cv2.INTER_AREA)
H, W = r.shape[:2]

# ---------------------------------------------------------------- Pfosten, Riegel, Treppe, Stühle herausrechnen
# Die Zahlen sind Pixel in der doppelt vergrößerten Ansicht, O ist der Anfang der Treppe
O = 1640; X = lambda d: int(round(d / 2)); quer = np.zeros((H, W), 'u1'); hoch = quer.copy()
def feld(k, a, b, x1, y1): k[max(0, X(b)):X(y1), max(0, X(a)):X(x1)] = 1
def linie(k, punkte, d): cv2.polylines(k, [np.array([[X(a), X(b)] for a, b in punkte], 'i4')], False, 1, d)
g = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY); hsv = cv2.cvtColor(r, cv2.COLOR_BGR2HSV); dunkel = ((g < 150) & (hsv[..., 1] < 95)).astype('u1')
stab = cv2.dilate(cv2.morphologyEx(dunkel, cv2.MORPH_OPEN, np.ones((60, 1), 'u1')), np.ones((15, 7), 'u1')); quer[:, X(O + 18):X(O + 765)] = stab[:, X(O + 18):X(O + 765)]
for a in [(628, 0, 765, 1152), (505, 535, 765, 1152), (285, 612, 765, 1152), (525, 140, 560, 200), (75, 540, 120, 600)]: feld(quer, O + a[0], a[1], O + a[2], a[3])
linie(quer, [(O + a, b) for a, b in [(765, 62), (700, 88), (610, 122), (510, 155), (400, 192), (270, 240), (200, 272), (150, 308), (118, 345), (98, 400), (100, 450), (118, 510), (150, 550), (200, 590), (270, 640), (330, 675)]], 15)
linie(quer, [(O + 30, 612), (O + 120, 600), (O + 300, 606), (O + 520, 612)], 9); linie(quer, [(O + 20, 640), (O + 70, 672), (O + 160, 690), (O + 300, 700)], 11)
for a, b in [(0, 40), (656, 710), (1304, 1424), (1460, 1540)]: feld(quer, a, 0, b, H * 2)
feld(quer, 20, 244, 170, 366)
for q in [[(192, 960), (300, 970), (520, 1050), (545, 1152), (192, 1152)], [(494, 900), (600, 866), (812, 866), (830, 1060), (494, 1060)], [(1002, 815), (1100, 798), (1368, 802), (1370, 1060), (1030, 1060)], [(0, 1000), (195, 1000), (195, 1152), (0, 1152)], [(500, 1030), (2300, 1030), (2300, 1152), (500, 1152)]]: cv2.fillPoly(quer, [np.array([[X(a), X(b)] for a, b in q], 'i4')], 1)
for y, d in [((252, 262, 268), 19), ((456, 460, 464), 17), ((658, 661, 664), 17), ((860, 862, 862), 18), ((1052, 1058, 1060), 18)]: linie(hoch, [(0, y[0]), (1300, y[1]), (W * 2, y[2])], d)
feld(hoch, 0, 704, W * 2, 748); feld(hoch, 0, 0, W * 2, 76); linie(hoch, [(0, 948), (120, 950), (420, 972), (820, 978), (1010, 970)], 8); linie(hoch, [(1400, 950), (2400, 950)], 8)
def fuelle(a, k):  # jede Zeile zwischen den Rändern der Lücke überblenden
    a = a.astype('f4').copy(); x = np.arange(a.shape[1])
    for i in range(a.shape[0]):
        if k[i].any() and not k[i].all():
            for n in range(3): a[i, k[i], n] = np.interp(x[k[i]], x[~k[i]], cv2.blur(a[i, ~k[i], n][None], (5, 1))[0])
    return np.clip(a, 0, 255).astype('u1')
def klar(a):  # Schleier und Grünstich der beiden Scheiben mildern
    l, m, n = cv2.split(cv2.cvtColor(a, cv2.COLOR_BGR2LAB)); l = cv2.addWeighted(l, .45, cv2.createCLAHE(2.2, (5, 9)).apply(l), .55, 0); l = np.clip((l.astype('f4') - 128) * 1.08 + 137, 0, 255); m = np.clip(m.astype('f4') + 3.5, 0, 255); n = np.clip(n.astype('f4') + 1.5, 0, 255)
    return cv2.GaussianBlur(cv2.cvtColor(cv2.merge([l, m, n]).astype('u1'), cv2.COLOR_LAB2BGR), (0, 0), .8).astype('f4')
E = X(O + 765); links = cv2.inpaint(fuelle(r[:, :E], quer[:, :E] > 0), hoch[:, :E], 5, cv2.INPAINT_TELEA).astype('f4')
dx = X(O + 18) - X(60); k = np.clip((np.arange(H) - X(690)) / 24, 0, 1)[:, None, None]; x = np.arange(X(O), E); t = np.clip((x - X(O)) / 14, 0, 1)[None, :, None] * k  # hinter den Stufen: Parkplatz und Straße von links
links[:, x] = links[:, x] * (1 - t) + links[:, x - dx] * t; links = klar(np.clip(links, 0, 255).astype('u1'))
A = 1288 * 2 + 912; q = r[:, X(A):]; k = np.zeros(q.shape[:2], 'u1'); w = k.copy(); w[:, X(350):X(456)] = 1; w[X(700):, X(323):X(456)] = 1  # rote Dächer rechts der Treppe
for y, d in [(268, 17), (466, 17), (662, 17), (860, 18), (1050, 18)]: cv2.line(k, (0, X(y)), (k.shape[1], X(y)), 1, d)
k[X(704):X(752)] = k[X(940):X(956)] = k[:X(84)] = 1; rechts = klar(cv2.inpaint(fuelle(q, w > 0), k, 5, cv2.INPAINT_TELEA)); uR = u0 + A / 2 / S

# ---------------------------------------------------------------- In das Panorama legen
pano = cv2.imread(str(HIER / 'assets/bilder/panorama.webp')).astype('f4'); PH, PW = pano.shape[:2]
ppg = 18; A0, A1, E0, E1 = -6, 74, 7, -14; AZ, EL = np.meshgrid(A0 + (np.arange((A1 - A0) * ppg) + .5) / ppg, E0 - (np.arange((E0 - E1) * ppg) + .5) / ppg)
m = np.mod((AZ + 90) / 125.4 + .5, 2); m = np.where(m > 1, 2 - m, m); unten = cv2.remap(pano, (m * PW - .5).astype('f4'), ((34 - EL) / 64 * PH - .5).astype('f4'), cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
R = 214.; a = np.radians(AZ); d = np.stack([4 + R * np.sin(a) - 15, R * np.tan(np.radians(EL)), 13 - R * np.cos(a) - 13.3], -1)  # Kugelmitte (4 | 13), Foto von (15 | 13,3)
az = np.degrees(np.arctan2(d[..., 0], -d[..., 2])); v = -d[..., 1] / np.hypot(d[..., 0], d[..., 2]) / np.cos(np.radians(az))
weich = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); hole = lambda b, ua, w: cv2.remap(b, ((np.tan(np.radians(w)) - ua) * S).astype('f4'), ((v - v0) * S).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def lege(unter, b, a0, a1, k0, k1): t = (weich((az - a0) / k0) * weich((a1 - az) / k1))[..., None]; return unter * (1 - t) + b * t
r0, r1 = np.degrees(np.arctan(uR + .004)), np.degrees(np.arctan(uR + (rechts.shape[1] - 4) / S)); b = lege(unten, hole(rechts, uR, 2 * r1 - az), r1 - 1.2, r1 + 4.6, 1, 2.5)
b = lege(b, hole(rechts, uR, az), r0 - .2, r1, 1, 1); b = lege(b, hole(links, u0, az - 31.6), 35.2, r0 + .9, 1.2, 1.2); b = lege(b, hole(links, u0, az), 3.7, 36.3, 4, 1.2)
t = (weich((az - 3.7) / 8) * weich((r1 + 4.6 - az) / 4) * weich((v + .084) / .08))[..., None]; b = unten * (1 - t) + b * t
k = weich((v - .176) / .012)[..., None]; b = b * (1 - k) + (np.array([112, 134, 130.]) + np.random.default_rng(3).normal(0, 5, b.shape[:2])[..., None]) * k  # davor liegt die Wiese aus js/draussen.js
cv2.imwrite(str(HIER / 'assets/bilder/nordblick.webp'), np.clip(b, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 84]); print('nordblick.webp', b.shape)
