// Virtuelles Experiment: Zahnräder, Riemen und Getriebe an einer stehenden Platte vorn in A314. Entweder dreht man am Antrieb und
// zählt Umdrehungen, oder an beiden Wellen hängen Gewichte an gleich dicken Trommeln, und man vergleicht die Drehmomente.
// Gerechnet wird ohne Reibung und Schlupf. Damit ein Gleichgewicht stehen bleibt, hält eine kleine Lagerreibung 3 % Unterschied aus.
import * as THREE from 'three';
import { bild, schrift, strich, seiten, reihe, tief, quer, kugel } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, zahl } from './versuchsaufbau.js';
import { Virtuell, FARBEN, PLATTE, platte, tafelbild } from './virtuell.js';
import { teilkreis, abstand, eingriff, innen, stirnrad, zahnring, zahnstange, kegelrad, schnecke } from './zahnrad.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, abs, max, min, sin, cos, asin, atan2, hypot, round, sign, floor, sqrt } = Math, TAU = 2 * PI;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_getriebe.mjs benutzt)
export const TROMMEL = .05, REIBT = .03, WEIT = .3;               // Radius der Trommeln, Lagerreibung als Anteil, größter Weg einer Last in m
// Wie oft dreht sich der Abtrieb je Umdrehung des Antriebs? Negativ: andersherum
export const folgt = { rad: (z1, z2, dazwischen) => (dazwischen ? 1 : -1) * z1 / z2, riemen: (d1, d2, gekreuzt) => (gekreuzt ? -1 : 1) * d1 / d2, stufen: (z1, z2, z3, z4) => z1 * z3 / (z2 * z4) };
// Überschuss des Drehmoments am Antrieb. Beide Lasten hängen so, dass sie gegeneinander arbeiten. 0: Gleichgewicht
export function zug(F1, F2, k) { const a = F1 * TROMMEL, b = F2 * TROMMEL * abs(k); return abs(a - b) <= REIBT * max(a, b) + 1e-9 ? 0 : a - b; }
// Weg eines Riemens um zwei Scheiben mit Abstand a: liefert den Punkt zur Länge s (gegen den Uhrzeigersinn um die linke Scheibe)
export function riemenweg(R1, R2, a, gekreuzt) {
  const b = asin((gekreuzt ? R1 + R2 : R1 - R2) / a), t = sqrt(a * a - (gekreuzt ? R1 + R2 : R1 - R2) ** 2), b1 = R1 * (PI + 2 * b), b2 = R2 * (gekreuzt ? PI + 2 * b : PI - 2 * b), L = b1 + b2 + 2 * t, w1 = PI / 2 - b, w2 = gekreuzt ? PI / 2 + b : -PI / 2 + b, k1 = w => [R1 * cos(w), R1 * sin(w)], k2 = w => [a + R2 * cos(w), R2 * sin(w)], misch = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], dreh = gekreuzt ? -1 : 1, bogen2 = b2 / R2;
  const ort = s => { s = ((s % L) + L) % L; if (s < b1) return [...k1(w1 + s / R1), 0]; s -= b1; if (s < t) return [...misch(k1(w1 + b1 / R1), k2(w2), s / t), gekreuzt ? sin(PI * s / t) : 0]; s -= t; if (s < b2) return [...k2(w2 + dreh * s / R2), 0]; s -= b2; return [...misch(k2(w2 + dreh * bogen2), k1(w1), s / t), gekreuzt ? -sin(PI * s / t) : 0]; };
  return { L, ort };
}

// ---------------------------------------------------------------- Teile
const M = .008, MITTE = 1.34, WAND = { b: 1.5, h: 1.02, t: .03 }, ZAEHNE = [12, 18, 24, 36, 54], STUFE = [[18, 54], [18, 36], [24, 36], [36, 18]], DURCH = [10, 20, 30, 40], ACHSE = .72, MA = .0095, NAMEN = ['Kegelräder', 'Schnecke und Rad', 'Zahnstange', 'Innenverzahnung', 'Planetengetriebe'], GF = [.014, .024];
const sockel = s => { platte(s, 1.9, .74); s.kasten('vgrund', WAND.b, WAND.h, WAND.t, 0, MITTE, -WAND.t / 2).kasten('vrand', WAND.b + .016, WAND.h + .016, .012, 0, MITTE, -WAND.t / 2); for (const v of seiten) s.kasten('vgrau', .05, MITTE - WAND.h / 2 - PLATTE, .04, v * .56, (MITTE - WAND.h / 2 + PLATTE) / 2, -WAND.t / 2).kasten('vgrau', .05, .02, .5, v * .56, PLATTE + .01, 0); };
const marke = (s, r, z) => s.zyl('vrot', .0085, .003, r, 0, z + .0015, { ...tief, n: 20 }), welle = (s, von, bis, r = .0098) => s.zyl('chrom', r, bis - von, 0, 0, (von + bis) / 2, { ...tief, n: 22 });
const kurbel = (s, z, arm = .085) => s.kasten('vhell', arm + .03, .018, .008, arm / 2, 0, z).zyl('schwarz', .011, .05, arm, 0, z + .028, { ...tief, n: 20 }).zyl('chrom', .013, .012, 0, 0, z, { ...tief, n: 20 });
const trommel = (s, z) => s.zyl('vhell', TROMMEL, .016, 0, 0, z, { ...tief, n: 40 }).zyl('vgrau', TROMMEL + .008, .003, 0, 0, z - .009, { ...tief, n: 40 }).zyl('vgrau', TROMMEL + .008, .003, 0, 0, z + .009, { ...tief, n: 40 }).zyl('vrot', .005, .002, TROMMEL * .6, 0, z + .0108, { ...tief, n: 16 });

export class Getriebe extends Virtuell {
  wissen = '<li><b>Übersetzung</b> · Zähle, wie oft sich der Antrieb drehen muss, bis der Abtrieb eine Umdrehung schafft: i = n<sub>Antrieb</sub> : n<sub>Abtrieb</sub>.</li><li><b>Zähnezahlen</b> · Je Zahn des einen Rads rückt das andere um einen Zahn weiter. Darum ist i = z₂ : z₁.</li><li><b>Riemen</b> · Der Riemen läuft über beide Scheiben gleich schnell. Die kleine Scheibe muss sich dafür öfter drehen: i = d₂ : d₁.</li><li><b>Drehmomentwandler</b> · Ist i größer als 1, dreht sich der Abtrieb langsamer, hat aber das i-fache Drehmoment.</li><li><b>Energie</b> · Geschenkt wird nichts: Die schwere Last legt den kürzeren Weg zurück. F₁ · s₁ = F₂ · s₂.</li><li><b>Mehrere Stufen</b> · Die Übersetzungen multiplizieren sich.</li><li>Gerechnet wird ohne Reibung und ohne Schlupf.</li>';
  constructor(app) {
    super(); this.richte(app, 'getriebe', 'Getriebe (virtuelles Experiment)', 'Getriebe', [1.9, 1.9, .74], sockel); this.t.u = []; this.art = 0; this.beginne();
    const nur = (f, ...arten) => ({ ...f, wenn: () => arten.includes(this.art) }), neu = () => this.baueUm(), zahnwahl = (name, key) => ({ ...this.wahl(name, key, ZAEHNE.map(String), i => { this[key] = i; neu(); }), fest: () => this.laeuft }), stufe = (name, key) => ({ ...this.wahl(name, key, STUFE.map(([a, b]) => `${a} : ${b}`), i => { this[key] = i; neu(); }), fest: () => this.laeuft });
    const dreht = f => ({ ...f, wenn: () => !this.moment }), haengt = f => ({ ...f, wenn: () => this.moment });
    this.felder = [
      this.wahl('Aufbau', 'art', ['Zahnräder', 'Riemen', 'zwei Stufen', 'Getriebearten'], i => this.waehle(i)), nur(this.wahl('Untersuche', 'was', ['Umdrehungen', 'Drehmomente'], i => { this.was = i; neu(); }), 0, 1, 2),
      dreht(tasten(knopf('Antrieb: 1 Umdrehung', () => this.drehe(1), true, () => this.motor), knopf('zurück', () => this.drehe(-1), false, () => this.motor))), dreht(tasten(knopf(() => this.motor ? 'Motor aus' : 'Motor ein', () => { this.motor = !this.motor; this.ziel = this.phi; Ton.riegel(); }), knopf('Zähler auf null', () => this.nulle()))), dreht(this.regler('Drehzahl des Motors', 'n', 5, 60, 5, '/min')),
      haengt(tasten(knopf(() => this.fest ? 'Loslassen' : 'Festhalten', () => this.loslassen(), true), knopf('Lasten zurück', () => this.nulle()))), haengt(this.regler('Gewichtskraft am Antrieb', 'F1', 0, 10, .5, 'N', 1)), haengt(this.regler('Gewichtskraft am Abtrieb', 'F2', 0, 30, .5, 'N', 1)),
      nur(zahnwahl('Zähne am Antrieb', 'a'), 0), nur(zahnwahl('Zähne am Abtrieb', 'b'), 0), nur({ ...this.wahl('Zwischenrad', 'dazu', ['keines', '18 Zähne', '24 Zähne'], i => { this.dazu = i; neu(); }), fest: () => this.laeuft }, 0),
      nur({ ...this.wahl('Durchmesser am Antrieb in cm', 'r1', DURCH.map(String), i => { this.r1 = i; neu(); }), fest: () => this.laeuft }, 1), nur({ ...this.wahl('Durchmesser am Abtrieb in cm', 'r2', DURCH.map(String), i => { this.r2 = i; neu(); }), fest: () => this.laeuft }, 1), nur({ ...this.wahl('Riemen', 'kreuz', ['offen', 'gekreuzt'], i => { this.kreuz = i; neu(); }), fest: () => this.laeuft }, 1),
      nur(stufe('Erste Stufe: Zähne', 's1'), 2), nur(stufe('Zweite Stufe: Zähne', 's2'), 2), nur({ art: 'liste', name: 'Getriebe', gruppen: [['Getriebe', NAMEN.map((n, i) => [String(i), n])]], lies: () => String(this.typ), stelle: i => { this.typ = +i; neu(); this.app.geraeteplatz.passe(true); } }, 3),
      dreht({ art: 'werte', liste: [['Umdrehungen am Antrieb', () => this.runden(this.phi)], [() => this.art === 3 && this.typ === 2 ? 'Weg der Zahnstange' : 'Umdrehungen am Abtrieb', () => this.art === 3 && this.typ === 2 ? zahl(this.phi * this.zs.r * 100, 1) + ' cm' : this.runden(this.aus)]] }),
      haengt({ art: 'werte', liste: [['Radius beider Trommeln', () => zahl(TROMMEL * 100, 1) + ' cm'], ['Weg der linken Last', () => zahl(abs(this.phi) * TROMMEL * 100, 1) + ' cm'], ['Weg der rechten Last', () => zahl(abs(this.aus) * TROMMEL * 100, 1) + ' cm']] }),
    ];
  }
  get titel() { return ['Zahnräder', 'Riementrieb', 'Zwei Getriebestufen', 'Getriebearten'][this.art] + (this.moment ? ': Drehmomente vergleichen' : this.art === 3 ? '' : ': Umdrehungen zählen'); }
  get v() { return { id: this.art === 0 ? this.was ? 'zahnradmoment' : 'zahnraddreh' : ['', 'riementrieb', 'getriebestufen', 'getriebearten'][this.art] }; } // für das Tafelbild
  get moment() { return this.art < 3 && this.was === 1; }
  get laeuft() { return this.motor || abs(this.ziel - this.phi) > 1e-4 || this.moment && !this.fest && abs(this.om) > 1e-4; }
  get k() { return this.art === 0 ? folgt.rad(ZAEHNE[this.a], ZAEHNE[this.b], this.dazu) : this.art === 1 ? folgt.riemen(DURCH[this.r1], DURCH[this.r2], this.kreuz) : this.art === 2 ? folgt.stufen(...STUFE[this.s1], ...STUFE[this.s2]) : [-.5, 1 / 30, 0, 1 / 3, 1 / 4][this.typ]; }
  get aus() { return this.phi * this.k; }
  runden(w) { const n = w / TAU; return abs(n) < .005 ? '0,00' : zahl(abs(n), 2) + (n > 0 ? ' links herum' : ' rechts herum'); }
  beginne() { Object.assign(this, { was: 0, a: 1, b: 4, dazu: 0, r1: 0, r2: 2, kreuz: 0, s1: 0, s2: 1, typ: 0, n: 20, F1: 4, F2: 4 }); this.nulle(); }
  nulle() { Object.assign(this, { phi: 0, ziel: 0, om: 0, motor: false, fest: true, lange: 0 }); }
  waehle(art) { this.art = art; this.baueUm(); this.app.geraeteplatz.neu?.(true); }
  stelle(art, werte = {}) { this.beginne(); this.art = art; Object.assign(this, werte); this.baueUm(); this.app.geraeteplatz.neu?.(true); }
  drehe(v) { const s = v * TAU; if (this.art === 3 && this.typ === 2 && abs(this.ziel + s) * this.zs.r > .47) { this.app.melde('Die Zahnstange ist am Anschlag. Drehe zurück.', 3000); return; } this.ziel += s; Ton.riegel(); this.app.unruhe(4000); }
  loslassen() { this.fest = !this.fest; this.om = 0; Ton.riegel(); this.app.unruhe(3000); }
  leer(an) { if (!an) return; if (this.moment) this.loslassen(); else this.drehe(1); }
  tipp() {
    if (this.moment) { if (this.fest) return abs(this.phi) > .02 ? 'Setze die Lasten zurück und ändere die Gewichte.' : 'Wähle die Gewichte so, dass nach dem Loslassen alles in Ruhe bleibt.'; if (!zug(this.F1, this.F2, this.k)) return 'Gleichgewicht. Vergleiche die Gewichtskräfte mit der Übersetzung.'; return abs(this.om) > 1e-4 ? 'Eine Last sinkt und zieht die andere hoch.' : 'Vergleiche die Wege der beiden Lasten.'; }
    if (this.art === 3) return ['Der Abtrieb steht senkrecht zum Antrieb.', 'Wie viele Umdrehungen braucht die Schnecke für eine Umdrehung des Rads?', 'Aus der Drehung wird eine gerade Bewegung. Wie weit rückt die Stange je Umdrehung?', 'Dreht sich der Ring in dieselbe Richtung wie das kleine Rad?', 'Der äußere Ring steht fest. Welches Teil dreht sich als Abtrieb langsam mit?'][this.typ];
    return abs(this.phi) < .1 ? 'Drehe am Antrieb oder drücke auf den Knopf. Achte auf die roten Punkte.' : this.art === 1 ? 'Verfolge die hellen Marken auf dem Riemen: Läuft er über beide Scheiben gleich schnell?' : 'Wie oft muss sich der Antrieb drehen, bis der rote Punkt am Abtrieb wieder am Start ist?';
  }
  blick() { const nah = this.art === 3; return { mitte: this.welt(0, this.moment ? 1.2 : MITTE - .02, .04), w: this.ort.g, a: nah && this.typ < 2 ? .3 : .12, b: nah && this.typ < 2 ? .3 : .05, breite: 1.62, hoch: this.moment ? 1.36 : 1.16, von: .7, bis: 3 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum); this.gruppen = []; this.schild = tafelbild(g, raum, [1.44, .075], [0, MITTE - WAND.h / 2 + .05, .004], 1500); this.rad = new THREE.Group(); g.add(this.rad);
    this.ziehgriff(g, [WAND.b, WAND.h - .1, .1], [0, MITTE, .06], () => this.moment ? this.fest ? 'Loslassen' : 'Festhalten' : 'Am Antrieb drehen', { wenn: () => !this.motor, beginn: () => ({ w: null, phi: this.phi }), zieh: ([x, y], _, A) => { if (this.moment) return; const [X, Y] = this.antrieb, w = atan2(y - Y, x - X); if (A.w !== null) { let d = w - A.w; d -= TAU * round(d / TAU); const neu = this.phi + d; if (!(this.art === 3 && this.typ === 2 && abs(neu) * this.zs.r > .47)) this.phi = this.ziel = neu; } A.w = w; } }, () => this.leer(true));
    this.baueUm();
  }
  // Nach jeder Änderung der Räder wird nur der bewegte Teil neu gebaut
  baueUm() {
    this.nulle(); const W = this.W; if (!W || !this.innen) return; for (const h of this.gruppen) W.entferne(h); this.gruppen = []; this.dreher = []; this.lasten = []; this.riemen = null; this.zs = { r: .072 };
    const G = (fn, x, y, z = 0, ziel) => { const h = W.gruppe(fn, x, y, z, ziel); this.gruppen.push(h); return h; }, dreh = (h, w) => { this.dreher.push([h, w]); return h; }, Y = MITTE + (this.moment ? .12 : .03), schilder = [];
    const stirn = (s, farbe, z, zahn, m = M, b = .024) => { const r = teilkreis(zahn, m); s.dazu(farbe, stirnrad(zahn, m, b, { bohrung: .0095, speichen: r > .13 ? 5 : 0 }), 0, 0, z); s.zyl('vhell', .02, .006, 0, 0, z + b + .003, { ...tief, n: 28 }); marke(s, r - m * 2.3, z + b); };
    const ende = (x, z, links, nr) => { // Trommel mit Last an einer Welle
      dreh(G(s => { welle(s, z - .01, z + .022); trommel(s, z); }, x, Y), () => nr ? this.aus : this.phi); const faden = G(s => s.zyl('vhell', .0014, 1, 0, -.5, 0, { n: 8 }), x + (links ? -1 : 1) * TROMMEL, Y, z), last = G(s => { s.zyl('chrom', .003, .03, 0, -.013, 0, { n: 12 }); s.zyl(nr ? 'vcyan' : 'vgelb', 1, 1, 0, -.5, 0, { n: 40 }); }, x + (links ? -1 : 1) * TROMMEL, Y, z); this.lasten.push({ faden, last, links, nr }); };
    if (this.art === 0) {
      const z1 = ZAEHNE[this.a], z2 = ZAEHNE[this.b], zw = [0, 18, 24][this.dazu], r1 = teilkreis(z1, M), r2 = teilkreis(z2, M), a = zw ? abstand(z1, zw, M) + abstand(zw, z2, M) : abstand(z1, z2, M), x1 = (r1 - a - r2) / 2, x2 = x1 + a, xw = x1 + (zw ? abstand(z1, zw, M) : 0); this.antrieb = [x1, Y];
      dreh(G(s => { welle(s, 0, .062); stirn(s, 'vgelb', .014, z1); if (!this.moment) kurbel(s, .058); }, x1, Y), () => this.phi); if (zw) dreh(G(s => { welle(s, 0, .05); stirn(s, 'vgruen', .014, zw); }, xw, Y), () => eingriff(this.phi, z1, zw)); dreh(G(s => { welle(s, 0, .05); stirn(s, 'vcyan', .014, z2); }, x2, Y), () => zw ? eingriff(eingriff(this.phi, z1, zw), zw, z2) : eingriff(this.phi, z1, z2));
      if (this.moment) { ende(x1, .066, true, 0); ende(x2, .066, this.k < 0, 1); } schilder.push([x1, `Antrieb: ${z1} Zähne`, FARBEN.gelb], [x2, `Abtrieb: ${z2} Zähne`, FARBEN.cyan]); if (zw) schilder.push([xw, `${zw}`, FARBEN.gruen]);
    } else if (this.art === 1) {
      const R1 = DURCH[this.r1] / 200, R2 = DURCH[this.r2] / 200, x1 = (R1 - ACHSE - R2) / 2, x2 = x1 + ACHSE, P = riemenweg(R1, R2, ACHSE, this.kreuz), zR = .032; this.antrieb = [x1, Y];
      const scheibe = (s, f, R) => { s.zyl(f, R - .007, .02, 0, 0, zR, { ...tief, n: 64 }); for (const v of seiten) s.zyl(f, R + .004, .003, 0, 0, zR + v * .0115, { ...tief, n: 64 }); s.zyl('vhell', .02, .008, 0, 0, zR + .016, { ...tief, n: 28 }); marke(s, max(R * .74, R - .03), zR + .013); };
      dreh(G(s => { welle(s, 0, .066); scheibe(s, 'vgelb', R1); if (!this.moment) kurbel(s, .062); }, x1, Y), () => this.phi); dreh(G(s => { welle(s, 0, .055); scheibe(s, 'vcyan', R2); }, x2, Y), () => this.aus);
      G(s => s.dazu('schwarz', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(reihe(180).map(i => { const [x, y, z] = P.ort(i / 180 * P.L); return new THREE.Vector3(x, y, z * .009); }), true, 'centripetal'), 360, .0068, 10, true)), x1, Y, zR); const n = max(4, round(P.L / .22)); this.riemen = { P, R1, x1, Y, z: zR, L: P.L / n, marken: reihe(n).map(() => G(s => s.zyl('weiss', .0076, .016, 0, 0, 0, { rz: PI / 2, n: 14 }), x1, Y, zR)) };
      if (this.moment) { ende(x1, .07, true, 0); ende(x2, .07, this.k < 0, 1); } schilder.push([x1, `Antrieb: d = ${DURCH[this.r1]} cm`, FARBEN.gelb], [x2, `Abtrieb: d = ${DURCH[this.r2]} cm`, FARBEN.cyan]);
    } else if (this.art === 2) {
      const [z1, z2] = STUFE[this.s1], [z3, z4] = STUFE[this.s2], a1 = abstand(z1, z2, M), a2 = abstand(z3, z4, M), r = z => teilkreis(z, M), links = max(r(z1), r(z2) - a1), rechts = max(r(z4) + a2, r(z2)), x0 = (links + a1 - rechts) / 2, x1 = x0 - a1, x2 = x0 + a2, w2 = () => eingriff(this.phi, z1, z2); this.antrieb = [x1, Y];
      dreh(G(s => { welle(s, 0, .092); stirn(s, 'vgelb', .012, z1); if (!this.moment) kurbel(s, .088); }, x1, Y), () => this.phi); dreh(G(s => { welle(s, 0, .078); stirn(s, 'vgruen', .012, z2); stirn(s, 'vgruen', .046, z3); }, x0, Y), w2); dreh(G(s => { welle(s, 0, .08); stirn(s, 'vcyan', .046, z4); }, x2, Y), () => eingriff(w2(), z3, z4));
      if (this.moment) { ende(x1, .096, true, 0); ende(x2, .096, false, 1); } schilder.push([x1, `Antrieb: ${z1}`, FARBEN.gelb], [x0, `gleiche Welle: ${z2} und ${z3}`, FARBEN.gruen], [x2, `Abtrieb: ${z4}`, FARBEN.cyan]);
    } else this.baueArt3(G, dreh, schilder);
    this.schild.male((g, b, h) => { const w = schilder.map(([x, t, f]) => { g.font = '600 44px Arial, Helvetica, sans-serif'; return { x: (x / 1.44 + .5) * b, t, f, b: g.measureText(t).width }; }).sort((a, c) => a.x - c.x); let bis = 10; for (const q of w) { q.x = max(q.x, bis + q.b / 2); bis = q.x + q.b / 2 + 46; } let ab = b - 10; for (const q of [...w].reverse()) { q.x = min(q.x, ab - q.b / 2); ab = q.x - q.b / 2 - 46; } for (const q of w) schrift(g, q.t, q.x, h / 2, 44, q.f, 600); });
    this.zeige(); this.app.unruhe(1200);
  }
  baueArt3(G, dreh, schilder) { // fünf Getriebearten, jede für sich
    const t = this.typ, Y = MITTE + .03, m = .012, querY = h => { h.rotation.order = 'YXZ'; return h; }; if (t === 0) {
      const z1 = 18, z2 = 36, r1 = teilkreis(z1, m), r2 = teilkreis(z2, m), Z = .25, y = Y + .04; this.antrieb = [-.4, y]; G(s => s.kasten('vgrau', .04, .05, Z + .02, -.42, y, Z / 2).kasten('vgrau', .05, .04, Z + .02, 0, y - r1 - .1, Z / 2), 0, 0, 0);
      const A = G(s => { s.dazu('vgelb', kegelrad(z1, m, r2, .28, .0095)); s.zyl('chrom', .0095, .36, 0, 0, -r2 - .11, { ...tief, n: 22 }); marke(s, r1 * .7, -r2 - .0035); s.kasten('vhell', .115, .018, .008, .042, 0, -r2 - .29).zyl('schwarz', .011, .05, .085, 0, -r2 - .318, { ...tief, n: 20 }); }, 0, y, Z), B = G(s => { s.dazu('vcyan', kegelrad(z2, m, r1, .28, .0095)); s.zyl('chrom', .0095, .16, 0, 0, -r1 - .07, { ...tief, n: 22 }); s.zyl('vhell', .03, .02, 0, 0, -r1 + .02, { ...tief, n: 30 }); marke(s, r2 * .78, -r1 * .84); }, 0, y, Z);
      this.dreher.push([A, () => this.phi, 'x'], [B, () => PI - PI / z2 + (-PI / 2 - this.phi) * z1 / z2, 'y']); schilder.push([-.4, `Antrieb: ${z1} Zähne`, FARBEN.gelb], [.2, `Abtrieb: ${z2} Zähne`, FARBEN.cyan]);
    } else if (t === 1) {
      const z2 = 30, r2 = teilkreis(z2, m), rw = .042, Z = .09, yw = Y - .1 + r2 + rw, L = 6 * PI * m; this.antrieb = [-.42, yw]; G(s => { for (const v of seiten) s.kasten('vgrau', .03, .05, Z + .02, v * .2, yw, Z / 2); }, 0, 0, 0);
      const A = G(s => { s.dazu('vgelb', schnecke(rw, m, L)); s.zyl('vgelb', rw - 1.15 * m, L * .98, 0, 0, 0, { ...quer, n: 36 }).zyl('chrom', .0095, .72, -.1, 0, 0, { ...quer, n: 22 }).kasten('vhell', .008, .018, .115, -.452, 0, .042).zyl('schwarz', .011, .05, -.478, 0, .085, { ...quer, n: 20 }); }, 0, yw, Z), n = 6; dreh(G(s => { welle(s, 0, Z + .03); stirn3(s, 'vcyan', Z - .014, z2, m, .028); }, 0, Y - .1), () => PI / 2 - PI / z2 - (.5 - n / 2 - this.phi / TAU) * TAU / z2); this.dreher.push([A, () => this.phi, 'X']); schilder.push([-.4, 'Antrieb: Schnecke, 1 Gang', FARBEN.gelb], [.25, `Abtrieb: ${z2} Zähne`, FARBEN.cyan]);
    } else if (t === 2) {
      const z = 12, r = teilkreis(z, m), y = Y + .05; this.zs = { r, x: (r * PI / 2) % (PI * m) }; this.antrieb = [0, y]; dreh(G(s => { welle(s, 0, .06); stirn3(s, 'vgelb', .016, z, m, .026); kurbel(s, .056); }, 0, y), () => this.phi); G(s => { s.kasten('vgrau', 1.44, .012, .05, 0, -r - .054, .03); for (let i = -7; i <= 7; i++) s.kasten('weiss', .0016, i % 5 ? .012 : .022, .001, i * .1, -r - .075, .002); }, 0, y); this.zs.netz = G(s => { s.dazu('vcyan', zahnstange(13, m, .026, .046), 0, -r, .016); s.zyl('vrot', .0085, .003, 0, -r - .032, .0435, { ...tief, n: 20 }); }, 0, y); schilder.push([0, `Antrieb: ${z} Zähne, Teilkreis d = ${zahl(r * 200, 1)} cm`, FARBEN.gelb], [.5, 'Zahnstange', FARBEN.cyan]);
    } else if (t === 3) {
      const z1 = 18, z2 = 54, r1 = teilkreis(z1, MA), r2 = teilkreis(z2, MA), a = r2 - r1; this.antrieb = [a, Y]; dreh(G(s => { welle(s, 0, .012); s.dazu('vcyan', zahnring(z2, MA, .026, r2 + .034), 0, 0, .012); s.zyl('vblau', r2 + .032, .004, 0, 0, .01, { ...tief, n: 72 }); marke(s, r2 + .022, .038); }, 0, Y), () => innen(this.phi, z1, z2)); dreh(G(s => { welle(s, .012, .064); stirn3(s, 'vgelb', .013, z1, MA, .024); kurbel(s, .058); }, a, Y), () => this.phi); schilder.push([a, `Antrieb: ${z1} Zähne`, FARBEN.gelb], [-.2, `Abtrieb: Ring mit ${z2} Zähnen`, FARBEN.cyan]);
    } else {
      const zs = 18, zp = 18, zr = 54, a = abstand(zs, zp, MA), arm = () => this.phi * zs / (zs + zr), ri = teilkreis(zr, MA); this.antrieb = [0, Y]; G(s => { s.dazu('vgrau', zahnring(zr, MA, .026, ri + .034), 0, 0, .012); }, 0, Y).rotation.z = innen(eingriff(0, zs, zp), zp, zr); dreh(G(s => { welle(s, 0, .066); stirn3(s, 'vgelb', .013, zs, MA, .024); kurbel(s, .066, .06); }, 0, Y), () => this.phi);
      for (const j of reihe(3)) { const th = () => arm() + j * TAU / 3, P = G(s => { stirn3(s, 'vgruen', .013, zp, MA, .024); }, 0, Y); this.dreher.push([P, () => eingriff(this.phi, zs, zp, th()), 'z', () => [a * cos(th()), a * sin(th())]]); }
      dreh(G(s => { for (const j of reihe(3)) { const w = j * TAU / 3; s.dazu('vcyan', new THREE.BoxGeometry(a + .03, .03, .006), (a + .0) / 2 * cos(w), (a + .0) / 2 * sin(w), .047, 0, 0, w).zyl('vhell', .012, .01, a * cos(w), a * sin(w), .047, { ...tief, n: 24 }); } s.zyl('vcyan', .034, .006, 0, 0, .047, { ...tief, n: 36 }); marke(s, a * .62, .05); }, 0, Y), arm); schilder.push([-.35, `Antrieb: Sonne, ${zs} Zähne`, FARBEN.gelb], [.05, 'Abtrieb: Steg', FARBEN.cyan], [.45, `Ring fest: ${zr} Zähne`, '#AEB5AF']);
    }
  }
  zeige() {
    if (!this.dreher) return; for (const [h, w, achse = 'z', ort] of this.dreher) { const a = w(); if (achse === 'z') h.rotation.z = a; else if (achse === 'X') h.rotation.x = a; else { h.rotation.order = achse === 'x' ? 'YXZ' : 'XYZ'; achse === 'x' ? h.rotation.set(0, PI / 2, a) : h.rotation.set(-PI / 2, 0, a); } if (ort) { const [x, y] = ort(); h.position.x = x; h.position.y = MITTE + .03 + y; } }
    if (this.zs?.netz) this.zs.netz.position.x = this.phi * this.zs.r + this.zs.x; const R = this.riemen; if (R) R.marken.forEach((n, i) => { const s = this.phi * R.R1 + i * R.L, [x, y, z] = R.P.ort(s), [u, v] = R.P.ort(s + .004); n.position.set(R.x1 + x, R.Y + y, R.z + z * .009); n.rotation.z = atan2(v - y, u - x); });
    for (const { faden, last, links, nr } of this.lasten) { const F = nr ? this.F2 : this.F1, l = .36 + TROMMEL * (links ? 1 : -1) * (nr ? this.aus : this.phi), r = .016 + .0021 * F; faden.scale.y = max(.01, l); last.position.y = faden.position.y - l; last.visible = F > 0; this.formeLast(last, r); }
  }
  // Der Zylinder einer Last hat Einheitsmaße und wird auf ihre Größe gezogen, der Haken bleibt
  formeLast(last, r) { const n = last.children.find(n => { n.geometry.computeBoundingBox(); return n.geometry.boundingBox.max.x > .5; }); if (n) { n.scale.set(r, .05 + r * .9, r); n.position.y = -.026; } }
  aktualisiere(dt) {
    const offen = this.app.geraeteplatz.geraet === this; let bewegt = false;
    if (this.moment) {
      if (!this.fest) { const q = zug(this.F1, this.F2, this.k), m = .6 + (this.F1 + this.F2 * this.k ** 2) / 9.81, a = q / TROMMEL / m; this.om = q ? klemm(this.om + a * dt, -1.1, 1.1) : 0; const halt = min(WEIT, WEIT / max(1e-9, abs(this.k))), s = klemm(this.phi * TROMMEL + this.om * dt * .8, -halt, halt); if (abs(s) >= halt - 1e-9) { if (this.om) Ton.plopp(.5); this.om = 0; } bewegt = abs(s - this.phi * TROMMEL) > 1e-7; this.phi = this.ziel = s / TROMMEL; }
    } else if (this.motor) { let d = this.n / 60 * TAU * dt; if (this.art === 3 && this.typ === 2) { this.sinn ||= 1; if (abs(this.phi + this.sinn * d) * this.zs.r > .47) this.sinn *= -1; d *= this.sinn; } this.phi += d; this.ziel = this.phi; bewegt = true; }
    else if (abs(this.ziel - this.phi) > 1e-4) { const d = this.ziel - this.phi; this.phi = abs(d) < 3.2 * dt ? this.ziel : this.phi + sign(d) * 3.2 * dt; bewegt = true; }
    summen(bewegt && offen ? .014 : 0, this.art === 1 ? 90 : 130, 'getriebe'); this.zeige(); return bewegt;
  }
  raeumeEin() { summen(0, 0, 'getriebe'); this.nulle(); super.raeumeEin(); }
  geschlossen() { summen(0, 0, 'getriebe'); this.motor = false; this.ziel = this.phi; super.geschlossen(); }
}
const stirn3 = (s, farbe, z, zahn, m, b) => { const r = teilkreis(zahn, m); s.dazu(farbe, stirnrad(zahn, m, b, { bohrung: .0095, speichen: r > .13 ? 5 : 0 }), 0, 0, z); s.zyl('vhell', .02, .006, 0, 0, z + b + .003, { ...tief, n: 28 }); marke(s, r - m * 2.3, z + b); };
