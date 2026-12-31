// Bodenspiegelung: Die Szene wird aus der am Fußboden gespiegelten Kamera
// noch einmal in halber Auflösung gezeichnet; das Bodenmaterial liest das
// Ergebnis mit etwas Unschärfe, wie gebohnertes Linoleum.
import * as THREE from 'three';

export const bodenspiegel = { bild: { value: null }, matrix: { value: new THREE.Matrix4() }, an: { value: 0 } };
let ziel = null; const spiegelkamera = new THREE.PerspectiveCamera(), ort = new THREE.Vector3(), blick = new THREE.Vector3(), ebene = new THREE.Plane(), klar = new THREE.Vector4(), q = new THREE.Vector4();
export function spiegelGroesse(b, h) {
  if (!ziel) { ziel = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 }); bodenspiegel.bild.value = ziel.texture; }
  ziel.setSize(Math.max(16, b >> 1), Math.max(16, h >> 1));
}
export function zeichneSpiegel(renderer, welt, kamera, pano, zu = false) {
  const v = spiegelkamera; ort.setFromMatrixPosition(kamera.matrixWorld); blick.set(0, 0, -1).applyQuaternion(kamera.quaternion);
  v.position.set(ort.x, -ort.y, ort.z);
  // gespiegelte Kamera: Ort und Blick an y = 0 spiegeln, Oben-Vektor ebenso
  const oben = new THREE.Vector3(0, 1, 0).applyQuaternion(kamera.quaternion); oben.y *= -1; v.up.copy(oben); v.lookAt(ort.x + blick.x, -ort.y - blick.y, ort.z + blick.z); v.updateMatrixWorld(); v.projectionMatrix.copy(kamera.projectionMatrix);
  bodenspiegel.matrix.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  // alles, was tiefer als 60 cm unter dem Boden liegt, abschneiden; so weit reichen die Wände
  // hinab (bau.js, Schürze), damit die Unschärfe am Wandfuß nicht ins Freie greift (schiefe vordere Schnittebene nach Lengyel)
  ebene.set(new THREE.Vector3(0, 1, 0), .6).applyMatrix4(v.matrixWorldInverse); klar.set(ebene.normal.x, ebene.normal.y, ebene.normal.z, ebene.constant); const P = v.projectionMatrix.elements;
  q.set((Math.sign(klar.x) + P[8]) / P[0], (Math.sign(klar.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); klar.multiplyScalar(2 / klar.dot(q)); P[2] = klar.x; P[6] = klar.y; P[10] = klar.z + 1 - .003; P[14] = klar.w;
  const an = bodenspiegel.an.value; bodenspiegel.an.value = 0; bodenspiegel.bild.value = null; const tagesfarbe = pano.color.clone(); pano.color.multiplyScalar(2.2); pano.visible = !zu; const h = welt.background; welt.background = null; renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(ziel); renderer.clear(); renderer.render(welt, v); renderer.setRenderTarget(null); welt.background = h; pano.color.copy(tagesfarbe); pano.visible = true; bodenspiegel.an.value = an; bodenspiegel.bild.value = ziel.texture;
}
