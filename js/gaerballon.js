// Gärballon mit Heizdraht in A313: Luft dehnt sich beim Erwärmen aus. Ein Netzgerät versorgt den Draht im Ballon, das
// Steigrohr taucht in eine Wanne. Erst drückt die warme Luft das Wasser aus dem Rohr, dann blubbert sie unten heraus und
// lässt sich in einem Zylinder auffangen. Schaltet man ab, kühlt die übrige Luft ab und das Wasser steigt im Rohr hoch,
// wie im Thermoskop. Aus aufgefangener Luft und Steighöhe folgt der Rauminhalt des Ballons.
import * as THREE from 'three';
import * as lehr from './lehrmittel.js';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, bild, kugel, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle, schrankgriff } from './bodenplatz.js';
import { werkbank, zahl, klemm, stecker, leitung } from './versuchsaufbau.js';
import { bodenkabel } from './bodenkabel.js';
import { ps2403, psAnzeige, psBuchse } from './laborgeraete.js';
import { lage } from './mechanikteile.js';
import { ROHR, KLEMMEN, DRAHT } from './gaerglas.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, max, min, round, random } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_gaerballon.mjs benutzt)
export const GB = { V: .046, T0: 294, p0: 1.013e5, rg: 9810, R: 2.5, k: 1.8, tief: .05, hoch: .2, hand: 1.1, voll: 1000 }; // Inhalt in m³ (aus dem Umriss), Zimmertemperatur, Luftdruck, Wasser ρ·g, Draht in Ω, Wärmeabgabe über das Glas in W/K, Eintauchtiefe, höchster Stand im Rohr, Wärme von zwei Händen in W, Zylinder in ml
export const KAP = GB.p0 * GB.V / (287 * GB.T0) * 1005;                     // Wärmekapazität der Luft in J/K
export const anfang = () => ({ dT: 0, n: 1, x: 0, aus: 0 });                 // Erwärmung in K, Luftmenge (1 = am Anfang), Wasserstand im Rohr gegen die Wanne in m, ausgetretene Luft in ml bei Zimmertemperatur
export function schritt(z, P, dt) { // gibt zurück, wie viele ml dabei unten herausblubbern
  const n = Math.ceil(dt / .05), h = dt / n; let ml = 0; for (let i = 0; i < n; i++) {
    z.dT += (P - GB.k * z.dT) / KAP * h; const druck = GB.p0 * z.n * (GB.T0 + z.dT) / GB.T0; z.x = (GB.p0 - druck) / GB.rg;
    if (z.x < -GB.tief) { const neu = (GB.p0 + GB.rg * GB.tief) / GB.p0 * GB.T0 / (GB.T0 + z.dT), d = (z.n - neu) * GB.V * 1e6; z.n = neu; z.x = -GB.tief; z.aus += d; ml += d; } if (z.x > GB.hoch) z.x = GB.hoch;
  } return ml;
}
export const inhaltAus = (ml, h) => ml / 1000 * GB.p0 / GB.rg / h;           // Boyle-Mariotte: Liter Ballon aus ml Luft und Steighöhe in m

// ---------------------------------------------------------------- Teile
const X0 = -.075, ZX = .075, SPIEGEL = .12, ZR = .0335, ZU = .085, ZO = ZU + GB.voll * 1e-6 / (PI * ZR * ZR); // Steigrohr und Zylinder in der Wanne, Wasserspiegel, Zylinder: Halbmesser, unterer Rand, oberes Ende
const PLATZ = [10.42 - X0, .34], NG = [-.5, .56], HOCH = .43;               // Hocker mit Netzgerät links davor
const cm = (g, x, y0, K, n, links) => { for (let i = -6; i <= n * 2; i++) { const y = y0 - i / 2 * K; g.fillRect(links ? x - (i % 2 ? 8 : i % 10 ? 14 : 22) : x, y - .7, i % 2 ? 8 : i % 10 ? 14 : 22, 1.4); if (i % 2 === 0 && i % 4 === 0) schrift(g, i / 2, links ? x - 34 : x + 34, y, 12, '#1d232a', 700); } };
neueMaterialien({
  gbwasser: { color: '#8fc6dc', roughness: .06, transparent: true, opacity: .4, depthWrite: false }, gbtinte: { color: '#2c66ad', roughness: .1, transparent: true, opacity: .78 }, gbblase: { color: '#f4fbff', roughness: .02, transparent: true, opacity: .55, depthWrite: false, spiegelstaerke: 2 },
  gbstab: { map: () => leinwand(120, 1300, (g, b, h) => { g.fillStyle = '#f7f6ef'; g.fillRect(0, 0, b, h); g.fillStyle = '#1d232a'; const K = h / 26; for (let i = -10; i <= 42; i++) { const y = h - (i / 2 + 5) * K; g.fillRect(0, y - 1.5, i % 2 ? 22 : i % 10 ? 38 : 60, 3); if (i % 10 === 0) schrift(g, i / 2, 88, klemm(y, 24, h - 24), 40, '#1d232a', 700); } }), roughness: .6 },
  gbskala: { map: () => leinwand(256, 1024, (g, b, h) => { g.clearRect(0, 0, b, h); g.fillStyle = '#2b3b46'; for (let i = 0; i <= 50; i++) { const y = i / 50 * h; g.fillRect(0, y - 1.5, i % 5 ? 46 : 92, 3); if (i % 10 === 5 || i % 10 === 0 && i && i < 50) schrift(g, i * 20, 158, y, 38, '#2b3b46', 700); } schrift(g, 'ml', 210, 26, 34, '#2b3b46', 700); }), transparent: true, depthWrite: false },
  gbglut: { color: '#000000', emissive: '#ff6a1f', emissiveIntensity: 1.6 }, gbhocker: { color: '#c9a06a', roughness: .6 },
});
const wanne = s => { const B = .35, T = .22, H = .15; s.kasten('acryl', B, .005, T, 0, .0025, 0); for (const v of seiten) s.kasten('acryl', .005, H, T, v * B / 2, H / 2, 0).kasten('acryl', B, H, .005, 0, H / 2, v * T / 2); for (const v of seiten) s.kasten('hellgrau', .007, .004, T + .006, v * B / 2, H, 0).kasten('hellgrau', B + .007, .004, .007, 0, H, v * T / 2); };
MODELLE.gaerwanne = { baue: wanne, schatten: [.3] };

export class Gaerballon extends Bodenplatz {
  // Netzkabel hinter dem Hocker hinunter und über den Boden zur nächsten Wandsteckdose
  zieheKabel() {
    const o = this.t.ort, K = this.t.koerper; if (!this.innen || !K || !o || o === 'heim') return false; const c = Math.cos(o.g), s = Math.sin(o.g), [mx, mz] = this.t.mitte, W = (x, y, z) => [o.x + c * (x - mx) + s * (z - mz), o.y + y, o.z - s * (x - mx) + c * (z - mz)], [x, y, z] = [NG[0] + .147, HOCH + .035, NG[1] - .262];
    this.netzkabel ??= bodenkabel(this.app); this.netzkabel(this.t.raum, [W(x, y, z), W(x, y - .01, z - .04), W(x, y - .12, z - .07), W(x, .05, z - .08), W(x, .008, z - .14)]); return false;
  }
  raeumeEin() { this.netzkabel?.(null, null); super.raeumeEin(); }
  titel = 'Gärballon mit Heizdraht';
  wissen = '<li><b>Erst schieben, dann blubbern</b> · Die Luft im Ballon wird wärmer und braucht mehr Platz. Bevor die erste Blase kommt, muss sie das Wasser aus dem Rohr drücken. Es steht 5 cm hoch darin.</li><li><b>Abkühlen</b> · Schalte aus und warte. Jetzt fehlt Luft im Ballon, der Druck sinkt unter den Luftdruck. Wer drückt das Wasser im Rohr hoch?</li><li><b>Wie groß ist der Ballon?</b> · Ist er wieder kalt, fehlt genau die aufgefangene Luft. Der Druckunterschied h : 10,3 m ist derselbe Bruchteil wie die fehlende Luft vom Inhalt des Ballons.</li><li><b>Hände statt Strom</b> · Lüfte das Rohr und lege die Hände auf den Ballon. So funktionierte das Thermoskop, der Vorläufer des Thermometers.</li><li><b>Wie warm wurde es?</b> · Bei gleichem Druck wächst das Volumen je Grad um 1/294. Rechne aus der verdrängten Luft die Erwärmung aus.</li><li>Gerechnet wird mit 21 °C, 1013 hPa und einem Ballon, der seine Wärme nur über das Glas abgibt.</li>';
  ort = { raum: 'A313', x: PLATZ[0], z: PLATZ[1], g: 0, stellen: [[PLATZ[0] + NG[0], PLATZ[1] + NG[1] - .1]], radius: .19, nachbarn: [], nur: 'Der Gärballon steht in A313 neben dem ersten Schrank. Baue den Versuch dort auf.', voll: 'Links vor dem Gärballon ist kein Platz für das Netzgerät. Räume dort frei oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); const netz = lehr.teile.filter(t => t.modell === 'ps2403')[2]; this.richteEin(app, { name: 'Gärballon mit Heizdraht und Wasserwanne', kurz: 'Gärballonversuch', modell: 'gaerwanne', mass: [.36, .5, .24], teile: () => false, einzeln: t => t === netz, leiste: [0, 0, 0] }); this.t.griffmass = [.5, .8, .4]; this.t.u = ['gaerballon']; this.beginne();
    this.oben = new THREE.Group(); app.welt.add(this.oben); schrankgriff(this, [.58, .88, .52], [10.42, .44, .34], 'A313', 'Gärballon mit Heizdraht: Versuch aufbauen', ['gaerballon']);
    this.felder = [
      tasten(knopf(() => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => { this.an = !this.an; Ton.riegel(); }, true)), this.regler('Spannung am Netzgerät', 'U', 0, 5, .5, 'V', 1), { art: 'werte', liste: [['Stromstärke', () => zahl(this.I, 2) + ' A'], ['Uhr', () => zahl(this.t_ / 60 | 0) + ':' + String(this.t_ % 60 | 0).padStart(2, '0')]] },
      this.wahl('Blasen auffangen', 'fang', ['frei in der Wanne', 'im Zylinder'], i => { this.fang = i; this.lueften(); }), this.wahl('Hände', 'haende', ['weg', 'auf dem Ballon']),
      { art: 'bild', name: 'Steigrohr und Zylinder', b: 340, h: 300, zeichne: (g, b, h) => this.nahbild(g, b, h) },
      tasten(knopf('Rohr lüften, neu beginnen', () => { this.lueften(); Ton.plopp(.6); })), this.wahl('Zeit', 'eile', ['normal', 'fünfmal schneller']), this.wahl('Blick', 'sicht', ['ganzer Versuch', 'Rohr und Wanne', 'Heizdraht'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf('Messwert eintragen', () => { this.liste.push([zahl(this.an ? this.U : 0, 1), zahl(this.t_), this.fang ? zahl(round(this.z.aus / 5) * 5) : '–', zahl(round(this.z.x * 1000 / 2.5) * .25, 1)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['U / V', 40], ['Uhr / s', 116], ['Luft / ml', 202], ['Rohr / cm', 290]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  beginne() { Object.assign(this, { an: false, U: 5, z: anfang(), fang: 1, haende: 0, eile: 0, sicht: 0, t_: 0, liste: [], blasen: [], rest: 0, glut: 0, ton: 0 }); }
  lueften() { Object.assign(this.z, { n: GB.T0 / (GB.T0 + this.z.dT), x: 0, aus: 0 }); this.blasen = []; this.t_ = 0; this.app.unruhe(900); } // Rohr kurz aus dem Wasser heben, Zylinder neu füllen
  get I() { return this.an ? this.U / GB.R : 0; }
  get P() { return (this.an ? this.U ** 2 / GB.R : 0) + (this.haende ? GB.hand : 0); }
  leer(an) { if (an) { this.an = !this.an; Ton.riegel(); } }
  geheHin() { this.app.steuerung.setze(10.22, 1.75, -.1, -.5); this.app.unruhe(1500); }
  tipp() {
    const { x, dT, aus } = this.z, heiss = this.P > .5; if (this.haende && !this.an) return dT > .55 ? 'Wärmer wird es mit den Händen nicht. Wie weit ist das Wasser gesunken? Berechne daraus, um wie viel Grad die Luft wärmer ist.' : 'Deine Hände wärmen die Luft im Ballon. Beobachte den Wasserstand im Rohr ganz genau.'; if (heiss) return x > -GB.tief + .0005 ? 'Beobachte den Wasserstand im Rohr. Was passiert, wenn er unten ankommt?' : this.blasen.length ? 'Die Luft dehnt sich aus und blubbert heraus. Warum werden es mit der Zeit weniger Blasen?' : 'Es kommt keine Luft mehr. Der Draht heizt gerade so viel, wie das Glas nach außen abgibt. Schalte jetzt aus.';
    return dT > .35 ? 'Die Luft kühlt ab. Verfolge, wie weit das Wasser im Rohr steigt.' : aus > 5 ? 'Der Ballon ist wieder kalt. Trage Luftmenge und Steighöhe ein und berechne, wie viel Luft der Ballon fasst.' : 'Schalte das Netzgerät ein. Der dünne Draht im Ballon wird heiß.';
  }
  blick() { const w = 0; if (this.sicht === 1) return { mitte: this.welt(.0, .215, 0), w, a: .12, b: .06, breite: .42, hoch: .42, von: .5, bis: 1.4 }; if (this.sicht === 2) return { mitte: this.welt(X0, .45, 0), w, a: .1, b: .1, breite: .24, hoch: .26, von: .4, bis: .9 }; return { mitte: this.welt(-.2, .4, .05), w, a: -.12, b: .2, breite: 1.12, hoch: 1.02, von: 1, bis: 2 }; }
  nahbild(g, b, h) { // links das Steigrohr mit Maßstab, rechts der Zylinder
    g.fillStyle = '#e9eef0'; g.fillRect(0, 0, b, h); const K = 11.2, Y = h - 62, X = 92, { x, aus } = this.z; g.fillStyle = 'rgba(126,190,216,.55)'; g.fillRect(0, Y, b, h - Y); g.fillStyle = '#f7f6ef'; g.fillRect(16, Y - 20.6 * K, 42, 24 * K); g.fillStyle = '#1d232a'; cm(g, 58, Y, K, 20, true);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(X - 8, 0, 16, Y + 5 * K); g.fillStyle = '#2c66ad'; const y = Y - x * 100 * K; g.fillRect(X - 7, y, 14, Y + 5 * K - y); g.strokeStyle = '#7f949e'; g.lineWidth = 2; g.strokeRect(X - 8, -4, 16, Y + 5 * K + 4); g.strokeStyle = '#c4261c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(60, y); g.lineTo(X + 14, y); g.stroke(); schrift(g, 'cm', 27, Y + 44, 12, '#1d232a', 700);
    if (!this.fang) { schrift(g, 'Wasserspiegel', 236, Y - 10, 12.5, '#3a5a6a', 600); return; } const O = 22, U = Y + 34, H = U - O, x0 = 198, B = 74, a = O + min(1, aus / GB.voll) * H; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x0, O, B, a - O); g.fillStyle = 'rgba(90,168,204,.75)'; g.fillRect(x0, a, B, U - a); g.strokeStyle = '#7f949e'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0, U); g.lineTo(x0, O); g.lineTo(x0 + B, O); g.lineTo(x0 + B, U); g.stroke();
    g.fillStyle = '#1d232a'; for (let i = 0; i <= 50; i++) { const q = O + i / 50 * H; g.fillRect(x0 + B - (i % 5 ? 10 : 20), q - .6, i % 5 ? 10 : 20, 1.2); if (i % 5 === 0 && i) schrift(g, i * 20, x0 + B + 20, q, 11.5, '#1d232a', 700); } schrift(g, 'ml', x0 + B + 20, O, 11.5, '#1d232a', 700); g.fillStyle = '#c4261c'; g.fillRect(x0 - 8, a - .6, B + 8, 1.2);
  }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, [nx, nz] = NG; T.wasser = W.gruppe(s => s.kasten('gbwasser', .343, SPIEGEL - .005, .213, 0, (SPIEGEL + .005) / 2, 0), 0, 0, 0);
    W.gruppe(s => { for (const x of seiten) for (const z of seiten) s.kasten('gbhocker', .03, HOCH - .02, .03, nx + x * .155, (HOCH - .02) / 2, nz - .12 + z * .115); s.kasten('gbhocker', .37, .022, .31, nx, HOCH - .011, nz - .125).kasten('gbhocker', .3, .03, .016, nx, .16, nz - .005).kasten('gbhocker', .3, .03, .016, nx, .16, nz - .235); lage(s, [0, HOCH, 0], [0, 0, 0], q => ps2403(q, nx, nz, { ohne: [0] }));
      const kabel = (m, pol, [x, y, z], hoch) => { const p = psBuchse('A', pol, nx, nz), A = stecker(s, m, p[0], p[1] + HOCH, p[2]), ziel = [X0 + x, y, z]; leitung(s, m, A, [[p[0] + .08, HOCH - .02 + hoch, nz + .1], [nx + .24, HOCH - .03 + hoch, nz - .02], [X0 + x - .05, y + .05 + hoch, z + .06]], [[...ziel.slice(0, 1), y + .03, z], [ziel[0], y + .055, z]]); s.zyl(m, .0046, .026, ziel[0], y + .016, z, { n: 14 }); }; kabel('blau', 'minus', KLEMMEN.blau, .012); kabel('rot', 'plus', KLEMMEN.rot, 0);
      s.rohr('schwarz', [[nx + .147, HOCH + .035, nz - .27], [nx + .16, HOCH - .05, nz - .3], [nx + .13, .1, nz - .36], [nx + .1, .006, nz - .5], [nx + .03, .006, nz - .78], [nx - .14, .006, nz - .86]], .0036, 7); });
    W.gruppe(s => { s.kasten('gbstab', .001, .001, .001, 0, 0, 0); s.kasten('weiss', .022, .26, .003, X0 - .026, SPIEGEL + .08, .001); bild(s, 'gbstab', .021, .26, X0 - .026, SPIEGEL + .08, .0032); s.kasten('muffengrau', .02, .01, .012, X0 - .016, .312, 0); }); // Maßstab am Steigrohr, Null am Wasserspiegel
    T.saeule = W.gruppe(s => s.zyl('gbtinte', ROHR.r * .84, 1, 0, .5, 0, { n: 16 }), X0, ROHR.unten, 0); T.zyl = W.gruppe(s => { s.zyl('acryl', ZR + .002, ZO - ZU + .004, ZX, (ZO + ZU) / 2 + .002, 0, { n: 48, offen: true }).zyl('acryl', ZR + .002, .003, ZX, ZO + .0045, 0, { n: 48 }).zyl('hellgrau', .046, .006, ZX, ZO + .009, 0, { n: 6 }); s.dazu('gbskala', new THREE.CylinderGeometry(ZR + .0026, ZR + .0026, ZO - ZU, 20, 1, true, -.7, 1.4), ZX, (ZO + ZU) / 2, 0); for (const v of seiten) s.kasten('weiss', .016, ZU - .008, .09, ZX + v * .036, (ZU - .008) / 2 + .004, 0); s.kasten('weiss', .1, .005, .1, ZX, ZU - .0075, 0); s.rohr('gummirot', [[X0, .102, 0], [X0, .084, 0], [X0 + .005, .071, 0], [X0 + .018, .0655, 0], [X0 + .05, .065, 0], [ZX - .04, .065, 0], [ZX - .012, .067, 0], [ZX - .002, .076, 0], [ZX, .092, 0]], .0072, 10); }); // Zylinder auf einer Brücke, darunter der Schlauch. Er liegt so tief wie das Rohrende, sonst müsste die Luft mehr Wasser verdrängen
    T.zw = W.gruppe(s => s.zyl('gbwasser', ZR, 1, 0, .5, 0, { n: 40 }), ZX, ZU, 0); T.blasen = reihe(46).map(i => { const n = W.gruppe(s => kugel(s, 'gbblase', .0055 + (i % 5) * .0011, 0, 0, 0, 12), 0, 0, 0); n.visible = false; return n; });
    this.netz = psAnzeige(werkbank(T.ps = this.gruppe(g, 0, HOCH, 0), k, raum), raum, ...NG); T.glut = [.16, .36, .55, .75, .9].map(t => { const [x, y, z] = DRAHT[round(t * (DRAHT.length - 1))]; return W.punkt(.05, '#ff7a2c', X0 + x, y, z); }); T.hell = W.gruppe(s => s.rohr('gbglut', DRAHT.map(([x, y, z]) => [x + X0, y, z]), .0006, 4), 0, 0, 0);
    this.griff(g, [.36, .15, .27], [nx, HOCH + .07, nz - .12], () => this.an ? 'Netzgerät ausschalten' : 'Netzgerät einschalten', () => this.leer(true)); this.griff(g, [.36, .12, .36], [X0, .85, 0], () => this.haende ? 'Hände wegnehmen' : 'Hände auf den Ballon legen', () => { this.haende = 1 - this.haende; }); this.griff(g, [.34, .22, .22], [0, .11, 0], 'Rohr lüften, neu beginnen', () => { this.lueften(); Ton.plopp(.6); }); this.zeige();
  }
  gruppe(g, x, y, z) { const G = new THREE.Group(); G.position.set(x, y, z); g.add(G); return G; }
  zeige() {
    const T = this.T; if (!T) return; const z = this.z, oben = SPIEGEL + z.x; T.saeule.visible = oben > ROHR.unten + .001; T.saeule.scale.y = max(.001, oben - ROHR.unten); T.zyl.visible = T.zw.visible = !!this.fang; T.zw.scale.y = max(.001, ZO - ZU - min(1, z.aus / GB.voll) * (ZO - ZU)); T.zw.position.y = ZU;
    this.netz.zeige(this.an, this.an ? this.U : 0, this.I); const q = klemm(this.glut, 0, 1); T.hell.visible = q > .18; for (const n of T.glut) { n.visible = q > .1; n.material.opacity = q * q * .55; } T.blasen.forEach((n, i) => { const p = this.blasen[i]; n.visible = !!p; if (p) n.position.set(p.x, p.y, p.z); });
  }
  aktualisiere(dt) {
    const eile = this.eile ? 5 : 1, z = this.z, alt = z.x, ml = schritt(z, this.P, dt * eile), waerme = this.an ? (this.U / 5) ** 2 : 0; this.t_ += dt * eile; this.glut += (waerme - this.glut) * min(1, dt * 4); this.rest += ml; this.ton -= dt;
    while (this.rest > 1.6 && this.blasen.length < 46) { this.rest -= 1.6; const w = random() * 2 * PI; this.blasen.push(this.fang ? { x: ZX + .004 * cos(w), y: ZU, z: .004 * sin(w), a: w } : { x: X0 + .008 * cos(w), y: ROHR.unten, z: .008 * sin(w), a: w }); if (this.ton <= 0) { Ton.plopp(.1 + random() * .12); this.ton = .1 + random() * .1; } } if (this.rest > 6) this.rest = 6;
    const decke = this.fang ? ZU + T_(this.T) : SPIEGEL; for (const p of this.blasen) { p.y += dt * .3; p.a += dt * 9; p.x += .02 * cos(p.a) * dt; p.z += .02 * sin(p.a * 1.3) * dt; } this.blasen = this.blasen.filter(p => p.y < decke); this.zeige(); return abs(z.x - alt) > 1e-6 || this.blasen.length > 0 || abs(waerme - this.glut) > .01 || this.an || z.dT > .05;
  }
}
const T_ = T => T ? T.zw.scale.y : 0;                                       // Wasserhöhe im Zylinder
