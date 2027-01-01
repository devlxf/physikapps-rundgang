// Aufbau nach den beiden Fotos aus Versuch 063/02, Variante mit zwei Glimmlampen.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { INFLUENZ, kugel, quer, seiten, schrift } from './nachbau.js';
import { Aufbau, werkbank, zahl, leitung, leuchten } from './versuchsaufbau.js';
import { bestueckeMechanik } from './mechanikkasten.js';
import { bestueckeKisten, fach, gestell, platte, voltmeter, winkel, schalter, hebel } from './elektrostatik.js';
import { GERAEUSCH } from './ton.js';
import { Ladung } from './ladung.js';
import { ZUBEHOER } from './wimshurstzubehoer.js';

const X=-.205, Z=-.115, V=.238, W=-.146, L=.267, H=.211, S=-.365, D=.084;
function aufbau(s) {
  MODELLE.influenz.baue(s.ort(X,0,Z),2);
  s.ort(0,0,0).kasten('anthrazit',.31,.016,.009,X,.233,Z+.058);
  voltmeter(s.ort(V,0,W),false);
  gestell(s.ort(0,0,.14));
  schalter(s.ort(S,0,D));
  for (const v of seiten) MODELLE.glimmlampe.baue(s.ort(v*L,0,H));
  s.ort(0,0,0);
  // Ein geschlossener Strompfad durch Schalter, Lampe 1, Platten und Lampe 2.
  const buchse=(x,z,y=.049)=>{s.zyl('schwarz',.0048,.032,x,y+.015,z);return [[x,y+.03,z],[x,y+.05,z]];};
  for(const v of seiten) s.zyl('chrom',.004,.036,X+v*.155,.24,Z+.052,{rx:Math.PI/2});
  const links=buchse(X-.155,Z+.035,.24), rechts=buchse(X+.155,Z+.035,.24);
  const a=buchse(S-.045,D), b=buchse(S+.045,D);
  const p=(v,i)=>buchse(v*L+i*.036,H);
  leitung(s,'rot',links,[[-.447,.252,-.07],[-.461,.047,.03]],a);
  leitung(s,'rot',b,[[-.348,.11,.14]],p(-1,-1));
  for (const v of seiten) {
    s.zyl('schwarz',.005,.077,v*.096,.187,.14,quer);
    if (v<0) s.zyl('metall',.002,.013,-.056,.187,.14,quer);
    leitung(s,'rot',p(v,-v),[[v*.213,.17,.227]],[[v*.134,.187,.14],[v*.164,.186,.142]]);
  }
  leitung(s,'rot',p(1,1),[[.414,.043,.09],[.417,.014,-.025],[.052,.014,-.042]],rechts);
  leitung(s,'rot',rechts,[[.068,.302,-.115],[.197,.398,-.151]],buchse(V,W,.336));
  leitung(s,'rot',links,[[-.413,.141,-.22],[-.21,.004,-.272],[.121,.086,-.266],[.178,.369,-.19]],buchse(V-.089,W,.28));
}
MODELLE.wimshurst = { baue:aufbau, schatten:[.25] };

const teile = t=>['influenz','plattenkondensator','volt7','glimmlampe','kippkontakt'].includes(t.modell);
class Wimshurst extends Aufbau {
  titel='Wimshurst-Maschine';
  wissen='<li>Die Kurbel treibt zwei Scheiben in entgegengesetzte Richtungen. Lies die Spannung auf der kV-Skala ab.</li><li>Welchen Einfluss haben Kugelabstand und Plattenabstand auf die Zeit bis zum nächsten Funken?</li><li>Die Glimmlampen liegen in Reihe mit den Platten. Orange leuchtet die negative Elektrode. Der Pfeil zeigt die technische Stromrichtung im Lampenzweig.</li><li>Vereinfachtes Modell in Zeitlupe. Kugelspalt, Lichtdauer und Helligkeit sind zur Beobachtung vergrößert. Beim Umpolen wird zuvor entladen.</li>';
  constructor(app) {
    super();
    this.richteEin(app,{name:'Wimshurst-Maschine mit Plattenkondensator',kurz:'Wimshurst-Versuch',modell:'wimshurst',mass:[1,.41,.58],
      teile:t=>teile(t)||t.modell==='elektroskop'||t.inhalt?.some(teile), einzeln:teile});
    this.beginne();
    const regler=(name,key,min,max,stufe,einheit)=>({art:'regler',name,min,max,stufe,lies:()=>this.m[key],stelle:v=>{this.m[key]=v; app.unruhe();},text:v=>zahl(v,stufe<1?1:0)+' '+einheit});
    this.kurbel={haupt:true,text:()=>this.m.an?'Kurbel stoppen':'Kurbeln',tun:()=>{this.m.an=!this.m.an;}};
    this.kontakt={text:()=>this.m.geschlossen?'Schalter öffnen':'Schalter schließen',tun:()=>{this.m.geschlossen=!this.m.geschlossen; this.m.nachglut=this.m.richtung=0;}};
    this.extra={text:()=>'Abbauen',tun:()=>this.abbauen()};
    this.felder=[
      {art:'bild',name:'Glimmlampen und technische Stromrichtung',b:340,h:107,zeichne:g=>this.lupen(g)},
      {art:'knoepfe',liste:[this.kurbel,this.kontakt]},
      {art:'liste',name:'Zubehör an der Maschine',gruppen:[['Zubehör an der Maschine',[['','Platten und zwei Glimmlampen'],...ZUBEHOER]]],lies:()=>'',stelle:id=>{if(id)app.versuchsliste.starte(id);}},
      regler('Kugelabstand','spalt',.5,2.2,.1,'mm'),
      regler('Plattenabstand','abstand',2,20,1,'mm'),
      regler('Drehzahl','tempo',.2,2,.1,'×'),
      {art:'wahl',name:'Linke Kugel',werte:['Pluspol','Minuspol'],lies:()=>this.m.pol>0?0:1,stelle:i=>{if(i!==(this.m.pol>0?0:1)) this.m.umpolen();}},
      {art:'knoepfe',liste:[{text:()=>this.langsam?'Normaltempo':'Zeitlupe',tun:()=>{this.langsam=!this.langsam;}},{text:()=>'Entladen und anhalten',tun:()=>{const m=this.m; m.an=false; m.maschine=m.platte=m.funke=m.nachglut=m.richtung=0;}}]}
    ];
  }
  beginne() { this.m=new Ladung(); this.langsam=false; }
  verbinde() {} // Handantrieb
  zieheKabel() { return false; }
  stelleAuf(o,dauer,danach) {
    const p=super.stelleAuf(o,dauer,danach);
    if(this.app.tour.laeuft) this.heim.position.copy(fach(this.einzeln.find(t=>t.modell==='influenz')));
    return p;
  }
  blick() { return {mitte:this.welt(-.025,.148,0),w:this.t.ort.g,a:.13,b:.48,breite:1.13,hoch:.77,von:.38,bis:2.6}; }
  tipp() {
    if(!this.m.geschlossen) return 'Der Plattenzweig ist offen. Beobachte die Funkenfolge ohne den Plattenkondensator.';
    if(!this.m.an) return 'Die Kurbel steht. Verändere den Plattenabstand und beobachte den Zeiger.';
    return 'Beobachte beim Funken die leuchtende Seite beider Lampen. Was ändert sich beim Umpolen?';
  }
  lupen(g) {
    const m=this.m, r=m.richtung, f='#f2f5fc';
    g.fillStyle='#132232'; g.fillRect(0,0,340,107);
    for(const v of seiten) {
      const x=170+v*80;
      schrift(g,v<0?'Lampe links':'Lampe rechts',x,17,13,f);
      g.fillStyle='#243a50'; g.strokeStyle='#8197ac'; g.lineWidth=1.5;
      g.beginPath(); g.roundRect(x-49,31,98,36,18); g.fill(); g.stroke();
      for(const i of seiten){
        g.fillStyle='#b5c3cb'; g.fillRect(x+(i>0?11:-64),47,53,4);
        g.save();
        if(i===r){g.shadowColor='#ff6c17';g.shadowBlur=18;g.fillStyle='#ffae48';g.fillRect(x+i*11-6,36,12,26);g.fillStyle='#fff4c0';}
        g.fillRect(x+i*11-3,38,6,22); g.restore();
        schrift(g,!r?'':i===r?'−':'+',x+i*32,40,13,f);
      }
    }
    const p=r>0?'  →  ':r<0?'  ←  ':'';
    schrift(g,!m.geschlossen?'Schalter offen':!r?'Kein Lampenstrom':p+(r===m.pol?'Ladestrom':'Entladestrom')+p,170,89,16,'#ffc177');
  }
  baueTeile(g,k,raum) {
    const {gruppe,eben,punkt}=werkbank(g,k,raum);
    this.scheiben=seiten.map(v=>gruppe(s=>INFLUENZ.scheibe(s,v),X,INFLUENZ.y,Z));
    this.rad=gruppe(INFLUENZ.kurbel,X,.075,Z);
    this.arme=seiten.map(v=>gruppe(s=>{
      s.zyl('metall',.003,.166,-v*.083,0,0,quer).zyl('schwarz',.006,.082,v*.041,0,0,quer);
      kugel(s,'chrom',.012,-v*.166,0,0);
    },X+v*.155,.24,Z+.068));
    this.platte=gruppe(s=>{
      platte(s,0,1); s.zyl('metall',.002,.09,.059,.187,0,quer);
    },0,0,.14);
    this.hebel=gruppe(s=>hebel(s,true),S,0,D);
    this.zeiger=gruppe(s=>s.kasten('schwarz',.002,.092,.001,0,.066,0),V,.1,W+.076);
    this.glut=[];
    for(const v of seiten) for(const i of seiten){
      const x=v*L+i*.007;
      const licht=eben(new THREE.CylinderGeometry(.0065,.0065,.009,20),leuchten({color:0xff9f34,transparent:false}),x,.028,H);
      licht.rotation.z=Math.PI/2;
      this.glut.push({i,licht,schein:punkt(.053,0xff6214,x,.031,H+.004)});
    }
    const pfad=Array.from({length:11},(_,i)=>[i/10-.5,i===0||i===10?0:.003*Math.sin(2.5*i),0]);
    this.blitz=gruppe(s=>s.rohr('weiss',pfad,.0015,6,false),X,.32,Z+.068);
    const n=this.blitz.children[0]; n.material=leuchten({color:0xfffaff,transparent:false}); n.renderOrder=4;
    const hof=eben(n.geometry.clone().scale(1,1.4,2),leuchten({color:0x5027ff,opacity:.8}),0,0,0,this.blitz);
    hof.renderOrder=3;
    this.schein=punkt(.15,0x8855ff,X,.32,Z+.076);
    this.griff(g,[.38,.33,.13],[X,.205,Z],this.kurbel.text,this.kurbel.tun);
    this.griff(g,[.12,.065,.08],[S,.03,D],this.kontakt.text,this.kontakt.tun);
    this.griff(g,[.29,.24,.21],[0,.126,.14],()=>'Plattenabstand ändern',()=>{this.m.abstand=this.m.abstand>=20?2:this.m.abstand+2;});
    this.griff(g,[.12,.084,.085],[X,.33,Z+.08],()=>'Kugelabstand ändern',()=>{this.m.spalt=this.m.spalt>=2.2 ? .5 : Math.min(2.2,this.m.spalt+.2);});
    this.zeige();
  }
  zeige() {
    const m=this.m, dx=.155-.012-m.spalt*.010, a=Math.acos(dx/.166);
    for (const [j,v] of seiten.entries()) { this.scheiben[j].rotation.z=v*m.winkel; this.arme[j].rotation.z=-v*a; }
    this.rad.rotation.z=m.winkel/3.5;
    this.platte.position.x=-.034+m.abstand*.001;
    this.zeiger.rotation.z=winkel(Math.min(7,m.anzeige));
    this.hebel.rotation.y=m.geschlossen?0:1.06;
    for(const {i,licht,schein} of this.glut) licht.visible=schein.visible=m.richtung===i;
    this.schein.visible=this.blitz.visible=m.funke>0;
    this.blitz.scale.y=.8+.42*Math.cos(m.funke*100);
    this.schein.position.y=this.blitz.position.y=.24+.166*Math.sin(a);
    this.blitz.scale.x=m.spalt*.02+.003;
    this.schein.material.opacity=Math.min(1,m.funke*14);
  }
  schritt(dt) {
    if(this.pflege(dt)===null || this.app.steuerung.raum!==this.raum) return false;
    const vorher=this.m.funke;
    if (!this.app.tour.stand?.pause) this.m.schritt(Math.min(.1,dt)*(this.langsam ? .18 : 1));
    if(!vorher && this.m.funke) {
      const d=this.welt(X,.32,Z).distanceTo(this.app.kamera.position);
      if(d<6) GERAEUSCH.funke(0,1.35/(1+.2*d*d));
    }
    this.zeige();
    return this.m.an || this.m.funke>0 || this.m.nachglut>0 || this.app.geraeteplatz.geraet===this || this.m.anzeige>.01;
  }
}
export function baueWimshurst(app) { bestueckeKisten(app); bestueckeMechanik(app); app.wimshurst=new Wimshurst(app); }
