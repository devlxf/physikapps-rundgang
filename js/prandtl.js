import * as lehr from './lehrmittel.js';
import { freistehend } from './freistehend.js';
import { zahl, weich, werkbank, holeFigur } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { Drehimpuls, Hantelversuch } from './drehimpuls.js';
import { prandtlModell } from './prandtlmodell.js';
import { fotosBereit } from './prandtlperson.js';

export class Prandtl extends Messplatz {
  titel='Drehstuhl nach Prandtl';
  wissen='<li><b>Hanteln</b> · Bei einem frei drehenden Schemel bleibt L = J · Ω erhalten. Die Hanteln zählen jeweils mit m · r² zum Trägheitsmoment. Wie wirkt sich ihr Abstand r von der Drehachse aus?</li>'+
    '<li>Für Rumpf, Beine und Schemel sind 3,2 kg·m² angenommen. Ober- und Unterarme zählen als Stäbe mit 2,2 bzw. 1,7 kg, die Hanteln als Punktmassen. Beim erneuten Andrehen wirkt wieder ein äußerer Anstoß.</li>'+
    '<li><b>Fahrradkreisel</b> · Ein Helfer dreht das Rad bei festgehaltenem Schemel an. Dann lässt er los. Mit „Neu andrehen“ wiederholst du das bei der aktuellen Achsenlage.</li>'+
    '<li>0° bedeutet waagrechte Achse. Bei +90° zeigt der orange markierte Griff nach oben, bei −90° nach unten. Vergleiche die Drehzahl des Schemels bei beiden Stellungen.</li>'+
    '<li>Ohne äußeres Drehmoment bleibt der senkrechte Drehimpuls erhalten. Im Modell gilt L = J · Ω + Jᵣ · ω · sin(α). Ω gehört zum Schemel, ω zum Rad relativ zum Griff.</li>'+
    '<li>Modellwerte in kg·m² für die Trägheitsmomente von Person und Schemel einschließlich der Bahn des Rades (4,0) und für das Rad selbst (axial 0,11 und quer 0,06). Beim Kreisel ist die Trägheit der Arme im Grundwert enthalten. Beide Versuche vernachlässigen Reibung.</li>';
  constructor(app) {
    super();
    // beide stehen in A313 oben auf den Schränken
    freistehend(app,{modell:'prandtlschemel',name:'Drehscheibe nach Prandtl mit Schemel',raum:'A313',ort:[15.09,2.06,.205],u:['prandtl']});
    freistehend(app,{modell:'fahrradkreisel',name:'Fahrradkreisel für den Drehstuhl nach Prandtl',raum:'A313',ort:[11.77,2.06,.27],u:['prandtl']});
    const teil=t=>['prandtlschemel','fahrradkreisel'].includes(t.modell);
    this.richteEin(app,{name:this.titel,kurz:'Prandtl-Versuch',modell:'prandtlversuch',
      mass:[1.86,1.61,1.86],teile:teil,einzeln:teil});
    for(const t of this.einzeln)t.geraet.ausHand=true;
    this.t.griffmass=[.61,1.59,.61];
    this.d=new Drehimpuls();
    this.h=new Hantelversuch();
    this.beginne();
    const d=this.d,h=this.h;
    const rad=[
      tasten(knopf(()=>d.drehzahl?'Neu andrehen':'Rad andrehen',()=>this.starte(),true),
        knopf('Rad wenden',()=>this.wende())),
      this.regler('Achse kippen','neigung',-90,90,5,'°',0,v=>this.kippe(v)),
      this.wahl('Achse','lage',['−90°','Waagrecht','+90°'],i=>this.kippe((i-1)*90)),
      this.regler('Startdrehzahl','start',60,360,15,'U/min'),
      {art:'werte',liste:[['Fahrradkreisel',()=>d.drehzahl+' U/min']]}
    ];
    const hanteln=[
      tasten(knopf(()=>h.gesamt?'Neu andrehen':'Schemel andrehen',()=>this.starte(),true)),
      tasten(knopf('Arme anziehen',()=>this.bewege(0)),knopf('Arme ausstrecken',()=>this.bewege(1))),
      {art:'werte',liste:[['Schemel',()=>zahl(h.touren,2)+' U/min']]},
      this.regler('Armstreckung','streckung',0,100,1,'%',0,v=>this.bewege(v/100)),
      this.regler('Startdrehzahl','anstoss',2,12,1,'U/min'),
      {...this.regler('Masse pro Hantel','gewicht',1,5,.5,'kg',1,v=>h.masse=v),fest:()=>!!h.gesamt},
      {art:'werte',liste:[
        ['Trägheitsmoment',()=>zahl(h.traegheit,2)+' kg·m²'],
        ['Drehimpuls',()=>zahl(h.gesamt,2)+' kg·m²/s']
      ]}
    ];
    this.felder=[
      this.wahl('Versuch','modus',['Fahrradkreisel','Hanteln'],i=>this.wechsle(i)),
      ...rad.map(f=>({...f,wenn:()=>!this.modus})),
      ...hanteln.map(f=>({...f,wenn:()=>this.modus})),
      this.wahl('Drehsinn','vorzeichen',['Vorwärts','Rückwärts'],i=>{this.vorzeichen=i;if(this.dreht)this.starte();}),
      {art:'werte',wenn:()=>!this.modus,liste:[
        ['Schemel',()=>zahl(d.touren,2)+' U/min'],
        ['Drehwinkel Schemel',()=>zahl(d.phi*180/Math.PI,0)+'°']
      ]},
      tasten(knopf(()=>this.aktiv.pause?'Weiter':'Pause',()=>this.aktiv.pause=!this.aktiv.pause,false,()=>!this.dreht&&!this.bewegt),
        knopf('Zurücksetzen',()=>this.beginne(this.modus)))
    ];
  }
  beginne(modus=0){
    this.modus=modus;
    this.d.neu();this.h.neu();
    this.start=180;this.anstoss=5;this.vorzeichen=0;
  }
  get aktiv(){return this.modus?this.h:this.d;}
  get dreht(){return this.modus?!!this.h.gesamt:!!this.d.drehzahl;}
  get bewegt(){return this.modus?this.h.weite!==this.h.ziel:this.d.achse!==this.d.ziel;}
  get streckung(){return Math.round(this.h.ziel*100);}
  get gewicht(){return this.h.masse;}
  get neigung(){return this.d.ziel;}
  get lage(){return [-90,0,90].indexOf(this.neigung);}
  wechsle(i){
    if(i===this.modus)return;
    this.beginne(i);
    this.aktualisiere(0);
    this.meldeGriffe(true);
    this.app.geraeteplatz.passe();
  }
  starte(){this.aktiv.andrehen((this.vorzeichen?-1:1)*(this.modus?this.anstoss:this.start));}
  kippe(w){this.d.ziel=w;this.d.pause=false;}
  wende(){this.kippe(this.neigung>0?-90:90);}
  bewege(weite){this.h.ziel=weite;this.h.pause=false;}
  tipp(){
    const d=this.d;
    if(this.aktiv.pause)return 'Die Bewegung ist angehalten. Ziehe im Bild, um den Aufbau von einer anderen Seite zu betrachten.';
    if(this.modus){
      if(!this.dreht)return 'Wähle die Masse der Hanteln und drehe den Schemel an. Tippe auf eine Hantel, um beide Arme zu bewegen.';
      return 'Vergleiche Drehzahl und Drehimpuls bei angezogenen und ausgestreckten Armen. Mit „Zurücksetzen“ kannst du die Masse neu wählen.';
    }
    if(!d.drehzahl)return 'Drehe das Rad an und kippe dann die Achse. Beobachte die rote Markierung am Drehteller.';
    if(Math.abs(d.drehzahl)!==this.start)return 'Mit „Neu andrehen“ übernimmst du die neue Startdrehzahl bei festgehaltenem Schemel.';
    return d.ziel===0?'Kippe die Achse in beide Richtungen. Wann wechselt der Schemel seinen Drehsinn?':
      'Drehe das Rad bei senkrechter Achse neu an und wende es dann um 180°. Vergleiche mit der Drehung aus der Waagrechten.';
  }
  baueAuf() {
    const a=this.app;
    if(a.escape?.laeuft||a.tour?.laeuft||(lehr.hand&&!this.einzeln.includes(lehr.hand)))return;
    if(a.steuerung.raum!=='A313'){a.melde('Der Drehstuhl wird auf dem freien Boden in A313 aufgebaut.');return;}
    if(this.t.draussen){this.hole();return;}
    const o=lehr.freierBoden('A313',[[14.26,3.89],[14.35,4.55],[14.36,5.55],[14.29,6.51]],.93,this.einzeln);
    if(!o){a.melde('Schaffe neben den Rolltischen Platz für den Drehstuhl.');return;}
    if(lehr.hand)lehr.legeZurueck();
    this.beginne();
    this.stelleAuf(o,.45,()=>{if(a.steuerung.aktiv)this.hole();});
  }
  stelleAuf(...w){holeFigur(this.app,this);return super.stelleAuf(...w);}
  blick(abstand=2){
    // Beim Heranzoomen von Schemel und Beinen zu Armen und Gesicht schwenken.
    const nah=weich((1.56-abstand)/1.07);
    return {mitte:this.welt(0,.8+.535*nah,.05),w:this.t.ort.g,a:.64,b:.27,
      breite:this.modus?2.5:1.93,hoch:this.modus?2.24:2.04,von:.7,bis:2.8};
  }
  baueTeile(g,k,r) {
    const szene=this.szene=prandtlModell(werkbank(g,k,r));
    szene.zeige(false);
    fotosBereit().then(()=>{szene.zeige(true);this.app.unruhe(600);});
    this.griff(this.szene.halter,[.48,.5,.5],[0,0,0],
      ()=>this.d.drehzahl?'Rad wenden':'Rad andrehen',()=>this.d.drehzahl?this.wende():this.starte());
    for(const g of this.szene.hanteln)this.griff(g,[.24,.15,.15],[0,0,0],
      ()=>this.h.ziel>.5?'Arme anziehen':'Arme ausstrecken',()=>this.bewege(this.h.ziel>.5?0:1));
    this.aktualisiere(0);
  }
  meldeGriffe(an){
    super.meldeGriffe(an);
    // Die unsichtbaren Trefferflächen der anderen Variante dürfen keine Klicks abfangen.
    if(an)for(const g of this.griffe){
      const istRad=g.parent===this.szene.halter;
      if(this.modus ? istRad : !istRad)g.userData.aktion.raeume=[];
    }
  }
  aktualisiere(dt) {
    this.aktiv.schritt(dt);
    this.szene.stelle(this.aktiv,this.modus);
    return !this.aktiv.pause&&(this.dreht||this.bewegt);
  }
}
