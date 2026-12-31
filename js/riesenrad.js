// Riesenrad aus dem Metallbaukasten (Schrank A314-2): Ein Motor dreht es gleichmäßig. Paralleles Licht trifft es genau
// von der Seite, auf dem Schirm bewegt sich der Schatten einer markierten Gondel auf und ab. So wird aus der
// Kreisbewegung eine Sinusschwingung, Punkt für Punkt gemessen oder gleich mitgeschrieben.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, kugel, bild, ring, seiten, reihe, tief, quer } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle, Handuhr } from './bodenplatz.js';
import { werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { diagramm } from './diagramm.js';
import { mitLabornetz, netzplan } from './labornetz.js';
import { RR, riesengestell, riesenkranz, gondel, gondelfarbe, reglerknopf } from './bahnteile.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, atan2, round, max, abs } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_kreisbewegung.mjs benutzt)
export const RD = { stufe: .19, r: .155 };                           // rad/s je Reglerstellung, Halbmesser bis zur Gondelachse
export const schattenhoehe = w => RD.r * sin(w);                     // Paralleles Licht: Der Schatten ist so hoch wie die Gondel selbst
// ---------------------------------------------------------------- Ende der Rechnung

const XR = -.06, SCHIRM = .5, LAMPE = -.52, FAHNE = .105, MARKE = 0; // Rad, Schirm und Leuchte längs der Bank; so weit ragt die Markierung nach vorn; Nummer der markierten Gondel
neueMaterialien({
  radschirm: { color: '#f1f2ef', roughness: .85 }, leuchtenrot: { color: '#8f1f22', roughness: .4 },
  schirmskala: { map: () => leinwand(150, 1060, (g, b, h) => { g.fillStyle = '#f7f6f1'; g.fillRect(0, 0, b, h); for (let i = -20; i <= 20; i++) { const y = h / 2 - i * 25; g.fillStyle = i ? '#1a1c1e' : '#c5242c'; g.fillRect(0, y - 1.5, i % 5 ? 34 : 62, 3); if (i % 5 === 0) schrift(g, i, 104, y, 34, i ? '#1a1c1e' : '#c5242c', 700); } }), roughness: .8 },
});
const leuchte = s => { s.zyl('schwarz', .05, .012, LAMPE, .006, 0, { n: 40 }).zyl('chrom', .006, .23, LAMPE, .12, 0, { n: 18 }).zyl('leuchtenrot', .046, .13, LAMPE, RR.y, 0, { ...quer, n: 44 }).zyl('schwarz', .049, .016, LAMPE + .066, RR.y, 0, { ...quer, n: 44 }).zyl('schwarz', .047, .01, LAMPE - .066, RR.y, 0, { ...quer, n: 44 }); for (const i of reihe(4)) ring(s, 'schwarz', .0462, .0014, LAMPE - .045 + i * .014, RR.y, 0, 0, PI / 2); };
const schirm = s => { s.kasten('radschirm', .006, .44, .47, SCHIRM, .245, .05).kasten('schwarz', .04, .03, .2, SCHIRM + .002, .015, .03); for (const v of seiten) s.zyl('chrom', .005, .3, SCHIRM + .009, .16, .03 + v * .08, { n: 14 }); s.dazu('schirmskala', new THREE.PlaneGeometry(.06, .424).rotateY(-PI / 2), SCHIRM - .0036, RR.y, .252); };
const fest = s => { leuchte(s); schirm(s); s.kasten('trafograu', .11, .06, .12, .22, .03, -.1).kasten('weiss', .09, .0008, .028, .22, .0604, -.06); s.ort(XR, 0, 0); riesengestell(s); s.ort(0, 0, 0); s.rohr('rot', [[XR + .01, .04, -.02], [.02, .01, -.08], [.1, .006, -.12], [.165, .02, -.11]], .0016, 14).rohr('blau', [[XR + .01, .034, -.02], [.02, .006, -.09], [.1, .004, -.13], [.165, .014, -.12]], .0016, 14); };
MODELLE.riesenradplatz = { baue: fest, schatten: [.3] };

export class Riesenrad extends mitLabornetz(Messplatz) {
  titel = 'Riesenrad: vom Kreis zum Sinus';
  wissen = '<li><b>Schatten</b> · Die Gondel fährt im Kreis, ihr Schatten nur auf und ab. Wo ist er am schnellsten, wo kehrt er um?</li><li><b>Kurve</b> · Lies den Schatten jede Sekunde ab und trage ihn über der Zeit auf. Welche Funktion entsteht?</li><li><b>Zeiger</b> · Der Halbmesser zur Gondel ist der Zeiger. Dreht er sich um den Winkel ω · t, steht der Schatten bei y = r · sin(ω · t).</li><li><b>Tempo</b> · Drehe den Motor schneller. Was ändert sich an der Kurve, was bleibt gleich?</li><li><b>Phase</b> · Starte die Uhr, wenn der Schatten ganz oben ist. Wie heißt die Funktion jetzt?</li>';
  get netzplan() { return netzplan('riesenrad'); }
  stromAus() { if (!super.stromAus('licht', 'stufe')) return false; this.stufe = 0; this.zeige(); return true; }
  constructor(app) {
    super(); const mein = t => t.modell === 'riesenrad'; this.richteEin(app, { name: 'Riesenrad im parallelen Licht', kurz: 'Riesenrad', modell: 'riesenradplatz', mass: [1.2, .5, .58], stamm: ['A314', 1.55, 3.1], teile: mein, einzeln: mein, leiste: [.3, 0, -.15] }); this.t.u = ['riesenrad']; this.beginne();
    this.felder = [
      { art: 'regler', name: 'Motor', min: 0, max: 10, stufe: 1, lies: () => this.stufe, stelle: v => { this.stufe = v; this.app.unruhe(); }, text: v => v ? 'Stellung ' + v : 'aus' }, tasten(knopf(() => this.stufe ? 'Motor aus' : 'Motor an', () => this.schalteMotor(), true), knopf(() => this.licht ? 'Leuchte aus' : 'Leuchte an', () => { this.licht = !this.licht; this.zeige(); })),
      this.wahl('Diagramm', 'art', ['selbst messen', 'mitschreiben', 'mit Zeiger'], i => { this.art = i; }), tasten(knopf(() => this.uhr.text(), () => { this.uhr.druecke(); if (!this.uhr.t) { this.kurve = []; } }), knopf('Schatten notieren', () => { this.punkte.push([this.uhr.t, round(this.hoehe * 200) / 2]); Ton.rad(); }, true, () => !this.uhr.an || !this.licht)), tasten(knopf('Alles löschen', () => { this.punkte = []; this.kurve = []; this.uhr = new Handuhr(); }, false, () => !this.punkte.length && !this.kurve.length)),
      { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 1) + ' s']] }, { art: 'bild', name: 'Höhe des Schattens über der Zeit', b: 340, h: 200, zeichne: (g, b, h) => this.bildchen(g, b, h) },
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['t / s', 100], ['y / cm', 230]], this.punkte.slice(-8).map(q => [zahl(q[0], 1), zahl(q[1], 1)])), wenn: () => this.punkte.length > 0 }, this.wahl('Blick', 'sicht', ['Aufbau', 'Rad', 'Schirm'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
    ];
  }
  beginne() { Object.assign(this, { stufe: 0, licht: true, art: 0, sicht: 0, w: 0, o: 0, uhr: new Handuhr(), punkte: [], kurve: [] }); }
  get hoehe() { return schattenhoehe(this.w); }
  schalteMotor() { this.stufe = this.stufe ? 0 : 5; Ton.riegel(); this.app.unruhe(); }
  leer(an) { if (!an) return; if (this.uhr.an && this.licht) { this.punkte.push([this.uhr.t, round(this.hoehe * 200) / 2]); Ton.rad(); } else this.uhr.druecke(); }
  tasten = { KeyL: () => this.schalteMotor() };
  tipp() { return !this.stufe && this.o < .01 ? 'Schalte den Motor ein, oder drehe das Rad mit der Maus.' : !this.licht ? 'Ohne Licht kein Schatten.' : !this.uhr.an ? 'Starte die Uhr. Mit der Leertaste notierst du danach, wo der Schatten gerade steht.' : this.art === 2 ? 'Der Zeiger dreht sich, sein Ende gibt die Höhe der Kurve an.' : 'Achte auf den Schatten der roten Kugel und die Skala daneben.'; }
  aufEbene(strahl, tiefe) { return Bodenplatz.prototype.aufEbene.call(this, strahl, tiefe); }
  greift(strahl) { const bei = s => { const p = this.aufEbene(s, .03); return p && atan2(p.y - RR.y, p.x - XR); }; let a = bei(strahl); if (a === null || a === undefined) return null; return { zieh: s => { const b = bei(s); if (b === null || b === undefined) return; let d = b - a; d -= 2 * PI * round(d / 2 / PI); this.w += d; a = b; this.o = 0; this.stufe = 0; this.zeige(); this.app.unruhe(); } }; }
  blick() { const w = this.t.ort.g; return this.sicht === 1 ? { mitte: this.welt(XR, RR.y, 0), w, a: -.15, b: .08, breite: .5, hoch: .48, von: .5, bis: 1.2 } : this.sicht === 2 ? { mitte: this.welt(SCHIRM - .04, RR.y + .01, .05), w, a: -1.05, b: .14, breite: .5, hoch: .46, von: .5, bis: 1.1 } : { mitte: this.welt(0, .22, 0), w, a: -.62, b: .2, breite: 1.1, hoch: .6, von: .8, bis: 2 }; }
  bildchen(g, b, h) {
    const T = max(12, this.uhr.t > 12 ? this.uhr.t : 0), z = this.art === 2, links = z ? 118 : 0; g.fillStyle = '#10212b'; g.fillRect(0, 0, b, h); g.save(); g.translate(links, 0); const r = diagramm(g, b - links, h, { x: [T - (z ? 8 : max(12, T)), T, 't in s'], y: [-20, 20, 'y in cm'], nx: z ? 4 : 6, rand: [34, 18, 10, 26] }, [{ farbe: '#7fd0ff', linie: true, dick: 1.8, punkte: this.art ? this.kurve : [] }, { farbe: '#ffd35a', punkte: this.punkte }]); g.restore();
    if (z) { const f = r.H / .4, x = 56, y = r.O + r.H / 2, X = x + cos(this.w) * RD.r * f, Y = y - this.hoehe * f, L = this.kurve.at(-1); g.strokeStyle = '#5a7585'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, RD.r * f, 0, 7); g.stroke(); strich(g, x - 50, y, x + 50, y); g.strokeStyle = '#ffd35a'; g.lineWidth = 2.6; strich(g, x, y, X, Y); g.fillStyle = '#ff5a48'; g.beginPath(); g.arc(X, Y, 4.5, 0, 7); g.fill(); if (L && this.uhr.an) { g.strokeStyle = 'rgba(255,211,90,.6)'; g.setLineDash([4, 4]); g.lineWidth = 1.2; strich(g, X, Y, links + r.X(L[0]), r.Y(L[1])); g.setLineDash([]); } }
  }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.rad = W.gruppe(riesenkranz, XR, RR.y, 0); T.gondel = reihe(12).map(i => W.gruppe(s => { gondel(s, gondelfarbe(i)); if (i === MARKE) { s.zyl('metall', .0016, FAHNE - .02, 0, 0, FAHNE / 2 + .012, { ...tief, n: 8 }); kugel(s, 'markenrot', .011, 0, 0, FAHNE, 24); } }, 0, 0, 0)); T.knopf = W.gruppe(reglerknopf, .22, .06, -.115);
    const x = SCHIRM - .0036, senk = geo => geo.rotateY(-PI / 2), dunkel = leuchten({ color: '#3a3d42', opacity: .78 }); T.hell = W.eben(senk(new THREE.CircleGeometry(.2, 64)), leuchten({ color: '#fff3cf', opacity: .55 }), x - .0002, RR.y, .02); T.linse = W.eben(new THREE.CircleGeometry(.04, 40).rotateY(PI / 2), leuchten({ color: '#fff6dc' }), LAMPE + .0745, RR.y, 0); T.schein = W.punkt(.16, '#fff0c4', LAMPE + .08, RR.y, 0);
    const balken = (b, h) => { const n = W.eben(senk(new THREE.PlaneGeometry(b, h)), dunkel, x - .0006, 0, 0); n.renderOrder = 4; return n; }; T.schatten = [balken(.058, 2 * RD.r)]; T.schatten[0].position.set(x - .0006, RR.y, 0); T.schatten.push(...reihe(12).map(() => balken(.044, .036))); T.punkt = W.eben(senk(new THREE.CircleGeometry(.011, 28)), leuchten({ color: '#1f2124', opacity: .92 }), x - .0008, 0, FAHNE); T.punkt.renderOrder = 5; T.stab = balken(FAHNE - .03, .003);
    this.griff(T.rad, [.36, .36, .08], [0, 0, 0], () => 'Rad drehen', () => {}); this.griffe.at(-1).userData.aktion.zieht = true; this.griff(g, [.12, .09, .13], [.22, .04, -.1], () => this.stufe ? 'Motor ausschalten' : 'Motor einschalten', () => this.schalteMotor()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.rad) return; T.rad.rotation.z = this.w - RR.versatz; T.gondel.forEach((n, i) => { const a = this.w + i * PI / 6; n.position.set(XR + cos(a) * RR.r, RR.y + sin(a) * RR.r, 0); T.schatten[i + 1].position.set(SCHIRM - .0042, RR.y + sin(a) * RR.r - .012, 0); }); const y = RR.y + this.hoehe; T.punkt.position.y = y; T.stab.position.set(SCHIRM - .0042, y, FAHNE / 2 + .01); T.knopf.rotation.y = 2.3 - this.stufe * .46; for (const n of [T.hell, T.linse, T.schein, T.punkt, T.stab, ...T.schatten]) n.visible = this.licht;
  }
  aktualisiere(dt) {
    const ziel = this.stufe * RD.stufe, war = this.o; this.o += klemm(ziel - this.o, -1.5 * dt, 1.5 * dt); this.w += this.o * dt; this.uhr.schritt(dt); if (this.uhr.an && this.art) { this.kurve.push([this.uhr.t, this.hoehe * 100]); if (this.kurve.length > 4000) this.kurve = this.kurve.filter((q, i) => i % 2); } if (this.w > 40 * PI) this.w -= 40 * PI; const an = this.o > 1e-4 || war !== this.o || this.uhr.an; if (an) this.zeige(); return an;
  }
}
