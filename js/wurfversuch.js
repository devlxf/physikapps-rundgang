// Wurfgerät aus Schrank A314-1 (Foto 121608, Bauform LEYBOLD 336 56), mit der
// Tischklemme an der Vorderkante eines Rolltischs vorn in A314. Die Kugel startet im Drehpunkt des Rohrs,
// deshalb bleibt die Abschusshöhe bei jedem Winkel gleich.
// Erst waagerecht: Aus Abschusshöhe und Schussweite folgt die Geschwindigkeit. Dann senkrecht: Steigt die
// Kugel so hoch wie berechnet? Höhenschieber und den Deckel am Stativ (Foto von Hand) stellt man vorher ein: Trifft sie
// ihn, klackt und wackelt er. Eine Nahaufnahme hält fest, wie weit darunter sie umkehrt.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, kugel, bild, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz } from './bodenplatz.js';
import { werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { baueArt } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, random, log, round } = Math, g0 = 9.81, grad = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wurf.mjs benutzt)
export const H0 = .864, KUGEL = .005, V0 = [2.07, 3.05, 3.96], STREUUNG = .004; // Drehpunkt über dem Boden, Kugelradius, Geschwindigkeit je Spannstufe (hier bewusst nicht angezeigt)
export const weite = (v, w = 0, h = H0 - KUGEL) => v * cos(w) * (v * sin(w) + sqrt((v * sin(w)) ** 2 + 2 * g0 * h)) / g0;
export const steighoehe = v => H0 + v * v / 2 / g0;
// Ein Zeitschritt der Kugel. o: { platte: Unterseite der Platte oder null }; gibt zurück, was berührt wurde
export function fliege(k, dt, o) {
  k.x += k.vx * dt; k.z += k.vz * dt; k.y += k.vy * dt - g0 / 2 * dt * dt; k.vy -= g0 * dt; k.oben = max(k.oben, k.y);
  if (o.platte && k.vy > 0 && k.y + KUGEL > o.platte && abs(k.x) < .08) { k.y = o.platte - KUGEL; k.vy *= -.4; return 'platte'; }
  if (k.y < KUGEL && k.vy < 0) { const zu = (KUGEL - k.y) / -k.vy; k.x -= k.vx * zu; k.z -= k.vz * zu; k.y = KUGEL; k.vy *= -.42; k.vx *= .75; k.vz *= .75; if (k.vy < .25) { k.vy = 0; k.rollt = true; } return 'boden'; } return '';
}

// ---------------------------------------------------------------- Teile
const TISCH = [.8, .56], X0 = .34, Z0 = .305, BAHN = [.62, 2.98];     // Drehpunkt im Aufbau; Papierbahn auf dem Boden, x von und bis
const zufall = () => sqrt(-2 * log(1 - random())) * cos(2 * PI * random()) * STREUUNG;
neueMaterialien({
  deckelgrau: { color: '#8f9696', roughness: .6 }, deckelblau: { color: '#7fa3bd', roughness: .42 }, muffenblau: { color: '#4f86a8', roughness: .38, metalness: .25 },
  wurfwinkel: { map: () => leinwand(480, 480, (g, b, h) => { // Skala um den Drehpunkt; 4 px je mm, Drehpunkt bei (56, 72)
    g.fillStyle = '#b9bdbb'; g.fillRect(0, 0, b, h); g.strokeStyle = '#15181a'; g.lineWidth = 3; g.beginPath(); g.arc(56, 72, 250, 0, PI / 2); g.stroke();
    for (let i = 0; i <= 90; i += 2) { const a = PI / 2 - i * grad, r = i % 10 ? 264 : 282; g.lineWidth = i % 10 ? 2 : 4; strich(g, 56 + 250 * cos(a), 72 + 250 * sin(a), 56 + r * cos(a), 72 + r * sin(a)); if (i % 10 === 0) schrift(g, i, 56 + 312 * cos(a), 72 + 312 * sin(a), 30, '#15181a', 700); } schrift(g, '336 56', 398, 350, 22, '#15181a', 700);
  }), roughness: .5, metalness: .25 },
  hoehenskala: { map: () => leinwand(80, 4200, (g, b, h) => { g.fillStyle = '#fbf6e2'; g.fillRect(0, 0, b, h); g.fillStyle = '#17191b'; for (let i = 0; i <= 420; i++) { const y = h - i * 10; g.fillRect(0, y - 1, i % 20 ? i % 10 ? i % 2 ? 12 : 18 : 28 : 38, 2); if (i && i % 20 === 0) schrift(g, i / 2, 60, y + (i > 410 ? 14 : 0), 26, '#17191b', 700); } }), roughness: .6 },
  wurfband: { map: () => leinwand(2700, 60, (g, b, h) => { g.fillStyle = '#f7dc52'; g.fillRect(0, 0, b, h); g.fillStyle = '#1a1c1e'; for (let i = 0; i <= 270; i++) { const x = i * 10; g.fillRect(x - 1, 0, 2, i % 10 ? i % 5 ? 14 : 22 : 60); if (i && i % 10 === 0) schrift(g, i, x - 26, 40, 28, '#1a1c1e', 700); } }), roughness: .7 },
});
function platte(s) { // Winkelplatte, Schiene und Tischklemme; Nullpunkt ist der Drehpunkt
  const f = new THREE.Shape(); [[-.014, -.1], [.118, -.1], [.08, .018], [.044, .018], [.044, -.01], [.018, -.01], [.018, .018], [-.014, .018]].forEach((p, i) => f[i ? 'lineTo' : 'moveTo'](...p)); const l = new THREE.Path(); [[.034, -.092], [.034, -.079], [.064, -.079], [.064, -.092]].forEach((p, i) => l[i ? 'lineTo' : 'moveTo'](...p)); f.holes.push(l);
  s.dazu('alu', new THREE.ExtrudeGeometry(f, { depth: .004, bevelEnabled: false }), 0, 0, -.021).dazu('wurfwinkel', (() => { const g = new THREE.ShapeGeometry(f), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + .014) / .12, 1 - (.018 - p.getY(i)) / .12); return g; })(), 0, 0, -.0167);
  s.kasten('metall', .2, .012, .05, .078, -.106, -.045); for (const x of [0, .035, .07, .105]) s.zyl('schwarz', .003, .003, x, -.096, -.0165, { ...tief, n: 12 }); for (const [x, y] of [[.03, -.045], [.088, -.05]]) s.zyl('metall', .0045, .003, x, y, -.0162, { ...tief, n: 16 });
  // C-Klemme um die Tischkante, zwei Flügelschrauben
  s.kasten('hammer', .038, .03, .05, .158, -.088, -.04).kasten('hammer', .038, .125, .016, .158, -.15, -.006).kasten('hammer', .038, .018, .06, .158, -.205, -.036).zyl('metall', .005, .06, .158, -.185, -.05, { n: 14 }).zyl('metall', .014, .004, .158, -.154, -.05, { n: 20 }).kasten('messing', .034, .014, .004, .158, -.219, -.05).zyl('metall', .005, .03, .158, -.06, -.04, { n: 14 }).kasten('messing', .034, .014, .004, .158, -.044, -.04);
}
function rohr(s) { // waagerecht nach links; die Kugel sitzt bei x = 0
  const z = (m, r, a, b, y = 0, n = 24) => s.zyl(m, r, a - b, (a + b) / 2, y, 0, { ...quer, n }); s.kasten('alu', .042, .021, .019, -.026, 0, 0); z('chrom', .0092, -.047, -.112); z('schwarz', .0102, -.1, -.112); z('metall', .0118, -.112, -.13); z('chrom', .0108, -.13, -.158); z('metall', .0125, -.158, -.236); z('schwarz', .0128, -.226, -.23);
  z('metall', .003, -.006, -.158, -.031, 12); for (const x of [-.118, -.146]) z('metall', .0105, x, x - .012, -.031, 26); s.kasten('metall', .01, .052, .014, -.137, -.018, 0); s.rohr('metall', [[-.2, -.012, .004], [-.204, -.024, .006], [-.19, -.03, .006]], .0011, 6);
  s.zyl('schwarz', .0075, .008, 0, 0, .014, { ...tief, n: 20 }).kasten('schwarz', .0055, .05, .0022, 0, -.03, -.0135); // Zeiger rechtwinklig zum Rohr
}
MODELLE.wurfversuch = { baue: s => baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'), schatten: [.4] };

export class Wurfversuch extends Bodenplatz {
  titel = 'Wurfgerät: Schussweite und Steighöhe';
  wissen = '<li><b>Waagerechter Schuss</b> · Lies an der Lupe ab, wie weit die Kugel geflogen ist. Aus der Abschusshöhe folgt die Fallzeit, aus Weite und Fallzeit die Geschwindigkeit.</li><li><b>Mehrmals schießen</b> · Die Einschläge streuen um wenige Zentimeter. Nimm den Mittelwert.</li><li><b>Vorhersage</b> · Berechne aus der Geschwindigkeit, wie hoch die Kugel beim senkrechten Schuss steigt. Zähle die Abschusshöhe dazu und stelle Höhenschieber und Deckel ein. Erst dann abschießen.</li><li><b>Der Deckel</b> · Stellst du ihn auf die berechnete Höhe, kommt die Kugel gerade eben bis an ihn heran. Trifft sie ihn, hörst du es. Die Nahaufnahme zeigt den höchsten Punkt.</li><li><b>Schräger Wurf</b> · Bei welchem Winkel fliegt die Kugel am weitesten? Er ist kleiner als 45°, weil sie tiefer landet, als sie startet.</li><li><b>In echt</b> stehen alle hinter dem Gerät und tragen Schutzbrillen. Niemand greift vor das gespannte Rohr.</li><li>Die Luftreibung ist hier vernachlässigt.</li>';
  ort = { raum: 'A314', x: 3.95, z: 8.6, g: PI / 2, stellen: [0, .4, .95, 1.5, 2.05, 2.6].map(d => [d > .5 ? 4.25 : 3.95, 8.6 - d]), radius: .24, nachbarn: ['wasserwurf', 'wasserrakete', 'raketepult', 'riesenpendel', 'kletterseil', 'seil'], nur: 'Das Wurfgerät braucht die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Zwischen Tafel und Mittelgang steht etwas in der Flugbahn. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^Großes Wurfgerät/.test(t.n); this.richteEin(app, { name: 'Wurfgerät am Rolltisch', kurz: 'Wurfversuch', modell: 'wurfversuch', mass: [TISCH[0], .76, TISCH[1]], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['wurfgeraet']; this.beginne(); const steil = () => this.winkel >= 80;
    this.felder = [
      { art: 'regler', name: 'Rohrwinkel', min: 0, max: 90, stufe: 1, sprung: 5, lies: () => this.winkel, stelle: v => { const war = steil(); this.winkel = v; if (war !== steil()) this.app.geraeteplatz.passe(true); }, text: v => zahl(v) + '°', fest: () => !!this.k },
      { ...this.wahl('Federspannung', 'stufe_', ['I', 'II', 'III']), fest: () => this.gespannt },
      tasten(knopf(() => this.gespannt ? 'Abschießen' : 'Laden und spannen', () => this.weiter(), true, () => !!this.k)),
      { art: 'werte', liste: [['Abschusshöhe über dem Boden', () => zahl(H0 * 100, 1) + ' cm']] },
      { art: 'bild', name: 'Lupe über den Einschlägen am Maßband', b: 340, h: 118, zeichne: (g, b, h) => this.lupe(g, b, h), klick: x => { this.lup = klemm(this.lup + (x > 170 ? 1 : -1), 0, this.marken.length - 1); }, wenn: () => this.marken.length > 0 && !steil() },
      { ...tasten(knopf('Neues Papier', () => { this.marken = []; this.papier(); Ton.rutscht(); })), wenn: () => this.marken.length > 0 && !steil() },
      { ...this.regler('Höhenschieber über dem Boden', 'schieber', 88, 200, .5, 'cm', 1), wenn: steil }, { ...this.wahl('Deckel am Stativ', 'platte', ['weg', 'angebracht']), wenn: steil }, { ...this.regler('Deckel-Unterseite über dem Boden', 'plattenhoehe', 90, 200, .5, 'cm', 1), wenn: () => steil() && this.platte > 0 },
      { art: 'bild', name: 'Nahaufnahme von der Seite: Kugel und Deckel', b: 340, h: 168, zeichne: (g, b, h) => this.nahaufnahme(g, b, h), wenn: () => steil() && this.platte > 0 },
      this.wahl('Zeit', 'lupe_', ['normal', 'fünfmal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,04 s']),
    ];
  }
  beginne() { Object.assign(this, { winkel: 0, w: 0, stufe_: 0, gespannt: false, zug: 0, k: null, marken: [], lup: 0, schieber: 100, platte: 0, plattenhoehe: 120, lupe_: 0, serie: 0, bilder: [], uhr: 0, folge: '', nah: [], wackel: 0, seitTreffer: 9 }); }
  leer(an) { if (an && !this.k) this.weiter(); }
  geheHin() { this.app.steuerung.setze(this.ort.x + 2.7, this.ort.z - 1.3, PI / 2, -.05); this.app.unruhe(1500); }
  weiter() {
    if (!this.gespannt) { this.gespannt = true; this.folge = ''; this.k = null; Ton.riegel(); Ton.rad(); return; } const v = V0[this.stufe_] * (1 + zufall()), w = this.w + zufall() * .5; this.gespannt = false; this.bilder = []; this.nah = []; this.uhr = 0;
    this.k = { x: 0, y: H0, z: 0, vx: v * cos(w) + (w > 1.5 ? .05 + .02 * random() : 0), vy: v * sin(w), vz: zufall() * 3, oben: 0, t: 0, boden: 0, steil: this.winkel >= 80, rein: 0 }; Ton.riegel(); Ton.plopp(.7); this.app.unruhe(3000);
  }
  tipp() {
    if (this.k) return 'Achtung, die Kugel fliegt.'; if (this.gespannt) return this.winkel >= 80 && this.platte ? 'Der Deckel hängt. Bist du sicher mit deiner Rechnung?' : 'Gespannt. Greif jetzt nicht mehr vor das Rohr.';
    if (this.winkel >= 80) return { platte: 'Klack! Die Kugel schlägt gegen den Deckel. Sie wäre noch höher geflogen.', knapp: 'Kein Klack: Knapp unter dem Deckel kehrt die Kugel um. So genau war deine Rechnung!', luft: 'Die Kugel kehrt weit unter dem Deckel um. Prüfe deine Rechnung.' }[this.folge] || 'Berechne zuerst, wie hoch die Kugel kommt. Stelle danach Höhenschieber und Deckel ein.';
    return this.marken.length ? this.marken.length < 3 ? 'Schieße noch ein paar Mal mit derselben Spannung und miss jeden Einschlag.' : 'Tippe links oder rechts in die Lupe, um den nächsten Einschlag zu sehen.' : this.winkel ? 'Das Kohlepapier zeigt, wo die Kugel aufkommt.' : 'Das Maßband beginnt senkrecht unter der Kugel. Lade, spanne und schieße.';
  }
  blick() { const steil = this.winkel >= 80; return { mitte: steil ? this.welt(.45, 1.2, .3) : this.welt(1.3, .68, .3), w: this.t.ort.g, a: steil ? .12 : .05, b: steil ? .04 : .22, breite: steil ? 1.5 : 2.9, hoch: steil ? 2.1 : 1.5, von: .6, bis: 3.5 }; }
  lupe(g, b, h) { // Einschlag Nummer lup, 12 cm breit
    const m = this.marken[this.lup]; if (!m) return; const px = 28, x0 = m.x * 100 - 6, X = c => (c - x0) * px; g.fillStyle = '#f6f4ee'; g.fillRect(0, 0, b, h); g.fillStyle = '#f7dc52'; g.fillRect(0, 66, b, 38); g.fillStyle = '#15181a';
    for (let i = Math.ceil(x0 * 10); i <= (x0 + 12) * 10; i++) { g.fillRect(X(i / 10) - .5, 66, 1, i % 10 ? i % 5 ? 7 : 11 : 16); if (i % 10 === 0) schrift(g, i / 10, X(i / 10), 93, i % 50 ? 10.5 : 13.5, '#15181a', i % 50 ? 600 : 800); }
    this.marken.forEach((q, i) => { const x = X(q.x * 100), y = 34 + q.z * 100 * px; if (x < -9 || x > b + 9) return; g.fillStyle = i === this.lup ? 'rgba(30,30,40,.85)' : 'rgba(30,30,40,.35)'; g.beginPath(); g.arc(x, y, 4.2, 0, 2 * PI); g.fill(); if (i === this.lup) { g.strokeStyle = '#c33b2e'; g.lineWidth = 1; strich(g, x, y + 6, x, 66); } });
    schrift(g, `Einschlag ${this.lup + 1} von ${this.marken.length}`, 8, 10, 11.5, '#4a4e52', 600, 'left'); g.fillStyle = '#e5e2da'; g.fillRect(0, 104, b, 14); if (this.lup) schrift(g, '◀', 12, 111, 10); if (this.lup < this.marken.length - 1) schrift(g, '▶', b - 12, 111, 10);
  }

  nahaufnahme(g, b, h) { // 10 cm breit, der Deckel oben; die Kugelbilder liegen 5 ms auseinander
    const px = 30, y0 = 34, Y = y => y0 + (this.plattenhoehe / 100 - y) * 100 * px, X = x => 130 + x * 100 * px, r = KUGEL * 100 * px, v = this.wackel * Math.exp(-this.seitTreffer * 9) * sin(this.seitTreffer * 95) * 26; g.fillStyle = '#17222d'; g.fillRect(0, 0, b, h);
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; for (let i = 0; i <= 44; i++) { const y = y0 + i * px / 10; if (y > h) break; strich(g, b - (i % 10 ? i % 5 ? 12 : 18 : 30), y, b - 4, y); if (i && i % 10 === 0) schrift(g, i / 10 + ' cm', b - 50, y, 11, '#a9c3d4', 600); }
    g.save(); g.beginPath(); g.rect(0, 0, b, h); g.clip(); const hoch = this.nah.reduce((a, q) => !a || q[1] > a[1] ? q : a, null); for (const q of this.nah) { g.strokeStyle = 'rgba(255,164,70,.32)'; g.beginPath(); g.arc(X(q[0]), Y(q[1]), r, 0, 7); g.stroke(); }
    const rund = (x, y, a) => { const f = g.createRadialGradient(x - r * .35, y - r * .4, 1, x, y, r); f.addColorStop(0, `rgba(255,255,255,${a})`); f.addColorStop(.5, `rgba(176,186,194,${a})`); f.addColorStop(1, `rgba(70,78,86,${a})`); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    if (hoch && !this.k) { rund(X(hoch[0]), Y(hoch[1]), 1); g.setLineDash([4, 4]); g.strokeStyle = '#ffb35c'; strich(g, X(hoch[0]) + r + 4, Y(hoch[1]) - r, b - 34, Y(hoch[1]) - r); g.setLineDash([]); } if (this.k) rund(X(this.k.x), Y(this.k.y), 1); g.restore();
    g.fillStyle = '#8f9696'; g.fillRect(24, y0 - 20 - v, 212, 20); g.fillStyle = '#7fa3bd'; g.fillRect(24, y0 - 20 - v, 212, 5); g.fillStyle = '#4f86a8'; g.fillRect(108, 0, 44, y0 - 20 - v);
    schrift(g, this.k ? '' : hoch ? this.folge === 'platte' ? 'berührt' : 'höchster Punkt' : this.folge ? 'Die Kugel kam nicht bis ins Bild.' : 'Noch kein Schuss', 12, h - 13, 12, this.folge === 'platte' ? '#ffb35c' : '#dfe8ee', 600, 'left');
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; W.gruppe(platte, X0, H0, Z0); T.rohr = W.gruppe(rohr, X0, H0, Z0); T.kolben = W.gruppe(s => s.zyl('chrom', .004, .05, -.255, 0, 0, { ...quer, n: 14 }).zyl('metall', .008, .012, -.272, 0, 0, { ...quer, n: 18 }).zyl('chrom', .0032, .07, -.272, 0, 0, { n: 12 }), 0, 0, 0, T.rohr);
    T.kugel = W.gruppe(s => kugel(s, 'chrom', KUGEL, 0, 0, 0, 20)); T.bilder = reihe(40).map(() => { const n = W.gruppe(s => kugel(s, 'orange', KUGEL * .9, 0, 0, 0, 12)); n.visible = false; return n; });
    T.lot = W.gruppe(s => s.zyl('weiss', .0008, H0 - .06, 0, (H0 + .02) / 2, 0, { n: 6 }).zyl('messing', .0001, .04, 0, .03, 0, { r2: .008, n: 20 }), X0, 0, Z0 + .022);
    // Papierbahn mit Kohlepapier, daneben das Maßband; es beginnt senkrecht unter der Kugel
    const l = BAHN[1] - BAHN[0]; T.blatt = leinwand(2360, 220, () => {}); W.gruppe(s => { s.kasten('papier', l, .001, .22, (BAHN[0] + BAHN[1]) / 2, .0015, Z0); bild(s, 'wurfband', 2.7, .05, X0 + 1.35, .003, Z0 + .15, -PI / 2); }); const p = W.eben(new THREE.PlaneGeometry(l, .22), new THREE.MeshBasicMaterial({ map: T.blatt, transparent: true, depthWrite: false }), (BAHN[0] + BAHN[1]) / 2, .0034, Z0); p.rotation.x = -PI / 2;
    // Maßstab mit Höhenschieber und Stativ mit Platte für den senkrechten Schuss
    T.mass = W.gruppe(s => { s.kasten('kunstschwarz', .16, .02, .2, .15, .01, -.12).kasten('leistenholz', .034, 2.1, .01, .15, 1.05, -.1); bild(s, 'hoehenskala', .034, 2.1, .15, 1.05, -.0945); }, X0, 0, Z0); T.schieber = W.gruppe(s => s.kasten('rot', .05, .03, .018, .15, .018, -.1).kasten('rot', .16, .003, .004, .062, .0015, -.09), X0, 0, Z0);
    T.stativ = W.gruppe(s => { s.kasten('eisen', .3, .02, .05, .34, .01, -.05).kasten('eisen', .05, .02, .3, .34, .01, -.05).zyl('metall', .008, 2.1, .34, 1.06, -.05, { n: 18 }); }, X0, 0, Z0); T.platte = W.gruppe(s => { // Querstange in einer Muffe, daran das blaue Stück mit dem Deckel
      s.zyl('chrom', .006, .56, .19, .052, -.02, { ...quer, n: 20 }).kasten('muffenblau', .034, .05, .04, .34, .052, -.036).kasten('muffenblau', .05, .016, .02, .34, .083, -.036).zyl('metall', .004, .05, .372, .052, -.036, { ...quer, n: 12 }).zyl('metall', .004, .05, .34, .052, -.002, { ...tief, n: 12 }).kasten('metall', .034, .006, .004, .34, .052, .024);
    }, X0, 0, Z0); T.deckel = W.gruppe(s => s.kasten('deckelgrau', .2, .009, .14, 0, -.0475, .02).kasten('deckelblau', .2, .0035, .14, 0, -.0412, .02).kasten('muffenblau', .032, .034, .04, 0, -.0225, .008).kasten('muffenblau', .03, .036, .03, 0, 0, 0).zyl('metall', .005, .05, 0, .034, .008, { n: 16 }).zyl('metall', .0035, .046, .012, .01, .026, { rx: PI / 2, rz: .5, n: 12 }).zyl('rot', .008, .0006, .08, -.0523, .078, { n: 20 }), 0, .052, -.02, T.platte);
    this.griff(T.rohr, [.3, .07, .06], [-.14, -.01, 0], () => this.gespannt ? 'Abschießen' : 'Laden und spannen', () => { if (!this.k) this.weiter(); }); this.papier(); this.zeige();
  }
  papier() { const B = this.T?.blatt; if (!B) return; const g = B.image.getContext('2d'); g.clearRect(0, 0, 2360, 220); this.marken.forEach((m, i) => { const x = (X0 + m.x - BAHN[0]) * 1000, y = 110 + m.z * 1000; g.fillStyle = 'rgba(28,28,44,.8)'; g.beginPath(); g.arc(x, y, 5, 0, 2 * PI); g.fill(); g.strokeStyle = 'rgba(28,28,44,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 9, 0, 2 * PI); g.stroke(); schrift(g, i + 1, x + 16, y - 16, 20, '#6a6f76', 600); }); B.needsUpdate = true; }
  zeige() {
    const T = this.T; if (!T) return; const steil = this.winkel >= 80, q = this.k; T.rohr.rotation.z = this.w; T.kolben.position.x = -.045 * this.zug; T.lot.visible = this.w < .12; for (const n of [T.mass, T.schieber]) n.visible = steil; T.schieber.position.y = this.schieber / 100; T.stativ.visible = T.platte.visible = steil && this.platte > 0; T.platte.position.y = this.plattenhoehe / 100; T.deckel.rotation.x = this.wackel * Math.exp(-this.seitTreffer * 9) * sin(this.seitTreffer * 95);
    T.kugel.visible = !!q || this.gespannt; if (q) T.kugel.position.set(X0 + q.x, q.y, Z0 + q.z); else T.kugel.position.set(X0 + .003 * cos(this.w), H0 + .003 * sin(this.w), Z0); T.bilder.forEach((n, i) => { const p = this.bilder[i]; n.visible = !!p; if (p) n.position.set(X0 + p[0], p[1], Z0 + p[2]); });
  }
  aktualisiere(dt) {
    const d = this.winkel * grad - this.w, s = (this.gespannt ? (this.stufe_ + 1) / 3 : 0) - this.zug; this.w += klemm(d, -1.6 * dt, 1.6 * dt); this.zug += klemm(s, -14 * dt, 2.2 * dt); let bewegt = abs(d) > 1e-4 || abs(s) > 1e-4; const q = this.k;
    if (q) {
      bewegt = true; let rest = dt * (this.lupe_ ? .2 : 1); const steil = q.steil && this.platte ? this.plattenhoehe / 100 : null;
      while (rest > 0 && this.k) {
        const h = min(rest, .002); rest -= h; q.t += h; if (q.rollt) { q.x += q.vx * h; q.vx *= 1 - 1.6 * h; q.rein += h; if (q.rein > .8) this.ende(q); continue; } const was = fliege(q, h, { platte: steil }); if (steil && !q.boden && q.y > steil - .05 && q.t >= (q.bild ?? 0)) { this.nah.push([q.x, q.y]); q.bild = q.t + .005; }
        if (this.serie && q.t >= this.bilder.length * .04 && this.bilder.length < 40 && !q.boden) this.bilder.push([q.x, q.y, q.z]);
        if (was === 'platte') { q.traf = true; this.nah.push([q.x, q.y]); this.wackel = min(.05, .02 + .03 * abs(q.vy)); this.seitTreffer = 0; Ton.plopp(1.2); Ton.riegel(); Ton.glocke(.05); } if (was === 'boden') { Ton.plopp(max(.15, .8 - q.boden * .3)); if (!q.boden++) { const x = X0 + q.x; if (x > BAHN[0] && x < BAHN[1] && abs(q.z) < .1) { this.marken.push({ x: round(q.x * 1e4) / 1e4, z: q.z }); if (this.marken.length > 12) this.marken.shift(); this.lup = this.marken.length - 1; this.papier(); } } }
      }
    } if (this.seitTreffer < 1) { this.seitTreffer += dt; bewegt = true; } this.zeige(); return bewegt;
  }
  ende(q) { if (q.steil && this.platte) this.folge = q.traf ? 'platte' : this.plattenhoehe / 100 - q.oben - KUGEL < .035 ? 'knapp' : 'luft'; this.k = null; }
}
