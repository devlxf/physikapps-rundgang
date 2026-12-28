// Große Stücke oben auf den Schränken von A314, die niemand herunternimmt (gebaut in moebel.js): Wer daraufzeigt, liest, was es ist.
import * as THREE from 'three';
import { gruppe } from './bau.js';

// [Raum, Name, was dazu zu sagen ist, Breite, Höhe, Tiefe, x, y, z]
const STUECKE = [
  ['A314', 'Satellitenschüssel', 'Satellitenschüssel, 90 cm: Der gewölbte Spiegel bündelt die Mikrowellen vom Satelliten im Empfangskopf. Sie bleibt auf dem Schrank.', .95, .95, .3, 7.67, 2.56, .13],
  ['A314', 'Große Papierrolle', 'Große Papierrolle, gut 1,60 m breit: für lange Zeichnungen und Plakate. Sie bleibt auf dem Schrank.', 1.63, .15, .15, 7.51, 2.13, .445],
];
export function richteSchrankdachEin(app) {
  for (const [raum, name, text, b, h, t, x, y, z] of STUECKE) { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = { raeume: [raum], reichweite: 4, text: () => name, tun: () => app.melde(text, 5000) }; gruppe(app.welt, raum).add(m); }
}
