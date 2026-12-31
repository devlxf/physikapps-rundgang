// Garderobenhaken an der Schrankseite in A315 mit einer Daunenjacke von TRYFLY: grau-schwarzer Rumpf, orange Ärmel und Kapuze,
// die abgerutschte Kapuze hängt nach vorn. Ursprung ist der mittlere Haken, +z zeigt von der Wand weg.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { quer, flaeche } from './nachbau.js';

const { PI, sin, cos, max, min, abs, sqrt, exp, floor, pow } = Math;
neueMaterialien({
  djOrange: { color: '#d94c2a', roughness: .5 }, djDunkelorange: { color: '#c9431f', roughness: .5 }, djRumpf: { color: '#3a3d42', roughness: .52 }, djSchwarz: { color: '#17181b', roughness: .6 },
  djSchrift: flaeche(512, 128, null, g => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff6a2b'; g.font = 'italic 900 104px Arial'; g.fillText('TRYFLY', 256, 68); }, { transparent: true, depthWrite: false }),
  djFutter: { color: '#1d2133', roughness: .7 }, djSaum: { color: '#23263a', roughness: .6 },
  djZahn: { color: '#3a3f52', roughness: .35, metalness: .4 }, djHaken: { color: '#a9adb0', roughness: .32, metalness: .75 },
});
// Fläche über u, v von 0 bis 1; u läuft nach unten, v einmal herum. innen dreht die Vorderseite um
function netz(punkt, n, m, innen = false) {
  const p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { p.push(...punkt(i / n, j / m)); uv.push(j / m, i / n); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; innen ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const verlauf = l => t => { let i = 1; while (i < l.length - 1 && l[i][0] < t) i++; const [a, p] = l[i - 1], [b, q] = l[i], k = min(1, max(0, (t - a) / (b - a))); return p + (q - p) * k * k * (3 - 2 * k); };
const steppung = q => pow(abs(sin(PI * q)), .55);                       // Füllung zwischen zwei Nähten
const schlinge = (P, r, n = 60, m = 8, zu = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), zu), n, r, m, zu);

// Ärmel entlang einer Kurve. weite: Radius über die Länge, naht: Abstand der Steppnähte (0: glatter Stoff)
function aermel(s, stoff, P, { weite, naht = .03, k = 0, knick = .55, buendchen = stoff }) {
  const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), L = c.getLength(), N = 150, F = c.computeFrenetFrames(N), M = 34, O = [...Array(N + 1)].map((_, i) => c.getPointAt(i / N));
  const ring = (t, v, dazu = 0) => {
    const i = min(N, Math.round(t * N)), w = 2 * PI * v, q = naht ? t * L / naht : 0, b = naht ? steppung(q) : 0, e = exp(-(((t - knick) / .11) ** 2)), u = max(0, (t - .8) / .2);
    let r = weite(t) + dazu; const unten = max(0, (t - .45) / .55); r += naht ? (.0021 + .0016 * unten) * b + .0012 * (1.2 - b) * sin(w * 13 + floor(q) * 2.4 + k) + .0016 * unten * sin(w * 4 + floor(q) * 1.7 + k) : 0; // die Naht rafft den Stoff
    r += (naht ? .0018 : .0032) * sin(t * 26 + 2.2 * sin(w + k) + k) + .0021 * sin(3 * w + t * 8 + k) + e * .0026 * sin(t * L * 190 + 2.4 * cos(w - k)) + u * .0021 * sin(t * L * 300 + 2.1 * sin(w * 2 + k)) - .0035 * exp(-(((w - 2.2 - k) % (2 * PI)) ** 2) * 3);
    const x = 1.1 + .1 * sin(t * 5 + k), y = .84 - .06 * sin(t * 5 + k), n = F.normals[i], o = F.binormals[i], p = O[i]; return [p.x + r * (x * cos(w) * n.x + y * sin(w) * o.x), p.y + r * (x * cos(w) * n.y + y * sin(w) * o.y), max(.004, p.z + r * (x * cos(w) * n.z + y * sin(w) * o.z))];
  };
  // Drehsinn der Fläche so wählen, dass die Vorderseite außen liegt
  const aussen = netz(ring, N, M), pr = new THREE.Vector3().fromBufferAttribute(aussen.attributes.normal, 60 * (M + 1)), rr = new THREE.Vector3().fromBufferAttribute(aussen.attributes.position, 60 * (M + 1)).sub(O[60]), dreh = pr.dot(rr) < 0;
  s.dazu(stoff, dreh ? netz(ring, N, M, true) : aussen, 0, 0, 0);
  // Inneres Bündchen, glatt und enger, mit dunkler Öffnung
  const T = F.tangents[N], n = F.normals[N], o = F.binormals[N], p = O[N], r1 = weite(1), bund = (l, r) => (t, v) => { const w = 2 * PI * v, h = -.012 + (l + .012) * t, q = r(t) * (1 + .05 * sin(w * 2 + k) + .03 * sin(w * 5 + t * 4)); return [0, 1, 2].map(i => p.getComponent(i) + T.getComponent(i) * h + q * (1.1 * cos(w) * n.getComponent(i) + .82 * sin(w) * o.getComponent(i))); };
  if (buendchen) { s.dazu(buendchen, netz(bund(.052, t => r1 * (.8 + .12 * t)), 14, 28, dreh), 0, 0, 0); s.dazu('djFutter', netz(bund(.0518, t => r1 * (.75 + .12 * t)), 10, 28, !dreh), 0, 0, 0); }
  else s.dazu('djFutter', netz((t, v) => { const a = ring(1, v), z = ring(1, v + .5); return a.map((e, i) => e + (z[i] - e) * t * .5 + (i === 1 ? .012 * t : 0)); }, 3, 34, !dreh), 0, 0, 0);
}
// Rumpf als offene Röhre. vorn: Richtung der Öffnung (0 zeigt von der Wand weg), spalt: Öffnungswinkel oben und unten
function rumpf(s, stoff, { lang, vorn, spalt, breit, tief, naht, k, falten = 1, saum = 'djSaum', zahn = 'djZahn', x0 = 0, neigung = 0 }) {
  const punkt = innen => (t, v) => {
    const auf = spalt[0] + (spalt[1] - spalt[0]) * sqrt(t), w = vorn + auf / 2 + v * (2 * PI - auf), S = sin(w), C = cos(w), q = naht ? t * lang / naht : 0, b = naht ? steppung(q) : 0, zieh = min(1, t * 3.2);
    const f = falten * zieh * (.0095 * sin(4 * w + 1.3 * t + k) + .0065 * sin(7 * w - 2 * t + 2 * k) + .003 * sin(13 * w + 5 * t)) + .0016 * sin(24 * t + 3 * sin(w + k)), dick = (naht ? .0042 * b + .0013 * (1.2 - b) * sin(w * 27 + floor(q) * 1.9 + k) : 0) - (innen ? .012 : 0);
    const X = x0 * t + neigung * t * t + S * (breit(t) + f + dick), Z = .068 + C * (tief(t) + f + dick) + .01 * t; return [X, -.035 - lang * t - .085 * S * S * pow(1 - t, 5) + .006 * sin(3 * w + k) * t, max(innen ? .006 : .0035, Z)];
  };
  const a = punkt(false), i = punkt(true); s.dazu(stoff, netz(a, 130, 92), 0, 0, 0); s.dazu('djFutter', netz(i, 60, 60, true), 0, 0, 0);
  // Reißverschluss an beiden Kanten, Einfassung am Saum
  for (const v of [0, 1]) { const kante = [...Array(26)].map((_, j) => { const p = a(j / 25, v), q = i(j / 25, v); return p.map((e, n) => (e + q[n]) / 2); }); s.dazu(saum, schlinge(kante, .0072, 90), 0, 0, 0); s.dazu(zahn, schlinge(kante.map(([x, y, z]) => [x + .006 * sin(vorn), y, z + .006 * cos(vorn)]), .0019, 90, 5), 0, 0, 0); }
  s.dazu(saum, schlinge([...Array(41)].map((_, j) => { const p = a(1, j / 40), q = i(1, j / 40); return p.map((e, n) => (e + q[n]) / 2); }), .0068, 120), 0, 0, 0);
  return { a, i };
}
// Abgerutschte Kapuze: ein Beutel aus drei Bahnen, der oben am Aufhänger zusammenläuft
function kapuze(s, stoff, { ort, r, kipp, k }) {
  const f = d => (t, v) => {
    const w = 2 * PI * v, h = PI * t, weit = pow(sin(h * (.86 + .14 * t)), .72) * (1 + .1 * sin(h)), bahn = pow(abs(sin(1.5 * w + .4)), .3), falte = exp(-t * 3.2) * .11 * sin(w * 9 + k + 2 * t) + .05 * sin(w * 4 + 8 * t + k) + .034 * sin(t * 21 + 3 * sin(w + k)) - .09 * exp(-((t - .58 - .06 * sin(w * 2)) ** 2) * 420), R = weit * (.93 + .09 * bahn + falte) - d;
    const x = r[0] * R * sin(w), z = r[2] * R * cos(w), y = r[1] * cos(h) - .02 * t * t; const c = cos(kipp), e = sin(kipp); return [ort[0] + x * c + y * e, ort[1] - x * e + y * c, max(.006, ort[2] + z + .02 * sin(h))];
  };
  s.dazu(stoff, netz(f(0), 74, 84), 0, 0, 0);
  // Öffnung zur Jacke hin: dunkles Futter mit gerafftem Rand
  const rand = [...Array(30)].map((_, j) => { const w = j / 30 * 2 * PI; return [ort[0] + r[0] * .86 + .012 * sin(2 * w) + .02 * sin(w), ort[1] - .012 + .068 * sin(w), ort[2] + .038 * cos(w) + .004 * sin(5 * w)]; });
  s.dazu(stoff, schlinge(rand, .0085, 90, 8, true), 0, 0, 0); const M = [ort[0] + r[0] * .72, ort[1] - .012, ort[2]]; s.dazu('djFutter', netz((t, v) => { const p = rand[Math.round(v * 30) % 30]; return p.map((e, i) => e + (M[i] - e) * t); }, 4, 30, true), 0, 0, 0);
}
function haken(s, x) { // hoher Doppelbügel aus Draht, darunter ein Steg mit zwei Knöpfen
  const b = .013; s.dazu('djHaken', schlinge([[x - b, -.004, .004], [x - b, -.028, .026], [x - b, -.02, .046], [x - b, .05, .054], [x - b, .135, .06], [x - b * .7, .156, .061], [x, .163, .0615], [x + b * .7, .156, .061], [x + b, .135, .06], [x + b, .05, .054], [x + b, -.02, .046], [x + b, -.028, .026], [x + b, -.004, .004]], .0042, 120, 10), 0, 0, 0);
  s.zyl('djHaken', .0038, .07, x, -.012, .0085, { ...quer, n: 14 }); for (const v of [-1, 1]) s.zyl('djHaken', .0085, .006, x + v * .036, -.012, .0085, { ...quer, n: 22 }).zyl('djHaken', .006, .008, x + v * .036, -.012, .004, { rx: PI / 2, n: 16 });
}
export function garderobenhaken(s) {
  for (const x of [-.13, 0, .13]) haken(s, x);
  // Eine Jacke am mittleren Haken: Rumpf grau-schwarz, Ärmel und Kapuze orange. Die Öffnung zeigt schräg nach vorn
  s.dazu('djSaum', schlinge([[-.02, -.055, .03], [-.008, -.02, .036], [0, -.012, .042], [.008, -.02, .036], [.02, -.055, .03]], .0026, 30, 6), 0, 0, 0);
  const B = rumpf(s, 'djRumpf', { lang: .67, vorn: .16, spalt: [.12, .5], breit: verlauf([[0, .03], [.1, .1], [.2, .142], [.55, .143], [1, .152]]), tief: verlauf([[0, .022], [.12, .05], [.3, .062], [1, .06]]), naht: .05, k: .6, x0: .012, zahn: 'djOrange' });
  // Kragen steht hinter der Kapuze, außen schwarz, innen orange
  const kragen = d => (t, v) => { const w = 1.4 + v * (2 * PI - 1.1); return [(.034 + .02 * t - d) * sin(w), -.032 - .062 * t + .008 * sin(2 * w), max(.005 + d, .05 + (.028 + .016 * t - d) * cos(w))]; };
  s.dazu('djSchwarz', netz(kragen(0), 10, 40), 0, 0, 0); s.dazu('djDunkelorange', netz(kragen(.003), 10, 40, true), 0, 0, 0); s.dazu('djSchwarz', schlinge([...Array(31)].map((_, j) => kragen(.0015)(0, j / 30)), .0026, 70, 7), 0, 0, 0);
  aermel(s, 'djOrange', [[-.08, -.1, .05], [-.146, -.19, .06], [-.186, -.34, .076], [-.206, -.5, .09], [-.238, -.625, .1], [-.27, -.7, .104]], { weite: verlauf([[0, .006], [.07, .036], [.18, .045], [.6, .038], [.86, .036], [1, .03]]), k: .4, knick: .66, buendchen: 'djSchwarz' });
  aermel(s, 'djOrange', [[.08, -.1, .05], [.15, -.19, .056], [.19, -.36, .066], [.2, -.53, .076], [.196, -.67, .08], [.2, -.75, .08]], { weite: verlauf([[0, .006], [.07, .036], [.18, .046], [.6, .039], [.86, .038], [1, .031]]), k: 2.1, knick: .62, buendchen: 'djSchwarz' });
  kapuze(s, 'djOrange', { ort: [-.058, -.142, .128], r: [.066, .098, .056], kipp: .42, k: 1.2 });
  // Schriftzug auf der Brust, er liegt auf dem Stoff
  const auf = (u, v, du, dv, m, d) => { const p = [], uv = [], ix = [], N = 48, Q = 10; for (let i = 0; i <= Q; i++) for (let j = 0; j <= N; j++) { const q = B.a(u + du * i / Q, v + dv * j / N), r = B.a(u + du * i / Q, v + dv * j / N + .004), n = [r[2] - q[2], 0, q[0] - r[0]], l = Math.hypot(...n) || 1, o = n[2] < 0 ? -1 : 1; p.push(q[0] + o * d * n[0] / l, q[1], q[2] + o * d * n[2] / l); uv.push(j / N, 1 - i / Q); }
    for (let i = 0; i < Q; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, c = a + N + 1; ix.push(a, c, a + 1, c, c + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); s.dazu(m, g, 0, 0, 0); };
  auf(.42, .045, .04, .105, 'djSchrift', .0075);
  return B;
}
