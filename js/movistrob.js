// Hochleistungs-Stroboskop MOVISTROB MS 600 aus A316, Schrank 4, nach der Anleitung und dem Schrankfoto: Steuergerät mit silberner
// Frontplatte auf einem schwenkbaren Bügel, fünfstellige Anzeige (U/min oder Blitze je Sekunde), Zehngang-Knopf für die Blitzfrequenz,
// Knopf für die Phase, sechs Tasten (Netz, Bereiche I bis III, EXT, LINE). Dazu die schwarze Handlampe mit Stabblitzröhre auf dem Dreibein.
// Der Ursprung des Steuergeräts liegt auf dem Tisch unter der Mitte des Gehäuses, vorn ist +z.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, reihe, seiten, strich, tief } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { front, leitung } from './versuchsaufbau.js';

const { PI, sin, cos } = Math;
export const MV = { b: .27, h: .145, t: .2, kipp: .16, lampe: .215, bereiche: [[2, 20], [8, 80], [32, 320]] }; // kipp: So weit richtet der Bügel das Gerät vorn auf; lampe: Höhe der Lampenmitte
const X = u => (u - .5) * (MV.b - .012), Y = v => MV.h / 2 + (.5 - v) * (MV.h - .012);                         // Lage auf der Frontplatte in Bruchteilen von links oben
export const MVT = { anzeige: [X(.47), Y(.17), .062, .0165], wippe: [X(.675), Y(.21)], frequenz: [X(.86), Y(.2)], phase: [X(.86), Y(.54)], tasten: [.3, .375, .45, .525, .6, .675].map(u => [X(u), Y(.82)]) };
neueMaterialien({
  mvschwarz: { color: '#202123', roughness: .6 }, mvknopf: { color: '#17181a', roughness: .45 }, mvreflektor: { color: '#dfe4e6', roughness: .18, metalness: .7 }, mvroehre: { color: '#f6f3e6', roughness: .1, transparent: true, opacity: .75, depthWrite: false },
  mvfront: front(1290, 665, '#e4e6e5', [['RPM', 948, 108, 26, '#1d2023', 700], ['FL / SEC', 948, 172, 26, '#1d2023', 700], ['MOVISTROB', 610, 282, 50, '#f1f2f0', 800], ['PHASE', 1109, 445, 26, '#1d2023', 700], ['NETZ', 387, 470, 23, '#1d2023', 700], ['I', 484, 470, 28, '#1d2023', 700], ['II', 581, 470, 28, '#1d2023', 700], ['III', 677, 470, 28, '#1d2023', 700], ['EXT', 774, 470, 23, '#1d2023', 700], ['LINE', 871, 470, 23, '#1d2023', 700], ['Hz  2 – 20 · 8 – 80 · 32 – 320', 581, 620, 24, '#1d2023', 600], ['LAMPE', 110, 185, 24, '#1d2023', 700], ['MS 600', 205, 60, 34, '#1d2023', 800]], g => { g.fillStyle = '#17181a'; g.fillRect(430, 40, 352, 148); g.fillRect(455, 240, 310, 84); g.strokeStyle = '#1d2023'; g.lineWidth = 5; for (const y of [133, 359]) { g.beginPath(); g.arc(1109, y, 68, .75 * PI, 2.25 * PI); g.stroke(); } strich(g, 484, 500, 484, 490); strich(g, 484, 490, 677, 490); strich(g, 677, 490, 677, 500); }),
});
const drehknopf = (s, x, y, z, r) => { s.zyl('mvknopf', r, .016, x, y, z + .008, { rx: PI / 2, r2: r * .92, n: 32 }).zyl('metall', r * .7, .001, x, y, z + .0165, { ...tief, n: 26 }); for (const i of reihe(16)) { const a = i * PI / 8; s.kasten('schwarz', .0014, .002, .014, x + sin(a) * r, y + cos(a) * r, z + .008, 0, 0, -a); } s.kasten('weiss', .0014, r * .6, .0006, x, y + r * .62, z + .0168); };
export const gekippt = (s, bau) => lage(s, [0, 0, -MV.t / 2], [-MV.kipp, 0, 0], bau);
export function steuerkasten(s) { // Netztaste und Bereichstasten leuchten, die malt der Versuch
  const { b, h, t } = MV; gekippt(s, s => {
    s.dazu('mvschwarz', rundkasten(b, h, t, .004), 0, h / 2, t / 2).dazu('mvfront', new THREE.PlaneGeometry(b - .012, h - .012), 0, h / 2, t + .0005); for (const i of reihe(9)) s.kasten('schwarz', .1, .0006, .004, 0, h + .0002, .04 + i * .012); for (const v of seiten) s.kasten('mvknopf', .003, h - .03, t - .02, v * (b / 2 + .001), h / 2, t / 2);
    const z = t + .0008; s.zyl('metall', .0035, .008, ...MVT.wippe, z + .003, { ...tief, n: 14 }); drehknopf(s, ...MVT.frequenz, z, .0135); drehknopf(s, ...MVT.phase, z, .0125); for (const [x, y] of MVT.tasten) s.zyl('metall', .0062, .002, x, y, z + .001, { ...tief, n: 22 }).zyl('mvknopf', .0048, .006, x, y, z + .003, { ...tief, n: 20 });
    s.zyl('metall', .0145, .008, X(.085), Y(.47), z + .003, { ...tief, n: 30 }).zyl('metall', .0125, .032, X(.085), Y(.47), z + .02, { ...tief, n: 28 }).zyl('mvknopf', .009, .024, X(.085), Y(.47), z + .046, { ...tief, n: 22 }); // Stecker der Lampe
    s.kasten('mvknopf', .036, .026, .004, X(.095), Y(.82), z + .001).dazu('mvknopf', rundkasten(.03, .021, .03, .004), X(.095), Y(.82), z + .018); s.zyl('metall', .009, .002, X(.86), Y(.83), z + .001, { ...tief, n: 26 }).zyl('schwarz', .0068, .0026, X(.86), Y(.83), z + .001, { ...tief, n: 24 }); // Kaltgerätestecker, Diodenbuchse
    for (const [u, v] of [[.012, .03], [.988, .03], [.012, .97], [.988, .97]]) s.zyl('metall', .0022, .001, X(u), Y(v), z, { ...tief, n: 12 });
  });
  const c = cos(MV.kipp), n = sin(MV.kipp), D = [h * .5 * c + t * .5 * n, -MV.t / 2 + t * .5 * c - h * .5 * n], V = [.006, MV.t / 2 + .035]; for (const v of seiten) { const w = v * (b / 2 + .0105), dy = V[0] - D[0], dz = V[1] - D[1], l = Math.hypot(dy, dz); s.kasten('mvknopf', .004, .014, l + .012, w, (D[0] + V[0]) / 2, (D[1] + V[1]) / 2, Math.atan2(-dy, dz)); s.zyl('mvknopf', .013, .009, v * (b / 2 + .006), ...D, { ...quer, n: 28 }); } s.kasten('mvreflektor', b + .025, .012, .004, 0, V[0], V[1]); // schwenkbarer Bügel, vorn steht er auf dem Tisch
}
export const steckerpunkt = (() => { const y = Y(.47), z = MV.t + .06, c = cos(MV.kipp), n = sin(MV.kipp); return [X(.085), y * c + z * n, -MV.t / 2 + z * c - y * n]; })(); // hier kommt das Lampenkabel heraus
export function handlampe(s, neig = 0) { // Ursprung unter der Stativmitte auf dem Tisch, leuchtet nach +z
  const y = MV.lampe, g = .105; for (const w of [PI / 2, PI * 7 / 6, -PI / 6]) lage(s, [0, g, 0], [0, w, 0], s => lage(s, [.008, 0, 0], [0, 0, .5], s => s.kasten('metall', .009, .062, .006, 0, -.032, 0).kasten('mvknopf', .012, .014, .009, 0, -.058, 0).kasten('metall', .006, .05, .004, 0, -.088, 0).zyl('schwarz', .005, .01, 0, -.116, 0, { n: 12 }))); s.kasten('mvknopf', .032, .026, .024, 0, g + .012, 0).zyl('metall', .0035, .03, 0, g + .038, 0, { n: 14 });
  lage(s, [0, y, 0], [-neig, 0, 0], s => { s.dazu('mvschwarz', rundkasten(.172, .1, .085, .008), 0, 0, -.012).dazu('mvschwarz', rundkasten(.158, .09, .02, .006), 0, 0, .038); s.kasten('mvreflektor', .132, .064, .001, 0, 0, .0485); for (const v of seiten) s.kasten('mvschwarz', .15, .009, .006, 0, v * .037, .05).kasten('mvschwarz', .01, .083, .006, v * .071, 0, .05).kasten('mvreflektor', .132, .02, .0008, 0, v * .024, .0495, v * .35); s.zyl('mvroehre', .0042, .11, 0, 0, .0525, { ...quer, n: 18 }); for (const v of seiten) s.zyl('metall', .0048, .008, v * .057, 0, .0525, { ...quer, n: 16 }); for (const v of seiten) for (const u of seiten) s.zyl('metall', .0026, .0012, v * .071, u * .037, .0535, { ...tief, n: 12 });
    s.kasten('metall', .05, .003, .02, -.03, .0515, -.01).kasten('schwarz', .016, .007, .009, .042, .053, -.005); for (const i of reihe(7)) s.kasten('schwarz', .1, .0022, .002, 0, -.03 + i * .01, -.0552); s.zyl('mvknopf', .008, .018, .06, -.012, -.062, { ...tief, n: 18 }); });
}
export const lampenkabel = (neig = 0) => [[.06, MV.lampe - .012, -.071], [.066, MV.lampe - .03, -.1]];
MODELLE.movistrob = { baue: s => { steuerkasten(s); const [x, y, z] = steckerpunkt; leitung(s, 'mvknopf', [[x, y, z], [x, y - .002, z + .02]], [[x - .03, .012, z + .05], [-.17, .01, .06]], [[-.165, .02, -.1], [-.15, .03, -.12]], .004); }, schatten: [.4], blick: .3 };
