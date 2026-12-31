// Glühende Metallspritzer: fliegen auseinander, werden von der Luft gebremst, fallen und springen auf der Tischplatte (y = 0) noch einmal hoch
import * as THREE from 'three';
const { random, cos, sin, sqrt, exp, min, max, hypot, PI } = Math;
export function funkenregen(ziel, kamera, n = 340, dick = .0015) { // jeder Funke ist ein schmales Dreieck: vorn breit und heiß, hinten spitz; es zeigt immer zur Kamera
  const ort = new Float32Array(n * 9), farbe = new Float32Array(n * 9), geo = new THREE.BufferGeometry(), auge = new THREE.Vector3(); geo.setAttribute('position', new THREE.BufferAttribute(ort, 3)); geo.setAttribute('color', new THREE.BufferAttribute(farbe, 3));
  const netz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); netz.frustumCulled = false; netz.raycast = () => {}; netz.renderOrder = 6; netz.visible = false; ziel.add(netz);
  const teile = Array.from({ length: n }, () => ({ p: [0, 0, 0], v: [0, 0, 0], t: 0, d: 1 })); let laeuft = false;
  return {
    // kraft 0…1: wie viele Spritzer, wie schnell
    los([x, y, z], kraft) {
      laeuft = netz.visible = true;
      teile.forEach((f, i) => {
        if (i > n * (.12 + .88 * kraft)) { f.t = 0; return; } const a = random() * 2 * PI, h = -.45 + 1.45 * random(), q = sqrt(max(0, 1 - h * h)), v = (1.2 + 7.5 * random() ** 1.7) * (.45 + .55 * kraft);
        f.p = [x, y, z]; f.v = [cos(a) * q * v, h * v, sin(a) * q * v]; f.d = f.t = .18 + .85 * random() ** 2.4;
      });
    },
    // true, solange noch etwas fliegt
    schritt(dt) {
      if (!laeuft) return false; laeuft = false; ziel.worldToLocal(auge.copy(kamera.position)); const bremse = exp(-5.5 * dt);
      teile.forEach((f, i) => {
        const j = i * 9; if (f.t <= 0) { ort.fill(0, j, j + 9); return; } laeuft = true; f.t -= dt; for (const c of [0, 1, 2]) f.v[c] *= bremse; f.v[1] -= 9.81 * dt; for (const c of [0, 1, 2]) f.p[c] += f.v[c] * dt;
        if (f.p[1] < .002 && f.v[1] < 0) { f.p[1] = .002; f.v[1] *= -.35; f.v[0] *= .6; f.v[2] *= .6; }
        const q = max(0, f.t / f.d), [x, y, z] = f.p, [a, b, c] = f.v, s = .014 + .004 / (.3 + hypot(a, b, c)), u = auge.x - x, v = auge.y - y, w = auge.z - z;
        let X = b * w - c * v, Y = c * u - a * w, Z = a * v - b * u; const k = dick * min(1, .25 + 1.6 * q) / (hypot(X, Y, Z) || 1); X *= k; Y *= k; Z *= k;
        ort.set([x + X, y + Y, z + Z, x - X, y - Y, z - Z, x - a * s, max(.001, y - b * s), z - c * s], j);
        const F = [1, .38 + .56 * q, .06 + .62 * q ** 3]; farbe.set([...F, ...F, 1, .36, .05], j); // auch vor heller Wand noch als Glut zu erkennen
      });
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; netz.visible = laeuft; return true;
    }
  };
}
