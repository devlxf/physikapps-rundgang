// Brachistochrone in A313, gleich hinter der hinteren Tür (Fotos 122021, 122714):
// Spanplatte mit zwei durchsichtigen Schläuchen, in jedem eine Stahlkugel. Beide
// starten gleichzeitig. Der gebogene Schlauch lässt sich umspannen; mit dem
// Durchhang der Zykloide kommt seine Kugel am frühesten an. Gerechnet wird in
// bahnkurve.js. Die Platte selbst und die Holzleiste gehören zu moebel.js.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { mat, neueMaterialien } from './material.js';
import { MOEBEL } from './plan.js';
import { kugel } from './nachbau.js';
import { knopf, tasten } from './messgeraete.js';
import { leuchten, zahl } from './versuchsaufbau.js';
import { macheFrei } from './bodenplatz.js';
import { bahn, beiWeg, wegBei, ausgerollt, DURCHHANG } from './bahnkurve.js';
import { GERAEUSCH as Ton } from './ton.js';

const PI=Math.PI, RAUM='A313';
const START=[[.345,.665],[.39,.665]];                // Startpunkte auf der Platte: gerade und gebogene Bahn
const TIEFE=.03, R=.0094, SCHLAUCH=.0125;            // Abstand der Schläuche von der Plattenmitte
const TEMPO=[1,5,20], MARKEN=[.055,.3,.63,.93], BLITZ=.05;
const HOCH=new THREE.Vector3(0,1,0);
neueMaterialien({kugelstahl:{color:'#f7f8fa',roughness:.16,metalness:.35,emissive:'#6d7278'}});

export class Brachistochrone {
  titel='Brachistochrone';
  raum=RAUM;
  knopf='Kugeln um die Wette rollen lassen';
  wissen='<li>Beide Kugeln starten gleichzeitig, gleich hoch und haben gleich weit nach links zu rollen. Welche ist zuerst unten? Schätze vor dem ersten Versuch.</li>'+
    '<li>Verändere den <b>Durchhang</b> des rechten Schlauchs. Bei welcher Form ist die Kugel am schnellsten? Trage die Laufzeit über dem Durchhang auf.</li>'+
    '<li>Vergleiche die Bahnen mit dem <b>Stroboskop</b>. Es markiert die Orte im Abstand von 0,05 s. Wo gewinnt die Kugel auf der gebogenen Bahn ihren Vorsprung, und was kostet sie der längere Weg?</li>'+
    '<li>Beide Kugeln verlieren gleich viel Höhe. Was folgt daraus nach dem Energiesatz für ihre Geschwindigkeit am Ziel?</li>'+
    '<li>Die schnellste Bahn zwischen zwei Punkten heißt Brachistochrone. Johann Bernoulli stellte die Aufgabe 1696. Die Lösung ist ein Stück einer <b>Zykloide</b>: der Kurve, die ein Punkt am Rand eines rollenden Rades beschreibt.</li>'+
    '<li>Gerechnet wird mit Kugeln, die ohne zu gleiten rollen: v² = 10/7 · g · h. Die Rollreibung ist vernachlässigt. Zeitlupe, Stroboskop und Stoppuhr sind Zutaten des Rundgangs.</li>';
  sag=Math.round(DURCHHANG*100); lupe=1; blitze=0; zeit=null; heben=0; fertig=false; oben=false;
  constructor(app) {
    this.app=app;
    const m=MOEBEL.find(m=>m.art==='holzplatte'&&m.raum===RAUM);
    const g=this.g=new THREE.Group(), P=this.P=new THREE.Group();
    g.position.set(m.x,0,m.z);
    P.position.set(0,.87,.12);P.rotation.x=-.09;     // wie die Platte in moebel.js
    g.add(P);gruppe(app.welt,RAUM).add(g);
    this.bahnen=[bahn(0),bahn(this.sag/100)];
    this.schlaeuche=START.map((_,i)=>{
      const n=new THREE.Mesh(new THREE.BufferGeometry(),mat('schlauch',RAUM));
      n.renderOrder=2;n.raycast=()=>{};P.add(n);return n;
    });
    this.schellen=START.map(()=>MARKEN.map(()=>this.teil(s=>s
      .zyl('metall',.0152,.017,0,0,0,{n:28,offen:true}).zyl('schwarz',.0158,.004,0,.0098,0,{n:28})
      .zyl('schwarz',.0158,.004,0,-.0098,0,{n:28}).kasten('metall',.012,.015,.003,-.0205,0,-.002)
      .kasten('metall',.012,.015,.003,-.0205,0,.003).zyl('chrom',.0024,.014,-.0215,0,0,{rx:PI/2,n:10})
      .kasten('metall',.01,.012,TIEFE-.012,0,0,-.022))));
    this.kugeln=START.map(()=>this.teil(s=>kugel(s,'kugelstahl~',R,0,0,0)));
    for(const k of this.kugeln)k.children[0].renderOrder=3;   // erst nach dem Schlauch zeichnen, sonst verschwindet sie im Kunststoff
    // Sperrstift: hält beide Kugeln am Start fest und wird zum Loslassen herausgezogen
    this.stift=this.teil(s=>s.zyl('chrom',.0016,.125,.03,0,0,{rz:PI/2,n:12}).zyl('schwarz',.0075,.018,.098,0,0,{rz:PI/2,n:20}));
    // Aluminiumwinkel, an den beide Kugeln unten stoßen
    const Z=[0,1].map(i=>this.ort(i,1e9));
    this.teil(s=>s.kasten('alu',.105,.003,.03,(Z[0][0]+Z[1][0])/2-.012,Z[1][1]-.0155,TIEFE)
      .kasten('alu',.003,.07,.03,Z[0][0]-.026,Z[1][1]+.018,TIEFE).zyl('chrom',.0035,.003,Z[0][0]-.024,Z[1][1]+.035,TIEFE,{rz:PI/2,n:12}));
    const punkte=new THREE.InstancedMesh(new THREE.SphereGeometry(.0068,14,10),leuchten({color:'#ffb000',opacity:.95}),64);
    punkte.count=0;punkte.raycast=()=>{};punkte.frustumCulled=false;punkte.renderOrder=4;P.add(punkte);this.punkte=punkte;
    const griff=new THREE.Mesh(new THREE.BoxGeometry(.93,1.6,.06));
    griff.visible=false;griff.position.z=.04;
    griff.userData.aktion={raeume:[RAUM],reichweite:3.2,geraet:this,
      text:()=>this.rollt?'Brachistochrone':this.app.geraeteplatz.offen?'Kugeln loslassen':'Kugeln hochheben und loslassen',
      tun:()=>{if(!this.rollt)this.starte();}};
    P.add(griff);
    this.felder=[
      tasten(knopf('Kugeln loslassen',()=>this.starte(),true,()=>this.rollt),
        knopf('Nach oben legen',()=>this.lege(),false,()=>this.oben||this.rollt)),
      {art:'wahl',name:'Wiedergabe',werte:['Echtzeit','1 : 5','1 : 20'],lies:()=>TEMPO.indexOf(this.lupe),stelle:i=>{this.lupe=TEMPO[i];}},
      {art:'regler',name:'Durchhang',min:0,max:30,stufe:1,lies:()=>this.sag,stelle:v=>this.biege(v),text:v=>v+' cm',fest:()=>this.rollt},
      {art:'wahl',name:'Stroboskop',werte:['Aus','Alle 0,05 s'],lies:()=>this.blitze,stelle:i=>{this.blitze=i;this.male();app.unruhe();}},
      {art:'werte',liste:[['Gerade Bahn',()=>this.uhr(0)],['Gebogene Bahn',()=>this.uhr(1)]]}
    ];
    this.forme(0);this.forme(1);this.male();
  }
  get rollt(){return this.zeit!==null&&!this.fertig||this.heben>0;}
  teil(baue){const s=new Sammler(RAUM),g=new THREE.Group();baue(s);s.fertig(g);for(const n of g.children)n.raycast=()=>{};this.P.add(g);return g;}
  ort(i,s){const [x,y]=beiWeg(this.bahnen[i],s);return [START[i][0]+x,START[i][1]+y,TIEFE];}
  // Schlauch und Schellen an die Bahn anpassen
  forme(i) {
    const B=this.bahnen[i], n=i?44:2;
    const p=Array.from({length:n+1},(_,k)=>new THREE.Vector3(...this.ort(i,B.laenge*k/n)));
    p.unshift(p[0].clone().add(p[0].clone().sub(p[1]).setLength(.03)));   // Kugel liegt nicht am Rand
    p.push(p.at(-1).clone().add(p.at(-1).clone().sub(p.at(-2)).setLength(.008)));
    const c=new THREE.CatmullRomCurve3(p,false,'centripetal');
    this.schlaeuche[i].geometry.dispose();
    this.schlaeuche[i].geometry=new THREE.TubeGeometry(c,i?90:4,SCHLAUCH,18);
    this.schellen[i].forEach((g,k)=>{
      const s=B.laenge*MARKEN[k], a=new THREE.Vector3(...this.ort(i,s-.01)), b=new THREE.Vector3(...this.ort(i,s+.01));
      g.position.copy(a).add(b).multiplyScalar(.5);
      g.quaternion.setFromUnitVectors(HOCH,a.sub(b).normalize());
      if(i)g.rotateY(PI);                             // Spannschraube zeigt jeweils nach außen
    });
  }
  biege(cm){
    if(cm===this.sag||this.rollt)return;
    this.sag=cm;this.bahnen[1]=bahn(cm/100);this.forme(1);this.lege();
  }
  lege(){this.zeit=null;this.heben=0;this.fertig=false;this.oben=true;this.male();this.app.unruhe();}
  starte(){
    if(this.rollt)return;
    if(this.oben){this.zeit=0;this.fertig=false;this.oben=false;this.an=[0,0];Ton.plopp(.5);}
    else {this.heben=.5;this.zeit=null;this.fertig=false;}
    this.app.unruhe();
  }
  uhr(i){
    if(this.zeit===null)return '–';
    return zahl(Math.min(this.zeit,this.bahnen[i].dauer),3)+' s';
  }
  geoeffnet(){macheFrei(this.app,RAUM,['gaerballon']);if(!this.rollt)this.lege();} // Netzgerät und Hocker des Gärballons stehen sonst vor der Platte
  blick(){return {mitte:this.P.localToWorld(new THREE.Vector3(0,-.02,.03)),w:0,a:.14,b:.1,breite:1.06,hoch:1.72,von:.5,bis:2.7};}
  tipp(){
    if(this.heben>0)return 'Die Kugeln kommen nach oben.';
    if(this.zeit===null)return 'Links die gerade, rechts die gebogene Bahn: Welche Kugel ist zuerst unten?';
    if(!this.fertig)return this.lupe>1?'Achte darauf, auf welcher Bahn die Kugel zuerst schnell wird.':'Zu schnell? Wiederhole den Lauf in Zeitlupe.';
    const d=this.bahnen[0].dauer-this.bahnen[1].dauer;
    if(!this.sag)return 'Beide Bahnen sind gerade. Gib dem rechten Schlauch wieder Durchhang.';
    return (d>.0005?'Die gebogene Bahn war '+zahl(d*1000)+' ms schneller, obwohl sie länger ist. ':
      d<-.0005?'Jetzt war die gerade Bahn '+zahl(-d*1000)+' ms schneller. ':'Beide kamen gleichzeitig an. ')+
      'Ändere den Durchhang und suche die kürzeste Laufzeit.';
  }
  male(){
    const t=this.zeit??0;
    this.kugeln.forEach((k,i)=>{
      const B=this.bahnen[i];
      const s=this.heben>0?B.laenge*(this.heben/.5)**2:this.oben?0:this.zeit===null?B.laenge:wegBei(B,t);
      k.position.set(...this.ort(i,s));
      k.rotation.z=s/R;
    });
    this.stift.position.set(START[0][0]-.012+(this.oben?0:.03),START[0][1]-R-.002,TIEFE);
    let n=0;const M=new THREE.Matrix4();
    if(this.blitze&&this.zeit!==null)for(const i of [0,1]){
      const B=this.bahnen[i];
      for(let q=0;q*BLITZ<=Math.min(t,B.dauer)+1e-9;q++){
        const [x,y]=this.ort(i,wegBei(B,q*BLITZ));
        this.punkte.setMatrixAt(n++,M.makeTranslation(x,y,TIEFE+.018));
      }
    }
    this.punkte.count=n;this.punkte.instanceMatrix.needsUpdate=true;
  }
  schritt(dt){
    if(this.heben>0){
      this.heben-=dt;
      if(this.heben<=0){this.lege();this.starte();}
      this.male();return true;
    }
    if(this.zeit===null||this.fertig)return false;
    this.zeit+=dt/this.lupe;
    this.bahnen.forEach((B,i)=>{
      if(!this.an[i]&&this.zeit>=B.dauer){this.an[i]=1;if(this.app.steuerung.raum===RAUM){Ton.glocke(.05);Ton.plopp(.5);}}
    });
    if(this.zeit>Math.max(...this.bahnen.map(ausgerollt)))this.fertig=true;
    this.male();return true;
  }
}
