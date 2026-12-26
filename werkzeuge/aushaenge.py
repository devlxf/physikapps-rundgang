"""Macht aus den Originaldateien die Aushänge im Rundgang: Steckbriefe an den
Schranktüren und die Leitlinien der Schule.
Aufruf: python3 werkzeuge/aushaenge.py <Fotoordner>
Welcher Steckbrief an welcher Tür hängt, steht in js/plan.js (STECKBRIEFE)."""
import glob, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
Q = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__)); Z = os.path.join(HIER, '..', 'assets', 'bilder')
plan = open(os.path.join(HIER, '..', 'js', 'plan.js'), encoding='utf-8').read()
nummern = sorted({int(n) for l in re.findall(r'A31\d: \[([\d, ]+)\]', plan[plan.index('STECKBRIEFE'):plan.index('STECKBRIEFE') + 500]) for n in l.split(',')} | {11}) # 11: Cavendish hängt in A314 im Schrank 4 an der Rückwand (js/regalstuecke.js)

def steckbrief(n):
    f = glob.glob(f'{Q}/Steckbriefe/{n:02d}_*.pdf')[0]
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['pdftoppm', '-r', '150', '-png', '-singlefile', f, t + '/s'], check=True)
        Image.open(t + '/s.png').convert('RGB').resize((724, 1024), Image.LANCZOS).save(f'{Z}/steck_{n:02d}.webp', quality=80, method=5)
    return n

def leitlinien():
    o = Image.open(f'{Q}/id-leitbild_plakatentwurf.png').convert('RGB'); b, h = 848, 1200; o = o.resize((b, h), Image.LANCZOS); o.save(f'{Z}/leitlinien.webp', quality=84, method=5)
    # In A314 hängen zwei Plakate nebeneinander: links die Schulregeln, rechts das Leitbild (Foto 121438).
    # Kopf, Logo und Sprechblasen der Schulregeln stammen aus schulregeln1.png und schulregeln2.png.
    b, h = 1272, 1800; o = Image.open(f'{Q}/id-leitbild_plakatentwurf.png').convert('RGB').resize((b, h), Image.LANCZOS)
    r1, r2 = (Image.open(f'{Q}/schulregeln{i}.png').convert('RGB') for i in (1, 2)); kopf = round(.283 * h)
    l = Image.new('RGB', (b, h), 'white'); d = ImageDraw.Draw(l); d.rectangle([0, kopf, b, h], fill=o.getpixel((15, 1050)))
    for x in range(-h, b, 39): d.line([(x, h), (x + h, 0)], fill=(176, 178, 180), width=2)
    d.rectangle([0, 0, b, kopf - 1], fill='white')
    logo = r1.crop((960, 2000, 1860, 2270)); logo = logo.resize((round(.44 * b), round(.44 * b * 270 / 900)), Image.LANCZOS); l.paste(logo, (b - logo.width - 40, 40))
    # Titelzeile: die drei Wörter von schulregeln1.png in einer Zeile, dunkel wie auf dem Plakat
    teile = [r1.crop(k) for k in ((590, 160, 1440, 312), (590, 340, 1530, 492), (590, 520, 1330, 672))]; x = 78
    for t in teile:
        m = Image.eval(t.convert('L'), lambda v: 255 if v < 170 else max(0, min(255, (250 - v) * 255 // 80))); k = m.getbbox(); m = m.crop((k[0], 0, k[2], m.height)); m = m.resize((round(m.width * .31), round(m.height * .31)), Image.LANCZOS)
        l.paste((44, 48, 54), (x, kopf - 66), m); x += m.width + 24
    # Sprechblasen ausschneiden: weiße Flächen samt Schrift darin
    a = np.array(r2); weiss = (a.min(2) > 246).astype('uint8'); u, _ = cv2.findContours(cv2.morphologyEx(weiss, cv2.MORPH_OPEN, np.ones((9, 9), 'uint8')), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    blasen = sorted((k for k in u if cv2.contourArea(k) > 60000), key=lambda k: cv2.boundingRect(k)[1]); assert len(blasen) == 7
    ort = {0: (282, 250, 420), 1: (78, 255, 205), 2: (127, 342, 300), 3: (343, 390, 457), 4: (242, 475, 330), 5: (77, 512, 230), 6: (317, 545, 433)} # gemessen im Foto: links, oben, rechts
    for i, k in enumerate(blasen):
        x, y, w, g = cv2.boundingRect(k); m = np.zeros(a.shape[:2], 'uint8'); cv2.drawContours(m, [k], -1, 255, -1); x0, y0, x1 = ort[i]; f = (x1 - x0) / 417 * b / w; gr = (round(w * f), round(g * f)); z = (round((x0 - 60) / 417 * b), round((y0 - 56) / 600 * h))
        t = Image.fromarray(a[y:y + g, x:x + w]).resize(gr, Image.LANCZOS); m = Image.fromarray(m[y:y + g, x:x + w]).resize(gr, Image.LANCZOS); l.paste((150, 152, 155), (z[0] + 5, z[1] + 6), m.filter(ImageFilter.GaussianBlur(4)).point(lambda v: v * 6 // 10)); l.paste(t, z, m)
    doppelt = Image.new('RGB', (2 * b, h)); doppelt.paste(l, (0, 0)); doppelt.paste(o, (b, 0)); doppelt.save(f'{Z}/leitlinien_314.webp', quality=82, method=5)

if '--nur-leitlinien' not in sys.argv:
    with ThreadPoolExecutor(6) as e: print('Steckbriefe:', len(list(e.map(steckbrief, nummern))))
leitlinien(); print('Leitlinien fertig')
