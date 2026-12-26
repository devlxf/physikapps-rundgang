// LEYBOLD, Neonröhre mit horizontaler Anregungsstrecke. Die beiden
// Demonstrationsinstrumente zeigen U2/10 und das verstärkte Stromsignal UA.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild, schrift, strich, tief, quer, seiten } from './nachbau.js';
import { werkbank, front, leiste, netzstecker, leitung, stecker, buchse, drehknopf, zahl, klemm, leuchten } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten, zehner, instrument, display } from './messgeraete.js';
import { neon } from './quantenmodell.js';

const X=-.263, R=.254, A=[-.142,.036,-.205], Y=.246;
const knoepfe=[[-.078,.104], [.047,.111],[-.016,.111]];
neueMaterialien({
  neonnetz:front(960,640,'#d7dad8',[['U₂ / V',191,65,21],['U₁',204,236,30],['U₃',425,236,30],['U₂',635,214,31],
    ['FRANCK-HERTZ',492,91,36],['LEYBOLD',108,596,25],['U₂ / 10',140,488,23],['Uᴀ',810,477,26],['MAN     RAMP',133,354,17]],g=>{
    g.fillStyle='#b8bdbd';g.fillRect(313,36,607,349);g.fillRect(322,395,598,163);g.fillRect(30,36,272,522);
    for(const [x,y] of knoepfe)for(let i=0;i<21;i++){
      const a=i*.23-2.3,b=480+x*3380,h=640-(y-.007)*3500,r=x>.01?96:62;
      strich(g,b+Math.sin(a)*r,h-Math.cos(a)*r,b+Math.sin(a)*(r+8),h-Math.cos(a)*(r+8));
    }
  }),
  neonplan:front(720,680,'#e6e5df',[['K',105,64,28],['G₁',286,64,28],['G₂',476,64,28],['A',593,64,28],
    ['U₁',166,420,32],['U₂',374,420,32],['U₃',570,420,32],['LEYBOLD      ·      Ne',370,618,25]],g=>{
    g.lineWidth=5;g.strokeStyle='#282c31';g.beginPath();g.roundRect(68,92,592,184,80);g.stroke();
    for(const x of [115,286,476,593]){
      if(x===286||x===476)g.setLineDash([12,10]);
      strich(g,x,103,x,244);g.setLineDash([]);strich(g,x,244,x,494);
    }
    strich(g,115,494,593,494);strich(g,89,181,198,181);strich(g,198,158,198,204);
  }),
  neonglas:{color:'#bbd9e7',roughness:.14,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide},
  neonband:front(320,144,'#deddd9',[['LEYBOLD',160,47,37],['Ne     555 870',160,101,26]])
});
function netz(s,einzeln=false) {
  s.kasten('beige',.292,.19,.218,0,.098,-.04).kasten('alu',.285,.185,.004,0,.099,.071);
  bild(s,'neonnetz',.284,.182,0,.099,.0731);
  s.kasten('schwarz',.074,.023,.002,-.09,.154,.075);
  if(einzeln)for(const [x,y] of knoepfe)drehknopf(s,x,y,.074,x>.01?.022:.012);
  for(const [x,y] of [[-.121,.106],[-.121,.072],[-.118,.036]])drehknopf(s,x,y,.074,.007);
  for(const x of [-.079,.115])for(const [m,y] of [['rot',.057],['blau',.03]])buchse(s,m,x,y,.074);
  s.zyl('chrom',.009,.013,.043,.047,.079,tief);
  for(const v of seiten)for(const d of seiten)s.zyl('schwarz',.009,.009,v*.123,.005,-.04+d*.087);
}
function roehre(s) {
  s.kasten('beige',.212,.207,.141,0,.105,0);
  bild(s,'neonplan',.209,.202,0,.105,.071);
  for(const [i,x] of [-.071,-.042,-.014,.014,.042,.071].entries())buchse(s,i%2?'rot':'blau',x,.04,.072);
  s.zyl('chrom',.009,.009,0,.019,.075,tief);
  s.kasten('schwarz',.216,.009,.074,0,.211,.024);
  for(const v of seiten)s.kasten('schwarz',.035,.069,.076,v*.092,Y,.024).zyl('metall',.023,.022,v*.071,Y,.024,quer);
  s.zyl('neonglas',.029,.155,0,Y,.024,{...quer,n:56});
  bild(s,'neonband',.025,.034,-.064,Y,.054);
  s.zyl('metall',.012,.013,-.051,Y,.024,quer).zyl('metall',.018,.006,.056,Y,.024,quer);
  for(const x of [-.041,.046]){
    s.zyl('alu',.019,.0016,x,Y,.024,{...quer,offen:true,n:32});
    for(let i=-5;i<=5;i++)s.zyl('metall',.00023,2*Math.sqrt(.019**2-(i*.0035)**2),x,Y,.024+i*.0035,{n:5});
  }
  for(const v of seiten)s.zyl('metall',.0007,.103,0,Y+v*.019,.024,quer);
  s.rohr('schwarz',[[.101,Y,.024],[.124,Y,.007],[.122,.204,-.021],[.075,.174,-.067]],.0025);
}
function aufbau(s) {
  netz(s.ort(X,0,0));zehner(s.ort(X,.195,-.013));roehre(s.ort(0,0,0));zehner(s.ort(R,0,0));
  s.ort(0,0,0);leiste(s,A[0],A[2],.235);
  leitung(s,'schwarz',[[X,.074,-.15],[X,.043,-.19]],[[X,.02,-.23],[-.205,.02,-.245]],netzstecker(s,A[0],A[2]),.003);
  for(const [m,x,y,d] of [['blau',-.084,.03,.189],['rot',-.051,.057,.16]]){
    leitung(s,m,stecker(s,m,X-.079,y,.078),[[X+x-.03,.016,d],[X+x-.046,.077,d+.02],[X+x-.048,.167,.145]],stecker(s,m,X+x,.215,.056));
    leitung(s,m,stecker(s,m,X+.115,y,.078),[[-.074,.009,d],[.105,.005,d+.036]],stecker(s,m,R+x,.02,.067));
  }
  leitung(s,'hellgrau',stecker(s,'hellgrau',X+.043,.047,.086,0,.008),[[X+.063,.005,.235],[-.116,.005,.268],[-.021,.006,.206]],stecker(s,'hellgrau',0,.019,.08,0,.008),.0041);
}
Object.assign(MODELLE,{fhnetz:{baue:s=>netz(s,true)},fhneon:{baue:roehre},fhaufbau:{baue:aufbau,schatten:[.2]}});
export class FranckHertz extends Messplatz {
  titel='Franck-Hertz · Neon';
  wissen='<li>Links zeigt das Zeigerinstrument ein Zehntel der Beschleunigungsspannung U₂. Rechts misst es die Ausgangsspannung Uᴀ des Stromverstärkers als Maß für den Auffängerstrom.</li><li>Starte die Rampe oder stelle U₂ von Hand ein. Klicke in die Kurve, um ein Maximum genauer zu untersuchen. Welchen Spannungsabstand haben benachbarte Maxima?</li><li>Bei unelastischen Stößen regen Elektronen Neonatome an. Beobachte die rötlichen Leuchtzonen zwischen den Gittern. Wie ändern sie sich bei höherer Spannung?</li><li>Die Kurve und die Leuchtschichten folgen einem vereinfachten Modell. U₁ regelt den Elektronenstrom, U₃ beeinflusst, welche Elektronen den Auffänger erreichen.</li>';
  constructor(app){
    super();
    const teil=t=>['fhnetz','fhneon'].includes(t.modell);
    this.richteEin(app,{name:'Franck-Hertz-Versuch mit Neon',kurz:'Franck-Hertz-Versuch',modell:'fhaufbau',
      mass:[.93,.48,.56],leiste:A,teile:teil,einzeln:teil,stamm:['A316',2.86,22.55]});
    this.t.u=this.einzeln[0].u;
    this.beginne();
    this.rampe=knopf(()=>this.auto?'Rampe anhalten':'Rampe starten',()=>{
      if(!this.auto&&this.u2>=80)this.u2=0;
      this.auto=!this.auto;
    },true,()=>!this.laeuft);
    this.felder=[
      {art:'bild',name:'Verstärkerausgang über Beschleunigungsspannung',b:340,h:168,zeichne:g=>this.kurve(g),klick:x=>this.stelle(1,klemm(Math.round((x-34)/3.62*10)/10,0,80))},
      tasten(this.rampe,knopf('Zurücksetzen',()=>{this.beginne();this.app.geraeteplatz.passe();})),
      this.regler('U_2 · Beschleunigung','u2',0,80,.1,'V',1,v=>this.stelle(1,v)),
      this.regler('U_1 · Saugspannung','u1',0,5,.01,'V',2,v=>this.stelle(0,v)),
      this.regler('U_3 · Gegenspannung','u3',0,18,.01,'V',2,v=>this.stelle(2,v)),
      tasten(knopf(()=>this.lupe?'Gesamtaufbau':'Röhre vergrößern',()=>this.umsicht()),this.schalter)
    ];
  }
  beginne(){this.u1=1.5;this.u2=0;this.u3=5;this.messung=[];this.auto=false;this.an=true;this.lupe=false;}
  stelle(i,v){
    if(i===1)this.auto=false;else this.messung=[];
    this[['u1','u2','u3'][i]]=v;
  }
  umsicht(){this.lupe=!this.lupe;this.app.geraeteplatz.passe();}
  blick(){return this.lupe?{mitte:this.welt(0,Y,.03),w:this.t.ort.g,a:.04,b:.16,breite:.29,hoch:.21,von:.18,bis:2.2}
    :{mitte:this.welt(-.016,.194,0),w:this.t.ort.g,a:.05,b:.38,breite:1.04,hoch:.715,von:.27,bis:2.4};}
  tipp(){
    if(!this.laeuft)return 'Prüfe Netzschalter und Deckenterminal.';
    if(this.ua>=9.99)return 'Verstärker am Anschlag. Verringere U₁.';
    return this.auto?'Beobachte den rechten Zeiger. Wann wird der Auffängerstrom kleiner?':'Vergleiche die Abstände der Maxima mit dem Auftreten neuer Leuchtschichten.';
  }
  baueTeile(g,k,r) {
    const W=werkbank(g,k,r);
    this.links=instrument(W,X,.195,-.013);this.rechts=instrument(W,R,0,0);
    this.lcd=display(W,X-.09,.154,.0762,.072,.022,true);
    this.dreh=knoepfe.map(([x,y],i)=>{
      const max=[5,80,18][i],k='u'+(i+1);
      this.griff(g,[.042,.045,.045],[X+x,y,.076],()=>'U'+(i+1)+' erhöhen',()=>this.stelle(i,this[k]>=max?0:Math.min(max,this[k]+[.1,1,.5][i])));
      return W.gruppe(s=>drehknopf(s,0,0,0,x>.01?.022:.012),X+x,y,.074);
    });
    this.griff(g,[.22,.082,.08],[0,Y,.025],()=>'Ansicht wechseln',()=>this.umsicht());
    this.zonen=Array.from({length:4},()=>{
      const band=W.eben(new THREE.SphereGeometry(1,24,16).scale(.0037,.016,.016),leuchten({color:0xff6a20}),0,Y,.024);
      const hof=W.punkt(.048,0xff4915,0,Y,.029);
      return {band,hof};
    });
    this.glut=W.punkt(.022,0xff8024,-.046,Y,.04);
    this.aktualisiere(0);
  }
  aktualisiere(dt) {
    if(this.laeuft && this.auto){
      const vorher=this.u2;this.u2=Math.min(80,vorher+dt*5);
      for(let j=Math.ceil(vorher*4);j<=this.u2*4;j++)this.messung[j]=neon(this.u1,j/4,this.u3).ua;
      if(this.u2>=80)this.auto=false;
    }
    const {ua,zonen}=neon(this.laeuft?this.u1:0,this.u2,this.u3);this.ua=ua;
    if(this.laeuft)this.messung[Math.round(this.u2*4)]=ua;
    this.links(this.laeuft?this.u2/10:0);this.rechts(ua);this.lcd(this.laeuft?zahl(this.u2,1):'');
    this.glut.visible=this.laeuft;
    this.dreh.forEach((rad,i)=>rad.rotation.z=2.3-4.6*[this.u1/5,this.u2/80,this.u3/18][i]);
    this.zonen.forEach(({band,hof},i)=>{
      const q=zonen[i];band.visible=hof.visible=!!q;
      if(q){band.position.x=hof.position.x=-.041+.087*q.x;band.material.opacity=q.licht;hof.material.opacity=q.licht*.64;}
    });
    return this.auto&&this.laeuft;
  }
  kurve(g) {
    const x=u=>34+3.62*u,y=v=>138-11.9*v,c='#c3d6e1';
    g.fillStyle='#132232';g.fillRect(0,0,340,168);g.lineWidth=1;g.strokeStyle='#395166';
    for(let v=0;v<=10;v+=2){strich(g,x(0),y(v),x(80),y(v));schrift(g,v,19,y(v),11,c);}
    for(let u=0;u<=80;u+=10){strich(g,x(u),y(0),x(u),y(10));schrift(g,u,x(u),151,11,c);}
    schrift(g,'Uᴀ / V',38,9,11,c);schrift(g,'U₂ / V',303,9,11,c);
    g.strokeStyle='#61edc6';g.lineWidth=2;g.fillStyle='#61edc6';
    this.messung.forEach((v,j)=>{
      const alt=this.messung[j-1];if(alt!=null)strich(g,x((j-1)/4),y(alt),x(j/4),y(v));
      else g.fillRect(x(j/4)-1.5,y(v)-1.5,3,3);
    });
    if(!this.laeuft)return;
    const a=x(this.u2);g.strokeStyle='#ffcb6b';g.lineWidth=1;strich(g,a,19,a,138);
    g.fillStyle='#ffcb6b';g.beginPath();g.arc(a,y(this.ua),3,0,2*Math.PI);g.fill();
    schrift(g,zahl(this.u2,1)+' V    ·    '+zahl(this.ua,2)+' V',172,9,12,'#ffcb6b');
  }
}
