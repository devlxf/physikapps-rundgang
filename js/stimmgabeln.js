// Stimmgabeln aus A316, Schrank 2, nach dem Foto vom Schrankfach und den Anleitungen im Ordner der Lehrkraft:
//   zwei Sätze Resonanzstimmgabeln auf Holzkästen (18 cm × 9 cm × 5 cm), hell und rotbraun, mit Schiebegewichten und Anschlaghammer,
//   dazu ein Paar kräftige Gabeln aus Leichtmetall mit 1700 Hz ohne Kasten.
//   Teil 1, Resonanz: Eine Gabel wird angeschlagen und festgehalten, die andere klingt weiter. Mit Gewicht klappt es nicht.
//   Teil 2, Schwebung: Gewichte an einer Gabel machen sie langsamer. Beide Töne laufen wirklich über zwei Tongeber, die Schwebung ist echt.
//   Teil 3, Dopplereffekt: Eine 1700-Hz-Gabel wird bewegt, die andere ruht. Das Tempo wird an der Schwebung hörbar.
// Annahmen: Auch der dunkle Satz hat 440 Hz. Ausklingen, Kopplung über die Luft und Wirkung der Gewichte sind geschätzt.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, reihe, seiten, strich, schrift } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { tonhandy } from './tongeraete.js';
import { diagramm } from './diagramm.js';
import { GERAEUSCH as Ton, dauerton } from './ton.js';

const { PI, sin, cos, abs, min, max, hypot, round, log10, exp, sign, random } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const SG = { f: 440, hoch: 1700, c: 343.4, klang: .32, kopplung: .32, nah: .15, hand: 22, gewicht: .021, lang: 11, frei: .3 }; // Frequenzen in Hz, Schall in m/s, Abklingen in 1/s, Kopplung in 1/s und Abstand dazu in m, Festhalten in 1/s, Einfluss eines Gewichts oben, Länge der Zinken in cm, Abklingen ohne Kasten
export const verstimmt = (n, h) => SG.f / Math.sqrt(1 + SG.gewicht * n * (h / SG.lang) ** 2); // n Gewichte in der Höhe h (cm) über dem Zinkenansatz
export const kopplung = (d, zu = true) => SG.kopplung * SG.nah / (d + SG.nah) * (zu ? 1 : .22); // d: Abstand der Kästen in m; zu: Öffnungen zueinander
export function klinge(q, dt, k, f, fest) { // q: zwei komplexe Schwingungen [re, im], bezogen auf SG.f; k: Kopplung; f: beide Frequenzen; fest: wird die Gabel festgehalten?
  const n = Math.ceil(dt / .001), h = dt / n; for (let i = 0; i < n; i++) { const [a, b] = q.map(z => [...z]); q.forEach((z, j) => { const o = j ? a : b, w = 2 * PI * (f[j] - SG.f) * h, g = exp(-(fest[j] ? SG.hand : SG.klang) * h), c = cos(w), s = sin(w), x = z[0] - k * h * o[1], y = z[1] + k * h * o[0]; z[0] = g * (x * c - y * s); z[1] = g * (x * s + y * c); }); } return q;
}
export const doppler = (f, v) => f * SG.c / (SG.c - v); // Quelle bewegt sich mit v auf den Hörer zu
// ---------------------------------------------------------------- Ende der Rechnung

// ---------------------------------------------------------------- Teile
neueMaterialien({ sghell: { color: '#d9ab6a', roughness: .5 }, sghellinnen: { color: '#8a6334', roughness: .8 }, sgdunkel: { color: '#8b3f24', roughness: .36 }, sgdunkelinnen: { color: '#3d1a10', roughness: .8 }, sgstahl: { color: '#d3d7d9', roughness: .2, metalness: .9 }, sgleicht: { color: '#c9cccd', roughness: .38, metalness: .65 }, sgfilz: { color: '#54705a', roughness: 1 }, sgrot: { color: '#c9352b', roughness: .5 }, sggriff: { color: '#dca45c', roughness: .5 } });
const ZL = .118, ZF = .066; // Länge der Zinken, Höhe des Bogens über der Platte (Kasten 5 cm, Füße, Sockel)
const bogen = (b, d, h, t) => { const f = new THREE.Shape(), R = b / 2, r = R - d; f.moveTo(-R, h); f.lineTo(-R, R); f.absarc(0, R, R, PI, 2 * PI, false); f.lineTo(R, h); f.lineTo(r, h); f.lineTo(r, R); f.absarc(0, R, r, 2 * PI, PI, true); f.lineTo(-r, h); f.closePath(); return new THREE.ExtrudeGeometry(f, { depth: t, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -t / 2); };
export function gabelkasten(s, art = 'hell') { // Öffnung nach +x, Mitte der Grundfläche bei 0/0/0
  const m = art === 'hell' ? 'sghell' : 'sgdunkel', i = m + 'innen', L = .18, B = .09, H = .05, d = .006, y = .005; for (const v of seiten) { s.kasten(m, L, d, B, 0, y + H / 2 + v * (H - d) / 2, 0).kasten(m, L, H - 2 * d, d, 0, y + H / 2, v * (B - d) / 2).kasten(i, L - .012, .0006, B - 2 * d, -.004, y + H / 2 + v * (H / 2 - d - .0004), 0).kasten(i, L - .012, H - 2 * d, .0006, -.004, y + H / 2, v * (B / 2 - d - .0004)); for (const w of seiten) s.zyl('schwarz', .006, .005, v * .074, .0025, w * .033, { n: 14 }); } s.kasten(m, d, H - 2 * d, B - 2 * d, -L / 2 + d / 2, y + H / 2, 0).kasten(i, .0006, H - 2 * d, B - 2 * d, -L / 2 + d + .0004, y + H / 2, 0);
  if (art === 'hell') s.zyl(m, .0125, .014, 0, y + H + .007, 0, { r2: .0085, n: 28 }).zyl('sgstahl', .0045, .02, 0, y + H + .02, 0, { n: 18 }); else s.zyl('messing', .0095, .012, 0, y + H + .006, 0, { n: 6 }).zyl('sgstahl', .0048, .018, 0, y + H + .02, 0, { n: 18 });
  s.dazu('sgstahl', bogen(.029, .0068, ZL + .0145, .0095), 0, ZF + .012, 0, 0, PI / 2, 0);
}
export const schiebegewicht = (s, art = 'hell') => { s.kasten('sgstahl', .0145, .011, .003, 0, 0, .0052).kasten('sgstahl', .0145, .011, .003, 0, 0, -.0052).kasten('sgstahl', .003, .011, .013, .0068, 0, 0).kasten('sgstahl', .003, .011, .013, -.0068, 0, 0); if (art === 'hell') s.zyl('metall', .0042, .009, 0, 0, .011, { ...tief, n: 16 }); else s.zyl('metall', .002, .008, 0, 0, .009, { ...tief, n: 12 }).zyl('schwarz', .0095, .007, 0, 0, .0155, { ...tief, n: 14 }); }; // sitzt auf einer Zinke (z = außen)
export const anschlaghammer = s => { s.zyl('sggriff', .0085, .075, -.0375, 0, 0, { ...quer, r2: .0105, n: 26 }).zyl('metall', .0016, .13, .065, 0, 0, { ...quer, n: 12 }).zyl('schwarz', .0125, .009, .132, 0, 0, { ...tief, n: 32 }).zyl('sgrot', .0058, .0096, .132, 0, 0, { ...tief, n: 24 }); };
export const gabel1700 = s => { s.zyl('sgleicht', .0105, .046, 0, .023, 0, { n: 30 }); for (const i of reihe(20)) { const a = i / 20 * 2 * PI; s.kasten('metall', .0012, .038, .0012, .0105 * cos(a), .023, .0105 * sin(a), 0, -a, 0); } s.dazu('sgleicht', bogen(.034, .0085, .062, .017), 0, .046, 0); }; // Griff nach unten
MODELLE.gabelkasten = { baue: (s, _, { art = 'hell', gewicht = 0 } = {}) => { gabelkasten(s, art); if (gewicht) lage(s, [0, ZF + .026 + gewicht, .0111], [0, 0, 0], s => schiebegewicht(s, art)); }, schatten: [.45], blick: 1 };
MODELLE.gabelhammer = { baue: s => lage(s, [-.03, .0125, 0], [0, .2, 0], anschlaghammer), schatten: [.3], blick: 1.2 };
MODELLE.gabeln1700 = { baue: s => { for (const [x, z, w] of [[-.028, 0, .15], [.03, .012, -.25]]) lage(s, [x, .0088, z + .05], [-PI / 2, w, 0], gabel1700); }, schatten: [.4], blick: 1.1 };
const klotz = s => { s.dazu('sghell', rundkasten(.07, .04, .07, .004), 0, .02, 0).zyl('schwarz', .012, .001, 0, .0402, 0, { n: 24 }); }; // Holzklotz mit Bohrung für den Griff

// ---------------------------------------------------------------- Aufbau
const HX = .02, HZ = .16, DB = [-.46, .16], RUHE = [.27, -.1], ZEIT = [12, 4, 2], ARTEN = ['hell', 'dunkel']; // Handy; Weg der bewegten Gabel; Ort der ruhenden; Länge des Mitschriebs
MODELLE.gabelplatz = { baue: s => { s.kasten('schwarz', .001, .0004, .001, -.5, 0, 0).kasten('schwarz', .001, .0004, .001, .5, 0, 0); }, schatten: [.001] };
export class Stimmgabeln extends Messplatz {
  verbinde() {} zieheKabel() { return false; } // braucht keinen Strom
  titel = 'Stimmgabeln';
  wissen = '<li><b>Wozu der Kasten?</b> · Die Zinken allein bewegen wenig Luft. Der Holzkasten schwingt mit, seine Luftsäule passt genau zu 440 Hz. So wird der Ton laut, klingt dafür aber schneller ab.</li><li><b>Resonanz</b> · Der Schall der ersten Gabel stößt die zweite in jeder Schwingung ein wenig an. Nur bei gleicher Frequenz kommen alle Stöße im richtigen Moment.</li><li><b>Schwebung</b> · Zwei fast gleiche Töne sind abwechselnd im Takt und gegeneinander. Du hörst den Ton an- und abschwellen. Die Zahl der Schwebungen in einer Sekunde ist der Unterschied der Frequenzen: <i>f</i><sub>S</sub> = <i>f</i>₁ − <i>f</i>₂.</li><li><b>Gewichte</b> · Mehr Masse an der Zinke macht die Gabel langsamer, oben mehr als unten.</li><li><b>Dopplereffekt</b> · Bewegt sich die Gabel auf dich zu, werden die Schallwellen vor ihr zusammengeschoben. Der Ton wird höher. Beim Schritttempo sind es nur wenige Hertz. Zusammen mit der ruhenden Gabel hörst du sie als Schwebung.</li>';
  constructor(app) {
    super(); const mein = t => /^(Resonanzstimmgabel|Anschlaghammer|Paar Stimmgabeln 1700 Hz)/.test(t.n); this.richteEin(app, { name: 'Stimmgabeln', kurz: 'Stimmgabeln', modell: 'gabelplatz', mass: [1.0, .26, .5], stamm: ['A316', 2.86, 20.25], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['stimmgabeln', 'gabel1700']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true), nur = (f, ...a) => ({ ...f, wenn: () => a.includes(this.art) && (!f.wenn || f.wenn()) });
    this.felder = [this.wahl('Versuch', 'art', ['Resonanz', 'Schwebung', 'Dopplereffekt'], i => { this.waehle(i); P(); }), nur(this.wahl('Satz', 'satz', ['helle Kästen', 'dunkle Kästen'], i => { this.satz = i; this.stumm(); }), 0, 1),
      nur(tasten(knopf('Linke Gabel anschlagen', () => this.schlage(0), true), knopf('Rechte Gabel anschlagen', () => this.schlage(1))), 0), nur(tasten(knopf(() => this.fest[0] ? 'Linke loslassen' : 'Linke festhalten', () => { this.fest[0] = !this.fest[0]; }), knopf(() => this.fest[1] ? 'Rechte loslassen' : 'Rechte festhalten', () => { this.fest[1] = !this.fest[1]; })), 0),
      nur(tasten(knopf('Beide anschlagen', () => { this.schlage(0); this.schlage(1); }, true), knopf('Nur die rechte', () => { this.stumm(); this.schlage(1); })), 1), nur(this.regler('Abstand der Kästen', 'ab', 5, 50, 5, 'cm'), 0), nur(this.wahl('Öffnungen der Kästen', 'weg', ['zueinander', 'voneinander weg']), 0),
      nur(this.wahl('Schiebegewichte an der rechten Gabel', 'nG', ['keine', 'eins', 'zwei']), 0, 1), nur({ ...this.regler('Höhe der Gewichte über dem Bogen', 'hG', 1, 11, .5, 'cm', 1), wenn: () => this.nG > 0 }, 0, 1),
      nur(tasten(knopf('Beide anschlagen', () => { this.schlage(0); this.schlage(1); }, true), knopf('Nur die bewegte', () => { this.stumm(); this.schlage(0); })), 2), nur(this.regler('Tempo der bewegten Gabel', 'v', .2, 3, .1, 'm/s', 1), 2), nur(tasten(knopf(() => this.faehrt ? 'Anhalten' : 'Hin und her bewegen', () => { this.faehrt = this.faehrt ? 0 : 1; }), knopf('Einmal zum Handy hin', () => { this.x = DB[0]; this.faehrt = 2; }, false, () => this.faehrt > 0)), 2),
      { art: 'bild', name: 'Mitschrieb des Handys: Lautstärke über der Zeit in s', b: 340, h: 116, zeichne: (g, b, h) => this.zeichneSpur(g, b, h) }, this.wahl('Mitschrieb', 'steht', ['läuft', 'angehalten']),
      nur(this.regler('Gezählte Schwebungen in 2 s', 'z', 0, 30, 1, ''), 1), nur(this.regler('Gezählte Schwebungen in 1 s', 'z', 0, 30, 1, ''), 2), nur(tasten(knopf('Messung eintragen', () => { this.liste[this.art].push(this.art === 1 ? { n: this.nG, h: this.hG, f: this.z / 2 } : { v: this.v, f: this.z }); if (this.liste[this.art].length > 8) this.liste[this.art].shift(); Ton.riegel(); }), knopf('Tabelle leeren', () => { this.liste[this.art] = []; }, false, () => !this.liste[this.art].length)), 1, 2),
      nur({ art: 'bild', name: 'Messwerte', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Gewichte', 60], ['Höhe / cm', 165], ['Schwebungen je s', 275]], this.liste[1].map(q => [q.n, q.n ? zahl(q.h, 1) : '–', zahl(q.f, 1)])), wenn: () => this.liste[1].length > 0 }, 1), nur({ art: 'bild', name: 'Messwerte', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Tempo / m/s', 90], ['Schwebungen je s', 240]], this.liste[2].map(q => [zahl(q.v, 1), zahl(q.f)])), wenn: () => this.liste[2].length > 0 }, 2),
      nur({ art: 'bild', name: 'Schwebungen je Sekunde über dem Tempo', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 3, 'v in m/s'], y: [0, 20, 'fₛ in Hz'], rand: [40, 14, 14, 28], ny: 4 }, [{ farbe: '#ffd05a', punkte: this.liste[2].map(q => [q.v, q.f]) }]), wenn: () => this.liste[2].length > 1 }, 2)];
  }
  beginne() { Object.assign(this, { art: 0, satz: 0, ab: 20, weg: 0, nG: 0, hG: 8, v: 1, steht: 0, z: 5, liste: [[], [], []], q: [[0, 0], [0, 0]], fest: [false, false], hub: [0, 0], x: DB[0], tempo: 0, faehrt: 0, ph: 0, spur: [], zeit: 0, abX: .2, dreh: 0, richtung: 1, ziel: null }); }
  stumm() { this.q = [[0, 0], [0, 0]]; }
  waehle(i) { this.stumm(); Object.assign(this, { art: i, fest: [false, false], spur: [], faehrt: 0, x: DB[0], tempo: 0, nG: i === 1 ? 2 : 0, steht: 0 }); }
  get f() { return this.art === 2 ? [doppler(SG.hoch, this.tempo), SG.hoch] : [SG.f, verstimmt(this.nG, this.hG)]; }
  get a() { return this.q.map(z => hypot(...z)); }
  get summe() { return hypot(this.q[0][0] + this.q[1][0], this.q[0][1] + this.q[1][1]); }
  schlage(i) { this.fest[i] = false; const w = random() * 2 * PI; this.q[i] = [cos(w), sin(w)]; this.hub[i] = 1; Ton.aufprall(this.art === 2 ? .25 : .3, this.art === 2 ? 2400 : 900); this.app.unruhe(3000); }
  leer(an) { if (!an) return; if (this.art) { this.schlage(0); this.schlage(1); } else if (this.a[0] > .15 && !this.fest[0]) this.fest[0] = true; else this.schlage(0); }
  still() { dauerton(0, 0, 'gabel0'); dauerton(0, 0, 'gabel1'); } geschlossen() { super.geschlossen(); this.stumm(); this.faehrt = 0; this.still(); } raeumeEin() { this.still(); super.raeumeEin(); }
  tipp() {
    const [a, b] = this.a; if (this.art === 1) return !this.nG ? 'Beide Gabeln klingen gleich. Schraube ein Gewicht an die rechte.' : a < .1 || b < .1 ? 'Schlage beide Gabeln gleich stark an.' : 'Hörst du, wie der Ton an- und abschwillt? Halte den Mitschrieb an und zähle.'; if (this.art === 2) return a < .06 ? 'Schlage beide Gabeln an und bewege dann die linke zum Handy hin. Du kannst sie auch selbst ziehen.' : abs(this.tempo) > .05 ? 'Der bewegte Ton ist etwas höher oder tiefer als der ruhende. Zusammen schweben sie.' : 'Bewege die linke Gabel, solange beide klingen.';
    if (this.fest[0] && b > .03) return this.nG ? 'Es bleibt fast still. Die Frequenzen passen nicht mehr zusammen.' : 'Die linke Gabel schweigt, und doch hörst du einen Ton. Die rechte wurde nur durch die Luft angeregt.'; if (this.fest[0]) return this.nG ? 'Es bleibt still. Die rechte Gabel hat mit dem Gewicht eine andere Frequenz.' : 'Lass los, schlage die linke Gabel an und warte etwa drei Sekunden.'; return a > .1 ? 'Warte etwa drei Sekunden und halte die linke Gabel dann fest (Leertaste).' : this.nG ? 'Schlage die linke Gabel an, warte und halte sie fest. Klingt die rechte jetzt auch?' : 'Schlage die linke Gabel an. Berühre die rechte nicht.';
  }
  blick() { const w = this.t.ort.g; return this.art === 2 ? { mitte: this.welt(-.06, .07, -.02), w, a: 0, b: .34, breite: .98, hoch: .3, von: .4, bis: 2.8 } : { mitte: this.welt(0, .1, 0), w, a: .42, b: .26, breite: max(.55, .42 + this.ab / 100), hoch: .34, von: .4, bis: 2.2 }; }
  zeichneSpur(g, b, h) {
    const T = ZEIT[this.art], H = h - 18, m = H / 2, X = t => 6 + (t + T) / T * (b - 12); g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); const s = T > 6 ? 2 : T > 2 ? .5 : .25; g.lineWidth = 1; for (let t = -T; t <= 1e-6; t += s) { g.strokeStyle = '#26414e'; strich(g, X(t), 0, X(t), H); if (abs(t / s % 2) < .01) schrift(g, zahl(t + T, s < 1 ? 1 : 0), klemm(X(t), 12, b - 14), h - 8, 10.5, '#8fb1bf', 500); }
    const S = this.spur, e = S.at(-1)?.[0] ?? 0; g.fillStyle = '#6fd39a'; g.beginPath(); S.forEach(([t, y], i) => { const x = X(t - e), k = min(1, y / 1.7) ** .7 * (m - 4) + .7; i ? g.lineTo(x, m - k) : g.moveTo(x, m - k); }); for (let i = S.length - 1; i >= 0; i--) g.lineTo(X(S[i][0] - e), m + min(1, S[i][1] / 1.7) ** .7 * (m - 4) + .7); g.closePath(); if (S.length > 1) g.fill();
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = () => { const n = new THREE.Group(); g.add(n); return n; }; T.kasten = seiten.map(() => { const n = leer(); n.userData.satz = ARTEN.map(a => W.gruppe(s => gabelkasten(s, a), 0, 0, 0, n)); n.userData.filz = W.gruppe(s => s.dazu('sgfilz', rundkasten(.02, .045, .042, .006), 0, 0, 0), 0, ZF + .09, 0, n); return n; });
    T.gewichte = seiten.map(v => { const n = new THREE.Group(); T.kasten[1].add(n); n.position.set(0, 0, v * .0111); n.rotation.y = v > 0 ? 0 : PI; n.userData.satz = ARTEN.map(a => W.gruppe(s => schiebegewicht(s, a), 0, 0, 0, n)); return n; }); T.hammer = [0, 1].map(() => W.gruppe(anschlaghammer)); T.lager = W.gruppe(s => lage(s, [-.17, .0126, .13], [0, .12, 0], anschlaghammer));
    T.fest = leer(); W.gruppe(s => { klotz(s); lage(s, [0, .012, 0], [0, 0, 0], gabel1700); }, 0, 0, 0, T.fest); T.fest.position.set(RUHE[0], 0, RUHE[1]); T.lauf = leer(); W.gruppe(s => { klotz(s); lage(s, [0, .012, 0], [0, 0, 0], gabel1700); }, 0, 0, 0, T.lauf); T.spur = W.gruppe(s => s.kasten('papier', DB[1] - DB[0] + .1, .0006, .09, (DB[0] + DB[1]) / 2, .0004, .02).kasten('blau', .002, .0004, .09, DB[0], .0009, .02).kasten('blau', .002, .0004, .09, DB[1], .0009, .02)); T.handy = tonhandy(W, HX, .004, HZ, -1.3); T.ort = W.g.children.at(-1);
    for (const i of [0, 1]) this.griff(T.kasten[i], [.05, .18, .05], [0, .13, 0], () => this.fest[i] ? 'Filz abnehmen' : this.a[i] > .15 && !this.art ? 'Gabel mit dem Filz festhalten' : 'Gabel anschlagen', () => { if (this.fest[i]) this.fest[i] = false; else if (this.a[i] > .15 && !this.art) this.fest[i] = true; else this.schlage(i); }); this.griff(T.fest, [.05, .13, .05], [0, .08, 0], () => 'Ruhende Gabel anschlagen', () => this.schlage(1));
    this.ziehgriff(T.lauf, [.08, .14, .08], [0, .07, 0], () => 'Gabel anschlagen (ziehen: bewegen)', { entlang: [1, 0, 0], beginn: () => { this.faehrt = 0; this.ziel = this.x; return this.x; }, zieh: (d, a) => { this.ziel = klemm(a + d, DB[0], DB[1]); }, lass: () => { this.ziel = null; } }, () => this.schlage(0)); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.handy) return; const d = this.art === 2, X = this.abX / 2 + .09; T.kasten.forEach((n, i) => { n.visible = !d; n.position.set(i ? X : -X, 0, -.05); n.rotation.y = (i ? PI : 0) + this.dreh * PI; n.userData.satz.forEach((m, j) => { m.visible = j === this.satz; }); n.userData.filz.visible = this.fest[i]; }); T.gewichte.forEach((n, i) => { n.visible = i < this.nG; n.position.y = ZF + .026 + this.hG / 100; n.userData.satz.forEach((m, j) => { m.visible = j === this.satz; }); });
    T.hammer.forEach((n, i) => { const h = this.hub[i], an = h > 0; n.visible = an; if (!an) return; const w = -.5 * (1 - h) - .02, gx = d ? i ? RUHE[0] : this.x : i ? X : -X, gz = d ? i ? RUHE[1] : .02 : -.05, gy = d ? .1 : ZF + .115; n.rotation.set(0, -PI / 2 + .0, w); n.position.set(gx, gy + .02 * (1 - h), gz + .16); }); T.lager.visible = !d && !this.hub.some(h => h > 0); T.fest.visible = T.lauf.visible = T.spur.visible = d; T.lauf.position.set(this.x, 0, .02); T.ort.position.x = d ? .37 : .13; T.ort.position.z = d ? .12 : HZ;
    const s = this.summe, [a, b] = this.a, f = this.f; T.handy(s > .012 ? a > 3 * b ? f[0] : b > 3 * a ? f[1] : (f[0] + f[1]) / 2 : null, s > .004 ? 78 + 20 * log10(s) : 34);
  }
  aktualisiere(dt) {
    let bewegt = false; const nach = (n, z, v) => { const u = z - (this[n] ?? z); this[n] ??= z; if (abs(u) < 1e-5) { this[n] = z; return; } this[n] += klemm(u, -v * dt, v * dt); bewegt = true; }; nach('abX', this.ab / 100, .5); nach('dreh', this.weg, 2.5); this.hub = this.hub.map(h => { if (h > 0) bewegt = true; return h > 0 ? max(0, h - dt / .3) : 0; }); const d = this.art === 2, n = max(1, Math.ceil(dt / .004)), h = dt / n;
    for (let i = 0; i < n; i++) { // kleine Schritte, damit der Mitschrieb jede Schwebung zeigt
      if (d) { let v = 0; if (this.faehrt) { v = this.faehrt === 2 ? this.v : this.richtung * this.v; } else if (this.ziel != null) v = klemm((this.ziel - this.x) / .06, -3, 3); this.tempo += (v - this.tempo) * (1 - exp(-h / .03)); this.x += this.tempo * h; if (this.x >= DB[1]) { this.x = DB[1]; if (this.faehrt === 2) this.faehrt = 0; this.richtung = -1; if (!this.faehrt) this.tempo = 0; } if (this.x <= DB[0]) { this.x = DB[0]; this.richtung = 1; if (!this.faehrt) this.tempo = 0; } if (abs(this.tempo) < .002 && !this.faehrt) this.tempo = 0; }
      if (d) this.q.forEach((z, j) => { const w = j ? 0 : 2 * PI * (this.f[0] - SG.hoch) * h, e = exp(-SG.frei * h), [x, y] = z; z[0] = e * (x * cos(w) - y * sin(w)); z[1] = e * (x * sin(w) + y * cos(w)); }); else klinge(this.q, h, kopplung(this.ab / 100, !this.weg), this.f, this.fest); this.zeit += h; if (!this.steht) this.spur.push([this.zeit, this.summe]);
    }
    if (!this.steht) { const T = ZEIT[this.art]; let k = 0; while (k < this.spur.length && this.spur[k][0] < this.zeit - T) k++; if (k) this.spur.splice(0, k); if (this.spur.length > 3200) this.spur = this.spur.filter((_, i) => i % 2); }
    const a = this.a, hier = this.app.steuerung.raum === this.raum, laut = (d ? .035 : .1) * (this.app.geraeteplatz.geraet === this ? 1 : .4); if (max(...a) < .003 && max(...a) > 0) this.stumm(); a.forEach((v, i) => { dauerton(hier && v > .004 ? laut * v : 0, this.f[i], 'gabel' + i); }); const klingt = a.some(v => v > .002); if (klingt || bewegt || this.tempo || this.faehrt || this.stand !== this.kennung) { this.stand = this.kennung; this.zeige(); } return klingt || bewegt || !!this.tempo || !!this.faehrt;
  }
  get kennung() { return [this.art, this.satz, this.nG, this.hG, this.weg, this.ab, this.fest].join(); }
}
