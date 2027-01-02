// Frei gelegte Gartenbahn: Kurven, Rückwege zum Bahnhof, fertige Strecken zwischen Wänden, Türen und Schränken. node werkzeuge/pruefe_bahnfrei.mjs
import assert from 'node:assert/strict';
import { RAEUME, OEFFNUNGEN, koerper } from '../js/plan.js';
import { Strecke, STUECKE, START, FERTIG, RADIUS, DURCHFAHRT, weiter, rueckwege, rueckweg, schliesse, imWeg } from '../js/gleisplan.js';

const { PI, hypot, abs, sin } = Math, nah = (a, b, e = 1e-9) => assert.ok(abs(a - b) < e, `${a} statt ${b}`), gleich = (p, q, e) => { nah(p[0], q[0], e); nah(p[1], q[1], e); nah(sin((p[2] - q[2]) / 2), 0, e); };
// Zwölf Kurven sind ein Kreis, eine Kurve ist 1/12 davon
for (const k of ['l', 'r']) { let p = [1, 2, .7]; for (let i = 0; i < 12; i++) p = weiter(p, STUECKE[k].k, STUECKE[k].L); gleich(p, [1, 2, .7]); } nah(STUECKE.l.L * 12, 2 * PI * RADIUS);
// Links heißt: von oben gesehen gegen den Uhrzeigersinn. Fahrt nach Osten, x wächst, nach links geht es nach Norden, z fällt
assert.ok(weiter([0, 0, 0], 1, .3)[1] < 0 && weiter([0, 0, 0], -1, .3)[1] > 0);
// Jeder Rückweg kommt genau an
let n = 0; for (let i = 0; i < 4000; i++) { const z = (a, b) => a + (b - a) * ((Math.sin(++n * 12.9898) * 43758.5453) % 1 + 1) % 1, a = [z(0, 4), z(0, 4), z(0, 7)], b = [z(0, 4), z(0, 4), z(0, 7)]; const w = rueckwege(a, b); assert.ok(w.length >= 2); for (const q of w) { let p = a; for (const [k, L] of q) p = weiter(p, k, L); gleich(p, b, .002); } }
// Räume, Türen, Schränke und fest eingebaute Möbel. Bewegliche Möbel prüft der Rundgang selbst
const WO = ['A314', 'A313', 'A315', 'A316', 'FLUR', 'GANGS'], hier = { raeume: Object.fromEntries(WO.map(r => [r, RAEUME[r]])), tore: OEFFNUNGEN.filter(o => o.typ === 'tuer' || o.id === 'O1').map(o => o.typ === 'tuer' ? { ...o, a: o.a + .05, b: o.b - .05 } : o), klotz: koerper().filter(k => WO.includes(k.raum) && k.y0 < DURCHFAHRT).map(k => ({ x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, b: k.x1 - k.x0, t: k.z1 - k.z0, w: 0, was: k.raum })) };
for (const k in FERTIG) {
  const [name, text] = FERTIG[k], S = new Strecke(START); for (const [i, c] of [...text].entries()) { const q = STUECKE[c], g = imWeg(hier, S, S.ende, q.k || 0, q.L); assert.equal(g, '', `${name}, Stück ${i + 1}: ${g}`); S.lege(c); }
  assert.ok(S.amAnfang(), name + ' schließt sich nicht'); console.log(`  ${name}: ${text.length} Stücke, ${S.L.toFixed(2).replace('.', ',')} m`);
}
// Ohne die letzten zwei Kurven schließen Passgleise die Runde, und Wegnehmen nimmt sie alle auf einmal
const S = new Strecke(START); for (const c of FERTIG.rund[1].slice(0, -7)) S.lege(c); const davor = S.teile.length, r = rueckweg(hier, S, 9); assert.ok(r.weg, r.grund); schliesse(S, r.weg); gleich(S.ende, START, .002); const [x, z] = S.bei(S.L + .3), [a, b] = S.bei(.3); assert.ok(hypot(x - a, z - b) < .002); S.nimm(); assert.equal(S.teile.length, davor); assert.equal(S.zu, false);
// Durch die Wand geht es nicht, über das eigene Gleis auch nicht
const W = new Strecke(START); for (const c of 'rrr') W.lege(c); assert.equal(imWeg(hier, W, W.ende, 0, 1.2), 'die Wand'); const E = new Strecke([4, 5, 0]); for (const c of 'llllllll') E.lege(c); assert.match(imWeg(hier, E, E.ende, 1, 1), /eigenes/);
console.log('Freie Gartenbahn: alles in Ordnung.');
