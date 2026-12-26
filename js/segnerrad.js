// Segnersches Wasserrad (Schrank A314-1, Foto 121608): ein weißer Blechzylinder dreht sich auf einer
// Stahlspitze in einer grauen Schale. Unten strömt das Wasser aus vier Röhrchen, deren Enden seitlich
// abgewinkelt sind, und treibt den Zylinder durch den Rückstoß an.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, tief, drehteil, reihe, seiten } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { Handuhr, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { Strahl } from './strahl.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, abs, sqrt, max, min, hypot } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_segnerrad.mjs benutzt)
export const SR = { R: .1, d: .0025, r: .03, H: .2, cv: .95, cd: .85, c: 7e-4, M0: 4e-4 };  // Länge der Arme, Düse, Zylinder, Füllhöhe, Beiwerte, Reibung im Lager
const FLAECHE = PI * SR.r ** 2;
export const richtung = (i, wechsel) => wechsel && i % 2 ? -1 : 1;   // Düse i: 1 treibt vorwärts, −1 rückwärts
export const austritt = (h, w) => SR.cv * sqrt(max(0, 2 * g0 * h) + (w * SR.R) ** 2);        // Tempo des Wassers gegenüber der Düse
export function dreheRad(z, dt, { offen = 4, wechsel = false, zulauf = false }) { // z = { h, w, a, schale }: Wasserstand in m, Winkelgeschwindigkeit, Winkel, aufgefangenes Wasser in m³
  const n = Math.ceil(dt / .004), t = dt / n; for (let i = 0; i < n; i++) {
    const v = z.h > .0005 ? austritt(z.h, z.w) : 0, q = PI / 4 * SR.d ** 2 * SR.cd * v; let M = 0; for (let k = 0; k < offen; k++) M += 1000 * q * (richtung(offen === 2 ? 2 * k : k, wechsel) * v - z.w * SR.R) * SR.R;
    const J = 7e-4 + 500 * FLAECHE * z.h * SR.r ** 2, reib = SR.c * z.w + SR.M0 * klemm(z.w / .05, -1, 1); z.w += (M - reib) / J * t; z.a += z.w * t; const dV = offen * q * t; z.schale += dV; z.h = max(0, z.h - (zulauf ? 0 : dV / FLAECHE)); if (z.h <= .0005) z.h = 0;
  } return z;
}

// ---------------------------------------------------------------- Teile
const DY = .056, SCHALE = .163, VOLL = .0032;                      // Höhe der Düsen, Innenradius der Schale, Wasser bis zur Warnung in m³
neueMaterialien({ blechweiss: { color: '#e9e8e0', roughness: .4 }, schalengrau: { color: '#7d8084', roughness: .5, metalness: .3 }, schalenwasser: { color: '#9cc4d6', roughness: .04, metalness: .1, transparent: true, opacity: .5 } });
const schale = s => { drehteil(s, 'schalengrau', [[0, .004], [.09, .004], [.092, .006], [SCHALE, .006], [SCHALE + .003, .062], [SCHALE + .007, .066], [SCHALE + .009, .062], [SCHALE + .006, .003], [SCHALE, 0], [0, 0]], 0, 0, 0, 0, 0, 0, 72); s.zyl('metall', .012, .012, 0, .01, 0, { n: 24 }).zyl('chrom', .003, .29, 0, .15, 0, { n: 14 }); };
function zylinder(s) { // Nullpunkt: Achse am Boden der Schale
  const u = DY - .012, o = u + SR.H + .022; drehteil(s, 'blechweiss', [[.006, u], [SR.r + .001, u], [SR.r + .001, o], [SR.r + .0024, o + .0012], [SR.r - .0004, o + .0006], [SR.r - .0004, u + .002], [.006, u + .002]], 0, 0, 0, 0, 0, 0, 48); s.kasten('blechweiss', .06, .0025, .012, 0, o - .004, 0).zyl('messing', .0055, .012, 0, o + .003, 0, { n: 20 }).zyl('blechweiss', .006, SR.H, 0, u + SR.H / 2, 0, { n: 16 });
  s.kasten('rot', .0008, .16, .012, SR.r + .0012, u + .13, 0); s.kasten('rot', .012, .0012, .012, SR.R - .02, DY + .0068, 0);
}
function arm(s) { // Röhrchen nach +x, die Düse am Ende zeigt nach +z
  const l = SR.R - SR.r + .006; s.zyl('blechweiss', .0062, l, SR.r - .003 + l / 2, DY, 0, { ...quer, n: 20 }).zyl('blechweiss', .0066, .002, SR.R + .003, DY, 0, { ...quer, n: 20 }).zyl('blechweiss', .0026, .014, SR.R - .003, DY, .009, { ...tief, n: 14 });
}
const kappe = s => s.zyl('rot', .0038, .009, SR.R - .003, DY, .0165, { ...tief, n: 16 });
MODELLE.segnerrad = { baue: s => { schale(s); const A = s.basis.clone(); zylinder(s); for (const i of reihe(4)) { s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(i * PI / 2)); arm(s); } s.basis = A; }, schatten: [.17] };
MODELLE.segnerplatz = { baue: s => { schale(s); }, schatten: [.17] };

export class Segnerrad extends Messplatz {
  titel = 'Segnersches Wasserrad';
  wissen = '<li><b>Rückstoß</b> · Das Rad drückt das Wasser nach der einen Seite hinaus, das Wasser drückt das Rad nach der anderen. Eine Kraft auf die Luft ist dafür nicht nötig.</li><li><b>Wasserstand</b> · Je höher das Wasser steht, desto schneller strömt es aus. Lass nachfüllen, dann bleibt die Drehzahl gleich und du kannst in Ruhe stoppen.</li><li><b>Düsen umdrehen</b> · Zeigt jede zweite Düse in die andere Richtung, heben sich die Drehwirkungen auf.</li><li>Das Prinzip ist älter als die Dampfturbine: Johann Andreas von Segner beschrieb das Rad um 1750.</li>';
  constructor(app) {
    super(); const mein = t => /^Segnersches Wasserrad/.test(t.n); this.richteEin(app, { name: 'Segnersches Wasserrad in der Schale', kurz: 'Wasserrad', modell: 'segnerplatz', mass: [.46, .46, .36], stamm: ['A314', 5.25, 5.55], teile: mein, einzeln: mein, leiste: [0, 0, 0] }); this.t.u = ['segnerrad']; this.beginne();
    this.felder = [
      { art: 'regler', name: 'Wasserstand über den Düsen', min: 0, max: 20, stufe: .5, sprung: 2, lies: () => Math.round(this.z.h * 200) / 2, stelle: v => { if (v / 100 > this.z.h) Ton.zischt(.4, .08); this.z.h = v / 100; this.app.unruhe(600); }, text: v => zahl(v, 1) + ' cm' },
      tasten(knopf(() => this.offen ? 'Düsen verschließen' : 'Düsen öffnen', () => { this.offen = !this.offen; Ton.plopp(.3); if (this.offen && !this.z.h) this.z.h = SR.H; }, true)),
      this.wahl('Wasserstand', 'zulauf', ['sinkt', 'wird nachgefüllt']), { ...this.wahl('Geöffnet werden', 'zwei', ['alle vier Düsen', 'nur zwei']), fest: () => this.offen }, { ...this.wahl('Düsen zeigen', 'wechsel', ['alle gleich herum', 'abwechselnd']), fest: () => this.offen },
      tasten(knopf(() => this.uhr.text(), () => this.uhr.druecke())), { art: 'werte', liste: [['Stoppuhr', () => zahl(this.uhr.t, 2) + ' s']] }, this.wahl('Gezählte Umdrehungen', 'zahl_', ['5', '10', '20']),
      tasten(knopf('Messwert eintragen', () => { this.liste.push([zahl(this.z.h * 100, 1), this.zwei ? '2' : '4', ['5', '10', '20'][this.zahl_], zahl(this.uhr.t, 2)]); if (this.liste.length > 7) this.liste.shift(); this.uhr.t = 0; Ton.riegel(); }, false, () => this.uhr.an || !this.uhr.t), { ...knopf('Schale ausleeren', () => { this.z.schale = 0; Ton.zischt(.6, .1); }, false, () => this.z.schale < 1e-4) }),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 176, zeichne: (g, b, h) => tabelle(g, b, h, [['Stand / cm', 52], ['Düsen', 130], ['Umdrehungen', 210], ['t / s', 298]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }
  beginne() { Object.assign(this, { z: { h: SR.H, w: 0, a: .4, schale: 0 }, offen: false, zulauf: 0, zwei: 0, wechsel: 0, uhr: new Handuhr(), zahl_: 1, liste: [], ton: 0 }); }
  leer(an) { if (an) this.uhr.druecke(); }
  tipp() { return this.z.schale > VOLL * .98 ? 'Die Schale ist voll. Leere sie aus, dann läuft es weiter.' : !this.offen ? 'Öffne die Düsen. Das rote Band hilft dir beim Zählen der Umdrehungen.' : !this.z.h ? 'Der Zylinder ist leer. Fülle ihn neu.' : this.wechsel ? 'Das Wasser strömt aus, aber das Rad kommt nicht in Schwung.' : this.zulauf ? 'Der Wasserstand bleibt gleich. Stoppe jetzt zehn Umdrehungen.' : 'Der Wasserstand sinkt. Wie verändert sich die Drehzahl?'; }
  blick() { return { mitte: this.welt(0, .13, 0), w: this.t.ort.g, a: .3, b: .52, breite: .52, hoch: .42, von: .4, bis: 1.5 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.rad = W.gruppe(zylinder); T.arme = reihe(4).map(i => { const n = W.gruppe(arm, 0, 0, 0, T.rad); n.rotation.y = i * PI / 2; n.userData.kappe = W.gruppe(kappe, 0, 0, 0, n); return n; });
    T.wasser = W.gruppe(s => s.zyl('schalenwasser', SCHALE - .001, 1, 0, .5, 0, { n: 64 }), 0, .0062, 0); T.innen = W.gruppe(s => s.zyl('schalenwasser', SR.r - .001, .001, 0, 0, 0, { n: 36 }), 0, 0, 0); T.strahlen = reihe(4).map(() => new Strahl(k, g, raum, 14, 6)); T.guss = new Strahl(k, g, raum, 8, 8);
    // Zulauf: Schlauch an einer Stativstange neben der Schale
    T.zulauf = W.gruppe(s => { s.kasten('eisen', .09, .014, .09, -.2, .007, -.1).zyl('metall', .005, .4, -.2, .21, -.1, { n: 16 }).kasten('muffengrau', .024, .026, .024, -.2, .395, -.1).rohr('metall', [[-.2, .395, -.1], [-.03, .395, -.015]], .003, 8, false).rohr('wasserschlauch', [[-.26, .004, -.16], [-.235, .1, -.13], [-.21, .3, -.105], [-.16, .405, -.08], [-.05, .402, -.022], [-.014, .385, -.004], [-.012, .35, 0]], .0052, 8); });
    this.griff(T.rad, [.1, .24, .1], [0, .16, 0], () => this.offen ? 'Düsen verschließen' : 'Düsen öffnen', () => this.felder[1].liste[0].tun()); this.zeige();
  }
  zeige() {
    const T = this.T, z = this.z; if (!T) return; T.rad.rotation.y = z.a % (2 * PI); T.wasser.scale.y = max(.0004, z.schale / (PI * SCHALE ** 2)); T.wasser.visible = z.schale > 1e-5; T.innen.visible = z.h > 0; T.innen.position.y = DY + z.h; T.zulauf.visible = this.zulauf > 0; const boden = .0062 + z.schale / (PI * SCHALE ** 2), v = austritt(z.h, z.w), fliesst = this.offen && z.h > 0;
    T.arme.forEach((n, i) => {
      const d = richtung(i, this.wechsel), auf = !(this.zwei && i % 2); n.scale.z = d; n.userData.kappe.visible = !(this.offen && auf); const S = T.strahlen[i]; if (!fliesst || !auf) { S.aus(); return; } // Düse zeigt gegen die Drehrichtung
      let ende = .11; const bei = t => { const b = z.a + i * PI / 2 - z.w * t, c = cos(b), s = sin(b), u = -d * v + z.w * SR.R, x0 = SR.R - .003, q = -d * .0155; return [c * x0 - s * (q + u * t), DY - g0 / 2 * t * t, -s * x0 - c * (q + u * t)]; }; for (let t = .004; t < .11; t += .003) { const p = bei(t); if (p[1] < boden || hypot(p[0], p[2]) > SCHALE - .005) { ende = t; break; } } S.lege(reihe(14).map(j => bei(ende * j / 13)), j => .0013 * (1 + .012 * j * j / 2));
    });
    if (this.zulauf && fliesst) { const u = DY + z.h; T.guss.lege(reihe(8).map(j => [-.012, .35 + (u - .35) * j / 7, 0]), j => .0034 - .0001 * j); } else T.guss.aus();
  }
  aktualisiere(dt) {
    this.uhr.schritt(dt); const z = this.z; if (this.offen && z.schale > VOLL) { this.offen = false; Ton.plopp(.3); } dreheRad(z, dt, { offen: this.offen ? this.zwei ? 2 : 4 : 0, wechsel: this.wechsel > 0, zulauf: this.zulauf > 0 && z.schale < VOLL }); if (this.offen && z.h > 0 && (this.ton -= dt) < 0) { this.ton = .55; Ton.zischt(.7, .035); } this.zeige(); return abs(z.w) > .004 || (this.offen && z.h > 0);
  }
}
