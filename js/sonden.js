// Raumsonden: Beim Start (und nach dem Umschalten des Lichts) wird ein Raum
// rundum aufgenommen. Das Bild spiegelt sich danach in Möbeln, Boden und Glas.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { setzeSonde, sondenOrt, merkeSondenlicht } from './material.js';
import { gruppen } from './bau.js';
import { draussenFuer } from './draussen.js';
import { spaeter, waermeRaum } from './leerlauf.js';

let pm; const ziele = {}, NACHBARN = { FLUR: ['GANGS', 'GANGO', 'TREPPE'], GANGS: ['FLUR', 'GANGO', 'TREPPE'], GANGO: ['FLUR', 'TREPPE', 'GANGS'], TREPPE: ['FLUR', 'GANGO'], WC: ['GANGS'] };
// Sechs Blicke in alle Richtungen, danach das unscharfe Rundumbild. Nach jedem Blick darf eine Pause kommen: Zwischen zwei Schritten ist die
// Szene wieder so, wie sie war. Vorher zeichnet waermeRaum alles einmal winzig klein, sonst dauert der erste Blick zu lange
function* aufnahme(renderer, welt, n) {
  pm ||= new THREE.PMREMGenerator(renderer); const namen = Object.keys(RAEUME), pano = welt.getObjectByName('Panorama').material, nah = NACHBARN[n] || [];
  const ziel = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), k = new THREE.CubeCamera(.05, 400, ziel); k.position.copy(sondenOrt(n));
  k.coordinateSystem = renderer.coordinateSystem; k.updateCoordinateSystem(); k.updateMatrixWorld(); ziel.texture.mipmapsAutoUpdate = false;
  for (const [i, blick] of k.children.entries()) {
    const sichtbar = namen.map(m => gruppen[m]?.visible), alt = renderer.toneMapping, tagesfarbe = pano.color.clone(), davor = renderer.getRenderTarget(), zurueck = draussenFuer(n);
    pano.color.multiplyScalar(2.6); renderer.toneMapping = THREE.NoToneMapping; for (const m of namen) if (gruppen[m]) gruppen[m].visible = m === n || nah.includes(m); // Himmel ist heller, als ein Foto zeigen kann
    if (i === 5) ziel.texture.mipmapsAutoUpdate = true;                    // verkleinerte Fassungen erst nach dem letzten Blick
    try { renderer.setRenderTarget(ziel, i); renderer.render(welt, blick); }
    finally { zurueck(); renderer.setRenderTarget(davor); pano.color.copy(tagesfarbe); namen.forEach((m, q) => { if (gruppen[m]) gruppen[m].visible = sichtbar[q]; }); renderer.toneMapping = alt; }
    yield;
  }
  const alt = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; const neu = !ziele[n]; ziele[n] = pm.fromCubemap(ziel.texture, ziele[n] || null); renderer.toneMapping = alt;
  if (neu) setzeSonde(n, ziele[n].texture); merkeSondenlicht(n); ziel.dispose();
}
export function nimmSondeAuf(renderer, welt, n) { for (const _ of aufnahme(renderer, welt, n)); }
// Wenn im Raum das Licht umgeschaltet wurde: dasselbe in Häppchen, je Raum höchstens ein Auftrag
const bestellt = new Set();
export function bestelleSonde(renderer, welt, n) { if (bestellt.has(n)) return; bestellt.add(n); spaeter(function* () { bestellt.delete(n); yield* aufnahme(renderer, welt, n); }, { vorrang: 0, schwer: true }); }
// Vor dem Start nur die Räume, die man gleich sieht; die übrigen Aufnahmen folgen danach in Ruhe
export async function nimmSondenAuf(renderer, welt, zuerst, fortschritt = () => {}) {
  const namen = Object.keys(RAEUME), jetzt = namen.filter(n => zuerst.includes(n));
  for (const [i, n] of jetzt.entries()) { nimmSondeAuf(renderer, welt, n); fortschritt((i + 1) / jetzt.length); await new Promise(ok => setTimeout(ok)); }
  for (const n of jetzt) spaeter(() => waermeRaum(renderer, gruppen[n]), { vorrang: -1, schwer: true });
  for (const n of namen) if (!jetzt.includes(n)) spaeter(function* () { yield* waermeRaum(renderer, gruppen[n]); if (!ziele[n]) yield* aufnahme(renderer, welt, n); }, { vorrang: 0, schwer: true });
}
// Leere Rundumbilder als Platzhalter: So braucht jedes Material von Anfang an nur eine Fassung seines Shaders. Dann alle Shader
// auf einmal in Auftrag geben, einmal für die Raumaufnahmen und einmal für den Bildschirm: Die Grafikkarte übersetzt sie nebeneinander
export function uebersetze(renderer, welt, kamera) {
  pm ||= new THREE.PMREMGenerator(renderer); const leer = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), t = pm.fromCubemap(leer.texture).texture; for (const n in RAEUME) if (!ziele[n]) setzeSonde(n, t);
  const alt = renderer.toneMapping, fertig = renderer.compileAsync(welt, kamera); renderer.setRenderTarget(leer, 0); renderer.toneMapping = THREE.NoToneMapping; const probe = renderer.compileAsync(welt, kamera);
  renderer.setRenderTarget(null); renderer.toneMapping = alt; return Promise.all([fertig, probe]);
}
