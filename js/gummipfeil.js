// Spielzeugpistole mit orangefarbenen Gummipfeilen aus der Holzkiste in Schrank A314-1: Genau waagerecht auf die Mitte
// der Zielscheibe ausgerichtet trifft der Pfeil trotzdem zu tief. Aus Abstand und Fallstrecke folgt sein Tempo.
// Tempo der Pfeile und Maße der Scheibe sind angenommen.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, bild, schrift, strich, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { doppelmuffe, stativfuss } from './mechanikteile.js';
import { stelle } from './laborgeraete.js';
import { schale } from './kugelwurf.js';
import { baueArt } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, tan, atan2, sqrt, max, min, abs, log, random } = Math, g0 = 9.81, grad = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallwurf.mjs benutzt)
export const GP = { v: 8.2, streu: .012, hoch: 1.2, brett: [.5, 1.5] };                 // Mündungstempo in m/s, Streuung, Höhe von Lauf und Scheibenmitte
export const abweichung = (d, w = 0, v = GP.v) => { const t = d / (v * cos(w)); return d * tan(w) - g0 / 2 * t * t; }; // Höhe des Treffers über der Mitte
export const zielwinkel = (d, v = GP.v) => { const a = g0 * d * d / (2 * v * v); return Math.atan((d - sqrt(d * d - 4 * a * a)) / (2 * a)); };

// ---------------------------------------------------------------- Teile
neueMaterialien({
  pistolbraun: { color: '#5b3a26', roughness: .42 }, pfeilorange: { color: '#ff6a1e', roughness: .5 }, zielbrett: { color: '#e9e5da', roughness: .8 },
  zielscheibe: { map: () => leinwand(500, 1500, (g, b, h) => { const X = 250, Y = 300; g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, b, h); ['#2b2f35', '#f7f5ee', '#2f6fb3', '#f7f5ee', '#cf2f2a'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(X, Y, 240 - i * 48, 0, 7); g.fill(); g.strokeStyle = '#1c1f24'; g.lineWidth = 2; g.stroke(); });
    g.fillStyle = 'rgba(247,245,238,.94)'; g.fillRect(X + 1, Y, 74, h - Y); g.strokeStyle = '#15181a'; g.lineWidth = 3; strich(g, X, Y, X, h); strich(g, X - 60, Y, X + 60, Y); for (let i = 0; i <= 119; i++) { const y = Y + i * 10; g.lineWidth = i % 5 ? 2 : 3.4; strich(g, X, y, X + (i % 10 ? i % 5 ? 14 : 22 : 32), y); if (i && i % 10 === 0) schrift(g, i, X + 54, y, 26, '#15181a', 700); } schrift(g, 'cm', X + 100, Y + 24, 24, '#15181a', 600); }), roughness: .75 },
});
export function pistole(s) { // Laufachse längs x, Mündung bei x = 0, Schuss nach +x
  const teil = (m, p, d, z = 0) => { const f = new THREE.Shape(p.map(q => new THREE.Vector2(...q))); s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: d - .003, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2 }), 0, 0, z - d / 2 + .0015); };
  s.zyl('schwarz', .0088, .1, -.05, 0, 0, { ...quer, n: 28 }).zyl('schwarz', .0104, .014, -.007, 0, 0, { ...quer, n: 28 }).zyl('anthrazit', .0052, .0006, .0003, 0, 0, { ...quer, n: 20 });
  teil('pistolbraun', [[-.066, -.013], [-.066, .013], [-.196, .0145], [-.207, .006], [-.207, -.013]], .025); teil('pistolbraun', [[-.142, -.012], [-.205, -.012], [-.238, -.108], [-.232, -.114], [-.196, -.114], [-.19, -.108]], .023); // Schlitten, Griff
  for (const v of seiten) for (const i of reihe(6)) s.kasten('schwarz', .0022, .014, .0006, -.182 + i * .005, .002, v * .0128); s.kasten('schwarz', .006, .007, .004, -.012, .013, 0).kasten('schwarz', .008, .007, .01, -.196, .0175, 0).kasten('schwarz', .008, .014, .006, -.211, .012, 0, 0, 0, .5);
  s.rohr('pistolbraun', [[-.1, -.012, 0], [-.102, -.03, 0], [-.112, -.039, 0], [-.132, -.04, 0], [-.146, -.034, 0], [-.151, -.022, 0]], .0028, 8).rohr('schwarz', [[-.124, -.012, 0], [-.127, -.022, 0], [-.122, -.031, 0]], .0024, 8);
}
export function pfeil(s, x = 0, y = 0, z = 0) { // Spitze (Saugnapf) bei x, Schaft nach hinten
  s.zyl('pfeilorange', .0032, .082, x - .049, y, z, { ...quer, n: 14 }).zyl('pfeilorange', .0135, .009, x - .0045, y, z, { rz: -PI / 2, r2: .0045, n: 26 }).zyl('pfeilorange', .0046, .006, x - .088, y, z, { ...quer, n: 14 });
}
const liegt = (s, x, y, z, w, fn, kipp = 0) => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(kipp, w, 0, 'YXZ')).setPosition(x, y, z)); fn(s); s.basis = A; };
MODELLE.dartpistole = { baue: s => liegt(s, .1, .0145, 0, 0, s => { pistole(s); pfeil(s, .012); }, -PI / 2), blick: 1.2, schatten: [.4] };
MODELLE.gummipfeile = { baue: s => { schale(s, .062, .042, .115); for (const [x, y, z, w] of [[.012, .012, .045, 1.5], [-.012, .014, .044, 1.66], [.0, .026, .048, 1.45], [-.008, .038, .052, 1.75]]) liegt(s, x, y, z - .01, -w, s => pfeil(s)); }, blick: 1.2, schatten: [.4] };

const TISCH = [.8, .56], X0 = .3, Z0 = 0;                            // Mündung im Aufbau
MODELLE.pfeilplatz = { baue: s => baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'), schatten: [.4] };

export class Gummipfeil extends Bodenplatz {
  titel = 'Gummipfeil: gezielt und doch daneben';
  wissen = '<li><b>Genau gezielt</b> · Der Lauf zeigt waagerecht auf die Mitte der Scheibe. Trotzdem trifft der Pfeil darunter, denn er fällt vom ersten Moment an.</li><li><b>Ablesen</b> · Die Skala auf dem Brett zeigt, wie viele Zentimeter der Pfeil unter der Mitte steckt. Mit der Fallstrecke findest du die Flugzeit und daraus das Tempo.</li><li><b>Doppelter Abstand</b> · Sage vorher, wie weit der Pfeil dann zu tief trifft.</li><li><b>Treffen</b> · Neige die Pistole so, dass der Pfeil die Mitte trifft. Der nötige Winkel wächst mit dem Abstand.</li><li><b>In echt</b>: Niemals auf Menschen oder Tiere zielen, alle tragen Schutzbrillen und stehen hinter der Pistole.</li><li>Die Luftreibung ist hier vernachlässigt. Beim leichten Gummipfeil würde man sie auf langen Strecken schon merken.</li>';
  ort = { raum: 'A314', x: 7.0, z: 8.65, g: PI, stellen: [7.0, 6.4, 5.8, 5.2, 4.6, 3.95].map(x => [x, 8.65]), radius: .26, nachbarn: ['kugelwagen', 'gartenbahn', 'wurf', 'kugelwurf', 'wasserwurf', 'wasserrakete', 'induktion', 'galilei'], nur: 'Die Schussbahn braucht die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Vorn an der Tafel steht etwas in der Schussbahn. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^(Spielzeugpistole|Gummipfeile)/.test(t.n); this.richteEin(app, { name: 'Schussbahn für Gummipfeile', kurz: 'Pfeilversuch', modell: 'pfeilplatz', mass: [TISCH[0], .76, TISCH[1]], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['gummipfeil']; this.beginne(); const fliegt = () => !!this.p;
    this.felder = [
      { ...this.regler('Abstand Pfeilspitze – Scheibe', 'abstand', 50, 300, 10, 'cm'), fest: fliegt }, { art: 'regler', name: 'Neigung der Pistole nach oben', min: 0, max: 15, stufe: .5, lies: () => this.neig, stelle: v => { this.neig = v; }, text: v => v ? zahl(v, 1) + '°' : 'waagerecht', fest: fliegt },
      tasten(knopf(() => this.geladen ? 'Abdrücken' : 'Pfeil laden', () => this.weiter(), true, fliegt)), this.wahl('Ziellinie', 'linie', ['aus', 'Schnur entlang des Laufs']),
      { art: 'bild', name: 'Blick auf die Scheibe', b: 340, h: 330, zeichne: (g, b, h) => this.male(g, b, h) }, { ...tasten(knopf('Pfeile abnehmen', () => { this.stecken = []; Ton.plopp(.5); })), wenn: () => this.stecken.length > 0 },
      this.wahl('Zeit', 'lupe', ['normal', '20-mal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,05 s']), this.wahl('Blick', 'nah', ['ganze Schussbahn', 'an der Pistole', 'auf die Scheibe'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  beginne() { Object.assign(this, { abstand: 200, d: 2, neig: 0, w: 0, geladen: false, p: null, stecken: [], linie: 0, nah: 0, lupe: 0, serie: 0, bilder: [], wackel: 9, folge: '' }); }
  leer(an) { if (an && !this.p) this.weiter(); }
  geheHin() { this.app.steuerung.setze(5.4, 6.9, PI, -.08); this.app.unruhe(1500); }
  weiter() {
    if (!this.geladen) { this.geladen = true; this.folge = ''; Ton.riegel(); return; } this.geladen = false; this.d = this.abstand / 100; this.w = this.neig * grad; this.bilder = []; const z = () => sqrt(-2 * log(1 - random())) * cos(2 * PI * random()), v = GP.v * (1 + GP.streu * z()), w = this.w + z() * .0018;
    this.p = { x: 0, y: 0, z: 0, vx: v * cos(w), vy: v * sin(w), vz: z() * .025, t: 0, boden: false }; Ton.plopp(.55); Ton.riegel(); this.app.unruhe(2500);
  }
  tipp() {
    if (this.p) return 'Der Pfeil fliegt.'; if (this.geladen) return this.neig ? 'Reicht diese Neigung, damit der Pfeil die Mitte trifft?' : 'Der Lauf zeigt genau auf die Mitte. Trifft der Pfeil sie auch?';
    const q = this.stecken.at(-1); return !q ? 'Lade einen Pfeil und drücke ab. Achte darauf, wo er steckt.' : abs(q.y) < .02 ? 'Mitten ins Rote! Und das, obwohl du darüber gezielt hast.' : q.y > 0 ? 'Zu hoch. Neige die Pistole etwas weniger.' : this.neig ? 'Noch zu tief. Neige die Pistole etwas mehr.' : 'Lies ab, wie weit der Pfeil unter der Mitte steckt. Verändere dann nur den Abstand.';
  }
  blick() {
    if (this.nah) return this.nah === 1 ? { mitte: this.welt(X0 - .08, GP.hoch - .03, Z0), w: this.t.ort.g, a: .35, b: .12, breite: .42, hoch: .32, von: .3, bis: 1.6 } : { mitte: this.welt(X0 + this.abstand / 100, .85, Z0), w: this.t.ort.g - PI / 2, a: .25, b: .1, breite: .8, hoch: 1.45, von: .5, bis: 2.6 };
    return { mitte: this.welt(X0 + this.abstand / 200 - .1, .95, 0), w: this.t.ort.g, a: .1, b: .1, breite: this.abstand / 100 + .8, hoch: 1.5, von: .6, bis: 3.4 };
  }
  male(g, b, h) { // Brett von vorn, die Mitte der Scheibe oben
    const k = h / 132, X = x => b / 2 + x * k, Y = y => (24 - y) * k; g.fillStyle = '#26313b'; g.fillRect(0, 0, b, h); g.fillStyle = '#f7f5ee'; g.fillRect(X(-25), Y(24), 50 * k, 132 * k); ['#2b2f35', '#f7f5ee', '#2f6fb3', '#f7f5ee', '#cf2f2a'].forEach((f, i) => { g.fillStyle = f; g.beginPath(); g.arc(X(0), Y(0), (24 - i * 4.8) * k, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(247,245,238,.94)'; g.fillRect(X(0), Y(0), 9 * k, 110 * k); g.strokeStyle = '#15181a'; for (let i = 0; i <= 107; i++) { g.lineWidth = i % 10 ? .7 : 1.3; strich(g, X(0), Y(-i), X(i % 10 ? i % 5 ? 1.6 : 2.6 : 3.6), Y(-i)); if (i && i % 10 === 0) schrift(g, i, X(6.4), Y(-i), 10.5, '#15181a', 700); }
    this.stecken.forEach((q, i) => { const x = X(q.z * 100), y = Y(q.y * 100), neu = i === this.stecken.length - 1; g.fillStyle = neu ? '#ff6a1e' : 'rgba(255,106,30,.5)'; g.beginPath(); g.arc(x, y, 1.35 * k, 0, 7); g.fill(); g.strokeStyle = '#7a2c06'; g.lineWidth = 1; g.stroke(); if (neu) { g.setLineDash([4, 3]); g.strokeStyle = '#ff6a1e'; strich(g, X(-25), y, X(0), y); g.setLineDash([]); } });
    schrift(g, 'cm unter', X(33.5), Y(-3), 10.5, '#a9c3d4', 500); schrift(g, 'der Mitte', X(33.5), Y(-8), 10.5, '#a9c3d4', 500);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, sx = X0 - .165; W.gruppe(s => { stelle(s, sx, Z0 + .13, PI, s => stativfuss(s, .4), .765); s.zyl('chrom', .0065, .52, sx, 1.03, Z0 + .13, { n: 26 }); doppelmuffe(s, sx, GP.hoch, Z0 + .13); s.zyl('chrom', .005, .1, sx, GP.hoch, Z0 + .08, { ...tief, n: 20 }); s.kasten('schwarz', .03, .04, .008, sx, GP.hoch, Z0 + .018).kasten('schwarz', .03, .008, .034, sx, GP.hoch + .019, Z0 + .002).kasten('schwarz', .03, .004, .034, sx, GP.hoch - .017, Z0 + .002); });
    T.pistole = W.gruppe(pistole, X0, GP.hoch, Z0); T.geladen = W.gruppe(s => pfeil(s, .012), 0, 0, 0, T.pistole); T.flug = W.gruppe(s => pfeil(s)); T.stecken = reihe(6).map(() => W.gruppe(s => pfeil(s)));
    T.brett = W.gruppe(s => { s.kasten('zielbrett', .012, GP.brett[1], GP.brett[0], .0065, GP.brett[1] / 2 + .002, 0); bild(s, 'zielscheibe', GP.brett[0], GP.brett[1], -.0002, GP.brett[1] / 2 + .002, 0, 0, -PI / 2); for (const v of seiten) s.kasten('leiste', .4, .03, .03, .06, .017, v * .2).kasten('leiste', .03, .5, .03, .03, .27, v * .2); }, X0 + 2, 0, Z0);
    T.linie = W.gruppe(s => s.zyl('rot', .0012, 1, .5, 0, 0, { ...quer, n: 8 }), X0, GP.hoch, Z0); T.bilder = reihe(24).map(() => { const n = W.gruppe(s => pfeil(s)); n.visible = false; return n; });
    T.band = W.gruppe(s => bild(s, 'wurfband', 2.7, .04, 1.35, .003, .3, -PI / 2), X0, 0, Z0 + .02); this.griff(T.pistole, [.24, .16, .06], [-.12, -.04, 0], () => this.geladen ? 'Abdrücken' : 'Pfeil laden', () => { if (!this.p) this.weiter(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const p = this.p; T.pistole.rotation.z = this.w; T.geladen.visible = this.geladen; T.brett.position.x = X0 + this.d; const a = this.wackel < 1 ? .012 * Math.exp(-this.wackel * 7) * sin(this.wackel * 60) : 0; T.brett.rotation.z = -a; T.linie.visible = this.linie > 0; T.linie.rotation.z = this.w; T.linie.scale.x = this.d / cos(this.w);
    T.flug.visible = !!p; if (p) { T.flug.position.set(X0 + p.x, GP.hoch + p.y, Z0 + p.z); T.flug.rotation.z = p.boden ? 0 : atan2(p.vy, p.vx); } T.stecken.forEach((n, i) => { const q = this.stecken[i]; n.visible = !!q; if (q) { n.position.set(X0 + this.d, GP.hoch + q.y, Z0 - q.z); n.rotation.z = q.w * .6 + a * 6; } });
    T.bilder.forEach((n, i) => { const q = this.bilder[i]; n.visible = !!q; if (q) { n.position.set(X0 + q[0], GP.hoch + q[1], Z0); n.rotation.z = q[2]; } });
  }
  aktualisiere(dt) {
    const dd = this.abstand / 100 - this.d, dw = this.neig * grad - this.w; let bewegt = !!this.p || abs(dd) + abs(dw) > 1e-4 || this.wackel < 1; if (!this.p) { this.d += klemm(dd, -1.6 * dt, 1.6 * dt); this.w += klemm(dw, -.5 * dt, .5 * dt); if (abs(dd) > .002) this.stecken = []; } this.wackel += dt; const p = this.p;
    if (p) {
      let rest = dt / (this.lupe ? 20 : 1); while (rest > 0 && this.p) {
        const h = min(rest, .001); rest -= h; p.t += h; if (p.boden) { if (p.t > p.boden) this.p = null; continue; } if (this.serie && p.t >= this.bilder.length * .05 && this.bilder.length < 24) this.bilder.push([p.x, p.y, atan2(p.vy, p.vx)]);
        p.x += p.vx * h; p.y += p.vy * h - g0 / 2 * h * h; p.z += p.vz * h; p.vy -= g0 * h;
        if (p.x >= this.d) { const zu = (p.x - this.d) / p.vx; this.stecken.push({ y: p.y - p.vy * zu, z: p.z, w: atan2(p.vy, p.vx) }); if (this.stecken.length > 6) this.stecken.shift(); this.p = null; this.wackel = 0; Ton.plopp(1); Ton.riegel(); } else if (GP.hoch + p.y < .014) { p.y = .014 - GP.hoch; p.boden = p.t + .9; Ton.plopp(.3); }
      }
    } this.zeige(); return bewegt;
  }
}
