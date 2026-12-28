// Pendel zur Energieerhaltung nach dem Foto 124136 des Besitzers der Sammlung und seiner Aufgabenskizze: Eine Stahlkugel hängt an
// zwei Fäden, damit sie in einer Ebene bleibt, und schwingt im tiefsten Punkt durch die Gabellichtschranke.
//   Teil 1, aus Höhe wird Geschwindigkeit: Die roten Zeiger am Maßstab zeigen die Auslenkhöhe, die Lichtschranke zeigt, wie lange die
//   Kugel den Strahl verdunkelt. Aus Durchmesser und Dunkelzeit folgt das Tempo.
//   Teil 2, Rasierklinge: Eine Klinge im tiefsten Punkt schneidet beide Fäden durch. Die Kugel fliegt waagerecht über die Tischkante
//   und hinterlässt auf dem Kohlepapier am Boden einen Abdruck. Gemessen wird die Wurfweite ab der Tischkante.
// Die Kugel lässt sich mit der Maus auslenken; losgelassen schwingt sie. Der tiefste Punkt liegt genau über der Tischkante.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, kugel, reihe, ring, schrift, seiten, tief } from './nachbau.js';
import { knopf, tasten, display } from './messgeraete.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, weich } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { GZ, Gabelzaehler, gabelrahmen, schieber } from './drehmotor.js';
import { diagramm } from './diagramm.js';
import { baueArt } from './moebel.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, min, max, round, exp, random, sign } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_energiependel.mjs benutzt)
export const EP = { L: .75, r: .0125, m: .0642, tief: .882, brems: .012, schnitt: .985, hMax: .3 }; // Pendellänge bis zur Kugelmitte, Kugelradius, Masse einer Stahlkugel, Höhe der Kugelmitte im tiefsten Punkt über dem Boden, Luftreibung in 1/s, Anteil des Tempos nach dem Schnitt, größte Auslenkhöhe
export const winkel = h => Math.acos(1 - h / EP.L), hoehe = w => EP.L * (1 - Math.cos(w));
export const tempo = h => Math.sqrt(2 * 9.81 * h), fallzeit = () => Math.sqrt(2 * (EP.tief - EP.r) / 9.81), dunkelzeit = v => 2 * EP.r / Math.abs(v);
export function schwinge(z, dt) { // z = { w, o }: Winkel (rechts positiv) und Winkelgeschwindigkeit; zurück kommt die Winkelgeschwindigkeit im tiefsten Punkt, wenn er durchlaufen wurde
  const n = Math.max(1, Math.ceil(dt / .0005)), h = dt / n; let durch = 0; for (let i = 0; i < n; i++) { const w0 = z.w, a = -9.81 / EP.L * Math.sin(z.w) - EP.brems * z.o; z.w += z.o * h + a / 2 * h * h; const b = -9.81 / EP.L * Math.sin(z.w) - EP.brems * z.o; z.o += (a + b) / 2 * h; if (!durch && w0 && w0 * z.w <= 0) durch = z.o; } return durch;
}
export const wurfweite = v => v * fallzeit();
// ---------------------------------------------------------------- Ende der Rechnung

const TISCH = [.8, .56], TY = .752, X0 = TISCH[0] / 2, ZP = .12, YP = EP.tief + EP.L, STAB = [X0 - .05, -.025], HAKEN = .1, QUER = YP + .1, LINEAL = [.02, .045], GABEL = EP.tief - GZ.strahl, KLINGE = EP.tief + EP.r + .0125, BLOCK = 1.3; // Tisch, tiefster Punkt über der Kante, Schwingebene, Aufhängung, Stativstange, Hakenabstand von der Mitte, Querstange, Maßstab, Unterkante der Lichtschranke, Rasierklinge, Holzleiste am Boden
neueMaterialien({ epstab: { map: () => leinwand(72, 1200, (g, b, h) => { for (let i = 0; i < 60; i++) { const y = h - (i + 1) * 20, f = (i / 10 | 0) % 2 ? '#f4f3ee' : '#d2392f', oben = i % 10 > 4; for (const k of [0, 1]) { g.fillStyle = (k === 0) === oben ? f : i % 2 ? f : '#17181a'; g.fillRect(k * b / 2, y, b / 2, 20); } } g.fillStyle = '#17181a'; for (let i = 5; i < 60; i += 5) g.fillRect(0, h - i * 20 - 1, b, 2); }), roughness: .6 }, epklinge: { color: '#d7dbde', roughness: .2, metalness: .75 }, epkohle: { color: '#23262c', roughness: .7 }, epalt: { color: '#9a9da3', roughness: .8 }, epzeiger: { color: '#d8402f', roughness: .5 } });
const muffe = (s, y) => s.kasten('hammer', .078, .034, .026, (STAB[0] + X0) / 2, y, STAB[1]).zyl('metall', .003, .03, STAB[0] - .05, y, STAB[1], { rz: PI / 2, n: 12 }).zyl('chrom', .0032, .05, STAB[0] - .062, y - .018, STAB[1], { n: 12 });
const DREIECK = (() => { const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(.034, .013); f.lineTo(.034, -.013); f.lineTo(0, 0); return new THREE.ExtrudeGeometry(f, { depth: .002, bevelEnabled: false }).rotateY(PI).translate(.052, 0, .001); })(); // Spitze nach rechts, genau in der Höhe der Kugelmitte
const zeiger = s => s.dazu('epzeiger', DREIECK, 0, 0, .006).kasten('epzeiger', .04, .028, .014, 0, 0, 0);
function gestell(s) {
  baueArt(s, { b: TISCH[0], t: TISCH[1] }, s.raum, null, 'rolltisch'); s.ort(0, 0, 0); lage(s, [STAB[0] - .115, TY, STAB[1]], [0, PI / 2, 0], q => MODELLE.stativAgross.baue(q)); s.zyl('chrom', .006, QUER + .05 - TY - .03, STAB[0], (QUER + .05 + TY + .03) / 2, STAB[1], { n: 26 });
  muffe(s, QUER); s.zyl('chrom', .006, .3, X0, QUER, STAB[1] - .03 + .15, { ...tief, n: 24 }); for (const v of seiten) { const z = ZP + v * HAKEN; s.kasten('muffengrau', .016, .036, .018, X0, QUER + .004, z).zyl('metall', .0025, .02, X0, QUER + .03, z, { n: 12 }).kasten('messing', .016, .012, .004, X0, QUER + .044, z).zyl('muffengrau', .006, .014, X0, QUER - .02, z, { n: 16 }).zyl('metall', .0014, .05, X0, QUER - .05, z, { n: 10 }); ring(s, 'metall', .0115, .0013, X0, QUER - .0865, z, 0, 0); }
  s.kasten('hammer', .07, .055, .05, LINEAL[0], TY + .0275, LINEAL[1] - .008).zyl('klemmschwarz', .009, .014, LINEAL[0] + .044, TY + .034, LINEAL[1] - .008, { rz: PI / 2, n: 10 }).kasten('holzhell', .036, .6, .008, LINEAL[0], TY + .3, LINEAL[1] - .0045); bild(s, 'epstab', .036, .6, LINEAL[0], TY + .3, LINEAL[1]);
}
MODELLE.energiependelplatz = { baue: gestell, schatten: [.4] };

export class Energiependel extends Bodenplatz {
  titel = 'Pendel: aus Höhe wird Geschwindigkeit';
  wissen = '<li><b>Aus Höhe wird Geschwindigkeit</b> · Oben hat die Kugel nur Höhenenergie, im tiefsten Punkt nur Bewegungsenergie: <i>m</i> · <i>g</i> · <i>h</i> = ½ · <i>m</i> · <i>v</i>². Die Masse fällt dabei heraus.</li><li><b>Tempo messen</b> · Die Kugel ist 25,0 mm dick. Solange sie den Lichtstrahl unterbricht, läuft die Uhr der Gabellichtschranke: <i>v</i> = <i>d</i> : Δ<i>t</i>. Die Uhr zeigt nur ganze Millisekunden an.</li><li><b>Auswertung</b> · Trage <i>v</i>² über der Höhe <i>h</i> auf. Was verrät die Steigung der Geraden?</li><li><b>Zurück zur Höhe</b> · Wie hoch kommt die Kugel auf der anderen Seite? Lass sie dann weiterpendeln und beobachte, was nach vielen Schwingungen geschieht.</li><li><b>Rasierklinge</b> · Sie schneidet die Fäden genau im tiefsten Punkt durch. Von da an ist es ein waagerechter Wurf: gleichmäßig nach vorn, beschleunigt nach unten.</li><li><b>Wurfweite vorhersagen</b> · Berechne erst das Tempo aus der Auslenkhöhe, dann die Fallzeit aus der Höhe über dem Boden. Dein Abdruck liegt etwas näher am Tisch. Wo bleibt ein kleiner Teil der Energie?</li><li><b>Vorsicht, Klinge</b> · Eine Rasierklinge baut nur die Lehrkraft ein.</li>';
  ort = { raum: 'A314', x: 4.05, z: 8.6, g: PI / 2, stellen: [0, .4, .95, 1.5, 1.9].map(d => [d > .2 ? 4.2 : 4.05, 8.6 - d]), radius: .24, nachbarn: ['kugelwurf', 'wurf', 'wasserwurf', 'wasserrakete', 'raketepult', 'riesenpendel', 'kletterseil', 'seil', 'induktion', 'affenschuss', 'gummipfeil'], nur: 'Das Pendel braucht freien Platz neben dem Tisch und steht deshalb vorn in A314. Baue den Versuch dort auf.', voll: 'Zwischen Tafel und Mittelgang steht etwas in der Flugbahn. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const zweite = () => { let n = 0; return t => t.modell === 'gabelschaum' && n++ === 1; }; this.richteEin(app, { name: 'Energie-Pendel mit Gabellichtschranke', kurz: 'Energie-Pendel', modell: 'energiependelplatz', mass: [TISCH[0], .76, TISCH[1]], teile: zweite(), einzeln: zweite(), leiste: [0, 0, 0] }); this.t.u = ['energiependel', 'gabelzaehler']; this.beginne();
    const nur = (f, i) => ({ ...f, wenn: () => this.art === i && (!f.wenn || f.wenn()) }), ruhig = () => ['haengt', 'liegt', 'oben'].includes(this.lage), P = () => this.app.geraeteplatz.passe(true);
    this.felder = [
      this.wahl('Versuch', 'art', ['Lichtschranke', 'Rasierklinge'], i => { this.art = i; this.nah = 0; this.zurueck(); P(); }),
      { ...this.regler('Auslenkhöhe h', 'h', 2, 30, .5, 'cm', 1), fest: () => !ruhig() },
      tasten(knopf(() => ({ haengt: 'Auslenken und loslassen', hebt: 'Auslenken und loslassen', pendelt: 'Kugel anhalten', oben: 'Kugel wieder hinhängen', liegt: 'Neuen Faden anknoten' })[this.lage] || 'Auslenken und loslassen', () => this.leer(true), true, () => ['hebt', 'fliegt', 'bremst', 'hand'].includes(this.lage))),
      { art: 'werte', liste: [['Anzeige der Lichtschranke', () => this.uhr.anzeige(0) + ' s'], ['Durchmesser der Kugel', () => '25,0 mm']] },
      nur({ art: 'werte', liste: [['Kugelmitte im tiefsten Punkt über dem Boden', () => zahl(EP.tief * 100, 1) + ' cm']] }, 1),
      nur(this.wahl('Nach dem ersten Durchgang', 'weiterlauf', ['auffangen', 'weiterpendeln']), 0),
      this.wahl('Zeit', 'lupe', ['normal', 'fünfmal langsamer']), this.wahl('Serienbild', 'serie', ['aus', 'alle 0,05 s']),
      nur(this.wahl('Energiekonto', 'konto', ['ausblenden', 'anzeigen']), 0), nur({ art: 'bild', name: 'Energiekonto', b: 340, h: 96, zeichne: (g, b, h) => this.zeichneKonto(g, b, h), wenn: () => this.konto === 1 }, 0),
      nur(tasten(knopf('Messung eintragen', () => { this.liste[0].push([this.hier, this.uhr.dunkel]); if (this.liste[0].length > 9) this.liste[0].shift(); Ton.riegel(); this.zurueck(); }, false, () => this.uhr.n !== 1 || this.lage === 'hand'), knopf('Tabelle leeren', () => { this.liste[0] = []; }, false, () => !this.liste[0].length)), 0),
      nur({ art: 'bild', name: 'Messwerttabelle', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['h / cm', 60], ['Δt / s', 165], ['v = d : Δt in m/s', 270]], this.liste[0].map(q => [zahl(q[0], 1), zahl(q[1], 3), zahl(this.v(q[1]), 2)])), wenn: () => this.liste[0].length > 0 }, 0),
      nur({ art: 'bild', name: 'Quadrat der Geschwindigkeit über der Höhe', b: 340, h: 200, zeichne: (g, b, h) => { const p = this.liste[0].map(q => [q[0], this.v(q[1]) ** 2]); diagramm(g, b, h, { x: [0, 32, 'h in cm'], y: [0, max(7, ...p.map(q => q[1] * 1.1)), 'v² in m²/s²'], rand: [38, 18, 14, 28] }, [{ farbe: '#ffd05a', punkte: p }]); }, wenn: () => this.liste[0].length > 1 }, 0),
      nur({ ...this.regler('Zeiger am Maßband', 'wm', 0, 120, .5, 'cm', 1) }, 1),
      nur(tasten(knopf('Messung eintragen', () => this.trageEin(), false, () => this.lage !== 'liegt'), knopf('Tabelle leeren', () => { this.liste[1] = []; }, false, () => !this.liste[1].length), knopf('Neues Kohlepapier', () => { this.spuren = []; }, false, () => !this.spuren.length)), 1),
      nur({ art: 'bild', name: 'Wurfweite ab der Tischkante', b: 340, h: 216, zeichne: (g, b, h) => tabelle(g, b, h, [['h / cm', 60], ['w / cm', 165], ['w² / m²', 270]], this.liste[1].map(q => [zahl(q[0], 1), zahl(q[1], 1), zahl((q[1] / 100) ** 2, 3)])), wenn: () => this.liste[1].length > 0 }, 1),
      nur({ art: 'bild', name: 'Quadrat der Wurfweite über der Höhe', b: 340, h: 200, zeichne: (g, b, h) => { const p = this.liste[1].map(q => [q[0], (q[1] / 100) ** 2]); diagramm(g, b, h, { x: [0, 32, 'h in cm'], y: [0, 1.1, 'w² in m²'], rand: [38, 18, 14, 28] }, [{ farbe: '#ffd05a', punkte: p }]); }, wenn: () => this.liste[1].length > 1 }, 1),
      nur(this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Lichtschranke', 'Zeiger'], i => { this.nah = i; P(); }), 0), nur(this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Rasierklinge', 'Landestelle'], i => { this.nah = i; P(); }), 1),
    ];
  }
  v(t) { return 2 * EP.r / max(.001, round(t * 1000) / 1000); }
  beginne() { Object.assign(this, { art: 0, h: 10, hier: 10, weiterlauf: 0, lupe: 0, serie: 1, konto: 0, nah: 0, wm: 0, liste: [[], []], spuren: [], uhr: new Gabelzaehler() }); this.uhr.art = 1; this.zurueck(); }
  zurueck() { this.lage = 'haengt'; this.z = { w: 0, o: 0 }; this.k = null; this.warte = 0; this.t_ = 0; this.bilder = []; this.rest = null; this.uhr.reset(); this.app?.unruhe(500); }
  leer(an) {
    if (!an) return; if (this.lage === 'haengt') { this.lage = 'hebt'; this.warte = 0; this.bilder = []; } else if (this.lage === 'pendelt' || this.lage === 'oben') this.lage = 'bremst'; else if (this.lage === 'liegt') { this.zurueck(); Ton.riegel(); } this.app.unruhe(800);
  }
  los() { this.hier = this.h; this.lage = 'pendelt'; this.z.o = 0; this.t_ = 0; this.bilder = []; this.uhr.reset(); this.app.unruhe(4000); }
  geheHin() { this.app.steuerung.setze(this.ort.x + 2.5, this.ort.z - 1, PI / 2, -.05); this.app.unruhe(1500); }
  trageEin() {
    const s = this.spuren.at(-1); if (!s || abs(this.wm / 100 - s) > .03) { this.app.melde('Schiebe zuerst den Zeiger am Maßband auf den neuen, schwarzen Abdruck.', 4500); return; }
    this.liste[1].push([this.hier, this.wm]); if (this.liste[1].length > 9) this.liste[1].shift(); Ton.riegel();
  }
  tipp() {
    const L = this.lage; if (L === 'hand') return 'Halte die Kugel an der gewünschten Höhe. Lässt du los, schwingt sie.'; if (L === 'hebt') return 'Die Kugel wird bis zum oberen Zeiger angehoben und ohne Schwung losgelassen.';
    if (this.art) return L === 'fliegt' ? 'Der Faden ist durch. Die Kugel fliegt waagerecht weiter und fällt dabei.' : L === 'liegt' ? this.liste[1].length < 2 ? 'Der schwarze Punkt ist der Abdruck. Schiebe den Zeiger am Maßband dorthin und trage die Weite ein.' : 'Bei vierfacher Höhe: Wie viel weiter fliegt die Kugel? Prüfe deine Vermutung.' : 'Berechne zuerst, wo die Kugel aufkommt. Lenke sie dann aus und lass los.';
    if (L === 'oben') return 'Aufgefangen am höchsten Punkt. Vergleiche mit der Starthöhe und trage die Dunkelzeit ein.'; if (L === 'pendelt' && this.uhr.n > 1) return 'Die Anzeige zählt jede Verdunklung dazu. Für eine einzelne Messung fängst du die Kugel nach dem ersten Durchgang auf.';
    return this.liste[0].length > 2 ? 'Liegen die Punkte im Diagramm auf einer Geraden? Lies ihre Steigung ab.' : 'Ziehe die Kugel nach links hoch und lass sie los. Der untere Zeiger steht auf der Höhe der hängenden Kugel, der obere auf der Starthöhe.';
  }
  blick() {
    const w = this.t.ort.g; if (this.nah === 1) return { mitte: this.welt(X0, this.art ? KLINGE - .01 : EP.tief - .03, ZP), w, a: this.art ? -.5 : .75, b: .3, breite: .28, hoch: .2, von: .25, bis: 1.2 };
    if (this.nah === 2) return this.art ? { mitte: this.welt(X0 + max(.25, this.spuren.at(-1) ?? .6), 0, ZP + .05), w, a: 0, b: 1.1, breite: .5, hoch: .3, von: .35, bis: 1.5 } : { mitte: this.welt(LINEAL[0] + .06, EP.tief + this.h / 200, ZP), w, a: 0, b: 0, breite: .4, hoch: .42, von: .4, bis: 1.4 };
    return this.art ? { mitte: this.welt(X0 + .32, .9, ZP), w, a: .1, b: .12, breite: 2, hoch: 1.95, von: .7, bis: 3.4 } : { mitte: this.welt(X0 - .02, 1.3, ZP), w, a: .1, b: .08, breite: 1.3, hoch: 1.2, von: .7, bis: 2.8 };
  }
  zeichneKonto(g, b, h) {
    const E = EP.m * 9.81 * EP.hMax * 1000, p = hoehe(this.z.w) * EP.m * 9810, k = EP.m * (this.z.o * EP.L) ** 2 / 2 * 1000, B = b - 150; g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); [['Höhenenergie', p, '#5aa9e6', 20], ['Bewegungsenergie', k, '#ffb14a', 48], ['Summe', p + k, '#c9d6dc', 76]].forEach(([t, e, f, y]) => { schrift(g, t, 10, y, 12, '#c8d8e0', 600, 'left'); g.fillStyle = '#1d3541'; g.fillRect(136, y - 8, B, 16); g.fillStyle = f; g.fillRect(136, y - 8, B * min(1, e / E), 16); });
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (ziel = g) => { const n = new THREE.Group(); ziel.add(n); return n; }, faden = (s, l, z0, z1) => { for (const v of seiten) s.rohr('schnurweiss', [[0, 0, v * z0], [0, -l, v * z1]], .0011, 6); };
    T.kugel = W.gruppe(s => { kugel(s, 'chrom', EP.r, 0, 0, 0, 40); s.kasten('schwarz', .009, .0028, .02, 0, EP.r + .0004, 0); }); T.stummel = W.gruppe(s => faden(s, .012, .009, .008), 0, EP.r + .013, 0, T.kugel);
    T.pendel = W.gruppe(s => faden(s, EP.L - EP.r, HAKEN, .008), X0, YP, ZP); T.reste = seiten.map(v => W.gruppe(s => s.rohr('schnurweiss', [[0, 0, 0], [0, -EP.L + .03, 0]], .0011, 6), X0, YP, ZP + v * HAKEN));
    // Gabellichtschranke am Stiel, die Anzeige schaut nach rechts
    const D = T.gabel = leer(); D.position.set(X0, GABEL, ZP); D.rotation.y = PI / 2; W.gruppe(s => { gabelrahmen(s); lage(s, [.048, .02, GZ.t / 2], [0, 0, 0], schieber); }, 0, 0, 0, D); W.gruppe(s => { muffe(s, GABEL + .02); s.zyl('metall', .004, ZP - GZ.b / 2 - STAB[1] + .02, X0, GABEL + .02, (ZP - GZ.b / 2 + STAB[1] - .02) / 2, { ...tief, n: 16 }); s.rohr('schwarz', [[X0 - .02, GABEL + .02, ZP - .02], [X0 - .07, GABEL - .005, ZP - .04], [X0 - .15, TY + .004, ZP + .05], [X0 - .3, TY + .004, ZP + .02], [X0 - .48, TY + .004, ZP + .06], [X0 - .62, TY + .004, ZP - .06], [X0 - .74, TY + .004, ZP - .1], [X0 - .81, TY - .03, ZP - .12], [X0 - .8, .35, ZP - .14]], .0022, 7); });
    T.zahl = display({ ...W, eben: (geo, m, x, y, z) => W.eben(geo, m, x, y, z, D) }, -.054, .059, GZ.t / 2 + .0009, .0325, .0112, true);
    // Rasierklinge waagerecht, die Schneide im tiefsten Punkt; Halter an eigener Stange
    T.klinge = W.gruppe(s => { const y = KLINGE; muffe(s, y); s.zyl('chrom', .004, .2, X0 + .034, y, .055, { ...tief, n: 16 }).kasten('hammer', .026, .012, .05, X0 + .032, y + .001, ZP).zyl('metall', .0035, .02, X0 + .032, y + .012, ZP, { n: 12 }).kasten('messing', .004, .012, .014, X0 + .032, y + .024, ZP).kasten('epklinge', .02, .0004, .043, X0 + .0125, y, ZP).kasten('hammer', .03, .012, .02, X0 + .02, y, STAB[1]); });
    T.unten = W.gruppe(s => zeiger(s), LINEAL[0], EP.tief, LINEAL[1] - .003); T.oben = W.gruppe(s => zeiger(s), LINEAL[0], EP.tief, LINEAL[1] - .003);
    // Boden: Papierstreifen, Maßband mit Null unter der Tischkante, Holzleiste
    T.boden = W.gruppe(s => { s.kasten('papier', 1.12, .0008, .17, X0 + .66, .0012, ZP); bild(s, 'laufband120', 1.2, .026, X0 + .6, .002, ZP + .105, -PI / 2); s.kasten('holzhell', .04, .045, .24, X0 + BLOCK, .0225, ZP); }); T.marke = W.gruppe(s => s.kasten('epzeiger', .022, .014, .03, 0, .009, ZP + .134).kasten('epzeiger', .0012, .0012, .225, 0, .0036, ZP + .01), X0);
    T.spuren = reihe(12).map(() => [['epalt', .0032], ['epkohle', .0042]].map(([m, r]) => W.gruppe(s => s.zyl(m, r, .0004, 0, 0, 0, { n: 18 })))); T.bilder = reihe(44).map(i => { const n = W.gruppe(s => kugel(s, 'orange', EP.r * .8, 0, 0, 0, 14)); n.visible = false; return n; });
    // Griffe
    const setze = (h, v) => { this.h = klemm(round(h * 200) / 2, 0, EP.hMax * 100); this.z = { w: v * winkel(this.h / 100), o: 0 }; };
    this.ziehgriff(T.kugel, [.08, .08, .08], [0, 0, 0], () => 'Kugel auslenken: ziehen und loslassen', { wenn: () => !this.k && this.lage !== 'hebt', beginn: () => { this.lage = 'hand'; this.bilder = []; this.uhr.reset(); return [X0 + EP.L * sin(this.z.w), YP - EP.L * cos(this.z.w)]; }, zieh: (_, [dx, dy], [x, y]) => { const w = Math.atan2(x + dx - X0, max(.05, YP - y - dy)); setze(hoehe(this.art ? min(0, w) : w), w > 0 && !this.art ? 1 : -1); }, lass: () => { if (this.h < 1) { this.h = max(2, this.h); this.lage = 'bremst'; } else { this.h = max(2, this.h); this.los(); } } }, () => this.leer(this.lage !== 'hand'));
    this.ziehgriff(T.oben, [.09, .05, .05], [.02, 0, 0], () => 'Oberen Zeiger verschieben', { wenn: () => this.lage === 'haengt', entlang: [0, 1, 0], beginn: () => this.h, zieh: (d, h) => { this.h = klemm(round((h + d * 100) * 2) / 2, 2, 30); } });
    this.ziehgriff(T.marke, [.08, .06, .2], [0, .02, ZP + .08], () => 'Zeiger am Maßband verschieben', { wenn: () => this.art === 1, entlang: [1, 0, 0], beginn: () => this.wm, zieh: (d, w) => { this.wm = klemm(round((w + d * 100) * 2) / 2, 0, 120); } });
    this.griff(D, [.15, .06, .05], [0, .022, 0], () => 'RESET an der Lichtschranke drücken', () => { this.uhr.reset(); Ton.riegel(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const q = this.k, w = this.z.w, an = (n, v) => { n.visible = !!v; }; if (q) { T.kugel.position.set(X0 + q.x, q.y, ZP); T.kugel.rotation.z = q.dreh; } else { T.kugel.position.set(X0 + EP.L * sin(w), YP - EP.L * cos(w), ZP); T.kugel.rotation.z = w; }
    an(T.pendel, !q); T.pendel.rotation.z = w; an(T.stummel, q); T.reste.forEach((n, i) => { an(n, q); if (this.rest) { n.rotation.z = this.rest.w * (i ? 1 : .93); n.rotation.x = (i ? 1 : -1) * this.rest.quer; } }); an(T.klinge, this.art); an(T.boden, this.art); an(T.marke, this.art); T.marke.position.x = X0 + this.wm / 100; T.oben.position.y = EP.tief + this.h / 100; T.zahl(this.uhr.anzeige(0));
    T.spuren.forEach(([alt, neu], i) => { const x = this.spuren[i], letzte = i === this.spuren.length - 1; an(alt, this.art && x !== undefined && !letzte); an(neu, this.art && x !== undefined && letzte); for (const n of [alt, neu]) n.position.set(X0 + (x || 0), .0018, ZP + ((i * 7) % 5 - 2) * .0025); }); T.bilder.forEach((n, i) => { const p = this.serie && this.bilder[i]; n.visible = !!p; if (p) n.position.set(p[0], p[1], ZP); });
  }
  merke(x, y) { if (this.t_ >= this.bilder.length * .05 && this.bilder.length < 44) this.bilder.push([x, y]); }
  aktualisiere(dt) {
    dt = min(dt, .1); const d = this.lupe ? dt / 5 : dt, z = this.z, L = this.lage; let regt = L === 'hand';
    if (L === 'hebt') { regt = true; const ziel = -winkel(this.h / 100); this.warte += dt; const t = this.warte / .9; z.w = ziel * weich(t); if (t > 1.35) { z.w = ziel; this.los(); } }
    else if (L === 'bremst') { regt = true; z.w *= exp(-dt / .12); z.o = 0; if (abs(z.w) < .002) { z.w = 0; this.lage = 'haengt'; } }
    else if (L === 'pendelt') {
      regt = true; let rest = d; while (rest > 1e-9 && this.lage === 'pendelt') {
        const h = min(rest, .002), o0 = z.o; rest -= h; const durch = schwinge(z, h); this.t_ += h; if (this.t_ < 1.75) this.merke(X0 + EP.L * sin(z.w), YP - EP.L * cos(z.w));
        if (durch) { this.uhr.puls(this.t_, dunkelzeit(durch * EP.L)); if (this.art) { const v = durch * EP.L * EP.schnitt * (1 + .006 * (random() - .5)); this.k = { x: 0, y: EP.tief, vx: v, vy: 0, dreh: 0, stoesse: 0 }; this.rest = { w: 0, o: durch * .55, quer: Math.atan((HAKEN - .008) / EP.L), qo: 0 }; this.lage = 'fliegt'; Ton.tick?.(); } }
        else if (!this.art && !this.weiterlauf && sign(o0) !== sign(z.o) && this.uhr.n === 1) { z.o = 0; this.lage = 'oben'; } else if (hoehe(z.w) < .0006 && abs(z.o * EP.L) < .1) { this.lage = 'bremst'; }
      }
    }
    if (this.k && this.lage !== 'liegt') {
      regt = true; const q = this.k; let rest = d; while (rest > 1e-9) { const h = min(rest, .001); rest -= h; this.t_ += h; if (!q.stoesse) this.merke(X0 + q.x, q.y); q.x += q.vx * h; q.dreh -= q.vx * h / (q.rollt ? EP.r : .4); if (q.rollt) { q.vx *= 1 - .8 * h; } else { q.y += q.vy * h - 4.905 * h * h; q.vy -= 9.81 * h; if (q.y <= EP.r && q.vy < 0) { if (!q.stoesse++) { const t = (EP.r - q.y) / -q.vy; this.spuren.push(q.x - q.vx * t); if (this.spuren.length > 12) this.spuren.shift(); } Ton.plopp(max(.1, min(1, -q.vy / 4))); q.y = EP.r; q.vy *= -.38; q.vx *= .82; if (q.vy < .25) { q.vy = 0; q.rollt = true; } } } if (q.x > BLOCK - .02 - EP.r && q.vx > 0) { q.x = BLOCK - .02 - EP.r; q.vx *= -.12; } if (q.rollt && abs(q.vx) < .03) { q.vx = 0; this.lage = 'liegt'; break; } }
    }
    if (this.rest) { const r = this.rest, h = min(d, .02); r.o += (-14 * sin(r.w) - 1.1 * r.o) * h; r.w += r.o * h; r.qo += (-14 * r.quer - 1.6 * r.qo) * h; r.quer += r.qo * h; if (abs(r.o) + abs(r.w) + abs(r.quer) + abs(r.qo) > .004) regt = true; }
    this.zeige(); return regt;
  }
}
