// Darda-Bahn aus Schrank A314-2, aufgebaut auf zwei Tischen: Am Stativ hängt die Bahn in einstellbarer Höhe, unten läuft
// sie flach aus. Vier Versuche: Bremsweg am Klotz (drei Bahnen nebeneinander, so wie auf dem Foto), Tempo an der
// Lichtschranke, Mindesthöhe für den Looping und Stoß auf ein zweites Auto.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, bild, ring, seiten, reihe, tief, quer } from './nachbau.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { knopf, tasten } from './messgeraete.js';
import { Doppeltisch } from './doppeltisch.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { diagramm } from './diagramm.js';
import { BAHN, AUTO, fahrbahnband, auto } from './bahnteile.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, sqrt, max, min, hypot, atan2, ceil, round, sign } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_dardabahn.mjs benutzt)
export const DB = { g: 9.81, m: .038, roll: .012, luft: .025, traeg: .97, x0: -1.22, flach: -.44, ende: 1.16, R: .135, sp: .011, loop: [.1, .56], klotz: [.008, .4], blende: .072, e: [.88, 0] }; // Auto 38 g; Rollreibung, Luftbremse 1/m, Trägheit der Räder; Start und Fuß der Rampe; Halbmesser der Loopings, Schwerpunkt über der Bahn; Klotz: Masse, Reibungskraft; Stoßzahlen
// Bahn als dichte Punktfolge [x, y, z, s, cos, sin]; h: Starthöhe, loopings: Zahl der Loopings, z: Querlage
export function bahn(h, loopings = 0, z = 0) {
  const P = [], dazu = (x, y, q) => P.push([x, y, q]), breit = DB.flach - DB.x0; for (let i = 0; i <= 60; i++) { const u = i / 60; dazu(DB.x0 + u * breit, h * (1 - u) ** 2, z); } let x = DB.flach, q = z;
  for (let l = 0; l < loopings; l++) { const X = DB.loop[l]; for (let k = 1; k <= 8; k++) dazu(x + (X - x) * k / 8, 0, q); for (let k = 1; k <= 72; k++) { const w = k / 72 * 2 * PI; dazu(X + sin(w) * DB.R, DB.R * (1 - cos(w)), q + .052 * k / 72); } x = X; q += .052; } for (let k = 1; k <= 12; k++) dazu(x + (DB.ende - x) * k / 12, 0, q);
  let s = 0; P.forEach((p, i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); p[3] = s; p[4] = (b[0] - a[0]) / d; p[5] = (b[1] - a[1]) / d; }); return P;
}
export function auf(P, s) { let a = 0, b = P.length - 1; if (s <= 0) return [...P[0]]; if (s >= P[b][3]) return [...P[b]]; while (b - a > 1) { const m = a + b >> 1; P[m][3] <= s ? a = m : b = m; } const u = (s - P[a][3]) / (P[b][3] - P[a][3] || 1), r = P[a].map((v, i) => v + (P[b][i] - v) * u), d = hypot(r[4], r[5]) || 1; r[4] /= d; r[5] /= d; return r; }
export const sBei = (P, x) => { for (let i = P.length - 1; i > 0; i--) if (P[i - 1][0] <= x && P[i][1] < 1e-6 && P[i - 1][1] < 1e-6) return P[i - 1][3] + (x - P[i - 1][0]); return 0; }; // Weg bis zur Stelle x auf dem letzten flachen Stück
// Schritt eines Autos: q = { s, v, m }; zurück kommt true, wenn es die Bahn verliert (oben im Looping zu langsam)
export function fahre(P, q, dt) {
  const n = max(1, ceil(dt / .001)), h = dt / n; for (let i = 0; i < n; i++) { const [, y, , , c, t] = auf(P, q.s), a = auf(P, q.s - .01), b = auf(P, q.s + .01); let d = atan2(b[5], b[4]) - atan2(a[5], a[4]); d -= 2 * PI * round(d / 2 / PI); const kr = d / .02, N = DB.g * c + q.v * q.v * kr * (kr > 1 ? DB.R / (DB.R - DB.sp) : 1); if (N < 0 && y > .02) return true;
    let u = -DB.g * t * DB.traeg; const r = DB.roll * max(0, N) + DB.luft * q.v * q.v; if (abs(q.v) < 1e-3 && abs(u) <= DB.roll * DB.g) { q.v = 0; return false; } u -= sign(q.v || u) * r; const v = q.v + u * h; q.v = v * q.v < 0 && abs(t) < .02 ? 0 : v; q.s = max(0, q.s + q.v * h); if (q.s === 0 && q.v < 0) q.v = 0; } return false;
}
export const stoss = (m1, v1, m2, v2, e) => { const p = m1 * v1 + m2 * v2, M = m1 + m2, d = v1 - v2; return [(p - m2 * e * d) / M, (p + m1 * e * d) / M]; };
// ---------------------------------------------------------------- Ende der Rechnung

const [KLOTZ, SCHRANKE, LOOPING, STOSS] = reihe(4), X_KLOTZ = .06, X_LS = [-.12, .75], X_ZWEI = .3, ZZ = [.12, 0, -.12], GEW = [0, 38];
neueMaterialien({ klotzholz: { color: '#c99a5e', roughness: .75 }, filz: { color: '#5a6b52', roughness: 1 }, waagerahmen: { color: '#e9eceb', roughness: .5 }, massgelb: { color: '#f2d64b', roughness: .7 }, zeigerrot: { color: '#d3262c', roughness: .6 } });
MODELLE.dardaplatz = { baue: s => { // Stativrahmen aus zwei Stangen wie auf dem Foto, mit Tischklemmen; daneben Höhenmaßstab
  for (const v of seiten) { s.zyl('chrom', .0065, .84, DB.x0 - .03, .4, v * .23, { n: 22 }).kasten('muffengrau', .085, .014, .036, DB.x0 - .055, .009, v * .23).kasten('muffengrau', .014, .1, .036, DB.x0 - .0935, -.034, v * .23).kasten('muffengrau', .05, .012, .036, DB.x0 - .0755, -.078, v * .23).zyl('metall', .0045, .05, DB.x0 - .058, -.066, v * .23, { n: 12 }).zyl('schwarz', .013, .006, DB.x0 - .058, -.043, v * .23, { n: 20 }).zyl('metall', .003, .04, DB.x0 - .058, -.09, v * .23, { ...tief, n: 10 }); }
}, schatten: [.15] };
const schranke = s => { for (const v of seiten) s.kasten('kwschwarz', .014, .05, .012, 0, .025, v * .036).zyl('rot', .002, .001, 0, .014, v * .0298, { ...tief, n: 10 }); s.kasten('kwschwarz', .014, .012, .084, 0, .056, 0).kasten('metall', .004, .05, .004, 0, .085, 0); s.rohr('schwarz', [[0, .05, -.042], [.02, .004, -.08], [.0, .003, -.16]], .0016, 12); };

export class Dardabahn extends Doppeltisch {
  titel = 'Darda-Bahn';
  wissen = '<li><b>Bremsweg</b> · Unten schiebt das Auto den Klotz, bis es steht. Miss, wie weit er rutscht. Was bewirkt die doppelte Starthöhe, was die doppelte Masse?</li><li><b>Lichtschranke</b> · Aus Autolänge und Dunkelzeit folgt das Tempo. Vergleiche m · g · h oben mit ½ · m · v² unten. Wo bleibt der Rest?</li><li><b>Looping</b> · Suche die kleinste Starthöhe, bei der das Auto oben nicht herunterfällt. Reibungsfrei wären es zweieinhalb Halbmesser.</li><li><b>Stoß</b> · Ein Auto trifft auf ein stehendes. Vergleiche den Impuls vorher und nachher, mit Federstoßstange und mit Knete.</li><li><b>Masse</b> · Klebe ein Gewicht auf das Auto. Wird es unten schneller?</li>';
  verbinde() {} zieheKabel() { return false; }
  constructor(app) {
    super(); this.reihen = [4.25, 5.4, 3.1, 6.5]; const mein = t => ['bahnstuecke', 'loopingRot', 'loopingBlau', 'autosilber', 'autoblau', 'autorot', 'bahnkarton'].includes(t.modell); this.richteEin(app, { name: 'Darda-Bahn am Stativ', kurz: 'Darda-Bahn', modell: 'dardaplatz', mass: [2.6, .84, .56], teile: mein, einzeln: t => mein(t) && t.modell !== 'bahnkarton', leiste: [0, 0, 0] }); this.t.u = ['dardabahn']; this.beginne(); const nur = (f, ...a) => ({ ...f, wenn: () => a.includes(this.art) && (!f.wenn || f.wenn()) }), fest = () => this.faehrt;
    const hoehe = (name, key, ...a) => nur({ ...this.regler(name, key, 15, 75, 1, 'cm', 0, v => { this[key] = v; this.zurueck(); }), fest }, ...a), masse = (name, key, ...a) => nur({ ...this.wahl(name, key, ['Auto allein, 38 g', 'mit Gewicht, 76 g'], i => { this[key] = i; this.zurueck(); }), fest }, ...a);
    this.felder = [
      { ...this.wahl('Versuch', 'art', ['Bremsweg', 'Tempo', 'Looping', 'Stoß'], i => { this.art = i; this.zurueck(); this.app.geraeteplatz.passe(true); }), fest }, hoehe('Starthöhe der Bahnen 1 und 2', 'h', KLOTZ), hoehe('Starthöhe der Bahn 3', 'h3', KLOTZ), hoehe('Starthöhe', 'h', SCHRANKE, LOOPING, STOSS), nur({ ...this.wahl('Loopings', 'zahl_', ['einer', 'zwei'], i => { this.zahl_ = i; this.zurueck(); }), fest }, LOOPING),
      nur({ ...this.wahl('Auto auf Bahn 2', 'g2', ['ohne Gewicht, 38 g', 'mit Gewicht, 76 g'], i => { this.g2 = i; this.zurueck(); }), fest }, KLOTZ), masse('Startendes Auto', 'g1', SCHRANKE, LOOPING, STOSS), masse('Stehendes Auto', 'g2', STOSS), nur({ ...this.wahl('Zwischen den Autos', 'knete', ['Feder', 'Knete'], i => { this.knete = i; this.zurueck(); }), fest }, STOSS),
      tasten(knopf(() => this.bereit ? 'Loslassen' : 'Zurück zum Start', () => this.leer(true), true)), this.wahl('Zeit', 'lupe', ['normal', 'Zeitlupe']),
      nur({ art: 'werte', liste: [['Dunkelzeit an der Schranke', () => this.zeiten.length ? zahl(this.zeiten[0][2] * 1000, 1) + ' ms' : '–'], ['Länge des Autos', () => zahl(DB.blende * 100, 1) + ' cm']] }, SCHRANKE), nur({ art: 'werte', liste: [['Halbmesser des Loopings', () => '13,5 cm'], ['Letzte Fahrt', () => this.ergebnis || '–']] }, LOOPING),
      nur({ art: 'bild', name: 'Protokoll der beiden Lichtschranken', b: 340, h: 110, zeichne: (g, b, h) => tabelle(g, b, h, [['Schranke', 60], ['Auto', 160], ['Dunkelzeit', 270]], this.zeiten.slice(0, 4).map(([i, a, t]) => [i + 1, ['rot', 'blau'][a], zahl(t * 1000, 1) + ' ms'])) }, STOSS),
      nur(tasten(knopf(() => this.art === KLOTZ ? 'Bremswege ablesen' : 'Messwert eintragen', () => this.trageEin(), false, () => !this.fertig || this.drin), knopf('Tabelle leeren', () => { this.liste[this.art] = []; }, false, () => !this.liste[this.art].length)), KLOTZ, SCHRANKE, LOOPING), nur({ art: 'bild', name: 'Messwerttabelle', b: 340, h: 236, zeichne: (g, b, h) => tabelle(g, b, h, [[['m / g', 60], ['h / cm', 170], ['Weg / cm', 280]], [['m / g', 60], ['h / cm', 170], ['t / ms', 280]], [['Loopings', 50], ['m / g', 130], ['h / cm', 200], ['Fahrt', 285]], []][this.art], this.liste[this.art]), wenn: () => this.liste[this.art]?.length > 0 }, KLOTZ, SCHRANKE, LOOPING),
      nur({ art: 'bild', name: 'Bremsweg über der Starthöhe', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 80, 'h in cm'], y: [0, 108, 'Weg in cm'], rand: [38, 18, 12, 26] }, [38, 76].map((m, i) => ({ farbe: ['#ffd35a', '#7fd0ff'][i], punkte: this.liste[0].filter(q => q[0] === m).map(q => [q[1], q[3]]) }))) }, KLOTZ),
      this.wahl('Blick', 'sicht', ['ganze Bahn', 'unten', 'mit dem Auto'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  beginne() { Object.assign(this, { art: KLOTZ, h: 30, h3: 60, zahl_: 0, g1: 0, g2: 0, knete: 0, lupe: 0, sicht: 0, liste: [[], [], [], []] }); this.zurueck(); }
  get faehrt() { return !this.bereit && !this.fertig; }
  hoeheVon(i) { return (this.art === KLOTZ && i === 2 ? this.h3 : this.h) / 100; }
  zurueck() {
    const n = this.art === KLOTZ ? 3 : 1; this.bahnen = reihe(n).map(i => bahn(this.hoeheVon(i), this.art === LOOPING ? this.zahl_ + 1 : 0, n > 1 ? ZZ[i] : 0)); this.autos = this.bahnen.map((P, i) => ({ P, s: .045, v: 0, m: DB.m * (1 + (this.art === KLOTZ ? (i === 1 ? this.g2 : 0) : this.g1)), farbe: i, frei: null, bahn: i })); if (this.art === STOSS) this.autos.push({ P: this.bahnen[0], s: sBei(this.bahnen[0], X_ZWEI), v: 0, m: DB.m * (1 + this.g2), farbe: 1, frei: null, bahn: 0 });
    Object.assign(this, { bereit: true, fertig: false, drin: false, wege: [null, null, null], klotz: [0, 0, 0], rauh: reihe(3).map(() => 1 + .05 * (Math.random() + Math.random() - 1)), zeiten: [], ergebnis: '', dunkel: {}, t_: 0, getroffen: false }); this.neueBahn?.(); this.zeige?.(); this.app?.unruhe(500);
  }
  leer(an) { if (!an) return; if (this.bereit) { this.bereit = false; Ton.rutscht(); } else this.zurueck(); this.app.unruhe(); }
  tasten = { KeyL: () => this.leer(true) };
  trageEin() { const l = this.liste[this.art]; this.drin = true; if (this.art === KLOTZ) reihe(3).forEach(i => { const w = round(this.wege[i] * 200) / 2; l.push([round(this.autos[i].m * 1000), i === 2 ? this.h3 : this.h, zahl(w, 1), w]); }); if (this.art === SCHRANKE && this.zeiten.length) l.push([round(this.autos[0].m * 1000), this.h, zahl(this.zeiten[0][2] * 1000, 1)]); if (this.art === LOOPING) l.push([this.zahl_ + 1, round(this.autos[0].m * 1000), this.h, this.ergebnis]); while (l.length > 10) l.shift(); Ton.riegel(); }
  tipp() {
    if (this.bereit) return ['Bahn 3 startet doppelt so hoch wie die beiden anderen. Wie weit rutscht dort der Klotz?', 'Schätze zuerst, wie schnell das Auto unten ist. Dann lass es los.', 'Reicht die Höhe für den Looping? Beginne tief und taste dich nach oben.', 'Was macht das rote Auto nach dem Stoß, was das blaue?'][this.art]; if (this.faehrt) return 'Die Zeitlupe zeigt dir, was am Klotz, im Looping oder beim Stoß passiert.';
    return ['Lies am Maßband ab, wie weit jeder Klotz gerutscht ist, und trage die Werte ein.', 'Teile die Länge des Autos durch die Dunkelzeit.', this.ergebnis === 'geschafft' ? 'Geschafft. Geht es auch mit weniger Höhe?' : 'Das Auto war oben zu langsam. Starte höher.', 'Berechne aus den Dunkelzeiten die Geschwindigkeiten und daraus die Impulse.'][this.art];
  }
  blick() { const w = this.t.ort.g; if (this.sicht === 2) { const q = this.autos[this.art === KLOTZ ? 2 : 0], p = q.frei ? [q.frei.x, q.frei.y] : auf(q.P, q.s); return { mitte: this.welt(p[0], p[1] + .04, 0), w, a: .3, b: .2, breite: .6, hoch: .45, von: .5, bis: 1.2 }; } if (this.sicht) return { mitte: this.welt(this.art === LOOPING ? .2 : .25, this.art === LOOPING ? .15 : .03, 0), w, a: 0, b: this.art === KLOTZ ? .6 : .42, breite: this.art === STOSS ? 1.3 : 1, hoch: .5, von: .6, bis: 1.9 }; return { mitte: this.welt(0, .3, 0), w, a: .6, b: .28, breite: 2.05, hoch: 1, von: 1, bis: 3 }; }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}, leer = (z = g) => { const G = new THREE.Group(); z.add(G); return G; }; T.bahn = leer(); T.quer = reihe(3).map(i => W.gruppe(s => { s.zyl('chrom', .0055, .52, DB.x0 - .03, 0, 0, { ...tief, n: 20 }); for (const v of seiten) lage(s, [DB.x0 - .03, 0, v * .23], [0, 0, 0], q => q.kasten('muffengrau', .03, .032, .03, 0, 0, 0).zyl('schwarz', .006, .02, -.024, 0, 0, { ...quer, n: 14 })); }));
    T.auto = reihe(3).map(i => { const G = leer(), L = W.gruppe(s => auto(s, ['lokrot', 'modellblau', 'modellsilber'][i], i === 2 ? 'autopink' : null), 0, 0, 0, G); G.gew = W.gruppe(s => s.kasten('messing', .024, .012, .022, -.004, .029, 0), 0, 0, 0, G); return G; }); T.klotz = reihe(3).map(i => W.gruppe(s => s.kasten('klotzholz', .03, .034, .036, .015, .0185, 0).kasten('filz', .028, .0016, .037, .015, .001, 0), 0, 0, 0)); T.knete = W.gruppe(s => s.dazu('knetegelb', new THREE.SphereGeometry(.008, 18, 12)), 0, .01, 0); T.feder = W.gruppe(s => { for (const i of reihe(4)) ring(s, 'chrom', .0055, .0007, i * .003, .01, 0, 0, PI / 2); });
    T.ls = X_LS.map(x => W.gruppe(schranke, x, 0, 0)); T.band = W.gruppe(s => bild(s, 'laufband120', 1.2, .024, .6, .0012, 0, -PI / 2)); T.mass = W.gruppe(s => { s.kasten('muffengrau', .07, .02, .05, 0, .01, 0).kasten('massgelb', .028, .8, .004, 0, .41, 0); for (const i of reihe(81)) s.kasten('schwarz', i % 10 ? i % 5 ? .008 : .013 : .026, .0009, .0042, i % 10 ? -.014 + (i % 5 ? .004 : .0065) : 0, .01 + i * .01, .0002); for (const i of reihe(8)) s.kasten('rot', .028, .003, .0043, 0, .01 + (i + 1) * .1, .0002); }, DB.x0 + .06, 0, -.2); T.zeiger = W.gruppe(s => s.kasten('zeigerrot', .06, .003, .006, -.02, 0, .006).kasten('zeigerrot', .012, .014, .007, .012, 0, .006), DB.x0 + .06, 0, -.2);
    T.waage = W.gruppe(s => { s.kasten('waagerahmen', .15, .022, .19, .93, .011, .17).kasten('metall', .12, .003, .12, .93, .0235, .15).kasten('scheibendunkel', .05, .001, .018, .93, .0225, .243); }); this.griff(g, [.16, .7, .5], [DB.x0 + .05, .4, 0], () => this.bereit ? 'Loslassen' : 'Zurück zum Start', () => this.leer(true)); this.neueBahn(); this.zeige();
  }
  neueBahn() { // Bahnstücke zur neuen Höhe: Rampe und Auslauf orange, blaue Laschen dazwischen, Loopings bunt
    const T = this.T; if (!T?.bahn) return; const key = [this.art, this.h, this.h3, this.zahl_].join(); if (key === this.gebaut && T.bahn.children.length) return; this.gebaut = key; const N = this.t.koerper?.userData.netze || []; for (const G of [...T.bahn.children]) { G.traverse(n => { if (n.isMesh) { n.geometry.dispose(); const i = N.indexOf(n); if (i >= 0) N.splice(i, 1); } }); G.removeFromParent(); }
    this.W.gruppe(s => this.bahnen.forEach((P, i) => {
      const y = .0022, stueck = (m, a, b) => { const l = P.slice(a, b + 1).map(p => [p[0], p[1] + y, p[2]]); if (l.length > 1) fahrbahnband(s, m, l); }; let a = 0; const gr = [[0, 60, 'bahnorange']]; let q = 60; if (this.art === LOOPING) for (const l of reihe(this.zahl_ + 1)) { gr.push([q, q + 8, 'bahnorange'], [q + 8, q + 44, 'bahngruen'], [q + 44, q + 80, l ? 'bahnblau' : 'bahnrot']); q += 80; } gr.push([q, P.length - 1, 'bahnorange']); for (const [u, v, m] of gr) stueck(m, u, v);
      for (const u of [30, 60, q + 4, q + 8]) { const p = P[min(u, P.length - 1)]; lage(s, [p[0], p[1] + .0005, p[2]], [0, 0, atan2(p[5], p[4])], w => w.kasten('modellblau', .05, .0018, .026, 0, -.0006, 0)); } const p = P[0]; s.kasten('klotzholz', .05, .006, .05, p[0] - .005, p[1] - .004, p[2]).kasten('muffengrau', .016, .014, .02, p[0] - .025, p[1] - .012, p[2]);
    }), 0, 0, 0, T.bahn);
  }
  zeige() {
    const T = this.T; if (!T?.auto) return; const A = this.art; T.quer.forEach((n, i) => { const h = i === 0 ? this.hoeheVon(0) : i === 1 && A === KLOTZ ? this.h3 / 100 : .8; n.visible = i !== 1 || A === KLOTZ && abs(this.h3 - this.h) > 3; n.position.y = h - .02; if (i === 2) n.position.y = .8; });
    T.auto.forEach((G, i) => { const q = this.autos[i]; G.visible = !!q; if (!q) return; if (q.frei) { G.position.set(q.frei.x, q.frei.y, q.frei.z); G.rotation.z = q.frei.w; } else { const p = auf(q.P, q.s); G.position.set(p[0], p[1] + .0025, p[2]); G.rotation.z = atan2(p[5], p[4]); } G.gew.visible = q.m > DB.m * 1.5; }); T.klotz.forEach((n, i) => { n.visible = A === KLOTZ; n.position.set(X_KLOTZ + this.klotz[i], .0025, ZZ[i]); });
    T.knete.visible = A === STOSS && !!this.knete; T.feder.visible = A === STOSS && !this.knete; if (A === STOSS) { const p = auf(this.autos[1].P, this.autos[1].s); T.knete.position.x = p[0] - .04; T.feder.position.x = p[0] - .048; } T.ls[0].visible = A === SCHRANKE || A === STOSS; T.ls[1].visible = A === STOSS; T.ls[0].position.x = A === SCHRANKE ? .1 : X_LS[0]; T.band.visible = A === KLOTZ; T.band.position.set(X_KLOTZ, 0, .19); T.zeiger.position.y = .01 + this.hoeheVon(0) + .0; T.waage.visible = A !== KLOTZ && A !== LOOPING;
  }
  aktualisiere(dt) {
    if (!this.faehrt) return false; const h = this.lupe ? dt * .1 : dt, n = max(1, ceil(h / .002)), e = h / n, A = this.art, a = this.autos; this.t_ += h;
    for (let j = 0; j < n; j++) {
      a.forEach((q, i) => {
        if (q.frei) { const f = q.frei; f.vy -= DB.g * e; f.x += f.vx * e; f.y += f.vy * e; f.w += f.o * e; if (f.y < .012) { f.y = .012; if (f.vy < -.4) { f.vy *= -.28; f.o *= .5; Ton.plopp(.5); } else { f.vy = 0; f.o = 0; f.w = round(f.w / PI) * PI; if (abs(cos(f.w) + 1) < .1) f.y = .026; } f.vx *= .985; } const M = DB.loop.find(X => abs(f.x - X) < DB.R - .01); if (M === undefined && f.y < .25) f.vx *= .9; return; }
        if (A === KLOTZ) { const x0 = sBei(q.P, X_KLOTZ) - DB.blende / 2 + this.klotz[i]; if (q.s >= x0 && q.v > 0) { if (!q.schiebt) { q.schiebt = true; q.v *= q.m / (q.m + DB.klotz[0]); Ton.plopp(.6); } const M = q.m + DB.klotz[0], b = (DB.klotz[1] * this.rauh[i] + DB.roll * q.m * DB.g) / M; q.v = max(0, q.v - b * e); q.s += q.v * e; this.klotz[i] += q.v * e; if (!q.v) this.wege[i] = this.klotz[i]; return; } }
        if (fahre(q.P, q, e)) { const p = auf(q.P, q.s); q.frei = { x: p[0], y: p[1], z: p[2], vx: q.v * p[4], vy: q.v * p[5], w: atan2(p[5], p[4]), o: -3 }; this.ergebnis = 'abgestürzt'; }
      });
      if (A === STOSS && a[0].s + DB.blende + .012 >= a[1].s && a[0].v > a[1].v) { [a[0].v, a[1].v] = stoss(a[0].m, a[0].v, a[1].m, a[1].v, DB.e[this.knete]); a[0].s = a[1].s - DB.blende - .012; if (!this.getroffen) { this.getroffen = true; this.knete ? Ton.plopp(.8) : Ton.glocke(.06); } }
      if (A === SCHRANKE || A === STOSS) (A === SCHRANKE ? [.1] : X_LS).forEach((x, l) => { const sx = sBei(a[0].P, x); a.forEach((q, i) => { const k = l + '' + i, drin = abs(q.s - sx) < DB.blende / 2; if (drin && this.dunkel[k] === undefined) { this.dunkel[k] = 0; Ton.rad(); } if (drin && this.dunkel[k] >= 0) this.dunkel[k] += e; if (!drin && this.dunkel[k] > 0) { this.zeiten.push([l, i, this.dunkel[k]]); this.dunkel[k] = -1; } }); });
    }
    const ende = q => q.P.at(-1)[3] - .06; for (const q of a) if (!q.frei && q.s > ende(q)) { if (q.v > .1) Ton.plopp(.4); q.s = ende(q); q.v = 0; q.da = true; } if (A === LOOPING && a[0].da) this.ergebnis = 'geschafft';
    if (A === KLOTZ ? this.wege.every(w => w !== null) : a.every(q => q.frei ? abs(q.frei.vx) < .02 && !q.frei.vy || this.t_ > 6 : !q.v && this.t_ > .4)) { this.fertig = true; if (A === LOOPING && !this.ergebnis) this.ergebnis = 'zu langsam'; } this.zeige(); return true;
  }
}
