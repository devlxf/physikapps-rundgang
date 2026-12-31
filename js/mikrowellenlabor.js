import { Laborplatz, werte, schalt, anzeige, kurve, farben, verbindung } from './laborplatz.js';
import { RAD, MW, PLATTEN, PRISMEN, mikrowelle, huellkurve } from './laborphysik.js';
import { knopf, tasten } from './messgeraete.js';
import { zahl, klemm } from './versuchsaufbau.js';
import { sendehorn, empfangshorn, empfangsdipol } from './hochfrequenzgeraete.js';
import { gitter, fuss, schlitz, verstaerker, sonde, rundbox, kabelbogen } from './schranklabor.js';
import { seiten } from './nachbau.js';
import { s12, s12knoepfe, s12stecker } from './seilwellen.js';
import { teile } from './lehrmittel.js';
import { dauerton, sprachkanal } from './ton.js';
const { PI,cos,sin,abs,min }=Math;
const grund=['mwhorn','mwsender','mwquelle6','mvgeraet'],VX=.3,VH=.229; // Ort und Höhe des Messverstärkers
const zusatz=[[],[],['mwkiste'],['mwplatte'],['mwplatte'],['mwdraht'],['mwplatte'],['mwprisma6'],['mwplatte'],[],['phywe03543']];
const messwege=[
  ['Abstand',20,100,1,'cm',60],['Seitlich',-22,22,.5,'cm',0],null,
  ['Reflexionswinkel',10,75,.5,'°',30],['Sonde ab Spiegel',0,16,.05,'cm',2],
  ['Drähte zum E-Feld',0,180,1,'°',90],['Empfangswinkel',-65,65,.5,'°',0],
  ['Empfangswinkel',-20,58,.5,'°',0],['Empfangswinkel',-50,50,.1,'°',0]
];
const tipps=[
  'Die Spannung sinkt mit dem Abstand. Der Hohlraum verstärkt den Empfang.',
  'Die Winkelverteilung wird durch eine Gaußkurve angenähert.',
  'Die Spannungen sind Modellwerte für exemplarische Platten. Reflexion und Absorption schwächen den Empfang.',
  'Beide Winkel werden vom Lot auf die Metallfläche aus gemessen.',
  'Am Metall liegt ein Knoten des elektrischen Felds. Zwei Spannungsknoten liegen λ/2 auseinander.',
  'Bei 0° sind die Drähte parallel zum E-Feld. Dann wird die Welle zurückgeworfen.',
  'Am Spalt beschreibt die Fernfeldnäherung das Muster. Der Schattenübergang an der Kante ist qualitativ.',
  'Ein 60°-Prisma wird in der Stellung kleinster Ablenkung modelliert.',
  'Der Sender steht 30 cm vor den Spalten, der Empfänger bewegt sich im Abstand 50 cm um die Blende.',
  'Der Leybold S 12 moduliert den Sender mit einem Sinus. Bei 1 V Scheitelspannung wird im Modell 100 % Modulation erreicht.',
  'Die Sonde liefert 6 mV pro Pa. Bei 4 V Spitze-Spitze begrenzt der Verstärker. Ab 100 % Modulation kehrt sich bei negativen Spitzen die Phase um. Der Hüllkurvendetektor verzerrt dann den Ton.'
];
export class Mikrowellen extends Laborplatz {
  constructor(app){super(app,'mikrolabor','Mikrowellen · PHYWE',[2.86,21.4],zusatz.map(z=>[...grund,...z]),'mikrowelle');
    const generator=teile.find(t=>t.modell==='s12');
    if(generator){this.vorrat.push(generator);this.teileJeArt[9].push('s12');}
  }
  blick(){return this.nah?this.ausschnitt(0,.15,0,1.35,.76,0,1.49):this.ausschnitt(0,.161,0,1.41,.76,-.34,.546);}
  u(x=this.x){return mikrowelle(this.art,x,this);}
  felderFuer(i){
    this.wissen='<li>Die Modellfrequenz beträgt 9,45 GHz. Die Aufbauten auf dem Tisch sind verkürzt. Die Zeigerwerte sind simulierte Gleichspannungen.</li><li>'+tipps[i]+'</li>';
    Object.assign(this,{hohl:0,x:0,einfall:40,reflex:0,kante:0,breite:3,prisma:2,gain:250,pegel:.45,freq:500,mik:true,ton:true,form:1,spitze:.65});
    this.hinweis=tipps[i];
    const start=[tasten(this.schalter,schalt(this,'ton','Empfang hören','Stumm')),this.sicht(['Aufbau','Von oben'])];
    if(i<9)start.push(this.wahl('Interne Modulation · 120 Hz','form',['Sinus','Dreieck','Aus']));
    if(i===2)return [...start,this.wahl('Material','x',PLATTEN),werte(['Messspannung',()=>this.an?zahl(this.u(),3)+' V':'aus']),
      ...this.notizen(['Probe','U / V'],()=>[PLATTEN[this.x],zahl(this.u(),3)])];
    if(i===9||i===10){
      const sprache=i===10;
      return [...start,
        ...(sprache?[tasten(schalt(this,'mik','Mikrofon einschalten','Mikrofon aus')),
          this.regler('Verstärkung','gain',0,1000,10,'×'),
          this.regler('Schalldruck · Spitze','pegel',0,1,.01,'Pa',2)]:
          [this.regler('Sinusfrequenz','freq',200,1000,10,'Hz'),this.regler('Scheitelspannung','spitze',0,2,.01,'V',2)]),
        anzeige('Tonsignal, AM und Empfang',205,g=>this.signale(g)),
        werte([sprache?'Mikrofon · Spitze':'Generator · Spitze',()=>zahl(this.mik?this.u():0,2)+' V'],
          ['Modulation',()=>this.an&&this.mik?zahl(this.u()*100)+' %':'aus'],
          ['Empfang',()=>this.sprache?.fehler?'Audiodatei fehlt':!(this.mik&&this.an&&this.u())?'kein Ton':this.u()>1?'übermoduliert':'unverzerrt'])];
    }
    const extra=[];
    if(i===0)extra.push(this.wahl('Metallischer Hohlraum','hohl',['mit','ohne']));
    if(i===3)extra.push(this.regler('Einfallswinkel','einfall',15,70,1,'°'));
    if(i===5)extra.push(this.wahl('Empfänger','reflex',['Durchgang','Reflexion']));
    if(i===6)extra.push(this.wahl('Blende','kante',['Spalt','Kante']),{...this.regler('Breite','breite',2,10,.5,'cm',1),wenn:()=>!this.kante});
    if(i===7)extra.push(this.wahl('Prisma','prisma',PRISMEN));
    const [name,von,bis,step,einh,x]=messwege[i];this.x=x;
    const a=()=>[this.hohl?'ohne':'mit',60,null,this.einfall,zahl(MW,2),this.reflex?'Reflexion':'Durchgang',this.kante?'Kante':zahl(this.breite,1),PRISMEN[this.prisma],8][i];
    return [...start,...extra,...this.messung(name,'x',von,bis,step,einh,i===4?2:1,i===1?.4:i===0?2.5:2,x=>this.u(x),
      [['Hohlraum','d / cm','','α / °','λ / cm','Signal','b / cm','Prisma','d / cm'][i],(einh==='°'?'φ':'x')+' / '+einh,'U / V'],()=>[String(a()),zahl(this.x,i===4?2:1),zahl(this.u(),3)])];
  }
  signale(g){
    g.fillStyle='#101e30';g.fillRect(0,0,340,205);
    const sprache=this.art===10,ein=sprache?this.sprache?.ausschnitt():null;
    const signal=x=>{
      const t=x/324*(sprache?.024:.004);
      const nf=sprache?(ein?.(t)||0)*this.pegel*.006*this.gain:sin(2*PI*this.freq*t)*this.spitze;
      return huellkurve(this.mik?nf:0);
    };
    [sprache?'PHYWE · Sprache':'Leybold S 12 · Sinus','Träger schematisch · AM',sprache?'Empfang · 24 ms':'Empfang · 4 ms'].forEach((titel,j)=>{
      const y=40+66*j;
      g.fillStyle='#425775';g.fillRect(8,y,324,1);
      g.fillStyle=farben[j];g.font='12px sans-serif';g.fillText(titel,8,y-24);
      kurve(g,8,332,x=>{
        const p=signal(x-8);
        return y-(j===0?(p.huelle-1)*11:!this.an?0:j===1?p.huelle*7.6*sin(.84*x):p.aus*11);
      },farben[j],700);
      if(this.an&&j===1)kurve(g,8,332,x=>y-abs(signal(x-8).huelle)*7.6,'#ffe6b4');
    });
  }
  bauen(W,T){
    T.netz=W.teil('mwquelle6',-.431,0,-.191);
    this.griff(T.netz,[.038,.034,.04],[-.015,.035,.09],()=>this.an?'Ausschalten':'Einschalten',()=>this.an=!this.an);
    T.netzlicht=W.punkt(.022,'#70ff4a',-.019,.036,.088,T.netz);
    T.verst=W.teil('mvgeraet',VX,0,-.185);
    W.teil('labvolt',VX-.04,VH,-.162);
    T.zeiger=W.gruppe(s=>s.kasten('labrot',.0014,.096,.001,0,.047,0),VX-.04,VH+.026,-.109);
    W.gruppe(s=>{
      for(const v of seiten)s.rohr(v>0?'labrot':'schwarz',[[VX+.121,.176+v*.0015,-.09],[VX+.122,.178+v*.003,-.068],
        [VX+.09+v*.012,.222,-.05],[VX-.03+v*.062,VH+.012,-.07],[VX-.04+v*.056,VH+.036,-.11]],.0021);
      s.kasten('metall',1.014,.009,.034,0,.005,.084);
      for(let j=0;j<=100;j++)s.kasten('anthrazit',.001,.001,j%5?.009:.019,-.5+j*.01,.01,.095);
    });
    W.gruppe(rundbox,.535,0,-.127).rotation.y=-.4;
    W.gruppe(s=>s.rohr('schwarz',[[VX+.122,.125,-.094],[VX+.124,.12,-.066],[VX+.146,.03,-.05],[.5,.006,-.05],
      [.575,.008,-.11],[.572,.067,-.168],[.545,.137,-.153]],.0023));
    T.tx=W.gruppe(s=>sendehorn(s));T.rx=W.gruppe(empfangshorn);T.sonde=W.gruppe(empfangsdipol);
    T.spiegel=W.teil('mwplatte');
    T.proben=['papier','klotz','lglinse','papier','alu'].map((m,j)=>W.gruppe(s=>{
      fuss(s,.08);s.kasten(m,[.002,.021,.006,.035,.005][j],.19,.166,0,.165,0);
    },0,0,.084));
    T.rahmen=W.gruppe(s=>fuss(s,.06),0,0,.084);T.gitter=W.gruppe(gitter,0,.165,0,T.rahmen);
    T.prisma=W.teil('mwprisma6',0,0,.084);
    T.fuellung=W.gruppe(s=>s.zyl('klotz',.088,.147,0,.165,0,{n:3}),0,0,.084);
    T.fluegel=seiten.map(()=>W.gruppe(s=>{fuss(s,.1);s.kasten('alu',.007,.17,.13,0,.165,0);}));
    T.doppel=W.gruppe(s=>schlitz(s,.01,.08,.165,'alu'),0,0,.084);
    T.generator=W.gruppe(s=>{
      s12(s,false);
      for(const [j,m] of ['rot','blau'].entries()){
        const a=s12stecker(s,m,0,0,0),x=-.4005,y=.042-j*.0155;
        s.zyl(m,.0046,.031,x,y,.067,{rx:PI/2})
          .rohr(m,[a,[a[0],.109,.043],[-.008,.076,.085+j*.02],[-.118,.009,.104+j*.016],
            [-.264,.012,.102+j*.02],[x+.02,y-.006,.106],[x,y,.082]],.0021);
      }
    },-.101,0,-.166);
    T.stelleS12=s12knoepfe({...W,g:T.generator},0,0,0);
    T.am=W.gruppe(s=>{
      verstaerker(s);
      s.rohr('schwarz',[[.06,.012,0],[.074,.01,.042],[.021,.009,.068],[-.105,.01,.071],[-.134,.084,.013],[-.14,.095,0]],.002);
      s.rohr('labrot',[[-.024,.012,.03],[-.046,.007,.084],[-.15,.011,.078],[-.205,.044,.058],[-.43,.03,.09],[-.4565,.042,.075]],.0022);
      s.rohr('schwarz',[[-.043,.014,.032],[-.06,.004,.065],[-.14,.01,.066],[-.22,.034,.045],[-.425,.012,.092],[-.4565,.0265,.075]],.0022);
      s.kasten('hammer',.063,.014,.066,-.166,.007,0).zyl('metall',.004,.095,-.166,.045,0);
    },-.045,0,-.167);
    W.gruppe(sonde,-.211,.095,0,T.am);
    T.poti=W.gruppe(s=>s.zyl('schwarz',.012,.013,0,0,0).kasten('papier',.001,.001,.009,0,.007,.005),.033,.033,0,T.am);
    
    T.led=W.punkt(.029,'#ff5533',-.017,.04,.01,T.am);
    this.ziehgriff(T.am,[.129,.052,.08],[0,.023,0],()=> 'Mikrofon schalten · Verstärkung ziehen',{entlang:[1,0,0],beginn:()=>this.gain,zieh:(d,v)=>this.gain=klemm(Math.round((v+d*6000)/10)*10,0,1000),wenn:()=>this.art===10},()=>this.mik=!this.mik);
    for(const n of [T.rx,T.sonde])this.ziehgriff(n,n===T.rx?[.27,.23,.1]:[.13,.23,.1],[n===T.rx?-.012:-.03,.11,0],()=> 'Empfänger bewegen',{
      entlang:()=>[0,4].includes(this.art)?[1,0,0]:[0,0,1],beginn:()=>this.x,
      zieh:(d,v)=>{const [,lo,hi]=messwege[this.art];this.auto=false;this.x=klemm(v+d*[139,173,0,206,-25,450,225,225,225][this.art],lo,hi);},
      wenn:()=>n.visible&&!!messwege[this.art]});
    T.wegen=[0,1].map(()=>verbindung(W,'#1394b5'));
    T.zuleitung=kabelbogen(W,'#eee9d9',.003);
    T.koax=kabelbogen(W,'#191a1c',.0027);
  }
  zeigen(T,dt){
    const i=this.art;
    this.fahre(dt);
    const x=this.x,w=x*RAD,am=i>=9,spiegel=i===3,reflex=i===5&&this.reflex;
    const z=.084,a=this.einfall*RAD;
    T.tx.position.set(-.429,.01,z);T.tx.rotation.y=0;
    T.rx.position.set(i===0?-.429+.101+.0072*x:.412,.01,z+(i===1?x*.0058:0));T.rx.rotation.y=PI;
    T.spiegel.visible=spiegel||i===4;
    T.spiegel.position.set(spiegel?0:.438,0,spiegel?-.051:z);T.spiegel.rotation.y=spiegel?PI/2:0;
    if(spiegel){
      T.tx.position.set(-.303*sin(a),.01,-.051+.303*cos(a));T.tx.rotation.y=PI/2-a;
      T.rx.position.set(.311*sin(w),.01,-.051+.311*cos(w));T.rx.rotation.y=PI/2+w;
    }
    T.proben.forEach((g,j)=>g.visible=i===2&&x===j+1);
    T.rahmen.visible=i===5;T.gitter.rotation.x=w;
    T.rahmen.rotation.y=reflex?PI/4:0;
    if(reflex){T.rx.position.set(0,.01,.266);T.rx.rotation.y=PI/2;}
    T.prisma.visible=i===7&&!!this.prisma;T.fuellung.visible=i===7&&this.prisma===3;
    T.fluegel.forEach((q,j)=>{q.visible=i===6&&(!this.kante||j===0);q.position.set(0,0,z+seiten[j]*(.065+(this.kante?0:this.breite*.005)));});
    T.doppel.visible=i===8;
    if([6,7,8].includes(i)){
      T.tx.position.x=-.312;T.rx.position.set(.338*cos(w),.01,z+.338*sin(w)*.65);T.rx.rotation.y=PI-Math.atan2(.65*sin(w),cos(w));
    }
    const ohne=i===4||i===0&&!!this.hohl;
    T.rx.visible=!ohne;T.sonde.visible=ohne;
    T.sonde.position.copy(T.rx.position);T.sonde.rotation.y=PI;
    if(i===4)T.sonde.position.x=.38-x*.04;
    const u=this.an?(am&&!this.mik?0:this.u()):0;
    T.zeiger.rotation.z=.75-.5*u;
    T.am.visible=i===10;T.generator.visible=i===9;
    if(i===9)T.stelleS12({fein:this.freq/100,bereich:3,U:this.spitze});
    T.netzlicht.visible=this.an;T.led.visible=this.mik;T.poti.rotation.y=this.gain*.005;
    const ziel=spiegel?[0,.175,-.051]:i===4?[.438,.175,z]:[0,.175,z];
    const ort=q=>[q.position.x,.175,q.position.z];
    T.wegen[0](ort(T.tx),i<2?ort(T.rx):ziel,this.an);
    T.wegen[1](ziel,ort(T.rx),this.an&&i>=2&&i!==4);
    const hinten=(q,l,h)=>[q.position.x-l*cos(q.rotation.y),h,q.position.z+l*sin(q.rotation.y)];
    const sender=hinten(T.tx,.066,.1835),empf=hinten(ohne?T.sonde:T.rx,ohne?.082:.142,.175);
    T.zuleitung([-.366,.041,-.106],[-.366,.036,-.06],[-.45,.01,-.03],[-.54,.03,.02],[min(-.545,sender[0]-.045),.12,sender[2]-.02],[sender[0]-.03,.1815,sender[2]],sender);
    {const [a,b]=ohne||i>=6?[.048,.119]:[.03,.12];T.koax([VX-.073,.179,-.085],[VX-.072,.168,-.05],[VX-.03,.03,-.03],[.45,.008,-.005],[.56,.015,.1],[Math.max(.57,empf[0]+a)*(i>=6?0:1)+(i>=6?empf[0]+a:0),b,empf[2]+.025],empf);}
    if(dt){
      if(i===10){
        if(this.an&&this.mik)this.sprache??=sprachkanal();
        this.sprache?.setze(this.pegel*.006*this.gain,this.ton&&!!u);
      }else{
        const art=am?(u>1?'verzerrt':'sine'):this.form?'triangle':'sine';
        if(art!==T.klang){this.tonAus();T.klang=art;}
        const laut=am?min(.065,u*.065):this.form===2?0:min(.058,.058*Math.sqrt(u));
        dauerton(this.ton?laut:0,am?this.freq:120,this.key,art==='verzerrt'?[1,.32,.14]:art);
      }
    }
  }
  tonAus(){super.tonAus();this.sprache?.stop();this.sprache=null;}
  geoeffnet(){super.geoeffnet();this.ton=true;}
}
