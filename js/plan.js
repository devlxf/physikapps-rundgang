// Der Raumplan: reine Daten, ohne three.js. Er wird vom Rundgang selbst und
// vom Lichtrechner (werkzeuge/licht.mjs) benutzt – deshalb steht jedes Maß
// nur hier.
//
// Maße in Metern. x zeigt nach Osten (im Grundriss rechts), z nach Süden (im
// Grundriss unten), y nach oben. Nullpunkt: Nordwestecke von A314.
//
// Grundlage ist grundriss.svg. Der Plan ist eine Skizze; wo die Fotos andere
// Längenverhältnisse zeigen (Türen 1 m breit, Schränke 1,20 m breit), gelten
// die Fotos: Der Südgang ist deshalb 3 m statt rechnerisch 10 m breit. A315 ist
// aus den Fotos 120554 und 121406 ausgemessen (4,6 m breit, auf etwa 5 cm genau).

export const RAEUME = {
  A314:   { titel: 'A314', name: 'A314 · Physiksaal', x0: 0, x1: 8.5, z0: 0, z1: 9.7, h: 3.2, boden: 'gelb', wand: { N: 'putzgrau', S: 'putzgrau', W: 'putzgrau', O: 'sichtbeton' }, decke: 'loch', start: [6.9, 8.6, 0.55] },
  A315:   { titel: 'A315', name: 'A315 · Vorbereitung', x0: 0, x1: 8.5, z0: 9.95, z1: 14.55, h: 3.2, boden: 'gelb', wand: { N: 'putz', S: 'putz', W: 'putz', O: 'sichtbeton' }, decke: 'glatt', start: [7.75, 12.25, 1.45] },
  A316:   { titel: 'A316', name: 'A316 · Physiksaal', x0: 0, x1: 8.5, z0: 14.8, z1: 24.5, h: 3.2, boden: 'gelb', wand: { N: 'putzgrau', S: 'putzgrau', W: 'putzgrau', O: 'sichtbeton' }, decke: 'loch', start: [6.9, 15.9, 2.55] },
  A313:   { titel: 'A313', name: 'A313 · Sammlung', x0: 8.75, x1: 15.65, z0: 0, z1: 7.75, h: 3.2, boden: 'gelb', wand: { N: 'putz', S: 'putz', W: 'putz', O: 'putz' }, decke: 'loch', start: [14.4, 7.0, 0.5] },
  FLUR:   { titel: 'Flur', name: 'Flur', x0: 8.75, x1: 15.65, z0: 8, z1: 16.4, h: 3.1, boden: 'rot', wand: { N: 'beton', S: 'beton', W: 'beton', O: 'beton' }, decke: 'loch', start: [12.6, 14.6, 0.35] },
  GANGS:  { titel: 'Flur Süd', name: 'Flur', x0: 8.75, x1: 11.75, z0: 16.4, z1: 24.5, h: 3.1, boden: 'rot', wand: { N: 'beton', S: 'putz', W: 'beton', O: 'beton' }, decke: 'loch' },
  GANGO:  { titel: 'Flur Ost', name: 'Flur Ost', x0: 15.65, x1: 35, z0: 12.8, z1: 16.4, h: 3.1, boden: 'rot', wand: { N: 'rot', S: 'beton', W: 'beton', O: 'beton' }, decke: 'loch' },
  TREPPE: { titel: 'Treppenhaus', name: 'Treppenhaus', x0: 15.65, x1: 35, z0: 8, z1: 12.8, h: 3.1, boden: 'rot', wand: { N: 'putz', S: 'rot', W: 'putz', O: 'beton' }, decke: 'platten' },
  WC:     { titel: 'Toiletten', name: 'Toiletten', x0: 12, x1: 18, z0: 19.9, z1: 21.7, h: 2.7, boden: 'rot', wand: { N: 'putz', S: 'putz', W: 'putz', O: 'putz' }, decke: 'glatt' },
};

// Brüstungskanal hinten in A315. Die Front der Steckdosen liegt 6 cm vor der Wand.
export const KANAL315 = {x:5.8, y:1.22, z:RAEUME.A315.z1, abstand:.68, paar:.0355, front:.06};
export const SPIEGEL = RAEUME.A314.z0 + RAEUME.A316.z1; // A316 ist das Spiegelbild von A314: z wird zu SPIEGEL - z

// Fensterteilung (Anteile), abgelesen aus Foto 120003 (A316)
const FT = [.11, .13, .33, .17, .26];

// wand: 'x' = Wand quer zur x-Achse (läuft in Nord-Süd-Richtung), 'z' = umgekehrt.
// von/bis: Lage der beiden Wandflächen, a/b: Öffnung entlang der Wand, y0/y1: Höhe.
// 'seite' der Angel: 'a' oder 'b'; 'auf': +1/-1 = Tür schwenkt in positive/negative Richtung.
const tuer = (id, wand, von, bis, a, angel, auf, schilder) => ({ typ: 'tuer', id, wand, von, bis, a, b: a + 1, y0: 0, y1: 2.13, angel, auf, schilder });
export const OEFFNUNGEN = [
  tuer('A313-A314', 'x', 8.5, 8.75, .75, 'a', 1, ['A314', 'A313']),
  tuer('A314-Flur', 'x', 8.5, 8.75, 8.3, 'a', 1, ['Flur', 'A314']),
  tuer('A314-A315', 'z', 9.7, 9.95, 7.2, 'a', 1, ['A315', 'A314']),
  tuer('A315-Flur', 'x', 8.5, 8.75, 11.75, 'b', 1, ['Flur', 'A315']),
  tuer('A315-A316', 'z', 14.55, 14.8, 7.2, 'b', 1, ['A316', 'A315']),
  tuer('A316-Flur', 'x', 8.5, 8.75, 21.5, 'a', 1, ['Flur', 'A316']),
  tuer('A313-Flur', 'z', 7.75, 8, 14.2, 'b', 1, ['Flur', 'A313']),
  // Fenster nach Westen
  { typ: 'fenster', id: 'F314a', wand: 'x', von: -.3, bis: 0, a: .85, b: 4.95, y0: .95, y1: 2.8, teile: FT },
  { typ: 'fenster', id: 'F314b', wand: 'x', von: -.3, bis: 0, a: 5.25, b: 9.35, y0: .95, y1: 2.8, teile: FT },
  { typ: 'fenster', id: 'F315', wand: 'x', von: -.3, bis: 0, a: 10.7, b: 14.4, y0: .95, y1: 2.8, teile: FT },
  { typ: 'fenster', id: 'F316a', wand: 'x', von: -.3, bis: 0, a: 15.15, b: 19.25, y0: .95, y1: 2.8, teile: FT },
  { typ: 'fenster', id: 'F316b', wand: 'x', von: -.3, bis: 0, a: 19.55, b: 23.65, y0: .95, y1: 2.8, teile: FT },
  // A313 zum Lichthof
  { typ: 'fenster', id: 'F313a', wand: 'x', von: 15.65, bis: 15.95, a: .75, b: 3.6, y0: .95, y1: 2.8, teile: [.2, .3, .2, .3] },
  { typ: 'fenster', id: 'F313b', wand: 'x', von: 15.65, bis: 15.95, a: 3.85, b: 5.9, y0: .95, y1: 2.8, teile: [.3, .4, .3] },
  // Südende des Flurs: Glastür zum Durchgang
  { typ: 'fenster', id: 'FSued', wand: 'z', von: 24.5, bis: 24.75, a: 8.8, b: 11.7, y0: 0, y1: 2.55, teile: [.19, .31, .31, .19], glastuer: true },
  // Treppenhaus: Glasfassade nach Norden
  ...[0, 1, 2, 3].map(i => ({ typ: 'fenster', id: 'FN' + i, wand: 'z', von: 7.8, bis: 8, a: 16.05 + i * 4.75, b: 20.45 + i * 4.75, y0: .05, y1: 3.02, teile: [.25, .25, .25, .25], riegel: 1.05, fassade: true })),
  // Glaswand Flur / Treppenhaus mit offener Tür
  { typ: 'glaswand', id: 'GW', wand: 'x', von: 15.65, bis: 15.65, a: 8, b: 12.6, y0: 0, y1: 3.05 },
  { typ: 'glaswand', id: 'GS1', wand: 'z', von: 12.8, bis: 12.8, a: 15.85, b: 19.6, y0: 0, y1: 3.05 },
  { typ: 'glaswand', id: 'GS2', wand: 'z', von: 12.8, bis: 12.8, a: 31.2, b: 34.9, y0: 0, y1: 3.05 },
  // Offene Übergänge
  { typ: 'offen', id: 'O1', wand: 'z', von: 16.4, bis: 16.4, a: 8.75, b: 11.75, y0: 0, y1: 3.1 },
  { typ: 'offen', id: 'O2', wand: 'x', von: 15.65, bis: 15.65, a: 12.8, b: 16.4, y0: 0, y1: 3.1 },
  { typ: 'offen', id: 'OWC', wand: 'x', von: 11.75, bis: 12, a: 20.05, b: 21.55, y0: 0, y1: 2.5, laibung: true },
  { typ: 'aufzug', id: 'LIFT', wand: 'z', von: 16.4, bis: 16.65, a: 12.95, b: 14.35, y0: 0, y1: 2.3 },
];
// Treppenloch im Boden des Treppenhauses
export const TREPPENLOCH = { x0: 20.4, x1: 31, z0: 10.6, z1: 12.8 };

// Türen, die nur aufgesetzt sind (dahinter ist nichts nachgebaut).
// blick: Richtung, in die die Wandfläche zeigt
export const BLINDTUEREN = [
  { x: 11.75, z: 18.6, blick: 'W', art: 'holz', schild: 'Technik' },
  ...[16.1, 18.3, 20.4].map(x => ({ x, z: 16.4, blick: 'N', art: 'holz' })),
  ...[22.9, 26.2, 29.6].map(x => ({ x, z: 16.4, blick: 'N', art: 'hoch' })),
  { x: 13.6, z: 21.7, blick: 'N', art: 'grau', schild: 'WC' }, { x: 15.4, z: 21.7, blick: 'N', art: 'grau', schild: 'WC' }, { x: 14.2, z: 19.9, blick: 'S', art: 'grau' },
];

// Die schmalen Felder der Raumfenster sind Drehkippflügel (fensterfluegel.js), die breiten stehen fest
export const istFluegel = (o, i) => /^F31/.test(o.id) && o.teile[i] < Math.min(...o.teile) + .07;

// ---------------------------------------------------------------- Schränke
// blick: Himmelsrichtung, in die die Schranktüren zeigen. (x, z) ist die von
// vorn gesehen LINKE vordere Ecke, y die Unterkante. id verweist auf
// daten/schraenke.json (Regalböden und Fotos).
// Steckbriefe an den Türen, von links nach rechts (Nummern der Dateien im Ordner Steckbriefe)
export const STECKBRIEFE = {
  A314: [6, 7, 9, 10, 22, 26, 31, 34, 33, 35, 32, 38, 45, 18],
  A316: [51, 54, 56, 61, 64, 65, 67, 69, 70, 72, 73, 76, 77, 78],
  A313: [20, 21, 23, 28, 8, 24, 25, 29],
};
const steck = (raum, i) => [0, 1].map(k => 'steck_' + String(STECKBRIEFE[raum][2 * i + k]).padStart(2, '0'));
const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const SCHRAENKE = [
  ...reihe(7, i => ({ id: `A314-${i + 1}`, raum: 'A314', blick: 'S', x: .05 + i * 1.2, z: .53, y: 0, b: 1.2, plakate: steck('A314', i) })),
  ...reihe(7, i => ({ id: `A316-${i + 1}`, raum: 'A316', blick: 'N', x: 8.45 - i * 1.2, z: SPIEGEL - .53, y: 0, b: 1.2, plakate: steck('A316', i), orbital: { 7: 'orb_8', 8: 'orb_9', 9: 'orb_10' } })),
  ...reihe(4, i => ({ id: `A315-${i + 1}`, raum: 'A315', blick: 'S', x: 2.1 + i * 1.2, z: 10.48, y: 0, b: 1.2, glas: true })),
  ...reihe(4, i => ({ id: `A315-O${i + 1}`, raum: 'A315', blick: 'S', x: 2.1 + i * 1.2, z: 10.48, y: 2.09, b: 1.2, ober: true })),
  { id: 'A315-H1', raum: 'A315', blick: 'N', x: 7.0, z: 14.19, y: 1.42, b: 1.2, ober: true },
  { id: 'A315-H2', raum: 'A315', blick: 'N', x: 5.8, z: 14.19, y: 1.42, b: 1.2, ober: true },
  { id: 'A315-R', raum: 'A315', blick: 'N', x: 4.6, z: 14.13, y: 2.09, b: 1.2, ober: true },
  { id: 'A315-S', raum: 'A315', blick: 'W', x: 3.08, z: 14.0, y: 1.55, b: .46, ober: true, strahlung: true },
  ...reihe(4, i => ({ id: `A313-${i + 1}`, raum: 'A313', blick: 'O', x: 9.28, z: 7.0 - i * 1.11, y: 0, b: 1.11, glas: true })),
  { id: 'A313-5', raum: 'A313', blick: 'O', x: 9.28, z: 7.0 - 4 * 1.11, y: 0, b: .56, glas: true },
  ...reihe(4, i => ({ id: `A313-O${i + 1}`, raum: 'A313', blick: 'O', x: 9.28, z: 7.0 - i * 1.11, y: 2.09, b: 1.11, ober: true })),
  { id: 'A313-O5', raum: 'A313', blick: 'O', x: 9.28, z: 7.0 - 4 * 1.11, y: 2.09, b: .56, ober: true },
  ...reihe(4, i => ({ id: `A313-N${i + 1}`, raum: 'A313', blick: 'S', x: 10.8 + i * 1.2, z: .53, y: 0, b: 1.2, plakate: steck('A313', i) })),
  // Medienschränke neben den Tafeln
  { id: 'MED-U', raum: 'A314', blick: 'N', x: 2.3, z: 9.12, y: .1, b: 1.16, ober: true, sockel: true, name: 'Spülenschrank' },
  { id: 'MED-O', raum: 'A314', blick: 'N', x: 2.3, z: 9.44, y: 1.38, b: 1.16, ober: true, tiefe: .2, name: 'Verteilerkasten' },
  { id: 'MED-U', raum: 'A316', blick: 'S', x: 1.14, z: SPIEGEL - 9.12, y: .1, b: 1.16, ober: true, sockel: true, name: 'Spülenschrank' },
  { id: 'MED-O', raum: 'A316', blick: 'S', x: 1.14, z: SPIEGEL - 9.44, y: 1.38, b: 1.16, ober: true, tiefe: .2, name: 'Verteilerkasten' },
];
export const SCHRANK_H = 2.05;                       // Außenhöhe der großen Schränke
export const DREH = { S: 0, N: Math.PI, O: Math.PI / 2, W: -Math.PI / 2 };

// ---------------------------------------------------------------- Möbel
// Jedes Möbel: art, Raum, Mittelpunkt x/z, Größe b (entlang der Breite) × t,
// dreh in Grad. Die Bauweise der Arten steht in moebel.js.
const M = (art, raum, x, z, o = {}) => ({ art, raum, x, z, dreh: 0, ...o });
function saal(raum, sp) {
  // sp(z): Abstand von der Schrankwand -> z; A316 ist das Spiegelbild von A314
  const m = [], d = raum === 'A314' ? 0 : 180;
  const reihenL = [1.95, 3.1, 4.25, 5.4, 6.5], reihenR = [1.95, 3.15, 4.35, 5.55];
  for (const z of reihenL) for (const x of [1.55, 2.86]) m.push(M('tisch', raum, x, sp(z), { b: 1.3, t: .65, dreh: d }));
  for (const z of reihenR) for (const x of [5.25, 6.56]) m.push(M('tisch', raum, x, sp(z), { b: 1.3, t: .65, dreh: d }));
  reihenL.forEach((z, i) => [1.25, 1.85, 2.56, 3.16].forEach((x, k) => m.push(M('stuhl', raum, x, sp(z - .48 - ((i * 3 + k * 5) % 4) * (i > 3 ? .012 : .03)), { dreh: d + ((i * 7 + k * 11) % 9 - 4) }))));
  reihenR.forEach((z, i) => [4.95, 5.55, 6.26, 6.86].forEach((x, k) => m.push(M('stuhl', raum, x, sp(z - .48 - ((i * 5 + k * 3) % 4) * .03), { dreh: d + ((i * 5 + k * 13) % 9 - 4) }))));
  m.push(M('pult', raum, 2.45, sp(7.65), { b: 1.8, t: .8, dreh: d }));
  m.push(M('drehstuhlHolz', raum, 1.15, sp(8.45), { dreh: d + 200 }));
  m.push(M('medien', raum, 1.72, sp(9.7), { b: 1.16, t: .58, dreh: d }));
  m.push(M('tafel', raum, 3.95, sp(9.7), { t: .1, dreh: d, ...(raum === 'A314' ? { b: 2.9, h: 1.2, vorn: .8, hinten: .63 } : { b: 2.6, h: 1.02, vorn: 1.79, hinten: .75 }) }));
  m.push(M('garderobe', raum, .27, sp(1.5), { b: 1.2, t: .4, dreh: 90 }));
  m.push(M('halter', raum, raum === 'A314' ? .02 : 8.48, raum === 'A314' ? .7 : sp(1.05), { dreh: raum === 'A314' ? 90 : -90 }));
  if (raum === 'A316') m.push(M('projektorwagen', raum, .75, sp(7.35), { b: .62, t: .5, dreh: 90 }));
  m.push(M('deckensystem', raum, 4.25, sp(5), { spiegel: d ? -1 : 1 }));
  return m;
}
export const FENSTERTISCH = ['A313', 15.02, 2.2];
export const MOEBEL = [
  ...saal('A314', z => z), ...saal('A316', z => SPIEGEL - z),
  // A315
  M('arbeitsplatte', 'A315', .4, 12.25, { b: 4.6, t: .72, dreh: 90 }), // reicht von Wand zu Wand
  M('drehstuhl', 'A315', 1.3, 11.55, { dreh: 70 }), M('drehstuhl', 'A315', 1.4, 13.2, { dreh: 110 }),
  M('schreibtisch', 'A315', 2.45, 13.4, { b: 1.7, t: .8, dreh: 90 }),
  M('rolltisch', 'A315', 3.8, 12.3, { b: 1.3, t: .65, dreh: 88 }),
  M('rolltisch', 'A315', 4.95, 12.45, { b: 1.3, t: .75, dreh: 90, belegt: 'drehteller' }),
  M('rolltisch', 'A315', 5.42, 13.74, { b: 1.5, t: .7 }),
  M('rolltisch', 'A315', 2.65, 12.17, { b: 1.25, t: .75, dreh: 180, belegt: 'kisten' }), M('papierkorb', 'A315', 1.65, 10.37),
  M('regal', 'A315', 4.0, 14.34, { b: 1.2, t: .4 }),
  M('waschbecken', 'A315', 1.1, 9.95, { dreh: 0 }),
  M('kabelstaender', 'A315', 6.62, 13.5, { farbe: 'rotblau', dreh: 80 }),
  M('stangen', 'A315', 8.5, 13.95, { b: 1.16, dreh: -90 }), M('leiter', 'A315', 6.98, 10.2),
  M('kabelleiste', 'A315', 8.5, 10.615, { b: 1.23, dreh: -90 }), M('verbandkasten', 'A315', 8.5, 13.07, { dreh: -90 }), M('tuerkorb','A314',8.29,7.56), M('tuerkorb','A315',8.27,10.87), M('tuerkorb','A316',8.28,23.19),
  // A313
  ...[2.45, 5.6].flatMap(z => [
    M('medienzelle', 'A313', 12.32, z, { b: 1.8, t: .34, dreh: 90 }),
    M('labortisch', 'A313', 11.73, z, { b: 1.8, t: .8, dreh: 90 }), M('labortisch', 'A313', 10.93, z, { b: 1.8, t: .8, dreh: 90 }),
    M('rolltisch', 'A313', 12.9, z, { b: 1.6, t: .75, dreh: 90, belegt: z > 4 ? 'vakuum' : 'netzteil' }),
  ]),
  M('rolltisch', ...FENSTERTISCH, { b: 1.6, t: .75, dreh: 90 }),
  ...[[10.95, 1.3, 0], [11.6, 1.27, 12], [11.0, 6.85, 180], [11.7, 6.88, 168]].map(([x, z, d]) => M('drehstuhlHolz', 'A313', x, z, { dreh: d, stern: 'schwarz' })),
  M('tafel', 'A313', 11.7, 7.75, { b: 2.8, h: 1.1, t: .1, hoch: 1.65 }), M('kabelwand', 'A313', 11.7, 7.75, { b: 2.8, t: .12 }),
  M('leiter', 'A313', 9.02, 7.08, { dreh: -90 }),
  M('waschbecken', 'A313', 8.75, 7.38, { dreh: 90 }),
  M('holzplatte', 'A313', 9.55, .1), M('gaerballon', 'A313', 10.42, .34), M('loescher', 'A313', 15.55, 6.6, { dreh: -90 }),
  M('kabelstaender', 'A313', 9.51, 7.15, { dreh: 32, farbe: 'blaugelb' }),
  M('aufschrank313', 'A313', 13.2, .28), M('aufschrank314', 'A314', 5.4, .28),
  // Flur und Treppenhaus
  M('runderTisch', 'TREPPE', 17.7, 9.75), ...[8, -11, 3, 13, -6, -2].map((d, i) => { const w = i * Math.PI / 3 + .3; return M('stuhlRund', 'TREPPE', 17.7 + Math.sin(w) * .82, 9.75 + Math.cos(w) * .82, { dreh: w * 180 / Math.PI + 180 + d, farbe: i % 2 ? 'schaleGruen' : 'schale' }); }),
  M('abfall', 'TREPPE', 16.05, 8.45), M('abfall', 'GANGS', 9.05, 24.15),
  M('vitrine', 'FLUR', 8.75, 15.2, { b: 1.9, dreh: 90 }),
];

// Terminals an den Energieschienen der Säle. vorn: Richtung der Anschlüsse (z),
// beim Lehrerterminal zur Tafel, sonst zu den Schülern. Eingeklappt liegt der
// Arm in dieser Richtung unter der Schiene. Gefahren wird je Schiene, also links
// und rechts getrennt; die Seiten zählen wie vom Pult aus mit Blick zur Klasse.
export const TERMINALS = ['A314', 'A316'].flatMap(raum => {
  const k = raum === 'A314' ? 1 : -1, sp = z => k > 0 ? z : SPIEGEL - z, t = (x, z, gruppe, lehrer = false) => ({ raum, x, z: sp(z), vorn: lehrer ? k : -k, gruppe, lehrer });
  return [t(2.15, 7.62, 'Lehrer', true), ...[6.32, 5.02, 3.72, ...(raum === 'A316' ? [2.42] : [])].map(z => t(2.15, z, 'Fensterseite')), ...[6.1, 4.9, 3.7, 2.5].map(z => t(6.35, z, 'Türseite'))];
});

export const TERMINALSEITEN = { A314: { links: 'Fensterseite', rechts: 'Türseite' }, A316: { links: 'Türseite', rechts: 'Fensterseite' } };

// ---------------------------------------------------------------- Leuchten
// Pendelleuchten: strahlen nach oben und unten. Runde Leuchten: Flur.
// Die letzte Angabe ist der Lichtkanal, siehe KANAELE.
const pl = (raum, x, z, l, kanal, quer = false) => ({ art: 'pendel', raum, x, z, l, quer, y: 2.72, kanal });
const rl = (raum, x, z) => ({ art: 'rund', raum, x, z, y: 2.98, kanal: 0 });
export const LEUCHTEN = [
  pl('A314', 1.0, 4.6, 6.6, 2), pl('A314', 4.4, 4.6, 6.6, 3), pl('A314', 7.6, 4.6, 6.6, 4), pl('A314', 4.2, 8.75, 2.6, 5, true),
  pl('A316', 1.0, 19.9, 6.6, 2), pl('A316', 4.4, 19.9, 6.6, 3), pl('A316', 7.6, 19.9, 6.6, 4), pl('A316', 4.2, 15.75, 2.6, 5, true),
  pl('A315', 6.05, 12.28, 3.2, 1), pl('A315', 2.3, 12.28, 3.2, 2),
  pl('A313', 14.2, 3.9, 5.6, 2), pl('A313', 10.6, 3.9, 5.6, 3),
  rl('FLUR', 10.4, 9.7), rl('FLUR', 13.7, 9.7), rl('FLUR', 10.4, 12.6), rl('FLUR', 13.7, 13.0), rl('FLUR', 10.4, 15.4),
  ...[18, 20.6, 23.2].map(z => rl('GANGS', 10.25, z)), ...[17.6, 21, 24.4, 27.8, 31.2, 34].map(x => rl('GANGO', x, 14.6)),
  rl('TREPPE', 17.7, 11.4), rl('TREPPE', 33, 10.4), rl('WC', 14, 20.8), rl('WC', 16.6, 20.8),
];
// Lichtkanäle: Was sich einzeln schalten oder abdunkeln lässt, rechnet der
// Lichtrechner getrennt. Zuerst die Fenster (Kennung), dann die Lampengruppen.
// Räume ohne Eintrag haben nur einen Kanal.
export const KANAELE = {
  A314: [{ fenster: 'F314b', name: 'vorne' }, { fenster: 'F314a', name: 'hinten' }, { lampe: 'Fenster' }, { lampe: 'Mitte' }, { lampe: 'Tür' }, { lampe: 'Tafel' }],
  A316: [{ fenster: 'F316a', name: 'vorne' }, { fenster: 'F316b', name: 'hinten' }, { lampe: 'Fenster' }, { lampe: 'Mitte' }, { lampe: 'Tür' }, { lampe: 'Tafel' }],
  A315: [{ fenster: 'F315', name: '' }, { lampe: 'vorne' }, { lampe: 'hinten' }],
  A313: [{ fenster: 'F313b', name: 'vorne' }, { fenster: 'F313a', name: 'hinten' }, { lampe: 'vorne' }, { lampe: 'hinten' }],
};
export const KANALZAHL = 6; // höchstens
export const fensterkanal = (raum, id) => Math.max(0, (KANAELE[raum] || []).findIndex(k => k.fenster === id));
// Beleuchtete Fluchtwegschilder über den Türen: Mitte des Schilds und Richtung in
// den Raum. Ihr schwaches Licht bleibt, wenn alles andere aus ist.
export const NOTLICHT = { A314: [8.46, 2.3, 8.8, -1, 0], A316: [8.46, 2.3, 22, -1, 0], A315: [8.46, 2.3, 12.25, -1, 0], A313: [14.7, 2.3, 7.71, 0, -1] };
// Oberlicht im Treppenhaus (Foto 123001)
export const OBERLICHT = { raum: 'TREPPE', x0: 17.2, x1: 18.8, z0: 9.6, z1: 11.0 };

// ---------------------------------------------------------------- abgeleitet
// Feste Körper für Schattenwurf (Lichtrechner) und Kollision (Rundgang):
// [x0, y0, z0, x1, y1, z1, Rückstrahlung, begehbar darunter?]
export const schrankMass = s => ({
  t: s.id === 'A315-S' ? .32 : s.tiefe || (s.id.startsWith('A315-H') ? .36 : s.id === 'A315-R' ? .42 : .53),
  h: s.ober ? ({ 'MED-U': .62, 'MED-O': .8, 'A315-S': .66 }[s.id] || (s.id.startsWith('A315-H') ? .7 : s.id.startsWith('A313-O') ? .94 : .8)) : SCHRANK_H,
});
// Was sich verschieben oder verstellen lässt, fehlt in koerper() und feinteile()
// und wirft deshalb keinen vorberechneten Schatten: js/beweglich.js legt einen
// mitwandernden darunter.
export const BEWEGLICH = new Set(['garderobe', 'tisch', 'stuhl', 'stuhlRund', 'drehstuhl', 'drehstuhlHolz', 'labortisch', 'schreibtisch', 'runderTisch', 'pult', 'rolltisch', 'projektorwagen']);
// Seitlicher Freiraum ab Scharnier. Der Griff ragt rund 5 cm vor das Türblatt.
// Bei den wandnahen Schränken begrenzt er den Winkel schon kurz vor 90°.
export function schrankAnschlag(p,seite) {
  const r=RAEUME[p.raum], rechts=seite>0;
  const platz={
    S:rechts?r.x1-p.x-p.b:p.x-r.x0, N:rechts?p.x-p.b-r.x0:r.x1-p.x,
    O:rechts?p.z-p.b-r.z0:r.z1-p.z, W:rechts?r.z1-p.z-p.b:p.z-r.z0
  }[p.blick]-.008;
  const b=p.b<.7?p.b:p.b/2, frei=winkel=>{
    const c=-Math.cos(winkel), s=Math.sin(winkel);
    return Math.max(.023*s+Math.max(0,c*b),.052*s+c*(b-.05))<=platz;
  };
  if(frei(1.95))return 1.95;
  let min=0,max=1.95;
  for(let i=0;i<16;i++){
    const m=(min+max)/2;
    if(frei(m))min=m;else max=m;
  }
  return min;
}

const GEDREHT = m => Math.round(Math.abs(m.dreh) / 90) % 2 === 1;
export function koerper() {
  const k = [], q = (raum, x, z, b, t, y0, y1, r, frei) => k.push({ raum, x0: x - b / 2, x1: x + b / 2, y0, y1, z0: z - t / 2, z1: z + t / 2, r, frei });
  for (const s of SCHRAENKE) {
    const { t, h } = schrankMass(s);
    const r = { S: [s.x, s.z - t, s.x + s.b, s.z], N: [s.x - s.b, s.z, s.x, s.z + t], O: [s.x - t, s.z - s.b, s.x, s.z], W: [s.x, s.z, s.x + t, s.z + s.b] }[s.blick];
    k.push({ raum: s.raum, x0: r[0], z0: r[1], x1: r[2], z1: r[3], y0: s.y, y1: s.y + h, r: .75, frei: s.y > 1.9, schrank: s });
  }
  for (const m of MOEBEL) if (!BEWEGLICH.has(m.art)) {
    const g = GEDREHT(m), b = g ? m.t : m.b, t = g ? m.b : m.t;
    switch (m.art) {
      case 'arbeitsplatte':
        q(m.raum, m.x, m.z, b, t, .71, .75, .7); break;
      case 'medienzelle': q(m.raum, m.x, m.z, b, t, 0, .92, .6); break;
      case 'medien': { const v = m.dreh ? 1 : -1; q(m.raum, m.x, m.z + v * .3, b, .6, .72, .92, .7); q(m.raum, m.x - (b / 2 + .2), m.z + v * .27, .32, .32, .01, .56, .15); break; }
      case 'regal': q(m.raum, m.x, m.z, b, t, 0, 2.08, .4); k.at(-1).hohl = true; break;   // offen: Licht fällt hinein
      case 'abfall': q(m.raum, m.x, m.z, .4, .4, 0, .8, .3); break;
      case 'holzplatte': q(m.raum, m.x, m.z, .95, .16, 0, 1.75, .3); break;
      case 'gaerballon': q(m.raum, m.x, m.z, .52, .48, .44, .46, .4); q(m.raum, m.x, m.z, .58, .52, .78, .8, .4); break;
      case 'stangen': q(m.raum, m.x - .09, m.z, .16, m.b, 0, 1.2, .25); break;
      case 'waschbecken': q(m.raum, m.x + (m.dreh ? .22 : 0), m.z + (m.dreh ? 0 : .22), .42, .42, .78, .92, .8); break;
      case 'kabelstaender': q(m.raum, m.x, m.z, .32, .32, .9, 1.5, .2); break;
      case 'leiter': q(m.raum, m.x, m.z, m.dreh ? .5 : .12, m.dreh ? .12 : .5, 0, 2.6, .5); break;
      case 'deckensystem': for (const x of [2.05, 6.35]) q(m.raum, x, m.z, .16, 7.4, 2.42, 2.56, .5, true); break;
    }
  }
  return k;
}
// Zusätzliche feine Teile, die nur für den Schattenwurf zählen: Beine, Kufen,
// Blenden. Maße wie in moebel.js.
export function feinteile() {
  const k = [];
  for (const m of MOEBEL) if (!BEWEGLICH.has(m.art)) {
    const w = Math.round(m.dreh / 90) * Math.PI / 2, c = Math.round(Math.cos(w)), s = Math.round(Math.sin(w)), { b, t } = m;
    // (dx, dz) in Möbelkoordinaten, Größe bx × bz
    const q = (dx, dz, bx, bz, y0, y1, r = .15) => { const x = m.x + c * dx + s * dz, z = m.z - s * dx + c * dz, X = c ? bx : bz, Z = c ? bz : bx; k.push({ raum: m.raum, x0: x - X / 2, x1: x + X / 2, z0: z - Z / 2, z1: z + Z / 2, y0, y1, r }); };
    const beide = f => { f(-1); f(1); };
    switch (m.art) {
      case 'arbeitsplatte': for (const x of [1.64, -2.02]) q(x, .012, .42, .56, .06, .665, .7); break; // Rollcontainer
      case 'regal': beide(v => q(v * (b / 2 - .011), 0, .022, t, 0, 2.08, .7)); q(0, t / 2 - .005, b, .012, 0, 2.08, .7); for (const y of [.06, .42, .78, 1.13, 1.48]) q(0, 0, b - .04, t - .02, y - .011, y + .011, .7); for (const [y, h] of [[.42, .24], [.78, .25], [1.13, .3]]) q(0, .05, b - .1, .2, y + .01, y + h, .3); break;
      case 'deckensystem': for (const z of [2.9, -3.3]) q(0, z * (m.spiegel || 1), 6.9, .15, 2.43, 2.56, .5); break;
    }
  }
  return k;
}
// Feuerlöschernischen in den Flurwänden: nur in der Wandfläche des Flurs offen, nicht zum Raum dahinter
export const NISCHEN = [
  { raum: 'FLUR', seite: 'N', lage: 8, a: 13.28, b: 13.68, y0: .605, y1: 1.695, tief: .2, hausalarm: true },
  { raum: 'GANGS', seite: 'W', lage: 8.75, a: 23.4, b: 23.8, y0: .605, y1: 1.695, tief: .2 },
];
// Öffnungen in der Fläche einer Raumseite: [{a, b, y0, y1, o}]
export function loecher(name, seite) {
  const r = RAEUME[name], quer = seite === 'W' || seite === 'O';
  const lage = { W: r.x0, O: r.x1, N: r.z0, S: r.z1 }[seite], [u0, u1] = quer ? [r.z0, r.z1] : [r.x0, r.x1];
  return OEFFNUNGEN.filter(o => o.wand === (quer ? 'x' : 'z') && (Math.abs(o.von - lage) < .02 || Math.abs(o.bis - lage) < .02) && o.b > u0 + .01 && o.a < u1 - .01)
    .map(o => ({ a: Math.max(o.a, u0), b: Math.min(o.b, u1), y0: o.y0, y1: Math.min(o.y1, r.h), o })).sort((p, q) => p.a - q.a);
}
export function raumBei(x, z) {
  for (const n in RAEUME) { const r = RAEUME[n]; if (x >= r.x0 - .13 && x <= r.x1 + .13 && z >= r.z0 - .13 && z <= r.z1 + .13) return n; }
  return null;
}
