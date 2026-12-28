// Nutrolle nach Hoffmann (PHYWE 02860.00) aus A316, Schrank 1: Ein Kunststoffzylinder mit einer geraden und einer schrägen Nut dreht
// sich vor dem Motor. Je nach Bohrung, Nut und Winkel bewegt er das Ende eines Gummiseils auf einer Geraden, einem Kreis oder einer
// Ellipse. Auf dem gespannten Seil entstehen stehende Wellen. Angetrieben wird sie vom Getriebemotor am Netzgerät (drehmotor.js),
// er schafft bei 18 V knapp elf Umdrehungen in der Sekunde. Die Zählerfahne läuft unten durch die Gabellichtschranke.
import * as THREE from 'three';
import { quer, reihe, schrift, seiten, strich, tief } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { lage, gewichtsteller, scheibenrad, doppelmuffe } from './mechanikteile.js';
import { stelle, ps2403, psAnzeige, psBuchse, PS } from './laborgeraete.js';
import { stativ } from './tongeraete.js';
import { werkbank, zahl, leuchten, leitung, stecker } from './versuchsaufbau.js';
import { MODELLE } from './modelle.js';
import { GERAEUSCH as Ton } from './ton.js';
import { Drehaufbau, FAHNE } from './drehantrieb.js';
import { MO, GZ, motorgehaeuse, motorfutter, gabelrahmen } from './drehmotor.js';
import { NR, nutrolle } from './schrankdreh.js';
import { NW, seilwelle, nutbewegung, g0 } from './rotationsphysik.js';

const { PI, sin, cos, abs, min, max } = Math, zp = 2 * PI, MX = -.51, MY = .2, MZ = -.03, SY = MY + NR.r - .0015, EX = MX + NW.L, NG = [.2, .235], ZF = MZ - .022, SCHRANKE = [MX, 0, ZF + FAHNE.y], NS = 170, KOPIEN = 14, WINKEL = [0, PI / 4, PI / 2, 3 * PI / 4, PI]; // ZF: Vorderkante des Futters
const liegend = (s, bau) => lage(s, [MX, MY, ZF], [PI / 2, 0, 0], s => lage(s, [0, 0, 0], [0, -PI / 2, 0], bau)); // Motor liegt, Futter nach vorn, Stativstab nach rechts, Buchsen oben
MODELLE.nutrollenplatz = { schatten: [.4, .4], baue: s => {
  const z = ZF + MO.rohr, oben = pol => [MX + (pol === 'plus' ? .0085 : -.0085), MY + .031, ZF + MO.boden + .024]; liegend(s, motorgehaeuse); stelle(s, MX + .1, z, PI / 2, s => stativ(s, .25, .006)); lage(s, [MX + .1, MY, z], [0, -PI / 2, 0], doppelmuffe);
  for (const [m, pol] of [['leitrot', 'plus'], ['leitblau', 'minus']]) { const [x, y, Z] = oben(pol), v = pol === 'plus' ? 1 : 0; s.zyl(m, .0046, .026, x, y + .013, Z, { n: 16 }); leitung(s, m, [[x, y + .026, Z], [x - .004, y + .04, Z]], [[MX - .06, MY - .02, Z + .02], [MX - .085, .02, Z + .06], [MX - .09, .003, -.02], [MX - .05 + v * .012, .003, .27], [-.1, .003, .31 - v * .012]], stecker(s, m, ...psBuchse('A', pol, ...NG)).map(q => [...q])); }
  ps2403(s, ...NG, { ohne: [0] }); lage(s, SCHRANKE, [0, PI / 2, 0], gabelrahmen); const r = MX - GZ.t / 2 - .004; for (const [m, pol, d] of [['leitrot', 'plus', .02], ['leitblau', 'minus', .034]]) leitung(s, m, stecker(s, m, r, .02, SCHRANKE[2] + d, -1), [[MX - .078, .004, .06], [MX + .0, .003, .285 - d], [.0, .003, .32 - d]], stecker(s, m, ...psBuchse('B', pol, ...NG)));
  s.kasten('sdmatt', 1.0, .2, .003, .03, .215, -.27).kasten('sdbeton', .05, .03, .06, -.3, .015, -.27).kasten('sdbeton', .05, .03, .06, .42, .015, -.27).zyl('edelstahl', .004, .28, -.3, .16, -.276, { n: 12 }).zyl('edelstahl', .004, .28, .42, .16, -.276, { n: 12 }); // schwarzer Karton als Hintergrund
  stelle(s, EX, MZ - .05, PI, s => stativ(s, .3, .006)); doppelmuffe(s, EX, SY - .0205, MZ - .05); s.zyl('chrom', .003, .06, EX, SY - .0205, MZ - .02, { ...tief, n: 14 }); lage(s, [EX, SY - .0205, MZ], [0, 0, 0], s => scheibenrad(s, .02));
} };
// Seil als schlanker Schlauch, dessen Punkte jedes Bild neu gesetzt werden
function seil(W, ziel, opacity) {
  const g = new THREE.BufferGeometry(), n = 5, p = new Float32Array((NS + 1) * n * 3), i = []; for (let k = 0; k < NS; k++) for (let j = 0; j < n; j++) { const a = k * n + j, b = k * n + (j + 1) % n; i.push(a, b, a + n, b, b + n, a + n); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(i); const m = W.eben(g, leuchten({ color: '#ff5a2c', opacity, toneMapped: true, side: THREE.DoubleSide, depthWrite: opacity === 1 }), MX, SY, MZ, ziel); m.frustumCulled = false; const r = .0021;
  return { m, setze(P, B, phase) { const [cy, sy, cz, sz] = [B.y * cos(phase), B.y * sin(phase), B.z * cos(phase + B.d), B.z * sin(phase + B.d)]; for (let k = 0; k <= NS; k++) { const [a, b] = P[k], y = cy * a - sy * b, z = cz * a - sz * b; for (let j = 0; j < n; j++) { const w = j / n * zp, o = (k * n + j) * 3; p[o] = k / NS * NW.L; p[o + 1] = y + r * cos(w); p[o + 2] = z + r * sin(w); } } g.attributes.position.needsUpdate = true; } };
}
const AUFGABE = ['Stehende Wellen', 'Schwingungsformen'];
export class Nutrollenseil extends Drehaufbau {
  titel = 'Seilwellen mit der Nutrolle'; fmax = 10.8; fahne = { b: .008, r: .1 }; traege = 1; ton = 36;
  wissen = '<li><b>Stehende Welle</b> · Die Welle läuft bis zur Rolle am Ende, wird dort zurückgeworfen und überlagert sich mit der ankommenden. Passen genau <i>n</i> halbe Wellenlängen auf das Seil, schaukelt sich die Schwingung auf: <i>L</i> = <i>n</i> · <i>λ</i> / 2.</li><li><b>Eigenfrequenzen</b> · <i>f</i><sub>n</sub> = <i>n</i> · <i>c</i> / (2<i>L</i>). Die Seillänge beträgt 1,02 m.</li><li><b>Ausbreitungsgeschwindigkeit</b> · <i>c</i> = √(<i>F</i> / <i>μ</i>) mit der Spannkraft <i>F</i> und der Masse je Länge <i>μ</i> = 12,5 g/m.</li><li><b>Grenze des Motors</b> · Bei 18 V dreht er sich knapp elfmal in der Sekunde. Für mehr Bäuche muss die Welle langsamer laufen, also das Seil lockerer sein, oder du nimmst den Seilwellengenerator aus Schrank 2.</li><li><b>Die Nutrolle</b> · Sitzt der Zylinder außerhalb der Mitte, bewegt er das Seil auf und ab. Die schräge Nut schiebt es zusätzlich hin und her. Beide Bewegungen zusammen ergeben je nach Winkel eine Gerade, einen Kreis oder eine Ellipse. Genauso ist es bei linear, zirkular und elliptisch polarisiertem Licht.</li><li><b>Stroboskop</b> · Im echten Versuch macht ein Stroboskop die Bewegung langsam sichtbar. Achtung: Blitzlicht kann epileptische Anfälle auslösen, vorher nachfragen! Hier blitzt nichts.</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'nutrolle'; this.richteDreh(app, { name: 'Nutrolle nach Hoffmann mit Gummiseil', kurz: 'Nutrolle', modell: 'nutrollenplatz', platz: [2.86, 21.4], teile: mein, u: ['nutrolle'], hoch: .4 }); this.t.mass.x = 1.24;
    const neu = f => i => { f(i); this.P = null; this.T && (this.T.stand = null); this.key = null; };
    this.felder = [this.wahl('Versuch', 'art', AUFGABE, i => this.stelleArt(i)), ...this.motorfelder, { ...this.wahl('Zylinder in Bohrung', 'bohrung', ['0 (Mitte)', '1', '2'], neu(i => { this.bohrung = i; })), fest: () => this.f > .1 }, { ...this.wahl('Seil in der Nut', 'schraeg', ['gerade', 'schräg'], neu(i => { this.schraeg = i; })), fest: () => this.f > .1 },
      { ...this.wahl('Winkel zwischen Bohrung und Nut', 'winkel', ['0°', '45°', '90°', '135°', '180°'], neu(i => { this.winkel = i; })), fest: () => this.f > .1, wenn: () => this.schraeg === 1 && this.bohrung > 0 }, this.regler('Gewicht am Seil', 'last_', 50, 300, 50, 'g', 0, neu(v => { this.last_ = v; })),
      this.wahl('Ansicht', 'zeitlupe', ['wie mit bloßem Auge', 'Zeitlupe wie im Stroboskop']), this.wahl('Blick', 'nah', ['ganzes Seil', 'Nutrolle', 'längs am Seil entlang', 'Lichtschranke'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), { art: 'bild', name: 'Bewegung eines Seilpunkts, vom Seilende aus gesehen', b: 340, h: 150, zeichne: (g, b, h) => this.bahn(g, b, h), wenn: () => this.art === 1 },
      { ...this.regler('Gezählte Bäuche', 'n', 1, 5, 1, '', 0), wenn: () => !this.art }, { ...this.eintrag(() => ({ n: this.n, T: this.dauer, m: this.last_ })), wenn: () => !this.art }, { ...this.tafel([['Bäuche', 50], ['T / s', 150], ['Gewicht / g', 268]], q => [q.n, zahl(q.T, 4), zahl(q.m)]), wenn: () => !this.art && this.liste.length > 0 },
      this.bild('Frequenz über der Zahl der Bäuche', () => ({ x: [0, 5, 'Bäuche n'], y: [0, 12, 'f in Hz'], nx: 5 }), () => { const m = this.liste.at(-1)?.m; return [{ farbe: '#58707e', r: 3, punkte: this.liste.filter(q => q.m !== m).map(q => [q.n, 1 / q.T]) }, { farbe: '#ffd05a', punkte: this.liste.filter(q => q.m === m).map(q => [q.n, 1 / q.T]) }]; }, () => !this.art && this.liste.length > 1)];
  }
  get B() { return nutbewegung(this.bohrung, !!this.schraeg, WINKEL[this.winkel]); } get F() { return this.last_ / 1000 * g0; }
  beginne() { this.anfang({ art: 0, stell: 0, bohrung: 1, schraeg: 0, winkel: 2, last_: 50, zeitlupe: 0, n: 1, phase: 0, P: null }); }
  stelleArt(i) { Object.assign(this, { art: i, bohrung: 1, schraeg: i, winkel: i ? 0 : 2, P: null, key: null }); if (this.T) this.T.stand = null; if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  messbar() { return super.messbar() && this.f > 1; }
  tipp() { return !this.an ? this.art ? 'Wähle Bohrung, Nut und Winkel, solange der Motor steht. Sage voraus, wie sich das Seil bewegt.' : 'Schalte das Netzgerät ein und drehe die Spannung langsam hoch.' : this.art ? 'Schau längs am Seil entlang oder nutze die Zeitlupe. Welche Figur beschreibt ein Seilpunkt?' : this.liste.length > 3 ? 'Welche Gesetzmäßigkeit steckt in den Frequenzen? Verändere danach das Gewicht am Seil.' : 'Suche die Spannung, bei der das Seil in einem Bauch am stärksten schwingt. Drücke RESET, trage ein und suche zwei und drei Bäuche.'; }
  blick() { return this.nah === 1 ? this.sicht(this.welt(MX + .02, MY, MZ), .35, .2, .2, .16) : this.nah === 2 ? this.sicht(this.welt(.0, SY, MZ), 1.5, .03, .2, .16) : this.nah === 3 ? this.sicht(this.welt(MX, .06, SCHRANKE[2] + .01), 1.25, .24, .2, .16) : this.sicht(this.welt(0, .17, 0), 0, .06, 1.16, .34); }
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.dreh = new THREE.Group(); const H = new THREE.Group(); H.position.set(MX, MY, MZ); H.rotation.x = PI / 2; g.add(H); H.add(T.dreh); W.gruppe(motorfutter, 0, -.022, 0, T.dreh); W.gruppe(s => { s.zyl('schwarz', .0245, .005, 0, FAHNE.y, 0, { n: 36 }).kasten('schwarz', .008, .0022, FAHNE.r - .012, 0, FAHNE.y, (FAHNE.r + .012) / 2).kasten('weiss', .0082, .0024, .03, 0, FAHNE.y, FAHNE.r - .015); }, 0, -.022, 0, T.dreh); T.rolle = new THREE.Group(); T.rolle.position.y = -.0385; T.dreh.add(T.rolle);
    T.seil = seil(W, g, 1); T.kopien = reihe(KOPIEN).map(() => seil(W, g, .2)); T.last = new THREE.Group(); T.last.position.set(EX + .0205, SY - .0205, MZ); g.add(T.last); this.baueZaehler(W, T, g, [MX, -GZ.fuss, SCHRANKE[2]], PI / 2); T.netz = psAnzeige(W, raum, ...NG);
    T.stand = null; this.griff(g, [PS.b, PS.h, PS.t], [NG[0], .07, NG[1] - PS.t / 2], () => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => this.schalteMotor()); this.stelleAlles();
  }
  wirke(dt) { this.phase = (this.phase + (this.zeitlupe ? .35 : 0) * zp * dt) % zp; return this.f > .05; }
  stelleAlles() {
    const T = this.T; if (!T?.seil) return; const stand = [this.bohrung, this.schraeg, this.winkel, this.last_].join(), laeuft = this.f > .05, ph = this.zeitlupe ? this.phase : 0; this.stelleGeraete(T); T.dreh.rotation.y = this.zeitlupe && laeuft ? -ph : -this.w;
    if (T.stand !== stand) { T.stand = stand; this.leere(T.rolle); this.leere(T.last); this.W.gruppe(s => nutrolle(s, this.bohrung), 0, 0, 0, T.rolle); this.W.gruppe(s => { s.zyl('nylon', .0006, .05, 0, -.025, 0, { n: 6 }); lage(s, [0, -.05, 0], [0, 0, 0], s => gewichtsteller(s, reihe(this.last_ / 50 - 1).map(() => 50))); }, 0, 0, 0, T.last); }
    const key = [this.f.toFixed(2), stand].join(); if (this.pk !== key || !this.P) { this.pk = key; this.P = reihe(NS + 1).map(k => seilwelle(k / NS * NW.L, max(.05, this.f), this.F)); this.umriss = true; } const B = this.B, auge = laeuft && !this.zeitlupe && this.f > 6; T.seil.m.visible = !auge; for (const q of T.kopien) q.m.visible = auge; if (!auge) T.seil.setze(this.P, laeuft || this.f > 0 ? B : { y: 0, z: 0, d: 0 }, this.zeitlupe ? ph : this.w); else if (this.umriss || this.warauge !== auge) { this.umriss = false; T.kopien.forEach((q, i) => q.setze(this.P, B, i / KOPIEN * zp)); } this.warauge = auge;
  }
  bahn(g, b, h) {
    g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); const X = b / 2, Y = h / 2, m = 2300; g.strokeStyle = '#26414e'; g.lineWidth = 1; for (let i = -6; i <= 6; i++) strich(g, X + i * 23, 6, X + i * 23, h - 6); for (let i = -2; i <= 2; i++) strich(g, X - 150, Y + i * 23, X + 150, Y + i * 23); schrift(g, 'Kästchen: 1 cm', b - 8, h - 9, 10.5, '#9dbccb', 600, 'right'); if (this.f < .05 || !this.P) return;
    let k = 0, A = 0; for (let i = 0; i < NS * .9; i++) { const q = this.P[i][0] ** 2 + this.P[i][1] ** 2; if (q > A) { A = q; k = i; } } const [a, c] = this.P[k], B = this.B, ort = p => [X - m * (B.z * cos(p + B.d) * a - B.z * sin(p + B.d) * c), Y - m * (B.y * cos(p) * a - B.y * sin(p) * c)]; g.strokeStyle = '#ffd05a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = ort(i / 60 * zp); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); const [x, y] = ort(this.zeitlupe ? this.phase : this.zeit); if (this.zeitlupe) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); }
  }
}
