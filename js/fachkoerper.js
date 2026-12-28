// Teile, die bisher zum Schrankfoto gehörten, als eigene Körper ins Fach stellen. Name, Geräteblätter, Modell und
// Inhalt des Teils bleiben, nur der Bogen (das Foto) wird durch einen festen Stellplatz ersetzt. Gebaut wird
// erst, wenn jemand vor dem Schrank steht, je Bild ein Teil: So ruckelt nichts beim Öffnen.
// Was wo steht, sagt fachinhalt.js; Fächer ganz ohne Foto nennt NEUBAU in schrank.js.
import * as THREE from 'three';
import { DREH } from './plan.js';
import { MODELLE, modell } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { schraenke } from './schrank.js';

const offen = new Set(), PI = Math.PI;                    // offen: müssen (noch einmal) gebaut werden
export const fototeil = (bild, platz) => lehr.teile.find(t => t.bogen.bild === bild && t.platz === platz);

// t: vorhandenes Fototeil oder { n, modell, u } für ein neues; ort: [x von links, Höhe, z von der Vorderkante nach hinten]
// imFach: anderes Modell für den Stand im Schrank; tun: (t) => { text, tun, zweit } statt „nehmen“
export function insFach(app, s, t, [x, y, z], w = 0, { imFach = null, tun = null, schatten = .45 } = {}) {
  const alt = t.bogen; if (alt) { if (alt.teile[t.platz] === t) alt.teile[t.platz] = { ...t, r: [9, 9, 0, 0], a: [0, 0, 2, 2] }; } else { t = { form: t.n, platz: 0, stufe: 0, draussen: false, ...t, u: (t.u || []).filter(k => lehr.unterlagen[k]) }; lehr.teile.push(t); }
  const platz = new THREE.Group(), griff = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .05)); platz.position.set(x, y + .0012, z); platz.rotation.y = w; griff.visible = false; platz.add(griff); s.drin.add(platz);
  const K = { t, s, platz, griff, imFach, objekt: null, schatten: null, dunkel: schatten }, hier = [s.plan.raum], weg = [], da = () => K.objekt && !t.draussen && !t.fort;
  t.bogen = { bild: alt?.bild, stand: true, schrank: s, s: { drin: platz }, teile: [t], laden: async () => {}, zeige: () => { offen.add(K); K.zeige(); app.unruhe(300); }, neu: () => { offen.add(K); app.unruhe(300); } };
  K.zeige = () => { if (!K.objekt) return; const a = !t.draussen && !t.fort; K.objekt.visible = a; if (K.schatten) K.schatten.visible = a; };
  const eigen = tun?.(t); griff.userData.aktion = {
    get raeume() { return da() ? hier : weg; }, reichweite: 2.8, schrank: s, koerper: true, get teil() { return lehr.hand === t ? null : t; }, u: t.u, get geraet() { return eigen ? null : t.geraet; }, get zweit() { return eigen?.zweit; },
    text: () => eigen ? eigen.text : (t.inhalt ? 'auswählen · ' : 'nehmen · ') + t.n, tun: () => eigen ? eigen.tun() : t.inhalt ? app.zeigeKiste(t) : lehr.nimm(t),
  };
  (s.stehend ||= []).push(griff); offen.add(K); return t;
}
function baue(K) {
  const { t, s, platz, griff } = K; if (K.objekt) { K.objekt.removeFromParent(); for (const n of K.objekt.children) n.geometry.dispose(); } const name = K.imFach || t.modell; if (!MODELLE[name]) { console.warn('Kein Modell:', name, t.n); return; }
  const o = K.objekt = modell(name, 0, s.plan.raum, t.extra), b = new THREE.Box3().setFromObject(o), g = b.getSize(new THREE.Vector3()); for (const n of o.children) n.raycast = () => {}; platz.add(o);
  griff.geometry.dispose(); griff.geometry = new THREE.BoxGeometry(Math.max(.03, g.x), Math.max(.03, g.y), Math.max(.03, g.z)); b.getCenter(griff.position); griff.position.y = Math.max(griff.position.y, .015);
  if (!K.schatten && K.dunkel) { const S = K.schatten = new THREE.Mesh(new THREE.PlaneGeometry(g.x * 1.1 + .03, g.z * 1.1 + .03).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: lehr.schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: K.dunkel })); S.position.set(griff.position.x, .0004, griff.position.z); S.raycast = () => {}; platz.add(S); }
  K.zeige();
}
// je Bild: fehlende Körper bauen, solange der Schrank gebraucht wird; höchstens ein paar Millisekunden lang
const tuerteile = schraenke => { for (const s of schraenke) if (s.tuerteile) { const a = s.offen > 0; for (const g of s.tuerteile) g.visible = a && !g.userData.fort?.(); } }; // nur zu sehen, wenn der Schrank nicht ganz zu ist
export function fachSchritt() {
  tuerteile(schraenke); if (!offen.size) return false; const t0 = performance.now(); let neu = false;
  for (const K of offen) { if (!K.s.braucht && !K.s.soll) continue; offen.delete(K); if (!K.t.draussen && !K.t.fort || !K.objekt) baue(K); else { K.zeige(); if (K.t.inhalt) continue; } neu = true; if (performance.now() - t0 > 7) break; }
  return neu;
}
// Worauf man zeigt, bekommt im Fach einen dünnen Rahmen, so wie auf den Fotos der Umriss leuchtet
const rahmen = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#ffb847', transparent: true, opacity: .85, toneMapped: false })); rahmen.raycast = () => {}; let um = null;
export function zeigeRahmen(app, z) {
  const g = !lehr.hand && z?.koerper ? z.teil?.bogen.s.drin.children[0] : null; if (g === um) return; um = g; rahmen.removeFromParent(); app.unruhe(); if (!g) return;
  const p = g.geometry.parameters; rahmen.scale.set(p.width + .006, p.height + .006, p.depth + .006); rahmen.position.copy(g.position); g.parent.add(rahmen);
}
export const blickrichtung = s => DREH[s.plan.blick];
