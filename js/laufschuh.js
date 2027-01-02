// Heller Laufschuh der Lehrkraft nach einem Produktfoto: Strickstoff mit cremefarbenen Kappen, Schnellschnürung und eine Sohle
// aus hohlen Kammern. Ohne Firmenzeichen. Ursprung unter dem Knöchel, vorn ist +z, der Boden liegt .035 tiefer.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
const { sin, cos, PI, abs, sign, sqrt, max, min, round } = Math, G = -.035, FERSE = -.106, SPITZE = .164, LANG = SPITZE - FERSE;
const weich = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Halbe Breite und Höhe des Oberschuhs an der Stelle z
const breite = z => z < -.066 ? .037 * sqrt(max(0, 1 - ((-.066 - z) / .04) ** 2)) : z < .09 ? .037 - .002 * weich(-.06, -.01, z) + .0145 * weich(-.005, .085, z) : .0495 * max(0, 1 - ((z - .09) / .074) ** 2.3) ** .62;
const hoehe = z => z < .012 ? .086 - .018 * sin(PI * weich(-.1, .012, z)) : z < .1 ? .086 - .05 * ((z - .012) / .088) ** .82 : .036 * max(0, 1 - ((z - .1) / .064) ** 2.6) ** .5;
const hub = z => z > .085 ? 1.9 * (z - .085) ** 2 : z < -.08 ? 5 * (-.08 - z) ** 2 : 0; // Die Sohle rollt vorn und hinten hoch
// Punkt auf dem Oberschuh: t von der Ferse zur Spitze, u von rechts unten über den Rist nach links unten
function punkt(t, u, auf = 0) {
  const z = FERSE + LANG * (.5 - .5 * cos(PI * t)), a = PI * u, k = .5 + .42 * weich(-.07, .03, z), b = breite(z) + auf, h = hoehe(z) + auf, c = cos(a), s = sin(a), u0 = -.006 + hub(z);
  return [-b * sign(c) * abs(c) ** k, u0 + (max(h, .0005) - min(0, u0)) * s ** (.72 + .2 * weich(-.02, .06, z)), z];
}
// Aufgemalt: Gestrick, Kappen, Nähte und die grauen Streifen. Längs liegt die Ferse links, oben und unten sind die Seiten am Boden
const obermaterial = () => leinwand(1024, 768, (g, b, h) => {
  g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, b, h); for (let y = 0; y < h; y += 6) for (let x = (y / 6 % 2) * 3; x < b; x += 6) { g.fillStyle = (x * 7 + y * 13) % 5 < 2 ? 'rgba(150,146,134,.34)' : 'rgba(168,164,152,.24)'; g.fillRect(x, y, 3, 3); }
  const X = z => b / PI * Math.acos(max(-1, min(1, 1 - 2 * (z - FERSE) / LANG))), feld = (farbe, rand, P) => { g.beginPath(); P.forEach(([z, u], i) => g[i ? 'lineTo' : 'moveTo'](X(z), u * h)); g.closePath(); g.lineJoin = 'round'; g.fillStyle = farbe; g.fill(); g.strokeStyle = rand; g.lineWidth = 3; g.stroke(); };
  feld('#fbfaf6', '#d6d2c5', [[.0, .36], [.06, .385], [.105, .33], [.135, .36], [.135, .64], [.105, .67], [.06, .615], [.0, .64]]); // Zunge und Vorfuß
  for (const q of [0, 1]) { const U = u => q ? 1 - u : u;
    feld('#e3dfd0', '#cbc6b5', [[.098, U(0)], [.108, U(.1)], [.126, U(.2)], [.142, U(.34)], [.146, U(.5)], [SPITZE, U(.5)], [SPITZE, U(0)]]);                    // Kappe vorn
    feld('#ece9dd', '#cfcabb', [[.02, U(0)], [.03, U(.15)], [.046, U(.27)], [.066, U(.3)], [.07, U(.25)], [.056, U(.19)], [.05, U(.1)], [.056, U(0)]]);               // Bügel am Ballen
    feld('#ece9dd', '#cfcabb', [[-.02, U(.34)], [.0, U(.35)], [.075, U(.38)], [.078, U(.33)], [.03, U(.27)], [-.004, U(.24)], [-.03, U(.08)], [-.034, U(0)], [-.05, U(0)], [-.045, U(.12)]]); // Schnürleiste
    feld('#dedacb', '#c6c1b0', [[FERSE, U(0)], [-.062, U(0)], [-.074, U(.16)], [-.088, U(.3)], [FERSE, U(.36)]]);                                                     // Fersenkappe
    g.lineCap = 'round'; g.strokeStyle = '#8d8f90'; g.lineWidth = 11; for (const P of [[[-.088, U(.3)], [-.068, U(.2)]], [[.098, U(.13)], [.112, U(.2)]]]) { g.beginPath(); g.moveTo(X(P[0][0]), P[0][1] * h); g.lineTo(X(P[1][0]), P[1][1] * h); g.stroke(); }
  }
});
neueMaterialien({ lsOben: { map: obermaterial, roughness: .9 }, lsSohle: { color: '#f4f2ec', roughness: .7 }, lsTief: { color: '#8f8c83', roughness: .95 }, lsCreme: { color: '#e6e2d4', roughness: .9 }, lsSenkel: { color: '#f2efe6', roughness: .95 }, lsOese: { color: '#a59a84', roughness: .35, metalness: .7 }, lsSocke: { color: '#25272d', roughness: .95 } });

const flaeche = (n, m, f, innen) => { const p = [], uv = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { p.push(...f(i / n, j / m)); uv.push(i / n, 1 - j / m); if (i < n && j < m) { const a = i + j * (n + 1), c = a + n + 1; if (innen) ix.push(a, c, a + 1, c, c + 1, a + 1); else ix.push(a, a + 1, c, c, a + 1, c + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const ring = (b, h, r) => { const s = new THREE.Shape(), x = b / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
let teile; // Die Teile sind bei jedem Schuh dieselben
function formen() {
  if (teile) return teile; const T = teile = [], dazu = (m, g, ...w) => T.push([m, g, ...w]);
  dazu('lsOben', flaeche(44, 22, (t, u) => punkt(t, u)));
  // Platte über den Kammern: Rand, oben und unten
  const rand = (t, seite, z = FERSE - .003 + (LANG + .007) * (.5 - .5 * cos(PI * t))) => [seite * (breite(min(SPITZE - .0004, max(FERSE + .0004, z))) * min(1, 9 * sin(PI * t)) + .0045 * min(1, 9 * sin(PI * t))), z], platte = (o, u) => { for (const v of [1, -1]) dazu('lsSohle', flaeche(36, 3, (t, q) => { const [x, z] = rand(t, v), w = PI * (q - .5); return [x + v * .003 * (cos(w) - 1), (o + u) / 2 - (o - u) / 2 * sin(w) + hub(z), z]; }, v < 0)); dazu('lsSohle', flaeche(36, 1, (t, q) => { const [x, z] = rand(t, 1); return [(x - .002) * (1 - 2 * q), u + hub(z), z]; })); dazu('lsSohle', flaeche(36, 1, (t, q) => { const [x, z] = rand(t, 1); return [(x - .002) * (1 - 2 * q), o + hub(z), z]; }, true)); };
  platte(.003, -.011); dazu('lsTief', flaeche(40, 1, (t, q) => { const [x, z] = rand(.04 + .92 * t, 1); return [x * .72 * (1 - 2 * q), G + .006 + hub(z), z]; })); for (const v of [1, -1]) dazu('lsTief', flaeche(40, 1, (t, q) => { const [x, z] = rand(.04 + .92 * t, 1); return [v * x * .72, G + .006 + hub(z) + q * .02, z]; }, v > 0));
  // Hohle Kammern rundum: gerade gebaut, dann um den Umriss der Sohle gebogen. s läuft von der Mitte der Ferse zur Mitte der Spitze
  const U = Array.from({ length: 161 }, (_, i) => rand(i / 160, 1)), S = [0]; for (let i = 1; i < U.length; i++) S.push(S[i - 1] + Math.hypot(U[i][0] - U[i - 1][0], U[i][1] - U[i - 1][1])); const ganz = S.at(-1);
  const umriss = s => { let i = 1; while (i < 160 && S[i] < s) i++; const a = U[i - 1], b = U[i], k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), q = max(0, i - 5), w = min(160, i + 4), dx = U[w][0] - U[q][0], dz = U[w][1] - U[q][1], l = Math.hypot(dx, dz); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, dz / l, -dx / l]; };
  const N = 9, teilung = (ganz - .004) / N; for (let n = 0; n < N; n++) { const h = .0262 - .0042 * weich(.3, 1, n / N), l = teilung - .0022, mitte = .002 + teilung * (n + .5), f = ring(l, h, .0075); if (n < N - 1) { const o = ring(l - .0135, h - .0125, .0058); f.holes.push(new THREE.Path(o.getPoints(3).reverse())); } const roh = new THREE.ExtrudeGeometry(f, { depth: .017, bevelEnabled: true, bevelThickness: .0018, bevelSize: .0014, bevelSegments: 1, curveSegments: 3, steps: 1 });
    for (const v of [1, -1]) { const g = roh.clone(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const [x, z, nx, nz] = umriss(max(0, min(ganz, mitte + P.getX(i)))), d = P.getZ(i) - .0155; P.setXYZ(i, v * max(0, x + nx * d), G + h / 2 + .0016 + P.getY(i) + hub(z) * .9, z + nz * d); } if (v > 0) for (const A of [P, g.attributes.uv]) for (let i = 0; i < P.count; i += 3) { const k = A.itemSize, a = A.array; for (let q = 0; q < k; q++) { const e = a[(i + 1) * k + q]; a[(i + 1) * k + q] = a[(i + 2) * k + q]; a[(i + 2) * k + q] = e; } } g.computeVertexNormals(); dazu('lsSohle', g); } }
  // Einstieg: gepolsterter Rand und Socke
  const kragen = Array.from({ length: 25 }, (_, i) => { const a = 2 * PI * i / 24; return [.0325 * sin(a), .078 + .007 * cos(a) + .004 * cos(2 * a), -.036 + .052 * cos(a)]; }); dazu('lsCreme', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kragen.slice(0, 24).map(q => new THREE.Vector3(...q)), true), 32, .0075, 8, true)); dazu('lsSocke', new THREE.CylinderGeometry(.03, .032, .036, 20).scale(1, 1, 1.25), 0, .083, -.022);
  // Zunge, elastische Schnürung und Ösen
  dazu('lsSohle', new THREE.SphereGeometry(1, 16, 10).scale(.0235, .0075, .03), 0, .087, .022, .62); dazu('lsCreme', new THREE.BoxGeometry(.006, .045, .004), 0, .068, FERSE - .0005, .1);
  const t = z => Math.acos(1 - 2 * (z - FERSE) / LANG) / PI; for (let i = 0; i < 6; i++) { const z = .016 + i * .0118, w = .135 - .006 * i, A = [0, .25, .5, .75, 1].map(q => { const P = punkt(t(z + (q - .5) * .007 * (i % 2 ? 1 : -1)), .5 - w + 2 * w * q, .0026); return new THREE.Vector3(...P); }); dazu('lsSenkel', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A), 10, .003, 6)); for (const q of [.5 - w, .5 + w]) { const P = punkt(t(z), q, .0015); dazu(i ? 'lsTief' : 'lsOese', new THREE.SphereGeometry(i ? .0027 : .0044, 7, 5), ...P); } }
  return T;
}
export function laufschuh(s) { for (const [m, g, ...w] of formen()) s.dazu(m, g, ...w); }
