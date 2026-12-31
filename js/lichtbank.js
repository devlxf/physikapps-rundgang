import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { lage } from './mechanikteile.js';
import { leinwand } from './material.js';
import { quer, schrift, seiten, bild } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { Aufbau, werkbank, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { bank, laeufer, laser, einsatz, rahmen, halogen, glimmer, hg } from './lichtgeraete.js';
import { quelle } from './hallwachs.js';
import { LASER, BLENDEN, beugungsprofil, bildweite, ringlicht, HG } from './wellenoptik.js';
import { LASERVERSUCHE } from './schrankoptikversuche.js';

const { PI, abs, round, max, min, hypot } = Math, H = .21;
const auf = (s,x,fn,y=0,z=0)=>lage(s,[x,y,z],[],fn);
export function bildschirm(W,b,h,x,y,z,tex,w=0,ziel) {
  const m = W.eben(new THREE.PlaneGeometry(b,h),leuchten({map:tex}),x,y,z,ziel);
  m.rotation.y=w;return m;
}
function schirm(s,b,h,y) {
  s.kasten('lgelox',.09,.009,.12,0,.005,0).zyl('metall',.005,y-h/2,0,(y-h/2)/2,0)
    .kasten('lgelox',.008,h+.008,b+.008,0,y,0);
}
const POHLNETZ=[.29,.06,-.257,0],BANKNETZ=[-.44,.15,-.051,0];
// Aufbauten mit Netzkabel direkt am Gerät: anker = Buchse an der Rückseite
export const kaltgeraet=(s,[x,y,z],w=0)=>s.kasten('schwarz',.026,.019,.02,x-Math.sin(w)*.009,y-.009,z+.002-Math.cos(w)*.009,0,w);
export const amStrom=(Basis,buchse)=>class extends Basis{get anker(){return buchse;}set anker(v){}verbinde(eile=0){Aufbau.prototype.verbinde.call(this,eile);}zieheKabel(dt){this.stromAus();return Aufbau.prototype.zieheKabel.call(this,dt);}};
export class Lichtplatz extends Messplatz {
  verbinde() {} zieheKabel() { return false; }
  init(app,modell,titel,teile,u,tisch,mass,auch=()=>false,raum='A316') {
    this.titel=titel;
    const mein=t=>teile.includes(t.modell) || t.modell==='lgeinsatz' && auch(t);
    this.richteEin(app,{ name:titel,kurz:titel,modell,mass,stamm:[raum,...tisch],teile:mein,einzeln:t=>mein(t)||auch(t) });
    this.t.u=[u]; this.t.griffmass=mass; this.beginne();
  }
  sicht(werte) { return this.wahl('Blick','nah',werte,i=>{ this.nah=i;this.app.geraeteplatz.passe(true); }); }
  ausschnitt(x,y,z,breite,hoch,a=0,b=.32,von=.21) {return {mitte:this.welt(x,y,z),breite,hoch,a,b,w:this.t.ort.g,von,bis:2.5};}
  notizen(spalten,lesen,gesperrt=()=>!this.an) {
    return [tasten(knopf('Messwert eintragen',()=>{this.liste.push(lesen());if(this.liste.length>8)this.liste.shift();},true,gesperrt),
      knopf('Löschen',()=>{this.liste=[];})),
    {art:'bild',name:'Letzte acht Messwerte',b:340,h:199,wenn:()=>this.liste.length>0,zeichne:(g,b,h)=>tabelle(g,b,h,spalten.map((t,i)=>[t,(i+.5)*b/spalten.length]),this.liste)}];
  }
  aktualisiere() {
    const k=this.zustand().join(); if(k===this.alt)return false;
    this.alt=k; this.zeige(); return true;
  }
  neu() { this.alt=null;this.aktualisiere(); }
}

// Der Schirm ist abseits der Schiene frei verschiebbar. Der Messschieber sitzt in der vergrößerten Schirmansicht.
// Auf der Textur ist das Lichtband über der Mitte, darunter sitzt das Lineal.
const LX=-.3, SB=.283, SH=.177, SY=H-(640-542)*SH/1280, VORNE=.0046;
function strahlenfaecher(W,pixel){
  const gruppe=new THREE.Group();
  gruppe.position.set(LX,H,0);W.g.add(gruppe);
  const geo=new THREE.PlaneGeometry(1,1,1,pixel);
  const alpha=new THREE.BufferAttribute(new Float32Array(8*(pixel+1)).fill(1),4);
  geo.setAttribute('color',alpha);
  for(let i=0;i<=pixel;i++){
    const z=(i/pixel-.5)*SB;
    geo.attributes.position.setXYZ(2*i,0,0,0);
    geo.attributes.position.setXYZ(2*i+1,1,0,z);
  }
  const band=W.eben(geo,leuchten({vertexColors:true,side:THREE.DoubleSide}),0,0,0,gruppe);
  const rohr=new THREE.CylinderGeometry(1,1,1,8),strahlen=[];
  return {gruppe,zeichne({I,spitzen},laenge,farbe){
    band.scale.x=laenge;band.material.color.set(farbe);
    for(let i=0;i<=pixel;i++){
      const hell=I[i]**.45;
      alpha.setW(2*i,.48*hell);alpha.setW(2*i+1,.32*hell);
    }
    alpha.needsUpdate=true;
    // Schwache Nebenmaxima anheben, dunkle Richtungen bleiben frei.
    for(const s of strahlen)s.visible=false;
    for(const [j,{u,hell}] of spitzen.entries()){
      const s=strahlen[j]??=W.eben(rohr,leuchten({}),0,0,0,gruppe);
      const z=u*SB, r=.00055+.00088*hell**.35;
      s.visible=true;s.material.color.set(farbe);s.material.opacity=.3+.65*hell**.28;
      s.position.set(laenge/2,0,z/2);
      s.scale.set(r,hypot(laenge,z),r);
      s.rotation.set(0,-Math.atan2(z,laenge),-PI/2,'YXZ');
    }
  }};
}
MODELLE.laserplatz={ baue(s) {
  auf(s,-.18,bank);
  for(const x of [-.466,LX]) auf(s,x,q=>laeufer(q,H-.014));
  auf(s,LX,rahmen,H);
  s.rohr('schwarz',[[-.559,H,0],[-.592,.144,0],[-.58,.012,-.13],[-.45,.004,-.18],[-.308,.017,-.17]],.0022)
    .kasten('lgelox',.076,.035,.05,-.27,.018,-.17);
  s.kasten('metall',.95,.002,.025,.175,.001,.153);
  bild(s,'lglineal',.95,.025,.175,.0022,.153,-PI/2);
},schatten:[.25]};
export class Laserbank extends Lichtplatz {
  wissen='<li>Die Einsätze sind mit Spaltbreite b und Mittenabstand d in mm beschriftet. Das Gitter hat 100 Linien auf 1 cm. Die grüne Quelle trägt die Aufschrift 532 nm, für Rot ist 650 nm angenommen.</li><li>Am Gitter gilt d · sin α = k · λ. Beim Einzelspalt gilt b · sin α = k · λ für die dunklen Stellen ab k = 1. Mit tan α = x/L kommst du vom Schirm zum Winkel.</li><li>Die senkrechten Spalte erzeugen die horizontale Beugungsfigur. Der Schirm vergrößert den Ausschnitt und hebt schwache Nebenmaxima an. Bei N Spalten überlagert die Einzelspalthülle die Interferenz. Für λ am Gitter miss von der Mitte zur ersten Ordnung. Die eingeblendeten Linien markieren Richtungen heller Maxima im Fernfeld. Der Lichtfächer ist wie der Schirm quer vergrößert. Die Winkel lassen sich mit der Schirmskala und L bestimmen.</li>';
  constructor(app) {
    super();this.init(app,'laserplatz','Laser · Beugung',['lasergruen','laserrot','wespaltkasten','lgrahmen','lgfassung'],'laserbank',[5.25,20.15],[1.28,.34,.45],
      t=>['loptbank','lgreiter'].includes(t.modell)||t.kiste?.modell==='wespaltkasten'&&t.extra.typ!=='Linse');
  }
  waehleTeil(t) {
    if(t.modell==='laserrot'||t.modell==='lasergruen')this.rot=+(t.modell==='laserrot');
    if(t.modell==='lgeinsatz' && t.extra.i<7)this.typ=t.extra.i<3?t.extra.i:t.extra.i-3;
    this.neu();
  }
  beginne(){this.wege=false;this.waehle(0,false);}
  waehle(i,neu=true){
    Object.assign(this,{v:LASERVERSUCHE[i],art:i,rot:i===1?1:0,typ:0,L:800,links:i===2?-2:0,rechts:i===1?4:i===2?2:1,an:true,nah:0,liste:[],lupe:i===0?2:1});
    this.backe=(k,x)=>{
      const mitte=this.breite/2;
      this[k]=klemm(round(100*x)/100,k==='links'?-mitte:this.links,k==='links'?this.rechts:mitte);
    };
    const marken=['links','rechts'].map((k,j)=>this.regler(j?'Rechte Marke':'Linke Marke',k,-this.breite/2,this.breite/2,.01,'mm',2,x=>this.backe(k,x)));
    this.felder=[
      this.wahl('Blende','art',['Doppelspalt','Gitter','Einzelspalt'],j=>this.waehle(j)),
      this.wahl('Laser','rot',['Grün · 532 nm','Rot']),
      ...(i===1?[{art:'werte',liste:[['Gitter',()=>'100 Striche/cm · d = 0,10 mm']]}]:[this.wahl(i===0?'Spaltzahl · Breite / Abstand in mm':'Spaltbreite in mm','typ',i===0?['2 · 0,25/0,50','2 · 0,25/0,75','3 · 0,25/0,50','4 · 0,25/0,50']:['0,2','0,3','0,4'])]),
      this.sicht(['Bank','Schirm','Blende','Von oben']),
      tasten(knopf(()=>this.wege?'Strahlengang ausblenden':'Strahlengang einblenden',()=>{
        this.wege=!this.wege;
        if(this.wege&&this.nah===1){this.nah=0;this.app.geraeteplatz.passe(true);}
      },true),this.schalter),
      this.wahl('Ausschnitt auf dem Schirm','lupe',['40 mm','16 mm','8 mm'],j=>{
        this.lupe=j;this.links=klemm(this.links,-this.breite/2,this.breite/2);this.rechts=klemm(this.rechts,-this.breite/2,this.breite/2);
        for(const m of marken){m.min=-this.breite/2;m.max=this.breite/2;}
        this.app.geraeteplatz.neu();
      }),
      {art:'bild',name:'Beugungsbild und Messmarken',b:340,h:149,zeichne:(g,b,h)=>g.drawImage(this.muster.image,0,208,2048,896,0,0,b,h),
        klick:x=>{const p=(x-170)/340*this.breite;this.backe(p<(this.links+this.rechts)/2?'links':'rechts',p);}},
      {art:'werte',liste:[['Abstand Δx',()=>zahl(this.delta,2)+' mm'],
        [i===2?'Winkel bis zum Minimum':'Winkel aus Δx',()=>zahl(this.winkel*180/PI,3)+'°'],
        ...(i===1?[['λ aus Δx und L',()=>zahl(1e5*Math.sin(this.winkel))+' nm']]:[])]},
      this.regler('Schirmweite L','L',550,890,5,'mm',0,x=>{this.L=x;if(this.nah===1)this.app.geraeteplatz.passe(true);}),
      ...marken,
      ...this.notizen(['Licht','Blende','L / mm','Δx / mm'],()=>[this.rot?'Rot':'Grün',i===1?'Gitter':i===2?zahl(this.blende[0],1):this.blende[2]+' × '+zahl(this.blende[1],2),this.L,zahl(this.delta,2)])
    ];
    if(neu){this.neu();this.app.geraeteplatz.neu(true);}
  }
  get delta(){return abs(this.rechts-this.links);}
  get winkel(){return Math.atan(this.delta/(this.art===2?2:1)/this.L);}
  get breite(){return [40,16,8][this.lupe];}
  get blende(){return BLENDEN[this.art][this.typ];}
  tipp(){return this.wege&&this.nah!==1?'Der Lichtfächer ist quer vergrößert. Die Linien zeigen helle Maxima. Miss die Positionen auf der Schirmskala.':'Ziehe in der Schirmansicht die farbigen Messmarken oder tippe im Bedienfeld ins Bild. Mit + und − stellst du auf 0,01 mm genau ein.';}
  blick(){
    if(this.nah===1)return this.ausschnitt(LX+this.L/1000,SY,0,.33,.213,-PI/2,.006,.19);
    if(this.nah===3)return this.ausschnitt(-.005,H,0,1.35,.49,-.13,1.32);
    // Auch die vorderen Klemmen müssen hinter der 60-mm-Nahgrenze der Kamera liegen.
    if(this.nah===2)return this.ausschnitt(LX,H,0,.132,.096,-1.04,.16,.127);
    return this.ausschnitt(-.016,.138,0,1.42,.54,-.74,.34);
  }
  baueTeile(g,k,r){
    const W=werkbank(g,k,r),T=this.T={};
    this.muster ||= leinwand(2048,1280,()=>{});
    T.faecher=strahlenfaecher(W,this.muster.image.width);
    T.laser=[0,1].map(i=>W.gruppe(s=>laser(s,i),-.466,H,0));
    T.einsatz=['Einzelspalt','Einzelspalt','Einzelspalt','Doppelspalt','Doppelspalt','Dreifachspalt','Vierfachspalt','Gitter']
      .map((t,i)=>W.gruppe(s=>einsatz(s,t,i),LX,H,0));
    T.schirm=W.gruppe(s=>{
      schirm(s,SB,SH,SY);
      s.kasten('hammer',.091,.011,.158,0,.008,0).zyl('lgelox',.013,.064,0,.044,0)
        .zyl('schwarz',.009,.02,0,.046,.017,{rx:PI/2,n:10});
      for(const v of seiten)s.kasten('alu',.012,.003,.29,0,SY+v*.094,0);
    });
    bildschirm(W,SB,SH,-VORNE,SY,0,this.muster,-PI/2,T.schirm);
    T.punkt=W.punkt(.024,'#55ff77',-.37,H,0);
    T.strahl=W.eben(new THREE.CylinderGeometry(.00075,.001,.074,12),leuchten({opacity:.64}),-.337,H,0);
    T.strahl.rotation.z=PI/2;
    // Die Öffnungen sind für die Nahansicht vergrößert. Der Leuchtfleck deckt alle Spalte ab.
    const fleck=leinwand(128,128,g=>{
      const hell=g.createRadialGradient(64,64,0,64,64,64);
      hell.addColorStop(0,'white');hell.addColorStop(.63,'#ffffffca');hell.addColorStop(1,'#ffffff00');
      g.fillStyle=hell;g.fillRect(0,0,128,128);
    });
    T.fleck=seiten.map(v=>{
      const m=W.eben(new THREE.PlaneGeometry(.018,.014),leuchten({map:fleck,opacity:v>0?1:.24,side:THREE.DoubleSide}),LX+v*.0006,H,0);
      m.rotation.y=-PI/2;return m;
    });
    this.griff(g,[.16,.037,.036],[-.466,H,0],()=> 'Laser umschalten',()=>{this.rot^=1;});
    T.marken=['links','rechts'].map(k=>this.ziehgriff(T.schirm,[.006,.096,.011],[-.008,H,0],
      ()=>'Messmarke verschieben',{entlang:[0,0,1],beginn:()=>this[k],zieh:(d,x)=>this.backe(k,x+d*this.breite/SB),wenn:()=>this.nah===1}));
    this.ziehgriff(T.schirm,[.024,.19,.29],[0,SY,0],()=> 'Schirm verschieben',{entlang:[1,0,0],beginn:()=>this.L,zieh:(d,v)=>{this.L=klemm(round((v+d*1000)/5)*5,550,890);},wenn:()=>!this.nah||this.nah===3});
    this.neu();
  }
  zustand(){return [this.an,this.rot,this.art,this.typ,this.L,this.links,this.rechts,this.lupe,this.wege,this.nah];}
  zeige(){
    const T=this.T;T.laser.forEach((v,i)=>v.visible=i===this.rot);T.einsatz.forEach((v,i)=>v.visible=i===(this.art===0?this.typ+3:this.art===1?7:this.typ));
    T.schirm.position.x=LX+this.L/1000;
    T.marken.forEach((m,j)=>m.position.z=SB*(j?this.rechts:this.links)/this.breite);
    T.strahl.visible=T.punkt.visible=this.an;
    T.strahl.material.color.copy(T.punkt.material.color.set(this.rot?'#ff3039':'#2dff60'));
    for(const f of T.fleck){f.visible=this.an;f.material.color.copy(T.strahl.material.color);}
    // Eine gemeinsame Textur und dieselbe x-Achse für den vergrößernden Messschirm und das Bedienfeld.
    const c=this.muster.image,g=c.getContext('2d'),b=c.width,span=this.breite, X=x=>b/2+x*b/span;
    const farbe=this.rot?'#ff3141':'#2dff75', [w,d,n]=this.blende;
    T.faecher.gruppe.visible=!!this.wege&&this.an&&this.nah!==1;
    const key=[span,this.L,this.rot,w,d,n].join();
    if(key!==T.profilKey){
      T.profilKey=key;
      T.profil=beugungsprofil(span,this.L,LASER[this.rot],this.blende,b);
      T.faecher.zeichne(T.profil,this.L/1000-VORNE,farbe);
    }
    g.fillStyle='#0a141e';g.fillRect(0,0,b,1280);
    g.fillStyle='#15293a';g.fillRect(0,0,b,187);g.fillRect(0,1117,b,163);
    schrift(g,[n===2?'DOPPELSPALT':'MEHRFACHSPALT','GITTER','EINZELSPALT'][this.art],65,98,68,'#e1f1ff',700,'left');
    schrift(g,'L = '+this.L+' mm',b-65,98,66,'#b3d2e7',500,'right');
    const beschriftung=this.art===0?n+' ×    b '+zahl(w,2)+'   d '+zahl(d,2)+' mm':this.art===1?'100 Striche/cm':'b = '+zahl(w,1)+' mm';
    schrift(g,beschriftung,68,1197,60,'#d7eafa',600,'left');
    schrift(g,span+' mm  ·  vergrößert',b-68,1197,60,'#95c9dc',500,'right');
    const skala=span===40?5:span===16?2:1;
    for(let i=-span*5;i<=span*5;i++){
      const x=X(i/10);g.fillStyle='#9fb7cd';g.fillRect(x-1,865,3,i%10?i%5?21:40:65);
      if(i%(10*skala)===0 && x>30 && x<b-30)schrift(g,zahl(i/10),x,991,59,'#d5e4f2');
      if(i%10===0){g.fillStyle='#1b2b39';g.fillRect(x,234,2,610);}
    }
    if(this.an){
      const leuchtband=g.createLinearGradient(0,286,0,798);
      for(const [x,a] of [[0,'00'],[.28,'16'],[.43,'88'],[.5,'ff'],[.57,'88'],[.72,'16'],[1,'00']])leuchtband.addColorStop(x,farbe+a);
      g.globalCompositeOperation='lighter';
      for(let i=0;i<b;i++){
        const I=T.profil.I[i];
        g.fillStyle=leuchtband;g.globalAlpha=min(1,I**.44*1.72);g.fillRect(i,286,1,512);
        g.fillStyle='#ffffff';g.globalAlpha=I**.72*.85;g.fillRect(i,535,1,14);
      }
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
    }
    for(const [v,x] of [[-1,this.links],[1,this.rechts]]){
      const p=X(x);g.fillStyle=v<0?'#ffd665':'#79e5ff';
      g.fillRect(p-2,295,4,563);
      for(const [y,a] of [[315,-1],[783,1]]){
        g.beginPath();g.moveTo(p,y);g.lineTo(p-33,y+a*65);g.lineTo(p+33,y+a*65);g.fill();
      }
    }
    schrift(g,'mm',b-74,1052,49,'#b7d4e5');
    this.muster.needsUpdate=true;
  }
}
const hell='#fffefa';
const O=-.264;
MODELLE.linsenplatz={baue(s){
  bank(s); auf(s,-.44,halogen,H-.109); kaltgeraet(s,BANKNETZ);
  s.kasten('hammer',.12,H-.109,.076,-.44,(H-.109)/2,0);
  auf(s,O,q=>laeufer(q,H-.04));
  s.kasten('lgelox',.005,.09,.078,O,H,0).kasten('papier',.001,.082,.07,O+.003,H,0);
  s.kasten('lgred',.001,.04,.006,O+.004,H,0);
  for(const v of seiten)s.kasten('lgred',.001,.019,.005,O+.004,H+.014,.006*v, v*.75);
}};
export class Linsenbank extends amStrom(Lichtplatz,BANKNETZ) {
  wissen='<li>Die Halogenleuchte beleuchtet einen 40 mm hohen Pfeil. Verschiebe Linse und Schirm entlang der Bank. Der Abstand zwischen Gegenstand und Linse heißt g, von der Linse zum Schirm misst du b.</li><li>Für ein scharfes Bild gilt 1/f = 1/g + 1/b. Die Vergrößerung beträgt b/g. Die Rechnung verwendet eine dünne Sammellinse.</li>';
  constructor(app){super();this.init(app,'linsenplatz','Abbildung auf der optischen Bank',['loptbank','lghalogen','lgreiter','lgmuffen','lgschiene','lgoptikschale'],'abbildung',[1.55,20.25],[1.12,.34,.4],t=>t.extra?.typ==='Linse');
    this.felder=[tasten(this.schalter),this.wahl('Sammellinse','linse',['20 mm','100 mm','150 mm'],i=>{this.linse=i;this.g=i===0?45:i===1?200:300;this.b=min(620-this.g,this.g+30);}),
      this.regler('Gegenstandsweite g','g',30,350,1,'mm',0,v=>{this.g=v;this.b=min(620-v,this.b);}),
      this.regler('Bildweite b','b',30,590,1,'mm',0,v=>{this.b=min(v,620-this.g);}),
      this.sicht(['Aufbau','Schirm']),{art:'bild',name:'Bild und Maßstab',b:340,h:210,zeichne:(g,b,h)=>g.drawImage(this.tex.image,0,0,b,h)},
      ...this.notizen(['f / mm','g / mm','b / mm'],()=>[this.f,this.g,this.b])];}
  waehleTeil(t){if(t.extra?.typ==='Linse')this.felder[1].stelle(t.extra.i-8);}
  beginne(){Object.assign(this,{g:200,b:156,linse:1,an:true,nah:0,liste:[]});}
  get f(){return [20,100,150][this.linse];}
  tipp(){return this.g===this.f?'Die Linse macht aus dem Licht jedes Gegenstandspunkts ein paralleles Bündel.':this.g<this.f?'Innerhalb der Brennweite entsteht ein virtuelles Bild. Wo könntest du es sehen?':'Verschiebe den Schirm auf der Bank. Achte auf die Spitze des Pfeils.';}
  blick(){return this.nah?this.ausschnitt(O+(this.g+this.b)/1000,H,0,.27,.18,-PI/2,.13,.14):this.ausschnitt(-.112,.135,0,1.35,.54,-.42,.45);}
  baueTeile(g,k,r){
    const W=werkbank(g,k,r),T=this.T={};
    T.linse=W.gruppe(s=>{laeufer(s,H-.026);s.dazu('lglinse',new THREE.SphereGeometry(.032,36,22).scale(.22,1,1),0,H);s.zyl('lgelox',.032,.012,0,H,0,{...quer,n:36,offen:true});});
    T.schirm=W.gruppe(s=>{laeufer(s,H-.062);s.kasten('lgelox',.007,.128,.204,0,H,0);});
    this.tex ||= leinwand(800,496,()=>{});bildschirm(W,.2,.124,-.0037,H,0,this.tex,-PI/2,T.schirm);
    T.licht=W.punkt(.106,'#fff5b1',-.275,H,0);
    for(const [p,key] of [[T.linse,'g'],[T.schirm,'b']])this.ziehgriff(p,[.027,.16,.13],[0,H,0],()=>key==='b'?'Schirm verschieben':'Linse verschieben',{entlang:[1,0,0],beginn:()=>this[key],zieh:(d,x)=>this.felder[key==='g'?2:3].stelle(klemm(round(x+1000*d),30,key==='g'?350:590))});
    this.neu();
  }
  zustand(){return [this.an,this.g,this.b,this.linse];}
  zeige(){
    const T=this.T;T.linse.position.x=O+this.g/1000;T.schirm.position.x=T.linse.position.x+this.b/1000;T.licht.visible=this.an;
    const g=this.tex.image.getContext('2d'),B=bildweite(this.g,this.f),unscharf=abs(1-this.b/B)*48;
    g.fillStyle=this.an?'#fff5d9':'#919793';g.fillRect(0,0,800,496);
    if(this.an){g.save();g.filter='blur('+min(100,unscharf)+'px)';g.translate(400,248);g.scale(this.b/this.g,this.b/this.g);
      g.fillStyle='#bc1633';g.fillRect(-10,-80,20,120);g.beginPath();g.moveTo(-40,30);g.lineTo(0,80);g.lineTo(40,30);g.fill();g.restore();}
    for(let i=-60;i<=60;i++){g.fillStyle='#283544';g.fillRect(30,248+4*i,i%10?9:30,1.5);if(!(i%10))schrift(g,-i,89,248+4*i,20);}
    this.tex.needsUpdate=true;
  }
}

MODELLE.pohllichtplatz={baue(s){
  auf(s,0,hg,0,.08); quelle(s,.29,-.13); kaltgeraet(s,POHLNETZ);
  s.rohr('schwarz',[[0,.127,.08],[-.03,.024,.145],[.095,.004,.115],[.165,.007,-.017],[.199,.068,-.081]],.003);
  s.kasten('lgelox',.01,.41,.49,-.41,.227,0).kasten('hammer',.14,.026,.148,-.41,.013,0);
  s.kasten('schwarz',.012,.27,.22,.205,.157,.08).kasten('hammer',.085,.024,.111,.205,.012,.08);
}};
export class Pohllicht extends amStrom(Lichtplatz,POHLNETZ) {
  wissen='<li>Die beiden Grenzflächen des Glimmers reflektieren Licht. Der Gangunterschied beträgt 2 n d cos β mit dem Winkel β im Blatt. An der ersten Grenzfläche kommt ein Phasensprung von π hinzu.</li><li>Das Modell verwendet n = 1,58 und d = 0,07 mm. Der dunkle Schirm fängt das durchgehende Licht ab. Die große Projektionsfläche ist im Tischmodell verkleinert.</li>';
  constructor(app){super();this.init(app,'pohllichtplatz','Glimmerscheibe nach Pohl',['lgglimmer'],'glimmerlicht',[5.25,18.95],[1.07,.45,.58],t=>['quecksilberlampe','quecksilbernetz'].includes(t.modell));
    this.felder=[tasten(this.schalter,knopf(()=>this.drin?'Glimmer entfernen':'Glimmer einsetzen',()=>{this.drin=!this.drin;})),
      this.wahl('Hg-Licht','linie',['alle Linien','grün','blau']),this.regler('Lampe bis Glimmer','abstand',5,10,.5,'cm',1),
      this.regler('Glimmer bis Wand','weite',1,4,.1,'m',1),this.sicht(['Aufbau','Reflexion']),
      {art:'bild',name:'Ringe an der Wand',b:340,h:277,zeichne:(g,b,h)=>g.drawImage(this.tex.image,0,0,b,h)}];}
  beginne(){Object.assign(this,{an:true,drin:true,linie:0,abstand:7,weite:2.8,nah:0});}
  tipp(){return 'Vergleiche gleich große Ausschnitte der Wand. Die hellen Ringe benachbarter Farben fallen nur teilweise zusammen.';}
  blick(){return this.nah?this.ausschnitt(-.41,.23,0,.55,.44,PI/2,.01,.27):this.ausschnitt(0,.18,0,1.16,.58,.68,.38);}
  baueTeile(g,k,r){
    const W=werkbank(g,k,r),T=this.T={};
    this.tex ||= leinwand(820,670,()=>{});
    bildschirm(W,.48,.393,-.404,.227,0,this.tex,PI/2);
    T.glimmer=W.gruppe(s=>{glimmer(s);s.zyl('metall',.004,.2,0,-.157,0).kasten('hammer',.065,.01,.089,0,-.254,0);},0,.259,.08);
    T.licht=W.punkt(.072,'#c7ffeb',.041,.259,.08);this.neu();
  }
  zustand(){return [this.an,this.drin,this.linie,this.abstand,this.weite];}
  zeige(){
    const T=this.T;T.glimmer.visible=this.drin;T.glimmer.position.x=.037+this.abstand/100;T.licht.visible=this.an;
    const g=this.tex.image.getContext('2d');g.fillStyle='#0d151c';g.fillRect(0,0,820,670);
    if(this.an&&this.drin){
      const L=this.weite*1000+this.abstand*10;
      g.lineWidth=1.6;
      for(let r=534;r>=0;r-=.8){
        const I=w=>ringlicht(r*.8,L,w)*Math.exp(-((r/390)**2));
        const [R,G,B]=this.linie===1?[0,I(546.1),0]:this.linie===2?[.16*I(435.8),.22*I(435.8),I(435.8)]:[.47*(I(577)+I(579.1)),.8*I(546.1)+.32*I(577),.86*I(HG[1][0])];
        g.strokeStyle='rgb('+[R,G,B].map(v=>round(12+220*v)).join(',')+')';g.beginPath();g.arc(410,335,r,0,2*PI);g.stroke();
      }
      g.fillStyle='#0d151c';g.fillRect(384,230,52,215);g.fillRect(402,445,16,225);
    }
    this.tex.needsUpdate=true;
  }
}
