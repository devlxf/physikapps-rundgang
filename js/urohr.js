// Schwingende Flüssigkeitssäule im U-Rohr (Schrank A314-7), gebaut nach dem Foto aus dem Unterricht. Mit dem Gummiball
// drückt man die Säule auf einer Seite nach unten. Rücktreibend ist das Gewicht des Höhenunterschieds, träge ist die ganze
// Säule: T = 2π·√(l/2g). Die Reibung an der Rohrwand dämpft und zieht etwas Flüssigkeit mit, T wird dadurch rund 4 % länger.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';
import { UR, kreuzfuss, uplatte, ballpumpe, becher } from './schranksieben.js';

const { PI, sin, cos, abs, max, min, ceil, sqrt } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_urohr.mjs benutzt)
export const FL = [{ n: 'Wasser', nu: 1e-6 }, { n: 'Spiritus', nu: 1.5e-6 }, { n: 'Glycerin mit Wasser', nu: 1.2e-5 }], G0 = 9.81; // Zähigkeit durch Dichte in m²/s; die Dichte selbst kürzt sich heraus
export const saeule = (h, bogen) => 2 * h + bogen;                 // h: Stand auf der Skala in m
export function kennwerte(l, nu, r) { // Schwingung einer Flüssigkeit im Rohr mit dünner Reibungsschicht an der Wand
  const w0 = sqrt(2 * G0 / l), m = 1 + 2 / r * sqrt(nu / (2 * w0)), c = 2 / r * sqrt(w0 * nu / 2), w = w0 / sqrt(m), d = c / (2 * m); return { w0, w, d, T0: 2 * PI / w0, T: 2 * PI / sqrt(max(1e-6, w * w - d * d)) };
}
export function schwinge(z, dt, k) { const n = ceil(dt / .002), h = dt / n; for (let i = 0; i < n; i++) { z.v += (-k.w * k.w * z.x - 2 * k.d * z.v) * h; z.x += z.v * h; } return z; }

// ---------------------------------------------------------------- Teile
const BX = -.03, NX = -(UR.x + .05), NY = UR.oben + .17; // Ball auf dem linken Stutzen
neueMaterialien({ urblau: { color: '#2d6fd0', roughness: .08, transparent: true, opacity: .72, depthWrite: false }, urhell: { color: '#cfdde6', roughness: .06, transparent: true, opacity: .5, depthWrite: false }, urgold: { color: '#d8b56a', roughness: .08, transparent: true, opacity: .6, depthWrite: false }, urrand: { color: '#173f86', roughness: .2, transparent: true, opacity: .8, depthWrite: false } });
MODELLE.urohrplatz = { baue: s => { kreuzfuss(s); uplatte(s); stelle(s, .25, .0, 0, s => { becher(s, .042, .11); s.zyl('urblau', .0395, .05, 0, .028, 0, { n: 36 }); }); stelle(s, -.25, 0, 0, s => becher(s, .042, .11)); }, schatten: [.45, .45] };

export class URohr extends Messplatz {
  titel = 'Schwingung im U-Rohr';
  wissen = '<li><b>Einfüllen</b> · Beide Schenkel stehen gleich hoch. Lies den Stand an der Zentimeterskala ab.</li><li><b>Länge der Säule</b> · Zwei Schenkel und der Bogen gehören dazu. Der Bogen unterhalb der Skala ist 7 cm lang, also <i>l</i> = 2 · <i>h</i> + 7 cm.</li><li><b>Messen</b> · Drücke den Ball, lass los und stoppe die Zeit für mehrere volle Schwingungen. Starte die Uhr am besten an einem Umkehrpunkt.</li><li><b>Warum schwingt es?</b> · Steht eine Seite um <i>x</i> zu hoch, steht die andere um <i>x</i> zu tief. Das Gewicht dieser Säule von 2<i>x</i> Länge treibt zurück. Bewegt werden muss aber die ganze Säule.</li><li><b>Vergleich</b> · Spiritus ist leichter als Wasser. Ändert sich die Schwingungsdauer? Beim zähen Glycerin siehst du eine starke Dämpfung.</li><li>Die Reibung an der Glaswand macht die Schwingung in echt etwa 4 % langsamer als die einfache Formel. Das ist hier mitgerechnet.</li>';
  constructor(app) {
    super(); const mein = t => ['urohrplatte', 'ballpumpe', 'urohrkarton'].includes(t.modell); this.richteEin(app, { name: 'U-Rohr mit schwingender Flüssigkeit', kurz: 'U-Rohr-Versuch', modell: 'urohrplatz', mass: [.6, .62, .32], stamm: ['A314', 6.56, 3.15], teile: mein, einzeln: t => ['urohrplatte', 'ballpumpe', 'kreuzfuss'].includes(t.modell), leiste: [0, 0, 0] }); this.t.u = ['urohr']; this.beginne();
    this.felder = [
      this.wahl('Flüssigkeit', 'fl', FL.map(q => q.n), i => { this.fl = i; this.ruhe(); this.faerbe(); }), this.regler('Einfüllen bis', 'h', 5, 22, .5, 'cm', 1, v => { this.h = v; this.A = min(this.A, v - .5); this.ruhe(); }), this.regler('Auslenkung mit dem Ball', 'A', 1, 6, .5, 'cm', 1, v => { this.A = min(v, this.h - .5); if (this.lage === 'gedrueckt') this.z.x = this.A / 100; }),
      tasten(knopf(() => this.lage === 'gedrueckt' ? 'Loslassen' : 'Mit dem Gummiball drücken', () => this.starte(), true), knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] },
      this.wahl('Zeit', 'lupe', ['normal', '5-mal langsamer']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'auf die Skala'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      this.regler('Gezählte Schwingungen', 'N', 1, 10, 1, ''), tasten(knopf('Messung eintragen', () => { const T = this.uhr.t / this.N; this.liste.push({ fl: this.fl, h: this.h, N: this.N, t: this.uhr.t, T }); if (this.liste.length > 10) this.liste.shift(); Ton.riegel(); }, false, () => this.uhr.an || this.uhr.t < .3), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 238, zeichne: (g, b, h) => tabelle(g, b, h, [['h / cm', 40], ['Anzahl', 104], ['t / s', 166], ['T / s', 226], ['Füllung', 294]], this.liste.map(q => [zahl(q.h, 1), zahl(q.N), zahl(q.t, 2), zahl(q.T, 3), ['Wasser', 'Spiritus', 'Glycerin'][q.fl]])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'T² über der Länge der Säule', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 60, 'Länge l in cm'], y: [0, 1.4, 'T² in s²'], rand: [42, 14, 14, 30] }, ['#7fc4ff', '#ffd05a', '#ff8f6b'].map((farbe, i) => ({ farbe, punkte: this.liste.filter(q => q.fl === i).map(q => [2 * q.h + 7, q.T * q.T]) }))), wenn: () => this.liste.length > 2 },
      { art: 'bild', name: 'Stand der rechten Seite über der Zeit', b: 340, h: 150, zeichne: (g, b, h) => { const e = max(8, this.t_), a = e - 8; diagramm(g, b, h, { x: [a, e, 'Zeit in s'], y: [-7, 7, 'x in cm'], rand: [36, 12, 12, 28] }, [{ farbe: '#6fd39a', punkte: this.spur.filter(q => q[0] >= a) }]); }, wenn: () => this.spur.length > 5 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { fl: 0, h: 15.5, A: 4, N: 5, lupe: 0, nah: 0, uhr: new Handuhr(), liste: [], spur: [], t_: 0, ball: 0 }); this.ruhe(); }
  ruhe() { this.lage = 'ruht'; this.z = { x: 0, v: 0 }; this.spur = []; this.t_ = 0; this.k = kennwerte(saeule(this.h / 100, UR.bogen), FL[this.fl].nu, UR.r); }
  leer(an) { if (an) this.starte(); }
  starte() { if (this.lage === 'gedrueckt') { this.lage = 'schwingt'; this.z.v = 0; this.t_ = 0; this.spur = []; Ton.zischt(.25, .1); } else { this.lage = 'gedrueckt'; Ton.plopp(.15); } }
  tipp() { return this.lage === 'gedrueckt' ? this.ball < .98 ? 'Der Ball drückt die Säule links nach unten.' : 'Lass los und zähle die Schwingungen auf der rechten Seite.' : this.lage === 'schwingt' ? abs(this.z.x) + abs(this.z.v) / this.k.w < .003 ? 'Die Säule steht fast wieder still. Trage ein oder drücke noch einmal.' : this.uhr.an ? 'Nach der gewählten Zahl voller Schwingungen stoppen.' : 'Starte die Stoppuhr an einem Umkehrpunkt.' : this.liste.length > 2 ? 'Liegen die Punkte auf einer Geraden? Was sagt dir ihre Steigung?' : this.liste.length ? 'Ändere die Füllhöhe oder die Flüssigkeit und miss noch einmal.' : 'Lies die Füllhöhe ab und drücke dann den Gummiball.'; }
  blick() { return this.nah ? { mitte: this.welt(0, UR.null0 + this.h / 100, 0), w: this.t.ort.g, a: 0, b: .02, breite: .2, hoch: .2, von: .2, bis: 1.4 } : { mitte: this.welt(0, .3, 0), w: this.t.ort.g, a: .12, b: .14, breite: .56, hoch: .66, von: .4, bis: 1.8 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, r = UR.r + .0008; T.fuell = ['urblau', 'urhell', 'urgold'].map(m => { const G = new THREE.Group(); g.add(G); return { G, s: seiten.map(v => W.gruppe(s => s.zyl(m, r, 1, 0, .5, 0, { n: 24 }), v * UR.x, UR.mitte, UR.z, G)), b: W.gruppe(s => s.dazu(m, new THREE.TorusGeometry(UR.x, r, 14, 28, PI).rotateZ(PI)), 0, UR.mitte, UR.z, G) }; });
    T.rand = seiten.map(v => W.gruppe(s => s.zyl('urrand', r, .0012, 0, 0, 0, { n: 24 }), v * UR.x, 0, UR.z)); T.ball = W.gruppe(s => ballpumpe(s)); this.faerbe();
    this.ziehgriff(g, [.14, .5, .06], [0, .32, .02], () => this.lage === 'gedrueckt' ? 'Loslassen' : 'Rechte Säule hochziehen und loslassen · Klick: mit dem Gummiball drücken', { entlang: [0, 1, 0], beginn: () => { if (this.lage !== 'gedrueckt') { this.lage = 'gedrueckt'; this.z.v = 0; Ton.plopp(.15); return 0; } return this.A; }, zieh: (d, a) => { this.A = klemm(Math.round((a + d * 100) * 2) / 2, 1, min(6, this.h - .5)); }, lass: () => { if (this.lage === 'gedrueckt' && this.ball > .9) this.starte(); } }, () => this.starte()); this.zeige();
  }
  faerbe() { this.T?.fuell.forEach((q, i) => { q.G.visible = i === this.fl; }); }
  zeige() {
    const T = this.T; if (!T) return; const y = UR.null0 + this.h / 100; seiten.forEach((v, i) => { const o = y + v * this.z.x; for (const q of T.fuell) q.s[i].scale.y = max(.002, o - UR.mitte); T.rand[i].position.y = o; });
    const b = this.ball, e = b * b * (3 - 2 * b), druck = this.lage === 'gedrueckt' ? klemm(this.z.x / .06, 0, 1) : 0, a = .72; T.ball.position.set(-.1 + (NX - .036 * cos(a) + .1) * e, .004 + (NY + .036 * sin(a) - .03) * e + .06 * sin(PI * e), .13 + (UR.z - .13) * e); T.ball.rotation.set(0, .5 * (1 - e), -a * e); T.ball.scale.set(1, 1 - .45 * druck, 1);
  }
  aktualisiere(dt) {
    const d = dt / (this.lupe ? 5 : 1), soll = this.lage === 'gedrueckt' ? 1 : 0, vor = this.ball; this.ball = klemm(this.ball + klemm(soll - this.ball, -dt * 2.2, dt * 2.2), 0, 1); this.uhr.schritt(d);
    if (this.lage === 'gedrueckt') { if (this.ball > .98) this.z.x += (this.A / 100 - this.z.x) * min(1, dt * 5); } else if (this.lage === 'schwingt') { schwinge(this.z, d, this.k); this.t_ += d; if (this.t_ < 30) this.spur.push([this.t_, this.z.x * 100]); if (abs(this.z.x) + abs(this.z.v) / this.k.w < 1e-4) { this.lage = 'ruht'; this.z = { x: 0, v: 0 }; } }
    this.zeige(); return this.lage !== 'ruht' || this.uhr.an || vor !== this.ball;
  }
}
