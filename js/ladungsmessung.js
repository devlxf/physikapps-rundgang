import { MODELLE } from './modelle.js';
import { rundkasten } from './moebel.js';
import { neueMaterialien } from './material.js';
import { bild, schrift, strich, tief, quer, reihe, seiten } from './nachbau.js';
import { hv25, HV25, hvAnzeige } from './laborgeraete.js';
import { kondplatte, plattenfuss } from './oberschrankgeraete.js';
import { werkbank, front, buchse, drehknopf, leiste, netzstecker, leitung, stecker } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten, zehner, instrument } from './messgeraete.js';
import { datenblatt } from './elektrostatik.js';

// D verschiebt Verstärker, Voltmeter und Becher nach links, damit rechts der Kondensator Platz hat (Mitte K, Spannungsquelle bei H)
const D=-.24, X=-.253+D, Z=.053, B=.258+D, A=[-.15+D,.036,-.207], K=.262, H=[.495,.02], KY=.17, KR=.1, ZL=.07;
const LOEFFEL=.05*.043, klemm=(v,a,b)=>Math.min(b,Math.max(a,v));
// Ladung, die der Löffel an einer Platte aufnimmt, in nC: Er deckt ein Stück der Platte ab, U in kV, d in cm
export const loeffelladung=(U,d)=>8.854e-12*LOEFFEL*(U*1000)/(d/100)*1e9;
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
  zehner(s.ort(D,0,0));
  MODELLE.faradaybecher.baue(s.ort(B,0,.07));
  s.ort(0,0,0);leiste(s,A[0],A[2],.235);
  leitung(s,'schwarz',[[X,.067,Z+MV.hinten+.004],[X,.056,-.196]],[[X,.022,-.235],[-.18+D,.032,-.25]],netzstecker(s,A[0],A[2]),.003);
  leitung(s,'schwarz',[[H[0]+.04,.04,H[1]-HV25.t],[H[0]+.04,.03,H[1]-HV25.t-.02]],[[.2,.005,-.262],[-.2,.005,-.268]],netzstecker(s,A[0]+.066,A[2]),.003);hv25(s,...H);
  s.zyl('chrom',.006,.028,B-.014,.126,.07,quer).zyl('schwarz',.005,.028,B-.04,.126,.07,quer);
  leitung(s,'schwarz',koaxstecker(s,X+MV.iq[0],MV.iq[1],Z),
    [[-.352+D,.005,.215],[-.273+D,.004,.272],[.061+D,.004,.25],[.159+D,.062,.141]],[[B-.052,.126,.07],[B-.081,.117,.072]],.0033);
}
Object.assign(MODELLE,{zehner:{baue:s=>zehner(s,true)},ladungsverstaerker:{baue:s=>messverstaerker(s.ort(0,0,.115))},ladungsmessung:{baue:messung,schatten:[.18]}});

export class Ladungsmessung extends Messplatz {
  titel='Ladung messen';
  wissen='<li>Rechts steht ein Plattenkondensator an der Hochspannungsquelle. Fasse den Löffel am roten Griff an und berühre damit eine Platte. Er nimmt eine kleine Portion Ladung mit.</li><li>Trag die Portion zum Becher. Vergleiche den Zeiger beim Eintauchen, beim Herausziehen und nach dem Berühren der Innenwand.</li><li>Am Verstärker ist die Ladung je Volt angegeben. Bei negativem Ausschlag die Leitungen am Voltmeter tauschen.</li><li>Wie hängt die Portion von der Spannung und vom Plattenabstand ab? Das Modell nimmt ein gleichmäßiges Feld und vollständige Übertragung bei Kontakt an. Die Nulltaste entlädt den Becher.</li>';
  constructor(app) {
    super();
    const teil=t=>['faradaybecher','ladungsverstaerker','zehner'].includes(t.modell);
    const schaufel=t=>t.modell==='ladungsschaufel' && t.n.endsWith('1');
    this.richteEin(app,{name:'Ladungsmessung mit Faradaybecher',kurz:'Ladungsversuch',modell:'ladungsmessung',
      leiste:A,mass:[1.2,.44,.6],teile:t=>teil(t)||t.modell==='ladungsschaufel',einzeln:t=>teil(t)||schaufel(t)});
    for(const t of this.einzeln) if(t.modell==='faradaybecher')datenblatt(t,['Faradaybecher','Isolierter Metallbecher mit Kontakt zum Messverstärker.','V öffnet den Aufbau mit Ladungsschaufel, Messverstärker und Zeigerinstrument.','ladung']);
    this.beginne();
    const tief=()=>this.ort[1]<.33&&Math.abs(this.ort[0]-B)<.04;
    this.eintauchen=knopf(()=>tief()?'Löffel herausziehen':'In den Becher tauchen',()=>this.fahre(tief()?[[B,.46]]:[...this.hoch(),[B,.46],[B,.3]]),true);
    this.kontakt=knopf('Wand berühren',()=>this.fahre([[B+.036,.3],[B,.3]]),false,()=>!tief());
    this.null=knopf('Nulltaste',()=>{this.q=0;this.portionen=0;});
    const laden=v=>()=>this.fahre([...this.hoch(),[K,.46],[K,.29],[K+v*.06,.29],[K,.29],[K,.46]]);
    this.felder=[
      tasten(knopf(()=>this.nah?'Gesamtaufbau':'Löffel ansehen',()=>{this.nah=!this.nah;this.app.geraeteplatz.passe();})),
      this.regler('Spannung am Kondensator','U',0,10,.5,'kV',1),this.regler('Plattenabstand','d',4,10,1,'cm'),
      tasten(knopf('Pluspol berühren',laden(1)),knopf('Minuspol berühren',laden(-1))),
      tasten(this.eintauchen,this.kontakt),
      this.wahl('Messbereich · nC je Volt','bereich',['1','10','100','1000']),
      tasten(knopf('Umpolen',()=>{this.pol*=-1;}),this.null,this.schalter),
      {art:'werte',liste:[['Löffel',()=>this.probe>0?'positiv geladen':this.probe<0?'negativ geladen':'ungeladen'],['Portionen im Becher',()=>String(this.portionen)],['Voltmeter',()=>this.pol>0?'normal':'umgepolt']]}
    ];
  }
  beginne(){this.an=true;this.nah=false;this.q=this.probe=this.anzeige=this.bereich=this.portionen=0;this.pol=1;this.U=5;this.d=5;this.ort=[B+.12,.46];this.wege=[];this.kleben=0;}
  hoch(){return [[this.ort[0],.46]];}
  fahre(wege){this.wege=wege;this.app.unruhe(3000);}
  // Bewegt den Löffel ein kleines Stück. Becherwand und Platten halten ihn auf, dabei fließt Ladung.
  rueck(x,y){
    const [a,b]=this.ort,h=this.d/200;x=klemm(x,B-.16,K+.16);y=klemm(y,.27,.6);
    if(b<.43&&Math.abs(a-B)<.0365){
      x=klemm(x,B-.036,B+.036);y=Math.max(y,.29);
      if(Math.abs(x-B)>.0355&&y<.4&&this.probe){this.q+=this.probe;this.probe=0;this.portionen++;}
    }else if(b<.4&&Math.abs(a-K)<h){
      x=klemm(x,K-h+.0016,K+h-.0016);
      if(Math.abs(x-K)>h-.003&&y<.38)this.probe=this.an?Math.sign(x-K)*loeffelladung(this.U,this.d):0;
    }else y=Math.max(y,Math.abs(x-B)<.034?.29:Math.abs(x-B)<.065?.436:Math.abs(x-K)<h-.004?.27:Math.abs(x-K)<h+.1?.405:.27);
    this.ort=[x,y];
  }
  zu(x,y){const [a,b]=this.ort,n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/.008));for(let i=1;i<=n;i++)this.rueck(a+(x-a)*i/n,b+(y-b)*i/n);}
  blick(){return this.nah?{mitte:this.welt(.13,.25,.05),w:this.t.ort.g,a:.02,b:.22,breite:.62,hoch:.46,von:.25,bis:2.1}:{mitte:this.welt(-.02,.2,0),w:this.t.ort.g,a:.09,b:.42,breite:1.32,hoch:.72,von:.37,bis:2.1};}
  tipp(){
    if(!this.laeuft)return 'Prüfe Stromversorgung und Netzschalter.';
    if(this.u<0)return 'Der Zeiger liegt am linken Anschlag. Pole das Voltmeter um.';
    if(this.u>10)return 'Der Zeiger steht am Anschlag. Wähle mehr nC je Volt.';
    if(this.ort[1]<.4&&Math.abs(this.ort[0]-B)<.04)return this.probe?'Berühre mit dem Löffel die Innenwand oder zieh ihn ohne Berührung heraus. Vergleiche die Ausschläge.':'Zieh den Löffel heraus und hole die nächste Portion.';
    return this.probe?'Trag den Löffel zum Becher und tauche ihn ein.':'Fasse den Löffel am roten Griff und berühre damit eine Platte des Kondensators.';
  }
  baueTeile(g,k,r) {
    const W=werkbank(g,k,r);
    this.zeige=instrument(W,D,0,0);
    this.rad=W.gruppe(s=>drehknopf(s,0,0,0,.019),X+MV.knopf[0],MV.knopf[1],Z);
    this.schaufel=W.gruppe(s=>MODELLE.ladungsschaufel.baue(s));
    this.schaufel.rotation.z=Math.PI/2;
    const vz=(s,x,y,z,v,l=.007)=>{s.kasten(v>0?'rot':'blau',.0012,l*.26,l,x,y,z);if(v>0)s.kasten('rot',.0012,l,l*.26,x,y,z);};
    this.portion=[1,-1].map(v=>W.gruppe(s=>{for(const i of seiten)for(const j of [-1,0,1])for(const w of seiten)vz(s,-.1+i*.012,.006+w*.0016,j*.0125,v,.009);},0,0,0,this.schaufel));
    for(const q of this.portion)for(const c of q.children)c.renderOrder=2;
    this.platten=seiten.map(v=>W.gruppe(s=>plattenfuss(s,KY-.012),v*.036,0,ZL));
    this.scheiben=seiten.map(v=>{const q=W.gruppe(s=>kondplatte(s,KR),0,KY,ZL);q.rotation.y=v>0?Math.PI:0;return q;});
    this.zeichen=seiten.map(v=>reihe(10).map(i=>W.gruppe(s=>{const w=i*2.4,r=.026+.0062*i;vz(s,0,KY+r*Math.sin(w),ZL+r*Math.cos(w),v,.013);},0,0,0)));
    this.hv=hvAnzeige(W,...H);this.kabel2={};
    this.legeKabel=(name,m,...p)=>{const k=p.flat().map(v=>v.toFixed(3)).join();if(this.kabel2[name]?.k===k)return;if(this.kabel2[name])W.entferne(this.kabel2[name].g);this.kabel2[name]={k,g:W.gruppe(s=>leitung(s,m,[p[0]],p.slice(1,-1),[p[p.length-1]],.0023))};};
    this.ziehgriff(this.schaufel,[.24,.06,.075],[0,.006,0],()=>'Löffel anfassen und bewegen',{beginn:()=>{this.wege=[];return [...this.ort];},zieh:(_,[x,y],[a,b])=>this.zu(a+x,b+y)});
    this.kontrolllicht=W.punkt(.026,0xff301a,X+MV.schalter[0],MV.schalter[1]+.007,Z+.009);
    this.messleitungen=[1,-1].map(pol=>W.gruppe(s=>{
      for(const [m,y,x,d] of [['blau',MV.blau[1],-.084,.178],['rot',MV.rot[1],-.051,.15]]){
        leitung(s,m,stecker(s,m,X+MV.rot[0],y,Z+.005),[[-.15+D,.004,d]],stecker(s,m,(pol>0?x:-.135-x)+D,.02,.071));
      }
    }));
    for(const [x,y,z,b,h] of [[B,.2,.07,.1,.15],[X+MV.null_[0],MV.null_[1],Z,.022,.023],[X+MV.schalter[0],MV.schalter[1],Z,.024,.036],[X,MV.knopf[1],Z,.05,.05]]){
      const f=x===B?this.eintauchen:x===X?knopf('Messbereich wechseln',()=>this.bereich=(this.bereich+1)%4):y>.1?this.schalter:this.null;
      this.griff(g,[b,h,.075],[x,y,z],f.text,f.tun);
    }
    this.aktualisiere(0);
  }
  aktualisiere(dt) {
    for(let rest=dt*.55;rest>0&&this.wege.length;){ // selbst gefahrener Weg
      const [x,y]=this.wege[0],[a,b]=this.ort,l=Math.hypot(x-a,y-b),n=Math.min(rest,l);if(l>1e-6)this.zu(a+(x-a)*n/l,b+(y-b)*n/l);rest-=Math.max(n,1e-4);
      const m=Math.hypot(this.ort[0]-a,this.ort[1]-b);if(l-n<1e-6||m<n*.2)this.wege.shift();
    }
    const [sx,sy]=this.ort,f=Math.abs(sx-B)<.042?klemm((.43-sy)/.13,0,1):0,h=this.d/200;
    this.schaufel.position.set(sx,sy,ZL);this.portion[0].visible=this.probe>0;this.portion[1].visible=this.probe<0;
    seiten.forEach((v,i)=>{this.platten[i].position.x=K+v*(h+.04);this.scheiben[i].position.x=K+v*h;const n=Math.round(this.an?this.U:0);this.zeichen[i].forEach((q,j)=>{q.visible=j<n;q.position.x=K+v*(h-.0032);});});
    this.hv.zeige(this.an,this.U);const zk=ZL+.016,xr=K+h+.04,xl=K-h-.04;
    this.legeKabel('plus','rot',[H[0]+HV25.plus[0],HV25.plus[1],H[1]+.022],[H[0]+HV25.plus[0]+.004,HV25.plus[1]-.03,H[1]+.07],[H[0]-.02,.004,H[1]+.17],[xr+.045,.03,zk+.08],[xr+.004,KY-.016,zk+.006]);
    this.legeKabel('minus','blau',[H[0]+HV25.minus[0],HV25.minus[1],H[1]+.022],[H[0]+HV25.minus[0]-.004,HV25.minus[1]-.03,H[1]+.08],[K+.08,.004,ZL+.2],[xl-.02,.006,ZL+.17],[xl-.012,.07,zk+.05],[xl,KY-.016,zk+.006]);
    this.rad.rotation.z=-(120-30*this.bereich)*Math.PI/180;this.kontrolllicht.visible=this.laeuft;
    this.messleitungen[0].visible=this.pol>0;this.messleitungen[1].visible=this.pol<0;
    this.u=this.laeuft?this.pol*(this.q+this.probe*klemm((f-.34)/.6,0,1))/10**this.bereich:0;
    const ziel=klemm(this.u,0,10);this.anzeige+=(ziel-this.anzeige)*(1-Math.exp(-dt*12));this.zeige(this.anzeige);
    return Math.abs(this.anzeige-ziel)>.001 || !!this.wege.length;
  }
}
