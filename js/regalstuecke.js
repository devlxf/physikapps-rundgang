// Was in den Schränken nicht vom Foto kommt, sondern als Körper dasteht:
//   A313, Schrank 5 (Glastür), die drei oberen Fächer: Millikan-Versuch mit Betriebsgerät und
//   blauer Kiste, Fadenstrahlrohr mit Zubehör, Schwingkreis, Beugungsröhre in Styropor mit Halter und Morsetasten (Fotos 122152, 122154).
//   Davor kommt beim Aufräumen die Elektronenstrahlröhre (wegstellen.js)
//   A314, Schrank 4: Steckbrief von Henry Cavendish an der Rückwand, zum Lesen (Foto 121730)
// Die Gewichte in A315 stehen in gewichte.js, die Fächer ohne Foto nennt NEUBAU in schrank.js.
import * as THREE from 'three';
import { DREH } from './plan.js';
import { schraenke, projektor } from './schrank.js';
import { bildmat, neueMaterialien } from './material.js';
import { schattenbild } from './lehrmittel.js';
import { freistehend } from './freistehend.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, bild } from './nachbau.js';
import './beugungsroehre.js';
import { kehrdienst } from './kehrdienst.js';

const PI = Math.PI;
neueMaterialien({
  anleitungsblatt: flaeche(420, 594, '#f3f1ea', g => { // Deckblatt mit einer Schnittzeichnung der Röhre
    schrift(g, 'Fadenstrahlrohr', 210, 62, 34, '#23262a', 700); schrift(g, 'Bedienungsanleitung', 210, 100, 20, '#4b5056', 500); g.strokeStyle = '#34383d'; g.lineWidth = 4; g.beginPath(); g.arc(210, 260, 92, 0, 7); g.stroke(); g.lineWidth = 3; for (const v of [-1, 1]) g.strokeRect(v > 0 ? 300 : 40, 242, 80, 36); g.beginPath(); g.arc(222, 238, 34, 0, 7); g.stroke();
    g.fillStyle = '#9a9c9e'; for (let i = 0; i < 9; i++) g.fillRect(48, 400 + i * 18, i % 4 === 3 ? 190 : 324, 6);
  }, { roughness: .8 }),
});
MODELLE.anleitung3b = { baue: s => { for (const [i, x, w] of [[0, 0, 0], [1, .012, .07], [2, -.006, -.04]]) s.kasten('papier', .208, .0022, .295, x, .0011 + i * .0024, 0, 0, w); bild(s, 'anleitungsblatt', .206, .293, -.006, .0073, 0, -PI / 2, 0, -.04); }, schatten: [.3], blick: 1.1 };
MODELLE.anleitung3bsteht = { baue: s => { s.kasten('papier', .208, .295, .007, 0, .1475, 0, -.06); bild(s, 'anleitungsblatt', .206, .293, 0, .1477, .0038, -.06); }, schatten: [.2] }; // lehnt hinten an der Wand

// [Modell, Name, x, z, Drehung, Unterlagen, Höhe über dem Boden, anderes Modell für den Platz im Schrank]; x von links, z von der Vorderkante nach hinten
const FAECHER = { 'A313-5': [
  [1.4195, [
    ['millikan', 'Millikan-Gerät LEYBOLD 559 411', .245, -.345, .1, ['millikan', 'efeld2']], ['millikannetz', 'Millikan-Betriebsgerät LEYBOLD 559 421', .4, -.115, -.1, ['millikan']], ['millikankiste', 'Millikan-Versuch: Öl, Zerstäuber und Kabel', .143, -.108, .05, ['millikan', 'efeld2']]]],
  [1.0586, [
    ['fadenstrahl', 'Fadenstrahlrohr PHYWE 06959.00', .26, -.36, 0, ['fadenstrahl', 'bfeld2']], ['ringentladung', 'Röhre mit Kupferring (Ringentladung)', .1, -.15, .25, []], ['anleitung3b', 'Anleitung zum Fadenstrahlrohr', .3, -.468, 0, [], 0, 'anleitung3bsteht']]],
  [.6695, [
    ['lcspule', 'Spule hoher Induktivität · 630 H', .085, -.41, 0, ['c40']], ['lcblock', 'Kondensator 40 µF LEYBOLD 517 02', .085, -.2, 0, ['c40']], ['beugungsstyropor', 'Elektronenbeugungsröhre in Styropor', .243, -.2, 0, ['beugung']], ['roehrenhalter', 'Halter für die Elektronenbeugungsröhre', .43, -.355, 0, ['beugung']], ['morsetasten', 'Morsetasten', .43, -.12, 0, []]]]
] };
export function richteRegalstueckeEin(app) {
  app.kehrdienst=kehrdienst(app);
  for (const [id, faecher] of Object.entries(FAECHER)) {
    const s = schraenke.find(s => s.id === id); if (!s) continue; s.drin.updateWorldMatrix(true, false); const w0 = DREH[s.plan.blick]; s.stehend ||= [];
    for (const [boden, liste] of faecher) for (const [modell, name, x, z, w, u, y = 0, daheim] of liste) {
      const p = s.drin.localToWorld(new THREE.Vector3(x, boden + .0012 + y, z)), t = freistehend(app, { modell, daheim, name, raum: s.plan.raum, ort: p.toArray(), w: w0 + w, reichweite: 2.8, u }); t.bogen.schrank = s; const platz = t.bogen.s.drin; s.stehend.push(platz.children.at(-1));
      const S = new THREE.Mesh(new THREE.PlaneGeometry(t.mass.x * 1.1 + .03, t.mass.z * 1.1 + .03).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: .45 })); S.position.y = .0004; S.raycast = () => {}; platz.add(S); const zeige = t.bogen.zeige; t.bogen.zeige = () => { zeige(); S.visible = platz.children[0].visible; };
    }
  }
  haengeSteckbriefAuf(app);
}
// Steckbrief hinten im Schrank: Platz und Größe wie auf dem Foto, der Inhalt ist das Original
function haengeSteckbriefAuf(app) {
  const s = schraenke.find(s => s.id === 'A314-4'), nr = s?.daten.fotos.findIndex(f => f.bild === '121730'); if (!s || nr < 0) return;
  const P = projektor(s.daten.fotos[nr]), [u, v, b, h] = [.5905, .2362, .133, .149], ort = (a, c) => { const d = P.strahl(a, c), k = (-.297 - P.C[2]) / d[2]; return [P.C[0] + d[0] * k, P.C[1] + d[1] * k]; }, [x0, y0] = ort(u, v + h / 2), [x1] = ort(u + b, v + h / 2), [, yo] = ort(u + b / 2, v), [, yu] = ort(u + b / 2, v + h);
  const H = (yo - yu), m = new THREE.Mesh(new THREE.PlaneGeometry(H * .7071, H), bildmat('assets/bilder/steck_11.webp', s.plan.raum)); m.position.set((x0 + x1) / 2, (yo + yu) / 2, -.2965); m.rotation.z = .02; s.drin.add(m);
  const titel = 'Steckbrief Henry Cavendish', lies = () => app.zeigeBilder(titel, ['assets/bilder/steck_11.webp']); const griff = new THREE.Mesh(new THREE.BoxGeometry(H * .72, H, .004), undefined); griff.visible = false; griff.position.copy(m.position); griff.userData.aktion = { raeume: [s.plan.raum], reichweite: 2.8, bilder: true, text: () => 'lesen · ' + titel, tun: lies }; s.drin.add(griff); (s.stehend ||= []).push(griff);
}
