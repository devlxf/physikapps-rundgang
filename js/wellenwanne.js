// Wellenwanne (Schrank A316-3), zusammengebaut: Die Lampe oben beleuchtet flaches Wasser. Jeder Wellenberg wirkt wie eine
// Sammellinse, deshalb erscheinen die Berge über den Spiegel im Kasten als helle Streifen auf der Mattscheibe.
// Das Wasser wird wirklich gerechnet: zweidimensionale Wellengleichung auf einem Gitter mit 1,2 mm Weite. Die Wellenlänge
// folgt aus Schwere, Oberflächenspannung und Wassertiefe. Blenden werfen Wellen zurück, der schräge Rand schluckt sie.
import * as THREE from 'three';
import { neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { reihe, seiten, quer, tief } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { lage } from './mechanikteile.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm, leitung, leiste, netzstecker, leuchten } from './versuchsaufbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';
import { WW, wannenkoerper, lampenkasten, wannengeraet } from './schrankwellen.js';

const { PI, sin, cos, tan, asin, sqrt, tanh, abs, max, min, ceil, round, hypot } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_wellen.mjs benutzt)
export const WA = { dx: .0012, nx: 240, ny: 171, rand: 20, tiefe: .006, flach: .0012, V: 1.5 }; // Gitterweite in m, Zellen, Randstreifen, Wassertiefe über Boden und Glasplatte in m, Vergrößerung auf der Scheibe
export const SICHT = [WA.nx - 2 * WA.rand, WA.ny - 2 * WA.rand];  // sichtbare Zellen
export const wellenzahl = (f, h) => { const w2 = (2 * PI * f) ** 2, F = k => (9.81 * k + 7.2e-5 * k ** 3) * tanh(k * h); let a = 1, b = 5000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; F(m) < w2 ? a = m : b = m; } return (a + b) / 2; }; // Schwere und Oberflächenspannung
export const wellenlaenge = (f, h = WA.tiefe) => 2 * PI / wellenzahl(f, h);
export const HIND = ['nichts', 'Spalt', 'Doppelspalt', 'Gitter', 'Kante', 'schräge Wand', 'Glasplatte', 'Linse aus Glas'], ERREGER = ['ein Stift', 'zwei Stifte', 'gerader Balken'];
export const XB = .072, XE = .012, YM = SICHT[1] * WA.dx / 2;      // Ort der Blenden und des Erregers, vom linken Rand des Bildes in m; Mitte
export function oeffnungen({ hind, b, g }) { // offene Stellen der Blende: [von, bis] in m, quer zur Mitte
  if (hind === 1) return [[-b / 2, b / 2]]; if (hind === 2) return seiten.map(v => [v * g / 2 - .003, v * g / 2 + .003]); if (hind === 3) return reihe(7).map(i => [(i - 3) * g - .0024, (i - 3) * g + .0024]); if (hind === 4) return [[0, .2]]; return null;
}
export const flachBei = ({ hind, w }, x, y) => { const X = x - XB - .01, Y = y - YM; if (hind === 6) return X * cos(w) + Y * sin(w) > 0; if (hind === 7) { const R = .075, d = .016; return hypot(x - (XB + .012 + R), Y) < R && hypot(x - (XB + .012 + d * 2 - R), Y) < R; } return false; };
export class Wasser {
  constructor() { const n = WA.nx * WA.ny; for (const k of ['u', 'alt', 'neu', 'm', 's', 'd']) this[k] = new Float32Array(n); this.n = 0; const { nx, ny, rand } = WA; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = max(0, rand - i, rand - j, i - nx + 1 + rand, j - ny + 1 + rand) / rand; this.d[j * nx + i] = .0012 + .3 * q * q; } }
  stelle(E) { // E: { f, hind, b, g, w, erreger, stift }
    const { nx, ny, rand, dx } = WA, l1 = wellenlaenge(E.f) / dx, l2 = wellenlaenge(E.f, WA.flach) / dx, a = sin(PI / l1); this.P = ceil(PI / asin(.6 * a)); const o = sin(PI / this.P), S1 = o / a, S2 = o / sin(PI / l2), offen = oeffnungen(E); this.E = E;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = (i - rand + .5) * dx, y = (j - rand + .5) * dx; let m = 1; if (offen && abs(x - XB) < 1.3 * dx && !offen.some(([p, q]) => y - YM > p && y - YM < q)) m = 0; if (E.hind === 5) { const X = x - XB - .045, Y = y - YM; if (abs(X * cos(E.w) + Y * sin(E.w)) < 1.4 * dx && abs(-X * sin(E.w) + Y * cos(E.w)) < .062) m = 0; } this.m[k] = m; this.s[k] = (flachBei(E, x, y) ? S2 : S1) ** 2; if (!m) this.u[k] = this.alt[k] = 0; }
    const q = this.quelle = [], i0 = rand + round(XE / dx); if (E.erreger === 2) { for (let j = 1; j < ny - 1; j++) q.push([j * nx + i0, 2 * S1 * 2 * PI / this.P]); } else for (const y of E.erreger ? seiten.map(v => v * E.stift / 2) : [0]) { const j0 = rand + round((YM + y) / dx - .5); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) q.push([(j0 + b) * nx + i0 + a, 4 * S1 * S1 / .318 / 5 * 1.3]); }
  }
  leer() { this.u.fill(0); this.alt.fill(0); this.n = 0; }
  schritt(A = 1) { // ein Zeitschritt, 1/P der Schwingungsdauer
    const { nx, ny } = WA, { m, s, d } = this; let { u, alt, neu } = this; for (let j = 1; j < ny - 1; j++) for (let k = j * nx + 1, e = k + nx - 2; k < e; k++) { if (!m[k]) continue; const c = u[k], r = d[k]; neu[k] = (2 * c - (1 - r) * alt[k] + s[k] * (m[k - 1] * (u[k - 1] - c) + m[k + 1] * (u[k + 1] - c) + m[k - nx] * (u[k - nx] - c) + m[k + nx] * (u[k + nx] - c))) / (1 + r); }
    const q = A * sin(2 * PI * this.n / this.P); for (const [k, a] of this.quelle) neu[k] += a * q; this.n++; this.alt = u; this.u = neu; this.neu = alt;
  }
}

// ---------------------------------------------------------------- Aufbau auf dem Tisch
const WX = .13, WZ = -.02, YT = WW.fuss + WW.h + .012, GX = -.42, GZ = .08, NX = -.42, NZ = -.24, LY = .98; // Wanne, Glasboden, Betriebsgerät, Leiste, Lampe
const SB = SICHT[0] * WA.dx, SH = SICHT[1] * WA.dx, SCHIRM = [SB * WA.V, SH * WA.V, WW.fuss + WW.h / 2 + .004, WW.t / 2 + .0042]; // beleuchtetes Feld im Wasser und auf der Scheibe
const ort = (x, y) => [WX - SB / 2 + x, WZ - SH / 2 + y];          // Bild (x nach rechts, y nach unten) → Wanne von oben: hinten ist oben
neueMaterialien({ wwwasser: { color: '#dfeef2', roughness: .06, transparent: true, opacity: .3, depthWrite: false, spiegelstaerke: 1.6 }, wwglas: { color: '#c6e2df', roughness: .05, transparent: true, opacity: .45, depthWrite: false, glasrand: .6 }, wwmarke: { color: '#d8232f', roughness: .5 }, wwschlauch: { color: '#cfd3d2', roughness: .4 } });
const gestell = (s, offen) => {
  stelle(s, WX, WZ, 0, s => { wannenkoerper(s, offen); s.kasten('wlsaeule', .02, LY - .3, .016, 0, (LY + .3) / 2, -WW.t / 2 - .02).kasten('metall', .03, .02, .012, 0, .315, -WW.t / 2 - .012).kasten('schwarz', .016, .016, .02, 0, .315, -WW.t / 2 - .034); lage(s, [0, LY - .02, -.06], [0, 0, 0], lampenkasten); s.zyl('wlhell', .018, .003, 0, LY - .021, -.02, { n: 30 }); });
  stelle(s, GX, GZ, .3, wannengeraet); leiste(s, NX, NZ, .26); leitung(s, 'schwarz', [[GX - .02, .04, GZ - .11], [GX - .03, .02, GZ - .13]], [[GX - .06, .004, -.12]], netzstecker(s, NX - .07, NZ));
  s.rohr('grau', [[WX + .076, LY + .01, WZ - .06], [WX + .11, LY - .03, WZ - .1], [WX + .1, .7, WZ - .19], [WX + .06, .1, WZ - .2], [WX - .1, .008, WZ - .2], [-.2, .006, -.12], [GX + .16, .03, GZ - .09]], .0032, 8, 12);
  const [ex, ez] = ort(XE, SH / 2), kx = WX - WW.b / 2 - .035; s.kasten('hellgrau', .034, .05, .05, kx, YT + .036, ez).zyl('schwarz', .006, .018, kx, YT + .068, ez, { n: 14 }).zyl('chrom', .0032, ex - kx + .012, (ex + kx) / 2, YT + .045, ez, { ...quer, n: 12 }); s.rohr('wwschlauch', [[kx - .016, YT + .04, ez], [kx - .06, YT + .03, ez + .02], [kx - .09, .2, ez + .06], [GX + .13, .12, GZ + .09], [GX + .055, .07, GZ + .14]], .0036, 10, 10);
};
MODELLE.wannenplatz = { baue: s => gestell(s, true), schatten: [.45, .45] };

export class Wellenwanne extends Messplatz {
  titel = 'Wellenwanne';
  wissen = '<li><b>So entsteht das Bild</b> · Wellenberge sammeln das Licht der Lampe wie Linsen, Täler zerstreuen es. Helle Streifen auf der Mattscheibe sind also Wellenberge.</li><li><b>Stroboskop</b> · Blitzt die Lampe genau einmal je Schwingung, scheint die Welle stillzustehen. Blitzt sie etwas seltener, kriecht sie langsam weiter.</li><li><b>Wellenlänge</b> · Miss über mehrere Streifen hinweg. Das Bild ist 1,5-mal so groß wie die Wanne, teile also durch 1,5.</li><li><b>Beugung</b> · Je enger der Spalt, desto mehr breitet sich die Welle dahinter nach allen Seiten aus.</li><li><b>Interferenz</b> · Hinter zwei Öffnungen gibt es ruhige Streifen, dort trifft ein Berg auf ein Tal. Für die hellen Richtungen gilt <i>g</i> · sin α = <i>n</i> · λ.</li><li><b>Brechung</b> · Über der Glasplatte ist das Wasser nur etwa 1 mm tief. Dort läuft die Welle langsamer, die Streifen rücken zusammen und knicken ab.</li>';
  constructor(app) {
    super(); const mein = t => ['wellenwanne', 'wannenlampe', 'wannengeraet', 'wannenkiste', 'wannensaeule'].includes(t.modell); this.wasser = new Wasser(); this.richteEin(app, { name: 'Wellenwanne mit Lampe und Betriebsgerät', kurz: 'Wellenwannen-Versuch', modell: 'wannenplatz', mass: [1.2, 1.06, .6], stamm: ['A316', 6.56, 20.15], teile: mein, einzeln: mein, leiste: [NX + .125, .027, NZ, 1] }); this.t.u = ['wellenwanne']; this.beginne();
    const mm = (n, k, a, b, s) => this.regler(n, k, a, b, s, 'mm', 0, v => { this[k] = v; this.setze(); }), wenn = (f, fn) => ({ ...f, wenn: fn }), blende = () => this.hind > 0 && this.hind < 5;
    this.felder = [
      tasten(this.schalter), this.wahl('Erreger', 'erreger', ERREGER, i => { this.erreger = i; this.setze(true); }), wenn(mm('Abstand der Stifte', 'stift', 10, 70, 2), () => this.erreger === 1), this.wahl('In der Wanne', 'hind', HIND, i => { this.hind = i; this.setze(true); }),
      wenn(mm('Breite des Spalts', 'b', 5, 80, 1), () => this.hind === 1), wenn(mm('Abstand der Öffnungen', 'g', 10, 60, 1), () => this.hind === 2 || this.hind === 3), wenn(this.regler('Schräge', 'schraeg', 0, 60, 5, '°', 0, v => { this.schraeg = v; this.setze(true); }), () => this.hind === 5 || this.hind === 6),
      this.regler('Frequenz', 'f', 8, 30, .5, 'Hz', 1, v => { this.f = v; this.setze(); }), this.regler('Amplitude', 'A', 1, 10, 1, ''), this.wahl('Licht', 'licht', ['Dauerlicht', 'Stroboskop: Bild steht', 'Stroboskop: Bild kriecht']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Mattscheibe', 'von oben in die Wanne'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      this.regler('Linke Marke', 'm1', 0, 36, .1, 'cm', 1, v => { this.m1 = min(v, this.m2 - .3); this.stelleMarken(); }), this.regler('Rechte Marke', 'm2', 0, 36, .1, 'cm', 1, v => { this.m2 = max(v, this.m1 + .3); this.stelleMarken(); }), this.regler('Wellenlängen dazwischen', 'n', 1, 12, 1, ''),
      wenn(this.regler('Winkelzeiger ab der Mitte', 'alpha', -80, 80, 1, '°', 0, v => { this.alpha = v; this.stelleMarken(); }), () => this.hind > 0),
      tasten(knopf('Wellenlänge eintragen', () => { const s = this.m2 - this.m1; this.liste.push({ f: this.f, s, n: this.n, lam: s / this.n / WA.V }); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }), knopf('Winkel eintragen', () => { this.winkel.push({ h: this.hind, f: this.f, g: this.hind === 1 ? this.b : this.hind === 5 || this.hind === 6 ? this.schraeg : this.g, a: this.alpha }); if (this.winkel.length > 8) this.winkel.shift(); Ton.riegel(); }, false, () => !this.hind)), tasten(knopf('Tabellen leeren', () => { this.liste = []; this.winkel = []; }, false, () => !this.liste.length && !this.winkel.length)),
      { art: 'bild', name: 'Wellenlängen', b: 340, h: 200, zeichne: (g, b, h) => tabelle(g, b, h, [['f / Hz', 44], ['Strecke / cm', 128], ['Anzahl', 208], ['λ / cm im Wasser', 284]], this.liste.map(q => [zahl(q.f, 1), zahl(q.s, 1), zahl(q.n), zahl(q.lam, 2)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Winkel', b: 340, h: 200, zeichne: (g, b, h) => tabelle(g, b, h, [['Aufbau', 80], ['g / mm', 174], ['f / Hz', 234], ['α / °', 296]], this.winkel.map(q => [HIND[q.h], q.h === 5 || q.h === 6 ? `(${zahl(q.g)}°)` : q.h === 4 || q.h === 7 ? '–' : zahl(q.g), zahl(q.f, 1), zahl(q.a)])), wenn: () => this.winkel.length > 0 },
      { art: 'bild', name: 'Wellenlänge über der Schwingungsdauer', b: 340, h: 190, zeichne: (g, b, h) => diagramm(g, b, h, { x: [0, .13, 'T in s'], y: [0, 3.2, 'λ in cm'], rand: [36, 14, 14, 30] }, [{ farbe: '#7fc4ff', punkte: this.liste.map(q => [1 / q.f, q.lam]) }]), wenn: () => this.liste.length > 1 },
    ];
  }
  beginne() { Object.assign(this, { an: false, erreger: 2, stift: 30, hind: 0, b: 20, g: 40, schraeg: 35, f: 12, A: 6, licht: 1, nah: 0, m1: 6, m2: 24, n: 1, alpha: 0, liste: [], winkel: [], rest: 0, hell: 0 }); this.setze(true); }
  setze(leer = false) { this.wasser.stelle({ f: this.f, hind: this.hind, b: this.b / 1000, g: this.g / 1000, w: this.schraeg * PI / 180, erreger: this.erreger, stift: this.stift / 1000 }); if (leer) this.wasser.leer(); this.blitz = 0; this.stelleTeile(); this.male(); }
  leer(an) { if (an) this.an = !this.an; }
  get art() { return [0, 1, 2, 2, 1, 3, 3, 3][this.hind]; }                // für das Tafelbild
  geschlossen() { super.geschlossen(); summen(0, 0, 'wanne'); }
  raeumeEin() { summen(0, 0, 'wanne'); super.raeumeEin(); }
  tipp() { return !this.an ? 'Schalte das Betriebsgerät ein: Lampe und Erreger laufen an.' : !this.strom ? 'Am Deckenterminal fehlt noch der Strom.' : !this.licht && this.f > 10 ? 'Im Dauerlicht verschwimmt das Bild. Nimm das Stroboskop.' : [this.liste.length > 2 ? 'Berechne f · λ. Ist die Geschwindigkeit überall gleich?' : 'Setze beide Marken auf helle Streifen und zähle die Wellenlängen dazwischen.', 'Mach den Spalt enger und weiter. Wann läuft die Welle fast gerade weiter?', 'Suche mit dem Winkelzeiger die Richtungen der ruhigen und der bewegten Streifen.', 'Die Kreiswellen aller Öffnungen verschmelzen zu geraden Wellen in bestimmte Richtungen.', 'Auch im Schatten der Kante kommt eine schwache Welle an.', 'Vergleiche den Winkel der Welle vor und nach der Wand.', 'Vergleiche Abstand und Richtung der Streifen über der Glasplatte.', 'Wo laufen die Wellen hinter der Linse zusammen?'][this.hind]; }
  blick() { return this.nah === 1 ? { mitte: this.welt(WX, SCHIRM[2], WZ + SCHIRM[3]), w: this.t.ort.g, a: 0, b: .03, breite: .4, hoch: .27, von: .3, bis: 1.4 } : this.nah === 2 ? { mitte: this.welt(WX, YT, WZ), w: this.t.ort.g, a: .1, b: .82, breite: .42, hoch: .3, von: .4, bis: 1.2 } : { mitte: this.welt(-.06, .32, 0), w: this.t.ort.g, a: .06, b: .16, breite: 1.16, hoch: .72, von: .6, bis: 2.1 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = { raum }; const n = SICHT[0] * SICHT[1]; T.pixel = new Uint8Array(n * 4).fill(255); T.tex = new THREE.DataTexture(T.pixel, SICHT[0], SICHT[1]); T.tex.colorSpace = THREE.SRGBColorSpace; T.tex.magFilter = T.tex.minFilter = THREE.LinearFilter; T.tex.flipY = false;
    const spiegel = geo => { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); return geo; }; // erste Zeile des Bildes liegt oben
    W.gruppe(s => s.kasten('wlmatt', WW.b - .05, WW.h - .035, .004, 0, 0, 0), WX, SCHIRM[2], WZ + SCHIRM[3] - .0032); T.schirm = W.eben(spiegel(new THREE.PlaneGeometry(SCHIRM[0], SCHIRM[1])), leuchten({ map: T.tex }), WX, SCHIRM[2], WZ + SCHIRM[3]); T.schirm.renderOrder = 4;
    W.gruppe(s => s.kasten('wwwasser', WW.b - .08, WA.tiefe, WW.t - .01, 0, 0, 0), WX, YT + WA.tiefe / 2, WZ); T.oben = W.eben(spiegel(new THREE.PlaneGeometry(SB, SH)).rotateX(-PI / 2), leuchten({ map: T.tex, opacity: .4 }), WX, YT + WA.tiefe + .0008, WZ);
    T.licht = W.punkt(.12, '#fff2cf', WX, LY - .03, WZ - .02); T.lampe = W.punkt(.03, '#ff6a3c', GX - .115, .07, GZ + .15); T.kegel = new THREE.Mesh(new THREE.CylinderGeometry(.018, .19, LY - .03 - YT, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: .035, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); T.kegel.position.set(WX, (LY - .03 + YT) / 2, WZ - .01); T.kegel.raycast = () => {}; g.add(T.kegel);
    T.wand = reihe(9).map(() => W.gruppe(s => s.kasten('wlstab', .004, .02, 1, 0, .01, 0), 0, YT, 0)); T.glas = null; T.stifte = seiten.map(() => W.gruppe(s => s.zyl('chrom', .0016, .042, 0, .024, 0, { n: 10 }).zyl('schwarz', .003, .006, 0, .004, 0, { n: 14 }), 0, YT, 0)); T.quer = W.gruppe(s => s.kasten('chrom', .003, .003, 1, 0, .045, 0), 0, YT, 0); T.balken = W.gruppe(s => s.kasten('schwarz', .006, .012, SH + .03, 0, .008, 0).zyl('chrom', .0022, .034, 0, .03, 0, { n: 10 }), 0, YT, 0);
    const strichlein = (b, h) => { const m = W.eben(new THREE.PlaneGeometry(b, h), leuchten({ color: '#e0202c' }), 0, 0, WZ + SCHIRM[3] + .0012); m.renderOrder = 5; return m; }; T.marken = [strichlein(.0014, SCHIRM[1]), strichlein(.0014, SCHIRM[1])]; T.zeiger = strichlein(1, .0014); T.zeiger.geometry.translate(.5, 0, 0);
    this.griff(g, [.28, .12, .22], [GX, .06, GZ], () => this.an ? 'Betriebsgerät ausschalten' : 'Betriebsgerät einschalten', () => { this.an = !this.an; }); this.stelleTeile(); this.stelleMarken(); this.male();
  }
  stelleMarken() { const T = this.T; if (!T?.marken) return; [this.m1, this.m2].forEach((m, i) => T.marken[i].position.set(WX - SCHIRM[0] / 2 + m / 100, SCHIRM[2], WZ + SCHIRM[3] + .0012)); const a = -this.alpha * PI / 180, x = (this.hind === 5 ? XB + .045 : this.hind === 6 ? XB + .01 : XB) * WA.V, R = min((SCHIRM[0] - x) / max(.05, cos(a)), SCHIRM[1] / 2 / max(.05, abs(sin(a)))); T.zeiger.visible = this.hind > 0; T.zeiger.position.set(WX - SCHIRM[0] / 2 + x, SCHIRM[2], WZ + SCHIRM[3] + .0014); T.zeiger.rotation.z = -a; T.zeiger.scale.x = R; }
  stelleTeile() { // Blenden, Glas und Erreger im Wasser
    const T = this.T; if (!T?.wand) return; const E = this.wasser.E, o = oeffnungen(E), stueck = []; if (o) { let y = -SH / 2 - .02; for (const [a, b] of o) { if (a > y) stueck.push([XB, (a + y) / 2, a - y, 0]); y = max(y, b); } if (y < SH / 2 + .02) stueck.push([XB, (y + SH / 2 + .02) / 2, SH / 2 + .02 - y, 0]); } else if (E.hind === 5) stueck.push([XB + .045, 0, .124, E.w]);
    T.wand.forEach((n, i) => { const q = stueck[i]; n.visible = !!q; if (q) { const [x, z] = ort(q[0], SH / 2 + q[1]); n.position.set(x, YT, z); n.scale.z = q[2]; n.rotation.y = -q[3]; } });
    if (T.glas) { T.glas.removeFromParent(); T.glas.geometry.dispose(); T.glas = null; } if (E.hind > 5) { let p; if (E.hind === 6) { const X = XB + .01, k = -tan(E.w), y0 = -SH / 2 - .02, y1 = SH / 2 + .02; p = [[X + y0 * k, y0], [SB + .02, y0], [SB + .02, y1], [X + y1 * k, y1]].map(([x, y]) => [klemm(x, .02, SB + .02), y]); } else { const R = .075, d = .032, h = sqrt(R * R - (R - d / 2) ** 2), m = XB + .012 + d / 2, a = asin(h / R), c = R - d / 2; p = [...reihe(17).map(i => { const w = -a + i / 8 * a; return [m - c + R * cos(w), R * sin(w)]; }), ...reihe(17).map(i => { const w = PI - a + i / 8 * a; return [m + c + R * cos(w), R * sin(w)]; })]; }
      const f = new THREE.Shape(); p.forEach(([x, y], i) => { const [X, Z] = ort(x, SH / 2 + y); f[i ? 'lineTo' : 'moveTo'](X, -Z); }); T.glas = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: .0048, bevelEnabled: false }).rotateX(-PI / 2), mat('wwglas~', T.raum)); T.glas.position.y = YT; T.glas.raycast = () => {}; T.glas.renderOrder = 2; this.innen.add(T.glas); }
    const [ex, ez] = ort(XE, SH / 2); T.balken.visible = this.erreger === 2; T.balken.position.set(ex, YT, ez); T.stifte.forEach((n, i) => { n.visible = this.erreger === 1 || this.erreger === 0 && !i; n.position.set(ex, YT, ez + (this.erreger ? seiten[i] * E.stift / 2 : 0)); }); T.quer.visible = this.erreger === 1; T.quer.position.set(ex, YT, ez); T.quer.scale.z = E.stift; this.stelleMarken();
  }
  male(schaerfe = 1) { // Helligkeit auf der Scheibe aus der Wasserhöhe
    const T = this.T; if (!T?.pixel) return; const { u, m, s } = this.wasser, [bx, by] = SICHT, { nx, rand } = WA, p = T.pixel, h = this.hell, G = 1.5 * schaerfe, s0 = s[0]; for (let j = 0, q = 0; j < by; j++) for (let i = 0; i < bx; i++, q += 4) { const k = (j + rand) * nx + i + rand, r = hypot(i / bx - .5, (j / by - .5) * .65), w = G * u[k]; let I = (.58 + .42 * w / (1 + abs(w))) * (1.04 - .5 * r * r); if (!m[k]) I = .1; else if (s[k] !== s0) I *= s[k - 1] === s0 || s[k + 1] === s0 || s[k - nx] === s0 ? .55 : .93; I = .16 + (I - .16) * h + .1 * (1 - h); p[q] = 252 * I; p[q + 1] = 250 * I; p[q + 2] = 240 * I; }
    for (const [k] of this.wasser.quelle) { const i = k % nx - rand, j = (k / nx | 0) - rand; if (i >= 0 && j >= 0 && i < bx && j < by) for (let a = -1; a < 2; a++) { const q = (j * bx + i + a) * 4; if (i + a >= 0) p[q] = p[q + 1] = p[q + 2] = 40; } } T.tex.needsUpdate = true;
  }
  aktualisiere(dt) {
    const an = this.an && this.strom, T = this.T, war = this.hell; this.hell = klemm(this.hell + (an ? 1 : -1) * dt * 5, 0, 1); summen(an && this.app.steuerung.raum === this.raum ? .022 : 0, 50 + this.f, 'wanne'); if (T?.licht) { T.licht.visible = T.lampe.visible = T.kegel.visible = this.hell > .05; T.licht.material.opacity = this.hell; }
    if (!an && this.hell === 0) { if (war) this.male(); return war > 0; } const w = this.wasser; this.staerke = klemm((this.staerke || 0) + (an ? 1 : -1) * dt * 3, 0, 1); this.rest = min(this.rest + dt * this.f * w.P, 1.5 * w.P + 12); let neu = war !== this.hell;
    const je = this.licht === 1 ? w.P : this.licht === 2 ? w.P + max(1, round(w.P / this.f)) : 1; while (this.rest >= 1) { w.schritt(.16 * this.A * this.staerke); this.rest--; if (++this.blitz >= je) { this.blitz = 0; neu = true; } } if (neu) { const v = PI * this.f * .035; this.male(this.licht ? 1 : abs(sin(v) / v) * (this.f > 25 ? .3 : 1)); } return neu;
  }
}
