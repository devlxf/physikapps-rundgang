// Zahnradsirene aus A316: Vier Zahnräder mit 40, 50, 60 und 80 Zähnen drehen sich auf der Achse eines Motors. Hält man
// ein Stück Karton an ein Rad, schlägt jeder Zahn einmal an. Aus Zähnezahl und Drehzahl folgt die Frequenz des Tons.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, seiten, quer, tief } from './nachbau.js';
import { Messplatz, knopf, tasten, display } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm, leitung, leiste, netzstecker, leuchten } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, dauerton, summen } from './ton.js';
import { ZS, sirene } from './schrankwellen.js';
import { stativ, tonhandy } from './tongeraete.js';

const { PI, abs, min, exp } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const zahnton = (z, n) => z * n / 60;                           // Zähnezahl, Drehzahl in 1/min → Frequenz in Hz
export const nMax = 1000;
// ---------------------------------------------------------------- Aufbau
const SX = -.08, HY = .19, SZ = -.02, MX = -.24, RX = .27, RZ = .05, VX = .06, VZ = -.12, NX = -.42, NZ = -.24, HX = -.42, HZ = .2, OBER = [1, .75, .55, .42, .3, .22, .16, .1]; // Räder, Achshöhe, Motor, Regler, Stativ, Leiste, Handy; Obertöne des Kartons
neueMaterialien({ zrkarton: { color: '#b9935f', roughness: .9 }, zrblau: { color: '#2d4f86', roughness: .45 }, zrplatte: { color: '#4a4f55', roughness: .6 }, zrgeraet: { color: '#c9ccce', roughness: .5 } });
const gestell = s => {
  s.kasten('zrplatte', .2, .012, .15, MX, .006, SZ).kasten('zrplatte', .1, HY - .05, .05, MX, (HY - .05) / 2 + .01, SZ).zyl('zrblau', .046, .13, MX, HY, SZ, { ...quer, n: 48 }); for (const v of seiten) s.zyl('schwarz', .047, .01, MX + v * .066, HY, SZ, { ...quer, n: 48 }); for (const i of reihe(12)) lage(s, [MX, HY, SZ], [i * PI / 6, 0, 0], s => s.kasten('zrblau', .1, .004, .003, 0, .047, 0)); s.kasten('zrblau', .05, .028, .05, MX, HY + .055, SZ);
  stelle(s, RX, RZ, -.12, s => { s.dazu('zrgeraet', rundkasten(.17, .09, .11, .005), 0, .05, 0).kasten('schwarz', .064, .024, .002, -.03, .066, .0555).zyl('schwarz', .0015, .001, .05, .072, .056, { ...tief, n: 10 }); for (const u of seiten) for (const v of seiten) s.zyl('schwarz', .006, .007, u * .065, .0035, v * .04, { n: 14 }); });
  stelle(s, VX, VZ, PI, s => stativ(s, .3, .006)); stelle(s, VX, VZ, 0, s => doppelmuffe(s, 0, HY + .05, 0)); s.zyl('edelstahl', .005, .26, VX - .1, HY + .05, VZ + .022, { ...quer, n: 20 });
  s.dazu('zrgeraet', rundkasten(.03, .05, .03, .003), SX + .075, .03, SZ + .012).zyl('zrplatte', .003, HY - .07, SX + .075, .05 + (HY - .07) / 2, SZ + .012, { n: 10 }).kasten('schwarz', .012, .024, .03, SX + .075, HY - .008, SZ + .012).zyl('ledrot', .003, .001, SX + .0686, HY - .004, SZ + .012, { ...quer, n: 12 }); // Lichtschranke für die Drehzahl
  leitung(s, 'schwarz', [[SX + .08, .03, SZ - .004], [SX + .085, .012, SZ - .02]], [[.08, .004, .02], [.16, .004, -.02]], [[RX - .03, .03, RZ - .06], [RX - .02, .03, RZ - .05]]); leitung(s, 'schwarz', [[MX - .01, .03, SZ - .03], [MX - .01, .012, SZ - .06]], [[-.1, .004, -.17], [.14, .004, -.16], [RX + .02, .004, RZ - .11]], [[RX + .03, .03, RZ - .07], [RX + .03, .03, RZ - .05]]);
  leiste(s, NX, NZ, .26); leitung(s, 'schwarz', [[RX + .05, .03, RZ - .06], [RX + .055, .012, RZ - .08]], [[RX + .06, .004, -.18], [.1, .004, -.29], [-.2, .004, -.3]], netzstecker(s, NX + .07, NZ)); s.kasten('dunkelholz', .1, .028, .012, HX, .014, HZ - .02);
};
MODELLE.sirenenplatz = { baue: gestell, schatten: [.4, .4] };

export class Zahnradsirene extends Messplatz {
  titel = 'Zahnradsirene';
  wissen = '<li><b>So entsteht der Ton</b> · Jeder Zahn stößt den Karton einmal an. Bei 40 Zähnen und 11 Umdrehungen in der Sekunde sind das 440 Stöße in der Sekunde.</li><li><b>Frequenz</b> · <i>f</i> = <i>z</i> · <i>n</i>. Achtung: Die Anzeige gibt die Drehzahl je Minute an, teile also durch 60.</li><li><b>Dur-Dreiklang</b> · Die Zähnezahlen verhalten sich wie 4 : 5 : 6 : 8. Das klingt wie Grundton, große Terz, Quinte und Oktave, und zwar bei jeder Drehzahl.</li><li><b>Klang</b> · Die harten Stöße enthalten viele Obertöne, deshalb schnarrt der Ton.</li><li><b>Sicherheit</b> · Lange Haare, Schals und Bänder gehören nicht in die Nähe der drehenden Achse. Der Karton steckt hier in einer Klammer, damit niemand mit den Fingern an die Räder kommt.</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'zahnradsirene'; this.richteEin(app, { name: 'Zahnradsirene am Motor', kurz: 'Zahnradsirene', modell: 'sirenenplatz', mass: [1, .32, .56], stamm: ['A316', 6.56, 21.35], teile: mein, einzeln: mein, leiste: [NX - .05, .018, NZ] }); this.t.u = ['zahnradsirene']; this.beginne();
    this.felder = [
      tasten(this.schalter), this.regler('Drehzahlregler', 'soll', 0, 100, 1, '%'), this.wahl('Karton am Rad mit', 'rad', ['weggeklappt', ...ZS.zaehne.map(z => z + ' Zähnen')], i => { this.rad = i; this.folge = null; }), tasten(knopf('Alle vier Räder nacheinander', () => { this.folge = 0; }, false, () => !this.dreht)),
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Zahnräder', 'Drehzahlanzeige', 'Handy'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Messung eintragen', () => { this.liste.push({ z: ZS.zaehne[this.rad - 1], n: Math.round(this.n), f: this.f }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, true, () => !this.klingt || this.folge !== null), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 210, zeichne: (g, b, h) => tabelle(g, b, h, [['Zähne', 60], ['n in 1/min', 172], ['f / Hz', 284]], this.liste.map(q => [q.z, zahl(q.n), zahl(q.f)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Frequenz über der Drehzahl', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 1000, 'n in 1/min'], y: [0, 1400, 'f in Hz'], rand: [44, 14, 14, 30] }, ZS.zaehne.map((z, i) => ({ farbe: ['#ffd05a', '#ff8d95', '#7fd3a0', '#7fc4ff'][i], punkte: this.liste.filter(q => q.z === z).map(q => [q.n, q.f]) }))), wenn: () => this.liste.length > 1 },
    ];
  }
  beginne() { Object.assign(this, { an: false, soll: 50, n: 0, w: 0, rad: 0, folge: null, nah: 0, liste: [], kx: 0, kw: 1 }); }
  leer(an) { if (an) this.an = !this.an; }
  still() { dauerton(0, 0, 'sirene'); summen(0, 0, 'sirene'); }
  geschlossen() { super.geschlossen(); this.an = false; this.folge = null; this.still(); }
  raeumeEin() { this.still(); super.raeumeEin(); }
  get dreht() { return this.n > 60; }
  get f() { return this.rad ? zahnton(ZS.zaehne[this.rad - 1], this.n) : 0; }
  get klingt() { return this.rad > 0 && this.kw < .1 && this.dreht && abs(this.kx - ZS.x(this.rad - 1)) < .003; }
  tipp() { return !this.an ? 'Schalte den Motor ein.' : !this.strom ? 'Am Deckenterminal fehlt noch der Strom.' : !this.rad ? 'Klappe den Karton an eines der Räder.' : this.liste.length > 3 ? 'Teile die Frequenz durch die Zähnezahl. Was kommt heraus?' : 'Lies Drehzahl und Frequenz ab und trage sie ein. Wechsle dann das Rad.'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(SX, HY + .01, SZ), w, a: .5, b: .25, breite: .17, hoch: .14, von: .2, bis: 1 } : this.nah === 2 ? { mitte: this.welt(RX, .06, RZ + .05), w, a: -.12, b: .2, breite: .22, hoch: .12, von: .25, bis: 1 } : this.nah === 3 ? { mitte: this.welt(HX, .03, HZ + .05), w, a: 0, b: .7, breite: .16, hoch: .2, von: .25, bis: 1 } : { mitte: this.welt(-.06, .13, 0), w, a: .08, b: .3, breite: .98, hoch: .4, von: .5, bis: 1.9 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.welle = W.gruppe(s => { sirene(s); s.zyl('chrom', .015, .034, -.062, 0, 0, { ...quer, n: 30 }); for (const i of reihe(3)) lage(s, [-.062, 0, 0], [i * 2.094, 0, 0], s => s.zyl('schwarz', .003, .006, 0, .016, 0, { n: 10 })); s.zyl('metall', .008, .02, -.088, 0, 0, { ...quer, n: 24 }).kasten('weiss', .0006, .008, .008, .0543, .0, .0).zyl('schwarz', .02, .0016, .0532, 0, 0, { ...quer, n: 34 }).kasten('weiss', .0004, .012, .006, .0543, .012, 0); }, SX, HY, SZ);
    T.unscharf = ZS.zaehne.map((z, i) => { const m = W.eben(new THREE.TorusGeometry(ZS.r - .0008, .0014, 8, 60).rotateY(PI / 2), leuchten({ color: '#9aa3aa', opacity: .3, toneMapped: true }), SX + ZS.x(i), HY, SZ); return m; });
    T.karton = new THREE.Group(); T.karton.position.set(SX, HY + .05, VZ + .022); g.add(T.karton); W.gruppe(s => { s.kasten('schwarz', .014, .016, .018, 0, 0, 0).zyl('metall', .003, .012, 0, .012, 0, { n: 12 }); s.kasten('zrkarton', .013, .0009, .094, 0, -.0085, .05); }, 0, 0, 0, T.karton);
    T.knopf = W.gruppe(s => s.zyl('schwarz', .017, .016, 0, 0, .008, { ...tief, n: 34 }).kasten('weiss', .002, .013, .001, 0, .009, .0165), 0, 0, 0); const R = new THREE.Group(); R.position.set(RX, 0, RZ); R.rotation.y = -.12; g.add(R); R.add(T.knopf); T.knopf.position.set(.04, .05, .055); T.anzeige = display({ ...W, eben: (geo, m, x, y, z) => W.eben(geo, m, x, y, z, R) }, -.03, .066, .0568, .058, .019, true); W.gruppe(s => s.kasten('weiss', .05, .008, .0006, -.03, .047, .0556), 0, 0, 0, R);
    T.handy = tonhandy(W, HX, .004, HZ + .1, -1.32); this.griff(g, [.17, .09, .12], [RX, .05, RZ], () => this.an ? 'Motor ausschalten' : 'Motor einschalten', () => { this.an = !this.an; Ton.riegel(); }); this.griff(g, [.09, .08, .08], [SX, HY, SZ], 'Karton an das nächste Rad', () => { this.folge = null; this.rad = this.rad % 4 + 1; }); this.zeige();
  }
  zeige() { const T = this.T; if (!T?.handy) return; T.welle.rotation.x = this.w; const v = min(1, this.n / 240); T.unscharf.forEach(m => { m.visible = v > .1; m.material.opacity = .45 * v; }); T.karton.position.x = SX + this.kx; T.karton.rotation.x = .145 - .75 * this.kw; T.knopf.rotation.z = 2.3 - this.soll * .046; T.anzeige(this.an && this.strom ? String(Math.round(this.n)) : ''); T.handy(this.klingt ? this.f : null, this.klingt ? 58 + this.n / 60 : this.dreht ? 44 : 38); }
  aktualisiere(dt) {
    const laeuft = this.an && this.strom, ziel = laeuft ? this.soll / 100 * nMax * (1 - .015 * (this.klingt ? 1 : 0)) : 0; this.n += (ziel - this.n) * (1 - exp(-dt * (laeuft ? 2.4 : .9))); if (this.n < 1 && !laeuft) this.n = 0; this.w = (this.w + this.n / 60 * 2 * PI * dt) % (2 * PI);
    if (this.folge !== null) { this.folge += dt; const i = Math.floor(this.folge / .8); if (i > 4 || !this.dreht) this.folge = null; else this.rad = min(4, i + 1); } const zx = this.rad ? ZS.x(this.rad - 1) : this.kx, weit = abs(zx - this.kx) > .002, zw = this.rad && !weit ? 0 : 1; if (weit && this.kw > .3) this.kx += klemm(zx - this.kx, -dt * .16, dt * .16); this.kw += klemm(zw - this.kw, -dt * 6, dt * 6);
    const hier = this.app.steuerung.raum === this.raum; dauerton(hier && this.klingt ? .012 + .03 * this.n / nMax : 0, this.f, 'sirene', OBER); summen(hier && this.n > 20 ? .012 : 0, 30 + this.n / 12, 'sirene'); const neu = this.n > 0 || laeuft || abs(zw - this.kw) > .01 || weit; if (neu || this.sollalt !== this.soll) { this.sollalt = this.soll; this.zeige(); } return neu;
  }
}
