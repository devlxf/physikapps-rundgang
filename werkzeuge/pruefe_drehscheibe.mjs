// Prüft die Physik der Drehscheibe: Grenzdrehzahlen, Reihenfolge, Abflug.
// Aufruf: node werkzeuge/pruefe_drehscheibe.mjs
import { DS, umin, omega, omegaBei, grenze, gleite } from '../js/drehphysik.js';
let fehler = 0; const pruefe = (t, ok, w = '') => { if (!ok) fehler++; console.log(ok ? 'ok    ' : 'FEHLER', t, w); };
const lauf = (r, n, s = 6) => { const w = omega(n), p = { x: r, z: 0, vx: 0, vz: -w * r }; if (w <= grenze(r)) return { art: 'haftet' }; for (let t = 0; t < s; t += 1 / 2000) { const a = gleite(p, w, 1 / 2000); if (a !== 'gleitet') return { art: a, t, v: Math.hypot(p.vx, p.vz), winkel: Math.acos((p.vx * p.x + p.vz * p.z) / Math.hypot(p.vx, p.vz) / Math.hypot(p.x, p.z)) * 180 / Math.PI }; } return { art: 'gleitet' }; };
const n = DS.radien.map(r => umin(grenze(r))); console.log('Grenzdrehzahlen innen → außen:', n.map(x => x.toFixed(1)).join(', '), 'U/min');
pruefe('µ·g = ω²·r an der Grenze', DS.radien.every(r => Math.abs(grenze(r) ** 2 * r - DS.haft * DS.g) < 1e-9));
pruefe('außen zuerst, innen zuletzt', n[0] > n[1] && n[1] > n[2]);
pruefe('alle Grenzen liegen im Stellbereich und mindestens zwei Stufen auseinander', n[0] < umin(omegaBei(DS.uMax)) && n[0] - n[1] > 2 * DS.stufe * DS.proVolt && n[1] - n[2] > 2 * DS.stufe * DS.proVolt);
DS.radien.forEach((r, i) => { const a = lauf(r, n[i] - 1), b = lauf(r, n[i] + 1); pruefe(`r = ${r * 100} cm: knapp darunter bleibt er, knapp darüber fliegt er`, a.art === 'haftet' && b.art === 'weg', `nach ${b.t?.toFixed(2)} s mit ${b.v?.toFixed(2)} m/s, ${b.winkel?.toFixed(0)}° gegen die Richtung nach außen`); pruefe('  nicht schneller als der Rand', b.v < omega(n[i] + 1) * DS.R); });
{ const w = omega(20), p = { x: .1, z: 0, vx: 0, vz: 0 }; let a, t = 0; do { a = gleite(p, w, 1 / 2000); t += 1 / 2000; } while (a === 'gleitet' && t < 3); pruefe('langsame Scheibe nimmt einen ruhenden Stopfen mit', a === 'haftet' && Math.abs(Math.hypot(p.vx, p.vz) - w * Math.hypot(p.x, p.z)) < 1e-6, `nach ${t.toFixed(2)} s`); }
console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
