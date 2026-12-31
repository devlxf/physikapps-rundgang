// Dauermagnete und Erdmagnetfeld aus Schrank A313-4: freies Spiel mit Magneten, Eisenspäne im Zylinder, Inklinatorium und
// die Torsionsdrehwaage 516 01 mit Drahtwinkel. Kräfte, Felder und Winkel stehen in schrankauftraege2.js.
import * as THREE from 'three';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { mat, neueMaterialien, zufall } from './material.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, strich, bild, ring, seiten, reihe, tief, quer } from './nachbau.js';
import { zahl as n, klemm, leuchten } from './versuchsaufbau.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { quelle } from './echtgeraete.js';
import { ERDFELDVERSUCHE } from './erdfeldversuche.js';
import { magnetmodell } from './magnetmodell.js';
import { graphitschwebe } from './graphitversuch.js';
import { MAGNET, POLKRAFT, ORTE, DREHWAAGE as DW, spulenfeldB, drehwinkel, schwingdauer } from './schrankauftraege2.js';

const { PI, sin, cos, sqrt, abs, min, max, exp, hypot, atan2, sign, round, tan } = Math, GR = PI / 180;
neueMaterialien({
  mvSpan: { color: '#35302c', roughness: .6, metalness: .35 }, mvNeodym: { color: '#c9ced3', roughness: .18, metalness: .85 }, mvBrett: { color: '#bfe0ea', roughness: .08, transparent: true, opacity: .42 }, mvStiel: { color: '#a87b45', roughness: .7 }, mvBock: { color: '#8d6236', roughness: .75 },
  mvSkala: flaeche(900, 900, '#f4f3ec', g => { g.translate(450, 450); for (let i = 0; i < 180; i++) { const w = i * 2 * GR, l = i % 5 ? 20 : i % 15 ? 34 : 48; g.strokeStyle = '#17191c'; g.lineWidth = i % 5 ? 2.4 : 4.4; strich(g, cos(w) * 430, sin(w) * 430, cos(w) * (430 - l), sin(w) * (430 - l)); } for (let i = 0; i < 12; i++) { const w = i * 30, z = w > 180 ? w - 360 : w, a = abs(z) > 90 ? 180 - abs(z) : abs(z); schrift(g, String(a), cos(w * GR) * 346, sin(w * GR) * 346, 46, '#17191c', 700); } g.fillStyle = '#c9ced0'; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.fillStyle = '#f4f3ec'; g.beginPath(); g.arc(0, 0, 238, 0, 7); g.fill(); }, { roughness: .6 }),
  mvNord: flaeche(900, 420, '#f7f6f0', g => { g.strokeStyle = '#b3261e'; g.fillStyle = '#b3261e'; g.lineWidth = 9; strich(g, 90, 210, 780, 210); g.beginPath(); g.moveTo(840, 210); g.lineTo(770, 180); g.lineTo(770, 240); g.fill(); schrift(g, 'Süden', 120, 130, 52, '#17191c', 700); schrift(g, 'Norden', 770, 130, 52, '#b3261e', 700); }),
  mvLineal: flaeche(4000, 160, '#f6f3e4', g => { for (let i = 0; i <= 1000; i++) { const x = i * 4; g.fillStyle = '#17191c'; if (i % 5 === 0) g.fillRect(x - 1, 0, 2, i % 10 ? 34 : i % 50 ? 52 : 74); if (i % 50 === 0 && i > 0 && i < 1000) schrift(g, String(i / 10 - 50), x, 118, 54, '#17191c', 700); } }, { roughness: .6 }),
  mvPlatte: { color: '#3c4246', roughness: .5 }, mvLeicht: { color: '#b4bbc0', roughness: .4, metalness: .5 }, mvSpiegel: { color: '#eef4f8', roughness: .05, metalness: .9 }, mvDaempf: { color: '#dfe9ec', roughness: .1, transparent: true, opacity: .45 }, mvSpule: { color: '#b5622d', roughness: .4, metalness: .35 }, mvKragen: { color: '#ddd7c4', roughness: .55 },
});
// Drahtwinkel zur Torsionsdrehwaage: zwei Zuleitungen im Abstand von 2 cm, am Ende das kurze Drahtstück quer dazu
export const drahtwinkel = (s, x0 = 0, l = DW.r, y = 0, z = 0) => { s.rohr('mfKupfer', [[x0, y + .01, z], [x0 + l * .5, y + .01, z], [x0 + l - .003, y + .01, z], [x0 + l, y + .007, z], [x0 + l, y - .007, z], [x0 + l - .003, y - .01, z], [x0 + l * .5, y - .01, z], [x0, y - .01, z]], .0011, 8, false); for (const a of [.3, .7]) s.kasten('schwarz', .004, .024, .003, x0 + l * a, y, z); };
Object.assign(MODELLE, {
  mfDrahtwinkel: { baue: s => { const M = s.basis; s.basis = M.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2).setPosition(-.06, .004, 0)); drahtwinkel(s); s.zyl('schwarz', .0045, .034, 0, 0, 0, { n: 18 }); for (const a of seiten) s.zyl('messing', .0032, .006, 0, a * .02, 0, { n: 14 }); s.basis = M; }, blick: 1.1, laengs: true, schatten: [.3] },
  mfNeodym: { baue: s => { for (const x of [-.013, .013]) s.zyl('mvNeodym', .01, .012, x, .006, 0, { n: 30 }); }, blick: 1.1, schatten: [.3] },
});
// ================================================================ Freies Spiel
// Pole je Magnet: [x, Höhe, z, Stärke] im eigenen Maßstab, Kreise für das Anstoßen: [x, z, r]
const reiheK = (l, m, r) => reihe(m).map(i => [-l + 2 * l * i / (m - 1), 0, r]), TEILE = [
  { n: 'Stabmagnet', pole: [[.027, 0, 0, 1], [-.027, 0, 0, -1]], K: reiheK(.022, 5, .0105), m: .09, J: 3.2e-5, x: -.16, z: .03, w: 0 }, { n: 'Stabmagnet', pole: [[.027, 0, 0, 1], [-.027, 0, 0, -1]], K: reiheK(.022, 5, .0105), m: .09, J: 3.2e-5, x: .02, z: .02, w: .5 },
  { n: 'Hufeisenmagnet', pole: [[.031, 0, .017, 1.3], [.031, 0, -.017, -1.3]], K: [[.03, .017, .008], [.015, .017, .008], [0, .017, .008], [-.018, .013, .008], [-.026, 0, .008], [-.018, -.013, .008], [0, -.017, .008], [.015, -.017, .008], [.03, -.017, .008]], m: .13, J: 7e-5, x: .19, z: -.02, w: PI * .8 },
  { n: 'Ringmagnet', pole: [[0, .005, 0, 1.6], [0, -.005, 0, -1.6]], K: [[0, 0, .0225]], m: .05, J: 1.3e-5, x: -.06, z: .15, w: 0, rund: true }, { n: 'Ringmagnet', pole: [[0, .005, 0, 1.6], [0, -.005, 0, -1.6]], K: [[0, 0, .0225]], m: .05, J: 1.3e-5, x: .08, z: .15, w: 0, rund: true, um: true },
];
const welt = (M, [x, y, z]) => { const c = cos(M.w), s = sin(M.w); return [M.x + x * c + z * s, y, M.z - x * s + z * c]; };
const poleVon = (M, i) => TEILE[i].pole.map(p => [...welt(M, [p[0], M.um ? -p[1] : p[1], p[2]]), p[3]]);
export function magnetschritt(L, hand, ziel, dt) {
  const P = L.map(poleVon), n = L.length, g = 9.81, mu = .22;
  for (let i = 0; i < n; i++) {
    const M = L[i], T = TEILE[i]; if (i === hand) { const dx = ziel[0] - M.x, dz = ziel[1] - M.z, v = min(1.1, hypot(dx, dz) * 40), l = hypot(dx, dz) || 1; M.vx = dx / l * v; M.vz = dz / l * v; M.om = 0; M.x += M.vx * dt; M.z += M.vz * dt; continue; }
    let fx = 0, fz = 0, m = 0; for (let j = 0; j < n; j++) if (j !== i) for (const a of P[i]) for (const b of P[j]) { const dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], r2 = dx * dx + dy * dy + dz * dz, F = POLKRAFT * a[3] * b[3] / (r2 + 6e-5), r = sqrt(r2 + 1e-9), x = F * dx / r, z = F * dz / r; fx += x; fz += z; m += (a[2] - M.z) * x - (a[0] - M.x) * z; }
    M.vx += fx / T.m * dt; M.vz += fz / T.m * dt; M.om += m / T.J * dt; const v = hypot(M.vx, M.vz), b = v > mu * g * dt ? 1 - mu * g * dt / v : 0; M.vx *= b; M.vz *= b; const d = mu * T.m * g * .017 / T.J * dt; M.om = abs(M.om) > d ? M.om - sign(M.om) * d : 0; M.x += M.vx * dt; M.z += M.vz * dt; M.w += M.om * dt;
    if (abs(M.x) > .34) { M.x = sign(M.x) * .34; M.vx = 0; } if (M.z > .23 || M.z < -.16) { M.z = klemm(M.z, -.16, .23); M.vz = 0; }
  }
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const A = L[i], B = L[j]; if (hypot(A.x - B.x, A.z - B.z) > .11) continue; let best = null;
    for (const a of TEILE[i].K) { const p = welt(A, [a[0], 0, a[1]]); for (const b of TEILE[j].K) { const q = welt(B, [b[0], 0, b[1]]), dx = q[0] - p[0], dz = q[2] - p[2], l = hypot(dx, dz) || 1e-6, t = a[2] + b[2] - l; if (t > 0 && (!best || t > best.t)) best = { t, nx: dx / l, nz: dz / l, x: p[0] + dx / l * a[2], z: p[2] + dz / l * a[2] }; } }
    if (!best) continue; const { t, nx, nz, x, z } = best, wa = i === hand ? 0 : 1 / TEILE[i].m, wb = j === hand ? 0 : 1 / TEILE[j].m, ja = wa && 1 / TEILE[i].J, jb = wb && 1 / TEILE[j].J, ax = x - A.x, az = z - A.z, bx = x - B.x, bz = z - B.z;
    // Drehung mit w um die Hochachse: Punkt (rx, rz) bewegt sich mit w · (rz, −rx)
    const ka = az * nx - ax * nz, kb = bz * nx - bx * nz, vn = (B.vx + B.om * bz - A.vx - A.om * az) * nx + (B.vz - B.om * bx - A.vz + A.om * ax) * nz, K = wa + wb + ja * ka * ka + jb * kb * kb; if (vn < 0) { const p = -1.12 * vn / K; A.vx -= p * nx * wa; A.vz -= p * nz * wa; A.om -= p * ka * ja; B.vx += p * nx * wb; B.vz += p * nz * wb; B.om += p * kb * jb; }
    const q = .6 * t / K; A.x -= q * nx * wa; A.z -= q * nz * wa; A.w -= q * ka * ja; B.x += q * nx * wb; B.z += q * nz * wb; B.w += q * kb * jb;
  }
}
// Rundmagnet auf der Platte, Neodymmagnet darunter: Pole übereinander, Stärke gemeinsam in q
const UNTEN = { q: 7, m: .024, mu: .24, h: .005 };
export function plattenkraft(dx, dz, dicke, gleich) { let fx = 0, fy = 0, fz = 0; for (const a of [1, -1]) for (const b of [1, -1]) { const y = dicke + .012 + (a - b) * UNTEN.h, r2 = dx * dx + dz * dz + y * y, F = POLKRAFT * UNTEN.q * a * b * (gleich ? 1 : -1) / (r2 + 6e-5) * -1, r = sqrt(r2); fx += F * dx / r; fy += F * y / r; fz += F * dz / r; } return [fx, fy, fz]; }
const luecke = (L, i) => { let g = null; L.forEach((M, j) => { if (j === i) return; for (const a of poleVon(L[i], i)) for (const b of poleVon(M, j)) { const r = hypot(a[0] - b[0], a[2] - b[2]); if (!g || r < g.r) g = { r, gleich: a[3] * (a[1] < 0 ? -1 : 1) * b[3] * (b[1] < 0 ? -1 : 1) > 0, j }; } }); let d = 9; for (const a of TEILE[i].K) for (const b of TEILE[g.j].K) { const p = welt(L[i], [a[0], 0, a[1]]), q = welt(L[g.j], [b[0], 0, b[1]]); d = min(d, hypot(p[0] - q[0], p[2] - q[2]) - a[2] - b[2]); } return { d: max(0, d), gleich: g.gleich, j: g.j }; };
const anfang = () => TEILE.map(({ x, z, w, um }) => ({ x, z, w, um: !!um, vx: 0, vz: 0, om: 0 }));
const spiel = {
  blick: z => z.art ? [0, .06, .03, .66, .36, -.06, .42] : [0, .02, .03, .84, .5, -.05, .78], details: [z => z.art ? [0, .08, .03, .4, .26, 0, .12] : [z.L[z.i].x, .01, z.L[z.i].z, .3, .2, 0, .95]], blicke: ['Aufbau', 'Aus der Nähe'],
  wissen: 'Jeder Magnet rutscht mit Reibung über den Tisch. Erst wenn die magnetische Kraft größer ist als die Haftreibung, bewegt er sich. Deshalb springt der zweite Magnet plötzlich los. Liegt der Magnet unter der Platte, wird der obere zusätzlich angepresst.',
  start: { art: 0, L: anfang(), i: 0, hand: -1, zx: 0, zz: 0, dicke: 8, u: { x: 0, z: .03, um: false }, o: { x: 0, z: .03, vx: 0, vz: 0, um: false, w: 0 }, griff: false },
  felder: (p, z) => [
    wahl(p, 'Spiel', 'art', ['Magnete auf dem Tisch', 'Magnet unter der Platte']),
    tasten(knopf('Magnet umdrehen', () => { if (z.art) z.u.um = !z.u.um; else { const M = z.L[z.i]; if (TEILE[z.i].rund) M.um = !M.um; else M.w += PI; } p.app.unruhe(1500); }, true), knopf('Neu verteilen', () => { z.L = anfang(); z.o = { x: 0, z: .03, vx: 0, vz: 0, um: z.u.um, w: 0 }; z.u.x = 0; z.u.z = .03; })),
    { ...regler(p, 'Magnet drehen', 'dreh', -180, 180, 5, '°'), lies: () => { const w = z.L[z.i].w / GR; return round(((w + 180) % 360 + 360) % 360 - 180); }, stelle: v => { z.L[z.i].w = v * GR; p.app.unruhe(900); }, wenn: () => !z.art && !TEILE[z.i].rund },
    { ...regler(p, 'Dicke der Platte', 'dicke', 4, 40, 1, 'mm'), wenn: () => !!z.art },
    werte(['Zuletzt bewegt', () => z.art ? 'Neodymmagnet unter der Platte' : TEILE[z.i].n], ['Abstand zum nächsten', () => z.art ? n(z.dicke) + ' mm Acrylglas' : n(luecke(z.L, z.i).d * 100, 1) + ' cm'], ['Die nächsten Pole sind', () => z.art ? 'verschieden' : luecke(z.L, z.i).gleich ? 'gleich' : 'verschieden'])
  ],
  zeile: z => { const l = z.art ? null : luecke(z.L, z.i); return z.art ? ['Platte', 'verschieden', n(z.dicke / 10, 1)] : ['Tisch', l.gleich ? 'gleich' : 'verschieden', n(l.d * 100, 1)]; },
  takt(z, dt, p) {
    const N = min(24, max(1, Math.ceil(dt * 480))), h = min(dt, .05) / N;
    if (!z.art) { let ruhe = true; for (let k = 0; k < N; k++) magnetschritt(z.L, z.hand, [z.zx, z.zz], h); for (const M of z.L) if (abs(M.vx) + abs(M.vz) + abs(M.om) > .002) ruhe = false; if (!ruhe) p.app.unruhe(300); return; }
    const o = z.o, u = z.u; for (let k = 0; k < N; k++) {
      const gleich = o.um !== u.um, [fx, fy, fz] = plattenkraft(o.x - u.x, o.z - u.z, z.dicke / 1000, gleich); if (gleich && fy > .12 && hypot(o.x - u.x, o.z - u.z) < .02) { o.um = u.um; p.melde('Gleiche Pole: Der obere Magnet dreht sich blitzschnell um.'); }
      const druck = max(0, UNTEN.m * 9.81 - fy); o.vx += fx / UNTEN.m * h; o.vz += fz / UNTEN.m * h; const v = hypot(o.vx, o.vz), r = UNTEN.mu * druck / UNTEN.m * h, b = v > r ? 1 - r / v : 0; o.vx *= b * (1 - 2 * h); o.vz *= b * (1 - 2 * h); o.x += o.vx * h; o.z += o.vz * h; if (abs(o.x) > .165) { o.x = sign(o.x) * .165; o.vx = 0; } if (o.z > .115 || o.z < -.075) { o.z = klemm(o.z, -.075, .115); o.vz = 0; }
    }
    if (abs(o.vx) + abs(o.vz) > .002) p.app.unruhe(300);
  },
  bau(A, p) {
    const T0 = A.gruppe(() => {}), T1 = A.gruppe(() => {}), stab = s => { s.kasten('mfRotmagnet', .032, .013, .02, .016, .0068, 0).kasten('mfGruen', .032, .013, .02, -.016, .0068, 0); bild(s, 'mvN', .012, .012, .022, .0135, 0, -PI / 2); bild(s, 'mvS', .012, .012, -.022, .0135, 0, -PI / 2); };
    const huf = s => { const f = (v, m) => { const q = new THREE.Shape(); q.moveTo(.036, v * .0095); q.lineTo(-.004, v * .0095); q.quadraticCurveTo(-.0135, v * .0095, -.0135, 0); q.lineTo(-.0335, 0); q.quadraticCurveTo(-.0335, v * .025, -.006, v * .025); q.lineTo(.036, v * .025); q.closePath(); s.dazu(m, new THREE.ExtrudeGeometry(q, { depth: .011, bevelEnabled: false }).rotateX(-PI / 2), 0, .0006, 0); }; f(-1, 'mfRotmagnet'); f(1, 'mfGruen'); for (const v of seiten) s.kasten('mfAlu', .006, .0114, .0159, .033, .0061, v * .01725); };
    const rund = s => { const f = new THREE.Shape(), l = new THREE.Path(); f.absarc(0, 0, .0225, 0, 2 * PI); l.absarc(0, 0, .009, 0, 2 * PI, true); f.holes.push(l); for (const [y, m] of [[-.005, 'mfGruen'], [0, 'mfRotmagnet']]) s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: .005, bevelEnabled: false, curveSegments: 40 }).rotateX(-PI / 2), 0, y, 0); };
    const K = TEILE.map((t, i) => { const q = A.gruppe(i < 2 ? stab : i === 2 ? huf : rund, 0, 0, 0, T0); A.schiebe([i < 3 ? .066 : .046, .03, i < 3 ? .03 : .046], [0, .012, 0], t.n + ' schieben', () => { p.z.hand = p.z.i = i; p.z.zx = p.z.L[i].x; p.z.zz = p.z.L[i].z; return [p.z.zx, p.z.zz]; }, (dx, dz, [x, z]) => { p.z.zx = klemm(x + dx, -.33, .33); p.z.zz = klemm(z + dz, -.15, .22); }, () => !p.z.art, q, () => { p.z.hand = -1; }); return q; });
    const wahlring = A.gruppe(s => s.dazu('gelb', new THREE.TorusGeometry(.04, .0008, 6, 60).rotateX(PI / 2), 0, .0008, 0), 0, 0, 0, T0);
    // Platte auf zwei Böcken, darunter der Magnet am Holzstiel
    A.gruppe(s => { for (const v of seiten) s.kasten('mvBock', .035, .085, .2, v * .185, .0425, .02); }, 0, 0, 0, T1); const brett = A.gruppe(s => s.kasten('mvBrett', .41, 1, .23, 0, .5, .02), 0, .085, 0, T1), oben = A.gruppe(s => { s.zyl('mvNeodym', .01, .005, 0, .0025, 0, { n: 36 }).zyl('mfRotmagnet', .0101, .005, 0, -.0025, 0, { n: 36 }); }, 0, 0, 0, T1);
    const unten = A.gruppe(s => { s.zyl('mvNeodym', .01, .01, 0, 0, 0, { n: 36 }).kasten('mvStiel', .016, .008, .2, 0, -.009, .09); }, 0, .079, 0, T1); A.schiebe([.05, .04, .26], [0, -.005, .09], 'Magnet unter der Platte führen', () => [p.z.u.x, p.z.u.z], (dx, dz, [x, z]) => { p.z.u.x = klemm(x + dx, -.15, .15); p.z.u.z = klemm(z + dz, -.07, .11); }, () => !!p.z.art, unten); A.schiebe([.06, .05, .06], [0, .01, 0], 'Magnet mitführen', () => [p.z.u.x, p.z.u.z], (dx, dz, [x, z]) => { p.z.u.x = klemm(x + dx, -.15, .15); p.z.u.z = klemm(z + dz, -.07, .11); }, () => !!p.z.art, oben);
    let dreh = 0; A.zeige = (z, dt) => {
      T0.visible = !z.art; T1.visible = !!z.art; K.forEach((q, i) => { const M = z.L[i]; q.position.set(M.x, TEILE[i].rund ? .0053 : 0, M.z); q.rotation.set(TEILE[i].rund && M.um ? PI : 0, M.w, 0, 'YXZ'); }); const M = z.L[z.i]; wahlring.position.set(M.x, 0, M.z);
      const d = z.dicke / 1000; brett.scale.y = d; dreh += ((z.o.um ? PI : 0) - dreh) * min(1, (dt || 1) * 14); oben.position.set(z.o.x, .085 + d + .0052 + .012 * abs(sin(dreh)), z.o.z); oben.rotation.z = dreh; unten.position.set(z.u.x, .079, z.u.z);
    };
  }
};
neueMaterialien({ mvN: flaeche(64, 64, '#e2392c', g => schrift(g, 'N', 32, 34, 50, '#fff', 800)), mvS: flaeche(64, 64, '#2f9e44', g => schrift(g, 'S', 32, 34, 50, '#fff', 800)) });
// ================================================================ Eisenspäne im Zylinder
const NS = 2600, KETTEN = 260, SL = .0036, ZL = .072, ZR = .05, SR = .058, SH = .19;
const feld = (P, x, y, z) => { let a = 0, b = 0, c = 0; for (const [px, py, pz, q] of P) { const u = x - px, v = y - py, w = z - pz, r2 = u * u + v * v + w * w + 1e-6, k = q / (r2 * sqrt(r2)); a += k * u; b += k * v; c += k * w; } return [a, b, c]; };
const ZUF = (() => { const r = zufall(9), g = () => sqrt(-2 * Math.log(max(1e-9, r()))) * cos(2 * PI * r()); return Array.from({ length: NS }, () => [r(), r(), r(), g(), g(), r()]); })();
// Ziele der Späne: [x, y, z, Richtung x, y, z]. art 0: liegender Zylinder um die x-Achse, art 1: stehender Zylinder um y
export function spaene(z) {
  const Z = [], H = [], je = NS / KETTEN | 0, P = z.art ? z.M.flatMap(([w, y, q]) => [[(SR + .003) * sin(w), y, (SR + .003) * cos(w), q], [(SR + .02) * sin(w), y, (SR + .02) * cos(w), -q]]) : [[z.weg + .027, 0, 0, 1], [z.weg - .027, 0, 0, -1]];
  const drin = (x, y, w) => z.art ? hypot(x, w) < SR - .001 && y > .004 && y < SH - .004 : abs(x) < ZL && hypot(y, w) < ZR - .001 && hypot(y, w) > .0135;
  for (let k = 0; k < KETTEN; k++) {
    const R = ZUF[k * je], pol = z.art ? k % 2 : k % 2, streu = .0065 + .008 * R[2]; let x, y, w, vz;
    if (z.art) { const [a, b, q] = z.M[pol], u = a + R[3] * streu / SR; x = (SR - .0015) * sin(u); y = b + R[4] * streu; w = (SR - .0015) * cos(u); vz = q; } else { x = P[pol][0] + R[3] * streu * 1.15; const u = 2 * PI * R[5]; y = .0145 * cos(u); w = .0145 * sin(u); vz = P[pol][3]; }
    const lang = 3 + 7 * R[1] * exp(-R[3] * R[3] * .5) + 1.5, da = z.art ? abs(vz) > 0 : true; let gut = da && drin(x, y, w);
    for (let j = 0; j < je; j++) { if (!gut || j > lang) { H.push(k * je + j); continue; } const [a, b, c] = feld(P, x, y, w), l = hypot(a, b, c); if (l < 700) { gut = false; H.push(k * je + j); continue; } const s = vz * SL / l; const X = x + a * s, Y = y + b * s, W = w + c * s; Z[k * je + j] = [(x + X) / 2, (y + Y) / 2, (w + W) / 2, a / l, b / l, c / l]; x = X; y = Y; w = W; gut = drin(x, y, w); }
  }
  // Rest liegt unten als Häufchen
  const voll = H.length / NS; for (const i of H) { const [a, b, c, d, e, f] = ZUF[i]; if (z.art) { const r = SR * .96 * sqrt(a), u = 2 * PI * b; Z[i] = [r * sin(u), .004 + .013 * c * voll, r * cos(u), cos(6 * f), .25 * d * .3, sin(6 * f)]; } else { const u = (b - .5) * 1.5, r = ZR * (.985 - .16 * c * voll * cos(u)); Z[i] = [(a * 2 - 1) * ZL * .97, -r * cos(u), r * sin(u), cos(6 * f), .1 * e, sin(6 * f)]; } }
  return Z;
}
const zylinder = {
  blick: [0, .1, .02, .84, .46, -.16, .34], details: [z => z.art ? [.13, .11, .04, .3, .26, 0, .12] : [-.12, .075, .04, .26, .2, -.2, .2]], blicke: ['Aufbau', 'Späne von nahem'],
  wissen: 'Die Späne sind im Modell Teilchen, die sich vom Pol aus Stück für Stück entlang der berechneten Feldlinien aneinanderlegen. Im echten Zylinder schwimmen sie nicht in Öl. Man muss ihn schütteln, damit die Späne über ihre Reibung hinwegkommen.',
  start: { art: 0, weg: .16, roll: 0, M: [[.35, .12, 1], [-.35, .12, -1]], hoch: 12, ab: 40, gleich: false, schuettel: 0, neu: 1 },
  felder: (p, z) => {
    const auf = () => { const w = z.ab / 2 * GR; z.M = [[w, z.hoch / 100, 1], [-w, z.hoch / 100, z.gleich ? 1 : -1]]; z.neu++; p.app.unruhe(900); };
    return [
      wahl(p, 'Zylinder', 'art', ['liegend', 'stehend'], () => { z.neu++; }), { ...regler(p, 'Stabmagnet herausziehen', 'weg', 0, .16, .005, 'm', 3, () => { z.neu++; }), wenn: () => !z.art }, { ...regler(p, 'Zylinder um seine Achse drehen', 'roll', -180, 180, 5, '°'), wenn: () => !z.art },
      { ...regler(p, 'Höhe der Neodymmagnete', 'hoch', 2, 17, .5, 'cm', 1, auf), wenn: () => !!z.art }, { ...regler(p, 'Winkel zwischen den Magneten', 'ab', 24, 180, 2, '°', 0, auf), wenn: () => !!z.art },
      { ...tasten(knopf('Schütteln', () => { z.schuettel = 1; p.app.unruhe(2500); }, true), knopf(() => !z.art ? z.weg < .1 ? 'Magnet herausziehen' : 'Magnet hineinschieben' : z.gleich ? 'Rechten Magneten zurückdrehen' : 'Rechten Magneten umdrehen', () => { if (z.art) { z.gleich = !z.gleich; auf(); } else { z.weg = z.weg < .1 ? .16 : 0; z.neu++; } })) },
      werte(['Magnetfeld', () => z.art ? z.gleich ? 'zwei Nordpole nebeneinander' : 'Nordpol neben Südpol' : z.weg < .1 ? 'Stabmagnet im Rohr' : 'kein Magnet im Zylinder'])
    ];
  },
  zeile: z => z.art ? ['stehend', n(z.ab) + '° auseinander', z.gleich ? 'Büschel weichen aus' : 'Bögen von Pol zu Pol'] : ['liegend', z.weg < .1 ? 'im Rohr' : 'draußen', z.weg < .1 ? 'Stacheln an beiden Polen' : 'Späne liegen unten'],
  takt(z, dt) { if (z.schuettel > 0) z.schuettel = max(0, z.schuettel - dt * .9); },
  bau(A, p) {
    const lx = -.12, ly = .07, lz = .03, sx = .13, sz = -.02, geo = new THREE.BoxGeometry(SL * 1.12, .0007, .0007), netze = [0, 1].map(i => { const m = new THREE.InstancedMesh(geo, mat('mvSpan', A.W.raum), NS); m.raycast = () => {}; m.frustumCulled = false; m.position.set(i ? sx : lx, i ? .008 : ly, i ? sz : lz); A.g.add(m); return m; });
    const L = A.gruppe(s => { for (const a of seiten) s.zyl('esKlar', .057, .005, a * .0765, 0, 0, { ...quer, n: 52 }); s.zyl('esKlar', .0515, .15, 0, 0, 0, { ...quer, n: 60, offen: true }).zyl('esKlar', .0132, .17, 0, 0, 0, { ...quer, n: 30, offen: true }); for (const a of seiten) ring(s, 'plRand', .057, .0006, a * .079, 0, 0, 0, PI / 2); for (const a of seiten) ring(s, 'plRand', .0132, .0005, a * .085, 0, 0, 0, PI / 2); s.zyl('schwarz', .006, .004, .0795, .04, 0, { ...quer, n: 18 }); }, lx, ly, lz);
    A.gruppe(s => { for (const a of seiten) s.kasten('mvBock', .012, .022, .1, lx + a * .0765, .0115, lz).kasten('mvBock', .012, .02, .014, lx + a * .0765, .02, lz + .045).kasten('mvBock', .012, .02, .014, lx + a * .0765, .02, lz - .045); s.kasten('mvBock', .16, .008, .02, lx, .0045, lz); });
    A.gruppe(s => { s.zyl('schwarz', .066, .008, 0, .004, 0, { n: 52 }).zyl('esKlar', .0605, .195, 0, .105, 0, { n: 60, offen: true }).zyl('schwarz', .066, .014, 0, .209, 0, { n: 52 }).zyl('schwarz', .056, .008, 0, .22, 0, { n: 48 }); ring(s, 'plRand', .0605, .0006, 0, .2, 0, PI / 2); }, sx, 0, sz);
    const stab = A.gruppe(s => { s.kasten('mfRotmagnet', .032, .014, .014, .016, 0, 0).kasten('mfGruen', .032, .014, .014, -.016, 0, 0); s.zyl('mvStiel', .004, .12, .092, 0, 0, { ...quer, n: 16 }); }, lx, ly, lz); A.zieh([.2, .05, .05], [.06, 0, 0], 'Stabmagnet schieben', { entlang: [1, 0, 0], beginn: () => p.z.weg, zieh: (d, v) => { p.z.weg = klemm(v + d, 0, .16); p.z.neu++; }, wenn: () => !p.z.art }, stab);
    const neo = [0, 1].map(i => { const q = A.gruppe(s => { for (const k of reihe(3)) s.zyl('mvNeodym', .009, .0045, 0, 0, .0032 + k * .005, { ...tief, n: 32 }); s.zyl('mfRot', .0092, .001, 0, 0, .0178, { ...tief, n: 32 }); }); A.zieh([.05, .05, .05], [0, 0, .01], 'Magnete nach oben oder unten schieben', { entlang: [0, 1, 0], beginn: () => p.z.hoch, zieh: (d, v) => { p.z.hoch = klemm(v + d * 100, 2, 17); p.z.M = p.z.M.map(([w, , r]) => [w, p.z.hoch / 100, r]); p.z.neu++; }, wenn: () => !!p.z.art }, q); return q; });
    A.klick([.17, .12, .12], [lx, ly, lz], 'Zylinder schütteln', () => { p.z.schuettel = 1; p.app.unruhe(2500); }, () => !p.z.art && p.z.weg > .02); A.klick([.13, .2, .06], [sx, .1, sz - .02], 'Zylinder schütteln', () => { p.z.schuettel = 1; p.app.unruhe(2500); }, () => !!p.z.art);
    // Jeder Span läuft seinem Ziel nach
    const S = [0, 1].map(() => null), alt = [-1, -1], X = new THREE.Vector3(1, 0, 0), V = new THREE.Vector3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), E = new THREE.Vector3(1, 1, 1), O = new THREE.Vector3(); let ziele = [null, null], uhr = 0, ruhig = [0, 0], rAlt = 0;
    A.zeige = (z, dt) => {
      uhr += dt || 0; for (const i of [0, 1]) {
        const q = i === z.art ? z : { ...spaeneRuhe, art: i }, k = i === z.art ? z.neu + z.art * 1e6 : 0; if (alt[i] !== k) { alt[i] = k; ziele[i] = spaene(q); ruhig[i] = 1.2; if (!S[i]) S[i] = ziele[i].map(t => [...t]); } const wirbel = i === z.art ? z.schuettel : 0; if (wirbel) ruhig[i] = 1.4; if (ruhig[i] <= 0 && dt) continue; ruhig[i] -= dt || 0; p.app.unruhe?.(200);
        const f = dt ? 1 - exp(-dt * (wirbel > .35 ? 5 : 7)) : 1, m = netze[i]; for (let j = 0; j < NS; j++) { const s = S[i][j], t = ziele[i][j], r = ZUF[j]; let [x, y, w] = t; if (wirbel > .35) { const a = uhr * (5 + 6 * r[0]) + r[1] * 20, R = i ? SR * .9 : ZR * .85, rr = (i ? 0 : .016) + (R - (i ? 0 : .016)) * sqrt(r[2]); if (i) { x = rr * cos(a); w = rr * sin(a); y = .01 + (SH - .02) * abs(sin(a * .37 + r[5] * 9)); } else { x = ZL * .95 * sin(a * .41 + r[5] * 9); y = rr * cos(a); w = rr * sin(a); } }
          s[0] += (x - s[0]) * f; s[1] += (y - s[1]) * f; s[2] += (w - s[2]) * f; for (const k of [3, 4, 5]) s[k] += (t[k] - s[k]) * f; V.set(s[3], s[4], s[5]); if (V.lengthSq() < .01) V.set(1, 0, 0); Q.setFromUnitVectors(X, V.normalize()); m.setMatrixAt(j, M4.compose(O.set(s[0], s[1], s[2]), Q, E)); } m.instanceMatrix.needsUpdate = true;
      }
      const rr = !z.art ? z.roll * GR : 0; L.rotation.x = rr; netze[0].rotation.x = z.weg < .1 ? rr : 0; if (rAlt !== rr) rAlt = rr; stab.position.set(z.art ? lx - .06 : lx + z.weg, z.art ? .0072 : ly, z.art ? lz + .11 : lz); const w = z.schuettel > .35 ? .004 * sin(uhr * 46) : 0; for (const q of [L, netze[0]]) q.position.y = ly + (z.art ? 0 : w);
      neo.forEach((q, i) => { const [a, y] = z.M[i]; q.position.set(sx + .0612 * sin(a), .008 + y, sz + .0612 * cos(a)); q.rotation.y = a; }); if (!z.art) neo.forEach((q, i) => q.position.set(sx - .02 + i * .04, .01, sz + .13));
    };
  }
};
const spaeneRuhe = { weg: .3, M: [[.2, .1, 0], [-.2, .1, 0]] };
neueMaterialien({ plRand: { color: '#e8f1f4', roughness: .15, transparent: true, opacity: .75 } });
// ================================================================ Inklinatorium
const nadelwinkel = z => { const i = ORTE[z.ort].i * GR, a = z.a * GR, k = z.kipp * GR; return [atan2(cos(k) * cos(i) * sin(a) + sin(k) * sin(i), cos(i) * cos(a)), hypot(cos(k) * cos(i) * sin(a) + sin(k) * sin(i), cos(i) * cos(a))]; };
const inklination = {
  blick: [0, .15, 0, .56, .42, -.2, .2], details: [[0, .185, .02, .19, .16, 0, .06], [0, .185, 0, .22, .18, 0, 1.2]], blicke: ['Aufbau', 'Teilkreis von vorn', 'Von oben'],
  wissen: 'Das Gerät ist Kompass und Neigungsmesser zugleich. Im Modell dürfen wir es auch an andere Orte der Erde tragen. In unserem Klassenzimmer beträgt die Flussdichte etwa 48 Mikrotesla. Nur 20 Mikrotesla davon wirken waagerecht auf eine Kompassnadel. Deshalb haben Kompassnadeln hierzulande ein kleines Gegengewicht.',
  start: { ort: 0, a: 0, kipp: 0, soll: 0, w: .9, om: 0 },
  felder: (p, z) => [
    wahl(p, 'Ort auf der Erde', 'ort', ORTE.map(o => o.n), () => { z.om += 1.5; }), tasten(knopf(() => z.soll ? 'Teilkreis flach legen' : 'Teilkreis senkrecht stellen', () => { z.soll = z.soll ? 0 : 90; p.app.unruhe(5000); }, true), knopf('Nadel anstoßen', () => { z.om += 9; p.app.unruhe(5000); })),
    regler(p, 'Gerät nach Osten drehen', 'a', 0, 180, 5, '°', 0, () => p.app.unruhe(5000)), werte(['Teilkreis', () => z.kipp > 89 ? 'senkrecht' : z.kipp < 1 ? 'flach wie ein Kompass' : 'wird gekippt'], ['Nadel gegen die Nulllinie', () => { const w = abs(z.w / GR); return n(((w % 360) + 360) % 360 > 180 ? 360 - w % 360 : w % 360) + '°'; }])
  ],
  zeile: z => [ORTE[z.ort].n, n(z.a), z.kipp > 45 ? n(abs(nadelwinkel(z)[0]) / GR) : 'flach'],
  takt(z, dt) { z.kipp += klemm(z.soll - z.kipp, -90 * dt, 90 * dt); const N = max(1, Math.ceil(dt * 120)), h = min(dt, .1) / N; for (let k = 0; k < N; k++) { const [s, B] = nadelwinkel(z); z.om += (-46 * B * sin(z.w - s) - 1.1 * z.om) * h; z.w += z.om * h; } },
  bau(A, p) {
    A.gruppe(s => { s.kasten('papier', .36, .0006, .168, 0, .0012, 0); s.dazu('mvNord', new THREE.PlaneGeometry(.36, .168).rotateX(-PI / 2), 0, .0018, 0); }); const D = A.gruppe(s => { s.zyl('labguss', .045, .008, 0, .006, 0, { n: 44 }).zyl('labguss', .04, .02, 0, .02, 0, { n: 40, r2: .018 }).zyl('chrom', .0048, .1, 0, .08, 0, { n: 20 }).kasten('messing', .19, .008, .012, 0, .13, 0); for (const v of seiten) s.kasten('messing', .006, .066, .012, v * .092, .16, 0).zyl('messing', .006, .014, v * .097, .185, 0, { ...quer, n: 20 }); });
    const K = A.gruppe(s => { const f = new THREE.Shape(), l = new THREE.Path(); f.absarc(0, 0, .083, 0, 2 * PI); l.absarc(0, 0, .046, 0, 2 * PI, true); f.holes.push(l); s.dazu('schwarz', new THREE.ExtrudeGeometry(f, { depth: .004, bevelEnabled: false, curveSegments: 60 }).rotateX(-PI / 2), 0, -.0045, 0); const r = new THREE.RingGeometry(.0465, .0822, 80, 1), U = r.attributes.uv, P = r.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i) / .1644 + .5, P.getY(i) / .1644 + .5); s.dazu('mvSkala', r.rotateX(-PI / 2), 0, .0002, 0); ring(s, 'messing', .083, .0022, 0, -.0022, 0, PI / 2); for (const v of seiten) s.zyl('messing', .0032, .014, v * .088, -.002, 0, { ...quer, n: 16 }); s.kasten('messing', .1, .0022, .006, 0, -.009, 0).kasten('messing', .004, .008, .006, -.048, -.006, 0).kasten('messing', .004, .008, .006, .048, -.006, 0).zyl('messing', .003, .014, 0, -.002, 0, { n: 16 }); }, 0, .185, 0, D);
    const N = A.gruppe(s => { for (const [a, m] of [[1, 'mfRotmagnet'], [-1, 'schwarz']]) { const f = new THREE.Shape(); f.moveTo(0, -.0052); f.lineTo(a * .072, 0); f.lineTo(0, .0052); f.closePath(); s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: .0012, bevelEnabled: false }).rotateX(-PI / 2), 0, 0, 0); } s.zyl('messing', .0045, .004, 0, .001, 0, { n: 22 }); }, 0, .004, 0, K);
    const pfeil = A.gruppe(s => { s.zyl('gelb', .0014, .1, .05, 0, 0, { ...quer, n: 12 }).zyl('gelb', .0045, .014, .107, 0, 0, { rz: -PI / 2, r2: 1e-4, n: 18 }); }, .16, .27, -.1);
    A.klick([.18, .16, .06], [0, .185, 0], () => p.z.soll ? 'Teilkreis flach legen' : 'Teilkreis senkrecht stellen', () => { p.z.soll = p.z.soll ? 0 : 90; p.app.unruhe(5000); });
    A.zeige = z => { D.rotation.y = -z.a * GR; K.rotation.x = z.kipp * GR; N.rotation.y = -z.w; pfeil.rotation.z = -ORTE[z.ort].i * GR; };
  }
};
// ================================================================ Torsionsdrehwaage
const HY = .33, WX = -.06, WZ = .17, SZ = WZ - DW.a, TS = schwingdauer(), soll = z => z.art && z.an ? drehwinkel(z.Isp, z.Id) * (z.um ? 1 : -1) : 0, zeiger = z => -DW.a * tan(2 * z.w) * 100;
const waage = {
  strom: true, blick: [.03, .24, -.04, 1.2, .62, .34, .3], details: [[.02, HY, WZ, .34, .24, -.35, .25], [WX, .33, SZ, .6, .3, .12, .12]], blicke: ['Aufbau', 'Drahtwinkel in der Spule', 'Skala'],
  wissen: 'Der Lichtstrahl trifft den kleinen Hohlspiegel und wird auf die Skala in 50 cm Abstand geworfen. Dreht sich der Spiegel um den Winkel α, dreht sich der Strahl um 2 α. Beide Torsionsdrähte führen zugleich den Strom zum Drahtwinkel. Richtgröße der Waage: 2,9 · 10⁻⁴ Nm. Trägheitsmoment des Schwingstabs: 2,72 · 10⁻⁴ kg m².',
  start: { art: 0, an: true, Isp: 0, Id: 0, um: false, w: 0, om: 0, t: 0, laeuft: false, p: 0 },
  felder: (p, z) => [
    wahl(p, 'Aufgabe', 'art', ['Eichen mit Schwingstab', 'Messen mit Drahtwinkel'], () => { z.w = z.om = 0; z.laeuft = false; }), { ...tasten(knopf('Schwingstab anstoßen', () => { z.om = .17 * 2 * PI / TS; z.w = 0; p.app.unruhe(9000); }, true), knopf(() => z.laeuft ? 'Stoppuhr anhalten' : z.t ? 'Stoppuhr auf null' : 'Stoppuhr starten', () => { if (z.laeuft) z.laeuft = false; else if (z.t) z.t = 0; else z.laeuft = true; })), wenn: () => !z.art },
    { ...regler(p, 'Strom in der Spule', 'Isp', 0, 5, .5, 'A', 1), wenn: () => !!z.art }, { ...regler(p, 'Strom im Drahtwinkel', 'Id', 0, 3, .25, 'A', 2), wenn: () => !!z.art }, { ...tasten(um(p, 'an', 'Netzgerät ein', 'Netzgerät aus', null, true), um(p, 'um', 'Spule umpolen', 'Spule zurückpolen')), wenn: () => !!z.art },
    werte(['Lichtzeiger auf der Skala', () => n(zeiger(z), 1) + ' cm'], ['Stoppuhr', () => n(z.t, 1) + ' s'])
  ],
  gesperrt: z => !z.art, zeile: z => [n(z.Isp, 1), n(z.Id, 2), n(zeiger(z), 1), n(1000 * (z.an ? spulenfeldB(z.Isp) : 0), 1)],
  takt(z, dt, p) { const w0 = 2 * PI / (z.art ? 2.2 : TS), d = z.art ? .7 * w0 : .012, s = soll(z), N = max(1, Math.ceil(dt * 120)), h = min(dt, .2) / N; for (let k = 0; k < N; k++) { z.om += (-w0 * w0 * (z.w - s) - 2 * d * z.om) * h; z.w += z.om * h; } if (z.laeuft) z.t += dt; if (z.laeuft || abs(z.om) > 1e-4 || abs(z.w - s) > 1e-4) p.app.unruhe(300); },
  bau(A, p) {
    ausruesten(A);
    // Gestell: Bodenplatte, Säule, Torsionskopf, Dämpfungsbecher
    A.gruppe(s => { s.kasten('mvPlatte', .16, .018, .2, 0, .017, 0); for (const [x, z] of [[-.065, .085], [.065, .085], [0, -.085]]) s.zyl('schwarz', .009, .009, x, .0045, z, { n: 18 }).zyl('messing', .004, .03, x, .026, z, { n: 14 }); s.zyl('mvLeicht', .015, .62, -.05, .335, -.06, { n: 30 }).zyl('schwarz', .017, .016, -.05, .034, -.06, { n: 30 }); for (const y of [.64, .1]) s.kasten('mvLeicht', .02, .016, .1, -.05, y, -.02).kasten('mvLeicht', .07, .016, .02, -.02, y, .0); s.zyl('schwarz', .026, .008, 0, .653, 0, { n: 40 }).zyl('mvLeicht', .017, .02, 0, .667, 0, { n: 30 }).zyl('schwarz', .009, .016, 0, .684, 0, { n: 24 }); for (const i of reihe(19)) s.kasten('weiss', .0006, .0005, i % 3 ? .003 : .006, .0225 * sin((i - 9) * 10 * GR), .6573, .0225 * cos((i - 9) * 10 * GR), 0, (i - 9) * 10 * GR); for (const [y, m] of [[.628, 'rot'], [.112, 'blau']]) s.zyl('messing', .0045, .016, 0, y, 0, { n: 18 }).zyl(m, .0055, .016, .02, y + (y > .5 ? .012 : -.012), .012, { ...tief, n: 18 });
      s.zyl('chrom', .00035, .2, 0, .52, 0, { n: 6 }).zyl('chrom', .00035, .16, 0, .2, 0, { n: 6 }); s.kasten('mvLeicht', .06, .01, .03, -.03, .16, -.03).zyl('mvDaempf', .024, .03, -.0, .182, -.03, { n: 36, offen: true }).zyl('mvDaempf', .0235, .012, 0, .174, -.03, { n: 36 }); }, WX, 0, WZ);
    const K = A.gruppe(s => { s.zyl('schwarz', .0055, .14, 0, HY - .0, 0, { n: 22 }).zyl('messing', .004, .01, 0, HY + .075, 0, { n: 18 }).zyl('messing', .004, .01, 0, HY - .075, 0, { n: 18 }).kasten('schwarz', .014, .026, .003, 0, HY + .045, -.0065).kasten('mvSpiegel', .0105, .0205, .0006, 0, HY + .045, -.0084).kasten('schwarz', .003, .003, .034, 0, HY - .06, -.016).kasten('mfAlu', .028, .024, .0008, 0, HY - .137 + .01, -.03).zyl('chrom', .001, .06, 0, HY - .09, -.03, { n: 8 }); }, WX, 0, WZ);
    const stab = A.gruppe(s => { s.zyl('chrom', .003, .24, 0, HY, 0, { ...quer, n: 18 }).kasten('schwarz', .014, .012, .012, 0, HY, 0); }, 0, 0, 0, K), draht = A.gruppe(s => { drahtwinkel(s, .004, DW.r - .004, HY, 0); s.zyl('mfAlu', .004, .03, -.03, HY, 0, { ...quer, n: 16 }).kasten('schwarz', .014, .03, .012, 0, HY, 0); }, 0, 0, 0, K);
    // Spule 300 Windungen, Achse längs x, Drahtwinkel taucht von links ein
    const cx = WX + DW.r, Sp = A.gruppe(s => { const f = (r, R) => { const q = new THREE.Shape(), l = new THREE.Path(); q.absarc(0, 0, R, 0, 2 * PI); l.absarc(0, 0, r, 0, 2 * PI, true); q.holes.push(l); return q; }; for (const [x, d, r, R, m] of [[-.075, .15, DW.c - .003, DW.c + .003, 'mvSpule'], [-.081, .006, DW.c - .004, DW.c + .012, 'mvKragen'], [.075, .006, DW.c - .004, DW.c + .012, 'mvKragen']]) s.dazu(m, new THREE.ExtrudeGeometry(f(r, R), { depth: d, bevelEnabled: false, curveSegments: 40 }).rotateY(PI / 2), cx + x, HY, WZ); for (const i of reihe(38)) ring(s, 'mfKupfer', DW.c + .0032, .0009, cx - .072 + i * .0039, HY, WZ, 0, PI / 2); s.kasten('mvKragen', .15, .008, .03, cx, HY - DW.c - .014, WZ).zyl('chrom', .006, HY - DW.c - .03, cx, (HY - DW.c - .03) / 2 + .012, WZ, { n: 20 }).zyl('labguss', .04, .016, cx, .008, WZ, { n: 36 }); for (const a of seiten) s.zyl(a > 0 ? 'rot' : 'blau', .0055, .014, cx + a * .06, HY - DW.c - .012, WZ + .02, { ...tief, n: 18 }); });
    // Skala auf Metallschiene, darunter die Leuchte
    A.gruppe(s => { s.kasten('mvLeicht', 1.02, .034, .006, 0, HY + .075, -.004).kasten('mvLeicht', 1.02, .005, .02, 0, HY + .055, .003); bild(s, 'mvLineal', 1, .04, 0, HY + .078, .0002); for (const v of seiten) s.zyl('chrom', .006, HY + .1, v * .42, (HY + .1) / 2, -.016, { n: 18 }).zyl('labguss', .045, .018, v * .42, .009, -.016, { n: 36 }); s.zyl('chrom', .006, HY + .02, .0, (HY + .02) / 2, -.04, { n: 18 }).zyl('labguss', .045, .018, 0, .009, -.04, { n: 36 }).zyl('schwarz', .018, .07, 0, HY + .015, -.02, { ...tief, n: 30 }).zyl('chrom', .012, .006, 0, HY + .015, .017, { ...tief, n: 26 }); }, WX, 0, SZ);
    const Q = quelle(A, .45, .06, 'waage', -.35); A.leiste([...Q.hinten, .02]); A.kabel('rot', Q.buchse(0, 1), [[.36, .02, .2], [.24, .06, .24]], [cx + .06, HY - DW.c - .012, WZ + .028], .0019); A.kabel('blau', Q.buchse(0, -1), [[.34, .02, .19], [.16, .05, .25]], [cx - .06, HY - DW.c - .012, WZ + .028], .0019);
    const ein = A.gruppe(s => { A.legen(s, 'rot', Q.buchse(1, 1), [[.42, .012, .27], [.1, .008, .3], [WX - .1, .02, WZ + .06], [WX - .12, .3, WZ - .06], [WX - .06, .6, WZ + .03]], [WX + .02, .64, WZ + .022], .0016); A.legen(s, 'blau', Q.buchse(1, -1), [[.42, .012, .26], [.18, .012, .3], [.02, .04, .26]], [WX + .02, .1, WZ + .022], .0016); });
    const linie = f => { const m = A.eben(new THREE.BoxGeometry(1, .0012, .0012), leuchten({ color: f, opacity: .5 })); m.renderOrder = 3; return (a, b) => { const P = new THREE.Vector3(...a), R = new THREE.Vector3(...b).sub(P), l = R.length(); m.position.copy(P).addScaledVector(R, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), R.multiplyScalar(1 / l)); m.scale.set(l, 1, 1); }; }, hin = linie('#ffe9a8'), her = linie('#ffe9a8'), fleck = A.eben(new THREE.CircleGeometry(.0085, 30), leuchten({ color: '#fff27a' })), strichlein = A.eben(new THREE.PlaneGeometry(.0009, .03), leuchten({ color: '#b3261e' })); fleck.renderOrder = 4; strichlein.renderOrder = 5;
    A.klick([.3, .06, .08], [WX, HY, WZ], 'Schwingstab anstoßen', () => { p.z.om = .17 * 2 * PI / TS; p.app.unruhe(9000); }, () => !p.z.art);
    A.zeige = z => { K.rotation.y = z.w; stab.visible = !z.art; draht.visible = ein.visible = !!z.art; Sp.visible = true; const sp = [WX, HY + .045, WZ - .009], x = WX + zeiger(z) / 100, y = HY + .078; hin([WX, HY + .015, SZ + .02], sp); her(sp, [x, y, SZ + .001]); fleck.position.set(x, y, SZ + .003); strichlein.position.set(x, y, SZ + .0034); Q.zeige[0](z.art && z.an ? n(z.Isp, 1) : ''); Q.zeige[1](z.art && z.an ? n(z.Id, 2) : ''); };
  }
};
export const MAGNETVERSUCHE = { magnetspiel: spiel, feldzylinder: zylinder, inklination, torsionswaage: waage, magnetmodell, graphitschwebe, ...ERDFELDVERSUCHE };
export class Magnetplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'magnetplatz', 'Dauermagnete und Erdmagnetfeld', MAGNET, [11.73, 5.6], .5, 'A313'); }
  get versuche() { return MAGNETVERSUCHE; }
}
