// Raumsonden: Beim Start (und nach dem Umschalten des Lichts) wird ein Raum
// rundum aufgenommen. Das Bild spiegelt sich danach in Möbeln, Boden und Glas.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { setzeSonde, sondenOrt, merkeSondenlicht } from './material.js';
import { gruppen } from './bau.js';
import { spaeter } from './leerlauf.js';

let pm; const ziele = {}, NACHBARN = { FLUR: ['GANGS', 'GANGO', 'TREPPE'], GANGS: ['FLUR', 'GANGO', 'TREPPE'], GANGO: ['FLUR', 'TREPPE', 'GANGS'], TREPPE: ['FLUR', 'GANGO'], WC: ['GANGS'] };
export function nimmSondeAuf(renderer, welt, n) { // auch später, wenn im Raum das Licht umgeschaltet wurde
  pm ||= new THREE.PMREMGenerator(renderer); const namen = Object.keys(RAEUME), sichtbar = namen.map(n => gruppen[n]?.visible), pano = welt.getObjectByName('Panorama').material, alt = renderer.toneMapping;
  const tagesfarbe = pano.color.clone(); pano.color.multiplyScalar(2.6); renderer.toneMapping = THREE.NoToneMapping; // Himmel ist heller, als ein Foto zeigen kann
  const ziel = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), nah = NACHBARN[n] || [];
  for (const m of namen) if (gruppen[m]) gruppen[m].visible = m === n || nah.includes(m);
  const k = new THREE.CubeCamera(.05, 400, ziel); k.position.copy(sondenOrt(n)); welt.add(k); k.update(renderer, welt); welt.remove(k);
  const neu = !ziele[n]; ziele[n] = pm.fromCubemap(ziel.texture, ziele[n] || null); if (neu) setzeSonde(n, ziele[n].texture); merkeSondenlicht(n); ziel.dispose();
  pano.color.copy(tagesfarbe); namen.forEach((n, i) => { if (gruppen[n]) gruppen[n].visible = sichtbar[i]; }); renderer.toneMapping = alt;
}
// Vor dem Start nur die Räume, die man gleich sieht; die übrigen Aufnahmen folgen danach in Ruhe
export async function nimmSondenAuf(renderer, welt, zuerst, fortschritt = () => {}) {
  const namen = Object.keys(RAEUME), jetzt = namen.filter(n => zuerst.includes(n)); for (const n of namen) if (!jetzt.includes(n)) spaeter(() => { if (!ziele[n]) nimmSondeAuf(renderer, welt, n); }, { vorrang: 0 });
  for (const [i, n] of jetzt.entries()) { nimmSondeAuf(renderer, welt, n); fortschritt((i + 1) / jetzt.length); await new Promise(ok => setTimeout(ok)); }
}
// Leere Rundumbilder als Platzhalter: So braucht jedes Material von Anfang an nur eine Fassung seines Shaders. Dann alle Shader
// auf einmal in Auftrag geben, einmal für die Raumaufnahmen und einmal für den Bildschirm: Die Grafikkarte übersetzt sie nebeneinander
export function uebersetze(renderer, welt, kamera) {
  pm ||= new THREE.PMREMGenerator(renderer); const leer = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), t = pm.fromCubemap(leer.texture).texture; for (const n in RAEUME) if (!ziele[n]) setzeSonde(n, t);
  const alt = renderer.toneMapping, fertig = renderer.compileAsync(welt, kamera); renderer.setRenderTarget(leer, 0); renderer.toneMapping = THREE.NoToneMapping; const probe = renderer.compileAsync(welt, kamera);
  renderer.setRenderTarget(null); renderer.toneMapping = alt; return Promise.all([fertig, probe]);
}
