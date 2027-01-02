// Nur zeichnen, was man sehen kann. Hinter einer offenen Tür zählt nur der Ausschnitt, den die Öffnung im Bild freigibt,
// auch durch mehrere Türen hintereinander. Vor dem Zeichnen werden die Listen der Räume auf das gekürzt, was in diesen
// Ausschnitt ragt, danach stehen sie wieder vollständig da. So merkt der übrige Quelltext nichts davon.
import * as THREE from 'three';
import { DREH } from './plan.js';
import { schraenke } from './schrank.js';

const VOLL = [-1, -1, 1, 1], ecke = new THREE.Vector4(), M = new THREE.Matrix4(), C = new THREE.Matrix4(), B = new THREE.Box3(), spiegelbild = new THREE.Sphere();
const schnitt = (a, b) => { const r = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]; return r[0] < r[2] && r[1] < r[3] ? r : null; };
const vereint = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];

// Rechteck der Türöffnung im Bild (−1 … 1). Nach unten reicht sie um ihre Höhe unter den Boden, damit ihr Spiegelbild im Linoleum mitzählt
export function tuerfeld(t, m) {
  const n = [t.von - .1, t.bis + .1], q = [t.a, t.b], [X, Z] = t.wand === 'x' ? [n, q] : [q, n]; let r = [9, 9, -9, -9], hinten = 0;
  for (const x of X) for (const y of [-t.y1, t.y1]) for (const z of Z) { ecke.set(x, y, z, 1).applyMatrix4(m); if (ecke.w < .05) { hinten++; continue; } const a = ecke.x / ecke.w, b = ecke.y / ecke.w; r = [Math.min(r[0], a), Math.min(r[1], b), Math.max(r[2], a), Math.max(r[3], b)]; }
  return hinten === 8 ? null : hinten ? VOLL : schnitt(r, VOLL); // steht man fast in der Tür, gilt das ganze Bild
}
// kanten: [Raum, Raum, Tür oder nichts]. Ergebnis: Raum → sichtbarer Ausschnitt
export function felder(start, kanten, m) {
  const feld = new Map(start.map(r => [r, VOLL])), offen = [...start], T = new Map(), tuer = t => { if (!T.has(t)) T.set(t, tuerfeld(t, m)); return T.get(t); };
  while (offen.length) {
    const r = offen.pop(), R = feld.get(r);
    for (const [a, b, t] of kanten) { const q = a === r ? b : b === r ? a : null; if (!q) continue; const F = t ? tuer(t) : VOLL, n = F && schnitt(R, F); if (!n) continue; const alt = feld.get(q), u = alt ? vereint(alt, n) : n; if (!alt || u.some((v, i) => Math.abs(v - alt[i]) > 1e-4)) { feld.set(q, u); offen.push(q); } }
  }
  return feld;
}

// ---------------------------------------------------------------- Hüllkugeln
const kugeln = new WeakMap(); let schrankVon = null, zeitrest = 0;
function kugel(c, jetzt) { // null: immer zeichnen
  let k = kugeln.get(c); if (k && jetzt < k.bis) return k.s;
  schrankVon ||= new Map(schraenke.map(s => [s.gruppe, s])); const s = schrankVon.get(c);
  if (s) { const d = s.daten; k = { s: new THREE.Sphere(s.mitte.clone(), Math.hypot(s.plan.b, d.h + .2, .6) / 2 + s.plan.b / 2 + .4), bis: Infinity }; } // Platz für offene Türflügel
  else {
    if (zeitrest <= 0) return k ? k.s : null; const t0 = performance.now(); let frei = false; c.traverse(o => { if (o.isMesh && !o.frustumCulled || o.isLight || o.isCamera) frei = true; });
    if (frei) k = { s: null, bis: jetzt + 5000 }; else { B.setFromObject(c); k = { s: B.isEmpty() ? null : B.getBoundingSphere(new THREE.Sphere()), bis: jetzt + (2000 + 2000 * Math.random()) * sichtfeld.geduld }; if (k.s) k.s.radius += .4; }
    zeitrest -= performance.now() - t0;
  }
  kugeln.set(c, k); return k.s;
}
const sieht = (F, s) => F.intersectsSphere(s) || (spiegelbild.copy(s), spiegelbild.center.y *= -1, F.intersectsSphere(spiegelbild)); // auch als Spiegelbild im Boden

// Kürzt die Listen und gibt die Funktion zurück, die sie wiederherstellt
const F = new THREE.Frustum(), normale = new THREE.Vector3(), weg = new THREE.Vector3();
export const sichtfeld = { an: true, sicht: {}, geduld: 1, rest: 2 }; // sicht: Ausschnitt je Raum für js/vr/buendel.js, geduld und rest: wie oft und wie lange je Bild die Hüllkugeln neu gerechnet werden
export function engeEin(welt, gruppen, feld, raum, m, ort) {
  if (!sichtfeld.an) return () => {}; const jetzt = performance.now(), alt = [[welt, welt.children]], raumgruppen = new Set(Object.values(gruppen)); zeitrest = sichtfeld.rest; sichtfeld.sicht = {}; schrankVon ||= new Map(schraenke.map(s => [s.gruppe, s]));
  welt.children = welt.children.filter(c => !raumgruppen.has(c) || c.visible);
  for (const n in gruppen) {
    const G = gruppen[n], r = feld.get(n); if (!G.visible || !r) continue; const hier = n === raum;
    C.set(2 / (r[2] - r[0]), 0, 0, -(r[2] + r[0]) / (r[2] - r[0]), 0, 2 / (r[3] - r[1]), 0, -(r[3] + r[1]) / (r[3] - r[1]), 0, 0, 1, 0, 0, 0, 0, 1); F.setFromProjectionMatrix(M.multiplyMatrices(C, m)); if (sichtfeld.merken) sichtfeld.sicht[n] = F.clone();
    alt.push([G, G.children]); G.children = G.children.filter(c => { if (!c.visible) return false; if (hier && !schrankVon.has(c)) return true; const k = kugel(c, jetzt); return !k || sieht(F, k); }); // im eigenen Raum bewegt sich viel, dort zählen nur die Schränke
  }
  // Hinter die Front eines Schranks kann niemand schauen
  const zu = []; for (const s of schraenke) if (s.drin.visible && gruppen[s.plan.raum]?.visible) { const w = DREH[s.plan.blick]; if (normale.set(Math.sin(w), 0, Math.cos(w)).dot(weg.copy(ort).sub(s.mitte)) < -.05) { s.drin.visible = false; zu.push(s.drin); } }
  return () => { for (const [g, c] of alt) g.children = c; for (const d of zu) d.visible = true; };
}
// Teile, die im Bild kleiner als ein, zwei Bildpunkte wären, kosten genauso viel wie große: weglassen. Gemessen wird die Hüllkugel,
// lange dünne Drähte bleiben also stehen. Leere Hüllkugeln gehören zu Formen, die erst später gefüllt werden: immer zeichnen.
const huelle = new THREE.Sphere(), auge = new THREE.Vector3(); let grenze = 0;
export const kleinteile = { an: true, bild: 1.15, spiegel: 3.5 };
export function abGroesse(kamera, hoehe, punkte) { grenze = kleinteile.an && punkte ? punkte * 2 * Math.tan(kamera.fov * Math.PI / 360) / Math.max(1, hoehe) : 0; auge.setFromMatrixPosition(kamera.matrixWorld); }
THREE.Frustum.prototype.intersectsObject = function (o) {
  const h = o.boundingSphere !== undefined ? o : o.geometry; if (h.boundingSphere === null) h.computeBoundingSphere(); huelle.copy(h.boundingSphere).applyMatrix4(o.matrixWorld);
  if (grenze && huelle.radius > 5e-4 && huelle.radius < 1 && huelle.radius ** 2 < grenze * grenze * huelle.center.distanceToSquared(auge)) return false; return this.intersectsSphere(huelle);
};
// Im matten Spiegelbild des Bodens erkennt man den Inhalt entfernter Schränke nicht mehr
export function ohneSchrankinhalt(ort, weit, tun) { const zu = schraenke.filter(s => s.drin.visible && s.mitte.distanceTo(ort) > weit).map(s => s.drin); for (const d of zu) d.visible = false; try { tun(); } finally { for (const d of zu) d.visible = true; } }
