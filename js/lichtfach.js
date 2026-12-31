// A316, vierter Schrank. Maße in m, Vorderseite +z. Fach und Versuch teilen die Baugruppen.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { lage } from './mechanikteile.js';
import { bild, ring, tief, quer, kugel, seiten } from './nachbau.js';
import { front } from './versuchsaufbau.js';
import { fototeil, insFach } from './fachkoerper.js';
import { fuss } from './schranklabor.js';
import { GLASKANTE, GLASHOEHE } from './lichtwege.js';

const {PI, sin, cos}=Math;
const M=(id,baue)=>MODELLE[id]={baue,blick:.46,schatten:[.4]};
const schild=(name,farbe='#30383c')=>front(600,100,farbe,[[name,300,50,53,'#fff']]);
function teilung(g){
  for(let i=0;i<360;i+=2){
    g.save();g.translate(512,512);g.rotate(i*PI/180);g.fillStyle='#252f37';
    g.fillRect(-1,-505,i%10?2:4,i%10?16:37);
    if(!(i%10)){g.font='600 25px sans-serif';g.textAlign='center';g.fillText(Math.abs((i+90)%180-90)+'',0,-436);}
    g.restore();
  }
  g.fillRect(22,511,980,2);g.fillRect(511,22,2,980);
}
neueMaterialien({
  tubus4:{color:'#fa660e',roughness:.36}, objektiv4:{color:'#244864',metalness:.4,roughness:.12},
  wasser4:{color:'#65cce9',transparent:true,opacity:.32,depthWrite:false,roughness:.08},
  flint4:{color:'#85bdd7',transparent:true,opacity:.34,depthWrite:false,roughness:.1,side:THREE.DoubleSide},
  vollglas4:{color:'#b8e4ed',transparent:true,opacity:.28,depthWrite:false,roughness:.07,side:THREE.DoubleSide},
  schliff4:{color:'#ddf5f8',transparent:true,opacity:.72,depthWrite:false,roughness:.16},
  glaskante4:{color:'#628d99',transparent:true,opacity:.64,depthWrite:false},
  op4:schild('OP 5','#ab7502'),
  haft4:schild('PHYWE   Haftoptik','#245080'),tank4:schild('LEYBOLD    464 26'),
  warm4:front(600,280,'#adb1ac',[['INNENTEMPERATUR',300,44,43],['TEMPERATURE INSIDE',300,233,42]]),
  grad4:front(1024,1024,'#fffdf4',[],teilung),
  strom4:front(800,534,'#ccd2cf',[['PHYWE',672,478,30],['extern',677,69,26],['4500 – 18000',710,147,21],
    ['1000 – 5000',710,224,21],['150 – 1200',710,303,21],['ON    OFF',710,385,22],['min⁻¹',287,475,23]],g=>{
    g.translate(275,258);
    for(let i=0;i<3;i++)for(let j=0;j<=60;j++){
      g.save();g.rotate((j/60-.5)*5.2);const r=244-i*44;
      g.fillStyle=['#121716','#1b496a','#992e21'][i];g.fillRect(-1,-r,j%5?2:4,j%5?10:17);
      if(!(j%10)){g.font='bold 17px sans-serif';g.textAlign='center';g.fillText([150+175*j/10,Math.round(1000+4000*j/60),4500+2250*j/10][i],0,-r+35);}
      g.restore();
    }
    g.resetTransform();
  }),
  farbrad4:front(512,512,'#fff',[],g=>{
    for(const [i,c] of ['#ff4a38','#ffad16','#f5e73a','#44b164','#3b93df','#703da1'].entries()){
      g.fillStyle=c;g.beginPath();g.moveTo(256,256);g.arc(256,256,257,i*PI/3,(i+1)*PI/3+.004);g.fill();
    }
    g.fillStyle='white';g.fillRect(248,5,16,75);g.strokeRect(248,5,16,75);
  })
});
const platte=(s,m,r,x,y,z)=>s.dazu(m,new THREE.CircleGeometry(r,80),x,y,z);
function fachkasten(s,b,h,t,m){
  s.kasten(m,b,.005,t,0,.0025,0);
  for(const a of seiten)s.kasten(m,.005,h,t,a*(b-.005)/2,h/2,0).kasten(m,b,h-.009,.005,0,(h-.009)/2,a*(t-.005)/2);
}
M('holz4',s=>{for(const a of seiten)s.kasten('klotz',.097,.107,.323,a*.05,.0535,0);});
export function wanne(s){
  s.kasten('spsweiss',.294,.29,.006,0,.151,-.016);
  for(const a of seiten)s.kasten('schwarz',.038,.009,.112,.104*a,.0045,0)
    .kasten('labgefaess',.006,.15,.032,.133*a,.127,.003);
  s.kasten('labgefaess',.272,.006,.034,0,.055,.003).kasten('labgefaess',.272,.15,.003,0,.127,.02)
    .kasten('labglas',.272,.001,.002,0,.202,.021);
  for(const y of [.018,.034])s.zyl('schwarz',.005,.014,-.138,y,-.008,tief);
  bild(s,'tank4',.068,.011,.1,.027,-.0125);
}
export function faecherlicht(s){
  s.zyl('lgelox',.046,.009,0,0,.026,{...tief,n:56}).zyl('alu',.051,.012,0,0,.034,{...tief,n:56});
  ring(s,'metall',.05,.001,0,0,.04);
  for(let i=0;i<3;i++)s.zyl('schwarz',.002,.003,.027*cos(i*2*PI/3),.027*sin(i*2*PI/3),.04,tief);
  bild(s,'warm4',.056,.025,0,0,.0406,0,0,.49);
  s.kasten('messing',.009,.009,.002,0,0,.041,0,0,PI/4).zyl('chrom',.006,.018,0,-.055,.03);
  for(let i=-4;i<=4;i++)lage(s,[],[0,0,.15*i],q=>q.kasten('spsweiss',.004,.002,.006,.045,0,.024));
}
M('wanne4',s=>{wanne(s);lage(s,[-.084,.108,0],[],faecherlicht);
  s.rohr('schwarz',[[-.084,.048,.03],[-.077,.018,.036],[-.05,.013,.028],[-.034,.036,.012]],.0025);});
M('winkel4',s=>{
  s.zyl('alu',.142,.006,0,.145,0,{...tief,n:76}).zyl('metall',.006,.035,0,.145,.02,tief);
  platte(s,'grad4',.14,0,.145,.0034);
  s.kasten('lgelox',.125,.007,.063,0,.0035,0);
});
M('plan4',s=>{s.kasten('gruenlack',.155,.008,.075,0,.004,0)
  .kasten('gruenlack',.143,.114,.006,0,.065,-.004).kasten('spiegelblank',.14,.11,.004,0,.065,.001);});
M('rund4',s=>{
  s.zyl('spiegelblank',.059,.009,0,.079,0,{...tief,n:52});
  ring(s,'schwarz',.06,.003,0,.079,0);
  for(const a of seiten)s.rohr('lgelox',[[a*.061,.079,0],[a*.067,.076,0],[a*.067,.003,.032],[a*.067,.003,-.032],[a*.067,.076,0]],.0018);
});
export function fluegel(s){
  s.kasten('labblech',.004,.187,.134,0,.102,.069).kasten('spiegelblank',.006,.18,.13,0,.102,.069);
}
M('klapp4',s=>{s.zyl('messing',.004,.202,0,.101,-.06);
  for(const v of seiten)lage(s,[0,0,-.06],[0,v*.76,0],fluegel);
  s.kasten('hammer',.21,.008,.15,0,.004,0);});
export function rad4(s){
  s.zyl('labblech',.113,.003,0,0,0,{...tief,n:80});platte(s,'farbrad4',.112,0,0,.0016);
  s.zyl('metall',.012,.013,0,0,.006,tief);
}
export function antrieb4(s){
  s.kasten('labblech',.246,.252,.005,0,.13,-.014).kasten('lgelox',.169,.01,.115,0,.005,-.026)
    .zyl('hammer',.031,.066,0,.134,-.045,tief).zyl('chrom',.005,.025,0,.134,-.006,tief);
  for(const v of seiten)s.zyl(v>0?'labrot':'schwarz',.005,.008,.108*v,.017,-.009,tief);
}
M('fernrohr4',s=>{
  // Das Fernrohr steht auf der Sonnenblende, Okular nach oben.
  const rund={n:32};
  s.zyl('schwarz',.025,.006,0,.003,0,rund).zyl('tubus4',.0245,.03,0,.021,0,rund)
    .zyl('tubus4',.021,.096,0,.084,0,rund).zyl('schwarz',.022,.012,0,.138,0,rund)
    .zyl('chrom',.015,.017,0,.152,0,rund).zyl('schwarz',.017,.018,0,.169,0,rund)
    .zyl('objektiv4',.011,.001,0,.178,0,rund);
  for(const y of [.034,.13,.144,.161,.175])s.zyl('metall',y>.145?.0175:.0225,.002,0,y,0,rund);
  s.zyl('objektiv4',.02,.001,0,0,0,rund);
});
M('motor4',s=>{antrieb4(s);lage(s,[0,.134,0],[],rad4);});
M('blitz4',s=>{
  for(const a of seiten)s.kasten('schwarz',.03,.01,.102,a*.071,.005,0);
  s.kasten('hammer',.2,.15,.12,0,.085,0).kasten('labblech',.192,.133,.003,0,.083,.061);
  bild(s,'strom4',.19,.13,0,.083,.063);
  for(const a of seiten)s.kasten('alu',.027,.009,.025,a*.067,.163,0);
  s.rohr('schwarz',[[-.068,.165,0],[-.046,.173,0],[.046,.173,0],[.068,.165,0]],.005);
  s.zyl('chrom',.051,.009,-.104,.087,0,{...quer,n:56}).zyl('mvreflektor',.046,.01,-.105,.087,0,quer)
    .zyl('spsweiss',.006,.067,-.112,.087,0).zyl('alu',.024,.022,-.03,.085,.074,tief)
    .zyl('schwarz',.009,.008,.018,.041,.067,tief);
  ring(s,'metall',.047,.004,-.112,.087,0,0,PI/2);
  for(let j=0;j<5;j++)s.kasten(j===4?'labrot':'alu',.017,.016,.009,.04,.131-.019*j,.067);
});
// Blenden mit echter Öffnung. Innerer Radius null bedeutet eine undurchsichtige Mittelscheibe.
export function blendenring(s,r,innen,x,y,z,m='lgelox',d=.003){
  const f=new THREE.Shape();f.absarc(0,0,r,0,2*PI);
  if(innen){const p=new THREE.Path();p.absarc(0,0,innen,0,2*PI,true);f.holes.push(p);}
  s.dazu(m,new THREE.ExtrudeGeometry(f,{depth:d,bevelEnabled:false,curveSegments:18}),x,y,z-d/2);
}
export function linse4(s,r=.0375,h=.19,art=0){
  s.zyl('chrom',.004,h-r,0,(h-r)/2,0);
  blendenring(s,r+.013,r,0,h,0,'lgelox',.018);
  ring(s,'schwarz',r+.002,.002,0,h,.009);
  if(!art)s.dazu('lglinse',new THREE.SphereGeometry(r,28,14).scale(1,1,.28),0,h,0);
  else if(art===1)blendenring(s,r,.006,0,h,0);
  else for(const a of seiten)s.kasten('schwarz',r-.001,r*1.6,.004,a*(r+.001)/2,h,0);
  s.kasten(art?'labblech':'labrot',.006,.003,.001,0,h+r+.008,.009);
}
for(const [i,n] of ['gross','mittel','klein','loch','spalt','objektiv'].entries())M('satz4'+n,s=>{
  const r=[.038,.031,.023,.032,.029,.035][i],anz=i===2?6:5;
  s.kasten('klotz',.116,.061,.302,0,.0305,0);
  for(let j=0;j<anz;j++)lage(s,[0,.06,.12-.24*j/(anz-1)],[],q=>linse4(q,r,.134,i===3?1:i===4?2:0));
});
M('satz4quer',s=>{
  s.kasten('klotz',.298,.041,.067,0,.021,0);
  for(let i=0;i<6;i++)lage(s,[(i-2.5)*.046,.041,0],[0,-1.23],q=>linse4(q,.021,.13,i%3===2?1:0));
});
M('blenden4',s=>{
  for(const a of seiten){
    blendenring(s,a>0?.0415:.0275,a>0?.01:0,.047*a,.045,0);
    s.kasten('metall',.004,.016,.005,a*.047,.08,0);
  }
});
// Die Lämpchen sitzen auf dem F, mit dem sich die Bildumkehr prüfen lässt.
export const punkteF=[[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[1,5],[2,5],[1,3]];
export function leuchtF(s,ab=.041){
  const b=ab*2,h=ab*5;
  s.kasten('labblech',ab,h+ab,.018,-ab,0,0).kasten('labblech',b,ab,.018,ab/2,h/2,0)
    .kasten('labblech',ab,ab,.018,0,.5*ab,0);
  for(const [x,y] of punkteF){
    s.zyl('messing',ab*.24,.01,(x-1)*ab,(y-2.5)*ab,.012,tief);
    kugel(s,'gluehlampe',ab*.21,(x-1)*ab,(y-2.5)*ab,.019,14);
  }
}
M('leuchtf4',s=>{s.kasten('hammer',.147,.044,.126,0,.022,0).zyl('metall',.008,.06,-.041,.066,0);
  lage(s,[0,.198,0],[],leuchtF);});
M('schirm4',s=>{
  s.kasten('labblech',.245,.314,.005,0,.163,0).kasten('lgelox',.184,.007,.08,0,.0035,0);
  for(const a of seiten)s.zyl('metall',.005,.014,a*.075,.011,0);
});
M('becher4',s=>{
  for(const a of seiten){
    s.zyl('labgefaess',.044,.107,a*.05,.054,0,{r2:.038,n:36});
    ring(s,'labglas',.044,.0013,a*.05,.108,0,PI/2);
    s.zyl('labrot',.009,.036,a*.05,.02,0);
  }
});
function keil(s,p,h,m='lglinse',y=.009){
  const f=new THREE.Shape(p.map(([x,z])=>new THREE.Vector2(x,-z)));
  s.dazu(m,new THREE.ExtrudeGeometry(f,{depth:h,bevelEnabled:false}),0,y,0,-PI/2);
}
M('geradsicht4',s=>{
  s.kasten('lgelox',.124,.01,.044,0,.005,0).kasten('lgelox',.124,.006,.044,0,.039,0);
  for(const a of seiten){
    keil(s,[[.057*a,-.017],[.057*a,.017],[.006*a,.017]],.026);
    s.kasten('metall',.004,.034,.004,.06*a,.022,-.019);
  }
  keil(s,[[-.057,-.017],[.057,-.017],[.006,.017],[-.006,.017]],.026,'flint4');
});
M('hohl4',s=>{
  const p=[[-.03,.01732],[.03,.01732],[0,-.03464]];
  keil(s,p,.06,'labgefaess',0);
  for(let i=0;i<3;i++)s.rohr('labglas',p.concat([p[0]]).map(([x,z])=>[x,.002+i*.028,z]),.0009,6,false);
  s.zyl('spsweiss',.007,.009,0,.063,0);
});
M('umkehr4',s=>keil(s,[[-.02,-.02],[.02,-.02],[-.02,.02]],.04,'flint4',0));
// Großes stehendes Prisma rechts vom leuchtenden F auf Foto 120321.
M('vollprisma4',s=>{
  const r=GLASKANTE/Math.sqrt(12),h=GLASHOEHE;
  const p=[[0,-2*r],[GLASKANTE/2,r],[-GLASKANTE/2,r]];
  keil(s,p,h,'vollglas4',0);
  for(const [i,[x,z]] of p.entries()){
    s.zyl('glaskante4',.00135,h,x,h/2,z)
      .zyl('schliff4',.00068,h,x*.969,h/2,z*.969);
    const [u,v]=p[(i+1)%3];
    for(const y of [.001,h-.001])s.rohr('glaskante4',[[x,y,z],[u,y,v]],.0012);
    s.rohr('schliff4',[[x*.97,h,z*.97],[u*.97,h,v*.97]],.0008);
  }
  s.zyl('labrot',.005,.0007,-.049,h+.00035,.028);
});
M('schmal4',s=>{
  s.zyl('metall',.0225,.01,0,.005,0);
  keil(s,[[-.0025,-.009],[.0025,-.009],[.001,.009],[-.0025,.009]],.05,'flint4');
});
M('analysator4',s=>{
  s.kasten('spsweiss',.228,.256,.004,0,.197,-.002).kasten('hammer',.14,.015,.11,0,.0075,0)
    .zyl('chrom',.006,.118,0,.061,-.009)
    .dazu('lgelox',new THREE.ConeGeometry(.049,.052,4).rotateY(PI/4),0,.197,.026,PI/2);
});
M('op54',s=>{fachkasten(s,.503,.072,.375,'beige');s.kasten('beige',.512,.021,.384,0,.076,0);
  bild(s,'op4',.084,.014,.186,.045,.188);});
M('haft4',s=>{
  fachkasten(s,.51,.063,.366,'lgelox');
  for(const a of seiten)for(let j=0;j<3;j++){
    s.zyl('metall',.052,.028,.156*(j-1),.022,a*.079);
    s.zyl('labgefaess',.046,.023,.156*(j-1),.044,a*.079);
  }
  s.kasten('labgefaess',.515,.025,.374,0,.069,0);bild(s,'haft4',.13,.022,.148,.026,.184);
});
export const filter4=['#ea3030','#36cb68','#395ad5','#ffd942','#28ced5','#dc3b88'];
for(const [i,color] of filter4.entries())neueMaterialien({['filter4'+i]:{color,transparent:true,opacity:.75,side:THREE.DoubleSide}});
M('filterlade4',s=>{
  fachkasten(s,.236,.054,.331,'labblau');
  for(let i=0;i<6;i++)lage(s,[(i%2-.5)*.11,.013,.105-Math.floor(i/2)*.105],[-PI/2],q=>{
    blendenring(q,.047,.039,0,0,0);platte(q,'filter4'+i,.04,0,0,0);
  });
});
export function lichtfach(app,s,y){
  const stell=(i,j,modell,x,z,u,n,w=0)=>{
    const t=j==null?{}:fototeil('120321',j);
    Object.assign(t,{modell,n:n||t.n,u:[u,...(t.u||[]).filter(k=>k!==u)]});
    return insFach(app,s,t,[x,(y[i]||0),z],w);
  };
  for(const j of [2,17]){const t=fototeil('120321',j);if(t)t.fort=true;}
  stell(0,1,'holz4',.135,-.231,'fabbild4','Holzklötze zum Unterbauen');
  stell(0,0,'optikkasten1',.853,-.24,'optik1','Optikkasten OE1 · Strahlenoptik',-PI/2);
  stell(1,null,'wanne4',.175,-.159,'wanne4','Reflexion und Brechung · LEYBOLD 464 26',.09);
  stell(1,6,'rund4',.424,-.12,'rund4');
  stell(1,7,'plan4',.601,-.124,'plan4','Planspiegel auf grünem Fuß',-.08);
  stell(1,9,'fernrohr4',.718,-.082,'fernrohr4','Oranges Fernrohr');
  stell(1,4,'motor4',.836,-.245,'blitz4',null,-1.23);
  stell(1,null,'winkel4',.506,-.368,'plan4','Zweite Winkelscheibe');
  stell(1,3,'winkel4',1.045,-.253,'plan4','Optische Winkelscheibe mit Metallrückseite',-1.22);
  for(const [i,n] of ['gross','mittel','objektiv','klein','loch','spalt'].entries()){
    const x=[.089,.227,.365,.789,.927,1.065][i];
    stell(2,10+i,'satz4'+n,x,-.243,i===0||i===4?'fehler4':'fabbild4',
      ['Große Sammellinsen · Ø 75 mm','Linsen auf Stiel','Objektive in Fassungen','Kleine Linsen auf Stiel','Lochblenden','Spaltblenden'][i]);
  }
  stell(2,null,'geradsicht4',.556,-.206,'geradsicht4','Geradsichtprisma 466 05 mit Halter 466 04');
  stell(2,null,'schmal4',.47,-.103,'schmal4','Schmales Prisma · 465 25');
  stell(2,null,'hohl4',.567,-.096,'hohl4','Hohlprisma · 465 51');
  stell(2,null,'umkehr4',.66,-.1,'umkehr4','Umkehrprisma · 465 47');
  stell(2,null,'satz4quer',.577,-.371,'fabbild4','Linsen und Blenden im Querständer');
  stell(2,null,'blenden4',.56,-.264,'fehler4','Blendenpaar · LEYBOLD 461 60');
  stell(3,null,'becher4',.12,-.086,'hohl4','Bechergläser');
  stell(3,null,'analysator4',.161,-.339,'analysator4','Spiegelanalysator · LEYBOLD 472 79');
  stell(3,18,'leuchtf4',.291,-.17,'fabbild4','Leuchtendes F mit Glühlämpchen');
  stell(3,null,'vollprisma4',.47,-.108,'vollprisma4','Großes Glasprisma · 60°',.45);
  stell(3,20,'klapp4',.664,-.131,'klapp4','Verstellbarer Winkelspiegel');
  stell(3,null,'schirm4',.531,-.37,'fabbild4','Weißer Projektionsschirm');
  stell(3,22,'blende',.853,-.159,'fabbild4','Lochblende im Holzfuß');
  stell(3,23,'schirme',1.052,-.235,'filter4','Schirme aus Glas und Blech',-PI/2);
  stell(4,24,'op54',.294,-.248,'filter4');
  stell(4,25,'haft4',.859,-.242,'plan4');
  stell(5,27,'filterlade4',.144,-.221,'filter4');

  stell(5,null,'blitz4',.574,-.16,'blitz4','PHYWE Stroboskop · triggerbar 21805.93');
  // Lose Schirme auf dem Optikkasten, Strahlungswürfel und Thermosäule in den Lücken ganz unten
  for(const [x,z,w,m,n,u] of [[.17,-.17,.12,'stUvschirm','Ultraviolett-Leuchtschirm LEYBOLD 469 42','uvschirm'],[.36,-.2,-.1,'stZinkschirm','Zinksulfidschirm LEYBOLD 468 72','zinksulfid']])insFach(app,s,{n,modell:m,u:[u]},[x,(y[4]||0)+.0868,z],w);
  stell(5,null,'stWuerfel',.345,-.15,'strahlungswuerfel','Strahlungswürfel mit Rührer LEYBOLD 389 26',.35);
  stell(5,null,'stThermosaeule',.755,-.13,'strahlungswuerfel','Thermosäule nach Moll LEYBOLD 557 36',.3);
  stell(5,28,'movistrob',.99,-.237,'movistrob');
}
