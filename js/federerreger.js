// Federpendel am Schwingungserreger (LEYBOLD 587 09, Schrank A316-2), aufgebaut wie auf dem eigenen Foto „Resonanzkatastrophe“: Ein
// Lautsprecher auf einem Blechwinkel zieht an einem Faden. Der Faden läuft über eine weiße Rolle am hohen Stativ zu einer Schraubenfeder
// mit einem Hakengewicht. Den Lautsprecher treibt der Funktionsgenerator S 12 an. Gerechnet wird die erzwungene Schwingung mit
// Einschwingen. Feder und Haken können nur ziehen: Wird der Ausschlag größer als die Dehnung im Ruhezustand, hebt das Gewicht
// ab und springt vom Haken. Hub der Membran, Federn, Massen und Dämpfung sind angenommen, sie wurden an unseren Geräten noch nicht
// gemessen. Maßstab, Schaumstoff unter dem Gewicht und Pappscheibe sind ergänzt.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, reihe, seiten, quer, tief, ring, drehteil } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle, Handuhr } from './bodenplatz.js';
import { stelle } from './laborgeraete.js';
import { doppelmuffe, lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { dreifuss } from './tongeraete.js';
import { s12, s12knoepfe, s12stecker } from './seilwellen.js';
import { gewicht, hoehe } from './gewichte.js';
import { diagramm } from './diagramm.js';
import { werkbank, zahl, klemm, leitung, leiste, netzstecker } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, ceil } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_resonanz.mjs benutzt)
export const FE = { hub: .0025, luft: .07, pappe: .42, g: 9.81, haken: .007, federn: [{ D: 5, m: .011, n: 30 }, { D: 10, m: .021, n: 37 }, { D: 20, m: .0105, n: 18 }], massen: [.05, .1, .2] }; // Hub der Membran bei 12 V in m, Abklingkonstanten in 1/s, Tiefe des Hakens, Federn: N/m, kg, Windungen
export const schwer = (m, F) => m + F.m / 3;                         // ein Drittel der Feder schwingt mit
export const eigenfrequenz = (m, F) => sqrt(F.D / schwer(m, F)) / 2 / PI, ruhedehnung = (m, F) => m * FE.g / F.D;
export const ausschlag = (f, U, m, F, d) => { const w0 = 2 * PI * eigenfrequenz(m, F), w = 2 * PI * f; return FE.hub * U / 12 * w0 * w0 / sqrt((w0 * w0 - w * w) ** 2 + (2 * d * w) ** 2); }; // eingeschwungen
// q: { x, v, ph, frei, ab }: Auslenkung nach oben, Geschwindigkeit, Phase der Membran, Höhe über dem Haken, abgesprungen
export function treibe(q, dt, { f, U, m, F, d }) {
  const n = ceil(dt / .001), h = dt / n, M = schwer(m, F), s0 = ruhedehnung(m, F); let klack = false;
  for (let i = 0; i < n && !q.ab; i++) {
    q.ph += 2 * PI * f * h; const oben = -FE.hub * U / 12 * sin(q.ph), s = s0 + oben - q.x; // s: Dehnung der Feder
    const a = s > 0 ? F.D * (oben - q.x) / M - 2 * d * q.v : -FE.g - 2 * d * q.v, vor = q.v; if (s > 0 && q.frei) { klack = q.frei > .001; q.frei = 0; } else if (s <= 0) q.frei = max(q.frei, -s); q.v += a * h; q.x += q.v * h; if (q.frei > FE.haken) q.ab = true;
    if (vor > 0 && q.v <= 0) q.hoch = q.x; if (vor < 0 && q.v >= 0) q.tief = q.x;
  }
  return klack;
}

// ---------------------------------------------------------------- Teile
export const SE = { r: .078, b: .172, h: .108, mitte: .118 };           // Lautsprecher, Breite und Höhe des Blechs, Ansatz des Fadens an der Membran
const SX = -.27, SZ = -.07, RH = 1.42, RR = .045, XF = -.02, XM = XF + 2 * RR, NULL = .52, GX = .06, GZ = .23, PAD = [-.077, .03], MX = -.105; // Stativ, Höhe der Rolle, ihr Halbmesser, Faden zum Gewicht und zum Lautsprecher, Ruhelage der Ablesekante, Generator, Schaumstoff, Maßstab
neueMaterialien({
  feblech: { color: '#d9dcdc', roughness: .42, metalness: .25 }, fegummi: { color: '#17181a', roughness: .55 }, femembran: { color: '#aeb3b6', roughness: .5 }, fefaden: { color: '#f4f2ea', roughness: .9 }, feschaum: { color: '#f3f3ee', roughness: 1 }, ferolle: { color: '#f3f3f0', roughness: .4 }, fepappe: { color: '#d9a24e', roughness: .9 },
  fefeder: { color: '#8e9398', roughness: .35, metalness: .75 },
  feskala: { map: () => leinwand(96, 1760, (g, b, h) => { g.fillStyle = '#f7f6ee'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 88; i++) { g.fillStyle = i % 4 ? '#17181a' : '#b3202a'; g.fillRect(0, i * 20 - 1, i % 2 ? 20 : 34, i % 4 ? 2 : 3); if (i % 4 === 0 && i && i < 88) schrift(g, String(22 - i / 2).replace('-', '−'), 66, i * 20, 27, '#17181a', 700); } }), roughness: .6 },
});
export function schwingerreger(s, kegel = true) { // Blechwinkel steht auf der rechten Kante und auf dem Magneten; Membran zeigt nach oben
  const { r, b, h } = SE, p = new THREE.Shape(); p.moveTo(b / 2, .002); p.lineTo(b / 2, h); p.lineTo(-b / 2, h); p.lineTo(-b / 2, h - .012); p.closePath(); const g = new THREE.ExtrudeGeometry(p, { depth: .0016, bevelEnabled: false });
  for (const v of seiten) s.dazu('feblech', g, 0, 0, v * b / 2 - .0008); s.kasten('feblech', .0016, h, b, b / 2, h / 2 + .001, 0); const o = new THREE.Shape(); o.moveTo(-b / 2, -b / 2); o.lineTo(b / 2, -b / 2); o.lineTo(b / 2, b / 2); o.lineTo(-b / 2, b / 2); o.closePath(); const loch = new THREE.Path(); loch.absarc(0, 0, r * .9, 0, 2 * PI, true); o.holes.push(loch); s.dazu('feblech', new THREE.ExtrudeGeometry(o, { depth: .0016, bevelEnabled: false, curveSegments: 40 }), 0, h, 0, -PI / 2);
  s.zyl('schwarz', .042, .028, 0, .016, 0, { n: 40 }).zyl('metall', .044, .004, 0, .032, 0, { n: 40 }); drehteil(s, 'fegummi', [[.03, .034], [r * .88, h - .004], [r * .9, h + .002], [r, h + .002], [r, h + .006], [r * .97, h + .008], [r * .8, h + .0065]], 0, 0, 0, 0, 0, 0, 56); for (const i of reihe(4)) s.zyl('chrom', .0035, .002, r * .945 * cos(i * PI / 2 + PI / 4), h + .008, r * .945 * sin(i * PI / 2 + PI / 4), { n: 12 });
  for (const [m, z] of [['rot', .02], ['blau', -.02]]) s.zyl('schwarz', .007, .004, b / 2 + .002, .055, z, { ...quer, n: 20 }).zyl(m, .0052, .008, b / 2 + .006, .055, z, { ...quer, n: 20 }); for (const v of seiten) s.zyl('schwarz', .006, .004, b / 2 - .008, .002, v * (b / 2 - .008), { n: 14 }); if (kegel) membran(s);
}
const membran = s => { const { r, h } = SE; for (const [R, d, y] of [[r * .75, .0075, .0065], [r * .62, .0045, .006]]) ring(s, 'fegummi', R, d, 0, h + y, 0, PI / 2); drehteil(s, 'femembran', [[r * .58, .0085], [r * .5, .0065], [.004, .0052], [0, .0052]], 0, h, 0, 0, 0, 0, 48); s.zyl('metall', .003, .004, 0, h + .0065, 0, { n: 14 }); };
const wendel = n => { const p = [], N = n * 14; for (let i = 0; i <= N; i++) { const a = i / 14 * 2 * PI; p.push(new THREE.Vector3(.0145 * cos(a), -i / N, .0145 * sin(a))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), N, .0006, 5); };
const block = F => F.n * .0014 + .004, OESE = .0095;                      // Länge der entspannten Feder, Höhe einer Öse
const oesen = (s, y, v) => { ring(s, 'fefeder', .0055, .0007, 0, y + v * .006, 0); s.zyl('fefeder', .0006, .015, .007, y, 0, { ...quer, n: 6 }); };
const hakenhoch = m => hoehe(m * 1000, 'taille') + .028;                          // vom Boden des Gewichts bis zum Haken
const last = (s, m) => { gewicht(s, m * 1000, { oese: false }); const H = hoehe(m * 1000, 'taille'); s.zyl('gwhaken', .0014, .014, 0, H + .006, 0, { n: 10 }); s.rohr('gwhaken', reihe(15).map(i => { const a = -PI / 2 + i / 14 * 1.55 * PI; return [.0065 * cos(a), H + .0205 + .0065 * sin(a), 0]; }), .0014, 7, 20); };
const scheibe = s => s.zyl('fepappe', .055, .0016, 0, -.0012, 0, { n: 48 }).zyl('schwarz', .006, .003, 0, -.003, 0, { n: 16 });
const reiter = s => { s.kasten('rot', .034, .003, .005, 0, 0, 0).dazu('rot', new THREE.ConeGeometry(.0055, .014, 4), .023, 0, 0, 0, 0, -PI / 2); };
MODELLE.schwingerreger = { baue: s => schwingerreger(s), schatten: [.35], blick: .8 };
MODELLE.federerregerplatz = { baue: s => {
  lage(s, [SX, 0, SZ], [0, 0, 0], s => dreifuss(s)); s.zyl('edelstahl', .0065, 1.6, SX, .82, SZ, { n: 26 }); doppelmuffe(s, SX, RH, SZ);
  s.zyl('chrom', .005, XF + RR - SX + .02, (SX + XF + RR + .02) / 2 - .005, RH, SZ, { ...quer, n: 20 }).kasten('schwarz', .03, .016, .018, XF + RR, RH, SZ).zyl('metall', .003, -SZ + .004, XF + RR, RH, SZ / 2, { ...tief, n: 14 }).zyl('chrom', .006, .003, XF + RR, RH, .006, { ...tief, n: 18 });
  drehteil(s, 'ferolle', [[.003, -.004], [RR + .004, -.004], [RR, 0], [RR + .004, .004], [.003, .004]], XF + RR, RH, 0, PI / 2, 0, 0, 56); s.rohr('fefaden', reihe(17).map(i => { const a = PI - i / 16 * PI; return [XF + RR + (RR + .0006) * cos(a), RH + (RR + .0006) * sin(a), 0]; }), .0007, 5, 40);
  lage(s, [XM, 0, 0], [0, 0, 0], s => schwingerreger(s, false)); s.dazu('feschaum', rundkasten(.1, .022, .15, .004), PAD[0], .011, PAD[1]); // Schaumstoff fängt das Gewicht auf
  s.kasten('muffengrau', .024, .022, .024, SX, NULL, SZ).zyl('chrom', .003, MX - SX, (SX + MX) / 2, NULL, SZ + .012, { ...quer, n: 12 }).kasten('leiste', .026, .45, .004, MX, NULL, -.052); s.dazu('feskala', new THREE.PlaneGeometry(.024, .44), MX, NULL, -.0497);
  stelle(s, GX, GZ, .08, s => s12(s, false)); leiste(s, -.42, -.22, .26); leitung(s, 'schwarz', [[GX - .06, .03, GZ - .07], [GX - .08, .02, GZ - .1]], [[-.2, .004, .17], [-.42, .004, .06]], netzstecker(s, -.42, -.22), .0024);
  for (const [m, z] of [['rot', .02], ['blau', -.02]]) { const [x, y, Z] = s12stecker(s, m, GX, GZ, .08); s.zyl(m, .0048, .026, XM + SE.b / 2 + .022, .055, z, { ...quer, n: 16 }); leitung(s, m, [[x, y, Z], [x + .02, y + .03, Z - .005]], [[.24, .06 + z, .19 + z], [.27, .03 + z, .09 + z]], [[XM + SE.b / 2 + .034, .055, z], [XM + SE.b / 2 + .06, .053, z]]); }
}, schatten: [.45, .4], blick: .4 };

// ---------------------------------------------------------------- Versuch
const ARTEN = ['Resonanzkurve', 'Resonanzkatastrophe'];
export class Federerreger extends Messplatz {
  zieheKabel(dt) { this.stromAus(); return super.zieheKabel(dt); }
  titel = 'Federpendel am Schwingungserreger';
  get wissen() { return this.art ? '<li><b>Warum wächst der Ausschlag?</b> · Die Membran zieht jedes Mal im richtigen Augenblick ein wenig. So kommt bei jeder Schwingung Energie dazu.</li><li><b>Warum springt das Gewicht ab?</b> · Feder und Haken können nur ziehen. Ist der Ausschlag größer als die Dehnung im Ruhezustand, ist die Feder oben ganz entspannt. Das Gewicht fliegt kurz frei und springt vom Haken.</li><li><b>Resonanzkatastrophe</b> · So nennt man es, wenn ein Gegenstand durch Resonanz zerstört wird. Brücken und Hochhäuser bekommen deshalb Dämpfer.</li><li><b>Dämpfung hilft</b> · Mit der Pappscheibe geht bei jeder Schwingung mehr Energie an die Luft verloren. Der Ausschlag bleibt klein.</li>' : '<li><b>Aufbau</b> · Der Funktionsgenerator schiebt die Membran des Lautsprechers auf und ab. Über den Faden wird das obere Ende der Feder im selben Takt bewegt, aber höchstens zwei Millimeter.</li><li><b>Eigenfrequenz</b> · Lässt man das Gewicht einmal los, schwingt es von selbst mit <i>f</i>₀ = √(<i>D</i> / <i>m</i>) / (2 · π).</li><li><b>Einschwingen</b> · Nach jeder Änderung braucht das Pendel Zeit, bis der Ausschlag gleich bleibt. Ohne Pappscheibe dauert das fast eine Minute.</li><li><b>Phase</b> · Bei kleiner Frequenz bewegen sich Faden und Gewicht gemeinsam, weit oberhalb der Resonanz gegeneinander. Bei der Resonanz liegt das Gewicht eine Viertelschwingung zurück.</li>'; }
  constructor(app) {
    super(); const mein = t => t.modell === 'schwingerreger', einzeln = t => mein(t) || t.modell === 's12' || t.u?.includes('s12'); this.richteEin(app, { name: 'Federpendel mit Schwingungserreger und Funktionsgenerator S 12', kurz: 'Schwingungserreger', modell: 'federerregerplatz', mass: [1.1, 1.62, .62], stamm: ['A316', 2.86, 20.25], teile: mein, einzeln, leiste: [-.545, .027, -.22, -1] }); this.t.u = ['federresonanz', 's12']; this.beginne(); const P = () => this.app.geraeteplatz.passe(true);
    this.felder = [this.wahl('Versuch', 'art', ARTEN, i => { this.waehle(i); P(); }), tasten(knopf(() => this.q.ab ? 'Gewicht wieder anhängen' : this.an ? 'Generator ausschalten' : 'Generator einschalten', () => this.schalte(), true), knopf('Pendel anhalten', () => { this.ruhe(); Ton.riegel(); }, false, () => this.q.ab || abs(this.q.v) + abs(this.q.x) < .002)),
      { ...this.regler('Frequenz', 'f', .5, 4, .01, 'Hz', 2), sprung: .01 }, this.regler('Spannung am Lautsprecher', 'U', 0, 12, .5, 'V', 1),
      { ...this.wahl('Gewicht', 'im', FE.massen.map(m => zahl(m * 1000) + ' g'), i => { this.im = i; this.haenge(); }) }, { ...this.wahl('Feder', 'iF', FE.federn.map(F => F.D + ' N/m'), i => { this.iF = i; this.haenge(); }) }, this.wahl('Dämpfung', 'pappe', ['nur Luft', 'mit Pappscheibe'], i => { this.pappe = i; this.haenge(); }),
      tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 1) + ' s']] }, this.wahl('Zeit', 'raffer', ['normal', '4-mal schneller']), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Gewicht am Maßstab', 'Lautsprecher'], i => { this.nah = i; P(); }),
      { art: 'bild', name: 'Auswertung des Videos: Gewicht (gelb) und Membran, 20-fach vergrößert (weiß)', b: 340, h: 170, zeichne: (g, b, h) => { const e = max(4, this.zeit); diagramm(g, b, h, { x: [e - 4, e, 'Zeit in s'], y: [-16, 16, 'Höhe in cm'], rand: [40, 14, 14, 28], ny: 4, nx: 4 }, [{ farbe: '#f0f3f4', linie: true, dick: 1.2, punkte: this.spur.map(p => [p[0], p[2] * 2000]) }, { farbe: '#ffd05a', linie: true, punkte: this.spur.map(p => [p[0], p[1] * 100]) }]); } },
      tasten(knopf('Umkehrpunkte ablesen und eintragen', () => this.lies(), true, () => this.q.ab || this.q.hoch === null || this.q.tief === null), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerte', b: 340, h: 236, zeichne: (g, b, h) => tabelle(g, b, h, [['f / Hz', 40], ['U / V', 100], ['oben / cm', 168], ['unten / cm', 240], ['A / cm', 306]], this.liste.slice(-10).map(q => [zahl(q.f, 2), zahl(q.U, 1), zahl(q.o, 1), zahl(q.u, 1), zahl(q.A, 1)])), wenn: () => this.liste.length > 0 },
      { art: 'bild', name: 'Ausschlag über der Frequenz (gelb: nur Luft, blau: mit Pappscheibe)', b: 340, h: 210, zeichne: (g, b, h) => { const P = this.liste.filter(q => q.k === this.kenn), F = P.map(q => q.f), a = max(0, min(...F) - .2), e = max(...F) + .2; diagramm(g, b, h, { x: [a, e, 'f in Hz'], y: [0, max(2, ...P.map(q => q.A)) * 1.1, 'A in cm'], rand: [40, 14, 14, 28] }, [0, 1].map(i => ({ farbe: ['#ffd05a', '#7fc4ff'][i], punkte: P.filter(q => q.p === i).map(q => [q.f, q.A]) }))); }, wenn: () => this.liste.filter(q => q.k === this.kenn).length > 1 }];
  }
  get m() { return FE.massen[this.im]; } get F() { return FE.federn[this.iF]; } get kenn() { return this.im * 10 + this.iF; } get d() { return this.pappe ? FE.pappe : FE.luft; }
  beginne() { Object.assign(this, { art: 0, an: false, f: 1.2, U: 3, im: 2, iF: 2, pappe: 0, raffer: 0, nah: 0, liste: [], uhr: new Handuhr(), hand: false, zeiger: null }); this.ruhe(); }
  waehle(i) { this.art = i; this.an = false; this.pappe = 0; this.U = i ? 9 : 3; this.f = 1.2; this.haenge(); if (this.app?.geraeteplatz.geraet === this) this.app.geraeteplatz.neu?.(); }
  ruhe() { this.q = { x: 0, v: 0, ph: 0, frei: 0, ab: false, hoch: null, tief: null }; this.zeit = 0; this.spur = []; this.fall = null; this.nachfeder = 0; this.zeige(); }
  haenge() { const T = this.T; this.ruhe(); this.zeiger = null; if (T?.last) { for (const n of [...T.last.children]) if (n.isGroup) T.last.remove(n); this.W.gruppe(s => { last(s, this.m); if (this.pappe) scheibe(s); }, 0, 0, 0, T.last); T.federn.forEach((n, i) => { n.visible = i === this.iF; }); } this.zeige(); }
  schalte() { if (this.q.ab) { this.haenge(); this.an = false; Ton.riegel(); return; } this.an = !this.an; Ton.riegel(); this.app.unruhe(2000); }
  leer(an) { if (an) this.schalte(); }
  lies() { const { hoch: o, tief: u } = this.q, r = v => Math.round(v * 1000) / 10; this.zeiger = [o, u]; this.liste.push({ f: this.f, U: this.U, o: r(o), u: r(u), A: (r(o) - r(u)) / 2, p: this.pappe, k: this.kenn }); if (this.liste.length > 40) this.liste.shift(); Ton.riegel(); this.zeige(); }
  still() { this.an = false; } geschlossen() { super.geschlossen(); this.still(); } raeumeEin() { this.still(); super.raeumeEin(); }
  tipp() {
    const q = this.q, w = this.weiten, waechst = w.length > 2 && w.at(-1) - w.at(-3) > .0009; if (q.ab) return 'Das Gewicht ist vom Haken gesprungen! Bei welcher Frequenz und Spannung? Hänge es wieder an und versuche es mit der Pappscheibe.'; if (this.hand) return 'Loslassen!'; if (!this.an) return abs(q.v) > .02 ? 'Das Pendel schwingt frei. Stoppe 10 Schwingungen und berechne die Eigenfrequenz.' : 'Ziehe das Gewicht ein paar Zentimeter nach unten und lass es los. Stoppe 10 Schwingungen.';
    if (this.U < .5) return 'Erhöhe die Spannung am Lautsprecher.'; if (q.frei > 0) return 'Der Haken klappert schon. Gleich springt das Gewicht ab!'; if (this.art) return waechst ? 'Der Ausschlag wächst. Warte ab!' : 'Verändere die Frequenz langsam, bis der Ausschlag immer weiter wächst.'; return waechst ? 'Die Schwingung baut sich noch auf. Warte, bis der Ausschlag gleich bleibt.' : 'Bleibt der Ausschlag gleich? Dann lies die Umkehrpunkte ab. Schwankt er noch, warte etwas.';
  }
  get weiten() { return this.umkehr || (this.umkehr = []); }
  blick() { const w = this.t.ort.g, s = (x, y, z, a, b, breite, hoch, bis = 3.2) => ({ mitte: this.welt(x, y, z), w, a, b, breite, hoch, von: .25, bis }); return this.nah === 1 ? s(-.05, NULL + .01, 0, .05, .04, .26, .46, 1.8) : this.nah === 2 ? s(.05, .1, .06, .25, .5, .4, .26, 1.4) : s(-.06, .76, 0, .1, .03, .7, 1.6); }

  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.knopf = s12knoepfe(W, GX, GZ, .08); T.kegel = W.gruppe(membran, XM, 0, 0); T.federn = FE.federn.map(F => W.gruppe(s => s.dazu('fefeder', wendel(F.n), 0, 0, 0), XF, 1, 0)); T.oben = W.gruppe(s => oesen(s, 0, 1), XF, 1, 0); T.unten = W.gruppe(s => oesen(s, 0, -1), XF, 1, 0);
    const faden = () => W.gruppe(s => s.zyl('fefaden', .0007, 1, 0, .5, 0, { n: 6 }), 0, 0, 0); T.links = faden(); T.rechts = faden(); T.reiter = [0, 1].map(() => W.gruppe(reiter, MX + .008, NULL, -.046)); T.last = new THREE.Group(); g.add(T.last);
    this.ziehgriff(T.last, [.09, .13, .09], [0, .04, 0], () => 'Gewicht ziehen und loslassen', { entlang: [0, 1, 0], beginn: () => { this.ruhe(); this.hand = true; this.app.unruhe(1500); return 0; }, zieh: (weg, a) => { if (this.hand) { this.q.x = klemm(a + weg, -.16, min(.16, ruhedehnung(this.m, this.F) * .92)); this.zeige(); } }, lass: () => { this.hand = false; this.zeit = 0; this.spur = []; Ton.riegel(); }, wenn: () => !this.q.ab }, () => { this.hand = false; });
    this.griff(g, [.16, .08, .13], [GX, .04, GZ], () => this.an ? 'Funktionsgenerator ausschalten' : 'Funktionsgenerator einschalten', () => { this.an = !this.an; Ton.riegel(); }); this.haenge();
  }
  zeige() {
    const T = this.T; if (!T?.last) return; const { q, F, m } = this, H = hakenhoch(m), c = this.an ? FE.hub * this.U / 12 * sin(q.ph) : 0, ruheOben = NULL + H + OESE + block(F) + ruhedehnung(m, F), oben = ruheOben - c, L = q.ab ? block(F) + this.nachfeder : max(block(F), ruhedehnung(m, F) - c - q.x + block(F)); // Oberkante und Länge der Feder
    T.kegel.position.y = c; T.federn.forEach(n => { n.position.y = oben; n.scale.y = L; }); T.oben.position.y = oben; T.unten.position.y = oben - L; const f = (n, x, a, b) => { n.position.set(x, a, 0); n.scale.y = b - a; }; f(T.links, XF, oben + .012, RH); f(T.rechts, XM, SE.h + .008 + c, RH);
    if (this.fall) { T.last.position.set(this.fall.x, this.fall.y, 0); T.last.rotation.z = this.fall.w; } else { T.last.position.set(XF, NULL + q.x, 0); T.last.rotation.z = 0; } T.reiter.forEach((n, i) => { n.visible = true; n.position.y = NULL + (this.zeiger ? this.zeiger[i] : i ? -.2 : .2); });
    const klein = this.f < 1; T.knopf({ fein: klein ? this.f * 10 : this.f, bereich: klein ? 0 : 1, U: this.U });
  }
  aktualisiere(dt) {
    const e = min(dt, .06), n = this.raffer ? 4 : 1, q = this.q; this.uhr.schritt(e * n); let lebt = this.uhr.an || this.an; const k = [this.an, this.f, this.U].join(); if (k !== this.stand) { this.stand = k; this.zeige(); } if (this.hand) return true;
    if (this.fall) { const z = this.fall, r = .016; z.t += e; if (!z.liegt) { z.v -= FE.g * e; z.y += z.v * e; z.x = max(PAD[0] + .032, z.x - .12 * e); z.w = min(PI / 2 - .13, z.w + 2.2 * e); const boden = .022 + r; if (z.y < boden) { z.y = boden; if (abs(z.v) > .5) { z.v = -z.v * .22; Ton.aufprall(.35); } else z.liegt = true; } } else z.w += (PI / 2 - .13 - z.w) * min(1, e * 9); this.nachfeder = .03 * Math.exp(-2.4 * z.t) * abs(cos(17 * z.t)); if (this.an) q.ph += 2 * PI * this.f * e; this.zeige(); return this.an || z.t < 3; }
    const ruht = !this.an && abs(q.x) < 2e-4 && abs(q.v) < 2e-3; if (ruht) { if (q.x || q.v) { q.x = q.v = 0; this.zeige(); } return lebt; } const vorher = q.hoch, klack = treibe(q, e * n, { f: this.f, U: this.an ? this.U : 0, m: this.m, F: this.F, d: this.d }); if (klack) Ton.tick(); if (q.hoch !== vorher && q.tief !== null) { this.weiten.push(q.hoch - q.tief); if (this.umkehr.length > 8) this.umkehr.shift(); }
    this.zeit += e * n; this.spur.push([this.zeit, q.x, this.an ? FE.hub * this.U / 12 * sin(q.ph) : 0]); while (this.spur.length && this.spur[0][0] < this.zeit - 4.1) this.spur.shift(); if (q.ab) { this.fall = { x: XF, y: NULL + q.x, v: q.v, w: 0, t: 0 }; Ton.plopp?.(); } this.zeige(); return true;
  }
}
