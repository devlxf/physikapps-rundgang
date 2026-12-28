// Roter Rotor aus A316, Schrank 1: Ein Radiergummi haftet an der Innenwand des schnell drehenden Bechers. Wird er langsamer,
// reicht die Haftreibung irgendwann nicht mehr, und es fällt. Die Drehfrequenz misst das Stroboskop MOVISTROB aus Schrank 4 (movistrob.js),
// zum Vergleich steht auch die Gabellichtschranke da.
// Die Blitze beleuchten den Aufbau wirklich, aber gedämpft; blitzlicht.js erklärt die Grenze dafür. Man sieht den Becher so, wie ihn der letzte
// Blitz gezeigt hat, frühere Bilder klingen als Nachbild ab.
import * as THREE from 'three';
import { reihe } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { stelle } from './laborgeraete.js';
import { zahl, leuchten, leitung } from './versuchsaufbau.js';
import { steuerkasten, steckerpunkt, handlampe, lampenkabel } from './movistrob.js';
import { strobowerte, blitzfrequenz, strobofelder, schalteBlitz, blitzAus, blitzSchritt, nachbild, strobogeraete, maleStrobo, imBlitz } from './blitzlicht.js';
import { GERAEUSCH as Ton } from './ton.js';
import { Drehaufbau, motorplatz } from './drehantrieb.js';
import { AN, RB, RG, rotorbecher, radiergummi } from './schrankdreh.js';
import { RO, rotorgrenze, g0 } from './rotationsphysik.js';

const { PI, sin, cos, max, random } = Math, zp = 2 * PI, KX = .43, KZ = .03, KW = -.3, LX = .24, LZ = -.13, LW = -.8, GEIST = 7; // Steuergerät, Handlampe
const amGeraet = (x, y, z, w, [a, b, c]) => [x + a * cos(w) + c * sin(w), y + b, z - a * sin(w) + c * cos(w)];
motorplatz('rotorplatz', { extra: s => {
  stelle(s, KX, KZ, KW, steuerkasten); stelle(s, LX, LZ, LW, s => handlampe(s, -.02)); const K = q => amGeraet(KX, 0, KZ, KW, q), L = q => amGeraet(LX, 0, LZ, LW, q), [x, y, z] = steckerpunkt, [u, v] = lampenkabel();
  leitung(s, 'mvknopf', [K([x, y, z]), K([x - .005, y - .01, z + .025])], [K([x - .07, .006, z - .03]), K([x - .08, .006, -.05]), [KX - .06, .006, -.2]], [L(u), L(v)], .0042);
} });

export class Rotorversuch extends Drehaufbau {
  titel = 'Rotor mit Radiergummi'; fmax = 5.5; traege = 1.6; ton = 33;
  wissen = '<li><b>Warum fällt es nicht?</b> · Die Wand drückt das Radiergummi zur Achse hin und hält es auf der Kreisbahn: <i>F</i><sub>N</sub> = <i>m</i> · <i>ω</i>² · <i>r</i>. Dieselbe Kraft presst es an die Wand, deshalb trägt die Haftreibung sein Gewicht, solange <i>μ</i> · <i>m</i> · <i>ω</i>² · <i>r</i> ≥ <i>m</i> · <i>g</i> ist.</li><li><b>Reibungszahl</b> · Genau beim Herunterfallen gilt <i>μ</i> = <i>g</i> / (<i>ω</i>² · <i>r</i>). Die Masse kürzt sich heraus.</li><li><b>Stroboskop</b> · Jeder Blitz zeigt ein Standbild. Passt genau eine Umdrehung zwischen zwei Blitze, scheint der Rotor zu stehen. Die höchste Blitzfrequenz mit nur einer stehenden Marke ist die Drehfrequenz. Bei der doppelten Frequenz siehst du zwei Marken, bei der halben wieder nur eine.</li><li><b>Jahrmarkt</b> · Im „Rotor“ kleben Menschen an der Wand, während der Boden unter ihnen wegfährt.</li><li><b>Gefahr!</b> · Blitzlicht kann epileptische Anfälle auslösen. Außerdem gilt: Was im Blitzlicht stillzustehen scheint, dreht sich trotzdem. Nicht hineingreifen!</li>';
  constructor(app) {
    super(); const mein = t => t.modell === 'rotorbecher' || t.u?.includes('movistrob'); this.richteDreh(app, { name: 'Roter Rotor mit Radiergummi und Stroboskop', kurz: 'Rotor', modell: 'rotorplatz', platz: [6.56, 22.55], teile: mein, u: ['rotor', 'movistrob'], hoch: .45 });
    this.felder = [...this.motorfelder, tasten(knopf(() => this.gummi === 'boden' ? 'Radiergummi herausholen' : 'Radiergummi an die Wand drücken', () => this.lege(), false, () => this.gummi === 'wand' || this.gummi === 'faellt' || (this.gummi === 'boden' && this.f > .05))),
      ...strobofelder(this), this.wahl('Blick', 'nah', ['ganzer Aufbau', 'Becher', 'von oben hinein', 'Movistrob', 'Lichtschranke'], i => { this.nah = i; this.app.geraeteplatz.passe(true); }),
      { art: 'werte', liste: [['Abstand des Radiergummis von der Achse', () => zahl(RO.r * 100, 1) + ' cm']] }, tasten(knopf('Blitzfrequenz eintragen', () => { this.liste.push({ f: this.fb, z: this.gummi }); if (this.liste.length > 9) this.liste.shift(); Ton.riegel(); }, true, () => !this.blitzt), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      this.tafel([['Messung', 50], ['f Blitz / Hz', 160], ['Radiergummi', 275]], q => [this.liste.indexOf(q) + 1, zahl(q.f, 2), { wand: 'haftet', faellt: 'rutscht', boden: 'gefallen', draussen: '–' }[q.z]], 215)];
  }
  get fb() { return blitzfrequenz(this); }
  beginne() { this.anfang({ stell: 0, gummi: 'draussen', y: .13, vy: 0, mu: .75, ...strobowerte() }); }
  lege() { if (this.gummi === 'boden') { this.gummi = 'draussen'; Ton.plopp(); } else { this.gummi = 'wand'; this.y = .14; this.vy = 0; this.mu = RO.mu[0] + random() * (RO.mu[1] - RO.mu[0]); Ton.plopp(); } this.key = null; }
  schalteBlitz() { schalteBlitz(this); }
  geschlossen() { super.geschlossen(); this.blitzt = false; blitzAus(this); this.key = null; } raeumeEin() { this.blitzt = false; blitzAus(this); super.raeumeEin(); }
  tipp() {
    if (this.gummi === 'draussen') return this.f < 3.4 ? 'Lass den Rotor zuerst schnell laufen. Drehe die Spannung langsam auf etwa 8 V.' : 'Drücke jetzt das Radiergummi von oben an die Wand.'; if (this.gummi === 'boden') return this.f > .05 ? this.blitzt ? 'Es ist gefallen. Trage die letzte Blitzfrequenz ein, bei der genau eine Marke stand, und schalte das Netzgerät aus.' : 'Es ist gefallen. Schalte das Netzgerät aus und hole es heraus.' : 'Hole das Radiergummi heraus und wiederhole den Versuch.';
    return !this.gefragt ? 'Das Radiergummi haftet. Lies die Warnung, bevor du das Stroboskop einschaltest.' : !this.blitzt ? 'Schalte das Movistrob ein.' : 'Verändere die Blitzfrequenz, bis genau eine Marke stillsteht. Verringere dann die Spannung am Motor in kleinen Schritten und stelle immer wieder nach, bis das Radiergummi fällt.';
  }
  blick() { return this.nah === 1 ? this.sicht(this.achse(.11), 0, .2, .3, .28) : this.nah === 2 ? this.sicht(this.achse(.17), 0, 1.28, .24, .2) : this.nah === 3 ? this.sicht(this.welt(KX, .085, KZ + .06), KW, .2, .34, .2) : this.nah === 4 ? this.gabelsicht : this.sicht(this.achse(.02, .01), .1, .28, 1.14, .46); }
  aufsatz(W, T, g) {
    W.gruppe(rotorbecher, 0, 0, 0, T.dreh); T.gummi = W.gruppe(radiergummi, -RO.r, 0, 0, T.dreh); const m = () => leuchten({ color: '#0b0b0d', opacity: .9, toneMapped: true }), n = () => leuchten({ color: '#d64538', opacity: .9, toneMapped: true });
    T.geister = reihe(GEIST).map(() => { const G = new THREE.Group(); G.position.copy(T.dreh.position); g.add(G); W.eben(new THREE.PlaneGeometry(.007, .05).rotateY(PI / 2), m(), RB.ra + .0006, RB.h - .014, 0, G); W.eben(new THREE.PlaneGeometry(RB.ra - RB.ri, .007).rotateX(-PI / 2), m(), (RB.ra + RB.ri) / 2, RB.h + .0126, 0, G); G.userData.gummi = W.eben(new THREE.BoxGeometry(...RG), n(), -RO.r, 0, 0, G); W.eben(new THREE.BoxGeometry(RG[0] + .0004, .014, RG[2] + .0004), leuchten({ color: '#f4f2ea', opacity: 1, toneMapped: true }), 0, .002, 0, G.userData.gummi).renderOrder = 4; G.traverse(n => { if (n.material) n.userData.farbe = n.material.color.clone(); }); G.visible = false; return G; });
    strobogeraete(W, g, T, [KX, KZ, KW], [LX, LZ, LW], -.02);
  }
  wirke(dt) {
    const w2 = (zp * this.f) ** 2; if (this.gummi === 'wand' && this.mu * w2 * RO.r < g0) { this.gummi = 'faellt'; this.vy = 0; Ton.rutscht?.(); } if (this.gummi === 'faellt') { this.vy += max(.6, g0 - .55 * w2 * RO.r) * dt; this.y -= this.vy * dt; if (this.y <= .024 + RG[1] / 2) { this.y = .024 + RG[1] / 2; this.gummi = 'boden'; Ton.plopp(); } }
    if (!this.blitzt) return this.gummi === 'faellt';
    for (const a of blitzSchritt(this, dt, this.app.steuerung.raum === this.raum)) this.bilder.unshift({ w: this.w - zp * this.f * a, y: this.y, t: this.tb - a }); if (this.bilder.length > GEIST) this.bilder.length = GEIST; return true;
  }
  male(T) {
    const b = this.blitzt && this.hell, B = this.bilder; if (b && B.length) T.dreh.rotation.y = B[0].w; T.gummi.visible = this.gummi !== 'draussen'; T.gummi.position.y = b && B.length ? B[0].y : this.y; T.geister.forEach((G, i) => { const q = B[i]; const h = b && q ? nachbild(this, this.tb - q.t) : 0; G.visible = h > .04; if (G.visible) { G.rotation.y = q.w; G.traverse(n => { if (!n.material) return; n.material.opacity = .9 * h; if (n.userData.farbe) imBlitz(n.material, n.userData.farbe, this.pegel); }); G.userData.gummi.visible = this.gummi !== 'draussen'; G.userData.gummi.position.y = q.y; } });
    maleStrobo(this, T);
  }
}
