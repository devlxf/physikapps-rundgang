import { MODELLE } from './modelle.js';
import { rundkasten } from './moebel.js';
import { neueMaterialien } from './material.js';
import { bild, schrift, strich, tief, quer } from './nachbau.js';
import { werkbank, front, buchse, drehknopf, leiste, netzstecker, leitung, stecker } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { datenblatt } from './elektrostatik.js';

const X=-.253, Z=.053, B=.258, A=[-.15,.036,-.207];
// I-Messverstärker D 532 00 nach dem Foto aus dem Unterricht. Ursprung unten in der Mitte der Frontplatte, das Gehäuse reicht nach -z
export const MV={knopf:[0,.104],iq:[-.062,.066],u:[-.062,.088],null_:[-.04,.068],offset:[.062,.088],rot:[.062,.066],blau:[.062,.045],schalter:[-.077,.178],hinten:-.23};
const px=x=>(x+.092)*4000,py=y=>(.206-y)*4000;
neueMaterialien({
  mvbeige:{color:'#d5d2c5',roughness:.55},
  messfront:front(736,776,'#a3a9ab',[],(g,b,h)=>{
    g.fillStyle='#d9d6ca';g.fillRect(0,h-112,b,112);const X=px(0),Y=py(MV.knopf[1]),bogen=(r,d,von,bis)=>{g.strokeStyle='#e4e1d6';g.lineWidth=d;g.beginPath();g.arc(X,Y,r,(von-90)*Math.PI/180,(bis-90)*Math.PI/180);g.stroke();};
    bogen(128,36,-190,-5);bogen(89,34,-170,-5);bogen(114,34,8,136);const T=(t,w,r,q=19,d=600)=>schrift(g,t,X+r*Math.sin(w*Math.PI/180),Y-r*Math.cos(w*Math.PI/180),q,'#1d2022',d);
    ['10⁻⁶','10⁻⁷','10⁻⁸','10⁻⁹','10⁻¹⁰','10⁻¹¹'].forEach((s,i)=>T(s,-30-30*i,128,18));['10²','10¹','10⁰','10⁻¹','10⁻²'].forEach((s,i)=>T(s,-45-30*i,89,17));['10⁻⁶','10⁻⁷','10⁻⁸','10⁻⁹'].forEach((s,i)=>T(s,30+30*i,114,18));T('A',-11,128,25);T('V',-14,89,25);T('C',14,114,25);T('0',1.5,122,20);
    g.fillStyle='#1d2022';for(const [w,r] of [...[0,1,2,3,4,5].map(i=>[-30-30*i,107]),...[0,1,2,3].map(i=>[30+30*i,92])]){g.beginPath();g.arc(X+r*Math.sin(w*Math.PI/180),Y-r*Math.cos(w*Math.PI/180),3.4,0,7);g.fill();}
    g.strokeStyle='#1d2022';g.lineWidth=3.4;const y1=py(.081),y2=py(.052),xa=px(MV.iq[0]),xe=px(MV.rot[0]),ym=(y1+y2)/2-12;strich(g,xa,y1,px(-.004),y1);strich(g,xa,y2,xe,y2);strich(g,px(-.026),y1,px(-.026),y1+22);strich(g,px(-.026),y1+22,px(-.03),y1+48);strich(g,px(-.026),y1+52,px(-.026),y2+22);strich(g,px(-.026)-12,y2+22,px(-.026)+12,y2+22);
    g.setLineDash([5,5]);strich(g,px(-.034),y1+36,px(-.028),y1+36);g.setLineDash([]);g.beginPath();g.moveTo(px(-.004),y1-10);g.lineTo(px(-.004),y2-18);g.lineTo(px(.026),ym);g.closePath();g.stroke();strich(g,px(.026),ym,xe,ym);schrift(g,'10ⁿ → 1 V',px(.0075),ym,16,'#1d2022',600);
    schrift(g,'U',px(-.08),py(MV.u[1]),24,'#1d2022',600);schrift(g,'I, Q',px(-.081),py(MV.iq[1]),24,'#1d2022',600);schrift(g,'OFFSET',px(.062),py(.107),16,'#1d2022',600);g.beginPath();g.arc(px(.062),py(.088),54,Math.PI*.8,Math.PI*2.2);g.stroke();schrift(g,'−10 … 10 V',px(.062),py(.029),17,'#1d2022',600);
    schrift(g,'532 00',b-24,h-52,18,'#1d2022',600,'right');schrift(g,'I-MESSVERSTÄRKER D',b-24,h-28,18,'#1d2022',600,'right');
  })
});
const bnc=(s,x,y)=>s.zyl('chrom',.0068,.012,x,y,.007,tief).zyl('metall',.0082,.003,x,y,.0025,tief).zyl('schwarz',.0045,.0125,x,y,.007,tief);
export function messverstaerker(s,fest=false) {
  s.dazu('mvbeige',rundkasten(.2,.202,.225,.008),0,.107,-.1145).kasten('mvbeige',.184,.194,.002,0,.109,-.0012);bild(s,'messfront',.184,.194,0,.109,.0002);for(const v of [-1,1])for(const z of [-.03,-.2])s.zyl('schwarz',.009,.007,v*.08,.0035,z,{n:16});
  const [x,y]=MV.schalter;s.kasten('schwarz',.016,.031,.006,x,y,.003).kasten('rot',.009,.008,.002,x,y+.007,.0066);
  s.zyl('schwarz',.0055,.011,...MV.null_,.0055,tief);bnc(s,...MV.u);bnc(s,...MV.iq);s.zyl('schwarz',.0095,.013,...MV.offset,.0065,{...tief,n:24}).kasten('papier',.0014,.007,.0006,MV.offset[0],MV.offset[1]+.0045,.0132);
  s.kasten('schwarz',.026,.004,.09,0,.2085,-.11);s.rohr('schwarz',[[0,.206,-.158],[0,.226,-.146],[0,.229,-.108],[0,.226,-.07],[0,.206,-.058]],.0085,12);
  for(let i=0;i<14;i++)for(const v of [-1,1])s.kasten('anthrazit',.0008,.003,.05,v*.1002,.06+i*.009,-.16);
  buchse(s,'rot',...MV.rot,0);buchse(s,'blau',...MV.blau,0);
  if(!fest)drehknopf(s,...MV.knopf,0,.0165);
}
export const koaxstecker=(s,x,y,z)=>{s.zyl('chrom',.0074,.018,x,y,z+.018,tief).zyl('schwarz',.0052,.03,x,y,z+.04,{...tief,r2:.0036});return [[x,y,z+.054],[x,y-.006,z+.075]];}; // steckt in der BNC-Buchse
function messung(s) {
  messverstaerker(s.ort(X,0,Z),true);
  zehner(s.ort(0,0,0));
  MODELLE.faradaybecher.baue(s.ort(B,0,.07));
  s.ort(0,0,0);leiste(s,A[0],A[2],.235);
  leitung(s,'schwarz',[[X,.067,Z+MV.hinten+.004],[X,.056,-.196]],[[X,.022,-.235],[-.18,.032,-.25]],netzstecker(s,A[0],A[2]),.003);
  s.zyl('chrom',.006,.028,B-.014,.126,.07,quer).zyl('schwarz',.005,.028,B-.04,.126,.07,quer);
  leitung(s,'schwarz',koaxstecker(s,X+MV.iq[0],MV.iq[1],Z),
    [[-.352,.005,.215],[-.273,.004,.272],[.061,.004,.25],[.159,.062,.141]],[[B-.052,.126,.07],[B-.081,.117,.072]],.0033);
}
Object.assign(MODELLE,{zehner:{baue:s=>zehner(s,true)},ladungsverstaerker:{baue:s=>messverstaerker(s.ort(0,0,.115))},ladungsmessung:{baue:messung,schatten:[.18]}});

export class Ladungsmessung extends Messplatz {
  titel='Ladung messen';
  wissen='<li>Messverstärker und Becher sind über ein abgeschirmtes Koaxialkabel verbunden. Wähle eine positive oder negative Ladungsprobe.</li><li>Vergleiche den Zeiger beim Eintauchen und Herausziehen. Berühre anschließend die Innenwand und ziehe die Schaufel wieder heraus.</li><li>Am Verstärker ist die Ladung je Volt angegeben. Wie viel Ladung ist im Becher geblieben? Bei negativem Ausschlag die Leitungen am Voltmeter tauschen.</li><li>Das Modell nimmt vollständige Ladungsübertragung bei Kontakt an. Die Nulltaste entlädt den Becher.</li>';
  constructor(app) {
    super();
    const teil=t=>['faradaybecher','ladungsverstaerker','zehner'].includes(t.modell);
    const schaufel=t=>t.modell==='ladungsschaufel' && t.n.endsWith('1');
    this.richteEin(app,{name:'Ladungsmessung mit Faradaybecher',kurz:'Ladungsversuch',modell:'ladungsmessung',
      leiste:A,mass:[.79,.44,.55],teile:t=>teil(t)||t.modell==='ladungsschaufel',einzeln:t=>teil(t)||schaufel(t)});
    for(const t of this.einzeln) if(t.modell==='faradaybecher')datenblatt(t,['Faradaybecher','Isolierter Metallbecher mit Kontakt zum Messverstärker.','V öffnet den Aufbau mit Ladungsschaufel, Messverstärker und Zeigerinstrument.','ladung']);
    this.beginne();
    this.eintauchen=knopf(()=>this.innenraum?'Herausziehen':'Eintauchen',()=>{this.innenraum=!this.innenraum;},true);
    this.kontakt=knopf('Wand berühren',()=>{this.q+=this.probe;this.probe=0;this.beruehrt=.5;},false,()=>this.tiefe<.99||!this.probe);
    this.null=knopf('Nulltaste',()=>{this.q=0;});
    this.felder=[
      this.wahl('Ladung je Probe','menge',['2 nC','5 nC','20 nC']),
      tasten(...[1,-1].map(v=>knopf(v>0?'Positiv laden':'Negativ laden',()=>{this.probe=v*[2,5,20][this.menge];},false,()=>this.tiefe>0||this.innenraum))),
      tasten(this.eintauchen,this.kontakt),
      this.wahl('Messbereich · nC je Volt','bereich',['1','10','100','1000']),
      tasten(knopf('Umpolen',()=>{this.pol*=-1;}),this.null,this.schalter),
      {art:'werte',liste:[['Schaufel',()=>this.probe>0?'positiv':this.probe<0?'negativ':'neutral'],['Voltmeter',()=>this.pol>0?'normal':'umgepolt']]}
    ];
  }
  beginne(){this.an=true;this.q=this.probe=this.anzeige=this.tiefe=this.bereich=this.beruehrt=0;this.menge=this.pol=1;this.innenraum=false;}
  blick(){return {mitte:this.welt(-.016,.164,0),w:this.t.ort.g,a:.09,b:.48,breite:.97,hoch:.66,von:.37,bis:2.1};}
  tipp(){
    if(!this.laeuft)return 'Prüfe Stromversorgung und Netzschalter.';
    if(this.u<0)return 'Der Zeiger liegt am linken Anschlag. Pole das Voltmeter um.';
    if(this.u>10)return 'Der Zeiger steht am Anschlag. Wähle mehr nC je Volt.';
    if(this.innenraum)return 'Ziehe die Schaufel mit oder ohne Berührung heraus. Vergleiche die Ausschläge.';
    return this.probe?'Tauche die Schaufel in den Becher.':'Lade die Schaufel und tauche sie in den Becher. Wiederhole die Messung mit mehreren Proben.';
  }
  baueTeile(g,k,r) {
    const W=werkbank(g,k,r);
    this.zeige=instrument(W,0,0,0);
    this.rad=W.gruppe(s=>drehknopf(s,0,0,0,.019),X+MV.knopf[0],MV.knopf[1],Z);
    this.schaufel=W.gruppe(s=>MODELLE.ladungsschaufel.baue(s));
    this.schaufel.rotation.z=Math.PI/2;
    this.kontrolllicht=W.punkt(.026,0xff301a,X+MV.schalter[0],MV.schalter[1]+.007,Z+.009);
    this.messleitungen=[1,-1].map(pol=>W.gruppe(s=>{
      for(const [m,y,x,d] of [['blau',MV.blau[1],-.084,.178],['rot',MV.rot[1],-.051,.15]]){
        leitung(s,m,stecker(s,m,X+MV.rot[0],y,Z+.005),[[-.15,.004,d]],stecker(s,m,pol>0?x:-.135-x,.02,.071));
      }
    }));
    for(const [x,y,z,b,h] of [[B,.23,.07,.1,.18],[X+MV.null_[0],MV.null_[1],Z,.022,.023],[X+MV.schalter[0],MV.schalter[1],Z,.024,.036],[X,MV.knopf[1],Z,.05,.05]]){
      const f=x===B?this.eintauchen:x===X?knopf('Messbereich wechseln',()=>this.bereich=(this.bereich+1)%4):y>.1?this.schalter:this.null;
      this.griff(g,[b,h,.075],[x,y,z],f.text,f.tun);
    }
    this.aktualisiere(0);
  }
  aktualisiere(dt) {
    this.beruehrt=Math.max(0,this.beruehrt-dt);
    this.tiefe=Math.min(1,Math.max(0,this.tiefe+dt*(this.innenraum?1.8:-1.8)));
    const f=this.tiefe;
    // Beim Einführen zuerst über der Öffnung zentrieren, dann senkrecht absenken.
    const absenkung=Math.max(0,(f-.25)/.75);
    this.schaufel.position.set(B+.071*Math.max(0,1-4*f)+Math.min(.034,this.beruehrt*.15),.43-absenkung*.13,.07);
    this.rad.rotation.z=-(120-30*this.bereich)*Math.PI/180;this.kontrolllicht.visible=this.laeuft;
    this.messleitungen[0].visible=this.pol>0;this.messleitungen[1].visible=this.pol<0;
    this.u=this.laeuft?this.pol*(this.q+this.probe*Math.min(1,Math.max(0,(f-.34)/.6)))/10**this.bereich:0;
    const ziel=Math.min(10,Math.max(0,this.u));this.anzeige+=(ziel-this.anzeige)*(1-Math.exp(-dt*12));this.zeige(this.anzeige);
    return Math.abs(this.anzeige-ziel)>.001 || !!this.beruehrt || f!==Number(this.innenraum);
  }
}
