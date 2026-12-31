// Drehpendel nach Pohl („Vorführgerät für erzwungene Schwingungen“) aus A316, Schrank 2, nach den Fotos und dem Datenblatt der Lehrkraft:
// Kupferrad an einer Spiralfeder, davor der Erregerhebel. Ein Getriebemotor (24 V) bewegt ihn über Exzenter und Schubstange hin und her.
// Hinten läuft das Rad zwischen den Polen eines Elektromagneten (0 bis 20 V, bis 2 A), der bremst über Wirbelströme.
// Beide Ausgänge kommen vom Labornetzgerät TNG 235. Laut Datenblatt: Schwingungsdauer etwa 2 s, Grundplatte 140 mm × 430 mm.
// Annahmen, an unserem Gerät noch nicht gemessen: T = 1,9 s, Reibung ohne Strom, Stärke der Bremse, Drehzahlbereich des Motors.
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, schrift, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { Handuhr, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, leitung, leiste, netzstecker, stecker } from './versuchsaufbau.js';
import { stelle } from './laborgeraete.js';
import { rundkasten } from './moebel.js';
import { diagramm } from './diagramm.js';
import { TNG, tng235, tngzeiger } from './stromwaage.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, sqrt, exp, round, sign } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const PR = { T: 1.9, reib: .055, brems: .85, ohm: 10, teil: PI / 25, exz: .008, arm: .107, voll: 24 }; // Schwingungsdauer in s, Dämpfung ohne Strom in 1/s, Bremse in 1/(s·A²), Spule in Ω, ein Skalenteil (7,2°), Exzenter und Hebelarm in m, größter Ausschlag in Skalenteilen
export const eigen = 2 * PI / PR.T, daempfung = I => PR.reib + PR.brems * I * I, ERREGER = PR.exz / PR.arm / PR.teil; // Ausschlag des Erregers in Skalenteilen
export const resonanz = (f, I) => { const w = 2 * PI * f; return ERREGER * eigen * eigen / hypot(eigen * eigen - w * w, 2 * daempfung(I) * w); };
export const nachlauf = (f, I) => { const w = 2 * PI * f; return atan2(2 * daempfung(I) * w, eigen * eigen - w * w); }; // Phasenverschiebung im Bogenmaß
export const drehzahl = (grob, fein) => .1 + .1 * grob + .006 * (fein - 5); // Umläufe des Motors je Sekunde
export function schwinge(q, dt, f, I) { // q: { phi, v, beta }; Winkel in Skalenteilen, rechts positiv
  const n = max(1, Math.ceil(dt / .002)), h = dt / n, d = daempfung(I); for (let i = 0; i < n; i++) { q.beta += 2 * PI * f * h; q.v += h * (-2 * d * q.v - eigen * eigen * (q.phi - ERREGER * sin(q.beta))); q.phi += h * q.v; } return q;
}
// ---------------------------------------------------------------- Ende der Rechnung

// ---------------------------------------------------------------- Teile; Nullpunkt: senkrecht unter der Radachse, Skala nach vorn (+z)
const Y = .165, RA = .141, RI = .103, MX = .222, EX = .235, EY = .066, ZH = .031, ZS = .046, GELENK = PR.arm; // Achse, Skalenring, Motorkasten, Exzenter, Hebel, Schubstange
const skala = zahlen => leinwand(2048, 2048, (g, b) => {
  const k = b / 2 / RA, m = b / 2; g.fillStyle = '#15161a'; g.fillRect(0, 0, b, b); g.fillStyle = g.strokeStyle = '#f3f3ee'; for (let i = -100; i < 100; i++) { if (abs(i) > 84) continue; const w = i / 2 * PR.teil; g.save(); g.translate(m, m); g.rotate(w); if (i % 2 === 0) { const l = i % 10 ? 0 : .003, d = i % 10 ? .0042 : .0056; g.fillRect(-d / 2 * k, -.1355 * k, d * k, (.0165 + l) * k); if (zahlen && abs(i) <= 40) schrift(g, abs(i / 2), 0, -.1105 * k, i % 10 ? 40 : 50, '#f3f3ee', i % 10 ? 500 : 700); } if (zahlen) g.fillRect(-.0004 * k, -.1066 * k, .0008 * k, (i % 2 ? .0018 : .003) * k); g.restore(); }
});
neueMaterialien({ prskala: { map: () => skala(true), roughness: .6 }, prskalahinten: { map: () => skala(false), roughness: .6 }, prkupfer: { color: '#b9744f', roughness: .42, metalness: .35 }, przeiger: { color: '#e4d38b', roughness: .5 }, prspule: { color: '#c9832a', roughness: .55 }, prnabe: { color: '#ecebe4', roughness: .5 }, preisen: { color: '#33363a', roughness: .55, metalness: .3 }, prfeder: { color: '#2a2d31', roughness: .4, metalness: .5 }, prschild: { map: () => leinwand(256, 96, g => { g.fillStyle = '#d8d6c8'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#4a4a44'; for (const [y, l] of [[22, 190], [44, 150], [66, 170]]) g.fillRect(26, y, l, 7); }), roughness: .6 } });
const flach = (s, m, punkte, d, x, y, z, w = 0) => { const f = new THREE.Shape(punkte.map(p => new THREE.Vector2(...p))); s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false }), x, y, z, 0, 0, w); };
export const radPR = s => { // Kupferrad mit fünf Speichen und doppelter Zeigerspitze, Nullpunkt in der Achse
  const f = new THREE.Shape(); f.absarc(0, 0, .09, 0, 2 * PI, false); for (const i of reihe(5)) { const a0 = PI / 2 + .628 + i * 1.2566, h = r => .0058 / r, l = new THREE.Path(); l.absarc(0, 0, .0605, a0 - .628 + h(.0605), a0 + .628 - h(.0605), false); l.absarc(0, 0, .0245, a0 + .628 - h(.0245), a0 - .628 + h(.0245), true); f.holes.push(l); }
  s.dazu('prkupfer', new THREE.ExtrudeGeometry(f, { depth: .003, bevelEnabled: false, curveSegments: 40 }), 0, 0, 0); for (const [z, d] of [[.003, .0012], [-.0013, .0012]]) { flach(s, 'przeiger', [[0, .0575], [.0055, .068], [.0055, .092], [0, .1025], [-.0055, .092], [-.0055, .068]], d, 0, 0, z); for (const y of [.075, .085]) s.zyl('schwarz', .0016, .0006, 0, y, z > 0 ? z + d : z, { ...tief, n: 12 }); }
  s.zyl('prnabe', .0205, .003, 0, 0, -.002, { ...tief, n: 40 }).zyl('schwarz', .0125, .003, 0, 0, -.004, { ...tief, n: 32 }).zyl('metall', .012, .006, 0, 0, .006, { ...tief, n: 30 }); for (const i of reihe(3)) s.zyl('chrom', .0024, .001, .0075 * cos(i * 2.09 + .5), .0075 * sin(i * 2.09 + .5), -.0058, { ...tief, n: 12 });
};
export const hebelPR = s => { s.kasten('schwarz', .011, .152, .004, 0, -.0325, 0).zyl('schwarz', .0105, .005, 0, 0, 0, { ...tief, n: 26 }).zyl('metall', .0042, .007, 0, 0, .001, { ...tief, n: 18 }).kasten('schwarz', .008, .008, .019, 0, .0405, -.0085).zyl('metall', .0026, .019, 0, -GELENK, .008, { ...tief, n: 14 }); flach(s, 'schwarz', [[-.0055, .043], [.0055, .043], [.0055, .049], [0, .058], [-.0055, .049]], .004, 0, 0, -.002); };
export const scheibePR = s => { s.zyl('schwarz', .033, .006, 0, 0, 0, { ...tief, n: 48 }); flach(s, 'weiss', [[-.0045, .012], [.0045, .012], [.0045, .022], [0, .03], [-.0045, .022]], .0006, 0, 0, .003); s.zyl('metall', .004, .008, 0, 0, .002, { ...tief, n: 16 }); };
const stange = s => s.zyl('metall', .0022, 1, .5, 0, 0, { ...quer, n: 12 }), knopfPR = s => { s.zyl('schwarz', .0085, .016, 0, .008, 0, { n: 28 }).zyl('metall', .007, .0008, 0, .0163, 0, { n: 26 }).kasten('weiss', .0014, .0006, .008, 0, .0167, -.004); };
export function gestellPR(s) {
  s.dazu('hammer', rundkasten(.43, .024, .14, .004), .075, .0185, 0); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .008, .007, .075 + v * .195, .0035, w * .053, { n: 16 });
  s.dazu('prskala', new THREE.RingGeometry(RI, RA, 120), 0, Y, .0002).dazu('prskalahinten', new THREE.RingGeometry(RI, RA, 120), 0, Y, -.0024, 0, PI).dazu('schwarz', new THREE.CylinderGeometry(RA, RA, .0025, 120, 1, true).rotateX(PI / 2), 0, Y, -.0011); s.dazu('schwarz', new THREE.CylinderGeometry(RI, RI, .0025, 120, 1, true).rotateX(PI / 2).scale(-1, 1, 1), 0, Y, -.0011);
  s.kasten('hammer', .16, .036, .012, 0, .0465, .0075).kasten('hammer', .16, .036, .01, 0, .0465, -.0085).kasten('hammer', .052, .125, .01, 0, .0925, -.026).zyl('hammer', .026, .01, 0, .155, -.026, { ...tief, n: 36 }).zyl('chrom', .0045, .064, 0, Y, .001, { ...tief, n: 20 }); for (const v of seiten) s.zyl('chrom', .0032, .0016, v * .066, .054, .0138, { ...tief, n: 16 });
  // Elektromagnet: Die Pole umfassen den Radkranz, die Spule sitzt hinten auf dem Joch
  s.kasten('preisen', .022, .03, .009, 0, .09, .0125).kasten('preisen', .022, .012, .05, 0, .0675, -.008).kasten('preisen', .022, .03, .007, 0, .09, -.0075).kasten('preisen', .02, .062, .02, 0, .084, -.046).kasten('preisen', .022, .01, .04, 0, .112, -.026); s.zyl('prspule', .0195, .036, 0, .087, -.046, { n: 40 }); for (const y of [.068, .106]) s.zyl('schwarz', .0212, .0026, 0, y, -.046, { n: 40 }); s.kasten('hammer', .046, .032, .012, 0, .046, -.052);
  for (const [m, x] of [['rot', -.013], ['blau', .013]]) s.zyl(m, .0058, .006, x, .046, -.06, { ...tief, n: 20 });
  // Motorkasten mit Lüftungslöchern, oben Grob- und Feinregler
  s.dazu('hammer', rundkasten(.094, .1, .076, .011), MX, .0815, -.012); for (const y of [.044, .117]) for (const i of reihe(5)) s.zyl('schwarz', .0036, .0008, MX - .032 + i * .016, y, -.0502, { ...tief, n: 16 }); for (const v of seiten) { s.zyl('prnabe', .0175, .0012, MX + v * .022, .1321, -.012, { n: 36 }); s.zyl(v > 0 ? 'rot' : 'blau', .0055, .006, MX + .049, .075, -.012 + v * .011, { ...quer, n: 18 }); } s.zyl('metall', .005, .02, EX, EY, .032, { ...tief, n: 16 }); flach(s, 'papier', [[0, .0], [.006, .01], [-.006, .01]], .0008, EX, EY + .036, .0262);
  s.dazu('prschild', new THREE.PlaneGeometry(.05, .019), .14, .031, -.055, -PI / 2);
}
MODELLE.pohl = { baue: s => stelle(s, -.075, 0, 0, s => { gestellPR(s); const A = s.basis; const an = (x, y, z, bau) => { s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)); bau(s); s.basis = A; }; an(0, Y, .002, radPR); an(0, Y, ZH, hebelPR); an(EX, EY, .04, scheibePR); for (const v of seiten) an(MX + v * .022, .1326, -.012, knopfPR); s.zyl('metall', .0022, EX, EX / 2, Y - GELENK + .004, ZS, { rz: PI / 2 - .03, n: 12 }).rohr('prfeder', reihe(150).map(i => { const t = i / 149, a = PI / 2 - t * 9 * PI, r = .015 + .027 * t; return [r * cos(a), Y + r * sin(a), .015]; }), .0009, 5); }), schatten: [.4], blick: .8 };

const NG = [-.34, -.05], DX = .06, DZ = .02; // Netzgerät und Drehpendel im Aufbau
MODELLE.pohlplatz = { baue: s => {
  stelle(s, NG[0], NG[1], 0, q => tng235(q)); stelle(s, DX, DZ, 0, gestellPR); leiste(s, -.34, -.27, .24); netzstecker(s, -.34, -.27); leitung(s, 'schwarz', [[-.34, .062, -.27], [-.34, .08, -.262]], [[-.31, .07, -.2]], [[-.3, .04, -.165], [-.3, .04, -.15]], .003); const F = NG[1] + .1;
  const st = (m, x) => stecker(s, m, NG[0] + x, .036, F); // vom Ausgang 1 zum Motor, vom Ausgang 2 zur Bremse, beides hinter dem Drehpendel entlang
  for (const [m, x, i] of [['rot', TNG.rot1, 0], ['blau', TNG.blau1, 1]]) { const z = -.012 + (i ? -1 : 1) * .011 + DZ; s.zyl(m, .0046, .03, DX + MX + .066, .075, z, { ...quer, n: 16 }); leitung(s, m, st(m, x), [[NG[0] + x + .02, .003, F + .07 + i * .012], [-.17 + i * .012, .003, F + .07], [-.165 + i * .01, .003, -.08], [-.1, .003, -.12 - i * .012], [.2, .003, -.125 - i * .012], [.4 + i * .01, .003, -.07]], [[DX + MX + .08, .075, z], [DX + MX + .105, .07, z]]); }
  for (const [m, x, i] of [['rot', TNG.rot2, 0], ['blau', TNG.blau2, 1]]) { const X = DX + (i ? .013 : -.013); s.zyl(m, .0046, .03, X, .046, DZ - .078, { ...tief, n: 16 }); leitung(s, m, st(m, x), [[NG[0] + x + .02, .003, F + .045 + i * .01], [-.185 + i * .008, .003, F + .02], [-.188 + i * .008, .003, -.06], [-.12, .003, -.13 - i * .01], [X - .05, .003, -.15 - i * .01]], [[X, .046, DZ - .09], [X, .04, DZ - .115]]); }
}, schatten: [.45] };

// Spiralfeder als Vierkantband, wird in jedem Bild zwischen Radnabe und Hebel neu gelegt
const NF = 170; function spirale(W, ziel) {
  const p = new Float32Array((NF + 1) * 12), ix = []; for (let k = 0; k < NF; k++) for (let j = 0; j < 4; j++) { const a = k * 4 + j, b = k * 4 + (j + 1) % 4; ix.push(a, b, a + 4, b, b + 4, a + 4); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const m = mat('prfeder', W.raum).clone(); m.side = THREE.DoubleSide; const n = W.eben(g, m, 0, Y, 0, ziel); n.frustumCulled = false; n.renderOrder = 0; let erst = true;
  return (innen, aussen) => { for (let k = 0; k <= NF; k++) { const t = k / NF, a = PI / 2 - innen + ((9 * PI) + innen - aussen) * t, r = .0135 + .0285 * t, c = cos(a), d = sin(a); [[-.0006, .0115], [.0006, .0115], [.0006, .019], [-.0006, .019]].forEach(([u, z], j) => { const o = (k * 4 + j) * 3; p[o] = (r + u) * c; p[o + 1] = (r + u) * d; p[o + 2] = z; }); } g.attributes.position.needsUpdate = true; if (erst) { g.computeVertexNormals(); erst = false; } };
}

const FARBEN = ['#ffd05a', '#6fd0ff', '#8fe08a', '#ff9d7a', '#d7a6ff', '#e8eef2'], U1 = 24;
export class Pohlrad extends Messplatz {
  titel = 'Drehpendel nach Pohl';
  wissen = '<li><b>Erzwungene Schwingung</b> · Der Motor bewegt über Exzenter und Hebel das äußere Ende der Spiralfeder. Der Erreger schlägt nur etwa einen halben Skalenteil weit aus.</li><li><b>Einschwingen</b> · Nach jeder Änderung überlagern sich zuerst zwei Schwingungen. Warte, bis der Ausschlag gleich bleibt. Mit etwas Bremsstrom geht das schneller.</li><li><b>Resonanz</b> · Regt der Motor im Takt der Eigenfrequenz an, führt er in jeder Schwingung Energie zu. Der Ausschlag wächst, bis die Dämpfung genauso viel Energie abgibt.</li><li><b>Phase</b> · Bei langsamem Motor bewegen sich Rad und Erreger zusammen. In Resonanz hinkt das Rad eine Viertelschwingung hinterher, bei schnellem Motor schwingen beide gegeneinander.</li><li><b>Wirbelstrombremse</b> · Kupfer ist nicht magnetisch. Dreht sich das Rad durch das Magnetfeld, entstehen im Kupfer Wirbelströme. Ihr Magnetfeld hemmt die Bewegung. Steht das Rad still, bremst nichts.</li><li><b>Kriechfall</b> · Ist die Bremse stark genug, schwingt das Rad gar nicht mehr. Es kehrt langsam in die Ruhelage zurück.</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'pohl'; this.richteEin(app, { name: 'Drehpendel nach Pohl mit Netzgerät', kurz: 'Drehpendel nach Pohl', modell: 'pohlplatz', mass: [1.0, .33, .56], stamm: ['A316', 5.25, 20.15], teile: mein, einzeln: mein, leiste: [-.225, .027, -.27, 1] }); this.t.u = ['pohl', 'wirbelbremse']; this.uhr = new Handuhr(); this.beginne(); const P = () => this.app.geraeteplatz.passe(true), nur = (f, i) => ({ ...f, wenn: () => this.art === i && (!f.wenn || f.wenn()) });
    this.felder = [this.wahl('Versuch', 'art', ['Resonanz', 'Wirbelstrombremse'], i => this.waehle(i)), tasten(knopf(() => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => { this.an = !this.an; Ton.riegel(); }), knopf(() => this.halt === null ? 'Rad auslenken' : 'Rad loslassen', () => this.lenke(), () => this.art === 1)),
      nur(this.wahl('Motor', 'motor', ['aus', 'an'], i => { this.motor = i; Ton.riegel(); }), 0), nur(this.regler('Motor, Knopf „grob“', 'grob', 0, 10, .1, '', 1), 0), nur(this.regler('Motor, Knopf „fein“', 'fein', 0, 10, .1, '', 1), 0), this.regler('Spannung an der Bremse', 'U', 0, 20, .5, 'V', 1),
      nur(this.regler('Startausschlag', 'start_', 2, 20, 1, 'Skalenteile'), 1), this.wahl('Zeit', 'raffer', ['normal', '4-mal schneller']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Skala', 'Bremse von hinten', 'Netzgerät'], i => { this.nah = i; P(); }), this.wahl('Mitschrieb der beiden Zeiger', 'schrieb', ['aus', 'zeigen']),
      { art: 'bild', name: 'Gelb: Rad, blau: Erreger. Letzte 12 Sekunden', b: 340, h: 150, zeichne: (g, b, h) => { const t = this.zeit, S = this.spur, m = max(4, ...S.map(q => abs(q[1]))); diagramm(g, b, h, { x: [-12, 0, 't in s'], y: [-Math.ceil(m / 4) * 4, Math.ceil(m / 4) * 4, 'Ausschlag'], rand: [40, 14, 14, 28], ny: 4 }, [{ farbe: '#6fd0ff', linie: true, dick: 1.4, punkte: S.map(q => [q[0] - t, q[2]]) }, { farbe: '#ffd05a', linie: true, dick: 1.8, punkte: S.map(q => [q[0] - t, q[1]]) }]); }, wenn: () => this.schrieb === 1 },
      tasten(knopf(() => this.uhr.text(), () => this.stoppe())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] }, this.regler('Gezählte Umläufe oder Schwingungen', 'n', 1, 20, 1, ''),
      nur(this.regler('Abgelesener Ausschlag', 'A', 0, 24, .5, 'Skalenteile', 1), 0), nur(tasten(knopf('Messung eintragen', () => { this.liste.push({ I: this.strom_, f: this.n / this.uhr.t, T: this.uhr.t / this.n, A: this.A }); if (this.liste.length > 40) this.liste.shift(); Ton.riegel(); }, false, () => this.uhr.an || !this.uhr.t), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)), 0),
      nur({ art: 'bild', name: 'Letzte Messungen', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Bremse I / A', 58], ['T / s', 140], ['f / Hz', 208], ['Ausschlag', 288]], this.liste.slice(-8).map(q => [zahl(q.I, 2), zahl(q.T, 2), zahl(q.f, 3), zahl(q.A, 1)])), wenn: () => this.liste.length > 0 }, 0),
      nur({ art: 'bild', name: 'Resonanzkurven', b: 340, h: 230, zeichne: (g, b, h) => this.zeichneKurven(g, b, h), wenn: () => this.liste.length > 0 }, 0), nur({ ...this.wahl('Berechnete Kurven', 'kurve', ['aus', 'einzeichnen']), wenn: () => this.liste.length > 4 }, 0),
      nur(tasten(knopf('Umkehrpunkt rechts notieren', () => this.notiere(), false, () => this.halt !== null || !this.reihen.length), knopf('Alle Reihen löschen', () => { this.reihen = []; }, false, () => !this.reihen.length)), 1),
      nur({ art: 'bild', name: 'Ausschlag an den Umkehrpunkten, in Skalenteilen', b: 340, h: 236, zeichne: (g, b, h) => { const R = this.reihen.slice(-5); tabelle(g, b, h, [['n', 26], ...R.map((r, i) => [zahl(r.I, 2) + ' A', 84 + i * 56])], reihe(max(1, ...R.map(r => r.w.length))).slice(0, 10).map(j => [j, ...R.map(r => r.w[j] === undefined ? '' : zahl(r.w[j], 1))])); }, wenn: () => this.reihen.length > 0 }, 1),
      nur({ art: 'bild', name: 'Ausschlag nach n Schwingungen', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 10, 'n'], y: [0, 20, 'Ausschlag'], rand: [38, 14, 14, 28], nx: 10 }, this.reihen.slice(-5).map((r, i) => ({ farbe: FARBEN[i], punkte: r.w.map((w, j) => [j, w]) }))), wenn: () => this.reihen.some(r => r.w.length > 1) }, 1),
    ];
  }
  beginne() { Object.assign(this, { art: 0, an: false, motor: 0, grob: 2, fein: 5, U: 0, start_: 15, raffer: 0, nah: 0, schrieb: 0, n: 10, A: 5, liste: [], reihen: [], kurve: 0, halt: null, q: { phi: 0, v: 0, beta: 0 }, lauf: 0, Ub: 0, zeit: 0, spur: [] }); if (this.uhr) Object.assign(this.uhr, { t: 0, an: false }); }
  waehle(i) { Object.assign(this, { art: i, motor: 0, halt: null, nah: 0, U: 0, spur: [] }); Object.assign(this.uhr, { t: 0, an: false }); if (this.app.geraeteplatz?.geraet === this) this.app.geraeteplatz.passe(true); }
  get speist() { return this.laeuft; }
  get I() { return this.Ub / PR.ohm; }
  get strom_() { return round(this.I * 20) / 20; }
  leer(an) { if (!an) return; if (this.art) this.lenke(); else this.stoppe(); }
  stoppe() { this.uhr.druecke(); Ton.riegel(); }
  lenke() { if (this.halt === null) { this.halt = this.start_; this.q.v = 0; Ton.rutscht(); } else this.lasse(); }
  lasse() { if (this.halt === null) return; const w = round(abs(this.halt) * 2) / 2; this.halt = null; this.q.v = 0; if (this.art) { this.reihen.push({ I: this.strom_, w: [w] }); if (this.reihen.length > 5) this.reihen.shift(); } this.app.unruhe(3000); }
  notiere() { const R = this.reihen.at(-1); if (!R) return; if (R.w.length < 11) R.w.push(round(max(0, this.q.phi) * 2) / 2); Ton.riegel(); }
  geschlossen() { super.geschlossen(); summen(0, 0, 'pohl'); } raeumeEin() { summen(0, 0, 'pohl'); super.raeumeEin(); }
  tipp() {
    if (this.halt !== null) return this.art ? 'Lass das Rad los und achte auf die Umkehrpunkte rechts.' : 'Lass los und stoppe zehn Schwingungen.'; if (this.an && !this.laeuft) return 'Am Deckenterminal fehlt noch der Strom.';
    if (this.art) { const R = this.reihen.at(-1); return !R ? 'Lenke das Rad aus und lass es los. Zuerst ohne Strom in der Bremse.' : !this.laeuft ? 'Notiere jeden Umkehrpunkt rechts. Schalte danach das Netzgerät ein und bremse mit 4 V.' : this.U < 1 ? 'Stelle eine Spannung an der Bremse ein und lenke wieder gleich weit aus.' : this.U > 17 ? 'So stark gebremst schwingt das Rad nicht mehr. Es kriecht in die Ruhelage.' : 'Vergleiche: Um welchen Faktor nimmt der Ausschlag bei jeder Schwingung ab?'; }
    return !this.an ? 'Ziehe das Rad zur Seite und miss zuerst die Schwingungsdauer ohne Motor. Schalte dann das Netzgerät ein.' : !this.motor ? 'Schalte den Motor ein. Stelle an der Bremse etwa 4 V ein.' : this.liste.length < 3 ? 'Warte, bis der Ausschlag gleich bleibt. Stoppe zehn Umläufe des weißen Pfeils und lies den Ausschlag ab.' : this.liste.length < 7 ? 'Verändere die Drehzahl. Rund um das Maximum brauchst du kleine Schritte mit dem Knopf „fein“.' : 'Miss eine zweite Kurve mit anderer Bremsspannung.';
  }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(DX, Y + .012, DZ), w, a: 0, b: .06, breite: .31, hoch: .29, von: .3, bis: 1.3 } : this.nah === 2 ? { mitte: this.welt(DX + .02, .12, DZ - .04), w, a: PI - .32, b: .2, breite: .4, hoch: .28, von: .35, bis: 1.2 } : this.nah === 3 ? { mitte: this.welt(NG[0], .085, NG[1] + .1), w, a: .1, b: .12, breite: .29, hoch: .15, von: .25, bis: 1 } : { mitte: this.welt(-.06, .13, 0), w, a: .12, b: .2, breite: .98, hoch: .36, von: .5, bis: 1.8 }; }
  zeichneKurven(g, b, h) {
    const S = [...new Set(this.liste.map(q => q.I))].slice(-6), m = max(6, ...this.liste.map(q => q.A)), R = S.map((I, i) => ({ farbe: FARBEN[i], punkte: this.liste.filter(q => q.I === I).map(q => [q.f, q.A]) })); if (this.kurve) S.forEach((I, i) => R.unshift({ farbe: FARBEN[i], linie: true, dick: 1.4, punkte: reihe(221).map(k => { const f = k / 200, a = resonanz(max(f, .001), I); return [f, a > m * 1.15 ? null : a]; }) }));
    diagramm(g, b, h, { x: [0, 1.1, 'f in Hz'], y: [0, Math.ceil(m / 5) * 5, 'Ausschlag'], rand: [38, 18, 14, 28], nx: 11 }, R); S.forEach((I, i) => schrift(g, zahl(I, 2) + ' A', b - 26 - i * 48, 12, 11.5, FARBEN[i], 700));
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, D = new THREE.Group(); D.position.set(DX, 0, DZ); g.add(D); T.rad = W.gruppe(radPR, 0, Y, .002, D); T.hebel = W.gruppe(hebelPR, 0, Y, ZH, D); T.scheibe = W.gruppe(scheibePR, EX, EY, .04, D); T.stift = W.gruppe(s => s.zyl('metall', .0035, .01, 0, 0, 0, { ...tief, n: 16 }), 0, 0, ZS, D); T.stange = W.gruppe(stange, 0, 0, ZS, D); T.feder = spirale(W, D); T.regler = seiten.map(v => W.gruppe(knopfPR, MX + v * .022, .1326, -.012, D)); T.zeiger = tngzeiger(W, ...NG);
    this.ziehgriff(g, [.21, .2, .03], [DX, Y, DZ + .012], () => this.halt === null ? 'Rad auslenken (ziehen)' : 'Rad loslassen', { beginn: () => { const p = this.halt ?? this.q.phi; this.halt = p; return { p, a: null, s: 0 }; }, zieh: ([x, y], [dx, dy], w) => { const a = (u, v) => atan2(u - DX, v - Y); w.a ??= a(x - dx, y - dy); let d = a(x, y) - w.a; d = atan2(sin(d), cos(d)); this.halt = klemm(w.p + d / PR.teil, -21, 21); }, lass: () => { if (this.art && this.halt < 0) this.halt = max(0, this.halt); this.lasse(); } }, () => this.lenke()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.rad) return; const { phi, beta } = this.q, dx = PR.exz * -sin(beta), dy = PR.exz * cos(beta), w = Math.asin(klemm(-dx / GELENK, -1, 1)); T.rad.rotation.z = -phi * PR.teil; T.hebel.rotation.z = -w; T.feder(phi * PR.teil, w); T.scheibe.rotation.z = beta; T.stift.position.set(EX + dx, EY + dy, ZS); // w > 0: Spitze rechts, unteres Ende links
    const a = [-GELENK * sin(w), Y - GELENK * cos(w)], b = [EX + dx, EY + dy], l = hypot(b[0] - a[0], b[1] - a[1]); T.stange.position.set(a[0], a[1], ZS); T.stange.rotation.z = atan2(b[1] - a[1], b[0] - a[0]); T.stange.scale.x = l; T.regler.forEach((n, i) => { n.rotation.y = 2.4 - (i ? this.fein : this.grob) * .48; }); const an = this.laeuft; T.zeiger([an ? U1 / 30 : 0, an && this.motor ? .13 + .012 * this.grob : 0, this.Ub / 30, this.I / 2.5]);
  }
  aktualisiere(dt) {
    const an = this.laeuft, t = dt * (this.raffer ? 4 : 1), soll = an && this.motor ? drehzahl(this.grob, this.fein) : 0; this.lauf += (soll - this.lauf) * (1 - exp(-t / .35)); if (!soll && this.lauf < .01) this.lauf = 0; this.Ub += ((an ? this.U : 0) - this.Ub) * (1 - exp(-dt / .08)); if (abs(this.Ub) < .01 && !an) this.Ub = 0;
    if (this.halt !== null) { this.q.beta += 2 * PI * this.lauf * t; this.q.phi += (this.halt - this.q.phi) * (1 - exp(-dt / .06)); this.q.v = 0; } else schwinge(this.q, t, this.lauf, this.I); this.q.phi = klemm(this.q.phi, -PR.voll, PR.voll);
    if (this.uhr.an) this.uhr.schritt(t); this.zeit += t; this.spur.push([this.zeit, this.q.phi, ERREGER * sin(this.q.beta)]); while (this.spur.length && this.spur[0][0] < this.zeit - 12) this.spur.shift(); summen(this.lauf && this.app.steuerung.raum === this.raum ? .0035 : 0, 70 + 60 * this.lauf, 'pohl');
    const lebt = this.lauf > 0 || this.uhr.an || this.halt !== null || abs(this.q.v) > .004 || abs(this.q.phi - ERREGER * sin(this.q.beta)) > .01; if (lebt || an !== this.war) { this.war = an; this.zeige(); } return lebt;
  }
}
