// Wagen mit Abschussvorrichtung aus Schrank A314-2: Während der Fahrt schießt eine Feder eine Stahlkugel aus dem
// Trichter, senkrecht zur Fahrbahn. Rollt der Wagen gleichmäßig oder eine schiefe Ebene hinunter, fällt die Kugel
// wieder in den Trichter. Wird er gebremst oder auf der Schräge festgehalten, fällt sie daneben.
// Der Flug der Kugel (class Flug) gilt auch für die Abschussvorrichtung auf der Gartenbahn (gartenbahn.js).
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, kugel, bild, seiten, reihe } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz } from './bodenplatz.js';
import { werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { KW, wagenkoerper, wagenrad } from './bahnteile.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, hypot, max, min, sign, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_kugelwagen.mjs benutzt)
export const KB = { g: 9.81, v0: 2.95, roll: .003, traeg: .986, fang: .031, rand: .055, kugel: .0127, bremse: 5 };
// Beschleunigung des Wagens längs der Bahn; w: Neigung, v: Tempo. Die Räder drehen sich mit, das macht ihn etwas träger als die Kugel
export const wagenbeschleunigung = (w, v) => KB.traeg * KB.g * (sin(w) - (v > 0 ? KB.roll * cos(w) : 0));
export class Flug { // Koordinaten im Bezugssystem der Bahn: x längs, y senkrecht zur Bahn, z quer
  constructor() { this.art = 'drin'; this.p = [0, 0, 0]; this.v = [0, 0, 0]; this.t = 0; }
  start(p, v) { this.art = 'frei'; this.p = [...p]; this.v = [...v]; this.t = 0; this.hoch = 0; this.start0 = p[1]; }
  // G: Fallbeschleunigung als Vektor, F: Mitte der Mündung, deck: { x: halbe Länge, z: halbe Breite, y } mit w = Richtung des Wagens; ende: weiter rollt die Kugel nicht
  schritt(dt, G, F, deck, w = 0, ende = Infinity) {
    if (this.art === 'drin') return null; const n = max(1, Math.ceil(dt / .002)), h = dt / n, p = this.p, v = this.v, r = KB.kugel; let was = null;
    for (let i = 0; i < n; i++) {
      const y0 = p[1]; for (const k of [0, 1, 2]) { p[k] += v[k] * h + G[k] * h * h / 2; v[k] += G[k] * h; } this.t += h; this.hoch = max(this.hoch, p[1] - this.start0); const dx = p[0] - F[0], dz = p[2] - F[2], d = hypot(dx, dz);
      if (this.art === 'frei' && v[1] < 0 && y0 > F[1] && p[1] <= F[1]) { this.versatz = [dx, dz]; if (d < KB.fang) { this.art = 'drin'; return 'treffer'; } this.art = 'daneben'; was = 'daneben'; if (d < KB.rand) { v[1] *= -.32; v[0] += dx / d * .35; v[2] += dz / d * .35; p[1] = F[1] + .001; continue; } }
      if (this.art !== 'daneben') continue; const l = dx * cos(w) - dz * sin(w), q = dx * sin(w) + dz * cos(w); if (p[1] < F[1] && d < .028 + r && d > 1e-6) { v[0] += dx / d * .6 * h / .002 * .1; v[2] += dz / d * .06; }
      if (deck && abs(l) < deck.x && abs(q) < deck.z && y0 >= deck.y + r && p[1] < deck.y + r) { p[1] = deck.y + r; v[1] = -v[1] * .4; was ||= 'klack'; }
      if (p[1] < r) { p[1] = r; if (v[1] < -.3) { v[1] *= -.42; was ||= 'klack'; } else v[1] = 0; if (!v[1]) { const b = hypot(v[0], v[2]), c = max(0, b - .25 * h); if (b) { v[0] *= c / b; v[2] *= c / b; } } } if (p[0] > ende) { p[0] = ende; v[0] = 0; }
    } return was;
  }
}
export const ruht = f => f.art === 'drin' || f.art === 'daneben' && f.t > 1 && hypot(...f.v) < .03;
// ---------------------------------------------------------------- Ende der Rechnung

const STRECKE = [3.3, 2.4], START = .22, MARKE = [1.0, .7], TAKT = .05;     // Länge der Bahn auf dem Boden und des Bretts, Wagenmitte am Start, rote Marke
neueMaterialien({ laufgrau: { color: '#5c6368', roughness: .95 }, laufholz: { color: '#c9a26c', roughness: .7 } });
MODELLE.kugelwagenplatz = { baue: s => s.kasten('laufgrau', STRECKE[0], .0016, .02, 0, .0008, -.16), schatten: [0] };

const STOSS = [['sanft', .4], ['mittel', .8], ['kräftig', 1.25]];
export class Kugelwagen extends Bodenplatz {
  titel = 'Wagen mit Abschussvorrichtung';
  wissen = '<li><b>In der Ebene</b> · Der Wagen rollt gleichmäßig. Fällt die Kugel vor, in oder hinter den Trichter? Überlege, bevor du startest.</li><li><b>Zwei Bezugssysteme</b> · Fahre mit dem Wagen mit und schau dir die Spur an. Vergleiche sie mit der Spur, die du von der Seite siehst.</li><li><b>Schiefe Ebene</b> · Der Wagen wird schneller, während die Kugel fliegt. Trotzdem trifft sie. Welche Kraft wirkt auf beide?</li><li><b>Gegenprobe</b> · Halte den Wagen auf der Schräge fest oder bremse ihn nach dem Schuss. Wohin fällt die Kugel jetzt?</li><li><b>Stroboskopbild</b> · Alle 0,05 s wird die Kugel festgehalten. Lies ab: Wie ändert sich der waagerechte Abstand von Bild zu Bild, wie der senkrechte?</li>';
  ort = { raum: 'A314', x: 6.4, z: 8.4, g: PI, stellen: [4.95, 5.7, 6.4, 7.1, 7.85].map(x => [x, 8.4]), radius: .3, nachbarn: ['gartenbahn', 'wurf', 'wasserwurf', 'induktion'], nur: 'Der Wagen braucht die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Auf der freien Fläche rechts neben dem Pult steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^kugelwagen/.test(t.modell || ''); this.richteEin(app, { name: 'Wagen mit Abschussvorrichtung', kurz: 'Abschusswagen', modell: 'kugelwagenplatz', mass: [3.4, .5, .4], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.griffmass = [.6, .4, .4]; this.t.u = ['kugelwagen']; this.beginne(); const fest = () => this.phase === 'faehrt', eben = f => ({ ...f, wenn: () => !this.schief }), hang = f => ({ ...f, wenn: () => !!this.schief });
    this.felder = [
      { ...this.wahl('Strecke', 'schief', ['Ebene', 'Schiefe Ebene'], i => { this.schief = i; this.zurueck(); this.app.geraeteplatz.passe(true); }), fest },
      eben({ ...this.wahl('Anschubsen', 'stoss', STOSS.map(q => q[0])), fest }), hang({ ...this.regler('Neigung', 'grad', 3, 12, 1, '°', 0, v => { this.grad = v; this.zurueck(); }), fest }),
      this.wahl('Nach dem Schuss', 'bremst', ['rollt der Wagen weiter', 'wird er gebremst']), this.wahl('Abschuss', 'hand', ['an der roten Marke', 'von Hand']),
      tasten(knopf(() => this.schief ? 'Wagen loslassen' : 'Wagen anschubsen', () => this.los(), true, () => this.phase !== 'bereit' || this.fliegt), knopf('Kugel abschießen', () => this.schiesse(), false, () => this.flug.art !== 'drin')), tasten(knopf('Zurück zum Start', () => this.zurueck())),
      this.wahl('Zeit', 'lupe', ['normal', 'Zeitlupe']), this.wahl('Blick', 'mit', ['von der Seite', 'mit dem Wagen'], i => { this.mit = i; this.app.geraeteplatz.passe(true); }), this.wahl('Spur der Kugel', 'spur', ['aus', 'von der Seite', 'vom Wagen aus'], i => { this.spur = i; this.zeige(); }),
      { art: 'bild', name: 'Stroboskopbild, alle 0,05 Sekunden', b: 340, h: 190, zeichne: (g, b, h) => this.strobo(g, b, h) },
      { art: 'werte', liste: [['Letzter Schuss', () => this.treffer === null ? '–' : this.treffer ? 'im Trichter' : 'daneben'], ['Schüsse', () => `${this.zahl_[0]}, davon im Trichter: ${this.zahl_[1]}`]] },
    ];
  }
  beginne() { Object.assign(this, { schief: 0, grad: 6, stoss: 1, bremst: 0, hand: 0, lupe: 0, mit: 0, spur: 1, zahl_: [0, 0] }); this.zurueck(); }
  get w() { return this.schief ? this.grad * PI / 180 : 0; }
  get L() { return STRECKE[this.schief]; }
  get fliegt() { return !ruht(this.flug); }
  get muendung() { return [this.s, KW.muendung, 0]; }
  zurueck() { Object.assign(this, { phase: 'bereit', s: START, v: 0, flug: new Flug(), bilder: [], treffer: null, rein: 1, stopp: false }); this.zeige?.(); this.app?.unruhe(800); }
  los() { if (this.phase !== 'bereit' || this.fliegt) return; if (this.flug.art !== 'drin') this.zurueck(); this.phase = 'faehrt'; this.v = this.schief ? 0 : STOSS[this.stoss][1]; Ton.rutscht(); this.app.unruhe(); }
  schiesse() { if (this.flug.art !== 'drin' || this.rein < 1) return; this.flug.start(this.muendung, [this.v, KB.v0, 0]); this.bilder = []; this.takt = 0; this.schuss = this.s; this.zahl_[0]++; this.treffer = null; if (this.bremst && this.phase === 'faehrt') this.stopp = true; Ton.plopp(1.4); this.app.unruhe(); }
  get art() { return this.schief; }                                   // für das Tafelbild
  tasten = { KeyL: () => this.phase === 'bereit' && !this.fliegt ? this.los() : this.zurueck() };
  leer(an) { if (!an) return; if (this.phase === 'faehrt' && this.flug.art === 'drin' && this.treffer === null) this.schiesse(); else if (this.phase === 'bereit' && this.flug.art === 'drin') this.los(); else this.zurueck(); }
  tipp() { return this.fliegt ? 'Achte darauf, wo die Kugel relativ zum Wagen ist.' : this.treffer === true ? 'Getroffen. Schau dir die Spur einmal von der Seite und einmal vom Wagen aus an.' : this.treffer === false ? 'Daneben. Worin haben sich Wagen und Kugel diesmal unterschiedlich bewegt?' : this.phase === 'faehrt' ? (this.hand ? 'Die Leertaste schießt die Kugel ab.' : 'An der roten Marke löst der Stift die Feder aus.') : this.schief ? 'Lass den Wagen los, oder schieße die Kugel ab, während du ihn festhältst.' : 'Was glaubst du: Wo kommt die Kugel herunter?'; }
  geheHin() { this.app.steuerung.setze(6.4, 6.3, PI, -.16); this.app.unruhe(1500); }
  // Punkt der Bahn (längs, senkrecht dazu, quer) im Aufbau
  imBau(x, y, z = 0) { const w = this.w, q = x - this.L; return [this.L / 2 + q * cos(w) + (y + this.dick) * sin(w), .002 + (y + this.dick) * cos(w) - q * sin(w), z]; }
  get dick() { return this.schief ? .018 : 0; }
  blick() { if (this.mit) return { mitte: this.welt(...this.imBau(this.s, .3)), w: this.ort.g, a: .12, b: .12, breite: .95, hoch: .85, von: .9, bis: 1.5 }; const L = this.schief ? 2.3 : 3.1; return { mitte: this.welt(0, this.schief ? .34 : .3, 0), w: this.ort.g, a: 0, b: .4, breite: L, hoch: 1.2, von: 1.8, bis: 3.7 }; }
  strobo(g, b, h) {
    const B = this.bilder; g.fillStyle = '#10171d'; g.fillRect(0, 0, b, h); if (!B.length) { schrift(g, 'Noch kein Schuss', b / 2, h / 2, 15, '#8fa3b1', 500); return; } const m = this.spur === 2, X = B.map(q => m ? q.x - q.s : q.x - this.schuss), lang = m ? .5 : max(.62, (X.at(-1) || 0) + .14), a0 = m ? -.25 : -.1, f = min((b - 30) / lang, (h - 26) / .62), x = v => 24 + (v - a0) * f, y = v => h - 16 - (v - KW.muendung) * f;
    g.strokeStyle = '#24343f'; g.lineWidth = 1; for (let i = Math.ceil(a0 * 10); i <= (a0 + lang) * 10 + .01; i++) { strich(g, x(i / 10), 6, x(i / 10), h - 16); schrift(g, i * 10, x(i / 10), h - 7, 9.5, '#7e93a1', 500); } for (let i = 0; i < 6; i++) { strich(g, 20, y(KW.muendung + i / 10), b - 6, y(KW.muendung + i / 10)); schrift(g, i * 10, 11, y(KW.muendung + i / 10), 9.5, '#7e93a1', 500); } schrift(g, 'cm', 11, 9, 9.5, '#7e93a1', 500);
    B.forEach((q, i) => { const X0 = x(X[i]), T = x(m ? 0 : q.s - this.schuss); g.globalAlpha = .25 + .5 * i / B.length; g.strokeStyle = '#9fb0bb'; g.lineWidth = 2; g.beginPath(); g.moveTo(T - .04 * f, h - 16); g.lineTo(T - .025 * f, h - 9); g.lineTo(T + .025 * f, h - 9); g.lineTo(T + .04 * f, h - 16); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(X0, min(h - 8, y(q.y)), KB.kugel * f, 0, 7); g.fill(); });
  }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (ziel = g) => { const G = new THREE.Group(); ziel.add(G); return G; }; T.dreh = leer(); T.bahn = leer(T.dreh); const ende = (s, L, B) => s.kasten('pufferblau', .05, .09, B, L - .025, .045, 0);
    T.eben = W.gruppe(s => { bild(s, 'laufband330', STRECKE[0], .05, STRECKE[0] / 2, .0008, .115, -PI / 2); ende(s, STRECKE[0], .16); }, 0, 0, 0, T.bahn); T.brett = W.gruppe(s => { const L = STRECKE[1]; s.kasten('laufholz', L, .018, .3, L / 2, -.009, 0).kasten('kante', L, .012, .008, L / 2, .006, -.146); bild(s, 'laufband240', L, .05, L / 2, .0006, .115, -PI / 2); ende(s, L, .18); }, 0, 0, 0, T.bahn); T.klotz = W.gruppe(s => { s.kasten('leiste', .12, 1, .26, 0, .5, 0); for (const i of reihe(3)) s.kasten('dunkelholz', .1202, .004, .2602, 0, (i + 1) / 4, 0); }, 0, .002, 0);
    T.marke = W.gruppe(s => s.kasten('markenrot', .004, .001, .2, 0, .0009, 0).kasten('markenrot', .012, .05, .012, 0, .025, -.115), 0, 0, 0, T.bahn); T.wagen = leer(T.bahn); W.gruppe(wagenkoerper, 0, 0, 0, T.wagen); T.rad = seiten.flatMap(v => seiten.map(z => W.gruppe(s => wagenrad(s, z), v * KW.achse, KW.rad, z * KW.halb, T.wagen))); T.kugel = W.gruppe(s => kugel(s, 'chrom', KB.kugel, 0, 0, 0, 28), 0, 0, 0, T.bahn);
    const geo = new THREE.SphereGeometry(KB.kugel * .86, 18, 12), m = leuchten({ color: '#ffd35a', opacity: .6 }); T.geist = reihe(16).map(() => { const n = W.eben(geo, m, 0, 0, 0, T.bahn); n.visible = false; return n; });
    this.griff(T.wagen, [.3, .24, .14], [0, .12, 0], () => this.phase === 'bereit' ? (this.schief ? 'Wagen loslassen' : 'Wagen anschubsen') : 'Zurück zum Start', () => this.leer(true)); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.wagen) return; const w = this.w, L = this.L; T.dreh.position.set(L / 2, .002 + this.dick * cos(w), 0); T.dreh.rotation.z = -w; T.bahn.position.x = -L; T.eben.visible = !this.schief; for (const n of this.t.koerper?.children || []) if (n !== this.innen) n.visible = !this.schief; /* Leitschiene nur auf dem Boden */ T.brett.visible = T.klotz.visible = !!this.schief; T.klotz.position.x = L / 2 - (L - .08) * cos(w); T.klotz.scale.y = max(.001, (L - .1) * sin(w)); T.marke.position.x = MARKE[this.schief];
    T.wagen.position.x = this.s; for (const r of T.rad) r.rotation.z = -this.s / KW.rad; const f = this.flug; if (f.art === 'drin') T.kugel.position.set(this.s, KW.muendung - .09 * this.rein, 0); else T.kugel.position.set(...f.p);
    T.geist.forEach((n, i) => { const q = this.bilder[i]; n.visible = !!q && !!this.spur; if (q) n.position.set(this.spur === 2 ? q.x - q.s + this.s : q.x, q.y, 0); });
  }
  aktualisiere(dt) {
    const h = this.lupe ? dt * .18 : dt, w = this.w, war = this.s; let regt = false;
    if (this.phase === 'faehrt') { regt = true; let a = wagenbeschleunigung(w, this.v); if (this.stopp) a = -KB.bremse; const v = max(0, this.v + a * h); this.s += (this.v + v) / 2 * h; this.v = v; if (this.s > this.L - .2) { this.s = this.L - .2; this.v = 0; Ton.plopp(.7); } if (!this.hand && this.treffer === null && this.flug.art === 'drin' && war < MARKE[this.schief] && this.s >= MARKE[this.schief] && !this.bilder.length) this.schiesse(); if (!this.v && (this.stopp || this.s > .3)) this.phase = 'steht'; }
    const f = this.flug; if (this.fliegt) { regt = true; const G = [KB.g * sin(w), -KB.g * cos(w), 0]; if (f.art === 'frei') while (this.takt <= f.t + 1e-9 && this.bilder.length < 16) { this.bilder.push({ x: f.p[0], y: f.p[1], s: this.s }); this.takt += TAKT; } const was = f.schritt(h, G, this.muendung, { x: .15, z: .04, y: KW.deck }, 0, this.L - .06); if (was === 'treffer') { this.treffer = true; this.zahl_[1]++; this.rein = 0; Ton.plopp(1); } else if (was === 'daneben') { this.treffer = false; Ton.glocke(.05); } else if (was) Ton.glocke(.03); }
    if (this.rein < 1) { this.rein = min(1, this.rein + h / .14); regt = true; } if (regt) { this.zeige(); this.app.geraeteplatz.schritt?.(); } return regt;
  }
}
