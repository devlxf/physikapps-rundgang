"""Löst die Lehrmittel aus den Schrankfotos (Liste: lehrmittel_liste.py).
Für jedes Foto entstehen
  assets/teile/<nr>.webp        alle Teile einzeln; obere Hälfte Farbe, untere Hälfte Maske
  assets/teile/<nr>_leer.webp   dasselbe Foto mit leeren Regalböden
und daten/lehrmittel.json mit Name, Lage und Körperform jedes Teils.

Aufruf:  python3 lehrmittel.py <Ordner mit den Originalfotos> [Fotonummern …] [--pruefbild Ordner]
"""
import json, os, re, sys
for v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS'): os.environ[v] = '1'
from multiprocessing import Pool
import numpy as np, cv2
from PIL import Image, ImageOps
from lehrmittel_liste import L, U, DAVOR
cv2.setNumThreads(1)
HIER = os.path.dirname(os.path.abspath(__file__)); ZIEL = os.path.join(HIER, '..')
arg = [a for a in sys.argv[1:]]; PRUEF = arg.pop(arg.index('--pruefbild') + 1) if '--pruefbild' in arg else None
arg = [a for a in arg if a != '--pruefbild']; QUELLE = arg[0]; NUR = arg[1:]
BD = .02
OFFEN = re.compile(r'kiste|kasten|box|korb|schale|wanne|schublade|behälter|tablett|einsatz|ablage|lade|kästchen', re.I) # oben offene Kästen
GESCHLOSSEN = re.compile(r'Lautsprecher|Steckkasten|Kanister|[Gg]las|Thermometer')
KUGEL = re.compile(r'[Bb]all$|Globus$|globus$|Metallkugel')
klemm = lambda v, a, b: float(min(b, max(a, v)))

# ------------------------------------------------------------------ Kamera
class Kamera:
    def __init__(s, f): s.R = np.array(f['R']).reshape(3, 3); s.t = np.array(f['t']); s.f, s.k, s.w, s.h = f['f'], f['k'], f['w'], f['h']; s.s = f.get('s', 1.); s.C = -s.R.T @ s.t; s.C[1] *= s.s
    def uv(s, P):
        q = (np.asarray(P, float) / [1, s.s, 1]) @ s.R.T + s.t; z = np.maximum(q[..., 2], 1e-3); a, b = q[..., 0] / z, q[..., 1] / z; g = s.f * (1 + s.k * (a*a + b*b)); return np.stack([a * g / s.w + .5, b * g / s.h + .5], -1)
    def strahl(s, uv):
        uv = np.asarray(uv, float); x, y = (uv[..., 0] - .5) * s.w / s.f, (uv[..., 1] - .5) * s.h / s.f; rd = np.hypot(x, y); r = rd.copy()
        for _ in range(6): r = r - (r * (1 + s.k * r*r) - rd) / (1 + 3 * s.k * r*r)
        g = np.where(rd > 1e-9, r / np.maximum(rd, 1e-9), 1.); return np.stack([x * g, y * g, np.ones_like(x)], -1) @ s.R * [1, s.s, 1]
    def auf(s, uv, achse, wert):
        d = s.strahl(uv); t = (wert - s.C[achse]) / np.where(np.abs(d[..., achse]) < 1e-6, 1e-6, d[..., achse]); return s.C + d * t[..., None], t

def fuelle(bild, maske, sigma=None):
    """Farben aus der Maske nach außen fortsetzen (Bildpyramide)"""
    b, m = bild.astype(np.float32) * maske[..., None], maske.astype(np.float32); st = [(b, m)]
    while min(m.shape) > 2 and len(st) < 9: b = cv2.resize(b, (max(1, b.shape[1] // 2), max(1, b.shape[0] // 2)), interpolation=cv2.INTER_AREA); m = cv2.resize(m, (b.shape[1], b.shape[0]), interpolation=cv2.INTER_AREA); st.append((b, m))
    voll = None
    for b, m in reversed(st):
        f = b / np.maximum(m, 1e-4)[..., None]
        if voll is None: g = (b.sum((0, 1)) / max(m.sum(), 1e-4)); voll = np.where(m[..., None] > 1e-3, f, g); continue
        hoch = cv2.resize(voll.astype(np.float32), (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LINEAR); a = np.clip(m * 1.5, 0, 1)[..., None]; voll = f * a + hoch * (1 - a)
    return voll

# ------------------------------------------------------------------ Leeres Regal
def leer(foto, K, d, teile, eigen, masken=()):
    """Schätzt, wie das Foto ohne Gegenstände aussähe: Jede Fläche (Boden, Rückwand,
    Seiten, Unterseite) bekommt einen glatten Farbverlauf aus ihren sichtbaren Stellen."""
    H, W = foto.shape[:2]; y, x = np.mgrid[0:H, 0:W]; uv = np.stack([(x + .5) / W, (y + .5) / H], -1); r = K.strahl(uv); C = K.C
    t0 = -C[2] / np.where(np.abs(r[..., 2]) < 1e-6, -1e-6, r[..., 2]); ein = C + r * t0[..., None]; boeden = d['boeden']; n = len(boeden)
    innen = (t0 > 0) & (ein[..., 0] > 0) & (ein[..., 0] < d['b']) & (ein[..., 1] > 0) & (ein[..., 1] < d['h'])
    teil = np.full((H, W), -1, np.int32); s = np.zeros((H, W), np.float32); q = np.zeros((H, W), np.float32)
    for i in range(n + 1):
        lo, hi = boeden[i] if i < n else 0., boeden[i-1] - BD if i else d['h']; da = innen & (ein[..., 1] > lo) & (ein[..., 1] < hi)
        if i < n: kante = innen & (ein[..., 1] <= lo) & (ein[..., 1] >= lo - BD); teil[kante] = 10*i + 5; s[kante] = ein[..., 0][kante] / d['b']; q[kante] = (lo - ein[..., 1][kante]) / BD
        if d['faecher'][i] != eigen: continue
        w = np.stack([(np.where(r[..., a] > 0, g1, g0) - C[a]) / np.where(np.abs(r[..., a]) < 1e-6, 1e-6, r[..., a]) for a, g0, g1 in ((0, 0, d['b']), (1, lo, hi), (2, -d['t'], -d['t']))], -1); w[w <= 0] = 1e9
        a = w.argmin(-1); P = C + r * w.min(-1)[..., None]
        for art, wo, ks, kq in ((0, (a == 1) & (r[..., 1] < 0), (0, d['b']), (2, -d['t'])), (1, (a == 1) & (r[..., 1] > 0), (0, d['b']), (2, -d['t'])), (2, a == 2, (0, d['b']), (1, d['h'])), (3, (a == 0) & (r[..., 0] < 0), (2, -d['t']), (1, d['h'])), (4, (a == 0) & (r[..., 0] > 0), (2, -d['t']), (1, d['h']))):
            wo = wo & da; teil[wo] = 10*i + art; s[wo] = P[..., ks[0]][wo] / ks[1]; q[wo] = P[..., kq[0]][wo] / kq[1]
    frei = np.ones((H, W), np.uint8)
    for x0, y0, x1, y1 in teile: cv2.rectangle(frei, (int(x0*W) - 3, int(y0*H) - 3), (int(x1*W) + 3, int(y1*H) + 5), 0, -1)
    for m in masken: frei[m > 0] = 0
    lab = cv2.cvtColor(foto.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); aus = lab.copy(); sicher = np.zeros((H, W), np.float32); ton = {}
    fl = [f for f in np.unique(teil) if f >= 0]
    fl.sort(key=lambda f: -((teil == f) & (frei > 0)).sum())
    for f in fl:
        m = teil == f; k = m & (frei > 0); art = f % 10; X = lambda w: np.stack([np.ones(w.sum()), s[w] - .5, q[w] - .5, (s[w] - .5)**2, (q[w] - .5)**2, (s[w] - .5) * (q[w] - .5)], 1)
        vor = np.mean(ton[art], 0) if art in ton else np.array([78., 0, 3]); nk = k.sum(); A = X(m)
        hell = np.percentile(lab[k][:, 0], 70) if nk > 60 else 0
        if hell > 44:
            B, Y = X(k), lab[k]; gut = (Y[:, 0] > hell - 16) & (np.hypot(Y[:, 1], Y[:, 2] - 3) < 14); anteil = gut.sum() / m.sum(); w = np.where(gut, 1., .02); start = np.median(Y[gut], 0) if gut.sum() > 40 else vor
            mi = klemm((anteil - .02) / .12, 0, 1); start = mi * start + (1 - mi) * vor; vorw = w
            lam = np.diag([nk * .02, nk * .02, nk * .02, nk * .06, nk * .06, nk * .06]) + np.eye(6) * 30; ziel = np.zeros((6, 3)); ziel[0] = start
            for _ in range(6):
                k6 = np.linalg.solve((B * w[:, None]).T @ B + lam, (B * w[:, None]).T @ Y + lam @ ziel); e = np.linalg.norm(Y - B @ k6, axis=1); g = max(2.5, np.median(e) * 2); w = vorw / (1 + (e / g)**4)
            aus[m] = A @ k6; sicher[k] = np.where(w > .35, w, 0); ton.setdefault(art, []).append(start)
        else: aus[m] = vor * [.72, 1, 1] if nk > 60 else vor
    # langsam veränderliche Abweichungen aus der Umgebung übernehmen
    diff = lab - aus; diff[~innen] = 0; sicher[~innen] = 0; rest = np.zeros_like(aus)
    for sig in (6, 22): g = cv2.GaussianBlur(sicher, (0, 0), sig); z = cv2.GaussianBlur((diff - rest) * sicher[..., None], (0, 0), sig); rest += z / (g + .06)[..., None]
    aus = aus + np.clip(rest, -14, 14) * innen[..., None]; rgb = np.clip(cv2.cvtColor(aus.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255
    return rgb, innen

# ------------------------------------------------------------------ Umrisse
def umriss(foto, abst, R, form):
    """Vordergrund im Rechteck R (Bildpunkte) des Fotos; abst = Abstand zum leeren Regal"""
    H, W = foto.shape[:2]; x0, y0, x1, y1 = R; rand = max(6, int(.14 * max(x1 - x0, y1 - y0))); X0, Y0, X1, Y1 = max(0, x0 - rand), max(0, y0 - rand), min(W, x1 + rand), min(H, y1 + rand)
    aus = foto[Y0:Y1, X0:X1]; f = min(1., 340 / max(aus.shape[:2])); g = cv2.resize(aus, None, fx=f, fy=f, interpolation=cv2.INTER_AREA) if f < 1 else aus
    a = cv2.resize(abst[Y0:Y1, X0:X1], (g.shape[1], g.shape[0]), interpolation=cv2.INTER_AREA); m = np.full(g.shape[:2], cv2.GC_BGD, np.uint8); r = [int(round(v * f)) for v in (x0 - X0, y0 - Y0, x1 - X0, y1 - Y0)]
    kern = a[r[1]:r[3], r[0]:r[2]]; m[r[1]:r[3], r[0]:r[2]] = np.where(kern > 9, cv2.GC_PR_FGD, cv2.GC_PR_BGD); m[r[1]:r[3], r[0]:r[2]][kern > 34] = cv2.GC_FGD
    if (kern > 9).mean() > .03 and (m[r[1]:r[3], r[0]:r[2]] != cv2.GC_FGD).any():
        try: cv2.grabCut(cv2.cvtColor(g, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
        except cv2.error: pass
    v = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8); v[a < 3.5] = 0
    fein = np.zeros_like(v); fein[r[1]:r[3], r[0]:r[2]] = kern > max(7., np.percentile(kern, 50) * 1.2 if form == 'f' else 7.)
    if form == 'f' and v.mean() < .35: v |= fein
    elif v[r[1]:r[3], r[0]:r[2]].mean() < .22:
        m2 = np.full(g.shape[:2], cv2.GC_BGD, np.uint8)
        try: cv2.grabCut(cv2.cvtColor(g, cv2.COLOR_RGB2BGR), m2, (r[0], r[1], max(3, r[2] - r[0]), max(3, r[3] - r[1])), np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_RECT); v |= ((m2 == 3) | (m2 == 1)).astype(np.uint8)
        except cv2.error: pass
        v |= fein
    n, lab, st, _ = cv2.connectedComponentsWithStats(v, connectivity=8)
    if n > 1: v = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= max(12, .02 * st[1:, 4].max())]).astype(np.uint8)
    voll = np.zeros((H, W), np.uint8); voll[Y0:Y1, X0:X1] = (cv2.resize(v.astype(np.float32), (X1 - X0, Y1 - Y0), interpolation=cv2.INTER_LINEAR) > .5); return voll

def vonhand(angabe, W, H, f):
    """Umriss aus Vielecken und Strichen (lehrmittel_liste.py, U); f: Bildpunkte je Originalpunkt"""
    ox, oy, formen = angabe; M = np.zeros((H, W), np.uint8); q = lambda l: np.round((np.array(l, float) + [ox, oy]) * f * 16).astype(np.int32)
    for form in formen:
        if isinstance(form, tuple): cv2.polylines(M, [q(form[1])], False, 1, max(1, round(form[0] * f)), cv2.LINE_8, 4)
        else: cv2.fillPoly(M, [q(form)], 1, cv2.LINE_8, 4)
    return M

def ecken(cx, B, y0, h, z, t, g):
    c, s = np.cos(g), np.sin(g); return np.array([[cx + x*c - w*s, y0 + y, z - x*s - w*c] for y in (0, h) for x, w in ((-B/2, 0), (B/2, 0), (B/2, t), (-B/2, t))])
def quader(K, R, M, W, H, lo, hi, d, z0, steht, verdeckt):
    """Quader suchen, dessen Bild das Rechteck R und den Umriss M am besten trifft"""
    x0, y0, x1, y1 = R; f = 90 / max(x1 - x0, y1 - y0); b, h = max(4, int((x1 - x0) * f)), max(4, int((y1 - y0) * f)); klein = cv2.resize(M[y0:y1, x0:x1], (b, h), interpolation=cv2.INTER_AREA) > .5; ziel = np.array([x0 / W, x1 / W, y0 / H, y1 / H])
    def kasten(p, t, g): uv = K.uv(ecken(*p, t, g)); return uv, np.array([uv[:, 0].min(), uv[:, 0].max(), uv[:, 1].min(), uv[:, 1].max()])
    P, _ = K.auf(np.array([[ziel[0], ziel[3]], [ziel[1], ziel[3]], [(ziel[0] + ziel[1]) / 2, ziel[2]]]), 2, z0); start = [(P[0, 0] + P[1, 0]) / 2, max(.02, P[1, 0] - P[0, 0]), max(lo, P[0:2, 1].mean()) if not steht and not verdeckt else lo, max(.015, P[2, 1] - max(lo, P[0:2, 1].mean())), z0]; bestes = None
    for t in (.04, .08, .13, .19, .26, .34, .42):
        if t > d['t'] + z0 + .06: break
        for g in (0, -.12, .12, -.3, .3, -.5, .5):
            p = np.array(start); frei = [0, 1, 3] + ([] if verdeckt else [4] if steht else [2])
            for _ in range(5):
                _, k = kasten(p, t, g); e = (ziel - k)[:4 if not verdeckt else 3]; J = np.zeros((len(e), len(frei)))
                for j, v in enumerate(frei): q = p.copy(); q[v] += 1e-3; J[:, j] = (kasten(q, t, g)[1] - k)[:len(e)] / 1e-3
                p[frei] += np.clip(np.linalg.lstsq(J, e, rcond=1e-3)[0], -.1, .1); p[1] = klemm(p[1], .012, d['b']); p[3] = klemm(p[3], .008, hi - lo + .02); p[4] = klemm(p[4], -d['t'] + .03, .01); p[2] = klemm(p[2], lo, hi)
            uv, k = kasten(p, t, g); pt = ((uv * [W, H] - [x0, y0]) * f).astype(np.float32); hu = cv2.convexHull(pt).astype(np.int32); q = np.zeros((h, b), np.uint8); cv2.fillConvexPoly(q, hu, 1); q = q > 0
            iou = (q & klein).sum() / max(1, (q | klein).sum()); wert = iou - .06 * abs(np.log(t / klemm(p[1] * .8, .05, .32))) - .2 * abs(g) - np.abs(k - ziel)[:3].sum() * 5 - .5 * max(0, t - d['t'] - p[4] - .02)
            if bestes is None or wert > bestes[0]: bestes = (wert, iou, p, t, g, uv)
    return bestes

# ------------------------------------------------------------------ Ein Foto
def bearbeite(job):
    name, d, nr = job; F = d['fotos'][nr]; bild = F['bild']; K = Kamera(F); C = K.C
    orig = np.asarray(ImageOps.exif_transpose(Image.open(os.path.join(QUELLE, d['raum'], f'IMG_20261222_{bild}.jpg'))).convert('RGB')); foto = np.asarray(Image.open(os.path.join(ZIEL, f'assets/schrank/{bild}.webp')).convert('RGB')); H, W = foto.shape[:2]
    liste = []
    for z in L[bild].strip().splitlines():
        t = z.split(None, 5); x0, y0, x1, y1 = [float(v) / 100 for v in t[:4]]; ein, _ = K.auf(np.array([[(x0 + x1) / 2, y0 + (y1 - y0) * a] for a in (.35, .55, .75)]), 2, 0.); fach = []
        for y in ein[:, 1]: fach.append(next((i for i in range(len(d['boeden'])) if y > d['boeden'][i]), len(d['boeden'])))
        i = int(np.median(fach))
        if d['faecher'][i] != nr: print(f'  {name} {bild}: „{t[5]}“ liegt in Fach {i}, das ein anderes Foto zeigt'); continue
        liste.append(dict(n=t[5], f=t[4], R=(x0, y0, x1, y1), fach=i))
    hand = U.get(bild, {}); fo = W / orig.shape[1]; orig2 = orig; rein = foto; davor = [n for n in hand if n in DAVOR]
    if davor: # was vor anderen Teilen liegt, aus dem Foto herausrechnen: jeden Gegenstand nur aus seinen eigenen Farben ergänzen
        gross = {n: vonhand(hand[n], orig.shape[1], orig.shape[0], 1.) for n in hand}; D = cv2.dilate(np.maximum.reduce([gross[n] for n in davor]), np.ones((13, 13), np.uint8)); orig2 = orig.copy(); zu = np.maximum.reduce(list(gross.values()))
        def ergaenze(M, fremd, radius):
            ys, xs = np.where(M & D); r = 60
            if not len(ys): return
            a, b, c, e = max(0, ys.min() - r), ys.max() + r, max(0, xs.min() - r), xs.max() + r; m = ((D | fremd)[a:b, c:e] > 0).astype(np.uint8); neu = cv2.inpaint(orig[a:b, c:e].copy(), m, radius, cv2.INPAINT_TELEA); wo = (M & D)[a:b, c:e] > 0
            if radius < 9: # Farbstich begrenzen: nur Töne, die der Gegenstand auch sonst hat
                la, da = (cv2.cvtColor(v, cv2.COLOR_RGB2LAB) for v in (neu, orig[a:b, c:e])); echt = da[m == 0]
                for k in (1, 2): u, o = np.percentile(echt[:, k], (25, 70)); la[..., k] = np.clip(la[..., k], u, o)
                neu = cv2.cvtColor(la, cv2.COLOR_LAB2RGB)
            orig2[a:b, c:e][wo] = neu[wo]
        ergaenze(np.ones_like(D), cv2.dilate(zu, np.ones((9, 9), np.uint8)), 9)
        for n in hand:
            if n not in davor: andere = [gross[q] for q in hand if q != n and q not in davor]; ergaenze(gross[n], cv2.erode(1 - gross[n], np.ones((3, 3), np.uint8)) | np.maximum.reduce(andere), 5)
        rein = foto.copy(); wo = cv2.resize(D, (W, H), interpolation=cv2.INTER_AREA) > 0; rein[wo] = cv2.resize(orig2, (W, H), interpolation=cv2.INTER_AREA)[wo]
    klein = cv2.resize(rein, (W // 2, H // 2), interpolation=cv2.INTER_AREA); platte, _ = leer(klein, K, d, [p['R'] for p in liste if p['n'] not in hand], nr, [cv2.dilate(vonhand(hand[n], W // 2, H // 2, fo / 2), np.ones((5, 5), np.uint8)) for n in hand if n not in davor])
    Image.fromarray(platte.astype(np.uint8)).save(os.path.join(ZIEL, f'assets/teile/{bild}_leer.webp'), quality=72, method=5)
    grund = cv2.resize(platte, (W, H), interpolation=cv2.INTER_LINEAR); la, lb = (cv2.cvtColor(v.astype(np.float32) / 255, cv2.COLOR_RGB2LAB) for v in (foto, grund)); dl = la[..., 0] - lb[..., 0]; dc = np.hypot(la[..., 1] - lb[..., 1], la[..., 2] - lb[..., 2])
    abst = np.hypot(1.3 * dc, np.where(dl < 0, np.maximum(-dl - 7, 0) * .85, dl)).astype(np.float32); abst = cv2.GaussianBlur(abst, (0, 0), 1.2)
    # vorn oder hinten? Steht die Kamera über dem Boden, ist weiter unten im Bild auch weiter vorn
    for p in liste:
        i = p['fach']; p['lo'] = d['boeden'][i] if i < len(d['boeden']) else 0.; p['hi'] = d['boeden'][i-1] - BD if i else d['h']; p['px'] = [int(round(v * g)) for v, g in zip(p['R'], (W, H, W, H))]; x0, y0, x1, y1 = p['px']; p['fl'] = (x1 - x0) * (y1 - y0); p['ueber'] = C[1] > p['lo'] + .05
        p['tiefe'] = p['R'][3] * 1000 if p['ueber'] else -p['fl'] / (W * H) * 1000
    liste.sort(key=lambda p: (p['fach'], p['tiefe']))
    ueberl = lambda a, b: max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
    umriss_roh = {}
    for p in liste:
        x0, y0, x1, y1 = p['px']; p['M'] = vonhand(hand[p['n']], W, H, fo) if p['n'] in hand else umriss(foto, abst, p['px'], p['f']); p['schwach'] = p['n'] in hand; umriss_roh[id(p)] = p['M'].copy(); u = p['R']; mitte = (u[0] + u[2]) / 2
        # Tiefe im Schrank: Wo trifft der Blick auf die Unterkante den Regalboden?
        P, t = K.auf(np.array([[mitte, u[3]], [mitte, u[1]]]), 1, p['lo']); p['steht'] = p['ueber'] and t[0] > 0 and -d['t'] + .01 < P[0, 2] < .06; p['z'] = klemm(P[0, 2], -d['t'] + .06, 0) if p['ueber'] and t[0] > 0 else -.08
        unter = [q for q in liste if q is not p and q['fach'] == p['fach'] and q['px'][1] < y1 - 2 and q['px'][3] > y1 + .3 * (q['px'][3] - q['px'][1]) and min(q['px'][2], x1) - max(q['px'][0], x0) > .5 * (x1 - x0)]
        p['unter'] = unter[0] if unter else None
        p['liegt'] = p['f'] == 'f' and p['steht'] and t[1] > 0 and P[1, 2] > -d['t'] + .03
    for p in reversed(liste):
        if p['unter'] is not None and p['f'] == 'k' and p['unter']['f'] == 'k': p['steht'] = False; p['z'] = p['unter'].get('zv', p['unter']['z'])
        x0, y0, x1, y1 = p['px']; M = p['M']; voll = M[y0:y1, x0:x1].mean()
        if p['n'] in hand: continue
        if p['f'] == 'k':
            q = quader(K, p['px'], M, W, H, p['lo'], p['hi'], d, p['z'], p['steht'], not p['ueber']); p['q'] = q; p['zv'] = q[2][4]; hu = np.zeros((H, W), np.uint8); pt = cv2.convexHull((q[5] * [W, H]).astype(np.float32)).astype(np.int32); cv2.fillConvexPoly(hu, pt, 1); hu[:max(0, y0 - 2)] = 0; hu[y1 + 3:] = 0; hu[:, :max(0, x0 - 3)] = 0; hu[:, x1 + 3:] = 0
            p['huelle'] = hu; dehn = cv2.dilate(hu, np.ones((3, 3), np.uint8), iterations=max(1, (x1 - x0) // 14)); oben = M.copy(); oben[(y0 + y1) // 2:] = 0; p['M'] = np.maximum(hu, np.maximum(M * dehn, oben)) if voll > .1 else hu
        elif p['f'] == 'r' and re.search('glas|zylinder|Glasflasche', p['n']) and voll < .7: e = np.zeros((H, W), np.uint8); cv2.rectangle(e, (x0, y0), (x1, y1), 1, -1); p['M'] = e
        elif voll < (.02 if p['f'] == 'f' else .12) or p['n'].startswith('Drehteller,'): e = np.zeros((H, W), np.uint8); cv2.ellipse(e, ((x0 + x1) // 2, (y0 + y1) // 2), ((x1 - x0) // 2, (y1 - y0) // 2), 0, 0, 360, 1, -1); p['M'] = e; p['schwach'] = True
        elif p['f'] == 'r': k = max(3, (x1 - x0) // 10) | 1; m = cv2.morphologyEx(M, cv2.MORPH_CLOSE, np.ones((k, k), np.uint8)); c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); m = np.zeros_like(M); cv2.drawContours(m, [max(c, key=cv2.contourArea)], -1, 1, -1); p['M'] = m
    def verbinde(M): # lose Stücke (dünne Stangen gehen im hellen Schrank unter) auf dem kürzesten Weg verbinden
        n, lab, st, _ = cv2.connectedComponentsWithStats(M, connectivity=8)
        if n < 3: return M
        M = M.copy(); gr = max(np.ptp(np.where(M)[0]), np.ptp(np.where(M)[1])); fern = sorted(range(1, n), key=lambda j: -st[j, 4])[:9]; dabei = [fern[0]]; rest = fern[1:]; pkt = {j: np.concatenate(cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0])[:, 0][::2].astype(np.float32) for j in fern}
        while rest:
            best = None
            for a in dabei:
                for b in rest:
                    D = ((pkt[a][:, None] - pkt[b][None])**2).sum(-1); k = D.argmin(); v = D.flat[k]
                    if best is None or v < best[0]: best = (v, b, pkt[a][k // D.shape[1]], pkt[b][k % D.shape[1]])
            v, b, u, w = best; rest.remove(b); dabei.append(b)
            if v**.5 < .45 * gr: cv2.line(M, tuple(int(c) for c in u), tuple(int(c) for c in w), 1, max(3, round(gr * .014)))
        return M
    for p in liste:
        if p['f'] == 'f' and not p.get('schwach'): p['M'] = verbinde(p['M'])
    raus = []
    for i, p in enumerate(liste):
        vorn = np.zeros((H, W), np.uint8)
        for q in liste[i+1:]:
            if ueberl(p['px'], q['px']) and not (q['n'] in hand and q['n'] in DAVOR): vorn |= q['M']
        V = p['M'] & (1 - vorn); 
        if V.sum() < 40: print(f'  {name} {bild}: „{p["n"]}“ nicht zu erkennen'); continue
        F_ = V.copy()
        if p['f'] == 'k': F_ |= p['huelle'] & vorn
        else: hu = np.zeros((H, W), np.uint8); c, _ = cv2.findContours(V, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.fillConvexPoly(hu, cv2.convexHull(np.concatenate(c)), 1); F_ |= hu & vorn & p['M']
        offen = False
        if p['f'] == 'k' and OFFEN.search(p['n']) and not GESCHLOSSEN.search(p['n']): # Durchblick über dem Kastenrand (Rückwand, Regal) gehört nicht zum Kasten
            x0, y0, x1, y1 = p['px']; frei = ((umriss_roh[id(p)] == 0) & (abst < 11) & (V > 0)).astype(np.uint8); k = max(3, (x1 - x0) // 28) | 1; frei = cv2.morphologyEx(frei, cv2.MORPH_OPEN, np.ones((k, k), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(frei); rand = cv2.dilate(1 - p['huelle'], np.ones((5, 5), np.uint8)) * (p['huelle'] > 0); rand[y0 + int(.55 * (y1 - y0)):] = 0; weg = [j for j in range(1, n) if st[j, 4] > .012 * p['huelle'].sum() and rand[lab == j].any()]
            if weg:
                loch = np.isin(lab, weg); 
                rest = abst[(V > 0) & ~loch]
                if .04 < loch.sum() / max(1, p['huelle'].sum()) < .5 and rest.size and np.median(rest) > 22: F_[loch] = 0; offen = True
        ys, xs = np.where(F_); r = 3; X0, X1, Y0, Y1 = max(0, xs.min() - r), min(W, xs.max() + r + 1), max(0, ys.min() - r), min(H, ys.max() + r + 1); e = dict(n=p['n'], f=p['f'], i=p['fach'], bild=orig if p['n'] in DAVOR else orig2, V=V[Y0:Y1, X0:X1], F=F_[Y0:Y1, X0:X1], r=[X0, Y0, X1 - X0, Y1 - Y0])
        if p['f'] == 'k': _, iou, q, t, g, _ = p['q']; e['g'] = [round(float(v), 3) for v in (*q, t, g)]; e['iou'] = iou; e['o'] = offen
        elif p['f'] == 'r':
            z = klemm(p['z'] - .02, -d['t'] + .06, -.03); zeilen = []; Q = F_
            for y in range(Y0, Y1):
                xx = np.where(Q[y])[0]
                if len(xx) > 1: zeilen.append((y, xx[0], xx[-1] + 1))
            z4 = np.array(zeilen, float); breit = np.percentile(z4[:, 2] - z4[:, 1], 90); mx = ((z4[:, 1] + z4[:, 2]) / 2 * (z4[:, 2] - z4[:, 1])).sum() / (z4[:, 2] - z4[:, 1]).sum()
            r0 = breit / 2 * abs(K.auf(np.array([[mx / W, z4[-1, 0] / H]]), 2, z)[1][0]) * W**0; P, _ = K.auf(np.array([[mx / W, y / H] for y, _, _ in zeilen]), 2, z); A, _ = K.auf(np.array([[a / W, y / H] for y, a, _ in zeilen]), 2, z); B, _ = K.auf(np.array([[b / W, y / H] for y, _, b in zeilen]), 2, z); rad = (B[:, 0] - A[:, 0]) / 2; hoch = P[:, 1]
            if p['steht']: r1 = np.percentile(rad, 80); z2 = klemm(z - r1 * .9, -d['t'] + r1 * .8, -.02); k = (C[2] - z2) / (C[2] - z); rad *= k; hoch = C[1] + (hoch - C[1]) * k; P[:, 0] = C[0] + (P[:, 0] - C[0]) * k; z = z2
            if KUGEL.search(p['n']): dh = C[2] - z; eo, eu = (np.arctan2((v - C[1]) / K.s, dh) for v in (hoch.max(), hoch.min())); mitte = (eo + eu) / 2; R = (np.percentile(rad, 96) + dh / np.cos(mitte) * np.sin((eo - eu) / 2)) / 2; m = C[1] + dh * np.tan(mitte) * K.s; w = np.linspace(-np.pi/2, np.pi/2, 15); pr = np.stack([R * np.cos(w), m + R * K.s * np.sin(w)], 1)
            else:
                nei = abs(C[1] - hoch.mean()) / np.hypot(C[1] - hoch.mean(), C[2] - z); hu, ho = hoch.min(), hoch.max(); ru = np.percentile(rad[hoch < hu + .2 * (ho - hu)], 90); ro = np.percentile(rad[hoch > ho - .12 * (ho - hu)], 90)
                if p['steht']: hu += ru * nei * .9
                if C[1] > ho: ho -= ro * nei * .8
                if ho - hu < .012: ho = hu + .012
                ys_ = np.linspace(hu, ho, 18); pr = np.stack([np.array([np.median(rad[np.abs(hoch - y) <= (ho - hu) / 26 + .001]) if (np.abs(hoch - y) <= (ho - hu) / 26 + .001).any() else np.interp(y, hoch[::-1], rad[::-1]) for y in ys_]), ys_], 1); pr[0, 0] = max(pr[0, 0], ru * .97)
            e['g'] = [round(float(np.median(P[:, 0])), 3), round(z, 3)] + [round(float(v), 3) for v in pr.ravel()]
        else: e['g'] = [1, round(p['lo'], 3)] if p['liegt'] else [0, round(klemm(p['z'] - .03, -d['t'] + .05, -.03), 3)]
        raus.append(e)
    # ---- Teile auf einen Bogen packen
    fx = orig.shape[1] / W; skal = 1.
    while True:
        lage, x, y, zh, ok = {}, 0, 0, 0, True
        for i in sorted(range(len(raus)), key=lambda i: -raus[i]['r'][3]):
            w, h = raus[i]['r'][2:]; s = min(fx, 512 / max(w, h)) * skal; b, t = max(8, round(w * s)), max(8, round(h * s))
            if x + b > 2048: x, y, zh = 0, y + zh + 2, 0
            lage[i] = (x, y, b, t); x += b + 2; zh = max(zh, t)
        hoch = y + zh
        if hoch <= 2046: break
        skal *= .93
    breit = max(a + b for a, _, b, _ in lage.values()); breit += breit % 2; hoch += hoch % 2; bogen = np.zeros((hoch * 2, breit, 3), np.uint8); erg = []
    for i, e in enumerate(raus):
        a, b, w, h = lage[i]; X, Y, bw, bh = e['r']; aus = cv2.resize(e['bild'][round(Y*fx):round((Y+bh)*fx), round(X*fx):round((X+bw)*fx)], (w, h), interpolation=cv2.INTER_AREA)
        V = cv2.resize(cv2.erode(e['V'] & e['F'], np.ones((3, 3), np.uint8)) if min(bw, bh) > 24 else e['V'], (w, h), interpolation=cv2.INTER_LINEAR if w > bw else cv2.INTER_NEAREST)
        voll = fuelle(aus, (V > 0).astype(np.float32)); far = np.where((V > 0)[..., None], aus, np.clip(voll, 0, 255)); m = cv2.GaussianBlur(cv2.resize(e['F'].astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR), (0, 0), max(.8, .45 * w / bw)); m = np.clip((m - .5) * 2.2 + .5, 0, 1)
        bogen[b:b+h, a:a+w] = far; bogen[hoch+b:hoch+b+h, a:a+w] = (m * 255).astype(np.uint8)[..., None]
        erg.append(dict(n=e['n'], f=e['f'], i=e['i'], r=[round(X/W, 5), round(Y/H, 5), round(bw/W, 5), round(bh/H, 5)], a=[a, b, w, h], g=e['g'], **({'o': 1} if e.get('o') else {})))
    Image.fromarray(bogen).save(os.path.join(ZIEL, f'assets/teile/{bild}.webp'), quality=76, method=5)
    if PRUEF:
        A = foto.astype(np.float32); Z = grund.copy(); rng = np.random.default_rng(3); T = foto.astype(np.float32) * .35 + 60
        for e in raus: X, Y, b, h = e['r']; c = rng.integers(60, 255, 3); m = (e['V'] & e['F'])[..., None]; T[Y:Y+h, X:X+b] = np.where(m > 0, A[Y:Y+h, X:X+b] * .75 + c * .25, T[Y:Y+h, X:X+b]); k, _ = cv2.findContours(e['V'] & e['F'], cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); T2 = T[Y:Y+h, X:X+b].copy(); cv2.drawContours(T2, k, -1, [float(v) for v in c], 2); T[Y:Y+h, X:X+b] = T2
        for e in raus:
            if e['f'] == 'k': uv = (K.uv(ecken(*e['g'])) * [W, H]).astype(int); [cv2.line(T, tuple(map(int, uv[a])), tuple(map(int, uv[b])), (255, 40, 40), 2) for a, b in ((0,1),(1,2),(2,3),(3,0),(4,5),(5,6),(6,7),(7,4),(0,4),(1,5),(2,6),(3,7))]
        Image.fromarray(np.clip(np.concatenate([T, Z], 1), 0, 255).astype(np.uint8)).resize((W, H // 2)).save(os.path.join(PRUEF, f'{bild}.jpg'), quality=88)
    return name, nr, dict(m=[breit, hoch], teile=erg)

if __name__ == '__main__':
    daten = json.load(open(os.path.join(ZIEL, 'daten/schraenke.json'))); os.makedirs(os.path.join(ZIEL, 'assets/teile'), exist_ok=True); pfad = os.path.join(ZIEL, 'daten/lehrmittel.json')
    jobs = [(n, d, i) for n, d in daten.items() for i, f in enumerate(d['fotos']) if f['bild'] in L and i in d['faecher'] and (not NUR or f['bild'] in NUR)]; aus = json.load(open(pfad)) if NUR and os.path.exists(pfad) else {}
    with Pool(16) as pool:
        for n, i, e in pool.imap_unordered(bearbeite, jobs, chunksize=1): aus.setdefault(n, {})[str(i)] = e
    aus = {n: aus[n] for n in daten if n in aus}; json.dump(aus, open(pfad, 'w'), ensure_ascii=False, separators=(',', ':')); print(sum(len(e['teile']) for s in aus.values() for e in s.values()), 'Teile in', len(aus), 'Schränken')
