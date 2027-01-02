// Setzt zu jedem Versuch das Tafelbild zusammen. Vorderes Blatt: Titel, Skizze, Formeln mit Legende und Merksatz. Hinteres Blatt: die Frage,
// eine leere Messtabelle und ein leeres Diagramm zum Ausfüllen, bei Versuchen ohne Messung Platz für Beobachtung und Erklärung.
// Gezeichnet wird auf einem Blatt von 2,55 m × 0,97 m, tafelbild.js vergrößert es auf die Tafel im Raum.
import { Skizze } from './kreideskizze.js';
import { MECHANIK } from './tafelmechanik.js';
import { BAHNBILD } from './tafelbahnen.js';
import { WURFBILD } from './tafelwurf.js';
import { SCHRANKBILD } from './tafelschraenke.js';
import { WELLENBILD } from './tafelwellen.js';
import { SCHWINGBILD } from './tafelschwing.js';
import { RESONANZBILD } from './tafelresonanz.js';
import { FELDER } from './tafelfelder.js';
import { ELEKTRO } from './tafelelektro.js';
import { OPTIKBILD } from './tafeloptik.js';
import { DREHBILD } from './tafeldreh.js';
import { WELLENOPTIKBILD } from './tafelwellenoptik.js';
import { LABORBILD } from './tafellichtlabor.js';
import { WAGENBILD } from './tafelwagen.js';
import { VIRTUELLBILD } from './tafelvirtuell.js';
import { GROSSBILD } from './tafelgross.js';
import { GROSSBILD2 } from './tafelgross2.js';
import { GROSSBILD3 } from './tafelgross3.js';
import { GROSSBILD4 } from './tafelgross4.js';
import { GROSSBILD5 } from './tafelgross5.js';

export const BLATT = [2.55, .97], TAFELN = { ...MECHANIK, ...BAHNBILD, ...WURFBILD, ...SCHRANKBILD, ...WELLENBILD, ...SCHWINGBILD, ...RESONANZBILD, ...FELDER, ...ELEKTRO, ...OPTIKBILD, ...DREHBILD, ...WELLENOPTIKBILD, ...LABORBILD, ...WAGENBILD, ...VIRTUELLBILD, ...GROSSBILD, ...GROSSBILD2, ...GROSSBILD3, ...GROSSBILD4, ...GROSSBILD5 };
const { min, max } = Math, passend = (K, t, h, b) => { const w = K.breite(t, h); return w > b ? h * b / w : h; };
function kopf(K, titel, farbe = 'weiss') { const h = passend(K, titel, .078, 2.36), X = K.text(.08, .125, titel, h, farbe); K.unterstreiche(.07, X + .02, .163); }
export function vorne(K, id, titel) {
  const T = TAFELN[id]; kopf(K, T.titel || titel); T.s(new Skizze(K, .08, .22));
  // rechte Spalte: Formeln und Legende untereinander, bei Platzmangel gemeinsam verkleinert
  const x = 1.4, B = 1.07, setze = (k, malen) => {
    let y = .235; (T.f || []).forEach((t, i) => { const h = passend(K, t, (i ? .07 : .086) * k, B), m = K.masse(t, h), rand = i ? 0 : .022 * k; y += m.hoch + rand; if (malen) { const X = K.text(x, y, t, h, 'weiss'); if (!i) K.kasten(x - .035, y - m.hoch - .02, X - x + .07, m.hoch + m.tief + .042, 'rot'); } y += m.tief + rand + .035 * k; });
    y += .012 * k; (T.l || []).forEach(z => { const [f, t] = z.split('|'), h = passend(K, t, .046 * k, B); y += .046 * k; if (malen) K.text(x, y, t, h, f); y += .036 * k; }); return y; };
  let k = 1.12; while (setze(k) > .845 && k > .5) k -= .03; setze(k, true);
  if (T.m) K.text(.08, .928, T.m, passend(K, T.m, .05, 2.38), 'gelb');
}
const leer = (K, x, y, b, n, d = .1) => { for (let i = 0; i < n; i++) K.strichel(x, y + i * d, x + b, y + i * d + .002, 'weiss', .012); };
export function hinten(K, id, titel, frage = '') {
  const T = TAFELN[id], q = T.frage || frage; kopf(K, q || titel, 'gelb');
  if (T.r) { T.r(K, new Skizze(K, .08, .22)); return; }
  if (T.tab) {
    const n = T.tab.length, b = T.ax ? max(.95, min(1.4, n * .36)) : min(2.3, n * .5), x = .08, y = .34, h = .098, z = 6, hoch = min(.046, ...T.tab.map(t => passend(K, t, .046, b / n - .03)));
    for (let i = 0; i <= z; i++) K.linie([[x, y + i * h], [x + b, y + i * h + .003]], 'weiss', { dick: i ? .7 : 1.2 }); for (let i = 1; i < n; i++) K.linie([[x + b * i / n, y - .09], [x + b * i / n + .002, y + z * h]], 'weiss', { dick: .7 }); T.tab.forEach((t, i) => K.text(x + b * (i + .5) / n, y - .03, t, hoch, 'weiss', 'm'));
    if (T.ax) { const X = x + b + .24; K.achsen(X, .855, 2.42 - X, .6, T.ax[0], T.ax[1], .05); }
  } else {
    K.text(.08, .29, 'Beobachtung:', .055, 'blau'); leer(K, .08, .39, 2.3, 2); K.text(.08, .63, 'Erklärung:', .055, 'gruen'); leer(K, .08, .73, 2.3, 3);
  }
}
