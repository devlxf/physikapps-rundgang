import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild, schrift, strich, tief, kugel, seiten } from './nachbau.js';
import { ps2403, psAnzeige, psBuchse } from './laborgeraete.js';
import { front, werkbank, leiste, netzstecker, leitung, stecker, buchse, zahl, leuchten } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten, display } from './messgeraete.js';
import { LEDs, kennlinie } from './quantenmodell.js';
import * as lehr from './lehrmittel.js';
import { datenblatt } from './elektrostatik.js';

const N=[-.133,.027],A=[.192,.036,-.207],X=.126,Y=.129,Z=.032,M=.273;
const hoehe=i=>Y+.043-.0167*i;
neueMaterialien({
  ledplatine:front(690,690,'#fffef7',[['Wellenlänge',318,23,20],['ELWE',606,52,29],['84 82 460',608,83,17],
    ['100 Ω',620,500,24],['+',173,655,44],['−',523,655,44],['h-Bestimmung',592,193,21]],g=>{
    g.strokeStyle='#15171a';g.lineWidth=5;
    LEDs.forEach(([nm],i)=>{
      const y=87+100.2*i;
      schrift(g,i===5?'100 mA':'20 mA',68,y,24);schrift(g,nm+' nm',248,y-24,22);
      strich(g,170,y,470,y);strich(g,433,y-31,433,y+31);
      g.beginPath();g.moveTo(359,y-31);g.lineTo(359,y+31);g.lineTo(429,y);g.closePath();g.stroke();
    });
    strich(g,470,87,470,589);strich(g,470,388,520,388);strich(g,520,388,520,455);
    g.strokeRect(504,455,32,63);strich(g,520,518,520,590);
  }),
  ledaufdruck:front(850,122,'#fdf9f2',[['3B SCIENTIFIC    /    8482460     ·     8 Schülergeräte',425,61,30]]),
  multiskala:front(400,470,'#222327',[['V⎓',93,87,37,'#fff'],['Ω',278,74,31,'#fff'],['A',319,186,32,'#fff'],
    ['COM',219,397,19,'#fff'],['V',315,397,20,'#fff']],g=>{
    g.strokeStyle='#fff';g.lineWidth=3;
    for(let i=0;i<24;i++){const a=i*.26;strich(g,200+Math.cos(a)*124,198+Math.sin(a)*124,200+Math.cos(a)*141,198+Math.sin(a)*141);}
  })
});
function platine(s) {
  s.kasten('weiss',.115,.115,.005,X,Y,Z-.003);bild(s,'ledplatine',.115,.115,X,Y,Z);
  for(const v of seiten)s.rohr('hammer',[[X+v*.061,.012,Z-.068],[X+v*.062,.012,Z-.043],[X,.012,Z+.05]],.008,10);
  s.zyl('chrom',.004,.073,X,.041,Z).zyl('hammer',.014,.028,X,.018,Z,{n:26});
  for(let i=0;i<6;i++) {
    buchse(s,'rot',X-.029,hoehe(i),Z);
    s.zyl('metall',.0036,.003,X-.002,hoehe(i),Z+.0015,tief);
    kugel(s,['acryl','gruen','gelb','orange','rot','anthrazit'][i],.0031,X-.002,hoehe(i),Z+.004);
  }
  for(const i of [3,5])buchse(s,'blau',X+.029,hoehe(i),Z);
}
function messgeraet(s){
  const z=.129;
  s.kasten('schwarz',.083,.026,.162,M,.015,z).kasten('anthrazit',.078,.005,.154,M,.03,z)
    .kasten('schwarz',.067,.006,.035,M,.032,.078).kasten('lcdaus',.061,.005,.029,M,.034,.078);
  bild(s,'multiskala',.078,.098,M,.033,.146,-Math.PI/2);
  s.zyl('schwarz',.022,.013,M,.039,.14,{n:40}).kasten('hellgrau',.004,.002,.017,M-.008,.046,.132,0,.79);
  s.zyl('rot',.005,.004,M-.028,.035,.109);
  for(const [x,m] of [[-.026,'schwarz'],[.004,'schwarz'],[.023,'rot']])s.zyl(m,.005,.006,M+x,.034,.199);
}
function aufbau(s) {
  ps2403(s,...N,{ohne:[0]});platine(s);messgeraet(s);leiste(s,A[0],A[2],.235);
  leitung(s,'schwarz',[[.014,.039,-.227],[.014,.034,-.258]],[[.078,.014,-.275],[.14,.015,-.258]],netzstecker(s,A[0],A[2]),.003);
  leitung(s,'blau',stecker(s,'blau',...psBuchse('A','minus',...N)),[[-.138,.004,.137],[.02,.004,.194],[.134,.025,.146]],stecker(s,'blau',X+.029,hoehe(5),Z+.005));
  s.zyl('blau',.005,.025,M+.004,.049,.199);
  leitung(s,'blau',[[M+.004,.061,.199],[M+.004,.07,.217]],[[.213,.035,.246],[.185,.018,.213]],stecker(s,'blau',X+.029,hoehe(3),Z+.005));
}
function plus(s,i) {
  const x=X-.029,y=hoehe(i),z=Z+.005;
  leitung(s,'rot',stecker(s,'rot',...psBuchse('A','plus',...N)),[[-.117,.02,.168],[.033,.035,.166],[.065,y*.73,.123]],stecker(s,'rot',x,y,z));
  s.zyl('rot',.005,.027,M+.023,.05,.199);
  leitung(s,'rot',[[M+.023,.063,.199],[M+.023,.068,.229]],[[.266,.034,.264],[.14,.012,.242],[.085,.06,.192]],stecker(s,'rot',x,y,z+.03));
}
MODELLE.ledversuch={baue:aufbau,schatten:[.19]};
MODELLE.ledkasten={baue:s=>{
  s.kasten('karton',.272,.062,.141,0,.031,0).kasten('karton',.276,.023,.144,0,.066,0);
  bild(s,'ledaufdruck',.204,.029,0,.032,.071);
}};
export class LEDVersuch extends Messplatz {
  titel='h mit LEDs';
  wissen='<li>Stecke den roten Anschluss um und erhöhe die Spannung langsam. Der feste Vorwiderstand beträgt 100 Ω. Die Strombegrenzung des Netzgeräts ist auf 20 mA eingestellt.</li><li>Lies beim ersten Leuchten die Diodenspannung Uᴅ am Multimeter ab. Bei 950 nm hilft die Kameraansicht. Die Farben sind angenähert.</li><li>Speichere für jede LED einen Messwert. Im Diagramm steht E = e · Uᴅ über f = c / λ. Bestimme h aus der Steigung der Ausgleichsgeraden. Die Messwerte stammen aus einem Kennlinienmodell.</li>';
  constructor(app) {
    super();
    const k=t=>t.modell==='ledkasten';
    this.karton=lehr.teile.find(k);
    const netz=lehr.teile.filter(t=>t.modell==='ps2403')[1];
    this.richteEin(app,{name:'Bestimmung von h mit LEDs',kurz:'LED-Versuch',modell:'ledversuch',mass:[.69,.2,.56],
      stamm:['A316',1.55,22.55],teile:k,einzeln:t=>t===netz,leiste:A});
    this.t.u=[...this.karton.u];
    datenblatt(this.karton,['3B Scientific 8482460','8 Schülergeräte mit je sechs LEDs von 465 bis 950 nm und gemeinsamem Vorwiderstand.','Ein Platz ist hinten links am Fenster in A316 eingerichtet. V öffnet den Versuch.','led']);
    this.beginne();
    this.felder=[
      this.wahl('Anode · Wellenlänge in nm','index',LEDs.map(d=>String(d[0])),i=>this.stecke(i)),
      this.regler('Netzgerät · Sollwert','volt',0,6,.01,'V',2),
      {art:'werte',liste:[['Multimeter · Uᴅ',()=>this.laeuft?zahl(this.m.ud,3)+' V':'–'],['Strom',()=>zahl(this.m.i*1000,2)+' mA']]},
      tasten(knopf(()=>this.kamera?'Auge':'IR-Kamera',()=>this.kamera=!this.kamera),this.schalter),
      tasten(knopf('Messwert merken',()=>this.werte[this.index]=+this.m.ud.toFixed(3),true,()=>!this.laeuft),knopf('Löschen',()=>this.werte=[])),
      {art:'bild',name:'Messreihe und Energie-Frequenz-Diagramm',b:340,h:158,zeichne:g=>this.diagramm(g)}
    ];
  }
  beginne(){this.an=true;this.volt=this.index=0;this.kamera=false;this.werte=[];this.m=kennlinie(0,0);}
  stecke(i){if(i!==this.index){this.index=i;this.volt=0;}}
  async vorbereiten(){
    const T=this.amSchrank?lehr.freierPlatz(this.t,null,true)?.rt:this.stamm;
    if(!T||T.messstrecke){this.app.melde('Für den LED-Versuch ist kein passender Tisch frei.');return;}
    if(!T||this.t.draussen||this.steht)return;
    if(lehr.teile.some(t=>t.ort?.rt===T)){this.app.melde('Bitte räume den hinteren Fenstertisch in A316 frei.');return;}
    this.beginne();
    await this.stelleAuf({raum:T.raum,x:T.x,z:T.z,y:T.y+T.flaechen[0].h1+.002,g:T.w-Math.PI,rt:T},0);
    this.verbinde(2.6);
    this.karton.n='h-Bestimmung mit LEDs · 7 von 8 im Karton';
    this.aktualisiere();
  }
  async baueAuf(){
    if(!this.frei)return;
    if(!this.amSchrank&&this.app.steuerung.raum!=='A316'){this.app.melde('Der LED-Versuch steht in A316 hinten am Fenster.');return;}
    if(!this.t.draussen)await this.vorbereiten();
    if(this.t.raum)this.hole();
  }
  raeumeEin(){super.raeumeEin();this.karton.n='h-Bestimmung mit LEDs · 8 Schülergeräte';}
  blick(){return {mitte:this.welt(-.003,.075,.038),w:this.t.ort.g,a:.04,b:.65,breite:.87,hoch:.58,von:.26,bis:2.1};}
  tipp(){
    if(!this.laeuft)return 'Prüfe Netzschalter und Deckenterminal.';
    if(this.index===5&&!this.kamera)return 'Infrarot ist unsichtbar. Schalte die IR-Kamera ein.';
    return LEDs[this.index][1]+' · '+(this.m.i>.01999?'Strombegrenzung aktiv. Reduziere die Spannung.':'Erhöhe die Spannung bis zum ersten Leuchten. Merke dir Uᴅ.');
  }
  baueTeile(g,k,r) {
    const W=werkbank(g,k,r);
    this.ps=psAnzeige(W,r,...N);
    this.lcd=display(W,M,.037,.078,.059,.023,false,-Math.PI/2);
    this.lampen=LEDs.map(([nm,farbe,color],i)=>{
      this.griff(g,[.064,.016,.018],[X-.013,hoehe(i),Z+.01],()=>farbe+' · '+nm+' nm',()=>this.stecke(i));
      const licht=W.eben(new THREE.SphereGeometry(.0034,18,12),leuchten({color}),X-.002,hoehe(i),Z+.004);
      const hof=W.punkt(.044,color,X-.002,hoehe(i),Z+.01);
      return {licht,hof,leitung:W.gruppe(s=>plus(s,i))};
    });
    this.griff(g,[.035,.037,.032],[-.27,.044,.023],this.schalter.text,this.schalter.tun);
    this.aktualisiere();
  }
  aktualisiere(){
    const m=this.m=kennlinie(this.index,this.laeuft?this.volt:0);
    this.ps.zeige(this.laeuft,m.u,m.i,m.i>.01999);
    this.lcd(zahl(m.ud,3));
    this.lampen.forEach(({licht,hof,leitung},i)=>{
      leitung.visible=i===this.index;
      licht.visible=hof.visible=leitung.visible && m.licht>0 && (i!==5||this.kamera);
      hof.material.opacity=.2+m.licht*.8;licht.material.opacity=.52+.48*m.licht;
    });
    return false;
  }
  diagramm(g) {
    const hell='#d8edf8',x=f=>143+(f-3)*49,y=e=>136-e*26, p=[];
    g.fillStyle='#132232';g.fillRect(0,0,340,158);
    schrift(g,'nm      Uᴅ / V',56,14,12,hell);
    for(let j=0;j<=4;j++){g.strokeStyle='#394955';strich(g,143,y(j),328,y(j));schrift(g,j,131,y(j),10,hell);}
    for(let j=3;j<=6;j++)schrift(g,j,x(j),148,10,hell);
    schrift(g,'E / 10⁻¹⁹ J',167,14,11,hell);schrift(g,'f / 10¹⁴ Hz',299,148,10,hell);
    LEDs.forEach(([nm,,farbe],i)=>{
      const u=this.werte[i];schrift(g,nm,28,34+i*20,13,farbe);schrift(g,u==null?'–':zahl(u,3),80,34+i*20,13,hell);
      if(u!=null)p.push([2997.92458/nm,1.602176634*u,farbe]);
    });
    if(p.length>1){
      const mittel=i=>p.reduce((s,q)=>s+q[i],0)/p.length,f=mittel(0),e=mittel(1);
      const m=p.reduce((s,q)=>s+(q[0]-f)*(q[1]-e),0)/p.reduce((s,q)=>s+(q[0]-f)**2,0);
      g.save();g.beginPath();g.rect(143,25,185,112);g.clip();g.strokeStyle=hell;g.lineWidth=1.3;
      strich(g,x(3),y(e+(3-f)*m),x(6.7),y(e+(6.7-f)*m));g.restore();
    }
    for(const [f,e,c] of p){g.fillStyle=c;g.beginPath();g.arc(x(f),y(e),4,0,2*Math.PI);g.fill();}
  }
}
