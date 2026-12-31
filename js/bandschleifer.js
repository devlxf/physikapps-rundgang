// Gleitreibung auf dem Bandschleifgerät (Schrank A314-3: Kabel und Gehörschutz, Gerät nach der eigenen Schemazeichnung):
// Das grüne Gerät liegt verkehrt herum auf dem Tisch, das rote Band läuft unter einem Klotz hindurch, ein Kraftmesser
// hält ihn fest. Die Kraft hängt nicht von der Bandgeschwindigkeit und nicht von der Auflagefläche ab.
import * as THREE from 'three';
import { neueMaterialien, leinwand, zufall } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, ring, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { kraftmesser, kmfeder, KM, hakenBei, stativfuss, doppelmuffe, lage } from './mechanikteile.js';
import { stelle } from './laborgeraete.js';
import { diagramm, kraftskala } from './diagramm.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, sin, cos, abs, max, min, ceil } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_bandschleifer.mjs benutzt)
export const BS = { stoff: [['Holz', .40, .52], ['Filz', .31, .37], ['Gummi', .74, .95]], flaeche: [44, 22, 15], daempf: 9 }; // Unterseite: Gleit- und Haftreibungszahl; Auflageflächen in cm²; Dämpfung in 1/s
// z = { x, v, f, haftet }: Auszug des Kraftmessers in m, Tempo des Klotzes mit dem Band, Federkraft; k: Federhärte in N/m
export function ziehe(z, dt, { band, m, stoff, k }) {
  const n = ceil(dt / .001), h = dt / n, [, mg, mh] = BS.stoff[stoff], N = m * g0;
  for (let i = 0; i < n; i++) {
    if (z.haftet) { if (abs(k * z.x) <= mh * N) { z.v = band; z.x += band * h; if (k * z.x > mh * N) z.haftet = false; } else z.haftet = false; if (z.x < 0) z.x = 0; }
    else { const r = band - z.v, R = mg * N * (r > 0 ? 1 : -1), a = (R - k * z.x) / m - BS.daempf * z.v; const v = z.v + a * h; if ((band - v) * r <= 0 && abs(k * z.x) <= mh * N) { z.v = band; z.haftet = true; } else z.v = v; z.x = max(0, z.x + z.v * h); if (z.x === 0 && z.v < 0) z.v = 0; }
  } z.f = k * z.x; return z;
}

// ---------------------------------------------------------------- Teile
const XM = -.17, BAND = { l: .26, r: .028, b: .078, y: .172 }, XS = .216, FADEN = .11, MESSER = [2, 5, 10], KL = [.08, .055, .0275], Q = BAND.l / .2; // Mitte des Geräts, Band: gerade Strecke, Rollen, Breite, Oberkante; Stativ; Faden; Klotz; Streckung des Gehäuses
// Die gerade Strecke ist so lang, dass der Klotz auf jeder Seite und bei jedem Ausschlag ganz auf dem Band steht: 8 cm Klotz + 8,3 cm Weg + Rand
const UM = 2 * BAND.l + 2 * PI * BAND.r;
neueMaterialien({
  bsgruen: { color: '#2c7a52', roughness: .42 }, bsdunkel: { color: '#202624', roughness: .55 }, bskabel: { color: '#e2621e', roughness: .5 }, bspolster: { color: '#17181b', roughness: .8 },
  bsband: { map: () => leinwand(1024, 256, (g, b, h) => { const r = zufall(21); g.fillStyle = '#a8332a'; g.fillRect(0, 0, b, h); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .5 ? `rgba(70,12,8,${r() * .4})` : `rgba(255,170,150,${r() * .3})`; g.fillRect(r() * b, r() * h, 1.6, 1.6); } g.save(); g.translate(500, 0); g.transform(1, 0, .35, 1, 0, 0); g.fillStyle = '#7c211b'; g.fillRect(0, 0, 9, h); g.restore(); }, { wiederholen: true }), roughness: .9 },
  bsholz: { color: '#d9b47c', roughness: .6 }, bsfilz: { color: '#6d7f8c', roughness: 1 }, bsgummi: { color: '#26272a', roughness: .8 },
});
function bandgeo() { // geschlossene Schleife, u läuft mit dem Band
  const p = [], { l, r } = BAND, n = 14; for (let i = 0; i <= n; i++) p.push([-l / 2 + l * i / n, r, 0, 1]); for (let i = 1; i <= 16; i++) { const w = i / 16 * PI; p.push([l / 2 + sin(w) * r, cos(w) * r, sin(w), cos(w)]); } for (let i = 1; i <= n; i++) p.push([l / 2 - l * i / n, -r, 0, -1]); for (let i = 1; i <= 16; i++) { const w = PI + i / 16 * PI; p.push([-l / 2 + sin(w) * r, cos(w) * r, sin(w), cos(w)]); }
  const P = [], N = [], T = [], I = []; let s = 0; p.forEach(([x, y, a, b], i) => { if (i) s += Math.hypot(x - p[i - 1][0], y - p[i - 1][1]); for (const v of [1, -1]) { P.push(x, y, v * BAND.b / 2); N.push(a, b, 0); T.push(s / UM * 2, v > 0 ? 0 : 1); } if (i) { const q = 2 * i; I.push(q - 2, q - 1 + 1, q - 1, q - 1, q, q + 1); } });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); G.setIndex(I); return G;
}
const auszug = (punkte, dick, rund = .004) => { const f = new THREE.Shape(); f.moveTo(...punkte[0]); f.splineThru(punkte.slice(1).concat([punkte[0]]).map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(f, { depth: dick - 2 * rund, bevelEnabled: true, bevelSize: rund, bevelThickness: rund, bevelSegments: 3, curveSegments: 40 }).translate(0, 0, -dick / 2 + rund); };
function gehaeuse(s) { // liegt auf dem Rücken: Band oben, Griffbügel und Knauf unten
  const y = BAND.y - BAND.r; s.dazu('bsgruen', auszug([[-.125, .05], [-.13, .1], [-.09, .137], [0, .141], [.09, .137], [.128, .104], [.11, .062], [.04, .043], [-.06, .04]].map(([x, y]) => [x * Q, y]), .1), XM, 0, 0); s.dazu('bsdunkel', auszug([[-.098, .044], [-.07, .012], [-.02, .008], [.03, .012], [.055, .036], [.04, .05], [.01, .03], [-.03, .026], [-.062, .03], [-.074, .052]], .032), XM, 0, 0); s.zyl('bsdunkel', .02, .036, XM + .105 * Q, .036, 0, { n: 30, r2: .016 });
  for (const v of seiten) { s.kasten('bsgruen', BAND.l + .02, .012, .004, XM, y + .002, v * .046).kasten('bsdunkel', .06, .03, .002, XM + .02, .088, v * .051); for (const i of reihe(7)) s.kasten('bsgruen', .0035, .024, .0026, XM - .002 + i * .0076, .088, v * .0514); s.zyl('metall', .006, .006, XM + BAND.l / 2, y, v * .047, { ...tief, n: 20 }).zyl('metall', .006, .006, XM - BAND.l / 2, y, v * .047, { ...tief, n: 20 }); } s.zyl('bsdunkel', .014, .012, XM - .07, .09, .054, { ...tief, n: 30 }); s.kasten('bsdunkel', .026, .012, .012, XM - .02, .012, .012);
  s.kasten('alu', BAND.l - .036, .012, .074, XM, BAND.y - .0072, 0); for (const v of seiten) s.kasten('leiste', .03, .03, .11, XM + v * .092 + .01, .015, -.004); // Schleifplatte unter dem Band, Holzklötze als Auflage
  s.rohr('bskabel', [[XM - .125 * Q, .07, 0], [XM - .195, .06, -.01], [XM - .215, .02, -.04], [XM - .2, .005, -.1], [XM - .1, .005, -.15], [XM + .02, .005, -.155], [XM + .06, .005, -.12], [XM - .02, .005, -.1], [XM - .12, .012, -.125], [XM - .1, .012, -.165], [XM + .05, .005, -.18], [XM + .16, .01, -.17], [XM + .2, .016, -.17]], .0042, 9);
  s.zyl('schwarz', .0155, .062, XM + .228, .0165, -.17, { ...quer, n: 26, r2: .013 }); // Kupplung des Verlängerungskabels
}
export function gehoerschutz(s) { // liegt auf der Seite: Bügel und zwei Kapseln
  const y = .026; ring(s, 'bsdunkel', .072, .0045, 0, y + .004, 0, PI / 2, 0, 0, PI); for (const v of seiten) { s.zyl('bsdunkel', .0035, .03, v * .072, y + .004, .014, { ...tief, n: 12 }); s.zyl('bsdunkel', .03, .018, v * .066, y + .004, .046, { ...quer, n: 36, r2: .034 }).zyl('bspolster', .033, .014, v * .05, y + .004, .046, { ...quer, n: 36 }).zyl('metall', .009, .002, v * .0765, y + .004, .046, { ...quer, n: 24 }); }
}
MODELLE.gehoerschutz = { baue: gehoerschutz, schatten: [.34] };
const roller = s => { s.zyl('metall', BAND.r - .0008, BAND.b - .004, 0, 0, 0, { ...tief, n: 40 }); for (const i of reihe(4)) s.kasten('bsdunkel', .005, .03, BAND.b, cos(i * PI / 2) * .012, sin(i * PI / 2) * .012, 0, 0, 0, i * PI / 2); };
const stativ = s => { stelle(s, XS, -.03, 0, s => stativfuss(s)); s.zyl('chrom', .006, .34, XS, .18, -.03, { n: 24 }); doppelmuffe(s, XS, ZUG, -.03); s.zyl('chrom', .0045, .07, XS, ZUG, .0, { ...tief, n: 18 }); }, ZUG = BAND.y + .021;
MODELLE.bandschleifplatz = { baue: s => { gehaeuse(s); stativ(s); }, schatten: [.3] };
const NEIGE = -.5;                                                 // die Skala ist zu den Zuschauern nach vorn oben gedreht
const ABLAGE = [-.02, .165];                                       // hier liegt der Gehörschutz, solange ihn niemand trägt

export class Bandschleifer extends Messplatz {
  titel = 'Reibung auf dem Bandschleifer';
  wissen = '<li><b>Geschwindigkeit</b> · Ändere nur das Tempo des Bands und lies jedes Mal die Kraft ab.</li><li><b>Auflagefläche</b> · Stelle den Klotz auf eine andere Seite. Die Masse bleibt gleich.</li><li><b>Masse</b> · Lege Gewichte auf und trage die Kraft über der Masse auf. Aus der Steigung bekommst du die Gleitreibungszahl.</li><li><b>Losreißen</b> · Beobachte den Zeiger genau in dem Moment, in dem das Band anläuft.</li><li>Das Gesetz geht auf Guillaume Amontons und Charles Augustin de Coulomb zurück. Es gilt für trockene, feste Oberflächen und nur näherungsweise.</li><li>In echt nur mit Gehörschutz, mit Schutzbrille und nur durch die Lehrkraft. Niemand greift in die Nähe des Bands.</li>';
  constructor(app) {
    super(); const mein = t => /Bandschleifgerät$/.test(t.n); this.richteEin(app, { name: 'Bandschleifer mit Kraftmesser', kurz: 'Bandschleifer', modell: 'bandschleifplatz', mass: [.88, .36, .5], stamm: ['A314', 5.25, 4.35], teile: mein, einzeln: mein, leiste: [XM + .25, .0255, -.17, 1] }); this.t.u = ['bandschleifer']; this.beginne();
    this.felder = [
      tasten(knopf(() => this.an ? 'Band anhalten' : 'Band einschalten', () => { this.an = !this.an; Ton.riegel(); }, true), knopf(() => this.schutz ? 'Gehörschutz absetzen' : 'Gehörschutz aufsetzen', () => { this.schutz = !this.schutz; Ton.plopp(.3); })),
      { art: 'regler', name: 'Tempo des Bands', min: .2, max: 2, stufe: .1, lies: () => this.tempo, stelle: v => { this.tempo = v; }, text: v => zahl(v, 1) + ' m/s' },
      this.regler('Klotz mit Gewichten', 'm', 200, 1000, 100, 'g'), this.wahl('Klotz steht auf', 'seite', BS.flaeche.map(f => f + ' cm²'), i => { this.seite = i; Ton.plopp(.4); }), this.wahl('Unterseite des Klotzes', 'stoff', BS.stoff.map(s => s[0]), i => { this.stoff = i; Ton.plopp(.4); }),
      this.wahl('Kraftmesser', 'km', MESSER.map(n => n + ' N'), i => { this.km = i; this.z = { x: 0, v: 0, f: 0, haftet: true }; }), { art: 'bild', name: 'Kraftmesser, vergrößert', b: 340, h: 84, zeichne: (g, b, h) => kraftskala(g, b, h, this.N, this.f, ['#8fc04c', '#8d3b2c', '#4c9a4a'][this.km]) },
      tasten(knopf('Messwert eintragen', () => { this.liste.push({ m: this.m, A: BS.flaeche[this.seite], v: this.tempo, F: this.f, s: this.stoff }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, false, () => !this.an || this.f > this.N), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['Unterseite', 48], ['m / g', 118], ['A / cm²', 178], ['v / (m/s)', 242], ['F / N', 306]], this.liste.map(q => [BS.stoff[q.s][0], zahl(q.m), zahl(q.A), zahl(q.v, 1), zahl(q.F, 2)])), wenn: () => this.liste.length > 0 },
      { ...this.wahl('Diagramm', 'bild_', ['F über v', 'F über A', 'F über m']), wenn: () => this.liste.length > 1 }, { art: 'bild', name: 'Diagramm der Messwerte', b: 340, h: 200, zeichne: (g, b, h) => this.plan(g, b, h), wenn: () => this.liste.length > 1 },
    ];
  }
  beginne() { Object.assign(this, { an: false, schutz: false, tempo: .6, m: 200, seite: 0, stoff: 0, km: 0, z: { x: 0, v: 0, f: 0, haftet: true }, f: 0, band: 0, weg: 0, liste: [], bild_: 0, zittern: 0, uhr: 0 }); }
  get N() { return MESSER[this.km]; }
  leer(an) { if (an) this.felder[0].liste[0].tun(); }
  geschlossen() { super.geschlossen(); this.an = false; summen(0, 60, 'schleifer'); }
  raeumeEin() { super.raeumeEin(); summen(0, 60, 'schleifer'); }
  plan(g, b, h) { const [k, tx, bis] = [['v', 'v in m/s', 2.2], ['A', 'A in cm²', 50], ['m', 'm in g', 1100]][this.bild_], F = max(1, ...this.liste.map(q => q.F)) * 1.25, farbe = ['#ffd05a', '#7fc4ff', '#ff8f6b']; diagramm(g, b, h, { x: [0, bis, tx], y: [0, F, 'F in N'], rand: [38, 18, 14, 30] }, BS.stoff.map((_, s) => ({ farbe: farbe[s], punkte: this.liste.filter(q => q.s === s).map(q => [q[k], q.F]) }))); }
  tipp() { return this.f > this.N ? 'Der Kraftmesser ist am Anschlag. Wähle einen größeren Messbereich.' : !this.laeuft && this.an ? 'Der Strom kommt gleich aus dem Deckenterminal.' : !this.an ? this.schutz ? 'Schalte das Band ein. Achte auf den Zeiger, wenn es anläuft.' : 'Das Gerät ist laut. Setze zuerst den Gehörschutz auf.' : this.liste.length < 3 ? 'Der Zeiger hat sich beruhigt. Trage ein und ändere dann nur eine einzige Größe.' : 'Sieh dir das Diagramm an. Von welcher Größe hängt die Kraft ab und von welcher nicht?'; }
  blick() { return { mitte: this.welt(.0, .14, 0), w: this.t.ort.g, a: .16, b: .34, breite: .82, hoch: .4, von: .4, bis: 1.8 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, y = BAND.y - BAND.r; T.band = W.gruppe(s => s.dazu('bsband', bandgeo(), 0, 0, 0), XM, y, 0); for (const n of T.band.children) n.material.side = THREE.DoubleSide; T.rollen = seiten.map(v => W.gruppe(roller, XM + v * BAND.l / 2, y, 0));
    T.klotz = new THREE.Group(); g.add(T.klotz); T.lagen = [0, 1, 2].map(i => { const [b, h, t] = [[KL[0], KL[2], KL[1]], [KL[0], KL[1], KL[2]], [KL[1], KL[0], KL[2]]][i], q = BS.stoff.map((st, j) => W.gruppe(s => { s.kasten('bsholz', b, h - .002, t, 0, h / 2 + .001, 0).kasten(['bsholz', 'bsfilz', 'bsgummi'][j], b, .002, t, 0, .001, 0); s.zyl('metall', .0028, .07, 0, h + .035, 0, { n: 14 }); ring(s, 'metall', .0035, .0009, b / 2 + .003, .021, 0); }, 0, 0, 0, T.klotz)); return { h, b, q }; });
    T.last = reihe(8).map(i => W.gruppe(s => s.zyl('alu', .021, .0085, 0, .00425, 0, { n: 40 }).zyl('schwarz', .0042, .0088, 0, .0044, 0, { n: 16 }), 0, 0, 0, T.klotz));
    T.messer = MESSER.map(N => { const G = new THREE.Group(); G.position.set(XS, ZUG, 0); G.rotation.order = 'ZYX'; G.rotation.set(0, NEIGE, -PI / 2); g.add(G); W.gruppe(s => kraftmesser(s, N, 0, 'huelse'), 0, 0, 0, G); const kolben = W.gruppe(s => kraftmesser(s, N, 0, 'kolben'), 0, 0, 0, G), f = W.gruppe(s => lage(s, [0, .028, 0], [0, 0, 0], q => kmfeder(q, N, 0)), 0, -.028, 0, G); return { G, kolben, f }; });
    T.schutz = W.gruppe(s => stelle(s, 0, 0, -.3, gehoerschutz), ABLAGE[0], 0, ABLAGE[1]); T.faden = W.gruppe(s => s.zyl('schnurweiss', .0008, 1, .5, 0, 0, { ...quer, n: 6 })); this.griff(g, [.34, .1, .1], [XM, .08, 0], () => this.an ? 'Band anhalten' : 'Band einschalten', () => this.felder[0].liste[0].tun()); this.griff(g, [.17, .06, .14], [ABLAGE[0], .03, ABLAGE[1] + .02], () => this.schutz ? 'Gehörschutz absetzen' : 'Gehörschutz aufsetzen', () => this.felder[0].liste[1].tun()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; T.schutz.visible = !this.schutz; const L = T.lagen[this.seite], x = min(1.04, this.z.x / KM.weg), haken = XS + hakenBei(1, x), bx = haken - FADEN - L.b / 2, ruck = this.band > .02 ? .0004 * sin(this.uhr * 190) : 0; T.klotz.position.set(bx, BAND.y + abs(ruck), 0);
    T.lagen.forEach((l, i) => l.q.forEach((n, j) => { n.visible = i === this.seite && j === this.stoff; })); const n = Math.round((this.m - 200) / 100); T.last.forEach((q, i) => { q.visible = i < n; q.position.y = L.h + .0003 + i * .0088; }); T.messer.forEach((q, i) => { q.G.visible = i === this.km; q.kolben.position.y = -KM.weg * x; q.f.scale.y = 1 + KM.weg * x / .017; }); const a = bx + L.b / 2 + .005; T.faden.position.set(a, ZUG, 0); T.faden.scale.x = max(.001, haken - a);
    for (const q of T.band.children) { const m = q.material.map; m.offset.x = (this.weg / UM * 2) % 1; m.offset.x < 0 && m.offset.x++; } for (const r of T.rollen) r.rotation.z = this.weg / BAND.r;
  }
  aktualisiere(dt) {
    this.uhr += dt; const soll = this.laeuft ? this.tempo : 0; this.band += klemm(soll - this.band, -3 * dt, 1.6 * dt); this.weg += this.band * dt; if (this.band > .001 || this.z.v) ziehe(this.z, dt, { band: this.band, m: this.m / 1000, stoff: this.stoff, k: this.N / KM.weg }); if (this.z.x > KM.weg * 1.08) { this.z.x = KM.weg * 1.08; this.z.v = 0; this.z.haftet = false; }
    const zit = this.band > .02 ? 1 + .006 * sin(this.uhr * 47) + .005 * sin(this.uhr * 71) : 1; this.f += (this.z.x * this.N / KM.weg * zit - this.f) * min(1, dt * 14); const laut = this.band > .02 && this.app.geraeteplatz.geraet === this ? (this.schutz ? .02 : .13) * (.6 + .3 * this.band) : 0; summen(laut, 70 + 55 * this.band, 'schleifer'); this.zeige(); return this.band > .001 || abs(this.z.v) > 1e-4;
  }
}
