// Elektro-Bausatzmotor von Leopold Eschke (A314, oben rechts im Schrank bei den
// Netzgeräten), nach den Bildern des Herstellers. V an den Motoren baut einen auf,
// dazu ein Labornetzgerät PS-2403D und eine Flachbatterie.
//
// Der Motor hat keinen Dauermagneten: Derselbe Strom fließt erst durch die Feldspule
// zwischen den Polschuhen, dann über die Bürsten durch den Anker (Reihenschluss).
//   Weg des Stroms (Buchstaben der Bauanleitung): C → Feldspule A → B → M → Bürste O →
//   Kommutator J und Anker F → Bürste P → N → T
// Vertauscht man die Pole der Quelle, kehren sich Feld und Anker zugleich um, die
// Drehrichtung bleibt. Erst wenn man nur die Feldspule umpolt, läuft er andersherum.
// Mit zwei Polen hat der Anker einen Totpunkt: Steht er quer zur Kommutatorlücke, muss
// man ihn an der gelben Riemenscheibe anstoßen.
//
// phi: 0 = Anker senkrecht, Feld zeigt nach vorn (z). Angenommen sind 3,6 Ω, die
// Reibung und die Stärke der Magnete: gut 30 Umdrehungen je Sekunde bei 4,5 V.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { flaeche, schrift, strich, seiten, reihe, tief, quer } from './nachbau.js';
import { ps2403, psAnzeige, psBuchse, flachbatterie, stelle } from './laborgeraete.js';
import { lage } from './mechanikteile.js';
import { Aufbau, werkbank, stecker, leitung, leiste, netzstecker, klemm, zahl } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const PI = Math.PI, { sin, cos, abs } = Math;
export const ESCHKE = { R: 3.6, K: .0062, J: 6e-6, a: 6e-4, b: 7e-6, c: 3e-8, luecke: .12, batterie: { U: 4.5, Ri: .5 } }; // Ω; Drehmoment K·I²·|cos φ|; Trägheit; Reibung
const PL = { b: .17, h: .012, t: .115 }, H0 = PL.h + .04, AX = .02, KX = -.024; // Grundplatte, Höhe der Achse, Lage von Anker und Kommutator
const MO = [.02, .07], NG = [-.02, -.1], BA = [-.165, .085], LEISTE = [.25, .036, -.27]; // Motor, Netzgerät, Batterie, Steckdosenleiste
const KL = { C: [.036, .0055, .064], T: [-.026, .0055, .064] }; // freie Drahtenden vorn an der Platte

neueMaterialien({
  bauplatte: { color: '#f0eee9', roughness: .42 }, blech: { color: '#d5d8da', roughness: .24, metalness: .8, side: THREE.DoubleSide }, kupfergruen: { color: '#1f7a54', roughness: .34, metalness: .25 }, kernweiss: { color: '#f1f1ee', roughness: .5 }, eschkegelb: { color: '#f0b81c', roughness: .4 },
  bauplan: flaeche(1700, 1150, '#f0eee9', (g, b, h) => {
    const m = 1e4, X = x => b / 2 + x * m, Y = z => h / 2 + z * m, S = '#1d1f22', B = '#2a57b8'; g.strokeStyle = B; g.lineWidth = 9; g.beginPath(); const P = [[-.082, -.013], [-.04, -.013], [-.04, -.05], [.036, -.05], [.036, -.013], [.082, -.013], [.082, .013], [.036, .013], [.036, .053], [-.04, .053], [-.04, .013], [-.082, .013]]; P.forEach(([x, z], i) => { const [p, q] = P[(i + 1) % P.length], u = [(x + p) / 2, (z + q) / 2]; i ? g.arcTo(X(x), Y(z), X(u[0]), Y(u[1]), 40) : g.moveTo(X(u[0]), Y(u[1])); if (i === P.length - 1) g.arcTo(X(P[0][0]), Y(P[0][1]), X((P[0][0] + P[1][0]) / 2), Y(P[0][1]), 40); }); g.stroke();
    schrift(g, 'Bausatz', X(-.079), Y(-.042), 92, S, 800, 'left'); g.fillStyle = S; g.fillRect(X(-.079), Y(-.0365), 330, 7); schrift(g, 'Ein funktionstüchtiger', X(.0395), Y(-.0475), 40, S, 500, 'left'); schrift(g, 'Elektro-', X(.0395), Y(-.0395), 92, B, 800, 'left'); schrift(g, 'motor', X(.0395), Y(-.0305), 92, B, 800, 'left'); schrift(g, 'Läuft mit', X(.0405), Y(.036), 38, S, 500, 'left'); schrift(g, '4,5 Volt-Batterie', X(.0405), Y(.042), 38, S, 500, 'left');
    for (const [t, x, z] of [['R', -.049, .008], ['S', -.079, -.0085], ['M', KX - .009, -.034], ['N', KX - .009, .034], ['L', -.037, .009], ['J', -.017, .009], ['A', .006, .0], ['E', .034, -.044], ['D', .034, .046], ['Q', .052, .008], ['G', .044, -.006], ['B', -.004, -.035], ['C', .03, .054], ['T', -.03, .054]]) schrift(g, t, X(x), Y(z), 34, S, 600);
    g.strokeStyle = S; g.lineWidth = 5; strich(g, X(-.05), Y(0), X(.05), Y(0)); strich(g, X(KX), Y(-.03), X(KX), Y(.03));
  }, { roughness: .42 }),
});
// Gebogener Blechstreifen: Linie aus [z, y], Breite entlang x
function streifen(s, m, p, x, breite, dick = .0011) {
  const c = new THREE.SplineCurve(p.map(q => new THREE.Vector2(-q[0], q[1]))), P = c.getPoints(40), n = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(40, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [-(b.y - a.y) / l * dick / 2, (b.x - a.x) / l * dick / 2]; }, f = new THREE.Shape([...P.map((q, i) => new THREE.Vector2(q.x + n(i)[0], q.y + n(i)[1])), ...P.map((q, i) => new THREE.Vector2(q.x - n(i)[0], q.y - n(i)[1])).reverse()]);
  s.dazu(m, new THREE.ExtrudeGeometry(f, { depth: breite, bevelEnabled: false }).translate(0, 0, -breite / 2).rotateY(PI / 2), x, 0, 0);
}
const schraube = (s, x, z, y = PL.h + .0012) => { s.zyl('metall', .0032, .0018, x, y + .0009, z, { r2: .0024, n: 18 }).kasten('schwarz', .0042, .0003, .0006, x, y + .0019, z, 0, .6).kasten('schwarz', .0042, .0003, .0006, x, y + .0019, z, 0, .6 + PI / 2); };
const wendel = (n, r, l, f) => reihe(n * 10 + 1).map(i => { const a = i / 10 * 2 * PI, q = (i / (n * 10) - .5) * l; return f(r * cos(a), r * sin(a), q); });

// ---------------------------------------------------------------- Der Motor: fest und drehbar
function festes(s) {
  s.dazu('bauplatte', new THREE.BoxGeometry(PL.b, PL.h, PL.t), 0, PL.h / 2, 0).dazu('bauplan', new THREE.PlaneGeometry(PL.b - .001, PL.t - .001), 0, PL.h + .0003, 0, -PI / 2);
  for (const [x, v] of [[-.052, -1], [.056, 1]]) { s.kasten('blech', .0011, .05, .014, x, PL.h + .025, 0).kasten('blech', .028, .0011, .014, x + v * .0137, PL.h + .0006, 0); for (const u of [.009, .021]) schraube(s, x + v * u, 0); s.zyl('schwarz', .0021, .0014, x, H0, 0, { ...quer, n: 14 }); } // Lagerwinkel R und Q
  for (const v of seiten) { streifen(s, 'blech', [[.05, PL.h + .0007], [.034, PL.h + .0007], [.022, PL.h + .001], [.0165, PL.h + .005], [.0168, PL.h + .013], [.0212, PL.h + .024], [.0228, H0], [.0212, H0 + .013], [.0155, H0 + .023], [.0128, H0 + .027]].map(([z, y]) => [v * z, y]), AX, .018); for (const u of [.031, .043]) schraube(s, AX, v * u); }
  // Feldspule A auf ihrem Kern, waagrecht zwischen den Polschuhen
  s.kasten('eisen', .009, .006, .034, AX, PL.h + .0095, 0).zyl('kupfergruen', .0068, .026, AX, PL.h + .0095, 0, { ...tief, n: 24 }).rohr('kupfergruen', wendel(17, .0071, .0255, (a, b, q) => [AX + a, PL.h + .0095 + b, q]), .0007, 5, 1);
  // Bürsten O und P: Drähte von den Klemmen M und N an den Kommutator
  for (const v of seiten) { schraube(s, KX, v * .036); s.kasten('metall', .007, .0008, .009, KX, PL.h + .001, v * .04); s.rohr('metall', [[KX, PL.h + .002, v * .034], [KX, PL.h + .003, v * .024], [KX, PL.h + .006, v * .013], [KX, H0 - .012, v * .0072], [KX, H0 + .001, v * .0044], [KX, H0 + .013, v * .0052]], .0006, 6, 5); }
  s.rohr('kupfergruen', [[KX + .002, PL.h + .0015, -.04], [KX + .012, PL.h + .001, -.034], [KX + .022, PL.h + .002, -.022], [AX - .008, PL.h + .006, -.013], [AX - .002, PL.h + .0155, -.012]], .0007, 5, 6).rohr('kupfergruen', [[AX + .002, PL.h + .0155, .012], [AX + .011, PL.h + .007, .02], [AX + .014, PL.h + .0015, .035], [KL.C[0], PL.h + .001, .052], [KL.C[0], PL.h - .001, .0585], KL.C], .0007, 5, 6).rohr('kupfergruen', [[KX - .001, PL.h + .0015, .042], [KX - .003, PL.h + .001, .05], [KL.T[0], PL.h + .0005, .0575], KL.T], .0007, 5, 6);
}
function laeufer(s) { // dreht sich um x, Ursprung auf der Achse
  s.zyl('metall', .0014, .137, .002, 0, 0, { ...quer, n: 14 }).kasten('eisen', .016, .034, .0085, AX, 0, 0).zyl('metall', .0032, .02, AX, 0, 0, { ...quer, n: 16 }); for (const v of seiten) { s.kasten('kernweiss', .0172, .0042, .0102, AX, v * .0163, 0).kasten('kernweiss', .0172, .0012, .0102, AX, v * .0042, 0).kasten('kupfergruen', .0195, .0088, .012, AX, v * .0094, 0); for (const i of reihe(7)) { const y = v * (.0055 + i * .0013), w = i % 2 ? .0006 : 0; s.kasten('kupfergruen', .0207 - w, .0009, .0131 - w, AX, y, 0, 0, (i % 3 - 1) * .02); } }
  s.zyl('kernweiss', .003, .024, KX, 0, 0, { ...quer, n: 20 }); for (const x of [KX - .012, KX + .012]) s.zyl('kernweiss', .0088, .0014, x, 0, 0, { ...quer, n: 34 }); for (const v of seiten) s.dazu('kupfer', new THREE.CylinderGeometry(.0036, .0036, .021, 14, 1, true, v > 0 ? .3 : PI + .3, PI - .6), KX, 0, 0, 0, 0, PI / 2).rohr('kupfergruen', [[KX + .009, 0, v * .0036], [KX + .015, v * .002, v * .0046], [AX - .013, v * .006, v * .003], [AX - .009, v * .009, v * .004]], .0006, 5, 5);
  for (const [x, r, l] of [[-.0705, .0098, .003], [-.0665, .0078, .006], [-.0625, .0098, .003]]) s.zyl('eschkegelb', r, l, x, 0, 0, { ...quer, n: 40 }); s.zyl('schwarz', .0016, .0004, -.0722, 0, 0, { ...quer, n: 14 }).kasten('schwarz', .0004, .0055, .0011, -.0722, .0058, 0); // Strich zum Zählen
}
// Bausatz, noch nicht zusammengebaut: bedruckte Platte, darauf die losen Teile in Tütchen; ein Stapel Platten ist die kleine Klassenreserve
const TEILE = s => { // liegen auf der Platte
  const y = PL.h + .0012; for (const [x, z, w] of [[-.062, .03, .3], [-.05, .042, -.2]]) s.kasten('blech', .05, .0011, .014, x, y, z, 0, w).kasten('blech', .0011, .026, .014, x - .025 * cos(w), y + .012, z + .025 * sin(w), 0, w); for (const [x, z, w] of [[.012, -.035, .1], [.03, -.02, .5]]) s.dazu('blech', new THREE.CylinderGeometry(.02, .02, .018, 24, 1, true, 0, 2.2).rotateZ(PI / 2), x, y + .001, z, 0, w, 0);
  s.kasten('eisen', .034, .009, .016, .03, y + .0045, .02, 0, .4).kasten('eisen', .034, .006, .009, .062, y + .003, .034, 0, -.5).zyl('metall', .0014, .137, 0, y + .0014, .05, { ...quer, n: 12 }); for (const [x, z] of [[-.01, .02], [.055, -.03]]) { s.dazu('kupfergruen', new THREE.TorusGeometry(.014, .0045, 10, 34).rotateX(PI / 2), x, y + .0045, z); s.dazu('kernweiss', new THREE.TorusGeometry(.014, .0052, 8, 12, .5).rotateX(PI / 2), x, y + .0045, z); }
  for (const [r, l] of [[.0098, .003], [.0078, .006], [.0098, .009]]) s.zyl('eschkegelb', r, .003, -.068, y + l - .0015, -.012, { n: 34 }); s.zyl('kernweiss', .0032, .024, -.035, y + .0034, -.03, { ...quer, n: 18 }).zyl('kupfer', .0036, .02, -.036, y + .0037, -.018, { ...quer, n: 16 }); for (const i of reihe(11)) { const a = i * 2.4, r = .004 + .0011 * i; s.zyl('metall', .0011, .008, -.066 + r * cos(a), y + .0012, .002 + r * sin(a), { ...quer, ry: a, n: 8 }).zyl('metall', .0026, .0014, -.066 + r * cos(a) + .004, y + .0024, .002 + r * sin(a), { n: 12 }); }
};
const huelle = s => { s.dazu('eschketuete', new THREE.SphereGeometry(1, 30, 16).scale(.093, .0145, .066), 0, PL.h * .9, 0).kasten('eschketuete', .03, .0006, .13, .1, PL.h * .9, 0).kasten('eschkegelb', .0016, .0022, .1, .087, PL.h, 0); };
const platte = s => s.dazu('bauplatte', new THREE.BoxGeometry(PL.b, PL.h, PL.t), 0, PL.h / 2, 0).dazu('bauplan', new THREE.PlaneGeometry(PL.b - .001, PL.t - .001), 0, PL.h + .0003, 0, -PI / 2);
neueMaterialien({ eschketuete: { color: '#eef3f5', roughness: .08, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2 } });
MODELLE.eschkebausatz = { baue: s => { platte(s); TEILE(s); huelle(s); }, schatten: [.4], blick: 1 };
MODELLE.eschkeplatten = { baue: s => { for (const i of reihe(5)) lage(s, [.003 * sin(i * 3), i * (PL.h + .0004), .002 * cos(i * 5)], [0, .02 * sin(i * 7), 0], platte); }, schatten: [.45], blick: 1 };
MODELLE.eschke = { baue: s => { festes(s); const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationX(.7).setPosition(0, H0, 0)); laeufer(s); s.basis = A; }, schatten: [.4] };
function aufbau(s) {
  stelle(s, ...MO, 0, festes); ps2403(s, ...NG, { ohne: [0] }); stelle(s, ...BA, .25, flachbatterie); leiste(s, LEISTE[0], LEISTE[2], .18); leitung(s, 'schwarz', [[NG[0] + .147, .035, NG[1] - .258], [NG[0] + .15, .02, NG[1] - .285]], [[.16, .02, -.36], [.195, .06, -.33]], netzstecker(s, .2, LEISTE[2]), .0032);
}
MODELLE.eschkeversuch = { baue: aufbau, schatten: [.26] };

// ---------------------------------------------------------------- Versuch
const QUELLE = ['Netzgerät', 'Flachbatterie'], NORD = '#d8382c', SUED = '#2f9e57';
class Bausatzmotor extends Aufbau {
  titel = 'Elektro-Bausatzmotor'; an = false; quelle = 0; U = 4.5; pol = 1; feld = 1; phi = .7; w = 0; I = 0; mittel = 0; n = 0; lupe = 0; bremst = false; B = null; zeit = 0; spur = [];
  constructor(app) {
    super(); let frei = 1; this.richteEin(app, { name: 'Elektro-Bausatzmotor mit Netzgerät', kurz: 'Bausatzmotor', modell: 'eschkeversuch', mass: [.55, .14, .55], leiste: LEISTE, teile: t => t.modell === 'eschke', einzeln: t => t.modell === 'ps2403' && frei-- > 0 }); app.eschke = this;
    this.felder = [
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Quelle anschließen oder abklemmen (Leertaste)', text: () => this.an ? 'Strom aus' : 'Strom ein', tun: () => this.schalte() }] },
      { art: 'knoepfe', liste: [{ titel: 'An der gelben Riemenscheibe drehen (A)', text: () => '↺ links anstoßen', tun: () => this.stosse(-1) }, { titel: 'An der gelben Riemenscheibe drehen (D)', text: () => 'rechts anstoßen ↻', tun: () => this.stosse(1) }] },
      { art: 'wahl', name: 'Quelle', werte: QUELLE, lies: () => this.quelle, stelle: i => this.waehle(i) },
      { art: 'regler', name: 'Spannung am Netzgerät', min: 0, max: 9, stufe: .1, sprung: .5, lies: () => this.U, stelle: v => { this.U = v; app.unruhe(); }, text: v => zahl(v, 1) + ' V', fest: () => this.quelle === 1 },
      { art: 'knoepfe', liste: [{ titel: 'Plus und Minus der Quelle vertauschen (Q)', text: () => 'Quelle umpolen', tun: () => this.polt('pol') }, { titel: 'Nur die Anschlüsse B und C der Feldspule vertauschen (F)', text: () => 'Feldspule umpolen', tun: () => this.polt('feld') }] },
      { art: 'knoepfe', liste: [{ titel: 'Finger an die Riemenscheibe halten (gedrückt halten)', text: () => 'Mit dem Finger bremsen', halten: an => { this.bremst = an; app.unruhe(); } }] },
      { art: 'wahl', name: 'Zeit', werte: ['Echtzeit', 'Zeitlupe 1 : 40'], lies: () => this.lupe, stelle: i => { this.lupe = i; app.unruhe(); } },
      { art: 'bild', name: 'Blick auf die Riemenscheibe: Polschuhe und Anker mit ihren Magnetpolen', b: 340, h: 190, zeichne: (g, b, h) => this.pole(g, b, h) },
      { art: 'werte', liste: [['Drehrichtung', () => abs(this.w) < .5 ? 'steht' : this.w > 0 ? 'rechts herum ↻' : 'links herum ↺'], ['Umdrehungen je Sekunde', () => zahl(abs(this.n), abs(this.n) < 9.95 ? 1 : 0)]] },
    ];
    this.extra = { text: () => 'Abbauen', titel: 'Alles zurück in den Schrank', tun: () => this.abbauen() }; this.tasten = { KeyA: () => this.stosse(-1), KeyD: () => this.stosse(1), KeyQ: () => this.polt('pol'), KeyF: () => this.polt('feld') };
  }
  wissen = '<li><b>Wo ist der Magnet?</b> Der Motor hat keinen Dauermagneten. Wodurch werden die beiden Polschuhe magnetisch, und wann?</li><li><b>Kommutator:</b> Stelle auf Zeitlupe und beobachte die Pole des Ankers. In welcher Stellung wechseln sie, und warum bleibt der Motor sonst stehen?</li><li><b>Totpunkt:</b> Schalte den Motor mehrmals aus und wieder ein. Warum läuft er manchmal erst los, wenn du ihn anstößt?</li><li><b>Umpolen:</b> Vertausche Plus und Minus an der Quelle. Ändert sich die Drehrichtung? Pole dann nur die Feldspule um. Erkläre den Unterschied mit den Magnetpolen.</li><li><b>Belastung:</b> Bremse den laufenden Motor mit dem Finger und lies die Stromstärke am Netzgerät ab. Wann ist sie am größten?</li><li><b>Spannung:</b> Bei welcher Spannung läuft er gerade noch, und wie hängt die Drehzahl von ihr ab?</li>';
  tipp() {
    if (this.quelle === 0 && this.anschluss && this.steck === 1 && !this.anschluss.S.ein) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein oder nimm die Flachbatterie.'; if (!this.an) return 'Schließe den Strom an. Läuft der Motor von selbst los?'; if (!this.quelle && this.U < .3) return 'Das Netzgerät steht auf null. Drehe die Spannung langsam hoch.';
    if (abs(this.w) < .5) return abs(cos(this.phi)) < ESCHKE.luecke ? 'Der Anker steht am Totpunkt: Die Bürsten berühren gerade die Lücken im Kommutator, es fließt kein Strom. Stoße ihn an der Riemenscheibe an.' : 'Der Strom reicht nicht, um die Reibung zu überwinden. Stoße den Motor an oder erhöhe die Spannung.'; if (this.w * this.feld < 0) return 'Du hast gegen die Drehrichtung angestoßen. Was macht der Motor?';
    if (this.bremst) return 'Der Motor wird langsamer. Was zeigt das Netzgerät jetzt bei der Stromstärke an?'; if (!this.quelle && this.U > 7.5) return 'Gedacht ist der Motor für 4,5 V. Auf Dauer würden die Spulen jetzt heiß.'; return this.lupe ? 'Beobachte im Bild, wann der Anker seine Pole tauscht.' : 'Pole die Quelle um: Läuft er nun andersherum? Und wenn du nur die Feldspule umpolst?';
  }

  // ------------------------------------------------------------ Bewegliches
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), S = this.B = {}, [x, z] = MO; S.laeufer = W.gruppe(laeufer, x, H0, z); S.netz = psAnzeige(W, raum, ...NG);
    const klemme = (s, m, p) => { const [a, y, c] = [x + p[0], p[1] + .0045, z + p[2]]; s.kasten('metall', .0045, .0055, .016, a, y, c + .003).kasten(m, .0075, .0075, .02, a, y, c + .02); return [[a, y, c + .03], [a, y - .0015, c + .045]]; };
    // vier Leitungspaare: Netzgerät oder Batterie, richtig herum oder vertauscht
    const zungen = v => { const c = cos(.25), d = sin(.25), u = v > 0 ? -.016 : .016, w = v > 0 ? 0 : -.006, y = v > 0 ? .08 : .088; return [BA[0] + u * c + w * d, y, BA[1] - u * d + w * c]; };
    S.paare = [0, 1].map(q => [1, -1].map(p => W.gruppe(s => { for (const v of [1, -1]) { const m = v > 0 ? 'leitrot' : 'leitblau', ziel = KL[v * p > 0 ? 'C' : 'T'], ende = klemme(s, m, ziel), X = x + ziel[0]; if (q) { const [a, b, c] = zungen(v); s.kasten(m, .009, .018, .006, a, b + .002, c); leitung(s, m, [[a, b + .011, c], [a, b + .02, c + .012]], v > 0 ? [[a + .03, .05, c + .05], [a + .075, .004, .165], [X - .05, .0025, .205]] : [[a + .045, .06, c + .03], [a + .075, .006, .12], [X - .06, .0025, .178]], ende, .0018); } else leitung(s, m, stecker(s, m, ...psBuchse('A', v > 0 ? 'plus' : 'minus', ...NG)), v > 0 ? [[.05, .004, -.035], [.118, .0025, .0], [.134, .0025, .11], [X + .055, .0025, .185]] : [[-.075, .004, -.03], [-.105, .0025, .04], [-.09, .0025, .15], [X - .035, .0025, .19]], ende, .0019); } })));
    this.griff(g, [.03, .035, .035], [x - .066, H0, z], () => 'Riemenscheibe anstoßen', () => this.stosse(this.richtung || this.feld)); this.griff(g, [.04, .03, .05], [x + AX, .02, z], () => 'Feldspule umpolen', () => this.polt('feld')); this.griff(g, [.33, .12, .26], [NG[0], .07, NG[1] - .13], () => this.an ? 'Strom ausschalten' : 'Strom einschalten', () => this.schalte()); this.griff(g, [.07, .1, .04], [BA[0], .045, BA[1]], () => this.quelle ? 'Quelle umpolen' : 'Flachbatterie anschließen', () => this.quelle ? this.polt('pol') : this.waehle(1)); this.griff(g, [.09, .03, .04], [x + .005, .015, z + .085], () => 'Quelle umpolen', () => this.polt('pol'));
  }
  zeige() {
    const S = this.B; let neu = S.laeufer.rotation.x !== this.sicht; S.laeufer.rotation.x = this.sicht; const da = this.strom; if (S.netz.zeige(da, this.U, this.quelle ? 0 : this.mittel, false)) neu = true; const key = [this.quelle, this.pol, this.an].join(); if (key !== this.kabelkey) { this.kabelkey = key; S.paare.forEach((p, q) => p.forEach((g, i) => { g.visible = q === this.quelle && i === (this.pol > 0 ? 0 : 1); })); neu = true; } return neu;
  }

  // ------------------------------------------------------------ Bedienen und rechnen
  beginne() { Object.assign(this, { an: false, quelle: 0, U: 4.5, pol: 1, feld: 1, phi: .7, sicht: .7, w: 0, I: 0, mittel: 0, n: 0, lupe: 0, bremst: false, kabelkey: '', richtung: 0 }); }
  schalte(an = !this.an) { this.an = an; Ton.rad(); this.app.unruhe(); }
  waehle(i) { if (this.quelle === i) return; this.quelle = i; Ton.rad(); this.app.unruhe(); }
  polt(was) { this[was] *= -1; Ton.rad(); this.app.unruhe(); }
  stosse(v) { this.w = v * 16; this.richtung = v; if (abs(cos(this.phi)) < .3) this.phi += v * .3; Ton.rutscht(); this.app.unruhe(); }
  leer(an) { if (an) this.schalte(); }
  blick() { return { mitte: this.welt(-.02, .045, .035), w: this.t.ort.g, a: -.3, b: .6, breite: .42, hoch: .3, von: .22 }; }
  get spannung() { return !this.an ? 0 : this.quelle ? ESCHKE.batterie.U : this.strom ? this.U : 0; }
  rechne(dt) {
    const E = ESCHKE, U = this.spannung, R = E.R + (this.quelle ? E.batterie.Ri : 0), T = dt / (this.lupe ? 40 : 1), N = Math.max(4, Math.ceil(T * Math.max(400, abs(this.w) * 14))), h = T / N; let I1 = 0, i = 0;
    for (let k = 0; k < N; k++) {
      const g = abs(cos(this.phi)), zu = g > E.luecke, gegen = E.K * g * this.w * this.feld; i = zu && U ? Math.max(0, U / Math.max(.8, R + gegen)) : 0; const M = this.feld * E.K * i * i * g, last = this.bremst ? 2.1e-3 : 0, r = E.a + last + E.b * abs(this.w) + E.c * this.w * this.w;
      if (abs(this.w) < .4 && abs(M) <= r) this.w = 0; else { const s = Math.sign(abs(this.w) < 1e-6 ? M : this.w), w = this.w + (M - s * r) / E.J * h; this.w = this.w * w < 0 && abs(M) <= r ? 0 : w; } this.phi += this.w * h; I1 += i;
    }
    this.I = i; const s = Math.min(1, dt * 4); this.mittel += (I1 / N - this.mittel) * s; this.n += (this.w / 2 / PI - this.n) * Math.min(1, dt * 6); if (!U) this.mittel = 0; this.phi %= 2 * PI; this.sicht = this.lupe || abs(this.w) < 60 ? this.phi : (this.sicht + Math.sign(this.w) * Math.min(abs(this.w), 60) * dt) % (2 * PI); // schneller würde das Bild nur flimmern
  }
  pole(g, b, h) { // Blick entlang der Achse von der Riemenscheibe aus: vorn liegt rechts
    g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); const x = 112, y = 82, U = this.spannung, i = this.I > .01, f = i ? this.pol * this.feld : 0, zu = abs(cos(this.phi)) > ESCHKE.luecke, farbe = v => v > 0 ? NORD : v < 0 ? SUED : '#767d83', name = v => v > 0 ? 'N' : v < 0 ? 'S' : '';
    g.lineCap = 'butt'; for (const v of seiten) { g.strokeStyle = farbe(v * f); g.lineWidth = 11; g.beginPath(); if (v > 0) g.arc(x, y, 72, -.95, .95); else g.arc(x, y, 72, PI - .95, PI + .95); g.stroke(); strich(g, x + v * 42, y + 58, x + v * 36, y + 84); schrift(g, name(v * f), x + v * 94, y, 20, '#eceeec', 700); } g.fillStyle = '#767d83'; g.fillRect(x - 40, y + 82, 80, 12); g.fillStyle = '#1f9a67'; for (const k of reihe(9)) g.fillRect(x - 33 + k * 7.6, y + 77, 5.4, 22);
    const a = -PI / 2 + this.sicht, e = -this.pol * Math.sign(cos(this.sicht) || 1) * (i && zu ? 1 : 0); g.save(); g.translate(x, y); g.rotate(a); for (const v of seiten) { g.fillStyle = farbe(v * e); g.fillRect(v > 0 ? 6 : -58, -11, 52, 22); g.fillStyle = '#1f9a67'; for (const k of reihe(5)) g.fillRect(v * (17 + k * 6.6) - 2.2, -15, 4.4, 30); } g.fillStyle = '#c9ccce'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.restore(); for (const v of seiten) schrift(g, name(v * e), x + cos(a) * v * 50, y + sin(a) * v * 50, 15, '#ffffff', 800);
    // Kommutator: zwei Kupferhälften zwischen den beiden Bürsten
    const X = 272, Y = 66; g.save(); g.translate(X, Y); g.rotate(a); g.lineWidth = 9; g.strokeStyle = '#d07a45'; for (const v of [0, PI]) { g.beginPath(); g.arc(0, 0, 24, v - PI / 2 + .16 + PI / 2, v + PI - .16); g.stroke(); } g.restore(); g.strokeStyle = i ? '#ffd166' : '#8d9499'; g.lineWidth = 4; for (const v of seiten) strich(g, X + v * 31, Y - 22, X + v * 31, Y + 46); if (i) for (const v of seiten) { const u = v * this.pol; g.fillStyle = '#ffd166'; const q = Y + 62; g.beginPath(); g.moveTo(X + v * 31, q - u * 9); g.lineTo(X + v * 31 - 7, q + u * 5); g.lineTo(X + v * 31 + 7, q + u * 5); g.fill(); } schrift(g, 'Kommutator', X, Y - 42, 12, '#b9bcb8', 500); schrift(g, !U ? 'Strom aus' : zu ? 'Strom fließt' : 'Lücke: kein Strom', X, Y + 86, 12, '#b9bcb8', 500); schrift(g, 'Feldspule', x, h - 6, 12, '#b9bcb8', 500);
  }
  schritt(dt) {
    const neu = this.pflege(dt); if (neu === null) { if (this.brummt) { summen(0, 0, 'eschke'); this.brummt = false; } return false; } this.rechne(Math.min(dt, .05)); const S = this.app.steuerung, o = this.t.koerper.position, d = Math.hypot(S.x - o.x, S.z - o.z), laut = S.raum === this.raum && !this.lupe ? .04 * klemm(abs(this.w) / 120, 0, 1) / (1 + .4 * d * d) : 0; if (laut > .0012) { summen(laut, 24 + abs(this.w) * .7, 'eschke'); this.brummt = true; } else if (this.brummt) { summen(0, 0, 'eschke'); this.brummt = false; }
    return (this.zeige() || neu) && S.raum === this.raum;
  }
}
let versuch = null;
export function baueEschke(app) { versuch = new Bausatzmotor(app); }
export const eschkeSchritt = dt => versuch?.schritt(dt) || false;
