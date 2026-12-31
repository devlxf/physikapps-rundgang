// Versuche in Schrank 7. Die Anzeigen und die Messprotokolle benutzen dieselben
// Messgrößen wie die beweglichen Baugruppen auf dem Tisch.
import * as THREE from 'three';
import { KANAL315 } from './plan.js';
import { Laborplatz, werte, anzeige, diagramm, verbindung } from './laborplatz.js';
import { knopf,tasten } from './messgeraete.js';
import { Aufbau,zahl,klemm,leuchten } from './versuchsaufbau.js';
import { saele } from './terminals.js';
import { leinwand,mat } from './material.js';
import { bildschirm } from './lichtbank.js';
import { einblick } from './einblick.js';
import { bild,quer,seiten,tief,ring,drehteil } from './nachbau.js';
import { laptop, laptopSchirm, CASSY } from './laborgeraete.js';
import { pumpe } from './vakuum.js';
import { teile } from './lehrmittel.js';
import { ATOM } from './atomauftraege.js';
import { roentgen7,haube7,analyse7,polschuh7,fallensteuerung,zaehlarm7,bank7,messplatz7,roehrenzubehoer,roehrchen,gonioBasis,fernrohr7,birne7,kreuz7 } from './atomgeraete.js';
import { strahlanimation,maleStrahlspektrum,grenzwelle,SCHRITTE } from './roentgenprinzip.js';
import { rad,e,kristalle,wellenlaenge,zaehlrate,hg,farbe,frequenz,grenzspannung,fotostrom,steigung,
  neuesIon,paulSchritt,schattenbild,balmer,gitterwinkel,abstand,sinus,rydberg,impulsrate } from './atomphysik.js';

const {sin,cos,PI,abs}=Math;
const reihe=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const tafel=(g,w,h)=>{g.fillStyle='#101e30';g.fillRect(0,0,w,h);g.font='13px sans-serif';g.textAlign='center';};
const etikett=(g,t,x,y,c='#e1ecfa')=>{g.fillStyle=c;g.fillText(t,x,y);};
function monitor(W,b,h,x,y,z,ziel){
  const tex=leinwand(1020,465,()=>{});bildschirm(W,b,h,x,y,z,tex,0,ziel);
  const g=tex.image.getContext('2d');g.scale(3,3);
  let zuletzt;
  return (key,fn)=>{if(zuletzt===key)return;zuletzt=key;g.save();fn(g);g.restore();tex.needsUpdate=true;};
}
function ziffern(W,b,x,y,z,ziel){
  const male=monitor(W,b,b*.28,x,y,z,ziel);
  return t=>male(t,g=>{tafel(g,340,155);g.font='bold 70px monospace';etikett(g,t,170,102,'#92ffb2');});
}
function kabel(s,a,b,m='schwarz'){
  s.rohr(m,[a,[a[0],.012,a[2]+.057],[(a[0]+b[0])/2,.008,Math.min(.267,Math.max(a[2],b[2])+.068)],[b[0],.01,b[2]+.052],b],.0026);
}
class Atomplatz extends Laborplatz{
  constructor(app,key,tisch,teile){
    const v=ATOM[key][0];
    super(app,key,v.titel,tisch,teile,v.id,.4);
  }
  waehle(i,neu=true){
    this.titel=this.reihe[i].titel;
    this.t.u=[this.reihe[i].id];
    super.waehle(i,neu);
  }
  async baueAuf(q){
    const i=q?this.reihe.findIndex(v=>q.u?.includes(v.id)):-1;
    const ok=await super.baueAuf(q);
    if(i>=0&&this.steht&&i!==this.art)this.waehle(i);
    return ok;
  }
  // Zusatzgeräte behalten am Herkunftsort ihre eigenen Versuchsverknüpfungen.
  leihe(t,arten){
    if(!t)return;
    this.vorrat=[...this.vorrat,t];
    for(const i of arten)this.teileJeArt[i].push(t.modell);
    this.reserviere();
  }
  protokoll(lesen){return this.notizen(this.v.spalten,lesen);}
  info(...texte){this.wissen=[...this.v.schritte,...texte].map(t=>'<li>'+t+'</li>').join('');}
}
class Roentgen extends Atomplatz {
  constructor(a){
    super(a,'roentgenplatz',[6.56,20.15],[['telx7']]);
    this.leihe(teile.find(t=>t.modell==='cassy'&&t.bogen.bild==='120638'&&t.platz===15),[0]);
  }
  aktualisiere(dt=0){
    if(this.vonAnfang&&this.auto&&dt>0&&this.app.steuerung.raum===this.raum){
      this.zeigen(this.T,dt);return true;
    }
    return super.aktualisiere(dt);
  }
  // Der Rolltisch ist beweglich. Die Dose bleibt fest am Brüstungskanal.
  get anker(){return [-.289,.056,-.179,0];}
  set anker(v){}
  verbinde(eile=0){if(saele[this.raum])Aufbau.prototype.verbinde.call(this,eile);}
  zieheKabel(dt){
    const o=this.t.ort,g=this.innen;
    if(!o?.rt||!g)return false;
    // In A314 und A316 hängt das Gerät am Deckenterminal, dafür gibt es ein anderes Kabel.
    const saal=!!saele[this.raum];
    if(this.kabel&&saal!==!!this.kabel.netz){
      for(const m of [this.kabel.leitung,this.kabel.stecker,this.kabel.netz,this.kabel.st])if(m){m.removeFromParent();m.geometry.dispose();}
      this.kabel=null;this.steck=0;
    }
    if(saal){
      if(!this.anschluss)this.verbinde(1.6);
      if(this.stromAus())this.zeigen(this.T,0);
      return Aufbau.prototype.zieheKabel.call(this,dt);
    }
    const key=[this.raum,o.x,o.y,o.z,o.g].join();
    if(this.kabel?.key===key)return false;
    const material=mat('schwarz~',this.raum);
    if(!this.kabel){
      const leitung=new THREE.Mesh(new THREE.BufferGeometry(),material);
      const stecker=new THREE.Mesh(new THREE.CylinderGeometry(.016,.019,.048,24),material);
      leitung.raycast=stecker.raycast=()=>{};g.add(leitung,stecker);
      this.kabel={leitung,stecker};
    }
    const K=this.kabel,c=KANAL315;
    K.key=key;K.stecker.material=K.leitung.material=material;
    const port=new THREE.Vector3(-.289,.056,-.179);
    const dose=g.worldToLocal(new THREE.Vector3(c.x-c.abstand+c.paar,c.y,c.z-c.front));
    const gerade=g.worldToLocal(new THREE.Vector3(c.x-c.abstand+c.paar,c.y,c.z-c.front-1)).sub(dose).normalize();
    const steckt=this.raum==='A315'&&dose.distanceTo(port)<1.36&&dose.z<-.26;
    const ende=steckt?dose:new THREE.Vector3(.025,.02,-.257);
    const n=steckt?gerade:new THREE.Vector3(-1,0,0);
    K.stecker.position.copy(ende).addScaledVector(n,.024);
    K.stecker.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);
    const p=[port,port.clone().setZ(-.22),new THREE.Vector3(-.24,.015,-.264)];
    if(steckt){
      p.push(new THREE.Vector3(-.173,.024,-.355),new THREE.Vector3(dose.x*.72-.055,.117,dose.z*.72-.055));
    }else p.push(new THREE.Vector3(-.166,.007,-.235));
    p.push(ende.clone().addScaledVector(n,.093),ende.clone().addScaledVector(n,.045));
    K.leitung.geometry.dispose();
    K.leitung.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),64,.004,9);
    // Nur ein zuvor am Kanal angeschlossener Aufbau hängt von dieser Dose ab.
    if(steckt)K.amKanal=true;
    const abgezogen=K.amKanal&&this.steck&&!steckt;
    this.steck=+steckt;
    if(abgezogen){
      this.an=this.auto=false;
      this.zeigen(this.T,0);
    }
    return true;
  }
  get ohneNetz(){return this.steht&&this.raum==='A315'&&this.kabel?.amKanal&&!this.steck;}
  get d(){return kristalle[this.probe][1];}
  rate(x){return zaehlrate(x,this.d,this.kv,this.rohrstrom);}
  get lambda(){return wellenlaenge(this.d,this.theta,this.ordnung+1);}
  get dMess(){return (this.ordnung+1)*[154,138][this.linie]/(2*sin(rad*this.theta));}
  leereMessung(){
    this.kurve=new Map();this.schrittAlt=null;this.stand=0;
  }
  messe(){
    if(!this.an)return;
    const j=Math.round(10*this.theta);
    // Auch beim Ziehen mit der Maus oder bei niedriger Bildrate jeden
    // überstrichenen Zehntelgrad genau einmal erfassen.
    const alt=this.schrittAlt??j;
    for(let i=Math.min(alt,j);i<=Math.max(alt,j);i++){
      if(!this.kurve.has(i))this.kurve.set(i,this.rate(i/10));
    }
    this.schrittAlt=j;
  }
  start(){
    if(this.ohneNetz)return;
    if(this.auto){this.auto=false;return;}
    this.an=this.auto=true;
    if(this.stand<=4||this.stand>=56){this.leereMessung();this.stand=4;}
    this.theta=this.stand;
    this.messe();
  }
  felderFuer(){
    Object.assign(this,{probe:0,stufe:0,kv:30,rohrstrom:80,theta:22.5,linie:0,ordnung:0,auto:false});this.leereMessung();
    this.info('Der Laptop zeichnet über das Sensor-CASSY aus A315 die Messfahrt mit Kupferanode auf. Die Raten sind Modellwerte. Der gelbe Strahl zeigt den Weg im Gerät.','Für d die passende Referenzlinie und Beugungsordnung wählen.');
    const neu=k=>v=>{
      if(this[k]===v)return;
      this[k]=v;this.leereMessung();this.auto=false;this.theta=4;
      if(this.an)this.start();
    };
    const winkel=x=>{this.theta=this.stand=klemm(Math.round(x*10)/10,4,56);this.auto=false;this.messe();};
    const gesperrt=()=>this.ohneNetz;
    return [tasten(knopf(()=>this.ohneNetz?'Tisch zur Steckdosenleiste zurückrollen':this.auto?'Messfahrt anhalten':this.stand>4&&this.stand<56?'Messfahrt fortsetzen':'CASSY-Messfahrt starten',()=>this.start(),true,gesperrt),
        knopf(()=>this.an?'Ausschalten':'Einschalten',()=>{if(this.an){this.an=this.auto=false;}else this.start();},false,gesperrt)),
      this.sicht(['Aufbau','Kristall','CASSY']),this.wahl('Kristall','probe',kristalle.map(k=>k[0]),neu('probe')),
      anzeige('Zählrate über dem Glanzwinkel',155,g=>this.plot(g),x=>winkel(4+(x-34)*52/290)),
      this.regler('Glanzwinkel θ','theta',4,56,.1,'°',1,winkel),
      werte(['Zählrohr 2θ',()=>zahl(2*this.theta,1)+'°'],['Rate',()=>this.an?zahl(this.rate(this.theta))+' / s':'aus'],
        ['λ',()=>zahl(this.lambda,1)+' pm'],['d aus Referenz',()=>zahl(this.dMess,1)+' pm']),
      this.wahl('Referenz','linie',['Kα · 154 pm','Kβ · 138 pm']),this.wahl('Ordnung','ordnung',['1','2','3']),
      this.wahl('Spannung','stufe',['30 kV','20 kV'],i=>{this.stufe=i;neu('kv')(i?20:30);}),
      this.regler('Röhrenstrom','rohrstrom',0,80,5,'µA',0,neu('rohrstrom')),
      werte(['Messpunkte',()=>this.kurve.size+' / 521']),
      tasten(knopf('Neu messen',()=>{this.leereMessung();this.auto=false;this.start();},false,gesperrt),
        knopf('Messreihe als CSV',()=>this.exportiere(),false,()=>!this.kurve.size)),
      ...this.protokoll(()=>[kristalle[this.probe][0],zahl(this.theta,1),zahl(this.rate(this.theta)),zahl(this.dMess,1)])];
  }
  exportiere(){
    const daten=['Kristall;U_kV;I_uA;theta_Grad;2theta_Grad;Rate_pro_s'];
    for(const [i,y] of [...this.kurve].sort(([a],[b])=>a-b))daten.push([kristalle[this.probe][0],this.kv,this.rohrstrom,zahl(i/10,1),zahl(i/5,1),zahl(y,1)].join(';'));
    const a=document.createElement('a');a.download='Kristallanalyse-'+kristalle[this.probe][0]+'.csv';
    a.href=URL.createObjectURL(new Blob(['\ufeff'+daten.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  plot(g){
    diagramm(g,4,56,null,1200,0,'CASSY · '+kristalle[this.probe][0]+' · Rate / s⁻¹','θ / °',[]);
    g.beginPath();g.strokeStyle='#64e8ca';g.lineWidth=1.8;
    for(let i=40;i<=560;i++)if(this.kurve.has(i)){
      const x=34+(i-40)*290/520,y=125-this.kurve.get(i)*103/1200;
      if(this.kurve.has(i-1))g.lineTo(x,y);else g.moveTo(x,y);
    }
    g.stroke();
    const x=34+(this.theta-4)*290/52;
    g.fillStyle='#ffcb6e';g.fillRect(x,21,1,104);if(this.an)g.fillRect(x-2,123-this.rate(this.theta)*103/1200,5,5);
  }
  blick(){return this.nah===1?this.ausschnitt(-.289,.16,0,.49,.43,0,1.33):this.nah===2?this.ausschnitt(.305,.115,-.114,.35,.216,0,.285):super.blick();}
  bauen(W,T){
    const x=-.289;
    W.gruppe(roentgen7,x);W.gruppe(haube7,x);T.arm=W.gruppe(zaehlarm7,x);
    T.kristall=W.gruppe(s=>s.kasten('labglas',.009,.035,.038,0,.16,0),x);
    T.ein=verbindung(W,0xffd64b);T.aus=verbindung(W,0xffd64b);T.fleck=W.punkt(.035,'#ffe274',x,.16,0);
    const cx=.022;
    W.teil('cassy',cx,0,0);
    W.gruppe(s=>laptop(s),.305);
    W.gruppe(s=>{
      for(const [a,z,m] of [[1,.007,'rot'],[-1,.023,'blau']]){
        const u=x+.081*a;
        s.zyl(m,.005,.038,u,.086,.18,tief).zyl(m,.005,.025,cx-.035,.063,z)
          .rohr(m,[[u,.086,.196],[u,.056,.222],[x+.123,.012,.242-a*.019],[-.056,.012,.155],[-.045,.087,z],[cx-.035,.076,z]],.0024);
      }
      const z=CASSY.usb;
      s.kasten('schwarz',.02,.009,.012,cx-.066,.021,z)
        .rohr('schwarz',[[cx-.076,.021,z],[-.076,.014,.096],[-.069,.007,.179],[.089,.007,.182],[.115,.009,-.047],[.15,.009,-.061]],.003);
    });
    const tex=leinwand(1020,612,()=>{}),g=tex.image.getContext('2d');g.scale(3,3);
    laptopSchirm(W,tex,.305,0,0);
    let alt;
    T.male=(key,plot)=>{
      if(key===alt)return;alt=key;
      g.fillStyle='#e6edf2';g.fillRect(0,0,340,204);
      g.fillStyle='#19508a';g.fillRect(0,0,340,21);
      g.font='bold 11px sans-serif';g.textAlign='left';etikett(g,'CASSY Lab   ·   Kristallanalyse',8,14);
      g.save();g.translate(5,25);g.scale(.97,.98);plot(g);g.restore();
      g.font='bold 11px sans-serif';etikett(g,'θ = '+zahl(this.theta,1)+'°       2θ = '+zahl(2*this.theta,1)+'°       '+(this.an?zahl(this.rate(this.theta))+' / s':'bereit'),10,195,'#173659');
      tex.needsUpdate=true;
    };
    this.griff(T.arm,[.05,.05,.106],[0,.16,.122],()=>'CASSY · Messfahrt',()=>this.start());
  }
  zeigen(T,dt){
    if(!this.an){this.auto=false;this.schrittAlt=null;}
    if(this.auto){this.theta=this.stand=Math.min(56,this.theta+dt*4);if(this.theta===56)this.auto=false;}
    this.messe();
    const a=rad*this.theta,x=-.289,p=[x,.16,0],an=this.an&&this.rohrstrom>0;
    T.arm.rotation.y=2*a;T.kristall.rotation.y=a;
    T.ein([x,.16,-.042],p,an);T.aus(p,[x+.077*sin(2*a),.16,.077*cos(2*a)],an);T.fleck.visible=an;
    T.male([this.probe,this.an,this.theta.toFixed(1),this.kurve.size,this.rohrstrom,this.kv].join(),g=>this.plot(g));
  }
}
class Kalium extends Atomplatz{
  constructor(a){super(a,'fotozelle7',[6.56,18.95],[['kalium7','aqNetz','aqFilter','aqBank']]);}
  get l(){return hg[this.filter];}
  get I(){return this.an?fotostrom(this.l,this.U,this.hell):0;}
  get punkte(){return Object.entries(this.minima).map(([i,u])=>[frequenz(hg[i]),u]);}
  felderFuer(){
    Object.assign(this,{filter:1,U:0,hell:100,minima:{}});
    this.info('Das rote Display zeigt die Ausgangsspannung des Messverstärkers. Im Modell entspricht 1 pA Fotostrom bei 1 GΩ einem Millivolt.',
      'Nur die Farben mit messbarem Fotostrom eignen sich für die Gerade. Die gelbe Linie ist eine Gegenprobe.',
      'Das Stromminimum entspricht der Grenzspannung. Trage U über f auf. Aus der Steigung folgt h = e · ΔU/Δf.');
    return [tasten(this.schalter),this.sicht(['Aufbau','Interferenzfilter','Messgeräte']),
      this.wahl('Hg-Linie in nm','filter',hg.map(l=>zahl(l,1)),i=>{this.filter=i;this.U=0;}),
      this.regler('Gegenspannung','U',0,1,.001,'V',3),this.regler('Lichtstärke','hell',10,100,5,'%',0),
      werte(['Fotostrom',()=>zahl(this.I,3)+' pA'],['Frequenz',()=>zahl(frequenz(this.l),1)+' THz']),
      anzeige('Fotostrom',155,g=>diagramm(g,0,1,this.U,Math.max(1,Math.ceil(fotostrom(this.l,0,this.hell))),0,'I / pA','U / V',[u=>this.an?fotostrom(this.l,u,this.hell):0]),x=>this.U=klemm(Math.round((x-34)*1000/290)/1000,0,1)),
      tasten(knopf('Minimum markieren',()=>{this.minima[this.filter]=this.U;},true,()=>!this.an||!grenzspannung(this.l)),knopf('Zurücksetzen',()=>this.minima={})),
      werte(['Messpunkte',()=>this.punkte.length+' von 4'],['h in J s',()=>this.punkte.length<2?'Zwei Farben nötig':zahl(steigung(this.punkte)*e*1e22,3)+' · 10⁻³⁴']),
      anzeige('Ausgleichsgerade',155,g=>{
        const p=this.punkte,m=steigung(p),b=m==null?0:p.reduce((s,[x,y])=>s+y-m*x,0)/p.length;
        diagramm(g,500,760,null,1,0,'U / V','f / THz',m==null?[]:[x=>m*x+b]);
        for(const [x,y] of p){g.fillStyle=farbe(299792.458/x);g.beginPath();g.arc(34+(x-500)*290/260,125-103*y,4,0,2*PI);g.fill();}
      }),...this.protokoll(()=>[zahl(this.l,1),zahl(frequenz(this.l),1),zahl(this.U,3),zahl(this.I,3)])];
  }
  blick(){return this.nah===1?this.ausschnitt(-.333,.192,.192,.58,.34,1,.34):this.nah===2?this.ausschnitt(.2,.181,-.032,.74,.45,.05,.12):this.ausschnitt(-.053,.156,0,1.54,.8,.008,.38);}
  bauen(W,T){
    W.gruppe(bank7);W.gruppe(messplatz7);W.teil('kalium7',-.148,.152,.192);
    T.filter=W.eben(new THREE.CylinderGeometry(.029,.029,.004,48),leuchten({color:0xffffff,opacity:.64}),-.255,.242,.192);
    T.filter.rotation.z=PI/2;
    this.griff(T.filter,[.13,.027,.13],[0,0,0],()=>'Nächster Filter',()=>{this.filter=(this.filter+1)%hg.length;this.U=0;});
    T.lampe=W.eben(new THREE.SphereGeometry(.016,32,12),leuchten({color:'#52fdff'}),-.48,.242,.192);
    T.lampe.scale.x=.3;T.schein=W.punkt(.078,'#47ebff',-.474,.242,.192);
    T.vor=verbindung(W,0x98fcff,.002);T.nach=verbindung(W,0xffffff,.002);
    T.amp=monitor(W,.158,.041,.128,.322,-.0305);
    // Drehpunkt liegt unter dem sichtbaren Skalenfenster.
    T.zeiger=W.gruppe(s=>s.kasten('schwarz',.0036,.11,.0015,0,.14,0),.377,.0686,-.031);
    T.knopf=W.gruppe(s=>s.kasten('papier',.0018,.013,.001,0,.009,0),.128,.086,-.017);
  }
  zeigen(T){
    const c=farbe(this.l);T.filter.material.color.set(c);
    T.schein.visible=T.lampe.visible=this.an;T.schein.material.opacity=this.hell/100;
    T.vor([-.478,.242,.192],[-.256,.242,.192],this.an);T.nach([-.254,.242,.192],[-.191,.242,.192],this.an,c);
    T.amp(this.an?this.I.toFixed(1)+' mV':'', (g)=>{g.fillStyle='#160c10';g.fillRect(0,0,340,155);
      g.font='bold 80px monospace';g.textAlign='right';g.shadowBlur=10;g.shadowColor='#ff315d';
      etikett(g,this.an?this.I.toFixed(1):'',224,108,'#ffb1b1');
      g.fillStyle='#deded5';g.fillRect(240,0,6,155);
      g.font='bold 51px monospace';etikett(g,this.an?'mV':'',327,110,'#ff959b');});
    T.zeiger.rotation.z=.63-1.26*(this.an?this.U:0);T.knopf.rotation.z=1.7-3.4*this.U;
  }
}
function spektrum(g,linien,ort,breite){
  tafel(g,340,155);
  g.fillStyle='#050818';g.fillRect(0,23,340,99);
  for(const l of linien)for(const d of seiten){
    const x=ort(l,d);g.fillStyle=g.shadowColor=farbe(l);g.shadowBlur=6;g.fillRect(x-1,31,2,82);g.shadowBlur=0;
  }
  g.fillStyle='#fff9';
  for(const x of breite)g.fillRect(x-.5,16,1,114);
}
class Balmer extends Atomplatz{
  constructor(a){
    super(a,'balmerplatz',[2.86,20.25],[['aqRoehren','aqGitter']]);
    // Das Netzgerät bleibt auch vom bisherigen Versuchsplatz aus erreichbar.
    const hv=teile.find(t=>t.bogen.bild==='122057'&&t.platz===6);
    if(hv){
      hv.modell='vsHvDigital';this.vorrat=[...this.vorrat,hv];this.teileJeArt[0].push('vsHvDigital');this.reserviere();
    }
  }
  get linien(){return this.gas?[3,4,5,6].map(balmer):hg;}
  get lambda(){return this.gitter*sinus(this.breite,this.L);}
  felderFuer(){
    Object.assign(this,{gas:0,L:500,breite:300,gitter:0,linie:0});
    this.info('Die beiden Marken lassen sich auf dem Spektrum antippen oder mit dem Regler verschieben. Kalibriere mit der grünen Hg-Linie bei 546,1 nm.',
      'Schau durch das Gitter: Links und rechts der Röhre stehen farbige Bilder von ihr vor dem Maßstab. Du siehst sie nur durch die Gitterfläche. Geh näher heran, dann passen mehr Linien hinein.',
      'Das Netzgerät stammt aus A313, das Gitter aus Schrank 5 in A316. Die beiden Bilder liegen symmetrisch um das Spaltbild.');
    const set=b=>this.breite=klemm(Math.round(b),100,530);
    return [tasten(this.schalter),this.sicht(['Aufbau','Durchs Gitter','Maßstab','Von oben']),this.wahl('Röhre','gas',['Quecksilber','Wasserstoff']),
      anzeige('Blick durch das Gitter',155,g=>{
        spektrum(g,this.an?this.linien:[],(l,d)=>170+d*abstand(l,this.L)*.3,seiten.map(d=>170+d*.3*this.breite));
        if(this.an){g.fillStyle='#fff';g.fillRect(169,30,2,84);}
        for(let i=-5;i<=5;i++)etikett(g,i*50,170+i*30,145);
        etikett(g,'1. Ordnung     ·     0     ·     1. Ordnung',170,14);
      },x=>set(abs(x-170)/.3)),this.regler('Abstand 2l','breite',100,530,1,'mm'),this.regler('Schirmweite L','L',350,500,5,'mm'),
      tasten(knopf('Grüne Hg-Linie kalibrieren',()=>this.gitter=546.1/sinus(this.breite,this.L),true,()=>!!this.gas||!this.an)),
      this.wahl('Übergang nach n = 2','linie',['3 · Hα','4 · Hβ','5 · Hγ','6 · Hδ']),
      werte(['Gitterkonstante',()=>this.gitter?zahl(this.gitter,1)+' nm':'erst kalibrieren'],['λ',()=>this.gitter?zahl(this.lambda,1)+' nm':'–'],
        ['R in 1/m',()=>this.gitter&&this.gas?zahl(rydberg(this.lambda,this.linie+3)):'–']),
      ...this.protokoll(()=>this.gitter&&this.gas?[this.linie+3,this.breite,zahl(this.lambda,1),zahl(rydberg(this.lambda,this.linie+3))]:['–',this.breite,'–','–'])];
  }
  blick(){
    if(this.nah===1)return {...this.ausschnitt(0,.154,-.245,.65,.27,0,0),auge:this.welt(0,.155,this.L/1000-.245+.042),nahgrenze:.012};
    return this.nah===2?this.ausschnitt(0,.153,-.239,.65,.27,0,.14):this.nah===3?this.ausschnitt(0,.08,0,1.4,.74,0,1.52):this.ausschnitt(0,.14,0,1.63,.88,-.1,.5);}
  bauen(W,T){
    W.teil('vsHvDigital',-.463,0,.074);T.hv=ziffern(W,.047,-.465,.1375,.1945);W.teil('aqRoehren',.444,0,.072);
    W.gruppe(s=>{
      s.kasten('beige',1.033,.043,.02,0,.155,-.257).kasten('anthrazit',.045,.308,.038,0,.155,-.222);
      bild(s,'aqSkala',1.031,.04,0,.155,-.246);
      for(const a of seiten)s.zyl('labguss',.038,.017,a*.297,.009,-.234).zyl('metall',.004,.152,a*.297,.082,-.258);
      roehrchen(s,0,.154,-.195);
      kabel(s,[-.413,.049,.197],[0,.285,-.195],'rot');kabel(s,[-.448,.049,.197],[0,.022,-.195]);
    });
    T.marken=seiten.map(()=>W.gruppe(s=>s.kasten('rot',.003,.06,.008,0,.154,-.238).kasten('rot',.018,.012,.014,0,.19,-.238)));
    T.gitter=W.teil('aqGitter');
    // Beugungsbilder der Röhre: Sie stehen im Abstand ±l auf der Ebene des Maßstabs, sichtbar nur durch das Gitter
    T.linien=leinwand(2048,256,()=>{});T.linien.generateMipmaps=false;T.linien.minFilter=THREE.LinearFilter;
    T.einblick=einblick(W,T.gitter,{b:.061,h:.061,ort:[0,.155,.0045],tiefe:.5,mass:[.64,.13],tex:T.linien,klar:true,schleier:.35});T.glut=verbindung(W,0xff88dd,.004);T.fleck=W.punkt(.121,'#e0cafe',0,.154,-.19);
    for(const [i,m] of T.marken.entries())this.griffX(m,'breite',100,530,2000*seiten[i],'Marken verschieben',[.03,.095,.03],[0,.16,-.238],x=>this.breite=Math.round(x));
  }
  maleLinien(T){
    const key=[this.an,this.gas,this.L].join();if(key===T.alt)return;T.alt=key;
    const g=T.linien.image.getContext('2d'),px=2048/640;g.clearRect(0,0,2048,256);
    if(this.an)for(const l of this.linien)for(const d of seiten){
      const x=1024+d*abstand(l,this.L)/2*px,v=g.createLinearGradient(x-9,0,x+9,0),f=farbe(l);
      v.addColorStop(0,f+'00');v.addColorStop(.33,f);v.addColorStop(.67,f);v.addColorStop(1,f+'00');
      g.fillStyle=v;g.fillRect(x-9,14,18,228);
    }
    T.linien.needsUpdate=true;
  }
  zeigen(T){
    this.maleLinien(T);T.einblick.visible=this.an;T.einblick.tiefe(this.L/1000+.0045);
    T.hv(this.an?'5,0 kV':'');T.gitter.position.z=this.L/1000-.245;T.marken.forEach((m,j)=>m.position.x=seiten[j]*this.breite/2000);
    T.glut([0,.097,-.191],[0,.211,-.191],this.an,this.gas?'#ff6796':'#9ddaff');T.fleck.visible=this.an;T.fleck.material.color.set(this.gas?'#ff7999':'#7bceff');
  }
}
class Gonio extends Atomplatz{
  constructor(a){super(a,'gonio7',[6.56,21.35],[['aqGonio','aqStrahler','aqNatrium']]);}
  get linien(){return this.gas?[589,589.6]:[402.6,447.1,501.6,587.6,667.8];}
  get lambda(){return abs(sin(rad*this.winkel))*1e6/600;}
  get skala(){return this.lupe?1360:34;}
  felderFuer(){
    Object.assign(this,{gas:0,winkel:15.5,lupe:0});this.info('Modellgitter mit 600 Strichen pro Millimeter. Die weiße Linie markiert das Fadenkreuz.','Tippe auf die gelbe Natriumlinie und vergrößere den Ausschnitt. Bei etwa 20,7° siehst du zwei Linien.');
    return [tasten(this.schalter),this.sicht(['Aufbau','Von oben']),this.wahl('Spektralröhre','gas',['Helium','Natrium'],i=>{this.gas=i;this.lupe=0;}),
      this.wahl('Okular','lupe',['Übersicht · 10°','Ausschnitt · 0,25°']),
      this.regler('Fernrohr','winkel',-26,26,.01,'°',2),anzeige('Okular',155,g=>{
        spektrum(g,this.an?this.linien:[],(l,a)=>170+this.skala*(a*gitterwinkel(l)-this.winkel),[170]);
        etikett(g,this.lupe?'Okular · 0,25°':'Okular · 10°',170,15);etikett(g,zahl(this.winkel,2)+'°',170,146);
      },x=>this.winkel=klemm(this.winkel+(x-170)/this.skala,-26,26)),
      werte(['λ im Fadenkreuz',()=>zahl(this.lambda,1)+' nm']),...this.protokoll(()=>[this.gas?'Na':'He',this.winkel<0?zahl(this.winkel,2):'–',this.winkel>=0?zahl(this.winkel,2):'–',zahl(this.lambda,1)])];
  }
  bauen(W,T){
    W.gruppe(gonioBasis,0,0,.081);T.arm=W.gruppe(fernrohr7,0,0,.081);
    T.lampen=['aqStrahler','aqNatrium'].map(id=>W.teil(id));T.licht=W.punkt(.09,'#fdb44e',0,.17,-.21);
    T.strahl=verbindung(W,0xffde73);T.beugung=verbindung(W,0xffde73);
    this.griffX(T.arm,'winkel',-26,26,240,'Fernrohr schwenken',[.069,.068,.168],[0,.17,.182]);
  }
  zeigen(T){
    T.lampen.forEach((m,i)=>m.position.set(this.gas===i?0:.27,0,-.229));
    T.licht.visible=this.an;T.licht.material.color.set(this.gas?'#ffcd37':'#ffaf53');
    const a=rad*this.winkel;T.arm.rotation.y=a;
    T.strahl([0,.172,-.207],[0,.172,.081],this.an);
    T.beugung([0,.172,.081],[.087*sin(a),.172,.081+.087*cos(a)],this.an,farbe(this.lambda));
  }
}
class Zaehler extends Atomplatz{
  constructor(a){
    const t=['aqNEVA','aqDetektor','aqSet'];
    super(a,'zaehler7',[6.56,22.55],[t,[...t,'aqBlei7'],['aqNEVA','aqFenster','aqSet']]);
  }
  felderFuer(i){
    Object.assign(this,{typ:i===2?0:2,cm:i===2?1:6,mm:0,dauer:5});
    this.null();this.info('Die Nullrate wird bei entferntem Präparat gemessen. Die Abstände beziehen sich auf das Eintrittsfenster. Der Modellabstand zum Zentrum ist um 1 cm größer.','Die Abschwächung ist energieabhängig. Das Modell nimmt für γ eine Halbwertsdicke von 6 mm Blei an.');
    const set=k=>v=>{this[k]=v;this.null();};
    return [tasten(knopf(()=>this.an?'Anhalten':'Messung starten',()=>{if(this.sek>=this.dauer)this.null();this.an=!this.an;},true),knopf('Reset',()=>this.null())),
      this.sicht(['Aufbau','Zählrohr']),this.wahl('Präparat','typ',['α','β⁻','γ','ohne'],set('typ')),
      this.regler('Abstand','cm',1,27,.5,'cm',1,set('cm')),...(i===1?[this.regler('Blei','mm',0,24,1,'mm',0,set('mm'))]:[]),
      this.regler('Torzeit','dauer',1,30,1,'s',0,set('dauer')),
      werte(['Impulse',()=>this.n],['Zeit',()=>zahl(this.sek,1)+' s'],['Rate',()=>zahl(this.rate,2)+' / s']),
      ...this.notizen(this.v.spalten,()=>i===1?[this.mm,this.n,zahl(this.rate,2),zahl(this.rate-1.4,2)]:[i?['α','β⁻','γ','–'][this.typ]:zahl(this.cm+1,1),i?zahl(this.cm,1):zahl(this.sek,1),this.n,zahl(this.rate,2)],()=>!this.sek)];
  }
  null(){this.n=0;this.sek=0;this.an=false;this.rest=Math.log(Math.max(1e-12,Math.random()));this.blitz=0;}
  get rate(){return this.sek?this.n/this.sek:0;}
  blick(){return this.nah?this.ausschnitt(-.022,.052,.045,.58,.23,0,.61):super.blick();}
  bauen(W,T){
    W.teil('aqNEVA',.336,0,-.045);
    T.fenster=W.teil('aqFenster',.097,.03,.066);
    T.sonde=W.teil('aqDetektor',.066,.028,.066);
    T.anzeige=ziffern(W,.108,.336,.108,.057);
    T.blei=W.teil('aqBlei7',-.255,0,-.129);
    T.platte=W.gruppe(s=>s.kasten('aqBlei',.001,.147,.084,0,.074,.066));
    W.gruppe(s=>{
      s.kasten('labguss',.5,.026,.097,-.061,.014,.066);
      bild(s,'aqSkala',.47,.019,-.061,.016,.115);
      s.rohr('schwarz',[[.179,.053,.066],[.216,.019,.118],[.302,.008,.155],[.35,.017,.089],[.35,.031,.047]],.0026);
    });
    T.probe=W.gruppe(s=>s.kasten('labguss',.031,.051,.056,-.016,.027,0).zyl('aqMessing',.017,.026,-.013,.053,0,quer),0,0,.066);
    T.stiel=W.gruppe(s=>s.zyl('chrom',.004,.095,-.016,-.016,0),0,0,0,T.probe);
    T.sondenkabel=W.gruppe(s=>s.rohr('schwarz',[[.032,.033,.115],[.13,.027,.154],[.174,.054,.066],[.181,.053,.066]],.0023));
    T.puls=W.punkt(.038,'#ff5533',.34,.075,.058);
    this.griffX(T.probe,'cm',1,27,-100,'Präparat verschieben',[.05,.08,.063],[0,.04,0],x=>{this.null();this.cm=Math.max(this.mm/10+.2,x);});
  }
  zeigen(T,dt){
    this.cm=Math.max(this.mm/10+.2,this.cm);
    if(this.an){
      const t=Math.min(dt,this.dauer-this.sek);
      this.sek+=t;this.rest+=t*(this.typ===3?1.4:impulsrate(this.typ,this.cm,this.mm));
      while(this.rest>=0){this.n++;this.blitz=.07;this.rest+=Math.log(Math.max(1e-12,Math.random()));}
      if(this.sek>=this.dauer)this.an=false;
    }
    this.blitz-=dt;T.puls.visible=this.blitz>0;T.anzeige(String(this.n).padStart(5,'0'));
    T.fenster.visible=this.art===2;
    T.sonde.visible=T.sondenkabel.visible=T.stiel.visible=!T.fenster.visible;
    T.probe.position.y=T.fenster.visible?0:.074;
    T.probe.visible=this.typ!==3;T.probe.position.x=.019-this.cm/100;
    T.blei.visible=this.art===1;T.platte.visible=this.mm>0;T.platte.scale.x=this.mm||1;T.platte.position.x=.018-this.mm/2000;
  }
}
class Nebel extends Atomplatz{
  constructor(a){super(a,'spur7',[2.86,22.55],[['aqNebel']]);}
  expansion(){this.zeit=0;this.an=true;this.halt=false;this.startwinkel=Math.random()*2*PI;}
  felderFuer(){
    this.halt=false;this.startwinkel=0;this.info('Der Blasebalg löst die Expansion aus. Die hellen Punkte markieren die kondensierten Tröpfchen. Die Spuren sind schematisch.');
    return [tasten(knopf('Expansion',()=>this.expansion(),true),knopf(()=>this.halt?'Weiter':'Standbild',()=>this.halt=!this.halt)),this.sicht(['Kammer','Von oben']),
      werte(['α',()=>'kurze, dichte Spur'],['β⁻',()=>'dünne, geknickte Spur'])];
  }
  blick(){return this.ausschnitt(0,.15,0,this.nah?.204:.38,this.nah?.213:.3,0,this.nah?1.55:.68);}
  bauen(W,T){
    T.glass=W.teil('aqNebel',0,.156,0);T.glass.rotation.x=PI;
    W.gruppe(s=>{
      s.zyl('labguss',.097,.009,0,.005,0);
      for(const a of seiten)s.zyl('chrom',.004,.132,.075*a,.07,0);
    });
    T.spuren=reihe(6,i=>reihe(i%2?34:24,j=>W.punkt(i%2?.0036:.0064,i%2?'#b7dfff':'#fffced',0,.157,0)));
    this.griff(T.glass,[.15,.135,.15],[0,.077,0],()=>'Expansion',()=>this.expansion());
  }
  zeigen(T,dt){
    if(this.halt)this.zeit-=dt;
    T.glass.scale.y=1-(this.an?.17*Math.exp(-this.zeit*10):0);
    for(const [i,l] of T.spuren.entries()){
      const a=i*PI/3+this.startwinkel;
      l.forEach((p,j)=>{
        const t=this.zeit-.16*i-j*.009,r=.008+j*(i%2?.0017:.00116),s=i%2?.003*sin(j*.47)+.0003*j:0;
        p.visible=this.an&&t>0&&t<5;p.material.opacity=klemm(1.3-t/4,0,1);
        p.position.set(r*cos(a)-s*sin(a),.157,r*sin(a)+s*cos(a));
      });
    }
  }
}
class Ablenkung extends Atomplatz{
  constructor(a){super(a,'ablenk7',[2.86,18],[['aqKammer','aqMagnet']]);}
  felderFuer(){
    this.B=65;this.info('Schematische Bahnradien für drei unterschiedliche Impulse. Die α-Ablenkung ist zur besseren Sichtbarkeit vergrößert.','In der Draufsicht ist der obere Polschuh ausgeblendet. Beim Umpolen tauschen Nordpol (rot) und Südpol (grün) ihre Plätze.');
    return [tasten(knopf(()=>this.an?'Bahnen ausblenden':'Bahnen einblenden',()=>this.an=!this.an,true),knopf('Feld umkehren',()=>this.B=-this.B)),
      this.regler('Magnetfeld','B',-100,100,1,'mT'),this.sicht(['Kammer','Von oben']),
      werte(['α · rot',()=>zahl(1000*this.z(0,1),1)+' mm'],['β⁻ · blau',()=>zahl(1000*this.z(1,1),1)+' mm'],['γ · gelb',()=>'0 mm']),
      ...this.protokoll(()=>['α / β⁻',this.B,this.B>0?'↑ / ↓':this.B<0?'↓ / ↑':'–',zahl(this.z(1,1)*1000,1)])];
  }
  z(i,u){const k=[-.0005,.00245,0][i]*this.B;return .213*k*u*u/(1+Math.sqrt(1-(k*u)**2));}
  blick(){return this.ausschnitt(-.024,.075,0,.682,.39,this.nah?0:-.43,this.nah?1.56:.72);}
  bauen(W,T){
    W.gruppe(analyse7);W.teil('aqMagnet',-.268,0,0);
    T.pole=[-1,0,1].map(richtung=>[false,true].map(oben=>
      W.gruppe(s=>polschuh7(s,oben,!richtung?'metall':(richtung>0)===oben?'rot':'gruen'))));
    T.bahnen=[0xff6655,0x498aff,0xffdc49].map(c=>reihe(25,()=>verbindung(W,c,.0014)));
    T.punkte=[0xff6655,0x498aff,0xffdc49].map(c=>W.eben(new THREE.SphereGeometry(.0025,12,8),leuchten({color:c})));
  }
  zeigen(T){
    T.pole.forEach((paar,k)=>paar.forEach((teil,oben)=>{
      teil.visible=k-1===Math.sign(this.B)&&!(oben&&this.nah);
    }));
    T.bahnen.forEach((l,i)=>{
      const p=u=>[-.068+.213*u,.097,this.z(i,u)];
      T.punkte[i].visible=this.an;
      T.punkte[i].position.set(...p(1));
      l.forEach((f,j)=>f(p(j/l.length),p((j+1)/l.length),this.an));
    });
  }
}
const druck=['10','3','1','0,3','0,03','0,001'];
const zustand=['Glimmfaden','Leuchtsäule','enge Schichten','weite Schichten','Wandfluoreszenz','fast dunkel'];
function saeule(W,querlage,x,y){
  const hell=reihe(24,i=>W.eben(new THREE.CylinderGeometry(.011,.011,.006,18),
    leuchten({color:0xff7ab9}),x,y,0));
  return (an,druck)=>{
    hell.forEach((p,j)=>{
      const a=(j-11.5)*(querlage?.0128:.0087);
      if(querlage){p.rotation.z=PI/2;p.position.x=a;}else p.position.y=y+a;
      p.visible=an&&(druck<2||druck===2&&j%2===0||druck===3&&j%4===0||druck===4&&j>19);
      p.scale.set(druck===0?.19:1,druck<2?2.16:1,druck===0?.19:1);
      p.material.color.set(druck===4?'#97ff95':j<3?'#a384ff':'#ff86b4');
    });
  };
}
class Roehren extends Atomplatz{
  constructor(a){
    super(a,'roehren7',[2.86,19.1],[['aqMuell'],['aqMalta'],['aqEntladung'],['aqCross'],['aqMalta'],['aqMalta'],['aqMalta']]);
    this.leihe(teile.find(t=>t.modell==='phywe25'),[1,2,3,4,5,6]);
  }
  get vorspannung(){return this.art!==4||!this.modus?0:this.modus===2?this.auf:this.ladung;}
  get bild(){return schattenbild(this.kv,this.vorspannung,this.feld);}
  tipp(){return this.art===0&&this.an?SCHRITTE[this.szene]:super.tipp();}
  get typ(){return this.art>=4?1:this.art;}
  felderFuer(i){
    Object.assign(this,{kv:i===0?60:3,druck:2,kreuz:i===6?0:1,ladung:i===4?.6:0,modus:i===4?1:0,auf:0,magnet:0,feld:i===5?1:i===6?3:0,szene:0,ablauf:true,prozess:0,uhr:0});
    this.info('Leuchten und Teilchenbahnen sind schematisch dargestellt.');
    if(this.typ===1){
      this.info('Die Kreuzröhre hängt am PHYWE-Gerät aus A313. Das Schirmbild ist ein qualitatives Modell. Die angezeigten Maße und Winkel dienen dem Vergleich.',
        'Das Kreuz erscheint auf dem Schirm als dunkler Bereich, weil dort keine Elektronen auftreffen. Das Magnetfeld ist in Strahlrichtung positiv.',
        ...(i===4?['Die glühende Kathode wirft auch Licht. Ihr schwacher Lichtschatten bleibt immer gleich groß.','Ein isoliertes Kreuz sammelt Elektronen, bis es sich fast auf die Beschleunigungsspannung aufgeladen hat.']:[]),
        ...(i===1?['Der Stabmagnet liegt rechts neben der Röhre auf Höhe des Kreuzes.']:[]));
      const notiz=()=>i===1?[this.kreuz?'ja':'nein',zahl(this.kv,1),this.kreuz?'Schatten':'hell']:
        [zahl(this.kv,1),i===4?this.modus===2?'isoliert':zahl(-this.vorspannung,1):zahl(this.feld,1),i===4?this.arm:zahl(i===5?this.bild.winkel/rad:102*this.bild.fokus,1)];
      return [tasten(this.schalter),this.sicht(['Aufbau','Leuchtschirm','Seitenansicht']),
        this.wahl('Kreuz','kreuz',['Wegklappen','Aufrichten']),
        this.regler('Beschleunigung','kv',1,5,.1,'kV',1),
        ...(i===1?[this.wahl('Stabmagnet','magnet',['weg','Nordpol','Südpol'])]:[]),
        ...(i===4?[this.wahl('Anschluss am Kreuz','modus',['geerdet','geladen','isoliert'],j=>{this.modus=j;this.auf=0;}),{...this.regler('Negative Spannung am Kreuz','ladung',0,5,.1,'kV',1),wenn:()=>this.modus===1}]:[]),
        ...(i>=5?[this.regler('Axiales Feld','feld',-4.5,4.5,.1,'mT',1),
          tasten(knopf('Umpolen',()=>this.feld=-this.feld),knopf('Feld aus',()=>this.feld=0))]:[]),
        werte(i===4?['Breite eines Kreuzarms',()=>this.an&&this.kreuz?this.arm+(this.bild.saum<Infinity?' mm':''):'–']:['Schattenbreite',()=>this.an&&this.kreuz?zahl(76*this.bild.groesse,1)+' mm':'–'],
          ['Lichtfleck',()=>this.an?zahl(102*this.bild.fokus,1)+' mm':'–'],
          ['Drehwinkel',()=>this.an&&this.kreuz?zahl(this.bild.winkel/rad,1)+'°':'–']),
        ...this.notizen(this.v.spalten,notiz,()=>!this.an||i!==6&&!this.kreuz)];
    }
    if(i===2){
      this.druck=0;this.pumpzeit=0;
      return [tasten(this.schalter,knopf(()=>this.auto?'Pumpe stoppen':'Abpumpen',()=>{
        if(this.druck===5)this.druck=0;this.auto=!this.auto;this.pumpzeit=0;
      })),this.sicht(['Aufbau','Entladung']),this.wahl('Druck in hPa','druck',druck,j=>{this.auto=false;this.druck=j;}),
      werte(['Beobachtung',()=>this.an?zustand[this.druck]:'aus']),
      ...this.protokoll(()=>[druck[this.druck],this.an?this.druck===4?'grün':this.druck===5?'dunkel':'rosa':'aus',zustand[this.druck]])];
    }
    if(i===0){
      this.info('Die Röhre ist ein Anschauungsstück. Sie ist unbrauchbar gemacht und bekommt keine Hochspannung. Die Animation zeigt nur, was früher im Betrieb geschah. Teilchen und Wellenzüge sind stark vergrößert und verlangsamt.',
        'Bremsstrahlung: Ein Atomkern lenkt das Elektron ab und bremst es. Die abgegebene Energie trägt ein Photon fort. Höchstens ist das die ganze Energie e · U.',
        'Charakteristische Strahlung: Ein Elektron schlägt ein anderes aus der innersten Schale von Wolfram. Dafür braucht es mindestens 69,5 keV. Ein Elektron von außen füllt die Lücke und sendet dabei ein Photon aus.',
        'Der Teller dreht sich, damit sich die Hitze auf eine Brennbahn verteilt. Sein schräger Rand lässt die Strahlung zur Seite hinaus.');
      const weiter=j=>{this.szene=j;this.ablauf=false;this.an=true;};
      return [tasten(knopf(()=>this.an?'Animation anhalten':'Animation starten',()=>{this.an=!this.an;if(this.an){this.szene=0;this.uhr=0;this.ablauf=true;}},true)),
        this.sicht(['Ganze Röhre','Teller nah','Lupe']),
        this.wahl('Schritt','szene',['Heizen','Fliegen','Bremsen','Strahlen'],weiter),
        this.wahl('Lupe im Teller','prozess',['Bremsstrahlung','Charakteristisch'],j=>{this.prozess=j;if(this.szene<2)weiter(3);}),
        this.regler('Spannung im Modell','kv',30,120,1,'kV'),
        {art:'bild',name:'Spektrum der Strahlung',b:340,h:156,zeichne:(g,b,h)=>maleStrahlspektrum(g,b,h,this.kv)},
        ...this.protokoll(()=>[this.kv,this.kv,zahl(grenzwelle(this.kv),1)])];
    }
    return [tasten(this.schalter),this.sicht(['Aufbau','Detail']),
      ...([this.wahl('Röhre · Druck in hPa','druck',druck),werte(['Beobachtung',()=>this.an?zustand[this.druck]:'aus']),
        ...this.protokoll(()=>[this.druck+1,druck[this.druck],zustand[this.druck]])])];
  }
  get arm(){const {arm,saum}=this.bild;return saum<Infinity?zahl(arm,1):'kein Elektronenbild';}
  blick(){
    if(this.art===0)return this.nah===1?this.ausschnitt(-.022,.166,0,.085,.062,-.08,.2):this.nah===2?this.ausschnitt(.147,.2,.02,.17,.145,-.3,.2):this.ausschnitt(.03,.16,0,.5,.36,-.2,.2);
    const i=this.typ,y=[.16,this.art>=5?.134:.075,.048,.155][i];
    if(this.nah===1&&i===1)return this.ausschnitt(0,y,.145,.176,.164,0,.01,.09);
    if(this.nah===2)return this.ausschnitt(0,y,0,.485,.32,1.52,.12);
    if(!this.nah&&i)return this.ausschnitt(i===2?.015:this.art>=4?-.036:-.158,.113,0,i===2?1.39:this.art>=4?1.21:1.04,.52,i===1?.44:-.18,.34);
    return this.ausschnitt(0,y,0,[.52,.52,.62,.56][i],[.43,.31,.26,.45][i],this.nah?0:-.31,this.nah?.12:.32);
  }
  bauen(W,T){
    const [m,k]=T.teile=[W.teil('aqMuell'),W.gruppe(birne7),W.teil('aqEntladung'),W.teil('aqCross')];
    roehrenzubehoer(W,T,pumpe);
    T.wert=ziffern(W,.07,-.058,.128,.1022,T.netz);
    T.prinzip=strahlanimation(W,m);
    // Stabmagnet auf einem Holzklotz, rechts neben dem Kreuz
    T.magnet=W.gruppe(s=>{for(const v of seiten)s.kasten(v<0?'magnetrot':'magnetgruen',.05,.014,.014,v*.025,.075,0);s.kasten('leiste',.06,.067,.04,0,.0335,0);},.125,0,.05);
    T.kreuz=W.gruppe(kreuz7,0,.075,.05,k);
    const tex=leinwand(512,512,()=>{}),g=tex.image.getContext('2d');
    W.eben(new THREE.CircleGeometry(.051,96),leuchten({map:tex,transparent:false,depthWrite:true}),0,.075,.14,k);
    T.schirm=()=>{
      const key=[this.kv,this.feld,this.vorspannung.toFixed(2),this.an,this.kreuz,this.magnet,this.art].join();
      if(key===T.alt)return;
      T.alt=key;
      const {winkel,fokus,groesse,saum}=this.bild,mm=256/51;
      const form=(k,farbe,rand=0)=>{ // Kreuz im Maßstab k; rand: weicher Saum in mm
        g.save();g.scale(k*mm,k*mm);g.fillStyle=g.strokeStyle=farbe;g.lineJoin='round';g.lineWidth=2*rand/k;
        for(let j=0;j<4;j++){
          g.beginPath();g.moveTo(-.3,1);g.lineTo(-16,-38);g.lineTo(0,-29);g.lineTo(16,-38);g.lineTo(.3,1);g.closePath();if(rand)g.stroke();g.fill();g.rotate(PI/2);
        }
        g.fillRect(-1.6-rand/k,29,3.2+2*rand/k,38);g.restore();
      };
      g.save();g.fillStyle='#414f45';g.fillRect(0,0,512,512);
      if(this.an){
        g.translate(256,256);
        // Schwaches Licht der glühenden Kathode: Sein Schatten bleibt, was auch immer die Elektronen tun
        g.fillStyle='#5d6a55';g.fillRect(-256,-256,512,512);if(this.kreuz)form(1.18,'#39463c');
        if(saum===Infinity){g.restore();tex.needsUpdate=true;return;}
        // Ein Nordpol rechts drückt die Elektronen nach oben: F = −e · v × B
        g.translate(0,this.magnet?(this.magnet===1?-1:1)*8.5*mm*Math.sqrt(3/this.kv):0);g.rotate(-winkel);
        const r=fokus*256,licht=g.createRadialGradient(0,0,0,0,0,r);
        licht.addColorStop(0,'#c7ff9f');licht.addColorStop(.85,'#69ee89');licht.addColorStop(1,'#27a069');
        g.globalAlpha=.44+.56*Math.sqrt(this.kv/5);
        g.fillStyle=licht;g.beginPath();g.arc(0,0,r,0,2*PI);g.fill();g.clip();
        if(this.kreuz){
          g.globalAlpha=1;if(saum){form(groesse,'rgba(52,80,58,.55)',saum*1.25);form(groesse,'#2a4636',saum);}form(groesse,'#122d23');
        }
      }
      g.restore();tex.needsUpdate=true;
    };
    T.rohr=saeule(W,true,0,.048);T.cross=reihe(6,j=>saeule(W,false,(j-2.5)*.046,.164));
    T.pfeil=W.gruppe(s=>s.kasten('rot',.026,.007,.024,0,.02,.055));
  }
  zeigen(T,dt){
    const typ=this.typ;
    if(typ===2&&this.auto&&(this.pumpzeit+=dt)>=2.3){
      this.pumpzeit=0;this.druck++;if(this.druck===5)this.auto=false;
    }
    T.teile.forEach((p,i)=>p.visible=typ===i);
    T.netz.visible=typ!==0;T.pumpe.visible=typ===2;
    T.leitungen.forEach((p,i)=>p.visible=typ===i+1);
    T.spulenkabel.visible=T.spulen.visible=this.art>=5;if(T.spulen.visible)T.leitungen[0].visible=false;T.zweit.visible=this.art===4;
    T.teile[1].position.y=T.spulen.visible?.059:0;
    T.wert(typ&&this.an?zahl(this.kv,1):'');
    if(typ===0){
      if(this.an&&this.ablauf&&this.szene<3&&(this.uhr+=dt)>[3.5,4.5,5][this.szene]){this.uhr=0;this.szene++;}
      T.prinzip(this.an,this.szene,this.prozess,this.kv,this.zeit,dt,this.nah!==1);
      if(this.nah===2&&this.szene<2)this.szene=2;
    }
    T.magnet.visible=this.art===1&&!!this.magnet;T.magnet.rotation.y=this.magnet===2?PI:0;
    if(this.modus===2)this.auf=this.an&&this.kreuz?Math.min(this.kv,this.auf+(this.kv*1.02-this.auf)*Math.min(1,dt*1.5)):0;
    T.kreuz.rotation.x=this.kreuz?0:-PI/2;T.kreuz.position.y=this.kreuz?.075:.028;
    if(typ===1)T.schirm();
    T.rohr(typ===2&&this.an,this.druck);T.cross.forEach((f,j)=>f(typ===3&&this.an,j));
    T.pfeil.visible=typ===3;T.pfeil.position.x=(this.druck-2.5)*.046;
  }
}
class Paulfalle extends Atomplatz {
  constructor(a){super(a,'paulplatz',[5.25,21.35],[['aqPaul']]);}
  felderFuer(){
    Object.assign(this,{q:.48,a:0,tempo:0,spur:1,ion:neuesIon()});
    const neu=k=>v=>{this[k]=v;this.ion=neuesIon();};
    this.info('Idealisiertes Modell in Zeitlupe. q beschreibt die Stärke des Wechselfelds, a den Gleichanteil. Beide Parameter sind dimensionslos. Eine Periode entspricht im Modell π Zeiteinheiten.',
      'Das Feld fokussiert abwechselnd axial und radial. Die Ringfarbe zeigt die Phase. Die Spur stellt die letzten sechs Perioden in der Vorderansicht dar.',
      'Ein Treffer an der Modellgrenze beendet den Flug. Jede Regleränderung setzt das Ion an denselben Startpunkt.');
    return [tasten(knopf(()=>this.an?'Anhalten':this.ion.verloren?'Neu starten':'Start',()=>{
      if(this.ion.verloren)this.ion=neuesIon();this.an=!this.an;
    },true),knopf('Ion einsetzen',()=>{this.ion=neuesIon();this.an=false;})),
      this.sicht(['Aufbau','Elektroden','Von oben']),
      this.regler('Wechselfeld q','q',0,1.3,.01,'',2,neu('q')),this.regler('Gleichfeld a','a',-.25,.25,.01,'',2,neu('a')),
      this.wahl('Zeitlupe','tempo',['1×','¼×']),this.wahl('Bahnspur','spur',['aus','ein']),
      werte(['Teilchen',()=>this.ion.verloren?'entwichen':this.an?'in der Falle':'angehalten'],['Perioden',()=>zahl(this.ion.schritte/128,1)]),
      anzeige('Bahn von vorne · x und y in mm',155,g=>this.bahn(g)),
      ...this.protokoll(()=>[zahl(this.q,2),zahl(this.a,2),zahl(this.ion.schritte/128,1),this.ion.verloren?'entwichen':'in der Falle'])];
  }
  bahn(g){
    tafel(g,340,155);
    g.strokeStyle='#4b6685';g.beginPath();g.moveTo(50,76);g.lineTo(290,76);g.moveTo(170,13);g.lineTo(170,139);g.stroke();
    for(const d of seiten){
      etikett(g,d*60+'',170+112*d,94);etikett(g,d*40+'',195,80-58*d);
      g.fillStyle='#bd8135';g.fillRect(170+d*91-5,58,10,36);g.fillRect(140,74-62*d,60,4);
    }
    const p=this.ion;
    if(this.spur){g.strokeStyle='#77dbff';g.beginPath();for(const [x,y] of p.spur)g.lineTo(170+1.5*x,76-1.5*y);g.stroke();}
    g.fillStyle=p.verloren?'#ff8466':'#fff496';g.beginPath();g.arc(170+p.x*1.5,76-p.y*1.5,4,0,2*PI);g.fill();
  }
  blick(){return this.nah?this.ausschnitt(0,.154,0,.235,.17,.28,this.nah===2?1.52:.17):this.ausschnitt(-.097,.123,0,.724,.395,.13,.275);}
  bauen(W,T){
    W.gruppe(fallensteuerung,-.285,0,.015);
    T.led=W.eben(new THREE.SphereGeometry(.0036,12,10),leuchten({color:'#69fb9c'}),-.359,.098,.104);
    T.ausgang=W.gruppe(s=>s.kasten('weiss',.002,.01,.002,0,.007,0),-.248,.054,.12);
    T.offset=W.gruppe(s=>s.kasten('weiss',.002,.01,.002,0,.007,0),-.307,.054,.12);
    W.gruppe(s=>{
      s.kasten('aqSockel',.271,.027,.194,0,.014,0).kasten('labblech',.264,.004,.187,0,.03,0);
      for(const d of seiten){
        s.zyl('chrom',.0045,.252,d*.102,.159,-.045).zyl('beige',.012,.025,d*.102,.152,-.045)
          .zyl('aqMessing',.003,.048,d*.088,.152,-.044,quer);
        s.kasten('metall',.223,.01,.066,0,.152+.127*d,-.02)
          .zyl('beige',.017,.043,0,.152+.101*d,0).zyl('aqMessing',.009,.035,0,.152+.07*d,0);
        const profil=[[.001,.042],[.011,.043],[.022,.045],[.035,.049],[.035,.055],[.001,.055]].map(([r,y])=>[r,.152+d*y]);
        drehteil(s,'aqMessing',d<0?profil.reverse():profil,0,0,0);
      }
      for(const d of seiten)ring(s,'aqMessing',.067,.006,0,.152+d*.006,0,PI/2);
      s.zyl('beige',.019,.043,0,.051,0).zyl('metall',.019,.016,0,.276,0);
      s.rohr('rot',[[-.211,.099,.106],[-.201,.093,.149],[-.163,.015,.137],[-.152,.012,-.018],[-.125,.152,-.045],[-.047,.152,-.044]],.0024)
        .rohr('schwarz',[[-.211,.071,.106],[-.209,.027,.169],[-.147,.009,.127],[-.089,.024,.021],[-.103,.033,-.042]],.0024);
    });
    T.phase=W.eben(new THREE.TorusGeometry(.069,.0024,8,64),leuchten({}),0,.152,0);T.phase.rotation.x=PI/2;
    T.ion=W.eben(new THREE.SphereGeometry(.0036,20,14),leuchten({color:'#fff792'}));T.glanz=W.punkt(.042,'#ffb134',0,0,0,T.ion);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(193*3),3));
    T.linie=new THREE.Line(geo,new THREE.LineBasicMaterial({color:'#15bfff',toneMapped:false}));
    T.linie.frustumCulled=false;T.linie.raycast=()=>{};W.g.add(T.linie);
  }
  zeigen(T,dt){
    const p=this.ion;
    if(this.an)paulSchritt(p,dt*PI*(this.tempo?.75:3),this.a,this.q);
    if(p.verloren)this.an=false;
    T.led.visible=this.an;T.ausgang.rotation.z=2-4*this.q/1.3;T.offset.rotation.z=-8*this.a;
    T.ion.position.set(p.x/1000,.152+p.y/1000,p.z/1000);
    T.glanz.visible=!p.verloren;T.ion.material.color.set(p.verloren?'#ff7755':'#fff792');
    T.phase.material.color.set(this.q?Math.cos(2*PI*p.schritte/128)>0?'#e95441':'#449eff':'#62686f');
    const g=T.linie.geometry;T.linie.visible=!!this.spur;
    p.spur.forEach(([x,y,z],i)=>g.attributes.position.setXYZ(i,x/1000,.152+y/1000,z/1000));
    g.setDrawRange(0,p.spur.length);g.attributes.position.needsUpdate=true;
  }
}
export const ATOMPLAETZE=[Paulfalle,Roentgen,Kalium,Balmer,Gonio,Zaehler,Nebel,Ablenkung,Roehren];
