// Platz für Großversuche: Tische, Stühle und alles, was aufgebaut ist, sinken in den Boden und kommen danach genau so wieder herauf.
// Es wird nichts abgebaut oder verschoben. Solange der Saal leer ist, ruhen diese Versuche, und man läuft durch ihren Platz hindurch.
import * as THREE from 'three';
import { gruppen } from './bau.js';
import { moebel, versenkt } from './beweglich.js';
import * as lehr from './lehrmittel.js';
import { saele } from './terminals.js';
import { GERAEUSCH as Ton } from './ton.js';

const TIEF = 1.5, DAUER = 1.15, offen = new Map();
const weg = n => { for (let o = n.parent; o; o = o.parent) if (o.userData.versenkt) return true; return false; };
export const taub = new Set();                                                // Räume, in denen Versuche stehen bleiben, aber ruhen (Tauchgang)
export const ruht = raum => versenkt.has(raum) || taub.has(raum);
export const griffDa = g => !versenkt.size && !taub.size || !weg(g);         // Was im Boden steckt oder unter Wasser steht, lässt sich nicht anfassen
// Versuche im Raum stilllegen, ohne sie wegzuräumen: nichts läuft, nichts reagiert. ausser: das Lehrmittel, das weiter bedient wird
export function stilllegen(raum, an, ausser) { if (an) taub.add(raum); else taub.delete(raum); for (const t of lehr.draussen()) if (t.raum === raum && t !== ausser && t.koerper) t.koerper.userData.versenkt = an; for (const T of moebel) if (T.raum === raum) T.g.userData.versenkt = an; }
// bleibt: Lehrmittel, die stehen bleiben (der Großversuch selbst)
export function leere(app, raum, bleibt = [], gleich = false) {
  let L = offen.get(raum); if (!L) { const g = new THREE.Group(); g.name = 'versenkt'; gruppen[raum].add(g); const h = new THREE.Group(); h.name = 'versenkt'; gruppen[raum].add(h); L = { g, h, t: 0 }; offen.set(raum, L); }
  L.soll = 1; versenkt.add(raum); sammle(raum, L, bleibt); L.bleibt = bleibt; if (gleich) L.t = 1; else if (L.t < .5) Ton.rutscht?.(.1); app.unruhe(1800); return () => fuelle(app, raum);
}
function sammle(raum, L, bleibt) {
  const R = gruppen[raum], nimm = n => { if (n && n.parent === R && n !== L.g && n !== L.h && !bleibt.some(t => t.koerper === n || t.schatten === n)) L.g.add(n); };
  for (const n of [...R.children]) if (n.isInstancedMesh && n.name !== 'Lamellen') nimm(n);
  for (const T of moebel) if (T.raum === raum) nimm(T.g); for (const t of lehr.draussen()) if (t.raum === raum && t !== lehr.hand && !bleibt.includes(t)) { nimm(t.koerper); nimm(t.schatten); } for (const q of saele[raum]?.terminals || []) if (!q.t.lehrer && q.g.parent === R) L.h.add(q.g); // Die Deckenterminals steigen nach oben weg
}
function fuelle(app, raum) { const L = offen.get(raum); if (!L) return; L.soll = 0; L.g.visible = L.h.visible = true; versenkt.delete(raum); Ton.rutscht?.(.1); app.unruhe(1800); app.steuerung.raum === raum && setTimeout(() => app.steuerung.aktiv && app.steuerung.befreie(), 50); }
export function saalSchritt(dt, app) {
  let bewegt = false; for (const [raum, L] of offen) {
    if (L.soll) { const R = gruppen[raum]; L.takt = (L.takt || 0) + dt; if (L.takt > .5 || R.children.length > L.zahl) { L.takt = 0; sammle(raum, L, L.bleibt); } L.zahl = R.children.length; } // was inzwischen dazukam, sinkt sofort mit
    if (L.t !== L.soll) { const d = L.soll - L.t, k = dt / DAUER; L.t = Math.abs(d) <= k ? L.soll : L.t + Math.sign(d) * k; const e = L.t * L.t * (3 - 2 * L.t); L.g.position.y = -TIEF * e; L.h.position.y = 1.1 * e; L.g.visible = L.h.visible = L.t < 1; bewegt = true; }
    if (!L.t && !L.soll) { for (const q of [L.g, L.h]) { for (const n of [...q.children]) gruppen[raum].add(n); q.removeFromParent(); } offen.delete(raum); bewegt = true; }
  } return bewegt;
}
