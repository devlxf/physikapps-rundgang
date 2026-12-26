// Lange Stativstangen aus A315, mit Tischklemmen an Tischen oder am Pult in A314 befestigt: Gestell der Großversuche
// Kräfte am Seil (seilkraefte.js) und Flaschenzug am Pult (grossflaschenzug.js). Die Schnur läuft in der Ebene z = 0 des
// Aufbaus, die Stangen stehen dahinter; +z zeigt zu denen, die zuschauen.
import { neueMaterialien } from './material.js';
import { lage, scheibenrad } from './mechanikteile.js';
import { tief, quer } from './nachbau.js';
import { moebel, auskunft } from './beweglich.js';

const { sin, cos, atan2, hypot, abs } = Math;
export const HINTER = .045, STANGE = .0065, TISCH = .77;            // Abstand der Stangen von der Schnurebene, Halbmesser, Höhe der Tischplatten
// Fußpunkte der beiden Stangen (Welt) -> Ort des Aufbaus: Mitte, Drehung, Abstand. zu: Richtung von der Stange zur Tischplatte
export function gestell([x1, z1], [x2, z2], zu) {
  const g = atan2(z1 - z2, x2 - x1), S = hypot(x2 - x1, z2 - z1), innen = ([x, z]) => [x * cos(g) - z * sin(g), x * sin(g) + z * cos(g)];
  return { x: (x1 + x2) / 2 + HINTER * sin(g), z: (z1 + z2) / 2 + HINTER * cos(g), g, S, zu: zu.map(innen) };
}
neueMaterialien({ klemmgrau: { color: '#8d9499', roughness: .45, metalness: .35 }, wickelpapier: { color: '#f6f4ec', roughness: .92 }, heftklammer: { color: '#a8adb2', roughness: .3, metalness: .8 } });
// Tischklemme mit Stange: greift von der Stange aus in Richtung [zx, zz] über die Tischplatte
export function tischstange(s, x, [zx, zz], oben, tisch = TISCH, z = -HINTER) {
  s.zyl('edelstahl', STANGE, oben - tisch + .13, x, (oben + tisch - .13) / 2, z, { n: 20 });
  lage(s, [x, tisch, z], [0, atan2(-zz, zx), 0], q => { q.kasten('klemmgrau', .03, .14, .032, 0, -.048, 0).kasten('klemmgrau', .085, .013, .032, .05, .0075, 0).kasten('klemmgrau', .085, .015, .032, .05, -.11, 0).zyl('metall', .0052, .08, .072, -.108, 0, { n: 14 }).zyl('metall', .013, .005, .072, -.065, 0, { n: 20 }).zyl('metall', .003, .056, .072, -.142, 0, { ...quer, n: 10 }); q.zyl('metall', .0038, .03, -.028, -.02, 0, { ...quer, n: 12 }).zyl('schwarz', .011, .012, -.045, -.02, 0, { ...quer, n: 20 }); });
}
export const muffe = (s, x, y, nach = 0) => { s.kasten('muffengrau', .03, .034, .03, x, y, -HINTER).zyl('metall', .0032, .026, x, y + .004, -HINTER - .026, { ...tief, n: 12 }).zyl('schwarz', .009, .009, x, y + .004, -HINTER - .041, { ...tief, n: 18 }); if (nach) s.zyl('metall', .0042, HINTER + nach, x, y, (nach - HINTER) / 2, { ...tief, n: 14 }); }; // nach: Querstange bis zu diesem z
export const rolle = (s, x, y, R) => { lage(s, [x, y, 0], [0, 0, 0], q => scheibenrad(q, R, 0, .01)); muffe(s, x, y, .012); s.zyl('metall', .007, .004, x, y, .011, { ...tief, n: 18 }); };

// Stehen die Tische noch da, wo die Klemmen hin sollen? Und solange der Versuch steht, bleiben sie auch dort
export const tischAm = ([x, z]) => moebel.find(T => T.raum === 'A314' && T.plan.x === x && T.plan.z === z);
export const stehtRichtig = T => T && hypot(T.x - T.plan.x, T.z - T.plan.z) < .03 && abs(sin(T.w - (T.plan.dreh || 0) * Math.PI / 180)) < .03;
export function halteFest(tische, steht, name) { const vorher = auskunft.sperrt; auskunft.sperrt = T => steht() && tische.includes(T) ? 'erst abbauen: ' + name : vorher(T); }
