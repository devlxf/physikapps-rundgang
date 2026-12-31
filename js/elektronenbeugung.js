// Elektronenbeugung an Graphit in A313, aufgebaut wie auf den Fotos des Besitzers der Sammlung (Januar 2025): links die Röhre 555 17 im
// blauen Halter, der Leuchtschirm schaut zum Betrachter; daneben das Hochspannungsnetzgerät, rechts das Röhrennetzgerät für die Heizung
// und darauf das Hochspannungsvoltmeter. Gemessen wird der Durchmesser der beiden Ringe mit dem Messschieber.
// Der Versuch steht auf dem Rolltisch der Elektronenstrahlröhre; sie kommt so lange in den Schrank (wegstellen.js).
// Grenzwerte nach der Gebrauchsanleitung: höchstens 5 kV, Heizung 6,3 V Wechselspannung, vor dem Einschalten der Hochspannung vorheizen.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, schrift, seiten, strich } from './nachbau.js';
import { Messplatz, knopf, tasten, display } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, weich, leuchten, stecker, leitung, leiste, netzstecker } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { ROHR, HV, beugungsrohr, roehrenfuss, hochspannung } from './beugungsroehre.js';
import { netzgeraet, sieben } from './roehre.js';
import { voltmeter, zeiger } from './elektrostatik.js';
import { verdunkle, dunkelheit } from './licht.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, min, max, round } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_elektronenbeugung.mjs benutzt)
export const EB = { L: .135, R: .065, d: [213e-12, 123e-12], uMax: 5, schirm: .0455 }; // Folie bis Schirmmitte, Kolbenradius, Abstände der Netzebenen von Graphit, größte Spannung in kV, Radius der Leuchtschicht
export const wellenlaenge = kv => { const e = 1.602177e-19, m = 9.109384e-31, c = 2.997925e8, E = e * kv * 1000; return 6.62607e-34 / Math.sqrt(2 * m * E * (1 + E / (2 * m * c * c))); }; // de Broglie, relativistisch
// Radius eines Rings, mit dem Messschieber quer vor dem gewölbten Schirm gemessen: Schnitt des abgelenkten Strahls mit der Kugel
export const ringradius = (kv, d) => { const s = wellenlaenge(kv) / (2 * d); if (s >= .7) return Infinity; const t = Math.tan(2 * Math.asin(s)), a = EB.L - EB.R, q = 1 + t * t, w = a * a - q * (a * a - EB.R * EB.R); return w < 0 ? Infinity : t * (a + Math.sqrt(w)) / q; };
// Helligkeit auf dem Schirm im Abstand r (m) von der Mitte, 0 bis 1: heller Fleck in der Mitte, zwei Ringe
export function helligkeit(r, kv) {
  if (kv < .3) return 0; const g = (x, b) => Math.exp(-x * x / (b * b)), f = Math.min(1, (kv / 4) ** 1.3), ringe = Math.max(0, Math.min(1, (kv - 1.2) / 1.6)); let h = g(r, .0021 + .0012 / kv) + .16 * Math.exp(-r / .008); EB.d.forEach((d, i) => { const R = ringradius(kv, d); if (R < .06) h += ringe * [.62, .42][i] * g(r - R, .0011 + .0008 / kv); }); return Math.min(1, h * f);
}
// ---------------------------------------------------------------- Ende der Rechnung

const RO = [-.42, .05], HO = [-.13, -.1], NO = [.2, .02], VO = [.2, -.12], LEISTE = [.05, .036, -.275], AX = ROHR.achse, ZK = RO[1] + ROHR.z, HF = HO[1] + HV.t / 2, NX = px => NO[0] + (px / 1096 - .5) * .274, LAGER = [.2, .2]; // Röhre, Hochspannungsgerät, Netzgerät, Voltmeter; Kolbenmitte; Vorderseiten; Messschieber auf dem Tisch
neueMaterialien({ ebskala: { map: () => leinwand(1920, 150, (g, b, h) => { g.fillStyle = '#cdd2d5'; g.fillRect(0, 0, b, h); g.fillStyle = '#1d2125'; for (let i = 0; i < 160; i++) { g.fillRect(i * 12, 0, 2, i % 10 ? i % 5 ? 40 : 56 : 74); if (i % 10 === 0) schrift(g, i / 10, i * 12 + (i ? 0 : 12), 112, 46, '#1d2125', 700); } }), roughness: .35, metalness: .3 } });
const vonOben = (s, m, x, y, z) => { s.zyl(m, .0046, .03, x, y + .015, z, { n: 14 }).zyl(m, .0034, .014, x, y + .036, z, { n: 12 }); return [[x, y + .042, z], [x, y + .07, z]]; };
function aufbau(s) {
  lage(s, [RO[0], 0, RO[1]], [0, 0, 0], q => { roehrenfuss(q); lage(q, [0, AX, ROHR.z], [0, 0, 0], r => beugungsrohr(r)); }); lage(s, [HO[0], 0, HO[1]], [0, 0, 0], hochspannung); s.ort(0, 0, 0); netzgeraet(s, [NO[0], 0, NO[1], 0], false); s.ort(0, 0, 0); lage(s, [VO[0], .138, VO[1]], [0, 0, 0], q => voltmeter(q, false));
  const T = .0026, hint = ZK - .1865, sockel = (m, x, y, r) => stecker(s, m, RO[0] + x, AX + y, hint, 2, r), vorn = (m, x, y, z) => stecker(s, m, x, y, z);
  // Heizung: zwei gelbe Leitungen von 6,3 V am Netzgerät zu den beiden Metallbuchsen im Sockel
  for (const [px, x, y, v] of [[706, 0, .0115, 0], [798, -.004, -.0115, 1]]) leitung(s, 'kabelgelb', vorn('kabelgelb', NX(px), .044, NO[1] + .003), [[NX(px) - .03, T, NO[1] + .11 + v * .012], [.06, T, .13 + v * .014], [-.16, T, .12 + v * .016], [-.27, T, .02 + v * .014], [-.31, .03, -.12 + v * .012]], sockel('kabelgelb', x, y, .0046));
  // Minuspol an die Kathode, Pluspol von unten an die Anode
  const b = [HO[0] + HV.blau[0], HV.blau[1]], r = [HO[0] + HV.rot[0], HV.rot[1]]; leitung(s, 'kabelblau', vorn('kabelblau', ...b, HF + .004), [[b[0] - .01, T, HF + .09], [-.285, T, .06], [-.315, .02, -.09]], sockel('kabelblau', .0115, -.0085, .0036));
  const ax = RO[0], ay = AX - .047, az = ZK + ROHR.folie; s.zyl('gruen', .0044, .03, ax, ay - .014, az, { n: 14 }).zyl('rot', .0046, .028, ax, ay - .043, az, { n: 14 }); leitung(s, 'kabelrot', vorn('kabelrot', ...r, HF + .004), [[r[0] + .02, T, .13], [-.1, T, .225], [-.25, T, .22], [-.32, .02, .1], [-.37, .1, .05]], [[ax, ay - .056, az], [ax + .006, ay - .085, az + .004]]);
  // Voltmeter: beide Leitungen kommen von oben
  const hoch = (p, z, m, ziel, x, y) => { s.zyl(m, .0044, .02, p[0], p[1] + .014, z + .012, { n: 12 }); leitung(s, 'kabelrot', [[p[0], p[1] + .022, z + .012], [p[0] + .01, p[1] + .05, z + .022]], [[x, .16, HF + .05], [x + .004, y, .0], [(x + ziel[0]) / 2, y + .09, -.08]], vonOben(s, 'schwarz', ...ziel)); };
  hoch(b, HF + .004, 'schwarz', [VO[0] - .089, .138 + .28, VO[1]], .012, .43); hoch(r, HF + .004, 'schwarz', [VO[0], .138 + .335, VO[1]], .028, .5);
  leiste(s, LEISTE[0], LEISTE[2]); for (const [x0, z0, x1] of [[HO[0] + .04, HO[1] - .125, LEISTE[0] - .084], [NO[0] - .02, NO[1] - .245, LEISTE[0] + .084]]) leitung(s, 'schwarz', [[x0, .03, z0], [x0, .025, z0 - .015]], [[(x0 + x1) / 2, .02, z0 - .025]], netzstecker(s, x1, LEISTE[2]), .0032);
}
MODELLE.elektronenbeugung = { baue: aufbau, schatten: [.26] };

export class Elektronenbeugung extends Messplatz {
  titel = 'Elektronenbeugung an Graphit';
  wissen = '<li><b>Elektronen als Welle</b> · Ringe wie hinter einem Beugungsgitter: Teilchen würden nur einen Fleck erzeugen. Louis de Broglie ordnete jedem Teilchen eine Wellenlänge zu: λ = <i>h</i> : <i>p</i>.</li><li><b>Aus der Spannung</b> · <i>e</i> · <i>U</i> = ½ · <i>m</i> · <i>v</i>² liefert den Impuls und damit λ = <i>h</i> : √(2 · <i>e</i> · <i>m</i> · <i>U</i>).</li><li><b>Aus den Ringen</b> · Die Kristalle im Graphit liegen in allen Richtungen. Darum entstehen Ringe statt Punkte. Es gilt 2 · <i>d</i> · sin ϑ = λ und tan 2ϑ = <i>r</i> : <i>L</i> mit <i>L</i> = 13,5 cm.</li><li><b>Zwei Ringe, zwei Abstände</b> · Graphit hat Netzebenen im Abstand <i>d</i>₁ = 213 pm und <i>d</i>₂ = 123 pm. Prüfe: Sind die Ringe erstes und zweites Maximum desselben Abstands?</li><li><b>Messen</b> · Der Messschieber liegt außen am gewölbten Glas an. Miss von Ringmitte zu Ringmitte.</li><li><b>Vorsicht, Hochspannung</b> · Nur die Lehrkraft verkabelt und schaltet. Erst eine Minute heizen, dann die Hochspannung hochdrehen. Das Netzgerät könnte 10 kV, die Röhre verträgt höchstens 5 kV. Glüht die Folie, sofort herunterdrehen: Sonst brennt sie durch.</li>';
  constructor(app) {
    super(); const P = app.roehre.T.plan, geraete = /^(Hochspannungsvoltmeter PHYWE 0|Hochspannungsnetzgerät LEYBOLD, digital|Röhren-Netzgerät LEYBOLD)/, eins = () => { let n = 0; return t => t.n === 'Messschieber · Nr. 1' && !n++; }, m = eins(), roehre = t => ['beugungsstyropor', 'roehrenhalter'].includes(t.modell);
    const vorher = app.roehre.T.aktion.geraet; this.richteEin(app, { name: 'Elektronenbeugung an Graphit', kurz: 'Elektronenbeugung', modell: 'elektronenbeugung', mass: [1.06, .62, .58], stamm: [app.roehre.raum, P.x, P.z], teile: roehre, einzeln: t => roehre(t) || geraete.test(t.n) || m(t), leiste: LEISTE }); this.t.u = ['beugung']; this.beginne();
    const T = this.stamm, neu = T?.aktion.geraet; if (T) Object.defineProperty(T.aktion, 'geraet', { configurable: true, get: () => app.roehre.da === false ? neu : vorher }); // am leeren Rolltisch bietet V diesen Versuch an
    const zeigt = () => this.S > .2 && this.kv >= 1.5, ring = i => knopf(['Inneren Ring eintragen', 'Äußeren Ring eintragen'][i], () => this.trageEin(i), i === 0, () => !zeigt() || !this.mess || this.D < 5);
    this.felder = [
      tasten(knopf(() => this.heizt ? 'Heizung aus' : 'Heizung ein', () => this.schalte(), true), knopf(() => this.hell ? 'Raum erhellen' : 'Raum abdunkeln', () => this.hell ? this.erhelle() : this.verdunkle())),
      this.regler('Hochspannung', 'kv', 0, EB.uMax, .1, 'kV', 1),
      { art: 'bild', name: 'Leuchtschirm von vorn', b: 340, h: 316, zeichne: (g, b, h) => this.zeichneSchirm(g, b, h) },
      { ...this.regler('Messschieber', 'D', 0, 70, .5, 'mm', 1, v => { this.D = v; this.mess = 1; }), wenn: () => this.mess === 1 }, tasten(knopf(() => this.mess ? 'Messschieber weglegen' : 'Messschieber anlegen', () => { this.mess = this.mess ? 0 : 1; Ton.riegel(); })),
      tasten(ring(0), ring(1), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Durchmesser der Ringe', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['U / kV', 60], ['D₁ / mm', 170], ['D₂ / mm', 280]], this.liste.map(q => [zahl(q.U, 1), ...q.D.map(d => d ? zahl(d, 1) : '–')])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Durchmesser über 1 : √U · gelb innen, blau außen', b: 340, h: 200, zeichne: (g, b, h) => { const p = i => this.liste.filter(q => q.D[i]).map(q => [1 / Math.sqrt(q.U), q.D[i]]); diagramm(g, b, h, { x: [0, .9, '1/√U in 1/√kV'], y: [0, 80, 'D in mm'], rand: [38, 18, 14, 28] }, [{ farbe: '#ffd05a', punkte: p(0) }, { farbe: '#6cc3ff', punkte: p(1) }]); }, wenn: () => this.liste.length > 1 },
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Leuchtschirm', 'Röhre von der Seite'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ]; this.tasten = { KeyP: () => this.schalte(), KeyL: () => this.hell ? this.erhelle() : this.verdunkle() };
  }
  baueAuf(q) { const R = this.app.roehre; if (!this.amSchrank && this.frei && !this.t.draussen && this.app.steuerung.raum === R.raum) R.stelleHin(false); return super.baueAuf(q); }
  beginne() { Object.assign(this, { heizt: false, waerme: 0, kv: 0, kvIst: 0, D: 20, DIst: 20, mess: 0, liegt: 0, nah: 0, liste: [], bildVon: '' }); }
  schalte() { this.heizt = !this.heizt; Ton.riegel(); this.app.unruhe(5000); }
  verdunkle() { if (this.hell) return; this.hell = verdunkle(this.raum, 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(); }
  leer(an) { if (an) this.schalte(); }
  get speist() { return this.heizt && this.strom; }
  get S() { return max(0, (this.waerme - .55) / .45) * min(1, this.kvIst / .6); } // Strahlstrom, 0 bis 1
  trageEin(i) { const U = round(this.kv * 10) / 10; let q = this.liste.find(q => q.U === U); if (!q) { q = { U, D: [0, 0] }; this.liste.push(q); this.liste.sort((a, b) => a.U - b.U); if (this.liste.length > 9) this.liste.shift(); } q.D[i] = this.D; Ton.riegel(); }
  tipp() {
    if (this.anschluss && this.steck === 1 && !this.anschluss.S.ein) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (!this.heizt) return 'Schalte zuerst die Heizung ein. Die Hochspannung bleibt so lange auf null.'; if (this.waerme < 1) return 'Die Kathode heizt auf. In Wirklichkeit dauert das etwa eine Minute.';
    if (this.kv < 1.5) return 'Drehe die Hochspannung langsam hoch. Was siehst du auf dem Schirm?'; if (dunkelheit(this.raum) < .5) return 'Die Ringe sind schwach. Dunkle den Raum ab.'; if (!this.mess) return 'Zwei Ringe um einen hellen Fleck: Lege den Messschieber an und miss ihre Durchmesser.';
    return this.liste.filter(q => q.D[0] && q.D[1]).length < 3 ? 'Miss beide Ringe bei mindestens drei Spannungen, zum Beispiel 3 kV, 4 kV und 5 kV.' : 'Teile D₂ durch D₁. Kommt 2 heraus, wie beim ersten und zweiten Maximum? Berechne dann die Wellenlängen.';
  }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(RO[0], AX - .01, ZK + .06), w, a: 0, b: 0, breite: .16, hoch: .16, von: .2, bis: .9 } : this.nah === 2 ? { mitte: this.welt(RO[0], AX - .03, ZK - .06), w, a: -1.15, b: .2, breite: .34, hoch: .28, von: .3, bis: 1.2 } : { mitte: this.welt(-.06, .27, 0), w, a: -.12, b: .2, breite: 1.02, hoch: .62, von: .6, bis: 1.7 }; }
  // Leuchtbild als Verlauf um (x, y); f: Bildpunkte je Meter
  leuchte(g, x, y, f, staerke) { const R = EB.schirm * f, v = g.createRadialGradient(x, y, 0, x, y, R), n = 90; for (let i = 0; i <= n; i++) { const h = helligkeit(i / n * EB.schirm, this.kvIst) * staerke; v.addColorStop(i / n, `rgba(${round(70 + 150 * h ** 3)},255,${round(110 + 110 * h ** 3)},${h.toFixed(3)})`); } g.fillStyle = v; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
  zeichneSchirm(g, b, h) {
    const D = dunkelheit(this.raum), f = 3200, x = b / 2, y = 146, grau = round(24 + 150 * (1 - D)); g.fillStyle = `rgb(${round(14 + 40 * (1 - D))},${round(20 + 44 * (1 - D))},${round(26 + 48 * (1 - D))})`; g.fillRect(0, 0, b, h); g.fillStyle = `rgb(${grau},${grau + 2},${grau - 2})`; g.beginPath(); g.arc(x, y, EB.schirm * f, 0, 7); g.fill(); if (this.S > .01) this.leuchte(g, x, y, f, this.S * (.4 + .6 * D));
    if (this.liegt < .5) return; const d = this.DIst / 1000 * f / 2, u = 268; g.fillStyle = '#b9bfc4'; g.fillRect(x - d - 22, u, b - (x - d - 22), 26); g.fillStyle = '#2a2e33'; for (let i = 0; i <= 120; i++) { const X = x - d + i * f / 1000; if (X > b) break; g.fillRect(X - .4, u, .8, i % 10 ? i % 5 ? 6 : 9 : 14); }
    for (const v of [-1, 1]) { g.fillStyle = v < 0 ? '#ccd2d6' : '#dfe4e7'; g.beginPath(); g.moveTo(x + v * d, y - 8); g.lineTo(x + v * (d + 5), y - 4); g.lineTo(x + v * (d + 18), u + 26); g.lineTo(x + v * d, u + 26); g.closePath(); g.fill(); g.strokeStyle = '#4b5258'; g.lineWidth = 1; strich(g, x + v * d, y - 8, x + v * d, u + 26); }
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x, y, z) => { const n = new THREE.Group(); n.position.set(x, y, z); g.add(n); return n; }; T.kv = display(W, HO[0] + HV.anzeige[0], HV.anzeige[1], HF + .0022, HV.anzeige[2], HV.anzeige[3], true);
    T.nadel = W.gruppe(s => lage(s, [0, -.1, 0], [0, 0, 0], q => zeiger(q, 3.5)), VO[0], .238, VO[1]); // steht bei 3,5 kV senkrecht, gedreht wird um den Fußpunkt
    const N = leinwand(1096, 400, () => {}); T.netz = { t: N, g: N.image.getContext('2d') }; W.eben(new THREE.PlaneGeometry(.274, .1), leuchten({ map: N }), NO[0], .066, NO[1] + .0012);
    // Leuchtschirm: gewölbte Kappe knapp vor dem Glas
    const R = EB.R + .0005, c = leinwand(512, 512, () => {}), geo = new THREE.RingGeometry(1e-4, EB.schirm, 56, 10), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sqrt(R * R - x * x - y * y)); uv.setXY(i, x / (2 * EB.schirm) + .5, y / (2 * EB.schirm) + .5); }
    T.bild = { t: c, g: c.image.getContext('2d') }; T.schirm = W.eben(geo, leuchten({ map: c, side: THREE.DoubleSide }), RO[0], AX, ZK); T.glut = W.punkt(.05, '#ff9a3c', RO[0], AX, ZK + ROHR.folie - .03);
    // Messschieber: liegt auf dem Tisch oder wird vor den Schirm gehalten
    T.lager = W.gruppe(s => lage(s, [0, 0, 0], [0, PI / 2, 0], q => MODELLE.messschieber.baue(q)), LAGER[0], 0, LAGER[1]); T.mess = leer(RO[0], AX, ZK + EB.R + .004);
    const backe = (s, v) => s.kasten('edelstahl', .005, .052, .003, v * .0025, -.022, 0).kasten('edelstahl', .02, .02, .0036, v * .01, -.055, 0); T.fest = W.gruppe(s => { backe(s, -1); s.kasten('edelstahl', .2, .015, .003, .08, -.0555, 0); bild(s, 'ebskala', .16, .0125, .08, -.0555, .0017); }, 0, 0, 0, T.mess); T.lauf = W.gruppe(s => { backe(s, 1); s.kasten('edelstahl', .042, .021, .005, .022, -.0555, .001).zyl('metall', .004, .008, .03, -.041, .001, { n: 14 }); }, 0, 0, 0, T.mess);
    this.ziehgriff(T.lauf, [.07, .1, .03], [.02, -.03, 0], () => 'Messschieber öffnen oder schließen', { wenn: () => this.mess === 1, entlang: [1, 0, 0], beginn: () => this.D, zieh: (d, D) => { this.D = klemm(round((D + d * 2000) * 2) / 2, 0, 70); } });
    this.griff(T.lager, [.26, .05, .09], [0, .01, 0], () => 'Messschieber an den Schirm halten', () => { this.mess = 1; Ton.riegel(); });
    this.ziehgriff(g, [.05, .05, .05], [HO[0] + .068, .172, HF + .01], () => 'Hochspannung drehen: nach rechts ziehen', { entlang: [1, 0, 0], beginn: () => this.kv, zieh: (d, u) => { this.kv = klemm(round((u + d * 25) * 10) / 10, 0, EB.uMax); } });
    this.griff(g, [.3, .12, .06], [NO[0], .07, NO[1]], () => this.heizt ? 'Heizung ausschalten' : 'Heizung einschalten', () => this.schalte()); this.bildVon = ''; this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const an = this.strom, D = dunkelheit(this.raum), s = this.S * (.34 + .66 * D); T.kv(an ? this.kvIst.toFixed(1).padStart(4, '0') : ''); T.nadel.rotation.z = (3.5 - this.kvIst) * 1.38 / 7;
    const key = [this.kvIst.toFixed(2), s.toFixed(2), this.speist].join(); if (key !== this.bildVon) { this.bildVon = key; const { g, t } = T.bild; g.clearRect(0, 0, 512, 512); if (s > .01) this.leuchte(g, 256, 256, 256 / EB.schirm, s); t.needsUpdate = true; const n = T.netz; n.g.clearRect(0, 0, 1096, 400); if (this.speist) { sieben(n.g, '000', 100, 114, 54, '#ff3b30', 'rgba(255,50,40,.09)'); sieben(n.g, '00.0', 334, 114, 54, '#ff3b30', 'rgba(255,50,40,.09)'); n.g.fillStyle = '#ff8a2c'; n.g.fillRect(930, 52, 56, 112); } n.t.needsUpdate = true; }
    T.schirm.visible = s > .01; T.glut.material.opacity = this.waerme * (.35 + .5 * D); T.glut.visible = this.waerme > .02; const l = weich(this.liegt); T.lager.visible = l < .02; T.mess.visible = l >= .02; T.mess.position.set(RO[0] + (LAGER[0] - RO[0]) * (1 - l), .06 + (AX - .06) * l, ZK + EB.R + .004 + .05 * Math.sin(l * PI)); T.fest.position.x = -this.DIst / 2000; T.lauf.position.x = this.DIst / 2000;
  }
  aktualisiere(dt) {
    dt = min(dt, .1); let regt = false; const nach = (n, z, v) => { const d = z - this[n]; if (abs(d) < 1e-4) { this[n] = z; return; } this[n] += klemm(d, -v * dt, v * dt); regt = true; }; nach('waerme', this.speist ? 1 : 0, this.speist ? .28 : .5); nach('kvIst', this.strom ? this.kv : 0, 6); nach('liegt', this.mess, 2); nach('DIst', this.D, 90);
    const D = dunkelheit(this.raum); if (abs(D - (this.dAlt ?? -1)) > .004) { this.dAlt = D; regt = true; } this.zeige(); return regt;
  }
}
