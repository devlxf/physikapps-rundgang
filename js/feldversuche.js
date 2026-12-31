// Versuche zu elektrischen und magnetischen Feldern mit den Geräten aus Oberschrank 3 in A313 (Unterlagen im Ordner 018).
import * as THREE from 'three';
import { werte,anzeige } from './laborplatz.js';
import { knopf,tasten } from './messgeraete.js';
import { kugel,ring,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { zahl as n,klemm,weich,front,leitung,leiste,netzstecker,stecker } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { hv25,HV25 } from './laborgeraete.js';
import { voltmeter,winkel } from './elektrostatik.js';
import { ausruesten } from './schrankplatz.js';
import { sps,widerstand,umpolkabel } from './echtgeraete.js';
import { FELDBAU,FELDMASS,netzplatte,netzstiel,flammsonde,kartusche,KOLB,kolbrahmen,kolbskala,kolbzeiger,kondplatte,plattenfuss } from './oberschrankgeraete.js';
import { FELD,SPAENE,feld,flammziel,isolierzeit,ELEKTROSKOP,kapazitaet } from './sammlungsauftraege.js';
import { Sammlungsplatz,regler,wahl,um,achsen } from './sammlungsplatz.js';

const {PI,sin,cos,sqrt,exp,min,max,abs,hypot,atan2,round,sign}=Math,flach=PI/2;
neueMaterialien({
  fvRose:front(300,300,'#fdfcf5',[['N',150,46,40,'#c1272d'],['S',150,260,34],['O',262,152,34],['W',38,152,34]],g=>{g.strokeStyle='#33393c';g.lineWidth=3;g.beginPath();g.arc(150,150,146,0,7);g.stroke();for(let i=0;i<36;i++){const a=i*PI/18;g.beginPath();g.moveTo(150+cos(a)*146,150+sin(a)*146);g.lineTo(150+cos(a)*(i%9?134:124),150+sin(a)*(i%9?134:124));g.stroke();}}),
  fvStab:{color:'#c9a45c',roughness:.25},fvGlasstab:{color:'#cfe9ea',transparent:true,opacity:.6,roughness:.1},fvTuch:{color:'#7d4b8c',roughness:.95},
  fvHygro:front(300,300,'#fdfdf8',[['% rel. Feuchte',150,212,26,'#23272b',500]],g=>{g.strokeStyle='#23272b';for(let i=0;i<=20;i++){const a=PI*.75+i*PI*1.5/20;g.lineWidth=i%4?2:5;g.beginPath();g.moveTo(150+cos(a)*132,150+sin(a)*132);g.lineTo(150+cos(a)*112,150+sin(a)*112);g.stroke();if(i%4===0){g.font='bold 28px Arial';g.textAlign='center';g.fillStyle='#23272b';g.fillText(i*5,150+cos(a)*88,160+sin(a)*88);}}}),
  fvLinealR:front(2000,100,'#f7e9bd',[],g=>{g.fillStyle='#2b2118';g.font='bold 40px Arial';g.textAlign='center';for(let i=0;i<=200;i++){const x=1980-i*9.8;g.fillRect(x,0,2.4,i%10?i%5?22:34:46);if(i%10===0)g.fillText(i/10,x-(i?0:8),86);}}),
  fvLineal:front(2000,100,'#f7e9bd',[],g=>{g.fillStyle='#2b2118';g.font='bold 40px Arial';g.textAlign='center';for(let i=0;i<=200;i++){const x=20+i*9.8;g.fillRect(x,0,2.4,i%10?i%5?22:34:46);if(i%10===0)g.fillText(i/10,x+(i?0:8),86);}})
});
// ---------------------------------------------------------------- Eisenspäne in Öl
const N=2600,HX=FELDMASS.b/2-.006,HZ=FELDMASS.t/2-.006;
const kompassfeld=(z)=>{const b=feld(z.art,z.kx/100,z.ky/100,z.an?z.I*z.pol:0);return [b[0]+0,b[1]+2e-5];};   // dazu das Erdfeld, Norden ist hinten
const richtung=b=>{const w=(atan2(b[0],b[1])*180/PI+360)%360;return round(w)%360;};
const feldspaene={
  strom:true,blick:[.0,.07,-.01,.86,.4,-.08,.5],details:[[0,.02,.0,.16,.13,0,1.45,.02]],blicke:['Aufbau','Von oben'],
  wissen:'Die Späne richten sich nach dem Feld aus und bleiben im zähen Öl danach so liegen. Das Modell rechnet mit den Windungen der Feldmodelle nach dem Gesetz von Biot und Savart. Das weiße Netzgerät liefert 3 bis 15 V. Am Schiebewiderstand sind 3 Ω eingestellt, so fließen 1 bis 5 A. Nach 3 Sekunden schaltet das Modell ab, sonst werden die Drähte zu heiß.',
  start:{art:0,I:5,pol:1,an:false,t:0,kx:3,ky:0,schuettel:1},
  felder:(p,z)=>[
    wahl(p,'Feldmodell','art',SPAENE.map(m=>m.n),()=>{z.an=false;z.schuettel=1;}),
    regler(p,'Stromstärke','I',1,5,.5,'A',1),
    tasten(knopf(()=>z.an?'Strom fließt …':'Strom 3 s einschalten',()=>{z.an=true;z.t=0;},true),knopf(()=>z.pol>0?'Umpolen':'Zurückpolen',()=>{z.pol*=-1;}),knopf('Schütteln',()=>{z.an=false;z.schuettel=1;})),
    regler(p,'Kompass quer','kx',-5,5,.5,'cm',1),regler(p,'Kompass längs','ky',-4,4,.5,'cm',1),
    werte(['Strom',()=>z.an?n(z.I,1)+' A':'0 A'],['Nadel zeigt nach',()=>richtung(kompassfeld(z))+'°'])
  ],
  takt(z,dt){if(z.an){z.t+=dt;if(z.t>3)z.an=false;}},
  zeile:z=>[['Leiter','Schleife','Spule'][z.art],z.an?n(z.I*z.pol,1):'0',n(z.kx,1)+' | '+n(z.ky,1),richtung(kompassfeld(z))+'°'],
  bau(A,p){
    const y=.0;
    // Netzgerät und Schiebewiderstand 11 Ω, davon sind 3 Ω eingeschaltet
    const q=sps(A,.29,-.1,-.2),RW=widerstand(A,0,-.27,-.01,.12);A.leiste([...q.hinten,.03]);RW.setze(8/11);
    A.klick([.24,.1,.2],[.29,.05,-.1],'Strom für 3 Sekunden einschalten',()=>{p.z.an=true;p.z.t=0;});
    const an=[.036,.016,.07],ab=[-.036,.016,.07],pol=umpolkabel(A,[['rot',[[.25,.007,.14],[.06,.004,.2],[-.17,.006,.23]],RW.ende(1)],['blau',[[.19,.007,.1],[.09,.004,.15],[-.02,.004,.13]],ab]],[q.buchse(1),q.buchse(-1)]);
    A.kabel('rot',RW.stange(1),[[-.2,.1,.2],[-.1,.006,.17],[.02,.004,.155]],an);
    const mod=FELDBAU.map((f,i)=>A.gruppe(s=>{f(s);if(!i)s.kasten('svGrau',.012,.05,.012,.0,-.025,.044);},0,i?y:.0,0));
    // Späne als Instanzen, jeder mit eigener Zufallslage
    const geo=new THREE.BoxGeometry(.0022,.00022,.0003),netz=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:'#2a2018'}),N);netz.raycast=()=>{};netz.renderOrder=1;netz.position.y=FELDMASS.y+.0022;A.g.add(netz);
    const zu=(i,k)=>{const q=sin(i*12.9898+k*78.233)*43758.5453;return q-Math.floor(q);};
    const P=reihe(N).map(i=>[(zu(i,1)*2-1)*HX,(zu(i,2)*2-1)*HZ,zu(i,3)*PI,zu(i,3)*PI]),O=new THREE.Object3D();
    const setze=()=>{P.forEach(([x,zz,w],i)=>{O.position.set(x,0,zz);O.rotation.set(0,w,0);O.updateMatrix();netz.setMatrixAt(i,O.matrix);});netz.instanceMatrix.needsUpdate=true;};setze();
    const komp=A.gruppe(s=>{s.zyl('messing',.0125,.006,0,.003,0,{n:36});s.dazu('fvRose',new THREE.CircleGeometry(.0112,40),0,.0062,0,-flach);}),nadel=A.gruppe(s=>{s.dazu('rot',new THREE.ConeGeometry(.0018,.0095,4).scale(1,1,.3),0,.0078,-.0048,-flach);s.dazu('schwarz',new THREE.ConeGeometry(.0018,.0095,4).scale(1,1,.3),0,.0078,.0048,flach);s.zyl('messing',.0011,.0016,0,.008,0,{n:10});},0,0,0,komp);
    const deckel=A.gruppe(s=>{s.zyl('thGlas',.0118,.002,0,.0098,0,{n:30});},0,0,0,komp);void deckel;
    A.schiebe([.03,.02,.03],[0,.006,0],'Kompass über das Modell führen',()=>[p.z.kx,p.z.ky],(dx,dz,[a,b])=>{p.z.kx=round(klemm(a+dx*100,-5,5)*2)/2;p.z.ky=round(klemm(b-dz*100,-4,4)*2)/2;},null,komp);
    let art=-1,w=0;const feldwerte=[];
    A.zeige=(z,dt)=>{
      if(z.art!==art){art=z.art;mod.forEach((m,i)=>m.visible=i===art);P.forEach((q,i)=>{const b=feld(art,q[0],-q[1],1);feldwerte[i]=[atan2(b[1],b[0]),hypot(...b)];});z.schuettel=1;}
      if(z.schuettel){z.schuettel=0;P.forEach((q,i)=>{q[2]=zu(i,3+performance.now()%7)*PI;});setze();}
      if(z.an&&dt){P.forEach((q,i)=>{const [a,b]=feldwerte[i],d=((a-q[2])%PI+PI*1.5)%PI-flach;q[2]+=d*min(1,dt*(b*z.I*1800+.12)*(.5+zu(i,4)));});setze();}
      komp.position.set(z.kx/100,FELDMASS.h+(art===0?0:.0012),-z.ky/100);const [bx,by]=kompassfeld(z);let d=(-atan2(bx,by)-w)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;w+=d*(dt?min(1,dt*7):1);nadel.rotation.y=w;
      q(z.an?3*z.I:null,z.an?z.I:0);pol(z.pol);
    };
  }
};
// ---------------------------------------------------------------- Flammsonde im Netzkondensator
const flamme={
  strom:true,blick:[.0,.18,0,1.16,.6,-.1,.26],detail:[-.12,.2,.03,.42,.34,-.16,.16,.09],blicke:['Aufbau','Sonde'],
  wissen:'Die heiße Flamme macht die Luft um die Düse leitend. Die Sonde nimmt dadurch das Potenzial ihrer Umgebung an. Ohne Flamme bleibt sie fast ohne Ladungsausgleich, und das Voltmeter zeigt zu wenig. Das Gas kommt aus der kleinen Kartusche, der Gasanschluss am Tisch wird nicht gebraucht.',
  start:{U:5,d:16,x:4,quer:0,gas:false,an:false,phi:0},
  felder:(p,z)=>[
    tasten(um(p,'an','Spannung ein','Spannung aus',null,true),um(p,'gas','Flamme zünden','Flamme löschen')),
    regler(p,'Spannung','U',0,6,.5,'kV',1),
    regler(p,'Abstand der Netze','d',10,20,1,'cm',0,d=>{z.x=min(z.x,d-1);}),
    {...regler(p,'Sonde, Abstand vom linken Netz','x',1,19,.5,'cm',1),stelle:v=>{z.x=min(v,z.d-1);}},
    regler(p,'Sonde seitlich','quer',-6,6,1,'cm'),
    werte(['Voltmeter',()=>n(z.phi,1)+' kV'])
  ],
  takt(z,dt){const ziel=z.an?flammziel(z.U,z.d,z.x,z.gas):0;z.phi+=(ziel-z.phi)*min(1,dt*(z.gas?2.6:.5));},
  zeile:z=>[z.an?n(z.U,1):'0',z.d,n(z.x,1),n(z.phi,1)],
  bau(A,p){
    const cx=-.12,cy=.22,hx=-.42,vx=.36,vz=-.04,kx=.1,kz=-.125,hinten=-.156;
    A.gruppe(s=>hv25(s,hx,-.02));const lcd=A.screen(hx+HV25.anzeige[0],HV25.anzeige[1],-.0165,.046,.018,true);
    A.gruppe(s=>voltmeter(s,false),vx,0,vz);const zeiger=A.dreh(s=>s.kasten('schwarz',.002,.092,.001,0,.066,0),vx,.1,vz+.076);
    // Die Füße der Netze stehen nach außen und nach vorn, damit die Sonde bis dicht an jedes Netz passt
    const netz=seiten.map(a=>A.gruppe(s=>{const t=s.basis.clone();s.basis.multiply(new THREE.Matrix4().makeRotationY(flach));netzplatte(s,.13);netzstiel(s,.13,.05);s.zyl('svKunststoff',.007,.06,0,-.21+.05,0,{n:18}).zyl('chrom',.005,.03,0,-cy+.03,0,{n:12});s.basis.copy(t);s.kasten('schwarz',.052,.014,.085,a*.023,-cy+.007,.03);},0,cy,0));
    A.gruppe(s=>{s.kasten('kbKoffer',.44,.012,.03,cx,.006,.16);bild(s,'fvLineal',.42,.024,cx+.002,.0125,.16,-flach);});
    // Die Sonde steht zwischen den Netzen, ihr Rohr zeigt nach hinten. Schlauch und Messleitung verlassen das Feld also parallel zu den Netzen
    const sonde=A.gruppe(()=>{}),halter=A.gruppe(s=>{flammsonde(s);s.kasten('schwarz',.085,.014,.014,-.008,.007,0).zyl('schwarz',.0068,.03,0,.026,0,{n:18});},0,0,-.03,sonde),f=A.gruppe(s=>{s.dazu('obFlamme',new THREE.SphereGeometry(.0035,16,12).scale(1,2.6,1),0,.009,0);s.dazu('obFlammkern',new THREE.SphereGeometry(.0022,14,10).scale(1,1.9,1),0,.005,0);},0,.235,0,sonde);halter.rotation.y=-flach;
    const schein=A.punkt(.05,'#ffb35a',0,.247,0,sonde);
    A.gruppe(kartusche,kx,0,kz).rotation.y=PI;
    A.zieh([.08,.26,.1],[0,.13,0],'Sonde zwischen den Netzen verschieben',{entlang:[1,0,0],beginn:()=>p.z.x,zieh:(d,x)=>{p.z.x=round(klemm(x+d*100,1,p.z.d-1)*2)/2;}},sonde);
    netz.forEach((g,i)=>A.zieh([.03,.24,.24],[0,0,0],'Abstand der Netze ändern',{entlang:[1,0,0],beginn:()=>p.z.d,zieh:(d,v)=>{p.z.d=round(klemm(v+(i?1:-1)*d*200,10,20));p.z.x=min(p.z.x,p.z.d-1);}},g));
    A.leiste([hx+.03,-.27,.05]);
    // Kein Kabel kreuzt ein anderes oder geht durch ein Netz: Blau läuft vorn zum linken Netz, Rot hinter den Netzen zum rechten. Die zweite
    // blaue Leitung verbindet das linke Netz mit dem Gehäuse des Voltmeters, denn von dort aus wird das Potenzial gemessen
    const sy=cy-.134,bm=[hx+HV25.minus[0],HV25.minus[1]],bp=[hx+HV25.plus[0],HV25.plus[1]];let kabel=null,sig='';
    const verlege=(l,r,sx,sz)=>A.gruppe(s=>{
      leitung(s,'blau',stecker(s,'blau',...bm,.004),[[bm[0]+.02,.006,.085],[-.34,.003,.095],[l-.075,.004,.05]],stecker(s,'blau',l-.004,sy,0,-1));
      leitung(s,'rot',stecker(s,'rot',...bp,.004),[[bp[0]+.045,.012,.05],[-.292,.004,.0],[-.28,.003,-.09],[-.235,.003,hinten+.004],[(l+r)/2,.003,hinten],[r+.03,.003,hinten+.008],[r+.075,.004,-.07]],stecker(s,'rot',r+.004,sy,0,1));
      leitung(s,'blau',stecker(s,'blau',l,sy,.002),[[l+.02,.006,.108],[(l+r)/2+.02,.003,.122],[.1,.003,.118],[.2,.003,.075],[vx-.146,.05,.0],[vx-.146,.2,vz]],[[vx-.089,.283,vz],[vx-.1,.312,vz],[vx-.125,.3,vz]]);
      const ende=sz-.03-.099,z1=min(ende-.02,hinten);
      s.rohr('obOrange',[[sx,.176,ende+.012],[sx,.176,ende-.008],[sx+.012,.166,z1],[(sx+kx)/2-.01,.12,z1-.006],[kx-.075,.098,(z1+kz)/2],[kx-.045,.104,kz],[kx-.024,.104,kz]],.0042,10);
      s.zyl('schwarz',.0055,.012,sx,.182,sz-.075,{n:18}).zyl('rot',.0045,.014,sx,.193,sz-.075,{n:18});
      leitung(s,'svGrau',[[sx,.199,sz-.075],[sx,.212,sz-.082]],[[sx+.006,.226,min(sz-.11,hinten+.022)],[max(sx+.03,r+.035),.246,hinten],[(r+vx)/2+.03,.3,(hinten+vz)/2-.01]],[[vx,.338,vz],[vx-.012,.35,vz-.002]],.0024);
    });
    A.zeige=z=>{
      const l=cx-z.d/200,r=cx+z.d/200,sx=l+z.x/100,sz=-z.quer/100;netz[0].position.x=l;netz[1].position.x=r;sonde.position.set(sx,0,sz);
      f.visible=schein.visible=z.gas;if(z.gas){const k=1+.12*sin(p.zeit*17)+.08*sin(p.zeit*31);f.scale.set(1,k,1);schein.material.opacity=.5+.15*k;}
      lcd(z.an?n(z.U,1):'0,0');zeiger(winkel(min(7,abs(z.phi))));
      const k=[l,r,sx,sz].join();if(k!==sig){sig=k;if(kabel)A.W.entferne(kabel);kabel=verlege(l,r,sx,sz);}
    };
  }
};
// ---------------------------------------------------------------- Elektroskop nach Kolb
const foehnkopf=s=>{const y=.042;s.zyl('anthrazit',.04,.13,0,y,0,{...quer,n:40,r2:.036}).zyl('anthrazit',.03,.05,-.085,y,0,{...quer,n:36,r2:.04}).zyl('schwarz',.028,.002,-.1112,y,0,{...quer,n:32});ring(s,'schwarz',.0385,.0025,.06,y,0,0,flach);
  for(const i of reihe(5))s.kasten('schwarz',.001,.004,.05,.0655,y-.02+i*.01,0);s.zyl('anthrazit',.017,.13,.035,.02,.095,{rx:flach,n:24,r2:.02}).kasten('schwarz',.012,.006,.03,.035,.039,.09).kasten('orange',.02,.001,.014,-.01,y+.0395,0);};
const kolb={
  strom:true,blick:[-.02,.13,.02,.98,.5,-.06,.26],detail:[-.0,.12,0,.26,.24,0,.05,.04],blicke:['Aufbau','Skala'],
  wissen:'Rahmen und Zeiger haben zusammen etwa 14 pF. Der Isolierstoff selbst ist gut. Die Ladung kriecht über den Wasserfilm auf seiner Oberfläche. Der Föhn hält ihn in diesem Modell ungefähr eine Minute lang trocken.',
  start:{q:0,feucht:45,trocken:0,foehn:0,reib:0,vor:1,t:0},
  felder:(p,z)=>[
    wahl(p,'Stab','vor',['Kunststoff mit Tuch','Glas mit Tuch']),
    tasten(knopf('Reiben und abstreifen',()=>{if(!z.reib)z.reib=1;},true),knopf('Mit dem Finger erden',()=>{z.q=0;z.t=0;})),
    regler(p,'Luftfeuchte','feucht',25,85,5,'%'),
    tasten(knopf(()=>z.foehn>0?'Föhn läuft …':'Isolator föhnen',()=>{z.foehn=4;},false,()=>z.foehn>0)),
    werte(['Zeit seit dem Aufladen',()=>n(z.t)+' s'],['Zeiger',()=>n(min(8,abs(kolb.U(z))),1)+' kV'])
  ],
  U:z=>z.q/ELEKTROSKOP.C/1000,
  takt(z,dt){
    z.t+=dt;if(z.foehn>0){z.foehn=max(0,z.foehn-dt);if(!z.foehn)z.trocken=60;}z.trocken=max(0,z.trocken-dt);
    z.q*=exp(-dt/isolierzeit(z.feucht,z.trocken>0||z.foehn>0));
    if(z.reib){z.reib=max(0,z.reib-dt/1.6);if(!z.reib){const v=z.vor?1:-1,m=ELEKTROSKOP.max*1000*ELEKTROSKOP.C;z.q=klemm(z.q+v*ELEKTROSKOP.Q,-m,m);z.t=0;}}
  },
  zeile:z=>[z.trocken>0?z.feucht+' geföhnt':z.feucht,n(z.t),n(abs(kolb.U(z)),1)],
  bau(A,p){
    A.gruppe(s=>{kolbrahmen(s);kolbskala(s);s.kasten('schwarz',.001,.003,.0006,0,.01,0);kugel(s,'chrom',.0135,0,.222,0,24);});
    const zeig=A.dreh(kolbzeiger,0,KOLB.y,.002);
    const staebe=['fvStab','fvGlasstab'].map(m=>A.gruppe(s=>s.zyl(m,.008,.3,0,0,0,{...quer,n:22}))),tuch=A.gruppe(s=>s.dazu('fvTuch',new THREE.IcosahedronGeometry(.032,2).scale(1.3,.7,1),0,0,0));
    const foehn=A.gruppe(foehnkopf,.24,0,.04),foehnkabel=[[.113,.02,.148],[.063,.15,.168]].map(q=>A.gruppe(s=>leitung(s,'schwarz',[q],[[.13,.006,.21],[.38,.006,.12],[.36,.006,-.1],[.12,.008,-.235]],netzstecker(s,-.075,-.194),.0034))),warm=reihe(7).map(()=>A.gruppe(s=>kugel(s,'dvNebel',.01,0,0,0,10)));foehn.rotation.y=-1.1;A.gruppe(s=>leiste(s,-.075,-.194,.252));
    A.gruppe(s=>{s.kasten('svGrau',.09,.012,.04,.28,.006,-.1).zyl('messing',.042,.02,.28,.056,-.1,{...tief,n:44});bild(s,'fvHygro',.074,.074,.28,.056,-.0893);});const hyg=A.dreh(s=>s.kasten('rot',.0016,.03,.0006,0,.015,0),.28,.056,-.088);
    A.klick([.34,.08,.08],[-.22,.03,.1],'Stab reiben und an der Kugel abstreifen',()=>{if(!p.z.reib)p.z.reib=1;});A.klick([.05,.06,.05],[0,.222,0],'Kugel mit dem Finger erden',()=>{p.z.q=0;p.z.t=0;});A.klick([.2,.12,.2],[.24,.05,.05],'Isolator föhnen',()=>{p.z.foehn=4;});
    A.zeige=(z,dt)=>{
      const t=1-z.reib,an=z.reib>0;staebe.forEach((s,i)=>{const da=z.vor===i;const b=da&&an?t<.5?0:weich((t-.5)*3):0,x=-.24+.1*b+(da&&an&&t<.5?.03*sin(t*50):0)+(b?.12*klemm((t-.8)*5,0,1):0);s.position.set(x,.012+.228*b,da?.1-.1*b:.14);s.rotation.z=-.12*b;});
      tuch.position.set(-.2-(an&&t<.5?.02*sin(t*50):0),an&&t<.5?.02:.016,an&&t<.5?.1:.185);zeig(klemm(abs(kolb.U(z))/8,0,1)*KOLB.max);hyg(PI*.75-z.feucht/100*PI*1.5);
      const e=z.foehn>0?1:0;foehn.position.set(.24-.05*e,.13*e,.04+.02*e);foehnkabel[0].visible=!e;foehnkabel[1].visible=!!e;warm.forEach((w,i)=>{w.visible=!!e;const q=(p.zeit*1.4+i/7)%1;w.position.set(.15-.15*q,.19-.01*q+.01*sin(i),.05-.05*q);w.scale.setScalar(.6+q);});
    };
  }
};
// ---------------------------------------------------------------- Platten auseinanderziehen
const EPS=3.2,DICK=4;                                      // Kunststoffplatte: Dielektrizitätszahl und Dicke in mm
const gesamt=(d,platte)=>{const c=kapazitaet(d-(platte?DICK*(1-1/EPS):0));return c+ELEKTROSKOP.C;};
const abstand={
  strom:true,blick:[-.02,.18,0,1.1,.56,-.12,.22],detail:[.3,.12,0,.26,.24,0,.05,.05],blicke:['Aufbau','Elektroskop'],
  wissen:'Plattendurchmesser 26 cm. Elektroskop und Leitungen haben zusammen 14 pF, deshalb wächst die Spannung etwas langsamer als der Abstand. Randfelder sind nicht berücksichtigt.',
  start:{U0:1,quelle:true,d:4,platte:false,Q:0},
  felder:(p,z)=>[
    tasten(um(p,'quelle','Quelle anschließen','Quelle abtrennen',null,true),knopf(()=>z.platte?'Kunststoffplatte heraus':'Kunststoffplatte hinein',()=>{if(!z.platte&&z.d<5){p.melde('Die Platte ist 4 mm dick. Zieh die Kondensatorplatten erst auf mindestens 5 mm auseinander.');return;}z.platte=!z.platte;})),
    regler(p,'Spannung der Quelle','U0',0,2,.1,'kV',1),
    {...regler(p,'Plattenabstand','d',2,60,1,'mm'),stelle:v=>{z.d=z.platte?max(5,v):v;}},
    werte(['Elektroskop',()=>n(min(8,abstand.U(z)),1)+' kV'],['Quelle',()=>z.quelle?'angeschlossen':'abgetrennt'])
  ],
  U:z=>z.quelle?z.U0:z.Q/gesamt(z.d,z.platte)/1000,
  takt(z,dt,p){if(z.quelle)z.Q=z.U0*1000*gesamt(z.d,z.platte);else if(z.Q/gesamt(z.d,z.platte)>8300){z.Q=0;p.melde('Überschlag am Elektroskop. Lade den Kondensator neu auf.');}},
  zeile:z=>[z.quelle?'an':'ab',z.d,n(abstand.U(z),1)],
  bau(A,p){
    ausruesten(A);const lx=-.1,y=.17,hx=-.42;
    A.gruppe(s=>hv25(s,hx,-.02));const lcd=A.screen(hx+HV25.anzeige[0],HV25.anzeige[1],-.0165,.046,.018,true);A.leiste([hx+.03,-.27,.05]);
    A.gruppe(s=>{s.kasten('obGuss',.34,.014,.05,lx+.06,.007,0);});
    A.gruppe(s=>{plattenfuss(s,y-.012);},lx-.036,.012,0);A.gruppe(s=>kondplatte(s,.13),lx,y,0);
    const rechts=A.gruppe(s=>plattenfuss(s,y-.012)),platteR=A.gruppe(s=>kondplatte(s,.13));platteR.rotation.y=PI;
    const kunst=A.gruppe(s=>s.kasten('svKunststoff',.004,.27,.27,0,0,0));
    A.gruppe(s=>{kolbrahmen(s);kolbskala(s);kugel(s,'chrom',.0135,0,.222,0,24);},.32,0,0);const zeig=A.dreh(kolbzeiger,.32,KOLB.y,.002);
    const plus=A.schnur('rot'),erde=A.schnur('blau'),mess=A.schnur('rot'),erde2=A.schnur('blau'),griff=A.gruppe(s=>s.zyl('rot',.006,.05,0,0,0,{...quer,n:16}).zyl('chrom',.002,.02,.034,0,0,{...quer,n:10}));
    A.zieh([.06,.3,.26],[0,0,0],'Platte wegziehen oder heranschieben',{entlang:[1,0,0],beginn:()=>p.z.d,zieh:(d,v)=>{const w=round(klemm(v+d*1000,2,60));p.z.d=p.z.platte?max(5,w):w;}},platteR);
    A.klick([.1,.06,.05],[-.02,0,0],'Kabel der Quelle anstecken oder abziehen',()=>{p.z.quelle=!p.z.quelle;},null,griff);
    let k=0,e=1;
    A.zeige=(z,dt)=>{
      const x=lx+z.d/1000+.004;platteR.position.set(x,y,0);rechts.position.set(x+.036,.012,0);k+=klemm(+z.platte-k,-dt*2,dt*2);e+=klemm(+z.quelle-e,-dt*3,dt*3);if(!dt){k=+z.platte;e=+z.quelle;}
      kunst.visible=k>.01||true;kunst.position.set(k>.01?lx+.002+z.d/2000:lx+.36,k>.01?y+.3*(1-k):.0025,k>.01?0:.2);kunst.rotation.z=k>.01?0:flach;
      lcd(n(z.U0,1));zeig(klemm(abs(abstand.U(z))/8,0,1)*KOLB.max);
      const pl=[lx-.05,y,.02],ab=[lx-.16,.06,.12],s=[ab[0]+(pl[0]-.04-ab[0])*e,ab[1]+(pl[1]-ab[1])*e,ab[2]+(pl[2]-ab[2])*e];griff.position.set(...s);
      const X=hx+HV25.plus[0],Y=HV25.plus[1],g=[s[0]-.025,s[1],s[2]],hinten=x+.036; // Kabel hängen durch und liegen auf dem Tisch auf
      plus([X,Y,.012],[X+.004,Y-.012,.05],[(X+g[0])/2,.004+.05*e,.1],[g[0]-.03,g[1]-.012,g[2]+.004],g);
      mess([lx-.036,y+.012,-.004],[lx-.05,y-.02,-.05],[lx-.03,.012,-.15],[.1,.004,-.17],[.24,.03,-.11],[.31,.17,-.03],[.32,.222,-.008]);
      erde([hx+HV25.minus[0],HV25.minus[1],.012],[hx+HV25.minus[0]+.006,HV25.minus[1]-.02,.06],[hx+.13,.004,.16],[hinten-.02,.004,.17],[hinten+.03,.05,.09],[hinten,y-.03,.014]);
      erde2([hinten,y-.03,.014],[hinten+.04,.05,.06],[(hinten+.25)/2+.03,.004,.09],[.235,.012,.04],[.26,.03,.004]);
    };
  }
};
export const FELDVERSUCHE={feldspaene,flammsonde:flamme,kolbelektroskop:kolb,plattenabstand:abstand};
export class Feldplatz extends Sammlungsplatz{
  constructor(app){super(app,'feldplatz','Felder sichtbar machen',FELD,[11.73,2.45],.4,'A313');}
  get versuche(){return FELDVERSUCHE;}
}
