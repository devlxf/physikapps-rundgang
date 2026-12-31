// Stehende Schallwellen über Wasser, aufgebaut wie auf dem Foto der Lehrkraft (Ordner ddd, 8.10.2026): Standzylinder mit Hahn aus A316,
// Schrank 2, auf der grünen Hebebühne. Darüber hängt ein Trichterlautsprecher (4 Ω) am Funktionsgenerator S 12 (522 621). Die Frequenz
// zeigt ein zweiter Generator an, der hier nur als Zähler dient. Das Wasser läuft durch einen Schlauch in den roten Eimer.
// Ist die Luftsäule über dem Wasser 1/4, 3/4 … Wellenlängen lang, wird der Ton laut.
// Annahmen, nach dem Foto geschätzt: Zylinder innen 47 mm weit und 40 cm hoch, Hals 33 mm. In der Rechnung ist er überall gleich weit.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { Sammler } from './bau.js';
import { MODELLE } from './modelle.js';
import { quer, tief, schrift, strich, reihe, seiten, ring, drehteil } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, leitung, leiste, front, leuchten } from './versuchsaufbau.js';
import { stelle } from './laborgeraete.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { stativ, tonhandy } from './tongeraete.js';
import { laborboy } from './schrankwaagen.js';
import { eimer, eimerbuegel, EI } from './schrankdreh.js';
import { s12, s12knoepfe, s12stecker } from './seilwellen.js';
import { GERAEUSCH as Ton, dauerton, fliessen } from './ton.js';

const { PI, sin, cos, abs, min, max, sqrt, round, log10, exp } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const LS = { c: 343.4, hoch: .4, r: .0235, hals: .355, rh: .0165, rand: .01, daempf: .075, voll: .335, leer: .02, null: .376 }; // Schall in m/s; Höhe innen, Radius innen, Beginn und Radius des Halses, Mündungskorrektur, Dämpfung, höchster und tiefster Wasserstand, Lage der Marke 0 ml
export const staerke = (f, h) => LS.daempf / sqrt(cos(2 * PI * f / LS.c * (LS.hoch - h + LS.rand)) ** 2 + LS.daempf ** 2); // 1 = Resonanz; h: Wasserstand über dem Boden
export const resonanzen = f => reihe(9).map(n => LS.hoch + LS.rand - (2 * n + 1) * LS.c / f / 4).filter(h => h >= LS.leer && h <= LS.voll); // Wasserstände, bei denen es laut wird
export const marke = ml => { const A = PI * LS.r ** 2 * 1e6, H = PI * LS.rh ** 2 * 1e6, oben = (LS.null - LS.hals) * H; return ml <= oben ? LS.null - ml / H : LS.hals - (ml - oben) / A; }; // Höhe der Marke in m; die Skala zählt von oben
// ---------------------------------------------------------------- Ende der Rechnung

// ---------------------------------------------------------------- Teile
const skalenbild = () => leinwand(512, 2048, (g, b, h) => { g.clearRect(0, 0, b, h); g.fillStyle = '#2f3a40'; const O = marke(0), U = marke(560); for (let ml = 0; ml <= 560; ml += 5) { const y = (O - marke(ml)) / (O - U) * (h - 40) + 20, l = ml % 50 ? ml % 10 ? 90 : 130 : 330; g.fillRect(40, y - 2, l, ml % 50 ? 3 : 4.5); if (ml % 50 === 0) schrift(g, ml, 215, y - 27, 46, '#2f3a40', 600); } });
neueMaterialien({
  lsglas: { color: '#dcebec', roughness: .04, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2.4, glasrand: .85 }, lswasser: { color: '#8fc3da', roughness: .06, transparent: true, opacity: .42, depthWrite: false }, lsspiegel: { color: '#cfe8f2', roughness: .04, transparent: true, opacity: .62, depthWrite: false, side: THREE.DoubleSide }, lsskala: { map: skalenbild, transparent: true, alphaTest: .25, roughness: .8, side: THREE.DoubleSide }, lsstopfen: { color: '#8f8a80', roughness: .7 }, lsschlauch: { color: '#b98a3e', roughness: .5, transparent: true, opacity: .85 }, lshahn: { color: '#ee5a34', roughness: .45 }, lspp: { color: '#e9efee', roughness: .28, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide, glasrand: .5 }, lsband: { color: '#c9b980', roughness: .8 },
  zaehlergrau: { color: '#a9a294', roughness: .55 }, zaehlerknopf: { color: '#d8d6cc', roughness: .5 },
  zaehlerfront: front(1200, 400, '#aebcc6', [['7202  SWEEP FUNCTION GENERATOR', 300, 26, 22, '#26313a', 600], ['FREQUENCY', 320, 190, 18, '#26313a', 600]], g => { g.fillStyle = '#15191a'; g.fillRect(60, 48, 400, 116); g.strokeStyle = '#26313a'; g.lineWidth = 2; for (const i of reihe(11)) { g.fillStyle = '#e8e6d8'; g.fillRect(560 + i * 54, 60, 36, 24); g.strokeRect(560 + i * 54, 60, 36, 24); } for (const i of reihe(6)) strich(g, 580 + i * 100, 112, 610 + i * 100, 112); g.fillStyle = '#e8e6d8'; g.fillRect(60, 240, 80, 90); g.strokeRect(60, 240, 80, 90); }),
});
const profil = (r, d) => [[0, 0], [r + d, 0], [r + d, LS.hals - .012], [r + d - .002, LS.hals - .005], [LS.rh + d + .002, LS.hals + .004], [LS.rh + d, LS.hals + .009], [LS.rh + d, LS.hoch - .006], [LS.rh + d + .0025, LS.hoch - .003], [LS.rh + d + .001, LS.hoch], [LS.rh, LS.hoch]];
export const BD = .012; // Dicke des Bodens: Der Innenraum beginnt so hoch über der Platte
export function standzylinder(s, schlauch = true) { // Glasfuß, Zylinder mit Hals, unten der Auslauf mit Hahn (nach −x)
  drehteil(s, 'lsglas', [[0, .001], [.046, .001], [.048, .003], [.047, .005], [.032, .0085], [LS.r + .004, .0105], [LS.r + .003, BD], [0, BD]], 0, 0, 0, 0, 0, 0, 56); drehteil(s, 'lsglas', profil(LS.r, .0025), 0, BD, 0, 0, 0, 0, 56); ring(s, 'lsglas', LS.rh + .0035, .0014, 0, BD + LS.hoch - .002, 0, PI / 2);
  const o = marke(0) + (marke(0) - marke(560)) * 20 / 2008, u = marke(560) - (marke(0) - marke(560)) * 20 / 2008; s.dazu('lsskala', new THREE.CylinderGeometry(LS.r + .0029, LS.r + .0029, o - u, 24, 1, true, -.62, 1.9), 0, BD + (o + u) / 2, 0);
  lage(s, [-LS.r, BD + .016, 0], [0, .35, 0], s => { s.zyl('lsglas', .0125, .014, -.004, 0, 0, { ...quer, n: 26, offen: true }).zyl('lsstopfen', .0108, .012, -.009, 0, 0, { ...quer, n: 26 }).rohr('lsglas', [[-.006, 0, 0], [-.03, 0, 0], [-.05, -.004, 0], [-.125, -.004, 0]], .0036, 14, 12).zyl('lsglas', .0068, .028, -.075, -.004, 0, { n: 20 }); if (schlauch) s.rohr('lsschlauch', schlauch, .0058, 26, 12); });
}
export const hahnkueken = s => { s.zyl('lshahn', .0066, .012, 0, .02, 0, { n: 22 }).zyl('lsglas', .0045, .03, 0, .004, 0, { n: 16 }).kasten('lsglas', .034, .007, .006, 0, -.016, 0); }; // Griff quer = zu
export function trichterlautsprecher(s) { // Schallöffnung unten bei 0/0/0
  drehteil(s, 'hammer', [[.0085, 0], [.0125, 0], [.0125, .02], [.02, .025], [.052, .029], [.055, .031], [.055, .035], [.041, .0365], [.041, .072], [.036, .079], [0, .08]], 0, 0, 0, 0, 0, 0, 48); s.zyl('schwarz', .0084, .001, 0, .004, 0, { n: 20 }).kasten('lsband', .034, .018, .0008, 0, .056, .0414); for (const i of reihe(6)) s.zyl('metall', .003, .003, .028 * cos(i * PI / 3), .0805, .028 * sin(i * PI / 3), { n: 12 });
  s.zyl('hammer', .0052, .1, .1, .033, 0, { ...quer, n: 18 }); for (const [m, x] of [['blau', .067], ['rot', .083]]) s.zyl('metall', .0032, .016, x, .043, 0, { n: 14 }).zyl(m, .0052, .008, x, .053, 0, { n: 18 });
}
export function frequenzzaehler(s) { const B = .235, H = .075, T = .27; s.dazu('zaehlergrau', rundkasten(B, H, T, .005), 0, H / 2 + .012, 0).dazu('zaehlerfront', new THREE.PlaneGeometry(B - .006, H - .004), 0, H / 2 + .012, T / 2 + .0008).kasten('zaehlergrau', .008, .016, .14, -B / 2 - .006, .04, .02); for (const u of seiten) for (const v of seiten) s.zyl('schwarz', .008, .012, u * .09, .006, v * .11, { n: 14 }); const F = T / 2, X = x => (x / 1200 - .5) * (B - .006), Y = y => H / 2 + .012 + (.5 - y / 400) * (H - .004);
  s.zyl('zaehlerknopf', .0105, .013, X(320), Y(280), F + .007, { ...tief, n: 30 }); for (const i of reihe(6)) s.zyl('zaehlerknopf', .0048, .01, X(595 + i * 100), Y(170), F + .006, { ...tief, n: 20 }); for (const i of reihe(4)) s.zyl('chrom', .0062, .012, X(620 + i * 140), Y(290), F + .006, { ...tief, n: 22 }).zyl('schwarz', .004, .0125, X(620 + i * 140), Y(290), F + .006, { ...tief, n: 16 }); for (const j of reihe(3)) for (const i of reihe(9)) s.kasten('schwarz', .008, .0006, .0018, -.05 + i * .011, H + .0123, -.06 + j * .006); }
frequenzzaehler.schirm = [(260 / 1200 - .5) * .229, .0495 + (.5 - 106 / 400) * .071, .1361];
export function messbecher(s) { drehteil(s, 'lspp', [[0, .002], [.045, .002], [.047, .005], [.058, .15], [.061, .156], [.0565, .156], [.0445, .006], [0, .006]], 0, 0, 0, 0, 0, 0, 44); s.rohr('lspp', [[-.054, .13, 0], [-.088, .128, 0], [-.094, .1, 0], [-.082, .055, 0], [-.05, .045, 0]], .0055, 16, 10).kasten('lspp', .022, .004, .03, .064, .153, 0, 0, 0, .35); for (const i of reihe(8)) s.kasten('dunkelblech', .012 + (i % 2) * .006, .0008, .0005, .0, .03 + i * .0145, .0475 + (.03 + i * .0145) * .0745); }
MODELLE.standzylinder2 = { baue: s => standzylinder(s, [[-.105, -.004, 0], [-.13, -.002, 0], [-.15, .02, .01], [-.15, .06, .03], [-.12, .085, .05], [-.085, .075, .06]]), schatten: [.3], blick: .7 };
MODELLE.messbecherpp = { baue: s => { messbecher(s); s.rohr('lsschlauch', [[.02, .01, 0], [.0, .08, .01], [-.02, .16, .0], [-.035, .21, -.01]], .0058, 16, 10); }, schatten: [.35], blick: 1 };
MODELLE.trichterlautsprecher = { baue: s => lage(s, [0, .036, .02], [PI / 2, 0, 0], trichterlautsprecher), schatten: [.35], blick: 1 };
MODELLE.frequenzzaehler = { baue: frequenzzaehler, schatten: [.45], blick: .6 };

// ---------------------------------------------------------------- Aufbau
const HB = .215, CX = -.12, CZ = -.03, SX = .02, SZ = -.13, EX = -.42, EZ = .07, GX = .09, GZ = .15, ZX = .42, ZZ = 0, Y0 = HB + BD, OBEN = Y0 + LS.hoch, KOPF = OBEN + .028, MST = [CX + .058, CZ + .012], WS = -.08, ZB = [.36, .172]; // Hebebühne, Zylinder, Stativ, Eimer, S 12, Zähler, Innenboden, Öffnung, Lautsprecher, Meterstab
const spanne = Math.hypot(CX - SX, CZ - SZ), richtung = Math.atan2(CX - SX, CZ - SZ); // Lautsprecher am Stativ
MODELLE.luftsaeulenplatz = { baue: s => {
  lage(s, [CX, 0, CZ], [0, 0, 0], s => laborboy(s, .2, .2, HB, 'gruen')); stelle(s, CX, CZ, -.0, s => standzylinder(s, [[-.105, -.004, 0], [-.14, -.004, 0], [-.18, -.01, .0], [-.225, -.05, .0], [-.24, -.11, .0], [-.235, -.17, .01]]), HB);
  stelle(s, EX, EZ, .5, s => { eimer(s); s.zyl('lswasser', EI.unten + .012, .05, 0, .032, 0, { n: 44 }); lage(s, [0, EI.h - .018, 0], [1.9, 0, 0], eimerbuegel); }); stelle(s, SX, SZ, 0, s => { stativ(s, .82, .0065); doppelmuffe(s, 0, KOPF + .033, 0); });
  stelle(s, GX, GZ, WS, s => s12(s, false)); stelle(s, ZX, ZZ, -.12, frequenzzaehler); s.dazu('zugstab', (() => { const g = new THREE.PlaneGeometry(.033, .43), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * .43); return g; })(), MST[0], HB + .215, MST[1] + .0032).kasten('holzhell', .033, .43, .005, MST[0], HB + .215, MST[1]); for (const y of [.07, .33]) s.dazu('gummirot', new THREE.TorusGeometry(.046, .0012, 6, 60).scale(1.0, .62, 1).rotateX(PI / 2), CX + .021, HB + y, CZ + .002);
  leiste(s, .2, -.25, .26); leitung(s, 'schwarz', [[GX, .03, GZ - .08], [GX, .02, GZ - .11]], [[.13, .004, -.06], [.16, .004, -.16]], [[.17, .05, -.25], [.165, .062, -.23]]); s.dazu('schwarz', rundkasten(.05, .034, .042, .005), .15, .056, -.25); leitung(s, 'schwarz', [[ZX - .02, .04, ZZ - .14], [ZX - .03, .03, ZZ - .17]], [[.36, .004, -.22]], [[.27, .06, -.25], [.29, .07, -.245]]);
  // Generator → Zähler
  for (const [m, i] of [['rot', 0], ['blau', 1]]) { const [x, y, z] = s12stecker(s, m, GX, GZ, WS), f = i ? 'schwarz' : 'rot'; s.dazu(f, rundkasten(.0105, .026, .0085, .0025), x, y + .012, z); leitung(s, f, [[x, y + .024, z], [x + .006, y + .045, z + .004]], [[x + .05, .07 + i * .012, z + .06], [.29, .004, .215 + i * .008], [.39, .004, .215 + i * .006]], [[ZB[0], .036, ZB[1]], [ZB[0], .03, ZB[1] + .026]], .0017); } s.zyl('schwarz', .0068, .03, ZB[0], .036, ZB[1] - .014, { ...tief, n: 18 });
}, schatten: [.45, .4] };

const NB = 70; function kurve(W, farbe, dick, opacity = 1) { // schmales Band in der Ebene des Zylinders, von unten nach oben
  const p = new Float32Array((NB + 1) * 6), ix = []; for (let k = 0; k < NB; k++) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const m = leuchten({ color: farbe, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide }); m.transparent = true; const n = W.eben(g, m, CX, 0, CZ + LS.r); n.frustumCulled = false; n.renderOrder = 8;
  return { n, setze(f, y0, y1) { for (let k = 0; k <= NB; k++) { const y = y0 + (y1 - y0) * k / NB, x = f(y - y0); p.set([x - dick, y, 0, x + dick, y, 0], k * 6); } g.attributes.position.needsUpdate = true; } };
}

const HAHN = [0, .16, 1];
export class Luftsaeule extends Messplatz {
  titel = 'Luftsäule im Standzylinder';
  wissen = '<li><b>Was wird hier laut?</b> · Der Schall läuft im Zylinder nach unten, wird am Wasser zurückgeworfen und überlagert sich mit dem nachfolgenden. Passt die Länge der Luftsäule, entsteht eine stehende Welle und der Ton wird laut.</li><li><b>Knoten und Bauch</b> · Am Wasser kann sich die Luft nicht auf und ab bewegen, dort ist ein Knoten. An der Öffnung schwingt sie frei, dort ist ein Bauch.</li><li><b>Wellenlänge</b> · Von einer Resonanz zur nächsten sinkt das Wasser um eine halbe Wellenlänge. Für zwei laute Stellen muss die Frequenz über etwa 650 Hz liegen.</li><li><b>Warum nicht λ/4 bis zur Öffnung?</b> · Der Bauch liegt etwas oberhalb der Öffnung. Der Abstand zweier Resonanzen hängt davon nicht ab.</li><li><b>Schallgeschwindigkeit</b> · <i>c</i> = <i>λ</i> · <i>f</i>. Die Frequenz zeigt der Zähler genauer an als die Skala am Drehknopf.</li>';
  constructor(app) {
    super(); const mein = t => /^(Standzylinder mit Hahn|Messbecher mit Schlauchstück)/.test(t.n) || t.modell === 's12'; this.richteEin(app, { name: 'Standzylinder mit Lautsprecher und Generator', kurz: 'Luftsäule', modell: 'luftsaeulenplatz', mass: [1.14, .84, .58], stamm: ['A316', 1.55, 20.25], teile: mein, einzeln: t => mein(t) || t.modell === 'eimer', leiste: [.325, .027, -.25, 1] }); this.t.u = ['luftsaeule', 's12']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true);
    this.felder = [tasten(this.schalter), { ...this.regler('Drehknopf f', 'fein', 1, 10, .02, '', 2), text: v => zahl(v, 2) + '  × 100 Hz' }, this.regler('Drehknopf U', 'U', 0, 12, .5, 'V', 1), this.wahl('Hahn', 'hahn', ['zu', 'wenig offen', 'offen'], i => { this.hahn = i; if (i) this.giesst = false; Ton.riegel(); }),
      tasten(knopf(() => this.giesst ? 'Genug Wasser' : 'Wasser nachgießen', () => { this.giesst = !this.giesst; if (this.giesst) this.hahn = 0; }, false, () => !this.giesst && this.h > LS.voll - .002)), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Zylinder', 'Wasserstand', 'Generator und Zähler'], i => { this.nah = i; P(); }), this.wahl('Stehende Welle', 'zeigt', ['nur hören', 'einblenden']),
      tasten(knopf('Wasserstand markieren', () => this.markiere(), true), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Wasserstände am Meterstab in cm', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['f / Hz', 50], ['1. Stelle', 130], ['2. Stelle', 210], ['3. Stelle', 290]], this.liste.slice(-7).map(q => [zahl(q.f, 1), ...q.h.map(v => zahl(v, 1))])), wenn: () => this.liste.length > 0 },
      this.regler('Deine Wellenlänge λ', 'lam', 20, 120, .5, 'cm', 1), { art: 'werte', liste: [['λ · f mit der angezeigten Frequenz', () => this.wirkt ? zahl(this.lam / 100 * this.f, 0) + ' m/s' : '–']] }];
  }
  beginne() { Object.assign(this, { an: false, fein: 5, U: 6, hahn: 0, giesst: false, h: LS.voll, nah: 0, zeigt: 0, liste: [], lam: 60, ph: 0, schwenk: 0 }); }
  get f() { return this.fein * 98.6 + 5.2; } // Die Skala am Drehknopf stimmt nur ungefähr, der Zähler misst genau
  get wirkt() { return this.laeuft && this.U > 0; }
  get stark() { return this.wirkt ? staerke(this.f, this.h) * (1 - .9 * this.schwenk) : 0; }
  get dB() { return this.wirkt ? 58 + 20 * log10(max(.05, this.stark)) + 20 * log10(this.U / 6) + 16 : 34; }
  leer(an) { if (!an) return; this.hahn = this.hahn ? 0 : 2; this.giesst = false; Ton.riegel(); }
  markiere() { const f = round(this.f * 10) / 10, h = round((this.h + BD) * 1000) / 10; let q = this.liste.at(-1); if (!q || abs(q.f - f) > 1 || q.h.length > 2) this.liste.push(q = { f, h: [] }); q.h.push(h); if (this.liste.length > 12) this.liste.shift(); Ton.riegel(); }
  still() { dauerton(0, 0, 'luft'); fliessen(0, 'luft'); } geschlossen() { super.geschlossen(); this.an = false; this.hahn = 0; this.giesst = false; this.still(); } raeumeEin() { this.still(); super.raeumeEin(); }
  tipp() {
    if (this.giesst) return 'Zum Nachgießen ist der Lautsprecher zur Seite geschwenkt.'; if (!this.an) return 'Schalte den Funktionsgenerator ein.'; if (!this.laeuft) return 'Am Deckenterminal fehlt noch der Strom.'; if (this.U < 2) return 'Drehe die Spannung am Knopf U höher.'; const q = this.liste.at(-1);
    if (this.stark > .8) return this.hahn ? 'Jetzt ist es laut! Schließe den Hahn mit der Leertaste.' : 'Resonanz! Markiere den Wasserstand und lass dann weiter Wasser ab.'; if (this.h <= LS.leer + .002) return q?.h.length > 1 ? 'Der Abstand der beiden Stellen ist eine halbe Wellenlänge. Berechne λ.' : 'Der Zylinder ist fast leer. Gieße nach und erhöhe die Frequenz, dann passen zwei Resonanzen hinein.'; if (q?.h.length > 1) return 'Berechne aus dem Abstand der beiden Stellen die Wellenlänge und stelle sie unten ein.';
    return this.hahn ? 'Höre genau hin: Bei welchem Wasserstand wird der Ton am lautesten?' : this.f < 650 ? 'Stelle etwa 9 × 100 Hz ein. Bei kleinen Frequenzen passt nur eine Resonanz in den Zylinder.' : 'Öffne den Hahn mit der Leertaste und lass das Wasser langsam sinken.';
  }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(CX + .02, HB + .24, CZ), w, a: .05, b: .06, breite: .3, hoch: .56, von: .4, bis: 1.6 } : this.nah === 2 ? { mitte: this.welt(CX + .03, Y0 + this.h, CZ + .03), w, a: 0, b: .015, breite: .14, hoch: .1, von: .16, bis: .8 } : this.nah === 3 ? { mitte: this.welt(.26, .06, .12), w, a: 0, b: .55, breite: .56, hoch: .24, von: .4, bis: 1.4 } : { mitte: this.welt(0, .37, 0), w, a: .1, b: .14, breite: 1.1, hoch: .86, von: .6, bis: 2.1 }; }

  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.wasser = W.gruppe(s => s.zyl('lswasser', LS.r - .0002, 1, 0, .5, 0, { n: 40 }), CX, Y0, CZ); T.spiegel = W.gruppe(s => { s.zyl('lsspiegel', LS.r - .0003, .0006, 0, 0, 0, { n: 40 }); ring(s, 'lsspiegel', LS.r - .0009, .0008, 0, .0003, 0, PI / 2); }, CX, Y0, CZ); for (const n of [...T.wasser.children, ...T.spiegel.children]) n.renderOrder = 1; T.ringe = reihe(3).map(() => W.gruppe(s => ring(s, 'gummirot', LS.r + .0036, .0009, 0, 0, 0, PI / 2), CX, 0, CZ));
    const L = T.arm = new THREE.Group(); L.position.set(SX, KOPF, SZ); g.add(L); const K = new THREE.Group(); K.position.set(0, 0, spanne); K.rotation.y = PI / 2; L.add(K); W.gruppe(s => { trichterlautsprecher(s); s.zyl('edelstahl', .0045, spanne - .12, (spanne + .13) / 2, .033, 0, { ...quer, n: 16 }); }, 0, 0, 0, K); // Stiel zeigt vom Lautsprecher zur Stange
    T.kabel = [richtung, richtung - 1.25].map(w => W.gruppe(s => { const P = (z, y) => [SX + z * sin(w), KOPF + y, SZ + z * cos(w)]; for (const [m, r, i] of [['blau', spanne - .067, 1], ['rot', spanne - .083, 0]]) { const [x, y, z] = s12stecker(new Sammler(raum), m, GX, GZ, WS), a = P(r, .073); s.dazu(m, rundkasten(.009, .032, .011, .0025), ...a, 0, w, 0); leitung(s, m, [P(r, .088), P(r - .012, .115)], [[SX + .035 + i * .012, KOPF + .06, SZ + .06], [SX + .05 + i * .01, .4, SZ + .12], [SX + .07 + i * .008, .2, SZ + .2]], [[x - .006, y - .008, z], [x - .014, y + .012, z - .006]], .0019); } }));
    T.knoepfe = s12knoepfe(W, GX, GZ, WS);
    T.hahn = W.gruppe(hahnkueken, 0, 0, 0); T.hahn.position.set(CX - LS.r - .075 * cos(.35), Y0 + .012, CZ - .075 * sin(.35) * -1); T.becher = W.gruppe(messbecher); T.strahl = W.gruppe(s => s.zyl('strahlwasser', .003, 1, 0, -.5, 0, { n: 10 })); T.auslauf = W.gruppe(s => s.zyl('strahlwasser', .0035, 1, 0, -.5, 0, { n: 10 }));
    T.huelle = [kurve(W, '#ffc21a', .0007), kurve(W, '#ffc21a', .0007)]; T.welle = kurve(W, '#ff4a3a', .0009); { const t = leinwand(512, 144, () => {}), c = t.image.getContext('2d'), Z = new THREE.Group(); Z.position.set(ZX, 0, ZZ); Z.rotation.y = -.12; g.add(Z); const [x, y, z] = frequenzzaehler.schirm; W.eben(new THREE.PlaneGeometry(.075, .02), leuchten({ map: t }), x, y, z, Z); let alt; T.anzeige = v => { if (v === alt) return; alt = v; c.fillStyle = '#10150f'; c.fillRect(0, 0, 512, 144); c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = 'italic bold 118px monospace'; c.fillStyle = '#9dff4a'; c.fillText(v, 484, 78); t.needsUpdate = true; }; }
    T.handy = tonhandy(W, .24, .006, .235, -1.3, -.1); this.griff(g, [.16, .08, .13], [GX, .04, GZ], () => this.an ? 'Funktionsgenerator ausschalten' : 'Funktionsgenerator einschalten', () => { this.an = !this.an; Ton.riegel(); }); this.griff(g, [.07, .06, .07], [T.hahn.position.x, T.hahn.position.y, T.hahn.position.z], () => this.hahn ? 'Hahn schließen' : 'Hahn öffnen', () => this.leer(true)); this.griff(g, [.07, .4, .07], [CX, HB + .2, CZ], () => 'Wasserstand markieren', () => this.markiere()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.handy) return; const y = Y0 + this.h, q = this.liste.at(-1); T.wasser.scale.y = max(.001, this.h); T.spiegel.position.y = y; T.ringe.forEach((n, i) => { const h = q?.h[i]; n.visible = h !== undefined; if (n.visible) n.position.y = HB + h / 100; }); T.arm.rotation.y = richtung - 1.25 * this.schwenk; T.kabel.forEach((n, i) => { n.visible = i === (this.schwenk > .5 ? 1 : 0); }); T.knoepfe({ fein: this.fein, bereich: 3, U: this.U }); T.hahn.rotation.y = [PI / 2 + .35, .95, .35][this.hahn];
    const giess = this.giesst && this.schwenk > .95; T.becher.visible = this.giesst || this.schwenk > .3; T.becher.position.set(CX - .11, OBEN + .035 + .05 * (1 - this.schwenk), CZ); T.becher.rotation.z = giess ? -1.0 : -.25 * this.schwenk; T.strahl.visible = giess; if (giess) { T.strahl.position.set(CX, OBEN + .045, CZ); T.strahl.scale.y = OBEN + .045 - y; } T.auslauf.visible = this.hahn > 0 && this.h > LS.leer + .0005; T.auslauf.position.set(CX - LS.r - .235 * cos(.35), Y0 - .155, CZ + .235 * sin(.35)); T.auslauf.scale.set(this.hahn === 2 ? 1 : .5, Y0 - .155 - .057, this.hahn === 2 ? 1 : .5);
    const zu = this.zeigt && this.wirkt && this.schwenk < .05; for (const n of [...T.huelle, T.welle]) n.n.visible = !!zu; if (zu) { const kz = 2 * PI * this.f / LS.c, a = .019 * min(1, this.stark * 1.02), e = OBEN + LS.rand; T.huelle.forEach((n, i) => n.setze(u => (i ? -1 : 1) * a * sin(kz * u), y, e)); T.welle.setze(u => a * sin(kz * u) * cos(this.ph), y, e); }
    T.anzeige(this.laeuft ? this.f.toFixed(2) : ''); T.handy(this.wirkt && this.dB > 44 ? this.f : null, this.dB);
  }
  aktualisiere(dt) {
    const alt = this.h, hier = this.app.steuerung.raum === this.raum; this.schwenk = klemm(this.schwenk + (this.giesst ? 1 : -1) * dt / .5, 0, 1); if (this.giesst && this.schwenk > .95) { this.h = min(LS.voll, this.h + .05 * dt); if (this.h >= LS.voll) this.giesst = false; } if (this.hahn) { this.h = max(LS.leer, this.h - .036 * HAHN[this.hahn] * sqrt(this.h + .03) * dt); if (this.h <= LS.leer) this.hahn = 0; }
    const laeuft = this.giesst && this.schwenk > .95 || this.hahn; fliessen(laeuft && hier ? .02 + .03 * (this.giesst ? 1 : HAHN[this.hahn]) : 0, 'luft'); dauerton(this.wirkt && hier ? (.004 + .085 * this.stark ** 1.3) * this.U / 12 * (this.app.geraeteplatz.geraet === this ? 1 : .4) : 0, this.f, 'luft'); this.ph += dt * 5; if (this.nah === 2 && alt !== this.h) this.app.unruhe(200);
    const lebt = alt !== this.h || this.schwenk > 0 && this.schwenk < 1 || !!(this.zeigt && this.wirkt), k = [this.an, this.laeuft, this.fein, this.U, this.liste.length, this.liste.at(-1)?.h.length, this.hahn, this.zeigt].join(); if (lebt || k !== this.stand) { this.stand = k; this.zeige(); } return lebt;
  }
}
