import * as THREE from 'three';
import { Lichtplatz } from './lichtbank.js';
import { werkbank, klemm, zahl, leuchten } from './versuchsaufbau.js';
import { knopf, tasten } from './messgeraete.js';
import { MODELLE } from './modelle.js';
import { moebel } from './beweglich.js';
import { verwende } from './lehrmittel.js';
import { LABOR } from './laborauftraege.js';
import { dauerton } from './ton.js';
import { mitLabornetz,LABORNETZ } from './labornetz.js';
import { kehrseite } from './netzanschluss.js';

export const werte=(...liste)=>({art:'werte',liste});
export const anzeige=(name,h,zeichne,klick)=>({art:'bild',b:340,h,name,zeichne,klick});
export const schalt=(p,key,aus,ein)=>knopf(()=>p[key]?ein:aus,()=>p[key]=!p[key]);
export const farben=['#64e8ca','#ffc66a','#8dbbff'];
export function kurve(g,von,bis,f,farbe=farben[0],n=360){
  g.strokeStyle=farbe;g.lineWidth=1.8;g.beginPath();
  for(let i=0;i<=n;i++){const x=von+(bis-von)*i/n;g.lineTo(x,f(x));}g.stroke();
}
export function diagramm(g,min,max,marke,oben,unten,einheit,achsen,kurven) {
  g.fillStyle='#101e30';g.fillRect(0,0,340,155);
  const x=v=>34+290*(v-min)/(max-min),y=v=>125-103*(v-unten)/(oben-unten);
  g.font='11px sans-serif';g.textAlign='center';g.fillStyle='#c0d0e0';
  for(let i=0;i<=4;i++){
    const a=34+290*i/4,b=125-103*i/4;
    g.fillStyle='#304259';g.fillRect(a,22,1,104);g.fillRect(34,b,291,1);
    g.fillStyle='#ccdae7';g.fillText(+((max-min)*i/4+min).toFixed(2)+'',a,142);
    g.fillText(+((oben-unten)*i/4+unten).toFixed(2)+'',16,b+3);
  }
  g.textAlign='left';g.fillText(einheit,9,14);g.textAlign='right';g.fillText(achsen,325,14);
  for(const [i,f] of kurven.entries())kurve(g,34,324,a=>y(f(min+(a-34)/290*(max-min))),farben[i]);
  if(marke==null)return;
  g.fillStyle='#fff9';g.fillRect(x(marke),21,1,104);
  g.fillStyle='#ffd069';g.beginPath();g.arc(x(marke),y(kurven[0](marke)),3.6,0,Math.PI*2);g.fill();
}
// Zylinder mit variabler Länge für Leitungen, Lichtstrahlen und Fäden.
export function verbindung(W,farbe,r=.0015,gruppe=W.g){
  const n=W.eben(new THREE.CylinderGeometry(r,r,1,8),leuchten({color:farbe}),0,0,0,gruppe);
  const oben=new THREE.Vector3(0,1,0),d=new THREE.Vector3();
  return (a,b,an=true,licht)=>{
    n.visible=!!an;if(!an)return;
    if(licht)n.material.color.set(licht);
    d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);n.scale.y=d.length();
    n.position.set(...a).addScaledVector(d,.5);n.quaternion.setFromUnitVectors(oben,d.normalize());
  };
}
MODELLE.labormatte={baue:s=>s.kasten('labblech',1.14,.005,.575,0,.0025,0),schatten:[.1]};
export class Laborplatz extends mitLabornetz(Lichtplatz) {
  constructor(app,key,name,tisch,teile,u,hoehe=.4,raum='A316'){
    super();
    this.key=key;this.reihe=LABOR[key];this.teileJeArt=teile;
    const t=moebel.find(t=>t.raum===raum&&t.plan.x===tisch[0]&&t.plan.z===tisch[1]);
    const bisher=t.aktion.geraet;
    this.init(app,'labormatte',name,teile.flat(),u,tisch,[1.18,hoehe,.61],undefined,raum);
    // Der Stammtisch darf weiterhin seinen bisherigen Versuch direkt anbieten.
    if(bisher)t.aktion.geraet=bisher;
    this.t.stellmass=this.t.mass.clone();
    if(LABORNETZ[key])this.t.kehrseite=kehrseite; // Buchsen zur Wandsteckdose
    this.vorrat=this.einzeln;
    this.reserviere();
  }
  reserviere(){
    if(!this.vorrat)return;
    const namen=this.teileJeArt[this.art]||this.teileJeArt[0], alt=this.einzeln;
    this.einzeln=this.vorrat.filter(t=>namen.includes(t.modell));
    if(this.steht){
      // Ein weiteres aufgebautes Experiment kann dieselben Geräte verwenden.
      const anderswo=t=>this.app.aufbauten.some(v=>v!==this&&v.steht&&v.einzeln.includes(t));
      verwende(alt.filter(t=>!this.einzeln.includes(t)&&!anderswo(t)),false);
      verwende(this.einzeln,true,true);
    }
  }
  beginne(){this.waehle(0,false);}
  waehle(i,neu=true){
    this.tonAus();
    Object.assign(this,{art:i,v:this.reihe[i],an:false,nah:0,zeit:0,liste:[],ton:false,auto:false});
    this.reserviere();
    const wahl=this.reihe.length>1?[{art:'liste',name:'Versuch',gruppen:[[this.titel,this.reihe.map((v,j)=>[String(j),v.titel])]],lies:()=>String(this.art),stelle:j=>this.waehle(+j)}]:[];
    this.felder=[...wahl,...this.felderFuer(i)];
    if(neu){this.neu();this.app.geraeteplatz.neu(true);}
  }
  blick(){return this.nah?this.ausschnitt(0,.1,0,1.27,.68,0,1.49):this.ausschnitt(0,.14,0,1.37,.7,-.21,.52);}
  tipp(){return this.hinweis||this.v.schritte[0];}
  baueTeile(g,k,r){
    g.position.y=.006;
    const W=werkbank(g,k,r);
    W.teil=(id,...ort)=>W.gruppe(s=>MODELLE[id].baue(s),...ort);
    this.W=W;this.netzteile=null;this.netzstand='';
    this.T={};this.bauen(W,this.T);this.neu();
  }
  aktualisiere(dt=0){
    // Bewegungen und Tonausgabe pausieren beim Verlassen des Platzes.
    const aktiv=this.app.geraeteplatz?.geraet===this;
    if(aktiv)this.zeit+=dt;
    if(aktiv || dt===0)this.zeigen(this.T,aktiv?dt:0);
    return aktiv;
  }
  tonAus(){dauerton(0,0,this.key);}
  geschlossen(){this.tonAus();this.ton=false;this.auto=false;this.nah=0;this.zeigen(this.T,0);super.geschlossen();}
  griffX(g,key,von,bis,faktor,hint,mass=[.1,.23,.1],ort=[0,.11,0],stell=v=>this[key]=v){
    this.ziehgriff(g,mass,ort,()=>hint,{entlang:[1,0,0],beginn:()=>this[key],zieh:(d,v)=>stell(klemm(v+d*faktor,von,bis)),wenn:()=>g.visible&&!this.nah});
  }
  messung(name,key,min,max,step,einh,n,oben,fn,spalten,ablesen){
    const stelle=x=>{this.auto=false;this[key]=klemm(Math.round(x/step)*step,min,max);};
    this.scan={key,min,max};
    return [this.regler(name,key,min,max,step,einh,n,stelle),
      tasten(knopf(()=>this.auto?'Messfahrt anhalten':'Messfahrt starten',()=>{if(!this.auto){this[key]=min;this.an=true;}this.auto=!this.auto;})),
      anzeige(name+' und Spannung',155,g=>diagramm(g,min,max,this[key],typeof oben==='function'?oben():oben,0,'U / V',name+' / '+einh,[x=>this.an?fn(x):0]),x=>stelle(min+(x-34)/290*(max-min))),
      werte(['Empfänger',()=>this.an?zahl(fn(this[key]),3)+' V':'aus']),
      ...this.notizen(spalten,ablesen)];
  }
  fahre(dt){
    if(!this.an)this.auto=false;
    if(this.auto){
      const {key,min,max}=this.scan;
      this[key]=Math.min(max,this[key]+dt*(max-min)/12);
      if(this[key]>=max)this.auto=false;
    }
  }
}
