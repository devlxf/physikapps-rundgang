// Schrank A316-3 „Wellen und Akustik“ (Foto 120245) ganz aus Körpern: Magnetrollen, Kundtsches Rohr, Wellenmaschine,
// Quincke-Rohr, Zahnradsirene, Federn, Wellenwanne und Kleinteile; dazu das Monochord. Die meisten Teile werden in den
// Versuchen wieder benutzt (magnetrollen.js, kundt.js, wellenmaschine.js, federwellen.js, monochord.js, quincke.js,
// zahnradsirene.js, wellenwanne.js, wellenmodelle.js). Maße aus den Geräteblättern oder aus dem Foto geschätzt. Vorn ist +z, unten y = 0.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, kugel, reihe, seiten, quer, tief, schrift, strich, drehteil } from './nachbau.js';
import { stelle } from './laborgeraete.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { front } from './versuchsaufbau.js';
import './schranksieben.js';

const { PI, sin, cos, sqrt, atan2, hypot, abs } = Math;
const streifen = (hell, dunkel) => () => { const t = leinwand(16, 16, (g, b, h) => { const v = g.createLinearGradient(0, 0, 16, 0); v.addColorStop(0, dunkel); v.addColorStop(.45, hell); v.addColorStop(1, dunkel); g.fillStyle = v; g.fillRect(0, 0, 16, h); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; // eine Windung je Kachel
neueMaterialien({
  wlrot: { color: '#c42a3c', roughness: .42 }, wlgruen: { color: '#10703e', roughness: .42 }, wlhell: { color: '#f3f2ec', roughness: .5 }, wlschaum: { color: '#e6bf5e', roughness: 1 }, wlkork: { color: '#c6976a', roughness: 1 }, wltuch: { color: '#20231f', roughness: 1 },
  wlfeder: { map: streifen('#b9bdc0', '#5e6367'), roughness: .45, metalness: .5 }, wldunkelfeder: { color: '#4a4d50', roughness: .4, metalness: .75 }, wlstab: { color: '#a9adb1', roughness: .32, metalness: .8 }, wlnickel: { color: '#8f8a84', roughness: .35, metalness: .75 }, wlklar: { color: '#eef1f0', roughness: .15, transparent: true, opacity: .72, depthWrite: false, glasrand: .5 },
  wldunkelbogen: { color: '#4f2a14', roughness: .3 }, wldunkelwindung: { map: streifen('#6d7175', '#17181a'), roughness: .4, metalness: .6 },
  wlhalter: { color: '#dde3e3', roughness: .25, transparent: true, opacity: .92 },
  wlrohr: { color: '#8d9298', roughness: .38, metalness: .6 }, wlbogen: { color: '#a8621f', roughness: .35 }, wlhaar: { color: '#3a2f2a', roughness: .8 }, wlkiste: { color: '#a5bfe0', roughness: .5 }, wlgeraet: { color: '#dddcd4', roughness: .5 }, wlkante: { color: '#c9c8c0', roughness: .5 }, wlschale: { color: '#ecebe6', roughness: .35 },
  wlmatt: { color: '#ece9ee', roughness: .55, transparent: true, opacity: .93 }, wlrosa: { color: '#e79bb2', roughness: .2, transparent: true, opacity: .72 }, wltuete: { color: '#eef2f4', roughness: .1, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2 }, wlholz: { color: '#b9803f', roughness: .5 }, wldecke: { color: '#d9b57c', roughness: .55 }, wlsaeule: { color: '#c3202f', roughness: .4 },
  wldose: front(200, 150, '#f2c21c', [['Korkmehl', 100, 52, 34, '#1b1b1c', 800], ['für Staubfiguren', 100, 96, 19, '#1b1b1c', 600]]),
  wlkundtskala: { map: () => leinwand(2480, 64, (g, b, h) => { g.fillStyle = '#f6f4e6'; g.fillRect(0, 0, b, h); g.fillStyle = '#17181a'; for (let i = 0; i <= 620; i++) g.fillRect(i * 4 - .7, 0, 1.5, i % 10 ? i % 5 ? 14 : 20 : 28); for (let i = 1; i < 62; i++) schrift(g, String(i), i * 40, 46, i % 5 ? 21 : 27, i % 5 ? '#17181a' : '#b3202a', i % 5 ? 600 : 800); }), roughness: .6 },
  wlquinckeskala: { map: () => leinwand(1640, 40, (g, b, h) => { g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, b, h); g.fillStyle = '#15171a'; for (let i = 0; i <= 410; i++) g.fillRect(i * 4 - .6, 0, 1.3, i % 10 ? i % 5 ? 8 : 12 : 17); for (let i = 1; i < 41; i++) schrift(g, String(i), i * 40, 29, 18, i % 5 ? '#15171a' : '#b3202a', i % 5 ? 600 : 800); }), roughness: .5 },
  wlmonoskala: { map: () => leinwand(3600, 60, (g, b, h) => { g.fillStyle = '#efe2bf'; g.fillRect(0, 0, b, h); g.fillStyle = '#231a10'; for (let i = 0; i <= 1200; i++) g.fillRect(i * 3 - .5, 0, 1.1, i % 10 ? i % 5 ? 11 : 17 : 25); for (let i = 1; i < 120; i++) schrift(g, String(i), i * 30, 41, i % 10 ? 15 : 23, i % 10 ? '#231a10' : '#b3202a', i % 10 ? 500 : 800); }), roughness: .7 },
  wlgeraetfront: front(1080, 380, '#e4e4de', [['Stroboskop', 165, 62, 22, '#2b333c', 600], ['Erreger', 420, 62, 22, '#2b333c', 600], ['Frequenz', 420, 336, 22, '#2b333c', 600], ['Amplitude', 640, 336, 22, '#2b333c', 600], ['Wellenwanne · Betriebsgerät', 900, 344, 20, '#3a4048', 600]], (g, b) => { g.fillStyle = '#a9b6c6'; g.fillRect(70, 34, b - 110, 280); g.strokeStyle = '#f4f5f4'; g.lineWidth = 5; strich(g, 270, 34, 270, 314); g.strokeStyle = '#3a4654'; g.lineWidth = 4; g.strokeRect(830, 110, 150, 84); strich(g, 760, 152, 830, 152); g.beginPath(); g.arc(752, 152, 13, 0, 7); g.stroke(); }),
});
const ringzu = (s, m, R, r, x, y, z) => s.dazu(m, new THREE.TorusGeometry(R, r, 8, 40).rotateX(PI / 2), x, y, z); // liegender Ring
const rohr = (s, m, r, p, stueck = 10, n = 14) => s.dazu(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), p.length * stueck, r, n));

// ---------------------------------------------------------------- Magnetrollen: laufen mit den schmalen Naben auf der U-Schiene
export const MR = { R: .015, nabe: .0078, dick: .035, schiene: 1, kante: .024, ende: .474, feld: .05 }; // ende: Mitte einer Rolle, die am Bolzen anliegt
MR.y = MR.kante + MR.nabe;                                         // Achshöhe über der Unterkante der Schiene
const halbrolle = [[0, 0], [.015, 0], [.015, .0058], [.0135, .0074], [.0096, .0088], [.0078, .0108], [.0078, .0168], [.0072, .0175], [0, .0175]];
export function magnetrolle(s, suedVorn = 0) { // Achse entlang z; rot ist der Nordpol, grün der Südpol. Der helle Punkt zeigt, dass sie rollt
  const v = suedVorn ? -1 : 1; for (const [m, q] of [['wlrot', v], ['wlgruen', -v]]) { drehteil(s, m, halbrolle, 0, 0, 0, q * PI / 2, 0, 0, 36); s.zyl('wlhell', .0014, .0006, .0118, 0, q * .0078, { rx: PI / 2, n: 10 }); }
}
export function magnetschiene(s) {
  const L = MR.schiene; s.kasten('alu', L, .003, .03, 0, .0015, 0); for (const v of seiten) { s.kasten('alu', L, .021, .0026, 0, .0135, v * .0137); for (const i of reihe(20)) s.kasten(i % 2 ? 'wlhell' : 'wlrot', MR.feld, .019, .0008, -L / 2 + (i + .5) * MR.feld, .0125, v * .0154); s.zyl('chrom', .0028, .032, v * (L / 2 - .008), .033, 0, { n: 16 }); }
}
MODELLE.magnetrollen = { baue: s => { magnetschiene(s); for (const i of reihe(12)) stelle(s, -.3 + i * .0302, 0, 0, s => lage(s, [0, MR.y, 0], [0, 0, i * 1.3], s => magnetrolle(s, i % 2 ? 0 : 1))); }, laengs: true, schatten: [.5] };

// ---------------------------------------------------------------- Kundtsches Rohr
export const KR = { l: .62, innen: .018, aussen: .0205 };          // Länge und Halbmesser des Glasrohrs in m
export const kundtrohr = (s, y = 0) => { const g = { ...quer, n: 44, offen: true }; s.zyl('uglas', KR.aussen, KR.l, 0, y, 0, g).zyl('uglas', KR.innen, KR.l, 0, y, 0, g); for (const v of seiten) s.dazu('uglas', new THREE.RingGeometry(KR.innen, KR.aussen, 44), v * KR.l / 2, y, 0, 0, v * PI / 2, 0); };
export function schieber(s, l = .5) { // Abstimmschieber: Verschluss mit Filzrand an einer Stange, Vorderseite bei x = 0, Stange nach −x
  s.zyl('schwarz', KR.innen - .0006, .007, -.0035, 0, 0, { ...quer, n: 34 }).zyl('wlnickel', .0125, .003, -.0085, 0, 0, { ...quer, n: 26 }).zyl('wlstab', .003, l, -l / 2 - .008, 0, 0, { ...quer, n: 18 }); kugel(s, 'schwarz', .0085, -l - .01, 0, 0, 18);
}
const tischklemmchen = (s, x, y, z) => { s.kasten('muffengrau', .022, .02, .02, x, y, z).zyl('metall', .0025, .026, x + .012, y + .012, z, { n: 10 }).zyl('klemmschwarz', .0075, .01, x + .012, y + .028, z, { n: 10 }); };
MODELLE.kundt = { baue: s => { for (const x of [-.2, -.14, .2]) s.kasten('wlschaum', .05, .02, .045, x, .01, 0); kundtrohr(s, .02 + KR.aussen); }, laengs: true, schatten: [.4] };
MODELLE.kundtschieber = { baue: s => { for (const [z, l, y, w] of [[.03, .5, KR.innen, .012], [-.03, .62, KR.innen, -.02]]) lage(s, [-.3, y, z], [0, PI + w, -.026], s => schieber(s, l)); tischklemmchen(s, .27, .011, .02); }, laengs: true, schatten: [.3] };
MODELLE.fuellstreifen = { baue: s => { s.kasten('wlhell', .55, .0015, .026, 0, .001, 0); for (const v of seiten) s.kasten('wlhell', .55, .008, .0015, 0, .0045, v * .013); }, laengs: true, schatten: [.3] };
export function korkflasche(s, voll = .045) { // Weithalsglas mit Schliffstopfen
  drehteil(s, 'uglas', [[0, .001], [.026, .001], [.028, .004], [.028, .07], [.024, .08], [.016, .086], [.016, .1], [.02, .104]], 0, 0, 0); s.zyl('wlkork', .0265, voll, 0, .002 + voll / 2, 0, { n: 34 }).zyl('uglas', .0148, .02, 0, .096, 0, { n: 26 }); drehteil(s, 'uglas', [[.012, .106], [.021, .112], [.021, .118], [0, .122]], 0, 0, 0);
}
MODELLE.korkflasche = { baue: s => korkflasche(s), schatten: [.4] };
MODELLE.korkdose = { baue: s => { drehteil(s, 'plastikweiss', [[0, 0], [.036, 0], [.038, .004], [.038, .098], [.031, .112], [.029, .118]], 0, 0, 0); s.zyl('schwarz', .031, .026, 0, .13, 0, { n: 40 }); for (const i of reihe(30)) s.kasten('schwarz', .0012, .022, .0012, .0312 * sin(i * PI / 15), .13, .0312 * cos(i * PI / 15), 0, i * PI / 15, 0); s.dazu('wldose', new THREE.CylinderGeometry(.0384, .0384, .05, 24, 1, true, -.75, 1.5), 0, .055, 0); }, schatten: [.45] };
MODELLE.schwarztuch = { baue: s => { const g = new THREE.SphereGeometry(1, 34, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .13 * sin(7 * x + 3 * z) + .1 * sin(11 * z - 4 * x + 5 * y); p.setXYZ(i, x * .058 * f, Math.max(0, .012 + y * .017 * f), z * .034 * f); } g.computeVertexNormals(); s.dazu('wltuch', g); }, schatten: [.35] };
MODELLE.metalldose = { baue: s => s.zyl('alu', .0165, .058, 0, .029, 0, { n: 34 }).zyl('alu', .0172, .012, 0, .0585, 0, { n: 34 }).zyl('wlhell', .0167, .026, 0, .027, 0, { n: 34, offen: true }), schatten: [.4] };
MODELLE.klemmstange = { baue: s => { s.zyl('edelstahl', .005, .2, 0, .006, 0, { ...quer, n: 18 }); tischklemmchen(s, -.075, .01, 0); s.zyl('metall', .008, .014, .092, .008, 0, { ...quer, n: 18 }); }, laengs: true, schatten: [.3] };

// ---------------------------------------------------------------- Wellenmaschine nach Weller: 29 Pendelstäbe an zwei Fäden
export const WM = { n: 29, d: 1.15 / 28, halb: .2, koerper: .0095, breit: .014 };
export const mittelstueck = s => { s.kasten('wlhalter', .062, .013, .012, 0, 0, 0); for (const v of seiten) s.zyl('wlnickel', .0022, .015, v * .02, 0, 0, { ...tief, n: 10 }); }; // klarer Halter mit den Klemmen für die Fäden
export const pendelstab = (s, a = WM.halb - .012) => { s.zyl('wlstab', .0026, 2 * WM.halb, 0, 0, 0, { ...quer, n: 12 }); for (const v of seiten) s.zyl('wlnickel', WM.koerper, WM.breit, v * a, 0, 0, { ...quer, n: 22 }).zyl('rot', .0034, .003, v * (WM.halb + .001), 0, 0, { ...quer, n: 12 }); mittelstueck(s); };
MODELLE.weller = { baue: s => { for (const i of reihe(WM.n)) { const r = i / 6 | 0, k = i % 6, w = .07 * sin(i * 2.7); lage(s, [.012 * sin(i * 1.9), .011 + r * .0205, -.055 + k * .022 + (r % 2) * .007], [0, w, 0], s => pendelstab(s)); } for (const v of seiten) s.rohr('schnurweiss', [[v * .02, .008, .066], [v * .017, .05, .071], [v * .022, .108, .064]], .0011, 5); }, laengs: true, schatten: [.5, .5] };
export const arretierbuegel = s => { // Drahtbügel mit Klemme: hält den obersten oder untersten Stab fest
  s.rohr('chrom', [[-.105, .02, 0], [-.112, .003, 0], [-.108, .003, .022], [0, .003, .028], [.108, .003, .022], [.112, .003, 0], [.105, .02, 0]], .0018, 8, 8).zyl('metall', .009, .014, 0, .0095, .028, { n: 22 }).zyl('schwarz', .006, .012, .016, .0095, .028, { ...quer, n: 14 });
};
MODELLE.arretierbuegel = { baue: s => { arretierbuegel(s); lage(s, [.05, 0, -.055], [0, .28, 0], arretierbuegel); }, schatten: [.3] };
const geigenbogen = (s, holz) => { const L = .72, p = reihe(13).map(i => [-L / 2 + i * L / 12, .012 - .006 * sin(i * PI / 12), 0]); s.rohr(holz, p, .0036, 10, 4).kasten('wlhaar', L - .09, .0012, .008, -.02, .0235, 0).kasten('schwarz', .05, .018, .012, L / 2 - .08, .016, 0).kasten('wlnickel', .012, .016, .0125, L / 2 - .112, .017, 0).kasten(holz, .022, .02, .009, -L / 2 + .008, .016, 0, 0, 0, .35).zyl('schwarz', .0042, .07, L / 2 - .115, .012, 0, { ...quer, n: 14 }).zyl('wlnickel', .005, .03, L / 2 + .006, .012, 0, { ...quer, n: 16 }); };
MODELLE.geigenbogen = { baue: s => geigenbogen(s, 'wlbogen'), laengs: true, schatten: [.3] }; MODELLE.geigenbogendunkel = { baue: s => geigenbogen(s, 'wldunkelbogen'), laengs: true, schatten: [.3] };
MODELLE.wellenkasten = { baue: s => { // Acrylkasten mit zwei Drahtwellen, die senkrecht aufeinander stehen
  const [b, h, t] = [.2, .052, .11]; for (const v of seiten) s.kasten('wlklar', b, .003, t, 0, v > 0 ? h : .0015, 0).kasten('wlklar', b, h, .003, 0, h / 2, v * t / 2).kasten('wlklar', .003, h, t, v * b / 2, h / 2, 0); for (const [m, f] of [['wlnickel', (a) => [.019 * sin(a), 0]], ['schwarz', a => [0, .03 * sin(a)]]]) s.rohr(m, reihe(41).map(i => { const [y, z] = f(i / 40 * 4 * PI); return [-b / 2 + .006 + i / 40 * (b - .012), h / 2 + y, z]; }), .001, 5, 3);
  s.zyl('metall', .0025, b + .03, 0, h / 2, 0, { ...quer, n: 10 }); for (const v of seiten) s.zyl('wlhell', .008, .009, v * (b / 2 + .012), h / 2, 0, { ...quer, n: 20 }); }, schatten: [.4] };

// ---------------------------------------------------------------- Interferenzrohr nach Quincke: zwei Posaunenbögen
export const QU = { halb: .045, lang: .345, r: .0095, rinnen: .0078 }; // halber Abstand der Rohre, Länge eines geraden Stücks, Halbmesser außen und innen
export function quinckefest(s) { // rechter Bogen mit beiden Stutzen; links ragen die Innenrohre in den Auszug
  const { halb: a, lang: L, r, rinnen } = QU; rohr(s, 'wlrohr', r, [[0, 0, -a], [L * .5, 0, -a], [L, 0, -a], ...reihe(9).map(i => { const w = -PI / 2 + (i + 1) * PI / 10; return [L + a * cos(w), 0, a * sin(w)]; }), [L, 0, a], [L * .5, 0, a], [0, 0, a]], 8, 22);
  for (const v of seiten) s.zyl('chrom', rinnen, L, -L / 2, 0, v * a, { ...quer, n: 22 }).zyl('wlnickel', r + .003, .03, 0, 0, v * a, { ...quer, n: 24 }).zyl('wlrohr', .0075, .05, 0, 0, v * (a + .028), { ...tief, n: 20 }).zyl('wlnickel', .0088, .008, 0, 0, v * (a + .05), { ...tief, n: 20 });
  s.kasten('muffengrau', .02, .012, 2 * a - .01, L * .55, -.014, 0).zyl('schwarz', .006, .016, L * .55, -.026, 0, { n: 14 });
}
export function quinckeauszug(s) { // linker Bogen, gleitet über die Innenrohre; die Skala liegt auf dem vorderen Innenrohr und wird beim Ziehen frei
  const { halb: a, lang: L, r } = QU; rohr(s, 'wlrohr', r, [[-.02, 0, -a], [-L * .5, 0, -a], [-L, 0, -a], ...reihe(9).map(i => { const w = -PI / 2 - (i + 1) * PI / 10; return [-L + a * cos(w), 0, a * sin(w)]; }), [-L, 0, a], [-L * .5, 0, a], [-.02, 0, a]], 8, 22);
  for (const v of seiten) s.zyl('wlnickel', r + .002, .012, -.024, 0, v * a, { ...quer, n: 24 }); s.zyl('metall', .003, .09, -L * .55, 0, 0, { ...tief, n: 14 }).zyl('schwarz', .009, .016, -L * .55, 0, 0, { ...tief, n: 20 });
}
MODELLE.quincke = { baue: s => lage(s, [0, .035, 0], [0, 0, 0], s => { quinckefest(s); quinckeauszug(s); }), laengs: true, schatten: [.35, .4] };
export const trichter = (s, m = 'chrom') => drehteil(s, m, [[.0085, 0], [.0088, .022], [.011, .032], [.026, .055], [.0355, .066], [.037, .067], [.0345, .066], [.025, .0535], [.0095, .031], [.0072, .02], [.0072, 0]], 0, 0, 0); // Öffnung nach oben
MODELLE.schalltrichter = { baue: s => lage(s, [0, .036, 0], [PI / 2 - .3, 0, 0], s => trichter(s)), schatten: [.4] };

// ---------------------------------------------------------------- Zahnradsirene und Lochsirene
export const ZS = { r: .03, zaehne: [40, 50, 60, 80], x: i => -.027 + i * .018, dick: .0026 };
const zahnrad = n => { const f = new THREE.Shape(), R = ZS.r, h = .0022; for (let i = 0; i < n; i++) for (const [k, r] of [[0, R - h], [.22, R], [.5, R], [.72, R - h]]) { const a = (i + k) / n * 2 * PI; f[i || k ? 'lineTo' : 'moveTo'](r * cos(a), r * sin(a)); } f.closePath(); const loch = new THREE.Path(); loch.absarc(0, 0, .0049, 0, 2 * PI, true); f.holes.push(loch); return new THREE.ExtrudeGeometry(f, { depth: ZS.dick, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -ZS.dick / 2).rotateY(PI / 2); };
let raeder; export function sirene(s) { // vier Zahnräder auf einer Achse entlang x, Mitte bei 0/0/0
  raeder ||= ZS.zaehne.map(zahnrad); raeder.forEach((g, i) => { s.dazu('wlstab', g, ZS.x(i), 0, 0); s.zyl('wlnickel', .0085, .0125, ZS.x(i) + .0076, 0, 0, { ...quer, n: 22 }); }); s.zyl('chrom', .005, .1, .004, 0, 0, { ...quer, n: 20 }).zyl('wlnickel', .0105, .006, -.034, 0, 0, { ...quer, n: 6 }); s.zyl('rot', .0022, .0006, -.0303, .021, 0, { ...quer, n: 12 });
}
MODELLE.zahnradsirene = { baue: s => { s.kasten('wlschaum', .06, .016, .055, 0, .008, 0); lage(s, [0, .0455, 0], [0, 0, 0], sirene); }, schatten: [.4], blick: .5 };
MODELLE.lochsirene = { baue: s => { const f = new THREE.Shape(); f.absarc(0, 0, .105, 0, 2 * PI); [[.092, 48], [.08, 36], [.068, 30], [.056, 24]].forEach(([r, n]) => { for (const i of reihe(n)) { const a = i / n * 2 * PI, l = new THREE.Path(); l.absarc(r * cos(a), r * sin(a), .0021, 0, 2 * PI, true); f.holes.push(l); } }); s.kasten('papier', .19, .0006, .16, .01, .0004, .012, 0, .12, 0).dazu('wlrohr', new THREE.ExtrudeGeometry(f, { depth: .0014, bevelEnabled: false, curveSegments: 36 }).rotateX(-PI / 2), 0, .001, 0).zyl('wlnickel', .012, .006, 0, .0044, 0, { n: 26 }).zyl('schwarz', .0042, .0066, 0, .0044, 0, { n: 18 }); }, schatten: [.4] };
MODELLE.glasgeraet = { baue: s => { // graues Gerät mit Glaszylinder in zwei Metallfassungen, liegt schräg
  s.dazu('wlrohr', rundkasten(.05, .045, .2, .012), 0, .0225, -.11).zyl('wlnickel', .023, .012, 0, .026, .002, { ...tief, n: 34 }).zyl('uglas', .0205, .07, 0, .026, .042, { ...tief, n: 34, offen: true }).zyl('wlnickel', .01, .066, 0, .026, .042, { ...tief, n: 20 }).zyl('wlnickel', .025, .016, 0, .026, .084, { ...tief, n: 34 }).zyl('chrom', .0095, .026, 0, .026, .104, { ...tief, n: 24 }).zyl('schwarz', .0065, .0266, 0, .026, .1043, { ...tief, n: 18 }); }, schatten: [.4] };

// ---------------------------------------------------------------- Federn
// eng gewickelte Feder als Schlauch, die Windungen sind aufgemalt; steigung: Abstand zweier Windungen
export function engeFeder(s, m, r, p, steigung = .0022, stueck = 6, n = 12) { const c = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), g = new THREE.TubeGeometry(c, p.length * stueck, r, n), u = g.attributes.uv, k = Math.round(c.getLength() / steigung); for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * k); return s.dazu(m, g); }
export function weicheFeder(s, m, R, r, p, windungen, je = 7) { // Schraubenfeder entlang der Punkte p, die Windungen verteilen sich gleichmäßig
  const c = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), N = windungen * je, F = c.computeFrenetFrames(80, false), q = []; for (let i = 0; i <= N; i++) { const u = i / N, k = Math.min(80, Math.round(u * 80)), a = i / je * 2 * PI, o = c.getPointAt(u); q.push(o.addScaledVector(F.normals[k], R * cos(a)).addScaledVector(F.binormals[k], R * sin(a))); }
  for (let i = 0; i < N; i += 280) { const t = q.slice(i, i + 281); if (t.length > 2) s.dazu(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t), t.length - 1, r, 4)); }
}
MODELLE.langeFeder = { baue: s => { // dünne, eng gewickelte Feder in weiten Schleifen, die Enden etwas aufgezogen
  const p = reihe(47).map(i => { const u = i / 46, w = u * 5.4 * PI + 2.6, R = 1 - .1 * u; return [.27 * R * cos(w) + .02 * sin(3 * u), .0046 + (i % 9 === 4 ? .006 : 0) + u * .013, .13 * R * sin(w)]; }); engeFeder(s, 'wlfeder', .0042, p, .0024); for (const e of [p[0], p.at(-1)]) weicheFeder(s, 'wldunkelfeder', .0042, .0005, [e, [e[0] - .03, e[1], e[2] + .012], [e[0] - .06, .006, e[2] + .01]], 12); }, laengs: true, schatten: [.4, .4], blick: .9 };
MODELLE.federn = { baue: s => { // mehrere große weiche Federn, ineinandergelegt; zwei hängen mit gezogenen Windungen heraus
  for (const [j, R] of [[0, 1], [1, .86], [2, .74]]) engeFeder(s, 'wldunkelwindung', .0085, reihe(25).map(i => { const w = -.3 + i / 24 * PI * 1.35; return [.17 * R * cos(w) - .01, .0095 + j * .012, -.105 * R * sin(w) + .015]; }), .0032);
  for (const [p, n] of [[[[-.1, .0105, .02], [-.07, .0105, .06], [-.02, .0105, .095], [.05, .0105, .115]], 26], [[[.02, .0105, .03], [.1, .0105, .06], [.17, .0105, .09], [.24, .0105, .1]], 24], [[[.05, .0205, -.05], [.12, .0105, .0], [.16, .0105, .035]], 30]]) weicheFeder(s, 'wldunkelfeder', .0095, .0008, p, n, 9); }, laengs: true, schatten: [.4, .4] };
MODELLE.plastiktuete = { baue: s => { const g = new THREE.SphereGeometry(1, 30, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + .16 * sin(9 * x + 4 * z) + .13 * sin(13 * z - 6 * x + 7 * y); p.setXYZ(i, x * .085 * f, Math.max(.0005, .016 + y * .02 * f), z * .05 * f); } const q = g.toNonIndexed(); q.computeVertexNormals(); s.dazu('wltuete', q); }, schatten: [.25] };
MODELLE.kreuzklemme = { baue: s => { s.kasten('klemmschwarz', .032, .026, .026, 0, .014, 0).kasten('klemmschwarz', .026, .026, .03, .02, .014, .022).zyl('chrom', .005, .13, .07, .014, -.01, { rz: PI / 2 - .04, n: 18 }).zyl('chrom', .004, .055, .02, .012, .055, { ...tief, n: 16 }); for (const [x, z] of [[-.006, -.004], [.02, .03]]) s.zyl('klemmschwarz', .008, .014, x, .034, z, { n: 14 }); }, schatten: [.35] };
MODELLE.kugelkette = { baue: s => { // 27 weiße Kugeln an kurzen Stiften, auf zwei Schnüren aufgereiht
  for (const i of reihe(27)) { const x = -.3 + i * .0232 + .004 * sin(i * 4.1); kugel(s, 'wlhell', .0062, x, .0062, .02, 14); s.zyl('schwarz', .0042, .007, x, .0068, .0115, { ...tief, n: 12 }).zyl('wlstab', .001, .05, x, .0066, -.014, { ...tief, n: 6 }); } for (const z of [-.002, -.022]) s.rohr('nylon', reihe(28).map(i => [-.31 + i * .0235, .008 + .001 * sin(i * 3), z]), .0008, 4); s.rohr('nylon', [[.318, .008, -.01], [.35, .004, .01], [.385, .002, .036]], .0011, 5); }, laengs: true, schatten: [.3] };

// ---------------------------------------------------------------- Monochord: drei Saiten von 120 cm auf einem Resonanzkasten
export const MO = { saite: 1.2, kasten: [1.31, .085, .17], z: [.042, 0, -.042], steg: .0975 }; // Saiten von x = −.6 (links) bis +.6; steg: Höhe der Saiten über dem Tisch
export function monochord(s) {
  const [b, h, t] = MO.kasten, o = .012 + h; for (const v of seiten) s.kasten('wlholz', b, h - .006, .008, 0, .012 + h / 2, v * (t / 2 - .004)).kasten('wlholz', .03, h, t, v * (b / 2 - .015), .012 + h / 2, 0).kasten('schwarz', .03, .012, .03, v * .55, .006, .06).kasten('schwarz', .03, .012, .03, v * .55, .006, -.06);
  s.kasten('wldecke', b, .005, t, 0, o - .0025, 0).kasten('wlholz', b, .004, t, 0, .014, 0); for (const x of [-.36, .36]) { s.zyl('schwarz', .026, .0008, x, o + .0002, 0, { n: 40 }); ringzu(s, 'wlholz', .027, .0014, x, o + .0004, 0); } bild(s, 'wlmonoskala', 1.2, .02, 0, o + .0006, .072, -PI / 2);
  for (const v of seiten) s.kasten('dunkelholz', .008, MO.steg - o + .002, t - .02, v * .6, (o + MO.steg) / 2, 0).kasten('messing', .0014, .0015, t - .022, v * .6, MO.steg + .0012, 0); // feste Stege
  MO.z.forEach((z, i) => { s.zyl('metall', .0036, .034, -.632, o + .011, z, { n: 14 }).kasten('metall', .005, .009, .005, -.632, o + .031, z).rohr('chrom', [[-.6, MO.steg + .002, z], [-.63, o + .014, z]], .0004, 5, false); if (i < 2) s.zyl('metall', .0026, .02, .632, o + .008, z, { n: 12 }).rohr('chrom', [[.6, MO.steg + .002, z], [.631, o + .012, z]], .0004, 5, false); });
}
export const reiter = s => { s.kasten('dunkelholz', .012, .0145, .034, 0, -.0095, 0).kasten('dunkelholz', .03, .004, .036, 0, -.0165, 0).kasten('messing', .0014, .0022, .034, 0, -.0012, 0); }; // verschiebbarer Steg unter einer Saite, Saite bei y = 0
// Kürzer für das Fach im Schrank, das nur 116 cm breit ist
MODELLE.monochordfach = { baue: s => { const alt = s.basis; s.basis = (alt ? alt.clone() : new THREE.Matrix4()).multiply(new THREE.Matrix4().makeScale(.87, 1, 1)); MODELLE.monochord.baue(s); s.basis = alt; } };
MODELLE.monochord = { baue: s => { monochord(s); MO.z.forEach((z, i) => { s.zyl('chrom', .0003, 1.2, 0, MO.steg + .0022, z, { ...quer, n: 5 }); if (i < 2) stelle(s, .3 + i * .1, z, 0, s => lage(s, [0, MO.steg, 0], [0, 0, 0], reiter)); }); }, laengs: true, schatten: [.4, .4] };

// ---------------------------------------------------------------- Wellenwanne mit Lampe, Betriebsgerät und Zubehör
export const WW = { b: .42, h: .27, t: .27, fuss: .045, rand: .035, schirm: [.36, .235] }; // Kasten mit Mattscheibe vorn, Füße, Rand der Schale, sichtbarer Teil der Scheibe
export function wannenkoerper(s, offen = false) { // offen: ohne Mattscheibe, die leuchtet im Versuch selbst
  const { b, h, t, fuss: f, rand } = WW; for (const v of seiten) for (const z of seiten) { const x = v * (b / 2 - .025), Z = z * (t / 2 - .02); s.zyl('schwarz', .012, .012, x, .006, Z, { r2: .01, n: 22 }).zyl('wlhell', .0095, .012, x, .02, Z, { n: 22 }).zyl('schwarz', .011, .01, x, .031, Z, { n: 22 }).zyl('chrom', .004, .012, x, .04, Z, { n: 12 }); }
  s.kasten('wlrosa', b, .006, t, 0, f + .003, 0); for (const v of seiten) s.kasten('wlrosa', .008, h, t, v * (b / 2 - .004), f + h / 2, 0).zyl('schwarz', .0065, .014, v * (b / 2 - .016), f + h * .72, t / 2 + .009, { ...tief, n: 18 }); s.kasten('wlrosa', b, h, .006, 0, f + h / 2, -t / 2 + .003);
  if (!offen) s.kasten('wlmatt', b - .05, h - .035, .005, 0, f + h / 2 + .004, t / 2 - .001); for (const v of seiten) s.kasten('wlrosa', .025, h, .006, v * (b / 2 - .0125), f + h / 2, t / 2); s.kasten('wlrosa', b, .02, .006, 0, f + .01, t / 2);
  const B = b + .03, T = t + .06, y = f + h; for (const v of seiten) s.kasten('wlschale', B, rand, .034, 0, y + rand / 2, v * (T / 2 - .017)).kasten('wlschale', .055, rand, T - .06, v * (B / 2 - .0275), y + rand / 2, 0); for (const x of [-.13, .02, .16]) s.kasten('wlschale', .012, rand + .003, .004, x, y + rand / 2, T / 2 + .001); s.kasten('uglas', B - .1, .004, T - .06, 0, y + .008, 0);
}
export const lampenkasten = s => { s.kasten('wlgeraet', .15, .085, .13, 0, .0425, 0); for (const x of seiten) for (const z of seiten) for (const y of [.004, .081]) s.kasten('schwarz', .011, .011, .011, x * .071, y, z * .061); s.zyl('schwarz', .0045, .012, .076, .03, 0, { ...quer, n: 14 }); };
export function wannengeraet(s) { s.dazu('wlgeraet', rundkasten(.27, .095, .21, .006), 0, .0555, 0); lage(s, [0, .0555, .1052], [0, 0, 0], s => bild(s, 'wlgeraetfront', .262, .0915, 0, 0, .0004)); s.kasten('ledrot', .011, .015, .003, -.116, .068, .1064).kasten('schwarz', .09, .006, .02, 0, .1055, -.02); for (const [x, y] of WG.knoepfe) s.zyl('schwarz', .0085, .012, x, y, .112, { ...tief, n: 26 }).kasten('wlhell', .0014, .007, .0006, x, y + .004, .1184); for (const x of seiten) for (const z of seiten) s.zyl('schwarz', .009, .008, x * .11, .004, z * .08, { n: 18 }); }
export const WG = { knoepfe: [[-.092, .065], [-.092, .04], [-.033, .062], [-.033, .038], [.02, .038]] };
MODELLE.wellenwanne = { baue: s => wannenkoerper(s), schatten: [.5, .5] }; MODELLE.wannenlampe = { baue: s => { lampenkasten(s); s.rohr('grau', [[.08, .03, 0], [.11, .03, -.01], [.13, .006, -.05], [.09, .004, -.11], [-.02, .004, -.12], [-.09, .004, -.09]], .0032, 8); }, schatten: [.45] };
MODELLE.wannengeraet = { baue: wannengeraet, schatten: [.5] };
MODELLE.wannensaeule = { baue: s => s.kasten('wlsaeule', .5, .018, .018, 0, .009, 0), laengs: true, schatten: [.3] };
export const blende = (s, stuecke, h = .022) => { for (const [x, b] of stuecke) s.kasten('wlstab', b, h, .004, x, h / 2, 0).kasten('wlstab', b, .0015, .018, x, .0008, .008); };
MODELLE.wannenkiste = { baue: s => { // hellblauer Kasten mit Blenden, Erregern und Glaskörpern
  const [b, h, t] = [.29, .1, .24]; s.kasten('wlkiste', b, .004, t, 0, .002, 0); for (const v of seiten) s.kasten('wlkiste', b, h, .004, 0, h / 2, v * (t / 2 - .002)).kasten('wlkiste', .004, h, t, v * (b / 2 - .002), h / 2, 0).kasten('wlkiste', b + .012, .008, .01, 0, h - .004, v * (t / 2 + .002)).kasten('wlkiste', .01, .008, t + .012, v * (b / 2 + .002), h - .004, 0);
  s.kasten('schwarz', b - .02, .04, t - .02, 0, .024, 0); [[-.06, .05, -.05, .3, .5], [.05, .055, -.02, -.5, .3], [-.02, .064, .04, .9, -.3], [.07, .06, .06, .1, .6], [-.08, .062, .05, -.9, .2], [.02, .07, -.07, 1.3, .25]].forEach(([x, y, z, w, n]) => lage(s, [x, y, z], [n, w, 0], s => blende(s, [[-.035, .05], [.035, .05]]))); for (const [x, z, w] of [[-.03, -.01, .5], [.06, .02, -.8], [0, .08, .1]]) lage(s, [x, .085, z], [0, w, .06], s => s.zyl('metall', .0028, .17, 0, 0, 0, { ...quer, n: 10 })); s.kasten('mecschwarz', .05, .014, .02, -.07, .082, -.06, .2, .4, 0); }, schatten: [.45] };
MODELLE.spritzflaschegross = { baue: s => { drehteil(s, 'plastikweiss', [[0, 0], [.034, 0], [.037, .005], [.037, .105], [.03, .13], [.016, .146], [.016, .156]], 0, 0, 0); s.zyl('wlhell', .035, .07, 0, .037, 0, { n: 36 }).zyl('plastikweiss', .019, .022, 0, .165, 0, { n: 28 }).rohr('plastikweiss', [[0, .17, 0], [0, .225, 0], [-.012, .25, .002], [-.04, .252, .004], [-.075, .205, .008]], .0032, 10, 8); }, schatten: [.4] };
