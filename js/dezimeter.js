import * as THREE from 'three';
import { Laborplatz, werte, schalt, anzeige, diagramm, verbindung } from './laborplatz.js';
import { RAD, antenne, MEDIEN, DM, dipollicht, diodenstrom } from './laborphysik.js';
import { knopf, tasten } from './messgeraete.js';
import { zahl, klemm, leuchten, buchse } from './versuchsaufbau.js';
import { kugel, quer, seiten, ring, tief } from './nachbau.js';
import { multimeter, steckpunkt } from './echtgeraete.js';
import { dreifuss, kabelbogen, lineal } from './schranklabor.js';

const { PI,cos,sin,min,max,round }=Math;
// Dipol mit durchsichtigem Gehäuse in der Mitte. Zwei Arme, dazwischen die Glühlampe 3,8 V / 0,07 A oder die Hochfrequenzdiode
function stab(W,parent,x,y,z,l,diode=false,r=.0035){
  const g=W.gruppe(s=>{
    for(const v of seiten)s.kasten('labgefaess',.04,.0016,.028,0,v*.0135,0).kasten('labgefaess',.04,.0272,.0016,0,0,v*.0136).kasten('labgefaess',.0016,.0272,.028,v*.0197,0,0).zyl('messing',.0055,.007,v*.0165,0,0,{...quer,n:20});
    if(diode){ // Diode 1N 82 A, zwei Drosselspulen, Kondensator und zwei Buchsen hinten
      s.zyl('labglas',.0022,.009,0,.002,0,{...quer,n:16}).zyl('schwarz',.0024,.0015,.002,.002,0,{...quer,n:16}).zyl('chrom',.0005,.026,0,.002,0,{...quer,n:8});
      for(const v of seiten){for(let i=0;i<7;i++)ring(s,'labkupfer',.0024,.0004,v*.0075,-.004,-.006+i*.0013,0);s.rohr('labkupfer',[[v*.011,.001,0],[v*.0095,-.004,.004],[v*.0075,-.0065,.0035]],.0005,10,6);buchse(s,v>0?'rot':'blau',v*.0085,-.003,.0145);}
      s.zyl('gelb',.0045,.0022,0,-.0045,.008,{...tief,n:22});
    }else{ // Fassung E 10 mit Kugellampe und Wendel
      s.zyl('schwarz',.0068,.006,0,-.0075,0,{n:26}).zyl('messing',.0052,.009,0,0,0,{n:26});for(let i=0;i<4;i++)ring(s,'messing',.0052,.0005,0,-.003+i*.002,0,PI/2);
      s.zyl('labglas',.0042,.005,0,.0068,0,{n:22});kugel(s,'labglas',.0062,0,.0125,0);s.rohr('metall',[[-.0018,.005,0],[-.002,.012,0]],.0003,6,2,false).rohr('metall',[[.0018,.005,0],[.002,.012,0]],.0003,6,2,false).rohr('messing',[[-.002,.012,0],[-.0008,.0135,0],[.0008,.0135,0],[.002,.012,0]],.0004,10,6);
      for(const v of seiten)s.rohr('chrom',[[v*.0135,0,0],[v*.009,-.004,0],[v*.005,-.006,0]],.0007,8,6);
    }
  },x,y,z,parent);
  const metall=W.gruppe(s=>{for(const v of seiten)s.zyl('chrom',r,.47,v*.265,0,0,{...quer,n:20});},0,0,0,g);
  const licht=W.punkt(.134,'#ffb932',0,.0125,.004,g),kern=W.punkt(.022,'#fff1b8',0,.0125,.0065,g);
  licht.renderOrder=5;kern.renderOrder=6;metall.scale.x=l;
  return {g,metall,licht,kern,hell(p){licht.material.opacity=p;kern.material.opacity=min(1.4,p*2.2);}};
}
// Adapterkabel zum Sender: Heizung 6,3 V~ schwarz, Anode 300 V blau und rot. Vier Stecker am Netzgerät 522 35, am Sender ein Vielfachstecker
function adapterkabel(s,[x,z],knoten,weg,ende){
  const F=z+.0895;
  for(const [m,u,y] of [['rot',.047,.047],['blau',.026,.047],['schwarz',-.0062,.0337],['schwarz',.0097,.0337]]){
    const P=steckpunkt([x+u,y,F],[0,0,1]).steck(s,m);
    s.rohr(m,[P[0],P[1],[x+u*.7,.012,F+.075],[(x+u+knoten[0])/2,.005,(F+.08+knoten[2])/2],knoten],.0018,36);
  }
  s.rohr('schwarz',[knoten,...weg,ende[0],ende[1]],.0036,70).zyl('schwarz',.0058,.026,knoten[0],knoten[1],knoten[2],{...quer,n:18});
}
const basis=['dipolsender','hfnetz'];
export class Dezimeter extends Laborplatz {
  constructor(app){super(app,'dezimeter','Dezimeterwellen · 434 MHz',[5.25,21.35],
    [[...basis,'dipolempfaenger'],[...basis,'wassertank6'],[...basis,'lecherkasten']],'dipol',.49);}
  blick(){return this.nah&&this.art===1?this.ausschnitt(-.05,.115,0,1.05,.69,0,1.54):this.nah===2?this.ausschnitt(-.339+this.d/150*.745,.237,0,.42,.3,.75,.25):this.nah===3?this.ausschnitt(.45,.05,.09,.3,.24,-.45,.75):this.nah?this.ausschnitt(-.435,.22,0,.38,.285,-.13,.77,.13):this.art===1?this.ausschnitt(-.06,.124,0,1.05,.55,.27,.39):this.ausschnitt(0,.176,0,1.47,.72,-.56,.41);}
  peil(x){return this.an?dipollicht(x,this.d):0;}
  strom(x){return this.an?diodenstrom(x,this.d):0;} // in mA
  daten(j){
    if(this.geraetesatz){
      // 587 54 besitzt zwei feste Dipole. Laut Geräteblatt weicht die Resonanz im flachen Tank
      // vom idealen Faktor 9 ab. Hier werden nur die beiden beobachteten Zustände interpoliert.
      const u=klemm((this.pegel-(j?8:3)+.5),0,1);
      return {licht:j?u:1-u};
    }
    return antenne(this.medium,this.pegel,j?21:8,j?this.laenge:DM/2);
  }
  lecher(x){return this.an?(this.ende===2?.35:sin(2*PI*x/DM+(this.ende===1?PI/2:0)+this.messart*PI/2)**2):0;}
  felderFuer(i){
    this.hinweis='';
    Object.assign(this,{ende:0,messart:0,geraetesatz:i===1?1:0,winkel:0,d:70,zeigenE:true,kurve:true,medium:0,pegel:0,fluss:0,laenge:i===1?6:3.8,halb:false,x:12,empfang:1});
    this.wissen='<li>Im freien Raum ist λ = c/f. Der Empfangsdipol koppelt an die zu seiner Achse parallele Feldkomponente. Zum Sender gehören zwei Empfangsdipole. In einem leuchtet eine Glühlampe, im anderen richtet eine Diode den Hochfrequenzstrom gleich. Das Multimeter VC272 misst dann den Diodenstrom, auch wenn die Lampe längst dunkel bleibt.</li><li>Im idealisierten, nicht magnetischen Medium gilt λ = λ₀/√εᵣ. Die Resonanzkurve und der Übergang an der Oberfläche sind angenähert. Verluste im Medium sind vernachlässigt.</li><li>Die Entfernungen auf dem Tisch sind verkürzt. Die Feldschwingung wird in Zeitlupe gezeigt.</li>';
    const start=tasten(this.schalter);
    if(i===0)return [start,this.sicht(['Aufbau','Sender im Detail','Empfangsdipol','Multimeter']),this.wahl('Empfangsdipol','empfang',['mit Glühlampe','mit Diode']),
      this.regler('Empfangsdipol drehen','winkel',0,360,1,'°'),this.regler('Abstand','d',15,150,1,'cm'),
      tasten(schalt(this,'zeigenE','E-Feld zeigen','E-Feld aus'),schalt(this,'kurve','Diagramm zeigen','Diagramm aus')),
      {...werte(['Multimeter',()=>zahl(this.strom(this.winkel),2)+' mA']),wenn:()=>!!this.empfang},
      {...werte(['Glühlampe',()=>{const p=this.peil(this.winkel);return p>.45?'leuchtet hell':p>.15?'leuchtet':p>.03?'glimmt':'dunkel';}]),wenn:()=>!this.empfang},
      {...anzeige('Diodenstrom über dem Winkel',155,g=>{const m=max(.05,this.strom(0)),o=m>1?2:m>.5?1:m>.2?.5:m>.1?.2:.1;diagramm(g,0,360,this.winkel,o,0,'I / mA','φ / °',[w=>this.strom(w)]);},x=>this.winkel=klemm(round((x-34)*360/290),0,360)),wenn:()=>this.kurve&&!!this.empfang},
      {...anzeige('Helligkeit über dem Winkel',155,g=>diagramm(g,0,360,this.winkel,100,0,'Licht / %','φ / °',[w=>100*this.peil(w)]),x=>this.winkel=klemm(round((x-34)*360/290),0,360)),wenn:()=>this.kurve&&!this.empfang},
      ...this.notizen(['φ / °','d / cm','I / mA'],()=>[zahl(this.winkel),zahl(this.d),zahl(this.strom(this.winkel),2)],()=>!this.empfang)];
    if(i===1)return [start,this.sicht(['Aufbau','Von oben']),this.wahl('Aufbau','geraetesatz',['Simulation','Leybold 587 54'],j=>{
      Object.assign(this,{geraetesatz:j,pegel:0,fluss:0,medium:0,halb:false,laenge:j?6:3.8,liste:[]});
      this.felder.find(f=>f.key==='pegel').max=j?12:30;
      this.app.geraeteplatz.neu();
    }),{...this.wahl('Flüssigkeit','medium',MEDIEN),wenn:()=>!this.geraetesatz},tasten(knopf('Einfüllen',()=>this.fluss=1),knopf('Stopp',()=>this.fluss=0),knopf('Ablassen',()=>this.fluss=-1)),
      {key:'pegel',...this.regler('Füllhöhe','pegel',0,12,.1,'cm',1,v=>{this.fluss=0;this.pegel=v;})},
      {...this.regler('Oberer Dipol','laenge',2,40,.1,'cm',1),wenn:()=>!this.geraetesatz},
      {...werte(['Tank · Wasser',()=>'33 × 12 × 5 cm'],['Oben · 6 cm',()=>this.an&&this.daten(1).licht>.5?'hell':'dunkel'],['Unten · langer Dipol',()=>this.an&&this.daten(0).licht>.5?'hell':'dunkel']),wenn:()=>!!this.geraetesatz},
      {...tasten(schalt(this,'halb','λ/2 einblenden','λ/2 ausblenden'),knopf('Zurücksetzen',()=>this.waehle(1))),wenn:()=>!this.geraetesatz},
      {...werte(['εᵣ',()=>zahl(antenne(this.medium,30,8,1).n**2,1)],...[1,0].map(j=>[j?'Oben · Resonanz':'Unten · Resonanz',()=>zahl(this.daten(j).f||0,1)+' MHz · '+zahl(this.an?this.daten(j).licht*100:0)+' %']),
        ['Unten · Länge',()=>zahl(DM/2,2)+' cm']),wenn:()=>!this.geraetesatz},
      {...werte(...[1,0].map(j=>[j?'λ/2 oben':'λ/2 unten',()=>zahl(this.daten(j).halb||0,2)+' cm'])),wenn:()=>this.halb},
      ...this.notizen(['Medium','Pegel / cm','L / cm'],()=>[MEDIEN[this.medium],zahl(this.pegel,1),zahl(this.laenge,1)])];
    return [start,this.wahl('Leitungsende','ende',['kurzgeschlossen','offen','Schleifendipol']),this.wahl('Messung','messart',['Spannung','Strom']),
      this.regler('Ab Leitungsende','x',0,84,.1,'cm',1),
      anzeige('Spannungsbäuche und Knoten',155,g=>diagramm(g,0,84,this.x,100,0,'Licht / %','x / cm',[x=>100*this.lecher(x)]),x=>this.x=klemm((x-34)*84/290,0,84)),
      ...this.notizen(['x / cm','Licht / %'],()=>[zahl(this.x,1),zahl(100*this.lecher(this.x),2)])];
  }
  bauen(W,T){
    T.sender=W.teil('dipolsender',-.432,0,0);T.sender.rotation.y=PI/2;
    T.netz=W.teil('hfnetz',-.174,0,-.209);
    T.normal=W.gruppe(s=>adapterkabel(s,[-.174,-.209],[-.27,.006,-.05],[[-.36,.0045,-.062],[-.49,.0045,-.068],[-.6,.02,-.06],[-.622,.12,-.02]],[[-.598,.203,0],[-.565,.206,0]]));
    T.zuleitung=W.gruppe(s=>adapterkabel(s,[-.31,-.08],[-.24,.006,.09],[[-.17,.0045,.03],[-.15,.0045,-.16],[-.1,.02,-.29],[-.03,.12,-.34]],[[.03,.203,-.325],[.039,.206,-.288]]));
    T.rot=W.gruppe(()=>{});
    T.stativ=W.gruppe(s=>{
      dreifuss(s,.33);
      s.kasten('labguss',.03,.034,.03,0,.237,0).zyl('schwarz',.007,.018,0,.237,.022,{...tief,n:22}).zyl('schwarz',.007,.018,.0,.262,.0,{n:22})
        .zyl('labpapier',.005,.11,-.05,.237,0,{...quer,n:20});
    },0,0,0,T.rot);
    T.staebe=[false,true].map(d=>{const q=stab(W,T.stativ,-.119,.237,0,.31,d);q.g.rotation.y=PI/2;return q;}); // Glühlampe, Diode
    T.kabel=['#154395','#af1c25'].map(m=>kabelbogen(W,m,.0018,T.rot));
    T.mess=W.gruppe(()=>{},0,0,0,T.rot);
    const A={W,gruppe:(fn,x=0,y=0,z=0,ziel=T.mess)=>W.gruppe(fn,x,y,z,ziel),eben:(geo,m,x=0,y=0,z=0,ziel=T.mess)=>W.eben(geo,m,x,y,z,ziel)};
    T.meter=multimeter(A,'mA',.45,.09,-.5,false,.5);T.enden=[];W.gruppe(s=>{for(const v of seiten)T.enden.push(T.meter.buchse(v).steck(s,v>0?'rot':'blau'));},0,0,0,T.mess);
    W.gruppe(s=>{
      for(let j=0;j<2;j++)s.zyl('chrom',.002,.31,-.06+j*.012,.002,.205+j*.017,{rz:PI/2,ry:.05*j,n:14}); // zwei weitere Antennenstäbe als Direktor und Reflektor
    },0,0,0,T.rot);
    for(const q of T.staebe)this.ziehgriff(q.g,[.36,.051,.07],[0,0,0],()=> 'Empfangsdipol drehen',{beginn:()=>this.winkel,zieh:(_,d,v)=>this.winkel=(v+round(d[1]*620)+3600)%360, wenn:()=>this.art===0});
    this.ziehgriff(T.stativ,[.096,.163,.1],[0,.077,0],()=> 'Abstand ändern',{entlang:[1,0,0],beginn:()=>this.d,zieh:(d,v)=>this.d=klemm(round(v+d*150/.745),15,150),wenn:()=>!this.art});
    T.welle=Array.from({length:38},()=>verbindung(W,'#048c9b',.0017,T.rot));
    T.feld=Array.from({length:10},()=>verbindung(W,'#319ecb',.001,T.rot));
    T.bad=W.teil('dipolbad',.039,0,.108);
    T.stuetzen=W.gruppe(s=>{
      for(const v of seiten){
        s.kasten('labkasten',.028,.051,.056,v*.15,.0255,0)
          .kasten('labgruen',.047,.012,.096,v*.15,.006,0);
        for(const z of [-.03,.03])s.kasten('labgruen',.028,.034,.007,v*.15,.064,z)
          .zyl('chrom',.004,.003,v*.15,.065,z*1.14,tief);
      }
    },.039,0,.108);
    T.wasser=W.eben(new THREE.BoxGeometry(.438,1,.117),leuchten({opacity:.34,color:'#2a9fee'}),0,0,0,T.bad);
    T.antenne=[.08,.21].map(y=>stab(W,T.bad,0,y,0,.345,false,.002));
    T.marken=[0,1].map(()=>verbindung(W,'#e87925',.002,T.bad));
    this.ziehgriff(T.antenne[1].g,[.405,.047,.05],[0,0,0],()=> 'Länge verändern',{entlang:[1,0,0],beginn:()=>this.laenge,zieh:(d,v)=>this.laenge=klemm(round((v+200*d)*10)/10,2,40),wenn:()=>this.art===1&&!this.geraetesatz});
    T.leitung=W.gruppe(s=>{
      for(const v of seiten)s.zyl('labdraht',.003,.848,0,.112,v*.01,quer)
        .kasten('labkasten',.044,.112,.104,v*.401,.056,0);

      lineal(s,.845,0,0,.098);
    },.121,0,0);
    T.bruecke=W.gruppe(s=>s.kasten('metall',.007,.008,.031,.414,.112,0),0,0,0,T.leitung);
    T.schleife=W.gruppe(s=>s.rohr('labdraht',[[0,0,-.01],[0,0,-.15],[.026,0,-.15],[.026,0,.15],[0,0,.15],[0,0,.01]],.003,8,false),.414,.112,0,T.leitung);
    T.sucher=stab(W,T.leitung,0,.118,0,.079);
    T.sucher.g.rotation.y=PI/2;
    this.ziehgriff(T.sucher.g,[.09,.075,.05],[0,0,0],()=> 'Lampe verschieben',{entlang:[1,0,0],beginn:()=>this.x,zieh:(d,v)=>this.x=klemm(v-d*84/.828,0,84),wenn:()=>this.art===2});
  }
  zeigen(T,dt){
    const bad=this.art===1;
    T.stuetzen.visible=bad&&!!this.geraetesatz;
    T.sender.rotation.y=bad?0:PI/2;
    T.sender.position.set(bad?.039:-.432,0,bad?-.154:0);
    T.netz.position.set(bad?-.31:-.174,0,bad?-.08:-.209);
    T.normal.visible=!bad;T.zuleitung.visible=bad;
    T.rot.visible=this.art===0;T.bad.visible=this.art===1;T.leitung.visible=this.art===2;
    if(this.art===0){
      const x=-.339+this.d/150*.745;
      T.meter(this.an?zahl(this.strom(this.winkel),2):'0');T.mess.visible=!!this.empfang;
      T.kabel.forEach((f,i)=>{
        const v=seiten[i],c=cos(this.winkel*RAD),q=sin(this.winkel*RAD),a=v*.0085,b=-.003,Y=.237+a*q+b*c,Z=-(a*c-b*q),[e,e2]=T.enden[i],w=[e2[0]+(e2[0]-e[0])*.6,.02,e2[2]+.05];
        f([x+.0145,Y,Z],[x+.034,Y,Z],[x+.06,Y-.03,Z+.004],[x+.075,.12,.03+v*.006],[x+.07,.012,.12+v*.008],[(x+w[0])/2+.05,.0025,.19+v*.007],[w[0]-.03,.0025,w[2]+.05+v*.004],w,e2,e);
      });
      T.stativ.position.x=x+.119;
      T.staebe.forEach((q,i)=>{q.g.visible=i===this.empfang;q.g.rotation.z=this.winkel*RAD;q.hell(i?0:this.peil(this.winkel)*1.6);});T.kabel.forEach(f=>f.netz.visible=!!this.empfang);
      const p=u=>[-.34+u*(x+.34),.237,.103*sin(2*PI*(u*this.d/DM-this.zeit*.55))];
      T.welle.forEach((f,i)=>f(p(i/38),p((i+1)/38),this.an&&this.zeigenE));
      T.feld.forEach((f,i)=>{const a=p((i+1)/11);f([a[0],.237,0],a,this.an&&this.zeigenE);});
    }else if(this.art===1){
      const hoch=this.geraetesatz?12:30;
      this.hinweis=this.geraetesatz?'Im flachen Leybold-Tank gilt die ideale Verkürzung um den Faktor neun nur näherungsweise. Der Lampenwechsel ist qualitativ dargestellt.':'Vergleiche die Dipollänge mit λ/2. Der Übergang an der Oberfläche ist angenähert.';
      this.pegel=klemm(this.pegel+dt*10*this.fluss,0,hoch);
      T.bad.scale.set(this.geraetesatz?.75:1,hoch/30,this.geraetesatz?.4:1);
      T.bad.position.y=this.geraetesatz?.05:0;
      if(!this.pegel||this.pegel===hoch)this.fluss=0;
      T.wasser.visible=this.pegel>0;T.wasser.scale.y=.3*this.pegel/hoch;T.wasser.position.y=.006+T.wasser.scale.y/2;
      T.wasser.material.color.set(['#2696e2','#659990','#85bbdb','#6ba5ae','#f3be26'][this.medium]);
      T.antenne.forEach((a,i)=>{
        const m=this.daten(i),y=i?.185:.055;
        a.g.scale.set(1,30/hoch,this.geraetesatz?2.5:1);a.metall.scale.x=this.geraetesatz?(i?.08:.424):(i?this.laenge:DM/2)/100;a.hell(this.an?m.licht:0);
        T.marken[i]([-(m.halb||0)/200,y,.068],[(m.halb||0)/200,y,.068],this.halb);
      });
    }else{
      T.bruecke.visible=!this.ende;T.schleife.visible=this.ende===2;
      T.sucher.g.position.x=.414-this.x*.828/84;T.sucher.hell(this.lecher(this.x));
    }
  }
}
