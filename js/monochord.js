// Monochord aus A316: drei gleiche Stahlsaiten über einem Resonanzkasten. Saite 1 bleibt unverändert als Vergleich, unter
// Saite 2 lässt sich ein Steg verschieben, Saite 3 wird über einen Kraftmesser gespannt. Das Handy misst die Tonhöhe.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { quer } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { lage, kraftmesser, KM } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, leuchten } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, zupfe } from './ton.js';
import { MO, monochord, reiter } from './schrankwellen.js';
import { tonhandy } from './tongeraete.js';

const { PI, sin, cos, sqrt, abs, max, min, exp } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const MC = { mu: 7.55e-4, F0: 71.25, L: 1.2, tau: 1.3 };       // Stahlsaite 0,35 mm: Masse je Meter in kg/m; Spannkraft der Saiten 1 und 2 in N, Länge in m, Abklingzeit in s
export const saitenton = (L, F) => sqrt(F / MC.mu) / (2 * L);         // Grundfrequenz in Hz
export const INTERVALLE = ['Grundton', 'Sekunde', 'große Terz', 'Quarte', 'Quinte', 'große Sexte', 'große Septime', 'Oktave'];
// ---------------------------------------------------------------- Aufbau
const HAKEN = .672, PLATTE = 1.005, Y = MO.steg + .0022, HX = .28, HZ = .13, SPITZE = .0045; // Haken an Saite 3, Halter der Spannschraube, Höhe der Saiten, Handy, größter gezeichneter Ausschlag
const gestell = s => {
  monochord(s); const z = MO.z[2]; s.kasten('alu', PLATTE - .64, .012, .022, (PLATTE + .64) / 2, .062, z).kasten('alu', .008, .062, .034, PLATTE, .086, z).kasten('schwarz', .03, .056, .03, PLATTE - .02, .028, z).zyl('messing', .009, .012, PLATTE + .008, Y, z, { ...quer, n: 6 });
  s.zyl('chrom', .0003, 1.2, 0, Y, MO.z[0], { ...quer, n: 5 }).zyl('chrom', .0003, 1.2, 0, Y, MO.z[1], { ...quer, n: 5 }).zyl('chrom', .0003, 1.2 + HAKEN - .6, (HAKEN - .6) / 2, Y, z, { ...quer, n: 5 }); s.kasten('dunkelholz', .1, .028, .012, HX, .014, HZ + .012);
};
MODELLE.monochordplatz = { baue: gestell, schatten: [.4, .4] };

export class Monochord extends Messplatz {
  titel = 'Monochord';
  wissen = '<li><b>Kürzer ist höher</b> · Halbe Länge, doppelte Frequenz: Das ist die Oktave. Allgemein gilt <i>f</i> ~ 1/<i>L</i>.</li><li><b>Fester ist höher</b> · Für die doppelte Frequenz braucht man die vierfache Spannkraft, denn <i>f</i>² ~ <i>F</i>.</li><li><b>Wohlklang</b> · Schon Pythagoras fand: Zwei Töne klingen gut zusammen, wenn die Saitenlängen in einem einfachen Verhältnis stehen, zum Beispiel 3 : 2.</li><li><b>Schwebung</b> · Sind zwei Töne fast gleich, wird der Klang langsam lauter und leiser. Je näher die Frequenzen, desto langsamer die Schwebung. So stimmt man Instrumente.</li><li><b>Resonanzkasten</b> · Eine Saite allein bewegt kaum Luft. Erst die Holzdecke macht den Ton laut.</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'monochord'; this.richteEin(app, { name: 'Monochord mit Kraftmesser', kurz: 'Monochord', modell: 'monochordplatz', mass: [1.28, .16, .5], stamm: ['A316', 1.55, 19.1], teile: mein, einzeln: mein }); this.t.u = ['monochord']; this.beginne();
    this.felder = [
      tasten(knopf('Saite 1', () => this.los(0)), knopf('Saite 2', () => this.los(1), true), knopf('Saite 3', () => this.los(2))), tasten(knopf('1 und 2 zusammen', () => this.los(0, 1)), knopf('1 und 3 zusammen', () => this.los(0, 2))),
      this.regler('Saite 2: Steg bei', 'l', 30, 120, .5, 'cm', 1, v => { this.l = v; this.A[1] = 0; this.zeige(); }), this.regler('Saite 3: Spannkraft', 'F', 10, 100, .5, 'N', 1, v => { this.F = v; this.A[2] = 0; this.zeige(); }),
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Steg und Maßstab', 'Kraftmesser', 'Handy'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Messung eintragen', () => { this.liste.push({ ...this.letzte }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, false, () => !this.letzte), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 210, zeichne: (g, b, h) => tabelle(g, b, h, [['Saite', 40], ['L / cm', 122], ['F / N', 206], ['f / Hz', 290]], this.liste.map(q => [q.i + 1, zahl(q.L, 1), q.i === 2 ? zahl(q.F, 1) : 'fest', zahl(q.f, 1)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Saite 2: Frequenz über 1/L', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 3.5, '1/L in 1/m'], y: [0, 550, 'f in Hz'], rand: [42, 14, 14, 30] }, [{ farbe: '#ffd05a', punkte: this.liste.filter(q => q.i < 2).map(q => [100 / q.L, q.f]) }]), wenn: () => this.liste.filter(q => q.i === 1).length > 1 },
      { art: 'bild', name: 'Saite 3: Quadrat der Frequenz über der Spannkraft', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 110, 'F in N'], y: [0, 26, 'f² in 1000 Hz²'], rand: [36, 14, 14, 30] }, [{ farbe: '#ff8d95', punkte: this.liste.filter(q => q.i === 2).map(q => [q.F, q.f * q.f / 1000]) }]), wenn: () => this.liste.filter(q => q.i === 2).length > 1 },
      { ...this.wahl('Zusammenklang von Saite 1 und 2', 'iv', INTERVALLE) }, tasten(knopf('Tonschritt eintragen', () => { this.ton = this.ton.filter(q => q.iv !== this.iv); this.ton.push({ iv: this.iv, L: this.l }); this.ton.sort((a, b) => a.iv - b.iv); Ton.riegel(); })),
      { art: 'bild', name: 'Tonleiter', b: 340, h: 210, zeichne: (g, b, h) => tabelle(g, b, h, [['Tonschritt', 92], ['L / cm', 206], ['120 cm : L', 286]], this.ton.map(q => [INTERVALLE[q.iv], zahl(q.L, 1), zahl(120 / q.L, 2)])), wenn: () => this.ton.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  stelleAuf(o, ...rest) { const [x] = this.t.mitte || [0]; return super.stelleAuf({ ...o, x: o.x + x * cos(o.g), z: o.z - x * sin(o.g) }, ...rest); } // Der Kasten steht mitten auf dem Tisch, der Kraftmesser ragt nach rechts
  beginne() { Object.assign(this, { l: 100, F: 40, nah: 0, iv: 0, A: [0, 0, 0], mess: null, letzte: null, rest: 0, liste: [], ton: [] }); this.zeige(); }
  laenge(i) { return i === 1 ? this.l / 100 : MC.L; }
  frequenz(i) { return saitenton(this.laenge(i), i === 2 ? this.F : MC.F0); }
  leer(an) { if (an) this.los(1); }
  los(...n) { for (const i of n) { this.A[i] = 1; zupfe(this.frequenz(i), n.length > 1 ? .24 : .32, .18, 3.6); } if (n.length === 1) { const [i] = n; this.letzte = { i, L: this.laenge(i) * 100, F: i === 2 ? this.F : MC.F0, f: this.frequenz(i) + (Math.random() - .5) * .2 }; } this.mess = n.length === 1 ? this.letzte.f : null; this.rest = 6; this.app.unruhe?.(); }
  tipp() { return !this.letzte ? 'Zupfe eine Saite und lies am Handy die Frequenz ab.' : this.liste.length > 3 ? 'Welche Größe ändert sich im gleichen Verhältnis wie die Frequenz? Die Diagramme helfen.' : abs(this.frequenz(2) - this.frequenz(0)) < 4 ? 'Zupfe 1 und 3 zusammen. Hörst du, wie der Ton lauter und leiser wird?' : 'Verschiebe den Steg oder ändere die Spannkraft und zupfe wieder.'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(this.l / 100 - .6, Y - .01, .02), w, a: 0, b: .55, breite: .3, hoch: .16, von: .25, bis: 1.2 } : this.nah === 2 ? { mitte: this.welt(.84, Y, MO.z[2]), w, a: 0, b: .35, breite: .42, hoch: .16, von: .25, bis: 1.2 } : this.nah === 3 ? { mitte: this.welt(HX, .07, HZ + .05), w, a: 0, b: .6, breite: .16, hoch: .18, von: .2, bis: 1 } : { mitte: this.welt(.16, .07, 0), w, a: 0, b: .42, breite: 1.66, hoch: .4, von: .5, bis: 2.2 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.steg = W.gruppe(s => lage(s, [0, Y - .0022, MO.z[1]], [0, 0, 0], reiter)); T.huelse = W.gruppe(s => { lage(s, [0, 0, 0], [0, 0, -PI / 2], s => kraftmesser(s, 100, 0, 'huelse')); s.zyl('messing', .0028, .2, .1, 0, 0, { ...quer, n: 14 }).zyl('schwarz', .014, .016, .2, 0, 0, { ...quer, n: 24 }); }, 0, Y, MO.z[2]); T.kolben = W.gruppe(s => lage(s, [0, 0, 0], [0, 0, -PI / 2], s => kraftmesser(s, 100, 0, 'kolben')), HAKEN - KM.null + KM.stange - .004, Y, MO.z[2]);
    T.bauch = MO.z.map(z => { const b = new THREE.BufferGeometry(), ix = [], p = new Float32Array(41 * 6); for (let i = 0; i < 41; i++) { const x = i / 40, y = sin(PI * x); p.set([x, y, 0, x, -y, 0], i * 6); if (i < 40) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); } b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setIndex(ix); const m = new THREE.Mesh(b, leuchten({ color: '#4a3d30', opacity: .42, side: THREE.DoubleSide })); m.position.set(-.6, Y, z); m.raycast = () => {}; m.renderOrder = 4; g.add(m); return m; });
    T.handy = tonhandy(W, HX, .004, HZ + .13, -1.32); MO.z.forEach((z, i) => this.griff(g, [1.2, .03, .036], [0, Y, z], () => `Saite ${i + 1} zupfen`, () => this.los(i))); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.steg) return; T.steg.position.x = this.l / 100 - .6; T.steg.visible = this.l < 119.6; T.huelse.position.x = HAKEN + KM.stange - KM.null + KM.weg * this.F / 100 - .004; T.bauch.forEach((m, i) => { m.visible = this.A[i] > .03; m.scale.set(this.laenge(i), max(1e-5, SPITZE * this.A[i]), 1); }); T.handy(this.mess, 33 + 38 * max(...this.A));
  }
  aktualisiere(dt) { const an = this.rest > 0 || max(...this.A) > .03; if (!an) return false; this.A = this.A.map((a, i) => a * exp(-dt / MC.tau * sqrt(this.frequenz(i) / 128))); this.rest -= dt; if (this.rest <= 0) this.mess = null; this.zeige(); return true; }
}
