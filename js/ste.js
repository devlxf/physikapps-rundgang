import { freiBauen,freiFelder,freiZeigen } from './stefrei.js';
import { Laborplatz, werte, anzeige, diagramm, schalt } from './laborplatz.js';
import { stePlatte,steBlock,symbol } from './stegeraete.js';
import { leinwand } from './material.js';
import { seiten,quer,kugel } from './nachbau.js';
import { messtechnik,steStart,ausleihe } from './stemessplatz.js';
import { bildschirm } from './lichtbank.js';
import { knopf,tasten } from './messgeraete.js';
import { zahl,leitung,stecker } from './versuchsaufbau.js';
import { teiler,bruecke,gleichrichter,schwingkreis } from './stephysik.js';

const {PI}=Math,werteR=[100,1000,10000],ohm=r=>r>=1000?zahl(r/1000,0)+' kΩ':r+' Ω';
const v=u=>zahl(u,2)+' V', ma=I=>zahl(I*1000,2)+' mA';
const caps=[0,10,47,220],kondensatoren=[2,4,8],widerstand=[100,270,470];
function baugruppe(W,ziel,art,x,z,breite=.063,tiefe=.032){
  const teil=W.gruppe(s=>steBlock(s,art,breite,tiefe,.03,false),x,.024,z,ziel);
  const tex=leinwand(400,200,()=>{}),g=tex.image.getContext('2d');
  bildschirm(W,breite-.001,tiefe-.001,0,.0304,0,tex,0,teil).rotation.x=-PI/2;
  let alt;
  return {teil,setze(t){
    teil.visible=t!=null;if(alt===t||t==null)return;
    alt=t;symbol(g,t==='Lampe'?'Lampe':art,400,200,t);tex.needsUpdate=true;
  }};
}
// Angegeben sind die tatsächlichen Kontakte auf der Platte, nicht die Gehäusekanten.
function jumper(s,m,x,z,u,w,h=.062){
  for(const [a,b] of [[x,z],[u,w]])s.zyl(m,.0045,.024,a,.035,b);
  s.rohr(m,[[x,.045,z],[x,.052,z],[(x+u)/2,h,(z+w)/2],[u,.052,w],[u,.045,w]],.0021);
}
function anschluss(s,i,x,z,demo=false,ac=demo){
  const m=i%2?'blau':'rot',a=i<2?-1:1,xx=a*(.285+.032*(i%2));
  const anfang=steStart(s,i,ac);
  if(demo){
    const y=.286-z;
    leitung(s,m,anfang,[[xx,.051,.23],[a*.272,.091,.171],[x+a*.07,y*.71,.146]],stecker(s,m,x,y,-.066));return;
  }
  s.zyl(m,.005,.028,x,.038,z);
  const weg=[[xx,.024,.237+(i%2)*.031],[a*.271,.008,.218+(i%2)*.03]];
  if(i===1&&x>0)weg.push([-.132,.009,.21],[x+.069,.013,.212],[x+.082,.069,z+.038]);
  else if(i===2&&x>0)weg.push([.237,.043,.012],[.183,.059,z-.052],[x,.069,z-.05]);
  else weg.push([a*.218,.071,z+.048]);
  leitung(s,m,anfang,weg,[[x,.05,z],[x,.068,z]]);
}
function klein(W,i){
  const platte=W.gruppe(s=>{
    stePlatte(s,i?'steA3':'steA4');
    const z=i===1?-.075:-.025;
    if(i<2){
      jumper(s,'schwarz',-.0125,z,.0125,z);
      anschluss(s,0,-.0875,z);anschluss(s,1,.0875,z);
      if(i===1){
        jumper(s,'rot',-.075,z+.0125,-.075,.0625,.081);
        jumper(s,'blau',.075,z+.0125,.075,.0625,.081);
        jumper(s,'schwarz',-.0125,.075,.0125,.075);
        anschluss(s,2,.025,z-.0125);anschluss(s,3,.025,.0875);
      }else{
        anschluss(s,2,.025,z-.0125);anschluss(s,3,.075,z-.0125);
      }
    }else{
      anschluss(s,0,-.1375,-.025,false,true);anschluss(s,1,-.1375,.025,false,true);
      jumper(s,'rot',-.0625,-.025,.0125,-.025);
      jumper(s,'blau',-.0625,.025,.0125,.025);
      anschluss(s,2,.0375,-.025);anschluss(s,3,.0375,.025);
    }
  });
  const a=[];let parallel;
  if(i<2){
    for(let j=0;j<(i?4:3);j++)a.push(baugruppe(W,platte,'R',!i&&j===2?.05:j%2?.05:-.05,
      i?j<2?-.075:.075:j<2?-.025:.075));
    if(!i){
      const lampe=W.gruppe(s=>{
        s.zyl('aqMessing',.009,.013,0,.037,0,{n:24});
        kugel(s,'aqGlas',.012,0,.05,0);
      },0,0,0,a[2].teil);
      a[2].lampe=lampe;
      a[2].licht=W.punkt(.079,'#ffe693',0,.05,0,lampe);
      W.gruppe(s=>{
        jumper(s,'rot',.025,-.0125,.025,.0625,.069);
        jumper(s,'blau',.075,-.0125,.075,.0625,.069);
      },-.05,-.024,-.075,a[2].teil);
    }
  }else{
    a.push(baugruppe(W,platte,'D',-.10,-.025),baugruppe(W,platte,'Leiter',-.10,.025));
    const b=baugruppe(W,platte,'Brücke',-.1,0,.063,.078);
    W.gruppe(s=>{
      for(const x of seiten)for(const z of seiten)
        s.zyl('chrom',.003,.015,.025*x,-.004,.025*z).zyl(x<0?'schwarz':z<0?'rot':'blau',.004,.003,.025*x,.031,.025*z);
    },0,0,0,b.teil);
    a.push(b,baugruppe(W,platte,'R',.025,0),baugruppe(W,platte,'C',.125,0));
    for(const k of [3,4])a[k].teil.rotation.y=-PI/2;
    parallel=W.gruppe(s=>{
      for(const d of seiten)jumper(s,d===1?'blau':'rot',.025,.0375*d,.125,.0375*d,.068);
    },0,0,0,platte);
  }
  return {platte,a,parallel};
}
function gross(W){
  const g=W.gruppe(s=>{
    for(const d of seiten)s.kasten('anthrazit',.045,.014,.29,d*.26,.007,-.082)
      .kasten('alu',.018,.126,.019,d*.26,.07,-.101);
    anschluss(s,0,-.26,-.1,true);anschluss(s,1,.26,.1,true);
    anschluss(s,2,.06,-.14,true);anschluss(s,3,.14,-.14,true);
  });
  const platte=W.gruppe(s=>{
    stePlatte(s,'steTafel');
    jumper(s,'rot',-.26,-.10,-.22,-.1);
    jumper(s,'blau',-.14,-.10,-.06,-.1,.088);
    jumper(s,'rot',.02,-.10,.06,-.1);
    jumper(s,'blau',.14,-.10,.26,.1,.12);
    for(const x of [.06,.14])jumper(s,'schwarz',x,-.14,x,-.1,.089);
    s.kasten('anthrazit',.103,.015,.08,-.02,.032,-.10);
    for(const d of seiten)s.kasten('schwarz',.009,.052,.072,-.02+.047*d,.06,-.10);
    s.zyl('metall',.021,.096,-.02,.063,-.10,quer);
    for(let j=-13;j<=13;j++){
      const m=j<0?'blau':'rot';
      s.zyl(m,.029,.0027,-.02+.0029*j,.063,-.10,{...quer,n:22});
    }
    for(const x of [-.06,.02])s.zyl('chrom',.005,.047,x,.053,-.1);
  },0,.286,-.09,g);
  platte.rotation.x=PI/2;
  return {platte:g,a:[baugruppe(W,platte,'C',-.18,-.1,.10,.051),baugruppe(W,platte,'R',.10,-.1,.10,.051)]};
}

export class Steplatz extends Laborplatz{
  constructor(app){
    const basis=['steTeile','steLitze'];
    super(app,'steplatz','Leybold-Stecksystem',[10.93,2.45],[
      [...basis,'steA4','steMess','steBirne'],[...basis,'steA3','steMess'],[...basis,'steA3','steLade2'],[...basis,'steLade'],
      [...basis,'steA3','steMess','steBirne']
    ],'steteiler',.54,'A313');
  }
  get wechsel(){return this.art===2||this.art===3||this.art===4&&!!this.ac;}
  reserviere(){
    if(!this.vorrat)return;
    this.grundteile??=this.vorrat;
    const i=this.art||0,fremd=ausleihe(i,this.wechsel);
    this.basis??=this.teileJeArt.map(a=>a.slice());
    this.teileJeArt[i]=this.basis[i].concat(fremd.map(t=>t.modell));
    this.vorrat=this.grundteile.concat(fremd);
    super.reserviere();
  }
  waehle(i,neu=true){
    this.ac=0;
    this.titel=this.reihe[i].titel;this.t.u=[this.reihe[i].id];super.waehle(i,neu);
  }
  async baueAuf(t){
    // Beim Aufbau direkt am Gerät zählt die Reihenfolge seiner Versuche.
    const i=t?.u?.map(id=>this.reihe.findIndex(v=>v.id===id)).find(j=>j>=0)??-1;
    const ok=await super.baueAuf(t);
    if(i>=0&&this.steht&&i!==this.art)this.waehle(i);
    return ok;
  }
  messungSTE(){
    if(this.art===4)return this.steckfeld.messung();
    const U=this.an?this.u:0;
    if(!this.art)return teiler(U,werteR[this.a],werteR[this.b],this.last===4?100:werteR[this.last-1]);
    if(this.art===1)return bruecke(U,1000,1000,this.r3,this.rx);
    if(this.art===2){
      const k=[U,this.typ,this.c].join();
      if(this.gleichKey!==k){this.gleichKey=k;this.gleich=gleichrichter(U,this.typ,caps[this.c]);}
      return this.gleich;
    }
    return this.resonanz(this.f);
  }
  resonanz(f){return schwingkreis(f,.1,kondensatoren[this.c]*1e-6,widerstand[this.r],this.an?this.u:0);}
  diagramm(g){
    const U=this.an?this.u:0;
    if(this.art===2){
      const {kurve}=this.messungSTE();
      diagramm(g,0,40,null,10,-10,'U / V','t / ms',[t=>kurve[Math.round(t*20)%400],t=>Math.SQRT2*U*Math.sin(PI*t/10)]);
    }else if(this.art===3){
      diagramm(g,50,650,this.f,Math.max(10,Math.ceil(this.u*100/widerstand[this.r])*10),0,'I / mA','f / Hz',[f=>1000*this.resonanz(f).I]);
    }
  }
  felderFuer(i){
    Object.assign(this,{u:6,a:1,b:1,last:0,r3:1500,rx:680,offen:false,c:i===3?1:0,r:1,typ:0,f:i===4?50:150,form:0});
    if(i===4)return freiFelder(this);
    this.wissen='<li>Die fünf Buchsen eines Kreuzes sind verbunden. Links misst das Multimeter den Quellenstrom in Reihe. Rechts misst das zweite Multimeter die Spannung zwischen den Abgriffen. Das Modell nimmt ideale Messgeräte und Bauteile an.</li>';
    const r=()=>this.messungSTE();
    const feld=[tasten(this.schalter),this.sicht(['Aufbau',i===3?'Stecktafel':'Platte','Multimeter',...i===2?['Oszilloskop']:[]]),
      this.regler(i<2?'Gleichspannung':'Effektivspannung','u',1,6,.5,'V',1)];
    let lese;
    if(!i){
      this.wissen+='<li>Klicke auf einen der beiden Widerstände, um seinen Wert zu wechseln. Die Lampe wird vereinfacht mit konstanten 100 Ω gerechnet. Die Leuchtstärke zeigt die relative Leistung.</li>';
      feld.push(this.wahl('R₁','a',werteR.map(ohm)),this.wahl('R₂','b',werteR.map(ohm)),this.wahl('Last','last',['offen',...werteR.map(ohm),'Lampe']),
        werte(['U₂',()=>v(r().U2)],['I gesamt',()=>ma(r().I)],['P₁',()=>zahl(r().P1*1000,2)+' mW']));
      lese=()=>[zahl(this.u,1),werteR[this.a],werteR[this.b],['–',...werteR,'Lampe'][this.last],zahl(r().U2,3)];
    }else if(i===1){
      feld.push(this.regler('R₃','r3',100,2000,10,'Ω'),tasten(schalt(this,'offen','Rₓ aufdecken','Rₓ verdecken'),
        knopf('Neuer Widerstand',()=>{this.offen=false;this.rx=this.rx===680?1200:this.rx===1200?330:680;})),
        werte(['U links',()=>v(r().links)],['U rechts',()=>v(r().rechts)],['Uₘ',()=>v(r().differenz)],['Rₓ',()=>this.offen?this.rx+' Ω':'?']));
      lese=()=>[1000,1000,this.r3,zahl(r().differenz,3)];
    }else if(i===2){
      this.wissen+='<li>Bei 50 Hz liegt am Eingang die gelbe Wechselspannung. Die grüne Kurve zeigt den Ausgang an 1 kΩ. Jede leitende Siliziumdiode hat im Modell 0,7 V Spannungsabfall.</li>';
      feld.push(this.wahl('Gleichrichter','typ',['Einweg','Brücke']),this.wahl('C / µF','c',['ohne','10','47','220']),
        anzeige('Ausgang grün · Eingang gelb',155,g=>this.diagramm(g)),
        werte(['Mittelwert',()=>v(r().mittel)],['Welligkeit',()=>v(r().welligkeit)]));
      lese=()=>[this.typ?4:1,caps[this.c],zahl(r().mittel,2),zahl(r().welligkeit,2)];
    }else{
      this.wissen='<li>Bei der großen Stecktafel verbinden Leitungen die einzelnen Buchsen. Der Generator speist C, L = 100 mH und R in Reihe. Die Multimeter aus A314 zeigen links die Stromstärke und rechts Uᵣ. Die Spule ist hier verlustfrei.</li>';
      feld.push(this.regler('Frequenz','f',50,650,1,'Hz'),this.wahl('C / µF','c',['2','4','8']),this.wahl('R / Ω','r',widerstand.map(String)),
        anzeige('Resonanzkurve',155,g=>this.diagramm(g),x=>this.f=Math.max(50,Math.min(650,Math.round(50+(x-34)*600/290)))),
        werte(['Strom',()=>ma(r().I)],['Uᵣ',()=>v(r().UR)],['Phase',()=>zahl(r().phase,1)+'°']));
      lese=()=>[this.f,kondensatoren[this.c],widerstand[this.r],zahl(r().I*1000,2)];
    }
    return [...feld,...this.notizen(this.v.spalten,lese)];
  }
  blick(){
    if(this.nah===2)return this.ausschnitt(0,.04,.173,.99,.32,0,1.51);
    if(this.nah===3)return this.ausschnitt(.432,.105,.069,.334,.21,0,.16);
    if(this.art===3)return this.nah?this.ausschnitt(0,.29,-.06,.72,.53,0,.12):this.ausschnitt(0,.239,0,1.4,.74,0,.35);
    return this.nah?this.ausschnitt(0,.04,0,this.art?.47:.383,this.art?.36:.28,0,1.53):this.ausschnitt(0,.063,0,1.52,.68,0,.71);
  }
  bauen(W,T){
    T.messen=messtechnik(W,this);
    T.modelle=[klein(W,0),klein(W,1),klein(W,2),gross(W),freiBauen(W,this)];
    // Nur Griffe der gerade aufgebauten Schaltung sind erreichbar.
    for(const [i,j,key,n] of [[0,0,'a',3],[0,1,'b',3],[0,2,'last',5],[1,3,'offen',2],[2,0,'typ',2],[2,2,'typ',2],[2,4,'c',4],[3,0,'c',3],[3,1,'r',3]]){
      const g=T.modelle[i].a[j].teil;
      const griff=this.griff(g,[i===3?.103:.063,.035,j===2&&i===2?.076:.034],[0,.016,0],
        ()=>key==='offen'?'Widerstand prüfen':'Baustein wechseln',()=>{
          this[key]=key==='offen'?!this.offen:(this[key]+1)%n;
        });
      let orte=[];
      Object.defineProperty(griff.userData.aktion,'raeume',{get:()=>this.art===i&&g.visible?orte:[],set:o=>orte=o});
    }
  }
  zeigen(T){
    const i=this.art;
    if(i===4){
      if(T.zustand!=='frei')T.modelle.forEach(({platte},j)=>platte.visible=j===4);
      T.zustand='frei';freiZeigen(this,T);return;
    }
    const neu=[i,this.an,this.a,this.b,this.u,this.last,this.r3,this.rx,this.offen,this.typ,this.c,this.r,this.f].join();
    if(neu===T.zustand)return;
    T.zustand=neu;
    const r=this.messungSTE();
    T.modelle.forEach(({platte},j)=>platte.visible=i===j);
    const texte=[
      ['R₁  '+ohm(werteR[this.a]),'R₂  '+ohm(werteR[this.b]),this.last===4?'Lampe':this.last?'RL  '+ohm(werteR[this.last-1]):null],
      ['R₁  1 kΩ','R₂  1 kΩ','R₃  '+this.r3+' Ω',this.offen?'Rx  '+this.rx+' Ω':'Rx   ?'],
      [this.typ?null:'Si',this.typ?null:'',this.typ?'4 × Si':null,'1 kΩ',this.c?caps[this.c]+' µF':null],
      [kondensatoren[this.c]+' µF',widerstand[this.r]+' Ω']
    ];
    T.modelle[i].a.forEach((a,j)=>a.setze(texte[i][j]));
    const last=T.modelle[0].a[2];
    last.lampe.visible=this.last===4;
    if(!i)last.licht.material.opacity=(r.U2/3)**2;
    T.modelle[2].parallel.visible=!!this.c;
    const I=i===1?(this.an?this.u*(1/2000+1/(this.r3+this.rx)):0):r.I;
    T.messen(I,[r.U2,r.differenz,r.mittel,r.UR][i],r.kurve);
  }
}
