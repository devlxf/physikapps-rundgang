// Wasserrakete am gespannten Faden: Rakete aus dem Karton in Schrank A314-1, Startvorrichtung und
// Startpistole von der Schrankoberseite (Fotos 121600, 121426). Der Faden führt von einem Stativ vorn an der
// Tafel über den Mittelgang zu einem Nagel in der Rückwand über Schrank 4 (Mechanik-Schülerversuche). Im Unterricht hält ihn jemand fest, ein Zweiter
// richtet die Rakete aus und ein Dritter pumpt; hier übernehmen das zwei Stativklemmen und das Bedienfeld.
// Starten kann man vom Rolltisch an der Tafel oder vorn am Pult: Dort steckt die Stange in einer Tischklemme.
// Gerechnet wird entlang des Fadens: Druckluft dehnt sich adiabatisch aus und treibt erst das Wasser, dann
// sich selbst aus der Düse; dazu Steigung, Reibung der Ösen und Luftwiderstand.
import * as THREE from 'three';
import { neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { Sammler } from './bau.js';
import { schrift, strich, quer, tief, ring, drehteil, lochstativ, kugel, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle, schrankgriff } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { Strahl } from './strahl.js';
import { baueArt } from './moebel.js';
import { tischstange } from './grossstativ.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, sqrt, max, min, hypot, atan2, asin, acos, random } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wasserrakete.mjs benutzt)
export const RK = { V: 1e-3, A: PI / 4 * .009 ** 2, m: .13, pa: 1.013e5, cwA: .0022, mu: .16, hub: .25e-3, pmax: 3 }; // Flasche, Düse, Leermasse, Luftdruck, Luftwiderstand, Reibung der Öse, Pumpenhub, Sicherheitsventil in bar
export const luftraum = ml => max(2e-5, RK.V - ml * 1e-6);
export const hub = (bar, ml) => min(RK.pmax, bar + RK.pa / 1e5 * RK.hub / luftraum(ml));                   // Überdruck nach einem Kolbenhub
export const lade = (ml, bar) => ({ s: 0, v: 0, t: 0, w: ml * 1e-3, w0: ml * 1e-3, p0: RK.pa + bar * 1e5, V0: luftraum(ml), luft: 1, p: RK.pa + bar * 1e5 }); // w: Wasser in kg, luft: Anteil der Druckluft, der noch da ist
export function flug(z, dt, steigung) { // eindimensional entlang des Fadens; gibt den Schub zurück
  const n = Math.ceil(dt / 2e-4), h = dt / n, m0 = z.p0 * z.V0 / 287 / 293; let F = 0; for (let i = 0; i < n; i++) {
    F = 0; if (z.w > 0) { z.p = z.p0 * (z.V0 / max(2e-5, RK.V - z.w / 1000)) ** 1.4; const d = z.p - RK.pa; if (d > 50) { F = 2 * RK.A * d; z.w = max(0, z.w - 1000 * RK.A * sqrt(2 * d / 1000) * h); } }
    else { const pn = z.p0 * (z.V0 / RK.V) ** 1.4; z.p = pn * z.luft ** 1.4; if (z.p > RK.pa * 1.004) { const T = 293 * (z.V0 / RK.V * z.luft) ** .4, c = sqrt(1.4 * 287 * T), eng = z.p / RK.pa > 1.893, M = eng ? 1 : sqrt(5 * ((z.p / RK.pa) ** (.4 / 1.4) - 1)), q = 1 + .2 * M * M, pe = z.p / q ** 3.5, ve = M * c / sqrt(q), strom = RK.A * ve * pe / (287 * T / q); F = .9 * (strom * ve + (pe - RK.pa) * RK.A); z.luft = max(.01, z.luft - strom * h / m0); } }
    const m = RK.m + z.w, g = 9.81, hang = m * g * sin(steigung), reib = RK.mu * m * g * cos(steigung); let K = F - hang - .6 * RK.cwA * z.v * abs(z.v); if (z.v > 1e-3) K -= reib; else if (z.v < -1e-3) K += reib; else K = abs(K) <= reib ? 0 : K - Math.sign(K) * reib;
    const v = z.v + K / m * h; z.v = v * z.v < 0 ? 0 : v; z.s += z.v * h; z.t += h;
  } return F;
}

// ---------------------------------------------------------------- Faden, Rakete, Startvorrichtung
export const NAGEL = [4.1, 2.56, .055];                            // in der Rückwand über Schrank 4; moebel.js zeichnet ihn
const P0 = [-.32, 1.4], S0 = .3, OESE = .058, SPITZE = .4;         // Fadenanfang im Aufbau, Düse beim Start, Abstand der Achse vom Faden, Länge der Rakete
function bahn(x, z) { // Startplatz -> Länge und Steigung des Fadens, Prellklotz, Flugweg; am(l, q): Punkt l am Faden, q darüber
  const LANG = hypot(NAGEL[0] - x, NAGEL[2] - z), STEIG = atan2(NAGEL[1] - P0[1], LANG - P0[0]), STOPP = ((z - .95) * LANG / (z - NAGEL[2]) - P0[0]) / cos(STEIG); return { x, z, g: atan2(z - NAGEL[2], NAGEL[0] - x), LANG, STEIG, STOPP, WEG: STOPP - S0 - SPITZE - .02, am: (l, q = 0) => [P0[0] + l * cos(STEIG) - q * sin(STEIG), P0[1] + l * sin(STEIG) + q * cos(STEIG)] };
}
const TAFEL = bahn(4.1, 8.9), PULT = bahn(3.4, 7.65);
neueMaterialien({ petflasche: { color: '#e4f1f7', roughness: .06, transparent: true, opacity: .3 }, raketenrot: { color: '#d8232a', roughness: .3 }, raketenwasser: { color: '#7fb6d2', roughness: .05, transparent: true, opacity: .62 }, startfaden: { color: '#fff3b0', roughness: .8 }, schaumstoff: { color: '#6f7a86', roughness: 1 }, raketentuch: { color: '#8a97a0', roughness: 1 } });
const liegend = [0, 0, 0, 0, 0, -PI / 2];
export function rakete(s) { // Achse längs x, Düse bei x = 0, Ösen oben
  drehteil(s, 'petflasche', [[.0105, 0], [.0105, .02], [.014, .026], [.03, .06], [.0415, .085], [.0425, .098], [.038, .115], [.038, .125], [.0425, .142], ...reihe(13).map(i => [i % 2 ? .0412 : .0428, .15 + i * .009]), [.0405, .272], [.03, .28]], ...liegend, 48); s.zyl('raketenrot', .0445, .082, .061, 0, 0, { ...quer, n: 44, offen: true });
  for (const w of [-PI / 2, PI / 6, 5 * PI / 6]) { const f = new THREE.Shape(); [[.02, .043], [.1, .043], [.05, .096], [-.004, .1]].forEach((p, i) => f[i ? 'lineTo' : 'moveTo'](...p)); s.dazu('raketenrot', new THREE.ExtrudeGeometry(f, { depth: .003, bevelEnabled: false }).translate(0, 0, -.0015).rotateX(w - PI / 2), 0, 0, 0); }
  drehteil(s, 'schwarz', [[.043, .262], [.0458, .262], [.0458, .276], [.043, .276]], ...liegend, 44); drehteil(s, 'raketenrot', reihe(16).map(i => { const u = i / 15; return [.0448 * sqrt(max(0, 1 - u ** 2.1)), .276 + u * (SPITZE - .276)]; }), ...liegend, 44); for (const x of [.105, .255]) { ring(s, 'metall', .0045, .001, x, OESE - .0035, 0, 0, PI / 2, 0); s.kasten('schwarz', .006, .008, .004, x, .049, 0); }
}
const pistole = s => { s.kasten('schwarz', .13, .034, .026, 0, .055, 0).kasten('schwarz', .036, .075, .024, .05, .018, 0, 0, 0, .25).kasten('raketenrot', .014, .022, .012, .012, .03, 0, 0, 0, .3).zyl('schwarz', .007, .02, -.072, .055, 0, { ...quer, n: 14 }); };
const flach = (s, f, x, y, z, w) => { const A = s.basis.clone(); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, y + .013, z)).multiply(new THREE.Matrix4().makeRotationX(PI / 2)); f(s); s.basis = A; };
MODELLE.raketepult = { baue: s => s.kasten('raketentuch', 1.1, .004, .42, 0, .002, 0), schatten: [0] }; // Tuch auf dem Boden
MODELLE.wasserrakete = { baue: s => baueArt(s, { b: .8, t: .56 }, s.raum, null, 'rolltisch'), schatten: [.4] };

export class Wasserrakete extends Bodenplatz {
  titel = 'Wasserrakete am Faden';
  wissen = '<li><b>Rückstoß</b> · Die Druckluft schleudert das Wasser nach hinten hinaus und treibt dadurch die Rakete nach vorn.</li><li><b>Wie viel Wasser?</b> · Mit wenig Wasser fehlt die Masse, die man wegschleudern kann. Mit viel Wasser fehlt die Luft, die es hinausdrückt. Dazwischen liegt die beste Füllung.</li><li><b>Druck</b> · Suche zu einer Füllung den kleinsten Druck, mit dem die Rakete hinten ankommt.</li><li><b>Pumpen</b> · Zähle die Hübe bis 2 bar bei wenig und bei viel Wasser. Warum sind es so unterschiedlich viele?</li><li><b>In echt</b> hält vorn jemand den Faden, und niemand steht in der Flugbahn. Draußen fliegt die Rakete ohne Faden viel höher.</li>';
  constructor(app, anPult = false) {
    super(); const B = this.B = anPult ? PULT : TAFEL, mein = t => /Wasserrakete/.test(t.n); this.anPult = anPult;
    this.ort = { raum: 'A314', x: B.x, z: B.z, g: B.g, pult: anPult, stellen: anPult ? [[3.88, 7.6]] : [[B.x, B.z], [B.x + .62, B.z - .1]], radius: anPult ? .16 : .26, nachbarn: ['wurf', 'wasserwurf', 'riesenpendel', 'kletterseil', 'seil', ...(anPult ? ['wasserrakete', 'seilpult', 'flaschenzugpult'] : ['raketepult'])], nur: 'Der Faden für die Wasserrakete wird in A314 gespannt. Baue den Versuch dort auf.', voll: anPult ? 'Neben dem Pult ist kein Platz für die Luftpumpe. Räume dort frei oder drücke auf „Möbel ordnen“.' : 'Vorn an der Tafel ist kein Platz für den Start. Räume dort frei oder drücke auf „Möbel ordnen“.' };
    this.richteEin(app, { name: anPult ? 'Wasserrakete am Pult' : 'Wasserrakete auf dem Rolltisch', kurz: anPult ? 'Raketenstart am Pult' : 'Raketenstart', modell: anPult ? 'raketepult' : 'wasserrakete', mass: [.8, .76, anPult ? .42 : .56], teile: anPult ? () => false : mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['wasserrakete']; this.beginne();
    if (anPult) this.oben = app.wasserrakete.oben; else { // Startvorrichtung und Pistole liegen sonst oben auf Schrank 1
      const s = new Sammler('A314'), h = this.oben = new THREE.Group(), B = s.basis.clone(); s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(.12).setPosition(.42, 2.21, .38)); lochstativ(s); s.basis = B; flach(s, pistole, 1.28, 2.06, .38, .5); s.rohr('schwarz', [[1.21, 2.073, .33], [1.08, 2.066, .3], [.98, 2.066, .4], [.8, 2.066, .34], [.6, 2.09, .3], [.44, 2.2, .34]], .003, 7); s.fertig(h, n => mat(n, 'A314')); for (const n of h.children) n.raycast = () => {}; app.welt.add(h); schrankgriff(this, [1.3, .4, .36], [.8, 2.25, .36], 'A314', 'Startvorrichtung der Wasserrakete', ['wasserrakete']);
    }
    this.felder = [
      { ...this.wahl('Startplatz', 'platz_', ['Tisch an der Tafel', 'vorn am Pult'], i => { if (i !== +this.anPult && this.lage !== 'flug') { const q = this.anPult ? app.wasserrakete : app.raketepult; this.abbauen(); q.geheHin(); q.baueAuf(); } }) },
      { art: 'regler', name: 'Wasser in der Flasche', min: 0, max: 1000, stufe: 25, sprung: 50, lies: () => this.ml, stelle: v => { this.ml = v; this.neuesWasser = true; }, text: v => zahl(v) + ' ml', fest: () => this.bar > .01 || this.lage !== 'bereit' },
      tasten(knopf('Pumpen', () => this.pumpe(), false, () => this.lage !== 'bereit'), knopf('Luft ablassen', () => { this.bar = 0; Ton.zischt(.5, .2); }, false, () => this.lage !== 'bereit' || this.bar < .01)),
      { art: 'bild', name: 'Manometer an der Pumpe', b: 340, h: 118, zeichne: (g, b, h) => this.manometer(g, b, h) },
      tasten(knopf(() => this.lage === 'bereit' ? 'Auslösen' : 'Rakete zurückholen', () => this.lage === 'bereit' ? this.loeseAus() : this.zurueck(), true, () => this.lage === 'flug' || (this.lage === 'bereit' && this.bar < .1))),
      { art: 'werte', liste: [['Strecke am Faden', () => this.lage === 'bereit' ? '–' : zahl(this.z.s, 1) + ' m'], ['Flugzeit im Video', () => this.lage === 'bereit' ? '–' : zahl(this.z.t, 2) + ' s']] },
      this.wahl('Blick', 'sicht_', ['am Start', 'ganzer Flug', 'mitfliegen'], i => { this.sicht_ = i; this.app.geraeteplatz.passe(true); }), this.wahl('Zeit', 'lupe', ['normal', 'zehnmal langsamer']),
      { art: 'bild', name: 'Alle Flüge', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Wasser / ml', 60], ['Druck / bar', 150], ['Ergebnis', 260]], this.liste), wenn: () => this.liste.length > 0 }, { ...tasten(knopf('Liste leeren', () => { this.liste = []; })), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { ml: 100, bar: 0, zeiger: 0, lage: 'bereit', z: lade(100, 0), hubt: 9, sicht_: 0, lupe: 0, liste: [], tropfen: [], nass: 0, ruhe: 0, neuesWasser: true, huebe: 0 }); }
  pumpe() { if (this.lage !== 'bereit' || this.hubt < .3) return; const p = hub(this.bar, this.ml); this.hubt = 0; this.huebe++; if (p >= RK.pmax) { Ton.zischt(.5, .18); this.voll = 2; } else Ton.zischt(.22, .06); this.bar = p; this.app.unruhe(900); }
  loeseAus() { if (this.lage !== 'bereit' || this.bar < .1) return; this.z = lade(this.ml, this.bar); this.letzte = [zahl(this.ml), zahl(this.bar, 1)]; this.lage = 'flug'; this.ruhe = 0; Ton.riegel(); Ton.plopp(1); Ton.zischt(.5, .5); this.app.unruhe(6000); }
  zurueck() { this.lage = 'bereit'; this.bar = 0; this.huebe = 0; this.z = lade(this.ml, 0); this.neuesWasser = true; Ton.rutscht(); this.app.unruhe(900); }
  leer(an) { if (an) this.lage === 'bereit' ? this.loeseAus() : this.lage === 'aus' && this.zurueck(); }
  tasten = { KeyP: () => this.pumpe() };
  get platz_() { return +this.anPult; }
  geheHin() { this.anPult ? this.app.steuerung.setze(4.75, 6.75, 2.25, .0) : this.app.steuerung.setze(5.6, 7.9, PI / 2 + .45, .02); this.app.unruhe(1500); }
  tipp() {
    if (this.lage === 'flug') return 'Achtung, sie fliegt!'; if (this.lage === 'aus') return this.ziel ? 'Angekommen! Geht es auch mit weniger Druck oder noch schneller?' : this.ml < 75 ? 'Zu kurz. Mit so wenig Wasser gibt es kaum Rückstoß.' : this.ml > 500 ? 'Zu kurz. Bei so viel Wasser bleibt wenig Platz für die Druckluft.' : 'Noch nicht ganz. Pumpe mehr Luft hinein oder ändere die Wassermenge.';
    return this.voll > 0 ? 'Bei 3 bar bläst das Sicherheitsventil ab. Mehr Druck geht nicht.' : this.bar < .1 ? 'Fülle Wasser ein und pumpe. Die Taste P pumpt auch, die Leertaste löst aus.' : 'Die Flugbahn ist frei. Du kannst auslösen.';
  }
  punkt(l, q = 0) { const [x, y] = this.B.am(l, q); return this.welt(x, y, 0); }
  blick() {
    if (this.sicht_ === 0) return { mitte: this.welt(.12, 1.22, 0), w: this.t.ort.g, a: .28, b: .1, breite: 1.5, hoch: 1.15, von: .6, bis: 3 };
    const nach = (auge, ziel) => { const d = auge.clone().sub(ziel).normalize(); return { mitte: ziel, auge, w: 0, a: atan2(d.x, d.z), b: asin(d.y), breite: 1, von: 1, bis: 1 }; }; if (this.sicht_ === 1) return nach(V(6.9, 2.05, 9.3), V(3.9, 1.7, 4.6));
    const l = S0 + this.z.s, p = this.punkt(l - .62, .1), q = this.punkt(l + .9, -.05); p.x += .24; return nach(p, q);
  }
  manometer(g, b, h) {
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); const X = 170, Y = 98, R = 82, w = v => PI + v / 4 * PI; g.fillStyle = '#f7f5ee'; g.beginPath(); g.arc(X, Y, R + 8, PI, 2 * PI); g.lineTo(X + R + 8, Y + 14); g.lineTo(X - R - 8, Y + 14); g.fill(); g.strokeStyle = '#c7332b'; g.lineWidth = 5; g.beginPath(); g.arc(X, Y, R - 3, w(3), w(4)); g.stroke();
    g.strokeStyle = '#1a1e22'; for (let i = 0; i <= 40; i++) { const a = w(i / 10), r = R - (i % 10 ? i % 5 ? 7 : 11 : 16); g.lineWidth = i % 10 ? 1 : 2; strich(g, X + R * cos(a), Y + R * sin(a), X + r * cos(a), Y + r * sin(a)); if (i % 10 === 0) schrift(g, i / 10, X + (R - 27) * cos(a), Y + (R - 27) * sin(a) - (i % 40 ? 0 : 3), 14, '#1a1e22', 700); } schrift(g, 'bar', X, Y - 30, 12, '#1a1e22', 600); const a = w(this.zeiger); g.strokeStyle = '#1a1e22'; g.lineWidth = 3; strich(g, X - 12 * cos(a), Y - 12 * sin(a), X + (R - 14) * cos(a), Y + (R - 14) * sin(a)); g.fillStyle = '#1a1e22'; g.beginPath(); g.arc(X, Y, 6, 0, 2 * PI); g.fill(); schrift(g, 'Hübe', 34, 22, 11.5, '#a9c3d4', 600); schrift(g, this.huebe, 34, 44, 22, '#f2f6f8', 600);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const { LANG, STEIG, STOPP, am } = this.B, P = this.anPult, W = werkbank(g, k, raum), T = this.T = {}, ende = [LANG - .004, NAGEL[1] - .002]; W.gruppe(s => { s.rohr('startfaden', [[P0[0], P0[1], 0], [ende[0], ende[1], 0]], .0018, 5, false); for (let m = 1; S0 + m < STOPP; m++) { const [x, y] = am(S0 + m); s.dazu('raketenrot', new THREE.SphereGeometry(.0045, 10, 8), x, y, 0); } });
    W.gruppe(s => { // Stativ, Startvorrichtung und Pistole auf dem Rolltisch
      if (P) tischstange(s, P0[0], [0, -1], 1.5, .77, 0); else s.kasten('eisen', .3, .022, .06, P0[0] + .04, .764, 0).kasten('eisen', .06, .022, .34, P0[0] + .02, .764, 0).zyl('metall', .0065, .74, P0[0], 1.12, 0, { n: 20 }); s.kasten('muffengrau', .03, .034, .03, P0[0], P0[1], 0).kasten('muffengrau', .034, .05, .034, P0[0], am(0, -OESE)[1], 0); const A = s.basis.clone(), [x, y] = am(S0 - .1, -OESE); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationZ(STEIG).setPosition(x, y, 0)); s.zyl('schwarz', .021, .12, .03, 0, 0, { ...quer, n: 30 }).zyl('schwarz', .0098, .06, .115, 0, 0, { ...quer, n: 20 }).zyl('metall', .006, .16, -.1, 0, 0, { ...quer, n: 16 }); s.basis.multiply(new THREE.Matrix4().makeRotationY(PI / 2)).multiply(new THREE.Matrix4().makeRotationZ(.55)); lochstativ(s); s.basis = A;
      const [u, v] = am(S0 - .12, -OESE - .02); if (P) { flach(s, pistole, .16, .77, -.16, .4); s.rohr('schwarz', [[.095, .783, -.13], [.0, .776, -.11], [-.1, .776, -.13], [-.14, .84, -.09], [-.1, 1.05, -.04], [u, v, .01]], .003, 7); } else { flach(s, pistole, .2, .752, .16, -.5); s.rohr('schwarz', [[.137, .765, .126], [.04, .758, .1], [-.06, .758, .14], [-.12, .8, .12], [-.1, 1.05, .08], [u, v, .01]], .003, 7); }
      s.rohr('schwarz', [[u - .02, v, -.01], [-.2, 1.15, .1], [-.08, .82, .26], [-.02, .5, .36], [-.02, .1, .46], [.03, .05, .58]], .0052, 8);
      s.kasten('schwarz', .26, .016, .07, .08, .008, .62).zyl('raketenrot', .019, .56, .08, .3, .62, { n: 28 }).zyl('schwarz', .023, .04, .08, .57, .62, { n: 28 }).zyl('metall', .034, .02, .08, .085, .654, { ...tief, n: 30 }).zyl('papier', .03, .003, .08, .085, .665, { ...tief, n: 30 }).kasten('schwarz', .002, .022, .001, .076, .092, .6675, 0, 0, .4);
      { const [a, b] = am(STOPP, 0); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationZ(STEIG).setPosition(a, b, 0)); s.zyl('schaumstoff', .07, .09, .05, -.03, 0, { ...quer, n: 30 }); s.basis = A; }
    });
    T.kolben = W.gruppe(s => s.zyl('chrom', .006, .34, 0, .17, 0, { n: 16 }).zyl('schwarz', .0125, .24, 0, .345, 0, { ...quer, n: 20 }), .08, .3, .62);
    T.rakete = new THREE.Group(); g.add(T.rakete); W.gruppe(rakete, 0, 0, 0, T.rakete); T.vorn = W.gruppe(s => s.zyl('raketenwasser', .0385, 1, .5, 0, 0, { ...quer, n: 30 }), .035, 0, 0, T.rakete); T.liegt = new THREE.Mesh(new THREE.BufferGeometry(), mat('raketenwasser~', raum)); T.liegt.name = 'raketenwasser'; T.liegt.raycast = () => {}; T.liegt.renderOrder = 2; T.rakete.add(T.liegt); k.userData.netze.push(T.liegt); this.neuesWasser = true;
    T.strahl = new Strahl(k, g, raum, 10, 8); T.tropfen = reihe(70).map(i => { const n = W.gruppe(s => kugel(s, 'strahlwasser', .003 + (i % 4) * .0011, 0, 0, 0, 8)); n.visible = false; return n; });
    T.pfuetze = W.gruppe(s => { const f = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const w = i / 20 * PI, r = .42 * (1 + .14 * sin(3 * w + 1) + .09 * sin(5 * w)); f[i ? 'lineTo' : 'moveTo'](1.3 * r * cos(w), r * .7 * sin(w)); } s.dazu('pfuetze', new THREE.ShapeGeometry(f), 0, 0, 0, -PI / 2, 0, 0); }, .85, .003, 0); T.pfuetze.visible = false;
    this.griff(g, [.14, .1, .16], P ? [.16, .81, -.16] : [.2, .79, .16], () => this.lage === 'bereit' ? this.bar < .1 ? 'Startpistole: erst pumpen' : 'Auslösen' : 'Rakete zurückholen', () => this.leer(true)); this.griff(g, [.28, .8, .12], [.08, .42, .62], 'Pumpen', () => this.pumpe()); this.zeige(0);
  }
  zeige(F) {
    const T = this.T; if (!T) return; const { STEIG, am } = this.B, z = this.z, l = S0 + z.s, [x, y] = am(l, -OESE), voll = z.w * 1000 / (RK.V * 1e6); T.rakete.position.set(x, y, 0); T.rakete.rotation.z = STEIG; T.kolben.position.y = .3 + .3 * (this.hubt < .32 ? abs(2 * this.hubt / .32 - 1) : 1) - .02;
    if (this.neuesWasser) { // ruhendes Wasser: Kreisabschnitt mit waagerechter Oberfläche
      this.neuesWasser = false; const f = klemm(this.ml / 1000, 0, 1); let a = 0, b = PI; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; (m - sin(m) * cos(m)) / PI < f ? a = m : b = m; } const w = max(.02, a), q = new THREE.Shape(), r = .0385; for (let i = 0; i <= 28; i++) { const u = -PI / 2 - w + 2 * w * i / 28; q[i ? 'lineTo' : 'moveTo'](r * cos(u), r * sin(u)); } T.liegt.geometry.dispose(); T.liegt.geometry = new THREE.ExtrudeGeometry(q, { depth: .212, bevelEnabled: false }).rotateY(PI / 2).translate(.058, 0, 0); this.z.w = this.ml / 1000;
    }
    const fliegt = this.lage !== 'bereit'; T.liegt.visible = !fliegt && this.ml > 0; T.vorn.visible = fliegt && z.w > .002; T.vorn.scale.x = max(.001, .235 * voll);
    if (F > .2 && this.lage === 'flug') { const n = z.w > 0 ? .75 : .35, t = z.t * 90; T.strahl.lege(reihe(10).map(i => { const [a, b] = am(l - .002 - i / 9 * n, -OESE + .012 * (i / 9) * sin(t + i * 1.7)); return [a, b - .02 * (i / 9) ** 2, .012 * (i / 9) * cos(t * 1.3 + i)]; }), i => (.0045 + .028 * (i / 9) ** 1.3) * (z.w > 0 ? 1 : .7)); } else T.strahl.aus();
    T.tropfen.forEach((n, i) => { const q = this.tropfen[i]; n.visible = !!q; if (q) n.position.set(q.x, q.y, q.z); }); T.pfuetze.visible = this.nass > .01; T.pfuetze.scale.set(sqrt(this.nass), 1, sqrt(this.nass));
  }
  aktualisiere(dt) {
    const { STEIG, WEG, am } = this.B, alt = this.zeiger; this.hubt += dt; this.voll = max(0, (this.voll || 0) - dt); const soll = this.lage === 'bereit' ? this.bar : max(0, this.z.p / 1e5 - 1.013) * (this.z.s > .05 ? 0 : 1); this.zeiger += (soll - this.zeiger) * min(1, dt * 9); let F = 0, bewegt = this.hubt < .4 || abs(this.zeiger - alt) > 1e-4; const z = this.z;
    if (this.lage === 'flug') {
      bewegt = true; const d = this.lupe ? dt / 10 : dt, w0 = z.w; F = flug(z, d, STEIG); const neu = (w0 - z.w) * 1000; this.nass = min(1.6, this.nass + neu / 700); const v = z.w > 0 ? sqrt(max(0, 2 * (z.p - RK.pa) / 1000)) : 0;
      for (let i = 0; i < min(26, neu / 6) && this.tropfen.length < 70; i++) { const l = S0 + z.s - random() * .5, [x, y] = am(l, -OESE), u = (z.v - v) * (.35 + .5 * random()); this.tropfen.push({ x, y, z: 0, vx: u, vy: u * sin(STEIG) + 1.2 * (random() - .4), vz: 1.6 * (random() - .5) }); }
      if (z.s >= WEG) { z.s = WEG; this.ziel = true; this.fertig(); Ton.plopp(1.3); } else if (z.t > .1 && z.v < .02 && F < .3) { if ((this.ruhe += d) > .12) { this.ziel = false; this.fertig(); } } else this.ruhe = 0;
    }
    if (this.tropfen.length) { bewegt = true; const d = this.lupe && this.lage === 'flug' ? dt / 10 : dt; for (const q of this.tropfen) { q.vy -= 9.81 * d; q.x += q.vx * d; q.y += q.vy * d; q.z += q.vz * d; } this.tropfen = this.tropfen.filter(q => q.y > ((this.anPult ? q.z < -.05 && abs(q.x) < .4 : abs(q.x) < .4 && abs(q.z) < .28) ? .755 : .004) && q.x > -.75); }
    if (this.nass > 0 && this.lage === 'bereit') { this.nass = max(0, this.nass - dt * .02); bewegt = true; } this.zeige(F); return bewegt;
  }
  fertig() { this.lage = 'aus'; this.liste.push([...this.letzte, this.ziel ? 'hinten nach ' + zahl(this.z.t, 2) + ' s' : zahl(this.z.s, 1) + ' m weit']); if (this.liste.length > 7) this.liste.shift(); if (this.ziel) this.z.w = min(this.z.w, .02); }
}
