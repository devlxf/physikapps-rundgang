// Atwoodsche Fallmaschine für A314, zusammengestellt aus Stativmaterial, einer Rolle, zwei Gewichtstellern, Meterstab und
// Stoppuhr. Links und rechts hängt fast gleich viel, darum fallen die Gewichte „in Zeitlupe“ und lassen sich von Hand stoppen.
//   Teil 1, Zeit und Weg: Das rechte Gewicht wird von Hand hochgehalten. Der Meterstab steht mit der Null auf Höhe des
//   Schaumstoffs, der rote Zeiger merkt sich die Unterkante des Tellers. Beim Loslassen startet die Stoppuhr, beim Aufkommen
//   drückt man selbst wieder darauf. Strecke ablesen und eintragen muss man auch selbst.
//   Teil 2, Kraft an der Rolle: Die Rolle hängt an einem Kraftmesser. Er zeigt, wie stark beide Seilstücke ziehen, solange
//   man eine Seite festhält und während die Gewichte laufen.
// Beide Gewichte lassen sich mit der Maus hinauf- und hinunterziehen.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, reihe, ring, seiten, tief } from './nachbau.js';
import { Messplatz, knopf, tasten, display } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { lage, doppelmuffe, stativfuss, scheibenrad, gewichtsteller, scheibe, zugmesser, TELLERTIEF, ROLLE } from './mechanikteile.js';
import { diagramm, kraftskala } from './diagramm.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, abs, min, max, round, floor } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_atwood.mjs benutzt)
export const AT = { rolle: .008, m0: .022, reib: .003, haft: .008, weg: .78 }; // träge Masse der Rolle (J/R²) und Masse mit Bügel in kg, Reibung im Lager beim Laufen und vor dem Anlaufen in N, größter Weg in m
// Beschleunigung nach rechts unten; v: Tempo, damit die Reibung bremst. Reicht der Unterschied nicht, bleibt alles stehen
export const beschleunigung = (mL, mR, v = 0) => { const F = (mR - mL) * 9.81; if (!v && Math.abs(F) <= AT.haft) return 0; return (F - AT.reib * Math.sign(v || F)) / (mL + mR + AT.rolle); };
// Zugkräfte im Faden links und rechts in N; halt: 'L' oder 'R', wenn diese Seite festgehalten wird
export const faden = (mL, mR, a = 0, halt = '') => halt === 'L' ? [mR * 9.81, mR * 9.81] : halt === 'R' ? [mL * 9.81, mL * 9.81] : [mL * (9.81 + a), mR * (9.81 - a)];
export const rollenkraft = (mL, mR, a, halt) => { const [l, r] = faden(mL, mR, a, halt); return l + r + AT.m0 * 9.81; };
export function laufe(z, dt, mL, mR) { // z = { x, v }: x Weg der rechten Seite nach unten
  const n = Math.ceil(dt / .001), h = dt / n; for (let i = 0; i < n; i++) { const a = beschleunigung(mL, mR, z.v), v = z.v + a * h; if (z.v && v * z.v < 0 && Math.abs((mR - mL) * 9.81) <= AT.haft) { z.v = 0; continue; } z.x += (z.v + v) / 2 * h; z.v = v; } z.a = beschleunigung(mL, mR, z.v); return z;
}
// ---------------------------------------------------------------- Ende der Rechnung

const RG = ROLLE.gross, YP = 1, OBEN = 1.26, RUHE = .07, START = YP - .05 - TELLERTIEF, KURZ = .05, LANG = YP - RUHE - TELLERTIEF, ZS = -.09, LINEAL = .112, UHR = [.215, .035]; // Rollenmitte, oberer Haken, Tellerhöhe unten (= Schaumstoff = Null am Meterstab) und oben, Fadenstücke am Anfang, Stativstange, Meterstab, Stoppuhr
neueMaterialien({ atschaum: { color: '#5d6b78', roughness: 1 } });
function gestellteile(s) {
  lage(s, [0, 0, ZS], [0, PI, 0], q => stativfuss(q, .42)); s.zyl('chrom', .006, 1.3, 0, .67, ZS, { n: 26 }).zyl('schwarz', .0063, .006, 0, 1.322, ZS, { n: 20 });
  // Meterstab auf einem Klotz: Seine Null liegt genau auf Höhe des Schaumstoffs, auf dem die Teller landen
  s.kasten('dunkelholz', .1, RUHE, .07, LINEAL + .006, RUHE / 2, -.028).kasten('holzhell', .034, 1, .006, LINEAL, RUHE + .5, -.006).kasten('kunstschwarz', .046, .05, .012, LINEAL, RUHE + .025, -.0152); bild(s, 'zugstab', .033, 1, LINEAL, RUHE + .5, -.0026);
  s.kasten('atschaum', .125, RUHE - .001, .08, -.0055, (RUHE - .001) / 2, 0); s.ort(UHR[0], 0, UHR[1], -.25); MODELLE.m_stoppuhr.baue(s); s.ort(0, 0, 0);
}
MODELLE.fallmaschine = { baue: gestellteile, schatten: [.25] };
MODELLE.fallmaschinegross = { baue: s => { gestellteile(s); s.zyl('metall', .003, .1, 0, YP, ZS / 2, { ...tief, n: 14 }); doppelmuffe(s, 0, YP, ZS); scheibenrad(s.ort(0, YP, 0), RG); s.ort(0, 0, 0); }, schatten: [.25] };

export class Atwood extends Messplatz {
  titel = 'Atwoodsche Fallmaschine';
  wissen = '<li><b>Fallen in Zeitlupe</b> · Beschleunigt wird nur mit der Gewichtskraft des Unterschieds, bewegt werden muss aber die ganze Masse. So konnte George Atwood um 1784 die Fallgesetze mit einfachen Uhren prüfen.</li><li><b>Ablesen</b> · Die Null des Meterstabs liegt auf Höhe des Schaumstoffs. Der rote Zeiger zeigt die Unterkante des rechten Tellers, also direkt die Fallstrecke <i>s</i>.</li><li><b>Wie genau stoppst du?</b> · Miss dieselbe Strecke fünfmal und vergleiche. Bei welcher Fallzeit stört die Reaktionszeit am wenigsten?</li><li><b>Beschleunigung</b> · Aus Weg und Zeit folgt <i>a</i> = 2 · <i>s</i> : <i>t</i>². Trage <i>s</i> über <i>t</i>² auf: Die Steigung ist die halbe Beschleunigung.</li><li><b>Grundgleichung</b> · Halte die Gesamtmasse fest und lege Scheiben von links nach rechts um. Verdoppelt sich mit dem Unterschied auch die Beschleunigung?</li><li><b>Ortsfaktor</b> · Aus <i>a</i> = <i>g</i> · (<i>m</i>₂ − <i>m</i>₁) : (<i>m</i>₁ + <i>m</i>₂) lässt sich <i>g</i> berechnen. Dein Wert wird ein paar Prozent zu klein. Was wird außer den Gewichten noch beschleunigt?</li><li><b>Gleich viel auf beiden Seiten</b> · Stoße die Gewichte an. Welche Bewegung machen sie, wenn sich die Kräfte aufheben?</li><li><b>Kraft an der Rolle</b> · Lies den Kraftmesser ab, während du ein Gewicht festhältst, und noch einmal, während beide laufen. Die Rolle mit ihrem Bügel wiegt 22 g.</li>';
  constructor(app) {
    super(); this.richteEin(app, { name: 'Atwoodsche Fallmaschine', kurz: 'Fallmaschine', modell: 'fallmaschine', mass: [.74, 1.34, .46], stamm: ['A314', 1.55, 6.5], teile: () => false, einzeln: () => false, leiste: [0, 0, 0] }); this.t.u = ['atwood']; this.beginne();
    const nur = (f, i) => ({ ...f, wenn: () => this.art === i && (!f.wenn || f.wenn()) }), frei = f => ({ ...f, fest: () => this.lage === 'laeuft' });
    this.felder = [
      this.wahl('Versuch', 'art', ['Zeit und Weg', 'Kraft an der Rolle'], i => { this.art = i; this.zurueck(); this.app.geraeteplatz.passe(true); }),
      frei(this.regler('Masse links', 'gl', 60, 210, 5, 'g', 0, v => { this.gl = v; this.zurueck(); })), frei(this.regler('Masse rechts', 'gr', 60, 210, 5, 'g', 0, v => { this.gr = v; this.zurueck(); })),
      nur(this.wahl('Festhalten', 'halt', ['linkes Gewicht', 'rechtes Gewicht'], i => { this.halt = i; this.zurueck(); }), 1),
      tasten(knopf(() => this.lage === 'haelt' ? this.art ? 'Loslassen' : 'Loslassen, Uhr läuft' : this.uhr.an ? 'Uhr stoppen' : 'Wieder festhalten', () => this.leer(true), true), knopf('Anstoßen', () => this.stosse(), false, () => this.gl !== this.gr || this.lage === 'laeuft' && abs(this.z.v) > .01)),
      nur({ art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] }, 0), nur({ art: 'bild', name: 'Kraftmesser an der Rolle', b: 340, h: 84, zeichne: (g, b, h) => kraftskala(g, b, h, 5, this.F, '#c05a45') }, 1),
      this.wahl('Zeit', 'lupe', ['normal', 'fünfmal langsamer']),
      this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Rolle', 'Meterstab'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      nur(this.regler('Abgelesene Fallstrecke s', 's', 0, 80, .5, 'cm', 1), 0),
      nur(tasten(knopf('Messung eintragen', () => { this.liste[0].push({ l: this.gl, r: this.gr, s: this.s, t: this.uhr.t }); if (this.liste[0].length > 9) this.liste[0].shift(); this.zurueck(); Ton.riegel(); }, false, () => !this.fertig || !this.s), knopf('Tabelle leeren', () => { this.liste[0] = []; }, false, () => !this.liste[0].length)), 0),
      nur({ art: 'bild', name: 'Messwerttabelle', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['links / g', 52], ['rechts / g', 136], ['s / cm', 214], ['t / s', 294]], this.liste[0].map(q => [q.l, q.r, zahl(q.s, 1), zahl(q.t, 2)])), wenn: () => this.liste[0].length > 0 }, 0),
      nur({ art: 'bild', name: 'Weg über dem Quadrat der Zeit', b: 340, h: 200, zeichne: (g, b, h) => { const P = this.liste[0].map(q => [q.t ** 2, q.s]); diagramm(g, b, h, { x: [0, max(1, ...P.map(p => p[0])) * 1.1, 't² in s²'], y: [0, 80, 's in cm'], rand: [38, 18, 14, 28] }, [{ farbe: '#ffd05a', punkte: P }]); }, wenn: () => this.liste[0].length > 1 }, 0),
      nur(tasten(knopf('Kraft eintragen', () => { this.liste[1].push([this.gl, this.gr, { haelt: this.halt ? 'rechts fest' : 'links fest', unten: 'liegt unten', laeuft: 'läuft' }[this.lage] || 'steht', zahl(round(min(5, this.F) * 20) / 20, 2)]); if (this.liste[1].length > 9) this.liste[1].shift(); Ton.riegel(); }), knopf('Tabelle leeren', () => { this.liste[1] = []; }, false, () => !this.liste[1].length)), 1),
      nur({ art: 'bild', name: 'Abgelesene Kräfte', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['links / g', 48], ['rechts / g', 126], ['Zustand', 212], ['F / N', 302]], this.liste[1]), wenn: () => this.liste[1].length > 0 }, 1),
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { art: 0, gl: 100, gr: 110, s: 0, hoch: .5, halt: 0, lupe: 0, nah: 0, liste: [[], []], Fz: 0, uhr: new Handuhr() }); this.zurueck(); this.Fz = this.Fsoll; }
  zurueck() { this.lage = 'haelt'; this.hand = ''; this.z = { x: this.art ? this.gl > this.gr ? AT.weg : 0 : AT.weg - this.hoch, v: 0, a: 0 }; this.uhr.an = false; this.uhr.t = 0; this.fertig = false; this.app?.unruhe(500); }
  get mL() { return this.gl / 1000; }
  get mR() { return this.gr / 1000; }
  get Fsoll() { return rollenkraft(this.mL, this.mR, this.z.a, this.hand || (this.lage === 'haelt' ? this.art && !this.halt ? 'L' : 'R' : this.lage === 'unten' ? 'R' : this.lage === 'oben' ? 'L' : '')); }
  get F() { return this.Fz; }
  // Loslassen startet die Uhr, der nächste Druck hält sie an, der dritte holt das Gewicht zurück
  leer(an) { if (!an || this.hand) return; if (this.lage === 'haelt') { this.lage = 'laeuft'; if (!this.art) this.uhr.an = true; Ton.tick(.25); } else if (this.uhr.an) { this.uhr.an = false; this.fertig = true; Ton.tick(.35); } else this.zurueck(); this.app.unruhe(400); }
  stosse() { if (this.lage !== 'laeuft') { this.zurueck(); this.lage = 'laeuft'; } this.z.v = .3; Ton.plopp(.2); }
  tipp() {
    if (this.hand) return this.art ? 'Du hältst eine Seite fest. Was zeigt der Kraftmesser? Lass los und vergleiche.' : 'Ziehe das Gewicht auf die gewünschte Höhe. Der rote Zeiger geht mit.';
    if (this.lage === 'laeuft' && !this.z.v && !this.z.a) return 'Es rührt sich nichts. Stoße die Gewichte an und beobachte, wie sie sich dann bewegen.';
    if (this.art) return this.lage === 'haelt' ? `Du hältst das ${this.halt ? 'rechte' : 'linke'} Gewicht fest. Lies den Kraftmesser ab. Was wird er anzeigen, wenn beide Gewichte laufen?` : this.lage === 'laeuft' ? 'Beide Gewichte beschleunigen. Zeigt der Kraftmesser jetzt mehr oder weniger als vorher? In Zeitlupe liest es sich leichter ab.' : 'Trage die abgelesenen Kräfte ein und ändere den Unterschied der Massen.';
    return this.fertig ? this.s ? 'Trage die Messung ein. Wiederhole sie ein paar Mal und ändere dann nur eine Größe: die Fallstrecke oder die Massen.' : 'Lies am Meterstab ab, wie hoch der Teller hing, und stelle die Strecke ein.' : this.lage === 'haelt' ? this.gr <= this.gl ? 'Mach die rechte Seite etwas schwerer, sonst läuft sie nicht nach unten.' : 'Zieh das rechte Gewicht auf eine Höhe, lies sie am Meterstab ab und lass mit der Leertaste los.' : this.uhr.an ? this.lage === 'unten' ? 'Der Teller liegt schon. Beim nächsten Mal drückst du genau beim Aufkommen.' : 'Drücke die Leertaste, sobald der rechte Teller auf dem Schaumstoff aufkommt.' : 'Halte das Gewicht wieder fest und starte noch einmal.';
  }
  blick() { const w = this.t.ort.g; if (this.nah === 1) return { mitte: this.welt(0, this.art ? 1.1 : 1, 0), w, a: .3, b: .08, breite: .4, hoch: this.art ? .5 : .32, von: .35, bis: 1.4 }; if (this.nah === 2) return { mitte: this.welt(.075, klemm(this.marke, .12, 1), 0), w, a: 0, b: 0, breite: .24, hoch: .2, von: .25, bis: 1.3 }; return { mitte: this.welt(.02, .67, 0), w, a: .16, b: .08, breite: .82, hoch: 1.42, von: .8, bis: 2.6 }; }
  // Unterkante des rechten Tellers beim Festhalten, in m über dem Tisch
  get marke() { return START - (this.lage === 'haelt' || this.lage === 'hand' ? this.z.x : AT.weg - this.hoch); }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (ziel = g) => { const n = new THREE.Group(); ziel.add(n); return n; };
    // Gewichte: Teller 10 g, dazu Scheiben zu 50, 10 und 1 g
    const satz = () => { const G = leer(), h = [[50, 4], [10, 4], [1, 5]].map(([m, n]) => reihe(n).map(i => W.gruppe(s => scheibe(s, m, 0, i * 1.9 + m), 0, 0, 0, G))); W.gruppe(s => gewichtsteller(s), 0, 0, 0, G); return { G, stelle(m) { let y = -TELLERTIEF + .0017, r = m - 10; [50, 10, 1].forEach((q, i) => { const n = floor(r / q + 1e-6); r -= n * q; h[i].forEach((e, j) => { e.visible = j < n; if (j < n) { e.position.y = y; y += [.0076, .0034, .0017][i]; } }); }); } }; };
    T.links = satz(); T.rechts = satz(); T.faden = seiten.map(() => W.gruppe(s => s.zyl('schnurweiss', .0007, 1, 0, -.5, 0, { n: 6 })));
    T.rolle = leer(); T.rad = W.gruppe(s => scheibenrad(s, RG), 0, 0, 0, T.rolle); W.gruppe(s => s.dazu('schnurweiss', new THREE.TorusGeometry(RG + .0004, .0007, 6, 40, PI)), 0, 0, 0, T.rolle);
    T.stiel = W.gruppe(s => { s.zyl('chrom', .003, .086, 0, 0, -.045, { ...tief, n: 16 }); doppelmuffe(s, 0, 0, ZS); }, 0, YP, 0);
    T.buegel = W.gruppe(s => { for (const v of seiten) s.kasten('edelstahl', .011, .058, .0015, 0, .024, v * .0075); s.kasten('edelstahl', .011, .002, .0165, 0, .053, 0).zyl('metall', .003, .02, 0, 0, 0, { ...tief, n: 14 }); ring(s, 'metall', .005, .0012, 0, .059, 0); }, 0, 0, 0, T.rolle);
    T.arm = W.gruppe(s => { doppelmuffe(s, 0, OBEN + .012, ZS); s.zyl('chrom', .004, .11, 0, OBEN + .012, ZS / 2 + .012, { ...tief, n: 18 }); ring(s, 'metall', .007, .0014, 0, OBEN + .003, 0, 0, PI / 2); }); T.messer = zugmesser(W, g, [5]);
    // Roter Zeiger am Meterstab, Anzeige der Stoppuhr
    T.zeiger = W.gruppe(s => s.kasten('rot', .062, .0014, .0014, LINEAL - .034, 0, .0006).kasten('rot', .046, .012, .003, LINEAL, .0067, -.0005 - .011).kasten('rot', .005, .012, .014, LINEAL + .0205, .0067, -.006), 0, 0, 0);
    const U = leer(); U.position.set(UHR[0], .0157, UHR[1]); U.rotation.y = -.25; T.zahl = display({ ...W, eben: (geo, m, x, y, z) => W.eben(geo, m, x, y, z, U) }, 0, 0, .001, .03, .0118, false, -PI / 2);
    // Griffe
    const zug = (v, h) => ({ entlang: [0, v, 0], beginn: () => { this.hand = h; this.uhr.an = false; this.uhr.t = 0; this.fertig = false; const x = this.z.x; this.z = { x, v: 0, a: 0 }; this.lage = 'hand'; return x; }, zieh: (d, x) => { this.z.x = klemm(this.art ? x + d : AT.weg - round((AT.weg - x - d) * 200) / 200, 0, AT.weg - (this.art ? 0 : .05)); }, lass: () => { this.hand = ''; if (this.art) { this.lage = 'laeuft'; this.z.v = 0; } else { this.hoch = round((AT.weg - this.z.x) * 200) / 200; this.zurueck(); } } });
    this.ziehgriff(T.rechts.G, [.055, .14, .06], [.004, -.06, 0], () => this.art ? 'rechtes Gewicht ziehen oder festhalten' : 'rechtes Gewicht auf eine Höhe ziehen', zug(-1, 'R')); this.ziehgriff(T.links.G, [.055, .14, .06], [-.008, -.06, 0], () => this.art ? 'linkes Gewicht ziehen oder festhalten' : 'linkes Gewicht ziehen', zug(1, 'L'));
    this.griff(U, [.075, .03, .08], [0, 0, 0], () => this.lage === 'haelt' ? 'Loslassen und Uhr starten' : this.uhr.an ? 'Uhr stoppen' : 'Gewicht wieder festhalten', () => this.leer(true)); this.zeige();
  }
  // Höhe der Rollenmitte: fest am Stiel oder am Kraftmesser, dessen Feder nachgibt
  get yp() { return this.art ? this.yk ?? YP : YP; }
  zeige() {
    const T = this.T; if (!T) return; const an = (n, v) => { n.visible = !!v; }, kraft = this.art === 1; if (kraft) { const F = min(5.2, this.F), o = OBEN; let e = T.messer.stelle(5, F, [0, 0], 0, 1); const L = e[1]; this.yk = o - L - .064; T.messer.stelle(5, F, [0, o - L], 0, 1); }
    an(T.stiel, !kraft); an(T.buegel, kraft); an(T.arm, kraft); an(T.messer.G, kraft); an(T.zeiger, !kraft); const y = this.yp; T.rolle.position.y = y; T.rad.rotation.z = -this.z.x / RG;
    const hoehe = [min(y - KURZ + .01, y - LANG + this.z.x), y - KURZ - this.z.x]; [T.links, T.rechts].forEach((q, i) => { q.G.position.set((i ? 1 : -1) * RG, hoehe[i], 0); q.stelle(i ? this.gr : this.gl); T.faden[i].position.set((i ? 1 : -1) * RG, y, 0); T.faden[i].scale.y = max(.001, y - hoehe[i] + .003); });
    T.zeiger.position.y = this.marke; T.zahl(this.uhr.t.toFixed(2));
  }
  aktualisiere(dt) {
    dt = min(dt, .1); const d = this.lupe ? dt / 5 : dt, vor = this.Fz; let regt = !!this.hand || this.uhr.an; this.uhr.schritt(d);
    if (this.lage === 'laeuft') {
      const v0 = this.z.v; laufe(this.z, d, this.mL, this.mR); const { x, v } = this.z;
      if (x >= AT.weg) { this.z = { x: AT.weg, v: 0, a: 0 }; this.lage = 'unten'; Ton.plopp(.5); } else if (x <= 0 && v < 0) { this.z = { x: 0, v: 0, a: 0 }; this.lage = 'oben'; Ton.plopp(.3); } regt = regt || v !== 0 || v0 !== v;
    }
    this.Fz += (this.Fsoll - this.Fz) * (1 - Math.exp(-d / .05)); if (abs(this.Fz - this.Fsoll) < .002) this.Fz = this.Fsoll; this.zeige(); return regt || this.Fz !== vor;
  }
}
