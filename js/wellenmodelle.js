// Zwei kleine Wellenmodelle aus A316, Schrank 3:
//   Drahtwellen   Acrylkasten mit zwei Drahtwellen, die senkrecht aufeinander stehen: ein Modell der elektromagnetischen Welle. Der helle
//                 Draht steht für das elektrische, der schwarze für das magnetische Feld. Man misst die Wellenlänge und rechnet auf die Frequenz um.
//   Wellenkette   27 weiße Kugeln an Stiften, auf zwei Schnüren aufgereiht. Die Kette hängt an einem Stativ, unten zieht ein Gewicht.
//                 Dreht man den obersten Stift, läuft die Drehung als Welle nach unten: gekoppelte Drehschwinger, Glied für Glied gerechnet.
// Welcher Draht für welches Feld steht und wie schwer die Kugeln der Kette sind, wurde angenommen.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { kugel, reihe, seiten, quer, tief, schrift, strich } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { lage, doppelmuffe, gewichtsteller } from './mechanikteile.js';
import { stativ } from './tongeraete.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, leuchten, leitung } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, ceil, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const DW = { b: .2, h: .052, t: .11, n: 2 }; DW.lam = (DW.b - .012) / DW.n;                 // Acrylkasten und Wellenlänge des Drahts in m
export const KK = { n: 27, d: .0232, a: .01, m: .0018, J: 1.4e-6, daempf: .5, g: 9.81, stoss: .3, hub: .55, dauer: .38 }; // Glieder, Abstand, halber Abstand der Schnüre, Masse und Trägheitsmoment je Glied, Dämpfung in 1/s; Dauer des Anstoßes in s, Drehwinkel für Stoß und Dauerton
export const koppel = (i, G) => KK.g * (G + KK.m * (KK.n - 1 - i)) * KK.a ** 2 / KK.d;              // Richtmoment zwischen Glied i und i + 1 bei G Kilogramm am Ende
export const kettentempo = G => { let t = 0; for (let i = 0; i < KK.n - 1; i++) t += sqrt(KK.J / koppel(i, G)); return (KK.n - 1) * KK.d / t; }; // mittlere Geschwindigkeit
export const kette = () => ({ p: new Float64Array(KK.n), v: new Float64Array(KK.n), t: 0 });
export function schwinge(z, dt, G, antrieb, ende) { // ende: 0 frei drehbar, 1 festgehalten, 2 taucht ins Wasser
  const n = ceil(dt / .0015), h = dt / n, { p, v } = z, N = KK.n - 1, K = reihe(N).map(i => koppel(i, G) / KK.J), Z = sqrt(K[N - 1]);
  for (let s = 0; s < n; s++) { z.t += h; p[0] = antrieb(z.t); v[0] = 0; for (let i = 1; i <= N; i++) { let a = K[i - 1] * (p[i - 1] - p[i]) - KK.daempf * v[i]; if (i < N) a += K[i] * (p[i + 1] - p[i]); else if (ende === 2) a -= Z * v[i]; v[i] += a * h; } if (ende === 1) v[N] = 0; for (let i = 1; i <= N; i++) p[i] += v[i] * h; } return z;
}

// ---------------------------------------------------------------- Drahtwellen: Modell der elektromagnetischen Welle
const HY = .085, LX = -.15, LL = .3, KX = -DW.b / 2 + .006, LZ = .085; // Höhe der Drehachse; Lineal: linkes Ende und Länge; Anfang des Drahts, Tiefe des Lineals
neueMaterialien({ wmlineal: { map: () => leinwand(1800, 150, (g, b, h) => { g.fillStyle = '#ecd9a4'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 300; i++) { const x = i * 6; g.strokeStyle = '#1c1c1c'; g.lineWidth = 1.6; strich(g, x, 0, x, i % 10 ? i % 5 ? 34 : 50 : 68); if (i % 10 === 0 && i && i < 300) schrift(g, i / 10, x, 104, 46, '#1c1c1c', 700); } }), roughness: .6 }, wmkarton: { color: '#4b5661', roughness: .95 } });
const draht = (s, m, r, f) => s.rohr(m, reihe(61).map(i => { const [y, z] = f(i / 60 * DW.n * 2 * PI); return [KX + i / 60 * DW.n * DW.lam, y, z]; }), r, 7, 3);
const drahtkasten = s => { const { b, h, t } = DW; for (const v of seiten) s.kasten('wlklar', b, .003, t, 0, v * (h / 2 - .0015), 0).kasten('wlklar', b, h, .003, 0, 0, v * t / 2).kasten('wlklar', .003, h, t, v * b / 2, 0, 0).zyl('wlhell', .008, .009, v * (b / 2 + .012), 0, 0, { ...quer, n: 24 }); s.zyl('metall', .002, b + .09, 0, 0, 0, { ...quer, n: 12 }); draht(s, 'wlnickel', .0013, a => [.019 * sin(a), 0]); draht(s, 'schwarz', .0013, a => [0, .03 * sin(a)]); };
MODELLE.drahtplatz = { schatten: [.4], baue: s => { s.kasten('wmkarton', .36, .003, .26, 0, .0015, 0); for (const v of seiten) s.kasten('wlholz', .02, HY + .004, .03, v * .136, HY / 2 + .003, 0).kasten('wlholz', .03, .012, .07, v * .136, .009, 0); s.kasten('wlholz', LL, .0045, .025, 0, .0055, LZ).dazu('wmlineal', new THREE.PlaneGeometry(LL, .025), 0, .0079, LZ, -PI / 2); } };
const CLICHT = 299792458, F0 = CLICHT / DW.lam / 1e9;
export class Drahtwellen extends Messplatz {
  titel = 'Modell der elektromagnetischen Welle';
  wissen = '<li><b>Das Modell</b> · Der helle Draht zeigt an jeder Stelle, wie stark und in welche Richtung das elektrische Feld <i>E</i> zeigt. Der schwarze Draht zeigt dasselbe für das magnetische Feld <i>B</i>. Beide Drähte zeigen einen Augenblick, wie auf einem Foto.</li><li><b>Querwelle</b> · <i>E</i> und <i>B</i> stehen senkrecht aufeinander und senkrecht zur Richtung, in die sich die Welle ausbreitet.</li><li><b>Im Takt</b> · Wo <i>E</i> am größten ist, ist auch <i>B</i> am größten. Beide gehen an denselben Stellen durch null.</li><li><b>Ausbreitung</b> · Im Vakuum laufen alle elektromagnetischen Wellen mit <i>c</i> = 300 000 km/s. Es gilt <i>c</i> = <i>λ</i> · <i>f</i>.</li><li><b>Was das Modell nicht zeigt</b> · Es schwingt nichts zur Seite. Die Drähte stellen Feldstärken dar, keine Wege.</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'wellenkasten'; this.richteEin(app, { name: 'Kasten mit zwei Drahtwellen', kurz: 'Drahtwellen-Versuch', modell: 'drahtplatz', mass: [.4, .2, .28], stamm: ['A316', 6.56, 21.35], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['drahtwellen']; this.beginne();
    this.felder = [this.regler('Kasten um seine Achse drehen', 'dreh', 0, 360, 5, '°'), this.wahl('Blick', 'nah', ['schräg', 'von vorn', 'von oben', 'längs der Achse'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), this.wahl('Feldpfeile', 'pfeile', ['aus', 'einblenden'], i => { this.pfeile = i; }), { ...tasten(knopf(() => this.lauf ? 'Welle anhalten' : 'Welle laufen lassen', () => { this.lauf = !this.lauf; }, true)), wenn: () => this.pfeile === 1 },
      this.regler('Linke Nadel am Lineal', 'a', 3, 26, .1, 'cm', 1), this.regler('Rechte Nadel am Lineal', 'b', 3, 26, .1, 'cm', 1), this.wahl('Dazwischen liegen', 'halbe', ['½ Wellenlänge', '1 Wellenlänge', '1½ Wellenlängen'], i => { this.halbe = i; }), tasten(knopf('Messung eintragen', () => { this.liste.push({ s: this.b - this.a, n: (this.halbe + 1) / 2 }); if (this.liste.length > 6) this.liste.shift(); Ton.riegel(); }, false, () => this.b <= this.a), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Tabelle', b: 340, h: 150, zeichne: (g, b, h) => tabelle(g, b, h, [['Strecke / cm', 60], ['Wellenlängen', 180], ['λ / cm', 290]], this.liste.map(q => [zahl(q.s, 1), zahl(q.n, 1), zahl(q.s / q.n, 1)])), wenn: () => this.liste.length > 0 },
      { ...this.regler('Deine Rechnung: Frequenz einer echten Welle mit diesem λ', 'fr', .5, 10, .1, 'GHz', 1), wenn: () => this.liste.length > 0 }];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { dreh: 0, nah: 0, pfeile: 0, lauf: false, a: 5, b: 20, halbe: 1, liste: [], fr: .5, ph: 0 }); this.zeige(); }
  leer(an) { if (an) { this.pfeile = 1; this.lauf = !this.lauf; } }
  tipp() { const q = this.liste.at(-1); return !q ? this.pfeile ? 'In welche Richtung laufen die Pfeile? Und wohin zeigen E und B dabei?' : 'Stelle beide Nadeln unter zwei Wellenberge des hellen Drahts und schau dabei von vorn.' : this.fr <= .5 ? 'Rechne mit c = λ · f. Setze λ in Metern ein und stelle deine Frequenz ein.' : abs(this.fr - F0) < .16 ? 'Richtig. Solche Wellen nutzen Mikrowellenherd und WLAN fast genauso, sie liegen bei 2,4 GHz.' : this.fr > F0 * 8 || this.fr < F0 / 8 ? 'Prüfe die Einheiten: 1 GHz sind 1 000 000 000 Hz.' : 'Das passt noch nicht. f = c / λ mit c = 300 000 000 m/s.'; }
  blick() { const w = this.t.ort.g, m = { mitte: this.welt(0, HY, 0), w }; return this.nah === 1 ? { ...m, mitte: this.welt(0, .055, .05), a: 0, b: .22, breite: .34, hoch: .17, von: .4, bis: 1.5 } : this.nah === 2 ? { ...m, a: 0, b: 1.42, breite: .34, hoch: .24, von: .5, bis: 1.4 } : this.nah === 3 ? { ...m, a: 1.35, b: .16, breite: .16, hoch: .14, von: .3, bis: 1 } : { ...m, mitte: this.welt(0, .07, .02), a: .45, b: .42, breite: .38, hoch: .2, von: .35, bis: 1.4 }; }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.kasten = new THREE.Group(); T.kasten.position.y = HY; g.add(T.kasten); W.gruppe(drahtkasten, 0, 0, 0, T.kasten); T.nadel = seiten.map(() => W.gruppe(s => { s.zyl('chrom', .0006, .075, 0, .0375, 0, { n: 8 }); kugel(s, 'rot', .0032, 0, .076, 0, 16); s.kasten('rot', .0008, .0008, .012, 0, .0006, .006); }, 0, .008, LZ - .012));
    const N = T.N = 33; T.feld = [['#ff5a4a', 0], ['#4a9cff', 1]].map(([farbe]) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 18), 3)); const n = new THREE.LineSegments(G, new THREE.LineBasicMaterial({ color: farbe, toneMapped: false, transparent: true })); n.frustumCulled = false; n.raycast = () => {}; n.renderOrder = 5; T.kasten.add(n); return n; });
    T.schild = [['E', '#ff5a4a'], ['B', '#4a9cff'], ['c', '#3aa655']].map(([t, f]) => { const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: leinwand(96, 96, q => schrift(q, t, 48, 52, 78, f, 800)), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); n.scale.setScalar(.02); n.raycast = () => {}; n.renderOrder = 6; T.kasten.add(n); return n; }); T.schild[2].position.set(DW.b / 2 + .052, .014, 0);
    T.pfeil = W.gruppe(s => { s.zyl('gruen', .0012, .04, DW.b / 2 + .05, .004, 0, { ...quer, n: 10 }); s.zyl('gruen', .004, .012, DW.b / 2 + .075, .004, 0, { rz: -PI / 2, r2: 0, n: 16 }); }, 0, 0, 0, T.kasten); this.griff(g, [.22, .07, .12], [0, HY, 0], () => 'Kasten eine Viertelumdrehung drehen', () => { this.dreh = (this.dreh + 90) % 360; Ton.riegel(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.feld) return; T.kasten.rotation.x = this.dreh * PI / 180; [this.a, this.b].forEach((v, i) => { T.nadel[i].position.x = LX + v / 100; }); const an = this.pfeile === 1; T.pfeil.visible = an; for (const n of [...T.feld, ...T.schild]) n.visible = an; if (!an) return; const L = DW.n * DW.lam;
    T.feld.forEach((n, j) => { const p = n.geometry.attributes.position, A = j ? .03 : .019; let gross = [0, -1]; for (let i = 0; i < T.N; i++) { const x = KX + i / (T.N - 1) * L, a = i / (T.N - 1) * DW.n * 2 * PI - this.ph, v = A * sin(a), s = min(.0045, abs(v) * .35) * Math.sign(v), Q = (o, q, r) => { const y = j ? r : q, z = j ? q : r; p.setXYZ(o, x, y, z); }; Q(6 * i, 0, 0); Q(6 * i + 1, v, 0); Q(6 * i + 2, v, 0); Q(6 * i + 3, v - s, .0018); Q(6 * i + 4, v, 0); Q(6 * i + 5, v - s, -.0018); if (v > gross[1] && x > -.03) gross = [x, v]; } p.needsUpdate = true; T.schild[j].position.set(gross[0], j ? 0 : gross[1] + .013, j ? gross[1] + .013 : 0); });
  }
  aktualisiere(dt) { const an = this.lauf && this.pfeile === 1; if (an) this.ph = (this.ph + dt * 1.6) % (2 * PI); this.zeige(); return an; }
}

// ---------------------------------------------------------------- Wellenkette
const OBEN = .75, SX = -.13, ARM = .032, G0 = [.02, .05, .1, .2], AUFGABE = ['Einzelner Anstoß', 'Gleichmäßig hin und her']; // Höhe des obersten Stifts, Stativstange links daneben, Kugel vor den Schnüren, Gewichte in kg
const YK = i => OBEN - i * KK.d, UNTEN = YK(KK.n - 1);
MODELLE.kettenplatz = { schatten: [.4], baue: s => { lage(s, [SX, 0, 0], [0, PI / 2, 0], s => { stativ(s, .83, .0062); doppelmuffe(s, 0, OBEN + .045, 0); s.zyl('chrom', .0045, .15, 0, OBEN + .045, .07, { ...tief, n: 20 }); }); for (const v of seiten) s.zyl('nylon', .0006, .045, 0, OBEN + .0225, v * KK.a, { n: 6 }); } };
export class Wellenkette extends Messplatz {
  titel = 'Wellenkette';
  wissen = '<li><b>Querwelle</b> · Jede Kugel bewegt sich nur hin und her. Nach unten wandert die Störung.</li><li><b>Warum läuft sie überhaupt?</b> · Verdreht sich ein Stift, verdrillen sich die beiden Schnüre. Dadurch nimmt er den nächsten Stift mit, aber etwas verspätet.</li><li><b>Freies und festes Ende</b> · Am freien Ende kommt die Auslenkung auf derselben Seite zurück, am festen Ende auf der anderen.</li><li><b>Wellenlänge</b> · Von einem Berg zum nächsten. Der Abstand zweier Kugeln beträgt 2,32 cm, also genügt es, Kugeln zu zählen.</li><li><b>Geschwindigkeit</b> · Mehr Gewicht spannt die Schnüre stärker: Die Welle wird schneller. Es gilt <i>c</i> = <i>λ</i> · <i>f</i>.</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'kugelkette'; this.richteEin(app, { name: 'Wellenkette am Stativ', kurz: 'Kettenversuch', modell: 'kettenplatz', mass: [.34, .86, .36], stamm: ['A316', 5.25, 21.35], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['wellenkette']; this.beginne(); const dauer = () => this.art === 1;
    this.felder = [this.wahl('Versuch', 'art', AUFGABE, i => this.stelleArt(i)), this.wahl('Gewicht am unteren Ende', 'G', G0.map(g => zahl(g * 1000) + ' g'), i => { this.G = i; }), this.wahl('Unteres Ende', 'ende', ['dreht sich frei', 'wird festgehalten', 'taucht ins Wasser'], i => { this.ende = i; this.ruhe(); }), { ...tasten(knopf('Obersten Stift kurz anstoßen', () => this.los(), true), knopf('Zur Ruhe bringen', () => this.ruhe())), wenn: () => !dauer() },
      { ...this.regler('Frequenz der Hand', 'f', .5, 5, .1, 'Hz', 1), wenn: dauer }, { ...tasten(knopf(() => this.an ? 'Aufhören' : 'Hin und her drehen', () => this.los(), true), knopf(() => this.halt ? 'Weiter' : 'Bild anhalten', () => { this.halt = !this.halt; Ton.riegel(); })), wenn: dauer }, this.wahl('Zeit', 'lupe', ['normal', '4-mal langsamer']), this.wahl('Blick', 'nah', ['ganze Kette', 'obere Hälfte', 'schräg von oben'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { ...this.regler('Kugelabstände von Berg zu Berg', 'n', 2, 26, 1, ''), wenn: dauer }, { ...tasten(knopf('Messung eintragen', () => { this.liste.push({ G: this.G, f: this.f, n: this.n }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)), wenn: dauer }, { art: 'bild', name: 'Tabelle', b: 340, h: 218, zeichne: (g, b, h) => tabelle(g, b, h, [['Gewicht / g', 55], ['f / Hz', 145], ['Abstände', 215], ['λ / cm', 295]], this.liste.map(q => [zahl(G0[q.G] * 1000), zahl(q.f, 1), zahl(q.n), zahl(q.n * KK.d * 100, 1)])), wenn: () => dauer() && this.liste.length > 0 },
      { art: 'bild', name: 'Wellenlänge über der Periodendauer', b: 340, h: 190, zeichne: (g, b, h) => { const G = this.liste.at(-1)?.G; diagramm(g, b, h, { x: [0, 1, 'T in s'], y: [0, 60, 'λ in cm'], rand: [40, 14, 14, 30], nx: 5, ny: 6 }, [{ farbe: '#58707e', r: 3, punkte: this.liste.filter(q => q.G !== G).map(q => [1 / q.f, q.n * KK.d * 100]) }, { farbe: '#ffd05a', punkte: this.liste.filter(q => q.G === G).map(q => [1 / q.f, q.n * KK.d * 100]) }]); }, wenn: () => dauer() && this.liste.length > 1 }];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art: 0, G: 0, ende: 0, f: 2.5, an: false, halt: false, lupe: 0, nah: 0, n: 2, liste: [] }); this.ruhe(); }
  stelleArt(i) { Object.assign(this, { art: i, an: false, halt: false, ende: i ? 2 : 0, lupe: 0 }); this.ruhe(); if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  ruhe() { this.z = kette(); this.stoss = null; this.an = false; this.halt = false; this.hub = 0; this.ph = 0; this.zeige(); }
  leer(an) { if (an) this.los(); }
  los() { if (this.art) { this.an = !this.an; this.halt = false; } else this.stoss = this.z.t; Ton.riegel(); }
  antrieb = t => this.art ? this.hub * sin(this.ph + (t - this.t0) * 2 * PI * this.f) : this.stoss !== null && t - this.stoss < KK.stoss ? KK.hub * 1.5 * sin(PI * (t - this.stoss) / KK.stoss) ** 2 : 0;
  get gross() { let m = 0; for (let i = 0; i < KK.n; i++) m = max(m, abs(this.z.p[i]), abs(this.z.v[i]) * .02); return m; }
  tipp() { return !this.art ? this.gross < .02 ? 'Stoße den obersten Stift an. Auf welcher Seite kommt die Auslenkung wieder oben an?' : this.ende === 1 ? 'Festes Ende: Schau genau hin, auf welcher Seite die Kugeln nach der Umkehr ausschlagen.' : this.ende === 2 ? 'Das Wasser nimmt die Energie auf. Es kommt fast nichts zurück.' : 'Freies Ende: Die unterste Kugel schlägt besonders weit aus.' : this.ende !== 2 ? 'Tauche das Ende ins Wasser, sonst stört die zurücklaufende Welle beim Messen.' : !this.an ? 'Drehe den obersten Stift gleichmäßig hin und her.' : !this.halt ? 'Halte das Bild an und zähle die Kugelabstände von Berg zu Berg.' : this.liste.length < 4 ? 'Trage ein und wähle eine andere Frequenz.' : 'Berechne λ · f für jede Zeile. Nimm dann mehr Gewicht.'; }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(0, YK(6), 0), w, a: 0, b: .06, breite: .2, hoch: .36, von: .3, bis: 1.1 } : this.nah === 2 ? { mitte: this.welt(0, YK(10), 0), w, a: .5, b: .75, breite: .24, hoch: .5, von: .4, bis: 1.4 } : { mitte: this.welt(-.04, .43, 0), w, a: 0, b: .06, breite: .36, hoch: .86, von: .6, bis: 2 }; }
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.glied = reihe(KK.n).map(i => W.gruppe(s => { kugel(s, 'wlhell', .0068, 0, 0, ARM, 18); s.zyl('schwarz', .0044, .007, 0, 0, ARM - .0088, { ...tief, n: 14 }).zyl('wlstab', .0011, .05, 0, 0, .004, { ...tief, n: 8 }); }, 0, YK(i), 0));
    T.schnur = seiten.map(() => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(KK.n * 3), 3)); const n = new THREE.Line(G, new THREE.LineBasicMaterial({ color: '#7d8388' })); n.frustumCulled = false; n.raycast = () => {}; g.add(n); return n; });
    T.last = G0.map(m => W.gruppe(s => { s.zyl('nylon', .0005, .02, 0, -.01, 0, { n: 6 }); lage(s, [0, -.018, 0], [0, 0, 0], s => gewichtsteller(s, m > .1 ? [50, 50, 50, 10, 10, 10, 10] : m > .05 ? [50, 10, 10, 10, 10] : m > .02 ? [10, 10, 10, 10] : [10])); }, 0, UNTEN, 0)); T.glas = W.gruppe(s => { s.zyl('uglas', .034, .1, 0, .052, 0, { n: 40, offen: true }).zyl('uglas', .034, .003, 0, .0015, 0, { n: 40 }); s.zyl('wmwasser', .0332, .075, 0, .0405, 0, { n: 40 }); }, 0, 0, 0); T.hand = W.gruppe(s => { s.zyl('klemmschwarz', .0045, .03, 0, 0, -.03, { ...tief, n: 14 }); }, 0, UNTEN, 0);
    this.griff(g, [.12, .1, .12], [0, OBEN, 0], () => this.art ? 'Obersten Stift drehen' : 'Obersten Stift anstoßen', () => this.los()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.glied || !this.z) return; const p = this.z.p; T.glied.forEach((n, i) => { n.rotation.y = p[i]; }); T.schnur.forEach((n, j) => { const v = seiten[j], q = n.geometry.attributes.position; for (let i = 0; i < KK.n; i++) q.setXYZ(i, v * KK.a * sin(p[i]), YK(i), v * KK.a * cos(p[i])); q.needsUpdate = true; }); T.last.forEach((n, i) => { n.visible = i === this.G; n.rotation.y = p[KK.n - 1] * .15; }); T.glas.visible = this.ende === 2; T.hand.visible = this.ende === 1; T.hand.rotation.y = p[KK.n - 1];
  }
  aktualisiere(dt) {
    if (this.halt) return false; const d = min(dt, .1) / [1, 4][this.lupe]; this.t0 = this.z.t; this.hub = max(0, min(KK.dauer, this.hub + (this.an ? 1 : -1) * d * .9)); if (this.stoss === null && this.hub <= 0 && this.gross < .002) { if (!this.still) { this.still = true; this.z = kette(); this.zeige(); } return false; } this.still = false;
    schwinge(this.z, d, G0[this.G], this.antrieb, this.ende); if (this.art) this.ph = (this.ph + d * 2 * PI * this.f) % (2 * PI); if (this.stoss !== null && this.z.t - this.stoss > KK.stoss) this.stoss = null; this.zeige(); return true;
  }
}
neueMaterialien({ wmwasser: { color: '#9cc4d6', roughness: .1, transparent: true, opacity: .32, depthWrite: false } });
