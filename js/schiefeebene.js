// Schiefe Ebene aus Schrank A314-3 (Holzbrett mit Schlitz, Höhenständer, Umlenkrolle) mit Winkelmesser, Brettern und
// Klötzen. Drei Versuche: Kräfteparallelogramm am Wagen, Haftreibungszahl aus dem Neigungswinkel, Reibungskraft am Brett.
import * as THREE from 'three';
import { neueMaterialien, leinwand, zufall } from './material.js';
import { MODELLE } from './modelle.js';
import { tief, bild, schrift, strich, ring, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { zugmesser, scheibenrad, gewichtsteller, scheibe, KM, TELLERTIEF } from './mechanikteile.js';
import { kraftskala } from './diagramm.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, tan, abs, max, min, hypot, round, sign } = Math, g0 = 9.81, GR = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_schiefeebene.mjs benutzt)
export const SE = { wagen: 300, roll: .02, klotz: 200, unten: ['Holz', 'Filz', 'Gummi'], auf: ['Holzbrett', 'Schleifpapier', 'Glasplatte'], // Haft- und Gleitreibungszahl [Unterlage][Unterseite]
  haft: [[.42, .36, .85], [.72, .62, .93], [.27, .2, .88]], gleit: [[.29, .28, .69], [.58, .5, .78], [.19, .16, .7]] };
export const teile = (m, w) => ({ H: m * g0 * sin(w), N: m * g0 * cos(w) });               // Gewichtskraft längs und senkrecht zur Ebene
export function rolle(z, dt, { m, M, w, unten, oben }) { // Wagen am Faden mit Gewicht M über der Rolle; z = { u, v }, u bergauf
  const n = Math.ceil(dt / .002), h = dt / n, F = (M - m * sin(w)) * g0, R = SE.roll * m * g0 * cos(w); for (let i = 0; i < n; i++) { const a = (abs(z.v) > 1e-4 ? F - R * sign(z.v) : abs(F) <= R ? 0 : F - R * sign(F)) / (m + M) - .8 * z.v, v = z.v + a * h; z.v = abs(F) <= R && v * z.v < 0 ? 0 : v; z.u += z.v * h; if (z.u < unten || z.u > oben) { z.u = klemm(z.u, unten, oben); z.v = 0; } } return z;
}
export function rutsche(z, dt, { w, haft, gleit, unten }) { // Klotz auf dem geneigten Brett; z = { u, v }, v bergab
  if (z.v <= 0 && tan(w) <= haft) return z; const n = Math.ceil(dt / .002), h = dt / n; for (let i = 0; i < n; i++) { z.v += g0 * (sin(w) - gleit * cos(w)) * h; if (z.v <= 0) { z.v = 0; break; } z.u -= z.v * h; if (z.u <= unten) { z.u = unten; z.v = 0; break; } } return z;
}
export function schleppe(z, dt, { m, haft, gleit, k, tempo }) { // Klotz am Kraftmesser; z = { x, hand, rutscht }
  const n = Math.ceil(dt / .002), h = dt / n, G = m * g0; for (let i = 0; i < n; i++) { z.hand += tempo * h; const F = k * (z.hand - z.x); if (!z.rutscht && F > haft * G) z.rutscht = true; if (z.rutscht) z.x += max(0, F - gleit * G) / k * min(1, h * 60); } return z;
}

// ---------------------------------------------------------------- Teile
const HX = .3, HY = .044, L = .64, DP = .36, BREIT = .11, DB = .02, ZE = -.1, ZB = .11, RR = .02, YF = DB + .022, ZF = .012, XB = -.3, MESSER = [2, 5, 10]; // Drehachse, Brettlänge, Abstand des Ständers, Brettbreite und -dicke, Lage von Gerät und Reibbrett, Rolle, Fadenhöhe
const [KRAFT, HAFT, ZUG] = reihe(3), LANG = .62;
neueMaterialien({
  seholz: { color: '#c98a45', roughness: .42 }, seholzrand: { color: '#a96d31', roughness: .5 }, sebuche: { color: '#dcb98c', roughness: .6 }, sefilz: { color: '#5f7a6a', roughness: 1 }, segummi: { color: '#26272a', roughness: .8 }, seglas: { color: '#b9ded2', roughness: .05, transparent: true, opacity: .45, glasrand: .8, spiegelstaerke: 1.6 },
  sepapier: { map: () => leinwand(512, 128, (g, b, h) => { const r = zufall(9); g.fillStyle = '#7a4030'; g.fillRect(0, 0, b, h); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .5 ? `rgba(40,14,8,${r() * .5})` : `rgba(230,170,140,${r() * .35})`; g.fillRect(r() * b, r() * h, 1.5, 1.5); } }), roughness: 1 },
  seskala: { map: () => leinwand(1280, 16, (g, b, h) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, b, h); g.fillStyle = '#17181a'; for (let i = 0; i < 64; i += 2) g.fillRect(i * 20, 0, 20, h); }), roughness: .6 },
  sehoehe: { map: () => leinwand(64, 1680, (g, b, h) => { g.fillStyle = '#e8c38a'; g.fillRect(0, 0, b, h); g.strokeStyle = '#1d1f23'; for (let i = 0; i <= 420; i += 2) { const y = h - i * 4; g.lineWidth = i % 10 ? 1.3 : 2.4; strich(g, 0, y, i % 10 ? 12 : 26, y); if (!(i % 50) && i) schrift(g, '' + i / 10, 45, y, 25, '#1d1f23', 700); } }), roughness: .6 },
  sewinkel: { map: () => leinwand(1024, 512, (g, b, h) => { g.fillStyle = '#eef0f1'; g.fillRect(0, 0, b, h); g.translate(b / 2, h); for (let i = 0; i <= 180; i++) { const a = PI + i * GR, r1 = i % 10 ? i % 5 ? 470 : 455 : 435; g.strokeStyle = '#15171a'; g.lineWidth = i % 10 ? 2 : 4; strich(g, cos(a) * r1, sin(a) * r1, cos(a) * 500, sin(a) * 500); if (!(i % 10) && i && i < 180) schrift(g, '' + (i > 90 ? 180 - i : i), cos(a) * 398, sin(a) * 398, 36, '#15171a', 700); } }), roughness: .35 },
});
function geraet(s) { // Grundbrett auf drei Stellfüßen, Ständer mit zwei Leisten, Winkelmesser an der Drehachse
  s.kasten('seholz', HX - XB + .04, .02, BREIT, (HX + XB + .04) / 2, .031, ZE).kasten('seholzrand', .002, .018, BREIT - .004, XB - .0005, .031, ZE); for (const [x, z] of [[HX, 0], [XB + .04, .04], [XB + .04, -.04]]) s.zyl('metall', .0035, .024, x, .012, ZE + z, { n: 14 }).zyl('metall', .0085, .005, x, .0185, ZE + z, { n: 6 }).zyl('metall', .005, .003, x, .0015, ZE + z, { n: 16 });
  const px = HX - DP; for (const v of seiten) { s.kasten('seholz', .014, .44, .011, px + v * .013, .04 + .22, ZE); } s.kasten('seholz', .04, .012, .011, px, .484, ZE).kasten('seholz', .05, .012, .03, px, .047, ZE); bild(s, 'sehoehe', .0105, .42, px + .013, HY + .21, ZE + .0058);
  s.zyl('chrom', .004, BREIT + .02, HX, HY + .004, ZE, { ...tief, n: 18 }).dazu('sewinkel', new THREE.CircleGeometry(.1, 60, 0, PI), HX, HY, ZE + BREIT / 2 + .006).kasten('stativgrau', .2, .004, .003, HX, HY - .002, ZE + BREIT / 2 + .0045).zyl('schwarz', .009, .008, HX, HY, ZE + BREIT / 2 + .012, { ...tief, n: 24 });
  s.kasten('sebuche', LANG, .012, .13, 0, .006, ZB).kasten('gummischwarz', .02, .012, .12, -LANG / 2 + .012, .018, ZB);
}
function brett(s) { // zwei Leisten mit Schlitz, Umlenkrolle am oberen Ende; Drehachse bei 0, das Brett liegt in Richtung −x
  for (const v of seiten) s.kasten('seholz', L, DB, .046, -L / 2, DB / 2, v * .032); for (const x of [-.02, -L + .025]) s.kasten('seholz', .04, DB - .002, .02, x, DB / 2, 0); bild(s, 'seskala', L - .06, .008, -L / 2, DB + .0003, .049, -PI / 2); s.kasten('gummischwarz', .012, .02, .08, -.012, DB + .01, 0);
  for (const v of seiten) s.kasten('stativgrau', .05, .012, .002, -L - .012, YF - RR + .004, ZF + v * .0075); scheibe2(s, -L - .022, YF - RR); s.kasten('rot', .108, .0014, .001, -.054, 0, BREIT / 2 + .0085); s.zyl('schwarz', .011, .014, 0, 0, 0, { ...tief, n: 6 });
}
const scheibe2 = (s, x, y) => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, 0)); scheibenrad(s, RR - .0008, ZF, .008, 'rollenhell'); s.basis = A; s.zyl('chrom', .003, .022, x, y, ZF, { ...tief, n: 16 }); s.dazu('schnurweiss', new THREE.TorusGeometry(RR, .0008, 6, 24, 1.95), x, y, ZF, 0, 0, PI / 2); };
MODELLE.ebenenplatz = { baue: geraet, schatten: [.3] };
const punkt = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const KLOTZ = [.1, .036, .06], ABG = N => N / (N === 2 ? 40 : 50) / 2;

export class SchiefeEbene extends Messplatz {
  titel = 'Schiefe Ebene und Reibung';
  wissen = '<li><b>Kräfteparallelogramm</b> · Zeichne die Kraft längs der Ebene und die Kraft senkrecht dazu so lang, dass die Diagonale genau die Gewichtskraft ergibt. Prüfe beide Längen dann am Aufbau.</li><li><b>Neigungswinkel</b> · Bei welchem Winkel ist die Kraft längs der Ebene halb so groß wie die Gewichtskraft?</li><li><b>Reibungszahl ohne Kraftmesser</b> · Miss den Winkel, bei dem der Klotz losrutscht. Sein Tangens ist die Haftreibungszahl. Lege Gewichte auf: Ändert sich der Winkel?</li><li><b>Gleitreibung</b> · Stelle das Brett flacher und tippe den Klotz an. Gleitet er gleichmäßig weiter, bekommst du aus diesem Winkel die Gleitreibungszahl.</li><li><b>Reibungskraft am Kraftmesser</b> · Vergleiche die größte Kraft vor dem Losrutschen mit der Kraft beim Gleiten und mit dem Ergebnis der schiefen Ebene.</li>';
  constructor(app) {
    super(); const mein = t => /^(Schiefe Ebene mit Winkelmesser$|Winkelmesser$|Winkelmesser auf Platte|Bretter für Reib|Kasten mit Klötzen$|Schleifpapier auf Platte)/.test(t.n); this.richteEin(app, { name: 'Schiefe Ebene mit Winkelmesser und Brettern', kurz: 'Schiefe Ebene', modell: 'ebenenplatz', mass: [.68, .5, .36], stamm: ['A314', 6.56, 3.15], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['schiefeebene', 'reibklotz']; this.beginne();
    const nur = (f, ...a) => ({ ...f, wenn: () => a.includes(this.art) && (!f.wenn || f.wenn()) }), z = i => () => this.liste[i].length > 0, weg = i => knopf('Tabelle leeren', () => { this.liste[i] = []; }, false, () => !this.liste[i].length);
    this.felder = [
      this.wahl('Versuch', 'art', ['Kräfte am Wagen', 'Haftwinkel', 'Reibungskraft'], i => this.wechsle(i)),
      nur({ art: 'regler', name: 'Neigungswinkel', min: 15, max: 45, stufe: 1, lies: () => this.w, stelle: v => { this.w = v; this.hoch = false; }, text: v => zahl(v) + '°' }, KRAFT), nur(this.regler('Wagen mit Gewichten', 'mW', 300, 600, 100, 'g'), KRAFT), nur(this.regler('Gewicht am Faden', 'mF', 10, 450, 10, 'g'), KRAFT),
      nur(tasten(knopf(() => this.hoch ? 'Kraftmesser loslassen' : 'Senkrecht zur Ebene ziehen', () => { this.hoch = !this.hoch; Ton.riegel(); }, true)), KRAFT), nur({ art: 'bild', name: 'Kraftmesser, vergrößert', b: 340, h: 84, zeichne: (g, b, h) => kraftskala(g, b, h, this.N, this.F, ['#8fc04c', '#8d3b2c', '#4c9a4a'][this.km]) }, KRAFT, ZUG),
      nur({ art: 'bild', name: 'Kräfteparallelogramm', b: 340, h: 220, zeichne: (g, b, h) => this.zeichnung(g, b, h) }, KRAFT), nur({ art: 'regler', name: 'Pfeil längs der Ebene', min: 0, max: 6, stufe: .1, lies: () => this.pH, stelle: v => { this.pH = v; }, text: v => zahl(v, 1) + ' N' }, KRAFT), nur({ art: 'regler', name: 'Pfeil senkrecht zur Ebene', min: 0, max: 6, stufe: .1, lies: () => this.pN, stelle: v => { this.pN = v; }, text: v => zahl(v, 1) + ' N' }, KRAFT),
      nur(tasten(knopf('Werte eintragen', () => { const t = teile(this.mW / 1000, this.w * GR); this.liste[KRAFT].push([zahl(this.w), zahl(this.mW), zahl(this.mF), this.hoch && this.zug > .99 ? this.lies(this.F) : '–']); if (this.liste[KRAFT].length > 8) this.liste[KRAFT].shift(); Ton.riegel(); }, false, () => abs(this.z.v) > .001), weg(KRAFT)), KRAFT),
      nur({ art: 'bild', name: 'Messwerte am Wagen', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Winkel / °', 46], ['Wagen / g', 126], ['Faden / g', 204], ['senkrecht / N', 288]], this.liste[KRAFT]), wenn: z(KRAFT) }, KRAFT),

      nur(this.wahl('Unterlage', 'auf', SE.auf, i => { this.auf = i; this.zurueck(); }), HAFT, ZUG), nur(this.wahl('Unterseite des Klotzes', 'unten', SE.unten, i => { this.unten = i; this.zurueck(); }), HAFT, ZUG), nur(this.wahl('Klotz liegt', 'kante', ['auf der breiten Seite', 'auf der schmalen Seite'], i => { this.kante = i; this.zurueck(); }), HAFT, ZUG), nur(this.regler('Klotz mit Gewichten', 'mK', 200, 1000, 100, 'g', 0, v => { this.mK = v; this.zurueck(); }), HAFT, ZUG),
      nur(tasten(knopf(() => this.hebt ? 'Anhalten' : 'Brett langsam anheben', () => { this.hebt = !this.hebt; if (this.hebt && this.b.u < .29) this.oben(); Ton.riegel(); }, true, () => this.w >= 45 && !this.hebt), knopf('Klotz antippen', () => { this.b.v = max(this.b.v, .11); Ton.plopp(.3); }, false, () => this.b.u <= .08)), HAFT), nur(tasten(knopf('Klotz wieder nach oben', () => this.oben(), false, () => this.b.u > .29), knopf('Brett flach legen', () => { this.hebt = false; this.w = 0; this.oben(); })), HAFT),
      nur({ art: 'regler', name: 'Neigung von Hand', min: 0, max: 45, stufe: .5, lies: () => this.w, stelle: v => { this.w = v; this.hebt = false; }, text: () => 'am Winkelmesser' }, HAFT), nur({ art: 'bild', name: 'Winkelmesser, vergrößert', b: 340, h: 176, zeichne: (g, b, h) => this.winkelbild(g, b, h) }, HAFT),
      nur(tasten(knopf('Winkel eintragen', () => { this.liste[HAFT].push([SE.auf[this.auf], SE.unten[this.unten], zahl(this.mK), zahl(round(this.w * 2) / 2, 1)]); if (this.liste[HAFT].length > 9) this.liste[HAFT].shift(); Ton.riegel(); }, false, () => this.hebt || this.w < 1), weg(HAFT)), HAFT), nur({ art: 'bild', name: 'Messwerte Haftwinkel', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['Unterlage', 62], ['Klotz', 154], ['m / g', 222], ['Winkel / °', 292]], this.liste[HAFT]), wenn: z(HAFT) }, HAFT),

      nur(tasten(knopf(() => this.zieht ? 'Anhalten' : 'Langsam ziehen', () => { if (!this.zieht && this.s.x > .2) this.zurueck(); this.zieht = !this.zieht; }, true), knopf('Klotz zurückschieben', () => this.zurueck(), false, () => !this.s.hand)), ZUG),
      nur(tasten(knopf('Kraft eintragen', () => { this.liste[ZUG].push([SE.auf[this.auf], SE.unten[this.unten], zahl(this.mK), this.s.rutscht ? 'gleitet' : 'ruht', this.lies(this.F)]); if (this.liste[ZUG].length > 9) this.liste[ZUG].shift(); Ton.riegel(); }, false, () => this.F < .02 || this.F > this.N), weg(ZUG)), ZUG), nur({ art: 'bild', name: 'Messwerte Reibungskraft', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['Unterlage', 56], ['Klotz', 132], ['m / g', 188], ['Zustand', 246], ['F / N', 308]], this.liste[ZUG]), wenn: z(ZUG) }, ZUG),
      nur(this.wahl('Kraftmesser', 'km', MESSER.map(n => n + ' N')), KRAFT, ZUG),
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art: KRAFT, w: 30, mW: 400, mF: 100, km: 1, hoch: false, zug: 0, pH: 1, pN: 1, z: { u: .16, v: 0 }, auf: 0, unten: 0, kante: 0, mK: 200, hebt: false, b: { u: .3, v: 0 }, s: { x: 0, hand: 0, rutscht: false }, zieht: false, hand: null, still: 0, streu: 1, liste: [[], [], []] }); }
  get N() { return MESSER[this.km]; }
  get F() { return this.art === KRAFT ? this.zug * teile(this.mW / 1000, this.w * GR).N : max(0, this.s.hand - this.s.x) * this.N / KM.weg; }
  lies(F) { const s = ABG(this.N); return zahl(round(F / s) * s, this.N === 10 ? 1 : 2); } // so genau, wie man die Skala ablesen kann
  get haft() { return SE.haft[this.auf][this.unten] * this.streu; }
  get gleit() { return SE.gleit[this.auf][this.unten]; }
  wechsle(i) { this.art = i; this.hand = null; this.hoch = this.hebt = false; this.zug = 0; this.w = i === KRAFT ? 30 : 0; this.km = i === ZUG ? 0 : 1; this.z = { u: .16, v: 0 }; this.zurueck(); if (this.app.geraeteplatz.geraet === this) this.app.geraeteplatz.passe(true); this.app.unruhe(1500); }
  zurueck() { this.zieht = false; this.s = { x: 0, hand: 0, rutscht: false }; this.oben(); }
  oben() { this.b = { u: .3, v: 0 }; this.streu = .97 + Math.random() * .06; }
  leer(an) { if (!an) return; if (this.art === KRAFT) this.hoch = !this.hoch; else if (this.art === HAFT) this.hebt = !this.hebt; else this.zieht = !this.zieht; }
  get passt() { const t = teile(this.mW / 1000, this.w * GR); return hypot(this.pH - t.H, this.pN - t.N) < .12; }
  tipp() {
    if (this.art === KRAFT) return this.F > this.N ? 'Der Kraftmesser ist am Anschlag. Wähle einen größeren Messbereich.' : this.passt ? 'Die Diagonale deckt sich mit der Gewichtskraft. Vergleiche die beiden Pfeile mit dem Gewicht am Faden und mit dem Kraftmesser.' : abs(this.z.v) > .001 ? 'Der Wagen rollt. Ändere das Gewicht am Faden, bis er stehen bleibt.' : this.z.u < .085 ? 'Der Wagen steht unten am Anschlag. Hänge mehr Gewicht an den Faden.' : this.z.u >= this.uoben - .001 ? 'Das Gewicht hat den Wagen ganz nach oben gezogen. Nimm etwas weg.' : 'Der Wagen bleibt von selbst stehen. Mehr oder weniger Gewicht am Faden: Wie weit reicht dieser Bereich?';
    if (this.art === HAFT) return this.b.v > 0 ? 'Der Klotz rutscht.' : this.hebt ? 'Das Brett wird langsam steiler. Es bleibt stehen, sobald der Klotz rutscht.' : this.b.u < .08 ? 'Lies den Winkel ab und trage ihn ein. Wiederhole den Versuch, die Werte streuen ein wenig.' : 'Fasse das linke Ende des Bretts und hebe es langsam an, bis der Klotz losrutscht. Der Knopf macht es gleichmäßiger.';
    return this.F > this.N * 1.01 ? 'Der Kraftmesser ist am Anschlag. Wähle einen größeren Messbereich.' : this.zieht ? this.s.rutscht ? 'Der Klotz gleitet. Trage die Kraft ein.' : 'Die Kraft steigt, aber der Klotz ruht noch. Wie groß wird sie höchstens?' : 'Ziehe langsam mit der Maus am Kraftmesser und beobachte den Zeiger genau.';
  }
  blick() { return this.art === ZUG ? { mitte: this.welt(.06, .04, ZB), w: this.t.ort.g, a: .08, b: .42, breite: .78, hoch: .34, von: .4, bis: 1.6 } : this.art === HAFT ? { mitte: this.welt(.02, .2, ZE), w: this.t.ort.g, a: -.12, b: .16, breite: .78, hoch: .56, von: .4, bis: 1.8 } : { mitte: this.welt(-.02, .25, ZE), w: this.t.ort.g, a: -.1, b: .14, breite: .82, hoch: .64, von: .4, bis: 1.8 }; }
  get uoben() { const w = this.w * GR, x = HX - (L + .022) * cos(w) + (YF - RR) * sin(w) - RR, y = HY + (L + .022) * sin(w) + (YF - RR) * cos(w); return klemm(.05 + y - TELLERTIEF - .006 - (x + .018 < XB ? 0 : .045), .085, .28); }

  // Zeichnung mit den beiden einstellbaren Pfeilen: 1 N ist 24 Bildpunkte lang
  zeichnung(g, b, h) {
    const w = this.w * GR, G = this.mW / 1000 * g0, m = min(24, 118 / G), X = 170, Y = 74, c = cos(w), s = sin(w), P = (l, n) => [X + (l * c - n * s) * m, Y + (l * s + n * c) * m], pf = ([x0, y0], [x1, y1], f, dick = 3) => { const l = hypot(x1 - x0, y1 - y0); if (l < 2) return; const a = Math.atan2(y1 - y0, x1 - x0), k = min(9, l); g.strokeStyle = g.fillStyle = f; g.lineWidth = dick; strich(g, x0, y0, x1 - cos(a) * k * .8, y1 - sin(a) * k * .8); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - k * cos(a - .42), y1 - k * sin(a - .42)); g.lineTo(x1 - k * cos(a + .42), y1 - k * sin(a + .42)); g.fill(); };
    g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, b, h); g.save(); g.translate(X, Y); g.rotate(w); g.fillStyle = '#e3c79b'; g.fillRect(-190, 13, 400, 8); g.fillStyle = '#c3cbd1'; g.beginPath(); g.roundRect(-26, -13, 52, 22, 3); g.fill(); g.fillStyle = '#555d63'; for (const v of [-15, 15]) punkt(g, v, 9, 5, '#555d63'); g.restore();
    const H = P(this.pH, 0), N = P(0, this.pN), S = P(this.pH, this.pN); g.setLineDash([5, 4]); g.strokeStyle = '#8a949b'; g.lineWidth = 1.5; strich(g, ...H, ...S); strich(g, ...N, ...S); g.setLineDash([]); g.strokeStyle = this.passt ? '#2f9a57' : '#8a949b'; g.lineWidth = 1.6; strich(g, X, Y, ...S); pf([X, Y], [X, Y + G * m], '#1d1f23', 3.6); pf([X, Y], H, '#c0392b'); pf([X, Y], N, '#1f6fb5'); punkt(g, ...S, 4, this.passt ? '#2f9a57' : '#8a949b'); punkt(g, X, Y, 4, '#1d1f23');
    schrift(g, 'Gewichtskraft ' + zahl(G, 2) + ' N', 8, 16, 12.5, '#1d1f23', 700, 'left'); schrift(g, 'längs der Ebene', 8, h - 28, 12.5, '#c0392b', 700, 'left'); schrift(g, 'senkrecht zur Ebene', 8, h - 12, 12.5, '#1f6fb5', 700, 'left'); schrift(g, this.passt ? 'Diagonale passt' : 'Diagonale der beiden Pfeile', b - 8, h - 12, 12, this.passt ? '#23804a' : '#6b757c', 700, 'right');
  }
  winkelbild(g, b, h) {
    const X = b - 34, Y = h - 14, R = 142, W = PI + this.w * GR; g.fillStyle = '#1a2430'; g.fillRect(0, 0, b, h); g.fillStyle = '#eef0f1'; g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, PI, PI + 58 * GR); g.fill(); for (let i = 0; i <= 58; i++) { const a = PI + i * GR, r = i % 10 ? i % 5 ? 10 : 14 : 20; g.strokeStyle = '#15171a'; g.lineWidth = i % 10 ? 1 : 2; strich(g, X + cos(a) * (R - r), Y + sin(a) * (R - r), X + cos(a) * R, Y + sin(a) * R); if (!(i % 10)) schrift(g, '' + i, X + cos(a) * (R + 13), Y + sin(a) * (R + 13), 13, '#dfe6ea', 700); }
    g.strokeStyle = '#c4261c'; g.lineWidth = 2; strich(g, X, Y, X + cos(W) * (R + 2), Y + sin(W) * (R + 2)); punkt(g, X, Y, 7, '#3a4046'); schrift(g, 'Winkel in Grad', 12, 14, 11.5, '#9dbccb', 600, 'left');
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x, y, z, ziel = g) => { const G = new THREE.Group(); G.position.set(x, y, z); ziel.add(G); return G; }; T.brett = leer(HX, HY, ZE); W.gruppe(brett, 0, 0, 0, T.brett); T.schraube = W.gruppe(s => { s.zyl('schwarz', .012, .014, 0, 0, BREIT / 2 + .008, { ...tief, n: 6 }).zyl('chrom', .003, BREIT + .016, 0, 0, 0, { ...tief, n: 12 }); }, HX - DP, 0, ZE);
    const gewicht = (s, x = 0) => s.zyl('alu', .021, .0085, x, .00425, 0, { n: 40 }).zyl('schwarz', .0042, .0088, x, .0044, 0, { n: 16 });
    T.wagen = leer(0, DB, 0, T.brett); W.gruppe(s => MODELLE.m_schuelerwagen.baue(s, 0, {}), 0, 0, 0, T.wagen); T.last = reihe(3).map(i => W.gruppe(gewicht, 0, .034 + i * .0088, 0, T.wagen)); T.laengs = W.gruppe(s => s.kasten('schnurweiss', 1, .0014, .0014, -.5, 0, 0), 0, YF, ZF, T.brett); T.ab = W.gruppe(s => s.kasten('schnurweiss', .0014, 1, .0014, 0, -.5, 0), 0, 0, ZE + ZF);
    T.teller = leer(0, 0, ZE + ZF); W.gruppe(s => gewichtsteller(s), 0, 0, 0, T.teller); T.s50 = reihe(8).map(i => W.gruppe(s => scheibe(s, 50, 0, i * 1.9), 0, 0, 0, T.teller)); T.s10 = reihe(4).map(i => W.gruppe(s => scheibe(s, 10, 0, i * 1.9), 0, 0, 0, T.teller)); T.messer = zugmesser(W, g, MESSER);
    T.pfeile = ['#1d1f23', '#c0392b', '#1f6fb5'].map(f => { const m = new THREE.MeshBasicMaterial({ color: f }), G = leer(0, 0, 0), a = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0022, 1, 12).translate(0, .5, 0), m), c = new THREE.Mesh(new THREE.ConeGeometry(.0065, .018, 20).translate(0, -.009, 0), m); G.add(a, c); return { G, zeig(x, y, z, dx, dy, l) { G.visible = l > .004; G.position.set(x, y, z); G.rotation.z = Math.atan2(-dx, dy); a.scale.y = max(.001, l - .017); c.position.y = max(.018, l); } }; });
    const belag = (l, b, ziel, x, y, z) => ['sebuche', 'sepapier', 'seglas'].map(m => W.gruppe(s => s.kasten(m, l, .004, b, 0, .002, 0), x, y, z, ziel)); T.belagE = belag(.33, .1, T.brett, -.185, DB, 0); T.belagT = belag(LANG - .04, .12, g, .02, .012, ZB);
    T.klotz = leer(0, 0, 0); T.lagen = [[KLOTZ[1], KLOTZ[2]], [KLOTZ[2], KLOTZ[1]]].map(([h, t]) => ({ h, q: ['sebuche', 'sefilz', 'segummi'].map(m => W.gruppe(s => { s.kasten('sebuche', KLOTZ[0], h - .002, t, 0, h / 2 + .001, 0).kasten(m, KLOTZ[0], .002, t, 0, .001, 0).zyl('metall', .0026, .05, -.024, h + .025, 0, { n: 12 }).zyl('metall', .0026, .05, .024, h + .025, 0, { n: 12 }); ring(s, 'metall', .004, .001, KLOTZ[0] / 2 + .003, .018, 0); }, 0, 0, 0, T.klotz)) })); T.klast = reihe(8).map(i => W.gruppe(gewicht, i % 2 ? .024 : -.024, 0, 0, T.klotz));
    this.griff(T.klotz, [.12, .1, .08], [0, .04, 0], () => this.art === HAFT ? 'Klotz antippen' : 'Klotz zurückschieben', () => { if (this.art === HAFT) { this.b.v = max(this.b.v, .11); Ton.plopp(.3); } else this.zurueck(); });
    // Direkt anfassen: das Brett am freien Ende, den Kraftmesser senkrecht zur Ebene oder längs auf dem Tisch
    this.ziehgriff(T.brett, [.1, .06, .14], [-L + .03, .012, 0], () => 'Brett anheben oder senken', { wenn: () => this.art !== ZUG, beginn: () => { this.hebt = false; return this.w; }, zieh: ([x, y], [dx, dy], w0) => { const d = (Math.atan2(y - HY, HX - x) - Math.atan2(y - dy - HY, HX - x + dx)) / GR; if (this.art === KRAFT) { this.w = klemm(round(w0 + d), 15, 45); this.hoch = false; } else this.w = klemm(round((w0 + d) * 2) / 2, 0, 45); } });
    this.ziehgriff(T.messer.G, [.05, .18, .05], [0, -.08, 0], () => 'am Kraftmesser ziehen', { wenn: () => this.art === KRAFT && T.messer.G.visible, entlang: () => [sin(this.w * GR), cos(this.w * GR), 0], beginn: () => this.zug, zieh: (d, a) => { this.hand = klemm(a + d / .04, 0, 1); }, lass: () => { this.hoch = this.zug > .97; this.hand = null; } });
    this.ziehgriff(T.messer.G, [.05, .18, .05], [0, -.08, 0], () => 'langsam am Kraftmesser ziehen', { wenn: () => this.art === ZUG, entlang: [1, 0, 0], beginn: () => { this.zieht = false; this.still = 0; return this.s.hand; }, zieh: (d, a) => { this.hand = klemm(a + d, 0, .22 + KM.weg); }, lass: () => { this.hand = null; } }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const w = this.w * GR, c = cos(w), s = sin(w), a = this.art, K = a === KRAFT, an = (n, v) => { n.visible = !!v; }, auf = (u, v) => [HX - u * c + v * s, HY + u * s + v * c]; T.brett.rotation.z = -w; T.schraube.position.y = HY + DP * tan(w) + .01 / c;
    for (const n of [T.wagen, T.laengs, T.ab, T.teller]) an(n, K); an(T.messer.G, a === ZUG || K && (this.hoch || this.zug > .01)); T.belagE.forEach((n, i) => an(n, a === HAFT && i === this.auf)); T.belagT.forEach((n, i) => an(n, a === ZUG && i === this.auf)); an(T.klotz, !K);
    if (K) {
      const u = this.z.u, hub = this.zug > .995 ? .003 : 0; T.wagen.position.set(-u, DB + hub, 0); T.last.forEach((n, i) => an(n, i < (this.mW - 300) / 100)); T.laengs.position.x = -u - .058; T.laengs.scale.x = L + .022 - u - .058; const [x, y] = auf(L + .022, YF - RR), l = .05 + u - .08 + .02; T.ab.position.set(x - RR, y, ZE + ZF); T.ab.scale.y = l; T.teller.position.set(x - RR, y - l, ZE + ZF); const n = Math.floor((this.mF - 10) / 50), r = round((this.mF - 10 - n * 50) / 10); T.s50.forEach((q, i) => { an(q, i < n); q.position.y = -TELLERTIEF + .0018 + i * .0076; }); T.s10.forEach((q, i) => { an(q, i < r); q.position.y = -TELLERTIEF + .0018 + n * .0076 + i * .0034; });
      const o = auf(u, DB + .03); if (T.messer.G.visible) T.messer.stelle(this.N, this.F, auf(u, DB + .068 + hub), s, c, ZE); const m = .026, G = this.mW / 1000 * g0, z = ZE + BREIT / 2 + .004; T.pfeile[0].zeig(...o, z, 0, -1, G * m); T.pfeile[1].zeig(...o, z + .002, c, -s, this.pH * m); T.pfeile[2].zeig(...o, z + .004, -s, -c, this.pN * m);
    } else {
      for (const p of T.pfeile) p.G.visible = false; const L_ = T.lagen[this.kante]; T.lagen.forEach((l, i) => l.q.forEach((n, j) => an(n, i === this.kante && j === this.unten))); T.klast.forEach((n, i) => { an(n, i < (this.mK - 200) / 100); n.position.y = L_.h + .0003 + Math.floor(i / 2) * .0088; });
      if (a === HAFT) { const [x, y] = auf(this.b.u, DB + .004); T.klotz.position.set(x, y, ZE); T.klotz.rotation.z = -w; } else { const x = -.23 + this.s.x; T.klotz.position.set(x, .016, ZB); T.klotz.rotation.z = 0; T.messer.stelle(this.N, this.F, [x + KLOTZ[0] / 2 + .005, .034], 1, 0, ZB); }
    }
  }
  aktualisiere(dt) {
    let regt = false; const w = this.w * GR; if (this.art === KRAFT) { if (this.hand != null) this.zug += (this.hand - this.zug) * min(1, dt * 20); else this.zug += klemm((this.hoch ? 1 : 0) - this.zug, -2 * dt, .5 * dt); if (this.zug < .5) { const o = this.uoben; if (this.z.u > o) { this.z.u = o; this.z.v = 0; } rolle(this.z, dt, { m: this.mW / 1000, M: this.mF / 1000, w, unten: .08, oben: o }); } regt = this.hand != null || abs(this.z.v) > 1e-4 || this.zug > 0 && this.zug < 1; }
    else if (this.art === HAFT) { if (this.hebt) { this.w = min(45, this.w + 1.6 * dt); if (this.w >= 45) this.hebt = false; } const v = this.b.v; rutsche(this.b, dt, { w: this.w * GR, haft: this.haft, gleit: this.gleit, unten: .07 }); if (this.b.v > 0) { if (this.hebt) { this.hebt = false; Ton.rutscht?.(); } } else if (v > .2) Ton.plopp(.6); regt = this.hebt || this.b.v > 0; }
    else if (this.hand != null) { // der Kraftmesser folgt der Maus; bleibt sie stehen, haftet der Klotz wieder
      const s = this.s, k = this.N / KM.weg, tempo = klemm((this.hand - s.hand) / max(dt, .004), s.rutscht ? 0 : -.4, .16); this.still = tempo > .002 ? 0 : this.still + dt; if (s.x < .22 && !(s.hand - s.x > KM.weg * 1.05 && tempo > 0)) schleppe(s, dt, { m: this.mK / 1000, haft: this.haft, gleit: this.gleit, k, tempo }); s.hand = max(s.hand, s.x); if (this.still > .3) s.rutscht = false; regt = true;
    } else if (this.zieht) { schleppe(this.s, dt, { m: this.mK / 1000, haft: this.haft, gleit: this.gleit, k: this.N / KM.weg, tempo: this.s.rutscht ? .03 : .022 }); if (this.s.x > .22 || this.s.hand - this.s.x > KM.weg * 1.05) this.zieht = false; regt = true; }
    this.zeige(); return regt;
  }
}
