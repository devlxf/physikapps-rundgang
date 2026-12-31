// Fahrradreifen aus Schrank A314-2, eingespannt in einen Motor. Zwischen den Speichen sitzt eine Halterung mit einem
// Handy, gegenüber ein Gegengewicht. Weil das Rad senkrecht steht, spürt das Handy unten mehr als oben, so wie man
// selbst im Looping. Aus der Umlaufzeit folgt die Bahngeschwindigkeit. Anzeige wie in handyversuche.js.
import { scheinfrequenz } from './atomphysik.js';
import { handlampe } from './movistrob.js';
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, seiten, reihe, tief, quer } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { Handymessung, handy } from './handyversuche.js';
import { laufrad, reglerknopf } from './bahnteile.js';
import { GERAEUSCH as Ton } from './ton.js';
import { mitLabornetz, netzplan } from './labornetz.js';

const { PI, sin, cos, sqrt, abs, max, min } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_kreisbewegung.mjs benutzt)
export const RM = { stufe: 1.3, sensor: .004, takt: 100 };           // rad/s je Reglerstellung; der Sensor sitzt fast in der Mitte des quer gehaltenen Handys
// Was der Sensor zur Radmitte hin anzeigt: Kraft durch Masse, w = 0 ganz unten. Unten kommt g dazu, oben geht es ab
export const spuerbar = (o, r, w) => o * o * (r + RM.sensor) + g0 * cos(w);
// ---------------------------------------------------------------- Ende der Rechnung

const Y = .39, Z = .13;                                              // Radachse über dem Tisch, Radebene vor dem Motor
neueMaterialien({ motorblau: { color: '#2d4f86', roughness: .45 }, motorplatte: { color: '#4a4f55', roughness: .6 }, radhalter: { color: '#1c1d20', roughness: .6 } });
export function motorbock(s) {
  s.kasten('motorplatte', .34, .014, .2, 0, .007, -.05); for (const v of seiten) s.kasten('motorplatte', .04, .014, .16, v * .15, .007, .1).kasten('metall', .02, .08, .02, v * .16, -.02 + .05, -.14).zyl('schwarz', .008, .02, v * .16, .075, -.14, { n: 16 }); s.kasten('motorplatte', .07, .33, .05, 0, .175, -.06); for (const v of seiten) s.kasten('motorplatte', .008, .16, .1, v * .04, .09, -.06);
  s.zyl('motorblau', .048, .13, 0, Y, -.045, { ...tief, n: 48 }).zyl('schwarz', .049, .012, 0, Y, -.108, { ...tief, n: 48 }).zyl('schwarz', .049, .012, 0, Y, .018, { ...tief, n: 48 }).kasten('motorblau', .05, .03, .06, 0, Y + .056, -.05); for (const i of reihe(12)) s.kasten('motorblau', .003, .004, .1, sin(i * PI / 6) * .049, Y + cos(i * PI / 6) * .049, -.045, 0, 0, -i * PI / 6); s.zyl('metall', .009, .03, 0, Y, .035, { ...tief, n: 24 }).zyl('chrom', .017, .026, 0, Y, .06, { ...tief, n: 30 }); for (const i of reihe(3)) s.zyl('schwarz', .0035, .008, sin(i * 2.094) * .017, Y + cos(i * 2.094) * .017, .06, { rz: -i * 2.094, n: 8 });
  s.kasten('trafograu', .12, .07, .13, .28, .035, -.07).kasten('weiss', .1, .0008, .03, .28, .0704, -.02).rohr('schwarz', [[.24, .02, -.13], [.18, .008, -.17], [.06, .02, -.16], [.0, .2, -.12], [0, Y - .02, -.115]], .0035, 14); s.zyl('metall', .003, .04, .28, .068, -.085, { n: 10 });
}
MODELLE.radmotor = { baue: s => { motorbock(s); s.ort(.28, .07, -.085); reglerknopf(s); s.ort(0, 0, 0); }, schatten: [.45] };
MODELLE.radplatz = { baue: motorbock, schatten: [.4] };

export class Radmotor extends mitLabornetz(Handymessung) {
  get netzplan() { return netzplan('radmotor', this.strobo ? 1 : 0); }
  stromAus() { if (!super.stromAus(this.strobo ? 'blitzt' : 'stufe')) return false; this.stufe = 0; return true; }
  titel = 'Fahrradreifen mit Motor und Handy';
  wissen = '<li><b>G-Kräfte</b> · Das Handy misst, wie stark es auf seine Bahn gedrückt wird. Wo auf der Bahn ist der Wert am größten, wo am kleinsten?</li><li><b>Mittelwert</b> · Oben und unten gleichen sich aus. Der Mittelwert über ganze Umläufe ist die Zentripetalbeschleunigung.</li><li><b>Schwerelos</b> · Suche die Reglerstellung, bei der das Handy oben fast nichts mehr spürt. So fühlt sich der höchste Punkt im Looping an.</li><li><b>Bahngeschwindigkeit</b> · Von Spitze zu Spitze vergeht ein Umlauf. Berechne aus Umlaufzeit und Abstand zur Achse das Tempo des Handys. Wie schnell ist der Reifen außen?</li><li><b>Abstand</b> · Verdopple den Abstand bei gleicher Reglerstellung. Was wird doppelt so groß, was bleibt gleich?</li>';
  constructor(app) {
    super(); const mein = t => ['fahrradreifen', 'radmotor'].includes(t.modell); this.richteEin(app, { name: 'Fahrradreifen am Motor mit Handy', kurz: 'Fahrradreifen', modell: 'radplatz', mass: [.8, .76, .42], stamm: ['A314', 1.55, 5.4], teile: mein, einzeln: mein, leiste: [.34, 0, -.12] }); this.t.u = ['fahrradreifen', 'handyhalter']; this.beginne();
    this.felder = [
      { art: 'regler', name: 'Motor', min: 0, max: 10, stufe: 1, lies: () => this.stufe, stelle: v => { this.stufe = v; this.app.unruhe(); }, text: v => v ? 'Stellung ' + v : 'aus' }, { ...this.regler('Abstand Achse–Handy', 'cm', 10, 24, 2, 'cm', 0, v => { this.cm = v; this.neu(); this.zeige(); }), fest: () => this.o > .05 || this.rec.an },
      this.wahl('Anzeige', 'ing', ['in m/s²', 'als Vielfaches von g'], i => { this.ing = i; this.gemalt = -1; }), tasten(knopf(() => this.rec.an ? 'Aufnahme stoppen' : 'Aufnehmen', () => this.los(), true)),
      ...this.auswertung([{ art: 'werte', liste: [['Mittelwert zwischen den Marken', () => this.text(this.zwischen.mittel)], ['Größter Wert dazwischen', () => this.text(this.rand(max))], ['Kleinster Wert dazwischen', () => this.text(this.rand(min))]] }, this.wahl('Umläufe zwischen den Marken', 'n_', ['1', '2', '5', '10']),
        tasten(knopf('Werte eintragen', () => { this.liste.push([zahl(this.cm), zahl(this.zwischen.dt / [1, 2, 5, 10][this.n_], 2), zahl(this.zwischen.mittel, 1), zahl(this.rand(min), 1) + ' … ' + zahl(this.rand(max), 1)]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, false, () => this.zwischen.dt < .1), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length))]),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['r / cm', 40], ['Umlauf / s', 116], ['Mittel', 196], ['kleinster … größter', 280]], this.liste), wenn: () => this.liste.length > 0 },
    ];
    this.handyfelder=this.felder;this.handywissen=this.wissen;
    this.blitzfelder=[
      this.regler('Radfrequenz','rps',.5,2,.05,'Hz',2),
      this.regler('Blitzfrequenz','blitz',12,72,.25,'Hz',2),
      tasten(...['Rückwärts','Stillstand','Vorwärts'].map((t,i)=>knopf(t,()=>{this.blitz=32*this.rps+2-i*2;}))),
      tasten(knopf(()=>this.blitzt?'Dauerlicht':'Stroboskop einschalten',()=>this.blitzt=!this.blitzt,true)),
      {art:'werte',liste:[['Speichen pro Sekunde',()=>zahl(32*this.rps,1)],
        ['Scheinbare Drehzahl',()=>zahl(this.schein*60,2)+' U/min'],
        ['Bewegung',()=>abs(this.schein)<.00001?'Stillstand':this.schein<0?'rückwärts':'vorwärts']]}
    ];
    this.modus(0);
  }
  get schein(){return !this.strom?0:this.blitzt?scheinfrequenz(this.rps,this.blitz):this.rps;}
  modus(i){
    this.strobo=i;this.neu();this.o=this.stufe=0;this.blitzt=true;
    this.wissen=i?'<li>32 Speichen laufen pro Umdrehung vorbei. Bei 32 Blitzen pro Umdrehung steht im nächsten Bild eine neue Speiche an gleicher Stelle.</li><li>Blitzt die Lampe etwas früher, fehlt noch ein kleines Stück bis zu dieser Stelle. Die Speichen scheinen rückwärts zu laufen.</li><li>Die Simulation zeigt die scheinbare Bewegung ohne Flackern.</li>':this.handywissen;
    this.titel=i?'Speichenrad im Stroboskop':'Fahrradreifen mit Motor und Handy';
    this.felder=[this.wahl('Versuch','strobo',['Handymessung','Stroboskop'],j=>this.modus(j)),...(i?this.blitzfelder:this.handyfelder)];
    this.zeige();
    if(this.app.geraeteplatz?.geraet===this)this.app.geraeteplatz.neu(true);
  }
  beginne() { Object.assign(this, { rps:1,blitz:34,stufe: 0, cm: 20, ing: 0, n_: 1, o: 0, w: 0, liste: [] }); this.neu(); if(this.handyfelder)this.modus(0); }
  get groesse() { return this.ing ? { titel: 'G-Kraft', achse: 'Vielfaches von g', einheit: 'g', still: .4 } : { titel: 'Beschleunigung', achse: 'a in m/s²', einheit: 'm/s²', still: 3 }; }
  text(v) { return zahl(v, this.ing ? 2 : 1) + (this.ing ? ' g' : ' m/s²'); }
  rand(f) { const [a, b] = [min(this.m1, this.m2), max(this.m1, this.m2)], q = this.rec.p.filter(p => p[0] >= a && p[0] <= b).map(p => p[1]); return q.length ? f(...q) : 0; }
  los() { if (this.rec.an) { this.halt(); return; } this.neu(true); if (!this.stufe) this.stufe = 5; Ton.riegel(); this.app.unruhe(); }
  leer(an) { if (an) {if(this.strobo)this.blitzt=!this.blitzt;else this.los();} }
  get art() { return this.strobo?2:this.ing; }                                      // für das Tafelbild
  tasten = { KeyL: () => { if(this.strobo)this.blitzt=!this.blitzt;else this.stufe = this.stufe ? 0 : 5; } };
  tipp() { if(this.strobo)return 'Vergleiche bei 1 Hz die Speichen bei 30, 32 und 34 Blitzen pro Sekunde.'; return this.rec.an ? 'Warte ein paar Umläufe ab und stoppe dann die Aufnahme.' : !this.da ? (this.stufe ? 'Der Motor dreht das Rad gleichmäßig. Starte die Aufnahme.' : 'Schalte den Motor ein und starte die Aufnahme.') : !this.m1 && !this.m2 ? 'Setze Marke 1 auf eine Spitze der Kurve und Marke 2 auf eine spätere.' : 'Zähle die Umläufe zwischen den Marken und trage die Werte ein.'; }
  blick() { return { mitte: this.welt(0, Y - .01, Z), w: this.t.ort.g, a: .28, b: .12, breite: this.strobo?1.15:.86, hoch: .8, von: .7, bis: 1.8 }; }
  baueTeile(g, k, raum) {
    const W = this.W = werkbank(g, k, raum), T = this.T = {}; T.lampe=W.gruppe(s=>handlampe(s,.31),-.43,0,.048);T.lampe.rotation.y=1.38;
    T.glanz=W.punkt(.117,'#f5e397',-.34,.245,.084);
    T.rad = new THREE.Group(); T.rad.position.set(0, Y, Z); g.add(T.rad); W.gruppe(laufrad, 0, 0, 0, T.rad); T.halter = new THREE.Group(); T.rad.add(T.halter);
    W.gruppe(s => { s.kasten('radhalter', .19, .018, .008, 0, 0, .021).kasten('radhalter', .02, .1, .008, 0, 0, .021); for (const v of seiten) s.kasten('radhalter', .02, .012, .024, v * .07, .043, .034).kasten('radhalter', .02, .012, .024, v * .07, -.043, .034).zyl('metall', .004, .05, v * .07, 0, .004, { ...tief, n: 12 }).kasten('metall', .03, .012, .004, v * .07, 0, -.019); }, 0, 0, 0, T.halter); const H = new THREE.Group(); H.position.z = .027; H.rotation.z = PI / 2; T.halter.add(H); W.gruppe(handy, 0, 0, 0, H); this.bildschirm(W, H);
    T.gegen = W.gruppe(s => { s.zyl('messing', .026, .034, 0, 0, .022, { ...tief, n: 36 }).zyl('metall', .004, .06, 0, 0, .01, { ...tief, n: 12 }).kasten('metall', .05, .014, .004, 0, 0, -.019); }, 0, 0, 0, T.rad); T.knopf = W.gruppe(reglerknopf, .28, .07, -.085); this.griff(g, [.12, .1, .14], [.28, .04, -.07], () => this.strobo?'Beleuchtung wechseln':this.stufe ? 'Motor ausschalten' : 'Motor einschalten', () => { if(this.strobo)this.blitzt=!this.blitzt;else this.stufe = this.stufe ? 0 : 5; Ton.riegel(); }); this.zeige();
  }
  zeige() { const T = this.T; if (!T?.rad) return; T.halter.visible=T.gegen.visible=!this.strobo;
    T.lampe.visible=!!this.strobo;T.glanz.visible=!!this.strobo&&this.blitzt;
    const r = this.cm / 100; T.rad.rotation.z = this.w; T.halter.position.y = -r; T.gegen.position.y = min(.27, r * .9 + .02); T.knopf.rotation.y = 2.3 - this.stufe * .46; this.frisch(); }
  aktualisiere(dt) {
    if(this.strobo){this.w=(this.w+2*PI*this.schein*dt)%(2*PI);this.zeige();return true;}
    const h = 1 / RM.takt, ziel = this.stufe * RM.stufe; this.uebrig = (this.uebrig || 0) + dt; while (this.uebrig >= h) { this.uebrig -= h; this.o += klemm(ziel - this.o, -4 * h, 4 * h); this.w += this.o * h; const a = spuerbar(this.o, this.cm / 100, this.w) + .12 * (Math.random() + Math.random() - 1) * (1 + this.o / 4); this.nimm(h, RM.takt, this.ing ? a / g0 : a); }
    const an = this.o > 1e-3 || this.rec.an || this.stufe > 0; if (this.w > 60) this.w -= 20 * PI; this.zeige(); return an;
  }
}
