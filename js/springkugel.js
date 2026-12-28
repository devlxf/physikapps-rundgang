// Springkugel (Schrank A314-3, dicke Glasplatte und das Kästchen mit den kleinen Stahlkugeln daneben): Eine Kugel fällt
// von einem Haltemagneten und springt viele Male auf der Platte. Die kleinen Kugeln verlieren dabei viel weniger Energie.
// Der Laptop nimmt die Klicks auf, aus ihren Abständen folgt der Ortsfaktor.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, kugel, bild, schrift, strich, reihe, lichtfleck } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { doppelmuffe, stativfuss } from './mechanikteile.js';
import { stelle, laptop, laptopSchirm } from './laborgeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { kugelkasten } from './schrankdrei.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, abs, sqrt, max, min, exp, floor } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_springkugel.mjs benutzt)
export const SK = [{ n: 'klein, 3 mm', r: .0015, e: .986, ev: .001, streu: .0007 }, { n: 'groß, 16 mm', r: .008, e: .966, ev: .004, streu: .002 }]; // Radius; Tempo nach dem Aufprall durch Tempo davor, Abnahme je m/s, Streuung von Stoß zu Stoß (angenommen)
export function springe(z, dt, zufall = () => .5, K = SK[0]) { // z = { y, v, t, ruht }: Höhe der Kugelunterseite, Tempo nach oben; zurück kommen die Stöße [{ t, v }]
  const s = []; if (z.ruht) return s; let rest = dt;
  for (let i = 0; i < 400 && rest > 0; i++) {
    const w = sqrt(z.v * z.v + 2 * g0 * z.y), T = (z.v + w) / g0; if (T > rest) { z.y = max(0, z.y + z.v * rest - g0 / 2 * rest * rest); z.v -= g0 * rest; z.t += rest; rest = 0; break; }
    z.t += T; rest -= T; s.push({ t: z.t, v: w }); z.y = 0; z.v = w * (K.e - K.ev * w + K.streu * (2 * zufall() - 1)); if (z.v < .04) { z.ruht = true; z.v = 0; break; }
  } return s;
}
export const ortsfaktor = (h, T1, T2) => 8 * h * (T2 / T1) ** 2 / T1 ** 2; // so sollen es die Lernenden ausrechnen; hier nur für die Prüfung

// ---------------------------------------------------------------- Teile
const PX = -.2, PZ = .05, D = .012, SX = -.2, SZ = -.12, LX = .2, LZ = -.03, LW = -.16;   // Glasplatte, Dicke, Kugel, Stativstange, Laptop
neueMaterialien({
  skglas: { color: '#b9ded2', roughness: .04, transparent: true, opacity: .4, depthWrite: false, glasrand: .9, spiegelstaerke: 1.8 }, skkante: { color: '#4f9a86', roughness: .1, transparent: true, opacity: .75 }, skmagnet: { color: '#2a4f8c', roughness: .4 },
  skmass: { map: () => leinwand(96, 2800, (g, b, h) => { g.fillStyle = '#f7f0cf'; g.fillRect(0, 0, b, h); g.strokeStyle = '#1d1f23'; for (let i = 0; i <= 700; i++) { const y = h - i * 4, l = i % 10 ? i % 5 ? 18 : 28 : 42; g.lineWidth = i % 10 ? 1.4 : 2.6; strich(g, 0, y, l, y); if (!(i % 50) && i && i < 700) { schrift(g, '' + i / 10, 66, y, 34, i % 100 ? '#1d1f23' : '#b3231c', 700); } } }), roughness: .6 },
});
const platte = (s, x = 0, z = 0) => { s.kasten('skglas', .24, D, .2, x, D / 2, z); for (const v of [-1, 1]) s.kasten('skkante', .24, D, .0006, x, D / 2, z + v * .1).kasten('skkante', .0006, D, .2, x + v * .12, D / 2, z); };
MODELLE.glasplatte = { baue: s => platte(s), schatten: [.25] };
MODELLE.springplatz = { baue: s => { platte(s, PX, PZ); stelle(s, SX, SZ, PI, s => stativfuss(s, .45)); s.zyl('chrom', .006, .82, SX, .42, SZ, { n: 24 }); s.kasten('leiste', .03, .7, .006, SX - .062, D + .35, PZ - .012); bild(s, 'skmass', .024, .7, SX - .062, D + .35, PZ - .0088); s.kasten('muffengrau', .05, .012, .012, SX - .045, D + .66, SZ + .012).kasten('muffengrau', .012, .012, .15, SX - .062, D + .66, SZ + .078); stelle(s, LX, LZ, LW, s => laptop(s)); stelle(s, PX + .165, PZ + .085, -.3, kugelkasten); }, schatten: [.3] };

export class Springkugel extends Messplatz {
  titel = 'Springkugel auf der Glasplatte';
  wissen = '<li><b>Zeiten messen</b> · Vergrößere die Aufnahme und schiebe die beiden Marken genau an den Anfang von zwei Klicks.</li><li><b>Halbe Zeit</b> · Zwischen zwei Klicks steigt die Kugel und fällt wieder. Beides dauert gleich lang. Aus der halben Zeit und der Sprunghöhe folgt der Ortsfaktor g.</li><li><b>Sprunghöhe ohne Ablesen</b> · Bei jedem Aufprall behält die Kugel fast denselben Anteil ihres Tempos. Diesen Anteil bekommst du, wenn du zwei aufeinanderfolgende Zeiten teilst. Damit lässt sich von der Fallhöhe auf die erste Sprunghöhe schließen.</li><li><b>Sprunghöhe mit Ablesen</b> · In der Zeitlupe kannst du sie auch am Maßstab ablesen. Achte auf die Unterseite der Kugel.</li><li><b>Kleine oder große Kugel</b> · Vergleiche beide. Die kleine verliert bei jedem Aufprall viel weniger Energie, deshalb ist die Sprunghöhe fast gleich der Fallhöhe und g wird genauer.</li><li>Der Luftwiderstand ist hier vernachlässigt. Bei Stahlkugeln macht er wenig aus.</li>';
  constructor(app) {
    super(); const mein = t => /^(Glasplatte für Springversuche|Kästchen mit kleinen)/.test(t.n); this.richteEin(app, { name: 'Springkugel mit Tonaufnahme', kurz: 'Springversuch', modell: 'springplatz', mass: [.8, .84, .54], stamm: ['A314', 6.56, 4.35], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['springkugel']; this.beginne();
    const da = () => this.ton.t > 0 && !this.ton.an, setze = v => { this[this.aktiv] = klemm(v, 0, max(.01, this.ton.t)); };
    this.felder = [
      { art: 'regler', name: 'Fallhöhe bis zur Glasplatte', min: 10, max: 60, stufe: 1, lies: () => this.h, stelle: v => { this.h = v; if (this.lage !== 'faellt') this.haenge(); }, text: v => zahl(v) + ' cm', fest: () => this.lage === 'faellt' },
      { ...this.wahl('Stahlkugel', 'k', SK.map(q => q.n), i => { this.k = i; if (this.lage !== 'faellt') this.haenge(); Ton.plopp(.2); }), fest: () => this.lage === 'faellt' },
      tasten(knopf(() => this.lage === 'faellt' ? 'Aufnahme stoppen' : 'Aufnehmen und loslassen', () => this.starte(), true)), this.wahl('Zeit', 'lupe', ['normal', '20-mal langsamer']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'auf die Kugel'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'bild', name: 'Tonaufnahme auf dem Laptop', b: 340, h: 150, zeichne: (g, b, h) => this.male(g, b, h), klick: x => { if (da()) setze(this.ab + x / 340 * this.weit); } }, { art: 'wahl', name: 'Klick in die Aufnahme setzt', werte: ['Marke 1', 'Marke 2'], lies: () => +(this.aktiv === 'm2'), stelle: i => { this.aktiv = i ? 'm2' : 'm1'; }, wenn: da }, { ...this.wahl('Ausschnitt um diese Marke', 'zoom', ['alles', '2 s', '0,2 s']), wenn: da },
      { art: 'regler', name: 'Marke fein verschieben', min: 0, max: 12, stufe: .001, lies: () => this[this.aktiv], stelle: setze, text: v => zahl(v, 3) + ' s', wenn: da }, { art: 'werte', liste: [['Marke 1', () => zahl(this.m1, 3) + ' s'], ['Marke 2', () => zahl(this.m2, 3) + ' s'], ['Abstand', () => zahl(abs(this.m2 - this.m1), 3) + ' s']], wenn: da },
      tasten(knopf('Abstand eintragen', () => { this.liste.push([zahl(this.ton.h), zahl(min(this.m1, this.m2), 3), zahl(max(this.m1, this.m2), 3), zahl(abs(this.m2 - this.m1), 3)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, false, () => this.ton.an || abs(this.m2 - this.m1) < .02), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Fallhöhe / cm', 58], ['von / s', 146], ['bis / s', 216], ['Abstand / s', 294]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { h: 30, k: 0, lupe: 0, nah: 0, zoom: 0, m1: 0, m2: 0, aktiv: 'm1', ton: { an: false, t: 0, klicks: [], h: 30 }, liste: [], drift: 0, dreh: 0 }); this.haenge(); }
  haenge() { this.lage = 'haelt'; this.z = { y: this.h / 100, v: 0, t: 0, ruht: false }; this.x = 0; }
  leer(an) { if (an) this.starte(); }
  starte() {
    if (this.lage === 'faellt') { this.ton.an = false; this.lage = 'ruht'; this.haenge(); return; } this.haenge(); this.lage = 'faellt'; this.drift = (Math.random() - .5) * .006; const vor = .25; this.ton = { an: true, t: vor, vor, klicks: [], h: this.h }; this.z.t = vor; this.zoom = 0; this.m1 = this.m2 = 0; Ton.riegel();
  }
  tipp() { const n = this.ton.klicks.length; return this.lage === 'faellt' ? this.lupe ? 'Achte auf die Unterseite der Kugel: Wie hoch springt sie nach dem ersten Aufprall?' : 'Jeder Aufprall ist ein Klick. Die Abstände werden immer kürzer.' : !n ? 'Stelle die Fallhöhe ein und lass die Kugel los. Der Laptop nimmt den Ton auf.' : this.m1 === 0 ? 'Klicke in die Aufnahme und setze die beiden Marken an zwei aufeinanderfolgende Klicks.' : this.zoom < 2 ? 'Vergrößere die Aufnahme, dann triffst du den Anfang des Klicks genauer.' : this.liste.length > 2 && !this.k ? 'Wiederhole die Messung mit der großen Kugel. Bei welcher werden die Abstände schneller kürzer?' : 'Trage den Abstand ein und miss auch den nächsten.'; }
  blick() { return this.nah ? { mitte: this.welt(PX, D + .1 + this.h / 260, PZ), w: this.t.ort.g, a: -.1, b: .05, breite: .2, hoch: .16 + this.h / 125, von: .2, bis: 1.6 } : { mitte: this.welt(.0, .28, 0), w: this.t.ort.g, a: .1, b: .26, breite: .8, hoch: .74, von: .5, bis: 1.9 }; }
  // Ausschlag der Aufnahme zur Zeit t: Rauschen und abklingende Klicks
  huelle(t) { let a = .02; for (const k of this.ton.klicks) if (t >= k.t && t < k.t + .12) a += min(1, .16 + k.v * .34) * exp(-(t - k.t) / .014); return min(1, a); }
  male(g, b, h) {
    const T = this.ton, ende = max(T.t, .5), w = T.an || !this.zoom ? ende : [0, 2, .2][this.zoom], mitte = this[this.aktiv], ab = w >= ende ? 0 : klemm(mitte - w / 2, 0, ende - w), f = b / 340, u = 20 * f; this.ab = ab; this.weit = w; const H = h - u, X = t => (t - ab) / w * b; g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h);
    const schrittw = [.02, .05, .1, .2, .5, 1, 2].find(s => w / s <= 9) || 2; g.strokeStyle = '#26414e'; g.lineWidth = f; for (let t = Math.ceil(ab / schrittw) * schrittw; t <= ab + w; t += schrittw) { strich(g, X(t), 0, X(t), H); schrift(g, zahl(t, schrittw < .1 ? 2 : 1), klemm(X(t), 14 * f, b - 14 * f), h - u / 2, 11 * f, '#8fb1bf', 500); } g.strokeStyle = '#2f4f5e'; strich(g, 0, H / 2, b, H / 2);
    if (T.t) { g.strokeStyle = '#6fd39a'; g.lineWidth = f; g.beginPath(); const n = Math.round(b / f); for (let i = 0; i < n; i++) { const t0 = ab + i / n * w, t1 = ab + (i + 1) / n * w; if (t0 > T.t) break; let a = this.huelle(t0); for (const k of T.klicks) if (k.t >= t0 && k.t < t1) a = max(a, this.huelle(k.t)); const r = abs(sin(i * 12.9898 + floor(t0 * 997) * 78.233)) % 1, x = i * f + f / 2; if (w < .5) { const s = sin((t0 % 1) * 5200) * a * H * .46; i ? g.lineTo(x, H / 2 - s) : g.moveTo(x, H / 2 - s); } else { const s = a * (.7 + .3 * r) * H * .46; g.moveTo(x, H / 2 - s); g.lineTo(x, H / 2 + s * .96); } } g.stroke(); }
    if (T.an) schrift(g, '● Aufnahme', 44 * f, 12 * f, 12 * f, '#ff6a5e', 700); else if (T.t) for (const [k, n, c] of [['m1', '1', '#ffd05a'], ['m2', '2', '#ff8f6b']]) { const x = X(this[k]); if (x < -2 || x > b + 2) continue; g.strokeStyle = c; g.lineWidth = 1.6 * f; strich(g, x, 0, x, H); g.fillStyle = c; g.fillRect(klemm(x - 7 * f, 0, b - 14 * f), 0, 14 * f, 14 * f); schrift(g, n, klemm(x, 7 * f, b - 7 * f), 7.5 * f, 11 * f, '#10212b', 800); } else schrift(g, 'noch keine Aufnahme', b / 2, H / 2 - 14 * f, 13 * f, '#8fb1bf', 500);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.kugel = new THREE.Group(); g.add(T.kugel); T.kugeln = SK.map(q => W.gruppe(s => kugel(s, 'chrom', q.r, 0, 0, 0, 36), 0, 0, 0, T.kugel)); T.halter = W.gruppe(s => { doppelmuffe(s, 0, .034, SZ - PZ); s.zyl('chrom', .0045, .15, 0, .034, (SZ - PZ) / 2 + .02, { ...tief, n: 20 }).kasten('muffengrau', .018, .014, .018, 0, .034, 0).zyl('skmagnet', .013, .026, 0, .015, 0, { n: 36 }).zyl('metall', .005, .005, 0, -.0005, 0, { n: 24 }).zyl('metall', .0145, .002, 0, .028, 0, { n: 36 }); s.rohr('schwarz', [[.006, .026, .004], [.03, .03, -.02], [.05, -.1, -.1], [.09, -.3, -.13]], .0014, 6); }, PX, 0, PZ);
    T.zeig = W.gruppe(s => s.kasten('rot', .05, .0008, .0008, -.028, 0, 0), PX, 0, PZ); const m = new THREE.MeshBasicMaterial({ map: lichtfleck(), color: '#000000', transparent: true, depthWrite: false, toneMapped: false }); T.schatten = W.eben(new THREE.PlaneGeometry(1, 1), m, PX, D + .0006, PZ); T.schatten.rotation.x = -PI / 2;
    this.tex ||= leinwand(1020, 612, () => {}); laptopSchirm(W, this.tex, LX, LZ, LW); this.gemalt = ''; this.ziehgriff(T.halter, [.06, .08, .06], [0, 0, 0], () => this.lage === 'faellt' ? 'Aufnahme stoppen' : 'Magnet verschieben · Klick: Kugel loslassen', { entlang: [0, 1, 0], beginn: () => this.h, zieh: (d, a) => { if (this.lage === 'faellt') return; const h = klemm(Math.round(a + d * 100), 10, 60); if (h !== this.h) { this.h = h; this.haenge(); } } }, () => this.starte()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const R = SK[this.k].r, H = D + this.h / 100, y = this.lage === 'haelt' ? this.h / 100 : this.z.y; T.kugeln.forEach((n, i) => { n.visible = i === this.k; }); T.halter.position.y = H + 2 * R + .003; T.kugel.position.set(PX + this.x, D + y + R, PZ); T.kugel.rotation.z = -this.x / R; T.zeig.visible = this.lage === 'haelt'; T.zeig.position.y = D + y; const s = .002 + R * 4 + y * .1; T.schatten.position.x = PX + this.x; T.schatten.scale.set(s, s, 1); T.schatten.material.opacity = .8 / (1 + y * 9);
    const key = [this.ton.an ? this.ton.t.toFixed(1) : 'fertig', this.ton.klicks.length, this.m1, this.m2, this.zoom, this.aktiv].join(); if (key !== this.gemalt) { this.gemalt = key; const g = this.tex.image.getContext('2d'), { width: b, height: h } = this.tex.image; g.fillStyle = '#d9dde1'; g.fillRect(0, 0, b, h); schrift(g, 'Tonaufnahme', 110, 30, 30, '#2a3138', 600); g.save(); g.translate(20, 62); g.beginPath(); g.rect(0, 0, b - 40, h - 90); g.clip(); this.male(g, b - 40, h - 90); g.restore(); this.tex.needsUpdate = true; }
  }
  aktualisiere(dt) {
    if (this.lage === 'faellt') { const d = dt / (this.lupe ? 20 : 1), s = springe(this.z, d, Math.random, SK[this.k]); this.x += this.drift * d; this.ton.t += d; for (const q of s) { this.ton.klicks.push(q); if (s.length < 4) Ton.glocke(klemm(.02 + q.v * .05, .015, .13) * (this.k ? 1 : .6)); } if (this.z.ruht || this.ton.t > 11.9) { this.ruhe = (this.ruhe || 0) + d; if (this.ruhe > .35) { this.ton.an = false; this.lage = 'ruht'; this.ruhe = 0; } } else this.ruhe = 0; }
    this.zeige(); return this.lage === 'faellt';
  }
}
