// Die Schule von außen, nur für das Startbild: ein Bild aus dem Drohnenvideo der
// Schule, gezogen über seine Tiefe. Von genau dem Standort der Drohne aus sieht man
// das unveränderte Bild; fliegt die Kamera los, verschiebt sich Nahes stärker als
// Fernes, und es wirkt räumlich. Bild und Tiefe macht werkzeuge/schulbild.py, dort
// sind auch Personen herausgenommen und Bildfehler behoben.
// Was man von innen durch die Fenster sieht, steht dagegen in draussen.js.
import * as THREE from 'three';
import { bild } from './material.js';

// Kamera des Bildes wie in werkzeuge/schulbild.py: Ort, Blickrichtung, rechts, oben, Brennweite bei 1920 × 1080
const V3 = (...p) => new THREE.Vector3(...p), ORT = V3(20.94, 15.907, -51.185), VOR = V3(.02093, -.36646, .9302), RECHTS = V3(-.99976, -.00195, .02173), OBEN = V3(.00615, .93043, .36641), F = 1464.75, HALB = 540 / F;
const NEBEN = 150; // so viele Spalten setzen das Bild links gespiegelt fort; dort liegt am Rechner die dunkle Textfläche
const ZIEL = V3(17, -5, 0).sub(ORT).normalize(), ANFLUG = 16000, WEITE = 4.8, RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gruppe = null, seit = null, bereit = false, frei = false;
export const gleite = () => { frei = true; }; // Der Anflug beginnt erst, wenn im Hintergrund nichts mehr zu tun ist. So bleibt er ruhig

async function tiefe(pfad) { // Kehrwert der Tiefe als 16-Bit-Zahl: obere Bildhälfte hohes, untere niedriges Byte
  const i = new Image(); i.src = pfad; await i.decode(); const b = i.width, h = i.height / 2, c = document.createElement('canvas'); c.width = b; c.height = 2 * h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, b, 2 * h).data, w = new Float32Array(b * h);
  for (let k = 0; k < w.length; k++) w[k] = 65535 / .05 / Math.max(1, d[k * 4] * 256 + d[(k + w.length) * 4]); return { b, h, w };
}
export async function baueSchulansicht(ziel) {
  gruppe = ziel; const map = bild('assets/bilder/schule.webp', { spiegeln: true }); let T; try { T = await tiefe('assets/bilder/schule-tiefe.png'); } catch { console.warn('Tiefe der Schulansicht fehlt'); return; } if (!gruppe) { map.dispose(); return; }
  const { b, h, w } = T, n = b + NEBEN, p = new Float32Array(n * h * 3), uv = new Float32Array(n * h * 2), e = new Uint32Array((n - 1) * (h - 1) * 6), q = V3(); let k = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { const s = i - NEBEN, t = w[j * b + Math.abs(s)], x = s / (b - 1), y = j / (h - 1), o = j * n + i; q.copy(ORT).addScaledVector(VOR, t).addScaledVector(RECHTS, t * (x * 1920 - 960) / F).addScaledVector(OBEN, t * (540 - y * 1080) / F).toArray(p, o * 3); uv[o * 2] = x; uv[o * 2 + 1] = 1 - y; if (i < n - 1 && j < h - 1) { e.set([o, o + n, o + 1, o + 1, o + n, o + n + 1], k); k += 6; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(e, 1)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.name = 'Schulansicht'; m.frustumCulled = false; ziel.add(m); bereit = true;
}
// Beginnt am Standort der Drohne und gleitet auf den Eingang zu. Das Bild füllt das Fenster immer aus; im Querformat steht die Schule rechts neben der Überschrift, sehr breite Fenster schneiden vor allem unten ab
export function blickVonAussen(k, t) {
  if (bereit && frei) seit ??= t; const a = innerWidth / innerHeight, hoch = Math.min(1, 16 / 9 / a), breit = hoch * a * 9 / 16, mitte = a >= 1 ? .445 - .1 * breit : .5, x = RUHIG ? 1 : seit === null ? 0 : Math.min(1, (t - seit) / ANFLUG), e = 1 - (1 - x) ** 3;
  k.near = 1; k.far = 4000; k.fov = Math.atan(HALB * hoch) * 360 / Math.PI; k.up.copy(OBEN); k.position.copy(ORT).addScaledVector(ZIEL, WEITE * e); k.lookAt(k.position.x + VOR.x, k.position.y + VOR.y, k.position.z + VOR.z); k.up.set(0, 1, 0);
  k.setViewOffset(innerWidth, innerHeight, (mitte - .5) / breit * innerWidth, -.4 * (1 / hoch - 1) * innerHeight, innerWidth, innerHeight); return x < 1;
}
// Nach dem Start wird die Außenansicht nicht mehr gebraucht: Speicher freigeben, Kamera zurückstellen
export function verlasseAussen(k, nah, fern) { k.clearViewOffset(); k.near = nah; k.far = fern; if (!gruppe) return; gruppe.traverse(n => { if (!n.isMesh) return; n.geometry.dispose(); n.material.map?.dispose(); n.material.dispose(); }); gruppe.removeFromParent(); gruppe = null; }
