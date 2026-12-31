// Zwei kohärente Schallquellen auf dem Winkelbrett aus A316-3.
import { schallfeld, feldschalter } from './schallfeld.js';
import { DoubleSide } from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { seiten, tief, ring, kugel } from './nachbau.js';
import { stelle } from './laborgeraete.js';
import { s12, s12knoepfe, s12stecker } from './seilwellen.js';
import { Lichtplatz, amStrom, kaltgeraet } from './lichtbank.js';
import { tasten, knopf } from './messgeraete.js';
import { werkbank, zahl } from './versuchsaufbau.js';
import { freieStelle } from './steuerung.js';
import { moebel } from './beweglich.js';
import { dauerton, ton } from './ton.js';

// ---------------------------------------------------------------- Rechnung
// Betrag der Summe zweier Schalldrücke. Punktquellen im Freifeld, keine Wandreflexionen.
// Einheit der Amplitude ist der Schalldruck einer einzelnen Quelle in 1 m Entfernung.
const schalltempo = 343.4;
export function schallwege(a, b, f, gegenphasig = false) {
  const lambda = schalltempo / f, differenz = Math.abs(b - a);
  const phase = 2 * Math.PI * differenz / lambda + (gegenphasig ? Math.PI : 0);
  const druck = Math.hypot(1 / a + Math.cos(phase) / b, Math.sin(phase) / b);
  return { lambda, differenz, druck };
}

// ---------------------------------------------------------------- Brett und Generator
const X = .45, Y = .057, Z = .14, GX = .306, GZ = -.105, NETZ = [GX, .04, GZ - .064, 0]; // Netzbuchse hinten am Leybold S 12
neueMaterialien({
  hoerbrett: { color: '#684438', roughness: .69 },
  hoerkonus: { color: '#464850', roughness: .94, side: DoubleSide }
});
function brett(s) {
  s.kasten('hoerbrett', 1.03, .006, .099, 0, .003, 0)
    .kasten('hoerbrett', 1.03, .088, .008, 0, .05, -.018);
  for (const v of seiten) {
    const x = v * X;
    s.zyl('schwarz', .037, .033, x, Y, -.031, tief)
      .kasten('alu', .1, .1, .005, x, Y, -.011)
      .zyl('schwarz', .049, .006, x, Y, -.006, { ...tief, n: 48 })
      .zyl('hoerkonus', .01, .012, x, Y, .003, { ...tief, n: 48, r2: .041, offen: true });
    kugel(s, 'chrom', .011, x, Y, -.004);
    ring(s, 'metall', .048, .002, x, Y, -.002);
    ring(s, 'schwarz', .043, .0045, x, Y, .006);
    for (const i of seiten) for (const j of seiten) {
      const u = x + i * .043, y = Y + j * .043;
      s.zyl('metall', .0036, .003, u, y, -.007, tief)
        .kasten('schwarz', .0045, .0008, .0005, u, y, -.0054, 0, 0, i * .65);
    }
    for (const i of seiten) s.rohr(i < 0 ? 'schwarz' : 'grau',
      [[x,.048,-.038],[x-.025*v,.075,-.036],[.34*v,.093,-.035],[.16*v,.077+i*.004,-.027],[.002*i,.057,-.027]], .0015);
  }
  for (const v of seiten) s.zyl('chrom', .003, .01, v * .273, .075, -.018, tief);
}
MODELLE.lautsprecherbrett = { baue: brett, schatten: [.4] };
MODELLE.hoerplatz = { schatten: [.25], baue: s => {
  stelle(s, 0, Z, 0, brett);
  stelle(s, GX, GZ, 0, q => s12(q, false)); kaltgeraet(s, NETZ);
  for (const v of seiten) {
    const m = v < 0 ? 'blau' : 'rot';
    s.rohr(m, [s12stecker(s, m, GX, GZ, 0), [GX+.04,.099,GZ+.039],
      [GX+.036,.055,GZ+.084],[.211,.004,.03+v*.013],[.048,.004,.042+v*.009],[v*.002,.057,Z-.027]], .0021, 8);
  }
} };

// ---------------------------------------------------------------- Der Hörort ist die tatsächliche Position im Rundgang
export class Hoerweg extends amStrom(Lichtplatz, NETZ) {
  constructor(app) {
    super();
    const tisch = [5.25, 18.95];
    const t = moebel.find(t => t.raum === 'A316' && t.plan.x === tisch[0] && t.plan.z === tisch[1]);
    const bisher = t.aktion.geraet;
    this.init(app, 'hoerplatz', 'Schallinterferenz beim Vorbeigehen', ['lautsprecherbrett'],
      'hoerweg', tisch, [1.08,.12,.43], q => q.modell === 's12');
    // Vom Schrank aus nicht automatisch die hintersten Schülertische belegen.
    this.t.tischErlaubt = T => T?.raum !== 'A316' || T.z <= 20.4;
    if (bisher) t.aktion.geraet = bisher;
    this.wissen = '<li>Beide Lautsprecher bekommen denselben Sinuston vom Leybold S 12. Ihr Abstand von 90 cm ist nach dem Foto geschätzt.</li>' +
      '<li>Bei gleicher Polung verstärken sich die Töne für Δs = 0, λ, 2λ … und schwächen sich für Δs = λ/2, 3λ/2 … ab. Bei umgekehrter Polung eines Lautsprechers tauschen die Stellen ihre Rollen.</li>' +
      '<li>Der Schalldruck jedes Lautsprechers nimmt mit dem Abstand ab. Deshalb bleibt im Minimum oft ein Restton. Das Modell rechnet mit 343,4 m/s und ohne Wandreflexionen.</li>';
    this.felder = [
      tasten(knopf('Hörgang starten', () => this.starte(), true)),
      feldschalter(this), this.sicht(['Aufbau', 'Leybold S 12', 'Schallfeld']),
      this.regler('Frequenz', 'f', 100, 1000, 10, 'Hz'),
      this.regler('Lautstärke', 'pegel', 0, 100, 5, '%'),
      this.wahl('Polung der Lautsprecher', 'gegen', ['Gleich', 'Entgegengesetzt']),
      { art: 'werte', liste: [['Wellenlänge λ', () => zahl(100 * schalltempo / this.f, 1) + ' cm'], ['Abstand der Lautsprecher', () => zahl(200 * X) + ' cm']] },
    ];
    this.wissen+='<li>Blau zeigt die Wellenfronten in Zeitlupe. Grün markiert Verstärkung, Rot Abschwächung. Die Linien markieren die Lautsprecherhöhe. Im Raumüberblick siehst du auch den Schnitt auf Ohrhöhe.</li>';
    this.anzeige = document.querySelector('#hoerweg');
    this.wert = this.anzeige.querySelector('span');
    this.meter = this.anzeige.querySelector('meter');
    this.anzeige.querySelector('button').onclick = () => this.zurueckZumTisch();
    const tastenFeld=[...this.anzeige.querySelectorAll('[data-feld]')];
    for(const b of tastenFeld)b.onclick=()=>{ const k=b.dataset.feld;this[k]=!this[k];this.feldstatus(); };
    this.feldstatus=()=>{
      if(!this.gang&&this.nah!==2&&(this.wellen||this.maxima||this.minima)){
        this.nah=2;app.geraeteplatz.passe(true);
      }
      for(const b of tastenFeld)b.setAttribute('aria-pressed',String(!!this[b.dataset.feld]));app.unruhe();};
    addEventListener('keydown', e => {
      if (!this.gang || e.repeat || !app.steuerung.aktiv || e.altKey || e.ctrlKey || e.metaKey) return;
      const b=tastenFeld[['Digit1','Digit2','Digit3'].indexOf(e.code)];
      if(!b && e.code!=='KeyV')return;
      e.stopImmediatePropagation(); e.preventDefault();
      if(b)b.click();else this.zurueckZumTisch();
    }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.gang) this.stumm(); });
  }
  beginne() {
    this.ende();
    Object.assign(this, { f: 860, pegel: 35, gegen: 0, nah: 0, wellen:false,maxima:false,minima:false });
  }
  tipp() {
    if (!ton.wirkt) return 'Der Ton ist stummgeschaltet. Prüfe die Toneinstellungen in der Hilfe.';
    return 'Starte den Hörgang und gehe seitwärts am Brett vorbei. Wo ist der Ton am leisesten? Mit „Zum Generator“ oder V kommst du zurück.';
  }
  blick() {
    if(this.nah===2)return this.ausschnitt(0,.27,1.05,3,2.1,.19,.63);
    return this.nah ? this.ausschnitt(GX,.04,GZ,.252,.189,0,1.12,.14)
      : this.ausschnitt(0,.06,.044,1.37,.59,-.075,.64);
  }
  stelleAuf(ort, ...rest) {
    // Am vorderen Schülertisch zum freien Gang vor der Tafel spielen.
    if (ort.rt === this.stamm) ort = { ...ort, g: this.stamm.w };
    return super.stelleAuf(ort, ...rest);
  }
  baueTeile(g, k, raum) {
    const W=werkbank(g,k,raum);
    this.feld3D=schallfeld(W,g,0,Y,Z);
    this.knoepfe = s12knoepfe(W, GX, GZ, 0);
    this.griff(g, [.16,.096,.125], [GX,.048,GZ], () => 'Hörgang starten', () => this.starte());
    this.zeige();
  }
  zustand() { return [this.f, this.pegel]; }
  zeige() { this.knoepfe({ fein: this.f / 100, bereich: 3, U: .12 * this.pegel }); }
  starte() {
    const { steuerung: st, geraeteplatz } = this.app;
    const mitte = this.welt(0,Y,Z), ziel = this.welt(0,Y,Z+2.25);
    const ort = freieStelle(ziel.x, ziel.z, 1.6);
    if (!ort) { this.app.melde('Vor den Lautsprechern ist kein Platz zum Gehen.'); return; }
    geraeteplatz.schliesse();
    const [x,z] = ort;
    st.setze(x,z,Math.atan2(x-mitte.x,z-mitte.z),Math.atan2(mitte.y-st.auge, Math.hypot(x-mitte.x,z-mitte.z)));
    this.gang = true; this.feldstatus(); this.anzeige.hidden = false;
    this.hoere();
  }
  hoere() {
    const st = this.app.steuerung;
    const weg = x => {
      const p = this.welt(x,Y,Z);
      return Math.hypot(st.x-p.x,st.auge-p.y,st.z-p.z);
    };
    const { differenz, druck } = schallwege(weg(-X),weg(X),this.f,this.gegen);
    const laut = this.pegel / 100 * Math.min(1.6, druck);
    const text = this.f + ' Hz · Δs ' + zahl(differenz*100,1) + ' cm';
    if (this.wert.textContent !== text) this.wert.textContent = text;
    if (this.meter.value !== laut) this.meter.value = laut;
    if (this.zuletzt !== laut) {
      this.zuletzt = laut;
      dauerton(.18 * laut, this.f, 'hoerweg');
    }
  }
  stumm() { this.zuletzt = null; dauerton(0,0,'hoerweg'); }
  ende() {
    if (!this.gang) return;
    this.gang = false; this.anzeige.hidden = true; this.stumm();
  }
  zurueckZumTisch() { this.ende(); this.hole(); }
  geoeffnet() { this.ende(); super.geoeffnet(); }
  raeumeEin() { this.ende(); super.raeumeEin(); }
  schritt(dt) {
    const neu = super.schritt(dt);
    if (this.gang) {
      const { steuerung: st, geraeteplatz } = this.app;
      if (!this.steht || st.raum !== this.raum || !this.frei || geraeteplatz.offen || !st.aktiv) this.ende();
      else if (document.hidden || st.pause) this.stumm();
      else this.hoere();
    }
    if (this.steht && this.feld3D && this.app.steuerung.raum===this.raum)
      return this.feld3D(this,dt,2*X,this.f,this.gegen,this.gang||this.app.geraeteplatz.geraet===this)||neu;
    return neu;
  }
}
