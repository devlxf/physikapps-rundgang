// Großer Flaschenzug vorn am Pult in A314: zwei lange Stativstangen mit Querstange, gelbe Rollen, davor die Last.
// Mit einer bis vier Rollen; wie viele Seilstücke tragen, zählt man selbst. Rollenreihen untereinander, damit man jedes
// Seilstück einzeln sieht. Gerechnet wird ohne Reibung; der untere Block wiegt 150 g.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, bild, quer, tief, ring, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { zugmesser, scheibenrad, lage } from './mechanikteile.js';
import { gewicht, groesse, hoehe } from './gewichte.js';
import { gestell, tischstange, muffe, HINTER } from './grossstativ.js';
import { kraftskala } from './diagramm.js';
import { Strahl } from './strahl.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, round } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_grossflaschenzug.mjs benutzt)
export const GF = { block: .15, oben: 1.93, unten: 1.02, R: .042, r: .029, ab: .083, zug: 38 * PI / 180, frei: .2 }; // Masse des unteren Blocks, Höhen der Rollenmitten, Halbmesser groß und klein, Abstand im Block, Zugrichtung gegen das Lot, freies Seil am Anfang
export const zugkraft = (n, m) => (m + (n > 1 ? GF.block : 0)) * g0 / n;      // n Rollen heißt hier auch: n tragende Seilstücke
export const hub = (n, s) => s / n;                                          // so weit steigt die Last bei s Metern Seilweg
export const weitest = n => min(1, .62 * n);
// Weg der Schnur als Punktfolge vom festen Ende bis zum Ablauf an der oberen Rolle; y: Mitte der großen unteren Rolle
export function weg(n, y) {
  const { oben: O, R, r, ab } = GF, o = O - ab, u = y + ab, p = [], gerade = (x, Y) => p.push([x, Y]), bogen = (X, Y, q, von, bis, k = 10) => { for (let i = 0; i <= k; i++) { const w = von + (bis - von) * i / k; p.push([X + q * cos(w), Y + q * sin(w)]); } };
  if (n === 1) gerade(R, y - .02); else if (n === 2) { gerade(-.012, O - R - .032); bogen(0, y, R, PI, 2 * PI); } else if (n === 3) { gerade(.012, y + R + .03); bogen(0, o, r, 0, PI); bogen(0, y, R, PI, 2 * PI); } else { gerade(-.012, o - r - .03); bogen(0, u, r, PI, 2 * PI); bogen(0, o, r, 0, PI); bogen(0, y, R, PI, 2 * PI); }
  bogen(0, O, R, 0, PI - GF.zug, 14); return p; // oben herum nach links, dann schräg nach unten zum Kraftmesser
}

// ---------------------------------------------------------------- Teile
const G = gestell([3.24, 7.235], [1.66, 7.235], [[0, 1], [0, 1]]), LX = .17, NULL_ = .9; // Maßstab: Abstand von der Last, Höhe der Nullmarke
neueMaterialien({
  zugschnur: { color: '#c7332b', roughness: .8 }, zugmarke: { color: '#f4f4ee', roughness: .7 }, zugstab: { map: () => leinwand(110, 2000, (g, b, h) => { g.fillStyle = '#e2c289'; g.fillRect(0, 0, b, h); g.fillStyle = '#231c15'; for (let i = 0; i <= 200; i++) { const y = h - i * 10; g.fillRect(0, y - 1, i % 10 ? i % 2 ? 14 : 24 : 44, i % 10 ? 1.6 : 3.4); } for (let i = 5; i < 100; i += 5) schrift(g, i, 76, h - i * 20, i % 10 ? 30 : 42, i % 10 ? '#4b3f30' : '#a51f1a', 700); }), roughness: .6 },
  zugzahl3: { map: () => leinwand(256, 128, (g, b, h) => { g.clearRect(0, 0, b, h); schrift(g, '3 kg', b / 2, h / 2, 74, '#e9ecec', 800); }), transparent: true, depthWrite: false }, zugzahl4: { map: () => leinwand(256, 128, (g, b, h) => { g.clearRect(0, 0, b, h); schrift(g, '4 kg', b / 2, h / 2, 74, '#e9ecec', 800); }), transparent: true, depthWrite: false }, zugzahl5: { map: () => leinwand(256, 128, (g, b, h) => { g.clearRect(0, 0, b, h); schrift(g, '5 kg', b / 2, h / 2, 74, '#e9ecec', 800); }), transparent: true, depthWrite: false },
});
const block = (s, radien, haken) => { // Bügel aus Blech um eine oder zwei Rollen untereinander; haken: +1 oben, -1 unten, ys: Mitten der Rollen
  const ys = radien.map(([y]) => y), o = max(...ys) + .056, u = min(...ys) - .056; for (const v of seiten) s.kasten('edelstahl', .013, o - u, .0016, 0, (o + u) / 2, v * .0105); for (const y of [o, u]) s.kasten('edelstahl', .013, .0025, .0225, 0, y, 0); for (const [y, R] of radien) { s.zyl('metall', .0038, .026, 0, y, 0, { ...tief, n: 16 }); lage(s, [0, y, 0], [0, 0, 0], q => scheibenrad(q, R, 0, .011)); }
  ring(s, 'metall', .009, .0019, 0, haken > 0 ? o + .009 : u - .009, 0); ring(s, 'metall', .005, .0014, 0, haken > 0 ? u - .005 : o + .005, 0);
};
const gewichte = [1, 2, 3, 4, 5], last = (s, m) => { const g = m * 1000, H = hoehe(g, 'taille'), r = groesse(g) * .075, A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(0, -H - r * 2.45, 0)); gewicht(s, g, { farbe: 'gwblau' }); const k = groesse(g); if (m > 2) s.dazu('zugzahl' + m, new THREE.CylinderGeometry(.177 * k + .0004, .207 * k + .0004, .16 * k, 12, 1, true, -.75, 1.5), 0, .27 * k, 0); s.basis = A; };
MODELLE.flaschenzugpult = { baue: s => { for (const v of seiten) s.kasten('muffengrau', .03, .034, .03, v * G.S / 2, 2.08, -HINTER); s.kasten('metall', .001, .001, .001, 0, 2.08, HINTER + .015); }, schatten: [0] };

export class Grossflaschenzug extends Bodenplatz {
  titel = 'Flaschenzug am Pult';
  wissen = '<li><b>Tragende Seilstücke</b> · Zähle, an wie vielen Seilstücken der untere Block hängt. Vergleiche mit der Kraft.</li><li><b>Seilweg und Hubhöhe</b> · Ziehe mit der Maus am Kraftmesser oder am Holzgriff und lies am Maßstab ab, wie weit die Last steigt. Auf dem Seil ist alle 10 cm eine Marke.</li><li><b>Goldene Regel</b> · Berechne auf beiden Seiten Kraft mal Weg. Was fällt auf?</li><li><b>Unterer Block</b> · Er wiegt 150 g und wird mit angehoben. Bei leichten Lasten merkt man das.</li><li>Mit einer Rolle ändert sich nur die Richtung der Kraft. Reibung ist hier nicht eingerechnet, in Wirklichkeit braucht man beim Ziehen etwas mehr Kraft.</li>';
  ort = { raum: 'A314', x: G.x, z: G.z, g: G.g, pult: true, stellen: [], radius: .2, nachbarn: ['seilpult', 'raketepult'], nur: 'Der große Flaschenzug wird am Pult in A314 festgeklemmt. Baue ihn dort auf.', voll: 'Vor dem Pult ist gerade kein Platz.' };
  constructor(app) {
    super(); const dabei = t => t.bogen?.bild === '120720' && (t.platz === 8 || t.platz === 10); /* ein Satz Rollen und ein Satz Tischklemmen, der Rest bleibt im Schrank */ this.richteEin(app, { name: 'Großer Flaschenzug am Pult', kurz: 'Flaschenzug am Pult', modell: 'flaschenzugpult', mass: [.5, 2.1, .3], teile: t => t.n === 'Tischklemmen', einzeln: dabei, leiste: [0, 0, 0] }); this.t.griffmass = [.5, 1.1, .3]; this.t.u = ['grossflaschenzug']; this.beginne();
    this.felder = [
      this.wahl('Aufbau', 'i', ['1 Rolle', '2 Rollen', '3 Rollen', '4 Rollen'], i => { this.i = i; this.soll = this.s = 0; Ton.riegel(); this.app.unruhe(900); }), this.regler('Last', 'm', 1, 5, 1, 'kg'),
      { art: 'regler', name: 'Seil ziehen', min: 0, max: 100, stufe: 5, sprung: 5, lies: () => round(this.soll * 100), stelle: v => { this.soll = min(weitest(this.n), v / 100); }, text: v => zahl(v) + ' cm' },
      { art: 'bild', name: 'Kraftmesser am Seil', b: 340, h: 76, zeichne: (g, b, h) => kraftskala(g, b, h, this.N, this.F, { 20: '#e0762c', 100: '#2f62b0' }[this.N]) },
      { art: 'bild', name: 'Maßstab neben der Last', b: 340, h: 116, zeichne: (g, b, h) => this.stabbild(g, b, h) }, this.wahl('Blick', 'sicht', ['ganzer Versuch', 'Rollen', 'Last und Maßstab'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Messwert eintragen', () => { const N = this.N, st = N === 20 ? .25 : 1; this.liste.push([this.n, zahl(this.m), zahl(round(this.F / st) * st, N === 20 ? 1 : 0), zahl(this.s * 100), zahl(this.stand * 100, 1)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, true, () => abs(this.s - this.soll) > .002), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Rollen', 34], ['m / kg', 96], ['F / N', 158], ['Seil / cm', 226], ['Stab / cm', 300]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { i: 1, m: 2, s: 0, soll: 0, sicht: 0, liste: [] }); }
  get n() { return this.i + 1; }
  get F() { return zugkraft(this.n, this.m); }
  get N() { return this.F <= 20 ? 20 : 100; }
  get y() { return GF.unten + hub(this.n, this.s); }
  get zeigt() { return this.y - .056 - .018; }                       // Höhe des Zeigers unter dem Block
  get stand() { return this.zeigt - NULL_; }
  geheHin() { this.app.steuerung.setze(3.9, 5.2, PI + .5, -.02); this.app.unruhe(1500); }
  tipp() { const n = this.n; return n === 1 ? 'Eine feste Rolle: Vergleiche die Kraft mit der Gewichtskraft der Last.' : this.soll < .01 ? 'Lies Kraft und Maßstab ab. Ziehe dann mit der Maus am Kraftmesser und lies beides noch einmal ab.' : 'Teile den Seilweg durch die Strecke, um die die Last gestiegen ist. Passt das zur Zahl der tragenden Seilstücke?'; }
  blick() { const w = this.t.ort.g; if (this.sicht === 1) return { mitte: this.welt(-.04, 1.84, 0), w, a: .1, b: .02, breite: .5, hoch: .5, von: .6, bis: 1.6 }; if (this.sicht === 2) return { mitte: this.welt(.07, this.y - .02, 0), w, a: .05, b: .03, breite: .5, hoch: .5, von: .5, bis: 1.6 }; return { mitte: this.welt(-.12, 1.44, 0), w, a: .12, b: .04, breite: 1.75, hoch: 1.55, von: 1.4, bis: 3 }; }
  stabbild(g, b, h) { // Ausschnitt um den Zeiger, liegend gezeichnet: nach rechts heißt nach oben
    const c = this.stand * 100, K = 24, X = b / 2; g.fillStyle = '#e2c289'; g.fillRect(0, 0, b, h); g.fillStyle = '#231c15'; for (let i = Math.ceil((c - 8) * 2); i <= (c + 8) * 2; i++) { if (i < 0 || i > 200) continue; const x = X + (i / 2 - c) * K; g.fillRect(x - .8, 0, 1.6, i % 2 ? 14 : i % 10 ? 24 : 36); if (i % 2 === 0) schrift(g, i / 2, x, i % 10 ? 40 : 52, i % 10 ? 13 : 19, i % 10 ? '#4b3f30' : '#a51f1a', 700); }
    g.fillStyle = '#c4261c'; g.beginPath(); g.moveTo(X, 66); g.lineTo(X - 9, h); g.lineTo(X + 9, h); g.fill(); g.fillRect(X - .7, 0, 1.4, 70); schrift(g, 'cm', b - 18, h - 14, 13, '#231c15', 700);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, S = G.S, { oben: O, R, r, ab } = GF; W.gruppe(s => { seiten.forEach((v, i) => tischstange(s, v * S / 2, G.zu[i], 2.12, .77)); for (const v of seiten) muffe(s, v * S / 2, 2.08, 0); s.zyl('edelstahl', .0065, S + .12, 0, 2.08, -HINTER + .02, { ...quer, n: 20 }); s.kasten('muffengrau', .024, .03, .05, 0, 2.08, -.008); ring(s, 'metall', .009, .002, 0, 2.058, 0, 0, PI / 2); s.zyl('metall', .0022, .05, 0, 2.026, 0, { n: 10 });
      s.kasten('holzhell', .034, 1.0, .006, LX, NULL_ + .5, -.006); bild(s, 'zugstab', .033, 1.0, LX, NULL_ + .5, -.0026); s.kasten('muffengrau', .024, .03, .044, LX, 2.08, -.014).zyl('metall', .003, .2, LX, 1.98, -.008, { n: 12 }); });
    T.oben = [0, 1].map(i => W.gruppe(s => block(s, i ? [[O, R], [O - ab, r]] : [[O, R]], 1), 0, 0, 0)); T.unten = new THREE.Group(); g.add(T.unten); T.block = [0, 1].map(i => W.gruppe(s => block(s, i ? [[0, R], [ab, r]] : [[0, R]], -1), 0, 0, 0, T.unten)); T.zeiger = W.gruppe(s => s.kasten('rot', LX - .034, .0022, .0022, (LX - .012) / 2 - .004, 0, .004).dazu('rot', new THREE.ConeGeometry(.0045, .016, 4), LX - .02, 0, .004, 0, 0, -PI / 2), 0, -.074, 0, T.unten);
    T.last = new THREE.Group(); g.add(T.last); T.gewichte = gewichte.map(m => W.gruppe(s => last(s, m), 0, 0, 0, T.last)); T.seil = [1, 2, 3, 4].map(n => new Strahl(k, g, raum, weg(n, 1).length + 3, 7, 'zugschnur~')); T.zug = zugmesser(W, g, [20, 100]); T.marken = Array.from({ length: 12 }, () => W.gruppe(s => s.zyl('zugmarke', .0036, .009, 0, 0, 0, { n: 12 }), 0, 0, 0)); T.griff = W.gruppe(s => s.zyl('holzhell', .013, .11, 0, .012, 0, { ...quer, n: 22 }).rohr('zugschnur', [[-.03, .012, 0], [0, -.012, 0], [.03, .012, 0]], .0016, 6), 0, 0, 0);
    this.griff(T.last, [.2, .26, .2], [0, -.1, 0], () => 'andere Last anhängen', () => { this.m = this.m % 5 + 1; Ton.riegel(); }); for (const [n, m, o] of [[T.griff, [.18, .1, .14], [0, 0, 0]], [T.zug.G, [.08, .2, .08], [0, -.09, 0]]]) this.ziehgriff(n, m, o, () => this.soll < weitest(this.n) - .01 ? 'am Kraftmesser ziehen' : 'Last wieder ablassen', { entlang: [-sin(GF.zug), -cos(GF.zug), 0], beginn: () => this.soll, zieh: (d, s0) => { this.soll = klemm(s0 + d, 0, weitest(this.n)); this.hand = true; }, lass: () => { this.soll = round(this.soll * 100) / 100; this.hand = false; } }, () => { this.soll = this.soll < weitest(this.n) - .01 ? min(weitest(this.n), this.soll + .1) : 0; Ton.rutscht(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const n = this.n, y = this.y, w = GF.zug, d = [-sin(w), -cos(w)]; T.oben.forEach((q, i) => { q.visible = +(n > 2) === i; }); T.block.forEach((q, i) => { q.visible = n > 1 && +(n > 3) === i; }); T.unten.position.y = y; T.last.position.set(n > 1 ? 0 : GF.R, n > 1 ? y - .072 : y - .02, 0); T.zeiger.position.x = n > 1 ? 0 : GF.R * .3; T.gewichte.forEach((q, i) => { q.visible = i === this.m - 1; });
    const p = weg(n, y), [x0, y0] = p.at(-1), l = GF.frei + this.s, ende = [x0 + d[0] * l, y0 + d[1] * l], dick = .0026; T.seil.forEach((q, i) => { if (i !== n - 1) { q.aus(); return; } q.lege([...p, ...[1, 2, 3].map(j => [x0 + d[0] * l * j / 3, y0 + d[1] * l * j / 3])].map(([a, b]) => [a, b, 0]), () => dick); });
    const E = T.zug.stelle(this.N, this.F, ende, ...d); T.griff.position.set(E[0] + d[0] * .02, E[1] + d[1] * .02, 0); T.griff.rotation.z = Math.atan2(d[0], -d[1]); T.marken.forEach((q, i) => { const a = .1 * i + .04; q.visible = a < l - .004; q.position.set(ende[0] - d[0] * a, ende[1] - d[1] * a, 0); q.rotation.z = Math.atan2(-d[0], d[1]); });
  }
  aktualisiere(dt) { this.soll = min(this.soll, weitest(this.n)); const e = this.soll - this.s; const v = this.hand ? 2.4 : .6; this.s += klemm(e, -dt * v, dt * v); this.zeige(); return abs(e) > 1e-4; }
}
