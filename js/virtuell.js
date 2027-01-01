// Gemeinsames der virtuellen Experimente (getriebe.js, standsicherheit.js, fahrrad.js): Sie zeigen Dinge, die es in der Sammlung
// nicht gibt, und erscheinen nur, solange sie aus der Versuchsliste gewählt sind. Damit man sie nicht mit echten Geräten
// verwechselt, stehen sie vorn in A314 auf einer dunklen Platte mit leuchtendem Rand.
import * as THREE from 'three';
import { leinwand, neueMaterialien, texturMat } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, schrift, seiten } from './nachbau.js';
import { Bodenplatz } from './bodenplatz.js';

const { PI, max, hypot, atan2 } = Math;
export const FARBEN = { gelb: '#FDC300', cyan: '#56B7E0', gruen: '#48AE83', blau: '#3E57A3', rot: '#E94362', grund: '#17203a' };
neueMaterialien({
  vgrund: { color: '#1c2747', roughness: .6 }, vgelb: { color: FARBEN.gelb, roughness: .42 }, vcyan: { color: FARBEN.cyan, roughness: .42 }, vgruen: { color: FARBEN.gruen, roughness: .42 }, vblau: { color: FARBEN.blau, roughness: .42 }, vrot: { color: FARBEN.rot, roughness: .45 }, vgrau: { color: '#AEB5AF', roughness: .45 }, vhell: { color: '#E3E3E3', roughness: .5 },
  vwand: { color: '#8795a3', roughness: .85 }, vsand: { color: '#b9a37a', roughness: .95 }, vstroh: { color: '#d9b64a', roughness: .95 },
  vrand: { color: '#0d2c3a', emissive: FARBEN.cyan, emissiveIntensity: .9, roughness: .5 },
  vschild: { map: () => leinwand(1024, 72, (g, b, h) => { g.fillStyle = '#1c2747'; g.fillRect(0, 0, b, h); schrift(g, 'VIRTUELLES EXPERIMENT', b / 2, h / 2 + 3, 44, FARBEN.cyan, 800); }), roughness: .6 },
});
export const PLATTE = .022;
// Platte b × t mit Leuchtrand, oben bei y = PLATTE. Die Schrift liegt vorn flach auf
export function platte(s, b, t) { s.kasten('vgrund', b, PLATTE - .006, t, 0, .006 + (PLATTE - .006) / 2, 0).kasten('vrand', b + .012, .006, t + .012, 0, .008, 0); bild(s, 'vschild', .78, .055, 0, PLATTE + .0006, t / 2 - .05, -PI / 2); return s; }
// Beschriftung, die sich während des Versuchs ändert: male(g, b, h) zeichnet sie neu
export function tafelbild(ziel, raum, [b, h], [x, y, z], px = 900) {
  const tex = leinwand(px, Math.round(px * h / b), () => {}), g = tex.image.getContext('2d'), n = new THREE.Mesh(new THREE.PlaneGeometry(b, h), texturMat(tex, raum, { roughness: .6, transparent: true })); n.position.set(x, y, z); n.raycast = () => {}; n.renderOrder = 2; ziel.add(n);
  return { netz: n, male(fn) { g.clearRect(0, 0, tex.image.width, tex.image.height); fn(g, tex.image.width, tex.image.height); tex.needsUpdate = true; } };
}
// Kraftpfeil: (an, x, y, dx, dy, z) setzt ihn. Armbau: Hebelarm als Maßlinie zwischen zwei Punkten
export const pfeilbau = (W, farbe, ziel) => { const g = new THREE.Group(); ziel.add(g); const schaft = W.gruppe(s => s.zyl(farbe, .0055, 1, 0, .5, 0, { n: 14 }), 0, 0, 0, g), spitze = W.gruppe(s => s.zyl(farbe, .016, .042, 0, .021, 0, { r2: .0005, n: 22 }), 0, 0, 0, g); return (an, x = 0, y = 0, dx = 0, dy = 0, z = 0) => { const l = hypot(dx, dy); g.visible = an && l > .012; if (!g.visible) return; g.position.set(x, y, z); g.rotation.z = atan2(dy, dx) - PI / 2; schaft.scale.set(1, max(.001, l - .04), 1); spitze.position.y = max(0, l - .042); }; };
export const armbau = (W, farbe, ziel) => { const g = new THREE.Group(); ziel.add(g); const m = W.gruppe(s => s.kasten(farbe, 1, .0045, .003, 0, 0, 0), 0, 0, 0, g), e = seiten.map(() => W.gruppe(s => s.kasten(farbe, .004, .026, .003, 0, 0, 0), 0, 0, 0, g)); return (an, x = 0, y = 0, X = 0, Y = 0, z = 0) => { const l = hypot(X - x, Y - y); g.visible = an && l > .004; if (!g.visible) return; g.position.set((x + X) / 2, (y + Y) / 2, z); g.rotation.z = atan2(Y - y, X - x); m.scale.x = l; e.forEach((n, i) => { n.position.x = seiten[i] * l / 2; }); }; };
// Auf schmalen Bildschirmen steht die Kamera weiter hinten und muss über die Schülertische schauen
export const steil = (b, hoch = .27) => innerWidth < 760 ? max(b, hoch) : b;
const ALLE = ['getriebe', 'standsicherheit', 'fahrrad'], NACHBARN = ['kugelwagen', 'gartenbahn', 'wurf', 'kugelwurf', 'bolzenwurf', 'gummipfeil', 'affenschuss', 'wasserwurf', 'wasserrakete', 'energiependel', 'induktion', 'galilei'];
export class Virtuell extends Bodenplatz {
  ort = { raum: 'A314', x: 6.25, z: 8.55, g: PI, stellen: [5.2, 5.75, 6.3, 6.85, 7.35].map(x => [x, 8.5]), radius: .34, nachbarn: [...NACHBARN, ...ALLE], nur: 'Die virtuellen Experimente stehen vorn in A314.', voll: 'Auf der freien Fläche rechts neben dem Pult steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  richte(app, key, name, kurz, mass, baue) { MODELLE['v' + key] = { baue, schatten: [.35] }; this.ort.nachbarn = this.ort.nachbarn.filter(n => n !== key); this.richteEin(app, { name, kurz, modell: 'v' + key, mass, teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); }
  geheHin() { this.app.steuerung.setze(this.ort.x, this.ort.z - 2.6, PI, -.06); this.app.unruhe(1500); }
}
