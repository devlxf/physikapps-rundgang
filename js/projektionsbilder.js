// Bilder für die Projektoren: zehn selbst gezeichnete Dias mit Erscheinungen aus der Physik und die Körper für die Raumbilder.
import { LAMBDA, LICHT } from './optik.js';
import { farbe } from './spektren.js';

const { PI, sin, cos, sqrt, exp, abs, max, min, hypot, atan2, round, floor, random } = Math, reihe = n => Array.from({ length: n }, (_, i) => i);
export const DB = 900, DH = 600;                              // Bildpunkte eines Dias
const leinen = (b, h) => Object.assign(document.createElement('canvas'), { width: b, height: h });
const wuerfel = keim => () => ((keim = keim * 16807 % 2147483647) - 1) / 2147483646;                      // gleiche Zufallszahlen bei jedem Aufruf
const stufe = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Jeden Bildpunkt rechnen: x von −1,5 bis 1,5 nach rechts, y von −1 bis 1 nach oben, Ergebnis [r, g, b] linear
function punkte(g, fn, b = 450, h = 300) {
  const k = leinen(b, h), q = k.getContext('2d'), D = q.createImageData(b, h), d = D.data;
  for (let j = 0, i = 0; j < h; j++) for (let n = 0; n < b; n++, i += 4) { const c = fn((n + .5) / b * 3 - 1.5, 1 - (j + .5) / h * 2); d[i] = 255 * sqrt(min(1, max(0, c[0]))); d[i + 1] = 255 * sqrt(min(1, max(0, c[1]))); d[i + 2] = 255 * sqrt(min(1, max(0, c[2]))); d[i + 3] = 255; }
  q.putImageData(D, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, DB, DH);
}
const nmfarbe = nm => farbe(nm).match(/\d+/g).map(v => (v / 255) ** 2);
const huegel = (g, farbton, hoehe, keim, zacken = 1) => { const z = wuerfel(keim), a = z() * 6, b = z() * 6; g.fillStyle = farbton; g.beginPath(); g.moveTo(0, DH); for (let x = 0; x <= DB; x += 6) g.lineTo(x, DH - hoehe * (1 + .28 * sin(x * .008 * zacken + a) + .16 * sin(x * .021 * zacken + b) + .03 * z())); g.lineTo(DB, DH); g.fill(); };

export const DIAS = [
  { name: 'Licht am Doppelspalt', art: 'Interferenz', was: 'Rotes Laserlicht läuft durch zwei enge Spalte. Wo sich die Wellen gegenseitig auslöschen, bleibt es dunkel.',
    male: g => punkte(g, (x, y) => { const u = x * 15, s = x * 3.3, e = abs(s) < 1e-3 ? 1 : (sin(s) / s) ** 2, I = 2.4 * cos(u) ** 2 * e * exp(-((y / .2) ** 2)) + .02 * exp(-(y * y + x * x) * 2); return [I, I * .09, I * .05]; }, 900, 300) },
  { name: 'Newtonringe', art: 'Interferenz', was: 'Zwischen einer flachen Linse und einer Glasplatte liegt ein dünner Luftspalt. Licht von seiner Ober- und Unterseite überlagert sich.',
    male(g) { const T = reihe(700).map(i => { const d = 1500 * (i / 400) ** 2, c = [0, 0, 0]; LAMBDA.forEach((l, n) => { const a = sin(2 * PI * d / l) ** 2; for (const k of [0, 1, 2]) c[k] += LICHT[n][k] * a; }); return c.map(v => v * .85); }); punkte(g, (x, y) => { const r = hypot(x, y); return r > .97 ? [.004, .004, .005] : T[floor(r * 400)]; }, 900, 600); } },
  { name: 'Spektrum der Sonne', art: 'Brechung', was: 'Ein Prisma fächert Sonnenlicht auf. An den dunklen Linien fehlen Farben. Gase in der Sonnenhülle haben sie verschluckt.',
    male(g) {
      g.fillStyle = '#050608'; g.fillRect(0, 0, DB, DH); const von = 388, bis = 705, X = nm => 30 + (DB - 60) * (nm - von) / (bis - von), z = wuerfel(77);
      for (let x = 30; x < DB - 30; x++) { const nm = von + (bis - von) * (x - 30) / (DB - 60); g.fillStyle = farbe(nm); g.globalAlpha = stufe(385, 425, nm) * (1 - .75 * stufe(655, 705, nm)); g.fillRect(x, 120, 1.5, 360); }
      g.fillStyle = '#050608'; for (const i of reihe(120)) { g.globalAlpha = .12 + .3 * z(); g.fillRect(X(von + (bis - von) * z() ** 1.4), 120, 1 + z(), 360); }
      for (const [nm, b, a] of [[393.4, 7, .95], [396.8, 6, .95], [410.2, 2.5, .8], [430.8, 5, .85], [434, 2, .8], [486.1, 3.5, .95], [516.7, 2, .8], [517.3, 2, .8], [518.4, 2.4, .85], [527, 3, .85], [589, 2, .95], [589.6, 2, .95], [656.3, 4, 1], [686.7, 4, .8]]) { g.globalAlpha = a; g.fillRect(X(nm) - b / 2, 120, b, 360); } g.globalAlpha = 1;
    } },
  { name: 'Regenbogen', art: 'Brechung', was: 'Regentropfen brechen das Sonnenlicht, innen wird es gespiegelt. Im schwächeren Nebenbogen ist die Reihenfolge der Farben umgekehrt.',
    male(g) {
      punkte(g, (x, y) => { const r = hypot(x, y + 1.25), hell = .2 + .1 * (1 - y) / 2, c = [hell * .82, hell * .92, hell * 1.12], innen = 1.62; if (r < innen) for (const k of [0, 1, 2]) c[k] *= 1.35; else if (r < 1.95) for (const k of [0, 1, 2]) c[k] *= .8;
        const a = (r - 1.62) / .14, b = (r - 1.95) / .2; if (a > 0 && a < 1) { const f = nmfarbe(410 + 260 * a), s = .42 * sin(a * PI) ** .6; for (const k of [0, 1, 2]) c[k] += f[k] * s; } if (b > 0 && b < 1) { const f = nmfarbe(670 - 260 * b), s = .13 * sin(b * PI) ** .6; for (const k of [0, 1, 2]) c[k] += f[k] * s; } return c; });
      huegel(g, '#3c5a3a', 130, 5); huegel(g, '#56792f', 75, 9, 1.4); const z = wuerfel(3); g.fillStyle = '#243a22'; for (const i of reihe(26)) { const x = z() * DB, h = 24 + 34 * z(); g.beginPath(); g.ellipse(x, DH - 92 - h * .3, h * .3, h * .55, 0, 0, 7); g.fill(); }
    } },
  { name: 'Halo um die Sonne', art: 'Brechung', was: 'Eiskristalle in dünnen hohen Wolken brechen das Licht. Der helle Ring hat immer einen Winkelabstand von 22 Grad zur Sonne.',
    male(g) {
      punkte(g, (x, y) => { const r = hypot(x, y - .1), a = (r - .72) / .3, h = .3 - .05 * y + .7 * exp(-r * 7) + 2 * exp(-r * r * 900), c = [h * .78, h * .92, h * 1.15]; if (r < .72) for (const k of [0, 1, 2]) c[k] *= .82; if (a > 0) { const s = exp(-a * 3.4) * stufe(0, .06, a); c[0] += .3 * s; c[1] += (.16 + .14 * stufe(.05, .2, a)) * s; c[2] += (.05 + .25 * stufe(.14, .4, a)) * s; }
        for (const v of [-1, 1]) { const d = hypot((x - v * .78) * 1.3, (y - .1) * 3); const s = .6 * exp(-d * 11); c[0] += s; c[1] += s * .85; c[2] += s * .6; } return c; });
      huegel(g, '#1d2a2c', 40, 21); const z = wuerfel(8); g.fillStyle = '#141d1f'; for (const i of reihe(9)) { const x = 40 + i * 104 + 40 * z(), h = 70 + 80 * z(); g.beginPath(); for (let k = 0; k < 5; k++) { const y = DH - 30 - h * k / 5, b = (5 - k) * h * .055; g.moveTo(x - b, y); g.lineTo(x, y - h * .32); g.lineTo(x + b, y); } g.fill(); }
    } },
  { name: 'Totale Sonnenfinsternis', art: 'Schatten', was: 'Der Mond verdeckt die Sonne vollständig. Jetzt wird die Korona sichtbar, das dünne und sehr heiße Gas um die Sonne.',
    male: g => punkte(g, (x, y) => { const r = hypot(x, y), w = atan2(y, x), R = .34; if (r < R) return [.002, .002, .004]; const q = r / R, st = 1 + .5 * cos(2 * w) + .28 * sin(5 * w + 1) + .18 * sin(11 * w + 2.4) + .1 * sin(23 * w), I = 1.1 * q ** -3.6 + .42 * max(.1, st) * q ** -2.6, p = q < 1.05 ? 1.3 * max(0, sin(3 * w + .6)) ** 14 : 0; return [I + p, I * .96 + p * .2, I * 1.02 + p * .4]; }, 900, 600) },
  { name: 'Blitz über der Stadt', art: 'Elektrizität', was: 'Zwischen Wolke und Boden liegen viele Millionen Volt. Der Blitz heizt die Luft auf ungefähr 30 000 Grad auf. Sie dehnt sich schlagartig aus: Es donnert.',
    male(g) {
      const v = g.createLinearGradient(0, 0, 0, DH); v.addColorStop(0, '#0c0d1e'); v.addColorStop(.7, '#2d2850'); v.addColorStop(1, '#4b3a5e'); g.fillStyle = v; g.fillRect(0, 0, DB, DH);
      const z = wuerfel(4711), ast = (x, y, w, dick, ziel) => { const P = [[x, y]]; while (y < ziel) { w += (z() - .5) * .9; w *= .8; x += sin(w) * 15; y += 7 + 8 * z(); P.push([x, y]); if (dick > 1.4 && z() < .1) ast(x, y, w + (z() < .5 ? -.9 : .9), dick * .45, y + 60 + 150 * z()); }
        for (const [b, f] of [[dick * 9, 'rgba(120,110,255,.07)'], [dick * 3.6, 'rgba(170,165,255,.25)'], [dick, '#fbfaff']]) { g.strokeStyle = f; g.lineWidth = b; g.lineJoin = 'round'; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.stroke(); } };
      ast(470, 0, .1, 4.4, 505); ast(210, 0, -.1, 1.9, 300); g.fillStyle = '#08070d'; let x = 0; while (x < DB) { const b = 26 + 52 * z(), h = 46 + 90 * z(); g.fillRect(x, DH - h, b + 1, h); g.fillStyle = '#d9b45c'; for (const i of reihe(5)) if (z() < .6) g.fillRect(x + 5 + z() * (b - 12), DH - h + 8 + z() * (h - 20), 4, 5); g.fillStyle = '#08070d'; x += b; }
    } },
  { name: 'Wellenwanne mit zwei Erregern', art: 'Interferenz', was: 'Zwei Tupfer erzeugen Kreiswellen auf dem Wasser. Auf den ruhigen Linien treffen Wellenberg und Wellental aufeinander.',
    male: g => punkte(g, (x, y) => { const k = 46, a = hypot(x - .3, y + .55), b = hypot(x + .3, y + .55), u = sin(k * a) / sqrt(.35 + a) + sin(k * b) / sqrt(.35 + b), h = .3 + .19 * u + .06 * u * u, p = min(a, b) < .035 ? 0 : 1; return [h * .62 * p, h * .9 * p, h * p]; }, 900, 600) },
  { name: 'Eisenfeilspäne um einen Stabmagneten', art: 'Magnetismus', was: 'Die Späne werden selbst zu kleinen Magneten und ordnen sich entlang der Feldlinien zu Ketten.',
    male(g) {
      g.fillStyle = '#ece8dc'; g.fillRect(0, 0, DB, DH); const z = wuerfel(1234), L = 150, feld = (x, y) => { let a = 0, b = 0; for (const [p, q] of [[-L, 1], [L, -1]]) { const dx = x - p, dy = y, r = max(18, hypot(dx, dy)) ** 3; a += q * dx / r; b += q * dy / r; } return [a, b]; };
      for (const i of reihe(9500)) { const x = (z() - .5) * DB, y = (z() - .5) * DH; if (abs(x) < L + 26 && abs(y) < 30) continue; const [a, b] = feld(x, y), B = hypot(a, b), s = min(1, (B * 26000) ** .5); if (z() > .25 + .75 * s) continue; const l = 5 + 6 * s, u = a / B, v = b / B; g.strokeStyle = `rgba(30,28,30,${.35 + .5 * z()})`; g.lineWidth = 1 + 1.1 * z(); g.beginPath(); g.moveTo(x + DB / 2 - u * l, y + DH / 2 - v * l); g.lineTo(x + DB / 2 + u * l, y + DH / 2 + v * l); g.stroke(); }
      g.fillStyle = '#c23b2c'; g.fillRect(DB / 2 - L - 22, DH / 2 - 26, L + 22, 52); g.fillStyle = '#3a8a4a'; g.fillRect(DB / 2, DH / 2 - 26, L + 22, 52); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', DB / 2 - L + 14, DH / 2 + 2); g.fillText('S', DB / 2 + L - 14, DH / 2 + 2);
    } },
  { name: 'Chladnische Klangfigur', art: 'Stehende Welle', was: 'Eine Metallplatte schwingt. Der Sand springt von den bewegten Stellen weg und sammelt sich dort, wo die Platte ruht.',
    male(g) {
      g.fillStyle = '#0b0c0f'; g.fillRect(0, 0, DB, DH); const S = 540, X = (DB - S) / 2, Y = (DH - S) / 2; g.fillStyle = '#23262c'; g.fillRect(X, Y, S, S); const z = wuerfel(99), n = 5, m = 3, w = (x, y) => cos(n * PI * x) * cos(m * PI * y) + cos(m * PI * x) * cos(n * PI * y);
      g.fillStyle = '#efe6cd'; for (const i of reihe(90000)) { const x = z(), y = z(), u = abs(w(x, y)); if (z() < exp(-u * 13)) { g.globalAlpha = .35 + .6 * z(); g.fillRect(X + x * S, Y + y * S, 1.7, 1.7); } } g.globalAlpha = 1; g.fillStyle = '#6d737c'; g.beginPath(); g.arc(DB / 2, DH / 2, 7, 0, 7); g.fill();
    } },
];
const fertig = [];
export function dia(i) { if (!fertig[i]) { const c = leinen(DB, DH), g = c.getContext('2d'); DIAS[i].male(g); fertig[i] = c; } return fertig[i]; }
// Dia im Schlitten: 0 aufrecht (Bild steht kopf), 1 kopfüber mit der Rückseite nach vorn (seitenverkehrt), 2 richtig. unscharf: Radius in Bildpunkten
const weich = leinen(DB, DH);
export function maleDia(g, i, lage, unscharf) {
  let q = dia(i); const n = max(1, unscharf / 2.2);
  if (n > 1.05) { let b = max(5, round(DB / n)), h = max(4, round(DH / n)), a = weich.getContext('2d'); a.imageSmoothingQuality = 'high'; a.clearRect(0, 0, DB, DH); a.drawImage(q, 0, 0, b, h); q = [weich, 0, 0, b, h]; } else q = [q, 0, 0, DB, DH];
  g.save(); g.clearRect(0, 0, DB, DH); g.translate(DB / 2, DH / 2); g.scale(lage === 2 ? 1 : -1, lage === 0 ? -1 : 1); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(...q, -DB / 2, -DH / 2, DB, DH); g.restore();
}

// ---------------------------------------------------------------- Körper für die Raumbilder: Stäbe [von, nach, Radius, Farbe] und Kugeln [Ort, Radius, Farbe] in m
const punkt3 = (a, b, c) => [a, b, c];
export const KOERPER = [
  { name: 'Würfel', ...(() => { const e = .34, P = reihe(8).map(i => punkt3(i & 1 ? e : -e, i & 2 ? e : -e, i & 4 ? e : -e)), stab = []; for (const i of reihe(8)) for (const b of [1, 2, 4]) if (!(i & b)) stab.push([P[i], P[i | b], .013, ['#ffb347', '#6fd3ff', '#b6f06a'][[1, 2, 4].indexOf(b)]]); return { stab, kugel: P.map(p => [p, .032, '#ffffff']) }; })() },
  { name: 'Kochsalzkristall', ...(() => { const stab = [], kugel = [], a = .3; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) { const p = [x * a, y * a, z * a]; kugel.push([p, (x + y + z) & 1 ? .092 : .055, (x + y + z) & 1 ? '#6fdc7c' : '#ff9a4a']); for (const [i, v] of [x, y, z].entries()) if (v < 1) { const q = [...p]; q[i] += a; stab.push([p, q, .007, '#c9d3dd']); } } return { stab, kugel }; })() },
  { name: 'Feld eines Stabmagneten', ...(() => {
    const stab = [], kugel = [], l = .2; stab.push([[0, -l, 0], [0, 0, 0], .045, '#4fce6a'], [[0, 0, 0], [0, l, 0], .045, '#ff5a48']);
    for (const w of reihe(6)) for (const s of [1.15, 1.6, 2.1]) { let r = .05 * sin(s), y = l + .05 * cos(s), p = null; for (let i = 0; i < 400; i++) { const q = [r * cos(w * PI / 3), max(0, y), r * sin(w * PI / 3)], um = v => [v[0], -v[1], v[2]]; if (p && (i % 8 === 0 || y <= 0) || !p) { if (p) stab.push([p, q, .0055, '#ffe27a'], [um(p), um(q), .0055, '#ffe27a']); p = q; } if (y <= 0 || y > .62 || r > .62) break; // untere Hälfte gespiegelt
      const d1 = hypot(r, y - l) ** 3, d2 = hypot(r, y + l) ** 3, a1 = r / d1 - r / d2, b1 = (y - l) / d1 - (y + l) / d2, B = hypot(a1, b1); r += .008 * a1 / B; y += .008 * b1 / B; } } return { stab, kugel }; })() },
  { name: 'Elektron im Magnetfeld', ...(() => { const stab = [], kugel = []; let p = null; for (const i of reihe(121)) { const w = i * PI / 15, q = [.26 * cos(w), -.45 + i * .0075, .26 * sin(w)]; if (p) stab.push([p, q, .009, '#8fd8ff']); p = q; } kugel.push([p, .04, '#fff27a']); for (const [x, z] of [[-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]]) stab.push([[x, -.5, z], [x, .5, z], .005, '#ff8f7a']); return { stab, kugel }; })() },
];
export const drehe = ([x, y, z], w) => [x * cos(w) + z * sin(w), y, z * cos(w) - x * sin(w)];
// Bild, das ein Projektor für das Auge bei ex (m neben der Mitte) an die Wand wirft. D: Abstand des Auges, vor: Körper so weit vor der Wand, b: Breite des Bilds in m
export function maleAuge(g, K, w, ex, D, vor, b, nur) {
  const k = DB / b, wand = p => { const z = p[2] + vor, f = D / (D - z); return [DB / 2 + (ex + (p[0] - ex) * f) * k, DH / 2 - p[1] * f * k, f * k, z]; }, L = [];
  for (const [p, q, r, f] of K.stab) { const a = wand(drehe(p, w)), c = wand(drehe(q, w)); L.push([(a[3] + c[3]) / 2, () => { g.strokeStyle = nur || f; g.lineCap = 'round'; g.lineWidth = max(1.4, 2 * r * a[2]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); }]); }
  for (const [p, r, f] of K.kugel) { const a = wand(drehe(p, w)), R = r * a[2]; L.push([a[3] + .001, () => { const v = g.createRadialGradient(a[0] - R * .35, a[1] - R * .4, R * .1, a[0], a[1], R); v.addColorStop(0, '#fff'); v.addColorStop(.35, nur || f); v.addColorStop(1, '#10131a'); g.fillStyle = v; g.beginPath(); g.arc(a[0], a[1], R, 0, 7); g.fill(); }]); }
  g.fillStyle = '#000'; g.fillRect(0, 0, DB, DH); L.sort((a, c) => a[0] - c[0]).forEach(l => l[1]());
}
