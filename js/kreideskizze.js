// Zeichenstift für die Skizzen in den Tafelbildern: kleine Bausteine aus Kreidestrichen. Koordinaten in Metern, Ursprung oben
// links in der Skizze, y nach unten. Winkel in Grad, gegen den Uhrzeigersinn, 0 zeigt nach rechts.
import { lese, BAUART } from './schaltung.js';
import { umriss, verfolge, leuchtbox } from './optik.js';

const { PI, sin, cos, hypot, atan2, abs, min, max, sqrt, round, exp } = Math, G = PI / 180;
export const reihe = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

export class Skizze {
  constructor(K, x = 0, y = 0) { Object.assign(this, { K, x, y }); }
  o(p) { return [p[0] + this.x, p[1] + this.y]; }
  l(p, f = 'weiss', w = {}) { this.K.linie(p.map(q => this.o(q)), f, p.length > 2 ? { ruhig: true, ...w } : w); return this; } // Ecken bleiben eckig
  s(p, f = 'weiss', dick = 1) { return this.l(p, f, { glatt: true, dick }); }
  t(x, y, t, h = .05, f = 'weiss', wo = 'm') { this.K.text(x + this.x, y + this.y, t, h, f, wo); return this; }
  p(x, y, X, Y, f = 'weiss', w = {}) { this.K.pfeil(x + this.x, y + this.y, X + this.x, Y + this.y, f, { g: min(.03, hypot(X - x, Y - y) * .4), ...w }); return this; }
  d(x, y, X, Y, f = 'weiss', l) { this.K.strichel(x + this.x, y + this.y, X + this.x, Y + this.y, f, l); return this; }
  b(x, y, r, a, e, f = 'weiss', dick = 1) { const n = max(3, round(abs(e - a) / 22)); return this.s(reihe(n, t => { const w = (a + (e - a) * t) * G; return [x + r * cos(w), y - r * sin(w)]; }), f, dick); }
  k(x, y, r, f = 'weiss', dick = 1) { return this.b(x, y, r, 80, 446, f, dick); }
  punkt(x, y, f = 'weiss', r = .007) { return this.b(x, y, r, 0, 380, f, 1.7); }
  box(x, y, b, h, f = 'weiss', dick = 1) { return this.l([[x, y], [x + b, y], [x + b, y + h], [x, y + h], [x, y]], f, { dick }); }
  // Rechteck, um den Mittelpunkt der Unterkante gedreht
  klotz(x, y, b, h, w = 0, f = 'weiss', dick = 1) { const c = cos(w * G), s = sin(w * G), q = (u, v) => [x + u * c - v * s, y - u * s - v * c]; return this.l([q(-b / 2, 0), q(b / 2, 0), q(b / 2, h), q(-b / 2, h), q(-b / 2, 0)], f, { dick }); }
  boden(x, X, y, f = 'weiss', unten = 1) { this.l([[x, y], [X, y]], f, { dick: 1.1 }); for (let u = x + .02; u < X - .005; u += .045) this.l([[u + .016, y], [u, y + .024 * unten]], f, { dick: .6, ruhig: true }); return this; }
  wand(x, y, Y, seite = -1, f = 'weiss') { this.l([[x, y], [x, Y]], f, { dick: 1.1 }); for (let v = y + .02; v < Y - .005; v += .045) this.l([[x, v], [x + .024 * seite, v + .016]], f, { dick: .6, ruhig: true }); return this; }
  feder(x, y, X, Y, n = 8, r = .02, f = 'weiss') { const L = hypot(X - x, Y - y), c = (X - x) / L, s = (Y - y) / L, q = (u, v) => [x + u * c - v * s, y + u * s + v * c], a = L * .1; return this.l([q(0, 0), q(a, 0), ...Array.from({ length: 2 * n }, (_, i) => q(a + (L - 2 * a) * (i + .5) / (2 * n), i % 2 ? r : -r)), q(L - a, 0), q(L, 0)], f, { ruhig: true }); }
  rolle(x, y, r = .04, f = 'weiss') { return this.k(x, y, r, f).punkt(x, y, f, .004); }
  last(x, y, b = .07, h = .08, f = 'gelb', t = '') { this.box(x - b / 2, y, b, h, f, 1.2); if (t) this.t(x, y + h / 2 + .018, t, .036, f); return this; }
  wagen(x, y, w = 0, f = 'gelb', b = .2, last = 0) { const c = cos(w * G), s = sin(w * G), q = (u, v) => [x + u * c - v * s, y - u * s - v * c]; for (const u of [-.32, .32]) { const [a, e] = q(u * b, .02); this.k(a, e, .018, f); } this.klotz(...q(0, .04), b, .035, w, f, 1.2); for (let i = 0; i < last; i++) this.klotz(...q(0, .077 + i * .032), b * .55, .028, w, 'weiss'); return this; }
  mensch(x, y, h = .3, f = 'weiss') { const r = h * .1; this.k(x, y - h + r, r, f); this.l([[x, y - h + 2 * r], [x, y - h * .42]], f); this.l([[x - h * .14, y], [x, y - h * .42], [x + h * .14, y]], f); return this; }
  achse(x, y, b, h, tx, ty, g = .042) { this.p(x - .02, y, x + b, y).p(x, y + .02, x, y - h); this.t(x + b - .035, y + g * 1.25, tx, g, 'weiss', 'r').t(x - .028, y - h + g * .9, ty, g, 'weiss', 'r'); return this; }
  // Kleines Diagramm; art: Name oder eigene Funktion von 0…1 nach 0…1
  bild(x, y, b, h, tx, ty, art = 'gerade', f = 'gelb') {
    this.achse(x, y, b, h, tx, ty); const F = typeof art === 'function' ? art : { gerade: t => t, konst: () => .62, parabel: t => t * t, wurzel: t => sqrt(t), fall: t => 1 - .8 * t, hyperbel: t => .16 / (t * .9 + .1) * .9 + .02, steigt: t => 1 - exp(-3.6 * t), faellt: t => exp(-3.6 * t), sinus: t => .5 + .42 * sin(4 * PI * t), knick: t => t < .62 ? 0 : (t - .62) / .38 * .95, gedaempft: t => .5 + .45 * exp(-2.4 * t) * cos(6 * PI * t) }[art];
    return this.s(reihe(art === 'gerade' || art === 'konst' ? 2 : typeof art === 'function' ? 72 : 30, t => [x + b * .86 * t, y - h * .84 * F(t)]), f, 1.3);
  }
  spule(x, y, b, r, n = 7, f = 'gelb') { return this.s(reihe(n * 10, t => { const w = t * n * 2 * PI; return [x + b * t + r * .22 * (1 - cos(w)), y - r * cos(w)]; }), f, 1.1); }
  magnet(x, y, b, h, links = 'N') { const m = x + b / 2; this.box(x, y, b, h, 'weiss', 1.1).l([[m, y], [m, y + h]]); const [a, c] = links === 'N' ? ['rot', 'gruen'] : ['gruen', 'rot']; return this.t(x + b / 4, y + h / 2 + .02, links, .042, a).t(x + b * .75, y + h / 2 + .02, links === 'N' ? 'S' : 'N', .042, c); }
  messer(x, y, t, f = 'blau', r = .04) { return this.k(x, y, r, f).t(x, y + r * .48, t, r * 1.05, f); }
  linse(x, y, h, sammel = true, f = 'blau') { const g = .024, v = sammel ? 1 : -1; this.l([[x, y - h], [x, y + h]], f, { dick: 1.2 }); for (const u of [-1, 1]) this.l([[x - g, y + u * (h - v * g)], [x, y + u * h], [x + g, y + u * (h - v * g)]], f, { dick: 1.2 }); return this; }
  lampe(x, y, r = .035, f = 'gelb') { const c = r * .7; return this.k(x, y, r, f).l([[x - c, y - c], [x + c, y + c]], f).l([[x - c, y + c], [x + c, y - c]], f); }
  sonne(x, y, r = .05, f = 'gelb') { this.k(x, y, r, f, 1.3); for (let i = 0; i < 10; i++) { const w = i * 36 * G; this.l([[x + (r + .014) * cos(w), y + (r + .014) * sin(w)], [x + (r + .036) * cos(w), y + (r + .036) * sin(w)]], f); } return this; }
  schraffur(x, y, r, a, e, f = 'weiss', n = 6) { for (let i = 1; i < n; i++) { const u = -r + 2 * r * i / n, h = sqrt(r * r - u * u); this.l([[x + (a ? 0 : u), y + (a ? u : 0)], [x + (a ? e * h : u), y + (a ? u : e * h)]], f, { dick: .7, ruhig: true }); } return this; }
}

// ---------------------------------------------------------------- Schaltplan im Raster, Zeichenkürzel wie beim Steckplan
// Leitung: Buchstaben der offenen Seiten (l, r, o, u). Bauteile nach dem ersten Buchstaben: Q Quelle, B Batterie, L Lampe, R Widerstand, S Schalter,
// U Umschalter, A Strommesser, V Spannungsmesser, C Kondensator, D Diode, E Leuchtdiode, F Fotowiderstand, H Heißleiter, K Kaltleiter, P Drehwiderstand,
// T Transistor, I Spule, J Relaisspule, N Relaiskontakt, G Glimmlampe, X Sicherung, M Motor, Y Fotodiode, Z Solarzelle, W Bimetall, O offene Stelle
const FARBE = { Q: 'gelb', B: 'gelb', Z: 'gelb', Y: 'gelb', L: 'gelb', G: 'gelb', E: 'rot', A: 'blau', V: 'blau', R: 'gruen', H: 'gruen', K: 'gruen', F: 'gruen', P: 'gruen', C: 'rot', I: 'rot', J: 'rot', X: 'rot', W: 'rot' };
const BAU = { U: 'um', T: 'npn', P: 'poti', N: 'kontakt' }, SEITE = { l: [-1, 0], r: [1, 0], o: [0, -1], u: [0, 1] }, RUND = 'loru';
export function schaltplan(S, plan, texte = {}, [x0, y0, B, H] = [.02, .02, 1.12, .58]) {
  const zeilen = plan.length, spalten = max(...plan.map(z => z.trim().split(/\s+/).length)), sx = min(.3, B / spalten), sy = min(.24, H / zeilen), g = min(sx, sy) * .5, X0 = x0 + (B - sx * spalten) / 2, Y0 = y0 + (H - sy * zeilen) / 2, r = min(.05, g * .72);
  for (const q of lese(plan)) {
    const x = X0 + (q.s + .5) * sx, y = Y0 + (q.z + .5) * sy, rand = s => [x + SEITE[s][0] * sx / 2, y + SEITE[s][1] * sy / 2];
    if (q.leitung) { const L = q.leitung; if (L.length === 2) S.l([rand(L[0]), [x, y], rand(L[1])]); else { for (const s of L) S.l([[x, y], rand(s)]); if (L.length > 2) S.punkt(x, y); } continue; }
    const art = q.name[0], w = q.w * 90, pol = p => RUND[(RUND.indexOf(BAUART[BAU[art] || 'zwei'][p]) + q.w) % 4], c = cos(w * G), s = sin(w * G), D = (u, v) => [x + u * c - v * s, y + u * s + v * c], f = FARBE[art] || 'weiss', T = texte[q.name], quer = q.w % 2; // u entlang des Bauteils von a nach b, v quer dazu
    const zu = (p, u, v = 0) => S.l([rand(pol(p)), D(u, v)]), beide = u => { zu('a', -u); zu('b', u); }, sag = (t, h = .036) => quer ? 'HKFDCJ'.includes(art) ? S.t(x - r * 1.25 - .012, y + h * .45, t, h, f, 'r') : S.t(x + r * 1.25 + .012, y + h * .45, t, h, f, 'l') : S.t(x, y - r * 1.05 - .012, t, h, f), pfeile = v => { for (const k of [-.3, .35]) { const a = D(k * r, -r * .75), b = D(k * r + r * .55, -r * 1.65); v > 0 ? S.p(...a, ...b, f) : S.p(...b, ...a, f); } };
    if (art === 'O') { for (const p of ['a', 'b']) { const e = p === 'a' ? -1 : 1; zu(p, e * r); S.k(...D(e * r, 0), .009); } if (T) sag(T); }
    else if (art === 'Q') { S.k(...D(-r * .9, 0), .011, f).k(...D(r * .9, 0), .011, f); zu('a', -r * .9 - .011); zu('b', r * .9 + .011); const t = T || ['+', '–']; if (typeof t === 'string') sag(t, .042); else { const n = quer ? [-.036, .014] : [0, -.024], a = D(-r * .9, 0), b = D(r * .9, 0); S.t(a[0] + n[0], a[1] + n[1], t[0], .04, f).t(b[0] + n[0], b[1] + n[1], t[1], .04, f); } }
    else if (art === 'B') { beide(.012); S.l([D(-.012, -r), D(-.012, r)], f).l([D(.012, -r * .5), D(.012, r * .5)], f, { dick: 1.9 }); if (T) sag(T); }
    else if ('AVM'.includes(art)) { beide(r); S.k(x, y, r, f).t(x, y + r * .48, art === 'V' && T === '~' ? 'V' : art, r * 1.05, f); if (T) sag(T); }
    else if (art === 'L') { beide(r); S.lampe(x, y, r, f); if (T) sag(T); }
    else if (art === 'G') { beide(r); S.k(x, y, r, f).l([D(-r * .25, -r * .55), D(-r * .25, r * .55)], f).l([D(r * .25, -r * .55), D(r * .25, r * .55)], f); if (T) sag(T); }
    else if ('RHKFXJ'.includes(art)) { const a = r * 1.15, b = r * .48; beide(art === 'X' ? 0 : a); S.l([D(-a, -b), D(a, -b), D(a, b), D(-a, b), D(-a, -b)], f, { dick: 1.2 }); if (art === 'H' || art === 'K') S.l([D(-a * .9, b * 2), D(-a * .5, b * 2), D(a * .75, -b * 2)], f); if (art === 'F') pfeile(-1); if (art === 'J') S.l([D(-a * .35, b), D(a * .35, -b)], f); if (T) sag(T); else if (art === 'H') sag('NTC'); else if (art === 'K') sag('PTC'); }
    else if (art === 'P') { const a = r * 1.15, b = r * .48; beide(a); S.l([D(-a, -b), D(a, -b), D(a, b), D(-a, b), D(-a, -b)], f, { dick: 1.2 }); S.p(...rand(pol('c')), ...D(0, b), f, { g: .022 }); if (T) quer ? S.t(x - r * .9, y + .014, T, .036, f, 'r') : sag(T); }
    else if (art === 'S') { zu('a', -r * .85); zu('b', r * .85); S.punkt(...D(-r * .85, 0)).l([D(-r * .85, 0), D(r * .75, -r * .7)], f, { dick: 1.2 }); if (T) sag(T); }
    else if (art === 'U') { zu('a', -r * .8); zu('b', r * .8); S.k(...D(-r * .8, 0), .008).k(...D(r * .8, 0), .008); const o = D(0, -r); S.l([rand(pol('c')), o]).punkt(...o).l([o, D(-r * .7, -r * .1)], f, { dick: 1.2 }); if (T) S.t(x + r * 1.2, y - r * .5, T, .036, f, 'l'); }
    else if (art === 'N') { const o = D(0, -r); S.l([rand(pol('c')), o]).punkt(...o).l([o, D(r * .1, r * .5)], f, { dick: 1.2 }); S.k(...D(0, r * .7), .008).l([D(0, r * .8), rand(pol('a'))]); S.k(...D(r * .75, 0), .008).l([D(r * .85, 0), rand(pol('b'))]); }
    else if (art === 'C') { beide(.011); for (const u of [-.011, .011]) S.l([D(u, -r), D(u, r)], f, { dick: 1.3 }); if (T) sag(T); }
    else if ('DEYZ'.includes(art)) { const a = r * .62; beide(a); S.l([D(-a, -r * .7), D(-a, r * .7), D(a, 0), D(-a, -r * .7)], f).l([D(a, -r * .7), D(a, r * .7)], f, { dick: 1.2 }); if (art === 'E') pfeile(1); if (art === 'Y' || art === 'Z') pfeile(-1); if (T) sag(T); }
    else if (art === 'I') { const n = 4, a = r * 1.25; beide(a); S.s(reihe(n * 6, t => { const u = -a + 2 * a * t; return D(u, -abs(sin(t * n * PI)) * r * .62); }), f, 1.2); if (T) sag(T); }
    else if (art === 'W') { zu('a', -r); zu('b', r * .85); S.l([D(-r, .006), D(r * .8, .006)], f, { dick: 1.3 }).l([D(-r, -.006), D(r * .8, -.006)], 'gelb', { dick: 1.1 }); if (T) sag(T); }
    else if (art === 'T') { const R = r * 1.05, m = [x + r * .1, y]; S.k(...m, R); S.l([rand(pol('c')), [x - r * .35, y]]).l([[x - r * .35, y - r * .55], [x - r * .35, y + r * .55]], 'weiss', { dick: 1.4 }); S.l([rand('o'), [x, y - r * .75], [x - r * .35, y - r * .2]]); S.p(x - r * .35, y + r * .2, x, y + r * .75, 'weiss', { g: .02 }).l([[x, y + r * .75], rand('u')]); if (T) S.t(x + r * 1.35, y + .014, T, .036, 'weiss', 'l'); }
  }
  return S;
}

// ---------------------------------------------------------------- Strahlengang aus der Rechnung der Optikkästen
// szene: wie in optikversuche.js; gibt die Abbildung von Tischkoordinaten auf die Skizze zurück
const FARBEN = { 620: 'rot', 540: 'gruen', 450: 'blau', 560: 'gelb' };
export function strahlengang(S, szene, { mitte = [0, 0], m = 4.2, um = [.56, .3], nm = [560], b = .56, h = .3, schwach = .2, lang = .5 } = {}) {
  const P = q => [um[0] + (q[0] - mitte[0]) * m, um[1] + (q[1] - mitte[1]) * m], K = szene.koerper || [], innen = q => abs(q[0] - um[0]) <= b + 1e-6 && abs(q[1] - um[1]) <= h + 1e-6;
  const schneide = (p, q) => { // am Rand der Skizze abschneiden
    let a = 0, e = 1; for (const i of [0, 1]) { const d = q[i] - p[i], lo = um[i] - (i ? h : b), hi = um[i] + (i ? h : b); if (abs(d) < 1e-9) { if (p[i] < lo || p[i] > hi) return null; continue; } const t = [(lo - p[i]) / d, (hi - p[i]) / d].sort((x, y) => x - y); a = max(a, t[0]); e = min(e, t[1]); } return e - a < .01 ? null : [a, e].map(t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); };
  for (const k of K) { const f = k.stoff === 'glas' || k.stoff === 'wasser' ? 'blau' : k.stoff === 'filter' ? { rot: 'rot', gruen: 'gruen', blau: 'blau', gelb: 'gelb' }[k.filter] || 'weiss' : 'weiss', p = umriss(k, 14).map(P); if (p.length < 3 || k.kanten.length < 3) { const [a, e] = [P(k.kanten[0].a), P(k.kanten[0].b)]; if (innen(a) && innen(e)) S.l([a, e], f, { dick: 1.8 }); continue; } if (p.some(innen)) S.l([...p, p[0]], f, { dick: 1.2, ruhig: true }); }
  for (const z of szene.skizze || []) if (z.p.every(q => innen(P(q)))) S.l(z.p.map(P), z.farbe ? 'rot' : 'weiss', { ruhig: true, dick: z.dick ? 1.8 : 1 });
  for (const q of szene.quellen) for (const l of leuchtbox(q)) for (const n of nm) { const aus = []; verfolge(l.p, l.d, n, 1, K, aus, lang); for (const s of aus) if (s.I > schwach) { const e = schneide(P(s.a), P(s.b)); if (e) S.l(e, FARBEN[n] || 'gelb', { ruhig: true, dick: 1.1 }); } }
  return P;
}
