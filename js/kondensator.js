// Laden und Entladen eines Kondensators mit den Steckbausteinen aus dem
// Elektronikkoffer (Fotos aus 064_Kondensatoren/05_Ladevorgang-im-Kondensator).
// Der Versuch kommt aus dem Koffer und verschwindet wieder darin. In der geführten
// Tour baut er sich neben dem Koffer auf, sonst mit V am aufgestellten Koffer.
// Er ist ein Lehrmittel wie jedes andere: nehmen, abstellen, mit T umstecken.
//
// Stufe 0 misst die Spannung am Kondensator (Foto DSC_0652), Stufe 1 die Stromstärke
// (Foto …165141). Aus den Fotos: 47 kΩ, 470 µF, Messbereiche 20 V und 2000 µA.
// Spannungsquelle ist Ausgang A eines Labornetzgeräts PS-2403D aus dem Schrank (laborgeraete.js),
// eingestellt auf 5 V: 99 µA kurz nach dem Einschalten passen dazu. Sein Strommesser
// löst nur 0,01 A auf und bleibt deshalb auf null.
// Rot ist hier in beiden Schaltungen der Pluspol; auf dem Spannungsfoto sitzt die
// rote Zuleitung am anderen Anschluss, dann stünde aber ein Minus in der Anzeige.
import * as THREE from 'three';
import { leinwand, neueMaterialien, texturMat, mat } from './material.js';
import { Sammler } from './bau.js';
import { MODELLE } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { schrift, strich, flaeche, reihe, seiten } from './nachbau.js';
import { sieben } from './roehre.js';
import { ps2403, psBuchse, psAnzeige } from './laborgeraete.js';
import { netzkabel, stecker as gerade, werkbank } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const PI = Math.PI, { sin, cos, exp, abs, round } = Math, klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zahl = (x, n = 0) => x.toFixed(n).replace('.', ',').replace('-', '−');
export const SCHALTUNG = { U: 5, R: 47e3, C: 470e-6 }; const TAU = SCHALTUNG.R * SCHALTUNG.C, RAFFER = 8; // Zeitraffer in der Tour
const P = .0525, OBEN = .028, KAPPE = .0046, NETZ = [.045, -.1]; // Raster der Bausteine, Oberkante, Dicke der blauen Deckplatte, Mitte der Netzgerätefront
const STROM = [NETZ[0] + .147, .044, NETZ[1] - .262, [1, -.6]];                 // Netzbuchse hinten am Netzgerät

// ---------------------------------------------------------------- Die beiden Schaltungen
// Baustein: [Spalte, Reihe, Leitungen zur Mitte (l r o u), Bauteil]. ':d' = um 180 Grad gedreht
const PLAN = [
  { v: [0, 0], b: 4, h: 4, teile: [[0, 0, 'ru', 'buchse'], [1, 0, '', 'schalter'], [2, 0, 'lru', 'punkt'], [3, 0, 'l', 'buchse'], [0, 1, '', 'kond'], [2, 1, 'ou', ''], [0, 2, 'or', 'buchse'], [1, 2, '', 'wid'], [2, 2, '', 'um'], [2, 3, 'or', ''], [3, 3, 'l', 'buchse']], um: [2, 2], schalter: [1, 0], ladenVorn: true, messer: [-.087, .07], bereich: 3 },
  { v: [-.065, .02], b: 5, h: 4, teile: [[0, 0, 'r', 'buchse'], [1, 0, 'lu', 'buchse'], [1, 1, '', 'um:d'], [2, 1, '', 'wid'], [3, 1, '', 'buchse2'], [4, 1, 'lu', 'buchse'], [1, 2, 'ou', ''], [4, 2, '', 'kond'], [0, 3, 'r', 'buchse'], [1, 3, 'lro', 'punkt'], [2, 3, 'lr', ''], [3, 3, '', 'schalter:d'], [4, 3, 'lo', 'buchse']], um: [1, 1], schalter: [3, 3], ladenVorn: false, messer: [.292, .082], bereich: 9 },
];
const BEREICHE = ['hFE', '200m', '2000m', '20', '200', '250', '250', '200', '°C', '2000µ', '20m', '200m', '10', '⏄', '200', '2000', '20k', '200k', '20M', 'NCV'], MB = .062, MH = .142, MY = .0335, LCD = [-.0005, -.0475, .047, .0195], KNOPF = [0, .002], BUCHSEN = { A: [-.022, .05], COM: [-.002, .05], V: [.0165, .037], mA: [.0185, .0585] };

function planbild({ b, h, teile }) {
  return leinwand(b * 256, h * 256, (g, B, H) => {
    g.fillStyle = '#4455a8'; g.fillRect(0, 0, B, H); let z = 11; for (let i = 0; i < 9000; i++) { z = z * 16807 % 2147483647; const x = z % B; z = z * 16807 % 2147483647; g.fillStyle = i % 2 ? 'rgba(10,20,80,.05)' : 'rgba(170,190,255,.05)'; g.fillRect(x, z % H, 3, 3); }
    for (const [c, r, zu, art] of teile) {
      const [a, gedreht] = art.split(':'); g.save(); g.translate(c * 256 + 128, r * 256 + 128); if (gedreht) g.rotate(PI); g.strokeStyle = g.fillStyle = '#b9c5d3'; g.lineWidth = 15; const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
      for (const [k, x, y] of [['l', -1, 0], ['r', 1, 0], ['o', 0, -1], ['u', 0, 1]]) if (zu.includes(k)) L(-x * 7.5, -y * 7.5, x * 130, y * 130);
      if (a === 'punkt') { g.beginPath(); g.arc(0, 0, 27, 0, 7); g.fill(); }
      if (a === 'schalter') { L(-130, 0, -46, 0, 46, -54); L(46, 0, 130, 0); } if (a === 'um') { L(-130, 0, 52, 0); L(0, -130, 0, -44); L(0, 44, 0, 130); }
      if (a === 'wid') { L(-130, 0, -78, 0); L(78, 0, 130, 0); g.strokeRect(-74, -26, 148, 52); schrift(g, '47 kΩ', 0, -78, 40, '#d5dee8', 700); } if (a === 'buchse2') { L(-130, 0, -47, 0); L(47, 0, 130, 0); }
      if (a === 'kond') { L(0, -130, 0, -14); L(0, 14, 0, 130); L(-46, -14, 46, -14); L(-46, 14, 46, 14); g.rotate(-PI / 2); schrift(g, '470 µF', 0, -78, 40, '#d5dee8', 700); } g.restore();
    }
  });
}
function messplatte(g, B, H) { // Aufdruck des Multimeters
  const x = v => (v / MB + .5) * B, y = v => (v / MH + .5) * H, m = B / MB; g.fillStyle = '#1b1d1f'; g.fillRect(0, 0, B, H); g.fillStyle = '#2b2e31'; g.beginPath(); g.roundRect(x(-.028), y(-.0655), .056 * m, .0325 * m, 14); g.fill(); g.strokeStyle = '#5c6165'; g.lineWidth = 3; g.stroke(); schrift(g, 'MULTIMETER', x(-.0255), y(-.0615), 26, '#c9cdd0', 700, 'left');
  const W = '#e4e6e6'; BEREICHE.forEach((t, i) => { const a = i * PI / 10; g.fillStyle = W; g.beginPath(); g.arc(x(KNOPF[0] + sin(a) * .0222), y(KNOPF[1] - cos(a) * .0222), 3, 0, 7); g.fill(); schrift(g, t, x(KNOPF[0] + sin(a) * .0262), y(KNOPF[1] - cos(a) * .0252), 19, W, 600); });
  for (const [t, X, Y] of [['V ⎓', .0275, -.0125], ['V ~', .0275, .0185], ['A ⎓', -.0265, .024], ['Ω', -.028, -.007]]) schrift(g, t, x(X), y(Y), 23, W, 700);
  g.strokeStyle = '#9ca1a4'; g.lineWidth = 2.5; for (const [k, [X, Y]] of Object.entries(BUCHSEN)) { g.beginPath(); g.arc(x(X), y(Y), .0052 * m, 0, 7); g.stroke(); } for (const [t, X, Y] of [['10 A', -.022, .0585], ['COM', -.002, .0585], ['V', .0245, .037], ['mA Ω', .0085, .0625]]) schrift(g, t, x(X), y(Y), 19, W, 700); g.strokeStyle = '#d79a2a'; g.lineWidth = 3; for (const [X, Y] of [[-.022, .0405], [.0245, .0305]]) { g.beginPath(); g.moveTo(x(X), y(Y - .002)); g.lineTo(x(X + .0024), y(Y + .002)); g.lineTo(x(X - .0024), y(Y + .002)); g.closePath(); g.stroke(); }
}
neueMaterialien({
  modulblau: { color: '#4152a2', roughness: .52 }, steckglas: { color: '#dfe6e8', roughness: .14, transparent: true, opacity: .38, depthWrite: false, spiegelstaerke: 1.6, glasrand: .75 }, gummigrau: { color: '#b4b8b8', roughness: .72 }, leitrot: { color: '#c4202f', roughness: .42 }, leitblau: { color: '#2c86cc', roughness: .42 },
  schaltungU: { map: () => planbild(PLAN[0]), roughness: .5 }, schaltungI: { map: () => planbild(PLAN[1]), roughness: .5 }, messplatte: flaeche(620, 1420, '#1b1d1f', messplatte, { roughness: .42 }),
});

// ---------------------------------------------------------------- Form: Bausteine, Stecker, Messgerät
function scheibe() { // runde Deckplatte, an jeder Seite eine Nase und eine Kerbe: Nachbarn greifen ineinander
  const R = P / 2 - .0002, a = .0058, p = []; for (let k = 0; k < 4; k++) {
    const c = cos(k * PI / 2), s = sin(k * PI / 2), q = (x, y) => p.push(new THREE.Vector2(c * x - s * y, s * x + c * y)), rand = y => Math.sqrt(R * R - y * y), bogen = (von, bis, n) => { for (let i = 0; i <= n; i++) { const w = von + (bis - von) * i / n; q(R * cos(w), R * sin(w)); } };
    q(rand(-a - .0034), -a - .0034); q(R - .0052, -a - .0042); q(R - .0052, -a + .0042); q(rand(-a + .0034), -a + .0034); q(rand(a - .0022), a - .0022); q(P / 2 + .0042, a - .0033); q(P / 2 + .0042, a + .0033); q(rand(a + .0022), a + .0022); bogen(Math.asin((a + .0024) / R), PI / 2 - Math.asin((a + .0036) / R), 7);
  } return new THREE.Shape(p);
}
const rundeck = (b, h, r) => { const f = new THREE.Shape(), x = b / 2, y = h / 2; f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.absarc(x - r, -y + r, r, -PI / 2, 0); f.lineTo(x, y - r); f.absarc(x - r, y - r, r, 0, PI / 2); f.lineTo(-x + r, y); f.absarc(-x + r, y - r, r, PI / 2, PI); f.lineTo(-x, -y + r); f.absarc(-x + r, -y + r, r, PI, 1.5 * PI); return f; };
const liegend = (form, uv) => { const g = new THREE.ShapeGeometry(form, 10).rotateX(-PI / 2), p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) t.setXY(i, ...uv(p.getX(i), p.getZ(i))); return g; };
function stecker(s, m, x, y, z, w) { // abgewinkelter Büschelstecker. w: wohin die Leitung geht, 0 = nach vorn. Gibt die ersten Punkte der Leitung zurück
  const a = sin(w), c = cos(w); s.zyl(m, .0034, .009, x, y + .0035, z, { n: 14 }).kasten(m, .0088, .0082, .019, x + a * .0045, y + .0118, z + c * .0045, 0, w).zyl('schwarz', .0021, .0006, x, y + .0159, z, { n: 14 }).zyl(m, .0027, .009, x + a * .0175, y + .0118, z + c * .0175, { rx: PI / 2, rz: -w, n: 12, r2: .0033 }); return [[x + a * .019, y + .0118, z + c * .019], [x + a * .031, y + .0098, z + c * .031]];
}
const leitung = (s, m, von, mitte, nach) => s.rohr(m, [...von, ...mitte, ...[...nach].reverse()], .0019, 9, 7);
function fest(s, stufe) {
  const L = PLAN[stufe], [X, Z] = L.v, ort = (c, r) => [X + c * P, Z + r * P], form = scheibe(), platte = new THREE.ExtrudeGeometry(form, { depth: KAPPE, bevelEnabled: false, curveSegments: 4 }).rotateX(-PI / 2), buchse = (x, z) => s.zyl('weiss', .0044, .003, x, OBEN + .0015, z, { n: 26 }).zyl('metall', .003, .0034, x, OBEN + .0017, z, { n: 20 }).zyl('schwarz', .0021, .0037, x, OBEN + .0019, z, { n: 16 });
  for (const [c, r, , art] of L.teile) {
    const [x, z] = ort(c, r), a = art.split(':')[0]; s.dazu('modulblau', platte, x, OBEN - KAPPE - .0001, z).dazu(stufe ? 'schaltungI' : 'schaltungU', liegend(form, (u, v) => [(c + .5 + u / P) / L.b, 1 - (r + .5 + v / P) / L.h]), x, OBEN, z);
    s.zyl('steckglas', .0236, OBEN - KAPPE - .001, x, (OBEN - KAPPE) / 2, z, { n: 8, r2: .0247, ry: PI / 8 }); for (const w of reihe(4)) s.kasten('metall', .0016, .012, .006, x + cos(w * PI / 2) * .0205, .013, z + sin(w * PI / 2) * .0205, 0, w * PI / 2); // Kontaktfedern im durchsichtigen Gehäuse
    if (a === 'kond') s.zyl('anthrazit', .0065, .017, x, .0125, z, { rx: PI / 2, n: 20 }); if (a === 'wid') s.zyl('karton', .003, .011, x, .014, z, { rz: PI / 2, n: 14 }); if (a === 'buchse') buchse(x, z); if (a === 'buchse2') for (const v of seiten) buchse(x + v * .0096, z);
    if (a === 'schalter' || a === 'um') s.kasten('schwarz', .012, .012, .008, x, .0165, z).zyl('chrom', .0046, .002, x, OBEN + .001, z, { n: 6 }).zyl('chrom', .003, .0045, x, OBEN + .0024, z, { n: 18 });
  }
  // Multimeter mit grauer Gummihülle
  { const [x, z] = [X + L.messer[0], Z + L.messer[1]], a = L.bereich * PI / 10; s.dazu('gummigrau', new THREE.ExtrudeGeometry(rundeck(.067, .147, .012), { depth: .0275, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 4, curveSegments: 10 }).rotateX(-PI / 2), x, .003, z).dazu('messplatte', liegend(rundeck(MB, MH, .008), (u, v) => [u / MB + .5, .5 - v / MH]), x, MY + .0002, z);
    s.kasten('rot', .0095, .0022, .0075, x - .023, MY + .0008, z - .0275).kasten('schwarz', .0095, .0022, .0075, x + .023, MY + .0008, z - .0275).zyl('schwarz', .0202, .005, x + KNOPF[0], MY + .0025, z + KNOPF[1], { n: 48, r2: .0194 }).kasten('schwarz', .0085, .0056, .038, x + KNOPF[0], MY + .0068, z + KNOPF[1], 0, -a).kasten('papier', .0012, .0003, .008, x + KNOPF[0] + sin(a) * .0145, MY + .0098, z + KNOPF[1] - cos(a) * .0145, 0, -a);
    for (const k in BUCHSEN) { const [u, v] = BUCHSEN[k]; s.zyl(k === 'COM' ? 'schwarz' : 'rot', .004, .0012, x + u, MY + .0007, z + v, { n: 22 }).zyl('schwarz', .0024, .0014, x + u, MY + .0008, z + v, { n: 16 }); } }
  // Labornetzgerät hinter der Schaltung, verbunden mit Ausgang A
  ps2403(s, ...NETZ, { ohne: [0] }); s.kasten('schwarz', .026, .019, .02, STROM[0], .035, STROM[2] - .006); { const aus = (m, pol) => gerade(s, m, ...psBuchse('A', pol, ...NETZ)), B = ([u, v], m, w) => stecker(s, m, X + u, OBEN + .003, Z + v, w), M = (k, m, w) => stecker(s, m, X + L.messer[0] + BUCHSEN[k][0], MY + .0012, Z + L.messer[1] + BUCHSEN[k][1], w);
    if (!stufe) { leitung(s, 'leitblau', aus('leitblau', 'minus'), [[.036, .008, -.042], [.09, .012, -.05]], B([3 * P, 0], 'leitblau', PI + .35)); leitung(s, 'leitrot', aus('leitrot', 'plus'), [[.09, .006, -.052], [.17, .003, -.045], [.206, .0021, .02], [.212, .0021, .085], [.206, .006, .13]], B([3 * P, 3 * P], 'leitrot', PI / 2 + .25)); leitung(s, 'leitblau', M('COM', 'leitblau', -PI / 2 + .15), [[-.14, .02, .118], [-.151, .003, .07], [-.146, .0021, .01], [-.118, .0021, -.03], [-.07, .006, -.044], [-.034, .03, -.034]], B([0, 0], 'leitblau', PI + .3)); leitung(s, 'leitrot', M('V', 'leitrot', .1), [[-.07, .012, .172], [-.05, .0022, .19], [-.02, .006, .187]], B([0, 2 * P], 'leitrot', -.35)); }
    else { leitung(s, 'leitrot', aus('leitrot', 'plus'), [[.0, .014, -.045]], B([0, 0], 'leitrot', PI - .5)); leitung(s, 'leitblau', aus('leitblau', 'minus'), [[-.05, .006, -.05], [-.105, .0025, -.02], [-.12, .0021, .07], [-.117, .005, .14]], B([0, 3 * P], 'leitblau', -PI / 2 - .3)); leitung(s, 'leitrot', M('mA', 'leitrot', -.2), [[.226, .012, .216], [.194, .03, .205], [.15, .046, .15]], B([3 * P - .0096, P], 'leitrot', .62)); leitung(s, 'leitblau', M('COM', 'leitblau', -.75), [[.178, .046, .165], [.146, .044, .118]], B([3 * P + .0096, P], 'leitblau', 1.05)); } }
}
MODELLE.kondensator = { baue: fest, stufen: ['Spannung messen', 'Stromstärke messen'], schatten: [.3, .3] };

// ---------------------------------------------------------------- Schalten, laden, messen
class Kondensatorversuch {
  titel = 'Laden eines Kondensators'; laden = true; zu = false; u = 0; schnell = 0; uhr = 0; stoppt = false; werte = []; takt = 0; text = ''; hebel = [0, 0]; k = null;
  constructor(app) {
    this.app = app; const heim = new THREE.Group(); app.welt.add(heim); const t = this.t = { n: 'Kondensatorversuch', form: 'Aufbau', u: [], modell: 'kondensator', stufe: 0, platz: 0, draussen: false, geraet: this, mass: new THREE.Vector3(.42, .13, .6), dazu: (k, raum) => this.baueTeile(k, raum) };
    t.bogen = { stand: true, s: { drin: heim }, teile: [t], laden: async () => { const K = this.k; if (!K) return; const o = K.draussen && K.koerper ? { p: K.koerper.position, q: K.koerper.quaternion } : K.heim; if (o) { heim.position.copy(o.p); heim.position.y += .1; heim.quaternion.copy(o.q); } }, zeige: () => app.unruhe(300) }; lehr.teile.push(t);
    this.schirm = leinwand(376, 156, () => {}); const ich = this; for (const K of lehr.teile) if (K.modell === 'koffer') K.geraet = { get raum() { return K.raum; }, get knopf() { return t.draussen && t.raum === K.raum ? 'Zum Kondensatorversuch' : 'Kondensatorversuch aufbauen'; }, hole: () => ich.baueAuf(K) };
    this.felder = [
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Schalter im Stromkreis (Leertaste)', text: () => this.zu ? 'Schalter öffnen' : 'Schalter schließen', tun: () => this.schalte() }] },
      { art: 'wahl', name: 'Umschalter', werte: ['Laden', 'Entladen'], lies: () => this.laden ? 0 : 1, stelle: i => this.stelleUm(!i) },
      { art: 'wahl', name: 'Das Messgerät misst', werte: ['Spannung', 'Stromstärke'], lies: () => this.t.stufe, stelle: i => this.stecke(i) },
      { art: 'wahl', name: 'Zeit', werte: ['Echtzeit', '5-fach'], lies: () => this.schnell, stelle: i => { this.schnell = i; } },
      { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr, 1) + ' s'], [() => 'Notierte Messwerte', () => String(this.meine.length)]] },
      { art: 'knoepfe', liste: [{ text: () => 'Wert notieren', titel: 'Stoppuhr und Anzeige ablesen (M)', tun: () => this.notiere(), fest: () => !this.stoppt }, { text: () => 'Tabelle leeren', tun: () => { this.werte = this.werte.filter(w => w.art !== this.t.stufe); }, fest: () => !this.meine.length }] },
      { art: 'bild', name: 'Diagramm der notierten Messwerte', b: 340, h: 180, zeichne: (g, b, h) => this.diagramm(g, b, h) },
    ];
    this.extra = { text: () => 'Einpacken', titel: 'Bausteine zurück in den Koffer', tun: () => this.abbauen() }; this.tasten = { KeyM: () => this.notiere(), KeyL: () => this.stelleUm(!this.laden) };
  }
  get raum() { return this.t.raum; }
  get knopf() { return 'Laden und messen'; }
  get meine() { return this.werte.filter(w => w.art === this.t.stufe); }
  get ziel() { return this.laden ? SCHALTUNG.U : 0; }
  get versorgt() { return !this.zuleitung || this.zuleitung.strom; }  // führt das Terminal Strom?
  get strom() { return this.zu && (this.versorgt || !this.laden) ? (this.ziel - this.u) / SCHALTUNG.R : 0; }
  get raffung() { return this.app.tour?.laeuft ? RAFFER : this.schnell ? 5 : 1; }
  wissen = '<li><b>Ladekurve:</b> Schließe den Schalter und notiere alle fünf Sekunden die Spannung. Steigt sie gleichmäßig? Welchem Wert nähert sie sich?</li><li><b>Zeitkonstante:</b> Nach der Zeit <i>τ</i> = <i>R</i> · <i>C</i> sind 63 % der Endspannung erreicht. Lies <i>τ</i> aus deinem Diagramm ab und vergleiche mit dem Produkt aus 47 kΩ und 470 µF.</li><li><b>Ladestrom:</b> Stecke auf Stromstärke um. Warum hilft die Stromanzeige am Netzgerät hier nicht weiter? Wie groß ist sie im ersten Moment, und warum wird sie kleiner, während die Spannung am Kondensator wächst?</li><li><b>Entladen:</b> Lege den Umschalter um. In welche Richtung fließt der Strom jetzt? Woran erkennst du das an der Anzeige?</li><li><b>Gespeicherte Ladung:</b> Die Fläche unter der Kurve der Stromstärke ist die Ladung, die auf den Kondensator geflossen ist. Vergleiche mit <i>C</i> · <i>U</i>.</li>';
  tipp() {
    const n = this.meine.length; if (!this.zu) return this.u < .05 ? 'Der Kondensator ist leer. Schließe den Schalter: Die Stoppuhr läuft dann von selbst los.' : 'Der Stromkreis ist unterbrochen, der Kondensator behält seine Ladung. Schließe den Schalter wieder.';
    if (n < 6) return 'Drücke im gleichen Zeitabstand „Wert notieren“ (M). Zu Beginn ändert sich am meisten, also dort dicht messen.'; return abs(this.ziel - this.u) < .06 ? (this.laden ? 'Der Kondensator ist fast voll geladen. Lege den Umschalter auf „Entladen“.' : 'Der Kondensator ist fast leer. Lade ihn wieder oder stecke das Messgerät um.') : 'Welche Form hat die Kurve? Miss weiter, bis sich kaum noch etwas ändert.';
  }

  // ------------------------------------------------------------ Hebel, Anzeige und Griffe
  baueTeile(k, raum) { // beim Hinstellen und Umstecken (lehrmittel.js); k = Gruppe des Lehrmittels
    const L = PLAN[this.t.stufe], [x, z] = this.t.mitte, g = this.innen = new THREE.Group(), hebel = ([c, r]) => { const s = new Sammler(raum), h = new THREE.Group(); s.zyl('chrom', .0011, .0115, 0, .0055, 0, { r2: .0018, n: 14 }).dazu('chrom', new THREE.SphereGeometry(.0019, 14, 10), 0, .0112, 0); s.fertig(h, n => mat(n + '~', raum)); h.position.set(L.v[0] + c * P, OBEN + .0045, L.v[1] + r * P); g.add(h); k.userData.netze.push(...h.children); return h; };
    this.vorher?.removeFromParent(); this.vorher = g; g.position.set(-x, 0, -z); k.add(g); this.netz = psAnzeige(werkbank(g, k, raum), raum, ...NETZ); this.B = { um: hebel(L.um), schalter: hebel(L.schalter) }; const lcd = this.B.lcd = new THREE.Mesh(new THREE.PlaneGeometry(LCD[2], LCD[3]).rotateX(-PI / 2)); lcd.position.set(L.v[0] + L.messer[0] + LCD[0], MY + .0005, L.v[1] + L.messer[1] + LCD[1]); g.add(lcd); this.licht = null;
    this.griffe = []; const kiste = ([c, r], text, tun) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.044, .03, .044)); m.visible = false; m.position.set(L.v[0] + c * P, .032, L.v[1] + r * P); m.userData.aktion = { raeume: [], reichweite: 9, geraet: this, text, tun }; g.add(m); this.griffe.push(m); }; kiste(L.um, () => this.laden ? 'Umschalten auf Entladen' : 'Umschalten auf Laden', () => this.stelleUm(!this.laden)); kiste(L.schalter, () => this.zu ? 'Schalter öffnen' : 'Schalter schließen', () => this.schalte());
    this.hebel = [this.laden === L.ladenVorn ? 1 : -1, this.zu ? 1 : -1]; this.text = ''; this.zeige(0);
  }
  lies() { return this.t.stufe ? String(abs(round(this.strom * 1e6))).padStart(3, '0') : abs(this.u).toFixed(2); }
  zeige(dt) { // Hebel kippen, Anzeige etwa dreimal in der Sekunde erneuern wie am echten Gerät
    const L = PLAN[this.t.stufe], soll = [this.laden === L.ladenVorn ? 1 : -1, this.zu ? 1 : -1]; let neu = false; soll.forEach((z, i) => { if (this.hebel[i] !== z) { this.hebel[i] = dt ? klemm(z, this.hebel[i] - dt * 16, this.hebel[i] + dt * 16) : z; neu = true; } }); this.B.um.rotation.x = this.hebel[0] * .42; this.B.schalter.rotation.z = -this.hebel[1] * .42;
    if (this.licht !== this.t.licht) { this.licht = this.t.licht; this.B.lcd.material = this.schirmmat?.[this.licht] || ((this.schirmmat ||= {})[this.licht] = texturMat(this.schirm, this.licht, { roughness: .22 })); neu = true; }
    if (this.netz.zeige(this.versorgt, SCHALTUNG.U, abs(this.strom))) neu = true; this.takt += dt; if (this.takt > .33 || !this.text) { this.takt = 0; const w = this.lies(), t = (this.t.stufe && this.strom * 1e6 < -.5 ? '-' : ' ') + w; if (t !== this.text) { this.text = t; neu = true; const g = this.schirm.image.getContext('2d'); g.fillStyle = '#a9b19c'; g.fillRect(0, 0, 376, 156); g.fillStyle = 'rgba(40,48,40,.16)'; g.fillRect(0, 0, 376, 8); g.fillRect(0, 0, 7, 156); sieben(g, t.padStart(this.t.stufe ? 4 : 5, ' '), this.t.stufe ? 86 : 86, 128, 96, '#1d221e', null); this.schirm.needsUpdate = true; } } return neu;
  }
  get anzeige() { return +this.text.trim().replace(/\s/g, ''); }

  // ------------------------------------------------------------ Aufbauen und einpacken
  baueAuf(K) { // K: der Koffer, neben dem der Versuch entstehen soll
    const t = this.t, a = this.app; if (a.escape?.laeuft || a.tour?.laeuft || lehr.hand) return; if (t.draussen) { if (t.raum === a.steuerung.raum) this.hole(); else this.abbauen(); return; }
    if (!K.stufe) lehr.stelleUm(K, 1); const o = lehr.freierPlatz(t, K.ort); if (!o) { a.melde('Hier ist gerade kein Tisch frei. Räume neben dem Koffer etwas Platz.', 3600); return; } this.bereite(K); lehr.stelleHin(t, o, 1.1, () => { if (a.steuerung.aktiv && a.steuerung.raum === t.raum) a.geraeteplatz.oeffne(this); });
  }
  hole() { const t = this.t; if (!this.app.escape?.laeuft && !this.app.tour?.laeuft && t.raum) this.app.geraeteplatz.oeffne(this); }
  bereite(K) { this.k = K; this.leere(); this.leihe(true); }
  leihe(an) { if (an) { this.geliehen ||= lehr.teile.filter(t => t.modell === 'ps2403' && !t.fort && !t.draussen).slice(-1); lehr.verwende(this.geliehen, true); } else if (this.geliehen) { lehr.verwende(this.geliehen, false); this.geliehen = null; } } // ein Netzgerät fehlt so lange im Schrank
  leere() { Object.assign(this, { laden: true, zu: false, u: 0, uhr: 0, stoppt: false, werte: [], schnell: 0 }); if (this.t.stufe) this.t.stufe = 0; }
  abbauen() { if (this.app.geraeteplatz.geraet === this) this.app.geraeteplatz.schliesse(); if (this.t.draussen) { lehr.legeZurueck(this.t); this.heimwaerts(); } }
  heimwaerts() { const K = this.k, h = this.t.heim, o = K?.draussen && K.koerper ? K.koerper.position : K?.heim?.p; if (o && h) { h.p.copy(o); h.p.y += .1; } } // der Koffer kann inzwischen woanders stehen
  geoeffnet() { lehr.gibGriffFrei(this.t); this.meldeGriffe(true); }
  geschlossen() { this.meldeGriffe(false); if (this.t.draussen) lehr.gibGriffZurueck(this.t); }
  meldeGriffe(an) { const G = this.app.griffe; for (const g of this.griffe) { const i = G.indexOf(g); if (an) { g.userData.aktion.raeume = [this.raum]; if (i < 0) G.push(g); } else if (i >= 0) G.splice(i, 1); } }
  blick() { const o = this.t.ort; return { mitte: this.innen.localToWorld(new THREE.Vector3(...(this.t.stufe ? [.09, .02, .02] : [.03, .02, .01]))), w: o.g, a: 0, b: .92, breite: this.t.stufe ? .5 : .42, hoch: .43, von: .4 }; }
  leer(an) { if (an) this.schalte(); }

  // ------------------------------------------------------------ Bedienen und rechnen
  schalte(an = !this.zu) { if (this.zu === an) return; this.zu = an; if (an) this.stoppeNeu(); else this.stoppt = false; Ton.rad(); this.app.unruhe(); }
  stelleUm(laden) { if (this.laden === laden) return; this.laden = laden; if (this.zu) this.stoppeNeu(); Ton.rad(); this.app.unruhe(); }
  stoppeNeu() { this.uhr = 0; this.stoppt = true; this.reihe = (this.reihe || 0) + 1; }
  stecke(i) { const t = this.t; if (t.stufe === i) return; const offen = this.app.geraeteplatz.geraet === this; if (offen) this.meldeGriffe(false); lehr.stelleUm(t, i); if (offen) { lehr.gibGriffFrei(t); this.meldeGriffe(true); } Ton.rad(); }
  notiere() { if (!this.stoppt) return; this.werte.push({ art: this.t.stufe, t: this.uhr, v: this.anzeige, reihe: this.reihe }); if (this.werte.length > 160) this.werte.shift(); }
  // Netzkabel zum Deckenterminal oder zur Wandsteckdose; in der Führung und im Escape-Room bleibt das Terminal oben
  ziehe(dt) {
    const a = this.app; if (a.escape?.laeuft || a.tour?.laeuft || !this.t.ort?.rt) return false;
    if (this.zuleitung?.innen !== this.innen) { this.zuleitung?.loese(); this.zuleitung = netzkabel(this.t, this.innen, STROM); } const N = this.zuleitung; if (!N.anschluss) N.verbinde(1.6);
    const war = this.hell, neu = N.zieheKabel(dt); this.hell = N.strom; if (war && !this.hell) a.melde('Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.', 4500); return neu;
  }
  schritt(dt) {
    if (!this.t.draussen && this.zuleitung) { this.zuleitung.loese(1.6); this.zuleitung = null; }
    const t = this.t; if (!t.draussen && this.geliehen) this.leihe(false); if (!t.draussen || !t.koerper || !this.B) return false; if (this.k && !this.k.draussen && t.ort !== 'heim') { this.abbauen(); return false; } // Koffer weggeräumt: Die Bausteine gehören hinein
    const T = Math.min(dt, .25) * this.raffung; if (this.zu && (this.versorgt || !this.laden)) this.u += (this.ziel - this.u) * (1 - exp(-T / TAU)); if (this.stoppt) this.uhr += T; const zog = this.ziehe(dt); return (this.zeige(dt) || zog) && this.app.steuerung.raum === t.raum;
  }
  diagramm(g, b, h) { // nur, was selbst abgelesen wurde
    const I = this.t.stufe, W = this.meine, x0 = 38, x1 = b - 10, y1 = 20, y0 = h - 24, neg = I && W.some(w => w.v < 0), oben = I ? 120 : 6, unten = neg ? -120 : 0, bis = [60, 120, 180, 300, 600].find(t => W.every(w => w.t <= t)) || 1200, X = t => x0 + (x1 - x0) * t / bis, Y = v => y0 - (y0 - y1) * (v - unten) / (oben - unten); g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); g.lineWidth = 1;
    for (let v = unten; v <= oben; v += I ? 40 : 1) { g.strokeStyle = v ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, x0, Y(v), x1, Y(v)); if (I || v % 2 === 0) schrift(g, zahl(v), x0 - 6, Y(v), 11, '#b9bcb8', 500, 'right'); } for (const i of reihe(7)) { g.strokeStyle = i ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, X(bis * i / 6), y1, X(bis * i / 6), y0); if (i && i < 6) schrift(g, zahl(bis * i / 6), X(bis * i / 6), h - 12, 11, '#b9bcb8', 500); }
    schrift(g, I ? 'I in µA' : 'U in V', x0 + 4, 10, 11, '#b9bcb8', 500, 'left'); schrift(g, 't in s', x1, h - 12, 11, '#b9bcb8', 500, 'right'); for (const w of W) { g.strokeStyle = w.reihe === this.reihe ? '#ff8a6b' : '#8f9aa3'; g.lineWidth = 2; const x = X(w.t), y = Y(w.v); strich(g, x - 4, y - 4, x + 4, y + 4); strich(g, x - 4, y + 4, x + 4, y - 4); }
  }
}
let versuch = null;
export function baueKondensator(app) { app.kondensator = versuch = new Kondensatorversuch(app); }
export const kondensatorSchritt = dt => versuch?.schritt(dt) || false;
