// Kondensatorversuche mit dem stabilisierten Netzgerät NEVA 5224 (A313, Schrank 2) und der Tischstoppuhr NEVA (A315, Schrank 2):
// Die Spannung steigt oder fällt gleichmäßig, dadurch bleibt der Ladestrom konstant. Aufbau nach der Anleitung NEVA 5900 772.
// Rechnungen und Texte in schrankauftraege2.js
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, ring, seiten, reihe, quer, tief, kugel } from './nachbau.js';
import { zahl as n, klemm, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { kondplatte, plattenfuss } from './oberschrankgeraete.js';
import { achsen, regler, wahl } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { NEVA, REIHE, UNBEKANNT, NPLATTEN, NSTOFFE, ladestrom, plattenkapazitaet, stromtext } from './schrankauftraege2.js';

const { PI, sqrt, min, max, abs, round } = Math, flach = PI / 2;
neueMaterialien({
  nkSockel: { color: '#5b3a22', roughness: .5 }, nkBecher: { color: '#b9bdbf', roughness: .38, metalness: .65 }, nkGelb: { color: '#d9a516', roughness: .45 }, nkBraun: { color: '#a5682f', roughness: .6 }, nkGrau: { color: '#7d858a', roughness: .5 }, nkMantel: { color: '#24272b', roughness: .55 },
  nkAcht: front(300, 260, '#c5c9cb', [['MP', 150, 60, 44, '#23272b', 800], ['8 µF', 150, 140, 62, '#23272b', 800], ['250 V –', 150, 212, 34, '#23272b']], null, { roughness: .45, metalness: .35 }),
  nkFrage: front(120, 120, '#f4f1e6', [['C = ?', 60, 74, 40, '#23272b', 700]], null, { roughness: .8 }),
  nkPlaste: { color: '#d8e6dc', transparent: true, opacity: .72, roughness: .25 }
});
// Kondensator auf Holzsockel, Buchsen bei (±.034, .016, .02). art −1: 8 µF, sonst einer der fünf unbekannten
const BU = [.034, .018, .02];
export function sockelkondensator(s, art = -1) {
  s.kasten('nkSockel', .096, .012, .06, 0, .006, 0); for (const a of seiten) s.zyl(a < 0 ? 'rot' : 'blau', .0058, .007, a * BU[0], .0152, BU[2], { n: 20 }).zyl('schwarz', .0022, .0012, a * BU[0], .0192, BU[2], { n: 12 });
  if (art < 0) { s.kasten('nkBecher', .056, .07, .032, 0, .047, -.01); bild(s, 'nkAcht', .05, .043, 0, .048, .0065); for (const a of seiten) s.zyl('spWeiss', .005, .008, a * .015, .086, -.01, { n: 16 }).zyl('chrom', .0022, .008, a * .015, .092, -.01, { n: 12 }).rohr('schwarz', [[a * .015, .093, -.01], [a * .036, .09, -.008], [a * .042, .05, .004], [a * BU[0], .014, .014]], .0014, 18); return; }
  bild(s, 'nkFrage', .017, .017, 0, .0125, .0215, -flach);
  const drahtig = (y, x) => { for (const a of seiten) s.rohr('chrom', [[a * x, y, -.008], [a * (x + .006), y, -.008], [a * .038, y * .6 + .005, 0], [a * BU[0], .013, .012]], .0009, 18); };
  if (art === 0) { s.zyl('nkBecher', .013, .05, 0, .038, -.008, { n: 32 }).zyl('schwarz', .0134, .004, 0, .014, -.008, { n: 32 }); drahtig(.018, .012); }
  if (art === 1) { s.zyl('nkGelb', .009, .034, 0, .026, -.008, { ...quer, n: 28 }); drahtig(.026, .016); }
  if (art === 2) { s.kasten('nkGrau', .06, .1, .036, 0, .062, -.008); for (const a of seiten) s.zyl('spWeiss', .006, .009, a * .016, .116, -.008, { n: 18 }).rohr('schwarz', [[a * .016, .12, -.008], [a * .038, .116, -.008], [a * .044, .06, .004], [a * BU[0], .014, .014]], .0014, 20); }
  if (art === 3) { s.zyl('nkBraun', .009, .0035, 0, .03, -.008, { ...tief, n: 30 }); for (const a of seiten) s.rohr('chrom', [[a * .004, .024, -.008], [a * .005, .017, -.006], [a * .02, .015, .004], [a * BU[0], .014, .014]], .0008, 14); }
  if (art === 4) { for (const i of reihe(4)) ring(s, 'nkMantel', .024 + (i % 2) * .0015, .0024, 0, .0148 + i * .0044, -.006, flach); for (const a of seiten) s.rohr('nkMantel', [[a * .018, .02, .01], [a * .026, .022, .016], [a * BU[0], .02, BU[2]]], .002, 12); }
}
MODELLE.neKondensator = { baue: (s, _, e = {}) => { if (e.art !== undefined) return sockelkondensator(s, e.art); s.kasten('nkSockel', .108, .004, .2, 0, .002, 0); for (const a of seiten) s.kasten('nkSockel', .004, .03, .2, a * .054, .015, 0).kasten('nkSockel', .104, .03, .004, 0, .015, a * .098); const alt = s.basis.clone(); for (const [art, z, w] of [[-1, -.062, 0], [-1, .005, 0], [1, .067, 0]]) { s.ort(0, .004, z, w); s.basis.premultiply(alt); sockelkondensator(s, art); } s.basis.copy(alt); }, blick: .5, schatten: [.3] };

// ---------------------------------------------------------------- Gemeinsamer Aufbau
const ZAHLEN = { 1e-9: ['1', 'nA'], 1e-8: ['10', 'nA'], 1e-7: ['100', 'nA'], 1e-6: ['1000', 'nA'], 3e-5: ['30', 'µA'], 1e-4: ['100', 'µA'], 1e-3: ['1', 'mA'], 3e-3: ['3', 'mA'] };
const halbe = t => { const h = +t / 2; return String(h).replace('.', ','); }, bereich = (I, B) => { const i = B.findIndex(b => abs(I) <= b * 1.02); return i < 0 ? B.length - 1 : i; };
function geraete(A, p, { uhr, netz, volt, amp, strom, B }) {
  ausruesten(A); const Z = -.1, N = A.geraet('vsNeva5224', netz, Z), Uz = N.skala([59, 37, 56, 34], ['0', '50', '100', '150', '200', '250'], 'V', { teil: 5, px: 4 }), k4 = N.zeiger(156, 30, 9), k3 = N.zeiger(156, 101, 9);
  A.gruppe(s => MODELLE.vorSynchronmotor.baue(s, 0, { lose: true }), uhr, 0, Z); const zeiger = A.dreh(s => s.kasten('schwarz', .006, .121, .005, 0, .0508, 0).zyl('schwarz', .012, .007, 0, 0, -.001, { ...tief, n: 24 }), uhr, .184, Z + .117);
  const h = N.ort(156, 62, 0), hebel = A.gruppe(s => { s.zyl('chrom', .0032, .022, 0, 0, .011, { ...tief, n: 14, r2: .0024 }); kugel(s, 'chrom', .0044, 0, 0, .023, 16); }, ...h); A.gruppe(s => s.zyl('chrom', .0078, .005, 0, 0, .002, { ...tief, n: 6 }), ...h);
  A.klick([.034, .044, .04], [h[0], h[1], h[2] + .012], 'Kippschalter umlegen', () => { const z = p.z; z.h = z.h !== 1 ? 1 : z.vor === 2 && z.U > 0 ? 0 : 2; });
  const V = volt === undefined ? null : A.geraet('vsDemoMV', volt, Z, 0), Vz = V?.skala([16, 19, 203, 166], ['0', '50', '100', '150', '200', '250'], 'V', { teil: 5, px: 13, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 46 }), M = amp === undefined ? null : A.geraet('vsMessrot', amp, -.12);
  const I = A.geraet('vsDemoMA', strom, Z, -.1), Iz = B.map(b => { const [t, e] = ZAHLEN[b], f = I.skala([16, 19, 203, 166], ['−' + t, '−' + halbe(t), '0', halbe(t), t], e, { teil: 5, px: 13, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 46 }); return { f, netz: I.g.children.at(-1) }; });
  A.leiste([uhr, Z - .12, .05], [netz, Z - .14, .05], ...(M ? [[amp, Z - .15, .05]] : []));
  for (const [a, mx] of [[-1, 104], [1, 117]]) { const o = N.ort(mx, 26); A.kabel('schwarz', [uhr + a * .016, .035, Z + .092], [[uhr + .05 + a * .006, .02, Z + .13], [uhr + .135, .03 - a * .008, Z + .13], [netz - .1 + a * .004, .1, Z + .135], [netz - .05, .19 + a * .004, Z + .15]], o); }
  const plus = N.ort(125, 171, .012), null_ = N.ort(111, 171, .012);
  if (V) { A.kabel('rot', plus, [[plus[0] + .012, .012, .06], [volt - .02, .012, .07]], V.ort(113, 319)); A.kabel('blau', null_, [[null_[0] + .012, .006, .075], [volt + .01, .006, .085]], V.ort(130, 319)); }
  return { plus, null_, ein: I.ort(221, 319), aus: I.ort(112, 319), amp: M && { ein: M.ort(25, 109), erde: M.ort(32, 120), aus: M.ort(118, 105), aus0: M.ort(118, 118) }, zeige(z) {
    Uz(z.U / 250); Vz?.(z.U / 250); const q = 2.3 - z.r / 4 * 4.2; k4(q); k3(q); zeiger(-z.t / 60 * 2 * PI); hebel.rotation.x = [.42, 0, -.42][z.h]; const b = bereich(z.letzt, B); Iz.forEach((s, i) => { s.netz.visible = i === b; }); Iz[b].f(.5 + z.I / B[b] / 2);
  } };
}
const START = { h: 1, vor: 1, r: 0, U: 0, t: 0, I: 0, letzt: 0, halt: 0, kurve: [] }, RATEN = NEVA.raten.map(r => n(r, r < 5 ? 1 : 0) + ' V/s');
const nullen = z => { z.h = z.vor = 1; z.U = z.t = z.I = 0; z.kurve = []; };
const schritt = (kapaz, z, dt, p) => {
  const rate = NEVA.raten[z.r], r = (z.h - 1) * rate; let I = 0;
  if (r) {
    z.vor = z.h; const ziel = r > 0 ? [250, 100, 200][z.halt] : 0, vor = z.U; let u = vor + r * dt, dauer = dt; if (r > 0 && vor >= 250 || r < 0 && vor <= 0) { z.h = 1; p.melde(r > 0 ? 'Der Höchstwert von 250 Volt ist erreicht.' : 'Die Spannung ist schon null.'); return; }
    if (r > 0 && vor < ziel && u >= ziel || r < 0 && u <= 0 || u > 250) { u = u > 250 ? 250 : r > 0 ? ziel : 0; dauer = abs((u - vor) / r); z.h = 1; }
    z.U = u; z.t += dauer; I = z.letzt = ladestrom(kapaz(z), r);
  }
  z.I += (I - z.I) * min(1, dt * 7); if (abs(z.I) < 1e-14) z.I = 0; const e = z.kurve.at(-1); if (r && (!e || z.t > e[0] + .15)) z.kurve.push([z.t, z.U, I]);
};
const schalter = p => wahl(p, 'Kippschalter am Netzgerät', 'h', ['unten: sinken', 'Mitte', 'oben: steigen']), tempo = p => wahl(p, 'Regler 3 und 4', 'r', RATEN), anhalten = p => wahl(p, 'Anhalten', 'halt', ['von Hand', 'bei 100 V', 'bei 200 V']);
const ablesung = z => werte(['Voltmeter', () => n(z.U, 0) + ' V'], ['Amperemeter', () => stromtext(z.I)], ['Stoppuhr', () => n(z.t, 1) + ' s']);

// ---------------------------------------------------------------- Versuch 1 und 2: Strom und Spannungsänderung
const KY = .16, KA = .1, KB = .235, ka = z => REIHE[z.c].C;
const strom = {
  strom: true, blick: [-.06, .15, 0, 1.3, .6, -.05, .26], details: [[-.25, .17, 0, .62, .4, .02, .06], [.31, .2, 0, .36, .36, -.1, .05], [.17, .05, KY, .36, .24, -.05, .6]], blicke: ['Aufbau', 'Netzgerät', 'Amperemeter', 'Kondensatoren'],
  wissen: 'Hebel oben: Die Spannung steigt gleichmäßig. Hebel unten: Sie sinkt genauso schnell. In der Mitte bleibt sie stehen. Die Stoppuhr läuft nur, solange der Hebel oben oder unten steht. Der Kondensator wird erst angeschlossen, wenn die Spannung null ist, sonst zerstört der Stromstoß das Messgerät.',
  start: { ...START, c: 0 },
  felder: (p, z) => { const bis = () => max(40, Math.ceil((z.kurve.at(-1)?.[0] || 0) / 20) * 20), Im = () => { const m = max(5e-6, ...z.kurve.map(k => abs(k[2]))) * 1e6; return [20, 50, 100, 200, 400, 800].find(v => v >= m) || 800; }; return [
    schalter(p), tempo(p), wahl(p, 'Kondensatoren', 'c', REIHE.map(r => r.n), () => { nullen(z); }), tasten(knopf('Zurück auf null', () => nullen(z))), ablesung(z),
    anzeige('Spannung', 130, g => { const q = achsen(g, 130, [0, bis(), 4, 0, 't in s'], [0, 250, 5, 0, 'U in V']); if (z.kurve.length > 1) q.zug(z.kurve); }),
    anzeige('Strom', 130, g => { const m = Im(), q = achsen(g, 130, [0, bis(), 4, 0, 't in s'], [-m, m, 4, 0, 'I in µA']); if (z.kurve.length > 1) q.zug(z.kurve.map(k => [k[0], k[2] * 1e6]), '#ffc66a'); })
  ]; },
  takt: (z, dt, p) => schritt(ka, z, dt, p),
  zeile: z => [REIHE[z.c].n.replace(' µF', ''), n((z.h - 1) * NEVA.raten[z.r], 1), n(ka(z) * (z.h - 1) * NEVA.raten[z.r] * 1e6, 0)],
  bau(A, p) {
    const G = geraete(A, p, { uhr: -.52, netz: -.25, volt: .02, strom: .32, B: [1e-4, 1e-3] }), K2 = A.gruppe(s => sockelkondensator(s), KB, 0, KY); A.gruppe(s => sockelkondensator(s), KA, 0, KY);
    const a = ['rot', 'schwarz', 'schwarz', 'schwarz', 'blau'].map(f => A.schnur(f)), b = (x, v) => [x + v * BU[0], BU[1] + .002, KY + BU[2]];
    A.zeige = z => {
      G.zeige(z); const c = z.c; K2.position.set(...(c ? [KB, 0, KY] : [.42, 0, KY + .03])); const a1 = b(KA, -1), b1 = b(KA, 1), a2 = b(KB, -1), b2 = b(KB, 1), ende = c === 2 ? b2 : b1;
      a[0](G.plus, [G.plus[0] + .02, .02, .08], [KA - .14, .008, KY + .02], [KA - .06, .03, KY + .035], a1); a[1](ende, [ende[0] + .02, .035, KY + .05], [.33, .008, KY + .01], G.ein); a[4](G.aus, [.4, .006, .06], [.3, .005, .215], [0, .005, .235], [G.null_[0] + .03, .01, .12], G.null_);
      a[2].da(!!c); a[3].da(c === 1); if (c === 1) { a[2](a1, [a1[0] + .01, .035, KY + .07], [a2[0] - .01, .035, KY + .07], a2); a[3](b1, [b1[0] + .01, .03, KY + .05], [b2[0] - .01, .03, KY + .05], b2); } if (c === 2) a[2](b1, [(b1[0] + a2[0]) / 2, .035, KY + .045], a2);
    };
  }
};
// ---------------------------------------------------------------- Versuch 3: Unbekannte Kapazität
const ux = i => -.17 + i * .125, uk = z => UNBEKANNT[z.c].C, mitAmp = z => ladestrom(uk(z), NEVA.raten[z.r]) < 1.2e-6;
const stoppt = {
  strom: true, blick: [-.04, .15, .02, 1.34, .62, -.05, .3], details: [[-.36, .17, 0, .6, .4, .02, .06], [.42, .2, 0, .4, .38, -.1, .05], [ux(2), .05, KY, .68, .26, 0, .55]], blicke: ['Aufbau', 'Netzgerät und Uhr', 'Strommessung', 'Kondensatoren'],
  wissen: 'Netzgerät und Stoppuhr starten und stoppen gemeinsam. Der Messverstärker wandelt sehr kleine Ströme in eine Spannung bis 10 Volt um. Auf der Skala steht hier gleich der Strom. Beim Koaxialkabel bilden Innenleiter und Geflecht den Kondensator. Bei so kleinen Strömen stört schon eine Handbewegung in der Nähe die Messung.',
  start: { ...START, c: 0, r: 2, halt: 1 },
  felder: (p, z) => [
    wahl(p, 'Kondensator', 'c', UNBEKANNT.map(u => u.n), i => { nullen(z); z.r = NEVA.raten.indexOf(UNBEKANNT[i].rate); }), schalter(p), anhalten(p), tempo(p), tasten(knopf('Zurück auf null', () => nullen(z))), ablesung(z), werte(['Strommessung', () => mitAmp(z) ? 'mit Messverstärker' : 'direkt'])
  ],
  takt: (z, dt, p) => schritt(uk, z, dt, p),
  zeile: z => [UNBEKANNT[z.c].n, stromtext(z.letzt), n(z.t, 1), n(z.U, 0), ''], gesperrt: z => z.h !== 1 || !z.t || z.U < 5,
  bau(A, p) {
    const G = geraete(A, p, { uhr: -.54, netz: -.28, volt: -.03, amp: .2, strom: .43, B: [1e-8, 1e-6, 3e-5, 3e-3] }); UNBEKANNT.forEach((u, i) => { const g = A.gruppe(s => sockelkondensator(s, i), ux(i), 0, KY); A.klick([.1, .08, .07], [0, .03, 0], u.n + ' anschließen', () => { const z = p.z; if (z.c === i) return; z.c = i; nullen(z); z.r = NEVA.raten.indexOf(u.rate); }, null, g); });
    const s = ['rot', 'schwarz', 'blau', 'rot', 'blau'].map(f => A.schnur(f)), M = G.amp;
    A.zeige = z => {
      G.zeige(z); const x = ux(z.c), a = [x - BU[0], BU[1] + .002, KY + BU[2]], b = [x + BU[0], BU[1] + .002, KY + BU[2]], m = mitAmp(z), ziel = m ? M.ein : G.ein;
      s[0](G.plus, [G.plus[0] + .02, .02, .07], [G.plus[0] + .03, .008, KY - .05], ...(z.c ? [[a[0] - .1, .006, KY + .065]] : []), [a[0] - .02, .03, KY + .05], a);
      s[1](b, [b[0] + .02, .03, KY + .055], ...(z.c < 4 ? [[max(b[0] + .1, .26), .006, KY + .07]] : []), [m ? .17 : .4, .012, m ? .07 : .1], ziel);
      s[2](m ? M.erde : G.aus, [m ? .2 : .47, .006, m ? .09 : .1], [m ? .16 : .42, .005, .225], [-.1, .005, .24], [G.null_[0] + .02, .008, .14], G.null_);
      s[3].da(m); s[4].da(m); if (m) { s[3](M.aus, [.3, .04, .06], [.36, .02, .08], G.ein); s[4](M.aus0, [.29, .02, .075], [.37, .01, .1], G.aus); }
    };
  }
};
// ---------------------------------------------------------------- Plattenkondensator, Messung mit dem Messverstärker
const PX = -.03, PY = .175, PZ = .03, pk = z => plattenkapazitaet(z.a, z.d, z.s);
const platten = {
  strom: true, blick: [-.04, .16, 0, 1.34, .62, -.05, .24], details: [[PX, .17, PZ, .42, .36, -.4, .2], [.4, .2, 0, .4, .36, -.1, .05], [-.45, .17, 0, .56, .4, .02, .06]], blicke: ['Aufbau', 'Platten', 'Strommessung', 'Netzgerät und Uhr'],
  wissen: 'Die Kunststoffplatten füllen den Spalt immer ganz aus. Der Messverstärker wandelt den kleinen Strom in eine Spannung um, auf der Skala steht hier gleich der Strom. Am Rand der Platten ist das Feld nicht gleichförmig, und die Leitungen haben selbst eine kleine Kapazität. Beides ist hier weggelassen.',
  start: { ...START, r: 4, a: 0, d: 1, s: 0 },
  felder: (p, z) => [schalter(p), tempo(p), wahl(p, 'Plattenfläche', 'a', NPLATTEN.map(a => a + ' cm²'), () => nullen(z)), regler(p, 'Plattenabstand', 'd', 1, 5, 1, 'mm', 0, () => nullen(z)), wahl(p, 'Zwischen den Platten', 's', NSTOFFE.map(s => s.n), () => nullen(z)), tasten(knopf('Zurück auf null', () => nullen(z))), ablesung(z)],
  takt: (z, dt, p) => schritt(pk, z, dt, p),
  zeile: z => [NPLATTEN[z.a], z.d, NSTOFFE[z.s].n, z.letzt ? n(abs(ladestrom(pk(z), NEVA.raten[z.r])) * 1e9, 2) : ''],
  bau(A, p) {
    const G = geraete(A, p, { uhr: -.58, netz: -.33, amp: .2, strom: .43, B: [1e-9, 1e-8, 1e-7] }), R0 = sqrt(NPLATTEN[0] / PI) / 100, M = G.amp; A.gruppe(s => s.kasten('spGrauguss', .3, .012, .05, .05, .006, 0), PX, 0, PZ);
    const fuss = a => A.gruppe(s => { const B = s.basis; s.basis = B.clone(); s.ort(a * .036, .012, 0); plattenfuss(s, PY - .012); s.basis = B; }, PX, 0, PZ), satz = a => NPLATTEN.map(f => A.gruppe(s => { if (a > 0) s.ort(0, 0, 0, PI); kondplatte(s, R0 * sqrt(f / NPLATTEN[0])); }, PX, PY, PZ)); fuss(-1); const F = fuss(1), L = satz(-1), R = satz(1), dick = NPLATTEN.map(f => A.gruppe(s => { const r = R0 * sqrt(f / NPLATTEN[0]) * 1.03; s.kasten('nkPlaste', 1, 2 * r, 2 * r, 0, 0, 0); }, PX, PY, PZ));
    for (const r of R) A.zieh([.06, .24, .24], [.02, 0, 0], 'Plattenabstand ändern', { entlang: [1, 0, 0], beginn: () => p.z.d, zieh: (d, v) => { const neu = round(klemm(v + d * 200, 1, 5)); if (neu !== p.z.d) { p.z.d = neu; nullen(p.z); } } }, r);
    const plus = A.schnur('rot'), minus = A.schnur('schwarz'); A.kabel('blau', M.erde, [[.17, .006, .1], [.05, .005, .17], [-.2, .005, .15]], G.null_); A.kabel('rot', M.aus, [[.3, .04, .06], [.36, .02, .08]], G.ein); A.kabel('blau', M.aus0, [[.29, .02, .075], [.37, .01, .1]], G.aus);
    A.zeige = z => {
      G.zeige(z); const x = PX + z.d / 1000; F.position.x = x; [L, R, dick].forEach((q, k) => q.forEach((g, i) => { g.visible = i === z.a && (k < 2 || z.s === 1); if (k === 1) g.position.x = x; if (k === 2) { g.position.x = PX + z.d / 2000; g.scale.x = max(1e-4, z.d / 1000 - .0002); } }));
      plus(G.plus, [G.plus[0] + .02, .03, .06], [PX - .12, .05, .1], [PX - .05, PY, PZ + .018]); minus([x + .05, PY, PZ + .018], [x + .1, .09, .11], [.14, .03, .08], M.ein);
    };
  }
};
export const NEVAVERSUCHE = { nevastrom: strom, nevakapazitaet: stoppt, nevaplatten: platten };
