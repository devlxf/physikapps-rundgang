// Gemeinsames der Versuche mit dem Stroboskop MOVISTROB (rotorversuch.js, resonanzmodell.js): Warnung, Bedienung, Takt der Blitze und ihr Licht.
// Jeder Blitz beleuchtet die Umgebung wirklich (Punktlicht in material.js), dazu knackt die Lampe. Dazwischen ist es fast dunkel.
// Flackern kann bei fotosensibler Epilepsie einen Anfall auslösen. Deshalb gilt hier die Grenze, die auch für Webseiten empfohlen wird (WCAG 2.3.1):
// Große Flächen werden durch einen Blitz um weniger als ein Zehntel der größten Helligkeit heller, kräftig leuchtet nur die kleine Lampe.
// Wer es ruhig braucht, schaltet auf „ruhiges Bild“; hat das Gerät „weniger Bewegung“ eingestellt, ist das schon gewählt.
import * as THREE from 'three';
import { schrift } from './nachbau.js';
import { knopf, tasten, display } from './messgeraete.js';
import { leuchten } from './versuchsaufbau.js';
import { blitzlicht } from './material.js';
import { MV, MVT } from './movistrob.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { min, max, exp, floor, round } = Math;
const TEXT = ['Achtung, Lichtblitze!', 'Flackerndes Licht kann bei Menschen mit', 'fotosensibler Epilepsie einen Anfall auslösen,', 'besonders zwischen 3 und 30 Blitzen je Sekunde.', 'Vor dem Einschalten alle fragen. Wer betroffen', 'ist oder es nicht weiß, verlässt vorher den Raum.', 'Auch der Bildschirm blitzt gleich, aber gedämpft.', 'Ohne Blitzen: unten „ruhiges Bild“ wählen.'];
const ruhigGewuenscht = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0;
export const strobowerte = () => ({ gefragt: false, blitzt: false, bereich: 0, proMin: 0, tz: 9, gezeigt: '', grob: 5, fein: 0, tb: 0, takt: 0, pegel: 0, sanft: ruhigGewuenscht(), bilder: [] });
export const blitzfrequenz = v => { const [a, b] = MV.bereiche[v.bereich]; return max(a, min(b, v.grob + v.fein)); };
const warnbild = (g, b, h) => {
  g.fillStyle = '#ffd21f'; g.fillRect(0, 0, b, h); g.fillStyle = '#17181a'; g.fillRect(5, 5, b - 10, h - 10); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(36, 16); g.lineTo(58, 54); g.lineTo(14, 54); g.fill(); g.fillStyle = '#17181a'; g.beginPath(); g.moveTo(39, 22); g.lineTo(30, 40); g.lineTo(36, 40); g.lineTo(32, 52); g.lineTo(43, 35); g.lineTo(37, 35); g.fill();
  TEXT.forEach((t, i) => schrift(g, t, i ? 16 : 68, i ? 52 + i * 18 : 35, i ? 13 : 19, i ? '#f5f3ea' : '#ffd21f', i ? 500 : 800, 'left'));
};
// Felder für die Bedienung; v braucht strobowerte(), dunkelknopf, wechsleLicht() und hell. wenn: nur dann zeigen
export function strobofelder(v, wenn = () => true) {
  const da = f => () => wenn() && f(); return [
    { art: 'bild', name: 'Warnung vor Lichtblitzen: Flackerndes Licht kann bei fotosensibler Epilepsie einen Anfall auslösen', b: 340, h: 194, zeichne: warnbild, wenn: da(() => !v.gefragt) },
    { ...v.wahl('Blitze auf dem Bildschirm', 'sanft', ['sichtbar, gedämpft', 'ruhiges Bild'], i => { v.sanft = i; v.bilder = []; }), wenn },
    { ...tasten(knopf('Alle gefragt, niemand ist betroffen', () => { v.gefragt = true; Ton.riegel(); }, true)), wenn: da(() => !v.gefragt) },
    { ...tasten(v.dunkelknopf, knopf(() => v.blitzt ? 'Blitzlampe aus' : 'Movistrob und Blitzlampe an', () => schalteBlitz(v), false, () => !v.gefragt)), wenn },
    { ...v.wahl('Bereichstaste am Movistrob', 'bereich', ['I: 2 bis 20 Hz', 'II: 8 bis 80 Hz', 'III: 32 bis 320 Hz'], i => { v.bereich = i; const [a, b] = MV.bereiche[i]; v.grob = max(a, min(b, v.grob)); v.fein = 0; Ton.riegel(); }), wenn: da(() => v.gefragt) },
    ...MV.bereiche.map(([a, b], i) => ({ ...v.regler('Zehngang-Knopf: Blitzfrequenz', 'grob', a, b, i ? i > 1 ? 1 : .5 : .1, 'Hz', i > 1 ? 0 : 1), wenn: da(() => v.gefragt && v.bereich === i) })),
    { ...v.regler('ein wenig weiterdrehen', 'fein', -.25, .25, .01, 'Hz', 2), wenn: da(() => v.gefragt) }, { ...v.wahl('Anzeige am Movistrob', 'proMin', ['Blitze je Sekunde', 'Blitze je Minute (RPM)'], i => { v.proMin = i; v.tz = 9; Ton.riegel(); }), wenn: da(() => v.gefragt) }];
}
export function schalteBlitz(v) { if (!v.gefragt) return; v.blitzt = !v.blitzt; Object.assign(v, { tz: 9, tb: 0, takt: 0, pegel: 0, bilder: [] }); if (v.blitzt && !v.hell) v.wechsleLicht(); if (!v.blitzt) blitzAus(v); Ton.riegel(); v.key = null; }
export function blitzAus(v) { if (v.t.raum) blitzlicht(v.t.raum); else for (const r of ['A314', 'A316']) blitzlicht(r); summen(0, 0, 'blitz'); }
// Je Bild: Liefert für jeden neuen Blitz, wie viele Sekunden er her ist
export function blitzSchritt(v, dt, hoerbar = true) {
  if (!v.blitzt) return []; const f = blitzfrequenz(v); v.tz += dt; if (v.tz > 2) { v.tz = 0; const n = v.proMin ? f * 60 : f; v.gezeigt = v.proMin ? String(round(n)).padStart(5, '0') : n.toFixed(2).padStart(5, '0'); }
  v.tb += dt; const alt = floor(v.takt); v.takt += f * dt; const n = floor(v.takt), neu = []; for (let k = max(alt + 1, n - 8); k <= n; k++) neu.push((v.takt - k) / f); v.pegel = v.sanft ? 1 : min(1, v.pegel * exp(-dt / .018) + (neu.length ? 1 : 0)); if (hoerbar && neu.length && f <= 25) Ton.tick(.45); summen(hoerbar && f > 25 ? .008 : 0, f, 'blitz'); return neu;
}
// So hell sieht man ein Bild, das ein Blitz vor alter Sekunden gezeigt hat (Nachbild)
export const nachbild = (v, alter) => v.sanft ? alter < .45 ? 1 : 0 : exp(-alter / .11);
// Anzeige, Leuchttasten und Kippschalter am Steuerkasten bei K = [x, z, Drehung], Lampe bei L = [x, z, Drehung] mit Ziel [x, y, z] im Aufbau
export function strobogeraete(W, g, T, K, L, neig = 0) {
  const { sin, cos } = Math, D = new THREE.Group(), F = new THREE.Group(); D.position.set(K[0], 0, K[1]); D.rotation.y = K[2]; g.add(D); F.position.z = -MV.t / 2; F.rotation.x = -MV.kipp; D.add(F); const [x, y, b, h] = MVT.anzeige; T.blitzzahl = display({ ...W, eben: (geo, m, x, y, z) => W.eben(geo, m, x, y, z, F) }, x, y, MV.t + .0016, b, h, true);
  T.tasten = MVT.tasten.slice(0, 4).map(([x, y], i) => W.eben(new THREE.CircleGeometry(.0042, 18), leuchten({ color: i ? '#35e07c' : '#ff4a3a' }), x, y, MV.t + .0072, F)); T.wippe = W.gruppe(s => s.kasten('metall', .0026, .009, .003, 0, .003, .009), MVT.wippe[0], MVT.wippe[1], MV.t, F);
  const M = new THREE.Group(); M.position.set(L[0], MV.lampe, L[1]); M.rotation.set(-neig, L[2], 0, 'YXZ'); g.add(M); T.lampe = M; T.scheibe = W.eben(new THREE.PlaneGeometry(.13, .06), leuchten({ color: '#f4f7ff' }), 0, 0, .0545, M); T.scheibe.renderOrder = 5; T.licht = W.punkt(.085, '#eef3ff', 0, 0, .07, M); T.licht2 = W.punkt(.3, '#9fb4e0', 0, 0, .075, M);
}
export function maleStrobo(v, T) {
  const an = v.blitzt, p = an ? v.pegel : 0; T.licht.visible = T.licht2.visible = T.scheibe.visible = an; T.licht.material.opacity = .12 + .88 * p; T.licht2.material.opacity = .06 + .04 * p; T.scheibe.material.opacity = .15 + .85 * p; T.blitzzahl(an ? v.gezeigt : ''); T.tasten.forEach((n, i) => { n.visible = an && (!i || i - 1 === v.bereich); }); T.wippe.rotation.x = v.proMin ? -.5 : .5; T.wippe.position.y = MVT.wippe[1] - (v.proMin ? .001 : .004);
  if (!an || !v.t.raum) return; T.lampe.updateWorldMatrix(true, false); const o = new THREE.Vector3(0, 0, .06).applyMatrix4(T.lampe.matrixWorld), r = new THREE.Vector3(0, 0, 1.06).applyMatrix4(T.lampe.matrixWorld).sub(o).normalize(); blitzlicht(v.t.raum, o, r, 1, p);
}
// Farbe eines Körpers mit der Eigenfarbe f (Color) im Licht der Lampe, für Nachbilder ohne eigene Beleuchtung
export const imBlitz = (m, f, hell, staerke = 1) => m.color.copy(f).multiplyScalar(staerke * (.035 + .15 * hell));
