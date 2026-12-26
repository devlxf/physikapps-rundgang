// Prüft den Rechenkern der Luftkissenbahn: node werkzeuge/pruefe_stoss.mjs
import { Stossbahn, BAHN, LAUF, ELASTISCH, UNELASTISCH, EXPLOSION, STAERKE, BLENDE } from '../js/stossphysik.js';
const ART = ['', 'elastisch', 'unelastisch']; let schlecht = 0; const pruefe = (name, ist, soll, tol) => { const gut = Math.abs(ist - soll) <= tol; if (!gut) schlecht++; console.log((gut ? 'ok   ' : 'FALSCH ') + name.padEnd(64) + ist.toPrecision(6) + '  (soll ' + (+soll).toPrecision(6) + ')'); };
const neu = (m1, m2, art, st = 1, gegen = false) => { const B = new Stossbahn(); B.streuung = 0; B.g[0].m = m1; B.g[1].m = m2; B.stelle(art, st, gegen); B.zeiten = []; B.beiDurchgang = d => B.zeiten.push(d); B.start(); return B; }, lauf = (B, t, dt = 1 / 60) => { for (let s = 0; s < t - 1e-9; s += dt) B.schritt(dt); };
// Elastischer Stoß auf ruhenden Schlitten: Geschwindigkeiten nach den Stoßgesetzen
for (const [m1, m2] of [[.2, .2], [.2, .4], [.4, .2], [.3, .4]]) {
  const B = neu(m1, m2, ELASTISCH); let v0; while (B.federt || B.g[0].x < BAHN.links + .02) B.schritt(.004); v0 = B.g[0].v; while (!B.federt) B.schritt(.004); while (B.federt) B.schritt(.001);
  pruefe(`Startgeschwindigkeit bei ${m1 * 1e3} g`, v0, STAERKE[1] * Math.sqrt(.2 / m1), 1e-9);
  pruefe(`elastisch ${m1 * 1e3} g auf ${m2 * 1e3} g: v1'`, B.g[0].v, (m1 - m2) / (m1 + m2) * v0, 1e-9); pruefe(`elastisch ${m1 * 1e3} g auf ${m2 * 1e3} g: v2'`, B.g[1].v, 2 * m1 / (m1 + m2) * v0, 1e-9);
}
{ // Die Feder selbst rechnet schon richtig, die Korrektur am Ende ist winzig
  const B = neu(.2, .4, ELASTISCH); B.beende = () => {}; while (B.g[0].x < BAHN.links + .02) B.schritt(.002); const E = B.energie, p = B.impuls; lauf(B, 2.6, .002); pruefe('Feder ohne Korrektur: Impuls nach dem Stoß', B.impuls, p, 1e-9); pruefe('Feder ohne Korrektur: Energie nach dem Stoß', B.energie / E, 1, 2e-3); }
{ const B = neu(.3, .2, UNELASTISCH); while (B.g[0].x < BAHN.links + .02) B.schritt(.002); const p = B.impuls, E = B.energie; while (!B.gekoppelt) B.schritt(.002); lauf(B, .3, .002); pruefe('unelastisch 300 g + 200 g: gemeinsame Geschwindigkeit', B.g[1].v, p / .5, 1e-9); pruefe('unelastisch: beide gleich schnell', B.g[0].v, B.g[1].v, 1e-12); pruefe('unelastisch: verbleibende Energie m1/(m1+m2)', B.energie / E, .6, 1e-6); const tief = .182 - (B.g[1].x - B.g[0].x); pruefe('Nadel dringt ein paar mm ein', tief, .0065, .004); }
{ const B = neu(.2, .4, EXPLOSION); while (B.federt) B.schritt(.002); pruefe('Explosion: Gesamtimpuls null', B.impuls, 0, 1e-9); pruefe('Explosion: v1 : v2 = m2 : m1', -B.g[0].v / B.g[1].v, 2, 1e-6); }
{ // Lichtschranken: Δt = Δs / v
  const B = neu(.2, .2, LAUF, 0); lauf(B, 12); const [a, b] = B.zeiten; pruefe('Dunkelzeit an Schranke 1 in s', a.dt, BLENDE / .25, 2e-6); pruefe('Dunkelzeit an Schranke 2 in s', b.dt, BLENDE / .25, 2e-6); pruefe('Laufzeit zwischen den Schranken in s', b.t - a.t, .84 / .25, 2e-6); pruefe('Rückweg: Schranke 2 zuerst', B.zeiten[2].schranke, 1, 0); }
{ // Eine Stunde kräftefrei: niemand bleibt stehen
  const B = neu(.3, .2, ELASTISCH, 1, true); B.schritt(.5); const E = B.energie; const t0 = Date.now(); lauf(B, 600, 1 / 30); while (B.federt) B.schritt(.002); pruefe('nach zehn Minuten noch dieselbe Bewegungsenergie', B.energie / E, 1, 2e-3); pruefe('beide Schlitten auf der Bahn, Reihenfolge stimmt', +(B.g[0].x < B.g[1].x && B.g[0].x > -1 && B.g[1].x < 1), 1, 0); console.log(`     Rechenzeit für 10 Minuten: ${Date.now() - t0} ms`); }
{ const B = neu(.2, .2, LAUF); B.schritt(1); B.luft = false; const x = B.g[0].x; lauf(B, 1.5); pruefe('ohne Luft bleibt der Schlitten stehen', B.g[0].v, 0, 0); pruefe('Rutschweg v²/(2 μ g)', B.g[0].x - x, .16 / (2 * .2 * 9.81), 1e-3); }
{ const B = neu(.2, .2, LAUF); B.ideal = false; B.schritt(.4); const v = B.g[0].v; lauf(B, 2.5); pruefe('mit Verlusten wird er langsam langsamer', B.g[0].v / v, Math.exp(-2.5 / 70), 2e-3); lauf(B, 60); pruefe('mit Verlusten: nach einer Minute deutlich langsamer', +(Math.abs(B.g[0].v) < .6 * v), 1, 0); }
{ const B = neu(.2, .2, ELASTISCH); B.halteAn(); B.g[0].hand = .2; lauf(B, 2); pruefe('von Hand geschoben: 2 wird mitgenommen, nichts durchdringt sich', +(B.g[1].x - B.g[0].x > .1655 - .0185), 1, 0); }
// Von Hand gegen einen Schlitten gestoßen, der noch steht: Impuls bleibt erhalten, keiner bleibt hängen
for (const art of [ELASTISCH, UNELASTISCH]) for (const gegen of [false, true]) for (const wer of [0, 1]) for (const v of [.08, .3, .7]) {
  const B = new Stossbahn(), q = B.g[wer], r = B.g[1 - wer]; B.g[0].m = .3; B.stelle(art, 1, gegen); if (!gegen) r.x = wer ? -.3 : .3; q.halt = false; q.x = wer ? .4 : -.4; q.v = wer ? -v : v;
  const p = B.impuls, E = B.energie + (gegen ? .1 * STAERKE[1] ** 2 : 0), x = r.x; // am Magneten ist das Gummiband gespannt
  let t = 0; while (r.halt && t < 30) { B.schritt(.002); t += .002; } while (B.kontakt.mitte && t < 31) { B.schritt(.002); t += .002; } if (!gegen) pruefe(`${ART[art]} ${v} m/s auf stehenden Schlitten ${2 - wer}: Impuls`, B.impuls, p, 1e-6); lauf(B, 20);
  pruefe(`${ART[art]} auf ${gegen ? 'gehaltenen' : 'stehenden'} Schlitten ${2 - wer}: er kommt in Fahrt`, +(Math.abs(r.x - x) > .02 || Math.abs(r.v) > .02), 1, 0); if (art === ELASTISCH) pruefe('     Bewegungsenergie nach 20 s', (B.federt ? E : B.energie) / E, 1, 5e-3);
}
console.log(schlecht ? `${schlecht} Abweichungen` : 'alles in Ordnung'); process.exit(schlecht ? 1 : 0);
