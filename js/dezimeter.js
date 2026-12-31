import * as THREE from 'three';
import { Laborplatz, werte, schalt, anzeige, diagramm, verbindung } from './laborplatz.js';
import { RAD, antenne, MEDIEN, DM, dipollicht } from './laborphysik.js';
import { knopf, tasten } from './messgeraete.js';
import { zahl, klemm, leuchten } from './versuchsaufbau.js';
import { kugel, quer, seiten, ring, tief } from './nachbau.js';
import { bildschirm } from './lichtbank.js';
import { leinwand } from './material.js';
import { dreifuss, kabelbogen, lineal } from './schranklabor.js';

const { PI,cos,sin,abs,round }=Math;
function stab(W,parent,x,y,z,l){
  const g=W.gruppe(s=>{
    s.kasten('lgelox',.018,.021,.022,0,0,0).zyl('messing',.005,.014,0,.013,0);
    kugel(s,'gluehlampe',.009,0,.024,0);
  },x,y,z,parent);
  const metall=W.gruppe(s=>s.zyl('chrom',.0035,1,0,0,0,quer),0,0,0,g);
  const licht=W.punkt(.134,'#ffb932',0,.024,.016,g);
  licht.renderOrder=5;metall.scale.x=l;
  return {g,metall,licht};
}
const basis=['dipolsender','hfnetz'];
export class Dezimeter extends Laborplatz {
  constructor(app){super(app,'dezimeter','Dezimeterwellen · 434 MHz',[5.25,21.35],
    [[...basis,'dipolempfaenger'],[...basis,'wassertank6'],[...basis,'lecherkasten']],'dipol',.49);}
  blick(){return this.nah&&this.art===1?this.ausschnitt(-.05,.115,0,1.05,.69,0,1.54):this.nah?this.ausschnitt(-.435,.22,0,.38,.285,-.13,.77,.13):this.art===1?this.ausschnitt(-.06,.124,0,1.05,.55,.27,.39):this.ausschnitt(0,.176,0,1.47,.72,-.56,.41);}
  peil(x){return this.an?dipollicht(x,this.d):0;}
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
    Object.assign(this,{ende:0,messart:0,geraetesatz:i===1?1:0,winkel:0,d:70,zeigenE:true,kurve:true,medium:0,pegel:0,fluss:0,laenge:i===1?6:3.8,halb:false,x:12});
    this.wissen='<li>Im freien Raum ist λ = c/f. Der Empfangsdipol koppelt an die zu seiner Achse parallele Feldkomponente. Sein Lämpchen zeigt die Leistung mit Sättigung an.</li><li>Im idealisierten, nicht magnetischen Medium gilt λ = λ₀/√εᵣ. Die Resonanzkurve und der Übergang an der Oberfläche sind angenähert. Verluste im Medium sind vernachlässigt.</li><li>Die Entfernungen auf dem Tisch sind verkürzt. Die Feldschwingung wird in Zeitlupe gezeigt.</li>';
    const start=tasten(this.schalter);
    if(i===0)return [start,this.sicht(['Aufbau','Sender im Detail']),this.regler('Empfangsdipol drehen','winkel',0,360,1,'°'),this.regler('Abstand','d',15,150,1,'cm'),
      tasten(schalt(this,'zeigenE','E-Feld zeigen','E-Feld aus'),schalt(this,'kurve','Diagramm zeigen','Diagramm aus')),
      werte(['Helligkeit',()=>zahl(100*this.peil(this.winkel),1)+' %']),
      {...anzeige('Helligkeit über dem Winkel',155,g=>diagramm(g,0,360,this.winkel,100,0,'Licht / %','φ / °',[w=>100*this.peil(w)]),x=>this.winkel=klemm(round((x-34)*360/290),0,360)),wenn:()=>this.kurve},
      ...this.notizen(['φ / °','d / cm','Licht / %'],()=>[zahl(this.winkel),zahl(this.d),zahl(100*this.peil(this.winkel),1)])];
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
    T.normal=W.gruppe(s=>s.rohr('schwarz',[[-.554,.207,0],[-.572,.189,-.062],[-.537,.006,-.178],[-.34,.005,-.11],[-.219,.053,-.099],[-.219,.053,-.113]],.0033));
    T.netz=W.teil('hfnetz',-.174,0,-.209);
    T.zuleitung=W.gruppe(s=>{
      s.zyl('schwarz',.009,.03,.039,.206,-.281,tief)
       .zyl('schwarz',.005,.035,-.356,.047,.03,tief);
      s.rohr('schwarz',[[.039,.206,-.29],[.036,.198,-.303],[-.037,.117,-.301],
        [-.128,.012,-.266],[-.195,.005,-.186],[-.226,.006,.02],[-.284,.009,.092],[-.347,.039,.081],[-.356,.047,.042]],.0033);
    });
    T.rot=W.gruppe(()=>{});
    T.stativ=W.gruppe(s=>{
      dreifuss(s,.33);
      s.kasten('labguss',.042,.029,.03,0,.237,0).zyl('chrom',.0045,.151,-.035,.237,0,quer)
        .zyl('schwarz',.009,.025,-.111,.237,0,quer).kasten('labgefaess',.039,.039,.043,-.119,.237,0);
    },0,0,0,T.rot);
    T.stab=stab(W,T.stativ,-.119,.237,0,.345);
    T.stab.g.rotation.y=PI/2;
    T.kabel=['#af1c25','#154395'].map(m=>kabelbogen(W,m,.0017,T.rot));
    const messer=W.gruppe(s=>{
      s.kasten('anthrazit',.094,.157,.028,0,0,0).kasten('lgelox',.086,.146,.006,0,0,.014);
      s.zyl('schwarz',.027,.009,0,-.012,.019,tief).kasten('alu',.007,.036,.006,0,-.012,.025,0,0,-.7);
      for(let j=0;j<20;j++){
        const a=j*PI/10;
        s.kasten('papier',.001,.005,.001,.031*sin(a),-.012+.031*cos(a),.018,0,0,-a);
      }
      for(const v of seiten)s.zyl(v>0?'labrot':'blau',.006,.014,.026*v,-.061,.022,tief);
    },.476,.081,-.222,T.rot);
    messer.rotation.x=-.44;
    W.gruppe(s=>{
      s.kasten('anthrazit',.061,.08,.008,.476,.04,-.268);
      for(let j=0;j<3;j++)s.zyl('chrom',.002,.177+j*.059,-.073,.003,.195+j*.018,quer);
      s.zyl('labrot',.009,.101,.253,.011,.233,quer);
      ring(s,'labkupfer',.034,.002,.341,.011,.233,PI/2);
    },0,0,0,T.rot);
    this.lcd=leinwand(400,165,()=>{});
    bildschirm(W,.075,.031,0,.046,.0175,this.lcd,0,messer);
    this.ziehgriff(T.stab.g,[.36,.051,.07],[0,0,0],()=> 'Empfangsdipol drehen',{beginn:()=>this.winkel,zieh:(_,d,v)=>this.winkel=(v+round(d[1]*620)+3600)%360, wenn:()=>this.art===0});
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
    T.antenne=[.08,.21].map(y=>stab(W,T.bad,0,y,0,.345));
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
      const wert=this.an?zahl(this.peil(this.winkel)*100,1)+' %':'';
      if(wert!==T.anzeige){
        T.anzeige=wert;const g=this.lcd.image.getContext('2d');g.fillStyle=this.an?'#79c1ee':'#a3aea6';g.fillRect(0,0,400,165);
        g.font='bold 86px monospace';g.fillStyle='#192330';g.textAlign='right';g.fillText(wert,390,118);
        this.lcd.needsUpdate=true;
      }
      T.kabel.forEach((f,i)=>{
        const v=seiten[i];
        f([x,.234,v*.013],[x+.017,.119,v*.018],[x-.03,.01,.07+v*.01],
          [.14,.01,.115+v*.014],[.355,.013,-.089+v*.01],[.476-v*.026,.036,-.17]);
      });
      T.stativ.position.x=x+.119;T.stab.g.rotation.z=this.winkel*RAD;
      T.stab.licht.material.opacity=this.peil(this.winkel)*1.6;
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
        a.g.scale.set(1,30/hoch,this.geraetesatz?2.5:1);a.metall.scale.x=this.geraetesatz?(i?.08:.424):(i?this.laenge:DM/2)/100;a.licht.material.opacity=this.an?m.licht:0;
        T.marken[i]([-(m.halb||0)/200,y,.068],[(m.halb||0)/200,y,.068],this.halb);
      });
    }else{
      T.bruecke.visible=!this.ende;T.schleife.visible=this.ende===2;
      T.sucher.g.position.x=.414-this.x*.828/84;T.sucher.licht.material.opacity=this.lecher(this.x);
    }
  }
}
