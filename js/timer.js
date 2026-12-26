// Timer 2-1 (elektronische Stoppuhr aus A314-4): Maße, Frontplatte und Gehäuse. Er steht
// einzeln im Schrank (timer21), an der Fahrbahn (versuch.js) und an der Luftkissenbahn.
import * as THREE from 'three';
import { seiten, reihe, tief, quer } from './nachbau.js';

export const TB = .186, TH = .092, BUCHSEN = { start: [[.068, .72], [.068, .88]], 0: [[.235, .885], [.35, .885], [.465, .885]], 1: [[.625, .885], [.74, .885], [.855, .885]] };   // Buchsen auf der Frontplatte, Anteile von links und oben
export const KNOPF = [.75, .55];                                     // Drehschalter
export const timerort = (u, v, z = .0545) => [(u - .5) * TB, .058 + (.5 - v) * TH, z];
export function timer(s, stecker = true, allein = false) { // allein: mit Drehknopf und Startbuchsen, 'start': nur mit Startbuchsen. Tragbügel, Drehgelenke und geriffelte graue Griffe an den Seiten: Foto 121730
  s.kasten('timerblau', TB + .008, TH + .008, .118, 0, .058, -.005).kasten('timerblau', TB + .012, .006, .124, 0, .109, -.005).kasten('timerblau', TB + .012, .006, .124, 0, .009, -.005).dazu('timerfront', new THREE.PlaneGeometry(TB, TH), 0, .058, .0545);
  const X = TB / 2 + .004, H = .112; for (const i of reihe(9)) for (const v of seiten) s.kasten('schwarz', .05, .0012, .0035, v * .046, H + .0002, -.05 + i * .0085);
  for (const v of seiten) {
    s.kasten('timergrau', .009, .044, .084, v * (X + .0045), .05, -.018); for (const i of reihe(6)) s.kasten('timergrau', .0024, .0035, .082, v * (X + .0098), .0335 + i * .0066, -.018);
    s.zyl('timerblau', .0135, .009, v * (X + .0145), .05, .012, { ...quer, n: 30 }).zyl('timerblau', .0085, .0015, v * (X + .0195), .05, .012, { ...quer, n: 24 }); // Gelenk
    s.rohr('timerblau', [[v * (X + .0145), .05, .012], [v * (X + .0145), .085, -.006], [v * (X + .0145), H + .006, -.022]], .0062, 8); for (const z of [-.05, .04]) s.zyl('schwarz', .006, .006, v * .08, .003, z, { n: 14 });
  }
  s.rohr('timerblau', [[-X - .0145, H + .004, -.021], [-X - .006, H + .012, -.026], [0, H + .012, -.026], [X + .006, H + .012, -.026], [X + .0145, H + .004, -.021]], .0066, 10); // Bügel liegt auf dem Gehäuse
  s.zyl('timergrau', .0052, .006, ...timerort(.33, .62, .057), { ...tief, n: 22 });
  if (allein === true) { const [x, y, z] = timerort(...KNOPF); s.zyl('schwarz', .0062, .008, x, y, z + .004, { ...tief, n: 24 }).kasten('schwarz', .0035, .0165, .009, x, y + .0015, z + .0045).kasten('weiss', .0008, .006, .0004, x, y + .0065, z + .0092); }
  for (const k of allein ? ['start', 0, 1] : [0, 1]) BUCHSEN[k].forEach(([u, v], i) => { const m = ['gelb', 'weiss', 'rot'][i]; s.zyl(m, .0036, .005, ...timerort(u, v, .056), { ...tief, n: 18 }); if (stecker) s.zyl(m, .0029, .02, ...timerort(u, v, .068), { ...tief, n: 14 }); else s.zyl('schwarz', .002, .0052, ...timerort(u, v, .0562), { ...tief, n: 14 }); });
}

