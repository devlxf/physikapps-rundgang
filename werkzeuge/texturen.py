"""Schneidet Plakate, Oberflächen und den Fensterausblick aus den Raumfotos und
entzerrt sie. Aufruf: python3 texturen.py <Ordner mit den Originalfotos> [Namen …]
Ohne Namen werden alle Bilder neu erzeugt."""
import os, sys, cv2, numpy as np
cv2.setNumThreads(1)
from multiprocessing import Pool
from PIL import Image, ImageOps
Q = sys.argv[1]; Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'bilder')
def lade(p):
    r, n = p.split('/')
    return np.array(ImageOps.exif_transpose(Image.open(f'{Q}/{r}/IMG_20261222_{n}.jpg')).convert('RGB'))
def sichere(a, name, q=82): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{Z}/{name}.webp', quality=q, method=5)
P = '%'
# Name: Foto, Ecken (links oben, rechts oben, rechts unten, links unten), Größe, Einheit
A = {}
def a4(name, foto, q, einheit='px', gr=(256, 362)): A[name] = (foto, q, gr, einheit)
def recht(x0, y0, x1, y1, h): return [(x0, y0), (x1, y1), (x1-1, y1+h), (x0-1, y0+h)]
for i, (x0, y0, x1, y1, h) in {8:(1401,1600,1485,1603,95),9:(1563,1603,1642,1607,93),10:(1717,1607,1791,1610,87)}.items():
    a4(f'orb_{i}', 'A316/115935', recht(x0, y0, x1, y1, h), gr=(256, 300))
A['entdecke'] = ('Flur/123008', [(56.1,37.0),(67.7,36.4),(68.2,59.4),(56.6,60.2)], (724, 1024), P)
A['spass'] = ('Flur/123003', [(32.5,33.8),(38.9,33.8),(38.9,45.4),(32.6,45.4)], (362, 512), P)
A['sport'] = ('Flur/123003', [(46,34.1),(52.1,34.2),(52.1,45.6),(46,45.5)], (362, 512), P)
A['fluchtplan'] = ('Flur/123003', [(60,34.7),(65.9,34.7),(65.9,40.3),(60,40.2)], (420, 300), P)
A['nische'] = ('Flur/123003', [(60.2,44.4),(65.0,44.4),(64.8,61.7),(60.2,61.7)], (256, 700), P)
A['feuer'] = ('Flur/123003', [(62.0,23.1),(64.05,23.1),(64.05,26.0),(62.0,26.0)], (128, 128), P)
A['messsysteme'] = ('A313/122009', [(1201,1543),(1819,1510),(1799,1940),(1206,1944)], (900, 620), 'px')
A['bild314'] = ('A314/121438', [(2398,1398),(2640,1396),(2640,1567),(2397,1564)], (700, 480), 'px')
A['kaenguru'] = ('Flur/123014', [(3712,985),(4085,930),(4066,1590),(3680,1553)], (560, 800), 'px')
A['halter'] = ('A316/115956', [(59.8,42.9),(64.2,43),(64.2,51.8),(60,52.1)], (400, 640), P)
A['holz'] = ('Flur/123008', [(5,7.2),(26,7.2),(26.6,32.6),(5.6,33.2)], (900, 760), P)
A['tuer_314_4L'] = ('A314/121724', [(4.6,25.6),(30.2,29.8),(36.3,75),(18.8,86.4)], (430, 1410), P)
A['tuer_314_2R'] = ('A314/121639', [(75.2,22.6),(116,3),(89.3,99),(67.8,78.6)], (430, 1410), P)
A['tuer_314_5L'] = ('A314/121752', [(2,8.4),(30.2,23.6),(35.1,76),(20.8,94.5)], (430, 1410), P)

def aus(e):
    name, (foto, q, gr, einheit) = e
    im = lade(foto); q = np.float32(q)
    if einheit == P: q = q * np.float32([im.shape[1], im.shape[0]]) / 100
    n = 3; W, H = gr[0]*n, gr[1]*n          # überabgetastet entzerren, dann mitteln
    M = cv2.getPerspectiveTransform(q, np.float32([(0,0),(W,0),(W,H),(0,H)]))
    a = cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.resize(a, gr, interpolation=cv2.INTER_AREA).astype('float32')
    if name.startswith('orb'):     # Papier auf Weiß ziehen, leicht schärfen
        w = np.percentile(a.reshape(-1, 3), 92, axis=0); a = a * (235 / np.maximum(w, 60))
        a = a + .6 * (a - cv2.GaussianBlur(a, (0, 0), 2))
    if name.startswith('tuer_'):
        a *= 225 / np.percentile(a.reshape(-1, 3), 80, axis=0)
    if name == 'holz':                      # Helligkeitsverlauf der Aufnahme herausrechnen
        a = a / cv2.GaussianBlur(a, (0, 0), a.shape[1] / 4) * np.float32([226, 188, 134])
    if name in ('spass', 'sport', 'fluchtplan', 'nische', 'feuer'): a = np.clip(a * 1.5, 0, 255)
    sichere(a, name); return name

def entzerre(im, q, W, H):
    return cv2.warpPerspective(im, cv2.getPerspectiveTransform(np.float32(q), np.float32([(0,0),(W,0),(W,H),(0,H)])), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype('float32')

def weich(a, sigma, k=16):
    """starker Weichzeichner, auf 1/k verkleinert gerechnet"""
    h, w = a.shape[:2]; return cv2.resize(cv2.GaussianBlur(cv2.resize(a, (w // k, h // k), interpolation=cv2.INTER_AREA), (0, 0), sigma / k), (w, h), interpolation=cv2.INTER_CUBIC)

def beton(_=0):
    """3,6 m breites Stück Sichtbeton, Plakate herausgerechnet, waagrecht nahtlos"""
    im = lade('Flur/123003')
    for x0, x1, y0, y1, dy in [(1306, 1624, 1004, 1428, 440), (1858, 2166, 1018, 1428, 440)]:
        # Die Schalbretter laufen senkrecht: das Stück darunter passt genau in die Lücke
        st = im[y0+dy:y1+dy, x0:x1].copy(); im = cv2.seamlessClone(st, im, np.full(st.shape[:2], 255, 'uint8'), ((x0 + x1) // 2, (y0 + y1) // 2), cv2.NORMAL_CLONE)
    n = 1.12; W, H = int(2048 * n), 1740; a = entzerre(im, [(140,285),(2330,362),(2330,2172),(140,2202)], W, H)
    u = W - 2048; w = np.linspace(0, 1, u)[None, :, None]; a[:, :u] = a[:, :u] * w + a[:, 2048:] * (1 - w); a = a[:, :2048]
    a = a / weich(np.concatenate([a, a, a], 1), 190)[:, 2048:4096]        # Helligkeitsverlauf heraus
    grau = a.mean(2, keepdims=True); a = grau + (a - grau) * .45
    sichere(((a - 1) * .58 + 1) * np.float32([170, 171, 166]), 'beton', 78)

def kabelwand(_=0):
    """Wand unter der Tafel in A313 (2,8 m × 1,65 m); die weiße Wand wird durchsichtig"""
    B, H = 1680, 990; a = entzerre(lade('A313/121959'), [(32,1785),(1995,1760),(2022,2707),(305,4094)], B, H)
    # Helligkeit der leeren Wand als glatte Fläche dritten Grades, angepasst an helle, farblose Punkte
    k = cv2.resize(a, (B // 10, H // 10), interpolation=cv2.INTER_AREA); hk, bk = k.shape[:2]; y, x = np.mgrid[0:hk, 0:bk]
    basis = lambda x, y: np.stack([x**i * y**j for i in range(4) for j in range(4 - i)], -1)
    X = basis(x / bk, y / hk).reshape(-1, 10); K = k.reshape(-1, 3); m = (K.max(1) - K.min(1) < 34) & (K.mean(1) > 120)
    for _ in range(8): c = np.linalg.lstsq(X[m], K[m], rcond=None)[0]; r = K / np.maximum(X @ c, 1); m = (r.min(1) > .93) & (r.max(1) < 1.12)
    g = cv2.resize((X @ c).reshape(hk, bk, 3).astype('float32'), (B, H), interpolation=cv2.INTER_CUBIC); v = np.clip(a / np.maximum(g, 60), 0, 1.1)
    # Deckkraft wächst weich mit dem Abstand zur Wandfarbe; die Farbe wird so zurückgerechnet, dass
    # sie mit der durchscheinenden Wand zusammen wieder das Foto ergibt – auch Schatten bleiben erhalten
    d = np.clip((1 - v.min(2) - .035) * 2.4, 0, 1)
    d[:, :12] = d[:, -8:] = 0; d[int(H * .955):] = 0; d[int(H * .915):, int(B * .53):int(B * .72)] = 0; d[int(H * .84):] *= (v[int(H * .84):].max(2) - v[int(H * .84):].min(2) < .5) | (np.arange(B) > B * .7)
    f = np.clip(v * 232, 0, 255); d3 = d[..., None]; f = np.where(d3 > .02, np.clip((f - (1 - d3) * 232) / np.maximum(d3, .02), 0, 255), f)
    Image.fromarray(np.dstack([f, d * 255]).astype('uint8'), 'RGBA').save(f'{Z}/kabelwand.webp', quality=80, method=4)

def panorama(_):
    """Zylinderabwicklung zweier Fensterfotos, 4 Pixel je 0,1 Grad waagrecht"""
    f = .3807 * 4096; ppg = 14.0                 # Pixel je Grad
    hoch0, hoch1 = 34, -30                       # Grad über / unter Horizont
    teile = []
    # Foto, Horizont (y-Anteil), Rollwinkel, gültiger Bereich x%, untere Rahmenkante als Gerade, Glanzstelle
    for nr, hz, x0, x1, u0, u1, fleck in [('120029', .465, 31.2, 80.3, (31, 73.5), (80.5, 91.5), (64.5, 22, 68.8, 31.5)),
                                          ('120026', .445, 14.5, 73.6, (30, 97), (74.3, 72), (26.5, 15.5, 31.2, 25.5))]:
        im = lade('A316/' + nr); H, W = im.shape[:2]
        a = [int(v) for v in (fleck[0]*W/100, fleck[1]*H/100, fleck[2]*W/100, fleck[3]*H/100)]
        for i in range(a[1], a[3]):             # Lampenspiegelung im Fensterglas übermalen
            im[i, a[0]:a[2]] = np.linspace(im[i, a[0]-8:a[0]].mean(0), im[i, a[2]:a[2]+8].mean(0), a[2]-a[0])
        w0, w1 = [np.degrees(np.arctan((x/100 - .5) * W / f)) for x in (x0, x1)]
        az = np.arange(w0, w1, 1/ppg); el = np.arange(hoch0, hoch1, -1/ppg)
        AZ, EL = np.meshgrid(np.radians(az), np.radians(el))
        X = np.tan(AZ); Y = -np.tan(EL) / np.cos(AZ); r2 = X*X + Y*Y; s = f * (1 + .02 * r2)
        px, py = X*s + W/2, Y*s + hz*H
        t = cv2.remap(im, px.astype('float32'), py.astype('float32'), cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE).astype('float32')
        unten = np.interp(px / W * 100, [u0[0], u1[0]], [u0[1], u1[1]]) / 100 * H
        gut = (py < unten - 20) & (py > 0)
        teile.append((az, t, gut))
    return teile

def stitch():
    (a0, t0, g0), (a1, t1, g1) = panorama(0)
    ppg = 14.0
    # Überlappung: Versatz per Bildvergleich im Streifen um den Horizont suchen (Vorgabe 66 Grad)
    z = slice(int(24*ppg), int(46*ppg)); best = None
    g = lambda t: cv2.GaussianBlur(cv2.cvtColor(t.astype('uint8'), cv2.COLOR_RGB2GRAY), (0, 0), 1.5).astype('float32')
    G0, G1 = g(t0), g(t1)
    for grad in np.arange(55, 78, .15):
        n = int(round((a0[-1] - (a1[0] + grad)) * ppg))
        if n < 40: continue
        for dy in range(-28, 29, 2):
            A_ = G0[z, -n:]; B_ = np.roll(G1, dy, 0)[z, :n]
            m = g0[z, -n:] & np.roll(g1, dy, 0)[z, :n]
            if m.sum() < 5000: continue
            u, v = A_[m] - A_[m].mean(), B_[m] - B_[m].mean(); c = (u @ v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-6)
            if best is None or c > best[0]: best = (c, grad, dy, n)
    c, grad, dy, n = best; print('Panorama: Übereinstimmung %.2f, Versatz %.1f Grad, dy %d' % (c, grad, dy))
    t1, g1 = np.roll(t1, dy, 0), np.roll(g1, dy, 0)
    if dy > 0: t1[:dy] = t1[dy:dy+3].mean((0, 1)); g1[:dy] = True
    b = min(n, int(5*ppg)); ab = (n - b) // 2       # kurze Überblendung in der Mitte der Überlappung
    him = lambda t: t[int(5*ppg):int(12*ppg), :].mean((0, 1)); t1 = t1 * (him(t0) / him(t1))
    links, rechts = t0.shape[1] - n + ab, ab
    W = links + b + (t1.shape[1] - rechts - b); H = t0.shape[0]
    o = np.zeros((H, W, 3), 'float32'); g = np.zeros((H, W), bool)
    o[:, :links] = t0[:, :links]; g[:, :links] = g0[:, :links]
    w = np.linspace(0, 1, b)[None, :, None]
    o[:, links:links+b] = t0[:, links:links+b] * (1-w) + t1[:, rechts:rechts+b] * w; g[:, links:links+b] = g0[:, links:links+b] & g1[:, rechts:rechts+b]
    o[:, links+b:] = t1[:, rechts+b:]; g[:, links+b:] = g1[:, rechts+b:]
    # unterhalb des Fensterrahmens: letzte gültige Zeile nach unten ziehen und weichzeichnen
    for x in range(W):
        y = np.flatnonzero(g[:, x])
        if len(y): o[y[-1]:, x] = o[max(0, y[-1]-6):y[-1], x].mean(0); o[:y[0]+1, x] = o[y[0]+1, x]
    weich = cv2.GaussianBlur(o, (0, 0), 25); m = cv2.GaussianBlur((~g).astype('float32'), (0, 0), 6)[..., None]
    o = o * (1-m) + weich * m
    # auf 360 Grad: spiegeln (Bild, Spiegelbild, ...) und den Übergang schließen
    grad = W / ppg; print('Panorama deckt %.0f Grad' % grad)
    o = cv2.resize(o, (2048, int(2048 * H / W)), interpolation=cv2.INTER_AREA)
    # Fußgänger auf dem Parkplatz entfernen (Persönlichkeitsschutz)
    m = np.zeros(o.shape[:2], 'uint8'); m[int(.93*len(o)):int(.995*len(o)), 574:612] = 255
    o = cv2.inpaint(np.clip(o, 0, 255).astype('uint8'), m, 9, cv2.INPAINT_TELEA).astype('float32')
    # Dunst aufhellen, sonst wirkt der Himmel durchs Fenster grau
    sichere(o * 1.12, 'panorama', 85)
    with open(f'{Z}/panorama.txt', 'w') as d: d.write(f'{grad:.2f} {hoch_o} {hoch_u}\n')
hoch_o, hoch_u = 34, -30

if __name__ == '__main__':
    with Pool(12) as p:
        nur = sys.argv[2:]; r = p.map_async(aus, [e for e in A.items() if not nur or e[0] in nur])
        g = [p.apply_async(f, (0,)) for f in (beton, kabelwand) if not nur or f.__name__ in nur]
        if not nur or 'panorama' in nur: stitch()
        print(len(r.get()), 'Einzelbilder', len([q.get() for q in g]), 'Wandbilder')
