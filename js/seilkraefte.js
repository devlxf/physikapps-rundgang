// Großversuch zum Kräfteparallelogramm: Eine Schnur ist zwischen zwei langen Stativstangen gespannt, einmal quer über den
// Mittelgang (von der hinteren Tischreihe links zur vorderen rechts, vom Pult aus gesehen), einmal vorn am Pult. An einem
// Knoten hängen 0,5 kg, 1 kg oder 2 kg. Die Schnur läuft an beiden Enden über eine Rolle zu einem Kraftmesser, der unter
// zusammengetackertem Papier steckt. Man misst die Winkel mit einem Winkelmesser, an dem ein Faden mit Gewicht hängt,
// konstruiert die Kräfte und lüftet zum Schluss das Papier.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, ring, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { kraftmesser, KM, hakenBei, scheibenrad } from './mechanikteile.js';
import { gewicht, groesse, hoehe } from './gewichte.js';
import { gestell, tischstange, muffe, tischAm, stehtRichtig, halteFest, HINTER } from './grossstativ.js';
import { setze, frei } from './beweglich.js';
import { kraefteplan, zerlege, abweichung } from './kraefteplan.js';
import { kraftskala } from './diagramm.js';
import { Strahl } from './strahl.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, round, hypot, atan2, asin } = Math, GR = PI / 180, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_seilkraefte.mjs benutzt)
export const SE = { H: 2, R: .032, muffe: 1.4 };                     // Rollenmitte über dem Boden, Halbmesser im Rillengrund, unteres Ende der Kraftmesser
// Knoten bei x, y im Gestell der Breite S: Winkel der Schnur gegen die Waagrechte, Ablaufpunkte an den Rollen. Die Schnur läuft oben über die Rolle
export function schnur(S, x, y) {
  const seite = v => { const dx = S / 2 - v * x, dy = SE.H - y, D = hypot(dx, dy), a = atan2(dy, dx) + asin(SE.R / D), t = [v * (S / 2 - SE.R * sin(a)), SE.H + SE.R * cos(a)]; return { a, t, lang: hypot(t[0] - x, t[1] - y) }; }; return [seite(-1), seite(1)];
}
export const spannung = (m, a, b) => [m * g0 * cos(b) / sin(a + b), m * g0 * cos(a) / sin(a + b)];                                     // Kräfte links und rechts in N
export const messbereich = F => max(...F) <= 20 ? 20 : 100;
// Winkelmesser liegt im Winkel w (Grad gegen die Waagrechte) am Seil: Was zeigt der Faden auf der Skala, gezählt vom unteren Ende der Kante?
export const ablesung = w => 90 - abs(w);

// ---------------------------------------------------------------- Teile
const RW = .125, winkelskala = (g, X, Y, R, dunkel = '#1b2a3a') => { // Halbkreis nach unten, Kante oben; zwei Zahlenreihen wie auf dem Geodreieck
  g.strokeStyle = g.fillStyle = dunkel; for (let i = 0; i <= 180; i++) { const a = i * GR, l = i % 10 ? i % 5 ? .055 : .085 : .13; g.lineWidth = R * (i % 10 ? .006 : .011); strich(g, X - cos(a) * R, Y + sin(a) * R, X - cos(a) * R * (1 - l), Y + sin(a) * R * (1 - l)); if (i % 10 || !i || i === 180) continue; for (const [r, t] of [[.8, i], [.66, 180 - i]]) { g.save(); g.translate(X - cos(a) * R * r, Y + sin(a) * R * r); g.rotate(PI / 2 - a); schrift(g, t, 0, 0, R * (r > .7 ? .076 : .056), r > .7 ? dunkel : '#a03a2c', 700); g.restore(); } }
  g.lineWidth = R * .012; strich(g, X - R, Y, X + R, Y); g.beginPath(); g.arc(X, Y, R, 0, PI); g.stroke(); g.beginPath(); g.arc(X, Y, R * .55, 0, PI); g.stroke();
};
neueMaterialien({
  seilschnur: { color: '#e2571f', roughness: .8 }, lotfaden: { color: '#2a2f36', roughness: .8 }, winkelplatte2: { map: () => leinwand(1024, 540, (g, b, h) => { g.clearRect(0, 0, b, h); g.fillStyle = 'rgba(214,232,244,.86)'; g.beginPath(); g.arc(b / 2, 20, 496, 0, PI); g.fill(); winkelskala(g, b / 2, 20, 492); }), transparent: true, roughness: .25, side: THREE.DoubleSide },
});
const winkelmesser = s => { s.dazu('winkelplatte2', new THREE.PlaneGeometry(2 * RW * 1024 / 992, 2 * RW * 540 / 992), 0, -RW * 250 / 496, 0).zyl('messing', .0032, .006, 0, 0, .001, { ...tief, n: 16 }); };
const lot = s => s.zyl('lotfaden', .0007, .17, 0, -.085, .004, { n: 6 }).zyl('messing', .0065, .018, 0, -.178, .004, { n: 22 }).zyl('messing', .0065, .008, 0, -.191, .004, { n: 22, r2: .001 });
const papierrohr = s => { s.zyl('wickelpapier', .021, .215, 0, 0, 0, { n: 7, offen: true }).kasten('wickelpapier', .026, .215, .0008, .02, 0, .006, 0, -.35); for (const y of [-.08, 0, .08]) s.kasten('heftklammer', .012, .0014, .0014, .022, y, .008, 0, -.35); };
const MASSEN = [.5, 1, 2];
const last = (s, m) => { const g = m * 1000, H = hoehe(g, 'taille'), r = groesse(g) * .075; s.zyl('seilschnur', .0022, .05, 0, -.025, 0, { n: 8 }); ring(s, 'seilschnur', .006, .0018, 0, -.056, 0); const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(0, -.05 - H - r * 2.5, 0)); gewicht(s, g); s.basis = A; };

// ---------------------------------------------------------------- Die beiden Plätze
const GANG = { stangen: [[3.535, 1.72], [4.575, 5.78]], zu: [[-1, 0], [1, 0]], tische: [[2.86, 1.95], [5.25, 5.55]], platte: .75, tief: [40, 120], mitte: 75 };
const PULT = { stangen: [[3.24, 7.235], [1.66, 7.235]], zu: [[0, 1], [0, 1]], tische: [], platte: .77, tief: [14, 56], mitte: 28 };
for (const [name, P] of [['seilgang', GANG], ['seilpult', PULT]]) { P.G = gestell(...P.stangen, P.zu); P.modell = name; MODELLE[name] = { baue: s => { for (const v of seiten) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeTranslation(v * P.G.S / 2, SE.H, 0)); scheibenrad(s, SE.R, 0, .01); s.basis = A; } }, schatten: [0] }; }

export class Seilkraefte extends Bodenplatz {
  titel = 'Kräfteparallelogramm am Seil';
  wissen = '<li><b>Winkel messen</b> · Lege die Kante des Winkelmessers genau an die Schnur. Der Faden hängt senkrecht und zeigt auf der Skala den Winkel zwischen Schnur und Senkrechter. Es gibt zwei Zahlenreihen: Überlege, welche passt.</li><li><b>Konstruieren</b> · Zeichne die Gewichtskraft und trage beide Winkel an. Stelle die Pfeile so ein, dass die Diagonale genau in den roten Ring zeigt. Ihre Länge ist die Kraft in der Schnur.</li><li><b>Auflösen</b> · Schreibe deine Werte auf und lüfte erst dann das Papier.</li><li><b>Straffer spannen</b> · Verkleinere den Durchhang. Wie ändert sich die Kraft? Kann man die Schnur ganz gerade ziehen?</li><li><b>Knoten verschieben</b> · Fasse das Gewicht mit der Maus und ziehe es nach links, rechts, oben oder unten. Auf welcher Seite ist die Kraft größer: dort, wo die Schnur steil ist, oder dort, wo sie flach ist?</li>';
  constructor(app, anPult = false) {
    super(); const P = this.P = anPult ? PULT : GANG, { x, z, g, S } = P.G; this.S = S; this.tische = P.tische.map(tischAm); this.anPult = anPult;
    this.ort = { raum: 'A314', x, z, g, pult: anPult, stellen: [], radius: .2, nachbarn: anPult ? ['seil', 'flaschenzugpult', 'raketepult', 'wasserrakete'] : ['seilpult', 'riesenpendel', 'kletterseil', 'wurf', 'wasserwurf', 'wasserrakete', 'raketepult'], nur: 'Die Schnur wird in A314 gespannt. Baue den Versuch dort auf.', voll: 'Hier ist gerade kein Platz für die Stangen.' };
    const dabei = t => t.bogen?.bild === '120720' && t.platz === 8 || t.n === 'Schachtel „Schnüre“' || t.n === 'Halbkreis-Winkelmesser'; this.richteEin(app, { name: anPult ? 'Kräfte am Seil, vorn am Pult' : 'Kräfte am Seil über dem Mittelgang', kurz: anPult ? 'Seilversuch am Pult' : 'Seilversuch', modell: P.modell, mass: [.5, 2.1, .3], teile: anPult ? () => false : dabei, einzeln: dabei, leiste: [0, 0, 0] }); this.t.griffmass = [.6, .9, .3]; this.t.u = ['seilkraefte']; this.beginne(); halteFest(this.tische, () => this.steht, this.kurz);
    this.felder = [
      this.wahl('Aufgebaut', 'platz_', ['über den Mittelgang', 'vorn am Pult'], i => { if (i !== +this.anPult) this.zieheUm(); }), this.wahl('Gewicht am Knoten', 'nr', ['0,5 kg', '1 kg', '2 kg'], i => { this.nr = i; Ton.riegel(); }),
      { ...this.regler('Knoten verschieben', 'u', -30, 30, 5, '%'), text: v => v ? zahl(abs(v)) + ' % nach ' + (v < 0 ? 'links' : 'rechts') : 'in der Mitte' }, this.regler('Durchhang', 'd', ...P.tief, anPult ? 1 : 5, 'cm'),
      this.wahl('Winkelmesser anlegen', 'seite', ['weg', 'links', 'rechts'], i => { this.seite = i; this.w = 0; this.pendel = [i === 1 ? .25 : -.25, 0]; if (i) this.sicht = 1; else if (this.sicht === 1) this.sicht = 0; this.app.geraeteplatz.passe(true); }),
      { art: 'regler', name: 'Winkelmesser drehen', min: 0, max: 75, stufe: .5, sprung: .5, lies: () => this.w, stelle: v => { this.pendel[1] += (v - this.w) * GR * (this.seite === 1 ? 1.2 : -1.2); this.w = v; }, text: () => '', wenn: () => this.seite > 0 },
      { art: 'bild', name: 'Blick auf den Winkelmesser', b: 340, h: 262, zeichne: (g, b, h) => this.winkelbild(g, b, h), wenn: () => this.seite > 0 },
      this.regler('Winkel links zur Senkrechten', 'p1w', 20, 89, .5, '°', 1), this.regler('Winkel rechts zur Senkrechten', 'p2w', 20, 89, .5, '°', 1),
      { art: 'bild', name: 'Dein Kräfteplan', b: 340, h: 280, zeichne: (g, b, h) => { const G = this.m * g0, w = this.plan; kraefteplan(g, b, h, { G, winkel: w, F: [this.p1, this.p2], gross: max(G, min(70, max(...zerlege(G, ...w)))), hin: ['Schnur links', 'Schnur rechts'] }); } },
      { ...this.regler('Pfeil F₁', 'p1', 0, 70, .2, 'N', 1), sprung: .2 }, { ...this.regler('Pfeil F₂', 'p2', 0, 70, .2, 'N', 1), sprung: .2 },
      { art: 'bild', name: 'Kraftmesser links und rechts', b: 340, h: 152, zeichne: (g, b, h) => this.messerbild(g, b, h) },
      tasten(knopf(() => this.auf ? 'Papier wieder darüber' : 'Papier lüften', () => { this.auf = !this.auf; Ton.rutscht(); if (this.auf) this.sicht = 0; this.app.geraeteplatz.passe(true); this.app.unruhe(1500); }, true)),
      this.wahl('Blick', 'sicht', ['ganzer Versuch', 'Winkelmesser', 'Kraftmesser'], i => { this.sicht = i; if (i === 1 && !this.seite) this.seite = 1; this.app.geraeteplatz.passe(true); }), { ...this.wahl('Kraftmesser', 'welcher', ['links', 'rechts'], i => { this.welcher = i; this.app.geraeteplatz.passe(true); }), wenn: () => this.sicht === 2 },
      tasten(knopf('Werte eintragen', () => { const F = this.F, N = messbereich(F), rund = f => zahl(round(f / (N === 20 ? .25 : 1)) * (N === 20 ? .25 : 1), N === 20 ? 1 : 0); this.liste.push([zahl(this.m, 1), zahl(this.p1w, 1) + ' / ' + zahl(this.p2w, 1), zahl(this.p1, 1) + ' / ' + zahl(this.p2, 1), this.auf ? F.map(rund).join(' / ') : 'Papier']); if (this.liste.length > 7) this.liste.shift(); Ton.riegel(); }, false, () => !this.p1 && !this.p2), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['m / kg', 30], ['Winkel / °', 108], ['Plan / N', 198], ['gemessen / N', 288]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  get platz_() { return +this.anPult; }
  beginne() { Object.assign(this, { nr: 1, u: 0, d: this.P.mitte, seite: 0, w: 0, p1w: 45, p2w: 45, p1: 0, p2: 0, auf: false, sicht: 0, welcher: 0, liste: [], K: [0, SE.H - .02], hub: 0, pendel: [0, 0], swing: 0 }); }
  get m() { return MASSEN[this.nr]; }
  get ziel() { return [this.u / 100 * this.S, SE.H - this.d / 100]; }
  get seil() { return schnur(this.S, ...this.K); }
  get F() { const [l, r] = this.seil; return spannung(this.m, l.a, r.a); }
  get plan() { return [PI / 2 + this.p1w * GR, PI / 2 - this.p2w * GR]; }
  zieheUm() { const a = this.app, q = this.anPult ? a.seil : a.seilpult, nr = this.nr; this.abbauen(); q.geheHin(); q.baueAuf(); q.nr = nr; }
  baueAuf() {
    if (this.app.steuerung.raum === 'A314' && !this.t.draussen && this.frei && this.tische.length && this.app.freiaufbau.bloecke) { this.app.freiaufbau.stelleUm(false); this.app.melde('Die Stangen klemmen an den Tischen links und rechts vom Mittelgang. Dafür stehen die Tische jetzt wieder in Reihen.', 5000); }
    if (this.app.steuerung.raum === 'A314' && !this.t.draussen && this.frei) for (const T of this.tische) if (!stehtRichtig(T)) { const { x, z, dreh } = T.plan; if (!frei(T, x, z, dreh * GR, T)) { this.app.melde('Für die Stangen müssen die Tische am Mittelgang an ihrem Platz stehen. Drücke auf „Möbel ordnen“ oder schiebe sie zurück.', 6000); return; } setze(T, x, z, dreh * GR); }
    return super.baueAuf();
  }
  geheHin() { this.anPult ? this.app.steuerung.setze(3.9, 5.2, PI + .5, -.02) : this.app.steuerung.setze(4.05, 7.0, .02, -.02); this.app.unruhe(1500); }
  tipp() {
    const G = this.m * g0, richtig = this.seil.map(q => 90 - q.a / GR), gut = [this.p1w, this.p2w].map((w, i) => abs(w - richtig[i]) < 2.2);
    if (this.auf) return !this.p1 && !this.p2 ? 'Du hast schon nachgesehen. Miss jetzt die Winkel und prüfe, ob dein Plan dieselben Werte liefert.' : 'Vergleiche deine Pfeile mit der Anzeige. Schon ein Grad daneben ändert die Kraft bei flacher Schnur deutlich.';
    if (this.seite) { const a = this.seil[this.seite - 1].a / GR; return abs(this.w - a) > 1.2 ? 'Drehe den Winkelmesser, bis seine Kante genau auf der Schnur liegt.' : abs(this.pendel[0]) > .02 ? 'Warte, bis der Faden ruhig hängt.' : 'Die Kante liegt an. Lies am Faden ab und trage den Winkel zur Senkrechten ein.'; }
    if (!this.p1 && !this.p2) return 'Lege den Winkelmesser links und rechts an die Schnur und übertrage beide Winkel in den Plan.'; return abweichung(G, [this.p1, this.p2], ...this.plan) > .04 ? 'Ändere beide Pfeile, bis die Diagonale im roten Ring endet.' : gut.every(q => q) ? 'Der Plan ist fertig. Notiere beide Kräfte und lüfte dann das Papier.' : 'Das Parallelogramm schließt sich. Bist du sicher, dass beide Winkel stimmen?';
  }
  // Punkt am Seil, an dem der Winkelmesser liegt
  anlage(i) { const q = this.seil[i], f = min(.5, .55 / q.lang); return [this.K[0] + (q.t[0] - this.K[0]) * f, this.K[1] + (q.t[1] - this.K[1]) * f]; }
  blick() {
    const w = this.t.ort.g; if (this.sicht === 1 && this.seite) { const [x, y] = this.anlage(this.seite - 1); return { mitte: this.welt(x, y - .06, 0), w, a: 0, b: .02, breite: .46, hoch: .46, von: .5, bis: 1.2 }; }
    if (this.sicht === 2) return { mitte: this.welt((this.welcher ? 1 : -1) * (this.S / 2 + SE.R), SE.muffe + .13, 0), w, a: 0, b: .03, breite: .26, hoch: .42, von: .4, bis: 1 }; return this.anPult ? { mitte: this.welt(0, 1.5, 0), w, a: .12, b: .05, breite: 1.95, hoch: 1.5, von: 1.4, bis: 3 } : { mitte: this.welt(0, 1.45, 0), w, a: .5, b: .06, breite: 3.8, hoch: 2, von: 2.4, bis: 3.4 };
  }
  winkelbild(g, b, h) { // so sieht man es, wenn man nah herangeht
    if (!this.seite) return; const i = this.seite - 1, v = i ? 1 : -1, a = this.seil[i].a, X = b / 2, Y = 74, R = 150; g.fillStyle = '#c9cfd2'; g.fillRect(0, 0, b, h); g.strokeStyle = '#8c3410'; g.lineWidth = 7; const s = (w, l, L) => strich(g, X - v * cos(w) * l, Y + sin(w) * l, X + v * cos(w) * L, Y - sin(w) * L); s(a, 300, 300); g.strokeStyle = '#e2571f'; g.lineWidth = 5; s(a, 300, 300);
    g.save(); g.translate(X, Y); g.rotate(-v * this.w * GR); g.fillStyle = 'rgba(214,232,244,.8)'; g.beginPath(); g.arc(0, 0, R + 3, 0, PI); g.fill(); winkelskala(g, 0, 0, R); g.restore();
    const f = this.pendel[0], x = X + sin(f) * 172, y = Y + cos(f) * 172; g.strokeStyle = '#20252b'; g.lineWidth = 1.5; strich(g, X, Y, x, y); g.fillStyle = '#c39a45'; g.beginPath(); g.arc(x, y + 5, 7, 0, 7); g.fill(); g.beginPath(); g.arc(X, Y, 3.4, 0, 7); g.fill();
  }
  messerbild(g, b, h) {
    const F = this.F, N = messbereich(F), farbe = { 20: '#e0762c', 100: '#2f62b0' }[N]; F.forEach((f, i) => { g.save(); g.translate(0, i * 76); g.beginPath(); g.rect(0, 0, b, 74); g.clip(); if (this.auf) kraftskala(g, b, 74, N, f, farbe); else { g.fillStyle = '#1a2430'; g.fillRect(0, 0, b, 74); g.fillStyle = '#f6f4ec'; g.fillRect(6, 8, b - 12, 58); g.strokeStyle = '#d3cfbf'; g.lineWidth = 1; for (const y of [20, 41, 56]) strich(g, 6, y, b - 6, y + 2); g.strokeStyle = '#8d9398'; g.lineWidth = 2.4; for (const x of [60, 170, 280]) strich(g, x - 9, 60, x + 9, 61); schrift(g, i ? 'rechts: unter dem Papier' : 'links: unter dem Papier', b / 2, 34, 14, '#5a5a52', 600); } g.restore(); });
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, S = this.S, P = this.P; W.gruppe(s => { seiten.forEach((v, i) => { const x = v * S / 2, X = v * (S / 2 + SE.R); tischstange(s, x, P.G.zu[i], SE.H + .08, P.platte); muffe(s, x, SE.H, .012); s.zyl('metall', .007, .004, x, SE.H, .011, { ...tief, n: 18 }); muffe(s, x, SE.muffe, 0); s.zyl('metall', .0042, HINTER, X, SE.muffe, -HINTER / 2, { ...tief, n: 14 }).zyl('metall', .0042, SE.R + .02, x + v * SE.R / 2, SE.muffe, -HINTER, { ...quer, n: 14 }); }); });
    T.seil = [0, 1].map(() => new Strahl(k, g, raum, 26, 7, 'seilschnur~')); T.messer = [0, 1].map(i => { const v = i ? 1 : -1, G = new THREE.Group(), art = {}; G.position.set(v * (S / 2 + SE.R), 0, 0); g.add(G); for (const N of [20, 100]) { const H = new THREE.Group(); G.add(H); W.gruppe(s => kraftmesser(s, N, 0, 'huelse'), 0, 0, 0, H); art[N] = { H, kolben: W.gruppe(s => kraftmesser(s, N, 0, 'kolben'), 0, 0, 0, H) }; } return { G, art }; });
    T.papier = seiten.map(v => W.gruppe(papierrohr, v * (S / 2 + SE.R), SE.muffe + .1, 0)); T.last = new THREE.Group(); g.add(T.last); W.gruppe(s => s.dazu('seilschnur', new THREE.SphereGeometry(.0068, 14, 10)), 0, 0, 0, T.last); T.gewichte = MASSEN.map(m => W.gruppe(s => last(s, m), 0, 0, 0, T.last));
    T.wm = new THREE.Group(); g.add(T.wm); T.platte = W.gruppe(winkelmesser, 0, 0, .006, T.wm); T.lot = W.gruppe(lot, 0, 0, .006, T.wm);
    this.ziehgriff(T.wm, [.27, .16, .03], [0, -.06, .006], () => 'Winkelmesser drehen', { wenn: () => this.seite > 0, beginn: () => this.w, zieh: ([x, y], [dx, dy], w0) => { const q = T.wm.position, v = this.seite === 2 ? 1 : -1, a = atan2(y - q.y, x - q.x), a0 = atan2(y - dy - q.y, x - dx - q.x); let d = a - a0; d -= 2 * PI * round(d / 2 / PI); const w = klemm(round((w0 + v * d / GR) * 2) / 2, 0, 75); this.pendel[1] += (w - this.w) * GR * -1.2 * v; this.w = w; } });
    this.ziehgriff(T.last, [.16, .34, .16], [0, -.14, 0], () => 'Knoten ziehen · Klick: anderes Gewicht', { beginn: () => [...this.K], zieh: (_, [dx, dy], [x0, y0]) => { this.hand = true; this.u = klemm(round((x0 + dx) / S * 100), -30, 30); this.d = klemm(round((SE.H - y0 - dy) * 100), ...P.tief); }, lass: () => { this.hand = false; } }, () => { this.nr = (this.nr + 1) % 3; Ton.riegel(); }); T.papier.forEach(n => this.griff(n, [.09, .24, .09], [0, 0, 0], () => this.auf ? 'Papier wieder darüber' : 'Papier lüften', () => { this.auf = !this.auf; Ton.rutscht(); })); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const S = this.S, F = this.F, N = messbereich(F), seil = this.seil, [x, y] = this.K;
    seil.forEach((q, i) => { const v = i ? 1 : -1, oben = SE.muffe - hakenBei(N, F[i]), l = [[x, y, 0]]; for (let j = 1; j < 14; j++) l.push([x + (q.t[0] - x) * j / 13, y + (q.t[1] - y) * j / 13, 0]); for (let j = 1; j <= 10; j++) { const w = (PI / 2 + q.a) * (1 - j / 10); l.push([v * (S / 2 + SE.R * cos(w)), SE.H + SE.R * sin(w), 0]); } l.push([v * (S / 2 + SE.R), (SE.H + oben) / 2, 0], [v * (S / 2 + SE.R), oben, 0]); T.seil[i].lege(l, () => .0025); const M = T.messer[i]; M.G.position.y = oben; for (const n of [20, 100]) M.art[n].H.visible = n === N; M.art[N].kolben.position.y = -KM.weg * min(1.04, F[i] / N); T.papier[i].position.y = SE.muffe + .1 + this.hub * .27; });
    T.last.position.set(x, y, 0); T.last.rotation.z = this.swing; T.gewichte.forEach((n, i) => { n.visible = i === this.nr; }); T.wm.visible = this.seite > 0; if (this.seite) { const i = this.seite - 1, [X, Y] = this.anlage(i); T.wm.position.set(X, Y, 0); T.platte.rotation.z = (i ? 1 : -1) * this.w * GR; T.lot.rotation.z = this.pendel[0]; }
  }
  aktualisiere(dt) {
    let regt = false; const Z = this.ziel; for (const i of [0, 1]) { const d = Z[i] - this.K[i]; this.K[i] += d * min(1, dt * (this.hand ? 16 : 5)); if (abs(d) > 2e-4) regt = true; else this.K[i] = Z[i]; } const h = (this.auf ? 1 : 0) - this.hub; this.hub += klemm(h, -dt * 1.6, dt * 1.6); if (abs(h) > 1e-3) regt = true;
    if (this.seite) { const p = this.pendel, n = 4; for (let i = 0; i < n; i++) { p[1] += (-g0 / .17 * sin(p[0]) - 2.6 * p[1]) * dt / n; p[0] += p[1] * dt / n; } if (abs(p[0]) + abs(p[1]) > 2e-3) regt = true; else p[0] = p[1] = 0; } this.zeige(); return regt;
  }
}
