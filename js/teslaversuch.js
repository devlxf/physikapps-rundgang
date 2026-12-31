import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { werkbank, leiste, netzstecker, leitung, stecker, leuchten } from './versuchsaufbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tief, quer, kugel, seiten, bild, flaeche, schrift } from './nachbau.js';
import { neueMaterialien } from './material.js';
import { datenblatt } from './elektrostatik.js';
import { GERAEUSCH } from './ton.js';
import { induktion } from './schwingung.js';

const X=.102,Y=.573,F=[-.125,.054,.126],A=[-.322,.036,-.205];
neueMaterialien({
  tvskala:flaeche(2000,110,'#dfded6',g=>{
    for(let i=0;i<500;i++){
      g.fillStyle=i%50?'#242931':'#b3321f';
      g.fillRect(i*4,0,i%10?1:3,i%10?i%5?16:27:41);
      if(i && !(i%50))schrift(g,i/10,i*4,76,45);
    }
    schrift(g,'cm',52,76,37);
  })
});
function funken(s,fest=false){
  s.kasten('braun',.165,.013,.067,0,.008,0);
  for(const v of seiten){
    s.kasten('schwarz',.018,.046,.048,v*.057,.034,0);
    for(let i=0;i<8;i++)s.zyl('edelstahl',.019,.002,v*(.02+i*.004),.054,0,{...quer,n:22});
    s.zyl('messing',.004,.046,v*.056,.054,0,quer).zyl('schwarz',.007,.014,v*.058,.028,.026,tief);
    if(!fest)elektrode(s,v*.019);
  }
}
function elektrode(s,x){
  s.zyl('chrom',.007,.024,x,.054,0,quer);
  kugel(s,'chrom',.007,x-Math.sign(x)*.012,.054,0);
}
function neonrohr(s){
  s.zyl('glas',.011,.425,0,.226,0,{n:32});
  for(const y of [.012,.44]){
    s.zyl('alu',.011,.021,0,y,0,{n:32});
    for(const v of seiten)s.zyl('metall',.001,.005,v*.004,y===.012?.002:.452,0);
  }
}
function aufbau(s){
  MODELLE.trafoHv.baue(s.ort(A[0],0,-.013));
  MODELLE.leidenerFlasche.baue(s.ort(-.1,0,-.099));
  MODELLE.tesla.baue(s.ort(X+.026,0,0));funken(s.ort(F[0],0,F[2]),true);s.ort(0,0,0);
  // Die Schiene reserviert die volle Stellfläche für den fahrenden Röhrenhalter.
  const mitte=X+.04+.25;
  s.kasten('hammer',.5,.008,.105,mitte,.004,-.218)
    .kasten('alu',.5,.004,.028,mitte,.003,-.151);
  bild(s,'tvskala',.5,.0275,mitte,.0053,-.151,-Math.PI/2);
  leiste(s,A[0],A[2],.235);
  leitung(s,'schwarz',[[A[0]+.055,.084,-.053],[-.255,.047,-.103]],[[A[0]+.106,.004,-.163],[-.24,.014,-.249]],netzstecker(s,A[0],A[2]),.0034);
  const links=stecker(s,'rot',F[0]-.058,.028,.158),rechts=stecker(s,'blau',F[0]+.058,.028,.158);
  leitung(s,'rot',stecker(s,'rot',A[0]-.071,.08,.034),[[-.391,.006,.136],[-.253,.004,.219]],links);
  leitung(s,'blau',stecker(s,'blau',A[0]-.039,.08,.034),[[-.318,.005,.113],[-.246,.004,.07],[-.23,.007,-.072]],[[-.044,.03,-.099],[-.044,.044,-.144]]);
  leitung(s,'blau',[[-.044,.03,-.099],[-.022,.025,-.087]],[[-.022,.006,.103],[-.033,.007,.211]],rechts);
  leitung(s,'rot',links,[[-.089,.005,.254],[.008,.005,.179]],[[.025,.035,.065],[.025,.059,.068]]);
  leitung(s,'blau',[[-.1,.41,-.099],[-.1,.43,-.099]],[[-.046,.39,-.114],[-.016,.138,-.123]],[[.025,.035,-.065],[.025,.066,-.075]]);
}
Object.assign(MODELLE,{teslafunken:{baue:funken},teslaneon:{baue:neonrohr,schatten:[.2]},teslaversuch:{baue:aufbau,schatten:[.16]}});
export class Tesla extends Messplatz {
  titel='Teslaspule';
  wissen='<li>Transformator, Leidener Flasche und Funkenstrecke regen die Primärspule zu kurzen Schwingungen an. Die lange Sekundärspule erzeugt ein hochfrequentes elektrisches Feld.</li><li>Fasse die Neonröhre an und zieh sie näher an die Spule, wieder weg oder nach oben. Sie hat keine Kabelverbindung. Wann erlischt sie?</li><li>Das Modell zeigt die Funken verlangsamt. Der Zusammenhang zwischen Feldstärke, Abstand und Helligkeit ist qualitativ.</li>';
  constructor(app){
    super();
    const teil=t=>['tesla','teslafunken','teslaneon'].includes(t.modell);
    this.richteEin(app,{name:'Tesla-Transformator mit Funkenstrecke und Neonröhre',kurz:'Tesla-Versuch',modell:'teslaversuch',
      mass:[1.18,.61,.59],leiste:A,teile:teil,einzeln:t=>teil(t)||['trafoHv','leidenerFlasche'].includes(t.modell)});
    for(const t of this.einzeln.filter(teil))datenblatt(t,[t.n,'Versuch mit Transformator, Leidener Flasche und Funkenstrecke.','V holt den Aufbau auf einen Tisch. Variiere den Abstand der Neonröhre zur Spule.','tesla']);
    this.beginne();
    this.felder=[tasten(this.schalter,knopf(()=>this.nahsicht?'Gesamtaufbau':'Funkenstrecke ansehen',()=>{this.nahsicht=!this.nahsicht;this.app.geraeteplatz.passe();})),
      this.regler('Abstand der Neonröhre','abstand',5,42,1,'cm'),this.regler('Röhre anheben','hoehe',0,35,1,'cm'),this.regler('Funkenstrecke','spalt',0,8,.1,'mm',1),
      this.regler('Anregung','leistung',0,100,5,'%'),
      {art:'werte',liste:[['Funken',()=>this.zaehler],['Neonröhre',()=>!this.licht?'dunkel':this.licht>.6?'hell':'schwach']]},
      tasten(knopf('Zurücksetzen',()=>{this.beginne();this.app.geraeteplatz.passe();}))];
  }
  beginne(){this.nahsicht=false;this.an=true;this.abstand=10;this.hoehe=0;this.spalt=3;this.leistung=85;this.phase=this.zaehler=this.rest=this.licht=0;}
  blick(){return this.nahsicht?{mitte:this.welt(...F),w:this.t.ort.g,a:.04,b:.37,breite:.34,hoch:.21,von:.13,bis:1.55}:
    {mitte:this.welt(.033,.25,.016),w:this.t.ort.g,a:.09,b:.32,breite:1.31,hoch:.91,von:.41,bis:2.4};}
  tipp(){
    if(!this.laeuft)return 'Schalte den Transformator ein.';
    if(!this.rate)return this.spalt?'Verkleinere den Spalt oder erhöhe die Anregung.':'Die Elektroden berühren sich. Öffne die Funkenstrecke.';
    return 'Verändere den Abstand der unverkabelten Röhre. Beobachte, wie sich ihr Leuchten verändert.';
  }
  baueTeile(g,k,r){
    const W=werkbank(g,k,r);
    this.pol=seiten.map(v=>W.gruppe(s=>elektrode(s,v*.019),F[0],0,F[2]));
    // Die Stativklemme hält die kontaktlose Röhre auch bei großem Abstand.
    this.halter=W.gruppe(s=>{
      s.zyl('anthrazit',.04,.012,.014,-.072,-.18,{n:36,r2:.045})
        .kasten('rot',.003,.003,.026,0,-.076,-.125)
        .zyl('chrom',.0045,.52,.014,.193,-.18,{n:18});
    },0,.086,-.041);
    this.stab=W.gruppe(s=>{
      neonrohr(s);
      s.kasten('anthrazit',.022,.025,.025,.014,.079,-.18)
        .zyl('beige',.005,.169,.014,.079,-.09,tief)
        .zyl('anthrazit',.014,.016,0,.079,0,{n:28})
        .zyl('schwarz',.006,.018,.032,.079,-.18,quer);
    },0,.086,-.041);
    this.lampe=W.eben(new THREE.CylinderGeometry(.0095,.0095,.405,22),leuchten({color:0xff8942}),0,.226,0,this.stab);
    this.hof=Array.from({length:11},(_,i)=>W.punkt(.099,0xff481c,0,.048+i*.036,0,this.stab));
    this.ziehgriff(this.stab,[.055,.46,.05],[0,.225,0],()=>'Neonröhre anfassen und bewegen',{beginn:()=>[this.abstand,this.hoehe],
      zieh:(_,[x,y],[a,h])=>{this.abstand=Math.max(5,Math.min(42,Math.round(a+x*100)));this.hoehe=Math.max(0,Math.min(35,Math.round(h+y*100)));}},()=>this.abstand=this.abstand>=42?5:Math.min(42,this.abstand+5));
    this.griff(g,[.17,.23,.12],[A[0],.115,-.013],this.schalter.text,this.schalter.tun);
    this.griff(g,[.17,.084,.066],[F[0],.044,F[2]],()=>'Funkenstrecke verstellen',()=>this.spalt=this.spalt>=8?0:Math.min(8,this.spalt+.5));
    this.blitz=new THREE.Group();this.blitz.position.set(...F);g.add(this.blitz);
    for(const [d,c] of [[.0018,0x8977ff],[.0007,0xffffff]]){
      const pfad=new THREE.CatmullRomCurve3(Array.from({length:12},(_,i)=>new THREE.Vector3(i/11-.5,Math.sin(i*2.85)*.002,Math.sin(i*4.57)*.001)));
      W.eben(new THREE.TubeGeometry(pfad,20,d,6),leuchten({color:c}),0,0,0,this.blitz).renderOrder=d<.001?6:5;
    }
    this.glanz=W.punkt(.076,0xb6abff,...F);
    this.korona=W.punkt(.078,0x886bff,X,Y,.004);
    this.aktualisiere(0);
  }
  aktualisiere(dt){
    // Jedes Stück der Röhre leuchtet nach seinem eigenen Abstand zum oberen Spulenende
    const stueck=this.hof.map((_,i)=>induktion(this.laeuft?this.leistung:0,this.spalt,Math.hypot(this.abstand,Math.max(0,.134+i*.036+this.hoehe/100-Y)*100)).licht);
    const {rate}=induktion(this.laeuft?this.leistung:0,this.spalt,this.abstand),licht=stueck.reduce((a,b)=>a+b)/stueck.length;
    this.halter.position.x=this.stab.position.x=X+.04+this.abstand/100;this.stab.position.y=.086+this.hoehe/100;
    const d=this.spalt/1000;
    this.pol.forEach((g,i)=>g.position.x=F[0]+seiten[i]*d/2);
    this.rate=rate;this.licht=licht;
    this.rest=Math.max(0,this.rest-dt);
    if(rate){
      this.phase+=dt*rate;
      if(this.phase>=1){
        this.phase-=1;this.zaehler++;this.rest=.105;
        // Der Generator läuft im Raum ständig mit. Zu hören ist er nur, wenn jemand diesen Versuch untersucht, und dann leise
        if(this.app.geraeteplatz?.geraet===this)GERAEUSCH.funke(0,.15);
      }
    } else this.phase=this.rest=0;
    this.blitz.visible=this.glanz.visible=this.korona.visible=!!this.rest;this.blitz.scale.x=d+.001;this.blitz.rotation.x=this.zaehler*2.3;
    this.glanz.material.opacity=this.rest*9;this.korona.material.opacity=this.rest*4;
    this.lampe.visible=licht>0;this.lampe.material.opacity=licht*(.78+this.rest*2);
    this.hof.forEach((q,i)=>{q.visible=stueck[i]>0;q.material.opacity=stueck[i]*(.4+this.rest*1.6);});
    return rate>0;
  }
}
