// Grelle Blitze, Druckwelle, Rauch, Feuerball und fliegende Trümmer: für den Knall des Leistungskondensators (kapazitaetsversuche.js)
// und die Großversuche. Alles ist Bild und Ton, gerechnet wird in den Versuchen.
import * as THREE from 'three';
import { leinwand } from './material.js';

const { PI, random, sin, cos, sqrt, min, max, exp } = Math;
export const ruhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---------------------------------------------------------------- Kamera rütteln: main.js verschiebt sie nur für dieses eine Bild
let ruck = 0; const weg = new THREE.Vector3();
export const ruettle = k => { if (!ruhig()) ruck = max(ruck, k); };
export function vorBild(kamera, dt) { weg.set(0, 0, 0); if (ruck < .0006) { ruck = 0; return false; } weg.set(random() - .5, random() - .5, random() - .5).multiplyScalar(ruck * .09); kamera.position.add(weg); kamera.updateMatrixWorld(); ruck *= exp(-5.5 * dt); return true; }
export function nachBild(kamera) { if (weg.lengthSq()) { kamera.position.sub(weg); kamera.updateMatrixWorld(); } }
// ---------------------------------------------------------------- Das Auge wird geblendet: erst alles weiß, danach das dunkle Nachbild an derselben Stelle
let schicht = null, lauf = 0;
export function blende(kraft, x = .5, y = .5, farbe = '238,244,255') {
  if (typeof document === 'undefined') return; const k = ruhig() ? min(.3, kraft) : min(1, kraft);
  if (!schicht) { schicht = document.createElement('div'); schicht.ariaHidden = 'true'; Object.assign(schicht.style, { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 4 }); document.body.append(schicht); }
  const X = (x * 100).toFixed(1) + '%', Y = (y * 100).toFixed(1) + '%', t0 = performance.now(), nr = ++lauf, halt = .05 + .11 * k, ab = .25 + .5 * k;
  const bild = () => {
    if (nr !== lauf) return; const t = (performance.now() - t0) / 1000, hell = k * (t < halt ? 1 : exp(-(t - halt) / (ab * .36))), nach = k * .55 * max(0, min(1, (t - halt) * 2.4)) * exp(-max(0, t - .5) / 1.1), R = 24 + 26 * k;
    schicht.style.background = `radial-gradient(circle at ${X} ${Y}, rgba(255,255,255,${min(1, hell * 1.5)}) 0, rgba(${farbe},${hell}) ${R + 30 * hell}%, rgba(${farbe},${hell * .82}) 100%), radial-gradient(circle at ${X} ${Y}, rgba(52,20,84,${nach}) 0, rgba(38,70,40,${nach * .6}) ${R * .32}%, rgba(20,30,40,0) ${R * .62}%)`;
    if (t < 4 && (hell > .004 || nach > .01 || t < .6)) requestAnimationFrame(bild); else schicht.style.background = 'none';
  }; bild();
}
// Wo ein Punkt im Raum auf dem Bildschirm liegt, als Anteil von links oben
export const bildort = (p, kamera) => { const q = p.clone().project(kamera); return q.z > 1 ? [.5, .5] : [min(1, max(0, q.x / 2 + .5)), min(1, max(0, .5 - q.y / 2))]; };
// ---------------------------------------------------------------- Rauch und Feuer aus weichen Flecken
let flocke = null, glutfleck = null;
const wolke = () => flocke ||= (() => { const l = leinwand(128, 128, g => { for (let i = 0; i < 46; i++) { const w = random() * 2 * PI, r = 34 * sqrt(random()), x = 64 + r * cos(w), y = 64 + r * sin(w), R = 12 + 16 * random(), v = g.createRadialGradient(x, y, 0, x, y, R); v.addColorStop(0, 'rgba(255,255,255,.17)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); } }); return l.isTexture ? l : Object.assign(new THREE.CanvasTexture(l), { colorSpace: THREE.SRGBColorSpace }); })();
const glut = () => glutfleck ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.35, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace }); })();
// n Flecken; los(ort, { zahl, tempo, auf, dauer, r, farbe, streu }) stößt einige davon aus. feuer: leuchtet
export function schwaden(ziel, n = 40, feuer = false) {
  const teile = Array.from({ length: n }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: feuer ? glut() : wolke(), transparent: true, depthWrite: false, toneMapped: false, blending: feuer ? THREE.AdditiveBlending : THREE.NormalBlending })); m.visible = false; m.raycast = () => {}; m.renderOrder = feuer ? 7 : 5; ziel.add(m); return { m, t: 0, d: 1, v: [0, 0, 0], r: .1, a: .5 }; }); let naechster = 0, laeuft = false;
  return {
    los([x, y, z], { zahl = 1, tempo = .5, auf = .3, dauer = 2, r = .06, wachse = 3, farbe = '#8d9297', streu = .01, deckt = .5, richtung = [0, 0, 0], steigt = .25 } = {}) {
      laeuft = true; for (let i = 0; i < zahl; i++) { const q = teile[naechster = (naechster + 1) % n], w = random() * 2 * PI, h = random() * 2 - 1, u = sqrt(1 - h * h), v = tempo * (.25 + .75 * random()); q.t = 0; q.d = dauer * (.6 + .6 * random()); q.r = r * (.7 + .6 * random()); q.w = wachse; q.a = deckt; q.s = steigt; q.v = [cos(w) * u * v + richtung[0], h * v + auf * random() + richtung[1], sin(w) * u * v + richtung[2]]; q.m.position.set(x + (random() - .5) * streu, y + (random() - .5) * streu, z + (random() - .5) * streu); q.m.material.color.set(Array.isArray(farbe) ? farbe[Math.floor(random() * farbe.length)] : farbe); q.m.material.rotation = random() * 6; q.m.visible = true; q.m.scale.setScalar(q.r); q.m.material.opacity = 0; }
    },
    schritt(dt) { if (!laeuft) return false; laeuft = false; const b = exp(-2.2 * dt); for (const q of teile) { if (!q.m.visible) continue; q.t += dt; const u = q.t / q.d; if (u >= 1) { q.m.visible = false; continue; } laeuft = true; q.v = q.v.map(v => v * b); q.v[1] += q.s * dt; q.m.position.x += q.v[0] * dt; q.m.position.y += q.v[1] * dt; q.m.position.z += q.v[2] * dt; q.m.scale.setScalar(q.r * (1 + q.w * sqrt(u))); q.m.material.opacity = q.a * min(1, u * 14) * (1 - u) ** (feuer ? 1.6 : 1.1); } return laeuft; },
    aus() { for (const q of teile) q.m.visible = false; laeuft = false; }
  };
}
// Kugel aus verdichteter Luft, die sich rasend schnell ausbreitet. Gezeigt in starker Zeitlupe
export function druckwelle(ziel) {
  const stoff = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying float r; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); r = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float r; uniform float k; void main(){ gl_FragColor = vec4(vec3(.82,.9,1.) * pow(r, 5.) * k, 1.); }' });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), stoff); m.visible = false; m.raycast = () => {}; m.renderOrder = 6; ziel.add(m); let t = 9, R = 1;
  return { los([x, y, z], weite = 1.2) { m.position.set(x, y, z); R = weite; t = 0; }, schritt(dt) { if (t > .5) { m.visible = false; return false; } t += dt; m.visible = true; m.scale.setScalar(.03 + R * min(1, t / .5)); stoff.uniforms.k.value = .8 * (1 - min(1, t / .5)) ** 1.5; return true; } };
}
// Körper, die geworfen werden, sich drehen, aufschlagen und liegen bleiben. boden(x, z): Höhe der Fläche darunter
export function truemmer(boden = () => 0) {
  const l = []; let laeuft = false;
  return {
    wirf(m, ort, tempo, drall = [0, 0, 0], { dicke = .004, prall = .3, luft = .2 } = {}) { m.position.set(...ort); m.visible = true; const q = { m, v: [...tempo], w: [...drall], dicke, prall, luft, liegt: false }, i = l.findIndex(o => o.m === m); if (i < 0) l.push(q); else l[i] = q; laeuft = true; },
    schritt(dt, auf = null) {
      if (!laeuft) return false; laeuft = false; for (const q of l) {
        if (q.liegt) continue; laeuft = true; const p = q.m.position, b = exp(-q.luft * dt); q.v[1] -= 9.81 * dt; q.v = q.v.map(v => v * b); p.x += q.v[0] * dt; p.y += q.v[1] * dt; p.z += q.v[2] * dt; q.m.rotation.x += q.w[0] * dt; q.m.rotation.y += q.w[1] * dt; q.m.rotation.z += q.w[2] * dt;
        const h = boden(p.x, p.z) + q.dicke; if (p.y < h && q.v[1] < 0) { if (q.v[1] < -1) auf?.(-q.v[1], q.m); p.y = h; q.v = [q.v[0] * .5, -q.v[1] * q.prall, q.v[2] * .5]; q.w = q.w.map(w => w * .35); q.m.rotation.x *= .6; q.m.rotation.z *= .6; if (q.v[1] < .25) { q.liegt = true; q.m.rotation.x = q.m.rotation.z = 0; } }
      } return laeuft;
    },
    weg() { for (const q of l) q.m.visible = false; l.length = 0; laeuft = false; }
  };
}
