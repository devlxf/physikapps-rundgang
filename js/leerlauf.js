// Arbeit für Pausen: Was beim Start noch niemand sieht (Bilder anderer Räume, gemalte Texturen, Schrankinhalte),
// wird danach Stück für Stück erledigt, je Bild nur ein paar Millisekunden. So beginnt der Rundgang früher, und
// trotzdem ist alles fertig, bis man durch die nächste Tür geht.
import * as THREE from 'three';

const liste = [];
// vorrang: kleine Zahlen zuerst. brauche(): true, wenn sofort gebraucht (dann ohne Rücksicht auf die Bildrate)
export function spaeter(tun, { vorrang = 5 } = {}) { const a = { tun, vorrang }; let i = liste.length; while (i && liste[i - 1].vorrang > vorrang) i--; liste.splice(i, 0, a); return a; }
export const nochOffen = () => liste.length;
// Rest der Zeit eines Bildes nutzen; mindestens eine Aufgabe, damit es immer weitergeht
export function leerlaufSchritt(ms) {
  if (!liste.length || ms <= 0) return; const t0 = performance.now();
  do { const a = liste.shift(); try { a.tun(); } catch (f) { console.error(f); } } while (liste.length && performance.now() - t0 < ms);
}

// Eine gemalte Textur, die erst nach dem Start entsteht. Bis dahin zeigt die Fläche die Grundfarbe
export function maleSpaeter(b, h, zeichne, { grund = null, vorrang = 3, wiederholen = false } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 2; if (grund) { const g = c.getContext('2d'); g.fillStyle = grund; g.fillRect(0, 0, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (wiederholen) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  spaeter(() => { const c2 = document.createElement('canvas'); c2.width = b; c2.height = h; zeichne(c2.getContext('2d'), b, h); t.dispose(); t.image = c2; t.needsUpdate = true; }, { vorrang }); return t;
}

// Netze, die noch nie zu sehen waren, vorab auf die Grafikkarte legen: ein Bildpunkt großes Hilfsbild mit einfachstem Material.
// Ohne das käme beim ersten Blick in einen Raum alles auf einmal und das Bild bliebe kurz stehen.
let zelle = null, buehne, auge;
export function waerme(renderer, dinge) {
  if (!renderer || !dinge.length) return;
  if (!zelle) { zelle = new THREE.WebGLRenderTarget(1, 1); buehne = new THREE.Scene(); buehne.matrixWorldAutoUpdate = false; buehne.overrideMaterial = new THREE.MeshBasicMaterial(); auge = new THREE.OrthographicCamera(-300, 300, 300, -300, -300, 300); }
  const alt = renderer.getRenderTarget(), selbst = renderer.info.autoReset; buehne.children = dinge; renderer.info.autoReset = false; renderer.setRenderTarget(zelle);
  try { renderer.render(buehne, auge); } finally { renderer.setRenderTarget(alt); renderer.info.autoReset = selbst; buehne.children = []; }
}
