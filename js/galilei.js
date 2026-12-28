// Drei Bälle aus Schrank A314-1: der schwere blaue, der kleinere rote und der leichte weiße.
//   Galileische Kanone: übereinander fallen gelassen, fliegt der oberste viel höher als seine Fallhöhe.
//   Stoß am Boden: schwer gegen leicht und umgekehrt, der Impuls geht von einem Ball auf den anderen über.
// Massen, Durchmesser und Sprungvermögen sind angenommen (BAELLE); gerechnet wird mit zentralen Stößen nacheinander.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { kugel, bild, schrift, strich, reihe, ring, tief, quer } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, sqrt, max, min, abs, random, sign } = Math, g0 = 9.81, DECKE = 3.2;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallwurf.mjs benutzt)
export const BAELLE = [{ n: 'blau', m: 3, r: .14, e: .78 }, { n: 'rot', m: .5, r: .075, e: .8 }, { n: 'weiß', m: .06, r: .033, e: .8 }]; // Masse/kg, Radius/m, Tempo nach durch Tempo vor dem Aufprall auf den Boden
export const E_BALL = .86, E_ROLL = .8;                               // Ball gegen Ball: beim Fallen, beim Rollen
export const stoss = (m1, v1, m2, v2, e) => { const u = (m1 * v1 + m2 * v2) / (m1 + m2), w = e * (v1 - v2); return [u - m2 * w / (m1 + m2), u + m1 * w / (m1 + m2)]; };
export const STAPEL = [[0], [1], [2], [0, 1], [1, 2], [0, 1, 2]], SPALT = .003;
export const stapeln = (l, h) => { let y = h; return l.map(i => { const q = { i, y, v: 0, oben: 0, x: 0, vx: 0 }; y += 2 * BAELLE[i].r + SPALT; return q; }); }; // y: Unterseite
export function falle(k, h, zufall = () => .5) { // ein kleiner Zeitschritt; zurück kommen die Stöße [Art, Tempo]
  const was = []; for (const q of k) { if (q.liegt) { q.x += q.vx * h; q.vx *= 1 - .8 * h; continue; } q.y += q.v * h - g0 / 2 * h * h; q.v -= g0 * h; q.x += q.vx * h; }
  for (let i = 0; i < k.length; i++) {
    const q = k[i], B = BAELLE[q.i]; if (!q.liegt && q.y < 0 && q.v < 0) { was.push(['boden', -q.v]); q.y = 0; q.v *= -B.e; if (q.v < .25) { q.v = 0; q.liegt = true; } } if (q.y + 2 * B.r > DECKE && q.v > 0) { was.push(['decke', q.v]); q.y = DECKE - 2 * B.r; q.v *= -.7; }
    const o = k[i + 1]; if (o && !o.frei && o.y < q.y + 2 * B.r && o.v < q.v) { const [a, b] = stoss(B.m, q.v, BAELLE[o.i].m, o.v, E_BALL); was.push(['ball', q.v - o.v]); q.v = a; o.v = b; o.y = q.y + 2 * B.r; q.liegt = false; if (b > .3) { o.frei = true; o.vx = (zufall() - .5) * .22 + sign(zufall() - .5) * .1; } }
  } for (const q of k) q.oben = q.gesprungen ? max(q.oben, q.y) : 0; for (const q of k) if (q.v > 0) q.gesprungen = true; return was;
}
export const rolle = (i, j, v) => stoss(BAELLE[i].m, v, BAELLE[j].m, 0, E_ROLL); // Ball i trifft den ruhenden Ball j

// ---------------------------------------------------------------- Teile
const FARBE = ['#2f6fd0', '#d8372b', '#f4f4ee'], MAT = ['ballblau', 'ballrot', 'ballweiss'];
neueMaterialien({
  ballblau: { map: () => leinwand(1024, 512, (g, b, h) => { g.fillStyle = '#1f5fa8'; g.fillRect(0, 0, b, h); let s = 11; const z = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 240; i++) { g.fillStyle = i % 3 ? `rgba(12,46,96,${.05 + z() * .1})` : `rgba(150,185,215,${.04 + z() * .1})`; g.beginPath(); g.ellipse(z() * b, z() * h, 3 + z() * 34, 2 + z() * 12, z() * 3, 0, 7); g.fill(); } g.fillStyle = '#e9eef2'; g.fillRect(610, 170, 22, 14); g.fillStyle = 'rgba(86,58,40,.4)'; for (const [x, y] of [[300, 330], [322, 340], [840, 300]]) { g.beginPath(); g.ellipse(x, y, 16, 6, .5, 0, 7); g.fill(); } }), roughness: .4 },
  ballrot: { color: '#d3302a', roughness: .42 }, ballweiss: { color: '#f5f4ee', roughness: .5 }, ballnaht: { color: '#0f3a6e', roughness: .5 }, haltegrau: { color: '#8d9296', roughness: .4, metalness: .5 },
  galileiskala: { map: () => leinwand(110, 3900, (g, b, h) => { g.fillStyle = '#fbf6e2'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 300; i++) { const y = h - i * 13; g.fillStyle = Math.floor(i / 10) % 2 && i % 10 ? '#b3231c' : '#17191b'; g.fillRect(0, y - 1.5, i % 10 ? i % 5 ? 20 : 34 : 52, 3); if (i && i % 10 === 0) { g.fillStyle = '#17191b'; schrift(g, i, 78, y + (i > 298 ? 16 : 0), i % 50 ? 30 : 38, '#17191b', 700); } } }), roughness: .6 },
});
export const ball = (s, i, x = 0, y = BAELLE[i].r, z = 0) => { const r = BAELLE[i].r; kugel(s, MAT[i], r, x, y, z, i ? 40 : 56); if (!i) ring(s, 'ballnaht', r * .9995, .0012, x, y, z, PI / 2 - .2, .3, 0); };
MAT.forEach((n, i) => { MODELLE[n] = { baue: s => ball(s, i), blick: i ? 1.2 : 1.6, schatten: [.5] }; });
MODELLE.galileiplatz = { baue: s => { s.kasten('kunstschwarz', .3, .02, .3, -.42, .01, -.16).kasten('leistenholz', .05, 3, .014, -.42, 1.5, -.16); bild(s, 'galileiskala', .05, 3, -.42, 1.5, -.1525); }, schatten: [.3] };
MODELLE.stossplatz = MODELLE.galileiplatz;

const START = -1.2;
export class Galilei extends Bodenplatz {
  titel = 'Drei Bälle: Galileische Kanone und Stoß';
  wissen = '<li><b>Ein Ball allein</b> · Er springt nie höher als er gefallen ist, denn bei jedem Aufprall geht Energie verloren.</li><li><b>Übereinander</b> · Der untere Ball kommt schon wieder hoch, wenn der obere noch fällt. Der schwere Ball stößt den leichten nach oben und gibt ihm Energie ab.</li><li><b>Woher kommt die Energie?</b> · Vergleiche, wie hoch der blaue Ball allein springt und wie hoch er mit den anderen springt.</li><li><b>Stoß am Boden</b> · Spüre den Impuls: Ein schwerer Ball lässt sich vom leichten kaum bremsen. Der leichte prallt vom schweren zurück.</li><li><b>Impulssumme</b> · Miss die Tempi im Serienbild und multipliziere mit den Massen. Vergleiche die Summe vor und nach dem Stoß.</li><li><b>Vorsicht</b>: Bei der Kanone den Kopf weg! Der weiße Ball erreicht die Decke.</li><li>Gerechnet wird mit geraden Stößen ohne Luftreibung und ohne Drehung der Bälle.</li>';
  ort = { raum: 'A314', x: 6.3, z: 8.5, g: PI, stellen: [4.95, 5.65, 6.35, 7.05, 7.7].map(x => [x, 8.5]), radius: .3, nachbarn: ['kugelwagen', 'gartenbahn', 'wurf', 'kugelwurf', 'gummipfeil', 'wasserwurf', 'induktion'], nur: 'Die Bälle brauchen die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Auf der freien Fläche rechts neben dem Pult steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^(Blauer Ball|Roter Ball|Weißer Ball)/.test(t.n); this.richteEin(app, { name: 'Drei Bälle auf dem Boden', kurz: 'Ballversuch', modell: 'galileiplatz', mass: [3, 3.05, .5], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.griffmass = [.7, 1.4, .5]; this.t.u = ['baelle']; this.beginne();
    const laeuft = () => this.lage === 'laeuft', fall = f => ({ ...f, wenn: () => !this.art }), roll = f => ({ ...f, wenn: () => this.art === 1 }), N = BAELLE.map(b => b.n);
    this.felder = [
      { ...this.wahl('Versuch', 'art', ['Galileische Kanone', 'Stoß am Boden'], i => { this.art = i; this.lege(); this.app.geraeteplatz.passe(true); }), fest: laeuft },
      fall({ art: 'liste', name: 'Bälle, von unten nach oben', gruppen: [['Bälle, von unten nach oben', STAPEL.map((l, i) => [String(i), l.length > 1 ? l.map(i => N[i]).join(' + ') : `nur ${N[l[0]]}`])]], lies: () => String(this.stapel), stelle: i => { this.stapel = +i; this.lege(); this.app.geraeteplatz.passe(true); }, fest: laeuft }), fall({ ...this.regler('Fallhöhe: Unterseite des untersten Balls', 'hoehe', 10, 60, 5, 'cm', 0, v => { this.hoehe = v; this.lege(); }), fest: laeuft }),
      roll({ ...this.wahl('Dieser Ball rollt', 'rollt', N, i => { this.rollt = i; if (this.ruht === i) this.ruht = (i + 1) % 3; this.lege(); }), fest: laeuft }), roll({ ...this.wahl('Dieser Ball ruht', 'ruht', N, i => { this.ruht = i; if (this.rollt === i) this.rollt = (i + 1) % 3; this.lege(); }), fest: laeuft }), roll({ ...this.regler('Tempo beim Anstoßen', 'tempo', .4, 1.6, .1, 'm/s', 1), fest: laeuft }),
      tasten(knopf(() => this.lage === 'fertig' ? 'Zurücklegen' : this.art ? 'Ball anrollen' : 'Loslassen', () => this.weiter(), true, laeuft)), this.wahl('Zeit', 'lupe', ['normal', '10-mal langsamer']),
      fall({ ...this.wahl('Höhenmarken', 'marken', ['aus', 'höchster Punkt der Unterseite']) }), roll(this.wahl('Serienbild', 'serie', ['aus', 'alle 0,1 s'])), roll({ art: 'bild', name: 'Impulse vor und nach dem Stoß als Pfeile', b: 340, h: 128, zeichne: (g, b, h) => this.pfeile(g, b, h) }),
      { art: 'werte', liste: BAELLE.map(q => ['Masse ' + q.n, () => zahl(q.m * 1000) + ' g']) },
    ];
  }
  beginne() { Object.assign(this, { art: this.art || 0, stapel: 3, hoehe: 40, rollt: 0, ruht: 1, tempo: 1, lupe: 0, marken: 1, serie: 1 }); this.lege(); }
  lege() { this.lage = 'bereit'; this.t_ = 0; this.auf = 0; this.bilder = []; this.spitzen = []; this.ergebnis = null; this.k = this.art ? [{ i: this.rollt, x: START, v: 0 }, { i: this.ruht, x: 0, v: 0 }] : stapeln(STAPEL[this.stapel], this.hoehe / 100); this.dreh = [0, 0, 0]; }
  waehle(art) { this.art = art; this.lege(); this.app.geraeteplatz.passe(true); }
  leer(an) { if (an && this.lage !== 'laeuft') this.weiter(); }
  geheHin() { this.app.steuerung.setze(this.ort.x, this.ort.z - 2.5, PI, -.08); this.app.unruhe(1500); }
  weiter() { if (this.lage === 'fertig') { this.lege(); Ton.rutscht(); return; } if (this.lage !== 'bereit') return; this.lage = 'laeuft'; this.t_ = 0; if (this.art) this.k[0].v = this.tempo; Ton.riegel(); this.app.unruhe(6000); }
  tipp() {
    if (this.art) { const q = this.ergebnis; if (this.lage === 'laeuft') return q ? 'Vergleiche die Abstände der Bilder vor und nach dem Stoß.' : 'Gleich trifft der Ball.'; if (!q) return 'Überlege vorher: Wer ist nach dem Stoß schneller?'; return q[0] < -.02 ? 'Der leichte Ball prallt zurück. Der schwere bekommt dadurch sogar mehr Impuls, als der leichte hatte.' : q[1] > this.tempo * 1.1 ? 'Der leichte Ball rollt schneller weg, als der schwere ankam.' : 'Der schwere Ball rollt fast ungebremst weiter.'; }
    if (this.lage === 'laeuft') return 'Achte darauf, welcher Ball am höchsten fliegt.'; const n = STAPEL[this.stapel].length; if (this.lage === 'fertig') return n > 1 ? 'Der oberste Ball flog höher, als er vorher war. Wem fehlt jetzt Energie?' : 'Ein Ball allein erreicht seine Fallhöhe nicht mehr.'; return n > 2 ? 'Drei Bälle übereinander. Kopf weg!' : n > 1 ? 'Wie hoch springt der obere Ball? Schätze zuerst.' : 'Miss zuerst, wie hoch jeder Ball allein springt.';
  }
  blick() { return this.art ? { mitte: this.welt(.05, .12, 0), w: this.t.ort.g, a: .02, b: .42, breite: 2.9, hoch: 1.1, von: .8, bis: 3.2 } : { mitte: this.welt(-.12, this.stapel > 2 ? 1.5 : .8, 0), w: this.t.ort.g, a: .05, b: .03, breite: 1.3, hoch: this.stapel > 2 ? 3.1 : 1.7, von: .8, bis: 3.2 }; }
  pfeile(g, b, h) { // Impulse als Pfeile, nach dem Stoß erscheint die zweite Zeile
    g.fillStyle = '#17222d'; g.fillRect(0, 0, b, h); const i = this.rollt, j = this.ruht, p = BAELLE[i].m * this.tempo, q = rolle(i, j, this.tempo), P1 = BAELLE[i].m * q[0], P2 = BAELLE[j].m * q[1], k = 190 / max(p, P2, .001), x0 = 118, zeile = (y, t, l) => { schrift(g, t, 10, y, 13, '#dfe8ee', 600, 'left'); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; strich(g, x0, y - 20, x0, y + 20); let x = x0; for (const [w, f] of l) { const X = x + w * k, d = sign(w); if (abs(w * k) < 1.5) continue; g.strokeStyle = g.fillStyle = f; g.lineWidth = 5; const Y = y + (l.length > 1 ? (f === FARBE[i] ? -8 : 8) : 0); strich(g, x, Y, X - d * 7, Y); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - d * 9, Y - 6); g.lineTo(X - d * 9, Y + 6); g.fill(); x = l.length > 1 ? X : x; } };
    zeile(34, 'vor dem Stoß', [[p, FARBE[i]]]); if (this.ergebnis) zeile(92, 'nach dem Stoß', [[P1, FARBE[i]], [P2, FARBE[j]]]); else schrift(g, 'nach dem Stoß: ?', 10, 92, 13, '#8fa3b2', 600, 'left');
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.ball = BAELLE.map((_, i) => W.gruppe(s => ball(s, i, 0, 0, 0)));
    // Stativ hinter den Bällen; je Ball ein offener Ring, der beim Loslassen nach hinten klappt
    T.stativ = W.gruppe(s => { s.kasten('kunstschwarz', .34, .016, .26, 0, .008, -.27).zyl('chrom', .008, 1.35, 0, .69, -.27, { n: 26 }); }); T.halter = BAELLE.map((q, i) => { const G = new THREE.Group(); g.add(G); G.position.set(0, 0, -.27); W.gruppe(s => { const R = q.r + .006; s.kasten('haltegrau', .034, .03, .034, 0, 0, 0).zyl('haltegrau', .005, .27 - R, 0, 0, (.27 - R) / 2, { ...tief, n: 16 }); s.dazu('haltegrau', new THREE.TorusGeometry(R, .004, 10, 60, PI * 1.25).rotateZ(-PI * .125 + PI).rotateX(PI / 2), 0, 0, .27); }, 0, 0, 0, G); return G; });
    T.marken = FARBE.map((f, i) => W.gruppe(s => s.kasten(MAT[i], .11, .006, .012, -.4, 0, -.14))); T.bilder = reihe(80).map(() => { const n = W.gruppe(s => s.zyl('weiss', .5, .002, 0, 0, 0, { n: 24 })); n.visible = false; return n; });
    T.band = W.gruppe(s => bild(s, 'wurfband', 2.7, .05, 0, .003, .26, -PI / 2)); this.griff(g, [.5, .8, .4], [0, .45, 0], () => this.lage === 'fertig' ? 'Zurücklegen' : this.art ? 'Ball anrollen' : 'Loslassen', () => this.weiter()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const fall = !this.art; T.ball.forEach((n, i) => { const q = this.k.find(q => q.i === i); n.visible = !!q; if (!q) return; const r = BAELLE[i].r; n.position.set(q.x, fall ? q.y + r : r, 0); n.rotation.z = -(fall ? q.liegt ? q.x : q.x * .3 : q.x) / r; }); T.stativ.visible = fall;
    T.halter.forEach((G, i) => { const q = fall && this.k.find(q => q.i === i); G.visible = !!q; if (!q) return; if (this.lage === 'bereit') G.position.y = q.y + BAELLE[i].r; G.rotation.y = this.auf * 2.5; }); T.marken.forEach((n, i) => { const s = this.spitzen.find(q => q[0] === i); n.visible = !!s && fall && this.marken > 0; if (s) n.position.y = s[1]; }); T.band.visible = !fall;
    T.bilder.forEach((n, i) => { const p = this.bilder[i]; n.visible = !!p && !fall; if (p) { const r = BAELLE[p[0]].r; n.position.set(p[1], .004 + p[0] * .0008, .13 + p[0] * .04); n.scale.set(.03, 1, .03); n.children[0].material = T.ball[p[0]].children[0].material; } });
  }
  aktualisiere(dt) {
    let bewegt = this.lage === 'laeuft'; if (this.lage !== 'bereit') this.auf = min(1, this.auf + dt * 5);
    if (this.lage === 'laeuft') { let rest = dt / (this.lupe ? 10 : 1); while (rest > 0 && this.lage === 'laeuft') { const h = min(rest, .0005); rest -= h; this.t_ += h; this.art ? this.rollen(h) : this.fallen(h); } } this.zeige(); return bewegt;
  }
  fallen(h) {
    for (const [a, v] of falle(this.k, h, random)) { if (v > .5) Ton.plopp(klemm(v * .28, .12, 1.3)); if (a === 'decke') Ton.riegel(); }
    for (const q of this.k) { if (q.gesprungen && !this.spitzen.some(s => s[0] === q.i) && q.v < 0) this.spitzen.push([q.i, q.oben]); if (abs(q.x) > 1.25) { q.vx *= -.5; q.x = klemm(q.x, -1.25, 1.25); } } if (this.t_ > 5.5 || this.k.every(q => q.liegt)) { for (const q of this.k) if (!q.liegt) { q.y = 0; q.liegt = true; } this.lage = 'fertig'; }
  }
  rollen(h) {
    const [a, b] = this.k; for (const q of this.k) { q.x += q.v * h; q.v -= sign(q.v) * min(abs(q.v), .05 * h); } if (this.serie && this.t_ >= (this.nr = this.bilder.length ? this.nr : 0) * .1 && this.bilder.length < 80) { this.nr++; for (const q of this.k) if (abs(q.v) > .01 || !this.bilder.length) this.bilder.push([q.i, q.x]); }
    const d = 2 * sqrt(BAELLE[a.i].r * BAELLE[b.i].r); if (!this.ergebnis && b.x - a.x <= d) { [a.v, b.v] = stoss(BAELLE[a.i].m, a.v, BAELLE[b.i].m, b.v, E_ROLL); this.ergebnis = [a.v, b.v]; Ton.plopp(klemm(this.tempo * .7, .3, 1.2)); } if (this.k.some(q => abs(q.x) > 1.42) || this.t_ > 9 || (this.ergebnis && this.k.every(q => abs(q.v) < .02))) this.lage = 'fertig';
  }
}
