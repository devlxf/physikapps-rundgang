// Zwei Versuche mit Helmholtz-Spulen: das blaue Spulenpaar Leybold 555 06 im Experimentierständer 555 05 (Schrank A313-O4)
// und der Kompass zwischen Erdfeld und Spulenfeld. Rechnungen stehen in schrankauftraege3.js.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { mat, neueMaterialien } from './material.js';
import { MODELLE, helmholtz, HELMHOLTZ } from './modelle.js';
import { flaeche, schrift, strich, ring, seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, leuchten, front } from './versuchsaufbau.js';
import { regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { messbild } from './hallversuche.js';
import { quelle, doppelnetz, multimeter, steckpunkt, tesla, widerstand } from './echtgeraete.js';
import { hallsonde } from './oberschrankgeraete.js';
import { feldspule } from './induktion.js';
import { PAAR, KOMPASS, PAARSCHALTUNG, BERDE, spulenfeld, nadelgegen, paarfeld } from './schrankauftraege3.js';

const { PI, sin, cos, abs, min, max, round, hypot, atan2 } = Math, GR = PI / 180;
neueMaterialien({
  ehBlau: { color: '#1f4f96', roughness: .3, metalness: .12 }, ehHell: { color: '#e4dfcf', roughness: .5 }, ehKupfer: flaeche(512, 256, '#b8662a', (g, b, h) => { for (let i = 0; i < 26; i++) { const y = i * h / 26; g.fillStyle = 'rgba(255,205,140,.5)'; g.fillRect(0, y + 2, b, 3); g.fillStyle = 'rgba(60,22,4,.5)'; g.fillRect(0, y + 7, b, 2.4); } }, { roughness: .32, metalness: .45 }),
  ehHolz: { color: '#c49a63', roughness: .7 }, 
  ehRose: flaeche(900, 900, '#f6f4ea', g => {
    g.translate(450, 450); for (let i = 0; i < 180; i++) { const w = i * 2 * GR, l = i % 5 ? 24 : i % 15 ? 40 : 58; g.strokeStyle = '#17191c'; g.lineWidth = i % 5 ? 3 : 5.5; strich(g, sin(w) * 438, -cos(w) * 438, sin(w) * (438 - l), -cos(w) * (438 - l)); }
    for (let i = 0; i < 12; i++) { const w = i * 30, z = w > 180 ? 360 - w : w; schrift(g, String(z), sin(w * GR) * 338, -cos(w * GR) * 338, 56, '#17191c', 700); }
    g.strokeStyle = '#c1272d'; g.lineWidth = 11; for (const w of [45, -45]) strich(g, sin(w * GR) * 446, -cos(w * GR) * 446, sin(w * GR) * 352, -cos(w * GR) * 352); for (const w of [45, -45]) schrift(g, '45', sin(w * GR) * 306, -cos(w * GR) * 306, 54, '#c1272d', 700);
  }, { roughness: .6 }),
  ehNordpfeil: flaeche(1000, 200, '#f7f6f0', g => { g.strokeStyle = g.fillStyle = '#1d5fa8'; g.lineWidth = 12; strich(g, 60, 130, 880, 130); g.beginPath(); g.moveTo(960, 130); g.lineTo(870, 96); g.lineTo(870, 164); g.fill(); schrift(g, 'Erdmagnetfeld (waagerechter Anteil)', 400, 64, 40, '#17191c', 600); schrift(g, 'Norden', 890, 64, 44, '#1d5fa8', 700); }),
});
// Spule eines Paars: schwarzer Spulenkörper mit breiter Kupferwicklung, Achse längs z, Mitte im Ursprung
function paarspule(s, z, vorn) {
  const { R } = PAAR, b = .0105, L = (P, m) => s.dazu(m, new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), 96), 0, PAAR.y, z, PI / 2);
  L([[R - .008, -b], [R - .008, b], [R - .005, b], [R - .005, -b]], 'schwarz'); L([[R + .0065, -b + .002], [R + .0065, b - .002]], 'ehKupfer'); for (const v of seiten) L([[R - .008, v * (b - .0014)], [R + .0105, v * (b - .0014)], [R + .0105, v * (b + .0008)], [R - .008, v * (b + .0008)]].slice(0, 5)[v > 0 ? 'slice' : 'reverse'](), 'schwarz');
  // Haltestange mit Klemmklotz, Steckerstift, Rändelhülse und Buchse
  const u = PAAR.y - R - .0105; s.kasten('schwarz', .026, .02, .019, 0, u - .004, z).zyl('chrom', .0042, u - .055, 0, (u + .055) / 2 - .008, z, { n: 20 }).zyl('chrom', .002, .016, .021, u - .002, z, { ...quer, n: 14 }).zyl('schwarz', .0052, .012, -.019, u - .002, z, { ...quer, n: 18 });
  s.zyl('schwarz', .0098, .026, 0, .064, z, { n: 26, r2: .0088 }); for (const i of reihe(14)) s.kasten('anthrazit', .0016, .022, .0016, cos(i * PI / 7) * .0096, .064, z + sin(i * PI / 7) * .0096, 0, -i * PI / 7);
}
// Experimentierständer 555 05: Grundplatte 240 × 180 × 50 mm, Säule 280 mm, drehbarer U-Halter. griff: Neigung des Halters
export function experimentierstaender(s, neigung = 0) {
  const f = new THREE.Shape(), b = .117, t = .087, r = .012; f.moveTo(-b + r, -t); f.lineTo(b - r, -t); f.quadraticCurveTo(b, -t, b, -t + r); f.lineTo(b, t - r); f.quadraticCurveTo(b, t, b - r, t); f.lineTo(-b + r, t); f.quadraticCurveTo(-b, t, -b, t - r); f.lineTo(-b, -t + r); f.quadraticCurveTo(-b, -t, -b + r, -t);
  s.dazu('ehBlau', new THREE.ExtrudeGeometry(f, { depth: .037, bevelEnabled: true, bevelSize: .003, bevelThickness: .0045, bevelSegments: 4, curveSegments: 10 }).rotateX(-PI / 2), 0, .0085, 0); for (const [x, z] of [[-.095, .066], [-.095, -.066], [.095, 0]]) s.zyl('schwarz', .011, .005, x, .0025, z, { n: 22 });
  s.kasten('mfAlu', .03, .0008, .012, -.085, .0504, .068).kasten('ehBlau', .03, .28, .046, .088, .19, 0).kasten('schwarz', .0325, .1, .0475, .0885, .11, 0).zyl('messing', .0045, .006, .088, .062, .0245, { ...tief, n: 18 });
  // U-Halter: Lagerring an der Säule, zwei Schenkel im Abstand 140 mm nach links
  s.zyl('schwarz', .038, .02, .108, PAAR.y, 0, { ...quer, n: 48 }).zyl('ehHell', .036, .018, .066, PAAR.y, 0, { ...quer, n: 48 }).zyl('schwarz', .021, .0185, .0655, PAAR.y, 0, { ...quer, n: 36 }); const c = cos(neigung), q = sin(neigung), P = (v, x) => [x, PAAR.y + v * .07 * c, v * .07 * q];
  s.kasten('ehHell', .015, .152, .024, .062, PAAR.y, 0, neigung); for (const v of seiten) { const [x, y, z] = P(v, -.012); s.kasten('ehHell', .16, .012, .02, x, y, z, neigung); s.kasten('schwarz', .026, .015, .023, x - .045, y, z, neigung); }
}
export function kleinespaar(s, neigung = 0) { experimentierstaender(s, neigung); for (const v of seiten) paarspule(s, v * PAAR.R / 2, v > 0); }
MODELLE.helmholtzklein = { baue: s => { const alt = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeRotationY(PI / 2)); kleinespaar(s); s.basis.copy(alt); }, schatten: [.4] };
// Demonstrationskompass: flache Dose mit Skala, die Null liegt bei −z der Dose quer zur Spulenachse … gedreht wird beim Einsetzen
function dose(s, r) {
  s.zyl('messing', r, .007, 0, .0035, 0, { n: 64 }).zyl('messing', r * 1.02, .0022, 0, .0011, 0, { n: 64 }); const q = new THREE.CircleGeometry(r * .955, 72); s.dazu('ehRose', q.rotateX(-PI / 2), 0, .0073, 0); ring(s, 'messing', r * .975, r * .03, 0, .0078, 0, PI / 2); s.zyl('chrom', .0007, .006, 0, .01, 0, { n: 10 });
}
const nadelbau = r => s => { for (const [v, m] of [[-1, 'rot'], [1, 'metall']]) { const f = new THREE.Shape(); f.moveTo(-r * .085, 0); f.lineTo(0, r * .84); f.lineTo(r * .085, 0); f.closePath(); s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: .0008, bevelEnabled: false }).rotateX(v < 0 ? -PI / 2 : PI / 2), 0, v < 0 ? 0 : .0008, 0); } s.zyl('messing', r * .09, .0024, 0, .0008, 0, { n: 24 }); };
// ================================================================ Kompass im Spulenfeld
const MX = -.13, MZ = .02, HOEHE = [HELMHOLTZ.y, PAAR.y, .24], kmass = [.05, .0285, .044], rundN = (v, s) => round(v / s) * s, stromvon = z => z.an ? z['I' + z.art] * (z.um ? -1 : 1) : 0;
const zielwinkel = z => nadelgegen(z.art, stromvon(z), z.dreh * GR), anzeigewinkel = z => { const w = z.w / GR; return ((w + 180) % 360 + 360) % 360 - 180; };
const kompassversuch = {
  strom: true, blick: z => [MX + .16, .16, .02, [1.36, 1.24, 1.3][z.art], .64, .12, .5], details: [z => [MX, HOEHE[z.art] - .02, MZ, [.3, .21, .25][z.art], .24, 0, 1.45], z => z.art === 2 ? [MX, .235, MZ, .5, .42, -z.dreh * GR + .02, .16] : [MX, HOEHE[z.art], MZ, [.62, .42][z.art], .4, .5, .42]], blicke: ['Aufbau', 'Nadel von oben', 'Aus der Nähe'],
  wissen: 'Waagerecht wirken in Heidenheim etwa 20 Mikrotesla. Das ganze Erdmagnetfeld ist stärker, zeigt aber steil nach unten in den Boden. Die Stromstärken sind winzig, deshalb muss der Regler sehr fein sein. Steht ein Magnet oder ein Eisenstativ in der Nähe, stimmt das Ergebnis nicht mehr. Von oben betrachtet zeigen wir die Spulen durchsichtig, damit die Nadel zu sehen ist.',
  start: { art: 0, an: false, um: false, I0: 0, I1: 0, I2: 0, dreh: 24, w: 24 * GR, om: 0, pfeile: false },
  felder: (p, z) => [
    wahl(p, 'Spule', 'art', ['große Spulen', 'kleines Paar', 'rote Spule'], () => { z.om += 1.5; p.app.unruhe(5000); }),
    { ...regler(p, 'Spule mit Skala drehen', 'dreh', -40, 40, 1, '°', 0, () => p.app.unruhe(4000)) },
    ...KOMPASS.map((k, i) => ({ ...regler(p, 'Strom', 'I' + i, 0, k.Imax, k.stufe, 'mA', k.stufe < 1 ? 1 : 0, () => p.app.unruhe(4000)), wenn: () => z.art === i })),
    tasten(um(p, 'an', 'Netzgerät ein', 'Netzgerät aus', () => p.app.unruhe(5000), true), um(p, 'um', 'Strom umpolen', 'Strom zurückpolen', () => p.app.unruhe(5000)), um(p, 'pfeile', 'Feldpfeile zeigen', 'Feldpfeile ausblenden')),
    werte(['Strom', () => n(stromvon(z), 1) + ' mA'], ['Nadel auf der Skala', () => n(abs(anzeigewinkel(z))) + '°'], ['Feld der Spule', () => n(1e6 * abs(spulenfeld(z.art, stromvon(z))), 1) + ' µT'])
  ],
  zeile: z => [KOMPASS[z.art].kurz, n(stromvon(z), 1), n(abs(anzeigewinkel(z))), n(1e6 * abs(spulenfeld(z.art, stromvon(z))), 1)],
  takt(z, dt, p) { const N = max(1, Math.ceil(dt * 160)), h = min(dt, .1) / N; for (let k = 0; k < N; k++) { const [s, B] = zielwinkel(z); z.om += (-52 * (B / BERDE) * sin(z.w - s) - 2.1 * z.om) * h; z.w += z.om * h; } if (abs(z.om) > .004) p.app.unruhe(300); },
  bau(A, p) {
    ausruesten(A); A.gruppe(s => { s.kasten('papier', .3, .0006, .06, 0, .001, 0); s.dazu('ehNordpfeil', new THREE.PlaneGeometry(.3, .06).rotateX(-PI / 2), 0, .0015, 0); }, .16, 0, .235);
    const Q = doppelnetz(A, .43, -.03, -.3), mA = multimeter(A, 'mA', .52, .16, -.35), RW = [.36, .13]; A.leiste([...Q.hinten, .04]); widerstand(A, 5, ...RW, -.3).setze(1); // Schiebewiderstand 320 Ω begrenzt den Strom
    const rk = a => steckpunkt([RW[0], .05, RW[1] + a * .09], [0, 1, 0]); A.kabel('rot', Q.buchse(0, 1), [[.42, .03, .07]], rk(-1)); A.kabel('rot', rk(1), [[.42, .02, .26]], mA.buchse(1));
    // Drei Spulen auf einem gemeinsamen Drehpunkt, Achse längs z. Der Kompass steht in der Mitte auf einem Holzklotz
    const D = A.gruppe(() => {}, MX, 0, MZ);
    const T = [
      A.gruppe(s => { helmholtz(s, HELMHOLTZ.y); s.zyl('ehHolz', .05, .012, 0, .046, 0, { n: 48 }).zyl('ehHolz', .012, HELMHOLTZ.y - .078, 0, (HELMHOLTZ.y - .078) / 2 + .05, 0, { n: 28 }).zyl('ehHolz', .056, .012, 0, HELMHOLTZ.y - .024, 0, { n: 56 }).kasten('ehHolz', .1, .01, .12, 0, .035, 0); }, 0, 0, 0, D),
      A.gruppe(s => { kleinespaar(s, PI / 2); s.zyl('ehHolz', .018, .012, 0, .056, 0, { n: 32 }).zyl('ehHolz', .0075, PAAR.y - .078, 0, (PAAR.y - .078) / 2 + .058, 0, { n: 24 }).zyl('ehHolz', .03, .005, 0, PAAR.y - .0205, 0, { n: 44 }); }, 0, 0, 0, D),
      A.gruppe(s => { const alt = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeRotationY(PI / 2).setPosition(0, .24, 0)); feldspule(s); s.basis.copy(alt); s.kasten('ehHolz', .074, .008, .5, 0, .24 - .0445, 0); for (const v of seiten) s.kasten('ehHolz', .05, .006, .02, 0, .24 - .0505, v * .19); }, 0, 0, 0, D),
    ];
    // Wicklung der roten Spule: durchsichtig, sobald man von oben auf die Nadel schaut
    const draht = [], haut = mat('drahtrot~', A.W.raum).clone(); Object.assign(haut, { transparent: true, opacity: .16, depthWrite: false }); T[2].traverse(o => { if (o.isMesh && o.material === mat('drahtrot~', A.W.raum)) draht.push([o, o.material]); });
    const Ks = kmass.map((r, i) => { const y = [HELMHOLTZ.y - .018, PAAR.y - .018, .24 - .0405][i], g = A.gruppe(s => dose(s, r), 0, y, 0, D); g.rotation.y = -PI / 2; const nd = A.gruppe(nadelbau(r), 0, y + .0112, 0, D); return { g, nd, y }; });
    // Feldpfeile über dem Kompass: Länge im Maßstab 20 µT = Kompassradius
    const pfeil = farbe => { const m = leuchten({ color: farbe, opacity: .95 }), g = new THREE.Group(), a = new THREE.Mesh(new THREE.BoxGeometry(1, .0016, .0026), m), b = new THREE.Mesh(new THREE.ConeGeometry(.0042, .011, 18).rotateZ(-PI / 2), m); a.position.x = .5; g.add(a, b); a.raycast = b.raycast = () => {}; A.g.add(g); return (x, y, z, dx, dz) => { const l = hypot(dx, dz); g.visible = l > .004; if (!g.visible) return; g.position.set(x, y, z); g.rotation.y = -atan2(dz, dx); a.scale.x = max(.001, l - .01); a.position.x = (l - .01) / 2; b.position.x = l - .0055; }; }, pf = ['#4aa3ff', '#ff5b50', '#ffe066'].map(pfeil);
    A.zieh([.42, .1, .34], [0, .06, 0], 'Spule drehen', { entlang: [1, 0, 0], beginn: () => p.z.dreh, zieh: (d, v) => { p.z.dreh = round(klemm(v + d * 160, -40, 40)); p.app.unruhe(3000); } }, D);
    const kr = A.schnur('rot', .0018), kb = A.schnur('blau', .0018), ort = (x, y, z, w) => [MX + x * cos(w) + z * sin(w), y, MZ - x * sin(w) + z * cos(w)], br = T.map((t, i) => A.gruppe(s => { if (i === 0) A.legen(s, 'schwarz', [.012, .016, .144], [[.05, .012, .17], [.12, .01, .08], [.1, .01, -.1], [.04, .012, -.17]], [-.012, .016, -.144], .0017); if (i === 1) s.rohr('schwarz', [[-.026, PAAR.y - .0805, .034], [-.05, .13, .03], [-.05, .13, -.03], [-.026, PAAR.y - .0805, -.034]], .0017, 8); }, 0, 0, 0, t));
    A.zeige = z => {
      const w = z.dreh * GR, von = p.nah === 1; D.rotation.y = -w; T.forEach((t, i) => { t.visible = i === z.art; }); Ks.forEach((k, i) => { k.g.visible = k.nd.visible = i === z.art; k.nd.rotation.y = -PI / 2 - z.w; }); for (const [o, m] of draht) o.material = von ? haut : m;
      const K = Ks[z.art], I = stromvon(z), y = K.y + .021, m = kmass[z.art] / 20e-6, Bs = spulenfeld(z.art, I); /* Nadelwinkel z.w zählt gegen die Skala, der Raum dreht um w dagegen */ const ox = -Bs * sin(w), oz = Bs * cos(w); pf[0](MX, y, MZ, z.pfeile ? BERDE * m : 0, 0); pf[1](MX, y, MZ, z.pfeile ? ox * m : 0, z.pfeile ? oz * m : 0); pf[2](MX, y + .001, MZ, z.pfeile ? (BERDE + ox) * m : 0, z.pfeile ? oz * m : 0);
      const mAs = z['I' + z.art]; Q(z.an ? [.32 * mAs, mAs / 1000] : null); mA(z.an ? mAs : ''); const E = [[[.012, .016, -.144], [-.012, .016, .144]], [[.03, PAAR.y - .0805, -.034], [.03, PAAR.y - .0805, .034]], [[.052, .19, -.206], [.052, .19, .206]]][z.art].map(q => ort(...q, -w)), a = mA.buchse(-1), b = Q.buchse(0, -1), fl = q => [q[0] + .06, .02, q[2] + (q[2] > MZ ? .02 : -.02)]; kr(a, [a[0] - .02, .01, a[2] + .05], fl(E[0]), E[0]); kb(b, [b[0] - .03, .01, b[2] + .06], fl(E[1]), E[1]);
    };
  }
};
// ================================================================ Feld zwischen den Helmholtz-Spulen
const FX = -.1, FZ = -.085, WEIT = 10, sonde0 = z => paarfeld(z.an ? z.I : 0, z.x / 100, PAARSCHALTUNG[z.art].a, PAARSCHALTUNG[z.art].b) * 1000;
const paarversuch = {
  strom: true, blick: [.02, .17, .02, 1.1, .56, -.34, .34], details: [[FX, PAAR.y, FZ, .42, .34, -.6, .3], [FX, PAAR.y, FZ, .44, .3, 0, 1.2]], blicke: ['Aufbau', 'Sonde zwischen den Spulen', 'Von oben'],
  wissen: 'Jede Spule hat 320 Windungen mit einem mittleren Durchmesser von 136 mm. Im Ständer stehen sie genau 68 mm auseinander. Laut Gerätekarte sind 1 bis 1,5 Ampere erlaubt. In der Lücke werden sonst Elektronenröhren eingespannt, damit das Feld den Strahl auf eine gleichmäßige Kreisbahn zwingt.',
  start: { art: 2, an: true, I: 1, x: WEIT, P: [], fahrt: 0 },
  felder: (p, z) => [
    wahl(p, 'Strom fließt durch', 'art', PAARSCHALTUNG.map(s => s.n), () => { z.fahrt = 0; }), regler(p, 'Spulenstrom', 'I', 0, PAAR.Imax, .1, 'A', 1), { ...regler(p, 'Hallsonde auf der Achse', 'x', -WEIT, WEIT, .5, 'cm', 1), stelle: v => { z.x = v; z.fahrt = 0; } },
    tasten(knopf(() => z.fahrt ? 'Sonde fährt …' : 'Kurve aufzeichnen', () => { z.fahrt = 1; z.x = WEIT; z.P = z.P.filter(q => q[2] !== z.art); p.app.unruhe(9000); }, true, () => !!z.fahrt), um(p, 'an', 'Netzgerät ein', 'Netzgerät aus'), knopf('Kurven löschen', () => { z.P = []; })),
    werte(['Teslameter', () => n(sonde0(z), 2) + ' mT'], ['Ort der Sonde', () => n(z.x, 1) + ' cm']),
    messbild('Feld auf der Achse', 180, p, [-WEIT, WEIT, 4, 0, 'x / cm'], () => z.art === 3 || z.P.some(q => q[2] === 3) ? [-6, 6, 4, 0, 'B / mT'] : [0, 8, 4, 0, 'B / mT'], () => [z.x, sonde0(z)])
  ],
  zeile: z => [PAARSCHALTUNG[z.art].n, n(z.an ? z.I : 0, 1), n(z.x, 1), n(sonde0(z), 2)],
  takt(z, dt, p) { if (!z.fahrt) return; const alt = z.x; z.x = max(-WEIT, z.x - 5 * dt); for (let q = Math.floor(alt * 2) / 2; q > z.x; q -= .5) z.P.push([q, paarfeld(z.an ? z.I : 0, q / 100, PAARSCHALTUNG[z.art].a, PAARSCHALTUNG[z.art].b) * 1000, z.art]); if (z.x <= -WEIT) { z.fahrt = 0; z.x = -WEIT; } p.app.unruhe(400); },
  bau(A, p) {
    ausruesten(A); A.gruppe(s => kleinespaar(s, 0), FX, 0, FZ); const Q = quelle(A, -.42, -.08, 'spulenpaar', .25), M = tesla(A, .36, .05, -.3); A.leiste([...Q.hinten, .02]);
    // Sonde auf Schiebefuß, fährt auf einer Holzschiene längs der Achse
    A.gruppe(s => { s.kasten('ehHolz', .05, .012, .26, 0, .007, 0); for (const i of reihe(21)) s.kasten('schwarz', i % 5 ? .008 : .016, .0004, .0009, -.014, .0134, -.1 + i * .01); }, FX, 0, FZ + .25);
    const S = A.gruppe(s => { s.kasten('schwarz', .04, .02, .036, 0, .024, .25).zyl('chrom', .0048, PAAR.y, 0, PAAR.y / 2 + .03, .25, { n: 18 }).kasten('spGrauguss', .022, .026, .024, 0, PAAR.y, .25).zyl('chrom', .0032, .02, .018, PAAR.y, .25, { ...quer, n: 12 }).zyl('chrom', .004, .1, 0, PAAR.y, .232, { ...tief, n: 18 }).kasten('rot', .012, .001, .0012, -.014, .0346, .25); const alt = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, PAAR.y - .0095, .0765)); hallsonde(s); s.basis.copy(alt); }, FX, 0, FZ);
    A.zieh([.07, .28, .12], [0, .15, .2], 'Hallsonde verschieben', { entlang: [0, 0, 1], beginn: () => p.z.x, zieh: (d, v) => { p.z.fahrt = 0; p.z.x = round(klemm(v + d * 100, -WEIT, WEIT) * 2) / 2; } }, S);
    const kab = A.schnur('hellgrau', .0022), g = PAAR.y - .0805, vorn = [FX, g, FZ + .034], hint = [FX, g, FZ - .034]; A.kabel('rot', Q.buchse(0, 1), [[-.32, .012, .1], [FX - .13, .02, FZ + .11], [FX - .05, .1, FZ + .05]], [vorn[0] - .026, g, vorn[2]], .0018); A.kabel('blau', Q.buchse(0, -1), [[-.36, .012, .08], [FX - .15, .02, FZ + .0], [FX - .07, .1, FZ - .04]], [hint[0] - .026, g, hint[2]], .0018); A.gruppe(s => s.rohr('schwarz', [[FX + .03, g, FZ + .034], [FX + .05, g - .02, FZ + .02], [FX + .05, g - .02, FZ - .02], [FX + .03, g, FZ - .034]], .0017, 8));
    // Leuchtende Pfeile an den Wicklungen zeigen den Umlaufsinn
    const pf = seiten.map(v => { const m = new THREE.Mesh(new THREE.ConeGeometry(.006, .018, 20), leuchten({ color: '#ffd069', opacity: .95 })); m.raycast = () => {}; m.position.set(FX, PAAR.y + PAAR.R + .017, FZ + v * PAAR.R / 2); A.g.add(m); return m; });
    A.zeige = z => { S.position.z = FZ + z.x / 100; const T = PAARSCHALTUNG[z.art], I = z.an ? z.I : 0; Q.zeige[0](z.an ? n(z.I, 1) : ''); M(n(sonde0(z), 2)); [T.a, T.b].forEach((v, i) => { pf[i].visible = !!v && I > 0; pf[i].rotation.z = v > 0 ? PI / 2 : -PI / 2; }); const h = FZ + z.x / 100 + .185, b = M.sonde; kab([FX + .006, PAAR.y, h], [FX + .12, .12, min(.26, h + .05)], [FX + .34, .02, .2], b); };
  }
};
export const ERDFELDVERSUCHE = { erdfeldkompass: kompassversuch, helmholtzpaar: paarversuch };
