// Thomsonscher Ringversuch aus Schrank A313-4, aufgebaut wie auf den Fotos 027/170213 und 141603: Die Netzspule 562 21 (500 Windungen) hat
// Schalter, Sicherung und Netzkabel gleich im Gehäuse. Sie sitzt auf einem Schenkel des U-Kerns, der Ring liegt um den anderen, verlängerten.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, schrift, seiten, reihe, quer, tief } from './nachbau.js';
import { zahl as n, front, leitung } from './versuchsaufbau.js';
import { neueMaterialien, leinwand, zufall } from './material.js';
import { MODELLE } from './modelle.js';
import { rundkasten } from './moebel.js';
import { GERAEUSCH } from './ton.js';
import { wahl, um } from './sammlungsplatz.js';
import { ausruesten, tonnenfuss, hochlineal } from './schrankplatz.js';
import { ANFANG } from './netzanschluss.js';
import { RINGE, RINGM, ringkraft, G } from './schrankauftraege.js';

const { PI, sin, cos, exp, min, max } = Math, flach = PI / 2;
const lack = () => leinwand(256, 512, (g, b, h) => { const z = zufall(17); g.fillStyle = '#6a6f71'; g.fillRect(0, 0, b, h); for (let i = 0; i < 2600; i++) { g.fillStyle = z() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(z() * b, z() * h, 1 + z() * 4, 0, 7); g.fill(); } for (let i = 0; i < 120; i++) { const rand = z() < .7, x = rand ? (z() < .5 ? z() * z() * 40 : b - z() * z() * 40) : z() * b, y = z() * h; g.fillStyle = z() < .6 ? '#2f2f30' : '#454546'; g.beginPath(); g.ellipse(x, y, 1 + z() * 6, 2 + z() * 11, z() * 3, 0, 7); g.fill(); } });
neueMaterialien({
  rvWeiss: { color: '#e4e5e1', roughness: .42 }, rvLack: { map: lack, roughness: .5, metalness: .25 }, rvRing: { color: '#cfd3d6', roughness: .32, metalness: .7 }, rvReif: { color: '#e9f3f8', roughness: .85, metalness: .2 }, rvFaden: { color: '#7fa9d6', roughness: .9 },
  rvWippeAus: { color: '#a8431c', roughness: .3 }, rvWippeAn: { color: '#ff8a3a', emissive: '#ff6a1c', emissiveIntensity: .9, roughness: .3 },
  rvWickel: { map: () => leinwand(128, 256, (g, b, h) => { const z = zufall(3); for (let y = 0; y < h; y += 8) { g.fillStyle = `hsl(${18 + z() * 8} 52% ${30 + z() * 16}%)`; g.fillRect(0, y, b, 7); g.fillStyle = 'rgba(30,12,4,.6)'; g.fillRect(0, y + 7, b, 1.5); } }), roughness: .35, metalness: .3 },
  rvFront: front(600, 600, '#e4e5e1', [['N = 500', 70, 300, 34, '#23272b', 700, 'left'], ['TT 2,5 D', 392, 330, 28, '#23272b', 600, 'left'], ['Iₘₐₓ = 2,5 A', 70, 362, 32, '#23272b', 700, 'left'], ['U = 230 V', 70, 500, 34, '#23272b', 700, 'left'], ['f = 50/60 Hz', 372, 500, 32, '#23272b', 700, 'left']], g => { g.fillStyle = '#34383a'; for (const y of [70, 232, 418, 552]) for (const x of [66, 366]) g.fillRect(x, y, 168, 9); }),
  rvSchachtel: front(520, 190, '#f1f3ee', [['G-Sicherungen 20 × 5 mm', 260, 40, 30, '#fff', 700], ['TT 2,5 A   250 V', 180, 104, 34, '#23272b', 700], ['super träge!', 330, 158, 40, '#2a5cc0', 600]], g => { g.fillStyle = '#4a9a35'; g.fillRect(0, 0, 520, 66); }),
});
// Gehäuse 10 × 10 × 10 cm, Mitte der Öffnung im Nullpunkt; Schalter, Sicherung und Kabel zeigen nach +x
export function netzspule(s) {
  const P = s.dazu('rvWeiss', rundkasten(.1, .1, .1, .008, 4), 0, .05, 0); P.kasten('schwarz', .07, .0008, .05, .012, .1, 0).kasten('rvWickel', .02, .003, .046, .035, .0993, 0);
  for (const z of seiten) { for (const x of seiten) for (const i of reihe(8)) s.kasten('schwarz', .034, .0026, .0008, x * .026, .017 + i * .0088, z * .0502); s.kasten('papier', .013, .034, .0008, 0, .055, z * .0504); for (const i of reihe(7)) s.kasten('schwarz', .008, .0012, .0003, 0, .043 + i * .004, z * .0509); for (const x of [-.022, .034]) s.kasten('schwarz', .009, .0006, .0022, x, .1001, z * .034); }
  bild(s, 'rvFront', .092, .092, .0503, .05, 0, 0, flach, 0);
  s.kasten('schwarz', .004, .018, .026, .0515, .0745, 0).zyl('schwarz', .0085, .009, .054, .053, 0, { ...quer, n: 30 }).zyl('anthrazit', .0062, .011, .0555, .053, 0, { ...quer, n: 6 }).zyl('schwarz', .0075, .03, .062, .028, 0, { rz: -flach - .35, n: 22, r2: .0046 });
}
const wippe = (s, m) => s.kasten(m, .005, .0125, .019, .0535, .0745, 0, 0, 0, .18);
const kern = s => { // U-Kern 4 × 4 cm, linker Schenkel mit einem Joch verlängert
  s.kasten('rvLack', .15, .04, .04, 0, .0205, 0).kasten('rvLack', .04, .112, .04, -.055, .097, 0).kasten('rvLack', .0398, .15, .0398, -.055, .2288, 0).kasten('chrom', .0385, .0012, .0385, -.055, .1533, 0).kasten('mfEisen', .039, .0014, .039, -.055, .3042, 0).kasten('rvLack', .04, .107, .04, .055, .0945, 0).kasten('mfEisen', .039, .0014, .039, .055, .1487, 0);
  for (const [x, y] of [[-.055, .072], [-.055, .118], [-.055, .143], [-.055, .176], [-.055, .214], [-.055, .243], [-.055, .286], [-.02, .02], [-.006, .014]]) s.zyl('chrom', .004, .0012, x, y, .0202, { ...tief, n: 18 }).zyl('schwarz', .0023, .0016, x, y, .0203, { ...tief, n: 12 });
};
export const reif = (s, m, spalt = 0) => { const g = new THREE.LatheGeometry([[.0308, -.0055], [.0328, -.0055], [.0328, .0055], [.0308, .0055], [.0308, -.0055]].map(p => new THREE.Vector2(...p)), 60, spalt / 2, 2 * PI - spalt); g.computeVertexNormals(); return s.dazu(m, g); };
const faden = s => s.rohr('rvFaden', [[-.0318, .0055, .002], [-.04, .012, .012], [-.052, .004, .02], [-.06, -.004, .012], [-.05, -.002, .004], [-.0325, .003, -.001]], .0006, 5, 6);
Object.assign(MODELLE, {
  mfNetzspule: { baue: s => { netzspule(s); wippe(s, 'rvWippeAus'); const P = []; for (let i = 0; i <= 64; i++) { const w = i / 14, a = w * 2 * PI + .3, r = 1 + .16 * sin(w * 2.6 + .4) + .05 * sin(a * 2 + w), kipp = .55 + .3 * sin(w * 3.7); P.push([.003 + .012 * sin(w * 2.1) + .055 * r * cos(a), Math.max(.004, .006 + .0065 * (w % 3) + .026 * kipp * (1 + sin(a - .5 * w)) * .5), .064 + .014 * r * sin(a) + .006 * sin(w * 4.4)]); } s.rohr('schwarz', [[.068, .028, 0], [.082, .026, .02], [.078, .02, .05], ...P, [-.03, .008, .07]], .0027, 320); }, schatten: [.4] },
  mfRingkern: { baue: s => { s.kasten('rvLack', .04, .15, .04, 0, .076, 0).kasten('mfEisen', .039, .0014, .039, 0, .1514, 0); for (const y of [.02, .06, .09, .13]) s.zyl('chrom', .004, .0012, 0, y, .0202, { ...tief, n: 18 }).zyl('schwarz', .0023, .0016, 0, y, .0203, { ...tief, n: 12 }); const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationZ(.16)).multiply(new THREE.Matrix4().makeTranslation(0, .0115, 0)); reif(s, 'rvRing'); s.basis = B; }, schatten: [.4] },
});

const RY = .0465, STROM = 4.5, HAELT = 22, W = -.5, C = cos(W), S = -sin(W); // Ruhehöhe des Rings; Strom der Spule am Netz; so lange hält die Sicherung den Dauerstrom aus
const welt = (x, y, z = 0) => [x * C - z * S, y, x * S + z * C];
export const ringversuch = {
  strom: true, blick: [.03, .5, 0, 1.3, 1.2, -.1, .1], details: [[-.01, .12, 0, .44, .32, -.1, .3], [.09, .07, .05, .3, .22, 1, .25]], blicke: ['Aufbau', 'Spule und Ring', 'Schalter'],
  wissen: 'Die Netzspule hat 500 Windungen und hängt mit ihrem Kabel direkt an der Steckdose, 230 V und 50 Hz. Schalter und Sicherung stecken im Gehäuse. Auf dauernd 2,5 A ist sie ausgelegt. Weil der Eisenkern offen ist, fließt mehr, im Modell sind es 4,5 A. Deshalb braucht sie eine superträge Sicherung, und der Strom darf nur kurz fließen. Der Ring wiegt 11 g. Bei Raumtemperatur hat er 54 µΩ, in flüssigem Stickstoff nur noch ein Siebtel davon. Die rote Marke am Maßstab bleibt am höchsten Punkt stehen. Ist der Strom dauernd an, schwebt der Ring in der Höhe, in der Abstoßung und Gewichtskraft gleich sind.',
  start: { art: 0, an: 0, h: 0, v: 0, hoch: 0, dauer: false, warm: 0, durch: false },
  felder: (p, z) => [
    wahl(p, 'Ring', 'art', RINGE.map(r => r.n), () => { z.h = z.v = z.hoch = 0; z.dauer = false; }),
    tasten(knopf('Strom kurz einschalten', () => kurz(p), true), um(p, 'dauer', 'Strom dauernd an', 'Strom aus', () => { z.hoch = 0; GERAEUSCH.tick(); if (z.dauer && z.durch) { z.dauer = false; p.melde(LEER); } })),
    werte(['Sprunghöhe', () => n(z.hoch * 100, 0) + ' cm'], ['Sicherung', () => z.durch ? 'durchgebrannt' : z.warm > HAELT * .4 ? 'wird heiß' : 'in Ordnung']),
    { ...tasten(knopf('Sicherung tauschen', () => { z.durch = false; z.warm = 0; GERAEUSCH.tick(); p.melde('Eine neue superträge Sicherung sitzt im Halter.'); }, true)), wenn: () => z.durch }
  ],
  takt(z, dt, p) {
    const fliesst = !z.durch && (z.an > 0 || z.dauer), I = fliesst ? STROM : 0; z.an = max(0, z.an - dt); z.warm = max(0, z.warm + (fliesst ? dt : -dt * .4));
    if (z.warm > HAELT) { z.durch = true; z.dauer = false; GERAEUSCH.tick(1.6); p?.melde('Die Sicherung ist durchgebrannt. Der Strom war zu lange an.'); }
    for (let t = 0; t < dt; t += .001) { const h = min(.001, dt - t), F = ringkraft(I, z.art, z.h); z.v += (F / RINGM.m - G - 1.6 * z.v * (z.dauer ? 2 : .2)) * h; z.h += z.v * h; if (z.h < 0) { z.h = 0; if (z.v < -.4) GERAEUSCH.aufprall(min(.5, -z.v * .15), 2400); z.v = z.v < -.3 ? -z.v * .28 : 0; } if (z.h > RINGM.hmax) { z.h = RINGM.hmax; z.v = min(0, z.v); } }
    z.hoch = max(z.hoch, z.h);
  },
  zeile: z => [RINGE[z.art].n, z.dauer ? 'dauernd' : 'kurz', n(z.hoch * 100, 0)],
  bau(A, p) {
    ausruesten(A); const K = A.gruppe(kern), sp = A.gruppe(netzspule, .055, .0415, 0, K), aus = A.gruppe(s => wippe(s, 'rvWippeAus'), 0, 0, 0, sp), an = A.gruppe(s => wippe(s, 'rvWippeAn'), 0, 0, 0, sp); K.rotation.y = W;
    const R = ['rvRing', 'rvRing', 'rvReif'].map((m, i) => A.gruppe(s => { reif(s, m, i === 1 ? .16 : 0); if (i !== 1) faden(s); }, -.055, RY, 0, K)), nebel = A.punkt(.14, '#dfeff8', -.055, RY, 0, K); nebel.material.opacity = .22;
    const lx = -.2; A.gruppe(s => { hochlineal(s, lx, -.03, 1, RY); s.kasten('spGrauguss', .02, RY, .008, lx, RY / 2, -.03); tonnenfuss(s, lx, -.058); }); const marke = A.gruppe(s => s.kasten('rot', .04, .003, .004, 0, 0, 0), lx, 0, -.022);
    // Das Netzkabel kommt aus dem Spulengehäuse und läuft über eine Kupplung zur Steckdose
    A.gruppe(s => { leitung(s, 'schwarz', [welt(.131, .0644), welt(.15, .054)], [[.172, .022, .078], [.212, .0045, .07], [.246, .004, .025], [.238, .004, -.05], [.18, .004, -.115], [.08, .004, -.16], [-.04, .005, -.186]], [[ANFANG[0] + .035, .0145, ANFANG[2]], [ANFANG[0] + .06, .0135, ANFANG[2]]], .0032); s.zyl('schwarz', .0125, .034, ANFANG[0] + .02, .0145, ANFANG[2], { ...quer, n: 24 }).zyl('schwarz', .0145, .03, ANFANG[0] - .008, .0145, ANFANG[2], { ...quer, n: 24 }); });
    A.gruppe(s => { s.kasten('papier', .062, .018, .024, 0, .0095, 0).kasten('mfGruen', .0622, .006, .0242, 0, .0158, 0); bild(s, 'rvSchachtel', .0605, .0221, 0, .0189, 0, -flach); }, .2, 0, .17).rotation.y = .3;
    A.klick([.02, .024, .032], [.055, .0745, 0], () => p.z.dauer ? 'Strom ausschalten' : 'Strom kurz einschalten', () => { if (p.z.dauer) p.z.dauer = false; else kurz(p); }, null, sp);
    A.zeige = z => { const kipp = exp(-z.h / .008); R.forEach((r, i) => { r.visible = i === z.art; r.position.y = RY + z.h + .0045 * kipp; r.rotation.z = .28 * kipp; }); nebel.visible = z.art === 2; nebel.position.y = RY + z.h - .01; marke.position.y = RY + z.hoch; an.visible = z.an > 0 || z.dauer; aus.visible = !an.visible; };
  }
};
const LEER = 'Es tut sich nichts: Die Sicherung ist durchgebrannt.', kurz = p => { const z = p.z; if (z.durch) return p.melde(LEER); z.an = .35; z.hoch = z.h; GERAEUSCH.tick(); };
