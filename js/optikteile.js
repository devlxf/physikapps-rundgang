// Teile aus den Optikkästen OE 1 und OE 2, nachgebaut nach den Fotos der Sammlung: Leuchtbox, optische Scheibe, Kunststoffkörper,
// optische Bank, Reiter, Fassungen, Erde-Mond-Modell, dazu die offenen Kästen selbst.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, seiten, reihe } from './nachbau.js';
import { FORM, umriss } from './optik.js';

const { PI, sin, cos } = Math;
neueMaterialien({
  boxschwarz: { color: '#17181a', roughness: .55 }, boxmatt: { color: '#1f2123', roughness: .8 }, okgelb: { color: '#f0b400', roughness: .45 }, birkenholz: { color: '#dcc29a', roughness: .62 }, birkenkante: { color: '#a9885e', roughness: .75 },
  schaumblau: { color: '#1c78a8', roughness: .95 }, schaumtief: { color: '#0f4d70', roughness: 1 }, otacryl: { color: '#cfe4ee', roughness: .12, transparent: true, opacity: .42 }, acrylmatt: { color: '#eef4f6', roughness: .9, transparent: true, opacity: .34 }, kuevette: { color: '#d8e6ec', roughness: .1, transparent: true, opacity: .26 }, otwasser: { color: '#a9d4e6', roughness: .06, transparent: true, opacity: .34 },
  spiegelglanz: { color: '#dfe6ea', roughness: .04, metalness: 1 }, radierer: { color: '#d8d4c8', roughness: .85 }, mattglas: { color: '#e6e8e6', roughness: .9, transparent: true, opacity: .82 }, schirmweiss: { color: '#f3f3ef', roughness: .85 },
});

// ---------------------------------------------------------------- Leuchtbox: Lichtaustritt bei x = 0, sie leuchtet nach +x; liegt mit der Unterseite auf y
export const BOX = { l: .15, b: .058, h: .06, mitte: .03 };
export function leuchtbox(s, seite = 'linse', y = 0) { // die Lampe sitzt näher an der Lampenseite, dort sind Lüftungsschlitze und Buchsen
  const { l, b, h } = BOX, v = seite === 'linse' ? 1 : -1, m = -l / 2, X = d => m + v * d; // d: Abstand von der Mitte zur Linsenseite
  s.kasten('boxschwarz', l - .012, h - .008, b - .006, m, y + h / 2, 0); for (const e of [-1, 1]) s.kasten('boxschwarz', .012, h, b, m + e * (l / 2 - .006), y + h / 2, 0).kasten('boxmatt', .0025, h - .012, b - .012, m + e * (l / 2 - .003), y + h / 2, 0);
  s.kasten('boxschwarz', l * .5, .006, b - .002, X(-.034), y + h - .001, 0); for (const i of reihe(7)) s.kasten('boxmatt', .0024, .0018, b - .016, X(-.022 + i * .0052 - .012), y + h + .0024, 0); for (const u of seiten) s.zyl('boxschwarz', .0042, .007, X(-.058), y + h + .004, u * .0095, { n: 18 }).zyl('schwarz', .002, .0074, X(-.058), y + h + .0042, u * .0095, { n: 12 });
  s.kasten('boxschwarz', .003, h * .62, .001, X(.02), y + h * .5, b / 2 - .002).zyl('boxschwarz', .0046, .012, X(.002), y + h + .008, 0, { n: 18 }); return [X(.002), y + h + .013, 0]; // hier geht die Leitung hinein
}
export const blende = (s, y = 0) => s.kasten('boxschwarz', .0014, BOX.h - .004, BOX.b - .003, .0009, y + BOX.h / 2, 0);

// ---------------------------------------------------------------- Optische Scheibe, 20 cm
export const SCHEIBE = { r: .1, h: .004 };
export const scheibenbild = () => leinwand(1400, 1400, (g, b) => {
  const m = b / 2, R = m - 6; g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, b, b); g.strokeStyle = '#26282b'; const strahl = (w, r0, r1, d) => { g.lineWidth = d; const a = w * PI / 180; strich(g, m + cos(a) * r0, m + sin(a) * r0, m + cos(a) * r1, m + sin(a) * r1); };
  for (let w = 0; w < 360; w++) strahl(w, w % 5 ? R - 24 : R - 38, R - 4, w % 5 ? 1.6 : 2.4); for (let w = 0; w < 360; w += 10) strahl(w, R - 130, R - 58, w % 30 ? 4 : 9); g.lineWidth = 1.6; g.beginPath(); g.arc(m, m, R - 4, 0, 7); g.stroke();
  strahl(0, -R + 130, R - 130, 3.4); strahl(90, -R + 130, R - 130, 3.4); g.save(); g.translate(m + 285, m + 120); schrift(g, 'Optische Scheibe', 0, 0, 21, '#3a3e42', 500); g.restore();
});

// ---------------------------------------------------------------- Kunststoffkörper aus dem Umriss, 18 mm hoch
export const KOERPERHOEHE = .018;
export function koerperform(K, h = KOERPERHOEHE) { const P = umriss(K, 28), f = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], -p[1]))); return new THREE.ExtrudeGeometry(f, { depth: h, bevelEnabled: false, curveSegments: 1 }).rotateX(-PI / 2); }
export function kanten(K, h = KOERPERHOEHE) { // helle Kanten, damit der klare Körper zu erkennen ist
  const P = umriss(K, 28), v = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; for (const y of [.0004, h]) v.push(p[0], y, p[1], q[0], y, q[1]); }); for (const k of K.kanten) if (!k.c || K.kanten.length > 3) v.push(k.a[0], 0, k.a[1], k.a[0], h, k.a[1]); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
}

// ---------------------------------------------------------------- Optische Bank: zwei Stangen von 60 cm in zwei Füßen mit gelben Klemmen. x: linkes Ende
export const BANK = { l: .6, y: .036, w: .023, r: .005, achse: .125 }; // achse: Höhe der optischen Achse über dem Tisch
export function bank(s, x, z) {
  const { l, y, w, r } = BANK; for (const u of seiten) s.zyl('chrom', r, l, x + l / 2, y, z + u * w, { ...quer, n: 22 });
  for (const e of [0, 1]) { const v = e ? 1 : -1, X = x + (e ? l - .012 : .012); s.kasten('boxschwarz', .05, .03, .088, X, y - .004, z).kasten('boxmatt', .03, .003, .02, X, y + .0125, z); for (const u of seiten) { s.kasten('okgelb', .02, .012, .012, X + v * .012, y + .012, z + u * .03, 0, u * v * .3).kasten('boxschwarz', .108, .022, .024, X + v * .055, .013, z + u * .066, 0, -u * v * .72).zyl('boxschwarz', .0145, .024, X + v * .094, .012, z + u * .101, { n: 26 }).zyl('gummischwarz', .008, .0246, X + v * .094, .0122, z + u * .101, { n: 20 }); } s.zyl('chrom', .0025, .022, X + v * .034, y - .008, z, { ...quer, n: 12 }).zyl('okgelb', .0115, .011, X + v * .046, y - .008, z, { ...quer, n: 14 }); }
}
export const reiter = (s, y = 0) => s.kasten('boxschwarz', .022, .03, .07, 0, y + BANK.y + .002, 0).kasten('boxschwarz', .019, .012, .03, 0, y + BANK.y + .022, 0).zyl('chrom', .0022, .02, -.0, y + BANK.y + .002, .045, { ...tief, n: 12 }).zyl('chrom', .0055, .007, 0, y + BANK.y + .002, .057, { ...tief, n: 20 }); // Mitte bei x = 0
export const boden = (s, x, z) => s.zyl('chrom', .005, .05, x, BANK.y + .03, z, { n: 20 }).kasten('boxschwarz', .11, .004, .062, x, BANK.achse - BOX.mitte - .002, z); // Boden mit Stiel, trägt die Leuchtbox
const stiel = (s, h) => s.zyl('chrom', .005, h - BANK.y - .02, 0, (h + BANK.y + .02) / 2, 0, { n: 20 });
export function fassung(s, { linse = 0, loch = .02, matt = false } = {}) { // schwarze Platte mit runder Öffnung; linse: Brennweite in mm
  const a = BANK.achse, B = .092, H = .08, f = new THREE.Shape([[-B / 2, -H / 2], [B / 2, -H / 2], [B / 2, H / 2], [-B / 2, H / 2]].map(p => new THREE.Vector2(...p))), q = new THREE.Path(); q.absarc(0, 0, loch, 0, 2 * PI, true); f.holes.push(q); stiel(s, a - H / 2); s.dazu('boxschwarz', new THREE.ExtrudeGeometry(f, { depth: .005, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -.0025).rotateY(PI / 2), 0, a, 0); for (const u of seiten) s.kasten('boxschwarz', .009, .05, .006, 0, a, u * (B / 2 + .002));
  if (linse) s.dazu('otacryl', new THREE.SphereGeometry(loch, 40, 16).scale(linse > 0 ? .28 : .12, 1, 1), 0, a, 0); if (matt) s.zyl('mattglas', loch * .99, .0014, 0, a, 0, { ...quer, n: 40 });
}
export function schirm(s, m = 'schirmweiss', B = .1) { stiel(s, BANK.achse - B / 2); s.kasten(m, .0024, B, B, 0, BANK.achse, 0).kasten('boxschwarz', .008, .008, .03, 0, BANK.achse - B / 2, 0); }

// ---------------------------------------------------------------- Erde und Mond
const LAND = [ // grobe Umrisse [Länge, Breite]
  [[-10, 36], [-9, 43], [-2, 44], [-1, 47], [-4, 48], [2, 51], [8, 54], [8, 57], [11, 56], [14, 54], [21, 55], [24, 59], [30, 60], [22, 60], [22, 64], [25, 66], [18, 62], [16, 57], [11, 59], [6, 58], [5, 62], [14, 68], [25, 71], [40, 67], [45, 68], [60, 69], [68, 72], [80, 73], [100, 77], [113, 74], [130, 71], [150, 71], [170, 69], [180, 68], [180, 65], [170, 60], [163, 57], [157, 51], [155, 58], [142, 59], [135, 54], [140, 50], [132, 43], [129, 40], [129, 35], [126, 35], [125, 39], [118, 39], [122, 37], [120, 34], [122, 30], [116, 23], [108, 21], [109, 13], [105, 9], [100, 13], [104, 2], [98, 8], [97, 16], [90, 22], [80, 15], [77, 8], [73, 17], [70, 21], [66, 25], [57, 26], [51, 29], [48, 30], [51, 25], [56, 25], [59, 22], [54, 17], [44, 12], [39, 21], [34, 29], [36, 36], [27, 37], [26, 41], [23, 37], [19, 42], [13, 45], [18, 40], [16, 38], [12, 43], [8, 44], [3, 42], [0, 39], [-5, 36]],
  [[-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [35, 27], [43, 11], [51, 12], [47, 4], [40, -4], [40, -15], [35, -20], [35, -25], [31, -30], [26, -34], [18, -34], [12, -17], [13, -6], [9, 0], [9, 4], [-7, 4], [-13, 9], [-17, 15], [-16, 22], [-10, 30]],
  [[-168, 66], [-156, 71], [-130, 70], [-115, 68], [-95, 69], [-83, 69], [-80, 73], [-62, 67], [-78, 62], [-78, 55], [-82, 55], [-93, 58], [-92, 63], [-86, 66], [-70, 60], [-60, 54], [-66, 50], [-65, 45], [-70, 42], [-75, 38], [-81, 31], [-80, 25], [-83, 30], [-90, 29], [-97, 27], [-97, 21], [-91, 18], [-87, 21], [-88, 16], [-83, 14], [-83, 10], [-78, 9], [-84, 9], [-92, 14], [-105, 20], [-112, 29], [-110, 23], [-117, 33], [-124, 42], [-124, 48], [-134, 58], [-150, 60], [-160, 55], [-164, 60]],
  [[-78, 9], [-72, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-54, -34], [-58, -38], [-65, -42], [-66, -48], [-69, -53], [-74, -52], [-74, -40], [-71, -30], [-70, -18], [-81, -5], [-78, 2]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [140, -17], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [132, -32], [124, -33], [115, -34]], [[-45, 60], [-52, 65], [-56, 75], [-70, 78], [-35, 83], [-20, 78], [-22, 70], [-38, 65]], [[44, -25], [47, -25], [50, -15], [44, -17]], [[-5, 50], [1, 51], [0, 54], [-3, 58], [-6, 57], [-3, 53]], [[95, 5], [105, -5], [103, -1]], [[109, 1], [117, 6], [118, 1], [114, -4], [110, -3]], [[131, -1], [141, -3], [150, -10], [140, -8]], [[131, 32], [137, 34], [141, 37], [141, 42], [138, 37], [131, 34]], [[167, -46], [174, -41], [178, -38], [173, -44]],
  [[-180, -78], [-150, -76], [-100, -73], [-62, -65], [-60, -74], [-20, -72], [30, -69], [80, -67], [130, -66], [170, -71], [180, -78], [180, -90], [-180, -90]],
];
export const erdbild = () => leinwand(2048, 1024, (g, b, h) => {
  const P = ([l, r]) => [(l + 180) / 360 * b, (90 - r) / 180 * h]; g.fillStyle = '#3f9fce'; g.fillRect(0, 0, b, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let l = -180; l < 180; l += 30) strich(g, ...P([l, 90]), ...P([l, -90])); for (let r = -60; r <= 60; r += 30) strich(g, 0, P([0, r])[1], b, P([0, r])[1]); g.strokeStyle = '#d8503a'; g.lineWidth = 3; strich(g, 0, h / 2, b, h / 2); g.setLineDash([14, 10]); for (const r of [23.4, -23.4, 66.6, -66.6]) strich(g, 0, P([0, r])[1], b, P([0, r])[1]); g.setLineDash([]);
  LAND.forEach((l, i) => { g.fillStyle = ['#d99a4a', '#e2c04c', '#c9573f', '#7fae4e', '#b9728f', '#eef2f2', '#e2c04c', '#d99a4a', '#d99a4a', '#d99a4a', '#d99a4a', '#d99a4a', '#b9728f', '#f2f5f5'][i]; g.beginPath(); l.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](...P(p))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,40,30,.6)'; g.lineWidth = 2; g.stroke(); });
  const [x, y] = P([7.6, 51.9]); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#c01818'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); // Stecknadel: hier wohnen wir
});
export const mondgrund = () => leinwand(512, 256, (g, b, h) => { g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, b, h); let s = 7; const z = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,146,138,${.1 + z() * .16})`; g.beginPath(); g.ellipse(z() * b, 40 + z() * 176, 6 + z() * 26, 5 + z() * 16, z() * 3, 0, 7); g.fill(); } });
// Kugel im Licht der Leuchtbox: eine Hälfte hell, eine dunkel, und der Schatten der anderen Kugel. Uniforms: licht (Ort der Lampe), partner (Ort, w = Radius), raum (Helligkeit im Zimmer), an
export const kugelschatten = tex => new THREE.ShaderMaterial({ uniforms: { bild: { value: tex }, licht: { value: new THREE.Vector3() }, partner: { value: new THREE.Vector4() }, raum: { value: 1 }, an: { value: 1 }, gross: { value: .009 } },
  vertexShader: 'varying vec2 u; varying vec3 n, w; void main() { u = uv; n = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: 'uniform sampler2D bild; uniform vec3 licht; uniform vec4 partner; uniform float raum, an, gross; varying vec2 u; varying vec3 n, w; void main() { vec3 L = licht - w, l = normalize(L); float d = dot(normalize(n), l), s = 1.; vec3 P = partner.xyz - w; float t = dot(P, l); if (t > 0. && partner.w > 0.) { float q = length(P - l * t), g = gross * t / length(L); s = smoothstep(partner.w - g, partner.w + g, q); } float hell = raum * (.42 + .16 * n.y) + an * s * smoothstep(-.02, .12, d) * (.35 + .75 * max(d, 0.)); gl_FragColor = vec4(texture2D(bild, u).rgb * hell * mix(vec3(1.), vec3(1., .93, .8), an * .6), 1.); #include <colorspace_fragment>\n }'.replace(' #include', '\n#include') });

// ---------------------------------------------------------------- Die Kästen: Birkensperrholz mit blauem Schaumstoff, vorn ein Griffloch
export const KASTEN = { b: .41, h: .086, t: .52 }; // acht Stück je Sorte; vier übereinander füllen ein Fach
function kasten(s, x, z, mulden, beschriftung) {
  const { b, h, t } = KASTEN, d = .012, y = h - .008; for (const u of seiten) s.kasten('birkenholz', d, h, t, x + u * (b - d) / 2, h / 2, z).kasten('birkenkante', d + .0004, .0012, t + .0004, x + u * (b - d) / 2, h * .5, z);
  { const f = new THREE.Shape([[-b / 2 + d, 0], [b / 2 - d, 0], [b / 2 - d, h], [-b / 2 + d, h]].map(p => new THREE.Vector2(...p))), q = new THREE.Path(); q.moveTo(-.036, .035); q.lineTo(.036, .035); q.absarc(.036, .047, .012, -PI / 2, PI / 2, false); q.lineTo(-.036, .059); q.absarc(-.036, .047, .012, PI / 2, PI * 1.5, false); f.holes.push(q); for (const u of seiten) s.dazu('birkenholz', new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false }), x, 0, z + u * (t - d) / 2 - d / 2); }
  s.kasten('birkenholz', b - .02, .006, t - .02, x, .004, z).kasten('schaumtief', b - 2 * d - .002, .012, t - 2 * d - .002, x, .03, z);
  const f = new THREE.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => new THREE.Vector2(u * (b / 2 - d - .001), v * (t / 2 - d - .001)))); for (const m of mulden) f.holes.push(new THREE.Path(m.map(p => new THREE.Vector2(p[0], -p[1])))); s.dazu('schaumblau', new THREE.ExtrudeGeometry(f, { depth: .05, bevelEnabled: false }).rotateX(-PI / 2), x, y - .05, z);
  if (beschriftung) { s.dazu(beschriftung, new THREE.PlaneGeometry(.11, .026), x + b / 2 - .075, h * .5, z + t / 2 + .0008); const seite = (m, B, H, Z) => s.dazu(m, new THREE.PlaneGeometry(B, H).rotateY(PI / 2), x + b / 2 + .0008, h * .52, z + Z); seite(beschriftung.replace('okschild', 'okmarke'), .092, .034, t / 2 - .085); seite('okphywe', .088, .024, -t / 2 + .075); } // lange Seite: So stehen die Kästen im Schrank
}
const recht = (x, z, b, t, w = 0) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => { const a = u * b / 2, c = v * t / 2; return [x + a * cos(w) + c * sin(w), z - a * sin(w) + c * cos(w)]; }), kreis = (x, z, r, n = 40) => Array.from({ length: n }, (_, i) => { const w = -i / n * 2 * PI; return [x + r * cos(w), z + r * sin(w)]; });
const schild = t => leinwand(440, 104, (g, b, h) => { g.fillStyle = '#dcc29a'; g.fillRect(0, 0, b, h); schrift(g, t, b / 2, h / 2, 46, '#1f1a14', 800); });
neueMaterialien({ okphywe: { map: () => leinwand(440, 120, (g, b, h) => { g.clearRect(0, 0, b, h); g.save(); g.translate(b / 2, h / 2); g.transform(1, 0, -.12, 1, 0, 0); schrift(g, 'PHYWE', 0, 0, 108, '#17130e', 900); g.restore(); }), transparent: true, depthWrite: false, roughness: .6 } });
for (const i of [1, 2]) neueMaterialien({ ['okmarke' + i]: { map: () => leinwand(460, 170, (g, b, h) => { g.fillStyle = '#1d62b5'; g.fillRect(0, 0, b, h); schrift(g, 'OE ' + i, 150, h / 2 + 4, 96, '#ffffff', 800); g.fillStyle = '#f7f6f0'; g.fillRect(300, 26, 136, h - 52); schrift(g, 'Optik', 368, 66, 40, '#23262a', 700); schrift(g, i === 1 ? 'Licht' : 'Linsen', 368, 112, 34, '#4b5056', 500); }), roughness: .5 }, ['okschild' + i]: { map: () => schild('Optikkasten OE' + i), roughness: .62 } });
neueMaterialien({ okscheibe: { map: scheibenbild, roughness: .75 }, okskale: { map: () => leinwand(1400, 60, (g, b, h) => { g.fillStyle = '#16171a'; g.fillRect(0, 0, b, h); g.strokeStyle = '#e8ecee'; for (let i = 0; i <= 500; i += 1) { g.lineWidth = i % 10 ? 1 : 1.8; const x = 10 + i * 2.76; if (i % 10 && i % 2) continue; strich(g, x, 0, x, i % 50 ? i % 10 ? 9 : 17 : 24); if (!(i % 50)) schrift(g, i / 10, x, 40, 20, '#e8ecee', 600); } }), roughness: .4, metalness: .2 }, ...Object.fromEntries([['rot', '#8a2a2c'], ['gruen', '#3d6a52'], ['blau', '#4a5b9c'], ['gelb', '#d9cb3a'], ['magenta', '#a4557e'], ['cyan', '#7b93a8']].map(([n, c]) => ['okfilter' + n, { color: c, roughness: .16, transparent: true, opacity: .9 }])) });
// Kasten 1: Leuchtbox, optische Scheibe, Modellkörper, Spiegel, Blenden, Farbfilter. leer: diese Teile stehen gerade auf dem Tisch
export function kasten1(s, x = 0, z = 0, leer = []) {
  const Y = KASTEN.h - .008, da = n => !leer.includes(n), M = [recht(-.105, -.185, .15, .1), kreis(-.085, -.02, .098, 64), ...[-.213, -.168, -.123].map(q => recht(.022, q, .05, .034)), kreis(.13, -.218, .026, 24), ...[-.178, -.142, -.106].map(q => recht(.13, q, .06, .024)), recht(.128, -.066, .064, .034), kreis(.13, .0, .034, 36), recht(.036, -.01, .024, .07), recht(.074, -.01, .022, .07), [[-.18, .155], [-.18, .205], [-.12, .238], [-.05, .215], [-.05, .15], [-.1, .165]], [[-.175, .09], [-.13, .15], [-.05, .14], [-.03, .085], [-.09, .1]], ...[0, 1, 2].flatMap(i => [recht(.045 + i * .058, .12, .05, .05), recht(.045 + i * .058, .18, .05, .05)])];
  kasten(s, x, z, M, 'okschild1'); s.rohr('spsweiss', [[-.16, .055, -.2], [-.08, .062, -.215], [-.05, .06, -.18], [-.1, .058, -.155], [-.16, .06, -.18], [-.12, .066, -.21], [-.06, .064, -.2]].map(p => [x + p[0], p[1], z + p[2]]), .0024, 40, 7);
  if (da('scheibe')) s.zyl('spsweiss', .095, .004, x - .085, Y - .012, z - .02, { n: 72 }).dazu('okscheibe', new THREE.CircleGeometry(.095, 72).rotateX(-PI / 2), x - .085, Y - .0096, z - .02); if (da('box')) leuchtbox(verschoben(s, x - .03, z - .185), 'linse', .028);
  const k = (n, u, v, w = 0) => { if (da(n)) s.dazu('otacryl', koerperform(FORM[n], .016).rotateY(w), x + u, Y - .02, z + v); }; k('halbkreis', .13, -.213, PI / 2); k('konvex', .13, -.178, PI / 2); k('konvex50', .13, -.142, PI / 2); k('konkav', .13, -.106, PI / 2); k('prisma', .112, -.066, 0); k('trapez', .128, -.066, PI / 2); s.zyl('kuevette', .031, .016, x + .13, Y - .012, z, { n: 40 }).kasten('acrylmatt', .06, .016, .0016, x + .13, Y - .012, z);
  if (da('spiegel')) s.kasten('schwarz', .018, .02, .06, x + .074, Y - .012, z - .01).kasten('spiegelglanz', .012, .001, .05, x + .074, Y - .0014, z - .01); s.dazu('spiegelglanz', new THREE.CylinderGeometry(.146, .146, .016, 20, 1, true, -.17, .34).translate(0, 0, -.146).rotateY(PI / 2), x + .036, Y - .014, z - .01);
  for (const [u, v, w] of [[-.13, .19, .5], [-.1, .2, -.2], [-.11, .12, .9], [-.07, .118, .2]]) s.kasten('boxschwarz', .05, .038, .0016, x + u, Y - .022, z + v, .2, w); s.kasten('papier', .04, .0006, .05, x - .018, Y + .001, z + .19, 0, .3).kasten('papier', .04, .0006, .05, x - .014, Y + .0018, z + .186, 0, .12);
  ['gelb', 'cyan', 'magenta', 'gruen', 'blau', 'rot'].forEach((n, i) => { if (da(n)) s.kasten('okfilter' + n, .048, .0016, .048, x + .045 + i % 3 * .058, Y - .008, z + (i > 2 ? .18 : .12)); });
}
// Hängt die Teile der Leuchtbox an eine andere Stelle: gleiche Befehle, verschobener Ort
const verschoben = (s, X, Z) => ({ kasten(m, a, b, c, x, y, z, ...r) { s.kasten(m, a, b, c, x + X, y, z + Z, ...r); return this; }, zyl(m, r, h, x, y, z, o) { s.zyl(m, r, h, x + X, y, z + Z, o); return this; } });
// Kasten 2: Linsen in Fassungen, Maßstab, Stativfuß, Reiter
export function kasten2(s, x = 0, z = 0, leer = []) {
  const Y = KASTEN.h - .008, da = n => !leer.includes(n), M = [recht(-.105, -.19, .14, .09), recht(-.005, -.015, .5, .03, 1.06), recht(-.055, .13, .16, .034, 1.06), recht(-.03, .165, .034, .08, 1.06), [[-.17, -.1], [-.165, .03], [-.11, .06], [-.03, -.07], [-.06, -.12]], recht(.075, -.2, .07, .024), recht(.12, -.145, .05, .05), recht(.105, .02, .14, .085), recht(.105, .13, .14, .09)];
  kasten(s, x, z, M, 'okschild2'); s.rohr('spsweiss', [[-.16, .055, -.21], [-.08, .062, -.22], [-.05, .06, -.18], [-.1, .058, -.16], [-.16, .06, -.18], [-.12, .066, -.215], [-.06, .064, -.2]].map(p => [x + p[0], p[1], z + p[2]]), .0024, 40, 7); s.kasten('boxschwarz', .5, .014, .02, x - .005, Y - .03, z - .015, 0, 1.06);
  for (const [n, v] of [['linse1', .02], ['linse2', .13]]) if (da(n)) { const f = new THREE.Shape([[-.05, -.038], [.05, -.038], [.05, .038], [-.05, .038]].map(p => new THREE.Vector2(...p))), q = new THREE.Path(); q.absarc(0, 0, .02, 0, 2 * PI, true); f.holes.push(q); s.dazu('boxschwarz', new THREE.ExtrudeGeometry(f, { depth: .005, bevelEnabled: false, curveSegments: 30 }).rotateX(-PI / 2), x + .105, Y - .004, z + v).dazu('otacryl', new THREE.SphereGeometry(.02, 30, 12).scale(1, .26, 1), x + .105, Y, z + v); }
  for (const [u, v, w] of [[-.12, -.05, .4], [-.1, -.01, -.5], [-.13, .01, 1]]) s.kasten('boxschwarz', .04, .03, .032, x + u, Y - .03, z + v, .2, w); s.zyl('boxschwarz', .016, .03, x - .075, Y - .03, z - .07, { n: 24 });
}
for (const [n, f] of [['optikkasten1', kasten1], ['optikkasten2', kasten2]]) MODELLE[n] = { baue: s => f(s), schatten: [.4] };
