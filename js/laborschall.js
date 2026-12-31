import { baueArt } from './moebel.js';
import { cassy } from './laborgeraete.js';
import { saele } from './terminals.js';
import { beamer } from './beamer.js';
import { TG, tongenerator, drehzeiger, teile as skala } from './tongeraete.js';
import { mikrofon } from './messmikrofon.js';
import { BNC, hm205, hmteile, hmort, maleSchirm } from './hm205.js';
import * as lehr from './lehrmittel.js';
import { schallfeld, feldschalter } from './schallfeld.js';
import { Laborplatz, werte, schalt, anzeige, diagramm, verbindung } from './laborplatz.js';
import { pendelschritt, energie, spalt, winkelspannung, lautsprecher, RAD } from './laborphysik.js';
import { knopf, tasten } from './messgeraete.js';
import { zahl, klemm } from './versuchsaufbau.js';
import { macheFrei } from './bodenplatz.js';
import { zweitkabel } from './bodenkabel.js';
import { ring, quer, tief, seiten } from './nachbau.js';
import { leinwand } from './material.js';
import { bildschirm } from './lichtbank.js';
import { rundbox, sonde, verstaerker, lineal, wandler, usbank, usgeraet, usspiegel, US_SCHEITEL, US_FOKUS, kabelbogen } from './schranklabor.js';
import { dauerton } from './ton.js';
const { PI,cos,sin,abs,min,max,round }=Math;

export class Koppelplatz extends Laborplatz {
  constructor(app){super(app,'koppelplatz','Gekoppelte Stabpendel',[2.86,20.25],[['doppelpendel']],'doppelpendel',1.03);}
  blick(){return this.ausschnitt(0,.5,0,1.08,1.18,0,.12);}
  start(){
    this.perioden=0;this.durchgang=null;this.dauer=0;
    Object.assign(this,{a:this.winkel*RAD,b:[0,1,-1][this.artStart]*this.winkel*RAD,va:0,vb:0,zeit:0,spur:[],an:false});
  }
  felderFuer(){
    this.wissen='<li>Zwei 85 cm lange Stäbe tragen je 325 g. Die Längen werden bis zur Mitte der Messingkörper gemessen.</li><li>Der gespannte Faden wird als elastische Kopplung angenähert. Die Kurven zeigen die Bewegungs- und Lageenergie der Massen. Der Faden speichert ebenfalls Energie.</li>';
    Object.assign(this,{winkel:9,kopplung:1.6,laenge:75,artStart:0});this.start();
    return [tasten(knopf(()=>this.an?'Pause':this.zeit?'Fortsetzen':'Loslassen',()=>this.an=!this.an,true),knopf('Zurücksetzen',()=>this.start())),
      this.wahl('Anfangslage','artStart',['links','gleichphasig','gegenphasig'],i=>{this.artStart=i;this.start();}),
      this.regler('Auslenkung','winkel',1,13,.5,'°',1,v=>{this.winkel=v;this.start();}),
      this.regler('Rechte Masse','laenge',46,82,1,'cm',0,v=>{this.laenge=v;this.start();}),
      this.regler('Kopplung','kopplung',0,4,.1,'s⁻²',1),
      werte(['Zeit',()=>zahl(this.zeit,2)+' s'],['Links · türkis',()=>zahl(1000*energie(this.a,this.va,.75),1)+' mJ'],['Rechts · gelb',()=>zahl(1000*energie(this.b,this.vb,this.laenge/100),1)+' mJ']),
      werte(['Perioden links',()=>String(this.perioden)],['Mittlere Dauer',()=>this.perioden?zahl(this.dauer/this.perioden,3)+' s':'–']),
      anzeige('Energie der beiden Pendel',155,g=>{
        const ende=max(20,this.zeit),s=this.spur;
        diagramm(g,ende-20,ende,null,90,0,'E / mJ','t / s',[1,2].map(j=>t=>{
          if(!s.length||t>this.zeit)return 0;
          return s[klemm(round((t-s[0][0])/.05),0,s.length-1)][j];
        }));
      })];
  }
  bauen(W,T){
    W.gruppe(s=>{
      for(const v of seiten)s.kasten('hammer',.095,.026,.29,v*.48,.013,0).zyl('chrom',.009,.99,v*.48,.5,0)
        .zyl('lgelox',.019,.048,v*.48,.966,0).zyl('metall',.006,.068,v*.15,.934,0,tief);
      s.zyl('metall',.00995,.997,0,.969,0,quer);
      for(const v of seiten)s.rohr('schwarz',[[v*.15,.968,0],[v*.15,.932,.028],[v*.15,.93,-.028],[v*.15,.968,0]],.002);
    });
    T.stab=seiten.map(v=>W.gruppe(s=>{
      s.zyl('chrom',.005,.85,0,-.425,0).zyl('schwarz',.012,.025,0,-.218,0);
      ring(s,'messing',.013,.003,0,0,0);
    },v*.15,.934,0));
    T.gewichte=T.stab.map((q,i)=>W.gruppe(s=>{
      s.zyl('messing',.028,.051,0,0,0,{n:32}).zyl('schwarz',.009,.023,0,0,.03,tief)
        .zyl(i?'lggelb':'lggruen',.0283,.009,0,-.012,0,{n:32});
    },0,-.75,0,q));
    this.ziehgriff(T.gewichte[0],[.08,.08,.08],[0,0,0],()=> 'Links auslenken',{entlang:[1,0,0],beginn:()=>this.winkel,zieh:(d,v)=>{this.winkel=klemm(v+d*76,1,13);this.start();},lass:()=>this.an=true});
    this.ziehgriff(T.gewichte[1],[.08,.08,.08],[0,0,0],()=> 'Masse verschieben',{entlang:[0,-1,0],beginn:()=>this.laenge,zieh:(d,v)=>{this.laenge=klemm(round(v+d*100),46,82);this.start();}});
    T.faden=seiten.map(()=>verbindung(W,'#25202a',.0013));
    T.haken=W.gruppe(s=>s.zyl('messing',.012,.023,0,-.011,0));
  }
  aktualisiere(dt=0){
    const t=this.zeit,aktiv=super.aktualisiere(dt);if(!this.an)this.zeit=t;
    return aktiv;
  }
  zeigen(T,dt){
    if(this.an){
      const vorher=this.a;
      pendelschritt(this,dt);
      if(vorher>0&&this.a<=0){
        const t=this.zeit+dt*this.a/(vorher-this.a);
        if(this.durchgang===null)this.durchgang=t;
        else {this.dauer=t-this.durchgang;this.perioden++;}
      }
      while(!this.spur.length||this.spur.at(-1)[0]+.05<=this.zeit){
        this.spur.push([this.spur.length?this.spur.at(-1)[0]+.05:0,1000*energie(this.a,this.va,.75),1000*energie(this.b,this.vb,this.laenge/100)]);
        if(this.spur.length>405)this.spur.shift();
      }
    }
    const p=[this.a,this.b].map((w,i)=>{
      T.stab[i].rotation.z=w;
      return [(i?1:-1)*.15+.218*sin(w),.934-.218*cos(w),0];
    });
    T.gewichte[1].position.y=-this.laenge/100;
    T.haken.visible=!!this.kopplung;
    T.haken.position.set((p[0][0]+p[1][0])/2,.601+.017*this.kopplung,0);
    p.forEach((v,i)=>T.faden[i](v,T.haken.position.toArray(),!!this.kopplung));
  }
}

const ULTRA=['ussteuer','uswinkel','ultraschalldrehteller','usblende','usspiegel','uswandler'];
export class Schalllabor extends Laborplatz {
  constructor(app){
    super(app,'schalllabor','Schall · Interferenz und Beugung',[2.86,18],[ULTRA,ULTRA],'schall4',.43);
    this.ort={raum:'A316',x:5.58,z:16.78,nachbarn:['wassereimer','winkelschleifer','luftkissentisch']}; // rechts neben dem Induktionsversuch
    this.lab=leinwand(1280,740,()=>{});
  }
  // Der Tisch steht vorn neben dem Lehrerpult. Das Kabel der Leiste läuft über den Boden zum nächsten Deckenterminal.
  zieheKabel(dt){
    if(!this.innen||!this.T||!this.W)return false;
    this.folgeNetz();
    if(this.zweit?.innen!==this.innen){this.zweit?.loese();this.zweit=zweitkabel(this,[[-.146,.03,-.27],[-.2,.01,-.32],[-.22,-.02,-.4],[-.23,-.4,-.41],[-.24,-.748,-.44]]);}
    if(this.stromAus())this.zeigen?.(this.T,0);
    return this.zweit.zieheKabel(dt);
  }
  verbinde(){}
  get strom(){return !this.zweit||this.zweit.strom;}
  raeumeEin(){this.zweit?.loese(1.6);this.zweit=null;super.raeumeEin();}
  async baueAuf(){
    if(!this.frei)return false;
    const {raum,x,z}=this.ort;
    if(this.app.steuerung.raum!==raum)this.app.steuerung.setze(x,19,0,-.2);
    if(!this.t.draussen){
      macheFrei(this.app,raum,this.ort.nachbarn,this); // brauchen dieselbe Fläche
      this.beginne();
      await this.stelleAuf({raum,x,z,g:0,y:.752},0);
    }
    this.hole();
  }
  geoeffnet(){
    super.geoeffnet();
    const B=beamer.A316,S=saele.A316.schirm.m.material;
    this.vorher={an:B.an,quelle:B.quelle,map:S.map};
    S.map=B.quelle=this.lab;
    for(const l of B.T.blaetter)l.schiebe(0);
    B.schalte(true);
    this.zeichne();
  }
  geschlossen(){
    super.geschlossen();
    const v=this.vorher,B=beamer.A316;
    if(v&&B.quelle===this.lab){
      saele.A316.schirm.m.material.map=v.map;
      B.quelle=v.quelle;B.schalte(v.an);
    }
    this.vorher=null;
  }
  signal(x){return min(3,this.gain*abs(spalt(x,this.breite,this.art?0:this.d,8.6)));}
  felderFuer(i){
    this.wissen='<li>Die Austrittsöffnung des Senders sitzt im Brennpunkt des sphärischen Hohlspiegels, 155 mm vor dem Scheitel. Der Empfänger schwenkt um die Blende. CASSY Lab erfasst Winkelspannung an A und Signalspannung an B. Das Goniometer liefert bei −140° genau 0 V, bei 0° sind es 5 V und bei +140° 10 V.</li><li>Bei 40 kHz beträgt die Wellenlänge 8,6 mm. Dargestellt ist der Betrag der Fernfeldamplitude. Der Verstärker begrenzt ab 3 V.</li>';
    Object.assign(this,{d:35,breite:i?12.5:6,x:0,gain:2.4,aufnahme:[],stand:null});
    return [tasten(this.schalter),this.sicht(['Aufbau','Von oben','CASSY Lab','Beamer']),
      i?this.regler('Spaltbreite','breite',10,60,.5,'mm',1):this.regler('Mittenabstand','d',18.5,50,.5,'mm',1),
      this.regler('Verstärkung bei 0°','gain',.5,6,.1,'V',1),
      werte(['Winkelspannung A',()=>zahl(winkelspannung(this.x),3)+' V'],['Wellenlänge',()=>'8,60 mm']),
      ...this.messung('Winkel','x',-60,60,.1,'°',1,3,x=>this.signal(x),
        ['α / °',i?'b / mm':'d / mm','U / V'],()=>[zahl(this.x,1),zahl(i?this.breite:this.d,1),zahl(this.signal(this.x),3)])];
  }
  blick(){
    if(this.nah===3)return {...this.ausschnitt(-1.28,.6,-.13,3.8,2.85,0,.07),bis:5};
    if(this.nah===2)return {mitte:saele.A316.schirm.m.getWorldPosition(this.welt(0,0,0)),w:PI,a:0,b:.07,breite:.62,hoch:.38,von:.35,bis:1.2};
    return this.nah?super.blick():this.ausschnitt(0,.172,0,1.44,.78,-.48,.53);
  }
  zeichne(){
    const g=this.lab.image.getContext('2d'),text=(t,x,y,px=23,c='#213d57')=>{
      g.font=''+px+'px sans-serif';g.fillStyle=c;g.fillText(t,x,y);
    };
    g.fillStyle='#edf1f5';g.fillRect(0,0,1280,740);
    g.fillStyle='#15467c';g.fillRect(0,0,1280,81);
    text('CASSY Lab    /    '+this.v.titel,35,53,35,'white');
    g.fillStyle='#fff';g.fillRect(25,106,273,604);g.fillRect(320,106,932,604);
    text('Sensor-CASSY',47,154,29);text('A    Goniometer',47,218);text(zahl(winkelspannung(this.x),3)+' V',47,264,32);
    text('B    Empfänger',47,340);text(this.an?zahl(this.signal(this.x),3)+' V':'aus',47,387,35,'#0069ba');
    text('α = '+zahl(this.x,1)+'°',47,471,32);
    text(this.art?'b = '+zahl(this.breite,1)+' mm':'d = '+zahl(this.d,1)+' mm',47,532);
    text(this.auto?'●  Aufnahme':'Messpunkte',47,622,26,this.auto?'#ba3030':'#286046');
    text(String(this.aufnahme.length),47,669,30);
    const X=a=>803+6.6*a,Y=u=>618-145*u;
    text('U B / V',353,152);text('Winkel α / °',742,692);
    g.fillStyle='#c2d0e0';
    for(let i=0;i<=6;i++){
      const a=i*20-60;
      g.fillStyle='#bfcede';g.fillRect(X(a),183,2,436);g.fillRect(406,Y(i/2),794,2);
      text(String(a),X(a)-12,650);text(zahl(i/2,1),350,Y(i/2)+7);
    }
    g.strokeStyle='#006ac0';g.lineWidth=4;g.beginPath();
    for(const [a,u] of this.aufnahme)g.lineTo(X(a),Y(u));
    g.stroke();
    if(this.an){g.fillStyle='#de4f2c';g.beginPath();g.arc(X(this.x),Y(this.signal(this.x)),8,0,2*PI);g.fill();}
    this.lab.needsUpdate=true;
  }
  bauen(W,T){
    W.gruppe(s=>baueArt(s,{b:1.36,t:.77},'A316',null,'rolltisch'),0,-.758,0);
    const U=W.gruppe(usbank,-.14,0,0);
    W.gruppe(s=>usspiegel(s,.217),US_SCHEITEL,0,0,U).rotation.y=PI;
    W.gruppe(s=>wandler(s,.168),US_FOKUS-.033,.049,0,U);
    W.gruppe(s=>usgeraet(s,true,false),.602,0,.116,U);
    W.gruppe(s=>usgeraet(s,false),.602,.134,.116,U);
    W.gruppe(cassy,.565,0,-.101);
    W.gruppe(s=>{
      // Sendersignal, Motorleitung und die beiden Messkanäle.
      s.rohr('schwarz',[[US_FOKUS-.063,.217,0],[.137,.196,.036],[.221,.023,.163],[.38,.009,.217],[.536,.131,.246],[.544,.177,.212]],.0025);
      s.rohr('schwarz',[[0,.03,.146],[.052,.011,.217],[.36,.008,.256],[.485,.009,.235],[.544,.043,.202]],.003);
      for(const i of [0,1])for(const j of [0,1]){
        const x=.616+j*.024,y=.043+i*.134,z=-.101+(i?.007:-.083)+.016*j,m=j?'blau':'labrot';
        s.zyl(m,.0046,.03,x,y,.204,tief).zyl(m,.0045,.033,.67,.064,z);
        s.rohr(m,[[x,y,.218],[x,y,.236+j*.017],[.719+.008*i,.025,.24+j*.018],
          [.73+.012*j,.009,.084],[.731+.012*j,.012,z],[.68,.083,z],[.67,.08,z]],.002);
      }
    },0,0,0,U);
    this.usDisplay=leinwand(320,125,()=>{});
    bildschirm(W,.055,.024,.549,.085,.1896,this.usDisplay,0,U);
    T.arm=W.gruppe(s=>{
      for(const v of seiten)s.zyl('chrom',.004,.356,-.19,.065,v*.023,quer);
      s.kasten('labnavy',.07,.016,.079,-.33,.069,0).kasten('labrot',.042,.002,.006,-.136,.072,0)
        .kasten('labnavy',.03,.012,.06,-.024,.065,0);
      for(const x of [-.35,-.31])s.zyl('chrom',.006,.007,x,.079,.022);
    },0,0,0,U);
    T.empf=W.gruppe(s=>wandler(s,.139),-.33,.078,0,T.arm);
    T.kabel=kabelbogen(W,'#25272a',.0023,U);
    this.ziehgriff(T.empf,[.1,.19,.09],[0,.057,0],()=> 'Empfänger schwenken',{entlang:[0,0,1],beginn:()=>sin(this.x*RAD),zieh:(d,v)=>{this.auto=false;this.x=Math.asin(klemm(v+d/.33,-.866,.866))/RAD;}});
    T.blaetter=[-1,0,1].map(()=>W.gruppe(s=>s.kasten('lgelox',.004,.196,1,0,0,0),0,.217,0,U));
  }
  zeigen(T,dt){
    const scan=this.auto&&this.an,key=[this.art,this.breite,this.d,this.gain].join();
    if(key!==this.stand||scan&&!this.lief){this.aufnahme=[];this.stand=key;}
    this.fahre(dt);this.lief=this.auto;
    if(scan){
      // In festen Winkelschritten abtasten, unabhängig von der Bildrate.
      for(let x=this.aufnahme.length?this.aufnahme.at(-1)[0]+.25:-60;x<=this.x;x+=.25)this.aufnahme.push([x,this.signal(x)]);
    }
    const a=this.x*RAD,wert=this.an?zahl(this.x,1)+'°':'';
    T.arm.rotation.y=a;
    const bild=[key,wert,this.auto,this.aufnahme.length].join();
    if(T.bild!==bild){
      T.bild=bild;const g=this.usDisplay.image.getContext('2d');
      g.fillStyle='#201318';g.fillRect(0,0,320,125);
      g.fillStyle='#ff5341';g.font='bold 83px monospace';g.textAlign='right';g.fillText(wert,314,93);
      this.usDisplay.needsUpdate=true;this.zeichne();
    }
    T.kabel([-.362*cos(a),.217,.362*sin(a)],[-.39*cos(a),.16,.39*sin(a)],
      [-.409,.012,.2*sin(a)],[-.378,.008,.207],[-.18,.007,.245],
      [.018,.006,.22],[.316,.006,.201],[.528,.093,.233],[.568,.177,.201]);
    const d=this.art?0:this.d/1000,b=this.breite/1000,l=.118-(d+b)/2;
    T.blaetter.forEach((q,j)=>{q.visible=j!==1||!this.art;q.scale.z=j===1?max(.001,d-b):l;q.position.z=(j-1)*(.118-l/2);});
  }
}

// Vom 40-kHz-Aufbau unabhängig. Die beiden Mikrofone können auch an ihren
// bisherigen Versuchsplätzen gewählt werden.
export class Lautsprecherpaar extends Laborplatz {
  constructor(app){
    super(app,'lautsprecherpaar','Interferenz zweier Lautsprecher',[2.86,20.25],[['mikrofonGrau','mikrofonBeige','mikrofonAlu','tongenerator']],'schallpaar');
    this.t.tischErlaubt = T => T?.raum !== 'A316' || T.z <= 20.4;
    this.grund=this.vorrat.filter(t=>['mikrofonBeige','tongenerator'].includes(t.modell));
    this.sensoren=lehr.teile.filter(t=>['mikrofonetui','mikrofonkabel','phywe03543','hm205'].includes(t.modell));
    for(const t of this.sensoren)if(!t.u.includes('schallpaar'))t.u.push('schallpaar');
    this.reserviere();
  }
  reserviere(){
    if(!this.grund)return;
    const alt=this.einzeln;
    this.einzeln=[...this.grund,...this.sensoren.filter(t=>(t.modell==='phywe03543')===!!this.direkt)];
    if(!this.steht)return;
    const frei=t=>!this.app.aufbauten.some(v=>v!==this&&v.steht&&v.einzeln.includes(t));
    lehr.verwende(alt.filter(t=>!this.einzeln.includes(t)&&frei(t)),false);
    lehr.verwende(this.einzeln,true,true);
  }
  waehleTeil(t){
    if(this.sensoren.includes(t)){
      this.direkt=+(t.modell==='phywe03543');
      this.liste=[];
    }else if(this.vorrat.includes(t)&&t.modell!=='tongenerator'){
      this.grund=[t,...this.vorrat.filter(q=>q.modell==='tongenerator')];
    }
    this.reserviere();
  }
  signal(x){
    const a=lautsprecher(x/100,this.freq,this.phaseIndex*180,this.d/100).amplitude;
    return a*(this.direkt?Math.SQRT2:.04);
  }
  felderFuer(){
    this.wissen='<li>Zwei Laborlautsprecher auf Stiel aus A315 senden mit derselben Frequenz. Die Messlinie liegt 1,20 m entfernt. Die Darstellung auf dem Tisch ist verkürzt.</li><li>Am HM 205 liest du die Scheitelspannung des Messmikrofons aus A316, Schrank 2, ab. Das verstärkte Mikrofon aus Schrank 6 liefert bis zu 4 V Spitze–Spitze, also 1,41 V effektiv bei Sinus. Das Demonstrationsgerät zeigt den Effektivwert.</li>';
    Object.assign(this,{wellen:false,maxima:false,minima:false,phaseIndex:0,d:80,x:0,freq:1000,direkt:0});
    this.reserviere();
    return [tasten(this.schalter,schalt(this,'ton','Ton anhören','Stumm')),this.sicht(['Aufbau','Von oben']),
      this.wahl('Messweg','direkt',['HM 205','4 Vss · Voltmeter'],j=>{this.direkt=j;this.reserviere();this.liste=[];}),
      feldschalter(this),this.regler('Frequenz','freq',300,2500,50,'Hz'),
      this.wahl('Phasenlage','phaseIndex',['gleich','entgegengesetzt']),this.regler('Senderabstand','d',40,100,5,'cm'),
      werte(['Gangunterschied',()=>zahl(100*lautsprecher(this.x/100,this.freq,0,this.d/100).weg,2)+' cm'],['Wellenlänge',()=>zahl(34400/this.freq,2)+' cm']),
      {...anzeige('HM 205 · 20 mV/div · 0,2 ms/div',200,g=>maleSchirm(g,340,200,this.schirmlage())),wenn:()=>!this.direkt},
      ...this.messung('Mikrofon','x',-100,100,.1,'cm',1,()=>this.direkt?1.5:.05,x=>this.signal(x),['x / cm','f / Hz','U / V'],
        ()=>[zahl(this.x,1),zahl(this.freq),zahl(this.signal(this.x),3)])];
  }
  schirmlage(){
    const a=this.an?this.signal(this.x):0;
    return {an:true,zeit:9,volt:[9,9],start:0,kurven:[{y:t=>a*sin(2*PI*this.freq*t),volt:9,lage:0,f:this.freq}]};
  }
  bauen(W,T){
    W.gruppe(tongenerator,-.421,0,-.17);
    T.knopf=W.gruppe(drehzeiger,-.426,TG.dreh[1],-.084);
    W.gruppe(s=>lineal(s,.89,0,0,.252));
    T.feld=schallfeld(W,W.g,0,.137,-.148,true);
    T.boxen=seiten.map(()=>({kopf:W.gruppe(rundbox,0,0,-.178),leiter:['#b12325','#24499c'].map(m=>kabelbogen(W,m))}));
    T.oszi=W.gruppe(s=>hm205(s,false),.417,0,-.101);
    T.stelle=hmteile({...W,g:T.oszi},0,0);
    const [x,y,z]=hmort(BNC.I,.022);
    T.koax=kabelbogen(W,'#25272a',.003,T.oszi);
    T.bnc=[x,y,z];
    T.volt=W.teil('labvolt',.422,0,-.126);
    T.zeiger=W.gruppe(s=>s.kasten('labrot',.0014,.095,.001,0,.047,0),0,.026,.053,T.volt);
    W.gruppe(s=>{
      verstaerker(s);
      for(const v of seiten)s.rohr(v>0?'labrot':'schwarz',[[-.033+v*.0095,.013,.03],[0,.008,.076+v*.012],[.139+v*.031,.006,.056],[.109+v*.056,.036,-.018],[.109+v*.056,.036,-.037]],.002);
    },-.109,0,.092,T.volt);
    T.mikro=W.gruppe(s=>s.kasten('hammer',.047,.015,.05,0,.007,0).zyl('metall',.004,.126,0,.063,0)
      .zyl('schwarz',.012,.03,0,.123,0),0,0,.217);
    T.rohr=W.gruppe(mikrofon,0,.137,-.081,T.mikro);T.rohr.rotation.y=-PI/2;T.rohr.scale.x=.32;
    T.sonde=W.gruppe(sonde,0,.137,-.015,T.mikro);T.sonde.rotation.y=-PI/2;
    T.aus=kabelbogen(W,'#303034',.002,T.volt);
    this.ziehgriff(T.mikro,[.065,.16,.15],[0,.07,0],()=> 'Mikrofon verschieben',{entlang:[1,0,0],beginn:()=>this.x,zieh:(d,v)=>{this.auto=false;this.x=klemm(v+235*d,-100,100);}});
    T.strahlen=seiten.map(()=>verbindung(W,'#56aaba',.001));
  }
  zeigen(T,dt){
    this.fahre(dt);
    const u=this.an?this.signal(this.x):0,x=this.x*.00425;
    T.oszi.visible=T.rohr.visible=!this.direkt;
    T.volt.visible=T.sonde.visible=!!this.direkt;
    T.zeiger.rotation.z=.75-.5*u;
    const k=[this.freq,u,this.direkt].join();
    if(k!==T.bild){
      T.bild=k;T.knopf.rotation.z=-TG.w(skala(this.freq)[0]);
      if(!this.direkt)T.stelle(this.schirmlage());
    }
    T.feld(this,dt,this.d/100,this.freq,this.phaseIndex,this.an);
    T.mikro.position.x=x;
    // Die Kabel sind jeweils im lokalen Koordinatensystem des Messgeräts verankert.
    const u1=x-.417,u2=x-.422;
    if(!this.direkt)T.koax([u1,.137,.381],[u1,.113,.398],[u1,.049,.4],[u1,.012,.39],[u1*.95,.007,.383],
      [-.181,.006,.382],[-.057,.008,.38],[-.033,.015,.366],[-.024,.016,.341],[T.bnc[0],.023,.302],T.bnc);
    else T.aus([u2,.137,.403],[u2,.11,.419],[u2,.044,.417],[u2,.011,.41],[u2*.95,.007,.405],
      [-.176,.007,.406],[-.149,.015,.394],[-.14,.016,.362],[-.14,.008,.345],[-.14,.007,.211],[-.105,.007,.16],[-.031,.011,.12],[-.049,.013,.092]);
    T.boxen.forEach(({kopf,leiter},i)=>{
      const p=kopf.position.x=seiten[i]*this.d*.002125;
      T.strahlen[i]([p,.137,-.148],[x,.137,.136],this.an);
      leiter.forEach((f,j)=>f([-.303,.088-j*.022,-.085],[-.292,.078-j*.022,-.04],[-.264,.012,-.037+i*.022],[-.231,.007,-.039+i*.021],[p-.045,.007,-.09+j*.012],[p-.046,.007,-.203-j*.017],[p-.023,.016,-.228-j*.017],[p,.112,-.23],[p,.137,-.222],[p+.01*seiten[j^i*this.phaseIndex],.137,-.204]));
    });
    if(dt)dauerton(this.ton&&this.an?u/(this.direkt?Math.SQRT2:.04)*.08:0,this.freq,this.key);
  }
}
