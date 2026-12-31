// Fahrbahnversuch: Aufbau aus Rollenfahrbahn (Schrank A313-1) und Zubehör aus
// Schrank A314-4. Gerechnet wird in fahrphysik.js, Protokoll und Auswertung
// stehen in messplatz.js. Maße nach der Anleitung PHYWE 11305.00 und den Fotos
// 121730, 122047.
// Ein Versuch hängt am Körper seiner Fahrbahn und fährt auf Rolltischen mit.
import * as THREE from 'three';
import { mat, leinwand, neueMaterialien, lichtBei } from './material.js';
import { Sammler } from './bau.js';
import { Fahrt, Timer, BAHN, MASSE, STOSS, vorne } from './fahrphysik.js';
import * as lehr from './lehrmittel.js';
import { TB, TH, BUCHSEN, KNOPF, timer as timergehaeuse } from './timer.js';
import { netzkabel } from './versuchsaufbau.js';
export { TB, TH, BUCHSEN, KNOPF };

const PI = Math.PI, OBEN = .087, FADEN = .024, ROLLE_X = .79, ROLLE_R = .0125, HAENGT = .05, TELLER = .076, UEBER = .745;   // Oberkante der Bahn, Höhe des Fadens darüber …
export const versuche = new Set(), haken = {};                       // haken.neu: messplatz.js führt das Protokoll
export const NEIGUNG = [0, 5, 10, 20], FUSSHUB = [0, 1, 2, 2.5, 3, 3.5, 4, 5, 6, 8];       // Grad; Millimeter an der Stellschraube
export const ZUBEHOER = {
  wagen: ['Messwagen', /^Messwagen PHYWE 11306/, 'Messwagen auf die Fahrbahn setzen'], start: ['Startvorrichtung', /^Startvorrichtungen/, 'Startvorrichtung anschrauben'],
  rolle: ['Umlenkrolle', /Umlenkrollen/, 'Umlenkrolle anschrauben'], gewichte: ['Gewichtsteller', /^Schlitzgewichte und Gewichtsteller/, 'Gewichtsteller an den Faden hängen'], last: ['Gewichte 400 g', /Gewichte 400 g/, 'Gewichte 400 g bereitlegen'],
  schranken: ['Gabellichtschranken', /^Gabellichtschranken/, 'zwei Gabellichtschranken einschwenken'], timer: ['Timer 2-1', /Timer 2-1“ PHYWE/, 'Timer danebenstellen und anschließen'],
};
export const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',').replace(/^-(0(,0+)?)$/, '$1').replace('-', '−');

// ---------------------------------------------------------------- Oberflächen
const schrift = (g, t, x, y, px, f = '#1a2c33', dick = 600, wo = 'center') => { g.fillStyle = f; g.font = `${dick} ${px}px Arial, Helvetica, sans-serif`; g.textAlign = wo; g.textBaseline = 'middle'; g.fillText(t, x, y); };
export const KNOPF_W = { dunkel: .5, lauf: -.12 };
function timerfront(g, b, h) {
  const X = u => u * b, Y = v => v * h, kasten = (u0, v0, u1, v1) => { g.fillStyle = '#a9dde4'; g.beginPath(); g.roundRect(X(u0), Y(v0), X(u1 - u0), Y(v1 - v0), 6); g.fill(); };
  g.fillStyle = '#efece6'; g.fillRect(0, 0, b, h); schrift(g, 'Timer 2-1', X(.09), Y(.13), 36, '#26282c', 500, 'left');
  g.fillStyle = '#7f8f96'; g.fillRect(X(.105) - 5, Y(.2) - 5, X(.42) + 10, Y(.27) + 10); g.fillStyle = '#160505'; g.fillRect(X(.105), Y(.2), X(.42), Y(.27));
  schrift(g, 'Gate', X(.75), Y(.2), 24, '#26282c', 500); kasten(.665, .31, .9, .62); schrift(g, 't/s', X(.78), Y(.37), 36, '#1a2c33', 700); schrift(g, 'Count', X(.625), Y(.49), 24, '#26282c', 500); schrift(g, 'Reset', X(.33), Y(.53), 26, '#26282c', 500);
  const puls = (x, y, n) => { g.strokeStyle = '#1a2c33'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { g.lineTo(x + i * 20 + 6, y); g.lineTo(x + i * 20 + 6, y - 16); g.lineTo(x + i * 20 + 16, y - 16); g.lineTo(x + i * 20 + 16, y); } g.lineTo(x + n * 20 + 2, y); g.stroke(); }; puls(X(.684), Y(.47), 1); puls(X(.765), Y(.475), 2); puls(X(.83), Y(.55), 3);
  g.strokeStyle = '#1a2c33'; g.lineWidth = 2.5; for (const a of [-1.2, -.5, .12, .75]) { g.beginPath(); g.moveTo(X(KNOPF[0]) + Math.sin(a) * 32, Y(KNOPF[1]) - Math.cos(a) * 32); g.lineTo(X(KNOPF[0]) + Math.sin(a) * 44, Y(KNOPF[1]) - Math.cos(a) * 44); g.stroke(); }
  kasten(.03, .81, .11, .97); kasten(.18, .7, .52, .97); kasten(.57, .7, .91, .97); schrift(g, 'Start', X(.068), Y(.79), 22, '#26282c', 500); g.fillStyle = '#26282c'; g.fillRect(X(.05), Y(.6), X(.036), Y(.045));
  for (const [i, u] of [[0, .35], [1, .74]]) { schrift(g, 'Light Barrier ' + (i + 1), X(u), Y(.745), 23, '#1a2c33', 600); schrift(g, 'Imp.', X(u - .115), Y(.81), 20, '#1a2c33', 600); schrift(g, '+5V', X(u + .115), Y(.81), 20, '#1a2c33', 600); }
}
neueMaterialien({
  wagenblau: { color: '#3b43a8', roughness: .4 }, timerblau: { color: '#262747', roughness: .55 }, timergrau: { color: '#c9cbbd', roughness: .6 }, halterschwarz: { color: '#202226', roughness: .38, metalness: .35 }, blende: { color: '#141516', roughness: .6 }, rfacryl: { color: '#dfe9ec', roughness: .08, transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide },
  stahlklotz: { color: '#25272b', roughness: .42, metalness: .4 }, nummern: { map: () => leinwand(256, 128, g => { for (const i of [0, 1]) { g.fillStyle = '#f4f3ee'; g.fillRect(i * 128, 0, 128, 128); schrift(g, i + 1, i * 128 + 64, 70, 104, '#17181b', 800); } }), roughness: .5 },
  timerfront: { map: () => leinwand(1024, Math.round(1024 * TH / TB), timerfront), roughness: .5 },
  klotzname: { map: () => leinwand(512, 192, (g, b, h) => { g.fillStyle = '#25272b'; g.fillRect(0, 0, b, h); schrift(g, 'PHYWE', 370, 60, 64, '#c9ccd0', 900); schrift(g, 'm 400 g', 380, 145, 52, '#c9ccd0', 500); }), roughness: .45 },
  marke: { color: '#000000', emissive: '#ff4020', emissiveIntensity: 1.4 },
});
const SEG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
export function siebensegment(g, text, x, y, h, an, aus) { // Ziffern von rechts nach links
  const b = h * .52, d = h * .1, lage = { a: [0, 0, 1], b: [b, 0, 0], c: [b, h / 2, 0], d: [0, h, 1], e: [0, h / 2, 0], f: [0, 0, 0], g: [0, h / 2, 1] }; g.lineCap = 'butt'; g.lineWidth = d; let punkt = false;
  for (const z of [...text].reverse()) { if (z === '.') { punkt = true; continue; } x -= b + h * .3; for (const s in lage) { const [u, v, quer] = lage[s]; g.strokeStyle = z !== ' ' && SEG[z]?.includes(s) ? an : aus; g.beginPath(); quer ? (g.moveTo(x + u + d * .6, y + v), g.lineTo(x + u + b - d * .6, y + v)) : (g.moveTo(x + u, y + v + d * .6), g.lineTo(x + u, y + v + h / 2 - d * .6)); g.stroke(); } if (punkt) { g.fillStyle = an; g.fillRect(x + b + d * .7, y + h - d * .5, d * 1.1, d * 1.1); punkt = false; } }
  if (punkt) { g.fillStyle = an; g.fillRect(x - h * .3 + d * .7, y + h - d * .5, d * 1.1, d * 1.1); }
}
export const anzeigetext = w => w >= 100 ? w.toFixed(1) : w >= 10 ? w.toFixed(2) : w >= 1 ? w.toFixed(3) : w.toFixed(4).slice(1);   // vier Stellen

// ---------------------------------------------------------------- Formen
const ziehe = (p, tief, fase = .001) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a / 1000, b / 1000))), { depth: tief - 2 * fase, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelOffset: -fase, bevelSegments: 1 }).translate(0, 0, -tief / 2 + fase);
const KAPPE = ziehe([[-46, 5], [-20, 5], [-16, 9], [16, 9], [20, 5], [46, 5], [46, 17], [40, 21], [40, 27], [46, 31], [46, 43], [24, 43], [19, 38], [-19, 38], [-24, 43], [-46, 43], [-46, 31], [-40, 27], [-40, 21], [-46, 17]], .012);
const GABEL = ziehe([[-58, -14], [-58, 6], [-108, 6], [-108, 48], [-58, 48], [-58, 64], [-136, 64], [-136, -14]], .022, .0015);          // Querschnitt z/y, offen zur Bahn
const ROLLENBOCK = ziehe([[-41, -56], [41, -56], [41, 21], [21, 21], [21, -22], [-21, -22], [-21, 21], [-41, 21]], .021, .0015);
const ENDHALTER = ziehe([[-18, 0], [10, 0], [10, 44], [-3, 44], [-18, 22]], .012);
const SCHLITZGEWICHT = (() => { const s = new THREE.Shape(); s.absarc(0, 0, .0112, .12, 2 * PI - .12); s.lineTo(.002, -.0013); s.absarc(0, 0, .002, 2 * PI - .6, .6, true); return new THREE.ExtrudeGeometry(s, { depth: .0032, bevelEnabled: false, curveSegments: 20 }).rotateX(-PI / 2); })();
const griffkasten = (ziel, b, h, t, x, y, z, aktion) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = aktion; ziel.add(m); return m; };
const NETZ = [.05, .013, -.2, 0]; // Ende der Leitung vom Timer hinter der Bahn, von dort zur Steckdose
const gruppeAus = (raum, ziel, baue) => { const s = new Sammler(raum), g = new THREE.Group(); baue(s); s.fertig(g); ziel?.add(g); return g; };

// ---------------------------------------------------------------- Versuch
let app = null;
export class Versuch {
  constructor(t) {
    Object.assign(this, { t, hat: new Set(), griffe: [], raeume: [...t.griff.userData.aktion.raeume], fuss: 0, fahrt: new Fahrt(), greift: null, holt: false, protokoll: null, lauf: null, beiAenderung: null, timerteil: null, kabelStand: '', schmutzig: true });
    t.versuch = this; versuche.add(this); app.versuche = versuche; lehr.gibGriffFrei(t); const K = lehr.anTischkante(t, UEBER, .035); this.kante = K.kante; t.extra = { links: K.links, rechts: .66, hub: 0 }; this.basis = .66 - K.links; lehr.stelleUm(t, t.stufe);
    const f = this.fahrt, u = this.timer = new Timer(f); f.beiSchranke = (i, d, z) => { if (this.strom) u.schranke(i, d, z); this.schmutzig = true; }; u.beiWert = (i, w) => this.miss(i, w); f.haken = false; f.fest = false; f.faden = false; f.x = 0; f.hand = true;
    this.wurzel = new THREE.Group(); this.wurzel.name = 'Versuch'; this.bahn = new THREE.Group(); this.wurzel.add(this.bahn); t.koerper.add(this.wurzel); this.baue(); haken.neu?.(this); this.lege();
  }
  get raum() { return this.t.raum; }
  get vollstaendig() { return Object.keys(ZUBEHOER).every(k => this.hat.has(k) || (k === 'rolle' || k === 'gewichte') && !this.kante); }
  fehlt() { return Object.keys(ZUBEHOER).filter(k => !this.hat.has(k) && !((k === 'rolle' || k === 'gewichte') && !this.kante)); }

  // ------------------------------------------------------------ Teile
  baue() {
    const r = this.t.raum, B = this.bahn, W = this.teile = {}, ich = this, griff = (ziel, m, ding, r2 = 2.6) => { const g = griffkasten(ziel, ...m, { raeume: this.raeume, reichweite: r2, versuch: this, fahrbahn: this.t, u: this.t.u, ...ding }); this.griffe.push(g); return g; };
    // Endhalter mit Plastilin am rechten Ende (gehört immer dazu), Griff der Bahn selbst
    gruppeAus(r, B, s => s.dazu('rfacryl', ENDHALTER, .742, OBEN, .034).zyl('chrom', .004, .012, .726, OBEN + .0325, .034, { rz: PI / 2, n: 14 }).zyl('schwarz', .0065, .018, .7105, OBEN + .0325, .034, { rz: PI / 2, n: 18 }).zyl('schwarz', .006, .01, .742, OBEN - .052, .034, { n: 16 }));
    griff(B, [1.5, .06, .11, 0, .055, 0], { text: () => 'Versuchsplatz öffnen' + (this.fehlt().length ? ' · Zubehör fehlt noch' : ''), platz: true, tun: () => app.messplatz.oeffne(this) }, 2.8);
    // Messwagen 11306.00 mit Blende, Haltemagnet und Gewindestange
    W.wagen = gruppeAus(r, B, s => {
      for (const v of [-1, 1]) s.dazu('wagenblau', KAPPE, v * .059, 0, 0, 0, PI / 2, 0).kasten('eloxiert', .108, .009, .026, 0, .0375, v * .032).kasten('eloxiert', .108, .009, .026, 0, .0125, v * .032).kasten('eloxiert', .108, .026, .018, 0, .025, v * .028).kasten('weiss', .0004, .006, .02, v * .0652, .02, 0);
      s.kasten('eloxiert', .108, .003, .06, 0, .034, 0).kasten('schwarz', .104, .008, .04, 0, .012, 0); for (const x of [-.038, .038]) for (const z of [-.03, .03]) s.zyl('schwarz', .008, .005, x, .008, z, { rx: PI / 2, n: 20 }); s.zyl('metall', .0019, .075, 0, .07, 0, { n: 10 });
      s.kasten('halterschwarz', .022, .01, .012, 0, .0245, -.048).kasten('blende', .1, .0016, .042, 0, .03, -.068).zyl('chrom', .002, .012, -.07, .024, 0, { rz: PI / 2, n: 10 }).zyl('chrom', .0062, .008, -.071, .024, 0, { rz: PI / 2, n: 20 }).zyl('chrom', .002, .012, .069, .024, 0, { rz: PI / 2, n: 10 });
    }); W.wagen.position.y = OBEN;
    this.ladung = new THREE.Group(); W.wagen.add(this.ladung);
    griff(W.wagen, [.14, .05, .1, 0, .025, 0], { zieh: 'wagen', text: () => this.greift === 'wagen' ? 'Wagen loslassen' : this.bereit ? (this.hat.has('start') ? 'Wagen starten' : 'Wagen verschieben') : 'Wagen zurückholen', tun: () => this.hat.has('start') ? this.los() : this.greife('wagen') });
    griff(W.wagen, [.05, .05, .036, 0, .086, 0], { text: () => this.fahrt.klotz < 2 ? `Zusatzmasse 400 g auflegen · jetzt ${this.fahrt.klotz * 400} g` : 'Zusatzmassen abnehmen', tun: () => this.stelle('klotz', (this.fahrt.klotz + 1) % 3), nur: 'last' });
    // Startvorrichtung 11309.00: Stößel, drei Raststellungen, Drahtauslöser
    W.start = gruppeAus(r, B, s => s.kasten('alu', .03, .008, .03, -.728, OBEN + .004, 0).kasten('alu', .014, .01, .014, -.722, OBEN + .011, 0).zyl('alu', .0125, .046, -.72, OBEN + .024, 0, { rz: PI / 2, n: 30 }).zyl('alu', .016, .007, -.738, OBEN + .024, 0, { rz: PI / 2, n: 30 }).zyl('alu', .008, .016, -.692, OBEN + .024, 0, { rz: PI / 2, n: 24 }).zyl('schwarz', .006, .01, -.733, OBEN - .055, 0, { n: 16 })
      .rohr('metall', [[-.738, OBEN + .038, 0], [-.739, OBEN + .1, .002], [-.735, OBEN + .17, .004], [-.728, OBEN + .235, .004]], .0016, 6).zyl('schwarz', .005, .012, -.7275, OBEN + .241, .004, { n: 16 }).zyl('schwarz', .008, .003, -.727, OBEN + .249, .004, { n: 18 }));
    this.stoessel = gruppeAus(r, W.start, s => s.zyl('halterschwarz', .0045, .034, 0, OBEN + .024, 0, { rz: PI / 2, n: 18 })); this.spanner = gruppeAus(r, W.start, s => s.zyl('halterschwarz', .005, .02, 0, OBEN + .024, 0, { rz: PI / 2, n: 18 }).zyl('chrom', .0065, .004, -.01, OBEN + .024, 0, { rz: PI / 2, n: 18 }));
    griff(W.start, [.05, .24, .05, -.73, OBEN + .16, 0], { text: () => this.bereit ? 'Drahtauslöser drücken: Wagen starten' : 'Wagen an die Startvorrichtung schieben', tun: () => this.los() }); griff(W.start, [.1, .035, .05, -.73, OBEN + .02, 0], { text: () => 'Feder spannen · ' + this.stosstext(), tun: () => this.stelle('stoss', (this.fahrt.stoss + 1) % STOSS.length) });
    // Umlenkrolle 11305.10 mit Halter
    W.rolle = gruppeAus(r, B, s => { s.dazu('halterschwarz', ROLLENBOCK, ROLLE_X, OBEN, 0, 0, PI / 2, 0); for (const v of [-1, 1]) s.kasten('halterschwarz', .052, .012, .005, .772, OBEN - .035, v * .0435).zyl('halterschwarz', .006, .01, ROLLE_X, OBEN - .035, v * .05, { rx: PI / 2, n: 18 }); s.zyl('metall', .0009, .046, ROLLE_X, OBEN + FADEN - ROLLE_R, 0, { rx: PI / 2, n: 8 }); });
    this.rad = gruppeAus(r, W.rolle, s => { s.dazu('rfacryl', new THREE.TorusGeometry(ROLLE_R - .0012, .0014, 8, 36)).zyl('rfacryl', ROLLE_R - .002, .0012, 0, 0, 0, { rx: PI / 2, n: 30 }).zyl('schwarz', .002, .004, 0, 0, 0, { rx: PI / 2, n: 14 }); for (let i = 0; i < 10; i++) s.kasten('blende', .0018, .006, .0016, Math.sin(i * PI / 5) * .0078, Math.cos(i * PI / 5) * .0078, 0, 0, 0, -i * PI / 5); }); this.rad.position.set(ROLLE_X, OBEN + FADEN - ROLLE_R, 0);
    griff(W.rolle, [.055, .085, .1, ROLLE_X, OBEN - .012, 0], { nur: 'gewichte', text: () => this.fahrt.faden ? 'Faden aushängen: kein Antrieb' : 'Faden über die Rolle legen', tun: () => this.stelle('faden', !this.fahrt.faden) });
    // Gewichtsteller am Seidenfaden
    W.gewichte = new THREE.Group(); this.wurzel.add(W.gewichte); this.teller = gruppeAus(r, W.gewichte, s => s.zyl('metall', .0011, .07, 0, -.036, 0, { n: 8 }).zyl('metall', .0112, .003, 0, -TELLER + .0025, 0, { n: 30 }).dazu('metall', new THREE.TorusGeometry(.0035, .0008, 6, 16), 0, .0025, 0)); this.stapel = new THREE.Group(); this.teller.add(this.stapel);
    griff(this.teller, [.06, .1, .06, 0, -.066, 0], { text: () => this.fahrt.stueck < MASSE.stuecke ? `10 g auflegen · jetzt ${this.antriebstext()}` : 'Schlitzgewichte zurück auf den Wagen', tun: () => this.stelle('stueck', this.fahrt.stueck < MASSE.stuecke ? this.fahrt.stueck + 1 : 0) });
    this.fadenbild = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(24 * 3), 3)), new THREE.LineBasicMaterial({ color: '#e9e7e0', toneMapped: false })); this.fadenbild.frustumCulled = false; W.gewichte.add(this.fadenbild);
    W.last = new THREE.Group(); B.add(W.last);
    // zwei Gabellichtschranken compact 11207.20 auf Haltern 11307.00
    W.schranken = new THREE.Group(); B.add(W.schranken); const U = (i, k) => { const g = new THREE.PlaneGeometry(.016, .016), u = g.attributes.uv; for (let n = 0; n < 4; n++) u.setX(n, (u.getX(n) + i) / 2); return g; };
    this.schranke = [0, 1].map(i => {
      const g = gruppeAus(r, W.schranken, s => { s.dazu('halterschwarz', GABEL, 0, 0, 0, 0, -PI / 2, 0).kasten('halterschwarz', .012, .007, .066, 0, -.0195, -.084).zyl('halterschwarz', .006, .012, 0, -.029, -.1, { n: 18 }).dazu('nummern', U(i), 0, .055, -.0572); s.dazu('nummern', U(i).rotateX(-PI / 2), 0, .0644, -.075); [['gelb', .03], ['weiss', .014], ['rot', -.002]].forEach(([m, y]) => s.zyl(m, .0045, .01, 0, y + .004, -.14, { rx: PI / 2, n: 16 })); });
      g.position.y = OBEN; g.scale.z = 1; const led = new THREE.Mesh(new THREE.SphereGeometry(.0028, 12, 8), mat('ledaus', r)); led.position.set(0, .0645, -.098); g.add(led); const strich = new THREE.Mesh(new THREE.BoxGeometry(.0009, .0006, .112), mat('marke', r)); strich.name = 'marke'; strich.position.set(0, .0008, 0); strich.visible = false; g.add(strich);
      griff(g, [.045, .09, .085, 0, .024, -.1], { zieh: i, text: () => (this.greift === i ? 'loslassen · ' : `Lichtschranke ${i + 1} verschieben · `) + this.ortstext(i), tun: () => this.greife(i) }); return { g, led, strich };
    });
    // Timer 2-1 vor der Bahn, Frontplatte zur Beobachterin oder zum Beobachter
    W.timer = new THREE.Group(); this.wurzel.add(W.timer); const T = gruppeAus(r, W.timer, s => {
      timergehaeuse(s, true, 'start');
    }); W.timer.position.set(0, 0, .143); this.knopf = gruppeAus(r, W.timer, s => s.zyl('schwarz', .0062, .008, 0, 0, .004, { rx: PI / 2, n: 24 }).kasten('schwarz', .0035, .0165, .009, 0, .0015, .0045).kasten('weiss', .0008, .006, .0004, 0, .0065, .0092)); this.knopf.position.set(...this.front(...KNOPF, .0545));
    const c = document.createElement('canvas'); c.width = 420; c.height = 134; this.schirm = new THREE.CanvasTexture(c); this.schirm.colorSpace = THREE.SRGBColorSpace; const d = new THREE.Mesh(new THREE.PlaneGeometry(TB * .42, TH * .27), new THREE.MeshBasicMaterial({ map: this.schirm, toneMapped: false })); d.position.set(...this.front(.315, .335, .0548)); W.timer.add(d); this.gate = new THREE.Mesh(new THREE.CircleGeometry(.0014, 12), mat('ledaus', r)); this.gate.position.set(...this.front(.75, .26, .0548)); W.timer.add(this.gate);
    griff(W.timer, [.12, .1, .07, -.035, .058, .03], { text: () => 'Timer zurücksetzen (Reset)', tun: () => this.nulle() }); griff(W.timer, [.066, .1, .07, .06, .058, .03], { text: () => 'Timer umstellen auf ' + (this.timer.art === 'lauf' ? 'Dunkelzeit' : 'Laufzeit'), tun: () => this.stelle('art', this.timer.art === 'lauf' ? 'dunkel' : 'lauf') });
    this.kabel = new THREE.Group(); this.wurzel.add(this.kabel); T.name = 'Timer';
  }
  // Der Timer hängt mit seinem Steckernetzgerät am Strom. Die dünne Leitung läuft unter der Bahn nach hinten. Im Escape-Room
  // stehen keine freien Steckdosen bereit, dort zählt er auch so.
  get strom() { return !this.netz || this.netz.strom; }
  versorge(dt) {
    let N = this.netz; if (this.spiel || !this.hat.has('timer')) { if (N) { N.loese(1.6); if (N.kabel) N.kabel.netz.visible = N.kabel.st.visible = false; this.netz = null; } return false; }
    if (!N) { N = this.netz = netzkabel(this.t, this.wurzel, NETZ); this.hatStrom = true; } if (!N.anschluss) N.verbinde(1.6);
    const neu = N.zieheKabel(dt), s = N.strom; if (N.kabel) N.kabel.st.scale.set(1.7, 1.15, 1.7);
    if (s !== this.hatStrom) { this.hatStrom = s; this.timer.reset(); this.lauf = null; this.schmutzig = true; if (!s) app.melde?.('Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.', 4500); }
    return neu;
  }
  front(u, v, z) { return [(u - .5) * TB, .058 + (.5 - v) * TH, z]; }
  get bereit() { return this.fahrt.fest && !this.holt; }

  // ------------------------------------------------------------ Zubehör
  nimmAuf(k) {
    if (this.hat.has(k)) return; this.hat.add(k); const f = this.fahrt; if (k === 'wagen') f.hand = false; if (k === 'start') f.haken = true; if (this.hat.has('wagen') && this.hat.has('start') && !f.fest) { f.raste(); } if ((k === 'rolle' || k === 'gewichte') && this.zugMoeglich) f.faden = true; this.nulle(); this.lege();
  }
  get zugMoeglich() { return this.hat.has('rolle') && this.hat.has('gewichte') && this.kante; }
  alles() { for (const k of this.fehlt()) this.nimmAuf(k); this.lege(); }
  // Darf dieses Teil aus dem Schrank an die Bahn? Liefert den Schlüssel in ZUBEHOER
  static passt(teil) { return teil.zubehoer || Object.keys(ZUBEHOER).find(k => ZUBEHOER[k][1].test(teil.n)); }
  aufsetzen(teil) { // aus der Hand; die Kästen gehen danach zurück in den Schrank, der Timer bleibt am Versuch
    const k = Versuch.passt(teil); if (k === 'timer') { this.timerteil = teil; lehr.gibAb(teil); } else lehr.legeZurueck(teil); this.nimmAuf(k);
  }

  // ------------------------------------------------------------ Einstellungen
  get mFaden() { return Math.round(this.fahrt.mAntrieb * 1000); }
  get mGesamt() { return Math.round(this.fahrt.gesamt * 1000); }
  get grad() { return this.fahrt.winkel * 180 / PI; }
  antriebstext() { return this.fahrt.faden ? this.mFaden + ' g am Faden' : 'kein Antrieb'; }
  stosstext() { return this.fahrt.stoss ? 'Stufe ' + this.fahrt.stoss : 'ohne Stoß, nur loslassen'; }
  weg(i) { return this.fahrt.schranken[i] - vorne; }
  ortstext(i) { return `Skala ${zahl((this.fahrt.schranken[i] - BAHN.skala) * 100)} cm, Weg ${zahl(this.weg(i) * 100)} cm`; }
  stelle(was, wert) { // während der Fahrt bleibt alles, wie es ist
    const f = this.fahrt; if (f.laeuft && was !== 'art') return; if (this.spiel && was !== 'art') { app.melde?.('Im Escape-Room bleibt diese Einstellung, wie sie ist.'); return; } if (was === 'faden') { if (!this.zugMoeglich) return; f.faden = wert; } else if (was === 'stueck') { if (!this.zugMoeglich) return; f.stueck = Math.min(MASSE.stuecke, Math.max(0, wert)); } else if (was === 'art') { this.timer.stelle(wert); this.lauf = null; } else if (was === 'klotz' || was === 'stoss') f[was] = wert;
    else if (was === 'neigung') { this.fuss = 0; this.t.extra.hub = 0; lehr.stelleUm(this.t, wert); } else if (was === 'fuss') { this.fuss = wert; this.t.extra.hub = wert / 1000; lehr.stelleUm(this.t, 0); } if (was !== 'art') this.timer.reset(); this.lege();
  }
  schiebe(i, x) { const X = Math.min(.62, Math.max(vorne + .03, vorne + Math.round((x - vorne) * 200) / 200)), f = this.fahrt; if (Math.abs(f.schranken[1 - i] - X) < .045 || X === f.schranken[i]) return; if ((i ? X - f.schranken[0] : f.schranken[1] - X) < 0) return; f.schranken[i] = X; this.lege(); }
  nulle() { this.timer.reset(); this.schmutzig = true; app.unruhe(); }
  los() { if (!this.hat.has('wagen') || !this.hat.has('start')) return; if (this.greift !== null) this.lass(); if (this.bereit) this.starte(); else this.holt = true; this.fahrt.hand = this.holt; app.unruhe(); }
  starte() {
    const f = this.fahrt; if (!f.loese()) return; if (this.strom && this.hat.has('timer') && this.hat.has('schranken')) { this.timer.start(); this.lauf = { schluessel: this.schluessel(), titel: this.titel(), mA: f.mAntrieb, m: f.gesamt, winkel: f.winkel, stoss: f.stoss, art: this.timer.art, wege: [this.weg(0), this.weg(1)] }; } this.schmutzig = true; app.unruhe();
  }
  schluessel() { return [this.mFaden, this.mGesamt, this.grad.toFixed(3), this.fahrt.stoss].join('|'); }
  titel() { const f = this.fahrt; return [f.faden ? this.antriebstext() : '', f.winkel > .05 ? `Neigung ${zahl(this.grad, 0)}°` : this.fuss ? `Fuß +${zahl(this.fuss, this.fuss % 1 ? 1 : 0)} mm` : '', f.stoss ? 'Startstoß ' + f.stoss : '', `m = ${this.mGesamt} g`].filter(Boolean).join(' · '); }
  miss(i, w) { this.schmutzig = true; if (this.lauf && !this.lauf[i]) { this.lauf[i] = true; this.beiMesswert?.(this.lauf, this.lauf.wege[i], w); } }

  // ------------------------------------------------------------ Mit der Hand verschieben (Wagen oder Lichtschranke)
  greife(was) { if (this.greift === was) { this.lass(); return; } this.greift = was; this.versatz = null; if (was === 'wagen') { this.holt = false; this.fahrt.hand = true; this.fahrt.fest = false; this.fahrt.v = 0; this.lauf = null; } this.lege(); }
  folge(strahl) { // Schnitt des Blickstrahls mit der Bahnebene, in Bahnkoordinaten
    if (this.greift === null) return; const s = strahl.clone(), M = new THREE.Matrix4().copy(this.bahn.matrixWorld).invert(); s.applyMatrix4(M); const y = OBEN + .03, k = (y - s.origin.y) / s.direction.y; if (!(k > 0 && k < 6)) return; let x = s.origin.x + s.direction.x * k; const ist = this.greift === 'wagen' ? this.fahrt.x : this.fahrt.schranken[this.greift]; this.versatz ??= ist - x; x += this.versatz;
    if (this.greift === 'wagen') { this.fahrt.setze(x); this.fahrt.hand = true; this.schmutzig = true; } else this.schiebe(this.greift, x); app.unruhe();
  }
  lass() { const f = this.fahrt; if (this.greift === 'wagen') { f.hand = false; if (f.haken && f.x < BAHN.start + .03) f.raste(); } this.greift = null; this.lege(); app.unruhe(); }

  // ------------------------------------------------------------ Darstellung
  lege() { // alles, was sich nur beim Umbauen ändert
    const t = this.t, f = this.fahrt, w = NEIGUNG[t.stufe] * PI / 180 + Math.asin((t.extra.hub || 0) / this.basis), W = this.teile, r = t.extra.rechts; f.winkel = w; this.wurzel.position.set(-t.mitte[0], 0, -t.mitte[1]);
    this.bahn.matrixAutoUpdate = false; this.bahn.matrix.makeTranslation(r, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(-w)).multiply(new THREE.Matrix4().makeTranslation(-r, 0, 0)); this.bahn.matrixWorldNeedsUpdate = true;
    for (const k in W) W[k].visible = this.hat.has(k); W.gewichte.visible = this.zugMoeglich && f.faden; W.rolle.visible = this.hat.has('rolle') && this.kante; const m = new THREE.Matrix4(); this.rollpunkt = new THREE.Vector3(ROLLE_X, OBEN + FADEN - ROLLE_R, 0).applyMatrix4(m.copy(this.bahn.matrix)); f.fall = Math.max(.05, t.ort.y + this.rollpunkt.y - HAENGT - TELLER);
    this.ladung.clear(); this.stapel.clear(); const S = (z, n, y) => { if (n) gruppeAus(t.raum, z, s => { for (let i = 0; i < n; i++) s.dazu(i % 2 ? 'metall' : 'messing', SCHLITZGEWICHT, 0, y + i * .0034, 0, 0, i * 1.9, 0); }); };
    if (f.klotz) gruppeAus(t.raum, this.ladung, s => { for (let i = 0; i < f.klotz; i++) s.kasten('stahlklotz', .1, .0118, .046, 0, .0445 + i * .0122, 0).dazu('klotzname', new THREE.PlaneGeometry(.046, .017).rotateX(-PI / 2), .02, .0506 + i * .0122, .006); }); S(this.ladung, MASSE.stuecke - (f.faden ? f.stueck : 0), (f.klotz ? .0386 + f.klotz * .0122 : .0358)); if (this.zugMoeglich) S(this.stapel, f.stueck, -TELLER + .0042);
    this.schranke.forEach((q, i) => { q.g.position.x = f.schranken[i]; q.strich.visible = this.greift === i; }); this.stoessel.position.x = -.671 - .002 * f.stoss; this.spanner.position.x = -.748 - f.stoss * .005; this.knopf.rotation.z = KNOPF_W[this.timer.art] ?? 0;
    for (const g of this.griffe) { let o = g, da = !(g.userData.aktion.nur && !this.hat.has(g.userData.aktion.nur)); while (o && o !== this.wurzel) { if (o !== g && !o.visible) da = false; o = o.parent; } const i = app.griffe.indexOf(g); if (da && i < 0) app.griffe.push(g); else if (!da && i >= 0) app.griffe.splice(i, 1); }
    this.verkable(); this.belichte(); this.schmutzig = true; this.zeichne(); this.beiAenderung?.(); app.unruhe();
  }
  verkable() {
    const f = this.fahrt, T = this.hat.has('timer'), stand = [T, !!this.spiel, this.hat.has('schranken'), this.hat.has('start'), f.schranken, f.winkel, this.t.licht].join(); if (stand === this.kabelStand) return; this.kabelStand = stand; for (const n of this.kabel.children) n.geometry.dispose(); this.kabel.clear(); if (!T) return;
    const s = new Sammler(this.t.raum), P = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(this.bahn.matrix).toArray(), Z = this.teile.timer.position.z, buchse = (k, i) => { const [x, y, z] = this.front(...BUCHSEN[k][i], .076); return [x, y, z + Z]; };
    const zug = (m, von, k, i, seite, d) => { const n = buchse(k, i), [a, b, c] = von, X = seite * (TB / 2 + .03 + d); s.rohr(m, [[a, b, c], [a, b - .006, c - .018], [a + (X - a) * .06, Math.min(b * .3, .012), -.16 - d], [a + (X - a) * .16, .005 + d * .2, -.165 - d], [a + (X - a) * .75, .005, -.13 - d], [X, .005, -.03], [X, .005, Z + .02], [X * .97, .01, Z + .085], [n[0] + seite * .012, Math.max(.012, n[1] - .014), Z + .1], [n[0], n[1], Z + .088]], .0013, 5); };
    if (this.hat.has('schranken')) for (const i of [0, 1]) [['gelb', .034], ['schwarz', .018], ['rot', .002]].forEach(([m, y], k) => zug(m, P(f.schranken[i], OBEN + y, -.146), i, k, i ? 1 : -1, k * .005 + (i ? 0 : .02))); if (this.hat.has('start')) [['blau', -.728], ['rot', -.716]].forEach(([m, x], k) => zug(m, P(x, OBEN + .022, -.013), 'start', k, -1, k * .005));
    if (!this.spiel) { const [x, y, z] = NETZ; s.kasten('schwarz', .011, .01, .014, x, .03, Z - .071).rohr('schwarz', [[x, .03, Z - .077], [x, .024, Z - .094], [x, .005, Z - .13], [x, .004, -.09], [x, .004, z + .04], [x, y - .009, z]], .0017, 6); }
    s.fertig(this.kabel);
  }
  zeichne() { // alles, was sich während der Fahrt ändert
    const f = this.fahrt, W = this.teile; W.wagen.position.x = f.x; this.rad.rotation.z = -(f.x - BAHN.start) / ROLLE_R; if (this.stoessel) this.stoessel.position.x = -.671 - (f.fest ? .002 * f.stoss : f.stoss ? -.004 : .006);
    if (W.gewichte.visible && this.hat.has('wagen')) {
      const H = new THREE.Vector3(f.x + .075, OBEN + FADEN, 0).applyMatrix4(this.bahn.matrix), R = this.rollpunkt, w = f.winkel, zug = f.x - BAHN.start, lang = HAENGT + zug, tief = Math.min(lang, HAENGT + f.fall), y = R.y - tief, x = R.x + ROLLE_R, p = this.fadenbild.geometry.attributes.position, lose = lang - tief, A = Math.min(.09, Math.sqrt(Math.max(0, lose) * tief) * .4); let n = 0; const setze = (a, b, c) => p.setXYZ(n++, a, b, c);
      setze(H.x, H.y, H.z); for (let i = 0; i <= 5; i++) { const a = PI / 2 - w - (PI / 2 - w) * i / 5; setze(R.x + Math.cos(a) * ROLLE_R, R.y + Math.sin(a) * ROLLE_R, 0); } for (let i = 1; i <= 17; i++) { const k = i / 17, b = Math.sin(k * PI) * A; setze(x + Math.sin(k * 7) * b, R.y - k * tief, Math.cos(k * 5) * b * .8); } p.needsUpdate = true; this.teller.position.set(x, y, 0);
    }
    this.schranke.forEach((q, i) => { q.led.material = mat(f.dunkel[i] && this.hat.has('timer') ? 'ledrot' : 'ledaus', this.t.licht || this.t.raum); }); this.gate.material = mat(this.timer.zaehlt ? 'ledrot' : 'ledaus', this.t.licht || this.t.raum);
    const g = this.schirm.image.getContext('2d'); g.fillStyle = '#160505'; g.fillRect(0, 0, 420, 134); if (this.strom) siebensegment(g, anzeigetext(this.timer.anzeige).padStart(5, ' '), 400, 24, 86, '#ff3b22', '#2c0a08'); this.schirm.needsUpdate = true;
  }
  schritt(dt) {
    const f = this.fahrt; let bewegt = this.versorge(dt); if (!this.hat.has('wagen')) f.v = 0;
    if (this.holt) { const d = BAHN.start - f.x, s = Math.min(Math.abs(d), dt * Math.max(.25, Math.min(1.1, Math.abs(d) * 4))); f.setze(f.x + Math.sign(d) * s); f.hand = true; if (Math.abs(f.x - BAHN.start) < 1e-4) { this.holt = false; f.hand = false; f.raste(); this.timer.reset(); this.lauf = null; this.beiAenderung?.(); } bewegt = true; f.uhr += dt; }
    else if (this.hat.has('wagen')) { const lief = f.laeuft, fest = f.fest; if (f.schritt(dt)) bewegt = true; if (lief !== f.laeuft || fest !== f.fest) { this.beiAenderung?.(); bewegt = true; } } else f.uhr += dt;
    if (this.timer.zaehlt) { bewegt = true; if (this.timer.anzeige > 60) { this.timer.reset(); this.lauf = null; } } if (bewegt || this.schmutzig) { this.zeichne(); this.schmutzig = false; this.beiBild?.(); bewegt = true; } return bewegt;
  }
  belichte() { const o = this.t.ort; if (o && this.raum) this.fadenbild.material.color.set('#e9e7e0').multiplyScalar(lichtBei(this.raum, o.x, o.y + .1, o.z)); } // der Faden hat kein beleuchtetes Material
  setzeRaum(raum) { this.wurzel.traverse(n => { if (n.isMesh && n.name) n.material = mat(n.name, raum); }); this.kabelStand = ''; this.schmutzig = true; }
  wegDamit() { // Versuch auflösen, ohne die Fahrbahn selbst wegzuräumen
    this.netz?.loese(1.6); app.messplatz?.schliesse(this); for (const g of this.griffe) { const i = app.griffe.indexOf(g); if (i >= 0) app.griffe.splice(i, 1); } this.wurzel.removeFromParent(); this.wurzel.traverse(n => n.geometry?.dispose()); this.schirm.dispose(); versuche.delete(this); this.t.versuch = null; this.t.extra = null; if (this.timerteil) { const q = this.timerteil; this.timerteil = null; lehr.legeZurueck(q); }
  }
  abbauen() { this.wegDamit(); lehr.stelleUm(this.t, 0); lehr.legeZurueck(this.t); app.unruhe(1500); } // auch die Fahrbahn kommt zurück in den Schrank
}

// ---------------------------------------------------------------- Anbindung
const bahnUnter = a => { const t = a?.fahrbahn || a?.teil; return t?.modell === 'fahrbahn' && t.raum && t.ort !== 'heim' ? t : null; };
export const loslassen = { text: () => 'loslassen', tun: () => app.messplatz.greifend()?.lass() };
export const kannAufbauen = z => bahnUnter(z);
export function baueAuf(z) { const t = bahnUnter(z); if (!t) return null; const v = t.versuch || new Versuch(t); return v; }
export function richteVersucheEin(a) {
  app = a; lehr.haken.aufsetzen = (teil, a) => { const t = bahnUnter(a), k = t && Versuch.passt(teil); if (!k) return null; const v = t.versuch, da = v?.hat.has(k), geht = !(k === 'rolle' || k === 'gewichte') || (v ? v.kante : t.ort.y > .3); return { versuch: v, frei: !da && geht, text: () => da ? ZUBEHOER[k][0] + ' ist schon aufgebaut' : geht ? ZUBEHOER[k][2] : 'Das geht nur an einer freien Tischkante', tun: () => { if (!da && geht) { const w = t.versuch || new Versuch(t); w.aufsetzen(teil); } } }; };
}
export const belichteVersuche = () => { for (const v of versuche) v.belichte(); };
export function versuchSchritt(dt) { let b = false; for (const v of versuche) if (v.schritt(dt)) b = true; return b; }
