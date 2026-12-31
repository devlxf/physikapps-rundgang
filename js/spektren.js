import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { leinwand } from './material.js';
import { schrift, strich, bild, quer, tief, ring, kugel } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { baueArt } from './moebel.js';
import { Bodenplatz } from './bodenplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { phyweHg, vorschalt, halogen, taschenlampe, spektrometer, taschenrohr, kaleido } from './lichtgeraete.js';
import { Lichtplatz, bildschirm, amStrom } from './lichtbank.js';
import { amTerminal } from './bodenkabel.js';
import { augenfeld } from './okular.js';
import { einblick } from './einblick.js';
import { spektrum } from './wellenoptik.js';
import { beamer } from './beamer.js';
import { saele } from './terminals.js';
import { raeume as licht } from './licht.js';

const { PI, sin, cos, abs, round, min, max } = Math, GR = PI/180;
const QUELLEN=['Quecksilber','Halogen'];
const DIGITAL=[...QUELLEN,'LED','Aufheller'];
export function farbe(nm) {
  const x = nm < 440 ? [(440-nm)/60,0,1] : nm < 490 ? [0,(nm-440)/50,1] : nm < 510 ? [0,1,(510-nm)/20] : nm < 580 ? [(nm-510)/70,1,0] : nm < 645 ? [1,(645-nm)/65,0] : [1,0,0];
  return 'rgb('+x.map(v=>round(255*min(1,v**.76))).join(',')+')';
}
function band(g,x,y,b,h,von,bis,quelle,breite,gain=1) {
  g.fillStyle='#080c13';g.fillRect(x,y,b,h);
  for(let i=0;i<b;i++){
    const nm=von+(bis-von)*i/b, a=spektrum(nm,quelle,breite);
    g.fillStyle=farbe(nm);g.globalAlpha=min(1,gain*a**.55);
    g.fillRect(x+i,y,1,h);
  }
  g.globalAlpha=1;
}
const platte=.752;
MODELLE.spektraltisch={baue(s) {
  baueArt(s,{b:1.3,t:.65},s.raum,null,'rolltisch');
  lage(s,[0,platte],[],q=>{
    lage(q,[.32,0,.026],[],spektrometer);
    q.kasten('hammer',.116,.016,.095,-.057,.008,0).zyl('metall',.006,.257,-.057,.132,0)
      .zyl('lgelox',.013,.064,-.057,.259,0,quer).zyl('chrom',.009,.025,-.017,.259,0,quer);
    q.rohr('schwarz',[[0,.259,0],[.063,.252,0],[.12,.018,.12],[.19,.006,.22],[.36,.018,.224],[.375,.06,.133]],.003);
    q.rohr('schwarz',[[.402,.026,.034],[.45,.02,.034],[.478,.006,-.187],[.06,.006,-.279],[-.44,.006,-.28],[-.66,-.018,-.22],[-.84,-.028,-.203],[-1.43,.048,-.13]],.0026);
    q.rohr('schwarz',[[.32,.022,-.06],[.32,.006,-.2],[.62,.004,-.21],[.66,-.08,-.2],[.42,-.39,-.15]],.0034);
  });
  s.kasten('anthrazit',.31,.035,.06,.42,.346,-.15);
}};
const lichtTafel=()=>licht.A316.lampen.find(l=>l.name==='Tafel');
export class Digitalspektrum extends amTerminal(Bodenplatz) {
  netzweg(){return [[.575,.346,-.15],[.63,.342,-.15],[.7,.28,-.13],[.72,.06,-.1],[.76,.007,-.06]];} // von der Leiste auf der Ablage
  titel='3B Scientific · Emission am Lehrerplatz';
  ort={raum:'A316',pult:true,x:4.15,z:16.87,g:0,stellen:[[3.79,16.87],[4.15,16.87],[4.51,16.87]],radius:.31,nachbarn:['induktion316'],
    nur:'Zum Spektrometer gehört der PC am Lehrerplatz in A316.',voll:'Der Rolltisch braucht rechts neben dem Lehrerplatz Platz.'};
  wissen='<li>Über die Glasfaser gelangt Licht in das Spektrometer. Das Gerät erfasst gleichzeitig viele Wellenlängen. Dieselbe Emissionskurve erscheint am Monitor und an der Wand.</li><li>Längeres Integrieren erhöht das Signal. Oben abgeschnittene Spitzen lassen sich schlecht vergleichen. Die rote Marke lässt sich auch bei angehaltener Aufnahme verschieben.</li><li>Hier sind die Hg-Linien und das Kontinuum einer 3000-K-Wendel simuliert. Die Intensität ist relativ.</li><li>Vergleiche die Taschenlampe (angenommen ist eine weiße LED) mit der Halogenlampe. Ein optischer Aufheller im Waschmittel wandelt einen Teil des UV-Lichts in blaues Licht um. Das getönte Brillenglas lässt im Modell 20 % des sichtbaren Lichts durch.</li>';
  constructor(app) {
    super();const teil=t=>['lg3b','lglichtleiter','lgphywe3','lgvorschalt','lgstablicht','lgproben'].includes(t.modell);
    this.richteEin(app,{name:this.titel,kurz:'Spektrometer',modell:'spektraltisch',mass:[1.3,1.15,.65],teile:teil,einzeln:t=>teil(t)||t.modell==='lghalogen'});
    this.t.u=['digitallicht'];this.t.griffmass=[1.29,1.05,.64];this.beginne();
    this.felder=[this.wahl('Lichtquelle','quelle',DIGITAL),this.wahl('Vor dem Lichtleiter','filter',['frei','Brillenglas']),
      this.regler('Integrationszeit','ms',5,200,5,'ms'),
      tasten(knopf(()=>this.an?'Bild anhalten':'Live messen',()=>{this.an=!this.an;},true),knopf(()=>beamer.A316.an?'Beamer aus':'Beamer ein',()=>this.projiziere(!beamer.A316.an))),
      this.wahl('Blick','nah',['Lehrerplatz','Spektrometer','Monitor','Projektion'],i=>{this.nah=i;app.geraeteplatz.passe(true);}),
      {art:'bild',name:'Emissionsspektrum',b:340,h:196,zeichne:(g,b,h)=>g.drawImage(this.tex.image,0,0,b,h),klick:x=>{this.marke=klemm(round(380+360*(x*1440/340-105)/1280),380,740);}},
      this.regler('Messmarke','marke',380,740,.1,'nm',1),
      {art:'werte',liste:[['Rel. Intensität',()=>zahl(this.wert(this.marke)*100,1)+' %']]},
      tasten(knopf('Linie notieren',()=>{this.notiert.push(zahl(this.marke,1));if(this.notiert.length>6)this.notiert.shift();}),knopf('Löschen',()=>this.notiert=[])),
      {art:'werte',liste:[['λ in nm',()=>this.notiert.join(' · ')||'–']]}];
  }
  beginne(){Object.assign(this,{an:true,nah:0,quelle:0,ms:40,marke:520,q:0,zeit:40,filter:0,glas:0,notiert:[],alt:null});}
  waehleTeil(t){this.quelle=t.modell==='lgstablicht'?2:t.modell==='lgproben'?3:0;this.aktualisiere();}
  geheHin(){this.app.steuerung.setze(3.95,19,0,-.17);this.app.unruhe(1500);}
  geoeffnet(){
    super.geoeffnet();
    saele.A316.schirm.m.material.map=beamer.A316.quelle=this.tex;
    if(this.vorher)lichtTafel().soll=0; // dunkel nur, solange jemand misst
    this.projiziere(true);
  }
  geschlossen(){super.geschlossen();if(this.vorher)lichtTafel().soll=this.vorher.licht;}
  projiziere(an){if(an)for(const b of beamer.A316.T.blaetter)b.schiebe(0);beamer.A316.schalte(an);this.app.unruhe(2300);}
  stelleAuf(...args){
    const S=saele.A316,B=beamer.A316,L=lichtTafel();
    this.tex ||= leinwand(1440,830,()=>{});
    this.vorher={map:S.schirm.m.material.map,monitor:S.schirm.an,bild:B.quelle,an:B.an,licht:L.soll,tafel:B.T.blaetter.map(b=>b.ziel)};
    S.schirm.m.material.map=B.quelle=this.tex; S.schirm.an=true; S.pruefe();L.soll=0;this.male();this.projiziere(true);
    return super.stelleAuf(...args);
  }
  raeumeEin(){
    const V=this.vorher;
    if(V){
      const S=saele.A316,B=beamer.A316; S.schirm.m.material.map=V.map;S.schirm.an=V.monitor;S.pruefe();
      B.quelle=V.bild;B.schalte(V.an);lichtTafel().soll=V.licht;
      B.T.blaetter.forEach((b,i)=>b.schiebe(V.tafel[i]));this.vorher=null;
    }
    super.raeumeEin();
  }
  tipp(){return !saele.A316.ein?'Am Bedienfeld fehlt der Strom.':!this.an?'Aufnahme angehalten. Die Messmarke bleibt beweglich.':this.wert([546.1,740,453,436][this.q])>=1?'Die höchsten Signale sind abgeschnitten. Verkürze die Integrationszeit.':'Tippe in die Kurve und stelle die Messmarke mit + oder − fein ein.';}
  blick(){
    if(this.nah===2)return {mitte:saele.A316.schirm.m.getWorldPosition(new THREE.Vector3()),w:PI,a:0,b:.07,breite:.62,hoch:.36,von:.32,bis:1.08};
    if(this.nah===3)return {mitte:new THREE.Vector3(3.86,2.1,14.95),w:0,a:0,b:0,breite:2.86,hoch:1.7,von:1.75,bis:4};
    if(this.nah===1)return {mitte:this.welt(0,.88,0),w:0,a:.3,b:.51,breite:1.25,hoch:.7,von:.57,bis:2.2};
    return {mitte:new THREE.Vector3(3.69,1.41,16.28),w:0,a:0,b:.09,breite:3.85,hoch:2.84,von:2.2,bis:4.4};
  }
  baueTeile(g,k,r){
    const W=werkbank(g,k,r);
    this.hg=W.gruppe(s=>{
      phyweHg(s,.259);
      lage(s,[-.195,0,-.116],[],vorschalt);
      s.rohr('schwarz',[[-.175,.03,-.202],[-.17,.012,-.25],[-.15,.004,-.318],[-.1,-.05,-.338],[.3,-.3,-.33],[.62,-.37,-.2],[.72,.37-platte,-.15]],.003);
      s.rohr('schwarz',[[-.095,.232,0],[-.124,.197,.06],[-.145,.066,.056],[-.162,.039,-.014]],.003);
    },-.36,platte,0);
    this.halo=W.gruppe(s=>{s.kasten('hammer',.121,.15,.084,0,.075,0);lage(s,[0,.15],[],halogen);},-.347,platte,0);
    this.led=W.gruppe(s=>{s.kasten('hammer',.096,.239,.06,0,.1195,0);lage(s,[0,.259],[],taschenlampe);},-.305,platte,0);
    this.probe=W.gruppe(s=>{
      s.kasten('hammer',.078,.207,.078,0,.1035,0).zyl('lglinse',.03,.095,0,.255,0,{n:32})
        .zyl('papier',.026,.061,0,.239,0);
    },-.176,platte,0);
    this.filterglas=W.gruppe(s=>{
      s.zyl('lgelox',.003,.23,0,.115,0).zyl('lgelox',.026,.004,0,.259,0,quer).kasten('hammer',.026,.008,.072,0,.004,0);
    },-.115,platte,0);
    this.licht=W.punkt(.082,'#bbfffd',-.216,platte+.259,0);
    this.griff(g,[.165,.11,.18],[.32,.804,.026],()=>this.an?'Aufnahme anhalten':'Live messen',()=>this.an=!this.an);
    this.aktualisiere();
  }
  wert(nm){return min(1,this.zeit/50*(this.glas?.2:1)*spektrum(nm,this.q,1.08));}
  male(){
    const g=this.tex.image.getContext('2d'), X=w=>105+(w-380)*1280/360;
    g.fillStyle='#f6fafc';g.fillRect(0,0,1440,830);g.fillStyle='#173956';g.fillRect(0,0,1440,92);
    schrift(g,'3B Scientific    /    Emission',47,45,38,'white',700,'left');
    schrift(g,(this.an?'LIVE':'HALT')+'     '+DIGITAL[this.q]+(this.glas?' + Glas':'')+'    ·    '+this.zeit+' ms',1384,46,33,'#f8cb43',600,'right');
    g.strokeStyle='#c0cfda';g.lineWidth=2;
    for(let i=0;i<=100;i+=20){const y=605-4.3*i;strich(g,105,y,1385,y);schrift(g,i,62,y,26);}
    for(let i=400;i<=720;i+=40){const x=X(i);strich(g,x,166,x,605);schrift(g,i,x,643,27);}
    schrift(g,'Intensität in %',105,132,27,'#173956',600,'left');
    band(g,105,676,1280,76,380,740,this.q,1.28,this.zeit/42*(this.glas?.2:1));
    g.strokeStyle='#185da5';g.lineWidth=4;g.beginPath();
    for(let i=0;i<=1800;i++){const w=380+i/5;g.lineTo(X(w),605-430*this.wert(w));}g.stroke();
    g.strokeStyle='#df3054';g.lineWidth=3;strich(g,X(this.marke),151,X(this.marke),761);
    schrift(g,zahl(this.marke,1)+' nm     '+zahl(this.wert(this.marke)*100,1)+' %',1383,130,32,'#c12647',700,'right');
    schrift(g,'Wellenlänge in nm',745,794,31,'#173956');
    this.tex.needsUpdate=true;
  }
  aktualisiere(){
    const strom=saele.A316.ein;
    if(this.an&&strom){this.q=this.quelle; this.zeit=this.ms;this.glas=this.filter;}
    const key=[this.q,this.zeit,this.marke,this.an,this.quelle,this.glas,this.filter,strom].join();if(key===this.alt)return false;this.alt=key;
    this.hg.visible=this.quelle===0 || this.quelle===3;this.halo.visible=this.quelle===1;
    this.led.visible=this.quelle===2;this.probe.visible=this.quelle===3;this.filterglas.visible=!!this.filter;
    this.licht.visible=strom;this.licht.position.x=[-.234,-.18,-.21,-.145][this.quelle];this.licht.material.color.set(['#bbfffd','#fff5b9','#dcefff','#7e93ff'][this.quelle]);this.male();return true;
  }
}

const SCHRITTE=['Bogen ausschneiden und Falze vorprägen','Okular öffnen und Linse einkleben','Gehäuse falten und Längsnaht schließen','Stütze an der breiten Seite einkleben','Skalenfilm und 0,25-mm-Spalt einsetzen','Seitliche Lichtschlitze verschließen','Spaltblende zum Rohr falten und aufsetzen','Gitter hinter der Linse an einer Kante ankleben','Skala mit weißem Papier abschatten','Gitter fixieren und Okularblende schließen'];
// Grundkörper mit schmalem Okular und breitem Spaltende
function trichter(s){
  for(const v of [-1,1]){
    s.kasten('lghsp',.196,.047,.002,0,0,.036*v,0,-.202*v,0);
  }
  const f=new THREE.Shape();f.moveTo(-.094,-.017);f.lineTo(.094,-.055);f.lineTo(.094,.055);f.lineTo(-.094,.017);f.closePath();
  for(const v of [-1,1])s.dazu('lghsp',new THREE.ExtrudeGeometry(f,{depth:.002,bevelEnabled:false}),0,.024*v,0,-PI/2);
  bild(s,'lgbau',.138,.024,.016,.027,0,-PI/2);
  s.kasten('lggelb',.19,.008,.002,0,.013,.037,0,-.202);
}
MODELLE.hspplatz={baue:s=>s.kasten('lgkarton',.44,.004,.315,0,.002,0)};
MODELLE.taschenplatz={baue:s=>s.kasten('wefilz',.245,.006,.13,0,.003,0)};
const LAMPEN = [...QUELLEN,'Natrium','Wasserstoff','Helium'];
const SPEKTRUM = [0,1,4,5,6], FARBEN = ['#b2f3ff','#fff1c1','#ffbc28','#fe81c3','#ffc090'];
const sockelX = .258, sockelY = .414, regalX = i=>-.226+i*.093;
function kolben(s,i){
  s.zyl('chrom',.013,.028,0,-.012,0);
  for(let j=0;j<6;j++)s.zyl('metall',.014,.002,0,-.002-j*.004,0);
  s.zyl('lgelox',.017,.014,0,.007,0).zyl('lglinse',.017,.033,0,.029,0);
  if(i===1){
    kugel(s,'lglinse',.032,0,.06,0);
    for(const v of [-1,1])s.zyl('metall',.0009,.049,.008*v,.037,0);
    s.rohr('messing',[[-.008,.061,0],[0,.057,0],[.008,.061,0]],.001);
  } else {
    s.zyl('lglinse',.024,.084,0,.062,0,{n:28});
    kugel(s,'lglinse',.024,0,.104,0);
    s.zyl('papier',.005,.074,0,.063,0);
    for(const y of [.028,.099])s.zyl('metall',.008,.009,0,y,0);
    s.zyl(['lggruen','metall','lggelb','lgred','messing'][i],.0175,.01,0,.012,0);
  }
}
function stativ(s){
  s.kasten('hammer',.17,.022,.18,sockelX,.011,0)
    .zyl('chrom',.008,.395,.318,.212,0).zyl('lgelox',.016,.052,.318,.38,0)
    .zyl('metall',.006,.078,.288,.38,0,quer)
    .zyl('beige',.023,.054,sockelX,sockelY-.027,0)
    .zyl('lgelox',.015,.002,sockelX,sockelY,0);
  s.rohr('schwarz',[[sockelX,.36,0],[.28,.315,0],[.316,.064,-.023],[.294,.014,-.122],[.185,.005,-.155]],.0026);
  s.kasten('klotz',.465,.038,.077,-.04,.019,-.202);
  LAMPEN.forEach((_,i)=>s.zyl('lgelox',.018,.002,regalX(i),.038,-.202));
}
const LAMPENNETZ=[.185,.014,-.155,0]; // Ende der Lampenschnur hinter dem Stativ
export class Handprisma extends amStrom(Lichtplatz,LAMPENNETZ) {
  constructor(app,bau) {
    super();this.bau=bau;
    this.init(app,bau?'hspplatz':'taschenplatz',bau?'AstroMedia · Handspektroskop':'Leybold · Taschenspektroskop',
      bau?['hspkarton','loptbogen']:['lgtasche'],bau?'handspektrum':'taschenlicht',bau?[6.56,21.35]:[1.55,19.1],[.73,.55,.49]);
    this.wissen=bau?'<li>Die Linse hat 120 mm Brennweite. Hinter der Linse trennt ein Gitter mit 1000 Linien pro mm die Farben. Der Spalt ist 0,25 mm breit.</li><li>Die Skala umfasst 400 bis 700 nm. Lies auf etwa 5 nm ab. Drehe den Gitterfilm vor dem Fixieren, bis Spektrum und Skala parallel liegen.</li>':'<li>Im ausziehbaren Tubus liegen ein verstellbarer Spalt, eine Linse und ein Geradsichtprisma. Dieses Spektroskop besitzt keine Nanometerskala.</li><li>Ein breiter Spalt liefert mehr Licht. Eng benachbarte Linien verschwimmen dabei.</li>';
    if(bau)this.karton=this.einzeln.find(t=>t.modell==='hspkarton');
    this.felder=[
      {...this.wahl('Lampe am Stativ','quelle',LAMPEN,i=>this.auswaehlen(i)),wenn:()=>!this.nah},
      {...tasten(knopf(()=>this.montiert?'Herausschrauben':'Einschrauben',()=>this.schraube(),true,()=>!!this.drehung)),wenn:()=>!this.nah},
      {...tasten(knopf(()=>this.nah===1?'Auge ans Okular':this.nah?'Etwas Abstand':'In die Hand nehmen',()=>this.nah===1?this.blicke(2):this.blicke(1),true,()=>!!this.drehung),
        knopf(()=>this.nah?'Gerät absetzen':'Auge ans Okular',()=>this.blicke(),false,()=>!!this.drehung)),wenn:()=>this.schrittNr>=8},
      {...this.regler('Okularzoom','zoom',1,5,.1,'×',1,v=>this.vergroessere(v)),wenn:()=>this.nah===2},
      {...this.regler('Auf die Lampe zielen','ziel',-8,8,.25,'°',2),wenn:()=>!!this.nah},
      ...(bau?[{art:'werte',liste:[['Bauschritt',()=>this.schrittNr+' / 10']]},
        tasten(knopf(()=>SCHRITTE[this.schrittNr]||'Fertig',()=>this.weiter(),true,()=>this.schrittNr===10 || this.schrittNr===9 && abs(this.winkel)>1)),
        tasten(knopf('Zurück',()=>{if(--this.schrittNr<8)this.zumBau();},false,()=>!this.schrittNr),knopf('Neu beginnen',()=>{this.beginne();this.zumBau();})),
        {...this.regler('Gitter drehen','winkel',-18,18,.5,'°',1),wenn:()=>this.schrittNr===8||this.schrittNr===9},
        {...this.regler('Papierlagen','lagen',1,3,1,''),wenn:()=>this.schrittNr>=9}]:
        [this.regler('Tubusauszug','auszug',0,20,.5,'mm',1),this.regler('Spalt','spalt',.02,.5,.01,'mm',2),this.wahl('Ausschnitt','detail',['ganz','Gelb · Lupe'])]),
      ...(bau?[{art:'werte',liste:[['Im Karton',()=>this.karton.inhalt.filter(t=>!t.fort&&!t.draussen).length+' von 20']]}]:[])
    ];
  }
  baueAuf(q){
    if(this.bau&&!this.steht){
      const blatt=q?.kiste===this.karton?q:this.karton.inhalt.find(t=>!t.fort&&!t.draussen);
      if(!blatt){this.app.melde('Alle Bausätze sind entnommen.');return;}
      this.einzeln=[blatt];
      q=blatt;
    }
    return super.baueAuf(q);
  }
  beginne(){Object.assign(this,{schrittNr:this.bau?0:10,quelle:0,detail:0,winkel:12,lagen:1,auszug:4,spalt:.34,nah:0,alt:null,montiert:false,drehung:0,ziel:2,zoom:1,panX:0,panY:0,hub:0});}
  // nah: 0 auf dem Tisch, 1 in der Hand (das Spektrum liegt räumlich im Gerät), 2 Auge am Okular (volles Gesichtsfeld)
  blicke(wie=this.nah?0:2){
    if(this.drehung||this.schrittNr<8)return;
    const war=!!this.nah;this.nah=wie;
    this.vergroessere(1);
    if(war!==!!wie)this.heben=performance.now();
    this.app.geraeteplatz.passe(true);
  }
  vergroessere(wert,von=[0,0],nach=von){
    const z=klemm(wert,1,5), rand=560*(z-1);
    this.panX=klemm(nach[0]+(this.panX-von[0])*z/this.zoom,-rand,rand);
    this.panY=klemm(nach[1]+(this.panY-von[1])*z/this.zoom,-rand,rand);
    this.zoom=z;this.app.unruhe(200);
  }
  auswaehlen(i){
    if(this.drehung)return;
    if(this.montiert){this.app.melde('Schraube zuerst die montierte Lampe heraus.');return;}
    this.quelle=i;
  }
  schraube(){
    if(!this.drehung){this.montiert=!this.montiert;this.drehung=1;this.beginn=performance.now();}
  }
  geschlossen(){this.nah=this.hub=0;this.heben=null;super.geschlossen();}
  aktualisiere(){
    if(this.heben!=null){
      const u=klemm((performance.now()-this.heben)/620,0,1),h=u*u*(3-2*u);
      this.hub=this.nah?h:1-h;
      if(u===1)this.heben=null;
    }else this.hub=this.nah?1:0;
    if(this.drehung)this.drehung=max(0,1-(performance.now()-this.beginn)/780);
    return super.aktualisiere();
  }
  zumBau(){this.nah=this.hub=0;this.heben=null;this.app.geraeteplatz.passe(true);}
  weiter(){if(this.schrittNr<10&&(this.schrittNr!==9||abs(this.winkel)<=1))this.schrittNr++;}
  tipp(){
    if(this.drehung)return 'Die Lampe dreht sich in der Fassung.';
    if(!this.strom)return 'Die Lampe hat keinen Strom. Schalte die Steckdosen am Bedienfeld ein.';
    if(!this.montiert)return this.nah?'Die Fassung ist leer. Setze das Gerät ab und schraube eine Lampe ein.':'Wähle einen Kolben und schraube ihn in die Fassung des Stativs.';
    if(this.schrittNr>=8&&!this.nah)return 'Blicke durch das Okular. Für einen Wechsel erst die Lampe herausschrauben.';
    if(this.nah===1)return 'Im Okular siehst du das Spektrum in der Tiefe des Geräts. Ziehe mit der Maus um das Gerät und geh mit dem Mausrad näher heran.';
    if(this.nah&&this.zoom>1)return 'Ziehe das Spektrum zur Seite. Mit Mausrad oder zwei Fingern änderst du die Vergrößerung.';
    if(this.nah&&abs(this.ziel)>1)return 'Ziehe zum Zielen nach links oder rechts. Zoome mit Mausrad oder zwei Fingern.';
    return !this.bau?'Suche durch den Auszug die schmalsten Linien. Wie verändert sich das gelbe Paar beim Schließen des Spalts?':this.schrittNr===9&&abs(this.winkel)>1?'Drehe die Folie, bis das Spektrum parallel zur Skala liegt.':this.schrittNr===10?'Lies die Wellenlängen an den Strichen unter dem Spektrum ab.':SCHRITTE[this.schrittNr];}
  blick(){
    if(this.nah===1)return {...this.ausschnitt(-.1,.47,0,.15,.1,-PI/2,.05,.075),nahgrenze:.02};
    if(this.nah||this.hub){
      const h=this.hub;
      return {...this.ausschnitt(0,.47,0,.16,.1,-PI/2+this.ziel*GR,0),
        auge:this.welt(-.58+.417*h,.65-.18*h,.52*(1-h)),okular:this.nah&&h===1?this.feld:null};
    }
    return this.bau&&this.schrittNr<8&&this.montiert&&!this.drehung?this.ausschnitt(0,.03,0,.64,.45,-.48,1.05):
      this.ausschnitt(.02,.26,0,.84,.71,-.43,.44);
  }
  baueTeile(g,k,r){
    const W=werkbank(g,k,r),T=this.T={};
    W.gruppe(stativ);
    T.lampen=LAMPEN.map((_,i)=>{
      const q=W.gruppe(s=>kolben(s,i));
      this.griff(q,[.065,.135,.065],[0,.056,0],()=>LAMPEN[i],()=>{
        if(this.quelle===i)this.schraube();else this.auswaehlen(i);
      });
      return q;
    });
    this.griff(g,[.065,.07,.07],[sockelX,.39,0],()=>this.montiert?'Lampe herausschrauben':'Lampe einschrauben',()=>this.schraube());
    T.schein=W.punkt(.205,'#ffffff',sockelX,.476,0);
    const rohr=T.rohr=new THREE.Group();g.add(rohr);
    const amRohr=(...args)=>{const teil=W.gruppe(...args);rohr.add(teil);return teil;};
    if(this.bau){
      T.bogen=amRohr(MODELLE.loptbogen.baue,0,.005,0);
      T.teile=[
        amRohr(s=>{s.kasten('lghsp',.195,.002,.085,0,.002,0); for(const v of [-1,1])s.kasten('lggelb',.18,.002,.033,0,.006,v*.063);},0,.005,0),
        amRohr(s=>s.zyl('lglinse',.015,.004,0,0,0,{...quer,n:30}),-.097,.032,0),
        amRohr(trichter,0,.032,0),
        amRohr(s=>s.kasten('lggelb',.018,.04,.003,0,0,0),.08,.032,0),
        amRohr(s=>{s.kasten('lgelox',.002,.048,.105,0,0,0);for(let i=0;i<31;i++)s.kasten('papier',.001,i%5?.005:.011,.0006,.001,.005,(i-15)*.003);},.095,.032,0),
        amRohr(s=>{for(const v of [-1,1])s.kasten('lggelb',.01,.047,.002,.092,0,v*.055);},0,.032,0),
        amRohr(s=>{for(const v of [-1,1])s.kasten('lghsp',.025,.023,.002,0,0,v*.012).kasten('lghsp',.025,.002,.024,0,v*.012,0);},.108,.032,-.032),
        amRohr(s=>s.kasten('lgfolie',.001,.032,.032,0,0,0),-.092,.032,0),
        amRohr(s=>s.kasten('papier',.002,.018,.067,0,0,0),.097,.03,.015),
        amRohr(s=>{s.kasten('lghsp',.003,.048,.035,0,0,0);ring(s,'lggelb',.013,.001,-.002,0,0,0,PI/2);},-.098,.032,0)
      ];
      this.griff(rohr,[.24,.06,.24],[0,.03,0],()=>this.schrittNr<8?this.tipp():this.nah===1?'Auge ans Okular':'In die Hand nehmen',()=>this.schrittNr>=8?this.blicke(this.nah===1?2:1):this.weiter());
    } else {
      T.tubus=amRohr(s=>taschenrohr(s),.013,.02,0);
      T.auszug=amRohr(s=>s.zyl('chrom',.008,.026,0,0,0,{...quer,n:28}).zyl('lgelox',.013,.007,-.014,0,0,{...quer,n:40}),0,.02,0);
      this.ziehgriff(T.auszug,[.032,.04,.04],[0,0,0],()=> 'Tubus scharf stellen',{entlang:[-1,0,0],beginn:()=>this.auszug,zieh:(d,v)=>this.auszug=klemm(round((v+d*1000)*2)/2,0,20)});
    }
    if(!this.bau)this.griff(T.tubus,[.086,.034,.034],[0,0,0],()=>this.nah===1?'Auge ans Okular':'In die Hand nehmen',()=>this.blicke(this.nah===1?2:1));
    // Im Okular liegt das Spektrum räumlich: beim Bausatz auf der Skala am hinteren Ende, beim Tubus 16 cm hinter der Linse
    this.tiefbild ||= Object.assign(leinwand(1200,600,()=>{}),{anisotropy:4});
    T.einblick=einblick(W,this.bau?rohr:T.auszug,this.bau?{r:.0118,ort:[-.1006,.032,0],drehung:[0,-PI/2,0],tiefe:.195,mass:[.1,.05],tex:this.tiefbild}:
      {r:.0098,ort:[-.0178,0,0],drehung:[0,-PI/2,0],tiefe:.16,mass:[.078,.039],tex:this.tiefbild});
    this.neu();
  }
  zustand(){return [this.schrittNr,this.winkel,this.quelle,this.lagen,this.spalt,this.auszug,this.detail,this.nah,this.montiert,this.strom,this.drehung,this.ziel,this.zoom,this.panX,this.panY,this.hub];}
  zeige(){
    const T=this.T,n=this.schrittNr;
    if(this.bau){
      T.bogen.visible=!n; T.teile.forEach((q,i)=>q.visible=n>i&&(i!==0||n<3));T.teile[7].rotation.x=this.winkel*GR;
    }else T.auszug.position.x=-.054-this.auszug/1000;
    T.rohr.position.y=this.hub*(this.bau?.438:.45);
    T.rohr.rotation.y=this.nah?this.ziel*GR:0;
    const an=this.montiert&&!this.drehung&&this.strom;
    T.schein.visible=an;T.schein.material.color.set(FARBEN[this.quelle]);
    T.lampen.forEach((q,i)=>{
      const u=this.quelle===i?(this.montiert?1-this.drehung:this.drehung):0;
      const a=klemm(u/.66,0,1),b=klemm((u-.66)/.34,0,1);
      q.position.set(regalX(i)*(1-a)+sockelX*a,.039+(sockelY-.039)*a+.125*sin(PI*a)+.034*(a-b),-.202*(1-a));
      q.rotation.y=b*6*PI;
    });
    T.einblick.visible=!this.bau||n>=8;
    if(!T.einblick.visible)return;
    // Ohne Lampe am Spalt bleibt das schwache, zusammenhängende Spektrum des Raumlichts
    const raumlicht=!an||!this.nah,malt=g=>{
      g.translate(-600,-303);
      const sigma=this.bau?2.45:.065+this.spalt*4.5+abs(this.auszug-12)*.83;
      g.save();g.translate(600,280);g.rotate(this.bau?this.winkel*GR:0);
      band(g,-540,-156,1080,225,this.detail?570:400,this.detail?595:700,raumlicht?1:SPEKTRUM[this.quelle],sigma,raumlicht?.16:(this.bau?1:.67+this.spalt*3)*Math.exp(-((this.ziel/2.95)**2)));g.restore();
      if(this.bau){
        g.fillStyle=['#a6ab9c','#657371','#445451','#303536'][n<9?0:this.lagen];g.fillRect(60,369,1080,150);
        for(let i=0;i<=60;i++){const x=60+i*18;g.fillStyle='#faf9ea';g.fillRect(x,369,2,i%5?24:48);if(i%10===0)schrift(g,400+5*i,x,463,35,'#fff');}
        schrift(g,'λ in nm',600,561,33,'#f7f6df');
      }
    };
    const g=this.tiefbild.image.getContext('2d');
    g.save();g.fillStyle='#04060a';g.fillRect(0,0,1200,600);g.translate(600,300);malt(g);g.restore();this.tiefbild.needsUpdate=true;
    if(this.nah===2&&this.hub===1)augenfeld(this,malt);
  }
}

MODELLE.kaleidoplatz={baue:s=>{lage(s,[0,.038],[],kaleido);for(const v of [-1,1])s.kasten('klotz',.024,.012,.08,v*.064,.006,0);}};
export class Gruenkaleidoskop extends Lichtplatz {
  wissen='<li>Jedes Bild zwischen den Spiegeln wird erneut gespiegelt. Passt der Winkel eine gerade Anzahl Mal in 360°, schließt sich der Kreis.</li><li>Die Winkelwahl ist ein Modellversuch. Die Bauform des grünen Rohrs und die Lage der Steine sind angenähert.</li>';
  constructor(app){super();this.init(app,'kaleidoplatz','Grünkaleidoskop',['lgkaleido'],'gruenlicht',[6.56,18.95],[.42,.34,.21]);
    this.felder=[this.regler('Kammer drehen','winkel',0,360,1,'°'),this.wahl('Spiegelwinkel','typ',['30°','45°','60°','90°']),this.wahl('Steine','zahl',['einzeln','mehrere']),this.sicht(['Gerät','Durchblick'])];}
  beginne(){Object.assign(this,{winkel:18,typ:2,zahl:1,nah:1});}
  tipp(){return 'Zähle die sichtbaren Steine und multipliziere bei einem Ausgangsstein die Zahl der Bilder einschließlich Original mit dem Spiegelwinkel.';}
  blick(){return this.nah?this.ausschnitt(0,.23,0,.42,.392,0,0):this.ausschnitt(0,.04,0,.345,.19,-.45,.44);}
  baueTeile(g,k,r){
    const W=werkbank(g,k,r);this.tex ||= leinwand(720,720,()=>{});
    this.bild=bildschirm(W,.35,.35,0,.23,0,this.tex);
    this.rad=W.gruppe(s=>s.zyl('lggelb',.034,.022,0,0,0,{...quer,n:32}).kasten('lgred',.014,.005,.009,0,.032,0),.115,.038,0);
    this.ziehgriff(this.rad,[.04,.07,.07],[0,0,0],()=> 'Kammer drehen',{entlang:[0,1,0],beginn:()=>this.winkel,zieh:(d,v)=>this.winkel=klemm(round(v+1000*d),0,360)});
    this.neu();
  }
  zustand(){return [this.winkel,this.typ,this.zahl,this.nah];}
  zeige(){
    this.rad.rotation.x=this.winkel*GR;this.bild.visible=!!this.nah;
    const g=this.tex.image.getContext('2d'),n=[12,8,6,4][this.typ],a=2*PI/n;
    g.fillStyle='#0c1a21';g.fillRect(0,0,720,720);g.save();g.translate(360,360);
    for(let i=0;i<n;i++){
      g.save();g.rotate(i*a);if(i%2){g.rotate(a);g.scale(1,-1);}
      g.beginPath();g.moveTo(0,0);g.arc(0,0,346,0,a);g.closePath();g.fillStyle='#d2f3d9';g.fill();g.clip();
      for(let j=0;j<(this.zahl?12:1);j++){
        const w=this.winkel*GR+j*2.7,f=a*(.5+.32*sin(w)),r=190+cos(w)*88+40*sin(j*4);
        g.save();g.translate(cos(f)*r,sin(f)*r);g.rotate(w);
        g.fillStyle=['#03845e','#0f553c','#7ab61a','#1aaca4','#288143','#edbb2c'][j%6];
        g.beginPath();g.moveTo(-28,-20);g.lineTo(22,-12);g.lineTo(14,32);g.lineTo(-16,17);g.closePath();g.fill();g.restore();
      }
      g.restore();
    }
    g.restore();this.tex.needsUpdate=true;
  }
}
