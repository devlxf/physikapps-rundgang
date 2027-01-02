// Gemeinsames Werkzeug der großen Projektionen, die den ganzen Saal füllen: Boden, Gestelle, Stoppuhr, sitzende Versuchsperson und Orte auf der Erdkugel.
// Wird erst mit der ersten solchen Simulation geladen.
import * as THREE from 'three';
import { knopf, tasten } from './messgeraete.js';
import { stoff, F, bogen } from './buehne.js';
import { zahl, klemm } from './versuchsaufbau.js';
import { person, becken, oberschenkel, unterschenkel, einSchuh, knoechel, WADE, aermel, hand, fotosBereit } from './prandtlperson.js';
import { schulter, oberarm, unterarm, handlaenge } from './drehimpuls.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, sqrt, min, max } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), OBEN = V(0, 1, 0);
export const BODEN = -1.5, GRAD = PI / 180;
export const metall = (f = '#aeb9c6', o = {}) => stoff(f, { glanz: .6, rand: .25, grund: .42, ...o });
// Ort auf einer Kugel mit dem Erdbild: Breite und Länge in Grad
export const aufErde = (breite, laenge, r = 1) => { const b = breite * GRAD, l = laenge * GRAD; return [r * cos(b) * cos(l), r * sin(b), -r * cos(b) * sin(l)]; };
// Stoppuhr im Bedienfeld. z.uhr läuft über uhrSchritt(z, dt) mit der Zeit der Simulation
export const uhrSchritt = (z, dt) => { if (z.uhrAn) z.uhr = (z.uhr || 0) + dt; };
export const stoppuhr = p => [tasten(knopf(() => p.z.uhrAn ? 'Stoppuhr anhalten' : 'Stoppuhr starten', () => { p.z.uhrAn = p.z.uhrAn ? 0 : 1; Ton.tick(1); p.app.unruhe(1500); }), knopf('Auf null', () => { p.z.uhr = 0; p.z.uhrAn = 0; Ton.tick(1); p.app.unruhe(600); })), { art: 'werte', liste: [['Stoppuhr', () => zahl(p.z.uhr || 0, 2) + ' s']] }];
// Runde oder eckige Platte auf dem Saalboden
export const boden = (A, m, { r = 0, b = 0, t = 0, x = 0, z = 0, hoch = .012, ziel } = {}) => r ? A.zyl(r, r, hoch, m, x, BODEN + hoch / 2, z, ziel, { n: 96 }) : A.kasten(b, hoch, t, m, x, BODEN + hoch / 2, z, ziel);
// Zeichnung auf einer waagrechten Fläche: male(g, breite, höhe) malt einmal auf eine Leinwand
export function bildflaeche(A, b, t, px, male, x, y, z, ziel, { deckt = 1, selbst = .7, rund = false } = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * t / b); const g = c.getContext('2d'), T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; T.generateMipmaps = true; male(g, c.width, c.height);
  const n = A.netz((rund ? new THREE.CircleGeometry(b / 2, 96) : new THREE.PlaneGeometry(b, t)).rotateX(-PI / 2), stoff('#ffffff', { bild: T, grund: selbst, glanz: .1, rand: .1, deckt, dicht: deckt >= 1 }), x, y, z, ziel); n.neu = m => { m(g, c.width, c.height); T.needsUpdate = true; }; return n;
}
// ---------------------------------------------------------------- Versuchsperson
// Gelenkige Figur, vorn ist +z. setze({ hueft, neige, kopf, haende: [[x, y, z], …], fuesse: [[x, y, z, Neigung], …] }); Seite 0 ist ihre linke (+x)
const SITZ = V(0, .734, .006), NACKEN = V(0, 1.33, -.01), OB = .43, UN = WADE;
export function mensch(p, ziel, fertig) {
  const W = p.werk(), leer = (x, y, z, wo) => { const n = new THREE.Group(); n.position.set(x, y, z); wo.add(n); return n; }, M = leer(0, 0, 0, ziel), H = leer(0, 0, 0, M), N = leer(...NACKEN.clone().sub(SITZ).toArray(), H), O = (f, wo) => W.gruppe(f, 0, 0, 0, wo), B = O(s => becken(s, 0, .9), M);
  W.gruppe(s => person(s, 'brust'), ...SITZ.clone().negate().toArray(), H); W.gruppe(s => person(s, 'kopf'), ...NACKEN.clone().negate().toArray(), N);
  const T = [1, -1].map(v => ({ v, o: O(s => aermel(s, oberarm, true), M), u: O(s => aermel(s, unterarm, false), M), h: O(s => hand(s, v, 0), M), a: O(s => oberschenkel(s, OB / .391), M), b: O(s => unterschenkel(s), M), f: O(einSchuh, M) }));
  M.visible = false; fotosBereit().then(() => { M.visible = true; fertig?.(); p.app.unruhe(800); });
  const Mx = new THREE.Matrix4(), richte = (n, y, z) => { const Z = z.clone().addScaledVector(y, -z.dot(y)).normalize(); n.quaternion.setFromRotationMatrix(Mx.makeBasis(y.clone().cross(Z), y, Z)); };
  const knick = (A, E, a, b, aus) => { const d = E.clone().sub(A), l = min(d.length(), a + b - .002), m = (l * l + a * a - b * b) / (2 * l); d.normalize(); const q = aus.clone(); q.addScaledVector(d, -q.dot(d)).normalize(); return A.clone().addScaledVector(d, m).addScaledVector(q, sqrt(max(0, a * a - m * m))); };
  return { g: M, teile: { W, H, N, T }, setze({ hueft = [0, .75, 0], neige = 0, kopf = 0, seitlich = 0, haende, fuesse, knie = [0, .6, 1], ellbogen = [.5, -.8, -.3], daumen = [0, 1, 0] }) {
    H.position.set(...hueft); H.rotation.set(neige, 0, seitlich); N.rotation.set(kopf, 0, 0); B.position.set(...hueft);
    T.forEach((t, i) => {
      const S = V(t.v * schulter[0], schulter[1], schulter[2]).sub(SITZ).applyEuler(H.rotation).add(H.position), P = V(...haende[i]), q = V(...daumen).normalize().multiplyScalar(-t.v), r = P.clone().sub(S).normalize(); r.addScaledVector(q, -r.dot(q)).normalize(); t.h.position.copy(P); t.h.quaternion.setFromRotationMatrix(Mx.makeBasis(q, V(0, 0, 0).crossVectors(r, q), r));
      const w = P.clone().addScaledVector(r, -handlaenge), e = knick(S, w, oberarm, unterarm, V(ellbogen[0] * t.v, ellbogen[1], ellbogen[2])); t.o.position.copy(S); t.o.quaternion.setFromUnitVectors(OBEN, e.clone().sub(S).normalize()); t.u.position.copy(e); t.u.quaternion.setFromUnitVectors(OBEN, w.clone().sub(e).normalize());
      t.f.position.set(...fuesse[i].slice(0, 3)); t.f.rotation.set(fuesse[i][3] || 0, fuesse[i][4] || 0, 0, 'YXZ'); const E = knoechel(t.f), A = V(t.v * .1, hueft[1], hueft[2]), K = knick(A, E, OB, UN, V(...knie)), d = K.clone().sub(A).normalize(), c = E.clone().sub(K).normalize(); t.a.position.copy(A); richte(t.a, d, V(0, -d.z, d.y)); t.b.position.copy(K); richte(t.b, c.clone().negate(), V(0, c.z, -c.y)); });
  } };
}
// Gliederpuppe in einer Farbe, damit keine echten Kinder gezeigt werden. Maße wie bei einem Jugendlichen von 1,65 m. setze wie bei mensch
export function puppe(A, farbe, ziel, { haut = '#d9b08c', hose = '#33415c', haar = '#3a2c22' } = {}) {
  const M = A.gruppe(0, 0, 0, ziel), m = stoff(farbe, { grund: .45, glanz: .08 }), h = stoff(haut, { grund: .5, glanz: .1 }), j = stoff(hose, { grund: .45, glanz: .06 }), H = A.gruppe(0, 0, 0, M); A.dreh([[0, 0], [.13, .01], [.15, .1], [.14, .24], [.165, .4], [.15, .47], [.06, .5], [0, .5]], m, 0, 0, 0, H, { n: 28 }).scale.z = .68; A.zyl(.045, .042, .1, h, 0, .53, 0, H); const K = A.gruppe(0, .66, 0, H); A.kugel(.1, h, 0, 0, 0, K).scale.set(.86, 1.12, .96); const hh = A.kugel(.106, stoff(haar, { grund: .4, glanz: .15 }), 0, .022, -.018, K); hh.scale.set(.9, 1.05, .95); for (const v of [-1, 1]) A.kugel(.011, '#1d2430', v * .032, .004, .092, K, 12); A.kugel(.013, h, 0, -.02, .098, K, 12); A.kugel(.15, j, 0, 0, 0, M).scale.set(1, .72, .8); const B = M.children.at(-1);
  const glied = (a, b, r, s, wo = M) => { const g = A.gruppe(0, 0, 0, wo); A.zyl(r, s, 1, a, 0, .5, 0, g, { n: 18 }); A.kugel(r, a, 0, 0, 0, g, 18); void b; return g; }, T = [1, -1].map(v => ({ v, o: glied(m, 0, .045, .04), u: glied(h, 0, .038, .03), h: A.kugel(.042, h, 0, 0, 0, M, 20), a: glied(j, 0, .075, .058), b: glied(j, 0, .056, .042), f: A.gruppe(0, 0, 0, M) })); for (const t of T) { A.kasten(.085, .06, .24, '#e3e3e3', 0, -.05, .05, t.f); A.kasten(.088, .022, .245, '#56606e', 0, -.085, .05, t.f); }
  const leg = (g, a, b) => { const d = b.clone().sub(a), l = d.length(); g.position.copy(a); g.quaternion.setFromUnitVectors(OBEN, d.normalize()); g.children[0].scale.y = l; g.children[0].position.y = l / 2; }, knick = (A, E, a, b, aus) => { const d = E.clone().sub(A), l = min(d.length(), a + b - .002), m = (l * l + a * a - b * b) / (2 * l); d.normalize(); const q = aus.clone(); q.addScaledVector(d, -q.dot(d)).normalize(); return A.clone().addScaledVector(d, m).addScaledVector(q, sqrt(max(0, a * a - m * m))); };
  return { g: M, kopf: K, rumpf: H, fuesse: T.map(t => t.f), setze({ hueft = [0, .75, 0], neige = 0, kopf = 0, seitlich = 0, haende, fuesse, knie = [0, .6, 1], ellbogen = [.5, -.8, -.3] }) { H.position.set(...hueft); H.rotation.set(neige, 0, seitlich); K.rotation.set(kopf, 0, 0); B.position.set(...hueft); T.forEach((t, i) => { const S = V(t.v * .165, .43, 0).applyEuler(H.rotation).add(H.position), P = V(...haende[i]), weg = P.distanceTo(S), e = knick(S, weg > .55 ? P.sub(S).multiplyScalar(.55 / weg).add(S) : P, .27, .25, V(ellbogen[0] * t.v, ellbogen[1], ellbogen[2])); leg(t.o, S, e); leg(t.u, e, P); t.h.position.copy(P); const E = V(...fuesse[i].slice(0, 3)), a = V(t.v * .085, hueft[1] - .02, hueft[2]), k = knick(a, E, .42, .43, V(...knie)); leg(t.a, a, k); leg(t.b, k, E); t.f.position.copy(E); t.f.rotation.set(fuesse[i][3] || 0, 0, 0); }); } };
}
// Gekrümmte Fläche f(u, v) → [x, y, z] aus nu × nv Feldern
export function haut(A, nu, nv, f, m, ziel) { const g = new THREE.BufferGeometry(), p = [], q = [], nr = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); q.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; nr.push(a, a + 1, b, a + 1, b + 1, b); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(nr); g.computeVertexNormals(); return A.netz(g, m, 0, 0, 0, ziel); }
// Waagrechte Messlatte mit Strichen und Zahlen von a bis b Meter
export function latte(A, von, bis, x, y, z, ziel, { schritt = .5, n = 1, farbe = '#dfe8ee', einheit = ' m', faktor = 1 } = {}) { A.kasten(bis - von, .012, .05, stoff(farbe, { grund: .6 }), x + (von + bis) / 2, y, z, ziel); for (let i = Math.ceil(von / schritt - 1e-6); i * schritt <= bis + 1e-6; i++) { A.kasten(.012, .014, .1, '#1d2b45', x + i * schritt, y + .001, z, ziel); A.text(zahl(i * schritt * faktor, n) + einheit, x + i * schritt, y + .09, z, .05, farbe, ziel); } }
export { klemm, zahl, F, stoff, bogen };
