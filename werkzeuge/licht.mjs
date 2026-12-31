// Lichtrechner: verfolgt für jeden Punkt auf Wänden, Böden und Decken Strahlen
// durch die Räume (Himmel, Leuchten, mehrfache Reflexion) und schreibt das
// Ergebnis als Lichtkarte nach assets/licht/licht.png. Dieselbe Rechnung läuft
// für ein Gitter von Punkten mitten im Raum (gitter.bin): Es sagt, wie hell es an
// jedem Ort ist und woher das Licht kommt – damit werden die Möbel beleuchtet.
// Fenster und Lampengruppen, die sich einzeln schalten lassen (KANAELE in
// plan.js), werden getrennt gerechnet: licht.png enthält die Summe, anteil_a.png
// und anteil_b.png den Anteil von je drei Kanälen daran, gitter.bin alle Kanäle.
// Nach Änderungen an plan.js neu ausführen:   node werkzeuge/licht.mjs
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { RAEUME, LEUCHTEN, OBERLICHT, TREPPENLOCH, KANAELE, KANALZAHL, fensterkanal, koerper, feinteile, loecher } from '../js/plan.js';

const RASTER = .1, BODENRASTER = .05, GITTER = .2, STRAHLEN = 384, SPRUENGE = 5;
const HIMMEL = [3.4, 3.6, 3.9], GRUND = [.75, .75, .72];
const LAMPE = { pendel: { auf: 15, ab: 12 }, rund: { auf: 20, ab: 42 } }, WARM = [1, .97, .92];
// Rückstrahlung; die Bodenfarben sind abgeschwächt, so wie der Weißabgleich
// einer Kamera (und des Auges) den Farbstich im Raum ausgleicht
const FARBE = { putz: [.8, .795, .78], putzgrau: [.64, .635, .62], sichtbeton: [.47, .47, .475], beton: [.4, .405, .4], rot: [.24, .13, .12], gelb: [.42, .355, .28], rotb: [.2, .15, .13], loch: [.8, .8, .78], glatt: [.84, .83, .8], platten: [.6, .6, .57] };
const SEITEN = ['boden', 'decke', 'N', 'S', 'W', 'O'];

// ---- Flächenliste (in Haupt- und Nebenläufern gleich)
const flaechen = [], raumFl = {};
let anzahl = 0;
for (const n in RAEUME) {
  const r = RAEUME[n]; raumFl[n] = {};
  for (const s of SEITEN) {
    const quer = s === 'W' || s === 'O', liegt = s === 'boden' || s === 'decke', RA = s === 'boden' ? BODENRASTER : RASTER;
    const u0 = quer ? r.z0 : r.x0, u1 = quer ? r.z1 : r.x1, v0 = liegt ? r.z0 : 0, v1 = liegt ? r.z1 : r.h;
    const nu = Math.max(2, Math.round((u1 - u0) / RA) + 1), nv = Math.max(2, Math.round((v1 - v0) / RA) + 1);
    const farbe = liegt ? (s === 'boden' ? FARBE[r.boden === 'rot' ? 'rotb' : 'gelb'] : FARBE[r.decke]) : FARBE[r.wand[s]];
    const f = { n, s, u0, u1, v0, v1, nu, nv, ab: anzahl, farbe, loecher: liegt ? (s === 'boden' && n === 'TREPPE' ? [{ a: TREPPENLOCH.x0, b: TREPPENLOCH.x1, y0: TREPPENLOCH.z0, y1: TREPPENLOCH.z1, o: { typ: 'schacht' } }] : s === 'decke' && n === OBERLICHT.raum ? [{ a: OBERLICHT.x0, b: OBERLICHT.x1, y0: OBERLICHT.z0, y1: OBERLICHT.z1, o: { typ: 'fenster' } }] : []) : loecher(n, s) };
    raumFl[n][s] = f; flaechen.push(f); anzahl += nu * nv;
  }
}
// ---- Raumgitter: Punkte mitten im Raum
const gitter = {}; let zellen = 0;
for (const n in RAEUME) { const r = RAEUME[n], g = { n, min: [r.x0, 0, r.z0], mass: [r.x1 - r.x0, r.h, r.z1 - r.z0], ab: zellen }; g.anz = g.mass.map(l => Math.max(2, Math.round(l / GITTER) + 1)); zellen += g.anz[0] * g.anz[1] * g.anz[2]; gitter[n] = g; }
const gesamt = anzahl + zellen;
const zellort = (g, i) => { const [a, b] = g.anz, q = [i % a, Math.floor(i / a) % b, Math.floor(i / a / b)]; return q.map((v, k) => Math.min(g.min[k] + g.mass[k] - .03, Math.max(g.min[k] + .03, g.min[k] + v / (g.anz[k] - 1) * g.mass[k]))); };
const zelleBei = (g, x, y, z) => { const p = [x, y, z], q = p.map((v, k) => Math.min(g.anz[k] - 1, Math.max(0, Math.round((v - g.min[k]) / g.mass[k] * (g.anz[k] - 1))))); return g.ab + q[0] + g.anz[0] * (q[1] + g.anz[1] * q[2]); };

// ---- Körper je Raum, als Baum aus Hüllquadern geordnet
const kaesten = {}, baum = {}; for (const n in RAEUME) kaesten[n] = [];
for (const k of [...koerper(), ...feinteile()]) if (!k.hohl) kaesten[k.raum].push(k);
const huelle = l => l.reduce((h, k) => ({ x0: Math.min(h.x0, k.x0), y0: Math.min(h.y0, k.y0), z0: Math.min(h.z0, k.z0), x1: Math.max(h.x1, k.x1), y1: Math.max(h.y1, k.y1), z1: Math.max(h.z1, k.z1) }));
function ordne(l) {
  if (!l.length) return null; const h = { ...huelle(l) }; if (l.length <= 3) return { h, l };
  const c = 'xyz'.split('').map(a => [a, h[a + '1'] - h[a + '0']]).sort((p, q) => q[1] - p[1])[0][0], s = [...l].sort((p, q) => p[c + '0'] + p[c + '1'] - q[c + '0'] - q[c + '1']), m = s.length >> 1;
  return { h, a: ordne(s.slice(0, m)), b: ordne(s.slice(m)) };
}
for (const n in RAEUME) baum[n] = ordne(kaesten[n]);
function innen(n, p) { return kaesten[n].some(k => p[0] > k.x0 && p[0] < k.x1 && p[1] > k.y0 && p[1] < k.y1 && p[2] > k.z0 && p[2] < k.z1); }
let achse = 0; // Achse der zuletzt getroffenen Quaderseite
function quader(k, o, d, best) {
  let a = 1e-4, b = best, s = 0;
  let t1 = (k.x0 - o[0]) / d[0], t2 = (k.x1 - o[0]) / d[0]; if (t1 > t2) [t1, t2] = [t2, t1]; if (t1 > a) a = t1; if (t2 < b) b = t2; if (a > b) return -1;
  t1 = (k.y0 - o[1]) / d[1]; t2 = (k.y1 - o[1]) / d[1]; if (t1 > t2) [t1, t2] = [t2, t1]; if (t1 > a) { a = t1; s = 1; } if (t2 < b) b = t2; if (a > b) return -1;
  t1 = (k.z0 - o[2]) / d[2]; t2 = (k.z1 - o[2]) / d[2]; if (t1 > t2) [t1, t2] = [t2, t1]; if (t1 > a) { a = t1; s = 2; } if (t2 < b) b = t2; if (a > b) return -1;
  achse = s; return a;
}
const stapel = [];
function kastenTreffer(n, o, d, tMax, irgendeiner = false) {
  let best = tMax, r = null, ra = 0, z = 0; if (baum[n]) stapel[z++] = baum[n];
  while (z) {
    const k = stapel[--z]; if (quader(k.h, o, d, best) < 0) continue;
    if (k.l) { for (const q of k.l) { const t = quader(q, o, d, best); if (t >= 0) { best = t; r = q; ra = achse; if (irgendeiner) return [best, r, ra]; } } } else { stapel[z++] = k.a; stapel[z++] = k.b; }
  }
  return r && [best, r, ra];
}
// Ergebnis: [Ziel, Art]. Ziel >= 0: Texel (Art 1: Türblatt), -1 Himmel, -2 Grund, -3 dunkle Öffnung,
// -(10 + Zelle): Möbelstück, beleuchtet von dieser Gitterzelle; Art = Rückstrahlung (0…31) + 32 · Seite
function strahl(n, o, d) {
  o = [...o];
  for (let schritt = 0; schritt < 6; schritt++) {
    const r = RAEUME[n];
    const tx = d[0] > 0 ? (r.x1 - o[0]) / d[0] : (r.x0 - o[0]) / d[0], ty = d[1] > 0 ? (r.h - o[1]) / d[1] : -o[1] / d[1], tz = d[2] > 0 ? (r.z1 - o[2]) / d[2] : (r.z0 - o[2]) / d[2];
    const t = Math.min(tx, ty, tz), s = t === tx ? (d[0] > 0 ? 'O' : 'W') : t === ty ? (d[1] > 0 ? 'decke' : 'boden') : (d[2] > 0 ? 'S' : 'N');
    const k = kastenTreffer(n, o, d, t);
    if (k) { const e = .1, x = [0, 1, 2].map(i => o[i] + k[0] * d[i]), v = d[k[2]] > 0 ? -1 : 1; x[k[2]] += v * e; return [-10 - zelleBei(gitter[n], ...x), Math.round(k[1].r * 31) + 32 * (k[2] * 2 + (v > 0 ? 1 : 0))]; }
    const p = [o[0] + t * d[0], o[1] + t * d[1], o[2] + t * d[2]], f = raumFl[n][s];
    const u = s === 'W' || s === 'O' ? p[2] : p[0], v = s === 'boden' || s === 'decke' ? p[2] : p[1];
    const l = f.loecher.find(l => u > l.a && u < l.b && v > l.y0 && v < l.y1);
    if (!l || l.o.typ === 'tuer' || l.o.typ === 'aufzug') {
      const iu = Math.min(f.nu - 1, Math.max(0, Math.round((u - f.u0) / (f.u1 - f.u0) * (f.nu - 1)))), iv = Math.min(f.nv - 1, Math.max(0, Math.round((v - f.v0) / (f.v1 - f.v0) * (f.nv - 1))));
      return [f.ab + iv * f.nu + iu, l ? 1 : 0];
    }
    if (l.o.typ === 'schacht') return [-3, 5];
    if (l.o.typ === 'fenster') return [d[1] > -.02 ? -1 : -2, fensterkanal(n, l.o.id)];
    // offener Übergang: im Nachbarraum weiter
    let ziel = null;
    for (let e = .005; e < .5 && !ziel; e += .03) for (const m in RAEUME) { const q = RAEUME[m], x = p[0] + d[0] * e, z = p[2] + d[2] * e, y = p[1] + d[1] * e; if (m !== n && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && y > 0 && y < q.h) { ziel = m; o = [x, y, z]; break; } }
    if (!ziel) return [-3, 9];
    n = ziel;
  }
  return [-3, 9];
}
const NORM = { boden: [0, 1, 0], decke: [0, -1, 0], N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], O: [-1, 0, 0] };
function punkt(f, iu, iv) {
  const r = RAEUME[f.n], e = .012, u = Math.min(f.u1 - e, Math.max(f.u0 + e, f.u0 + iu / (f.nu - 1) * (f.u1 - f.u0))), v = Math.min(f.v1 - e, Math.max(f.v0 + e, f.v0 + iv / (f.nv - 1) * (f.v1 - f.v0)));
  return { boden: [u, e, v], decke: [u, r.h - e, v], N: [u, v, r.z0 + e], S: [u, v, r.z1 - e], W: [r.x0 + e, v, u], O: [r.x1 - e, v, u] }[f.s];
}
// N = null: Gitterpunkt, dann wird in 'sammle' die Richtung mitgeschrieben
function lampen(f, p, N, sammle) {
  const sum = new Array(KANALZAHL).fill(0);
  for (const l of LEUCHTEN) {
    // Lampen wirken im eigenen Raum und durch offene Übergänge in der Nähe
    const nah = l.raum === f.n || (['FLUR', 'GANGS', 'GANGO', 'TREPPE'].includes(l.raum) && ['FLUR', 'GANGS', 'GANGO', 'TREPPE'].includes(f.n) && Math.hypot(l.x - p[0], l.z - p[2]) < 7);
    if (!nah) continue;
    const n = l.art === 'pendel' ? 16 : 4, A = l.art === 'pendel' ? l.l * .16 / n : .16 / n;
    for (let i = 0; i < n; i++) {
      const s = l.art === 'pendel' ? (i + .5) / n * l.l - l.l / 2 : 0, w = i * Math.PI / 2 + .7;
      const q = l.art === 'pendel' ? (l.quer ? [l.x + s, l.y, l.z] : [l.x, l.y, l.z + s]) : [l.x + .13 * Math.cos(w), l.y - .05, l.z + .13 * Math.sin(w)];
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], r2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, r = Math.sqrt(r2); d[0] /= r; d[1] /= r; d[2] /= r;
      const cs = N ? d[0] * N[0] + d[1] * N[1] + d[2] * N[2] : 1; if (cs <= 0) continue;
      const auf = d[1] < 0, cl = Math.abs(d[1]);           // Punkt liegt über der Lampe?
      let e = LAMPE[l.art][auf ? 'auf' : 'ab'] * cs * (l.art === 'rund' ? .35 + .65 * cl : cl) * A / (Math.PI * Math.max(r2, .02));
      if (e < 1e-4) continue;
      if (kastenTreffer(f.n, p, d, r, true)) continue;
      sum[l.kanal] += e; if (sammle) for (let c = 0; c < 3; c++) sammle[l.kanal * 3 + c] += e * d[c];
    }
  }
  return sum;
}

// gleichmäßig verteilte Richtungen auf der Kugel, je Punkt um die Hochachse verdreht
const kugel = (k, v) => { const y = 1 - 2 * (k + .5) / STRAHLEN, s = Math.sqrt(1 - y * y), a = (k * .6180339887 + v) % 1 * 2 * Math.PI; return [s * Math.cos(a), y, s * Math.sin(a)].map(w => Math.abs(w) < 1e-7 ? 1e-7 : w); };

// Eine Reflexionsrunde für die Punkte eines Nebenläufers: von (licht, hell, dir) nach (neuL, neuH, neuD)
const farbe = new Float32Array(anzahl * 3); for (const f of flaechen) for (let i = 0; i < f.nu * f.nv; i++) farbe.set(f.farbe, (f.ab + i) * 3);
const grau = [.3, .59, .11], zahl = n => KANAELE[n]?.length || 1;
// kanal: nur dieses Fenster bzw. diese Lampengruppe leuchtet
function reflexion({ teil, teile, treffer, art, direkt, gueltig, richt, raumMittel, kanal }, [licht, hell, dir], [neuL, neuH, neuD]) {
  const vonMoebel = (h, a) => { const z = -10 - h, s = a >> 5, x = dir[z * 3 + (s >> 1)] * (s & 1 ? 1 : -1); return Math.max(hell[z] * .12, hell[z] + 2 * x) * (a & 31) / 31; }; // was ein getroffenes Möbelstück zurückwirft
  for (const f of flaechen) for (let i = f.ab; i < f.ab + f.nu * f.nv; i++) {
    if (i % teile !== teil || !gueltig[i] || kanal >= zahl(f.n)) continue; const e = [0, 0, 0], m = raumMittel[f.n];
    for (let k = i * STRAHLEN; k < (i + 1) * STRAHLEN; k++) {
      const h = treffer[k];
      if (h >= 0) { const d = art[k] ? 0 : 1; if (!gueltig[h]) for (let c = 0; c < 3; c++) e[c] += m[c] * .4; else for (let c = 0; c < 3; c++) e[c] += licht[h * 3 + c] * (d ? farbe[h * 3 + c] : [.45, .36, .24][c]); }
      else if (h === -1) { if (art[k] === kanal) for (let c = 0; c < 3; c++) e[c] += HIMMEL[c]; } else if (h === -2) { if (art[k] === kanal) for (let c = 0; c < 3; c++) e[c] += GRUND[c]; }
      else if (h === -3) for (let c = 0; c < 3; c++) e[c] += m[c] * art[k] / 31 * .7;
      else { const w = vonMoebel(h, art[k]); for (let c = 0; c < 3; c++) e[c] += w; }
    }
    for (let c = 0; c < 3; c++) neuL[i * 3 + c] = e[c] / STRAHLEN + direkt[i * KANALZAHL + kanal] * WARM[c];
  }
  for (const n in gitter) { if (kanal >= zahl(n)) continue; const g = gitter[n], m = grau[0] * raumMittel[n][0] + grau[1] * raumMittel[n][1] + grau[2] * raumMittel[n][2]; for (let i = g.ab; i < g.ab + g.anz[0] * g.anz[1] * g.anz[2]; i++) {
    const id = anzahl + i; if (id % teile !== teil || !gueltig[id]) continue; const v1 = ((id * 1597334677 + 12345) >>> 0) / 4294967296; let R = 0, x = 0, y = 0, z = 0;
    for (let k = 0; k < STRAHLEN; k++) {
      const h = treffer[id * STRAHLEN + k], a = art[id * STRAHLEN + k]; let w = 0;
      if (h >= 0) { if (!gueltig[h]) w = m * .4; else for (let c = 0; c < 3; c++) w += grau[c] * licht[h * 3 + c] * (a ? .36 : farbe[h * 3 + c]); } else if (h === -1) w = a === kanal ? HIMMEL[1] : 0; else if (h === -2) w = a === kanal ? GRUND[1] : 0; else if (h === -3) w = m * a / 31 * .7; else w = vonMoebel(h, a);
      const d = kugel(k, v1); R += w; x += w * d[0]; y += w * d[1]; z += w * d[2];
    }
    const q = (i * KANALZAHL + kanal) * 3; neuH[i] = R / STRAHLEN + direkt[id * KANALZAHL + kanal] / 4; neuD[i * 3] = x / STRAHLEN + richt[q] / 4; neuD[i * 3 + 1] = y / STRAHLEN + richt[q + 1] / 4; neuD[i * 3 + 2] = z / STRAHLEN + richt[q + 2] / 4;
  } }
}

if (!isMainThread) {
  // ein Nebenläufer rechnet jeden k-ten Texel
  const { teil, teile, trefferB, artB, direktB, gueltigB, richtB, speicherB } = workerData, speicher = speicherB.map(q => q.map(b => new Float32Array(b)));
  const treffer = new Int32Array(trefferB), art = new Uint8Array(artB), direkt = new Float32Array(direktB), gueltig = new Uint8Array(gueltigB), richt = new Float32Array(richtB);
  for (const f of flaechen) for (let i = 0; i < f.nu * f.nv; i++) {
    const id = f.ab + i; if (id % teile !== teil) continue;
    const p = punkt(f, i % f.nu, Math.floor(i / f.nu)), N = NORM[f.s];
    const l = f.loecher.some(l => { const u = f.s === 'W' || f.s === 'O' ? p[2] : p[0], v = f.s === 'boden' || f.s === 'decke' ? p[2] : p[1]; return u > l.a && u < l.b && v > l.y0 && v < l.y1; });
    if (innen(f.n, p) || (l && f.s !== 'boden')) { gueltig[id] = 0; continue; }
    gueltig[id] = 1; direkt.set(lampen(f, p, NORM[f.s]), id * KANALZAHL);
    const T = Math.abs(N[1]) > .5 ? [1, 0, 0] : [0, 1, 0], B = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]];
    const v0 = ((id * 2654435761) >>> 0) / 4294967296, v1 = ((id * 1597334677 + 12345) >>> 0) / 4294967296;
    for (let k = 0; k < STRAHLEN; k++) {
      const a = ((k + v0) / STRAHLEN) % 1, b = (k * .6180339887 + v1) % 1 * 2 * Math.PI, s = Math.sqrt(a), c = Math.sqrt(1 - a), x = s * Math.cos(b), y = s * Math.sin(b);
      const d = [T[0] * x + B[0] * y + N[0] * c, T[1] * x + B[1] * y + N[1] * c, T[2] * x + B[2] * y + N[2] * c].map(w => Math.abs(w) < 1e-7 ? 1e-7 : w);
      const [h, r] = strahl(f.n, p, d); treffer[id * STRAHLEN + k] = h; art[id * STRAHLEN + k] = r;
    }
  }
  for (const n in gitter) { const g = gitter[n]; for (let i = 0; i < g.anz[0] * g.anz[1] * g.anz[2]; i++) {
    const zi = g.ab + i, id = anzahl + zi; if (id % teile !== teil) continue; const p = zellort(g, i); if (innen(n, p)) { gueltig[id] = 0; continue; }
    const R = new Array(KANALZAHL * 3).fill(0); gueltig[id] = 1; direkt.set(lampen({ n }, p, null, R), id * KANALZAHL); richt.set(R, zi * KANALZAHL * 3);
    const v1 = ((id * 1597334677 + 12345) >>> 0) / 4294967296;
    for (let k = 0; k < STRAHLEN; k++) { const d = kugel(k, v1), [h, r] = strahl(n, p, d); treffer[id * STRAHLEN + k] = h; art[id * STRAHLEN + k] = r; }
  } }
  parentPort.postMessage(0);
  parentPort.on('message', ({ s, raumMittel, kanal }) => { reflexion({ teil, teile, treffer, art, direkt, gueltig, richt, raumMittel, kanal }, speicher[s % 2], speicher[(s + 1) % 2]); parentPort.postMessage(0); });
} else {
  const t0 = Date.now(), neu = (T, n) => new SharedArrayBuffer(T.BYTES_PER_ELEMENT * n);
  const trefferB = neu(Int32Array, gesamt * STRAHLEN), artB = neu(Uint8Array, gesamt * STRAHLEN), direktB = neu(Float32Array, gesamt * KANALZAHL), gueltigB = neu(Uint8Array, gesamt), richtB = neu(Float32Array, zellen * KANALZAHL * 3);
  const teile = Math.max(2, availableParallelism() - 4);
  const speicherB = [0, 1].map(() => [anzahl * 3, zellen, zellen * 3].map(n => neu(Float32Array, n))), speicher = speicherB.map(q => q.map(b => new Float32Array(b)));
  const laeufer = Array.from({ length: teile }, (_, teil) => new Worker(new URL(import.meta.url), { workerData: { teil, teile, trefferB, artB, direktB, gueltigB, richtB, speicherB } }));
  const alle = m => Promise.all(laeufer.map(w => new Promise((ok, nein) => { w.once('message', x => { w.off('error', nein); ok(x); }); w.once('error', nein); if (m) w.postMessage(m); })));
  await alle();
  console.log(anzahl, 'Texel,', zellen, 'Gitterpunkte,', ((Date.now() - t0) / 1000).toFixed(1), 's Strahlen');
  const treffer = new Int32Array(trefferB), art = new Uint8Array(artB), direkt = new Float32Array(direktB), gueltig = new Uint8Array(gueltigB), richt = new Float32Array(richtB);
  const raumMittel = {}, kanaele = [], gueltig0 = gueltig;
  const glaetten = (L, gueltig = gueltig0) => { // 3x3-Filter je Fläche, ungültige Punkte aus Nachbarn füllen
    const o = new Float32Array(L.length);
    for (const f of flaechen) for (let v = 0; v < f.nv; v++) for (let u = 0; u < f.nu; u++) {
      let g = 0, s = [0, 0, 0];
      for (let dv = -1; dv <= 1; dv++) for (let du = -1; du <= 1; du++) { const a = u + du, b = v + dv; if (a < 0 || b < 0 || a >= f.nu || b >= f.nv) continue; const j = f.ab + b * f.nu + a; if (!gueltig[j]) continue; const w = (du ? 1 : 2) * (dv ? 1 : 2); g += w; for (let c = 0; c < 3; c++) s[c] += w * L[j * 3 + c]; }
      const i = f.ab + v * f.nu + u; for (let c = 0; c < 3; c++) o[i * 3 + c] = g ? s[c] / g : 0;
    }
    return o;
  };
  for (let kanal = 0; kanal < KANALZAHL; kanal++) { // ein Durchgang je Lichtkanal, in allen Räumen zugleich
    let [licht, hell, dir] = speicher[0]; for (const q of speicher) for (const b of q) b.fill(0);
    for (let i = 0; i < anzahl; i++) for (let c = 0; c < 3; c++) licht[i * 3 + c] = direkt[i * KANALZAHL + kanal] * WARM[c];
    // Gitter: mittlere Helligkeit und Hauptrichtung (R0, R1), nur als Grauwert
    for (let i = 0; i < zellen; i++) { hell[i] = direkt[(anzahl + i) * KANALZAHL + kanal] / 4; for (let c = 0; c < 3; c++) dir[i * 3 + c] = richt[(i * KANALZAHL + kanal) * 3 + c] / 4; }
    for (let s = 0; s < SPRUENGE; s++) {
      // mittlere Raumhelligkeit: damit werden die Möbel beleuchtet
      for (const n in RAEUME) { const m = [0, 0, 0]; let g = 0; for (const k of SEITEN) { const f = raumFl[n][k]; for (let i = f.ab; i < f.ab + f.nu * f.nv; i++) if (gueltig[i]) { g++; for (let c = 0; c < 3; c++) m[c] += licht[i * 3 + c]; } } raumMittel[n] = m.map(x => x / g); }
      await alle({ s, raumMittel, kanal }); // die Nebenläufer rechnen von Speicher s % 2 nach (s + 1) % 2
      const [neuL, neuH, neuD] = speicher[(s + 1) % 2];
      // Gitterpunkte im Inneren von Möbeln übernehmen den Wert ihrer Nachbarn
      for (let runde = 0; runde < 6; runde++) for (const n in gitter) { const g = gitter[n], [a, b, c] = g.anz, neuG = []; for (let i = 0; i < a * b * c; i++) { if (neuH[g.ab + i]) continue; const x = i % a, y = Math.floor(i / a) % b, z = Math.floor(i / a / b); let w = 0; const s = [0, 0, 0, 0]; for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= a || Y >= b || Z >= c) continue; const j = g.ab + X + a * (Y + b * Z); if (!neuH[j]) continue; w++; s[0] += neuH[j]; for (let q = 0; q < 3; q++) s[q + 1] += neuD[j * 3 + q]; } if (w) neuG.push([g.ab + i, s.map(v => v / w)]); } for (const [j, s] of neuG) { neuH[j] = s[0]; neuD.set(s.slice(1), j * 3); } }
      licht = neuL; hell = neuH; dir = neuD;
    }
    licht = glaetten(licht); const gut = gueltig.slice(0, anzahl);
    for (let i = 0; i < anzahl; i++) if (licht[i * 3] + licht[i * 3 + 1]) gut[i] = 1;
    for (let k = 0; k < 6; k++) { const g = glaetten(licht, gut); for (let i = 0; i < anzahl; i++) if (!gut[i] && g[i * 3 + 1]) { for (let c = 0; c < 3; c++) licht[i * 3 + c] = g[i * 3 + c]; gut[i] = 1; } }
    kanaele.push({ licht, hell: hell.slice(), dir: dir.slice() });
  }
  for (const w of laeufer) w.terminate();
  const licht = new Float32Array(anzahl * 3), hell = new Float32Array(zellen); for (const k of kanaele) { for (let i = 0; i < licht.length; i++) licht[i] += k.licht[i]; for (let i = 0; i < zellen; i++) hell[i] += k.hell[i]; }
  // ---- Atlas packen (Zeilenpacker, 1 Texel Rand)
  const B = 1024; let x = 0, y = 0, zh = 0; const lage = {};
  for (const f of [...flaechen].sort((a, b) => b.nv - a.nv)) { const w = f.nu + 2, h = f.nv + 2; if (x + w > B) { x = 0; y += zh; zh = 0; } f.px = x; f.py = y; x += w; zh = Math.max(zh, h); lage[f.n + '.' + f.s] = [f.px + 1, f.py + 1, f.nu, f.nv]; }
  const H = Math.ceil((y + zh) / 4) * 4, bild = new Uint8Array(B * H * 3), anteile = [0, 1].map(() => new Uint8Array(B * H * 3)), MAX = 3;
  for (const f of flaechen) for (let v = -1; v <= f.nv; v++) for (let u = -1; u <= f.nu; u++) {
    const j = f.ab + Math.min(f.nv - 1, Math.max(0, v)) * f.nu + Math.min(f.nu - 1, Math.max(0, u)), z = ((f.py + 1 + v) * B + f.px + 1 + u) * 3;
    for (let c = 0; c < 3; c++) { const w = Math.min(1, licht[j * 3 + c] / MAX), s = w <= .0031308 ? w * 12.92 : 1.055 * w ** (1 / 2.4) - .055; bild[z + c] = Math.round(s * 255); }
    const g = kanaele.map(k => grau[0] * k.licht[j * 3] + grau[1] * k.licht[j * 3 + 1] + grau[2] * k.licht[j * 3 + 2]), summe = g.reduce((a, b) => a + b) || 1; // Anteile als Wurzel, damit kleine genau bleiben
    for (let k = 0; k < KANALZAHL; k++) anteile[k < 3 ? 0 : 1][z + k % 3] = Math.round(255 * Math.sqrt(g[k] / summe));
  }
  const stueck = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const k = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc32(k) >>> 0); return Buffer.concat([l, k, c]); };
  const schreibe = (name, bild) => { // als PNG; jede Zeile als Unterschied zur Zeile darüber, das packt sich besser
    const roh = Buffer.alloc((B * 3 + 1) * H); for (let i = 0; i < H; i++) { const o = i * (B * 3 + 1); roh[o] = 2; for (let j = 0; j < B * 3; j++) roh[o + 1 + j] = bild[i * B * 3 + j] - (i ? bild[(i - 1) * B * 3 + j] : 0); }
    const kopf = Buffer.alloc(13); kopf.writeUInt32BE(B, 0); kopf.writeUInt32BE(H, 4); kopf[8] = 8; kopf[9] = 2;
    writeFileSync(new URL('../assets/licht/' + name, import.meta.url), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stueck('IHDR', kopf), stueck('IDAT', deflateSync(roh, { level: 9 })), stueck('IEND', Buffer.alloc(0))]));
  };
  schreibe('licht.png', bild); schreibe('anteil_a.png', anteile[0]); schreibe('anteil_b.png', anteile[1]);
  // Raumgitter: Raum für Raum, darin Kanal für Kanal, je Punkt 4 Byte – Wurzel der Helligkeit, dann Richtung im Verhältnis zur Helligkeit
  const GMAX = 4, orte = {}; let ende = 0; for (const n in gitter) { orte[n] = ende; ende += zahl(n) * gitter[n].anz.reduce((a, b) => a * b); }
  const gb = new Uint8Array(ende * 4);
  for (const n in gitter) { const g = gitter[n], N = g.anz.reduce((a, b) => a * b); for (let k = 0; k < zahl(n); k++) { const { hell, dir } = kanaele[k]; for (let j = 0; j < N; j++) { const i = g.ab + j, o = (orte[n] + k * N + j) * 4; gb[o] = Math.round(255 * Math.sqrt(Math.min(1, hell[i] / GMAX))); for (let c = 0; c < 3; c++) gb[o + 1 + c] = Math.round(127.5 + 127.5 * Math.max(-1, Math.min(1, dir[i * 3 + c] / Math.max(1e-4, hell[i])))); } } }
  // Abgelegt werden je Kanal und Farbe nur die Unterschiede zum Nachbarpunkt; der Webserver packt sie dann um ein Drittel kleiner (entpacke in material.js)
  const gd = new Uint8Array(gb.length); for (const n in gitter) { const N = gitter[n].anz.reduce((a, b) => a * b); for (let k = 0; k < zahl(n); k++) { const o = (orte[n] + k * N) * 4; for (let f = 0; f < 4; f++) for (let j = 0; j < N; j++) gd[o + f * N + j] = gb[o + j * 4 + f] - (j ? gb[o + j * 4 - 4 + f] : 0); } }
  writeFileSync(new URL('../assets/licht/gitter.bin', import.meta.url), gd);
  writeFileSync(new URL('../assets/licht/licht.json', import.meta.url), JSON.stringify({ breite: B, hoehe: H, max: MAX, lage, gitter: { max: GMAX, raeume: Object.fromEntries(Object.values(gitter).map(g => [g.n, [orte[g.n], ...g.anz, zahl(g.n)]])) } }));
  for (const n in RAEUME) console.log(n.padEnd(7), SEITEN.map(s => { const f = raumFl[n][s]; let m = 0, x = 0; for (let i = f.ab; i < f.ab + f.nu * f.nv; i++) { m += licht[i * 3 + 1]; x = Math.max(x, licht[i * 3 + 1]); } return `${s} ${(m / f.nu / f.nv).toFixed(2)}/${x.toFixed(1)}`; }).join('  '));
  console.log('Atlas', B, H, ((Date.now() - t0) / 1000).toFixed(1), 's');
}
