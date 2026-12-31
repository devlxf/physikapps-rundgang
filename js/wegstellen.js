// Vakuumpumpe und Elektronenstrahlröhre stehen zu Beginn auf den beiden Rolltischen in A313, so findet sie auch die Führung.
// Beim Aufräumen kommen sie in den Schrank: die Pumpe mit Glocke und Druckmessgerät unten in den zweiten Schrank an der Nordwand
// zu den anderen Pumpen, die Röhre ins Fach des Fadenstrahlrohrs. Der Rolltisch ist dann frei. Aus dem Schrank, über die
// Versuchsliste und beim Öffnen des Versuchs kommen sie wieder heraus.
import * as THREE from 'three';
import { Sammler } from './bau.js';
import { schraenke } from './schrank.js';
import { mat } from './material.js';
import { schattenbild } from './lehrmittel.js';
import * as lehr from './lehrmittel.js';
import { pumpe, teller } from './vakuum.js';
import { geraet } from './roehre.js';
import { diptron, D } from './druck.js';
import { tischkabel } from './bodenkabel.js';

const Y = .752; // Höhe des Rolltischs: Von dort stammen die Maße der Bauteile
export function wegstellbar(app, V, { schrank, ort, name, u, versuch, einzeln = () => false, baue }) {
  const { T } = V, art = T.plan.belegt, s = schraenke.find(q => q.id === schrank), raum = s.plan.raum, platz = new THREE.Group(), inhalt = new THREE.Group(); T.plan = { ...T.plan };
  // stell: Teil so versetzen, dass der Punkt (cx, cz) des Tisches an die Stelle (x, y, z) im Fach kommt
  baue((bau, [cx, cz], [x, y, z], w = 0) => { const q = new Sammler(raum), g = new THREE.Group(), i = new THREE.Group(); bau(q); q.fertig(i, n => mat(n, raum)); i.position.set(-cx, -Y, -cz); g.position.set(x, y, z); g.rotation.y = w; g.add(i); inhalt.add(g); });
  const K = new THREE.Box3().setFromObject(inhalt), M = K.getSize(new THREE.Vector3()), mitte = K.getCenter(new THREE.Vector3()), griff = new THREE.Mesh(new THREE.BoxGeometry(...M.toArray())); griff.visible = false; griff.position.copy(mitte);
  const S = new THREE.Mesh(new THREE.PlaneGeometry(M.x * 1.08, M.z * 1.08).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: .45 })); S.position.set(mitte.x, .0008, mitte.z); S.raycast = () => {};
  platz.position.set(...ort); platz.visible = false; platz.add(inhalt, S, griff); s.drin.add(platz); (s.stehend ||= []).push(griff);
  const spielt = () => app.tour?.laeuft || app.escape?.laeuft, hole = () => app.versuchsliste.starte(versuch);
  griff.userData.aktion = { get raeume() { return V.da || spielt() ? [] : [raum]; }, reichweite: 2.8, u, geraet: { raum, knopf: 'Versuch aufbauen', hole }, text: () => 'auf den Rolltisch stellen · ' + name, tun: hole };
  V.da = true; V.einzeln = lehr.teile.filter(einzeln); (app.rollplaetze ||= []).push(V); Object.defineProperty(V, 'steht', { get: () => V.da });
  const nimm = da => { const noch = da ? [] : [...app.aufbauten, ...app.rollplaetze].filter(v => v !== V && v.steht).flatMap(v => v.einzeln); lehr.verwende(V.einzeln.filter(t => !noch.includes(t)), da); };
  V.stelleHin = da => {
    if (V.da === da) return; if (da) { for (const t of [...lehr.draussen()]) if (t.ort?.rt === T) t.geraet?.t === t && t.geraet.abbauen ? t.geraet.abbauen() : lehr.legeZurueck(t); } else { if (app.geraeteplatz?.geraet === V) app.geraeteplatz.schliesse(); V.raeumeAuf(); }
    V.da = da; V.g.visible = da; platz.visible = !da; T.plan.belegt = da ? art : undefined; for (const k of V.aktionen) k.raeume.splice(0, 9, ...(da ? T.aktion.raeume : [])); nimm(da); V.zuleitung?.(); app.beiHand?.(); app.unruhe?.(900);
  };
  nimm(true);
}
export function richteWegstellenEin(app) {
  // Beide Rolltische haben unten eine Steckdosenleiste. Die der Pumpe bleibt am Tisch, die der Röhre kommt mit ihr in den Schrank.
  if (app.vakuum) app.vakuum.zuleitung = tischkabel(app, app.vakuum.T, [-.448, -.215], -.61);
  if (app.roehre) app.roehre.zuleitung = tischkabel(app, app.roehre.T, [.205, -.2], -.355, () => app.roehre.da !== false);
  if (app.vakuum) wegstellbar(app, app.vakuum, { schrank: 'A313-N2', ort: [0, .001, 0], name: 'Vakuumpumpe mit Glasglocke und Druckmessgerät', u: ['vakuum', 'diptron'], versuch: 'vakuum',
    baue: stell => { stell(pumpe, [-.474, .11], [.945, 0, -.424]); stell(s => diptron(s, Y), [D, 0], [.95, 0, -.075]); stell(teller, [0, -.04], [.95, .134, -.215], .3); } });
  if (app.roehre) wegstellbar(app, app.roehre, { schrank: 'A313-5', ort: [.36, 1.0598, -.142], name: 'Elektronenstrahlröhre', u: ['lehroszi'], versuch: 'roehre', einzeln: t => t.n === 'Röhren-Netzgerät LEYBOLD', baue: stell => stell(geraet, [.07, .03], [0, 0, 0]) });
}
