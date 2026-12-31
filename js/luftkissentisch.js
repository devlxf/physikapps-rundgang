// Luftkissentisch PHYWE 11204.88 auf dem Overheadprojektor in A316 (Bedienungsanleitung 72-F2): Magnetscheiben
// schweben auf Luft und stoßen sich ab, ohne sich zu berühren. Der Projektor wirft sie auf die Tafel oder an die Wand.
// Der Tisch liegt sonst in A315 oben auf dem Hängeschrank, das Gebläse darin. Ein Foto mit langer Belichtung
// macht aus der Bewegung Spuren: Ihre Länge verrät die Geschwindigkeit.
import { freierBoden } from './lehrmittel.js';
import { beamer } from './beamer.js';
import { folien, zeichneFolie } from './ohpfolien.js';
import * as THREE from 'three';
import { leinwand, neueMaterialien, mat } from './material.js';
import { MODELLE } from './modelle.js';
import { RAEUME } from './plan.js';
import { Sammler, gruppe } from './bau.js';
import { schrift, strich, tief, quer, bild, reihe, seiten } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, schrankgriff } from './bodenplatz.js';
import { werkbank, zahl, klemm, leuchten, schein } from './versuchsaufbau.js';
import { moebel, setze } from './beweglich.js';
import { OHP } from './moebel.js';
import { geblaese, wellschlauch, GEBLAESE } from './luftkissenbahn.js';
import { verdunkle } from './licht.js';
import { kanal } from './wellenkanal.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const { PI, sin, cos, abs, max, min, sqrt, random, hypot, exp, log } = Math;
// ---------------------------------------------------------------- Rechnung in cm und s (auch von werkzeuge/pruefe_luftkissentisch.mjs benutzt)
export const HALB = 11.3, PUK = .8, K_PUK = 2400, K_WAND = 600, LOCH = 22.6 / 31; // halbe Kantenlänge, Radius einer Scheibe, Abstoßung je Masse: a = K / r⁴, Abstand der Düsen
// P: Liste { x, y, vx, vy }; o: { wand: Lage der kurzen Barriere, trenn: 0 keine, 1 geschlossen, 2 mit Öffnung, neigung in Grad, luft: Stufe 0 bis 6 }
export function beschleunige(P, o = {}) {
  const w = o.wand ?? HALB, g = 981 * sin((o.neigung || 0) * PI / 180); for (const p of P) { p.ax = 0; p.ay = -g; const a = K_WAND / max(.12, p.x + HALB) ** 4 - K_WAND / max(.12, w - p.x) ** 4, b = K_WAND / max(.12, p.y + HALB) ** 4 - K_WAND / max(.12, HALB - p.y) ** 4; p.ax += a; p.ay += b;
    if (o.trenn) { const dy = p.y - min(p.y, o.trenn === 2 ? 6 : HALB), r = max(.12, hypot(p.x, dy)), f = K_WAND / r ** 5; p.ax += f * p.x; p.ay += f * dy; } }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const p = P[i], q = P[j], dx = p.x - q.x, dy = p.y - q.y, r2 = max(.6, dx * dx + dy * dy), f = K_PUK / (r2 * r2 * sqrt(r2)); p.ax += f * dx; p.ay += f * dy; q.ax -= f * dx; q.ay -= f * dy; }
}
export function schritt(P, dt, o = {}) { // Verlet; o.reibung: bremst auch auf dem Luftkissen ein wenig
  if (!P.length) return; if (P[0].ax === undefined) beschleunige(P, o); const luft = o.luft ?? 4;
  for (const p of P) { p.vx += p.ax * dt / 2; p.vy += p.ay * dt / 2; if (luft < 3) { const v = hypot(p.vx, p.vy), a = [420, 90, 26][luft] * dt, k = v > a ? 1 - a / v : 0; p.vx *= k; p.vy *= k; } p.x += p.vx * dt; p.y += p.vy * dt; }
  beschleunige(P, o); const d = exp(-(o.reibung ?? .03) * dt); for (const p of P) { p.vx = (p.vx + p.ax * dt / 2) * d; p.vy = (p.vy + p.ay * dt / 2) * d; if (luft < 3) { const fest = [420, 90, 26][luft]; if (hypot(p.vx, p.vy) < fest * dt && hypot(p.ax, p.ay) < fest) p.vx = p.vy = 0; } }
}
export function energie(P, o = {}) { // je Masse einer Scheibe
  let e = 0; const w = o.wand ?? HALB; P.forEach((p, i) => { e += (p.vx ** 2 + p.vy ** 2) / 2 + 981 * sin((o.neigung || 0) * PI / 180) * p.y; for (const d of [p.x + HALB, w - p.x, p.y + HALB, HALB - p.y]) e += K_WAND / 3 / d ** 3; for (let j = i + 1; j < P.length; j++) e += K_PUK / 3 / hypot(p.x - P[j].x, p.y - P[j].y) ** 3; }); return e;
}

// ---------------------------------------------------------------- Teile
const ABBILD = 5, ORT = { x: 6.24, z: 16.69, g: 0 }, KOPF = OHP.y + OHP.kopf, WAND = [0, 1.92, RAEUME.A316.z0 + .014 - ORT.z], FELD = .285, OBEN = OHP.y + .031, MARKE = FELD * ABBILD; // Vergrößerung 5-fach
const zufall = () => sqrt(-2 * log(1 - random())) * cos(2 * PI * random()), FARBE = { b: '#3d6fd8', g: '#3aa556' };
neueMaterialien({
  duesen: { map: () => leinwand(1024, 1024, (g, b) => { g.clearRect(0, 0, b, b); g.fillStyle = 'rgba(40,46,52,.55)'; for (let i = 0; i < 31; i++) for (let j = 0; j < 31; j++) { g.beginPath(); g.arc((i + .5) / 31 * b, (j + .5) / 31 * b, 4.2, 0, 7); g.fill(); } }), transparent: true, depthWrite: false, roughness: .3 },
  pukblau: { color: '#2f62cf', roughness: .25, transparent: true, opacity: .62 }, pukgruen: { color: '#2f9a4c', roughness: .25, transparent: true, opacity: .62 }, tischgrau: { color: '#b9bec1', roughness: .42, metalness: .3 }, barriere: { color: '#2a2d31', roughness: .6 }, ltplexi: { color: '#dfe9ea', roughness: .12, transparent: true, opacity: .3 },
});
export function luftkissentisch(s, y = 0) { // Kammer mit Düsen, Rahmen, drei Stellschrauben, Anschluss mit Schieber links
  s.kasten('ltplexi', .272, .02, .272, 0, y + .018, 0).kasten('duesen', .226, .0002, .226, 0, y + .0283, 0); for (const v of seiten) s.kasten('tischgrau', .3, .024, .014, 0, y + .017, v * .143).kasten('tischgrau', .014, .024, .272, v * .143, y + .017, 0);
  for (const [x, z] of [[-.158, 0], [.158, -.1], [.158, .1]]) s.kasten('tischgrau', .022, .012, .026, x * .97, y + .017, z).zyl('metall', .0035, .036, x, y + .018, z, { n: 14 }).zyl('schwarz', .0085, .009, x, y + .038, z, { n: 20 });
  s.zyl('tischgrau', .0165, .05, -.172, y + .02, .085, { ...quer, n: 26 }).zyl('schwarz', .0142, .001, -.1975, y + .02, .085, { ...quer, n: 24 });
  for (const v of seiten) s.kasten('barriere', .226, .007, .006, 0, y + .0325, v * .1145); s.kasten('barriere', .006, .007, .222, -.1145, y + .0325, 0);
}
const puk = (s, art) => s.zyl(art === 'g' ? 'pukgruen' : 'pukblau', .008, .0016, 0, .0018, 0, { n: 30 }).zyl('metall', .0026, .006, 0, .0056, 0, { n: 16 });
MODELLE.luftkissentisch = { baue: s => s.kasten('ltplexi', .28, .0014, .28, 0, OHP.y + .0012, 0), schatten: [0] };

export class Luftkissentisch extends Bodenplatz {
  get titel(){return this.modus?'Overheadprojektor · Tafelbilder':'Luftkissentisch auf dem Overheadprojektor';}
  get v(){return {id:this.modus?'ohpfolie':this.lage===2?'pukstoss':'luftkissentisch'};}
  wissen = '<li><b>Scheiben</b> · Jede Scheibe trägt einen kleinen Magneten. Alle sind gleich gepolt und stoßen sich ab. Blau und Grün haben dieselbe Masse.</li><li><b>In Gang bringen</b> · Stelle das Gebläse mindestens auf Stufe 3 und stoße die Scheiben an. Im Wandbild kannst du auch gezielt an eine Stelle pusten.</li><li><b>Foto</b> · Lange belichtet wird aus jeder Bewegung eine Spur. Teile ihre Länge durch die Belichtungszeit.</li><li><b>Schieber</b> · Er sperrt die Luft schlagartig ab. Alle Scheiben bleiben liegen, wo sie gerade sind.</li><li><b>Nur ein Modell</b> · Teilchen in einem Gas sind viel schneller, viel kleiner und bewegen sich in drei Richtungen. Und sie kommen nie von selbst zur Ruhe.</li>';
  ort = { raum: 'A316', x: ORT.x, z: ORT.z, g: ORT.g, stellen: [[ORT.x, ORT.z]], radius: .34, nachbarn: [], nur: 'Der Overheadprojektor steht in A316. Baue den Luftkissentisch dort auf.', voll: 'An dieser Stelle steht etwas im Weg. Schiebe es weg oder drücke auf „Möbel ordnen“.' };
  constructor(app) {
    super(); this.richteEin(app, { name: 'Luftkissentisch auf dem Projektor', kurz: 'Luftkissentisch', modell: 'luftkissentisch', mass: [.62, 1.2, .5], teile: t => t.modell === 'lkgeblaese', einzeln: t => /^lk(geblaese|schlauch)$/.test(t.modell || ''), leiste: [0, 0, 0] }); this.t.u = ['luftkissentisch']; this.beginne();
    // Heimatplatz: oben auf dem Hängeschrank in A315, daneben die Platte mit dem Magnetgitter
    const s = new Sammler('A315'), h = this.oben = new THREE.Group(); luftkissentisch(s, 0); const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationY(.1).setPosition(-.3, 0, .01)); s.kasten('ltplexi', .25, .005, .25, 0, .02, 0).kasten('barriere', .012, .014, .25, -.12, .009, 0).kasten('barriere', .012, .014, .25, .12, .009, 0); for (const i of reihe(5)) for (const j of reihe(5)) if (i !== 2 || j !== 2) s.zyl('metall', .0032, .009, (i - 2) * .042, .027, (j - 2) * .042, { n: 14 }); s.basis = A;
    s.fertig(h, n => mat(n, 'A315')); h.position.set(6.6, 2.12, 14.36); for (const n of h.children) n.raycast = () => {}; gruppe(app.welt, 'A315').add(h); schrankgriff(this, [.66, .12, .34], [-.13, .05, 0], 'A315', 'Luftkissentisch: Versuch in A316 aufbauen', ['luftkissentisch']); 
    const versuch = [
      { art: 'bild', name: 'Bild an der Wand: Tippe hinein und puste die Scheiben dort weg', b: 340, h: 340, zeichne: (g, b) => { this.male(); g.drawImage(this.tafel, 0, 0, b, b); }, klick: (x, y) => this.puste((340 - x) / 340, 1 - y / 340) },
      { art: 'regler', name: 'Gebläse', min: 0, max: 6, stufe: 1, lies: () => this.luft, stelle: v => { this.luft = v; Ton.rad(); }, text: v => v ? 'Stufe ' + v : 'aus' },
      tasten(knopf('Anstoßen', () => this.stosse(), true), knopf(() => this.zu ? 'Schieber öffnen' : 'Luft absperren', () => { this.zu = !this.zu; Ton.riegel(); })),
      this.wahl('Auflegen', 'lage', ['verteilt', 'Farben getrennt', 'zwei zum Stoß'], v => { this.lage = v; this.legeAuf(); }),
      { ...this.regler('Blaue Scheiben', 'blau', 0, 30, 1, '', 0, v => { this.blau = v; this.legeAuf(); }), wenn: () => this.lage < 2 }, { ...this.regler('Grüne Scheiben', 'gruen', 0, 10, 1, '', 0, v => { this.gruen = v; this.legeAuf(); }), wenn: () => this.lage < 2 },
      this.regler('Kurze Barriere: Länge der Fläche', 'laenge', 9, 22.5, .5, 'cm', 1), { ...this.wahl('Trennwand in der Mitte', 'trenn', ['keine', 'geschlossen', 'mit Öffnung'], v => { this.trenn = v; Ton.rutscht(); }), wenn: () => this.lage < 2 },
      this.regler('Neigung (Stellschrauben)', 'neigung', 0, 1.5, .1, '°', 1),
      this.wahl('Belichtungszeit', 'zeit', ['0,2 s', '0,5 s', '1 s']), tasten(knopf('Foto von der Wand', () => this.knipse(), false, () => !!this.knips)),
      { art: 'bild', name: 'Foto von der Wand', b: 340, h: 372, zeichne: (g, b, h) => this.foto(g, b, h), wenn: () => !!this.spuren },
      tasten(knopf(() => this.lampe ? 'Projektor aus' : 'Projektor ein', () => this.lampeSchalten()), knopf(() => this.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => this.hell ? this.erhelle() : this.verdunkle())),
    ];
    const fo=f=>Object.assign(f,{wenn:()=>!!this.modus});
    this.felder=[
      this.wahl('Auflage','modus',['Luftkissentisch','Tafelbild auf Folie'],i=>this.wechsel(i)),
      this.wahl('Projektion','seite',['Fensterseite','Neben der Tafel','Seitenwand'],i=>this.verschiebe(i,0)),
      this.regler('Wagen verschieben','versatz',-18,18,1,'cm',0,x=>this.verschiebe(this.seite,x)),
      this.wahl('Blick','ansicht',['Übersicht','Wandbild','Projektor'],i=>{this.ansicht=i;this.app.geraeteplatz.passe(true);}),
      fo({art:'liste',name:'Tafelbild',get gruppen(){return [['Versuche',folien(app)]];},lies:()=>this.folie,stelle:id=>{this.folie=id;this.zeige();}}),
      fo(this.wahl('Folie','blatt',['Skizze und Formeln','Messprotokoll'])),
      fo({art:'bild',name:'Projektorfolie',b:340,h:130,zeichne:g=>{if(this.T)g.drawImage(this.T.folie.image,0,0,340,130);}}),
      ...versuch.slice(0,-1).map(f=>({...f,wenn:()=>!this.modus&&(!f.wenn||f.wenn())})),versuch.at(-1)
    ];
    this.ort.moebel=[this.wagen];
    this.wagen.aktion.geraet={raum:'A316',knopf:'Overheadprojektor benutzen',hole:()=>this.baueAuf()};
  }
  beginne() { Object.assign(this, { modus:0,seite:1,ansicht:0,versatz:0,folie:'induktion',blatt:0,letzteFolie:'',luft: 0, zu: false, lage: 0, blau: 12, gruen: 3, laenge: 22.5, wand: HALB, trenn: 0, neigung: 0, zeit: 1, lampe: true, spuren: null, knips: null, alt: '' }); this.legeAuf();if(this.steht&&this.t.ort?.x!=null)this.positioniere(); }
  legeAuf() { // Scheiben mit etwas Abstand hinlegen
    const P = this.P = [], breit = (this.wand ?? HALB) + HALB; if (this.lage === 2) { P.push({ x: 1.5, y: 0, vx: 0, vy: 0, art: 'b' }, { x: -8.5, y: 1.1, vx: 0, vy: 0, art: 'g' }); this.trenn = 0; return; }
    const alle = [...reihe(this.blau).map(() => 'b'), ...reihe(this.gruen).map(() => 'g')]; if (this.lage === 1) this.trenn = 1; for (const art of alle) { let best = null, weit = -1; for (let i = 0; i < 60; i++) { let x = -HALB + .9 + random() * (breit - 1.8); if (this.lage === 1) x = art === 'b' ? -HALB + .9 + random() * (HALB - 1.8) : .9 + random() * max(.5, breit - HALB - 1.8); const y = (random() - .5) * 2 * (HALB - .9), d = P.reduce((m, p) => min(m, hypot(p.x - x, p.y - y)), 9); if (d > weit) { weit = d; best = { x, y, vx: 0, vy: 0, art }; } } P.push(best); }
    this.app?.unruhe(600);
  }
  stosse() { if (this.lage === 2) { this.legeAuf(); Object.assign(this.P[1], { vx: 17, vy: 0 }); } else for (const p of this.P) { p.vx = p.vx * .6 + 9.5 * zufall(); p.vy = p.vy * .6 + 9.5 * zufall(); } Ton.plopp(.25); this.app.unruhe(1500); }
  puste(u, v) { const x = (u - .5) * FELD * 100, y = (v - .5) * FELD * 100; for (const p of this.P) { const dx = p.x - x, dy = p.y - y, d = hypot(dx, dy) || .1, k = 24 * exp(-((d / 4.5) ** 2)); p.vx += dx / d * k; p.vy += dy / d * k; } Ton.zischt(.25, .1); this.app.unruhe(1500); }
  knipse() { this.knips = { rest: [.2, .5, 1][this.zeit], dauer: [.2, .5, 1][this.zeit] }; this.spuren = this.P.map(p => ({ art: p.art, p: [[p.x, p.y]] })); this.fotowand = this.wand; this.fototrenn = this.trenn; Ton.riegel(); }
  leer(an) { if (an) { if(this.modus)this.blatt=1-this.blatt;else this.stosse(); } }
  baueAuf() { if (!this.t.draussen && this.app.steuerung.raum !== 'A316') return this.app.versuchsliste.starte('luftkissentisch');
    if (!this.t.draussen && kanal.steht && kanal.raum === 'A316' && abs(kanal.T.x - ORT.x) < 2 && abs(kanal.T.z - ORT.z) < 1.4 && kanal.abbauen(true)) this.app.melde('Wellenkanal: abgebaut, damit der Projektor vor der Wand stehen kann.', 4500); return super.baueAuf(); } // Vom Schrank in A315 gleich hinüber zum Projektor
  geheHin() { this.app.steuerung.setze(4.05, ORT.z + 2.6, Math.atan2(4.05 - ORT.x, 2.6 - WAND[2]), .02); this.app.unruhe(1500); }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(); }
  geschlossen() { super.geschlossen(); this.app.unruhe(); }
  tipp() {
    if(this.modus)return 'Wähle ein Tafelbild und wechsle zwischen Skizze und Messprotokoll. Die Seitenwand erreichst du durch Drehen des Wagens.';
    const v = this.P.reduce((a, p) => a + hypot(p.vx, p.vy), 0) / (this.P.length || 1); if (!this.lampe) return 'Ohne Lampe bleibt die Wand dunkel.'; if (!this.luft) return 'Die Scheiben liegen auf. Schalte zuerst das Gebläse ein.'; if (this.luft < 3) return 'Der Druck reicht noch nicht, die Scheiben schleifen. Stelle das Gebläse mindestens auf Stufe 3.'; if (this.zu) return 'Momentaufnahme: Wie viele Scheiben liegen links, wie viele rechts?';
    if (this.lage === 2) return v < 1 ? 'Stoße die grüne Scheibe an und fotografiere mit 1 s Belichtung.' : 'Miss im Foto den Winkel zwischen den beiden Bahnen nach dem Stoß.'; if (v < 1) return 'Die Scheiben schweben. Stoße sie an oder puste ins Bild.'; if (this.neigung) return 'Der Tisch ist geneigt. Wo sind jetzt die meisten Scheiben, und wo sind sie am schnellsten?'; return this.spuren ? 'Vergleiche die Spuren: Sind alle Scheiben gleich schnell?' : 'Berühren sich die Scheiben beim Stoß? Schau genau hin und mach ein Foto.';
  }
  // Der vordere Gang verbindet die Fensterseite rechts vom Lehrer mit der
  // Türseite. Der Kopf strahlt lokal in -z. Zuerst wird der Strahl in
  // Raumkoordinaten geschnitten, dann die Bildfläche zurück ins Gerät gedreht.
  ziel(seite,cm){
    const d=cm/100;
    return [[.96+d,17.08,-.94],[ORT.x+d,ORT.z,ORT.g],[6.44,16.96+d,-PI/2]][seite];
  }
  verschiebe(seite,cm){
    if(!freierBoden('A316',[this.ziel(seite,cm)],this.ort.radius,[this.t,this.wagen])){
      this.app.melde(this.ort.voll);
      return;
    }
    this.seite=seite;this.versatz=cm;this.positioniere();
  }
  richteAus(){
    const m=this.wagen,o=this.t.ort,T=this.T;
    if(!this.steht||!T||o?.x==null)return;
    const [x,z,w]=this.ziel(this.seite,this.versatz);
    if(m.x!==x||m.z!==z||m.w!==w)setze(m,x,z,w);
    m.aktion.raeume.length=0;
    Object.assign(o,{x,z,g:w});this.t.koerper.position.set(x,o.y,z);this.t.koerper.rotation.y=w;
    const seitlich=this.seite===2,dist=seitlich?(8.483-x)/-sin(w):(z-(this.seite===0?15.04:14.82))/cos(w);
    const yaw=(seitlich?-PI/2:0)-w;
    // Zwischen Tafelschiene und Tür bleiben auch bei voller Verschiebung freie Ränder.
    const breite=this.seite===1?1.44:2.08;
    const b=this.modus?breite:MARKE,h=this.modus?breite*.97/2.55:MARKE;
    const hoehe=this.seite===1&&!this.modus?2.23:1.94;
    T.bild.rotation.y=yaw;T.bild.position.set(0,hoehe,-dist);T.bild.scale.set(b/MARKE,h/MARKE,1);
    const kegel=T.licht[2].geometry,p=kegel.attributes.position;
    for(const [i,[u,v]] of [[-1,-1],[1,-1],[1,1],[-1,1]].entries())
      p.setXYZ(i+4,u*b/2*cos(yaw),hoehe+v*h/2,-dist-u*b/2*sin(yaw));
    p.needsUpdate=true;kegel.computeBoundingSphere();
    this.bildmitte=new THREE.Vector3(x-sin(w)*dist,hoehe,z-cos(w)*dist);
    this.abstand=dist;
    // Bei einer Projektion auf die Tafel hat der Overheadprojektor Vorrang.
    const B=beamer.A316;
    if(this.seite===0 && this.lampe && B.an){this.beamerPause=true;B.schalte(false);}
    if(this.seite!==0||!this.lampe)this.gibBeamerFrei();
  }
  gibBeamerFrei(){
    if(this.beamerPause){this.beamerPause=false;beamer.A316.schalte(true);}
  }
  lampeSchalten(){this.lampe=!this.lampe;this.richteAus();Ton.lampe();}
  positioniere(){
    this.richteAus();this.zeige();this.app.geraeteplatz.passe(true);this.app.unruhe(900);
  }
  wechsel(i){
    this.modus=i;this.luft=0;this.knips=null;this.alt='';this.lampe=true;
    this.positioniere();
    if(this.app.geraeteplatz.geraet===this)this.app.geraeteplatz.neu(true);
  }
  maleFolie(){
    const key=this.folie+'-'+this.blatt;
    if(this.letzteFolie===key)return;
    const v=this.app.versuchsliste.versuchZu(this.folie);
    if(!v)return;
    zeichneFolie(this.T.folie.image,v,this.blatt);
    this.T.folie.needsUpdate=true;this.letzteFolie=key;
  }
  blick() {
    if(!this.bildmitte)return {mitte:this.welt(0,1.52,-.7),w:0,a:-.42,b:.3,breite:2.1,hoch:2.35,von:1,bis:4.2};
    const mitte=this.bildmitte.clone();
    if(this.ansicht===2)return {mitte:this.welt(-.07,.91,0),w:this.t.ort.g,a:.48,b:.54,breite:1.04,hoch:1.08,von:.7,bis:2.4};
    if(this.ansicht===1)return {mitte,w:this.seite===2?-PI/2:0,a:0,b:0,breite:2.26,hoch:1.66,von:1.05,bis:4.5};
    const fenster=this.seite===0;
    mitte.lerp(this.welt(0,.8,0),fenster?.54:.45);
    return {mitte,w:0,a:[.06,-.56,-1][this.seite],b:fenster?.21:.13,
      breite:fenster?4.82:3.9,hoch:3.3,von:2.9,bis:4.5};
  }
  // ------------------------------------------------------------ Aufbau
  get wagen() { return this.wagen_ ||= moebel.find(T => T.plan.art === 'projektorwagen'); }
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}; T.tisch = W.gruppe(s => luftkissentisch(s), 0, OHP.y + .003, 0); T.kurz = W.gruppe(s => s.kasten('barriere', .006, .007, .218, 0, .0325, 0), 0, 0, 0, T.tisch); T.trenn = W.gruppe(s => { s.kasten('ltplexi', .05, .002, .27, 0, .041, 0).kasten('barriere', .005, .005, .224, 0, .0375, 0); }, 0, 0, 0, T.tisch); T.trennauf = W.gruppe(s => { s.kasten('ltplexi', .05, .002, .27, 0, .041, 0).kasten('barriere', .005, .005, .172, 0, .0375, -.026); }, 0, 0, 0, T.tisch);
    T.puks = { b: reihe(30).map(() => W.gruppe(s => puk(s, 'b'), 0, .0284, 0, T.tisch)), g: reihe(10).map(() => W.gruppe(s => puk(s, 'g'), 0, .0284, 0, T.tisch)) }; T.schieber = W.gruppe(s => s.kasten('rot', .006, .022, .02, 0, .012, 0).kasten('metall', .002, .02, .026, 0, -.004, 0), -.156, .03, .085, T.tisch);
    // Gebläse auf dem Boden links neben dem Wagen, Schlauch hinauf zum Tisch, Netzleitungen zur Wand
    const G = [-.62, .16]; T.pumpe=W.gruppe(s => { geblaese(s, G[0], G[1], true); const a = [G[0] + GEBLAESE.aus[0], .008 + GEBLAESE.aus[1], G[1] + GEBLAESE.t / 2 + .02], e = [-.2, OHP.y + .023, .085]; s.dazu('schlauchgrau', wellschlauch([a, [a[0], a[1] + .02, a[2] + .12], [a[0] + .1, .25, a[2] + .2], [a[0] + .08, .6, a[2] + .12], [-.42, .84, .16], [-.27, .81, .09], e]), 0, 0, 0).zyl('muffegrau', .0205, .04, -.215, OHP.y + .023, .085, { ...quer, n: 26 });
      // Steckleiste am Fuß des Wagens, auch bei gedrehtem Aufbau.
      s.kasten('weiss',.162,.035,.075,.08,.019,-.34);
      for(const v of seiten)s.zyl('schwarz',.018,.027,.08+v*.039,.043,-.34);
      s.rohr('schwarz',[[.041,.055,-.34],[.035,.068,-.41],[-.25,.006,-.4],[-.47,.007,-.34],[G[0],.006,G[1]-.2],[G[0],.06,G[1]-.11]],.0036,8)
        .rohr('schwarz',[[.119,.055,-.34],[.157,.081,-.334],[.36,.2,-.27],[.29,.5,-.255],[.2,.62,-.2]],.0036,8);
    });
    T.knopf = W.gruppe(s => s.zyl('hellgrau', .017, .016, 0, 0, .008, { ...tief, n: 30 }).kasten('schwarz', .003, .014, .001, 0, .008, .0165), G[0] + GEBLAESE.knopf[0], .008 + GEBLAESE.knopf[1], G[1] + GEBLAESE.t / 2);
    // Licht: beleuchtete Fläche, Kegel zum Kopf, Bündel zur Wand, Bild
    const kegel = (a, b, op) => { const p = [], ix = []; for (const q of [a, b]) p.push(...q.flat()); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; ix.push(i, j, i + 4, j, j + 4, i + 4); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); return W.eben(q, schein({ color: '#fff3d6', opacity: op, side: THREE.DoubleSide })); }, r = FELD / 2, m = MARKE / 2, l = .035;
    T.licht = [W.eben(new THREE.PlaneGeometry(FELD, FELD).rotateX(-PI / 2), schein({ color: '#fff1cf', opacity: .5 }), 0, OHP.y + .0022, 0), kegel([[-r, OBEN, -r], [r, OBEN, -r], [r, OBEN, r], [-r, OBEN, r]], [[-l, KOPF - .03, -l], [l, KOPF - .03, -l], [l, KOPF - .03, l], [-l, KOPF - .03, l]], .07), kegel([[-l, KOPF, -.13], [l, KOPF, -.13], [l, KOPF + .05, -.13], [-l, KOPF + .05, -.13]], [[-m, WAND[1] - m, WAND[2]], [m, WAND[1] - m, WAND[2]], [m, WAND[1] + m, WAND[2]], [-m, WAND[1] + m, WAND[2]]], .022)];
    this.tafel ||= Object.assign(document.createElement('canvas'), { width: 768, height: 768 }); T.wand = new THREE.CanvasTexture(this.tafel); T.wand.colorSpace = THREE.SRGBColorSpace; T.wand.anisotropy = 8; T.bild = W.eben(new THREE.PlaneGeometry(MARKE, MARKE), leuchten({ map: T.wand, opacity: .99 }), ...WAND); this.alt = '';
    this.griff(g, [.26, .05, .26], [0, OHP.y + .04, 0], ()=>this.modus?'Folie wenden':'Scheiben anstoßen', () => this.modus?this.blatt=1-this.blatt:this.stosse()); this.griff(g, [.05, .06, .06], [-.16, OHP.y + .04, .085], () => this.zu ? 'Schieber öffnen' : 'Luft absperren', () => { this.zu = !this.zu; Ton.riegel(); }); this.griff(g, [.24, .24, .24], [G[0], .12, G[1]], () => this.luft ? 'Gebläse ausschalten' : 'Gebläse auf Stufe 4 stellen', () => { this.luft = this.luft ? 0 : 4; Ton.rad(); }); this.griff(g, [.2, .12, .28], [0, KOPF + .02, 0], () => this.lampe ? 'Projektor ausschalten' : 'Projektor einschalten', () => this.lampeSchalten());
    T.folie=leinwand(1530,582,()=>{});
    T.blatt=W.eben(new THREE.PlaneGeometry(.266,.102).rotateX(-PI/2),leuchten({map:T.folie,opacity:.94}),0,OHP.y+.004,0);
    this.letzteFolie='';this.zeige();
  }
  stelleAuf(...w) { const M = this.wagen; this.wagenheim ||= [M.x, M.z, M.w]; const danach=w[2];w[2]=()=>{this.richteAus();danach?.();}; return super.stelleAuf(...w); }
  raeumeEin() { this.gibBeamerFrei(); if (this.steht && this.wagenheim) { setze(this.wagen, ...this.wagenheim); this.wagenheim = null; } summen(0, 110, 'geblaese'); super.raeumeEin(); }
  // Grund des Wandbilds: heller Kasten, Düsen, Rahmen. Das Bild steht seitenrichtig für alle, die auf die Wand schauen
  grund() {
    const c = Object.assign(document.createElement('canvas'), { width: 768, height: 768 }), g = c.getContext('2d'), k = 768 / (FELD * 100), m = 384; const l = g.createRadialGradient(m, m, 60, m, m, 560); l.addColorStop(0, '#fffdf4'); l.addColorStop(.7, '#f6efd9'); l.addColorStop(1, '#d9cfb2'); g.fillStyle = l; g.fillRect(0, 0, 768, 768);
    g.fillStyle = 'rgba(70,64,52,.42)'; for (let i = 0; i < 31; i++) for (let j = 0; j < 31; j++) { g.beginPath(); g.arc(m + (i - 15) * LOCH * k, m + (j - 15) * LOCH * k, 1.9, 0, 7); g.fill(); } g.fillStyle = '#1a1b1d'; for (const v of [-1, 1]) { g.fillRect(m - 15 * k, m + v * 14.3 * k - .7 * k, 30 * k, 1.4 * k); g.fillRect(m + v * 14.3 * k - .7 * k, 0, 1.4 * k, 768); g.fillRect(m - 11.3 * k, m + v * 11.45 * k - .3 * k, 22.6 * k, .6 * k); } g.fillRect(m + 11.45 * k - .3 * k, m - 11.1 * k, .6 * k, 22.2 * k); return c;
  }
  waende(g, k, m, wand, trenn) { g.fillStyle = '#1a1b1d'; g.fillRect(m - (wand + .15) * k - .3 * k, m - 10.9 * k, .6 * k, 21.8 * k); if (trenn) g.fillRect(m - .25 * k, trenn === 2 ? m - 6 * k : m - 11.2 * k, .5 * k, trenn === 2 ? 17.2 * k : 22.4 * k); }
  // x läuft im Bild von rechts nach links: Der Spiegel im Projektorkopf und die Blickrichtung der Klasse drehen es um
  male() {
    const g = this.stift ||= (this.tafel ||= Object.assign(document.createElement('canvas'), { width: 768, height: 768 })).getContext('2d'), key = this.P.map(p => (p.x * 90 | 0) + '|' + (p.y * 90 | 0)).join() + this.wand + this.trenn + this.lampe; if (key === this.alt) return; this.alt = key; const k = 768 / (FELD * 100), m = 384; g.drawImage(this.unten ||= this.grund(), 0, 0); this.waende(g, k, m, this.wand, this.trenn);
    for (const p of this.P) { const x = m - p.x * k, y = m - p.y * k; g.globalAlpha = .72; g.fillStyle = FARBE[p.art]; g.beginPath(); g.arc(x, y, PUK * k, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#17181a'; g.beginPath(); g.arc(x, y, .27 * k, 0, 7); g.fill(); } if (!this.lampe) { g.fillStyle = 'rgba(8,9,11,.93)'; g.fillRect(0, 0, 768, 768); } if (this.T) this.T.wand.needsUpdate = true;
  }
  foto(g, b, h) {
    if (!this.spuren) return; const k = b / (FELD * 100), m = b / 2; g.drawImage(this.unten ||= this.grund(), 0, 0, b, b); this.waende(g, k, m, this.fotowand, this.fototrenn); g.lineCap = g.lineJoin = 'round'; for (const s of this.spuren) { g.beginPath(); s.p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](m - x * k, m - y * k)); if (s.p.length < 2) g.lineTo(m - s.p[0][0] * k + .1, m - s.p[0][1] * k); g.strokeStyle = FARBE[s.art]; g.globalAlpha = .3; g.lineWidth = 1.6 * k; g.stroke(); g.globalAlpha = .9; g.strokeStyle = '#17181a'; g.lineWidth = .3 * k; g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = '#132232'; g.fillRect(0, b, b, h - b); g.fillStyle = '#e8eef2'; g.fillRect(16, b + 14, 5 * k, 3); for (const x of [16, 16 + 5 * k]) g.fillRect(x - 1, b + 9, 2, 13); schrift(g, '5 cm auf dem Tisch', 26 + 5 * k, b + 16, 12, '#dfe8ee', 600, 'left'); schrift(g, this.knips ? 'belichtet …' : 'belichtet: ' + ['0,2 s', '0,5 s', '1 s'][this.fotozeit ?? this.zeit], b - 12, b + 16, 12, '#dfe8ee', 600, 'right');
  }
  zeige() {
    const T = this.T; if (!T) return;
    T.tisch.visible=T.pumpe.visible=T.knopf.visible=!this.modus;T.blatt.visible=!!this.modus;
    T.bild.material.map=this.modus?T.folie:T.wand;
    if(this.modus)this.maleFolie();
    let b = 0, g = 0; for (const n of [...T.puks.b, ...T.puks.g]) n.visible = false; for (const p of this.P) { const n = p.art === 'b' ? T.puks.b[b++] : T.puks.g[g++]; if (!n) continue; n.visible = true; n.position.set(p.x / 100, .0284, p.y / 100); }
    T.kurz.position.x = this.wand / 100 + .0015; T.trenn.visible = this.trenn === 1; T.trennauf.visible = this.trenn === 2; T.tisch.rotation.x = -this.neigung * PI / 180; T.schieber.position.y = this.zu ? .018 : .03; T.knopf.rotation.z = (135 - this.luft * 45) * PI / 180; for (const n of T.licht) n.visible = this.lampe; T.bild.visible = this.lampe; this.male();
  }
  aktualisiere(dt) {
    if(this.t.ort?.x!=null && (this.wagen.x!==this.t.ort.x||this.wagen.z!==this.t.ort.z||this.wagen.w!==this.t.ort.g))this.richteAus();
    if(this.modus){summen(0,110,'geblaese');this.zeige();return false;}
    const war = this.wand; this.wand += klemm(this.laenge - 11.2 - this.wand, -6 * dt, 6 * dt); if (this.wand < war) for (const p of this.P) if (p.x > this.wand - .35) { p.x = this.wand - .35; p.vx = min(p.vx, -4); }
    const luft = this.zu ? 0 : this.luft, o = { wand: this.wand, trenn: this.trenn, neigung: this.neigung, luft }, n = Math.ceil(dt / .0012), h = dt / n; let v = 0;
    for (let i = 0; i < n; i++) { schritt(this.P, h, o); const F = this.knips; if (F) { F.rest -= h; if (i % 4 === 0 || F.rest <= 0) this.P.forEach((p, j) => this.spuren[j]?.p.push([p.x, p.y])); if (F.rest <= 0) { this.fotozeit = this.zeit; this.knips = null; } } }
    if (luft > 2) for (const p of this.P) { const a = .55 * (luft - 2) * sqrt(dt); p.vx += a * zufall(); p.vy += a * zufall(); } for (const p of this.P) { p.x = klemm(p.x, -HALB + .2, this.wand - .2); p.y = klemm(p.y, -HALB + .2, HALB - .2); if (!Number.isFinite(p.x + p.y + p.vx + p.vy)) { this.legeAuf(); break; } v = max(v, hypot(p.vx, p.vy)); }
    summen(this.app.steuerung.raum === this.raum && this.luft ? .008 + .004 * this.luft : 0, 92 + 7 * this.luft, 'geblaese'); this.zeige(); return v > .02 || this.wand !== war || !!this.luft;
  }
}
