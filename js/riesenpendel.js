// Riesenpendel: eine Kugel aus dem Sichtkasten in Schrank A314-4 oder eine der beiden großen Kugeln
// aus Schrank A315-3 (rot und silbern, gleich groß) am langen Faden, aufgehängt am
// Deckenhaken von A314. Sie schwingt den Mittelgang entlang. Gerechnet wird mit großer Auslenkung,
// Luftwiderstand an Kugel und Faden und Auftrieb: Die schwere Kugel schwingt fast ewig, der
// Tischtennisball kommt nach wenigen Schwüngen zur Ruhe.
import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, ring, kugel, bild, reihe } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle, Handuhr } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { DECKENHAKEN } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, asin, atan2, min, max } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_riesenpendel.mjs benutzt)
export const HAKEN_Y = 3.045, GRENZE = PI / 4, WEIT = 1.8;           // Haken über dem Boden; größte Auslenkung als Winkel und am Boden gemessen
export const KUGELN = [{ n: 'Tischtennis', r: .02, m: .0027, stoff: 'weiss' }, { n: 'Holz', r: .025, m: .046, stoff: 'leiste' }, { n: 'Stahl', r: .025, m: .51, stoff: 'chrom' }, { n: 'Silbern, groß', r: .05, m: 4.1, stoff: 'kugelsilber' }, { n: 'Rot, groß', r: .05, m: .37, stoff: 'kugelrot' }];
export function beschleunigung(w, v, L, { r, m }) { // Winkel, Winkelgeschwindigkeit, Fadenlänge bis zur Kugelmitte
  const luft = 1.2 * 4 / 3 * PI * r ** 3, traege = m + luft / 2, cwA = .47 * PI * r * r + 1.1 * .0005 * L / 4; return (-(m - luft) * 9.81 * sin(w) - .6 * cwA * L * L * abs(v) * v) / (traege * L) - .0012 * v;
}
export function schwinge(z, dt, L, k) { // Heun-Verfahren in kleinen Schritten; z = [Winkel, Winkelgeschwindigkeit]
  const n = Math.ceil(dt / .004), h = dt / n; for (let i = 0; i < n; i++) { const a = beschleunigung(z[0], z[1], L, k), v = z[1] + a * h, b = beschleunigung(z[0] + z[1] * h, v, L, k); z[0] += (z[1] + v) / 2 * h; z[1] += (a + b) / 2 * h; } return z;
}
export const groessterWinkel = L => min(GRENZE, asin(min(1, WEIT / L)));

// ---------------------------------------------------------------- Teile
neueMaterialien({
  kugelsilber: { color: '#b4b8bd', roughness: .34, metalness: .55 }, kugelrot: { color: '#b3202c', roughness: .3 }, schalenrot: { color: '#c4202c', roughness: .5 }, pendelfaden: { color: '#e9e4d2', roughness: .8 },
  bodenband: { map: () => leinwand(3700, 60, (g, b, h) => { g.fillStyle = '#f7dc52'; g.fillRect(0, 0, b, h); g.fillStyle = '#1a1c1e'; for (let i = -180; i <= 180; i++) { const x = 1850 + i * 10; g.fillRect(x - 1, 0, 2, i % 10 ? i % 5 ? 14 : 22 : 60); if (i % 10 === 0 && i) schrift(g, abs(i), x + (i < 0 ? 26 : -26), 40, 28, '#1a1c1e', 700); } }), roughness: .7 },
});
const BAND = .16; // Das Maßband liegt so weit neben der Schwingungsebene. Das Modell wird nach dem Band ausgerichtet, deshalb rückt ort um dieses Stück zur Seite.
MODELLE.riesenpendel = { baue: s => bild(s, 'bodenband', 3.7, .06, 0, .002, BAND, -PI / 2), schatten: [0] };

// rote Lagerschale aus Schrank A315-3, darin die beiden großen Kugeln mit Öse
MODELLE.pendelkugeln = { schatten: [.45], baue: s => {
  const b = .15, t = .23, h = .062, d = .003; s.kasten('schalenrot', b, d, t, 0, d / 2, 0).kasten('schalenrot', b, .075, d, 0, .0375, -t / 2 + d / 2).kasten('schalenrot', b, .034, d, 0, .017, t / 2 - d / 2); for (const v of [-1, 1]) s.kasten('schalenrot', d, h, t, v * (b / 2 - d / 2), h / 2, 0).kasten('schalenrot', .009, d, t, v * (b / 2 + .002), h, 0);
  for (const [m, z, w] of [['kugelsilber', .054, .5], ['kugelrot', -.055, -.7]]) { kugel(s, m, .05, 0, .0535, z, 48); s.zyl('chrom', .006, .004, .05 * sin(w), .0535 + .0495 * cos(w), z, { rz: -w, n: 20 }); ring(s, 'chrom', .006, .0013, .057 * sin(w), .0535 + .057 * cos(w), z, 0, 0, -w); }
} };

export class Riesenpendel extends Bodenplatz {
  titel = 'Riesenpendel';
  wissen = '<li><b>Schwer oder leicht?</b> · Miss mit jeder Kugel die Zeit für fünf volle Schwingungen. Verändere sonst nichts.</li><li><b>Rot oder silbern?</b> · Die beiden großen Kugeln sind gleich groß, aber verschieden schwer. Welche Größe ändert sich, welche nicht?</li><li><b>Länge</b> · Kürze den Faden auf ein Viertel. Wie ändert sich die Schwingungsdauer?</li><li><b>Fallbeschleunigung</b> · Aus Fadenlänge und Schwingungsdauer kannst du g berechnen. Je länger das Pendel, desto genauer wird es. Nimm dafür kleine Auslenkungen.</li><li><b>Mutprobe</b> · Halte die Kugel an deine Nase, lass sie los und bleib stehen. Stoße sie nicht an und beuge dich nicht vor.</li><li>Beobachte, wie schnell die leichten Kugeln langsamer werden. Woran liegt das?</li><li>Gemessen wird die Länge vom Haken bis zur Mitte der Kugel.</li>';
  ort = { raum: 'A314', x: DECKENHAKEN.x + .04 - BAND, z: DECKENHAKEN.z, g: -PI / 2, stellen: reihe(7).map(i => [DECKENHAKEN.x, DECKENHAKEN.z + (i - 3) * .55]), radius: .2, nachbarn: ['kletterseil', 'wurf', 'wasserrakete', 'raketepult', 'seil'], nur: 'Der Haken für das Riesenpendel hängt in A314 unter der Decke. Baue den Versuch dort auf.', voll: 'Das Pendel braucht den ganzen Mittelgang. Räume ihn frei oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => t.n === 'Sichtkasten mit Kugeln' || t.modell === 'pendelkugeln';
    this.richteEin(app, { name: 'Riesenpendel am Deckenhaken', kurz: 'Riesenpendel', modell: 'riesenpendel', mass: [.5, 3, .5], teile: mein, einzeln: () => false, leiste: [0, 0, 0] }); this.t.griffmass = [.4, 1.2, .4]; this.t.u = ['riesenpendel']; this.beginne();
    this.felder = [
      this.wahl('Kugel', 'nr', KUGELN.map(k => k.n), i => { this.nr = i; this.halte(this.soll); }),
      { art: 'regler', name: 'Länge bis zur Kugelmitte', min: 60, max: 285, stufe: 5, lies: () => this.cm, stelle: v => { this.cm = v; this.halte(this.soll); }, text: v => zahl(v) + ' cm' },
      { art: 'regler', name: 'Auslenken bis zur Marke', min: 10, max: 180, stufe: 5, lies: () => this.soll, stelle: v => this.halte(v), text: () => zahl(this.L * sin(this.sollwinkel) * 100) + ' cm' },
      tasten(knopf(() => this.gehalten ? 'Loslassen' : 'Festhalten', () => this.gehalten ? this.lassLos() : this.halte(this.soll), true)),
      tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] },
      this.wahl('Gezählte Schwingungen', 'zahl_', ['1', '3', '5', '10']), this.wahl('Blick', 'nase', ['in den Raum', 'vor deiner Nase'], i => { this.nase = i; if (i) { this.cm = 240; this.halte(170); } this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Messwert eintragen', () => { this.liste.push([KUGELN[this.nr].n, zahl(this.cm), zahl(this.L * sin(this.sollwinkel) * 100), ['1', '3', '5', '10'][this.zahl_], zahl(this.uhr.t, 2)]); if (this.liste.length > 7) this.liste.shift(); this.uhr.t = 0; Ton.riegel(); }, false, () => this.uhr.an || !this.uhr.t), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Kugel', 54], ['Länge / cm', 136], ['Marke / cm', 204], ['Anzahl', 262], ['t / s', 312]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { nr: 3, cm: 270, soll: 120, z: [0, 0], gehalten: true, uhr: new Handuhr(), zahl_: 2, nase: 0, liste: [], start: 0, seite: 1 }); }
  get L() { return this.cm / 100; }
  get sollwinkel() { return min(groessterWinkel(this.L), asin(min(1, this.soll / 100 / this.L))); }
  halte(cm) { this.soll = klemm(cm, 10, 180); this.gehalten = true; this.z[1] = 0; this.seite = 1; this.app.unruhe(600); }
  lassLos() { this.gehalten = false; this.start = this.z[0]; Ton.riegel(); }
  leer(an) { if (an) this.uhr.druecke(); }
  tasten = { KeyL: () => this.gehalten ? this.lassLos() : this.halte(this.soll) };
  tipp() { return this.nase && !this.gehalten ? 'Bleib ganz still stehen. Wie nah kommt die Kugel zurück?' : this.gehalten ? 'Lass los, oder zieh die Kugel mit der Maus zur Seite. Die Leertaste startet und stoppt die Uhr.' : abs(this.z[0]) < .02 && abs(this.z[1]) < .03 ? 'Das Pendel steht fast. Halte die Kugel fest und lenke sie neu aus.' : 'Eine Schwingung zählt erst, wenn die Kugel wieder an derselben Stelle umkehrt.'; }
  geheHin() { this.app.steuerung.setze(DECKENHAKEN.x + .1, DECKENHAKEN.z + 3, 0, .02); this.app.unruhe(1500); }
  punkt(w = this.z[0]) { return V(this.L * sin(w), HAKEN_Y - this.L * cos(w), 0); }
  blick() {
    if (this.nase) { const w = this.gehalten ? this.sollwinkel : abs(this.start), p = this.punkt(w); return { mitte: this.welt(0, 1, 0), auge: this.welt(p.x + KUGELN[this.nr].r + .2, p.y + .035, 0), w: this.t.ort.g, a: PI / 2, b: .02, breite: 1, von: 1, bis: 1 }; }
    return { mitte: this.welt(0, 1.45, 0), w: this.t.ort.g, a: 1.25, b: .08, breite: 3.4, hoch: 4.4, von: 3.8, bis: 4.4 };
  }
  greift(strahl) { const zieh = s => { const p = this.aufEbene(s); if (!p) return; const w = klemm(atan2(p.x, max(.1, HAKEN_Y - p.y)), -groessterWinkel(this.L), groessterWinkel(this.L)); this.z = [w, 0]; this.gehalten = true; this.seite = w < 0 ? -1 : 1; this.soll = klemm(abs(this.L * sin(w)) * 100, 0, 180); this.app.unruhe(); }; zieh(strahl); return { zieh, lass: () => { if (abs(this.z[0]) > .02) this.lassLos(); } }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; W.gruppe(s => s.dazu('chrom', new THREE.TorusGeometry(.0125, .0026, 10, 28), 0, HAKEN_Y - .006, 0, 0, PI / 2, 0));
    T.arm = new THREE.Group(); T.arm.position.y = HAKEN_Y; g.add(T.arm); T.faden = W.gruppe(s => s.zyl('pendelfaden', .0011, 1, 0, -.5, 0, { n: 8 }), 0, 0, 0, T.arm);
    T.kugeln = KUGELN.map(q => W.gruppe(s => { kugel(s, q.stoff, q.r, 0, 0, 0, 40); ring(s, 'chrom', .006, .0013, 0, q.r + .005, 0); }, 0, 0, 0, T.arm)); T.schatten = W.eben(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .22, depthWrite: false }), 0, .003, 0); T.schatten.rotation.x = -PI / 2;
    T.ziel = new THREE.Group(); T.arm.add(T.ziel); this.griff(T.ziel, [.2, .2, .2], [0, 0, 0], () => this.gehalten ? 'Kugel loslassen oder ziehen' : 'Kugel festhalten', () => this.gehalten ? this.lassLos() : this.halte(this.soll)); this.griffe.at(-1).userData.aktion.zieht = true; this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const L = this.L, q = KUGELN[this.nr], p = this.punkt(); T.arm.rotation.z = this.z[0]; T.faden.scale.y = L - q.r; T.kugeln.forEach((n, i) => { n.visible = i === this.nr; n.position.y = -L; }); T.ziel.position.y = -L;
    T.schatten.position.x = p.x; T.schatten.scale.setScalar(q.r * (1 + p.y * .5)); T.schatten.material.opacity = .3 / (1 + p.y * 1.6);
  }
  aktualisiere(dt) {
    this.uhr.schritt(dt); if (this.gehalten) { const d = this.seite * this.sollwinkel - this.z[0]; this.z[0] += klemm(d, -1.1 * dt, 1.1 * dt); this.z[1] = 0; if (this.nase) this.app.geraeteplatz.geraet === this && this.app.geraeteplatz.passe(true); this.zeige(); return abs(d) > 1e-4; }
    schwinge(this.z, dt, this.L, KUGELN[this.nr]); this.zeige(); return abs(this.z[0]) > 2e-4 || abs(this.z[1]) > 2e-4;
  }
}
