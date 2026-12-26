import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { ring, bild, schrift, strich, tief, seiten } from './nachbau.js';
import { werkbank, front, drehknopf, leiste, netzstecker, leitung, stecker, buchse, zahl } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { datenblatt } from './elektrostatik.js';
import { GERAEUSCH } from './ton.js';
import { lc,laden } from './schwingung.js';

const X=-.28,N=.276,Z=-.06,A=[N,.036,-.236],B=[-.126,.119];
const L=[315,630,1260], C=[20,40,80,160], R=[0,300,900,2000];
for(const l of L)neueMaterialien({
  ['lcschild'+l]:front(420,156,'#22252b',[[l===630?'LEYBOLD':'MODELL',210,38,28,'#ccc'],[l+' H',210,95,46,'#fff']])
});
for(const c of C)neueMaterialien({
  ['lckappe'+c]:front(460,205,'#151921',[[c+' µF',181,56,52,'#fff'],[c===40?'517 02':'MODELL',180,123,30,'#eee'],['L    C    +',370,164,22,'#fff']])
});
neueMaterialien({
  lcfront:front(690,604,'#edece5',[['LEYBOLD',103,41,26],['Gleichspannung',347,121,29],['0 … 10 V',347,177,25],['−      +',334,469,37]],g=>{
    for(const x of [219,470])for(let i=0;i<=10;i++){
      const a=i*.46-2.3;strich(g,x+88*Math.sin(a),307-88*Math.cos(a),x+99*Math.sin(a),307-99*Math.cos(a));
    }
  })
});
function block(s,fest=false){
  s.kasten('beige',.075,.044,.13,0,.023,0).kasten('anthrazit',.069,.003,.055,0,.046,.032);
  s.zyl('alublank',.026,.092,0,.091,-.029,{n:48}).zyl('schwarz',.025,.006,0,.137,-.029,{n:40});
  for(const h of [.052,.132])ring(s,'chrom',.026,.0014,0,h,-.029,Math.PI/2);
  if(!fest)bild(s,'lckappe40',.066,.03,0,.048,.032,-Math.PI/2);
  for(const v of seiten){
    for(const z of [-.015,.009,.033])s.zyl(v<0?'schwarz':'rot',.005,.007,v*.029,.048,z);
    buchse(s,'schwarz',v*.017,.023,.065);
  }
  if(!fest)s.zyl('metall',.003,.028,0,.059,.046,{rz:.36});
}
function spule(s,fest=false){
  s.kasten('hammer',.183,.01,.183,0,.008,0);
  for(const x of [-.062,0,.062])s.kasten('kerngrau',.027,.16,.061,x,.111,0);
  for(const y of [.029,.193])s.kasten('kerngrau',.152,.032,.066,0,y,0);
  for(const v of seiten){
    const y=.111+v*.03;
    s.kasten('wicklung',.105,.056,.12,0,y,0);
    for(const q of seiten)s.kasten('karton',.111,.005,.123,0,y+q*.029,0);
    s.kasten('metall',.008,.135,.006,v*.083,.095,.04);
    buchse(s,'schwarz',v*.049,.186,.051);
  }
  s.kasten('anthrazit',.145,.052,.022,0,.194,.04);
  if(!fest)bild(s,'lcschild630',.084,.034,0,.193,.0513);
}
function versuch(s){
  spule(s.ort(X,0,Z),true);zehner(s.ort(0,0,Z),false,true);block(s.ort(B[0],0,B[1]),true);s.ort(0,0,0);
  s.kasten('rotlack2',.187,.176,.24,N,.092,-.069).kasten('alu',.17,.155,.006,N,.092,.054);
  bild(s,'lcfront',.166,.149,N,.092,.0573);
  s.rohr('schwarz',[[N,.174,-.14],[N,.197,-.129],[N,.197,-.035],[N,.174,-.028]],.009);
  drehknopf(s,N+.031,.091,.058,.013);
  leiste(s,A[0],A[2],.2);
  leitung(s,'schwarz',[[N+.054,.05,-.18],[N+.056,.035,-.207]],[[N+.073,.033,-.27]],netzstecker(s,N,A[2]),.003);
  for(const v of seiten){
    const m=v>0?'rot':'blau',x=N+.027*v;
    buchse(s,m,x,.033,.059);
    const oben=(farbe,z)=>{
      const px=B[0]+v*.029,pz=B[1]+z;
      s.zyl(farbe,.0046,.029,px,.066,pz);return [[px,.079,pz],[px,.094,pz]];
    };
    leitung(s,'gelb',stecker(s,'gelb',X+v*.049,.186,Z+.055),[[X+v*.068,.017,.131],[X+.031*v,.004,.187-v*.009],[X+.073+v*.011,.024,.14+v*.023]],oben('gelb',-.015));
    leitung(s,m,stecker(s,m,x,.033,.064),[[x,.005,.212+v*.024],[.063,.004,.228+v*.024]],oben(m,.033));
    leitung(s,m,stecker(s,m,v>0?-.051:-.084,.02,Z+.071),[[-.018+v*.019,.004,.095],[-.074+v*.039,.013,.126]],oben(m,.009));
  }
}
Object.assign(MODELLE,{lcblock:{baue:block},lcspule:{baue:spule},lcversuch:{baue:versuch,schatten:[.17]}});
export class Schwingkreis extends Messplatz {
  titel='Elektromagnetischer Schwingkreis';
  wissen='<li>Der Schalter am Kondensator wechselt zwischen Laden am Netzgerät und Schwingen mit der Spule. Der Zeiger hat eine mittige Nullstellung.</li><li>Vergleiche die Zeit zwischen zwei gleichgerichteten Spannungsspitzen. Setze dazu zwei Marken in die Kurve. Wie hängt die Periodendauer von L und C ab?</li><li>Die Spule hat 630 H, der Kondensator 40 µF. Die anderen Werte sind virtuelle Vergleichsbauteile. Der Gesamtwiderstand steht für die Verluste. Die Anzeige des Zeigers ist idealisiert.</li>';
  constructor(app){
    super();
    const teil=t=>['lcblock','lcspule'].includes(t.modell);
    this.richteEin(app,{name:'Elektromagnetischer Schwingkreis',kurz:'LC-Versuch',modell:'lcversuch',leiste:A,mass:[.88,.31,.59],teile:teil,einzeln:teil});
    this.einzeln.forEach(t=>datenblatt(t,[t.n,'Versuch mit 630 H und 40 µF.','Mit V den Schwingkreis aufbauen. Spannung und Strom im freien Schwingkreis beobachten.','schwingkreis']));
    this.beginne();
    this.felder=[
      {art:'bild',name:'Spannung und Strom gegen Zeit',b:340,h:168,zeichne:g=>this.kurve(g),klick:x=>{
        if(this.marken.length===2)this.marken=[];
        this.marken.push(Math.min(this.tau,Math.max(0,Math.round((x-30)*6/278*100)/100)));
      }},
      {art:'werte',liste:[['Uᴄ',()=>zahl(this.u,2)+' V'],['Iʟ',()=>zahl(this.i*1000,2)+' mA'],['Δt',()=>this.marken.length===2?zahl(Math.abs(this.marken[1]-this.marken[0]),2)+' s':'–']]},
      tasten(knopf('Laden',()=>this.lade(),false,()=>!this.laeuft||this.laedt),knopf('Schwingen',()=>this.start(),true,()=>!this.laedt||Math.abs(this.u)<.01),knopf(()=>this.pause?'Weiter':'Pause',()=>this.pause=!this.pause,false,()=>this.laedt||!this.tau||this.tau>=6)),
      this.regler('Ladespannung','soll',0,10,.1,'V',1),
      ...[['Induktivität · H','li',L],['Kapazität · µF','ci',C],['Verluste · Ω','ri',R]].map(([n,k,w])=>this.wahl(n,k,w.map(String),i=>{if(i!==this[k]){this[k]=i;this.u=0;this.lade();}})),
      tasten(this.schalter,knopf('Zurücksetzen',()=>this.beginne()))
    ];
  }
  beginne(){this.soll=8;this.li=this.ci=this.ri=1;this.an=true;this.u=0;this.lade();}
  lade(){this.laedt=true;this.pause=false;this.tau=this.i=0;this.marken=[];}
  get c(){return C[this.ci]*1e-6;}
  messwert(t){return lc(t,this.u0,L[this.li],this.c,R[this.ri]);}
  start(){if(Math.abs(this.u)<.01)return;this.laedt=false;this.u0=this.u;GERAEUSCH.riegel();}
  tipp(){
    if(this.laedt)return this.laeuft?'Lade den Kondensator. Schalte dann auf „Schwingen“.':'Schalte die Spannungsquelle ein.';
    if(this.tau>=6)return 'Messung beendet. Markiere zwei Maxima derselben Kurve. Mit „Laden“ beginnt der nächste Durchgang.';
    return 'Markiere zwei aufeinanderfolgende Maxima in der Kurve. Vergleiche Δt bei doppelter Kapazität.';
  }
  blick(){return {mitte:this.welt(-.012,.11,.015),w:this.t.ort.g,a:.05,b:.47,breite:1.04,hoch:.66,von:.39,bis:2.4};}
  baueTeile(g,k,r){
    const W=werkbank(g,k,r);
    this.lSchilder=L.map(l=>W.gruppe(s=>bild(s,'lcschild'+l,.084,.034,0,0,0),X,.193,Z+.0513));
    this.cSchilder=C.map(c=>W.gruppe(s=>bild(s,'lckappe'+c,.066,.03,0,0,0,-Math.PI/2),B[0],.048,B[1]+.032));
    this.zeige=instrument(W,0,0,Z);
    this.reg=W.gruppe(s=>drehknopf(s,0,0,0,.013),N-.031,.091,.058);
    this.hebel=W.gruppe(s=>s.zyl('metall',.002,.02,0,.01,0).zyl('schwarz',.0035,.011,0,.024,0),B[0],.047,B[1]+.046);
    this.hof=W.punkt(.02,0xff381d,N-.061,.138,.059);
    this.griff(g,[.08,.14,.136],[B[0],.07,B[1]],()=>this.laedt?'Schwingen':'Laden',()=>this.laedt?this.start():this.lade());
    this.aktualisiere(0);
  }
  aktualisiere(dt){
    this.lSchilder.forEach((g,i)=>g.visible=i===this.li);
    this.cSchilder.forEach((g,i)=>g.visible=i===this.ci);
    if(this.laedt)this.u=laden(this.u,this.laeuft?this.soll:0,this.c,dt);
    else if(!this.pause){
      this.tau=Math.min(6,this.tau+dt);
      const q=this.messwert(this.tau);this.u=q.u;this.i=q.i;
    }
    this.zeige(5+this.u/2);this.hof.visible=this.laeuft;
    this.reg.rotation.z=2.3-.46*this.soll;this.hebel.rotation.z=this.laedt?-.54:.54;
    return this.laedt?Math.abs(this.u-(this.laeuft?this.soll:0))>.001:!this.pause&&this.tau<6;
  }
  kurve(g){
    const x=t=>30+278*t/6,h='#d8edf8',v='#f9c666',m='#47dbcd';
    g.fillStyle='#132232';g.fillRect(0,0,340,168);g.strokeStyle='#40566c';g.lineWidth=1;
    for(let i=0;i<=6;i++){strich(g,x(i),22,x(i),142);schrift(g,i,x(i),154,11,h);}
    for(let i=-2;i<=2;i++){const y=82-i*30;strich(g,30,y,308,y);schrift(g,i*5,15,y,11,v);schrift(g,i*4,324,y,11,m);}
    schrift(g,'Uᴄ / V',37,10,12,v);schrift(g,'Iʟ / mA',299,10,12,m);schrift(g,'t / s',324,154,10,h);schrift(g,zahl(this.tau,2)+' s',170,10,12,h);
    if(this.laedt)return;
    for(const [key,f,c] of [['u',6,v],['i',7500,m]]){
      g.beginPath();g.strokeStyle=c;g.lineWidth=1.9;
      for(let j=0;j<=Math.ceil(this.tau*100);j++){const t=Math.min(this.tau,j/100);g.lineTo(x(t),82-f*this.messwert(t)[key]);}g.stroke();
    }
    g.strokeStyle='#fff';g.lineWidth=1;for(const t of this.marken)strich(g,x(t),22,x(t),142);
  }
}
