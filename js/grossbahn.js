// Gartenbahn zum freien Aufbauen: Geraden und Kurven aneinanderlegen und damit durch alle Physikräume fahren.
// Läuft im Gerüst der Großversuche (grossprojektion.js), lädt also erst bei Auswahl. Die Rechnung steht in gleisplan.js.
// Gleise und Fahrzeuge hängen jeweils an dem Raum, in dem sie liegen, und bekommen dessen Licht.
import * as THREE from 'three';
import { RAEUME, OEFFNUNGEN, raumBei } from './plan.js';
import { Sammler, tueren, gruppen } from './bau.js';
import { moebel, drehe, versenkt } from './beweglich.js';
import { mat } from './material.js';
import { MODELLE } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { zahl, klemm } from './versuchsaufbau.js';
import { knopf, tasten } from './messgeraete.js';
import { schrift } from './nachbau.js';
import { diagramm } from './diagramm.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import { LGB, LOK, gleis, gleisbogen, lok, treibrad, kuppelstange, niederbord, trafo, reglerknopf } from './bahnteile.js';
import { GB, tempo } from './gartenbahn.js';
import { Strecke, STUECKE, START, FERTIG, RADIUS, DURCHFAHRT, weiter, imWeg, rueckweg, schliesse } from './gleisplan.js';

const { PI, sin, cos, abs, hypot, max, min, sqrt, floor, round, ceil, exp, sign } = Math, seiten = [-1, 1], HOCH = 1.5;
const WO = ['A314', 'A313', 'A315', 'A316', 'FLUR', 'GANGS'], S0 = .82, VORN = .13, HINTEN = .8; // Lokmitte am Bahnhof, Platz vor und hinter der Lokmitte

// ---------------------------------------------------------------- Was steht wo?
export function umgebung(eigen = null) {
  const klotz = [], q = (x, z, b, t, w, was) => klotz.push({ x, z, b, t, w, was }), raeume = Object.fromEntries(WO.map(n => [n, RAEUME[n]]));
  for (const T of moebel) if (WO.includes(T.raum) && !versenkt.has(T.raum) && !T.y) {
    for (const k of T.flaechen) if (k.y0 < DURCHFAHRT && !k.flaeche) { const [a, c] = drehe(k.u, k.v, T.w); q(T.x + a, T.z + c, k.b, k.t, T.w, T.art.name); }
    if (T.art.name === 'Rolltisch') for (const u of seiten) for (const v of seiten) { const [a, c] = drehe(u * (T.b / 2 - .06), v * (T.t / 2 - .06), T.w); q(T.x + a, T.z + c, .09, .09, T.w, 'Rolltisch'); }
    if (T.art.rollt) for (const i of reihe(5)) { const a = T.w + i * .4 * PI; q(T.x + .155 * cos(a), T.z - .155 * sin(a), .31, .06, a, T.art.name); } // Fußkreuz ragt weiter heraus als der Sitz
  }
  for (const n of WO) if (!versenkt.has(n)) for (const k of lehr.hindernisse(n, eigen ? [eigen] : [])) if (k.y0 < DURCHFAHRT) q(k.x, k.z, k.b, k.t, k.w, 'Möbel');
  for (const t of lehr.draussen()) if (t !== eigen && WO.includes(t.raum) && t.ort?.x !== undefined && (t.ort.y || 0) < .1 && !t.ort.rt) q(t.ort.x, t.ort.z, t.mass.x, t.mass.z, t.ort.g || 0, t.n);
  const tore = []; for (const o of OEFFNUNGEN) if (o.typ === 'tuer') { tore.push({ id: o.id, wand: o.wand, von: o.von, bis: o.bis, a: o.a + .05, b: o.b - .05 }); const l = o.auf > 0 ? o.bis + .45 : o.von - .45, u = o.angel === 'a' ? o.a + .05 : o.b - .05; o.wand === 'x' ? q(l, u, .92, .06, 0, 'offene Tür') : q(u, l, .06, .92, 0, 'offene Tür'); } else if (o.id === 'O1') tore.push({ id: o.id, wand: o.wand, von: o.von, bis: o.bis, a: o.a, b: o.b });
  return { raeume, tore, klotz };
}

// ---------------------------------------------------------------- Der Aufbau (es gibt nur einen)
let B = null, merke = '';
const reihe = n => Array.from({ length: n }, (_, i) => i), setz = (n, [x, z, w], y = 0) => { n.position.set(x, y, z); n.rotation.y = w; };
const stelle = (fn, raum, ziel) => { const s = new Sammler(raum), h = new THREE.Group(); fn(s); s.fertig(h); for (const n of h.children) n.raycast = () => {}; ziel.add(h); return h; };
const loesche = h => { if (!h) return; h.removeFromParent(); h.traverse(n => { if (n.isMesh) n.geometry.dispose(); }); };
function inRaum(G, raum) { if (G.raum === raum || !gruppen[raum]) return; G.raum = raum; gruppen[raum].add(G); G.traverse(n => { if (n.isMesh && n.name) n.material = mat(n.name, raum); }); }

// Jedes Stück in Abschnitte von höchstens 30 cm, damit auch in der Tür jeder Raum nur seine Seite bekommt
function abschnitte(t) { const n = max(1, ceil(t.L / .301)), l = t.L / n; return reihe(n).map(i => { const p = weiter(t.p, t.k, i * l), m = weiter(p, t.k, l / 2); return { p, k: t.k, l, m, raum: raumBei(m[0], m[1]) || 'A314' }; }); }
function legeAus(raum) {
  loesche(B.gleise[raum]); const l = B.S.teile.flatMap(t => t.ab ||= abschnitte(t)).filter(a => a.raum === raum); if (!l.length) { B.gleise[raum] = null; return; }
  B.gleise[raum] = stelle(s => { for (const a of l) { if (!a.k) { gleis(s, a.l, a.m[0], a.m[1], a.p[2]); continue; } const [x, z, w] = a.p, k = a.k, cx = x - k * RADIUS * sin(w), cz = z - k * RADIUS * cos(w), q = a.l / RADIUS; k > 0 ? gleisbogen(s, RADIUS, w - PI / 2, w - PI / 2 + q, cx, cz) : gleisbogen(s, RADIUS, w + PI / 2 - q, w + PI / 2, cx, cz); } }, raum, gruppen[raum]);
}
const GLEISTUER = { text: () => 'Hier liegen Gleise, die Tür bleibt offen', tun: () => {} };
// Andere Versuche bauen nicht auf den Gleisen auf
function belege(raum) { const l = B.S.teile.flatMap(t => t.ab).filter(a => a.raum === raum); if (!l.length) { delete lehr.gaeste[raum]; return; } lehr.gaeste[raum] = l.map(a => { const m = { x: a.m[0], z: a.m[1], w: a.m[2] }; return { raum, rt: m, m, u: 0, v: 0, b: a.l, t: .12, y0: 0, y1: .18 }; }); }
function tuerenAuf() { const da = new Set(); for (const o of B.hier.tore) if (o.id !== 'O1' && B.S.teile.some(t => t.ab?.some(a => { const [q, l] = o.wand === 'x' ? a.m : [a.m[1], a.m[0]]; return q > o.von - .2 && q < o.bis + .2 && l > o.a && l < o.b; }))) da.add(o.id); B.tueren = tueren.filter(t => da.has(t.id)); for (const t of tueren) { if (da.has(t.id)) { t.soll = 1; if (!t.sperre) t.sperre = GLEISTUER; } else if (t.sperre === GLEISTUER) t.sperre = null; } }
// Nach jeder Änderung: betroffene Räume neu auslegen, Türen öffnen, prüfen, was als Nächstes passt
function neu(z, raeume) { for (const r of raeume) { legeAus(r); belege(r); } tuerenAuf(); z.plan = B.S.text; z.zu = B.S.zu; if (z.plan) merke = z.plan; pruefe(true); B.bild = null; }
function pruefe(gleich) { const t = performance.now(); if (!gleich && t - B.zeit < 1500) return; B.zeit = t; B.hier = umgebung(B.p.t); const e = B.S.ende; B.geht = {}; for (const k in STUECKE) B.geht[k] = B.S.zu ? 'die Runde ist geschlossen' : imWeg(B.hier, B.S, e, STUECKE[k].k || 0, STUECKE[k].L); B.zurueck = B.S.zu || B.S.frei < 4 ? null : rueckweg(B.hier, B.S, 9); }
function lege(art, z, leise) { pruefe(true); const g = B.geht[art]; if (g) { if (!leise) { Ton.falsch(); B.p.melde(B.S.zu ? 'Die Runde ist schon geschlossen. Nimm zuerst das letzte Stück weg.' : `Das Stück passt hier nicht. Im Weg: ${g}.`, 2600); } return false; } const t = B.S.lege(art); t.ab = abschnitte(t); if (B.S.amAnfang()) { B.S.zu = true; Ton.geschafft(); } neu(z, new Set(t.ab.map(a => a.raum))); if (!leise) Ton.rad(); B.p.app.unruhe(1500); return true; }
function nimm(z) { B.folge = ''; if (B.S.zu) z.s = (z.s % B.S.L + B.S.L) % B.S.L; const weg = B.S.nimm(); if (!weg.length) return; const L = B.S.L; z.s = klemm(z.s, HINTEN, L - VORN); if (z.s > L - VORN - .01) z.v = 0; neu(z, new Set(weg.flatMap(t => t.ab.map(a => a.raum)))); Ton.plopp(.6); B.p.app.unruhe(1500); }
function raeumeAb(z) { B.folge = ''; const r = new Set(B.S.teile.flatMap(t => t.ab.map(a => a.raum))); B.S = new Strecke(START); B.S.teile[0].ab = abschnitte(B.S.teile[0]); Object.assign(z, { s: S0, v: 0, regler: 0 }); nullen(z); neu(z, new Set([...r, 'A314'])); B.p.app.unruhe(1500); }
function rund(z) { pruefe(true); const w = B.zurueck; if (!w?.weg) { Ton.falsch(); B.p.melde(B.S.frei < 4 ? 'Lege erst ein paar Stücke, dann lässt sich die Runde schließen.' : `Von hier kommt das Gleis nicht zum Bahnhof zurück. Im Weg: ${w?.grund || 'Wand'}.`, 3500); return; } const n = B.S.teile.length; schliesse(B.S, w.weg); const l = B.S.teile.slice(n); for (const t of l) t.ab = abschnitte(t); neu(z, new Set(l.flatMap(t => t.ab.map(a => a.raum)))); Ton.geschafft(); B.p.app.unruhe(1500); }
function fertig(z, text, zu) { raeumeAb(z); B.folge = text; B.schliesst = zu; B.warte = 0; }

// ---------------------------------------------------------------- Messen
function nullen(z) { Object.assign(z, { t: 0, weg: 0, runde: null, rundeT: null }); B.kurve = [[0, 0]]; B.fern = [[0, 0]]; B.von = B.S.bei(z.s); B.tick = 0; }
const luftlinie = z => { const [x, y] = B.S.bei(z.s); return hypot(x - B.von[0], y - B.von[1]); };
function fahre(z, dt) {
  const S = B.S, L = S.L, soll = tempo(z.regler), rest = S.zu ? Infinity : z.r > 0 ? L - VORN - z.s : z.s - HINTEN; let ziel = min(soll, sqrt(max(0, rest - .002))); // bremst mit 0,5 m/s² vor dem Ende
  z.v += klemm(ziel - z.v, -.6 * dt, .3 * dt); if (rest < .004 && !S.zu) { z.v = 0; if (z.regler && z.ende && soll && L > 1.6) { z.r = -z.r; Ton.tick(); } }
  if (z.v < 1e-4) { z.v = 0; return false; }
  const a = z.s, ds = min(z.v * dt, max(0, rest)); z.s += z.r * ds; z.weg += ds; z.t += dt; B.tick += dt;
  if (S.zu) { const U = L, k = q => floor((q - S0) / U + 1e-9); if (k(z.s) !== k(a) && z.v) { const f = abs(z.s - S0 - round((z.s - S0) / U) * U) / max(1e-6, ds) * dt; if (z.rundeT !== null) z.runde = z.t - f - z.rundeT; z.rundeT = z.t - f; B.p.offen && Ton.glocke(.05); } else if (z.rundeT === null && z.t <= dt * 1.5 && abs(((a - S0) % U + U) % U) < .02) z.rundeT = 0; }
  if (B.tick > .2) { B.tick = 0; if (B.kurve.length > 2400) { B.kurve = B.kurve.filter((_, i) => i % 2 === 0); B.fern = B.fern.filter((_, i) => i % 2 === 0); } B.kurve.push([z.t, z.weg]); B.fern.push([z.t, luftlinie(z)]); }
  if (B.p.offen && floor(z.s / .3) !== floor(a / .3)) Ton.tick(.25); return true;
}

// ---------------------------------------------------------------- Plan im Bedienfeld: links alle Räume, rechts das Ende der Strecke
function grundriss(g, X, Z, f) {
  g.fillStyle = '#22314f'; for (const n of WO) { const r = RAEUME[n]; g.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * f, (r.z1 - r.z0) * f); } g.fillStyle = '#3a4d78'; for (const o of B.hier.tore) { const [x0, x1, z0, z1] = o.wand === 'x' ? [o.von, o.bis, o.a, o.b] : [o.a, o.b, o.von, o.bis]; g.fillRect(X(x0) - 1, Z(z0) - 1, (x1 - x0) * f + 2, (z1 - z0) * f + 2); }
  const kiste = (x, z, b, t, w) => { g.save(); g.translate(X(x), Z(z)); g.rotate(-w); g.fillRect(-b / 2 * f, -t / 2 * f, b * f, t * f); g.restore(); }; g.fillStyle = 'rgba(174,181,175,.16)'; for (const T of moebel) if (WO.includes(T.raum) && T.flaechen.some(k => k.flaeche)) kiste(T.x, T.z, T.b, T.t, T.w); g.fillStyle = '#7d89a3'; for (const k of B.hier.klotz) kiste(k.x, k.z, k.b, k.t, k.w || 0);
}
function zugwerk(g, X, Z, f, z, dick) {
  const zug = (p, k, L, farbe, d) => { g.strokeStyle = farbe; g.lineWidth = d; g.beginPath(); const n = max(1, k ? 6 : 1); for (const i of reihe(n + 1)) { const [x, y] = weiter(p, k, L * i / n); g[i ? 'lineTo' : 'moveTo'](X(x), Z(y)); } g.stroke(); };
  for (const t of B.S.teile) zug(t.p, t.k, t.L, t.art === 'p' ? '#48AE83' : '#FDC300', dick); const [bx, bz] = B.S.bei(.6); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X(bx), Z(bz), dick * 1.1 + 1, 0, 7); g.fill();
  for (const [i, farbe] of ['#E94362', '#f08a24', '#f08a24'].entries()) { const [x, y, w] = B.S.fahrzeug(z.s - i * GB.wagen, .06); g.save(); g.translate(X(x), Z(y)); g.rotate(-w); g.fillStyle = farbe; g.fillRect(-max(.13 * f, 2), -max(.05 * f, 1.8), max(.26 * f, 4), max(.1 * f, 3.6)); g.restore(); } return zug;
}
function plan(g, b, h, z) {
  const f = (h - 10) / 24.5, X = x => 5 + x * f, Z = q => 5 + q * f; if (!B.bild) { const c = B.bild = document.createElement('canvas'); c.width = b * 2; c.height = h * 2; const G = c.getContext('2d'); G.scale(2, 2); G.fillStyle = '#17203a'; G.fillRect(0, 0, b, h); grundriss(G, X, Z, f); for (const n of WO.slice(0, 4)) schrift(G, n, X((RAEUME[n].x0 + RAEUME[n].x1) / 2), Z((RAEUME[n].z0 + RAEUME[n].z1) / 2), 12, '#c9d3ea', 700); schrift(G, 'Flur', X(12.2), Z(12.2), 12, '#c9d3ea', 700); }
  g.drawImage(B.bild, 0, 0, b, h); zugwerk(g, X, Z, f, z, 1.8); const x0 = 200, e = B.S.zu ? B.S.bei(z.s) : B.S.ende, F = 48, U = x => x0 + (b - x0) / 2 + (x - e[0]) * F, V = q => h * .5 + (q - e[1]) * F; g.save(); g.beginPath(); g.rect(x0, 5, b - x0 - 5, h - 10); g.clip(); g.fillStyle = '#17203a'; g.fillRect(x0, 0, b, h); grundriss(g, U, V, F); const zug = zugwerk(g, U, V, F, z, 4);
  if (!B.S.zu) { g.setLineDash([5, 4]); for (const k of ['l', 'g', 'r']) zug(e, STUECKE[k].k || 0, STUECKE[k].L, B.geht[k] ? '#E94362' : '#56B7E0', 3); g.setLineDash([]); } g.restore(); g.strokeStyle = '#56B7E0'; g.lineWidth = 1; g.strokeRect(x0, 5, b - x0 - 5, h - 10); schrift(g, B.S.zu ? 'beim Zug' : 'am Ende', x0 + 6, 16, 11, '#c9d3ea', 600, 'left');
}
const nennen = () => { const n = B.S.zaehle(), l = []; if (n.G) l.push(`${n.G} × 1,2 m`); if (n.g) l.push(`${n.g} × 30 cm`); if (n.k) l.push(`${n.k} × 15 cm`); return l.join(', ') || 'keine'; }, uhr = t => t === null ? '–' : t < 60 ? zahl(t, 1) + ' s' : `${floor(t / 60)} min ${zahl(t % 60, 1)} s`;

// ---------------------------------------------------------------- Scheiben am Boden, mit denen man vor Ort weiterbaut
const SCHEIBEN = [['l', .3, -.26, '↰', 'Kurve links anlegen'], ['g', .46, 0, '↑', 'Gerade anlegen'], ['r', .3, .26, '↱', 'Kurve rechts anlegen'], ['weg', -.1, .27, '×', 'Letztes Stück wegnehmen']];
function scheibe(art, farbe) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = farbe; g.globalAlpha = .9; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = g.fillStyle = '#17203a'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (art === 'g') { g.moveTo(64, 100); g.lineTo(64, 30); g.moveTo(40, 54); g.lineTo(64, 28); g.lineTo(88, 54); } else if (art === 'weg') { g.moveTo(42, 42); g.lineTo(86, 86); g.moveTo(86, 42); g.lineTo(42, 86); } else { const v = art === 'l' ? -1 : 1, q = x => 64 + v * x; g.moveTo(q(-22), 100); g.quadraticCurveTo(q(-22), 52, q(28), 46); g.moveTo(q(8), 24); g.lineTo(q(30), 46); g.lineTo(q(10), 70); } g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------------------------------------------------------------- Aufbauen, abbauen
function bau(A, p) {
  const z = p.z; B = { p, S: new Strecke(START), gleise: {}, tueren: [], zeit: 0, folge: '', warte: 0, schau: [START[0], START[1]] }; B.S.teile[0].ab = abschnitte(B.S.teile[0]); B.hier = umgebung(p.t); nullen(z);
  const hand = B.hand = new THREE.Group(); p.B.g.add(hand); B.scheiben = new THREE.Group(); const geo = new THREE.PlaneGeometry(.17, .17).rotateX(-PI / 2).rotateY(-PI / 2);
  for (const [art, x, q, , text] of SCHEIBEN) { const T = [scheibe(art, art === 'weg' ? '#AEB5AF' : '#56B7E0'), scheibe(art, '#8d4a5c')], n = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: T[0], transparent: true, toneMapped: false, depthWrite: false })); n.position.set(x, .012, q); n.raycast = () => {}; n.renderOrder = 3; n.userData = { art, T }; B.scheiben.add(n); p.fass(hand, [.19, .05, .19], [x, .02, q], text, { wenn: () => p.nah === 0 && (art === 'weg' ? B.S.frei > 0 : !B.S.zu) }, () => art === 'weg' ? nimm(p.z) : lege(art, p.z)); }
  const L = B.lok = new THREE.Group(); stelle(s => { lok(s); s.zyl('schwarz', .0094, .002, .08, .151, 0, { n: 24 }); }, 'A314', L); /* Ruß im Schornstein, sonst sieht man hindurch */ B.rad = LOK.achse.map(x => { const h = stelle(s => treibrad(s), 'A314', L); h.position.set(x, LOK.rad, 0); return h; }); B.stange = stelle(kuppelstange, 'A314', L); B.wagen = [niederbord, s => MODELLE.lgbkran.baue(s)].map((fn, i) => { const G = new THREE.Group(); stelle(fn, 'A314', G).position.y = i ? -.002 : 0; return G; });
  const T = B.trafo = new THREE.Group(); stelle(trafo, 'A314', T); const k = B.knopf = stelle(reglerknopf, 'A314', T); k.position.set(0, .067, -.01); const o = B.S.bei(.35), [tx, tz] = [o[0] + .3 * sin(o[2]) * SEITE, o[1] + .3 * cos(o[2]) * SEITE]; T.position.set(tx, 0, tz); T.rotation.y = START[2] - PI / 2 * SEITE + PI / 2; inRaum(T, 'A314');
  const r = B.S.bei(.1); B.kabel = stelle(s => { for (const v of seiten) { const a = [r[0] + v * LGB.spur * sin(r[2]), r[1] + v * LGB.spur * cos(r[2])]; s.rohr(v > 0 ? 'rot' : 'blau', [[tx + v * .01, .02, tz], [tx + (a[0] - tx) * .3, .004, tz + (a[1] - tz) * .3 + .05 + v * .012], [tx + (a[0] - tx) * .75, .003, tz + (a[1] - tz) * .8 + v * .012], [a[0], .006, a[1]]], .0016, 24); } }, 'A314', gruppen.A314);
  p.fass(p.B.g, [.18, .1, .2], [tx - p.ort.x, .05 - HOCH, tz - p.ort.z], () => p.z.regler ? 'Halt' : 'Abfahrt', { wenn: () => raumBei(...B.kam || [0, 0]) === 'A314' }, () => abfahrt(p.z, p));
  const text = z.plan; z.plan = ''; neu(z, ['A314']); if (text) { B.folge = text; B.schliesst = z.zu; B.sofort = true; z.zu = false; }
  A.zeige = (z, dt) => zeige(z, dt, p); zeige(z, 0, p);
}
const SEITE = -1;                                                  // Trafo links vom Gleis
function weg() { if (!B) return; for (const r in B.gleise) { loesche(B.gleise[r]); delete lehr.gaeste[r]; } for (const G of [B.lok, ...B.wagen, B.trafo, B.kabel]) loesche(G); B.scheiben.removeFromParent(); for (const n of B.scheiben.children) { n.userData.T.forEach(t => t.dispose()); n.material.dispose(); } for (const t of tueren) if (t.sperre === GLEISTUER) t.sperre = null; summen(0, 60, 'freibahn'); B = null; }
function zeige(z, dt, p) {
  if (!B) return; const S = B.S, e = S.ende; [B.lok, ...B.wagen].forEach((G, i) => { const q = S.fahrzeug(z.s - i * GB.wagen, i ? .085 : LOK.achse[1]); setz(G, q, LGB.oben); inRaum(G, raumBei(q[0], q[1]) || 'A314'); });
  const w = -z.s / LOK.rad; for (const r of B.rad) r.rotation.z = w; B.stange.position.set(cos(w) * LOK.zapfen, LOK.rad + sin(w) * LOK.zapfen, 0); B.knopf.rotation.y = 2.3 - z.regler * .46;
  const an = p.offen && p.nah === 0 && !B.folge, E = S.zu ? null : raumBei(e[0], e[1]); setz(B.hand, [e[0] - p.ort.x, e[1] - p.ort.z, e[2]], -HOCH); B.scheiben.visible = an; if (an) { const r = gruppen[E || 'A314']; if (B.scheiben.parent !== r) r.add(B.scheiben); setz(B.scheiben, e); for (const n of B.scheiben.children) { const { art, T } = n.userData; n.visible = art === 'weg' ? S.frei > 0 : !S.zu; const m = T[art !== 'weg' && B.geht[art] ? 1 : 0]; if (n.material.map !== m) n.material.map = m; } }
  const Zi = S.zu || B.folge && B.sofort ? [z.s ? S.bei(z.s)[0] : e[0], S.bei(z.s)[1]] : e, k = dt ? 1 - exp(-dt * 5) : 0; for (const i of [0, 1]) B.schau[i] += (Zi[i] - B.schau[i]) * k;
}
function takt(z, dt, p) {
  if (!B) return false; let regt = false; for (const t of B.tueren) if (!t.soll && (!t.sperre || t.sperre === GLEISTUER)) t.soll = 1; if (p.offen) pruefe(false);
  if (B.folge) { regt = true; B.warte -= dt; for (let i = 0; i < (B.sofort ? 12 : 1) && B.folge && (B.sofort || B.warte <= 0); i++) { const art = B.folge[0]; B.folge = B.folge.slice(1); B.warte = .07; if (!lege(art, z, true)) { B.folge = ''; B.schliesst = false; Ton.falsch(); p.melde(`Hier geht die fertige Strecke nicht weiter. Im Weg: ${B.geht[art]}. Räume es weg oder baue selbst weiter.`, 6000); } else if (!B.sofort) Ton.tick(.4); } if (!B.folge) { if (B.schliesst) rund(z); B.schliesst = B.sofort = false; } }
  if (fahre(z, dt)) regt = true; summen(p.offen && z.v ? .006 + .012 * z.v : 0, 38 + 90 * z.v, 'freibahn'); if (hypot(...[0, 1].map(i => (B.S.zu ? B.S.bei(z.s) : B.S.ende)[i] - B.schau[i])) > .002) regt = true; if (regt) p.app.unruhe(200); return regt;
}

// ---------------------------------------------------------------- Blick: über der Baustelle, neben dem Zug, auf dem letzten Wagen, in der Lok
// Stünde die Kamera über einer Tischplatte und das Gleis darunter, taucht sie weich unter die Platte
function deckel(P, [x, z]) { let y = 3; for (const T of moebel) if (abs(T.x - x) < 3 && abs(T.z - z) < 3 && !versenkt.has(T.raum)) for (const k of T.flaechen) if (k.flaeche && k.y0 < P.y) { const f = k.y0 / P.y, [u, v] = drehe(x + (P.x - x) * f - T.x, z + (P.z - z) * f - T.z, -T.w); if (abs(u - k.u) < k.b / 2 + .04 && abs(v - k.v) < k.t / 2 + .04) y = min(y, k.y0 - .1); } B.dach = y < 3 ? min(B.dach ?? P.y, P.y) + (y - min(B.dach ?? P.y, P.y)) * .14 : B.dach === undefined || B.dach >= P.y - .01 ? undefined : B.dach + (P.y + .02 - B.dach) * .14; return B.dach ?? 9; }
function blick(z, p) {
  const raus = (x, y, q) => [x - p.ort.x, y - HOCH, q - p.ort.z], S = B.S, g = -p.ort.g, n = p.nah; if (n === 0) { const [x, q] = B.kam = B.schau; return { mitte: raus(x, .03, q), w: g, a: .55, b: .95, breite: 2.3, hoch: 1.5, von: .9, bis: 3.2, raum: raumBei(x, q), deckel: P => deckel(P, [x, q]) }; }
  if (n === 1) { const [x, q, w] = S.fahrzeug(z.s - .15, .1); B.kam = [x, q]; return { mitte: raus(x, .07, q), w: w + g, a: -PI / 2 + .75, b: .42, breite: 1.2, hoch: .7, von: .7, bis: 1.6, raum: raumBei(x, q), nahgrenze: .03 }; }
  const hinten = n === 2, [x, q, w] = S.fahrzeug(z.s - (hinten ? 2 * GB.wagen + .2 : -.02), .09), [lx, lz] = S.bei(z.s + .1), W = hinten ? Math.atan2(q - lz, lx - x) : w; B.kam = [x, q]; /* vom letzten Wagen aus immer zur Lok schauen, sonst verschwindet sie in der Kurve */ return { auge: raus(x, hinten ? .3 : .2, q), mitte: raus(x, .2, q), w: W + g, a: -PI / 2, b: hinten ? .2 : .1, breite: 1, hoch: .6, raum: raumBei(x, q), nahgrenze: .02 };
}
const def = {
  dunkel: false, frei: true, ueberall: true, start: { plan: '', zu: false, regler: 0, r: 1, ende: 0, s: S0, v: 0, t: 0, weg: 0, runde: null, rundeT: null },
  bau, takt, blick, weg, still: () => summen(0, 60, 'freibahn'), blicke: [['Baustelle'], ['Neben dem Zug'], ['Letzter Wagen'], ['In der Lok']],
  raum: () => B && raumBei(...B.kam || B.schau),
  // Ein anderer Versuch braucht den Boden, auf dem Gleise liegen
  imWeg: (O, r = .3) => !!B && B.S.teile.some(t => t.ab.some(a => a.raum === O.raum && (O.stellen || [[O.x, O.z]]).some(([x, z]) => hypot(a.m[0] - x, a.m[1] - z) < (O.radius || r) + .2))),
  felder(p, z) {
    const stueck = (art, name) => knopf(name, () => { B.folge = ''; lege(art, z); }, art === 'g', () => !!B?.geht?.[art] || !!B?.folge);
    return [
      tasten(stueck('g', 'Gerade 30 cm'), stueck('G', 'Gerade 1,2 m'), stueck('k', 'Gerade 15 cm')), tasten(stueck('l', 'Kurve links'), stueck('r', 'Kurve rechts'), knopf('Runde schließen', () => rund(z), false, () => !B?.zurueck?.weg || !!B.folge)),
      tasten(knopf(() => z.zu ? 'Runde öffnen' : 'Letztes Stück weg', () => nimm(z), false, () => !B?.S.frei), knopf('Alles weg', () => raeumeAb(z), false, () => !B?.S.frei), knopf('Letzte Strecke', () => fertig(z, merke, false), false, () => !merke || !!B?.S.frei || !!B?.folge)),
      { art: 'bild', name: 'Gleisplan. Links alle Räume, rechts das Ende der Strecke.', b: 340, h: 300, zeichne: (g, b, h) => B && plan(g, b, h, z) },
      { art: 'werte', liste: [['Geraden', () => B ? nennen() : ''], ['Kurven (je 1/12 Kreis, r = 60 cm)', () => B ? String((B.S.zaehle().l || 0) + (B.S.zaehle().r || 0)) : ''], ['Passgleise zum Bahnhof', () => B?.S.zu ? zahl(B.S.teile.filter(t => t.art === 'p').reduce((s, t) => s + t.L, 0), 2) + ' m' : '–']] },
      { art: 'regler', name: 'Fahrregler', min: 0, max: 10, stufe: 1, lies: () => z.regler, stelle: v => { z.regler = v; p.app.unruhe(); }, text: v => 'Stellung ' + v }, tasten(knopf(() => z.regler ? 'Halt' : 'Abfahrt', () => abfahrt(z, p), true), knopf(() => z.r > 0 ? 'Rückwärts fahren' : 'Vorwärts fahren', () => { z.r = -z.r; z.v = 0; Ton.riegel(); p.app.unruhe(); })),
      { ...p.wahl('Am Ende der Strecke', 'ende_', ['anhalten', 'umkehren'], i => { z.ende = i; }), lies: () => z.ende, wenn: () => !z.zu },
      { art: 'werte', liste: [['Stoppuhr (läuft, solange der Zug fährt)', () => uhr(z.t)], ['Wegzähler der Lok', () => zahl(z.weg, 2) + ' m'], ['Luftlinie zum Startpunkt', () => B ? zahl(luftlinie(z), 2) + ' m' : ''], ['Letzte ganze Runde', () => uhr(z.runde)]] }, tasten(knopf('Neue Messung', () => { nullen(z); Ton.riegel(); })),
      { art: 'bild', name: 'Gelb der Weg, blau die Luftlinie zum Startpunkt', b: 340, h: 200, zeichne: (g, b, h) => { if (!B) return; const k = [...B.kurve, [z.t, z.weg]]; diagramm(g, b, h, { x: [0, max(10, z.t * 1.08), 't in s'], y: [0, max(4, z.weg * 1.1), 's in m'], rand: [38, 18, 12, 26] }, [{ farbe: '#FDC300', linie: true, punkte: k }, { farbe: '#56B7E0', linie: true, punkte: [...B.fern, [z.t, luftlinie(z)]] }]); } },
      tasten(...Object.values(FERTIG).map(([n, t]) => knopf(n, () => fertig(z, t, false), false, () => !!B?.folge))),
    ];
  },
  leer(an, z, p) { if (an) abfahrt(z, p); },
  taste(code, an, z) { const k = { ArrowUp: 'g', ArrowLeft: 'l', ArrowRight: 'r' }[code]; if (!k && code !== 'ArrowDown' && code !== 'Backspace') return false; if (an && B && !B.folge) k ? lege(k, z) : nimm(z); return true; },
  tipp(z) {
    if (!B) return ''; if (B.folge) return 'Die fertige Strecke wird gelegt.'; if (z.v) return B.S.zu ? 'Beim Bahnhof läutet die Glocke. Vergleiche Weg und Luftlinie nach einer ganzen Runde.' : 'Du kannst vor dem fahrenden Zug weiterbauen.'; if (z.regler === 1) return 'So wenig Spannung reicht nicht. Drehe den Regler weiter auf.';
    if (!B.S.frei) return 'Lege Geraden und Kurven an das Ende des Gleises: mit den Knöpfen, den Pfeiltasten oder den Scheiben auf dem Boden.'; if (B.S.zu) return 'Die Runde ist geschlossen. Berechne ihre Länge und fahre los.'; if (['l', 'g', 'r', 'k'].every(k => B.geht[k])) return 'Hier geht es nicht weiter. Nimm Stücke weg und biege früher ab.'; return B.zurueck?.weg ? 'Von hier aus lässt sich die Runde zum Bahnhof schließen.' : 'Unter den Tischen ist Platz, Türen öffnen sich von selbst.';
  },
  wissen: '<li><b>Strecke planen</b> · Zwölf Kurven ergeben einen ganzen Kreis mit 60 cm Halbmesser. Wie lang ist also eine Kurve? Berechne damit die Länge deiner Strecke und vergleiche mit dem Wegzähler.</li><li><b>Fahrplan</b> · Miss bei einer festen Reglerstellung, wie lange der Zug für ein kurzes Stück braucht. Sage dann die Zeit für die ganze Strecke voraus.</li><li><b>Anfahren und Bremsen</b> · Warum kommt der Zug etwas später an, als deine Rechnung sagt?</li><li><b>Weg und Verschiebung</b> · Der Wegzähler zählt jeden Meter. Die Luftlinie sagt nur, wie weit der Zug vom Startpunkt entfernt ist. Nach einer ganzen Runde unterscheiden sich beide am meisten.</li><li><b>Mitfahren</b> · Wähle beim Blick den letzten Wagen oder die Lok. In der Kurve bleibt dein Tempo gleich, deine Richtung ändert sich.</li>',
};
function abfahrt(z, p) { if (!B) return; z.regler = z.regler ? 0 : 6; Ton.riegel(); if (z.regler && !z.v && !B.S.zu && !z.ende && (z.r > 0 ? B.S.L - VORN - z.s : z.s - HINTEN) < .02) { if (z.r > 0 && B.S.L < 1.3) p.melde('Die Strecke ist noch zu kurz. Lege zuerst einige Gleise an.', 3000); else { z.r = -z.r; } } p.app.unruhe(1500); }
export const SIM = { bahnfrei: def };
