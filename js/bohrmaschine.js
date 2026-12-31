// Wirkungsgrad einer Bohrmaschine (Schrank A314-3 und Messgeräte aus A315), gebaut nach dem Foto des Aufbaus: Zwei Holzbacken
// klemmen einen Bremszylinder ein, der statt des Bohrers im Futter sitzt. Ein Metallarm an den Backen zieht am Faden eines
// Kraftsensors. Aus Kraft, Hebelarm und Drehzahl folgt die abgegebene Leistung, der Energiemesser zeigt die aufgenommene.
// So arbeitet auch ein Leistungsprüfstand für Autos. Kennwerte des Motors und der Drehzahlmesser sind angenommen.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, ring, reihe, seiten, schrift, strich, drehteil } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { doppelmuffe, stativfuss, lage } from './mechanikteile.js';
import { stelle } from './laborgeraete.js';
import { diagramm } from './diagramm.js';
import { sieben } from './roehre.js';
import { front, werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, sin, cos, abs, max, min, ceil } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_bohrmaschine.mjs benutzt)
export const BM = { U: 230, k: .76, R: 46.6, m0: .12, m1: .00096, J: .0022, je: .28, vor: .075 }; // Motor: Nm je A (auf das Futter bezogen), Ohm, Reibung in Nm und Nm·s; Bremsmoment je Umdrehung der Flügelmuttern; Moment aus dem Gewicht des Arms
export function dreheBohrer(z, dt, { an, s, dreh }) { // z = { w, I, M }: Winkelgeschwindigkeit in 1/s, Strom in A, Bremsmoment in Nm; s: Schalter 0…1
  const n = ceil(dt / .001), h = dt / n, brems = BM.je * dreh; for (let i = 0; i < n; i++) {
    z.I = an ? max(0, (BM.U * s - BM.k * z.w) / BM.R) : 0; const an_ = BM.k * z.I, reib = brems + BM.m0 + BM.m1 * z.w; if (z.w <= 0 && an_ <= reib) { z.w = 0; z.M = min(brems, max(0, an_ - BM.m0)); continue; }
    z.w = max(0, z.w + (an_ - reib) / BM.J * h); z.M = brems;
  } return z;
}
export const kennlinie = (dreh, s = 1) => { const w = max(0, (BM.k * BM.U * s / BM.R - BM.je * dreh - BM.m0) / (BM.k ** 2 / BM.R + BM.m1)), I = (BM.U * s - BM.k * w) / BM.R; return { w, n: w * 30 / PI, M: BM.je * dreh, ab: BM.je * dreh * w, auf: BM.U * s * I }; };
export const auswertung = ({ F, r, n, P }) => { const M = F * r, ab = M * 2 * PI * n / 60; return { M, ab, eta: P > 0 ? ab / P : 0 }; }; // so rechnen die Lernenden: M = F·r, P = M·2π·n

// ---------------------------------------------------------------- Teile
const AX = .25, AY = .132, AZ = .1, RT = .032, ZL = AZ - .037, SX = -.3, HQ = .7, LX = -.45, LZ = -.06, EX = -.12, EZ = -.13, TX = .44; // Achse des Futters, Bremszylinder, Ebene des Arms, Stativ, Querstange, Messgerät, Energiemesser, Drehzahlmesser
const maserung = (g, b, h) => { let q = 31; const z = () => (q = q * 16807 % 2147483647) / 2147483647; g.fillStyle = '#c07a38'; g.fillRect(0, 0, b, h); for (let y = 0; y < h; y += 3 + z() * 5) { g.strokeStyle = `rgba(110,56,18,${.18 + z() * .4})`; g.lineWidth = 1 + z() * 2; g.beginPath(); const p = z() * 7; for (let x = 0; x <= b; x += 32) g[x ? 'lineTo' : 'moveTo'](x, y + 2.5 * sin(x / 190 + p)); g.stroke(); } };
neueMaterialien({
  bmpetrol: { color: '#13756f', roughness: .42 }, bmdunkel: { color: '#16191b', roughness: .6 }, bmholz: { map: () => leinwand(512, 192, maserung), roughness: .62 }, bmstirn: { color: '#c98a4a', roughness: .75 }, bmrot: { color: '#a5141f', roughness: .32, metalness: .2, side: THREE.DoubleSide }, bmarm: { color: '#2c3034', roughness: .45, metalness: .6 }, bmbeige: { color: '#d8d3bb', roughness: .45 }, bmsilber: { color: '#a9adb0', roughness: .35, metalness: .5 }, bmcreme: { color: '#dcdcd2', roughness: .5 }, bmmarke: { color: '#f6f6f2', roughness: .3 },
  bmschild: front(420, 150, '#e9ebec', [['Schlagbohrmaschine', 210, 50, 36, '#1d2226', 800], ['230 V ~ · 0–2600 / min', 210, 104, 28, '#1d2226', 600]]),
  bmleybold: front(800, 800, '#a9b7c1', [['QUANTITY', 90, 310, 24], ['RANGE  AUTO', 262, 310, 24], ['→0←', 700, 322, 26], ['SENSOR', 330, 432, 30], ['USB', 712, 440, 28], ['F, p, a, T', 330, 520, 24, '#33404a', 500], ['U, I, E, B', 330, 552, 24, '#33404a', 500], ['531 835', 772, 742, 19, '#33404a', 500, 'right'], ['UNIVERSELLES MESSINSTRUMENT PHYSIK', 772, 768, 19, '#33404a', 500, 'right']], (g, b, h) => {
    g.fillStyle = '#93a3ae'; g.fillRect(26, 396, 610, 296); g.fillRect(652, 396, 122, 296); g.fillStyle = '#eceae2'; g.fillRect(0, 700, b, 100); g.fillStyle = '#b3262f'; g.fillRect(26, 712, b - 52, 5); g.fillStyle = '#0f0c10'; g.fillRect(34, 40, 520, 200); g.fillRect(574, 40, 192, 200); g.fillStyle = '#17191c'; for (const x of [90, 210, 700]) { g.beginPath(); g.arc(x, 358, 24, 0, 7); g.fill(); } g.fillStyle = '#ff4338'; g.beginPath(); g.arc(300, 356, 8, 0, 7); g.fill(); g.fillStyle = '#1b1d20'; g.fillRect(690, 560, 46, 46); }),
});
// Spiralen, Futter und Bremszylinder: Ursprung auf der Achse in der Mitte der Backen, vorn ist +z
const futter = s => { s.zyl('metall', .0075, .06, 0, 0, -.05, { ...tief, n: 22 }).zyl('bmsilber', .0215, .036, 0, 0, -.066, { ...tief, n: 40, r2: .018 }).zyl('bmdunkel', .0225, .012, 0, 0, -.086, { ...tief, n: 40 }); for (const i of reihe(18)) s.kasten('bmdunkel', .002, .002, .01, cos(i * PI / 9) * .0226, sin(i * PI / 9) * .0226, -.086, 0, 0, i * PI / 9); s.kasten('bmmarke', .006, .001, .014, 0, .0212, -.062); };
const zylinder = s => { s.dazu('bmrot', new THREE.CylinderGeometry(RT, RT, .064, 56, 1, true).rotateX(PI / 2), 0, 0, 0).dazu('bmrot', new THREE.CylinderGeometry(RT - .003, RT - .003, .06, 56, 1, true).rotateX(PI / 2), 0, 0, .002); s.zyl('bmrot', RT - .001, .004, 0, 0, -.026, { ...tief, n: 56 }); ring(s, 'bmrot', RT - .0015, .0015, 0, 0, .032); s.zyl('metall', .011, .012, 0, 0, -.02, { ...tief, n: 6 }); for (const i of reihe(4)) s.zyl('bmdunkel', .0055, .001, cos(i * PI / 2 + .5) * .02, sin(i * PI / 2 + .5) * .02, -.0236, { ...tief, n: 18 }); s.kasten('bmmarke', .004, .006, .0008, 0, RT - .006, .0325); };
function maschine(s) { // ohne Futter; der Griff zeigt nach links
  drehteil(s, 'bmpetrol', [[.0002, .0], [.0215, .0], [.0215, .03], [.027, .036], [.034, .06], [.0365, .075], [.0365, .16], [.034, .178], [.026, .186], [.0002, .187]], 0, 0, -.094, -PI / 2, 0, 0, 44); s.zyl('bmsilber', .0217, .022, 0, 0, -.106, { ...tief, n: 40 });
  for (const v of seiten) for (const i of reihe(5)) s.kasten('bmdunkel', .012, .0016, .0036, v * .0312, .016 - i * .0012, -.2 - i * .0105, 0, 0, v * -.55); s.kasten('bmschild', .001, .02, .056, .0368, .0, -.215); s.dazu('bmschild', new THREE.PlaneGeometry(.052, .018), 0, .0366, -.212, -PI / 2, 0, PI / 2);
  const f = new THREE.Shape(); f.moveTo(-.016, -.02); f.lineTo(-.045, -.0145); f.lineTo(-.15, -.0165); f.quadraticCurveTo(-.166, -.0165, -.166, 0); f.quadraticCurveTo(-.166, .0165, -.15, .0165); f.lineTo(-.05, .0145); f.lineTo(-.016, .026); f.closePath(); s.dazu('bmpetrol', new THREE.ExtrudeGeometry(f, { depth: .022, bevelEnabled: true, bevelSize: .003, bevelThickness: .004, bevelSegments: 3 }), 0, 0, -.241); s.kasten('bmdunkel', .032, .006, .015, -.063, -.0185, -.23).zyl('bmdunkel', .003, .006, -.09, -.02, -.23, { n: 14 }).zyl('rot', .004, .002, -.1685, 0, -.23, { ...quer, n: 16 }).zyl('bmdunkel', .0075, .042, -.186, 0, -.23, { ...quer, n: 18, r2: .0055 });
}
const backe = (s, v) => { // v = 1 obere, −1 untere Backe, 16 cm × 6 cm × 6 cm, mit halbrunder Ausnehmung
  const f = new THREE.Shape(), b = .082, y0 = .0075, h = .058; f.moveTo(-b, y0); const w = Math.asin(y0 / (RT + .0004)); f.lineTo(-(RT + .0004) * cos(w), y0); f.absarc(0, 0, RT + .0004, PI - w, w, true); f.lineTo(b, y0); f.lineTo(b, y0 + h); f.lineTo(-b, y0 + h); f.closePath(); const g = new THREE.ExtrudeGeometry(f, { depth: .058, bevelEnabled: true, bevelSize: .0012, bevelThickness: .0012, bevelSegments: 1, curveSegments: 40 }), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + b) / (2 * b), (p.getY(i) + (p.getZ(i) - .03) * .7) / .12); g.translate(-.012, 0, -.029); if (v < 0) g.rotateZ(PI).translate(-.024, 0, 0);
  s.dazu('bmholz', g, 0, 0, 0);
};
const SCHRAUBEN = [-.066, .044];
const fluegel = s => { s.zyl('messing', .0062, .008, 0, .004, 0, { n: 20 }); for (const v of seiten) s.zyl('messing', .0075, .003, v * .0115, .0105, 0, { ...tief, n: 20 }).kasten('messing', .008, .006, .003, v * .007, .006, 0); };
function klemmblock(s, muttern = true, arm = .35) { // Ursprung auf der Achse
  for (const v of seiten) backe(s, v); for (const x of SCHRAUBEN) { s.zyl('metall', .0036, .165, x, .012, 0, { n: 16 }).zyl('metall', .0125, .0014, x, .0676, 0, { n: 28 }).zyl('metall', .006, .005, x, -.069, 0, { n: 6 }); if (muttern) stelle(s, x, 0, x > 0 ? 1.1 : .15, fluegel, .0685); }
  s.kasten('bmarm', arm + .012 + .16, .013, .004, (.16 - arm - .012) / 2, -.05, -.034); s.zyl('bmarm', .0065, .004, -arm - .012, -.05, -.034, { ...tief, n: 20 }).zyl('bmarm', .0065, .004, .16, -.05, -.034, { ...tief, n: 20 }); for (const x of [-.05, .03]) s.zyl('metall', .005, .004, x, -.05, -.038, { ...tief, n: 6 });
}
function halter(s) { // Tischhalter: Klemmhals auf einer Gussplatte
  s.kasten('bmbeige', .12, .012, .13, AX, .006, AZ - .1); for (const v of seiten) for (const w of seiten) s.zyl('bmdunkel', .005, .0008, AX + v * .046, .0122, AZ - .1 + w * .052, { n: 16 }); const f = new THREE.Shape(); f.moveTo(-.036, 0); f.lineTo(.036, 0); f.lineTo(.027, AY - .03); f.absarc(0, AY - .012, .032, -.6, PI + .6, false); f.closePath(); const q = new THREE.Path(); q.absarc(0, AY - .012, .0222, 0, 2 * PI, true); f.holes.push(q); s.dazu('bmbeige', new THREE.ExtrudeGeometry(f, { depth: .02, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2, curveSegments: 40 }), AX, .012, AZ - .117); s.zyl('metall', .004, .05, AX, AY + .026, AZ - .107, { ...quer, n: 14 }).kasten('bmbeige', .03, .02, .02, AX, AY + .026, AZ - .107).zyl('bmdunkel', .0095, .014, AX + .032, AY + .026, AZ - .107, { ...quer, n: 8 });
}
export function universalmess(s) { // Universal-Messgerät mit rotem Leuchtfeld, Sensorstecker steckt; Maße geschätzt
  s.kasten('bmcreme', .2, .192, .215, 0, .106, -.005).kasten('bmcreme', .206, .2, .012, 0, .107, .102).kasten('bmdunkel', .06, .004, .03, 0, .2025, .0).kasten('bmdunkel', .05, .006, .014, 0, .2045, 0); for (const v of seiten) for (const w of seiten) s.kasten('bmcreme', .03, .014, .03, v * .075, .004, w * .085); s.dazu('bmleybold', new THREE.PlaneGeometry(.184, .184), 0, .107, .1084); for (const i of reihe(12)) s.kasten('bmcreme', .19, .002, .006, 0, .2025, -.1 + i * .008);
  s.kasten('bmcreme', .036, .02, .044, -.024, .064, .128).zyl('bmdunkel', .004, .01, -.024, .064, .154, { ...tief, n: 16 });
}
export function energiemesser(s, stecker = false) { // steht hochkant, unten die Steckdose
  s.kasten('bmsilber', .066, .134, .034, 0, .067, 0); for (const v of seiten) s.kasten('bmdunkel', .012, .05, .0346, v * .0275, .092, 0); s.kasten('bmsilber', .04, .064, .0352, 0, .09, 0).kasten('bmdunkel', .036, .044, .036, 0, .094, 0).zyl('bmdunkel', .0245, .036, 0, .034, 0, { ...tief, n: 44 }).zyl('schwarz', .0205, .0364, 0, .034, 0, { ...tief, n: 40 }); for (const i of reihe(6)) s.kasten(i ? 'gruen' : 'gelb', .002, .004, .035, -.0245, .076 + i * .006, .0004); if (!stecker) for (const v of seiten) s.zyl('bmdunkel', .0026, .0006, v * .0095, .034, .0184, { ...tief, n: 14 });
  s.kasten('weiss', .05, .05, .02, 0, .036, -.026); if (stecker) s.zyl('bmdunkel', .0185, .03, 0, .034, .03, { ...tief, n: 30, r2: .012 });
}
function kraftsensor(s) { // hängt mit der oberen Stange an der Muffe; unten ist y = 0
  s.zyl('metall', .0055, .034, 0, .017, 0, { n: 24 }).kasten('alu', .021, .026, .021, 0, .046, 0).kasten('alu', .021, .012, .021, 0, .0665, 0).kasten('alu', .021, .03, .021, 0, .089, 0).kasten('bmdunkel', .0212, .0014, .014, 0, .0598, 0).kasten('bmdunkel', .0212, .0014, .014, 0, .0735, 0).zyl('bmdunkel', .0018, .0004, 0, .0665, .0107, { ...tief, n: 12 }).zyl('metall', .0055, .034, 0, .121, 0, { n: 24 });
}
function drehzahlmesser(s) { // Reflex-Drehzahlmesser auf einem kleinen Fuß, der Lichtpunkt trifft die weiße Marke am Futter
  s.zyl('hammer', .034, .014, TX, .007, ZL - .025, { n: 40, r2: .03 }).zyl('chrom', .004, .1, TX, .06, ZL - .025, { n: 16 }).kasten('gelb', .046, .078, .026, TX, .134, ZL - .025).kasten('bmdunkel', .042, .03, .027, TX, .148, ZL - .025).zyl('bmdunkel', .009, .012, TX - .027, AY + .006, ZL - .025, { ...quer, n: 24 }).zyl('ledrot', .005, .001, TX - .0336, AY + .006, ZL - .025, { ...quer, n: 18 }).zyl('bmdunkel', .006, .003, TX, .112, ZL - .011, { ...tief, n: 20 });
}
MODELLE.bohrmaschine = { baue: s => lage(s, [.02, .038, .11], [0, 0, 0], s => { maschine(s); futter(s); zylinder(s); s.rohr('bmdunkel', [[-.205, 0, -.23], [-.235, -.02, -.21], [-.22, -.034, -.14], [-.15, -.034, -.08], [-.09, -.034, -.12], [-.12, -.034, -.18], [-.18, -.034, -.12], [-.17, -.034, -.03]], .0038, 9); s.zyl('bmdunkel', .012, .04, -.168, -.025, -.008, { ...tief, n: 22, r2: .016 }); }), blick: 1.1, schatten: [.45] };
MODELLE.klemmblock = { baue: s => lage(s, [.1, .0695, 0], [0, 0, 0], s => klemmblock(s)), blick: .8, schatten: [.4] };
MODELLE.universalmess = { baue: universalmess, blick: .5, schatten: [.45] }; MODELLE.energiemesser = { baue: s => energiemesser(s), blick: .4, schatten: [.45] };
function fest(s) {
  halter(s); lage(s, [AX, AY, AZ], [0, 0, 0], maschine); stelle(s, SX, ZL, PI, s => stativfuss(s, .5)); s.zyl('chrom', .0065, .78, SX, .4, ZL, { n: 26 }); stelle(s, SX, ZL, PI / 2, s => doppelmuffe(s, 0, HQ, 0)); s.zyl('chrom', .0055, .46, SX + .2, HQ, ZL + .022, { ...quer, n: 22 });
  stelle(s, LX, LZ, .16, universalmess); stelle(s, EX, EZ, .1, s => energiemesser(s, true)); drehzahlmesser(s); s.kasten('schwarz', .042, .042, .036, EX - .005, .036, EZ - .053, 0, .1); // Kupplung des Verlängerungskabels
  s.rohr('bmdunkel', [[AX - .207, AY, AZ - .23], [AX - .25, AY - .02, AZ - .225], [AX - .29, .03, AZ - .17], [AX - .27, .005, AZ - .09], [AX - .32, .005, AZ - .04], [EX + .06, .006, EZ + .12], [EX + .025, .02, EZ + .085], [EX + .008, .034, EZ + .05]], .0038, 10);
}
MODELLE.bohrplatz = { baue: fest, schatten: [.3] };
const E0 = 6;                                                      // so viele Zeilen braucht ein sinnvolles Diagramm

export class Bohrmaschine extends Messplatz {
  titel = 'Wirkungsgrad einer Bohrmaschine';
  wissen = '<li><b>Vorbereitung</b> · Der Arm hängt mit seinem Gewicht am Faden. Stelle den Kraftmesser deshalb zuerst auf null.</li><li><b>Belasten</b> · Ziehe die Flügelmuttern in kleinen Schritten an. Die Backen bremsen den Zylinder und wollen sich mitdrehen. Der Faden hält sie über den Arm fest.</li><li><b>Abgegebene Leistung</b> · Das Drehmoment ist Kraft mal Hebelarm: <i>M</i> = <i>F</i> · <i>r</i>. Mit der Drehzahl <i>n</i> in Umdrehungen je Sekunde ist <i>P</i> = 2π · <i>n</i> · <i>M</i>.</li><li><b>Aufgenommene Leistung</b> · Sie steht am Energiemesser. Der Quotient aus beiden ist der Wirkungsgrad.</li><li><b>Hebelarm</b> · Hänge den Faden näher an die Achse. Die Kraft wird größer, das Produkt aus Kraft und Hebelarm bleibt gleich.</li><li><b>Auto</b> · Ein Leistungsprüfstand arbeitet genauso: Er bremst die Antriebsräder oder den Motor und misst dabei Drehmoment und Drehzahl.</li><li>In echt wird der Bremszylinder sehr heiß. Immer nur kurz belasten, Schutzbrille tragen und lange Haare zusammenbinden.</li>';
  constructor(app) {
    super(); const mein = t => ['bohrmaschine', 'klemmblock'].includes(t.modell); this.richteEin(app, { name: 'Bohrmaschine mit Bremse und Kraftsensor', kurz: 'Leistungsmessstand', modell: 'bohrplatz', mass: [1.12, .82, .5], stamm: ['A314', 6.56, 3.15], teile: mein, einzeln: t => mein(t) || /^(Universal-Messgerät LEYBOLD|Energiemesser)$/.test(t.n), leiste: [EX - .007, .045, EZ - .068, 0] }); this.t.u = ['wirkungsgrad']; this.beginne();
    const spalten = [['n / (1/min)', 48], ['F / N', 118], ['r / cm', 176], ['Leistung auf / W', 270]];
    this.felder = [
      tasten(knopf(() => this.an ? 'Bohrmaschine ausschalten' : 'Bohrmaschine einschalten', () => this.schalte(), true), knopf('Kraftmesser auf null', () => { this.tara = this.zug; Ton.riegel(); }, false, () => this.z.w > 1)),
      this.regler('Schalter durchgedrückt', 's', 40, 100, 5, '%'), this.regler('Flügelmuttern anziehen', 'dreh', 0, 8, .5, 'Umdrehungen', 1, v => { this.dreh = v; Ton.plopp(.15); }), this.regler('Abstand Faden–Drehachse', 'r', 15, 35, 1, 'cm'),
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'auf die Bremse', 'auf die Anzeigen'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), { art: 'bild', name: 'Anzeigen, vergrößert', b: 340, h: 112, zeichne: (g, b, h) => this.anzeigen(g, b, h) },
      tasten(knopf('Messwerte eintragen', () => this.trage(), false, () => !this.ruhig || !!this.fahrt), knopf(() => this.fahrt ? 'Messfahrt abbrechen' : 'Messfahrt wie am Prüfstand', () => this.fahre(), false, () => !this.laeuft && !this.fahrt), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 238, zeichne: (g, b, h) => tabelle(g, b, h, spalten, this.liste.slice(-10).map(q => [zahl(q.n), zahl(q.F, 2), zahl(q.r * 100), zahl(q.P)])), wenn: () => this.liste.length > 0 },
      { ...this.wahl('Auswertung über der Drehzahl', 'bild_', ['Drehmoment', 'Leistung', 'Wirkungsgrad']), wenn: () => this.liste.length >= E0 }, { art: 'bild', name: 'Diagramm zur Auswertung', b: 340, h: 210, zeichne: (g, b, h) => this.plan(g, b, h), wenn: () => this.liste.length >= E0 },
    ];
  }
  beginne() { Object.assign(this, { an: false, s: 100, dreh: 0, r: 35, nah: 0, bild_: 1, z: { w: 0, I: 0, M: 0 }, tara: 0, F: 0, n: 0, P: 0, takt: 1, uhr: 0, phi: 0, steht_: 0, liste: [], fahrt: null, mutter: 0 }); }
  get laeuft() { return this.an && this.strom; }
  get zug() { return (this.z.M * (this.z.w > .5 || this.laeuft ? 1 : 0) + BM.vor) / (this.r / 100); } // Zugkraft am Faden, mit dem Gewicht des Arms
  get ruhig() { return this.laeuft && this.z.w > 5 && abs(this.z.w - (this.alt_ ?? 0)) < .6; }
  leer(an) { if (an) this.schalte(); }
  schalte() { this.an = !this.an; this.steht_ = 0; if (!this.an) this.fahrt = null; Ton.riegel(); }
  geschlossen() { super.geschlossen(); this.an = false; this.fahrt = null; summen(0, 60, 'bohrer'); }
  raeumeEin() { super.raeumeEin(); summen(0, 60, 'bohrer'); }
  trage() { this.liste.push({ n: this.n, F: this.F, r: this.r / 100, P: this.P }); if (this.liste.length > 24) this.liste.shift(); Ton.riegel(); }
  fahre() { if (this.fahrt) { this.fahrt = null; return; } this.liste = []; this.dreh = 0; this.fahrt = { t: 0 }; }
  plan(g, b, h) { const k = this.bild_, L = this.liste.map(q => [q.n, [auswertung(q).M, 0, auswertung(q).eta * 100][k], auswertung(q).ab, q.P]), y = [[0, 2.5, 'Drehmoment in Nm'], [0, 800, 'Leistung in W'], [0, 100, 'Wirkungsgrad in %']][k]; diagramm(g, b, h, { x: [0, 3000, 'Drehzahl in 1/min'], y, rand: [42, 14, 14, 30] }, k === 1 ? [{ farbe: '#ff8f6b', punkte: L.map(q => [q[0], q[3]]) }, { farbe: '#7fc4ff', punkte: L.map(q => [q[0], q[2]]) }] : [{ farbe: '#ffd05a', punkte: L.map(q => [q[0], q[1]]) }]); if (k === 1) { const f = b / 340; schrift(g, 'aufgenommen', b - 60 * f, 22 * f, 11 * f, '#ff8f6b', 600); schrift(g, 'abgegeben', b - 60 * f, 38 * f, 11 * f, '#7fc4ff', 600); } }
  tipp() {
    if (this.fahrt) return 'Die Flügelmuttern werden Schritt für Schritt angezogen, jeder Schritt wird eingetragen.'; if (this.an && !this.laeuft) return 'Der Strom kommt gleich aus dem Deckenterminal.';
    if (this.laeuft && this.z.w < 1) return 'Die Bremse ist zu fest, die Maschine brummt nur noch. Lockere die Flügelmuttern oder schalte aus.'; if (!this.laeuft) return abs(this.F) > .05 && !this.liste.length ? 'Der Arm zieht schon mit seinem Gewicht am Faden. Stelle den Kraftmesser auf null.' : 'Schalte die Bohrmaschine ein.';
    if (!this.dreh) return 'Ohne Bremse dreht die Maschine am schnellsten, gibt aber keine Leistung ab. Ziehe die Flügelmuttern an.'; return this.liste.length < E0 ? `Warte, bis die Anzeigen ruhig stehen, und trage ein. Ab ${E0} Messungen gibt es ein Diagramm.` : 'Bei welcher Drehzahl gibt die Maschine am meisten Leistung ab? Und wo ist der Wirkungsgrad am größten?';
  }
  blick() { return [{ mitte: this.welt(0, .35, 0), w: this.t.ort.g, a: .08, b: .2, breite: 1.1, hoch: .84, von: .6, bis: 2.4 }, { mitte: this.welt(AX - .06, .13, AZ), w: this.t.ort.g, a: .28, b: .3, breite: .46, hoch: .3, von: .3, bis: 1.6 }, { mitte: this.welt((LX + EX) / 2, .11, LZ), w: this.t.ort.g, a: .1, b: .16, breite: .52, hoch: .28, von: .3, bis: 1.6 }][this.nah]; }

  // ------------------------------------------------------------ Anzeigen
  textF() { const F = this.F; return (F < 0 ? '-' : '') + abs(F).toFixed(abs(F) < 9.9995 ? 3 : 2); }
  anzeigen(g, b, h) {
    const f = b / 340; g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); const an = this.strom || !this.anschluss, feld = (x, w, t, grund, fn) => { g.fillStyle = grund; g.fillRect(x * f, 24 * f, w * f, 66 * f); schrift(g, t, (x + w / 2) * f, 13 * f, 11 * f, '#8fb1bf', 600); fn(x * f, 24 * f); };
    feld(6, 144, 'Kraftsensor', '#160a0d', (x, y) => { sieben(g, this.textF().padStart(6, ' '), x + 2 * f, y + 50 * f, 30 * f, '#ff3b46', null); schrift(g, 'N', x + 132 * f, y + 40 * f, 18 * f, '#ff3b46', 800); }); feld(156, 88, 'Drehzahlmesser', '#aab49b', (x, y) => { sieben(g, zahl2(this.n), x + 6 * f, y + 42 * f, 24 * f, '#1d241c', null); schrift(g, '1/min', x + 44 * f, y + 56 * f, 11 * f, '#1d241c', 600); }); feld(250, 84, 'Energiemesser', '#aab49b', (x, y) => { if (an) { sieben(g, zahl2(this.P), x + 4 * f, y + 42 * f, 24 * f, '#1d241c', null); schrift(g, 'W', x + 73 * f, y + 32 * f, 13 * f, '#1d241c', 700); schrift(g, '230 V', x + 42 * f, y + 56 * f, 11 * f, '#1d241c', 600); } });
    schrift(g, 'Hebelarm ' + zahl(this.r) + ' cm', b / 2, 102 * f, 11 * f, '#cfe0e8', 600);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.block = W.gruppe(s => klemmblock(s, false), AX, AY, AZ); T.mutter = SCHRAUBEN.map(x => W.gruppe(fluegel, x, .0685, 0, T.block)); T.rotor = W.gruppe(s => { futter(s); zylinder(s); }, AX, AY, AZ);
    T.sensor = W.gruppe(s => { kraftsensor(s); stelle(s, 0, 0, 0, s => { s.kasten('muffengrau', .03, .026, .02, 0, .122, .012).zyl('schwarz', .008, .014, 0, .122, .03, { ...tief, n: 8 }); }); }, 0, HQ - .122, ZL); T.faden = W.gruppe(s => s.zyl('schnurweiss', .0008, 1, 0, .5, 0, { n: 6 }), 0, 0, ZL); T.knoten = W.gruppe(s => { s.kasten('schnurweiss', .0035, .016, .0065, 0, 0, 0); s.rohr('schnurweiss', [[0, .008, .003], [.014, .012, .006], [.024, .002, .008]], .0007, 6); }, 0, AY - .05, ZL + .003);
    T.kabel = new THREE.Mesh(new THREE.BufferGeometry(), T.sensor.children[0].material); T.kabel.raycast = () => {}; g.add(T.kabel); const tafel = (b, h, B, H, x, y, z, w = 0) => { const tex = leinwand(b, h, () => {}), n = W.eben(new THREE.PlaneGeometry(B, H), leuchten({ map: tex }), x, y, z); n.rotation.y = w; return { tex, g: tex.image.getContext('2d') }; };
    const vor = (x, z, w, u, v) => [x + cos(w) * u + sin(w) * v, z - sin(w) * u + cos(w) * v]; { const [x, z] = vor(LX, LZ, .16, -.0245, .1088); T.anzF = tafel(520, 200, .1196, .046, x, .167, z, .16); const [x2, z2] = vor(LX, LZ, .16, .0621, .1088); T.anzN = tafel(192, 200, .0442, .046, x2, .167, z2, .16); } { const [x, z] = vor(EX, EZ, .1, 0, .0186); T.anzE = tafel(300, 380, .0305, .0386, x, .094, z, .1); } T.anzD = tafel(320, 180, .036, .02, TX, .15, ZL - .0112);
    T.punkt = W.punkt(.016, '#ff3020', AX + .0216, AY + .006, ZL - .025); this.gemalt = ''; this.griff(g, [.2, .1, .1], [AX - .1, AY, AZ - .23], () => this.an ? 'Bohrmaschine ausschalten' : 'Bohrmaschine einschalten', () => this.schalte()); this.griff(g, [.17, .05, .07], [AX - .012, AY + .08, AZ], () => 'Flügelmuttern anziehen', () => { this.dreh = min(8, this.dreh + .5); Ton.plopp(.15); }); this.griff(g, [.21, .2, .05], [LX + .015, .1, LZ + .11], () => 'Kraftmesser auf null', () => { this.tara = this.zug; Ton.riegel(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const x = AX - this.r / 100, zit = this.z.w > 2 ? .0005 * sin(this.uhr * 210) : 0, unten = AY - .05 + .006, oben = HQ - .122; T.block.rotation.z = zit * .6; T.rotor.rotation.z = this.phi; T.mutter.forEach((m, i) => { m.rotation.y = (i ? 1.1 : .15) - this.mutter * 2 * PI; m.position.y = .0685; }); T.sensor.position.x = T.faden.position.x = T.knoten.position.x = x; T.faden.position.y = unten; T.faden.scale.y = oben - unten; T.punkt.visible = this.strom;
    if (this.kabelr !== this.r) { this.kabelr = this.r; T.kabel.geometry.dispose(); T.kabel.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x - .0105, oben + .05, ZL], [x - .04, oben - .06, ZL - .01], [SX + .03, .3, ZL + .02], [SX - .01, .08, ZL + .06], [SX - .06, .006, ZL + .07], [LX + .08, .02, LZ + .19], [LX + .008, .055, LZ + .18], [LX + .001, .064, LZ + .156]].map(p => new THREE.Vector3(...p)), false, 'centripetal'), 60, .0016, 7); }
    const an = this.strom || !this.anschluss, key = [this.textF(), Math.round(this.n), Math.round(this.P), an].join(); if (key === this.gemalt) return; this.gemalt = key; let g = T.anzF.g; g.fillStyle = '#0f0c10'; g.fillRect(0, 0, 520, 200); if (an) sieben(g, this.textF().padStart(6, ' '), 6, 160, 118, '#ff3b46', '#22090d'); T.anzF.tex.needsUpdate = true; g = T.anzN.g; g.fillStyle = '#0f0c10'; g.fillRect(0, 0, 192, 200); if (an) schrift(g, 'N', 76, 110, 96, '#ff3b46', 700); T.anzN.tex.needsUpdate = true;
    g = T.anzE.g; g.fillStyle = '#a7b098'; g.fillRect(0, 0, 300, 380); if (an) { sieben(g, zahl2(this.P), 14, 120, 78, '#1d241c', null); schrift(g, 'W', 262, 96, 44, '#1d241c', 700); sieben(g, ' 230', 14, 240, 78, '#1d241c', null); schrift(g, 'V', 262, 216, 44, '#1d241c', 700); schrift(g, 'POWER', 150, 330, 40, '#1d241c', 600); } T.anzE.tex.needsUpdate = true; g = T.anzD.g; g.fillStyle = '#a7b098'; g.fillRect(0, 0, 320, 180); sieben(g, zahl2(this.n), 26, 120, 84, '#1d241c', null); schrift(g, 'RPM', 160, 154, 32, '#1d241c', 600); T.anzD.tex.needsUpdate = true;
  }
  aktualisiere(dt) {
    this.uhr += dt; const vorher = this.z.w; dreheBohrer(this.z, min(dt, .1), { an: this.laeuft, s: this.s / 100, dreh: this.dreh }); this.phi -= min(26, this.z.w * .12) * dt * -1; const weg = this.dreh - this.mutter; this.mutter += klemm(weg, -2.5 * dt, 2.5 * dt);
    this.alt_ = vorher; this.takt += dt; if (this.takt > .35) { this.takt = 0; const r = () => 2 * Math.random() - 1, l = this.z.w > 2; this.F = this.zug * (l ? 1 + .006 * r() : 1) - this.tara; if (abs(this.F) < .0004) this.F = 0; this.n = this.z.w * 30 / PI * (l ? 1 + .0015 * r() : 1); this.P = this.laeuft ? BM.U * this.s / 100 * this.z.I * (1 + .004 * r()) : 0; }
    if (this.laeuft && this.z.w < 1 && this.dreh > 0) { this.steht_ += dt; if (this.steht_ > 4) { this.an = false; this.fahrt = null; this.app.melde('Bohrmaschine ausgeschaltet: Im Stillstand fließt so viel Strom, dass die Wicklung verbrennen würde.', 5500); } } else this.steht_ = 0;
    if (this.fahrt) { const q = this.fahrt; if (!this.an) this.schalte(); this.fahrt = q; if (this.laeuft) q.t += dt; if (q.t > 1.5) { q.t = 0; this.trage(); if (this.dreh >= 8) { this.fahrt = null; this.dreh = 0; this.an = false; } else this.dreh += .5; } }
    summen(this.z.w > 3 && this.app.geraeteplatz.geraet === this ? .05 + .05 * this.z.I / 3 : this.laeuft && this.z.w < 1 ? .05 : 0, this.z.w > 3 ? 60 + this.z.w * .9 : 100, 'bohrer'); this.zeige(); return this.an || this.z.w > .01 || abs(weg) > 1e-3 || this.takt < .35 && this.uhr < 1;
  }
}
const zahl2 = v => String(Math.round(v)).padStart(4, ' ');
