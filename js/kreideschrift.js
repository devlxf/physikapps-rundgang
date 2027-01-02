// Handschrift für die Tafeln: eine eigene Schrift aus einzelnen Kreidestrichen.
// Jedes Zeichen besteht aus Strichen, jeder Strich aus Punkten auf einem
// Kästchengitter: erste Ziffer x, zweite y (0–9, a = 10 … o = 24). Grundlinie
// y = 6, Kleinbuchstaben bis g, Großbuchstaben bis m. Ein Strich, der mit „-“
// beginnt, ist eckig, alle anderen werden rund durch die Punkte gezogen.
// Formeln: ^{…} hoch, _{…} tief, \frac{…}{…}, \sqrt{…}, \vec{…}, \hat{…}
import { zufall } from './material.js';

const Z = {
  a: '8f 5g 2e 1b 27 56 78 8c|8g 88 96 b7', b: '-1m 16|1c 4g 7f 8b 77 46 17', c: '8e 5g 2e 1b 27 56 87', d: '8f 5g 2e 1b 27 56 78 8c|8m 8b 88 96 b7', e: '1b 5b 8c 8f 5g 2e 1b 27 56 88', f: '8l 6m 4k 4g 46|-1f 7f', g: '8f 5g 2e 1b 28 57 79 8c|8g 8a 84 61 30 12', h: '-1m 16|1c 4g 7f 8c 86',
  i: '1g 18 26 37|-1j 1k', j: '4g 43 21 01|-4j 4k', k: '-1m 16|-7g 1a|-3c 86', l: '1m 1e 18 26 47', m: '-1g 16|1c 4g 6e 66|6c 9g be b6', n: '-1g 16|1c 4g 7f 8c 86', o: '5g 2e 1b 27 56 88 9b 8e 5g', p: '-1g 10|1d 4g 7f 8b 77 46 18', q: '8f 5g 2e 1b 27 56 78|-8g 80', r: '-1g 16|1c 3f 6g 7f', s: '7f 4g 1e 3c 6a 78 46 17',
  t: '3l 3e 38 46 67|-0g 7g', u: '1g 1b 18 36 57 8a|8g 8b 88 96 b7', v: '-0g 46 8g', w: '-0g 36 6e 96 cg', x: '-0g 86|-8g 06', y: '-0g 47|-9g 47 21 00', z: '-1g 8g 06 86', ß: '16 1c 1i 3m 6l 6h 4e 7b 88 56 36',
  A: '-06 6m c6|-2c ac', B: '-16 1m|1m 5m 9k 8h 5f 1f|1f 6f ac a8 66 16', C: 'bk 8m 4l 1g 1b 47 86 b8', D: '-16 1m|1m 5m 9k bf ba 87 56 16', E: '-9m 1m 16 96|-1f 7f', F: '-9m 1m 16|-1f 7f', G: 'bk 8m 4l 1g 1b 47 86 a7 bb|-7d bd b6', H: '-1m 16|-bm b6|-1f bf', I: '-1m 16', J: '7m 7e 7a 66 36 18', K: '-1m 16|-am 1c|-4f b6', L: '-1m 16 96', M: '-16 2m 7a cm d6',
  N: '-16 1m b6 bm', O: '6m 2k 0e 28 66 a8 ce ak 6m', P: '-16 1m|1m 6m 9k 9g 6e 1e', Q: '6m 2k 0e 28 66 a8 ce ak 6m|-8a d5', R: '-16 1m|1m 6m 9k 9g 6e 1e|-5e a6', S: '9k 6m 2l 1i 4f 8c 99 66 18', T: '-0m cm|-6m 66', U: '1m 1f 1a 37 66 97 ba bf bm', V: '-0m 66 cm', W: '-0m 46 8i c6 gm', X: '-0m b6|-bm 06', Y: '-0m 6e cm|-6e 66', Z: '-1m bm 06 b6',
  0: '5m 2j 1e 28 56 88 9e 8j 5m', 1: '-1i 5m 56', 2: '1j 3m 7m 8i 6d 06|-06 96', 3: '1k 4m 8k 7g 4f|4f 8d 98 56 17', 4: '-6m 0b ab|-7g 76', 5: '-8m 2m 1f|1f 5g 8d 88 56 17', 6: '7m 3i 1c 27 56 88 8c 5e 2c', 7: '-1m 9m 36|-2e 8e', 8: '5f 2i 3m 7m 8i 5f 1b 27 56 88 9b 5f', 9: '8j 5m 2k 1h 4f 7g 8j 8c 66 36',
  '.': '-16 27', ',': '-27 13', ':': '-1c 2d|-17 28', '-': '-1b 7b', '–': '-0b ab', '+': '-0b ab|-5g 56', '=': '-0d ad|-09 a9', '·': '-1b 2c', '(': '5n 2i 1c 26 52', ')': '1n 4i 5c 46 12', '[': '-5n 1n 11 51', ']': '-1n 5n 51 11', '/': '-04 8n', '|': '-1n 14', '!': '-1m 1b|-17 27', '?': '1j 3m 7m 8i 5e 5b|-57 67', '%': '-06 cm|3m 1k 3h 5k 3m|9b 78 96 b8 9b', '„': '-17 04|-47 34', '“': '-1m 0i|-4m 3i',
  '⟨': '-4n 1c 41', '⟩': '-1n 4c 11', '⇒': '-0d ad|-09 a9|-7h db 75', '→': '-0b eb|-ae eb a8', '⇔': '-3d bd|-39 b9|-6h 0b 65|-8h eb 85', '≈': '0c 3e 7c ae|08 3a 78 aa', '±': '-0d ad|-5i 58|-06 a6', '~': '0b 2e 5c 8a ad', '>': '-1h 9c 17', '<': '-9h 1c 97', '°': '3m 1k 3i 5k 3m', '′': '-3n 1h', '∞': '6b 3f 0b 37 6b 9f cb 97 6b', '∂': '2k 5m 8i 8b 66 37 1a 2d 5f 8c', '∇': '-0m cm 66 0m', '∫': '9m 7o 5j 4b 43 20 02', '≤': '-9g 1c 98|-16 96', '≥': '-1g 9c 18|-16 96', 'Ø': '6m 2k 0e 28 66 a8 ce ak 6m|-15 bn',
  θ: '4m 1k 0e 18 46 78 8e 7k 4m|-0e 8e', δ: '8l 5m 2k 5h 8e 9a 77 46 18 1c 3e 7f', η: '0f 2g 26|2c 5g 7f 8c 80', ħ: '-2m 26|2c 5g 8f 9c 96|-0i 7k', ψ: '0f 1g 1b 48 78 ab ag|-6m 60', Φ: '6j 2h 1e 2b 69 ab be ah 6j|-6m 66', Ψ: '0l 1g 4d 8d bg cl|-6m 66', φ: '3g 1d 19 46 87 ac 9f 7g 6d 60', λ: '0l 2m 4i 7a 97 b7|-5e 06', ϑ: '4m 1j 0b 13 40 73 8b 7j 4m|0b 8b', ω: '2g 0b 17 36 57 6b|6b 77 96 b8 cc ag', α: 'ag 8a 56 27 1b 2f 5g 8d a7 b6', β: '10 1c 1i 4m 7k 5f 2f|4f 8d 98 56 28', γ: '0f 2g 5a 62 41 35 5a 9g', Δ: '-06 6m c6 06', π: '0e 2g 6f bg|-3g 36|8g 8a 96 b7', ρ: '10 1c 4g 7f 8b 77 46 18', ε: '8f 5g 2f 2d 5b|5b 1a 17 46 87', μ: '10 18 1g|18 36 67 8a|8g 8a 96 b7', σ: '9g 5g 2e 1b 27 56 88 8c 5g', τ: '0f 2g ag|5g 58 76 97', Ω: '-06 46|-86 c6|46 48 1b 0f 2k 6m ak cf bb 88 86',
};
Z['µ'] = Z['μ']; for (const [u, b] of ['äa', 'öo', 'üu']) Z[u] = Z[b] + '|-2j 3k|-6j 7k'; for (const [u, b] of ['ÄA', 'ÖO', 'ÜU']) Z[u] = Z[b] + '|-3o 4p|-8o 9p';
const zahl = c => parseInt(c, 36), zeichen = {};
for (const c in Z) { const s = Z[c].split('|').map(t => { const eckig = t[0] === '-'; return { eckig, p: (eckig ? t.slice(1) : t).split(' ').map(q => [zahl(q[0]), zahl(q[1]) - 6]) }; }); zeichen[c] = { s, b: Math.max(...s.flatMap(t => t.p.map(p => p[0]))) }; }

// runder Zug durch alle Punkte (Catmull-Rom)
export function rund(p, n = 7) {
  if (p.length < 3) return p; const zu = Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1e-6, m = p.length, q = i => zu ? p[(i + m - 1) % (m - 1)] : i < 0 ? [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]] : i >= m ? [2 * p[m - 1][0] - p[m - 2][0], 2 * p[m - 1][1] - p[m - 2][1]] : p[i], o = [];
  for (let i = 0; i < m - 1; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } }
  o.push(p[m - 1]); return o;
}

// ---------------------------------------------------------------- Satz: liefert Striche in Gitterkästchen, Grundlinie y = 0
const LUECKE = 3.2, LEER = 5.5;
function zerlege(t) { // Text in Teile: Zeichen oder { art, teile }
  let i = 0; const block = () => { if (t[i] === '{') { i++; const o = lies('}'); i++; return o; } return [t[i++]]; };
  const lies = bis => { const o = []; while (i < t.length && t[i] !== bis) { const c = t[i]; if (c === '\\') { const n = /^\\([a-z]+)/.exec(t.slice(i))[1]; i += n.length + 1; o.push({ art: n, a: block(), ...(n === 'frac' && { b: block() }) }); } else if (c === '^' || c === '_') { i++; o.push({ art: c, a: block() }); } else { o.push(c); i++; } } return o; }; return lies();
}
function setze(teile, w) {
  const S = []; let x = 0, hoch = 16, tief = 0, letzte = 0; const lege = (q, X, Y, k) => { for (const s of q.s) S.push({ eckig: s.eckig, p: s.p.map(p => [X + p[0] * k, Y + p[1] * k]) }); hoch = Math.max(hoch, Y + q.hoch * k); tief = Math.min(tief, Y + q.tief * k); };
  for (let i = 0; i < teile.length; i++) {
    const t = teile[i];
    if (t === ' ') { x += LEER; continue; }
    if (typeof t === 'string') { const z = zeichen[t]; if (!z) { console.warn('Kreideschrift: Zeichen fehlt', t); continue; } const k = 1 + (w() - .5) * .07, dy = (w() - .5) * .7, dreh = (w() - .5) * .05; for (const s of z.s) S.push({ eckig: s.eckig, p: s.p.map(([a, b]) => [x + a * k + b * dreh + (w() - .5) * .45, b * k + dy + (w() - .5) * .45]) }); letzte = x; x += z.b * k + LUECKE; if ('()[]∫ψΨ|ħλ'.includes(t)) { hoch = Math.max(hoch, 17.5); tief = Math.min(tief, -4.5); } continue; }
    const a = setze(t.a, w);
    if (t.art === '^' || t.art === '_') { const k = .62, n = teile[i + 1], paar = n && typeof n === 'object' && (n.art === '^' || n.art === '_') && n.art !== t.art; x -= LUECKE * .45; lege(a, x, t.art === '^' ? 9.5 : -5, k); if (paar) { const b = setze(n.a, w); lege(b, x, n.art === '^' ? 9.5 : -5, k); x += Math.max(a.b, b.b) * k + LUECKE; i++; } else x += a.b * k + LUECKE; }
    else if (t.art === 'frac') { const b = setze(t.b, w), k = .86, B = Math.max(a.b, b.b) * k + 3; lege(a, x + (B - a.b * k) / 2, 7.4 - a.tief * k, k); S.push({ eckig: true, p: [[x, 5 + w() * .4], [x + B, 5 + w() * .4]] }); lege(b, x + (B - b.b * k) / 2, 2.6 - b.hoch * k, k); x += B + LUECKE; }
    else if (t.art === 'sqrt') { const h = a.hoch + 2.5; S.push({ eckig: true, p: [[x, 5], [x + 2, 6.5], [x + 4.5, a.tief - .5], [x + 7.5, h], [x + 10 + a.b, h + .3]] }); lege(a, x + 9, 0, 1); hoch = Math.max(hoch, h + .5); x += 9 + a.b + LUECKE; }
    else if (t.art === 'vec' || t.art === 'hat' || t.art === 'bar') { lege(a, x, 0, 1); const klein = t.a.length === 1 && /[a-z]/.test(t.a[0]) && !/[bdfhklt]/.test(t.a[0]), y = klein ? 12.6 : 18.6, m = x + a.b / 2; if (t.art === 'hat') S.push({ eckig: true, p: [[m - 2.6, y], [m + .4, y + 2.6], [m + 3.2, y]] }); else { S.push({ eckig: true, p: [[x, y + .8], [x + Math.max(8, a.b), y + 1]] }); if (t.art === 'vec') S.push({ eckig: true, p: [[x + Math.max(8, a.b) - 2.4, y + 2.8], [x + Math.max(8, a.b), y + 1], [x + Math.max(8, a.b) - 2.4, y - .6]] }); } hoch = Math.max(hoch, y + 3); x += Math.max(8 * +(t.art === 'vec'), a.b) + LUECKE; }
  }
  return { s: S, b: Math.max(0, x - LUECKE), hoch, tief };
}

// ---------------------------------------------------------------- Anschrieb: sammelt Striche in Metern, Ursprung oben links auf dem Blatt
export class Anschrieb {
  constructor(saat = 5) { this.s = []; this.w = zufall(saat); }
  breite(t, h) { return this.masse(t, h).b; }
  masse(t, h) { const q = setze(zerlege(t), zufall(3)), k = h / 16; return { b: q.b * k, hoch: q.hoch * k, tief: -q.tief * k }; } // Breite, Höhe über und Tiefe unter der Grundlinie
  text(x, y, t, h = .075, farbe = 'weiss', wo = 'l') { // h: Höhe eines Großbuchstabens in Metern, y: Grundlinie
    const q = setze(zerlege(t), this.w), k = h / 16, X = wo === 'm' ? x - q.b * k / 2 : wo === 'r' ? x - q.b * k : x, steig = (this.w() - .5) * .012; for (const s of q.s) this.s.push({ farbe, dick: Math.min(1, .55 + h * 5), p: (s.eckig ? s.p : rund(s.p, 6)).map(([a, b]) => [X + (a + b * .13) * k, y - b * k - a * k * steig]) }); return X + q.b * k;
  }
  linie(p, farbe = 'weiss', { glatt = false, dick = 1, ruhig = false } = {}) { // freihändig: lange Geraden zittern ein wenig
    let q = glatt ? rund(p, 6) : p; if (!glatt && !ruhig) { q = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / .12)), z = Math.min(.0022, l * .02); for (let j = 1; j <= n; j++) q.push(j === n ? p[i] : [a + (c - a) * j / n + (this.w() - .5) * z * 2, b + (d - b) * j / n + (this.w() - .5) * z * 2]); } if (q.length > 4) q = rund(q, 3); } this.s.push({ farbe, dick, p: q }); return this;
  }
  strichel(x, y, X, Y, farbe = 'weiss', l = .022) { const L = Math.hypot(X - x, Y - y), n = Math.round(L / l / 2); for (let i = 0; i < n; i++) this.s.push({ farbe, dick: .8, p: [[x + (X - x) * i / n, y + (Y - y) * i / n], [x + (X - x) * (i + .55) / n, y + (Y - y) * (i + .55) / n]] }); return this; }
  pfeil(x, y, X, Y, farbe = 'weiss', { doppelt = false, g = .032 } = {}) { this.linie([[x, y], [X, Y]], farbe); const w = Math.atan2(Y - y, X - x), k = (a, b, v) => this.s.push({ farbe, dick: 1, p: [[a - g * Math.cos(v - .45), b - g * Math.sin(v - .45)], [a, b], [a - g * Math.cos(v + .45), b - g * Math.sin(v + .45)]] }); k(X, Y, w); if (doppelt) k(x, y, w + Math.PI); return this; }
  achsen(x, y, b, h, tx, ty, g = .055) { this.pfeil(x - .03, y, x + b, y); this.pfeil(x, y + .03, x, y - h); this.text(x + b - .01, y + .085, tx, g, 'weiss', 'r'); this.text(x - .035, y - h + .06, ty, g, 'weiss', 'r'); return this; }
  kasten(x, y, b, h, farbe = 'gelb') { return this.linie([[x, y], [x + b, y + .004], [x + b - .003, y + h], [x + .003, y + h - .004], [x, y]], farbe); }
  rahme(x, X, y, h, farbe = 'rot', hoch = 1.5, tief = .75) { const r = h * .5; return this.kasten(x - r, y - h * hoch, X - x + 2 * r, h * (hoch + tief), farbe); } // um einen Text der Höhe h mit der Grundlinie y
  unterstreiche(x, X, y, farbe = 'gelb') { return this.linie([[x, y], [(x + X) / 2, y + .006], [X, y - .003]], farbe, { glatt: true }); }
}
