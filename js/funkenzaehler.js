// Funkenzähler für Alpha-Teilchen in A313, aufgebaut nach dem Foto des Besitzers der Sammlung (Dezember 2019): dünner Draht zwischen zwei
// Isolatoren auf blauen Stativfüßen, dicht über einer flachen Metallscheibe, dazu das Hochspannungsnetzgerät bis 25 kV. Das Americium-
// Präparat aus dem Strahlenschutzschrank hängt darüber an einem Isolierstab. Jedes Alpha-Teilchen, das den Draht erreicht, löst einen Funken aus.
// Reichweite: Alpha-Teilchen mit 5,5 MeV kommen in Luft 4,06 cm weit; die 3 µm Gold auf dem Präparat zählen so viel wie 1,31 cm Luft.
// Wie viele der Teilchen einen Funken auslösen und wie schnell sich der Zähler erholt, ist angenommen (guete, erholung).
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, reihe, seiten, tief, drehteil } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, weich, stecker, leitung, leiste, netzstecker } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { hv25, hvAnzeige, HV25 } from './laborgeraete.js';
import { stift } from './strahlenschrank.js';
import { verdunkle, dunkelheit } from './licht.js';
import { FENSTERTISCH } from './plan.js';
import { moebel } from './beweglich.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, min, max, round, random } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_funkenzaehler.mjs benutzt)
export const FZ = { A: 3.33e5, luft: 40.6, gold: 13.1, breite: 2, guete: 1.2e-3, erholung: .12, null_: .01, Uab: 5.4, Uvoll: 6.6, Uselbst: 8, uMax: 12, h: [5, 60] }; // Zerfälle je s; Reichweite und Goldschicht in mm Luft; empfindlicher Streifen um den Draht in mm; Spannungen in kV
export const STOFFE = [['nichts', 0], ['Papier', 55], ['Alufolie', 24], ['Frischhaltefolie', 11]]; // bremsen so stark wie so viele mm Luft
// Schräg fliegende Teilchen haben überall den längeren Weg, darum entscheidet cos ϑ = Weg geradeaus : Reichweite. h: Höhe über dem Draht in mm
export const cosGrenze = (h, stoff = 0) => (h + FZ.gold + STOFFE[stoff][1]) / FZ.luft;
export const anteil = (h, stoff = 0) => { const c = cosGrenze(h, stoff); return c >= 1 ? 0 : FZ.breite * Math.sqrt(1 - c * c) / (2 * Math.PI * h); }; // Teil aller Teilchen, der den Streifen erreicht
export const guete = U => { const q = Math.max(0, Math.min(1, (U - FZ.Uab) / (FZ.Uvoll - FZ.Uab))); return q * q; };
// Funken je Sekunde; nach jedem Funken braucht die Strecke etwas Zeit, bis die Spannung wieder da ist
export function funkenrate(h, U, stoff = 0, ohne = false) { if (U >= FZ.Uselbst) return 16; const n = (ohne ? 0 : FZ.A * anteil(h, stoff) * FZ.guete) * guete(U) + FZ.null_ * guete(U); return n / (1 + n * FZ.erholung); }
export const REICHWEITE = FZ.luft - FZ.gold;
// ---------------------------------------------------------------- Ende der Rechnung

const C = [.1, .04], YS = .186, YD = YS + .006, POST = .21, HO = [-.34, .02], ST = [C[0] - .055, C[1] - .185], GLAS = [.415, -.1], LEISTE = [-.02, .036, -.215], ARM = .024, T0 = .0026; // Scheibe, Höhe von Scheibe und Draht, Isolatoren, Netzgerät, Stativ, leeres Glas
neueMaterialien({
  fzskala: { map: () => leinwand(200, 900, (g, b, h) => { g.fillStyle = '#f3f1e8'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 70; i++) { const y = h - 60 - i * 11.4; g.fillStyle = '#1d2125'; g.fillRect(0, y - 1, i % 10 ? i % 5 ? 46 : 66 : 92, i % 10 ? 2 : 3); if (i % 10 === 0) schrift(g, i, 144, y + 2, 50, '#1d2125', 700); } }), roughness: .6 },
  fzalufolie: { color: '#dfe3e6', roughness: .22, metalness: .9, side: THREE.DoubleSide }, fzfolie: { color: '#eef6f8', roughness: .1, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide },
});
const FOLIEN = [null, 'papier', 'fzalufolie', 'fzfolie'];
function isolator(s, kappe) { // blauer Fuß, geriffelte Keramik, oben geschlitzter Metallstab mit Loch und flacher Kappe
  MODELLE.stativfuss.baue(s, 0, { b: .13, t: .126, h: .026, m: 'gussblau' }); s.zyl('chrom', .0065, .03, 0, .036, 0, { n: 20 }).zyl('isolatorweiss', .0135, .1, 0, .099, 0, { n: 32 }); for (const i of reihe(7)) drehteil(s, 'isolatorweiss', [[.012, -.005], [.0195, -.0012], [.0195, .0012], [.012, .005]], 0, .058 + i * .0135, 0, 0, 0, 0, 34);
  s.zyl('chrom', .0062, .056, 0, .176, 0, { n: 22 }).kasten('schwarz', .0128, .024, .0012, 0, YD - .004, 0).zyl('schwarz', .0021, .013, 0, .168, 0, { ...tief, n: 14 }).zyl(kappe, .0135, .006, 0, .207, 0, { n: 32 });
}
function aufbau(s) {
  hv25(s, ...HO); s.ort(0, 0, 0); for (const v of seiten) lage(s, [C[0] + v * POST, 0, C[1]], [0, v < 0 ? .5 : -.5, 0], q => isolator(q, v < 0 ? 'rot' : 'schwarz')); s.zyl('chrom', .00045, 2 * POST, C[0], YD, C[1], { rz: PI / 2, n: 8 });
  // Metallscheibe auf grauem Fuß mit zwei Stellschrauben
  lage(s, [C[0], 0, C[1]], [0, PI, 0], q => { MODELLE.stativfuss.baue(q, 0, { b: .17, t: .16, h: .03, m: 'guss' }); for (const v of seiten) q.zyl('schwarz', .012, .011, v * .07, .046, -.066, { n: 24 }).zyl('metall', .003, .04, v * .07, .022, -.066, { n: 12 }); }); s.zyl('chrom', .006, YS - .035, C[0], .03 + (YS - .035) / 2, C[1], { n: 24 }).zyl('metall', .012, .018, C[0], YS - .012, C[1], { n: 26 });
  drehteil(s, 'alublank', [[1e-4, 0], [.05, .0002], [.1, .0011], [.124, .0022], [.13, .0032], [.1312, .0021], [.125, .0004], [.1, -.0009], [.05, -.002], [1e-4, -.0022]], C[0], YS, C[1], 0, 0, 0, 80);
  // Stativ hinter der Scheibe mit Skala; die Null liegt auf der Höhe des Drahts, abgelesen wird am Zeiger des Halters
  lage(s, [ST[0], 0, ST[1]], [0, 0, 0], q => MODELLE.stativfuss.baue(q, 0, { b: .19, t: .18, h: .03, m: 'guss' })); s.zyl('chrom', .006, .4, ST[0], .225, ST[1], { n: 24 }); s.kasten('holzhell', .017, .079, .004, ST[0] - .034, YD + ARM + .0342, ST[1] + .006).kasten('schwarz', .036, .006, .006, ST[0] - .014, YD + ARM - .008, ST[1]); s.dazu('fzskala', new THREE.PlaneGeometry(.0154, .0789), ST[0] - .034, YD + ARM + .0342, ST[1] + .0082);
  // Pluspol an den rechten Isolator, Minuspol an die Scheibe
  const F = HO[1] + .004, rechts = C[0] + POST; leitung(s, 'kabelrot', stecker(s, 'kabelrot', HO[0] + HV25.plus[0], HV25.plus[1], F), [[HO[0] + .06, T0, .13], [-.12, T0, .19], [.12, T0, .2], [.3, T0, .18], [.335, .05, .13]], stecker(s, 'kabelrot', rechts, .168, C[1] + .007));
  const K = [C[0] - .002, .118, C[1] + .008]; s.kasten('schwarz', .013, .014, .034, K[0], K[1], K[2] + .008).kasten('metall', .009, .007, .014, K[0], K[1], K[2] - .008); leitung(s, 'kabelblau', stecker(s, 'kabelblau', HO[0] + HV25.minus[0], HV25.minus[1], F), [[HO[0] - .05, T0, .11], [-.2, T0, .145], [-.02, T0, .14], [.075, .03, .115]], [[K[0], K[1], K[2] + .025], [K[0], K[1] - .004, K[2] + .045]]);
  leiste(s, LEISTE[0], LEISTE[2]); leitung(s, 'schwarz', [[HO[0] + .04, .04, HO[1] - .242], [HO[0] + .04, .035, HO[1] - .256]], [[-.2, T0, -.25]], netzstecker(s, LEISTE[0] - .084, LEISTE[2]), .0032);
  lage(s, [GLAS[0], 0, GLAS[1]], [0, -PI / 2, 0], q => MODELLE.amglas.baue(q, 1, { leer: true }));
}
MODELLE.funkenzaehler = { baue: aufbau, schatten: [.26] };

export class Funkenzaehler extends Messplatz {
  titel = 'Funkenzähler für Alpha-Teilchen';
  wissen = '<li><b>So funktioniert er</b> · Zwischen Draht und Scheibe liegen einige tausend Volt, gerade zu wenig für einen Funken. Ein Alpha-Teilchen schlägt auf seinem Weg Elektronen aus den Luftmolekülen: Es ionisiert die Luft. Am dünnen Draht ist das Feld so stark, dass daraus eine Lawine wird und ein Funke überspringt.</li><li><b>Alpha-Teilchen</b> · Kerne aus zwei Protonen und zwei Neutronen. Weil sie so stark ionisieren, verlieren sie ihre Energie schnell und kommen in Luft nur wenige Zentimeter weit.</li><li><b>Reichweite</b> · Ohne Hindernis kämen die Alpha-Teilchen von Americium-241 in Luft rund 4 cm weit. Auf dem Präparat liegt aber eine dünne Schicht Gold.</li><li><b>Warum nicht Beta und Gamma?</b> · Sie ionisieren viel schwächer und lösen hier keinen Funken aus.</li><li><b>Zufall</b> · Niemand kann vorhersagen, wann der nächste Kern zerfällt. Deshalb schwankt die Zahl, auch wenn du nichts änderst.</li><li><b>Vorsicht</b> · Nur die Lehrkraft baut auf: Das Präparat fasst sie mit der Pinzette an, die Hochspannung steht dabei auf null. Danach kommt das Präparat sofort zurück in sein Glas. Hände waschen.</li>';
  constructor(app) {
    super(); const T = moebel.find(T => T.raum === FENSTERTISCH[0] && T.plan.x === FENSTERTISCH[1] && T.plan.z === FENSTERTISCH[2]), vorher = T?.aktion.geraet, glas = t => t.modell === 'amglas'; this.richteEin(app, { name: 'Funkenzähler mit Americium-Präparat', kurz: 'Funkenzähler', modell: 'funkenzaehler', mass: [.96, .46, .5], stamm: FENSTERTISCH, teile: glas, einzeln: t => glas(t) || t.modell === 'hv25', leiste: LEISTE }); this.t.u = ['funken', 'americium']; if (T) T.aktion.geraet = vorher; this.beginne(); // V am leeren Tisch bleibt beim Millikan-Versuch
    const zahlbild = (g, b, h) => this.zeichneListe(g, b, h);
    this.felder = [
      this.wahl('Versuch', 'art', ['Reichweite', 'Abschirmung'], i => this.waehle(i)), this.regler('Hochspannung', 'U', 0, FZ.uMax, .1, 'kV', 1), { ...this.regler('Höhe über dem Draht', 'h', ...FZ.h, 1, 'mm', 0, v => this.setzeH(v)) }, this.wahl('Dazwischen', 'stoff', STOFFE.map(q => q[0]), i => { this.stoff = i; this.brich(); Ton.riegel(); }),
      { art: 'bild', name: 'Draht und Scheibe, vergrößert', b: 340, h: 276, zeichne: (g, b, h) => this.zeichneNah(g, b, h) },
      tasten(knopf(() => this.lauf ? 'Zählung abbrechen' : '10 s lang zählen', () => this.lauf ? this.brich() : this.zaehle(), true), knopf(() => this.hell ? 'Raum erhellen' : 'Raum abdunkeln', () => this.hell ? this.erhelle() : this.verdunkle())),
      { art: 'bild', name: 'Strichliste', b: 340, h: 84, zeichne: zahlbild, wenn: () => !!this.lauf || this.letzte !== null }, tasten(knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Funken in 10 s', b: 340, h: 236, zeichne: (g, b, h) => tabelle(g, b, h, [['Höhe / mm', 60], ['dazwischen', 176], ['Funken', 288]], this.liste.slice(-9).map(q => [q.h, STOFFE[q.stoff][0], q.n])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Funken über der Höhe, nichts dazwischen', b: 340, h: 200, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, 60, 'Höhe in mm'], y: [0, 70, 'Funken in 10 s'], rand: [38, 18, 14, 28] }, [{ farbe: '#ffd05a', punkte: this.liste.filter(q => !q.stoff).map(q => [q.h, min(70, q.n)]).sort((a, c) => a[0] - c[0]) }]), wenn: () => !this.art && this.liste.filter(q => !q.stoff).length > 1 },
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Draht und Präparat'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
    ]; this.tasten = { KeyP: () => this.lauf ? this.brich() : this.zaehle(), KeyL: () => this.hell ? this.erhelle() : this.verdunkle() };
  }
  beginne() { Object.assign(this, { U: 0, uIst: 0, h: 60, hIst: 60, stoff: 0, blatt: 0, blattweg: 1, nah: 0, liste: [], lauf: null, letzte: null, funke: 0, fx: 0, zack: 0, art: 0 }); }
  waehle(i) { Object.assign(this, { art: i, h: i ? 10 : 60, stoff: 0 }); this.brich(); } // 0 Reichweite, 1 Abschirmung
  setzeH(v) { if (v !== this.h) this.brich(); this.h = v; }
  brich() { if (this.lauf) { this.lauf = null; this.app.melde('Zählung abgebrochen: Beim Zählen bleibt alles, wie es ist.', 3500); } this.letzte = null; }
  zaehle() { this.lauf = { t: 10, n: 0 }; this.letzte = null; Ton.riegel(); this.app.unruhe(12000); }
  verdunkle() { if (this.hell) return; this.hell = verdunkle(this.raum, 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(); }
  tipp() {
    const leer = this.liste.filter(q => !q.stoff); if (this.anschluss && this.steck === 1 && !this.anschluss.S.ein) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (this.U >= FZ.Uselbst) return 'Jetzt funkt es von allein, auch ohne Alpha-Teilchen. Drehe so weit zurück, bis es gerade aufhört.';
    if (this.U < FZ.Uab) return 'Drehe die Hochspannung langsam hoch, bis es von allein funkt. Drehe dann ein Stück zurück.'; if (this.art) return !leer.length ? 'Zähle zuerst ohne Hindernis: 10 Sekunden lang bei 10 mm Höhe.' : new Set(this.liste.map(q => q.stoff)).size < 4 ? 'Halte nacheinander Papier, Alufolie und Frischhaltefolie dazwischen und zähle jedes Mal.' : 'Welcher Stoff lässt Alpha-Teilchen durch? Suche mit ihm die neue Reichweite.'; if (!this.liste.length && this.h > 40) return 'Senke das Präparat langsam ab. Bei welcher Höhe springt der erste Funke?'; if (this.lauf) return 'Nichts verändern und zählen …';
    if (leer.length < 5) return 'Zähle bei mindestens fünf Höhen je 10 Sekunden lang. Suche die Höhe, ab der kein Funke mehr kommt.'; return 'Vergleiche deine Reichweite mit den 4 cm, die Alpha-Teilchen von Americium in Luft schaffen. Woran kann der Unterschied liegen?';
  }
  blick() { const w = this.t.ort.g; return this.nah === 1 ? { mitte: this.welt(C[0], YD + .014, C[1]), w, a: 0, b: .075, breite: .11, hoch: .085, von: .2, bis: .9 } : { mitte: this.welt(.02, .19, -.02), w, a: -.1, b: .22, breite: .94, hoch: .44, von: .5, bis: 1.6 }; }
  zeichneNah(g, b, h) { // Blick von vorn, 1 mm = 3,7 Punkte
    const D = dunkelheit(this.raum), f = 3.7, x = b / 2 + 10, y = h - 40, grau = (a, d) => { const v = round(a + (d - a) * D); return `rgb(${v},${v + 3},${v + 8})`; }; g.fillStyle = grau(78, 10); g.fillRect(0, 0, b, h); g.fillStyle = grau(176, 44); g.fillRect(44, y + 6 * f, b - 44, 9); g.fillStyle = grau(210, 74); g.fillRect(44, y + 6 * f, b - 44, 2);
    g.fillStyle = grau(236, 92); g.fillRect(0, 0, 40, h); for (let i = 0; i <= 60; i++) { const Y = y - i * f; g.fillStyle = '#15181c'; g.fillRect(40 - (i % 10 ? i % 5 ? 7 : 10 : 14), Y - .5, 14, 1); if (i % 10 === 0) schrift(g, i, 14, Y + 1, 13, '#15181c', 700); } g.fillStyle = grau(236, 92); g.fillRect(40, 0, 0, h);
    g.strokeStyle = grau(232, 128); g.lineWidth = 1.6; strich(g, 44, y, b, y); const Y = y - this.hIst * f, S = 10 * f / 2; g.fillStyle = D > .5 ? '#6d5529' : '#c8a052'; g.fillRect(x - S, Y - 34 * f, 2 * S, 34 * f); g.fillStyle = D > .5 ? '#4d3b1c' : '#98783c'; g.fillRect(x + S * .4, Y - 34 * f, S * .6, 34 * f); g.fillStyle = '#e8bf4a'; g.fillRect(x - .9 * f, Y - 1, 1.8 * f, 2.4);
    if (this.blatt) { const v = weich(this.blattweg) * 200; g.fillStyle = [null, grau(240, 120), grau(200, 110), 'rgba(225,240,245,.35)'][this.blatt]; g.fillRect(x - 20 * f + v, Y + 2 * f - 1, 40 * f, this.blatt === 1 ? 2.4 : 1.6); }
    if (this.funke > 0) { const X = x + this.fx * f, z = reihe(6).map(i => [X + (i % 5 ? [0, 4, -3, 3, -2][i] : 0) * (this.zack % 2 ? -1 : 1), y + i / 5 * 6 * f]); for (const [w, c] of [[7, 'rgba(120,110,255,.35)'], [2, '#e6e6ff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); z.forEach(([a, c], i) => i ? g.lineTo(a, c) : g.moveTo(a, c)); g.stroke(); } }
  }
  zeichneListe(g, b, h) { const n = this.lauf ? this.lauf.n : this.letzte; g.fillStyle = '#151b2c'; g.fillRect(0, 0, b, h); g.strokeStyle = '#f0f2f4'; g.lineWidth = 2; for (let i = 0; i < min(n, 140); i++) { const q = floor5(i), x = 12 + q % 14 * 23, y = 9 + Math.floor(q / 14) * 25; i % 5 < 4 ? strich(g, x + i % 5 * 4, y, x + i % 5 * 4, y + 17) : strich(g, x - 3, y + 14, x + 16, y + 3); } schrift(g, this.lauf ? `noch ${Math.ceil(this.lauf.t)} s` : 'fertig', b - 10, h - 13, 16, this.lauf ? '#ffd05a' : '#8fe0a0', 600, 'right'); }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.hv = hvAnzeige(W, ...HO);
    // Halter: Muffe am Stativ, Isolierstab nach vorn, Klemmring um den Stift; Ursprung ist die strahlende Fläche
    T.halter = W.gruppe(s => { const z = ST[1] - C[1], x = ST[0] - C[0]; stift(s); s.zyl('isolatorweiss', .0085, .014, 0, ARM, 0, { n: 28 }).rohr('isolatorweiss', [[0, ARM, -.006], [x / 2, ARM, z / 2], [x, ARM, z]], .005, 18).kasten('klemmschwarz', .028, .03, .03, x, ARM, z).zyl('schwarz', .008, .018, x + .022, ARM, z, { rz: PI / 2, n: 20 }).kasten('rot', .014, .0012, .002, x - .021, ARM, z + .0106); }, C[0], YD + .06, C[1]);
    T.blatt = FOLIEN.map(m => m && W.gruppe(s => s.kasten(m, .04, .0003, .04, 0, 0, 0).kasten('klemmschwarz', .012, .003, .012, 0, 0, -.022).rohr('isolatorweiss', [[0, .001, -.026], [-.013, .004, -.05], [-.022, ARM - .006, -.078], [-.029, ARM, -.1]], .0022, 10), 0, -.002, 0, T.halter));
    T.blitze = reihe(3).map(i => { const p = reihe(6).map(k => new THREE.Vector3((k % 5 ? [0, .0011, -.0009, .0008, -.0006][k] : 0) * (i === 1 ? -1 : 1), -k / 5 * .006, (k % 5 ? .0007 * Math.sin(k * 2 + i * 2) : 0))); const m = W.eben(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'catmullrom', .1), 14, .00022, 5), new THREE.MeshBasicMaterial({ color: '#dcdcff', toneMapped: false }), C[0], YD, C[1]); m.visible = false; return m; }); T.schein = W.punkt(.022, '#8d84ff', C[0], YD - .003, C[1] + .001); T.schein.visible = false;
    this.ziehgriff(T.halter, [.07, .1, .22], [0, .02, -.08], () => 'Präparat heben oder senken', { wenn: () => !this.lauf, entlang: [0, 1, 0], beginn: () => this.h, zieh: (d, h) => { this.setzeH(klemm(round(h + d * 1000), ...FZ.h)); } });
    this.ziehgriff(g, [.05, .05, .05], [HO[0] + HV25.knopf[0], HV25.knopf[1], HO[1] + .01], () => 'Hochspannung drehen: nach rechts ziehen', { entlang: [1, 0, 0], beginn: () => this.U, zieh: (d, u) => { this.U = klemm(round((u + d * 40) * 10) / 10, 0, FZ.uMax); } }); this.zeige();
  }
  zeige() { const T = this.T; if (!T) return; T.hv.zeige(this.strom, this.uIst); T.halter.position.y = YD + this.hIst / 1000; T.blatt.forEach((m, i) => { if (m) { m.visible = i === this.blatt; m.position.x = weich(this.blattweg) * .09; } }); const an = this.funke > 0, x = C[0] + this.fx / 1000; T.blitze.forEach((m, i) => { m.visible = an && i === this.zack; m.position.x = x; }); T.schein.visible = an; T.schein.position.x = x; T.schein.material.opacity = .35 + .6 * dunkelheit(this.raum); }
  // Einen Funken zeigen: irgendwo dort, wo die Teilchen den Draht noch erreichen
  zuende(selbst) { const c = min(1, cosGrenze(this.hIst, this.stoff)), w = selbst ? 115 : min(110, this.hIst * Math.sqrt(1 - c * c) / c + 1); this.funke = .07; this.zack = (this.zack + 1 + (random() < .5)) % 3; this.fx = (random() * 2 - 1) * w * (selbst ? 1 : Math.sqrt(random())); if (this.lauf) this.lauf.n++; const d = this.welt(C[0], YD, C[1]).distanceTo(this.app.kamera.position); if (d < 7) Ton.funke(0, .3 / (1 + .2 * d * d)); }
  aktualisiere(dt) {
    let regt = this.funke > 0; const nach = (n, z, v) => { const d = z - this[n]; if (abs(d) < 1e-3) { this[n] = z; return; } this[n] += klemm(d, -v * dt, v * dt); regt = true; }; nach('uIst', this.strom ? this.U : 0, 9); nach('hIst', this.h, 60);
    if (this.blatt !== this.stoff) { if (!this.blatt || this.blattweg >= 1) { this.blatt = this.stoff; this.blattweg = 1; } else nach('blattweg', 1, 4); regt = true; } else if (this.blatt) nach('blattweg', 0, 4); this.funke = max(0, this.funke - dt);
    const n = funkenrate(this.hIst, this.uIst, this.blattweg < .3 ? this.blatt : 0); if (n > .001 && random() < 1 - Math.exp(-n * dt)) { this.zuende(this.uIst >= FZ.Uselbst); regt = true; } if (this.lauf) { regt = true; this.lauf.t -= dt; if (this.lauf.t <= 0) { this.letzte = this.lauf.n; this.liste.push({ h: this.h, stoff: this.stoff, n: this.lauf.n }); if (this.liste.length > 24) this.liste.shift(); this.lauf = null; Ton.glocke?.(); } }
    const D = dunkelheit(this.raum); if (abs(D - (this.dAlt ?? -1)) > .004) { this.dAlt = D; regt = true; } this.zeige(); return regt || n > .001;
  }
}
const floor5 = i => Math.floor(i / 5);
