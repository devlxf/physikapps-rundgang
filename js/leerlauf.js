// Arbeit für Pausen: Was beim Start noch niemand sieht (Bilder anderer Räume, gemalte Texturen, Schrankinhalte),
// wird danach Stück für Stück erledigt, je Bild nur ein paar Millisekunden. So beginnt der Rundgang früher, und
// trotzdem ist alles fertig, bis man durch die nächste Tür geht.
import * as THREE from 'three';
import { neuesBild, sparsam } from './sparsam.js';

const liste = [];
// vorrang: kleine Zahlen zuerst. schwer: dauert länger als ein paar Millisekunden und läuft deshalb nur, wenn das Bild ruht (sonst
// spätestens nach GEDULD). tun darf eine Generatorfunktion sein: Nach jedem yield geht es erst weiter, wenn wieder Zeit ist
const GEDULD = 900, ABSTAND = 350, KURZ = 120;
export function spaeter(tun, { vorrang = 5, schwer = false } = {}) { const a = { tun, vorrang, schwer, seit: performance.now() }; let i = liste.length; while (i && liste[i - 1].vorrang > vorrang) i--; liste.splice(i, 0, a); return a; }
// Warten, bis Zeit für etwas Größeres ist (ein Versuch wird aufgebaut)
export const ruhe = (vorrang = 6) => new Promise(ok => { spaeter(ok, { vorrang, schwer: true }).ganz = true; });
// Rest der Zeit eines Bildes nutzen. still: Im Bild bewegt sich nichts, eine kurze Pause fällt nicht auf. steht: Die Kamera ruht, nur ein
// Gerät im Bild bewegt sich. Dann kommt spätestens alle KURZ ms ein größeres Stück dran,
// sonst blieben die Räume neben einem laufenden Versuch leer. Nach einem kurzen Stück ist die Pause kürzer: viermal so lang wie das Stück,
// beim Gehen zwölfmal. ganz: Hier wird gleich ein Versuch aufgebaut, seine Dauer ist noch unbekannt
let zuletztSchwer = 0, stueck = 0;
export function leerlaufSchritt(ms, still = true, steht = still) {
  if (!liste.length || ms <= 0) return; const t0 = performance.now();
  do {
    const i = liste.findIndex(a => !a.schwer || still || (steht ? t0 - zuletztSchwer > Math.min(KURZ, 4 * stueck) : t0 - a.seit > GEDULD && t0 - zuletztSchwer > Math.min(ABSTAND, 12 * stueck))); if (i < 0) return; const a = liste[i], t1 = performance.now(); if (a.schwer) zuletztSchwer = t0;
    try { a.lauf ||= a.tun(); if (typeof a.lauf?.next === 'function' && !a.lauf.next().done) continue; } catch (f) { console.error(f); } finally { if (a.schwer) stueck = a.ganz ? 99 : performance.now() - t1; }
    liste.splice(liste.indexOf(a), 1);
  } while (liste.length && performance.now() - t0 < ms);
}
// Fortschritt beim Einrichten, 0 bis 1. offen: was außerhalb dieser Liste noch zu tun ist (Schrankinhalte, Versuche)
let meiste = 1, anteil = 0;
export function eingerichtet(offen = 0) { const rest = liste.length + offen; meiste = Math.max(meiste, rest); anteil = rest ? Math.max(anteil, Math.min(.99, 1 - rest / meiste)) : 1; return anteil; }
export const wartet = () => liste.length;

// Eine gemalte Textur, die erst nach dem Start entsteht. Bis dahin zeigt die Fläche die Grundfarbe. zeichne darf mit yield Pausen machen
export function maleSpaeter(b, h, zeichne, { grund = null, vorrang = 3, wiederholen = false } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 2; if (grund) { const g = c.getContext('2d'); g.fillStyle = grund; g.fillRect(0, 0, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (wiederholen) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  spaeter(function* () { const c2 = document.createElement('canvas'); c2.width = b; c2.height = h; const z = zeichne(c2.getContext('2d'), b, h); if (typeof z?.next === 'function') yield* z; t.dispose(); t.image = c2; neuesBild(t); t.needsUpdate = true; }, { vorrang, schwer: true }); return t;
}

// Dinge, die noch nie zu sehen waren, vorab einmal zeichnen: mit ihrem echten Material, aber nur ein Bildpunkt groß. Danach liegen Netze,
// Bilder und Programme auf der Grafikkarte, und der erste Blick in einen Raum hält das Bild nicht mehr an. Gezeichnet wird zweimal, für den
// Bildschirm und für den Bodenspiegel: three.js braucht dafür zwei Fassungen jedes Programms. Den Bildpunkt überdeckt das nächste Bild.
let zelle = null, buehne = null, auge, gemalt = () => {}; const mass = new THREE.Vector4(), schnitt = new THREE.Vector4();
// welt: die echte Szene, sonst sucht three.js jedes Programm nach dem Vorzeichnen noch einmal neu. f: Danach muss ein ganzes Bild folgen
export const beiWaerme = (welt, f) => { buehne = welt; gemalt = f; };
export function waerme(renderer, dinge, nurBild = false) { // nurBild: ohne die Fassung für den Bodenspiegel, den es in der VR-Brille nicht gibt
  if (!renderer || !buehne || !dinge.length || sparsam.an && !nurBild) return; // im Sparbetrieb nichts auf Vorrat
  if (!zelle) { zelle = new THREE.WebGLRenderTarget(1, 1); auge = new THREE.OrthographicCamera(-300, 300, 300, -300, -300, 300); }
  const kinder = buehne.children, selbstlage = buehne.matrixWorldAutoUpdate, alt = renderer.getRenderTarget(), selbst = renderer.info.autoReset, leeren = renderer.autoClear, sch = renderer.getScissorTest(); renderer.getViewport(mass); renderer.getScissor(schnitt);
  for (const d of dinge) d.updateWorldMatrix(true, true); buehne.children = dinge; buehne.matrixWorldAutoUpdate = false; renderer.info.autoReset = false; renderer.autoClear = false;
  try { if (!nurBild) { renderer.setRenderTarget(zelle); renderer.render(buehne, auge); } renderer.setRenderTarget(null); renderer.setViewport(0, 0, 1, 1); renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true); renderer.render(buehne, auge); }
  finally { renderer.setViewport(mass); renderer.setScissor(schnitt); renderer.setScissorTest(sch); renderer.setRenderTarget(alt); renderer.info.autoReset = selbst; renderer.autoClear = leeren; buehne.children = kinder; buehne.matrixWorldAutoUpdate = selbstlage; gemalt(); }
}
// Einen ganzen Raum in Häppchen von n Netzen. Was mit Form und Material schon auf der Grafikkarte liegt, bleibt weg
const warm = new WeakSet();
export function* waermeRaum(renderer, wurzel, n = 14) {
  const l = []; wurzel?.traverse(o => { if (!(o.isMesh || o.isLine || o.isPoints) || !o.visible || !o.material) return; const teile = [o.geometry, ...[o.material].flat()]; if (teile.every(x => warm.has(x))) return; for (const x of teile) warm.add(x); l.push(o); }); for (let i = 0; i < l.length; i += n) { waerme(renderer, l.slice(i, i + n).map(huelle)); yield; }
}
// Kinder sollen nicht mitgezeichnet werden, sie stehen selbst in der Liste
const huelle = o => o.children.length ? Object.assign(Object.create(o), { children: [] }) : o;
