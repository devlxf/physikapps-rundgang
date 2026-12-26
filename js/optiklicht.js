// Macht aus den gerechneten Strahlen (optik.js) sichtbares Licht auf dem Papier: schmale Bündel, die sich in Farben auffächern,
// breites Licht mit Schatten und das Bild auf einem hochgeklappten Papier.
import { buendel, lichtflaeche, leuchtbox, mische, LAMPENTIEFE, drehe } from './optik.js';

const { min, max, abs, hypot, floor, round } = Math, BREIT = .0017, klemm = (x, a, b) => min(b, max(a, x));
export const kodiere = v => klemm(v, 0, 1) ** (1 / 2.2);
export const papierrand = [-.25, -.185, .25, .185]; // x0, z0, x1, z1 um die Mitte der Scheibe
const profil = u => { u = abs(u); return u < .55 ? 1 : u > 1 ? 0 : 1 - ((u - .55) / .45) ** 2 * (3 - 2 * (u - .55) / .45); };

function bisRand(a, b, R) { // Anteil der Strecke, der noch auf dem Papier liegt
  let t = 1; for (const [i, lo, hi] of [[0, R[0], R[2]], [1, R[1], R[3]]]) { const d = b[i] - a[i]; if (d > 1e-9) t = min(t, (hi - a[i]) / d); else if (d < -1e-9) t = min(t, (lo - a[i]) / d); } return klemm(t, 0, 1);
}
// still: ohne die schwachen Nebenreflexe, die bei Linsen nur ablenken
// Quellen und Körper einer Szene → Punkte, Farben und Dreiecke für den Tisch, dazu die Farben über die Breite der Wand (linear)
export function rechneLicht({ quellen, koerper, hell = 1 }, { still = false, rand = papierrand, y = .0014, spalten = 420 } = {}) {
  const P = [], F = [], X = [], w = koerper.findIndex(k => k.stoff === 'wand'), W = w < 0 ? null : koerper[w].kanten[0], wand = w < 0 ? null : new Float32Array(spalten * 3), ecke = (x, z, c) => { P.push(x, y, z); F.push(...c); return P.length / 3 - 1; };
  const wo = p => { const dx = W.b[0] - W.a[0], dz = W.b[1] - W.a[1]; return ((p[0] - W.a[0]) * dx + (p[1] - W.a[1]) * dz) / (dx * dx + dz * dz); }, lang = W && hypot(W.b[0] - W.a[0], W.b[1] - W.a[1]);
  const streifen = G => {
    const n = G.a.length, m = L => L.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), A = m(G.a), B = m(G.b), l = hypot(B[0] - A[0], B[1] - A[1]); if (l < 1e-6) return; const d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], q = [-d[1], d[0]], ab = (p, C) => (p[0] - C[0]) * q[0] + (p[1] - C[1]) * q[1], o0 = G.a.map(p => ab(p, A)), o1 = G.b.map(p => ab(p, B)), breit = max(...o1, ...o0) - min(...o1, ...o0), frei = G.ende.every(e => e === null), T = bisRand(A, B, rand); if (T <= 0) return;
    const S = breit < 2e-4 ? (frei ? 6 : 1) : 14, m2 = breit < 2e-4 ? 6 : 30; let vor = null; for (let j = 0; j <= S; j++) {
      const t = T * j / S, o = o0.map((v, i) => v + (o1[i] - v) * t), lo = min(...o) - BREIT, hi = max(...o) + BREIT, cx = A[0] + (B[0] - A[0]) * t, cz = A[1] + (B[1] - A[1]) * t, aus = frei || T < 1 ? klemm((1 - j / S) * 4, 0, 1) : 1, reihe = [];
      for (let i = 0; i <= m2; i++) { const x = lo + (hi - lo) * i / m2, c = [0, 0, 0]; for (let k = 0; k < n; k++) { const p = profil((x - o[k]) / BREIT); if (p) for (let e = 0; e < 3; e++) c[e] += G.farbe[k][e] * p; } reihe.push(ecke(cx + q[0] * x, cz + q[1] * x, c.map(v => kodiere(v * hell) * aus))); }
      if (vor) for (let i = 0; i < m2; i++) X.push(vor[i], reihe[i], vor[i + 1], vor[i + 1], reihe[i], reihe[i + 1]); vor = reihe;
    }
    if (W) for (let k = 0; k < n; k++) if (G.ende[k] === w) { const s = wo(G.b[k]) * spalten, r = BREIT / lang * spalten; for (let i = floor(max(0, s - r)); i <= min(spalten - 1, s + r); i++) { const p = profil((i + .5 - s) / r); for (let e = 0; e < 3; e++) wand[i * 3 + e] += G.farbe[k][e] * p * 1.6; } }
  };
  const flaeche = (strahlen, filter, lampe) => {
    const schirme = koerper.filter(k => k.stoff === 'filter').map(k => ({ x: k.ort[0], f: k.filter })).sort((a, b) => a.x - b.x), K = schirme.length ? koerper.map(k => k.stoff === 'filter' ? { ...k, kanten: [] } : k) : koerper, V = lichtflaeche(strahlen, K, filter, .45), ab = p => lampe ? min(1.25, .1 / max(.05, hypot(p[0] - lampe[0], p[1] - lampe[1]))) : 1;
    for (const v of V) { const teile = []; if (schirme.length) { let f = [filter], x0 = v.a0[0]; for (const S of [...schirme, { x: Infinity }]) { const x1 = min(S.x, v.b0[0]); if (x1 > x0) teile.push([(x0 - v.a0[0]) / (v.b0[0] - v.a0[0]), (x1 - v.a0[0]) / (v.b0[0] - v.a0[0]), mische(...f)]); x0 = max(x0, x1); f = [...f, S.f]; } } else teile.push([0, 1, v.farbe]);
      const T = min(bisRand(v.a0, v.b0, rand), bisRand(v.a1, v.b1, rand)); for (const [t0, t1, f] of teile) { const e = min(t1, T); if (e <= t0) continue; const n = lampe ? 5 : 1; let vor = null; for (let j = 0; j <= n; j++) { const t = t0 + (e - t0) * j / n, p = [0, 1].map(i => v.a0[i] + (v.b0[i] - v.a0[i]) * t), q = [0, 1].map(i => v.a1[i] + (v.b1[i] - v.a1[i]) * t), aus = v.ende === null || T < 1 ? klemm((1 - t) * 5, 0, 1) : 1, r = [ecke(...p, f.map(c => kodiere(c * v.I[0] * ab(p) * .3 * hell) * aus * .8)), ecke(...q, f.map(c => kodiere(c * v.I[1] * ab(q) * .3 * hell) * aus * .8))]; if (vor) X.push(vor[0], r[0], vor[1], vor[1], r[0], r[1]); vor = r; } }
      if (W && v.ende === w) { const s0 = wo(v.b0) * spalten, s1 = wo(v.b1) * spalten, a = min(s0, s1), b = max(s0, s1), f = teile.at(-1)[2], k = v.I[0] * ab(v.b0) * .75 * hell; for (let i = max(0, floor(a)); i <= min(spalten - 1, floor(b)); i++) { const teil = klemm(min(b, i + 1) - max(a, i), 0, 1); for (let e = 0; e < 3; e++) wand[i * 3 + e] += f[e] * k * teil; } }
    }
  };
  for (const q of quellen) {
    const lampe = q.seite === 'lampe' ? (d => [q.x + d[0], q.z + d[1]])(drehe(-LAMPENTIEFE, 0, q.w)) : null;
    if (!q.aus) { const f = i => Array.isArray(q.filter) ? q.filter[i] : q.filter || 'ohne', L = leuchtbox({ ...q, filter: 'ohne' }, q.dicht || 90); if (q.blende === 0) flaeche(L.filter((_, i) => !q.schmal || abs(i / (L.length - 1) - .5) * .046 <= q.schmal / 2), f(0), lampe); else L.forEach((s, i) => { for (const G of buendel({ ...s, filter: f(i) }, koerper, .45)) if (!still || !G.key.includes('r')) streifen(G); }); }
    if (q.seitlich) { let L = []; for (const s of [...q.seitlich, null]) { if (s) { L.push(s); continue; } if (L.length > 1) flaeche(L, L[0].filter || 'ohne', L[0].filter ? null : lampe); L = []; } }
  }
  return { punkte: P, farben: F, index: X, wand };
}
// Bleistiftstriche als flache Bänder; linien: [{ p: [[x, z]…], strich, dick (mm) }]
export function striche(linien, y = .0012) {
  const P = [], X = []; for (const L of linien) { const d = (L.dick || .8) / 2000; for (let i = 0; i + 1 < L.p.length; i++) { const [a, b] = [L.p[i], L.p[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue; const n = L.strich ? max(1, round(l / .006)) : 1, e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let j = 0; j < n; j++) { const t0 = j / n * l, t1 = (j + (L.strich ? .6 : 1)) / n * l, k = P.length / 3; for (const [t, s] of [[t0, -d], [t0, d], [t1, -d], [t1, d]]) P.push(a[0] + e[0] * t - e[1] * s, y, a[1] + e[1] * t + e[0] * s); X.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } }
  return { punkte: P, index: X };
}
