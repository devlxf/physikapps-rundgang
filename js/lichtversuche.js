import * as THREE from 'three';
import { Laborplatz, werte, anzeige, verbindung, schalt, diagramm } from './laborplatz.js';
import { tasten, knopf } from './messgeraete.js';
import { zahl, leuchten, klemm } from './versuchsaufbau.js';
import { leinwand } from './material.js';
import { bild, schrift, tief, quer, seiten } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { bildschirm } from './lichtbank.js';
import { fuss, lineal } from './schranklabor.js';
import { wanne, faecherlicht, fluegel, leuchtF, linse4, blendenring, punkteF, antrieb4, rad4 } from './lichtfach.js';
import { GLASKANTE, GLASHOEHE, glasweg, schirmtreffer, grad, snell, bildlage, schnittweite, prisma, geradsicht, scheinfrequenz, mischung } from './lichtwege.js';
import { HG, spektrum } from './wellenoptik.js';
import { farbe } from './spektren.js';

const {PI,sin,cos,tan,abs,min,max,round}=Math;
const winkel=a=>a==null?'Totalreflexion':zahl(a,1)+'°';
const kreis=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();};
const liste=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function neu(T,a,zeichne){
  const k=a.join();if(k===T.alt)return;
  T.alt=k;const t=T.tex,c=t.image;
  zeichne(c.getContext('2d'),c.width,c.height);t.needsUpdate=true;
}
function punkt(W,x,y,z,c,r=.005,parent){
  return W.eben(new THREE.SphereGeometry(r,16,12),leuchten({color:c}),x,y,z,parent);
}
function aktion(p,g,m,o,b){
  p.griff(g,m,o,()=>b,()=>p.an=!p.an);
}

export class Wasserplatz extends Laborplatz {
  constructor(app){super(app,'wasserplatz','Licht in der Wanne',[2.86,21.4],[['wanne4'],['wanne4']],'wanne4');}
  get n(){return [1.333,1.516][this.medium];}
  get beta(){return snell(this.alpha,this.n,1);}
  felderFuer(i){
    Object.assign(this,{an:true,alpha:i?48:42,pegel:125,einzel:i,medium:0,lot:!!i});
    this.hinweis='Ziehe die runde Lampe nach rechts, um den Einfallswinkel zu vergrößern. Die Messwerte gelten für den mittleren Strahl.';
    this.wissen='<li>Die weiße Platte macht die Strahlwege sichtbar. Der Winkel zum Lot bleibt bei der Reflexion gleich.</li><li>An der Oberfläche gilt n sin α = sin β. Oberhalb des Grenzwinkels gibt es keinen durchgehenden Strahl mehr. Die Helligkeiten sind schematisch.</li>';
    return [tasten(this.schalter,schalt(this,'lot','Lot zeigen','Lot ausblenden')),
      this.wahl('Licht','einzel',['Neun Strahlen','Einzelstrahl']),
      this.regler('Einfallswinkel α','alpha',0,65,.1,'°',1),
      this.regler('Füllhöhe','pegel',110,140,1,'mm'),
      this.wahl('Modell','medium',['Wasser → Luft','Glas → Luft']),
      werte(['Reflexion',()=>winkel(this.alpha)],['Brechung β',()=>winkel(this.beta)],['Brechzahl',()=>zahl(this.n,3)]),
      this.sicht(['Von vorn','Aufbau']),
      ...this.notizen(['n','α','Reflexion','β'],()=>[zahl(this.n,3),winkel(this.alpha),winkel(this.alpha),this.beta==null?'–':winkel(this.beta)])];
  }
  bauen(W,T){
    W.gruppe(s=>{wanne(s);for(let i=0;i<2;i++)s.rohr('lggelb',[[-.138,.018+.016*i,0],[-.153,.016,.034],[-.155-.016*i,.004,.09],[-.205,.008,.072],[-.223,.04,.05]],.0022);
    s.kasten('hammer',.1,.07,.111,-.221,.035,-.01);});
    T.wasser=W.gruppe(s=>s.kasten('wasser4',.26,.1,.029,0,.05,0).kasten('labglas',.259,.0009,.003,0,.1,.018),0,.058,0);
    T.lampe=W.gruppe(s=>{faecherlicht(s);s.rohr('schwarz',[[0,-.06,.03],[.008,-.088,.03],[.045,-.091,.02],[.052,-.079,0]],.002);},-.079,.107,0);
    this.griffX(T.lampe,'alpha',0,65,363,'Strahlenfächer drehen',[.095,.095,.04],[0,0,.032],x=>this.alpha=round(10*x)/10);
    T.licht=W.punkt(.135,'#ffb84d',-.079,.107,.023);
    T.lot=verbindung(W,'#326695',.0006);
    T.wege=liste(9,i=>['#ffefb0','#ffca68','#fff7cc'].map(c=>verbindung(W,c,i===4?.00115:.00073)));
    T.skala=W.gruppe(s=>{for(let i=-12;i<=12;i++){
      const a=i*5*grad;
      for(const v of seiten)s.kasten('labblau',.0006,i%2?.002:.004,.0006,.036*sin(a),v*.036*cos(a),0,0,0,-v*a);
    }});
  }
  zeigen(T){
    const Y=.058+this.pegel/1000,X=-.079,H=.107,Z=.022;
    T.wasser.scale.y=this.pegel/100;T.licht.visible=this.an;
    T.skala.visible=this.lot&&this.an;
    T.wege.forEach(([hin,ref,aus],j)=>{
      const a=this.alpha+(j-4)*8,u=tan(a*grad),x=X+(Y-H)*u;
      const an=this.an&&(!this.einzel||j===4)&&a>=-32&&a<90;
      const rand=u<0?-.13:.13,treffer=a<90&&x>=-.13&&x<=.13;
      const P=[x,Y,Z],ende=(t,h)=>{const d=min(abs(h),abs(((t<0?-.13:.13)-x)/(t||1e-10)));return [x+d*t,Y+Math.sign(h)*d,Z];};
      hin([X,H,Z],treffer?P:[rand,H+(rand-X)/u,Z],an);
      ref(P,ende(u,.059-Y),an&&treffer);
      const b=snell(a,this.n,1);
      aus(P,ende(tan(b*grad),.282-Y),an&&treffer&&b!==null);
      if(j===4){T.lot([x,Y-.053,Z],[x,Y+.058,Z],this.lot&&an);T.skala.position.set(x,Y,Z);}
    });
  }
  blick(){return this.nah?this.ausschnitt(-.058,.145,0,.58,.398,-.35,.24):this.ausschnitt(0,.153,.015,.425,.324,0,.012);}
}

export class Blitzfach extends Laborplatz {
  constructor(app){super(app,'blitzfach','PHYWE 21805.93',[5.25,21.35],[['motor4','blitz4']],'blitz4');}
  get f(){return this.bereich===3?this.motor:this.blitz;}
  get schein(){return scheinfrequenz(this.motor,this.f);}
  felderFuer(){
    Object.assign(this,{motor:960,blitz:948,bereich:0,phase:0,stopp:false});
    this.hinweis='Die Scheibe zeigt die abgetastete Bewegung. Der Bildschirm blitzt dabei nicht. Mit Einzelschritt siehst du zwei aufeinanderfolgende Positionen.';
    this.wissen='<li>Die Xenonröhre leuchtet im Mittel nur 15 µs. Bei ganzzahligen Umdrehungen zwischen den Aufnahmen bleibt die Marke an derselben Stelle.</li><li>Ein geringfügig höherer Blitztakt kehrt den scheinbaren Drehsinn um. Extern liefert ein Geber einmal je Umlauf einen Impuls.</li>';
    const bereiche=[[150,1200],[1000,5000],[4500,18000]];
    return [tasten(this.schalter,schalt(this,'stopp','Anhalten','Weiter'),knopf('Einzelschritt',()=>{this.an=this.stopp=true;this.phase+=2*PI*this.motor/this.f;})),
      this.regler('Motor','motor',180,3600,1,'U/min'),
      this.wahl('Auslösung','bereich',['I','II','III','Extern'],j=>{this.bereich=j;if(j<3)this.blitz=klemm(this.blitz,...bereiche[j]);}),
      ...bereiche.map(([a,b],i)=>({...this.regler('Blitze pro Minute','blitz',a,b,1,''),wenn:()=>i===this.bereich})),
      werte(['Blitzfrequenz',()=>zahl(this.f/60,2)+' Hz'],['Scheinbare Drehung',()=>!this.an?'aus':!this.schein?'Stillstand':zahl(abs(this.schein),2)+' Hz '+(this.schein>0?'vorwärts':'rückwärts')]),
      this.sicht(['Aufbau','Markierung','Gerät']),
      ...this.notizen(['U/min','Blitze/min','scheinbar / Hz'],()=>[this.motor,this.f,zahl(this.schein,2)])];
  }
  bauen(W,T){
    W.gruppe(antrieb4,-.17,0,-.09);T.rad=W.gruppe(rad4,-.17,.134,-.09);
    W.teil('blitz4',.183,0,.115);
    T.zeiger=W.gruppe(s=>s.kasten('labrot',.003,.022,.002,0,.013,0),.153,.085,.202);
    T.taste=W.gruppe(s=>s.kasten('lgelox',.016,.014,.003,0,0,0),.223,0,.188);
    T.glanz=W.punkt(.13,'#fff4cf',.063,.087,.115);
    T.kabel=W.gruppe(s=>s.rohr('lgelox',[[.201,.041,.18],[.2,.022,.229],[.127,.005,.238],[-.014,.005,.172],[-.029,.004,.011],[-.061,.017,-.093]],.002));
    aktion(this,T.rad,[.23,.23,.012],[0,0,0],'Motor und Stroboskop schalten');
  }
  zeigen(T,dt){
    if(this.an&&!this.stopp)this.phase=(this.phase+dt*2*PI*this.schein)%(2*PI);
    T.rad.rotation.z=-this.phase;T.glanz.visible=this.an;
    T.kabel.visible=this.bereich===3;T.taste.position.y=.131-.019*([3,2,1,0][this.bereich]);
    const [a,b]=[[150,1200],[1000,5000],[4500,18000],[0,1]][this.bereich];
    T.zeiger.rotation.z=this.bereich===3?0:2.6-5.2*(this.f-a)/(b-a);
  }
  blick(){return this.nah===2?this.ausschnitt(.183,.091,.16,.29,.21,-.37,.22):this.nah?this.ausschnitt(-.17,.134,-.09,.36,.28,0,0):this.ausschnitt(0,.119,.02,.835,.42,-.33,.36);}
}

export class Spiegelfach extends Laborplatz {
  constructor(app){super(app,'spiegelfach','Spiegel und Winkelscheibe',[6.56,21.35],[['plan4','winkel4','haft4'],['klapp4'],['rund4']],'plan4');}
  get phi(){return [120,90,72,60,45,36,30][this.index];}
  get bild(){return bildlage(100,this.g);}
  felderFuer(i){
    Object.assign(this,{an:true,a:30,dreh:0,index:1,g:240});
    this.hinweis=['Drehe die Spiegelplatte. Die blaue Linie markiert das Lot.','Die blauen Punkte zeigen die virtuellen Bildorte in der Draufsicht.','Ziehe das leuchtende F zum Spiegel. Blaue Linien sind rückwärtige Verlängerungen.'][i];
    this.wissen=['<li>Die Winkelscheibe zeigt die Richtung relativ zur ungedrehten Stellung. Für den Einfallswinkel zählt das mitgedrehte Lot.</li>',
      '<li>Bei den gewählten Teilern von 360° und mittiger Quelle entstehen 360° / φ − 1 virtuelle Bilder. Die reale Quelle ist gelb markiert.</li>',
      '<li>Für den Modellspiegel mit f = 100 mm gilt 1/f = 1/g + 1/b. Bei negativem b ist das Bild virtuell, bei g = f laufen die reflektierten Strahlen parallel.</li>'][i];
    const felder=[
      ()=>[this.regler('Quelle zum festen Lot','a',0,60,1,'°'),this.regler('Spiegeldrehung','dreh',-18,18,1,'°'),
        werte(['Einfallswinkel',()=>winkel(abs(this.a+this.dreh))],['Reflexionswinkel',()=>winkel(abs(this.a+this.dreh))],['Drehung des Strahls',()=>winkel(2*this.dreh)]),
        ...this.notizen(['Quelle','Spiegel','Strahl'],()=>[this.a,this.dreh,this.a+2*this.dreh].map(winkel))],
      ()=>[this.wahl('Öffnungswinkel','index',[120,90,72,60,45,36,30].map(x=>x+'°')),
        werte(['Spiegelbilder',()=>360/this.phi-1]),...this.notizen(['Winkel','Bilder'],()=>[this.phi,360/this.phi-1])],
      ()=>[this.regler('Gegenstandsweite g','g',40,300,1,'mm'),
        werte(['Bildweite',()=>this.g===100?'∞':zahl(this.bild.b,1)+' mm'],['Bild',()=>this.g===100?'im Unendlichen':this.g<100?'virtuell · aufrecht':'reell · umgekehrt']),
        ...this.notizen(['g / mm','b / mm','Maßstab'],()=>[this.g,...(this.g===100?['∞','–']:[zahl(this.bild.b,1),zahl(this.bild.m,2)])])]
    ];
    return [tasten(this.schalter),this.sicht(['Aufbau',i===2?'Strahlengang':'Draufsicht']),...felder[i]()];
  }
  bauen(W,T){
    T.gruppen=liste(3,()=>W.gruppe(()=>{}));
    const [P,K,R]=T.gruppen;
    W.gruppe(s=>{s.zyl('labblech',.143,.012,0,.006,0,{n:80});bild(s,'grad4',.28,.28,0,.0122,0,-PI/2);},0,0,0,P);
    T.spiegel=W.teil('plan4',0,.013,0,P);
    T.box=W.gruppe(s=>s.kasten('lgelox',.071,.048,.095,0,.024,0).zyl('metall',.013,.018,0,.026,-.048,tief),0,0,0,P);
    T.wege=['#f87929','#e64b23','#1771ad'].map(c=>verbindung(W,c,.0014,P));
    T.fl=seiten.map(()=>W.gruppe(fluegel,0,0,0,K));
    W.gruppe(s=>s.zyl('messing',.004,.2,0,.1,0).zyl('hammer',.147,.007,0,.0035,0,{n:56}),0,0,0,K);
    T.bilder=liste(12,i=>punkt(W,0,.015,0,i?'#5dbfff':'#ffb526',.008,K));
    T.hohl=W.teil('rund4',.07,0,0,R);T.hohl.rotation.y=-PI/2;
    T.obj=W.gruppe(s=>leuchtF(s,.007),0,.079,0,R);
    T.stiel=W.gruppe(s=>s.zyl('metall',.003,.064,0,.032,0).zyl('hammer',.021,.009,0,.005,0),0,0,0,R);
    T.abb=W.gruppe(()=>{},0,.079,.006,R);
    for(const [x,y] of punkteF)punkt(W,(x-1)*.007,(y-2.5)*.007,.019,'#55cfff',.0021,T.abb);
    W.gruppe(s=>{lineal(s,.61,0,0,.048);s.zyl('labrot',.003,.01,-.03,.005,0);},0,0,0,R);
    T.rays=liste(6,i=>verbindung(W,i>3?'#5494f7':'#ffc750',.0009,R));
    this.ziehgriff(T.obj,[.04,.054,.04],[0,0,0],()=> 'Abstand zum Spiegel ändern',{entlang:[1,0,0],beginn:()=>this.g,zieh:(d,x)=>this.g=klemm(round(x-1000*d),40,300),wenn:()=>this.art===2});
  }
  zeigen(T){
    T.gruppen.forEach((g,i)=>g.visible=i===this.art);
    const ort=(a,l,y=.026)=>[sin(grad*a)*l,y,cos(grad*a)*l];
    T.spiegel.rotation.y=this.dreh*grad;T.box.rotation.y=-this.a*grad;T.box.position.set(...ort(-this.a,.208,0));
    const P=[0,.026,0];
    T.wege[0](ort(-this.a,.154),P,this.an);T.wege[1](P,ort(this.a+2*this.dreh,.14),this.an);
    T.wege[2](P,ort(this.dreh,.14),this.an);
    T.fl.forEach((g,i)=>g.rotation.y=seiten[i]*this.phi*grad/2);
    T.bilder.forEach((b,i)=>{b.visible=this.an&&i<360/this.phi;b.position.set(...ort(i*this.phi,.094,.018));});
    const {b,m}=this.bild,h=.0175,y=.079,x=.07,g=this.g/1000;
    T.obj.position.x=x-g;T.stiel.position.x=x-g-.007;
    T.abb.visible=this.an&&abs(b)<385;
    if(T.abb.visible){T.abb.position.x=x-b/1000;T.abb.scale.set(m,m,1);}
    for(const i of [0,1]){
      const A=[x-g,y+h,0],B=[x,y+(i?0:h),0],t=i?h/g:h/.1;
      T.rays[i](A,B,this.an);
      const dist=min(.35,(B[1]-.004)/t);
      T.rays[i+2](B,[x-dist,B[1]-dist*t,0],this.an);
      T.rays[i+4](B,[x+.28,B[1]+.28*t,0],this.an&&b<0);
    }
  }
  blick(){return this.art===2?this.ausschnitt(.02,.078,0,.76,.26,0,this.nah?.04:.41):
    this.ausschnitt(0,.048,this.art?0:.04,.54,.42,0,this.nah?1.55:.93);}
}

export class Linsenfach extends Laborplatz {
  constructor(app){super(app,'linsenfach','Linsen und Blenden',[5.25,18.95],
    [['holz4','leuchtf4','schirm4','satz4mittel','satz4klein','satz4objektiv','satz4quer','satz4spalt','blende'],['satz4gross','satz4loch','blenden4']],'fabbild4');}
  get f(){return this.linse?150:100;}
  get radien(){return [[6,17,29,36],[4,6,8,10],[28,31,34,37]][this.stop];}
  felderFuer(i){
    Object.assign(this,{an:true,g:300,b:i?150:270,linse:1,stop:i?1:0});
    this.hinweis='Ziehe den Schirm auf der Bank. Der Abstand wird von der Linsenmitte aus gemessen.';
    this.wissen=i?'<li>LEYBOLD 461 60. Die Ringblende hat eine Öffnung von 20 mm. Die 55-mm-Mittelscheibe lässt nur die Randstrahlen durch.</li><li>Modellrechnung für parallele Strahlen an einer plankonvexen Linse mit n = 1,516, Durchmesser 75 mm und Brennweite 150 mm. Die Lupe zeigt einen 28 mm breiten Ausschnitt.</li>':
      '<li>Ein scharfes Bild entsteht bei b = f g / (g − f). Blende und Höhe der Lämpchen bestimmen die Größe des Zerstreuungskreises und des Bilds.</li><li>Das F erscheint auf dem Schirm punktgespiegelt. Das Modell nutzt die Näherung der dünnen Linse.</li>';
    return [tasten(this.schalter),this.sicht(['Bank','Schirm','Linse']),
      ...(i?[this.wahl('Blendenpaar 461 60','stop',['Offen','Ringblende','Mittelscheibe'])]:
        [this.wahl('Brennweite','linse',['100 mm','150 mm']),this.regler('Gegenstandsweite g','g',240,440,5,'mm')]),
      this.regler('Schirmabstand b','b',i?95:110,i?176:430,i?.5:1,'mm',i?1:0),
      anzeige(i?'Fleck in der Lupe · 28 mm':'Schirmbild',161,(g,b,h)=>g.drawImage(this.T.tex.image,(b-h)/2,0,h,h)),
      werte(...(i?[['Schnittweiten',()=>zahl(schnittweite(this.radien[3]),1)+' – '+zahl(schnittweite(this.radien[0]),1)+' mm']]:
        [['Vergrößerung bei Schärfe',()=>zahl(abs(bildlage(this.f,this.g).m),2)+' ×']])),
      ...this.notizen(i?['Blende','b / mm']:['f / mm','g / mm','b / mm'],()=>i?[['offen','Ring','Mitte'][this.stop],zahl(this.b,1)]:[this.f,this.g,this.b])];
  }
  bauen(W,T){
    W.gruppe(s=>{lineal(s,1.04,0,0,.107);s.kasten('hammer',1,.027,.059,0,.016,0);});
    T.obj=W.teil('leuchtf4');T.obj.rotation.y=PI/2;
    T.glanz=punkteF.map(([x,y])=>W.punkt(.036,'#ffe876',(x-1)*.041,.198+(y-2.5)*.041,.028,T.obj));
    T.lampe=W.gruppe(s=>s.kasten('lgelox',.147,.107,.116,0,.198,0).kasten('klotz',.14,.145,.12,0,.0725,0)
      .zyl('lglinse',.045,.013,.078,.198,0,quer),-.329,0,0);
    T.linsen=[.03,.0375].map(r=>W.gruppe(s=>{fuss(s,.1);linse4(s,r,.198);}));T.linsen.forEach(t=>t.rotation.y=PI/2);
    T.blenden=seiten.map(v=>W.gruppe(s=>blendenring(s,v<0?.0415:.0275,v<0?.01:0,0,.198,0),-.013));
    T.blenden.forEach(g=>g.rotation.y=PI/2);
    T.schirm=W.teil('schirm4');T.schirm.rotation.y=-PI/2;
    T.tex=leinwand(800,800,()=>{});bildschirm(W,.237,.237,0,.198,.003,T.tex,0,T.schirm);
    T.strahlen=liste(8,()=>[verbindung(W,'#ffe674',.00084),verbindung(W,'#ffb949',.0008)]);
    this.ziehgriff(T.schirm,[.25,.327,.035],[0,.16,0],()=> 'Schirm scharf stellen',{entlang:[1,0,0],beginn:()=>this.b,
      zieh:(d,x)=>this.b=this.art?klemm(round((x+d*1000)*2)/2,95,176):klemm(round(x+d*1000),110,430)});
  }
  zeigen(T){
    const i=this.art,b=this.b,g=this.g,h=.198;
    T.schirm.position.x=b/1000;T.obj.position.x=-g/1000-.023;
    T.obj.visible=!i;T.glanz.forEach(p=>p.visible=this.an);T.lampe.visible=!!i;
    T.linsen.forEach((q,j)=>q.visible=j===this.linse);T.blenden.forEach((q,j)=>q.visible=j+1===this.stop);
    T.strahlen.forEach(([a,e],j)=>{
      const r=this.radien[j>>1]*seiten[j%2],start=i?0:.0205,z=i?schnittweite(r):bildlage(this.f,g).b;
      const B=[0,h+r/1000,0];
      a([i?-.248:-g/1000,h+start,0],B,this.an&&(i||abs(r)<30));
      e(B,[b/1000,h+r/1000*(1-b/z)-start*b/g,0],this.an&&(i||abs(r)<30));
    });
    neu(T,[i,this.an,this.stop,g,b,this.f],(c,w)=>{
      c.fillStyle='#182331';c.fillRect(0,0,w,w);if(!this.an)return;
      c.globalCompositeOperation='lighter';
      if(i){
        for(let r=.25;r<37.5;r+=.25){
          if(this.stop===1&&r>10||this.stop===2&&r<27.5)continue;
          const radius=abs(1-b/schnittweite(r))*r*w/28;
          c.strokeStyle='rgba(255,215,119,.126)';c.lineWidth=8;c.beginPath();c.arc(400,400,2+radius,0,2*PI);c.stroke();
        }
      }else{
        const r=max(3,120*abs(1-b/bildlage(this.f,g).b)),d=b/g*.041/.237*w;
        for(const [x,y] of punkteF){
          const X=400-(x-1)*d,Y=400+(y-2.5)*d;
          c.globalAlpha=min(1,23/r);kreis(c,X,Y,8+r,'#ffbd55');kreis(c,X,Y,5+.6*r,'#fff2a1');
        }
      }
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
    });
  }
  blick(){return this.nah===1?this.ausschnitt(this.b/1000,.198,0,.346,.285,-PI/2,.016,.085):this.nah===2?this.ausschnitt(0,.198,0,.207,.16,-1.13,.185,.07):this.ausschnitt(-.024,.16,0,1.21,.56,-.52,.38);}
}

// Das Spaltbild wird auf dem Schirm vergrößert. Die Winkelwerte beziehen sich auf das Prisma.
const nmListe=[415,435.8,461,486.1,510,530,546.1,565,577,589.3,612,630,656.3,680];
function lichtquelle(W,x,h,z){
  const g=W.gruppe(s=>{fuss(s,h-.043);s.kasten('lgelox',.139,.091,.088,0,h,0)
    .zyl('metall',.026,.03,.08,h,0,quer).zyl('lglinse',.022,.008,.097,h,0,quer);
    for(let i=0;i<9;i++)s.kasten('alu',.003,.045,.002,.006-i*.008,h,.044);},x,0,z);
  return g;
}
export class Prismenfach extends Laborplatz {
  constructor(app){super(app,'prismenfach','Prismen und Dispersion',[1.55,20.25],
    [['geradsicht4'],['hohl4','becher4'],['schmal4'],['umkehr4']],'geradsicht4');}
  felderFuer(i){
    Object.assign(this,{an:true,nm:i===1?486:550,stoff:1,schlitz:1,quelle:0,vereint:false,umkehr:0});
    this.hinweis=this.v.schritte[0];
    this.wissen=[
      'Kronglas, Flintglas und Kronglas lenken die gelbe Bezugslinie insgesamt kaum ab. Die Dispersion bleibt erhalten. Die Schirmansicht zeigt die Linien als vergrößerten Ausschnitt. Die Glasdaten sind Näherungswerte.',
      'Das Hohlprisma hat eine gleichseitige Grundfläche mit 60 mm Kantenlänge. Bei minimaler Ablenkung folgt aus dem Messwinkel δ die Brechzahl n = 2 sin((60° + δ) / 2). Die Modellwerte für den Ester beruhen auf nD = 1,55982 und nF − nC = 0,028.',
      'Das 5 mm schmale Prisma lenkt einen Teil des Spektrums um etwa 7° ab. Die beiden Farben sind im Modell additive RGB-Komplemente. Die Flecke zeigen das Ergebnis nach Bündelung.',
      'Das rechtwinklig-gleichschenklige Umkehrprisma aus BK7 hat 40 mm lange Katheten. Beide Strahlen sind zur Unterscheidung eingefärbt. Bei doppelter Reflexion tauschen sie die Seiten.'
    ].map(t=>'<li>'+t+'</li>')[i];
    const f=[
      ()=>[this.wahl('Beleuchtung','quelle',['Weißlicht','Quecksilber','Natrium']),this.regler('Spaltbreite','schlitz',.2,5,.1,'mm',1),
        werte(['Bezugslinie',()=>'589,3 nm · 0°'])],
      ()=>[this.wahl('Füllung','stoff',['Luft','Wasser','Zimtsäureethylester']),
        this.regler('Wellenlänge','nm',405,680,1,'nm'),
        werte(['Ablenkung δ',()=>zahl(prisma(this.nm,this.stoff),2)+'°']),
        ...this.notizen(['Füllung','λ / nm','δ'],()=>[['Luft','Wasser','Ester'][this.stoff],this.nm,zahl(prisma(this.nm,this.stoff),2)])],
      ()=>[this.regler('Ausgewählte Farbe','nm',420,660,1,'nm'),tasten(schalt(this,'vereint','Teilbündel vereinigen','Teilbündel trennen'))],
      ()=>[this.wahl('Strahlengang','umkehr',['Eine Reflexion','Zwei Reflexionen']),
        werte(['Grenzwinkel',()=>winkel(snell(90,1,1.516))],['Einfallswinkel',()=>'45°'],['Umlenkung',()=>this.umkehr?'180°':'90°'])]
    ];
    return [tasten(this.schalter),this.sicht(['Aufbau',i===3?'Prisma':'Schirm','Von oben']),...f[i](),
      ...(i===3?[]:[anzeige('Schirmbild',141,(g,b,h)=>g.drawImage(this.T.tex.image,0,0,b,h))])];
  }
  bauen(W,T){
    T.quelle=lichtquelle(W,-.389,.155,0);
    T.tisch=W.gruppe(s=>{fuss(s,.112);s.zyl('hammer',.091,.011,0,.117,0,{n:48});},0,0,0);
    T.p=['geradsicht4','hohl4','schmal4','umkehr4'].map(id=>W.teil(id,0,.123,0));
    T.p[0].position.y=.133;T.p[3].position.y=.135;
    T.basis=W.gruppe(s=>{fuss(s,.13);s.zyl('hammer',.043,.006,0,.132,0);});
    T.fuell=W.gruppe(s=>s.zyl('wasser4',.032,.053,0,.15,0,{n:3,ry:PI}));
    T.optik=W.gruppe(s=>{fuss(s,.145);s.kasten('lgelox',.012,.07,.07,0,.155,0);},-.195,0,0);
    T.tex=leinwand(1200,500,()=>{});
    T.schirm=W.gruppe(s=>{fuss(s,.107);s.kasten('lgelox',.008,.124,.289,0,.155,0);});
    bildschirm(W,.279,.116,-.0045,.155,0,T.tex,-PI/2,T.schirm);
    T.ein=verbindung(W,'#fff2c2',.0016);
    T.aus=verbindung(W,'#fffbd9',.0013);
    T.farben=nmListe.map(n=>[verbindung(W,farbe(n),.00094),verbindung(W,farbe(n),.00094)]);
    T.knick=seiten.map(v=>liste(3,()=>verbindung(W,v>0?'#62dffa':'#ffc333',.00086)));
    T.kegel=punkt(W,0,.155,0,'#fff',.003);
    aktion(this,T.quelle,[.155,.13,.1],[0,.145,0],'Licht schalten');
    this.ziehgriff(T.p[2],[.042,.07,.05],[0,.027,0],()=> 'Prisma durch das Spektrum schieben',
      {entlang:[0,0,1],beginn:()=>this.nm,zieh:(d,x)=>this.nm=klemm(round(x+d*3000),420,660),wenn:()=>this.art===2});
  }
  zeigen(T){
    const i=this.art,n=this.nm,h=.155,w=prisma(n,this.stoff)*grad;
    const aktiv=this.an&&i!==3,kurz=i===2;
    T.p.forEach((g,j)=>g.visible=i===j);T.schirm.visible=i!==3;
    T.optik.visible=i!==3;T.tisch.visible=i!==3;T.basis.visible=i===3;
    T.fuell.visible=i===1&&!!this.stoff;T.fuell.rotation.y=T.p[1].rotation.y=-w/2;
    const x=i===1?.26*cos(w):.323,z=i===1?.26*sin(w):0;
    T.schirm.position.set(x,0,z);T.schirm.rotation.y=i===1?-w:0;
    T.ein([-.29,h,0],[kurz?-.195:0,h,0],aktiv);
    T.aus([0,h,0],[x-.005*cos(w),h,z-.005*sin(w)],i===1&&this.an);
    T.kegel.visible=i===1&&this.an;T.kegel.material.color.set(farbe(n));T.kegel.position.set(x-.008,h,z);
    T.p[2].position.z=(n-540)/3000;
    T.farben.forEach(([a,b],j)=>{
      const nm=nmListe[j],verschoben=kurz&&abs(nm-n)<16&&!this.vereint;
      const an=aktiv&&(kurz||i===0&&(!this.quelle||this.quelle===1&&HG.some(([u])=>abs(nm-u)<1)));
      const mitte=kurz?(nm-540)/3000:0;
      const feld=kurz?0:-geradsicht(nm)*grad;
      a([-.195,h,0],[0,h,mitte],kurz&&this.an);
      const ziel=kurz?(this.vereint?0:verschoben?-.063:.063):x*tan(feld);
      b([0,h,mitte],[x-.005,h,ziel],an||(aktiv&&i===0&&this.quelle===2&&nm===589.3));
    });
    T.p[3].rotation.y=this.umkehr?-3*PI/4:0;
    T.knick.forEach((r,j)=>{
      const d=(j===0?.004:.01),p=this.umkehr?
        [[-.283,h,d],[.02*Math.SQRT2-d,h,d],[.02*Math.SQRT2-d,h,-d],[-.264,h,-d]]:
        [[-.283,h,d],[-d,h,d],[-d,h,-.188]];
      r.forEach((f,k)=>f(p[k],p[k+1],i===3&&this.an&&k<p.length-1));
    });
    neu(T,[i,n,this.vereint,this.stoff,this.an,this.quelle,this.schlitz],(g,b,h)=>{
      g.fillStyle='#0c1521';g.fillRect(0,0,b,h);if(!this.an)return;
      if(!i){
        for(let j=40;j<1160;j++){
          const nm=390+(j-40)/1080*310;
          g.fillStyle=farbe(nm);g.globalAlpha=this.quelle?min(1,spektrum(nm,this.quelle===1?0:4,this.schlitz*1.35)):.89;
          g.fillRect(j,94,1,240);
        }
        g.globalAlpha=1;
        for(let v=400;v<=700;v+=50){const x=40+(v-390)/310*1080;g.fillStyle='#9bbaca';g.fillRect(x,350,2,26);schrift(g,v,x,405,30,'white');}
        schrift(g,'λ in nm',600,463,30,'#cadef7');
      }else if(i===1){
        kreis(g,600,219,65,farbe(n));schrift(g,zahl(n)+' nm   ·   δ = '+zahl(w/grad,2)+'°',600,411,45,'white');
      }else if(i===2){
        const c=new THREE.Color(farbe(n)),m=new THREE.Color(1-c.r,1-c.g,1-c.b);
        if(this.vereint)kreis(g,600,235,118,'white');
        else {kreis(g,330,232,109,c.getStyle());kreis(g,870,232,109,m.getStyle());}
        schrift(g,this.vereint?'Vereinigtes Licht':'Teilbündel                     Restlicht',600,421,44,'#e1edf9');
      }
    });
  }
  blick(){
    if(this.nah===1&&this.art!==3){
      const p=this.T.schirm;return this.ausschnitt(p.position.x,.155,p.position.z,.343,.193,-PI/2+p.rotation.y,.01,.104);
    }
    if(this.art===3&&this.nah===1)return this.ausschnitt(0,.155,0,.145,.107,0,1.52,.09);
    return this.ausschnitt(-.046,.134,0,1.06,.54,this.nah?0:-.43,this.nah?1.52:.54);
  }
}

export class Farbfach extends Laborplatz {
  constructor(app){super(app,'farbfach','Polarisation und Filter',[1.55,19.1],[['analysator4'],['filterlade4','op54','schirme']],'analysator4');}
  get I(){return this.pol?cos(this.a*grad)**2:.5;}
  felderFuer(i){
    Object.assign(this,{an:true,a:0,pol:true,links:4,rechts:5});
    this.hinweis=this.v.schritte[0];
    this.wissen=i?'<li>Die zweite Folie lässt aus jedem Farbkanal nur einen Anteil des ankommenden Lichts durch. Das Modell verwendet angenäherte RGB-Durchlasswerte.</li>':
      '<li>Die vier schwarzen Glasflächen der Pyramide bilden zwei Paare mit senkrecht zueinander stehenden Einfallsebenen. Am Brewsterwinkel wird die parallel zur Einfallsebene schwingende Komponente nicht reflektiert.</li><li>Die relativen Helligkeiten sind auf die Summe der beiden Richtungen normiert.</li>';
    const namen=['Ohne','Rot','Grün','Blau','Gelb','Cyan','Magenta'];
    return [tasten(this.schalter),this.sicht(['Aufbau',i?'Schirm':'Analysator']),...(i?
      [this.wahl('Erster Filter','links',namen),this.wahl('Zweiter Filter','rechts',namen),
        werte(...['Rot','Grün','Blau'].map((n,j)=>[n,()=>zahl(100*mischung(this.links,this.rechts)[j])+' %'])),
        ...this.notizen(['Filter 1','Filter 2','R · G · B in %'],()=>[namen[this.links],namen[this.rechts],mischung(this.links,this.rechts).map(v=>round(100*v)).join(' · ')])]:
      [tasten(schalt(this,'pol','Polarisator einsetzen','Polarisator entfernen')),this.regler('Drehwinkel','a',0,180,1,'°'),
        werte(['Oben und unten',()=>zahl(100*this.I)+' %'],['Links und rechts',()=>zahl(100*(1-this.I))+' %']),
        ...this.notizen(['Winkel','Oben','Links'],()=>[this.pol?winkel(this.a):'ohne',zahl(this.I,2),zahl(1-this.I,2)])])];
  }
  bauen(W,T){
    lichtquelle(W,-.395,.197,0);T.in=verbindung(W,'#fffac9',.003);
    T.beam=[-.098,.098].map((x,i)=>W.eben(new THREE.CylinderGeometry(.003,.003,i?.211:.196,10).rotateZ(PI/2),leuchten({}),i?.2035:0,.197,0));
    T.pyr=W.teil('analysator4',.315);T.pyr.rotation.y=-PI/2;
    T.flaechen=liste(4,i=>{
      const g=new THREE.BufferGeometry(),p=[0,0,.0521];
      for(const a of [i,i+1])p.push(.0492*cos(PI/4+PI*a/2),.0492*sin(PI/4+PI*a/2),.0003);
      g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
      return W.eben(g,leuchten({side:THREE.DoubleSide}),0,.197,0,T.pyr);
    });
    T.platte=W.gruppe(s=>{fuss(s,.146);s.kasten('lgelox',.01,.229,.226,0,.197,0);},.315);
    T.fleck=W.eben(new THREE.CircleGeometry(.076,56),leuchten({}),.309,.197,0,T.platte.parent);
    T.fleck.rotation.y=-PI/2;
    T.stative=[-.098,.098].map(x=>W.gruppe(s=>{fuss(s,.135);lage(s,[0,.197,0],[0,PI/2],q=>blendenring(q,.062,.054,0,0,0));},x));
    T.filter=T.stative.map(g=>liste(6,j=>W.gruppe(s=>s.zyl('filter4'+j,.053,.003,0,.197,0,quer),0,0,0,g)));
    T.pol=W.gruppe(s=>{s.zyl('polglas',.053,.003,0,0,0,quer);for(const v of seiten)s.kasten('spsweiss',.005,.014,.003,0,.046*v,0);},-.098,.197,0);
  }
  zeigen(T){
    const i=this.art;
    T.in([-.293,.197,0],[i?-.098:.263,.197,0],this.an);
    T.pyr.visible=!i;T.platte.visible=!!i;T.stative[1].visible=!!i;
    T.flaechen.forEach((p,j)=>{p.visible=this.an;p.material.color.set('#fff2bc').multiplyScalar(j%2?1-this.I:this.I);});
    T.pol.visible=!i&&this.pol;T.pol.rotation.x=this.a*grad;
    T.filter.forEach((f,k)=>f.forEach((g,j)=>g.visible=!!i&&j+1===(k?this.rechts:this.links)));
    T.beam.forEach((g,j)=>{
      g.visible=!!i&&this.an;
      g.material.color.setRGB(...mischung(this.links,j?this.rechts:0));
    });
    T.fleck.visible=!!i&&this.an;T.fleck.material.color.setRGB(...mischung(this.links,this.rechts));
  }
  blick(){return this.nah?this.ausschnitt(.315,.197,0,.318,.305,-PI/2,.006,.15):this.ausschnitt(-.045,.136,0,1.14,.54,-.68,.35);}
}

// Großes Prisma aus dem vierten Fach. Der Drehtisch hat seinen Drehpunkt
// auf der Eintrittsfläche. Die Skala und die Glasflächen drehen sich relativ zueinander.
const einX=-.028, einZ=.105, boden=.0646, achse=boden+GLASHOEHE/2;
const punkt3=([x,z])=>[einX+x,achse,einZ-z];
const schirme=[
  {name:'A',phi:38,r:.399},
  {name:'B',phi:87,r:.26}
];
function glasstrahl(alpha,nm){
  const s=glasweg(alpha,nm),nr=+(s.aus===null),{phi,r}=schirme[nr];
  const {punkt,u}=schirmtreffer(s,phi,r);
  return {...s,nr,nm,u,pfad:[...s.weg,punkt].map(punkt3)};
}
function empfange(T,nr,str,an){
  const tex=T.tex[nr],g=tex.image.getContext('2d'),b=1200,h=560;
  // 5 px/mm auf dem 240 mm breiten Schirm. Die Strahlen treffen die Mitte
  // des Lichtbands. Ein positives u läuft entgegen der Skala nach links.
  g.fillStyle='#0a131e';g.fillRect(0,0,b,h);
  g.fillStyle='#192e41';g.fillRect(0,0,b,97);
  schrift(g,'SCHIRM '+schirme[nr].name,42,50,45,'#d7e9f8',700,'left');
  schrift(g,'mm',b-55,50,36,'#9ccada',500,'right');
  for(let i=-119;i<120;i++){
    const x=600+i*5;
    g.fillStyle='#acccdf';g.fillRect(x,406,1.8,i%10?i%5?15:27:44);
    if(!(i%20))schrift(g,i,x,491,34,'#c7e0f2');
  }
  if(an){
    const band=str.filter(s=>s.nr===nr);
    for(const [j,s] of band.entries()){
      const x=600-s.u*5000,c=farbe(s.nm);
      const breite=band.length===1?10:Math.max(1.3,Math.abs((band[j+1]||band[j-1]).u-s.u)*5000+1);
      g.fillStyle=c;g.globalAlpha=.12;g.fillRect(x-breite,185,breite*2,190);
      g.globalAlpha=1;g.fillRect(x-breite/2,209,breite,142);
    }
  }
  tex.needsUpdate=true;
}
// Messebene durch die Strahlachse. Im Bild entspricht 1 mm vier Pixeln,
// positive Winkel laufen wie in glasweg von +x nach -z.
function winkelbild(tex,alpha,s,weiss,lot){
  const g=tex.image.getContext('2d');
  g.clearRect(0,0,1360,1024);g.save();g.scale(4,4);g.translate(132,148);
  const an='#6ae0ff',ab='#ffcc54',dunkel='#101d34';
  const position=j=>[1000*s.weg[j][0],-1000*s.weg[j][1]];
  const punkt=(j,r,w)=>{
    const [x,y]=position(j);
    return [x+r*cos(w*grad),y-r*sin(w*grad)];
  };
  function linie(p,q,c,d){
    g.beginPath();g.moveTo(...p);g.lineTo(...q);g.strokeStyle=c;g.lineWidth=d;g.stroke();
  }
  g.lineCap='round';
  if(lot){
    g.setLineDash([3,3]);
    s.weg.forEach((_,j)=>{
      const phi=alpha+[0,-60,60][j];
      linie(punkt(j,-44,phi),punkt(j,44,phi),dunkel,1.5);
      linie(punkt(j,-44,phi),punkt(j,44,phi),'#f1faff',.85);
    });
    g.setLineDash([]);
  }
  function bogen(j,von,bis,r,c){
    const [x,y]=position(j);
    g.beginPath();g.arc(x,y,r,-von*grad,-bis*grad,bis>von);
    g.strokeStyle=dunkel;g.lineWidth=3.1;g.stroke();
    g.strokeStyle=c;g.lineWidth=1.65;g.stroke();
    g.lineTo(x,y);g.closePath();g.fillStyle=c+'55';g.fill();
    return punkt(j,r,(von+bis)/2);
  }
  function text(x,y,t,c,p){
    const b=t.length>10?94:73;
    if(p){
      linie(p,[x,y],dunkel,1.55);linie(p,[x,y],c,.75);
      kreis(g,...p,1.9,c);
    }
    g.beginPath();g.roundRect(x-b/2,y-11,b,22,4);g.fillStyle=dunkel;g.fill();
    schrift(g,t,x,y+.5,12,c);
  }
  const {beta,gamma,aus}=s,innen=alpha-beta,seite=alpha-60;
  text(-76,55,'α₁ '+winkel(alpha),an,bogen(0,180,180+alpha,25,an));
  text(-56,-63,'β₁ '+winkel(beta),ab,bogen(0,innen,alpha,21,ab));
  const ein=bogen(1,180+seite,180+innen,18,an);
  if(aus!==null){
    text(55,64,'α₂ '+winkel(gamma),an,ein);
    text(151,-8,'β₂ '+winkel(aus),ab,bogen(1,seite,s.delta,25,ab));
  }else{
    // An der zweiten Fläche gibt es keinen Brechungswinkel.
    const boden=alpha+60;
    bogen(1,180+seite,boden+beta,13,an);
    text(43,64,'α₂ '+winkel(gamma),an,ein);
    text(148,64,'Reflexion',an);
    text(152,6,'α₃ '+winkel(beta),an,bogen(2,180+boden,180+boden+beta,12,an));
    text(40,-116,'β₃ '+winkel(alpha),ab,bogen(2,boden,s.delta,23,ab));
  }
  if(weiss)text(34,-116,'λ = 589 nm', '#fff');
  g.restore();tex.needsUpdate=true;
}
export class Grossprisma extends Laborplatz {
  constructor(app){super(app,'prismenplatz','Großes Glasprisma',[1.55,20.25],
    [['vollprisma4'],['vollprisma4'],['vollprisma4']],'vollprisma4');}
  get messungGlas(){return glasstrahl(this.alpha,this.nm);}
  get spektrumbreite(){return 1000*Math.abs(glasstrahl(this.alpha,405).u-glasstrahl(this.alpha,680).u);}
  setzeWinkel(x){
    this.alpha=klemm(round(10*x)/10,this.von,this.bis);
  }
  felderFuer(i){
    Object.assign(this,{an:true,nm:589,alpha:[32,41,40][i],licht:0,lot:true,von:[31,32,14][i],bis:i===2?50:76});
    this.hinweis='Wähle „Winkel“ und ziehe das Prisma nach links oder rechts. α zeigt den Einfallswinkel, β den Brechungswinkel. Die Zahl gibt die Reihenfolge der Flächen an.';
    this.wissen='<li>Modell eines gleichseitigen Prismas aus Kronglas. Kantenlänge 144 mm, Höhe 180 mm und Brechzahl 1,52 bei 589,3 nm sind Annahmen.</li><li>Alle Winkel an den Flächen werden zum Lot gemessen. Die Ausbreitungsrichtung folgt an jeder Fläche dem Brechungsgesetz.</li><li>'+
      ['Bei Weißlicht reicht das Modell von 405 bis 680 nm. Die Breite wird zwischen den beiden Randfarben auf dem festen Schirm gemessen.',
       'Am Minimum durchläuft der Strahl das Prisma symmetrisch. Für ein 60°-Prisma gilt n = 2 sin((60° + δmin) / 2).',
       'Bei Totalreflexion trifft der Strahl danach auf die Grundseite und tritt dort zu Schirm B aus. Teilreflexionen unterhalb des Grenzwinkels sind ausgeblendet.'][i]+'</li>';
    const wert=()=>this.messungGlas;
    const ausgabe=f=>()=>this.an?f(wert()):'–';
    const kurve=x=>glasweg(x,this.nm).delta;
    const messfelder=[
      ()=>[
        this.wahl('Beleuchtung','licht',['Weißlicht','Rot','Grün','Violett'],k=>{
          this.licht=k;this.nm=[589,680,532,405][k];
        }),
        werte(['Ablenkung δ',ausgabe(w=>this.licht?winkel(w.delta):
          winkel(glasweg(this.alpha,680).delta)+' – '+winkel(glasweg(this.alpha,405).delta))],
          ['Spektrumbreite',ausgabe(()=>this.licht?'–':zahl(this.spektrumbreite,2)+' mm')]),
        ...this.notizen(['Licht','α','δ','Breite / mm'],()=>[this.licht?this.nm+' nm':'Weiß',winkel(this.alpha),this.licht?winkel(wert().delta):'–',this.licht?'–':zahl(this.spektrumbreite,2)])],
      ()=>[
        werte(['Ablenkung δ',ausgabe(w=>zahl(w.delta,3)+'°')],['Austrittswinkel',ausgabe(w=>winkel(w.aus))]),
        anzeige('Ablenkung über Einfallswinkel',155,g=>diagramm(g,32,76,this.an?this.alpha:null,54,38,'δ / °','α / °',[kurve]),
          x=>this.setzeWinkel(32+44*(x-34)/290)),
        ...this.notizen(['λ / nm','α','Austritt','δ'],()=>[this.nm,winkel(this.alpha),winkel(wert().aus),zahl(wert().delta,3)+'°'])],
      ()=>[
        werte(['An der zweiten Fläche',ausgabe(w=>winkel(w.gamma))],['Grenzwinkel',ausgabe(w=>winkel(w.grenze))],
          ['Lichtweg',ausgabe(w=>w.nr?'Totalreflexion · B':'Brechung · A')]),
        ...this.notizen(['λ / nm','α','2. Fläche','Schirm'],()=>[this.nm,winkel(this.alpha),winkel(wert().gamma),schirme[wert().nr].name])]
    ];
    return [tasten(this.schalter,schalt(this,'lot','Lote zeigen','Lote ausblenden')),
      this.sicht(['Aufbau','Von oben','Schirm','Winkel']),
      this.regler('Einfallswinkel α','alpha',this.von,this.bis,.1,'°',1,x=>this.setzeWinkel(x)),
      ...(i?[this.regler('Wellenlänge','nm',405,680,1,'nm')]:[]),
      ...messfelder[i]()];
  }
  bauen(W,T){
    T.quelle=lichtquelle(W,-.403,achse,einZ);
    aktion(this,T.quelle,[.178,.113,.1],[0,achse,0],'Licht schalten');
    W.gruppe(s=>{
      s.zyl('lgelox',.104,.027,0,.014,0,{n:80}).zyl('metall',.135,.018,0,.036,0,{n:96})
        .zyl('lgelox',.132,.014,0,.052,0,{n:96}).zyl('anthrazit',.126,.005,0,.0615,0,{n:96});
      for(let j=0;j<180;j++)lage(s,[],[0,j*2*grad],q=>{
        q.kasten(j%5?'metall':'papier',j%5?.005:.011,.0006,.0014,.13,.0593,0);
      });
      s.zyl('metall',.014,.016,0,.04,.14,tief).zyl('lgelox',.015,.009,0,.04,.151,{...tief,n:14});
    },einX,0,einZ);
    T.glas=W.teil('vollprisma4',einX,boden,einZ);
    this.ziehgriff(T.glas,[.144,GLASHOEHE,.128],[0,GLASHOEHE/2,-.019],()=> 'Prisma drehen',
      {entlang:[1,0,0],beginn:()=>this.alpha,zieh:(d,x)=>this.setzeWinkel(x+d*200),wenn:()=>this.nah!==2});
    T.tex=schirme.map(()=>leinwand(1200,560,()=>{}));
    T.schirme=schirme.map(({phi,r},j)=>{
      const a=phi*grad;
      const t=W.gruppe(s=>{
        fuss(s,achse-.06);
        s.kasten('lgelox',.009,.122,.25,.005,achse,0);
        for(const v of seiten)s.kasten('alu',.012,.003,.251,.005,achse+.062*v,0);
      },einX+r*cos(a),0,einZ-r*sin(a));
      t.rotation.y=a;
      bildschirm(W,.24,.112,0,achse,0,T.tex[j],-PI/2,t);
      return t;
    });
    T.strahl=verbindung(W,'#fffada',.002);
    T.licht=liste(56,j=>liste(j===0?3:2,()=>verbindung(W,'#ffffff',j===0?.0015:.0008)));
    T.winkel=W.eben(new THREE.PlaneGeometry(.34,.256),
      leuchten({map:leinwand(1360,1024,()=>{}),depthTest:false}),einX+.038,achse,einZ-.02);
    T.winkel.rotation.x=-PI/2;T.winkel.renderOrder=12;
    T.lote=liste(2,()=>verbindung(W,'#47bfee',.00074));
  }
  zeigen(T){
    const key=[this.art,this.nah,this.an,this.alpha,this.nm,this.licht,this.lot].join();
    if(T.stand===key)return;
    T.stand=key;
    const a=this.alpha*grad,r=GLASKANTE/Math.sqrt(12);
    T.glas.position.set(einX+r*cos(a),boden,einZ-r*sin(a));
    T.glas.rotation.y=PI+a-30*grad;
    const weiss=!this.art&&!this.licht,strahl=this.messungGlas;
    if(this.nah===2&&T.ziel!==strahl.nr)this.app.geraeteplatz.passe(true);
    T.ziel=strahl.nr;
    const band=weiss?T.licht.map((_,j)=>glasstrahl(this.alpha,405+5*j)):[strahl];
    const sichtbar=this.an&&this.nah!==2;
    T.strahl([-.302,achse,einZ],punkt3([0,0]),sichtbar,weiss?'#fffbd9':farbe(this.nm));
    T.licht.forEach((teile,j)=>{
      const s=band[j];
      teile.forEach((f,k)=>{
        if(!sichtbar||!s||k+1>=s.pfad.length){f(null,null,false);return;}
        // Im Glas überlagern sich die Farben noch innerhalb der Strahlbreite.
        f(s.pfad[k],s.pfad[k+1],true,weiss&&k===0?'#fffbd9':farbe(s.nm));
      });
    });
    T.winkel.visible=sichtbar&&this.nah===3;
    if(T.winkel.visible)winkelbild(T.winkel.material.map,this.alpha,strahl,weiss,this.lot);
    T.lote.forEach((f,j)=>{
      const phi=a-j*60*grad,[x,y,z]=strahl.pfad[j];
      f([x-.056*cos(phi),y,z+.056*sin(phi)],[x+.056*cos(phi),y,z-.056*sin(phi)],sichtbar&&this.lot&&!T.winkel.visible);
    });
    T.schirme.forEach((m,j)=>{
      m.visible=!j||this.art===2;
      if(m.visible)empfange(T,j,band,this.an);
    });
  }
  blick(){
    if(this.nah===3)return this.ausschnitt(einX+.038,achse,einZ-.02,.35,.27,0,1.56,.2);
    if(this.nah===2){
      const nr=this.messungGlas.nr,{r,phi}=schirme[nr],a=phi*grad;
      return this.ausschnitt(einX+r*cos(a),achse,einZ-r*sin(a),.28,.157,a-PI/2,.01,.139);
    }
    return this.nah?this.ausschnitt(-.046,achse,0,1.02,.669,0,1.56):
      this.ausschnitt(-.06,.136,0,1.15,.62,-.3,.52);
  }
}
