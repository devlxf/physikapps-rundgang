// Bauanleitungen der Möbel. Jede Funktion bekommt den Sammler des Raums,
// dessen Nullpunkt schon auf dem Möbel liegt (y = 0 ist der Fußboden).
import * as THREE from 'three';
import { bildschirm } from './schulbild.js';
import { KANAL315, MOEBEL, BEWEGLICH, RAEUME, SPIEGEL, TERMINALS } from './plan.js';
import { Sammler, haengen } from './bau.js';
import { bildmat, zufall, leinwand, texturMat, neueMaterialien } from './material.js';
import { maleSpaeter } from './leerlauf.js';
import { feuerloescher } from './feuerloescher.js';
import { pumpenrolltisch } from './vakuum.js';
import { fensterplatz } from './arbeitsplatz.js';
import { gaerballon } from './gaerglas.js';
import { garderobenhaken } from './daunenjacke.js';
import { korpus, blende, ipadtisch } from './rollcontainer.js';
import { stelle } from './laborgeraete.js';

import { bild, satschuessel, dokumentenkamera, ELMO, schrift } from './nachbau.js';

export const stangen = [], netzkabel = []; // Einbau als einzelne Lehrmittel in wand.js
export const DECKENHAKEN = { x: 3.95, z: 4.8 };            // Haken für Seilrollen in A314, Weltkoordinaten (A316 spiegelbildlich)
const PI = Math.PI, r = zufall(42), zw = (a, b) => a + r() * (b - a), aus = l => l[Math.floor(r() * l.length)];
// gewölbte Platte: Kasten, dessen Ecken von fn(x, y) in z verschoben werden
function gebogen(b, h, d, nx, ny, fn) {
  const g = new THREE.BoxGeometry(b, h, d, nx, ny, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = fn(x / b * 2, y / h * 2); p.setXYZ(i, x * (e.sx ?? 1), y, p.getZ(i) + e.z); }
  g.computeVertexNormals(); return g;
}
// Kasten mit runden Kanten: Ecken, die weiter außen liegen als der Rundungsradius, rücken auf eine Kugel
export function rundkasten(b, h, t, r, n = 9) {
  const g = new THREE.BoxGeometry(b, h, t, n, n, n), p = g.attributes.position, q = new THREE.Vector3(), i0 = new THREE.Vector3(), M = [b, h, t].map(v => v / 2 - r);
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); i0.set(...['x', 'y', 'z'].map((k, j) => Math.min(M[j], Math.max(-M[j], q[k])))); q.sub(i0); if (q.lengthSq() > 1e-12) q.setLength(r); q.add(i0); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals(); return g;
}
const schwamm = (grund, loch) => ({ map: () => leinwand(256, 256, (g, b, h) => { g.fillStyle = grund; g.fillRect(0, 0, b, h); const z = zufall(7); for (let i = 0; i < 620; i++) { g.fillStyle = i % 4 ? loch : 'rgba(255,240,210,.35)'; g.beginPath(); g.ellipse(z() * b, z() * h, 1 + z() * 4, 1 + z() * 3, z() * 3, 0, 7); g.fill(); } }), roughness: .97 });
neueMaterialien({ schild3m: { map: () => leinwand(256, 128, (g, b, h) => { g.clearRect(0, 0, b, h); g.fillStyle = '#4a4f54'; g.font = '900 104px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3M', b / 2, h / 2 + 6); }), transparent: true, depthWrite: false, roughness: .5 }, ohpcreme: { color: '#d9d4c4', roughness: .5 }, ohpgrau: { color: '#5c6267', roughness: .45 }, lichtfeld: { color: '#e9ece8', roughness: .18 }, schwammbraun: schwamm('#a8854f', 'rgba(74,50,22,.5)'), schwammorange: schwamm('#c9743c', 'rgba(110,44,14,.45)') });
const rueckenG = gebogen(.40, .27, .012, 8, 5, (x, y) => ({ z: .045 * x * x - .012 * y, sx: 1 - .07 * Math.max(0, y) ** 3 }));
const sitzG = gebogen(.40, .39, .012, 8, 8, (x, y) => ({ z: -.018 * (1 - x * x) + (y > .55 ? -.12 * (y - .55) ** 2 : 0), sx: 1 - .1 * Math.max(0, -y) ** 3 }));
const schaleG = (() => { // Sitzschale aus einem Stück (runde Stühle)
  const n = 14, m = 8, p = [], ix = [], uv = [], prof = [[.2, .43], [.18, .455], [.05, .447], [-.1, .45], [-.17, .475], [-.2, .53], [-.215, .62], [-.235, .72], [-.25, .8], [-.255, .84]];
  const k = new THREE.CatmullRomCurve3(prof.map(([z, y]) => new THREE.Vector3(0, y, z)));
  for (let i = 0; i <= n; i++) { const c = k.getPoint(i / n), t = i / n, w = .2 - .03 * Math.exp(-(((t - .52) / .12) ** 2)) - (t > .9 ? (t - .9) * .5 : 0); for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1; p.push(u * w, c.y + (t < .5 ? .022 * u * u : 0), c.z + (t >= .5 ? .04 * u * u : 0)); uv.push(j / m, t); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (i === n - 2 && (j === 3 || j === 4)) continue; /* Griffloch */ const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
})();

// ebene Form (Punkteliste) mit Dicke d, Mitte bei z = 0
function scheibe(punkte, d, fase = .006) {
  const f = new THREE.Shape(punkte.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(f, { depth: d - 2 * fase, bevelEnabled: fase > 0, bevelThickness: fase, bevelSize: fase, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * fase) / 2); return g;
}
// Maus: flach gewölbter Rücken, zwei Tasten, Rad; vorn ist −z. Das Kabel gehört nicht dazu
export function maus(s, x, y, z, w = 0) {
  const n = 22, m = 26, L = .058, H = .036, ecke = (u, k) => { const a = u * 2 * PI, c = Math.cos(a), d = Math.sin(a), v = d < 0 ? 1.02 : 1, taille = 1 - .1 * Math.exp(-(((d + .1) / .4) ** 2)); return [Math.sign(c) * Math.abs(c) ** .8 * .031 * taille * k, Math.sign(d) * Math.abs(d) ** .86 * L * v * k]; };
  const haut = (von, bis, fn) => { const p = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) p.push(...fn(von + (bis - von) * i / n, j / m)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const hoehe = (X, Z) => { const q = Math.min(1, Math.hypot(X / .0335, Z / (L * 1.04))); return .006 + (H - .006) * Math.max(0, 1 - q ** 2.6) ** .62 * (1 - .22 * ((Z / L - .22) ** 2)) * (Z < 0 ? 1 - .3 * (Z / L) ** 2 : 1); };
  const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, y, z));
  s.dazu('mausschwarz', haut(0, 1, (k, u) => { const [X, Z] = ecke(u, k); return [X, hoehe(X, Z), Z]; })).dazu('mausgrau', haut(1, 0, (k, u) => { const [X, Z] = ecke(u, .94 + .06 * k); return [X, .0012 + .0052 * k, Z]; })); // Rücken, darunter der etwas schmalere Rand
  const spur = (X, z0, z1, k = 14) => Array.from({ length: k + 1 }, (_, i) => { const Z = z0 + (z1 - z0) * i / k, a = typeof X === 'function' ? X(i / k) : X; return [a, hoehe(a, Z) + .0001, Z]; });
  s.rohr('mausfuge', spur(0, -.054, -.006), .0006, 5).rohr('mausfuge', spur(i => -.026 + .052 * i, -.006, -.006), .0006, 5); // Fuge zwischen den Tasten
  s.zyl('mausfuge', .0088, .0082, 0, hoehe(0, -.031) - .0052, -.031, { rz: PI / 2, n: 24 }).zyl('radgrau', .0092, .0062, 0, hoehe(0, -.031) - .0046, -.031, { rz: PI / 2, n: 30 }); for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI; s.kasten('mausschwarz', .0064, .0007, .0009, 0, hoehe(0, -.031) - .0046 + Math.sin(a) * .0092, -.031 + Math.cos(a) * .0092, a); }
  s.basis = A;
}
// Zapfstelle auf der Medienzelle (Fotos 122004, 122714): runde Säule, Querrohr rechtwinklig zum Möbel, zwei Griffe und zwei Schlauchtüllen
function zapfstelle(s, x, y, gas) {
  const M = gas ? 'gashahn' : 'hahngriff', h = y + .125; s.zyl('hahngrau', .034, .006, x, y + .003, 0, { n: 40 }).zyl('hahngrau', .032, .01, x, y + .011, 0, { r2: .021, n: 40 }).zyl('hahngrau', .0175, .12, x, y + .07, 0, { n: 32 }).zyl('hahngrau', .0165, .17, x, h, 0, { rx: PI / 2, n: 32 });
  for (const v of [-1, 1]) { const z = v * .056; s.zyl('hahngrau', .0195, .034, x, h, z, { rx: PI / 2, n: 32 }).zyl('hahngrau', .0135, .03, x, h + .026, z, { n: 28 }).zyl('chrom', .0095, .008, x, h + .044, z, { n: 24 }).zyl(M, .0165, .036, x, h + .065, z, { r2: .0225, n: 8 }).zyl(M, .0225, .003, x, h + .0845, z, { r2: .02, n: 8 }).zyl(gas ? 'gashahn' : 'hahnkappe', .014, .0014, x, h + .0866, z, { n: 24 });
    s.zyl('chrom', .0165, .02, x, h, v * .094, { rx: PI / 2, n: 6 }).zyl('chrom', .012, .012, x, h, v * .109, { rx: PI / 2, n: 24 }); for (let i = 0; i < 4; i++) s.zyl('chrom', v > 0 ? .0105 : .0082, .0085, x, h, v * (.119 + i * .0085), { r2: v > 0 ? .0082 : .0105, rx: PI / 2, n: 24 }); s.zyl('schwarz', .0045, .001, x, h, v * .1494, { rx: PI / 2, n: 18 }); }
}
// Tastatur, 44 cm breit; w = 0: Leertaste bei +z
export function tastatur(s, x, y, z, w = 0) { stelle(s, x, z, w, s => { s.dazu('tastgehaeuse', rundkasten(.442, .012, .142, .005), 0, .0065, 0, .035); bild(s, 'tastfeld', .43, .13, 0, .0136, 0, -PI / 2 + .035); }, y); }
const tastenfeld = () => leinwand(1720, 520, (g, B, H) => { // Tasten mit heller Oberkante
  g.fillStyle = '#17181b'; g.fillRect(0, 0, B, H); const e = 72, t = (x, y, b, h = 1) => { const X = 16 + x * e, Y = 14 + y * e + (y ? 12 : 0), W = b * e - 8, L = h * e - 8; g.fillStyle = '#0c0d0f'; g.beginPath(); g.roundRect(X, Y, W, L, 9); g.fill(); const v = g.createLinearGradient(0, Y, 0, Y + L); v.addColorStop(0, '#46494f'); v.addColorStop(.16, '#34373c'); v.addColorStop(1, '#292b2f'); g.fillStyle = v; g.beginPath(); g.roundRect(X + 4, Y + 3, W - 8, L - 11, 8); g.fill(); return [X, Y]; };
  const zeile = (y, x, txt) => [...txt].forEach((c, i) => { const [X, Y] = t(x + i, y, 1); schrift(g, c, X + 21, Y + 21, 23, '#c9ccd0', 500); });
  t(0, 0, 1); for (let i = 0; i < 12; i++) t(2 + i + Math.floor(i / 4) * .5, 0, 1); for (let i = 0; i < 3; i++) t(15.4 + i, 0, 1); zeile(1, 0, '^1234567890ß´'); t(13, 1, 2); t(0, 2, 1.5); zeile(2, 1.5, 'QWERTZUIOPÜ+'); t(13.75, 2, 1.25, 2); t(0, 3, 1.75); zeile(3, 1.75, 'ASDFGHJKLÖÄ#'); t(0, 4, 1.25); zeile(4, 1.25, '<YXCVBNM,.-'); t(12.25, 4, 2.75); let x = 0; for (const b of [1.4, 1.2, 1.2, 6, 1.2, 1.2, 1.2, 1.6]) { t(x, 5, b); x += b; }
  for (const y of [1, 2]) for (let i = 0; i < 3; i++) t(15.4 + i, y, 1); t(16.4, 4, 1); for (let i = 0; i < 3; i++) t(15.4 + i, 5, 1); zeile(1, 18.8, 'N/*-'); zeile(2, 18.8, '789'); zeile(3, 18.8, '456'); zeile(4, 18.8, '123'); t(21.8, 2, 1, 2); t(21.8, 4, 1, 2); t(18.8, 5, 2); t(20.8, 5, 1);
});
// Papierkorb nach Foto 120554: schwarzer, kaum kegeliger Eimer mit klarem Beutel. Der Beutel liegt innen in langen Falten an, ist über
// den Rand geschlagen und hängt außen bauschig bis unter die halbe Höhe, unten ungleich lang. Darin liegt zerknülltes Papier
const beutel = {}; // alle Beutel sind gleich gefaltet, die Falten müssen nur einmal gerechnet werden
// art 1: grauer Eimer mit weißem Beutel neben den Türen, art 2: hoher weißer Eimer unter dem Waschbecken in A313 (Foto 122040), fast leer
function papierkorb(s, art=0) {
  const H = .36, R = y => .121 + .025 * y / H, zu = zufall(21), reihe = (n, a, b) => Array.from({ length: n }, () => [zu() * 2 * PI, a + (b - a) * zu(), zu(), zu()]), lang = reihe(24, .05, .13), kurz = reihe(60, .05, .14);
  s.dazu(['korbschwarz','korbwand','korbweiss'][art], new THREE.LatheGeometry([[0, .004], [R(0) - .004, .004], [R(0), .008], [R(0), .02], [R(H) - .001, H - .008], [R(H) + .003, H - .006], [R(H) + .004, H], [R(H) + .001, H + .003], [R(H) - .003, H], [R(H) - .004, H - .01], [R(0) - .003, .012], [0, .012]].map(p => new THREE.Vector2(...p)), 72));
  const ab = (a, p) => Math.abs(((a - p + 3 * PI) % (2 * PI)) - PI), grat = (d, w) => { const q = 1 - d / w; return q > 0 ? q * q * (3 - 2 * q) : 0; };
  const innen = (a, t) => lang.reduce((v, [p, w, q, r]) => v + grat(ab(a + .25 * t * (r - .5), p), w * (1 - .45 * t)) * (.35 + q), 0); // lange Falten laufen nach unten zusammen
  const aussen = (a, t) => kurz.reduce((v, [p, w, q, r]) => { const y = (t - r) / (.16 + .2 * q); return Math.abs(y) < 1 ? v + grat(ab(a + (t - r) * (q - .5) * 1.6, p), w) * (1 - y * y) * (q > .3 ? 1 : -.7) : v; }, 0);
  const tuch = (n, m, U, V, fn) => { const p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { p.push(...fn(i / n, j / m * 2 * PI)); uv.push(j / m * U, 1 - i / n * V); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const saum = a => .2 + .026 * Math.sin(a + 2.2) + .012 * Math.sin(3 * a) + .005 * Math.sin(11 * a + 1); // wie weit der Beutel außen herunterhängt
  s.dazu(['beutelklar','beutelweiss','beutelmatt'][art], beutel.aussen ||= tuch(30, 220, 1, .8, (t, a) => { const y = H + .005 - t * saum(a), r = R(Math.max(0, y)) + .0055 + .012 * Math.sin(Math.min(1, t * 1.3) * PI * .62) + .0085 * Math.min(1, t * 4) * Math.max(-.8, Math.min(1.15, aussen(a, t))); return [r * Math.sin(a), y, r * Math.cos(a)]; }));
  s.dazu(['beutelinnen','beutelweiss','beutelmatt'][art], beutel.innen ||= tuch(18, 200, 1, .5, (t, a) => { const y = H + .005 - t * (H - .035), r = R(Math.max(0, y)) - .006 - .02 * t * t * t - .009 * Math.min(1, .25 + t * 2) * innen(a, t); return [r * Math.sin(a), y, r * Math.cos(a)]; }));
  { const n = 180, p = []; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, w = .0005 * (Math.sin(17 * a) + Math.sin(29 * a + 1)); p.push([(R(H) + .001 + w) * Math.sin(a), H + .0045 + w * .8, (R(H) + .001 + w) * Math.cos(a)]); } s.rohr('beutelrand', [...p, p[0]], .0036, 6); }
  const zettel = (m, b, l, knick, x, y, z, ...dreh) => { const g = new THREE.PlaneGeometry(b, l, 1, 8), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const v = q.getY(i) / l + .5; q.setZ(i, knick * (v > .55 ? (v - .55) * 1.6 : .12 * Math.sin(v * 5))); } g.computeVertexNormals(); s.dazu(m, g, x, y, z, ...dreh); };
  // Geknüllte Blätter mit unregelmäßigen, scharf gefalteten Facetten.
  for(let i=0;i<(art===2?9:24);i++){
    const a=2.4*i,r=.074*Math.sqrt(zu()),g=new THREE.IcosahedronGeometry(.043,1),p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=.92+.23*Math.sin(350*x+230*y+190*z+i);
      p.setXYZ(j,x*k,y*k*.8,z*k);
    }
    g.computeVertexNormals();
    s.dazu('korbzettel',g,r*Math.cos(a),.058+.008*i,r*Math.sin(a),a,i,.6);
  }
  s.dazu(['korbschwarz','korbwand','korbweiss'][art],new THREE.TorusGeometry(.144,.005,10,72),0,H-.008,0,PI/2);
  zettel('korbzettel', .085, .12, .05, .03, .15, .035, -1.05, .35, .3); zettel('korbzettel', .07, .07, .02, .035, .032, .025, -PI / 2 + .12, 0, .8);
}
// Klare Folie: Zellen mit eigener Neigung, die das Licht verschieden spiegeln, dazwischen helle Knicke. lang streckt die Zellen nach unten
function folie(lang) {
  return () => maleSpaeter(768, 384, function* (g, B, H) {
    const z = zufall(lang ? 47 : 31), D = g.createImageData(B, H), lagen = (lang ? [[17, 2], [38, 5]] : [[9, 5], [26, 13]]).map(([n, m]) => ({ n, m, k: Array.from({ length: n * m }, () => [z(), z(), z() * 2 - 1, z() * 2 - 1, z()]) }));
    for (let y = 0; y < H; y++) { if (y % 12 === 11) yield; for (let x = 0; x < B; x++) { // rechnet lange, deshalb alle zwölf Zeilen eine Pause
      let hell = 0, dunkel = 0;
      for (const [i, { n, m, k }] of lagen.entries()) {
        const u = x / B * n, v = y / H * m, U = Math.floor(u), V = Math.floor(v); let a = 9, b = 9, q = null, du = 0, dv = 0;
        for (let r = -1; r < 2; r++) for (let c = -1; c < 2; c++) { const e = k[Math.min(m - 1, Math.max(0, V + r)) * n + (U + c + n) % n], p = U + c + e[0] - u, o = V + r + e[1] - v, d = p * p + o * o; if (d < a) { b = a; a = d; q = e; du = p; dv = o; } else if (d < b) b = d; }
        const kante = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / (i ? .16 : .07)), nx = q[2] * .75 + du * .8, ny = q[3] * .55 + dv * .5, glanz = Math.exp(-((nx - .32) ** 2 + (ny + .28) ** 2) / .035);
        hell += (i ? .42 : .75) * glanz * (.3 + q[4]) + (i ? .1 : .34) * kante * kante * q[4] * q[4]; dunkel += (i ? .05 : .1) * Math.max(0, -nx);
      }
      const j = (y * B + x) * 4, w = Math.min(1, hell), t = 150 + 105 * w; D.data[j] = t - 6 + 6 * w; D.data[j + 1] = t - 3 + 3 * w; D.data[j + 2] = t + 3 * (1 - w); D.data[j + 3] = 255 * Math.min(.95, (lang ? .13 : .36) + dunkel + .8 * w);
    } }
    g.putImageData(D, 0, 0);
  }, { wiederholen: true, grund: 'rgba(165,170,174,.4)' });
}
neueMaterialien({
  tastgehaeuse: { color: '#1b1c1f', roughness: .55 }, tastfeld: { map: tastenfeld, roughness: .5 }, mausschwarz: { color: '#212327', roughness: .5 }, mausgrau: { color: '#34373c', roughness: .6 }, mausfuge: { color: '#08090a', roughness: .8 }, radgrau: { color: '#4b4f55', roughness: .7 },
  hahngrau: { color: '#d4d6d4', roughness: .42 }, hahngriff: { color: '#a5a89f', roughness: .55, flatShading: true }, hahnkappe: { color: '#d6d2bd', roughness: .5 }, gashahn: { color: '#ecd566', roughness: .5, flatShading: true },
  korbwand: {color:'#8a9197',roughness:.5,side:THREE.DoubleSide},
  beutelweiss: {color:'#fafaf8',roughness:.4,side:THREE.DoubleSide},
  korbweiss: {color:'#eceeef',roughness:.5,side:THREE.DoubleSide}, beutelmatt: {color:'#f6f9fb',transparent:true,opacity:.5,roughness:.22,depthWrite:false,side:THREE.DoubleSide,spiegelstaerke:1.2},
  korbschwarz: { color: '#17181a', roughness: .45, side: THREE.DoubleSide }, beutelklar: { map: folie(false), transparent: true, roughness: .24, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 1.3, glasrand: .3 }, beutelinnen: { map: folie(true), transparent: true, roughness: .22, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 1.2 },
  beutelrand: { color: '#dfe6ea', transparent: true, opacity: .26, roughness: .15, depthWrite: false, spiegelstaerke: 1.6 }, korbzettel: { color: '#efeee9', roughness: .9, side: THREE.DoubleSide }
});
const linse = (l, h, n = 14) => { const o = [], u = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, y = h * (1 - t * t) + .018; o.push([t * l, y]); u.push([-t * l, -y]); } return [...o, ...u]; };
const tropfen = (() => { const p = []; for (let i = 0; i <= 14; i++) { const w = -1.9 + i / 14 * 3.8; p.push([Math.cos(w) * .095, Math.sin(w) * .095]); } for (let i = 0; i <= 8; i++) { const w = 1.85 + i / 8 * 2.58; p.push([-.17 + Math.cos(w) * .035, Math.sin(w) * .035]); } return p; })();
const lagerG = scheibe(tropfen, .024);
const platte = (s, b, t, y, d = .028) => s.kasten('platte', b - .012, .004, t - .012, 0, y - .002, 0).kasten('kante', b, d, t, 0, y - .004 - d / 2, 0);
const rolle = (s, x, z, m = 'schwarz', R = .035) => s.zyl(m, R, .025, x, R, z, { rz: PI / 2, n: 12 });
function buch(s, x, y, z, b, h, t, m) { s.kasten(m, b, h, t, x, y + h / 2, z); s.kasten('papier', b * .7, .035, .003, x, y + h * .72, z - t / 2 - .001); }

const ART = {
  tisch(s, { b, t }) {
    platte(s, b, t, .75, .03); s.kasten('platte', b - .16, .26, .016, 0, .57, t / 2 - .1).kasten('weiss', b - .1, .02, .36, 0, .6, .02);
    for (const v of [-1, 1]) { const x = v * (b / 2 - .06); s.kasten('kante', .045, .66, .085, x, .37, .02).kasten('kante', .05, .04, t - .04, x, .03, 0).kasten('kante', .045, .04, t - .12, x, .7, 0); for (const z of [-1, 1]) s.kasten('schwarz', .055, .02, .05, x, .012, z * (t / 2 - .05)); }
    s.kasten('kante', b - .12, .04, .03, 0, .69, .02);
  },
  stuhl(s, { auf = 0 }) { // Kufenstuhl: Gestell hinten, Sitz ragt frei nach vorn (Foto 121448, 121458)
    const y = auf; for (const v of [-1, 1]) {
      const x = v * .197; s.rohr('taupe', [[x, y + .02, .2], [x, y + .02, .02], [x, y + .02, -.15], [x, y + .045, -.21], [x, y + .1, -.212], [x, y + .27, -.168], [x, y + .43, -.13], [x, y + .5, -.138], [x, y + .66, -.178], [x, y + .815, -.215]], .0145, 7);
      s.kasten('schwarz', .034, .03, .07, x, y + .016, .175).kasten('schwarz', .034, .034, .055, x, y + .018, -.185, .25).rohr('taupe', [[x, y + .43, -.13], [x * .96, y + .437, .0], [x * .9, y + .437, .14]], .011, 6).kasten('schwarz', .012, .06, .02, x * .985, y + .7, -.2, .2);
    }
    s.zyl('taupe', .012, .39, 0, y + .024, -.09, { rz: PI / 2, n: 8 }).zyl('taupe', .011, .36, 0, y + .437, .11, { rz: PI / 2, n: 8 });
    s.dazu('stuhlholz', sitzG, 0, y + .458, .035, PI / 2 + .04, 0, 0).dazu('taupe', sitzG, 0, y + .451, .035, PI / 2 + .04, 0, 0); s.dazu('stuhlholz', rueckenG, 0, y + .72, -.213, -.22, 0, 0);
  },
  stuhlRund(s, { farbe = 'schale' }) { s.dazu(farbe, schaleG); for (const [x, z] of [[-1, .8], [1, .8], [-1, -.9], [1, -.9]]) s.rohr('chrom', [[x * .13, .44, z * .13], [x * .21, .004, z * .24]], .01, 7, false); s.zyl('chrom', .009, .26, 0, .438, .1, { rz: PI / 2, n: 7 }).zyl('chrom', .009, .26, 0, .438, -.11, { rz: PI / 2, n: 7 }); },
  fuenfstern(s, m = 'schwarz') { for (let i = 0; i < 5; i++) { const w = i * 2 * PI / 5; s.kasten(m, .28, .035, .045, Math.cos(w) * .15, .085, -Math.sin(w) * .15, 0, w, 0); s.dazu('schwarz', new THREE.SphereGeometry(.03, 10, 8), Math.cos(w) * .28, .03, -Math.sin(w) * .28); } s.zyl('schwarz', .028, .3, 0, .25, 0).zyl('chrom', .016, .08, 0, .41, 0); },
  drehstuhlHolz(s, { stern = 'geraet' }) { this.fuenfstern(s, stern); s.dazu('schale', schaleG, 0, .03, 0); s.kasten('schwarz', .18, .03, .2, 0, .46, 0); },
  drehstuhl(s) {
    this.fuenfstern(s); s.dazu('stoff', gebogen(.48, .46, .07, 8, 8, (x, y) => ({ z: -.02 * (1 - x * x) + (y > .5 ? -.15 * (y - .5) ** 2 : 0), sx: 1 - .12 * Math.abs(y) ** 3 })), 0, .5, 0, PI / 2, 0, 0);
    s.dazu('stoff', gebogen(.44, .56, .045, 8, 10, (x, y) => ({ z: .06 * x * x + .035 * y * y, sx: 1 - .14 * Math.abs(y) ** 3 })), 0, .87, -.26, -.1, 0, 0); s.rohr('schwarz', [[0, .45, 0], [0, .45, -.24], [0, .62, -.3], [0, .85, -.285]], .02, 8);
    for (const v of [-1, 1]) s.rohr('schwarz', [[v * .16, .46, 0], [v * .28, .47, 0], [v * .29, .66, 0]], .015, 7).kasten('schwarz', .06, .025, .24, v * .29, .675, -.02);
  },
  pultFuss(s, { b, t }) { for (const v of [-1, 1]) { const x = v * (b / 2 - .28); s.kasten('kante', .054, .58, .042, x, .31, 0).kasten('kante', .07, .035, t - .06, x, .018, 0); } },
  pultMitte(s, { b }) { for (const v of [-1, 1]) s.kasten('kante', .064, .33, .05, v * (b / 2 - .28), .49, 0); },
  pult(s, { b, t, dreh }) { // in A316 seitenverkehrt: Der Bildschirm steht auf beiden Pulten zum Fenster hin (Foto 120015). Nur, was mit hochfährt; den Rest setzt pult.js zusammen
    // Hubsäulen aus drei Rohren; das äußere hängt am Tisch, das innere steht auf dem Fuß (Foto 121525)
    s.kasten('weiss', b, .026, t, 0, .757, 0); for (const v of [-1, 1]) { const x = v * (b / 2 - .28); s.kasten('kante', .075, .4, .06, x, .53, 0).kasten('kante', .05, .03, t - .14, x, .73, 0); } s.kasten('kante', b - .5, .04, .05, 0, .72, 0);
// z zeigt hier zur Klasse; die Lehrkraft sitzt auf der Tafelseite (Fotos 115946, 120000)
    const S = dreh ? -1 : 1, K = (m, b, h, t, x, y, z, rx = 0, ry = 0, rz = 0) => s.kasten(m, b, h, t, S * x, y, -z, -rx, -S * ry, S * rz), Z = (m, r, h, x, y, z, o) => s.zyl(m, r, h, S * x, y, -z, o), R = (m, p, r, n) => s.rohr(m, p.map(([x, y, z]) => [S * x, y, -z]), r, n);
    const y = .77; K('schwarz', .56, .34, .022, -.3, y + .3, -.05, -.08);K('bildschirm', .545, .32, .004, -.3, y + .302, -.063, -.08);K('schwarz', .05, .2, .03, -.3, y + .1, -.02);K('schwarz', .24, .012, .18, -.3, y + .006, -.03);
    K('schwarz', .44, .016, .14, -.3, y + .009, -.27); for (let i = 0; i < 4; i++) K('anthrazit', .42, .006, .02, -.3, y + .019, -.315 + i * .028); maus(s, S < 0 ? .62 : .02, y, .26, -.06);
    // Dokumentenkamera, unter dem Objektiv ein Blatt; das Kabel führt zum Terminal
    dokumentenkamera(s, S * .44, y, -.17); s.kasten('papier', .21, .001, .297, S * .44 + ELMO.linse, y + .001, -.055, 0, .04);
    Z('schwarz', .045, .17, .06, y + .085, .24, { n: 20 });
    R('schwarz', [[-.3, y + .05, -.01], [-.42, y + .006, .12], [-.2, y + .006, .22], [.05, y + .006, .16], [.24, y + .006, .29], [.39, y + .01, .3], [.43, y + .024, .262]], .004, 5);
    if (S < 0) { // graue und weiße Steckdosenleiste, Kabelschlaufen, kleiner Rechner. x zählt nun von der Lehrkraft aus nach rechts
      s.kasten('hellgrau', .4, .006, .075, .62, y + .003, -.33).kasten('geraet', .36, .056, .05, .61, y + .033, -.335).kasten('schwarz', .012, .06, .054, .796, y + .034, -.335).kasten('papier', .05, .03, .001, .74, y + .034, -.3095); // Jedes Kabel endet an einem Gerät: kleiner Rechner, Bildschirm, weiße Leiste, Rechner hinter dem Bildschirm
      for (const [x, ...weg] of [[.47, [.49, .06, -.275], [.5, .008, -.24], [.51, .014, -.19]], [.53, [.44, .03, -.28], [.4, .006, -.2], [.34, .016, -.08], [.3, .05, .005]], [.66, [.75, .03, -.285], [.8, .008, -.3], [.83, .012, -.325], [.855, .02, -.3]], [.72, [.69, .05, -.27], [.63, .008, -.2], [.64, .008, -.02], [.6, .006, .06], [.5, .006, .02], [.42, .006, -.11], [.3, .006, -.14], [.16, .006, -.12], [.06, .015, -.1]]]) s.zyl('schwarz', .019, .022, x, y + .072, -.335, { n: 16 }).rohr('schwarz', [[x, y + .082, -.335], [x + (weg[0][0] - x) * .2, y + .1, -.322], ...weg.map(([a, h, c]) => [a, y + h, c])], .0035, 5);
      s.kasten('weiss', .052, .04, .4, .855, y + .021, -.1).kasten('weiss', .036, .036, .036, .855, y + .06, -.24); for (let i = 0; i < 6; i++) s.zyl('hellgrau', .019, .002, .855, y + .0412, -.18 + i * .053, { n: 18 }); s.kasten('schwarz', .13, .034, .13, .52, y + .018, -.13, 0, .2);
      s.rohr('weiss', Array.from({ length: 15 }, (_, i) => [.7 + Math.cos(i * .62) * (.1 - i * .001), y + .007 + i * .002, -.12 + Math.sin(i * .62) * .08]), .0036, 5);
    }
  },
  medien(s, { b }, raum) { // Spüle, Steckdosenleiste, Hängeschränke (Fotos 120022, 121505); Türen: schrank.js
    // u zählt vom Betrachter aus nach rechts
    const K = (m, b, h, t, u, y, z, rx = 0, ry = 0, rz = 0) => s.kasten(m, b, h, t, -u, y, z, rx, -ry, -rz), Z = (m, r, h, u, y, z, o) => s.zyl(m, r, h, -u, y, z, o), R = (m, p, r, n, g) => s.rohr(m, p.map(([u, y, z]) => [-u, y, z]), r, n, g);
    K('grau', b, .3, .008, 0, 1.09, -.006);
    // Arbeitsplatte mit eingelassenem Becken: vier Streifen um die Öffnung
    const u0 = .04, u1 = .5, z0 = -.15, z1 = -.53, P = b / 2 + .03, pl = (a, c, za, zb) => K('platte', c - a, .03, Math.abs(zb - za), (a + c) / 2, .925, (za + zb) / 2);
    pl(-P, u0, 0, -.64); pl(u1, P, 0, -.64); pl(u0, u1, 0, z0); pl(u0, u1, z1, -.64);
    // Kasten darunter, ausgespart für das Becken
    const Q = b / 2 + .02, block = (a, c, za, zb) => K('weiss', c - a, .12, za - zb, (a + c) / 2, .85, (za + zb) / 2); K('weiss', b + .04, .08, .62, 0, .75, -.31); block(-Q, u0, 0, -.62); block(u1, Q, 0, -.62); block(u0, u1, 0, z0); block(u0, u1, z1, -.62);
    K('hellgrau', u1 - u0, .01, z0 - z1, .27, .8, (z0 + z1) / 2); for (const [bx, bz, u, z] of [[.008, .38, u0 + .003, -.34], [.008, .38, u1 - .003, -.34], [.46, .008, .27, z0 - .003], [.46, .008, .27, z1 + .003]]) K('hellgrau', bx, .13, bz, u, .864, z);
    Z('chrom', .024, .006, .27, .808, -.34); for (let i = 0; i < 6; i++) K('grau', .003, .001, .3, -.02 - i * .035, .941, -.34);
    Z('hellgrau', .024, .05, .1, .965, -.07); R('hellgrau', [[.1, .97, -.07], [.1, 1.16, -.07], [.13, 1.19, -.1], [.24, 1.19, -.22]], .013, 8); Z('chrom', .012, .11, .25, 1.13, -.225); Z('hellgrau', .022, .035, .25, 1.2, -.225);
    // Bedienfeld der Deckenterminals (terminals.js)
    K('hellgrau', b, .2, .06, 0, 1.27, -.03);
    // was auf der Spüle liegt; die Augendusche rechts am Becken steht in erstehilfe.js
    // Der Tafelschwamm trocknet auf der Abtropffläche; Hahngriff: wasserhahn.js, Karte für den Feueralarm: alarmkarte.js
    s.dazu(raum === 'A314' ? 'schwammbraun' : 'schwammorange', rundkasten(.155, .062, .085, .012), raum === 'A314' ? .36 : .2, .972, -.45, 0, raum === 'A314' ? .22 : -.3);
    // oberster, tieferer Schrank (geschlossen)
    K('schrank', b + .02, .72, .33, 0, 2.57, -.165); for (const v of [-1, 1]) K('schrank', b / 2 - .006, .7, .018, v * b / 4, 2.57, -.342);
    const S = raum === 'A314' ? 1 : -1, gitter = (u, y, z) => { K('hellgrau', .08, .055, .004, u, y, z); for (let i = 0; i < 4; i++) K('schwarz', .012, .035, .003, u - .024 + i * .016, y, z - .002); }; K('metall', .11, .01, .012, S * .12, 2.3, -.375); gitter(S * .27, 2.29, -.353); gitter(S * .27, 2.83, -.353); K('schwarz', b / 2, .004, .002, -S * b / 4, 2.74, -.352);
    K('schrank', b + .02, .02, .22, 0, 2.2, -.11); K('gelb', .06, .055, .002, -b / 2 + .13, 2.1, -.224); K('schwarz', .025, .14, .002, -b / 2 + .07, 2.08, -.224); for (let i = 0; i < 5; i++) K('papier', .042, .07, .002, -b / 2 + .08 + i * .048, 1.46, -.224);
    K('augenschild', .1, .133, .002, b / 2 - .08, .82, -.623); gitter(b / 4 + .1, .22, -.6);
    // Drahtkorb mit blauem Sack auf der Fensterseite; in A314 lehnt eine gerillte Platte an der Wand
    const k = S * (b / 2 + .2); for (let i = 0; i <= 5; i++) for (const z of [-.12, -.42]) Z('weiss', .003, .3, k - .15 + i * .06, .16, z, { n: 5 }); for (let i = 1; i < 5; i++) for (const x of [-.15, .15]) Z('weiss', .003, .3, k + x, .16, -.12 - i * .06, { n: 5 }); for (const y of [.015, .11, .21, .31]) for (const v of [-1, 1]) { K('weiss', .3, .005, .005, k, y, -.27 + v * .15); K('weiss', .005, .005, .3, k + v * .15, y, -.27); }
    s.dazu('sack', gebogen(.33, .34, .33, 7, 5, (x, y) => ({ z: .012 * Math.sin(x * 9 + y * 4), sx: .92 + .06 * y })), -k, .4, -.27); K('schwarz', .27, .004, .27, k, .572, -.27); K('sack', .28, .24, .28, k, .14, -.27);
    if (raum === 'A314') { K('schwarz', .32, 1.35, .02, k + .42, .68, -.1, -.12); for (let i = 0; i < 4; i++) K('anthrazit', .03, 1.35, .004, k + .32 + i * .068, .68, -.112, -.12); }
  },
  garderobe(s, { b }) { for (const v of [-1, 1]) s.kasten('hellgrau', .035, 1.72, .035, v * (b / 2 - .05), .87, 0).kasten('hellgrau', .04, .03, .42, v * (b / 2 - .05), .085, 0); for (const u of [-1, 1]) for (const v of [-1, 1]) { const x = u * (b / 2 - .05), z = v * .19; s.zyl('schwarz', .009, .03, x, .062, z, { n: 14 }).kasten('taupe', .03, .03, .034, x, .045, z); rolle(s, x, z, 'schwarz', .028); } for (const z of [-.1, .1]) s.kasten('hellgrau', b, .03, .02, 0, 1.74, z); for (let i = 0; i < 12; i++) for (const v of [-1, 1]) s.rohr('chrom', [[-b / 2 + .08 + i * .095, 1.74, v * .11], [-b / 2 + .08 + i * .095, 1.7, v * .15], [-b / 2 + .08 + i * .095, 1.74, v * .18]], .004, 5); s.kasten('hellgrau', b - .1, .025, .025, 0, .3, 0); },
  halter(s, m, raum, ziel) { haengen(ziel, raum, bildmat('assets/bilder/halter.webp', raum), m.z, 1.55, m.dreh > 0 ? 'W' : 'O', m.dreh > 0 ? 0 : 8.5, .55, .85, .02); },
  deckensystem(s, { spiegel: k }, raum) { // Energieschienen mit klappbaren Anschlussflügeln (Fotos 121438, 121448, 121530)
    const H = RAEUME[raum].h, y = 2.49, ya = y - .125; // ya: Achse, um die die Flügel klappen
    const zapf = (x, Y, z, a, m = 'weiss') => { s.zyl(m, .022, .05, x, Y + .025, z, { n: 12 }).rohr('messing', [[x, Y + .012, z], [x + a * .05, Y - .005, z]], .0085, 7, false); }; // Gashahn
    for (const v of [-1, 1]) {
      const x = v * 2.1, L = v < 0 ? 8.05 : 7.4, zm = v < 0 ? .325 * k : 0; s.kasten('alu', .15, .14, L, x, y, zm).kasten('hellgrau', .155, .01, L, x, y - .045, zm).kasten('hellgrau', .155, .01, L, x, y + .045, zm).kasten('grau', .1, .004, L - .04, x, y - .071, zm); if (v < 0) s.kasten('hellgrau', .24, .24, .008, x, y, 4.345 * k); // die fensterseitige Schiene endet am Hängeschrank
      for (const z of [-3.2, -1.1, 1.1, 3.2]) { for (const d of [-.045, .045]) s.zyl('hellgrau', .012, H - y, x + d, (H + y) / 2, z, { n: 8 }); s.kasten('hellgrau', .15, .012, .06, x, H - .006, z).kasten('grau', .13, .05, .04, x, y + .09, z); }
    }
    // Lager der Terminals; die Arme selbst baut terminals.js
    for (const t of TERMINALS) if (t.raum === raum) { const x = t.x - 4.25, z = (t.z - (k > 0 ? 5 : SPIEGEL - 5)) * k * k, v = t.vorn; for (const d of [-.1, .1]) s.dazu('hellgrau', lagerG, x + d, ya + .015, z, 0, v > 0 ? -PI / 2 : PI / 2, -.75); s.zyl('geraet', .078, .176, x, ya, z, { rz: PI / 2, n: 28 }).kasten('geraet', .12, .1, .13, x, ya + .045, z); }
    for (const z of [2.9, -3.3]) s.kasten('alu', 6.9, .13, .15, 0, y + .005, z * k).kasten('hellgrau', 6.9, .01, .155, 0, y - .04, z * k); // Querträger
    // Beamer unter dem vorderen Querträger
    const bx = -.5, bz = 2.93 * k; for (const d of [-.05, .05]) s.zyl('hellgrau', .015, .6, d, 2.88, 2.9 * k, { n: 8 });
    s.kasten('grau', .3, .012, .2, bx, y - .075, bz).kasten('grau', .04, .16, .012, bx - .17, y - .04, bz).kasten('grau', .04, .16, .012, bx + .17, y - .04, bz).dazu('weiss', gebogen(.37, .115, .3, 8, 4, (a, b) => ({ z: -.02 * a * a, sx: 1 - .05 * b * b })), bx, y - .15, bz, 0, k > 0 ? 0 : PI, 0);
    s.kasten('bildschirm', .075, .06, .012, bx - .09, y - .14, bz + .148 * k).zyl('schwarz', .026, .02, bx - .09, y - .14, bz + .155 * k, { rx: PI / 2, n: 18 }); for (let i = 0; i < 6; i++) s.kasten('grau', .008, .07, .006, bx + .08 + i * .014, y - .15, bz + .143 * k);
    s.rohr('schwarz', [[bx + .05, y - .1, bz - .15 * k], [bx + .02, y - .22, bz - .16 * k], [bx + .1, y - .2, bz - .2 * k], [bx + .16, y + .1, bz - .1 * k], [bx + .2, y + .13, bz]], .007, 6).rohr('schwarz', [[bx - .02, y - .1, bz - .15 * k], [bx - .08, y - .24, bz - .17 * k], [bx + .03, y - .19, bz - .22 * k], [bx + .1, y + .1, bz - .1 * k]], .005, 5);
    for (const [dx, dz] of [[.6, 0], [-1.1, -1.8], [1.3, 1.6]]) s.dazu('weiss', new THREE.CylinderGeometry(.05, .06, .035, 20), dx, H - .018, dz * k);
    // Haken über dem Mittelgang: Schraubzwinge an einer Lasche, Querstange, darunter zwei Haken (Fotos 121420, 121426, 121525)
    const hx = DECKENHAKEN.x - 4.25, hz = (DECKENHAKEN.z - 5) * k; s.kasten('geraet', .1, .005, .07, hx + .01, H - .0025, hz).kasten('hellgrau', .055, .085, .005, hx + .015, H - .045, hz + .025 * k).kasten('geraet', .1, .012, .036, hx, H - .098, hz).kasten('grau', .036, .05, .034, hx - .018, H - .07, hz);
    for (const v of [-1, 1]) s.kasten('geraet', .011, .06, .036, hx + v * .044, H - .076, hz).rohr('metall', [[hx + v * .04, H - .1, hz], [hx + v * .04, H - .135, hz], [hx + v * .04, H - .152, hz + .01], [hx + v * .04, H - .155, hz + .004], [hx + v * .04, H - .148, hz - .004]], .0032, 7);
    s.zyl('metall', .0055, .33, hx + .025, H - .098, hz + .006 * k, { rz: PI / 2, n: 12 }).zyl('metall', .0045, .08, hx - .08, H - .062, hz, { rz: PI / 2, n: 10 }).dazu('metall', new THREE.TorusGeometry(.013, .0035, 8, 18), hx - .13, H - .062, hz, 0, PI / 2, 0).zyl('metall', .012, .012, hx + .01, H - .096, hz + .03 * k, { rx: PI / 2, n: 14 });
  },
  projektorwagen(s, { b, t }) { // Rollwagen aus Aluprofilen mit Overheadprojektor (Foto 120022). Die Arbeitsfläche liegt mittig, das Bild geht nach -z
    for (const x of [-1, 1]) for (const z of [-1, 1]) { s.kasten('alu', .028, .64, .028, x * (b / 2 - .014), .415, z * (t / 2 - .014)); rolle(s, x * (b / 2 - .05), z * (t / 2 - .05), 'taupe', .045); }
    for (const y of [.11, .72]) { for (const z of [-1, 1]) s.kasten('alu', b - .05, .028, .026, 0, y, z * (t / 2 - .014)); for (const x of [-1, 1]) s.kasten('alu', .026, .028, t - .05, x * (b / 2 - .014), y, 0); }
    for (const z of [-1, 1]) s.kasten('weiss', b - .056, .585, .006, 0, .415, z * (t / 2 - .01)); for (const x of [-1, 1]) s.kasten('weiss', .006, .585, t - .056, x * (b / 2 - .01), .415, 0); s.kasten('weiss', b - .04, .014, t - .04, 0, .13, 0).kasten('weiss', b - .04, .014, t - .04, 0, .52, 0);
    const Y = OHP.y; s.dazu('ohpcreme', rundkasten(.37, .2, .36, .012), 0, Y - .137, 0).dazu('ohpgrau', rundkasten(.385, .036, .372, .012), 0, Y - .0185, 0).kasten('lichtfeld', .285, .0012, .285, 0, Y + .0004, 0).zyl('ohpgrau', .017, .022, -.1, Y - .09, .19, { rx: PI / 2, n: 26 }).kasten('schwarz', .03, .014, .004, .02, Y - .09, .181); bild(s, 'schild3m', .06, .03, .11, Y - .09, .1812); // Regler, Schalter, Schild
    s.kasten('ohpgrau', .03, .05, .05, .205, Y - .01, .02).kasten('anthrazit', .016, OHP.kopf + .01, .03, .205, Y + OHP.kopf / 2, .02).kasten('ohpgrau', .024, .03, .042, .205, Y + .2, .02).kasten('anthrazit', .13, .016, .03, .14, Y + OHP.kopf, .02); // Säule und Arm
    s.dazu('ohpcreme', rundkasten(.17, .062, .25, .02), 0, Y + OHP.kopf + .022, -.01).zyl('schwarz', .048, .016, 0, Y + OHP.kopf - .016, 0, { n: 36 }).zyl('glas', .041, .003, 0, Y + OHP.kopf - .025, 0, { n: 32 }).kasten('schwarz', .12, .04, .004, 0, Y + OHP.kopf + .02, -.1345).kasten('chrom', .11, .036, .002, 0, Y + OHP.kopf + .02, -.1365); bild(s, 'schild3m', .064, .032, 0, Y + OHP.kopf + .0537, .062, -PI / 2); // Kopf: unten die Linse, vorn der Spiegel, oben der Hersteller (Foto 120022)
    s.rohr('grau', [[.18, .56, -.17], [.27, .6, -.22], [b / 2 - .02, .735, -t / 2 + .04], [b / 2 + .012, .66, -t / 2 - .01], [b / 2 + .03, .2, -t / 2 - .03], [b / 2 + .06, .008, -t / 2 - .06], [.1, .006, -t / 2 - .1]], .0045, 7);
  },
  arbeitsplatte(s, { b, t }) {
    s.kasten('platte', b, .03, t, 0, .735, 0).kasten('kante', b, .03, .012, 0, .735, t / 2 + .004); s.kasten('weiss', b, .06, .025, 0, .69, -t / 2 + .013); for (const v of [-1, 1]) s.kasten('weiss', .025, .06, t - .04, v * (b / 2 - .013), .69, 0); // liegt auf Wandleisten, darunter ist alles frei; die Rollcontainer: rollcontainer.js
    fensterplatz(s, .75);
  },
  schreibtisch(s, { b, t }) { // Fotos 120528, 120543: Bildschirme, schwarze Geräte, grünes Kabel, bunte Ablagen
    s.kasten('platte', b, .028, t, 0, .738, 0); for (const v of [-1, 1]) s.kasten('taupe', .05, .7, .05, v * (b / 2 - .08), .36, 0).kasten('taupe', .05, .03, t - .06, v * (b / 2 - .08), .02, 0); s.kasten('weiss', b - .2, .35, .016, 0, .52, .32);
    const y = .752; for (const [x, w] of [[-.42, -.12], [.21, .12]]) s.kasten('schwarz', .6, .36, .03, x, y + .3, .18, .06, w).kasten('bildschirm', .57, .33, .004, x, y + .302, .163, .06, w).kasten('schwarz', .05, .15, .04, x, y + .07, .2).kasten('schwarz', .24, .012, .18, x, y + .006, .18);
    bildschirm(s,.21,y+.302,.159,.06,Math.PI+.12);
    tastatur(s, -.1, y, -.12, PI); tastatur(s, -.05, y, -.3, PI + .12); maus(s, -.41, y, -.13, PI);
    for (let i = 0; i < 3; i++) s.kasten('schwarz', .1, .13, .3, .53 + i * .112, y + .066, .16).kasten('anthrazit', .07, .004, .24, .53 + i * .112, y + .134, .16); s.rohr('gruen', Array.from({ length: 22 }, (_, i) => [.62 + Math.cos(i * .7) * (.11 + .01 * Math.sin(i * 3)), y + .006 + i * .0008, -.2 + Math.sin(i * .7) * .09]), .005, 5).rohr('gruen', [[.73, y + .01, -.2], [.8, y + .01, 0], [.72, y + .06, .02]], .005, 5);
    ['rot', 'gelb', 'gruen'].forEach((m, i) => s.kasten(m, .26, .012, .3, -.66, y + .006 + i * .05, -.2).kasten(m, .012, .04, .3, -.53, y + .025 + i * .05, -.2).kasten(m, .012, .04, .3, -.79, y + .025 + i * .05, -.2)); [[7, .0, .02], [5, .004, -.03], [9, -.004, .015]].forEach(([n, dx, w], i) => { for (let j = 0; j < n; j++) s.kasten('papier', .21, .0016, .285, -.66 + dx + (j % 3 - 1) * .003, y + .0135 + i * .05 + j * .0021, -.2, 0, w + (j % 4 - 1.5) * .012); }); // Zettel liegen in den Ablagen
    stelle(s, -b / 2 + .32, .02, PI, s => { korpus(s); for (let i = 0; i < 5; i++) blende(s, i); }); // abgeschlossener Rollcontainer, vom Stuhl aus rechts
  },
  rolltisch(s, { b, t, belegt }) {
    platte(s, b, t, .75, .026); s.kasten('platte', b - .1, .022, t - .1, 0, .315, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) { s.kasten('rahmen', .035, .68, .035, x * (b / 2 - .035), .4, z * (t / 2 - .035)); rolle(s, x * (b / 2 - .035), z * (t / 2 - .035), 'taupe'); }
    for (const z of [-1, 1]) s.kasten('rahmen', b - .07, .035, .025, 0, .7, z * (t / 2 - .035)); for (const x of [-1, 1]) s.kasten('rahmen', .025, .035, t - .07, x * (b / 2 - .035), .7, 0);
    const y = .752;
    if (belegt === 'kisten') ipadtisch(s); // iPads, siehe rollcontainer.js
    if (belegt === 'vakuum') pumpenrolltisch(s); // Schiene und Steckdosenleiste; die Pumpe steht in vakuum.js
  },
  regal(s, { b, t }) {
    for (const v of [-1, 1]) s.kasten('weiss', .022, 2.08, t, v * (b / 2 - .011), 1.04, -t / 2 + .21); const h = [.06, .42, .78, 1.13, 1.48]; for (const y of h) s.kasten('weiss', b - .04, .022, t - .02, 0, y, 0); s.kasten('weiss', b, 2.05, .01, 0, 1.03, t / 2 - .005); s.kasten('weiss', b, .3, .02, 0, .2, -t / 2 + .02);
    const M = ['rot', 'schwarzrot', 'petrol', 'weiss', 'schwarz', 'gruen', 'karton', 'hellgrau', 'blau', 'papier', 'orange'];
    for (const [k, H, D] of [[1, .24, .17], [2, .25, .18]]) for (let x = -b / 2 + .05; x < b / 2 - .07;) { const w = zw(.012, .042); buch(s, x + w / 2, h[k] + .012, -.02 + zw(-.01, .01), w - .002, H + zw(-.05, .03), D, aus(M)); x += w; }
    for (let i = 0; i < 9; i++) { const m = ['weiss', 'weiss', 'blau', 'papier', 'rot', 'weiss', 'gelb', 'gelb', 'gruen'][i]; buch(s, -b / 2 + .1 + i * .083, h[3] + .012, -.02, .078, .315, .28, m); } s.kasten('gelb', .22, .12, .2, .44, h[3] + .072, -.04);
    for (let i = 0; i < 8; i++) s.kasten(aus(['papier', 'schwarzrot', 'karton', 'rot', 'petrol']), .28, .022, .3, -.4, h[4] + .023 + i * .023, -.02, 0, zw(-.1, .1)); s.kasten('karton', .3, .2, .26, -.05, h[4] + .11, 0); for (let i = 0; i < 9; i++) s.kasten(aus(['papier', 'papier', 'gruen']), .26, .018, .3, .35, h[4] + .02 + i * .019, -.02, zw(-.03, .03), zw(-.15, .15));
  },
  waschbecken(s, m, raum) {
    if (raum === 'A315') { s.kasten('papier', .95, 1.25, .012, 0, 1.0, .006); for (let i = 0; i <= 6; i++) s.kasten('hellgrau', .003, 1.25, .002, -.475 + i * .158, 1, .013); for (let i = 0; i <= 8; i++) s.kasten('hellgrau', .95, .003, .002, 0, .375 + i * .156, .013); } else s.kasten('grau', .75, 3.18, .012, .02, 1.59, .006);
    const w='weiss', c='chrom', n=28;
    // Keramik mit elliptischer Mulde und umlaufendem Rand
    const f=new THREE.Shape(); f.moveTo(-.25,-.17); f.lineTo(.25,-.17);f.quadraticCurveTo(.27,-.17,.27,-.15);
    f.lineTo(.27,.21);f.lineTo(-.27,.21);f.lineTo(-.27,-.15);f.quadraticCurveTo(-.27,-.17,-.25,-.17);
    const loch=new THREE.Path();loch.absellipse(0,0,.224,.142,0,2*PI,true);f.holes.push(loch);
    s.dazu(w,new THREE.ExtrudeGeometry(f,{depth:.125,bevelSegments:4,bevelSize:.005,bevelThickness:.006,curveSegments:26}),0,.738,.225,-PI/2);
    const mulde=new THREE.SphereGeometry(1,56,20,0,2*PI,PI/2,PI/2).scale(-.225,.112,.143);
    mulde.computeVertexNormals();s.dazu(w,mulde,0,.869,.225).zyl(c,.026,.008,0,.758,.225,{n}).zyl('anthrazit',.013,.009,0,.758,.225,{n});
    s.zyl(c,.018,.19,0,.65,.225,{n}).rohr(c,[[0,.56,.225],[0,.49,.224],[0,.45,.17],[0,.514,.116],[0,.525,.024]],.017,14)
      .zyl(c,.045,.02,0,.525,.024,{rx:PI/2,n});
    s.zyl(c,.023,.084,0,.907,.054,{n}).rohr(c,[[0,.93,.054],[0,1.08,.054],[0,1.114,.105],[0,1.11,.183],[0,1.095,.203],[0,1.06,.207]],.011,14)
      .zyl(c,.014,.022,0,1.064,.207,{n}); // der Griff gehört zu wasserhahn.js
    s.kasten('alu',.505,.612,.018,-.015,1.53,.022).kasten('spiegelblank',.492,.599,.005,-.015,1.53,.033);
    const HX=raum==='A315'?.37:-.32; // Handtuchspender: in A315 rechts neben dem Spiegel
    s.kasten('beige',.225,.315,.13,HX,1.52,.092).kasten('anthrazit',.219,.02,.12,HX,1.357,.095)
      .kasten('papier',.16,.088,.004,HX,1.32,.128,.21);
    s.kasten(w,.117,.19,.09,.19,1.165,.079).kasten('hellgrau',.068,.119,.008,.19,1.165,.125)
      .kasten('petrol',.054,.078,.009,.19,1.15,.126).kasten(w,.105,.018,.16,.19,1.27,.12)
      .zyl('alu',.012,.025,.19,1.06,.108);
    s.kasten('papier',.13,.02,.056,.132,.881,.05).zyl('rot',.033,.017,.19,.898,.052,{n});
    if(raum!=='A315'){const B=s.basis.clone();s.basis.multiply(new THREE.Matrix4().makeScale(1.08,1.24,1.08).setPosition(-.18,0,.29));papierkorb(s,2);s.basis.copy(B);}
    if(raum==='A315') s.kasten('papier',.3,.2,.004,-.3,1.92,.024);
    else {
      s.kasten('gruen',.236,.25,.04,.176,1.99,.04);
      for(const x of [.124,.227]) s.zyl('weiss',.039,.146,x,1.982,.085,{n}).zyl('gruen',.027,.03,x,2.067,.085,{n})
        .zyl('petrol',.04,.046,x,1.98,.085,{n});
    }
  },
  kabelstaender(s) {
    this.fuenfstern(s);
    s.zyl('chrom',.013,1.49,0,.872,0,{n:24}).zyl('schwarz',.019,.054,0,1.56,0)
      .kasten('alu',.44,.062,.047,0,1.612,0).kasten('anthrazit',.439,.004,.046,0,1.644,0);
    for(const v of [-1,1]) for(let i=0;i<=24;i++) {
      const x=(i-12)*.018;
      s.kasten('metall',.01,.006,.064,x,1.626,v*.054).kasten('alu',.01,.015,.007,x,1.633,v*.084);
    }
  },
  leiter(s) { // nur die Halterung; die Leiter selbst bewegt leiter.js
    const [a, l] = LEITER.haken; s.zyl('hellgrau', .012, .52, -a, l + .05, 0, { rx: PI / 2, n: 18 }); for (const z of [-.24, .24]) s.kasten('hellgrau', .05, .03, .02, -a - .014, l + .05, z);
  },
  loescher(s) { feuerloescher(s, 0, .33, 0); },
  medienzelle(s, { b, t, z: ort }) {
    s.kasten('kante', b, .92, t, 0, .46, 0).kasten('platte', b + .02, .03, t + .06, 0, .935, 0).kasten('kante', b + .024, .02, t + .064, 0, .912, 0);
    for (const v of [-1, 1]) for (const q of [-1, 1]) { s.kasten('weiss', b / 2 - .06, .16, .01, q * b / 4, .81, v * (t / 2 + .003)).kasten('weiss', b / 2 - .06, .5, .01, q * b / 4, .42, v * (t / 2 + .003)); for (let i = 0; i < 4; i++) s.kasten('papier', .075, .075, .012, q * b / 4 - .16 + i * .085, .81, v * (t / 2 + .01)).zyl('hellgrau', .024, .004, q * b / 4 - .16 + i * .085, .81, v * (t / 2 + .017), { rx: PI / 2 }); s.kasten('schwarz', .05, .05, .012, q * b / 4 + .22, .81, v * (t / 2 + .01)); }
    for (const v of [-1, 1]) s.kasten('weiss', .01, .75, t - .08, v * (b / 2 + .003), .45, 0); for (const x of [-.45, .45]) zapfstelle(s, x, .95, ort > 5 && x < 0);
    // Gashähne und Druckluft an den Stirnseiten (Foto 122004)
    for (const v of [-1, 1]) { const x = v * (b / 2 + .012); s.zyl('orange', .017, .07, x + v * .03, .84, -.09, { rz: PI / 2, n: 14 }).zyl('chrom', .02, .02, x, .84, -.09, { rz: PI / 2, n: 14 }); for (const [y, z] of [[.84, .04], [.76, -.03], [.76, .06]]) s.zyl('weiss', .021, .02, x, y, z, { rz: PI / 2, n: 16 }).zyl('chrom', .012, .03, x, y, z, { rz: PI / 2, n: 12 }); }
  },
  labortisch(s, { b, t }) { platte(s, b, t, .75, .03); for (const x of [-1, 1]) for (const z of [-1, 1]) s.kasten('rahmen', .04, .72, .04, x * (b / 2 - .04), .36, z * (t / 2 - .04)); for (const z of [-1, 1]) s.kasten('rahmen', b - .1, .04, .025, 0, .7, z * (t / 2 - .04)); for (const x of [-1, 1]) s.kasten('rahmen', .025, .04, t - .1, x * (b / 2 - .04), .7, 0); },
  kabelwand(s) { // Haken und Schwamm, die Teile selbst in wand.js
    // s zeigt nach Süden: links im Bild ist +x
    for (const [x, l] of [[.74, .56], [-.63, .72]]) { s.kasten('alu', l, .03, .004, x, 1.6, -.016).kasten('alu', l, .004, .05, x, 1.585, -.04); for (let i = 0; i < l / .028; i++) s.kasten('schwarz', .012, .012, .05, x - l / 2 + .014 + i * .028, 1.594, -.045, .25); }
    s.kasten('alu', .42, .012, .09, 1.14, 1.53, -.05).kasten('karton', .25, .07, .07, 1.26, 1.57, -.05);
  },
  holzplatte(s) { // Spanplatte der Brachistochrone (Fotos 122714, 122021). Schläuche, Schellen und Kugeln stehen in brachistochrone.js
    const w = -.09, auf = (x, y, d = .03) => [x, .87 + (y - .87) * Math.cos(w) - d * Math.sin(w), .12 + (y - .87) * Math.sin(w) + d * Math.cos(w)]; s.kasten('span', .95, 1.75, .02, 0, .87, .12, w);
    s.kasten('holz', .8, .022, .02, ...auf(-.03, .1, .02), w).kasten('holz', .045, .035, .024, ...auf(-.12, .165, .022), w).kasten('schwarz', .004, .05, .004, ...auf(-.12, .13, .022), w); for (const x of [-.36, -.03, .3]) s.zyl('metall', .004, .004, ...auf(x, .1, .032), { rx: Math.PI / 2 + w, n: 10 }); s.zyl('schwarz', .012, .022, ...auf(.06, .72, 0), { rx: Math.PI / 2 + w, n: 14 });
  },
  gaerballon, // Glasballon mit Heizdraht: gaerglas.js
  stangen(s, { b }) { // Gestängehalterung an der Ostwand von A315 (Fotos 120535, 120554): Die Wand ist z = 0, links (-x) liegt die Tür zum Flur, rechts die Ecke
    s.kasten('holz', b, .03, .15, 0, .9, .075).kasten('holz', b, .1, .018, 0, .965, .009).kasten('holz', b, .03, .15, 0, .3, .075).kasten('holz', b, .02, .2, 0, .012, .1); for (const x of [-b / 2 + .012, .02, b / 2 - .012]) s.kasten('holz', .022, .9, .13, x, .45, .068); // Lochleisten, Bodenbrett, Stützen
    const stange = (x, z, l, m = 'alu', R = .006, k = 0, d = 0) => stangen.push({ x, z, l, m, R, k, d }), l = -b / 2;
    for (let i = 0; i < 14; i++) stange(l + .045 + i * .033, .045 + i % 2 * .055, [.96, .93, .99, .95, .97, .93, .98][i % 7], i % 4 === 2 ? 'metall' : 'alu', i % 5 === 3 ? .008 : .006, zw(-.006, .006)); // kurze neben der Tür
    for (let i = 0; i < 19; i++) stange(l + .52 + i % 10 * .032, .038 + Math.floor(i / 10) * .055 + i % 2 * .014, [1.18, 1.15, 1.2, 1.17, 1.02, 1.19, 1.16][i % 7], i % 3 ? 'alu' : 'metall', i % 6 === 1 ? .0075 : .006, zw(-.006, .006)); // dicht an dicht die mittleren
    [[.86, 1.5], [.89, 1.74], [.915, 1.28], [.94, 1.98], [.965, 1.72], [.99, 1.5], [1.015, 1.74], [1.04, 1.3]].forEach(([x, h], i) => stange(l + x, .045 + i % 2 * .06, h, i % 3 ? 'alu' : 'metall', i === 3 ? .008 : .0062, .008 * (i % 3 - 1), -.012)); // die langen zur Ecke hin
    stange(l + 1.06, .12, 1.36, 'geraet', .005); for (const [x, z, h, t] of [[1.085, .05, 1.4, .03], [1.12, .06, 1.33, .026]]) { s.kasten('papier', t, h, .008, l + x, h / 2 + .022, z); for (let i = 0; i < h / .04 - 1; i++) s.kasten('schwarz', i % 5 ? t * .5 : t * 1.01, .02, .0085, l + x + (i % 5 ? (i % 2 ? .25 : -.25) * t : 0), .042 + i * .04, z); } // schwarz-weiß geteilte Maßstäbe
    s.kasten('papier', .022, 1.38, .006, l + 1.1, .712, .115); for (let i = 0; i < 68; i++) s.kasten('schwarz', i % 5 ? .008 : .016, .002, .0065, l + 1.103, .05 + i * .02, .115); for (let i = 0; i < 4; i++) s.kasten('dunkelholz', .022, .78, .03, l + .74 + i * .04, .412, .172);
  },
  kabelleiste(s, { b }) { // Hakenleiste mit Netzkabeln an der Ostwand von A315 (Foto 121406): Die Wand ist z = 0, links (-x) liegt die Tür zu A314
    s.kasten('leiste', b, .2, .02, 0, 2.055, .01).kasten('hellgrau', b - .03, .034, .012, .005, 2.066, .026); for (let i = 0; i < 26; i++) { const x = -b / 2 + .035 + i * (b - .06) / 25; s.kasten('hellgrau', .009, .009, .05, x, 2.066, .054).kasten('hellgrau', .009, .022, .006, x, 2.076, .079); }
    const kabel = (m, r, y0, y1, dick = .0042, k = 0) => netzkabel.push({m,x:r-.05-b/2,y0,y1,dick,k});
    kabel('schwarz', .1, .92, .9); kabel('schwarz', .13, .52, .95, .0036, 1); kabel('schwarz', .155, .97, .93, .0036); // einzelne lange neben der Tür
    kabel('schwarz', .2, .89, .89, .0024, 'tastkopf');
    for (const r of [.555,.605]) kabel('schwarz', r, r < .58 ? 1.0 : .93, r < .58 ? 1.46 : 1.4, .0045, 'leiste');
    kabel('grau', .63, .88, .84, .004);
    for (const [r, n, u] of [[.81, 5, .74], [.88, 4, .68], [.955, 4, .72], [1.02, 4, .7]]) for (let i = 0; i < n; i++) kabel('schwarz', r + (i - n / 2) * .009, u + zw(-.05, .1), u + zw(-.02, .26), .0044); kabel('schwarz', .91, .42, .72, .0044, 1);
    for (const [r, n, u] of [[1.09, 4, .72], [1.175, 3, .78]]) for (let i = 0; i < n; i++) kabel(i % 2 ? 'hellgrau' : 'weiss', r + (i - n / 2) * .01, u + zw(-.05, .1), u + zw(0, .28), .0042);
  },
  verbandkasten() {},                                                // erstehilfe.js
  tuerkorb(s) { papierkorb(s, 1); },
  papierkorb(s) { papierkorb(s); },
  aufschrank313(s) { // Die beiden herausnehmbaren Geräte stehen in prandtl.js.
    // Der schwarze Kasten zur h-Bestimmung steht in hanlage.js, das Tafelgerät mit den zwei Kraftmessern in statik.js, weil beide für Versuche herunterkommen
    // Vorn auf der Schrankkante liegt die Schleifdraht-Messbrücke (messbruecke.js)
  },
  aufschrank314(s) { // Fotos 121426, 121448, 121452, von links nach rechts; der Nullpunkt liegt bei x = 5,4
    const y = 2.06, B = s.basis.clone(), bei = (x, Y, z, f, w = 0, kipp = 0) => { s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, y + Y, z)).multiply(new THREE.Matrix4().makeRotationX(kipp)); f(); s.basis = B; };
    s.zyl('metall', .0024, .05, -1.3, y + .5, -.24, { rx: PI / 2, n: 10 }).zyl('metall', .005, .002, -1.3, y + .5, -.215, { rx: PI / 2, n: 12 }); // Nagel für den Faden der Wasserrakete; Startvorrichtung und Pistole stehen in wasserrakete.js
    s.kasten('schwarz', 1.1, .012, .1, -2.95, y + .0225, .12, 0, .03).kasten('dunkelblech', 1.0, .01, .05, -2.9, y + .0335, .1, 0, -.02).kasten('schwarz', .05, .03, .05, -3.2, y + .0465, .1); // liegen auf der Sperrholzplatte des Affenschusses (affenschuss.js)
    // Die Plastikwanne bei x = -1,75 steht in wasserwurf.js, weil sie für den Versuch herunterkommt
    // Bei x = -.7 steht der Experimentiermotor (motor.js)
    // Die Balkenwaage bei x = .74 steht in balkenwaage.js, weil sie für den Versuch herunterkommt
    s.kasten('schwarz', .035, .13, .13, 1.27, y + .066, .1).kasten('papier', .05, .12, .12, 1.225, y + .06, .1).kasten('schwarz', .16, .008, .16, 1.28, y + .138, .1, 0, 0, .1);
    // Satellitenschüssel an der Wand, davor zwei Vierkantständer und die lange Papierrolle im Karton
    bei(2.27, 0, -.17, () => satschuessel(s), 0, -.1); for (const [x, z, h] of [[2.76, -.13, .98], [2.86, -.12, .94]]) s.kasten('hellgrau', .05, h, .05, x, y + h / 2, z).kasten('schwarz', .052, .012, .052, x, y + h + .006, z).kasten('grau', .1, .012, .16, x, y + .006, z).kasten('schwarz', .006, h - .1, .003, x, y + h / 2, z + .0255);
    s.kasten('karton', 1.62, .136, .136, 2.11, y + .07, .165, 0, .008).kasten('schrank', 1.624, .128, .1385, 2.11, y + .07, .165, 0, .008).kasten('papier', .28, .06, .001, 1.75, y + .08, .2355, 0, .008).zyl('papier', .055, 1.628, 2.11, y + .07, .165, { rz: PI / 2, ry: .008, n: 28 }).zyl('karton', .021, 1.63, 2.11, y + .07, .165, { rz: PI / 2, ry: .008, n: 20 });
  },
  runderTisch(s) { s.zyl('papier', .45, .022, 0, .74, 0, { n: 48 }).zyl('hellgrau', .452, .012, 0, .728, 0, { n: 48 }).zyl('chrom', .035, .7, 0, .37, 0).zyl('chrom', .24, .012, 0, .012, 0, { r2: .1, n: 36 }); },
  abfall(s) { // heller Behälter, dunkler Sack über den Rand gezogen (Foto 123056)
    s.zyl('weiss', .17, .5, 0, .25, 0, { r2: .19, n: 30 }).dazu('sack', new THREE.LatheGeometry([[.188, .3], [.205, .33], [.212, .45], [.206, .58], [.214, .66], [.19, .7], [.12, .69]].map(([x, y]) => new THREE.Vector2(x, y)), 30)).dazu('hellgrau', new THREE.TorusGeometry(.165, .028, 10, 34).rotateX(PI / 2), 0, .715, 0).zyl('schwarz', .15, .006, 0, .69, 0, { n: 26 });
  },
  vitrine(s, { b }, raum, ziel) {
    const x0 = -b / 2, H = 3.1, y0 = .95, y1 = 2.2, g = 1.5; s.kasten('holz', b, y0, .05, 0, y0 / 2, .025).kasten('holz', b, H - y1, .05, 0, (H + y1) / 2, .025); for (const v of [-1, 1]) s.kasten('holz', (b - g) / 2, y1 - y0, .05, v * (b / 2 - (b - g) / 4), (y0 + y1) / 2, .025);
    s.kasten('grau', g, y1 - y0, .006, 0, (y0 + y1) / 2, .004).kasten('glas', g, y1 - y0, .005, 0, (y0 + y1) / 2, .045).kasten('metall', g, .02, .03, 0, y0 + .01, .05).kasten('metall', g, .02, .03, 0, y1 - .01, .05).kasten('metall', .012, y1 - y0, .012, 0, (y0 + y1) / 2, .052);
  },
};
export const OHP = { y: .752, kopf: .345 }; // Overheadprojektor: Höhe der Arbeitsfläche, Linse darüber
// Einhängeleiter aus Aluminium (Foto 121203: die beiden schwarzen Haken in der Schrankschiene). Ursprung zwischen den Füßen, die Haken zeigen nach -x
export const LEITER = { haken: [.035, 2.16] }; // Mitte des Hakens: vor den Holmen, Höhe
export function leitermodell(s) {
  const [a, l] = LEITER.haken, hoch = l - .07;
  for (const z of [-.2, .2]) {
    s.kasten('alu', .062, hoch - .02, .024, 0, hoch / 2 + .01, z).kasten('schwarz', .068, .045, .03, 0, .0225, z).kasten('schwarz', .064, .012, .026, 0, hoch + .004, z).kasten('schwarz', .007, .19, .028, -a + .0245, l - .095, z).kasten('schwarz', .007, .012, .028, -a - .0235, l - .012, z);
    for (let i = 0; i < 11; i++) { const w = (i + .5) / 11 * PI; s.kasten('schwarz', .0072, .007, .028, -a + .0245 * Math.cos(w), l + .0245 * Math.sin(w) - .004, z, 0, 0, w); }
  }
  for (let i = 0; i < 7; i++) { const y = .3 + i * .27; s.kasten('alu', .034, .026, .378, 0, y, 0); for (const v of [-1, 1]) s.zyl('chrom', .007, .006, 0, y, v * .214, { rx: PI / 2 }).kasten('metall', .005, .002, .374, v * .01, y + .014, 0); }
  s.kasten('blau', .064, .34, .002, 0, 1.6, .213).kasten('blau', .002, .34, .02, .032, 1.6, .2).kasten('papier', .002, .22, .01, .0335, 1.6, .2);
}
export const baueArt = (s, m, raum, ziel, art = m.art) => ART[art](s, m, raum, ziel);
export function baueMoebel(ziel) {
  const s = {};
  for (const m of MOEBEL) { if (BEWEGLICH.has(m.art) || m.art === 'tafel') continue; /* bauen beweglich.js, pult.js und tafel.js */ const q = s[m.raum] ||= new Sammler(m.raum); q.ort(m.x, m.y || 0, m.z, m.dreh); if (!ART[m.art]) { console.warn('Möbel?', m.art); continue; } ART[m.art](q, m, m.raum, ziel); }
  const q = s.A315; // Kabel, Blechleisten und Kleiderbügel am Fenster: wandkabel.js
  // Weißer Brüstungskanal unter den Hängeschränken, mit zwei Doppelsteckdosen
  const k315 = KANAL315;
  q.ort(k315.x, k315.y, k315.z, 180);
  q.kasten('weiss', 2.4, .105, .045, 0, 0, .0225);
  for (const v of [-1, 1]) {
    q.kasten('innen', 2.4, .006, .004, 0, v * .048, .047);
    q.kasten('innen', .153, .082, .008, v * k315.abstand, 0, .049);
    const front = { rx: PI / 2, n: 24 };
    for (const x of [v * k315.abstand - k315.paar, v * k315.abstand + k315.paar]) {
      q.kasten('weiss', .067, .067, .003, x, 0, .0545)
        .zyl('hellgrau', .021, .002, x, 0, .057, front)
        .zyl('weiss', .0185, .001, x, 0, .0585, front)
        .zyl('chrom', .002, .001, x, 0, .0595, front);
      for (const d of [-1, 1]) q.zyl('schwarz', .0027, .001, x + d * .0095, 0, .0595, front)
        .kasten('chrom', .005, .006, .003, x, d * .0175, .059);
    }
  }
  q.ort(2.099, 1.72, 10.215, -90); garderobenhaken(q); // Seitenwand des ersten Schranks: drei Drahthaken, eine schwarz-orange Jacke

  // Oben auf den Hängeschränken liegen Luftkissentisch (luftkissentisch.js) und Wellenkanal (wellenkanal.js), dahinter lehnt eine dunkle Platte; links daneben die Luftkissenbahn (luftkissenbahn.js)
  q.ort(0, 2.12, 14.35, 0);
  q.kasten('schwarz', .69, .19, .008, 5.44, .1, .125, .1, 0, 0);
  for (const n in s) s[n].fertig(ziel);
  // Vitrine: Aushang
  haengen(ziel, 'FLUR', bildmat('assets/bilder/kaenguru.webp', 'FLUR'), 15.55, 1.6, 'W', 8.762, .5, .71, .004);
  const zettel = texturMat(leinwand(256, 360, (g, b, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, b, h); g.fillStyle = '#23508a'; g.fillRect(24, 30, 150, 14); g.fillRect(24, 56, 96, 14); g.fillStyle = '#999'; for (let i = 0; i < 12; i++) g.fillRect(24, 112 + i * 18, 130 + (i * 53) % 75, 5); }), 'FLUR'); haengen(ziel, 'FLUR', zettel, 14.85, 1.6, 'W', 8.762, .3, .42, .003);
}
