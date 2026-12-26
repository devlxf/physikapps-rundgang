// Gewichte und Wägesätze aus dem Glasschrank A315-3 (Foto 120703) als eigene Körper: Man nimmt sie einzeln heraus,
// trägt sie herum und kann sie in A314 auf die Balkenwaage stellen (balkenwaage.js). Alle Größen folgen aus der Masse
// und der Dichte von Gusseisen oder Messing; die Massen selbst sind angenommen, die Prägung ist auf dem Foto nicht zu lesen.
import * as THREE from 'three';
import { neueMaterialien, leinwand, zufall } from './material.js';
import { gruppe } from './bau.js';
import { MODELLE } from './modelle.js';
import { schraenke } from './schrank.js';
import { DREH } from './plan.js';
import { schrift, bild, ring, reihe, seiten } from './nachbau.js';
import { freistehend } from './freistehend.js';
import { schattenbild } from './lehrmittel.js';

const { PI, cbrt, min, max } = Math;
export const DICHTE = { guss: 7200, messing: 8400, alu: 2700, kupfer: 8960, stahl: 7850 };        // kg/m³
// Umrisse mit der Höhe 1 (Taille) und dem Durchmesser 1 (Knopf): [Radius, Höhe]
const TAILLE = [[0, 0], [.235, 0], [.245, .012], [.245, .05], [.236, .07], [.133, .66], [.127, .72], [.137, .79], [.2, .965], [.19, 1], [0, 1]], KNOPF = [[0, 0], [.48, 0], [.5, .02], [.5, .98], [.47, 1.02], [.24, 1.09], [.18, 1.2], [.2, 1.27], [.31, 1.32], [.33, 1.38], [.29, 1.45], [0, 1.48]];
const inhalt = p => p.slice(1).reduce((v, [r, h], i) => v + PI / 3 * (h - p[i][1]) * (r * r + r * p[i][0] + p[i][0] ** 2), 0), V = new Map([TAILLE, KNOPF].map(p => [p, inhalt(p)]));
export const groesse = (g, art = 'taille', dichte = DICHTE.guss) => cbrt(g / 1000 / dichte / V.get(art === 'taille' ? TAILLE : KNOPF)); // Maßstab in Metern
export const radius = (g, art, dichte) => groesse(g, art, dichte) * (art === 'taille' ? .245 : .5), hoehe = (g, art, dichte) => groesse(g, art, dichte) * (art === 'taille' ? 1 : 1.48);
const dreh = (s, m, p, k, n = 40) => { const G = new THREE.LatheGeometry(p.map(([r, h]) => new THREE.Vector2(max(.00001, r * k), h * k)), n), P = G.attributes.position, U = G.attributes.uv; for (let i = 0; i < P.count; i++) U.setY(i, P.getY(i) / k / 1.5); return s.dazu(m, G); }; // Lack nach der Höhe auftragen, sonst zieht er sich in die Länge
const text = g => g >= 1000 ? g / 1000 + ' kg' : String(g).replace('.', ',') + ' g', lack = (grund, dunkel, hell) => ({ map: () => leinwand(256, 256, (g, b, h) => { const r = zufall(grund.charCodeAt(2) + 5); g.fillStyle = grund; g.fillRect(0, 0, b, h); for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? dunkel : hell; g.globalAlpha = .1; g.fillRect(r() * b, r() * h, 1 + r() * 3, 1 + r() * 3); } g.globalAlpha = .85; g.fillStyle = '#26292a'; for (let i = 0; i < 46; i++) { g.beginPath(); g.ellipse(r() * b, r() * h, 1 + r() * 3.4, .8 + r() * 2.4, r() * 3, 0, 7); g.fill(); } g.fillRect(0, h - 7, b, 7); g.globalAlpha = 1; }), roughness: .55, metalness: .1 });
const PRAEGUNG = [2000, 1000, 500, 200, 100], holz = (a, b2) => ({ map: () => leinwand(256, 256, (g, b, h) => { const r = zufall(a.charCodeAt(1)); g.fillStyle = a; g.fillRect(0, 0, b, h); g.strokeStyle = b2; for (let i = 0; i < 70; i++) { g.globalAlpha = .1 + r() * .2; g.lineWidth = .6 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(b * .3, y + r() * 8 - 4, b * .7, y + r() * 8 - 4, b, y + r() * 6 - 3); g.stroke(); } g.globalAlpha = 1; }), roughness: .5 });
neueMaterialien({
  gwgrau: lack('#818987', '#5d6463', '#a5adab'), gwblau: lack('#506a7e', '#35495a', '#7f97a8'), gwdunkel: lack('#5a5f5f', '#3c4040', '#7d8382'), gwschwarz: { color: '#1b1d1f', roughness: .5 }, gwhaken: { color: '#a9a9a4', roughness: .35, metalness: .55 },
  gwmessing: { color: '#c39a45', roughness: .28, metalness: .6 }, gwkupfer: { color: '#a5654a', roughness: .35, metalness: .5 }, gwstahl: { color: '#8f9498', roughness: .3, metalness: .6 }, gwalu: { color: '#d3d6d8', roughness: .34, metalness: .35 }, gwkork: { color: '#c79c63', roughness: .95 }, gwschnur: { color: '#ece9df', roughness: .9 }, gwfilz: { color: '#4b2130', roughness: 1 },
  gwhell: holz('#d2a768', '#9c7138'), gwbraun: holz('#7d3f22', '#4a200e'), gwblock: holz('#8f5230', '#56290f'),
  ...Object.fromEntries(PRAEGUNG.map(g => ['gwp' + g, { map: () => leinwand(256, 128, (c, b, h) => { for (const [d, f] of [[3, 'rgba(0,0,0,.4)'], [-2, 'rgba(255,255,255,.35)'], [0, 'rgba(70,76,76,.6)']]) schrift(c, text(g), b / 2 + d / 2, h / 2 + d, 74, f, 800); }), transparent: true, depthWrite: false, roughness: .6 }])),
});
// Haken aus Draht, steht bei y auf dem Gewicht
export const haken = (s, y, r, m = 'gwhaken', d = .1) => s.rohr(m, [[0, y - r * .3, 0], [0, y + r * .35, 0], ...reihe(12).map(i => { const a = -PI * .42 + i / 11 * PI * 1.4; return [r * Math.cos(a), y + r * 1.55 + r * Math.sin(a), 0]; })], r * d + .0007, 7);
// g: Masse in Gramm; art: Taille oder Knopf; farbe: Lack
export function gewicht(s, g, { art = 'taille', farbe = 'gwgrau', dichte = DICHTE.guss, oese = true } = {}) {
  const k = groesse(g, art, dichte), H = hoehe(g, art, dichte); dreh(s, farbe, art === 'taille' ? TAILLE : KNOPF, k);
  if (oese) haken(s, H, art === 'taille' ? k * .075 : k * .2);
  if (PRAEGUNG.includes(g) && dichte === DICHTE.guss) { const [y, h, r0, r1] = art === 'taille' ? [.27, .16, .207, .177] : [.5, .4, .502, .502], a = art === 'taille' ? .75 : .7, G = new THREE.CylinderGeometry(r1 * k + .0004, r0 * k + .0004, h * k, 12, 1, true, -a, 2 * a); s.dazu('gwp' + g, G, 0, y * k, 0); }
  return s;
}
export const messing = (s, g) => gewicht(s, g, { art: 'knopf', farbe: 'gwmessing', dichte: DICHTE.messing, oese: false });
// Körper zum Wiegen und für die Dichte: Maße in Metern
export const KOERPER = {
  quader: { name: 'Quader', stoff: 'alu', mass: [.036, .07, .036], baue: s => s.kasten('gwalu', .036, .07, .036, 0, .035, 0) }, wuerfel: { name: 'Würfel', stoff: 'alu', mass: [.04, .04, .04], baue: s => s.kasten('gwalu', .04, .04, .04, 0, .02, 0) },
  stab: { name: 'Rötlicher Stab', stoff: 'kupfer', mass: [.012, .055], baue: s => s.zyl('gwkupfer', .006, .055, 0, .0275, 0, { n: 30 }) }, zylinder: { name: 'Dunkler Zylinder', stoff: 'stahl', mass: [.029, .055], baue: s => s.zyl('gwstahl', .0145, .055, 0, .0275, 0, { n: 40 }) },
  korken: { name: 'Korken', dichte: 240, mass: [.03, .035], baue: s => s.zyl('gwkork', .0155, .035, 0, .0175, 0, { n: 30, r2: .0145 }) },
};
export const volumen = k => k.mass.length === 3 ? k.mass[0] * k.mass[1] * k.mass[2] : PI / 4 * k.mass[0] ** 2 * k.mass[1]; for (const k of Object.values(KOERPER)) k.g = Math.round(volumen(k) * (k.dichte || DICHTE[k.stoff]) * 1e4) / 10;

// ---------------------------------------------------------------- Kästen, Blöcke, Waagbügel
const kiste = (s, b, h, t, m) => { s.kasten(m, b, h * .56, t, 0, h * .28, 0).kasten(m, b, h * .43, t, 0, h * .785, 0).kasten('dunkelholz', b - .001, h * .012, t - .001, 0, h * .565, 0).kasten('gwhaken', .013, .02, .003, 0, h * .57, t / 2 + .001).kasten('gwhaken', .008, .007, .005, 0, h * .66, t / 2 + .002); for (const v of seiten) s.kasten('gwhaken', .016, .014, .002, v * b * .3, h * .57, -t / 2 - .0005); };
export const SATZ = [200, 200, 100, 50, 20, 20, 10, 5, 2, 2, 1, .5, .2, .2, .1], SP = SATZ.map((g, i) => i < 4 ? [-.074 + [0, .036, .069, .096][i], -.028] : i < 11 ? [-.076 + (i - 4) * .02 - (i > 5 ? .001 : 0) * i, .008] : [-.075 + (i - 11) * .022, .034]); // Plätze im Kasten
export function satzkasten(s, offen = true, leer = false) { // offener Kasten mit Bohrungen; Deckel steht hinten
  const B = .19, T = .095; s.kasten('gwhell', B, .016, T, 0, .008, 0); for (const v of seiten) s.kasten('gwhell', .006, .03, T, v * (B / 2 - .003), .015, 0).kasten('gwhell', B, .03, .006, 0, .015, v * (T / 2 - .003)); s.kasten('gwfilz', B - .012, .001, T - .012, 0, .0165, 0); SATZ.forEach((g, i) => { if (g >= 1) s.zyl('schwarz', radius(g, 'knopf', DICHTE.messing) + .0007, .0004, SP[i][0], .0172, SP[i][1], { n: 24 }); });
  s.kasten('gwhell', B, T, .005, 0, .03 + T / 2, -T / 2 - .012, -.12).kasten('gwfilz', B - .012, T - .012, .001, 0, .03 + T / 2, -T / 2 - .009, -.12); if (!leer) SATZ.forEach((g, i) => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(SP[i][0], .017, SP[i][1])); satzteil(s, g); s.basis = A; });
}
export const satzteil = (s, g) => g >= 1 ? messing(s, g) : s.kasten('gwalu', .007 + g * .008, .0004, .007 + g * .008, 0, .0003, 0).kasten('gwalu', .002, .003, .007 + g * .008, .0035 + g * .004, .0016, 0, 0, 0, -.5); // Blättchen mit hochgebogener Ecke
const block = s => { s.kasten('gwblock', .1, .045, .05, 0, .0225, 0); [[-.036, 0, .0125, .01], [-.009, 0, .011, .014], [.014, 0, .009, .008], [.032, .008, .006, .007], [.044, -.01, .004, .006]].forEach(([x, z, r, h], i) => { s.zyl('gwstahl', r, h, x, .045 + h / 2, z, { n: 28 }).zyl('gwstahl', r * .5, .003, x, .0465 + h, z, { n: 20 }); if (i < 3) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z)); haken(s, .048 + h, r * .62, 'schwarz', .13); s.basis = A; } }); };
const buegel = (s, h = .15, r = .037) => { s.zyl('gwstahl', r, .004, 0, .002, 0, { n: 44 }).zyl('gwstahl', r * .92, .003, 0, .0055, 0, { n: 44, r2: r * .85 }); const b = r * .93; s.rohr('gwhaken', [[-b, .004, 0], [-b, h * .62, 0], [-.004, h * .9, 0], [.006, h * .95, 0], [0, h, 0], [-.006, h * .95, 0], [.004, h * .9, 0], [b, h * .62, 0], [b, .004, 0]], .0012, 6); };
const M = (name, baue, mehr = {}) => { MODELLE[name] = { baue, schatten: [.35, .35], ...mehr }; };
for (const [k, m] of [['', 'gwgrau'], ['blau', 'gwblau'], ['dunkel', 'gwdunkel']]) for (const g of PRAEGUNG) M(`gw${g}${k}`, s => gewicht(s, g, { farbe: m }));
M('gwknopf2000', s => gewicht(s, 2000, { art: 'knopf' })); M('gwknopf1000', s => gewicht(s, 1000, { art: 'knopf', farbe: 'gwschwarz', oese: false })); M('gwknopf500', s => { gewicht(s, 500, { art: 'knopf', farbe: 'gwschwarz', oese: false }); const k = groesse(500, 'knopf'); ring(s, 'gwschnur', k * .2, .0012, 0, k * 1.2, 0, PI / 2); s.rohr('gwschnur', [[k * .2, k * 1.2, 0], [k * .5, k * 1.0, .004], [k * .56, k * .5, .006], [k * .8, .002, .01], [k * 1.3, .002, .02]], .0009, 5); });
M('gwscheibe', s => { s.zyl('gwdunkel', .0215, .0192, 0, .0096, 0, { n: 40 }); ring(s, 'gwhaken', .004, .0011, .025, .008, 0, 0, PI / 2); });
M('gwbuegel', s => buegel(s)); M('gwbuegelgross', s => buegel(s, .175, .04)); M('gwblock', block); M('gwkastenklein', s => kiste(s, .125, .038, .07, 'gwhell')); M('gwkastengross', s => kiste(s, .16, .08, .1, 'gwhell')); M('gwkastendunkel', s => kiste(s, .165, .062, .1, 'gwbraun'));
M('gewichtssatz', (s, stufe) => stufe ? satzkasten(s) : kiste(s, .19, .066, .095, 'gwhell'), { stufen: ['zuklappen', 'aufklappen'] }); M('gwtablett', s => { s.kasten('chrom', .215, .002, .075, 0, .001, 0); for (const v of seiten) s.kasten('chrom', .215, .006, .0015, 0, .003, v * .037).kasten('chrom', .0015, .006, .075, v * .107, .003, 0); });
M('gwmessing100', s => messing(s, 100)); for (const [k, q] of Object.entries(KOERPER)) M('gwk' + k, s => { q.baue(s); if (k === 'korken') for (const [x, z, h] of [[.005, .002, .02], [-.006, .004, .016], [0, -.006, .024]]) s.zyl('gwhaken', .0013, h, x, .035 + h / 2, z, { n: 8 }).kasten('gwstahl', .003, .009, .0006, x, .035 + h + .004, z); });
for (const n of Object.keys(MODELLE)) if (/^gw/.test(n)) MODELLE[n].blick ??= .3;

// ---------------------------------------------------------------- Das Regal: [Modell, Name, x, z, Drehung, Gramm, Höhe über dem Boden]
const FACH = 1.4091, HG = 'Hakengewicht ', KM = [['quader', .655, -.06, .1, 0], ['wuerfel', .715, -.062, -.05, .003], ['stab', .762, -.052, 0, .003], ['zylinder', .84, -.06, 0, .003], ['korken', .884, -.06, 0, .003]];
const REGAL = [
  ['gw2000', HG + '2 kg', .072, -.415, .3, 2000], ['gw2000blau', HG + '2 kg, blau', .19, -.42, -.2, 2000], ['gw2000dunkel', HG + '2 kg', .31, -.415, .1, 2000],
  ['gw1000dunkel', HG + '1 kg', .078, -.315, -.3, 1000], ['gw1000', HG + '1 kg', .172, -.325, .4, 1000], ['gw1000dunkel', HG + '1 kg', .285, -.32, 0, 1000], ['gw1000', HG + '1 kg', .058, -.07, .35, 1000], ['gw1000blau', HG + '1 kg, blau', .128, -.1, .2, 1000],
  ['gw500', HG + '500 g', .105, -.215, .2, 500], ['gw500blau', HG + '500 g, blau', .232, -.17, .3, 500], ['gw500', HG + '500 g', .35, -.2, -.2, 500], ['gw500dunkel', HG + '500 g', .375, -.115, .1, 500],
  ['gwknopf2000', HG + '2 kg mit Knopf', .205, -.068, .2, 2000], ['gwknopf2000', HG + '2 kg mit Knopf', .305, -.062, -.1, 2000],
  ['gw100', HG + '100 g', .432, -.062, .2, 100], ['gw100', HG + '100 g', .478, -.085, -.2, 100], ['gw200dunkel', HG + '200 g', .443, -.165, 0, 200], ['gw200dunkel', HG + '200 g', .497, -.18, .3, 200],
  ['gwknopf1000', 'Schwarzes Gewicht 1 kg', .557, -.2, 0, 1000], ['gwknopf500', 'Schwarzes Gewicht 500 g mit Schnur', .54, -.115, -.4, 500], ['gwscheibe', 'Kleine Eisenscheibe 200 g', .533, -.048, .3, 200],
  ['gwbuegelgross', 'Waagbügel mit Schale, groß', .652, -.225, 0, 0], ['gwbuegel', 'Waagbügel mit Schale', .64, -.135, 0, 0], ['gwblock', 'Hakengewichte im Holzblock', .765, -.19, 0, 0], ['gwblock', 'Hakengewichte im Holzblock', .872, -.18, .03, 0], ['gwblock', 'Hakengewichte im Holzblock', .765, -.128, .02, 0], ['gwtablett', 'Tablett', .795, -.06, 0, 0],
  ...KM.map(([k, x, z, w, y]) => ['gwk' + k, (k === 'korken' ? 'Korken mit Klingen' : KOERPER[k].name + ' zum Wiegen'), x, z, w, k === 'korken' ? 7.4 : KOERPER[k].g, y]), ['gwmessing100', 'Messinggewicht 100 g', .797, -.055, 0, 100, .003],
  ['gwkastengross', 'Gewichtssatz im Holzkasten, groß', .92, -.36, .05, 0], ['gwkastenklein', 'Holzkasten für kleine Gewichte', .915, -.35, .08, 0, .0805], ['gwkastengross', 'Gewichtssatz im Holzkasten, groß', 1.07, -.335, -.04, 0], ['gewichtssatz', 'Gewichtssatz 0,1 g bis 200 g', 1.012, -.1, .06, 0], ['gwkastendunkel', 'Gewichtssatz im dunklen Holzkasten', 1.07, -.212, -.1, 0], ['gwkastenklein', 'Holzkasten für kleine Gewichte', 1.075, -.207, -.14, 0, .0625],
];
export function richteGewichteEin(app) {
  const s = schraenke.find(s => s.id === 'A315-3'); if (!s) return []; s.drin.updateWorldMatrix(true, false); const raum = s.plan.raum, w0 = DREH[s.plan.blick];
  s.stehend = []; const liste = REGAL.map(([modell, name, x, z, w, gramm, y = 0]) => { const p = s.drin.localToWorld(new THREE.Vector3(x, FACH + .0015 + y, z)), t = freistehend(app, { modell, name, raum, ort: p.toArray(), w: w0 + w, reichweite: 2.8, u: ['balkenwaage'], gramm: gramm || undefined }); t.bogen.schrank = s; const griff = t.bogen.s.drin.children.at(-1); s.stehend.push(griff); return { t, x, z, y, m: MODELLE[modell] }; });
  // gemeinsamer Bodenschatten: ein Netz, das nur zeigt, was gerade im Regal steht
  const G = new THREE.BufferGeometry(), P = [], U = [], mass = liste.map(q => q.t.mass), S = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: .42 })); liste.forEach((q, i) => { const b = mass[i].x * .55 + .012, t = mass[i].z * .55 + .012, y = FACH + .0022 + (q.y > .02 ? -9 : q.y); for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(q.x + (2 * u - 1) * b, y, min(-.004, q.z + (1 - 2 * v) * t)); U.push(u, v); } });
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); S.raycast = () => {}; s.gruppe.add(S); S.position.copy(s.drin.position); const neu = () => G.setIndex(liste.flatMap((q, i) => q.t.draussen || q.t.fort ? [] : [0, 1, 2, 0, 2, 3].map(j => i * 4 + j))); neu(); for (const { t } of liste) { const z = t.bogen.zeige; t.bogen.zeige = () => { z(); neu(); }; }
  return liste.map(q => q.t);
}
