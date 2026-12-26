// Balkenwaage vom Schrank in A314: Nullpunkt mit der Stellmutter einstellen, Körper gegen den Gewichtssatz wiegen,
// mit den Maßen die Dichte bestimmen. Mit ungleichen Armen hilft nur Vertauschen (Doppelwägung nach Gauß).
// Gewichte aus dem Schrank A315-3 (gewichte.js) lassen sich von Hand auf die Schalen stellen.
import * as THREE from 'three';
import { neueMaterialien, leinwand, mat, zufall } from './material.js';
import { Sammler, gruppe } from './bau.js';
import { MODELLE } from './modelle.js';
import { tief, bild, schrift, strich, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { schrankgriff, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, weich } from './versuchsaufbau.js';
import { SATZ, SP, satzkasten, satzteil, KOERPER, DICHTE, radius, hoehe } from './gewichte.js';
import * as lehr from './lehrmittel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, min, max, hypot } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_balkenwaage.mjs benutzt)
export const BW = { L: .145, lang: .1505, K: .012, J: .011, bremse: .75, mutter: 1.2e-4, anschlag: .2 }; // Arm, längerer Arm, rückstellendes Moment durch g, Trägheit des Balkens, Dämpfung, kg·m je mm Stellmutter, größte Neigung
export const arme = art => [BW.L, art ? BW.lang : BW.L];
// z = { w, v }: Neigung (rechts hoch zählt positiv) und Drehgeschwindigkeit; links, rechts in Gramm; mutter: Abweichung vom Nullpunkt in mm
export function schwinge(z, dt, links, rechts, mutter, art = 0) {
  const [a, b] = arme(art), J = BW.J + (links * a * a + rechts * b * b) / 1000 + .002, M = (links * a - rechts * b) / 1000 + BW.mutter * mutter; for (let t = 0; t < dt - 1e-9; t += .004) { const h = min(.004, dt - t); z.v += (9.81 * (M * cos(z.w) - BW.K * sin(z.w)) / J - 2 * BW.bremse * z.v) * h; z.w += z.v * h; if (abs(z.w) > BW.anschlag) { z.w = Math.sign(z.w) * BW.anschlag; z.v *= -.18; } } return z;
}
export const ruhelage = (links, rechts, mutter, art = 0) => { const [a, b] = arme(art); return klemme(Math.atan(((links * a - rechts * b) / 1000 + BW.mutter * mutter) / BW.K), -BW.anschlag, BW.anschlag); };
const klemme = (x, a, b) => max(a, min(b, x));
// verteilt Kreise mit den Radien r auf einer Schale vom Radius R; zurück kommen Orte [x, z] oder null, wenn kein Platz ist
export function verteile(radien, R) {
  const o = radien.map(() => null), folge = radien.map((r, i) => i).sort((a, b) => radien[b] - radien[a]), frei = (x, z, r) => o.every((p, j) => !p || Math.hypot(p[0] - x, p[1] - z) >= r + radien[j] + .0008);
  for (const i of folge) { const r = radien[i]; suche: for (let d = 0; d <= max(0, R - r) + 1e-9; d += .0025) for (let k = 0; k < (d ? 28 : 1); k++) { const w = .6 + k * 2 * Math.PI / 28, x = d * Math.cos(w), z = d * Math.sin(w); if (frei(x, z, r)) { o[i] = [x, z]; break suche; } } } return o;
}
// ---------------------------------------------------------------- Teile
const H = .368, TIEF = .28, SR = .062, XM = -.13, ZEIGER = .2, KX = .245, KZ = -.055, TX = .235, TZ = .1;       // Höhe des Balkens, Schalen, Mitte der Waage, Kasten, Tablett
neueMaterialien({
  bwskala: { map: () => leinwand(512, 200, (g, b, h) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, b, h); g.strokeStyle = '#16181b'; for (let i = -10; i <= 10; i++) { const x = b / 2 + i * 23.4; g.lineWidth = i % 5 ? 3 : 6; strich(g, x, 8, x, i % 5 ? 58 : 84); } for (const i of [-10, -5, 0, 5, 10]) schrift(g, '' + abs(i), b / 2 + i * 23.4, 124, 46, i ? '#16181b' : '#b3231c', 800); }), roughness: .5 }, bwstein: { color: '#7c7770', roughness: .95 },
});
const gestell = s => { s.kasten('eisen', .44, .014, .1, 0, .007, 0).zyl('eisen', .005, .38, 0, .19, 0, { n: 20 }).zyl('eisen', .014, .012, 0, .02, 0, { n: 28, r2: .008 }).kasten('eisen', .012, .034, .016, 0, H + .012, 0).kasten('eisen', .052, .022, .002, 0, H - ZEIGER - .012, .006); bild(s, 'bwskala', .05, .0195, 0, H - ZEIGER - .012, .0072); };
const balken = s => { s.kasten('eisen', .3, .007, .007, 0, 0, .012).kasten('eisen', .02, .014, .009, 0, 0, .012).zyl('gwstahl', .0025, .03, 0, 0, .006, { ...tief, n: 12 }).kasten('eisen', .0022, ZEIGER - .004, .0012, 0, -ZEIGER / 2, .0185).kasten('rot', .0012, .013, .001, 0, -ZEIGER - .002, .0185).zyl('metall', .0022, .03, .163, 0, .012, { rz: PI / 2, n: 12 }).zyl('metall', .0022, .03, -.163, 0, .012, { rz: PI / 2, n: 12 }); };
const gehaenge = s => { const u = -TIEF; s.rohr('eisen', [[-.055, u, 0], [-.055, u + .19, 0], [-.035, u + .235, 0], [0, u + .25, 0], [.035, u + .235, 0], [.055, u + .19, 0], [.055, u, 0]], .0016, 6).zyl('eisen', .0012, .034, 0, u + .265, 0, { n: 6 }).zyl('eisen', SR, .005, 0, u, 0, { n: 44 }).zyl('eisen', SR, .004, 0, u + .0045, 0, { n: 44, r2: SR + .002, offen: true }); };
const mutterteil = s => s.zyl('gwmessing', .0085, .007, 0, 0, 0, { rz: PI / 2, n: 24 }), PLATTE = -TIEF + .0027;
const stein = (() => { const r = zufall(11), G = new THREE.IcosahedronGeometry(.021, 3), P = G.attributes.position, m = new Map(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .09 * sin(x * 190 + 1) + .08 * sin(y * 230 + z * 120) + .05 * sin(z * 310); P.setXYZ(i, x * k * 1.05, y * k * .8, z * k * .9); } G.computeVertexNormals(); return G; })();
const WARE = [...Object.entries(KOERPER).map(([key, k]) => ({ key, ...k })), { key: 'stein', name: 'Stein', g: 0, mass: [], baue: s => s.dazu('bwstein', stein, 0, .0165, 0) }], PLATZ = [-.1, -.05, -.012, .02, .056, .098], GR = [.0258, .0286, .0062, .0147, .0157, .0225];
MODELLE.balkenwaage = { baue: s => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(XM, 0, 0)); gestell(s); s.basis = A; const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(KX, 0, KZ)); satzkasten(s, true, true); s.basis = B; s.kasten('chrom', .26, .002, .06, TX, .001, TZ); for (const v of seiten) s.kasten('chrom', .26, .005, .0015, TX, .0025, TZ + v * .03).kasten('chrom', .0015, .005, .06, TX + v * .13, .0025, TZ); }, schatten: [.3] };

export class Balkenwaage extends Messplatz {
  titel = 'Balkenwaage';
  wissen = `<li><b>Nullpunkt zuerst</b> · Die leere Waage steht schief. Verschiebe die Stellmutter, bis der Zeiger auf null steht.</li><li><b>Von groß nach klein</b> · Beginne mit dem größten Gewicht. Ist es zu schwer, nimm es wieder ab und versuche das nächste.</li><li><b>Masse, nicht Kraft</b> · Auf beiden Seiten zieht dieselbe Erde. Würde die Waage auf dem Mond dasselbe anzeigen? Und ein Kraftmesser?</li><li><b>Dichte</b> · Teile die Masse durch das Volumen und vergleiche: Aluminium 2,70 g/cm³, Eisen und Stahl 7,8 bis 7,9 g/cm³, Messing 8,4 g/cm³, Kupfer 8,96 g/cm³, Kork 0,2 bis 0,3 g/cm³.</li><li><b>Ungleiche Arme</b> · Wiege einmal links und einmal rechts. Beide Ergebnisse sind falsch, aber aus ihrem Produkt folgt die richtige Masse. Begründe das mit dem Hebelgesetz.</li><li><b>Empfindlichkeit</b> · Um wie viele Teilstriche wandert der Zeiger bei 1 g?</li><li>Die Massen der Gewichte im Schrank und die Empfindlichkeit dieser Waage sind angenommen.</li>`;
  constructor(app) {
    super(); this.richteEin(app, { name: 'Balkenwaage mit Gewichtssatz', kurz: 'Balkenwaage', modell: 'balkenwaage', mass: [.74, .4, .3], stamm: ['A314', 2.86, 3.1], teile: t => /^Gewichtssatz 0,1 g/.test(t.n), einzeln: () => false, leiste: [0, 0, 0] }); this.t.u = ['balkenwaage']; this.stein = Math.round(700 + Math.random() * 1500) / 10; this.schief = 10 + Math.random() * 3 - 1.5; this.beginne();
    const o = this.oben = new THREE.Group(), bau = (ziel, fn, x = 0, y = 0, z = 0) => { const s = new Sammler('A314'), n = new THREE.Group(); fn(s); s.fertig(n, q => mat(q, 'A314')); n.position.set(x, y, z); for (const c of n.children) c.raycast = () => {}; ziel.add(n); return n; }; o.position.set(6.14, 2.06, .38); gruppe(app.welt, 'A314').add(o); bau(o, gestell); bau(o, s => { balken(s); s.basis = new THREE.Matrix4().makeTranslation(.163, 0, .012); mutterteil(s); }, 0, H).rotation.z = -.1; for (const v of seiten) bau(o, gehaenge, v * BW.L * cos(.1), H - v * BW.L * sin(.1), .012);
    schrankgriff(this, [.46, .42, .16], [0, .21, 0], 'A314', 'Balkenwaage herunterholen', ['balkenwaage']);
    this.felder = [
      { art: 'regler', name: 'Stellmutter am Balken', min: 0, max: 20, stufe: .1, lies: () => this.mutter, stelle: v => { this.mutter = v; }, text: v => zahl(v, 1) + ' mm' }, this.wahl('Blick', 'nah', ['ganze Waage', 'auf den Zeiger'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'wahl', name: 'Körper auf die Schale', werte: WARE.map(k => k.name), lies: () => WARE.findIndex(k => k.key === this.ware), stelle: i => this.lege(WARE[i].key) }, { art: 'bild', name: 'Maße, mit dem Messschieber bestimmt', b: 340, h: 96, zeichne: (g, b, h) => this.masskarte(g, b, h), wenn: () => !!this.ware },
      { art: 'bild', name: 'Gewichtssatz: anklicken legt auf oder nimmt ab', b: 340, h: 112, zeichne: (g, b, h) => this.satzkarte(g, b, h), klick: (x, y) => { const i = this.chips().findIndex(([a, c, r]) => hypot(a - x, c - y) < r + 4); if (i >= 0) this.gewicht(i); } },
      tasten(knopf('Seiten vertauschen', () => this.tausche(), false, () => !this.last(0) && !this.last(1)), knopf('Alles abnehmen', () => this.raeumeAb(), false, () => !this.last(0) && !this.last(1))), this.wahl('Waage', 'art', ['gleich lange Arme', 'ungleiche Arme'], i => { this.art = i; }),
      tasten(knopf('Wägung eintragen', () => this.trageEin(), true, () => !this.ware || !this.last(this.gseite)), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)), { art: 'bild', name: 'Wägungen', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Körper', 84], ['liegt', 192], ['Gewichte / g', 282]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { this.gibZurueck(); Object.assign(this, { nah: 0, art: 0, mutter: 0, ware: '', gseite: 1, satz: SATZ.map(() => 0), lagen: SATZ.map(() => 0), wlage: WARE.map(() => 0), fremd: [], seite: {}, ziel: {}, liste: [], z: { w: -.1, v: 0 } }); this.ordne(); }
  stelleAuf(...w) { const r = super.stelleAuf(...w); this.oben.visible = false; this.app.unruhe(800); return r; }
  raeumeEin() { super.raeumeEin(); this.gibZurueck(); this.oben.visible = true; this.app.unruhe(800); }
  gibZurueck() { const l = this.fremd || []; this.fremd = []; for (const q of l) { q.h?.removeFromParent(); lehr.verwende([q.t], false); } }
  gramm(k) { return k.key === 'stein' ? this.stein : k.g; }
  last(i) { return (this.ware && this.gseite !== i ? this.gramm(WARE.find(k => k.key === this.ware)) : 0) + (this.gseite === i ? this.satz.reduce((m, an, j) => m + (an ? SATZ[j] : 0), 0) : 0) + this.fremd.reduce((m, q) => m + (q.i === i ? q.t.gramm : 0), 0); }
  ordne() { // Plätze auf den Schalen neu verteilen
    this.ort = [0, 1].map(i => { const l = []; if (this.ware && this.gseite !== i) { const j = WARE.findIndex(k => k.key === this.ware); l.push(['w' + j, GR[j]]); } if (this.gseite === i) this.satz.forEach((an, j) => an && l.push(['s' + j, SATZ[j] < 1 ? .0065 : radius(SATZ[j], 'knopf', DICHTE.messing)])); for (const q of this.fremd) if (q.i === i) l.push(['f' + this.fremd.indexOf(q), max(q.t.mass.x, q.t.mass.z) / 2]); const o = verteile(l.map(q => q[1]), SR - .001); return new Map(l.map(([k], n) => [k, o[n] || [0, 0, .06]])); });
  }
  stoss() { this.z.v += (Math.random() - .5) * .05; this.ordne(); this.app.unruhe(2500); }
  lege(key) { this.ware = this.ware === key ? '' : key; Ton.plopp(.3); this.stoss(); }
  gewicht(i) { this.satz[i] ^= 1; Ton.glocke(.012 + SATZ[i] / 8000); this.stoss(); }
  tausche() { this.gseite = 1 - this.gseite; for (const q of this.fremd) q.i = 1 - q.i; Ton.rutscht(); this.stoss(); }
  raeumeAb() { this.ware = ''; this.satz = SATZ.map(() => 0); this.gibZurueck(); Ton.rutscht(); this.stoss(); }
  trageEin() { if (abs(this.z.w) > .0062 || abs(this.z.v) > .006) { this.app.melde('Der Zeiger steht noch nicht ruhig auf null.', 4000); Ton.falsch(); return; } const k = WARE.find(k => k.key === this.ware); this.liste.push([k.name, this.gseite ? 'links' : 'rechts', zahl(this.last(this.gseite), 1)]); if (this.liste.length > 7) this.liste.shift(); Ton.riegel(); }
  leer(an) { if (an) this.tausche(); }
  // aus der Hand auf eine Schale (lehrmittel.js fragt hier nach)
  nimmt(t, p) { if (!t.gramm || !this.innen || this.t.ort === 'heim') return null; const x = this.innen.worldToLocal(p.clone()).x - XM; if (abs(x) > .22) return null; const i = +(x > 0); return { frei: true, text: () => `auf die ${i ? 'rechte' : 'linke'} Waagschale stellen`, tun: () => { lehr.verwende([t], true, true); const q = { t, i, u: 0 }; this.fremd.push(q); this.baueFremd(q); Ton.plopp(.5); this.stoss(); } }; }
  baueFremd(q) { const h = q.h = new THREE.Group(); this.G.add(h); this.W.gruppe(s => MODELLE[q.t.modell].baue(s, 0, {}), 0, 0, 0, h); this.griff(h, [q.t.mass.x, q.t.mass.y, q.t.mass.z], [0, q.t.mass.y / 2, 0], () => 'abnehmen · ' + q.t.n, () => { this.fremd.splice(this.fremd.indexOf(q), 1); this.app.melde(`${q.t.n}: steht wieder im Schrank in A315.`, 4000); const G = this.app.griffe, n = this.griffe.findIndex(m => m.parent === h); if (n >= 0) { const [m] = this.griffe.splice(n, 1), k = G.indexOf(m); if (k >= 0) G.splice(k, 1); } h.removeFromParent(); lehr.verwende([q.t], false); this.stoss(); }); if (this.app.geraeteplatz.geraet === this) this.meldeGriffe(true); }
  tipp() {
    const w = abs(this.z.w); if (!this.ware && !this.last(0) && !this.last(1)) return w > .006 ? 'Die leere Waage steht schief. Verschiebe die Stellmutter, bis der Zeiger auf null steht.' : 'Der Nullpunkt stimmt. Lege jetzt einen Körper auf.'; if (!this.last(this.gseite)) return 'Lege Gewichte auf die andere Schale. Beginne mit dem größten.';
    return abs(this.z.v) > .02 ? 'Warte, bis die Waage zur Ruhe kommt.' : w > .0062 ? (this.z.w > 0) === (this.gseite === 1) ? 'Die Gewichte sind noch zu leicht.' : 'Die Gewichte sind zu schwer. Nimm eines wieder ab.' : 'Der Zeiger steht auf null. Addiere die Gewichte und trage die Wägung ein.';
  }
  blick() { return this.nah ? { mitte: this.welt(XM, H - ZEIGER + .012, .01), w: this.t.ort.g, a: 0, b: .06, breite: .13, hoch: .1, von: .16, bis: 1.2 } : { mitte: this.welt(.0, .19, 0), w: this.t.ort.g, a: .06, b: .34, breite: .78, hoch: .46, von: .45, bis: 1.8 }; }
  chips() { return SATZ.map((g, i) => i < 7 ? [24 + [0, 46, 92, 138, 180, 218, 254][i] + 6, 34, [21, 21, 19, 17, 15, 15, 14][i]] : [30 + (i - 7) * 40, 86, 14]); }
  satzkarte(g, b, h) { g.fillStyle = '#4b2130'; g.fillRect(0, 0, b, h); this.chips().forEach(([x, y, r], i) => { const an = this.satz[i], blech = SATZ[i] < 1; g.beginPath(); blech ? g.rect(x - r * .8, y - r * .8, r * 1.6, r * 1.6) : g.arc(x, y, r, 0, 7); g.fillStyle = an ? '#f2c14e' : blech ? '#aeb4b8' : '#b48a3c'; g.fill(); if (an) { g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); } schrift(g, String(SATZ[i]).replace('.', ','), x, y, r > 16 ? 13 : 11.5, an ? '#1f1410' : '#2a1c10', 800); }); schrift(g, 'in g', b - 22, 34, 12, '#e9d9c0', 600); }
  masskarte(g, b, h) {
    const k = WARE.find(k => k.key === this.ware); g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, b, h); if (!k) return; g.fillStyle = '#c9ced2'; g.strokeStyle = '#3a4a56'; g.lineWidth = 1.6; const mm = v => zahl(v * 1000, 1) + ' mm';
    if (k.mass.length === 3) { const [a, c, d] = k.mass, f = 58 / max(c, .05), B = a * f, C = c * f, T = d * f * .35, x = 70 - B / 2, y = 82 - C; g.beginPath(); g.rect(x, y, B, C); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + T, y - T * .6); g.lineTo(x + B + T, y - T * .6); g.lineTo(x + B, y); g.moveTo(x + B + T, y - T * .6); g.lineTo(x + B + T, y + C - T * .6); g.lineTo(x + B, y + C); g.stroke(); ['Breite ' + mm(a), 'Höhe ' + mm(c), 'Tiefe ' + mm(d)].forEach((t, i) => schrift(g, t, 160, 24 + i * 24, 15, '#1f2a33', 600, 'left')); }
    else if (k.mass.length === 2) { const [d, c] = k.mass, f = 58 / max(c, .05), D = d * f, C = c * f, x = 70, y = 84 - C; g.beginPath(); g.rect(x - D / 2, y, D, C); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y, D / 2, D * .14, 0, 0, 7); g.fillStyle = '#e3e6e8'; g.fill(); g.stroke(); ['Durchmesser ' + mm(d), 'Höhe ' + mm(c)].forEach((t, i) => schrift(g, t, 160, 36 + i * 26, 15, '#1f2a33', 600, 'left')); }
    else ['Unregelmäßig geformt. Sein Volumen', 'bestimmt man im Überlaufgefäß.'].forEach((t, i) => schrift(g, t, 24, 38 + i * 24, 15, '#1f2a33', 600, 'left'));
  }
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; this.G = g; T.balken = new THREE.Group(); T.balken.position.set(XM, H, 0); g.add(T.balken); W.gruppe(balken, 0, 0, 0, T.balken); T.mutter = W.gruppe(mutterteil, .155, 0, .012, T.balken); T.schalen = [0, 1].map(() => W.gruppe(gehaenge, 0, 0, 0));
    T.satz = SATZ.map((q, i) => { const h = new THREE.Group(); g.add(h); W.gruppe(s => satzteil(s, q), 0, 0, 0, h); const r = q < 1 ? .008 : radius(q, 'knopf', DICHTE.messing), y = q < 1 ? .006 : hoehe(q, 'knopf', DICHTE.messing); this.griff(h, [max(.014, 2 * r), max(.012, y), max(.014, 2 * r)], [0, y / 2, 0], () => (this.satz[i] ? 'abnehmen · ' : 'auflegen · ') + String(q).replace('.', ',') + ' g', () => this.gewicht(i)); return h; });
    T.ware = WARE.map((q, i) => { const h = new THREE.Group(); g.add(h); W.gruppe(q.baue, 0, 0, 0, h); const y = q.mass.length ? q.mass[1] : .035; this.griff(h, [2 * max(.01, GR[i] * .8), y, 2 * max(.01, GR[i] * .8)], [0, y / 2, 0], () => (this.ware === q.key ? 'zurücklegen · ' : 'auflegen · ') + q.name, () => this.lege(q.key)); return h; });
    this.griff(g, [.09, .06, .05], [XM, H - ZEIGER, .01], () => this.nah ? 'ganze Waage zeigen' : 'Zeiger ansehen', () => { this.nah = +!this.nah; this.app.geraeteplatz.passe(true); }); for (const q of this.fremd) { q.u = 1; this.baueFremd(q); } this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const { w } = this.z, [a, b] = arme(this.art), S = [[-a, a], [b, b]].map(([x]) => [XM + x * cos(w), H + x * sin(w)]); T.balken.rotation.z = w; T.mutter.position.x = .153 + this.mutter * .001; T.schalen.forEach((h, i) => { h.position.set(...S[i], .012); });
    const setze = (h, key, u, x, y, z) => { const e = weich(u); let p = this.ziel[key]; for (const i of [0, 1]) { const o = this.ort[i].get(key); if (o) p = this.ziel[key] = [i, o]; } if (!p || !u) { delete this.seite[key]; h.position.set(x, y, z); return; } const [i, [ox, oz, hoch = 0]] = p, q = weich(this.seite[key] ??= i), X = S[0][0] + (S[1][0] - S[0][0]) * q + ox, Y = S[0][1] + (S[1][1] - S[0][1]) * q + PLATTE + hoch + .06 * sin(PI * q), Z = .012 + oz; h.position.set(x + (X - x) * e, y + (Y - y) * e + .16 * sin(PI * e), z + (Z - z) * e); };
    T.satz.forEach((h, i) => setze(h, 's' + i, this.lagen[i], KX + SP[i][0], .017, KZ + SP[i][1])); T.ware.forEach((h, i) => setze(h, 'w' + i, this.wlage[i], TX + PLATZ[i], .002, TZ)); this.fremd.forEach((q, i) => { if (q.h) { const o = this.ort[q.i].get('f' + i) || [0, 0]; q.h.position.set(S[q.i][0] + o[0], S[q.i][1] + PLATTE + (o[2] || 0) + (1 - weich(q.u)) * .06, .012 + o[1]); } });
  }
  aktualisiere(dt) {
    let regt = false; const geh = (l, i, an, v = 1.9) => { if (l[i] !== an) { l[i] = klemm(l[i] + Math.sign(an - l[i]) * dt * v, 0, 1); regt = true; } }; SATZ.forEach((_, i) => geh(this.lagen, i, this.satz[i])); WARE.forEach((k, i) => geh(this.wlage, i, +(this.ware === k.key))); for (const q of this.fremd) if (q.u < 1) { q.u = min(1, q.u + dt * 3); regt = true; }
    for (const k in this.seite) { const i = this.ziel[k][0]; if (this.seite[k] !== i) { this.seite[k] = klemm(this.seite[k] + Math.sign(i - this.seite[k]) * dt * 2, 0, 1); regt = true; } }
    const m = [0, 0]; for (const q of this.fremd) if (q.u >= 1) m[q.i] += q.t.gramm; this.satz.forEach((_, i) => { if (this.lagen[i] > .97 && this.seite['s' + i] === this.gseite) m[this.gseite] += SATZ[i]; }); WARE.forEach((k, i) => { if (this.wlage[i] > .97 && this.seite['w' + i] === 1 - this.gseite) m[1 - this.gseite] += this.gramm(k); }); const { w, v } = this.z; schwinge(this.z, min(dt, .12), m[0], m[1], this.mutter - this.schief, this.art); if (abs(this.z.w - w) > 1e-6 || abs(v) > 1e-5) regt = true; this.zeige(); return regt;
  }
}
