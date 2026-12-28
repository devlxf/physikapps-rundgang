// Affenschuss: Die große Sperrholzplatte vom Schrank in A314. Oben klemmt ein Hebel eine Karte mit Affe oder Zielscheibe fest,
// aber nur solange ein Gummiband an ihm zieht. Am anderen Ende des Bandes hängt ein Dartpfeil. Lässt man ihn los, ist das Band
// schlaff, und die Karte fällt im selben Augenblick, in dem der Pfeil losfliegt.
// Höhe der Platte nach Angabe (1,50 m), Klemme nach einem ähnlichen Gerät. Gummiband, Pfeil und Tempo sind angenommen. Die kurze
// Zeit, in der das Band den Pfeil beschleunigt, ist vernachlässigt, ebenso die Luft. Statt einer Hand hält eine Klammer den Pfeil.
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { Sammler } from './bau.js';
import { quer, tief, bild, schrift, strich, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, schrankgriff } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { doppelmuffe, stativfuss } from './mechanikteile.js';
import { stelle } from './laborgeraete.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, atan2, hypot, max, min, abs, log, sqrt, random, floor } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_affenschuss.mjs benutzt)
export const AF = { mitte: 1.22, unten: .175, w: 22, halt: .1, karte: [.26, .34], brett: [.56, 1.5, .014], streu: .0015 }; // Kartenmitte hängend und am Boden; Tempo je Meter Dehnung in 1/s; ab dieser Dehnung hält die Klemme
export const tempo = dehnung => AF.w * dehnung;
export const kartenhoehe = (t, faellt = true) => faellt ? Math.max(AF.unten, AF.mitte - 9.81 / 2 * t * t) : AF.mitte;
export const pfeilort = (q, t) => ({ x: q.v * Math.cos(q.a) * t, y: q.h + q.v * Math.sin(q.a) * t - 9.81 / 2 * t * t });   // q: { h, a, v } Starthöhe, Winkel nach oben, Tempo
export const zielwinkel = (h, d, ueber = 0) => Math.atan2(AF.mitte + ueber - h, d);
export function auftreffen(q, d, faellt = true) { // Flugzeit bis zur Platte, Höhe des Pfeils, Abstand von der Kartenmitte
  const t = d / (q.v * Math.cos(q.a)), y = pfeilort(q, t).y; return { t, y, ab: y - kartenhoehe(t, faellt), boden: y < .01 };
}

// ---------------------------------------------------------------- Teile
const XB = 1.25, [KB, KH] = AF.karte, [BB, BH, BT] = AF.brett, GELENK = 1.415, FARN = .03; // Vorderseite der Platte im Aufbau; Drehachse des Hebels
const folge = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export function maleAffe(g, b, h) { // eigene Zeichnung: Affe am Ast, auf dem Bauch ein Zielpunkt genau in der Mitte der Karte
  const k = b / 260, X = x => x * k, Y = y => y * k, oval = (x, y, r, q, f, w = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(X(x), Y(y), X(r), Y(q), w, 0, 7); g.fill(); }, zug = (p, d, f) => { g.strokeStyle = f; g.lineWidth = X(d); g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); };
  g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, b, h); const F = '#a4502a', D = '#7a3719', H = '#e9b98a'; zug([[20, 40], [120, 30], [242, 44]], 15, '#5c4327'); zug([[60, 36], [36, 14]], 8, '#5c4327'); for (const [x, y, w] of [[30, 12, .6], [216, 30, -.5], [238, 28, .4]]) oval(x, y, 15, 7, '#5f9a45', w);
  zug([[182, 210], [214, 238], [216, 276], [192, 288], [184, 268]], 9, D); zug([[92, 132], [56, 96], [62, 42]], 23, F); zug([[168, 132], [204, 96], [198, 46]], 23, F); for (const [x, y] of [[62, 38], [198, 42]]) oval(x, y, 15, 12, H); // Schwanz, Arme, Hände am Ast
  zug([[104, 226], [76, 262], [92, 304]], 25, F); zug([[156, 226], [184, 262], [168, 304]], 25, F); for (const [x, w] of [[86, -.2], [174, .2]]) oval(x, 312, 22, 11, H, w); oval(130, 184, 56, 66, F); oval(130, 178, 39, 46, H);
  for (const v of [-1, 1]) { oval(130 + v * 46, 84, 14, 16, F); oval(130 + v * 46, 84, 8, 10, H); } oval(130, 82, 46, 42, F); oval(130, 92, 34, 30, H); for (const v of [-1, 1]) { oval(130 + v * 14, 77, 10, 12, H); oval(130 + v * 13, 78, 5.4, 7, '#1f1713'); oval(130 + v * 13 + 1.6, 75.5, 1.7, 2, '#fff'); oval(130 + v * 4, 94, 1.8, 2.4, D); } g.strokeStyle = D; g.lineWidth = X(2.6); g.beginPath(); g.arc(X(130), Y(96), X(15), .35, PI - .35); g.stroke();
  for (const [r, f] of [[26, '#cf2f2a'], [18, '#fbfaf5'], [10, '#cf2f2a']]) oval(130, 170, r, r, f); schrift(g, '+', X(130), Y(170.6), X(13), '#fff', 800);
}
function maleScheibe(g, b, h) { const k = b / 260; g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, b, h); ['#2b2f35', '#f7f5ee', '#2f6fb3', '#f7f5ee', '#cf2f2a'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(b / 2, h / 2, (122 - i * 24) * k, 0, 7); g.fill(); g.strokeStyle = '#1c1f24'; g.lineWidth = 1.4 * k; g.stroke(); }); schrift(g, '+', b / 2, h / 2 + k, 18 * k, '#fff', 800); }
const MALE = [maleAffe, maleScheibe];
neueMaterialien({
  affenbrett: { map: () => leinwand(560, 1500, (g, b, h) => {
    const z = folge(11); g.fillStyle = '#d7b27c'; g.fillRect(0, 0, b, h); for (let i = 0; i < 150; i++) { const x = z() * b, a = 4 + z() * 26, p = z() * 7; g.strokeStyle = `rgba(${130 + z() * 40 | 0},${86 + z() * 30 | 0},40,${.06 + z() * .16})`; g.lineWidth = .8 + z() * 3; g.beginPath(); for (let y = 0; y <= h; y += 30) g[y ? 'lineTo' : 'moveTo'](x + a * sin(y / 330 + p) + a * .3 * sin(y / 90 + p * 2), y); g.stroke(); }
    for (const [x, y] of [[150, 1130], [430, 640], [380, 1360]]) for (let r = 30; r > 2; r -= 5) { g.strokeStyle = 'rgba(110,66,26,.3)'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y, r * .7, r * 1.9, .06, 0, 7); g.stroke(); }
    for (let i = 0; i < 34; i++) { const x = 280 + (z() - .5) * 190, y = 460 + z() * 560; g.fillStyle = 'rgba(58,34,14,.75)'; g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); } // Einstiche früherer Jahre
    g.strokeStyle = '#33251a'; for (let i = 0; i <= 150; i++) { const y = h - i * 10, l = i % 10 ? i % 5 ? 14 : 22 : 34; g.lineWidth = i % 10 ? 1.5 : 2.8; strich(g, 0, y, l, y); if (i % 10 === 0 && i && i < 150) schrift(g, i, 58, y, 25, '#33251a', 700); } schrift(g, 'cm', 58, 34, 22, '#33251a', 600);
  }), roughness: .72 },
  affenband: { map: () => leinwand(2500, 50, (g, b, h) => { g.fillStyle = '#f2cf3a'; g.fillRect(0, 0, b, h); g.strokeStyle = '#1d1a10'; for (let i = 0; i <= 250; i++) { const x = b - i * 10; g.lineWidth = i % 10 ? 1.2 : 2.6; strich(g, x, 0, x, i % 10 ? i % 5 ? 9 : 14 : 20); if (i % 10 === 0 && i && i < 250) schrift(g, i, x, 34, 22, i % 100 ? '#1d1a10' : '#b3231c', 700); } }), roughness: .6 },
  sperrkante: { color: '#b98e56', roughness: .8 }, affenkarte: { map: () => leinwand(520, 680, (g, b, h) => maleAffe(g, b, h)), roughness: .75 }, scheibenkarte: { map: () => leinwand(520, 680, (g, b, h) => maleScheibe(g, b, h)), roughness: .75 },
  pappe: { color: '#efece2', roughness: .85 }, gummiband: { color: '#c79a5a', roughness: .8 }, dartgruen: { color: '#1fa67e', roughness: .5, side: THREE.DoubleSide }, dartlinie: { color: '#ff4a36', roughness: .5, emissive: '#8c1408', emissiveIntensity: .7 }, fallstab: { color: '#2fbf62', roughness: .5, emissive: '#0c5a26', emissiveIntensity: .7 }, geisterkarte: { color: '#f4f1e6', roughness: .8, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide },
});
const KARTEN = ['affenkarte', 'scheibenkarte'];
// Karte mit Lasche nach oben, Mitte im Ursprung, Bildseite nach -x
const karte = (s, art) => { s.kasten('pappe', .002, KH, KB, 0, 0, 0).kasten('pappe', .002, .125, .036, 0, KH / 2 + .06, 0); bild(s, KARTEN[art], KB, KH, -.0014, 0, 0, 0, -PI / 2); };
function brettteil(s) { // Platte steht auf y = 0, Vorderseite bei x = 0, dahinter nach +x
  s.kasten('sperrkante', BT, BH, BB, BT / 2 + .0004, BH / 2, 0); bild(s, 'affenbrett', BB, BH, 0, BH / 2, 0, 0, -PI / 2);
  s.kasten('metall', .003, .075, .1, -.0018, GELENK, 0); for (const v of seiten) { s.kasten('metall', .034, .04, .004, -.018, GELENK, v * .024).zyl('messing', .0042, .004, -.0045, GELENK + .027, v * .038, { ...quer, n: 14 }).zyl('messing', .0042, .004, -.0045, GELENK - .027, v * .038, { ...quer, n: 14 }).zyl('chrom', .0065, .006, -FARN, GELENK, v * .031, { ...tief, n: 6 }); } s.zyl('chrom', .003, .07, -FARN, GELENK, 0, { ...tief, n: 16 });
}
const hebel = s => { s.kasten('gwalu', .004, .27, .02, 0, -.06, 0).kasten('schwarz', .02, .014, .022, .012, .062, 0).zyl('chrom', .0035, .008, 0, .062, 0, { ...quer, n: 14 }).zyl('chrom', .0045, .026, 0, 0, 0, { ...tief, n: 18 }).dazu('chrom', new THREE.TorusGeometry(.006, .0014, 8, 20), -.005, -.193, 0); }; // Ursprung in der Drehachse, unten die Öse für das Gummiband
export function dart(s, x = 0, y = 0, z = 0) { // Spitze bei x, Schaft nach hinten (-x)
  s.zyl('chrom', .0002, .03, x - .015, y, z, { rz: -PI / 2, r2: .0011, n: 10 }).zyl('chrom', .0011, .032, x - .016, y, z, { rz: PI / 2, r2: .0002, n: 10 }).zyl('messing', .0034, .05, x - .056, y, z, { ...quer, n: 20 }).zyl('messing', .0034, .008, x - .031, y, z, { rz: PI / 2, r2: .0012, n: 18 }); for (const i of reihe(7)) s.zyl('schwarz', .0036, .0014, x - .04 - i * .005, y, z, { ...quer, n: 20 }); s.zyl('schwarz', .0022, .04, x - .1, y, z, { ...quer, n: 14 });
  for (const i of reihe(4)) { const f = new THREE.Shape([[0, 0], [-.012, .017], [-.034, .017], [-.03, 0]].map(q => new THREE.Vector2(...q))); s.dazu('dartgruen', new THREE.ShapeGeometry(f).rotateX(i * PI / 2 + PI / 4), x - .104, y, z); }
}
MODELLE.affenplatte = { baue: s => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, -1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1)).setPosition(-BH / 2, BT, 0)); brettteil(s); const B = s.basis; s.basis = B.clone().multiply(new THREE.Matrix4().makeTranslation(-FARN, GELENK, 0)); hebel(s); s.basis = B; s.basis = A; }, schatten: [.3] };
MODELLE.affenplatz = { baue: s => bild(s, 'affenband', 2.5, .05, 0, .0016, 0, -PI / 2), schatten: [0] }; // Maßband am Boden, Null an der Platte; alles andere bewegt sich oder steht in baueTeile

const NEIGUNG = .12, OESE = [XB - FARN - .006, GELENK - .199]; // so weit klappt der Hebel auf, wenn nichts mehr zieht; Öse bei gespanntem Band
export class Affenschuss extends Bodenplatz {
  titel = 'Affenschuss: Trifft der Pfeil den fallenden Affen?';
  wissen = '<li><b>Was hält die Karte?</b> · Das gespannte Gummiband zieht am Hebel, und der klemmt die Karte fest. Lässt du den Pfeil los, ist das Band schlaff. Karte und Pfeil starten also im selben Augenblick.</li><li><b>Zwei Bewegungen auf einmal</b> · Der Pfeil fliegt schräg nach oben. Zugleich fällt er unter seine Ziellinie. Schalte das Serienbild mit den Fallstrecken ein und vergleiche sie mit denen der Karte.</li><li><b>Verändere immer nur eines</b> · Tempo, Entfernung oder Höhe des Pfeils: Wovon hängt es ab, ob er die Mitte trifft?</li><li><b>Gegenprobe</b> · Klebe die Karte fest. Wo steckt der Pfeil jetzt?</li><li><b>Fallstrecke messen</b> · An der Skala der Platte kannst du ablesen, wie tief die Karte nach jeder Zwanzigstelsekunde ist.</li><li><b>In echt</b>: Dartpfeile sind spitz. Niemand steht vor der Platte oder daneben, und geschossen wird erst auf Ansage.</li><li>Vernachlässigt sind die Luft und die kurze Zeit, in der das Band den Pfeil beschleunigt.</li>';
  ort = { raum: 'A314', x: 5.45, z: 8.65, g: PI, stellen: [6.8, 6.2, 5.6, 5.0, 4.4, 4.05].map(x => [x, 8.65]), radius: .28, nachbarn: ['kugelwagen', 'gartenbahn', 'wurf', 'kugelwurf', 'gummipfeil', 'wasserwurf', 'wasserrakete', 'induktion', 'galilei'], nur: 'Der Affenschuss braucht die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Vorn an der Tafel steht etwas in der Schussbahn. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); this.richteEin(app, { name: 'Affenschuss mit Sperrholzplatte und Dartpfeil', kurz: 'Affenschuss', modell: 'affenplatz', mass: [2.5, .05, .1], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.u = ['affenschuss']; this.beginne();
    { const s = new Sammler('A314'), h = this.oben = new THREE.Group(); MODELLE.affenplatte.baue(s); s.fertig(h, n => mat(n, 'A314')); h.position.set(2.3, 2.0615, .3); for (const n of h.children) n.raycast = () => {}; app.welt.add(h); schrankgriff(this, [1.52, .12, .6], [0, .02, 0], 'A314', 'Sperrholzplatte: Versuch „Affenschuss“ aufbauen', ['affenschuss']); }
    const fliegt = () => this.lage === 'fliegt';
    this.felder = [
      tasten(knopf(() => this.lage === 'bereit' ? 'Pfeil loslassen' : 'Neu spannen', () => this.weiter(), true, fliegt)),
      { ...this.regler('Gummiband gedehnt um', 'dehnung', 0, 40, 5, 'cm', 0, v => { this.dehnung = v; this.spanne(); }), fest: fliegt }, { ...this.regler('Entfernung Pfeilspitze – Platte', 'weit', 100, 240, 10, 'cm', 0, v => { this.weit = v; this.spanne(); }), fest: fliegt }, { ...this.regler('Höhe der Pfeilspitze', 'hoehe', 40, 160, 10, 'cm', 0, v => { this.hoehe = v; this.spanne(); }), fest: fliegt },
      { art: 'regler', name: 'Gezielt wird', min: -20, max: 20, stufe: 5, lies: () => this.ueber, stelle: v => { this.ueber = v; this.spanne(); }, text: v => v ? `${abs(v)} cm ${v > 0 ? 'über' : 'unter'} die Mitte` : 'auf die Mitte', fest: fliegt },
      this.wahl('Karte', 'art', ['Affe', 'Zielscheibe'], i => { this.art = i; }), { ...this.wahl('Beim Loslassen', 'klebt', ['fällt die Karte', 'ist sie festgeklebt'], i => { this.klebt = i; this.spanne(); }), fest: fliegt },
      this.wahl('Zeit', 'lupe', ['normal', '20-mal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,05 s', 'mit Fallstrecken']), this.wahl('Ziellinie', 'linie', ['aus', 'an']),
      { art: 'bild', name: 'Karte von vorn', b: 340, h: 300, zeichne: (g, b, h) => this.male(g, b, h) }, this.wahl('Blick', 'nah', ['ganze Schussbahn', 'von vorn auf die Platte', 'an der Klemme'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  beginne() { Object.assign(this, { dehnung: 30, weit: 200, hoehe: 90, ueber: 0, art: 0, klebt: 0, lupe: 0, serie: 0, linie: 1, nah: 0, stecken: [], wackel: 9 }); this.spanne(); }
  spanne() { this.halt = this.klebt || this.dehnung / 100 >= AF.halt - 1e-9; this.lage = 'bereit'; this.bilder = []; this.p = null; this.z = { t: 0, y: this.halt ? AF.mitte : AF.unten, kipp: this.halt ? 0 : 1 }; this.band = 0; this.treffer = null; this.app?.unruhe(600); }
  get q0() { const a = zielwinkel(this.hoehe / 100, this.weit / 100, this.ueber / 100); return { h: this.hoehe / 100, a, v: tempo(this.dehnung / 100) }; }
  leer(an) { if (an && this.lage !== 'fliegt') this.weiter(); }
  geheHin() { this.app.steuerung.setze(5.45, 6.5, PI, -.08); this.app.unruhe(1500); }
  weiter() {
    if (this.lage === 'fertig') { this.spanne(); Ton.riegel(); return; } if (this.lage !== 'bereit') return; const n = () => sqrt(-2 * log(1 - random())) * cos(2 * PI * random()), q = this.q0; q.a += n() * AF.streu; q.v *= 1 + .01 * n(); this.lage = 'fliegt'; this.bilder = [];
    this.p = { ...q, t: 0, x: 0, y: q.h, z: 0, seit: n() * AF.streu * 1.5, w: q.a, steckt: false }; Ton.riegel(); if (q.v > .5) Ton.plopp(.3); this.app.unruhe(3000);
  }
  tipp() {
    if (this.lage === 'fliegt') return 'Pfeil und Karte sind unterwegs.'; if (this.lage === 'bereit') return !this.halt ? 'Das Band zieht zu schwach. Die Klemme hält die Karte nicht. Spanne es stärker.' : this.ueber ? 'Du zielst daneben. Was erwartest du?' : this.klebt ? 'Die Karte klebt fest. Trifft der Pfeil jetzt auch die Mitte?' : 'Der Pfeil zeigt genau auf die Mitte. Sage voraus, wo er trifft, und lass ihn los.';
    const T = this.treffer; if (!T) return ''; if (T.wo === 'Boden') return 'Der Pfeil war zu langsam und liegt schon vor der Platte. Spanne das Band stärker oder geh näher heran.'; if (T.wo === 'Platte') return this.klebt || this.z.y > AF.unten + .001 ? 'Daneben: Der Pfeil steckt in der Platte.' : 'Die Karte lag schon am Boden, bevor der Pfeil ankam.';
    return abs(T.ab) < .02 ? 'Mitten hinein! Ändere jetzt das Tempo oder die Entfernung. Trifft der Pfeil wieder?' : this.ueber ? 'So weit daneben, wie du daneben gezielt hast.' : this.klebt ? 'Zu tief. Miss, wie weit der Pfeil unter der Mitte steckt.' : 'Getroffen, aber nicht in der Mitte.';
  }
  blick() {
    if (this.nah) return this.nah === 1 ? { mitte: this.welt(XB, .78, 0), w: this.t.ort.g - PI / 2, a: .38, b: .08, breite: .8, hoch: 1.6, von: .6, bis: 2.4 } : { mitte: this.welt(XB - .02, GELENK - .06, 0), w: this.t.ort.g, a: -.5, b: .1, breite: .42, hoch: .34, von: .3, bis: 1.6 };
    const l = this.weit / 100; return { mitte: this.welt(XB - l / 2 - .02, .8, 0), w: this.t.ort.g, a: -.12, b: .07, breite: l + .7, hoch: 1.75, von: .7, bis: 3.5 };
  }
  male(g, b, h) { // links die Karte mit allen Treffern, rechts der letzte in Zahlen
    const k = (h - 16) / .34, w = KB * k, x0 = 12, y0 = 8; g.fillStyle = '#26313b'; g.fillRect(0, 0, b, h); g.save(); g.translate(x0, y0); g.beginPath(); g.rect(0, 0, w, KH * k); g.clip(); MALE[this.art](g, w, KH * k); g.restore();
    this.stecken.forEach((q, i) => { const x = x0 + w / 2 + q.z * k, y = y0 + KH / 2 * k - q.ab * k, neu = i === this.stecken.length - 1; g.fillStyle = neu ? '#1fa67e' : 'rgba(31,166,126,.45)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.strokeStyle = '#0b3d2d'; g.lineWidth = 1.4; g.stroke(); });
    const X = x0 + w + (b - x0 - w) / 2, T = this.treffer, z = T ? T.wo === 'Karte' ? ['Letzter Treffer', `${zahl(abs(T.ab) * 100, 0)} cm`, abs(T.ab) < .005 ? 'neben der Mitte' : T.ab > 0 ? 'über der Mitte' : 'unter der Mitte'] : ['Letzter Schuss', 'daneben', T.wo === 'Boden' ? 'am Boden' : 'in der Platte'] : ['', '–', 'noch kein Treffer']; schrift(g, z[0], X, 104, 12.5, '#a9c3d4', 500); schrift(g, z[1], X, 138, z[1].length > 6 ? 19 : 28, '#fff', 700); schrift(g, z[2], X, 168, 12.5, '#a9c3d4', 500);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.brett = W.gruppe(s => { brettteil(s); for (const v of seiten) s.kasten('leiste', .42, .035, .035, .12, .018, v * .2).kasten('leiste', .035, .6, .03, BT + .02, .31, v * .2).kasten('leiste', .03, .5, .02, .15, .24, v * .2, 0, 0, .55); s.kasten('leiste', .035, .035, .44, BT + .02, .59, 0); }, XB, 0, 0);
    T.hebel = W.gruppe(hebel, XB - FARN, GELENK, 0); T.karten = [0, 1].map(i => W.gruppe(s => karte(s, i), XB - .004, AF.mitte, 0)); T.klebe = W.gruppe(s => { for (const v of seiten) s.kasten('papier', .0006, .022, .06, 0, KH / 2 - .012, v * .1, v * .5).kasten('papier', .0006, .022, .06, 0, -KH / 2 + .012, v * .1, -v * .5); }, XB - .0062, AF.mitte, 0);
    T.stativ = W.gruppe(s => { stelle(s, 0, .17, PI, s => stativfuss(s, .62)); s.zyl('chrom', .008, 1.8, 0, .9, .17, { n: 26 }); }); T.halter = W.gruppe(s => { doppelmuffe(s, 0, 0, .17); s.zyl('chrom', .005, .18, 0, 0, .1, { ...tief, n: 20 }); }); T.klammer = W.gruppe(s => { for (const v of seiten) s.kasten('rot', .05, .004, .014, -.004, v * .0045, 0, 0, 0, v * .05); s.kasten('muffengrau', .012, .016, .02, -.024, 0, .012); });
    T.dart = W.gruppe(s => dart(s)); T.stecken = reihe(5).map(() => { const n = W.gruppe(s => dart(s)); n.visible = false; return n; }); const stab = (m, r) => W.gruppe(s => s.zyl(m, r, 1, 0, .5, 0, { n: 10 }));
    T.band = stab('gummiband', .0022); T.rest = W.gruppe(s => { for (const i of reihe(4)) s.dazu('gummiband', new THREE.TorusGeometry(.05 + i * .008, .002, 6, 30).rotateX(PI / 2), i * .006, .003 + i * .002, i * .005 - .01); }, OESE[0] - .05, .002, 0); T.linie = stab('dartlinie', .0012);
    T.geister = reihe(16).map(() => ({ dart: W.gruppe(s => dart(s)), karte: W.gruppe(s => { s.kasten('geisterkarte', .001, KH, KB, 0, 0, 0).kasten('fallstab', .003, .003, KB + .03, -.002, 0, 0); }), a: stab('fallstab', .002), b: stab('fallstab', .002) })); this.griff(T.dart, [.2, .08, .08], [-.07, 0, 0], () => this.lage === 'bereit' ? 'Pfeil loslassen' : 'Neu spannen', () => this.weiter()); this.zeige();
  }
  lege(n, a, b, dick = 1) { const d = this.v1 ||= new THREE.Vector3(), l = hypot(b[0] - a[0], b[1] - a[1]); n.position.set(a[0], a[1], a[2] || 0); n.quaternion.setFromUnitVectors(OBEN, d.set(b[0] - a[0], b[1] - a[1], 0).multiplyScalar(1 / max(l, 1e-6))); n.scale.set(dick, max(l, 1e-4), dick); }
  zeige() {
    const T = this.T; if (!T) return; const q = this.q0, x0 = XB - this.weit / 100, p = this.p, z = this.z, a = q.a, auf = this.lage !== 'bereit' || this.dehnung / 100 < AF.halt; T.hebel.rotation.z = auf ? NEIGUNG * min(1, this.lage === 'bereit' ? 1 : z.t / .03) : 0;
    T.karten.forEach((n, i) => { n.visible = i === this.art; n.position.set(XB - .004 - z.kipp * .022, z.y, 0); n.rotation.z = -z.kipp * .11; }); T.klebe.visible = !!this.klebt; const tail = [x0 - .088 * cos(a), q.h - .088 * sin(a)]; T.stativ.position.x = tail[0]; T.halter.position.set(tail[0], tail[1], 0); T.klammer.position.set(...tail, 0); T.klammer.rotation.z = a;
    const D = T.dart; D.visible = true; if (!p) { D.position.set(x0, q.h, 0); D.rotation.set(0, 0, a); } else { D.position.set(x0 + p.x, p.y, p.z); D.rotation.set(0, 0, p.w); } T.stecken.forEach((n, i) => { n.visible = false; });
    // Band: gespannt bis zum Haken am Pfeil, danach schnellt es zurück und hängt schlaff an der Öse
    const haken = [x0 - .03 * cos(a), q.h - .03 * sin(a)], lang = hypot(OESE[0] - haken[0], OESE[1] - haken[1]), natur = lang - this.dehnung / 100, u = min(1, this.band / .22), oe = [OESE[0] + (auf ? .023 : 0), OESE[1]]; if (!u) { this.lege(T.band, oe, haken, sqrt(natur / lang)); T.rest.visible = false; } else { const w0 = atan2(haken[1] - oe[1], haken[0] - oe[0]), w1 = -PI / 2, w = w0 + ((w1 - w0 - 2 * PI * floor((w1 - w0 + PI) / (2 * PI))) * u * u), l = lang + (min(natur, OESE[1] - .012) - lang) * u; this.lege(T.band, oe, [oe[0] + l * cos(w), oe[1] + l * sin(w)]); T.rest.visible = u === 1 && natur > OESE[1]; }
    T.linie.visible = this.linie > 0; this.lege(T.linie, [x0, q.h], [XB - .006, AF.mitte + this.ueber / 100]);
    T.geister.forEach((n, i) => { const B = this.serie ? this.bilder[i] : null; for (const m of Object.values(n)) m.visible = !!B; if (!B) return; n.dart.position.set(x0 + B.x, B.y, 0); n.dart.rotation.z = B.w; n.karte.position.set(XB - .012 - i * .0012, B.k, 0); n.karte.visible = !this.klebt; const mitF = this.serie === 2 && B.t > 0; n.a.visible = mitF; n.b.visible = mitF && !this.klebt; if (mitF) { this.lege(n.a, [x0 + B.x, B.soll], [x0 + B.x, B.y]); this.lege(n.b, [XB - .02, AF.mitte, .15 + i * .012], [XB - .02, min(AF.mitte - .001, B.k), .15 + i * .012]); } });
  }
  aktualisiere(dt) {
    let bewegt = this.lage === 'fliegt'; if (bewegt) {
      const p = this.p, z = this.z, d = this.weit / 100; let rest = dt / (this.lupe ? 20 : 1);
      while (rest > 0 && this.lage === 'fliegt') {
        const h = min(rest, .001); rest -= h; if (!p.steckt && z.t >= this.bilder.length * .05 - 1e-6 && this.bilder.length < 16) this.bilder.push({ t: z.t, x: p.x, y: p.y, w: p.w, k: z.y, soll: p.h + p.x * Math.tan(p.a) }); z.t += h; this.band += h; if (!p.haelt) { if (!this.klebt && this.halt) { const y = kartenhoehe(z.t); if (y <= AF.unten && z.y > AF.unten) Ton.plopp(.35); z.y = y; if (y <= AF.unten) z.kipp = min(1, z.kipp + h * 6); } }
        if (!p.steckt) {
          const q = pfeilort(p, z.t); p.x = q.x; p.y = q.y; p.z = p.seit * z.t * p.v; p.w = atan2(p.v * sin(p.a) - g0 * z.t, max(.05, p.v * cos(p.a)));
          if (p.x >= d) { p.x = d; p.steckt = true; const ab = p.y - z.y, karte = abs(ab) <= KH / 2 && abs(p.z) < KB / 2; this.treffer = { ab, wo: karte ? 'Karte' : 'Platte' }; if (karte) { p.haelt = true; this.stecken.push({ ab, z: p.z }); if (this.stecken.length > 6) this.stecken.shift(); } Ton.plopp(1); Ton.riegel(); this.ende = z.t + .35; }
          else if (p.y < .012) { p.y = .012; p.w = 0; p.steckt = true; this.treffer = { ab: 0, wo: 'Boden' }; Ton.plopp(.35); this.ende = z.t + .35; }
        } else if (z.t > this.ende && (p.haelt || this.klebt || !this.halt || z.kipp >= 1)) this.lage = 'fertig';
      }
    } this.zeige(); return bewegt;
  }
}
const OBEN = new THREE.Vector3(0, 1, 0);
