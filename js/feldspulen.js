// Magnetfeld langer Spulen, ausgemessen mit dem Teslameter (Fotos 16.12., Anleitung zum Satz Zylinderspulen):
// zwei Rohrspulen Ø 12 cm mit zwei getrennten Wicklungen, zwei Rohrspulen Ø 7 cm mit Mittelanzapfung und eine
// Spule, deren Kupferwindungen sich auf Acrylstäben auseinanderziehen lassen (höchstens 10 A, Rahmen 495 mm).
// So lassen sich Windungszahl, Radius und Länge einzeln ändern. Die Hallsonde fährt auf der Achse durch die Spule.
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, ring, reihe, seiten, flaeche } from './nachbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { werkbank, zahl, klemm, buchse, leiste, netzstecker, leuchten, front } from './versuchsaufbau.js';
import { stelle, sps1540, rundeck } from './laborgeraete.js';
import { hebebuehne } from './hanlage.js';
import { sieben } from './roehre.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, random, hypot, round, log, floor } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_feldspulen.mjs benutzt)
export const MU0 = 4e-7 * PI, VAR = { n: 50, d: .07, a: -.215, min: .12, max: .43 }; // verstellbare Spule: Windungen, linkes Ende, kürzeste und größte Länge
export const RADIUS = [.06, .035, .035], HOECHST = [5, 5, 10], WIDERSTAND = [1.7, 1, .12];
// Welcher Teil führt Strom? Orte in m, Null ist die Mitte zwischen beiden Spulenhälften bzw. des Rahmens
export function abschnitt({ art, wdg, lang, l }) {
  if (art === 2) return { a: VAR.a, b: VAR.a + l, n: VAR.n, R: RADIUS[2] }; const q = lang ? 2 : 1;
  if (art === 0) return { a: lang ? -.3 : 0, b: .3, n: 60 * q * (wdg ? 2 : 1), R: RADIUS[0] }; // je Hälfte zwei Wicklungen mit 60 Windungen auf 30 cm
  const e = wdg ? .3 : .15; return { a: lang ? -e : 0, b: e, n: (wdg ? 60 : 30) * q, R: RADIUS[1] }; // Mittelanzapfung: Nur die innere Hälfte jeder Spule führt Strom
}
export const feld = ({ a, b, n, R }, I, x) => MU0 * n / (b - a) * I / 2 * ((x - a) / Math.hypot(x - a, R) - (x - b) / Math.hypot(x - b, R)); // auf der Achse, in Tesla

// ---------------------------------------------------------------- Teile
const TX = -.1, ZS = .15, HOCH = [.345, .327, .056], STAND = .315, TISCHHOCH = .19, AM = [-.42, -.17], VM = [.36, -.17], TM = [-.03, -.14], SPSH = .134, FUSS = [.42, .05], ENDE = .6; // Mitte der Spulen, Achshöhen, Holzständer, Hebebühnen, Strommesser, Spannungsmesser, Netzgerät, Stativ der Sonde, Länge der Sonde
const TON = { rohr: 'spulenschwarz', a: 'wickeldunkel', b: 'wickelgruen' };
neueMaterialien({
  spulenschwarz: { color: '#1c1e20', roughness: .5 }, wickeldunkel: { color: '#7d3432', roughness: .42 }, wickelgruen: { color: '#2f5a50', roughness: .42 }, kupferdraht: { color: '#c06a35', roughness: .3, metalness: .75 }, buchenholz: { color: '#c08a4a', roughness: .55 }, teslagrau: { color: '#d5d4cb', roughness: .5 },
  teslafront: front(1500, 640, '#c9cfc4', [['U331101  TESLAMETER', 330, 90, 52, '#f1f3f4', 500], ['POWER', 130, 390, 30], ['ON', 236, 440, 26], ['OFF', 236, 520, 26], ['SENSOR  INPUT', 430, 390, 30], ['20 mT', 860, 90, 32, '#23272b', 600, 'left'], ['200 mT', 860, 250, 32, '#23272b', 600, 'left'], ['RANGE', 770, 172, 28], ['ZERO ADJUSTMENT', 1190, 40, 32], ['Bx', 1080, 90, 32], ['Bz', 1330, 90, 32], ['Bx', 800, 420, 32], ['COM', 1050, 420, 32], ['Bz', 1310, 420, 32], ['OUTPUT', 1050, 610, 30]], g => { g.fillStyle = '#12161f'; g.fillRect(20, 24, 640, 300); g.strokeStyle = '#3a3f44'; g.lineWidth = 4; g.strokeRect(970, 66, 480, 250); strich(g, 1210, 66, 1210, 316); }),
  sondenskala: flaeche(1600, 40, '#16181a', g => { for (let i = 0; i <= 50; i++) { g.fillStyle = '#e8eaea'; g.fillRect(i * 30 + 20, 0, 2.5, i % 10 ? i % 5 ? 11 : 17 : 24); } }),
});
const wendel = (n, r, l, x0, dreh, ecken = 18) => { const k = new THREE.Curve(); k.getPoint = (t, o = new THREE.Vector3()) => { const a = t * n * 2 * PI + dreh; return o.set(x0 + t * l, sin(a) * r, cos(a) * r); }; return new THREE.TubeGeometry(k, n * ecken, .0011, 4); };
export function rohrspule(s, art, v = 1) { // eine Hälfte: Rohr 31 cm längs x ab 0 nach v; Ø 12 cm mit zwei Wicklungen, Ø 7 cm mit einer
  const R = RADIUS[art], r = R - .0018, L = .305, m = v * L / 2; s.zyl(TON.rohr, r, L, m, 0, 0, { ...quer, n: 48, offen: true }).zyl('schwarz', r - .003, L, m, 0, 0, { ...quer, n: 48, offen: true }); for (const e of [.001, L - .001]) ring(s, 'schwarz', r - .0015, .0016, v * e, 0, 0, 0, PI / 2);
  for (const i of reihe(art ? 1 : 2)) s.dazu(i ? TON.b : art ? 'kupferdraht' : TON.a, wendel(60, r + .0009, .29, v > 0 ? .0075 : -.2975, i * PI), 0, 0, 0);
  for (const e of [.008, L - .008]) for (const u of art ? [0] : seiten) { const a = u * .5; s.zyl('schwarz', .0052, .014, v * e, -cos(a) * (R + .005), sin(a) * (R + .005), { rx: a, n: 16 }); } if (art) s.zyl('schwarz', .0052, .014, v * L / 2, -R - .005, 0, { n: 16 }).zyl('rot', .0055, .001, v * .02, R * .72, R * .72, { rx: PI / 4, n: 16 });
}
const kerbe = r => { const c = r > .05 ? .03 : .012; return { r: r + .001, c, w: sqrt((r + .001) ** 2 - c * c), g: Math.atan2(c, sqrt((r + .001) ** 2 - c * c)) }; }; // Kreismitte liegt um c außerhalb der Kante
export function holzstaender(s, umgedreht = false) { // zwei Bretter mit großer Kerbe auf der einen und kleiner auf der anderen Seite, dazwischen ein Querbrett
  const [o, u] = umgedreht ? [kerbe(RADIUS[1]), kerbe(RADIUS[0])] : [kerbe(RADIUS[0]), kerbe(RADIUS[1])], H = STAND, T = .15, f = new THREE.Shape(); f.moveTo(-T / 2, 0); f.lineTo(-u.w, 0); f.absarc(0, -u.c, u.r, PI - u.g, u.g, true); f.lineTo(T / 2, 0); f.lineTo(T / 2 - .008, H); f.lineTo(o.w, H); f.absarc(0, H + o.c, o.r, -o.g, o.g - PI, true); f.lineTo(-T / 2 + .008, H);
  for (const v of seiten) s.dazu('buchenholz', new THREE.ExtrudeGeometry(f, { depth: .016, bevelEnabled: false, curveSegments: 20 }), v * .075 - .008, 0, 0, 0, PI / 2); s.kasten('buchenholz', .134, .11, .018, 0, .15, 0).kasten('schwarz', .03, .009, .001, 0, .16, .0095);
}
export function zugspule(s) { // Rahmen der verstellbaren Spule: Acrylplatten, Rohr mit Schlitz; Windungen kommen im Versuch dazu
  for (const v of seiten) { s.kasten('acrylblock', .014, .1, .1, v * .2405, 0, 0); s.zyl('metall', .0035, .03, v * .2405, .045, .038, { rx: .75, n: 14 }); } s.zyl('acryl', .03, .467, 0, 0, 0, { ...quer, n: 40, offen: true }); for (const v of seiten) s.zyl('acryl', .003, .467, 0, .012 * v, .0305, { ...quer, n: 10 });
}
const windungen = l => { const k = new THREE.Curve(), n = VAR.n; k.getPoint = (t, o = new THREE.Vector3()) => { const a = t * n * 2 * PI + .8; return o.set(VAR.a + t * l, sin(a) * RADIUS[2], cos(a) * RADIUS[2]); }; return new THREE.TubeGeometry(k, n * 20, .001, 5); };
const schieber = s => s.kasten('schwarz', .034, .018, .022, .017, .008, .038).zyl('metall', .004, .014, .012, .02, .04, { n: 16 });
export function teslameter(s) { // steht mit der Front bei z = 0, wie auf dem Foto auf dem Netzgerät
  const B = .215, H = .092, T = .2; s.kasten('teslagrau', B - .012, H - .006, T - .02, 0, H / 2 + .008, -T / 2); for (const z of [-.006, -T + .006]) s.dazu('teslagrau', new THREE.ExtrudeGeometry(rundeck(B, H, .01), { depth: .012, bevelEnabled: false }), 0, H / 2 + .008, z - .006); s.dazu('teslafront', new THREE.PlaneGeometry(B - .018, H - .014), 0, H / 2 + .008, .0064); const o = (u, v) => [(u / 1500 - .5) * (B - .018), H / 2 + .008 + (.5 - v / 640) * (H - .014)], K = (m, u, v, r, h) => s.zyl(m, r, h, ...o(u, v), .0064 + h / 2, { ...tief, n: 26 });
  K('kabelorange', 130, 480, .0052, .004); K('metall', 430, 500, .0085, .012); K('schwarz', 430, 500, .0062, .0126); for (const v of [130, 215]) { const [x, y] = o(800, v + 25); s.kasten('teslagrau', .008, .0042, .004, x, y, .0082); } for (const u of [1080, 1330]) K('hellgrau', u, 200, .0085, .012); for (const [m, u] of [['rot', 800], ['schwarz', 1050], ['gelb', 1310]]) { const [x, y] = o(u, 510); buchse(s, m, x, y, .0064); } for (const v of seiten) for (const w of [.02, .17]) s.zyl('schwarz', .008, .008, v * .08, .004, -w, { n: 14 });
}
const NG = u => [TM[0] + (u - .5) * .274, .0321, TM[1] + .127], COM = [AM[0] - .084, TISCHHOCH + .02, AM[1] + .064]; // Ausgangsbuchsen des Netzgeräts (Mitte der Vorderseite), Buchse COM am Strommesser
const LCD = [-.0535, .0615, .0068], TBU = u => [(u / 1500 - .5) * .197, .054 + (.5 - 510 / 640) * .078, .0064];
function messgeraete(s) { // alles, was sich nicht bewegt
  for (const [[x, z], f, b] of [[AM, 'voltfront', 'bereich10a'], [VM, 'dreissigfront', 'bereich30mv']]) { hebebuehne(s, x, z, TISCHHOCH); stelle(s, x, z, 0, q => zehner(q, false, false, { front: f, bereich: b }), TISCHHOCH); }
  stelle(s, TM[0], TM[1] - .02, 0, sps1540); stelle(s, TM[0], TM[1] + .1, 0, teslameter, SPSH + .002); leiste(s, -.05, -.315, .3); netzstecker(s, -.134, -.315); netzstecker(s, .034, -.315);
  s.dazu('stativgrau', new THREE.CylinderGeometry(.02, .026, .04, 26), FUSS[0], .024, FUSS[1]); for (const [x, z] of [[-.1, .075], [.1, .075], [0, -.1]]) { const l = hypot(x, z); s.kasten('stativgrau', l, .024, .026, FUSS[0] + x / 2, .018, FUSS[1] + z / 2, 0, -Math.atan2(z, x)).zyl('stativgrau', .015, .024, FUSS[0] + x, .014, FUSS[1] + z, { n: 20 }); } s.zyl('chrom', .006, .6, FUSS[0], .33, FUSS[1], { n: 24 });
  s.zyl('spsweiss', .001, .001, -.655, .001, -.3).zyl('spsweiss', .001, .001, .655, .001, .3); // hält die Mitte des Modells im Ursprung
}
MODELLE.feldspulen = { baue: s => messgeraete(s), schatten: [.4] };
MODELLE.spulenrohr = { baue: s => { holzstaender(s); stelle(s, -.1525, 0, 0, q => rohrspule(q, 0), HOCH[0]); } };
MODELLE.spulenrohre = { baue: s => { stelle(s, -.1525, 0, 0, q => rohrspule(q, 0), .064); for (const [z, y] of [[.1, .039], [.074, .112]]) stelle(s, -.1525, z, 0, q => rohrspule(q, 1), y); } };
MODELLE.spuleVariabel = { baue: s => { stelle(s, 0, 0, 0, q => { zugspule(q); q.dazu('kupferdraht', windungen(.2), 0, 0, 0); stelle(q, VAR.a + .2, 0, 0, schieber, .03); }, .05); } };

const FARBEN = ['#ffd98a', '#7fd4ff', '#ff9c8f'], NAMEN = ['Ø 12 cm', 'Ø 7 cm', 'verstellbar'], HOCHV = new THREE.Vector3(0, 1, 0);
export class Feldspulen extends Messplatz {
  titel = 'Magnetfeld einer langen Spule';
  wissen = '<li><b>Vorher</b> · Der Strom ist aus: Stelle das Teslameter auf null. Es zeigt sonst einen kleinen Restwert.</li><li><b>Sonde</b> · Sie misst das Feld in Richtung der Spulenachse. Wo in der Spule ist es überall gleich groß, wo wird es kleiner?</li><li><b>Eine Größe ändern</b> · Verdopple nacheinander Stromstärke, Windungszahl, Länge und Radius. Lass alles andere gleich.</li><li><b>Halbe Länge</b> · Wenn nur eine Hälfte angeschlossen ist, liegt ihre Mitte woanders. Schiebe die Sonde dorthin.</li><li><b>Verstellbare Spule</b> · Fasse eine Windung an und ziehe die Wicklung auseinander. Es bleiben immer dieselben 50 Windungen.</li><li><b>Ergebnis</b> · In der Mitte einer langen Spule gilt B = µ₀ · n/l · I. Der Radius kommt nicht vor.</li><li><b>Zeigerinstrument</b> · Rechts steht das Teslameter noch einmal: 10 mV bedeuten 1 mT.</li>';
  extra = knopf('Abbauen', () => this.abbauen());
  constructor(app) {
    super(); const mein = t => ['spulenrohr', 'spulenrohre', 'spuleVariabel'].includes(t.modell); this.richteEin(app, { name: 'Feldspulen mit Teslameter', kurz: 'Spulenversuch', modell: 'feldspulen', mass: [1.32, .66, .66], stamm: ['A313', 10.93, 2.45], teile: mein, einzeln: mein, leiste: [-.195, .027, -.315, -1] }); this.t.u = ['feldspulen', 'windungsdichte']; this.beginne();
    this.felder = [
      { art: 'bild', name: 'Anzeige des Teslameters', b: 340, h: 62, zeichne: (g, b, h) => this.lcd(g, b, h) },
      tasten(knopf(() => this.an ? 'Strom ausschalten' : 'Strom einschalten', () => this.schalteStrom(), true), knopf('Bx auf null', () => { this.null_ = this.roh; Ton.rad(); }), knopf('Umpolen', () => { this.pol = -this.pol; Ton.riegel(); })),
      this.wahl('Spule', 'art', NAMEN, v => this.setzeArt(v)),
      { ...this.wahl('Windungszahl', 'wdg', ['halbe', 'volle'], v => { this.wdg = v; Ton.riegel(); }), wenn: () => this.art < 2 }, { ...this.wahl('Länge', 'lang', ['eine Hälfte', 'beide Hälften'], v => { this.lang = v; Ton.riegel(); }), wenn: () => this.art < 2 },
      { ...this.regler('Länge der Wicklung', 'l', VAR.min, VAR.max, .01, 'cm', 0, v => { this.l = v; }), text: v => zahl(v * 100) + ' cm', wenn: () => this.art === 2 },
      { art: 'bild', name: 'Welche Windungen führen Strom?', b: 340, h: 104, zeichne: (g, b, h) => this.skizze(g, b, h) },
      { ...this.regler('Stromstärke', 'Isoll', 0, 5, .1, 'A', 1), wenn: () => this.art < 2 }, { ...this.regler('Stromstärke', 'Isoll', 0, 10, .2, 'A', 1), wenn: () => this.art === 2 },
      { ...this.regler('Ort der Sonde x', 'x', -.4, .4, .01, 'cm', 0), text: v => zahl(v * 100) + ' cm' },
      this.wahl('Messbereich', 'bereich', ['20 mT', '200 mT']),
      tasten(knopf('Wert eintragen', () => this.trageEin(), false, () => !this.an || !this.laeuft), knopf('Tabelle leeren', () => { this.punkte = []; }, false, () => !this.punkte.length)),
      { ...this.wahl('Auftragen über', 'xart', ['Strom I', 'Windungen/Länge', 'Ort x']), wenn: () => this.punkte.length > 0 }, { art: 'bild', name: 'Diagramm', b: 340, h: 220, zeichne: (g, b, h) => this.diagramm(g, b, h), wenn: () => this.punkte.length > 0 },
      { art: 'bild', name: 'Messwerte', b: 340, h: 196, zeichne: (g, b, h) => this.liste(g, b, h), wenn: () => this.punkte.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { art: 0, wdg: 1, lang: 1, l: .2, Isoll: 0, I: 0, x: .0, xi: .4, pol: 1, bereich: 0, an: false, null_: 0, versatz: (.04 + random() * .1) * (random() < .5 ? -1 : 1) * 1e-3, rausch: 0, anzeige: 0, takt: 0, punkte: [], xart: 0, key: '' }); }
  setzeArt(v) { if (v === this.art) return; this.art = v; this.Isoll = min(this.Isoll, HOECHST[v]); Ton.riegel(); this.app.unruhe(); this.app.geraeteplatz.passe(); }
  schalteStrom() { this.an = !this.an; Ton.lampe(); this.app.unruhe(); }
  leer(an) { if (an) this.schalteStrom(); }
  get teil() { return abschnitt(this); }
  get roh() { return feld(this.teil, this.I * this.pol, this.xi) + this.versatz; } // T
  trageEin() { const T = this.teil; this.punkte.push({ art: this.art, wdg: this.wdg, lang: this.lang, l: T.b - T.a, n: T.n, I: this.I, x: this.xi, B: this.anzeige }); if (this.punkte.length > 40) this.punkte.shift(); Ton.riegel(); }
  tipp() {
    if (!this.strom) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; const T = this.teil, m = (T.a + T.b) / 2, P = this.punkte; if (!this.an) return abs(this.anzeige) > .015e-3 && !P.length ? 'Der Strom ist aus, trotzdem zeigt das Teslameter etwas an. Drücke „Bx auf null“.' : 'Schalte den Strom ein und stelle die Stromstärke ein.'; if (this.Isoll < .1) return 'Drehe die Stromstärke hoch und beobachte das Teslameter.';
    if (this.art === 1 && !this.wdg) return 'An der Mittelanzapfung führen nur die inneren Windungen Strom. Mit der Windungszahl halbiert sich hier auch die Länge.'; if (abs(this.x - m) > .02 && this.xart !== 2) return abs(m) > .02 ? `Angeschlossen ist nur ein Teil. Seine Mitte liegt bei x = ${zahl(m * 100)} cm.` : 'Die Sonde steht nicht in der Mitte der Spule. Willst du das Feld entlang der Achse messen? Dann trage über „Ort x“ auf.'; if (this.bereich) return 'Im Bereich 200 mT fehlt eine Stelle. Für diese Spulen passt 20 mT.';
    if (this.art === 2 && P.length && !P.some(p => p.art === 2 && abs(p.l - this.l) > .005)) return 'Fasse die Windungen an und ziehe sie auseinander. Was macht das Feld in der Mitte?';
    return P.length < 4 ? 'Trage den Wert ein, ändere eine einzige Größe und trage wieder ein.' : this.xart === 0 ? 'Liegen die Punkte einer Spule auf einer Geraden? Miss dann bei gleichem Strom andere Spulen.' : this.xart === 1 ? 'Vergleiche Ø 12 cm und Ø 7 cm bei gleicher Zahl von Windungen je Meter.' : 'Miss auch außerhalb der Spule. Wie groß ist B genau am Rand?';
  }
  blick() { return { mitte: this.welt(.02, this.art === 2 ? .2 : .27, .02), w: this.t.ort.g, a: 0, b: this.art === 2 ? .42 : .5, breite: 1.34, hoch: .74, von: .6, bis: 1.7 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; this.key = ''; T.ampere = instrument(W, AM[0], TISCHHOCH, AM[1]); T.volt = instrument(W, VM[0], TISCHHOCH, VM[1]);
    T.paar = [0, 1].map(a => W.gruppe(s => { for (const v of seiten) { stelle(s, v * .152, 0, 0, q => holzstaender(q, !!a), -HOCH[a]); stelle(s, 0, 0, 0, q => rohrspule(q, a, v)); } }, TX, HOCH[a], ZS)); T.zug = W.gruppe(zugspule, TX, HOCH[2], ZS); T.schieber = W.gruppe(schieber, 0, .03, 0, T.zug); T.draht = new THREE.Mesh(new THREE.BufferGeometry(), mat('kupferdraht~', raum)); T.draht.name = 'kupferdraht'; T.draht.raycast = () => {}; T.zug.add(T.draht); k.userData.netze.push(T.draht);
    T.sonde = W.gruppe(s => { s.kasten('schwarz', .1, .004, .008, .05, 0, 0).kasten('schwarz', ENDE - .1, .012, .018, .1 + (ENDE - .1) / 2, 0, 0).dazu('sondenskala', new THREE.PlaneGeometry(ENDE - .11, .012), .1 + (ENDE - .1) / 2, .0062, 0, -PI / 2).kasten('kupferdraht', .004, .0045, .005, .002, 0, 0); });
    T.muffe = W.gruppe(s => s.kasten('metall', .026, .03, .024, 0, 0, 0).zyl('metall', .003, .036, -.022, 0, 0, { ...quer, n: 10 }).zyl('chrom', .005, ZS - FUSS[1] + .03, .0, -.016, (ZS - FUSS[1]) / 2, { ...tief, n: 18 }).kasten('metall', .02, .026, .022, 0, -.008, ZS - FUSS[1]), FUSS[0], 0, FUSS[1]);
    const seil = (farbe, r = .0021) => { const n = new THREE.Mesh(new THREE.BufferGeometry(), mat(farbe + '~', raum)); n.name = farbe; n.raycast = () => {}; g.add(n); k.userData.netze.push(n); return P => { n.visible = !!P; if (!P) return; const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal'), roh = c.getPoint.bind(c); c.getPoint = (t, o) => { const q = roh(t, o); q.y = max(q.y, r + .0004); return q; }; n.geometry.dispose(); n.geometry = new THREE.TubeGeometry(c, P.length * 10, r, 8); }; };
    const stopfen = farbe => { const n = W.gruppe(s => s.zyl(farbe, .0046, .028, 0, .014, 0, { n: 16 })); return (p, d) => { n.visible = !!p; if (p) { n.position.set(...p); n.quaternion.setFromUnitVectors(HOCHV, new THREE.Vector3(...d).normalize()); } }; };
    T.kabel = { a: seil('rot'), b: seil('blau'), j: seil('schwarz'), s: seil('schwarz', .0034), pa: stopfen('rot'), pb: stopfen('blau'), j1: stopfen('schwarz'), j2: stopfen('schwarz') };
    W.gruppe(s => { // feste Leitungen: Netzgerät – Strommesser, Teslameter – Spannungsmesser, Netzkabel
      const X = TM[0], [px, py, F] = NG(.53), kabel = (m, P, r = .0021) => { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal'), roh = c.getPoint.bind(c); c.getPoint = (t, o) => { const q = roh(t, o); q.y = max(q.y, r + .0004); return q; }; s.dazu(m, new THREE.TubeGeometry(c, P.length * 10, r, 8)); }, dose = (M, u) => [M[0] + u, TISCHHOCH + .02, M[1] + .064], st = (m, [x, y, z]) => s.zyl(m, .0046, .028, x, y, z + .014, { ...tief, n: 16 });
      { const [x, y, z] = dose(AM, -.051); st('rot', [x, y, z]); st('rot', [px, py, F]); st('blau', NG(.4)); st('rot', COM); kabel('rot', [[px, py, F + .026], [px, py - .006, F + .05], [px - .03, .004, F + .085], [X - .14, .003, F + .07], [x + .06, .02, z + .06], [x + .01, y - .06, z + .07], [x, y - .01, z + .05], [x, y, z + .026]]); }
      const Q = SPSH + .002, t = u => { const [x, y, z] = TBU(u); return [X + x, Q + y, TM[1] + .1 + z]; }; for (const [m, u, v] of [['rot', 800, -.051], ['blau', 1050, -.084]]) { const a = t(u), b = dose(VM, v); st(m, a); st(m, b); kabel(m, [[a[0], a[1], a[2] + .026], [a[0] + .01, a[1] - .02, a[2] + .055], [(a[0] + b[0]) / 2, .1 + v, a[2] + .05], [b[0] - .01, b[1] - .035, b[2] + .055], [b[0], b[1], b[2] + .026]]); }
      kabel('schwarz', [[-.134, .062, -.315], [-.134, .08, -.322], [-.16, .03, -.35], [X - .07, .06, -.31]], .003); kabel('schwarz', [[.034, .062, -.315], [.034, .08, -.322], [.06, .1, -.35], [X + .05, Q + .05, TM[1] - .1]], .003);
    });
    const q = this.schirm ||= leinwand(512, 120, () => {}); W.eben(new THREE.PlaneGeometry(.052, .0125), leuchten({ map: q }), TM[0] + LCD[0], SPSH + .002 + LCD[1], TM[1] + .1 + LCD[2] + .0006); const z = this.ziffern ||= leinwand(560, 120, () => {}); W.eben(new THREE.PlaneGeometry(.093, .02), leuchten({ map: z }), TM[0] - .0085, .1015, TM[1] - .02 + .135 + .0006);
    T.licht = W.punkt(.05, '#5a7dff', TM[0] + (800 / 1500 - .5) * .197, SPSH + .002 + .095, TM[1] + .112); this.lampen = '';
    this.griff(g, [.62, .13, .14], [TX, HOCH[0], ZS], () => 'Nächste Spule: ' + NAMEN[this.art + 1], () => this.setzeArt((this.art + 1) % 3)); T.griffrohr = this.griffe.at(-1); this.griff(g, [1, .1, .1], [TX, HOCH[2], ZS], () => 'Windungen auseinanderziehen oder zusammenschieben', () => {}); T.griffzug = this.griffe.at(-1); T.griffzug.userData.aktion.zieht = true; this.griff(g, [.29, .13, .26], [TM[0], .07, TM[1] - .02], () => this.an ? 'Strom ausschalten' : 'Strom einschalten', () => this.schalteStrom()); this.griff(g, [.22, .1, .2], [TM[0], SPSH + .055, TM[1]], () => 'Teslameter auf null stellen', () => { this.null_ = this.roh; Ton.rad(); });
    this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const a = this.art, y = HOCH[a], key = [a, this.wdg, this.lang, this.l, this.xi.toFixed(3)].join(); if (key !== this.key) {
      this.key = key; T.paar.forEach((n, i) => { n.visible = i === a; }); T.zug.visible = a === 2; T.griffrohr.position.y = a === 2 ? -9 : y; T.griffzug.position.set(TX + VAR.a + this.l / 2 + .012, a === 2 ? y : -9, ZS); T.griffzug.scale.x = this.l + .04; if (a === 2 && this.drahtl !== this.l || !T.draht.geometry.attributes.position) { this.drahtl = this.l; T.draht.geometry.dispose(); T.draht.geometry = windungen(this.l); T.schieber.position.x = VAR.a + this.l; }
      const X = TX + this.xi; T.sonde.position.set(X, y, ZS); T.muffe.position.y = y; const e = [X + ENDE, y, ZS]; T.kabel.s([[e[0], e[1], e[2]], [e[0] + .06, e[1] + .005, e[2] - .01], [e[0] + .05, max(.05, e[1] - .1), e[2] - .06], [.3, .1, .02], [.1, .05, TM[1] + .18], [TM[0] - .035, .1, TM[1] + .165], [TM[0] + (430 / 1500 - .5) * .197, SPSH + .002 + .032, TM[1] + .12]]);
      // Anschlüsse: linkes und rechtes Ende des Teils, der Strom führt; bei beiden Wicklungen verbindet eine Leitung das rechte mit dem linken Ende
      const q = abschnitt(this), R = a === 2 ? .05 : RADIUS[a] + .012, an = (x, u) => a === 2 ? [TX + x, y + (x < -.23 ? .058 : .052), ZS + (x < -.23 ? .05 : .04)] : [TX + x, y - cos(u) * R, ZS + sin(u) * R], r = a === 2 ? [0, 1, .3] : [0, -1, .4], L = a === 2 ? -.2405 : q.a < 0 ? (a === 1 && !this.wdg ? -.1525 : -.297) : .008, S = a === 2 ? VAR.a + this.l + .012 : a === 1 && !this.wdg ? .1525 : .297, doppelt = a === 0 && this.wdg === 1;
      const pl = an(L, a ? 0 : .5), pr = an(S, a ? 0 : doppelt ? -.5 : .5), weg = (p, d, m) => [p[0] + r[0] * d, p[1] + r[1] * d, p[2] + r[2] * d + m]; T.kabel.pa(pl, r); T.kabel.pb(pr, r);
      const A0 = COM, N0 = NG(.4); T.kabel.a([[A0[0], A0[1], A0[2] + .026], [A0[0], A0[1] - .004, A0[2] + .045], [A0[0] - .02, A0[1] - .05, A0[2] + .06], ...(a < 2 && L > -.28 ? [[-.47, .1, ZS - .15], [pl[0] - .1, .1, ZS - .13], [pl[0] - .01, .2, ZS - .1], weg(pl, .06, -.03)] : [[min(pl[0] - .06, -.42), max(.02, pl[1] - .16), ZS - .06], weg(pl, .07, .01)]), weg(pl, .026, 0)]);
      T.kabel.b([[N0[0], N0[1], N0[2] + .026], [N0[0], N0[1] - .006, N0[2] + .046], a === 2 ? [N0[0] + .002, .016, N0[2] + .072] : [N0[0] + .035, .003, N0[2] + .075], ...(a === 2 ? [[max(pr[0] + .03, N0[0] - .02), .004, .05], [pr[0] + .02, .07, ZS - .02], [pr[0] + .006, .17, ZS + .02]] : S < .28 ? [[pr[0] + .05, .02, ZS - .12], [pr[0] + .01, .16, ZS - .11]] : [[max(.1, min(.3, pr[0] + .02)), .006, .06], [pr[0] + .02, max(.03, pr[1] - .14), ZS - .01]]), weg(pr, .07, 0), weg(pr, .026, 0)]);
      if (doppelt) { const c = an(S, .5), d = an(L, -.5); T.kabel.j1(c, r); T.kabel.j2(d, r); T.kabel.j([weg(c, .026, 0), weg(c, .08, .02), [c[0] - .02, .03, ZS + .13], [TX + .1, .004, ZS + .165], [TX - .12, .004, ZS + .165], [d[0] + .02, .03, ZS + .13], weg(d, .08, .06), weg(d, .026, 0)]); } else { T.kabel.j(null); T.kabel.j1(null); T.kabel.j2(null); }
    }
    const an = this.laeuft; T.ampere(an ? this.I : 0); T.volt(this.strom ? klemm(this.anzeige * 1e3 * (this.bereich ? 1 : 10) / 3, 0, 10) : 0); T.licht.visible = this.strom; const U = this.I * (WIDERSTAND[this.art] * (this.art < 2 ? this.teil.n / 120 : 1) + .15), t = [this.strom ? this.lies() : '', an ? U.toFixed(1).padStart(4, ' ') + '|' + this.I.toFixed(1).padStart(4, ' ') : ''].join('#');
    if (t !== this.lampen) { this.lampen = t; const g = this.schirm.image.getContext('2d'); this.lcd(g, 512, 120); this.schirm.needsUpdate = true; const h = this.ziffern.image.getContext('2d'); h.fillStyle = '#14201a'; h.fillRect(0, 0, 560, 120); if (an) { sieben(h, U.toFixed(1).padStart(4, ' '), 24, 104, 86, '#a8ff3a', null); sieben(h, this.I.toFixed(1).padStart(4, ' '), 310, 104, 86, '#a8ff3a', null); } this.ziffern.needsUpdate = true; }
  }
  // Eine Windung anfassen und längs der Achse ziehen: Sie folgt dem Zeiger, das linke Ende sitzt fest, alle Abstände wachsen gleich
  greift(strahl) {
    const wo = s => { const o = this.innen.worldToLocal(s.origin.clone()), d = this.innen.worldToLocal(s.origin.clone().add(s.direction)).sub(o); return o.x - d.x * ((o.y - HOCH[2]) * d.y + (o.z - ZS) * d.z) / (d.y ** 2 + d.z ** 2) - TX - VAR.a; };
    const u = klemm(wo(strahl) / this.l, .25, 1), stelle = l => { if (l === this.l) return; if (floor(l * 50) !== floor(this.l * 50)) Ton.rad(); this.l = l; this.app.unruhe(); };
    return { zieh: s => stelle(klemm(round(wo(s) / u * 500) / 500, VAR.min, VAR.max)), lass: () => stelle(round(this.l * 100) / 100) };
  }
  lies() { const v = this.anzeige * 1e3, m = this.bereich ? 200 : 20; return abs(v) > m ? ' over' : (v < 0 ? '-' : ' ') + abs(v).toFixed(this.bereich ? 1 : 2).padStart(5, '0'); }
  aktualisiere(dt) {
    const soll = this.laeuft ? min(this.Isoll, HOECHST[this.art]) : 0; this.I += klemm(soll - this.I, -dt * 14, dt * 14); if (abs(soll - this.I) < 1e-4) this.I = soll; this.xi += klemm(this.x - this.xi, -dt * .5, dt * .5); if (abs(this.x - this.xi) < 1e-4) this.xi = this.x; if (abs(this.x - this.xi) > 0 || this.I !== soll) this.app.unruhe(300);
    this.takt += dt; if (this.takt > .3) { this.takt = 0; const f = this.bereich ? 1e4 : 1e5; this.rausch = sqrt(-2 * log(1 - random())) * cos(2 * PI * random()) * 4e-6; this.anzeige = this.strom ? round((this.roh - this.null_ + this.rausch) * f) / f : 0; } this.zeige(); return false;
  }

  // ------------------------------------------------------------ Bilder
  lcd(g, b, h) { g.fillStyle = this.strom ? '#2a55d8' : '#1c2436'; g.fillRect(0, 0, b, h); if (!this.strom) return; const k = h / 120; g.font = `600 ${50 * k}px ui-monospace, Consolas, monospace`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#c9e6ff'; g.fillText('Bx=' + this.lies(), b * .06, h * .3); g.fillText('Bz= 00.00'.replace('00.00', this.bereich ? '000.0' : '00.00'), b * .06 + (b > 400 ? 120 : 130 * k), h * .74); if (b < 400) { schrift(g, 'mT', b - 24, h / 2, 15, '#c9e6ff', 600); } }
  skizze(g, b, h) { // Längsschnitt: Windungen mit Strom farbig, ohne Strom grau; Sonde und Maßstab
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const X = x => b / 2 + x * 355, m = 50, T = this.teil, r = RADIUS[this.art] * 355, W = (x, f, d = 0) => { for (const v of seiten) { g.fillStyle = f; g.beginPath(); g.arc(X(x), m + v * (r + d), 2.1, 0, 7); g.fill(); } }; g.strokeStyle = '#40566c'; g.lineWidth = 1; strich(g, 8, m, b - 8, m); for (let i = -4; i <= 4; i++) { strich(g, X(i / 10), h - 17, X(i / 10), h - 21); schrift(g, String(i * 10).replace('-', '−'), X(i / 10), h - 8, 10, '#a9c3d4', 500); }
    if (this.art === 2) for (let i = 0; i < 25; i++) W(T.a + (T.b - T.a) * (i + .5) / 25, FARBEN[2]); else for (let i = 0; i < 40; i++) { const x = -.3 + .6 * (i + .5) / 40, an = x > T.a && x < T.b; W(x, an ? FARBEN[this.art] : '#4a5c6d'); if (this.art === 0) W(x, an && this.wdg ? '#8fd9b6' : '#4a5c6d', 5); }
    g.fillStyle = '#e8eef2'; g.fillRect(X(this.xi), m - 1.5, b - X(this.xi), 3); g.fillStyle = '#ff7a50'; g.beginPath(); g.arc(X(this.xi), m, 4, 0, 7); g.fill(); schrift(g, `n = ${T.n},  l = ${zahl((T.b - T.a) * 100)} cm`, 10, 11, 12, '#f2f6f8', 700, 'left'); schrift(g, 'Sonde', b - 10, m - 10, 10.5, '#cfdbe4', 500, 'right');
  }
  diagramm(g, b, h) { // Vergleichbar sind nur Punkte, bei denen alles andere gleich ist wie beim letzten
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const P = this.punkte, L = P.at(-1); if (!L) return; const dichte = p => p.n / p.l, gleich = (p, q) => p.art === q.art && p.wdg === q.wdg && p.lang === q.lang && abs(p.l - q.l) < 1e-6, w = [p => p.I, dichte, p => p.x * 100][this.xart], S = P.filter(p => this.xart === 0 ? abs(p.x - L.x) < .021 || !gleich(p, L) : this.xart === 1 ? abs(p.I - L.I) < .051 : gleich(p, L) && abs(p.I - L.I) < .051), schoen = v => { const e = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 3, 5, 10].find(q => q * e >= v * 1.02) * e; };
    const mx = this.xart === 2 ? 40 : schoen(max(...S.map(w), .1)), x0m = this.xart === 2 ? -40 : 0, my = schoen(max(...S.map(p => abs(p.B) * 1e3), .1)), neg = S.some(p => p.B < -5e-5), X0 = 42, X1 = b - 14, Y1 = h - 34, Y0 = 26, X = v => X0 + (X1 - X0) * (v - x0m) / (mx - x0m), Y = v => neg ? (Y0 + Y1) / 2 - v / my * (Y1 - Y0) / 2 : Y1 - v / my * (Y1 - Y0); g.lineWidth = 1;
    for (let i = neg ? -4 : 0; i <= 4; i += neg ? 2 : 1) { g.strokeStyle = i ? '#26394b' : '#7f95a8'; strich(g, X0, Y(my * i / 4), X1, Y(my * i / 4)); schrift(g, zahl(my * i / 4, my < 1 ? 2 : my < 8 ? 1 : 0), X0 - 6, Y(my * i / 4), 10.5, '#a9c3d4', 500, 'right'); } for (let i = 0; i <= (this.xart === 2 ? 8 : 5); i++) { const v = this.xart === 2 ? -40 + i * 10 : mx * i / 5; g.strokeStyle = i ? '#26394b' : '#7f95a8'; strich(g, X(v), Y0, X(v), Y1); schrift(g, zahl(v, this.xart || mx >= 5 ? 0 : 1), X(v), Y1 + 11, 10.5, '#a9c3d4', 500); }
    schrift(g, 'B in mT', 8, 12, 11, '#dfe8ee', 600, 'left'); schrift(g, ['I in A', 'n/l in 1/m', 'x in cm'][this.xart], X1, h - 7, 11, '#dfe8ee', 600, 'right'); [...new Set(S.map(p => p.art))].forEach((a, i) => { const x = 92 + i * 84; g.fillStyle = FARBEN[a]; g.beginPath(); g.arc(x, 12, 4, 0, 7); g.fill(); schrift(g, NAMEN[a], x + 9, 12, 11, '#dfe8ee', 500, 'left'); });
    for (const p of [...S].sort((a, b) => a.art - b.art)) { const r = p.art ? 3.4 : 5.6; g.fillStyle = '#132232'; g.beginPath(); g.arc(X(w(p)), Y(p.B * 1e3), r + 1.2, 0, 7); g.fill(); g.fillStyle = FARBEN[p.art]; g.beginPath(); g.arc(X(w(p)), Y(p.B * 1e3), r, 0, 7); g.fill(); } // die dicke Spule bekommt die größeren Punkte: So bleiben gleiche Werte sichtbar
  }
  liste(g, b, h) { g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const S = [38, 92, 142, 198, 250, 308]; ['Ø cm', 'n', 'l in cm', 'I in A', 'x in cm', 'B in mT'].forEach((t, i) => schrift(g, t, S[i], 14, 11, '#a9c3d4', 600)); g.strokeStyle = '#40566c'; g.lineWidth = 1; strich(g, 8, 26, b - 8, 26); this.punkte.slice(-8).forEach((p, j) => [p.art ? '7' : '12', p.n, zahl(p.l * 100), zahl(p.I, 1), zahl(p.x * 100), zahl(p.B * 1e3, 2)].forEach((t, i) => schrift(g, String(t), S[i], 40 + j * 20, 12.5, '#f2f6f8', 500))); }
}
