// Seilwellengenerator (3B U8431776) aus A316, Schrank 2, aufgebaut wie auf den eigenen Fotos: Vor einer schwarzen Winkelplatte ist eine
// Schnur gespannt. Links ist sie an den Hebel eines kleinen Gleichstrommotors (12 V) geknotet, rechts läuft sie unter einer Rolle hindurch
// zu einem Kraftmesser. Der Funktionsgenerator S 12 (522 621, A315, Schrank 2) gibt eine langsame Wechselspannung ab. Der Motor dreht
// sich deshalb nicht, er zappelt hin und her. Gerechnet wird die erzwungene Schwingung einer gedämpften Saite. Masse je Meter, Dämpfung
// und Ausschlag des Hebels sind Annahmen, sie wurden an unserer Schnur noch nicht gemessen.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, ring, seiten, quer, tief, strich } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle, buchseOben } from './laborgeraete.js';
import { lage, scheibenrad, zugmesser, hakenBei } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm, leitung, leiste, front, leuchten, stecker } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, sin, cos, sinh, cosh, abs, max, min, sqrt, exp, atan } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const SG = { L: .6, mu: .005, daempf: 9, hebel: .044, hub: .0018, f0: 40 }; // schwingende Länge in m, Masse je Länge in kg/m, Dämpfung in 1/s, Länge des Hebels, Hub bei 12 V und kleiner Frequenz, darüber wird der Motor zu träge
export const tempo = F => sqrt(F / SG.mu), eigen = (n, F) => n * tempo(F) / 2 / SG.L, hub = (f, U) => SG.hub * U / 12 / (1 + (f / SG.f0) ** 2);
export function saite(x, f, F) { // komplexe Auslenkung bei x für die Erregung 1 am Hebel, Knoten an der Rolle: [Re, Im]
  const a = 2 * PI * max(f, .05) / tempo(F), b = -SG.daempf / 2 / tempo(F), S = l => [sin(a * l) * cosh(b * l), cos(a * l) * sinh(b * l)], [p, q] = S(SG.L - x), [u, v] = S(SG.L), n = u * u + v * v; return [(p * u + q * v) / n, (q * u - p * v) / n];
}
export const FORMEN = [[1, 0, 0], [.811, -.0901, .0324], [1.273, .4244, .2546]]; // Sinus, Dreieck, Rechteck: Anteile der ersten, dritten und fünften Teilschwingung

// ---------------------------------------------------------------- Funktionsgenerator S 12: 16 cm × 12 cm × 7 cm, Drehknöpfe und Buchsen oben
const NEIG = atan(.018 / .12), K12 = { fein: [-.055, -.02], bereich: [-.004, -.028], volt: [.05, -.026], form: [-.016, .009] }, BU = { blau: [.022, .008], rot: [.045, .01] }, G2 = PI / 180, WF = v => (-140 + 280 * (v - 1) / 9) * G2, WB = i => (-75 + 50 * i) * G2, WU = u => (-140 + 280 * u / 12) * G2, WO = i => (20 + 45 * i) * G2;
neueMaterialien({
  s12gehaeuse: { color: '#e9ebe8', roughness: .5 }, s12knopf: { color: '#c3c6c6', roughness: .45 }, swplatte: { color: '#131417', roughness: .22 }, swblau: { color: '#1b66b4', roughness: .35, metalness: .35 }, swgold: { color: '#b9a26a', roughness: .3, metalness: .75 }, swrolle: { color: '#efe9d3', roughness: .5 },
  swschnur: { map: () => { const t = leinwand(64, 16, g => { g.fillStyle = '#f1e9e6'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#9c8583'; g.fillRect(0, 0, 18, 16); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, roughness: .8 },
  s12platte: front(1120, 820, '#e6e8e6', [['f / Hz', 330, 120, 30], ['U / V', 1010, 110, 30], ['522 621', 960, 706, 26], ['FUNKTIONSGENERATOR S 12', 850, 744, 26]], g => {
    const P = ([x, z]) => [(x + .075) * 7466, (z + .055) * 7466]; g.fillStyle = '#b4b9bd'; g.beginPath(); g.moveTo(50, 60); g.lineTo(1080, 60); g.lineTo(1080, 580); g.lineTo(50, 580); g.fill(); g.fillStyle = '#23272b'; g.strokeStyle = '#23272b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const skala = (ort, w, texte, r = 92) => { const [x, y] = P(ort); g.font = '600 25px sans-serif'; texte.forEach(([v, t]) => { const a = w(v) - PI / 2; g.beginPath(); g.arc(x + cos(a) * 66, y + sin(a) * 66, 4, 0, 7); g.fill(); if (t) g.fillText(t, x + cos(a) * r, y + sin(a) * r); }); };
    skala(K12.fein, WF, reihe(10).map(i => [i + 1, i % 2 ? String(i + 1) : ''])); skala(K12.bereich, WB, [[0, '×0,1'], [1, '×1'], [2, '×10'], [3, '×100']], 98); skala(K12.volt, WU, reihe(7).map(i => [i * 2, String(i * 2)])); const [x, y] = P(K12.form); g.lineWidth = 4;
    [[0, (u, v) => { g.moveTo(u - 18, v); g.quadraticCurveTo(u - 9, v - 22, u, v); g.quadraticCurveTo(u + 9, v + 22, u + 18, v); }], [1, (u, v) => { g.moveTo(u - 18, v + 9); g.lineTo(u - 6, v - 9); g.lineTo(u + 7, v + 9); g.lineTo(u + 18, v - 9); }], [2, (u, v) => { g.moveTo(u - 18, v + 9); g.lineTo(u - 18, v - 9); g.lineTo(u, v - 9); g.lineTo(u, v + 9); g.lineTo(u + 18, v + 9); g.lineTo(u + 18, v - 9); }]].forEach(([i, z]) => { const a = WO(i) - PI / 2; g.beginPath(); z(x + cos(a) * 96, y + sin(a) * 96); g.stroke(); });
    const [bx, by] = P(BU.blau); strich(g, bx, by - 62, bx, by - 48); strich(g, bx - 15, by - 48, bx + 15, by - 48); g.strokeStyle = '#d1303a'; g.lineWidth = 5; strich(g, 50, 640, 1080, 640); }),
});
const aufPlatte = (s, bau) => lage(s, [0, .0612, 0], [NEIG, 0, 0], bau), knopf12 = s => { s.zyl('s12knopf', .0095, .017, 0, .0085, 0, { r2: .0083, n: 26 }).kasten('schwarz', .0014, .0006, .0085, 0, .0172, -.0042).zyl('s12knopf', .0108, .003, 0, .0015, 0, { n: 26 }); };
export function s12(s, knoepfe = true) {
  const f = new THREE.Shape(); f.moveTo(-.06, .003); f.lineTo(.06, .003); f.lineTo(.06, .0515); f.lineTo(-.06, .0695); f.closePath(); s.dazu('s12gehaeuse', new THREE.ExtrudeGeometry(f, { depth: .156, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 }).translate(0, 0, -.078).rotateY(-PI / 2), 0, 0, 0); for (const u of seiten) for (const v of seiten) s.zyl('schwarz', .006, .004, u * .066, .002, v * .048, { n: 14 });
  aufPlatte(s, s => { s.dazu('s12platte', new THREE.PlaneGeometry(.15, .11), 0, .0022, 0, -PI / 2); for (const [m, [x, z]] of Object.entries(BU)) buchseOben(s, m, x, .002, z); for (const u of seiten) for (const v of seiten) s.zyl('metall', .0026, .0008, u * .0715, .0026, v * .0505, { n: 12 }); if (knoepfe) for (const [x, z] of Object.values(K12)) lage(s, [x, .0022, z], [0, -.6, 0], knopf12); }); s.zyl('schwarz', .004, .02, -.05, .03, -.07, { ...tief, n: 12 });
}

// Drehbare Knöpfe und zwei Stecker für den S 12 in anderen Aufbauten; zurück kommen der Einsteller und die oberen Enden der Stecker
export function s12knoepfe(W, x, z, w) {
  const S = new THREE.Group(), Q = new THREE.Group(); S.position.set(x, .0612, z); S.rotation.y = w; Q.rotation.x = NEIG; S.add(Q); W.g.add(S); const K = Object.fromEntries(Object.entries(K12).map(([n, [u, v]]) => [n, W.gruppe(knopf12, u, .0022, v, Q)]));
  return ({ fein, bereich, U, form = 0 }) => { K.fein.rotation.y = -WF(fein); K.bereich.rotation.y = -WB(bereich); K.volt.rotation.y = -WU(U); K.form.rotation.y = -WO(form); };
}
export const s12stecker = (s, m, x, z, w) => { const [u, v] = BU[m], X = x + u * cos(w) + v * sin(w), Z = z - u * sin(w) + v * cos(w), y = .0632 - v * sin(NEIG); s.dazu(m, rundkasten(.011, .03, .009, .0025), X, y + .016, Z); return [X, y + .03, Z]; };

// ---------------------------------------------------------------- Winkelplatte, Klemmen, Motor
const PX = .13, XH = PX - .33, X0 = XH + SG.hebel, X1 = X0 + SG.L, SY = .14, ZR = .03, ZS = .062, RR = .022, HY = .2, GX = -.42, GZ = .1; // Mitte der Platte, Drehachse des Hebels, linkes und rechtes Ende der schwingenden Schnur, Höhe, Tiefe der Stangen und der Schnur, Rolle, Haken des Kraftmessers, Generator
function winkelplatte(s) { // Mitte bei 0
  s.dazu('swplatte', rundkasten(.72, .012, .16, .004), 0, .006, .01).dazu('swplatte', rundkasten(.68, .22, .008, .002), 0, .122, -.062); for (const [x, y] of [[-.31, .2], [.31, .2], [0, .13], [-.31, .04], [.31, .04]]) s.zyl('chrom', .0035, .0012, x, y, -.0575, { ...tief, n: 14 }); for (const u of seiten) for (const z of [-.04, .07]) s.zyl('chrom', .0055, .0012, u * .325, .0124, z, { n: 18 }).zyl('schwarz', .002, .0014, u * .325, .0125, z, { n: 12 });
}
const klemme = (s, x, nach) => { s.zyl('swblau', .0135, .052, x, .038, ZR, { n: 34 }).zyl('schwarz', .005, .0275, x, .046, ZR, { ...tief, n: 18 }).zyl('chrom', .003, .022, x + nach * .02, .046, ZR, { ...quer, n: 12 }).zyl('metall', .0085, .008, x + nach * .034, .046, ZR, { ...quer, n: 22 }); };
export function hebelmotor(s) { // Drehachse längs z, vorn die Nabe; der Winkel sitzt auf der Stange
  s.kasten('edelstahl', .046, .05, .0016, 0, 0, 0).kasten('edelstahl', .046, .0016, .05, 0, -.0245, -.024).zyl('swgold', .0165, .05, 0, .002, -.0268, { ...tief, n: 40 }).zyl('metall', .0166, .004, 0, .002, -.05, { ...tief, n: 40 }).zyl('messing', .007, .005, 0, 0, .003, { ...tief, n: 26 }); for (const u of seiten) s.zyl('metall', .0022, .0016, u * .016, .017, .0012, { ...tief, n: 12 });
  for (const [m, x] of [['rot', .01], ['blau', -.01]]) s.zyl(m, .0056, .012, x, -.031, -.034, { n: 18 }); s.zyl('metall', .0075, .012, 0, -.031, -.012, { n: 20 });
}
const hebel = s => { s.zyl('alublank', .0095, .012, 0, 0, .0105, { ...tief, n: 34 }).zyl('schwarz', .0022, .0124, 0, 0, .0105, { ...tief, n: 14 }).kasten('edelstahl', .054, .013, .0016, .023, 0, .0115).zyl('schwarz', .0021, .002, SG.hebel, -.001, .0116, { ...tief, n: 14 }); };
const knoten = s => { for (const [x, w] of [[0, .5], [.004, -.5]]) s.dazu('swschnur', new THREE.TorusGeometry(.0046, .0019, 8, 20), x, 0, .001, 0, PI / 2 - w, 0); s.dazu('swschnur', new THREE.SphereGeometry(.0044, 16, 12), .004, 0, .001); }; // sitzt am Loch des Hebels
const rolle = s => { scheibenrad(s, RR, 0, .009, 'swrolle'); s.zyl('metall', .0025, .056, 0, 0, -.004, { ...tief, n: 14 }).kasten('swblau', .024, .024, .028, 0, 0, ZR - ZS).kasten('swblau', .056, .024, .024, .028, 0, ZR - ZS); };
const gestell = s => {
  lage(s, [PX, 0, 0], [0, 0, 0], winkelplatte); klemme(s, XH, -1); klemme(s, X1, 1); s.zyl('edelstahl', .005, SY - .025 - .02, XH, (SY - .025 + .02) / 2, ZR, { n: 24 }).zyl('edelstahl', .005, .46, X1, .25, ZR, { n: 24 }); lage(s, [XH, SY, ZR + .02], [0, 0, 0], hebelmotor); lage(s, [X1, SY + RR + .002, ZS], [0, 0, 0], rolle);
  s.rohr('swschnur', [[X0 - .003, SY + .003, ZS + .003], [X0 - .03, SY + .004, ZS + .012], [XH - .03, SY - .03, ZS + .03], [XH - .06, .06, ZS + .05], [XH - .1, .014, ZS + .075], [XH - .16, .003, ZS + .1]], .0018, 8, 8).rohr('swschnur', [[X1, SY, ZS], [X1 + RR * .75, SY + RR * .36, ZS], [X1 + RR + .0015, SY + RR, ZS], [X1 + RR + .002, HY, ZS]], .0018, 10, 8); // loses Ende; um die Rolle zum Kraftmesser
  stelle(s, GX, GZ, .16, s => s12(s, false)); leiste(s, -.4, -.24, .26); s.dazu('schwarz', rundkasten(.052, .034, .042, .005), -.43, .056, -.24); leitung(s, 'schwarz', [[GX - .05, .03, GZ - .07], [GX - .055, .02, GZ - .1]], [[-.5, .004, -.04], [-.53, .004, -.16]], [[-.457, .052, -.24], [-.478, .046, -.236]]); // Steckernetzteil 12 V
  const [c, d] = [cos(.16), sin(.16)]; for (const [m, x] of [['rot', .01], ['blau', -.01]]) { const [u, v] = BU[m], y = .0632 - v * sin(NEIG), X = GX + u * c + v * d, Z = GZ - u * d + v * c; s.dazu(m, rundkasten(.011, .03, .009, .0025), X, y + .016, Z); s.zyl(m, .0042, .026, XH + x, SY - .047, ZR - .014, { n: 16 }); leitung(s, m, [[X, y + .03, Z], [X + .004, y + .055, Z - .01]], [[X + .07, .14 + x, Z - .05], [XH - .04, .09 + x, ZR + .012]], [[XH + x, SY - .06, ZR - .014], [XH + x, SY - .072, ZR - .013]], .0019); }
};
MODELLE.seilwellenplatz = { baue: gestell, schatten: [.45, .4] };
// So steht das Gerät im Schrank: Platte, darauf quer die lange Stange, links die kurze mit dem Motor
MODELLE.seilwellengenerator = { baue: s => { winkelplatte(s); lage(s, [0, 0, 0], [0, 0, 0], s => { klemme(s, -.33, -1); klemme(s, .315, 1); s.zyl('edelstahl', .005, .1, -.33, .07, ZR, { n: 20 }); lage(s, [-.33, SY, ZR + .02], [0, 0, 0], s => { hebelmotor(s); hebel(s); }); s.zyl('edelstahl', .005, .46, .02, .076, .052, { ...quer, n: 20 }); lage(s, [.315, .092, ZR + .022], [0, 0, 0], s => scheibenrad(s, RR, 0, .009, 'swrolle')); }); s.rohr('swschnur', reihe(30).map(i => [-.12 + .05 * cos(i * .75) + i * .002, .014 + (i % 5) * .0012, .03 + .032 * sin(i * .75)]), .0016, 5, 6); }, laengs: true, schatten: [.35] };
MODELLE.s12 = { baue: s => s12(s), schatten: [.4], blick: .7 };

// ---------------------------------------------------------------- Die schwingende Schnur: ein Schlauch, dessen Punkte jedes Bild neu gesetzt werden
const NS = 120; let bandstoff; const stoff = o => { bandstoff ||= leinwand(64, 16, g => { g.fillStyle = '#f6eeeb'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#a58f8d'; g.fillRect(0, 0, 18, 16); }); bandstoff.wrapS = bandstoff.wrapT = THREE.RepeatWrapping; return leuchten({ map: bandstoff, opacity: o, toneMapped: true, depthWrite: o === 1, side: THREE.DoubleSide }); };
function schnur(W, opacity) {
  const n = 5, p = new Float32Array((NS + 1) * (n + 1) * 3), uv = [], ix = []; for (let k = 0; k <= NS; k++) for (let j = 0; j <= n; j++) { uv.push(k / NS * SG.L / .0055, j / n); if (k < NS && j < n) { const a = k * (n + 1) + j, b = a + n + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = W.eben(g, stoff(opacity), X0, SY, ZS); m.frustumCulled = false; const r = .0019;
  return { m, setze(Y) { for (let k = 0; k <= NS; k++) for (let j = 0; j <= n; j++) { const w = j / n * 2 * PI, o = (k * (n + 1) + j) * 3; p[o] = k / NS * SG.L; p[o + 1] = Y[k] + r * cos(w); p[o + 2] = r * sin(w); } g.attributes.position.needsUpdate = true; } };
}

const KOPIEN = 14, BEREICH = [.1, 1, 10, 100], AUFGABE = ['Eigenfrequenzen', 'Spannkraft und Geschwindigkeit'];
export class Seilwellen extends Messplatz {
  titel = 'Seilwellengenerator';
  wissen = '<li><b>Warum dreht sich der Motor nicht?</b> · Der Funktionsgenerator liefert eine Wechselspannung. Der Gleichstrommotor will mal links-, mal rechtsherum und wippt deshalb mit dem Hebel im Takt der Frequenz.</li><li><b>Stehende Welle</b> · Die Welle läuft zur Rolle, wird dort zurückgeworfen und überlagert sich mit der nächsten. Passen genau <i>n</i> halbe Wellenlängen auf die Schnur, schaukelt sie sich auf.</li><li><b>Wellenlänge</b> · Zwischen Hebel und Rolle liegen 60 cm. Zwei Bäuche sind eine Wellenlänge.</li><li><b>Geschwindigkeit</b> · <i>c</i> = <i>λ</i> · <i>f</i> hängt nur von der Spannkraft und der Masse je Meter ab: <i>c</i> = √(<i>F</i> / <i>μ</i>).</li><li><b>Dreieck und Rechteck</b> · In diesen Schwingungen stecken auch die dreifache und die fünffache Frequenz. Deshalb kann die Schnur auch dann mitschwingen, wenn am Knopf nur ein Drittel der Eigenfrequenz eingestellt ist.</li>';
  constructor(app) {
    super(); const mein = t => ['seilwellengenerator', 's12'].includes(t.modell); this.richteEin(app, { name: 'Seilwellengenerator mit Funktionsgenerator S 12', kurz: 'Seilwellengenerator', modell: 'seilwellenplatz', mass: [1.14, .5, .56], stamm: ['A316', 2.86, 19.1], teile: mein, einzeln: mein, leiste: [-.275, .027, -.24, 1] }); this.t.u = ['seilwellen', 's12']; this.beginne();
    this.felder = [this.wahl('Versuch', 'art', AUFGABE, i => this.stelleArt(i)), tasten(this.schalter), this.wahl('Bereich', 'bereich', ['× 0,1', '× 1', '× 10', '× 100'], i => { this.bereich = i; }), { ...this.regler('Drehknopf f', 'fein', 1, 10, .02, '', 2), text: v => zahl(v, 2) + '  ' + ['× 0,1', '× 1', '× 10', '× 100'][this.bereich] + ' Hz' }, this.regler('Drehknopf U', 'U', 0, 12, .5, 'V', 1), this.wahl('Schwingungsform', 'form', ['Sinus', 'Dreieck', 'Rechteck'], i => { this.form = i; }),
      this.regler('Spannkraft am Kraftmesser', 'F', .5, 5, .1, 'N', 1), this.wahl('Ansicht', 'zeitlupe', ['wie mit bloßem Auge', 'Zeitlupe wie im Stroboskop']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Motor und Hebel', 'Kraftmesser', 'Funktionsgenerator'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      this.regler('Gezählte Bäuche', 'n', 1, 6, 1, ''), tasten(knopf('Messung eintragen', () => { this.liste.push({ F: this.F, n: this.n, f: this.f }); if (this.liste.length > 10) this.liste.shift(); Ton.riegel(); }, false, () => !this.laeuft), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 236, zeichne: (g, b, h) => tabelle(g, b, h, [['F / N', 45], ['Bäuche', 112], ['f / Hz', 190], ['λ / m', 285]], this.liste.map(q => [zahl(q.F, 1), zahl(q.n), zahl(q.f, 1), zahl(2 * SG.L / q.n, 2)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Frequenz über der Zahl der Bäuche', b: 340, h: 190, zeichne: (g, b, h) => { const F = this.liste.at(-1)?.F; diagramm(g, b, h, { x: [0, 6, 'Bäuche n'], y: [0, 120, 'f in Hz'], rand: [40, 14, 14, 30], ny: 6 }, [{ farbe: '#58707e', r: 3, punkte: this.liste.filter(q => q.F !== F).map(q => [q.n, q.f]) }, { farbe: '#ffd05a', punkte: this.liste.filter(q => q.F === F).map(q => [q.n, q.f]) }]); }, wenn: () => !this.art && this.liste.length > 1 },
      { art: 'bild', name: 'Quadrat der Geschwindigkeit c = λ · f über der Spannkraft', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 5, 'F in N'], y: [0, 1200, 'c² in m²/s²'], rand: [50, 14, 14, 30], nx: 5, ny: 6 }, [{ farbe: '#ffd05a', punkte: this.liste.map(q => [q.F, (2 * SG.L / q.n * q.f) ** 2]) }]), wenn: () => this.art === 1 && this.liste.length > 1 }];
  }
  get f() { return this.fein * BEREICH[this.bereich]; }
  beginne() { Object.assign(this, { art: 0, an: false, bereich: 2, fein: 1, U: 6, form: 0, F: 1.5, zeitlupe: 0, nah: 0, n: 1, liste: [], ph: 0 }); this.P = null; this.stand = null; this.zeige(); }
  stelleArt(i) { this.art = i; this.liste = []; if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  leer(an) { if (an) this.an = !this.an; }
  geschlossen() { super.geschlossen(); this.an = false; summen(0, 0, 'seil'); } raeumeEin() { summen(0, 0, 'seil'); super.raeumeEin(); }
  get weite() { let m = 0; if (this.P) for (let k = 0; k <= NS; k++) m = max(m, Math.hypot(...this.P[0][k])); return m; }
  tipp() { return !this.an ? 'Schalte den Funktionsgenerator ein.' : !this.laeuft ? 'Am Deckenterminal fehlt noch der Strom.' : this.U < 1 ? 'Drehe die Spannung am Knopf U hoch.' : this.f < 6 ? 'Der Hebel wippt langsam. Wähle den Bereich × 10 und erhöhe die Frequenz.' : this.weite < 3.2 * hub(this.f, this.U) ? 'Verändere die Frequenz langsam, bis die Schnur weit ausschlägt.' : this.art ? 'Zähle die Bäuche und trage ein. Ändere dann die Spannkraft und suche dieselbe Zahl von Bäuchen.' : 'Hier schwingt die Schnur kräftig. Zähle die Bäuche und trage ein.'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(XH + .03, SY - .005, ZS), w, a: .25, b: .22, breite: .16, hoch: .12, von: .2, bis: .7 } : this.nah === 2 ? { mitte: this.welt(X1 + RR, HY + .11, ZS), w, a: 0, b: .04, breite: .14, hoch: .24, von: .2, bis: .8 } : this.nah === 3 ? { mitte: this.welt(GX, .06, GZ), w, a: .1, b: 1.05, breite: .22, hoch: .17, von: .2, bis: .7 } : { mitte: this.welt(0, .19, 0), w, a: 0, b: .2, breite: 1.12, hoch: .46, von: .5, bis: 1.9 }; }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.seil = schnur(W, 1); T.kopien = reihe(KOPIEN).map(() => schnur(W, .17)); T.hebel = W.gruppe(hebel, XH, SY, ZR + .02); T.knoten = W.gruppe(knoten, X0, SY, ZS); T.zug = zugmesser(W, g, [5]); T.halter = W.gruppe(s => { s.kasten('swblau', .024, .024, .026, 0, 0, 0).kasten('swblau', .02, .012, .02, .02, 0, .012).zyl('metall', .0022, .034, RR + .002, 0, .024, { ...tief, n: 12 }).zyl('metall', .008, .008, -.022, 0, 0, { ...quer, n: 20 }).zyl('metall', .003, .014, -.014, 0, 0, { ...quer, n: 12 }); }, X1, .4, ZR);
    const S = new THREE.Group(); S.position.set(GX, .0612, GZ); S.rotation.set(0, .16, 0); g.add(S); const Q = new THREE.Group(); Q.rotation.x = NEIG; S.add(Q); T.knopf = Object.fromEntries(Object.entries(K12).map(([n, [x, z]]) => [n, W.gruppe(knopf12, x, .0022, z, Q)])); this.griff(g, [.16, .08, .13], [GX, .04, GZ], () => this.an ? 'Funktionsgenerator ausschalten' : 'Funktionsgenerator einschalten', () => { this.an = !this.an; Ton.riegel(); }); this.stand = null; this.zeige();
  }
  wert(k, ph) { const w = FORMEN[this.form]; let y = 0; for (let m = 0; m < 3; m++) if (w[m]) { const [a, b] = this.P[m][k], p = (2 * m + 1) * ph; y += w[m] * (a * sin(p) + b * cos(p)); } return y; } // Auslenkung zur Phase ph
  zeige() {
    const T = this.T; if (!T?.seil) return; if (!this.P) this.P = reihe(3).map(() => reihe(NS + 1).map(() => [0, 0])); const { knopf: K } = T; K.fein.rotation.y = -WF(this.fein); K.bereich.rotation.y = -WB(this.bereich); K.volt.rotation.y = -WU(this.U); K.form.rotation.y = -WO(this.form);
    if (this.zF !== this.F || !T.haengt) { this.zF = this.F; T.haengt = true; const [, y] = T.zug.stelle(5, this.F, [X1 + RR + .002, HY], 0, 1, ZS); T.halter.position.y = y - .003; }
    const auge = !this.zeitlupe && this.f > 7 && this.weite > .0004; T.seil.m.visible = !auge; for (const q of T.kopien) q.m.visible = auge; const ys = ph => reihe(NS + 1).map(k => this.wert(k, ph)); if (auge) T.kopien.forEach((q, i) => q.setze(ys((i + .5) / KOPIEN * 2 * PI))); else T.seil.setze(ys(this.ph)); const y0 = this.wert(0, auge ? this.ph * 1.7 : this.ph); T.hebel.rotation.z = Math.asin(klemm(y0 / SG.hebel, -1, 1)); T.knoten.position.y = SY + y0;
  }
  aktualisiere(dt) {
    const an = this.laeuft, f = this.f, w = FORMEN[this.form], e = 1 - exp(-dt * SG.daempf / 2); let regt = 0; if (!this.P) this.zeige(); const zeiger = [f, this.F, this.U, this.form, an, this.zeitlupe].join(); if (this.stand !== zeiger) { this.stand = zeiger; this.Z = reihe(3).map(m => { const q = f * (2 * m + 1), A = an && w[m] ? hub(q, this.U) : 0; return reihe(NS + 1).map(k => { const [a, b] = saite(k / NS * SG.L, q, this.F); return [A * a, A * b]; }); }); }
    for (let m = 0; m < 3; m++) for (let k = 0; k <= NS; k++) for (let i = 0; i < 2; i++) { const d = (this.Z[m][k][i] - this.P[m][k][i]) * e; this.P[m][k][i] += d; regt = max(regt, abs(d)); }
    this.ph = (this.ph + dt * 2 * PI * (this.zeitlupe ? min(f, .4) : f)) % (2 * PI); summen(an && this.app.steuerung.raum === this.raum ? .012 * this.U / 12 + .001 : 0, max(24, f), 'seil'); const lebt = an || regt > 1e-6; if (lebt) this.zeige(); return lebt;
  }
}
