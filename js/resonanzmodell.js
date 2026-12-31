// Mechanisches Resonanzmodell LEYBOLD 346 55 aus A316, Schrank 2 (rotes und graues Stück), nach der Anleitung und dem Schrankfoto:
// Ein Fahrgestell aus Kunststoff sitzt federnd auf vier Rädern. Ein Motor treibt eine Schwungscheibe mit Unwucht unter einer klaren Haube.
// Mit der Spannung wächst die Drehfrequenz (Kennlinie der Anleitung: 4 V → 11,5 Hz, 12 V → 40 Hz). Nacheinander geraten in Resonanz:
// das Fahrgestell (kippt um die Längsachse), die inneren Enden der Kotflügel, die Antenne, das ganze Modell (rutscht zur Seite), die äußeren Enden.
// Normales Licht zeigt nur verwischte Teile. Im Licht des Stroboskops (movistrob.js, blitzlicht.js) steht die Bewegung oder läuft langsam ab,
// dann lässt sich die Biegung der Bleche einfärben: rot gedehnt, blau gestaucht.
// Annahmen: Lage und Breite der Resonanzen, größte Ausschläge; die Reihenfolge stammt aus der Anleitung.
import * as THREE from 'three';
import { neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, reihe, seiten, schrift, ring } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { stelle, ps2403, psAnzeige, psBuchse, PS } from './laborgeraete.js';
import { werkbank, zahl, klemm, leitung, stecker, leuchten } from './versuchsaufbau.js';
import { steuerkasten, steckerpunkt, handlampe, lampenkabel } from './movistrob.js';
import { strobowerte, blitzfrequenz, strobofelder, blitzAus, blitzSchritt, nachbild, strobogeraete, maleStrobo, imBlitz } from './blitzlicht.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import { verdunkle } from './licht.js';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2, sqrt } = Math, zp = 2 * PI;
// ---------------------------------------------------------------- Rechnung
// Schwinger: 0 Fahrgestell, 1 Kotflügel innen, 2 Antenne, 3 Rutschen, 4 Kotflügel außen; a: Ausschlag in der Resonanz (rad, m, m, m, m)
export const RM = { f: [[14.5, 19.5, 24.5, 29, 33.5], [14, 18.8, 25.3, 28.4, 34.4]], Q: [10, 13, 15, 11, 14], a: [.05, .0085, .028, .0012, .0068], teile: ['Fahrgestell', 'Kotflügel innen', 'Antenne', 'rutscht zur Seite', 'Kotflügel außen'] };
export const motorfrequenz = U => U < 1.1 ? 0 : 3.5625 * U - 2.75; // Kennlinie aus der Anleitung
// Amplitude als Zeiger [re, im], 1 = Resonanz. Die Unwucht zieht mit wachsender Drehzahl stärker (~ f²)
export function antwort(f, f0, Q) { if (f < .4) return [0, 0]; const g = PI * f0 / Q, d = PI * (f * f - f0 * f0) / f, D = g * (f / f0) ** 2, n = g * g + d * d; return [D * g / n, -D * d / n]; }
export function schwinge(A, f, dt, art) { // geht mit der Zeit in den neuen Zustand über
  A.forEach((z, i) => { const f0 = RM.f[art][i], g = PI * f0 / RM.Q[i], d = f < .4 ? 0 : PI * (f * f - f0 * f0) / f, [r, m] = antwort(f, f0, RM.Q[i]), k = exp(-g * dt), x = z[0] - r, y = z[1] - m, c = cos(d * dt), s = sin(d * dt); z[0] = r + k * (x * c + y * s); z[1] = m + k * (y * c - x * s); });
}
export const wert = (z, th) => z[0] * sin(th) + z[1] * cos(th); // Augenblickswert bei der Stellung th der Unwucht
export const biegeform = x => x * x * (6 - 4 * x + x * x) / 3, kruemmung = x => (1 - x) ** 2; // einseitig eingespannter Streifen: Auslenkung und Biegung längs des Streifens, x von 0 (fest) bis 1 (Ende)
// ---------------------------------------------------------------- Formen
neueMaterialien({
  rmrot: { color: '#d5301f', roughness: .42 }, rmgrau: { color: '#9aa79a', roughness: .5 }, rmreifen: { color: '#17181a', roughness: .75 }, rmfelge: { color: '#dcd8cb', roughness: .5 }, rmband: { color: '#b79c6c', roughness: .36, metalness: .06 }, rmgeist: { color: '#a98f63', roughness: .5, transparent: true, opacity: .27, depthWrite: false },
  rmscheibe: { color: '#7d5432', roughness: .8 }, rmhaube: { color: '#dfe8ec', roughness: .08, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }, rmantenne: { color: '#eceae2', roughness: .5 }, rmantgeist: { color: '#eceae2', roughness: .5, transparent: true, opacity: .3, depthWrite: false }, rmmotor: { color: '#d8d9d6', roughness: .5 }, rmwisch: { color: '#b9b2a4', roughness: .5, transparent: true, opacity: .3, depthWrite: false },
});
const umriss = (P, b) => { const f = new THREE.Shape(); P.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(f, { depth: b - .003, bevelEnabled: true, bevelSize: .0014, bevelThickness: .0015, bevelSegments: 2 }).translate(0, 0, -b / 2 + .0015); };
const spiegel = P => [...P, ...[...P].reverse().map(([x, y]) => [-x, y])];
export const RAD = { x: .085, z: .058, r: .0258, b: .012 }, SCHEIBE = { y: .112, r: .0255, u: .0205 }, POST = .0677, KZ = .067, KB = .02, ANT = [.075, .0565, -.004];
export function chassis(s, art = 0) { // schwingender Teil ohne Bleche, Antenne und Scheibe; +x ist die Seite mit der Antenne, Kotflügel bei +z
  const m = art ? 'rmgrau' : 'rmrot'; s.dazu(m, umriss(spiegel([[-.126, .0135], [-.1215, .0245]]), .092)).dazu(m, umriss(spiegel([[-.118, .024], [-.111, .036]]), .078)).dazu(m, umriss(spiegel([[-.1185, .024], [-.1125, .055]]), .036)).dazu(m, umriss(spiegel([[-.024, .024], [-.021, .055]]), .078)).kasten('schwarz', .2, .006, .07, 0, .0125, 0);
  for (const v of seiten) for (const w of seiten) s.zyl('metall', .0025, .024, v * RAD.x, RAD.r, w * .046, { ...tief, n: 12 }); // Achsstummel
  for (const v of seiten) s.kasten('metall', .013, .002, .034, v * RAD.x, .0375, .041).kasten('metall', .013, POST - .037, .002, v * RAD.x, (POST + .037) / 2, .054).kasten('metall', .013, .002, .016, v * RAD.x, POST - .0012, .061).zyl('metall', .0016, .001, v * RAD.x - .003, POST + .0012, KZ - .004, { n: 10 }).zyl('metall', .0016, .001, v * RAD.x + .003, POST + .0012, KZ - .004, { n: 10 });
  s.kasten('metall', .052, .0014, .03, -.037, .0572, 0).kasten('dunkelblech', .02, .034, .034, -.022, .074, 0).zyl('rmmotor', .0165, .034, -.046, .0765, 0, { ...quer, n: 36 }).zyl('schwarz', .0168, .006, -.034, .0765, 0, { ...quer, n: 36 }).zyl('rmmotor', .0125, .004, -.065, .0765, 0, { ...quer, n: 30 }).zyl('metall', .0025, .003, -.0675, .0765, 0, { ...quer, n: 14 }); for (const v of seiten) s.rohr('kupfer', [[-.066, .078, v * .009], [-.074, .072, v * .011], [-.066, .06, v * .012]], .0009, 10, 6);
  s.zyl('metall', .0035, .014, -.004, .0765, 0, { ...quer, n: 16 }).zyl('schwarz', .0098, .004, .001, .0765, 0, { ...quer, n: 28 }).zyl('metall', .0022, .024, .002, SCHEIBE.y, 0, { ...quer, n: 14 }).kasten('dunkelblech', .003, .05, .012, -.0095, .092, 0); // Reibrad und Achse der Scheibe
  const h = SCHEIBE.y, R = .0305, H = (r, d, x) => { const f = new THREE.Shape(); f.moveTo(-r, .056); f.lineTo(-r, h); f.absarc(0, h, r, PI, 0, true); f.lineTo(r, .056); f.closePath(); return new THREE.ShapeGeometry(f, 20).rotateY(PI / 2).translate(x, 0, d); }; s.dazu('rmhaube', H(R, 0, .0165)); const P = [[-R, .056], [-R, h], ...reihe(17).map(i => [-R * cos(PI * i / 16), h + R * sin(PI * i / 16)]), [R, h], [R, .056]], p = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; p.push(-.0115, b, a, .0165, b, a, .0165, d, c, -.0115, b, a, .0165, d, c, -.0115, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); s.dazu('rmhaube', g).dazu('rmhaube', new THREE.SphereGeometry(.011, 20, 10, 0, 2 * PI, 0, PI / 2).rotateZ(-PI / 2), .0165, h, 0);
  for (const v of seiten) s.zyl(v > 0 ? 'rot' : 'schwarz', .0052, .006, -.093, .058, v * .0085, { n: 20 }).zyl('schwarz', .0022, .0064, -.093, .0582, v * .0085, { n: 14 }); s.zyl('schwarz', .004, .0016, ANT[0], ANT[1], ANT[2], { n: 18 });
}
export function raeder(s) { for (const v of seiten) for (const w of seiten) s.dazu('rmreifen', new THREE.TorusGeometry(RAD.r - .0058, .0058, 12, 40), v * RAD.x, RAD.r, w * RAD.z).zyl('rmfelge', RAD.r - .008, .008, v * RAD.x, RAD.r, w * RAD.z, { ...tief, n: 32 }).zyl('metall', .0042, .0105, v * RAD.x, RAD.r, w * RAD.z, { ...tief, n: 16 }); }
export function schwungscheibe(s) { s.zyl('rmscheibe', SCHEIBE.r, .004, 0, 0, 0, { ...quer, n: 56 }).zyl('metall', .0075, .006, 0, 0, 0, { ...quer, n: 28 }).zyl('metall', .003, .011, .001, 0, 0, { ...quer, n: 16 }); }
export function unwucht(s) { s.zyl('chrom', .0042, .009, .0035, -SCHEIBE.u, 0, { ...quer, n: 22 }).kasten('papier', .0005, .013, .0032, .0022, .0145, 0); } // Gewicht am Rand, gegenüber ein weißer Strich
// Kotflügel: vom Pfosten zwei Bögen nach innen (länger) und außen (kürzer). Punkt: [x, y, Normale x, y, Anteil bis zum Ende, Arm]
const bogen = (dx, dy, n, arm, v) => { const r = (dx * dx + dy * dy) / 2 / dy, w = 2 * atan2(dy, dx); return reihe(n + 1).map(i => { const t = w * i / n; return [v * r * sin(t), -r * (1 - cos(t)), v * sin(t), cos(t), i / n, arm]; }); };
export const KOTFLUEGEL = [1, -1].map(v => { const innen = bogen(.0762, .0405, 18, 1, v), aussen = bogen(.065, .0247, 16, 4, -v), P = [...aussen.slice(1).reverse(), ...innen]; return (v > 0 ? P : P.reverse()).map(([x, y, nx, ny, q, arm]) => [x - v * RAD.x, y + POST, nx, ny, q, arm]); });
export const LAENGE = { 1: .0905, 4: .0712 };
class Streifen { // Blechstreifen, dessen Enden schwingen: innen, aussen = Auslenkung in m
  constructor(P, b = KB, d = .0009) { this.P = P; this.b = b; this.d = d; const n = P.length, g = this.g = new THREE.BufferGeometry(), ix = []; for (const a of ['position', 'normal', 'color']) g.setAttribute(a, new THREE.BufferAttribute(new Float32Array(n * 24), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 16), 2)); for (let i = 0; i < n - 1; i++) for (const k of [0, 2, 4, 6]) { const a = 8 * i + k, c = a + 8; ix.push(a, a + 1, c, a + 1, c + 1, c); } g.setIndex(ix); this.setze(0, 0); }
  setze(innen, aussen) {
    const { P, b, d } = this, p = this.g.attributes.position.array, N = this.g.attributes.normal.array, F = this.g.attributes.color.array, Q = P.map(([x, y, nx, ny, q, arm]) => { const a = (arm === 1 ? innen : aussen) * biegeform(q); return [x + nx * a, y + ny * a]; });
    P.forEach(([, , , , q, arm], i) => {
      const A = Q[max(0, i - 1)], B = Q[min(P.length - 1, i + 1)], l = hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l, [x, y] = Q[i], o = i * 24, sp = klemm((arm === 1 ? innen : aussen) / RM.a[arm] * kruemmung(q) * 1.15, -1, 1); // Dehnung der Oberseite: nach oben gebogen heißt oben gestaucht
      const E = [[d, -b / 2], [d, b / 2], [-d, b / 2], [-d, -b / 2], [d, b / 2], [-d, b / 2], [-d, -b / 2], [d, -b / 2]], M = [[nx, ny, 0], [nx, ny, 0], [-nx, -ny, 0], [-nx, -ny, 0], [0, 0, 1], [0, 0, 1], [0, 0, -1], [0, 0, -1]];
      E.forEach(([h, z], k) => { p.set([x + nx * h, y + ny * h, z], o + k * 3); N.set(M[k], o + k * 3); const s = k < 2 || k === 4 || k === 7 ? -sp : sp; F.set(s > 0 ? [.5 + .45 * s, .48 - .42 * s, .42 - .38 * s] : [.5 + .46 * s, .48 + .14 * s, .42 - .56 * s], o + k * 3); });
    }); for (const a of ['position', 'normal', 'color']) this.g.attributes[a].needsUpdate = true;
  }
}
const ANTL = .125, antenne = (w, n = 22) => new THREE.CatmullRomCurve3(reihe(n).map(i => { const q = i / (n - 1), h = q * ANTL; return new THREE.Vector3(ANT[0] + .05 * q * q, ANT[1] + h - .012 * q * q, ANT[2] + w * biegeform(q)); }));
const antennengeo = w => new THREE.TubeGeometry(antenne(w), 28, .0009, 7);
export function resonanzfigur(s, art = 0) { // im Schrank, alles in Ruhe
  chassis(s, art); raeder(s); for (const P of KOTFLUEGEL) { const q = new Streifen(P); q.g.deleteAttribute('color'); s.dazu('rmband', q.g.toNonIndexed(), 0, 0, KZ); } s.dazu('rmantenne', antennengeo(0)); const [x, y, z] = antenne(0).getPoint(1).toArray(); s.zyl('rot', .0014, .006, x, y - .002, z, { n: 10, rz: -.7 }); lage(s, [.0045, SCHEIBE.y, 0], [.5, 0, 0], s => { schwungscheibe(s); unwucht(s); });
}
MODELLE.resonanzrot = { baue: s => resonanzfigur(s, 0), schatten: [.45], blick: .7 }; MODELLE.resonanzgrau = { baue: s => resonanzfigur(s, 1), schatten: [.45], blick: 3.6 };
// ---------------------------------------------------------------- Aufbau
const NX = -.4, NZ = .1, NETZ = [NX + .147, .044, NZ - .262, [1, -.6]], MX = .02, MZ = .03, K = [.45, -.1, -.38], L = [.35, .2, -2.0], NEIG = -.42;
const bei = ([x, z, w], [a, b, c]) => [x + a * cos(w) + c * sin(w), b, z - a * sin(w) + c * cos(w)];
MODELLE.resonanzplatz = { schatten: [.4, .4], baue: s => {
  ps2403(s, NX, NZ, { ohne: [0] }); s.kasten('schwarz', .026, .019, .02, NETZ[0], .035, NETZ[2] - .006); for (const [m, pol, v] of [['leitrot', 'plus', 1], ['leitblau', 'minus', -1]]) { const x = MX - .093, y = .0705, z = MZ + v * .0085; s.zyl(m === 'leitrot' ? 'rot' : 'blau', .0045, .022, x, y + .004, z, { n: 18 }); leitung(s, m, stecker(s, m, ...psBuchse('A', pol, NX, NZ)), [[-.29, .004, .22 + v * .008], [-.19, .004, .15 + v * .01], [-.13, .05, .07 + v * .012]], [[x, y + .015, z], [x - .004, y + .03, z + .002]]); }
  stelle(s, ...K, steuerkasten); stelle(s, ...L, s => handlampe(s, NEIG)); const [x, y, z] = steckerpunkt, [u, v] = lampenkabel(); leitung(s, 'mvknopf', [bei(K, [x, y, z]), bei(K, [x - .005, y - .01, z + .025])], [bei(K, [x - .03, .006, z + .05]), [.43, .006, .2]], [bei(L, u), bei(L, v)], .0042);
} };

export class Resonanzmodell extends Messplatz {
  zieheKabel(dt) { this.stromAus(); return super.zieheKabel(dt); }
  titel = 'Mechanisches Resonanzmodell';
  wissen = '<li><b>Erzwungene Schwingung</b> · Die Unwucht zieht das Modell bei jeder Umdrehung einmal hin und her. Alle Teile werden mit der Drehfrequenz angeregt.</li><li><b>Resonanz</b> · Jedes Teil hat seine eigene Frequenz. Trifft der Motor sie, wächst der Ausschlag stark an. Lange, schwere, weiche Teile sind langsam, kurze und steife schnell. Deshalb kommen die langen inneren Enden der Kotflügel vor den kurzen äußeren an die Reihe.</li><li><b>Im Auto</b> · So entsteht das Klappern bei einer bestimmten Drehzahl. Fachleute suchen solche Stellen auf Prüfständen und verändern Masse, Steifigkeit oder Dämpfung.</li><li><b>Stroboskop</b> · Blitzt die Lampe genau einmal je Umdrehung, scheint alles stillzustehen. Blitzt sie etwas seltener, siehst du die Schwingung wie in Zeitlupe.</li><li><b>Material</b> · Am stärksten wird das Blech an der Einspannung gebogen, nicht am Ende, wo es am weitesten ausschlägt. Dort entstehen bei Dauerbetrieb Risse. Die eine Seite wird gedehnt (rot), die andere gestaucht (blau), im nächsten Augenblick umgekehrt.</li>';
  constructor(app) {
    super(); const mein = t => /^resonanz(rot|grau)$/.test(t.modell) || t.modell === 'movistrob' || t.u?.includes('movistrob'), eigen = t => /^resonanz(rot|grau)$/.test(t.modell); this.richteEin(app, { name: 'Mechanisches Resonanzmodell mit Stroboskop', kurz: 'Resonanzmodell', modell: 'resonanzplatz', mass: [1.18, .36, .62], stamm: ['A316', 5.25, 21.35], teile: eigen, einzeln: mein, leiste: NETZ }); this.t.u = ['resonanzmodell', 'movistrob']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true), licht = () => this.art === 1;
    this.felder = [this.wahl('Versuch', 'art', ['Resonanzen suchen', 'mit dem Stroboskop'], i => { this.waehle(i); P(); }), tasten(knopf(() => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => this.schalte(), true)), this.regler('Spannung am Motor', 'U', 0, 12, .1, 'V', 1), ...strobofelder(this, licht),
      { ...this.wahl('Beanspruchung der Bleche', 'farbe', ['nicht zeigen', 'einfärben']), wenn: licht }, { art: 'bild', name: 'Farben: blau gestaucht, rot gedehnt', b: 340, h: 34, zeichne: (g, b, h) => { const v = g.createLinearGradient(20, 0, b - 20, 0); v.addColorStop(0, '#3a86d6'); v.addColorStop(.5, '#b5b0a4'); v.addColorStop(1, '#e0402c'); g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); g.fillStyle = v; g.fillRect(16, 7, b - 32, 20); schrift(g, 'gestaucht', 52, 17, 12, '#fff', 700); schrift(g, 'entspannt', b / 2, 17, 12, '#1d2226', 700); schrift(g, 'gedehnt', b - 48, 17, 12, '#fff', 700); }, wenn: () => licht() && this.farbe > 0 },
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Modell', 'Kotflügel', 'Schwungscheibe'], i => { this.nah = i; P(); }), this.wahl('Modell', 'stueck', ['rot', 'grau'], i => { this.stueck = i; this.liste = []; }), { ...tasten(knopf('Modell zurückschieben', () => { this.zs = 0; Ton.rutscht(); })), wenn: () => abs(this.zs) > .012 },
      this.wahl('Was schwingt am stärksten?', 'teil', RM.teile), tasten(knopf('Messung eintragen', () => { this.liste.push({ U: this.U, f: this.art && this.blitzt ? this.fb : null, teil: this.teil }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, true, () => !this.an), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerte', b: 340, h: 215, zeichne: (g, b, h) => tabelle(g, b, h, [['U / V', 45], ['f Blitz / Hz', 125], ['stärkste Schwingung', 250]], this.liste.map(q => [zahl(q.U, 1), q.f ? zahl(q.f, 1) : '–', RM.teile[q.teil]])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Blitzfrequenz über der Spannung', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 12, 'U in V'], y: [0, 50, 'f in Hz'], rand: [40, 14, 14, 28] }, [{ farbe: '#ffd05a', punkte: this.liste.filter(q => q.f).map(q => [q.U, q.f]) }]), wenn: () => this.liste.filter(q => q.f).length > 1 }];
  }
  beginne() { Object.assign(this, { art: 0, an: false, U: 3, f: 0, th: 0, stueck: 0, zs: 0, A: reihe(5).map(() => [0, 0]), nah: 1, farbe: 0, teil: 0, liste: [], hell: null, wackel: 0 }, strobowerte(), { bereich: 1, grob: 20 }); }
  waehle(i) { this.art = i; if (!i) { if (this.blitzt) { this.blitzt = false; blitzAus(this); } this.erhelle(); this.farbe = 0; } }
  get fb() { return blitzfrequenz(this); }
  schalte() { this.an = !this.an; Ton.riegel(); this.app.unruhe(2000); }
  leer(an) { if (an) this.schalte(); }
  get dunkelknopf() { return knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.wechsleLicht()); }
  wechsleLicht() { if (this.hell) this.erhelle(); else { this.hell = verdunkle(this.raum, 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); } }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); this.app.unruhe(); }
  still() { this.an = false; this.blitzt = false; blitzAus(this); summen(0, 0, 'resonanz'); } geschlossen() { super.geschlossen(); this.still(); } raeumeEin() { this.still(); super.raeumeEin(); }
  tipp() {
    const i = this.staerkste, s = i >= 0 ? hypot(...this.A[i]) : 0; if (!this.an) return 'Schalte das Netzgerät ein und drehe die Spannung langsam höher.'; if (!this.art) return this.U < 3.5 ? 'Die Scheibe läuft an. Erhöhe die Spannung in kleinen Schritten und schau auf Fahrgestell, Kotflügel und Antenne.' : i === 3 && s > .5 ? 'Das Modell wandert zur Seite. Schieb es danach wieder zurück.' : s > .8 ? 'Hier schwingt ein Teil besonders stark. Welches ist es? Trage es ein.' : 'Zwischen zwei Resonanzen bleibt es ruhiger. Drehe langsam weiter.';
    if (!this.gefragt) return 'Lies die Warnung, bevor du das Stroboskop einschaltest.'; if (!this.blitzt) return 'Stelle zuerst eine Resonanz ein und schalte dann das Movistrob ein.'; const d = abs(this.fb - this.f); return d < .06 ? 'Alles steht still. Drehe jetzt ein wenig weiter: Die Bewegung läuft wie in Zeitlupe.' : d < 1.6 ? this.farbe ? 'Wo ist die Farbe am kräftigsten? Dort wird das Blech am stärksten beansprucht.' : 'Zeitlupe! Färbe jetzt die Beanspruchung der Bleche ein.' : 'Stelle die Blitzfrequenz so ein, dass das Gewicht auf der Schwungscheibe genau einmal erscheint und stillsteht.';
  }
  get staerkste() { let b = -1, w = .12; this.A.forEach((z, i) => { const a = hypot(...z); if (a > w) { w = a; b = i; } }); return b; }
  blick() { const w = this.t.ort.g, s = (x, y, z, a, b, breite, hoch) => ({ mitte: this.welt(x, y, z), w, a, b, breite, hoch, von: .2, bis: 2.2 }), z = MZ + this.zs; return this.nah === 1 ? s(MX + .015, .085, z, -.24, .24, .36, .26) : this.nah === 2 ? s(MX, .055, z + KZ, .05, .4, .33, .18) : this.nah === 3 ? s(MX, .1, z, 1.05, .12, .16, .16) : s(.03, .09, 0, .1, .34, 1.2, .42); }

  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, M = T.modell = new THREE.Group(); M.position.set(MX, 0, MZ); g.add(M); W.gruppe(raeder, 0, 0, 0, M); const C = T.chassis = new THREE.Group(); C.position.y = .034; M.add(C); const I = new THREE.Group(); I.position.y = -.034; C.add(I); T.koerper = [0, 1].map(a => W.gruppe(s => chassis(s, a), 0, 0, 0, I)); T.netz = psAnzeige(W, raum, NX, NZ);
    const D = T.scheibe = new THREE.Group(); D.position.set(.0045, SCHEIBE.y, 0); I.add(D); W.gruppe(schwungscheibe, 0, 0, 0, D); T.gewicht = W.gruppe(unwucht, 0, 0, 0, D); T.nach = reihe(3).map(() => { const N = new THREE.Group(); D.add(N); const teil = (geo, f, x, y) => { const n = W.eben(geo.rotateY(PI / 2), leuchten({ color: f, toneMapped: true }), x, y, 0, N); n.userData.farbe = new THREE.Color(f); }; teil(new THREE.CircleGeometry(.0042, 20), '#d8dbde', .0082, -SCHEIBE.u); teil(new THREE.PlaneGeometry(.0032, .013), '#f4f3ee', .0027, .0145); return N; }); T.wisch = W.gruppe(s => { ring(s, 'rmwisch', SCHEIBE.u, .004, .0045, 0, 0, 0); }, 0, SCHEIBE.y, 0, I); T.wisch.children.forEach(n => { n.geometry.rotateY(PI / 2); });
    const netz = (geo, m, ziel, z = 0) => { const n = new THREE.Mesh(geo, m); n.position.z = z; n.raycast = () => {}; n.frustumCulled = false; ziel.add(n); return n; }; T.farben = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); T.bleche = KOTFLUEGEL.map(P => reihe(5).map(i => { const q = new Streifen(P), fest = !i && netz(q.g, mat('rmband~', raum), I, KZ), geist = netz(q.g, mat('rmgeist~', raum), I, KZ), bunt = !i && netz(q.g, T.farben, I, KZ); geist.renderOrder = 3; return { q, fest, geist, bunt }; }));
    T.antennen = reihe(5).map(i => ({ fest: !i && netz(antennengeo(0), mat('rmantenne~', raum), I), geist: netz(antennengeo(0), mat('rmantgeist~', raum), I) })); strobogeraete(W, g, T, K, L, NEIG);
    this.griff(g, [PS.b, PS.h, PS.t], [NX, .07, NZ - PS.t / 2], () => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => this.schalte()); this.ziehgriff(M, [.27, .1, .11], [0, .06, 0], () => 'Modell auf dem Tisch verschieben', { entlang: [0, 0, 1], beginn: () => this.zs, zieh: (d, a) => { this.zs = klemm(a + d, -.1, .03); } }); this.zeige();
  }
  // Stellung zum Winkel th der Unwucht; ghost: Nummer der Kopie
  stelleBlech(k, th, A) { const T = this.T, i = RM.a[1] * wert(A[1], th), a = RM.a[4] * wert(A[4], th); T.bleche.forEach((B, n) => B[k].q.setze(n ? i * .92 : i, n ? a : a * .93)); }
  zeige() {
    const T = this.T; if (!T?.bleche) return; const A = this.A, b = this.blitzt && !!this.hell, B = b ? this.bilder.filter((q, i) => !i || nachbild(this, this.tb - q.t) > .3).slice(0, 4) : [], S = B[0], laeuft = this.f > .3, wackel = this.wackel, th = S ? S.th : laeuft ? this.f > 7 ? wackel : this.th : this.th, amp = S ? S.A : A; T.koerper.forEach((n, i) => { n.visible = i === this.stueck; });
    T.chassis.rotation.x = RM.a[0] * wert(amp[0], th); T.modell.position.z = MZ + this.zs + RM.a[3] * wert(amp[3], th); T.scheibe.rotation.x = th; const verwischt = !b && this.f > 7; T.gewicht.visible = !verwischt; T.wisch.visible = verwischt;
    T.nach.forEach((N, i) => { const q = B[i + 1]; N.visible = !!q; if (q) { N.rotation.x = q.th - th; N.children.forEach(n => { imBlitz(n.material, n.userData.farbe, this.pegel); n.material.opacity = nachbild(this, this.tb - q.t); }); } });
    const g1 = !b && max(hypot(...A[1]) * RM.a[1], hypot(...A[4]) * RM.a[4]) > .0009, g2 = !b && hypot(...A[2]) * RM.a[2] > .002, bunt = this.art && this.farbe; for (const k of reihe(5)) { const q = th + k * zp / 5, alt = k && B[k]; if (!k || g1) this.stelleBlech(k, q, amp); else if (alt) this.stelleBlech(k, alt.th, alt.A); T.bleche.forEach(M => { const n = M[k]; if (n.fest) { n.fest.visible = !g1 && !bunt; n.bunt.visible = !!bunt; } n.geist.visible = g1 && !(bunt && !k) || !!alt && !bunt; }); const a = T.antennen[k]; if (!k || g2) { const w = RM.a[2] * wert(amp[2], q), N = g2 ? a.geist : a.fest; N.geometry.dispose(); N.geometry = antennengeo(w); } if (a.fest) a.fest.visible = !g2; a.geist.visible = g2; }
    T.farben.color.setScalar(b ? .34 + .12 * this.pegel : 1); T.netz.zeige(this.an, this.U, this.an ? .04 + .009 * this.U : 0, false, [0, 0]); maleStrobo(this, T);
  }
  aktualisiere(dt) {
    const ziel = this.an ? motorfrequenz(this.U) : 0, vor = this.f; this.f += (ziel - this.f) * (1 - exp(-dt / (this.an ? .55 : .9))); if (!ziel && this.f < .25) this.f = 0; this.th += zp * this.f * dt; this.wackel = (this.wackel + zp * .381966) % zp; schwinge(this.A, this.f, dt, this.stueck); const r = hypot(...this.A[3]); if (r > .45 && this.zs > -.1) this.zs -= .011 * r * r * dt;
    for (const a of blitzSchritt(this, dt, this.app.steuerung.raum === this.raum)) this.bilder.unshift({ th: this.th - zp * this.f * a, A: this.A.map(z => [...z]), t: this.tb - a }); this.bilder.length = min(this.bilder.length, 6);
    const hier = this.app.steuerung.raum === this.raum, laut = hier && this.f > 1 ? .005 + .02 * min(1, max(...this.A.map(z => hypot(...z)))) : 0; summen(laut, max(18, this.f * 2), 'resonanz'); const lebt = this.f > 0 || vor > 0 || this.blitzt || this.A.some(z => hypot(...z) > .01), k = [this.an, this.U, this.stueck, this.zs, this.art, this.farbe, this.proMin, this.bereich].join(); if (lebt || k !== this.stand) { this.stand = k; this.zeige(); } return lebt;
  }
}

