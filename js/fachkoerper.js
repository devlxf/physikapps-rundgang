// Teile, die bisher zum Schrankfoto gehörten, als eigene Körper ins Fach stellen. Name, Geräteblätter, Modell und
// Inhalt des Teils bleiben, nur der Bogen (das Foto) wird durch einen festen Stellplatz ersetzt. Gebaut wird je
// Bild nur ein paar Millisekunden lang: zuerst, was gerade zu sehen ist, dann in Ruhe die Glasschränke aller Räume
// (schon auf der Startseite und im Flur) und die geschlossenen Schränke in der Nähe. So steht niemand vor leeren Fächern.
// Was wo steht, sagt fachinhalt.js; Fächer ganz ohne Foto nennt NEUBAU in schrank.js.
import * as THREE from 'three';
import { DREH } from './plan.js';
import { MODELLE, modell } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { schraenke } from './schrank.js';
import { waerme } from './leerlauf.js';
import { sparsam as sparbetrieb } from './sparsam.js';
import { GERAEUSCH as Ton } from './ton.js';

const offen = new Set(), klappen = new Set(), PI = Math.PI;                    // offen: müssen (noch einmal) gebaut werden
export const fototeil = (bild, platz) => lehr.teile.find(t => t.bogen.bild === bild && t.platz === platz);

// t: vorhandenes Fototeil oder { n, modell, u } für ein neues; ort: [x von links, Höhe, z von der Vorderkante nach hinten]
// imFach: anderes Modell für den Stand im Schrank; tun: (t) => { text, tun, zweit } statt „nehmen“
export function insFach(app, s, t, [x, y, z], w = 0, { imFach = null, fachmass = null, tun = null, schatten = .45, klappe = null } = {}) {
  const alt = t.bogen; if (alt) { if (alt.teile[t.platz] === t) alt.teile[t.platz] = { ...t, r: [9, 9, 0, 0], a: [0, 0, 2, 2] }; } else { t = { form: t.n, platz: 0, stufe: 0, draussen: false, ...t, u: (t.u || []).filter(k => lehr.unterlagen[k]) }; lehr.teile.push(t); }
  const platz = new THREE.Group(), griff = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .05)); platz.position.set(x, y + .0012, z); platz.rotation.y = w; griff.visible = false; platz.add(griff); s.drin.add(platz);
  const K = { t, s, platz, griff, imFach, fachmass, klappe, objekt: null, schatten: null, dunkel: schatten }, hier = [s.plan.raum], weg = [], da = () => K.objekt && !t.draussen && !t.fort;
  t.bogen = { bild: alt?.bild, stand: true, schrank: s, s: { drin: platz }, teile: [t], laden: async () => {}, zeige: () => { offen.add(K); K.zeige(); app.unruhe(300); }, neu: () => { offen.add(K); app.unruhe(300); } };
  K.zeige = () => { if (!K.objekt) return; const a = !t.draussen && !t.fort; K.objekt.visible = a; if (K.deckel) K.deckel.visible = a; if (K.schatten) K.schatten.visible = a; };
  const eigen = klappe ? { get text() { return (K.zu === false ? 'schließen · ' : 'öffnen · ') + t.n; }, tun: () => { K.zu = K.zu === false; klappen.add(K); Ton.riegel(); app.unruhe(1500); }, zweit: { text: 'herausnehmen · ' + t.n, tun: () => lehr.nimm(t) } } : tun?.(t); griff.userData.aktion = {
    get raeume() { return da() ? hier : weg; }, reichweite: 2.8, schrank: s, koerper: true, get teil() { return lehr.hand === t ? null : t; }, u: t.u, get geraet() { return eigen ? null : t.geraet; }, get zweit() { return eigen?.zweit; },
    text: () => eigen ? eigen.text : (t.inhalt ? 'auswählen · ' : 'nehmen · ') + t.n, tun: () => eigen ? eigen.tun() : t.inhalt ? app.zeigeKiste(t) : lehr.nimm(t),
  };
  (s.stehend ||= []).push(griff); offen.add(K); return t;
}
function baue(K) {
  const { t, s, platz, griff } = K; if (K.objekt) { K.objekt.removeFromParent(); for (const n of K.objekt.children) n.geometry.dispose(); } const name = K.imFach || t.modell; if (!MODELLE[name]) { console.warn('Kein Modell:', name, t.n); return; }
  const o = K.objekt = modell(name, 0, s.plan.raum, t.extra), b = new THREE.Box3().setFromObject(o), g = b.getSize(new THREE.Vector3());
  // Bei dicht belegten Fächern das Schrankmodell mittig und bündig auf
  // den Boden setzen. Das Modell in der Hand behält seine vollen Abmessungen.
  if(K.fachmass){
    const [breite,hoch,tief]=K.fachmass, faktor=Math.min(1,breite/g.x,hoch/g.y,tief/g.z);
    const mitte=b.getCenter(new THREE.Vector3());
    o.scale.setScalar(faktor);
    o.position.set(-mitte.x,-b.min.y,-mitte.z).multiplyScalar(faktor);
    b.setFromObject(o);b.getSize(g);
  }
  for (const n of o.children) n.raycast = () => {}; platz.add(o);
  // Deckel mit eigener Drehachse: [Modell, Höhe und Tiefe der Achse, Öffnungswinkel]
  if (K.klappe && !K.deckel) { const [name, y, z] = K.klappe; K.deckel = modell(name, 0, s.plan.raum, {}); K.deckel.position.set(0, y, z); for (const n of K.deckel.children) n.raycast = () => {}; platz.add(K.deckel); }
  griff.geometry.dispose(); griff.geometry = new THREE.BoxGeometry(Math.max(.03, g.x), Math.max(.03, g.y), Math.max(.03, g.z)); b.getCenter(griff.position); griff.position.y = Math.max(griff.position.y, .015);
  if (!K.schatten && K.dunkel) { const S = K.schatten = new THREE.Mesh(new THREE.PlaneGeometry(g.x * 1.1 + .03, g.z * 1.1 + .03).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: lehr.schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: K.dunkel })); S.position.set(griff.position.x, .0004, griff.position.z); S.raycast = () => {}; platz.add(S); }
  K.zeige();
}
// je Bild: fehlende Körper bauen, solange der Schrank gebraucht wird; höchstens ein paar Millisekunden lang
const tuerteile = schraenke => { for (const s of schraenke) if (s.tuerteile) { const a = s.offen > 0; for (const g of s.tuerteile) g.visible = a && !g.userData.fort?.(); } }; // nur zu sehen, wenn der Schrank nicht ganz zu ist
function klappSchritt(dt) {
  for (const K of klappen) { const ziel = K.zu === false ? 1 : 0, w = K.weit = (K.weit || 0) + Math.sign(ziel - (K.weit || 0)) * Math.min(dt * 1.4, Math.abs(ziel - (K.weit || 0))); if (K.deckel) K.deckel.rotation.x = -K.klappe[3] * w * w * (3 - 2 * w); if (w === ziel) klappen.delete(K); }
}
// Wie viele Körper noch zu bauen sind, die auch ohne geöffneten Schrank an die Reihe kommen
export const rueckstand = blick => { let n = 0; for (const K of offen) if (rang(K.s, blick) < 99) n++; return n; };
// blick: { raum, ort, frei (ms je Bild für Ungesehenes), still (nichts bewegt sich), steht (Kamera ruht), sparsam (kleine Geräte), alles, renderer }
export function fachSchritt(dt = .02, blick = {}) {
  const klappt = klappen.size > 0; if (klappt) klappSchritt(Math.min(dt, .1)); tuerteile(schraenke); if (!offen.size) return klappt; const t0 = performance.now(), da = new Set(), vorab = []; let neu = false;
  for (const K of offen) da.add(K.s);
  for (const [r, s] of [...da].map(s => [rang(s, blick), s]).filter(e => e[0] < 99).sort((a, b) => a[0] - b[0])) {
    const sichtbar = r < 20; if (!sichtbar && blick.steht === false) break; // was hinter geschlossenen Türen liegt, wartet, bis die Kamera ruht
    const zeit = r < 1 ? 14 : sichtbar ? blick.still === false ? 8 : 30 : blick.frei || 0; if (performance.now() - t0 >= zeit || !sichtbar && neu) break;
    for (const K of offen) { if (K.s !== s) continue; offen.delete(K); if (!K.t.draussen && !K.t.fort || !K.objekt) baue(K); else { K.zeige(); if (K.t.inhalt) continue; } if (sichtbar) neu = true; else vorab.push(K.platz); if (performance.now() - t0 > zeit) break; }
  }
  waerme(blick.renderer, vorab); return neu || klappt;
}
// Was zuerst gebaut wird: 0 offener Schrank, 1 bis 19 in diesem Raum hinter Glas oder direkt davor, ab 20 die übrigen Glasschränke, ab 60 geschlossene in der Nähe. alles: Auf einer VR-Brille kommt auf der Startseite
// jeder Schrank an die Reihe, damit später nichts stockt
const rang = (s, { raum, ort, sparsam, alles }) => {
  const w = ort ? Math.min(18, s.mitte.distanceTo(ort)) : 9; if (s.soll || s.offen > 0) return 0; if (s.braucht) return 1 + w;
  if (sparbetrieb.an) return 99; // andere Räume, wenn man dort ist, und geschlossene Schränke, wenn sie aufgehen
  return s.plan.glas ? 20 + w : !sparsam && raum && s.plan.raum === raum && w < 4.5 ? 60 + w : alles ? 90 : 99;
};
// Worauf man zeigt, bekommt im Fach einen dünnen Rahmen, so wie auf den Fotos der Umriss leuchtet
const rahmen = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#ffb847', transparent: true, opacity: .85, toneMapped: false })); rahmen.raycast = () => {}; let um = null;
export function zeigeRahmen(app, z) {
  const g = !lehr.hand && z?.koerper ? z.teil?.bogen.s.drin.children[0] : null; if (g === um) return; um = g; rahmen.removeFromParent(); app.unruhe(); if (!g) return;
  const p = g.geometry.parameters; rahmen.scale.set(p.width + .006, p.height + .006, p.depth + .006); rahmen.position.copy(g.position); g.parent.add(rahmen);
}
