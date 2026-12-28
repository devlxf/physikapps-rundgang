// Trägheitsmoment mit den Teilen aus A316, Schrank 1: Ein Gewicht an einem Faden treibt eine leicht laufende Achse an. Darauf
// sitzt der Drehstab mit zwei verschiebbaren Massen oder eine der Scheiben mit verschiedenem Radius.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { quer, reihe, ring, seiten, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { Handuhr, tabelle } from './bodenplatz.js';
import { lage, gewichtsteller, scheibenrad } from './mechanikteile.js';
import { dreifuss } from './tongeraete.js';
import { diagramm } from './diagramm.js';
import { moebel } from './beweglich.js';
import { werkbank, zahl } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { TR, massestab, scheibe } from './schrankdreh.js';
import { TM, stabmoment, scheibenmoment, fallbeschleunigung } from './rotationsphysik.js';

const { PI, abs, cos, sin, min, max, exp, sqrt } = Math, KANTE = .648 /* Innenseite der Zwinge */, AX = -.12, AY = .2, FY = .155, RX = .655, RR = .02, HALT = .055, MASSEN = [20, 50, 100]; // Achse, Höhe von Scheibe und Faden, Umlenkrolle an der rechten Tischkante
MODELLE.traegheitsplatz = { schatten: [.12], baue: s => {
  lage(s, [AX, 0, 0], [0, .3, 0], s => dreifuss(s)); s.zyl('edelstahl', .008, .1, AX, .07, 0, { n: 22 }).zyl('sdalu', .017, .026, AX, .125, 0, { n: 34 }); // Lagerbuchse
  const z = 0; s.kasten('sdmatt', .06, .008, .05, .625, .004, z).kasten('sdmatt', .008, .05, .05, .652, -.02, z).kasten('sdmatt', .05, .008, .05, .63, -.046, z).zyl('chrom', .005, .03, .62, -.055, z, { n: 14 }).zyl('schwarz', .015, .008, .62, -.072, z, { n: 6 }).kasten('sdalu', .012, FY - RR, .012, .642, (FY - RR) / 2, z - .018).kasten('sdalu', .02, .012, .012, RX - .008, FY - RR, z - .018).zyl('chrom', .003, .026, RX, FY - RR, z - .006, { ...tief, n: 12 });
} };
const AUFGABE = ['Drehstab', 'Scheiben'], SCHEIBEN = ['groß', 'mittel', 'klein, Holz', 'nur die Achse'], FARBE = ['#ffd05a', '#7fc4ff', '#7fd3a0'];
export class Traegheitsversuch extends Messplatz {
  titel = 'Trägheitsmoment';
  wissen = '<li><b>Trägheitsmoment</b> · Es sagt, wie schwer sich ein Körper in Drehung versetzen lässt. Dabei zählt nicht nur die Masse, sondern vor allem ihr Abstand von der Achse: Jedes Stück trägt <i>m</i> · <i>r</i>² bei.</li><li><b>Auswertung</b> · Das Gewicht <i>m</i> fällt um <i>h</i> = 55 cm in der Zeit <i>t</i>. Die Beschleunigung ist <i>a</i> = 2<i>h</i> / <i>t</i>², das Trägheitsmoment <i>J</i> = <i>m</i> · <i>R</i>² · (<i>g</i> / <i>a</i> − 1). Der Faden liegt auf einer Rolle mit <i>R</i> = 2 cm.</li><li><b>Drehstab</b> · Zwei Messingstücke von je 100 g im Abstand <i>r</i> haben zusammen 2 · <i>m</i> · <i>r</i>². Dazu kommt der Stab selbst.</li><li><b>Scheibe</b> · Hier sitzt die Masse gleichmäßig verteilt: <i>J</i> = ½ · <i>m</i> · <i>r</i>².</li><li><b>Alltag</b> · Eine Eiskunstläuferin zieht die Arme an und verkleinert ihr Trägheitsmoment. Ein Schwungrad soll dagegen möglichst viel Masse außen haben.</li>';
  constructor(app) {
    super(); const mein = t => ['drehstab', 'drehachse', 'scheibenstapel', 'holzscheiben'].includes(t.modell); this.richteEin(app, { name: 'Drehachse mit Faden und Gewicht', kurz: 'Trägheitsversuch', modell: 'traegheitsplatz', mass: [1.28, .42, .5], stamm: ['A316', 2.86, 22.55], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['traegheit']; this.beginne();
    this.felder = [this.wahl('Versuch', 'art', AUFGABE, i => this.stelleArt(i)), { ...this.regler('Abstand der Messingstücke von der Achse', 'r', 3, 16.5, .5, 'cm', 1, v => { this.r = v; this.neu(); }), fest: () => this.gespannt === false, wenn: () => !this.art }, { ...this.wahl('Scheibe', 'nr', SCHEIBEN, i => { this.nr = i; this.neu(); }), fest: () => !this.gespannt, wenn: () => this.art === 1 },
      { art: 'werte', liste: [['Radius der Scheibe', () => this.nr > 2 ? '–' : zahl(TM.scheiben[this.nr][0] * 100, 1) + ' cm'], ['Masse der Scheibe', () => this.nr > 2 ? '–' : zahl(TM.scheiben[this.nr][1] * 1000) + ' g']], wenn: () => this.art === 1 }, { ...this.wahl('Gewicht am Faden', 'g', MASSEN.map(m => m + ' g'), i => { this.g = i; this.neu(); }), fest: () => !this.gespannt },
      tasten(knopf(() => this.gespannt ? 'Loslassen' : 'Faden aufwickeln', () => this.los(), true)), tasten(knopf(() => this.uhr.an ? 'Uhr stoppen' : 'Uhr auf null', () => { if (this.uhr.an) this.uhr.an = false; else this.uhr.t = 0; })), { art: 'werte', liste: [['Stoppuhr, startet beim Loslassen', () => zahl(this.uhr.t, 1) + ' s']] }, this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Achse von oben', 'Gewicht'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Messung eintragen', () => { this.liste.push({ art: this.art, r: this.r, nr: this.nr, g: MASSEN[this.g], t: this.uhr.t }); if (this.liste.length > 10) this.liste.shift(); Ton.riegel(); }, false, () => this.uhr.an || this.uhr.t < .5), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 235, zeichne: (g, b, h) => tabelle(g, b, h, [['Körper', 70], ['Gewicht / g', 190], ['t / s', 290]], this.liste.map(q => [q.art ? SCHEIBEN[q.nr] : 'Stab, r = ' + zahl(q.r, 1) + ' cm', q.g, zahl(q.t, 1)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Quadrat der Fallzeit über dem Quadrat des Abstands', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 300, 'r² in cm²'], y: [0, 40, 't² in s²'], rand: [44, 18, 14, 30] }, MASSEN.map((m, i) => ({ farbe: FARBE[i], punkte: this.liste.filter(q => !q.art && q.g === m).map(q => [q.r ** 2, q.t ** 2]) }))), wenn: () => !this.art && this.liste.filter(q => !q.art).length > 1 }];
  }
  verbinde() {} zieheKabel() { return false; }
  // Die Zwinge sitzt an der freien rechten Tischkante. Steht dort ein Nachbartisch, wird der Aufbau umgedreht.
  stelleAuf(o, ...rest) {
    const T = o.rt, k = T?.flaechen?.[0]; if (k) {
      const L = max(k.b, k.t) / 2, [mx, mz] = this.t.mitte || [.222, -.013], voll = g => moebel.some(M => M !== T && M.raum === T.raum && M.flaechen?.some(f => { const x = T.x + (L + .06) * cos(g) - M.x, z = T.z - (L + .06) * sin(g) - M.z, a = x * cos(M.w) - z * sin(M.w), b = x * sin(M.w) + z * cos(M.w); return abs(a - (f.u || 0)) < f.b / 2 + .04 && abs(b - (f.v || 0)) < f.t / 2 + .04; }));
      const g = voll(o.g) && !voll(o.g + PI) ? o.g + PI : o.g, a = L - KANTE + mx; o = { ...o, g, x: T.x + a * cos(g) + mz * sin(g), z: T.z - a * sin(g) + mz * cos(g) };
    } return super.stelleAuf(o, ...rest);
  }
  beginne() { Object.assign(this, { art: 0, r: 16, nr: 0, g: 1, nah: 0, uhr: new Handuhr(), liste: [], s: 0, v: 0, w: .5, om: 0, gespannt: true, faellt: false }); }
  get J() { return this.art ? scheibenmoment(this.nr > 2 ? -1 : this.nr) : stabmoment(this.r / 100); }
  stelleArt(i) { this.art = i; this.neu(); if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  neu() { Object.assign(this, { s: 0, v: 0, om: 0, gespannt: true, faellt: false }); this.uhr.an = false; this.uhr.t = 0; if (this.T) this.T.stand = null; this.zeige(); }
  los() { if (!this.gespannt) { this.neu(); Ton.rad(); return; } this.gespannt = false; this.faellt = true; this.uhr.t = 0; this.uhr.an = true; Ton.riegel(); }
  leer(an) { if (an) this.uhr.an ? this.uhr.an = false : this.los(); }
  tipp() { const n = this.liste.filter(q => q.art === this.art).length; return this.gespannt ? n ? this.art ? 'Wähle eine andere Scheibe. Sage voraus, ob das Gewicht schneller oder langsamer fällt.' : 'Schiebe beide Messingstücke weiter nach innen und miss noch einmal.' : 'Der Faden ist aufgewickelt. Lass das Gewicht los und stoppe, wenn es auf dem Kissen landet.' : this.uhr.an ? 'Stoppe genau dann, wenn das Gewicht landet. Die Leertaste geht auch.' : n > 3 ? this.art ? 'Berechne aus t das Trägheitsmoment und vergleiche mit ½ · m · r².' : 'Trägt man t² über r² auf, ergibt sich eine Gerade. Warum geht sie nicht durch den Ursprung?' : 'Trage die Zeit ein und wickle den Faden wieder auf.'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(AX, AY, 0), w, a: 0, b: 1.15, breite: .46, hoch: .36, von: .3, bis: 1.4 } : this.nah === 2 ? { mitte: this.welt(RX, -.15, 0), w, a: .55, b: .1, breite: .5, hoch: .72, von: .4, bis: 1.6 } : { mitte: this.welt(.12, .02, 0), w, a: .3, b: .3, breite: 1.2, hoch: .75, von: .5, bis: 2.1 }; }
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.achse = new THREE.Group(); T.achse.position.set(AX, AY, 0); g.add(T.achse); W.gruppe(s => { s.zyl('chrom', .004, .07, 0, -.03, 0, { n: 18 }); lage(s, [0, FY - AY, 0], [PI / 2, 0, 0], s => scheibenrad(s, TR.rolle, 0, .012)); s.kasten('rot', .0025, .013, .004, TR.rolle + .003, FY - AY, 0); s.zyl('sdmatt', .008, .012, 0, -.014, 0, { n: 20 }); }, 0, 0, 0, T.achse); T.koerper = new THREE.Group(); T.achse.add(T.koerper);
    T.faden = W.gruppe(s => s.zyl('nylon', .0006, RX - AX, (RX + AX) / 2, 0, 0, { ...quer, n: 6 }), 0, FY, TR.rolle); T.rolle = W.gruppe(s => { scheibenrad(s, RR); s.kasten('schwarz', .003, .012, .0085, 0, .01, 0); }, RX, FY - RR, TR.rolle); T.seil = W.gruppe(s => s.zyl('nylon', .0006, 1, 0, -.5, 0, { n: 6 }), RX + RR, FY - RR, TR.rolle); T.last = new THREE.Group(); g.add(T.last); T.kissen = W.gruppe(s => { s.kasten('schaum', .16, .04, .16, 0, 0, 0); }, RX + RR, FY - RR - HALT - .105 - TM.fall - .022, TR.rolle); T.stand = null; this.griff(g, [.12, .2, .12], [RX + RR, -.05, TR.rolle], () => this.gespannt ? 'Gewicht loslassen' : 'Faden aufwickeln', () => this.los()); this.zeige();
  }
  leere(G) { for (const n of [...G.children]) { G.remove(n); n.traverse(q => q.geometry?.dispose()); } }
  zeige() {
    const T = this.T, W = this.W; if (!T?.last) return; const stand = [this.art, this.r, this.nr, this.g].join(); if (T.stand !== stand) { T.stand = stand; this.leere(T.koerper); this.leere(T.last); W.gruppe(s => { if (!this.art) massestab(s, this.r / 100); else if (this.nr < 3) scheibe(s, this.nr); }, 0, .004, 0, T.koerper); W.gruppe(s => gewichtsteller(s, this.g ? this.g > 1 ? [50, 10, 10, 10, 10] : [10, 10, 10, 10] : [10]), 0, 0, 0, T.last); }
    T.achse.rotation.y = this.w; const y = FY - RR - HALT - this.s; T.last.position.set(RX + RR, y, TR.rolle); T.seil.scale.y = HALT + this.s; T.rolle.rotation.z = -this.s / RR; T.faden.visible = true;
  }
  aktualisiere(dt) {
    this.uhr.schritt(dt); if (this.faellt) { const a = fallbeschleunigung(this.J, MASSEN[this.g] / 1000), rest = TM.fall - this.s; this.v += a * dt; const d = this.v * dt - a * dt * dt / 2; if (d >= rest) { this.s = TM.fall; this.faellt = false; this.om = this.v / TM.rolle; this.w += rest / TM.rolle; Ton.plopp(.8); } else { this.s += d; this.w += d / TM.rolle; } this.zeige(); return true; }
    if (this.om > .02) { this.om *= exp(-dt * .25); this.w += this.om * dt; this.zeige(); return true; } return this.uhr.an;
  }
}
