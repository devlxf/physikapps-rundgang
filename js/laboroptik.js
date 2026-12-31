import { moebel, herunterstellen } from './beweglich.js';
import { tischFrei, gibGriffFrei } from './lehrmittel.js';
import { sperreFlaechen } from './steuerung.js';
import { motorplatz, laserplatz } from './raumoptik.js';
import { Laborplatz, werte, schalt, anzeige, verbindung } from './laborplatz.js';
import { newton, spiegelweg, drehstrecke, geradeStrecke, phase, streifen, RAD } from './laborphysik.js';
import { laser } from './lichtgeraete.js';
import { LASER } from './wellenoptik.js';
import { teile as lehrmittel } from './lehrmittel.js';
import { Aufbau, leiste, zahl, klemm } from './versuchsaufbau.js';
import { fuss, michbasis, spiegel, michteiler, michlinse, feintrieb, kabelbogen, lineal } from './schranklabor.js';
import { knopf, tasten } from './messgeraete.js';
import { ring, quer, tief, seiten } from './nachbau.js';
import { bildschirm } from './lichtbank.js';
import { zweitkabel } from './bodenkabel.js';
import { leinwand } from './material.js';
import { hm205, hmteile, hmort, BNC, maleSchirm, HM } from './hm205.js';
import { dauerton } from './ton.js';
import { praep,zeichneProbe,massstab } from './praeparate.js';
import { augenfeld } from './okular.js';

const { PI,cos,sin,abs,round,min,max,hypot }=Math;
const textur=(b,h)=>leinwand(b,h,()=>{});
function lichtweg(W,punkte){
  const segmente=punkte.slice(1).map(()=>verbindung(W,'#fd223a',.00135));
  return an=>segmente.forEach((f,i)=>f(punkte[i],punkte[i+1],an));
}
function schirm(W,b,h,x,y,z,tex){
  W.gruppe(s=>{fuss(s,y);s.kasten('lgelox',b+.008,h+.008,.008,0,y,0);},x,0,z);
  return bildschirm(W,b,h,x,y,z+.0043,tex);
}
function maske(g,b,h){
  g.fillStyle='#141820';g.fillRect(0,0,b,h);
  g.strokeStyle='#e3edff';g.lineWidth=1.3;g.font='13px sans-serif';g.textAlign='center';
}

export class Newtonplatz extends Laborplatz {
  constructor(app){super(app,'ringplatz','Newtonsche Ringe',[6.56,20.15],[['newtonglas']],'newtonglas');}
  felderFuer(){
    this.wissen='<li>Im reflektierten Licht gibt es einen Phasensprung von π. Berühren sich die Gläser, ist die Mitte dunkel. Der Luftspalt wächst annähernd wie r²/(2R).</li><li>Bei Kontakt gilt für dunkle Ringe r² = k λ R. Das weiße Licht ist eine Mischung sichtbarer Wellenlängen.</li>';
    Object.assign(this,{licht:0,radius:1,spalt:0,r:.77});
    return [tasten(this.schalter),this.sicht(['Aufbau','Messlupe']),this.wahl('Beleuchtung','licht',['589 nm','546 nm','Weißlicht']),
      this.regler('Krümmungsradius','radius',.5,2,.1,'m',1),this.regler('Luftspalt im Zentrum','spalt',0,600,5,'nm'),
      this.regler('Messmarke','r',0,2.4,.01,'mm',2),
      anzeige('Ringe mit Millimeterskala',268,(g,b,h)=>{g.drawImage(this.tex.image,36,0,268,268);g.fillStyle='#e0edff';g.fillText('mm',304,144);},x=>this.r=klemm(abs(x-170)*2.5/134,0,2.4)),
      ...this.notizen(['R / m','r / mm','r² / mm²'],()=>[zahl(this.radius,1),zahl(this.r,2),zahl(this.r**2,3)])];
  }
  blick(){return this.nah?this.ausschnitt(0,.299,0,.255,.255,0,1.56,.095):this.ausschnitt(-.07,.15,0,.86,.55,.42,.49);}
  bauen(W,T){
    W.teil('newtonglas');W.teil('lablicht',-.275,0,0);
    W.gruppe(s=>s.kasten('lglinse',.004,.157,.12,0,.165,0,0,0,-PI/4)
      .zyl('metall',.006,.25,0,.126,-.094).zyl('lgelox',.022,.069,0,.261,0)
      .zyl('lgelox',.006,.102,0,.259,-.051,tief));
    T.strahl=lichtweg(W,[[-.196,.165,0],[0,.165,0],[0,.049,0],[0,.25,0]]);
    this.tex??=textur(600,600);
    T.bild=bildschirm(W,.176,.176,0,.299,0,this.tex);T.bild.rotation.x=-PI/2;
    this.ziehgriff(W.g,[.178,.015,.178],[0,.303,0],()=> 'Messmarke auf den Ring setzen',{entlang:[1,0,0],beginn:()=>this.r,zieh:(d,v)=>this.r=klemm(v+28.4*d,0,2.4),wenn:()=>!!this.nah});
    this.griff(W.g,[.064,.09,.07],[0,.25,0],()=> 'Messlupe',()=>{this.nah=+!this.nah;this.app.geraeteplatz.passe(true);});
  }
  zeigen(T){
    T.strahl(this.an);T.bild.visible=!!this.nah;
    const key=[this.licht,this.radius,this.spalt,this.an,this.r].join();if(key===T.alt)return;
    T.alt=key;
    const g=this.tex.image.getContext('2d');maske(g,600,600);
    if(this.an){
      const muster=[this.licht,this.radius,this.spalt].join();
      if(T.basis!==muster){
        T.basis=muster;this.grund??=textur(600,600);
        const c=this.grund.image.getContext('2d');
        for(let i=300;i>=0;i--){
          const I=nm=>newton(i/120,this.radius,this.spalt,nm);
          const mittel=nm=>(I(nm-30)+I(nm-15)+I(nm)+I(nm+15)+I(nm+30))/5;
          const rgb=this.licht===2?[mittel(632),mittel(546),mittel(452)]:this.licht?[.25*I(546),I(546),.14*I(546)]:[I(589),.8*I(589),.04*I(589)];
          c.fillStyle='rgb('+rgb.map(q=>round(8+240*q)).join(',')+')';
          c.beginPath();c.arc(300,300,i+1,0,PI*2);c.fill();
        }
      }
      g.drawImage(this.grund.image,0,0);
    }
    g.fillStyle='#152035c9';g.fillRect(0,298,600,51);g.font='22px sans-serif';
    for(let i=-24;i<=24;i++){g.fillStyle='#f0f7ff';g.fillRect(300+12*i,298,2,i%5?10:21);if(i%5===0)g.fillText(zahl(abs(i)/10,1),300+i*12,340);}
    for(const v of seiten){g.fillStyle='#4cf2ff';g.fillRect(299+v*120*this.r,36,2,528);}
    this.tex.needsUpdate=true;
  }
}

const gefaltet=drehstrecke(),direkt=geradeStrecke();
export class Drehspiegel extends Laborplatz {
  constructor(app,links=false){
    const x=links?6.56:1.55;
    super(app,links?'rotorlinks':'rotorspiegel',links?'Drehspiegel · hinten links':'Drehspiegel · hinten rechts',[x,22.55],
      [['drehspiegel','lablaser','labfern','lablinse']],links?'drehspiegellinks':'drehspiegel',.56);
    this.ort={raum:'A316',x,z:22.55};
    this.tische=[this.stamm,moebel.find(t=>t.raum==='A316'&&t.plan.x===x&&t.plan.z===(links?20.15:18))];
  }
  get links(){return this.key==='rotorlinks';}
  get strecke(){return this.links?direkt:gefaltet;}
  baueAuf(){
    if(!this.frei)return false;
    if(this.t.ort==='heim')gibGriffFrei(this.t);
    if(this.t.draussen){this.hole();return true;}
    const {raum,x,z}=this.ort,strecke=this.strecke;
    if(this.app.steuerung.raum!==raum)return false;
    for(const t of this.tische)for(const s of [...t.oben])if(!s.fliegt)herunterstellen(s);
    const belegt=this.app.aufbauten.filter(G=>this.tische.includes(G.t.ort?.rt)),geholt=belegt.filter(G=>!G.vonAnfang);
    for(const G of belegt){G.abbauen();gibGriffFrei(G.t);}
    if(geholt.length)this.app.melde(geholt.map(G=>G.kurz).join(' und ')+': abgebaut, der neue Versuch kommt an dieselbe Stelle.',5000);
    if(this.tische.some(t=>!t||t.raum!==raum||hypot(t.x-t.plan.x,t.z-t.plan.z)>.01||
      Math.abs(Math.sin(t.w))>.01||!tischFrei(t))){
      this.app.melde(this.links?'Für den direkten Strahlengang müssen der hinterste und der zweite Tisch von vorne an der Türseite frei sein.':'Die 12,1-m-Strecke braucht den vorderen und hinteren Tisch der Fensterreihe in A316. Bitte beide freiräumen und an den ursprünglichen Platz stellen.',7000);
      return false;
    }
    const anderer=this.links?this.app.rotorspiegel:this.app.rotorlinks;
    if(anderer?.steht)anderer.abbauen();
    this.beginne();
    for(const t of this.tische)t.messstrecke=this;
    this.freigabe=sperreFlaechen(this.links?[
      {x0:x-.75,x1:x+.53,z0:z+strecke.E[2]-.335,z1:z+strecke.E[2]+.455}
    ]:[
      {x0:x+strecke.E[0]-.865,x1:x+strecke.E[0]+.485,z0:z+strecke.U[2]-.1,z1:z+strecke.U[2]+.65},
      {x0:x+strecke.F[0]-.05,x1:x+strecke.U[0]+.05,z0:z+strecke.U[2]-.05,z1:z+strecke.F[2]+.05}
    ]);
    return this.stelleAuf({raum,x,z,y:.75,g:0,rt:this.stamm},0,()=>this.hole())
      .catch(fehler=>{this.raeumeEin();throw fehler;});
  }
  // Der Laser steht mehrere Meter weiter und bekommt ein eigenes Kabel zum nächsten Terminal.
  zieheKabel(dt){
    if(this.innen&&this.T?.laserweg){if(this.zweit?.innen!==this.innen){this.zweit?.loese();this.zweit=zweitkabel(this,this.T.laserweg);}this.zweit.zieheKabel(dt);}
    return super.zieheKabel(dt);
  }
  stromAus(){if(!super.stromAus('freq'))return false;this.freq=0;return true;}
  raeumeEin(){
    this.zweit?.loese(1.6);this.zweit=null;
    if(this.innen)this.innen.visible=false;
    for(const t of this.tische)if(t.messstrecke===this)delete t.messstrecke;
    this.freigabe?.();this.freigabe=null;
    super.raeumeEin();
  }
  felderFuer(){
    this.wissen='<li>Die gerade Strecke aus der Anleitung passt nicht in A316. Ein zusätzlicher fester Planspiegel an der Tafel faltet beide Strahlen um 90°. Die Sammellinse steht 5,0 m vom Drehspiegel entfernt. Weitere 7,1 m führen zum Endspiegel.</li><li>Der Laser strahlt an der Linse vorbei zum Rotor. Nach dem Hin- und Rückweg durch die Linse lenkt der Strahlteiler vor dem Laser den Rücklauf auf die Skala. Die Linien zeigen den Lichtweg bei passender Spiegelstellung. Der Rotor dreht in Zeitlupe.</li><li>Bei 440 Hz verschwindet die Schwebung mit der Stimmgabel. Lies die vergrößerte Millimeterskala ab.</li>';
    if(this.links)this.wissen='<li>Direkter Weg mit 6,76 m von der Drehachse bis zum Endspiegel. Für diese Raumgröße hat die Modelllinse 2,80 m Brennweite.</li><li>Der Laser strahlt neben der Linse zum Motor. Das Licht geht durch die Linse zum Endspiegel und zurück. Der Strahlteiler lenkt den Rücklauf zur Skala.</li><li>Der Motor ist in Zeitlupe dargestellt. Bei 440 Hz verschwindet die Schwebung mit der Stimmgabel.</li>';
    Object.assign(this,{freq:0,a:this.strecke.a,marke:null,ablesen:0});
    return [tasten(knopf(this.links?'Hinten rechts · mit Planspiegel':'Hinten links · direkter Weg',()=>this.app.versuchsliste.starte(this.links?'drehspiegel':'drehspiegellinks'))),
      this.sicht(['Raum','Motor','Linse','Laser']),
      tasten(this.schalter,knopf('Ruhelage markieren',()=>{this.marke=0;},false,()=>!this.an||!!this.freq)),
      this.regler('Drehfrequenz','freq',0,450,1,'Hz'),
      tasten(schalt(this,'ton','Stimmgabel · 440 Hz','Ton aus'),knopf('Motor stoppen',()=>this.freq=0)),
      anzeige('Lichtfleck auf der Skala',115,(g,b,h)=>g.drawImage(this.tex.image,0,0,b,h),x=>this.ablesen=klemm(round((x-29)/2.75)/10,0,10)),
      this.regler('Ablesemarke','ablesen',0,10,.1,'mm',1),
      werte(['Schwebung',()=>this.freq?abs(440-this.freq)+' Hz':'–'],['Lichtweg',()=>zahl(this.a*2,1)+' m'],
        ['c aus der Ablesung',()=>this.an&&this.marke!==null&&this.ablesen&&this.freq?zahl(8*PI*this.freq*this.a**2/this.ablesen/1000,1)+' · 10⁶ m/s':'–']),
      anzeige('A316 · Station anklicken',160,g=>this.plan(g),(x,y)=>{
        this.nah=this.links?(x<95?3:x<226?2:1):x>206?3:x<156&&y<=108?2:y>108?1:0;this.app.geraeteplatz.passe(true);
      }),
      ...this.notizen(['a / m','ν / Hz','Δx / mm'],()=>[zahl(this.a,1),zahl(this.freq),zahl(this.ablesen,1)])];
  }
  plan(g){
    g.fillStyle='#132230';g.fillRect(0,0,340,160);
    g.strokeStyle=this.an?'#ff746d':'#acb8c2';g.lineWidth=2;
    if(this.links){
      g.beginPath();g.moveTo(31,96);g.lineTo(291,62);g.lineTo(31,62);g.stroke();
      g.font='12px sans-serif';g.textAlign='center';
      for(const [x,y,t] of [[31,96,'3 · Laser'],[181,62,'2 · Linse'],[291,62,'1 · Motor']]){
        g.fillStyle='#87f0d7';g.beginPath();g.arc(x,y,6,0,2*PI);g.fill();g.fillText(t,x,119);
      }
      g.fillStyle='#fff';g.fillText('Endspiegel    ·    6,76 m ohne Umlenkung',170,23);return;
    }
    g.beginPath();g.moveTo(274,50);g.lineTo(32,50);g.lineTo(32,132);g.lineTo(51,132);g.lineTo(51,30);g.lineTo(274,30);g.stroke();
    g.font='12px sans-serif';g.textAlign='left';g.fillStyle='#f9fbfe';
    g.fillText('Planspiegel',12,17);g.fillText('7,1 m bis zum Endspiegel',105,17);g.fillText('5,0 m',66,108);
    for(const [i,x,y,name] of [[1,41,132,'Drehspiegel'],[2,51,75,'Sammellinse'],[3,274,40,'Laser und Schirm']]){
      g.fillStyle=i===this.nah?'#ffd072':'#83ecda';g.beginPath();g.arc(x,y,10,0,2*PI);g.fill();
      g.fillText(name,i===3?213:x+18,i===3?76:y+4);g.fillStyle='#132230';g.fillText(i,x-3,y+4);
    }
  }
  tonAus(){super.tonAus();dauerton(0,0,'gabel6');}
  blick(){
    const strecke=this.strecke;
    if(this.nah===1)return this.ausschnitt(-.025,.182,.04,1.32,.69,-.21,.56);
    if(this.links){
      if(this.nah===2)return this.ausschnitt(.17,.18,strecke.L[2],.59,.48,.55,.18);
      if(this.nah===3)return this.ausschnitt(-.08,.14,strecke.E[2],1.29,.74,-.46,.63);
      return {...this.ausschnitt(0,-.17,-3.18,7.79,1.91,-1.47,.37),von:4.78,bis:4.85};
    }
    if(this.nah===2)return this.ausschnitt(.17,.18,-4.78,.615,.494,.55,.18);
    if(this.nah===3)return this.ausschnitt(strecke.E[0]-.17,.13,strecke.U[2]+.27,1.24,.704,-1.85,.64);
    return {...this.ausschnitt(1.34,-.475,-3.13,8.4,2.1,-.226,.38),von:4.67,bis:4.71};
  }
  bauen(W,T){
    this.tex??=textur(1020,345);
    motorplatz(W,T,this.strecke);laserplatz(W,T,this.strecke,this.tex);
    this.griff(W.g,[.09,.21,.09],[.17,.35,.22],()=> 'Motor starten oder stoppen',()=>this.freq=this.freq?0:400);
    this.griff(W.g,[.08,.22,.07],[-.082,.115,-.086],()=> 'Stimmgabel · 440 Hz',()=>this.ton=!this.ton);
    this.ziehgriff(T.schieber,[.044,.042,.114],[0,0,0],()=> 'Drehfrequenz einstellen',
      {entlang:[1,0,0],beginn:()=>this.freq,zieh:(d,v)=>this.freq=klemm(round(v+d*1500),0,450)});
  }
  zeigen(T,dt){
    const x=spiegelweg(this.freq,this.a),strecke=this.strecke;
    T.rotor.rotation.y=this.freq?T.rotor.rotation.y+dt*this.freq*.006:strecke.winkel/2;
    T.schieber.position.x=-.506+this.freq/1500;
    for(const strahl of T.strahlen)strahl(this.an);
    const ziel=[...strecke.schirm];ziel[this.links?2:0]-=x/1000;
    T.aus(strecke.teiler,ziel,this.an);T.spot.visible=this.an;T.spot.position.set(...ziel);
    if(dt){
      dauerton(this.ton&&this.freq?.034:0,this.freq,this.key);dauerton(this.ton?.034:0,440,'gabel6');
    }
    const key=[x,this.an,this.marke,this.ablesen].join();if(T.alt===key)return;T.alt=key;
    const g=this.tex.image.getContext('2d');g.setTransform(3,0,0,3,0,0);maske(g,340,115);
    g.fillStyle='#eef1e8';g.fillRect(0,0,340,115);g.fillStyle='#172132';
    for(let i=0;i<=100;i++){g.fillRect(29+i*2.75,60,1,i%10?i%5?6:11:17);if(i%10===0)g.fillText(i/10,29+i*2.75,95);}
    g.fillText('mm',323,95);
    if(this.an){
      const a=29+x*27.5,p=g.createRadialGradient(a,46,0,a,46,16);p.addColorStop(0,'#ff0000');p.addColorStop(1,'#ff281400');g.fillStyle=p;g.fillRect(a-17,29,34,35);
    }
    if(this.marke!==null){g.fillStyle='#363942';g.fillRect(29,8,1,69);}
    g.fillStyle='#008f9d';g.fillRect(29+this.ablesen*27.5,15,1,61);
    this.tex.needsUpdate=true;
  }
}

export class DrehspiegelLinks extends Drehspiegel {
  constructor(app){super(app,true);}
}
export class Phasenplatz extends Laborplatz {
  constructor(app){super(app,'phasenplatz','Lichtgeschwindigkeit · Phase',[5.25,18.95],[['phgeraet','lablicht']],'phasenlicht');}
  get phi(){return phase(this.weg-this.nullpunkt);}
  optionen(){
    return {an:this.an,zeit:this.basis+15,volt:[5,5],kurven:this.an?[0,1].map(i=>({f:1e5,volt:5,lage:0,y:t=>1.5*sin(2*PI*1e5*t-i*this.phi)})):[]};
  }
  felderFuer(){
    this.wissen='<li>Der Sender moduliert die Helligkeit mit 60 MHz. Empfänger und Referenz werden mit 59,9 MHz gemischt. Die Phase bleibt erhalten, die Periode wächst auf 10 µs.</li><li>Hier zählt der einfache Weg. Der Weg zwischen Sender und Empfänger ist im Tischmodell verkürzt. Die blaue Marke zeigt den Messcursor.</li>';
    Object.assign(this,{weg:1.5,nullpunkt:0,basis:0,cursor:0});
    return [this.sicht(['Aufbau','HM 205','Empfänger']),tasten(this.schalter,knopf('Phase abgleichen',()=>{this.nullpunkt=this.weg;this.cursor=0;},false,()=>!this.an)),
      this.regler('Lichtweg','weg',1.5,3.5,.01,'m',2),
      this.wahl('Zeit pro Kästchen','basis',['2 µs','1 µs','0,5 µs']),
      anzeige('Referenz und Empfang am HM 205',245,(g,b,h)=>{
        maleSchirm(g,b,h,this.optionen());
        g.fillStyle='#71c8ff';g.fillRect(b*(.02+.096*this.cursor*1e-6/HM.zeit[this.basis+15]),0,1.5,h);
      },x=>this.cursor=klemm(round((x/340-.02)/.096*HM.zeit[this.basis+15]*1e8)/100,0,10)),
      this.regler('Zeitcursor','cursor',0,10,.01,'µs',2),
      werte(['Zusätzlicher Weg',()=>this.nullpunkt?zahl(this.weg-this.nullpunkt,2)+' m':'erst abgleichen'],
        ['Phase des Cursors',()=>zahl(this.cursor*36,1)+'°'],['Laufzeit Δt / 600',()=>zahl(this.cursor/0.6,3)+' ns'],
        ['c aus dem Cursor',()=>this.nullpunkt&&this.cursor&&this.weg>this.nullpunkt?zahl((this.weg-this.nullpunkt)*600/this.cursor,1)+' · 10⁶ m/s':'–']),
      ...this.notizen(['s / m','Δt / µs','φ / °'],()=>[zahl(this.weg,2),zahl(this.cursor,2),zahl(this.cursor*36,1)])];
  }
  blick(){
    if(this.nah===1)return this.ausschnitt(-.032,.115,.074,.39,.24,.046,.16);
    if(this.nah===2)return this.ausschnitt(-.317,.114,.104,.505,.343,.906,.386);
    return this.ausschnitt(-.01,.102,.017,1.32,.68,.19,.416);
  }
  bauen(W,T){
    const sx=-.032,sz=-.106;
    W.gruppe(s=>hm205(s,false),sx,0,sz);T.scope=hmteile(W,sx,sz);
    T.led=W.punkt(.018,'#a3ff23',...hmort([608,157],.004).map((u,i)=>u+[sx,0,sz][i]));
    W.teil('phgeraet',-.431,0,.074);
    W.gruppe(s=>{
      s.kasten('labguss',.042,.05,.058,-.226,.025,.166)
        .zyl('chrom',.004,.081,-.226,.083,.166)
        .zyl('schwarz',.007,.014,-.226,.041,.201,tief)
        .zyl('lglinse',.048,.006,-.226,.165,.166,{...quer,n:56});
      ring(s,'lgelox',.05,.006,-.226,.165,.166,0,PI/2);
      ring(s,'schwarz',.043,.002,-.23,.165,.166,0,PI/2);
      for(const [i,anschluss] of [BNC.I,BNC.II].entries()){
        const [u,y,v]=hmort(anschluss,.022),x=sx+u,z=sz+v,Y=.118-.018*i;
        s.zyl('schwarz',.006,.032,x,y,z,{...tief,n:16})
          .zyl('schwarz',.006,.022,-.311,Y,.004,quer);
        kabelbogen(W,'#18191d',.0024)([x,y,z],[x+.003,y-.006,z+.034],[x-.017,.015,.25+i*.025],
          [-.154,.005,.268+.014*i],[-.275,.006,.173],[-.283,.018,.036],[-.281,Y,.004],[-.31,Y,.004]);
      }
    });
    T.sender=W.teil('lablicht');
    this.griffX(T.sender,'weg',1.5,3.5,1/.124,'Lichtquelle verschieben',[.17,.23,.145],[0,.11,0],v=>this.weg=round(v*100)/100);
    T.licht=verbindung(W,'#ff9344',.00145);T.kabel=kabelbogen(W,'#1c1c1f',.0024);
    this.griff(W.g,[.049,.12,.121],[-.226,.165,.166],()=> 'Phase abgleichen',()=>{if(this.an){this.nullpunkt=this.weg;this.cursor=0;}});
  }
  zeigen(T){
    const x=.207+(this.weg-1.5)*.124;T.sender.position.set(x,0,.166);
    T.licht([x-.078,.165,.166],[-.333,.165,.166],this.an&&this.nah!==1);
    T.kabel([x+.081,.165,.166],[x+.115,.126,.159],[x+.109,.013,.067],[x+.066,.006,-.01],
      [.252,.005,-.098],[.224,.005,-.254],[-.218,.006,-.275],[-.279,.005,-.11],[-.278,.009,.085],[-.306,.045,.129],[-.322,.045,.129]);
    T.led.visible=this.an;
    const key=[this.phi,this.an,this.basis].join();if(T.alt!==key){T.scope(this.optionen());T.alt=key;}
  }
}

export class Michelson extends Laborplatz {
  constructor(app){super(app,'michelsonplatz','Michelson · Leybold 471 85',[6.56,18.95],[['michelson6']],'interferometer');
    this.anker=[-.23,.027,-.232,1];
    // Den roten Laser mit der optischen Bank teilen, deren Geräteauswahl erhalten.
    const rot=lehrmittel.find(t=>t.modell==='laserrot');
    if(rot){this.teileJeArt[0].push('laserrot');this.vorrat.push(rot);this.reserviere();}
  }
  verbinde(eile){Aufbau.prototype.verbinde.call(this,eile);}
  zieheKabel(dt){return Aufbau.prototype.zieheKabel.call(this,dt);}
  aktualisiere(dt=0){
    // Auch beim Umschalten des Terminals außerhalb der Nahansicht aktualisieren.
    const wechsel=this.laserAn!==this.laeuft;
    this.laserAn=this.laeuft;
    if(wechsel&&this.app.geraeteplatz?.geraet!==this){this.zeigen(this.T,0);return true;}
    return super.aktualisiere(dt);
  }
  felderFuer(){
    this.wissen='<li>Der Strahlteiler überlagert die beiden Rückläufe. Ein divergentes Bündel liefert Ringe, ein paralleles Bündel bei kleiner Spiegelneigung Streifen.</li><li>Der Feinstelltrieb 471 91 bewegt den Spiegel nach der Untersetzung 100 zu 1 um 5 µm pro Umdrehung. Zum Messen immer in einer Richtung drehen. Das mechanische Spiel ist im Modell vernachlässigt.</li><li>Die Spiegelbewegung ist vergrößert. Der rote Diodenlaser aus Schrank 5 hat eine Wellenlänge von 650 nm.</li>';
    Object.assign(this,{winkel:44,neigung:0,linse:0,weg:0,nullpunkt:0});
    return [this.sicht(['Aufbau','Von oben','Feintrieb']),tasten(this.schalter,knopf('Zähler nullen',()=>this.nullpunkt=this.weg)),
      this.wahl('Lichtbündel','linse',['divergent','parallel']),
      this.regler('Strahlteiler','winkel',42,48,.1,'°',1),this.regler('Spiegelneigung','neigung',-1,1,.01,'mrad',2),
      this.regler('Feinstelltrieb','weg',0,10,.01,'µm',2),
      tasten(knopf(()=>this.auto?'Anhalten':'Langsam drehen',()=>{this.auto=!this.auto;if(this.weg>=10)this.weg=0;},false,()=>!this.laeuft)),
      anzeige('Interferenz am Schirm',256,(g,b,h)=>g.drawImage(this.tex.image,0,0,b,h)),
      werte(['Umdrehungen',()=>zahl(this.weg/5,3)],['Spiegelweg Δs',()=>zahl(this.weg-this.nullpunkt,2)+' µm'],
        ['Volle Perioden',()=>this.laeuft&&abs(this.winkel-45)<.5?String(Math.floor(abs(streifen(this.weg-this.nullpunkt,LASER[1])))):'–']),
      ...this.notizen(['Δs / µm','Perioden'],()=>[zahl(this.weg-this.nullpunkt,2),zahl(Math.floor(abs(streifen(this.weg-this.nullpunkt,LASER[1]))))])];
  }
  blick(){
    if(this.nah===1)return this.ausschnitt(-.087,.133,-.012,1.015,.716,.02,1.34);
    if(this.nah===2)return this.ausschnitt(-.046,.106,.143,.388,.312,-.37,.392);
    return this.ausschnitt(-.096,.112,0,1.07,.59,-.378,.648);
  }
  bauen(W,T){
    W.gruppe(michbasis);
    T.spiegel=W.gruppe(spiegel,-.05,.146,.11);
    T.schraube=W.gruppe(feintrieb,-.071,.069,.196);
    T.teiler=W.gruppe(michteiler,-.05,.146,-.05);
    W.gruppe(s=>laser(s,true),-.359,.146,-.05);
    W.gruppe(s=>{
      s.kasten('hammer',.138,.018,.083,-.359,.009,-.05)
        .zyl('chrom',.007,.106,-.359,.071,-.05)
        .kasten('lgelox',.081,.018,.043,-.359,.123,-.05)
        .zyl('schwarz',.006,.032,-.359,.112,-.022,tief);
      for(const v of seiten)s.kasten('anthrazit',.018,.032,.004,-.359,.14,-.05+v*.016);
      leiste(s,-.346,-.232,.24);
      s.kasten('schwarz',.043,.044,.035,-.413,.059,-.232);
      s.rohr('schwarz',[[-.451,.146,-.05],[-.476,.143,-.05],[-.505,.047,-.077],
        [-.496,.01,-.15],[-.464,.013,-.179],[-.414,.066,-.196],[-.413,.068,-.219]],.0024);
    });
    T.linse=W.gruppe(michlinse,-.132,.146,-.05);
    this.tex??=textur(480,360);schirm(W,.202,.152,-.05,.146,-.231,this.tex);
    T.strahl=lichtweg(W,[[-.267,.146,-.05],[.16,.146,-.05],[-.05,.146,-.05],[-.05,.146,-.227]]);
    T.arm=verbindung(W,'#fd223a',.00135);
    this.ziehgriff(T.schraube,[.063,.045,.086],[0,0,.012],()=> 'Feintrieb drehen',
      {entlang:[1,0,0],beginn:()=>this.weg,zieh:(d,v)=>{this.auto=false;this.weg=klemm(v+75*d,0,10);}});
    this.griffX(T.teiler,'winkel',42,48,42,'Strahlteiler justieren',[.086,.092,.084],[0,0,0]);
  }
  zeigen(T,dt){
    if(this.auto&&this.laeuft){this.weg=min(10,this.weg+dt*.16);if(this.weg===10)this.auto=false;}
    T.strahl(this.laeuft);T.teiler.rotation.y=-this.winkel*RAD;
    T.linse.visible=!!this.linse;T.schraube.rotation.z=this.weg/5*2*PI;
    T.spiegel.position.z=.11+this.weg*.0009;T.spiegel.rotation.y=.065*this.neigung;
    T.arm([-.05,.146,-.05],[-.05,.146,T.spiegel.position.z],this.laeuft);
    const k=[this.winkel,this.neigung,this.weg,this.laeuft,this.linse].join();if(T.alt===k)return;T.alt=k;
    const g=this.tex.image.getContext('2d'),image=g.createImageData(480,360);
    const delta=(this.winkel-45)*.55,p=streifen(this.weg,LASER[1]);
    for(let i=0;i<480*360;i++){
      const x=(i%480-240)/168,y=(Math.floor(i/480)-180)/168;
      const a=Math.exp(-((x-delta)**2+y*y)*1.45),b=Math.exp(-((x+delta)**2+y*y)*1.45);
      const n=p+this.neigung*9*x+(this.linse?0:6*(x*x+y*y));
      const l=this.laeuft?min(1,.49*(a*a+b*b+2*a*b*cos(2*PI*n))):0;
      image.data.set([24+231*l,17+41*l,22+10*l,255],4*i);
    }
    g.putImageData(image,0,0);g.fillStyle='#fffd';g.fillRect(222,180,36,1);g.fillRect(240,162,1,36);this.tex.needsUpdate=true;
    this.hinweis=abs(this.winkel-45)>.4?'Drehe den Strahlteiler, bis beide Lichtflecke aufeinanderliegen.':'Zähle die Hell-Dunkel-Hell-Wechsel am Fadenkreuz.';
  }
}

export class Mikroskop extends Laborplatz {
  constructor(app){super(app,'objektivplatz','Mikroskop · Durchlicht',[1.55,19.1],[['mikroskop','mikronetz6','leitzholz']],'mikroskop6');}
  get gross(){return [40,100,400][this.obj];}
  tipp(){return this.an?praep[this.probe][1]:'Schalte die Beleuchtung ein und schaue durch das Okular.';}
  felderFuer(){
    this.wissen='<li>Das Okular vergrößert zehnfach. Mit wachsender Vergrößerung sinkt die Schärfentiefe. Bei einer Sehfeldzahl von 18 mm beträgt der Durchmesser am Objekt 18 mm geteilt durch die Objektivvergrößerung.</li><li>Jeder kleine Strich auf dem Objektmikrometer entspricht 10 µm. Die Präparate sind gezeichnete Modelle. Verschiebe den Tisch und vergleiche die Größe der Strukturen mit dem Maßstab.</li>';
    Object.assign(this,{obj:0,probe:0,fokus:48,x:0,y:0,skala:true});
    return [tasten(this.schalter,knopf(()=>this.nah?'Zurück zum Tisch':'Durchs Okular schauen',()=>this.blicke(),true)),
      this.wahl('Objektiv','obj',['4×','10×','40×']),{art:'liste',name:'Präparat',gruppen:[['Durchlicht',praep.map(([name],i)=>[String(i),name])]],lies:()=>String(this.probe),stelle:i=>{this.probe=+i;this.x=this.y=0;}},
      tasten(knopf(()=>this.skala?'Maßstab ausblenden':'Maßstab einblenden',()=>this.skala=!this.skala),
        knopf('Zentrieren',()=>{this.x=this.y=0;})),
      this.regler('Feintrieb','fokus',30,70,.1,'',1),this.regler('Objekttisch quer','x',-1,1,.01,'mm',2),
      this.regler('Objekttisch längs','y',-.6,.6,.01,'mm',2),
      werte(['Vergrößerung',()=>this.gross+'×'],['Okular',()=>'10×'])];
  }
  blicke(){this.nah=+!this.nah;this.app.geraeteplatz.passe(true);}
  blick(){
    if(this.nah)return {...this.ausschnitt(0,.27,0,.1,.1,PI,1.07),auge:this.welt(0,.363,-.03),okular:this.feld};
    return this.ausschnitt(-.07,.15,0,.7,.47,.59,.35);
  }
  bauen(W,T){
    W.teil('mikroskop');W.teil('mikronetz6',-.237,0,-.091);
    W.gruppe(s=>s.rohr('schwarz',[[-.191,.026,-.031],[-.16,.009,.083],[-.08,.005,.107],[0,.03,.063]],.002));
    T.licht=W.punkt(.08,'#fffada',0,.048,.03);
    T.glas=W.gruppe(s=>s.kasten('lglinse',.086,.002,.033,0,0,0).kasten('papier',.02,.0022,.03,.032,0,0)
      .kasten('lgfolie',.023,.0023,.019,0,0,0),0,.12,.02);
    T.revolver=W.gruppe(s=>s.zyl('messing',.007,.014,0,0,.009).zyl('schwarz',.006,.005,0,-.009,.009),0,.149,.03);
    this.griff(W.g,[.05,.059,.046],[0,.296,.009],()=> 'Durchs Okular schauen',()=>this.blicke());
    this.ziehgriff(W.g,[.056,.048,.055],[.03,.076,-.055],()=> 'Feintrieb drehen',{entlang:[0,1,0],beginn:()=>this.fokus,zieh:(d,v)=>this.fokus=klemm(v+200*d,30,70)});
  }
  zeigen(T){
    T.glas.position.set(this.x*.023,.12+(this.fokus-45)*.0004,.02+this.y*.022);
    T.revolver.rotation.y=this.obj*2*PI/3;T.licht.visible=this.an;
    const key=[this.nah,this.fokus,this.obj,this.probe,this.x,this.y,this.an,this.skala].join();if(T.alt===key)return;T.alt=key;
    if(!this.nah)return;
    augenfeld(this,g=>{
      if(!this.an)return;
      const zoom=1200*this.gross/180000, unscharf=abs(this.fokus-(50+this.obj*2+[0,1,-1,2,-2,1,-1][this.probe]))*(.8+this.obj);
      // Das Präparat zuerst scharf zeichnen. Tausende einzelne Canvas-Filter
      // blockieren sonst gerade beim kleinsten Objektiv den Browser.
      const bild=T.praeparat??=document.createElement('canvas');
      const ausschnitt=[this.obj,this.probe,this.x,this.y].join();
      if(T.bild!==ausschnitt){
        bild.width=bild.height=1408;
        const g=bild.getContext('2d');
        g.fillStyle='#f8efd3';g.fillRect(0,0,1408,1408);g.translate(704,704);
        g.scale(zoom,zoom);g.translate(-this.x*1000,-this.y*1000);
        if(!this.probe){
          g.fillStyle='#37332b';g.textAlign='center';g.font='44px sans-serif';
          for(let i=-350;i<=350;i++){g.fillRect(10*i,-(i%10?i%5?39:73:95),1.7,i%10?i%5?39:73:95);if(i%10===0)g.fillText(i*10,10*i,55,90);}
        }else if(this.probe>1)zeichneProbe(g,this.probe,this.x*1000,this.y*1000,zoom);
        else for(let j=-38;j<=38;j++)for(let i=-15;i<=15;i++){
          const x=i*244+(j%2)*122,y=j*82;
          if(abs((x-1000*this.x)*zoom)>650+244*zoom||abs((y-1000*this.y)*zoom)>650+86*zoom)continue;
          g.fillStyle='hsl('+(28+8*sin(i*j))+' 56% '+(80+6*cos(i+j))+'%)';
          g.strokeStyle='#995535';g.lineWidth=2.8;
          g.beginPath();g.roundRect(x,y,244,82,16);g.fill();g.stroke();
          g.fillStyle='#894b46';g.beginPath();g.ellipse(x+58+32*cos(j),y+41+14*sin(i),12,8,.35,0,PI*2);g.fill();
          g.fillStyle='#572443';g.beginPath();g.arc(x+56+32*cos(j),y+40+14*sin(i),3,0,PI*2);g.fill();
        }
        T.bild=ausschnitt;
      }
      if(unscharf)g.filter='blur('+min(25,unscharf)+'px)';
      g.drawImage(bild,-704,-704);g.filter='none';
      if(this.skala)massstab(g,this.obj,zoom);
    });
  }
}

export class Woelbspiegel extends Laborplatz {
  constructor(app){super(app,'woelbplatz','Konvex-Konkav-Spiegel',[6.56,22.55],[['woelbspiegel']],'woelbspiegel');}
  get f(){return this.seite?-25:25;}
  get b(){return this.g===this.f?Infinity:this.g*this.f/(this.g-this.f);}
  felderFuer(){
    this.wissen='<li>Beide Seiten des Leybold 463 12 haben 25 cm Brennweite mit entgegengesetztem Vorzeichen. Die Abbildung folgt der paraxialen Spiegelgleichung.</li><li>Ein reelles Bild lässt sich auf dem Schirm auffangen. Bei einem virtuellen Bild schneiden sich nur die rückwärtigen Verlängerungen.</li>';
    Object.assign(this,{seite:0,g:75,schirm:36});
    return [tasten(this.schalter),this.wahl('Spiegelseite','seite',['Konkav','Konvex']),
      this.regler('Gegenstandsweite','g',10,95,.5,'cm',1),this.regler('Schirmabstand','schirm',10,95,.5,'cm',1),
      anzeige('Hauptstrahlen und Spiegelbild',180,(g,b,h)=>this.bild(g,b,h)),
      werte(['Brennweite',()=>this.f+' cm'],['Bildweite',()=>isFinite(this.b)?zahl(this.b,1)+' cm':'∞'],
        ['Bild',()=>!this.an?'aus':!isFinite(this.b)?'im Unendlichen':this.b<0?'virtuell und aufrecht':abs(this.b-this.schirm)<1?'scharf und umgekehrt':'reell · Schirm verschieben']),
      ...this.notizen(['f / cm','g / cm','b / cm'],()=>[zahl(this.f),zahl(this.g,1),isFinite(this.b)?zahl(this.b,1):'∞'])];
  }
  bild(g,b,h){
    maske(g,b,h);const X=225,Y=90,k=2.15,x=X-k*this.g,d=28;
    const linie=(a,y,z,t,f)=>{g.beginPath();g.strokeStyle=f;g.moveTo(a,y);g.lineTo(z,t);g.stroke();};
    linie(3,Y,336,Y,'#92a7b5');linie(X,24,X,158,'#c7e6ff');linie(x,Y,x,Y-d,'#6be8bb');
    g.fillStyle='#ffdc87';g.fillText('F',X-k*this.f,Y+17);g.fillRect(X-k*this.f-2,Y-2,4,4);
    if(!this.an)return;
    for(const [j,color] of ['#ffcc6c','#5ec8ff'].entries()){
      const y=Y-d*(1-j),m=j?d/(this.g*k):d/(this.f*k);
      linie(x,Y-d,X,y,color);linie(X,y,0,y+X*m,color);
      if(this.b<0){g.setLineDash([4,3]);linie(X,y,b,y-(b-X)*m,color);g.setLineDash([]);}
    }
    if(isFinite(this.b))linie(X-k*this.b,Y,X-k*this.b,Y+d*this.b/this.g,'#ef7476');
  }
  bauen(W,T){
    W.gruppe(s=>lineal(s,.97,0,0,0));
    T.spiegel=W.teil('woelbspiegel',.478,0,0);
    T.pfeil=W.gruppe(s=>{fuss(s);s.kasten('lggruen',.009,.069,.009,0,.189,0)
      .zyl('lggruen',.016,.03,0,.235,0,{r2:0});},0,.012,-.041);
    this.griffX(T.pfeil,'g',10,95,-100,'Gegenstand verschieben');
    T.schirm=W.gruppe(s=>{fuss(s,.14);s.kasten('papier',.005,.177,.108,0,.16,0);},0,0,.087);
    T.schirm.rotation.y=.56;
    this.griffX(T.schirm,'schirm',10,95,-100,'Bild scharfstellen');
    T.bild=W.gruppe(s=>s.kasten('lggruen',.004,.065,.005,0,-.032,0).zyl('lggruen',.014,.02,0,-.072,0,{r2:0,rx:PI}),.005,.165,0,T.schirm);
    T.wege=seiten.map(()=>verbindung(W,'#e58537'));
    this.griff(T.spiegel,[.1,.125,.11],[0,.165,0],()=> 'Spiegel wenden',()=>this.seite=1-this.seite);
  }
  zeigen(T){
    T.pfeil.position.x=.478-this.g/100;T.schirm.position.x=.478-this.schirm/100;
    T.spiegel.rotation.y=(this.seite?1:-1)*PI/2;
    T.bild.visible=this.an&&abs(this.b-this.schirm)<1;T.bild.scale.y=klemm(this.b/this.g,.25,1);
    T.wege[0]([T.pfeil.position.x,.21,-.041],[.478,.19,0],this.an);
    T.wege[1]([.478,.19,0],[T.schirm.position.x,.19-.065*this.schirm/this.f,.087],this.an);
  }
}

export class HFGenerator extends Laborplatz {
  constructor(app){super(app,'hfplatz','Hochfrequenzgenerator · 587 40',[5.25,22.55],[['hfquelle']],'hfgenerator');}
  optionen(){
    const f=this.freq*1e6;
    return {an:this.an,zeit:17,volt:[5,5],kurven:this.an?[{f,volt:5,lage:0,y:t=>1.48*(1-this.d/30)*sin(2*PI*f*t)}]:[]};
  }
  felderFuer(){
    this.wissen='<li>Die beiden parallel geführten Antennen koppeln das Signal lose in den Eingang des Oszilloskops ein. Der Abstand verändert vor allem die Amplitude. Die Amplituden sind Modellwerte.</li><li>Bei 0,5 µs pro Kästchen entsprechen zehn Kästchen 5 µs. Zähle die Perioden und bestimme f = N / Δt.</li>';
    Object.assign(this,{band:0,freq:2,d:6});
    return [tasten(this.schalter),this.wahl('Frequenzbereich','band',['1,5 – 4,5 MHz','4 – 10 MHz'],i=>{
      this.band=i;this.freq=i?4:2;
    }),...[0,1].map(i=>({...this.regler('Generator','freq',i?4:1.5,i?10:4.5,.1,'MHz',1),wenn:()=>i===this.band})),
    this.regler('Antennenabstand','d',1,26,.5,'cm',1),
    anzeige('Oszilloskop · 0,5 µs pro Kästchen',245,(g,b,h)=>maleSchirm(g,b,h,this.optionen())),
    werte(['Zeitbasis',()=>'0,5 µs / DIV'],['Periodendauer',()=>zahl(1000/this.freq,1)+' ns']),
    ...this.notizen(['f / MHz','T / ns','d / cm'],()=>[zahl(this.freq,1),zahl(1000/this.freq,1),zahl(this.d,1)])];
  }
  bauen(W,T){
    W.teil('hfquelle',-.387,0,-.045);
    W.gruppe(s=>hm205(s,false),.381,0,-.044);
    T.scope=hmteile(W,.381,-.044);
    const [dx,y,dz]=hmort(BNC.I,.022);
    T.bnc=[.381+dx,y,dz-.044];
    W.gruppe(s=>{
      s.zyl('schwarz',.007,.036,-.337,.156,.075,tief);
      s.zyl('chrom',.008,.022,T.bnc[0],y,dz-.055,{...tief,rx:PI/2-HM.neig})
        .zyl('schwarz',.006,.023,T.bnc[0],y+.001,dz-.034,tief);
      lineal(s,.30,0,0,.063);
      s.kasten('hammer',.32,.014,.078,0,.007,0);
      for(const v of seiten)s.kasten('lgelox',.317,.004,.004,0,.015,v*.026);
    });
    T.stab=seiten.map(v=>W.gruppe(s=>{
      s.kasten('labnavy',.009,.014,.067,0,.022,0)
        .zyl('labpapier',.0045,.033,0,.044,0)
        .zyl('chrom',.0026,.234,0,.174,0, {n:24})
        .zyl('messing',.004,.012,0,.06,0)
        .zyl(v<0?'labrot':'schwarz',.0036,.013,0,.286,0)
        .zyl('schwarz',.004,.021,.01*v,.054,0,quer)
        .kasten('labrot',.002,.002,.033,0,.018,.045);
    }));
    this.griffX(T.stab[1],'d',1,26,100,'Empfangsantenne verschieben',[.05,.29,.05],[0,.145,0]);
    T.kabel=seiten.map(()=>kabelbogen(W,'#25262a',.0032));
  }
  zeigen(T){
    const x=-.13+this.d/100;
    T.stab[0].position.x=-.13;T.stab[1].position.x=x;
    T.kabel[0]([-.337,.156,.09],[-.333,.15,.141],[-.295,.08,.184],
      [-.263,.01,.169],[-.209,.008,.13],[-.183,.023,.06],[-.168,.052,.006],[-.15,.054,0]);
    const [a,b,c]=T.bnc;
    T.kabel[1]([a,b,c+.016],[a,b,.209],[a-.039,.018,.244],[.211,.008,.228],
      [.182,.008,.16],[.162,.008,.1],[x+.038,.036,.034],[x+.02,.054,0]);
    const key=[this.an,this.freq,this.d].join();if(key!==T.alt){T.scope(this.optionen());T.alt=key;}
  }
}
