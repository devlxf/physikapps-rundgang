// Kundtsches Rohr (Schrank A316-3) mit Tongenerator und Schallkopf aus A315, aufgebaut wie auf den eigenen Fotos: Vor der
// offenen Seite des Glasrohrs steht der Schallkopf, die andere verschließt der Abstimmschieber. Passt die Länge der
// Luftsäule zur Frequenz, entsteht eine kräftige stehende Welle. In den Bäuchen stellt sich das Korkmehl zu feinen
// Rippen auf, an den Knoten bleibt es liegen. Abstand zweier Knoten: eine halbe Wellenlänge.
import * as THREE from 'three';
import { neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { bild } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm, leitung, leiste, netzstecker } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, dauerton } from './ton.js';
import { KR, kundtrohr, schieber, korkflasche } from './schrankwellen.js';
import { TG, teile as skala, tongenerator, drehzeiger, kopfaufklotz, stativ, rohrklemme, zuleitung, ausA315, koepfe } from './tongeraete.js';

const { PI, sin, cos, abs, max, min, sqrt, floor, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const SCHALL = 343.4;                                       // m/s bei 20 °C
export const KU = { ende: KR.l / 2, korrektur: .6 * KR.innen, daempfung: .17 }; // offenes Ende bei x = +ende, Mündungskorrektur, Breite der Resonanz
export const saeule = (f, l) => { const k = 2 * PI * f / SCHALL; return KU.daempfung / sqrt(cos(k * (l + KU.korrektur)) ** 2 + KU.daempfung ** 2); }; // Stärke der stehenden Welle, 1 = volle Resonanz; l: vom Schieber bis zur Öffnung in m
export const schnelle = (f, abstand) => abs(sin(2 * PI * f / SCHALL * abstand)); // wie stark sich die Luft im Abstand vom Schieber bewegt
export const knoten = (f, l) => { const h = SCHALL / f / 2, n = []; for (let i = 0; i * h <= l; i++) n.push(i * h); return n; };

// ---------------------------------------------------------------- Teile
const RX = -.05, RY = .14, RZ = .16, GX = .3, GZ = -.19, SX = RX + KU.ende + .045, NX = -.38, NZ = -.24; // Rohrmitte, Generator, Schallkopf, Steckdosenleiste
neueMaterialien({ kumarke: { color: '#d8232f', roughness: .4 } });
const gestell = s => {
  stelle(s, GX, GZ, -.06, tongenerator); stelle(s, SX, RZ, PI, s => kopfaufklotz(s, RY)); leiste(s, NX, NZ, .26); leitung(s, 'schwarz', [[GX - .06, .05, GZ - .085], [GX - .07, .03, GZ - .1]], [[GX - .2, .003, GZ - .09], [NX + .22, .003, NZ - .02]], netzstecker(s, NX + .07, NZ));
  for (const x of [-.19, .14]) stelle(s, RX + x, RZ - .09, 0, s => { stativ(s, .27); lage(s, [0, RY + .0, 0], [0, 0, 0], s => doppelmuffe(s, 0, 0, 0)); }); lage(s, [RX, RY, RZ], [0, 0, 0], s => { for (const x of [-.19, .14]) lage(s, [x, 0, 0], [0, 0, 0], s => rohrklemme(s, KR.aussen)); kundtrohr(s); });
  bild(s, 'wlkundtskala', KR.l, .016, RX, RY - .034, RZ + .021, -.25); s.kasten('leiste', KR.l + .02, .02, .004, RX, RY - .035, RZ + .0185, -.25); for (const v of [-.27, .27]) s.kasten('leiste', .012, RY - .04, .008, RX + v, (RY - .04) / 2, RZ + .014).kasten('leiste', .03, .008, .05, RX + v, .004, RZ + .014);
  zuleitung(s, GX, GZ, [[GX + .2, .05, GZ + .14], [SX + .1, .012, RZ - .1], [SX + .075, .03, RZ + .01]], [[.008], [-.008]].map(([d], i) => [[SX + .036, RY - .012, RZ + d], [SX + .056, RY - .02, RZ + d * 1.5]])); stelle(s, -.5, .16, .3, s => korkflasche(s, .03)); stelle(s, -.3, .27, .03, s => MODELLE.fuellstreifen.baue(s));
};
MODELLE.kundtplatz = { baue: gestell, schatten: [.4, .45] };
const N = 900, Q = 5, BREIT = .62;                                 // Stützstellen längs, quer; halber Winkel des Streifens im Rohr
class Kork { // Streifen aus Korkmehl: rip = Höhe der Rippen je Stelle, 0 … 1
  constructor(m) {
    const g = this.geo = new THREE.BufferGeometry(), ix = []; this.rip = new Float32Array(N); this.wirr = Float32Array.from({ length: N }, () => .75 + .5 * Math.random()); this.p = new Float32Array(N * Q * 3); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < Q - 1; j++) { const a = i * Q + j, b = a + Q; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(ix); this.netz = new THREE.Mesh(g, m); this.netz.raycast = () => {}; this.netz.frustumCulled = false; this.netz.renderOrder = 1; this.baue();
  }
  x(i) { return -KU.ende + .004 + (KR.l - .012) * i / (N - 1); }
  baue() { // Rippen stehen alle 4,5 mm quer im Rohr
    for (let i = 0; i < N; i++) { const x = this.x(i), w = cos(2 * PI * x / .0045), zahn = max(0, w) ** 2, h = this.rip[i] * this.wirr[i - i % 6]; for (let j = 0; j < Q; j++) { const a = (j / (Q - 1) - .5) * 2 * BREIT * (1 + .12 * h * w), rand = 1 - (2 * j / (Q - 1) - 1) ** 2, d = .0009 * rand * (1 - .85 * h * (1 - zahn)) + .0075 * h * zahn * rand, R = KR.innen - .0003 - d, k = (i * Q + j) * 3; this.p[k] = x; this.p[k + 1] = -R * cos(a); this.p[k + 2] = R * sin(a); } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
  glatt() { this.rip.fill(0); this.baue(); }
  schritt(dt, f, l, staerke) { // schwache Schwingungen bewegen das Mehl nicht: Eine alte Figur bleibt dann stehen
    if (staerke < .32) return false; const xs = KU.ende - l; let neu = 0; for (let i = 0; i < N; i++) { const a = this.x(i) - xs, v = a > 0 ? staerke * schnelle(f, a) : 0, z = klemm((v - .3) / .6, 0, 1), d = (z - this.rip[i]) * min(1, dt * 1.6 * staerke); if (a > 0) { this.rip[i] += d; neu = max(neu, abs(d)); } } if (neu > 5e-4) this.baue(); return neu > 5e-4;
  }
}

export class Kundt extends Messplatz {
  titel = 'Kundtsches Rohr';
  wissen = '<li><b>Stehende Welle suchen</b> · Verschiebe den Abstimmschieber langsam, bis der Ton plötzlich lauter wird und das Korkmehl Rippen bildet. Dann passt die Länge der Luftsäule zur Frequenz.</li><li><b>Was zeigt das Mehl?</b> · In den Bäuchen schwingt die Luft hin und her und stellt das Mehl zu feinen Rippen auf. An den Knoten bewegt sie sich nicht, dort bleibt es liegen. Am Schieber ist immer ein Knoten.</li><li><b>Messen</b> · Von Knoten zu Knoten ist es eine halbe Wellenlänge. Miss über mehrere Bäuche hinweg, dann wird es genauer: λ = 2 · Strecke : Anzahl der Bäuche.</li><li><b>Schallgeschwindigkeit</b> · Die Frequenz liest du am Generator ab: Skalenwert mal Stufe. Dann ist <i>c</i> = <i>f</i> · <i>λ</i>.</li><li><b>Neue Figur</b> · Klopfe vorher an das Rohr, damit das Mehl wieder glatt liegt. Sonst siehst du noch Reste der alten Figur.</li><li>Erfunden hat das Verfahren August Kundt 1866. Er rieb damals einen Metallstab, um einen reinen Ton zu erhalten.</li>';
  constructor(app) {
    super(); const mein = t => ['kundt', 'kundtschieber', 'fuellstreifen', 'korkflasche'].includes(t.modell); this.richteEin(app, { name: 'Kundtsches Rohr mit Tongenerator', kurz: 'Kundtsche Rohr', modell: 'kundtplatz', mass: [1.24, .3, .58], stamm: ['A316', 6.56, 18.95], teile: mein, einzeln: t => mein(t) || ausA315(t) || koepfe(t), leiste: [NX - .125, .027, NZ, -1] }); this.t.u = ['kundt', 'tonfrequenz']; this.beginne();
    this.felder = [
      this.regler('Frequenz am Generator', 'f', 450, 2000, 5, 'Hz'), this.regler('Lautstärke', 'laut', 0, 10, 1, ''), tasten(this.schalter),
      this.regler('Abstimmschieber: Luftsäule', 'l', 25, 58, .1, 'cm', 1), tasten(knopf('An das Rohr klopfen', () => { this.kork?.glatt(); Ton.plopp(.3); })),
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Staubfigur', 'Generator'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      this.regler('Linke Marke', 'm1', 0, 62, .1, 'cm', 1, v => { this.m1 = min(v, this.m2 - .5); }), this.regler('Rechte Marke', 'm2', 0, 62, .1, 'cm', 1, v => { this.m2 = max(v, this.m1 + .5); }), this.regler('Bäuche dazwischen', 'n', 1, 8, 1, ''),
      tasten(knopf('Messung eintragen', () => { const s = this.m2 - this.m1; this.liste.push({ f: this.f, n: this.n, s, lam: 2 * s / this.n }); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 200, zeichne: (g, b, h) => tabelle(g, b, h, [['f / Hz', 44], ['Bäuche', 120], ['Strecke / cm', 200], ['λ / cm', 288]], this.liste.map(q => [zahl(q.f), zahl(q.n), zahl(q.s, 1), zahl(q.lam, 1)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Wellenlänge über 1/f', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 2.6, '1/f in ms'], y: [0, 100, 'λ in cm'], rand: [38, 14, 14, 30] }, [{ farbe: '#ffd05a', punkte: this.liste.map(q => [1000 / q.f, q.lam]) }]), wenn: () => this.liste.length > 1 },
    ];
  }
  beginne() { Object.assign(this, { f: 900, laut: 6, an: false, l: 45, nah: 0, m1: 17, m2: 36, n: 1, liste: [] }); this.kork?.glatt(); }
  leer(an) { if (an) this.an = !this.an; }
  still() { dauerton(0, 0, 'kundt'); }
  geschlossen() { super.geschlossen(); this.an = false; this.still(); }
  raeumeEin() { this.still(); super.raeumeEin(); }
  get wirkt() { return this.an && this.laut > 0 && this.strom; }
  get staerke() { return this.wirkt ? saeule(this.f, this.l / 100) * min(1.1, .3 + this.laut / 7.5) : 0; }
  tipp() { return !this.an ? 'Schalte den Tongenerator ein.' : !this.strom ? 'Am Deckenterminal fehlt noch der Strom.' : this.staerke < .4 ? 'Der Ton ist leise, das Mehl bleibt liegen. Verschiebe den Schieber oder ändere die Frequenz.' : this.staerke < .85 ? 'Gleich passt es: Verschiebe den Schieber noch ein wenig, bis der Ton am lautesten ist.' : this.liste.length > 2 ? 'Berechne f · λ für jede Zeile. Was fällt dir auf?' : 'Resonanz! Setze die Marken auf zwei Knoten und zähle die Bäuche dazwischen.'; }
  blick() { return this.nah === 1 ? { mitte: this.welt(RX, RY - .012, RZ), w: this.t.ort.g, a: 0, b: .3, breite: .64, hoch: .16, von: .3, bis: 1.4 } : this.nah === 2 ? { mitte: this.welt(GX, .12, GZ + .08), w: this.t.ort.g, a: .05, b: .3, breite: .3, hoch: .24, von: .3, bis: 1.4 } : { mitte: this.welt(0, .13, 0), w: this.t.ort.g, a: 0, b: .34, breite: 1.2, hoch: .42, von: .5, bis: 2 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.schieber = W.gruppe(s => schieber(s), 0, RY, RZ); W.gruppe(s => { stativ(s, .2, .005); doppelmuffe(s, 0, RY - .012, 0); }, RX - .43, 0, RZ - .012);
    const G = new THREE.Group(); G.position.set(GX, 0, GZ); G.rotation.y = -.06; g.add(G); T.zeiger = W.gruppe(drehzeiger, TG.dreh[0], TG.dreh[1], TG.t / 2 + .001, G); T.stufe = W.gruppe(s => s.kasten('rot', .003, .014, .001, 0, .009, 0), -.047, .054, TG.t / 2 + .0195, G); T.regler = W.gruppe(s => s.kasten('rot', .003, .014, .001, 0, .009, 0), .036, .054, TG.t / 2 + .0195, G);
    this.kork = new Kork(mat('wlkork~', raum)); this.kork.netz.name = 'wlkork'; this.kork.netz.position.set(RX, RY, RZ); g.add(this.kork.netz); k.userData.netze.push(this.kork.netz);
    T.marken = [0, 1].map(() => W.gruppe(s => { s.kasten('kumarke', .0012, .036, .0012, 0, 0, 0).kasten('kumarke', .009, .009, .003, 0, -.02, 0, 0, 0, PI / 4); }, 0, RY - .026, RZ + .0255)); this.griff(g, [TG.b, TG.h, TG.t], [GX, .12, GZ], () => this.an ? 'Tongenerator ausschalten' : 'Tongenerator einschalten', () => { this.an = !this.an; }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; T.schieber.position.x = RX + KU.ende - this.l / 100; const [v, i] = skala(this.f); T.zeiger.rotation.z = -TG.w(v); T.stufe.rotation.z = [.75, 0, -.75][i]; T.regler.rotation.z = 2.3 - this.laut * .46; T.marken.forEach((m, i) => { m.position.x = RX - KU.ende + [this.m1, this.m2][i] / 100; });
  }
  aktualisiere(dt) {
    const s = this.staerke, hier = this.app.geraeteplatz.geraet === this; dauerton(this.wirkt && this.app.steuerung.raum === this.raum ? (.012 + .075 * s) * (hier ? 1 : .4) : 0, this.f, 'kundt'); const neu = this.kork?.schritt(dt, this.f, this.l / 100, s); this.zeige(); return neu;
  }
}
