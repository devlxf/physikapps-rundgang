// Wilberforce-Pendel (LEYBOLD 346 51, Schrank A316-3): lange, weiche Schraubenfeder mit einem Eisenzylinder. Beim Dehnen verdreht
// sich die Feder ein wenig, beim Verdrehen dehnt sie sich. Schwingen Längs- und Drehschwingung gleich schnell, wandert die
// Energie zwischen beiden hin und her. Federdaten nach dem Geräteblatt (30 mm weit, 1 mm Stahldraht, 145 Windungen), daraus
// Federkonstante und Richtmoment gerechnet; Massen, Kopplung und Dämpfung sind angenommen.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, reihe, quer, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { doppelmuffe, lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, max, min, sqrt, ceil } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_dreh.mjs benutzt)
export const WF = { D: .03, d: .001, n: 145, G: 8e10, E: 2e11, m: .3, mf: .084, eps: .0069, J0: 4.32e-5, ms: .012, daempf: .009, hub: .1, dreh: 2 * PI, r: [22, 44] }; // m, N/m², kg, Kopplung in N, Trägheitsmoment ohne Scheiben, Masse einer Scheibe, 1/s
WF.k = WF.G * WF.d ** 4 / (8 * WF.D ** 3 * WF.n); WF.kappa = WF.E * WF.d ** 4 / (64 * WF.D * WF.n); WF.M = WF.m + WF.mf / 3; // N/m, N·m, schwingende Masse mit einem Drittel der Feder
export const traegheit = r => WF.J0 + 4 * WF.ms * r * r;              // r: Abstand der Scheiben von der Achse in m
export const dauer = r => [2 * PI * sqrt(WF.M / WF.k), 2 * PI * sqrt(traegheit(r) / WF.kappa)]; // Längs- und Drehschwingung für sich allein
export const abgestimmt = sqrt((WF.kappa * WF.M / WF.k - WF.J0) / (4 * WF.ms)); // hier sind beide gleich
export const schwebung = () => { const w = sqrt(WF.k / WF.M); return 2 * PI / (WF.eps / (2 * w * sqrt(WF.M * traegheit(abgestimmt)))); }; // Zeit für hin und zurück
export function schwinge(q, dt, r) { // q: { z, v, w, o }: Höhe und Winkel mit ihren Geschwindigkeiten
  const n = ceil(dt / .002), h = dt / n, J = traegheit(r), D = 2 * WF.daempf; for (let i = 0; i < n; i++) { q.v += (-(WF.k * q.z + WF.eps / 2 * q.w) / WF.M - D * q.v) * h; q.o += (-(WF.kappa * q.w + WF.eps / 2 * q.z) / J - D * q.o) * h; q.z += q.v * h; q.w += q.o * h; } return q;
}
export const energien = (q, r) => [.5 * WF.M * q.v ** 2 + .5 * WF.k * q.z ** 2, .5 * traegheit(r) * q.o ** 2 + .5 * WF.kappa * q.w ** 2];

// ---------------------------------------------------------------- Teile
const L0 = .15, GEHAENGT = L0 + WF.mf * 9.81 / (2 * WF.k) + WF.m * 9.81 / WF.k, OBEN = 1.86, MITTE = OBEN - GEHAENGT; // Länge ohne und mit Gewicht, Aufhängung über dem Tisch, Ruhelage der Zylinderoberkante
neueMaterialien({
  wfeisen: { color: '#54585c', roughness: .42, metalness: .75 }, wffeder: { color: '#8e9398', roughness: .35, metalness: .75 },
  wfskala: { map: () => leinwand(80, 960, (g, b, h) => { g.fillStyle = '#f7f6ee'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 48; i++) { g.fillStyle = i % 4 ? '#17181a' : '#b3202a'; g.fillRect(0, i * 20 - 1, i % 2 ? 18 : 32, 2.4); if (i % 4 === 0 && i && i < 48) schrift(g, String(12 - i / 2).replace('-', '−'), 56, i * 20, 25, '#17181a', 700); } }), roughness: .6 },
});
export function gewicht(s, r) { // Eisenzylinder mit vier Stiften, Oberkante bei y = 0; r: Abstand der Scheiben in m
  s.zyl('wfeisen', .0195, .05, 0, -.037, 0, { n: 40 }).zyl('wfeisen', .0148, .012, 0, -.006, 0, { r2: .0125, n: 32 }); for (const i of reihe(4)) lage(s, [0, -.037, 0], [0, i * PI / 2 + PI / 4, 0], s => { s.zyl('chrom', .0018, .036, .034, 0, 0, { ...quer, n: 12 }).zyl('wfeisen', .0115, .0055, r, 0, 0, { ...quer, n: 30 }).zyl('schwarz', .0118, .0008, r, 0, 0, { ...quer, n: 30 }); if (!i) s.zyl('rot', .0062, .0008, .0523, 0, 0, { ...quer, n: 20 }); });
}
const wendel = (n, l, r, dicht) => { const p = [], N = n * 14; for (let i = 0; i <= N; i++) { const u = i / N, a = u * n * 2 * PI; p.push(new THREE.Vector3(r * cos(a), -l * dicht(u), r * sin(a))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), N, WF.d / 2, 5); };
MODELLE.wilberforce = { baue: s => lage(s, [0, .0455, 0], [0, PI / 4, PI / 2], s => { lage(s, [0, .06, 0], [0, 0, 0], s => gewicht(s, .032)); lage(s, [0, .06 + L0, 0], [0, 0, 0], s => { s.dazu('wffeder', wendel(110, L0, WF.D / 2, u => u), 0, 0, 0); s.zyl('schwarz', .006, .04, 0, .012, 0, { n: 20 }); }); }), schatten: [.4], blick: 1 };
MODELLE.wilberplatz = { baue: s => {
  const Z = -.16; s.kasten('muffengrau', .3, .018, .06, 0, .009, Z).kasten('muffengrau', .06, .018, .26, 0, .009, Z + .1).zyl('muffengrau', .022, .06, 0, .045, Z, { n: 28 }); for (const [x, z] of [[-.13, Z], [.13, Z], [0, Z + .21]]) s.zyl('schwarz', .014, .006, x, .003, z, { n: 20 });
  s.zyl('edelstahl', .0075, OBEN, 0, OBEN / 2 + .03, Z, { n: 28 }).zyl('alu', .012, .07, 0, .98, Z, { n: 28 }); doppelmuffe(s, 0, OBEN + .012, Z); s.zyl('chrom', .005, .2, 0, OBEN + .012, Z + .1, { ...tief, n: 20 }).kasten('muffengrau', .022, .026, .026, 0, OBEN + .012, 0).zyl('schwarz', .0055, .03, 0, OBEN - .006, 0, { n: 18 });
  s.kasten('muffengrau', .024, .02, .024, 0, MITTE, Z).zyl('chrom', .003, .13, -.056, MITTE, Z + .012, { ...quer, n: 12 }).kasten('leiste', .024, .248, .004, -.11, MITTE - .037, Z + .016); s.dazu('wfskala', new THREE.PlaneGeometry(.02, .24), -.11, MITTE - .037, Z + .0185);
}, schatten: [.45, .4], blick: .4 };

// ---------------------------------------------------------------- Versuch
const AUFGABE = ['Energie wandert', 'Abstimmen'], ANFANG = ['anheben', 'verdrehen', 'beides'];
export class Wilberforce extends Messplatz {
  titel = 'Pendel nach Wilberforce';
  get wissen() { return this.art ? '<li><b>Zwei Schwingungsdauern</b> · Das Pendel kann auf und ab schwingen und sich hin und her drehen. Nur wenn beide Schwingungen gleich lange dauern, wechselt die Energie ganz hinüber.</li><li><b>So stimmst du ab</b> · Verdrehe das Gewicht um 360°, hebe es zugleich um 10 cm und lass los. Vergleiche nach jeder Schwingung, ob der tiefste Punkt und der Umkehrpunkt der Drehung noch zusammenfallen.</li><li><b>Scheiben nach außen</b> · Das Trägheitsmoment wächst mit dem Quadrat des Abstands, die Drehung wird langsamer. Die Masse bleibt gleich, also ändert sich das Auf und Ab nicht.</li>' : '<li><b>Warum koppelt die Feder?</b> · Zieht man eine Schraubenfeder auseinander, dreht sich ihr Ende ein kleines Stück. Verdreht man sie, wird sie etwas länger oder kürzer.</li><li><b>Resonanz</b> · Der kleine Stoß kommt bei jeder Schwingung im richtigen Augenblick. So schaukelt sich die andere Schwingung auf.</li><li><b>Schwebung</b> · Die Energie wandert ganz in die Drehung, dann wieder zurück. Dazwischen steht eine der beiden Schwingungen für einen Moment still.</li><li><b>Dasselbe Prinzip</b> · Auch zwei durch eine Feder verbundene Pendel tauschen so ihre Energie aus.</li>'; }
  constructor(app) {
    super(); const mein = t => t.modell === 'wilberforce'; this.richteEin(app, { name: 'Pendel nach Wilberforce am hohen Stativ', kurz: 'Wilberforce-Pendel', modell: 'wilberplatz', mass: [.4, 1.92, .5], stamm: ['A316', 2.86, 20.25], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['wilberforce']; this.beginne();
    this.felder = [
      this.wahl('Versuch', 'art', AUFGABE, i => this.stelleArt(i)), this.wahl('So beginnen', 'start', ANFANG), { ...this.regler('Abstand der Scheiben von der Achse', 'r', ...WF.r, .5, 'mm', 1, v => { this.r = v; this.baueGewicht(); }), fest: () => this.laeuftPendel },
      tasten(knopf(() => this.laeuftPendel ? 'Anhalten' : 'Loslassen', () => this.los(), true)), tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 1) + ' s']] },
      this.wahl('Zeit', 'raffer', ['normal', '4-mal schneller']), this.wahl('Blick', 'nah', ['ganzes Pendel', 'Gewicht', 'Gewicht von oben'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'bild', name: 'Auswertung des Videos: Höhe', b: 340, h: 140, zeichne: (g, b, h) => this.verlauf(g, b, h, 1, [-12, 12, 'Höhe in cm'], '#ffd05a') }, { art: 'bild', name: 'Auswertung des Videos: Drehwinkel', b: 340, h: 140, zeichne: (g, b, h) => this.verlauf(g, b, h, 2, [-400, 400, 'Winkel in °'], '#7fc4ff') },
      { art: 'bild', name: 'Wo steckt die Energie?', b: 340, h: 74, zeichne: (g, b) => { const [a, d] = energien(this.q, this.r / 1000), E = max(1e-6, this.E0); g.fillStyle = '#10212b'; g.fillRect(0, 0, b, 74); [['auf und ab', a, '#ffd05a'], ['drehen', d, '#7fc4ff']].forEach(([t, e, f], i) => { schrift(g, t, 10, 22 + i * 30, 12.5, '#c9dde6', 600, 'left'); g.fillStyle = '#26414e'; g.fillRect(92, 13 + i * 30, 236, 18); g.fillStyle = f; g.fillRect(92, 13 + i * 30, 236 * min(1, e / E), 18); }); }, wenn: () => !this.art },
      { ...this.wahl('Gestoppt: Zeit für', 'was', ['10-mal auf und ab', '10-mal hin und her drehen', 'einmal hin und zurück wandern']) }, tasten(knopf('Messung eintragen', () => { this.liste.push({ was: this.was, r: this.r, t: this.uhr.t }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, false, () => this.uhr.an || this.uhr.t < 1), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 210, zeichne: (g, b, h) => tabelle(g, b, h, [['gemessen', 80], ['Scheiben / mm', 190], ['t / s', 286]], this.liste.map(q => [['10-mal auf/ab', '10-mal drehen', 'hin und zurück'][q.was], zahl(q.r, 1), zahl(q.t, 1)])), wenn: () => this.liste.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art: 0, start: 0, r: Math.round(abgestimmt * 2000) / 2, raffer: 0, nah: 0, was: 2, uhr: new Handuhr(), liste: [], laeuftPendel: false }); this.ruhe(); }
  stelleArt(i) { this.art = i; this.ruhe(); this.start = i ? 2 : 0; this.was = i ? 0 : 2; this.r = i ? 27 : Math.round(abgestimmt * 2000) / 2; this.baueGewicht(); if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  ruhe() { this.q = { z: 0, v: 0, w: 0, o: 0 }; this.zeit = 0; this.spur = []; this.E0 = 1; this.laeuftPendel = false; this.zeige(); }
  los() { if (this.laeuftPendel) { this.ruhe(); Ton.riegel(); return; } this.q = { z: this.start === 1 ? 0 : WF.hub, v: 0, w: this.start ? WF.dreh * (this.start === 1 ? 1 : -1) : 0, o: 0 }; this.zeit = 0; this.spur = []; this.E0 = energien(this.q, this.r / 1000).reduce((a, b) => a + b); this.laeuftPendel = true; Ton.riegel(); }
  leer(an) { if (an) this.los(); }
  tipp() { if (!this.laeuftPendel) return this.art ? 'Lass das Gewicht mit Verdrehung und Hub zugleich los. Bleiben beide Schwingungen im Takt?' : 'Hebe das Gewicht an und lass los. Dreht es sich am Anfang?'; if (this.art) return this.zeit < 12 ? 'Achte auf die Umkehrpunkte: Kommen Höhe und Drehung gleichzeitig dort an?' : 'Laufen sie auseinander, halte an und verschiebe die Scheiben.'; const [a, d] = energien(this.q, this.r / 1000); return d > 5 * a ? 'Fast alles dreht sich nur noch. Gleich kommt das Auf und Ab zurück.' : a > 5 * d ? 'Jetzt schwingt es fast nur auf und ab.' : 'Beide Schwingungen sind im Spiel. Welche nimmt gerade zu?'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(0, MITTE - .04, 0), w, a: .1, b: .1, breite: .3, hoch: .34, von: .4, bis: 1.6 } : this.nah === 2 ? { mitte: this.welt(0, MITTE - .04, 0), w, a: .1, b: .85, breite: .24, hoch: .24, von: .35, bis: 1.4 } : { mitte: this.welt(0, .97, 0), w, a: .2, b: .02, breite: .6, hoch: 1.95, von: .9, bis: 3.2 }; }
  verlauf(g, b, h, i, y, farbe) { const e = max(40, this.zeit); diagramm(g, b, h, { x: [e - 40, e, 'Zeit in s'], y, rand: [40, 14, 14, 28], ny: 4 }, [{ farbe, linie: true, punkte: this.spur.filter(q => q[0] >= e - 40).map(q => [q[0], q[i]]) }]); }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}, a = WF.m / (WF.m + WF.mf / 2), dicht = u => a * u + (1 - a) * (2 * u - u * u); T.feder = W.gruppe(s => s.dazu('wffeder', wendel(WF.n, 1, WF.D / 2, dicht), 0, 0, 0), 0, OBEN - .012, 0); T.last = new THREE.Group(); g.add(T.last); this.baueGewicht(); this.griff(g, [.14, .3, .14], [0, MITTE - .04, 0], () => this.laeuftPendel ? 'Pendel anhalten' : 'Pendel loslassen', () => this.los());
  }
  baueGewicht() { const T = this.T; if (!T?.last) return; const N = this.W; for (const n of [...T.last.children]) T.last.remove(n); N.gruppe(s => gewicht(s, this.r / 1000), 0, 0, 0, T.last); this.zeige(); }
  zeige() { const T = this.T; if (!T?.last) return; const y = MITTE + this.q.z; T.last.position.y = y; T.last.rotation.y = this.q.w; T.feder.scale.y = OBEN - .012 - y; }
  aktualisiere(dt) {
    const d = min(dt, .1) * (this.raffer ? 4 : 1); this.uhr.schritt(d); if (!this.laeuftPendel) return this.uhr.an; schwinge(this.q, d, this.r / 1000); this.zeit += d; if (!this.spur.length || this.zeit - this.spur.at(-1)[0] > .09) { this.spur.push([this.zeit, this.q.z * 100, this.q.w * 180 / PI]); if (this.spur.length > 480) this.spur.shift(); } this.zeige(); return true;
  }
}
