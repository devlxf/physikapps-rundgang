// Versuchsplatz „Kräfte und Hebel“ mit den Teilen aus Schrank A314-4. Elf Versuche nach
// den PHYWE-Anleitungen Mechanik 2.4, 2.8, 2.9, 2.16, 3.2 bis 3.7, 4.3 und 5.2: Hebel zwei- und
// einseitig, feste Rolle, lose Rolle, Flaschenzug, Schraubenfeder, geneigte Ebene, Reibung, Kräfte
// an einem Punkt, Fadenpendel, Auftrieb.
// Kräfte stehen nur auf der Skala des Kraftmessers, Längen auf dem Maßstab; ins Protokoll
// kommt, was sich dort ablesen lässt. Gerechnet wird mit masselosem Seil und ohne Lagerreibung.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, ring, bild, reihe } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { lage, kraftmesser, kmfeder, KRAFTMESSER, KM, hakenBei, gewichtsteller, scheibe, TELLERTIEF, ROLLE, scheibenrad, rollenhalter, doppelrolle, doppelhalter, DOPPEL, hebel, HEBEL, zeiger, zeigerskala, feder, FEDER, stativfuss, doppelmuffe } from './mechanikteile.js';

const PI = Math.PI, { sin, cos, abs, hypot, asin, atan2, min, max, floor, round } = Math, g0 = 9.81;
export const ART = ['Hebel, zweiseitig', 'Hebel, einseitig', 'Feste Rolle', 'Lose Rolle', 'Flaschenzug', 'Schraubenfeder', 'Geneigte Ebene', 'Reibung', 'Kräfte an einem Punkt', 'Fadenpendel', 'Auftrieb'];
const [ZWEI, EINS, FEST, LOSE, ZUG, FEDERN, EBENE, REIB, PUNKT, PENDEL, AUFTRIEB] = reihe(11), MESSER = [1, 2, 5, 10], RG = ROLLE.gross, RK = ROLLE.klein;
const Z = .012, ZR = -.1, FELD = -.048, ZL = -.02, ARM = .605, DREH = .33, STOP = .3, LINEAL = -.232, BRETT = .5, WAGEN = .05, ROLLENMASSE = .02;
const KNOTEN = .47, SEITE = .27, GRAD = PI / 180;                // Knoten über dem Tisch, Stangen links und rechts davon
export const KUGEL = [['Holz', 6, .05], ['Aluminium', 22, .02], ['Stahl', 64, .008]], KR = .0125; // Pendelkugeln gleicher Größe: Masse in g, Dämpfung durch die Luft
export const KOERPER = [['Kunststoff', 70], ['Aluminium', 135]], KH = .06, KA = 50e-6 / KH, GLAS = .032, VOLL = .1; // Zylinder mit 50 cm³; Überlaufgefäß: Radius, Füllhöhe
export const REIBUNG = [['Holz', .38, .26], ['Gummi', .92, .74]]; // Haft- und Gleitreibungszahl auf der Tischplatte

// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_kraefte.mjs benutzt)
export const kraft = {
  einseitig: (m, aL, aK) => m * g0 * aL / aK,
  fest: m => m * g0, lose: m => (m + ROLLENMASSE) * g0 / 2, zug: m => (m + ROLLENMASSE) * g0 / 4,
  hang: (m, h) => m * g0 * h / BRETT, normal: (m, h) => m * g0 * Math.sqrt(1 - (h / BRETT) ** 2),
  feder: (D, m) => m * g0 / D,
  punkt: (m, a, b) => [cos(b), cos(a)].map(c => m * g0 * c / sin(a + b)), // zwei Seile unter den Winkeln a und b gegen die Waagrechte
  auftrieb: t => 1000 * g0 * KA * min(max(t, 0), KH),
};
// Fadenpendel mit großer Auslenkung: q.w Winkel, q.v Winkelgeschwindigkeit
export function pendelschritt(q, l, d, dt) { for (let n = max(1, Math.ceil(dt / .002)), t = dt / n; n--;) { q.v += (-g0 / l * sin(q.w) - d * q.v) * t; q.w += q.v * t; } return q; }
// Hebelwinkel (gegen den Uhrzeiger positiv) mit Drehmoment, Eigenstabilität und Dämpfung einen Zeitschritt weiter
export function hebelschritt(q, mL, aL, mR, aR, dt) {
  const I = .0015 + (mL * aL ** 2 + mR * aR ** 2) * HEBEL.marke ** 2; for (let n = max(1, Math.ceil(dt / .004)), t = dt / n; n--;) { const M = g0 * HEBEL.marke * (mL * aL - mR * aR) * cos(q.w) - .0029 * sin(q.w) - I * 1.7 * q.v; q.v += M / I * t; q.w += q.v * t; if (abs(q.w) > STOP) { q.w = Math.sign(q.w) * STOP; q.v *= -.25; if (abs(q.v) < .05) q.v = 0; } } return q;
}
const abgelesen = (F, N) => { const s = N / 100; return round(min(F, N) / s) * s; };

// ---------------------------------------------------------------- Feste Teile
neueMaterialien({
  massstab: { map: () => leinwand(110, 2400, (g, b, h) => { g.fillStyle = '#f3e3a7'; g.fillRect(0, 0, b, h); g.fillStyle = '#16181b'; for (let i = 0; i <= 600; i++) { const y = h - i * 4, l = i % 10 ? i % 5 ? 24 : 38 : 54; g.fillRect(b - l, y - 1, l, i % 10 ? 1.6 : 3); if (i % 10 === 0 && i) schrift(g, i / 10, 30, y, i % 100 ? 30 : 36, i % 100 ? '#16181b' : '#b01818', 700); } }), roughness: .55 },
  holzbrett: { color: '#d9b57e', roughness: .6 }, versuchswasser: { color: '#7fbcd8', roughness: .08, transparent: true, opacity: .42, depthWrite: false },
  winkelfeld: { map: () => leinwand(720, 720, g => { g.fillStyle = '#f7f6f0'; g.fillRect(0, 0, 720, 720); g.translate(360, 360); for (let i = 0; i < 360; i += 5) { const l = i % 10 ? 18 : i % 30 ? 30 : 46, c = cos(i * GRAD), s = sin(i * GRAD); g.strokeStyle = '#1c1f23'; g.lineWidth = i % 30 ? 2 : 4; strich(g, c * 340, s * 340, c * (340 - l), s * (340 - l)); if (i % 30 === 0) { const w = i % 180; schrift(g, w > 90 ? 180 - w : w, c * 268, s * 268, 34, '#1c1f23', 700); } } g.strokeStyle = '#b01818'; g.lineWidth = 2; strich(g, -340, 0, 340, 0); strich(g, 0, -340, 0, 340); }), roughness: .5 },
});
function grundgestell(s) {
  lage(s, [0, 0, ZR], [0, PI, 0], q => stativfuss(q, .38)); // die zweite Hälfte des Fußes steht hinten, damit vorn Platz bleibt
  s.zyl('chrom', .005, .61, 0, .325, ZR, { n: 26 }).zyl('schwarz', .0053, .006, 0, .632, ZR, { n: 20 });
  // Maßstab auf eigenem Fuß
  s.kasten('kunstschwarz', .066, .018, .05, LINEAL, .009, ZL - .012).kasten('holzbrett', .03, .6, .005, LINEAL, .3, ZL); bild(s, 'massstab', .0275, .6, LINEAL, .3, ZL + .0028);
}
MODELLE.kraefteversuch = { baue: grundgestell, schatten: [.25] };

export class Kraefteplatz extends Messplatz {
  titel = 'Kräfte und Hebel';
  wissen = '<li><b>Hebel</b> · Suche Gleichgewichte und vergleiche auf beiden Seiten das Produkt aus Kraft und Hebelarm. Von Marke zu Marke sind es 2 cm.</li><li><b>Rollen und Flaschenzug</b> · Lies die Kraft am Kraftmesser ab. Miss am Maßstab, wie weit die Last steigt, und vergleiche mit dem Seilweg. Eine lose Rolle und der untere Block wiegen je 20 g.</li><li><b>Schraubenfeder</b> · Trage die Verlängerung über der Gewichtskraft auf. Mit „Auslenken“ schwingt die Feder, die Stoppuhr misst mehrere Perioden.</li><li><b>Geneigte Ebene</b> · Das Brett ist 50 cm lang, der Wagen wiegt leer 50 g. Vergleiche F<sub>H</sub> : F<sub>G</sub> mit h : l.</li><li><b>Reibung</b> · Beobachte die Anzeige kurz vor dem Losrutschen und danach. Der Klotz wiegt leer 100 g.</li><li><b>Kräfte an einem Punkt</b> · Zeichne die Kräfte maßstäblich als Pfeile. Die Diagonale des Parallelogramms ist so lang wie der Pfeil der Gewichtskraft.</li><li><b>Fadenpendel</b> · Die Länge zählt bis zur Mitte der Kugel. Trage T² über der Länge auf.</li><li><b>Auftrieb</b> · Beide Zylinder sind 6 cm hoch und haben 50 cm³ Volumen. Das Gefäß ist bis zum Überlauf gefüllt.</li><li>Seil und Lager sind idealisiert. Der Kraftmesser ist in jeder Lage auf null gestellt.</li>';
  constructor(app) {
    super(); const nr = n => t => t.n.endsWith('· Nr. ' + n), braucht = [['m_hebel', 1], ['m_hebelskala', 1], ['m_stielgross', 1], ['m_losgross', 1], ['m_doppelrolle', 1], ['m_doppelrolle', 2], ['m_feder3', 1], ['m_feder20', 1], ['m_kraft1', 1], ['m_kraft2', 1], ['m_kraft5', 1], ['m_muffe', 1], ['m_muffe', 2], ['m_reibklotz', 1], ['m_schuelerwagen', 1]];
    const teile = t => t.modell === 'm_fuss' || /^m_(hebel|hebelskala|stiel|los|doppelrolle|feder|kraft|muffe|reibklotz|schuelerwagen)/.test(t.modell || '') || t.modell === 'mechanikkasten' && t.inhalt?.some(q => braucht.some(([m]) => m === q.modell));
    this.richteEin(app, { name: 'Versuchsplatz Kräfte und Hebel', kurz: 'Kräfteversuch', modell: 'kraefteversuch', mass: [.62, .64, .5], stamm: ['A314', 2.86, 4.25], leiste: [0, 0, 0], teile, einzeln: t => t.kiste && braucht.some(([m, n]) => t.modell === m && nr(n)(t)) });
    this.beginne(); const nur = (...a) => ({ wenn: () => a.includes(this.art) }), messer = nur(EINS, FEST, LOSE, ZUG, EBENE, REIB, PUNKT, AUFTRIEB), seil = (name, art, bis) => ({ ...this.regler(name, 's' + art, 0, bis, 1, 'cm'), ...nur(art) });
    this.felder = [
      this.wahl('Versuch', 'art', ART, i => this.wechsle(i)),
      { ...this.regler('Links · Masse', 'mL', 10, 200, 10, 'g'), ...nur(ZWEI) }, { ...this.regler('Links · Marke', 'aL', 1, 10, 1, ''), ...nur(ZWEI) }, { ...this.regler('Rechts · Masse', 'mR', 10, 200, 10, 'g'), ...nur(ZWEI) }, { ...this.regler('Rechts · Marke', 'aR', 1, 10, 1, ''), ...nur(ZWEI) },
      { ...this.regler('Masse der Last', 'mE', 10, 200, 10, 'g'), ...nur(EINS) }, { ...this.regler('Last an Marke', 'aE', 1, 10, 1, ''), ...nur(EINS) }, { ...this.regler('Kraftmesser an Marke', 'aK', 1, 10, 1, ''), ...nur(EINS) },
      { ...this.regler('Masse der Last', 'mS', 50, 500, 10, 'g'), ...nur(FEST, LOSE, ZUG) }, seil('Seil ziehen um', FEST, 10), seil('Seil ziehen um', LOSE, 12), seil('Seil ziehen um', ZUG, 24),
      { ...this.wahl('Feder', 'fd', ['3 N/m', '20 N/m'], i => { this.fd = i; this.q = 0; this.qv = 0; }), ...nur(FEDERN) }, { ...this.regler('Masse mit Teller', 'm3', 10, 50, 10, 'g'), wenn: () => this.art === FEDERN && !this.fd }, { ...this.regler('Masse mit Teller', 'm20', 20, 200, 20, 'g'), wenn: () => this.art === FEDERN && !!this.fd },
      { ...this.regler('Höhe h', 'h', 5, 35, 5, 'cm'), ...nur(EBENE) }, { ...this.regler('Zusatzmasse', 'mW', 0, 150, 50, 'g'), ...nur(EBENE) },
      { ...this.wahl('Unterseite', 'glatt', REIBUNG.map(r => r[0]), i => { this.glatt = i; this.zurueck(); }), ...nur(REIB) }, { ...this.regler('Zusatzmasse', 'mK', 0, 300, 50, 'g', 0, v => { this.mK = v; this.zurueck(); }), ...nur(REIB) },
      { ...this.regler('Masse der Last', 'mP', 50, 500, 50, 'g'), ...nur(PUNKT) }, { ...this.regler('Winkel links', 'wl', 0, 55, 5, '°'), ...nur(PUNKT) }, { ...this.regler('Winkel rechts', 'wr', 5, 55, 5, '°'), ...nur(PUNKT) },
      { ...this.wahl('Kugel', 'ku', KUGEL.map(k => k[0] + ' ' + k[1] + ' g'), i => { this.ku = i; this.p.w = this.p.v = 0; }), ...nur(PENDEL) }, { ...this.regler('Fadenlänge bis zur Kugelmitte', 'lp', 10, 50, 5, 'cm'), ...nur(PENDEL) }, { ...this.regler('Auslenkung', 'wp', 5, 45, 5, '°'), ...nur(PENDEL) },
      { ...this.wahl('Körper, 50 cm³', 'ko', KOERPER.map(k => k[0] + ' ' + k[1] + ' g'), i => { this.ko = i; }), ...nur(AUFTRIEB) }, { ...this.regler('Eintauchtiefe', 'te', 0, 8, 1, 'cm', 0, v => { if (v > this.te && v / 100 > this.tief) this.fliesst = .7; this.te = v; this.tief = max(this.tief, min(KH, v / 100)); }), ...nur(AUFTRIEB) },
      { ...this.wahl('Kraftmesser', 'km', MESSER.map(n => n + ' N')), ...messer },
      { ...tasten(knopf('Auftauchen, Wasser zurückgießen', () => { this.te = this.tief = 0; Ton.riegel(); }, false, () => !this.tief)), ...nur(AUFTRIEB) },
      { ...tasten(knopf('Langsam ziehen', () => { this.zurueck(); this.zieht = true; }, true, () => this.zieht), knopf('Zurückschieben', () => this.zurueck())), ...nur(REIB) },
      { ...tasten(knopf('Auslenken und loslassen', () => { this.q = -.02; this.qv = 0; this.sanft = false; this.p.w = -this.wp * GRAD; this.p.v = 0; Ton.riegel(); }, true), knopf(() => this.uhr === null ? 'Stoppuhr starten' : this.uhrAn ? 'Stoppuhr anhalten' : 'Stoppuhr zurücksetzen', () => { if (this.uhr === null) { this.uhr = 0; this.uhrAn = true; } else if (this.uhrAn) this.uhrAn = false; else this.uhr = null; })), ...nur(FEDERN, PENDEL) },
      { ...tasten(knopf(() => this.senkrecht ? 'Zweiten Kraftmesser abnehmen' : 'Normalkraft mit 2 N messen', () => { this.senkrecht = !this.senkrecht; })), ...nur(EBENE) },
      { art: 'bild', name: 'Vergrößerter Blick auf Kraftmesser und Maßstab', b: 340, h: 104, zeichne: (g, b, h) => this.lupe(g, b, h), wenn: () => ![ZWEI, PUNKT].includes(this.art) },
      { art: 'bild', name: 'Vergrößerter Blick auf die drei Kraftmesser', b: 340, h: 156, zeichne: (g, b, h) => this.lupe(g, b, h), ...nur(PUNKT) },
      tasten(knopf('Messwert eintragen', () => this.eintragen(), false, () => !this.ruhig), knopf('Tabelle leeren', () => { this.liste[this.art] = []; }, false, () => !this.liste[this.art].length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 132, zeichne: (g, b, h) => this.tabelle(g, b, h), wenn: () => this.liste[this.art].length > 0 },
      { art: 'bild', name: 'Kräfteparallelogramm aus der letzten Messung', b: 340, h: 250, zeichne: (g, b, h) => this.kraefteplan(g, b, h), wenn: () => this.art === PUNKT && !!this.plan },
    ];
  }
  verbinde() {} zieheKabel() { return false; }                     // braucht keinen Strom
  beginne() { Object.assign(this, { art: ZWEI, mL: 100, aL: 4, mR: 50, aR: 6, mE: 100, aE: 4, aK: 8, mS: 200, fd: 0, m3: 10, m20: 20, h: 20, mW: 50, mK: 0, glatt: 0, km: 1, senkrecht: false, zieht: false, uhr: null, uhrAn: false, q: 0, qv: 0, mP: 200, wl: 20, wr: 45, plan: null, ku: 2, lp: 40, wp: 10, p: { w: 0, v: 0 }, ko: 0, te: 0, tief: 0, fliesst: 0, w: { w: 0, v: 0 }, xk: 0, xh: 0, liste: ART.map(() => []) }); for (const i of [FEST, LOSE, ZUG]) this['s' + i] = 0; }
  wechsle(i) { this.art = i; this.w.w = i === ZWEI ? this.w.w : 0; this.w.v = 0; this.uhr = null; this.uhrAn = false; this.q = this.qv = this.p.w = this.p.v = this.te = this.tief = 0; this.zurueck(); this.km = { [PUNKT]: 2, [AUFTRIEB]: 1, [EINS]: 1, [FEST]: 2, [LOSE]: 2, [ZUG]: 1, [EBENE]: 0, [REIB]: 1 }[i] ?? this.km; if (this.app.geraeteplatz.geraet === this) this.app.geraeteplatz.passe(true); this.app.unruhe(1500); }
  zurueck() { this.zieht = false; this.xk = this.xh = 0; }
  get N() { return MESSER[this.km]; }
  get kraft() { const m = this; switch (m.art) { case EINS: return kraft.einseitig(m.mE / 1000, m.aE, m.aK); case FEST: return kraft.fest(m.mS / 1000); case LOSE: return kraft.lose(m.mS / 1000); case ZUG: return kraft.zug(m.mS / 1000); case EBENE: return kraft.hang(WAGEN + m.mW / 1000, m.h / 100); case PUNKT: return max(...m.drei); case AUFTRIEB: return KOERPER[m.ko][1] / 1000 * g0 - kraft.auftrieb(m.te / 100); case REIB: return max(0, (m.xh - m.xk) * m.N / KM.weg); } return 0; }
  get drei() { return [...kraft.punkt(this.mP / 1000, this.wl * GRAD, this.wr * GRAD), this.mP / 1000 * g0]; } // links, rechts, Gewichtskraft
  get zuviel() { return this.art !== REIB && this.kraft > this.N * 1.02; }
  get masse() { return (this.fd ? this.m20 : this.m3) / 1000; }
  get D() { return this.fd ? 20 : 3; }
  get hebung() { return this.art === FEST ? this['s' + FEST] / 100 : this.art === LOSE ? this['s' + LOSE] / 200 : this['s' + ZUG] / 400; }
  get marke() { // Höhe des Reiters am Maßstab in m
    if (this.art === FEDERN) return ARM - .002 - FEDER[this.D].l - kraft.feder(this.D, this.masse) - this.q; return [FEST, LOSE, ZUG].includes(this.art) ? .0225 + this.hebung : null; }
  get ruhig() { return this.art === ZWEI ? abs(this.w.w) < .02 && abs(this.w.v) < .02 : this.art === FEDERN ? abs(this.q) < .0006 && abs(this.qv) < .006 : this.art === REIB ? this.kraft > .001 : this.art === PENDEL ? !!this.uhr && !this.uhrAn : !this.zuviel; }
  tipp() {
    if (this.zuviel) return this.art === PUNKT ? 'Ein Kraftmesser ist am Anschlag. Flache Seile brauchen erstaunlich viel Kraft.' : 'Der Kraftmesser ist am Anschlag. Wähle einen größeren Messbereich oder eine kleinere Last.';
    return [() => this.ruhig ? 'Der Hebel ist im Gleichgewicht. Trage den Messwert ein und suche eine andere Kombination.' : abs(this.w.w) > .02 ? 'Der Hebel kippt. Ändere Masse oder Marke auf einer Seite, bis der Zeiger auf null steht.' : 'Der Hebel pendelt sich ein.',
      () => 'Der Kraftmesser hält den Hebel waagrecht. Verschiebe ihn näher zur Drehachse. Was ändert sich?', () => 'Ziehe das Seil und lies Kraft und Höhe der Last ab. Was bewirkt die feste Rolle?', () => 'Die Last hängt an zwei Seilstücken. Vergleiche den Seilweg mit der Höhe am Maßstab.', () => 'Zähle die tragenden Seilstücke. Vergleiche dann Kraft und Seilweg mit Last und Hubhöhe.',
      () => 'Notiere zuerst den Stand des Reiters mit dem Teller allein. Hänge dann weitere Gewichte an.', () => 'Hebe das Brett an und lies die Hangabtriebskraft ab. Vergleiche das Verhältnis von F zur Gewichtskraft mit h : l.', () => this.zieht ? 'Beobachte, wann der Klotz losrutscht.' : 'Ziehe langsam am Kraftmesser. Welche Kraft ist kurz vor dem Losrutschen nötig, welche beim Gleiten?',
      () => 'Lies alle drei Kraftmesser ab. Trage ein, dann wird daraus das Kräfteparallelogramm.', () => this.uhrAn ? 'Zähle volle Schwingungen: hin und zurück ist eine.' : this.uhr ? 'Teile die Zeit durch die Zahl der Schwingungen und trage ein.' : 'Lenke aus und stoppe zehn volle Schwingungen.', () => this.te >= 6 ? 'Der Zylinder ist ganz untergetaucht. Ändert sich noch etwas, wenn du tiefer eintauchst?' : 'Tauche den Zylinder schrittweise ein. Vergleiche die Kraft mit dem übergelaufenen Wasser: 1 ml wiegt 1 g.'][this.art]();
  }
  blick() { const [x, y, b, h] = this.art === EBENE ? [-.13, .22, .74, .56] : this.art === REIB ? [.01, .02, .62, .34] : this.art === PUNKT ? [0, .45, .76, .94] : this.art === PENDEL ? [.05, .33, .72, .68] : this.art === AUFTRIEB ? [.05, .32, .5, .68] : this.art <= EINS ? [.0, .36, .62, .58] : [-.04, .33, .56, .64]; return { mitte: this.welt(x, y, Z), w: this.t.ort.g, a: 0, b: this.art === REIB ? .72 : this.art === EBENE ? .24 : .12, breite: b, hoch: h, von: .3, bis: 2.3 }; }

  // ------------------------------------------------------------ Teile
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), gr = (f, x = 0, y = 0, z = 0, ziel = g) => W.gruppe(f, x, y, z, ziel), leer = (x = 0, y = 0, z = 0, ziel = g) => { const n = new THREE.Group(); n.position.set(x, y, z); ziel.add(n); return n; };
    const teller = () => { const G = leer(), t = gr(s => gewichtsteller(s), 0, 0, 0, G), gross = reihe(9).map(i => gr(s => scheibe(s, 50, 0, i * 1.9), 0, 0, 0, G)), klein = reihe(4).map(i => gr(s => scheibe(s, 10, 0, 1 + i * 2.1), 0, 0, 0, G)); return { G, t, stelle(m) { let y = -TELLERTIEF + .0017; const a = floor((m - 10) / 50 + 1e-6), b = round((m - 10 - a * 50) / 10); gross.forEach((n, i) => { n.visible = i < a; if (i < a) { n.position.y = y; y += .0076; } }); klein.forEach((n, i) => { n.visible = i < b; if (i < b) { n.position.y = y; y += .0034; } }); } }; };
    const messer = () => { const G = leer(), art = {}; for (const N of MESSER) { const H = leer(0, 0, 0, G), kolben = gr(s => kraftmesser(s, N, 0, 'kolben'), 0, 0, 0, H); gr(s => kraftmesser(s, N, 0, 'huelse'), 0, 0, 0, H); const f = gr(s => lage(s, [0, .028, 0], [0, 0, 0], q => kmfeder(q, N, 0)), 0, -.028, 0, H); art[N] = { H, kolben, f }; } return { G, stelle(N, F, haken, dx, dy) { const x = klemm(F / N, 0, 1.04), L = -hakenBei(N, F); for (const n of MESSER) art[n].H.visible = n === N; art[N].kolben.position.y = -KM.weg * x; art[N].f.scale.y = 1 + KM.weg * x / .017; G.position.set(haken[0] + dx * L, haken[1] + dy * L, Z); G.rotation.z = atan2(-dx, dy); return [haken[0] + dx * L, haken[1] + dy * L]; } }; };
    const faeden = reihe(8).map(() => gr(s => s.zyl('schnurweiss', .0007, 1, 0, 0, 0, { n: 6 }))); let nf = 0; this.fadenNull = () => { nf = 0; }; this.fadenRest = () => faeden.forEach((f, i) => { f.visible = i < nf; });
    this.faden = (x0, y0, x1, y1, z = Z) => { const f = faeden[nf++]; f.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); f.scale.y = max(1e-4, hypot(x1 - x0, y1 - y0)); f.rotation.z = atan2(x0 - x1, y1 - y0); };
    const T = this.T = {}; T.links = teller(); T.rechts = teller(); T.messer = messer(); T.zweiter = messer(); T.dritter = messer();
    // Querstange oben und Halterung für die Drehachse
    T.arm = gr(s => { doppelmuffe(s, 0, ARM, ZR); s.zyl('chrom', .005, .46, .02, ARM, ZR + .036, { ...quer, n: 22 }); s.zyl('chrom', .003, .086, 0, ARM, -.024, { ...tief, n: 14 }); });
    T.achse = gr(s => { doppelmuffe(s, 0, DREH, ZR); s.zyl('chrom', .005, .1, 0, DREH, -.045, { ...tief, n: 22 }).zyl('chrom', .0032, .03, 0, DREH, .012, { ...tief, n: 18 }).kasten('muffengrau', .012, .018, .02, 0, DREH - .125, ZR + .012); lage(s, [0, DREH - .125, -.004], [0, 0, 0], zeigerskala); s.kasten('muffengrau', .006, .006, .084, 0, DREH - .125, -.046); });
    T.hebel = leer(0, DREH, Z); gr(s => { hebel(s); zeiger(s); }, 0, 0, 0, T.hebel);
    // Rollen: Räder drehen sich, Bügel und Seilbögen nicht
    const bogen = (s, R, y, oben) => s.dazu('schnurweiss', new THREE.TorusGeometry(R + .0004, .0007, 6, 40, PI), 0, y, 0, oben ? 0 : PI, 0, 0);
    T.fest = leer(0, .5, Z); T.festRad = gr(s => scheibenrad(s, RG), 0, 0, 0, T.fest); gr(s => { bogen(s, RG, 0, true); s.zyl('chrom', .003, .03, 0, 0, -.008, { ...tief, n: 16 }).zyl('chrom', .005, .1, 0, 0, -.07, { ...tief, n: 20 }); doppelmuffe(s, 0, 0, ZR - Z); }, 0, 0, 0, T.fest);
    T.lose = leer(0, 0, Z); T.loseRad = gr(s => scheibenrad(s, RG), 0, 0, 0, T.lose); gr(s => { rollenhalter(s, RG); bogen(s, RG, 0, false); }, 0, 0, 0, T.lose);
    T.oben = leer(0, .545, Z); T.obenGross = gr(s => scheibenrad(s, RG), 0, 0, 0, T.oben); T.obenKlein = gr(s => scheibenrad(s, RK), 0, -DOPPEL.ab, 0, T.oben); gr(s => { doppelhalter(s); bogen(s, RG, 0, true); bogen(s, RK, -DOPPEL.ab, true); }, 0, 0, 0, T.oben);
    T.unten = leer(0, 0, Z); T.untenGross = gr(s => scheibenrad(s, RG), 0, 0, 0, T.unten); T.untenKlein = gr(s => scheibenrad(s, RK), 0, DOPPEL.ab, 0, T.unten); gr(s => { lage(s, [0, 0, 0], [0, 0, PI], doppelhalter); bogen(s, RG, 0, false); bogen(s, RK, DOPPEL.ab, false); }, 0, 0, 0, T.unten);
    T.fussgewicht = gr(s => { s.zyl('kunstschwarz', .034, .016, 0, .008, 0, { n: 40 }).zyl('metall', .0022, .012, 0, .021, 0, { n: 12 }); ring(s, 'metall', .004, .001, 0, .029, 0); });
    T.reiter = gr(s => { s.kasten('rot', .034, .007, .009, 0, .0035, .001).kasten('rot', .03, .0009, .0012, .03, .0004, .004); }, LINEAL, 0, ZL);
    // Feder: gestreckt durch Skalieren, Ösen bleiben klein genug
    T.federn = [3, 20].map(D => gr(s => feder(s, D), .06, ARM - .006, Z)); T.federhaken = gr(s => { ring(s, 'metall', .006, .0012, .06, ARM, Z, 0, PI / 2); s.kasten('muffengrau', .014, .014, .016, .06, ARM, ZR + .036).zyl('metall', .002, .076, .06, ARM, -.026, { ...tief, n: 12 }); }); T.strich = gr(s => s.kasten('rot', .262, .0009, .0009, -.131, 0, 0), .054, 0, -.014);
    // Geneigte Ebene: Brett mit Drehpunkt am unteren Ende
    T.brett = leer(0, 0, Z + .02); gr(s => { s.kasten('holzbrett', BRETT, .012, .09, BRETT / 2, .006, 0); for (const v of [-1, 1]) s.kasten('alu', BRETT, .008, .003, BRETT / 2, .014, v * .043); s.kasten('kunstschwarz', .012, .03, .09, BRETT - .006, .025, 0); ring(s, 'metall', .004, .001, BRETT - .014, .034, 0); }, 0, 0, 0, T.brett);
    T.wagen = leer(.19, .012, 0, T.brett); gr(s => MODELLE.m_schuelerwagen.baue(s, 0, {}), 0, 0, 0, T.wagen); T.wagenlast = reihe(3).map(i => gr(s => scheibe(s, 50, 0, i * 2), 0, .033 + i * .0076, 0, T.wagen)); T.stuetze = gr(s => { doppelmuffe(s, 0, 0, ZR); s.zyl('chrom', .005, .18, 0, 0, .01, { ...tief, n: 20 }); });
    // Reibungsklotz auf dem Tisch
    T.klotz = leer(-.18, 0, Z + .09); T.unterseite = REIBUNG.map((_, i) => gr(s => lage(s, i ? [0, 0, 0] : [0, .042, 0], [i ? 0 : PI, 0, 0], q => { q.kasten('holzhell', .08, .036, .042, 0, .021, 0).kasten('gummischwarz', .08, .003, .042, 0, .0015, 0); }), 0, 0, 0, T.klotz)); gr(s => { ring(s, 'metall', .0045, .001, .045, .02, 0, PI / 2); for (const x of [-.02, .02]) s.zyl('metall', .0022, .05, x, .062, 0, { n: 12 }); }, 0, 0, 0, T.klotz); T.klotzlast = reihe(6).map(i => gr(s => scheibe(s, 50, 0, i * 2), i % 2 ? .02 : -.02, .0425 + floor(i / 2) * .0076, 0, T.klotz));
    // Kräfte an einem Punkt: zwei Stangen, Winkelfeld hinter dem Knoten, verschiebbare Muffen
    T.punkt = gr(s => { for (const v of [-1, 1]) s.zyl('kunstschwarz', .038, .018, v * SEITE, .009, ZR, { n: 40, r2: .034 }).zyl('chrom', .005, .87, v * SEITE, .45, ZR, { n: 24 }); s.kasten('weiss', .18, .18, .003, 0, KNOTEN, FELD).kasten('muffengrau', .016, .02, .056, 0, KNOTEN, ZR + .024); bild(s, 'winkelfeld', .178, .178, 0, KNOTEN, FELD + .0017); s.dazu('rot', new THREE.TorusGeometry(.0042, .0012, 8, 24), 0, KNOTEN, Z); });
    T.haken = [-1, 1].map(v => gr(s => { doppelmuffe(s, 0, 0, 0); s.zyl('chrom', .003, .114, 0, 0, .057, { ...tief, n: 16 }); }, v * SEITE, 0, ZR));
    // Fadenpendel
    T.pendel = leer(.05, ARM - .004, Z + .012); T.schnur = gr(s => s.zyl('schnurweiss', .0006, 1, 0, -.5, 0, { n: 6 }), 0, 0, 0, T.pendel); T.kugeln = ['holzhell', 'alublank', 'chrom'].map(m => gr(s => { s.dazu(m, new THREE.SphereGeometry(KR, 32, 22), 0, 0, 0); ring(s, 'metall', .0025, .0007, 0, KR + .002, 0); }, 0, 0, 0, T.pendel)); T.klemme = gr(s => s.kasten('muffengrau', .014, .014, .092, .05, ARM + .002, -.018).kasten('kunstschwarz', .012, .01, .012, .05, ARM - .001, Z + .012));
    // Auftrieb: Zylinder am Kraftmesser, Überlaufgefäß auf dem Hubtisch, Messzylinder daneben
    T.koerper = KOERPER.map((k, i) => gr(s => { s.zyl(i ? 'alublank' : 'kmblau', Math.sqrt(KA / PI), KH, 0, KH / 2, 0, { n: 44 }); ring(s, 'metall', .003, .0008, 0, KH + .003, 0); }, .06, 0, Z)); T.gefaess = leer(.06, 0, Z);
    gr(s => { s.zyl('glas', GLAS, .118, 0, .061, 0, { n: 48, offen: true }).zyl('glas', GLAS, .004, 0, .002, 0, { n: 48 }); for (const y of [.003, .12]) s.dazu('glasrand', new THREE.TorusGeometry(GLAS, .0011, 8, 48), 0, y, 0, PI / 2, 0, 0); s.rohr('glasrand', [[GLAS - .001, VOLL, 0], [GLAS + .02, VOLL + .002, 0], [GLAS + .042, VOLL - .006, 0], [GLAS + .047, VOLL - .018, 0]], .0035, 10); }, 0, 0, 0, T.gefaess); T.wasser = gr(s => s.zyl('versuchswasser', GLAS - .001, 1, 0, .5, 0, { n: 44 }), 0, .004, 0, T.gefaess);
    T.platte = gr(s => s.kasten('alu', .1, .006, .1, 0, -.003, 0), .06, 0, Z); gr(s => s.kasten('alu', .11, .008, .1, .06, .004, Z), 0, 0, 0, T.auftriebfest = leer()); T.schere = reihe(4).map(i => gr(s => s.kasten('kmblau', .16, .006, .003, 0, 0, 0), .06, 0, Z + (i > 1 ? .042 : -.042) + (i % 2 ? .0018 : -.0018)));
    gr(s => { s.zyl('glas', .028, .006, 0, .003, 0, { n: 6 }).zyl('glas', .0134, .13, 0, .071, 0, { n: 36, offen: true }); s.dazu('glasrand', new THREE.TorusGeometry(.0134, .0009, 8, 36), 0, .136, 0, PI / 2, 0, 0); for (let i = 1; i <= 10; i++) s.kasten('kunstschwarz', i % 2 ? .006 : .011, .0006, .0004, 0, .008 + i * .01, .0135); }, .154, 0, Z, T.auftriebfest); T.menge = gr(s => s.zyl('versuchswasser', .0126, 1, 0, .5, 0, { n: 32 }), .154, .008, Z); T.strahl = gr(s => s.zyl('versuchswasser', .0016, 1, 0, .5, 0, { n: 10 }), .1405, 0, Z);
    const mehr = (key, stufe, bis) => () => { this[key] = this[key] + stufe > bis ? stufe : this[key] + stufe; };
    this.griff(g, [.16, .2, .06], [-.13, DREH - .06, Z], () => this.art === ZWEI ? 'links 10 g mehr auflegen · jetzt ' + this.mL + ' g' : '', () => this.art === ZWEI && mehr('mL', 10, 200)()); this.griff(g, [.16, .2, .06], [.13, DREH - .06, Z], () => this.art === ZWEI ? 'rechts 10 g mehr auflegen · jetzt ' + this.mR + ' g' : '', () => this.art === ZWEI && mehr('mR', 10, 200)());
    this.zeige();
  }
  zeige() {
    const T = this.T, a = this.art, N = this.N, F = this.kraft, d = min(F, N * 1.04), an = (n, ja) => { n.visible = ja; }; if (!T) return; this.fadenNull();
    an(T.arm, [EINS, LOSE, ZUG, FEDERN, PENDEL, AUFTRIEB].includes(a)); an(T.achse, a <= EINS); an(T.hebel, a <= EINS); an(T.fest, a === FEST); an(T.lose, a === LOSE); an(T.oben, a === ZUG); an(T.unten, a === ZUG); an(T.fussgewicht, a === FEST || a === ZUG); an(T.brett, a === EBENE); an(T.stuetze, a === EBENE); an(T.klotz, a === REIB); an(T.messer.G, ![ZWEI, FEDERN, PENDEL].includes(a)); an(T.zweiter.G, a === EBENE && this.senkrecht || a === PUNKT); an(T.dritter.G, a === PUNKT); an(T.links.G, ![EBENE, REIB, PENDEL, AUFTRIEB].includes(a)); an(T.punkt, a === PUNKT); T.haken.forEach(n => an(n, a === PUNKT)); an(T.pendel, a === PENDEL); an(T.klemme, a === PENDEL); T.koerper.forEach((n, i) => an(n, a === AUFTRIEB && i === this.ko)); for (const n of [T.gefaess, T.platte, T.auftriebfest, ...T.schere]) an(n, a === AUFTRIEB); an(T.menge, a === AUFTRIEB && this.tief > 0); an(T.strahl, a === AUFTRIEB && this.fliesst > 0); an(T.rechts.G, a === ZWEI); an(T.federhaken, a === FEDERN); an(T.strich, a === FEDERN); T.federn.forEach((f, i) => an(f, a === FEDERN && i === this.fd)); an(T.reiter, this.marke !== null); if (this.marke !== null) T.reiter.position.y = this.marke;
    const haenge = (t, x, y, m) => { t.G.position.set(x, y, Z); t.stelle(m); }, am = (n, w) => [n * HEBEL.marke * cos(w) + .004 * sin(w), DREH + n * HEBEL.marke * sin(w) - .004 * cos(w)];
    if (a === ZWEI) { const w = this.w.w; T.hebel.rotation.z = w; haenge(T.links, ...am(-this.aL, w), this.mL); haenge(T.rechts, ...am(this.aR, w), this.mR); }
    if (a === EINS) { const w = this.zuviel ? -.16 : 0; T.hebel.rotation.z = w; haenge(T.links, ...am(this.aE, w), this.mE); const h = am(this.aK, w), o = T.messer.stelle(N, d, h, 0, 1); if (o[1] < ARM) this.faden(o[0], o[1], o[0], ARM); }
    if (a === FEST) { const s = this['s' + FEST] / 100, y = .5, last = .121 + s; T.festRad.rotation.z = -s / RG; haenge(T.links, -RG, last, this.mS); this.faden(-RG, last, -RG, y); const h = [RG, .4 - s], o = T.messer.stelle(N, d, h, 0, -1); this.faden(RG, y, ...h); T.fussgewicht.position.set(RG, 0, Z); this.faden(...o, RG, .032); }
    if (a === LOSE) { const s = this['s' + LOSE] / 100, p = .177 + s / 2; T.lose.position.y = p; T.loseRad.rotation.z = s / 2 / RG; haenge(T.links, 0, p - RG - .013 - .009, this.mS); this.faden(-RG, p, -RG, ARM); const h = [RG, .215 + s], o = T.messer.stelle(N, d, h, 0, 1); this.faden(RG, p, ...h); if (o[1] < ARM) this.faden(...o, o[0], ARM); }
    if (a === ZUG) {
      const s = this['s' + ZUG] / 100, p = .177 + s / 4, o = T.oben.position.y, w = .26, d2 = [-sin(w), -cos(w)], ab = [-RG * cos(w), o + RG * sin(w)]; T.unten.position.y = p; T.untenKlein.rotation.z = -s / 4 / RK; T.obenKlein.rotation.z = s / 2 / RK; T.untenGross.rotation.z = -s * 3 / 4 / RG; T.obenGross.rotation.z = s / RG; haenge(T.links, 0, p - RG - .013 - .009, this.mS);
      this.faden(0, o - DOPPEL.ab - RK - .02, -RK, p + DOPPEL.ab); this.faden(RK, p + DOPPEL.ab, RK, o - DOPPEL.ab); this.faden(-RK, o - DOPPEL.ab, -RG, p); this.faden(RG, p, RG, o); const l = .05 + s, h = [ab[0] + d2[0] * l, ab[1] + d2[1] * l], r = T.messer.stelle(N, d, h, ...d2); this.faden(...ab, ...h); const k = max(0, (r[1] - .032) / cos(w)), f = [r[0] + d2[0] * k, .032]; this.faden(...r, ...f); T.fussgewicht.position.set(f[0], 0, Z);
    }
    if (a === FEDERN) { const f = T.federn[this.fd], l = FEDER[this.D].l, dehn = kraft.feder(this.D, this.masse) + this.q; f.scale.y = (l + dehn) / l; haenge(T.links, .06, ARM - .006 - l - dehn + .004, this.masse * 1000); T.strich.position.y = ARM - .006 - l - dehn + .004; T.reiter.position.y = this.marke; }
    if (a === EBENE) { const w = asin(this.h / 100 / BRETT), x0 = .016 - BRETT * cos(w), auf = (u, v) => [x0 + u * cos(w) - v * sin(w), .002 + u * sin(w) + v * cos(w)]; T.brett.position.set(x0, .002, Z + .02); T.brett.rotation.z = w; T.stuetze.position.y = .002 + this.h / 100 - .006 + .001; T.wagenlast.forEach((n, i) => { n.visible = i < this.mW / 50; }); const vor = this.zuviel ? -.03 : 0; T.wagen.position.x = .17 + vor; const h = auf(.238 + vor, .034), o = T.messer.stelle(N, d, h, cos(w), sin(w)); T.messer.G.position.z = Z + .02; const e = auf(BRETT - .014, .034); if (hypot(e[0] - o[0], e[1] - o[1]) > .004) this.faden(...o, ...e, Z + .02); if (this.senkrecht) { T.zweiter.stelle(2, kraft.normal(WAGEN + this.mW / 1000, this.h / 100), auf(.17 + vor, .078), -sin(w), cos(w)); T.zweiter.G.position.z = Z + .02; } }
    if (a === REIB) { T.klotz.position.x = -.18 + this.xk; T.unterseite.forEach((n, i) => { n.visible = i === this.glatt; }); T.klotzlast.forEach((n, i) => { n.visible = i < this.mK / 50; }); T.messer.stelle(N, d, [-.18 + this.xk + .0495, .021], 1, 0); T.messer.G.position.z = Z + .09; }
    if (a === PUNKT) {
      const [F1, F2, G] = this.drei; for (const [t, F, v, w] of [[T.messer, F1, -1, this.wl * GRAD], [T.zweiter, F2, 1, this.wr * GRAD]]) { const dx = v * cos(w), dy = sin(w), h = [dx * .012, KNOTEN + dy * .012], o = t.stelle(N, min(F, N * 1.04), h, dx, dy), e = [v * SEITE, KNOTEN + SEITE * Math.tan(w)]; this.faden(0, KNOTEN, ...h); if (v * (e[0] - o[0]) > .003) this.faden(...o, ...e); T.haken[(v + 1) / 2].position.y = e[1]; }
      const L = -hakenBei(N, min(G, N * 1.04)), y = KNOTEN - .012 - L; T.dritter.stelle(N, min(G, N * 1.04), [0, y], 0, 1); this.faden(0, KNOTEN, 0, KNOTEN - .012); haenge(T.links, 0, y - .002, this.mP);
    }
    if (a === PENDEL) { const l = this.lp / 100; T.pendel.rotation.z = this.p.w; T.schnur.scale.y = l - KR; T.kugeln.forEach((n, i) => { n.visible = i === this.ku; n.position.y = -l; }); }
    if (a === AUFTRIEB) {
      const o = [.06, ARM], L = -hakenBei(N, d), y = ARM - .006 - L, u = y - .15 - KH, te = this.te / 100, voll = VOLL - (this.tief - min(te, KH)) * KA / (PI * GLAS ** 2); T.messer.stelle(N, d, [.06, y], 0, 1); this.faden(...o, .06, ARM - .006); this.faden(.06, y, .06, u + KH); T.koerper.forEach(n => { n.position.y = u; });
      const tisch = u + te - voll - .004; T.gefaess.position.y = T.platte.position.y = tisch; T.wasser.scale.y = voll; const H = tisch - .014, w = asin(min(1, H / .16)); T.schere.forEach((n, i) => { n.position.y = .008 + H / 2; n.rotation.z = i % 2 ? w : -w; });
      T.menge.scale.y = max(1e-4, this.tief * KA / .5 * 1000); const s = this.tief * KA / .5 * 1000 + .008; T.strahl.position.y = s; T.strahl.scale.y = max(1e-3, tisch + VOLL - .018 - s);
    }
    this.fadenRest();
  }
  aktualisiere(dt) {
    let bewegt = false; const a = this.art;
    if (a === ZWEI) { hebelschritt(this.w, this.mL / 1000, this.aL, this.mR / 1000, this.aR, dt); bewegt = abs(this.w.v) > .002; }
    if (a === FEDERN) { const m = this.masse + .006, soll = kraft.feder(this.D, this.masse); if (this.alt !== undefined && this.altF === this.fd && abs(this.alt - soll) > 1e-6) { this.q += this.alt - soll; this.sanft = true; } this.alt = soll; this.altF = this.fd; for (let n = Math.ceil(dt / .002), t = dt / n; n-- > 0;) { this.qv += (-this.D / m * this.q - (this.sanft ? 1.6 * Math.sqrt(this.D / m) : .16) * this.qv) * t; this.q += this.qv * t; } if (abs(this.q) < 1e-4 && abs(this.qv) < 1e-3) this.q = this.qv = 0; bewegt = this.q !== 0 || this.uhrAn; if (this.uhrAn) this.uhr += dt; }
    if (a === PENDEL) { pendelschritt(this.p, this.lp / 100, KUGEL[this.ku][2], dt); if (abs(this.p.w) < 4e-4 && abs(this.p.v) < 2e-3) this.p.w = this.p.v = 0; if (this.uhrAn) this.uhr += dt; bewegt = this.p.w !== 0 || this.uhrAn; }
    if (a === AUFTRIEB && this.fliesst > 0) { this.fliesst -= dt; bewegt = true; }
    if (a === REIB && this.zieht) { const Fn = (.1 + this.mK / 1000) * g0, [, haft, gleit] = REIBUNG[this.glatt], c = this.N / KM.weg; this.xh += dt * .028; const F = c * (this.xh - this.xk); if (this.rutscht) this.xk += max(0, F - gleit * Fn) / c * min(1, dt * 14); else if (F > haft * Fn) { this.rutscht = true; } if (F > this.N * 1.04 && !this.rutscht) this.zieht = false; if (this.xk > .13) { this.zieht = false; } bewegt = true; } if (!this.zieht) this.rutscht = false;
    this.zeige(); return bewegt;
  }

  // ------------------------------------------------------------ Bedienfeld: Lupe und Tabelle
  lupe(g, b, h) {
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const zwei = this.art === EBENE && this.senkrecht, skala = (y, N, F, titel) => { const x = f => 34 + 272 * f, farbe = { 1: '#e2554c', 2: '#9ccb3b', 5: '#c05a45', 10: '#2fa35b' }[N]; g.fillStyle = '#fbfbf7'; g.beginPath(); g.roundRect(20, y, 300, 34, 6); g.fill(); g.strokeStyle = '#16181b'; for (let i = 0; i <= 50; i++) { g.lineWidth = i % 5 ? 1 : 1.8; strich(g, x(i / 50), y + 34, x(i / 50), y + (i % 5 ? 26 : 20)); } for (let i = 0; i <= 10; i += N === 1 ? 2 : 1) schrift(g, String(+(N * i / 10).toFixed(1)).replace('.', ','), x(i / 10), y + 11, 11, '#16181b', 700); const p = x(min(1.03, F / N)); g.fillStyle = farbe; g.fillRect(p, y + 2, 5, 30); g.fillStyle = '#16181b'; g.fillRect(p - .6, y + 2, 1.2, 30); schrift(g, titel, 20, y - 8, 11, '#a9c3d4', 500, 'left'); };
    if (this.art === PUNKT) { const w = ['links', 'rechts', 'unten, mit der Last']; this.drei.forEach((F, i) => skala(18 + i * 50, this.N, F, `Kraftmesser ${this.N} N · ${w[i]}`)); return; }
    if (this.art === PENDEL) { schrift(g, 'Stoppuhr', 20, 52, 14, '#a9c3d4', 500, 'left'); schrift(g, this.uhr === null ? '0,00 s' : zahl(this.uhr, 2) + ' s', 320, 52, 38, '#f2f6f8', 700, 'right'); return; }
    if (this.art === AUFTRIEB) { const y = 70, x = v => 34 + 272 * v / 50, v = this.tief * KA * 1e6; g.fillStyle = '#dbe9ee'; g.fillRect(20, y, 300, 30); g.fillStyle = '#7fbcd8'; g.fillRect(20, y, x(v) - 20, 30); g.strokeStyle = '#16181b'; for (let i = 0; i <= 50; i++) { g.lineWidth = i % 5 ? 1 : 1.8; strich(g, x(i), y + 30, x(i), y + (i % 5 ? 23 : 17)); if (i % 10 === 0) schrift(g, i, x(i), y + 9, 11, '#16181b', 700); } schrift(g, 'Messzylinder in ml · übergelaufenes Wasser', 20, y - 8, 11, '#a9c3d4', 500, 'left'); }
    if (this.art !== FEDERN) skala(18, this.N, this.kraft, `Kraftmesser ${this.N} N${this.art === EBENE ? ' · längs zum Brett' : ''}`);
    if (zwei) skala(68, 2, kraft.normal(WAGEN + this.mW / 1000, this.h / 100), 'Kraftmesser 2 N · senkrecht zum Brett');
    if (this.marke !== null) { const y = this.art === FEDERN ? 20 : 70, m = this.marke * 100, x = c => 170 + (c - m) * 26; g.fillStyle = '#f3e3a7'; g.fillRect(20, y, 300, 30); g.save(); g.beginPath(); g.rect(20, y, 300, 30); g.clip(); g.strokeStyle = '#16181b'; for (let i = floor((m - 6) * 10); i < (m + 6) * 10; i++) { if (i < 0) continue; g.lineWidth = i % 10 ? 1 : 1.8; strich(g, x(i / 10), y + 30, x(i / 10), y + (i % 10 ? i % 5 ? 22 : 18 : 14)); if (i % 10 === 0) schrift(g, i / 10, x(i / 10), y + 8, 11, '#16181b', 700); } g.restore(); g.fillStyle = '#e2382c'; g.fillRect(169.4, y - 3, 1.4, 36); schrift(g, 'Maßstab in cm · Reiter an der ' + (this.art === FEDERN ? 'Feder' : 'Last'), 20, y - 8, 11, '#a9c3d4', 500, 'left'); if (this.art === FEDERN) { schrift(g, 'Stoppuhr', 20, 80, 12, '#a9c3d4', 500, 'left'); schrift(g, this.uhr === null ? '0,00 s' : zahl(this.uhr, 2) + ' s', 320, 80, 24, '#f2f6f8', 700, 'right'); } }
  }
  get kopf() { return { [ZWEI]: ['m₁ / g', 'Marke 1', 'm₂ / g', 'Marke 2'], [EINS]: ['m / g', 'Last an', 'Messer an', 'F / N'], [FEDERN]: ['Feder', 'm / g', 'Reiter / cm', 't / s'], [EBENE]: ['m / g', 'h / cm', 'F längs / N', 'F senkr. / N'], [REIB]: ['Seite', 'm / g', 'Zustand', 'F / N'], [PUNKT]: ['links', 'rechts', 'F₁ / N', 'F₂ / N'], [PENDEL]: ['m / g', 'l / cm', 'Winkel', 't / s'], [AUFTRIEB]: ['m / g', 'Tiefe / cm', 'V / ml', 'F / N'] }[this.art] || ['m / g', 'Seil / cm', 'Reiter / cm', 'F / N']; }
  eintragen() {
    const F = zahl(abgelesen(this.kraft, this.N), this.N < 5 ? 2 : 1), r = this.marke === null ? '' : zahl(this.marke * 100, 1), z = { [ZWEI]: () => [this.mL, this.aL, this.mR, this.aR], [EINS]: () => [this.mE, this.aE, this.aK, F], [FEDERN]: () => [this.D + ' N/m', this.masse * 1000, r, this.uhr ? zahl(this.uhr, 2) : '–'], [EBENE]: () => [50 + this.mW, this.h, F, this.senkrecht ? zahl(abgelesen(kraft.normal(WAGEN + this.mW / 1000, this.h / 100), 2), 2) : '–'], [REIB]: () => [REIBUNG[this.glatt][0], 100 + this.mK, this.rutscht || this.xk > .002 ? 'gleitet' : 'haftet', F], [PUNKT]: () => { const f = this.drei.map(F => abgelesen(F, this.N)); this.plan = { f, w: [this.wl, this.wr] }; return [this.wl + '°', this.wr + '°', ...f.slice(0, 2).map(F => zahl(F, this.N < 5 ? 2 : 1))]; }, [PENDEL]: () => [KUGEL[this.ku][1], this.lp, this.wp + '°', zahl(this.uhr, 2)], [AUFTRIEB]: () => [KOERPER[this.ko][1], this.te, round(this.tief * KA * 1e6), F] }[this.art] || (() => [this.mS, this['s' + this.art], r, F]);
    const l = this.liste[this.art]; l.push(z().map(String)); if (l.length > 5) l.shift(); Ton.riegel(); this.app.unruhe(300);
  }
  // Kräfteparallelogramm aus den eingetragenen Ablesewerten
  kraefteplan(g, b, h) {
    if (!this.plan) return; const { f: [F1, F2, G], w } = this.plan, a = w.map(x => x * GRAD), oben = F1 * sin(a[0]) + F2 * sin(a[1]), breit = max(F1 * cos(a[0]), F2 * cos(a[1])), m = min((h - 44) / (oben + G), (b / 2 - 30) / breit), x0 = b / 2, y0 = h - 16 - G * m, N = [1, 2, 5, 10, 20].map(n => n / 10).find(n => n * m > 14) || 5;
    g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, b, h); g.strokeStyle = '#d5e2e6'; g.lineWidth = 1; for (let x = x0 % (N * m); x < b; x += N * m) strich(g, x, 0, x, h); for (let y = y0 % (N * m); y < h; y += N * m) strich(g, 0, y, b, y);
    const p1 = [x0 - F1 * cos(a[0]) * m, y0 - F1 * sin(a[0]) * m], p2 = [x0 + F2 * cos(a[1]) * m, y0 - F2 * sin(a[1]) * m], r = [p1[0] + p2[0] - x0, p1[1] + p2[1] - y0], pfeil = (q, farbe) => { const w = atan2(q[1] - y0, q[0] - x0); g.strokeStyle = g.fillStyle = farbe; g.lineWidth = 3; strich(g, x0, y0, q[0] - 7 * cos(w), q[1] - 7 * sin(w)); g.beginPath(); g.moveTo(...q); for (const v of [-1, 1]) g.lineTo(q[0] - 11 * cos(w + v * .4), q[1] - 11 * sin(w + v * .4)); g.fill(); };
    g.setLineDash([5, 4]); g.strokeStyle = '#8a949b'; g.lineWidth = 1.5; strich(g, ...p1, ...r); strich(g, ...p2, ...r); g.setLineDash([]); pfeil(r, '#3b7f4c'); pfeil([x0, y0 + G * m], '#2b2f33'); pfeil(p1, '#c0392b'); pfeil(p2, '#2b6fc4');
    schrift(g, 'F₁', p1[0] - 4, p1[1] + 16, 14, '#c0392b', 700); schrift(g, 'F₂', p2[0] + 4, p2[1] + 16, 14, '#2b6fc4', 700); schrift(g, 'Summe', r[0] + 9, r[1] + 8, 13, '#3b7f4c', 700, 'left'); schrift(g, 'Gewichtskraft', x0 + 10, h - 22, 13, '#2b2f33', 700, 'left'); schrift(g, `1 Kästchen = ${zahl(N, 1)} N`, 8, h - 10, 11, '#5b666d', 500, 'left');
  }
  tabelle(g, b, h) { const l = this.liste[this.art]; g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); this.kopf.forEach((t, i) => schrift(g, t, 46 + i * 83, 15, 12, '#a9c3d4', 600)); g.strokeStyle = '#40566c'; strich(g, 8, 27, b - 8, 27); l.forEach((z, j) => z.forEach((t, i) => schrift(g, t, 46 + i * 83, 40 + j * 20, 14, '#f2f6f8', 500))); }
}
