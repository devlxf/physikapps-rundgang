// Fadenstrahlrohr in Helmholtz-Spulen: Bestimmung der spezifischen Ladung e/m
// (Fotos aus 111_Quantenmechanik, Geräte PHYWE 06959.00 und 06960.00).
// Spulen und Röhre liegen in A313 im Schrank. Im freien Rundgang mit V aufbauen; in
// der geführten Tour steht der Versuch in A316 auf dem hintersten Tisch neben der Tür
// und läuft dort im Zeitraffer: Terminal herunter, anschließen, dunkel, Strahl, hell.
//
// Flussdichte zwischen den Spulen (n = 154, R = 0,2 m): B = 0,692 mT/A · I.
// Bahnradius: r = √(2 m U / e) / B. Zwischen den Sprossen der Leiter liegen 2 cm; wo
// der Strahl eine trifft, leuchtet sie grün: Durchmesser 4, 6, 8 oder 10 cm.
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { Sammler } from './bau.js';
import { MODELLE, helmholtz, fadenrohr, HELMHOLTZ, ROHR } from './modelle.js';
import { verdunkle, dunkelheit } from './licht.js';
import { flaeche, schrift, strich, lichtfleck, reihe, seiten, bild, tief, quer } from './nachbau.js';
import { sieben } from './roehre.js';
import { Aufbau, stecker, leitung, buchse, drehknopf, leiste, netzstecker, front, leuchten, schein, klemm, zahl, weich, raeumeTisch } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { moebel } from './beweglich.js';
import * as lehr from './lehrmittel.js';

const PI = Math.PI, GRAD = PI / 180, { sin, cos, exp, abs, sqrt, round, hypot } = Math;
export const FADEN = { k: .692e-3, em: 1.7588e11, Rsp: 5.2, radius: (U, I) => sqrt(2 * U / 1.7588e11) / Math.max(1e-9, .692e-3 * abs(I)) }; // T/A, C/kg, Ohm
const SP = { x: .13, z: .1, y: HELMHOLTZ.y }, NG = { x: -.455, z: -.13 }, BG = { x: .46, z: -.12 }, VM = { x: NG.x, y: .111, z: NG.z - .015 }, AM = { x: -.135, y: 0, z: -.215 }, LEISTE = [.16, .036, -.286], ZEIGER = .72; // Lage der Geräte; ZEIGER: Winkel bei 0 und 3

neueMaterialien({
  demoblau: { color: '#22364a', roughness: .42 }, geraeterot: { color: '#b5202a', roughness: .36 }, geraetbeige: { color: '#c9c8bd', roughness: .45 }, kabelgelb: { color: '#e0c21c', roughness: .42 }, kabelgrau: { color: '#9da2a6', roughness: .45 }, kabelrot: { color: '#c1222c', roughness: .42 }, kabelblau: { color: '#2674bd', roughness: .42 },
  demoskala: flaeche(1024, 590, '#f3f1ea', (g, b, h) => { const m = b / .262, x0 = b / 2, y0 = h / 2 + .1 * m; g.strokeStyle = '#17191c'; g.lineWidth = 5; g.beginPath(); g.arc(x0, y0, .132 * m, -PI / 2 - ZEIGER, -PI / 2 + ZEIGER); g.stroke(); for (let i = 0; i <= 60; i++) { const a = -PI / 2 + (i / 30 - 1) * ZEIGER, l = i % 20 ? i % 10 ? i % 2 ? .005 : .008 : .012 : .017; g.lineWidth = i % 10 ? 3 : 8; strich(g, x0 + cos(a) * .132 * m, y0 + sin(a) * .132 * m, x0 + cos(a) * (.132 - l) * m, y0 + sin(a) * (.132 - l) * m); if (i % 20 === 0) schrift(g, i / 20, x0 + cos(a) * .151 * m, y0 + sin(a) * .151 * m, 84, '#17191c', 500); } g.strokeStyle = '#8b8d8e'; g.lineWidth = 10; g.strokeRect(3, 3, b - 6, h - 6); }, { roughness: .4 }),
  schild300: front(560, 76, '#efece2', [['300 V ⎓', 470, 40, 42]], g => { g.fillStyle = '#1b1d20'; g.fillRect(36, 26, 130, 26); g.fillStyle = '#efece2'; g.fillRect(84, 31, 40, 16); }), schild3: front(560, 76, '#efece2', [['3 A ⎓', 480, 40, 42]], g => { g.fillStyle = '#1b1d20'; g.fillRect(36, 26, 130, 26); g.fillStyle = '#efece2'; g.fillRect(70, 31, 40, 16); }),
  fsngfront: front(1184, 384, '#d3d6d8', [['DC', 40, 60, 40, '#2b2e33', 500], ['V', 312, 96, 34], ['mA', 580, 96, 30], ['AC', 700, 60, 40, '#2b2e33', 500], ['0 … 300 V', 400, 214, 24], ['−50 … 0 V', 180, 214, 24], ['6,3 V ~', 890, 330, 26], ['−', 112, 254, 34], ['0', 392, 254, 30], ['+', 672, 254, 34]], (g, b, h) => { g.fillStyle = '#3b3f45'; g.fillRect(0, 0, b, 20); g.fillStyle = '#17131a'; g.fillRect(76, 34, 216, 84); g.fillRect(340, 34, 216, 84); g.fillStyle = '#a9aeb2'; g.fillRect(640, 20, 4, 190); }),
  bgfront: front(800, 340, '#d6d5ca', [['NETZGERÄT', 128, 44, 30, '#8a2420', 800], ['0 … 15 V   0 … 10 A', 150, 82, 20], ['V', 442, 206, 22], ['A', 640, 206, 22], ['−', 560, 262, 32], ['+', 690, 262, 32]], g => { g.fillStyle = '#11150f'; g.fillRect(290, 40, 440, 140); }),
});

// ---------------------------------------------------------------- Aufbau auf dem Tisch
function demogeraet(s, { x, y, z }, schild) { // Demonstrations-Messinstrument: Fuß mit Buchsen, darüber die große Skala
  s.kasten('demoblau', .25, .108, .125, x, y + .057, z).kasten('demoblau', .285, .18, .1, x, y + .204, z).kasten('demoblau', .285, .012, .112, x, y + .291, z).dazu('demoskala', new THREE.PlaneGeometry(.262, .151), x, y + .2, z + .0506); bild(s, schild, .2, .027, x, y + .083, z + .063);
  s.kasten('glasrand', .272, .003, .006, x, y + .2775, z + .053).kasten('glasrand', .272, .003, .006, x, y + .1225, z + .053); for (const v of seiten) s.kasten('glasrand', .003, .158, .006, x + v * .1355, y + .2, z + .053).zyl('hellgrau', .02, .02, x + v * .134, y + .06, z + .01, { ...quer, n: 26 }); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .008, .004, x + v * .105, y + .002, z + w * .045, { n: 12 });
  buchse(s, 'blau', x - .075, y + .03, z + .0625); buchse(s, 'rot', x - .035, y + .03, z + .0625);
}
function aufbau(s) {
  const A = s.basis.clone(); s.basis.makeTranslation(SP.x, 0, SP.z); helmholtz(s, SP.y); fadenrohr(s, SP.y); s.basis = A;
  // Netzgerät der Röhre: rote Seitenteile
  { const { x, z } = NG; s.kasten('netzgrau', .3, .1, .23, x, .058, z).dazu('fsngfront', new THREE.PlaneGeometry(.296, .096), x, .058, z + .1153); for (const v of seiten) { s.kasten('geraeterot', .012, .112, .262, x + v * .156, .057, z).kasten('schwarz', .003, .03, .12, x + v * .1625, .07, z); for (const w of seiten) s.zyl('schwarz', .008, .004, x + v * .13, .004, z + w * .09, { n: 12 }); } for (let i = 0; i < 9; i++) s.kasten('schwarz', .2, .001, .004, x, .1086, z - .08 + i * .012); const V = z + .1155; for (const u of [-.103, -.048]) drehknopf(s, x + u, .051, V, .0095); s.kasten('schwarz', .014, .02, .004, x + .125, .083, V); [['blau', -.12], ['kabelgrau', -.075], ['schwarz', -.05], ['rot', .02], ['gelb', .072], ['gelb', .102]].forEach(([m, u]) => buchse(s, m, x + u, .026, V)); }
  demogeraet(s, VM, 'schild300'); demogeraet(s, AM, 'schild3');
  // Netzgerät der Spulen
  { const { x, z } = BG; s.kasten('geraetbeige', .2, .085, .25, x, .0485, z).kasten('geraetbeige', .206, .091, .012, x, .0485, z + .125).dazu('bgfront', new THREE.PlaneGeometry(.196, .083), x, .0485, z + .1313); for (let i = 0; i < 10; i++) s.kasten('schwarz', .003, .03, .0012, x - .101, .05, z - .09 + i * .009).kasten('schwarz', .003, .03, .0012, x + .101, .05, z - .09 + i * .009); drehknopf(s, x - .07, .034, z + .1313, .009); drehknopf(s, x - .04, .034, z + .1313, .009); buchse(s, 'blau', x + .038, .022, z + .1313); buchse(s, 'rot', x + .07, .022, z + .1313); }
  // Leitungen
  const f = NG.z + .1205, ng = (m, u) => stecker(s, m, NG.x + u, .026, f), e = SP.x - .235, r = (i, m) => stecker(s, m, e, SP.y + sin(i * 1.257) * .014, SP.z + cos(i * 1.257) * .014, -1, .0042), T = .0028;
  leitung(s, 'kabelgelb', ng('kabelgelb', .072), [[-.36, T, .06], [-.27, T, .13], [-.21, .05, .13]], r(0, 'kabelgelb')); leitung(s, 'kabelgelb', ng('kabelgelb', .102), [[-.33, T, .05], [-.24, T, .1], [-.2, .07, .1]], r(1, 'kabelgelb')); leitung(s, 'kabelrot', ng('kabelrot', .02), [[-.42, T, .08], [-.3, T, .2], [-.21, .06, .17]], r(4, 'kabelrot'));
  leitung(s, 'kabelgrau', ng('kabelgrau', -.075), [[-.51, T, .07], [-.38, T, .19], [-.23, .05, .15]], r(3, 'kabelgrau')); leitung(s, 'kabelblau', ng('kabelblau', -.12), [[-.57, T, .08], [-.5, T, .22], [-.32, T, .25], [-.2, .06, .14]], r(2, 'kabelblau'));
  leitung(s, 'kabelblau', stecker(s, 'kabelblau', VM.x - .075, VM.y + .03, VM.z + .067), [[VM.x - .1, .1, .035]], [[NG.x - .12, .042, f + .012], [NG.x - .12, .05, f + .03]]); leitung(s, 'kabelrot', stecker(s, 'kabelrot', VM.x - .035, VM.y + .03, VM.z + .067), [[VM.x + .01, .1, .04]], [[NG.x + .02, .042, f + .012], [NG.x + .02, .05, f + .03]]);
  const v = SP.z + .1, h = SP.z - .1; leitung(s, 'kabelrot', stecker(s, 'kabelrot', BG.x + .07, .022, BG.z + .137), [[BG.x + .07, T, .08], [.42, T, .19], [.25, T, .26]], stecker(s, 'kabelrot', SP.x + .012, .016, v + .041)); leitung(s, 'schwarz', stecker(s, 'schwarz', SP.x - .012, .016, v + .041), [[.09, T, .27], [.02, T, .2], [.03, T, .04]], stecker(s, 'schwarz', SP.x - .012, .016, h - .041, 2));
  leitung(s, 'kabelblau', stecker(s, 'kabelblau', SP.x + .012, .016, h - .041, 2), [[.1, T, -.12], [-.02, T, -.1]], stecker(s, 'kabelblau', AM.x - .035, .03, AM.z + .067)); leitung(s, 'kabelblau', stecker(s, 'kabelblau', AM.x - .075, .03, AM.z + .067), [[-.22, T, -.09], [-.1, T, -.04], [.2, T, -.07], [.36, T, .05], [.45, T, .08]], stecker(s, 'kabelblau', BG.x + .038, .022, BG.z + .137));
  leiste(s, LEISTE[0], LEISTE[2]); for (const [x0, z0, x1] of [[NG.x + .1, NG.z - .115, .076], [BG.x - .04, BG.z - .125, .244]]) { const st = netzstecker(s, x1, LEISTE[2]); leitung(s, 'schwarz', [[x0, .035, z0], [x0, .03, z0 - .02]], x1 < .1 ? [[-.27, .006, -.292], [.0, .006, -.293]] : [[.36, .01, -.29]], st, .0032); }
}
MODELLE.emversuch = { baue: aufbau, schatten: [.24] };

// ---------------------------------------------------------------- Netz eines Strahls, der sich immer wieder ändert
const N = 150, M = 6;
function schlauch(material) { const g = new THREE.BufferGeometry(), ix = [], a = new Float32Array((N + 1) * M * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(a.length), 3)); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * M + j, q = i * M + (j + 1) % M; ix.push(p, q, p + M, q, q + M, p + M); } g.setIndex(ix); const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => {}; return m; }
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
function lege(m, bahn, r) { // bahn: [x, y, z, Helligkeit]
  const p = m.geometry.attributes.position, c = m.geometry.attributes.color; for (let i = 0; i <= N; i++) { const a = bahn[Math.max(0, i - 1)], b = bahn[Math.min(N, i + 1)], [x, y, z, h] = bahn[i]; Z.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); X.set(0, 0, 1).cross(Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); for (let j = 0; j < M; j++) { const w = j / M * 2 * PI, u = cos(w) * r, v = sin(w) * r; p.setXYZ(i * M + j, x + X.x * u + Y.x * v, y + X.y * u + Y.y * v, z + X.z * u + Y.z * v); c.setXYZ(i * M + j, h, h, h); } } p.needsUpdate = c.needsUpdate = true;
}
// Bahn vom Austritt aus der Kanone bis zum Glas, bis zurück zur Kanone oder bis der Strahl zu schwach wird. phi: Drehung der Röhre um ihre Achse
export function bahnkurve(U, I, phi) {
  const r = Math.min(400, FADEN.radius(U, I)), sg = I < 0 ? -1 : 1, q = r * cos(phi), dz = r * sin(phi), o = [ROHR.x, 0, 0], weit = ROHR.r - .003, voll = .75, ort = s => { const t = s / r; return [o[0] + sg * q * (1 - cos(t)), o[1] + q * sin(t), o[2] + dz * t]; }; let ende = voll, grund = 'müde', marke = 0, alt = o;
  for (let s = .002; s < voll; s += .001) { const p = ort(s); if (hypot(...p) > weit) { ende = s; grund = 'glas'; break; } if (s > .03 && hypot(p[0] - ROHR.x, p[1] + .013 * cos(phi)) < .0095 && abs(p[2] + .013 * sin(phi)) < .012) { ende = s; grund = 'kanone'; break; } if (!marke && alt[1] > 0 && p[1] <= 0 && abs(p[2]) < .0075) for (const m of ROHR.marken) if (abs(p[0] - ROHR.x - m) < .0021) marke = m; alt = p; }
  return { r, ende, grund, marke, punkte: reihe(N + 1).map(i => { const s = i / N * ende; return [...ort(s), exp(-s / .34)]; }) };
}

class Fadenstrahlversuch extends Aufbau {
  titel = 'Fadenstrahlrohr: e/m bestimmen'; an = false; U = 200; I = 0; phi = 0; um = false; waerme = 0; werte = []; hell = null; film = null; key = ''; text = ''; zeiger = [0, 0]; B = null; nah = false; naehe = 0;
  constructor(app) {
    super(); this.richteEin(app, { name: 'Fadenstrahlrohr in Helmholtz-Spulen', kurz: 'e/m-Versuch', modell: 'emversuch', mass: [1.2, .41, .62], stamm: ['A316', 6.56, 22.55], leiste: LEISTE, teile: t => ['fadenstrahl', 'helmholtz'].includes(t.modell) || /^(Fadenstrahlrohr|Helmholtz-Spulenpaar)/.test(t.n), einzeln: t => t.modell === 'fadenstrahl' || t.modell === 'helmholtz' }); app.fadenstrahl = this;
    this.felder = [
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Netzgeräte (P)', text: () => this.an ? 'Netzgeräte aus' : 'Netzgeräte ein', tun: () => this.schalte() }, { titel: 'Licht und Rollos (L)', text: () => this.hell ? 'Raum erhellen' : 'Raum abdunkeln', tun: () => this.hell ? this.erhelle() : this.verdunkle() }] },
      { art: 'regler', name: 'Beschleunigungsspannung U', min: 0, max: 300, stufe: 5, lies: () => this.U, stelle: v => { this.U = v; }, text: v => zahl(v) + ' V' },
      { art: 'regler', name: 'Spulenstrom I', min: 0, max: 3, stufe: .02, lies: () => this.I, stelle: v => { this.I = v; }, text: v => zahl(v, 2) + ' A' },
      { art: 'regler', name: 'Röhre um ihre Achse drehen', min: -60, max: 60, stufe: 2, sprung: 10, lies: () => this.phi, stelle: v => { this.phi = v; }, text: v => zahl(v) + '°' },
      { art: 'wahl', name: 'Blick', werte: ['ganzer Aufbau', 'nah an der Röhre'], lies: () => this.nah ? 1 : 0, stelle: i => { this.nah = !!i; } },
      { art: 'wahl', name: 'Anschlüsse der Spulen', werte: ['wie gesteckt', 'umgepolt'], lies: () => this.um ? 1 : 0, stelle: i => { this.um = !!i; Ton.rad(); } },
      { art: 'werte', liste: [['Leuchtende Marke', () => this.sichtbar && this.bahn?.marke ? zahl(this.bahn.marke * 100) + ' cm Durchmesser' : '–'], ['Notierte Messwerte', () => String(this.werte.length)]] },
      { art: 'knoepfe', liste: [{ text: () => 'Wert notieren', titel: 'Spannung, Stromstärke und Durchmesser notieren (M)', tun: () => this.notiere(), fest: () => !(this.sichtbar && this.bahn?.marke) }, { text: () => 'Tabelle leeren', tun: () => { this.werte = []; }, fest: () => !this.werte.length }] },
      { art: 'bild', name: 'Notierte Messwerte: Spannung über dem Quadrat der Stromstärke', b: 340, h: 190, zeichne: (g, b, h) => this.diagramm(g, b, h), wenn: () => this.werte.length > 0 },
    ];
    this.paare = [[2.45, 0], [5.6, PI]].map(([z, g]) => ({ g, T: [10.93, 11.73].map(x => moebel.find(T => T.raum === 'A313' && T.plan.x === x && T.plan.z === z)) })); // Labortische in A313, von denen je zwei eine große Fläche bilden
    this.extra = { text: () => 'Abbauen', titel: 'Alles zurück in die Schränke', tun: () => this.abbauen() }; this.tasten = { KeyP: () => this.schalte(), KeyL: () => this.hell ? this.erhelle() : this.verdunkle(), KeyM: () => this.notiere() };
  }
  // In A313 steht der Versuch mitten auf den beiden zusammengestellten Labortischen und zeigt zum breiten Gang
  baueAuf(q = null) {
    const a = this.app, t = this.t; if (!this.frei || t.draussen || a.steuerung.raum !== 'A313') return super.baueAuf(q); const leer = T => T && T.raum === 'A313' && !T.oben.length && !lehr.draussen().some(k => k !== t && k !== q && k.ort?.rt === T);
    const abstand = ({T:[A,B]}) => Math.hypot((A.x+B.x)/2-a.steuerung.x,(A.z+B.z)/2-a.steuerung.z);
    const paare = this.amSchrank ? [...this.paare].sort((p,q)=>abstand(p)-abstand(q)) : this.paare;
    const passt = ({ T: [A, B] }) => A && B && abs(hypot(A.x - B.x, A.z - B.z) - .8) < .03 && abs(sin(A.w - B.w)) < .03;
    // Steht auf beiden Tischpaaren etwas, weicht ein Vorführversuch. Was jemand selbst abgestellt hat, bleibt stehen
    const raeumbar = T => lehr.draussen().every(k => k.ort?.rt !== T || k === t || k === q || (k.geraet?.t === k && k.geraet.abbauen));
    let P = paare.find(p => passt(p) && p.T.every(leer)); if (!P && (P = paare.find(p => passt(p) && p.T.every(raeumbar)))) { for (const T of P.T) raeumeTisch(a, T, t, [q]); if (!P.T.every(leer)) P = null; } if (!P) return super.baueAuf(q);
    if (q?.draussen) { lehr.legeZurueck(q); lehr.gibGriffFrei(q); } const [A, B] = P.T, g = P.g + A.w - A.plan.dreh * GRAD; this.beginne();
    return this.stelleAuf({ raum: 'A313', x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, y: A.y + A.flaechen[0].h1 + .002, g, rt: A }, .45, () => { this.verbinde(2.6); if (a.steuerung.aktiv && a.steuerung.raum === t.raum) a.geraeteplatz.oeffne(this); });
  }
  wissen = '<li><b>Geschwindigkeit:</b> Die Elektronen durchlaufen die Spannung <i>U</i>. Wie ändert sich der Kreis, wenn du nur <i>U</i> vergrößerst, und warum?</li><li><b>Magnetfeld:</b> Die Lorentzkraft wirkt als Zentripetalkraft. Verdopple den Spulenstrom: Was geschieht mit dem Radius?</li><li><b>Messen:</b> Stelle so ein, dass der Strahl genau eine Marke der Leiter trifft, dann leuchtet sie grün. Ihr Abstand zur Kanone ist der Durchmesser: 4, 6, 8 oder 10 cm.</li><li><b>Auswerten:</b> Für die Flussdichte dieser Spulen gilt <i>B</i> = 0,692 mT/A · <i>I</i>. Mit <i>e</i>/<i>m</i> = 2 <i>U</i> / (<i>B</i>² <i>r</i>²) liefert jeder Messwert die spezifische Ladung. Im Diagramm liegen Werte mit gleichem Durchmesser auf einer Geraden.</li><li><b>Schraubenbahn:</b> Drehe die Röhre. Welcher Teil der Geschwindigkeit wird jetzt nicht mehr abgelenkt?</li>';
  tipp() {
    if (this.anschluss && this.steck === 1 && !this.anschluss.S.ein) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (!this.an) return 'Schalte die Netzgeräte ein. Die Kathode muss kurz aufheizen.'; if (this.dunkel < .6) return 'Der Strahl leuchtet nur schwach. Dunkle den Raum ab.'; if (this.U < 90) return 'Erhöhe die Spannung: Erst schnelle Elektronen bringen das Gas in der Röhre zum Leuchten.';
    if (this.I < .1) return 'Der Strahl läuft gerade nach oben. Schalte jetzt mit dem Spulenstrom das Magnetfeld zu.'; if (this.um) return 'Jetzt wird der Strahl zur anderen Seite abgelenkt. Warum?'; if (abs(this.phi) > 3) return 'Steht der Strahl schräg zum Magnetfeld, entsteht eine Schraubenbahn.'; if (this.bahn?.marke) return 'Der Strahl trifft eine Marke. Notiere die Werte (M) und suche die nächste Einstellung.'; return this.bahn?.grund === 'glas' ? 'Der Strahl trifft das Glas. Mehr Spulenstrom macht den Kreis kleiner.' : 'Ändere Spannung oder Spulenstrom langsam, bis der Strahl eine Marke der Leiter trifft.';
  }

  // ------------------------------------------------------------ Zeiger, Ziffern, Strahl
  baueTeile(g, k, raum) {
    const S = this.B = {}, basis = new THREE.PlaneGeometry(1, 1), eben = (b, h, x, y, z, m, liegt) => { const n = new THREE.Mesh(basis, m); n.scale.set(b, h, 1); n.position.set(x, y, z); if (liegt) n.rotation.x = -PI / 2; n.raycast = () => {}; g.add(n); return n; };
    S.zeiger = [VM, AM].map(({ x, y, z }) => { const s = new Sammler(raum), h = new THREE.Group(); s.kasten('schwarz', .0026, .096, .0008, 0, .087, 0).fertig(h, n => mat(n + '~', raum)); h.position.set(x, y + .1, z + .0528); g.add(h); k.userData.netze.push(...h.children); return h; });
    this.tafel ||= [leinwand(520, 100, () => {}), leinwand(440, 140, () => {})]; S.zahlen = [eben(.124, .0215, NG.x - .069, .0872, NG.z + .1157, leuchten({ map: this.tafel[0], opacity: 1 })), eben(.1078, .0342, BG.x + .0269, .0633, BG.z + .1317, leuchten({ map: this.tafel[1], opacity: 1 }))]; this.text = '';
    S.licht = [eben(.5, .42, NG.x + .02, .0016, .1, schein({ map: lichtfleck(), color: '#ff2a12', polygonOffset: true, polygonOffsetFactor: -2 }), true), eben(.42, .36, BG.x - .01, .0016, .13, schein({ map: lichtfleck(), color: '#46ff2a', polygonOffset: true, polygonOffsetFactor: -2 }), true)];
    const R = S.rohr = new THREE.Group(); R.position.set(SP.x, SP.y, SP.z); g.add(R); S.kern = schlauch(schein({ color: '#8f93ff', vertexColors: true, side: THREE.DoubleSide })); S.hof = schlauch(schein({ color: '#3a2cff', vertexColors: true, side: THREE.DoubleSide })); S.weit = schlauch(schein({ color: '#1d10c8', vertexColors: true, side: THREE.DoubleSide })); R.add(S.weit, S.hof, S.kern);
    const punkt = (farbe, r) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: lichtfleck(), color: farbe, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); m.scale.set(r, r, 1); m.renderOrder = 4; m.raycast = () => {}; R.add(m); return m; }; S.marke = punkt('#5dffb0', .02); S.glut = punkt('#ff7a2a', .03); S.glut.position.set(ROHR.x - .012, -.014, 0); S.treff = punkt('#5a55ff', .03); S.kolben = punkt('#2a1cff', .24); this.key = '';
    this.griff(g, [.34, .13, .3], [NG.x, .07, NG.z], () => this.an ? 'Netzgeräte ausschalten' : 'Netzgeräte einschalten', () => this.schalte()); this.griff(g, [.22, .1, .3], [BG.x, .05, BG.z], () => 'Spulenstrom ' + (this.um ? 'zurückpolen' : 'umpolen'), () => { this.um = !this.um; Ton.rad(); }); this.griff(g, [.46, .09, .09], [SP.x, SP.y, SP.z], () => 'Röhre drehen', () => { this.phi = this.phi >= 40 ? 0 : this.phi + 20; Ton.rad(); });
  }
  get dunkel() { return dunkelheit(this.raum); }
  get speist() { return this.an && this.strom; }
  get sichtbar() { return this.speist && this.waerme > .6 && this.U >= 90 && this.dunkel > .5; }
  zeige(dt) {
    const S = this.B, ein = this.speist, D = this.dunkel, eile = this.app.tour?.laeuft ? 6 : 1; let neu = false; const ziel = ein ? 1 : 0; if (this.waerme !== ziel) { this.waerme = klemm(this.waerme + Math.sign(ziel - this.waerme) * dt * eile / (ein ? 2.6 : 1.2), 0, 1); neu = true; }
    const soll = [ein ? this.U / 100 : 0, ein ? this.I : 0]; soll.forEach((v, i) => { const d = v - this.zeiger[i]; if (abs(d) > 1e-4) { this.zeiger[i] = abs(d) < .003 ? v : this.zeiger[i] + d * (1 - exp(-dt * 11)); neu = true; } S.zeiger[i].rotation.z = -(klemm(this.zeiger[i], -.05, 3.08) / 1.5 - 1) * ZEIGER; }); // Zeiger folgen gedämpft
    const Ie = this.waerme * klemm((this.U - 20) / 220, 0, 1) * 9, t = ein ? [zahl(this.U).padStart(3, '0'), zahl(Ie).padStart(3, '0'), (this.I * FADEN.Rsp).toFixed(1).padStart(4, '0'), this.I.toFixed(1).padStart(4, '0')].join('|') : 'aus';
    if (t !== this.text) { this.text = t; neu = true; const [a, b] = this.tafel, w = ein ? t.split('|') : [], g = a.image.getContext('2d'), h = b.image.getContext('2d'); g.fillStyle = '#17131a'; g.fillRect(0, 0, 520, 100); h.fillStyle = '#11150f'; h.fillRect(0, 0, 440, 140); if (ein) { sieben(g, w[0], 36, 84, 66, '#ff5a22', '#2a1614'); sieben(g, w[1], 324, 84, 66, '#ff5a22', '#2a1614'); sieben(h, w[2], 26, 108, 74, '#7dff3c', '#16240f'); sieben(h, w[3], 236, 108, 74, '#7dff3c', '#16240f'); } a.needsUpdate = b.needsUpdate = true; for (const l of S.licht) l.visible = ein; }
    // Bahn neu legen, wenn sich etwas geändert hat; die Helligkeit folgt der Dunkelheit im Raum
    const I = this.um ? -this.I : this.I, key = [this.U, I, this.phi].join(); if (key !== this.key) { this.key = key; const b = this.bahn = bahnkurve(Math.max(4, this.U), I, this.phi * GRAD); lege(S.kern, b.punkte, .001); lege(S.hof, b.punkte, .0028); lege(S.weit, b.punkte, .0068); S.marke.position.set(ROHR.x + b.marke, 0, .002); S.treff.position.set(...b.punkte[N]); S.rohr.position.set(SP.x, SP.y, SP.z); neu = true; }
    const H = weich((this.waerme - .45) / .5) * weich((this.U - 45) / 90), sicht = .05 + .95 * weich((D - .15) / .7), key2 = [H.toFixed(3), sicht.toFixed(3), this.waerme.toFixed(2)].join(); if (key2 !== this.key2 || neu) { this.key2 = key2; neu = true; for (const [m, a] of [[S.kern, 1], [S.hof, .5], [S.weit, .3]]) { m.visible = H > .004; m.material.opacity = a * H * sicht; } S.marke.visible = !!this.bahn.marke && H > .05; S.marke.material.opacity = H * sicht; S.treff.visible = this.bahn.grund === 'glas' && H > .05; S.treff.material.opacity = .7 * H * sicht * this.bahn.punkte[N][3]; S.kolben.visible = H > .02; S.kolben.material.opacity = .16 * H * sicht; S.glut.visible = this.waerme > .1; S.glut.material.opacity = this.waerme * (.2 + .6 * sicht); S.licht[0].material.opacity = .26 * sicht; S.licht[1].material.opacity = .22 * sicht; } return neu;
  }

  // ------------------------------------------------------------ Bedienen
  beginne() { Object.assign(this, { an: false, U: 200, I: 0, phi: 0, um: false, waerme: 0, werte: [], key: '', zeiger: [0, 0] }); }
  schalte(an = !this.an) { if (an === this.an) return; this.an = an; Ton.lampe(); this.app.unruhe(); }
  verdunkle(eile = 0) { if (this.hell) return; this.nah = true; this.hell = verdunkle(this.raum, eile); Ton.lampe(); Ton.rollo(eile || 2); this.app.unruhe(); }
  erhelle(eile = 0) { this.nah = false; if (!this.hell) return; this.hell(eile); this.hell = null; Ton.lampe(); Ton.rollo(eile || 2); this.app.unruhe(); }
  blick() { const e = weich(this.naehe), m = (a, b) => a + (b - a) * e; return { mitte: this.welt(m(.02, SP.x), m(.19, SP.y - .01), m(.04, SP.z)), w: this.t.ort.g, a: 0, b: .32, breite: m(1.02, .5), hoch: m(.5, .3), von: m(.45, .35) }; } // im Dunkeln näher an die Röhre
  notiere() { if (this.sichtbar && this.bahn?.marke) this.werte.push({ U: round(this.U / 5) * 5, I: round(this.I * 50) / 50, d: round(this.bahn.marke * 100) }); }
  diagramm(g, b, h) { // U über I²: Werte mit gleichem Durchmesser liegen auf einer Geraden durch den Ursprung
    const W = this.werte, x0 = 40, x1 = b - 12, y1 = 24, y0 = h - 26, bis = [2, 4, 6, 9].find(v => W.every(w => w.I ** 2 <= v)) || 9, Xx = v => x0 + (x1 - x0) * v / bis, Yy = v => y0 - (y0 - y1) * v / 300, F = { 4: '#ffb35c', 6: '#7dff9c', 8: '#7cc7ff', 10: '#d79bff' }; g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); g.lineWidth = 1; for (let v = 0; v <= 300; v += 100) { g.strokeStyle = v ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, x0, Yy(v), x1, Yy(v)); schrift(g, v, x0 - 6, Yy(v), 11, '#b9bcb8', 500, 'right'); } for (const i of reihe(5)) { const v = bis * i / 4; g.strokeStyle = i ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, Xx(v), y1, Xx(v), y0); if (i && i < 4) schrift(g, zahl(v, bis % 4 ? 2 : 1), Xx(v), h - 13, 11, '#b9bcb8', 500); }
    schrift(g, 'U in V', x0 + 4, 12, 11, '#b9bcb8', 500, 'left'); schrift(g, 'I² in A²', x1, h - 13, 11, '#b9bcb8', 500, 'right'); [...new Set(W.map(w => w.d))].sort((p, q) => p - q).forEach((d, i) => { g.fillStyle = F[d]; g.beginPath(); g.arc(b - 176 + i * 44, 12, 3.4, 0, 7); g.fill(); schrift(g, d + ' cm', b - 169 + i * 44, 12, 11, '#b9bcb8', 500, 'left'); });
    for (const w of W) { g.strokeStyle = F[w.d]; g.lineWidth = 2; const x = Xx(w.I ** 2), y = Yy(w.U); strich(g, x - 4, y - 4, x + 4, y + 4); strich(g, x - 4, y + 4, x + 4, y - 4); }
  }

  // ------------------------------------------------------------ Führung: alles im Zeitraffer
  // anschluss: Terminal herunter, Stecker hinein, Netzgeräte an. strahl: dunkel, Strom hochdrehen, wieder hell, Terminal hinauf
  zeigeVor(was) { if (!this.t.draussen || !this.B) return; if (was === 'anschluss') { this.beginne(); this.U = 220; this.verbinde(1.5); this.film = { t: 0, was }; } else { this.schalte(true); this.film = { t: 0, was, soll: [[.25, () => this.verdunkle(1)], [4.1, () => this.erhelle(1)], [4.9, () => { this.schalte(false); this.loese(1.6); }]] }; } }
  spiele(dt) {
    const F = this.film, tour = this.app.tour; if (!tour?.laeuft) { this.film = null; this.erhelle(); return; } if (tour.stand?.pause) return; F.t += dt; if (F.was === 'anschluss') { if (this.steck === 1 && !this.an) this.schalte(true); return; }
    while (F.soll.length && F.t >= F.soll[0][0]) F.soll.shift()[1](); this.I = 1.807 * weich((F.t - 1.35) / 1.5); if (!F.soll.length) this.film = null; // erst gerade nach oben, dann immer enger bis zum Kreis
  }
  schritt(dt) { const neu = this.pflege(dt); if (neu === null) return false; if (this.film) this.spiele(dt); const z = this.nah ? 1 : 0, P = this.app.geraeteplatz; if (this.naehe !== z) { this.naehe = klemm(this.naehe + Math.sign(z - this.naehe) * dt / .9, 0, 1); if (P.geraet === this) P.passe(); } return (this.zeige(Math.min(dt, .1)) || neu || !!this.film) && this.app.steuerung.raum === this.raum; }
}
let versuch = null;
export function baueFadenstrahl(app) { versuch = new Fadenstrahlversuch(app); }
export const fadenstrahlSchritt = dt => versuch?.schritt(dt) || false;
