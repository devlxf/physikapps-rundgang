// Gartenbahn aus Schrank A314-2, aufgebaut auf dem Fußboden vorn in A314: Kreis oder Oval mit zwei Metern Gerade.
// Zwei Versuche in einem Aufbau: das Tempo messen, mit Lichtschranken oder mit einem Handyvideo, und die
// Abschussvorrichtung auf dem Wagen. Auf der Geraden fällt die Kugel in den Trichter zurück, in der Kurve nicht.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, kugel, bild, seiten, reihe } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { rundeck } from './laborgeraete.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { diagramm } from './diagramm.js';
import { LGB, LOK, PRITSCHE, KW, gleis, gleisbogen, lok, treibrad, kuppelstange, niederbord, abschuss, trafo, reglerknopf } from './bahnteile.js';
import { Flug, KB, ruht } from './kugelwagen.js';
import { GERAEUSCH as Ton } from './ton.js';
import { amTerminal } from './bodenkabel.js';

const { PI, sin, cos, abs, atan2, max, min, floor, round, hypot } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_gartenbahn.mjs benutzt)
export const GB = { R: .6, G: 2.1, vorn: .118, wagen: .319, null: -1, ls1: -.8 }; // Halbmesser, Länge der Geraden; Lokmitte bis Spitze, Abstand Lok–Wagen; Nullpunkt des Maßbands und erste Lichtschranke
export const umfang = G => 2 * G + 2 * PI * GB.R;
// Punkt des Gleises: s läuft gegen den Uhrzeigersinn und beginnt links auf der vorderen Geraden (beim Kreis ganz vorn); [x, z, Richtung]
export function stelleBei(s, G) {
  const U = umfang(G), B = PI * GB.R, R = GB.R; s = (s % U + U) % U; if (s < G) return [s - G / 2, R, 0]; if (s < G + B) { const w = (s - G) / R; return [G / 2 + R * sin(w), R * cos(w), w]; } if (s < 2 * G + B) return [G / 2 - (s - G - B), -R, PI]; const w = PI + (s - 2 * G - B) / R; return [-G / 2 + R * sin(w), R * cos(w), w];
}
export const fahrzeug = (s, a, G) => { const [x0, z0] = stelleBei(s - a, G), [x1, z1] = stelleBei(s + a, G); return [(x0 + x1) / 2, (z0 + z1) / 2, atan2(z0 - z1, x1 - x0)]; }; // a: halber Achsabstand, beide Achsen stehen auf dem Gleis
export const tempo = regler => max(0, regler - 1) * .078;            // m/s; unter Stellung 2 reicht die Spannung nicht
export const inKurve = (s, G) => { const U = umfang(G), q = (s % U + U) % U; return !(q < G || q >= G + PI * GB.R && q < 2 * G + PI * GB.R); };
// ---------------------------------------------------------------- Ende der Rechnung

const [KREIS, OVAL] = [0, 1], [TEMPO, KUGEL] = [0, 1], BILDER = 30, MUND = LGB.oben + PRITSCHE + .035 + KW.muendung - KW.deck, DECKY = LGB.oben + PRITSCHE + .035;
neueMaterialien({
  gleisband: { map: () => leinwand(3000, 60, (g, b, h) => { g.fillStyle = '#f5dc58'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 200; i++) { g.fillStyle = '#1a1c1e'; g.fillRect(i * 15 - 1, 0, 2, i % 10 ? i % 5 ? 14 : 22 : 60); if (i % 10 === 0 && i && i < 200) schrift(g, i, i * 15 + (i > 99 ? 30 : 22), 40, 30, '#1a1c1e', 700); } }), roughness: .7 },
  schrankengrau: { color: '#2b3036', roughness: .5 }, bahnmatte: { color: '#6b7276', roughness: .95 },
});
const matte = s => s.kasten('bahnmatte', .3, .0012, .3, 0, .0006, 0);
MODELLE.gartenbahnplatz = { baue: matte, schatten: [0] };
const schranke = s => { for (const v of seiten) s.kasten('schrankengrau', .03, .006, .03, 0, .003, v * .085).kasten('schrankengrau', .014, .1, .012, 0, .055, v * .085).kasten('schrankengrau', .02, .024, .014, 0, .068, v * .083).zyl('rot', .003, .002, 0, .068, v * .0755, { rx: PI / 2, n: 12 }); s.rohr('schwarz', [[0, .01, .1], [.03, .003, .16], [-.02, .003, .24]], .002, 14); };
const stativ = s => { for (const i of reihe(3)) { const a = PI / 2 + i * 2 * PI / 3; s.rohr('schwarz', [[0, .17, 0], [cos(a) * .09, .004, sin(a) * .09]], .004, 8, false); } s.zyl('schwarz', .008, .05, 0, .19, 0, { n: 16 }).kasten('schwarz', .05, .008, .02, 0, .214, 0); lage(s, [0, .256, 0], [0, PI, PI / 2], q => { q.dazu('hyhuelle', new THREE.ExtrudeGeometry(rundeck(.074, .155, .01), { depth: .008, bevelEnabled: false }), 0, 0, -.004).zyl('scheibendunkel', .006, .001, .02, .06, .0045, { rx: PI / 2, n: 20 }); }); };
export const abschussgeraet = s => { s.dazu('kunstmatt', new THREE.ExtrudeGeometry(rundeck(.27, .07, .006), { depth: .034, bevelEnabled: true, bevelSize: .001, bevelThickness: .001, bevelSegments: 1 }).rotateX(-PI / 2), 0, .0005, 0); bild(s, 'warnschild', .034, .029, -.095, .036, .008, -PI / 2); abschuss(s, .035); };

export class Gartenbahn extends amTerminal(Bodenplatz) {
  get trafoOrt() { return this.plan ? [-1.62, .64] : [-.6, .64]; } // außerhalb der Bahn, damit kein Kabel über den Schienen liegt
  netzweg() { const [x, z] = this.trafoOrt; return [[x - .042, .03, z - .08], [x - .06, .02, z - .108], [x - .11, .007, z - .1], [x - .13, .006, z], [x - .08, .006, z + .15], [x + .1, .006, z + .29]]; }
  zieheKabel(dt) { if (this.stromAus('regler_')) this.regler_ = 0; return super.zieheKabel(dt); }
  titel = 'Gartenbahn';
  wissen = '<li><b>Gleichförmige Bewegung</b> · Lass den Fahrregler unverändert und miss die Zeit für verschieden lange Strecken. Was fällt dir am Verhältnis von Weg und Zeit auf?</li><li><b>Handyvideo</b> · Filme die Vorbeifahrt am Maßband und klicke im Video immer auf die Spitze der Lok. So entsteht ein Zeit-Ort-Diagramm.</li><li><b>Kreis</b> · Im Kreis misst eine einzige Lichtschranke die Umlaufzeit. Der Halbmesser bis zur Gleismitte beträgt 60 cm.</li><li><b>Kugel auf der Geraden</b> · Der Wagen fährt unter der Kugel genauso schnell weiter, wie sie selbst nach vorn fliegt.</li><li><b>Kugel in der Kurve</b> · Nach dem Abschuss wirkt auf die Kugel keine Kraft mehr zur Kurvenmitte. Der Wagen biegt ab, die Kugel nicht. Suche das Tempo, bei dem sie gerade noch trifft.</li>';
  ort = { raum: 'A314', x: 6.4, z: 7.75, g: PI, stellen: [[4.85, 7.75], [5.35, 7.2], [5.35, 8.3], [6.4, 7.2], [6.4, 8.3], [7.45, 7.2], [7.45, 8.3], [7.95, 7.75]], radius: .25, nachbarn: ['kugelwagen', 'wurf', 'wasserwurf', 'induktion'], nur: 'Die Gartenbahn braucht die freie Fläche vorn in A314. Baue sie dort auf.', voll: 'Auf der freien Fläche rechts neben dem Pult steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^lgb|^kugelwagen/.test(t.modell || ''); this.richteEin(app, { name: 'Gartenbahn auf dem Fußboden', kurz: 'Gartenbahn', modell: 'gartenbahnplatz', mass: [3.4, .3, 1.4], teile: t => /^lgb/.test(t.modell || ''), einzeln: t => mein(t) && t.modell !== 'lgbkran', leiste: [0, 0, 0] }); this.t.griffmass = [1, .3, 1]; this.t.u = ['gartenbahn']; this.beginne();
    const T = f => ({ ...f, wenn: () => this.art === TEMPO && (!f.wenn || f.wenn()) }), K = f => ({ ...f, wenn: () => this.art === KUGEL && (!f.wenn || f.wenn()) }), L = f => T({ ...f, wenn: () => this.wie === 0 }), V = f => T({ ...f, wenn: () => this.wie === 1 });
    this.felder = [
      this.wahl('Versuch', 'art', ['Tempo messen', 'Kugel abschießen'], i => { this.art = i; this.neuerPlan(); }), this.wahl('Gleisplan', 'plan', ['Kreis', 'Oval'], i => { this.plan = i; if (!i) this.wie = 0; this.neuerPlan(); }),
      { art: 'regler', name: 'Fahrregler', min: 0, max: 10, stufe: 1, lies: () => this.regler_, stelle: v => { this.regler_ = v; this.app.unruhe(); }, text: v => 'Stellung ' + v }, tasten(knopf(() => this.regler_ ? 'Halt' : 'Abfahrt', () => this.leer(true), true)),
      T({ ...this.wahl('Messen', 'wie', ['mit Lichtschranken', 'mit Handyvideo'], i => { this.wie = i; if (i && !this.plan) { this.plan = OVAL; this.neuerPlan(); } this.zeige(); }) }),
      L({ art: 'regler', name: 'Abstand der Lichtschranken', min: 20, max: 160, stufe: 20, lies: () => this.d, stelle: v => { this.d = v; this.uhr = null; this.zeige(); }, text: v => this.plan ? v + ' cm' : 'ein Umlauf' }),
      L({ art: 'werte', liste: [[() => this.plan ? 'Zeit zwischen den Schranken' : 'Zeit für einen Umlauf', () => this.uhr === null ? '–' : zahl(this.uhr, 3) + ' s']] }), L(tasten(knopf('Messwert eintragen', () => { this.liste.push({ r: this.regler_, s: this.plan ? this.d / 100 : umfang(0), t: this.uhr, kreis: !this.plan }); if (this.liste.length > 8) this.liste.shift(); this.uhr = null; Ton.riegel(); }, false, () => !this.uhr || this.laeuft_), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length))),
      L({ art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Regler', 60], ['Weg', 170], ['t / s', 280]], this.liste.map(q => [q.r, q.kreis ? 'Umlauf' : zahl(q.s * 100) + ' cm', zahl(q.t, 3)])) }),
      L({ art: 'bild', name: 'Weg über der Zeit', b: 340, h: 190, zeichne: (g, b, h) => { const l = this.liste.filter(q => !q.kreis); diagramm(g, b, h, { x: [0, max(2, ...l.map(q => q.t)) * 1.1, 't in s'], y: [0, 180, 's in cm'], rand: [38, 18, 12, 26] }, reihe(11).map(r => ({ farbe: `hsl(${20 + r * 32} 90% 65%)`, punkte: l.filter(q => q.r === r).map(q => [q.t, q.s * 100]) }))); } }),
      V(tasten(knopf(() => this.film_.an ? 'Aufnahme stoppen' : 'Film aufnehmen', () => this.filme(), true))), V({ art: 'bild', name: 'Film vom Handy. Klicke auf die Spitze der Lok.', b: 340, h: 150, zeichne: (g, b, h) => this.filmbild(g, b, h), klick: x => this.klicke(x) }),
      V({ art: 'regler', name: 'Bild', min: 0, max: 300, stufe: 1, lies: () => this.nr, stelle: v => { this.nr = klemm(v, 0, max(0, this.film_.b.length - 1)); }, text: () => `${this.nr} von ${max(0, this.film_.b.length - 1)}`, wenn: () => !this.film_.an && this.film_.b.length > 1 }), V(tasten(knopf('Punkte löschen', () => { this.punkte = []; }, false, () => !this.punkte.length))),
      V({ art: 'bild', name: 'Ort über der Zeit', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, max(2, this.film_.b.length / BILDER), 't in s'], y: [0, 200, 'x in cm'], rand: [38, 18, 12, 26] }, [{ farbe: '#ffd35a', punkte: this.punkte }]) }),
      K(tasten(knopf(() => this.flug.art === 'daneben' ? 'Kugel wieder einlegen' : 'Kugel abschießen', () => this.schiesse(), true, () => this.flug.art === 'frei' || this.rein < 1))),
      K({ art: 'bild', name: 'Der letzte Schuss, von oben gesehen', b: 340, h: 190, zeichne: (g, b, h) => this.vonOben(g, b, h) }), K({ art: 'bild', name: 'Liste der Schüsse', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Gleis', 66], ['Regler', 168], ['Kugel', 272]], this.schuesse) }),
      this.wahl('Zeit', 'lupe', ['normal', 'Zeitlupe']), this.wahl('Blick', 'sicht', ['Überblick', 'an der Strecke', 'Mitfahrt'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Gleise frei verlegen, durch alle Räume', () => this.app.versuchsliste.starte('bahnfrei'))),
    ];
  }
  beginne() { Object.assign(this, { art: TEMPO, plan: OVAL, regler_: 0, wie: 0, d: 100, lupe: 0, sicht: 0, liste: [], schuesse: [], punkte: [] }); this.neuerPlan(); }
  neuerPlan() { Object.assign(this, { s: .16, v: 0, uhr: null, laeuft_: false, flug: new Flug(), rein: 1, bilder: [], film_: { an: false, b: [], takt: 0 }, nr: 0, punkte: [] }); this.zeige?.(); this.app?.geraeteplatz?.offen && this.app.geraeteplatz.passe(true); this.app?.unruhe(800); }
  get G() { return this.plan ? GB.G : 0; }
  get wagenort() { return fahrzeug(this.s - GB.wagen, .085, this.G); }
  get muendung() { const [x, z] = this.wagenort; return [x, MUND, z]; }
  get spitze() { const [x] = stelleBei(this.s, this.G); return x + GB.vorn; }         // nur auf der vorderen Geraden richtig
  get vorneGerade() { const U = umfang(this.G), q = (this.s % U + U) % U; return q < this.G; }
  leer(an) { if (!an) return; if (this.art === KUGEL && this.regler_) { this.schiesse(); return; } this.regler_ = this.regler_ ? 0 : 6; Ton.riegel(); this.app.unruhe(); }
  tasten = { KeyL: () => { this.regler_ = this.regler_ ? 0 : 6; Ton.riegel(); } };
  schiesse() { const f = this.flug; if (f.art === 'daneben') { this.flug = new Flug(); this.rein = 0; this.bilder = []; this.app.unruhe(); return; } if (f.art !== 'drin' || this.rein < 1) return; const w = this.wagenort[2]; f.start(this.muendung, [cos(w) * this.v, KB.v0, -sin(w) * this.v]); this.bilder = []; this.takt = 0; this.wo = inKurve(this.s - GB.wagen, this.G); this.mitRegler = this.regler_; Ton.plopp(1.4); this.app.unruhe(); }
  filme() { const F = this.film_; if (F.an) { F.an = false; Ton.riegel(); return; } Object.assign(F, { an: true, b: [], takt: 0, t: 0 }); this.punkte = []; this.nr = 0; if (!this.regler_) this.regler_ = 6; Ton.riegel(); this.app.unruhe(); }
  tipp() {
    if (!this.regler_) return this.v > .01 ? 'Der Zug rollt aus.' : 'Drehe den Fahrregler auf oder drücke auf „Abfahrt“.'; if (this.v < .01) return 'So wenig Spannung reicht nicht. Drehe den Regler weiter auf.';
    if (this.art === KUGEL) return this.flug.art === 'frei' ? 'Wohin fliegt die Kugel, wohin fährt der Wagen?' : this.flug.art === 'daneben' ? 'Daneben. Lege die Kugel wieder ein und probiere ein anderes Tempo.' : 'Schieße einmal auf der Geraden und einmal in der Kurve. Die Leertaste löst aus.';
    return this.wie ? (this.film_.an ? 'Filme, bis die Lok einmal am Maßband vorbeigefahren ist.' : this.film_.b.length ? 'Klicke im Film auf die Spitze der Lok. Danach springt der Film vier Bilder weiter.' : 'Starte den Film, kurz bevor die Lok auf die vordere Gerade kommt.') : this.plan ? 'Die Uhr startet an der ersten und stoppt an der zweiten Lichtschranke. Trage die Zeit ein.' : 'Die Uhr misst die Zeit von einem Durchgang bis zum nächsten.';
  }
  geheHin() { this.app.steuerung.setze(6.4, 6.05, PI, -.3); this.app.unruhe(1500); }
  blick() {
    const w = this.ort.g; if (this.sicht === 2) { const [x, z, r] = this.wagenort; return { mitte: this.welt(x, .27, z), w: w + r, a: -PI / 2 + .35, b: .3, breite: .8, hoch: .75, von: .8, bis: 1.4 }; } if (this.sicht === 1) return { mitte: this.welt(0, .12, GB.R), w, a: 0, b: 1.36, breite: 2, hoch: .7, von: 1.1, bis: 2.4 }; return { mitte: this.welt(this.plan ? -.16 : 0, .06, 0), w, a: 0, b: 1.08, breite: this.plan ? 3.6 : 1.9, hoch: 1.5, von: 1.7, bis: 3.9 };
  }
  vonOben(g, b, h) {
    g.fillStyle = '#10171d'; g.fillRect(0, 0, b, h); const B = this.bilder; if (!B.length) { schrift(g, 'Noch kein Schuss', b / 2, h / 2, 15, '#8fa3b1', 500); return; } const p = [...B.map(q => [q.x, q.z]), ...B.map(q => [q.wx, q.wz])], x0 = min(...p.map(q => q[0])), x1 = max(...p.map(q => q[0])), z0 = min(...p.map(q => q[1])), z1 = max(...p.map(q => q[1])), f = min((b - 60) / max(.12, x1 - x0), (h - 60) / max(.12, z1 - z0)), X = x => b / 2 + (x - (x0 + x1) / 2) * f, Z = z => h / 2 + (z - (z0 + z1) / 2) * f;
    g.save(); g.beginPath(); g.rect(0, 0, b, h); g.clip(); g.strokeStyle = '#6d5c40'; g.lineWidth = 2; for (const v of seiten) { g.beginPath(); for (let i = -40; i <= 90; i++) { const [x, z, w] = stelleBei(B[0].s + i * .02, this.G); g[i > -40 ? 'lineTo' : 'moveTo'](X(x + sin(w) * v * LGB.spur), Z(z + cos(w) * v * LGB.spur)); } g.stroke(); } B.forEach(q => { g.strokeStyle = '#8fa3b1'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(q.wx), Z(q.wz), KB.fang * f, 0, 7); g.stroke(); }); B.forEach(q => { g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(X(q.x), Z(q.z), max(3, KB.kugel * f), 0, 7); g.fill(); }); g.restore(); schrift(g, 'gelb: Kugel    Kreise: Trichter', 10, 13, 11, '#a9c3d4', 500, 'left');
  }
  filmbild(g, b, h) { // Bildfeld: 2,2 m der vorderen Geraden, Maßband davor
    const F = this.film_, x = v => 10 + (v - GB.null + .08) / 2.16 * (b - 20), p = F.an ? F.b.at(-1) : F.b[this.nr]; g.fillStyle = '#c9a052'; g.fillRect(0, 0, b, h); g.fillStyle = '#d9d5ca'; g.fillRect(0, 0, b, 52); g.fillStyle = '#4b3a2a'; g.fillRect(0, 98, b, 5); g.fillStyle = '#f5dc58'; g.fillRect(x(GB.null), 114, x(GB.null + 2) - x(GB.null), 20); for (let i = 0; i <= 40; i++) { const q = x(GB.null + i * .05); g.fillStyle = '#1a1c1e'; g.fillRect(q - .5, 114, 1, i % 2 ? 5 : 9); if (i % 4 === 0) schrift(g, i * 5, q, 128, 8.5, '#1a1c1e', 700); }
    if (p !== undefined && p !== null) { const s = x(p) - x(0), f = (b - 20) / 2.16; g.save(); g.translate(x(0) + s, 98); g.scale(f, -f); g.fillStyle = '#b5202a'; g.fillRect(-.226, .02, .22, .02); g.fillStyle = '#1d1e21'; g.fillRect(-.14, .05, .13, .06); g.fillRect(-.226, .04, .09, .095); g.fillRect(-.045, .1, .02, .05); for (const q of [-.152, -.084]) { g.beginPath(); g.arc(q, .0215, .0215, 0, 7); g.fill(); } g.fillStyle = '#ee7a1c'; g.fillRect(-.59, .04, .31, .03); g.fillStyle = '#1d1e21'; for (const q of [-.52, -.35]) { g.beginPath(); g.arc(q, .0155, .0155, 0, 7); g.fill(); } g.restore(); }
    for (const [t, y] of this.punkte) { g.fillStyle = '#e23a2e'; g.beginPath(); g.arc(x(GB.null + y / 100), 92, 2.2, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(b - 84, 6, 78, 20); schrift(g, zahl((F.an ? F.b.length : this.nr) / BILDER, 2) + ' s', b - 45, 17, 13, '#ffffff', 700); if (F.an) { g.fillStyle = '#e2302a'; g.beginPath(); g.arc(16, 16, 6, 0, 7); g.fill(); } if (!F.b.length) schrift(g, 'Noch kein Film', b / 2, 30, 14, '#4b5056', 600);
  }
  klicke(px) { const F = this.film_; if (F.an || F.b.length < 2) return; const x = ((px - 10) / 320 * 2.16 - .08) * 100; if (F.b[this.nr] === null || x < 0 || x > 200) return; const t = this.nr / BILDER; this.punkte = [...this.punkte.filter(p => abs(p[0] - t) > .01), [t, round(x)]].sort((a, b) => a[0] - b[0]); this.nr = min(F.b.length - 1, this.nr + 4); Ton.rad(); }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (ziel = g) => { const G = new THREE.Group(); ziel.add(G); return G; }, R = GB.R, G = GB.G; T.kreis = W.gruppe(s => gleisbogen(s, R, 0, 2 * PI)); T.oval = W.gruppe(s => { gleisbogen(s, R, -PI / 2, PI / 2, G / 2); gleisbogen(s, R, PI / 2, 3 * PI / 2, -G / 2); gleis(s, G, 0, R); gleis(s, G, 0, -R); });
    T.band = W.gruppe(s => bild(s, 'gleisband', 2, .04, GB.null + 1, .0012, R + .1, -PI / 2)); T.ls = reihe(2).map(() => { const n = W.gruppe(schranke, 0, 0, R); n.led = W.punkt(.02, '#ff5030', 0, .09, .092, n); return n; }); T.handy = W.gruppe(stativ, .05, 0, R + .62);
    T.lok = leer(); W.gruppe(lok, 0, 0, 0, T.lok); T.rad = LOK.achse.map(x => W.gruppe(s => treibrad(s), x, LOK.rad, 0, T.lok)); T.stange = W.gruppe(kuppelstange, 0, LOK.rad, 0, T.lok); T.wagen = leer(); W.gruppe(niederbord, 0, 0, 0, T.wagen); T.rohr = W.gruppe(abschussgeraet, 0, PRITSCHE, 0, T.wagen); T.kugel = W.gruppe(s => kugel(s, 'chrom', KB.kugel, 0, 0, 0, 28));
    T.trafo = leer(); W.gruppe(trafo, 0, 0, 0, T.trafo); T.knopf = W.gruppe(reglerknopf, 0, .067, -.01, T.trafo); const zurSchiene = (mx, [x, z]) => s => { const dx = mx - x, l = hypot(dx, z), c = dx / l, n = z / l; /* vom Fahrregler auf kürzestem Weg zu beiden Schienen, unter der äußeren hindurch */ for (const v of seiten) { const e = R + v * LGB.spur, q = (t, u) => [mx - c * t - n * u, .004, n * t - c * u]; s.rohr(v > 0 ? 'rot' : 'blau', [[x + .02 + v * .01, .02, z - .08], [x + .024 + v * .01, .008, z - .1], q(R + .075, v * .006), q(R + .045, v * .006), [q(e, v * .006)[0], .0085, q(e, v * .006)[2]]], .0016, 40); } }; T.kabel = W.gruppe(zurSchiene(-G / 2, [-1.62, .64])); T.kabelK = W.gruppe(zurSchiene(0, [-.6, .64]));
    const geo = new THREE.SphereGeometry(KB.kugel * .86, 18, 12), m = leuchten({ color: '#ffd35a', opacity: .6 }); T.geist = reihe(14).map(() => { const n = W.eben(geo, m, 0, 0, 0); n.visible = false; return n; });
    this.griff(T.wagen, [.3, .24, .12], [0, .15, 0], () => this.flug.art === 'daneben' ? 'Kugel wieder einlegen' : 'Kugel abschießen', () => { if (this.art === KUGEL) this.schiesse(); }); this.griff(T.trafo, [.16, .1, .19], [0, .05, 0], () => this.regler_ ? 'Halt' : 'Abfahrt', () => { this.regler_ = this.regler_ ? 0 : 6; Ton.riegel(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.lok) return; for (const n of this.t.koerper?.children || []) if (n !== this.innen) n.visible = false; /* Platzhalter, nur für die Lage */ const G = this.G, tempo_ = this.art === TEMPO, ls = tempo_ && !this.wie, setz = (n, [x, z, w]) => { n.position.set(x, LGB.oben, z); n.rotation.y = w; }; T.oval.visible = T.kabel.visible = !!this.plan; T.kreis.visible = T.kabelK.visible = !this.plan; T.trafo.position.set(this.trafoOrt[0], 0, this.trafoOrt[1]); T.trafo.rotation.y = 0; T.band.visible = T.handy.visible = tempo_ && this.wie === 1; T.band.visible ||= ls && !!this.plan;
    T.ls[0].visible = ls; T.ls[1].visible = ls && !!this.plan; T.ls[0].position.x = this.plan ? GB.ls1 : 0; T.ls[1].position.x = GB.ls1 + this.d / 100; T.ls.forEach(n => { n.led.visible = n.visible && this.vorneGerade && abs(this.spitze - .12 - n.position.x) < .13; });
    setz(T.lok, fahrzeug(this.s, LOK.achse[1], G)); setz(T.wagen, this.wagenort); const w = -this.s / LOK.rad; for (const r of T.rad) r.rotation.z = w; T.stange.position.set(cos(w) * LOK.zapfen, LOK.rad + sin(w) * LOK.zapfen, 0); T.rohr.visible = !tempo_; T.knopf.rotation.y = 2.3 - this.regler_ * .46;
    const f = this.flug, M = this.muendung; T.kugel.visible = !tempo_; if (f.art === 'drin') T.kugel.position.set(M[0], M[1] - .09 * this.rein, M[2]); else T.kugel.position.set(...f.p); T.geist.forEach((n, i) => { const q = !tempo_ && this.bilder[i]; n.visible = !!q; if (q) n.position.set(q.x, q.y, q.z); });
  }
  aktualisiere(dt) {
    const h = this.lupe ? dt * .18 : dt, ziel = tempo(this.regler_), G = this.G, U = umfang(G), war = this.v; this.v += klemm(ziel - this.v, -.5 * h, .3 * h); const f = this.flug, faehrt = this.v > 1e-4, n = max(1, Math.ceil(h / .008)); let regt = faehrt || war !== this.v;
    for (let i = 0; i < n; i++) { const e = h / n, a = this.s; this.s += this.v * e; if (this.laeuft_) this.uhr += e; this.schrankenpruefung(a, this.s, e);
      if (f.art !== 'drin') { if (f.art === 'frei') while (this.takt <= f.t + 1e-9 && this.bilder.length < 14) { const [wx, wz] = this.wagenort; this.bilder.push({ x: f.p[0], y: f.p[1], z: f.p[2], wx, wz, s: this.s - GB.wagen }); this.takt += .05; } const [wx, wz, w] = this.wagenort, was = f.schritt(e, [0, -KB.g, 0], [wx, MUND, wz], { x: .15, z: .05, y: DECKY }, w); if (was === 'treffer' || was === 'daneben') { this.schuesse.push([this.wo ? 'Kurve' : 'Gerade', this.mitRegler, was === 'treffer' ? 'im Trichter' : 'daneben']); if (this.schuesse.length > 8) this.schuesse.shift(); if (was === 'treffer') { this.rein = 0; Ton.plopp(1); } else Ton.glocke(.05); } else if (was) Ton.glocke(.03); if (!ruht(f)) regt = true; } }
    if (this.s > 50 * U) this.s -= 50 * U; if (this.rein < 1) { this.rein = min(1, this.rein + h / .14); regt = true; }
    const F = this.film_; if (F.an) { regt = true; F.t += h; while (F.takt <= F.t && F.an) { const q = this.vorneGerade || stelleBei(this.s, G)[0] > 0 && stelleBei(this.s, G)[1] > .55 ? this.spitze : null; F.b.push(q !== null && q > GB.null - .08 && q < 1.08 ? q : null); F.takt += 1 / BILDER; if (F.b.length > 300) { F.an = false; Ton.riegel(); } } this.nr = 0; if (!F.an) this.zumAnfang(); } else if (F.b.length && this.nr === 0 && !F.gesucht) this.zumAnfang();
    if (regt) this.zeige(); return regt;
  }
  zumAnfang() { const F = this.film_, i = F.b.findIndex(q => q !== null && q > GB.null); F.gesucht = true; if (i > 0) this.nr = i; } // der Film beginnt dort, wo die Lok ins Bild kommt
  schrankenpruefung(a, b, e) { // Zeitpunkt des Durchgangs auf den Bruchteil des Schritts genau
    if (this.art !== TEMPO || this.wie || b <= a) return; const G = this.G, U = umfang(G), durch = x => { const o = this.plan ? x + G / 2 - GB.vorn : -GB.vorn, k = floor((b - o) / U); return k > floor((a - o) / U) ? (b - o - k * U) / (b - a) * e : null; };
    if (!this.plan) { const q = durch(0); if (q !== null) { if (this.laeuft_) { this.uhr -= q; this.letzte = this.uhr; this.laeuft_ = false; this.nochmal = q; Ton.rad(); } else { this.uhr = q; this.laeuft_ = true; Ton.rad(); } } return; }
    const p = durch(GB.ls1), q = durch(GB.ls1 + this.d / 100); if (p !== null) { this.uhr = p; this.laeuft_ = true; Ton.rad(); } if (q !== null && this.laeuft_) { this.uhr -= q; this.laeuft_ = false; Ton.rad(); }
  }
}
