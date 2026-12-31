// Wellenmaschine nach Weller (Schrank A316-3): 29 waagerechte Stäbe hängen übereinander an zwei gespannten Fäden und sind
// dadurch gekoppelt. Lenkt man den untersten aus, wandert die Verdrehung langsam nach oben. Mit den Laufkörpern ändert man
// das Trägheitsmoment und damit die Geschwindigkeit: v ~ 1/√Θ. Die Zeiten stimmen mit dem Geräteblatt überein
// (außen 4,0 s, innen 1,8 s für 1,15 m bei rund 40 N Fadenspannung).
import * as THREE from 'three';
import { mat } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, seiten, quer, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { doppelmuffe, kraftmesser, KM } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { mitLabornetz, netzplan } from './labornetz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import { WM } from './schrankwellen.js';

const { PI, sin, cos, abs, max, min, sqrt, ceil } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const WE = { v: .29, F: 40, aussen: .188, innen: .03, q: 124, L: 1.15, stoss: 80 * PI / 180 }; // Geschwindigkeit in m/s bei F in N mit Laufkörpern außen; Abstand der Laufkörper in m; 2m/Θ₀ in 1/m²
const theta = a => 1 + WE.q * a * a, D0 = (WE.v / WM.d) ** 2 * theta(WE.aussen);
export const koppel = (a, F = WE.F) => D0 / theta(a) * F / WE.F;   // Kopplung durch Trägheitsmoment, in 1/s²
export const tempo = (a, F = WE.F) => WM.d * sqrt(koppel(a, F));   // Geschwindigkeit langer Wellen in m/s
export const STELLUNG = ['alle außen', 'alle innen', 'unten innen, oben außen', 'allmählich nach außen'];
export const laufkoerper = i => reihe(WM.n).map(j => i === 0 ? WE.aussen : i === 1 ? WE.innen : i === 2 ? j < 19 ? WE.innen : WE.aussen : j < 14 ? WE.innen : j > 18 ? WE.aussen : [.075, .1, .125, .15, .175][j - 14]); // von unten gezählt; Übergang wie im Geräteblatt
export function schwinge(z, dt, K, antrieb, fest) { // z: { p, v, t }; antrieb(t): Winkel des untersten Stabs; fest: oberster Stab arretiert
  const n = ceil(dt / .005), h = dt / n, N = WM.n, { p, v } = z; for (let k = 0; k < n; k++) { z.t += h; p[0] = antrieb(z.t); if (fest) { p[N - 1] = 0; v[N - 1] = 0; } for (let i = 1; i < N - (fest ? 1 : 0); i++) v[i] += (K[i] * (p[i - 1] - p[i] + (i < N - 1 ? p[i + 1] - p[i] : 0)) - .035 * v[i]) * h; for (let i = 1; i < N; i++) p[i] += v[i] * h; } return z;
}
export const eigen = (k, fest, v) => (fest ? k : k - .5) * v / (2 * WE.L);  // k-te Eigenfrequenz: unten Erreger (Knoten), oben fest oder frei

// ---------------------------------------------------------------- Aufbau: 2 m hohe Stange an der Tischkante hinten
const Y0 = .15, HZ = -.075, OBEN = Y0 + WE.L + .1, MX = .3, MZ = .06, MY = .168; // unterster Stab, Stange hinter den Stäben, obere Spannstange, Motor
const hoehe = i => Y0 + i * WM.d;
const spannstange = (s, y) => { doppelmuffe(s, 0, y, HZ); s.zyl('chrom', .004, .1, 0, y, HZ + .055, { ...tief, n: 16 }); };
const gestell = s => {
  s.kasten('muffengrau', .24, .016, .05, 0, .008, HZ).kasten('muffengrau', .05, .016, .2, 0, .008, HZ + .06).zyl('muffengrau', .02, .05, 0, .04, HZ, { n: 26 }); for (const [x, z] of [[-.11, HZ], [.11, HZ], [0, HZ + .15]]) s.zyl('schwarz', .012, .006, x, .003, z, { n: 18 });
  s.zyl('edelstahl', .0065, 1.78, 0, .9, HZ, { n: 26 }).zyl('alu', .0105, .06, 0, .92, HZ, { n: 26 }); spannstange(s, Y0 - .06);
  for (const v of seiten) s.rohr('schnurweiss', [[v * .004, OBEN, 0], [v * .02, OBEN - .05, 0], [v * .02, Y0 - .02, 0], [v * .004, Y0 - .058, 0]], .0009, 6, false);
};
MODELLE.wellerplatz = { baue: gestell, schatten: [.45, .4], blick: 1 };
const AUFGABE = ['Einzelner Stoß', 'Dauernde Schwingung mit dem Motor'];
export class Wellenmaschine extends mitLabornetz(Messplatz) {
  titel = 'Wellenmaschine nach Weller';
  get wissen() { return this.motor ? '<li><b>Stehende Welle</b> · Der Motor bewegt den untersten Stab hin und her. Die hinauflaufende und die zurückgeworfene Welle überlagern sich. Bei bestimmten Schwingungsdauern entsteht ein stehendes Muster mit Knoten und Bäuchen.</li><li><b>Beide Enden fest</b> · Die Länge ist ein Vielfaches der halben Wellenlänge: <i>L</i> = <i>k</i> · λ/2.</li><li><b>Oben frei</b> · Dort ist immer ein Bauch, also <i>L</i> = (2<i>k</i> − 1) · λ/4.</li><li><b>Geduld</b> · Die langsamste Eigenschwingung dauert rund 16 s. Nimm den Zeitraffer und warte, bis sich das Muster aufgebaut hat.</li>' : '<li><b>Welle auslösen</b> · Der unterste Stab wird rasch um 80° gedreht und zurückgeführt. Die Störung wandert von Stab zu Stab nach oben, die Stäbe selbst bleiben an ihrem Platz.</li><li><b>Querwelle</b> · Sieh von der Seite auf die roten Spitzen: Sie bewegen sich quer zur Laufrichtung.</li><li><b>Geschwindigkeit</b> · Stoppe die Zeit bis zum obersten Stab. Das System ist 1,15 m hoch.</li><li><b>Laufkörper</b> · Innen lassen sich die Stäbe leichter drehen. Die Welle läuft dann gut doppelt so schnell. Auch straffere Fäden machen sie schneller.</li><li><b>Reflexion</b> · Am festen Ende kommt die Auslenkung auf der anderen Seite zurück, am freien auf derselben. Ändert sich die Trägheit plötzlich, wird ein Teil zurückgeworfen und ein Teil läuft weiter.</li>'; }
  constructor(app) {
    super(); const mein = t => ['weller', 'arretierbuegel'].includes(t.modell); this.richteEin(app, { name: 'Wellenmaschine nach Weller am Stativ', kurz: 'Wellenmaschine', modell: 'wellerplatz', mass: [.72, 1.8, .42], stamm: ['A316', 2.86, 18], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['weller']; this.beginne();
    this.felder = [
      this.wahl('Anregung', 'motor', AUFGABE, i => { this.motor = i; this.ruhe(); this.app.geraeteplatz.neu?.(); }), this.wahl('Laufkörper', 'st', STELLUNG, i => { this.st = i; this.stelleKoerper(); this.ruhe(); }), this.wahl('Oberster Stab', 'fest', ['frei', 'mit Bügel festgehalten'], i => { this.fest = i; this.ruhe(); }), this.regler('Fadenspannung', 'F', 20, 60, 5, 'N', 0, v => { this.F = v; this.zeige(); }),
      { ...this.regler('Schwingungsdauer des Motors', 'Tm', 1, 20, .1, 's', 1), wenn: () => this.motor },
      tasten(knopf(() => this.motor ? this.an ? 'Motor ausschalten' : 'Motor einschalten' : 'Untersten Stab auslenken', () => this.los(), true), knopf('Zur Ruhe bringen', () => this.ruhe())), tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 1) + ' s']] },
      this.wahl('Zeit', 'raffer', ['normal', '4-mal schneller']), this.wahl('Blick', 'nah', ['schräg', 'von der Seite', 'von vorn'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { ...this.wahl('Durchgelaufene Höhe', 'weg', ['einmal nach oben', 'hin und zurück']), wenn: () => !this.motor }, { ...this.regler('Bäuche', 'k', 1, 6, 1, ''), wenn: () => this.motor },
      tasten(knopf('Messung eintragen', () => { this.liste.push(this.motor ? { m: 1, fest: this.fest, T: this.Tm, k: this.k } : { m: 0, st: this.st, F: this.F, s: WE.L * (this.weg + 1), t: this.uhr.t }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, false, () => !this.motor && (this.uhr.an || this.uhr.t < .3)), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Laufzeiten', b: 340, h: 220, zeichne: (g, b, h) => tabelle(g, b, h, [['Laufkörper', 74], ['F / N', 160], ['s / m', 222], ['t / s', 290]], this.liste.filter(q => !q.m).map(q => [['außen', 'innen', 'innen/außen', 'allmählich'][q.st], zahl(q.F), zahl(q.s, 2), zahl(q.t, 1)])), wenn: () => !this.motor && this.liste.some(q => !q.m) },
      { art: 'bild', name: 'Stehende Wellen', b: 340, h: 220, zeichne: (g, b, h) => tabelle(g, b, h, [['oberes Ende', 74], ['T / s', 170], ['f / Hz', 230], ['Bäuche', 296]], this.liste.filter(q => q.m).map(q => [q.fest ? 'fest' : 'frei', zahl(q.T, 1), zahl(1 / q.T, 3), zahl(q.k)])), wenn: () => this.motor && this.liste.some(q => q.m) },
      { art: 'bild', name: 'Momentbild: Drehung der Stäbe', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 1.2, 'Höhe über dem untersten Stab in m'], y: [-90, 90, 'Winkel in °'], rand: [38, 14, 14, 30] }, [{ farbe: '#ff8d95', punkte: reihe(WM.n).map(i => [i * WM.d, this.z.p[i] * 180 / PI]), r: 3 }]) },
    ];
  }
  get netzplan() { return netzplan('weller', this.art); } // nur der Motor braucht Strom
  beginne() { Object.assign(this, { motor: 0, st: 0, fest: 1, F: 40, Tm: 7.9, raffer: 0, nah: 0, weg: 0, k: 1, uhr: new Handuhr(), liste: [], an: false, amp: 0, phase: 0 }); this.stelleKoerper(); this.ruhe(); }
  stelleKoerper() { this.a = laufkoerper(this.st); this.zeige(); }
  ruhe() { this.z = { p: new Float64Array(WM.n), v: new Float64Array(WM.n), t: 0 }; this.stoss = null; this.an = false; this.amp = 0; summen(0, 0, 'weller'); this.zeige(); }
  leer(an) { if (an) this.los(); }
  los() { if (this.motor) { this.an = !this.an; Ton.riegel(); } else { this.stoss = this.z.t; Ton.rutscht(); } }
  get art() { return this.motor ? 2 : this.fest ? 1 : 0; }              // für das Tafelbild
  geschlossen() { super.geschlossen(); summen(0, 0, 'weller'); this.an = false; }
  raeumeEin() { summen(0, 0, 'weller'); super.raeumeEin(); }
  antrieb = t => this.motor ? this.amp * sin(this.phase + (t - this.t0) * 2 * PI / this.Tm) : this.stoss !== null && t - this.stoss < STOSSZEIT ? WE.stoss * sin(PI * (t - this.stoss) / STOSSZEIT) ** 2 : 0;
  get lebt() { let m = 0; for (let i = 0; i < WM.n; i++) m = max(m, abs(this.z.p[i]) + abs(this.z.v[i]) * .2); return m; }
  tipp() { return this.motor ? !this.an ? 'Stelle eine Schwingungsdauer ein und schalte den Motor ein.' : this.lebt > .7 ? 'Kräftige stehende Welle! Zähle die Bäuche und trage die Schwingungsdauer ein.' : 'Warte, bis sich das Muster aufgebaut hat. Wird der Ausschlag nicht groß, ändere die Schwingungsdauer.' : this.lebt > .02 ? this.uhr.an ? 'Stoppe, wenn sich der oberste Stab am weitesten dreht.' : 'Verfolge die roten Spitzen nach oben.' : this.liste.length > 2 ? 'Vergleiche die Zeiten: Wie viel schneller ist die Welle mit den Laufkörpern innen?' : 'Lenke den untersten Stab aus und starte dabei die Stoppuhr.'; }
  blick() { return { mitte: this.welt(0, .76, 0), w: this.t.ort.g, a: [.75, 1.45, 0][this.nah], b: .04, breite: .7, hoch: 1.62, von: .8, bis: 3 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; const viele = (geo, m, n) => { const q = new THREE.InstancedMesh(geo, mat(m + '~', raum), n); q.name = m; q.frustumCulled = false; q.raycast = () => {}; g.add(q); k.userData.netze.push(q); return q; };
    T.stab = viele(new THREE.CylinderGeometry(.0026, .0026, 2 * WM.halb, 10).rotateZ(PI / 2), 'wlstab', WM.n); T.koerper = viele(new THREE.CylinderGeometry(WM.koerper, WM.koerper, WM.breit, 22).rotateZ(PI / 2), 'wlnickel', 2 * WM.n); T.spitze = viele(new THREE.SphereGeometry(.0062, 16, 12), 'rot', 2 * WM.n); T.mitte = viele(new THREE.BoxGeometry(.062, .013, .012), 'wlhalter', WM.n);
    T.buegel = W.gruppe(s => { for (const v of seiten) s.rohr('chrom', [[0, 0, HZ + .012], [v * .1, 0, HZ + .014], [v * .1, 0, -.012], [v * .1, -.012, .009]], .0018, 8, false); s.kasten('muffengrau', .022, .02, .026, 0, 0, HZ); }, 0, hoehe(WM.n - 1) + .008, 0);
    T.oben = W.gruppe(s => { spannstange(s, 0); kraftmesser(s, 100, 0, 'huelse'); }); T.kolben = W.gruppe(s => kraftmesser(s, 100, 0, 'kolben'), 0, 0, 0, T.oben);
    T.motor = W.gruppe(s => { s.kasten('laborblau', .07, .11, .07, 0, .055, 0).zyl('schwarz', .016, .02, 0, .12, 0, { n: 26 }).zyl('tgknopf', .012, .012, -.036, .04, .012, { ...quer, n: 24 }).zyl('edelstahl', .004, .03, 0, .142, 0, { n: 16 }); }, MX, 0, MZ);
    T.kurbel = W.gruppe(s => s.zyl('alu', .02, .006, 0, 0, 0, { n: 32 }).zyl('chrom', .002, .016, .014, .008, 0, { n: 12 }), MX, MY - .012, MZ); T.schub = W.gruppe(s => s.zyl('chrom', .0014, 1, .5, 0, 0, { ...quer, n: 8 }), 0, 0, 0); this.griff(g, [.44, .06, .1], [0, Y0, 0], () => this.motor ? 'Motor schalten' : 'Untersten Stab auslenken', () => this.los()); this.stelleKoerper();
  }
  zeige() {
    const T = this.T; if (!T?.stab || !this.z) return; const M = new THREE.Matrix4(), V = new THREE.Vector3(); T.oben.position.y = OBEN + .173 + KM.weg * this.F / 100; T.kolben.position.y = -KM.weg * this.F / 100; T.buegel.visible = !!this.fest; T.motor.visible = T.kurbel.visible = T.schub.visible = !!this.motor;
    for (let i = 0; i < WM.n; i++) { const w = this.z.p[i], c = cos(w), d = sin(w), y = hoehe(i); M.makeRotationY(w).setPosition(0, y, 0); T.stab.setMatrixAt(i, M); T.mitte.setMatrixAt(i, M); seiten.forEach((v, j) => { const a = v * this.a[i]; M.makeRotationY(w).setPosition(a * c, y, -a * d); T.koerper.setMatrixAt(2 * i + j, M); const e = v * (WM.halb + .003); M.makeTranslation(e * c, y, -e * d); T.spitze.setMatrixAt(2 * i + j, M); }); }
    for (const n of [T.stab, T.koerper, T.spitze, T.mitte]) n.instanceMatrix.needsUpdate = true;
    if (this.motor) { const w = this.z.p[0], A = V.set(.03 * cos(w), MY, -.03 * sin(w)), ph = this.wk || 0, bx = MX + .014 * cos(ph), bz = MZ + .014 * sin(ph), dx = bx - A.x, dz = bz - A.z; T.kurbel.rotation.y = -ph; T.schub.position.copy(A); T.schub.scale.x = sqrt(dx * dx + dz * dz); T.schub.rotation.y = Math.atan2(-dz, dx); }
  }
  aktualisiere(dt) {
    const r = this.raffer ? 4 : 1, d = min(dt, .1) * r; this.uhr.schritt(d); const K = this.a.map(a => koppel(a, this.F));
    if (this.motor) { this.t0 = this.z.t; if (this.an || this.amp > .001) { this.amp = klemm(this.amp + (this.an ? 1 : -1) * d * .05, 0, .11); } } summen(this.motor && this.an && this.app.steuerung.raum === this.raum ? .02 : 0, 70 + 60 / this.Tm, 'weller');
    if (!this.an && this.amp <= .001 && this.stoss === null && this.lebt < 1e-4) return this.uhr.an; schwinge(this.z, d, K, this.antrieb, !!this.fest); if (this.motor) { this.phase = (this.phase + d * 2 * PI / this.Tm) % (2 * PI); this.wk = this.phase; } if (this.stoss !== null && this.z.t - this.stoss > STOSSZEIT) this.stoss = null; this.zeige(); return true;
  }
}
export const STOSSZEIT = 1.1;                                       // so lange dauert das Auslenken und Zurückführen von Hand, in s
