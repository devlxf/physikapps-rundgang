// Prüft die Rechnungen zu Reibungselektrizität und Zubehör der Wimshurst-Maschine (js/schrankauftraege4.js).
// Aufruf: node werkzeuge/pruefe_reibung.mjs
import assert from 'node:assert/strict';
import * as Q from '../js/schrankauftraege4.js';
const nahe = (x, y, e) => assert(Math.abs(x - y) <= e, x + ' ≠ ' + y), grad = (Q0, q, d) => Q.ausschlag(Q.eskspannung(Q0, q, d));
const zufall = () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; }; // immer dieselbe Folge

// Kräfte zwischen Leitern: Ein ungeladener Ball wird angezogen, ein gleich geladener abgestoßen, weit weg bleibt das Coulombgesetz
{ const q = Q.leiterladung(15, Q.SPITZE.r), voll = Q.leiterladung(15, .02); assert(Q.leiterkraft(q, 0, .02, .04) < 0 && Q.leiterkraft(q, voll, .02, .04) > 0 && Q.leiterkraft(q, -voll, .02, .04) < 0); nahe(Q.leiterkraft(1e-8, 1e-8, .02, 1) / 8.99e-7, 1, .01); nahe(Q.leiterladung(20, .02) / Q.leiterladung(10, .02), 2, 1e-9); }
// Ballons: ungeladen berühren sie sich, einer allein geladen genügt nicht, beide gleich geladen stoßen sich ab, verschieden geladen bleiben sie zusammen
{ const B = { ...Q.BALLON, D: 2 * Q.BALLON.R }, f = Q.BALLON.fell; nahe(Q.haengeabstand(0, 0, B), B.D, 1e-6); nahe(Q.haengeabstand(f, 0, B), B.D, 1e-6); assert(Q.haengeabstand(f, f, B) > B.D + .08); nahe(Q.haengeabstand(f, -f, B), B.D, 1e-6); assert(Q.haengeabstand(f, f, B) > Q.haengeabstand(f / 2, f / 2, B)); }
{ let q = 0, alt = 1; for (let i = 0; i < 6; i++) { const n = Q.geriebenauf(q, Q.ESK.pvc, .13, Q.ESK.strich), plus = (q - n) * 1e9; assert(plus > 0 && plus < alt * 1e9, 'jeder Strich bringt weniger'); alt = plus * 1e-9; q = n; } assert(q < .98 * Q.ESK.pvc && q >= Q.ESK.pvc); }
// Elektroskop: Influenz nur in der Nähe, Ladung bleibt nach der Berührung, der andere Stab entlädt, in beiden Reihenfolgen
for (const [a, b] of [[Q.ESK.pvc, Q.ESK.acryl], [Q.ESK.acryl, Q.ESK.pvc]]) {
  assert(grad(0, a, .02) > 45 && grad(0, a, .1) < grad(0, a, .05) && grad(0, a, .5) < 1, 'Influenz'); const z = { Q: 0 }, rest = Q.uebertrage(z, a, true, 0);
  assert(Math.sign(z.Q) === Math.sign(a) && grad(z.Q, 0, 9) > 25, 'bleibt geladen'); nahe(z.Q + rest, a, 1e-15); assert(Math.abs(rest) < Math.abs(a));
  assert(grad(z.Q, b, .06) < grad(z.Q, 0, 9) / 2, 'Annähern des anderen Stabes verkleinert den Ausschlag'); Q.uebertrage(z, b, true, 0); assert(grad(z.Q, 0, 9) < 3, 'entladen');
  const g = Q.geerdet(a, .03); nahe(Q.eskspannung(g, a, .03), 0, 1e-9); assert(Math.sign(g) === -Math.sign(a) && grad(g, 0, 9) > 25, 'Aufladen durch Influenz');
}
{ const z = { Q: 0 }; let q = Q.ESK.pvc; for (let i = 0; i < 400; i++) q = Q.uebertrage(z, q, false, .01); assert(Math.abs(z.Q) <= Q.ESK.grenze + 1e-15); }
// Maschine: größerer Abstand braucht länger, schneller drehen verkürzt die Zeit, nach dem Funken ist die Spannung klein
{ const zeit = (dreh, spalt) => { const z = { w: 0, U: 0, dreh, spalt }; let t = 0; while (!Q.maschinenschritt(z, .005) && t < 90) t += .005; assert(z.U < .1 * Q.funkenspannung(spalt)); return t; }; assert(zeit(1, 5) < zeit(1, 10) && zeit(1, 10) < zeit(1, 18) && zeit(2, 10) < zeit(1, 10)); assert(zeit(1, 10) > .8 && zeit(1, 10) < 3 && zeit(1, 20) < 20); }
assert(Q.papierhebung(0) === 0 && Q.papierhebung(30) > .8 && Q.papierhebung(3) < .1); assert(Q.glimmseite(-1) === 0 && Q.glimmseite(1) === 1);
// Glimmlampe: Pol, Stab und Funkenkugel einer Seite gehören zusammen, die Kabelspitze dringt nirgends ins Metall ein
for (const spalt of [4, 10, 20]) {
  const K = Q.armlage(spalt), A = Q.ARM; nahe(2 * (K.x - A.kugel) * 1000, spalt, 1e-9); nahe(Math.hypot(A.x - K.x, K.y - A.y), A.l, 1e-9);
  for (const i of [0, 1]) { const v = i ? 1 : -1, bei = (x, y) => { const b = Q.naechsterLeiter(x, y, spalt); return b.i + b.teil; }; assert.equal(bei(v * (A.x + .012), A.y), i + 'pol'); assert.equal(bei(v * K.x, K.y - .015), i + 'kugel'); assert.equal(bei(v * (A.x + K.x) / 2, (A.y + K.y) / 2), i + 'stab'); }
  const r = zufall(); for (let n = 0; n < 4000; n++) { const [x, y] = Q.anlegen(r() * .5 - .25, .18 + r() * .2, spalt); if (Math.abs(x) > A.spitze) assert(Q.naechsterLeiter(x, y, spalt).d > A.spitze - 1e-3, [spalt, x, y].join(' ')); }
}
// Kügelchen: unter der Mindestspannung bleiben fast alle liegen, darüber fliegen sie, keines verlässt das Kästchen
{ const U0 = Q.mindestspannung(); assert(U0 > 6 && U0 < 11); const lauf = U => { const r = zufall(), P = Q.neueKuegelchen(80, r); let n = 0; for (let i = 0; i < 3000; i++) n += Q.hagelschritt(P, U, .001, r); for (const p of P) assert(Math.abs(p.x) <= Q.HAGEL.b / 2 && Math.abs(p.z) <= Q.HAGEL.t / 2 && p.y >= 0 && p.y <= Q.HAGEL.h, 'im Kästchen'); return n; }; assert.equal(lauf(U0 * .7), 0); assert(lauf(U0 * 1.5) > 300 && lauf(U0 * 3) > lauf(U0 * 1.5)); }
// Tellerkugel: ruht ohne Spannung, läuft mit Spannung und berührt den Ring mit mehr Spannung öfter, bleibt auf dem Teller
{ const lauf = U => { const r = zufall(), k = { x: .035, z: .02, u: 0, w: 0, q: 0 }; let n = 0; for (let i = 0; i < 60000; i++) { if (Q.tellerschritt(k, U, .001, r)) n++; assert(Math.hypot(k.x, k.z) <= Q.TELLER.R - Q.TELLER.r + 1e-9); } return n / 60; }; assert.equal(lauf(0), 0); assert.equal(lauf(3), 0); const a = lauf(12), b = lauf(20), c = lauf(30); assert(a > .5 && b > a && c > b && c < 8, [a, b, c].join(' ')); }
console.log('Reibungselektrizität und Zubehör der Wimshurst-Maschine: alle Rechnungen in Ordnung.');
