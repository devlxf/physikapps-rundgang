// Versuchsplatz „Impulserhaltung“: Luftkissenbahn über die beiden Tische hinten links in
// A314. Beim Rundgang steht sie schon da, und zwei Schlitten gleiten ohne Pause hin und her.
// Vier Versuche: kräftefreie Bewegung, elastischer und unelastischer Stoß, Explosion.
// Zeiten stehen auf dem Zeitmesser; Geschwindigkeit und Impuls rechnet man selbst aus.
import * as THREE from 'three';
import { leinwand } from './material.js';
import { MODELLE, modell } from './modelle.js';
import { moebel, drehe } from './beweglich.js';
import { schrift, strich, quer, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm, leiste, netzstecker, leitung, leuchten, drehknopf } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import { Timer } from './fahrphysik.js';
import { siebensegment, anzeigetext, KNOPF, KNOPF_W, TB, TH } from './versuch.js';
import { Stossbahn, BAHN, MASSEN, BLENDE, LAUF, ELASTISCH, UNELASTISCH, EXPLOSION, ABSTAND } from './stossphysik.js';
import { bahn, schlitten, element, schranke, timer, timerort, geblaese, GEBLAESE, wellschlauch, FIRST, STECK, STRAHL, MITTE, BAND } from './luftkissenbahn.js';
import { lage } from './mechanikteile.js';
import * as lehr from './lehrmittel.js';

const PI = Math.PI, { min, max, abs, hypot, atan2 } = Math;
export const ART = ['Kräftefrei', 'Elastischer Stoß', 'Unelastischer Stoß', 'Explosion'];
const STECKER = [['halter', 'platte'], ['halter', 'gabel'], ['halter', 'roehrchen'], ['platte', 'gabel']], STECKER2 = [['platte', 'platte'], ['platte', 'platte'], ['nadel', 'platte'], ['platte', 'platte']];
const WIND = [-1.27, -.17], UHR = [.6, .215], SCHALT = [-.74, .2], LEISTE = [-.86, -.265], VERSATZ = [.12, .05], NOETIG = { .2: 2, .3: 3, .4: 3 }, HINTEN = -.215; // Gebläse, Zeitmesser, Schalter, Steckdosenleiste; Bahnmitte gegen Tischmitte
const S_GRENZEN = [-.8, .82], S_ABSTAND = .16;

function fest(s) { // alles, was sich nicht bewegt
  bahn(s, { band: false }); geblaese(s, ...WIND, true); const x = WIND[0] + GEBLAESE.aus[0], z = WIND[1] + GEBLAESE.t / 2 + .03, y = .008 + GEBLAESE.aus[1];
  s.rohr('muffegrau', [[x, y, z - .012], [x, y, z + .035]], .021, 26).dazu('schlauchgrau', wellschlauch([[x, y, z + .03], [x + .004, y + .002, z + .1], [x + .04, y + .012, z + .185], [x + .115, y + .024, z + .19], [x + .17, MITTE - .008, z + .1], [x + .205, MITTE, .012], [-1.03, MITTE, 0]]), 0, 0, 0).rohr('muffegrau', [[-1.04, MITTE, 0], [-.998, MITTE, 0]], .0215, 26);
  lage(s, [UHR[0], 0, UHR[1]], [0, 0, 0], timer); leiste(s, ...LEISTE, .26);
  // Netzleitungen und Steckernetzteile
  const [lx, lz] = LEISTE; leitung(s, 'schwarz', [[WIND[0] + .05, .04, WIND[1] - .112], [WIND[0] + .06, .02, WIND[1] - .13]], [[-1.12, .004, -.29], [-1.02, .02, -.285]], netzstecker(s, lx - .073, lz), .0032); s.kasten('kunstschwarz', .04, .05, .034, lx, .062, lz).kasten('kunstschwarz', .04, .05, .034, lx + .073, .062, lz);
  leitung(s, 'schwarz', [[lx + .073, .07, lz + .017], [lx + .073, .06, lz + .04]], [[lx + .16, .004, -.2], [.1, .004, -.235], [.44, .004, -.14], [.47, .004, .1]], [[UHR[0] - .06, .03, UHR[1] - .068], [UHR[0] - .06, .02, UHR[1] - .1]], .0018); leitung(s, 'schwarz', [[lx, .07, lz + .017], [lx, .06, lz + .04]], [[lx + .02, .004, -.18], [SCHALT[0] - .02, .004, .05]], [[SCHALT[0], .016, SCHALT[1] - .035], [SCHALT[0], .012, SCHALT[1] - .06]], .0018);
  // Schalter für den Haltestrom und zwei Leitungen zur Spule
  s.kasten('kunstschwarz', .062, .026, .07, SCHALT[0], .013, SCHALT[1]).kasten('hellgrau', .058, .0012, .066, SCHALT[0], .0266, SCHALT[1]); for (const v of seiten) { const m = v < 0 ? 'blau' : 'rot'; s.zyl(m, .005, .016, -1.052 + v * .014, STECK + .053, 0, { n: 16 }); leitung(s, m, [[-1.052 + v * .014, STECK + .061, 0], [-1.052 + v * .014, STECK + .085, .012]], [[-.985 + v * .012, .16, .1], [-.93 + v * .01, .02, .17], [-.84, .004, .215 + v * .008]], [[SCHALT[0] - .031, .014, SCHALT[1] + v * .014], [SCHALT[0] - .055, .01, SCHALT[1] + v * .014]], .0021); s.zyl(m, .0045, .012, SCHALT[0] - .036, .014, SCHALT[1] + v * .014, { ...quer, n: 14 }); }
}
MODELLE.impulsversuch = { baue: fest, schatten: [0] };             // ein Schatten für alles wäre zu groß, siehe unten

export class Impulsversuch extends Messplatz {
  titel = 'Impulserhaltung';
  wissen = '<li>Ohne Reibung braucht ein Schlitten keine Kraft, um weiterzugleiten. Vergleiche die Zeiten Δt an beiden Schranken über mehrere Durchgänge. Schalte dann das Gebläse aus.</li><li>Die Blende ist Δs = 10,0 cm lang. Berechne v = Δs / Δt und p = m · v für jeden Schlitten vor und nach dem Stoß. Beachte die Richtung: Nach links zählt negativ.</li><li>Vergleiche die Bewegungsenergie vor und nach dem elastischen und dem unelastischen Stoß.</li><li>Explosion: Beide Schlitten ruhen zuerst. Wie verhalten sich die Geschwindigkeiten, wenn du die Massen änderst?</li><li>Du kannst Schlitten und Lichtschranken mit der Maus oder dem Finger verschieben und einen Schlitten anstoßen.</li>';
  constructor(app) {
    super(); this.bahn = new Stossbahn(); this.uhr = new Timer(this.bahn); this.uhr.art = 'dunkel';
    this.bahn.beiSchranke = (i, d, t) => { this.uhr.schranke(i, d, t); }; this.bahn.beiDurchgang = d => { if (this.misst && this.liste.length < 6) this.liste.push(d); }; this.bahn.beiStoss = v => { if (this.offen) Ton.plopp(klemm(v * .5, .05, .35)); };
    this.richteEin(app, { name: 'Impulserhaltung mit der Luftkissenbahn', kurz: 'Impulsversuch', modell: 'impulsversuch', mass: [2.56, .36, .6], stamm: ['A314', 1.55, 1.95], teile: t => !!(t.lkbahn || t.kiste?.lkbahn), einzeln: () => false, leiste: [LEISTE[0] - .125, .027, LEISTE[1], -1] });
    this.t.u = ['luftkissen']; this.tisch2 = moebel.find(T => T.raum === 'A314' && T.plan.x === 2.86 && T.plan.z === 1.95); if (this.tisch2) this.tisch2.aktion.geraet = this.stamm.aktion.geraet; this.beginne();
    const masse = (i, name) => this.wahl(name, 'm' + i, MASSEN.map(m => m * 1e3 + ' g'), k => { this['m' + i] = k; this.zurueck(); }), mit = f => ({ wenn: () => f(this.art) });
    this.felder = [
      this.wahl('Versuch', 'art', ART, i => { this.art = i; this.zurueck(); }),
      masse(1, 'Schlitten 1 (rot)'), { ...masse(2, 'Schlitten 2 (blau)'), ...mit(a => a !== LAUF) },
      { ...this.wahl('Anstoß durch das Gummiband', 'kraft', ['schwach', 'mittel', 'stark'], i => { this.kraft = i; this.zurueck(); }), ...mit(a => a !== EXPLOSION) },
      { ...this.wahl('Schlitten 2 zu Beginn', 'gegen', ['ruht', 'kommt entgegen'], i => { this.gegen = i; this.zurueck(); }), ...mit(a => a === ELASTISCH || a === UNELASTISCH) },
      tasten(knopf(() => !this.bereit ? 'Schlitten zurückstellen' : this.art === EXPLOSION ? 'Faden durchbrennen' : 'Haltestrom ausschalten', () => this.starte(), true), knopf(() => this.lupe ? 'Normales Tempo' : 'Zeitlupe', () => { this.lupe = !this.lupe; })),
      this.regler('Gebläse', 'wind', 0, 6, 1, ''),
      this.wahl('Bahn und Stöße', 'real', ['ohne Verluste', 'mit kleinen Verlusten'], i => { this.real = i; this.bahn.ideal = !i; }),
      { art: 'bild', name: 'Protokoll der Lichtschranken', b: 340, h: 158, zeichne: (g, b, h) => this.protokoll(g, b, h) },
    ];
  }
  get offen() { return this.app.geraeteplatz?.geraet === this; }
  get bereit() { return this.bahn.g[0].halt; }
  get schwebt() { return this.laeuft && this.wind >= max(...this.bahn.g.map(q => q.da ? NOETIG[q.m] : 0)); }
  beginne() { Object.assign(this, { an: true, art: ELASTISCH, m1: 1, m2: 0, kraft: 1, gegen: 0, wind: 4, real: 0, lupe: false, liste: [], misst: false, fluss: 1, dreh: 0 }); this.bahn.ideal = true; this.bahn.schranken = [-.42, .42]; this.freilauf(); }
  // So findet man die Bahn beim Rundgang vor: beide Schlitten sind schon unterwegs
  freilauf() { const B = this.bahn; B.g[0].m = MASSEN[this.m1]; B.g[1].m = MASSEN[this.m2]; B.stelle(this.art, 1); B.halteAn(); Object.assign(B.g[0], { x: -.5, v: .31, halt: false }); Object.assign(B.g[1], { x: .36, v: -.2, halt: false }); }
  zurueck() { const B = this.bahn; B.g[0].m = MASSEN[this.m1]; B.g[1].m = MASSEN[this.m2]; B.stelle(this.art, this.kraft, !!this.gegen); this.liste = []; this.misst = false; this.uhr.reset(); this.app.unruhe(600); }
  starte() { if (!this.bereit) { this.zurueck(); Ton.rad(); return; } if (this.art === EXPLOSION) this.funke = 1; else Ton.riegel(); this.liste = []; this.misst = true; this.uhr.reset(); this.bahn.start(); this.app.unruhe(600); }
  leer(an) { if (an) this.starte(); }
  tipp() {
    if (!this.schwebt) return this.wind ? 'Der Luftdruck reicht für diese Masse nicht. Stelle das Gebläse höher.' : 'Ohne Luftkissen liegen die Schlitten auf dem Rohr und bleiben sofort stehen.';
    if (this.bereit) return ['Der Schlitten hängt am Haltemagneten. Schalte den Strom aus und beobachte ihn eine Weile.', 'Überlege zuerst: Was passiert mit beiden Schlitten nach dem Stoß?', 'Die Nadel bohrt sich in die Knetmasse. Was erwartest du für die gemeinsame Geschwindigkeit?', 'Ein Faden hält das gespannte Gummiband zusammen. Der Gesamtimpuls ist jetzt null.'][this.art];
    if (!this.misst) return 'Die Schlitten gleiten kräftefrei weiter. Stelle sie zurück, wenn du messen willst.'; if (!this.bahn.bewegt) return 'Alles steht. Stelle die Schlitten zurück und beginne von vorn.';
    return this.liste.length < 6 ? 'Δt ist die Zeit, in der die 10 cm lange Blende den Lichtstrahl unterbricht.' : 'Das Protokoll ist voll. Berechne daraus v = Δs / Δt und p = m · v.';
  }
  blick() { return { mitte: this.welt(-.06, .1, .03), w: this.t.ort.g, a: 0, b: .46, breite: 2.62, hoch: 1.05, von: .32, bis: 3.7 }; }
  geschlossen() { super.geschlossen(); summen(0, 0, 'geblaese'); }

  // ------------------------------------------------------------ Aufstellen: über zwei Tische
  tischmitte(A=this.stamm, B=this.tisch2) { if (!A || !B || A.raum !== B.raum) return null; const d = hypot(A.x - B.x, A.z - B.z), w = atan2(Math.sin(A.w - B.w), Math.cos(A.w - B.w)), [u, v] = drehe(B.x - A.x, B.z - A.z, -A.w); return d < 1.38 && abs(w) < .04 && abs(v) < .03 && u > 0 && !A.oben.length && !B.oben.length ? { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 } : null; }
  async vorbereiten(still = true) {
    const a = this.app;
    const [T,B] = this.amSchrank ? lehr.naechstesPaar() || [] : [this.stamm,this.tisch2];
    if (!T) { if (!still) a.melde('Für die Luftkissenbahn ist kein Tischpaar frei.'); return false; }
    if (this.t.draussen || this.steht) return false;
    const m = this.tischmitte(T,B), voll = lehr.teile.some(t => t !== this.t && t.draussen && t.raum && (t.ort?.rt === T || t.ort?.rt === B));
    if (!m || voll) { if (!still) a.melde(voll ? 'Räume zuerst die beiden Tische hinten links ab.' : 'Die Bahn ist zwei Meter lang. Schiebe die beiden Tische hinten links wieder zusammen und stelle die Stühle herunter.', 6000); return false; }
    this.beginne(); this.eigen ||= new THREE.Box3().setFromObject(modell('impulsversuch', 0, 'A314')); const e = this.eigen, [x, z] = drehe(VERSATZ[0] + (e.min.x + e.max.x) / 2, VERSATZ[1] + (e.min.z + e.max.z) / 2, T.w);
    await this.stelleAuf({ raum: T.raum, x: m.x + x, z: m.z + z, y: T.y + T.flaechen[0].h1 + .002, g: T.w, rt: T }, 0); return true;
  }
  async baueAuf() {
    if (!this.frei) return; const a = this.app; if (a.steuerung.raum !== 'A314') { a.melde(this.t.draussen ? 'Die Luftkissenbahn ist in A314 hinten links aufgebaut.' : 'Der Impulsversuch braucht zwei Tische. Er steht in A314 hinten links. Geh dorthin und drücke V.', 6000); return; }
    if (!this.t.draussen && !await this.vorbereiten(false)) return; if (this.t.raum) this.hole();
  }
  merke() { this.wieder = this.t.draussen; } stelleWiederHer() { if (this.wieder) this.vorbereiten(); this.wieder = false; } // rund um den Escape-Room

  // ------------------------------------------------------------ Teile
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x = 0, y = 0, z = 0, ziel = g) => { const n = new THREE.Group(); n.position.set(x, y, z); ziel.add(n); return n; }, zieht = (ziel, mass, ort, text, was) => { this.griff(ziel, mass, ort, text, () => {}); const m = this.griffe.at(-1); m.userData.aktion.zieht = true; m.userData.was = was; return m; };
    for (const [b, t, x, z, o] of [[2.3, .26, 0, 0, .3], [.36, .36, ...WIND, .5], [.3, .22, ...UHR, .5], [.12, .13, ...SCHALT, .45], [.36, .12, LEISTE[0] + .02, LEISTE[1] + .012, .4]]) W.eben(new THREE.PlaneGeometry(b, t).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: lehr.schattenbild(), transparent: true, depthWrite: false, toneMapped: false, opacity: o, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), x, .0012, z);
    T.gummi = [0, 1, 2].map(() => { const G = leer(), l = seiten.map(() => W.gruppe(s => s.zyl('gummirot', .0014, 1, 0, 0, 0, { rx: PI / 2, n: 8 }), 0, 0, 0, G)); return { G, stelle(x, x1) { G.position.set(x, STECK, 0); seiten.forEach((v, i) => { const d = x1 - x; l[i].position.set(d / 2, 0, v * .0148); l[i].scale.z = hypot(d, .0296); l[i].rotation.y = atan2(d, .0296) * -v; }); } }; });
    T.schlitten = [0, 1].map(i => { const G = leer(0, FIRST, 0), arten = MASSEN.map((_, m) => W.gruppe(s => schlitten(s, { nr: i + 1, blende: BLENDE, gewichte: m }), 0, 0, 0, G)), stecker = {}; for (const [v, l] of [[-1, 0], [1, 1]]) for (const n of new Set([STECKER, STECKER2][i].map(e => e[l]))) stecker[n + v] = W.gruppe(s => element[n](s, v * .065, STECK - FIRST, v), 0, 0, 0, G); zieht(G, [.16, .13, .11], [0, .01, 0], () => `Schlitten ${i + 1} schieben und loslassen`, ['g', i]); return { G, arten, stecker }; });
    T.knopf = W.gruppe(s => drehknopf(s, 0, 0, 0, .017, 'hellgrau'), WIND[0] + GEBLAESE.knopf[0], .008 + GEBLAESE.knopf[1], WIND[1] + GEBLAESE.t / 2); this.griff(g, [.24, .24, .24], [WIND[0], .115, WIND[1]], () => this.wind ? 'Gebläse ausschalten' : 'Gebläse einschalten', () => { this.wind = this.wind ? 0 : 4; Ton.riegel(); });
    T.hebel = W.gruppe(s => s.zyl('metall', .0022, .022, 0, .011, 0, { n: 12 }).zyl('rot', .004, .009, 0, .024, 0, { n: 16 }), SCHALT[0], .027, SCHALT[1]); this.griff(g, [.09, .07, .09], [SCHALT[0], .03, SCHALT[1]], () => !this.bereit ? 'Schlitten zurückstellen' : this.art === EXPLOSION ? 'Faden durchbrennen' : 'Haltestrom ausschalten', () => this.starte());
    T.faden = W.gruppe(s => { for (const v of seiten) s.rohr('schnurweiss', [[-.105, STECK + .004, v * .009], [0, STECK + .003, v * .0085], [.105, STECK + .004, v * .009]], .0007, 5); }); T.funke = W.punkt(.09, '#ffb14a', 0, STECK, 0);
    // Lichtschranken samt Leitungen; das Stück hinter der Bahn wird beim Verschieben länger oder kürzer
    const farben = ['gelb', 'weiss', 'rot']; T.ls = [0, 1].map(j => {
      const G = W.gruppe(s => { schranke(s, j + 1); farben.forEach((m, i) => { const z = .014 - i * .016; s.zyl(m, .0046, .016, 0, STRAHL + .079, z, { n: 16 }); leitung(s, m, [[0, STRAHL + .087, z], [0, STRAHL + .105, z - .01]], [[-.012, STRAHL + .06, -.12], [-.014, .1, -.2]], [[-.002, .003 + i * .0002, HINTEN - i * .005], [-.012, .005, HINTEN - i * .005]], .0014); }); }); G.position.x = this.bahn.schranken[j]; zieht(G, [.06, .14, .3], [0, STRAHL + .02, -.07], () => `Lichtschranke ${j + 1} verschieben`, ['ls', j]);
      const ziel = UHR[0] + (j ? .16 : -.16), lang = W.gruppe(s => farben.forEach((m, i) => s.zyl(m, .0014, 1, 0, .0018, HINTEN - i * .005, { ...quer, n: 8 }))); W.gruppe(s => farben.forEach((m, i) => { const u = [.235, .35, .465][i] + (j ? .39 : 0), [a, b, c] = timerort(u, .885, .078), v = j ? 1 : -1; leitung(s, m, [[ziel + v * i * .004, .0018, HINTEN - i * .005], [ziel + v * (.01 + i * .004), .0018, HINTEN + .02 - i * .004]], [[ziel + v * .012 + v * i * .004, .0018, 0], [ziel + v * (.004 + i * .004), .0022, .2], [UHR[0] + v * (.105 + i * .004), .003, .3]], [[UHR[0] + a, b, UHR[1] + c], [UHR[0] + a, b - .012, UHR[1] + c + .018]], .0014); }));
      const led = W.eben(new THREE.SphereGeometry(.0034, 14, 10), leuchten({ color: '#ff3b2a' }), 0, STRAHL + .049, .0386, G); return { G, lang, ziel, led };
    });
    T.wahl = W.gruppe(s => s.zyl('schwarz', .0062, .008, 0, 0, .004, { rx: PI / 2, n: 24 }).kasten('schwarz', .0035, .0165, .009, 0, .0015, .0045).kasten('weiss', .0008, .006, .0004, 0, .0065, .0092)); { const [x, y, z] = timerort(...KNOPF); T.wahl.position.set(UHR[0] + x, y, UHR[1] + z); T.wahl.rotation.z = KNOPF_W.dunkel; }
    this.schirm ||= leinwand(420, 134, () => {}); this.text = null; { const [x, y, z] = timerort(.315, .335, .0549); W.eben(new THREE.PlaneGeometry(TB * .42, TH * .27), new THREE.MeshBasicMaterial({ map: this.schirm, toneMapped: false }), UHR[0] + x, y, UHR[1] + z); } this.griff(g, [.2, .12, .13], [UHR[0], .06, UHR[1]], () => 'Zeitmesser zurücksetzen', () => { this.uhr.reset(); this.liste = []; });
    this.zeige();
  }
  greift(strahl) {
    const r = new THREE.Raycaster(); r.ray.copy(strahl); this.innen.updateWorldMatrix(true, true); const t = r.intersectObjects(this.griffe.filter(m => m.userData.was), false)[0]; if (!t) return null; const [art, i] = t.object.userData.was, B = this.bahn;
    const bei = q => { const o = this.innen.worldToLocal(q.origin.clone()), d = this.innen.worldToLocal(q.origin.clone().add(q.direction)).sub(o), k = -o.z / d.z; return k > 0 ? o.x + d.x * k : null; }, x0 = bei(strahl); if (x0 === null) return null;
    if (art === 'ls') { const a = x0 - B.schranken[i]; return { zieh: q => { const x = bei(q); if (x === null) return; const s = B.schranken; s[i] = i ? klemm(x - a, s[0] + S_ABSTAND, S_GRENZEN[1]) : klemm(x - a, S_GRENZEN[0], s[1] - S_ABSTAND); B.dunkel[i] = null; this.uhr.seit[i] = null; this.app.unruhe(); }, lass: () => {} }; }
    const q = B.g[i]; // nur dieser Schlitten löst sich, der andere bleibt am Magneten
    if (this.art === EXPLOSION && this.bereit) { for (const n of B.g) n.halt = false; B.kontakt = {}; } q.halt = false; const a = x0 - q.x; q.hand = q.x; q.v = 0; return { zieh: s => { const x = bei(s); if (x !== null) q.hand = klemm(x - a, BAHN.links - .012, BAHN.rechts + .012); this.app.unruhe(); }, lass: () => { q.hand = null; q.v = klemm(q.v, -.8, .8); this.app.unruhe(); } };
  }
  zeige() {
    const T = this.T, B = this.bahn, [a, b] = B.g; if (!T) return; const art = this.art;
    B.g.forEach((q, i) => { const S = T.schlitten[i], m = MASSEN.indexOf(q.m), e = [STECKER, STECKER2][i][art]; S.G.visible = q.da; S.G.position.set(q.x, FIRST - (this.schwebt ? 0 : .0009), 0); S.arten.forEach((n, j) => { n.visible = j === m; }); for (const n in S.stecker) S.stecker[n].visible = n === e[0] + '-1' || n === e[1] + '1'; });
    // Gummibänder: links am Start, rechts am Anschlag, dazwischen auf Schlitten 1
    const rechts = b.da ? b : a, links = max(0, BAHN.links - a.x), ende = max(0, rechts.x - BAHN.rechts), mitte = b.da && (art === ELASTISCH || art === EXPLOSION) ? max(0, ABSTAND[art] - (b.x - a.x)) : 0, vorn = a.x + .096; T.gummi[0].stelle(BAND.links, BAND.links - links); T.gummi[1].stelle(BAND.rechts, BAND.rechts + ende); T.gummi[2].G.visible = art === ELASTISCH || art === EXPLOSION; T.gummi[2].stelle(vorn, vorn - mitte);
    T.faden.visible = art === EXPLOSION && this.bereit; T.faden.position.x = (a.x + b.x) / 2; T.funke.visible = this.funke > .02; if (this.funke > 0) { T.funke.material.opacity = this.funke; T.funke.position.x = T.faden.position.x; }
    T.knopf.rotation.z = -(-135 + this.wind * 45) * PI / 180; T.hebel.rotation.x = this.bereit && art !== EXPLOSION ? .5 : -.5;
    T.ls.forEach((l, j) => { const x = B.schranken[j]; l.G.position.x = x; l.lang.position.x = (x + l.ziel) / 2; l.lang.scale.x = max(.001, abs(x - l.ziel)); l.led.visible = !!B.dunkel[j] && this.laeuft; });
    const text = this.laeuft ? anzeigetext(this.uhr.anzeige) : ''; if (text !== this.text) { this.text = text; const c = this.schirm.image, g = c.getContext('2d'); g.fillStyle = '#160505'; g.fillRect(0, 0, c.width, c.height); siebensegment(g, text, c.width - 12, 20, 92, '#ff4a35', this.laeuft ? '#2c0a08' : '#1c0706'); this.schirm.needsUpdate = true; }
  }
  aktualisiere(dt = 0) {
    const B = this.bahn; B.luft = this.schwebt; if (this.funke > 0) this.funke = max(0, this.funke - dt * 3); if (dt > 0) B.schritt(dt * (this.lupe && this.offen ? .2 : 1)); if (this.offen) { this.brummt = this.laeuft && this.wind ? .012 + .004 * this.wind : 0; summen(this.brummt, 95 + 9 * this.wind, 'geblaese'); } this.zeige(); return B.bewegt || this.funke > 0;
  }
  protokoll(g, b, h) {
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); ['Schranke', 'Schlitten', 'Richtung', 'Δt in s'].forEach((t, i) => schrift(g, t, [42, 122, 200, 290][i], 15, 12, '#a9c3d4', 600)); g.strokeStyle = '#40566c'; g.lineWidth = 1; strich(g, 8, 27, b - 8, 27);
    this.liste.forEach((d, j) => { const y = 41 + j * 20, p = [d.schranke + 1, d.schlitten + 1, ['←', '↺', '→'][d.richtung + 1], zahl(d.dt, 4)]; p.forEach((t, i) => schrift(g, t, [42, 122, 200, 290][i], y, 14, '#f2f6f8', 500)); g.fillStyle = d.schlitten ? '#2b6fc4' : '#d63a2f'; g.beginPath(); g.arc(100, y, 4.5, 0, 7); g.fill(); }); if (!this.liste.length) schrift(g, this.misst ? 'warte auf die erste Blende …' : 'noch keine Messung', b / 2, 86, 13, '#8fa5b4', 500);
  }
}
