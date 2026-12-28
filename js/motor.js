// Experimentiermotor mit Handantrieb (Fotos 121438, 121452). Er steht auf dem Schrank
// in A314 und ist ein Lehrmittel wie jedes andere: nehmen, abstellen, zurückstellen.
// Auf dem Tisch kommt eine Lampenplatte dazu; dreht man die Kurbel, wird der Motor
// zum Generator und die Fahrradlampe leuchtet.
//
// Angenommen sind: Übersetzung 1:4 im Getriebe und 50:14,5 am Riemen, ein Feld aus
// Dauermagneten, 0,33 V je Umdrehung und Sekunde, 3 Ω im Anker. Bei gut anderthalb
// Kurbelumdrehungen in der Sekunde bekommt die Lampe (6 V, 2,4 W) ihre Nennspannung.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { mat, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { moebel } from './beweglich.js';
import { raeumeTisch } from './versuchsaufbau.js';
import { ring, bild, schrift, strich, flaeche, lichtfleck, tief, quer, seiten, reihe } from './nachbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const PI = Math.PI, { sin, cos, abs, sqrt, hypot } = Math, klemm = (x, a, b) => Math.min(b, Math.max(a, x)), stufe = (x, a, b) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, zahl = (x, n = 0) => x.toFixed(n).replace('.', ',').replace('-', '−');
const HEIM = [4.7, 2.06, .36], BRETT = .016, WELLE = [0, BRETT + .165, 0], RIEMEN = .05, SCHEIBE = [.39, BRETT + .118], KURBEL = [.39, BRETT + .088, .126], ARM = .066, R1 = .0145, R2 = .05, LAMPEN = [.172, .228], LZ = .098;
export const GEN = { getriebe: 4, riemen: R2 / R1, proU: .33, innen: 3, U: 6, P: 2.4, reibung: .1 }; // proU: Effektivwert in V bei einer Umdrehung je Sekunde
export const UEBER = GEN.getriebe * GEN.riemen, KALT = .1, widerstand = th => GEN.U ** 2 / GEN.P * (KALT + (1 - KALT) * th); // th = Temperatur der Wendel, 1 = Nennbetrieb

neueMaterialien({ birnenglas: { color: '#eef2ee', roughness: .03, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2.6, glasrand: .8 }, lampenplatte: flaeche(400, 200, '#26282c', (g, b, h) => { g.strokeStyle = '#e8e8e2'; g.lineWidth = 4; for (const x of [96, 304]) { g.beginPath(); g.arc(x, 100, 40, 0, 7); g.stroke(); } strich(g, 96, 140, 96, 176); strich(g, 304, 140, 304, 176); strich(g, 40, 176, 360, 176); strich(g, 96, 60, 96, 24); strich(g, 304, 60, 304, 24); strich(g, 40, 24, 360, 24); schrift(g, '6 V', 200, 82, 32, '#e8e8e2'); schrift(g, '2,4 W', 200, 120, 32, '#e8e8e2'); }, { roughness: .5 }) });

// ---------------------------------------------------------------- Was stillsteht: Brett, Winkelplatte, Ständer, Säule des Handantriebs
function fest(s) {
  const y = WELLE[1] - BRETT, polschuh = () => { const f = new THREE.Shape(); f.moveTo(-.056, .016); f.lineTo(-.014, .098); f.absarc(0, .094, .0145, PI - .28, .28, true); f.lineTo(.056, .016); f.lineTo(.0455, .013); f.absarc(0, 0, .0473, .28, PI - .28, false); return new THREE.ExtrudeGeometry(f, { depth: .026, bevelEnabled: true, bevelSize: .001, bevelThickness: .001, bevelSegments: 1, curveSegments: 20 }); };
  s.kasten('dunkelholz', .69, BRETT, .24, .2, BRETT / 2, .01); s.ort(0, BRETT, 0);
  s.kasten('hammerschlag', .25, .014, .19, 0, .007, 0).kasten('hammerschlag', .25, .29, .014, 0, .159, -.088); for (const v of seiten) { for (const Y of [.27, .055]) { s.kasten('metall', .014, .038, .003, v * .108, Y, -.0795); for (const d of seiten) s.zyl('schwarz', .0036, .004, v * .108, Y + d * .01, -.078, { ...tief, n: 12 }); } s.zyl('schwarz', .017, .001, v * .045, .04, -.0805, { ...tief, n: 24 }); }
  s.zyl('chrom', .1, .012, 0, y, -.075, { ...tief, n: 64 }); for (const i of reihe(12)) { const a = i * PI / 6 + .26; s.zyl(i % 3 ? 'schwarz' : 'metall', i % 3 ? .0028 : .007, .002, cos(a) * .083, y + sin(a) * .083, -.068, { ...tief, n: 14 }); } s.zyl('blaulack', .062, .01, 0, y, -.064, { ...tief, n: 48 });
  for (const v of seiten) s.dazu('blaulack', polschuh(), 0, y, -.058, 0, 0, v > 0 ? 0 : PI).zyl('metall', .0085, .007, 0, y + v * .088, -.028, { ...tief, n: 6 });
  ring(s, 'alu', .0185, .0032, 0, y, .004, 0, 0, 0, PI * 1.2); for (const v of seiten) s.kasten('alu', .015, .013, .015, v * .0255, y - .006, .004); s.kasten('schwarz', .009, .026, .012, .005, y + .026, .002, 0, 0, -.12).rohr('papier', [[.006, y + .038, .002], [.012, y + .06, .0], [.05, y + .075, -.02], [.09, y + .1, -.06], [.1, y + .12, -.078]], .0022, 6);
  // Handantrieb: graue Säule aus Guss mit Getriebe, hinten die Riemenscheibe, vorn die Kurbel
  const X = SCHEIBE[0], P = SCHEIBE[1] - BRETT, K = KURBEL[1] - BRETT, z = .088; s.kasten('guss', .13, .012, .085, X, .006, .082).zyl('guss', .043, .022, X, .022, z, { r2: .03, n: 36 }); for (const a of seiten) for (const b of seiten) s.zyl('metall', .005, .004, X + a * .053, .0135, .082 + b * .032, { n: 6 });
  s.dazu('guss', new THREE.CapsuleGeometry(.0285, .092, 10, 32), X, .078, z).zyl('guss', .033, .009, X, .1, z, { n: 40 }).zyl('guss', .02, .026, X, P, .066, { ...tief, n: 32 }).zyl('guss', .026, .006, X, P, .0585, { ...tief, n: 32 }).zyl('guss', .0235, .014, X, K, .113, { ...tief, n: 32 }).zyl('hammer', .0275, .005, X, K, .1165, { ...tief, n: 36 }).zyl('metall', .006, .012, X, K, .123, { ...tief, n: 18 }); for (const i of reihe(4)) s.zyl('metall', .0026, .003, X + cos(i * PI / 2 + PI / 4) * .0215, K + sin(i * PI / 2 + PI / 4) * .0215, .1195, { ...tief, n: 6 });
  s.ort(0, 0, 0);
}
// ---------------------------------------------------------------- Was sich dreht oder leuchtet
function riemenweg() { // offener Riemen um beide Scheiben; Punkte und Längen im Umlaufsinn
  const [x1, y1] = WELLE, [x2, y2] = SCHEIBE, d = hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), b = Math.acos((R1 - R2) / d), p = []; const bogen = (x, y, r, von, bis, n) => { for (let i = 0; i <= n; i++) { const w = von + (bis - von) * i / n; p.push([x + r * cos(w), y + r * sin(w), RIEMEN]); } };
  bogen(x1, y1, R1, a + b, a - b + 2 * PI, 12); bogen(x2, y2, R2, a - b, a + b, 26); p.push(p[0]); const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, l };
}
const WEG = riemenweg();
function bewegliches(raum, endung, ziel, mitLampen) {
  const B = { netze: [] }, teil = (baue, x = 0, y = 0, z = 0, o = ziel) => { const s = new Sammler(raum), g = new THREE.Group(); baue(s); s.fertig(g, n => mat(n + endung, raum)); g.position.set(x, y, z); o.add(g); for (const n of g.children) n.userData.klar = n.material.opacity < 1; B.netze.push(...g.children); return g; };
  B.laeufer = teil(s => { for (const v of seiten) s.kasten('tuerkis', .07, .008, .034, 0, v * .037, -.042).kasten('wicklung', .052, .026, .038, 0, v * .02, -.042).kasten('tuerkis', .0045, .016, .038, v * .034, 0, -.042); s.kasten('tuerkis', .062, .012, .03, 0, 0, -.042).zyl('alublank', .019, .008, 0, 0, -.02, { ...tief, n: 32 }); for (const i of reihe(5)) s.zyl(i % 2 ? 'schwarz' : 'kupfer', .0128, i % 2 ? .003 : .0062, 0, 0, -.012 + i * .0048, { ...tief, n: 30 }); for (const v of seiten) s.kasten('schwarz', .0016, .0014, .0068, 0, v * .0126, .0072); s.zyl('papier', .0125, .004, 0, 0, .013, { ...tief, n: 30 }).zyl('metall', .004, .07, 0, 0, .03, { ...tief, n: 16 }).zyl('schwarz', .0115, .006, 0, 0, RIEMEN, { ...tief, n: 26 }); for (const v of seiten) s.zyl('schwarz', .0165, .0025, 0, 0, RIEMEN + v * .0042, { ...tief, n: 28 }).zyl('papier', .0022, .0004, .0105, 0, RIEMEN + v * .0057, { ...tief, n: 12 }); }, ...WELLE);
  B.scheibe = teil(s => { s.zyl('hellgrau', R2 - .003, .008, 0, 0, 0, { ...tief, n: 64 }); for (const v of seiten) { s.zyl('hellgrau', R2 + .002, .003, 0, 0, v * .0055, { ...tief, n: 64 }).zyl('metall', .009, .004, 0, 0, v * .008, { ...tief, n: 24 }); for (const i of reihe(4)) s.zyl('anthrazit', .0085, .0006, cos(i * PI / 2) * .029, sin(i * PI / 2) * .029, v * .0072, { ...tief, n: 24 }); } }, SCHEIBE[0], SCHEIBE[1], RIEMEN);
  B.kurbel = teil(s => { s.zyl('metall', .0115, .01, 0, 0, .005, { ...tief, n: 28 }).kasten('metall', .013, ARM, .006, 0, -ARM / 2, .006).zyl('metall', .0075, .006, 0, -ARM, .006, { ...tief, n: 24 }).zyl('metall', .003, .058, 0, -ARM, .034, { ...tief, n: 12 }); s.dazu('schwarz', new THREE.LatheGeometry([[.0001, 0], [.0075, .001], [.0095, .012], [.0088, .03], [.0098, .046], [.0066, .052], [.0001, .0525]].map(p => new THREE.Vector2(...p)), 28), 0, -ARM, .013, PI / 2); }, ...KURBEL);
  teil(s => s.rohr('schwarz', WEG.p, .0017, 6, false)); B.marke = teil(s => s.kasten('papier', .012, .0041, .0041, 0, 0, 0));
  if (!mitLampen) return B; // Lampenplatte mit zwei Fahrradlampen, rote und blaue Leitung zu den Bürsten
  B.lampen = teil(s => { const y = BRETT, X = (LAMPEN[0] + LAMPEN[1]) / 2; s.kasten('schwarz', .13, .012, .05, X, y + .006, LZ); bild(s, 'lampenplatte', .1, .05, X, y + .0123, LZ, -PI / 2); for (const x of LAMPEN) { s.zyl('weiss', .0125, .012, x, y + .018, LZ, { r2: .0115, n: 28 }).zyl('messing', .0068, .011, x, y + .0285, LZ, { n: 22 }); for (const i of reihe(4)) ring(s, 'messing', .0069, .0006, x, y + .026 + i * .0024, LZ, PI / 2); s.zyl('metall', .0004, .012, x - .0024, y + .039, LZ, { n: 5 }).zyl('metall', .0004, .012, x + .0024, y + .039, LZ, { n: 5 }); s.dazu('birnenglas', new THREE.LatheGeometry([[.0062, 0], [.0072, .003], [.0112, .0095], [.0118, .014], [.0098, .0202], [.0052, .0246], [.0001, .0258]].map(p => new THREE.Vector2(...p)), 32), x, y + .034, LZ); } for (const [v, m] of [[-1, 'rot'], [1, 'blau']]) s.zyl(m, .0052, .014, X - .056, y + .019, LZ + v * .013, { n: 18 });
    s.rohr('rot', [[.034, WELLE[1] - .006, .006], [.055, WELLE[1] - .02, .025], [.085, .1, .055], [.105, .05, .078], [X - .062, y + .024, LZ - .013]], .0019, 8, 9).rohr('blau', [[-.034, WELLE[1] - .006, .006], [-.05, WELLE[1] - .03, .03], [-.045, .09, .068], [.0, y + .012, .105], [.07, y + .006, .116], [.11, y + .012, .114], [X - .062, y + .024, LZ + .013]], .0019, 8, 9); });
  const leuchten = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, ...o }); B.licht = LAMPEN.map(x => { const g = new THREE.Group(); g.position.set(x, BRETT + .0452, LZ); ziel.add(g); g.visible = false; const w = new THREE.Mesh(new THREE.TorusGeometry(.0022, .0005, 6, 20, PI), leuchten({})), a = new THREE.Mesh(new THREE.SphereGeometry(.0098, 18, 12), leuchten({})), h = leuchten({ map: lichtfleck(), side: THREE.DoubleSide }); [0, 1, 2].forEach(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15), h); m.rotation.y = i * PI / 3; m.renderOrder = 4; g.add(m); }); a.renderOrder = 3; g.add(w, a); const b = new THREE.Mesh(new THREE.PlaneGeometry(.236, .236), leuchten({ map: lichtfleck(), blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 })); b.rotation.x = -PI / 2; b.position.set(0, BRETT + .0008 - g.position.y, .012 - LZ); g.add(b); return { g, w, a, h, b }; }); return B;
}
MODELLE.motor = { baue: fest, laengs: true, schatten: [.42] };

// ---------------------------------------------------------------- Kurbeln, Spannung, Lampe
const LAST = ['nichts', '1 Lampe', '2 Lampen'], ABGRIFF = ['Kommutator', 'Schleifringe'], MESSUNG = ['Mittelwert', 'Effektivwert']; // Gleich- oder Wechselstrombereich des Messgeräts
class Motor {
  titel = 'Generator mit Handkurbel'; dreht = false; haelt = false; tempo = 1.2; w = 0; phi = 0; psi = 0; last = 1; abgriff = 0; th = [0, 0]; heiss = [0, 0]; kaputt = [false, false]; U = 0; I = 0; P = 0; F = 0; zug = null;
  constructor(app) {
    this.app = app; const platz = this.platz = new THREE.Group(); platz.position.set(...HEIM); gruppe(app.welt, 'A314').add(platz); this.schau = new THREE.Group(); platz.add(this.schau); { const s = new Sammler('A314'); fest(s); s.fertig(this.schau); bewegliches('A314', '', this.schau, false); }
    const K = new THREE.Box3().setFromObject(this.schau), ich = this, t = this.t = { n: 'Experimentiermotor mit Handkurbel', form: 'Motor', u: [], modell: 'motor', stufe: 0, platz: 0, draussen: false, geraet: this, mass: K.getSize(new THREE.Vector3()), dazu: (k, raum) => this.baueTeile(k, raum) }; t.bogen = { stand: true, s: { drin: platz }, teile: [t], laden: async () => {}, zeige: () => { this.schau.visible = !t.draussen; if (!t.draussen) this.halt(); app.unruhe(300); } }; lehr.teile.push(t);
    const k = new THREE.Mesh(new THREE.BoxGeometry(.72, .34, .3)); k.visible = false; k.position.set(.2, .17, .02); this.oben = k.userData.aktion = { raeume: ['A314'], reichweite: 3.2, get teil() { return lehr.hand === t ? null : t; }, get geraet() { return t.draussen ? null : ich; }, text: () => lehr.hand === t ? 'zurückstellen · ' + t.n : 'nehmen · ' + t.n, tun: () => lehr.hand === t ? lehr.legeZurueck() : t.draussen || lehr.nimm(t) }; platz.add(k);
    // V am leeren Tisch auf der Fensterseite holt den Motor vom Schrank
    const T = this.stamm = moebel.find(T => T.raum === 'A314' && T.plan.x === 2.86 && T.plan.z === 6.5); if (T) T.aktion.geraet = { get raum() { return app.steuerung.raum; }, get knopf() { return t.draussen && t.raum === app.steuerung.raum ? 'Zum Kurbelmotor' : 'Kurbelmotor vom Schrank holen'; }, hole: () => ich.hole(T) };
    this.felder = [
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Kurbel (K), oder Leertaste gedrückt halten', text: () => this.dreht ? 'Kurbel loslassen' : 'Kurbeln', tun: () => { this.dreht = !this.dreht; app.unruhe(); } }] },
      { art: 'regler', name: 'Umdrehungen der Kurbel je Sekunde', min: .2, max: 2.5, stufe: .05, sprung: .1, lies: () => this.tempo, stelle: v => { this.tempo = v; app.unruhe(); }, text: v => zahl(v, 2) },
      { art: 'wahl', name: 'Angeschlossen', werte: LAST, lies: () => this.last, stelle: i => this.schliesseAn(i) },
      { art: 'wahl', name: 'Abgriff am Anker', werte: ABGRIFF, lies: () => this.abgriff, stelle: i => { this.abgriff = i; app.unruhe(); } },
      { art: 'knoepfe', wenn: () => this.kaputt.some(Boolean), liste: [{ text: () => 'Neue Lampe einschrauben', tun: () => { this.kaputt = [false, false]; this.heiss = [0, 0]; Ton.rad(); app.unruhe(); } }] },
      { art: 'bild', name: 'Spannung im Zeitverlauf', b: 340, h: 150, zeichne: (g, b, h) => this.verlauf(g, b, h) },
      { art: 'werte', liste: [[() => 'Spannung (' + MESSUNG[this.abgriff] + ')', () => zahl(this.U, 1) + ' V'], [() => 'Stromstärke (' + MESSUNG[this.abgriff] + ')', () => zahl(this.I, 2) + ' A'], ['Kraft an der Kurbel', () => zahl(this.F, 1) + ' N']] },
    ];
    this.extra = { text: () => 'Zurückstellen', titel: 'Motor wieder auf den Schrank stellen', tun: () => this.abbauen() }; this.tasten = { KeyK: () => { this.dreht = !this.dreht; app.unruhe(); } };
  }
  get raum() { return this.t.raum; }
  get knopf() { return this.t.draussen ? 'Kurbeln und messen' : 'Herunterholen und aufbauen'; }
  get n() { return this.w / (2 * PI) * UEBER; }
  wissen = '<li><b>Motor als Generator:</b> Dreht man den Anker im Magnetfeld, entsteht zwischen den Bürsten eine Spannung. Sie wächst mit der Drehzahl.</li><li><b>Kraft an der Kurbel:</b> Drehe gleich schnell mit und ohne Lampe. Die elektrische Energie kommt aus deinem Arm: Mit Lampe geht es schwerer.</li><li><b>Kommutator oder Schleifringe:</b> Der Kommutator polt bei jeder halben Umdrehung um, die Spannung pulsiert, wechselt aber ihr Vorzeichen nicht. An den Schleifringen liegt Wechselspannung.</li><li><b>Drehzahl:</b> An den Schleifringen gehört zu jeder Umdrehung des Ankers eine Schwingung. Lies die Schwingungsdauer im Diagramm ab: Wie oft dreht sich der Anker, während die Kurbel einmal herumgeht? (Im Handantrieb steckt noch ein Getriebe 1 : 4.)</li><li><b>Nennspannung:</b> Bei welchem Tempo bekommt die Lampe 6 V? Bei viel mehr brennt sie durch.</li>';
  tipp() {
    if (this.kaputt[0] || (this.last === 2 && this.kaputt[1])) return 'Die Wendel ist durchgebrannt, die Spannung war zu hoch. Schraube eine neue Lampe ein und kurble langsamer.';
    if (abs(this.w) < .4) return 'Ziehe die Kurbel mit der Maus oder dem Finger im Kreis, drücke „Kurbeln“ oder halte die Leertaste.'; if (!this.last) return 'Ohne Lampe fließt kein Strom, die Kurbel läuft leicht. Schließe eine Lampe an und vergleiche die Kraft.';
    const h = this.th[0]; return h < .5 ? 'Es fließt schon Strom, aber die Wendel ist noch zu kalt zum Leuchten. Drehe schneller.' : h < .86 ? 'Die Lampe glimmt und flackert im Takt der Umdrehungen. Was passiert, wenn du schneller drehst?' : h < 1.1 ? 'Die Lampe leuchtet hell. Lies ab, wie viel Kraft du dafür brauchst.' : 'Vorsicht, die Lampe leuchtet zu hell. Lange hält sie das nicht aus.';
  }
  baueTeile(k, raum) { // wird beim Herunternehmen aufgerufen (lehrmittel.js); k = Gruppe des Lehrmittels
    const [x, z] = this.t.mitte, g = new THREE.Group(); g.position.set(-x, 0, -z); k.add(g); this.B = bewegliches(raum, '~', g, true); k.userData.netze.push(...this.B.netze); this.innen = g; this.griffe = [];
    const app = this.app, kiste = (b, h, t, x, y, z, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); m.visible = false; m.position.set(x, y, z); m.userData.aktion = { raeume: [], reichweite: 9, geraet: this, ...o }; g.add(m); this.griffe.push(m); }; kiste(.18, .18, .07, KURBEL[0], KURBEL[1], .155, { zieht: true, text: () => 'Kurbel im Kreis ziehen', tun: () => {} });
    kiste(.13, .07, .05, .2, .05, LZ, { text: () => this.last ? 'Lampe abklemmen' : 'Lampe anschließen', tun: () => this.schliesseAn(this.last ? 0 : 1) }); kiste(.22, .22, .11, 0, .17, -.02, { text: () => 'Abgriff wechseln: ' + ABGRIFF[1 - this.abgriff], tun: () => { this.abgriff = 1 - this.abgriff; Ton.rad(); app.unruhe(); } }); this.zeige();
  }

  // ------------------------------------------------------------ Auf- und Abbau
  hole(T = null) { // T: auf diesen Tisch, sonst auf den nächsten freien
    const t = this.t, a = this.app; if (a.escape?.laeuft || a.tour?.laeuft) return; if (t.draussen) { if (t.raum) a.geraeteplatz.oeffne(this); return; }
    if (T) raeumeTisch(a, T, t); const o = lehr.freierPlatz(t, T ? { x: T.x, z: T.z, rt: T } : null); if (!o) { a.melde('Hier ist gerade kein Tisch frei. Räume einen Tisch ab oder nimm den Motor in die Hand (E).', 3600); return; } lehr.stelleHin(t, o, 1.1, () => { if (a.steuerung.aktiv && a.steuerung.raum === t.raum) a.geraeteplatz.oeffne(this); });
  }
  abbauen() { if (this.app.geraeteplatz.geraet === this) this.app.geraeteplatz.schliesse(); if (this.t.draussen) lehr.legeZurueck(this.t); }
  geoeffnet() { lehr.gibGriffFrei(this.t); for (const g of this.griffe) { g.userData.aktion.raeume = [this.raum]; this.app.griffe.push(g); } }
  geschlossen() { this.dreht = this.haelt = false; this.zug = null; for (const g of this.griffe) { const i = this.app.griffe.indexOf(g); if (i >= 0) this.app.griffe.splice(i, 1); } if (this.t.draussen) lehr.gibGriffZurueck(this.t); }
  halt() { Object.assign(this, { dreht: false, haelt: false, zug: null, w: 0, th: [0, 0], U: 0, I: 0, P: 0, F: 0 }); if (this.brummt) { summen(0, 0, 'motor'); this.brummt = false; } }
  blick() { const o = this.t.ort; return { mitte: this.innen.localToWorld(new THREE.Vector3(.2, .15, .03)), w: o.g, a: .16, b: .24, breite: .74, hoch: .42 }; }
  leer(an) { this.haelt = an; this.app.unruhe(); }
  schliesseAn(i) { this.last = i; Ton.rad(); this.app.unruhe(); }
  greift(strahl) { // Kurbel folgt dem Zeiger in der Kurbelebene
    const E = new THREE.Plane(), N = new THREE.Vector3(), M = new THREE.Vector3(), Q = new THREE.Quaternion(), wo = r => { this.innen.getWorldQuaternion(Q); M.set(KURBEL[0], KURBEL[1], .165); this.innen.localToWorld(M); E.setFromNormalAndCoplanarPoint(N.set(0, 0, 1).applyQuaternion(Q), M); const p = r.intersectPlane(E, new THREE.Vector3()); if (!p) return null; this.innen.worldToLocal(p); return Math.atan2(p.x - KURBEL[0], KURBEL[1] - p.y); }; // 0 = Griff unten
    const a = wo(strahl); if (a === null) return null; const z = this.zug = { ziel: this.phi, a, weg: 0 }; this.dreht = false; return { zieh: r => { const b = wo(r); if (b === null) return; const d = Math.atan2(sin(b - z.a), cos(b - z.a)); z.a = b; z.ziel += d; z.weg += abs(d); this.app.unruhe(); }, lass: () => { this.zug = null; if (z.weg < .03) this.dreht = true; this.app.unruhe(); } };
  }

  // ------------------------------------------------------------ Rechnen
  schritt(dt) {
    const t = this.t, a = this.app, hier = a.geraeteplatz.geraet === this; this.oben.raeume = !a.escape?.laeuft && !a.tour?.laeuft && (!t.draussen || lehr.hand === t) ? ['A314'] : []; if (!t.koerper || !t.draussen || !this.B) return false;
    const zieht = this.zug || this.dreht || this.haelt; if (!zieht && abs(this.w) < .01 && this.th[0] < .02 && this.th[1] < .02) { if (this.w || this.brummt) this.halt(); return false; }
    dt = Math.min(dt, .05); if (this.zug) { const d = this.zug.ziel - this.phi; this.w += (klemm(d * 11, -17, 17) - this.w) * Math.min(1, dt * 16); if (abs(d) < .01 && abs(this.w) < .1) this.w = 0; } else if (zieht) this.w += (this.tempo * 2 * PI - this.w) * Math.min(1, dt * 3.4); else { const m = (GEN.reibung + .012 * abs(this.w) + this.P / .7 / Math.max(abs(this.w), 1)) / .035 * dt; this.w = abs(this.w) <= m ? 0 : this.w - Math.sign(this.w) * m; }
    this.phi += this.w * dt; const n = this.n, spitze = Math.SQRT2 * GEN.proU * abs(n), N = Math.min(48, Math.ceil(dt * abs(n) * 26) + 1), h = dt / N; let u2 = 0, um = 0, i2 = 0, im = 0, p = 0;
    const an = [0, 1].map(i => i < this.last && !this.kaputt[i]);
    for (let k = 0; k < N; k++) {
      this.psi += 2 * PI * n * h; const e = spitze * (this.abgriff ? sin(this.psi) : abs(sin(this.psi)) * (Math.sign(n) || 1)); let g = 0; for (let i = 0; i < 2; i++) if (an[i]) g += 1 / widerstand(this.th[i]); const R = g ? 1 / g : Infinity, I = g ? e / (GEN.innen + R) : 0, U = e - I * GEN.innen;
      for (let i = 0; i < 2; i++) { const q = an[i] ? U * U / widerstand(this.th[i]) / GEN.P : 0; this.th[i] = Math.max(0, this.th[i] + (q - this.th[i] ** 4 - .02 * this.th[i]) * h / .17); } u2 += U * U; um += U; i2 += I * I; im += I; p += e * I;
    }
    const s = Math.min(1, dt * 5), mess = (q, m) => this.abgriff ? sqrt(q / N) : m / N; this.U += (mess(u2, um) - this.U) * s; this.I += (mess(i2, im) - this.I) * s; this.P += (p / N - this.P) * s; const kraft = zieht ? (GEN.reibung + .012 * abs(this.w) + this.P / .7 / Math.max(abs(this.w), 1)) / ARM * stufe(abs(this.w), .1, 1) : 0; this.F += (kraft - this.F) * s;
    for (let i = 0; i < 2; i++) { this.heiss[i] = this.th[i] > 1.15 ? this.heiss[i] + dt * (this.th[i] - 1.1) * 8 : Math.max(0, this.heiss[i] - dt); if (this.heiss[i] > 1.6 && !this.kaputt[i]) { this.kaputt[i] = true; Ton.funke(0, .3); if (hier) a.melde('Pling! Die Lampe ist durchgebrannt.', 2600); } }
    this.zeige(); const S = a.steuerung, o = t.koerper.position, d = hypot(S.x - o.x, S.z - o.z), laut = S.raum === t.raum ? .055 * Math.min(1, abs(this.w) / 9) / (1 + .3 * d * d) : 0; if (laut > .001) { summen(laut, 22 + abs(n) * 3.4, 'motor'); this.brummt = true; } else if (this.brummt) { summen(0, 0, 'motor'); this.brummt = false; } return S.raum === t.raum;
  }
  zeige() {
    const B = this.B; B.kurbel.rotation.z = this.phi; const s = -this.phi * GEN.getriebe; B.scheibe.rotation.z = s; const n = klemm(this.n, -9, 9), jetzt = performance.now(), dt = Math.min(.05, (jetzt - (this.zuletzt || jetzt)) / 1000); this.zuletzt = jetzt; this.sicht = (this.sicht || 0) - n * 2 * PI * dt; B.laeufer.rotation.z = this.sicht; // schneller als 9 U/s würde das Bild nur flimmern
    const L = WEG.l[WEG.l.length - 1], q = ((-s * R2) % L + L) % L; let i = 1; while (WEG.l[i] < q) i++; const f = (q - WEG.l[i - 1]) / (WEG.l[i] - WEG.l[i - 1] || 1), a = WEG.p[i - 1], b = WEG.p[i]; B.marke.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, RIEMEN); B.marke.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]);
    B.licht.forEach((l, k) => { const th = this.th[k], h = stufe(th, .42, 1.08) ** 1.3; l.g.visible = th > .36; if (!l.g.visible) return; const c = stufe(th, .4, 1.15); l.w.material.color.setRGB(1, .28 + .66 * c, .04 + .74 * c ** 2); l.w.material.opacity = stufe(th, .36, .55); l.a.material.color.setRGB(1, .55 + .4 * c, .2 + .6 * c); l.a.material.opacity = h * .72; l.h.color.setRGB(1, .62 + .28 * c, .25 + .4 * c); l.h.opacity = h * .8; l.b.material.color.setRGB(1, .72, .4); l.b.material.opacity = h * .3; });
  }
  verlauf(g, b, h) { // U(t) an den Klemmen, 200 ms breit
    const x0 = 34, x1 = b - 10, y0 = h / 2 - 4, k = (h / 2 - 20) / 17; g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); g.lineWidth = 1; for (const u of [-15, -10, -5, 0, 5, 10, 15]) { g.strokeStyle = u ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.4)'; strich(g, x0, y0 - u * k, x1, y0 - u * k); if (u % 10 === 0) schrift(g, zahl(u), x0 - 6, y0 - u * k, 11, '#b9bcb8', 500, 'right'); } for (let i = 1; i <= 4; i++) { g.strokeStyle = 'rgba(255,255,255,.12)'; const x = x0 + (x1 - x0) * i / 4; strich(g, x, 14, x, h - 20); schrift(g, String(i * 50), x - 2, h - 10, 11, '#b9bcb8', 500, 'right'); } schrift(g, 'U in V', x0 + 4, 9, 11, '#b9bcb8', 500, 'left'); schrift(g, 't in ms', x0 + 4, h - 10, 11, '#b9bcb8', 500, 'left');
    const n = this.n, S = Math.SQRT2 * GEN.proU * abs(n); let q = 0; for (let i = 0; i < this.last; i++) if (!this.kaputt[i]) q += 1 / widerstand(this.th[i]); const f = 1 / (1 + GEN.innen * q); g.strokeStyle = '#ff8a6b'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 300; i++) { const t = i / 300 * .2, w = sin(2 * PI * n * t), u = f * S * (this.abgriff ? w : abs(w) * (Math.sign(n) || 1)); g[i ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * i / 300, y0 - klemm(u, -17, 17) * k); } g.stroke();
  }
}
let motor = null;
export function baueMotor(app) { app.motor = motor = new Motor(app); }
export const motorSchritt = dt => motor?.schritt(dt) || false;
