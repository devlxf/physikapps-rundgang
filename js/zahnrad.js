// Zahnräder für die virtuellen Experimente (getriebe.js, fahrradteile.js): Stirnrad, Innenverzahnung, Zahnstange,
// Kegelrad und Schnecke. Modul m = Teilkreisdurchmesser durch Zähnezahl. Achse ist z, das Rad liegt von z = 0 bis z = b.
import * as THREE from 'three';

const { PI, sin, cos, atan, round, max } = Math, TAU = 2 * PI;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_getriebe.mjs benutzt)
export const teilkreis = (z, m) => z * m / 2;                          // Radius
export const abstand = (z1, z2, m) => (z1 + z2) * m / 2;               // Achsabstand zweier Stirnräder
// Rad a (z1 Zähne) steht unter dem Winkel phi, Rad b (z2 Zähne) liegt in Richtung th daneben. So muss b stehen, damit ein Zahn in eine Lücke greift
export const eingriff = (phi, z1, z2, th = 0) => th + PI - PI / z2 + (th - phi) * z1 / z2;
// Das Gleiche für ein Rad mit Innenverzahnung außen herum: Es dreht sich in derselben Richtung. Beim Winkel 0 zeigt dort eine Lücke in Richtung x
export const innen = (phi, z1, z2, th = 0) => th - (th - phi) * z1 / z2;
// Umriss des Rads: je Zahn sechs Punkte, Kopfhöhe m, Fußtiefe 1,2 m. Ein Zahn zeigt in Richtung x
export function umriss(z, m, kopf = 1, fuss = 1.2) {
  const r = z * m / 2, p = []; for (let i = 0; i < z; i++) { const a = i * TAU / z, t = PI / 2 / z; for (const [w, q] of [[-1.55, r - fuss * m], [-1, r - m * .02], [-.48, r + kopf * m], [.48, r + kopf * m], [1, r - m * .02], [1.55, r - fuss * m]]) p.push([q * cos(a + w * t), q * sin(a + w * t)]); } return p;
}

// ---------------------------------------------------------------- Teile
const form = p => new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y))), loch = (r, x = 0, y = 0) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); return h; };
// speichen: Anzahl runder Aussparungen; bohrung: Radius in der Mitte
export function stirnrad(z, m, b, { bohrung = .01, speichen = 0 } = {}) {
  const f = form(umriss(z, m)), r = teilkreis(z, m) - 1.2 * m; f.holes.push(loch(bohrung)); if (speichen) { const rm = (r + bohrung) * .54, q = Math.min((r - bohrung) * .28, rm * sin(PI / speichen) * .78); for (let i = 0; i < speichen; i++) f.holes.push(loch(q, rm * cos((i + .5) * TAU / speichen), rm * sin((i + .5) * TAU / speichen))); }
  return new THREE.ExtrudeGeometry(f, { depth: b, bevelEnabled: false, curveSegments: 20 });
}
// Ring mit Zähnen nach innen, aussen: äußerer Radius
export function zahnring(z, m, b, aussen) {
  const f = new THREE.Shape(); f.absarc(0, 0, aussen, 0, TAU, false); f.holes.push(new THREE.Path(umriss(z, m, 1.2, 1).reverse().map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ExtrudeGeometry(f, { depth: b, bevelEnabled: false, curveSegments: 72 });
}
// Zahnstange längs x, Teillinie y = 0, Zähne nach oben. Bei x = 0 ist eine Lücke
export function zahnstange(n, m, b, hoch) {
  const t = PI * m, p = [[-n * t / 2, -hoch], [-n * t / 2, -1.2 * m]]; for (let i = 0; i < n; i++) { const x = (i - n / 2 + .5) * t; for (const [u, v] of [[-.39, -1.2], [-.25, 0], [-.12, 1], [.12, 1], [.25, 0], [.39, -1.2]]) p.push([x + u * t, v * m]); } p.push([n * t / 2, -1.2 * m], [n * t / 2, -hoch]); const g = form(p); return new THREE.ExtrudeGeometry(g, { depth: b, bevelEnabled: false }).translate(n % 2 ? t / 2 : 0, 0, 0);
}
// Kegelrad: Die Spitze des Kegels liegt im Ursprung, die große Stirnfläche bei z = -r2 (Teilkreis des Gegenrads)
export function kegelrad(z, m, r2, breite = .3, bohrung = .01) {
  const g = stirnrad(z, m, 1, { bohrung: bohrung }), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - breite * p.getZ(i), q = Math.hypot(p.getX(i), p.getY(i)) < bohrung * 1.01 ? 1 : k; p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, -r2 * k); } g.computeVertexNormals(); return g;
}
// Eingängige Schnecke längs x: Gewinde als Wulst auf einer Walze, Steigung gleich einer Zahnteilung
export function schnecke(r, m, lang, hand = 1) {
  const t = PI * m, n = round(lang / t), p = [], ix = [], S = 26, Q = [[-.39, -1.2], [-.25, 0], [-.12, 1], [.12, 1], [.25, 0], [.39, -1.2]], N = n * S; for (let i = 0; i <= N; i++) { const w = i / S * TAU, x = (i / S - n / 2) * t, ende = Math.min(1, i / S * 2, (N - i) / S * 2); for (const [u, v] of Q) { const R = r + (v < 0 ? -1.2 : -1.2 + (v + 1.2) * ende) * m; p.push(x + u * t, R * cos(w * hand), R * sin(w * hand)); } if (i < N) for (let j = 0; j < Q.length - 1; j++) { const a = i * Q.length + j, c = a + Q.length; hand > 0 ? ix.push(a, a + 1, c, a + 1, c + 1, c) : ix.push(a, c, a + 1, a + 1, c, c + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(p.map(() => 0).slice(0, p.length / 3 * 2), 2)); g.setIndex(ix); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}
