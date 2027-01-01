// Auflösungsvermögen des Auges: Vorn in A316 hängt ein Blatt mit vier Strichfeldern. Wer durch den Mittelgang rückwärts geht, sieht ein
// Feld nach dem anderen grau werden, mit einer Lochblende vor dem Auge schon viel früher. Rechnungen: saalphysik.js
import * as THREE from 'three';
import { schrift, seiten, reihe, bild } from './nachbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, zahl, leuchten } from './versuchsaufbau.js';
import { MODELLE } from './modelle.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { RAEUME } from './plan.js';
import { OEFFNUNG, FELDER, unschaerfe, kontrast } from './saalphysik.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, exp, round, floor, hypot } = Math, WAND = .19, AUGE = 1.66, BLATT = { b: .13, h: .15, x: .32, y: 1.9 }, LANG = 8.5, MITTE = LANG / 2, NAEHE = .4, PX = 8, B = 1040, H = 1200, FELD = 50, LAGE = [[10, 14], [70, 14], [10, 82], [70, 82]]; // Lage der Felder in mm von links oben
neueMaterialien({
  ...Object.fromEntries(reihe(9).map(m => ['sehband' + m, { map: () => leinwand(100, 2000, (g, b, h) => { // gelesen mit Blick zur Tafel: Null vorn am Blatt, die Zahlen wachsen zum Betrachter hin
    g.fillStyle = '#f5dc58'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 200; i++) { const y = i * 10; g.fillStyle = '#17191b'; const l = i % 20 === 0 ? 30 : i % 10 ? i % 2 ? 9 : 15 : 22; g.fillRect(0, y - 1.5, l, 3); g.fillRect(b - l, y - 1.5, l, 3); }
    for (let d = 1; d < 10; d++) schrift(g, String(m * 100 + d * 10), b / 2, d * 200 + 1, 27, '#17191b', 700); g.fillStyle = '#c4312a'; g.fillRect(0, 0, b, 4); schrift(g, m + ' m', b / 2, 26, 30, '#c4312a', 800);
  }), roughness: .6 }])),
  sehmarke: { color: '#E94362', roughness: .7 }, sehblende: { color: '#15181c', roughness: .8 },
});
MODELLE.sehtestplatz = { baue: s => { for (const m of reihe(9)) bild(s, 'sehband' + m, .05, 1, -.3, .0016, WAND + m + .5 - MITTE, -PI / 2); }, schatten: [0] };

// Faltung mit dem Punktbild: Anteil einer Glockenkurve links von x
const glocke = x => { const t = 1 / (1 + .2316419 * abs(x)), q = .3989423 * exp(-x * x / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - q : q; };
// Blatt so, wie es aus der Entfernung L durch die Öffnung d erscheint
function sehbild(tex, L, [, d, hell]) {
  const g = tex.image.getContext('2d'), sig = max(.02, unschaerfe(L, d)), I = g.createImageData(B, H), D = I.data; for (let i = 0; i < D.length; i += 4) { D[i] = D[i + 1] = D[i + 2] = 255 * .94 * hell; D[i + 3] = 255; }
  FELDER.forEach(([, s], f) => {
    const [fx, fy] = LAGE[f], K = kontrast(s, L, d), mal = max(0, (K - .05) / .95) / max(K, 1e-9), rand = 3.2 * sig, x0 = max(0, floor((fx - rand) * PX)), x1 = min(B, floor((fx + FELD + rand) * PX)), y0 = max(0, floor((fy - rand) * PX)), y1 = min(H, floor((fy + FELD + rand) * PX)), zahlen = round(FELD / s), G = new Float32Array(x1 - x0);
    for (let i = x0; i < x1; i++) { const x = (i + .5) / PX - fx, kasten = glocke(x / sig) - glocke((x - FELD) / sig); let c = 0; const von = max(0, floor((x - rand) / s) - 1), bis = min(zahlen - 1, floor((x + rand) / s) + 1); for (let n = von; n <= bis; n++) c += glocke((x - (n + .25) * s) / sig) - glocke((x - (n + .75) * s) / sig); G[i - x0] = .5 * kasten + mal * (c - .5 * kasten); } // unter der Sehschwelle bleibt nur das mittlere Grau
    for (let j = y0; j < y1; j++) { const y = (j + .5) / PX - fy, v = (glocke(y / sig) - glocke((y - FELD) / sig)) * .96; for (let i = x0; i < x1; i++) { const o = (j * B + i) * 4, w = D[o] - 255 * .94 * hell * G[i - x0] * v; D[o] = D[o + 1] = D[o + 2] = w; } }
  });
  g.putImageData(I, 0, 0); FELDER.forEach(([n, s], f) => { const [x, y] = LAGE[f]; schrift(g, `Feld ${n}   ${zahl(s, 1)} mm`, (x + FELD / 2) * PX, (y - 5) * PX, 44, '#26323a', 700); }); schrift(g, 'Strichtafel · Abstand der Linienmitten', B / 2, H - 46, 36, '#53646d', 600); tex.needsUpdate = true;
}

export class Sehtest extends Bodenplatz {
  titel = 'Auflösungsvermögen des Auges';
  wissen = '<li><b>Sehwinkel</b> · Zwei Striche im Abstand s erscheinen aus der Entfernung L unter dem Winkel α ≈ s / L. Wird er zu klein, verschwimmen sie zu Grau.</li><li><b>Beugung</b> · An der runden Pupille wird Licht gebeugt. Jeder Punkt wird auf der Netzhaut zu einem Scheibchen. Zwei Punkte sind gerade noch getrennt, wenn α = 1,22 · λ / d ist.</li><li><b>Lochblende</b> · Eine kleinere Öffnung macht die Beugung stärker: halber Durchmesser, doppelter Winkel.</li><li><b>Das wirkliche Auge</b> · Mit freier Pupille spielen auch die Abstände der Sehzellen und die Fehler der Augenlinse mit. Deshalb ist der gemessene Winkel größer als der berechnete.</li><li><b>So wird gerechnet</b> · λ = 550 nm und 4 mm Pupille. Die Netzhaut ist mit einem zusätzlichen Winkel von 0,25 Tausendstel berücksichtigt, das ist angenommen.</li><li><b>Am Bildschirm</b> · „Sehbild“ zeigt das Blatt so unscharf, wie es auf der Netzhaut ankommt, nur vergrößert.</li>';
  ort = { raum: 'A316', x: 4.4 - .3, z: RAEUME.A316.z0 + MITTE + .44 /* Mitte des Maßbands */, g: 0, stellen: reihe(13).map(i => [4.28, RAEUME.A316.z0 + 1 + i * .58]), radius: .2, nachbarn: ['induktion316', 'digitalspektrum', 'luftkissentisch', 'wassereimer', 'winkelschleifer', 'schalllabor'], nur: 'Die Strichtafel hängt vorn in A316. Baue den Versuch dort auf.', voll: 'Im Mittelgang von A316 steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); this.richteEin(app, { name: 'Strichtafel vorn in A316', kurz: 'Sehtest', modell: 'sehtestplatz', mass: [.4, .05, LANG], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.u = ['strichtafel']; this.beginne();
    const geh = d => () => { this.L = klemm(round((this.L + d) * 20) / 20, NAEHE, LANG); this.app.unruhe(900); };
    this.felder = [
      { ...this.wahl('Blick', 'nah', ['aus dem Auge', 'Sehbild', 'Maßband'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }) },
      tasten(knopf('Schritt zurück', geh(.25), true, () => this.L >= LANG), knopf('Schritt vor', geh(-.25), false, () => this.L <= NAEHE)),
      this.regler('Abstand Auge bis Blatt', 'L', NAEHE, LANG, .05, 'm', 2), this.wahl('Vor dem Auge', 'auf', ['nur Pupille', 'Blende 1,0 mm', 'Blende 0,5 mm']),
      { art: 'bild', name: 'So kommt das Blatt auf der Netzhaut an', b: 300, h: 346, zeichne: (g, b, h) => { this.male(); g.imageSmoothingEnabled = true; g.drawImage(this.tex.image, 0, 0, b, h); } },
      this.wahl('Gerade grau geworden ist Feld', 'feld', FELDER.map(f => f[0])), tasten(knopf('Messwert eintragen', () => { const [, d] = OEFFNUNG[this.auf], [n, s] = FELDER[this.feld]; this.liste.push([zahl(d, 1), n, zahl(s, 1), zahl(this.L, 2)]); if (this.liste.length > 9) this.liste.shift(); Ton.tick(.7); }, true), knopf('Löschen', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerte', b: 340, h: 214, wenn: () => this.liste.length > 0, zeichne: (g, b, h) => tabelle(g, b, h, [['d in mm', 48], ['Feld', 128], ['s in mm', 208], ['L in m', 292]], this.liste) },
    ];
  }
  beginne() { Object.assign(this, { L: 1, auf: 0, feld: 0, nah: 0, liste: [], alt: '' }); }
  stelle(werte = {}) { this.beginne(); Object.assign(this, werte); this.app.geraeteplatz.passe(true); this.app.unruhe(900); }
  geheHin() { this.app.steuerung.setze(4.28, RAEUME.A316.z1 - 1.12, 0, 0); this.app.unruhe(1500); }
  male() { const k = `${this.L.toFixed(2)}|${this.auf}`; this.tex ||= leinwand(B, H, () => {}); if (k === this.alt) return false; this.alt = k; sehbild(this.tex, this.L, OEFFNUNG[this.auf]); return true; }
  tipp() { return this.liste.length > 2 ? 'Berechne zu jeder Zeile den Sehwinkel α = s / L. Hängt er vom Feld ab oder von der Öffnung?' : this.auf ? 'Mit der Lochblende beginnt das Grau viel näher am Blatt. Miss dasselbe Feld ohne Blende.' : this.L < 2 ? 'Geh langsam rückwärts. Welches Feld wird zuerst grau?' : 'Kommst du wieder näher, werden die Striche dann an derselben Stelle sichtbar?'; }
  blick() {
    const M = this.welt(BLATT.x, BLATT.y, WAND - MITTE); if (this.nah === 1) return { mitte: M, w: 0, a: 0, b: 0, breite: .15, hoch: .168, von: .1, bis: 1.2, nahgrenze: .03 };
    if (this.nah === 2) return { mitte: this.welt(-.3, .01, WAND + this.L - MITTE), w: 0, a: 0, b: .95, breite: .5, hoch: .36, von: .35, bis: 2 };
    return { mitte: M, auge: this.welt(0, AUGE, WAND + this.L - MITTE), w: 0, a: -Math.atan2(BLATT.x, this.L), b: -Math.atan2(BLATT.y - AUGE, hypot(this.L, BLATT.x)), breite: 2, von: .5, bis: 3, nahgrenze: .05 };
  }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; this.male(); const z = WAND - MITTE, m = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }); this.tex.anisotropy = 8; T.blatt = W.eben(new THREE.PlaneGeometry(BLATT.b, BLATT.h), m, BLATT.x, BLATT.y, z);
    W.gruppe(s => { s.kasten('weiss', BLATT.b + .004, BLATT.h + .004, .001, BLATT.x, BLATT.y, z - .0012); for (const [i, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]].entries()) s.zyl(['rot', 'blau', 'gelb', 'gruen'][i], .009, .007, BLATT.x + v[0] * (BLATT.b / 2 + .001), BLATT.y + v[1] * (BLATT.h / 2 + .001), z + .003, { rx: PI / 2, n: 26 }); });
    T.marke = W.gruppe(s => { s.kasten('sehmarke', .16, .0016, .006, -.3, .003, 0); s.kasten('sehmarke', .05, .0016, .05, -.19, .003, 0, 0, PI / 4); }); // zeigt auf dem Maßband, wo das Auge ist
    T.loch = W.eben(new THREE.RingGeometry(1, 30, 64), leuchten({ color: '#05070a', opacity: .985, depthTest: false }), 0, 0, 0); T.loch.renderOrder = 20; T.loch.visible = false; this.zeige();
  }
  zeige() { const T = this.T; if (!T) return; T.marke.position.z = WAND + this.L - MITTE; const an = this.auf > 0 && !this.nah && this.app.geraeteplatz.geraet === this; T.loch.visible = an; if (an) { T.loch.position.set(BLATT.x * .1, AUGE + (BLATT.y - AUGE) * .1, WAND + this.L * .9 - MITTE); const r = this.L * .1 * (this.auf === 1 ? .34 : .24); T.loch.scale.set(r, r, 1); } } // Blende dicht vor dem Auge: nur ein kleiner Kreis bleibt frei
  aktualisiere() { const neu = this.male(); this.zeige(); return neu; }
}
