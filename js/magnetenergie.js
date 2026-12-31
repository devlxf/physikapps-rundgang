import { Laborplatz,werte,anzeige,diagramm } from './laborplatz.js';
import { zehner,instrument,tasten,knopf } from './messgeraete.js';
import { neueMaterialien } from './material.js';
import { bild,seiten,quer,tief } from './nachbau.js';
import { zahl,front,stecker,leitung,buchse,drehknopf } from './versuchsaufbau.js';
import { teile } from './lehrmittel.js';
import { strom,energie,dauer } from './spulenenergie.js';

const X=-.335,Z=-.022,M=-.176,N=.349,S=-.197,P=.219;
neueMaterialien({
  magLack:{color:'#dda468',roughness:.48},
  magAmp:front(640,92,'#fffae7',[['−',80,45,73],['100 mA',514,45,48]]),
  magTrafo:front(540,370,'#171819',[['LEYBOLD',270,54,51,'white'],['5000          5000',270,139,32,'#eee'],
    ['630 H',270,224,43,'white'],['280 Ω',270,278,34,'white'],['0,125 A',270,332,25,'#ddd']]),
  magVolt:front(920,52,'#151616',[['VOLTCRAFT    LABORNETZGERÄT    TNG 335',460,27,37,'white']]),
  magWert:front(256,126,'#eeeadd',[['V',128,90,29]],g=>{
    g.save();g.translate(128,133);for(let i=-15;i<=15;i++){
      g.save();g.rotate(i*.06);g.fillRect(0,-110,2,i%5?7:16);g.restore();
    }g.restore();
  })
});
// Vorderansicht und Leitungsanschlüsse nach Aufbau-Energie-in-Spule.jpg.
function spule(s){
  s.kasten('hammergrau',.2,.013,.162,0,.011,0).kasten('hammergrau',.202,.223,.009,0,.129,-.06);
  for(const a of seiten){
    for(const b of seiten)s.kasten('schwarz',.02,.005,.024,.083*a,.0025,b*.066);
    const y=.097+.034*a;
    s.kasten('anthrazit',.034,.137,.063,.071*a,.097,0).kasten('kerngrau',.152,.028,.058,0,.097+.05*a,0);
    s.kasten('metall',.023,.014,.078,.073*a,.097,.012);
    s.zyl('magLack',.033,.099,0,y,.006,{...quer,n:32});
    for(const b of seiten)s.zyl('steCreme',.035,.004,.051*b,y,.006,{...quer,n:28});
    for(let i=-18;i<=18;i++)s.zyl('samKork',.0332,.00052,i*.0026,y,.006,{...quer,n:16});
    s.kasten('metall',.01,.102,.008,a*.092,.071,.003);
  }
  bild(s,'magTrafo',.119,.08,0,.197,-.054);
  for(const a of seiten){
    buchse(s,a<0?'blau':'rot',a*.044,.207,-.053);
    buchse(s,'schwarz',a*.044,.178,-.053);
  }
}
function quelle(s){
  s.kasten('anthrazit',.26,.137,.23,0,.076,0).kasten('schwarz',.253,.132,.007,0,.076,.116);
  bild(s,'magVolt',.238,.013,0,.132,.12);
  for(const a of seiten){
    for(const b of seiten)s.kasten('schwarz',.025,.008,.021,.104*a,.004,b*.084);
    for(let i=0;i<15;i++)s.kasten('schwarz',.064,.001,.004,a*.078,.145,i*.011-.079);
    for(const b of seiten){
      const x=.061*a+.03*b;
      bild(s,'magWert',.054,.037,x,.096,.12);
    }
    for(let j=0;j<2;j++){
      drehknopf(s,.064*a+.012+j*.026,.034,.12,.011);
      buchse(s,j?'blau':'rot',a*.064-.051+j*.022,.022,.12);
    }
  }
  s.rohr('schwarz',[[0,.144,-.088],[0,.164,-.074],[0,.164,.074],[0,.144,.088]],.008);
}
function leitungen(s){
  function oben(m,x,y,z){
    s.zyl(m,.0046,.019,x,y+.009,z);
    return [[x,y+.018,z],[x,y+.036,z]];
  }
  const pos=stecker(s,'rot',N-.115,.022,M+.125);
  leitung(s,'rot',pos,[[.228,.006,.014],[.086,.005,.038],[-.032,.006,.01]],stecker(s,'rot',-.051,.02,M+.069));
  leitung(s,'rot',pos,[[.241,.009,.064],[.208,.005,.187],[.122,.013,.133]],oben('rot',.061,.035,.12));
  leitung(s,'rot',stecker(s,'rot',-.084,.02,M+.069),[[-.133,.008,.029],[-.235,.036,.074]],stecker(s,'rot',X+.044,.207,Z-.047));
  leitung(s,'blau',stecker(s,'blau',X-.044,.207,Z-.047),[[-.456,.115,.049],[-.453,.005,.153],[-.35,.007,.203]],oben('blau',S-.065,.031,P));
  leitung(s,'rot',oben('rot',S+.065,.031,P-.021),[[-.165,.046,.128],[-.113,.011,.078]],oben('rot',-.061,.035,.12));
  leitung(s,'blau',oben('blau',S+.065,.031,P+.021),[[-.07,.014,.261],[.147,.006,.261],[.282,.004,.19],[.286,.004,.063]],stecker(s,'blau',N-.093,.022,M+.125));
}
export class Magnetenergie extends Laborplatz{
  constructor(app){
    super(app,'magnetenergieplatz','Energie im Magnetfeld',[10.93,2.45],[['samGlimm']],'magnetenergie',.32,'A313');
    // Die vorhandene Spule bleibt im Schrank auch dem LC-Versuch zugeordnet.
    this.vorrat=this.vorrat.concat(teile.filter(t=>t.modell==='lcspule'));
    this.teileJeArt[0].push('lcspule');this.reserviere();
  }
  umschalten(){
    this.an=!this.an;this.startstrom=this.I;this.takt=0;this.pausiert=false;
    if(!this.an){
      this.impuls=this.I;
      this.spannung=this.u;
    }
  }
  felderFuer(){
    Object.assign(this,{u:24,I:0,impuls:0,startstrom:0,takt:0,langsam:1,pausiert:false});
    this.wissen='<li>Die beiden Wicklungen haben zusammen 630 H und 280 Ω. Der Umschalter trennt beim Entladen die Quelle ab und schließt den Stromkreis über die Lampe.</li><li>Der Spulenstrom behält beim Umschalten seine Richtung. Die Induktionsspannung zündet die Glimmlampe. Im Modell brennt sie bei konstant 65 V bis der Strom auf null fällt. Ein Teil der Energie erwärmt den Draht.</li><li>Die Zeitlupe betrifft nur die Entladung. Messwerte und Zeitachse bleiben in physikalischer Zeit.</li>';
    return [this.sicht(['Aufbau','Glimmlampe','Strommesser']),
      tasten(knopf(()=>this.an?'Auf Lampe umschalten':'Mit Quelle verbinden',()=>this.umschalten(),true),
        knopf(()=>this.pausiert?'Weiter':'Pause',()=>this.pausiert=!this.pausiert)),
      this.regler('Quellspannung','u',2,28,1,'V',0,u=>{
        this.u=u;if(this.an){this.startstrom=this.I;this.takt=0;}
      }),
      this.wahl('Entladung','langsam',['Echtzeit','Zeitlupe × 5']),
      werte(['Spulenstrom',()=>zahl(this.I*1000,1)+' mA'],['Feldenergie',()=>zahl(energie(this.I)*1000,1)+' mJ'],
        ['Glimmlampe',()=>!this.an&&this.I>0?'leuchtet':'aus']),
      anzeige('Spulenstrom seit dem Umschalten',155,g=>{
        const ende=this.an?12:1;
        diagramm(g,0,ende,Math.min(this.takt,ende),100,0,'I / mA','t / s',[t=>1000*strom(t,this.startstrom,this.u,this.an)]);
      }),werte(['Letzter Impuls',()=>this.impuls?zahl(dauer(this.impuls)*1000,0)+' ms':'—'],
        ['Energie zu Beginn',()=>this.impuls?zahl(energie(this.impuls)*1000,1)+' mJ':'—']),
      ...this.notizen(this.v.spalten,()=>[this.spannung,zahl(this.impuls*1000,1),zahl(energie(this.impuls)*1000,1),zahl(dauer(this.impuls)*1000,0)],()=>!this.impuls)];
  }
  blick(){
    if(this.nah===1)return this.ausschnitt(-.083,.028,.16,.432,.217,0,1.22);
    if(this.nah===2)return this.ausschnitt(0,.15,M+.072,.369,.318,0,.08);
    return this.ausschnitt(-.015,.104,0,1.192,.681,0,.64);
  }
  bauen(W,T){
    W.gruppe(spule,X,0,Z);
    W.gruppe(s=>zehner(s,false,false,{bereich:'magAmp'}),0,0,M);
    T.zeige=instrument(W,0,0,M);
    W.gruppe(quelle,N,0,M);
    T.nadeln=Array.from({length:4},(_,i)=>W.gruppe(s=>s.kasten('anthrazit',.0008,.029,.0004,0,.0145,0),N-.091+.061*i,.078,M+.1206));
    W.teil('samGlimm',0,0,.12);
    T.licht=W.punkt(.113,'#ff6826',0,.038,.12);
    T.kern=W.punkt(.031,'#ffcc6a',0,.037,.12);
    const schalter=W.gruppe(s=>{
      s.kasten('steCreme',.153,.031,.091,0,.0155,0).kasten('schwarz',.056,.001,.003,-.035,.031,0)
        .zyl('schwarz',.011,.016,-.009,.038,0);
      for(const a of seiten)s.kasten('schwarz',.045,.001,.003,.041,.031,a*.021)
        .zyl('metall',.005,.007,.019,.035,a*.021);
    },S,0,P);
    T.hebel=W.gruppe(s=>s.kasten('schwarz',.049,.005,.007,.024,.001,0),-.009,.042,0,schalter);
    this.griff(schalter,[.155,.054,.091],[0,.026,0],()=>this.an?'Auf Glimmlampe umschalten':'Spule mit Quelle verbinden',()=>this.umschalten());
    W.gruppe(leitungen);
  }
  zeigen(T,dt=0){
    if(!this.pausiert)this.takt+=dt/(this.an||!this.langsam?1:5);
    this.I=strom(this.takt,this.startstrom,this.u,this.an);
    const hell=this.an?0:Math.sqrt(this.I/.1);
    T.licht.material.opacity=hell*1.65;T.kern.material.opacity=hell*3;
    T.hebel.rotation.y=this.an?-.64:.64;
    T.zeige(this.I*100);
    T.nadeln.forEach((g,i)=>g.rotation.z=.84-1.68*[this.u/30,this.an?this.I/.1:0,0,0][i]);
  }
}
