// Magnetrollengerät (Schrank A316-3): Rollen mit eingebauten Magneten laufen auf einer Schiene und stoßen sich ab, ohne sich
// zu berühren. In einer Reihe wandert ein Anstoß als Längswelle von Rolle zu Rolle. Einzeln zeigen sie elastische Stöße.
// Gerechnet wird jede Rolle für sich: Kraft zweier Dipole nebeneinander F = K/d⁴, Rollträgheit, wenig Rollreibung.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { reihe, seiten, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { MR, magnetschiene, magnetrolle } from './schrankwellen.js';

const { abs, max, min, sign, ceil } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const MK = { K: 2.2e-7, m: .025, traege: .064, reib: .0035, haft: .02, zaeh: .035, beruehrt: .0302 }; // N·m⁴ (Ferritmagnete 28 × 6 mm), Masse, wirksame Masse mit Drehung in kg, Rollreibung und Haften aus der Ruhe in m/s², Dämpfung in 1/s, Abstand bei Berührung
export const kraft = d => MK.K / d ** 4;
export const energie = R => R.reduce((s, r, i) => s + .5 * MK.traege * r.v * r.v + R.slice(i + 1).reduce((q, o) => q + MK.K / 3 / abs(o.x - r.x) ** 3, 0), 0);
export function rolle(R, dt, reibung = 1) { // R: Rollen von links nach rechts { x, v, fest }
  const n = ceil(dt / .0008), h = dt / n, F = new Array(R.length); for (let k = 0; k < n; k++) {
    F.fill(0); for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length && j < i + 4; j++) { const d = max(.02, R[j].x - R[i].x); let f = kraft(d); if (j === i + 1 && d < MK.beruehrt) f += (MK.beruehrt - d) * 900; F[i] -= f; F[j] += f; }
    R.forEach((r, i) => { if (r.fest) { r.v = 0; return; } const a = F[i] / MK.traege, b = MK.reib * reibung; if (abs(r.v) < 2e-4 && abs(a) < MK.haft * reibung) { r.v = 0; return; } const alt = r.v; r.v += (a - MK.zaeh * reibung * r.v) * h; const w = sign(r.v) * b * h; r.v = abs(r.v) <= abs(w) && sign(alt) !== sign(r.v) ? 0 : r.v - w; r.x += r.v * h; r.w -= r.v * h / MR.nabe; if (abs(r.x) > MR.ende) { r.x = sign(r.x) * MR.ende; r.v *= -.35; } });
  } return R;
}
export const aufstellung = (art, n = 4) => { // Orte in m von der Mitte der Schiene; fest: liegt am Bolzen an
  const E = MR.ende, R = art === 0 ? reihe(12).map(i => ({ x: -E + i * 2 * E / 11, fest: i === 0 || i === 11 })) : art === 1 ? [{ x: -E, fest: true }, { x: 0 }, { x: E, fest: true }] : art === 2 ? [{ x: -.4 }, { x: .02 }] : [{ x: -.45 }, ...reihe(n).map(i => ({ x: -.2 + i * .13 }))]; return R.map(r => ({ fest: false, v: 0, w: 0, ...r }));
};

// ---------------------------------------------------------------- Aufbau
const H = .075, Z = .06;                                           // Höhe der Schiene über dem Tisch
MODELLE.magnetplatz = { baue: s => stelle(s, 0, Z, 0, s => {
  const b = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, H, 0)); magnetschiene(s); s.basis = b; for (const v of seiten) { s.zyl('tgoliv', .03, .034, v * .44, .017, 0, { r2: .024, n: 34 }).zyl('schwarz', .031, .004, v * .44, .002, 0, { n: 34 }).zyl('edelstahl', .005, .03, v * .44, .047, 0, { n: 18 }).kasten('muffengrau', .05, .012, .044, v * .44, H - .007, 0).kasten('muffengrau', .05, .026, .005, v * .44, H + .006, -.0195).zyl('schwarz', .008, .012, v * .44, H + .008, -.028, { ...tief, n: 18 }).kasten('muffengrau', .05, .004, .005, v * .44, H - .001, .0195); }
}), schatten: [.4] };
const ART = ['Längswelle', 'Magnetische Wand', 'Stoß zweier Rollen', 'Stoß auf eine Reihe'];
export class Magnetrollen extends Messplatz {
  titel = 'Magnetrollen';
  get wissen() { return this.art ? '<li><b>Magnetische Wand</b> · Die Rolle am Bolzen stößt die anlaufende Rolle ab. Sie kehrt um, ohne etwas zu berühren.</li><li><b>Stoß zweier gleicher Rollen</b> · Die erste bleibt fast stehen, die zweite rollt mit ihrer Geschwindigkeit weiter. Impuls und Energie wechseln die Rolle.</li><li><b>Stoß auf eine Reihe</b> · Nur die letzte Rolle läuft weg. Der Stoß wandert durch die Reihe, die Rollen dazwischen rücken nur ein Stück.</li><li><b>Woran liegt das?</b> · Rot ist der Nordpol, grün der Südpol. Alle Rollen zeigen dir dieselbe Farbe, also liegen gleiche Pole nebeneinander.</li>' : '<li><b>Aufstellen</b> · Zwölf Rollen liegen im gleichen Abstand auf der Schiene. Die beiden äußeren stoßen an die Bolzen.</li><li><b>Anstoßen</b> · Gib der zweiten Rolle einen Schubs. Jede Rolle gibt ihn weiter und bleibt selbst fast an ihrem Platz.</li><li><b>Längswelle</b> · Die Rollen bewegen sich in derselben Richtung, in der die Welle läuft. Es wandert eine Verdichtung, nicht die Rolle.</li><li><b>Reflexion</b> · Am Ende läuft die Verdichtung zurück. Wegen der Reibung wird sie mit jedem Durchgang schwächer.</li><li><b>Messen</b> · Ein rotes und ein weißes Feld sind je 5 cm lang. Stoppe die Zeit für die ganze Schiene.</li>'; }
  constructor(app) {
    super(); const mein = t => t.modell === 'magnetrollen'; this.richteEin(app, { name: 'Magnetrollen auf der Laufschiene', kurz: 'Magnetrollen-Versuch', modell: 'magnetplatz', mass: [1.02, .14, .16], stamm: ['A316', 5.25, 18.95], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['magnetrollen']; this.beginne();
    this.felder = [
      this.wahl('Versuch', 'art', ART, i => this.stelleArt(i)), this.regler('Stoß', 'stoss', 5, 30, 1, 'cm/s'), { ...this.regler('Ruhende Rollen', 'n', 3, 5, 1, '', 0, v => { this.n = v; this.neu(); }), wenn: () => this.art === 3 },
      tasten(knopf(() => this.art ? 'Rolle anstoßen' : 'Zweite Rolle anstoßen', () => this.schubs(), true), knopf('Neu aufstellen', () => this.neu())), tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] },
      this.wahl('Zeit', 'lupe', ['normal', '4-mal langsamer']), this.wahl('Blick', 'nah', ['von vorn', 'schräg an der Schiene entlang'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { ...this.regler('Zurückgelegter Weg', 's', 5, 95, 5, 'cm') }, tasten(knopf('Messung eintragen', () => { this.liste.push({ art: this.art, s: this.s, t: this.uhr.t }); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, false, () => this.uhr.an || this.uhr.t < .2), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 200, zeichne: (g, b, h) => tabelle(g, b, h, [['Versuch', 74], ['s / cm', 180], ['t / s', 236], ['v / cm/s', 298]], this.liste.map(q => [['Welle', 'Wand', 'Stoß', 'Reihe'][q.art], zahl(q.s), zahl(q.t, 2), zahl(q.s / q.t, 1)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Auswertung des Videos: Ort jeder Rolle über der Zeit', b: 340, h: 230, zeichne: (g, b, h) => { const e = max(10, this.zeit), a = e - 10; diagramm(g, b, h, { x: [a, e, 'Zeit in s'], y: [0, 100, 'Ort in cm'], rand: [36, 14, 12, 28] }, this.R.map((r, i) => ({ farbe: i % 2 ? '#7fd3a0' : '#ff8d95', linie: true, dick: 1.6, punkte: this.spur.filter(q => q[0] >= a).map(q => [q[0], q[1][i]]) }))); }, wenn: () => this.spur.length > 3 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art: 0, stoss: 16, n: 4, lupe: 0, nah: 0, s: 95, uhr: new Handuhr(), liste: [] }); this.neu(); }
  stelleArt(i) { this.art = i; this.s = i ? 40 : 95; this.neu(); if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  neu() { this.R = aufstellung(this.art, this.n); this.zeit = 0; this.spur = []; this.rueck = 0; for (let i = 0; i < 400 && !this.art; i++) rolle(this.R, .02); this.R.forEach(r => { r.v = 0; r.w = 0; }); this.stelleRollen(); }
  leer(an) { if (an) this.schubs(); }
  schubs() { const r = this.R[this.art === 0 || this.art === 1 ? 1 : 0]; if (this.art > 1 && this.zeit > .1) this.neu(); (this.art > 1 ? this.R[0] : r).v += (this.art === 1 ? (r.x > 0 ? -1 : 1) : 1) * this.stoss / 100; if (this.zeit > 20) { this.zeit = 0; this.spur = []; } Ton.riegel(); }
  get bewegt() { return this.R.some(r => abs(r.v) > 1e-3); }
  tipp() { return this.bewegt ? this.art ? 'Sieh dir im Diagramm an, wer wann wie schnell ist.' : 'Achte auf den Abstand der Rollen: Die enge Stelle wandert.' : this.liste.length > 2 ? 'Läuft ein kräftigerer Stoß schneller durch die Reihe?' : ['Stoße die zweite Rolle an und stoppe, wann die Verdichtung am anderen Ende ankommt.', 'Stoße die Rolle an. Berührt sie die Rolle am Bolzen?', 'Was macht die erste Rolle nach dem Stoß?', 'Wie viele Rollen laufen am anderen Ende weg?'][this.art]; }
  blick() { return this.nah ? { mitte: this.welt(.1, H + .03, Z), w: this.t.ort.g, a: -1.05, b: .3, breite: .5, hoch: .3, von: .4, bis: 1.5 } : { mitte: this.welt(0, H + .01, Z), w: this.t.ort.g, a: 0, b: .22, breite: 1.06, hoch: .22, von: .5, bis: 1.8 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum); this.T = { rollen: reihe(12).map(() => W.gruppe(s => magnetrolle(s), 0, H + MR.y, Z)) }; this.stelleRollen(); this.griff(g, [1, .08, .08], [0, H + .03, Z], () => 'Rolle anstoßen', () => this.schubs());
  }
  stelleRollen() { this.T?.rollen.forEach((n, i) => { const r = this.R[i]; n.visible = !!r; if (r) { n.position.x = r.x; n.rotation.z = r.w; } }); }
  aktualisiere(dt) {
    const d = dt / (this.lupe ? 4 : 1); this.uhr.schritt(d); if (!this.bewegt) return this.uhr.an; rolle(this.R, min(d, .1)); this.zeit += d; if (!this.spur.length || this.zeit - this.spur.at(-1)[0] > .05) { this.spur.push([this.zeit, this.R.map(r => (r.x + .5) * 100)]); if (this.spur.length > 260) this.spur.shift(); } this.stelleRollen(); return true;
  }
}
