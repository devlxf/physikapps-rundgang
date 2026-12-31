// Gemeinsamer Unterbau aller Versuche am Experimentiermotor (A316, Schrank 1). Der Motor hat keinen Drehzahlknopf: Er hängt am
// Netzgerät PS-2403D, und wer ihn schneller haben will, dreht die Spannung langsam hoch. Eine Zählerfahne am Spannfutter läuft bei
// jeder Umdrehung einmal durch die Gabellichtschranke aus A315, die den Zähler eingebaut hat. Ihre 5 V kommen aus Ausgang B.
// Auf Wunsch steht ein Holzlineal mit Marke daneben. Motor und Schranke: drehmotor.js, Aufsätze: schrankdreh.js, Rechnung: rotationsphysik.js.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, schrift, strich, quer } from './nachbau.js';
import { Messplatz, knopf, tasten, display } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { stativ } from './tongeraete.js';
import { diagramm } from './diagramm.js';
import { stelle, ps2403, psAnzeige, psBuchse, PS } from './laborgeraete.js';
import { werkbank, zahl, leitung, stecker } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import { verdunkle } from './licht.js';
import { AN } from './schrankdreh.js';
import { MO, motorfrequenz, motorstrom, motorgehaeuse, motorfutter, motorbuchse, GZ, gabelzaehler, schieber, Gabelzaehler } from './drehmotor.js';

const { PI, min, max, exp, abs, floor, ceil } = Math, zp = 2 * PI;
export const NG = [-.385, .13], NETZ = [NG[0] + .147, .044, NG[1] - .262, [1, -.6]], FAHNE = { r: .115, b: .003, y: -.041 }; // Netzgerät: Mitte und Frontplatte; Zählerfahne: Abstand von der Achse, Breite, Höhe gegen die Futteroberkante
neueMaterialien({ dalatte: { map: () => leinwand(120, 1320, (g, b, h) => { g.fillStyle = '#e3c58d'; g.fillRect(0, 0, b, h); g.fillStyle = '#f4f1e6'; g.fillRect(b * .3, 0, b * .7, h); const m = h / 330; g.strokeStyle = '#1d2126'; for (let i = -10; i <= 310; i++) { const y = h - (i + 10) * m - m * 5; if (i < 0) continue; g.lineWidth = i % 10 ? 1.4 : 2.6; strich(g, b, y, b - (i % 10 ? i % 5 ? 20 : 32 : 46), y); if (i % 10 === 0) schrift(g, String(i / 10), b * .47, y, 27, '#1d2126', 700); } }), roughness: .7 } });
// Lineal: Null auf Höhe y0 über dem Tisch, 30 cm lang, Skala zeigt nach vorn
export const latte = (s, x, z, y0) => { s.dazu('sdbeton', rundkasten(.055, .042, .06, .003), x, .021, z).kasten('leiste', .032, y0 + .315, .005, x, (y0 + .315) / 2 + .004, z).zyl('schwarz', .009, .011, x + .034, .03, z, { ...quer, n: 18 }); s.dazu('dalatte', new THREE.PlaneGeometry(.03, .33), x, y0 + .15, z + .0027); };
// Marke am Lineal: rote Spitze zeigt zum Aufsatz (links); y = 0 ist die Ablesekante
export const marke = s => s.kasten('rot', .04, .005, .008, 0, -.0025, .003).kasten('rot', .05, .0012, .002, -.042, -.0006, .003);
// Fester Teil: motorplatz(name, { zaehlt, lineal: [x, z, y0], extra(s) })
export function motorplatz(name, { zaehlt = true, lineal, extra } = {}) {
  MODELLE[name] = { schatten: [.4, .4], baue: s => {
    const z = AN.z, h = AN.y + MO.rohr, B = pol => { const [x, y, d] = motorbuchse(pol); return [x, AN.y + y, z + d]; }; s.dazu('dunkelholz', rundkasten(.085, AN.y + MO.boden, .085, .002), 0, (AN.y + MO.boden) / 2, z); lage(s, [0, AN.y, z], [0, 0, 0], motorgehaeuse); stelle(s, 0, z - .1, 0, s => stativ(s, .165, .006)); doppelmuffe(s, 0, h, z - .1);
    ps2403(s, ...NG, { ohne: [0] }); s.kasten('schwarz', .026, .019, .02, NETZ[0], .035, NETZ[2] - .006); leitung(s, 'leitrot', stecker(s, 'leitrot', ...psBuchse('A', 'plus', ...NG)), [[-.3, .004, .235], [-.17, .003, .17]], stecker(s, 'leitrot', ...B('plus'), -1)); leitung(s, 'leitblau', stecker(s, 'leitblau', ...psBuchse('A', 'minus', ...NG)), [[-.32, .004, .25], [-.17, .003, .19]], stecker(s, 'leitblau', ...B('minus'), -1));
    if (zaehlt) { lage(s, [FAHNE.r, 0, z], [0, 0, 0], gabelzaehler); const Y = GZ.fuss + .02, r = z - GZ.t / 2 - .004; leitung(s, 'leitrot', stecker(s, 'leitrot', ...psBuchse('B', 'plus', ...NG)), [[-.26, .004, .27], [.1, .003, .262], [.3, .003, .2], [.29, .003, .03]], stecker(s, 'leitrot', FAHNE.r - .02, Y, r, 2)); leitung(s, 'leitblau', stecker(s, 'leitblau', ...psBuchse('B', 'minus', ...NG)), [[-.28, .004, .282], [.1, .003, .274], [.315, .003, .205], [.3, .003, .01]], stecker(s, 'leitblau', FAHNE.r - .034, Y, r, 2)); }
    if (lineal) latte(s, ...lineal); extra?.(s);
  } };
}
export const zaehlerfahne = s => s.zyl('schwarz', .0245, .005, 0, FAHNE.y, 0, { n: 36 }).kasten('schwarz', FAHNE.r - .02, .0022, .008, (FAHNE.r + .02) / 2, FAHNE.y, 0).kasten('weiss', FAHNE.b, .038, .003, FAHNE.r, FAHNE.y - .019, 0);
const ARTEN = ['Abschattungen zählen', 'Zeit während der Abschattung', 'Zeit zwischen zwei Abschattungen'];
// Unterklassen: fmax (höchste gebrauchte Drehfrequenz, begrenzt die Spannung), aufsatz(W, T) baut in T.dreh, wirke(dt) rechnet, male() stellt die Teile
// stell ist die Spannung am Motor in Volt
export class Drehaufbau extends Messplatz {
  zieheKabel(dt) { this.stromAus(); return super.zieheKabel(dt); }
  fmax = 3; traege = 1.1; zaehlt = true; ton = 30; lineal = null; fahne = FAHNE; Z = new Gabelzaehler();
  richteDreh(app, { name, kurz, modell, platz = [5.25, 22.55], teile, u, hoch = .55 }) { this.richteEin(app, { name, kurz, modell, mass: [1.12, hoch, .64], stamm: ['A316', ...platz], teile, einzeln: teile, leiste: NETZ }); this.t.u = [...u, 'getriebemotor', ...this.zaehlt ? ['gabelzaehler'] : []]; this.beginne(); }
  anfang(o = {}) { Object.assign(this, { an: false, stell: 0, f: 0, w: .4, uhr0: 0, Z: new Gabelzaehler(), mit: 0, nah: 0, marke: 0, liste: [], hell: null, zeit: 0 }, o); }
  get drehtSich() { return this.f > .02; }
  get umax() { return min(MO.uMax, ceil(this.fmax / MO.jeVolt * 10 - 1e-6) / 10); }
  get fsoll() { return motorfrequenz(this.stell); }
  get spannung() { return this.stell; }
  get dauer() { return this.Z.dauer; }
  get motorfelder() { // Schalter, Spannung und, wenn vorhanden, die Gabellichtschranke
    const g = this.umax > 4 ? .1 : .05, F = [tasten(knopf(() => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => this.schalteMotor(), true, () => !this.an && !!this.gesperrt?.())), this.regler('Spannung am Motor', 'stell', 0, this.umax, g, 'V', g < .1 ? 2 : 1)]; if (this.zaehlt) F.push(this.wahl('Gabellichtschranke misst', 'zart', ARTEN, i => { this.Z.art = i; this.Z.reset(); Ton.riegel(); }), { art: 'werte', liste: [['Anzeige', () => this.an ? this.Z.anzeige(this.uhr0).replace('.', ',') + (this.Z.art ? ' s' : '') + (this.veraltet ? ' (alte Drehzahl)' : '') : 'aus']] }, tasten(knopf('RESET: neu messen', () => { this.Z.reset(); Ton.riegel(); this.key = null; }, false, () => !this.an))); return F;
  }
  get zart() { return this.Z.art; } set zart(i) { this.Z.art = i; }
  get veraltet() { return this.Z.art === 2 && this.dauer !== null && abs(this.dauer * this.f - 1) > .03 + .002 / this.dauer; } // Das Gerät hält den Wert, bis jemand RESET drückt
  schalteMotor() { if (!this.an && this.gesperrt?.()) return; this.an = !this.an; Ton.riegel(); }
  eintrag(neu, max_ = 10) { return tasten(knopf('Messung eintragen', () => { this.liste.push(neu()); if (this.liste.length > max_) this.liste.shift(); Ton.riegel(); }, true, () => !this.messbar()), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)); }
  messbar() { return this.an && this.Z.art === 2 && this.f > .1 && this.dauer !== null && this.ruhig && !this.veraltet; }
  tafel(spalten, zeile, h = 230) { return { art: 'bild', name: 'Messwerttabelle', b: 340, h, zeichne: (g, b, h) => tabelle(g, b, h, spalten, this.liste.map(zeile)), wenn: () => this.liste.length > 0 }; }
  bild(name, achsen, reihen, wenn = () => this.liste.length > 1, h = 200) { return { art: 'bild', name, b: 340, h, zeichne: (g, b, h) => diagramm(g, b, h, { rand: [44, 18, 14, 30], ...achsen() }, reihen()), wenn }; }
  leer(an) { if (an) this.schalteMotor(); }
  get dunkelknopf() { return knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.wechsleLicht()); }
  wechsleLicht() { if (this.hell) this.erhelle(); else { this.hell = verdunkle(this.raum, 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); } }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); this.app.unruhe(); }
  geschlossen() { super.geschlossen(); this.an = false; summen(0, 0, 'drehmotor'); }
  raeumeEin() { summen(0, 0, 'drehmotor'); super.raeumeEin(); }
  achse(y = .15, x = 0, dz = 0) { return this.welt(x, AN.y + y, AN.z + dz); }
  get gabelsicht() { return this.sicht(this.welt(FAHNE.r, .088, AN.z), 0, .1, .2, .17); }
  sicht(m, a, b, breite, hoch) { return { mitte: m, w: this.t.ort.g, a, b, breite, hoch, von: .22, bis: 2 }; }

  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.dreh = new THREE.Group(); T.dreh.position.set(0, AN.y, AN.z); g.add(T.dreh); W.gruppe(motorfutter, 0, 0, 0, T.dreh); if (this.zaehlt) { W.gruppe(zaehlerfahne, 0, 0, 0, T.dreh); this.baueZaehler(W, T, g, [FAHNE.r, 0, AN.z], 0); }
    T.netz = psAnzeige(W, raum, ...NG); if (this.lineal) T.marke = W.gruppe(marke, this.lineal[0], this.lineal[2], this.lineal[1], g);
    this.aufsatz(W, T, g); this.griff(g, [PS.b, PS.h, PS.t], [NG[0], .07, NG[1] - PS.t / 2], () => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => this.schalteMotor()); this.stelleAlles();
  }
  baueZaehler(W, T, g, [x, y, z], w) { // Anzeige und Schalter an der Gabellichtschranke, dazu ein Griff für RESET
    const D = new THREE.Group(); D.position.set(x, y + GZ.fuss, z); D.rotation.y = w; g.add(D); T.zahl = display({ ...W, eben: (geo, m, x, y, z) => W.eben(geo, m, x, y, z, D) }, -.054, .059, GZ.t / 2 + .0009, .0325, .0112, true); T.schieber = W.gruppe(schieber, .048, .02, GZ.t / 2, D); const q = new THREE.Vector3(-.054, .03, .012).applyAxisAngle(new THREE.Vector3(0, 1, 0), w); this.griff(g, [.045, .06, .045], [x + q.x, y + GZ.fuss + q.y, z + q.z], () => 'RESET: neu messen', () => { this.Z.reset(); Ton.riegel(); this.key = null; });
  }
  stelleGeraete(T) { const U = this.an ? this.spannung : 0; T.netz.zeige(this.an, this.spannung, this.an ? motorstrom(U) * (this.f > .02 || U < MO.start ? 1 : 1.6) : 0, false, this.zaehlt ? [5, .13] : [0, 0]); if (T.zahl) { T.zahl(this.an ? this.Z.anzeige(this.uhr0) : ''); T.schieber.position.x = .0428 + .0052 * this.Z.art; } }
  // Kommt ein Teil dazu oder weg, wird nur diese Gruppe neu gebaut
  leere(G) { for (const n of [...G.children]) { G.remove(n); n.traverse?.(q => q.geometry?.dispose()); } }
  stelleAlles() { const T = this.T; if (!T?.dreh) return; T.dreh.rotation.y = this.mit ? .4 : this.w; this.stelleGeraete(T); if (T.marke) T.marke.position.y = this.lineal[2] + this.marke / 1000; this.male?.(T); }
  aktualisiere(dt) {
    dt = min(dt, .1); const ziel = this.an ? this.fsoll * (this.last?.() ?? 1) : 0; this.f += (ziel - this.f) * (1 - exp(-dt / (this.an ? this.traege : .7 * this.traege))); if (!ziel && this.f < .015) this.f = 0; this.ruhig = abs(ziel - this.f) < .025 * this.fmax; const alt = this.w; this.w += zp * this.f * dt; this.uhr0 += dt;
    const runden = floor(this.w / zp) - floor(alt / zp); for (let i = 1; i <= runden; i++) this.Z.puls(this.uhr0 - (this.w - zp * (floor(alt / zp) + i)) / (zp * this.f), this.fahne.b / (zp * this.f * this.fahne.r)); if (this.w > 1e4) this.w %= zp;
    const lebt = this.wirke?.(dt), hier = this.app.steuerung.raum === this.raum; summen(hier && this.f > .05 ? .006 + .012 * min(1, this.f / this.fmax) : 0, this.ton + 55 * this.f / this.fmax, 'drehmotor'); const key = [this.stell, this.marke, this.mit, this.f > 0, this.an, this.zaehlt && this.an ? this.Z.anzeige(this.uhr0) : ''].join(); if (this.f > 0 || lebt || key !== this.key) { this.key = key; this.stelleAlles(); return true; } return false;
  }
}
