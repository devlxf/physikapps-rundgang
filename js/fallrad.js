// Maxwellsches Rad (Schrank A314-1, Foto 121608; Bauform LEYBOLD 331 22) auf einer Waage: Das Rad rollt an
// zwei Fäden ab, kehrt unten um und klettert fast bis zum Start zurück. Während es sinkt und während es
// steigt, zeigt die Waage etwas weniger an als in Ruhe, beim Umkehren kurz viel mehr.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, quer, tief, ring, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten, display } from './messgeraete.js';
import { Handuhr } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, sign, max, min, random } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallrad.mjs benutzt)
export const RAD = { m: .45, J: .45 * .05 ** 2, r: .0031, S: .4 }, G0 = 9.81;  // Masse, Trägheitsmoment, Achsradius samt halbem Faden, Fadenlänge
const HALB = PI / 2;
// w: Drehwinkel, 0 am tiefsten Punkt. Davor und danach rollt der Faden ab oder auf, dazwischen schwingt die Achse um das Fadenende
export const tiefeBei = w => abs(w) > HALB ? RAD.S - RAD.r * (abs(w) - HALB) : RAD.S + RAD.r * cos(w);
export const winkelBei = h => -(h / RAD.r + HALB);                 // h: Höhe über dem Ende des Abrollens
export function rolle(z, dt) { // z = { w, v }; gibt die Beschleunigung nach unten zurück
  const { m, J, r } = RAD, n = Math.ceil(dt / .0005), h = dt / n; let a = 0;
  const f = (w, v) => { const s1 = abs(w) > HALB ? -r * sign(w) : -r * sin(w), s2 = abs(w) > HALB ? 0 : -r * cos(w), M = m * G0 * s1, A = (M - m * s1 * s2 * v * v - 8e-6 * v - 1.5e-4 * klemm(v / .3, -1, 1)) / (J + m * s1 * s1); a = s1 * A + s2 * v * v; return A; };
  for (let i = 0; i < n; i++) { const a1 = f(z.w, z.v), v1 = z.v + a1 * h, w1 = z.w + z.v * h, a2 = f(w1, v1), alt = z.w; z.w += (z.v + v1) / 2 * h; z.v += (a1 + a2) / 2 * h; if (alt * z.w < 0) z.v *= .985; } f(z.w, z.v); return a;
}
export const energie = z => { const v = abs(z.w) > HALB ? RAD.r * z.v : RAD.r * sin(z.w) * z.v; return [RAD.m * G0 * (RAD.S + RAD.r - tiefeBei(z.w)), RAD.J * z.v * z.v / 2, RAD.m * v * v / 2]; }; // Lage, Drehung, Bewegung

// ---------------------------------------------------------------- Teile
const BAR = .575, XF = .07, LAST = 1236.4;                         // Höhe der Querstange, Fäden bei ±XF, Anzeige der Waage mit Gestell in g
neueMaterialien({ kranzgrau: { color: '#8f918f', roughness: .5, metalness: .35 }, radscheibe: { color: '#4a4645', roughness: .75, metalness: .2 } });
function rad(s) { // Achse längs x
  const f = new THREE.Shape(), l = new THREE.Path(); f.absarc(0, 0, .065, 0, 2 * PI, false); l.absarc(0, 0, .0575, 0, 2 * PI, true); f.holes.push(l); s.dazu('kranzgrau', new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0008, bevelSegments: 1, curveSegments: 64 }), -.015, 0, 0, 0, HALB, 0);
  s.zyl('radscheibe', .0578, .008, 0, 0, 0, { ...quer, n: 60 }).zyl('kranzgrau', .012, .02, 0, 0, 0, { ...quer, n: 28 }).zyl('chrom', .003, .156, 0, 0, 0, { ...quer, n: 16 }); for (const v of seiten) s.kasten('weiss', .0008, .034, .008, v * .0044, .036, 0); s.kasten('weiss', .03, .0006, .008, 0, .0659, 0);
}
function stange(s, y, l = .27) { s.zyl('chrom', .0065, l, 0, y, 0, { ...quer, n: 22 }); for (const v of seiten) s.zyl('metall', .0085, .006, v * XF, y, 0, { ...quer, n: 22 }); s.zyl('metall', .003, .022, XF, y + .013, 0, { n: 12 }).zyl('messing', .007, .006, XF, y + .024, 0, { n: 24 }); } // rechts die Rändelschraube zum Waagerechtstellen
MODELLE.fallrad = { baue: s => { const A = s.basis.clone(); s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationZ(-.42).setPosition(0, .072, 0)); rad(s); s.basis = A; stange(s, .008); const B = s.basis.clone(); s.basis = B.clone().multiply(new THREE.Matrix4().setPosition(0, 0, .1)); s.basis = B; }, schatten: [.1] };
MODELLE.fallradplatz = { baue: s => {
  s.kasten('anthrazit', .34, .05, .27, 0, .031, 0).kasten('grau', .31, .012, .2, 0, .063, -.03).kasten('schwarz', .3, .004, .03, 0, .0575, .116); for (const x of seiten) for (const z of seiten) s.zyl('schwarz', .014, .008, x * .14, .004, z * .1, { n: 20 }); // Waage
  s.kasten('eisen', .3, .02, .06, 0, .079, -.03).kasten('eisen', .05, .02, .19, -.125, .079, -.03).kasten('eisen', .05, .02, .19, .125, .079, -.03);
  const A = s.basis.clone(); s.basis = A.clone().multiply(new THREE.Matrix4().setPosition(0, 0, -.03)); for (const v of seiten) s.zyl('metall', .006, .52, v * .125, .345, 0, { n: 20 }).kasten('muffengrau', .024, .036, .03, v * .125, BAR, 0).zyl('metall', .0035, .03, v * .125, BAR + .008, .024, { ...tief, n: 12 }).kasten('metall', .016, .006, .003, v * .125, BAR + .008, .04); stange(s, BAR); s.basis = A;
}, schatten: [.2] };

export class Fallrad extends Messplatz {
  titel = 'Maxwellsches Rad';
  wissen = '<li><b>Warum so langsam?</b> · Fast die ganze Lageenergie steckt am Ende in der Drehung, kaum etwas in der Abwärtsbewegung.</li><li><b>Beschleunigung</b> · Stoppe die Zeit vom Loslassen bis zum Umkehren. Aus Weg und Zeit folgt a = 2s : t².</li><li><b>Waage</b> · Drücke im Stillstand auf Tara. Dann siehst du, ob das Rad beim Sinken leichter oder schwerer scheint. Und beim Steigen?</li><li><b>Umkehren</b> · Unten dreht sich die Bewegungsrichtung in weniger als einer Zehntelsekunde um. Schau dir das in Zeitlupe an.</li><li>Das Rad wiegt 450 g, seine Achse ist 6 mm dick. Mit der Rändelschraube stellt man die Achse genau waagerecht, damit sich die Fäden sauber aufwickeln.</li>';
  constructor(app) {
    super(); const mein = t => t.n === 'Maxwellsches Rad'; this.richteEin(app, { name: 'Maxwellsches Rad auf der Waage', kurz: 'Fallrad', modell: 'fallradplatz', mass: [.4, .62, .32], stamm: ['A314', 6.56, 5.55], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['fallrad']; this.beginne();
    this.felder = [
      { art: 'regler', name: 'Starthöhe über dem tiefsten Punkt', min: 5, max: 31, stufe: 1, lies: () => this.start, stelle: v => { this.start = v; this.wickle(); }, text: v => zahl(v) + ' cm' },
      tasten(knopf(() => this.gehalten ? 'Haltefaden durchbrennen' : 'Aufwickeln und festbinden', () => this.gehalten ? this.brenne() : this.wickle(), true, () => this.flamme > 0 || this.wickelt)),
      { art: 'werte', liste: [['Anzeige der Waage', () => this.text]] }, tasten(knopf('Tara', () => { this.tara = this.ruhig; Ton.riegel(); }), knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] },
      this.wahl('Zeit', 'lupe', ['normal', 'zehnmal langsamer']), this.wahl('Aufzeichnung', 'bild', ['Waage', 'Höhe', 'Tempo', 'Energie']), { art: 'bild', name: 'Aufzeichnung seit dem Loslassen', b: 340, h: 176, zeichne: (g, b, h) => this.zeichne(g, b, h) },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { start: 30, z: { w: winkelBei(.3), v: 0 }, gehalten: true, wickelt: false, flamme: 0, uhr: new Handuhr(), lupe: 0, bild: 0, tara: 0, ruhig: LAST + 450, roh: LAST + 450, text: '1686,4 g', dauer: 0, seit: 9, spur: [] }); }
  brenne() { if (this.flamme > 0) return; this.flamme = .7; Ton.zischt(.5, .1); }
  wickle() { this.wickelt = true; this.gehalten = true; this.flamme = 0; this.z.v = 0; if (this.z.w > 0) this.z.w = -this.z.w; this.app.unruhe(900); }
  leer(an) { if (an) this.uhr.druecke(); }
  tipp() { return this.wickelt ? 'Der Faden wird Lage neben Lage aufgewickelt.' : this.gehalten ? this.flamme > 0 ? 'Gleich reißt der Haltefaden.' : 'Überlege zuerst: Was zeigt die Waage, während das Rad sinkt? Die Leertaste startet und stoppt die Uhr.' : this.bild === 0 ? 'Vergleiche in der Aufzeichnung Sinken, Umkehren und Steigen.' : this.bild === 3 ? 'Die Summe wird langsam kleiner. Wohin geht der Rest?' : 'Das Rad kommt nicht ganz so hoch, wie es gestartet ist.'; }
  blick() { return { mitte: this.welt(0, .3, 0), w: this.t.ort.g, a: .72, b: .12, breite: .62, hoch: .74, von: .5, bis: 1.7 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, h = T.alles = new THREE.Group(); h.position.set(0, BAR, -.03); g.add(h); T.rad = W.gruppe(rad, 0, 0, 0, h); T.wickel = seiten.map(v => W.gruppe(s => s.zyl('pendelfaden', .0037, 1, .5, 0, 0, { ...quer, n: 14 }), v * XF, 0, 0, T.rad)); T.faeden = seiten.map(v => W.gruppe(s => s.zyl('pendelfaden', .0006, 1, 0, -.5, 0, { n: 6 }), v * XF, 0, 0, h));
    T.halt = W.gruppe(s => s.zyl('rot', .0006, 1, 0, -.5, 0, { n: 6 }), .02, 0, .0665, h); T.haltoben = W.gruppe(s => s.kasten('rot', .0012, .0012, .068, 0, 0, 0), .02, 0, .033, h); T.holz = W.gruppe(s => s.kasten('leistenholz', .0025, .0025, .05, 0, -.018, .03, .5), .02, -.03, .0665, h); T.flamme = W.punkt(.05, '#ffb35a', .02, -.026, .07, h);
    T.lcd = display(W, .055, .0605, .1175, .12, .026, false, -PI / 2); W.gruppe(s => { s.zyl('rot', .007, .004, -.09, .0605, .1165, { n: 20 }).zyl('grau', .007, .004, -.055, .0605, .1165, { n: 20 }); });
    this.ziehgriff(T.rad, [.18, .14, .14], [0, 0, 0], () => this.gehalten ? 'Rad höher oder tiefer hängen · Klick: Haltefaden durchbrennen' : 'Rad anhalten und aufwickeln', { entlang: [0, 1, 0], beginn: () => klemm((RAD.S + RAD.r - tiefeBei(this.z.w)) * 100, 5, 31), zieh: (d, a) => { if (this.flamme > 0) return; const v = klemm(Math.round(a + d * 100), 5, 31); if (v !== this.start || !this.gehalten) { this.start = v; this.wickle(); } } }, () => this.gehalten ? this.brenne() : this.wickle()); this.griff(g, [.05, .02, .03], [-.09, .066, .1165], 'Tara', () => { this.tara = this.ruhig; Ton.riegel(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const { w } = this.z, s = tiefeBei(w), z = abs(w) > HALB ? -RAD.r * sign(w) : -RAD.r * sin(w), auf = max(.0004, (abs(w) - HALB) / 2 / PI * .0008); T.rad.position.set(0, -s, z); T.rad.rotation.x = w % (2 * PI); T.wickel.forEach((n, i) => { n.scale.x = (i ? -1 : 1) * auf; }); T.faeden.forEach(n => { n.scale.y = s; });
    const an = this.gehalten && !this.wickelt; T.halt.visible = T.haltoben.visible = an; T.halt.scale.y = max(.01, s); T.halt.position.z = T.haltoben.position.z * 2; T.holz.visible = T.flamme.visible = this.flamme > 0; if (this.flamme > 0) T.flamme.scale.setScalar(.04 + .02 * random()); T.lcd(this.text);
  }
  aktualisiere(dt) {
    this.uhr.schritt(dt); const z = this.z; let a = 0, bewegt = !this.gehalten || this.flamme > 0 || this.wickelt; const d = this.lupe ? dt / 10 : dt;
    if (this.wickelt) { const ziel = winkelBei(this.start / 100), v = 75 * dt; z.w += klemm(ziel - z.w, -v, v); if (abs(z.w - ziel) < 1e-6) { this.wickelt = false; Ton.riegel(); } }
    else if (this.flamme > 0) { this.flamme -= dt; if (this.flamme <= 0) { this.gehalten = false; this.spur = []; this.dauer = 0; } } else if (!this.gehalten) { a = rolle(z, d); this.dauer += d; }
    // Die Waage folgt der Kraft mit kleiner Verzögerung und zeigt fünfmal je Sekunde einen neuen Wert
    const kraft = LAST + RAD.m * 1000 * (1 - a / G0) + (this.wickelt ? 30 * (random() - .5) : 0); this.roh += (kraft - this.roh) * min(1, (this.lupe ? d : dt) / .06); this.seit += dt; if (this.seit > .2) { this.seit = 0; this.ruhig = LAST + 450; this.text = zahl(this.roh - this.tara + .05 * (random() - .5), 1) + ' g'; }
    if (!this.gehalten && this.dauer < 30 && (!this.spur.length || this.dauer - this.spur.at(-1)[0] > (this.lupe ? .004 : .03))) this.spur.push([this.dauer, this.roh - LAST - 450, RAD.S + RAD.r - tiefeBei(z.w), abs(z.w) > HALB ? sign(z.w) * RAD.r * z.v : RAD.r * sin(z.w) * z.v, ...energie(z)]); this.zeige(); return bewegt;
  }
  zeichne(g, b, h) {
    const [y0, y1, sch, einheit, x] = [[-6, 12, 3, 'Waage in g, Ruhe = 0', q => q[1]], [0, 35, 5, 'Höhe in cm', q => q[2] * 100], [-20, 20, 5, 'Tempo in cm/s, nach oben positiv', q => q[3] * 100], [0, 1.4, .2, 'Energie in J', null]][this.bild], l = 38, o = 22, r = b - 8, u = h - 22, T = max(10, Math.ceil(this.dauer / 5) * 5), X = t => l + t / T * (r - l), Y = v => u - (klemm(v, y0, y1) - y0) / (y1 - y0) * (u - o);
    g.fillStyle = '#132232'; g.fillRect(0, 0, b, h); schrift(g, einheit, l, 11, 11.5, '#a9c3d4', 600, 'left'); g.lineWidth = 1; for (let v = y0; v <= y1 + 1e-9; v += sch) { g.strokeStyle = abs(v) < 1e-9 ? '#7f95a8' : '#26394b'; strich(g, l, Y(v), r, Y(v)); schrift(g, zahl(v, sch < 1 ? 1 : 0), l - 5, Y(v), 10.5, '#a9c3d4', 500, 'right'); } for (let t = 0; t < T; t += T > 15 ? 5 : 2) schrift(g, zahl(t), X(t), h - 11, 10.5, '#a9c3d4', 500); schrift(g, 't in s', r, h - 11, 10.5, '#a9c3d4', 500, 'right');
    const S = this.spur; if (S.length < 2) return; if (x) { g.strokeStyle = '#eda100'; g.lineWidth = 2; g.beginPath(); S.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(x(q)))); g.stroke(); if (this.bild === 0) for (let i = 1; i < S.length - 1; i++) if (S[i][1] > y1 && S[i][1] >= S[i - 1][1] && S[i][1] > S[i + 1][1]) schrift(g, '▲', X(S[i][0]), o + 5, 10, '#eda100', 700); return; }
    let unten = S.map(() => 0); for (const [i, f, n] of [[4, '#3987e5', 'Lage'], [5, '#eda100', 'Drehung'], [6, '#d55181', 'Bewegung']]) { const oben = unten.map((v, j) => v + S[j][i]); g.fillStyle = f; g.beginPath(); S.forEach((q, j) => g[j ? 'lineTo' : 'moveTo'](X(q[0]), Y(oben[j]))); for (let j = S.length - 1; j >= 0; j--) g.lineTo(X(S[j][0]), Y(unten[j])); g.fill(); unten = oben; const k = 130 + (i - 4) * 68; g.fillRect(k, 7, 8, 8); schrift(g, n, k + 12, 11, 10.5, '#dfe7ee', 500, 'left'); }
  }
}
