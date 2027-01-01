// Rechnungen zu drei Versuchen im Saal: Auflösungsvermögen des Auges (sehtest.js), Korbwurf (korbwurf.js) und Streichholzrakete
// (streichholzrakete.js). Ohne three.js, damit werkzeuge/pruefe_gross.mjs sie nachrechnen kann.
const { PI, abs, max, min, sin, cos, tan, sqrt, exp, hypot } = Math, GRAD = PI / 180;
export const g0 = 9.81;
// ---------------------------------------------------------------- Auge
// Öffnung: [Name, Durchmesser in mm, Helligkeit]. NETZ: Auch ohne Beugung löst die Netzhaut nicht beliebig fein auf
export const OEFFNUNG = [['Pupille 4,0 mm', 4, 1], ['Lochblende 1,0 mm', 1, .8], ['Lochblende 0,5 mm', .5, .6]], FELDER = [['A', 1], ['B', 1.5], ['C', 2], ['D', 3]], LAMBDA = 550e-9, NETZ = 2.5e-4;
export const sehwinkel = d => hypot(1.22 * LAMBDA / (d * 1e-3), NETZ);          // kleinster Sehwinkel in rad, d in mm
export const grenzweite = (s, d) => s * 1e-3 / sehwinkel(d);                     // s: Abstand der Linienmitten in mm, Ergebnis in m
export const unschaerfe = (L, d) => .39 * sehwinkel(d) * L * 1e3;                // Streuung des Punktbilds auf dem Blatt in mm. An der Grenze bleiben 5 % Kontrast
export const kontrast = (s, L, d) => exp(-2 * (PI * unschaerfe(L, d) / s) ** 2);
// ---------------------------------------------------------------- Korbwurf
// Der Korb hängt am Träger hinten in A314. Maße in m: Ringhöhe H, Ringradius R, Ballradius r, Brett hinter der Ringmitte, Decke, Abwurfhöhe h0
export const KORB = { H: 2.3, R: .225, r: .12, brett: .375, unten: 2.23, oben: 2.66, decke: 3.2, h0: 1.95, m: .624, luft: .5 * 1.2 * .47 * PI * .12 ** 2, schrank: 1.61, hoch: 2.05, wand: 2.18 };
export const abwurftempo = (D, al) => { const w = al * GRAD, n = D * tan(w) - (KORB.H - KORB.h0); return n > 0 ? sqrt(g0 * D * D / (2 * cos(w) ** 2 * n)) : Infinity; }; // trifft die Ringmitte ohne Luftwiderstand
// Ganze Flugbahn: Punkte [t, s, y] alle 10 ms, s zählt ab der Hand, die Ringmitte liegt bei s = D
export function wurf(D, al, v, luft = false) {
  const K = KORB, w = al * GRAD, P = [[0, 0, K.h0]], E = []; let s = 0, y = K.h0, a = v * cos(w), b = v * sin(w), t = 0, drin = 0, hoechst = y, erster = '', schluss = 6; const h = .0005;
  const stoss = (px, py, r, e) => { const dx = s - px, dy = y - py, d = hypot(dx, dy); if (d >= r || d === 0) return false; const nx = dx / d, ny = dy / d, n = a * nx + b * ny; if (n >= 0) return false; a -= (1 + e) * n * nx; b -= (1 + e) * n * ny; s = px + nx * r; y = py + ny * r; return true; }, merke = (art, laut) => { E.push([t, art, laut]); if (!erster) erster = art; };
  for (let i = 1; t < schluss && i < 16000; i++) {
    const q = luft ? K.luft / K.m * hypot(a, b) : 0, y0 = y; a -= q * a * h; b -= (g0 + q * b) * h; s += a * h; y += b * h; t += h; if (!erster) hoechst = max(hoechst, y);
    const tempo = hypot(a, b);
    if (!drin && y0 > K.H && y <= K.H && abs(s - D) < K.R - K.r + .012) { drin = t; a *= .25; b *= .6; if (!erster) erster = 'korb'; E.push([t, 'korb', .5]); schluss = min(schluss, t + 2.2); }
    if (!drin) { for (const k of [-1, 1]) if (stoss(D + k * K.R, K.H, K.r + .009, .55)) merke('ring', tempo); if (a > 0 && s > D + K.brett - K.r && s < D + K.brett + .05 && y > K.unten - .04 && y < K.oben + .04) { s = D + K.brett - K.r; a *= -.7; merke('brett', tempo); } } else if (y > K.H - .42) { s += (D - s) * .004; }
    if (b > 0 && y > K.decke - K.r) { y = K.decke - K.r; b *= -.65; merke('decke', tempo); }
    if (a > 0 && y < K.hoch + K.r - .02 && s > D + K.schrank - K.r && s < D + K.schrank) { a *= -.5; merke('schrank', tempo); }
    if (a > 0 && s > D + K.wand - K.r) { s = D + K.wand - K.r; a *= -.55; merke('wand', tempo); }
    if (s > D + K.schrank - .05 && b < 0 && y < K.hoch + K.r) { y = K.hoch + K.r; b = abs(b) < .6 ? 0 : -.5 * b; a *= .9; if (!E.some(e => e[1] === 'oben')) { merke('oben', tempo); schluss = min(schluss, t + 2); } }
    if (b < 0 && y < K.r) { y = K.r; E.push([t, 'boden', abs(b)]); if (!erster) erster = 'boden'; b = abs(b) < .5 ? 0 : -.72 * b; a *= .8; if (schluss === 6) schluss = t + 1.8; }
    if (i % 20 === 0) P.push([t, s, y]);
  }
  return { P, E, drin, hoechst, erster, art: drin ? erster === 'korb' ? 'Treffer, ohne Berührung' : erster === 'brett' ? 'Treffer über das Brett' : 'Treffer' : { ring: 'am Ring abgeprallt', brett: 'vom Brett abgeprallt', decke: 'an die Decke geworfen', boden: 'zu kurz', wand: 'über den Korb hinweg', schrank: 'unter dem Korb durch', oben: 'über den Korb hinweg', korb: '' }[erster] || 'daneben' };
}
// ---------------------------------------------------------------- Streichholzrakete
// Wicklung und Kanal bestimmen, wie viel vom Impuls des Zündkopfs (angenommen 1,1 mNs) die Rakete bekommt; l Länge des Hölzchens in cm
export const HOLZ = { p: 1.1e-3, folie: 6.1e-5, kopf: 2e-5, jeCm: 2.1e-5, wicklung: [['locker', .42], ['mittel', .72], ['fest', 1]], kanal: [['ohne Nadel', 0], ['eine Nadel', 1], ['zwei Nadeln', .78]] };
export const masse = l => HOLZ.folie + HOLZ.kopf + HOLZ.jeCm * l;
export const startgeschwindigkeit = (wicklung, kanal, l, streu = 1) => HOLZ.p * HOLZ.wicklung[wicklung][1] * HOLZ.kanal[kanal][1] * streu / masse(l);
// Flug aus der Höhe h0. Kurze Hölzchen trudeln und haben mehr Luftwiderstand. Gibt Punkte [t, x, y] zurück, die letzte Stelle liegt am Boden
export function raketenflug(v, al, l, h0 = .03) {
  const m = masse(l), k = .5 * 1.2 * (l < 3 ? 3.6e-5 : 1.15e-5) / m, w = al * GRAD; let x = 0, y = h0, a = v * cos(w), b = v * sin(w), t = 0; const P = [[0, 0, h0]], h = .0005;
  for (let i = 1; i < 20000 && y > .003; i++) { const q = k * hypot(a, b); a -= q * a * h; b -= (g0 + q * b) * h; x += a * h; y += b * h; t += h; if (i % 10 === 0) P.push([t, x, y]); } P.push([t, x, max(.003, y)]); return P;
}
