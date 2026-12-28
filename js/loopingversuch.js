// Kugel im Looping: die beiden Loopingbahnen von den Schränken in A316 im Versuch. Man zieht die Kugel auf der Rampe hoch und lässt sie los.
// Gerechnet wird die Kugelmitte: Sie rollt auf zwei Schienen (dunkle Bahn) oder in einer Rinne (verchromte Bahn), rutscht, wenn die Reibung
// nicht reicht, und hebt ab, sobald die Bahn nicht mehr drücken müsste. Danach fliegt sie frei, prallt auf Bahn, Brett oder Tisch.
// Annahmen: Maße der Bahnen wie in loopingbahnen.js (vom Foto geschätzt), Kugel der dunklen Bahn 25 mm, Haftreibung Stahl auf Stahl 0,18.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien, leinwand } from './material.js';
import { kugel, bild, schrift, strich, reihe, seiten } from './nachbau.js';
import { werkbank, zahl, leuchten } from './versuchsaufbau.js';
import { tabelle } from './bodenplatz.js';

import { Messplatz, knopf, tasten } from './messgeraete.js';
import { BAHNEN, zweirampen, einerampe } from './loopingbahnen.js';
import { GERAEUSCH as Ton, fliessen } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, hypot, sign, atan2, round } = Math, klemm = (v, a, b) => max(a, min(b, v));
// ---------------------------------------------------------------- Rechnung
export const LK = { g: 9.81, mu: .18, roll: .004, wand: .5, tisch: .32, bremse: .55 };
// Kugel: r Radius, rho wirksamer Rollradius (auf zwei Schienen kleiner als r), hoch: Kugelmitte über der Bandmitte, halb: so weit seitlich trägt die Bahn
export const KUGELN = [(() => { const r = .0125, rho = sqrt(r * r - .00675 ** 2); return { r, rho, hoch: .00175 + rho, halb: .0142 }; })(), { r: .0095, rho: .0095, hoch: .0105, halb: .0105 }];
export function strecke({ y, R, a, l, e, aus, w, X = 0, brett, anschlag = 0 }, K) {
  const Rc = R - K.hoch, von = -a, bis = 2 * PI + e, bogen = Rc * (bis - von), yc = y + R, ende = l + bogen + aus - (anschlag ? anschlag + K.r : 0), P = t => [X + Rc * sin(t), yc - Rc * cos(t)], A = P(von), E = P(bis), quer = t => -w / 2 + w * klemm(t / 2 / PI, 0, 1);
  const ort = s => { if (s < l) return { x: A[0] - (l - s) * cos(a), y: A[1] + (l - s) * sin(a), z: -w / 2, w: -a, k: 0, dz: 0 }; if (s < l + bogen) { const t = von + (s - l) / Rc, [x, y] = P(t); return { x, y, z: quer(t), w: t, k: 1 / Rc, dz: t > 0 && t < 2 * PI ? w / 2 / PI / Rc : 0, t }; } const q = s - l - bogen; return { x: E[0] + q * cos(e), y: E[1] + q * sin(e), z: w / 2, w: e, k: 0, dz: 0, nach: true }; };
  const tief = yc - Rc, hoeheBei = s => ort(s).y - tief, startBei = h => l - (h - Rc * (1 - cos(a))) / sin(a);
  return { Rc, l, a, e, w, von, bis, bogen, ende, yc, X, A, E, quer, ort, tief, hoeheBei, startBei, K, brett, unten: Rc * (1 - cos(a)) + .01, oben: hoeheBei(.012) };
}
export const neueKugel = (B, h) => ({ art: 'bahn', s: B.startBei(h), v: 0, u: 0, phi: 0, t: 0, N: cos(B.a), ab: null, durch: false, zurueck: false, rutscht: 0, stoss: 0, x: 0, y: 0, z: 0 });
// Ein kleiner Zeitschritt. z.u: Tempo am Umfang (rollt sie, ist u = v); z.N: Kraft der Bahn in Vielfachen der Gewichtskraft; z.stoss: letzter Aufprall in m/s
export function rolle(z, B, dt) {
  const { K } = B, beta = .4 * (K.r / K.rho) ** 2, g = LK.g; z.t += dt; z.phi -= z.u / K.rho * dt;
  if (z.art === 'bahn') {
    const o = B.ort(z.s), N = g * cos(o.w) + o.k * z.v * z.v; z.N = N / g;
    if (N <= 0) { Object.assign(z, { art: 'flug', N: 0, x: o.x, y: o.y, z: o.z, vx: z.v * cos(o.w), vy: z.v * sin(o.w), vz: z.v * o.dz, seit: 0 }); z.ab ||= { x: o.x, y: o.y, w: o.w, h: o.y - B.tief }; return; }
    const druck = N * K.r / K.rho, treib = -g * sin(o.w), brems = -sign(z.v) * min(abs(z.v) / dt, LK.roll * druck), slip = z.v - z.u, halt = abs(treib) * beta / (1 + beta) <= LK.mu * 1.1 * druck;
    if (abs(slip) < 2e-3 && halt) { z.v += (treib + brems) / (1 + beta) * dt; z.u = z.v; z.rutscht = 0; } else { const f = -sign(abs(slip) < 1e-6 ? treib : slip) * LK.mu * druck; z.v += (treib + brems + f) * dt; z.u -= f / beta * dt; z.rutscht = slip; if (sign(z.v - z.u) !== sign(slip) && abs(slip) > 1e-6 && halt) z.v = z.u = (z.v + beta * z.u) / (1 + beta); }
    z.s += z.v * dt; if (z.s < 0) { z.s = 0; z.v = z.u = 0; } if (z.s > B.ende) { z.s = B.ende; z.stoss = abs(z.v); z.v *= -.35; z.u *= -.2; }
    const p = B.ort(z.s); z.x = p.x; z.y = p.y; z.z = p.z; if (!z.ab && (p.t > 2 * PI || p.nach)) z.durch = true; if (z.v < -.01 && !z.ab && !z.durch) z.zurueck = true;
    if (abs(z.v) < .006 && abs(treib) < LK.roll * g * 1.05) { z.v = z.u = 0; z.art = 'ruht'; } return;
  }
  if (z.art === 'ruht') return;
  const ax = z.x, az = z.z; z.vy -= g * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.z += z.vz * dt; z.seit += dt;
  if (z.seit > .012) for (const c of beruehrt(z, B)) { // prallt innen auf die Bahn, liegt danach wieder auf oder fällt seitlich herunter
    const vn = z.vx * c.n[0] + z.vy * c.n[1]; if (vn >= 0) continue; const T = [c.n[1], -c.n[0]]; let vt = z.vx * T[0] + z.vy * T[1]; const e = -vn > .16 ? LK.wand : 0, slip = vt - z.u, J = klemm(-slip / (1 + 1 / beta), LK.mu * (1 + e) * vn, -LK.mu * (1 + e) * vn); vt += J; z.u -= J / beta; if (-vn > .16) z.stoss = -vn;
    if (!e && abs(c.q) < K.halb * .55) { Object.assign(z, { art: 'bahn', s: c.s, v: vt }); return; }
    if (abs(c.q) > K.halb * .3) z.vz += sign(c.q) * (.05 + .12 * -vn); z.vx = vt * T[0] - e * vn * c.n[0]; z.vy = vt * T[1] - e * vn * c.n[1]; z.x += c.n[0] * c.d; z.y += c.n[1] * c.d; break;
  }
  const { b, t: tief, y: oben } = B.brett, innen = (x, z) => abs(x) < b / 2 + K.r * .5 && abs(z) < tief / 2 + K.r * .5; if (!innen(ax, az) && innen(z.x, z.z) && z.y < oben + K.r * .6) { if (abs(ax) >= b / 2 + K.r * .5) { z.vx *= -.3; z.x = ax; } else { z.vz *= -.3; z.z = az; } }
  const boden = (innen(z.x, z.z) ? oben : .004) + K.r; if (z.y <= boden) { z.y = boden; if (z.vy < -.12) { z.stoss = -z.vy; z.vy *= -LK.tisch; z.vx *= .82; z.vz *= .82; } else { z.vy = 0; const v = hypot(z.vx, z.vz), n = max(0, v - LK.bremse * dt) / (v || 1); z.vx *= n; z.vz *= n; if (v < .004) z.art = 'ruht'; } z.u = z.vx; }
  for (const [p, q, m] of [['x', 'vx', RAND[0] - K.r], ['z', 'vz', RAND[1] - K.r]]) if (abs(z[p]) > m) { z[p] = sign(z[p]) * m; if (abs(z[q]) > .1) z.stoss = abs(z[q]) * .6; z[q] *= -.3; }
}
export const RAND = [.51, .2]; // halbe Innenmaße des Rahmens, der die Kugel auf dem Tisch hält
function beruehrt(z, B) { // Stellen der Bahn, die die Kugel gerade von innen berührt: n zeigt zur Kugel hin, d: so tief steckt sie darin, q: seitlicher Versatz
  const treffer = [], dazu = (d, n, s, zb) => { const q = z.z - zb; if (d > 0 && d < .014 && abs(q) < B.K.halb) treffer.push({ d, n, s, q }); }, dx = z.x - B.X, dy = z.y - B.yc, m = hypot(dx, dy); if (m > B.Rc) for (const k of [-2 * PI, 0, 2 * PI]) { const t = atan2(dx, -dy) + k; if (t > B.von && t < B.bis) dazu(m - B.Rc, [-dx / m, -dy / m], B.l + B.Rc * (t - B.von), B.quer(t)); }
  for (const [[x, y], w, s0, v, L, zb] of [[B.A, -B.a, B.l, 1, B.l, -B.w / 2], [B.E, B.e, B.l + B.bogen, 1, B.ende - B.l - B.bogen, B.w / 2]]) { const q = (z.x - x) * cos(w) + (z.y - y) * sin(w), d = (z.x - x) * sin(w) - (z.y - y) * cos(w); if (s0 === B.l ? q < 0 && q > -L : q > 0 && q < L) dazu(d, [-sin(w), cos(w)], s0 + q, zb); } return treffer;
}
// Einmal ablaufen lassen, bis klar ist, was geschieht: 'durch', 'ab' oder 'zurück'
export function ausgang(B, h, T = 6) { const z = neueKugel(B, h); while (z.t < T && !z.durch && !z.ab && !z.zurueck) rolle(z, B, .0004); return z.ab ? 'ab' : z.durch ? 'durch' : 'zurück'; }
// ---------------------------------------------------------------- Aufbau
neueMaterialien({
  lkfilz: { color: '#4f5f58', roughness: 1 }, lkrot: { color: '#c22a20', roughness: .5 }, lkstahl: { color: '#d9dde0', roughness: .16, metalness: .9 }, lkstrich: { color: '#1b1d20', roughness: .7 },
  lkstab: { map: () => leinwand(120, 1000, (g, b, h) => { g.fillStyle = '#ecd6a4'; g.fillRect(0, 0, b, h); g.fillStyle = '#231c15'; for (let i = 0; i <= 100; i++) { const y = h - i * 10; g.fillRect(0, y - 1, i % 10 ? i % 2 ? 16 : 30 : 54, i % 10 ? 1.6 : 3); } for (let i = 5; i < 50; i += 5) schrift(g, String(i), 82, h - i * 20, 27, '#231c15', 700); schrift(g, 'cm', 84, 22, 22, '#231c15', 600); }), roughness: .7 },
});
const LX = -.465, LZ = -.06, G = .02; // Höhenmaßstab, Länge eines Kraftpfeils je Vielfachem der Gewichtskraft
const B = BAHNEN.map((m, i) => strecke(m, KUGELN[i]));
MODELLE.loopingplatz = { baue: s => {
  s.kasten('lkfilz', 1.04, .004, .42, 0, .002, 0); for (const v of seiten) s.kasten('holzhell', 1.06, .018, .012, 0, .009, v * .206).kasten('holzhell', .012, .018, .4, v * .516, .009, 0);
}, schatten: [.35] };
const stahlkugel = (s, r) => { kugel(s, 'lkstahl', r, 0, 0, 0, 34); for (const w of [0, PI / 2]) s.dazu('lkstrich', new THREE.TorusGeometry(r * .995, r * .045, 6, 40), 0, 0, 0, 0, w, 0); }; // zwei Filzstiftkreise: So sieht man sie rollen
const lineal = (s, tief) => { s.kasten('hammer', .07, .012, .06, LX, .01, LZ - .01).kasten('hammer', .03, .03, .02, LX, .031, LZ - .012).kasten('holzhell', .03, .5, .006, LX, tief + .25, LZ - .003); bild(s, 'lkstab', .029, .5, LX, tief + .25, LZ + .0006); };
const ERGEBNIS = { ab: 'hebt ab', durch: 'läuft durch', zurück: 'rollt zurück' };

export class Loopingversuch extends Messplatz {
  verbinde() {} zieheKabel() { return false; } // braucht keinen Strom
  titel = 'Kugel im Looping';
  wissen = '<li><b>Wann fällt die Kugel?</b> · Auf der Kreisbahn braucht die Kugel eine Kraft zur Mitte hin. Oben liefert sie die Gewichtskraft, dazu drückt die Schiene. Ist die Kugel zu langsam, wäre die Gewichtskraft allein schon zu groß: Die Schiene drückt nicht mehr, die Kugel hebt ab und fliegt eine Wurfparabel.</li><li><b>Mindesttempo oben</b> · <i>v</i>² = <i>g</i> · <i>r</i>. Dabei ist <i>r</i> der Radius, auf dem die Kugelmitte läuft.</li><li><b>Rollen kostet Höhe</b> · Ein Teil der Energie steckt in der Drehung. Eine rollende Kugel müsste deshalb aus 2,7 · <i>r</i> starten, ein Körper ohne Drehung und Reibung aus 2,5 · <i>r</i>. Auf zwei Schienen dreht sich die Kugel schneller als in einer Rinne, dann ist es noch etwas mehr.</li><li><b>Steile Rampe</b> · Bei 60° reicht die Haftreibung nicht zum Rollen. Die Kugel rutscht, dreht sich zu langsam und verliert Energie durch Reibung. Erst unten im Looping, wo die Bahn stark drückt, kommt die Drehung nach.</li><li><b>Höhen</b> · Der Maßstab zeigt, wie hoch die Kugel über ihrer tiefsten Stelle liegt.</li>';
  constructor(app) {
    super(); const mein = t => ['loopingzwei', 'loopingeins'].includes(t.modell); this.richteEin(app, { name: 'Loopingbahn', kurz: 'Loopingversuch', modell: 'loopingplatz', mass: [1.07, .56, .44], stamm: ['A316', 5.25, 20.15], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['loopingbahn']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true);
    this.felder = [this.wahl('Bahn', 'art', ['zwei Rampen', 'eine steile Rampe'], i => { this.waehle(i); P(); }),
      ...[0, 1].map(i => ({ art: 'regler', name: 'Starthöhe über der tiefsten Stelle', min: Math.ceil(B[i].unten * 200) / 2, max: Math.floor(B[i].oben * 200) / 2, stufe: .5, lies: () => this.h, stelle: v => { this.h = v; this.lege(); }, text: v => zahl(v, 1) + ' cm', wenn: () => this.art === i })),
      tasten(knopf(() => this.lage === 'oben' ? 'Kugel loslassen' : 'Kugel zurück auf die Rampe', () => this.leer(true), true)),
      this.wahl('Zeit', 'lupe', ['normal', '5-mal langsamer', '25-mal langsamer']), this.wahl('Blick', 'nah', ['ganze Bahn', 'Looping von nah'], i => { this.nah = i; P(); }),
      this.wahl('Spur der Kugel', 'spurAn', ['aus', 'alle 0,02 s']), this.wahl('Kräfte auf die Kugel', 'kraft', ['aus', 'zeigen']),
      { art: 'bild', name: 'Kraft der Bahn auf die Kugel, in Vielfachen der Gewichtskraft', b: 340, h: 118, zeichne: (g, b, h) => this.maleKraft(g, b, h), wenn: () => this.kraft > 0 },
      { art: 'bild', name: 'Deine Versuche', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Bahn', 70], ['Starthöhe / cm', 185], ['Die Kugel …', 285]], this.liste.map(q => [q.art ? 'steil' : 'zwei Rampen', zahl(q.h, 1), ERGEBNIS[q.e]])), wenn: () => this.liste.length > 0 }, { ...tasten(knopf('Tabelle leeren', () => { this.liste = []; })), wenn: () => this.liste.length > 0 }];
  }
  beginne() { Object.assign(this, { art: 0, h: 12, lupe: 0, nah: 0, spurAn: 1, kraft: 0, liste: [] }); this.lege(); }
  waehle(i) { this.art = i; this.h = i ? 20 : 12; this.nah = 0; this.lege(); }
  get B() { return B[this.art]; }
  lege() { this.lage = 'oben'; this.z = neueKugel(this.B, this.h / 100); this.spur = []; this.verlauf = []; this.fertig = false; }
  los() { this.lage = 'los'; Ton.tick(.5); this.app.unruhe(6000); }
  leer(an) { if (!an) return; if (this.lage === 'oben') this.los(); else this.lege(); }
  still() { fliessen(0, 'loopingkugel'); } geschlossen() { super.geschlossen(); this.still(); } raeumeEin() { this.still(); super.raeumeEin(); }
  tipp() {
    const z = this.z, L = this.liste.filter(q => q.art === this.art); if (this.lage === 'hand') return 'Lass los, dann rollt sie.'; if (this.lage === 'oben') return !L.length ? 'Ziehe die Kugel auf der Rampe hoch und lass sie los. Oder stelle die Höhe ein und drücke die Leertaste.' : L.some(q => q.e === 'durch') && L.some(q => q.e === 'ab') ? 'Grenze die kleinste Starthöhe weiter ein. Vergleiche mit deiner Rechnung.' : L.at(-1).e === 'durch' ? 'Sie kam durch. Wie viel tiefer darfst du starten?' : 'Starte höher. Was ändert sich?';
    if (z.ab) return this.lupe ? 'Hier drückt die Bahn nicht mehr. Die Kugel fliegt jetzt eine Parabel.' : 'Die Kugel hat abgehoben, bevor sie oben war. Schau es dir in Zeitlupe an.'; if (z.durch) return 'Geschafft: Sie bleibt auch ganz oben an der Bahn.'; if (z.zurueck) return 'Sie kam nicht einmal auf die Höhe der Kreismitte und rollt zurück. Dabei hebt sie nicht ab.'; return this.lupe && this.art && abs(z.rutscht) > .05 ? 'Achte auf die Striche: Die Kugel dreht sich langsamer, als sie rollen müsste.' : 'Achte auf die Stelle, an der die Kugel die Bahn verlässt.';
  }
  blick() { const w = this.t.ort.g, q = this.B; return this.nah ? { mitte: this.welt(q.X, q.yc, 0), w, a: .16, b: .08, breite: q.Rc * 2 + .16, hoch: q.Rc * 2 + .1, von: .25, bis: 1.6 } : { mitte: this.welt(-.02, this.art ? .27 : .17, 0), w, a: .2, b: .14, breite: 1.02, hoch: this.art ? .58 : .4, von: .5, bis: 2.4 }; }
  maleKraft(g, b, h) { // Verlauf im Looping über dem Weg
    const m = 8, X = t => 30 + (t + .3) / (2 * PI + .6) * (b - 40), Y = v => h - 22 - max(0, v) / m * (h - 32); g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); g.lineWidth = 1; for (const v of [0, 2, 4, 6, 8]) { g.strokeStyle = v ? '#26414e' : '#8fb1bf'; strich(g, 30, Y(v), b - 10, Y(v)); schrift(g, String(v), 20, Y(v), 10.5, '#8fb1bf', 500); } ['unten', 'rechts', 'oben', 'links', 'unten'].forEach((t, i) => schrift(g, t, klemm(X(i * PI / 2), 44, b - 24), h - 9, 10.5, '#8fb1bf', 500));
    g.strokeStyle = '#ff7a5c'; g.lineWidth = 2; g.beginPath(); let an = false; for (const [t, N] of this.verlauf) { if (t < -.3 || t > 2 * PI + .3) { an = false; continue; } an ? g.lineTo(X(t), Y(N)) : g.moveTo(X(t), Y(N)); an = true; } g.stroke(); const e = this.z.ab; if (e) { g.fillStyle = '#ffd05a'; g.beginPath(); g.arc(X(e.w), Y(0), 4.5, 0, 7); g.fill(); schrift(g, 'hebt ab', klemm(X(e.w), 60, b - 40), Y(0) - 13, 11.5, '#ffd05a', 600); }
  }

  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.bahn = [W.gruppe(s => { zweirampen(s); lineal(s, B[0].tief); }), W.gruppe(s => { einerampe(s, false); lineal(s, B[1].tief); })]; T.kugel = KUGELN.map(K => W.gruppe(s => stahlkugel(s, K.r)));
    T.marke = W.gruppe(s => { s.kasten('lkrot', .042, .012, .012, 0, 0, -.001).kasten('lkrot', .03, .0014, .0014, .034, 0, .007); }, LX, .2, LZ);
    const n = 90, punkte = farbe => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.0036, 12, 9), leuchten({ color: farbe }), n); m.raycast = () => {}; m.frustumCulled = false; m.count = 0; g.add(m); return m; }; T.spur = [punkte('#58b9ff'), punkte('#ffb02e')];
    const pfeil = farbe => { const P = new THREE.Group(), m = leuchten({ color: farbe }); g.add(P); const a = W.eben(new THREE.CylinderGeometry(.0016, .0016, 1, 10).translate(0, .5, 0), m, 0, 0, 0, P), b = W.eben(new THREE.ConeGeometry(.0046, .012, 16).translate(0, .006, 0), m, 0, 0, 0, P); a.renderOrder = b.renderOrder = 9; m.depthTest = false; m.transparent = true; return (an, x, y, z, w, l) => { P.visible = an && l > .002; if (!P.visible) return; P.position.set(x, y, z); P.rotation.z = w; const s = max(.0005, l - .011); a.scale.y = s; b.position.y = s; }; }; T.fg = pfeil('#ffd23f'); T.fn = pfeil('#ff5a3c');
    T.fass = new THREE.Group(); g.add(T.fass); this.ziehgriff(T.fass, [.05, .05, .05], [0, 0, 0], () => this.lage === 'oben' ? 'Kugel ziehen und loslassen' : 'Kugel auf die Rampe legen', { entlang: () => [-cos(this.B.a), sin(this.B.a), 0], beginn: () => { if (this.lage !== 'oben') this.lege(); this.lage = 'hand'; return this.h; }, zieh: (d, a) => { this.h = klemm(round((a + d * sin(this.B.a) * 100) * 2) / 2, Math.ceil(this.B.unten * 200) / 2, Math.floor(this.B.oben * 200) / 2); this.z = neueKugel(this.B, this.h / 100); }, lass: () => { if (this.lage === 'hand') this.los(); } }, () => { this.lage = this.lage === 'hand' ? 'oben' : this.lage; this.leer(true); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.fass) return; const q = this.B, z = this.z; if (this.lage !== 'los') { const o = q.ort(z.s); z.x = o.x; z.y = o.y; z.z = o.z; } T.bahn.forEach((n, i) => { n.visible = i === this.art; }); T.kugel.forEach((n, i) => { n.visible = i === this.art; n.position.set(z.x, z.y, z.z); n.rotation.z = z.phi; }); T.fass.position.set(z.x, z.y, z.z); T.marke.position.y = q.tief + this.h / 100;
    const M = new THREE.Matrix4(), n = [0, 0]; for (const [x, y, zz, f] of this.spur) T.spur[f].setMatrixAt(n[f]++, M.makeTranslation(x, y, zz)); T.spur.forEach((m, i) => { m.visible = this.spurAn > 0; m.count = min(n[i], 90); m.instanceMatrix.needsUpdate = true; });
    const an = this.kraft > 0, o = z.art === 'bahn' && q.ort(z.s); T.fg(an, z.x, z.y, z.z + q.K.r + .002, PI, G * 2); T.fn(an && z.art !== 'flug', z.x, z.y, z.z + q.K.r + .002, o ? o.w : 0, G * 2 * min(8, z.art === 'ruht' ? 1 : z.N) * .75);
  }
  aktualisiere(dt) {
    const z = this.z, hier = this.app.steuerung.raum === this.raum; if (this.lage === 'los' && z.art !== 'ruht') {
      let rest = dt / [1, 5, 25][this.lupe]; z.stoss = 0; let laut = 0; while (rest > 0 && z.art !== 'ruht') { const h = min(rest, .0004); rest -= h; rolle(z, this.B, h); if (z.stoss > laut) laut = z.stoss; const o = z.art === 'bahn' && this.B.ort(z.s); if (!z.ab && !this.fertig || z.art === 'bahn' && z.t < 1.2 && !z.ab) if (o?.t !== undefined && this.verlauf.length < 3000) this.verlauf.push([o.t, z.N]); if (z.t >= this.spur.length * .02 && this.spur.length < 90) this.spur.push([z.x, z.y, z.z, z.art === 'flug' && z.ab ? 1 : 0]); }
      if (laut > .1 && hier) Ton.aufprall(min(.7, laut * .35), z.y < .06 ? 900 : 1900); const e = z.ab ? 'ab' : z.durch ? 'durch' : z.zurueck ? 'zurück' : null; if (e && !this.fertig) { this.fertig = true; this.liste.push({ art: this.art, h: this.h, e }); if (this.liste.length > 8) this.liste.shift(); }
    }
    const rollt = this.lage === 'los' && z.art === 'bahn' ? min(.05, abs(z.v) * .018 * sqrt(max(.2, z.N))) : 0; fliessen(hier && rollt > .0015 ? rollt / (this.lupe ? 2 : 1) : 0, 'loopingkugel'); const lebt = this.lage === 'hand' || this.lage === 'los' && z.art !== 'ruht', k = [this.art, this.h, this.lage, this.spurAn, this.kraft].join(); if (lebt || k !== this.stand) { this.stand = k; this.zeige(); } return lebt;
  }
}
