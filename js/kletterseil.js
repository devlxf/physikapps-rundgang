// Sich selbst an die Decke ziehen: grünes Kletterseil, drei rote Seilrollen und der rote Teller
// aus Schrank A314-1, aufgehängt am Haken über dem Mittelgang von A314 (Fotos 121426, 121525).
// Auf dem Teller sitzt die Figur aus prandtlperson.js. Zieht sie selbst, trägt auch das Seilstück
// in ihren Händen: Mit n Rollen verteilt sich die Gewichtskraft auf n + 1 Seilstücke, zieht dagegen
// eine Winde am Boden, sind es nur n. Seil, Rollen und Haken gelten als masselos und reibungsfrei.
import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, ring, kugel, bild, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm, weich, leuchten, holeFigur } from './versuchsaufbau.js';
import { macheFrei } from './bodenplatz.js';
import { person, aermel, hand, fotosBereit } from './prandtlperson.js';
import { schulter, oberarm, unterarm, handlaenge } from './drehimpuls.js';
import { DECKENHAKEN } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, hypot, max, min, floor, ceil, sqrt } = Math, g0 = 9.81, V = (x, y, z) => new THREE.Vector3(x, y, z), OBEN = V(0, 1, 0);
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_klettern.mjs benutzt)
export const R = .036, HAKEN_Y = 3.045, ROLLE_Y = 2.92, PLATTE_Y = 2.99, BODEN = .06, SITZ = -.1, BLOCK = 1.72, HOCH = [1.35, 1.15, 1]; // Rillenradius; Höhen über dem Boden: Haken, feste Rollen, Lochplatte, Matte; Lage der Figur, wenn die Füße auf der Matte stehen; lose Rolle über der Figur; größter Hub je Rollenzahl
export const seile = (n, selbst) => n + (selbst ? 1 : 0);                           // tragende Seilstücke
export const zugkraft = (m, n, selbst) => m * g0 / seile(n, selbst);
// Weg des Seils vom festen Ende bis zu den Händen oder zur Winde: Strecken [x0, y0, x1, y1] und halbe Umschlingungen [x, y, oben]
// Alle Seilstücke hängen senkrecht nebeneinander, immer 2R auseinander, keines kreuzt ein anderes. Die Last hängt bei x = -R,
// so gleichen sich links und rechts vom Haken (x = 0) die Kräfte aus.
export function seilweg(n, Y, ende) {
  const L = Y + BLOCK, F = ROLLE_Y; return n === 1 ? [[-R, Y + .62, -R, F], [0, F, 1], [R, F, ...ende]] : n === 2 ? [[-2 * R, PLATTE_Y, -2 * R, L], [-R, L, 0], [0, L, 0, F], [R, F, 1], [2 * R, F, ...ende]] : [[-3 * R, L - .075, -3 * R, F], [-2 * R, F, 1], [-R, F, -R, L], [0, L, 0], [R, L, R, F], [2 * R, F, 1], [3 * R, F, ...ende]];
}
export const laenge = w => w.reduce((s, q) => s + (q.length > 3 ? hypot(q[2] - q[0], q[3] - q[1]) : PI * R), 0);
export function stelleAuf(w, c) { // Punkt nach c Metern Seil
  for (const q of w) { const l = q.length > 3 ? hypot(q[2] - q[0], q[3] - q[1]) : PI * R; if (c <= l) { const k = c / l; if (q.length > 3) return [q[0] + (q[2] - q[0]) * k, q[1] + (q[3] - q[1]) * k, Math.atan2(q[0] - q[2], q[3] - q[1])]; const a = q[2] ? PI * (1 - k) : PI * (1 + k); return [q[0] + R * cos(a), q[1] + R * sin(a), a]; } c -= l; } return null;
}

// ---------------------------------------------------------------- Teile
const HUB = .42, GRIFF = 1.56, VOR = -.15, HUEFTE = V(0, .8, 0), LEHNE = new THREE.Euler(-.29, 0, .12), NACKEN = V(0, 1.33, -.01), BLICKE = new THREE.Euler(.13, 0, -.08); // Seil je Zug, höchster Griff über der Figur, Figur hinter dem Seil; Oberkörper zurückgelehnt, damit das Seil vor dem Gesicht frei läuft
neueMaterialien({
  kletterseil: { map: () => leinwand(64, 128, (g, b, h) => { g.fillStyle = '#8db83f'; g.fillRect(0, 0, b, h); for (let i = -2; i < 12; i++) { g.strokeStyle = i % 2 ? '#a5cb59' : '#6f9a2d'; g.lineWidth = 5; strich(g, 0, i * 16, b, i * 16 + 32); } g.fillStyle = '#d8543a'; for (const [x, y] of [[12, 20], [44, 52], [20, 84], [50, 116]]) g.fillRect(x, y, 9, 6); }), roughness: .85 },
  seilmarke: { color: '#f4f1e4', roughness: .8 }, rollenrot: { color: '#b3122b', roughness: .3, metalness: .45 }, tellerrot: { color: '#c8231f', roughness: .5 }, mattenblau: { color: '#2c5c97', roughness: .8 }, waagengelb: { color: '#f0a81c', roughness: .5 },
  messlatte: { map: () => leinwand(120, 3000, (g, b, h) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, b, h); for (let i = 0; i < 30; i++) { if (i % 2) { g.fillStyle = '#d8392c'; g.fillRect(0, h - (i + 1) * 100, 34, 100); } g.fillStyle = '#16181b'; g.fillRect(34, h - i * 100 - 2, 86, 4); for (let k = 1; k < 10; k++) g.fillRect(k === 5 ? 74 : 90, h - i * 100 - k * 10 - 1, 46, 2); if (i) schrift(g, i * 10, 66, h - i * 100 - 24, 34, '#16181b', 700); } }), roughness: .6 },
});
function rolle(s, unten = false) { // rote Kletterrolle mit Schäkel; unten: hängt im Seil, der Schäkel zeigt nach unten
  const v = unten ? -1 : 1; s.zyl('alu', R - .001, .012, 0, 0, 0, { ...tief, n: 36 }).zyl('metall', .009, .036, 0, 0, 0, { ...tief, n: 20 });
  for (const w of seiten) s.zyl('rollenrot', R + .009, .004, 0, 0, w * .0115, { ...tief, n: 40 }).kasten('rollenrot', .034, .046, .004, 0, v * .036, w * .0115).zyl('metall', .0115, .005, 0, 0, w * .0122, { ...tief, n: 26 });
  s.dazu('chrom', new THREE.TorusGeometry(.012, .0032, 8, 24).scale(.85, 1.5, 1), 0, v * .066, 0);
}
const schlinge = (s, y) => { for (const v of seiten) { s.rohr('schwarz', [[0, y, 0], [v * .04, HAKEN_Y + .003, 0]], .0028, 8, false); s.dazu('schwarz', new THREE.TorusGeometry(.0062, .0028, 8, 18), v * .04, HAKEN_Y - .001, .003, 0, PI / 2, 0); } }; // Reepschnur über beide Deckenhaken
const bund = (s, x, z, r, y, m = 'kletterseil') => s.dazu(m, new THREE.TorusGeometry(r, .0055, 8, 56), x, y, z, PI / 2, 0, 0);
MODELLE.kletterseil = { baue: s => { for (const i of reihe(16)) s.dazu('kletterseil', new THREE.TorusGeometry(.075 + (i * 7 % 5) * .008, .0055, 8, 44).scale(1.35, 1, 1), .008 * sin(i * 2.3), .012 + floor(i / 4) * .0105, .012 * cos(i * 1.7), PI / 2 + .05 * sin(i), 0, i * .4); s.rohr('kletterseil', [[.09, .02, .02], [.15, .01, .05], [.2, .006, .02], [.22, .006, -.04]], .0055, 8); }, schatten: [.12] };
MODELLE.seilrollen = { baue: s => { for (const i of reihe(3)) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-PI / 2, 0, [.4, 2.5, 4.4][i])).setPosition([-.07, .035, .085][i], .016 + (i === 1 ? .012 : 0), [.01, -.04, .035][i])); rolle(s); s.basis = A; } }, schatten: [.12] };
MODELLE.kletterversuch = { baue: s => { s.kasten('mattenblau', .84, BODEN - .008, 1.3, 0, BODEN / 2, 0); for (const v of seiten) s.kasten('weiss', .6, .0012, .012, 0, BODEN - .0035, v * .56); }, schatten: [.5] };

// Arm der Figur: Schulter und Griffpunkt sind vorgegeben, der Ellenbogen weicht nach außen unten aus
function arm(W, mensch, v, S) {
  const o = W.gruppe(s => aermel(s, oberarm, true), ...S.toArray(), mensch), u = W.gruppe(s => aermel(s, unterarm, false), 0, 0, 0, mensch), h = W.gruppe(s => hand(s, v, 0), 0, 0, 0, mensch), r = V(), q = V(), k = V(), d = V(), e = V(), w = V(), M = new THREE.Matrix4();
  return P => {
    r.set(P.x - S.x, 0, P.z - S.z).normalize(); r.y = klemm((P.y - S.y) * 1.1, -.3, .5); r.normalize(); q.copy(OBEN).addScaledVector(r, -r.y).normalize().multiplyScalar(-v); h.position.copy(P); h.quaternion.setFromRotationMatrix(M.makeBasis(q, k.crossVectors(r, q), r));
    w.copy(P).addScaledVector(r, -handlaenge); d.subVectors(w, S); const l = min(d.length(), oberarm + unterarm - .003), m = (l * l + oberarm ** 2 - unterarm ** 2) / (2 * l); d.normalize(); e.set(v * .75, -1, -.25); e.addScaledVector(d, -e.dot(d)).normalize(); e.multiplyScalar(sqrt(max(0, oberarm ** 2 - m * m))).addScaledVector(d, m).add(S);
    o.quaternion.setFromUnitVectors(OBEN, k.subVectors(e, S).normalize()); u.position.copy(e); u.quaternion.setFromUnitVectors(OBEN, k.subVectors(w, e).normalize());
  };
}

export class Kletterseil extends Messplatz {
  titel = 'Sich selbst an die Decke ziehen';
  wissen = '<li><b>Seilstücke zählen</b> · Zähle alle Seilstücke, an denen du mit dem Teller hängst. Auch das Stück in deinen Händen zählt mit, wenn du selbst ziehst.</li><li><b>Selbst oder vom Boden aus?</b> · Vergleiche bei gleicher Rollenzahl. Wer oben sitzt und zieht, entlastet mit den Armen zugleich den Teller.</li><li><b>Arbeit</b> · Multipliziere Kraft und gezogenes Seil. Vergleiche mit Gewichtskraft mal Höhe.</li><li>Die weißen Marken im Seil sitzen alle 25 cm. Beobachte, welches Stück sich wie schnell bewegt.</li><li>Rollen und Seil sind hier reibungsfrei und wiegen nichts. In echt brauchst du mehr Kraft.</li><li><b>In echt nur</b> mit Matte, mit geprüftem Haken und mit einer Lehrkraft, die sichert.</li>';
  constructor(app) {
    super(); const mein = t => /^(Kletterseil|Seilrollen)/.test(t.n);
    this.richteEin(app, { name: 'Kletterseil am Deckenhaken', kurz: 'Kletterversuch', modell: 'kletterversuch', mass: [.84, 3, 1.3], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.griffmass = [.7, 1.7, .7]; this.beginne();
    this.felder = [
      this.wahl('Seilrollen', 'nr', ['eine', 'zwei', 'drei'], i => { this.nr = i; this.ab(); }), this.wahl('Wer zieht?', 'winde', ['du selbst', 'Winde am Boden'], i => { this.winde = i; this.ab(); }),
      this.regler('Masse mit Teller', 'm', 40, 110, 5, 'kg'),
      tasten({ text: () => this.h >= this.hoch - 1e-6 ? 'Oben angekommen' : this.winde ? 'Kurbeln' : 'Ziehen', halten: an => { this.zug = an ? 1 : 0; }, haupt: true, titel: 'Gedrückt halten, oder die Leertaste' }, { text: () => 'Ablassen', halten: an => { this.zug = an ? -1 : 0; }, titel: 'Gedrückt halten' }),
      { art: 'werte', liste: [['Kraftmesser im Seil', () => zahl(this.F) + ' N'], ['Teller an der Messlatte', () => zahl(this.marke * 100) + ' cm'], [() => this.winde ? 'Seil auf der Winde' : 'Seil durch die Hände', () => zahl(this.s, 2) + ' m']] },
      this.wahl('Blick', 'innen', ['von außen', 'mit deinen Augen'], i => { this.innen_ = i; this.app.geraeteplatz.passe(true); this.app.unruhe(1500); }),
      tasten(knopf('Messwert eintragen', () => this.eintragen(), false, () => this.h < .05), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 152, zeichne: (g, b, h) => this.tabelle(g, b, h), wenn: () => this.liste.length > 0 },
    ]; this.felder[5].lies = () => this.innen_;
  }
  verbinde() {} zieheKabel() { return false; }                     // braucht keinen Strom
  beginne() { Object.assign(this, { nr: 0, winde: 0, m: 75, s: 0, zug: 0, tempo: 0, innen_: 0, liste: [], ruck: 0 }); }
  ab() { this.s = this.zug = this.tempo = 0; this.app.unruhe(600); }
  get n() { return this.nr + 1; }
  get tragend() { return seile(this.n, !this.winde); }
  get hoch() { return HOCH[this.nr]; }
  get h() { return this.s / this.tragend; }
  get F() { return this.h > .002 ? zugkraft(this.m, this.n, !this.winde) : 0; } // unten stehen die Füße auf der Matte
  get marke() { return SITZ + this.h + .617 - BODEN; }
  leer(an) { this.zug = an ? 1 : 0; }
  tipp() { return this.h >= this.hoch - 1e-6 ? 'Du bist oben. Trage den Messwert ein und lass dich langsam ab.' : this.h > .02 ? ['Auch in den Pausen musst du festhalten. Wie groß ist die Kraft am Seil?', 'Die Winde zieht. Vergleiche ihre Kraft mit deiner eigenen von vorhin.'][this.winde] : 'Halte „' + (this.winde ? 'Kurbeln' : 'Ziehen') + '“ gedrückt, dann geht es Zug um Zug nach oben.'; }
  geheHin() { this.app.steuerung.setze(DECKENHAKEN.x + .02, DECKENHAKEN.z + 2.3, 0, .12); this.app.unruhe(1500); }
  baueAuf() {
    const a = this.app; if (!this.frei) return; if (this.t.draussen) { if (a.steuerung.raum === 'A314') this.hole(); else a.melde('Das Kletterseil hängt in A314 über dem Mittelgang.'); return; }
    if (a.steuerung.raum !== 'A314') { a.melde('Der Haken für die Seilrollen hängt in A314 unter der Decke. Baue den Versuch dort auf.', 5000); return; }
    if (hypot(a.steuerung.x - DECKENHAKEN.x, a.steuerung.z - DECKENHAKEN.z) < 1) this.geheHin(); const weg = macheFrei(a, 'A314', ['riesenpendel', 'wurf', 'wasserrakete', 'raketepult', 'seil'], this), o = lehr.freierBoden('A314', [[DECKENHAKEN.x, DECKENHAKEN.z]], .42, [...this.einzeln, ...weg.map(v => v.t)]);
    if (!o) { a.melde('Unter dem Deckenhaken steht etwas im Weg. Mache den Mittelgang frei oder drücke auf „Möbel ordnen“.', 6000); return; } this.beginne(); return this.stelleAuf(o, .45, () => { if (a.steuerung.aktiv && a.steuerung.raum === 'A314') this.hole(); });
  }
  stelleAuf(...w) { holeFigur(this.app, this); return super.stelleAuf(...w); }
  blick(d = 2.6) {
    if (this.innen_) return { mitte: this.welt(0, 0, 0), auge: this.welt(-R - .05, SITZ + this.h + 1.5, VOR - .2), w: this.t.ort.g, a: PI, b: .3, breite: 1, von: 1, bis: 1 };
    const nah = weich((3 - d) / 1.4); return { mitte: this.welt(0, 1.62 + (SITZ + this.h + 1.1 - 1.62) * nah, -.05), w: this.t.ort.g, a: .5, b: .06, breite: 1.9, hoch: 3.5, von: .8, bis: 3.4 };
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x = 0, y = 0, z = 0, ziel = g) => { const n = new THREE.Group(); n.position.set(x, y, z); ziel.add(n); return n; }, bogen = (s, oben) => s.dazu('kletterseil', new THREE.TorusGeometry(R, .0055, 8, 40, PI), 0, 0, 0, oben ? 0 : PI, 0, 0);
    T.strecken = reihe(6).map(() => W.gruppe(s => s.zyl('kletterseil', .0055, 1, 0, 0, 0, { n: 10 }))); T.marken = reihe(48).map(() => W.gruppe(s => s.zyl('seilmarke', .0061, .035, 0, 0, 0, { n: 10 })));
    T.feste = [0, 1].map(() => W.gruppe(s => { rolle(s); bogen(s, true); })); T.schlinge = W.gruppe(s => schlinge(s, ROLLE_Y + .078)); T.lose = W.gruppe(s => { rolle(s, true); bogen(s, false); });
    T.oben = leer(-R); T.platte = W.gruppe(s => { s.kasten('metall', 6 * R + .03, .03, .006, 0, 0, 0); for (const i of [-2, -1, 1, 2]) s.zyl('schwarz', .0055, .0064, i * R, -.004, 0, { ...tief, n: 14 }); ring(s, 'chrom', .013, .0035, 0, .02, 0); s.basis.makeTranslation(0, -PLATTE_Y, 0); schlinge(s, PLATTE_Y + .026); }, 0, PLATTE_Y, 0);
    T.joch = W.gruppe(s => { s.kasten('metall', 3 * R + .034, .03, .006, -1.5 * R, 0, 0); for (const i of [-3, -1, 0]) s.zyl('schwarz', .0055, .0064, i * R, .003, 0, { ...tief, n: 14 }); kugel(s, 'kletterseil', .012, -3 * R, .02, 0, 12); kugel(s, 'kletterseil', .012, -R, -.022, 0, 12); }); // Seilende und Last an einer kleinen Lochplatte unter der losen Rolle
     W.gruppe(s => { s.zyl('tellerrot', .17, .024, 0, .605, 0, { n: 64 }).zyl('metall', .022, .003, 0, .6185, 0, { n: 24 }); ring(s, 'tellerrot', .17, .008, 0, .605, 0, PI / 2); kugel(s, 'kletterseil', .019, 0, .578, 0, 14); }, 0, 0, 0, T.oben); T.tellerseil = W.gruppe(s => s.zyl('kletterseil', .0055, BLOCK - .08 - .6, 0, (BLOCK - .08 + .6) / 2, 0, { n: 10 }), 0, 0, 0, T.oben);
    const M = T.mensch = leer(0, 0, VOR, T.oben), H = leer(...HUEFTE.toArray(), M), N = leer(...NACKEN.clone().sub(HUEFTE).toArray(), H); H.rotation.copy(LEHNE); N.rotation.copy(BLICKE); W.gruppe(s => person(s, 'beine'), 0, 0, 0, M); W.gruppe(s => person(s, 'brust'), ...HUEFTE.clone().negate().toArray(), H); T.kopf = W.gruppe(s => person(s, 'kopf'), ...NACKEN.clone().negate().toArray(), N);
    T.arme = seiten.map(v => arm(W, M, v, V(v * schulter[0], schulter[1], schulter[2]).sub(HUEFTE).applyEuler(LEHNE).add(HUEFTE))); M.visible = false; fotosBereit().then(() => { M.visible = true; this.app.unruhe(800); });
    // Kraftmesser im Seil, Anzeige auf beiden Seiten
    T.waage = W.gruppe(s => { s.kasten('waagengelb', .062, .088, .026, 0, 0, 0).kasten('schwarz', .052, .026, .0275, 0, .017, 0); for (const v of seiten) { ring(s, 'chrom', .011, .0028, 0, v * .053, 0); s.zyl('metall', .005, .012, 0, v * .046, 0, { n: 12 }); } }); this.schirm = leinwand(256, 112, () => {}); this.text = null; for (const v of seiten) W.eben(new THREE.PlaneGeometry(.046, .02), leuchten({ map: this.schirm }), 0, .017, v * .0142, T.waage).rotation.y = v < 0 ? PI : 0;
    // Messlatte mit Reiter, Seilhaufen, Winde
    W.gruppe(s => { s.kasten('holzhell', .05, 2.98, .014, -.47, BODEN + 1.49 - .06, -.28).kasten('kunstschwarz', .12, .02, .16, -.47, .01, -.28); bild(s, 'messlatte', .048, 2.96, -.47, BODEN + 1.48, -.2725); }); T.reiter = W.gruppe(s => s.kasten('rot', .072, .008, .012, -.47, 0, -.268).kasten('rot', .2, .0022, .0022, -.335, 0, -.262));
    T.haufen = reihe(14).map(i => W.gruppe(s => bund(s, .25 + .012 * sin(i * 2), .36 + .012 * cos(i * 3), .1 + (i * 5 % 4) * .013, BODEN + .006 + floor(i / 2) * .0095)));
    T.winde = W.gruppe(s => { s.kasten('muffengrau', .2, .012, .17, .3, BODEN + .006, .36); for (const v of seiten) { s.kasten('waagengelb', .11, .12, .006, .3, BODEN + .07, .36 + v * .05).zyl('metall', .05, .004, .3, BODEN + .085, .36 + v * .043, { ...tief, n: 36 }); for (const w of seiten) s.zyl('metall', .008, .007, .3 + w * .085, BODEN + .015, .36 + v * .07, { n: 6 }); } s.zyl('kletterseil', .034, .078, .3, BODEN + .085, .36, { ...tief, n: 30 }); });
    T.kurbel = W.gruppe(s => { s.kasten('metall', .016, .13, .006, 0, .055, 0).zyl('metall', .01, .04, 0, 0, -.012, { ...tief, n: 18 }).zyl('schwarz', .012, .07, 0, .115, .036, { ...tief, n: 20 }); }, .3, BODEN + .085, .436);
    this.griff(T.oben, [.5, .75, .3], [0, 1.25, .05], () => this.winde ? 'Winde weiterdrehen' : 'Seil einmal durchziehen', () => { this.ruck = HUB; }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const n = this.n, Y = SITZ + this.h, selbst = !this.winde, hx = n * R, ende = selbst ? [hx, BODEN + .05] : [.3 + .034, BODEN + .1], w = seilweg(n, Y, ende), l = laenge(w), an = (q, ja) => { q.visible = ja; };
    // Die Strecke zur Winde läuft auch nach vorn: z wächst mit dem Weg nach unten
    let i = 0; for (const q of w) if (q.length > 3) { const S = T.strecken[i++], letzte = q === w.at(-1), z1 = selbst || !letzte ? 0 : .36, a = V(q[0], q[1], 0), b = V(q[2], q[3], z1), d = b.clone().sub(a), L = max(1e-4, d.length()); an(S, true); S.position.copy(a).addScaledVector(d, .5); S.scale.y = L; S.quaternion.setFromUnitVectors(OBEN, d.divideScalar(L)); } for (; i < T.strecken.length; i++) an(T.strecken[i], false);
    T.marken.forEach((m, j) => { const c = .125 + j * .25, p = c < l ? stelleAuf(w, c) : null; an(m, !!p); if (!p) return; const L = w.at(-1), z = selbst || p[1] > L[1] - 1e-6 || c < l - hypot(L[2] - L[0], L[3] - L[1]) ? 0 : .36 * (L[1] - p[1]) / (L[1] - L[3]); m.position.set(p[0], p[1], z); m.rotation.z = p[2]; });
    const mitten = [[0], [R], [-2 * R, 2 * R]][n - 1]; T.feste.forEach((f, j) => { an(f, j < mitten.length); if (j < mitten.length) f.position.set(mitten[j], ROLLE_Y, 0); }); an(T.platte, n > 1); an(T.schlinge, n === 1);
    an(T.lose, n > 1); T.lose.position.set(n === 2 ? -R : 0, Y + BLOCK, 0); an(T.joch, n === 3); T.joch.position.set(0, Y + BLOCK - .09, 0); an(T.tellerseil, n > 1); T.oben.position.y = Y; T.reiter.position.y = Y + .617;
    T.waage.position.set(...[[-R, Y + .985], [-2 * R, PLATTE_Y - .12], [-3 * R, (Y + BLOCK + ROLLE_Y) / 2 - .02]][n - 1], 0);
    const t = zahl(this.F) + ' N'; if (t !== this.text) { this.text = t; const g = this.schirm.image.getContext('2d'); g.fillStyle = '#c3ceb0'; g.fillRect(0, 0, 256, 112); schrift(g, t, 240, 60, 84, '#15201a', 700, 'right'); this.schirm.needsUpdate = true; }
    // Hände: Die eine zieht, die andere greift währenddessen oben nach
    if (selbst) { const p = this.s / HUB, j = floor(p + 1e-9) % 2, u = p - floor(p + 1e-9), y = GRIFF - HUB * u, x = hx + R, z = -VOR; T.arme.forEach((A, i) => { const v = seiten[i]; if (i === j) A(V(x, y, z)); else { const e = weich(u), b = sin(PI * u); A(V(x + v * .07 * b, GRIFF - HUB + HUB * e, z - .05 * b)); } }); } else T.arme.forEach((A, i) => A(V(0, 1.1 + i * .1, -VOR)));
    an(T.kopf, !(this.innen_ && this.offen)); const rest = 14 - l; T.haufen.forEach((q, i) => an(q, selbst && i < klemm(ceil(rest / .75), 0, 14))); an(T.winde, !selbst); an(T.kurbel, !selbst); T.kurbel.rotation.z = -this.s / .034 / 3; // Getriebe 3 : 1
  }
  get offen() { return this.app.geraeteplatz?.geraet === this; }
  geschlossen() { this.zug = this.ruck = 0; super.geschlossen(); this.zeige(); this.app.unruhe(); }
  aktualisiere(dt) {
    const grenze = this.hoch * this.tragend, soll = this.zug || (this.ruck > 0 ? 1 : 0); this.tempo += (soll - this.tempo) * min(1, dt * 9); if (abs(this.tempo) < .01 && !soll) this.tempo = 0;
    const u = (this.s / HUB) % 1, v = this.winde ? .4 : .22 + .55 * sin(PI * u), alt = this.s; this.s = klemm(this.s + this.tempo * v * dt, 0, grenze); if (this.ruck > 0) { this.ruck -= abs(this.s - alt); if (this.s >= grenze) this.ruck = 0; }
    if (soll && !this.winde && floor(this.s / HUB) !== floor(alt / HUB)) Ton.rutscht?.(); this.zeige(); return this.tempo !== 0;
  }
  eintragen() { this.liste.push([this.n, this.winde ? 'Winde' : 'selbst', this.m, zahl(this.F), zahl(this.h * 100), zahl(this.s, 2)].map(String)); if (this.liste.length > 6) this.liste.shift(); Ton.riegel(); this.app.unruhe(300); }
  tabelle(g, b, h) { g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const x = [28, 82, 140, 194, 250, 306]; ['Rollen', 'zieht', 'm / kg', 'F / N', 'Hub / cm', 'Seil / m'].forEach((t, i) => schrift(g, t, x[i], 15, 11.5, '#a9c3d4', 600)); g.strokeStyle = '#40566c'; strich(g, 8, 27, b - 8, 27); this.liste.forEach((z, j) => z.forEach((t, i) => schrift(g, t, x[i], 40 + j * 20, 13.5, '#f2f6f8', 500))); }
}
