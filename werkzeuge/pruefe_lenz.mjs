// Prüft die Rechnung zur Lenzschen Regel: Fluss, Vorzeichen des Stroms, Ausweichen und Nachlaufen des Rings. Aufruf: node werkzeuge/pruefe_lenz.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/lenzversuch.js', import.meta.url), 'utf8'), a = q.indexOf('// ---------------------------------------------------------------- Rechnung'), b = q.indexOf('// ---------------------------------------------------------------- Ende der Rechnung');
assert(a > 0 && b > a);
const { LENZ, ringfluss, flusssteigung, lenzschritt, magnetlinie } = await import('data:text/javascript,' + encodeURIComponent('const { sin, cos, min, max, abs, sqrt, hypot } = Math, G = 9.81, klemm = (v, a, b) => min(b, max(a, v));\n' + q.slice(a, b)));
assert(Math.abs(ringfluss(0) - .842) < .01, 'Fluss in der Mitte'); assert(ringfluss(.3) < .01); for (const u of [-.12, -.05, .02, .08]) { const e = 1e-5; assert(Math.abs((ringfluss(u + e) - ringfluss(u - e)) / 2 / e - flusssteigung(u)) < 1e-3, 'Steigung bei ' + u); assert(Math.abs(ringfluss(u) - ringfluss(-u)) < 1e-12); }
const lauf = (art, tempo, m, ziel, zeit = 3) => { const z = { art, tempo, m, ziel, r: 0, v: 0, i: 0, mv: 0, spitze: 0 }; let imax = 0; for (let t = 0; t < zeit; t += .002) { lenzschritt(z, .002); if (Math.abs(z.i) > Math.abs(imax)) imax = z.i; } return { ...z, imax }; };
for (const tempo of [.1, .3, .6, 1.2]) {
  const h = lauf(0, tempo, -.2, 0), w = lauf(0, tempo, 0, -.2); assert(h.spitze > .008 && h.spitze < .035, 'hinein: Ring weicht aus'); assert(w.spitze < -.008 && w.spitze > -.035, 'heraus: Ring läuft nach');
  assert(h.imax < 0 && w.imax > 0, 'Der Strom schwächt den wachsenden und stützt den schwindenden Fluss'); const s = lauf(1, tempo, -.2, 0); assert.equal(s.spitze, 0); assert.equal(Math.abs(s.imax), 0);
}
assert(Math.abs(lauf(0, 1.2, -.2, 0).imax) > 5 * Math.abs(lauf(0, .1, -.2, 0).imax), 'schneller bewegt, größerer Strom');
const ruhig = lauf(0, .6, 0, 0); assert.equal(ruhig.spitze, 0, 'ruhender Magnet bewegt nichts');
for (const w of [.35, 1.2, 2.35]) for (const P of magnetlinie(w)) { assert(P.length > 3); for (const p of P) assert(Math.hypot(...p) < .18 && p.every(Number.isFinite)); }
console.log('Lenzsche Regel: Fluss, Strom und Ausschlag stimmen, Ausschlag bei 0,6 m/s ' + (lauf(0, .6, -.2, 0).spitze * 1000).toFixed(0) + ' mm.');
