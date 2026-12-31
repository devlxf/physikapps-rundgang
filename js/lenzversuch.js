// Lenzsche Regel mit dem Aluminiumring aus Schrank 4 in A313: Der Ring hängt an zwei Fäden, der Stabmagnet sitzt an einem Holzstab
// auf einem Reiter und fährt auf einem Lineal in den Ring. Zuschaltbar: Feldlinien des Magneten, Strom und Pole des Rings, Verlauf.
import * as THREE from 'three';
import { anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { kugel, reihe, seiten, quer } from './nachbau.js';
import { klemm, front, leuchten } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { regler, wahl } from './sammlungsplatz.js';
import { ausruesten, dreifuss, tonnenfuss, muffe, querstange, laengsstange } from './schrankplatz.js';

const { PI, sin, cos, min, max, abs, sqrt, hypot } = Math, flach = PI / 2, G = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_lenz.mjs benutzt)
export const LENZ = { a: .032, l: .1, faden: .28, dreh: .5, k: .02 };  // Ringradius, Länge des Magneten, Fadenlänge in m, Dämpfung in 1/s, Kopplung in m²/s
// Fluss durch den Ring, bezogen auf den Fluss im Magneten. u: Lage des Magneten gegen den Ring
export const ringfluss = u => { const { a, l } = LENZ, f = x => x / sqrt(x * x + a * a); return .5 * (f(u + l / 2) - f(u - l / 2)); };
export const flusssteigung = u => { const { a, l } = LENZ, f = x => a * a / (x * x + a * a) ** 1.5; return .5 * (f(u + l / 2) - f(u - l / 2)); };
// Ein Zeitschritt. z.m: Magnet, z.r: Ring, z.i: Ringstrom (positiv, wenn er das Feld des Magneten im Ring stärkt)
export function lenzschritt(z, h) {
  const w = z.ziel - z.m, alt = z.m; z.m += klemm(w, -z.tempo * h, z.tempo * h); z.mv = (z.m - alt) / h;
  const f = flusssteigung(z.m - z.r); z.i = z.art ? 0 : -f * (z.mv - z.v); z.v += (-G / LENZ.faden * z.r - LENZ.dreh * z.v - LENZ.k * f * z.i) * h; z.r += z.v * h; if (abs(z.r) > abs(z.spitze)) z.spitze = z.r;
}
// Feldlinie eines Stabmagneten in der Ebene durch seine Achse, der Nordpol liegt rechts. w: Startwinkel am Nordpol
export function magnetlinie(w, weit = .17) {
  const p = LENZ.l / 2 - .006, feld = (x, y) => { const a = hypot(x - p, y) ** 3, b = hypot(x + p, y) ** 3, u = (x - p) / a - (x + p) / b, v = y / a - y / b, q = hypot(u, v); return [u / q, v / q]; };
  const P = [[p + .012 * cos(w), .012 * sin(w)]]; for (let i = 0; i < 400; i++) { const [x, y] = P.at(-1), [a, b] = feld(x, y), [c, d] = feld(x + a * .001, y + b * .001); P.push([x + c * .002, y + d * .002]); const [X, Y] = P.at(-1); if (hypot(X, Y) > weit || X < 0) break; }
  const ganz = P.at(-1)[0] < 0, Q = P.filter(([x]) => x >= 0); return ganz ? [[...Q, ...Q.map(([x, y]) => [-x, y]).reverse()]] : [Q, Q.map(([x, y]) => [-x, y]).reverse()];
}
// ---------------------------------------------------------------- Ende der Rechnung
neueMaterialien({
  lzAlu: { color: '#dde2e5', roughness: .24, metalness: .62 }, lzKante: { color: '#f4f7f8', roughness: .18, metalness: .5 }, lzHolz: { color: '#d3aa6b', roughness: .6 }, lzHolzdunkel: { color: '#a97c43', roughness: .65 },
  lzRot: { color: '#d6291f', roughness: .3, metalness: .1 }, lzGruen: { color: '#1f9a4b', roughness: .3, metalness: .1 }, lzEnde: { color: '#c3c7c9', roughness: .3, metalness: .7 },
  lzLinie: { color: '#4ab4f2', emissive: '#1f7fc4', transparent: true, opacity: .62, depthWrite: false },
  lzLineal: front(2400, 120, '#f3d98f', [], g => { g.fillStyle = '#2a2117'; g.textAlign = 'center'; g.font = 'bold 40px Arial'; for (let i = 0; i <= 60; i++) { const x = 30 + i * 39; g.fillRect(x - 1.5, 0, 3, i % 5 ? 26 : 46); if (!(i % 5)) g.fillText(i, x + (i === 60 ? -10 : i ? 0 : 10), 92); } }, { roughness: .6 }),
  lzBuchN: front(120, 120, '#d6291f', [['N', 60, 64, 88, '#fff']]), lzBuchS: front(120, 120, '#1f9a4b', [['S', 60, 64, 88, '#fff']])
});
// Gedrehter Ring mit gefasten Kanten, Achse y. spalt: Winkel des Schlitzes
const PROFIL = [[.0308, -.0085], [.0312, -.009], [.0342, -.009], [.0348, -.0084], [.0348, .0084], [.0342, .009], [.0312, .009], [.0308, .0085], [.0308, -.0085]];
const ringbau = (s, spalt) => { s.dazu('lzAlu', new THREE.LatheGeometry(PROFIL.map(p => new THREE.Vector2(...p)), 96, spalt / 2, 2 * PI - spalt)); for (const v of seiten) s.dazu('lzKante', new THREE.TorusGeometry(.0345, .00035, 6, 96, 2 * PI - spalt).rotateZ(flach + spalt / 2), 0, v * .0087, 0, flach); if (spalt) for (const v of seiten) s.kasten('lzKante', .004, .0174, .0004, .0328 * sin(v * spalt / 2), 0, .0328 * cos(spalt / 2), 0, v * spalt / 2 + flach); };
const CX = .11, Y = .125, OBEN = Y + LENZ.faden, W0 = .42, SCH = .16; // Ringmitte, Höhe der Achse, Querstange, Fadenwinkel am Ring, Schlitz
const NACHLAUF = 6, IMAX = 9;
export const lenz = {
  blick: [.0, .2, 0, .98, .56, -.3, .17], details: [[.06, .14, 0, .42, .3, -.42, .16, .06], [.08, .14, 0, .4, .3, .86, .14, .06]], blicke: ['Aufbau', 'Ring', 'Schräg von vorn'],
  wissen: 'Der Ring hängt an zwei Fäden wie eine Schaukel. Im geschlitzten Ring entsteht zwar eine Spannung, aber es kann kein Strom im Kreis fließen. Aluminium selbst wird vom Magneten nicht angezogen. Die gelben Pfeile zeigen die technische Stromrichtung.',
  start: { art: 0, pol: 0, m: -.2, ziel: -.2, tempo: .6, mv: 0, r: 0, v: 0, i: 0, spitze: 0, zeige: 0, lupe: 0, t: 0, P: [] },
  felder: (p, z) => [
    wahl(p, 'Ring', 'art', ['geschlossen', 'geschlitzt'], () => { z.r = z.v = z.i = 0; z.P = []; }), wahl(p, 'Pol vorn', 'pol', ['Nord', 'Süd']), { ...regler(p, 'Tempo der Hand', 'tempo', .1, 1.2, .1, 'm/s', 1) },
    tasten(knopf('In den Ring schieben', () => { z.ziel = 0; z.spitze = 0; }, true), knopf('Herausziehen', () => { z.ziel = -.2; z.spitze = 0; }, true)),
    wahl(p, 'Zeige', 'zeige', ['nur Aufbau', 'Feldlinien', 'Strom und Pole']), wahl(p, 'Zeit', 'lupe', ['normal', 'Zeitlupe 1 : 10']),
    anzeige('Fluss und Strom im Ring', 150, g => verlauf(g, z))
  ],
  takt(z, dt) {
    if (z.lupe) dt /= 10;
    for (let t = 0; t < dt; t += .002) lenzschritt(z, min(.002, dt - t));
    z.t += dt; if (abs(z.mv) + abs(z.v) > .002 || !z.P.length) { z.P.push([z.t, ringfluss(z.m - z.r), z.i]); z.ruhe = z.t; } else if (z.t - z.ruhe < 1.5) z.P.push([z.t, ringfluss(z.m - z.r), 0]); while (z.P.length > 2 && z.P[0][0] < z.P.at(-1)[0] - NACHLAUF) z.P.shift();
  },
  zeile: z => [z.art ? 'geschlitzt' : 'geschlossen', z.pol ? 'S' : 'N', z.ziel > -.1 ? 'hinein' : 'heraus', abs(z.spitze) < .002 ? 'gar nicht' : z.spitze > 0 ? 'nach rechts' : 'nach links'],
  bau(A, p) {
    ausruesten(A);
    // Stativ hinter dem Ring, oben zwei Klemmen für die Fäden. Auf der Matte liegt das Lineal
    A.gruppe(s => {
      dreifuss(s, CX + .15, -.12, OBEN + .05, 2.2); muffe(s, CX + .15, OBEN, -.12); querstange(s, CX - .025, CX + .175, OBEN, -.12); muffe(s, CX, OBEN, -.12); laengsstange(s, CX, OBEN, -.14, .062, 'edelstahl', .0045);
      for (const v of seiten) s.zyl('schwarz', .0075, .009, CX, OBEN, v * .045, { rx: flach, n: 22 }).kasten('messing', .004, .005, .004, CX, OBEN - .009, v * .045);
      s.kasten('lzHolz', .6, .006, .03, CX - .18, .003, .0); s.dazu('lzLineal', new THREE.PlaneGeometry(.6, .03), CX - .18, .0062, 0, -flach);
    });
    const R = [0, SCH].map(v => A.gruppe(s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationZ(flach)); ringbau(s, v); s.basis = B; for (const a of seiten) kugel(s, 'papier', .0011, 0, .0352 * cos(W0), a * .0352 * sin(W0), 10); }, CX, Y, 0)), F = seiten.map(() => A.draht('#efe9d8', .0005));
    // Der andere Ring liegt daneben auf der Matte
    const L = [0, SCH].map(v => A.gruppe(s => ringbau(s, v), CX + .16, .0092, .13));
    // Magnet am Holzstab, der Stab steckt in der Muffe eines Reiters
    const H = A.gruppe(s => { tonnenfuss(s, 0, 0, Y + .02); muffe(s, 0, Y, 0); s.zyl('lzHolz', .0055, .13, .045, Y, 0, { ...quer, n: 24 }).zyl('lzHolzdunkel', .0095, .022, .1, Y, 0, { ...quer, n: 26 }); }, 0, .006, 0), M = A.gruppe(s => {
      const b = .018, l = LENZ.l; for (const v of seiten) s.kasten(v > 0 ? 'lzRot' : 'lzGruen', l / 2, b, b, v * l / 4, 0, 0).kasten('lzEnde', .0012, b * .94, b * .94, v * (l / 2 + .0002), 0, 0); s.kasten('weiss', .0006, b + .0004, b + .0004, 0, 0, 0);
      for (const v of seiten) { const m = v > 0 ? 'lzBuchN' : 'lzBuchS'; for (const a of seiten) s.dazu(m, new THREE.PlaneGeometry(.0145, .0145), v * .036, 0, a * (b / 2 + .0003), 0, a > 0 ? 0 : PI); s.dazu(m, new THREE.PlaneGeometry(.0145, .0145), v * .036, b / 2 + .0003, 0, -flach); }
    }, 0, Y, 0);
    const linien = A.gruppe(s => { for (const w of [.35, .75, 1.2, 1.75, 2.35]) for (const P of magnetlinie(w)) for (const j of reihe(6)) {
      const a = j * PI / 3 + .3, Q = P.filter((_, i) => !(i % 4) || i === P.length - 1).map(([x, y]) => [x, y * cos(a), y * sin(a)]); if (Q.length < 3) continue; s.rohr('lzLinie', Q, .00055, 6);
      const k = Math.floor(P.length * .5), [x, y] = P[k], [u, v] = P[min(P.length - 1, k + 1)], d = new THREE.Vector3(u - x, (v - y) * cos(a), (v - y) * sin(a)).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); s.dazu('lzLinie', new THREE.ConeGeometry(.0022, .007, 12), x, y * cos(a), y * sin(a), e.x, e.y, e.z);
    } }, 0, 0, 0, M);
    A.zieh([.3, .1, .09], [.02, Y, 0], 'Magnet hineinschieben oder herausziehen', { entlang: [1, 0, 0], beginn: () => p.z.m, zieh: (d, v) => { p.z.tempo = max(p.z.tempo, .6); p.z.ziel = klemm(v + d, -.25, .02); } }, H);
    // Strompfeile um den Ring und seine Pole. Positiver Strom läuft so, dass der Nordpol des Rings rechts liegt
    const S = A.gruppe(() => {}, CX, Y, 0), gelb = leuchten({ color: '#ffd23c' }), kreis = A.gruppe(() => {}, 0, 0, 0, S), kopf = new THREE.ConeGeometry(.0056, .015, 18);
    for (const j of reihe(6)) { const a = j * PI / 3, k = A.eben(kopf, gelb, 0, .0418 * cos(a), .0418 * sin(a), kreis); k.rotation.x = a + flach; const b = A.eben(new THREE.TorusGeometry(.0418, .0016, 8, 16, .62).rotateY(flach), gelb, 0, 0, 0, kreis); b.rotation.x = -a + .1; }
    const pole = seiten.map(v => { const g = A.gruppe(() => {}, 0, 0, 0, S); g.userData.m = [['#ff4b3d', 'N'], ['#35c56a', 'S']].map(([f, t]) => { const h = A.gruppe(() => {}, 0, 0, 0, g), m = leuchten({ color: f, opacity: .8, side: THREE.DoubleSide }); A.eben(new THREE.RingGeometry(.0305, .0352, 64).rotateY(flach), m, v * .0095, 0, 0, h); const q = A.gruppe(s => s.dazu(t === 'N' ? 'lzBuchN' : 'lzBuchS', new THREE.PlaneGeometry(.016, .016)), v * .024, -.05, .012, h); h.userData = { m, q }; return h; }); return g; });
    let dreh = 0, stark = 0, vor = 1;
    A.zeige = (z, dt) => {
      const x = CX + z.m; M.position.x = x; M.rotation.y = z.pol ? PI : 0; H.position.x = x - LENZ.l / 2 - .111; linien.visible = z.zeige === 1;
      const w = z.r / LENZ.faden, X = CX + LENZ.faden * sin(w), h = Y + LENZ.faden * (1 - cos(w)); R.forEach((r, i) => { r.visible = i === z.art; r.position.set(X, h, 0); r.rotation.z = w; }); L.forEach((r, i) => { r.visible = i !== z.art; });
      F.forEach((f, i) => { const a = i ? 1 : -1; f([CX, OBEN - .011, a * .045], [X - sin(w) * .0352 * cos(W0), h + cos(w) * .0352 * cos(W0), a * .0352 * sin(W0)]); });
      const I = z.i * (z.pol ? -1 : 1), ziel = min(1, 1.1 * sqrt(abs(I) / IMAX)); stark += (ziel - stark) * (dt ? min(1, dt * (ziel > stark ? 30 : 5)) : 1); if (abs(I) > .05) vor = Math.sign(I);
      S.visible = z.zeige === 2 && stark > .03; S.position.set(X, h, 0); S.rotation.set(0, 0, w); kreis.rotation.y = vor > 0 ? 0 : PI; dreh += dt * 2.6 * stark; kreis.rotation.x = vor > 0 ? dreh : -dreh; gelb.opacity = min(1, .25 + stark);
      pole.forEach((g, i) => g.userData.m.forEach((q, k) => { q.visible = (vor > 0) === (i === (seiten[1] > 0 ? 1 : 0)) ? k === 0 : k === 1; q.userData.m.opacity = min(.85, stark * 1.2); }));
    };
  }
};
// Fluss (blau) und Ringstrom (gelb) der letzten Sekunden
function verlauf(g, z) {
  const b = 340, h = 150, t1 = z.P.at(-1)?.[0] ?? 0, t0 = t1 - NACHLAUF, X = t => 12 + (b - 24) * (t - t0) / NACHLAUF, zug = (k, f, farbe) => { g.strokeStyle = farbe; g.lineWidth = 2; g.beginPath(); for (const q of z.P) g.lineTo(X(q[0]), f(q[k])); g.stroke(); };
  g.fillStyle = '#101e30'; g.fillRect(0, 0, b, h); g.fillStyle = '#304259'; for (let i = 0; i <= NACHLAUF; i++) g.fillRect(X(t0 + i), 24, 1, h - 34); g.fillRect(12, 66, b - 24, 1); g.fillRect(12, 106, b - 24, 1);
  g.font = '12px Arial'; g.textAlign = 'left'; g.fillStyle = '#6fc3f5'; g.fillText('Fluss Φ', 12, 16); g.fillStyle = '#ffd23c'; g.fillText('Strom I im Ring', 78, 16); g.fillStyle = '#ccdae7'; g.textAlign = 'right'; g.fillText('1 s je Feld', b - 12, 16);
  zug(1, v => 66 - 36 * v, '#6fc3f5'); zug(2, v => klemm(106 - 34 * v / IMAX, 70, h - 6), '#ffd23c'); if (z.art) { g.fillStyle = '#ccdae7'; g.textAlign = 'center'; g.fillText('offener Kreis, kein Strom', b / 2, h - 12); }
}
