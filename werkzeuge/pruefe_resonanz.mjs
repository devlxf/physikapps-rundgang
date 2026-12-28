// Prüft die Rechnungen hinter den Versuchen vom 27.12.: Schwingungserreger, Pendelstange, Messmikrofon, Resonanzmodell, Looping.
// Aufruf: node werkzeuge/pruefe_resonanz.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const JS = join(dirname(fileURLToPath(import.meta.url)), '..', 'js'), VOR = 'const { PI, sin, cos, tan, asin, acos, atan, atan2, sinh, cosh, tanh, sign, abs, max, min, sqrt, cbrt, ceil, round, floor, hypot, log10, exp } = Math, reihe = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i)), seiten = [-1, 1];';
async function lies(datei, vorweg = '') { // nur der Abschnitt „Rechnung“, ohne three.js
  const t = readFileSync(join(JS, datei), 'utf8'), a = t.search(/\/\/ -{20,} Rechnung/), rest = t.slice(a), e = rest.slice(30).search(/\n\/\/ -{20,}/), code = VOR + vorweg + '\n' + (e < 0 ? rest : rest.slice(0, e + 30)); return import('data:text/javascript,' + encodeURIComponent(code)).catch(f => { throw new Error(datei + ': ' + f.message); });
}
let gut = 0, fehler = 0; const wahr = (n, ok, zusatz = '') => { ok ? gut++ : fehler++; if (!ok || process.argv.includes('-v')) console.log((ok ? 'ok     ' : 'FEHLER ') + n + (zusatz ? '  ' + zusatz : '')); }, pruefe = (n, ist, soll, d) => wahr(n, Math.abs(ist - soll) <= d, `ist ${ist.toPrecision(5)}, soll ${soll.toPrecision(5)} ± ${d}`);

{ // ---- Federpendel am Schwingungserreger
  const { FE, eigenfrequenz, ruhedehnung, ausschlag, treibe } = await lies('federerreger.js');
  const lauf = (o, t, q = { x: 0, v: 0, ph: 0, frei: 0, ab: false, hoch: null, tief: null }) => { for (let i = 0; i < t * 50; i++) treibe(q, .02, o); return q; };
  for (const m of FE.massen) for (const F of FE.federn) { // frei losgelassen: Schwingungsdauer aus den Nulldurchgängen
    const q = { x: -.02, v: 0, ph: 0, frei: 0, ab: false }, o = { f: 1, U: 0, m, F, d: FE.luft }; let t = 0, n = 0, t0 = 0, x = q.x; while (n < 11 && t < 60) { treibe(q, .001, o); t += .001; if (x < 0 && q.x >= 0) { if (!n) t0 = t; n++; } x = q.x; } pruefe(`Eigenfrequenz ${m} kg an ${F.D} N/m`, 10 / (t - t0), eigenfrequenz(m, F), .004);
  }
  for (const [f, U, d, t] of [[1.2, 3, FE.luft, 90], [1.55, 3, FE.luft, 90], [1.58, 3, FE.luft, 90], [1.7, 3, FE.luft, 90], [1.58, 12, FE.pappe, 25], [2.4, 12, FE.pappe, 25]]) { const F = FE.federn[2], q = lauf({ f, U, m: .2, F, d }, t); pruefe(`eingeschwungen bei ${f} Hz, ${U} V`, (q.hoch - q.tief) / 2, ausschlag(f, U, .2, F, d), ausschlag(f, U, .2, F, d) * .03 + 1e-5); }
  const F = FE.federn[2], f0 = eigenfrequenz(.2, F), ab = (U, d) => lauf({ f: f0, U, m: .2, F, d }, 90).ab; wahr('3 V in Luft: Gewicht bleibt hängen', !ab(3, FE.luft)); wahr('9 V in Luft: Gewicht springt ab', ab(9, FE.luft)); wahr('12 V mit Pappscheibe: Gewicht bleibt hängen', !ab(12, FE.pappe)); wahr('neben der Resonanz bleibt es auch bei 12 V hängen', !lauf({ f: f0 * .85, U: 12, m: .2, F, d: FE.luft }, 60).ab); pruefe('Dehnung in Ruhe, 200 g an 20 N/m', ruhedehnung(.2, F), .0981, 1e-4);
}
{ // ---- Vier Pendel an der Leiste
  const { PS4, schwinge, schwingdauer, masse } = await lies('pendelstange.js'); const lauf = (P, w, t) => { const q = { w, o: 0, n: 0, m: 0 }; let z = 0, t0 = 0, n0 = 0; while (z < t) { const v = q.n; schwinge(q, .002, P); z += .002; if (q.n > v) { if (!v) { t0 = z; n0 = q.n; } q.zeit = z; } } return { T: (q.zeit - t0) / (q.n - n0), m: q.m }; };
  const T = PS4.pendel.map(P => lauf(P, 3 * Math.PI / 180, 30).T); PS4.pendel.forEach((P, i) => pruefe(`Schwingungsdauer ${P.stoff} ${P.l} m`, T[i], schwingdauer(P), .004)); pruefe('90 cm zu 22,5 cm', T[0] / T[2], 2, .012); pruefe('90 cm zu 10 cm', T[0] / T[3], 3, .025); pruefe('Holz und Stahl gleich schnell', T[0], T[1], .002); pruefe('Formel 2π√(l/g) bei 90 cm', T[1], 1.903, .004);
  const a = 10 * Math.PI / 180, h = lauf(PS4.pendel[0], a, 60).m / a, s = lauf(PS4.pendel[1], a, 60).m / a; wahr('Holz verliert in einer Minute deutlich, Stahl kaum', h > .45 && h < .8 && s > .92, `Holz ${h.toFixed(2)}, Stahl ${s.toFixed(2)}`); pruefe('Stahl zu Holz: Masse', masse(PS4.pendel[1]) / masse(PS4.pendel[0]), 11.2, .1); pruefe('25° dauert länger', lauf(PS4.pendel[1], 25 * Math.PI / 180, 8).T / T[1], 1.012, .002);
}
{ // ---- Messmikrofon
  const { MM, druck, mikrofonspannung, nachlauf, pegel } = await lies('messmikrofon.js'); const p = 2 * Math.PI;
  for (const f of [500, 1000, 2000, 4000]) pruefe(`eine Wellenlänge weiter, eine Umdrehung mehr (${f} Hz)`, (nachlauf(f, .1 + MM.c / f) - nachlauf(f, .1)) / p, 1, 1e-9); pruefe('94 dB in 10 cm bei Lautstärke 5', pegel(druck(5, .1)), 94, .1); pruefe('doppelter Abstand: 6 dB weniger', pegel(druck(5, .2)) - pegel(druck(5, .4)), 6, .35);
  pruefe('Spannung in 10 cm Abstand in mV', mikrofonspannung(5, .1) * 1000, 11.3, .1); wahr('auch in 60 cm Abstand auf dem Schirm zu sehen', 2 * mikrofonspannung(5, .6) / .005 > .5); wahr('in 3 cm Abstand passt es mit 20 mV je Kästchen auf den Schirm', 2 * mikrofonspannung(5, .03) / .02 < 8); const r = [.05, .1, .2, .4, .6], g = r.map(q => mikrofonspannung(5, q) * q); wahr('U · r fast gleich ab 10 cm', Math.max(...g.slice(1)) / Math.min(...g.slice(1)) < 1.13, g.map(v => (v * 1000).toFixed(2)).join(' '));
}
{ // ---- Mechanisches Resonanzmodell
  const { RM, motorfrequenz, antwort, schwinge, biegeform, kruemmung } = await lies('resonanzmodell.js'); pruefe('Motor bei 4 V', motorfrequenz(4), 11.5, .01); pruefe('Motor bei 12 V', motorfrequenz(12), 40, .01); wahr('unter 1,1 V läuft er nicht an', motorfrequenz(1) === 0);
  for (const art of [0, 1]) { const spitze = RM.f[art].map((f0, i) => { let b = 0, w = 0; for (let f = 5; f <= 40; f += .02) { const a = Math.hypot(...antwort(f, f0, RM.Q[i])); if (a > w) { w = a; b = f; } } return [b, w]; }); spitze.forEach(([f, w], i) => { pruefe(`Modell ${art}: ${RM.teile[i]} am lautesten bei`, f, RM.f[art][i], .5); pruefe(`Modell ${art}: Ausschlag dort`, w, 1, .03); }); wahr(`Modell ${art}: Fahrgestell, Kotflügel innen, Antenne, Rutschen, Kotflügel außen nacheinander, alle mit 12 V zu erreichen`, spitze.every(([f], i) => (!i || f > spitze[i - 1][0] + 2) && f < motorfrequenz(12))); }
  const A = RM.f[0].map(() => [0, 0]), f = 19.5; for (let i = 0; i < 400; i++) schwinge(A, f, .02, 0); A.forEach((z, i) => pruefe(`eingeschwungen bei ${f} Hz: ${RM.teile[i]}`, Math.hypot(...z), Math.hypot(...antwort(f, RM.f[0][i], RM.Q[i])), .002)); pruefe('Blech am freien Ende ganz ausgelenkt', biegeform(1), 1, 1e-9); pruefe('am freien Ende nicht gebogen', kruemmung(1), 0, 1e-9); wahr('an der Einspannung am stärksten gebogen', kruemmung(0) > kruemmung(.3) && biegeform(0) === 0);
}
{ // ---- Kugel im Looping
  const M = await lies('loopingversuch.js', 'const klemm = (v, a, b) => max(a, min(b, v));' + readFileSync(join(JS, 'loopingbahnen.js'), 'utf8').match(/export const BAHNEN = .*;/)[0]);
  for (const [i, ab, durch] of [[0, .0947, .2372], [1, .157, .3995]]) { const B = M.strecke(M.BAHNEN[i], M.KUGELN[i]), n = i ? 'steile Bahn' : 'dunkle Bahn', stufen = []; for (let h = B.unten; h <= B.oben + 1e-9; h += .0025) stufen.push([h, M.ausgang(B, h)]); const erste = a => stufen.find(q => q[1] === a)[0]; pruefe(`${n}: hebt ab ab einer Starthöhe von`, erste('ab'), ab, .004); pruefe(`${n}: kommt durch ab`, erste('durch'), durch, .004); wahr(`${n}: wer durchkommt, kommt auch von weiter oben durch`, stufen.filter(q => q[0] >= erste('durch')).every(q => q[1] === 'durch')); wahr(`${n}: ohne Reibung und Rollen ginge es ab 2,5 r, wirklich braucht es mehr`, erste('durch') > 2.5 * B.Rc, `${(erste('durch') / B.Rc).toFixed(2)} r`); }
}
console.log(`${gut} Prüfungen gut, ${fehler} Fehler`); process.exit(fehler ? 1 : 0);
