// Messen mit dem Handy: Die gedruckten Halterungen aus Schrank A314-3 halten es auf dem Messwagen, am Faden oder auf
// einem Drehteller. Die Anzeige ist der App phyphox (RWTH Aachen) nachempfunden, die Messungen folgen ihren
// Mechanik-Experimenten: Beschleunigung mit und ohne g, Stoß, Federpendel, magnetisches Lineal, Fadenpendel,
// Zentripetalbeschleunigung.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { DREHTISCH, drehplatte, drehstopfen, quer, tief, bild, schrift, strich, ring, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { MO, motorbuchse, motorgehaeuse, motorfutter } from './drehmotor.js';
import { lage, doppelmuffe, stativfuss, messwagen, klotz400 } from './mechanikteile.js';
import { rundeck, stelle } from './laborgeraete.js';
import { diagramm } from './diagramm.js';
import { amStrom, kaltgeraet } from './lichtbank.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, asin, abs, sqrt, max, min, hypot, exp, sign, floor, round } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_handyversuche.mjs benutzt)
export const HV = { wagen: .7, roll: .004, start: -.42, puffer: [['Schraubenfeder', 250, .02], ['harte Feder', 900, .02], ['Schaumstoff', 500, .4]], anschlag: .384, federn: [['weich', 6], ['hart', 12]], erde: 48, magnet: 170, weite: .022, handy: [.155, .075], sensor: .028 };
// Wagen auf der Bahn; z = { x, v }, p = { m, w: Neigung, k, zeta: Puffer am rechten Ende, D: Härte einer der beiden Federn, daempf }; zurück kommt die Beschleunigung
export function fahre(z, dt, p) {
  const n = Math.ceil(dt / .0005), h = dt / n; let a = 0; for (let i = 0; i < n; i++) { let F = p.m * g0 * sin(p.w); const R = p.mu * p.m * g0 * cos(p.w); if (p.D) F -= 2 * p.D * z.x + p.daempf * p.m * z.v; for (const s of [1, -1]) { const q = s * z.x - (s > 0 ? HV.anschlag : .425); if (p.k && q > 0) F -= s * max(0, p.k * q + 2 * p.zeta * sqrt(p.k * p.m) * s * z.v); }
    if (abs(z.v) < 1e-3 && abs(F) <= R) { z.v = 0; return 0; } a = (F - R * sign(z.v || F)) / p.m; const v = z.v + a * h; z.v = v * z.v < 0 && abs(F) <= R ? 0 : v; z.x += z.v * h; } return a;
}
export const feld = (x, magnete) => HV.erde + magnete.reduce((s, m) => s + HV.magnet / (1 + ((x - m) / HV.weite) ** 2) ** 1.5, 0); // Betrag der Flussdichte in µT am Handy
export function pendle(z, dt, l) { // z = { w, o }: Winkel und Winkelgeschwindigkeit; das Handy ist kein Punkt, sein Trägheitsmoment zählt mit
  const J = l * l + (HV.handy[0] ** 2 + HV.handy[1] ** 2) / 12, n = Math.ceil(dt / .001), h = dt / n; for (let i = 0; i < n; i++) { z.o += (-g0 * l * sin(z.w) / J - .012 * z.o) * h; z.w += z.o * h; } return z;
}
export const flieh = (o, r) => o * o * (r + HV.sensor);                                    // Der Sensor sitzt nicht in der Mitte des Handys

// ---------------------------------------------------------------- Teile
const LB = 1.16, YB = .05, STUETZ = .5, WL = .066, DECK = .0432, MULDE = .0355;           // Bahn: Länge, Oberkante, Stützen; Messwagen: halbe Länge, Oberkante der Kappen, Mulde für Massestücke
const [EBENE, STOSS, FEDERN, LINEAL] = reihe(4), rausch = () => sqrt(-2 * Math.log(1 - Math.random())) * cos(2 * PI * Math.random());
neueMaterialien({
  hyalu: { color: '#c4c9cd', roughness: .32, metalness: .5 }, hyrille: { color: '#8f969c', roughness: .4, metalness: .5 }, hyblau: { color: '#3b3f9e', roughness: .6 }, hygruen: { color: '#66bf2c', roughness: .6 }, hygummi: { color: '#2f86b8', roughness: .7 }, hyhuelle: { color: '#141519', roughness: .55 }, hyglas: { color: '#07080a', roughness: .08 }, hymatte: { color: '#41474c', roughness: .95 }, hyschaum: { color: '#e9d36a', roughness: 1 },
  hyband: { map: () => leinwand(2320, 32, (g, b, h) => { g.fillStyle = '#eceff0'; g.fillRect(0, 0, b, h); for (let i = 0; i <= 116; i++) { g.fillStyle = '#16181b'; g.fillRect(i * 20 - 1, 0, 2, i % 5 ? 10 : 16); if (!(i % 5)) schrift(g, '' + i, i * 20, 24, 13, i % 10 ? '#16181b' : '#c4261c', 700); } }), roughness: .5 },
});
const [HL, HB] = HV.handy, HD = .0095;
const huelle = new THREE.ExtrudeGeometry(rundeck(HB + .004, HL + .004, .011), { depth: HD - .003, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, .0015), scheibe = new THREE.ShapeGeometry(rundeck(HB - .001, HL - .001, .009)).translate(0, 0, HD + .0003);
export function handy(s) { s.dazu('hyhuelle', huelle, 0, 0, 0).dazu('hyglas', scheibe, 0, 0, 0); s.kasten('hyhuelle', .0016, .024, .004, HB / 2 + .0034, .022, .005); } // steht in der x-y-Ebene, Bildschirm nach +z
const SX = HB - .006, SY = HL - .008, anzeige = () => leinwand(414, 882, () => {});         // Bildschirmfläche
const halter = (s, x, farbe = 'hyblau') => { s.kasten(farbe, .015, .012, .126, x, .006, 0); for (const v of seiten) s.kasten(farbe, .015, .012, .008, x, .017, v * .059); s.zyl('hyalu', .0095, .012, x, .016, .047, { n: 26 }).zyl('hyhuelle', .0055, .001, x, .0224, .047, { n: 20 }); };
const gummi = (s, z, y0, y1, w) => { for (const y of [y0, y1]) s.kasten('hygummi', w, .0016, .0026, 0, y, z); for (const v of seiten) s.kasten('hygummi', .0016, y1 - y0, .0026, v * w / 2, (y0 + y1) / 2, z); };
MODELLE.handyhalter = { baue: s => { halter(s, -.035, 'hygruen'); halter(s, .02, 'hyblau'); ring(s, 'hygummi', .02, .0012, .06, .0012, .02, PI / 2); }, schatten: [.4] };
const wagenbau = s => { messwagen(s, false); for (const v of seiten) ring(s, 'metall', .0042, .0009, v * (WL + .002), .024, 0); };
const traeger = s => { for (const v of seiten) halter(s, v * .046); for (const z of [-.05, .05]) gummi(s, z, -.0008, .0136, .109); }; // zwei gedruckte Halter, mit Gummibändern gesichert
const schiene = s => { s.kasten('hyalu', LB, .008, .125, 0, YB - .004, 0).kasten('hyalu', LB, .02, .03, 0, YB - .018, .04).kasten('hyalu', LB, .02, .03, 0, YB - .018, -.04); for (const z of [-.03, .03]) s.kasten('hyrille', LB, .0008, .01, 0, YB + .0002, z); bild(s, 'hyband', LB, .012, 0, YB + .0004, .0555, -PI / 2); for (const x of [-STUETZ, STUETZ]) s.kasten('hyhuelle', .03, .022, .13, x, .013, 0).zyl('hyhuelle', .012, .004, x, .002, .045, { n: 22 }).zyl('hyhuelle', .012, .004, x, .002, -.045, { n: 22 }); };
MODELLE.handybahnplatz = { baue: s => s.kasten('hymatte', 1.2, .002, .34, 0, .001, -.03), schatten: [.2] };
MODELLE.handypendelplatz = { baue: s => { stelle(s, 0, -.1, PI, s => stativfuss(s)); s.zyl('chrom', .0065, .94, 0, .5, -.1, { n: 26 }); doppelmuffe(s, 0, .9, -.1); s.zyl('chrom', .005, .15, 0, .9, -.02, { ...tief, n: 20 }).kasten('muffengrau', .016, .016, .014, 0, .9, .05); s.kasten('hymatte', .34, .002, .3, 0, .001, .02); }, schatten: [.3] };
const futterY = DREHTISCH.hoehe - DREHTISCH.dick - .014;
MODELLE.handytellerplatz = { schatten: [.3], baue: s => {
  // Motor an der Querstange. Das Spannfutter dreht sich mit der Holzplatte.
  lage(s, [0, futterY, 0], [], motorgehaeuse);
  const y = futterY + MO.rohr;
  s.kasten('anthrazit', .148, .014, .215, 0, .007, -.064)
    .zyl('schwarz', .018, .025, 0, .023, -.13)
    .zyl('chrom', .006, .188, 0, .105, -.13)
    .kasten('alu', .038, .036, .064, 0, y, -.115)
    .zyl('chrom', .004, .028, .025, y, -.115, quer)
    .zyl('schwarz', .012, .012, .041, y, -.115, { ...quer, n: 8 });
  // Netzgerät mit geripptem Gehäuse, Messwerk und Buchsen
  const x = -.321;
  s.kasten('schwarz', .202, .124, .182, x, .071, 0)
    .kasten('anthrazit', .196, .116, .004, x, .071, .091)
    .kasten('schwarz', .087, .055, .004, x - .042, .091, .094)
    .kasten('papier', .079, .047, .002, x - .042, .091, .097)
    .kasten('schwarz', .0014, .037, .001, x - .048, .09, .099, 0, 0, .32)
    .zyl('metall', .026, .004, x + .047, .088, .096, tief)
    .zyl('schwarz', .021, .023, x + .047, .088, .108, { ...tief, n: 26 });
  kaltgeraet(s, [x, .045, -.092]);
  for (const i of reihe(13)) {
    s.kasten('anthrazit', .114, .003, .005, x, .133, (i - 6) * .011);
    s.kasten('schwarz', .001, i % 3 ? .004 : .008, .001, x - .075 + .0055 * i, .105, .099);
  }
  for (const v of seiten) {
    for (const u of seiten) s.zyl('schwarz', .009, .01, x + .08 * u, .005, .07 * v);
    const m = v < 0 ? 'rot' : 'blau', [bx, by, bz] = motorbuchse(v < 0 ? 'plus' : 'minus');
    const a = x + .052 + v * .015;
    s.zyl(m, .006, .033, bx - .016, futterY + by, bz, quer)
      .zyl(m, .006, .028, a, .033, .107, tief)
      .rohr(m, [[a,.033,.12],[a,.024,.154],[a+.044,.005,.195+v*.011],
        [-.12,.004,.161+v*.015],[-.098,.023,.042+v*.012],[-.09,.064,bz],[bx-.032,futterY+by,bz]], .0025);
  }
} };


// ---------------------------------------------------------------- Gemeinsames: Aufnahme, Marken, Anzeige auf dem Handy
export class Handymessung extends Messplatz {
  verbinde() {} zieheKabel() { return false; }
  neu(an = false) { this.rec = { an, t: 0, p: [], takt: 0 }; this.m1 = this.m2 = 0; this.aktiv = 'm1'; this.zoom = 0; this.gemalt = -1; }
  nimm(dt, rate, wert) { const R = this.rec; if (!R.an) return; R.t += dt; if (R.t < R.takt) return; R.takt += 1 / rate; R.p.push([R.t, wert]); if (R.t > 20) this.halt(); }
  halt() { if (this.rec.an) { this.rec.an = false; Ton.riegel(); this.app.unruhe(300); } }
  get da() { return !this.rec.an && this.rec.p.length > 20; }
  bei(t) { const p = this.rec.p; let a = 0, b = p.length - 1; if (b < 0) return [0, 0]; while (b - a > 1) { const m = a + b >> 1; p[m][0] < t ? a = m : b = m; } return t - p[a][0] < p[b][0] - t ? p[a] : p[b]; }
  get zwischen() { const [a, b] = [min(this.m1, this.m2), max(this.m1, this.m2)], q = this.rec.p.filter(p => p[0] >= a && p[0] <= b), n = q.length; return { n, mittel: n ? q.reduce((s, p) => s + p[1], 0) / n : 0, dt: b - a, flaeche: q.reduce((s, p, i) => i ? s + (p[0] - q[i - 1][0]) * (p[1] + q[i - 1][1]) / 2 : 0, 0) }; }
  fenster() { const ende = max(this.rec.t, 1), w = this.rec.an || !this.zoom ? ende : min(ende, [0, 2, .4][this.zoom]), ab = w >= ende ? 0 : klemm(this[this.aktiv] - w / 2, 0, ende - w); return [ab, ab + w]; }
  // Bildschirm im Querformat des Bedienfelds und, schmaler, auf dem Handy selbst
  grafik(g, b, h, f, marken = true) {
    const [a, e] = this.fenster(), q = this.rec.p.filter(p => p[0] >= a - .02 && p[0] <= e + .02), { achse, still } = this.groesse; let u = Infinity, o = -Infinity; for (const [, y] of q) { u = min(u, y); o = max(o, y); } if (u > o) { u = -still; o = still; } if (o - u < still) { const m = (o + u) / 2; u = m - still / 2; o = m + still / 2; } const r = (o - u) * .08; u -= r; o += r;
    const D = diagramm(g, b, h, { x: [a, e, 't in s'], y: [u, o, achse], grund: '#24262b', rand: [42, 18, 10, 28], f, nx: b / f > 250 ? 7 : 4 }, [{ farbe: '#ff8a2b', linie: true, dick: 1.4, punkte: q }]); this.xBei = p => D.xBei(p); if (!marken || !this.da) return;
    for (const [k, n, c] of [['m1', '1', '#ffd86a'], ['m2', '2', '#7fd0ff']]) { const [t, y] = this.bei(this[k]); if (t < a || t > e) continue; g.strokeStyle = c; g.lineWidth = 1.5 * f; strich(g, D.X(t), D.O, D.X(t), D.O + D.H); g.fillStyle = c; g.beginPath(); g.arc(D.X(t), D.Y(y), 4 * f, 0, 7); g.fill(); g.fillRect(D.X(t) - 7 * f, D.O - 14 * f, 14 * f, 13 * f); schrift(g, n, D.X(t), D.O - 7 * f, 11 * f, '#15171a', 800); }
  }
  male(tex) {
    const g = tex.image.getContext('2d'), { width: b, height: h } = tex.image; g.fillStyle = '#1b1d21'; g.fillRect(0, 0, b, h); g.fillStyle = '#e8762a'; g.fillRect(0, 34, b, 66); schrift(g, this.groesse.titel, 22, 68, 27, '#ffffff', 700, 'left'); schrift(g, '12:04', 24, 17, 19, '#c9ced4', 600, 'left'); g.fillStyle = '#c9ced4'; g.fillRect(b - 52, 10, 28, 14); g.save(); g.translate(8, 124); g.beginPath(); g.rect(0, 0, b - 16, 430); g.clip(); this.grafik(g, b - 16, 430, 1.6, false); g.restore(); const l = this.rec.p.at(-1); schrift(g, l ? zahl(this.letzter(l), 2) : '–', b / 2, 632, 64, '#ffffff', 700); schrift(g, this.groesse.einheit, b / 2, 692, 28, '#9aa4ac', 500); g.fillStyle = '#e8762a'; if (this.rec.an) { g.fillRect(b / 2 - 26, 768, 18, 54); g.fillRect(b / 2 + 8, 768, 18, 54); } else { g.beginPath(); g.moveTo(b / 2 - 22, 766); g.lineTo(b / 2 + 30, 795); g.lineTo(b / 2 - 22, 824); g.fill(); } tex.needsUpdate = true;
  }
  letzter(p) { return p[1]; }
  bildschirm(W, ziel) { this.tex ||= anzeige(); const m = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }), n = W.eben(new THREE.PlaneGeometry(SX, SY), m, 0, 0, HD + .0009, ziel); this.gemalt = -1; return n; }
  frisch() { const k = this.rec.an ? floor(this.rec.t * 8) : 1e6 + this.rec.p.length; if (this.tex && k !== this.gemalt) { this.gemalt = k; this.male(this.tex); } }
  auswertung(mehr = []) { // Felder unter der Aufnahme
    const da = f => ({ ...f, wenn: () => this.da && (!f.wenn || f.wenn()) }), w = k => () => { const [t, y] = this.bei(this[k]); return zahl(t, 3) + ' s · ' + zahl(y, 2) + ' ' + this.groesse.einheit; }, setze = v => { this[this.aktiv] = klemm(v, 0, this.rec.t); };
    return [{ art: 'bild', name: 'Anzeige des Handys, auf den Rechner übertragen', b: 340, h: 200, zeichne: (g, b, h) => this.grafik(g, b, h, 1), klick: x => { if (this.da) setze(this.xBei(x)); } }, da({ art: 'wahl', name: 'Klick ins Diagramm setzt', werte: ['Marke 1', 'Marke 2'], lies: () => +(this.aktiv === 'm2'), stelle: i => { this.aktiv = i ? 'm2' : 'm1'; } }), da(this.wahl('Ausschnitt um diese Marke', 'zoom', ['alles', '2 s', '0,4 s'])), da({ art: 'regler', name: 'Marke fein verschieben', min: 0, max: 20, stufe: .005, lies: () => this[this.aktiv], stelle: setze, text: v => zahl(v, 3) + ' s' }), da({ art: 'werte', liste: [['Marke 1', w('m1')], ['Marke 2', w('m2')], ['Zeitabstand', () => zahl(this.zwischen.dt, 3) + ' s']] }), ...mehr.map(da)];
  }
}

// ---------------------------------------------------------------- Wagen auf der Bahn
export class Handybahn extends Handymessung {
  titel = 'Handy auf dem Messwagen';
  wissen = '<li><b>Schiefe Ebene</b> · Miss die Beschleunigung ohne g und vergleiche sie mit g mal Sinus des Neigungswinkels. Schalte dann auf „mit g“ um: Warum zeigt der Sensor beim Rollen fast nichts an, obwohl der Wagen schneller wird?</li><li><b>Stoß</b> · Die Fläche unter der Kurve ist die Änderung der Geschwindigkeit. Ist sie bei hartem und bei weichem Puffer gleich? Was ändert sich stattdessen?</li><li><b>Federn</b> · Miss die Zeit für mehrere Schwingungen. Welche Masse hat der Wagen mit Handy, wenn du die Federhärte kennst?</li><li><b>Magnetlineal</b> · Jeder Stabmagnet erzeugt beim Vorbeifahren eine Spitze. Weg zwischen zwei Magneten durch Zeit zwischen zwei Spitzen ergibt die Geschwindigkeit.</li><li>Die Bahn, die Federhärten und die Feldstärken sind angenommene Werte. Messwagen, Halterung und Handy wiegen hier zusammen 700 g, jedes Massestück 400 g.</li>';
  constructor(app) {
    super(); const mein = t => /^Handyhalterungen/.test(t.n); this.richteEin(app, { name: 'Messwagen mit Handy auf der Bahn', kurz: 'Handy auf dem Wagen', modell: 'handybahnplatz', mass: [1.2, .2, .34], stamm: ['A314', 5.25, 3.15], teile: mein, einzeln: t => mein(t) || t.kiste && t.modell === 'm_wagen' && t.n.endsWith('· Nr. 1'), leiste: [0, 0, 0] }); this.t.u = ['handyhalter']; this.beginne(); const nur = (f, ...a) => ({ ...f, wenn: () => a.includes(this.art) && (!f.wenn || f.wenn()) }), ein = (text, zeile, geht = () => this.zwischen.dt > .02) => tasten(knopf(text, () => { const l = this.liste[this.art]; l.push(zeile()); if (l.length > 8) l.shift(); Ton.riegel(); }, false, () => !geht()), knopf('Tabelle leeren', () => { this.liste[this.art] = []; }, false, () => !this.liste[this.art].length));
    const tab = (i, kopf, h = 196) => nur({ art: 'bild', name: 'Messwerttabelle ' + i, b: 340, h, zeichne: (g, b, h) => tabelle(g, b, h, kopf, this.liste[i]), wenn: () => this.liste[i].length > 0 }, i);
    this.felder = [
      this.wahl('Versuch', 'art', ['Schiefe Ebene', 'Stoß', 'Federn', 'Magnetlineal'], i => this.wechsle(i)),
      nur({ ...this.regler('Linkes Ende anheben (Stützen 1 m auseinander)', 'hoch', 1, 6, 1, 'cm', 0, v => { this.hoch = v; this.zurueck(); }), fest: () => this.rec.an }, EBENE), nur({ ...this.wahl('Sensor', 'mitg', ['Beschleunigung ohne g', 'mit g'], i => { this.mitg = i; this.neu(); }), fest: () => this.rec.an }, EBENE),
      nur({ ...this.regler('Schubs', 'v0', .2, .8, .1, 'm/s', 1), fest: () => this.rec.an }, STOSS, LINEAL), nur({ ...this.wahl('Am rechten Ende', 'puffer', HV.puffer.map(p => p[0]), i => { this.puffer = i; this.zurueck(); }), fest: () => this.rec.an }, STOSS), nur({ ...this.wahl('Federn links und rechts', 'feder', HV.federn.map(f => `${f[0]}, ${f[1]} N/m`), i => { this.feder = i; this.zurueck(); }), fest: () => this.rec.an }, FEDERN), nur({ ...this.regler('Auslenkung', 'aus', 4, 14, 1, 'cm', 0, v => { this.aus = v; this.zurueck(); }), fest: () => this.rec.an }, FEDERN),
      nur({ ...this.regler('Abstand der Magnete', 'dm', 6, 12, 1, 'cm'), fest: () => this.rec.an }, LINEAL), nur({ ...this.regler('Linkes Ende anheben', 'schraeg', 0, 3, 1, 'cm', 0, v => { this.schraeg = v; this.zurueck(); }), fest: () => this.rec.an }, LINEAL), nur({ ...this.regler('Massestücke im Wagen', 'mz', 0, 800, 400, 'g', 0, v => { this.mz = v; this.zurueck(); }), fest: () => this.rec.an }, EBENE, STOSS, FEDERN),
      tasten(knopf(() => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen und starten', () => this.los(), true), knopf('Wagen zurückholen', () => this.zurueck(), false, () => this.rec.an)),
      ...this.auswertung([nur({ art: 'werte', liste: [['Mittelwert zwischen den Marken', () => zahl(this.zwischen.mittel, 2) + ' m/s²']] }, EBENE), nur({ art: 'werte', liste: [['Fläche zwischen den Marken', () => zahl(this.zwischen.flaeche, 2) + ' m/s']] }, STOSS),
        nur(ein('Mittelwert eintragen', () => [zahl(this.hoch), zahl(700 + this.mz), this.mitg ? 'mit g' : 'ohne g', zahl(this.zwischen.mittel, 2)]), EBENE), nur(ein('Fläche eintragen', () => [HV.puffer[this.puffer][0], zahl(700 + this.mz), zahl(this.zwischen.dt, 2), zahl(this.zwischen.flaeche, 2)]), STOSS), nur(ein('Zeitabstand eintragen', () => [HV.federn[this.feder][0], zahl(700 + this.mz), zahl(this.aus), zahl(this.zwischen.dt, 2)]), FEDERN), nur(ein('Zeit der gewählten Marke eintragen', () => { const n = this.liste[LINEAL].length; return ['' + (n + 1), zahl(n * this.dm), zahl(this.bei(this[this.aktiv])[0], 2)]; }, () => this.liste[LINEAL].length < 6), LINEAL)]),
      tab(EBENE, [['Höhe / cm', 48], ['Masse / g', 128], ['Sensor', 206], ['a / (m/s²)', 288]]), tab(STOSS, [['Puffer', 58], ['m / g', 142], ['Dauer / s', 210], ['Fläche / (m/s)', 290]]), tab(FEDERN, [['Federn', 44], ['m / g', 118], ['Auslenk. / cm', 200], ['Abstand / s', 290]]), tab(LINEAL, [['Magnet', 60], ['Weg / cm', 170], ['t / s', 280]]),
      nur({ art: 'bild', name: 's-t-Diagramm', b: 340, h: 170, zeichne: (g, b, h) => { const l = this.liste[LINEAL].map(z => [+z[2].replace(',', '.'), +z[1].replace(',', '.')]); diagramm(g, b, h, { x: [0, max(1, ...l.map(p => p[0])) * 1.1, 't in s'], y: [0, 5 * this.dm * 1.1, 's in cm'], rand: [38, 18, 14, 28] }, [{ farbe: '#ffd86a', punkte: l }]); }, wenn: () => this.liste[LINEAL].length > 1 }, LINEAL),
    ];
  }
  beginne() { Object.assign(this, { art: EBENE, hoch: 3, mitg: 0, v0: .5, puffer: 0, feder: 0, aus: 10, dm: 10, schraeg: 0, mz: 0, liste: [[], [], [], []], z: { x: HV.start, v: 0 }, a: 0 }); this.zurueck(); }
  get groesse() { return this.art === LINEAL ? { titel: 'Magnetfeld', achse: 'B in µT', einheit: 'µT', still: 30 } : { titel: this.art === EBENE && this.mitg ? 'Beschleunigung mit g' : 'Beschleunigung ohne g', achse: 'a in m/s²', einheit: 'm/s²', still: 1 }; }
  get winkel() { return this.art === EBENE ? asin(this.hoch / 100) : this.art === LINEAL ? asin(this.schraeg / 100) : 0; }
  get magnete() { return reihe(6).map(i => (i - 2.5) * this.dm / 100 + .03); }
  get werte() { const p = { m: HV.wagen + this.mz / 1000, w: this.winkel, mu: HV.roll, k: 0, zeta: 0, D: 0, daempf: 0 }; if (this.art === FEDERN) { p.D = HV.federn[this.feder][1]; p.daempf = .09; p.mu = .0004; } else { const [, k, z] = HV.puffer[this.art === STOSS ? this.puffer : 0]; p.k = k; p.zeta = z; } if (this.art === LINEAL) { p.m = HV.wagen; } return p; }
  wechsle(i) { this.art = i; this.zurueck(); if (this.app.geraeteplatz.geraet === this) this.app.geraeteplatz.passe(true); this.app.unruhe(1500); }
  zurueck() { this.neu(); this.haelt = true; this.z = { x: this.art === FEDERN ? -this.aus / 100 : HV.start, v: 0 }; this.a = 0; }
  los() { if (this.rec.an) { this.halt(); return; } this.zurueck(); this.neu(true); Ton.riegel(); }
  leer(an) { if (an) this.los(); }
  tipp() {
    if (this.rec.an) return this.haelt ? 'Die Aufnahme läuft. Gleich wird der Wagen losgelassen.' : this.art === FEDERN ? 'Lass den Wagen einige Male schwingen und stoppe dann die Aufnahme.' : 'Die Aufnahme läuft.'; if (!this.da) return ['Hebe das linke Ende der Bahn etwas an und lass den Wagen rollen.', 'Der Wagen bekommt einen Schubs und trifft rechts auf den Puffer.', 'Ziehe den Wagen mit der Maus zur Seite und lass los. Er schwingt dann zwischen zwei Federn.', 'Der Wagen fährt an sechs Stabmagneten vorbei, die alle gleich weit voneinander entfernt sind.'][this.art];
    if (!this.m1 && !this.m2) return ['Setze Marke 1 und Marke 2 in das ruhige Stück der Fahrt, bevor der Wagen anstößt.', 'Setze die Marken knapp vor und knapp hinter die Spitze. Dazwischen steht die Fläche.', 'Setze Marke 1 auf ein Maximum und Marke 2 auf ein späteres. Zähle die Schwingungen dazwischen.', 'Setze eine Marke auf die erste Spitze und trage ihre Zeit ein. Danach kommt die nächste.'][this.art]; return ['Trage den Mittelwert ein und wiederhole die Fahrt mit einer anderen Höhe.', 'Wiederhole den Stoß mit einem anderen Puffer und vergleiche Dauer, Höhe und Fläche.', 'Teile den Zeitabstand durch die Zahl der Schwingungen.', 'Liegen die Punkte im Diagramm auf einer Geraden?'][this.art];
  }
  blick() { return { mitte: this.welt(0, .1, -.02), w: this.t.ort.g, a: .0, b: .5, breite: 1.24, hoch: .5, von: .5, bis: 2.2 }; }
  // Was der Sensor in Fahrtrichtung anzeigt. Mit g misst er, was ihn hält oder schiebt, ohne g die wirkliche Beschleunigung
  get sensor() { const still = this.haelt || abs(this.z.v) < 1e-3; if (this.art === LINEAL) return feld(this.z.x, this.magnete) + rausch() * .8; return (still && this.art !== FEDERN ? 0 : this.a) - (this.art === EBENE && this.mitg ? g0 * sin(this.winkel) : 0) + rausch() * (still ? .015 : .05 + .1 * abs(this.z.v)); }

  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x, y, z, ziel = g) => { const G = new THREE.Group(); G.position.set(x, y, z); ziel.add(G); return G; }; T.bahn = leer(STUETZ, .002, 0); const B = leer(-STUETZ, 0, 0, T.bahn); W.gruppe(schiene, 0, 0, 0, B); T.klotz = W.gruppe(s => s.kasten('leiste', .06, 1, .15, 0, .5, 0), -STUETZ, .002, 0);
    T.wagen = leer(0, YB, 0, B); W.gruppe(wagenbau, 0, 0, 0, T.wagen); T.auf = leer(0, DECK, 0, T.wagen); W.gruppe(traeger, 0, 0, 0, T.auf); const H = leer(0, .0003, 0, T.auf); H.rotation.x = -PI / 2; W.gruppe(handy, 0, 0, 0, H); this.bildschirm(W, H); T.last = reihe(2).map(i => W.gruppe(klotz400, 0, MULDE + i * .0119, 0, T.wagen));
    const wendel = (n, r, d) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(reihe(n * 12 + 1).map(i => new THREE.Vector3(i / (n * 12), r * cos(i / 6 * PI), r * sin(i / 6 * PI)))), n * 10, d, 5); T.feder = seiten.map(() => { const G = leer(0, YB + .024, 0, B); W.gruppe(s => s.dazu('metall', wendel(38, .0065, .0006), 0, 0, 0), 0, 0, 0, G); return G; });
    T.pfosten = W.gruppe(s => { for (const v of seiten) s.kasten('hyhuelle', .016, .044, .06, v * .562, YB + .022, 0); }, 0, 0, 0, B); T.puffer = [s => s.dazu('metall', wendel(9, .014, .0011), 0, 0, 0), s => s.dazu('chrom', wendel(7, .014, .0022), 0, 0, 0), s => s.kasten('hyschaum', 1, .036, .05, .5, 0, 0)].map(f => { const G = leer(.45, YB + .02, 0, B); W.gruppe(f, 0, 0, 0, G); return G; });
    T.magnet = reihe(6).map(() => W.gruppe(s => { s.kasten('leiste', .03, YB + .024, .03, 0, (YB + .024) / 2, -.155).kasten('rot', .013, .01, .05, 0, YB + .029, -.115).kasten('gruen', .013, .01, .05, 0, YB + .029, -.165); }, 0, 0, 0, B)); this.griff(T.wagen, [.24, .07, .17], [0, .03, 0], () => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen und starten', () => this.los());
    this.ziehgriff(T.wagen, [.25, .075, .18], [0, .03, 0], () => 'Wagen auslenken und loslassen', { wenn: () => this.art === FEDERN && !this.rec.an, entlang: [-1, 0, 0], beginn: () => { if (!this.haelt) this.zurueck(); return this.aus; }, zieh: (d, a) => { this.aus = klemm(Math.round(a + d * 100), 4, 14); this.z.x = -this.aus / 100; }, lass: () => this.los() }, () => this.los()); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const w = this.winkel, a = this.art, x = this.z.x, an = (n, v) => { n.visible = !!v; }; T.bahn.rotation.z = -w; an(T.klotz, w > 0); T.klotz.scale.y = max(.001, 2 * STUETZ * sin(w)); T.wagen.position.x = x; T.last.forEach((n, i) => an(n, a !== LINEAL && i < this.mz / 400)); T.auf.position.y = a === LINEAL || !this.mz ? DECK : max(DECK, MULDE + .0119 * this.mz / 400 + .0004); T.feder.forEach((n, i) => { an(n, a === FEDERN); const p = seiten[i] * .556, e = x + seiten[i] * WL; n.position.x = min(p, e); n.scale.x = abs(p - e); });
    const art = a === STOSS ? this.puffer : 0, kopf = .45; T.puffer.forEach((n, i) => { an(n, a !== FEDERN && i === art); n.position.x = max(kopf, x + WL); n.scale.x = .556 - n.position.x; }); this.magnete.forEach((m, i) => { an(T.magnet[i], a === LINEAL); T.magnet[i].position.x = m; }); this.frisch();
  }
  aktualisiere(dt) {
    const rate = this.art === LINEAL ? 100 : 200, h = 1 / rate; this.uebrig = (this.uebrig || 0) + dt; while (this.uebrig >= h) { this.uebrig -= h; if (this.rec.an && this.haelt && this.rec.t > .6) { this.haelt = false; if (this.art === STOSS || this.art === LINEAL) this.z.v = this.v0; } if (!this.haelt) this.a = fahre(this.z, h, this.werte); this.nimm(h, rate, this.rec.an ? this.sensor : 0); }
    if (this.rec.an && !this.haelt && this.art !== FEDERN && (abs(this.z.v) < 2e-3 && this.rec.t > 1.2 || this.rec.t > (this.art === EBENE ? 1.6 + sqrt(1.6 / (g0 * sin(this.winkel) || 1)) : 99) || this.z.v < 0 && (this.art === LINEAL || this.art === STOSS && this.z.x < .1))) this.halt(); if (this.art === FEDERN && this.rec.t > 18) this.halt(); const s = this.z.v; if (this.vorher > .05 && s <= 0 && this.art !== FEDERN) Ton.plopp(.6); this.vorher = s; this.zeige(); return !this.haelt && (abs(s) > 1e-3) || this.rec.an;
  }
}

// ---------------------------------------------------------------- Handy als Pendel
export class Handypendel extends Handymessung {
  titel = 'Handy als Pendel';
  groesse = { titel: 'Gyroskop', achse: 'ω in 1/s', einheit: '1/s', still: .4 };
  wissen = '<li><b>Schwingungsdauer</b> · Von einem Maximum bis zum nächsten vergeht genau eine Schwingung. Genauer wird es, wenn du über zehn Schwingungen misst.</li><li><b>Ortsfaktor</b> · Trage T² über der Fadenlänge auf. Was sagt die Steigung?</li><li><b>Auslenkung</b> · Vergleiche 5° mit 40°. Bleibt die Schwingungsdauer gleich?</li><li><b>Kein Punkt</b> · Das Handy ist ausgedehnt. Bei kurzen Fäden dauert die Schwingung deshalb etwas länger als beim Fadenpendel.</li><li>Das Gyroskop misst die Winkelgeschwindigkeit. Sie ist unten am größten und in den Umkehrpunkten null.</li>';
  constructor(app) {
    super(); this.richteEin(app, { name: 'Pendel mit Handy', kurz: 'Handypendel', modell: 'handypendelplatz', mass: [.4, .95, .52], stamm: ['A314', 5.25, 1.95], teile: () => false, einzeln: t => /^Handyhalterungen/.test(t.n), leiste: [0, 0, 0] }); this.t.u = ['handyhalter']; this.beginne(); const fest = () => this.rec.an;
    this.felder = [
      { ...this.regler('Fadenlänge bis zur Handymitte', 'l', 20, 70, 5, 'cm', 0, v => { this.l = v; this.zurueck(); }), fest }, { ...this.regler('Auslenkung', 'aus', 5, 40, 1, '°', 0, v => { this.aus = v; this.zurueck(); }), sprung: 5, fest }, tasten(knopf(() => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen und loslassen', () => this.los(), true), knopf('Handy anhalten', () => this.zurueck(), false, fest)),
      ...this.auswertung([tasten(knopf('Zeitabstand eintragen', () => { this.liste.push([zahl(this.l), zahl(this.aus), zahl(this.zwischen.dt, 2)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, false, () => this.zwischen.dt < .1), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length))]), { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Länge / cm', 62], ['Auslenkung / °', 170], ['Abstand / s', 282]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { l: 50, aus: 10, liste: [] }); this.zurueck(); }
  zurueck() { this.neu(); this.haelt = true; this.z = { w: this.aus * PI / 180, o: 0 }; }
  los() { if (this.rec.an) { this.halt(); return; } this.zurueck(); this.neu(true); Ton.riegel(); }
  leer(an) { if (an) this.los(); }
  tipp() { return this.rec.an ? this.haelt ? 'Die Aufnahme läuft. Gleich wird das Handy losgelassen.' : 'Lass das Handy einige Male schwingen und stoppe dann.' : !this.da ? 'Stelle die Fadenlänge ein, ziehe das Handy mit der Maus zur Seite und lass los. Dann läuft auch die Aufnahme.' : !this.m2 ? 'Setze Marke 1 auf ein Maximum und Marke 2 auf ein späteres. Zähle die Schwingungen dazwischen.' : 'Trage den Abstand ein. Teile ihn durch die Zahl der Schwingungen und ändere dann die Fadenlänge.'; }
  blick() { return { mitte: this.welt(0, .5, .02), w: this.t.ort.g, a: .12, b: .05, breite: .8, hoch: 1.0, von: .6, bis: 2.4 }; }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.arm = new THREE.Group(); T.arm.position.set(0, .892, .05); g.add(T.arm); T.handy = new THREE.Group(); T.arm.add(T.handy); W.gruppe(handy, 0, 0, 0, T.handy); this.bildschirm(W, T.handy);
    W.gruppe(s => { s.kasten('hyblau', .1, .014, .02, 0, .074, .004).kasten('hyblau', .1, .012, .004, 0, .062, -.0035).kasten('hyblau', .1, .02, .016, 0, -.074, .002); for (const v of seiten) s.kasten('hyblau', .008, .15, .008, v * .047, 0, .002).zyl('hyalu', .0045, .01, v * .042, .084, .004, { n: 16 }); }, 0, 0, 0, T.handy); for (const y of [-.04, .045]) W.gruppe(s => { for (const z of [-.002, .0115]) s.kasten('hygummi', .106, .0026, .0014, 0, y, z); for (const v of seiten) s.kasten('hygummi', .0014, .0026, .014, v * .053, y, .005); }, 0, 0, 0, T.handy);
    T.faden = seiten.map(() => W.gruppe(s => s.kasten('schnurweiss', .0012, 1, .0012, 0, -.5, 0), 0, 0, .004, T.arm)); this.griff(T.handy, [.13, .2, .06], [0, 0, 0], () => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen und loslassen', () => this.los());
    this.ziehgriff(T.handy, [.135, .205, .065], [0, 0, 0], () => 'Handy zur Seite ziehen und loslassen', { wenn: () => !this.rec.an, beginn: () => { if (!this.haelt) this.zurueck(); }, zieh: ([x, y]) => { this.aus = klemm(Math.round(Math.atan2(x, max(.05, .892 - y)) * 180 / PI), 5, 40); this.z = { w: this.aus * PI / 180, o: 0 }; }, lass: () => this.los() }, () => this.los()); this.zeige();
  }
  zeige() { const T = this.T; if (!T) return; const l = this.l / 100; T.arm.rotation.z = this.z.w; T.handy.position.y = -l; T.faden.forEach((n, i) => { const x = seiten[i] * .042, y = l - .088; n.rotation.z = Math.atan2(x, y); n.scale.y = hypot(x, y); }); this.frisch(); }
  aktualisiere(dt) { this.uebrig = (this.uebrig || 0) + dt; while (this.uebrig >= .01) { this.uebrig -= .01; if (this.rec.an && this.haelt && this.rec.t > .5) this.haelt = false; if (!this.haelt) pendle(this.z, .01, this.l / 100); this.nimm(.01, 100, this.z.o + rausch() * .012); } this.zeige(); return !this.haelt || this.rec.an; }
}

// ---------------------------------------------------------------- Handy auf dem Drehteller
const TELLERNETZ = [-.321, .045, -.092, 0];
export class Handyteller extends amStrom(Handymessung, TELLERNETZ) {
  titel = 'Handy auf dem Drehteller';
  wissen = '<li><b>Doppelt so schnell</b> · Lies die Beschleunigung bei einer Winkelgeschwindigkeit und bei der doppelten ab. Um welchen Faktor wächst sie?</li><li><b>Über ω² auftragen</b> · Jetzt liegen die Punkte auf einer Geraden. Ihre Steigung ist ein Radius.</li><li><b>Wo sitzt der Sensor?</b> · Vergleiche den Radius aus der Steigung mit dem eingestellten Abstand der Handymitte. Der Unterschied verrät, wo der Beschleunigungssensor im Handy steckt.</li><li>Der Teller läuft nach dem Andrehen langsam aus. Dabei nimmt das Handy von selbst viele Wertepaare auf.</li>';
  groesse = { titel: 'Zentripetalbeschleunigung', achse: 'a in m/s²', einheit: 'm/s²', still: 1 };
  constructor(app) {
    super(); this.richteEin(app, { name: 'Drehteller mit Handy', kurz: 'Handy-Drehteller', modell: 'handytellerplatz', mass: [.86, .32, .48], stamm: ['A314', 6.56, 1.95], teile: () => false, einzeln: t => /^Handyhalterungen/.test(t.n), leiste: [0, 0, 0] }); this.t.stellmass = this.t.mass.clone(); this.t.u = ['handyhalter']; this.beginne();
    this.felder = [
      this.wahl('Blick', 'nah', ['Aufbau', 'Handy'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { ...this.regler('Abstand Handymitte bis Drehachse', 'r', 4, 12, 2, 'cm', 0, v => { this.r = v; this.zurueck(); }), fest: () => this.rec.an }, { ...this.regler('Andrehen auf', 'soll', 4, 12, 1, '1/s'), fest: () => this.rec.an }, tasten(knopf(() => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen und andrehen', () => this.los(), true), knopf('Teller anhalten', () => { this.halt(); this.o = 0; this.schub = 0; }, false, () => this.o < .05)),
      this.wahl('Rechtsachse', 'quadrat', ['ω', 'ω²'], i => { this.quadrat = i; this.gemalt = -1; }), { art: 'bild', name: 'Anzeige des Handys, auf den Rechner übertragen', b: 340, h: 220, zeichne: (g, b, h) => this.grafik(g, b, h, 1), klick: (x, y) => { if (!this.rec.an && this.rec.p.length) this.waehle(x, y); } }, { art: 'werte', liste: [['gewählter Punkt', () => this.punkt ? zahl(this.punkt[0], 2) + ' 1/s · ' + zahl(this.punkt[1], 2) + ' m/s²' : '–']], wenn: () => !!this.punkt },
      { ...tasten(knopf('Punkt eintragen', () => { this.liste.push([zahl(this.r), zahl(this.punkt[0], 2), zahl(this.punkt[1], 2)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, false, () => !this.punkt), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)) }, { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Abstand / cm', 62], ['ω / (1/s)', 168], ['a / (m/s²)', 278]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { nah: 0, r: 8, soll: 10, quadrat: 0, liste: [], w: .5 }); this.zurueck(); }
  zurueck() { this.neu(); this.o = 0; this.schub = 0; this.punkt = null; }
  // Ohne Strom dreht der Motor den Teller nicht an.
  stromAus() { if (this.strom || !this.schub) return false; this.schub = 0; this.app.melde('Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.', 4500); return true; }
  los() { if (this.rec.an) { this.halt(); return; } this.neu(true); this.punkt = null; this.schub = 1; Ton.riegel(); }
  leer(an) { if (an) this.los(); }
  tipp() { return this.rec.an ? this.schub ? 'Der Experimentiermotor beschleunigt den Holzteller.' : 'Der Teller läuft aus. Jeder Punkt gehört zu einer anderen Winkelgeschwindigkeit.' : !this.rec.p.length ? 'Stelle den Abstand ein. Der Experimentiermotor dreht den Holzteller an.' : !this.punkt ? 'Klicke auf einen Punkt im Diagramm und lies das Wertepaar ab.' : this.quadrat ? 'Bestimme die Steigung der Geraden und vergleiche sie mit dem eingestellten Abstand.' : 'Schalte die Rechtsachse auf ω² um. Was ändert sich?'; }
  blick() {
    const w = this.t.ort.g;
    return this.nah ? { mitte: this.welt(0, DREHTISCH.hoehe, 0), w, a: 0, b: 1.49, breite: .49, hoch: .46, von: .3, bis: 1.6 }
      : { mitte: this.welt(-.102, .164, 0), w, a: -.09, b: .50, breite: .88, hoch: .63, von: .43, bis: 1.6 };
  }
  grafik(g, b, h, f, marken = true) { const q = this.quadrat, W = 13, D = diagramm(g, b, h, { x: [0, q ? 150 : W, q ? 'ω² in 1/s²' : 'ω in 1/s'], y: [0, max(2, W * W * (this.r / 100 + .03) * .9), 'a in m/s²'], grund: '#24262b', rand: [38, 18, 12, 28], f, nx: b / f > 250 ? 7 : 4 }, [{ farbe: '#ff8a2b', r: 1.7, punkte: this.rec.p.map(([, [o, a]]) => [q ? o * o : o, a]) }, { farbe: '#ffd86a', r: 5, punkte: marken && this.punkt ? [[q ? this.punkt[0] ** 2 : this.punkt[0], this.punkt[1]]] : [] }]); if (marken) this.lage2 = D; }
  waehle(x, y) { let d = Infinity; for (const [, p] of this.rec.p) { const e = hypot(this.lage2.X(this.quadrat ? p[0] ** 2 : p[0]) - x, this.lage2.Y(p[1]) - y); if (e < d) { d = e; this.punkt = p; } } }
  letzter(p) { return p[1][1]; }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {};
    T.teller = W.gruppe(s => {
      drehplatte(s);
      s.zyl('alu', .029, .006, 0, -DREHTISCH.dick - .003, 0, { n: 32 })
        .zyl('metall', .005, .014, 0, -DREHTISCH.dick - .007, 0);
      for (const i of reihe(9)) s.kasten('schwarz', .0008, .0005, i % 2 ? .006 : .012, .04 + i * .01, .0004, .083);
    }, 0, DREHTISCH.hoehe, 0);
    W.gruppe(motorfutter, 0, futterY - DREHTISCH.hoehe, 0, T.teller);
    // Die Halterung läuft auf Distanzleisten über der Flügelmutter.
    T.halter = W.gruppe(s => {
      for (const v of seiten) s.kasten('dunkelholz', .124, .023, .014, 0, -.0115, v * .048);
      stelle(s, 0, 0, PI / 2, q => {
        for (const v of seiten) { halter(q, .048 * v, 'hygruen'); gummi(q, .05 * v, .011, .024, .113); }
      });
    }, 0, .023, 0, T.teller);
    const H = new THREE.Group(); H.position.y = .0124; H.rotation.set(-PI / 2, 0, -PI / 2);
    T.halter.add(H); W.gruppe(handy, 0, 0, 0, H); this.bildschirm(W, H);
    T.gegen = W.gruppe(drehstopfen, -.12, 0, 0, T.teller);
    this.griff(T.teller, [.4, .06, .4], [0, .02, 0], () => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen und andrehen', () => this.los()); this.zeige();
  }
  zeige() { const T = this.T; if (!T) return; T.teller.rotation.y = this.w; T.halter.position.x = this.r / 100; T.gegen.position.x = -.07 - this.r / 200; this.frisch(); }
  aktualisiere(dt) {
    this.uebrig = (this.uebrig || 0) + dt; while (this.uebrig >= .01) { this.uebrig -= .01; if (this.schub) { this.o += 5 * .01; if (this.o >= this.soll) this.schub = 0; } else this.o = max(0, this.o - (.02 + .075 * this.o) * .01); this.w += this.o * .01; if (this.o > 0) this.nimm(.01, 12, [max(0, this.o + rausch() * .02), max(0, flieh(this.o, this.r / 100) + rausch() * .06)]); } if (this.rec.an && !this.schub && (this.o < .6 || this.rec.t > 19.8)) this.halt(); this.zeige(); return this.o > .001 || this.rec.an;
  }
}
