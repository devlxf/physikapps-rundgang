// Interferenzrohr nach Quincke aus A316: Der Schall teilt sich auf zwei Wege. Ein Weg lässt sich ausziehen; je Zentimeter
// Auszug wird er zwei Zentimeter länger. Treffen Berg und Tal zusammen, wird es am Ausgang fast still.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, leitung, leiste, netzstecker } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, dauerton } from './ton.js';
import { QU, quinckefest, quinckeauszug, trichter } from './schrankwellen.js';
import { TG, teile as skala, tongenerator, drehzeiger, kopfaufklotz, stativ, zuleitung, ausA315, koepfe, tonhandy } from './tongeraete.js';

const { PI, cos, sqrt, log10, max, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const QK = { c: 343.4, verlust: .93, weg: .3 };                // Schallgeschwindigkeit in m/s; was der längere Weg übrig lässt; größter Auszug in m
export const lautheit = (f, s) => { const b = QK.verlust ** (1 + s), d = 4 * PI * f * s / QK.c; return sqrt(1 + b * b + 2 * b * cos(d)) / (1 + b); }; // Schalldruck am Ausgang, 1 = beide Wege gleich lang
export const pegel = (a, laut) => 10 * log10(10 ** 3.8 + (laut ? 10 ** ((56 + 2.4 * laut) / 10) * a * a : 0)); // dB am Handy; 38 dB hat der Raum
// ---------------------------------------------------------------- Aufbau
const X0 = -.2, Z0 = -.035, H = .165, KX = X0 + .018, GX = .44, GZ = -.215, NX = -.42, NZ = -.26; // Stutzen, Rohrebene, Höhe; Nullpunkt der Skala, Generator, Leiste
neueMaterialien({ qkmarke: { color: '#d8232f', roughness: .5 } });
const gedreht = (s, x, fn) => lage(s, [x, H, Z0], [0, PI, 0], fn), gabel = (s, x) => stelle(s, x, Z0, 0, s => { stativ(s, .1, .005); s.zyl('edelstahl', .004, H - .11, 0, .075 + (H - .075) / 2 - .018, 0, { n: 16 }).kasten('muffengrau', .016, .006, .125, 0, H - .0165, 0); for (const v of [-1, 1]) s.kasten('muffengrau', .016, .016, .004, 0, H - .009, v * .0615); });
const gestell = s => {
  gedreht(s, X0, quinckefest); gabel(s, X0 - .21); gabel(s, X0 + .345); lage(s, [X0, H, Z0 - QU.halb - .053], [-PI / 2, 0, 0], s => trichter(s, 'messing')); stelle(s, X0, Z0 - QU.halb - .148, -PI / 2, s => kopfaufklotz(s, H));
  bild(s, 'wlquinckeskala', .41, .012, KX + .205, H - .028, Z0 + QU.halb + .024); s.kasten('metall', .42, .014, .0016, KX + .205, H - .028, Z0 + QU.halb + .0225); for (const x of [KX + .02, KX + .38]) s.kasten('metall', .006, H - .03, .004, x, (H - .03) / 2, Z0 + QU.halb + .02).kasten('schwarz', .03, .006, .04, x, .003, Z0 + QU.halb + .02);
  stelle(s, GX, GZ, 0, tongenerator); s.kasten('dunkelholz', .1, H - .031, .05, X0, (H - .031) / 2, Z0 + QU.halb + .115); s.kasten('dunkelholz', .1, H - .05, .03, X0, (H - .05) / 2, Z0 + QU.halb + .19);
  leiste(s, NX, NZ, .26); leitung(s, 'schwarz', [[GX - .06, .05, GZ - TG.t / 2], [GX - .07, .03, GZ - TG.t / 2 - .015]], [[GX - .3, .004, -.29], [-.2, .004, -.3]], netzstecker(s, NX + .07, NZ));
  const hx = X0 + .012, hz = Z0 - QU.halb - .148; zuleitung(s, GX, GZ, [[GX + .1, .03, GZ + .2], [GX - .2, .01, GZ + .11], [X0 + .12, .012, hz + .03]], [[0], [1]].map(([i]) => [[hx + .028 + i * .012, H - .012, hz - .036], [hx + .034 + i * .012, H - .03, hz - .05]]));
};
MODELLE.quinckeplatz = { baue: gestell, schatten: [.4, .4] };

export class Quincke extends Messplatz {
  titel = 'Interferenzrohr nach Quincke';
  wissen = '<li><b>Zwei Wege</b> · Der Schall läuft vom Trichter links und rechts herum zum Ausgang. Ziehst du das Rohr um 1 cm aus, wird der eine Weg um 2 cm länger, denn der Schall läuft hin und zurück.</li><li><b>Laut</b> · Der Unterschied der Wege ist 0, λ, 2λ … Dann treffen Berge auf Berge.</li><li><b>Leise</b> · Der Unterschied ist ½ λ, 3/2 λ … Dann trifft ein Berg auf ein Tal.</li><li><b>Messen</b> · Die leisen Stellen lassen sich genauer finden als die lauten. Von einer leisen Stelle zur nächsten ist es ein Auszug von ½ λ.</li><li><b>Ganz still wird es nie</b> · Auf dem längeren Weg geht etwas mehr Schall verloren, deshalb heben sich die Wellen nicht völlig auf.</li>';
  constructor(app) {
    super(); const mein = t => ['quincke', 'schalltrichter'].includes(t.modell); this.richteEin(app, { name: 'Interferenzrohr nach Quincke mit Tongenerator', kurz: 'Quincke-Rohr', modell: 'quinckeplatz', mass: [1.2, .3, .6], stamm: ['A316', 5.25, 21.35], teile: mein, einzeln: t => mein(t) || ausA315(t) || koepfe(t), leiste: [NX - .05, .018, NZ] }); this.t.u = ['quincke', 'tonfrequenz']; this.beginne();
    this.felder = [
      this.regler('Auszug', 's', 0, 30, .1, 'cm', 1), this.regler('Frequenz am Generator', 'f', 600, 3000, 10, 'Hz', 0, v => { this.f = v; this.spur = []; }), this.regler('Lautstärke', 'laut', 0, 10, 1, '', 0, v => { this.laut = v; this.spur = []; }), tasten(this.schalter),
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Skala', 'Handy am Ausgang', 'Generator'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'bild', name: 'Schallpegel über dem Auszug', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 30, 'Auszug in cm'], y: [30, 90, 'Pegel in dB'], rand: [36, 14, 14, 30] }, [{ farbe: '#7fc4ff', punkte: this.spur.map((q, i) => q === undefined ? null : [i / 5, q]).filter(Boolean), r: 2 }, { farbe: '#ff8d95', punkte: [[this.s, this.dB]] }]), wenn: () => this.wirkt || this.spur.length > 0 },
      tasten(knopf('Hier ist es leise', () => this.merke(false), true), knopf('Hier ist es laut', () => this.merke(true))), tasten(knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 210, zeichne: (g, b, h) => tabelle(g, b, h, [['f / Hz', 60], ['Auszug / cm', 172], ['', 274]], this.liste.map(q => [zahl(q.f), zahl(q.s, 1), q.laut ? 'laut' : 'leise'])), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { f: 1200, laut: 6, an: false, s: 0, nah: 0, liste: [], spur: [] }); }
  merke(laut) { this.liste.push({ f: this.f, s: this.s, laut }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }
  leer(an) { if (an) this.an = !this.an; }
  still() { dauerton(0, 0, 'quincke'); }
  geschlossen() { super.geschlossen(); this.an = false; this.still(); }
  raeumeEin() { this.still(); super.raeumeEin(); }
  get wirkt() { return this.an && this.laut > 0 && this.strom; }
  get a() { return lautheit(this.f, this.s / 100); }
  get dB() { return pegel(this.a, this.wirkt ? this.laut : 0); }
  tipp() { return !this.an ? 'Schalte den Tongenerator ein.' : !this.strom ? 'Am Deckenterminal fehlt noch der Strom.' : this.liste.filter(q => !q.laut).length > 1 ? 'Berechne aus dem Abstand der leisen Stellen die Wellenlänge und dann c = f · λ.' : this.a < .15 ? 'Fast still! Drücke „Hier ist es leise“ und ziehe weiter aus.' : 'Ziehe das Rohr langsam aus und achte auf die Lautstärke.'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(KX + this.s / 100 + .03, H - .01, Z0 + .06), w, a: 0, b: .35, breite: .24, hoch: .12, von: .22, bis: 1.2 } : this.nah === 2 ? { mitte: this.welt(X0, H, Z0 + .13), w, a: 0, b: .75, breite: .2, hoch: .2, von: .25, bis: 1 } : this.nah === 3 ? { mitte: this.welt(GX, .12, GZ + .08), w, a: 0, b: .3, breite: .3, hoch: .24, von: .3, bis: 1.4 } : { mitte: this.welt(0, .12, 0), w, a: 0, b: .42, breite: 1.24, hoch: .42, von: .5, bis: 2 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.zug = W.gruppe(s => { lage(s, [0, 0, 0], [0, PI, 0], quinckeauszug); s.kasten('qkmarke', .0012, .034, .001, .018, -.016, QU.halb + .0262).kasten('qkmarke', .0012, .002, .016, .018, 0, QU.halb + .0185); }, X0, H, Z0);
    const G = new THREE.Group(); G.position.set(GX, 0, GZ); g.add(G); T.zeiger = W.gruppe(drehzeiger, TG.dreh[0], TG.dreh[1], TG.t / 2 + .001, G); T.stufe = W.gruppe(s => s.kasten('rot', .003, .014, .001, 0, .009, 0), -.047, .054, TG.t / 2 + .0195, G); T.regler = W.gruppe(s => s.kasten('rot', .003, .014, .001, 0, .009, 0), .036, .054, TG.t / 2 + .0195, G);
    T.handy = tonhandy(W, X0, H - .046, Z0 + QU.halb + .21, -1.28); this.griff(g, [TG.b, TG.h, TG.t], [GX, .12, GZ], () => this.an ? 'Tongenerator ausschalten' : 'Tongenerator einschalten', () => { this.an = !this.an; }); this.zeige();
  }
  zeige() { const T = this.T; if (!T?.handy) return; T.zug.position.x = X0 + this.s / 100; const [v, i] = skala(this.f); T.zeiger.rotation.z = -TG.w(v); T.stufe.rotation.z = [.75, 0, -.75][i]; T.regler.rotation.z = 2.3 - this.laut * .46; T.handy(this.wirkt && this.dB > 46 ? this.f : null, this.dB); }
  aktualisiere() {
    const an = this.wirkt; dauerton(an && this.app.steuerung.raum === this.raum ? .11 * this.laut / 10 * max(.02, this.a) * (this.app.geraeteplatz.geraet === this ? 1 : .4) : 0, this.f, 'quincke'); if (an) this.spur[round(this.s * 5)] = this.dB; const k = `${this.s}|${this.f}|${this.laut}|${an}`, neu = k !== this.alt; this.alt = k; if (neu) this.zeige(); return neu;
  }
}
