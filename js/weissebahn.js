// Weiße Fahrbahn und silberner Laborwagen aus Schrank A314-2: Zwei Bahnstücke liegen aneinander, Holzklötze heben das
// linke Ende an. Gemessen wird mit Maßband und Stoppuhr, so wie Galilei es mit der Fallrinne gemacht hat.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, seiten, reihe } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Doppeltisch } from './doppeltisch.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { diagramm } from './diagramm.js';
import { klotz400 } from './mechanikteile.js';
import { WB, SW, weissbahn, silberwagen, silberrad } from './bahnteile.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, asin, max, min, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_weissebahn.mjs benutzt)
export const BW = { g: 9.81, lang: 2.2, klotz: .025, start: .1, roll: .008, wagen: .19, rad: .008 }; // Bahnlänge, Dicke eines Klotzes, Wagenmitte am Start; Rollreibung der kleinen Räder, Masse des Wagens, wirksame Zusatzmasse der Räder
export const neigung = n => asin(n * BW.klotz / BW.lang);
export const beschleunigung = (n, last) => { const w = neigung(n), m = BW.wagen + last; return max(0, BW.g * (sin(w) - BW.roll * cos(w)) * m / (m + BW.rad)); };
export const steigung = p => { let a = 0, b = 0; for (const [x, y] of p) { a += x * y; b += x * x; } return b ? a / b : 0; };
// ---------------------------------------------------------------- Ende der Rechnung

MODELLE.weissplatz = { baue: s => s.kasten('leiste', .03, .012, .12, 1.115, .006, 0), schatten: [.1] };
export class Weissebahn extends Doppeltisch {
  titel = 'Weiße Fahrbahn mit Laborwagen';
  wissen = '<li><b>Galileis Idee</b> · Auf einer flachen Rampe läuft das Fallen so langsam ab, dass eine einfache Uhr genügt.</li><li><b>Doppelte Zeit</b> · Miss die Zeit für 50 cm und für 200 cm. In welchem Verhältnis stehen Wege und Zeiten?</li><li><b>Steigung</b> · Trage s über t² auf. Die Steigung der Geraden ist die halbe Beschleunigung.</li><li><b>Mehr Last</b> · Lege Massestücke auf den Wagen. Wird er schneller?</li><li><b>Messfehler</b> · Deine Hand reagiert um etwa zwei Zehntelsekunden zu spät. Bei welchen Wegen stört das am meisten? Wiederhole jede Messung und bilde den Mittelwert.</li>';
  verbinde() {} zieheKabel() { return false; }
  constructor(app) {
    super(); this.reihen = [3.1, 5.4, 4.25, 6.5]; const mein = t => t.modell === 'weissbahn' || t.modell === 'silberwagen'; this.richteEin(app, { name: 'Weiße Fahrbahn mit Laborwagen', kurz: 'Weiße Fahrbahn', modell: 'weissplatz', mass: [2.4, .25, .3], teile: mein, einzeln: t => t.modell === 'weissbahn' || t.modell === 'silberwagen' && t.bogen.bild === '121642', leiste: [0, 0, 0] }); this.t.u = ['weissebahn']; this.beginne();
    this.felder = [
      { ...this.regler('Klötze unter dem linken Ende', 'n', 1, 5, 1, '', 0, v => { this.n = v; this.zurueck(); }), fest: () => this.rollt }, { art: 'regler', name: 'Rote Marke', min: 25, max: 200, stufe: 25, lies: () => this.ziel, stelle: v => { this.ziel = v; this.zurueck(); if (this.sicht) this.app.geraeteplatz.passe(true); }, text: v => v + ' cm', fest: () => this.rollt }, { ...this.wahl('Massestücke auf dem Wagen', 'last', ['keine', '400 g', '800 g'], i => { this.last = i; this.zurueck(); }), fest: () => this.rollt },
      tasten(knopf(() => this.uhr_ ? 'Uhr stoppen' : this.x > BW.start ? 'Zurück zum Start' : 'Wagen loslassen, Uhr starten', () => this.leer(true), true)), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.t_, 2) + ' s']] },
      tasten(knopf('Messwert eintragen', () => { this.liste.push({ n: this.n, last: this.last, s: this.ziel, t: this.t_ }); if (this.liste.length > 10) this.liste.shift(); this.zurueck(); Ton.riegel(); }, false, () => this.uhr_ || !this.t_), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 236, zeichne: (g, b, h) => tabelle(g, b, h, [['Klötze', 40], ['Last / g', 118], ['s / cm', 200], ['t / s', 285]], this.liste.map(q => [q.n, q.last * 400, q.s, zahl(q.t, 2)])), wenn: () => this.liste.length > 0 },
      this.wahl('Diagramm', 'quadrat', ['s über t', 's über t²']), { art: 'bild', name: 'Weg-Zeit-Diagramm', b: 340, h: 200, zeichne: (g, b, h) => this.kurve(g, b, h) }, { ...tasten(knopf(() => this.gerade ? 'Gerade entfernen' : 'Ausgleichsgerade', () => { this.gerade = !this.gerade; })), wenn: () => !!this.quadrat }, { art: 'werte', liste: [['Steigung', () => { const q = this.passend(); return q.length > 1 ? zahl(steigung(q.map(p => [p[0] ** 2, p[1]])) / 100, 3) + ' m/s²' : '–'; }]], wenn: () => !!this.quadrat && this.gerade }, this.wahl('Blick', 'sicht', ['ganze Bahn', 'an der Marke'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  beginne() { Object.assign(this, { n: 2, sicht: 0, ziel: 100, last: 0, liste: [], quadrat: 0, gerade: false }); this.zurueck(); }
  passend() { return this.liste.filter(q => q.n === this.n).map(q => [q.t, q.s]); }   // nur Messungen mit der eingestellten Neigung
  zurueck() { Object.assign(this, { x: BW.start, v: 0, rollt: false, uhr_: false, t_: 0 }); this.zeige?.(); this.app?.unruhe(400); }
  leer(an) { if (!an) return; if (this.uhr_) { this.uhr_ = false; Ton.riegel(); } else if (this.x > BW.start) this.zurueck(); else { this.rollt = this.uhr_ = true; this.t_ = 0; Ton.riegel(); } this.app.unruhe(); }
  tasten = { KeyL: () => this.leer(true) };
  tipp() { return this.uhr_ ? 'Stoppe, sobald die Vorderachse über der roten Marke ist. Die Leertaste geht am schnellsten.' : this.t_ ? 'Trage die Zeit ein und wiederhole die Messung.' : 'Die Uhr startet, wenn du den Wagen loslässt.'; }
  blick() { if (this.sicht) return { mitte: this.welt(BW.start + .036 + this.ziel / 100 - BW.lang / 2, .05, 0), w: this.t.ort.g, a: 0, b: .5, breite: .75, hoch: .4, von: .5, bis: 1.4 }; return { mitte: this.welt(0, .08, 0), w: this.t.ort.g, a: .6, b: .3, breite: 1.95, hoch: .7, von: .9, bis: 2.8 }; }
  kurve(g, b, h) { const q = !!this.quadrat, P = this.passend().map(([t, s]) => [q ? t * t : t, s]), X = max(q ? 9 : 4, ...P.map(p => p[0])) * 1.1, m = steigung(P); diagramm(g, b, h, { x: [0, X, q ? 't² in s²' : 't in s'], y: [0, 220, 's in cm'], rand: [38, 18, 12, 26] }, [...q && this.gerade && P.length > 1 ? [{ farbe: '#7fd0ff', linie: true, punkte: m * X > 220 ? [[0, 0], [220 / m, 220]] : [[0, 0], [X, m * X]] }] : [], { farbe: '#ffd35a', punkte: P }]); }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = z => { const G = new THREE.Group(); z.add(G); return G; }; T.dreh = leer(g); T.dreh.position.set(BW.lang / 2, 0, 0); T.bahn = leer(T.dreh); T.bahn.position.x = -BW.lang; W.gruppe(s => { for (const i of reihe(2)) { s.ort(.55 + i * 1.1, 0, 0); weissbahn(s, 1.098); } s.ort(0, 0, 0); bild(s, 'laufband200', 2, .026, 1 + BW.start + .036, .0125, .017, -PI / 2); }, 0, 0, 0, T.bahn);
    T.klotz = reihe(5).map(i => W.gruppe(s => s.kasten('leiste', .06, BW.klotz - .0006, .12, 0, BW.klotz / 2, 0), -BW.lang / 2 + .03, i * BW.klotz, 0)); T.marke = W.gruppe(s => s.kasten('markenrot', .003, .03, .012, 0, .026, .04).kasten('markenrot', .003, .002, .07, 0, .0135, 0), 0, 0, 0, T.bahn); T.wagen = leer(T.bahn); W.gruppe(s => silberwagen(s, false), 0, .012, 0, T.wagen); T.rad = [-.036, .036].flatMap(x => seiten.map(v => W.gruppe(silberrad, x, .012 + SW.rad, v * .0245, T.wagen))); T.last = reihe(2).map(i => W.gruppe(klotz400, 0, .012 + SW.deck + i * .0119, 0, T.wagen));
    T.puffer = W.gruppe(s => s.kasten('pufferblau', .03, .04, .06, BW.lang - .016, .032, 0), 0, 0, 0, T.bahn); this.ziehgriff(T.marke, [.05, .06, .1], [0, .025, .03], () => 'rote Marke verschieben', { wenn: () => !this.rollt, entlang: [1, 0, 0], beginn: () => this.ziel, zieh: (d, a) => { const v = klemm(Math.round((a + d * 100) / 25) * 25, 25, 200); if (v !== this.ziel) { this.ziel = v; this.zurueck(); Ton.riegel(); } } }); this.griff(T.wagen, [.14, .08, .09], [0, .04, 0], () => this.uhr_ ? 'Uhr stoppen' : this.x > BW.start ? 'Zurück zum Start' : 'Wagen loslassen', () => this.leer(true)); this.zeige();
  }
  zeige() { const T = this.T; if (!T?.wagen) return; T.dreh.rotation.z = -neigung(this.n); T.klotz.forEach((n, i) => { n.visible = i < this.n; }); T.marke.position.x = BW.start + .036 + this.ziel / 100; T.wagen.position.x = this.x; for (const r of T.rad) r.rotation.z = -this.x / SW.rad; T.last.forEach((n, i) => { n.visible = i < this.last; }); }
  aktualisiere(dt) {
    if (this.uhr_) this.t_ += dt; if (this.rollt) { const a = beschleunigung(this.n, this.last * .4), v = this.v + a * dt; this.x += (this.v + v) / 2 * dt; this.v = v; if (this.x > BW.lang - .09) { this.x = BW.lang - .09; this.v = 0; this.rollt = false; Ton.plopp(.5); } this.zeige(); } return this.rollt || this.uhr_;
  }
}
