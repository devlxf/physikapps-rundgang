// Was sich verschieben lässt: Tische, Stühle, Rolltische, der Projektorwagen.
// Anfassen, gehen, loslassen. Die Möbel stoßen an Wände und aneinander an,
// passen durch offene Türen und nehmen mit, was darauf steht. Die Stühle der
// Säle lassen sich mit der Sitzfläche auf den Tisch stellen, einzeln oder alle.
// Jeden Stuhl kann man auch hochheben und wegtragen, die mit Rollen anschubsen.
// Oder sie stehen vorn neben der Tafel gestapelt, dann ist in der Mitte viel Platz.
//
// Jedes Möbel ist ein T: Lage x, z, w (Drehung), y (angehoben), Umriss b × t
// und flaechen, das sind Quader in seinen eigenen Achsen (u, v). Auf solche mit
// flaeche: true kann man etwas stellen.
import * as THREE from 'three';
import { MOEBEL, BEWEGLICH, RAEUME, OEFFNUNGEN, koerper, raumBei } from './plan.js';
import { Sammler, gruppe, tueren } from './bau.js';
import { mat } from './material.js';
import { baueArt } from './moebel.js';
import { sperren } from './terminals.js';
import { GERAEUSCH as Ton } from './ton.js';

export const moebel = [], beiFahrt = [];         // beiFahrt: wer mitbewegt werden will (lehrmittel.js)
export const auskunft = { sperrt: () => '', belegt: () => false }; // füllt lehrmittel.js: Was steht auf dem Tisch?
export const versenkt = new Set();                // Räume, deren Möbel gerade im Boden stecken (saalleer.js)
export let schiebt = null;
let app = null;

// Wo ein Möbel hingehört: nach dem Plan, beim freien Experimentieren in A314 nach freiaufbau.js (T.heim)
export const heimat = T => T.heim || [T.plan.x, T.plan.z, T.plan.dreh * Math.PI / 180], stapelraeume = new Set(); // stapelraeume: Hier gehören die Stühle auf den Stapel

// ---------------------------------------------------------------- gedrehte Rechtecke
export const rechteck = (x, z, b, t, w = 0) => ({ x, z, b: b / 2, t: t / 2, c: Math.cos(w), s: Math.sin(w) });
export function tiefe(A, B) { // wie weit stecken sie ineinander? negativ: Abstand (Trennachsen)
  let d = Infinity; for (const [P, Q] of [[A, B], [B, A]]) for (const [ax, az, h] of [[P.c, -P.s, P.b], [P.s, P.c, P.t]])
    d = Math.min(d, h + Q.b * Math.abs(Q.c * ax - Q.s * az) + Q.t * Math.abs(Q.s * ax + Q.c * az) - Math.abs((Q.x - P.x) * ax + (Q.z - P.z) * az));
  return d;
}
export const treffen = (A, B, luft = 0) => tiefe(A, B) > luft;
export const drehe = (x, z, w) => { const c = Math.cos(w), s = Math.sin(w); return [c * x + s * z, c * z - s * x]; };
// Umriss eines Quaders k, wenn sein Möbel bei x, z, w steht
export const umriss = (k, x = k.rt.x, z = k.rt.z, w = k.rt.w) => { const [a, c] = drehe(k.u, k.v, w); return rechteck(x + a, z + c, k.b, k.t, w); };

// ---------------------------------------------------------------- Bauarten
// Quader [u, v, b, t, y0, y1]; platte: darauf kann man etwas stellen
const stuhl = (h, H, r = .21) => ({ quader: [[0, 0, .42, .42, 0, h], [0, -r, .4, .06, h, H]], griffe: [[.44, .1, .44, 0, h, 0], [.42, H - h, .08, 0, (h + H) / 2, -r]], b: .42, t: .5, geist: true, tempo: 1.7 }); // geist: man geht hindurch
const tisch = (m, beine) => ({ platte: [[0, 0, m.b, m.t, .71, .75]], quader: beine, griffe: [[m.b, .1, m.t, 0, .7, 0]], tempo: 1.2 });
const ARTEN = {
  rolltisch: m => ({ name: 'Rolltisch', platte: [[0, 0, m.b, m.t, .71, .752], [0, 0, m.b - .1, m.t - .1, .3, .328]], griffe: [[m.b, .09, m.t, 0, .71, 0], [m.b - .1, .05, m.t - .1, 0, .31, 0]], hoch: 1.1 }),
  projektorwagen: m => ({ name: 'Projektorwagen', quader: [[0, 0, m.b, m.t, .1, 1.1]], griffe: [[m.b, .8, m.t, 0, .45, 0]], hoch: 1.1 }),
  tisch: m => ({ name: 'Tisch', ...tisch(m, [[0, m.t / 2 - .1, m.b - .16, .02, .44, .7], ...[-1, 1].map(v => [v * (m.b / 2 - .06), 0, .05, m.t - .04, 0, .7])]), nah: .1, schwarm: true }), // nah: zwischen den Tischreihen macht man sich schmal
  labortisch: m => ({ name: 'Labortisch', ...tisch(m, [-1, 1].flatMap(v => [-1, 1].map(u => [u * (m.b / 2 - .04), v * (m.t / 2 - .04), .05, .05, 0, .7]))), schwarm: true }),
  schreibtisch: m => ({ name: 'Schreibtisch', ...tisch(m, [[0, .32, m.b - .2, .02, .35, .7], [-m.b / 2 + .32, .02, .42, .56, .05, .665], ...[-1, 1].map(v => [v * (m.b / 2 - .08), 0, .05, m.t - .06, 0, .7])]) }),
  garderobe: m => ({ name: 'Garderobe', quader: [[0, 0, m.b, .36, 1.68, 1.78], ...[-1, 1].map(v => [v * (m.b / 2 - .05), 0, .05, m.t, 0, 1.6])], griffe: [[m.b, .6, m.t, 0, .36, 0]], tempo: 1.5 }),
  runderTisch: () => ({ name: 'Tisch', platte: [[0, 0, .72, .72, .72, .751]], quader: [[0, 0, .46, .46, 0, .6]], griffe: [[.8, .1, .8, 0, .7, 0]], b: .8, t: .8, tempo: 1.2 }),
  stuhl: () => ({ name: 'Stuhl', ...stuhl(.46, .84), schwarm: true, hochstellbar: true }),
  stuhlRund: () => ({ name: 'Stuhl', ...stuhl(.47, .84, .22), schwarm: true }),
  drehstuhl: () => ({ name: 'Drehstuhl', ...stuhl(.53, 1.15, .24), b: .5, t: .56, rollt: true, tempo: 2.1, schwarm: true }),
  drehstuhlHolz: () => ({ name: 'Drehstuhl', ...stuhl(.5, .87, .22), b: .5, t: .5, rollt: true, tempo: 2.1, schwarm: true }),
};
export function neuesMoebel(m, a) {
  const T = { plan: m, x: m.x, z: m.z, y: 0, w: m.dreh * Math.PI / 180, b: a.b || m.b, t: a.t || m.t, raum: m.raum, art: a, geist: a.geist, nah: a.nah, egal: new Map(), oben: [], auf: null, g: new THREE.Group() };
  T.flaechen = [...(a.platte || []).map(q => [q, true]), ...(a.quader || []).map(q => [q, false])].map(([[u, v, b, t, h0, h1], flaeche]) => ({ rt: T, u, v, b, t, h0, h1, y0: h0, y1: h1, flaeche }));
  T.stoss = a.hoch ? [{ rt: T, u: 0, v: 0, b: m.b, t: m.t, y0: 0, y1: a.hoch }] : T.flaechen; T.g.position.set(T.x, 0, T.z); T.g.rotation.y = T.w; moebel.push(T); return T;
}

// ---------------------------------------------------------------- Schatten auf dem Boden
// Welchen Teil des Lichts von oben halten die Quader ab? Für waagrechte Platten ist das genau
// ausgerechnet (Formfaktor), für niedrige Teile am Boden angenähert.
const ecke = (x, y) => { const X = Math.abs(x), Y = Math.abs(y), a = Math.sqrt(1 + X * X), b = Math.sqrt(1 + Y * Y); return Math.sign(x) * Math.sign(y) * (X / a * Math.atan(Y / a) + Y / b * Math.atan(X / b)) / (2 * Math.PI); };
export function schatten(T, stark = 1.2) {
  const rand = .3, B = T.b + 2 * rand, L = T.t + 2 * rand, n = 48, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), d = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + .5) / n - .5) * B, z = ((j + .5) / n - .5) * L; let hell = 1;
    for (const k of T.flaechen) {
      const x0 = k.u - k.b / 2 - x, x1 = k.u + k.b / 2 - x, z0 = k.v - k.t / 2 - z, z1 = k.v + k.t / 2 - z; if (k.h0 > .2) { const h = k.h0; hell *= 1 - stark * (ecke(x1 / h, z1 / h) - ecke(x0 / h, z1 / h) - ecke(x1 / h, z0 / h) + ecke(x0 / h, z0 / h)); continue; }
      const a = Math.hypot(Math.max(0, x0, -x1), Math.max(0, z0, -z1)), h = Math.min(.12, k.h1); hell *= 1 - .5 * (1 - a / Math.hypot(a, h)) * Math.min(1, Math.max(k.b, k.t) / .3) * (T.geist ? .35 : 1);
    }
    const r = Math.min(1, (.5 - Math.abs((i + .5) / n - .5)) * B / .16, (.5 - Math.abs((j + .5) / n - .5)) * L / .16); d.data[(j * n + i) * 4 + 3] = 255 * Math.min(.8, Math.max(0, 1 - hell)) * r;
  }
  g.putImageData(d, 0, 0); const m = new THREE.Mesh(new THREE.PlaneGeometry(B, L).rotateX(-Math.PI / 2).translate(0, .004, 0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.renderOrder = 1; return m;
}

// ---------------------------------------------------------------- Viele gleiche Möbel auf einmal zeichnen
// Je Bauart ein Schwarm; in jedem Raum hat er ein Instanzennetz je Material, denn das Licht hängt am Raum
const M = new THREE.Matrix4(), NULL = new THREE.Matrix4().makeScale(0, 0, 0);
class Schwarm {
  constructor(T, zahl) { const s = new Sammler(T.raum), g = new THREE.Group(); baueArt(s, T.plan, T.raum, app.welt); s.fertig(g); this.teile = g.children.map(n => [n.name, n.geometry]); this.boden = schatten(T); this.zahl = zahl; this.raeume = {}; }
  raum(n) {
    return this.raeume[n] ||= (() => { const l = []; const netz = (geo, m, name) => { const i = new THREE.InstancedMesh(geo, m, this.zahl); i.name = name; i.count = 0; i.frustumCulled = false; gruppe(app.welt, n).add(i); return i; };
      return { l, netze: this.teile.map(([name, geo]) => netz(geo, mat(name + ':viele', n), name)), boden: Object.assign(netz(this.boden.geometry, this.boden.material, 'Schatten'), { renderOrder: 1 }) }; })();
  }
  lege(T) {
    if (T.beim !== T.raum) { if (T.beim) { const R = this.raum(T.beim), l = R.l, i = l.indexOf(T), e = l.pop(); if (e !== T) { l[i] = e; this.schreibe(e, R, i); } this.zaehle(R); } T.beim = T.raum; const R = this.raum(T.raum); R.l.push(T); this.zaehle(R); }
    const R = this.raum(T.raum); this.schreibe(T, R, R.l.indexOf(T));
  }
  zaehle(R) { for (const n of [...R.netze, R.boden]) n.count = R.l.length; }
  schreibe(T, R, i) { M.makeRotationY(T.w).setPosition(T.x, T.y, T.z); for (const n of R.netze) { n.setMatrixAt(i, M); n.instanceMatrix.needsUpdate = true; } R.boden.setMatrixAt(i, T.y > .01 ? NULL : M); R.boden.instanceMatrix.needsUpdate = true; }
}

// ---------------------------------------------------------------- Wo darf ein Möbel stehen?
const fest = koerper().filter(k => k.y0 < 1.1 && k.y1 > .05).map(k => ({ ...rechteck((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2, k.x1 - k.x0, k.z1 - k.z0), y0: k.y0, y1: k.y1 }));
function imGebaeude(x, z) {
  for (const n in RAEUME) { const r = RAEUME[n]; if (n !== 'TREPPE' && x > r.x0 + .012 && x < r.x1 - .012 && z > r.z0 + .012 && z < r.z1 - .012) return true; }
  if (x > 15.75 && x < 22 && z > RAEUME.TREPPE.z0 + .012 && z < 10.85) return true; // Sitzecke im Treppenhaus, nicht bis an die Stufen
  const durch = (o, rand) => { const [q, l] = o.wand === 'x' ? [x, z] : [z, x]; return q > o.von - .1 && q < o.bis + .1 && l > o.a + rand && l < o.b - rand; };
  return OEFFNUNGEN.some(o => o.typ === 'offen' && durch(o, .01)) || tueren.some(t => t.offen > .9 && durch(t, .05));
}
const gleichHoch = (a, b) => a.y0 < b.y1 - .005 && a.y1 > b.y0 + .005, nahe = (T, q, x, z) => Math.hypot(q.x - x, q.z - z) < (Math.hypot(T.b, T.t) + Math.hypot(q.b, q.t)) / 2 + .3;
// Alles, woran T bei x, z, w stoßen könnte: [Hindernis, Eindringtiefe]
function* stoesse(T, x, z, w, ohne) {
  const R = T.stoss.map(k => [k, umriss(k, x, z, w)]); for (const f of fest) for (const [k, r] of R) if (gleichHoch(k, f)) yield [f, tiefe(r, f)];
  for (const q of moebel) if (q !== T && q !== ohne && !q.fliegt && !(q.auf && q.auf.T === T) && nahe(T, q, x, z)) for (const h of q.stoss) for (const [k, r] of R) if (gleichHoch(k, h)) yield [h, tiefe(r, umriss(h))];
}
export function frei(T, x, z, w, ohne) {
  for (const [h, d] of stoesse(T, x, z, w, ohne)) if (d > (T.egal.has(h) ? T.egal.get(h) + .004 : 0)) return false; // was schon anliegt, klemmt nicht, lässt aber auch nichts durch
  return imHaus(T, x, z, w);
}
function imHaus(T, x, z, w) {
  const nb = Math.ceil(T.b / .09), nt = Math.ceil(T.t / .09), ok = (u, v) => { const [a, c] = drehe(u, v, w); return imGebaeude(x + a, z + c); };
  for (let i = 0; i <= nb; i++) for (const v of [-T.t / 2, T.t / 2]) if (!ok((i / nb - .5) * T.b, v)) return false;
  for (let i = 1; i < nt; i++) for (const u of [-T.b / 2, T.b / 2]) if (!ok(u, (i / nt - .5) * T.t)) return false;
  return true;
}
// Wie frei(), aber Stühle im Weg werden weggeschoben, wenn dahinter Platz ist. Gibt an, wer wohin rückt
function rueckt(T, x, z, w, ohne, stufe = 0) {
  const weg = new Map(); for (const [h, d] of stoesse(T, x, z, w, ohne)) if (d > (T.egal.has(h) ? T.egal.get(h) + .004 : 0)) { const q = h.rt; if (!q?.geist || q.auf || stufe > 1) return null; weg.set(q, Math.max(d, weg.get(q) || 0)); }
  if (!imHaus(T, x, z, w)) return null; const alle = []; let dx = x - T.x, dz = z - T.z; const l = Math.hypot(dx, dz);
  for (const [q, d] of weg) {
    let a = dx / l, c = dz / l; if (l < 1e-4) { a = q.x - T.x; c = q.z - T.z; const r = Math.hypot(a, c) || 1; a /= r; c /= r; } let ort = null; q.egal = new Map();
    for (const f of [1, 1.6, 2.6]) { const X = q.x + a * (d * f + .002), Z = q.z + c * (d * f + .002); if (T.stoss.some(k => q.stoss.some(p => gleichHoch(k, p) && tiefe(umriss(k, x, z, w), umriss(p, X, Z, q.w)) > 0))) continue; const mit = rueckt(q, X, Z, q.w, T, stufe + 1); if (mit) { alle.push(...mit); ort = [q, X, Z]; break; } }
    if (!ort) return null; alle.push(ort);
  }
  return alle;
}
const geht = (T, x, z, w) => { const l = rueckt(T, x, z, w); if (!l) return false; for (const [q, X, Z] of l) setze(q, X, Z, q.w); return true; };
const merkeNachbarn = T => { T.egal = new Map(); for (const [h, d] of stoesse(T, T.x, T.z, T.w)) if (d > -.02) T.egal.set(h, Math.max(0, d, T.egal.get(h) || 0)); };
export const hoehe = T => { for (const k of T.flaechen) { k.y0 = k.h0 + T.y * (k.mit ?? 1); k.y1 = k.h1 + T.y * (k.mit ?? 1); } };
export function setze(T, x, z, w, y = T.y) {
  if (y !== T.y) { T.y = y; hoehe(T); } Object.assign(T, { x, z, w }); T.g.position.set(x, T.hub ? 0 : y, z); T.g.rotation.y = w; const raum = T.auf ? T.auf.T.raum : raumBei(x, z) || T.raum;
  if (raum !== T.raum) { T.raum = raum; gruppe(app.welt, raum).add(T.g); if (!T.schwarm) T.g.traverse(n => { if (n.isMesh && n.name) n.material = mat(n.name, raum); }); } // anderes Zimmer, anderes Licht
  T.schwarm?.lege(T); const alle = new Set([raum]); for (const u of [-1, 1]) for (const v of [-1, 1]) { const [a, c] = drehe(u * T.b / 2, v * T.t / 2, w), r = raumBei(x + a, z + c); if (r) alle.add(r); } T.aktion.raeume.splice(0, 9, ...alle);
  for (const s of T.oben) if (!s.fliegt) { const { u, v, dw } = s.auf, [a, c] = drehe(u, v, w); setze(s, x + a, z + c, w + dw); } for (const f of beiFahrt) f(T); app.unruhe();
}

// ---------------------------------------------------------------- Schieben
let h = 0, h0 = 0, w0 = 0, rel = [0, 0];
const lage = (x, z, a) => { const [u, v] = drehe(rel[0], rel[1], a - h0); return [x + u, z + v, w0 + a - h0]; };
export function greife(T) {
  if (T.fliegt || auskunft.sperrt(T)) return; const s = app.steuerung; schiebt = T; T.roll = null; T.v = [0, 0]; h = h0 = s.gier; w0 = T.w; rel = [T.x - s.x, T.z - s.z]; merkeNachbarn(T);
  s.last = { passt: (x, z) => geht(T, ...lage(x, z, h)), folge, lass, tempo: T.art.tempo || 1.35 };
}
function folge(dt) { // das Möbel dreht sich mit dem Blick mit, soweit Platz ist
  const s = app.steuerung, T = schiebt; let d = Math.atan2(Math.sin(s.gier - h), Math.cos(s.gier - h)); if (Math.abs(d) > 1.2) { lass(); return; }
  let r = Math.min(Math.abs(d), dt * 2.4); d = Math.sign(d); while (r > 1e-4) { const k = Math.min(.03, r); if (!geht(T, ...lage(s.x, s.z, h + d * k))) break; h += d * k; r -= k; }
  const [x, z, w] = lage(s.x, s.z, h); if (dt > 0) { const k = Math.min(1, dt * 12); T.v = [T.v[0] + ((x - T.x) / dt - T.v[0]) * k, T.v[1] + ((z - T.z) / dt - T.v[1]) * k]; } if (Math.abs(x - T.x) + Math.abs(z - T.z) + Math.abs(w - T.w) > 1e-5) setze(T, x, z, w);
}
export function lass(zwang = true) { const T = schiebt; if (!T) return; if (T.getragen) { setzeAb(zwang); return; } schiebt = null; app.steuerung.last = null; if (T.art.rollt && Math.hypot(...T.v) > .25) { T.roll = T.v.map(v => v * .9); T.spin = 0; T.egal = new Map(); merkeNachbarn(T); rollend.add(T); } app.unruhe(); }
export const loslassen = { text: () => !schiebt?.getragen ? 'loslassen' : tischUnter(schiebt) ? 'auf den Tisch stellen' : 'abstellen', tun: () => lass(false) };
const rollend = new Set(), fluege = []; // Drehstühle rollen nach dem Loslassen noch ein Stück

// ---------------------------------------------------------------- Stuhl hochheben, wegtragen, abstellen
const TRAG = { weit: .74, nah: .46, y: .3, seite: .16 };
export const tragbar = T => !!T?.geist && !T.fliegt && !schiebt && !auskunft.sperrt(T);
export function hebe(T) {
  if (!tragbar(T)) return false; if (T.stapel) { T = obersterVom(T); if (!T) return false; vomStapel(T); T.vorher = null; } else if (T.oben.length) return false; else loese(T);
  const s = app.steuerung; rollend.delete(T); T.roll = null; T.fliegt = true; schiebt = T; T.getragen = { dreh: kippe(T.w - s.gier), soll: kippe(T.w - s.gier), weit: Math.hypot(T.x - s.x, T.z - s.z), seite: 0, x: T.x, z: T.z, da: 0 };
  s.last = { passt: () => true, folge: trage, lass, tempo: 1.7 }; Ton.plopp(.5); app.unruhe(900); return true;
}
export function dreheGetragenen(w) { if (!schiebt?.getragen) return false; schiebt.getragen.soll += w; app.unruhe(600); return true; }
// Höchste Oberkante aller Möbel, über denen der Stuhl gerade schwebt. Was auf einem Tisch steht, zählt mit
function unterkante(T, x, z, w) {
  const R = rechteck(x, z, T.b, T.t, w); let y = 0;
  for (const q of moebel) if (q !== T && !q.fliegt && nahe(T, q, x, z)) for (const k of q.flaechen) if (k.y1 > y && treffen(R, umriss(k), -.02)) { y = k.y1; if (k.flaeche && k.y1 > .6 && auskunft.belegt(q, 0, 0, q.b, q.t)) y += .3; }
  return y;
}
function anWand(T, x, z, w) { const R = rechteck(x, z, T.b, T.t, w); return fest.some(f => f.y1 > T.y + .05 && treffen(R, f)) || !imHaus(T, x, z, w); }
function trage(dt) {
  const s = app.steuerung, T = schiebt, q = T.getragen, e = v => 1 - Math.exp(-dt * v), vx = -Math.sin(s.gier), vz = -Math.cos(s.gier), ort = d => [s.x + vx * d - vz * q.seite, s.z + vz * d + vx * q.seite];
  q.dreh += (q.soll - q.dreh) * e(9); q.seite += (TRAG.seite - q.seite) * e(6); const w = s.gier + q.dreh; let d = TRAG.weit; for (; d > TRAG.nah; d -= .05) if (!anWand(T, ...ort(d), w)) break; // vor einer Wand zieht man ihn an sich
  q.weit += (d - q.weit) * e(d < q.weit ? 16 : 6); const [x, z] = ort(q.weit), unten = unterkante(T, x, z, w), y = T.y + ((unten ? Math.max(TRAG.y, unten + .05) : TRAG.y) - T.y) * e(unten > T.y ? 13 : 5);
  if (Math.abs(x - T.x) + Math.abs(z - T.z) + Math.abs(w - T.w) + Math.abs(y - T.y) > 1e-4) setze(T, x, z, w, y);
}
const tischUnter = T => T.art.hochstellbar ? platzFuer(T, .62) : null;
const sink = (T, nach, dauer, hoch) => { const von = { x: T.x, y: T.y, z: T.z, w: T.w }; fluege.push({ S: T, von, nach, p: [von, { x: von.x, y: Math.max(von.y, hoch), z: von.z }, { x: nach.x, y: Math.max(nach.y + .12, hoch), z: nach.z }, nach], t: 0, dauer, danach: () => Ton.aufprall(.3, 420) }); };
function setzeAb(zwang) {
  const T = schiebt, q = T.getragen, s = app.steuerung, los = () => { schiebt = null; s.last = null; T.getragen = null; T.fliegt = true; app.unruhe(900); }, wo = tischUnter(T);
  if (wo) { const { T: P, i, u } = wo; S_unten(T, u); T.auf = { T: P, i, u, v: OBEN.v, dw: 0 }; P.oben.push(T); los(); const [x, z] = drehe(u, OBEN.v, P.w); sink(T, { x: P.x + x, y: OBEN.y, z: P.z + z, w: P.w }, .6, 1); return true; }
  const y = T.y; T.y = 0; hoehe(T); T.egal = new Map(); const vx = -Math.sin(s.gier), vz = -Math.cos(s.gier); let ort = null; // erst da, wo er schwebt, dann daneben
  for (const d of [0, .1, -.1, .2, -.2, .32, .45]) { for (const c of [0, -.15, .15, -.3, .3]) { const x = T.x + vx * d - vz * c, z = T.z + vz * d + vx * c; if (frei(T, x, z, T.w)) { ort = [x, z, T.w]; break; } } if (ort) break; }
  if (!ort && zwang) { ort = [q.x, q.z, T.w]; if (!frei(T, ...ort)) ort = heimat(T); } T.y = y; hoehe(T);
  if (!ort) { app.melde?.('Hier ist kein Platz für den Stuhl. Geh ein Stück weiter.', 2600); return false; }
  los(); sink(T, { x: ort[0], y: 0, z: ort[1], w: ort[2] }, .32, 0); return true;
}
const S_unten = (S, u) => { S.unten = { u, v: -.5, dw: 0 }; }; // da kommt er hin, wenn man ihn wieder herunterstellt

// ---------------------------------------------------------------- Stühle mit Rollen anschubsen
// Rollreibung bremst fast gleichmäßig, dazu kommt ein kleiner Anteil, der mit dem Tempo wächst
const ROLL = { stoss: 1.75, a: .42, k: .42, dreh: 1.1 };
export const schubsbar = T => !!T?.art.rollt && !T.fliegt && !T.auf && schiebt !== T;
export function schubse(T) {
  if (!schubsbar(T)) return false; const s = app.steuerung, vx = -Math.sin(s.gier), vz = -Math.cos(s.gier), quer = (T.x - s.x) * vz - (T.z - s.z) * vx; // trifft man ihn seitlich, dreht er sich
  T.roll = [vx * ROLL.stoss, vz * ROLL.stoss]; T.spin = Math.min(3.2, Math.max(-3.2, quer * 9 + (Math.random() - .5) * 1.4)); merkeNachbarn(T); rollend.add(T); Ton.rutscht(); app.unruhe(900); return true;
}
// Woran stößt T an dieser Stelle? Das Hindernis, true für eine Wand, null für freie Bahn
function anstoss(T, x, z, w) { for (const [h, d] of stoesse(T, x, z, w)) if (d > (T.egal.has(h) ? T.egal.get(h) + .004 : 0)) return h.rt || true; return imHaus(T, x, z, w) ? null : true; }
function rolle(T, dt) {
  const v = T.roll; T.spin ||= 0; const n = Math.max(1, Math.ceil(Math.hypot(...v) * dt / .03)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const t = Math.hypot(...v); if (t < .03) return false; const x = T.x + v[0] * h, z = T.z + v[1] * h, w = T.w + T.spin * h, an = anstoss(T, x, z, w);
    if (!an) setze(T, x, z, w); else if (!anstoss(T, x, z, T.w)) { T.spin *= -.3; setze(T, x, z, T.w); } else {
      if (an.geist && !an.auf && !an.fliegt && an !== schiebt) { const k = an.art.rollt ? .75 : .3; if (an.art.rollt) { an.roll = [(an.roll?.[0] || 0) + v[0] * k, (an.roll?.[1] || 0) + v[1] * k]; an.spin = -T.spin * .5; an.egal = new Map(); merkeNachbarn(an); rollend.add(an); } else geht(T, x, z, T.w); v[0] *= 1 - k; v[1] *= 1 - k; } // der Nachbar bekommt etwas ab
      else { const a = !anstoss(T, x, T.z, T.w), b = !anstoss(T, T.x, z, T.w); if (a) v[1] *= -.35; if (b) v[0] *= -.35; if (!a && !b) { v[0] *= -.3; v[1] *= -.3; } T.spin *= .5; }
      if (t > .35) Ton.aufprall(Math.min(.35, t * .2), 300);
    }
    const u = Math.hypot(...v), q = Math.max(0, u - (ROLL.a + ROLL.k * u) * h) / (u || 1); v[0] *= q; v[1] *= q; T.spin *= Math.exp(-h * ROLL.dreh);
  }
  return true;
}

// ---------------------------------------------------------------- Stühle auf die Tische
const OBEN = { v: -.215, y: .315 }, PLAETZE = [-.3, .3], kippe = a => Math.atan2(Math.sin(a), Math.cos(a)), sollOben = {};
const stuehle = raum => moebel.filter(T => T.art.hochstellbar && T.raum === raum);
function platzFuer(S, weit, raum = S.raum) { // Erst den zugehörigen Platz bestimmen, damit kein Stuhl zum Nachbartisch wandert.
  let best = null, nah = weit; for (const T of moebel) if (T.plan.art === 'tisch' && T.raum === raum) PLAETZE.forEach((u, i) => {
    const [a, c] = drehe(u, -.48, T.w), d = Math.hypot(T.x + a - S.x, T.z + c - S.z); if (d >= nah) return; nah = d; best = { T, i, u };
  });
  if (!best) return null;
  const { T, i } = best;
  return T.messstrecke || T.oben.some(q => q.auf.i === i) || auskunft.belegt(T, 0, 0, T.b, T.t) ? null : best;
}
function fliege(S, nach, warte, danach, weit = false) { // im Bogen: erst vom Tisch weg, dann hoch, dann aufsetzen (oder umgekehrt)
  S.fliegt = true; const von = { x: S.x, y: S.y, z: S.z, w: S.w }, unten = nach.y > von.y ? von : nach, oben = nach.y > von.y ? nach : von, [a, c] = drehe(0, -.26, unten.w), [e, f] = drehe(0, -.3, oben.w), p = [unten, { x: unten.x + a, y: .34, z: unten.z + c }, { x: oben.x + e, y: oben.y + .22, z: oben.z + f }, oben];
  fluege.push({ S, von, nach, p: weit ? [von, { x: von.x, y: von.y + 1.9, z: von.z }, { x: nach.x, y: nach.y + 1.9, z: nach.z }, nach] : nach === oben ? p : p.reverse(), t: -warte / (weit ? 1.15 : .75), dauer: weit ? 1.15 : .75, danach }); app.unruhe(); // weit: über die Köpfe hinweg, zum Stapel und zurück
}
export function hochstellen(S, warte = 0, wo = platzFuer(S, 1.7)) {
  if (!wo || S.auf || S.stapel || S.fliegt || schiebt === S) return false; const { T, i, u } = wo, o = S.vorher || S, weit = !!S.vorher, [a, c] = drehe(o.x - T.x, o.z - T.z, -T.w), dw = kippe(o.w - T.w); S.vorher = null; const da = c < -.4 && c > -.85 && Math.abs(a - u) < .3 && Math.abs(dw) < .5; S.unten = da ? { u: a, v: c, dw } : { u, v: -.5, dw: 0 };
  S.auf = { T, i, u, v: OBEN.v, dw: (da ? dw : 0) * .5 }; T.oben.push(S); const [x, z] = drehe(u, OBEN.v, T.w); fliege(S, { x: T.x + x, y: OBEN.y, z: T.z + z, w: T.w + S.auf.dw }, warte, null, weit); return true;
}
export function herunterstellen(S, warte = 0) {
  if (!S.auf || S.fliegt) return false; const { T, u } = S.auf, k = S.unten; S.egal = new Map(); const y = S.y; S.y = 0; hoehe(S); let ort = null; // unten freie Stelle suchen, zuerst da, wo er stand
  for (const [a, c, d] of [[k.u, k.v, k.dw], ...[.5, .58, .66, .76].flatMap(v => [0, .12, -.12].map(q => [u + q, -v, 0]))]) { const [x, z] = drehe(a, c, T.w), l = [T.x + x, T.z + z, T.w + d]; if (frei(S, ...l)) { ort = l; break; } }
  S.y = y; hoehe(S); if (!ort) return false; T.oben.splice(T.oben.indexOf(S), 1); S.auf = null; fliege(S, { x: ort[0], y: 0, z: ort[1], w: ort[2] }, warte); return true;
}
// ---------------------------------------------------------------- Stühle vorn stapeln, Sitz auf Sitz
const STAPEL = { A314: [[5.68, 9.36], [6.15, 9.36], [6.62, 9.36]].map(p => [...p, Math.PI]), A316: [[5.62, 15.14], [6.09, 15.14], [6.56, 15.14]].map(p => [...p, 0]) }, SITZ = .05, VERSATZ = .012; // je Stuhl höher und weiter vorn: So liegen die Gestelle aufeinander
export const gestapelt = raum => STAPEL[raum] && stuehle(raum).length ? stuehle(raum).some(S => S.stapel) : null;
const loese = S => { const T = S.auf?.T; if (T) T.oben.splice(T.oben.indexOf(S), 1); S.auf = null; };
function vomStapel(S) { loese(S); const o = S.vorher = S.stapel.vorher; S.stapel = null; return o; } // S.vorher: da stand er zuletzt
function verteile(S, warte) {
  const o = vomStapel(S), y = S.y; S.vorher = null; S.egal = new Map(); S.y = 0; hoehe(S); let ort = [o.x, o.z, o.w]; for (const [a, c] of [[0, 0], [0, -.12], [.14, 0], [-.14, 0], [0, .15], [0, -.3], [.3, -.2], [-.3, -.2]]) { const [x, z] = drehe(a, c, o.w); if (frei(S, o.x + x, o.z + z, o.w)) { ort = [o.x + x, o.z + z, o.w]; break; } }
  S.y = y; hoehe(S); fliege(S, { x: ort[0], y: 0, z: ort[1], w: ort[2] }, warte, null, true);
}
const obersterVom = S => moebel.filter(q => q.stapel && !q.fliegt && q.stapel.i === S.stapel.i && q.stapel.raum === S.stapel.raum).sort((a, b) => b.stapel.k - a.stapel.k)[0];
export function vomStapelNehmen(S) { const o = obersterVom(S); if (o) verteile(o, 0); }
export function stapleAlle(raum) {
  if (gestapelt(raum) === null) return; const l = stuehle(raum).filter(S => !S.fliegt); lass(); delete sollOben[raum];
  if (l.some(S => S.stapel)) { l.filter(S => S.stapel).sort((a, b) => b.stapel.k - a.stapel.k || a.stapel.i - b.stapel.i).forEach((S, n) => verteile(S, n * .06)); return; }
  const P = STAPEL[raum], unten = [], vorher = new Map(); for (const S of l) { const T = S.auf?.T, k = S.unten; if (T) { const [a, c] = drehe(k.u, k.v, T.w); vorher.set(S, { x: T.x + a, z: T.z + c, w: T.w + k.dw }); } else vorher.set(S, { x: S.x, z: S.z, w: S.w }); loese(S); S.roll = null; }
  l.sort((a, b) => Math.hypot(a.x - P[0][0], a.z - P[0][1]) - Math.hypot(b.x - P[0][0], b.z - P[0][1])).forEach((S, n) => { const i = n % P.length, k = Math.floor(n / P.length), [x, z, w] = P[i], [a, c] = drehe(0, k * VERSATZ, w); S.stapel = { raum, i, k, vorher: vorher.get(S) }; if (k) { S.auf = { T: unten[i], i: 'stapel', u: 0, v: k * VERSATZ, dw: 0 }; unten[i].oben.push(S); } else unten[i] = S; fliege(S, { x: x + a, y: k * SITZ, z: z + c, w }, n * .06, null, true); });
}
// Ohne Flug, für den Beginn des freien Rundgangs
function stapleSofort(raum) {
  const P = STAPEL[raum], unten = []; stuehle(raum).sort((a, b) => Math.hypot(a.x - P[0][0], a.z - P[0][1]) - Math.hypot(b.x - P[0][0], b.z - P[0][1])).forEach((S, n) => { const i = n % P.length, k = Math.floor(n / P.length), [x, z, w] = P[i], [a, c] = drehe(0, k * VERSATZ, w), h = heimat(S); S.stapel = { raum, i, k, vorher: { x: h[0], z: h[1], w: h[2] } }; if (k) { S.auf = { T: unten[i], i: 'stapel', u: 0, v: k * VERSATZ, dw: 0 }; unten[i].oben.push(S); } else unten[i] = S; setze(S, x + a, z + c, w, k * SITZ); });
}
export const alleHoch = raum => { const l = stuehle(raum), n = l.filter(S => S.auf && !S.stapel).length; return !l.length ? null : n === 0 ? true : n === l.length ? false : !sollOben[raum]; }; // was der nächste Druck tut: true = hochstellen
export function stelleAlle(raum) {
  const hoch = alleHoch(raum); if (hoch === null) return; sollOben[raum] = hoch; const st = app.steuerung, vom = stuehle(raum).filter(S => S.stapel && !S.fliegt).sort((a, b) => b.stapel.k - a.stapel.k || a.stapel.i - b.stapel.i); if (vom.length) { vom.forEach((S, i) => { const o = S.stapel.vorher; vomStapel(S); const wo = platzFuer({ ...o, raum }, 12); if (wo) hochstellen(S, i * .06, wo); else { S.stapel = { vorher: o }; verteile(S, i * .06); } }); return; } const l = stuehle(raum).filter(S => !S.fliegt && !!S.auf !== hoch).sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z)); let n = 0;
  if (hoch) for (const weit of [.45, 12]) { for (const S of l) if (!S.auf && schiebt !== S) { const wo = platzFuer(S, weit); if (wo) hochstellen(S, n++ * .045, wo); } } else for (const S of l) if (herunterstellen(S, n * .045)) n++;
}
// Alles wieder an seinen Platz
const verstellt = T => { if (T.hub) return false; if (T.art.hochstellbar && stapelraeume.has(T.plan.raum)) return !T.stapel; const [x, z, w] = heimat(T); return T.auf || Math.hypot(T.x - x, T.z - z) > .25 || Math.abs(kippe(T.w - w)) > .4; };
export const unordnung = () => moebel.some(verstellt);
export function ordne(raum = null) { // raum: nur, was in diesen Saal gehört oder gerade dort steht
  lass(); const l = moebel.filter(T => !raum || T.plan.raum === raum || T.raum === raum); rollend.clear(); for (const f of fluege) f.S.fliegt = false; fluege.length = 0; for (const T of l) { T.oben.length = 0; T.auf = T.roll = T.stapel = T.vorher = null; }
  for (const T of l) if (!T.hub) setze(T, ...heimat(T), 0); for (const r in sollOben) if (!raum || r === raum) delete sollOben[r]; for (const r of stapelraeume) if (!raum || r === raum) stapleSofort(r);
}
export function moebelSchritt(dt) {
  let bewegt = false;
  for (const T of rollend) { if (!T.roll || schiebt === T || T.fliegt || !rolle(T, dt)) { rollend.delete(T); T.roll = null; T.spin = 0; continue; } bewegt = true; }
  for (let i = fluege.length - 1; i >= 0; i--) {
    const f = fluege[i], { S, p } = f; bewegt = true; f.t += dt / f.dauer; if (f.t <= 0) continue; const t = Math.min(1, f.t), e = t * t * (3 - 2 * t), q = 1 - e, B = [q * q * q, 3 * q * q * e, 3 * q * e * e, e * e * e], c = k => p.reduce((s, o, j) => s + o[k] * B[j], 0);
    setze(S, c('x'), c('z'), f.von.w + kippe(f.nach.w - f.von.w) * e, Math.max(0, c('y'))); if (t < 1) continue; fluege.splice(i, 1); S.fliegt = false; setze(S, f.nach.x, f.nach.z, f.nach.w, f.nach.y); f.danach?.();
    if (S.auf) { const T = S.auf.T; setze(T, T.x, T.z, T.w); } // falls der Tisch inzwischen verschoben wurde
  }
  return bewegt;
}

// ---------------------------------------------------------------- Aufbau
export function baueMoebelstuecke(a) {
  sperren.push((x, z) => moebel.some(T => T.stapel && !T.stapel.k && !T.fliegt && T !== schiebt && T.oben.length && Math.hypot(T.x - x, T.z - z) < .4)); // um einen Stapel geht man herum
  app = a; const unsichtbar = new THREE.MeshBasicMaterial({ visible: false }), schwaerme = {}, art = m => m.art + '|' + ['b', 't', 'farbe', 'stern'].map(k => m[k] ?? '').join('|'), zahl = {};
  for (const m of MOEBEL) if (BEWEGLICH.has(m.art)) zahl[art(m)] = (zahl[art(m)] || 0) + 1;
  for (const m of MOEBEL) if (ARTEN[m.art]) {
    const A = ARTEN[m.art](m), T = neuesMoebel(m, A); gruppe(app.welt, m.raum).add(T.g);
    if (A.schwarm) (T.schwarm = schwaerme[art(m)] ||= new Schwarm(T, zahl[art(m)])).lege(T); else { const s = new Sammler(m.raum); baueArt(s, m, m.raum, app.welt); s.fertig(T.g); T.g.add(schatten(T)); }
    const tut = A.rollt ? 'rollen' : 'schieben';
    T.aktion = { raeume: [m.raum], reichweite: A.geist ? 1.9 : 2.2, rollt: T, stuhl: A.hochstellbar ? T : null, statt: () => auskunft.statt?.(T), text: () => T.stapel?.k ? 'obersten Stuhl vom Stapel nehmen' : T.stapel && T.oben.length ? 'Stapel schieben' : T.auf ? 'Stuhl herunterstellen' : auskunft.statt?.(T)?.text || auskunft.sperrt(T) || `${A.name} ${tut}`, tun: () => { const s = auskunft.statt?.(T); T.stapel?.k ? vomStapelNehmen(T) : s ? s.tun() : T.auf ? herunterstellen(T) : greife(T); }, u: m.belegt === 'vakuum' ? ['vakuum'] : [] };
    for (const [b, hh, t, x, y, z] of A.griffe) { const k = new THREE.Mesh(new THREE.BoxGeometry(b, hh, t), unsichtbar); k.position.set(x, y, z); k.userData.aktion = T.aktion; T.g.add(k); }
  }
}
