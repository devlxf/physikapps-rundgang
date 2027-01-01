// Inhalt des Aluminiumkoffers in A315-O4. Eine Überraschung: Sie wird nirgends angekündigt, auch nicht im Namen des Koffers,
// und hat keine Aufgabe. Man findet sie nur beim Öffnen. Beim Umbau des Koffers (ofAlukiste) bitte erhalten,
// werkzeuge/pruefe_koffer.mjs achtet darauf.
// Alles bleibt innerhalb des Schaumstoffs (x ±0,186, z ±0,096) und unter dem geschlossenen Deckel (y < 0,182). Längen in m.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { Sammler } from './bau.js';
import { neueMaterialien, zufall } from './material.js';
import { flaeche, ring, bild, drehteil, schrift, kugel } from './nachbau.js';

const { PI, sin, cos, exp, min, max } = Math, V = THREE.Vector3;
export const SCHATZRAUM = { x: .186, z: .096, unten: .036, oben: .182 };
// Zwei Münzprägungen mit Perlrand: Windrose und Krone
const muenzbild = krone => flaeche(256, 256, '#d39228', g => {
  const gold = g.createLinearGradient(36, 15, 211, 243);
  for (const [p, c] of [[0, '#95500e'], [.28, '#ffec9b'], [.53, '#e1a843'], [.88, '#fff2b0'], [1, '#ae6f12']]) gold.addColorStop(p, c);
  g.strokeStyle = '#905013'; g.lineWidth = 5; g.fillStyle = gold; g.beginPath(); g.arc(128, 128, 121, 0, 2 * PI); g.fill(); g.stroke();
  g.setLineDash([6, 7]); g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 110, 0, 2 * PI); g.stroke(); g.setLineDash([]);
  g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 96, 0, 2 * PI); g.stroke(); g.beginPath();
  if (krone) { g.moveTo(74, 164); for (const q of [[55, 88], [98, 119], [128, 66], [158, 119], [201, 88], [182, 164]]) g.lineTo(...q); g.fillRect(77, 172, 102, 13); g.strokeRect(77, 172, 102, 13); }
  else for (let i = 0; i < 16; i++) { const a = i * PI / 8, r = i % 2 ? 34 : i % 4 ? 68 : 90; g.lineTo(128 + sin(a) * r, 128 + cos(a) * r); }
  g.closePath(); g.strokeStyle = '#884f13'; g.lineWidth = 6; g.stroke(); g.fill(); g.fillStyle = '#986020'; g.beginPath(); g.arc(128, 128, 13, 0, 2 * PI); g.fill();
}, { metalness: .78, roughness: .26, spiegelstaerke: .91 });
neueMaterialien({
  szAlt: { color: '#91531d', roughness: .36, metalness: .74 }, szFein: { color: '#edb446', roughness: .18, metalness: .93, spiegelstaerke: 1.18 }, szGlanz: { color: '#ffdb78', roughness: .135, metalness: .96, spiegelstaerke: 1.21 },
  szPerle: { color: '#fff4dc', roughness: .16, metalness: .21, spiegelstaerke: 1.5 }, szSmaragd: { color: '#07876a', roughness: .085, metalness: .46, spiegelstaerke: 1.45, flatShading: true }, szGranat: { color: '#a2112c', roughness: .1, metalness: .39, spiegelstaerke: 1.6, flatShading: true },
  szDukat: muenzbild(false), szDublone: muenzbild(true), szPapier: { color: '#e9ead9', roughness: .9 }, szBanderole: { color: '#cbb98f', roughness: .85 },
  szPraegung: flaeche(480, 240, '#e7aa38', g => { g.strokeStyle = '#8c5c13'; g.lineWidth = 4; g.strokeRect(14, 14, 452, 212); schrift(g, 'FINE GOLD', 240, 71, 44, '#725018', 800); schrift(g, '999.9   •   1 kg', 240, 153, 37, '#725018'); }, { metalness: .6, roughness: .3 }),
  szBitcoin: flaeche(256, 256, null, g => { g.fillStyle = '#ffbf38'; g.strokeStyle = '#935609'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 124, 0, 2 * PI); g.fill(); g.stroke(); g.setLineDash([6, 5]); g.beginPath(); g.arc(128, 128, 100, 0, 2 * PI); g.stroke(); g.translate(128, 128); g.rotate(.21); schrift(g, '₿', 0, 0, 146, '#734009', 800); }, { alphaTest: .5 }),
  szScheine: flaeche(510, 230, '#b3d5a2', g => { g.lineWidth = 2; g.strokeStyle = '#458760'; g.strokeRect(9, 9, 492, 212); for (let i = 0; i < 37; i++) { g.beginPath(); g.ellipse(359, 118, 92, 28, .085 * i, 0, 2 * PI); g.stroke(); } schrift(g, '100', 105, 84, 86, '#286347'); schrift(g, 'PHYSIKBANK', 109, 168, 22, '#24573d'); schrift(g, '100', 456, 192, 32, '#214933'); }),
});
// Ein Teil an seinen Ort stellen, gedreht und verkleinert
function stelle(s, k, [x, y, z], dreh, baue) { const alt = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...dreh)), new V(k, k, k))); baue(s); s.basis.copy(alt); }
function muenze(s, motiv, rand, r = .02) { // flach, Mitte im Nullpunkt
  s.zyl(rand, r, .003, 0, 0, 0, { n: 20 }); if (!motiv) return;
  s.dazu(motiv, new THREE.CircleGeometry(r * .945, 20), 0, .00161, 0, -PI / 2).zyl('szGlanz', r, .0008, 0, .00113, 0, { n: 20, r2: r * .971, offen: true });
}
function krug(s) { // ausladender Fuß, getriebener Bauch mit Steinen, Henkel
  drehteil(s, 'szFein', [[0, 0], [.045, 0], [.046, .005], [.041, .009], [.025, .016], [.028, .024], [.046, .039], [.055, .052], [.058, .067], [.056, .079], [.05, .092], [.033, .107], [.022, .119], [.021, .137], [.024, .15], [.036, .163], [.037, .168], [.033, .168], [.018, .143], [.018, .12], [0, .112]], 0, 0, 0, 0, 0, 0, 56);
  for (const [r, h] of [[.043, .008], [.027, .023], [.055, .051], [.057, .077], [.053, .086], [.023, .12], [.022, .135], [.036, .168]]) ring(s, 'szGlanz', r, .0026, 0, h, 0, PI / 2);
  s.rohr('szGlanz', [[-.021, .14, 0], [-.048, .144, 0], [-.072, .132, 0], [-.081, .112, 0], [-.075, .092, 0], [-.055, .069, 0]], .006, 12, 7);
  for (let i = 0; i < 16; i++) { const a = PI * i / 8, x = .057 * sin(a), z = .057 * cos(a); s.dazu('szGlanz', new THREE.TorusGeometry(.008, .0018, 6, 16), x, .065, z, 0, a); s.dazu(i % 2 ? 'szGranat' : 'szSmaragd', new THREE.OctahedronGeometry(.008), x, .065, z, 0, a); }
}
function kelch(s) {
  drehteil(s, 'szFein', [[0, 0], [.034, 0], [.033, .005], [.009, .013], [.005, .028], [.006, .052], [.02, .058], [.031, .071], [.039, .091], [.042, .125], [.039, .125], [.035, .092], [.023, .07], [0, .062]], 0, 0, 0);
  for (const [r, h] of [[.033, .004], [.009, .042], [.037, .088], [.039, .1], [.042, .125]]) ring(s, 'szGlanz', r, .002, 0, h, 0, PI / 2); kugel(s, 'szGranat', .01, 0, .037, 0, 14);
}
const hoch = (x, z) => .117 + .016 * exp(-((x - .012) ** 2 / .0062 + (z + .012) ** 2 / .005)); // Oberfläche des Haufens
const pfad = punkte => new THREE.CatmullRomCurve3(punkte.map(([x, z, h = 0]) => new V(x, hoch(x, z) + .008 + h, z)));
function perlen(s, punkte) { const p = pfad(punkte), n = Math.round(p.getLength() / .0084); s.dazu('szGlanz', new THREE.TubeGeometry(p, n, .001, 5)); p.getSpacedPoints(n).forEach((q, i) => kugel(s, i % 13 ? 'szPerle' : 'szGlanz', .0041, q.x, q.y, q.z, 12)); }
function kette(s, punkte) { // Ankerkette, Glieder abwechselnd gedreht
  const p = pfad(punkte), n = Math.round(p.getLength() / .0066);
  p.getSpacedPoints(n).forEach((q, i) => { const g = new THREE.TorusGeometry(.0032, .0009, 5, 12).scale(1, 1.42, 1); g.rotateY(i % 2 ? .1 : 1.24).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), p.getTangentAt(i / n))); s.dazu('szGlanz', g, q.x, q.y, q.z); });
}
function haeufe(s) {
  const rnd = zufall(1654), K = .72, { x: X, z: Z, unten } = SCHATZRAUM;
  s.kasten('szAlt', 2 * X - .002, .066, 2 * Z - .002, 0, unten + .033, 0); // unterste Lage, verdeckt von losen Münzen
  for (let j = 0; j < 2; j++) for (let i = 0; i < 15; i++) for (let k = 0; k < 8; k++) {
    const r = (.016 + rnd() * .006) * K, lim = (v, g) => max(r - g, min(g - r, v)), x = lim((i - 7) * .0248 + (rnd() - .5) * .009, X - .002), z = lim((k - 3.5) * .0246 + (rnd() - .5) * .008, Z - .002);
    stelle(s, K, [x, hoch(x, z) - .011 + .0065 * j + .005 * rnd(), z], [(rnd() - .47) * .8, rnd() * 2 * PI, (rnd() - .5) * .55, 'YXZ'], q => muenze(q, j || rnd() > .6 ? rnd() > .36 ? 'szDublone' : 'szDukat' : null, ['szAlt', 'szFein', 'szGlanz'][Math.floor(rnd() * 3)], r / K));
  }
  for (const [x, z, n, b] of [[-.166, .045, 7], [-.012, .062, 8, 1], [.022, -.07, 9], [.168, .012, 7, 1], [.045, .02, 6], [-.166, .078, 4]]) // Stapel ragen aus dem Haufen
    for (let i = 0; i < n; i++) stelle(s, K, [x + .0015 * rnd(), hoch(x, z) + .0015 + i * .0023, z + .0015 * rnd()], [.05, i, 0], q => muenze(q, i === n - 1 ? b ? 'szBitcoin' : 'szDublone' : null, i % 2 ? 'szGlanz' : 'szFein'));
  for (let i = 0; i < 2; i++) stelle(s, .75, [.108 + i * .008, .129 + i * .0088, .052 + i * .006], [.04, .1 - i * .2, 0], q => { q.kasten('szPapier', .142, .011, .066); bild(q, 'szScheine', .142, .066, 0, .0057, 0, -PI / 2); q.kasten('szBanderole', .017, .012, .067); });
  stelle(s, .8, [-.095, .131, .06], [.07, -.23, .03], q => { q.kasten('szFein', .1, .022, .053); bild(q, 'szPraegung', .096, .049, 0, .0113, 0, -PI / 2); });
  const liegt = (w, um) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, w)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, um, 0)))); return [e.x, e.y, e.z]; };
  stelle(s, .68, [-.15, .108, -.04], liegt(-1.2, 1.2), krug); stelle(s, .8, [.172, .112, -.05], liegt(1.3, 0), kelch);
  for (const [x, z, w, b] of [[.06, .078, .5], [-.03, .024, .4, 1], [.09, -.008, .45], [-.13, .018, .5], [.005, -.03, .5]]) stelle(s, K, [x, hoch(x, z) + .008, z], [w, -.16, .22, 'YXZ'], q => muenze(q, b ? 'szBitcoin' : 'szDukat', 'szFein', .023));
  perlen(s, [[.07, -.045, .012], [.04, -.032], [-.02, -.01], [-.035, .03], [.012, .04], [.03, .078], [.05, .05], [.072, .012], [.13, .008], [.145, -.006], [.1, -.02], [.06, -.012]]);
  perlen(s, [[-.055, -.045, .012], [-.03, -.05], [-.005, -.066], [-.03, -.082], [-.065, -.083], [-.08, -.086]]);
  kette(s, [[-.045, -.03, .006], [-.055, .012], [-.05, .05, .004], [-.045, .082], [-.02, .086], [0, .04], [.01, .012]]);
  stelle(s, .8, [-.045, hoch(-.045, .08) + .01, .08], [-PI / 2 + .5, 0, 0], q => { ring(q, 'szGlanz', .014, .003, 0, 0, 0); q.dazu('szSmaragd', new THREE.IcosahedronGeometry(.0135), 0, 0, .001); });
}
let fertig = null; // einmal bauen: Beim Aufklappen entsteht der Koffer in jedem Bild neu
export function schatz(s) {
  if (!fertig) { const q = new Sammler(s.raum); haeufe(q); fertig = Object.entries(q.teile).map(([m, teile]) => [m, mergeGeometries(teile)]); }
  for (const [m, g] of fertig) s.dazu(m, g);
}
