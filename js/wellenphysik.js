// Rechenkern des Wasserwellenkanals, übernommen aus den PhysikApps-Simulationen
// (S070, Option „Wasserwellenkanal“). Gerät: 3B Scientific 1000807.
//
// Das Wasser ist ein Netz aus drei schmalen Kanälen: zwei Teilkanäle mit je einem
// Tauchkörper, die nach 30 cm in den langen Kanal münden. Seine Eigenformen
// werden einmal berechnet. Jede schwingt für sich, mit der genauen Beziehung für
// Schwerewellen endlicher Tiefe: ω² = g·κ·tanh(κ·h). Deshalb stimmen Wellenlänge
// und Geschwindigkeit bei jeder Frequenz und jedem Wasserstand.
// x zählt in Metern von der Stirnwand am Motor.
export const WK = {
  laenge: 1.44, breite: .14, wandHoehe: .23, tiefe: .15, glas: .006, wand: .006, xTrenn: .30, teilBreite: .067, xVlies: .205, absorber: .40, g: 9.81, dx: .01, kappaMax: 75,
  xWelle: .062, yWelle: .33, exzenter: .010, stange: .10, gelenk: .008, keilL: .10, keilH: .13, keilB: .058, keilX0: .012, zTeil: .0365, uAnlauf: 1.2, hzJeVolt: .25, uMax: 12,
};
export const frequenzBei = u => Math.max(0, (u - WK.uAnlauf) * WK.hzJeVolt), spannungFuer = f => f / WK.hzJeVolt + WK.uAnlauf;
// Kreiswellenzahl zur Kreisfrequenz bei der Tiefe h (Newton-Verfahren)
export function wellenzahl(om, h = WK.tiefe) { if (om <= 0) return 0; const g = WK.g; let k = Math.max(om * om / g, om / Math.sqrt(g * h)); for (let i = 0; i < 40; i++) { const t = Math.tanh(k * h), n = k - (g * k * t - om * om) / (g * t + g * k * h * (1 - t * t)); if (Math.abs(n - k) < 1e-12 * k) return n; k = n <= 0 ? k / 2 : n; } return k; }
export const tempo = (f, h) => 2 * Math.PI * f / wellenzahl(2 * Math.PI * f, h);
const eigendaempfung = om => { const w = om / (4 * Math.PI); return .045 + .03 * w * w; };
const profilEnde = x => { const s = Math.min(1, Math.max(0, (x - WK.laenge + WK.absorber) / (WK.absorber - .04))); return s * s * (3 - 2 * s); };
const profilVlies = x => Math.exp(-(((x - WK.xVlies) / .012) ** 2) / 2);
const profilQuelle = x => { const b = WK.keilX0 + .08; if (x < 0 || x > b) return 0; const u = x / b; return Math.sin(Math.PI * u) ** 2 + .15 * (1 - u); };

// ---------------------------------------------------------------- Eigenformen
export const bahnen = { vorn: [], hinten: [], haupt: [] };   // Knoten je Bahn nach wachsendem x
let M = null;
export function moden() {
  if (M) return M; const { dx, breite: b, teilBreite: b1, laenge: L, xTrenn } = WK, xs = [], art = [], kanten = [], knoten = (x, a) => { xs.push(x); art.push(a); return xs.length - 1; }, j = knoten(xTrenn, 2);
  const kette = (a, xa, xe, w, anfang, ende) => { const n = Math.round((xe - xa) / dx), l = []; for (let k = 0; k <= n; k++) l.push(k === 0 && anfang !== undefined ? anfang : k === n && ende !== undefined ? ende : knoten(xa + k * dx, a)); for (let k = 0; k < n; k++) kanten.push([l[k], l[k + 1], w]); return l; };
  bahnen.haupt = kette(2, xTrenn, L, b, j); bahnen.vorn = kette(0, 0, xTrenn, b1, undefined, j); bahnen.hinten = kette(1, 0, xTrenn, b1, undefined, j);
  const n = xs.length, A = new Float64Array(n), S = new Float64Array(n * n), d = new Float64Array(n), breite = i => art[i] === 2 ? b : b1; for (const [p, q, w] of kanten) { A[p] += w * dx / 2; A[q] += w * dx / 2; }
  for (const [p, q, w] of kanten) { const k = w / dx, a = -k / Math.sqrt(A[p] * A[q]); S[p * n + p] += k / A[p]; S[q * n + q] += k / A[q]; S[p * n + q] += a; S[q * n + p] += a; } eigen(S, d, n);
  // Moden bis κ_max; der Fehler des Gitters wird mit der genauen Formel der Kette zurückgerechnet
  const kap = []; for (let k = 0; k < n; k++) { const x = d[k] > 1e-6 ? 2 / dx * Math.asin(Math.min(1, Math.sqrt(d[k]) * dx / 2)) : 0; if (x > WK.kappaMax) break; kap.push(x); } const m = kap.length, psi = new Float64Array(m * n), dpsi = new Float64Array(m * n);
  for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) psi[k * n + i] = S[i * n + k] / Math.sqrt(A[i]);
  const H = bahnen.haupt; for (let k = 0; k < m; k++) for (let q = 0; q < H.length - 1; q++) { const v = i => psi[k * n + H[i]]; dpsi[k * n + H[q]] = q ? (v(q + 1) - v(q - 1)) / (2 * dx) : (v(1) - v(0)) / dx; }
  const quelle = [0, 1].map(a => { const w = xs.map((x, i) => art[i] === a ? profilQuelle(x) : 0), s = w.reduce((t, v, i) => t + v * A[i] / breite(i), 0); return Float64Array.from({ length: m }, (_, k) => w.reduce((t, v, i) => v ? t + A[i] / breite(i) * v / s * psi[k * n + i] : t, 0)); });
  const matrix = f => { const D = new Float64Array(m * m), w = xs.map((x, i) => A[i] * f(i)); for (let k = 0; k < m; k++) for (let l = k; l < m; l++) { let s = 0; for (let i = 0; i < n; i++) if (w[i]) s += w[i] * psi[k * n + i] * psi[l * n + i]; D[k * m + l] = D[l * m + k] = s; } return D; };
  return M = { n, m, x: xs, psi, dpsi, kappa: kap, quelle, dEnde: matrix(i => art[i] === 2 ? 7 * profilEnde(xs[i]) : 0), dVlies: matrix(i => art[i] !== 2 ? 2.5 * profilVlies(xs[i]) : 0) };
}
// Eigenwerte und -vektoren einer symmetrischen Matrix (Householder und QL, nach tred2/tql2 von Bowdler, Martin, Reinsch, Wilkinson)
function eigen(a, d, n) {
  const e = new Float64Array(n), { abs, sqrt, max, hypot } = Math; for (let j = 0; j < n; j++) d[j] = a[(n - 1) * n + j];
  for (let i = n - 1; i > 0; i--) {
    let s = 0, h = 0; for (let k = 0; k < i; k++) s += abs(d[k]);
    if (s === 0) { e[i] = d[i - 1]; for (let j = 0; j < i; j++) { d[j] = a[(i - 1) * n + j]; a[i * n + j] = 0; a[j * n + i] = 0; } } else {
      for (let k = 0; k < i; k++) { d[k] /= s; h += d[k] * d[k]; } let f = d[i - 1], g = sqrt(h); if (f > 0) g = -g; e[i] = s * g; h -= f * g; d[i - 1] = f - g; for (let j = 0; j < i; j++) e[j] = 0;
      for (let j = 0; j < i; j++) { f = d[j]; a[j * n + i] = f; g = e[j] + a[j * n + j] * f; for (let k = j + 1; k < i; k++) { g += a[k * n + j] * d[k]; e[k] += a[k * n + j] * f; } e[j] = g; }
      f = 0; for (let j = 0; j < i; j++) { e[j] /= h; f += e[j] * d[j]; } const q = f / (h + h); for (let j = 0; j < i; j++) e[j] -= q * d[j];
      for (let j = 0; j < i; j++) { f = d[j]; g = e[j]; for (let k = j; k < i; k++) a[k * n + j] -= f * e[k] + g * d[k]; d[j] = a[(i - 1) * n + j]; a[i * n + j] = 0; }
    } d[i] = h;
  }
  for (let i = 0; i < n - 1; i++) { a[(n - 1) * n + i] = a[i * n + i]; a[i * n + i] = 1; const h = d[i + 1]; if (h !== 0) { for (let k = 0; k <= i; k++) d[k] = a[k * n + i + 1] / h; for (let j = 0; j <= i; j++) { let g = 0; for (let k = 0; k <= i; k++) g += a[k * n + i + 1] * a[k * n + j]; for (let k = 0; k <= i; k++) a[k * n + j] -= g * d[k]; } } for (let k = 0; k <= i; k++) a[k * n + i + 1] = 0; }
  for (let j = 0; j < n; j++) { d[j] = a[(n - 1) * n + j]; a[(n - 1) * n + j] = 0; } a[n * n - 1] = 1; for (let i = 1; i < n; i++) e[i - 1] = e[i]; e[n - 1] = 0;
  let f = 0, t = 0; for (let l = 0; l < n; l++) {
    t = max(t, abs(d[l]) + abs(e[l])); let m = l; while (m < n && abs(e[m]) > 2.22e-16 * t) m++; let z = 0;
    if (m > l) do {
      z++; let g = d[l], p = (d[l + 1] - g) / (2 * e[l]), r = hypot(p, 1); if (p < 0) r = -r; d[l] = e[l] / (p + r); d[l + 1] = e[l] * (p + r); const dl = d[l + 1]; let h = g - d[l]; for (let i = l + 2; i < n; i++) d[i] -= h; f += h; p = d[m]; let c = 1, c2 = 1, c3 = 1, s = 0, s2 = 0; const el = e[l + 1];
      for (let i = m - 1; i >= l; i--) { c3 = c2; c2 = c; s2 = s; g = c * e[i]; h = c * p; r = hypot(p, e[i]); e[i + 1] = s * r; s = e[i] / r; c = p / r; p = c * d[i] - s * g; d[i + 1] = h + s * (c * g + s * d[i]); for (let k = 0; k < n; k++) { const q = k * n + i; h = a[q + 1]; a[q + 1] = s * a[q] + c * h; a[q] = c * a[q] - s * h; } }
      p = -s * s2 * c3 * el * e[l] / dl; e[l] = s * p; d[l] = c * p;
    } while (abs(e[l]) > 2.22e-16 * t && z < 60); d[l] += f; e[l] = 0;
  }
  for (let i = 0; i < n - 1; i++) { let k = i; for (let j = i + 1; j < n; j++) if (d[j] < d[k]) k = j; if (k !== i) { [d[i], d[k]] = [d[k], d[i]]; for (let j = 0; j < n; j++) { const q = j * n; [a[q + i], a[q + k]] = [a[q + k], a[q + i]]; } } }
}

// ---------------------------------------------------------------- Wasser: Auslenkung a und Potential p je Eigenform
const TAUCHTIEF = WK.tiefe - (WK.yWelle - WK.stange - WK.gelenk - WK.keilH), FLAECHE = WK.keilB * WK.keilL / WK.keilH; // Eintauchtiefe der Keilspitze bei 15 cm Wasser
export class Wasser {
  constructor() { const m = moden(); this.M = m; this.a = new Float64Array(m.m); this.p = new Float64Array(m.m); this.ta = new Float64Array(m.m); this.tp = new Float64Array(m.m); this.h = 0; this.eta = new Float32Array(m.n); this.setzeTiefe(WK.tiefe); }
  setzeTiefe(h) { if (Math.abs(h - this.h) < 1e-5) return; this.h = h; this.lambda = this.M.kappa.map(k => k * Math.tanh(k * h)); this.omega = this.lambda.map(l => Math.sqrt(WK.g * l)); this.dt = 0; }
  ruhe() { this.a.fill(0); this.p.fill(0); }
  // Volumen, das ein Tauchkörper beim Kurbelwinkel w verdrängt, um die Mittellage linearisiert (Kreuzschleife: reine Sinusbewegung)
  volumen(w) { return -FLAECHE * Math.max(0, TAUCHTIEF + this.h - WK.tiefe) * WK.exzenter * Math.sin(w); }
  schritt(dt, dV1, dV2, ende, vlies) {
    const { m, quelle: [q1, q2], dEnde: E, dVlies: V } = this.M, { a, p, ta, tp } = this;
    if (this.dt !== dt) { this.dt = dt; this.c = this.omega.map(w => Math.cos(w * dt)); this.r1 = this.omega.map((w, k) => w < 1e-9 ? 0 : this.lambda[k] / w * Math.sin(w * dt)); this.r2 = this.omega.map(w => w < 1e-9 ? 0 : WK.g / w * Math.sin(w * dt)); this.d = this.omega.map(w => Math.exp(-2 * eigendaempfung(w) * dt)); }
    if (dV1 || dV2) for (let k = 0; k < m; k++) a[k] += q1[k] * dV1 + q2[k] * dV2;
    if (ende || vlies) { for (let k = 0, z = 0; k < m; k++) { let x = 0, y = 0, v = 0; for (let l = 0; l < m; l++, z++) { x += E[z] * a[l]; y += E[z] * p[l]; v += V[z] * p[l]; } ta[k] = x * ende; tp[k] = y * ende + v * vlies; } for (let k = 0; k < m; k++) { a[k] -= dt * ta[k]; p[k] -= dt * tp[k]; } }
    for (let k = 0; k < m; k++) { if (!this.r2[k]) { p[k] = 0; continue; } const P = p[k] * this.d[k], A = a[k]; a[k] = A * this.c[k] + this.r1[k] * P; p[k] = P * this.c[k] - this.r2[k] * A; }
  }
  feld() { const { n, m, psi } = this.M, e = this.eta; e.fill(0); for (let k = 0; k < m; k++) { const A = this.a[k], z = k * n; for (let i = 0; i < n; i++) e[i] += A * psi[z + i]; } return e; }
  stelle(x) { const H = bahnen.haupt, q = Math.min(H.length - 1.0001, Math.max(0, (x - WK.xTrenn) / WK.dx)), i = Math.floor(q); return [H[i], H[i + 1], q - i]; }
  hoeheBei(x) { const [i, j, t] = this.stelle(x); return this.eta[i] * (1 - t) + this.eta[j] * t; }       // nach feld()
  stromBei(x) { const [i, j, t] = this.stelle(x), { n, m, dpsi } = this.M; let u = 0; for (let k = 0; k < m; k++) u += this.p[k] * (dpsi[k * n + i] * (1 - t) + dpsi[k * n + j] * t); return u; } // waagrechte Geschwindigkeit an der Oberfläche
  get energie() { let e = 0; for (let k = 0; k < this.M.m; k++) e += WK.g * this.a[k] ** 2 + this.lambda[k] * this.p[k] ** 2; return e / 2; }
}
