// Rechenwerk des Schultaschenrechners: Eingabe als Baum (Brüche, Hochzahlen und Wurzeln haben eigene Fächer), exakte Ergebnisse
// und Verlauf. Verhalten nach der Taschenrechner-App von Alexander Ferling; Statistik, Tabellen, komplexe Zahlen und Zahlensysteme
// bleiben der App vorbehalten. Ohne three.js, damit werkzeuge/pruefe_rechner.mjs es direkt prüfen kann.
//
// Eine Reihe ist ein Array aus Zeichen ('7', '+', 'sin(', 'ans' …) und Bausteinen { art, faecher: [Reihe, …] }:
//   bruch [Zähler, Nenner] · pot [Hochzahl] · wurzel [Inhalt] · nwurzel [Grad, Inhalt] · zpot [Hochzahl] mit b: 'e' oder '10'
// '-' ist das Vorzeichen, '−' die Subtraktion. '§c' ist die Naturkonstante c.

export const KONSTANTEN = [['c', 299792458, 'm/s', 'Lichtgeschwindigkeit'], ['g', 9.80665, 'm/s²', 'Fallbeschleunigung'], ['h', 6.62606896e-34, 'J·s', 'Planck-Konstante'], ['NA', 6.02214179e23, '1/mol', 'Avogadro-Konstante'], ['R', 8.314472, 'J/(mol·K)', 'Gaskonstante'], ['me', 9.109381215e-31, 'kg', 'Masse Elektron'], ['mp', 1.672621637e-27, 'kg', 'Masse Proton'], ['mn', 1.674927211e-27, 'kg', 'Masse Neutron'], ['mµ', 1.8835313e-28, 'kg', 'Masse Myon'], ['G', 6.67428e-11, 'm³/(kg·s²)', 'Gravitationskonstante'], ['F', 96485.3399, 'C/mol', 'Faraday-Konstante'], ['a0', 5.2917720859e-11, 'm', 'Bohrscher Radius'], ['re', 2.8179402894e-15, 'm', 'Elektronenradius'], ['k', 1.3806504e-23, 'J/K', 'Boltzmann-Konstante'], ['e', 1.602176487e-19, 'C', 'Elementarladung'], ['u', 1.660538782e-27, 'kg', 'atomare Masse'], ['atm', 101325, 'Pa', 'Luftdruck'], ['ε0', 8.85418781762e-12, 'F/m', 'elektr. Feldkonst.'], ['µ0', 1.256637061436e-6, 'N/A²', 'magn. Feldkonst.'], ['Cc', 8987551787.346, 'm/F', 'Coulomb-Konstante']];
export const SPEICHER = ['x', 'y', 'z', 't', 'a', 'b', 'c', 'd'];
export class Fehler extends Error { }
const { PI, abs, floor, round, sqrt } = Math, falsch = s => { throw new Fehler(s); };

// ---------------------------------------------------------------- Exakte Zahlen: Summe aus p/q · √w · π^k, sonst null
const ggt = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }, GROSS = 10n ** 18n;
function term(p, q, w = 1, k = 0) { if (q < 0n) { p = -p; q = -q; } const t = ggt(p, q) || 1n; return { p: p / t, q: q / t, w, k }; }
const passt = e => e && e.every(t => abs(Number(t.p)) < 1e18 && t.q < GROSS && t.w < 1e6 && (t.k === 0 || t.k === 1)) && e.length < 4 ? e : null;
const ganz = n => [term(BigInt(n), 1n)], NULL = [];
function eplus(a, b, v = 1n) { const l = a.map(t => ({ ...t })); for (const t of b) { const i = l.findIndex(u => u.w === t.w && u.k === t.k); if (i < 0) l.push({ ...t, p: t.p * v }); else { const u = l[i], s = term(u.p * t.q + v * t.p * u.q, u.q * t.q, u.w, u.k); if (s.p) l[i] = s; else l.splice(i, 1); } } return passt(l); }
function zerlege(n) { let a = 1, w = n; for (let i = 2; i * i <= w; i++) while (w % (i * i) === 0) { w /= i * i; a *= i; } return [a, w]; } // √n = a·√w
function emal(a, b) { let l = NULL; for (const t of a) for (const u of b) { const [f, w] = zerlege(t.w * u.w); l = l && eplus(l, [term(t.p * u.p * BigInt(f), t.q * u.q, w, t.k + u.k)]); } return l; }
function edurch(a, b) { if (b.length !== 1) return null; const u = b[0]; if (a.some(t => t.k < u.k)) return null; return emal(a.map(t => ({ ...t, k: t.k - u.k })), [term(u.q * (u.p < 0n ? -1n : 1n), (u.p < 0n ? -u.p : u.p) * BigInt(u.w), u.w)]); }
const ezahl = e => e.reduce((s, t) => s + Number(t.p) / Number(t.q) * sqrt(t.w) * (t.k ? PI : 1), 0);
const rational = e => !e ? null : !e.length ? term(0n, 1n) : e.length === 1 && e[0].w === 1 && !e[0].k ? e[0] : null;
// Wert: x als Kommazahl, e exakt oder null, d: als Dezimalzahl anzeigen
const wert = (x, e = null, d = false) => { if (e) x = ezahl(e); if (Number.isNaN(x)) falsch('Domain'); if (abs(x) >= 1e100) falsch('Overflow'); return { x: abs(x) < 1e-99 ? 0 : x, e, d }; };
const zahl = n => Number.isInteger(n) && abs(n) < 1e15 ? wert(n, n ? ganz(n) : NULL) : wert(n);
const plus = (a, b, v = 1) => wert(a.x + v * b.x, a.e && b.e && eplus(a.e, b.e, BigInt(v)), a.d || b.d), mal = (a, b) => wert(a.x * b.x, a.e && b.e && emal(a.e, b.e), a.d || b.d);
const durch = (a, b, d = false) => { if (b.x === 0) falsch('Divide by 0'); const w = wert(a.x / b.x, a.e && b.e && edurch(a.e, b.e), a.d || b.d || d); if (d && rational(w.e)?.q === 1n) w.d = a.d || b.d; return w; };
function wurzel(a) { if (a.x < 0) falsch('Domain'); const r = rational(a.e); if (r) { const n = Number(r.p * r.q); if (n < 1e12) { const [f, w] = zerlege(n); if (w < 1e6) return wert(0, n ? [term(BigInt(f), r.q, w)] : NULL, a.d); } } return wert(sqrt(a.x), null, a.d); }
function hoch(a, b) {
  const n = rational(b.e); if (a.x === 0 && b.x <= 0) falsch(b.x ? 'Divide by 0' : 'Domain');
  if (n && n.q === 1n && abs(Number(n.p)) <= 200) { let e = ganz(1), m = abs(Number(n.p)); for (let i = 0; i < m && e; i++) e = a.e && emal(e, a.e); if (e && n.p < 0n) e = edurch(ganz(1), e); return wert(a.x ** Number(n.p), e, a.d || b.d); }
  if (n && n.q === 2n && a.x >= 0) { const w = wurzel(a), h = hoch(w, wert(0, [term(n.p, 1n)])); return { ...h, d: a.d || b.d }; }
  if (a.x < 0) { if (n && n.q % 2n === 1n) return wert((n.p % 2n ? -1 : 1) * abs(a.x) ** b.x, null, a.d || b.d); falsch('Domain'); }
  return wert(glatt(a.x ** b.x), null, a.d || b.d);
}
const glatt = x => { const r = round(x); return r && abs(x - r) < abs(r) * 4e-15 ? r : x; }; // 8^(1/3) soll 2 sein
const wurzelteil = (p, q, w) => [term(BigInt(p), BigInt(q), w)];
const SINUS = { 0: NULL, 15: [term(1n, 4n, 6), term(-1n, 4n, 2)], 30: wurzelteil(1, 2, 1), 45: wurzelteil(1, 2, 2), 60: wurzelteil(1, 2, 3), 75: [term(1n, 4n, 6), term(1n, 4n, 2)], 90: ganz(1) }, TANGENS = { 0: NULL, 15: [term(2n, 1n), term(-1n, 1n, 3)], 30: wurzelteil(1, 3, 3), 45: ganz(1), 60: wurzelteil(1, 1, 3), 75: [term(2n, 1n), term(1n, 1n, 3)] };
const minus = e => e.map(t => ({ ...t, p: -t.p }));

// ---------------------------------------------------------------- Auswerten
export class Rechner {
  constructor() { this.winkel = 'DEG'; this.ans = zahl(0); this.speicher = Object.fromEntries(SPEICHER.map(k => [k, zahl(0)])); this.verlauf = []; this.ein = []; this.wo = { r: this.ein, i: 0 }; this.zweit = false; this.menue = null; this.fehler = null; this.letzte = ''; this.an = true; this.blick = -1; }

  // Winkel in Grad als Vielfaches von 15, wenn er sich genau angeben lässt
  _grad(a) { let q = null; if (this.winkel === 'RAD') { if (!a.e) return null; if (!a.e.length) return 0; if (a.e.length === 1 && a.e[0].k && a.e[0].w === 1) q = term(a.e[0].p * 180n, a.e[0].q); } else { q = rational(a.e); if (q && this.winkel === 'GRAD') q = term(q.p * 9n, q.q * 10n); } return q && q.q === 1n && q.p % 15n === 0n ? Number(((q.p % 360n) + 360n) % 360n) : null; }
  _bogen(x) { return this.winkel === 'DEG' ? x * PI / 180 : this.winkel === 'GRAD' ? x * PI / 200 : x; }
  _trig(n, a) {
    const g = this._grad(a), s = w => { w = ((w % 360) + 360) % 360; return w <= 90 ? SINUS[w] : w <= 180 ? SINUS[180 - w] : minus(s(w - 180)); };
    if (g !== null) { if (n === 'sin') return wert(0, s(g), a.d); if (n === 'cos') return wert(0, s(g + 90), a.d); const w = g % 180; if (w === 90) falsch('Domain'); return wert(0, w < 90 ? TANGENS[w] : minus(TANGENS[180 - w]), a.d); }
    return wert(Math[n](this._bogen(a.x)), null, a.d);
  }
  _arkus(n, a) { if (n !== 'atan' && abs(a.x) > 1) falsch('Domain'); const b = Math[n](a.x), g = b * 180 / PI, k = round(g / 15) * 15, genau = abs(g - k) < 2e-13 * (abs(k) || 1); if (this.winkel === 'RAD') return genau ? wert(0, k ? [term(BigInt(k), 180n, 1, 1)] : NULL, a.d) : wert(b, null, a.d); if (this.winkel === 'GRAD') return genau ? wert(0, k ? [term(BigInt(k) * 10n, 9n)] : NULL, true) : wert(g / .9, null, a.d); return genau ? zahl(k) : wert(g, null, a.d); }
  _funktion(n, w) {
    const a = w[0], z = i => { const v = w[i]; if (!v || !Number.isInteger(v.x)) falsch('Domain'); return v.x; }, viele = k => { if (w.length !== k) falsch('Argument'); }; if (!['gcd', 'lcm', 'round', 'min', 'max', 'mod', 'randint'].includes(n)) viele(1);
    switch (n) {
      case 'sin': case 'cos': case 'tan': return this._trig(n, a); case 'sin⁻¹': return this._arkus('asin', a); case 'cos⁻¹': return this._arkus('acos', a); case 'tan⁻¹': return this._arkus('atan', a);
      case 'sinh': case 'cosh': case 'tanh': return a.x === 0 ? zahl(n === 'cosh' ? 1 : 0) : wert(Math[n](a.x), null, a.d); case 'sinh⁻¹': return wert(Math.asinh(a.x), null, a.d); case 'cosh⁻¹': return wert(Math.acosh(a.x), null, a.d); case 'tanh⁻¹': return abs(a.x) >= 1 ? falsch('Domain') : wert(Math.atanh(a.x), null, a.d);
      case 'ln': return a.x <= 0 ? falsch('Domain') : a.x === 1 ? zahl(0) : a.euler ? a.euler : wert(Math.log(a.x), null, a.d); case 'log': { if (a.x <= 0) falsch('Domain'); const l = Math.log10(a.x); return abs(l - round(l)) < 1e-14 ? zahl(round(l)) : wert(l, null, a.d); }
      case 'abs': return a.x < 0 ? mal(a, zahl(-1)) : a; case 'int': return zahl(floor(a.x)); case 'iPart': return zahl(Math.trunc(a.x)); case 'fPart': return plus(a, zahl(Math.trunc(a.x)), -1);
      case 'round': { viele(2); const k = 10 ** z(1); return wert(round(a.x * k) / k, null, true); } case 'mod': viele(2); if (!w[1].x) falsch('Divide by 0'); return plus(a, mal(w[1], zahl(floor(a.x / w[1].x))), -1);
      case 'min': case 'max': return w.reduce((u, v) => (n === 'min' ? v.x < u.x : v.x > u.x) ? v : u); case 'gcd': viele(2); return zahl(Number(ggt(BigInt(z(0)), BigInt(z(1))))); case 'lcm': viele(2); return zahl(abs(z(0) * z(1)) / Number(ggt(BigInt(z(0)), BigInt(z(1)))));
      case 'randint': viele(2); return zahl(z(0) + floor(Math.random() * (z(1) - z(0) + 1)));
    } falsch('Syntax');
  }
  werte(r) {
    let i = 0; const da = () => r[i], ist = s => r[i] === s, ziffer = s => typeof s === 'string' && /^[0-9.]$/.test(s), fach = q => q.length ? this.werte(q) : falsch('Syntax');
    const summe = () => { let a = produkt(); while (ist('+') || ist('−')) { const v = r[i++] === '+' ? 1 : -1; a = plus(a, produkt(), v); } return a; };
    const beginnt = () => { const t = da(); return t !== undefined && (typeof t === 'object' ? t.art !== 'pot' : ziffer(t) || t.endsWith('(') || t === '-' || t === 'π' || t === 'e' || t === 'ans' || t === 'rand' || t[0] === '§' || SPEICHER.includes(t)); };
    const produkt = () => { let a = vorzeichen(); for (; ;) { if (ist('×')) { i++; a = mal(a, vorzeichen()); } else if (ist('÷')) { i++; a = durch(a, vorzeichen(), true); } else if (beginnt()) a = mal(a, vorzeichen()); else return a; } };
    const vorzeichen = () => { if (ist('-')) { i++; return mal(zahl(-1), vorzeichen()); } return kombi(); };
    const kombi = () => { let a = potenz(); while (ist('nCr') || ist('nPr')) { const c = r[i++] === 'nCr', b = potenz(), n = a.x, k = b.x; if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0) falsch('Domain'); let p = 1; for (let j = 0; j < k; j++) { p *= n - j; if (c) p = round(p / (j + 1)); } a = zahl(k > n ? 0 : p); } return a; };
    const potenz = () => {
      let a = atom(); for (; ;) {
        const t = da(); if (t?.art === 'pot') { i++; a = hoch(a, fach(t.faecher[0])); } else if (t === '²') { i++; a = hoch(a, zahl(2)); } else if (t === '%') { i++; a = { ...durch(a, zahl(100)), d: true }; }
        else if (t === '!') { i++; if (!Number.isInteger(a.x) || a.x < 0) falsch('Domain'); if (a.x > 69) falsch('Overflow'); let p = 1; for (let j = 2; j <= a.x; j++) p *= j; a = zahl(p); } else return a;
      }
    };
    const atom = () => {
      const t = da(); if (t === undefined) falsch('Syntax');
      if (typeof t === 'object') {
        i++; const f = t.faecher; switch (t.art) {
          case 'bruch': return durch(fach(f[0]), fach(f[1])); case 'wurzel': return wurzel(fach(f[0])); case 'zpot': { const h = fach(f[0]); return t.b === '10' ? hoch(zahl(10), h) : h.x === 0 ? zahl(1) : { ...wert(Math.exp(h.x), null, h.d), euler: h }; }
          case 'nwurzel': { const n = fach(f[0]), a = fach(f[1]); if (!n.x) falsch('Divide by 0'); if (n.x === 2) return wurzel(a); if (a.x < 0 && abs(n.x % 2) === 1) return mal(zahl(-1), wert(glatt(abs(a.x) ** (1 / n.x)), null, a.d)); if (a.x < 0) falsch('Domain'); const w = glatt(a.x ** (1 / n.x)); return Number.isInteger(w) ? zahl(w) : wert(w, null, a.d); }
        } falsch('Syntax');
      }
      if (ziffer(t)) {
        let s = ''; while (ziffer(da())) s += r[i++]; if (s === '.' || s.split('.').length > 2) falsch('Syntax'); let h = 0; if (ist('E')) { i++; let v = 1, q = ''; if (ist('-')) { i++; v = -1; } while (/^[0-9]$/.test(da())) q += r[i++]; if (!q || q.length > 2) falsch('Syntax'); h = v * +q; }
        const [g, n = ''] = s.split('.'), w = +(s + 'e' + h), z = BigInt(g + n || 0), e = h - n.length; return wert(w, abs(e) < 16 && z < GROSS ? z ? [e >= 0 ? term(z * 10n ** BigInt(e), 1n) : term(z, 10n ** BigInt(-e))] : NULL : null, !!n || h !== 0);
      }
      i++; if (t === '(') { const a = summe(); if (ist(')')) i++; else if (da() !== undefined) falsch('Syntax'); return a; }
      if (t.endsWith('(')) { const w = [summe()]; while (ist(',')) { i++; w.push(summe()); } if (ist(')')) i++; else if (da() !== undefined) falsch('Syntax'); return this._funktion(t.slice(0, -1), w); }
      if (t === 'π') return wert(0, [term(1n, 1n, 1, 1)]); if (t === 'e') return { ...wert(Math.E), euler: zahl(1) }; if (t === 'ans') return this.ans; if (t === 'rand') return wert(Math.random(), null, true);
      if (t[0] === '§') return { ...wert(KONSTANTEN.find(k => k[0] === t.slice(1))[1]), d: true }; if (SPEICHER.includes(t)) return this.speicher[t]; falsch('Syntax');
    };
    const a = summe(); if (i < r.length) falsch('Syntax'); return a;
  }

  // ---------------------------------------------------------------- Eingeben
  _ein(...t) { const { r, i } = this.wo; r.splice(i, 0, ...t); this.wo.i += t.length; }
  _baustein(art, n, mehr = {}, fach = 0) { const q = { art, ...mehr, faecher: Array.from({ length: n }, () => []) }, r = this.wo.r; for (const f of q.faecher) f.oben = { r, q }; this._ein(q); this._hinein(q, fach); return q; }
  _hinein(q, f, hinten = false) { const r = q.faecher[f]; r.oben = { r: this.wo.r, q }; this.wo = { r, i: hinten ? r.length : 0 }; }
  _hinaus(v = 1) { const { r, q } = this.wo.r.oben; this.wo = { r, i: r.indexOf(q) + (v > 0 ? 1 : 0) }; }
  _fuelle(f, z) { f.push(...z); for (const b of z) if (typeof b === 'object') for (const g of b.faecher) g.oben.r = f; } // Bausteine wechseln in ein anderes Fach
  _leerans() { if (this.wo.r === this.ein && !this.ein.length) this._ein('ans'); }
  // Bruchtaste hinter einer Zahl oder Klammer: Was davor steht, wird der Zähler
  _davor() { const { r, i } = this.wo; let k = i, t = r[k - 1]; if (t === undefined) return []; if (typeof t === 'string' && /^[0-9.]$/.test(t)) while (k > 0 && typeof r[k - 1] === 'string' && /^[0-9.E]$/.test(r[k - 1])) k--; else if (t === ')') { let n = 0; do { t = r[--k]; if (t === ')') n++; else if (typeof t === 'string' && t.endsWith('(')) n--; } while (k > 0 && n > 0); } else if (t === 'π' || t === 'ans' || t[0] === '§' || SPEICHER.includes(t) || t.art === 'wurzel') k--; else return []; const raus = r.splice(k, i - k); this.wo.i = k; return raus; }
  neu(r = []) { this.ein = r; this.wo = { r, i: r.length }; this.blick = -1; }
  static kopie(r, oben) { const k = r.map(t => typeof t === 'string' ? t : { ...t, faecher: [] }); k.oben = oben; r.forEach((t, i) => { if (typeof t !== 'string') k[i].faecher = t.faecher.map(f => Rechner.kopie(f, { r: k, q: k[i] })); }); return k; }
  _wechsel(liste, taste) { const { r, i } = this.wo, j = liste.indexOf(r[i - 1]); if (this.letzte === taste && j >= 0) r[i - 1] = liste[(j + 1) % liste.length]; else this._ein(liste[0]); }
  rechne(toggle = false) {
    let r = this.ein; if (!r.length) { const l = this.verlauf.findLast(v => v.ein && !v.nur); if (!l) return; r = Rechner.kopie(l.ein); } let k = r.indexOf('→'), ziel = null, a; try { if (k >= 0) { ziel = r[k + 1]; if (!SPEICHER.includes(ziel) || r.length !== k + 2) falsch('Syntax'); } a = this.werte(k >= 0 ? r.slice(0, k) : r); } catch (f) { if (!(f instanceof Fehler)) throw f; this.fehler = f.message; return; }
    if (toggle) a = { ...a, d: !a.d }; this.ans = a; if (ziel) this.speicher[ziel] = a; this.verlauf.push({ ein: r, aus: anzeige(a) }); if (this.verlauf.length > 30) this.verlauf.shift(); this.neu();
  }
  // Eine Taste drücken. Rückgabe: '' oder der Name einer Funktion, die es hier nicht gibt
  druecke(taste) {
    if (!this.an) { if (taste === 'on') { this.an = true; this.zweit = false; } return ''; }
    if (taste === '2nd') { this.zweit = !this.zweit; return ''; } const zwei = this.zweit; this.zweit = false; if (this.fehler) { this.fehler = null; if (taste === 'clear') return ''; }
    if (this.menue) { if (this._imMenue(taste, zwei)) return ''; } const t = zwei ? TASTEN[taste]?.[1] : taste, w = this.wo; let fehlt = ''; if (t === undefined || t === null) return '';
    if (this.blick >= 0 && !['hoch', 'runter', 'enter', 'clear'].includes(t)) this.blick = -1;
    if (/^[0-9.]$/.test(t) || t === '(' || t === ')' || t === ',') this._ein(t);
    else switch (t) {
      case '+': case '−': case '×': case '÷': case '²': case '%': this._leerans(); this._ein(t); break; case '(−)': this._ein('-'); break; case 'answer': this._ein('ans'); break;
      case 'lnlog': this._wechsel(['ln(', 'log('], t); break; case 'sin': case 'cos': case 'tan': this._wechsel([t + '(', t + '⁻¹(', t + 'h(', t + 'h⁻¹('], t); break; case 'pi': this._wechsel(['π', 'e'], t); break; case 'var': this._wechsel(SPEICHER, t); break;
      case 'fak': if (this.letzte !== t) this._leerans(); this._wechsel(['!', 'nCr', 'nPr'], t); break; case 'EE': this._ein('E'); break;
      case 'exp': if (this.letzte === t && w.r.oben?.q.art === 'zpot' && !w.r.length) { const q = w.r.oben.q; q.b = q.b === 'e' ? '10' : 'e'; } else this._baustein('zpot', 1, { b: 'e' }); break;
      case 'pot': this._leerans(); this._baustein('pot', 1); break; case 'wurzel': this._baustein('wurzel', 1); break; case 'nwurzel': { const z = this._davor(), q = this._baustein('nwurzel', 2, {}, z.length ? 1 : 0); this._fuelle(q.faecher[0], z); break; }
      case 'bruch': { const z = this._davor(), q = this._baustein('bruch', 2, {}, z.length ? 1 : 0); this._fuelle(q.faecher[0], z); break; } case 'kehrwert': this._baustein('bruch', 2, {}, 1).faecher[0].push('1'); break;
      case 'links': case 'rechts': this._quer(t === 'links' ? -1 : 1, zwei); break; case 'hoch': case 'runter': this._hochrunter(t === 'hoch' ? -1 : 1); break;
      case 'delete': if (w.i < w.r.length) w.r.splice(w.i, 1); else if (w.i) { w.r.splice(--w.i, 1); } else if (w.r.oben) { const q = w.r.oben.q; this._hinaus(-1); this.wo.r.splice(this.wo.i, 1); } break;
      case 'clear': if (this.ein.length || this.blick >= 0) this.neu(); else this.verlauf = []; break; case 'quit': this.neu(); break;
      case 'enter': if (this.blick >= 0) { const q = this.blick, v = this.verlauf[q >> 1], r = Rechner.kopie(q & 1 ? v.aus.eingabe : v.ein); this.blick = -1; for (const z of r) if (typeof z === 'object') for (const f of z.faecher) f.oben = { r: w.r, q: z }; this._ein(...r); } else this.rechne(); break;
      case 'wandel': if (this.ein.length) this.rechne(true); else { const l = this.verlauf.at(-1); if (l) { this.ans = { ...this.ans, d: !this.ans.d }; const n = anzeige(this.ans); if (n.text !== l.aus.text) this.verlauf.push({ ein: [...Rechner.kopie(l.aus.eingabe), '◄►'], aus: n, nur: true }); else this.ans.d = !this.ans.d; } } break;
      case 'sto': this._leerans(); this._ein('→'); break; case 'recall': this.menue = { titel: 'RECALL', punkte: SPEICHER.map(k => [k + '=' + anzeige(this.speicher[k]).text, () => this._ein(k)]), wahl: 0 }; break; case 'clearvar': this.speicher = Object.fromEntries(SPEICHER.map(k => [k, zahl(0)])); break;
      case 'mode': this.menue = { titel: 'MODE', punkte: ['DEG', 'RAD', 'GRAD'].map(k => [(this.winkel === k ? '■' : ' ') + k, () => { this.winkel = k; }]), wahl: ['DEG', 'RAD', 'GRAD'].indexOf(this.winkel) }; break;
      case 'math': this.menue = { titel: 'MATH NUM', punkte: ['abs(', 'round(', 'iPart(', 'fPart(', 'int(', 'min(', 'max(', 'mod(', 'lcm(', 'gcd('].map(k => [k, () => this._ein(k)]), wahl: 0 }; break; case 'random': this.menue = { titel: 'RANDOM', punkte: ['rand', 'randint('].map(k => [k, () => this._ein(k)]), wahl: 0 }; break;
      case 'konst': this.menue = { titel: 'CONSTANTS', punkte: KONSTANTEN.map(([k, , e, n]) => [k.padEnd(4) + n, () => this._ein('§' + k), e]), wahl: 0 }; break; case 'on': break; case 'off': this.an = false; this.neu(); break; case 'reset': this.winkel = 'DEG'; this.verlauf = []; this.speicher = Object.fromEntries(SPEICHER.map(k => [k, zahl(0)])); this.ans = zahl(0); this.neu(); break;
      default: fehlt = t;
    }
    this.letzte = zwei ? '' : t; return fehlt;
  }
  _imMenue(t, zwei) { // true: Taste verbraucht
    const m = this.menue, n = m.punkte.length, nimm = i => { this.menue = null; this.letzte = ''; m.punkte[i][1](); }; if (t === 'hoch') m.wahl = (m.wahl + n - 1) % n; else if (t === 'runter') m.wahl = (m.wahl + 1) % n; else if (t === 'enter') nimm(m.wahl); else if (/^[1-9]$/.test(t)) { if (+t <= n) nimm(+t - 1); } else if (t === 'clear' || t === 'mode' && zwei) this.menue = null; else if (t === 'links' || t === 'rechts') m.wahl = Math.max(0, Math.min(n - 1, m.wahl + (t === 'links' ? -3 : 3))); else { this.menue = null; return false; } return true;
  }
  _quer(v, ganz) { const w = this.wo; if (ganz) { this.wo = { r: this.ein, i: v < 0 ? 0 : this.ein.length }; return; } const t = v > 0 ? w.r[w.i] : w.r[w.i - 1]; if (t === undefined) { if (w.r.oben) { const q = w.r.oben.q, f = q.faecher.indexOf(w.r) + v; if (q.art === 'nwurzel' && f >= 0 && f < 2) { const r = q.faecher[f]; this.wo = { r, i: v > 0 ? 0 : r.length }; } else this._hinaus(v); } } else if (typeof t === 'object') { this._hinein(t, v > 0 || t.art === 'bruch' ? 0 : t.faecher.length - 1, v < 0); } else w.i += v; }
  _hochrunter(v) {
    let r = this.wo.r; while (r.oben && this.blick < 0) { const q = r.oben.q, f = q.faecher.indexOf(r) + v; if (q.art === 'bruch' && f >= 0 && f < 2) { const z = q.faecher[f]; this.wo = { r: z, i: Math.min(z.length, this.wo.i) }; return; } if (q.art === 'pot' && v > 0) { this._hinaus(); return; } r = r.oben.r; }
    const n = this.verlauf.length * 2; if (!n) return; if (this.blick < 0) { if (v < 0) this.blick = n - 1; } else { this.blick += v; if (this.blick >= n) this.blick = -1; else this.blick = Math.max(0, this.blick); }
  }
}

// ---------------------------------------------------------------- Anzeigen
export function dezimal(x) { // höchstens zehn Ziffern, die führende Null zählt mit
  if (!x) return '0'; const a = abs(x), v = x < 0 ? '-' : '', kurz = s => s.includes('.') ? s.replace(/\.?0+$/, '') : s, wiss = () => { const [m, e] = a.toExponential(9).split('e'); return v + kurz(m) + 'E' + +e; };
  if (a >= 1e10 || a < 1e-9) return wiss(); const g = Math.max(1, floor(Math.log10(a) + 1e-13) + 1), s = a.toFixed(Math.max(0, 10 - g)); return s.split('.')[0].length > 10 ? wiss() : v + kurz(s.length > 11 && s.includes('.') ? (+s).toFixed(10 - s.split('.')[0].length) : s);
}
const zeichen = s => [...s];
// { text, reihe (zum Zeichnen), eingabe (zum Weiterrechnen) }
export function anzeige(a) {
  const e = a.e, klar = e && !a.d && e.length < 3 && e.every(t => t.q <= 1000n && abs(Number(t.p)) < 1e10 && t.w < 1000);
  if (!klar || !e.length || rational(e)?.q === 1n) { const s = dezimal(a.x), r = zeichen(s); return { text: s, reihe: r, eingabe: r }; }
  const q = e.reduce((n, t) => n * t.q / ggt(n, t.q), 1n), l = [...e].sort((s, t) => (t.p > 0n) - (s.p > 0n)), oben = [], T = []; const allein = l.length === 1, vor = allein && l[0].p < 0n;
  l.forEach((t, i) => { let p = t.p * (q / t.q); if (vor) p = -p; const m = p < 0n ? -p : p, frei = t.w > 1 || t.k; if (p < 0n) oben.push(i ? '−' : '-'); else if (i) oben.push('+'); if (m > 1n || !frei) oben.push(...zeichen(String(m))); if (t.w > 1) oben.push({ art: 'wurzel', faecher: [zeichen(String(t.w))] }); if (t.k) oben.push('π'); T.push((p < 0n ? '-' : i ? '+' : '') + (m > 1n || !frei ? m : '') + (t.w > 1 ? '√' + t.w : '') + (t.k ? 'π' : '')); });
  const s = (vor ? '-' : '') + (q > 1n ? (allein ? T[0] : '(' + T.join('') + ')') + '/' + q : T.join('')), r = q > 1n ? [...(vor ? ['-'] : []), { art: 'bruch', faecher: [oben, zeichen(String(q))] }] : [...(vor ? ['-'] : []), ...oben]; return { text: s, reihe: r, eingabe: r };
}

// ---------------------------------------------------------------- Tasten: Kennung → [Beschriftung, Funktion mit 2nd, Beschriftung darüber]
export const TASTEN = {
  '2nd': ['2nd'], mode: ['mode', 'quit', 'quit'], delete: ['delete', null, 'insert'], lnlog: ['ln log'], math: ['math'], data: ['data', 'Statistik', 'stat-reg/distr'], exp: ['e□ 10□'], EE: ['EE'], fak: ['! nCr nPr', 'random', 'random'], table: ['table', 'Auswerten einer Formel', 'expr-eval'], clear: ['clear'],
  pi: ['π e i', 'komplexe Zahlen', 'complex'], sin: ['sin'], cos: ['cos'], tan: ['tan'], '÷': ['÷', '%', '%'], pot: ['x□', 'nwurzel', '□√'], bruch: ['□/□', 'kehrwert', '1/□'], '(': ['(', 'konst', 'constants'], ')': [')', 'gespeicherte Operation', 'op'], '×': ['×', 'gespeicherte Operation', 'set op'],
  '²': ['x²', 'wurzel', '√'], 7: ['7', 'gemischte Zahlen', '□□/□'], 8: ['8', 'Einheiten umrechnen', 'convert'], 9: ['9', 'Zahlensysteme', 'base n'], '−': ['−'], var: ['x yzt abcd', 'clearvar', 'clear var'], 4: ['4', 'Zahlensysteme', 'D'], 5: ['5', 'Zahlensysteme', 'E'], 6: ['6', 'Zahlensysteme', 'F'], '+': ['+'],
  sto: ['sto→', 'recall', 'recall'], 1: ['1', 'Zahlensysteme', 'A'], 2: ['2', 'Zahlensysteme', 'B'], 3: ['3', 'Zahlensysteme', 'C'], wandel: ['◄►≈', 'wandel', 'f◄►d'], on: ['on', 'off', 'off'], 0: ['0', 'reset', 'reset'], '.': ['.', ',', ','], '(−)': ['(−)', 'answer', 'answer'], enter: ['enter', 'enter'],
  hoch: ['', 'hoch'], runter: ['', 'runter'], links: ['', 'links'], rechts: ['', 'rechts'],
};
