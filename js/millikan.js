// Millikan-Versuch von Leybold (A313, oben rechts im Schrank): Millikan-Gerät 559 411,
// Betriebsgerät 559 421 und die blaue Kiste mit Öl. Gebaut nach den Fotos aus
// 066_Teilchen-in-elektrischen-Feldern/02_Millikan-Versuch, gemessen und ausgewertet
// wird wie im Handblatt P6.1.2.3 (Sink-/Steigmethode und Schwebemethode).
//
// Alle Längen im Okular zählen in Skalenteilen: 1 Skt = 0,05 mm, 20 Skt = 1 mm.
//   Fall:   v1 = m·g·(1 + A/r) / (6π·η·r)      Feld: v = (n·e·U/d − m·g)·(1 + A/r) / (6π·η·r)
//   Auswertung: r0 = √(9·η·v1 / (2·ρ·g)), q0 = 6π·η·r0·d·(v1 + v2)/U,
//               r = √(r0² + A²/4) − A/2, q = q0 / (1 + A/r)^1,5 mit A = b/p, b = 80 µm·hPa
// Das Mikroskop kehrt das Bild um: Was fällt, steigt im Okular.
// Angenommen sind der Plattenabstand (6 mm), die Dichte des Öls und die Zähigkeit der Luft.
import { FENSTERTISCH } from './plan.js';
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, strich, reihe, seiten, tief, quer, ring, kugel } from './nachbau.js';
import { sieben } from './roehre.js';
import { stelle } from './laborgeraete.js';
import { Aufbau, werkbank, stecker, leitung, leiste, netzstecker, leuchten, klemm, zahl } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const PI = Math.PI, { sin, cos, abs, sqrt, round, random } = Math;
export const MIL = { d: 6e-3, rho: 875, eta: 1.82e-5, g: 9.81, A: 80 / 1013 * 1e-6, e: 1.602e-19, skt: 5e-5 };
const C = .268, BLICKW = .92, G = { b: .2, t: .2, vorn: .07, hinten: .11 }, A = Math.atan2(G.hinten - G.vorn, G.t), GE = [.02, .0], NG = [-.29, .06], KI = [.33, .03], LEISTE = [-.12, .036, -.27]; // Höhe der Kammer, Richtung des Mikroskops; Betriebsgerät; Lagen auf dem Tisch
const pult = (u, v, n = 0) => [(u - .5) * .188, G.hinten - v * (G.hinten - G.vorn) + n * cos(A) + .0008, -G.t / 2 + v * G.t + n * sin(A)], KNOPF = [.13, .53], SU = [.45, .62], ST = [.655, .62], LED = [.15, .235]; // Punkte auf der schrägen Frontplatte

neueMaterialien({
  millischwarz: { color: '#1d1e20', roughness: .55, metalness: .15 }, millirot: { color: '#d8432f', roughness: .5 }, mikrograu: { color: '#dcddd8', roughness: .4 }, kammergrau: { color: '#4c5157', roughness: .5 }, platteblank: { color: '#c9cbcc', roughness: .28, metalness: .75 }, mkoel: { color: '#8a4a1c', roughness: .15, transparent: true, opacity: .85 }, kistenblau: { color: '#1f4584', roughness: .5 },
  millipult: flaeche(950, 1020, '#d3d5d6', g => {
    const S = '#26292c', X = u => u * 950, Y = v => v * 1020, L = (...p) => { g.beginPath(); p.forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); g.stroke(); }, uhr = (u, v, t) => { g.beginPath(); g.arc(X(u), Y(v), 32, 0, 7); g.stroke(); L([u, v - .02], [u, v], [u + .018, v]); schrift(g, t, X(u + .055), Y(v + .025), 30, S, 600); }, erde = (u, v) => { L([u, v], [u, v + .035]); L([u - .022, v + .035], [u + .022, v + .035]); };
    g.strokeStyle = S; g.lineWidth = 5; for (const [u, t] of [[.045, '−'], [.275, '+']]) schrift(g, t, X(u), Y(.07), 46, S, 600); g.fillStyle = '#2a0b10'; g.fillRect(X(.03), Y(.175), X(.24), Y(.12)); schrift(g, 'V', X(.315), Y(.25), 54, S, 600); schrift(g, '0…600 V', X(.15), Y(.375), 40, S, 500); for (let i = 0; i <= 10; i++) { const a = PI * (.75 + i * .15); strich(g, X(KNOPF[0]) + cos(a) * 82, Y(KNOPF[1]) + sin(a) * 82, X(KNOPF[0]) + cos(a) * 98, Y(KNOPF[1]) + sin(a) * 98); }
    schrift(g, 'U', X(.335), Y(.62), 50, S, 600); schrift(g, 't', X(.565), Y(.62), 50, S, 600); L([.25, .56], [.3, .6]); L([SU[0], .545], [SU[0], .45], [.36, .45], [.36, .42]); L([SU[0], .45], [.54, .45], [.56, .43]); L([ST[0], .545], [ST[0], .45], [.6, .45]); L([ST[0], .45], [.73, .45], [.73, .13], [.845, .13]); L([.73, .47], [.845, .47]); g.setLineDash([16, 12]); L([SU[0] + .06, .62], [ST[0] - .11, .62]); g.setLineDash([]);
    uhr(.79, .2, '1'); uhr(.79, .54, '2'); erde(.9, .285); erde(.9, .635); schrift(g, '559 421', X(.95), Y(.86), 28, S, 600, 'right'); schrift(g, 'MILLIKAN-BETRIEBSGERÄT', X(.95), Y(.9), 28, S, 600, 'right'); schrift(g, 'MILLIKAN SUPPLY UNIT', X(.95), Y(.935), 28, S, 500, 'right');
  }, { roughness: .45 }),
});

// ---------------------------------------------------------------- Geräte
function geraet(s) { // Mitte der Grundplatte im Ursprung
  s.zyl('millischwarz', .125, .006, 0, .013, 0, { n: 72 }); for (const w of [0, 2.094, 4.189]) { const x = sin(w) * .126, z = cos(w) * .126; s.kasten('millischwarz', .03, .009, .022, x, .013, z, 0, w).zyl('schwarz', .008, .01, x * .92, .005, z * .92, { n: 20 }); } s.kasten('papier', .024, .0004, .012, 0, .0178, .129);
  s.zyl('millischwarz', .0125, .2, 0, .115, 0, { n: 30 }).kasten('millischwarz', .046, .042, .05, 0, C - .054, 0).kasten('millischwarz', .036, .02, .1, .005, C - .044, -.06); // Säule und Träger
  // Kammer: grauer Sockel, zwei blanke Platten mit Spalt, Ring und Deckel aus Kunststoff
  s.zyl('kammergrau', .0475, .02, 0, C - .024, 0, { n: 60 }).zyl('platteblank', .045, .0085, 0, C - .0085, 0, { n: 72 }).zyl('schwarz', .0452, .0014, 0, C - .0036, 0, { n: 72 }).zyl('schwarz', .0452, .0014, 0, C + .0036, 0, { n: 72 }).zyl('platteblank', .045, .0085, 0, C + .0085, 0, { n: 72 }).zyl('schwarz', .0452, .0012, 0, C + .0135, 0, { n: 72 }).zyl('platteblank', .045, .006, 0, C + .017, 0, { n: 72 }).zyl('anthrazit', .042, .006, 0, C, 0, { n: 40 }); for (const w of [.5, 2.6, 4.7]) s.zyl('schwarz', .0018, .0004, sin(w) * .034, C + .0202, cos(w) * .034, { n: 14 });
  s.zyl('acryl', .0492, .044, 0, C + .004, 0, { offen: true, n: 60 }).zyl('acryl', .0492, .0016, 0, C + .0265, 0, { n: 60 }); ring(s, 'glasrand', .0488, .0008, 0, C + .0268, 0, PI / 2, 0, 0); ring(s, 'glasrand', .0488, .0007, 0, C - .018, 0, PI / 2, 0, 0);
  // Lampengehäuse dahinter
  s.kasten('millischwarz', .058, .088, .064, .008, C + .03, -.098).kasten('schwarz', .0585, .0008, .0645, .008, C + .062, -.098).zyl('schwarz', .012, .026, .006, C + .004, -.055, { ...tief, n: 24 }).kasten('schwarz', .009, .015, .006, .008, C + .03, -.063); for (const i of reihe(4)) for (const j of reihe(4)) s.zyl('lampenloch', .0024, .0005, -.007 + i * .0085, C + .0743, -.111 + j * .0085, { n: 12 }); for (const v of seiten) for (const w of seiten) s.zyl('metall', .0022, .002, .008 + .0295, C + .03 + v * .034, -.098 + w * .024, { ...quer, n: 12 });
  // Zerstäuber: Glasdüse rechts an der Kammer, oranger Schlauch
  { const a = 2.15, x = sin(a), z = cos(a), p = r => [x * r, z * r]; s.zyl('messing', .0038, .016, p(.056)[0], C + .012, p(.056)[1], { rx: PI / 2, rz: 0, n: 16 }).zyl('glas', .0065, .026, p(.062)[0], C + .012, p(.062)[1], { n: 22 }).zyl('messing', .0045, .012, p(.062)[0], C - .007, p(.062)[1], { n: 18 }); s.rohr('orange', [[p(.062)[0], C - .012, p(.062)[1]], [p(.064)[0], C - .06, p(.066)[1]], [.052, .12, -.06], [.03, .05, -.105], [-.012, .032, -.138], [-.052, .03, -.15]], .0042, 12); }
  // Mikroskop: zeigt schräg nach vorn rechts
  stelle(s, 0, 0, BLICKW, m => {
    m.kasten('millischwarz', .03, .026, .1, 0, C - .062, .075, .22).kasten('millischwarz', .034, .026, .042, 0, C - .082, .137).kasten('mikrograu', .042, .02, .046, 0, C - .046, .1).kasten('mikrograu', .036, .026, .034, 0, C - .055, .142).kasten('schwarz', .01, .003, .035, 0, C - .0415, .142);
    m.zyl('metall', .0042, .1, 0, C - .062, .146, { ...quer, n: 16 }); for (const v of seiten) { m.zyl('schwarz', .0185, .013, v * .046, C - .062, .146, { ...quer, n: 36 }).zyl('metall', .0085, .0145, v * .046, C - .062, .146, { ...quer, n: 24 }); for (const i of reihe(40)) { const a = i / 40 * 2 * PI; m.kasten('schwarz', .0126, .0011, .0011, v * .046, C - .062 + sin(a) * .0185, .146 + cos(a) * .0185, a); } }
    m.kasten('mikrograu', .032, .05, .02, 0, C - .03, .127).zyl('schwarz', .0175, .03, 0, C, .067, { ...tief, n: 40, r2: .0245 }).zyl('schwarz', .0255, .022, 0, C, .093, { ...tief, n: 48 }).zyl('mikrograu', .034, .012, 0, C, .11, { ...tief, n: 56 }).zyl('mikrograu', .0335, .012, 0, C, .1235, { ...tief, n: 56 }).zyl('schwarz', .0022, .003, .0335, C + .004, .1235, { ...quer, n: 12 }); kugel(m, 'mikrograu', .033, 0, C, .128, 36);
    const e = .66, R = PI / 2 - e, d = l => [0, C + .006 + sin(e) * l, .13 + cos(e) * l]; m.kasten('mikrograu', .046, .046, .03, ...d(.026), -e).zyl('schwarz', .0125, .1, ...d(.085), { rx: R, n: 34 }).zyl('schwarz', .0142, .042, ...d(.142), { rx: R, n: 36 }).zyl('anthrazit', .0105, .001, ...d(.1636), { rx: R, n: 30 }).zyl('linse', .0062, .0014, ...d(.1638), { rx: R, n: 26 });
  });
}
const ball = (s, d = 1) => { s.dazu('orange', new THREE.SphereGeometry(.0245, 30, 22).scale(1.25, d, 1)); s.zyl('orange', .0062, .012, .033, 0, 0, { ...quer, n: 18 }); }, BALL = [-.085, .0246, -.152];
function betriebsgeraet(s, mitLed = true) { // Mitte im Ursprung, Pult zeigt nach vorn
  const f = new THREE.Shape([[-.106, .0], [-.088, .0], [-.082, .006], [.082, .006], [.088, 0], [.106, 0], [.106, G.hinten + .006], [-.106, G.vorn + .001]].map(p => new THREE.Vector2(...p))); // Seitenwange: vorn niedrig, hinten hoch
  for (const v of seiten) s.dazu('millischwarz', new THREE.ExtrudeGeometry(f, { depth: .005, bevelEnabled: false }).translate(0, 0, -.0025).rotateY(PI / 2), v * .0985, 0, 0); for (const v of seiten) for (const [y, z] of [[.045, .085], [.06, -.085]]) s.zyl('metall', .0032, .0016, v * .1016, y, z, { ...quer, n: 14 });
  s.kasten('millirot', .192, G.vorn - .008, .004, 0, G.vorn / 2 + .002, G.t / 2 - .002).kasten('millirot', .192, G.hinten - .01, .004, 0, G.hinten / 2 + .002, -G.t / 2 + .002).kasten('schwarz', .19, .004, .19, 0, .009, 0).dazu('hellgrau', new THREE.BoxGeometry(.192, .003, G.t / cos(A)), 0, (G.vorn + G.hinten) / 2 - .0016, 0, A).dazu('millipult', new THREE.PlaneGeometry(.188, G.t / cos(A) - .003).rotateX(-PI / 2), 0, (G.vorn + G.hinten) / 2 + .0004, 0, A);
  const auf = (m, r, h, u, v, n, o = {}) => s.zyl(m, r, h, ...pult(u, v, n), { rx: A, n: 24, ...o }); for (const [m, u] of [['blau', .1], ['rot', .22]]) { auf(m, .0062, .006, u, .07, .003); auf('schwarz', .0026, .0064, u, .07, .003); } for (const v of [.13, .25, .47, .6]) { auf('schwarz', .0068, .006, .9, v, .003); auf('anthrazit', .0028, .0064, .9, v, .003); } for (const [u, v] of [[.03, .03], [.97, .03], [.03, .97], [.97, .97]]) auf('metall', .0026, .001, u, v, .0005);
  for (const [u, v] of [SU, ST]) s.dazu('schwarz', new THREE.BoxGeometry(.014, .0022, .022), ...pult(u, v, .001), A); if (!mitLed) return; knopf(s, true); for (const p of [SU, ST]) hebel(s, p);
}
function knopf(s, fest) { const alt = s.basis.clone(); if (fest) s.basis.multiply(new THREE.Matrix4().makeRotationX(A).setPosition(...pult(...KNOPF))); s.zyl('schwarz', .0122, .016, 0, .008, 0, { n: 36, r2: .0112 }).kasten('papier', .0016, .0004, .009, 0, .0162, -.006); s.basis.copy(alt); }
const hebel = (s, [u, v], an = 0) => s.dazu('schwarz', new THREE.BoxGeometry(.0095, .011, .009), ...pult(u, v + (an ? -.03 : .03), .006), A);
function kiste(s) { // blaue Lagerkiste mit Öl, Kabeln und Anleitung
  const b = .135, h = .08, t = .34; s.kasten('kistenblau', b, .004, t, 0, .003, 0).kasten('kistenblau', .004, h, t, -b / 2, h / 2, 0).kasten('kistenblau', .004, h, t, b / 2, h / 2, 0).kasten('kistenblau', b, h, .004, 0, h / 2, -t / 2).kasten('kistenblau', b, h * .5, .004, 0, h * .25, t / 2).kasten('kistenblau', b + .006, .006, .012, 0, h * .5, t / 2 + .003).kasten('kistenblau', b + .008, .005, .008, 0, h, -t / 2);
  s.zyl('mkoel', .018, .035, -.035, .0235, .125, { n: 28 }).zyl('schlauch', .019, .055, -.035, .034, .125, { n: 28, offen: true }).zyl('folienweiss', .019, .016, -.035, .069, .125, { r2: .009, n: 28 }).zyl('rot', .0065, .012, -.035, .083, .125, { n: 18 }).zyl('rot', .0022, .026, -.032, .1, .125, { n: 12, r2: .0014, rz: -.2 });
  s.kasten('papier', .068, .001, .1, .028, .03, .105, .16, .12).kasten('papier', .066, .001, .095, .025, .035, .1, .2, .05).kasten('anthrazit', .045, .02, .1, -.03, .03, -.1, .1, .2); s.rohr('schwarz', reihe(40).map(i => [.022 + cos(i * .45) * .03, .012 + i * .0009, -.03 + sin(i * .45) * .045]), .0026, 7);
}
neueMaterialien({ lampenloch: { color: '#0a0a0b', roughness: 1 } });
MODELLE.millikan = { baue: s => { geraet(s); const A = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(...BALL)); ball(s); s.basis.copy(A); }, schatten: [.4] };
MODELLE.millikankiste = { baue: kiste, schatten: [.45] };
MODELLE.millikannetz = { baue: s => betriebsgeraet(s), schatten: [.45] };
function aufbau(s) {
  stelle(s, ...GE, 0, geraet); stelle(s, ...NG, 0, n => betriebsgeraet(n, false)); stelle(s, ...KI, .08, kiste); const [x, z] = GE, [a, b] = NG, H = b - G.t / 2;
  // Leitungen: Spannung an die Platten, graue Leitungen an die Lampe
  leitung(s, 'leitblau', stecker(s, 'leitblau', a - .03, .085, H, 2), [[a - .03, .07, H - .1], [a + .02, .012, H - .13], [a + .12, .02, H - .08], [x - .11, .14, -.06]], stecker(s, 'leitblau', x - .046, C - .0085, -.012, -1)); leitung(s, 'leitrot', stecker(s, 'leitrot', a - .01, .085, H, 2), [[a - .005, .06, H - .09], [a + .06, .01, H - .1], [a + .16, .02, H - .06], [x - .12, .16, -.045]], stecker(s, 'leitrot', x - .046, C + .0085, -.012, -1));
  for (const v of [0, 1]) leitung(s, 'kabelgrau', stecker(s, 'kabelgrau', a + .03 + v * .02, .085, H, 2), [[a + .045 + v * .03, .05, H - .08], [a + .13, .008, H - .07 - v * .012], [x - .12, .06, -.09 - v * .012], [x - .085, .2, -.1]], stecker(s, 'kabelgrau', x - .021, C + .01 + v * .02, -.09 - v * .016, -1));
  leiste(s, LEISTE[0], LEISTE[2], .2); leitung(s, 'schwarz', [[a + .08, .04, H - .002], [a + .08, .034, H - .03]], [[a + .085, .008, -.15], [a + .1, .02, -.22]], netzstecker(s, LEISTE[0] - .056, LEISTE[2]), .0032);
}
MODELLE.millikanversuch = { baue: aufbau, schatten: [.3] };

// ---------------------------------------------------------------- Rechnen
const vstokes = r => (1 + MIL.A / r) / (6 * PI * MIL.eta * r) / MIL.skt, gewicht = r => 4 / 3 * PI * r ** 3 * MIL.rho * MIL.g, normal = () => sqrt(-2 * Math.log(1 - random())) * cos(2 * PI * random());
export function werteAus(U, t1, t2, skt = 20) { const s = skt * MIL.skt, v1 = s / t1, v2 = t2 ? s / t2 : 0, r0 = sqrt(9 * MIL.eta * v1 / (2 * MIL.rho * MIL.g)), r = sqrt(r0 * r0 + MIL.A ** 2 / 4) - MIL.A / 2; return { r, q: 6 * PI * MIL.eta * r0 * MIL.d * (v1 + v2) / U / (1 + MIL.A / r) ** 1.5 }; }
const ladung = () => { const w = random(); return (w < .1 ? 0 : w < .42 ? 1 : w < .68 ? 2 : w < .85 ? 3 : w < .95 ? 4 : 5) * (random() < .68 ? 1 : -1); };
const SICHT = 23, RAND = 60; // Skalenteile: Radius des Bildes, halber Plattenabstand

class Millikanversuch extends Aufbau {
  titel = 'Millikan-Versuch'; U = 0; uAn = false; tAn = false; t1 = 0; t2 = 0; pol = 1; rasch = 0; tropfen = []; wahl = null; werte = []; muster = []; druck = -1; meldung = ''; B = null;
  constructor(app) {
    super(); this.richteEin(app, { name: 'Millikan-Versuch', kurz: 'Millikan-Versuch', modell: 'millikanversuch', mass: [.84, .4, .56], stamm: FENSTERTISCH, leiste: LEISTE, teile: t => /^Millikan-/.test(t.n) && t.modell !== 'millikanversuch', einzeln: t => /^Millikan-(Gerät|Betriebsgerät|Versuch: Öl)/.test(t.n) }); app.millikan = this;
    this.felder = [
      { art: 'bild', name: 'Blick ins Okular. Klicke ein Tröpfchen an, um es zu verfolgen', b: 340, h: 304, zeichne: (g, b, h) => this.okular(g, b, h), klick: (x, y) => this.waehle(x, y) },
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Schalter U: Spannung an die Platten legen (Leertaste)', text: () => this.uAn ? 'Schalter U aus' : 'Schalter U ein', tun: () => this.schalteU() }, { haupt: true, titel: 'Schalter t: Zeitmessung starten und stoppen (T)', text: () => this.tAn ? 'Schalter t: Stopp' : 'Schalter t: Start', tun: () => this.schalteT() }] },
      { art: 'regler', name: 'Spannung an den Platten', min: 0, max: 600, stufe: 1, sprung: 5, lies: () => this.U, stelle: v => { this.U = v; app.unruhe(); }, text: v => round(v) + ' V' },
      { art: 'werte', liste: [['Uhr 1: Schalter U aus', () => zahl(this.t1, 1) + ' s'], ['Uhr 2: Schalter U ein', () => zahl(this.t2, 1) + ' s']] },
      { art: 'knoepfe', liste: [{ titel: 'Gummiball drücken (O)', text: () => 'Öl einsprühen', tun: () => this.sprueh() }, { titel: 'Anschlüsse am Kondensator vertauschen', text: () => 'Platten umpolen', tun: () => this.polt() }] },
      { art: 'knoepfe', liste: [{ titel: 'U, t₁ und t₂ in die Tabelle übernehmen (M)', text: () => 'Messwert übernehmen', tun: () => this.nimm(), fest: () => this.tAn || this.t1 < 1 || this.U < 20 }, { text: () => 'Letzten Wert löschen', tun: () => { this.werte.pop(); }, fest: () => !this.werte.length }] },
      { art: 'wahl', name: 'Zeit', werte: ['Echtzeit', '3-fach'], lies: () => this.rasch, stelle: i => { this.rasch = i; } },
      { art: 'bild', name: 'Tabelle der letzten Messwerte', b: 340, h: 128, zeichne: (g, b, h) => this.tabelle(g, b, h), wenn: () => this.werte.length > 0 },
      { art: 'bild', name: 'Häufigkeit der gemessenen Ladungen', b: 340, h: 190, zeichne: (g, b, h) => this.histogramm(g, b, h), wenn: () => this.werte.length + this.muster.length > 0 },
      { art: 'knoepfe', liste: [{ titel: 'Simulierte Messwerte einer ganzen Klasse als graue Balken', text: () => this.muster.length ? 'Beispielwerte entfernen' : '60 simulierte Werte ergänzen', tun: () => this.beispiele() }], wenn: () => this.werte.length > 0 },
    ];
    this.extra = { text: () => 'Abbauen', titel: 'Alles zurück in den Schrank', tun: () => this.abbauen() }; this.tasten = { KeyT: () => this.schalteT(), KeyO: () => this.sprueh(), KeyM: () => this.nimm() };
  }
  wissen = '<li><b>So wird gemessen:</b> Lass ein Tröpfchen bei eingeschalteter Spannung langsam steigen. Schalte U aus: Es fällt. An einem Skalenstrich startest du die Zeit, nach 20 Skalenteilen (1 mm) schaltest du U wieder ein, und am ersten Strich stoppst du. Uhr 1 zeigt dann die Fallzeit t₁, Uhr 2 die Steigzeit t₂.</li><li><b>Schwebemethode:</b> Stelle U so ein, dass das Tröpfchen schwebt. Danach genügt die Fallzeit t₁. Warum ist diese Methode ungenauer?</li><li><b>Gute Tröpfchen:</b> Suche kleine, langsame Tröpfchen. Sie tragen nur wenige Elementarladungen, und die Stufen liegen weit auseinander.</li><li><b>Radius:</b> Aus der Fallzeit folgt r₀ = √(9·η·v₁ / (2·ρ·g)). Vergleiche r mit der Wellenlänge des Lichts. Siehst du wirklich das Tröpfchen?</li><li><b>Ladung:</b> Es gilt q₀ = 6π·η·r₀·d·(v₁ + v₂) / U mit d = 6 mm. Weil die Tröpfchen kaum größer sind als die freie Weglänge in Luft, wird die Reibung korrigiert: q = q₀ / (1 + A/r)<sup>1,5</sup> mit A = 0,079 µm.</li><li><b>Auswertung:</b> Miss mindestens zehn Tröpfchen. Welche Ladungen kommen vor, welche nie? Was ist der größte gemeinsame Teiler?</li><li><b>Zittern:</b> Warum bewegen sich die Tröpfchen nicht ganz gleichmäßig?</li>';
  tipp() {
    const T = this.wahl; if (this.meldung && performance.now() < this.bis) return this.meldung; if (!this.strom) return 'Das Terminal führt keinen Strom, die Lampe ist aus. Schalte die Steckdosen am Bedienfeld ein.'; if (!this.tropfen.some(t => abs(t.h) < SICHT)) return this.tropfen.length ? 'Gerade ist kein Tröpfchen im Bild. Warte kurz oder sprühe neues Öl ein.' : 'Drücke den orangen Gummiball: Er sprüht Öltröpfchen zwischen die Platten.';
    if (!T) return this.uAn && this.U > 50 ? 'Einige Tröpfchen kehren jetzt um. Klicke eines an, das sich langsam bewegt.' : 'Das Mikroskop kehrt das Bild um: Die Tröpfchen fallen, im Okular steigen sie. Stelle 400 bis 600 V ein und schalte U ein.'; if (abs(T.h) > SICHT) return 'Dein Tröpfchen hat das Bild verlassen. Hole es mit dem Schalter U zurück oder wähle ein anderes.';
    if (this.tAn) return this.uAn ? 'Uhr 2 läuft. Stoppe mit t, sobald das Tröpfchen wieder am ersten Strich ist.' : 'Uhr 1 läuft. Nach genau 20 Skalenteilen schaltest du U wieder ein, dann läuft Uhr 2.'; if (this.t1 > 1 && this.U >= 20) return this.t2 ? 'Übernimm die Messung in die Tabelle oder wiederhole sie mit demselben Tröpfchen.' : 'Nur die Fallzeit ist gemessen: Das gilt als Schwebemethode, U muss das Tröpfchen vorher in der Schwebe gehalten haben.';
    return this.uAn ? 'Bringe das Tröpfchen an den unteren Rand des Bildes, dann schalte U aus.' : 'Das Tröpfchen fällt. Starte die Zeit mit t, wenn es genau an einem Skalenstrich steht.';
  }

  // ------------------------------------------------------------ Bewegliches
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), S = this.B = {}, [a, b] = NG, [x, z] = GE, an = p => { const q = pult(...p); return [a + q[0], q[1], b + q[2]]; };
    this.tafel ||= leinwand(320, 150, () => {}); S.led = W.eben(new THREE.PlaneGeometry(.044, .023).rotateX(-PI / 2 + A), leuchten({ map: this.tafel }), ...an([...LED, .0006])); this.text = null; S.knopf = W.gruppe(s => knopf(s), ...an(KNOPF)); S.knopf.rotation.order = 'YXZ'; S.halter = new THREE.Group(); S.halter.position.copy(S.knopf.position); S.halter.rotation.x = A; g.add(S.halter); S.halter.add(S.knopf); S.knopf.position.set(0, 0, 0);
    S.hebel = [SU, ST].map(p => [0, 1].map(e => W.gruppe(s => hebel(s, p, e), a, 0, b))); S.spalt = W.eben(new THREE.CylinderGeometry(.0456, .0456, .006, 72, 1, true), leuchten({ color: '#ffe2ad' }), x, C, z); S.glanz = W.punkt(.12, '#ffce86', x + sin(BLICKW) * .05, C, z + cos(BLICKW) * .05); S.glanz.material.opacity = .5; S.ball = W.gruppe(s => ball(s), x + BALL[0], BALL[1], z + BALL[2]);
    this.griff(g, [.09, .06, .08], [x + BALL[0], .03, z + BALL[2]], () => 'Öl einsprühen', () => this.sprueh()); const u = an(SU), t = an(ST); this.griff(g, [.03, .03, .035], [u[0], u[1] + .008, u[2]], () => 'Schalter U umlegen', () => this.schalteU()); this.griff(g, [.03, .03, .035], [t[0], t[1] + .008, t[2]], () => 'Schalter t umlegen', () => this.schalteT()); this.griff(g, [.12, .09, .06], [x - .06, C, z - .01], () => 'Platten umpolen', () => this.polt());
  }
  zeige(dt) {
    const S = this.B, an = this.strom; let neu = false; const t = an ? String(round(this.U)) : ''; if (t !== this.text) { this.text = t; neu = true; const g = this.tafel.image.getContext('2d'); g.fillStyle = '#2a0b10'; g.fillRect(0, 0, 320, 150); if (t) sieben(g, t.padStart(3, ' '), 50, 122, 96, '#ff3b46', 'rgba(255,60,70,.07)'); this.tafel.needsUpdate = true; }
    const w = 2.36 - this.U / 600 * 4.71; if (abs(S.knopf.rotation.y - w) > 1e-3) { S.knopf.rotation.y = w; neu = true; } const key = [this.uAn, this.tAn, an].join(); if (key !== this.key) { this.key = key; neu = true; for (const [i, v] of [this.uAn, this.tAn].entries()) { S.hebel[i][0].visible = !v; S.hebel[i][1].visible = v; } S.spalt.visible = S.glanz.visible = an; }
    if (this.druck >= 0) { this.druck += dt; const e = this.druck < .5 ? sin(this.druck / .5 * PI) : 0; S.ball.scale.set(1, 1 - .45 * e, 1 + .2 * e); S.ball.position.y = BALL[1] * (1 - .45 * e); if (this.druck >= .5) this.druck = -1; neu = true; } return neu;
  }

  // ------------------------------------------------------------ Bedienen und rechnen
  beginne() { Object.assign(this, { U: 0, uAn: false, tAn: false, t1: 0, t2: 0, pol: 1, rasch: 0, tropfen: [], wahl: null, werte: [], muster: [], druck: -1, key: '', text: null, meldung: '' }); }
  melde(t, s = 5) { this.meldung = t; this.bis = performance.now() + s * 1000; }
  schalteU() { this.uAn = !this.uAn; Ton.rad(); this.app.unruhe(); }
  schalteT() { this.tAn = !this.tAn; if (this.tAn) this.t1 = this.t2 = 0; Ton.rad(); this.app.unruhe(); }
  polt() { this.pol *= -1; Ton.rad(); this.melde('Die Anschlüsse am Kondensator sind vertauscht: Jetzt steigen die Tröpfchen mit der anderen Ladung.'); this.app.unruhe(); }
  leer(an) { if (an) this.schalteU(); }
  sprueh() { if (this.druck >= 0) return; this.druck = 0; Ton.zischt?.(); this.tropfen = this.tropfen.filter(t => t === this.wahl || abs(t.h) < 40).slice(-14); if (this.wahl && !this.tropfen.includes(this.wahl)) this.tropfen.push(this.wahl); for (let i = 0; i < 26; i++) { const r = (.42 + .42 * random() ** 1.3) * 1e-6; this.tropfen.push({ r, n: ladung(), x: (random() - .5) * 42, h: -12 + random() * 60, da: -random() * 1.2, dx: (random() - .5) * .05 }); } this.app.unruhe(); }
  tempo(t) { const U = this.uAn && this.strom ? this.U : 0; return (t.n * this.pol * MIL.e * U / MIL.d - gewicht(t.r)) * vstokes(t.r); } // Skalenteile je Sekunde, nach oben positiv
  waehle(x, y) { let best = null, d = 20; for (const t of this.tropfen) { const [a, b] = this.ort(t), l = Math.hypot(a - x, b - y); if (t.da > 0 && l < d) { d = l; best = t; } } if (best) { this.wahl = best; this.tAn = false; this.t1 = this.t2 = 0; } }
  nimm() {
    if (this.tAn || this.t1 < 1 || this.U < 20) return; const w = { U: this.U, t1: this.t1, t2: this.t2, ...werteAus(this.U, this.t1, this.t2) }; this.werte.push(w); this.t1 = this.t2 = 0; this.melde(`Eingetragen: q = ${zahl(w.q * 1e19, 2)} · 10⁻¹⁹ C. Miss dasselbe Tröpfchen noch einmal oder klicke ein anderes an.`, 6);
  }
  beispiele() { this.muster = this.muster.length ? [] : reihe(60).map(() => { let n = 0; while (!n) n = abs(ladung()); return n * MIL.e * (1 + .035 * normal()); }); }
  blick() { return { mitte: this.welt(-.09, .15, .03), w: this.t.ort.g, a: .1, b: .5, breite: .72, hoch: .46, von: .45 }; }
  rechne(dt) {
    const T = dt * (this.rasch ? 3 : 1); if (this.tAn) this[this.uAn ? 't2' : 't1'] += T; for (const t of this.tropfen) { if (t.da < 1) { t.da += dt * 1.6; if (t.da < 0) continue; } const D = 1.38e-23 * 293 * vstokes(t.r) / MIL.skt, s = sqrt(2 * D * T); t.h += this.tempo(t) * T + normal() * s; t.x += t.dx * T + normal() * s; } // Brownsche Bewegung: D = k·T·Beweglichkeit
    this.tropfen = this.tropfen.filter(t => abs(t.h) < RAND && abs(t.x) < 34); if (this.wahl && !this.tropfen.includes(this.wahl)) { this.wahl = null; this.tAn = false; this.melde('Das Tröpfchen ist an einer Platte gelandet. Wähle ein neues.'); }
  }

  // ------------------------------------------------------------ Bilder im Bedienfeld
  ort(t) { return [170 + t.x * 6.3, 152 + t.h * 6.3]; } // umgekehrtes Bild: oben im Raum ist unten im Okular
  okular(g, b, h) {
    const x = 170, y = 152, R = 146, p = 6.3, an = this.strom; g.fillStyle = '#0a0b0c'; g.fillRect(0, 0, b, h); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); if (an) { const v = g.createRadialGradient(x - 20, y, 10, x, y, R); v.addColorStop(0, '#4a3c26'); v.addColorStop(.7, '#2c2519'); v.addColorStop(1, '#16130e'); g.fillStyle = v; g.fillRect(0, 0, b, h); }
    if (an) { g.globalCompositeOperation = 'lighter'; for (const t of this.tropfen) { if (t.da <= 0) continue; const [a, c] = this.ort(t); if (Math.hypot(a - x, c - y) > R + 8) continue; const r = 1.1 + (t.r * 1e6 - .4) * 3.2, e = klemm(t.da, 0, 1) * (.55 + (t.r * 1e6 - .4)), v = g.createRadialGradient(a, c, 0, a, c, r * 3); v.addColorStop(0, `rgba(255,248,225,${Math.min(1, e + .25)})`); v.addColorStop(.35, `rgba(255,236,190,${e * .75})`); v.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = v; g.beginPath(); g.arc(a, c, r * 3, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    // Okularmikrometer
    g.strokeStyle = an ? 'rgba(8,8,8,.92)' : 'rgba(120,120,120,.25)'; g.lineWidth = 1.3; strich(g, x, y - 20 * p, x, y + 20 * p); for (let i = 0; i <= 40; i++) { const Y = y + (i - 20) * p, l = i % 10 ? i % 5 ? 6 : 10 : 15; strich(g, x - l, Y, x + l, Y); if (i % 10 === 0 && an) schrift(g, String(i), x + 28, Y, 13, 'rgba(235,225,200,.75)', 500); }
    const T = this.wahl; if (T && an) { const [a, c] = this.ort(T); g.strokeStyle = '#ffb84d'; g.lineWidth = 1.4; g.beginPath(); g.arc(a, c, 11, 0, 7); g.stroke(); } g.restore(); g.strokeStyle = '#33373b'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R + 1, 0, 7); g.stroke(); schrift(g, '1 Skt = 0,05 mm', b - 8, h - 10, 11, '#9a9d9a', 500, 'right');
    if (T && an && abs(T.h) > SICHT) schrift(g, T.h > 0 ? '▼' : '▲', x + 70, T.h > 0 ? y + 112 : y - 112, 18, '#ffb84d', 700);
  }
  tabelle(g, b, h) {
    g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); const S = [26, 78, 134, 190, 246, 326], W = this.werte, n = Math.max(0, W.length - 5); ['Nr.', 'U in V', 't₁ in s', 't₂ in s', 'r in µm', 'q in 10⁻¹⁹ C'].forEach((t, i) => schrift(g, t, S[i], 14, 11, '#b9bcb8', 500, 'right')); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; strich(g, 8, 25, b - 8, 25);
    W.slice(n).forEach((w, i) => [String(n + i + 1), String(round(w.U)), zahl(w.t1, 1), w.t2 ? zahl(w.t2, 1) : 'schwebt', zahl(w.r * 1e6, 2), zahl(w.q * 1e19, 2)].forEach((t, j) => schrift(g, t, S[j], 38 + i * 19, 12.5, '#eceeec', 500, 'right')));
  }
  histogramm(g, b, h) { // Balkenbreite 0,08 · 10⁻¹⁹ C (0,05 e wie im Handblatt)
    const br = .08, bis = 9, x0 = 28, x1 = b - 10, y0 = h - 28, y1 = 34, X = q => x0 + (x1 - x0) * q / bis, K = new Map(), leg = (l, i) => l.forEach(q => { const k = Math.floor(q * 1e19 / br); if (k < bis / br) { K.has(k) || K.set(k, [0, 0]); K.get(k)[i]++; } }); leg(this.muster, 0); leg(this.werte.map(w => w.q), 1); const hoch = Math.max(4, ...[...K.values()].map(v => v[0] + v[1])), Y = n => y0 - (y0 - y1) * n / hoch, st = hoch > 8 ? 4 : hoch > 4 ? 2 : 1;
    g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); g.lineWidth = 1; for (let n = 0; n <= hoch; n += st) { g.strokeStyle = n ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, x0, Y(n), x1, Y(n)); schrift(g, String(n), x0 - 7, Y(n), 11, '#b9bcb8', 500, 'right'); } for (let q = 0; q <= bis; q++) schrift(g, String(q), X(q), y0 + 10, 11, '#b9bcb8', 500);
    const w = Math.max(2, X(br) - X(0) - .6); for (const [k, [m, e]] of K) { g.fillStyle = '#8d949a'; g.fillRect(X(k * br), Y(m), w, y0 - Y(m)); g.fillStyle = '#ffb84d'; g.fillRect(X(k * br), Y(m + e), w, Y(m) - Y(m + e)); } schrift(g, 'q in 10⁻¹⁹ C', x1, h - 7, 11, '#b9bcb8', 500, 'right'); schrift(g, 'Anzahl', 8, 12, 11, '#b9bcb8', 500, 'left'); let x = 78; for (const [t, f, da] of [['eigene Messwerte', '#ffb84d', 1], ['simulierte Beispielwerte', '#8d949a', this.muster.length]]) if (da) { g.fillStyle = f; g.fillRect(x, 8, 8, 8); schrift(g, t, x + 13, 12, 11, '#b9bcb8', 500, 'left'); x += 122; }
  }
  schritt(dt) { const neu = this.pflege(dt); if (neu === null) return false; if (this.app.geraeteplatz.geraet === this || this.tAn) this.rechne(Math.min(dt, .1)); return (this.zeige(dt) || neu) && this.app.steuerung.raum === this.raum; }
}
let versuch = null;
export function baueMillikan(app) { versuch = new Millikanversuch(app); }
export const millikanSchritt = dt => versuch?.schritt(dt) || false;
