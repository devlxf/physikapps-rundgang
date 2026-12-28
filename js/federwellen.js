// Wellen auf einer langen weichen Feder (Schrank A316-3): Die Feder ist zwischen zwei Stativen gespannt, rechts läuft ein Faden über eine
// Rolle zum Kraftmesser. Man schickt von Hand einen einzelnen Berg oder eine Verdichtung los. Stehende Wellen gibt es am
// Seilwellengenerator (seilwellen.js). Gerechnet wird die Feder als Kette aus 160 Stücken: c = √(F/μ) mit der Spannkraft F und der
// Masse je Länge μ.
import * as THREE from 'three';
import { neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, quer, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { stelle } from './laborgeraete.js';
import { lage, scheibenrad, doppelmuffe, zugmesser } from './mechanikteile.js';
import { stativ } from './tongeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, ceil } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const FE = { L: .9, Lfrei: .68, mu: .026, daempf: 1.7, N: 160, berg: .03, dauer: .055 }; // gespannte Länge in m, mit Faden am Ende, Masse je Länge in kg/m, Dämpfung in 1/s, Ausschlag der Hand in m, Dauer des Anstoßes in s
export const tempo = F => sqrt(F / FE.mu), eigen = (n, F) => n * tempo(F) / 2 / FE.L;
export const neu = () => ({ y: new Float64Array(FE.N + 1), v: new Float64Array(FE.N + 1), t: 0 });
export function schwinge(z, dt, F, antrieb, frei = false) { // antrieb(t): Auslenkung links; frei: rechtes Ende hängt an einem dünnen Faden
  const N = FE.N, L = frei ? FE.Lfrei : FE.L, dx = L / N, c = tempo(F), n = ceil(dt * c / dx / .8), h = dt / n, r = (c / dx) ** 2, { y, v } = z;
  for (let k = 0; k < n; k++) { z.t += h; y[0] = antrieb(z.t); for (let i = 1; i < N; i++) v[i] += (r * (y[i - 1] - 2 * y[i] + y[i + 1]) - FE.daempf * v[i]) * h; if (frei) v[N] += (r * 2 * (y[N - 1] - y[N]) - FE.daempf * v[N]) * h; else { y[N] = 0; v[N] = 0; } for (let i = 1; i <= N; i++) y[i] += v[i] * h; } return z;
}

// ---------------------------------------------------------------- Teile
const X0 = -.45, X1 = X0 + FE.L, FY = .125, FZ = .02, R = .0062, WIND = 150, JE = 10, RR = .02, HX = X1 + .02 + RR + .002, HY = .19; // linkes und rechtes Ende der Feder, Höhe, Halbmesser, Windungen; Rolle, Haken des Kraftmessers
neueMaterialien({ fwfeder: { color: '#8f979c', roughness: .4, metalness: .55 } });
const gestell = s => {
  stelle(s, X0 - .03, FZ - .05, PI, s => stativ(s, .24, .006)); doppelmuffe(s, X0 - .03, FY, FZ - .05); s.zyl('chrom', .004, .07, X0 - .03, FY, FZ - .02, { ...tief, n: 18 }).zyl('schwarz', .0065, .03, X0 - .03, FY, FZ + .014, { ...tief, n: 20 }).zyl('chrom', .0014, .028, X0 - .014, FY, FZ, { ...quer, n: 10 }); // Griff, an dem die Hand das Ende bewegt
  stelle(s, X1 + .02, FZ - .05, PI, s => stativ(s, .5, .006)); doppelmuffe(s, X1 + .02, FY + RR, FZ - .05); s.zyl('chrom', .003, .07, X1 + .02, FY + RR, FZ - .018, { ...tief, n: 14 }); lage(s, [X1 + .02, FY + RR, FZ], [0, 0, 0], s => scheibenrad(s, RR, 0, .008));
  s.rohr('nylon', [[X1 - .004, FY, FZ], [X1 + .02, FY - .001, FZ], [X1 + .02 + RR * .72, FY + RR * .3, FZ], [HX, FY + RR, FZ], [HX, HY, FZ]], .0008, 10, 6);
};
const schraube = L => { const p = reihe(WIND * JE + 1).map(i => { const a = i / JE * 2 * PI; return new THREE.Vector3(i / (WIND * JE) * L, R * cos(a), R * sin(a)); }), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), WIND * JE, .00055, 5); g.userData.ruhe = Float32Array.from(g.attributes.position.array); g.userData.L = L; return g; };
MODELLE.federplatz = { baue: gestell, schatten: [.45, .4] };
const ANREGUNG = ['Berg: kurz quer bewegen', 'Verdichtung: kurz nach vorn drücken'];
export class Federwellen extends Messplatz {
  titel = 'Wellen auf der langen Feder';
  wissen = '<li><b>Querwelle</b> · Bewege das Ende einmal kurz quer. Der Berg läuft die Feder entlang, jede Windung bewegt sich nur auf und ab.</li><li><b>Längswelle</b> · Drücke das Ende einmal kurz nach vorn. Jetzt läuft eine Verdichtung durch die Feder.</li><li><b>Festes Ende</b> · Ein Berg kommt als Tal zurück.</li><li><b>Loses Ende</b> · Hängt die Feder an einem dünnen Faden, kommt der Berg als Berg zurück und schwingt am Ende besonders weit aus.</li><li><b>Zeitlupe</b> · In echt ist die Welle in weniger als einer Zehntelsekunde am anderen Ende. Deshalb hilft ein Video.</li><li><b>Stehende Wellen</b> · Die zeigt der Seilwellengenerator aus Schrank 2 besser: Dort bewegt ein kleiner Motor die Schnur im Takt.</li>';
  constructor(app) {
    super(); const mein = t => ['federn', 'langeFeder'].includes(t.modell); this.richteEin(app, { name: 'Lange Feder zwischen zwei Stativen', kurz: 'Federversuch', modell: 'federplatz', mass: [1.24, .53, .36], stamm: ['A316', 5.25, 20.15], teile: mein, einzeln: t => t.modell === 'federn', leiste: [0, 0, 0] }); this.t.u = ['federwellen']; this.beginne();
    this.felder = [
      this.wahl('Anregung', 'art', ANREGUNG, i => { this.art = i; this.ruhe(); this.app.geraeteplatz.neu?.(); }), this.wahl('Rechtes Ende', 'ende', ['fest am Faden über der Rolle', 'lose an einem langen Faden'], i => { this.ende = i; this.ruhe(); }), this.regler('Spannkraft', 'F', .6, 3, .1, 'N', 1), tasten(knopf(() => this.art ? 'Ende kurz nach vorn drücken' : 'Ende kurz quer bewegen', () => this.los(), true), knopf(() => this.halt ? 'Video weiter' : 'Video anhalten', () => { this.halt = !this.halt; Ton.riegel(); }), knopf('Zur Ruhe bringen', () => this.ruhe())),
      this.wahl('Zeit', 'lupe', ['normal', '5-mal langsamer', '25-mal langsamer']), { art: 'werte', liste: [['Zeit im Video seit dem Anstoß', () => this.los0 === null ? '–' : zahl((this.z.t - this.los0) * 1000) + ' ms'], ['Länge der gespannten Feder', () => zahl(100 * (this.ende ? FE.Lfrei : FE.L)) + ' cm']] }, this.wahl('Blick', 'nah', ['ganzer Aufbau', 'auf die Feder', 'Kraftmesser'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art: 0, ende: 0, F: 1.5, lupe: 2, nah: 0, halt: false }); this.ruhe(); }
  ruhe() { this.z = neu(); this.stoss = this.los0 = null; this.halt = false; this.zeige(); }
  leer(an) { if (an) this.los(); }
  los() { this.halt = false; this.stoss = this.los0 = this.z.t; Ton.rutscht(); }
  antrieb = t => this.stoss !== null && t - this.stoss < FE.dauer ? (this.art ? .022 : FE.berg) * sin(PI * (t - this.stoss) / FE.dauer) ** 2 : 0;
  get gross() { let m = 0; for (let i = 0; i <= FE.N; i++) m = max(m, abs(this.z.y[i]), abs(this.z.v[i]) * .01); return m; }
  tipp() { return this.gross > .002 ? this.ende ? 'Beobachte, wie weit das lose Ende ausschlägt und auf welcher Seite der Berg zurückkommt.' : 'Auf welcher Seite kommt der Berg zurück? Halte das Video an, wenn er wieder links ist.' : 'Bewege das linke Ende einmal kurz.'; }
  blick() { const w = this.t.ort.g; return this.nah === 2 ? { mitte: this.welt(HX, HY + .1, FZ), w, a: 0, b: .04, breite: .14, hoch: .24, von: .2, bis: .8 } : this.nah ? { mitte: this.welt(0, FY, FZ), w, a: 0, b: .42, breite: .98, hoch: .2, von: .4, bis: 1.5 } : { mitte: this.welt(0, .2, 0), w, a: .1, b: .55, breite: 1.18, hoch: .46, von: .5, bis: 1.9 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.feder = [FE.L, FE.Lfrei].map(L => { const n = new THREE.Mesh(schraube(L), mat('fwfeder~', raum)); n.name = 'fwfeder'; n.position.set(X0, FY, FZ); n.raycast = () => {}; n.frustumCulled = false; g.add(n); k.userData.netze.push(n); return n; });
    T.zug = zugmesser(W, g, [5]); T.halter = W.gruppe(s => { doppelmuffe(s, 0, 0, 0); s.zyl('chrom', .003, .06, 0, 0, .025, { ...tief, n: 14 }).zyl('chrom', .002, RR + .006, (RR + .002) / 2, 0, .05, { ...quer, n: 12 }); }, X1 + .02, .4, FZ - .05);
    T.faden = W.gruppe(s => s.zyl('schnurweiss', .0006, 1, .5, 0, 0, { ...quer, n: 6 })); this.griff(g, [.12, .1, .1], [X0 - .03, FY, FZ], () => 'Ende bewegen', () => this.los()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.feder || !this.z) return; const y = this.z.y, N = FE.N, laengs = this.art === 1; T.feder.forEach((n, j) => { n.visible = j === this.ende; if (!n.visible) return; const q = n.geometry.userData, p = n.geometry.attributes.position, a = p.array, r = q.ruhe, L = q.L; for (let i = 0; i < a.length; i += 3) { const u = klemm(r[i] / L, 0, 1) * N, e = min(N - 1, u | 0), w = y[e] + (y[e + 1] - y[e]) * (u - e); a[i] = r[i] + (laengs ? w : 0); a[i + 1] = r[i + 1] + (laengs ? 0 : w); } p.needsUpdate = true; });
    const e = laengs ? 0 : y[N], x = X0 + FE.Lfrei + (laengs ? y[N] : 0), dx = X1 + .02 - x; T.faden.visible = !!this.ende; T.faden.position.set(x, FY + e, FZ); T.faden.scale.x = sqrt(dx * dx + e * e); T.faden.rotation.z = Math.atan2(-e, dx);
    if (T.F !== this.F) { T.F = this.F; const [, y] = T.zug.stelle(5, this.F, [HX, HY], 0, 1, FZ); T.halter.position.y = y - .004; }
  }
  aktualisiere(dt) {
    if (this.halt) return false; const d = min(dt, .1) / [1, 5, 25][this.lupe]; if (this.stoss === null && this.gross < 5e-5) return false; schwinge(this.z, d, this.F, this.antrieb, !!this.ende); if (this.stoss !== null && this.z.t - this.stoss > FE.dauer) this.stoss = null; this.zeige(); return true;
  }
}
