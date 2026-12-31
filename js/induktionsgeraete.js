// Drei Versuche zur Induktion mit Geräten aus Schrank 4 in A313: Induktionsgerät LEYBOLD 516 40 mit bewegter Leiterschleife,
// Schmelzrinne samt Ringspule am Netztrafo und ein selbst gewickelter Transformator. Rechnungen in schrankauftraege2.js
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { kugel, bild, ring, seiten, reihe, quer, tief } from './nachbau.js';
import { zahl as n, klemm, front, leuchten, leiste, netzstecker } from './versuchsaufbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { cassy, sensorbox, CASSY, laptop, laptopSchirm } from './laborgeraete.js';
import { netzspule } from './ringversuch.js';
import { achsen, wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { multimeter, energiezaehler, cassyanzeige, zange } from './echtgeraete.js';
import { SCHLEIFEN, STUFEN, FELDLAENGE, SCHLEIFENLAENGE, flaechenspannung, RINNE, FUELLUNG, rinnenschritt, nagelschritt, NAGEL, nagelwiderstand, WICKEL, wickelspannung, lampenlicht } from './schrankauftraege2.js';

const { PI, sin, cos, min, max, round, random } = Math, flach = PI / 2;
neueMaterialien({
  igCreme: { color: '#ebe6d6', roughness: .5 }, igKlar: { color: '#ebe6d6', transparent: true, opacity: .2, roughness: .3, depthWrite: false }, igMagnet: { color: '#33363b', roughness: .45, metalness: .5 }, igPol: { color: '#b9291f', roughness: .5 }, igPlexi: { color: '#dfeef5', transparent: true, opacity: .4, roughness: .1, depthWrite: false },
  igSkala: front(1450, 70, '#f6f3ea', [], g => { g.fillStyle = '#23272b'; g.font = '600 26px Arial'; g.textAlign = 'center'; for (const [k, z] of [[2, 0], [3, 1], [4, 2], [5, 3], [6, 4], [8, 5]]) for (let i = 0; i < k; i++) { const x = 60 + (i + .5) * 1330 / k; g.fillRect(x - 1.5, z % 2 ? 40 : 0, 3, 28); g.fillText(k, x + 14, z % 2 ? 62 : 24); } }),
  igPult: { color: '#d6d2c0', roughness: .55 }, igPultdeck: front(400, 170, '#d6d2c0', [['LEYBOLD', 330, 24, 20, '#23272b', 800], ['Drehzahl', 92, 150, 18], ['Drehmoment', 210, 150, 18], ['347 36', 335, 150, 17]], g => { g.strokeStyle = '#23272b'; g.lineWidth = 3; for (const x of [92, 210]) { g.beginPath(); g.arc(x, 78, 48, .8 * PI, 2.2 * PI); g.stroke(); } }),
  
  igRinne: { color: '#c4c8ca', roughness: .4, metalness: .6 }, igWasser: { color: '#8fc6e0', transparent: true, opacity: .62, roughness: .05 }, igZinn: { color: '#a9adb1', roughness: .7, metalness: .35 }, igFluessig: { color: '#eef0f2', roughness: .06, metalness: .95 }, igGriff: { color: '#e09a35', roughness: .35 }, igBuegel: { color: '#8d8f92', roughness: .4, metalness: .6 }, igLitze: { color: '#c8262c', roughness: .4 },
});
// ---------------------------------------------------------------- Geräte
const NPAAR = [2, 3, 4, 5, 6, 8], BL = .29;
// Grundkörper mit zwei Eisenplatten; dazwischen die Polschuhe. Ursprung unten in der Mitte
function grundkoerper(s, decke = 'igCreme') {
  s.kasten('igCreme', BL, .006, .15, 0, .007, 0).kasten('igCreme', BL, .016, .003, 0, .012, .0755).kasten('igCreme', BL, .016, .003, 0, .012, -.0755); bild(s, 'igSkala', BL - .004, .0145, 0, .012, .0772);
  if (decke) s.kasten(decke, BL, .005, .15, 0, .0625, 0).kasten(decke, BL, .012, .003, 0, .0665, .0755).kasten(decke, BL, .012, .003, 0, .0665, -.0755);
  for (const a of seiten) for (const b of seiten) s.zyl('schwarz', .006, .004, a * .125, .002, b * .06, { n: 14 });
}
const paare = (s, k) => { for (const i of reihe(k)) for (const b of seiten) { const x = -.133 + (i + .5) * .266 / k; s.zyl('igMagnet', .0145, .048, x, .035, b * .053, { n: 28 }).zyl('igPol', .0147, .006, x, .0555, b * .053, { n: 28 }); } };
const schiene = (s, x0, x1) => { s.kasten('igCreme', x1 - x0, .004, .062, (x0 + x1) / 2, .02, 0); for (const b of seiten) s.kasten('mfAlu', x1 - x0, .008, .004, (x0 + x1) / 2, .025, b * .029); };
// Schlitten: hinteres Ende der Schleifen bei x = 0, art hebt eine Schleife hervor
const eckig = (s, i, m, r) => { const L = SCHLEIFENLAENGE, b = SCHLEIFEN[i].b / 2, y = .0312 + i * .0006, S = (x0, z0, x1, z1) => s.kasten(m, Math.hypot(x1 - x0, z1 - z0) + r, r, r, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, Math.atan2(-(z1 - z0), x1 - x0)); S(0, -b, L + .01, -b); if (i === 1) S(0, -b, .028, b); else S(0, -b, 0, b); S(i === 1 ? .028 : 0, b, L + .01, b); };
function schlitten(s) { s.kasten('igPlexi', .352, .002, .05, .169, .0292, 0).kasten('schwarz', .012, .012, .044, .327, .036, 0).zyl('chrom', .0025, .012, .347, .032, 0, { ...quer, n: 10 }); for (const i of reihe(3)) eckig(s, i, 'mfKupferdunkel', .0011); }
function motor(s) { // Experimentiermotor mit dreistufiger Kupplung, Fadenlauf bei y ≈ .035 am unteren Rand der Räder
  s.kasten('spGrauguss', .11, .012, .1, 0, .006, -.05).kasten('spGrauguss', .03, .05, .03, 0, .035, -.07).kasten('mfAlu', .07, .062, .05, 0, .075, -.055).zyl('schwarz', .028, .07, .0, .075, -.112, { ...tief, n: 32 }).zyl('chrom', .004, .09, 0, .075, .0, { ...tief, n: 16 });
}
const KUPPLUNG = [.0075, .015, .03];
const kupplung = s => { KUPPLUNG.forEach((r, i) => { const z = .012 - i * .012; s.zyl('mfAlu', r, .009, 0, 0, z, { ...tief, n: 36 }).zyl('schwarz', r + .0018, .0012, 0, 0, z + .005, { ...tief, n: 36 }); }); s.kasten('rot', .003, .02, .0006, 0, .013, .0184).zyl('schwarz', .006, .012, 0, 0, .022, { ...tief, n: 20 }); };
function steuerpult(s, an = 0) {
  s.kasten('igPult', .2, .042, .085, 0, .024, 0).kasten('igPult', .2, .004, .084, 0, .047, 0, .06); bild(s, 'igPultdeck', .19, .078, 0, .0495, 0, -flach + .06); for (const [x, w] of [[-.0515, .6], [.0045, -.4]]) s.zyl('schwarz', .0135, .016, x, .057, 0, { n: 30 }).kasten('papier', .0014, .0006, .01, x - sin(w) * .006, .0654, -cos(w) * .006, 0, w);
  s.kasten('schwarz', .026, .006, .018, .066, .05, .0).kasten(an ? 'ledrot' : 'rot', .02, .004, .012, .066, .0535, .0).zyl('rot', .005, .006, .066, .052, .026, { n: 18 });
}
// Schmelzrinne: Ring um den Schenkel, Mitte im Nullpunkt, Griff nach vorn
const RI = .0305, RA = .0515, LATHE = (P, n2 = 64) => { const g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n2); g.computeVertexNormals(); return g; };
const rinne = s => { s.dazu('igRinne', LATHE([[RI, 0], [RA, 0], [RA, .022], [RA - .0025, .022], [RA - .0025, .004], [RI + .0025, .004], [RI + .0025, .022], [RI, .022], [RI, 0]]), 0, 0, 0).zyl('chrom', .004, .05, 0, .012, .074, { ...tief, n: 16 }).zyl('chrom', .008, .012, 0, .012, .1, { ...tief, n: 20 }); griff(s, 0, .012, .105); };
const griff = (s, x, y, z) => { s.dazu('igGriff', LATHE([[0, 0], [.0085, 0], [.0115, .012], [.0095, .04], [.0115, .075], [.0135, .1], [.011, .118], [.004, .124], [0, .1245]], 30).rotateX(flach), x, y, z); };
// Ringspule mit fünf Windungen: zwei Holzgriffe und zwei Klemmen, dazwischen steckt ein Nagel
function ringspule(s) {
  for (const i of reihe(5)) ring(s, 'igBuegel', .035, .0032, 0, i * .0105, 0, flach); for (const i of reihe(4)) s.kasten('igBuegel', .007, .0108, .006, 0, .005 + i * .0105, -.035, .4);
  for (const a of seiten) { const y = a < 0 ? 0 : .042; s.rohr('igBuegel', [[a * .035, y, 0], [a * .034, y, .03], [a * .026, .021 + (y - .021) * .6, .055], [a * .026, .021, .075], [a * .026, .021, .13]], .0035, 8, 40).kasten('spGrauguss', .014, .02, .012, a * .024, .023, .088).zyl('chrom', .0025, .022, a * .036, .028, .088, { ...quer, n: 10 }).zyl('chrom', .006, .002, a * .046, .028, .088, { ...quer, n: 18 }); griff(s, a * .026, .021, .13); }
}
const eisenkern = (s, offen) => { s.kasten('rvLack', .15, .04, .04, 0, .0205, 0); for (const a of seiten) s.kasten('rvLack', .04, .11, .04, a * .055, .0955, 0).kasten('mfEisen', .039, .0012, .039, a * .055, .151, 0); if (!offen) eisenjoch(s); }, eisenjoch = s => s.kasten('rvLack', .15, .04, .04, 0, .1715, 0).kasten('schwarz', .03, .006, .046, 0, .194, 0).zyl('chrom', .004, .02, 0, .204, 0, { n: 14 }).zyl('schwarz', .011, .008, 0, .216, 0, { n: 20 });
MODELLE.mfInduktionsgeraet = { baue: s => { grundkoerper(s); paare(s, 8); schiene(s, .12, .2); s.kasten('schwarz', .012, .012, .02, .19, .034, .02); }, blick: .6, schatten: [.4] };
MODELLE.mfSteuergeraet = { baue: (s, stufe) => steuerpult(s, stufe), blick: .45, stufen: ['ausschalten', 'einschalten'], schatten: [.4] };
MODELLE.mfLeiterschleifen = { baue: s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(-.17, -.027, 0)); schlitten(s); s.basis = B; }, laengs: true, blick: .5, schatten: [.3] };
MODELLE.mfSchmelzrinne = { baue: s => rinne(s), blick: .4, schatten: [.4] };
MODELLE.mfGriffspule = { baue: s => { const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(0, .0035, -.08)); ringspule(s); s.basis = B; }, blick: .5, schatten: [.4] };

// ---------------------------------------------------------------- Induktion durch Flächenänderung
const anlassen = p => { const z = p.z; if (z.lauf > 0) { z.lauf = 0; return; } if (z.weg > .001) { p.melde('Schiebe den Schlitten zuerst ganz in das Gerät zurück.'); return; } z.lauf = 1; z.t = 0; z.kurve = []; z.letzt = 0; };
const HX = -.3, HZ = -.02, MX = .4, flaechen = {
  strom: true, blick: [.02, .1, .04, 1.2, .6, -.16, .52], details: [[HX + .06, .05, HZ, .5, .3, -.1, .75], [.2, .12, -.26, .4, .3, 0, .22], [MX - .06, .06, HZ, .32, .24, -.35, .4]], blicke: ['Aufbau', 'Schleife im Feld', 'Messung', 'Motor'],
  wissen: 'Die Schleife beginnt mit ihrem hinteren Ende tief im Magnetfeld. Der Motor zieht sie an einem Faden heraus, dadurch wird die durchsetzte Fläche gleichmäßig kleiner. Die drei Räder der Kupplung verhalten sich wie 1 zu 2 zu 4. Beim Zurückschieben trennt ein Schalter das Messgerät ab.',
  start: { k: 5, art: 0, v: 0, lauf: 0, weg: 0, klar: true, U: 0, t: 0, kurve: [], letzt: 0, bild: 0 },
  felder: (p, z) => [
    tasten(knopf(() => z.lauf > 0 ? 'Motor ausschalten' : 'Motor einschalten', () => anlassen(p), true), knopf('Schlitten zurückschieben', () => { z.lauf = -1; })), tasten(um(p, 'klar', 'Deckplatte durchsichtig', 'Deckplatte zeigen')),
    wahl(p, 'Rad der Kupplung', 'v', STUFEN.map(v => v * 100 + ' cm/s'), () => { z.lauf = min(0, z.lauf); }), wahl(p, 'Leiterschleife', 'art', SCHLEIFEN.map(s => s.n)), wahl(p, 'Magnetpaare', 'k', NPAAR.map(String)),
    werte(['CASSY', () => n(z.U * 1e6, 0) + ' µV'], ['Im Feld noch', () => n(max(0, FELDLAENGE - z.weg) * 100, 1) + ' cm der Schleife'])
  ],
  takt(z, dt) {
    if (z.lauf < 0) { z.weg = max(0, z.weg - .35 * dt); if (!z.weg) z.lauf = 0; z.U *= 1 - min(1, dt * 12); return; }
    const v = z.lauf ? STUFEN[z.v] : 0; z.weg = min(.28, z.weg + v * dt); if (z.weg >= .28) z.lauf = 0; const U = v ? flaechenspannung(NPAAR[z.k], z.art, v, z.weg) : 0; if (U) z.letzt = U; z.U += (U + (v ? (random() - .5) * 5e-6 : 0) - z.U) * min(1, dt * 16);
    if (v) { z.t += dt; if (z.t > (z.kurve.at(-1)?.[0] ?? -1) + .05) z.kurve.push([z.t, z.U * 1e6]); }
  },
  zeile: z => [NPAAR[z.k], n(SCHLEIFEN[z.art].b * 100, 1), STUFEN[z.v] * 100, z.letzt ? n(z.letzt * 1e6, 0) : ''], gesperrt: z => z.lauf > 0,
  bau(A, p) {
    ausruesten(A); A.leiste([.2, -.3, .02], [-.02, -.3, .02]); A.gruppe(s => { grundkoerper(s, null); schiene(s, BL / 2 - .13, .55); s.kasten('schwarz', .012, .02, .05, .545, .03, 0).kasten('schwarz', .02, .014, .014, .5, .03, .038); }, HX, 0, HZ);
    const P = NPAAR.map(k => A.gruppe(s => paare(s, k), HX, 0, HZ)), deck = ['igKlar', 'igCreme'].map(m => A.gruppe(s => { s.kasten(m, BL, .005, .15, 0, .0625, 0); for (const b of seiten) s.kasten(m, BL, .012, .003, 0, .0665, b * .0755); }, HX, 0, HZ));
    const S = A.gruppe(schlitten, 0, 0, HZ), hell = reihe(3).map(i => A.gruppe(s => { eckig(s, i, 'mfKupfer', .0022); s.zyl('schwarz', .003, .012, .327, .046, -.014 + i * .014, { n: 12 }).kasten('schwarz', .01, .006, .012, .327, .054, -.014 + i * .014); }, 0, 0, 0, S));
    A.zieh([.09, .05, .07], [.31, .035, 0], 'Schlitten zurückschieben', { entlang: [1, 0, 0], wenn: () => p.z.lauf <= 0, beginn: () => p.z.weg, zieh: (d, v) => { p.z.lauf = 0; p.z.weg = klemm(v + d, 0, .28); } }, S);
    A.gruppe(motor, MX, 0, HZ); const K = A.gruppe(kupplung, MX, .075, HZ); const faden = A.draht('#f1ecda', .0006); const pult = [0, 1].map(i => A.gruppe(s => steuerpult(s, i), .36, 0, .19)); for (const g of pult) { g.rotation.y = -.25; A.klick([.2, .07, .09], [0, .03, 0], 'Motor ein- oder ausschalten', () => anlassen(p), null, g); }
    const C = A.gruppe(s => { cassy(s); }, -.3, 0, .17); C.rotation.y = -flach; A.gruppe(sensorbox, CASSY.input.B[0], CASSY.h + .003, CASSY.input.B[1], C); const box = [-.3 - CASSY.input.B[1], CASSY.h + .078, .17 + CASSY.input.B[0]];
    A.gruppe(s => laptop(s), .2, 0, -.23); const tex = leinwand(1020, 612, () => {}); laptopSchirm({ gruppe: (...a) => A.gruppe(...a) }, tex, .2, -.23, 0); let alt = '';
    const mess = A.schnur('hellgrau', .0016); A.kabel('schwarz', [-.3 + CASSY.usb, .02, .17 - CASSY.b / 2 + .002], [[-.16, .003, .1], [-.13, .003, -.115], [-.0, .004, -.125]], [.046, .012, -.2], .0018); A.kabel('schwarz', [.3, .02, .15], [[.27, .004, .06], [.33, .005, .08]], [MX - .02, .06, HZ - .14], .0026);
    const zeichne = (g, z) => { g.setTransform(3, 0, 0, 3, 0, 0); g.fillStyle = '#101e30'; g.fillRect(0, 0, 340, 204); const q = achsen(g, 204, [0, 14, 7, 0, 't in s'], [0, 250, 5, 0, 'U in µV']); if (z.kurve.length > 1) q.zug(z.kurve); };
    A.zeige = z => {
      const x = HX - FELDLAENGE / 2 + z.weg, r = KUPPLUNG[z.v]; S.position.x = x; hell.forEach((g, i) => { g.visible = i === z.art; }); P.forEach((g, i) => { g.visible = i === z.k; }); deck[0].visible = z.klar; deck[1].visible = !z.klar; K.rotation.z = -z.weg / r; faden([x + .353, .032, HZ], [MX, .075 - r, HZ + .012 - z.v * .012]);
      pult[0].visible = z.lauf <= 0; pult[1].visible = z.lauf > 0; mess([x + .335, .04, HZ + .01], [x + .36, .05, HZ + .07], [.1, .004, .1], [-.05, .004, .24], [box[0] + .06, .1, box[2] + .02], [box[0] + .004, box[1] + .02, box[2]], box);
      const s = z.kurve.length + '|' + z.kurve[0]?.[1]; if (s !== alt) { alt = s; zeichne(tex.image.getContext('2d'), z); tex.needsUpdate = true; }
    };
  }
};
// ---------------------------------------------------------------- Schmelzrinne und Ringspule am Netztrafo
const TX = -.1, INHALT = [...FUELLUNG.map(f => f.n === 'leer' ? 'Rinne leer' : f.n), 'Ringspule mit Nagel'], NEU = z => { z.T = RINNE.T0; z.L = z.t = 0; z.durch = false; z.guss = false; z.fertig = 0; };
const rinnen = {
  strom: true, blick: [.02, .13, .02, 1.1, .56, -.1, .34], details: [z => z.art > 2 ? [TX + .055, .1, .09, .26, .2, .1, .42] : [TX + .055, .1, .03, .24, .2, .15, .75]], blicke: ['Aufbau', 'Rinne von oben'],
  wissen: 'Die Netzspule hat 500 Windungen und hängt mit ihrem eigenen Kabel direkt am Stromnetz. Der Energiemesser in der Steckdose zeigt ihren Strom. Ein Thermoelement am Mobile-CASSY misst die Temperatur in der Rinne. Der Strom in der Rinne lässt sich nicht direkt messen, er ist bei geschlossenem Kern ungefähr 500-mal so groß wie der Strom der Netzspule. An der Ringspule misst ihn die Stromzange. Die Rinne ist die zweite Spule mit nur einer Windung, die Ringspule hat fünf dicke Windungen. Die Zeit lässt sich fünfmal schneller ablaufen. Gewicht und Widerstand der Metallteile sind geschätzt.',
  start: { art: 0, joch: true, an: false, raffer: false, T: 21, L: 0, t: 0, I2: 0, durch: false, guss: false, fertig: 0 },
  felder: (p, z) => [
    wahl(p, 'Einsatz', 'art', INHALT, () => { z.an = false; NEU(z); }), tasten(um(p, 'an', 'Netzspule einschalten', 'Netzspule ausschalten', v => { if (v) z.t = 0; }, true), um(p, 'raffer', 'Zeit × 5', 'Zeit normal')), tasten(um(p, 'joch', 'Joch auflegen', 'Joch abnehmen'), knopf(() => z.art > 2 ? 'Neuer Nagel' : 'Abkühlen und neu füllen', () => { z.an = false; NEU(z); })),
    werte(['Temperatur', () => z.art > 2 ? 'aus der Glühfarbe etwa ' + n(round(z.T / 50) * 50, 0) + ' °C' : n(z.T, 0) + ' °C'], ['Energiemesser', () => n(rinnen.I1(z), 2) + ' A'], ...(z.art > 2 ? [['Stromzange', () => n(z.I2, 0) + ' A']] : []), ['Zustand', () => rinnen.zustand(z)], ['Stoppuhr', () => n(z.fertig || z.t, 0) + ' s'])
  ],
  zustand: z => z.art === 0 ? z.L >= 1 ? 'Wasser verdampft' : z.T >= 99.9 ? 'Wasser kocht' : 'Wasser' : z.art === 1 ? z.L >= 1 ? 'Zinn geschmolzen' : z.L > 0 ? 'Zinn schmilzt' : 'Zinn fest' : z.art === 3 ? z.durch ? 'Nagel durchgeschmolzen' : z.T > 600 ? 'Nagel glüht' : 'Nagel' : z.T > 520 ? 'Rinne glüht dunkelrot' : 'leer',
  I1: z => z.an ? z.I2 * (z.art > 2 ? 5 : 1) / RINNE.n1 + (z.joch ? .15 : 1.6) : 0,
  takt(z, dt, p) {
    const T = dt * (z.raffer ? 5 : 1); for (let t = 0; t < T; t += .04) { const h = min(.04, T - t); z.I2 = z.art > 2 ? nagelschritt(z, z.an, z.joch, h) : rinnenschritt(z, z.art, z.an, z.joch, h); } if (!z.an) z.I2 = 0; if (z.an) z.t += T; if (z.art === 1 && z.L > .97) z.guss = true;
    if (!z.fertig && (z.art === 0 && z.T >= 99.9 || z.art === 1 && z.L >= 1 || z.art === 3 && z.durch)) z.fertig = z.t; if (z.T > 640 && z.art < 3) { z.T = 640; if (z.an) { z.an = false; p.melde('Die Rinne glüht schon. Die Sicherung der Netzspule hat abgeschaltet.'); } }
  },
  zeile: z => [INHALT[z.art] + (z.joch ? '' : ', ohne Joch'), n(z.fertig || z.t, 0), n(rinnen.I1(z), 2), n(z.I2, 0), n(z.T, 0)],
  bau(A, p) {
    ausruesten(A); const Z = .02, u = [TX + .055, .07, Z], i1 = energiezaehler(A, -.36, .0, .2), th = cassyanzeige(A, 'Temperatur', '°C', .34, .06, -.3), i2 = zange(A, u[0] + .096, .083, Z + .092); A.leiste([...i1.hinten, .03]); i2.g.rotation.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))); const stuetze = A.gruppe(s => s.kasten('spMorse', .08, .05, .05, u[0] + .17, .025, Z + .108));
    A.gruppe(s => eisenkern(s, true), TX, 0, Z); const J = A.gruppe(eisenjoch, TX, 0, Z), sp = A.gruppe(netzspule, TX - .055, .0415, Z); sp.rotation.y = PI; const wippe = ['rvWippeAus', 'rvWippeAn'].map((m, i) => A.gruppe(s => s.kasten(m, .005, .0125, .019, .0535, .0745, 0, 0, 0, i ? -.18 : .18), 0, 0, 0, sp)); A.klick([.05, .1, .1], [.04, .05, 0], 'Netzspule ein- oder ausschalten', () => { p.z.an = !p.z.an; if (p.z.an) p.z.t = 0; }, null, sp);
    A.klick([.15, .06, .05], [0, .18, 0], 'Joch abnehmen oder auflegen', () => { p.z.joch = !p.z.joch; }, null, J); A.gruppe(s => { const [x, y, z] = i1.dose; s.zyl('schwarz', .0185, .03, x, y, z - .001, { ...tief, n: 28, r2: .012 }); A.legen(s, 'schwarz', [TX - .13, .068, Z], [[TX - .17, .05, Z + .02], [-.29, .008, Z + .1]], [x + .004, y, z + .012], .0034); });
    const rin = A.gruppe(rinne, ...u), spu = A.gruppe(ringspule, u[0], .062, Z), wasser = A.gruppe(s => s.dazu('igWasser', LATHE([[RI + .0026, 0], [RA - .0026, 0], [RA - .0026, .0125], [RI + .0026, .0125], [RI + .0026, 0]]), 0, 0, 0), u[0], u[1] + .0042, u[2]), korn = A.gruppe(s => { for (const i of reihe(34)) { const w = i * 2.4, r = RI + .007 + (i % 3) * .0035; s.kasten('igZinn', .0065, .005, .005, cos(w) * r, .0025 + (i % 4) * .0024, sin(w) * r, i, i * 1.7, i * .6); } }, u[0], u[1] + .0042, u[2]), guss = ['igFluessig', 'igZinn'].map(m => A.gruppe(s => s.dazu(m, LATHE([[RI + .0026, 0], [RA - .0026, 0], [RA - .0026, .0062], [RI + .0026, .0062], [RI + .0026, 0]]), 0, 0, 0), u[0], u[1] + .0042, u[2]));
    const glut = A.eben(LATHE([[RI - .0004, 0], [RA + .0004, 0], [RA + .0004, .0224], [RI - .0004, .0224], [RI - .0004, 0]]), leuchten({ color: '#ff3a10', opacity: 0, side: THREE.DoubleSide }), ...u), nagel = A.eben(new THREE.CylinderGeometry(.0014, .0014, .05, 14).rotateZ(flach), leuchten({ color: '#6a6d70' }), u[0], .085, Z + .1), stueck = seiten.map(a => A.eben(new THREE.CylinderGeometry(.0014, .0009, .02, 12).rotateZ(a * flach), leuchten({ color: '#6a6d70' }), u[0] + a * .016, .085, Z + .1)), schein = A.punkt(.09, '#ff7a30', u[0], .085, Z + .1);
    const dampf = reihe(9).map(() => A.gruppe(s => kugel(s, 'dvNebel', .011, 0, 0, 0, 10))), blasen = reihe(14).map(() => A.gruppe(s => kugel(s, 'spWeiss', .0016, 0, 0, 0, 8))); const fuehler = A.gruppe(s => { const e = [u[0] + .042, u[1] + .007, Z + .012], o = [u[0] + .085, u[1] + .075, Z + .0]; s.rohr('chrom', [e, o], .0013, 10, 2, false).rohr('schwarz', [o, [u[0] + .1, u[1] + .099, Z - .002]], .004, 12, 2, false); A.legen(s, 'schwarz', [u[0] + .1, u[1] + .099, Z - .002], [[.16, .14, -.03], [.26, .03, -.08]], th.fuehler, .0014); }); // Thermoelement NiCr-Ni in der Rinne
    const kalt = new THREE.Color('#5d6063'), rot = new THREE.Color('#ff4a12'), weiss = new THREE.Color('#fff3c4'), farbe = T => T < 650 ? kalt.clone().lerp(rot, klemm((T - 480) / 170, 0, 1) * .8) : rot.clone().lerp(weiss, klemm((T - 700) / 800, 0, 1));
    A.zeige = (z, dt) => {
      const R = z.art < 3, t = performance.now() / 1000; rin.visible = R; spu.visible = !R; J.visible = true; J.position.set(z.joch ? TX : TX + .26, z.joch ? 0 : -.15, z.joch ? Z : .2); wippe[0].visible = !z.an; wippe[1].visible = z.an;
      wasser.visible = z.art === 0 && z.L < .99; wasser.scale.y = max(.06, 1 - z.L); korn.visible = z.art === 1 && !z.guss; korn.scale.y = max(.1, 1 - z.L); guss[0].visible = z.art === 1 && z.L > .04; guss[0].scale.y = z.guss ? 1 : max(.08, z.L); guss[1].visible = z.art === 1 && z.guss && z.L <= .04;
      const kocht = z.art === 0 && z.T >= 99 && z.L < .99 && z.an; dampf.forEach((g, i) => { g.visible = kocht || z.art === 0 && z.T > 80 && z.L < .99 && i < 3; const f = (t * .45 + i / 9) % 1, w = i * 2.4; g.position.set(u[0] + cos(w) * .036 + .02 * sin(i + t), u[1] + .03 + f * .16, u[2] + sin(w) * .036); g.scale.setScalar(.35 + f * .9); }); blasen.forEach((g, i) => { const w = i * 2.4 + round(t * 5 + i) * 1.3; g.visible = kocht && (t * 6 + i) % 2 < 1.4; g.position.set(u[0] + cos(w) * .04, u[1] + .017 * (1 - z.L) + .002, u[2] + sin(w) * .04); });
      glut.visible = R && z.T > 430; glut.material.opacity = klemm((z.T - 430) / 400, 0, .55); nagel.visible = !R && !z.durch; stueck.forEach(g => { g.visible = !R && z.durch; g.material.color.copy(farbe(z.T)); }); nagel.material.color.copy(farbe(z.T)); schein.visible = !R && z.T > 650; schein.material.opacity = klemm((z.T - 650) / 1100, 0, .75);
      const I1 = rinnen.I1(z); i1(n(I1, 2), Math.round(z.an ? R ? z.I2 ** 2 * RINNE.R + 14 : z.durch ? 14 : z.I2 ** 2 * (NAGEL.Rs + nagelwiderstand(z.T)) + 14 : 0)); i2(z.an ? n(z.I2, 0) : '0'); i2.g.visible = stuetze.visible = !R; fuehler.visible = R; th(R ? n(z.T, 0) : '21');
    };
  }
};
// ---------------------------------------------------------------- Transformator selbst wickeln
const WMAX = 16, wickeln = {
  strom: true, blick: [.02, .12, .02, .96, .5, -.12, .3], details: [[TX + .06, .1, .04, .24, .2, .1, .3], [.2, .07, .1, .24, .2, 0, .25]], blicke: ['Aufbau', 'Wicklung', 'Lampe'],
  wissen: 'Die Netzspule hat 500 Windungen an 230 Volt. Für die zweite Spule genügt ein Laborkabel, das du um den anderen Schenkel legst. Hier ist die Spannung klein und ungefährlich. Ab sechs Volt brennt die Lampe durch.',
  start: { n: 1, kern: 0, an: false, kaputt: false, heiss: 0 },
  felder: (p, z) => [
    tasten(knopf('Eine Windung dazu', () => { if (z.n < WMAX) z.n++; }, true, () => z.n >= WMAX), knopf('Eine Windung weg', () => { if (z.n) z.n--; }, false, () => !z.n)), tasten(um(p, 'an', 'Netzspule einschalten', 'Netzspule ausschalten', null, true), knopf('Neue Lampe', () => { z.kaputt = false; z.heiss = 0; }, false, () => !z.kaputt)), wahl(p, 'Eisenkern', 'kern', ['geschlossen', 'ohne Joch', 'ganz ohne']),
    werte(['Windungen', () => String(z.n)], ['Voltmeter', () => n(wickeln.U(z), 2) + ' V'], ['Lampe', () => wickeln.lampe(z)])
  ],
  U: z => z.an ? wickelspannung(z.n, z.kern) : 0, lampe: z => { const l = z.kaputt ? 0 : lampenlicht(wickeln.U(z)); return z.kaputt ? 'durchgebrannt' : l <= 0 ? 'dunkel' : l < .25 ? 'glimmt' : l < .8 ? 'schwach' : l < 1.3 ? 'richtig hell' : 'zu hell'; },
  takt(z, dt, p) { if (wickeln.U(z) > 6 && !z.kaputt) { z.heiss += dt; if (z.heiss > .6) { z.kaputt = true; p.melde('Die Lampe ist durchgebrannt. Sie verträgt nur 3,5 Volt.'); } } },
  zeile: z => [z.n, ['geschlossen', 'ohne Joch', 'ohne Eisen'][z.kern], n(wickeln.U(z), 2), wickeln.lampe(z)],
  bau(A, p) {
    ausruesten(A); const Z = .02, X = TX + .055, uM = multimeter(A, 'V', .36, .0, -.25, true), L = [.17, .12];  const U = A.gruppe(s => eisenkern(s, true), TX, 0, Z), J = A.gruppe(eisenjoch, TX, 0, Z), sp = A.gruppe(netzspule, TX - .055, .0415, Z); sp.rotation.y = PI; const wippe = ['rvWippeAus', 'rvWippeAn'].map((m, i) => A.gruppe(s => s.kasten(m, .005, .0125, .019, .0535, .0745, 0, 0, 0, i ? -.18 : .18), 0, 0, 0, sp)); A.klick([.05, .1, .1], [.04, .05, 0], 'Netzspule ein- oder ausschalten', () => { p.z.an = !p.z.an; }, null, sp);
    A.gruppe(s => { leiste(s, -.075, -.194, .252); A.legen(s, 'schwarz', [TX - .13, .068, Z], [[TX - .18, .04, Z + .02], [TX - .2, .006, Z - .06], [-.25, .03, -.2]], [-.152, .078, -.2], .0034); netzstecker(s, -.1456, -.194); }); A.klick([.15, .06, .05], [0, .18, 0], 'Joch abnehmen oder auflegen', () => { p.z.kern = p.z.kern ? 0 : 1; }, null, J);
    const y0 = .048, dy = .0062, r = .0024, W = reihe(WMAX).map(i => A.gruppe(s => { const P = [], a = .0235; for (let k = 0; k <= 32; k++) { const w = k / 32 * 2 * PI + PI / 4, c = cos(w), q = sin(w), m = 1 / (Math.abs(c) ** 6 + Math.abs(q) ** 6) ** (1 / 6); P.push([X + c * a * m, y0 + (i + k / 32) * dy, Z + q * a * m]); } s.rohr('igLitze', P, r, 8, 64); }));
    A.klick([.075, .12, .075], [X, .1, Z], 'Noch eine Windung wickeln', () => { if (p.z.n < WMAX) p.z.n++; }); const anf = A.schnur('rot', r), end = A.schnur('rot', r), E = [X + .0235 * .89, Z + .0235 * .89];
    A.gruppe(s => { s.kasten('spMorse', .07, .014, .05, L[0], .007, L[1]).zyl('messing', .0075, .016, L[0], .022, L[1], { n: 24 }); for (const a of seiten) s.zyl(a > 0 ? 'rot' : 'blau', .005, .012, L[0] + a * .026, .02, L[1], { n: 18 }); kugel(s, 'glas', .0085, L[0], .038, L[1], 24); }); const wendel = A.punkt(.012, '#fff2c8', L[0], .038, L[1] + .004), schein = A.punkt(.16, '#ffd070', L[0], .038, L[1] + .006), schwarz = A.eben(new THREE.SphereGeometry(.0083, 18, 12), leuchten({ color: '#1c1512', opacity: .55 }), L[0], .038, L[1]);
    A.kabel('blau', uM.buchse(-1), [[.26, .004, .0]], [L[0] - .026, .026, L[1]]); A.kabel('rot', uM.buchse(1), [[.4, .004, .02], [.32, .004, .12]], [L[0] + .026, .026, L[1]]);
    A.zeige = z => {
      W.forEach((g, i) => { g.visible = i < z.n; }); U.visible = z.kern < 2; J.visible = true; J.position.set(z.kern ? TX + .02 : TX, z.kern ? -.15 : 0, z.kern ? .2 : Z); wippe[0].visible = !z.an; wippe[1].visible = z.an; const hoch = y0 + z.n * dy;
      if (z.n) { anf([E[0], y0, E[1]], [E[0] + .03, .02, E[1] + .03], [.1, .004, .1], [L[0] - .05, .02, L[1] + .02], [L[0] - .026, .026, L[1]]); end([E[0], hoch, E[1]], [E[0] + .035, hoch - .01, E[1] + .03], [.12, .01, .16], [L[0] + .02, .008, L[1] + .06], [L[0] + .05, .024, L[1] + .02], [L[0] + .026, .026, L[1]]); } else { anf([.02, .004, .08], [.1, .004, .1], [L[0] - .05, .02, L[1] + .02], [L[0] - .026, .026, L[1]]); end([.04, .004, .13], [.12, .004, .16], [L[0] + .02, .008, L[1] + .06], [L[0] + .05, .024, L[1] + .02], [L[0] + .026, .026, L[1]]); }
      const l = z.kaputt ? 0 : lampenlicht(wickeln.U(z)); wendel.visible = l > .01; wendel.material.opacity = min(1, .25 + l); wendel.scale.setScalar(.006 + .009 * min(1.5, l)); schein.visible = l > .1; schein.material.opacity = min(.85, l * .6); schein.scale.setScalar(.06 + .16 * min(1.6, l)); schwarz.visible = z.kaputt; uM(n(wickeln.U(z), 2));
    };
  }
};
export const INDUKTIONSGERAETE = { flaecheninduktion: flaechen, schmelzrinne: rinnen, trafowickeln: wickeln };
