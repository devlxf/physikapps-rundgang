// Korbwurf: Hinten in A314 hängt ein Basketballkorb am Träger der Energieversorgung. Die Lehrkraft steht im Mittelgang und wirft.
// Abwurfwinkel, Geschwindigkeit und Abstand lassen sich einstellen, die niedrige Decke begrenzt den Bogen. Rechnungen: saalphysik.js
import * as THREE from 'three';
import { seiten, reihe, ring, bild } from './nachbau.js';
import { neueMaterialien, leinwand } from './material.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, klemm, zahl, front, holeFigur } from './versuchsaufbau.js';
import { MODELLE } from './modelle.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { person, stehbeine, fotosBereit } from './prandtlperson.js';
import { arm } from './winkelschleifer.js';
import { schulter, oberarm, unterarm } from './drehimpuls.js';
import { buehne, F as BUNT } from './buehne.js';
import { KORB, g0, wurf } from './saalphysik.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, max, min, sin, cos, tan, sqrt, round, floor } = Math, GRAD = PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), flach = PI / 2;
const ORT = { x: 3.93, z: 2.2 }, VOR = .2, WEIT = [2, 5], AUSHOLEN = .75, HUEFTE = .925, DY = .14, STEHT = [[.14, .12, .15], [-.14, -.12, -.2]], ACHSE = V(0, .8, 0), NACKEN = V(0, 1.33, -.01), BRETT = { b: .7 }, REICHT = oberarm + unterarm - .004;
neueMaterialien({
  kwBrett: front(1400, 860, '#f4f6f4', [], (g, b, h) => { g.strokeStyle = '#d8442f'; g.lineWidth = 26; g.strokeRect(20, 20, b - 40, h - 40); g.strokeRect(b / 2 - 250, h - 470, 500, 360); }, { roughness: .35 }), kwRing: { color: '#e0562a', roughness: .4, metalness: .2 }, kwNetz: { color: '#f3f4f2', roughness: .8 }, kwHaken: { color: '#33383d', roughness: .5, metalness: .5 }, kwLinie: { color: '#e94362', roughness: .7 },
  kwBall: { map: () => leinwand(1024, 512, (g, b, h) => { g.fillStyle = '#c8632a'; g.fillRect(0, 0, b, h); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(60,22,6,.16)' : 'rgba(255,190,130,.12)'; g.fillRect((i * 193) % b, (i * 317) % h, 3, 3); } g.strokeStyle = '#1c1512'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(b, h / 2); for (const u of [0, .25, .5, .75, 1]) { g.moveTo(u * b, 0); g.lineTo(u * b, h); } g.stroke(); for (const u of [.125, .625]) { g.beginPath(); g.ellipse(u * b, h / 2, b * .075, h * .33, 0, 0, 2 * PI); g.stroke(); } }), roughness: .75 },
});
// Brett und Ring, Ursprung: Boden unter der Ringmitte, das Brett liegt bei z = -brett
function korb(s) {
  const z = -KORB.brett, m = (KORB.unten + KORB.oben) / 2, h = KORB.oben - KORB.unten; s.kasten('weiss', BRETT.b, h, .018, 0, m, z - .009); bild(s, 'kwBrett', BRETT.b - .004, h - .004, 0, m, z + .0008, 0, 0, 0);
  for (const v of seiten) s.kasten('kwHaken', .035, .26, .012, v * .2, 2.5, z - .024).kasten('kwHaken', .035, .01, .2, v * .2, 2.625, z - .115).kasten('kwHaken', .035, .09, .01, v * .2, 2.585, z - .212);
  ring(s, 'kwRing', KORB.R + .009, .009, 0, KORB.H, 0, flach); s.kasten('kwRing', .11, .05, .012, 0, KORB.H - .01, z + .006).kasten('kwRing', .016, .012, KORB.brett - KORB.R, .035, KORB.H, z + (KORB.brett - KORB.R) / 2).kasten('kwRing', .016, .012, KORB.brett - KORB.R, -.035, KORB.H, z + (KORB.brett - KORB.R) / 2);
}
// Netz aus Maschen, das unten enger wird
const MASCHEN = 12, LAGEN = 5, netzpunkt = (i, j, w) => { const u = j / LAGEN, r = (KORB.R + .004) * (1 - .42 * u ** .8) * (1 + w * u * (1 - u) * 1.6), a = (i + (j % 2) / 2) * 2 * PI / MASCHEN; return [r * cos(a), KORB.H - .008 - .36 * u - w * .05 * u, r * sin(a)]; };
MODELLE.korbwurfplatz = { baue: s => { korb(s); s.kasten('kwLinie', .6, .0016, .03, 0, .002, 0); }, schatten: [0] };

const ERKLAERT = '<li><b>Zwei Bewegungen</b> · Waagerecht fliegt der Ball gleichmäßig weiter, senkrecht wird er nach unten beschleunigt. Beides überlagert sich: x = v₀ · cos α · t und y = h₀ + v₀ · sin α · t − ½ · g · t².</li><li><b>Bahn</b> · Ohne Zeit geschrieben ist es eine Parabel: y = h₀ + x · tan α − g · x² / (2 · v₀² · cos² α).</li><li><b>Steil oder flach?</b> · Von oben gesehen ist der Ring eine Kreisfläche, schräg gesehen wird er zur schmalen Ellipse. Ein steil fallender Ball hat mehr Platz. Mit dem kleinsten Tempo trifft man bei gut 45°.</li><li><b>Die Decke</b> · Sie ist 3,20 m hoch. In der Sporthalle hängt der Ring auf 3,05 m, hier nur auf 2,30 m.</li><li><b>Maße</b> · Ring 45 cm, Ball 24 cm und 0,62 kg, Abwurf in 1,95 m Höhe. Aus diesen Werten folgt alles andere.</li><li><b>Luftwiderstand</b> · Er macht auf diese Entfernung nur wenige Zentimeter aus. Zum Rechnen lässt man ihn weg.</li>';
export class Korbwurf extends Bodenplatz {
  titel = 'Korbwurf: der schiefe Wurf'; wissen = ERKLAERT;
  ort = { raum: 'A314', x: ORT.x, z: ORT.z - .1745 /* Mitte von Brett und Ring */, g: 0, stellen: reihe(11).map(i => [ORT.x, ORT.z + .1 + i * .55]), radius: .27, nachbarn: ['cavendish', 'riesenpendel', 'kletterseil', 'seil', 'wurf', 'wasserwurf', 'wasserrakete', 'raketepult', 'energiependel', 'kugelwurf', 'affenschuss', 'gummipfeil', 'laborwagen', 'grossprojektion', 'streichholzrakete'], nur: 'Der Basketballkorb hängt hinten in A314. Baue den Versuch dort auf.', voll: 'Im Mittelgang von A314 steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); this.richteEin(app, { name: 'Basketballkorb hinten in A314', kurz: 'Korbwurf', modell: 'korbwurfplatz', mass: [.72, 2.7, .7], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.griffmass = [.72, .5, .5]; this.t.u = ['basketballkorb']; this.beginne();
    const fliegt = () => this.lage !== 'bereit', neu = () => { if (this.lage !== 'bereit') this.zurueck(); this.spur = null; };
    this.felder = [
      tasten(knopf(() => this.lage === 'bereit' ? 'Werfen' : 'Ball zurückholen', () => this.wirf(), true), knopf('Spuren löschen', () => { this.alte = []; this.spur = null; this.liste = []; this.app.unruhe(500); }, false, () => !this.alte.length && !this.spur)),
      this.regler('Abwurfwinkel α', 'al', 15, 75, 1, '°', 0, v => { this.al = v; neu(); }), this.regler('Geschwindigkeit v_0', 'v', 3, 10, .05, 'm/s', 2, v => { this.v = round(v * 100) / 100; neu(); }), this.regler('Abstand bis zur Ringmitte', 'D', ...WEIT, .1, 'm', 1, v => { this.D = round(v * 10) / 10; neu(); this.alte = []; }),
      this.wahl('Blick', 'nah', ['von der Seite', 'über die Schulter', 'am Korb'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }), this.wahl('Zeit', 'lupe', ['normal', '5-mal langsamer']), this.wahl('Spur', 'punkte', ['Ort alle 0,1 s', 'keine']), this.wahl('Luftwiderstand', 'luft', ['ohne', 'mit'], i => { this.luft = i; neu(); }),
      { ...this.wahl('Berechnete Bahn', 'hilfe', ['aus', 'einzeichnen'], i => { this.hilfe = i; this.app.unruhe(500); }) },
      { art: 'werte', liste: [['Abwurfhöhe', () => zahl(KORB.h0, 2) + ' m'], ['Höhe des Rings', () => zahl(KORB.H, 2) + ' m'], ['Flugzeit', () => zahl(max(0, min(this.uhr, this.bahn?.drin || this.bahn?.P.at(-1)[0] || 0)), 2) + ' s'], ['Ergebnis', () => this.lage === 'fertig' ? this.bahn.art : this.lage === 'bereit' ? 'noch nicht geworfen' : 'der Ball fliegt']] },
      { art: 'bild', name: 'Die letzten Würfe', b: 340, h: 199, wenn: () => this.liste.length > 0, zeichne: (g, b, h) => tabelle(g, b, h, [['x in m', 34], ['α in °', 84], ['v₀ in m/s', 142], ['Ergebnis', 254]], this.liste) },
    ];
  }
  beginne() { Object.assign(this, { D: 3.5, al: 45, v: 5.5, nah: 0, lupe: 0, punkte: 0, luft: 0, hilfe: 0, liste: [], alte: [], spur: null }); this.zurueck(); }
  stelle(werte = {}) { this.beginne(); Object.assign(this, werte); this.app.geraeteplatz.passe(true); this.app.unruhe(900); }
  stelleAuf(...w) { holeFigur(this.app, this); return super.stelleAuf(...w); }
  geheHin() { this.app.steuerung.setze(ORT.x, 8.75, 0, .02); this.app.unruhe(1500); }
  zurueck() { Object.assign(this, { lage: 'bereit', uhr: -AUSHOLEN, gehoert: 0, dreht: 0 }); }
  leer(an) { if (an) this.wirf(); }
  wirf() { this.app.unruhe(6000); if (this.lage !== 'bereit') { this.zurueck(); Ton.plopp(.3); return; } if (this.spur) { this.alte.push(this.spur); if (this.alte.length > 3) this.alte.shift(); } this.bahn = wurf(this.D, this.al, this.v, !!this.luft); this.spur = { P: [], bis: 0 }; this.lage = 'holt'; this.uhr = -AUSHOLEN; this.gehoert = 0; Ton.rutscht?.(.05); }
  stelleBei(t) { const P = this.bahn.P, i = klemm(t / .01, 0, P.length - 1), a = P[floor(i)], b = P[min(P.length - 1, floor(i) + 1)], u = i - floor(i); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  tipp() {
    if (this.lage === 'bereit') return this.liste.length ? 'Ändere nur eine Größe und wirf noch einmal.' : 'Berechne zu deinem Winkel die passende Geschwindigkeit. Lass danach werfen.'; if (this.lage !== 'fertig') return 'Verfolge die Abstände der Punkte: Was bleibt waagerecht gleich, was ändert sich senkrecht?';
    return this.bahn.drin ? 'Getroffen. Gibt es zu diesem Abstand noch andere Winkel, die treffen?' : { decke: 'Der Bogen ist zu hoch für diesen Raum. Wirf flacher oder geh näher heran.', ring: 'Knapp. Wie viel Platz bleibt dem Ball, wenn er steiler fällt?', boden: 'Zu kurz. Was ändert mehr, der Winkel oder die Geschwindigkeit?', schrank: 'Zu kurz. Was ändert mehr, der Winkel oder die Geschwindigkeit?' }[this.bahn.erster] || 'Zu weit. Rechne nach, mit welchem Tempo der Ball in der Ringmitte ankommt.';
  }
  blick() {
    const D = this.D; if (this.nah === 1) return { mitte: this.welt(0, 2.3, 0), auge: this.welt(-.62, 1.9, D + 1.25), w: 0, a: -.13, b: -.03, breite: 2, von: .5, bis: 3 };
    if (this.nah === 2) return { mitte: this.welt(0, 2.35, -.1), w: 0, a: -.55, b: -.12, breite: 1.5, hoch: 1.0, von: .9, bis: 3 };
    if (innerWidth < innerHeight) return { mitte: this.welt(0, 2, 0), auge: this.welt(-1.2, 1.95, D + 2.6), w: 0, a: -.31, b: .03, breite: 2, von: .5, bis: 3 }; // Handy hochkant: schräg von hinten passen Werfer und Korb nebeneinander
    return { mitte: this.welt(0, 1.95, D * .5 - .15), w: -flach, a: -.22, b: .02, breite: D + 1.7, hoch: 2.1, von: 1.5, bis: 3.75 };
  }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x, y, z, ziel) => { const n = new THREE.Group(); n.position.set(x, y, z); (ziel || g).add(n); return n; }; fotosBereit();
    const M = T.mensch = leer(0, 0, 3.7); M.rotation.y = PI; W.gruppe(s => stehbeine(s, HUEFTE, STEHT), 0, 0, 0, M); const H = T.rumpf = leer(ACHSE.x, ACHSE.y + DY, ACHSE.z - .02, M), N = T.kopf = leer(...NACKEN.clone().sub(ACHSE).toArray(), H); W.gruppe(s => person(s, 'brust'), ...ACHSE.clone().negate().toArray(), H); W.gruppe(s => person(s, 'kopf'), ...NACKEN.clone().negate().toArray(), N);
    const S = v => V(v * schulter[0], schulter[1], schulter[2]).sub(ACHSE); T.arme = seiten.map(v => { const s = S(v), f = arm(W, H, v, s, V(v * .75, -.5, .55)), r = V(); return (P, d) => { for (let i = 0; i < 3; i++) { const zuviel = f(P, d) - REICHT; if (zuviel <= 0) break; P.addScaledVector(r.subVectors(s, P).normalize(), zuviel + .002); } }; }); // die Hand bleibt am Arm, auch wenn der Ball schon höher ist
    const ball = T.ball = W.gruppe(s => s.dazu('kwBall', new THREE.SphereGeometry(KORB.r, 40, 28), 0, 0, 0));
    T.linie = W.gruppe(s => s.kasten('kwLinie', .5, .0016, .025, 0, .002, 0)); const B = buehne(g, this.app); T.B = B; T.netz = B.linie(MASCHEN * (LAGEN + 1) * 2 + MASCHEN * 2, '#f2f4f2', .0045); T.punkte = B.wolke(260, .035, { farbe: BUNT.gelb }); T.hilfe = B.linie(80, BUNT.cyan, .012, { strich: .09 });
    this.ziehgriff(ball, [.3, .3, .3], [0, 0, 0], () => this.lage === 'bereit' ? 'Werfen' : 'Ball zurückholen', { entlang: [0, 0, 1], beginn: () => this.D, zieh: (d, a) => { if (this.lage !== 'bereit') return; this.D = round(klemm(a + d, ...WEIT) * 10) / 10; this.spur = null; this.alte = []; } }, () => this.wirf()); this.zeige();
  }
  netzlinie(w) { const P = []; for (let i = 0; i < MASCHEN; i++) { for (let j = 0; j <= LAGEN; j++) P.push(netzpunkt(i + (j >> 1), j, w)); for (let j = LAGEN; j >= 0; j--) P.push(netzpunkt(i + (j >> 1) - (j % 2 ? 0 : 0) + (LAGEN - j >> 1), j, w)); } return P; }
  zeige() {
    const T = this.T; if (!T) return; const D = this.D, t = this.uhr, u = klemm((t + AUSHOLEN) / AUSHOLEN, 0, 1), frei = this.lage === 'fliegt' || this.lage === 'fertig'; T.mensch.position.z = D + VOR; T.linie.position.z = D + VOR;
    // Ausholen: Ball von der Brust über den Kopf, leicht in die Knie gedacht, dann Strecken zum Abwurf
    const e = this.lage === 'bereit' ? 0 : u * u * (3 - 2 * u), h1 = V(0, 1.42, .33), h2 = V(0, KORB.h0, VOR), P = h1.clone().lerp(h2, e); P.z += .09 * sin(PI * e); let ball;
    if (frei) { const [s, y] = this.stelleBei(t); ball = V(0, y, D - s); } else { const q = V(P.x, P.y, P.z).applyAxisAngle(V(0, 1, 0), PI); ball = V(q.x, q.y, q.z + D + VOR); } T.ball.position.copy(ball); T.ball.rotation.x = this.dreht;
    const nach = frei ? klemm(t / .35, 0, 1) : 0, n2 = frei ? klemm((t - .8) / .8, 0, 1) : 0, H = T.rumpf; H.rotation.x = .06 - .1 * e + .05 * nach; T.kopf.rotation.x = -.12 - .1 * e; const um = H.rotation.x, R = q => q.sub(V(0, ACHSE.y + DY, -.02)).applyAxisAngle(V(1, 0, 0), -um);
    const griffe = frei ? [V(0, KORB.h0 + .03 - .75 * n2, VOR + .2 * nach - .05 * n2), .1 + .06 * n2] : [P, .112]; T.arme.forEach((f, i) => { const v = seiten[i], Q = R(V(v * griffe[1], griffe[0].y - (frei ? .02 : .035), griffe[0].z - (frei ? 0 : .045))); f(Q, V(-v * .25, .6, .75).applyAxisAngle(V(1, 0, 0), -um)); });
    const B = this.bahn, w = frei && B?.drin && t > B.drin ? Math.exp(-(t - B.drin) * 3.2) * sin(min(PI, (t - B.drin) * 9)) : 0; T.netz.setze(this.netzlinie(max(0, w)));
    let i = 0; if (!this.punkte) { [...this.alte, this.spur].forEach((S, j, L) => { if (S) for (const [s, y] of S.P) if (i < 260) T.punkte.setze(i++, 0, y, D - s, j === L.length - 1 ? BUNT.gelb : BUNT.grau, j === L.length - 1 ? 1 : .6); }); } T.punkte.fertig(i);
    if (this.hilfe) { const L = [], a = this.al * GRAD; for (let j = 0; j < 80; j++) { const s = j / 79 * (D + .3), y = KORB.h0 + s * tan(a) - g0 * s * s / (2 * (this.v * cos(a)) ** 2); if (y < .05) break; L.push([0, y, D - s]); } T.hilfe.setze(L); } T.hilfe.an(!!this.hilfe);
  }
  aktualisiere(dt) {
    const laeuft = this.lage === 'holt' || this.lage === 'fliegt'; if (laeuft) {
      this.uhr += dt * (this.lage === 'fliegt' && this.lupe ? .2 : 1); if (this.lage === 'holt' && this.uhr >= 0) { this.lage = 'fliegt'; Ton.plopp(.25); }
      if (this.lage === 'fliegt') {
        const B = this.bahn, ende = B.P.at(-1)[0]; this.dreht += dt * (this.lupe ? .2 : 1) * 5; const bis = min(this.uhr, B.drin || B.E.find(e => e[1] === 'boden')?.[0] || ende); for (let n = this.spur.P.length; n * .1 <= bis; n++) this.spur.P.push(this.stelleBei(n * .1));
        while (this.gehoert < B.E.length && B.E[this.gehoert][0] <= this.uhr) { const [, art, v] = B.E[this.gehoert++]; if (art === 'korb') { Ton.rutscht?.(.12); Ton.geschafft?.(); } else Ton.aufprall(min(.5, .06 * v), art === 'ring' ? 320 : art === 'boden' ? 90 : 150); }
        if (this.uhr >= ende) { this.uhr = ende; this.lage = 'fertig'; this.liste.push([zahl(this.D, 1), zahl(this.al), zahl(this.v, 2), B.art]); if (this.liste.length > 8) this.liste.shift(); }
      }
    }
    this.zeige(); return laeuft;
  }
}
