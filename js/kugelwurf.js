// Wurfgerät LEYBOLD 336 55 aus Schrank A314-1 (Gebrauchsanweisung 01/92, Foto 121608 neben dem grünen Seil): In einer Metallhülse
// steckt der Wurfstab. Er wird gegen eine starke Schraubenfeder zurückgedrückt und mit der Rändelschraube festgeklemmt, dann
// kommt auf jedes Ende eine Kunststoffkugel mit Bohrung. Löst man die Schraube rasch, schleudert der Stab die vordere Kugel weg und
// zieht sich aus der hinteren heraus, die an der Hülse anliegt: Sie fällt senkrecht. Waagerecht ausgerichtet schlagen beide im selben
// Moment auf. Maße aus der Zeichnung, bezogen auf den 12-mm-Stab; die Geschwindigkeiten sind angenommen.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, kugel, ring, schrift, strich, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { doppelmuffe } from './mechanikteile.js';
import { baueArt } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, sqrt, max, min, abs, exp, random } = Math, g0 = 9.81, grad = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallwurf.mjs benutzt)
export const KW = { r: .016, v: [1.5, 2.2, 3.0], vorn: .14, hinten: -.026 };           // Kugelradius, Tempo je Spannstufe, Orte der Kugeln auf der Achse, gemessen vom Haltestab
export const fallzeit = h => sqrt(2 * h / g0);
export const flug = (v, w, h) => { const vy = v * sin(w), T = (vy + sqrt(vy * vy + 2 * g0 * h)) / g0; return { T, x: v * cos(w) * T }; }; // h: Weg der Kugelunterseite bis zum Boden
export const auftreffen = (v, w, h) => { const a = flug(v, w, h + KW.vorn * sin(w) - KW.r), b = fallzeit(h + KW.hinten * sin(w) - KW.r); return { wurf: a.T, fall: b, weite: a.x }; };

// ---------------------------------------------------------------- Tonspur, auch für Springfrosch und Galilei: ereignisse = [{ t, a, text }]
export function tonspur(g, b, h, ereignisse, T, bis = T) {
  const f = b / 340, u = 18 * f, H = h - u, X = t => 6 * f + t / T * (b - 12 * f); g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); const s = [.02, .05, .1, .2, .5, 1].find(q => T / q <= 11) || 1;
  g.lineWidth = f; for (let t = 0; t <= T + 1e-6; t += s) { g.strokeStyle = '#26414e'; strich(g, X(t), 0, X(t), H); schrift(g, zahl(t, s < .1 ? 2 : 1), klemm(X(t), 12 * f, b - 14 * f), h - u / 2, 10.5 * f, '#8fb1bf', 500); for (let k = 1; k < 5; k++) { const x = X(t + k * s / 5); if (x < b - 6 * f) strich(g, x, H - 4 * f, x, H); } }
  const n = Math.round(b / f), mitte = H * .6; g.strokeStyle = '#6fd39a'; g.beginPath(); for (let i = 6; i < n - 6; i++) { const t = (i - 6) / (n - 12) * T; if (t > bis) break; let a = .03; for (const e of ereignisse) if (t >= e.t && t < e.t + .09) a += e.a * exp(-(t - e.t) / .011); a = min(1, a) * H * .34 * (.72 + .28 * abs(sin(i * 12.9898) * 43.7 % 1)); g.moveTo(i * f, mitte - a); g.lineTo(i * f, mitte + a); } g.stroke();
  let frei = -99; for (const e of ereignisse) if (e.text && e.t <= bis) { const x = klemm(X(e.t), 34 * f, b - 34 * f); schrift(g, e.text, x, (abs(x - frei) < 66 * f ? 20 : 8) * f, 11 * f, '#ffd05a', 600); frei = x; }
}

// ---------------------------------------------------------------- Teile
neueMaterialien({ kwblech: { color: '#a9adb0', roughness: .34, metalness: .7 }, kwkugel: { color: '#17181a', roughness: .38 }, kwloch: { color: '#4a4d50', roughness: .8 }, schalengelb: { color: '#e9cf1e', roughness: .45 } });
const HL = .13, HX = .055; // Länge und Mitte der Hülse; der Nullpunkt liegt im 12-mm-Haltestab, um ihn wird geneigt
export function geraetKW(s) { // Achse längs x, Schuss nach +x, Haltestab nach hinten, Rändelschraube nach vorn
  s.zyl('kwblech', .0085, HL, HX, 0, 0, { ...quer, n: 36 }); for (const v of seiten) s.zyl('metall', .0082, .0012, HX + v * (HL / 2 + .0003), 0, 0, { ...quer, n: 32 }).zyl('schwarz', .0036, .0008, HX + v * (HL / 2 + .0009), 0, 0, { ...quer, n: 20 });
  s.zyl('chrom', .006, .1, 0, 0, -.057, { ...tief, n: 26 }).zyl('metall', .0032, .012, 0, 0, .013, { ...tief, n: 14 }).zyl('messing', .0088, .0055, 0, 0, .0205, { ...tief, n: 32 }); for (const i of reihe(28)) { const a = i / 28 * 2 * PI; s.kasten('messing', .0008, .0012, .0055, .0088 * cos(a), .0088 * sin(a), .0205, 0, 0, a); }
}
export const stabKW = s => { s.zyl('chrom', .003, .172, .076, 0, 0, { ...quer, n: 18 }); }; // in Ruhe schließt er hinten bündig ab und steht vorn 42 mm heraus
export const kugelKW = s => { kugel(s, 'kwkugel', KW.r, 0, 0, 0, 36); s.zyl('kwloch', .0034, .0012, -.0157, 0, 0, { ...quer, n: 18 }); };
export function schale(s, b, h, t) { const d = .0016, w = (m, B, H, T, x, y, z) => s.kasten(m, B, H, T, x, y, z); w('schalengelb', b, d, t, 0, d / 2, 0); for (const v of seiten) { w('schalengelb', d, h, t, v * (b - d) / 2, h / 2, 0); w('schalengelb', b - 2 * d, h, d, 0, h / 2, v * (t - d) / 2); } } // gelbes Kästchen
MODELLE.kugelwurfgeraet = { baue: s => { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(-PI / 2).setPosition(0, .0089, -.05)); geraetKW(s); stabKW(s); s.basis = A; }, blick: 1.2, schatten: [.35] };
MODELLE.schwarzkugeln = { baue: s => { schale(s, .06, .036, .095); for (const [z, w] of [[-.024, .5], [.021, 2.2]]) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, w, -1.1)).setPosition(z * .3, .0178, z)); kugelKW(s); s.basis = A; } }, blick: 1.2, schatten: [.4] };

const TISCH = [.8, .56], SZ = .3, GX = .2, GZ = SZ + .085;           // Stativstange vor der Tischkante; Gerät: Ort des Haltestabs im Aufbau
MODELLE.kugelwurfplatz = { baue: s => baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'), schatten: [.4] };

export class Kugelwurf extends Bodenplatz {
  titel = 'Wurfgerät 336 55: werfen und fallen lassen';
  wissen = '<li><b>So arbeitet das Gerät</b> · Der Wurfstab wird gegen eine Feder zurückgedrückt und mit der Rändelschraube festgeklemmt. Beim Lösen schleudert er die vordere Kugel weg und zieht sich im selben Moment aus der hinteren. Diese fällt senkrecht.</li><li><b>Hinhören</b> · Ein Schlag oder zwei? Die Tonaufnahme zeigt es genau.</li><li><b>Warum?</b> · Die waagerechte Bewegung ändert nichts an der Fallbewegung. Beide Kugeln brauchen für dieselbe Höhe dieselbe Zeit.</li><li><b>Verändern</b> · Andere Höhe, andere Federspannung: Was ändert sich an der Zeit, was an der Weite?</li><li><b>Genau ausrichten</b> · Zeigt das Gerät schräg nach oben oder unten, beginnt die vordere Kugel schon mit einer Bewegung nach oben oder unten. Dann hörst du zwei Schläge.</li><li>Die Luftreibung ist hier vernachlässigt.</li>';
  ort = { raum: 'A314', x: 3.95, z: 8.6, g: PI / 2, stellen: [0, .4, .95, 1.5, 2.05].map(d => [d > .2 ? 4.3 : 3.95, 8.6 - d]), radius: .24, nachbarn: ['bolzenwurf', 'wurf', 'wasserwurf', 'wasserrakete', 'raketepult', 'riesenpendel', 'kletterseil', 'seil', 'induktion'], nur: 'Das Wurfgerät braucht die freie Fläche vorn in A314. Baue den Versuch dort auf.', voll: 'Zwischen Tafel und Mittelgang steht etwas in der Flugbahn. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const mein = t => /^(Wurfgerät LEYBOLD 336 55|Zwei Kugeln mit Bohrung)/.test(t.n); this.richteEin(app, { name: 'Wurfgerät 336 55 am Rolltisch', kurz: 'Wurfgerät 336 55', modell: 'kugelwurfplatz', mass: [TISCH[0], .76, TISCH[1]], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['kugelwurf']; this.beginne(); const flug = () => this.lage === 'flug';
    this.felder = [
      { ...this.regler('Höhe der Kugeln über dem Boden', 'hoehe', 90, 170, 5, 'cm'), fest: flug }, { ...this.wahl('Federspannung', 'stufe_', ['I', 'II', 'III'], i => { this.stufe_ = i; this.app.geraeteplatz.passe(true); }), fest: flug },
      { art: 'regler', name: 'Gerät neigen', min: -15, max: 45, stufe: 1, lies: () => this.neig, stelle: v => { this.neig = v; }, text: v => v ? `${zahl(abs(v))}° nach ${v > 0 ? 'oben' : 'unten'}` : 'waagerecht', fest: flug },
      tasten(knopf(() => this.lage === 'bereit' ? 'Auslösen' : 'Kugeln aufstecken und spannen', () => this.weiter(), true, flug)),
      { art: 'bild', name: 'Tonaufnahme ab dem Auslösen, Zeit in Sekunden', b: 340, h: 92, zeichne: (g, b, h) => tonspur(g, b, h, this.ton, .8, this.ton.length ? this.t_ : 0) },
      this.wahl('Zeit', 'lupe', ['normal', '10-mal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,05 s']), this.wahl('Blick', 'nah', ['ganze Flugbahn', 'Gerät von nah'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  beginne() { Object.assign(this, { hoehe: 120, stufe_: 1, neig: 0, lage: 'leer', zug: 0, t_: 0, ton: [], lupe: 0, serie: 1, nah: 0, bilder: [], k: null, w: 0, y: 1.2 }); }
  leer(an) { if (an && this.lage !== 'flug') this.weiter(); }
  geheHin() { this.app.steuerung.setze(this.ort.x + 2.7, this.ort.z - 1.1, PI / 2, -.05); this.app.unruhe(1500); }
  weiter() {
    if (this.lage !== 'bereit') { this.lage = 'bereit'; this.k = null; this.bilder = []; this.ton = []; this.t_ = 0; Ton.riegel(); Ton.rad(); return; }
    const w = this.neig * grad, h = this.hoehe / 100, v = KW.v[this.stufe_] * (1 + .008 * (random() - .5)); this.w = w; this.y = h; this.lage = 'flug'; this.t_ = 0; this.zug = 0; this.bilder = []; this.ton = [{ t: 0, a: .35, text: 'Auslösen' }]; Ton.riegel();
    this.k = [KW.vorn, KW.hinten].map((a, i) => ({ x: a * cos(w), y: h + a * sin(w), vx: i ? 0 : v * cos(w), vy: i ? 0 : v * sin(w), stoesse: 0, ruht: false })); this.app.unruhe(4000);
  }
  tipp() {
    const A = this.ton.filter(e => e.schlag); if (this.lage === 'flug' && A.length < 2) return 'Hör genau hin: Wie viele Schläge sind es?';
    if (this.lage === 'bereit') return 'Gespannt. Vorn liegt die volle Kugel, hinten steckt die durchbohrte. Welche kommt zuerst an?'; if (A.length < 2) return 'Stecke die Kugeln auf und spanne die Feder.';
    return abs(A[0].t - A[1].t) < .004 ? this.hoehe === 120 && this.stufe_ === 1 ? 'Nur ein Schlag! Prüfe das mit einer anderen Federspannung und einer anderen Höhe.' : 'Wieder nur ein Schlag. Die Zeit hängt nur von der Höhe ab.' : 'Zwei Schläge, denn das Gerät war nicht waagerecht. Welche Kugel kam zuerst an und warum?';
  }
  blick() { const h = this.hoehe / 100, x = flug(KW.v[this.stufe_], 0, h).x; return this.nah ? { mitte: this.welt(GX + .055, h + .01, GZ), w: this.t.ort.g, a: .3, b: .16, breite: .36, hoch: .3, von: .3, bis: 1.6 } : { mitte: this.welt(GX - .15 + x / 2, h * .55, GZ), w: this.t.ort.g, a: .05, b: .13, breite: x + .55, hoch: h + .2, von: .6, bis: 3.4 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; W.gruppe(s => { // Stativstange in einer Tischklemme an der Vorderkante
      s.zyl('chrom', .0065, 1.18, GX, 1.27, SZ, { n: 26 }).kasten('hammer', .04, .035, .06, GX, .79, SZ - .005).kasten('hammer', .04, .12, .016, GX, .735, SZ + .017).kasten('hammer', .04, .018, .07, GX, .682, SZ - .015).zyl('metall', .005, .06, GX, .705, SZ - .03, { n: 14 }).zyl('metall', .013, .004, GX, .736, SZ - .03, { n: 20 }).kasten('messing', .034, .012, .004, GX, .672, SZ - .03);
    });
    T.g = W.gruppe(s => { doppelmuffe(s, 0, 0, SZ - GZ); geraetKW(s); }, GX, 1.2, GZ); T.stab = W.gruppe(stabKW, 0, 0, 0, T.g);
    T.k = [0, 1].map(i => W.gruppe(kugelKW)); T.bilder = reihe(36).map(i => { const n = W.gruppe(s => kugel(s, i % 2 ? 'blau' : 'orange', KW.r * .8, 0, 0, 0, 14)); n.visible = false; return n; });
    this.griff(T.g, [.26, .09, .09], [.055, 0, 0], () => this.lage === 'bereit' ? 'Auslösen' : 'Kugeln aufstecken und spannen', () => { if (this.lage !== 'flug') this.weiter(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const w = this.w; T.g.position.y = this.y; T.g.rotation.z = w; T.stab.position.x = -.022 * this.zug;
    T.k.forEach((n, i) => { const a = i ? KW.hinten : KW.vorn, q = this.k?.[i]; n.visible = this.lage !== 'leer'; if (q) n.position.set(GX + q.x, q.y, GZ); else n.position.set(GX + a * cos(w), this.y + a * sin(w), GZ); n.rotation.z = q ? -(q.x - a) / KW.r * (q.stoesse ? 1 : .12) : w; }); T.bilder.forEach((n, i) => { const p = this.bilder[i]; n.visible = !!p; if (p) n.position.set(GX + p[0], p[1], GZ); });
  }
  aktualisiere(dt) {
    const dw = this.neig * grad - this.w, dy = this.hoehe / 100 - this.y, ds = (this.lage === 'bereit' ? 1 : 0) - this.zug; if (this.lage !== 'flug') { this.w += klemm(dw, -.8 * dt, .8 * dt); this.y += klemm(dy, -.9 * dt, .9 * dt); this.zug += klemm(ds, -20 * dt, 2.4 * dt); } let bewegt = this.lage === 'flug' || abs(dw) + abs(dy) + abs(ds) > 1e-4;
    if (this.k && this.k.some(q => !q.ruht)) {
      bewegt = true; let rest = dt / (this.lupe ? 10 : 1); while (rest > 0) {
        const h = min(rest, .001); rest -= h; this.t_ += h; const schlag = []; // je Aufprall: Lautstärke und Tonhöhe
        this.k.forEach((q, i) => { if (q.ruht) return; const vor = q.stoesse; q.x += q.vx * h; if (q.rollt) { q.vx *= 1 - 1.1 * h; if (this.t_ > 2.4) q.ruht = true; return; } q.y += q.vy * h - g0 / 2 * h * h; q.vy -= g0 * h; if (q.y < KW.r && q.vy < 0) { const t = this.t_ - (KW.r - q.y) / -q.vy; q.y = KW.r; q.vy *= -.45; q.vx *= .8; if (q.vy < .22) { q.vy = 0; q.rollt = true; } if (!q.stoesse++) this.ton.push({ t, a: .9, schlag: true, text: 'Schlag' }); else this.ton.push({ t, a: .9 * .4 ** (q.stoesse - 1) }); } if (q.stoesse > vor) schlag.push([.42 ** vor, i ? 760 : 980]); });
        for (const [laut, f] of schlag) Ton.aufprall(laut, f); // jede Kugel hat ihren eigenen Klang, gleichzeitig hört man einen Schlag
        if (this.serie && this.t_ >= this.bilder.length / 2 * .05 && this.bilder.length < 36 && !this.k[0].stoesse) this.k.forEach(q => this.bilder.push([q.x, q.y]));
      } const A = this.ton.filter(e => e.schlag); if (A.length === 2 && abs(A[0].t - A[1].t) < .004) { A[0].text = 'ein Schlag'; A[1].text = ''; }
      if (this.t_ > 1.3 && this.lage === 'flug') this.lage = 'liegt';
    } this.zeige(); return bewegt;
  }
}
