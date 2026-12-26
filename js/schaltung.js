// Rechnet Stromkreise durch: Knotenpotentialverfahren in kleinen Zeitschritten, bei
// gekrümmten Kennlinien mit Newton-Schritten. Braucht weder Bild noch Browser, damit
// werkzeuge/pruefe_elektrik.mjs die Schaltungen aus elektrikversuche.js nachrechnen kann.
//
// Jedes Bauteil ist ein Objekt mit art, Knoten a und b (Nummern) und seinen Werten. Nach jedem
// Schritt stehen darin die Spannung u (von a nach b) und die Stromstärke i (von a nach b durch das Teil).
//   R        Widerstand R
//   quelle   Netzgerät oder Batterie: a = Pluspol. U (Zahl) oder U(t), Ri, imax (Strombegrenzung). i > 0: liefert Strom
//   lampe    Un, In, dazu die Fadentemperatur T (K)
//   diode    Is, nVt, Rs, dazu iz (Fotostrom) und z: true für die Z-Diode
//   npn      a = Kollektor, b = Emitter, c = Basis; beta
//   C        Kapazität C, uC = Spannung am Kondensator
//   L        Induktivität L, Wicklungswiderstand R, iL = Strom
//   trafo    a, b = Primärspule, c, d = Sekundärspule: L1, L2, k, R1, R2
//   schalter zu: true oder false
//   heiss    Heißleiter oder Kaltleiter: r(T), G (W/K), K (J/K), T, waerme (W von außen)
//   glimm    Glimmlampe, hell = Helligkeit
//   motor    R, kphi, J, reib, last, w (Drehzahl in 1/s)
const { exp, log, sqrt, abs, min, max } = Math, GMIN = 1e-9, ZU = .004, T0 = 293;
export const LAMPEN = { '1,5 V / 0,15 A': [1.5, .15], '3,5 V / 0,2 A': [3.5, .2], '4 V / 0,04 A': [4, .04], '6 V / 0,5 A': [6, .5], '12 V / 0,1 A': [12, .1] };
const EXPO = 1.2, TN = 2500; // Widerstand des Fadens ~ T^1,2; Temperatur bei Nennspannung
export const lampenwiderstand = q => q.Un / q.In * (q.T / TN) ** EXPO;
// Übliche Kennlinien, angepasst an die Werte, die sich an solchen Bausteinen messen lassen
export const DIODEN = {
  '1N4007': { Is: 2.9e-9, nVt: .0447, Rs: .05 }, 'ZF 4,7': { Is: 1.2e-12, nVt: .0335, Rs: .4, z: true }, rot: { Is: 9.4e-19, nVt: .046, Rs: 1 },
  solar: { Is: 6e-8, nVt: .0395, Rs: .9, Rp: 400 }, foto: { Is: 2.2e-10, nVt: .0405, Rs: 5, Rp: 1.2e6 },
};
const durchbruch = u => { const e = exp(min((u - 4.7) / .1, 60)), f = exp(min((u - 3.9) / .55, 60)); return [.0125 * e + .0006 * f, .125 * e + .0006 / .55 * f]; }; // Strom und Leitwert der Z-Diode in Sperrrichtung

export class Schaltung {
  t = 0; dt = 1e-3; schlecht = 0;
  constructor(teile, knoten) { this.teile = teile; this.n = knoten; this.v = new Float64Array(knoten); this.A = new Float64Array(knoten * knoten); this.b = new Float64Array(knoten); for (const q of teile) this.beginne(q); }
  beginne(q) { q.u = q.i = 0; if (q.art === 'lampe') q.T ??= T0; if (q.art === 'heiss') q.T ??= T0; if (q.art === 'C') q.uC ??= 0; if (q.art === 'L') q.iL ??= 0; if (q.art === 'trafo') { q.i1 ??= 0; q.i2 ??= 0; } if (q.art === 'motor') q.w ??= 0; if (q.art === 'diode') q.v0 = 0; if (q.art === 'npn') q.v1 = q.v2 = 0; }
  g(a, b, G, I = 0) { // Leitwert G zwischen a und b, dazu eine Stromquelle I von a nach b
    const { A, b: B, n } = this; if (a >= 0) { A[a * n + a] += G; B[a] -= I; if (b >= 0) A[a * n + b] -= G; } if (b >= 0) { A[b * n + b] += G; B[b] += I; if (a >= 0) A[b * n + a] -= G; }
  }
  steil(aus, ein, von, zu, G) { const { A, n } = this; A[aus * n + von] += G; A[aus * n + zu] -= G; A[ein * n + von] -= G; A[ein * n + zu] += G; } // Strom aus → ein hängt an der Spannung von → zu
  setzeEin(q, dt) {
    const v = this.v; switch (q.art) {
      case 'R': this.g(q.a, q.b, 1 / max(q.R, 1e-4)); break;
      case 'schalter': this.g(q.a, q.b, q.zu ? 1 / ZU : 1e-10); break;
      case 'lampe': this.g(q.a, q.b, q.kaputt ? 1e-10 : 1 / lampenwiderstand(q)); break;
      case 'heiss': this.g(q.a, q.b, q.kaputt ? 1e-10 : 1 / q.r(q.T)); break;
      case 'glimm': { const u = v[q.a] - v[q.b]; q.an = abs(u) > (q.an ? 58 : 72); if (q.an) this.g(q.a, q.b, 1 / 400, -Math.sign(u) * 55 / 400); else this.g(q.a, q.b, 1e-9); break; } // zündet bei etwa 70 V
      case 'quelle': { // Kennlinie u = U − Ri · I; ab imax fällt sie steil
        const U = q.U0, u = v[q.a] - v[q.b], I = (U - u) / q.Ri, M = q.imax ?? 1e9; if (q.aus) { this.g(q.a, q.b, 1e-10); break; }
        if (abs(I) <= M || I * U < 0) this.g(q.a, q.b, 1 / q.Ri, -U / q.Ri); else { const s = Math.sign(I), W = 500; this.g(q.a, q.b, 1 / W, -(s * M + (U - s * q.Ri * M) / W)); } break;
      }
      case 'diode': {
        const neu = v[q.a] - v[q.b] - (q.lin ? q.Rs * (q.lin[0] * (v[q.a] - v[q.b]) + q.lin[1]) : 0); let u = neu; const krit = q.nVt * log(q.nVt / (sqrt(2) * q.Is)); if (u > krit && abs(u - q.v0) > 2 * q.nVt) u = q.v0 > 0 ? (1 + (u - q.v0) / q.nVt > 0 ? q.v0 + q.nVt * log(1 + (u - q.v0) / q.nVt) : krit) : q.nVt * log(max(u / q.nVt, 1e-9)); if (q.z && u < -4.6 && u < q.v0 - .12) u = max(u, min(q.v0, -4.6) - .12); q.schwankt = max(abs(u - neu), abs(u - q.v0) * (q.Rs > .1 ? 1 : 0)); q.v0 = u;
        const e = exp(min(u / q.nVt, 90)); let I = q.Is * (e - 1), G = q.Is / q.nVt * e + 1e-10; if (q.z && u < 0) { const [i, g] = durchbruch(-u); I -= i; G += g; } if (q.Rp) { I += u / q.Rp; G += 1 / q.Rp; } if (q.iz) I -= q.iz; const f = 1 / (1 + q.Rs * G); this.g(q.a, q.b, G * f, (I - G * u) * f); q.lin = [G * f, (I - G * u) * f]; break;
      }
      case 'npn': {
        const Vt = .0259 * 1.02, Is = 9e-14, bF = q.beta || 400, bR = 6, VA = 45, grenz = (u, a) => { const k = .62; if (u > k && u - a > 2 * Vt) return a > 0 ? a + Vt * log(1 + (u - a) / Vt) : k; return u; };
        const be0 = v[q.c] - v[q.b], bc0 = v[q.c] - v[q.a], be = grenz(be0, q.v1), bc = grenz(bc0, q.v2); q.schwankt = abs(be - be0) + abs(bc - bc0); q.v1 = be; q.v2 = bc;
        const eF = Is * exp(min(be / Vt, 80)), eR = Is * exp(min(bc / Vt, 80)), E = 1 + max(0, be - bc) / VA, gF = eF / Vt, gR = eR / Vt, It = (eF - eR) * E, gm = gF * E, go = gR * E + (be > bc ? (eF - eR) / VA : 0), Ib1 = (eF - Is) / bF, Ib2 = (eR - Is) / bR;
        this.steil(q.a, q.b, q.c, q.b, gm + (be > bc ? (eF - eR) / VA : 0)); this.steil(q.a, q.b, q.c, q.a, -go); const rest = It - (gm + (be > bc ? (eF - eR) / VA : 0)) * be + go * bc; this.b[q.a] -= rest; this.b[q.b] += rest;
        this.g(q.c, q.b, gF / bF + 1e-10, Ib1 - gF / bF * be); this.g(q.c, q.a, gR / bR + 1e-10, Ib2 - gR / bR * bc); break;
      }
      case 'C': { const G = q.C / dt; this.g(q.a, q.b, G + 1e-9, -G * q.uC); break; }
      case 'L': { const X = q.L / dt, G = 1 / (X + q.R); this.g(q.a, q.b, G, q.iL * X * G); break; }
      case 'trafo': { // zwei gekoppelte Spulen
        const M = q.k * sqrt(q.L1 * q.L2), a = q.R1 + q.L1 / dt, d = q.R2 + q.L2 / dt, m = M / dt, D = a * d - m * m, h1 = (q.L1 * q.i1 + M * q.i2) / dt, h2 = (q.L2 * q.i2 + M * q.i1) / dt, I1 = (d * h1 - m * h2) / D, I2 = (a * h2 - m * h1) / D;
        this.g(q.a, q.b, d / D, I1); this.g(q.c, q.d, a / D, I2); this.steil(q.a, q.b, q.c, q.d, -m / D); this.steil(q.c, q.d, q.a, q.b, -m / D); break;
      }
      case 'motor': this.g(q.a, q.b, 1 / q.R, -q.kphi * q.w / q.R); break;
    }
  }
  loese() { // Gauß mit Spaltenpivot; Knoten 0 liegt auf null
    const { A, b, n } = this, x = this.x ||= new Float64Array(n); for (let i = 0; i < n; i++) A[i * n + i] += GMIN; for (let j = 0; j < n; j++) A[j] = j ? 0 : 1; b[0] = 0;
    for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs(A[r * n + i]) > abs(A[p * n + i])) p = r; if (p !== i) { for (let c = i; c < n; c++) { const t = A[i * n + c]; A[i * n + c] = A[p * n + c]; A[p * n + c] = t; } const t = b[i]; b[i] = b[p]; b[p] = t; } const d = A[i * n + i]; for (let r = i + 1; r < n; r++) { const f = A[r * n + i] / d; if (f) { for (let c = i; c < n; c++) A[r * n + c] -= f * A[i * n + c]; b[r] -= f * b[i]; } } }
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i * n + c] * x[c]; x[i] = s / A[i * n + i]; } return x;
  }
  schritt(dt = this.dt) {
    this.t += dt; for (const q of this.teile) if (q.art === 'quelle') q.U0 = typeof q.U === 'function' ? q.U(this.t) : q.U;
    let d = 1; for (let k = 0; k < 80 && d > 3e-6; k++) { this.A.fill(0); this.b.fill(0); for (const q of this.teile) this.setzeEin(q, dt); const x = this.loese(); d = 0; for (let i = 0; i < this.n; i++) { d = max(d, abs(x[i] - this.v[i])); this.v[i] = x[i]; } for (const q of this.teile) if (q.schwankt > 1e-5) d = max(d, q.schwankt); }
    if (d > 1e-3) this.schlecht++; for (const q of this.teile) this.merke(q, dt);
  }
  merke(q, dt) {
    const v = this.v, u = q.u = v[q.a] - v[q.b]; switch (q.art) {
      case 'R': q.i = u / max(q.R, 1e-4); break; case 'schalter': q.i = q.zu ? u / ZU : 0; break;
      case 'quelle': { const I = q.aus ? 0 : (q.U0 - u) / q.Ri, M = q.imax ?? 1e9; q.begrenzt = !q.aus && abs(I) > M && I * q.U0 > 0; q.i = q.begrenzt ? Math.sign(I) * M : I; break; }
      case 'lampe': { // Faden: elektrische Leistung gegen Strahlung und etwas Wärmeleitung
        q.i = q.kaputt ? 0 : u / lampenwiderstand(q); const Pn = q.Un * q.In, K = Pn * .035 / 1000 * (1 + q.In * 2), ab = T => Pn * (.93 * ((T / TN) ** 4 - (T0 / TN) ** 4) + .07 * (T - T0) / (TN - T0)), n = max(1, Math.ceil(dt / .002)); for (let i = 0; i < n; i++) { const P = q.kaputt ? 0 : u * u / lampenwiderstand(q); q.T = min(max(T0, q.T + (P - ab(q.T)) * dt / n / K), 3900); } if (q.T > 3300 && !q.kaputt) q.kaputt = true; q.hell = max(0, (q.T - 900) / (TN - 900)) ** 3; break;
      }
      case 'glimm': q.i = q.an ? (u - Math.sign(u) * 55) / 400 : 0; q.hell = max(abs(q.i) / .02, (q.hell || 0) * exp(-dt / .09)); if (q.hell < .004) q.hell = 0; break; // Nachleuchten: das Auge ist träge
      case 'heiss': { q.i = q.kaputt ? 0 : u / q.r(q.T); const P = u * q.i + (q.waerme || 0), n = max(1, Math.ceil(dt / .05)); for (let i = 0; i < n; i++) q.T += (P - (q.G + (q.finger || 0)) * (q.T - T0) + (q.finger || 0) * 13) * dt / n / q.K; break; }
      case 'diode': q.i = q.lin[0] * u + q.lin[1]; break;
      case 'npn': { const Vt = .0259 * 1.02, Is = 9e-14, be = v[q.c] - v[q.b], bc = v[q.c] - v[q.a], eF = Is * exp(min(be / Vt, 80)), eR = Is * exp(min(bc / Vt, 80)); q.ib = (eF - Is) / (q.beta || 400) + (eR - Is) / 6; q.i = (eF - eR) * (1 + max(0, be - bc) / 45) - (eR - Is) / 6; q.ube = be; break; }
      case 'C': q.i = q.C / dt * (u - q.uC); q.uC = u; break; case 'L': q.iL = q.i = (u + q.iL * q.L / dt) / (q.L / dt + q.R); break;
      case 'trafo': { const M = q.k * sqrt(q.L1 * q.L2), a = q.R1 + q.L1 / dt, e = q.R2 + q.L2 / dt, m = M / dt, D = a * e - m * m, p = u + (q.L1 * q.i1 + M * q.i2) / dt, s = (q.u2 = v[q.c] - v[q.d]) + (q.L2 * q.i2 + M * q.i1) / dt; q.i1 = q.i = (e * p - m * s) / D; q.i2 = (a * s - m * p) / D; break; }
      case 'motor': { q.i = (u - q.kphi * q.w) / q.R; const M = q.kphi * q.i, r = q.reib + (q.last || 0) + (q.lueft || 0) * abs(q.w), n = q.w + (M - (abs(q.w) > .5 ? Math.sign(q.w) * r : Math.sign(M) * min(abs(M), r))) * dt / q.J; q.w = q.w * n < 0 && abs(M) < r ? 0 : n; break; }
    }
  }
  laufe(T, dt = this.dt) { const n = max(1, Math.round(T / dt)); for (let i = 0; i < n; i++) this.schritt(dt); return this; }
}

// Messgerät: sammelt eine kurze Zeit lang und zeigt Mittelwert (−) oder Effektivwert (~)
export class Messwerk {
  summe = 0; quadrat = 0; zeit = 0; mittel = 0; eff = 0;
  nimm(x, dt) { this.summe += x * dt; this.quadrat += x * x * dt; this.zeit += dt; }
  lies() { if (this.zeit > 0) { this.mittel = this.summe / this.zeit; this.eff = sqrt(max(0, this.quadrat / this.zeit - this.mittel ** 2)); this.summe = this.quadrat = this.zeit = 0; } return this; }
}

// ---------------------------------------------------------------- Vom Steckplan zum Stromkreis
// Steckplan: Reihen aus Kürzeln, durch Leerzeichen getrennt.
//   .            leer
//   lr ou ru …   Leitungsbaustein mit Anschlüssen links, rechts, oben, unten; drei oder vier Buchstaben: verbunden mit Punkt
//   …b           mit Buchse;  …#  unterbrochen, zwei Buchsen
//   Name         Bauteil aus der Liste, dahinter | um 90° gedreht, :d um 180°, :u um 270°
// Anschlüsse eines Bauteils ungedreht: a links, b rechts; dreipolig siehe BAUART.
const DREH = { '': 0, '|': 1, ':d': 2, ':u': 3 }, NACHBAR = { l: [-1, 0, 'r'], r: [1, 0, 'l'], o: [0, -1, 'u'], u: [0, 1, 'o'] };
const RUND = 'loru', dreheUhr = (s, w) => RUND[(RUND.indexOf(s) + w) % 4]; // im Uhrzeigersinn: links, oben, rechts, unten
export const BAUART = { // Anschlüsse in ungedrehter Lage
  zwei: { a: 'l', b: 'r' }, um: { c: 'o', a: 'l', b: 'r' }, npn: { c: 'l', a: 'o', b: 'u' }, poti: { a: 'l', b: 'r', c: 'u' }, bruecke: { a: 'l', b: 'r', c: 'o', d: 'u' }, kontakt: { c: 'o', a: 'u', b: 'r' }, // Relais: a Ruhekontakt, b Arbeitskontakt
};
export function lese(reihen) { // Kürzel auflösen
  const zellen = []; reihen.forEach((zeile, z) => zeile.trim().split(/\s+/).forEach((k, s) => {
    if (k === '.') return; const m = k.match(/^([lrou]{1,4})([b#]?)$/); if (m) { zellen.push({ s, z, leitung: m[1], buchse: m[2] }); return; }
    const n = k.match(/^([A-Za-z0-9]+)(\||:d|:u)?$/); if (!n) throw new Error('Steckplan: ' + k); zellen.push({ s, z, name: n[1], w: DREH[n[2] || ''] });
  })); return zellen;
}
// teile: { Name: { art, … } }; kabel: [[von, nach], …]. Eine Stelle ist eine Buchse „Spalte,Reihe“ (bei unterbrochenen Bausteinen
// „Spalte,Reihe,1“ und „…,2“) oder ein freier Name wie 'Q+' für die Buchse eines Geräts.
export function verdrahte(reihen, teile, kabel = []) {
  const zellen = lese(reihen), bei = new Map(zellen.map(q => [q.s + ',' + q.z, q])), eltern = new Map(), wurzel = k => { if (!eltern.has(k)) eltern.set(k, k); let w = k; while (eltern.get(w) !== w) w = eltern.get(w); eltern.set(k, w); return w; }, verbinde = (a, b) => eltern.set(wurzel(a), wurzel(b)), key = (q, s) => `${q.s},${q.z},${s}`;
  for (const q of zellen) {
    if (q.leitung) { const [e, ...rest] = q.leitung; q.seiten = q.leitung; if (q.buchse === '#') { const r = [...q.leitung].sort((a, b) => RUND.indexOf(a) - RUND.indexOf(b)); verbinde(key(q, r[0]), key(q, 'b1')); verbinde(key(q, r[1]), key(q, 'b2')); } else { for (const s of rest) verbinde(key(q, e), key(q, s)); if (q.buchse) verbinde(key(q, e), key(q, 'b1')); } continue; }
    const t = q.teil = teile[q.name]; if (!t) throw new Error('Steckplan: Bauteil ' + q.name + ' fehlt'); const A = BAUART[t.bau || 'zwei']; q.pol = {}; q.seiten = ''; for (const p in A) { const s = dreheUhr(A[p], q.w); q.pol[p] = s; q.seiten += s; }
  }
  const stelle = o => { if (!o.includes(',')) return o; const [s, z, b = 1] = o.split(',').map(Number), q = bei.get(s + ',' + z); if (!q?.buchse || (b > 1 && q.buchse !== '#')) throw new Error('Steckplan: keine Buchse bei ' + o); return key(q, 'b' + b); };
  const lose = []; for (const q of zellen) for (const s of q.seiten) { const [dx, dz, g] = NACHBAR[s], n = bei.get(q.s + dx + ',' + (q.z + dz)); if (n && n.seiten.includes(g)) verbinde(key(q, s), key(n, g)); else lose.push(q.s + ',' + q.z + s); }
  for (const [a, b] of kabel) verbinde(stelle(a), stelle(b));
  const nummer = new Map(), nr = k => { const w = wurzel(k); if (!nummer.has(w)) nummer.set(w, nummer.size + 1); return nummer.get(w); };
  return { zellen, bei, lose, knoten: o => nr(stelle(o)), pole: q => Object.fromEntries(Object.entries(q.pol).map(([p, s]) => [p, nr(key(q, s))])), get anzahl() { return nummer.size + 1; } };
}
