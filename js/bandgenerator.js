import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { bandgenerator, datenblatt } from './elektrostatik.js';
import { kugel, tief } from './nachbau.js';
import { werkbank, leiste, netzstecker, leitung, leuchten } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { GERAEUSCH } from './ton.js';

const B=-.092, Y=.423, R=.115, A=[-.15,.036,-.17];
function funkenkugel(s) {
  s.zyl('schwarz',.049,.016,0,.009,0,{n:40,r2:.037}).zyl('chrom',.006,.082,0,.049,0)
    .zyl('chrom',.0027,.36,0,.24,0).zyl('gruen',.007,.014,0,.03,.008,tief);
  kugel(s,'chrom',.021,0,Y,0,36);
}
function versuch(s) {
  bandgenerator(s.ort(B-.055,0,0,180),true);
  s.ort(0,0,0);
  for(let i=0;i<6;i++)s.kasten('schwarz',.04,.0025,.001,-.237,.055+.009*i,.061);
  s.kasten('schwarz',.018,.024,.004,-.178,.074,.061).kasten('gruen',.011,.012,.004,-.178,.077,.064);
  s.zyl('gruen',.006,.016,-.151,.044,.04,tief);
  leiste(s,A[0],A[2],.235);
  leitung(s,'schwarz',[[-.264,.046,0],[-.293,.039,0]],[[-.343,.004,.046],[-.359,.004,-.123],[-.215,.024,-.211]],netzstecker(s,A[0],A[2]),.003);
}
Object.assign(MODELLE,{funkenkugel:{baue:funkenkugel},bandversuch:{baue:versuch,schatten:[.23]}});
export class Bandversuch extends Messplatz {
  titel='Bandgenerator';
  wissen='<li>Der Motor treibt ein isolierendes Band an. An der oberen Rolle gelangt die Ladung über einen Kamm auf die große Metallhaube.</li><li>Die kleine Kugel ist mit dem Fuß des Generators verbunden. Verändere den Abstand und beobachte die Zeit zwischen zwei Überschlägen.</li><li>Das Modell berücksichtigt Ladungsverlust und eine mit dem Abstand wachsende Durchschlagspannung. Die Leuchtdauer ist zur Beobachtung verlängert.</li>';
  constructor(app) {
    super();
    const teil=t=>['bandgenerator','funkenkugel'].includes(t.modell);
    this.richteEin(app,{name:'Bandgenerator mit Entladekugel',kurz:'Bandgenerator',modell:'bandversuch',
      leiste:A,mass:[.66,.55,.44],teile:teil,einzeln:teil});
    for(const t of this.einzeln) if(t.modell==='funkenkugel')datenblatt(t,['Entladekugel','Metallkugel auf leitendem Stativ.','Mit V zusammen mit dem Bandgenerator aufbauen. Der Abstand zur Haube ist verstellbar.','bandgenerator']);
    this.beginne();
    this.felder=[tasten(this.schalter,knopf('Entladen',()=>{this.q=this.rest=0;})),
      this.regler('Kugelabstand','spalt',5,120,1,'mm'),this.regler('Bandgeschwindigkeit','tempo',0,100,5,'%'),
      {art:'werte',liste:[['Funken',()=>this.zaehler],['Zeit zwischen Funken',()=>this.intervall?this.intervall.toFixed(2).replace('.',',')+' s':'–']]},
      tasten(knopf('Zähler zurücksetzen',()=>{this.zaehler=this.intervall=this.zeit=0;}))];
  }
  beginne(){this.an=true;this.spalt=52;this.tempo=80;this.q=this.rest=this.weg=this.zaehler=this.intervall=this.zeit=0;}
  blick(){return {mitte:this.welt(-.067,.223,.018),w:this.t.ort.g,a:.15,b:.23,breite:.87,hoch:.808,von:.42,bis:2.1};}
  tipp(){
    if(!this.laeuft||!this.tempo)return 'Das Band steht. Schalte den Motor ein und stelle die Geschwindigkeit ein.';
    return this.tempo*1.6<=this.spalt?'Der Ladungsverlust verhindert den Überschlag. Schiebe die Kugel näher heran.':'Vergrößere den Spalt. Wie verändert sich die Zeit zwischen den Funken?';
  }
  baueTeile(g,k,r) {
    const W=werkbank(g,k,r);
    this.pol=W.gruppe(funkenkugel);
    this.griff(this.pol,[.09,.45,.085],[0,.225,0],()=>'Abstand ändern',()=>{this.spalt=this.spalt>=110?10:this.spalt+10;});
    this.griff(g,[.127,.122,.128],[-.213,.07,0],this.schalter.text,this.schalter.tun);
    this.licht=W.punkt(.026,0x55ff80,-.178,.077,.07);
    this.marken=Array.from({length:11},()=>W.gruppe(s=>s.kasten('karton',.051,.004,.001,0,0,0),B,0,.022));
    this.rolle=W.gruppe(s=>s.kasten('schwarz',.065,.003,.043,0,0,0),B,.054,0);
    this.erde=W.gruppe(s=>leitung(s,'gelb',[[-.151,.044,.037],[-.151,.044,.096]],[[-.117,.005,.176],[.017,.005,.22],[.115,.005,.17]],[[.1,.03,.01],[.1,.022,.05]]));
    const punkte=Array.from({length:21},(_,i)=>[i/20,i&&i<20?.005*Math.sin(i*2.7):0,.002*Math.sin(i*3.1)]);
    this.blitz=new THREE.Group();g.add(this.blitz);this.blitz.position.set(B+R-.001,Y,0);
    for(const [d,color,opacity] of [[.0034,0x7867ff,.63],[.00145,0xffffff,1]]){
      const pfad=new THREE.CatmullRomCurve3(punkte.map(p=>new THREE.Vector3(...p)));
      W.eben(new THREE.TubeGeometry(pfad,42,d,6),leuchten({color,opacity}),0,0,0,this.blitz).renderOrder=opacity===1?6:5;
    }
    this.hof=W.punkt(.133,0xa38dff,0,Y,0);this.aktualisiere(0);
  }
  aktualisiere(dt) {
    const d=this.spalt/1000,x=B+R+.021+d,v=this.laeuft?this.tempo/100:0;
    this.pol.position.x=x;this.erde.scale.x=(x+.151)/.251;this.erde.position.x=.151*(this.erde.scale.x-1);
    this.licht.visible=this.laeuft;this.weg=(this.weg+dt*v*.13)%.033;
    this.marken.forEach((g,i)=>{g.position.y=.054+i*.033+this.weg;g.visible=g.position.y<.365;});
    this.rolle.rotation.x+=dt*v*6.2;
    this.rest=Math.max(0,this.rest-dt);this.zeit+=dt;
    // Q wird in Einheiten der zum Überschlag bei 1 mm nötigen Ladung geführt.
    this.q+=(160*v-this.q)*(1-Math.exp(-dt/3));
    if(!this.rest && this.q>=this.spalt){
      this.rest=.112;this.q=0;if(this.zaehler++)this.intervall=this.zeit;this.zeit=0;
      const abstand=this.welt(B,Y,0).distanceTo(this.app.kamera.position);
      if(abstand<6)GERAEUSCH.funke(0,1.45/(1+.22*abstand**2));
    }
    this.blitz.visible=this.hof.visible=!!this.rest;this.blitz.scale.x=d+.002;
    this.blitz.rotation.x=this.zaehler*2.4+this.rest*11;
    this.hof.position.x=B+R+d/2;this.hof.material.opacity=this.rest*8;
    return !!(v||this.rest||this.q>.05);
  }
}
