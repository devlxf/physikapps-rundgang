// Versuche mit den Geräten aus Oberschrank 2 in A315: Franck-Hertz mit Quecksilber, Spiegelgalvanometer und Zähler (Ordner 022).
import * as THREE from 'three';
import { werte,anzeige } from './laborplatz.js';
import { knopf,tasten } from './messgeraete.js';
import { kugel,ring,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { zahl as n,klemm,front,leuchten } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { stabthermometer } from './druckgeraete.js';
import { franckhertzofen,FH,nevazaehler,NZ } from './zaehlergeraete.js';
import { ZAEHL,hgstrom,GALVA,ausschlag,daempfung,fallzeit } from './sammlungsauftraege.js';
import { Sammlungsplatz,regler,wahl,um,achsen } from './sammlungsplatz.js';
import { generator,multimeter,steckpunkt } from './echtgeraete.js';

const {PI,sin,cos,exp,min,max,abs,round,floor,random}=Math,flach=PI/2;
neueMaterialien({
  zvSkala:front(1500,260,'#fffdf2',[],g=>{g.fillStyle='#1b1b20';g.font='bold 58px Arial';g.textAlign='center';for(let i=-60;i<=60;i++){const x=750+i*12;g.fillRect(x-1.5,0,3,i%10?i%5?44:70:100);if(i%10===0)g.fillText(abs(i),x,170);}}),
  zvLampe:{color:'#2b2f33',roughness:.5}
});
const FARBE=['#64e8ca','#ffb066','#8dbbff','#e6a8ff','#ff9f7a'];
const franckhertz={
  strom:true,blick:[-.02,.14,.02,1.08,.52,-.06,.26],detail:[0,.15,.03,.3,.28,-.1,.12,.08],blicke:['Aufbau','Ofen'],
  wissen:'Das Betriebsgerät gibt am linken Ausgang ein Zehntel der Beschleunigungsspannung aus und am rechten eine Spannung, die dem Strom entspricht: 1 V steht hier für 1 nA. Die Gegenspannung beträgt 1,5 V. Das Modell rechnet mit einer Kontaktspannung von 2 V, deshalb liegt das erste Minimum nicht bei 4,9 V. Der Abstand der Minima bleibt davon unberührt. Der Ofen heizt hier viel schneller als in Wirklichkeit und wird außen heiß.',
  start:{an:true,soll:180,T:22,U:0,auto:false,K:[]},
  felder:(p,z)=>[
    tasten(um(p,'an','Geräte ein','Geräte aus',()=>{z.auto=false;},true),knopf(()=>z.auto?'Anhalten':'Langsam hochfahren',()=>{if(!z.auto&&z.U>=39.5)z.U=0;z.auto=!z.auto;},false,()=>!z.an),knopf('Kurven löschen',()=>{z.K=[];})),
    regler(p,'Heizung, Sollwert','soll',20,200,5,'°C'),{...regler(p,'Beschleunigungsspannung','U',0,40,.1,'V',1),stelle:v=>{z.auto=false;z.U=v;}},
    werte(['Ofenthermometer',()=>n(z.T)+' °C'],['Messverstärker',()=>n(franckhertz.I(z),2)+' nA']),
    anzeige('Strom und Beschleunigungsspannung',190,g=>{const D=achsen(g,190,[0,40,8,0,'U / V'],[0,5,5,0,'I / nA']);z.K.forEach((k,i)=>{const f=FARBE[i%5];D.zug(k.P,f);g.fillStyle=f;g.textAlign='left';g.fillText(k.T+' °C',48,34+i*13);});D.punkt(z.U,franckhertz.I(z));})
  ],
  I:z=>z.an?hgstrom(z.U,z.T):0,
  takt(z,dt){
    const ziel=z.an?z.soll:22;z.T+=(ziel-z.T)*min(1,dt*.35);if(abs(z.T-ziel)<.3)z.T=ziel;
    if(z.auto){z.U=min(40,z.U+dt*1.7);if(z.U>=40)z.auto=false;}
    if(!z.an)return;const T=round(z.T/5)*5;let k=z.K.at(-1);
    if(!k||k.T!==T){if(k&&k.P.length<12)z.K.pop();k={T,P:[]};z.K.push(k);if(z.K.length>5)z.K.shift();}
    const u=k.P.at(-1)?.[0]??-1;if(z.U>u+.12)k.P.push([z.U,franckhertz.I(z)]);
  },
  gesperrt:z=>!z.an,zeile:(z,p)=>[n(z.T),p.liste.length+1,n(z.U,1)],
  bau(A){
    A.gruppe(franckhertzofen);const gx=-.36,gz=-.06;A.teil('fhnetz',gx,0,gz);const u2=multimeter(A,'V',.25,.05,-.1),mv=multimeter(A,'V',.4,.03,-.2),aus=(u,v)=>steckpunkt([gx+u,v,gz+.078],[0,0,1]);A.leiste([gx,-.21,.05],[0,-.08,.05]);
    const T1=A.gruppe(s=>stabthermometer(s,.22,'drAlkohol','ofFHskala',.0045),.045,FH.h+.02-.075,-.03),f=A.saeule('drAlkohol',.0013,0,.016,0,T1);
    // Anschlusskabel der Röhre: ein dickes Kabel, das sich vor dem Ofen in vier Stecker teilt, daneben die abgeschirmte Messleitung
    A.gruppe(s=>{s.zyl('schwarz',.0105,.022,gx+.043,.047,gz+.09,{...tief,n:24}).kasten('schwarz',.026,.012,.022,-.055,.014,.165);});A.kabel('schwarz',[gx+.043,.047,gz+.1],[[gx+.06,.012,.1],[-.17,.006,.15]],[-.064,.013,.165],.0036);
    for(const [m,x,a] of [['schwarz',-.05,-.006],['gruen',-.03,-.002],['rot',0,.002],['blau',.03,.006]])A.kabel(m,[-.044,.014,.165+a],[[(x-.03)/2,.014,.16+a]],[x,.05,.085],.0017);
    A.kabel('hellgrau',[gx+.118,.09,gz+.076],[[gx+.15,.03,.09],[-.12,.006,.215],[.03,.006,.2],[.08,.02,.14]],[.05,.05,.085],.0026);
    A.kabel('rot',aus(-.079,.057),[[-.4,.006,.19],[-.05,.006,.235],[.16,.006,.21]],u2.buchse(1));A.kabel('blau',aus(-.079,.03),[[-.43,.006,.2],[-.05,.006,.25],[.15,.006,.225]],u2.buchse(-1));
    A.kabel('rot',aus(.115,.057),[[-.2,.006,.16],[.02,.006,.265],[.28,.006,.235]],mv.buchse(1));A.kabel('blau',aus(.115,.03),[[-.21,.006,.18],[.02,.006,.28],[.28,.006,.25]],mv.buchse(-1));
    const glut=A.punkt(.05,'#ff7a35',0,.02,FH.t/2+.004);
    A.zeige=z=>{const I=franckhertz.I(z);u2(z.an?n(z.U/10,2):'');mv(z.an?n(I,2):'');f(.044+.78*.22*(.02+.96*klemm(z.T/220,0,1)));glut.visible=z.an&&z.soll>30;glut.material.opacity=.25+.2*(z.T<z.soll-1);};
  }
};
const spiegel={
  strom:true,blick:[.02,.16,.02,1.14,.5,-.24,.3],detail:[.0,.19,0,.26,.17,flach,.06,.1],blicke:['Aufbau','Skala'],
  wissen:'Der Lichtzeiger wird am kleinen Spiegel zurückgeworfen. Eigenschwingung etwa 10 Sekunden. Bei rund 300 Ω im Messkreis stellt sich das Instrument am schnellsten ein, bei kleineren Widerständen kriecht es.',
  start:{frei:false,I:0,L:.4,R:1500,x:9,v:0},
  felder:(p,z)=>[
    tasten(um(p,'frei','Arretierung lösen','Arretieren',null,true)),
    regler(p,'Strom','I',-500,500,20,'nA'),regler(p,'Abstand der Skala','L',.4,.8,.1,'m',1),regler(p,'Widerstand im Messkreis','R',0,3000,50,'Ω'),
    anzeige('Skala mit Lichtzeiger, in mm',110,g=>{g.fillStyle='#fffdf2';g.fillRect(0,0,340,110);g.fillStyle='#1b1b20';g.font='12px Arial';g.textAlign='center';for(let i=-60;i<=60;i++){const x=170+i*2.7;g.fillRect(x,58,1,i%10?i%5?8:13:20);if(i%20===0)g.fillText(n(i),x,96);}
      const x=170+klemm(z.x,-62,62)*2.7,L=g.createLinearGradient(x-15,0,x+15,0);L.addColorStop(0,'#ffb02000');L.addColorStop(.5,'#ffb020d0');L.addColorStop(1,'#ffb02000');g.fillStyle=L;g.fillRect(x-15,4,30,76);g.fillStyle='#4b2a00';g.fillRect(x-.5,4,1.4,76);})
  ],
  takt(z,dt){
    if(!z.frei){z.v=0;z.x+=(9-z.x)*min(1,dt*6);return;}
    const w=2*PI/GALVA.T0,d=daempfung(z.R),ziel=ausschlag(z.I,z.L),k=Math.ceil(dt*60*max(1,d));for(let i=0;i<k;i++){const h=dt/k;z.v+=h*(-2*d*w*z.v-w*w*(z.x-ziel));z.x+=h*z.v;}
  },
  gesperrt:z=>!z.frei,zeile:z=>[n(z.L,1),n(z.I),n(z.R),n(z.x,1)],
  bau(A,p){
    const gx=.44,y=.179;A.gruppe(s=>MODELLE.galvanometer.baue(s),gx,0,0).rotation.y=-flach;
    const knauf=A.gruppe(s=>s.kasten('rot',.004,.018,.004,0,.009,0),gx-.03,.262,.004);A.klick([.06,.08,.06],[gx,.27,0],'Arretierung lösen oder feststellen',()=>{p.z.frei=!p.z.frei;});
    const stand=A.gruppe(s=>{s.kasten('hellgrau',.1,.014,.14,-.02,.007,0).zyl('chrom',.0055,.24,-.012,.12,0,{n:14}).kasten('kbKoffer',.006,.046,.26,-.004,y+.028,0);bild(s,'zvSkala',.25,.0433,-.0008,y+.028,0,0,flach);
      s.zyl('zvLampe',.017,.07,.0,.135,0,{...quer,n:26}).zyl('zvLampe',.011,.02,.04,.135,0,{...quer,n:22}).kasten('hellgrau',.03,.02,.03,-.012,.135,0);});
    A.gruppe(s=>{s.kasten('svGrau',.1,.05,.08,.2,.025,.17).zyl('anthrazit',.012,.012,.18,.03,.216,{...tief,n:22}).zyl('anthrazit',.012,.012,.22,.03,.216,{...tief,n:22});for(const a of seiten)s.zyl(a>0?'rot':'blau',.0052,.012,.2+a*.03,.056,.15,{n:16});});
    A.kabel('rot',[.23,.06,.15],[[.28,.05,.12],[.36,.02,.08]],[gx-.025,.157,.008],.0014);A.kabel('blau',[.17,.06,.15],[[.22,.06,.09],[.35,.02,.05]],[gx-.025,.157,-.008],.0014);A.leiste();
    A.gruppe(s=>s.kasten('svGrau',.09,.045,.06,.2,.0225,-.14));let kabel=null,sig='';
    const hin=A.draht('#ffdc8a',.0009),her=A.draht('#ffcf6a',.0013),fleck=A.eben(new THREE.PlaneGeometry(.0085,.036).rotateY(flach),leuchten({color:'#ffc23d',opacity:.6}),0,0,0),faden=A.eben(new THREE.PlaneGeometry(.0009,.036).rotateY(flach),leuchten({color:'#4b2a00',opacity:.9}),0,0,0);
    A.zieh([.1,.3,.28],[0,.15,0],'Skala weiter weg oder näher heran schieben',{entlang:[1,0,0],beginn:()=>p.z.L,zieh:(d,L)=>{p.z.L=round(klemm(L-d,.4,.8)*10)/10;}},stand);
    A.zeige=z=>{
      const x=gx-.025-z.L,q=klemm(z.x,-62,62)/1000;stand.position.x=x;knauf.rotation.x=z.frei?-.7:.7;const M=[gx-.026,y,0];
      hin([x+.05,.135,0],M);her(M,[x,y+.02,-q]);fleck.position.set(x+.0006,y+.026,-q);faden.position.set(x+.001,y+.026,-q);
      if(sig!==String(x)){sig=String(x);if(kabel)A.W.entferne(kabel);kabel=A.gruppe(s=>s.rohr('schwarz',[[x-.035,.135,0],[x-.06,.1,-.02],[x-.03,.01,-.09],[.05,.006,-.13],[.155,.02,-.14]],.0022,7));}
    };
  }
};
const MESSUNG=['Impulse in 1 s','Dauer einer Schwingung','Fallzeit der Kugel'],wahr=z=>z.f*1.0137; // die Skala des Generators stimmt nicht genau
const zaehler={
  strom:true,blick:[.02,.28,.02,1.14,.76,-.06,.22,.3],details:[[-.38,.08,.05,.24,.18,0,.12,.08],[.42,.16,.05,.34,.3,0,.08,.1]],blicke:['Aufbau','Zähler','Stoppuhr'],
  wissen:'Der Zähler löst 0,1 Millisekunden auf. Die Skala am Generator ist im Modell absichtlich ein wenig ungenau, wie bei einem alten Gerät. Beim Zählen ist die letzte Ziffer immer um eins unsicher.',
  start:{art:0,f:440,h:60,wert:null,lauf:0,fall:-1,uhr:0,uhran:false},
  felder:(p,z)=>[
    wahl(p,'Messung','art',MESSUNG,()=>{Object.assign(z,{wert:null,lauf:0,fall:-1,uhr:0,uhran:false});}),
    {...regler(p,'Generator, Skala','f',1,500,1,'Hz'),wenn:()=>z.art<2},{...regler(p,'Fallhöhe','h',20,80,5,'cm'),wenn:()=>z.art===2},
    {...tasten(knopf('Messung starten',()=>zaehler.starte(z),true,()=>z.lauf>0)),wenn:()=>z.art<2},
    {...tasten(knopf('Kugel loslassen',()=>zaehler.starte(z),true,()=>z.fall>=0&&z.fall<1.2),knopf('Stoppuhr anhalten',()=>{z.uhran=false;},false,()=>!z.uhran)),wenn:()=>z.art===2},
    werte(['Zähler',()=>zaehler.text(z)+(z.wert===null||z.art===0?'':' ms')]),{...werte(['Stoppuhr von Hand',()=>n(z.uhr,2)+' s']),wenn:()=>z.art===2}
  ],
  text:z=>z.lauf>0?z.art?'…':String(floor(z.phase+(1-z.lauf)*wahr(z))):z.wert===null?'0':n(z.wert,z.art?1:0),
  starte(z){z.wert=null;if(z.art===2){z.fall=0;z.uhr=0;z.uhran=true;}else{z.lauf=z.art?min(1.2,2/wahr(z)+.2):1;z.phase=random();}},
  takt(z,dt){
    if(z.lauf>0){z.lauf=max(0,z.lauf-dt);if(!z.lauf)z.wert=z.art?round(1e4/wahr(z))/10:floor(z.phase+wahr(z));}
    if(z.uhran){z.uhr+=dt;if(z.uhr>30)z.uhran=false;}
    if(z.fall>=0){const T=fallzeit(z.h/100);z.fall+=dt;if(z.wert===null&&z.fall>=T)z.wert=round(1e4*T)/10;}
  },
  gesperrt:z=>z.wert===null,zeile:z=>[['Impulse','Dauer','Fall'][z.art],z.art===2?z.h+' cm':z.f+' Hz',z.art===2?n(z.wert,1)+' ms / '+n(z.uhr,2)+' s':n(z.wert,z.art?1:0)+(z.art?' ms':'')],
  bau(A,p){
    const zx=-.38,gx=-.17,fx=.13,ux=.42;
    A.gruppe(s=>nevazaehler(s,false),zx,0,-.02);const lcd=A.screen(zx+.0125,.0765,-.02+NZ.t/2+.0016,.073,.021,true);
    const q=generator(A,gx,-.08);A.leiste([zx,-.11],[gx,-.2]);
    // Fallgestell: Haltemagnet oben, Lichtschranke unten, Auffangschale
    A.gruppe(s=>{s.kasten('hellgrau',.16,.018,.12,fx,.009,-.03).zyl('chrom',.0065,.95,fx+.05,.48,-.06,{n:18}).zyl('thGrund',.045,.012,fx,.024,0,{n:36,r2:.05}).kasten('schwarz',.012,.04,.024,fx-.03,.066,0).kasten('schwarz',.012,.04,.024,fx+.03,.066,0).kasten('schwarz',.072,.008,.024,fx,.05,-.012).kasten('chrom',.006,.006,.05,fx+.05,.05,-.04);});
    const magnet=A.gruppe(s=>s.zyl('kupfer',.014,.03,0,.03,0,{n:26}).zyl('metall',.006,.012,0,.009,0,{n:18}).kasten('hellgrau',.06,.008,.008,.026,.03,-.026,0,.9,0).kasten('hellgrau',.022,.022,.022,.05,.03,-.06)),ball=A.gruppe(s=>kugel(s,'chrom',.009,0,0,0,24)),licht=A.punkt(.014,'#ff4b3a',fx-.022,.07,.013);
    A.gruppe(s=>{MODELLE.stoppuhr.baue(s);s.dazu('stoppuhr',new THREE.CircleGeometry(.116,72),0,.152,.0474);},ux,0,0);const zeig=A.dreh(s=>s.kasten('weiss',.003,.092,.0008,0,.036,0).kasten('rot',.004,.03,.0009,0,-.02,0),ux,.152,.0486);
    const buchse=(x,y)=>[zx+(x-310)/620*.148,.063+(235-y)/470*.112,-.02+NZ.t/2+.006],hoch={ein:[[46,160],[122,160]],start:[[46,232],[122,232]],stopp:[[46,302],[122,302]]}; // Bildpunkte im Frontbild ogNeva
    const K1=A.gruppe(s=>{A.legen(s,'rot',q.buchse(1),[[-.1,.006,.17],[-.3,.006,.19],[-.41,.05,.13]],buchse(...hoch.ein[1]),.0018);A.legen(s,'blau',q.buchse(-1),[[-.13,.006,.15],[-.31,.006,.16],[-.43,.05,.12]],buchse(...hoch.ein[0]),.0018);}),
      K2=A.gruppe(s=>{A.legen(s,'schwarz',[fx-.036,.055,.013],[[.05,.01,.09],[-.25,.01,.16],[-.41,.03,.13]],buchse(...hoch.stopp[1]),.0018);A.legen(s,'gruen',[fx+.05,.02,-.055],[[.1,.01,.08],[-.1,.008,.17],[-.42,.05,.14]],buchse(...hoch.start[1]),.0018);});
    A.klick([.05,.08,.05],[0,0,0],'Kugel loslassen',()=>{if(p.z.art===2)zaehler.starte(p.z);},()=>p.z.art===2,ball);A.klick([.26,.28,.1],[ux,.15,0],'Stoppuhr anhalten',()=>{p.z.uhran=false;},()=>p.z.art===2);
    A.zeige=z=>{const g=z.art===2,u=.07,o=u+z.h/100;lcd(zaehler.text(z));q.zeige(n(z.f));K1.visible=!g;K2.visible=g;magnet.position.set(fx,o+.009-.004,0);const y=z.fall<0||z.fall>2.4?o:max(.036,o-4.905*z.fall**2);ball.position.set(fx,y,0);licht.visible=g;zeig(-z.uhr/60*2*PI);};
  }
};
export const ZAEHLVERSUCHE={franckhertzhg:franckhertz,spiegelgalvanometer:spiegel,kurzzeitmesser:zaehler};
export class Zaehlerplatz extends Sammlungsplatz{
  constructor(app){super(app,'zaehlerplatz','Zähler, Galvanometer und Franck-Hertz',ZAEHL,[5.42,13.74],.4,'A315');}
  get versuche(){return ZAEHLVERSUCHE;}
}
