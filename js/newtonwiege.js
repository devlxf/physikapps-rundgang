// Newtonsche Wiege aus Schrank A314-2: fünf Stahlkugeln in einer Reihe. Jede Kugel ist ein eigenes Pendel, jeder Stoß
// zweier Nachbarn wird einzeln gerechnet. Dass links so viele Kugeln ankommen, wie rechts wegfliegen, ergibt sich
// daraus von selbst. Mit Knete dazwischen bleibt der Impuls erhalten, die Bewegungsenergie nicht.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, seiten, reihe } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { NW, wiegengestell, wiegenkugel } from './bahnteile.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, asin, abs, max, min, sqrt } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_newtonwiege.mjs benutzt)
export const WG = { n: 5, r: .011, l: .1, m: .0436, g: 9.81, e: [.985, 0], luft: .035 }; // Zahl, Halbmesser, Fadenlänge, Masse; Stoßzahl für Stahl und Knete; Dämpfung in 1/s
// z: [[Winkel, Winkelgeschwindigkeit], …], rechts ist positiv; zurück kommt der stärkste Stoß in m/s
export function schwinge(z, dt, e) {
  const n = Math.ceil(dt / .0005), h = dt / n; let laut = 0; for (let k = 0; k < n; k++) {
    for (const q of z) { q[1] += (-WG.g / WG.l * sin(q[0]) - WG.luft * q[1]) * h; q[0] += q[1] * h; }
    for (let p = 0; p < 24; p++) { let neu = false; for (let i = 0; i < z.length - 1; i++) { const a = z[i], b = z[i + 1], u = a[1] - b[1]; if (a[0] < b[0] - 1e-9 || u < 1e-4) continue; const s = (a[1] + b[1]) / 2; laut = max(laut, u * WG.l); a[1] = s - e * u / 2; b[1] = s + e * u / 2; neu = true; } if (!neu) break; }
    for (let p = 0; p < 4; p++) for (let i = 0; i < z.length - 1; i++) { const d = z[i][0] - z[i + 1][0]; if (d > 0) { z[i][0] -= d / 2; z[i + 1][0] += d / 2; } }
  } return laut;
}
export const impuls = z => z.reduce((s, q) => s + q[1] * WG.l * WG.m, 0), energie = z => z.reduce((s, q) => s + WG.m * (q[1] * WG.l) ** 2 / 2, 0);
// ---------------------------------------------------------------- Ende der Rechnung

neueMaterialien({ knetegelb: { color: '#e8c53a', roughness: .95 }, wiegenmatte: { color: '#3d444a', roughness: .95 } });
MODELLE.wiegenplatz = { baue: s => { s.kasten('wiegenmatte', .34, .002, .2, 0, .001, 0); s.ort(0, .002, 0); wiegengestell(s); s.ort(0, 0, 0); }, schatten: [.4] };
const X = i => (i - 2) * 2 * NW.r, HOCH = NW.hoch + .002;

export class Newtonwiege extends Messplatz {
  titel = 'Newtonsche Wiege';
  wissen = '<li><b>Vorhersagen</b> · Lenke zwei Kugeln aus. Wie viele fliegen auf der anderen Seite weg? Und bei drei Kugeln?</li><li><b>Impuls</b> · Eine Kugel kommt mit v an, eine fliegt mit v weg. Der Impuls m · v bleibt erhalten.</li><li><b>Warum nicht anders?</b> · Eine Kugel mit doppeltem Tempo hätte denselben Impuls wie zwei Kugeln mit einfachem. Vergleiche die Bewegungsenergien: Nur eine Lösung erfüllt beide Erhaltungssätze.</li><li><b>Von beiden Seiten</b> · Lass links und rechts gleich viele Kugeln los. Wie groß ist der Gesamtimpuls?</li><li><b>Knete</b> · Kleben die Kugeln zusammen, geht Bewegungsenergie verloren. Der Impuls bleibt im Stoß trotzdem erhalten.</li>';
  verbinde() {} zieheKabel() { return false; }
  constructor(app) {
    super(); const mein = t => t.modell === 'newtonwiege'; this.richteEin(app, { name: 'Newtonsche Wiege auf dem Tisch', kurz: 'Newtonsche Wiege', modell: 'wiegenplatz', mass: [.36, .15, .22], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['newtonwiege']; this.beginne();
    this.felder = [
      { art: 'regler', name: 'Kugeln links auslenken', min: 0, max: 4, stufe: 1, lies: () => this.li, stelle: v => { this.li = min(v, 5 - this.re); this.halte(); }, text: v => '' + v }, { art: 'regler', name: 'Kugeln rechts auslenken', min: 0, max: 4, stufe: 1, lies: () => this.re, stelle: v => { this.re = min(v, 5 - this.li); this.halte(); }, text: v => '' + v }, { art: 'regler', name: 'Auslenkung', min: 10, max: 45, stufe: 5, lies: () => this.grad, stelle: v => { this.grad = v; this.halte(); }, text: v => v + '°' },
      { ...this.wahl('Zwischen den Kugeln', 'knete', ['nichts, Stahl auf Stahl', 'Knete'], i => { this.knete = i; this.halte(); }) }, tasten(knopf(() => this.gehalten ? 'Loslassen' : 'Neu auslenken', () => this.gehalten ? this.los() : this.halte(), true)), this.wahl('Zeit', 'lupe', ['normal', 'Zeitlupe']),
      { art: 'bild', name: 'Impuls und Bewegungsenergie der Kugeln', b: 340, h: 210, zeichne: (g, b, h) => this.balken(g, b, h) },
    ];
  }
  beginne() { Object.assign(this, { li: 1, re: 0, grad: 30, knete: 0, lupe: 0 }); this.halte(); }
  halte() { const w = this.grad * PI / 180; this.gehalten = true; this.z = reihe(WG.n).map(i => [i < this.li ? -w : i >= WG.n - this.re ? w : 0, 0]); this.zeige?.(); this.app?.unruhe(400); }
  los() { this.gehalten = false; this.app.unruhe(); }
  leer(an) { if (an) this.gehalten ? this.los() : this.halte(); }
  tasten = { KeyL: () => this.gehalten ? this.los() : this.halte() };
  tipp() { return this.gehalten ? (this.li + this.re ? 'Was passiert gleich? Lege dich fest, bevor du loslässt.' : 'Lenke mindestens eine Kugel aus.') : this.knete ? 'Nach dem ersten Stoß bewegen sich alle gemeinsam. Vergleiche die Energie vorher und nachher.' : 'In der Zeitlupe siehst du, wie die Balken von einer Seite auf die andere springen.'; }
  blick() { return { mitte: this.welt(0, .085, 0), w: this.t.ort.g, a: .22, b: .2, breite: .33, hoch: .22, von: .34, bis: .9 }; }
  balken(g, b, h) { // je Kugel ein Balken, rechts die Summe; bezogen auf eine Kugel, die aus dieser Auslenkung unten ankommt
    const v0 = sqrt(2 * WG.g * WG.l * (1 - cos(this.grad * PI / 180))), P = this.z.map(q => q[1] * WG.l / v0), E = P.map(p => p * p); g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); const zeile = (y, H, W, summe, titel, farbe, mitte) => { const gross = 4.2, f = H / gross / (mitte ? 2 : 1), n = y + (mitte ? H / 2 : H); schrift(g, titel, 10, y - 9, 12, '#a9c3d4', 600, 'left'); g.strokeStyle = '#48616f'; g.lineWidth = 1; strich(g, 10, n, b - 10, n); [...W, null, summe].forEach((v, i) => { if (v === null) return; const x = 22 + i * 44, k = klemm(v * f, -H / 2, H); g.fillStyle = i > 5 ? '#ffd35a' : farbe; g.fillRect(x, k > 0 ? n - k : n, 26, abs(k)); }); };
    zeile(26, 76, P, P.reduce((s, p) => s + p, 0), 'Impuls: nach oben heißt nach rechts', '#6fc3f0', true); zeile(126, 58, E, E.reduce((s, p) => s + p, 0), 'Bewegungsenergie', '#ff9d5c', false); reihe(5).forEach(i => schrift(g, i + 1, 35 + i * 44, h - 12, 11, '#a9c3d4', 600)); schrift(g, 'Summe', 35 + 6 * 44, h - 12, 11, '#ffd35a', 600);
  }
  greift(strahl) { // eine Kugel mit der Maus auslenken: alle, die außen neben ihr hängen, gehen mit
    const bei = s => { const n = this.welt(0, 0, 1).sub(this.welt(0, 0, 0)), p = new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.welt(0, 0, 0)), q = s.intersectPlane(p, new THREE.Vector3()); return q && this.innen.worldToLocal(q); }, p = bei(strahl); if (!p) return null; const i = klemm(Math.round(p.x / (2 * NW.r)) + 2, 0, 4); let links = p.x < X(i) ? true : p.x > X(i) ? false : i < 2; this.gehalten = true;
    return { zieh: s => { const q = bei(s); if (!q) return; const w = klemm(asin(klemm((q.x - X(i)) / WG.l, -1, 1)), -PI / 4, PI / 4); links = w < 0; this.li = links ? min(4, i + 1) : 0; this.re = links ? 0 : min(4, 5 - i); this.grad = klemm(Math.round(abs(w) * 180 / PI), 1, 45); this.halte(); }, lass: () => { if (this.grad > 2) this.los(); } };
  }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.k = reihe(WG.n).map(i => W.gruppe(wiegenkugel, X(i), HOCH, 0)); T.knete = reihe(WG.n - 1).map(i => { const n = W.gruppe(s => s.dazu('knetegelb', new THREE.SphereGeometry(.0052, 18, 12).scale(.7, 1, 1)), 0, 0, 0, T.k[i]); n.position.set(NW.r, -NW.l, 0); return n; });
    this.griff(g, [.26, .07, .07], [0, HOCH - NW.l + .008, 0], () => this.gehalten ? 'Kugeln ziehen oder loslassen' : 'Kugeln auslenken', () => this.leer(true)); this.griffe.at(-1).userData.aktion.zieht = true; this.zeige();
  }
  zeige() { const T = this.T; if (!T?.k) return; T.k.forEach((n, i) => { n.rotation.z = this.z[i][0]; }); for (const n of T.knete) n.visible = !!this.knete; }
  aktualisiere(dt) {
    if (this.gehalten) return false; const h = this.lupe ? dt * .12 : dt, laut = schwinge(this.z, min(h, .05), WG.e[this.knete]); if (laut > .06) { this.knete ? Ton.plopp(min(.6, laut)) : Ton.glocke(min(.16, laut * .16)); } this.zeige(); return this.z.some(q => abs(q[1]) > .004 || abs(q[0]) > .002);
  }
}
