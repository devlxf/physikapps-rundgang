// Strahlenoptik in der Ebene für die Versuche aus den Optikkästen: Licht läuft geradeaus, wird an Kunststoff und Wasser
// gebrochen, zum Teil gespiegelt und dabei in Farben zerlegt. Reine Rechnung, gezeichnet wird in optikplatz.js.
// Koordinaten in Metern: x nach rechts, z zum Betrachter hin. Körper drehen sich wie Gruppen in three.js um rotation.y.
const { PI, sin, cos, sqrt, abs, min, max, hypot, atan2, exp } = Math;
export const klemme = (x, a, b) => min(b, max(a, x));

// ---------------------------------------------------------------- Farben
const buckel = (x, m, a, b) => exp(-.5 * ((x - m) / (x < m ? a : b)) ** 2);
export function farbwert(nm) { // lineares RGB einer Spektralfarbe, ohne negative Anteile
  const X = 1.056 * buckel(nm, 599.8, 37.9, 31) + .362 * buckel(nm, 442, 16, 26.7) - .065 * buckel(nm, 501.1, 20.4, 26.2), Y = .821 * buckel(nm, 568.8, 46.9, 40.5) + .286 * buckel(nm, 530.9, 16.3, 31.1), Z = 1.217 * buckel(nm, 437, 11.8, 36) + .681 * buckel(nm, 459, 26, 13.8);
  return [max(0, 3.2406 * X - 1.5372 * Y - .4986 * Z), max(0, -.9689 * X + 1.8758 * Y + .0415 * Z), max(0, .0557 * X - .204 * Y + 1.057 * Z)];
}
export const LAMBDA = Array.from({ length: 31 }, (_, i) => 400 + i * 10), LAMPE = [1, .86, .6]; // Halogenlampe: warmweiß
const ROH = LAMBDA.map(farbwert), SUMME = [0, 1, 2].map(c => ROH.reduce((s, q) => s + q[c], 0));
export const LICHT = ROH.map(q => q.map((v, c) => v / SUMME[c] * LAMPE[c])); // Beitrag jeder Wellenlänge; alle zusammen geben LAMPE
const kante = (nm, m, b = 8) => 1 / (1 + exp((m - nm) / b));
export const FILTER = {
  ohne: () => 1, rot: nm => kante(nm, 605), gruen: nm => .75 * kante(nm, 492) * (1 - kante(nm, 575)), blau: nm => .8 * (1 - kante(nm, 492)),
  gelb: nm => .95 * kante(nm, 508), magenta: nm => .9 * (1 - kante(nm, 488) + kante(nm, 598)), cyan: nm => .85 * (1 - kante(nm, 578)),
};
export const FILTERNAME = { ohne: 'keiner', rot: 'Rot', gruen: 'Grün', blau: 'Blau', gelb: 'Gelb', magenta: 'Magenta', cyan: 'Cyan' }, FILTERFARBE = { rot: '#a02a26', gruen: '#3f7f4a', blau: '#34499c', gelb: '#e3d23a', magenta: '#a83a86', cyan: '#3f9fc0' };
export const mische = (...T) => LICHT.reduce((s, q, i) => { const t = T.reduce((p, f) => p * (typeof f === 'function' ? f : FILTER[f])(LAMBDA[i]), 1); return s.map((v, c) => v + q[c] * t); }, [0, 0, 0]);

// ---------------------------------------------------------------- Stoffe und Körper
export const BRECHZAHL = { glas: nm => 1.4765 + 6400 / nm ** 2, wasser: nm => 1.3247 + 3100 / nm ** 2 };
export const drehe = (x, z, w) => [x * cos(w) + z * sin(w), -x * sin(w) + z * cos(w)];
// Umriss aus Ecken, gegen den Uhrzeigersinn von oben gesehen; bauch: { Nummer der Kante: Radius } macht aus einer Kante einen
// Kreisbogen, positiv nach außen gewölbt, negativ nach innen
export function koerper(ecken, stoff = 'glas', bauch = {}) {
  const kanten = ecken.map((a, i) => {
    const b = ecken[(i + 1) % ecken.length], l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], R = bauch[i]; if (!R) return { a, b, n };
    const r = abs(R), h = sqrt(max(0, r * r - l * l / 4)), v = R > 0 ? 1 : -1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [m[0] - v * n[0] * h, m[1] - v * n[1] * h]; return { a, b, n, c, r, v, cosmin: h / r };
  });
  return { kanten, stoff };
}
export const setze = (K, x = 0, z = 0, w = 0) => { const p = q => { const [a, b] = drehe(q[0], q[1], w); return [a + x, b + z]; }; return { ...K, kanten: K.kanten.map(k => ({ ...k, a: p(k.a), b: p(k.b), n: drehe(...k.n, w), ...(k.c ? { c: p(k.c) } : {}) })) }; };
// Punkte des Umrisses, um daraus einen Körper zu formen
export const umriss = (K, n = 24) => K.kanten.flatMap(k => { if (!k.c) return [k.a]; const w0 = atan2(k.a[1] - k.c[1], k.a[0] - k.c[0]); let w1 = atan2(k.b[1] - k.c[1], k.b[0] - k.c[0]) - w0; while (w1 > PI) w1 -= 2 * PI; while (w1 < -PI) w1 += 2 * PI; return Array.from({ length: n }, (_, i) => { const w = w0 + w1 * i / n; return [k.c[0] + k.r * cos(w), k.c[1] + k.r * sin(w)]; }); });
export const FORM = {}; // die Körper aus dem Kasten OE 1; Maße nach der Anleitung (Dicke der Platte 20 mm, Brennweite 100 mm)
{ // Halbkreis und Linsen: flache Seite bei x = 0
  const H = .0225, R = .0495;
  const kreis = (r, stoff) => koerper([[0, r], [r, 0], [0, -r]], stoff, { 0: r, 1: r });
  FORM.halbkreis = kreis(.03, 'glas'); FORM.wasser = kreis(.0315, 'wasser');
  FORM.konvex = koerper([[0, -H], [0, H], [.0022, H], [.0022, -H]], 'glas', { 2: R }); FORM.konkav = koerper([[0, -H], [0, H], [.0085, H], [.0085, -H]], 'glas', { 2: -R }); FORM.konvex50 = koerper([[-.0022, -H], [-.0022, H], [.0022, H], [.0022, -H]], 'glas', { 0: R, 2: R });
  FORM.platte = koerper([[-.01, -.032], [-.01, .032], [.01, .032], [.01, -.032]]); // die beiden langen Seiten des Trapezes, 20 mm auseinander
  FORM.trapez = koerper([[-.01, -.03], [-.01, .03], [.01, .0185], [.01, -.03]]); FORM.prisma = koerper([[0, -.0225], [0, .0225], [.045, -.0225]]); // rechter Winkel hinten links
  FORM.spiegel = koerper([[0, -.025], [0, .025], [.016, .025], [.016, -.025]], 'spiegel'); FORM.klotz = koerper([[-.011, -.016], [-.011, .016], [.011, .016], [.011, -.016]], 'schwarz');
  FORM.hohl = koerper([[0, -.024], [0, .024], [.006, .024], [.006, -.024]], 'spiegel', { 0: -.146 }); FORM.woelb = koerper([[0, -.024], [0, .024], [.008, .024], [.008, -.024]], 'spiegel', { 0: .146 });
}
export const kugel = (r, stoff = 'schwarz') => koerper([[0, r], [r, 0], [0, -r], [-r, 0]], stoff, { 0: r, 1: r, 2: r, 3: r });
export const strecke = (x0, z0, x1, z1, stoff = 'schwarz') => ({ stoff, kanten: [0, 1].map(i => { const a = i ? [x1, z1] : [x0, z0], b = i ? [x0, z0] : [x1, z1], l = hypot(x1 - x0, z1 - z0); return { a, b, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }; }) });

// ---------------------------------------------------------------- Ein Lichtstrahl
function triff(p, d, K) { // nächste Kante vor dem Strahl
  let best = null; K.forEach((k, i) => k.kanten.forEach((e, j) => {
    if (!e.c) { const D = d[0] * (e.b[1] - e.a[1]) - d[1] * (e.b[0] - e.a[0]); if (abs(D) < 1e-12) return; const ax = e.a[0] - p[0], az = e.a[1] - p[1], t = (ax * (e.b[1] - e.a[1]) - az * (e.b[0] - e.a[0])) / D, s = (ax * d[1] - az * d[0]) / D; if (t > 1e-7 && s >= 0 && s <= 1 && (!best || t < best.t)) best = { t, i, j, n: e.n }; return; }
    const ox = p[0] - e.c[0], oz = p[1] - e.c[1], b = ox * d[0] + oz * d[1], q = b * b - (ox * ox + oz * oz - e.r * e.r); if (q < 0) return; const w = sqrt(q);
    for (const t of [-b - w, -b + w]) { if (t <= 1e-7 || (best && t >= best.t)) continue; const x = ox + d[0] * t, z = oz + d[1] * t, N = [x / e.r, z / e.r]; if ((N[0] * e.n[0] + N[1] * e.n[1]) * e.v < e.cosmin - 1e-9) continue; best = { t, i, j, n: [N[0] * e.v, N[1] * e.v] }; break; }
  })); return best;
}
// Folgt einem Strahl; aus sammelt Abschnitte { weg, a, b, I }: weg nennt die Folge der Körper, damit sich Farben und Nachbarstrahlen zuordnen lassen
export function verfolge(p, d, nm, I, K, aus, rest = .5, weg = '', tiefe = 0) {
  const h = triff(p, d, K); if (!h || h.t >= rest) { aus.push({ weg, a: p, b: [p[0] + d[0] * rest, p[1] + d[1] * rest], I, ende: null }); return; }
  const q = [p[0] + d[0] * h.t, p[1] + d[1] * h.t], k = K[h.i], S = { weg, a: p, b: q, I, ende: h.i }; aus.push(S); if (k.stoff === 'schwarz' || k.stoff === 'wand' || tiefe > 9) return;
  let c = -(d[0] * h.n[0] + d[1] * h.n[1]); const hinein = c > 0, n = hinein ? h.n : [-h.n[0], -h.n[1]]; c = abs(c); const r = [d[0] + 2 * c * n[0], d[1] + 2 * c * n[1]], uebrig = rest - h.t, W = weg + h.i + String.fromCharCode(97 + h.j);
  if (k.stoff === 'filter') { const T = FILTER[k.filter](nm) * I; if (T > .004) verfolge(q, d, nm, T, K, aus, uebrig, weg, tiefe + 1); return; }
  if (k.stoff === 'spiegel') { if (hinein) verfolge(q, r, nm, I * .92, K, aus, uebrig, W + 'r', tiefe + 1); return; }
  if (k.stoff === 'papier') { if (hinein) for (let i = -4; i <= 4; i++) { const w = i * .3, f = [n[0] * cos(w) - n[1] * sin(w), n[0] * sin(w) + n[1] * cos(w)]; verfolge(q, f, nm, I * .1 * cos(w), K, aus, uebrig, W + 's' + i, tiefe + 8); } return; }
  const N = BRECHZAHL[k.stoff](nm), n1 = hinein ? 1 : N, n2 = hinein ? N : 1, s2 = (n1 / n2) ** 2 * (1 - c * c); if (s2 >= 1) { verfolge(q, r, nm, I, K, aus, uebrig, W + 't', tiefe + 1); return; }
  const c2 = sqrt(1 - s2), rs = (n1 * c - n2 * c2) / (n1 * c + n2 * c2), rp = (n1 * c2 - n2 * c) / (n1 * c2 + n2 * c), R = (rs * rs + rp * rp) / 2, f = n1 / n2;
  verfolge(q, [0, 1].map(i => f * d[i] + (f * c - c2) * n[i]), nm, I * (1 - R), K, aus, uebrig, W, tiefe + 1);
  if (R * I > .012) verfolge(q, r, nm, I * R, K, aus, uebrig, W + 'r', tiefe + 1);
}
// Alle Farben einer Quelle. quelle: { p, d, filter, I }; zurück kommen Bündel: { a: [[x, z]…], b: […], farbe: [[r, g, b]…] } je gemeinsamem Weg
export function buendel(quelle, K, rest = .5) {
  const alle = new Map(), T = FILTER[quelle.filter || 'ohne']; LAMBDA.forEach((nm, i) => { const t = T(nm) * (quelle.I ?? 1); if (t < .01) return; const aus = []; verfolge(quelle.p, quelle.d, nm, t, K, aus, rest); const n = new Map(); for (const s of aus) { const z = (n.get(s.weg) || 0); n.set(s.weg, z + 1); const key = s.weg + '|' + z; let G = alle.get(key); if (!G) alle.set(key, G = { key, a: [], b: [], farbe: [], ende: [] }); G.a.push(s.a); G.b.push(s.b); G.farbe.push(LICHT[i].map(v => v * s.I)); G.ende.push(s.ende); } });
  return [...alle.values()];
}
// Breites Licht aus einem Punkt oder parallel: Vierecke zwischen Nachbarstrahlen. strahlen: [{ p, d, I }]; filter für alle gleich
export function lichtflaeche(strahlen, K, filter = 'ohne', rest = .5) {
  const f = mische(filter), L = strahlen.map(q => { const aus = []; verfolge(q.p, q.d, 560, q.I ?? 1, K, aus, rest); return aus; }), V = [];
  for (let i = 0; i + 1 < L.length; i++) { const B = new Map(L[i + 1].map(s => [s.weg, s])); for (const s of L[i]) { const t = B.get(s.weg); if (t) V.push({ a0: s.a, b0: s.b, a1: t.a, b1: t.b, I: [s.I, t.I], farbe: f, ende: s.ende === t.ende ? s.ende : null }); } }
  return V;
}

// ---------------------------------------------------------------- Leuchtbox: liegt bei x|z, leuchtet in Richtung w (0 = nach rechts)
// seite 'linse': parallel; 'lampe': Lampe 45 mm hinter der Öffnung. blende: 0 offen, 1, 2, 3, 5 Spalte oder Liste der Spaltlagen
export const SPALTE = { 1: [0], 2: [-.0065, .0065], 3: [-.01, 0, .01], 5: [-.018, -.009, 0, .009, .018] }, LAMPENTIEFE = .045;
export function leuchtbox({ x = 0, z = 0, w = 0, seite = 'linse', blende = 1, filter = 'ohne', dreh = 0 } = {}, dicht = 72) {
  const Y = Array.isArray(blende) ? blende : SPALTE[blende] || Array.from({ length: dicht + 1 }, (_, i) => (i / dicht - .5) * .046);
  return Y.map(y => { const [px, pz] = drehe(0, y, w), v = seite === 'linse' ? [1, 0] : [LAMPENTIEFE, y], l = hypot(...v), d = drehe(v[0] / l, v[1] / l, w + dreh); return { p: [x + px, z + pz], d, filter, I: 1 }; });
}

// ---------------------------------------------------------------- Dünne Linsen auf der optischen Bank (Längen in mm)
export const bildweite = (g, f) => g === f ? Infinity : f * g / (g - f);
// Zerstreuungskreis auf einem Schirm im Abstand b hinter der Linse mit Öffnung D
export const unschaerfe = (g, f, b, D) => { const b0 = bildweite(g, f); return b0 === Infinity ? D : D * abs(1 - b / b0); };

// ---------------------------------------------------------------- Mond: Winkel w wie beim Erde-Mond-Modell, 0 zwischen Sonne und Erde
export const mondalter = w => w / 360 * 28, beleuchtet = w => (1 - cos(w * PI / 180)) / 2;
