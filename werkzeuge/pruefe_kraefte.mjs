// Prüft die Rechnung des Versuchsplatzes „Kräfte und Hebel“ (js/kraefteplatz.js) gegen von Hand
// gerechnete Werte. Aufruf: node werkzeuge/pruefe_kraefte.mjs
import { readFileSync } from 'node:fs';
// Nur den Rechenteil laden, die Darstellung braucht einen Browser
const q = readFileSync(new URL('../js/kraefteplatz.js', import.meta.url), 'utf8'), a = q.indexOf('const PI = Math.PI'), b = q.indexOf('const abgelesen');
const { kraft, hebelschritt, pendelschritt } = await import('data:text/javascript,' + encodeURIComponent("const ROLLE={gross:.0325,klein:.02},HEBEL={marke:.02};const reihe=n=>Array.from({length:n},(_,i)=>i);" + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d = 1e-3) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(62), ist.toFixed(4), 'erwartet', soll.toFixed(4)); };
pruefe('Hebel einseitig: 100 g an Marke 4, Messer an 8', kraft.einseitig(.1, 4, 8), .4905);
pruefe('feste Rolle, 200 g', kraft.fest(.2), 1.962);
pruefe('lose Rolle, 200 g + 20 g', kraft.lose(.2), 1.0791);
pruefe('Flaschenzug, 380 g + 20 g an vier Seilstücken', kraft.zug(.38), .981);
pruefe('Feder 20 N/m mit 200 g: 9,81 cm', kraft.feder(20, .2), .0981);
pruefe('geneigte Ebene h = 25 cm, 100 g: halbe Gewichtskraft', kraft.hang(.1, .25), .4905);
pruefe('Kräftezerlegung: Hang² + Normal² = G²', Math.hypot(kraft.hang(.15, .3), kraft.normal(.15, .3)), .15 * 9.81);
const lauf = (mL, aL, mR, aR, w = 0) => { let q = { w, v: 0 }; for (let i = 0; i < 1500; i++) hebelschritt(q, mL, aL, mR, aR, .016); return q.w; };
pruefe('100 g × 4 gegen 50 g × 8: Gleichgewicht', lauf(.1, 4, .05, 8, .2), 0, 2e-3);
pruefe('links schwerer: Hebel kippt nach links bis zum Anschlag', lauf(.1, 5, .05, 8), .3);
pruefe('rechts schwerer: Hebel kippt nach rechts', lauf(.1, 3, .05, 8), -.3);
{ const G = .2 * 9.81, a = 20 * Math.PI / 180, b = 45 * Math.PI / 180, [F1, F2] = kraft.punkt(.2, a, b);
  pruefe('Knoten: waagrecht heben sich die Seilkräfte auf', F1 * Math.cos(a) - F2 * Math.cos(b), 0, 1e-9); pruefe('Knoten: senkrecht tragen sie die Last', F1 * Math.sin(a) + F2 * Math.sin(b), G, 1e-9); }
const dauer = (l, w0) => { const q = { w: w0, v: 0 }, dt = .0005; let t = 0, n = 0, alt = q.w, erst = 0; while (n < 11) { pendelschritt(q, l, 0, dt); t += dt; if (alt < 0 && q.w >= 0) { n++; if (n === 1) erst = t; } alt = q.w; } return (t - erst) / 10; };
pruefe('Fadenpendel 40 cm, 5°: T = 2π√(l/g) · 1,0005', dauer(.4, .0873), 2 * Math.PI * Math.sqrt(.4 / 9.81) * 1.000476, 2e-3);
pruefe('Fadenpendel 40 cm, 45°: 4 % länger', dauer(.4, Math.PI / 4), 2 * Math.PI * Math.sqrt(.4 / 9.81) * 1.03997, 3e-3);
pruefe('Auftrieb halb eingetaucht: 25 g Wasser', kraft.auftrieb(.03), .24525, 1e-6); pruefe('Auftrieb ganz unter Wasser bleibt gleich', kraft.auftrieb(.08), .4905, 1e-6);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
