// Kohlebogenlampe mit Vorschaltwiderstand (Schrank A314-7) an 230 V. Kohlestäbe zusammenführen, auseinanderziehen: Beim Trennen
// zündet der Lichtbogen. Bei Gleichspannung ist die waagerechte Kohle der Pluspol, ihr ausgehöhltes Ende (Krater) liefert dann das
// meiste Licht; bei Wechselspannung glühen beide gleich. Eine Linse bildet es auf einen Schirm ab, ein Gitter zerlegt es. Die Kohlen brennen ab und müssen nachgestellt werden.
// Spannung am Bogen nach Ayrton: U = 38,9 V + 2,07 V/mm · l + (11,7 W + 10,5 W/mm · l) / I. Anordnung der Kohlen und Abbrand sind angenommen.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, seiten, reihe, lichtfleck } from './nachbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { diagramm } from './diagramm.js';
import { farbwert } from './optik.js';
import { verdunkle } from './licht.js';
import { werkbank, zahl, klemm, leuchten, schein, front, leiste, leitung, stecker, netzstecker } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen, fliessen } from './ton.js';
import './schranksieben.js';

const { PI, sin, cos, exp, sqrt, max, min } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_dreh.mjs benutzt)
export const KB = { E: 230, kontakt: 2, a: 38.9, b: 2.07, c: 11.7, d: 10.5, R: [33, 66, 0], abbrand: [[.0135, .0135], [.018, .009]], lang: [55, 50] }; // V, Ω, Konstanten nach Ayrton, mm/s bei Wechsel- und Gleichspannung für die waagerechte und die senkrechte Kohle, Vorrat in mm
export const bogen = (l, R, E = KB.E) => { const u = E - KB.a - KB.b * l, w = KB.c + KB.d * l, D = u * u - 4 * R * w; if (D < 0 || u < 0 || !R) return null; const I = (u + sqrt(D)) / (2 * R); return { I, U: E - R * I }; }; // null: Der Bogen reißt ab
export const reisst = R => { let l = 0; while (l < 40 && bogen(l, R)) l += .05; return l; };
export const planck = (nm, T) => 1 / ((nm / 560) ** 5 * (exp(1.4388e7 / nm / T) - 1));
const kante = (nm, k, w) => nm > k ? exp(-(((nm - k) / 1.2) ** 2)) : exp((nm - k) / w);        // Bande mit scharfer Kante, läuft nach Violett aus
export const spektrum = (nm, art) => { // relative Helligkeit; 0 Krater, 1 Lichtbogen zwischen den Kohlen, 2 Glühlampe
  if (art === 2) return planck(nm, 2800) / planck(700, 2800); const k = planck(nm, 3900) / planck(740, 3900); if (!art) return k; let b = .06 * k; for (const [l, h, w] of [[388.3, 1, 7], [421.6, .9, 8], [473.7, .3, 9], [516.5, .34, 10], [563.6, .22, 11], [589.3, .28, 1.2]]) b += h * kante(nm, l, w); return min(1, b);
};
export const glut = T => { const t = klemm((T - 750) / 3150, 0, 1); return [min(1, .25 + t * 2.1), klemm(t * 1.55 - .16, 0, 1), klemm(t * 1.7 - .72, 0, 1), min(1, t * 2.4)]; }; // Farbe und Deckkraft glühender Kohle

// ---------------------------------------------------------------- Aufbau: Lampe links, Schirm rechts, dahinter Vorschaltwiderstand und Messgeräte
const LX = -.5, LZ = .1, AY = .222, LI = -.24, GI = -.1, SX = .55, IA = [-.02, -.2], IV = [.27, -.2], VW = [-.36, -.24], SB = .3, SH = .3;
neueMaterialien({
  kbkohle: { color: '#232326', roughness: .85 }, kbrahmen: { color: '#26292d', roughness: .5 }, kbfuss: { color: '#565c62', roughness: .5, metalness: .4 }, kbschirm: { color: '#f1f0ea', roughness: .95 }, kblinse: { color: '#e4f1f5', roughness: .04, transparent: true, opacity: .42, depthWrite: false, spiegelstaerke: 2 }, kbgitter: { color: '#cfd4dc', roughness: .2, metalness: .3, transparent: true, opacity: .55 },
  kbwarnung: front(520, 150, '#f3c51d', [['UV-Strahlung!', 262, 48, 46, '#17181a', 800], ['Nie direkt in den Bogen sehen', 262, 106, 29, '#17181a', 700]]), bereich300v: front(640, 92, '#fffae7', [['−', 80, 45, 73], ['300 V', 535, 45, 55]]),
});
const fuss = (s, x, z, h) => s.zyl('kbfuss', .045, .014, x, .007, z, { n: 40 }).zyl('metall', .005, h - .014, x, (h + .014) / 2, z, { n: 18 });
MODELLE.kohleplatz = { baue: s => {
  stelle(s, LX, LZ, PI / 2, s => MODELLE.bogenlampe.baue(s)); stelle(s, ...VW, PI / 2, s => MODELLE.vorschaltwiderstand.baue(s)); stelle(s, ...IA, 0, s => zehner(s, false, false, { bereich: 'bereich10a' })); stelle(s, ...IV, 0, s => zehner(s, false, false, { front: 'dreifront', bereich: 'bereich300v' }));
  fuss(s, LI, LZ, AY - .05); s.dazu('kbrahmen', new THREE.TorusGeometry(.049, .006, 12, 56), LI, AY, LZ, 0, PI / 2, 0).dazu('kblinse', new THREE.SphereGeometry(.047, 40, 24).scale(.16, 1, 1), LI, AY, LZ);
  fuss(s, SX + .012, LZ, .07); s.kasten('kbrahmen', .006, SH + .02, SB + .02, SX + .006, AY, LZ).kasten('kbschirm', .003, SH, SB, SX + .0015, AY, LZ); s.dazu('kbwarnung', new THREE.PlaneGeometry(.13, .0375), LX, .02, LZ + .11, -.9, 0, 0);
  leiste(s, .5, -.24, .2); leitung(s, 'schwarz', [[VW[0] + .18, .05, VW[1]], [VW[0] + .21, .03, VW[1] - .02]], [[-.05, .004, -.29], [.3, .004, -.29]], netzstecker(s, .47, -.24)); leitung(s, 'rot', stecker(s, 'rot', IA[0] - .051, .02, IA[1] + .064), [[-.12, .004, -.07], [-.3, .004, -.06], [-.42, .004, .0]], [[LX - .02, .03, LZ - .04], [LX - .03, .012, LZ - .07]]);
  leitung(s, 'blau', stecker(s, 'blau', IA[0] - .084, .02, IA[1] + .064), [[-.16, .004, -.1]], [[VW[0] + .18, .034, VW[1] + .01], [VW[0] + .21, .02, VW[1] + .04]]); leitung(s, 'rot', stecker(s, 'rot', IV[0] - .051, .02, IV[1] + .064), [[.17, .004, -.03], [-.1, .004, .0], [-.36, .004, .02]], [[LX + .02, .03, LZ - .05], [LX + .03, .012, LZ - .07]]); leitung(s, 'blau', stecker(s, 'blau', IV[0] - .084, .02, IV[1] + .064), [[.12, .004, -.05], [-.1, .004, .03], [-.34, .004, .05]], [[LX + .03, .02, LZ - .03], [LX + .05, .01, LZ - .06]]);
}, schatten: [.3, .3], blick: .2 };

// Die Kohlen von der Seite (wie durch das dunkle Schutzglas) oder als Bild auf dem Schirm: 1 mm = m Pixel
export function kohlen(g, b, h, z, m, vorn = false) { // z: { l, T1, T2, I, t }
  const X = b * (vorn ? .5 : .42), Y = h * .46, farbe = (T, a = 1) => { const [r, q, u, d] = glut(T); return `rgba(${r * 255 | 0},${q * 255 | 0},${u * 255 | 0},${d * a})`; }, l = z.l * m, D = 8 * m, d = 6 * m, fl = z.I ? 1 + .06 * sin(z.t * 31) * sin(z.t * 17.3) : 0;
  if (!vorn) { // Plus von links, Minus von unten
    const x1 = X - 1.5 * m, y2 = Y + D * .42 + l, x2 = X + 1 * m; g.fillStyle = '#26262a'; g.beginPath(); g.moveTo(-9, Y - D / 2); g.lineTo(x1 - m, Y - D / 2); g.lineTo(x1, Y - D * .36); g.quadraticCurveTo(x1 - 2.4 * m, Y, x1, Y + D * .36); g.lineTo(x1 - m, Y + D / 2); g.lineTo(-9, Y + D / 2); g.fill();
    g.beginPath(); g.moveTo(x2 - d / 2, h + 9); g.lineTo(x2 - d / 2, y2 + 4 * m); g.quadraticCurveTo(x2 - d * .3, y2, x2, y2); g.quadraticCurveTo(x2 + d * .3, y2, x2 + d / 2, y2 + 4 * m); g.lineTo(x2 + d / 2, h + 9); g.fill();
    for (const [x, y, T, r, W, H, w] of [[x1, Y, z.T1, 11 * m, D, 1, 0], [x2, y2, z.T2, 8 * m, d, 1, 1]]) { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, farbe(T)); G.addColorStop(.4, farbe(T * .8)); G.addColorStop(1, farbe(700, 0)); g.save(); g.beginPath(); w ? (g.moveTo(x - W / 2, h), g.lineTo(x - W / 2, y + 4 * m), g.quadraticCurveTo(x - W * .3, y, x, y), g.quadraticCurveTo(x + W * .3, y, x + W / 2, y + 4 * m), g.lineTo(x + W / 2, h)) : (g.moveTo(-9, y - W / 2), g.lineTo(x - m, y - W / 2), g.lineTo(x, y - W * .36), g.quadraticCurveTo(x - 2.4 * m, y, x, y + W * .36), g.lineTo(x - m, y + W / 2), g.lineTo(-9, y + W / 2)); g.clip(); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
    if (z.I) { const mx = max(X + 2.5 * m, X + l * .42), my = (Y + y2) / 2; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [w, f] of [[(3.4 + z.I * .35) * m * fl, 'rgba(92,62,190,.32)'], [(2 + z.I * .22) * m * fl, 'rgba(150,110,255,.5)'], [m * .9, 'rgba(226,210,255,.85)']]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(x1 - .6 * m, Y); g.quadraticCurveTo(mx + 2 * m, my - l * .1, x2, y2 + .4 * m); g.stroke(); }
      const F = g.createLinearGradient(0, Y, 0, Y - (9 + l) * m * .2 - 16 * m); F.addColorStop(0, 'rgba(255,190,110,.4)'); F.addColorStop(1, 'rgba(255,130,60,0)'); g.fillStyle = F; g.beginPath(); g.moveTo(x1 - m, Y); g.quadraticCurveTo(X + 6 * m, Y - 4 * m, X + 1.6 * m + m * sin(z.t * 9), Y - 17 * m * fl); g.quadraticCurveTo(X - 1.5 * m, Y - 6 * m, x1 - m, Y); g.fill();
      const H = g.createRadialGradient(x1, Y, 0, x1, Y, 9 * m); H.addColorStop(0, 'rgba(255,255,250,1)'); H.addColorStop(.22, 'rgba(255,250,235,.85)'); H.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = H; g.fillRect(x1 - 9 * m, Y - 9 * m, 18 * m, 18 * m); g.restore(); }
  } else { // auf dem Schirm steht alles auf dem Kopf: heller Kraterkreis, die Minuskohle kommt von oben
    const y2 = Y - D * .42 - l, M = g.createLinearGradient(0, y2, 0, y2 - 12 * m); M.addColorStop(0, farbe(z.T2 * .9)); M.addColorStop(.3, farbe(z.T2 * .55, .8)); M.addColorStop(1, farbe(760, 0)); g.fillStyle = M; g.beginPath(); g.moveTo(X - d / 2, -9); g.lineTo(X - d / 2, y2 - 4 * m); g.quadraticCurveTo(X - d * .3, y2, X, y2); g.quadraticCurveTo(X + d * .3, y2, X + d / 2, y2 - 4 * m); g.lineTo(X + d / 2, -9); g.fill(); g.fillStyle = farbe(z.T1 * .62, .9); g.beginPath(); g.arc(X, Y, D / 2, 0, 7); g.fill();
    if (z.I) { const A = g.createRadialGradient(X, (Y + y2) / 2, 0, X, (Y + y2) / 2, (3 + l * .7) * 1 + 3 * m); A.addColorStop(0, 'rgba(150,110,255,.6)'); A.addColorStop(1, 'rgba(90,60,190,0)'); g.fillStyle = A; g.fillRect(X - 14 * m, y2 - 6 * m, 28 * m, Y - y2 + 12 * m); } const K = g.createRadialGradient(X, Y, 0, X, Y, D * .42); K.addColorStop(0, farbe(z.T1)); K.addColorStop(.75, farbe(z.T1 * .985)); K.addColorStop(1, farbe(z.T1 * .8, .2)); g.fillStyle = K; g.beginPath(); g.arc(X, Y, D * .42, 0, 7); g.fill();
  }
}
const LICHT = ['glühender Krater', 'Lichtbogen dazwischen', 'Glühlampe zum Vergleich'];
function band(g, x, y, b, h, art, hell = 1, um = false) { for (let i = 0; i < b; i++) { const nm = 380 + 370 * (um ? 1 - i / b : i / b), s = spektrum(nm, art) * hell, [r, q, u] = farbwert(nm).map(v => 255 * min(1, v * s * 1.5) ** .5); g.fillStyle = `rgb(${r | 0},${q | 0},${u | 0})`; g.fillRect(x + i, y, 1.2, h); } }

const AUFGABE = ['Zünden und Abbrennen', 'Licht zerlegen'];
export class Kohlebogen extends Messplatz {
  titel = 'Kohlebogenlampe';
  get wissen() { return (this.art ? '<li><b>Krater</b> · Die Enden der Kohlen glühen bei fast 4000 K, das ist weißer als jede Glühlampe (rund 2800 K). Glühende feste Körper senden alle Farben ohne Lücke aus.</li><li><b>Lichtbogen</b> · Zwischen den Kohlen leuchtet heißes Gas. Sein Spektrum besteht aus einzelnen Banden: Die violetten stammen von Kohlenstoff mit Stickstoff aus der Luft, die grünen und blauen von Kohlenstoff allein.</li><li><b>Unsichtbar</b> · Die kräftigste Bande liegt am Rand des Violetten, dahinter folgt starkes Ultraviolett.</li>' : '<li><b>Zünden</b> · 230 V reichen nicht, um durch 1 mm Luft zu kommen. Berühren sich die Kohlen, fließt ein großer Strom durch die kleine Berührstelle, und sie glüht. Beim Auseinanderziehen treten Elektronen aus der heißen Kohle aus und machen die Luft leitend.</li><li><b>Krater</b> · Bei Gleichspannung prallen die Elektronen immer auf die Pluskohle. Sie wird mit rund 3900 K am heißesten, höhlt sich aus und liefert das meiste Licht. Bei Wechselspannung glühen beide Enden gleich hell.</li><li><b>Abbrand</b> · Die Kohle verdampft und verbrennt, bei Gleichspannung die Pluskohle etwa doppelt so schnell. Der Abstand wächst, bis der Bogen abreißt. Früher regelte ein Uhrwerk oder ein Mensch nach.</li><li><b>Vorschaltwiderstand</b> · Je mehr Strom fließt, desto besser leitet der Bogen. Ohne Widerstand würde der Strom immer weiter steigen, bis die Sicherung auslöst.</li>') + '<li><b>Sicherheit</b> · Das ist ein Lehrerversuch mit Netzspannung. Das Licht enthält viel UV: Nur durch das dunkle Schutzglas oder auf den Schirm sehen, Haut bedecken, lüften.</li>'; }
  constructor(app) {
    super(); const mein = t => ['bogenlampe'].includes(t.modell) || /Vorschaltwiderstand zur Kohle/.test(t.n); this.richteEin(app, { name: 'Kohlebogenlampe mit Vorschaltwiderstand und Schirm', kurz: 'Kohlebogenlampe', modell: 'kohleplatz', mass: [1.24, .4, .62], stamm: ['A314', 5.25, 5.55], teile: mein, einzeln: mein, leiste: [.595, .027, -.24, 1] }); this.t.u = ['kohlebogen']; this.beginne();
    this.felder = [
      this.wahl('Versuch', 'art', AUFGABE, i => { this.art = i; this.app.geraeteplatz.neu?.(); this.app.geraeteplatz.passe(true); }), tasten(this.schalter = knopf(() => this.an ? 'Netzspannung ausschalten' : 'Netzspannung einschalten', () => this.schalte(), true), knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.wechsleLicht())),
      this.regler('Abstand der Kohlen', 'soll', 0, 20, .5, 'mm', 1, v => { this.soll = v; }), tasten(knopf('Kohlen berühren lassen', () => { this.soll = 0; }), knopf('Auf 3 mm auseinanderziehen', () => { this.soll = 3; })),
      { art: 'bild', name: 'Blick durch das dunkle Schutzglas', b: 340, h: 200, zeichne: (g, b, h) => { g.fillStyle = '#04100b'; g.fillRect(0, 0, b, h); kohlen(g, b, h, this.bild, 5.2); g.fillStyle = 'rgba(60,190,120,.07)'; g.fillRect(0, 0, b, h); if (this.netz) { schrift(g, '+', 14, h * .46 - 32, 20, '#e4695f', 800); schrift(g, '−', b * .42 + 34, h - 14, 22, '#6fa8ea', 800); } g.fillStyle = '#9dbccb'; g.fillRect(b - 70, h - 14, 52, 2); schrift(g, '10 mm', b - 44, h - 23, 11, '#9dbccb', 600); } },
      { ...this.wahl('Versorgung', 'netz', ['230 V Wechselspannung', '230 V Gleichspannung'], i => { this.netz = i; Ton.lampe(); }), wenn: () => !this.art }, { ...this.wahl('Vorschaltwiderstand', 'vor', ['33 Ω', 'zweimal 33 Ω in Reihe', 'überbrückt'], i => { this.vor = i; if (i === 2) this.app.melde('In echt überbrückt man ihn nie. Hier darfst du sehen, was dann passiert.', 4500); }), wenn: () => !this.art }, { ...this.wahl('Zeit', 'raffer', ['normal', '20-mal schneller']), wenn: () => !this.art },
      { ...this.wahl('Das Spektrum zeigt', 'licht', LICHT), wenn: () => this.art === 1 }, { art: 'bild', name: 'Spektrum', b: 340, h: 190, zeichne: (g, b, h) => this.zeichneSpektrum(g, b, h), wenn: () => this.art === 1 },
      { ...tasten(knopf('Messung eintragen', () => { this.liste.push({ l: this.l, I: this.I, U: this.U, R: KB.R[this.vor] }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, false, () => !this.brennt), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)), wenn: () => !this.art },
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 210, zeichne: (g, b, h) => tabelle(g, b, h, [['R / Ω', 50], ['Abstand / mm', 134], ['I / A', 220], ['U / V', 290]], this.liste.map(q => [zahl(q.R), zahl(q.l, 1), zahl(q.I, 1), zahl(q.U)])), wenn: () => !this.art && this.liste.length > 0 },
      { art: 'bild', name: 'Spannung am Bogen über dem Strom', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 8, 'I in A'], y: [0, 120, 'U in V'], rand: [40, 14, 14, 30] }, [[33, '#ffd05a'], [66, '#7fc4ff']].map(([R, farbe]) => ({ farbe, punkte: this.liste.filter(q => q.R === R).map(q => [q.I, q.U]) }))), wenn: () => !this.art && this.liste.length > 1 },
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Lampe', 'Schirm', 'Messgeräte'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), tasten(knopf('Neue Kohlen einsetzen', () => { this.vorrat = [...KB.lang]; this.soll = this.l = 12; this.brennt = false; Ton.riegel(); }, false, () => this.an)),
    ];
  }
  beginne() { Object.assign(this, { netz: 0, art: 0, an: false, soll: 8, l: 8, I: 0, U: 0, brennt: false, T1: 300, T2: 300, vor: 0, raffer: 0, licht: 0, nah: 0, liste: [], zeit: 0, vorrat: [...KB.lang], zu: 0 }); }
  get bild() { return { l: this.l, T1: this.T1, T2: this.T2, I: this.brennt ? this.I : 0, t: this.zeit }; }
  schalte() { this.an = !this.an; Ton.lampe(); }
  leer(an) { if (an) this.schalte(); }
  wechsleLicht() { if (this.hell) this.erhelle(); else { this.hell = verdunkle(this.raum, 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); } }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); this.app.unruhe(); }
  still() { summen(0, 0, 'bogen'); fliessen(0, 'bogen'); }
  geschlossen() { super.geschlossen(); this.an = false; this.brennt = false; this.still(); }
  raeumeEin() { this.still(); super.raeumeEin(); }
  tipp() {
    if (this.brennt) return this.vorrat[0] < 6 || this.vorrat[1] < 6 ? 'Die Kohlen sind fast abgebrannt. Schalte aus und setze neue ein.' : this.l > reisst(KB.R[this.vor]) - 2.5 ? 'Der Bogen wird lang und unruhig. Stelle die Kohlen nach, sonst reißt er ab.' : this.art ? 'Vergleiche den Krater mit dem Bogen dazwischen: Welches Licht enthält alle Farben?' : this.liste.length > 1 ? 'Ändere den Vorschaltwiderstand: Was macht die Spannung, wenn weniger Strom fließt?' : 'Der Bogen brennt. Achte darauf, wie der Abstand durch den Abbrand wächst.';
    return !this.an ? 'Verdunkle den Raum und schalte die Netzspannung ein.' : !this.strom ? 'Am Deckenterminal fehlt noch der Strom.' : this.l > .1 ? this.T2 > 1500 ? 'Der Bogen ist abgerissen. Lass die Kohlen noch einmal zusammenkommen.' : 'Es passiert nichts: Luft leitet nicht. Lass die Kohlen sich berühren.' : 'Die Berührstelle glüht. Ziehe die Kohlen jetzt auseinander.';
  }
  blick() { const w = this.t.ort.g; return [{ mitte: this.welt(.02, .19, .02), w, a: .12, b: .3, breite: 1.24, hoch: .5, von: .6, bis: 2.4 }, { mitte: this.welt(LX + .1, .17, LZ), w, a: .5, b: .2, breite: .4, hoch: .32, von: .35, bis: 1.4 }, { mitte: this.welt(SX - .06, AY, LZ), w, a: -.95, b: .12, breite: .42, hoch: .34, von: .4, bis: 1.5 }, { mitte: this.welt(.12, .15, -.12), w, a: 0, b: .14, breite: .58, hoch: .3, von: .4, bis: 1.5 }][this.nah]; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.ia = instrument(W, IA[0], 0, IA[1]); T.iv = instrument(W, IV[0], 0, IV[1]);
    T.gitter = W.gruppe(s => { fuss(s, 0, 0, AY - .03); s.kasten('kbrahmen', .006, .062, .062, 0, AY, 0).kasten('kbgitter', .0066, .044, .044, 0, AY, 0); }, GI, 0, LZ);
    const t = T.tex = leinwand(512, 512, () => {}); T.schirm = W.eben(new THREE.PlaneGeometry(SB - .002, SH - .002), leuchten({ map: t }), SX - .0008, AY, LZ); T.schirm.rotation.y = -PI / 2;
    const kegel = (x0, r0, x1, r1, a) => { const m = W.eben(new THREE.CylinderGeometry(r1, r0, x1 - x0, 36, 1, true).rotateZ(-PI / 2), schein({ color: '#fff3e0', opacity: a, side: THREE.DoubleSide }), (x0 + x1) / 2, AY, LZ); return m; }; T.strahl = [kegel(LX + .1, .02, LI, .044, .1), kegel(LI, .044, SX - .001, .022, .05)];
    T.schein = W.punkt(.5, '#fff2df', LX + .115, AY, LZ); T.kern = W.punkt(.12, '#ffffff', LX + .105, AY, LZ); T.fenster = seiten.map(v => W.punkt(.07, '#e8ffd8', LX - .004, AY + .012, LZ + v * .032)); T.tisch = W.eben(new THREE.PlaneGeometry(1.15, .6), schein({ map: lichtfleck(), color: '#ffe6c8' }), -.05, .0012, 0); T.tisch.rotation.x = -PI / 2; T.decke = W.punkt(1.5, '#ffe9cf', LX + .02, .62, LZ - .1); T.rauch = reihe(5).map(() => W.punkt(.06, '#8d8f95', LX, .3, LZ));
    this.griff(g, [.1, .3, .14], [LX, .15, LZ], () => this.an ? 'Netzspannung ausschalten' : 'Netzspannung einschalten', () => this.schalte()); this.griff(g, [.02, .3, .3], [SX, AY, LZ], 'Raum hell oder dunkel', () => this.wechsleLicht()); this.zeige();
  }
  zeichneSpektrum(g, b, h) {
    const F = diagramm(g, b, h - 34, { x: [380, 750, 'Wellenlänge in nm'], y: [0, 1.08, 'Helligkeit'], rand: [34, 14, 12, 28] }, []), hell = this.licht === 2 || this.brennt ? 1 : 0; g.fillStyle = '#10212b'; g.fillRect(0, h - 34, b, 34); band(g, F.X(380), h - 30, F.X(750) - F.X(380), 26, this.licht, hell); if (!hell) { schrift(g, 'Der Lichtbogen brennt nicht', b / 2, 70, 14, '#9dbccb', 600); return; }
    g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.beginPath(); for (let nm = 380; nm <= 750; nm++) { const y = F.Y(spektrum(nm, this.licht)); nm === 380 ? g.moveTo(F.X(nm), y) : g.lineTo(F.X(nm), y); } g.stroke();
  }
  zeige() {
    const T = this.T; if (!T?.tex) return; const g = T.tex.image.getContext('2d'), q = this.brennt ? this.I / 5.4 : 0, h = klemm(max(q, this.brennt ? .4 : 0, ((this.T1 - 1400) / 2600) * .5), 0, 1.1), dunkel = this.hell ? 1 : .55, f = 1 + (this.brennt ? .05 * sin(this.zeit * 37) * sin(this.zeit * 23) : 0);
    T.ia(this.I); T.iv(this.U / 30); T.gitter.visible = this.art === 1; T.schein.material.opacity = h * .8 * dunkel * f; T.kern.material.opacity = min(1, h * 1.2); T.fenster.forEach(p => { p.material.opacity = h * .9; }); T.decke.material.opacity = h * .16 * dunkel * f; T.tisch.material.opacity = h * .5 * dunkel * f; T.strahl.forEach((m, i) => { m.material.opacity = h * [.16, .07][i] * dunkel * f; m.visible = h > .02; });
    T.rauch.forEach((p, i) => { const u = (this.zeit * .22 + i / 5) % 1; p.position.set(LX + .02 * sin(i * 2 + u * 4), .3 + u * .35, LZ + .012 * cos(i * 3 + u * 5)); p.scale.setScalar(.03 + u * .1); p.material.opacity = this.brennt ? .1 * sin(PI * u) : 0; });
    g.clearRect(0, 0, 512, 512); if (h > .02) { if (this.art) { if (this.brennt || this.T1 > 1600) { const a = this.licht === 2 ? 0 : this.licht, m = 256; g.save(); g.globalAlpha = min(1, h * 1.4); g.fillStyle = 'rgba(255,250,240,.95)'; g.fillRect(m - 5, 206, 10, 100); band(g, m + 74, 206, 150, 100, a, 1); band(g, m - 224, 206, 150, 100, a, 1, true); g.restore(); } } else { const G = g.createRadialGradient(256, 256, 0, 256, 256, 250); G.addColorStop(0, `rgba(255,240,215,${.32 * h})`); G.addColorStop(1, 'rgba(255,230,200,0)'); g.fillStyle = G; g.fillRect(0, 0, 512, 512); g.save(); g.globalAlpha = min(1, .3 + h); kohlen(g, 512, 540, this.bild, 17, true); g.restore(); } } T.tex.needsUpdate = true; T.schirm.material.opacity = this.hell ? 1 : .8;
  }
  aktualisiere(dt) {
    const E = this.an && this.strom ? KB.E : 0, R = KB.R[this.vor], alt = this.l, zu = alt <= .05; const d = klemm(this.soll - this.l, -dt * 9, dt * 9); this.l = max(0, this.l + d); let heiz1 = 300, heiz2 = 300;
    if (this.l <= .05) { this.brennt = false; if (E && !R) { this.an = false; this.I = this.U = 0; Ton.strom(); this.app.melde('Kurzschluss: Ohne Vorschaltwiderstand löst die Sicherung aus.', 5000); } else { this.I = E ? E / (R + KB.kontakt) : 0; this.U = this.I * KB.kontakt; if (E) heiz1 = heiz2 = 900 + 330 * this.I; } }
    else { if (zu && E && this.T2 > 1500) { this.brennt = true; Ton.zischt(.5, .12); } const B = this.brennt && E ? bogen(this.l, R || 1e-6) : null; if (this.brennt && !B) { this.brennt = false; Ton.zischt(.25, .08); if (E && !R) { this.an = false; Ton.strom(); this.app.melde('Der Strom steigt immer weiter: Die Sicherung löst aus.', 5000); } } if (this.brennt) { this.I = B.I * (1 + .02 * sin(this.zeit * 19)); this.U = B.U; heiz1 = (this.netz ? 3850 : 3720) + 12 * this.I; heiz2 = this.netz ? 3150 : heiz1; } else { this.I = 0; this.U = E; } }
    const warm = this.T1 > 305 || this.brennt || this.I > 0; this.T1 += (heiz1 - this.T1) * (1 - exp(-dt * (heiz1 > this.T1 ? 3 : 1.1))); this.T2 += (heiz2 - this.T2) * (1 - exp(-dt * (heiz2 > this.T2 ? 3 : 1.1))); this.zeit += dt;
    if (this.brennt) { const f = (this.raffer && !this.art ? 20 : 1) * dt * this.I / 5, a = KB.abbrand[this.netz].map(v => v * f); if (this.vorrat.some((v, i) => v <= a[i] + 1)) { this.brennt = false; this.app.melde('Die Kohlen sind abgebrannt. Setze neue ein.', 4500); } else { this.vorrat = this.vorrat.map((v, i) => v - a[i]); this.l += a[0] + a[1]; this.soll = min(20, this.soll + a[0] + a[1]); } }
    const hier = this.app.steuerung.raum === this.raum && this.app.geraeteplatz.geraet === this; summen(hier && this.brennt ? this.netz ? .004 : .016 : 0, 100, 'bogen'); fliessen(hier && this.brennt ? (this.l < 1.5 ? .03 : .008) : 0, 'bogen'); if (warm || d || this.sah !== this.schluessel) { this.sah = this.schluessel; this.zeige(); return true; } return false;
  }
  get schluessel() { return [this.art, this.licht, this.an, !!this.hell, this.an && this.strom, this.vor, this.netz].join(); }
}
