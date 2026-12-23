// Influenzmaschine (Wimshurst) in Betrieb: Umbaustufe 1 von „influenz“ lässt die
// Scheiben und die Kurbel weg, hier kommen sie drehbar dazu. Sie laufen gegenläufig,
// und wenn genug Ladung getrennt ist, springt zwischen den Kugeln ein Funke über.
import * as THREE from 'three';
import { Sammler } from './bau.js';
import { mat } from './material.js';
import { INFLUENZ } from './nachbau.js';
import { teile } from './lehrmittel.js';
import { GERAEUSCH as Ton } from './ton.js';

let liste = null, app = null; const laeuft = new Map(); // Lehrmittel -> laufendes Werk
export const richteInfluenzEin = a => { app = a; };
function werk(t) {
  const g = new THREE.Group(), teil = (f, x, y, z) => { const s = new Sammler(t.licht), G = new THREE.Group(); f(s); s.fertig(G, n => mat(n + '~', t.licht)); G.position.set(x, y, z); g.add(G); return G; };
  const scheiben = [-1, 1].map(v => teil(s => INFLUENZ.scheibe(s, v), 0, INFLUENZ.y, 0)), kurbel = teil(INFLUENZ.kurbel, 0, .075, 0); g.position.set(-t.mitte[0], 0, -t.mitte[1]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 10), 3)); const k = []; for (let i = 0; i < 9; i++) k.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); geo.setIndex(k);
  const blitz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: THREE.DoubleSide, transparent: true, depthWrite: false })); blitz.frustumCulled = false; blitz.visible = false; blitz.renderOrder = 6;
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), v = q.createRadialGradient(32, 32, 1, 32, 32, 32); v.addColorStop(0, 'rgba(120,80,255,.95)'); v.addColorStop(.35, 'rgba(125,95,255,.55)'); v.addColorStop(1, 'rgba(140,120,255,0)'); // kein additives Licht: Vor hellen Wänden bliebe sonst nur ein weißer Fleck 
  q.fillStyle = v; q.fillRect(0, 0, 64, 64);
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); schein.position.set(0, INFLUENZ.funke[1], INFLUENZ.funke[2]); schein.scale.set(.085, .05, 1); schein.renderOrder = 5; schein.visible = false; g.add(blitz, schein); t.koerper.add(g);
  return { g, k: t.koerper, licht: t.licht, scheiben, kurbel, blitz, schein, w: 0, tempo: 0, ladung: 0, an: 0 };
}
function zuenden(L) { // gezackte Bahn von Kugel zu Kugel, zur Betrachterin gedreht ist sie dünn genug
  const p = L.blitz.geometry.attributes.position, [X, Y, Z] = INFLUENZ.funke; for (let i = 0; i < 10; i++) { const u = i / 9, a = i && i < 9 ? 1 : 0, y = Y + .006 * Math.sin(u * Math.PI) + a * (Math.random() - .5) * .011, z = Z + a * (Math.random() - .5) * .009; p.setXYZ(2 * i, -X + 2 * X * u, y + .0011, z); p.setXYZ(2 * i + 1, -X + 2 * X * u, y - .0011, z); } p.needsUpdate = true; L.an = .075; L.ladung = 0;
}
export function influenzSchritt(dt) {
  liste ||= teile.filter(t => t.modell === 'influenz'); let bewegt = false;
  for (const t of liste) {
    let L = laeuft.get(t); const an = t.draussen && t.koerper && t.stufe === 1; if (L && (!an || L.k !== t.koerper || L.licht !== t.licht)) { const w = L.w, v = L.tempo; L.g.traverse(o => o.geometry?.dispose()); L.g.removeFromParent(); laeuft.delete(t); L = null; if (an) { laeuft.set(t, L = werk(t)); L.w = w; L.tempo = v; } } if (!an) continue; if (!L) laeuft.set(t, L = werk(t));
    L.tempo += (9 - L.tempo) * Math.min(1, dt * 1.1); L.w += L.tempo * dt; L.scheiben[0].rotation.z = L.w; L.scheiben[1].rotation.z = -L.w; L.kurbel.rotation.z = L.w * .45; const inHand = L.k.children.find(n => n.isMesh && n.name)?.layers.mask ?? 1; L.g.traverse(n => { n.layers.mask = inHand; if (n.isMesh && n !== L.blitz && inHand !== L.ebene) n.renderOrder = inHand > 1 ? 999 : 0; });
    L.ebene = inHand; L.ladung += dt * (L.tempo > 6 ? 1 : 0) * (.7 + .6 * Math.random()); if (L.ladung > .95) { zuenden(L); const k = app.kamera.position, d = L.k.getWorldPosition(new THREE.Vector3()).distanceTo(k); if (d < 5) Ton.funke(0, 1 / (1 + d * d * .3)); } L.an -= dt; const da = L.an > 0 && Math.random() > .12; L.blitz.visible = L.schein.visible = da; bewegt = true;
  }
  return bewegt;
}
