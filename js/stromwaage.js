// Kraft auf stromdurchflossene Leiter im Magnetfeld einer langen Spule in A315 (Fotos 112–117, Anleitung zu den eisenlosen
// Spulen): Zwei Zylinderspulen von je 50 cm stehen Stirn an Stirn, dazwischen bleibt ein Schlitz von 6 mm. Darin hängt ein
// Drahtrahmen an einem Kraftsensor. Unten im Rahmen fließt der Strom quer zum Feld, die Kraft zeigt nach unten oder oben.
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, ring, reihe, seiten, flaeche } from './nachbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { werkbank, zahl, klemm, buchse, leiste, netzstecker, leuchten, front } from './versuchsaufbau.js';
import { stelle, rundeck } from './laborgeraete.js';
import { sieben } from './roehre.js';
import { FENSTERTISCH } from './plan.js';
import { moebel } from './beweglich.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, random, hypot, round, log } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_stromwaage.mjs benutzt)
export const MU0 = 4e-7 * PI, LANG = 1, IMAX = 1.5, SEITE = .05; // Länge beider Hälften, größter Dauerstrom, untere Rahmenseite
// Schaltung der beiden Lagen: wirksame Windungen, Strecke, mittlerer Radius, Widerstand
export const SCHALTUNG = [
  { name: 'beide Lagen', n: 2660, l: 1, R: .0385, ohm: 30 }, { name: 'nur äußere', n: 1330, l: 1, R: .0402, ohm: 15.7 }, { name: 'nur innere', n: 1330, l: 1, R: .0368, ohm: 14.3 }, { name: 'gegeneinander', n: 0, l: 1, R: .0385, ohm: 30 }, { name: 'ohne Enden', n: 2128, l: .8, R: .0385, ohm: 24 },
];
export const RAHMEN = [{ n: 50, imax: 1, gramm: 8.5 }, { n: 100, imax: .5, gramm: 7.5 }];
export const flussdichte = (s, I) => MU0 * s.n / s.l * I * s.l / Math.hypot(s.l, 2 * s.R); // Mitte der Spule, in Tesla
export const kraft = (r, I, B) => r.n * SEITE * I * B; // N

// ---------------------------------------------------------------- Teile
const ZS = .21, Y = .078, VM = [-.4, -.17], AM = [.4, -.17], NG = [0, -.17], NGH = .152, FUSS = [.11, .03], SENSOR = .335, OBEN = .6, TASTE = [.5, .06]; // Achse der Spule, Spannungs- und Strommesser, Netzgerät, Stativ, Höhe des Kraftsensors und der Klemmen, Morsetaste
const TNGM = [44, 336, 704, 996]; // linke Kanten der vier Zeigerinstrumente am TNG 235 in Bildpunkten
neueMaterialien({
  nevakupfer: flaeche(1024, 64, '#a85a1e', (g, b, h) => { for (let i = 0; i < 256; i++) { g.fillStyle = i % 2 ? 'rgba(255,190,110,.22)' : 'rgba(60,20,0,.22)'; g.fillRect(i * 4, 0, 2, h); } }, { roughness: .24, metalness: .45 }), nevagrau: { color: '#4b5157', roughness: .5 }, netzschwarz: { color: '#1d1e20', roughness: .5 }, messweiss: { color: '#d9dbd3', roughness: .5 }, stativblau: { color: '#5b7f95', roughness: .5, metalness: .2 }, sensorhell: { color: '#c9ccc9', roughness: .45 }, etikett: flaeche(300, 90, '#e8e4d6', g => { g.strokeStyle = '#8a8676'; g.strokeRect(6, 6, 288, 78); schrift(g, '72 I-11', 215, 52, 34, '#2b3b66', 700); }),
  nevaschild: flaeche(900, 180, '#5a5f64', g => { g.fillStyle = '#d3b9a4'; g.fillRect(20, 14, 860, 92); schrift(g, '6534   2660 Wdg.   30 Ω   max. 1,5 A', 450, 60, 40, '#33261c', 600); }),
  tngfront: front(1300, 670, '#1b1c1e', [['VOLTCRAFT®   LABORNETZGERÄT   TNG 235', 650, 56, 36, '#e6e6e2', 600], ['AUSGANG', 122, 432, 23, '#e6e6e2'], ['0–30 V/0–2,5 A ⎓', 122, 460, 19, '#e6e6e2', 500], ['SPANNUNG', 330, 432, 23, '#e6e6e2'], ['STROM', 462, 432, 23, '#e6e6e2'], ['NETZ', 590, 432, 23, '#e6e6e2'], ['AUSGANG', 806, 432, 23, '#e6e6e2'], ['0–30 V/0–2,5 A ⎓', 806, 460, 19, '#e6e6e2', 500], ['SPANNUNG', 1010, 432, 23, '#e6e6e2'], ['STROM', 1160, 432, 23, '#e6e6e2']], g => {
    g.strokeStyle = '#d9d9d4'; g.lineWidth = 4; g.strokeRect(150, 26, 1000, 58);
    TNGM.forEach((x, k) => { const m = x + 130, y = 330; g.fillStyle = '#2b2d30'; g.fillRect(x - 8, 104, 276, 276); g.fillStyle = '#f3f2ec'; g.fillRect(x, 112, 260, 196); g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.arc(m, y, 150, -2.35, -.79); g.stroke(); for (let i = 0; i <= 10; i++) { const a = -2.35 + i * .156; g.lineWidth = i % 5 ? 2.5 : 5; strich(g, m + cos(a) * 150, y + sin(a) * 150, m + cos(a) * (i % 5 ? 162 : 170), y + sin(a) * (i % 5 ? 162 : 170)); } (k % 2 ? ['0', '1', '2', '3'] : ['0', '10', '20', '30']).forEach((t, i) => { const a = -2.35 + i * .52; schrift(g, t, m + cos(a) * 184, y + sin(a) * 184, 24, '#222', 600); }); schrift(g, k % 2 ? 'A' : 'V', m, 268, 40, '#222', 700); });
  }), tngrippe: { color: '#141517', roughness: .55, metalness: .3 },
  universalfront: front(1000, 1080, '#d9dbd3', [['QUANTITY', 130, 366, 28], ['RANGE', 290, 366, 28], ['AUTO', 400, 366, 28], ['→0←', 830, 366, 34], ['SENSOR', 420, 500, 38], ['USB', 860, 500, 32], ['UNIVERSAL-MESSINSTRUMENT', 950, 1040, 28, '#33383d', 500, 'right']], g => { g.fillStyle = '#8d97a0'; g.fillRect(50, 450, 900, 510); g.fillStyle = '#d9dbd3'; g.fillRect(745, 450, 12, 510); g.fillStyle = '#1a0a0c'; g.fillRect(40, 60, 920, 240); }),
});
function achteck(s, x, innen = false) { // Stirnplatte: grau, oben abgeschrägt, mit Loch in der Mitte
  const f = new THREE.Shape(), b = innen ? .05 : .064, o = innen ? .049 : .064; f.moveTo(-b, -Y); f.lineTo(b, -Y); f.lineTo(b, .03); f.lineTo(.034, o); f.lineTo(-.034, o); f.lineTo(-b, .03); const l = new THREE.Path(); l.absarc(0, 0, .032, 0, 2 * PI, true); f.holes.push(l); s.dazu('nevagrau', new THREE.ExtrudeGeometry(f, { depth: .006, bevelEnabled: false, curveSegments: 30 }), x - .003, 0, 0, 0, PI / 2);
}
export function nevaspule(s, v) { // eine Hälfte 6534: 50 cm, Innenende bei x = 0 mit halber Schlitzbreite Abstand; Achse im Ursprung
  const r = .042, a = .003, e = .5, m = v * (a + e) / 2, L = e - a; s.zyl('nevakupfer', r, L, m, 0, 0, { ...quer, n: 60, offen: true }).zyl('schwarz', .033, L, m, 0, 0, { ...quer, n: 40, offen: true }).zyl('nevakupfer', r + .0016, .024, v * .016, 0, 0, { ...quer, n: 60 * 1, offen: true }); achteck(s, v * (e + .003)); achteck(s, v * (a + .003), true); // zusätzliche Windungen neben dem Schlitz
  for (const w of seiten) s.zyl('chrom', .003, L, m, -Y + .02, w * .05, { ...quer, n: 14 }); const X = v * (e + .0062); s.dazu('nevaschild', new THREE.PlaneGeometry(.11, .022), X, -Y + .03, 0, 0, v * PI / 2); for (const [w, f] of [[-.03, 'rot'], [-.01, 'schwarz'], [.01, 'schwarz'], [.03, 'blau']]) s.zyl(f, .0046, .006, X + v * .002, -Y + .012, w, { ...quer, n: 18 });
  s.dazu('etikett', new THREE.PlaneGeometry(.05, .015), v * .42, .031, .0302, -.8);
}
function drahtrahmen(s, i) { // hängt mit der unteren Seite auf der Achse; Ursprung: Mitte der unteren Seite
  const m = i ? 'wickelgruen' : 'kupferdraht', d = i ? .0021 : .0025, h = .07, b = SEITE; s.kasten(m, d, .004, b + .004, 0, 0, 0).kasten(m, d, .004, b + .004, 0, h, 0); for (const v of seiten) s.kasten(m, d, h, .004, 0, h / 2, v * b / 2); s.zyl('schwarz', .0004, SENSOR - .04 - Y - h, 0, h + (SENSOR - .04 - Y - h) / 2, 0, { n: 6 }).kasten('papier', .0006, .012, .02, .002, h + .03, .012);
}
// Labornetzgerät VOLTCRAFT TNG 235 nach eigenem Foto: links Ausgang 1, rechts Ausgang 2, je zwei Zeigerinstrumente; die Zeiger setzt tngzeiger
export const TNG = { rot1: -.113, blau1: -.091, rot2: .026, blau2: .048, y: .036 };
export function tng235(s, griff = true) {
  const B = .27, H = .14, T = .2, F = T / 2; s.kasten('netzschwarz', B, H, T, 0, H / 2 + .01, 0).dazu('tngfront', new THREE.PlaneGeometry(B - .006, H - .006), 0, H / 2 + .01, F + .0006); for (const v of seiten) for (const w of [-.07, .07]) s.zyl('schwarz', .01, .01, v * .11, .005, w, { n: 16 });
  for (const [x, m] of [[TNG.rot1, 'rot'], [TNG.blau1, 'schwarz'], [TNG.rot2, 'rot'], [TNG.blau2, 'schwarz']]) buchse(s, m, x, TNG.y, F);
  for (const x of [-.066, -.039, .075, .106]) s.zyl('schwarz', .0105, .016, x, .04, F + .008, { ...tief, n: 28 }).kasten('papier', .0012, .008, .0006, x, .045, F + .0163); s.kasten('schwarz', .014, .02, .006, -.0125, .038, F + .002).kasten('anthrazit', .011, .017, .004, -.0125, .038, F + .0045, -.12);
  for (const v of seiten) for (const i of reihe(12)) for (const w of [0, 1]) s.kasten('schwarz', .034, .0008, .0035, v * (.052 + w * .042), H + .0104, -.055 + i * .0095); // Lüftungsschlitze
  for (const v of seiten) for (const i of reihe(6)) s.kasten('tngrippe', .0028, .1, .024, v * .07 + (i - 2.5) * .017, .09, -T / 2 - .012); // Kühlrippen
  if (griff) s.rohr('schwarz', [[0, H + .012, -.06], [0, H + .026, -.045], [0, H + .029, 0], [0, H + .026, .045], [0, H + .012, .06]], .0052, 24).kasten('chrom', .022, .004, .02, 0, H + .012, -.062).kasten('chrom', .022, .004, .02, 0, H + .012, .062);
}
export const tngzeiger = (W, x, z, y = 0, ziel) => { const Z = TNGM.map(u => W.gruppe(s => s.kasten('schwarz', .0009, .029, .0006, 0, .0145, 0), x + ((u + 130) / 1300 - .5) * .264, y + .08 + (.5 - 330 / 670) * .134, z + .1014, ziel)); return werte => werte.forEach((v, i) => { Z[i].rotation.z = .78 - klemm(v, 0, 1.05) * 1.56; }); }; // Anteile vom Endausschlag
function geraete(s) {
  for (const [[x, z], f, b] of [[VM, 'dreifront', 'bereich30v'], [AM, 'voltfront', 'bereich1a']]) stelle(s, x, z, 0, q => zehner(q, false, false, { front: f, bereich: b }));
  stelle(s, NG[0], NG[1], 0, q => tng235(q, false));
  stelle(s, NG[0], NG[1], 0, s => { const B = .2, H = .215, T = .2, F = T / 2; s.kasten('messweiss', B - .004, H - .004, T, 0, H / 2 + .008, -.004).dazu('messweiss', new THREE.ExtrudeGeometry(rundeck(B, H, .008), { depth: .012, bevelEnabled: false }), 0, H / 2 + .008, F - .013).dazu('universalfront', new THREE.PlaneGeometry(B - .014, H - .014), 0, H / 2 + .008, F - .0004); s.kasten('hvbeige', .036, .026, .034, -.018, .062, F + .017).zyl('schwarz', .003, .012, -.018, .056, F + .038, { ...tief, n: 12 }); for (const x of [-.069, -.039, .063]) s.zyl('schwarz', .0045, .004, x, .148, F + .001, { ...tief, n: 16 }); s.kasten('schwarz', .008, .007, .003, .067, .07, F); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .009, .008, v * .08, .004, w * .08, { n: 14 }); s.dazu('schwarz', new THREE.TorusGeometry(.045, .0065, 10, 24, PI).scale(1, .5, 1), 0, H + .012, 0, 0, PI / 2); }, NGH);
  leiste(s, .16, -.31, .24); netzstecker(s, .093, -.31); netzstecker(s, .227, -.31);
  // Stativ: Fuß, hohe Stange, unten der Kraftsensor, oben ein Querstab mit zwei isolierten Klemmen
  for (const [x, z] of [[-.05, .1], [.13, .045], [.03, -.12]]) { const l = hypot(x, z); s.kasten('stativblau', l, .026, .026, FUSS[0] + x / 2, .02, FUSS[1] + z / 2, 0, -Math.atan2(z, x)).zyl('stativblau', .015, .026, FUSS[0] + x, .014, FUSS[1] + z, { n: 20 }); } s.zyl('stativblau', .02, .04, FUSS[0], .03, FUSS[1], { n: 24 }).zyl('chrom', .0062, .78, FUSS[0], .41, FUSS[1], { n: 24 });
  { const w = Math.atan2(FUSS[0], ZS - FUSS[1]), l = hypot(FUSS[0], ZS - FUSS[1]); stelle(s, 0, ZS, -w, s => { s.kasten('sensorhell', .036, .036, .15, 0, 0, -.058).kasten('stativgrau', .0365, .0365, .02, 0, 0, .012).dazu('sensorpfeil', new THREE.PlaneGeometry(.034, .0162), 0, .004, .0222).zyl('metall', .0014, .022, 0, -.029, 0, { n: 10 }).kasten('stativblau', .03, .036, .036, 0, 0, -l + .004).zyl('chrom', .004, .05, 0, 0, -l + .045, { ...tief, n: 14 }); }, SENSOR); }
  s.zyl('chrom', .005, .2, FUSS[0] - .07, OBEN, FUSS[1] + .045, { rz: PI / 2, ry: .6, n: 18 }).kasten('metall', .026, .03, .026, FUSS[0], OBEN, FUSS[1]); for (const v of [0, 1]) s.zyl(v ? 'blau' : 'rot', .0055, .05, .01 + v * .03 - .02, OBEN, ZS - .1 + v * .03, { rx: PI / 2 - .3, n: 16 });
  stelle(s, TASTE[0], TASTE[1], -.25, s => { s.kasten('schwarz', .14, .014, .08, 0, .007, 0); for (const v of seiten) s.kasten('metall', .012, .03, .005, -.005, .028, v * .009); for (const [x, z] of [[-.055, 0], [.03, 0]]) s.zyl('metall', .0055, .018, x, .022, z, { n: 14 }); });
  s.zyl('spsweiss', .001, .001, -.73, .001, -.33).zyl('spsweiss', .001, .001, .73, .001, .33); // hält die Mitte des Modells im Ursprung
}
MODELLE.stromwaage = { baue: s => { geraete(s); for (const v of seiten) stelle(s, 0, ZS, 0, q => nevaspule(q, v), Y); }, schatten: [.45] };
MODELLE.nevaspule = { baue: s => { stelle(s, -.25, 0, 0, q => nevaspule(q, 1), Y); } };

const FARBEN = ['#ffd98a', '#7fd4ff'];
export class Stromwaage extends Messplatz {
  titel = 'Kraft auf einen Leiter im Magnetfeld';
  wissen = '<li><b>Null</b> · Der Kraftsensor trägt auch das Gewicht des Rahmens. Drücke bei offener Taste auf „Kraft auf null“.</li><li><b>Rahmen</b> · Nur die untere Seite, 5 cm lang, liegt quer im Feld. Bei 50 Windungen sind das zusammen 2,5 m Draht. Die Kräfte auf die senkrechten Seiten heben sich auf.</li><li><b>Eine Größe ändern</b> · Strom im Rahmen, Strom in der Feldspule, Zahl der Windungen am Rahmen.</li><li><b>Feldstärke</b> · Der Quotient F : (I · s) hängt nur vom Magnetfeld ab. So ist B festgelegt.</li><li><b>Feldspule umstecken</b> · Äußere und innere Lage haben verschiedene Querschnitte. Ändert sich die Kraft? Und wenn die Enden der Spule keinen Strom führen?</li><li><b>Feldkonstante</b> · Aus B, n/l und dem Spulenstrom folgt µ₀. Die Spule hat 2660 Windungen auf 1 m.</li>';
  extra = knopf('Abbauen', () => this.abbauen());
  constructor(app) {
    super(); const mein = t => t.modell === 'nevaspule'; this.richteEin(app, { name: 'Leiterrahmen in der langen Feldspule', kurz: 'Leiterrahmen-Versuch', modell: 'stromwaage', mass: [1.48, .82, .68], teile: mein, einzeln: t => mein(t) || t.modell === 'universalmess' /* der Kraftmesser kommt aus A315, Schrank 2 */, leiste: [.275, .027, -.31, 1] }); this.t.u = ['eisenlos']; this.beginne();
    this.stamm = moebel.find(T => T.raum === FENSTERTISCH[0] && T.plan.x === FENSTERTISCH[1] && T.plan.z === FENSTERTISCH[2]); // V am leeren Tisch bleibt beim Millikan-Versuch
    this.felder = [
      { art: 'bild', name: 'Anzeige des Kraftmessers', b: 340, h: 70, zeichne: (g, b, h) => this.led(g, b, h) },
      tasten(knopf(() => this.zu ? 'Taste öffnen' : 'Taste schließen', () => this.druecke(), true), knopf('Kraft auf null', () => { this.null_ = this.roh; Ton.rad(); }), knopf('Rahmen umpolen', () => { this.pol = -this.pol; Ton.riegel(); })),
      this.regler('Spannung an der Feldspule', 'U', 0, 30, .5, 'V', 1), { ...this.regler('Strom im Rahmen', 'Isoll', 0, 1, .05, 'A', 2) },
      { art: 'werte', liste: [['Netzgerät links, Feldspule', () => this.speist ? `${zahl(this.Usp, 1)} V · ${zahl(this.Ie, 2)} A` : 'aus'], ['Netzgerät rechts, Rahmen', () => this.speist && this.zu ? zahl(this.I, 2) + ' A' : 'kein Strom']] },
      this.wahl('Rahmen', 'rahmen', ['50 Windungen', '100 Windungen'], v => { if (v === this.rahmen) return; this.rahmen = v; Ton.riegel(); }),
      this.wahl('Schaltung der Feldspule', 'schaltung', SCHALTUNG.map(s => s.name), v => { this.schaltung = v; Ton.riegel(); }),
      { art: 'bild', name: 'Schnitt durch den Schlitz', b: 340, h: 170, zeichne: (g, b, h) => this.schnitt(g, b, h) },
      tasten(knopf(() => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => { this.an = !this.an; Ton.lampe(); }), knopf('Wert eintragen', () => this.trageEin(), false, () => !this.speist || !this.zu), knopf('Leeren', () => { this.punkte = []; }, false, () => !this.punkte.length)),
      { ...this.wahl('Auftragen über', 'xart', ['Rahmenstrom', 'Spulenstrom', 'Windungen']), wenn: () => this.punkte.length > 0 }, { art: 'bild', name: 'Diagramm', b: 340, h: 220, zeichne: (g, b, h) => this.diagramm(g, b, h), wenn: () => this.punkte.length > 0 },
      { art: 'bild', name: 'Messwerte', b: 340, h: 196, zeichne: (g, b, h) => this.liste(g, b, h), wenn: () => this.punkte.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { an: true, U: 24, Usp: 0, Ie: 0, Isoll: .5, I: 0, zu: false, pol: 1, rahmen: 0, schaltung: 0, null_: 0, versatz: .4 + random() * .02, rausch: 0, anzeige: 0, takt: 0, punkte: [], xart: 0, lampen: '', hub: 0 }); }
  get speist() { return this.an && this.laeuft; }
  get roh() { const r = RAHMEN[this.rahmen]; return this.versatz + r.gramm * 9.81e-3 + this.pol * kraft(r, this.zu ? this.I : 0, flussdichte(SCHALTUNG[this.schaltung], this.Ie)); } // N; nach unten positiv
  druecke() { this.zu = !this.zu; Ton.riegel(); this.app.unruhe(); }
  leer(an) { if (an) this.druecke(); }
  trageEin() { this.punkte.push({ I: this.I, Ie: this.Ie, n: RAHMEN[this.rahmen].n, s: this.schaltung, F: this.anzeige }); if (this.punkte.length > 40) this.punkte.shift(); Ton.riegel(); }
  tipp() {
    if (!this.strom) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (!this.an) return 'Schalte das Netzgerät ein.'; const P = this.punkte; if (!this.zu) return abs(this.anzeige) > .05 ? 'Noch fließt kein Strom im Rahmen. Der Sensor zeigt nur sein Gewicht: Drücke „Kraft auf null“.' : 'Schließe die Morsetaste. Dann fließt Strom durch den Rahmen.';
    if (this.rahmen && this.Isoll > .5) return 'Der dünne Draht dieses Rahmens verträgt dauernd nur 0,5 A. Mehr nur ganz kurz.'; if (this.Ie >= IMAX - .01) return 'Die Feldspule verträgt höchstens 1,5 A, hier begrenzt das Netzgerät den Strom.'; if (this.schaltung === 3) return 'Beide Lagen führen denselben Strom, aber in entgegengesetzter Richtung. Was bleibt vom Feld übrig?'; if (this.anzeige < -2e-4) return 'Die Kraft zeigt jetzt nach oben, der Rahmen wird leichter. Passt das zur Drei-Finger-Regel?';
    return P.length < 4 ? 'Trage den Wert ein und ändere nur eine Größe.' : this.xart === 0 ? 'Gerade durch den Ursprung? Ändere nun den Spulenstrom oder den Rahmen.' : this.xart === 1 ? 'Wie hängt das Feld vom Strom in der Spule ab?' : 'Doppelt so viele Windungen am Rahmen: Wie groß ist die Kraft?';
  }
  blick() { return { mitte: this.welt(-.05, .23, .06), w: this.t.ort.g, a: -.3, b: .42, breite: 2, hoch: 1.05, von: .7, bis: 2.6 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; this.lampen = ''; T.volt = instrument(W, VM[0], 0, VM[1]); T.ampere = instrument(W, AM[0], 0, AM[1]); T.rahmen = [0, 1].map(i => W.gruppe(s => drahtrahmen(s, i), 0, Y, ZS));
    T.hebel = W.gruppe(s => s.kasten('metall', .125, .007, .008, 0, 0, 0).zyl('schwarz', .014, .008, .058, .014, 0, { n: 26, r2: .011 }).zyl('schwarz', .005, .014, .058, .006, 0, { n: 14 }), 0, .036, 0, W.gruppe(() => {}, TASTE[0], 0, TASTE[1])); T.hebel.parent.rotation.y = -.25;
    // vier Zeiger des Netzgeräts
    T.zeiger = tngzeiger(W, ...NG);
    const q = this.schirm ||= leinwand(640, 150, () => {}); W.eben(new THREE.PlaneGeometry(.166, .039), leuchten({ map: q }), NG[0], NGH + .008 + .1075 + (.5 - 180 / 1080) * .201, NG[1] + .1);
    const kabel = (s, m, P, r = .0021) => { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal'), roh = c.getPoint.bind(c); c.getPoint = (t, o) => { const q = roh(t, o); q.y = max(q.y, r + .0004); return q; }; s.dazu(m, new THREE.TubeGeometry(c, P.length * 10, r, 8)); };
    W.gruppe(s => {
      const st = (m, [x, y, z], d = tief, v = 1) => { d === tief ? s.zyl(m, .0046, .028, x, y, z + .014, { ...tief, n: 16 }) : s.zyl(m, .0046, .028, x + v * .014, y, z, { ...quer, n: 16 }); }, F = NG[1] + .1, N = x => [NG[0] + x, .036, F], M = ([x, z], u) => [x + u, .02, z + .064], S = (v, w) => [v * .5085, .012, ZS + w], vor = ([x, y, z]) => [x, y, z + .026], aus = ([x, y, z], v) => [x + v * .026, y, z];
      // Feldspule: Netzgerät links, dazu der Spannungsmesser parallel
      for (const [m, a, b, z] of [['rot', N(TNG.rot1), M(VM, -.051), .05], ['blau', N(TNG.blau1), M(VM, -.084), .02]]) { st(m, a); st(m, b); kabel(s, m, [vor(a), [a[0] - .01, .01, a[2] + .06], [(a[0] + b[0]) / 2, .004, z - .06], [b[0] + .03, .006, b[2] + .08], [b[0], .014, b[2] + .045], vor(b)]); }
      { const a = N(TNG.rot1), b = S(-1, -.03); st('rot', b, quer, -1); kabel(s, 'rot', [[a[0], a[1] + .001, a[2] + .024], [a[0] - .03, .016, a[2] + .08], [-.35, .004, .09], [-.6, .004, .1], [-.625, .008, ZS - .03], aus(b, -1)]); } { const a = N(TNG.blau1), b = S(1, .03); st('blau', b, quer, 1); kabel(s, 'blau', [[a[0], a[1] + .001, a[2] + .024], [a[0] + .02, .012, a[2] + .07], [.02, .004, .1], [.3, .004, .135], [.6, .004, .14], [.64, .006, ZS + .03], aus(b, 1)]); }
      { const a = S(-1, .03), b = S(1, -.03); st('blau', a, quer, -1); st('rot', b, quer, 1); kabel(s, 'blau', [aus(a, -1), [-.57, .012, ZS + .05], [-.52, .004, ZS + .1], [-.2, .004, ZS + .112], [.15, .004, ZS + .1], [.5, .004, ZS + .105], [.585, .01, ZS + .03], aus(b, 1)]); } // hinten herum: äußere und innere Lage in Reihe
      // Rahmen: Netzgerät rechts, Strommesser, Morsetaste, Klemmen am Querstab, dünne Drähte
      { const a = N(TNG.rot2), b = M(AM, -.051); st('rot', a); st('rot', b); kabel(s, 'rot', [vor(a), [a[0] + .02, .012, a[2] + .06], [(a[0] + b[0]) / 2, .004, a[2] + .08], [b[0] - .02, .008, b[2] + .08], vor(b)]); } { const a = M(AM, -.084), b = [TASTE[0] - .055, .036, TASTE[1] - .012]; st('blau', a); s.zyl('rot', .0046, .026, b[0], b[1] + .006, b[2], { n: 16 }); kabel(s, 'blau', [vor(a), [a[0] + .01, .008, a[2] + .07], [a[0] + .06, .02, TASTE[1] - .05], [b[0] - .01, .085, b[2] - .02], [b[0], b[1] + .018, b[2]]]); }
      const K = v => [.01 + v * .03 - .02, OBEN, ZS - .1 + v * .03]; { const b = K(0); kabel(s, 'rot', [[TASTE[0] + .03, .034, TASTE[1] + .004], [TASTE[0] + .02, .075, TASTE[1] + .03], [TASTE[0] - .1, .01, TASTE[1] + .05], [.25, .006, .1], [.06, .12, .1], [.03, .36, .085], [b[0] - .01, OBEN - .06, b[2] - .05], [b[0], OBEN - .002, b[2] - .026]]); } { const a = N(TNG.blau2), b = K(1); st('blau', a); kabel(s, 'blau', [vor(a), [a[0] + .012, .012, a[2] + .06], [.12, .006, .09], [.055, .16, .125], [.045, .4, .115], [b[0] + .012, OBEN - .06, b[2] - .05], [b[0], OBEN - .002, b[2] - .026]]); }
      kabel(s, 'schwarz', [[NG[0] - .018, NGH + .056, F + .044], [NG[0] - .01, NGH + .04, F + .06], [.03, .1, F + .08], [.12, .2, F + .1], [.13, SENSOR - .02, .06], [FUSS[0] - .03, SENSOR - .018, .09]], .0026); for (const [x, y] of [[.093, NGH + .06], [.227, .06]]) kabel(s, 'schwarz', [[x, .062, -.31], [x, .08, -.318], [x - .03, .05, -.33], [NG[0] + .06, y, NG[1] - .11]], .003);
    });
    T.draht = [0, 1].map(v => { const n = new THREE.Mesh(new THREE.BufferGeometry(), mat('kupferdraht~', raum)); n.name = 'kupferdraht'; n.raycast = () => {}; g.add(n); k.userData.netze.push(n); return n; }); this.hubalt = null;
    this.griff(g, [.17, .08, .1], [TASTE[0], .04, TASTE[1]], () => this.zu ? 'Morsetaste öffnen' : 'Morsetaste schließen', () => this.druecke()); this.griff(g, [.27, .14, .2], [NG[0], .08, NG[1]], () => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => { this.an = !this.an; Ton.lampe(); }); this.griff(g, [.2, .21, .2], [NG[0], NGH + .115, NG[1]], () => 'Kraft auf null stellen', () => { this.null_ = this.roh; Ton.rad(); }); this.griff(g, [.06, .14, .1], [0, .2, ZS], () => 'Rahmen mit ' + RAHMEN[1 - this.rahmen].n + ' Windungen einhängen', () => { this.rahmen = 1 - this.rahmen; Ton.riegel(); });
    this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; T.rahmen.forEach((n, i) => { n.visible = i === this.rahmen; n.position.y = Y - this.hub; }); T.hebel.rotation.z = this.zu ? -.05 : .02; T.volt(this.Usp / 3); T.ampere(this.speist && this.zu ? this.I * 10 : 0); T.zeiger([this.Usp / 30, this.Ie / 2.5, this.speist ? .2 : 0, this.zu ? this.I / 2.5 : 0]);
    if (this.hubalt !== this.hub) { this.hubalt = this.hub; T.draht.forEach((n, v) => { const a = [.01 + v * .03 - .02, OBEN - .008, ZS - .076 + v * .03], b = [.001, Y + .07 - this.hub, ZS + (v ? .02 : -.02)], P = [a, [a[0] + (v ? .012 : -.012), OBEN - .15, a[2] + .02], [b[0] + (v ? .01 : -.01), Y + .2, b[2] + .008], b].map(p => new THREE.Vector3(...p)); n.geometry.dispose(); n.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'centripetal'), 30, .0005, 5); }); }
    const t = this.strom ? this.lies() : ''; if (t !== this.lampen) { this.lampen = t; this.led(this.schirm.image.getContext('2d'), 640, 150); this.schirm.needsUpdate = true; }
  }
  lies() { const v = this.anzeige * 1e3; return (v < -.04 ? '-' : '') + (abs(v) >= 99.95 ? abs(v).toFixed(0) : abs(v).toFixed(1)); }
  led(g, b, h) { g.fillStyle = '#1a0a0c'; g.fillRect(0, 0, b, h); if (!this.strom) return; const k = h / 150, t = this.lies().padStart(5, ' '); sieben(g, t, b * .5 - 270 * k, 122 * k, 92 * k, '#ff3b45', null); g.font = `700 ${66 * k}px ui-monospace, Consolas, monospace`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#ff3b45'; g.fillText('mN', b * .5 + 150 * k, 120 * k); }
  aktualisiere(dt) {
    const S = SCHALTUNG[this.schaltung], u = this.speist ? min(this.U, IMAX * S.ohm) : 0, e = 1 - Math.exp(-dt / .12); this.Usp += (u - this.Usp) * e; if (abs(u - this.Usp) < .01) this.Usp = u; this.Ie = this.Usp / S.ohm; const i = this.speist && this.zu ? this.Isoll : 0; this.I += (i - this.I) * e; if (abs(i - this.I) < .001) this.I = i;
    const F = kraft(RAHMEN[this.rahmen], this.zu ? this.I : 0, flussdichte(S, this.Ie)) * this.pol, h = round(F * .35 * 1e4) / 1e4; if (h !== this.hub) this.app.unruhe(300); this.hub = h; this.takt += dt; if (this.takt > .28) { this.takt = 0; this.rausch = sqrt(-2 * log(1 - random())) * cos(2 * PI * random()) * 3.5e-5; this.anzeige = this.strom ? round((this.roh - this.null_ + this.rausch) * 1e4) / 1e4 : 0; } this.zeige(); return false;
  }

  // ------------------------------------------------------------ Bilder
  schnitt(g, b, h) { // Blick längs der Spulenachse: Feld als Punkte oder Kreuze, Rahmen mit Stromrichtung
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const X = b * .36, Yc = h * .6, r = 62, S = SCHALTUNG[this.schaltung], B = flussdichte(S, this.Ie) / 5e-3, i = this.speist && this.zu ? this.I : 0; g.strokeStyle = '#c98b52'; g.lineWidth = 6; g.beginPath(); g.arc(X, Yc, r, 0, 7); g.stroke(); g.lineWidth = 1.4; g.strokeStyle = '#7fd4ff';
    if (B > .004) for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) { const px = X + x * 17, py = Yc + y * 17; if (hypot(x, y) * 17 > r - 9) continue; const d = 1.6 + 3 * sqrt(B); g.globalAlpha = .35 + .65 * min(1, B); strich(g, px - d, py - d, px + d, py + d); strich(g, px - d, py + d, px + d, py - d); g.globalAlpha = 1; }
    const w = 42, o = Yc - 118; g.strokeStyle = this.rahmen ? '#8fd9b6' : '#ffb27a'; g.lineWidth = 4; g.strokeRect(X - w, o + 20, 2 * w, Yc - o - 20); g.lineWidth = 1.5; g.strokeStyle = '#a9c3d4'; strich(g, X, o + 20, X, 0); if (i > .01) { const v = -this.pol; g.fillStyle = '#fff'; /* Strom nach links, Feld nach hinten: Kraft nach unten */ for (const [x, y, dx, dy] of [[X, Yc, 1, 0], [X, o + 20, -1, 0], [X - w, (Yc + o) / 2 + 10, 0, 1], [X + w, (Yc + o) / 2 + 10, 0, -1]]) { const a = Math.atan2(dy * v, dx * v); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(8, 0); g.lineTo(-6, -6); g.lineTo(-6, 6); g.fill(); g.restore(); } }
    const T = (t, y, f) => schrift(g, t, b * .62, y, 11.5, f, 600, 'left'); T(B > .004 ? '× Magnetfeld B' : 'kein Magnetfeld', 40, '#7fd4ff'); if (B > .004) T('zeigt von dir weg', 56, '#a9c3d4'); T(i > .01 ? '▸ Strom im Rahmen' : 'kein Strom im Rahmen', 82, '#ffffff'); T(`untere Seite: ${RAHMEN[this.rahmen].n} × 5 cm`, 108, '#dfe8ee'); T('In welche Richtung', 134, '#dfe8ee'); T('wirkt die Kraft?', 150, '#dfe8ee');
  }
  diagramm(g, b, h) {
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const P = this.punkte, L = P.at(-1); if (!L) return; const w = [p => p.I, p => p.Ie, p => p.n][this.xart], S = P.filter(p => (this.xart === 0 || abs(p.I - L.I) < .011) && (this.xart === 1 || abs(p.Ie - L.Ie) < .011) && (this.xart === 2 || p.n === L.n || this.xart === 0) && p.s === L.s), mx = [1, max(.5, ...S.map(p => p.Ie * 1.05)) > 1 ? 1.5 : 1, 120][this.xart], hoch = [1, 2, 5, 10, 20, 40].find(v => v >= max(...S.map(p => abs(p.F) * 1e3)) * 1.03) || 40, neg = S.some(p => p.F < -1e-4), X0 = 40, X1 = b - 14, Y0 = 26, Y1 = h - 34, X = v => X0 + (X1 - X0) * v / mx, Yv = v => neg ? (Y0 + Y1) / 2 - v / hoch * (Y1 - Y0) / 2 : Y1 - v / hoch * (Y1 - Y0); g.lineWidth = 1;
    for (let i = neg ? -4 : 0; i <= 4; i += neg ? 2 : 1) { g.strokeStyle = i ? '#26394b' : '#7f95a8'; strich(g, X0, Yv(hoch * i / 4), X1, Yv(hoch * i / 4)); schrift(g, zahl(hoch * i / 4, hoch < 10 ? hoch < 4 ? 2 : 1 : hoch === 10 ? 1 : 0), X0 - 6, Yv(hoch * i / 4), 10.5, '#a9c3d4', 500, 'right'); } const n = this.xart === 2 ? 6 : 5; for (let i = 0; i <= n; i++) { g.strokeStyle = i ? '#26394b' : '#7f95a8'; strich(g, X(mx * i / n), Y0, X(mx * i / n), Y1); schrift(g, zahl(mx * i / n, this.xart === 2 ? 0 : 1), X(mx * i / n), Y1 + 11, 10.5, '#a9c3d4', 500); }
    schrift(g, 'F in mN', 8, 12, 11, '#dfe8ee', 600, 'left'); schrift(g, ['Rahmenstrom I in A', 'Spulenstrom I in A', 'Windungen am Rahmen'][this.xart], X1, h - 7, 11, '#dfe8ee', 600, 'right'); RAHMEN.forEach((r, i) => { const x = 110 + i * 100; g.fillStyle = FARBEN[i]; g.beginPath(); g.arc(x, 12, 4, 0, 7); g.fill(); schrift(g, r.n + ' Wdg.', x + 9, 12, 11, '#dfe8ee', 500, 'left'); });
    for (const p of S) { g.fillStyle = '#132232'; g.beginPath(); g.arc(X(w(p)), Yv(p.F * 1e3), 5.4, 0, 7); g.fill(); g.fillStyle = FARBEN[p.n > 50 ? 1 : 0]; g.beginPath(); g.arc(X(w(p)), Yv(p.F * 1e3), 4, 0, 7); g.fill(); }
  }
  liste(g, b, h) { g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const S = [40, 106, 162, 222, 296]; ['Rahmen', 'I in A', 'I_Sp in A', 'F in mN', 'Feldspule'].forEach((t, i) => schrift(g, t.replace('_Sp', ' Spule').replace(' Spule in A', ' Spule'), S[i], 14, 11, '#a9c3d4', 600)); g.strokeStyle = '#40566c'; g.lineWidth = 1; strich(g, 8, 26, b - 8, 26); this.punkte.slice(-8).forEach((p, j) => [p.n, zahl(p.I, 2), zahl(p.Ie, 2), zahl(p.F * 1e3, 1), SCHALTUNG[p.s].name].forEach((t, i) => schrift(g, String(t), S[i], 40 + j * 20, i === 4 ? 11 : 12.5, '#f2f6f8', 500))); }
}
