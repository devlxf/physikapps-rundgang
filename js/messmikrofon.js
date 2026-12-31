// Messmikrofon (PHYWE 03540.00) aus dem schwarzen Etui in Schrank A316-2 am Oszilloskop HM 205-3 aus A315. Vor dem Mikrofonkörper sitzt ein
// 30 cm langes, 8 mm dickes Sondenrohr, dadurch stört das Mikrofon das Schallfeld kaum. Im Kabel steckt ein Übertrager 1 : 20.
// Den Ton liefern Tongenerator und Schallkopf aus A315. Gerechnet wird mit einer Kugelwelle, die hinter dem Gitter des Schallkopfs
// beginnt; Empfindlichkeit und Rohrlänge stehen in der Anleitung, Lautstärke und Rauschen sind angenommen. Echos im Raum fehlen.
import * as THREE from 'three';
import { neueMaterialien, leinwand, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, reihe, seiten, quer, tief, drehteil } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { doppelmuffe, lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { tongenerator, TG, teile, drehzeiger, zuleitung, klotzfuss, kopfaufklotz } from './tongeraete.js';
import { HM, BNC, hm205, hmteile, hmort, hmmitte, maleSchirm, text } from './hm205.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm, leitung, leiste } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, dauerton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, round, log10, random } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_resonanz.mjs benutzt)
export const MM = { c: 343.4, rohr: .3, quelle: .015, e: .04, trafo: 20, p: 10, r: [.03, .6], ug: 1 }; // m/s bei 20 °C, m, m, mV je µbar, Schalldruck in µbar in 10 cm Abstand bei Lautstärke 5, Bereich des Abstands, Spannung am Schallkopf je Teilstrich in V
export const druck = (L, r) => MM.p * L / 5 * (.1 + MM.quelle) / (r + MM.quelle);        // Effektivwert in µbar
export const mikrofonspannung = (L, r) => sqrt(2) * druck(L, r) * MM.e * MM.trafo / 1000; // Scheitelwert in V hinter dem Übertrager
export const nachlauf = (f, r) => 2 * PI * f * (r + MM.rohr) / MM.c;  // Phase, um die das Mikrofon hinter dem Generator liegt
export const pegel = p => 20 * log10(p / 2e-4);                       // Schallpegel in dB

// ---------------------------------------------------------------- Teile
const LY = .3, LZ = -.2, XS = -.5, GX = -.35, GZ = .19, OX = .33, OZ = .1, KO = .37, UX = -.02, UZ = .04; // Höhe und Tiefe der Messstrecke, Gitter des Schallkopfs, Tongenerator, Oszilloskop, Klemme hinter der Rohrspitze, Übertrager
neueMaterialien({
  mmalu: { color: '#c3c5c4', roughness: .36, metalness: .5 }, mmgrau: { color: '#b9b8b0', roughness: .5 }, mmkabel: { color: '#6d6f70', roughness: .6 }, mmetui: { color: '#1c1d20', roughness: .65 }, mmsamt: { color: '#4a1f28', roughness: 1 },
  mmstab: { map: () => leinwand(2100, 90, (g, b, h) => { g.fillStyle = '#e4c78e'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 140; i++) { const x = i * 15; g.fillStyle = '#1a1a1a'; g.fillRect(x - 1, 0, i % 10 ? 1.8 : 3, i % 10 ? i % 2 ? 16 : 26 : 38); if (i % 10 === 0 && i && i < 140) schrift(g, String(i / 2), x, 64, 38, '#1a1a1a', 700); } }), roughness: .6 },
});
export function mikrofon(s) { // Rohrspitze bei 0, Achse längs +x
  const d = { rz: -PI / 2 }; s.zyl('mmalu', .004, .3, .15, 0, 0, { ...quer, n: 22 }).zyl('schwarz', .0029, .0006, -.0002, 0, 0, { ...quer, n: 18 }).zyl('chrom', .0042, .006, .012, 0, 0, { ...quer, n: 22 }); drehteil(s, 'mmalu', [[.004, 0], [.006, .008], [.0125, .035], [.0125, .118], [.0105, .124], [.0068, .126]], .296, 0, 0, 0, 0, d.rz, 36); s.zyl('chrom', .0066, .018, .431, 0, 0, { ...quer, n: 26 }).zyl('schwarz', .0056, .014, .446, 0, 0, { ...quer, n: 20 });
}
export const uebertrager = s => { s.dazu('mmgrau', new THREE.SphereGeometry(1, 28, 18).scale(.034, .012, .018), 0, .012, 0); for (const v of [-1, 0, 1]) s.zyl('metall', .003, .001, v * .015, .0235 - abs(v) * .0016, 0, { n: 12 }); };
const koax = s => s.zyl('chrom', .0052, .03, 0, 0, 0, { ...quer, n: 20 }).zyl('chrom', .0018, .014, -.021, 0, 0, { ...quer, n: 10 });
export function mikrofonkabel(s) { // zusammengelegt, wie es im Fach liegt
  s.rohr('mmkabel', reihe(90).map(i => { const a = i / 90 * 2 * PI * 5, r = .062 + .009 * sin(i * 1.7); return [r * cos(a) * 1.15, .004 + (i % 18) * .0011 + floor3(i) * .0022, r * sin(a) * .85]; }), .0024, 6, 260); s.rohr('mmkabel', [[.07, .012, 0], [.09, .008, .03], [.075, .008, .06], [.05, .012, .062]], .0024, 6, 24).rohr('mmkabel', [[-.018, .012, .062], [-.05, .006, .06], [-.09, .005, .05], [-.11, .006, .03]], .0024, 6, 24); lage(s, [.016, 0, .062], [0, 0, 0], uebertrager); lage(s, [-.115, .0065, .02], [0, PI / 2 - .3, 0], koax);
}
const floor3 = i => Math.floor(i / 18);
const ET = { b: .48, h: .036, t: .085 };
export function mikrofonetui(s, offen = 0) { // Deckel hinten angeschlagen
  const { b, h, t } = ET, u = h * .55; s.kasten('mmetui', b, .003, t, 0, .0015, 0); for (const v of seiten) s.kasten('mmetui', b, u, .003, 0, u / 2, v * (t / 2 - .0015)).kasten('mmetui', .003, u, t, v * (b / 2 - .0015), u / 2, 0); s.kasten('mmsamt', b - .008, .008, t - .008, 0, .007, 0); if (offen) lage(s, [-.222, .0165, .004], [0, .02, 0], mikrofon);
  for (const v of seiten) s.kasten('chrom', .022, .012, .003, v * .14, u - .002, t / 2 + .001); lage(s, [0, u, -t / 2], [offen ? -1.95 : 0, 0, 0], s => { const o = h - u; s.kasten('mmetui', b, .003, t, 0, o - .0015, t / 2); for (const v of [0, 1]) s.kasten('mmetui', b, o, .003, 0, o / 2, v ? t - .0015 : .0015); for (const v of seiten) s.kasten('mmetui', .003, o, t, v * (b / 2 - .0015), o / 2, t / 2).kasten('chrom', .018, .007, .003, v * .14, .004, t + .001); if (offen) s.kasten('mmsamt', b - .008, .002, t - .008, 0, o - .0045, t / 2); });
}
MODELLE.mikrofonetui = { baue: (s, stufe) => mikrofonetui(s, stufe), stufen: ['Etui öffnen', 'Etui schließen'], laengs: true, schatten: [.4, .4], blick: .7 };
MODELLE.mikrofonkabel = { baue: mikrofonkabel, schatten: [.35], blick: .9 };
MODELLE.mikrofonplatz = { baue: s => {
  lage(s, [XS - .014, 0, LZ], [0, 0, 0], s => kopfaufklotz(s, LY)); stelle(s, GX, GZ, 0, tongenerator); stelle(s, OX, OZ, 0, s => hm205(s, false));
  for (const x of [.04, .66]) s.dazu('tgblock', rundkasten(.05, .02, .05, .003), XS + x, .01, LZ + .035).zyl('edelstahl', .0045, .235, XS + x, .135, LZ + .035, { n: 18 }); s.kasten('leiste', .7, .03, .006, XS + .35, .255, LZ + .042); s.dazu('mmstab', new THREE.PlaneGeometry(.7, .03), XS + .35, .255, LZ + .0452);
  zuleitung(s, GX, GZ, [[GX + .2, .03, GZ + .13], [GX + .18, .012, GZ - .1], [XS + .04, .02, LZ + .09]], [[0], [1]].map(([i]) => [[XS - .05, LY + .006 - i * .013, LZ + .006], [XS - .075, LY - .01 - i * .013, LZ + .02]])); const [x1, y1, z1] = hmort(BNC.I, .028); // vom Generator zum Kanal I
  lage(s, [OX + x1, y1, OZ + z1], [-HM.neig, 0, 0], s => s.zyl('chrom', .0066, .02, 0, 0, -.006, { ...tief, n: 24 }).zyl('schwarz', .0045, .02, 0, 0, .012, { ...tief, n: 18 })); s.zyl('schwarz', .0065, .026, GX + TG.aus[0][0], TG.aus[0][1] + .0, GZ + TG.t / 2 + .036, { ...tief, n: 18 });
  s.rohr('schwarz', [[OX + x1, y1 - .002, OZ + z1 + .02], [OX + x1 - .01, .03, OZ + z1 + .042], [.06, .004, GZ + .1], [-.08, .004, GZ + .1], [GX + TG.aus[0][0] + .06, .05, GZ + .165], [GX + TG.aus[0][0], TG.aus[0][1], GZ + TG.t / 2 + .045]], .0023, 7, 60);
  lage(s, [UX, 0, UZ], [0, .35, 0], uebertrager); const [x2, y2, z2] = hmort(BNC.II, .028); lage(s, [OX + x2, y2, OZ + z2], [-HM.neig, 0, 0], s => s.zyl('chrom', .0066, .02, 0, 0, -.006, { ...tief, n: 24 }).zyl('chrom', .0052, .02, 0, 0, .012, { ...tief, n: 18 })); s.rohr('mmkabel', [[OX + x2, y2 - .002, OZ + z2 + .02], [OX + x2 - .004, .03, OZ + z2 + .04], [OX - .02, .004, .32], [.09, .004, .24], [.06, .004, .1], [UX + .05, .006, UZ - .01], [UX + .03, .012, UZ - .01]], .0024, 7, 70);
  leiste(s, -.12, -.27, .24); leitung(s, 'schwarz', [[GX, .06, GZ - TG.t / 2], [GX, .05, GZ - TG.t / 2 - .03]], [[GX + .06, .004, -.02], [-.24, .004, -.14]], [[-.187, .045, -.27], [-.187, .075, -.262]], .0024); leitung(s, 'schwarz', [[OX - .06, .04, OZ - HM.t / 2 + .012], [OX - .06, .03, OZ - HM.t / 2 - .02]], [[.18, .004, -.12], [.05, .004, -.13]], [[-.053, .045, -.27], [-.053, .075, -.262]], .0024);
}, schatten: [.45, .4], blick: .3 };

// ---------------------------------------------------------------- Versuch
const ARTEN = ['Ton sehen', 'Wellenlänge', 'Abstand'];
export class Messmikrofon extends Messplatz {
  zieheKabel(dt) { this.stromAus('oszi'); return super.zieheKabel(dt); }
  titel = 'Messmikrofon am Oszilloskop';
  get wissen() { return ['<li><b>Messmikrofon</b> · Der Schall gelangt durch das dünne Rohr zu einer Tauchspule im Griff. Dort entsteht eine winzige Wechselspannung. Der Übertrager im Kabel macht sie zwanzigmal so groß.</li><li><b>Oszilloskop lesen</b> · Zähle die Kästchen für eine ganze Schwingung und multipliziere mit TIME/DIV. Das ist die Schwingungsdauer <i>T</i>. Dann gilt <i>f</i> = 1 / <i>T</i>.</li><li><b>Laut und hoch</b> · Lauter heißt: höhere Kurve. Höher heißt: mehr Schwingungen auf dem Schirm.</li>', '<li><b>Zwei Kurven</b> · Kanal I zeigt die Spannung am Schallkopf, Kanal II das Mikrofon. Der Schall braucht Zeit, deshalb kommt die zweite Kurve später.</li><li><b>Eine Wellenlänge weiter</b> · Schiebst du das Mikrofon um genau eine Wellenlänge weiter weg, liegen die Kurven wieder gleich.</li><li><b>Schallgeschwindigkeit</b> · <i>c</i> = <i>λ</i> · <i>f</i>. Bei 20 °C sind es etwa 343 m/s.</li><li><b>Rohr</b> · Auch im Sondenrohr läuft der Schall 30 cm weit. Diese Verspätung ist immer gleich und stört beim Vergleichen nicht.</li>', '<li><b>Kugelwelle</b> · Der Schall verteilt sich auf eine immer größere Fläche. Doppelter Abstand bedeutet vierfache Fläche.</li><li><b>Spannung</b> · Das Mikrofon misst den Schalldruck, nicht die Leistung. Deshalb halbiert sich die Spannung bei doppeltem Abstand, sie sinkt nicht auf ein Viertel.</li><li><b>Pegel</b> · Halber Schalldruck sind 6 dB weniger.</li><li><b>Im echten Raum</b> · Wände und Tisch werfen Schall zurück. Dann weichen die Messwerte etwas ab. Unsere Simulation rechnet ohne Echos.</li>'][this.art]; }
  constructor(app) {
    super(); const mein = t => t.modell === 'mikrofonetui' || t.modell === 'mikrofonkabel', einzeln = t => mein(t) || t.modell === 'hm205' || t.modell === 'tongenerator' || t.bogen?.bild === '120638' && t.platz === 0 || t.bogen?.bild === '120616' && t.platz === 0; this.richteEin(app, { name: 'Messmikrofon mit Schallkopf und Oszilloskop HM 205-3', kurz: 'Messmikrofon', modell: 'mikrofonplatz', mass: [1.16, .36, .62], stamm: ['A316', 1.55, 21.4], teile: mein, einzeln, leiste: [-.235, .027, -.27, -1] }); // Die Kabel hängen über die Tischkante. Die Stellfläche bleibt auch nach dem ersten Aufbau gleich.
    this.t.stellmass = this.t.mass.clone();
    this.t.u = ['messmikrofon', 'hm205']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true);
    this.felder = [this.wahl('Versuch', 'art', ARTEN, i => { this.waehle(i); P(); }), tasten(knopf(() => this.oszi ? 'Oszilloskop ausschalten' : 'Oszilloskop einschalten', () => { this.oszi = !this.oszi; Ton.riegel(); }, true), knopf(() => this.an ? 'Ton ausschalten' : 'Ton einschalten', () => this.schalte(), true)),
      { art: 'bild', name: 'Blick auf den Bildschirm', b: 340, h: 271, zeichne: (g, b, h) => maleSchirm(g, b, h, this.schirm) },
      { art: 'regler', name: 'TIME/DIV.', min: 6, max: 15, stufe: 1, lies: () => this.zeit, stelle: v => { this.zeit = v; Ton.tick(.5); }, text: v => text.zeit(HM.zeit[v]).replace('.', ',') }, { art: 'regler', name: 'VOLTS/DIV. Kanal II (Mikrofon)', min: 5, max: 11, stufe: 1, lies: () => this.v2, stelle: v => { this.v2 = v; Ton.tick(.5); }, text: v => text.volt(HM.volt[v]).replace('.', ',') }, { art: 'regler', name: 'VOLTS/DIV. Kanal I (Generator)', min: 0, max: 7, stufe: 1, lies: () => this.v1, stelle: v => { this.v1 = v; Ton.tick(.5); }, text: v => text.volt(HM.volt[v]).replace('.', ','), wenn: () => this.dual },
      this.wahl('Anzeige', 'dual', ['nur Kanal II', 'beide Kanäle']), { ...this.wahl('Lage der Kurven', 'ueber', ['untereinander', 'übereinander']), wenn: () => this.dual },
      { art: 'regler', name: 'Frequenz', min: 200, max: 4000, stufe: 20, lies: () => this.geheim ? 200 : this.f, stelle: v => { this.f = v; this.geheim = false; }, text: v => this.geheim ? '?' : zahl(v) + ' Hz' }, this.regler('Lautstärke', 'L', 1, 10, .5, '', 1), tasten({ ...knopf(() => this.geheim ? 'Skala aufdecken' : 'Unbekannter Ton', () => { if (this.geheim) this.geheim = false; else { this.f = round((300 + 2400 * random()) / 10) * 10; this.geheim = true; this.an = true; } Ton.riegel(); }), wenn: () => !this.art }),
      { ...this.regler('Abstand Gitter – Rohrspitze', 'rcm', MM.r[0] * 100, MM.r[1] * 100, .1, 'cm', 1) }, this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Oszilloskop', 'Mikrofon am Maßstab', 'Tongenerator'], i => { this.nah = i; P(); }),
      { ...this.regler('Abgelesen: Kästchen für eine Schwingung', 'kx', .5, 10, .1, '', 1), wenn: () => !this.art }, { ...this.regler('Abgelesen: Kästchen von ganz unten bis ganz oben', 'ky', .2, 8, .1, '', 1), wenn: () => this.art === 2 },
      tasten(knopf(() => ['Messung eintragen', 'Kurven liegen gleich: Stelle markieren', 'Messung eintragen'][this.art], () => this.trage(), true, () => !this.an || !this.oszi), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerte', b: 340, h: 216, zeichne: (g, b, h) => [() => tabelle(g, b, h, [['TIME/DIV.', 48], ['Kästchen', 130], ['T / ms', 210], ['f / Hz', 290]], this.liste.map(q => [q.d.replace('.', ','), zahl(q.k, 1), zahl(q.T * 1000, 2), zahl(1 / q.T)])), () => tabelle(g, b, h, [['f / Hz', 45], ['Stellen in cm', 190]], this.liste.map(q => [q.geheim ? '?' : zahl(q.f), q.x.map(v => zahl(v, 1)).join('   ')])), () => tabelle(g, b, h, [['r / cm', 45], ['Kästchen', 125], ['V je Kästchen', 215], ['U_SS / mV', 295]], this.liste.map(q => [zahl(q.r, 1), zahl(q.k, 1), q.d.replace('.', ','), zahl(q.U, 1)]))][this.art](), wenn: () => this.liste.length > 0 },
      { ...this.regler('Deine Wellenlänge λ', 'lam', 5, 60, .1, 'cm', 1), wenn: () => this.art === 1 }, { art: 'werte', liste: [['λ · f', () => this.geheim ? '–' : zahl(this.lam / 100 * this.f, 0) + ' m/s']], wenn: () => this.art === 1 },
      { ...this.wahl('Diagramm', 'kehr', ['U über r', 'U über 1/r']), wenn: () => this.art === 2 && this.liste.length > 1 }, { art: 'bild', name: 'Spannung und Abstand', b: 340, h: 200, zeichne: (g, b, h) => { const K = this.kehr; diagramm(g, b, h, { x: K ? [0, .25, '1/r in 1/cm'] : [0, 60, 'r in cm'], y: [0, max(5, ...this.liste.map(q => q.U)) * 1.1, 'U in mV'], rand: [40, 14, 14, 28] }, [{ farbe: '#ffd05a', punkte: this.liste.map(q => [K ? 1 / q.r : q.r, q.U]) }]); }, wenn: () => this.art === 2 && this.liste.length > 1 }];
  }
  get r() { return this.rcm / 100; }
  beginne() { Object.assign(this, { art: 0, oszi: false, an: false, zeit: 9, v1: 2, v2: 8, dual: 0, ueber: 0, f: 440, L: 5, geheim: false, rcm: 10, nah: 0, kx: 5, ky: 4, lam: 20, kehr: 0, liste: [], ph: 0 }); this.zeige(); }
  waehle(i) { this.art = i; Object.assign(this, { liste: [], geheim: false, dual: i === 1 ? 1 : 0, ueber: 0, f: [440, 2000, 1000][i], zeit: [9, 10, 10][i], v2: [8, 9, 8][i], rcm: [10, 8, 5][i] }); if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); this.zeige(); }
  schalte() { this.an = !this.an; Ton.riegel(); this.app.unruhe(1500); }
  leer(an) { if (an) this.schalte(); }
  trage() {
    if (!this.art) this.liste.push({ d: text.zeit(HM.zeit[this.zeit]), k: this.kx, T: this.kx * HM.zeit[this.zeit] }); else if (this.art === 2) this.liste.push({ r: this.rcm, k: this.ky, d: text.volt(HM.volt[this.v2]), U: this.ky * HM.volt[this.v2] * 1000 }); else { let q = this.liste.at(-1); if (!q || q.f !== this.f || q.x.length > 4) this.liste.push(q = { f: this.f, x: [] }); q.x.push(round(this.rcm * 10) / 10); } if (this.liste.length > 8) this.liste.shift(); Ton.riegel();
  }
  still() { dauerton(0, 0, 'mikro'); } geschlossen() { super.geschlossen(); this.an = false; this.still(); } raeumeEin() { this.still(); super.raeumeEin(); }
  // Was der Schirm zeigt. Ausgelöst wird auf den ersten sichtbaren Kanal; ist dessen Kurve zu flach, läuft das Bild durch
  get schirm() {
    const w = 2 * PI * this.f, a1 = this.an ? this.L * MM.ug : 0, a2 = this.an ? mikrofonspannung(this.L, this.r) : 0, d = nachlauf(this.f, this.r), D = this.dual, lage = D && !this.ueber, fest = (D ? a1 / HM.volt[this.v1] : a2 / HM.volt[this.v2]) > .25, start = fest ? D ? 0 : d / w : this.ph / w, rausch = t => .00012 * (sin(t * 91234) + sin(t * 57311 + 2) * .8);
    return { an: this.oszi, zeit: this.zeit, volt: [this.v1, this.v2], start, kurven: [D && { y: t => a1 * sin(w * t), volt: this.v1, lage: lage ? 2 : 0, f: this.f }, { y: t => a2 * sin(w * t - d) + rausch(t), volt: this.v2, lage: lage ? -2 : 0, f: a2 ? this.f : 0 }].filter(Boolean) };
  }
  get fest() { return (this.dual ? this.L * MM.ug / HM.volt[this.v1] : mikrofonspannung(this.L, this.r) / HM.volt[this.v2]) > .25; }
  tipp() {
    if (!this.oszi) return 'Schalte das Oszilloskop ein.'; if (!this.an) return 'Schalte den Ton ein.'; const k = 2 * mikrofonspannung(this.L, this.r) / HM.volt[this.v2], n = this.f * HM.zeit[this.zeit] * 10, grenze = this.dual && !this.ueber ? 4 : 8; if (!this.fest) return 'Das Signal ist zu klein, das Bild steht nicht still. Stelle VOLTS/DIV. empfindlicher ein.'; if (k > grenze) return 'Die Kurve ist zu hoch für den Schirm. Wähle mehr Volt je Kästchen.'; if (k < 1) return 'Die Kurve des Mikrofons ist sehr flach. Wähle weniger Volt je Kästchen.'; if (n > 9) return 'Zu viele Schwingungen auf dem Schirm. Wähle weniger Zeit je Kästchen.'; if (n < 1) return 'Es passt keine ganze Schwingung auf den Schirm. Wähle mehr Zeit je Kästchen.';
    if (!this.art) return 'Zähle die Kästchen für eine ganze Schwingung und trage sie ein. Je weniger Schwingungen zu sehen sind, desto genauer geht es.'; if (this.art === 2) return 'Lies ab, wie viele Kästchen die Kurve hoch ist, und trage sie ein. Verdopple dann den Abstand.'; const q = this.liste.at(-1), m = q?.f === this.f ? q.x.length : 0; return m > 1 ? 'Der Abstand zweier Stellen ist die Wellenlänge. Stelle sie unten ein.' : m ? 'Schiebe das Mikrofon weiter weg, bis die Kurven wieder genau gleich liegen.' : 'Verschiebe das Mikrofon, bis Berg über Berg liegt. Markiere die Stelle.';
  }
  blick() { const w = this.t.ort.g, s = (x, y, z, a, b, breite, hoch, bis = 2.4) => ({ mitte: this.welt(x, y, z), w, a, b, breite, hoch, von: .2, bis }), [hx, hy, hz] = hmmitte; return this.nah === 1 ? s(OX, hy - .005, OZ + hz, 0, .16, .34, .2, 1.3) : this.nah === 2 ? s(XS + .34, LY - .02, LZ, 0, .12, .86, .16, 1.7) : this.nah === 3 ? s(GX, .13, GZ + .08, 0, .08, .32, .24, 1.2) : s(-.02, .17, 0, .06, .3, 1.16, .42); }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.zeiger = W.gruppe(drehzeiger, GX + TG.dreh[0], TG.dreh[1], GZ + TG.t / 2 + .001); [T.stufe, T.regler] = [-.047, .036].map(x => W.gruppe(s => s.kasten('rot', .003, .014, .001, 0, .009, 0), GX + x, .054, GZ + TG.t / 2 + .0195)); T.zettel = W.gruppe(s => s.kasten('hmzettel', .15, .15, .0006, 0, 0, 0), GX, TG.dreh[1] - .01, GZ + TG.t / 2 + .022); T.stelle = hmteile(W, OX, OZ);
    T.mik = W.gruppe(s => { mikrofon(s); s.kasten('schwarz', .0016, .034, .0016, 0, -.02, .0).kasten('rot', .001, .03, .001, 0, -.036, .046); s.kasten('schwarz', .0016, .0016, .046, 0, -.0225, .023); lage(s, [KO, 0, 0], [0, 0, 0], s => { s.kasten('muffengrau', .022, .034, .03, 0, 0, -.004).zyl('chrom', .0035, .05, 0, 0, -.036, { ...tief, n: 14 }); doppelmuffe(s, 0, 0, -.055); s.zyl('schwarz', .006, .012, 0, .023, -.004, { n: 16 }); lage(s, [0, -LY, -.055], [0, 0, 0], s => klotzfuss(s, LY + .05)); }); }, XS, LY, LZ);
    T.kabel = new THREE.Mesh(new THREE.BufferGeometry(), mat('mmkabel~', raum)); T.kabel.raycast = () => {}; T.kabel.frustumCulled = false; g.add(T.kabel);
    this.ziehgriff(T.mik, [.5, .09, .12], [.22, 0, 0], () => 'Mikrofon am Maßstab verschieben', { entlang: [1, 0, 0], beginn: () => this.r, zieh: (d, a) => { this.rcm = round(klemm(a + d, ...MM.r) * 1000) / 10; } }); this.griff(g, [TG.b, TG.h, TG.t], [GX, TG.h / 2, GZ], () => this.an ? 'Ton ausschalten' : 'Ton einschalten', () => this.schalte()); this.griff(g, [HM.b, HM.h, .1], [OX, .11, OZ + HM.t / 2 - .04], () => this.oszi ? 'Oszilloskop ausschalten' : 'Oszilloskop einschalten', () => { this.oszi = !this.oszi; Ton.riegel(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.kabel) return; const x = XS + this.r; T.mik.position.x = x; const e = x + .452; if (T.x !== x) { T.x = x; T.kabel.geometry.dispose(); T.kabel.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[e, LY, LZ], [e + .03, LY - .012, LZ + .01], [e + .035, .16, LZ + .05], [max(.12, e - .12), .19, -.05], [.1, .07, -.06], [.04, .006, -.03], [UX - .06, .005, UZ - .02], [UX - .032, .012, UZ + .011]].map(p => new THREE.Vector3(...p))), 80, .0024, 7); }
    const [v, i] = teile(this.f); T.zeiger.rotation.z = -TG.w(v); T.stufe.rotation.z = [.75, 0, -.75][i]; T.regler.rotation.z = 2.3 - this.L * .46; T.zettel.visible = this.geheim; T.stelle(this.schirm);
  }
  aktualisiere(dt) {
    const hier = this.app.steuerung.raum === this.raum; dauerton(this.an && hier ? .006 + .05 * (this.L / 10) ** 1.4 * (this.app.geraeteplatz.geraet === this ? 1 : .4) : 0, this.f, 'mikro'); const laeuft = this.oszi && this.an && !this.fest; if (laeuft) this.ph = (this.ph + dt * 23) % (2 * PI); const k = [this.oszi, this.an, this.zeit, this.v1, this.v2, this.dual, this.ueber, this.f, this.L, this.geheim, this.rcm].join(); if (laeuft || k !== this.stand) { this.stand = k; this.zeige(); } return laeuft;
  }
}
neueMaterialien({ hmzettel: { color: '#f2dc6a', roughness: .9 } });
