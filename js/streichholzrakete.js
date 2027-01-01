// Streichholzrakete: Handversuch im Mittelgang von A314. Ein Streichholzkopf steckt in einer Hülse aus Alufolie, eine Stecknadel hat den
// Abgaskanal frei gehalten, eine gebogene Büroklammer ist die Rampe. Eine Flamme unter der Hülse zündet den Kopf. Gemessen wird die
// Weite am Maßband, daraus folgen Startgeschwindigkeit, Impuls und größte Höhe. Rechnungen: saalphysik.js
import * as THREE from 'three';
import { schrift, seiten, reihe, bild, quer } from './nachbau.js';
import { neueMaterialien } from './material.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, zahl, leuchten } from './versuchsaufbau.js';
import { MODELLE } from './modelle.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { zelt } from './laborwagen.js';
import { flamme } from './fliehversuche.js';
import { buehne, F as BUNT } from './buehne.js';
import { HOLZ, masse, startgeschwindigkeit, raketenflug } from './saalphysik.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, sin, cos, atan2, random, round, floor, sqrt, log, exp } = Math, GRAD = PI / 180, flach = PI / 2;
const LANG = 6, MITTE = LANG / 2, X = 4.055, Z0 = 2, H0 = .035, RAUCH = 240, KARTEN = 5; // Nullpunkt des Maßbands unter der Spitze der Rampe
neueMaterialien({
  shHolz: { color: '#dcbc85', roughness: .8 }, shKopf: { color: '#9c2f24', roughness: .9 }, shFolie: { color: '#d4d8db', roughness: .28, metalness: .85 }, shVerkohlt: { color: '#3a322c', roughness: .95 }, shFliese: { color: '#e9e7e0', roughness: .35 }, shDraht: { color: '#b9c0c6', roughness: .25, metalness: .9 }, shNadelkopf: { color: '#e94362', roughness: .3 },
});
MODELLE.streichholzplatz = { baue: s => {
  for (const m of reihe(LANG)) bild(s, 'gangband' + m, .05, 1, -.2, .0016, m + .5 - MITTE, -PI / 2, 0, PI); for (const m of reihe(LANG + 1)) zelt(s, 'meterkarte' + m, -.36, m - MITTE);
  s.kasten('shFliese', .3, .009, .3, 0, .0045, -MITTE - .02); // feuerfeste Fliese, darauf Folie, Streichholzschachtel und Nadel
  s.kasten('blau', .037, .0135, .054, .1, .0158, -MITTE - .1, 0, .3).kasten('shHolz', .034, .0095, .008, .0915, .0158, -MITTE - .0725, 0, .3).kasten('shFolie', .05, .0006, .03, -.1, .0096, -MITTE - .11, 0, -.2).zyl('shDraht', .00035, .034, -.1, .0102, -MITTE - .06, { ...quer, n: 8 });
}, schatten: [0] };
// Rakete: Mitte der Hülse im Ursprung, Flugrichtung +z
const rakete = (s, l) => { const L = l / 100; s.kasten('shHolz', .0021, .0021, L, 0, 0, L / 2 - .004).kasten('shVerkohlt', .0022, .0022, .006, 0, 0, .0095); s.zyl('shFolie', .0021, .017, 0, 0, -.002, { rx: flach, n: 12 }).zyl('shFolie', .0021, .005, 0, 0, -.013, { rx: flach, n: 12, r2: .0009 }).kasten('shFolie', .0046, .0005, .015, .001, -.0021, -.002, 0, 0, .5); };

export class Streichholzrakete extends Bodenplatz {
  titel = 'Streichholzrakete';
  wissen = '<li><b>So wird sie gebaut</b> · Stecknadel an das Streichholz legen, ein Stück Alufolie von etwa 3 × 5 cm fest um Kopf und Nadel wickeln, die Nadel herausziehen. Der Kanal bleibt als Düse.</li><li><b>Antrieb</b> · Der Zündkopf verbrennt in der Hülse. Das heiße Gas strömt durch den Kanal nach hinten und nimmt Impuls mit, die Rakete bekommt den gleichen Impuls nach vorn.</li><li><b>Dicht oder locker?</b> · Aus einer lockeren Hülse entweicht das Gas seitlich und schiebt kaum. Ohne Kanal kann es nicht nach hinten ausströmen.</li><li><b>Auswerten</b> · Aus Weite w und Winkel α folgt ohne Luftwiderstand v₀ = √(w · g / sin 2α). Mit der Masse gibt das den Impuls.</li><li><b>Sicherheit</b> · Schutzbrille, Haare zurück, feuerfeste Unterlage, nichts Brennbares im Gang. Niemand steht in Flugrichtung. Die Hülse ist nach dem Flug heiß.</li><li><b>Im Modell</b> · Der Zündkopf gibt etwa 1,1 mNs ab, das ist angenommen. Von Rakete zu Rakete streut der Wert um einige Prozent, wie im echten Versuch.</li>';
  ort = { raum: 'A314', x: X - .1425, z: Z0 + MITTE - .069 /* Mitte von Band, Karten und Fliese */, g: 0, stellen: reihe(13).map(i => [X, Z0 - .05 + i * .52]), radius: .24, nachbarn: ['cavendish', 'riesenpendel', 'kletterseil', 'seil', 'wurf', 'wasserwurf', 'wasserrakete', 'raketepult', 'energiependel', 'kugelwurf', 'affenschuss', 'gummipfeil', 'laborwagen', 'grossprojektion', 'korbwurf'], nur: 'Die Streichholzrakete fliegt durch den Mittelgang von A314. Baue den Versuch dort auf.', voll: 'Im Mittelgang von A314 steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); this.richteEin(app, { name: 'Streichholzrakete mit Maßband', kurz: 'Streichholzrakete', modell: 'streichholzplatz', mass: [.5, .12, LANG + .4], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.griffmass = [.45, .15, LANG]; this.t.u = ['streichholzrakete']; this.beginne();
    const ruht = () => this.lage !== 'bereit', bau = f => ({ ...f, fest: ruht });
    this.felder = [
      tasten(knopf(() => this.lage === 'bereit' ? 'Flamme darunterhalten' : this.lage === 'fertig' ? 'Neue Rakete auflegen' : 'Rakete ist gestartet', () => this.weiter(), true, () => this.lage === 'heizt' || this.lage === 'fliegt'), knopf('Messwert eintragen', () => this.messe(), false, () => this.lage !== 'fertig' || this.gemessen || !this.flog)),
      bau(this.regler('Winkel der Rampe', 'al', 10, 80, 5, '°')), bau(this.wahl('Alufolie gewickelt', 'wicklung', HOLZ.wicklung.map(w => w[0]))), bau(this.wahl('Abgaskanal', 'kanal', HOLZ.kanal.map(w => w[0]))), bau({ ...this.regler('Länge des Hölzchens', 'l', 2, 4.5, .5, 'cm', 1), stelle: v => { this.l = v; this.neueHuelse(); } }),
      this.wahl('Blick', 'nah', ['Gang', 'Rampe', 'Landestelle'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), this.wahl('Zeit', 'lupe', ['normal', '10-mal langsamer']), this.wahl('Flugbahn', 'spur', ['aus', 'einzeichnen']),
      { art: 'werte', liste: [['Masse der Rakete', () => zahl(masse(this.l) * 1e3, 2) + ' g'], ['Flugzeit', () => this.flog && this.bahn ? zahl(min(this.uhr, this.bahn.at(-1)[0]), 2) + ' s' : '-']] },
      { art: 'bild', name: 'Messreihe', b: 340, h: 219, wenn: () => this.liste.length > 0, zeichne: (g, b, h) => tabelle(g, b, h, [['α in °', 40], ['Folie', 108], ['Holz in cm', 190], ['w in m', 284]], this.liste) }, { ...tasten(knopf('Messreihe löschen', () => { this.liste = []; this.karten = []; })), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { al: 45, wicklung: 2, kanal: 1, l: 3, nah: 0, lupe: 0, spur: 0, liste: [], karten: [], rauch: [] }); this.lege(); }
  stelle(werte = {}) { this.beginne(); Object.assign(this, werte); this.neueHuelse(); this.app.geraeteplatz.passe(true); this.app.unruhe(900); }
  lege() { Object.assign(this, { lage: 'bereit', uhr: 0, warm: 0, bahn: null, flog: false, gemessen: false, rutscht: 0 }); }
  geheHin() { this.app.steuerung.setze(X - .1, Z0 - .9, PI, -.25); this.app.unruhe(1500); }
  leer(an) { if (an && (this.lage === 'bereit' || this.lage === 'fertig')) this.weiter(); }
  weiter() { this.app.unruhe(4000); if (this.lage === 'fertig') { this.lege(); Ton.tick(.5); return; } if (this.lage !== 'bereit') return; this.lage = 'heizt'; this.warm = 0; this.zuend = 2 + random() * 1.8; Ton.zischt(.25, .05); }
  zuende() {
    const g = sqrt(-2 * log(1 - random() * .999)) * cos(2 * PI * random()), v = startgeschwindigkeit(this.wicklung, this.kanal, this.l, 1 + .05 * klemm(g, -2, 2)); this.uhr = 0;
    if (v < .5) { this.flog = false; this.lage = 'fertig'; for (const i of reihe(40)) this.qualm(0, H0, 0, .25, 1.2); Ton.zischt(.7, .12); this.app.melde('Der Kopf ist in der Hülse verbrannt, die Folie ist seitlich aufgerissen. Die Rakete bleibt liegen.', 4500); return; }
    this.flog = true; this.v = v; this.bahn = raketenflug(v, this.al, this.l, H0); this.lage = 'fliegt'; this.rutscht = .04 + .1 * random() * cos(this.al * GRAD); this.taumel = this.l < 3 ? 9 + 5 * random() : 0; this.dreh = random() * 6; for (const i of reihe(30)) this.qualm(0, H0, 0, .35, 1); Ton.zischt(.35, .22); if (this.app.geraeteplatz.geraet === this && this.nah === 1) { this.nah = 0; this.app.geraeteplatz.passe(true); }
  }
  get weite() { return this.bahn ? this.bahn.at(-1)[1] : 0; }
  messe() { const w = round(this.weite * 100) / 100; this.gemessen = true; this.liste.push([zahl(this.al), HOLZ.wicklung[this.wicklung][0] + (this.kanal === 2 ? ', 2 N.' : ''), zahl(this.l, 1), zahl(w, 2)]); if (this.liste.length > 9) this.liste.shift(); this.karten.push(w); if (this.karten.length > KARTEN) this.karten.shift(); Ton.tick(.7); }
  qualm(x, y, z, wucht, t) { if (this.rauch.length >= RAUCH) this.rauch.shift(); const a = this.al * GRAD; this.rauch.push({ x: x + (random() - .5) * .01, y, z, vx: (random() - .5) * .12 * wucht * 3, vy: random() * .18 * wucht + .03, vz: -cos(a) * wucht * random(), t: 0, T: t * (.7 + random()) }); }
  tipp() {
    if (this.lage === 'bereit') return this.liste.length ? 'Baue gleich noch eine Rakete und wiederhole den Flug. Wie stark streuen die Weiten?' : 'Die Flamme kommt unter die Hülse, nicht an das Holz. Nach einigen Sekunden zündet der Kopf.'; if (this.lage === 'heizt') return 'Gleich zündet der Kopf. Niemand steht in Flugrichtung.'; if (this.lage === 'fliegt') return 'Verfolge die Rakete bis zum Boden.';
    return !this.flog ? 'Wohin sollte das Gas strömen? Lege beim Wickeln eine Stecknadel ein.' : !this.gemessen ? 'Lies am Maßband ab, wo die Rakete zuerst aufgekommen ist, und trage den Wert ein.' : 'Berechne aus Weite und Winkel die Startgeschwindigkeit.';
  }
  blick() {
    if (this.nah === 1) return { mitte: this.welt(0, .03, -MITTE + .004), w: PI, a: 1.15, b: .28, breite: .17, hoch: .11, von: .12, bis: 1.6, nahgrenze: .02 };
    if (this.nah === 2) return { mitte: this.welt(-.08, .02, klemm(this.weite || 3, 0, LANG + .3) - MITTE), w: PI, a: .15, b: .85, breite: .75, hoch: .5, von: .3, bis: 2.4, nahgrenze: .04 };
    if (innerWidth < innerHeight) return { mitte: this.welt(0, .25, .2), auge: this.welt(-.3, .8, -MITTE - 1.12), w: PI, a: .12, b: .4, breite: 2, von: .5, bis: 3, nahgrenze: .04 }; // Handy hochkant: weiter hinten, sonst liegt die Rampe unter dem Bedienfeld
    return { mitte: this.welt(0, .25, .2), auge: this.welt(-.34, .62, -MITTE - .62), w: PI, a: .08, b: .13, breite: 2, von: .5, bis: 3, nahgrenze: .04 };
  }
  neueHuelse() { const T = this.T; if (!T) return; T.formen.forEach((n, i) => { n.visible = reihe(6)[i] === round((this.l - 2) * 2); }); }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = ziel => { const n = new THREE.Group(); ziel.add(n); return n; };
    // Rampe aus einer aufgebogenen Büroklammer, dreht sich mit dem Winkel
    W.gruppe(s => s.rohr('shDraht', [[.011, .0098, -.006], [.011, .0098, .02], [0, .0098, .026], [-.011, .0098, .02], [-.011, .0098, -.006], [-.006, .0098, -.012], [-.0042, .016, -.006], [-.0042, .033, .001]], .0005, 6).rohr('shDraht', [[.011, .0098, -.006], [.006, .0098, -.012], [.0042, .016, -.006], [.0042, .033, .001]], .0005, 6), 0, 0, -MITTE);
    const R = T.rampe = leer(g); R.position.set(0, .033, -MITTE); W.gruppe(s => s.rohr('shDraht', [[-.0042, 0, 0], [-.0024, -.0026, -.012], [0, -.0032, -.016], [.0024, -.0026, -.012], [.0042, 0, 0]], .0005, 6).rohr('shDraht', [[-.0024, -.0026, -.012], [-.0022, -.0028, .02], [0, -.0032, .024], [.0022, -.0028, .02], [.0024, -.0026, -.012]], .0005, 6), 0, 0, 0, R);
    const K = T.rakete = leer(g); T.formen = reihe(6).map(i => W.gruppe(s => rakete(s, 2 + i * .5), 0, 0, 0, K));
    const F = T.feuer = leer(g); W.gruppe(s => s.kasten('shHolz', .034, .0021, .0021, .024, .0035, 0, 0, 0, .12).kasten('shVerkohlt', .009, .0022, .0022, .0025, .0009, 0, 0, 0, .12), 0, 0, 0, F); T.fl = [W.eben(flamme(.0036, .02), leuchten({ color: '#ffae3a', opacity: .85 }), 0, 0, 0, F), W.eben(flamme(.0026, .013), leuchten({ color: '#fff3c4', opacity: .95 }), 0, 0, 0, F), W.eben(flamme(.0022, .006), leuchten({ color: '#4c7dff', opacity: .8 }), 0, 0, 0, F)];
    const B = buehne(g, this.app); T.rauch = B.wolke(RAUCH, .012, { farbe: '#d9dde2', weich: true, deckt: .28 }); T.schein = B.schein(.05, '#ffb050', 0, 0, 0); T.linie = B.linie(260, BUNT.gelb, .006);
    T.karten = reihe(KARTEN).map(i => W.gruppe(s => { s.kasten('treffband', .16, .0012, .006, -.13, .0028, 0); s.kasten('treffband', .02, .0012, .02, -.04, .0028, 0, 0, PI / 4); }));
    this.ziehgriff(g, [.16, .12, .2], [0, .05, -MITTE], () => this.lage === 'bereit' ? 'Flamme darunterhalten' : 'Neue Rakete auflegen', { entlang: [0, 1, 0], zieh: () => {} }, () => this.weiter()); this.neueHuelse(); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const a = this.al * GRAD, t = this.uhr; T.rampe.rotation.x = -a; const K = T.rakete, L = this.l / 100; K.rotation.set(-a, 0, 0);
    if ((this.lage === 'fliegt' || this.lage === 'fertig') && this.flog) {
      const P = this.bahn, E = P.at(-1), i = klemm(t / .005, 0, P.length - 1), p = P[floor(i)], q = P[min(P.length - 1, floor(i) + 1)], u = i - floor(i), x = p[1] + (q[1] - p[1]) * u, y = p[2] + (q[2] - p[2]) * u, am = t >= E[0], r = am ? 1 - exp(-(t - E[0]) * 9) : 0;
      K.position.set(0, am ? .0035 : max(.0035, y), -MITTE + x + this.rutscht * r); const w = atan2(q[2] - p[2], max(1e-6, q[1] - p[1])); K.rotation.set(am ? 0 : -(i < P.length - 1 ? w : 0) + this.taumel * t, am ? .5 * sin(this.dreh) * r : 0, am ? 0 : this.dreh * t, 'YXZ');
    } else K.position.set(0, .033 - .0005, -MITTE + .002); K.updateMatrix();
    const heiss = this.lage === 'heizt', h = heiss ? min(1, this.warm * 2.2) : 0, f = T.feuer; f.visible = heiss; if (heiss) { f.position.set(.05 * (1 - h), max(.0112, .033 - .01 * sin(a) - .017), -MITTE - .006 * cos(a) + .002); const w = 1 + .08 * sin(this.warm * 29) + .06 * sin(this.warm * 47); T.fl.forEach(n => n.scale.set(1, w, 1)); }
    const brennt = this.lage === 'fliegt' && t < .18; T.schein.hell(brennt ? .9 * (1 - t / .18) : 0); if (brennt) T.schein.position.copy(K.position);
    T.linie.an(!!(this.spur && this.bahn && this.flog)); if (this.spur && this.bahn) { const n = min(this.bahn.length, floor(t / .005) + 1), L2 = [], st = max(1, Math.ceil(n / 250)); for (let i = 0; i < n; i += st) { const p = this.bahn[i]; L2.push([0, p[2], p[1] - MITTE]); } if (L2.length > 1) T.linie.setze(L2); }
    this.rauch.forEach((q, i) => T.rauch.setze(i, q.x, q.y, q.z - MITTE, null, (.6 + 3.2 * q.t / q.T) * (1 - (q.t / q.T) ** 3))); T.rauch.fertig(this.rauch.length); T.karten.forEach((n, i) => { const w = this.karten[i]; n.visible = w !== undefined; if (n.visible) n.position.z = w - MITTE; });
  }
  aktualisiere(dt) {
    const z = dt * (this.lupe ? .1 : 1); if (this.lage === 'heizt') { this.warm += dt; if (this.warm >= this.zuend) this.zuende(); }
    else if (this.lage === 'fliegt') { const alt = this.uhr, E = this.bahn.at(-1); this.uhr += z; for (let s = alt; s < min(this.uhr, .16); s += .004) { const p = this.bahn[min(this.bahn.length - 1, floor(s / .005))]; this.qualm(0, p[2], p[1], .12, .9); } if (alt < E[0] && this.uhr >= E[0]) Ton.tick(.5); if (this.uhr > E[0] + .7) { this.lage = 'fertig'; if (this.weite > LANG) this.app.melde('Die Rakete ist über das Ende des Maßbands hinausgeflogen.', 3500); } }
    this.rauch = this.rauch.filter(q => { q.t += z; q.x += q.vx * z; q.y = max(.006, q.y + q.vy * z); q.z += q.vz * z; const b = exp(-2.5 * z); q.vx *= b; q.vz *= b; return q.t < q.T; }); this.zeige(); return this.lage === 'heizt' || this.lage === 'fliegt' || this.rauch.length > 0;
  }
}
