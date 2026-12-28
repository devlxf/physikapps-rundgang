// Schleifdraht-Messbrücke vom Schrank in A313 (Foto 122021: Holzbrett, helle Schiene mit Skala, schwarzer Endklotz, klare Leiste).
// Wheatstone-Schaltung: Batterie an den Enden des 1 m langen Drahts, daneben R_x und R_N in Reihe, dazwischen das Nullinstrument.
// Widerstand des Drahts, Batterie, Instrument, Vergleichs- und Messwiderstände sind angenommen.
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, schrift, strich, reihe, seiten, quer } from './nachbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { werkbank, zahl, klemm, stecker, leitung, buchse, front } from './versuchsaufbau.js';
import { stelle } from './laborgeraete.js';
import { freistehend } from './freistehend.js';
import { tabelle } from './bodenplatz.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, exp, random } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_messbruecke.mjs benutzt)
export const MB = { draht: 4, U: 4.5, Ri: .8, RG: 120, schutz: 22000, voll: 100e-6 };  // Ohm auf 1 m, Volt, Innenwiderstand, Instrument, Schutzwiderstand, Vollausschlag
export const NORMAL = [10, 33, 100, 330, 1000], BAD = [5, 20, 55, 90], ALPHA = .00393; // Vergleichswiderstände in Ohm, Wasserbad in °C
export const UNBEKANNT = [{ n: 'X1', R: 47.4 }, { n: 'X2', R: 324 }, { n: 'X3', R: 1480 }, { n: 'Kupferspule', R: 21.6, spule: true }];
export const wert = (i, T = 20) => UNBEKANNT[i].R * (UNBEKANNT[i].spule ? 1 + ALPHA * (T - 20) : 1);
export function bruecke(x, Rx, RN, schutz) { // x: Anteil des Drahts links vom Schleifkontakt; Strom durch das Instrument von C (zwischen R_x und R_N) zum Schleifkontakt D
  const a = max(1e-4, x * MB.draht), b = max(1e-4, (1 - x) * MB.draht), g = 1 / (MB.RG + (schutz ? MB.schutz : 0)), q = 1 / MB.Ri; // Knoten A, C, D gegen B
  const M = [[q + 1 / Rx + 1 / a, -1 / Rx, -1 / a, MB.U * q], [-1 / Rx, 1 / Rx + 1 / RN + g, -g, 0], [-1 / a, -g, 1 / a + 1 / b + g, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k < 4; k++) M[j][k] -= f * M[i][k]; } const [A, C, D] = M.map((z, i) => z[3] / z[i]); return { I: (C - D) * g, A, C, D };
}
export const ausRx = (RN, l1) => RN * l1 / (100 - l1);

// ---------------------------------------------------------------- Teile
const LX = 1, BZ = .2, YD = .0405, IN = [.02, -.15], RX = [-.36, -.01], RN = [.36, -.01], BAT = [-.5, -.2], SR = [.3, -.2]; // Drahtlänge, Orte auf dem Tisch
neueMaterialien({
  schleifskala: { map: () => leinwand(4040, 120, (g, b, h) => { g.fillStyle = '#f4efdc'; g.fillRect(0, 0, b, h); g.fillStyle = '#16181a'; for (let i = 0; i <= 1000; i++) { const x = 20 + i * 4; g.fillRect(x - .7, 0, 1.5, i % 10 ? i % 5 ? 26 : 38 : 52); } for (let i = 0; i <= 100; i++) schrift(g, i, 20 + i * 40 + (i ? i > 99 ? -14 : 0 : 8), 84, i % 10 ? 21 : 34, '#16181a', i % 10 ? 500 : 800); }), roughness: .5 },
  bereichnull: front(640, 92, '#fffae7', [['−    0    +', 123, 45, 38], ['100 µA', 530, 45, 52]]), flachbatterie: front(300, 300, '#d8372b', [['4,5 V', 150, 120, 76, '#fff', 800], ['Flachbatterie', 150, 200, 34, '#fff', 600], ['+', 60, 40, 50, '#fff', 800], ['−', 240, 40, 50, '#fff', 800]]),
  dekadenfront: front(700, 300, '#2f3740', [['Vergleichswiderstand R_N', 350, 40, 34, '#f1f1ec', 600], ...NORMAL.map((r, i) => [r < 1000 ? r + ' Ω' : '1 kΩ', 110 + i * 120, 112, 32, '#f7d35c', 700])], g => { g.strokeStyle = '#f1f1ec'; g.lineWidth = 4; for (const i of reihe(5)) strich(g, 110 + i * 120, 134, 110 + i * 120, 154); }),
  schutzfront: front(420, 300, '#2f3740', [['Schutzwiderstand', 210, 50, 40, '#f1f1ec', 600], ['22 kΩ', 210, 100, 38, '#f7d35c', 700], ['ein', 90, 246, 34, '#f1f1ec', 600], ['überbrückt', 300, 246, 34, '#f1f1ec', 600]]),
  ...Object.fromEntries(UNBEKANNT.slice(0, 3).map((q, i) => ['kiste' + q.n, front(300, 200, '#e9e4d2', [[q.n, 150, 80, 84, '#1b3f73', 800], ['R = ?', 150, 156, 40, '#1b3f73', 600]])])), badwasser: { color: '#9fd3e6', roughness: .05, transparent: true, opacity: .38 },
});
export function messbruecke(s) { // liegt längs x, Nullpunkt der Skala links; Ursprung unter der Mitte des Brettes
  s.kasten('holzhell', LX + .14, .02, .095, 0, .01, 0).kasten('alu', LX + .02, .014, .062, 0, .027, 0); bild(s, 'schleifskala', LX * 1.01, .03, 0, .0343, .013, -PI / 2);
  for (const v of seiten) s.kasten('schwarz', .034, .026, .066, v * (LX / 2 + .02), .033, 0).zyl('messing', .007, .012, v * (LX / 2 + .02), .052, -.012, { n: 22 }).kasten('messing', .024, .003, .012, v * (LX / 2 + .008), .0475, .006); s.zyl('chrom', .0009, LX + .02, 0, YD, -.004, { ...quer, n: 8 });
  s.kasten('acryl', LX + .1, .004, .02, 0, .056, -.034); for (const v of seiten) s.zyl('metall', .0035, .022, v * (LX / 2 + .04), .043, -.034, { n: 14 });
}
const schieber = s => { s.kasten('schwarz', .034, .018, .034, 0, .067, -.03).kasten('schwarz', .016, .008, .045, 0, .07, .002).kasten('chrom', .0022, .026, .003, 0, .0545, -.004).zyl('messing', .0065, .01, 0, .081, -.03, { n: 20 }).kasten('rot', .0012, .0015, .024, 0, .0365, .012); };
MODELLE.messbruecke = { baue: messbruecke, blick: 1.2, schatten: [.4] };
MODELLE.messbrueckenplatz = { baue(s) {
  stelle(s, 0, BZ, 0, messbruecke); stelle(s, IN[0], IN[1], 0, q => zehner(q, false, true, { bereich: 'bereichnull' }));
  stelle(s, BAT[0], BAT[1], 0, s => { s.kasten('flachbatterie', .062, .065, .021, 0, .0335, 0); for (const v of seiten) s.kasten('messing', .008, .012, .0008, v * .018, .071, 0, 0, 0, v * .3); s.kasten('kunstschwarz', .06, .022, .05, .1, .011, .01); for (const v of seiten) buchse(s, v < 0 ? 'rot' : 'blau', .1 + v * .018, .011, .035); s.rohr('rot', [[-.018, .076, 0], [-.01, .1, .004], [.05, .09, .004], [.085, .022, .008]], .0016, 6).rohr('blau', [[.018, .076, 0], [.03, .092, -.006], [.08, .07, -.004], [.112, .022, .004]], .0016, 6); });
  stelle(s, RN[0], RN[1], 0, s => { s.kasten('kunstschwarz', .18, .05, .085, 0, .025, 0); bild(s, 'dekadenfront', .176, .0754, 0, .0506, 0, -PI / 2); for (const v of seiten) buchse(s, 'schwarz', v * .06, .02, .0425); });
  stelle(s, SR[0], SR[1], 0, s => { s.kasten('kunstschwarz', .1, .04, .07, 0, .02, 0); bild(s, 'schutzfront', .096, .0686, 0, .0406, 0, -PI / 2); for (const v of seiten) buchse(s, 'schwarz', v * .03, .02, .035); });
  const oben = (m, x, y, z) => { s.zyl(m, .0046, .024, x, y + .012, z, { n: 16 }).zyl(m, .0032, .012, x, y + .03, z, { n: 12 }); return [[x, y + .036, z], [x, y + .056, z - .008]]; }, E = LX / 2 + .02, YE = .058, st = (m, x, y, z, w = 0) => stecker(s, m, x, y, z, w);
  // A links: Batterie +, R_x; B rechts: Batterie −, R_N; C zwischen R_x und R_N: Instrument
  leitung(s, 'rot', st('rot', BAT[0] + .082, .011, BAT[1] + .047), [[-.47, .004, -.08], [-.56, .004, .06]], oben('rot', -E, YE, BZ - .012)); leitung(s, 'rot', st('rot', RX[0] - .03, .02, RX[1] + .035), [[-.42, .004, .1]], [[-E + .004, YE + .02, BZ - .02], [-E + .02, YE + .02, BZ - .035]]);
  leitung(s, 'blau', st('blau', BAT[0] + .118, .011, BAT[1] + .047), [[-.3, .004, -.1], [-.1, .004, .03], [.16, .004, .06], [.24, .004, .11], [.45, .004, .11]], oben('blau', E, YE, BZ - .012)); leitung(s, 'blau', st('blau', RN[0] + .06, .02, RN[1] + .0425), [[.46, .004, .09]], [[E - .004, YE + .02, BZ - .02], [E - .02, YE + .02, BZ - .035]]);
  leitung(s, 'gelb', st('gelb', RX[0] + .03, .02, RX[1] + .035), [[-.27, .004, .07], [-.02, .004, .085], [.24, .004, .07]], st('gelb', RN[0] - .06, .02, RN[1] + .0425)); leitung(s, 'gelb', [[-.12, .006, .08], [-.11, .006, .07]], [[-.085, .004, .0]], st('gelb', IN[0] - .084, .02, IN[1] + .066)); s.zyl('gelb', .006, .012, -.12, .006, .08, { n: 16 });
  leitung(s, 'gruen', st('gruen', IN[0] - .051, .02, IN[1] + .066), [[.06, .004, -.03], [.18, .004, -.08]], st('gruen', SR[0] - .03, .02, SR[1] + .035));
}, schatten: [.45] };
const spulenbad = s => { s.zyl('rezipient', .036, .085, 0, .0435, 0, { n: 40, offen: true }).zyl('rezipient', .036, .002, 0, .001, 0, { n: 40 }).zyl('badwasser', .0345, .062, 0, .033, 0, { n: 40 }).zyl('schwarz', .011, .04, 0, .03, 0, { n: 24 }).zyl('kupferdraht', .0165, .03, 0, .03, 0, { n: 30 }).zyl('hellgrau', .004, .05, 0, .072, 0, { n: 12 }).kasten('kunstschwarz', .09, .012, .024, 0, .092, .0).zyl('glas', .0028, .13, .024, .085, -.008, { n: 12 }).zyl('rot', .001, .08, .024, .06, -.008, { n: 8 }); };

export class Messbruecke extends Messplatz {
  titel = 'Schleifdraht-Messbrücke nach Wheatstone';
  wissen = '<li><b>Abgleich</b> · Verschiebe den Schleifkontakt, bis durch das Instrument kein Strom mehr fließt. Zuerst mit Schutzwiderstand, dann überbrückst du ihn für die feine Einstellung.</li><li><b>Warum null?</b> · Ohne Strom im Instrument herrscht zwischen seinen Anschlüssen keine Spannung. Beide Zweige teilen die Batteriespannung dann im selben Verhältnis.</li><li><b>Auswertung</b> · Der Draht ist überall gleich dick, sein Widerstand wächst mit der Länge. Deshalb gilt R_x : R_N = l₁ : l₂.</li><li><b>Genau messen</b> · Ein Fehler von 1 mm wirkt sich in der Mitte am wenigsten aus. Wähle R_N passend.</li><li><b>Batterie</b> · Ihre Spannung kommt im Ergebnis nicht vor. Sie darf sogar schwächer werden.</li><li><b>Kupferspule im Wasserbad</b> · Miss bei verschiedenen Temperaturen: Die Brücke wird zum Thermometer.</li>';
  constructor(app) {
    super(); this.geraet = freistehend(app, { modell: 'messbruecke', name: 'Schleifdraht-Messbrücke', raum: 'A313', ort: [14.18, 2.06, .33], u: ['messbruecke'] }); const mein = t => t === this.geraet; this.richteEin(app, { name: 'Messbrücke mit Nullinstrument', kurz: 'Messbrücken-Versuch', modell: 'messbrueckenplatz', mass: [1.2, .3, .58], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['messbruecke']; this.beginne();
    this.felder = [
      tasten(knopf(() => this.an ? 'Batterie abschalten' : 'Batterie einschalten', () => { this.an = !this.an; Ton.lampe(); }, true)), this.wahl('Unbekannter Widerstand', 'x_', UNBEKANNT.map(q => q.n), i => { this.x_ = i; Ton.rad(); }), { ...this.wahl('Wasserbad', 'bad', BAD.map(t => t + ' °C')), wenn: () => !!UNBEKANNT[this.x_].spule },
      this.wahl('Vergleichswiderstand', 'n_', NORMAL.map(r => r < 1000 ? r + ' Ω' : '1 kΩ'), i => { this.n_ = i; Ton.rad(); }), { art: 'regler', name: 'Schleifkontakt', min: 1, max: 99, stufe: .05, lies: () => this.l, stelle: v => { this.l = v; }, text: () => 'ablesen in der Lupe' },
      tasten(...[[-1, '← 1 cm'], [-.05, '← ½ mm'], [.05, '½ mm →'], [1, '1 cm →']].map(([d, t]) => knopf(t, () => { this.l = klemm(Math.round((this.l + d) * 20) / 20, 1, 99); Ton.rutscht?.(); }))), { art: 'bild', name: 'Lupe am Schleifkontakt, Skala in cm', b: 340, h: 74, zeichne: (g, b, h) => this.lupe(g, b, h) },
      this.wahl('Schutzwiderstand', 'fein', ['ein', 'überbrückt'], i => { this.fein = i; Ton.rad(); }), { art: 'bild', name: 'Nullinstrument', b: 340, h: 92, zeichne: (g, b, h) => this.anzeige(g, b, h) }, tasten(knopf('Abgleich eintragen', () => this.trageEin(), false, () => !this.an), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerte', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Widerstand', 78], ['R_N / Ω', 180], ['l₁ / cm', 250], ['l₂ / cm', 312]], this.liste), wenn: () => this.liste.length > 0 }, { art: 'bild', name: 'Schaltung', b: 340, h: 190, zeichne: (g, b, h) => this.schaltbild(g, b, h) }, this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Nullinstrument', 'Schleifkontakt'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { an: false, x_: 0, n_: 2, bad: 1, l: 50, xs: 50, fein: 0, zeiger: 0, tempo: 0, liste: [], nah: 0, T_: 20 }); }
  leer(an) { if (an) { this.an = !this.an; Ton.lampe(); } }
  get strom() { return this.an ? bruecke(this.xs / 100, wert(this.x_, this.T_), NORMAL[this.n_], !this.fein).I : 0; }
  get genau() { const I = d => abs(bruecke((this.l + d) / 100, wert(this.x_, this.T_), NORMAL[this.n_], !this.fein).I); return this.fein ? I(0) <= I(.05) && I(0) <= I(-.05) : abs(this.zeiger) < .12; } // näher an null geht es mit halben Millimetern nicht
  trageEin() { if (!this.genau || abs(this.l - this.xs) > .02) { this.app.melde('Der Zeiger steht noch nicht auf null.', 3500); Ton.falsch(); return; } if (!this.fein) { this.app.melde('Überbrücke zuerst den Schutzwiderstand und gleiche noch einmal fein ab.', 4500); return; } const q = UNBEKANNT[this.x_]; this.liste.push([q.spule ? `Spule, ${BAD[this.bad]} °C` : q.n, String(NORMAL[this.n_]), zahl(this.l, 2), zahl(100 - this.l, 2)]); if (this.liste.length > 7) this.liste.shift(); Ton.riegel(); }
  tipp() {
    if (!this.an) return 'Schalte die Batterie ein und beobachte das Nullinstrument.'; if (UNBEKANNT[this.x_].spule && abs(this.T_ - BAD[this.bad]) > .6) return 'Warte, bis die Spule die Temperatur des Wasserbads hat.'; const z = abs(this.zeiger);
    if (!this.genau) return z > 9.8 ? 'Der Zeiger schlägt voll aus. Verschiebe den Schleifkontakt, oder schalte den Schutzwiderstand wieder ein.' : `Der Zeiger steht ${this.zeiger < 0 ? 'links' : 'rechts'} von null. Verschiebe den Schleifkontakt.`; if (!this.fein) return 'Fast abgeglichen. Überbrücke jetzt den Schutzwiderstand.';
    return this.l < 12 || this.l > 88 ? 'Abgeglichen, aber weit am Rand. Mit einem anderen Vergleichswiderstand wird es genauer.' : 'Abgeglichen! Lies l₁ ab, trage den Wert ein und berechne R_x.';
  }
  blick() { return this.nah === 1 ? { mitte: this.welt(IN[0], .17, IN[1]), w: this.t.ort.g, a: 0, b: .1, breite: .32, hoch: .26, von: .3, bis: 1.4 } : this.nah ? { mitte: this.welt((this.l - 50) / 100, .05, BZ), w: this.t.ort.g, a: 0, b: .75, breite: .22, hoch: .16, von: .2, bis: 1 } : { mitte: this.welt(0, .1, .04), w: this.t.ort.g, a: .05, b: .55, breite: 1.22, hoch: .62, von: .5, bis: 1.6 }; }
  lupe(g, b, h) { g.fillStyle = '#f4efdc'; g.fillRect(0, 0, b, h); const k = b / 4.4, X = l => b / 2 + (l - this.xs) * k; g.fillStyle = '#16181a'; for (let i = Math.ceil((this.xs - 2.3) * 10); i <= (this.xs + 2.3) * 10; i++) if (i >= 0 && i <= 1000) { const x = X(i / 10); g.fillRect(x - .6, 12, 1.3, i % 10 ? i % 5 ? 14 : 20 : 28); if (i % 10 === 0) schrift(g, i / 10, x, 54, 17, '#16181a', 700); } g.fillStyle = '#9aa2a8'; g.fillRect(0, 7, b, 3); g.strokeStyle = '#d0231c'; g.lineWidth = 1.6; strich(g, b / 2, 0, b / 2, 44); }
  anzeige(g, b, h) { g.fillStyle = '#fffdf3'; g.fillRect(0, 0, b, h); const X = b / 2, Y = h + 150, R = 214, w = v => v / 10 * .62; g.strokeStyle = '#1b1b20'; for (let i = -50; i <= 50; i++) { const a = w(i / 5), l = i % 10 ? i % 5 ? 6 : 9 : 13; g.lineWidth = i % 10 ? 1 : 2; strich(g, X + Math.sin(a) * R, Y - Math.cos(a) * R, X + Math.sin(a) * (R + l), Y - Math.cos(a) * (R + l)); if (i % 10 === 0) schrift(g, i * 2 + '', X + Math.sin(a) * (R - 12), Y - Math.cos(a) * (R - 12), 11, '#1b1b20', 600); } const a = w(this.zeiger); g.strokeStyle = '#c1201b'; g.lineWidth = 2; strich(g, X + Math.sin(a) * 150, Y - Math.cos(a) * 150, X + Math.sin(a) * (R + 10), Y - Math.cos(a) * (R + 10)); schrift(g, 'µA', b - 20, h - 14, 13, '#1b1b20', 600); }
  schaltbild(g, b, h) {
    g.fillStyle = '#17222d'; g.fillRect(0, 0, b, h); g.lineWidth = 2; const f = this.an ? '#ffd05a' : '#9fb0bd', x0 = 34, x1 = b - 34, y = 88, u = 150, xs = x0 + (x1 - x0) * this.xs / 100, xc = b / 2; g.strokeStyle = f; const L = (...p) => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); };
    L([x0, u], [x0, y - 52], [x0 + 40, y - 52]); L([x0 + 100, y - 52], [xc + 36, y - 52]); L([xc + 96, y - 52], [x1, y - 52], [x1, u]); L([x0, u], [x1, u]); for (const [x, t] of [[x0 + 40, 'R_x'], [xc + 36, 'R_N']]) { g.strokeRect(x, y - 62, 60, 20); const [k, i] = t.split('_'); schrift(g, k, x + 25, y - 24, 15, '#dfe8ee', 600); schrift(g, i, x + 35, y - 20, 10, '#dfe8ee', 600); }
    g.strokeStyle = '#c9b089'; g.lineWidth = 5; strich(g, x0, u, x1, u); g.lineWidth = 2; g.strokeStyle = '#7fd7a0'; L([xc, y - 52], [xc, y - 2]); L([xc, y + 26], [xc, y + 38], [xs, y + 38], [xs, u - 4]); g.beginPath(); g.arc(xc, y + 12, 14, 0, 7); g.stroke(); schrift(g, 'G', xc, y + 13, 14, '#7fd7a0', 700); g.fillStyle = '#7fd7a0'; g.beginPath(); g.moveTo(xs, u - 2); g.lineTo(xs - 5, u - 12); g.lineTo(xs + 5, u - 12); g.fill();
    schrift(g, 'l₁', (x0 + xs) / 2, u + 18, 15, '#c9b089', 600); schrift(g, 'l₂', (x1 + xs) / 2, u + 18, 15, '#c9b089', 600); schrift(g, '+', x0 - 14, u, 18, '#ff8a80', 700); schrift(g, '−', x1 + 14, u, 18, '#8ab4ff', 700);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.schieber = W.gruppe(schieber, 0, 0, BZ); T.kabel = W.eben(new THREE.BufferGeometry(), mat('gruen', raum), 0, 0, 0); T.kabel.renderOrder = 0; T.kx = null; T.nadel = instrument(W, IN[0], 0, IN[1]);
    T.x = UNBEKANNT.map((q, i) => W.gruppe(s => { if (q.spule) stelle(s, 0, -.04, 0, spulenbad); else { s.kasten('kiefer', .1, .045, .07, 0, .0225, 0); bild(s, 'kiste' + q.n, .09, .06, 0, .0455, 0, -PI / 2); } if (q.spule) s.kasten('kunstschwarz', .09, .034, .03, 0, .017, .02).rohr('rot', [[-.03, .034, .02], [-.034, .07, .0], [-.03, .098, -.04]], .0014, 6).rohr('gelb', [[.03, .034, .02], [.036, .07, .0], [.03, .098, -.04]], .0014, 6); for (const v of seiten) buchse(s, 'schwarz', v * .03, .02, .035); }, RX[0], 0, RX[1]));
    T.wahl = W.gruppe(s => s.zyl('schwarz', .011, .012, 0, .056, 0, { n: 26 }).kasten('papier', .0014, .0006, .009, 0, .0623, -.006), 0, 0, RN[1] + .017); T.kipp = W.gruppe(s => s.zyl('metall', .0022, .016, 0, .008, 0, { n: 12 }), SR[0], .041, SR[1] + .012); T.taste = W.gruppe(s => s.kasten('rot', .018, .008, .012, 0, 0, 0), BAT[0] + .1, .024, BAT[1] + .01);
    this.griff(g, [.12, .1, .1], [BAT[0] + .06, .04, BAT[1]], () => this.an ? 'Batterie abschalten' : 'Batterie einschalten', () => this.leer(true)); this.griff(g, [.11, .09, .1], [RX[0], .045, RX[1]], () => 'anderen Widerstand messen', () => { this.x_ = (this.x_ + 1) % UNBEKANNT.length; Ton.rad(); }); this.griff(g, [.19, .07, .1], [RN[0], .035, RN[1]], () => 'Vergleichswiderstand weiterschalten', () => { this.n_ = (this.n_ + 1) % NORMAL.length; Ton.rad(); }); this.griff(g, [.11, .06, .08], [SR[0], .03, SR[1]], () => this.fein ? 'Schutzwiderstand einschalten' : 'Schutzwiderstand überbrücken', () => { this.fein ^= 1; Ton.rad(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const x = (this.xs - 50) / 100; T.schieber.position.x = x; T.x.forEach((n, i) => { n.visible = i === this.x_; }); T.wahl.position.x = RN[0] - .176 / 2 + .176 * (110 + this.n_ * 120) / 700; T.kipp.rotation.z = this.fein ? -.5 : .5; T.taste.rotation.z = this.an ? -.16 : .16; T.nadel(5 + this.zeiger / 2);
    if (T.kx !== x) { T.kx = x; const p = [[x, .086, BZ - .03], [x, .108, BZ - .04], [x + (.33 - x) * .3, .05, BZ - .1], [x + (.33 - x) * .7, .004, .07], [.27, .004, -.06], [.345, .012, SR[1] + .11], [SR[0] + .03, .02, SR[1] + .071], [SR[0] + .03, .02, SR[1] + .038]].map(q => new THREE.Vector3(...q)); T.kabel.geometry.dispose(); T.kabel.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'centripetal'), 54, .0021, 8); }
  }
  aktualisiere(dt) {
    const d = this.l - this.xs; this.xs = abs(d) < .02 ? this.l : this.xs + klemm(d, -60 * dt, 60 * dt) * min(1, .35 + 9 * dt); if (UNBEKANNT[this.x_].spule) this.T_ += (BAD[this.bad] - this.T_) * (1 - exp(-dt / 1.4)); const soll = klemm(this.strom / MB.voll * 10, -10.4, 10.4); // gedämpfter Zeiger
    const z = this.zeiger, v = this.tempo; for (let r = min(dt, .12); r > 0; r -= .01) { const h = min(r, .01); this.tempo += ((soll - this.zeiger) * 60 - this.tempo * 11) * h; this.zeiger += this.tempo * h; } if (abs(this.zeiger - soll) < .002 && abs(this.tempo) < .01) { this.zeiger = soll; this.tempo = 0; } this.zeige(); return d !== 0 || abs(this.zeiger - z) > 1e-4 || abs(v) > .01;
  }
}
