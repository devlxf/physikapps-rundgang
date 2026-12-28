// Satz von vier Pendeln (LEYBOLD 342 31, Schrank A316-2) nach der Gerätekarte: An einer 1 m langen Holzleiste hängen vier Kugeln von
// 30 mm Durchmesser an je zwei Fäden, dadurch schwingen sie nur quer zur Leiste. Längen: Holz 90 cm, Stahl 90 cm, Holz 22,5 cm und
// Holz 10 cm. Die Leiste sitzt mit einer Muffe an einer Stange von 1 m in einer Tischklemme. Lage der Ösen aus der Zeichnung abgelesen.
// Gerechnet wird jedes Pendel für sich, auch bei großen Winkeln, mit dem Luftwiderstand von Kugel und Fäden. Dichte des Holzes,
// Fadendicke und Widerstandsbeiwerte sind angenommen.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, reihe, seiten, ring, quer, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { doppelmuffe, lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, ceil, atan2 } = Math, GRAD = PI / 180;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_resonanz.mjs benutzt)
export const PS4 = { g: 9.81, r: .015, luft: 1.2, eta: 1.8e-5, faden: .0003, ck: .45, cf: 3, dichte: { Holz: 700, Stahl: 7850 }, pendel: [{ stoff: 'Holz', l: .9, x: -.283, a: -.45, b: -.13 }, { stoff: 'Stahl', l: .9, x: .052, a: -.07, b: .162 }, { stoff: 'Holz', l: .225, x: .286, a: .214, b: .348 }, { stoff: 'Holz', l: .1, x: .428, a: .4, b: .448 }] }; // x: Kugel, a und b: Ösen, von der Mitte der Leiste aus in m
export const masse = P => PS4.dichte[P.stoff] * 4 / 3 * PI * PS4.r ** 3;
export const wirksam = P => P.l + .4 * PS4.r ** 2 / P.l;             // Kugel statt Massenpunkt
export const schwingdauer = P => 2 * PI * sqrt(wirksam(P) / PS4.g);  // für kleine Winkel
export const bremse = P => { const A = PI * PS4.r ** 2, m = masse(P); return [6 * PI * PS4.eta * PS4.r / m, .5 * PS4.luft * (PS4.ck * A + 2 * PS4.cf * PS4.faden * P.l / 4) / m]; }; // Anteile mit v und v²; der Faden wirkt oben mit kleinem Hebel
export function schwinge(q, dt, P) { // q: { w, o, n, m }: Winkel, Winkelgeschwindigkeit, Nulldurchgänge nach vorn, letzter Umkehrpunkt
  const n = ceil(dt / .002), h = dt / n, L = wirksam(P), [b1, b2] = bremse(P); let um = false; for (let i = 0; i < n; i++) { const v = q.o * P.l, w = q.w, o = q.o; q.o += (-PS4.g / L * sin(q.w) - b1 * q.o - b2 * abs(v) * q.o) * h; q.w += q.o * h; if (w < 0 && q.w >= 0) q.n++; if (o > 0 && q.o <= 0) { q.m = q.w; um = true; } } return um;
}

// ---------------------------------------------------------------- Teile
const RX = -.097, RZ = .27, OBEN = 1.0, LZ = RZ - .034;                // Stange in der Tischklemme am vorderen Rand, Höhe der Leistenunterkante, Tiefe der Leiste
neueMaterialien({
  psleiste: { map: () => leinwand(1024, 64, (g, b, h) => { g.fillStyle = '#cfa468'; g.fillRect(0, 0, b, h); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 3 ? '#b4854a' : '#e0bd86'; g.globalAlpha = .22; g.lineWidth = .6 + (i * 7 % 5) * .4; const y = (i * 37) % h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(b * .3, y + (i % 5) * 2 - 4, b * .7, y - (i % 4) * 2 + 3, b, y + (i % 3) * 2 - 2); g.stroke(); } g.globalAlpha = 1; }), roughness: .55 },
  psholz: { color: '#d8b072', roughness: .5 }, psstahl: { color: '#7d8287', roughness: .25, metalness: .75 }, psfaden: { color: '#e6ebe8', roughness: .35, transparent: true, opacity: .75 },
  pszettel: { map: () => leinwand(512, 128, (g, b, h) => { g.fillStyle = '#f5f4ee'; g.fillRect(0, 0, b, h); schrift(g, '342 31', b / 2, h / 2, 62, '#24282b', 700); }), roughness: .7 },
});
const leisteP = s => { s.kasten('psleiste', 1, .012, .03, 0, .006, 0); for (const P of PS4.pendel) for (const x of [P.a, P.b]) { ring(s, 'messing', .003, .0006, x, -.0035, 0); s.zyl('messing', .0008, .004, x, .001, 0, { n: 8 }); } s.dazu('pszettel', new THREE.PlaneGeometry(.05, .009), -.3, .006, .0151); };
const pendel = (s, P) => { // hängt bei 0 an der Drehachse, Kugelmitte bei -l; x von der Mitte der Leiste
  const oben = -.006, unten = -P.l + PS4.r * .96; for (const e of [P.a, P.b]) { const d = P.x - e, h = oben - unten; s.dazu('psfaden', new THREE.CylinderGeometry(.0005, .0005, Math.hypot(d, h), 5), e + d / 2, (oben + unten) / 2, 0, 0, 0, atan2(d, h)); } s.dazu(P.stoff === 'Stahl' ? 'psstahl' : 'psholz', new THREE.SphereGeometry(PS4.r, 36, 24), P.x, -P.l, 0); ring(s, 'messing', .0028, .0006, P.x, unten + .001, 0); s.zyl('metall', .003, .0012, P.x, unten - .0005, 0, { n: 12 });
};
export function pendelstange(s) { // liegt im Fach: Leiste längs, Kugeln davor, Fäden locker
  leisteP(s); const ort = [[-.34, .06], [-.02, .05], [.2, .062], [.4, .05]]; PS4.pendel.forEach((P, i) => { const [x, z] = ort[i]; s.dazu(P.stoff === 'Stahl' ? 'psstahl' : 'psholz', new THREE.SphereGeometry(PS4.r, 30, 20), x, PS4.r, z); for (const [e, v] of [[P.a, -1], [P.b, 1]]) s.rohr('psfaden', [[e, .001, 0], [e, .0015, .018], [(e + x) / 2 + v * .04, .001, z * .6 + .02], [x + v * .03, .001, z + .03], [x, .001 + PS4.r, z + PS4.r]], .0006, 5, 24); });
}
MODELLE.pendelstange = { baue: pendelstange, laengs: true, schatten: [.4], blick: .8 };
MODELLE.pendelstangenplatz = { baue: s => {
  s.kasten('muffengrau', .05, .02, .075, RX, .01, RZ + .02).kasten('muffengrau', .05, .085, .02, RX, -.028, .342).kasten('muffengrau', .05, .016, .07, RX, -.064, .312).zyl('chrom', .005, .05, RX, -.052, .295, { n: 16 }).zyl('schwarz', .014, .01, RX, -.03, .295, { n: 20 }).zyl('chrom', .004, .06, RX, -.09, .295, { n: 14 }).zyl('chrom', .003, .06, RX, -.115, .295, { ...quer, n: 12 }).zyl('muffengrau', .016, .05, RX, .035, RZ, { n: 26 }).zyl('schwarz', .008, .014, RX + .024, .036, RZ, { ...quer, n: 18 });
  s.zyl('edelstahl', .006, 1.05, RX, .54, RZ, { n: 26 }); doppelmuffe(s, RX, OBEN + .006, RZ); s.kasten('muffengrau', .036, .036, .012, RX, OBEN + .006, LZ + .021).kasten('muffengrau', .036, .006, .036, RX, OBEN + .016, LZ); lage(s, [0, OBEN, LZ], [0, 0, 0], leisteP);
}, schatten: [.45, .4], blick: .5 };

// ---------------------------------------------------------------- Versuch
const NAMEN = PS4.pendel.map(P => `${P.stoff} ${zahl(P.l * 100, P.l === .225 ? 1 : 0)} cm`), ARTEN = ['Länge und Schwingungsdauer', 'Holz und Stahl'];
export class Pendelstange extends Messplatz {
  verbinde() {} zieheKabel() { return false; }
  titel = 'Satz von vier Pendeln';
  get wissen() { return this.art ? '<li><b>Gleiche Länge, gleiche Dauer</b> · Die Stahlkugel wiegt gut elfmal so viel wie die Holzkugel. Sie wird auch elfmal so stark angezogen, ist aber elfmal so träge. Beides hebt sich auf.</li><li><b>Warum wird Holz schneller müde?</b> · Die Luft bremst beide Kugeln bei gleichem Tempo gleich stark. Der leichten Holzkugel fehlt dadurch ein größerer Teil ihrer Energie.</li><li><b>Zwei Fäden</b> · Jede Kugel hängt an zwei Ösen. So schwingt sie nur quer zur Leiste und stößt nicht an die Nachbarn.</li>' : '<li><b>Fadenpendel</b> · <i>T</i> = 2 · π · √(<i>l</i> / <i>g</i>). Die Länge <i>l</i> reicht von der Leiste bis zur Mitte der Kugel.</li><li><b>Kluge Längen</b> · 90 cm, 22,5 cm und 10 cm verhalten sich wie 9 : 2,25 : 1. Die Wurzeln daraus sind 3 : 1,5 : 1.</li><li><b>Genau messen</b> · Miss 10 oder 20 Schwingungen und teile. Beginne beim Durchgang durch die Mitte mit null zu zählen.</li><li><b>Große Winkel</b> · Bei 25° dauert eine Schwingung gut ein Prozent länger als bei kleinen Winkeln.</li>'; }
  constructor(app) {
    super(); const mein = t => t.modell === 'pendelstange'; this.richteEin(app, { name: 'Vier Pendel an einer Holzleiste', kurz: 'Pendelstange', modell: 'pendelstangenplatz', mass: [1.04, 1.1, .62], stamm: ['A316', 6.56, 20.15], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['pendellaenge']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true);
    this.felder = [this.wahl('Versuch', 'art', ARTEN, i => { this.waehle(i); P(); }), this.regler('Auslenkung', 'grad', 3, 25, 1, '°'), tasten(knopf(() => this.art ? 'Beide zugleich loslassen' : 'Alle zugleich loslassen', () => this.los(), true), knopf('Anhalten', () => { this.halte(); Ton.riegel(); }, false, () => this.ruht)),
      this.wahl('Dieses Pendel messen', 'nr', NAMEN), tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke(), true), knopf('Nur dieses loslassen', () => this.los(this.nr))), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] }, this.regler('Gezählte Schwingungen', 'n', 1, 30, 1, ''),
      this.wahl('Blick', 'nah', ['schräg von vorn', 'von der Seite', 'von vorn'], i => { this.nah = i; P(); }), tasten(knopf('Messung eintragen', () => { this.liste.push({ i: this.nr, n: this.n, t: Math.round(this.uhr.t * 100) / 100 }); if (this.liste.length > 10) this.liste.shift(); Ton.riegel(); }, false, () => this.uhr.an || this.uhr.t < .3), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerte', b: 340, h: 236, zeichne: (g, b, h) => tabelle(g, b, h, [['Pendel', 62], ['Anzahl', 150], ['t / s', 218], ['T / s', 290]], this.liste.map(q => [NAMEN[q.i], zahl(q.n), zahl(q.t, 2), zahl(q.t / q.n, 2)])), wenn: () => this.liste.length > 0 },
      { ...this.wahl('Diagramm', 'quadrat', ['T über l', 'T² über l']), wenn: () => !this.art && this.liste.length > 1 }, { art: 'bild', name: 'Auswertung', b: 340, h: 200, zeichne: (g, b, h) => { const Q = this.quadrat, w = q => (q.t / q.n) ** (Q ? 2 : 1), hoch = max(Q ? 4 : 2.2, ...this.liste.map(w)) * 1.02; diagramm(g, b, h, { x: [0, 100, 'l in cm'], y: [0, hoch, Q ? 'T² in s²' : 'T in s'], rand: [40, 14, 14, 28] }, [{ farbe: '#ffd05a', punkte: this.liste.map(q => [PS4.pendel[q.i].l * 100, w(q)]) }]); }, wenn: () => !this.art && this.liste.length > 1 },
      { art: 'bild', name: 'Auswertung des Videos: Umkehrpunkte (gelb: Holz, blau: Stahl)', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, max(60, this.zeit), 'Zeit in s'], y: [0, max(5, ...this.spur.flat().map(p => p[1])) * 1.15, 'Ausschlag in cm'], rand: [40, 14, 14, 28] }, this.spur.map((p, i) => ({ farbe: ['#ffd05a', '#7fc4ff'][i], punkte: p, r: 2.4 }))), wenn: () => this.art === 1 }];
  }
  beginne() { Object.assign(this, { art: 0, grad: 10, nr: 0, n: 10, nah: 0, quadrat: 0, liste: [], uhr: new Handuhr(), Q: PS4.pendel.map(() => ({ w: 0, o: 0, n: 0, m: 0 })), hand: -1, zeit: 0, spur: [[], []] }); this.zeige(); }
  waehle(i) { this.art = i; this.halte(); this.liste = []; this.nr = 0; if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  get ruht() { return this.Q.every(q => !q.w && !q.o); }
  halte() { this.Q.forEach(q => Object.assign(q, { w: 0, o: 0, n: 0, m: 0 })); this.zeit = 0; this.spur = [[], []]; this.zeige(); }
  los(i = -1) { if (i < 0) this.halte(); this.Q.forEach((q, k) => { if (i < 0 ? !this.art || k < 2 : k === i) Object.assign(q, { w: this.grad * GRAD, o: 0, n: 0, m: 0 }); }); if (this.art) { this.zeit = 0; this.spur = [0, 1].map(k => this.Q[k].w ? [[0, PS4.pendel[k].l * sin(this.Q[k].w) * 100]] : []); } Ton.riegel(); this.app.unruhe(2000); this.zeige(); }
  leer(an) { if (an) this.uhr.druecke(); }
  tipp() {
    if (this.hand >= 0) return 'Loslassen!'; if (this.ruht) return this.art ? 'Lass beide langen Pendel zugleich los und beobachte sie eine Minute lang.' : 'Ziehe eine Kugel nach vorn und lass sie los. Oder lass alle vier zugleich los.'; if (this.art) return this.zeit < 20 ? 'Kommen beide Kugeln gleichzeitig am Umkehrpunkt an?' : 'Welche Kugel schwingt noch weiter aus? Was hat sich dagegen kaum verändert?'; return this.uhr.an ? 'Zähle die Schwingungen: einmal hin und zurück ist eine.' : this.uhr.t ? 'Stelle die Anzahl ein und trage die Messung ein.' : 'Starte die Uhr mit der Leertaste, wenn die Kugel durch die Mitte geht.';
  }
  blick() { const w = this.t.ort.g, s = (x, y, z, a, b, breite, hoch) => ({ mitte: this.welt(x, y, z), w, a, b, breite, hoch, von: .4, bis: 3 }); return this.nah === 1 ? s(.05, .53, LZ, 1.02, .06, .9, 1.12) : this.nah === 2 ? s(0, .53, LZ, .02, .03, 1.12, 1.12) : s(0, .53, LZ, .72, .12, 1.12, 1.12); }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.P = PS4.pendel.map((P, i) => { const n = W.gruppe(s => pendel(s, P), 0, OBEN, LZ); this.ziehgriff(n, [.075, .075, .075], [P.x, -P.l, 0], () => `Kugel aus ${P.stoff} ziehen und loslassen`, { entlang: [0, 0, 1], beginn: () => { this.hand = i; Object.assign(this.Q[i], { o: 0, n: 0 }); this.nr = i; return P.l * sin(this.Q[i].w); }, zieh: (weg, a) => { this.Q[i].w = Math.asin(klemm((a + weg) / P.l, -.5, .5)); this.zeige(); }, lass: () => { this.hand = -1; this.Q[i].o = 0; Ton.riegel(); } }, () => { this.hand = -1; }); return n; }); this.zeige();
  }
  zeige() { const T = this.T; if (!T?.P) return; T.P.forEach((n, i) => { n.rotation.x = -this.Q[i].w; }); }
  aktualisiere(dt) {
    const e = min(dt, .08); this.uhr.schritt(e); let lebt = this.uhr.an || this.hand >= 0; this.zeit += this.ruht ? 0 : e; this.Q.forEach((q, i) => { if (i === this.hand || !q.w && !q.o) return; const P = PS4.pendel[i], um = schwinge(q, e, P); if (um && this.art && i < 2 && this.zeit < 300) this.spur[i].push([this.zeit, P.l * sin(q.m) * 100]); if (um && q.m < .002) q.w = q.o = 0; lebt = true; }); if (lebt) this.zeige(); return lebt;
  }
}
