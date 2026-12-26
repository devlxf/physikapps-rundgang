// Hallwachs-Versuch: UV-Licht löst Elektronen aus einer Zinkplatte
// (Fotos aus 111_Quantenmechanik/01_Hallwachs). In der geführten Tour steht er in A315
// auf dem Tisch neben dem Drehteller, sonst mit V an diesem Tisch oder an einem der Teile
// aufbauen: Quecksilberdampflampe und ihre Spannungsquelle (A316), Zinkplatte (A316),
// Holzklötze (A315), Isolatoren und Plexiglasscheiben (A313), Stativmaterial (A315).
//
// q: Ladung der Platte, 1 = voll bei 9 kV. Negativ geladen verliert sie unter UV ihre
// Elektronen, positiv geladen nicht. Plexiglas lässt sichtbares Licht durch, UV nicht.
// Eine frisch geschmirgelte Platte wirkt gut, eine angelaufene kaum (eta).
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { Sammler } from './bau.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, strich, lichtfleck, reihe, seiten, bild, tief, quer, ring, drehteil } from './nachbau.js';
import { sieben } from './roehre.js';
import { Aufbau, stecker, leitung, buchse, drehknopf, leiste, netzstecker, front, leuchten, schein, klemm, zahl, weich } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const PI = Math.PI, GRAD = PI / 180, { sin, cos, exp, abs, round, hypot } = Math;
const LA = { x: -.5, y: .315, r: .037, h: .155 }, PX = { x: -.355, y: .3, b: .3 }, RE = { x: -.245, y: .3 }, EL = { x: -.125, y: .088 }, ZP = { b: .13, h: .2, y: .295 }, HG = { x: .17, z: -.115 }, HV = { x: .465, z: -.115 }, ST = { x: .035, z: .2, y: .205 }, TUCH = { x: .175, z: .17 }, LEISTE = [.32, .036, -.286], VOLL = 62 * GRAD, T = .0028; // Lage der Teile; VOLL: Ausschlag bei 9 kV

function dreibein(s, x, z, w) { // Stativfuß aus Guss mit drei Armen und Feststellschraube
  s.zyl('hammer', .018, .042, x, .028, z, { n: 26, r2: .015 }); for (const a of [0, 2.094, 4.189]) { const c = cos(a + w), d = sin(a + w); s.kasten('hammer', .068, .017, .019, x + c * .038, .021, z + d * .038, 0, -a - w).zyl('hammer', .012, .024, x + c * .072, .012, z + d * .072, { n: 20 }); } s.zyl('metall', .0026, .03, x + cos(w + 1) * .026, .036, z + sin(w + 1) * .026, { rx: PI / 2, rz: w + 1 - PI / 2, n: 10 });
}
function muffe(s, x, y, z) { s.kasten('metall', .02, .024, .024, x, y, z).zyl('metall', .0022, .026, x, y + .004, z + .022, { ...tief, n: 10 }).kasten('messing', .003, .009, .013, x, y + .004, z + .036).zyl('metall', .0022, .024, x + .02, y - .004, z, { ...quer, n: 10 }); }
export function lampe(s, x, y, z, stiel = true) { // Gehäuse der Hg-Lampe, Hals nach unten, Fenster nach rechts
  const { r, h } = LA; if (stiel) s.zyl('lampenschwarz', .014, .03, x, y - h / 2 - .03, z, { n: 26 }).zyl('chrom', .0062, .1, x, y - h / 2 - .09, z, { n: 20 }); s.zyl('lampenschwarz', r, h, x, y, z, { n: 44 }).zyl('lampenschwarz', r, .006, x, y + h / 2 + .003, z, { r2: r * .9, n: 44 }).zyl('lampenschwarz', r * .55, .016, x, y - h / 2 - .008, z, { r2: r, n: 44 }); ring(s, 'anthrazit', .0165, .0022, x + r - .0006, y + .012, z, 0, PI / 2); bild(s, 'heiss', .054, .054, x, y + h / 2 + .0066, z, -PI / 2, 0, -PI / 2);
}
export function quelle(s, x, z) { // Spannungsquelle der Lampe: hellgraues Gehäuse mit Griff und orangem Schalter
  const F = z + .1255; s.kasten('geraetelicht', .2, .225, .25, x, .1175, z).kasten('hellgrau', .206, .231, .006, x, .1175, z + .122).dazu('hgfront', new THREE.PlaneGeometry(.196, .2265), x, .1175, F); s.kasten('ledaus', .012, .017, .003, x - .0745, .2 + .004, F).kasten('schwarz', .02, .012, .13, x, .247, z).kasten('schwarz', .02, .02, .016, x, .236, z + .062).kasten('schwarz', .02, .02, .016, x, .236, z - .062); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .008, .006, x + v * .08, .003, z + w * .1, { n: 14 }); for (let i = 0; i < 12; i++) s.kasten('schwarz', .003, .0012, .02, x - .07 + i * .0127, .2305, z - .1);
}
export function sondenhalter(s, x, z) { // Ständer für die Hochspannungssonde
  s.zyl('geraetelicht', .029, .044, x, .022, z, { n: 36 }).kasten('anthrazit', .013, .02, .06, x, .0355, z).zyl('metall', .003, .03, x - .034, .024, z, { ...quer, n: 12 }).zyl('schwarz', .0115, .014, x - .054, .024, z, { ...quer, n: 10 }).zyl('anthrazit', .0058, .19, x, .125, z, { n: 20 }); for (let i = 0; i < 6; i++) s.zyl('schwarz', .0018, .0122, x, .08 + i * .024, z, { ...quer, n: 8 });
}
export const sonde = s => s.zyl('metall', .0014, .022, .011, 0, 0, { ...quer, n: 10 }).zyl('schwarz', .0042, .03, .034, 0, 0, { rz: PI / 2, r2: .0032, n: 18 }).zyl('schwarz', .0135, .003, .05, 0, 0, { ...quer, n: 28 }).zyl('schwarz', .0072, .08, .092, 0, 0, { ...quer, n: 22 }).zyl('schwarz', .0052, .02, .141, 0, 0, { rz: -PI / 2, r2: .0036, n: 18 }); // Spitze im Ursprung, Griff nach +x
neueMaterialien({
  lampenschwarz: { color: '#1b1b1d', roughness: .5, metalness: .25 }, hvblau: { color: '#25284a', roughness: .45 }, geraetelicht: { color: '#dcdcd6', roughness: .45 }, isolierweiss: { color: '#e9eae4', roughness: .42 }, klotz: { map: 'holz', color: '#a88a66', roughness: .8 }, schmirgel: { color: '#3b3a3b', roughness: 1, side: THREE.DoubleSide }, zinkplatte: { color: '#9a9fa3', roughness: .5, metalness: .55, side: THREE.DoubleSide }, erdgelb: { color: '#cfd02a', roughness: .42 }, magnetgrau: { color: '#566069', roughness: .5, metalness: .3 },
  heiss: flaeche(256, 256, '#1b1b1d', g => { g.fillStyle = '#e6c012'; g.beginPath(); g.moveTo(128, 40); g.lineTo(212, 186); g.lineTo(44, 186); g.closePath(); g.fill(); g.strokeStyle = '#17171a'; g.lineWidth = 8; for (const x of [104, 128, 152]) { g.beginPath(); g.moveTo(x, 150); g.bezierCurveTo(x - 16, 132, x + 16, 118, x, 98); g.stroke(); } strich(g, 84, 166, 172, 166); schrift(g, 'HEISS', 128, 214, 26, '#e6c012', 700); }),
  hgfront: front(760, 880, '#8f9dab', [], (g, b, h) => { g.fillStyle = '#d9dad5'; g.fillRect(0, h - 130, b, 130); g.fillStyle = '#17181b'; g.beginPath(); g.roundRect(50, 46, 84, 118, 8); g.fill(); g.strokeStyle = '#1e2226'; g.lineWidth = 5; g.strokeRect(230, 330, 300, 170); g.fillStyle = '#8f9dab'; g.fillRect(272, 306, 216, 48); g.beginPath(); g.roundRect(278, 312, 204, 36, 16); g.stroke(); for (const x of [306, 454]) { g.beginPath(); g.arc(x, 330, 5, 0, 7); g.fillStyle = '#1e2226'; g.fill(); } }),
  hvfront: front(880, 560, '#e8e9e8', [['HOCHSPANNUNG  0 … 25 kV', 250, 40, 27], ['kV', 408, 124, 62, '#1d2024', 700], ['+', 742, 262, 40], ['−', 742, 372, 44], ['max. 0,5 mA', 610, 520, 24]], g => { g.fillStyle = '#2a0b10'; g.fillRect(66, 74, 274, 100); g.strokeStyle = '#1d2024'; g.lineWidth = 9; g.beginPath(); g.arc(170, 360, 92, PI * .9, PI * 1.9); g.stroke(); g.fillStyle = '#1d2024'; g.beginPath(); g.moveTo(790, 60); g.lineTo(752, 128); g.lineTo(778, 128); g.lineTo(758, 184); g.lineTo(808, 108); g.lineTo(782, 108); g.lineTo(806, 60); g.closePath(); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(74, 510); g.lineTo(102, 462); g.lineTo(130, 510); g.closePath(); g.stroke(); schrift(g, '!', 102, 494, 28); }),
  elektroskala: flaeche(512, 512, '#8d9492', (g, b) => { const m = b / 2; g.strokeStyle = '#15181a'; g.lineWidth = 4; g.beginPath(); g.arc(m, m, 208, -PI / 2, -PI / 2 + VOLL * 1.12); g.stroke(); for (let i = 0; i <= 11; i++) { const a = -PI / 2 + i / 10 * VOLL, k = i % 5 ? 16 : 30; g.lineWidth = i % 5 ? 4 : 7; strich(g, m + cos(a) * 208, m + sin(a) * 208, m + cos(a) * (208 - k), m + sin(a) * (208 - k)); if (i % 5 === 0) schrift(g, i, m + cos(a) * 158, m + sin(a) * 158, 34, '#15181a', 700); } }),
});

// ---------------------------------------------------------------- Aufbau auf dem Tisch
function aufbau(s) {
  // Lampe am Stativ
  dreibein(s, LA.x, 0, 2.5); s.zyl('chrom', .006, .17, LA.x, .095, 0, { n: 20 }); lampe(s, LA.x, LA.y, 0); muffe(s, LA.x - .002, .158, 0);
  // Stative für die Plexiglasscheibe
  for (const v of seiten) { const z = v * .205; dreibein(s, PX.x - .028, z, v * .9); s.zyl('chrom', .0058, .46, PX.x - .028, .25, z, { n: 18 }); muffe(s, PX.x - .028, .36, z); s.zyl('metall', .003, .05, PX.x - .01, .36, z - v * .03, { ...tief, n: 12 }).kasten('metall', .02, .016, .012, PX.x, .36, z - v * .05).zyl('metall', .002, .024, PX.x + .012, .36, z - v * .05, { ...quer, n: 10 }); }
  // Holzklötze, Magnetfuß, Isolator, Ringelektrode
  s.kasten('klotz', .085, .046, .13, RE.x, .0235, 0).kasten('klotz', .082, .046, .125, RE.x - .002, .07, .002, 0, .03).kasten('magnetgrau', .044, .046, .044, RE.x, .116, 0).kasten('schwarz', .02, .012, .046, RE.x, .098, 0).zyl('schwarz', .008, .014, RE.x + .03, .117, 0, { ...quer, n: 18 }).zyl('isolierweiss', .0125, .052, RE.x, .165, 0, { r2: .011, n: 28 }).zyl('chrom', .0052, .032, RE.x, .206, 0, { n: 20 }).zyl('metall', .0015, .05, RE.x, .24, 0, { n: 8 });
  s.rohr('metall', reihe(97).map(i => { const a = i / 96 * 8 * PI - PI / 2, r = .006 + i / 96 * .04; return [RE.x, RE.y + sin(a) * r, cos(a) * r]; }), .0009, 6);
  // Elektroskop: schwarzer Kasten mit Glas, Skala an der Rückwand, Stab für die Platte
  { const x = EL.x, y = EL.y, B = .15, H = .14, D = .075; s.kasten('hammer', B + .03, .018, D + .035, x, .009, 0); for (const v of seiten) { s.kasten('schwarz', .005, H, D, x + v * (B / 2 - .0025), y, 0).kasten('schwarz', B, .005, D, x, y + v * (H / 2 - .0025), 0); s.zyl('messing', .0035, .002, x + v * (B / 2 + .0005), y, 0, { ...quer, n: 12 }); } s.kasten('schwarz', B - .01, H - .01, .003, x, y, -D / 2 + .002).dazu('elektroskala', new THREE.PlaneGeometry(B - .012, H - .012), x, y, -D / 2 + .0042).kasten('glas', B - .01, H - .01, .002, x, y, D / 2 - .003); s.zyl('isolierweiss', .0085, .012, x, y + H / 2 + .005, 0, { n: 24 }).zyl('schwarz', .0068, .024, x, y + H / 2 + .02, 0, { n: 24 }).zyl('chrom', .003, .034, x, y + H / 2 + .036, 0, { n: 14 }).kasten('chrom', .008, .012, .014, x, y + H / 2 + .048, 0); s.zyl('metall', .002, .06, x, y + .034, .002, { n: 10 }).kasten('papier', .005, .108, .0012, x, y, .001); }
  // Spannungsquelle der Lampe
  quelle(s, HG.x, HG.z); { const { x, z } = HG, F = z + .1255; s.zyl('schwarz', .0155, .03, x + .004, .075, F + .014, { ...tief, n: 26 }).zyl('hellgrau', .0125, .02, x + .004, .075, F + .036, { ...tief, n: 22 }).zyl('schwarz', .0145, .02, x + .004, .075, F + .052, { ...tief, n: 22, r2: .011 }); leitung(s, 'schwarz', [[x + .004, .075, F + .06], [x + .004, .07, F + .075]], [[x - .02, .012, .12], [x - .1, .0045, .12], [-.03, .0045, .02], [-.09, .0045, -.13], [-.3, .0045, -.13], [-.44, .0045, -.06], [LA.x + .03, .06, -.03]], [[LA.x + .004, LA.y - .142, -.012], [LA.x + .012, LA.y - .16, -.02]], .0038); }
  // Hochspannungsgerät
  { const { x, z } = HV, F = z + .1305; s.kasten('geraetelicht', .22, .09, .24, x, .055, z).kasten('hvblau', .23, .05, .255, x, .127, z).kasten('hvblau', .23, .012, .255, x, .012, z).dazu('hvfront', new THREE.PlaneGeometry(.218, .139), x, .083, F); s.kasten('hvblau', .224, .145, .012, x, .083, z + .1238); for (let i = 0; i < 13; i++) for (const w of seiten) s.kasten('schwarz', .003, .0014, .034, x - .06 + i * .01, .1523, z + w * .07); s.kasten('schwarz', .13, .004, .02, x, .154, z); drehknopf(s, x - .067, .064, F, .0165); buchse(s, 'erdgelb', x - .008, .05, F); buchse(s, 'schwarz', x + .096, .088, F); buchse(s, 'schwarz', x + .096, .058, F); }
  // Halter für die Sonde
  sondenhalter(s, ST.x, ST.z);
  // Erdung der Ringelektrode am Gehäuse des Elektroskops
  leitung(s, 'erdgelb', [[RE.x + .004, .212, .006], [RE.x + .012, .212, .03]], [[RE.x + .03, .12, .085], [RE.x + .055, .03, .09], [-.16, .024, .08]], [[-.19, .024, .044], [-.186, .02, .062]]);
  leiste(s, LEISTE[0], LEISTE[2], .26); for (const [a, x1] of [[HG, .247], [HV, .393]]) leitung(s, 'schwarz', [[a.x, .04, a.z - .125], [a.x, .035, a.z - .14]], [[(a.x + x1) / 2, .05, -.282]], netzstecker(s, x1, LEISTE[2]), .0032);
}
MODELLE.hallwachs = { baue: aufbau, schatten: [.24] };
// Einzelne Teile aus den Schränken
MODELLE.quecksilberlampe = { baue: s => { const A = s.basis.clone(); s.basis.makeRotationZ(PI / 2).setPosition(LA.y - .03, LA.r + .001, 0); lampe(s, 0, LA.y, 0); s.basis = A; s.zyl('schwarz', .0145, .045, .02, .0155, .1, { ...quer, n: 22 }).rohr('schwarz', [[.17, .036, .01], [.2, .012, .03], [.19, .004, .09], [.12, .004, .13], [.04, .004, .09], [.0, .006, .06], [-.05, .004, .08], [-.05, .008, .1], [-.003, .0155, .1]], .0036, 8, 7); }, schatten: [.4] };
MODELLE.quecksilbernetz = { baue: s => { quelle(s, 0, 0); leitung(s, 'schwarz', [[-.03, .05, -.125], [-.03, .045, -.15]], [[.0, .004, -.19], [.09, .004, -.2], [.12, .004, -.14], [.05, .008, -.15]], [[.17, .0145, -.02], [.17, .0145, -.05]], .0034); s.zyl('schwarz', .0145, .045, .17, .0155, .0, { ...tief, n: 22 }); }, schatten: [.4] };
MODELLE.plexiglas = { baue: s => { for (const [y, w] of [[.003, 0], [.009, .02]]) s.kasten('acryl', .3, .005, .3, 0, y, 0, 0, w); for (const v of seiten) for (const [y, w] of [[.003, 0], [.009, .02]]) s.kasten('glasrand', .3, .005, .0012, sin(w) * v * .15, y, v * .15, 0, w).kasten('glasrand', .0012, .005, .3, v * .15, y, 0, 0, w); }, schatten: [.12] };

const FARBE = { uv: ['mit UV', '#5fe3e6'], dunkel: ['ohne Licht', '#c9ccce'], glas: ['mit Plexiglas', '#ffd166'], matt: ['angelaufen', '#c7a17a'], plus: ['positiv, UV', '#ff7a6b'] };
class Hallwachsversuch extends Aufbau {
  titel = 'Hallwachs-Versuch'; q = 0; plus = false; U = 9; lampeAn = false; warm = 0; eta = .16; scheibe = 1; davor = true; lade = -1; reibe = -1; uhr = 0; stoppt = false; werte = []; reihe = 0; winkel = 0; text = ''; film = null; B = null; blitz = 0;
  constructor(app) {
    super(); const mein = /\(Hallwachs-Versuch\)/; this.richteEin(app, { name: 'Hallwachs-Versuch', kurz: 'Hallwachs-Versuch', modell: 'hallwachs', mass: [1.16, .49, .62], stamm: ['A315', 5.42, 13.74], leiste: LEISTE, teile: t => mein.test(t.n), einzeln: t => ['quecksilberlampe', 'quecksilbernetz', 'plexiglas'].includes(t.modell) || /^Hochspannungsnetzgerät 0…25 kV/.test(t.n) }); app.hallwachs = this;
    this.felder = [
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Zinkplatte mit der Sonde berühren (Leertaste)', text: () => 'Platte aufladen', tun: () => this.ladeAuf(), fest: () => this.lade >= 0 || this.reibe >= 0 }, { titel: 'Ladung abfließen lassen (E)', text: () => 'Platte erden', tun: () => this.erde() }] },
      { art: 'wahl', name: 'Ladung der Platte', werte: ['negativ', 'positiv'], lies: () => this.plus ? 1 : 0, stelle: i => this.pole(!!i), fest: () => this.lade >= 0 },
      { art: 'regler', name: 'Hochspannung', min: 0, max: 10, stufe: .5, lies: () => this.U, stelle: v => { this.U = v; }, text: v => zahl(v, 1) + ' kV' },
      { art: 'knoepfe', liste: [{ titel: 'Quecksilberdampflampe (L)', text: () => this.lampeAn ? 'Lampe aus' : 'Lampe ein', tun: () => this.schalte() }, { titel: 'Plexiglasscheibe (P)', text: () => this.davor ? 'Plexiglas wegnehmen' : 'Plexiglas einsetzen', tun: () => this.stelleScheibe() }, { titel: 'Mit Schmirgelleinen blank reiben (R)', text: () => 'Zink schmirgeln', tun: () => this.schmirgle(), fest: () => this.reibe >= 0 || this.lade >= 0 }] },
      { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr, 1) + ' s'], ['Notierte Messwerte', () => String(this.werte.length)]] },
      { art: 'knoepfe', liste: [{ text: () => 'Ausschlag notieren', titel: 'Stoppuhr und Elektroskop ablesen (M)', tun: () => this.notiere(), fest: () => !this.stoppt }, { text: () => 'Tabelle leeren', tun: () => { this.werte = []; }, fest: () => !this.werte.length }] },
      { art: 'bild', name: 'Ausschlag des Elektroskops über der Zeit', b: 340, h: 200, zeichne: (g, b, h) => this.diagramm(g, b, h), wenn: () => this.werte.length > 0 },
    ];
    this.extra = { text: () => 'Abbauen', titel: 'Alles zurück in die Schränke', tun: () => this.abbauen() }; this.tasten = { KeyE: () => this.erde(), KeyL: () => this.schalte(), KeyP: () => this.stelleScheibe(), KeyR: () => this.schmirgle(), KeyM: () => this.notiere() };
  }
  wissen = '<li><b>Negativ geladen:</b> Lade die Platte auf und beleuchte sie. Wie schnell geht der Zeiger zurück, und wie schnell ohne Licht?</li><li><b>Positiv geladen:</b> Wiederhole den Versuch mit positiver Ladung. Was ändert sich, und was folgt daraus für das Vorzeichen der Teilchen, die das Licht herauslöst?</li><li><b>Plexiglas:</b> Die Scheibe lässt das sichtbare Licht der Lampe durch, das ultraviolette nicht. Auf welchen Teil kommt es also an?</li><li><b>Oberfläche:</b> Zink überzieht sich an der Luft mit Oxid. Vergleiche die Platte vor und nach dem Schmirgeln.</li><li><b>Mehr Licht oder kurzwelligeres Licht?</b> Helles sichtbares Licht löst keine Elektronen aus dem Zink, schwaches UV-Licht schon. Mit Wellen allein lässt sich das nicht erklären: ein Hinweis auf Photonen mit der Energie <i>E</i> = <i>h</i> · <i>f</i>.</li>';
  tipp() {
    if (this.anschluss && this.steck === 1 && !this.anschluss.S.ein) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (this.eta < .5) return 'Die Zinkplatte ist angelaufen. Reibe sie zuerst mit dem Schmirgelleinen blank.'; if (!this.lampeAn) return abs(this.q) < .1 ? 'Lade die Platte auf und beobachte den Zeiger zuerst ohne Licht.' : 'Hält die Platte ihre Ladung? Schalte jetzt die Quecksilberdampflampe ein.';
    if (abs(this.q) < .08) return this.plus ? 'Lade die Platte auf. Die Stoppuhr läuft los, sobald die Sonde die Platte verlässt.' : 'Die Platte ist entladen. Lade sie neu und ändere etwas: Plexiglas, Vorzeichen oder Oberfläche.'; if (this.davor) return 'Das Licht scheint durch das Plexiglas auf die Platte. Bewegt sich der Zeiger? Nimm die Scheibe dann weg.'; return this.plus ? 'Die Lampe leuchtet auf die positive Platte. Warum bleibt der Zeiger stehen?' : 'Notiere in kurzen Abständen den Ausschlag (M).';
  }

  // ------------------------------------------------------------ Bewegliches
  baueTeile(g, k, raum) {
    const S = this.B = {}, gruppe = (fn, x, y, z) => { const s = new Sammler(raum), h = new THREE.Group(); fn(s); s.fertig(h, n => mat(n + '~', raum)); h.position.set(x, y, z); g.add(h); k.userData.netze.push(...h.children); for (const n of h.children) { n.userData.klar = n.material.opacity < 1; if (n.userData.klar) n.renderOrder = 2; } return h; }, eben = (geo, m, x, y, z) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.raycast = () => {}; g.add(n); return n; };
    S.scheibe = gruppe(s => { s.kasten('acryl', .005, PX.b, PX.b, 0, 0, 0); for (const v of seiten) s.kasten('glasrand', .0056, .0014, PX.b, 0, v * PX.b / 2, 0).kasten('glasrand', .0056, PX.b, .0014, 0, 0, v * PX.b / 2); }, 0, 0, 0);
    S.sonde = gruppe(sonde, 0, 0, 0);
    S.tuch = gruppe(s => { const f = new THREE.Shape([[-.06, -.05], [-.005, -.054], [.058, -.05], [.061, .02], [.055, .054], [-.02, .056], [-.028, .049], [-.058, .05]].map(p => new THREE.Vector2(...p))); s.dazu('schmirgel', new THREE.ExtrudeGeometry(f, { depth: .0016, bevelEnabled: false }).rotateX(-PI / 2)); }, 0, 0, 0);
    S.platte = gruppe(s => s.kasten('zinkplatte', .0018, ZP.h, ZP.b, 0, 0, 0), EL.x, ZP.y, 0); S.zeiger = gruppe(s => s.kasten('folienweiss', .0062, .1, .0012, 0, 0, 0).zyl('messing', .004, .004, 0, 0, .001, { ...tief, n: 16 }), EL.x, EL.y, .008);
    // rote Brücke von der Erdbuchse zum anderen Pol, je nach Vorzeichen
    const F = HV.z + .136, bruecke = y => gruppe(s => leitung(s, 'kabelrot', stecker(s, 'schwarz', HV.x - .008, .05, F), [[HV.x + .0, T, .1], [HV.x + .05, T, .15], [HV.x + .1, T, .1]], stecker(s, 'schwarz', HV.x + .096, y, F)), 0, 0, 0); S.bruecken = [bruecke(.088), bruecke(.058)]; S.anschluss = [.058, .088].map(y => gruppe(s => stecker(s, 'schwarz', HV.x + .096, y, F, 0, .0056), 0, 0, 0));
    S.kabel = new THREE.Mesh(new THREE.BufferGeometry(), mat('schwarz~', raum)); S.kabel.name = 'schwarz'; S.kabel.raycast = () => {}; g.add(S.kabel); k.userData.netze.push(S.kabel); this.kabelkey = '';
    this.tafel ||= leinwand(400, 140, () => {}); S.zahl = eben(new THREE.PlaneGeometry(.066, .0235), leuchten({ map: this.tafel }), HV.x - .0587, .1217, HV.z + .1318); this.text = ''; S.schalter = eben(new THREE.PlaneGeometry(.0105, .0085), leuchten({ color: '#ff8a1c' }), HG.x - .0745, .208, HG.z + .1275);
    const licht = '#4ff0f2'; S.fenster = eben(new THREE.CircleGeometry(.0155, 32).rotateY(PI / 2), leuchten({ color: '#d9ffff' }), LA.x + LA.r + .0012, LA.y + .012, 0); const punkt = (r, x, y) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: lichtfleck(), color: licht, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); m.scale.set(r, r, 1); m.position.set(x, y, 0); m.raycast = () => {}; g.add(m); return m; }; S.schein = punkt(.15, LA.x + LA.r + .012, LA.y + .012);
    S.fleck = eben(new THREE.PlaneGeometry(ZP.b, ZP.h).rotateY(-PI / 2), schein({ map: lichtfleck(), color: licht }), EL.x - .0014, ZP.y, 0); { const u = S.fleck.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + (u.getX(i) - .5) * .5, .56 + (u.getY(i) - .5) * .72); } S.ring = eben(new THREE.PlaneGeometry(.1, .1).rotateY(-PI / 2), schein({ map: lichtfleck(), color: licht, side: THREE.DoubleSide }), RE.x - .002, RE.y, 0); S.glanz = eben(new THREE.PlaneGeometry(.14, .14).rotateY(-PI / 2), schein({ map: lichtfleck(), color: licht, side: THREE.DoubleSide }), PX.x - .003, LA.y + .008, 0); S.funke = punkt(.05, EL.x + .012, .186); S.funke.material.color.set('#b9c6ff'); this.lichtkey = '';
    this.griff(g, [.16, .16, .12], [EL.x, .08, 0], () => 'Platte erden', () => this.erde()); this.griff(g, [.06, .21, .15], [EL.x, ZP.y, 0], () => 'Platte mit der Sonde aufladen', () => this.ladeAuf()); this.griff(g, [.22, .24, .28], [HG.x, .12, HG.z], () => this.lampeAn ? 'Lampe ausschalten' : 'Lampe einschalten', () => this.schalte()); this.griff(g, [.09, .2, .09], [LA.x, LA.y, 0], () => this.lampeAn ? 'Lampe ausschalten' : 'Lampe einschalten', () => this.schalte());
    this.griff(g, [.05, .32, .46], [PX.x, .33, 0], () => this.davor ? 'Plexiglasscheibe wegnehmen' : 'Plexiglasscheibe einsetzen', () => this.stelleScheibe()); this.griff(g, [.13, .02, .12], [TUCH.x, .01, TUCH.z], () => 'Zinkplatte blank schmirgeln', () => this.schmirgle()); this.griff(g, [.24, .16, .27], [HV.x, .08, HV.z], () => 'Vorzeichen der Ladung umstecken', () => this.pole(!this.plus));
  }
  // Ein Teil auf einem Bogen von A nach B; e = 0…1
  static bogen(n, A, B, e, hoch) { const w = weich(e); n.position.set(A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w + hoch * sin(w * PI), A[2] + (B[2] - A[2]) * w); }
  zeige(dt) {
    const S = this.B, bogen = Hallwachsversuch.bogen; let neu = false; const Z = this.davor ? 1 : 0; if (this.scheibe !== Z) { this.scheibe = klemm(this.scheibe + Math.sign(Z - this.scheibe) * dt / .8, 0, 1); neu = true; } { bogen(S.scheibe, [.43, .018, .16], [PX.x, PX.y, 0], this.scheibe, .24); S.scheibe.rotation.z = PI / 2 * (1 - weich(this.scheibe)); }
    // Sonde: hin, berühren, zurück
    const ruhe = [ST.x - .016, ST.y - .01, ST.z], platte = [EL.x + .007, .206, 0]; let e = 0; if (this.lade >= 0) { this.lade += dt; e = this.lade < .45 ? this.lade / .45 : this.lade < .75 ? 1 : 1 - (this.lade - .75) / .5; if (this.lade > 1.25) { this.lade = -1; e = 0; } neu = true; } bogen(S.sonde, ruhe, platte, e, .05);
    const key = [e.toFixed(3), this.plus].join(); if (key !== this.kabelkey) { this.kabelkey = key; const p = S.sonde.position, y0 = this.plus ? .088 : .058, w = weich(e), P = [[HV.x + .096, y0, HV.z + .172], [HV.x + .1, y0 - .012, HV.z + .196], [HV.x + .1, .0045, .16], [.44, .0045, .262], [.31, .0045, .255 - .03 * w], [p.x + .235, .012 + .05 * w, p.z + .035 * (1 - w) + .06 * w], [p.x + .185, p.y - .035, p.z], [p.x + .15, p.y, p.z]].map(q => new THREE.Vector3(...q)); S.kabel.geometry.dispose(); S.kabel.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'centripetal'), 70, .0034, 8); S.bruecken.forEach((b, i) => { b.visible = i === +this.plus; }); S.anschluss.forEach((b, i) => { b.visible = i === +this.plus; }); neu = true; }
    // Schmirgelleinen: an die Platte, reiben, zurück
    let r = 0, reib = 0; if (this.reibe >= 0) { this.reibe += dt; r = this.reibe < .4 ? this.reibe / .4 : this.reibe < 1.7 ? 1 : 1 - (this.reibe - 1.7) / .4; reib = this.reibe > .4 && this.reibe < 1.7 ? sin((this.reibe - .4) * 19) : 0; if (this.reibe > 2.1) { this.reibe = -1; r = 0; } neu = true; } bogen(S.tuch, [TUCH.x, .0005, TUCH.z], [EL.x - .006, ZP.y + reib * .055, 0], r, .12); S.tuch.rotation.set(0, .16 * (1 - r), PI / 2 * weich(r));
    // Zeiger, Anzeigen, Licht
    const w = this.ausschlag * VOLL; if (abs(w - this.winkel) > 2e-4) { this.winkel += (w - this.winkel) * (1 - exp(-dt * 9)); if (abs(w - this.winkel) < 4e-4) this.winkel = w; neu = true; } S.zeiger.rotation.z = -this.winkel; const an = this.strom, t = an ? this.U.toFixed(1).padStart(4, '0') : ''; if (t !== this.text) { this.text = t; neu = true; const g = this.tafel.image.getContext('2d'); g.fillStyle = '#2a0b10'; g.fillRect(0, 0, 400, 140); if (an) sieben(g, t, 44, 116, 92, '#ff3d4a', '#451219'); this.tafel.needsUpdate = true; }
    if (this.blitz > 0) { this.blitz = Math.max(0, this.blitz - dt * 6); neu = true; } S.funke.visible = this.blitz > .02; S.funke.material.opacity = this.blitz; const L = this.warm, k2 = [L.toFixed(2), this.scheibe.toFixed(2), this.eta.toFixed(2), an].join(); if (k2 !== this.lichtkey) { this.lichtkey = k2; neu = true; const o = L > .01; for (const n of ['fenster', 'schein', 'fleck', 'ring', 'glanz']) S[n].visible = o; S.fenster.material.opacity = .25 + .75 * L; S.schein.material.opacity = .75 * L; S.fleck.material.opacity = .95 * L * (.7 + .3 * (1 - this.scheibe)); S.ring.material.opacity = .22 * L; S.glanz.visible = o && this.scheibe > .97; S.glanz.material.opacity = .2 * L; S.schalter.material.color.set(this.lampeAn && an ? '#ff8a1c' : '#4a2a12'); const m = S.platte.children[0].material, f = weich((this.eta - .15) / .8); m.color.set('#878a8c').lerp(new THREE.Color('#c6cbd0'), f); m.roughness = .72 - .38 * f; } return neu;
  }
  get ausschlag() { return klemm(abs(this.q), 0, 1.14) ** .85; } // 1 = 10 Skalenteile

  // ------------------------------------------------------------ Bedienen und rechnen
  beginne() { Object.assign(this, { q: 0, plus: false, U: 9, lampeAn: false, warm: 0, eta: .16, scheibe: 1, davor: true, lade: -1, reibe: -1, uhr: 0, stoppt: false, werte: [], winkel: 0, kabelkey: '', lichtkey: '' }); }
  schalte(an = !this.lampeAn) { if (an === this.lampeAn) return; this.lampeAn = an; Ton.lampe(); this.app.unruhe(); }
  stelleScheibe(da = !this.davor) { if (this.davor === da) return; this.davor = da; Ton.rutscht(); this.app.unruhe(); }
  pole(plus) { if (this.plus === plus || this.lade >= 0) return; this.plus = plus; Ton.rad(); this.app.unruhe(); }
  ladeAuf() { if (this.lade >= 0 || this.reibe >= 0) return; this.lade = 0; this.app.unruhe(); }
  erde() { if (abs(this.q) > .02) { this.blitz = .7; Ton.funke(0, .25); } this.q = 0; this.stoppt = false; this.app.unruhe(); }
  schmirgle() { if (this.reibe >= 0 || this.lade >= 0) return; this.reibe = 0; this.app.unruhe(); }
  leer(an) { if (an) this.ladeAuf(); }
  blick() { return { mitte: this.welt(-.02, .19, .02), w: this.t.ort.g, a: -.42, b: .3, breite: 1.12, hoch: .56, von: .5 }; }
  get art() { return this.warm < .3 ? 'dunkel' : this.davor ? 'glas' : this.plus ? 'plus' : this.eta < .5 ? 'matt' : 'uv'; }
  notiere() { if (!this.stoppt) return; this.werte.push({ art: this.art, t: this.uhr, v: round(this.winkel / VOLL * 20) / 2, reihe: this.reihe }); if (this.werte.length > 160) this.werte.shift(); }
  rechne(dt) {
    const an = this.strom, ziel = this.lampeAn && an ? 1 : 0; if (this.warm !== ziel) this.warm = klemm(this.warm + Math.sign(ziel - this.warm) * dt / (ziel ? 3 : .5), 0, 1); // Die echte Lampe braucht einige Minuten, bis sie voll leuchtet
    if (this.lade >= .45 && this.lade < .75) { const z = an ? (this.plus ? 1 : -1) * this.U / 9 : 0; if (abs(this.q - z) > .3 && this.blitz <= 0) { this.blitz = 1; Ton.funke(0, .4); } this.q += (z - this.q) * (1 - exp(-dt * 22)); this.uhr = 0; this.stoppt = false; this.neu = true; } else if (this.neu) { this.neu = false; this.stoppt = abs(this.q) > .05; this.reihe++; } if (this.reibe > .4 && this.reibe < 1.7) { this.q = 0; this.stoppt = false; this.eta += (1 - this.eta) * (1 - exp(-dt * 3)); if (!this.kratzt || this.kratzt < this.reibe - .3) { this.kratzt = this.reibe; Ton.rutscht(); } } else if (this.reibe < 0) this.kratzt = 0;
    // Elektronen verlassen nur die negative Platte; kurz vor dem Ziel wird das Feld schwach. Dazu verliert jede Platte langsam Ladung an die Luft
    const uv = weich(this.warm) * (this.scheibe > .25 ? 0 : 1) * this.eta, r = this.app.tour?.laeuft ? 2 : 1; if (this.q < 0) this.q = Math.min(0, this.q + .2 * r * uv * dt * abs(this.q) / (abs(this.q) + .12)); this.q *= exp(-dt / 420); if (abs(this.q) < .004) this.q = 0; if (this.eta > .15) this.eta = .15 + (this.eta - .15) * exp(-dt / 260); if (this.stoppt) this.uhr += dt;
  }
  diagramm(g, b, h) {
    const W = this.werte, x0 = 30, x1 = b - 12, y1 = 42, y0 = h - 26, bis = [15, 30, 60, 120, 300, 600].find(t => W.every(w => w.t <= t)) || 1200, X = t => x0 + (x1 - x0) * t / bis, Y = v => y0 - (y0 - y1) * v / 12; g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); g.lineWidth = 1; for (let v = 0; v <= 12; v += 2) { g.strokeStyle = v ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, x0, Y(v), x1, Y(v)); if (v % 4 === 0) schrift(g, v, x0 - 6, Y(v), 11, '#b9bcb8', 500, 'right'); } for (const i of reihe(6)) { g.strokeStyle = i ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.45)'; strich(g, X(bis * i / 5), y1, X(bis * i / 5), y0); if (i && i < 5) schrift(g, zahl(bis * i / 5), X(bis * i / 5), h - 13, 11, '#b9bcb8', 500); }
    schrift(g, 'Ausschlag in Skalenteilen', x0, 34, 11, '#b9bcb8', 500, 'left'); schrift(g, 't in s', x1, h - 13, 11, '#b9bcb8', 500, 'right'); [...new Set(W.map(w => w.art))].forEach((a, i) => { const x = 12 + (i % 4) * 82, y = 10 + (i > 3 ? 11 : 0); g.fillStyle = FARBE[a][1]; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); schrift(g, FARBE[a][0], x + 7, y, 10.5, '#b9bcb8', 500, 'left'); });
    for (const w of W) { g.strokeStyle = FARBE[w.art][1]; g.lineWidth = 2; const x = X(w.t), y = Y(w.v); strich(g, x - 4, y - 4, x + 4, y + 4); strich(g, x - 4, y + 4, x + 4, y - 4); }
  }

  // ------------------------------------------------------------ Führung: Lampe brennt schon, Platte blank
  bereite() { this.beginne(); Object.assign(this, { lampeAn: true, warm: 1, eta: 1 }); }
  zeigeVor() { if (this.t.draussen && this.B) this.film = { t: 0, soll: [[.3, () => this.ladeAuf()], [2.4, () => this.stelleScheibe(false)]] }; }
  schritt(dt) {
    const neu = this.pflege(dt); if (neu === null) return false; dt = Math.min(dt, .1); const tour = this.app.tour; if (this.film) { const F = this.film; if (!tour?.laeuft) this.film = null; else if (tour.stand?.pause) return false; else { F.t += dt; while (F.soll.length && F.t >= F.soll[0][0]) F.soll.shift()[1](); } }
    this.rechne(dt); return (this.zeige(dt) || neu) && this.app.steuerung.raum === this.raum;
  }
}
let versuch = null;
export function baueHallwachs(app) { versuch = new Hallwachsversuch(app); }
export const hallwachsSchritt = dt => versuch?.schritt(dt) || false;
