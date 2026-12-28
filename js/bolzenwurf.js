// Wurfgerät 1460 00 (Anleitung im Ordner der Lehrkraft): Ein Bolzen mit kräftiger Spiralfeder trägt vorn einen Magneten, der eine
// Stahlkugel von 26 mm hält. Er lässt sich um eine waagerechte Achse neigen und in zwei Rasten spannen (etwa 2,5 und 4,4 m/s).
//   Teil 1, Wurfparabel: Die Kugel schlägt auf dem Papier einer 1 m hohen Zielscheibe ein. Die Scheibe wird Schuss für Schuss
//   verschoben, aus Abstand A und Höhe H entsteht die Bahn Punkt für Punkt.
//   Teil 2, Ring und Kugel: Das Gerät steht am Tischrand. Hinten steckt ein Ring auf dem Bolzen. Schnellt der Bolzen nach vorn, fällt
//   der Ring senkrecht zu Boden. Waagerecht ausgerichtet kommen Ring und Kugel gleichzeitig unten an.
// Wie in der Anleitung ist das Tempo beim Schuss nach oben etwas kleiner (3 %), weil die Feder den Bolzen mit anheben muss.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, kugel, schrift, strich, reihe, seiten, bild } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { baueArt } from './moebel.js';
import { diagramm } from './diagramm.js';
import { tonspur } from './kugelwurf.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, tan, sqrt, max, min, abs, random, round } = Math, g0 = 9.81, grad = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallwurf.mjs benutzt)
export const BW = { r: .013, v: [2.5, 4.4], steil: .03, vorn: .15, hoch: .15, ueber: .02, tisch: .752, raste: [.028, .056] }; // Kugelradius; Tempo je Raste; Einbuße nach oben; Kugelmitte und Achshöhe am Drehpunkt; Drehpunkt über dem Tisch; Tischhöhe; Federweg
export const tempo = (stufe, w) => BW.v[stufe] * (1 - BW.steil * sin(w));
export const muendung = w => [BW.vorn * cos(w) - BW.ueber * sin(w), BW.hoch + BW.vorn * sin(w) + BW.ueber * cos(w)]; // Kugelmitte bei entspannter Feder: vom Drehpunkt nach vorn, über dem Tisch
export const bahn = (A, w, v) => muendung(w)[1] + A * tan(w) - g0 * A * A / (2 * v * v * cos(w) ** 2); // Höhe H über dem Tisch im Abstand A
export const weite = (w, v) => v * v * sin(2 * w) / g0; // in Höhe der Mündung
export const fallzeiten = (w, v) => { const h = BW.tisch + muendung(w)[1] - BW.r, vy = v * sin(w), hr = BW.tisch + BW.hoch + BW.ueber * cos(w) - .125 * sin(w) - .015; return { kugel: (vy + sqrt(vy * vy + 2 * g0 * h)) / g0, ring: sqrt(2 * hr / g0), w: v * cos(w) * (vy + sqrt(vy * vy + 2 * g0 * h)) / g0 }; };

// ---------------------------------------------------------------- Teile
const winkelbild = (g, b, h) => { // Neigungsmesser: Halbkreis, die Nadel hängt immer senkrecht
  g.fillStyle = '#f4f3ea'; g.fillRect(0, 0, b, h); const x = b / 2, y = 40, R = h - 100; g.strokeStyle = '#2b3036'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, R, 0, PI); g.stroke(); g.beginPath(); g.arc(x, y, R - 34, 0, PI); g.stroke(); g.lineWidth = 2;
  for (let i = -90; i <= 90; i++) { const c = sin(i * grad), s = cos(i * grad), l = i % 5 ? 14 : i % 10 ? 24 : 34; strich(g, x + c * R, y + s * R, x + c * (R - l), y + s * (R - l)); if (i % 10 === 0) { g.save(); g.translate(x + c * (R + 22), y + s * (R + 22)); g.rotate(-i * grad); schrift(g, abs(i), 0, 0, i % 30 ? 21 : 27, '#2b3036', 600); g.restore(); } }
};
neueMaterialien({ bwstahl: { color: '#c9cdd0', roughness: .16, metalness: .95 }, bwring: { color: '#b98a3a', roughness: .3, metalness: .85 }, bwbrett: { color: '#c79a62', roughness: .75 }, bwwinkel: { map: () => leinwand(800, 480, winkelbild), roughness: .7 }, bwgriff: { color: '#1b1d20', roughness: .5 }, bwmarke: { color: '#23262b', roughness: .9 } });
// Schraubzwinge: hält ein Blech auf der Platte, die Schraube kommt von unten; Rücken nach +x
function zwinge(s, x, y, z, w) { lage(s, [x, y, z], [0, w, 0], q => q.kasten('hellgrau', .07, .012, .018, -.018, .008, 0).kasten('hellgrau', .012, .15, .016, .02, -.06, 0).kasten('hellgrau', .062, .013, .018, -.014, -.112, 0).zyl('metall', .0055, .09, -.034, -.1, 0, { n: 14 }).zyl('metall', .012, .006, -.034, -.054, 0, { n: 20 }).zyl('bwgriff', .0125, .075, -.034, -.178, 0, { n: 18, r2: .0105 })); }
// Neigbarer Teil: Achse längs x, Schuss nach +x, Drehpunkt im Nullpunkt, der Bolzen liegt 2 cm darüber
const O = BW.ueber, SPANN = [-.055, .05]; // Feder zwischen hinterem Block und Bund
export const schieneBW = s => {
  s.kasten('alu', .165, .01, .024, .008, 0, 0).kasten('bwgriff', .016, .036, .03, -.063, .013, 0).kasten('bwgriff', .012, .036, .03, .081, .013, 0).zyl('metall', .0085, .03, 0, 0, -.004, { ...tief, n: 6 }).zyl('metall', .012, .003, 0, 0, .0135, { ...tief, n: 24 });
  lage(s, [-.07, -.004, .012], [0, 0, .7], q => q.kasten('bwgriff', .044, .01, .011, -.02, 0, 0).zyl('bwgriff', .0055, .011, -.042, 0, 0, { ...tief, n: 16 })); // Auslösehebel
};
export const bolzenBW = s => { s.zyl('chrom', .0042, .247, .0135, O, 0, { ...quer, n: 22 }).zyl('metall', .009, .006, SPANN[1] + .003, O, 0, { ...quer, n: 24 }).zyl('metall', .0062, .012, .131, O, 0, { ...quer, n: 22 }).zyl('schwarz', .0055, .004, .138, O, 0, { ...quer, n: 22 }); for (const x of [-.086, -.098]) s.zyl('schwarz', .0043, .0016, x, O, 0, { ...quer, n: 18 }); };
export const federBW = s => s.rohr('stahlfeder', reihe(181).map(i => { const a = i / 180 * 15 * 2 * PI; return [i / 180, .0078 * cos(a), .0078 * sin(a)]; }), .0011, 5); // Länge 1, wird gestaucht
const pfosten = s => { s.kasten('alu', .034, BW.hoch + .012, .006, 0, -BW.hoch / 2 + .002, -.016).zyl('metall', .0045, .02, 0, 0, -.01, { ...tief, n: 14 }); };
const fuss = [s => { pfosten(s); s.kasten('alu', .115, .007, .05, -.034, -BW.hoch + .0035, -.035); for (const z of [-.05, -.018]) zwinge(s, -.072, -BW.hoch + .007, z, PI); }, s => { pfosten(s); s.kasten('alu', .064, .007, .11, 0, -BW.hoch + .0035, -.072); for (const v of seiten) zwinge(s, v * .022, -BW.hoch + .007, -.047, -PI / 2); }];
export const kugelBW = s => kugel(s, 'bwstahl', BW.r, 0, 0, 0, 34), ringBW = s => s.dazu('bwring', new THREE.LatheGeometry([[.0046, -.006], [.015, -.006], [.015, .006], [.0046, .006], [.0046, -.006]].map(p => new THREE.Vector2(...p)), 40).rotateZ(PI / 2), 0, 0, 0);
export const winkelBW = s => { s.kasten('papier', .2, .12, .002, 0, 0, 0); bild(s, 'bwwinkel', .198, .1185, 0, 0, .0012); };
MODELLE.bolzenwurfgeraet = { baue: s => lage(s, [0, BW.hoch, .03], [0, .5, 0], q => { pfosten(q); q.kasten('alu', .064, .007, .11, 0, -BW.hoch + .0035, -.072); lage(q, [0, 0, 0], [0, 0, .06], k => { schieneBW(k); bolzenBW(k); lage(k, [SPANN[0], O, 0], [0, 0, 0], f => f.rohr('stahlfeder', reihe(181).map(i => { const a = i / 180 * 15 * 2 * PI; return [i / 180 * (SPANN[1] - SPANN[0]), .0078 * cos(a), .0078 * sin(a)]; }), .0011, 5)); }); }), blick: .4, schatten: [.4] };
MODELLE.stahlkugelnfuenf = { baue: s => { s.kasten('bwbrett', .1, .012, .045, 0, .006, 0); for (const [x, z] of [[-.034, 0], [0, 0], [.034, 0]]) lage(s, [x, .0225, z], [0, 0, 0], kugelBW); lage(s, [.005, .0063, .045], [0, .8, PI / 2], ringBW); }, blick: 1, schatten: [.4] };
MODELLE.neigungsmesser = { baue: s => { lage(s, [0, .0012, 0], [-PI / 2, 0, 0], q => { winkelBW(q); q.kasten('kupfer', .0016, .072, .0012, .006, .015, .0024).zyl('metall', .003, .004, 0, .05, .002, { ...tief, n: 14 }); }); }, blick: 1.1, schatten: [.25] };
const TB = 1.2, TT = .7, PLATZ = [[-TB + .075, 0], [TB - .1, TT / 2 + .03]]; // Drehpunkt: am linken Tischende oder vorn am rechten Tischrand
MODELLE.bolzenwurfplatz = { baue: s => { for (const v of seiten) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(v * TB / 2, 0, 0)); baueArt(s, { b: TB, t: TT }, s.raum, null, 'rolltisch'); s.basis = A; } }, schatten: [.4] };

export class Bolzenwurf extends Bodenplatz {
  titel = 'Wurfgerät 1460 00: Kugel auf dem Magneten';
  wissen = '<li><b>So arbeitet das Gerät</b> · Ein Magnet hält die Stahlkugel vorn am Bolzen. Beim Auslösen schnellt die Feder vor, der Bolzen stoppt, die Kugel fliegt weiter. Kein Rohr führt sie, darum streut sie kaum.</li><li><b>Neigung messen</b> · Der Neigungsmesser liegt am Bolzen an, die Nadel hängt senkrecht. An ihr liest du den Winkel ab.</li><li><b>Höhe über der Mündung</b> · Die Kugel startet schon in der Höhe <i>H</i>₀ über dem Tisch. Für die Bahn zählt <i>h</i> = <i>H</i> − <i>H</i>₀.</li><li><b>Zwei Winkel, eine Weite</b> · Vergleiche 30° und 60°: In Höhe der Mündung fliegt die Kugel fast gleich weit.</li><li><b>Tempo bestimmen</b> · Beim waagerechten Schuss folgt die Flugzeit aus der Fallhöhe: <i>t</i> = √(2<i>h</i> : <i>g</i>). Aus der Weite ergibt sich dann <i>v</i>₀.</li><li><b>Ring und Kugel</b> · Der Ring fällt einfach herunter, die Kugel wird dabei zur Seite geworfen. Höre hin: ein Schlag oder zwei?</li>';
  ort = { raum: 'A314', x: 6.4, z: 8.6, g: PI, stellen: [7.45, 6.95, 6.45, 5.95, 5.35].map(x => [x, 8.6]), radius: .36, nachbarn: ['kugelwurf', 'wurf', 'gummipfeil', 'affenschuss', 'energiependel', 'galilei', 'kugelwagen', 'gartenbahn', 'wasserwurf', 'wasserrakete', 'raketepult', 'induktion'], nur: 'Das Wurfgerät braucht die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Vorn an der Tafel steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^(Wurfgerät 1460 00|Stahlkugeln mit Ring|Neigungsmesser zum Wurfgerät)/.test(t.n); this.richteEin(app, { name: 'Wurfgerät 1460 00 am Tisch', kurz: 'Wurfgerät 1460 00', modell: 'bolzenwurfplatz', mass: [2 * TB, .76, TT], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['bolzenwurf']; this.beginne();
    const flug = () => this.lage === 'flug', nur = (f, i) => ({ ...f, wenn: () => this.art === i && (!f.wenn || f.wenn()) }), P = () => this.app.geraeteplatz.passe(true);
    this.felder = [
      { ...this.wahl('Versuch', 'art', ['Wurfparabel', 'Ring und Kugel'], i => this.waehle(i)), fest: flug }, { ...this.regler('Neigung', 'neig', 0, 70, 1, '°'), fest: flug }, { ...this.wahl('Feder', 'stufe_', ['1. Raste', '2. Raste'], i => { this.stufe_ = i; P(); }), fest: flug },
      nur({ ...this.regler('Abstand A der Zielscheibe', 'A', 15, 200, 5, 'cm'), fest: flug }, 0),
      tasten(knopf(() => this.lage === 'bereit' ? 'Auslösen' : 'Kugel aufsetzen und spannen', () => this.weiter(), true, flug)),
      nur({ art: 'bild', name: 'Tonaufnahme ab dem Auslösen, Zeit in Sekunden', b: 340, h: 92, zeichne: (g, b, h) => tonspur(g, b, h, this.ton, .8, this.ton.length ? this.t_ : 0) }, 1),
      this.wahl('Zeit', 'lupe', ['normal', '10-mal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,05 s']), nur(this.wahl('Blick', 'nah', ['ganze Bahn', 'Gerät', 'Zielscheibe'], i => { this.nah = i; P(); }), 0), nur(this.wahl('Blick', 'nah', ['ganze Bahn', 'Gerät', 'Einschlag am Maßband'], i => { this.nah = i; P(); }), 1),
      nur(tasten(knopf('Einschlag eintragen', () => { const q = this.neu; this.liste[0].push(q); if (this.liste[0].length > 30) this.liste[0].shift(); this.neu = null; Ton.riegel(); }, false, () => !this.neu), knopf('Neues Papier', () => { this.liste[0] = []; this.marken = []; this.neu = null; this.malePapier(); Ton.rutscht(); }, false, () => !this.marken.length)), 0),
      nur({ art: 'bild', name: 'Letzte Einträge', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Neigung', 52], ['Raste', 128], ['A / cm', 206], ['H / cm', 288]], this.liste[0].slice(-7).map(q => [q.w + '°', q.st + 1, q.A, zahl(q.H, 1)])), wenn: () => this.liste[0].length > 0 }, 0),
      nur({ art: 'bild', name: 'Höhe H über dem Abstand A', b: 340, h: 226, zeichne: (g, b, h) => this.zeichneBahnen(g, b, h), wenn: () => this.liste[0].length > 0 }, 0),
      nur({ ...this.wahl('Berechnete Bahn', 'kurve', ['aus', 'einzeichnen']), wenn: () => this.liste[0].length > 2 }, 0), nur({ ...this.regler('v₀ für die berechnete Bahn', 'vr', 2, 5.5, .05, 'm/s', 2), wenn: () => this.kurve && this.liste[0].length > 2 }, 0),
      nur(tasten(knopf('Weite eintragen', () => { this.liste[1].push(this.neu); if (this.liste[1].length > 7) this.liste[1].shift(); this.neu = null; Ton.riegel(); }, false, () => !this.neu), knopf('Tabelle leeren', () => { this.liste[1] = []; this.marken = []; this.neu = null; }, false, () => !this.liste[1].length)), 1),
      nur({ art: 'bild', name: 'Gemessene Weiten', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Neigung', 52], ['Raste', 122], ['h / cm', 188], ['w / cm', 252], ['Schläge', 308]], this.liste[1].map(q => [q.w + '°', q.st + 1, zahl(q.h, 1), zahl(q.W, 1), q.n])), wenn: () => this.liste[1].length > 0 }, 1),
    ];
  }
  beginne() { Object.assign(this, { art: 0, neig: 30, w: 30 * grad, stufe_: 1, A: 50, Aist: 50, lage: 'leer', zug: 0, t_: 0, ton: [], lupe: 0, serie: 1, nah: 0, bilder: [], k: null, marken: [], liste: [[], []], neu: null, kurve: 0, vr: 3.5 }); }
  waehle(i) { Object.assign(this, { art: i, neig: i ? 0 : 30, lage: 'leer', k: null, bilder: [], ton: [], marken: [], neu: null, nah: 0 }); this.w = this.neig * grad; if (!i && this.T) this.malePapier(); if (this.app.geraeteplatz?.geraet === this) this.app.geraeteplatz.passe(true); }
  leer(an) { if (an && this.lage !== 'flug') this.weiter(); }
  geheHin() { this.app.steuerung.setze(this.ort.x - .4, this.ort.z - 2.3, PI, -.05); this.app.unruhe(1500); }
  get px() { return PLATZ[this.art][0]; }
  get pz() { return PLATZ[this.art][1]; }
  get wand() { return this.px + muendung(this.w)[0] + BW.r + this.Aist / 100; } // vordere Fläche der Zielscheibe
  weiter() {
    if (this.lage !== 'bereit') { this.lage = 'bereit'; this.k = null; this.bilder = []; this.ton = []; this.t_ = 0; this.neu = null; Ton.riegel(); Ton.rad(); return; }
    const w = this.neig * grad + .0025 * (random() - .5), v = tempo(this.stufe_, w) * (1 + .006 * (random() - .5)); this.w = this.neig * grad; this.Aist = this.A; this.lage = 'flug'; this.t_ = 0; this.bilder = []; this.ton = [{ t: 0, a: .3, text: 'Auslösen' }]; Ton.riegel(); Ton.aufprall(.25, 1500);
    const [mx, my] = muendung(this.w), rx = -.11 - BW.raste[this.stufe_] * .55; this.z = (random() - .5) * .012; this.k = [{ x: this.px + mx, y: BW.tisch + my, vx: v * cos(w), vy: v * sin(w), r: BW.r, stoesse: 0, ruht: false }]; if (this.art) this.k.push({ x: this.px + rx * cos(this.w) - O * sin(this.w), y: BW.tisch + BW.hoch + rx * sin(this.w) + O * cos(this.w), vx: 0, vy: 0, r: .015, stoesse: 0, ruht: false }); this.app.unruhe(4000);
  }
  tipp() {
    if (this.lage === 'flug') return this.art ? 'Hör genau hin: Wie viele Schläge sind es?' : 'Achtung, die Kugel fliegt.'; const n = this.liste[this.art].length;
    if (this.art) { const S = this.ton.filter(e => e.schlag); if (this.lage === 'bereit') return 'Vorn hält der Magnet die Kugel, hinten steckt der Ring auf dem Bolzen. Wer ist zuerst unten?'; if (S.length < 2) return n ? 'Spanne die Feder und schieße noch einmal.' : 'Der Bolzen steht waagerecht. Setze Kugel und Ring auf und spanne die Feder.'; return abs(S[0].t - S[1].t) < .004 ? this.neu ? 'Ein Schlag! Lies am Maßband ab, wie weit die Kugel kam, und trage die Weite ein.' : 'Ändert sich etwas, wenn du die Feder nur bis zur 1. Raste spannst?' : 'Zwei Schläge: Die Kugel hat schon einen Schwung nach oben bekommen.'; }
    if (this.lage === 'bereit') return 'Gespannt. Was denkst du: Wie hoch trifft die Kugel die Zielscheibe?'; if (this.neu) return 'Schau dir den Einschlag auf dem Papier an und trage ihn ein. Verschiebe danach die Scheibe.'; if (this.lage === 'liegt' && !this.neu && this.daneben) return 'Die Kugel ist nicht auf dem Papier eingeschlagen. Stelle die Scheibe näher heran oder verringere die Neigung.';
    return n < 1 ? 'Setze die Kugel auf den Magneten und spanne die Feder.' : n < 6 ? 'Lass die Neigung gleich und verschiebe nur die Scheibe: sechs bis acht Abstände ergeben eine schöne Bahn.' : this.kurve ? 'Verändere v₀, bis die berechnete Bahn durch deine Punkte geht.' : 'Zeichne die berechnete Bahn ein. Oder miss dieselbe Reihe mit 60° und vergleiche.';
  }
  blick() {
    const w = this.t.ort.g, [mx, my] = muendung(this.w); if (this.nah === 1) return { mitte: this.welt(this.px + .04, BW.tisch + BW.hoch + .03, this.pz), w, a: .25, b: .1, breite: .42, hoch: .4, von: .35, bis: 1.6 };
    if (this.nah === 2) { if (this.art) { const x = this.marken.at(-1)?.x ?? this.px + mx + fallzeiten(this.w, tempo(this.stufe_, this.w)).w; return { mitte: this.welt(x, 0, this.pz + .06), w, a: 0, b: .95, breite: .34, hoch: .24, von: .45, bis: 2 }; } const H = this.marken.at(-1); return { mitte: this.welt(this.wand, BW.tisch + (H ? klemm(H.H / 100, .16, .86) : .5), 0), w: w - 1.15, a: 0, b: 0, breite: .3, hoch: H ? .34 : 1.05, von: .4, bis: 2.2 }; }
    return this.art ? { mitte: this.welt(this.px + .9, .5, this.pz), w, a: -.05, b: .12, breite: 2.7, hoch: 1.15, von: .8, bis: 3.8 } : { mitte: this.welt(-.06, BW.tisch + .4, 0), w, a: .04, b: .1, breite: 2.55, hoch: 1.25, von: .8, bis: 3.8 };
  }
  zeichneBahnen(g, b, h) {
    const farben = ['#ffd05a', '#6fd0ff', '#8fe08a', '#ff9d7a', '#d7a6ff'], S = [...new Set(this.liste[0].map(q => q.w + '|' + q.st))], R = S.map((k, i) => ({ farbe: farben[i % 5], punkte: this.liste[0].filter(q => q.w + '|' + q.st === k).map(q => [q.A, q.H]) })); const [, H0] = muendung(this.w); R.push({ farbe: '#e8eef2', punkte: [[0, H0 * 100]], r: 3 });
    if (this.kurve) { const i = S.indexOf(this.neig + '|' + this.stufe_); R.unshift({ farbe: i < 0 ? '#c9d5dc' : farben[i % 5], linie: true, dick: 1.6, punkte: reihe(81).map(i => { const y = bahn(i / 40, this.neig * grad, this.vr) * 100; return [i * 2.5, y < -2 ? null : y]; }) }); }
    diagramm(g, b, h, { x: [0, 200, 'A in cm'], y: [0, 110, 'H in cm'], rand: [38, 18, 14, 28] }, R); S.forEach((k, i) => schrift(g, k.split('|')[0] + '°', b - 24 - i * 38, 12, 12, farben[i % 5], 700));
  }
  malePapier() { const t = this.T?.papier; if (!t) return; const g = t.image.getContext('2d'); g.clearRect(0, 0, 300, 1000); for (const m of this.marken) if (m.H !== undefined) { const x = 150 + m.z * 1000, y = 1000 - m.H * 10; g.fillStyle = 'rgba(40,44,52,.75)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,44,52,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); schrift(g, `${m.A}`, x + 40, y, 20, '#8a3a34', 600); } t.needsUpdate = true; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (ziel = g) => { const n = new THREE.Group(); ziel.add(n); return n; }; T.fuss = fuss.map((f, i) => W.gruppe(f, PLATZ[i][0], BW.tisch + BW.hoch, PLATZ[i][1]));
    T.g = leer(); W.gruppe(schieneBW, 0, 0, 0, T.g); T.bolzen = W.gruppe(bolzenBW, 0, 0, 0, T.g); T.feder = W.gruppe(federBW, SPANN[0], O, 0, T.g); T.winkel = W.gruppe(winkelBW, .012, .0885, -.022, T.g); T.nadel = W.gruppe(s => s.kasten('kupfer', .0016, .084, .001, 0, -.039, 0).zyl('metall', .0028, .003, 0, 0, 0, { ...tief, n: 14 }), .012, .0885 + .05, -.0195, T.g);
    // Zielscheibe: Brett mit Papier und Meterstab, hinten mit einer Zwinge an einer Kiste
    T.scheibe = leer(); W.gruppe(s => { s.kasten('bwbrett', .018, 1, .3, .009, .5, 0).kasten('papier', .001, .996, .23, -.0004, .5, -.018).kasten('leiste', .2, .012, .26, .12, .2, 0).kasten('leiste', .2, .012, .26, .12, .006, 0).kasten('leiste', .012, .206, .26, .024, .103, 0).kasten('leiste', .012, .206, .26, .214, .103, 0); lage(s, [.03, .1, 0], [0, 0, 0], q => q.kasten('hellgrau', .012, .012, .09, -.036, 0, .12).kasten('hellgrau', .07, .012, .012, -.006, 0, .17).kasten('hellgrau', .012, .012, .09, .026, 0, .12).zyl('bwgriff', .011, .06, .062, 0, .09, { ...quer, n: 16 })); lage(s, [-.001, 0, .131], [0, -PI / 2, 0], q => { q.kasten('holzhell', .034, 1, .004, 0, .5, -.0014); bild(q, 'zugstab', .033, 1, 0, .5, .001); }); }, 0, 0, 0, T.scheibe);
    T.papier = leinwand(300, 1000, () => {}); const pa = W.eben(new THREE.PlaneGeometry(.23, 1), new THREE.MeshBasicMaterial({ map: T.papier, transparent: true, depthWrite: false }), -.0016, .5, -.018, T.scheibe); pa.rotation.y = -PI / 2; T.papier.repeat.set(.23 / .3, 1); T.papier.offset.set(.035 / .3, 0);
    // Boden: Papier und Maßband, es beginnt senkrecht unter der Kugel; das Lot zeigt die Stelle
    T.boden = leer(); W.gruppe(s => { s.kasten('papier', 2.5, .001, .1, 1.25, .001, 0); bild(s, 'wurfband', 2.7, .05, 1.35, .0025, .08, -PI / 2); }, 0, 0, 0, T.boden); T.lot = W.gruppe(s => { const h = BW.tisch + BW.hoch + O - BW.r; s.zyl('weiss', .0006, h - .05, 0, (h + .05) / 2, 0, { n: 6 }).zyl('messing', .0001, .04, 0, .03, 0, { r2: .008, n: 20 }); }, 0, 0, 0, T.boden);
    T.punkte = reihe(8).map(() => W.gruppe(s => s.zyl('bwmarke', .0045, .0004, 0, .0018, 0, { n: 20 }))); T.kugel = W.gruppe(kugelBW); T.ring = W.gruppe(ringBW); T.bilder = reihe(40).map(i => { const n = W.gruppe(s => kugel(s, i % 2 ? 'blau' : 'orange', BW.r * .85, 0, 0, 0, 14)); n.visible = false; return n; });
    this.ziehgriff(T.g, [.32, .08, .06], [0, .02, 0], () => this.lage === 'bereit' ? 'Auslösen (ziehen: neigen)' : 'Kugel aufsetzen und spannen (ziehen: neigen)', { wenn: () => this.lage !== 'flug', entlang: [0, 1, 0], beginn: () => this.neig, zieh: (d, a) => { this.neig = klemm(round(a + d * 260), 0, 70); } }, () => { if (this.lage !== 'flug') this.weiter(); });
    this.ziehgriff(T.scheibe, [.26, 1, .32], [.1, .5, 0], () => 'Zielscheibe verschieben', { wenn: () => !this.art && this.lage !== 'flug', entlang: [1, 0, 0], beginn: () => this.A, zieh: (d, a) => { this.A = klemm(round((a + d * 100) / 5) * 5, 15, 200); } }); this.malePapier(); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const a = this.art, w = this.w, da = this.lage !== 'leer', ruhe = !this.k, z = this.zug, c = cos(w), d = sin(w), [mx, my] = muendung(w), auf = (l, q) => [this.px + l * c - q * d, BW.tisch + BW.hoch + l * d + q * c]; T.fuss.forEach((f, i) => { f.visible = i === a; }); T.g.position.set(this.px, BW.tisch + BW.hoch, this.pz); T.g.rotation.z = w; T.bolzen.position.x = -z; T.feder.scale.x = SPANN[1] - SPANN[0] - z; T.winkel.visible = T.nadel.visible = this.lage !== 'flug' && !(this.lage === 'liegt' && this.nah !== 1); T.nadel.rotation.z = -w;
    T.scheibe.visible = !a; T.scheibe.position.set(this.wand, BW.tisch, 0); T.boden.visible = !!a; T.boden.position.set(this.px + mx, 0, this.pz); T.lot.visible = ruhe && w < .02; T.kugel.visible = da; if (ruhe) { const [x, y] = auf(BW.vorn - z, O); T.kugel.position.set(x, y, this.pz); } else { const q = this.k[0]; T.kugel.position.set(q.x, q.y, this.pz + (q.z || 0)); T.kugel.rotation.z = -q.x / BW.r; }
    T.ring.visible = da && !!a; if (a) { if (ruhe) { const [x, y] = auf(-.11 - z * .55, O); T.ring.position.set(x, y, this.pz); T.ring.rotation.set(0, 0, w); } else { const q = this.k[1]; T.ring.position.set(q.x, q.y, this.pz); T.ring.rotation.set(0, 0, w + (q.kipp || 0)); } }
    T.punkte.forEach((n, i) => { const m = a ? this.marken[i] : null; n.visible = !!m; if (m) n.position.set(m.x, 0, this.pz + m.z); }); T.bilder.forEach((n, i) => { const p = this.bilder[i]; n.visible = !!p; if (p) n.position.set(p[0], p[1], this.pz); });
  }
  aktualisiere(dt) {
    let bewegt = this.lage === 'flug'; const nach = (n, ziel, v) => { const d = ziel - this[n]; if (abs(d) < 1e-5) { this[n] = ziel; return; } this[n] += klemm(d, -v * dt, v * dt); bewegt = true; }; if (this.lage !== 'flug') { nach('w', this.neig * grad, .9); nach('Aist', this.A, 90); } nach('zug', this.lage === 'bereit' ? BW.raste[this.stufe_] : 0, this.lage === 'bereit' ? .12 : 3);
    if (this.k?.some(q => !q.ruht)) {
      bewegt = true; let rest = dt / (this.lupe ? 10 : 1); while (rest > 0) {
        const h = min(rest, .001); rest -= h; this.t_ += h;
        this.k.forEach((q, i) => {
          if (q.ruht) return; q.x += q.vx * h; if (q.kippt) { q.kipp = min(PI / 2, (q.kipp || 0) + 9 * h); q.y = max(.006, q.y - .06 * h); if (q.kipp >= PI / 2) q.ruht = true; return; }
          if (q.rollt) { q.vx *= 1 - .9 * h; if (this.t_ > 2.6 || abs(q.vx) < .01) { q.ruht = true; return; } if (q.aufTisch && abs(q.x) < TB) return; if (q.aufTisch) { q.rollt = q.aufTisch = false; } else return; }
          q.y += q.vy * h - g0 / 2 * h * h; q.vy -= g0 * h;
          if (!this.art && !q.traf && q.vx > 0 && q.x + q.r >= this.wand) { q.traf = true; if (q.y < BW.tisch + 1) { const H = (q.y - BW.tisch) * 100; q.x = this.wand - q.r; q.vx *= -.2; q.vy *= .55; Ton.aufprall(.8, 520); this.marken.push({ H, A: this.A, z: this.z }); if (this.marken.length > 30) this.marken.shift(); this.neu = { w: this.neig, st: this.stufe_, A: this.A, H: round(H * 5) / 5 }; this.malePapier(); this.daneben = false; if (this.nah === 2) this.app.geraeteplatz.passe(true); } }
          const tisch = !this.art && abs(q.x) < TB, u = (tisch ? BW.tisch : 0) + q.r; if (q.y < u && q.vy < 0 && q.y > u - .06) {
            const t = this.t_ - (u - q.y) / -q.vy; q.y = u; q.vy *= i ? -.24 : -.42; q.vx *= .8; if (q.vy < .24) { q.vy = 0; if (i) q.kippt = true; else { q.rollt = true; q.aufTisch = tisch; } } Ton.aufprall(.95 * .42 ** q.stoesse, i ? 1650 : 1050); this.ton.push(q.stoesse ? { t, a: .9 * .4 ** q.stoesse } : { t, a: .9, schlag: true, text: 'Schlag' });
            if (!q.stoesse++ && !i) { if (this.art) { this.marken.push({ x: q.x, z: this.z }); if (this.marken.length > 8) this.marken.shift(); const m = muendung(this.w); this.neu = { w: this.neig, st: this.stufe_, h: (BW.tisch + m[1] - BW.r) * 100, W: round((q.x - this.px - m[0]) * 200) / 2, n: '?' }; } else if (!q.traf) this.daneben = true; }
          }
        });
        if (this.serie && this.t_ >= this.bilder.length / this.k.length * .05 && this.bilder.length + this.k.length <= 40 && !this.k[0].stoesse && !this.k[0].traf) this.k.forEach((q, i) => { this.bilder.push([q.x, q.y]); if (!this.art) return; });
      }
      const S = this.ton.filter(e => e.schlag); if (this.art && S.length === 2) { const eins = abs(S[0].t - S[1].t) < .004; if (eins) { S[0].text = 'ein Schlag'; S[1].text = ''; } if (this.neu) this.neu.n = eins ? 1 : 2; } if (this.t_ > 1.2 && this.lage === 'flug') { this.lage = 'liegt'; if (this.nah === 2) this.app.geraeteplatz.passe(true); }
    } this.zeige(); return bewegt;
  }
}
