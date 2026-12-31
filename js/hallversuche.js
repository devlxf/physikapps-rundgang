// Versuche mit den Geräten aus den Oberschränken 4 und 5 in A313: Halleffekt, Elektronenröhren, Solarpanel und Transformatoren.
// Unterlagen in den Ordnern 019 und 020.
import * as THREE from 'three';
import { werte,anzeige } from './laborplatz.js';
import { knopf,tasten,zehner,instrument } from './messgeraete.js';
import { kugel,ring,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { zahl as n,klemm,weich,front,leitung,leuchten } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { hallmagnet,hallsilber,hallwismut,neva7310,hallsonde,ROEHRE,demoroehre,gluehdraht,panelbild,panelfuss,uebungstrafo,UTR,pultpunkt } from './oberschrankgeraete.js';
import { HALL,hallfeld,HALLPROBE,hallspannung,MAGNETE,polfeld,BEREICHE,diodenstrom,triodenstrom,arbeitspunkt,ablenkung,panel,licht,WINDUNGEN,KERN,trafo,SCHALTUNG,uebung } from './sammlungsauftraege.js';
import { germanium } from './hallgeraet.js';
import { Sammlungsplatz,regler,wahl,um,achsen } from './sammlungsplatz.js';

const {PI,sin,cos,sqrt,exp,min,max,abs,round,sign}=Math,flach=PI/2;
// ---------------------------------------------------------------- Netzgeräte: je Ausgang Anzeige, Drehknopf und zwei Buchsen
export const QUELLE={
  quer:['Hochstromnetzgerät',['Querstrom']],kristall:['Netzgerät DC',['Querstrom V','Heizung V']],waage:['Netzgerät DC',['Spule A','Drahtwinkel A']],magnet:['Netzgerät',['Magnetstrom']],diode:['Röhrennetzgerät',['Heizung V~','Anode V']],
  triode:['Röhrennetzgerät',['Heizung V~','Gitter V','Anode V']],oszi:['Netzgerät NEVA',['Anode V','Platten V','Spulen A']],
  wechsel:['Kleinspannung',['Wechselspannung']],gen:['Generator',['Frequenz Hz']],kopf:['Betriebsgerät',['Heizung V~','Gegenspannung V','Beschleunigung V']]
};
const SP=.085,QH=.14,QT=.17,breite=k=>SP*k+.02,spalte=(i,k)=>(i-(k-1)/2)*SP;
neueMaterialien(Object.fromEntries(Object.entries(QUELLE).map(([id,[titel,K]])=>{
  const b=breite(K.length)*3000;
  return ['hq'+id,front(b,420,'#dfe3e4',[[titel,b/2,26,30,'#17191c'],...K.flatMap((t,i)=>[[t,b/2+spalte(i,K.length)*3000,82,26,'#17191c',600]])],g=>{
    g.fillStyle='#22405f';g.fillRect(0,50,b,6);
    K.forEach((_,i)=>{const x=b/2+spalte(i,K.length)*3000;g.strokeStyle='#17191c';g.lineWidth=3;for(let j=0;j<=10;j++){const a=PI*.75+j*PI*.15;g.beginPath();g.moveTo(x+cos(a)*48,254+sin(a)*48);g.lineTo(x+cos(a)*58,254+sin(a)*58);g.stroke();}});
  })];
})));
neueMaterialien({
  hvNord:{color:'#c1272d',roughness:.4},hvSued:{color:'#2c7a45',roughness:.4},hvKern:{color:'#5d6d7a',roughness:.45,metalness:.3},hvSpule:{color:'#33383d',roughness:.5},hvGross:{color:'#6d2f24',roughness:.45},
  ...Object.fromEntries(WINDUNGEN.map(N=>['hvN'+N,front(300,140,'#eef0ee',[[String(N),150,58,64,'#17191c'],['Windungen',150,110,28,'#4b5056',500]])])),
  hvScheibe:{color:'#fff6d8',emissive:'#ffe7a0'},hvWid:front(420,90,'#e9ebe8',[['Schiebewiderstand',210,46,34]]),hvLast:front(300,150,'#e9ebe8',[['7 Ω',150,60,56],['11 W',150,116,30,'#4b5056',500]])
});
export function quelle(A,x,z,id,w=0){
  const K=QUELLE[id][1],k=K.length,b=breite(k);
  const q=A.gruppe(s=>{
    s.kasten('svGrau',b,QH,QT,0,QH/2+.008,0);bild(s,'hq'+id,b-.004,QH-.004,0,QH/2+.008,QT/2+.0006);
    for(const a of seiten)for(const c of seiten)s.zyl('schwarz',.008,.008,a*(b/2-.016),.004,c*(QT/2-.018),{n:14});
    K.forEach((_,i)=>{const u=spalte(i,k);s.kasten('schwarz',.06,.024,.001,u,.098,QT/2+.001).zyl('anthrazit',.0125,.014,u,.063,QT/2+.007,{...tief,n:28});for(const a of seiten)s.zyl(a>0?'rot':'blau',.0055,.012,u+a*.018,.027,QT/2+.005,{...tief,n:18});});
  },x,0,z);
  q.rotation.y=w;const c=cos(w),s=sin(w);
  return {zeige:K.map((_,i)=>A.screen(spalte(i,k),.098,QT/2+.0018,.056,.021,true,0,q)),
    buchse:(i,a)=>{const u=spalte(i,k)+a*.018,v=QT/2+.014;return [x+u*c+v*s,.027,z-u*s+v*c];},hinten:[x,z-QT/2]};
}
// Punkte einer Messreihe im Achsenkreuz, dazu der Punkt, der gerade eingestellt ist
export const messbild=(name,h,p,x,y,wo)=>anzeige(name,h,g=>{const D=achsen(g,h,typeof x==='function'?x():x,typeof y==='function'?y():y);for(const q of p.z.P)D.punkt(q[0],q[1],['#64e8ca','#8dbbff','#ff9f7a','#e6a8ff'][q[2]%4],3.2);const w=wo();if(w)D.punkt(w[0],w[1],'#ffd069',4.4);});
const loeschen=p=>knopf('Kennlinie löschen',()=>{p.z.P=[];});
// ---------------------------------------------------------------- Halleffekt
const hall=art=>{
  const H=HALLPROBE[art],spannung=z=>z.an?hallspannung(art,z.I,z.pol*hallfeld(z.M,art),z.poti)*1e6:0;
  return {
    strom:true,blick:[.02,.15,.02,1.14,.54,-.1,.36],detail:[-.07,.14,.03,.48,.36,-.1,.3,.1],blicke:['Aufbau','Probe'],
    wissen:art?'Der Wismutstab ist 2 mm dick, höchstens 5 A sind erlaubt. Die Hallkonstante im Modell beträgt −5 · 10⁻⁷ m³/C. Wismut erwärmt sich, deshalb wartet man im echten Versuch zwischen den Messungen.'
      :'Das Silberband ist 20 mm breit und nur 0,05 mm dick. Die Hallkonstante im Modell beträgt −8,9 · 10⁻¹¹ m³/C. Das Eisen des Magneten sättigt oberhalb von etwa 8 A, deshalb wächst das Feld dann nur noch wenig.',
    start:{an:true,I:0,M:0,pol:1,poti:.7},
    felder:(p,z)=>[
      tasten(um(p,'an','Netzgeräte ein','Netzgeräte aus',null,true),knopf(()=>z.pol>0?'Magnet umpolen':'Magnet zurückpolen',()=>{z.pol*=-1;})),
      regler(p,'Querstrom','I',0,H.Imax,art?.25:1,'A',art?2:0),regler(p,'Magnetstrom','M',0,H.mag,art?.25:.5,'A',art?2:1),
      regler(p,'Potentiometer für den Nullpunkt','poti',.4,1.6,.01,'',2),
      werte(['Mikrovoltmeter',()=>n(spannung(z),1)+' µV'],['Feld laut Kalibrierkurve',()=>n(z.an?1000*z.pol*hallfeld(z.M,art):0)+' mT'])
    ],
    gesperrt:z=>!z.an,zeile:z=>[n(z.I,art?2:0),n(1000*z.pol*hallfeld(z.M,art)),n(spannung(z),1)],
    bau(A,p){
      const mx=-.08,mz=.03,w=.62,M=A.gruppe(s=>hallmagnet(s,art?.014:.012),mx,0,mz);M.rotation.y=w;
      // Probe steht quer im Spalt, Vorderseite nach links vorn
      const P=A.gruppe(s=>lage(s,[0,art?.105:.115,art?.098:0],[0,-flach,0],q=>{(art?hallwismut:hallsilber)(q);}),0,0,0,M);
      A.gruppe(s=>{const zz=art?.098:.062;s.kasten('hellgrau',.05,.012,.06,0,.006,zz+.02).zyl('chrom',.005,art?.1:.108,0,.06,zz,{n:14});},0,0,0,M);void P;
      const q1=quelle(A,-.42,-.06,'quer'),q2=quelle(A,.23,-.09,'magnet'),mv=A.messgeraet('svMikro',.42,.09,-.22);A.leiste([-.42,-.145],[.23,-.175]);
      const c=cos(w),s=sin(w),welt=(x,y,z)=>[mx+x*c+z*s,y,mz-x*s+z*c];
      const [l,r]=art?[welt(-.03,.133,.063),welt(-.03,.133,.098)]:[welt(-.02,.165,.055),welt(-.02,.165,-.055)];
      A.kabel('rot',q1.buchse(0,1),[[-.36,.01,.09],[-.26,.01,.13]],l,.0028);A.kabel('blau',q1.buchse(0,-1),[[-.42,.01,.12],[-.24,.01,.16],[-.2,.08,.1]],r,.0028);
      A.kabel('rot',q2.buchse(0,1),[[.24,.01,.06],[.14,.01,.09]],welt(.104,.108,.052));A.kabel('blau',q2.buchse(0,-1),[[.2,.01,.05],[.08,.01,.12]],welt(-.056,.108,.052));
      const [h1,h2]=art?[welt(-.03,.133,.133),welt(-.03,.167,.148)]:[welt(-.018,.227,.03),welt(-.018,.227,-.03)];
      A.kabel('gruen',mv.buchse(1),[[.44,.01,.18],[.2,.01,.2],[.03,.03,.17]],h1,.0014);A.kabel('schwarz',mv.buchse(-1),[[.36,.01,.19],[.18,.01,.215],[.0,.03,.19]],h2,.0014);
      let u=0;
      A.zeige=(z,dt)=>{const soll=spannung(z);u+=(soll-u)*(dt?min(1,dt*4):1);q1.zeige[0](z.an?n(z.I,art?2:1):'');q2.zeige[0](z.an?n(z.pol*z.M,art?2:1):'');mv(z.an?n(abs(u)<.05?0:u,1):'');};
    }
  };
};
// ---------------------------------------------------------------- Magnetfeldmessgerät NEVA 7310
const NULL7310=.34;                                        // Fehlanzeige in mT, solange nicht abgeglichen
const b7310=z=>1000*polfeld(MAGNETE[z.magnet],z.r/100)*cos(z.winkel*PI/180);
const feld7310={
  strom:true,blick:[.0,.13,.02,1.14,.52,-.06,.36],detail:[.36,.04,.05,.36,.24,-.1,.55,.08],blicke:['Aufbau','Sonde'],
  wissen:'Das Messgerät verstärkt die Hallspannung der Sonde, angezeigt wird sie auf dem Zeigerinstrument daneben. Vollausschlag bedeutet den eingestellten Bereich. Das Feld der Magnete ist auf ihrer Achse nach der Formel für einen gleichmäßig magnetisierten Zylinder gerechnet.',
  start:{magnet:0,r:15,winkel:0,bereich:0,null:0},
  felder:(p,z)=>[
    wahl(p,'Magnet','magnet',MAGNETE.map(m=>m.n)),wahl(p,'Messbereich','bereich',BEREICHE.map(b=>b+' mT')),
    regler(p,'Nullpunkt','null',-.6,.6,.02,'',2),regler(p,'Abstand vom Pol','r',0,20,.5,'cm',1),regler(p,'Sonde drehen','winkel',-90,180,10,'°'),
    werte(['Zeiger',()=>{const v=feld7310.zeiger(z);return v>10.2?'über der Skala':v<-.1?'unter null':n(max(0,v),1)+' Teile von 10';}])
  ],
  zeiger:z=>(b7310(z)+NULL7310+z.null)/BEREICHE[z.bereich]*10,
  gesperrt:z=>{const v=feld7310.zeiger(z);return v>10.2||v<-.1;},
  zeile:z=>[n(z.r,1),z.winkel,BEREICHE[z.bereich]+' mT',n(feld7310.zeiger(z)*BEREICHE[z.bereich]/10,z.bereich>1?0:2)],
  bau(A,p){
    const nx=-.41,ix=-.16,iz=-.05,y=.05,zz=.04,px=.42;
    A.gruppe(neva7310,nx,0,-.05);A.gruppe(s=>zehner(s,false,false,{}),ix,0,iz);const zeiger=instrument({gruppe:(...a)=>A.gruppe(...a)},ix,0,iz);A.leiste([nx,-.15]);
    A.kabel('rot',[nx+.066,.108,.067],[[nx+.1,.04,.1],[ix-.09,.01,.08]],[ix-.051,.02,iz+.08]);A.kabel('blau',[nx+.046,.108,.067],[[nx+.06,.03,.12],[ix-.12,.01,.1]],[ix-.084,.02,iz+.08]);
    // Schiene mit Zentimeterteilung, Nullpunkt am Pol
    A.gruppe(s=>{s.kasten('kbKoffer',.44,.012,.035,px-.2,.006,zz-.03);bild(s,'fvLinealR',.42,.024,px-.203,.0125,zz-.03,-flach);s.kasten('hellgrau',.09,.026,.07,px+.05,.013,zz);});
    const mag=[A.gruppe(s=>{s.zyl('hvNord',.02,.015,.0075,0,0,{...quer,n:40}).zyl('hvSued',.02,.015,.0225,0,0,{...quer,n:40});s.kasten('hellgrau',.026,.006,.03,.016,-.022,0);},px,y,zz),A.gruppe(s=>{s.zyl('hvNord',.008,.06,.03,0,0,{...quer,n:28}).zyl('hvSued',.008,.06,.09,0,0,{...quer,n:28});for(const x of [.03,.075])s.kasten('hellgrau',.012,.02,.02,x,-.017,0);},px,y,zz)];
    const halter=A.gruppe(s=>{s.kasten('schwarz',.03,.026,.05,0,.013,.11).kasten('hellgrau',.02,.014,.03,0,.032,.11);}),sonde=A.gruppe(s=>lage(s,[0,0,0],[0,0,0],q=>lage(q,[0,-.0095,0],[],hallsonde)),0,y,0,halter);
    let kabel=null,sig='';
    A.zieh([.05,.08,.2],[0,.04,.08],'Sonde vom Magneten wegziehen',{entlang:[1,0,0],beginn:()=>p.z.r,zieh:(d,r)=>{p.z.r=round(klemm(r-d*100,0,20)*2)/2;}},halter);
    let v=0;
    A.zeige=(z,dt)=>{
      const x=px-z.r/100-.003;halter.position.set(x,0,zz);sonde.position.set(0,y,.076);sonde.rotation.z=flach+z.winkel*PI/180;mag.forEach((m,i)=>m.visible=i===z.magnet);
      const soll=klemm(feld7310.zeiger(z),-.25,10.35);v+=(soll-v)*(dt?min(1,dt*5):1);zeiger(v);
      if(sig!==String(x)){sig=String(x);if(kabel)A.W.entferne(kabel);kabel=A.gruppe(s=>leitung(s,'hellgrau',[[x,y,zz+.19]],[[x-.04,.008,zz+.2],[x*.4-.1,.005,.225],[nx+.1,.005,.2],[nx-.05,.012,.11]],[[nx-.058,.036,.075]],.003));}
    };
  }
};
// ---------------------------------------------------------------- Diode und Triode
function gluehteil(A,x){ // Draht und Schein, Helligkeit nach Heizung
  A.gruppe(s=>gluehdraht(s,'chrom'),x,ROEHRE.y-.012,0);const heiss=A.gruppe(s=>gluehdraht(s,'obGlut'),x,ROEHRE.y-.012,.0004);
  const schein=A.punkt(.075,'#ff8a35',x,ROEHRE.y-.014,.002);
  return h=>{const e=klemm((h-1.2)/5,0,1);heiss.visible=e>.02;schein.visible=e>.02;schein.material.opacity=e*.75;schein.scale.setScalar(.04+.05*e);};
}
const waerme=(z,dt)=>{z.H+=(z.UH*(z.an?1:0)-z.H)*min(1,dt*.7);};
const diode={
  strom:true,blick:[0,.16,.02,1.0,.5,-.08,.26],detail:[0,.17,0,.24,.24,-.1,.1,.06],blicke:['Aufbau','Röhre'],
  wissen:'Das Modell verbindet das Raumladungsgesetz mit der Sättigung nach Richardson. Der Draht braucht einige Sekunden, bis er heiß ist. In der echten Röhre liegen an der Anode gefährliche Spannungen an, deshalb baut hier nur die Lehrkraft.',
  start:{an:true,UH:0,UA:100,H:0,P:[]},
  felder:(p,z)=>[
    tasten(um(p,'an','Netzgerät ein','Netzgerät aus',null,true),loeschen(p)),
    regler(p,'Heizspannung','UH',0,6.3,.1,'V',1),regler(p,'Anodenspannung','UA',-200,300,25,'V'),
    werte(['Milliamperemeter',()=>n(diode.I(z),2)+' mA']),messbild('Kennlinie I(U)',170,p,[-200,300,5,0,'U_A / V'],[0,1.6,4,1,'I_A / mA'],()=>z.an?[z.UA,diode.I(z)]:null)
  ],
  I:z=>z.an?diodenstrom(z.UA,z.H):0,takt:waerme,gesperrt:z=>!z.an,
  zeile:z=>{const I=diode.I(z);z.P.push([z.UA,I,round(z.UH*2)]);return [n(z.UH,1),z.UA,n(I,2)];},
  bau(A){
    const q=quelle(A,-.36,-.05,'diode'),ma=A.messgeraet('svMilli',.32,.02,-.12);A.gruppe(s=>demoroehre(s,false,'obDiodenschild'));const glut=gluehteil(A,0);A.leiste([-.36,-.135]);
    A.kabel('schwarz',q.buchse(0,-1),[[-.42,.01,.09],[-.12,.01,.11]],[-.045,.017,.062]);A.kabel('gruen',q.buchse(0,1),[[-.36,.01,.08],[-.08,.01,.09]],[0,.017,.062]);
    A.kabel('blau',q.buchse(1,-1),[[-.31,.01,.11],[.1,.008,.17]],ma.buchse(-1));A.kabel('rot',ma.buchse(1),[[.32,.01,.11],[.12,.01,.1]],[.045,.017,.062]);A.kabel('rot',q.buchse(1,1),[[-.27,.02,.05],[-.12,.01,.03]],[-.045,.017,.055]);
    A.zeige=z=>{q.zeige[0](z.an?n(z.UH,1):'');q.zeige[1](z.an?n(z.UA):'');ma(z.an?n(diode.I(z),2):'');glut(z.H);};
  }
};
const triode={
  strom:true,blick:[0,.16,.02,1.08,.52,-.08,.26],detail:[0,.17,0,.24,.24,-.1,.1,.06],blicke:['Aufbau','Röhre'],
  wissen:'Verstärkungsfaktor der Röhre im Modell: 24. Beim Verstärker liegt ein Arbeitswiderstand von 300 kΩ in der Anodenleitung. Beide Kurven sind mit derselben Zeit, aber verschiedenen Maßstäben gezeichnet.',
  start:{an:true,UH:6,UA:200,UG:-4,H:6,art:0,s:.5,P:[]},
  felder:(p,z)=>[
    wahl(p,'Schaltung','art',['Kennlinie','Verstärker']),tasten(um(p,'an','Netzgerät ein','Netzgerät aus',null,true),loeschen(p)),
    {...regler(p,'Heizspannung','UH',0,6.3,.1,'V',1)},regler(p,'Betriebsspannung','UA',0,300,25,'V'),regler(p,'Gitterspannung','UG',-12,0,.5,'V',1),
    {...regler(p,'Wechselspannung am Gitter','s',0,1.5,.1,'V',1),wenn:()=>z.art===1},
    werte(['Milliamperemeter',()=>n(triode.I(z),3)+' mA']),
    {...messbild('Kennlinie I(U_G)',170,p,[-12,0,6,0,'U_G / V'],[0,.3,3,1,'I_A / mA'],()=>z.an?[z.UG,triode.I(z)]:null),wenn:()=>z.art===0},
    {...anzeige('Gitter (grün) und Anode (orange)',190,g=>triode.schirm(g,z)),wenn:()=>z.art===1}
  ],
  I:z=>!z.an?0:z.art?triodenstrom(arbeitspunkt(z.UA,z.UG,z.H),z.UG,z.H):triodenstrom(z.UA,z.UG,z.H),takt:waerme,gesperrt:z=>!z.an,
  ua:(z,u)=>arbeitspunkt(z.UA,z.UG+u,z.H),
  schirm(g,z){ // links Volt am Gitter, rechts Volt an der Anode; beide um ihre Ruhelage
    const D=achsen(g,190,[0,20,4,0,'t / ms'],[-1.5,1.5,6,1,'U_G / V']);if(!z.an)return;const r=triode.ua(z,0),s=t=>z.s*sin(t*PI/5);
    D.linie(s,'#64e8ca');D.linie(t=>(triode.ua(z,s(t))-r)/20,'#ffb066');g.fillStyle='#ffb066';g.textAlign='right';g.font='11px sans-serif';g.fillText('Anode: 1 Kästchen = 10 V',330,30);g.fillStyle='#64e8ca';g.fillText('Gitter: 1 Kästchen = 0,5 V',330,44);
  },
  zeile:z=>{const I=triode.I(z);if(!z.art)z.P.push([z.UG,I,round(z.UA/25)]);return [z.UA,n(z.UG,1),n(I,3)];},
  bau(A){
    const q=quelle(A,-.38,-.05,'triode'),ma=A.messgeraet('svMilli',.34,.02,-.12);A.gruppe(s=>demoroehre(s,true,'obTriodenschild'));const glut=gluehteil(A,0);A.leiste([-.38,-.135]);
    A.kabel('schwarz',q.buchse(0,-1),[[-.48,.01,.1],[-.12,.01,.13]],[-.045,.017,.062]);A.kabel('gruen',q.buchse(0,1),[[-.44,.01,.08],[-.1,.01,.1]],[-.015,.017,.062]);
    A.kabel('blau',q.buchse(1,-1),[[-.38,.01,.12],[-.04,.01,.16]],[.015,.017,.062]);A.kabel('rot',q.buchse(2,1),[[-.24,.01,.08],[.1,.008,.19]],ma.buchse(-1));A.kabel('rot',ma.buchse(1),[[.34,.01,.11],[.14,.01,.1]],[.045,.017,.062]);
    const R=A.gruppe(s=>{s.kasten('svGrau',.07,.03,.04,.17,.015,.13).zyl('obOcker',.006,.036,.17,.037,.13,{...quer,n:18}).zyl('schwarz',.0062,.004,.165,.037,.13,{...quer,n:18}).zyl('orange',.0062,.004,.176,.037,.13,{...quer,n:18});});
    A.zeige=z=>{q.zeige[0](z.an?n(z.UH,1):'');q.zeige[1](z.an?n(z.UG,1):'');q.zeige[2](z.an?n(z.UA):'');ma(z.an?n(triode.I(z),3):'');glut(z.H);R.visible=z.art===1;};
  }
};
// ---------------------------------------------------------------- Lehreroszilloskop NEVA 6720
const SX=-.03,SY=.125,SZ=.1015;                            // Schirmmitte
const punktort=z=>{const a=ablenkung(z.UA,z.UP,z.I);return [klemm(a.x,-43,43),klemm(a.y,-43,43),Math.hypot(a.x,a.y)>43];};
const lehroszi={
  strom:true,blick:[-.1,.13,.02,1.0,.46,-.06,.26],detail:[SX,SY,.1,.16,.12,0,.02,.12],blicke:['Aufbau','Schirm'],
  wissen:'Die Platten sind 20 mm lang und 14 mm voneinander entfernt, bis zum Schirm sind es 115 mm. Das sind geschätzte Maße nach den Fotos. Die Röhre leuchtet nur mit geheizter Kathode.',
  start:{an:true,UA:200,UP:0,I:0},
  felder:(p,z)=>[
    tasten(um(p,'an','Netzgerät ein','Netzgerät aus',null,true),knopf('Punkt in die Mitte',()=>{z.UP=z.I=0;})),
    regler(p,'Anodenspannung','UA',150,400,10,'V'),regler(p,'Spannung an den Platten','UP',-60,60,5,'V'),regler(p,'Strom durch die Spulen','I',-1,1,.1,'A',1),
    anzeige('Leuchtschirm, 1 Kästchen = 10 mm',230,g=>{
      g.fillStyle='#0f1613';g.fillRect(0,0,340,230);g.fillStyle='#24382f';g.beginPath();g.arc(170,115,108,0,7);g.fill();g.strokeStyle='#4c6b5c';g.lineWidth=1;for(let i=-4;i<=4;i++){const h=sqrt(max(0,108*108-(i*24)**2));g.beginPath();g.moveTo(170+i*24,115-h);g.lineTo(170+i*24,115+h);g.moveTo(170-h,115+i*24);g.lineTo(170+h,115+i*24);g.stroke();}
      if(z.an){const [x,y,weg]=punktort(z);if(!weg){g.fillStyle='#9dffc4';g.shadowColor='#5dff9d';g.shadowBlur=14;g.beginPath();g.arc(170+x*2.4,115-y*2.4,4.5,0,7);g.fill();g.shadowBlur=0;}}
    })
  ],
  gesperrt:z=>!z.an||punktort(z)[2],zeile:z=>{const [x,y]=punktort(z);return [z.UA,z.UP,n(z.I,1),n(x),n(y)];},
  bau(A){
    A.gruppe(s=>MODELLE.lehroszi.baue(s));const q=quelle(A,-.36,-.05,'oszi');A.leiste([-.36,-.135]);
    A.gruppe(s=>{for(const a of seiten){ring(s,'kupfer',.024,.005,SX+a*0,SY+a*.052,.03,flach);}});
    const pt=A.punkt(.02,'#7dffae',SX,SY,SZ),kern=A.punkt(.008,'#eafff2',SX,SY,SZ+.0004);pt.renderOrder=6;kern.renderOrder=7;
    A.kabel('rot',q.buchse(0,1),[[-.42,.01,.09],[-.2,.01,.08],[-.12,.03,.0]],[-.085,.045,-.05]);A.kabel('blau',q.buchse(0,-1),[[-.45,.01,.1],[-.22,.01,.11],[-.14,.02,.0]],[-.1,.03,-.05]);
    A.kabel('gruen',q.buchse(1,1),[[-.33,.01,.12],[-.06,.008,.14],[.06,.02,.05]],[.08,.06,-.04]);A.kabel('schwarz',q.buchse(1,-1),[[-.37,.01,.13],[-.04,.008,.16],[.08,.02,.05]],[.1,.06,-.04]);
    A.kabel('rot',q.buchse(2,1),[[-.24,.01,.09],[.08,.01,.18],[.15,.03,.05]],[.155,.11,-.03]);A.kabel('blau',q.buchse(2,-1),[[-.28,.01,.11],[.1,.01,.2],[.17,.03,.06]],[.155,.075,-.03]);
    A.zeige=z=>{q.zeige[0](z.an?n(z.UA):'');q.zeige[1](z.an?n(z.UP):'');q.zeige[2](z.an?n(z.I,1):'');const [x,y,weg]=punktort(z);pt.visible=kern.visible=z.an&&!weg;const zz=SZ-(x*x+y*y)*1.1e-6*3;pt.position.set(SX+x/1000,SY+y/1000,zz);kern.position.set(SX+x/1000,SY+y/1000,zz+.0004);};
  }
};
// ---------------------------------------------------------------- Solarpanel
const LASTEN=[0,5,10,20,30,40,60,80,100,150,250,500,1000,Infinity],ltext=R=>R===Infinity?'offen':R+' Ω';
const lese=z=>{const S=z.an?licht(z.r/100,z.neig):.006,R=LASTEN[z.last];return R===Infinity?{U:panel(1e6,S).U,I:0}:panel(R,S);};
const solar={
  strom:true,blick:[.0,.3,.02,1.12,.78,-.1,.3,.3],detail:[-.22,.14,.02,.5,.34,-.16,.62,.1],blicke:['Aufbau','Panel'],
  wissen:'Panel mit 36 Zellen in Reihe. Bei vollem Sonnenlicht liefert es im Modell rund 0,3 A. Die Lampe bringt je nach Abstand nur einen Teil davon. Vorsicht, die Lampe wird sehr heiß.',
  start:{an:true,r:30,neig:0,last:13,P:[]},
  felder:(p,z)=>[
    tasten(um(p,'an','Lampe ein','Lampe aus',null,true),loeschen(p)),
    {...regler(p,'Widerstand','last',0,LASTEN.length-1,1,''),text:v=>ltext(LASTEN[v])},regler(p,'Abstand der Lampe','r',25,45,1,'cm'),regler(p,'Neigung des Panels','neig',0,70,5,'°'),
    werte(['Voltmeter',()=>n(lese(z).U,2)+' V'],['Milliamperemeter',()=>n(1000*lese(z).I,1)+' mA']),
    messbild('Kennlinie I(U)',170,p,[0,24,6,0,'U / V'],[0,300,3,0,'I / mA'],()=>{const d=lese(z);return [d.U,1000*d.I];})
  ],
  zeile:z=>{const d=lese(z);z.P.push([d.U,1000*d.I,z.r+z.neig]);return [ltext(LASTEN[z.last]).replace(' Ω',''),n(d.U,2),n(1000*d.I,1)];},
  bau(A,p){
    const px=-.24,py=.11,pz=.02;
    const pan=A.gruppe(s=>panelbild(s),px,py,pz);A.gruppe(s=>{for(const a of seiten){panelfuss(s,px+a*.19,pz,.115);s.zyl('schwarz',.009,.012,px+a*.197,py,pz,{...quer,n:16});}});
    A.gruppe(s=>s.kasten('hellgrau',.14,.018,.12,-.5,.009,-.14).zyl('chrom',.007,.66,-.5,.34,-.14,{n:18}));
    const lampe=A.gruppe(s=>{s.zyl('schwarz',.045,.06,0,.045,0,{n:36,r2:.028}).zyl('schwarz',.018,.05,0,.095,0,{n:24}).zyl('hvScheibe',.041,.002,0,.0142,0,{n:36});s.kasten('chrom',.27,.009,.009,-.135,.085,0,0,-.56,0);s.kasten('hellgrau',.026,.026,.026,-.232,.085,-.146);}),glanz=A.punkt(.2,'#ffe9b0',0,.01,0,lampe);
    const kegel=A.eben(new THREE.CylinderGeometry(.04,.19,1,40,1,true),leuchten({color:'#fff0c0',opacity:.1,side:THREE.DoubleSide}),px,0,pz);
    const V=A.messgeraet('svVolt',.2,-.09,-.1),I=A.messgeraet('svMilli',.42,-.05,-.25);A.leiste([-.46,-.2,.012]);
    // Schiebewiderstand
    A.gruppe(s=>{for(const a of seiten)s.kasten('schwarz',.012,.07,.06,.27+a*.13,.035,.14);s.zyl('obDraht',.021,.246,.27,.034,.14,{...quer,n:28});for(const i of reihe(30))ring(s,'kupfer',.0212,.0006,.155+i*.0079,.034,.14,0,flach);s.zyl('chrom',.0035,.25,.27,.066,.14,{...quer,n:12});bild(s,'hvWid',.08,.017,.27,.011,.1712);});
    const schieb=A.gruppe(s=>s.kasten('schwarz',.022,.02,.026,0,.066,.14).kasten('messing',.008,.018,.004,0,.052,.14));
    A.zieh([.05,.06,.06],[0,.066,.14],'Widerstand verstellen',{entlang:[1,0,0],beginn:()=>p.z.last,zieh:(d,l)=>{p.z.last=round(klemm(l+d*60,0,13));}},schieb);
    A.zieh([.12,.16,.12],[0,.06,0],'Lampe höher oder tiefer hängen',{entlang:[0,1,0],beginn:()=>p.z.r,zieh:(d,r)=>{p.z.r=round(klemm(r+d*100,25,45));}},lampe);
    A.kabel('rot',[px+.12,.1,-.06],[[.0,.01,-.03],[.08,.01,.05]],V.buchse(1));A.kabel('schwarz',[px+.12,.1,-.04],[[.0,.01,.02],[.06,.01,.07]],V.buchse(-1));A.kabel('rot',V.buchse(1),[[.28,.01,.03],[.33,.01,.06]],I.buchse(-1));A.kabel('rot',I.buchse(1),[[.46,.01,.06],[.45,.02,.12]],[.405,.05,.14]);A.kabel('schwarz',V.buchse(-1),[[.14,.01,.02],[.1,.01,.1]],[.135,.05,.14]);
    A.zeige=z=>{const d=lese(z),h=py+z.r/100;pan.rotation.x=z.neig*PI/180;lampe.position.set(px,h,pz);glanz.visible=kegel.visible=z.an;kegel.position.y=py+z.r/200;kegel.scale.y=z.r/100;V(n(d.U,2));I(n(1000*d.I,1));schieb.position.x=.165+z.last*.0162;};
  }
};
// ---------------------------------------------------------------- Transformatoren
const spule=(s,N)=>{const g=N===23000,h=.082,b=g?.078:.066,t=g?.086:.074;s.kasten(g?'hvGross':'hvSpule',b,h-.012,t,0,0,0);for(const a of seiten)s.kasten('schwarz',b+.004,.006,t+.004,0,a*(h/2-.003),0);bild(s,'hvN'+N,.048,.0224,0,.012,t/2+.0006);for(const a of seiten)s.zyl(a>0?'rot':'blau',.0052,.014,a*.02,-.022,t/2+.006,{...tief,n:16});};
const spulen={
  strom:true,blick:[.0,.12,.02,1.12,.5,-.06,.3],detail:[-.05,.1,.02,.3,.24,-.1,.2,.08],blicke:['Aufbau','Transformator'],
  wissen:'Mit geschlossenem Kern gehen im Modell nur 1,5 % der Spannung verloren. Ohne Joch umfasst die zweite Spule viel weniger Feld. Mit der großen Spule entstehen lebensgefährliche Spannungen. Der echte Aufbau hat deshalb Sicherheitskabel, und nur die Lehrkraft schaltet ein.',
  start:{an:true,U1:6,a:1,b:0,kern:0},
  felder:(p,z)=>[
    tasten(um(p,'an','Netzgerät ein','Netzgerät aus',null,true),knopf('Spulen tauschen',()=>{[z.a,z.b]=[z.b,z.a];if(z.a===3){[z.a,z.b]=[z.b,z.a];p.melde('An die große Spule gehört hier keine Spannung aus dem Netzgerät.');}})),
    regler(p,'Eingangsspannung','U1',0,12,.5,'V',1),wahl(p,'Erste Spule','a',WINDUNGEN.slice(0,3).map(String)),wahl(p,'Zweite Spule','b',WINDUNGEN.map(String)),wahl(p,'Eisenkern','kern',KERN.map(k=>k[0])),
    werte(['Voltmeter 1',()=>n(spulen.U(z)[0],1)+' V'],['Voltmeter 2',()=>spulen.U(z)[1]>600?'Bereich überschritten':n(spulen.U(z)[1],1)+' V'],['Glimmlampe',()=>spulen.U(z)[1]>65?'leuchtet':'dunkel'])
  ],
  U:z=>{const U=z.an?z.U1:0;return [U,trafo(U,WINDUNGEN[z.a],WINDUNGEN[z.b],z.kern)];},gesperrt:z=>!z.an||spulen.U(z)[1]>600,
  zeile:z=>[WINDUNGEN[z.a],WINDUNGEN[z.b]+(z.kern?' *':''),...spulen.U(z).map(u=>n(u,1))],
  bau(A,p){
    const cx=-.05,cz=.02,d=.048,q=quelle(A,-.42,-.06,'wechsel'),V1=A.messgeraet('svVoltW',-.25,.09,.2),V2=A.messgeraet('svVoltW',.4,.05,-.25);A.leiste([-.42,-.145]);
    const kern=A.gruppe(s=>{s.kasten('hvKern',.136,.036,.04,cx,.024,cz);for(const a of seiten)s.kasten('hvKern',.04,.104,.04,cx+a*d,.094,cz);s.kasten('holz',.18,.006,.09,cx,.003,cz);}),joch=A.gruppe(s=>s.kasten('hvKern',.136,.036,.04,0,0,0).kasten('schwarz',.02,.016,.05,0,.024,0),cx,.165,cz);
    const S=[-1,1].map(a=>WINDUNGEN.map(N=>A.gruppe(s=>spule(s,N),cx+a*(d+.0),.088,cz)));
    const lampe=A.gruppe(s=>{s.kasten('svGrau',.06,.02,.05,.2,.01,.06).zyl('schwarz',.011,.02,.2,.03,.06,{n:20}).zyl('thGlas',.009,.034,.2,.057,.06,{n:20});for(const a of seiten)s.kasten('chrom',.0016,.02,.006,.2+a*.003,.052,.06);}),glimm=A.punkt(.045,'#ff7a3a',.2,.055,.062);void lampe;
    A.kabel('rot',q.buchse(0,1),[[-.37,.01,.05],[-.18,.02,.0]],[cx-d+.02,.066,cz+.05]);A.kabel('blau',q.buchse(0,-1),[[-.42,.01,.06],[-.2,.01,.03]],[cx-d-.02,.066,cz+.05]);
    A.kabel('rot',V1.buchse(1),[[-.2,.01,.2],[-.12,.01,.16]],[cx-d+.02,.066,cz+.055]);A.kabel('blau',V1.buchse(-1),[[-.27,.01,.22],[-.13,.01,.19]],[cx-d-.02,.066,cz+.055]);
    A.kabel('rot',V2.buchse(1),[[.42,.01,.16],[.16,.01,.2],[.06,.02,.15]],[cx+d+.02,.066,cz+.055]);A.kabel('blau',V2.buchse(-1),[[.35,.01,.17],[.14,.01,.22],[.02,.02,.16]],[cx+d-.02,.066,cz+.055]);
    A.kabel('rot',[.176,.012,.06],[[.13,.006,.09],[.07,.02,.1]],[cx+d+.02,.066,cz+.05]);A.kabel('blau',[.21,.012,.086],[[.15,.006,.13],[.04,.02,.12]],[cx+d-.02,.066,cz+.05]);
    A.klick([.15,.05,.06],[0,.01,0],'Joch auflegen oder abnehmen',()=>{p.z.kern=p.z.kern?0:1;},null,joch);
    let h=0;
    A.zeige=(z,dt)=>{const [a,b]=spulen.U(z);h+=klemm((z.kern?1:0)-h,-dt*2,dt*2);if(!dt)h=z.kern?1:0;const e=weich(h);joch.position.set(cx+.04*e,.165-.145*e+.09*sin(PI*e),cz-.11*e);kern.visible=z.kern!==2;S.forEach((L,j)=>L.forEach((g,i)=>g.visible=i===[z.a,z.b][j]));
      q.zeige[0](z.an?n(z.U1,1):'');V1(z.an?n(a,1):'');V2(z.an?b>600?'OL':n(b,1):'');glimm.visible=b>65;glimm.material.opacity=klemm(b/300,.35,1);};
  }
};
const uebungsversuch={
  strom:true,blick:[.0,.1,.03,1.0,.44,-.04,.42],detail:[0,.07,.02,.19,.15,0,.75,.04],blicke:['Aufbau','Schaltung'],
  wissen:'Jede der vier Wicklungen hat 150 Windungen und 0,6 bis 0,7 Ω. Mit angeschlossenem Widerstand fällt ein Teil der Spannung schon an den Wicklungen ab. Die Werte mit Last stehen so in der Anleitung.',
  start:{an:true,U1:6,art:0,last:0},
  felder:(p,z)=>[
    tasten(um(p,'an','Netzgerät ein','Netzgerät aus',null,true)),wahl(p,'Schaltung','art',SCHALTUNG.map(s=>s.n)),regler(p,'Eingangsspannung','U1',0,8,.5,'V',1),wahl(p,'Am Ausgang','last',['nur Voltmeter','dazu 7 Ω']),
    werte(['Eingang / Ausgang',()=>SCHALTUNG[z.art].eingang+' und '+SCHALTUNG[z.art].ausgang],['Voltmeter 1',()=>n(z.an?z.U1:0,1)+' V'],['Voltmeter 2',()=>n(z.an?uebung(z.U1,z.art,z.last):0,1)+' V'])
  ],
  gesperrt:z=>!z.an,zeile:z=>[SCHALTUNG[z.art].n,z.last?'7 Ω':'ohne',n(z.U1,1),n(uebung(z.U1,z.art,z.last),1)],
  bau(A,p){
    A.gruppe(uebungstrafo,0,0,.02);const q=quelle(A,-.38,-.06,'wechsel'),V1=A.messgeraet('svVoltW',-.24,.1,.15),V2=A.messgeraet('svVoltW',.26,.05,-.15);A.leiste([-.38,-.145]);
    const ort=(k,h=.014)=>{const [u,v]=UTR.buchsen[k],[x,y,zz]=pultpunkt(u,v,h);return [x,y,zz+.02];},gross={1:'E1',2:'E2',3:'A3',4:'A4'};
    const stecker=(s,k,m)=>{const a=ort(k,.004),b=ort(k,.02);s.rohr(m,[a,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],b],.0033,8);return b;};
    const G=SCHALTUNG.map(S=>A.gruppe(s=>{
      S.bruecken.forEach(([a,b],i)=>{const m=['obGelbstecker','obKabelblau','obSchlauchrot'][i],P=stecker(s,a,m),Q=stecker(s,b,m),h=.012+.006*i;s.rohr(m,[P,[P[0]*.7+Q[0]*.3,(P[1]*.7+Q[1]*.3)+h,(P[2]*.7+Q[2]*.3)+h*.6],[P[0]*.3+Q[0]*.7,(P[1]*.3+Q[1]*.7)+h,(P[2]*.3+Q[2]*.7)+h*.6],Q],.0017,8);});
      const an=(m,k,von,mitte,r)=>{const e=ort(gross[k],.012),f=ort(gross[k],.03),h=ort(gross[k],.05);s.rohr(m,[e,[(e[0]+f[0])/2,(e[1]+f[1])/2,(e[2]+f[2])/2],f],.0045,10);leitung(s,m,[von],mitte,[f,h],r);};
      const [e1,e2]=S.eingang.split('/'),[a1,a2]=S.ausgang.split('/');
      an('rot',e1,q.buchse(0,1),[[-.33,.01,.05],[-.15,.03,.02]],.002);an('blau',e2,q.buchse(0,-1),[[-.38,.01,.06],[-.18,.01,.05]],.002);
      an('rot',e1,V1.buchse(1),[[-.17,.01,.2],[-.11,.05,.13]],.0018);an('blau',e2,V1.buchse(-1),[[-.24,.01,.23],[-.1,.03,.19]],.0018);
      an('rot',a1,V2.buchse(1),[[.3,.01,.17],[.16,.04,.17]],.0018);an('blau',a2,V2.buchse(-1),[[.2,.01,.16],[.13,.04,.2]],.0018);
    }));
    const last=A.gruppe(s=>{s.kasten('svGrau',.08,.03,.05,.4,.015,.16);bild(s,'hvLast',.05,.025,.4,.015,.1856);s.zyl('obOcker',.007,.05,.4,.04,.16,{...quer,n:20});leitung(s,'rot',[[.43,.03,.16]],[[.44,.01,.2],[.36,.01,.2]],[V2.buchse(1)],.0018);leitung(s,'blau',[[.37,.03,.16]],[[.34,.01,.17]],[V2.buchse(-1)],.0018);});
    A.klick([.16,.1,.13],[0,.07,.03],'Nächste Schaltung stecken',()=>{p.z.art=(p.z.art+1)%4;});
    A.zeige=z=>{G.forEach((g,i)=>g.visible=i===z.art);last.visible=z.last===1;q.zeige[0](z.an?n(z.U1,1):'');V1(z.an?n(z.U1,1):'');V2(z.an?n(uebung(z.U1,z.art,z.last),1):'');};
  }
};
export const HALLVERSUCHE={hallgermanium:germanium(quelle),hallsilber:hall(0),hallwismut:hall(1),magnetfeld7310:feld7310,diode555:diode,triode555:triode,lehroszi,solarpanel:solar,spulentrafo:spulen,uebungstrafo:uebungsversuch};
export class Hallplatz extends Sammlungsplatz{
  constructor(app){super(app,'hallplatz','Halleffekt, Röhren und Transformatoren',HALL,[11.73,2.45],.4,'A313');}
  get versuche(){return HALLVERSUCHE;}
}
