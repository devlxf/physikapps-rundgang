// Escape-Rooms: Lässt sich jedes Rätsel aus den angezeigten (gerundeten) Messwerten lösen, und führen die Tipps nicht in die Irre?
//   node werkzeuge/pruefe_raetsel.mjs
import { RAETSELAUFGABEN, THEMA, G, LAMBDA, SCHALL, RAHMEN, RC, ROHR, LAST, wurfweite, strahl, seilkraefte, leiterkraft, klemmen, mitklang, maximum, passt, aufgabe } from '../js/raetselaufgaben.js';
const { PI, sin, cos, tan, sqrt, atan, hypot, log, round, abs } = Math, GRAD = PI / 180, r = (x, n) => round(x * 10 ** n) / 10 ** n;
let gut = 0, schlecht = 0; const wahr = (was, b) => { if (b) gut++; else if (schlecht++ < 30) console.log('FEHLER', was); };
// So rechnet jemand, der die Aufgabe richtig löst: aus Anzeigen mit begrenzter Ablesegenauigkeit
const LOESUNG = {
  r3142: z => { const h = .35, w = r(100 * wurfweite(z.v * (1 + (Math.random() - .5) * .008), h) + (Math.random() - .5) * .6, 1) / 100; return w / sqrt(2 * h / G); },
  r3143: z => { const s = strahl(z.v, z.a * GRAD), H = round(s.H * 200) / 200, W = round(s.W * 200) / 200, vy = sqrt(2 * G * H); return hypot(vy, W / (2 * vy / G)); },
  r3131: z => { const zeiger = F => r(z.null0 + 100 * F / z.D, 1), D = .981 / (zeiger(.981) - zeiger(0)); return D * (zeiger(z.F) - zeiger(0)); },
  r3132: z => { const l = 25 + round(Math.random() * 30), q = 30 + round(Math.random() * 30), [a, b] = seilkraefte(z.F, l, q).map(F => r(F, 2)); return a * cos(l * GRAD) + b * cos(q * GRAD); },
  r3133: z => { const I = 2 + round(Math.random() * 30) / 10, a = r(z.null0 + 1000 * leiterkraft(z.B, I), 0), b = r(z.null0, 0); return (a - b) / 1000 / (RAHMEN.n * I * RAHMEN.s) * 10; },
  r3151: z => 10 / r(10 / z.R, 2),
  r3152: z => { const a = klemmen(z.U0, z.Ri, LAST[0]), b = klemmen(z.U0, z.Ri, LAST[4]); return (r(a.U, 2) - r(b.U, 2)) / r(b.I, 3); },
  r3153: z => { const tau = RC * z.C / 1000, t = r(tau * log(2) + (Math.random() - .5) * .3, 1); return t / (4.7 * .693); },
  r3162: z => { const suche = (a, b) => { let best = a, m = 0; for (let L = a; L < b; L = r(L + .002, 3)) { const q = mitklang(L, z.f); if (q > m) { m = q; best = L; } } return best; }, l1 = suche(.04, SCHALL / z.f / 2), l2 = suche(l1 + SCHALL / z.f / 4, .842); return SCHALL / (2 * (l2 - l1)) / 100; },
  r3163: z => { const e = .45, x = r(100 * maximum(z.g, e), 1) / 100; return LAMBDA * 1e6 / sin(atan(x / e)); },
};
for (const a of RAETSELAUFGABEN) for (let i = 0; i < 400; i++) {
  const z = { ...a.wuerfle(Math.random), l: 30, r: 45, I: 2, last: 4 }, x = LOESUNG[a.id](z); wahr(`${a.id}: Lösung ${x.toFixed(3)} statt ${z.wert}`, passt(r(x, 2), z.wert, a.tol)); wahr(`${a.id}: passt ins Schloss, ${z.wert}`, z.wert >= .5 && z.wert <= 9.7); wahr(`${a.id}: Wert auf zwei Stellen`, abs(r(z.wert, 2) - z.wert) < 1e-9);
}
// Die häufigen Fehler dürfen das Schloss nicht öffnen und bekommen einen Hinweis
const FEHLER = { r3142: z => [z.v * sqrt(2)], r3143: z => { const s = strahl(z.v, z.a * GRAD); return [s.vy, s.vx, s.vx + s.vy]; }, r3131: z => [z.F + z.D * z.null0 / 100], r3132: z => [seilkraefte(z.F, 30, 45).reduce((p, q) => p + q)], r3133: z => [z.wert + z.null0 / 1000 / (RAHMEN.n * 2 * RAHMEN.s) * 10], r3151: z => [1 / z.R], r3152: z => [10, 10 + z.Ri], r3153: z => [z.C * log(2)], r3162: z => [z.wert * 2, z.wert / 2], r3163: z => [z.wert * cos(Math.asin(LAMBDA * 1e6 / z.wert))] };
for (const a of RAETSELAUFGABEN) for (let i = 0; i < 200; i++) { const z = { ...a.wuerfle(Math.random), l: 30, r: 45, I: 2, last: 4 }; for (const f of FEHLER[a.id](z)) { wahr(`${a.id}: Irrtum ${f.toFixed(2)} öffnet das Schloss (${z.wert})`, !passt(r(f, 2), z.wert, a.tol) || abs(f - z.wert) < .02); wahr(`${a.id}: kein Hinweis bei ${f.toFixed(2)}, richtig ${z.wert}`, !!a.nah(r(f, 2), z.wert, z) || passt(r(f, 2), z.wert, a.tol) || f < .2); } }
for (const a of RAETSELAUFGABEN) wahr(`${a.id}: vollständig`, a.tipps.length === 3 && a.zettel.length && a.formeln.length && a.kreide && a.spalten.length > 1 && a.merk && !/[—;]/.test([a.auftrag.replace(/&\w+;/g, ''), ...a.tipps, ...a.schritte, a.merk].join()));
for (const raum in THEMA) for (const l of [2, 3]) wahr(`${raum} Level ${l}`, !!aufgabe(raum, l)); wahr('A313 und A315 haben Level 1', !!aufgabe('A313', 1) && !!aufgabe('A315', 1));
// Zwei laute Stellen müssen ins Rohr passen
for (const f of [335, 498]) wahr(`Ton ${f} Hz: zweite laute Stelle im Rohr`, .75 * SCHALL / f - ROHR < .84);
console.log(`${gut} Prüfungen in Ordnung, ${schlecht} Fehler`); process.exit(schlecht ? 1 : 0);
