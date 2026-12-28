// Springfrösche aus der Holzkiste in Schrank A314-1: Unten sitzt ein Saugnapf, darüber eine Feder. Heruntergedrückt klebt
// der Frosch kurz fest, dann springt er senkrecht hoch. Sprunghöhe am Maßstab, Flugzeit aus der Tonaufnahme.
// Bauform (Saugnapf und Feder) und Sprunghöhen sind angenommen.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { kugel, bild, schrift, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl } from './versuchsaufbau.js';
import { tonspur } from './kugelwurf.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, sqrt, max, min, abs, random } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallwurf.mjs benutzt)
export const FROESCHE = [['gelb', 3.1], ['grün', 3.75], ['rot', 4.3]];                 // Absprungtempo in m/s bei voll gedrückter Feder
export const sprung = v => ({ h: v * v / 2 / g0, T: 2 * v / g0 });

// ---------------------------------------------------------------- Teile
neueMaterialien({ froschgelb: { color: '#f2c61d', roughness: .4 }, froschgruen: { color: '#3fae46', roughness: .4 }, froschrot: { color: '#d8372b', roughness: .4 }, froschauge: { color: '#fbfbf6', roughness: .3 }, saugnapf: { color: '#dfe9ea', roughness: .15, transparent: true, opacity: .55 } });
const FARBE = ['froschgelb', 'froschgruen', 'froschrot'], RUHE = .026, DRUCK = .007;   // Länge der Feder, entspannt und gedrückt
export function froschkoerper(s, m) { // Nullpunkt: Unterseite des Bauchs
  s.dazu(m, new THREE.SphereGeometry(.0175, 32, 20).scale(1, .72, 1.12), 0, .0125, 0).dazu(m, new THREE.SphereGeometry(.0125, 28, 18).scale(1.12, .72, .95), 0, .0195, .0125); for (const v of seiten) { kugel(s, m, .0052, v * .0085, .0285, .0125, 20); kugel(s, 'froschauge', .0038, v * .0088, .0302, .0148, 16); kugel(s, 'schwarz', .0019, v * .009, .0308, .0178, 12);
    s.dazu(m, new THREE.SphereGeometry(.0078, 20, 14).scale(.75, .7, 1.5), v * .0175, .0075, -.007, .25, v * .35, 0).dazu(m, new THREE.SphereGeometry(.0052, 18, 12).scale(1.2, .4, 1.6), v * .0205, .003, .006, 0, v * .5, 0).dazu(m, new THREE.SphereGeometry(.0044, 18, 12).scale(1, .45, 1.6), v * .0115, .0045, .0205, .2, v * .4, 0); } s.rohr('schwarz', [[-.0085, .0165, .0235], [-.0045, .0145, .0252], [0, .014, .0257], [.0045, .0145, .0252], [.0085, .0165, .0235]], .0005, 5);
}
const napf = s => s.zyl('saugnapf', .0155, .0055, 0, .00275, 0, { r2: .006, n: 30 }).zyl('saugnapf', .005, .004, 0, .007, 0, { n: 18 });
const feder = s => s.rohr('chrom', reihe(97).map(i => { const a = i / 96 * 6 * 2 * PI; return [.0052 * cos(a), i / 96, .0052 * sin(a)]; }), .0006, 5, 1);  // Höhe 1, wird gestaucht
export function frosch(s, i, x = 0, z = 0, w = 0) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, 0, z)); napf(s); s.rohr('chrom', reihe(97).map(k => { const a = k / 96 * 12 * PI; return [.0052 * cos(a), .008 + k / 96 * RUHE, .0052 * sin(a)]; }), .0006, 5, 1); const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(0, .008 + RUHE, 0)); froschkoerper(s, FARBE[i]); s.basis = A; }
MODELLE.springfroesche = { baue: s => { frosch(s, 1, -.032, .008, .3); frosch(s, 0, .028, .016, -.35); frosch(s, 2, 0, -.034, .1); }, blick: 1.2, schatten: [.4] };
const FX = .04, FZ = .03, LX = -.12;                                 // Absprungstelle, Maßstab
MODELLE.froschplatz = { baue: s => { s.kasten('hpl', .3, .004, .24, FX, .002, FZ).kasten('kunstschwarz', .12, .02, .1, LX, .01, FZ - .06).kasten('leistenholz', .034, 1.3, .01, LX, .65, FZ - .04); bild(s, 'froschskala', .034, 1.29, LX, .649, FZ - .0345); }, schatten: [.3] };
neueMaterialien({ hpl: { color: '#f3f4f2', roughness: .22 }, froschskala: { map: () => leinwand(102, 3870, (g, b, h) => { g.fillStyle = '#fbf6e2'; g.fillRect(0, 0, b, h); g.fillStyle = '#17191b'; for (let i = 0; i <= 258; i++) { const y = h - i * 15; g.fillRect(0, y - 1.5, i % 20 ? i % 10 ? i % 2 ? 14 : 24 : 36 : 46, 3); if (i && i % 20 === 0) schrift(g, i / 2, 74, y, 32, '#17191b', 700); else if (i % 10 === 0 && i) schrift(g, i / 2, 70, y, 22, '#5a5f64', 600); } }), roughness: .6 } }); // Null in Höhe der Platte

export class Springfrosch extends Messplatz {
  titel = 'Springfrosch: der Wurf nach oben';
  wissen = '<li><b>Ablauf</b> · Drücke den Frosch herunter. Der Saugnapf hält ihn fest, bis Luft hineinkommt. Dann treibt ihn die Feder senkrecht nach oben.</li><li><b>Sprunghöhe</b> · Lies am Maßstab ab, wie hoch die Unterseite des Froschs kommt. Die Zeitlupe und das Serienbild helfen dabei.</li><li><b>Flugzeit</b> · In der Tonaufnahme siehst du Absprung und Landung. Steigen und Fallen dauern gleich lang.</li><li><b>Zwei Wege zum Absprungtempo</b> · Aus der Höhe und aus der halben Flugzeit muss dasselbe herauskommen.</li><li><b>Oben</b> · Im höchsten Punkt steht der Frosch einen Moment still. Seine Beschleunigung ist dort aber nicht null.</li><li>Die Luftreibung ist hier vernachlässigt.</li>';
  constructor(app) {
    super(); const mein = t => /^Springfrösche/.test(t.n); this.richteEin(app, { name: 'Springfrosch am Maßstab', kurz: 'Froschversuch', modell: 'froschplatz', mass: [.42, 1.32, .3], stamm: ['A314', 6.56, 5.55], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['springfrosch']; this.beginne(); const los = () => this.lage === 'klebt' || this.lage === 'fliegt';
    this.felder = [
      { ...this.wahl('Frosch', 'art_', FROESCHE.map(f => f[0]), i => { this.art_ = i; this.setze(); }), fest: los }, tasten(knopf('Herunterdrücken', () => this.druecke(), true, los)),
      { art: 'bild', name: 'Tonaufnahme, Zeit in Sekunden', b: 340, h: 92, zeichne: (g, b, h) => tonspur(g, b, h, this.ton, 1, this.ton.length ? this.t_ : 0) }, this.wahl('Zeit', 'lupe', ['normal', '10-mal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,05 s']), this.wahl('Blick', 'nah', ['ganzer Sprung', 'oberer Umkehrpunkt'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art_: 1, lupe: 0, serie: 0, nah: 0 }); this.setze(); }
  setze() { Object.assign(this, { lage: 'sitzt', f: RUHE, y: 0, v: 0, dx: 0, warten: 0, t_: 0, ton: [], bilder: [], dreh: 0, oben: 0 }); }
  leer(an) { if (an && this.lage !== 'fliegt' && this.lage !== 'klebt') this.druecke(); }
  druecke() { this.setze(); this.lage = 'klebt'; this.f = DRUCK; this.warten = 1 + 1.6 * random(); Ton.plopp(.3); this.app.unruhe(5000); }
  tipp() { return this.lage === 'klebt' ? 'Der Saugnapf hält noch. Gleich springt er!' : this.lage === 'fliegt' ? 'Er steigt immer langsamer, kehrt um und wird wieder schneller.' : !this.ton.length ? 'Drücke den Frosch auf die Platte und warte.' : !this.lupe ? 'Schalte die Zeitlupe ein. Wie hoch kommt die Unterseite?' : 'Berechne das Absprungtempo einmal aus der Höhe und einmal aus der Flugzeit.'; }
  blick() { const h = sprung(FROESCHE[this.art_][1]).h; return this.nah ? { mitte: this.welt(-.02, h + .04, FZ), w: this.t.ort.g, a: 0, b: 0, breite: .34, hoch: .3, von: .3, bis: 1.4 } : { mitte: this.welt(0, .58, 0), w: this.t.ort.g, a: .06, b: .06, breite: .7, hoch: 1.3, von: .5, bis: 2.4 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.f = FARBE.map(m => { const G = new THREE.Group(); g.add(G); G.position.set(FX, .004, FZ); const q = { G }; q.napf = W.gruppe(napf, 0, 0, 0, G); q.feder = W.gruppe(feder, 0, .008, 0, G); q.koerper = W.gruppe(s => froschkoerper(s, m), 0, 0, 0, G); return q; });
    T.bilder = reihe(20).map(() => { const n = W.gruppe(s => s.kasten('orange', .02, .0012, .002, 0, 0, .012)); n.visible = false; return n; }); this.griff(g, [.08, .09, .08], [FX, .045, FZ], () => 'Frosch herunterdrücken', () => { if (this.lage === 'sitzt') this.druecke(); }); this.zeige();
  }
  zeige() { const T = this.T; if (!T) return; T.f.forEach((q, i) => { q.G.visible = i === this.art_; q.G.position.set(FX + this.dx, .004 + this.y, FZ); q.G.rotation.z = this.dreh; q.feder.scale.y = this.f; q.koerper.position.y = .008 + this.f; }); T.bilder.forEach((n, i) => { const p = this.bilder[i]; n.visible = p !== undefined; if (n.visible) n.position.set(FX, .004 + p, FZ); }); }
  aktualisiere(dt) {
    let rest = dt / (this.lupe && this.lage === 'fliegt' ? 10 : 1);
    if (this.lage === 'klebt') { this.warten -= dt; if (this.warten <= 0) { this.lage = 'fliegt'; this.v = FROESCHE[this.art_][1] * (1 + .012 * (random() - .5)); this.start = .1; this.t_ = .1; this.t0 = 0; this.ton = [{ t: .1, a: .8, text: 'Absprung' }]; this.f = RUHE; this.wx = (random() - .5) * .02; Ton.plopp(.9); } }
    else if (this.lage === 'fliegt') while (rest > 0 && this.lage === 'fliegt') {
      const h = min(rest, .001); rest -= h; this.t_ += h; this.t0 += h; if (!this.gelandet) { if (this.serie && this.t0 >= this.bilder.length * .05 && this.bilder.length < 20) this.bilder.push(this.y); this.y += this.v * h - g0 / 2 * h * h; this.v -= g0 * h; this.dx += this.wx * h; this.oben = max(this.oben, this.y); this.f = RUHE + .003 * sin(this.t0 * 90) * Math.exp(-this.t0 * 9); }
      if (!this.gelandet && this.y <= 0 && this.v < 0) { const t = this.t_ - this.y / this.v; this.y = 0; this.gelandet = true; this.ton.push({ t, a: .7, text: 'Landung' }); this.lande = this.t0; Ton.plopp(.5); Ton.riegel(); }
      if (this.gelandet) { const u = this.t0 - this.lande; this.f = RUHE - .008 * Math.exp(-u * 12) * abs(cos(u * 40)); this.dreh = .06 * Math.exp(-u * 8) * sin(u * 30); if (u > .45) { this.gelandet = false; this.lage = 'sitzt'; this.dreh = 0; this.f = RUHE; } }
    } this.zeige(); return this.lage !== 'sitzt';
  }
}
