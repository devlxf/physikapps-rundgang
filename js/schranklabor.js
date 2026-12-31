// A316, Schrank 6. Dieselben Baugruppen werden im Fach und auf dem Tisch verwendet.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { lage } from './mechanikteile.js';
import { neueMaterialien } from './material.js';
import { bild, quer, tief, ring, kugel, seiten } from './nachbau.js';
import { front, buchse, drehknopf } from './versuchsaufbau.js';
import { fototeil, insFach } from './fachkoerper.js';
import { netzlautsprecher } from './laborlautsprecher.js';
import './hochfrequenzgeraete.js';
const { PI,cos,sin }=Math;
const M=(id,baue)=>MODELLE[id]={baue,blick:.58,schatten:[.4]};
const etikett=(name,farbe='#174780')=>front(630,100,farbe,[[name,315,50,45,'#ffffff']]);
neueMaterialien({
  labgefaess:{color:'#bbddee',roughness:.18,transparent:true,opacity:.18,side:THREE.DoubleSide},
  labblau:{color:'#194781',roughness:.5},labblech:{color:'#d7d8ce',roughness:.51,metalness:.25},
  labglas:{color:'#accddd',roughness:.14,metalness:.5},labrot:{color:'#e41b32'},
  labkasten:{color:'#785338',roughness:.72},labdraht:{color:'#bb873d',metalness:.55},
  hf6:etikett('LEYBOLD     587 40','#343e44'),
  netz6:etikett('LEYBOLD      12 V','#303b43'),mv6:etikett('PHYWE    Messverstärker'),
  c6:etikett('LEYBOLD    Lichtgeschwindigkeit','#33393a'),mic6:etikett('PHYWE   03543-00'),
  skala6:front(640,320,'#fffdf3',[[0,60,220,36],[1,225,126,36],[2,415,126,36],[3,580,220,36],['V',320,222,66]],g=>{
    for(let i=0;i<=30;i++){
      const a=i/20-.75,r=i%5?372:353;
      g.beginPath();g.moveTo(320+sin(a)*r,475-cos(a)*r);g.lineTo(320+sin(a)*390,475-cos(a)*390);g.lineWidth=3;g.stroke();
    }
  }),
  lauf6:front(1200,80,'#f3d9a9',[],g=>{for(let i=0;i<120;i++){g.fillRect(10*i,0,2,i%5?17:31);if(i%10===0){g.font='23px sans-serif';g.fillText(i,10*i,61);}}}),
  leitz6:etikett('Leitz    WETZLAR','#781c21'),mich6:etikett('LEYBOLD   471 85','#292d31')
});
export function fuss(s,h=.165){
  s.kasten('hammer',.082,.018,.088,0,.009,0).zyl('metall',.006,h,0,h/2,0)
    .zyl('schwarz',.012,.03,0,.03,0).zyl('chrom',.004,.022,0,.033,.014,tief);
}
export function lineal(s,b,x,y,z){
  s.kasten('klotz',b,.011,.036,x,y+.0055,z);
  bild(s,'lauf6',b,.036,x,y+.0112,z,-PI/2);
}
function geraet(s,marke,b=.18,blau=false){
  const h=b*.68,t=b*.7,z=t/2;
  for(const x of seiten)s.kasten('schwarz',.025,.009,t*.9,x*b*.37,.0045,0);
  s.kasten(blau?'labblau':'labblech',b,h,t,0,.009+h/2,0)
    .kasten(blau?'labblech':'beige',b-.009,h-.009,.003,0,.009+h/2,z);
  bild(s,marke,b-.014,b*.15,0,h-.016,z+.0017);
  for(const v of seiten){
    drehknopf(s,v*.25*b,h*.52,z+.002,.065*b);
    buchse(s,v>0?'labrot':'schwarz',v*b*.25,.028,z+.002);
  }
  s.kasten('lgelox',.02,.022,.005,0,.029,z+.004).kasten('labrot',.01,.012,.006,0,.03,z+.008);
  for(let i=0;i<7;i++)s.kasten('anthrazit',.002,.002,t*.5,(i-3)*.008,h+.009,0);
}
const dunkel='#172745', weiss='#efeede';
const phywe=(name,mitAnzeige)=>front(800,466,'#f1f0e5',[
  ['PHYWE  ⋙',119,50,43,'#204569'],[name,512,50,32,'#214566'],
  [mitAnzeige?'ANGLE':'TRANSMITTER',160,254,21],[mitAnzeige?'OUTPUT':'RECEIVER',581,254,21],
  ['IN',390,413,19],['OUT',584,413,19]],g=>{
  g.fillStyle='#33a1aa';g.fillRect(25,84,750,7);g.fillRect(317,99,4,311);
  if(mitAnzeige){g.fillStyle='#18141a';g.fillRect(44,118,241,108);}
  else for(let j=0;j<6;j++){g.fillStyle='#8c9697';g.fillRect(48+j*43,145,32,50);}
  g.strokeStyle='#547883';g.lineWidth=3;g.strokeRect(345,111,420,179);
});
neueMaterialien({
  tgblech:{color:'#b8a88a',roughness:.48,metalness:.39},
  tgtyp:front(800,268,'#dfd9c6',[
    ['TG    72   I – 16',400,73,71],['f = 434 MHz       λ = 69,1 cm',400,161,46],['P = 0,5 W',400,221,41]
  ],g=>{g.strokeStyle='#4a4640';g.lineWidth=5;g.strokeRect(15,14,770,109);}),
  tgnetz:front(500,610,'#bbb9aa',[['LEYBOLD',345,51,40],['NETZ',90,75,18],['HEIZUNG',143,350,18],['ANODE',357,350,18]],
    g=>{g.strokeStyle='#333';g.lineWidth=6;g.strokeRect(12,12,476,586);}),
  labnavy:{color:dunkel,roughness:.48},labpapier:{color:weiss,roughness:.55},
  usweiss:{color:'#f8f7f0',roughness:.43,side:THREE.DoubleSide},
  hornsilber:{color:'#c2c9d1',roughness:.31,metalness:.55},
  labalu:{color:'#d8dbdc',metalness:.74,roughness:.26,side:THREE.DoubleSide},
  labguss:{color:'#696e6f',metalness:.33,roughness:.75},
  labgruen:{color:'#657962',roughness:.67},labkupfer:{color:'#c87841',roughness:.34,metalness:.58},
  usplatte:phywe('Ultrasonic Unit',false),gonioplatte:phywe('Goniometer Unit',true),
  usdreh:front(1200,1200,'#efeee7',[],g=>{
    g.translate(600,600);
    for(let i=0;i<360;i++){
      g.fillStyle='#11151c';g.fillRect(i%10?-1:-2,-590,i%10?2:4,i%10?i%5?16:29:48);
      if(!(i%10)){g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(i,0,-493);}
      g.rotate(PI/180);
    }
    g.strokeStyle='#252629';g.lineWidth=3;g.beginPath();g.arc(0,0,532,0,2*PI);g.stroke();
    g.fillStyle='#252629';g.font='bold 29px sans-serif';g.fillText('PHYWE',0,401);
  }),
  usmass:front(1024,65,'#efeee7',[],g=>{
    g.fillStyle='#111';
    for(let i=0;i<=200;i++){g.fillRect(12+i*5,0,2,i%10?i%5?12:19:28);if(i%10===0){g.font='18px sans-serif';g.fillText(i-100,i*5,50);}}
  })
});
export function dreifuss(s,h=.165,m='labguss'){
  // Offenes Gussdreieck mit drei Nivellierschrauben und einer Klemmmuffe
  const p=[[0,-.074],[-.079,.057],[.079,.057]];
  p.forEach(([x,z],i)=>{
    const [u,v]=p[(i+1)%3];
    s.kasten(m,Math.hypot(u-x,v-z)+.012,.022,.021,(x+u)/2,.022,(z+v)/2,0,-Math.atan2(v-z,u-x))
      .zyl(m,.014,.022,x,.022,z).zyl('metall',.0035,.044,x,.022,z)
      .zyl('schwarz',.008,.005,x,.045,z).zyl('schwarz',.006,.003,x,.002,z);
  });
  s.kasten(m,.021,.022,.105,0,.022,.003).zyl(m,.017,.035,0,.043,0)
    .zyl('chrom',.0055,h-.02,0,(h+.02)/2,0).zyl('metall',.003,.024,.021,.048,0,quer)
    .zyl('lgelox',.007,.014,.034,.048,0,quer);
}
export function kabelbogen(W,m,r=.0022,ziel=W.g) {
  // Die Biegung verändert sich nur, wenn der bewegliche Anschluss versetzt wird.
  const kabel=W.eben(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:m}),0,0,0,ziel);
  let alt;
  return (...ort)=>{
    const key=ort.join();if(key===alt)return;alt=key;
    const c=new THREE.CatmullRomCurve3(ort.map(q=>new THREE.Vector3(...q)));
    kabel.geometry.dispose();kabel.geometry=new THREE.TubeGeometry(c,44,r,7);
  };
}
export function usgeraet(s,anzeige=false,griff=true) {
  s.kasten('labnavy',.196,.124,.144,0,.071,0).kasten('labpapier',.185,.111,.004,0,.071,.071);
  bild(s,anzeige?'gonioplatte':'usplatte',.184,.109,0,.071,.0732);
  for(const v of seiten){
    s.kasten('schwarz',.012,.013,.126,.079*v,.007,0);
    for(let j=0;j<14;j++)s.kasten('schwarz',.003,.001,.043,(j-6.5)*.009,.1331,v*.031);
  }
  if(griff)s.rohr('labpapier',[[-.101,.067,0],[-.101,.17,0],[.101,.17,0],[.101,.067,0]],.006,8,false);
  for(let i=0;i<4;i++)drehknopf(s,.002+i*.023,.082,.073,i===2?.009:.006);
  for(let i=0;i<6;i++)buchse(s,['blau','labrot','schwarz'][i%3],-.058+i*.024,.043,.074);
  if(!anzeige)for(let j=0;j<3;j++)s.kasten('schwarz',.011,.016,.009,-.071+j*.019,.086,.078);
}
export function usbank(s){
  for(const v of seiten){
    s.zyl('chrom',.004,.538,.225,.027,.082*v,quer)
      .kasten('labnavy',.024,.028,.268,.218+.225*v,.015,0)
      .kasten('labnavy',.038,.052,.053,.003,.054,.107*v);
    for(const x of [.089,.274,.434])s.zyl('gelb',.009,.013,x,.034,v*.098,tief);
  }
  s.zyl('labnavy',.139,.02,0,.03,0,{n:84}).zyl('labpapier',.15,.012,0,.047,0,{n:100});
  s.dazu('usdreh',new THREE.CircleGeometry(.1498,100),0,.0532,0,-PI/2,0,PI/2);
  s.kasten('labnavy',.025,.016,.207,.28,.041,0);
  for(const v of seiten){
    s.kasten('labpapier',.014,.018,.258,0,.217+v*.106,0)
      .kasten('labpapier',.015,.255,.014,0,.198,v*.123);
    for(const y of [.111,.323]){
      bild(s,'usmass',.226,.016,v*.0072,y,0,0,v*PI/2);
      s.zyl('chrom',.004,.019,0,y,.12*v,quer);
    }
  }
  s.zyl('labnavy',.044,.019,0,.01,0).zyl('chrom',.018,.023,0,.061,0,{n:36});
  for(const z of [-.08,.08])s.kasten('labnavy',.085,.024,.021,.469,.015,z);
  s.kasten('labnavy',.069,.023,.188,.472,.034,0);
}
M('ussteuer',s=>usgeraet(s));
M('uswinkel',s=>usgeraet(s,true));
M('mikronetz6',s=>geraet(s,'netz6',.16));
export function rundbox(s) {
  s.zyl('labgruen',.039,.014,0,.008,0).zyl('metall',.004,.06,0,.044,0);
  lage(s,[0,0,.022],[0,0,0],q=>netzlautsprecher(q,.137)); // derselbe Kopf wie im Schrank A315-1
}

M('labvolt',s=>{
  s.kasten('labnavy',.18,.175,.094,0,.0875,0).kasten('lgelox',.166,.098,.006,0,.114,.048);
  bild(s,'skala6',.16,.088,0,.114,.0512);
  drehknopf(s,0,.035,.048,.021);
  for(const v of seiten)buchse(s,v>0?'labrot':'schwarz',v*.056,.036,.048);
});
// Der Arm und die Öffnungen weisen in Richtung der lokalen x-Achse.
export function wandler(s,h=.165){
  s.zyl('chrom',.0045,h,0,h/2,0).zyl('labnavy',.012,.041,0,.021,0)
    .zyl('labguss',.016,.047,0,h,0,quer).zyl('alu',.015,.021,.022,h,0,quer)
    .zyl('anthrazit',.011,.003,.033,h,0,quer).zyl('schwarz',.006,.015,-.026,h,0,quer);
  for(let i=0;i<5;i++)ring(s,'chrom',.015,.0007,.011+i*.004,h,0,0,PI/2);
  s.zyl('gelb',.007,.014,0,.027,.014,tief);
}
M('uswandler',s=>wandler(s));
// PHYWE 13903.00, Maße in m. Der Spiegelrand steht 340 mm vom Drehpunkt.
const radius=.15, kruemmung=2*.155;
const tiefe=a=>kruemmung-Math.sqrt(kruemmung**2-a**2);
export const US_SCHEITEL=.34+tiefe(radius), US_FOKUS=US_SCHEITEL-kruemmung/2;
export function usspiegel(s,h=.165){
  // Die Schale öffnet in +x. Der Träger endet hinter dem Scheitel.
  s.kasten('labnavy',.07,.018,.19,-.038,.01,0)
    .zyl('labnavy',.012,h-.018,-.042,(h+.018)/2,0)
    .zyl('labnavy',.022,.052,-.033,h,0,quer)
    .zyl('metall',.026,.007,-.0065,h,0,quer)
    .zyl('schwarz',.009,.014,-.065,h,0,quer);
  const profil=[];
  for(const ruck of [false,true])for(let i=0;i<=48;i++){
    const a=radius*(ruck?48-i:i)/48;
    profil.push(new THREE.Vector2(a,tiefe(a)-(ruck?.003:0)));
  }
  s.dazu('usweiss',new THREE.LatheGeometry(profil,96),0,h,0,0,0,-PI/2);
  ring(s,'metall',radius,.0022,tiefe(radius)-.001,h,0,0,PI/2);
}
M('usspiegel',s=>usspiegel(s));
export function schlitz(s,b,d,h=.165,m='lgelox'){
  const l=.105-(d+b)/2;
  for(const v of seiten){
    s.kasten(m,.005,.168,l,0,h,v*(.105-l/2));
    s.kasten('labblech',.012,.014,.235,0,h+v*.089,0);
  }
  if(d)s.kasten(m,.005,.168,d-b,0,h,0);
  s.kasten('labblech',.068,.011,.23,0,.0055,0).zyl('metall',.005,h-.095,0,(h-.095)/2,0);
}
M('usblende',s=>schlitz(s,.006,.035));
M('lecherkasten',s=>{
  s.kasten('labblau',.79,.018,.095,0,.009,0);
  for(const v of seiten)s.kasten('labblau',.79,.046,.006,0,.025,v*.045).zyl('labdraht',.003,.754,0,.026,v*.015,quer);
  lineal(s,.76,0,.034,0);
});
M('wassertank6',s=>{
  for(const v of seiten){
    s.kasten('labgefaess',.33,.12,.003,0,.109,v*.025).kasten('labgefaess',.003,.12,.05,v*.164,.109,0)
      .kasten('lgelox',.025,.051,.056,v*.151,.025,0);
  }
  s.kasten('labgefaess',.33,.004,.051,0,.05,0);
  for(const v of seiten)s.zyl('chrom',.002,.158,v*.081,.083,0,quer).zyl('chrom',.002,.029,v*.017,.133,0,quer);
  for(const y of [.083,.133])kugel(s,'gluehlampe',.006,0,y,0);
});
M('dipolbad',s=>{
  for(const v of seiten)s.kasten('labgefaess',.45,.30,.004,0,.15,v*.062).kasten('labgefaess',.005,.3,.124,v*.222,.15,0);
  s.kasten('labgefaess',.45,.008,.13,0,.004,0);
  for(const v of seiten){
    for(const z of [-.062,.062])s.kasten('labglas',.003,.3,.003,.222*v,.15,z);
    for(const y of [.008,.30])s.kasten('labglas',.45,.002,.003,0,y,.062*v);
    s.kasten('labgefaess',.006,.277,.012,.026*v,.145,0);
    for(const y of [.08,.21])s.zyl('labpapier',.005,.014,.026*v,y,0,tief);
  }
  for(let i=1;i<=12;i++)s.kasten('labnavy',i%3?.009:.019,.0016,.001,.192,i*.0248,.065);

});
export function gitter(s){
  for(const v of seiten)s.kasten('labkasten',.014,.016,.258,0,v*.12,0).kasten('labkasten',.014,.238,.016,0,0,v*.12);
  for(let i=-16;i<=16;i++)s.zyl('chrom',.0012,.236,0,0,i*.0068,{n:8});
}
M('mwdraht',s=>{fuss(s);lage(s,[0,.165,0],[0,PI/2,0],gitter);});
M('mwplatte',s=>{fuss(s);s.kasten('alu',.006,.21,.23,0,.165,0);});
M('mwprisma6',s=>{fuss(s,.1);s.zyl('lglinse',.092,.15,0,.165,0,{n:3});});
export function verstaerker(s){
  s.kasten('labblech',.12,.025,.06,0,.0125,0).kasten('labblau',.119,.002,.059,0,.026,0);
  bild(s,'mic6',.079,.014,-.014,.0271,-.016,-PI/2);
  for(const v of seiten)buchse(s,v>0?'labrot':'schwarz',-.033+v*.0095,.013,.03);
  s.kasten('lgelox',.017,.006,.01,-.013,.03,.01).kasten('labrot',.008,.006,.01,-.017,.035,.01);
}
export function sonde(s){
  s.zyl('metall',.0039,.133,0,0,0,quer).zyl('schwarz',.005,.025,.061,0,0,quer);
  for(const v of [-1,0,1])s.zyl('anthrazit',.004,.001,-.059+.003*v,0,0,quer);
}
M('phywe03543',s=>{
  verstaerker(s);s.zyl('schwarz',.012,.012,.033,.032,0);
  lage(s,[.006,.006,.072],[],sonde);
  for(let i=0;i<4;i++)ring(s,'schwarz',.038,.0018,.109,.003+i*.004,0,PI/2);
  s.rohr('schwarz',[[.06,.014,0],[.082,.007,0],[.132,.008,.041],[.103,.006,.072],[.078,.006,.072]],.0018);
});
neueMaterialien({
  phplan:front(760,680,'#b3b6b4',[
    ['LD',695,634,42],['60 MHz',129,329,24],['59,9 MHz',365,435,23],
    ['100 kHz',519,276,24],['100 kHz',521,551,24],['I',630,295,23],['II',630,365,23]
  ],g=>{
    g.strokeStyle='#242627';g.lineWidth=4;
    for(const [x,y,b,h] of [[51,219,154,128],[282,345,165,113],[445,188,144,106],[450,485,140,84],[533,45,95,84]])g.strokeRect(x,y,b,h);
    g.stroke(new Path2D('M130 219V87H533 M580 129V188 M130 347V601H521V570 M365 345V240H445 M365 458V524H450 M589 237H664V290 M590 527H666V382'));
    g.stroke(new Path2D('M90 270q15 -45 34 0t36 0 M330 388q15 -45 34 0t36 0 M560 60v54l42 -28Z M602 60v54'));
  }),
  warnlaser:front(480,236,'#f8e131',[['LASERSTRAHLUNG',268,74,34],['Nicht in den Strahl blicken',267,147,29]],g=>{
    g.strokeStyle='#191919';g.lineWidth=10;g.strokeRect(7,7,466,222);
    for(let i=0;i<8;i++){g.beginPath();g.moveTo(56,102);g.lineTo(56+35*cos(i*PI/4),102+35*sin(i*PI/4));g.stroke();}
  })
});
M('phgeraet',s=>{
  s.kasten('labpapier',.186,.21,.214,0,.108,0).kasten('labblech',.186,.002,.214,0,.045,0)
    .kasten('labpapier',.005,.204,.208,.094,.108,0)
    .kasten('labblech',.119,.001,.039,0,.213,0)
    .kasten('lgelox',.104,.006,.021,0,.217,0)
    .kasten('schwarz',.009,.025,.014,.101,.179,.079)
    .kasten('ledrot',.009,.019,.011,.104,.179,.079);
  bild(s,'phplan',.187,.17,.0968,.11,0,0,PI/2);
  for(const [y,z] of [[.118,-.07],[.1,-.07],[.045,.055]]){
    s.zyl('chrom',.006,.015,.103,y,z,quer).zyl('schwarz',.0036,.016,.104,y,z,quer);
  }
  for(const v of seiten)s.kasten('schwarz',.008,.009,.023,v*.05,.217,0);
  for(let j=0;j<13;j++)s.kasten('labguss',.001,.001,.018,-.077+j*.009,.213,-.087);
  s.zyl('labrot',.007,.001,-.078,.213,.082);
});
M('lablicht',s=>{
  dreifuss(s,.14);
  s.zyl('lgelox',.039,.137,0,.165,0,{...quer,n:56})
    .zyl('schwarz',.043,.018,-.048,.165,0,{...quer,n:56})
    .zyl('labguss',.041,.014,-.068,.165,0,{...quer,n:56})
    .zyl('lgelox',.043,.013,.047,.165,0,{...quer,n:56})
    .zyl('schwarz',.029,.026,.072,.165,0,quer)
    .zyl('lglinse',.027,.007,-.075,.165,0,{...quer,n:40});
  ring(s,'lgelox',.037,.008,-.076,.165,0,0,PI/2);
});
M('lablinse',s=>{
  dreifuss(s,.154);ring(s,'labguss',.063,.01,0,.21,0,0,PI/2);
  s.zyl('lglinse',.056,.009,0,.21,0,{...quer,n:48});
  for(const v of seiten)ring(s,'lgelox',.055,.002,v*.005,.21,0,0,PI/2);
});
M('lablaser',s=>{
  dreifuss(s,.183);
  s.kasten('lgelox',.226,.07,.063,0,.21,0).kasten('schwarz',.004,.074,.066,.112,.21,0)
    .zyl('chrom',.016,.01,.118,.21,0,quer).zyl('schwarz',.011,.011,.119,.21,0,quer)
    .zyl('schwarz',.004,.016,.1,.249,0);
  bild(s,'warnlaser',.078,.037,.046,.2452,0,-PI/2);
  bild(s,'papier',.045,.013,.1143,.235,0,0,PI/2);
});
M('woelbspiegel',s=>{
  fuss(s,.144);ring(s,'lgelox',.049,.009,0,.165,0);
  s.zyl('labglas',.048,.008,0,.165,0,{...tief,n:48});
  for(const v of seiten)ring(s,'metall',.047,.001,0,.165,v*.005);
});
M('labfern',s=>{
  dreifuss(s,.154);
  s.zyl('lgelox',.079,.012,.007,.21,0,{...quer,n:64}).zyl('labglas',.06,.004,0,.21,0,{...quer,n:64});
  ring(s,'schwarz',.068,.009,.001,.21,0,0,PI/2);
  bild(s,'c6',.055,.009,-.002,.14,0,0,-PI/2);
});
M('leitzholz',s=>{
  s.kasten('labkasten',.196,.332,.217,0,.166,0).kasten('klotz',.184,.315,.009,0,.164,.112);
  bild(s,'leitz6',.1,.02,0,.251,.117);
  s.rohr('lgelox',[[-.044,.33,0],[-.038,.36,0],[.038,.36,0],[.044,.33,0]],.007);
  for(const y of [.05,.27])s.kasten('messing',.018,.034,.01,.092,y,.116);
});
M('newtonglas',s=>{
  s.kasten('lgelox',.161,.017,.161,0,.0085,0).kasten('lglinse',.135,.011,.135,0,.023,0)
    .zyl('lglinse',.059,.019,0,.038,0,{n:48});
  ring(s,'metall',.061,.005,0,.048,0,PI/2);
  for(let i=0;i<3;i++){const a=i*PI*2/3;
    s.zyl('messing',.005,.052,.068*cos(a),.035,.068*sin(a))
      .zyl('schwarz',.01,.011,.068*cos(a),.062,.068*sin(a));}
});
neueMaterialien({
  michplatte:front(1500,1050,'#26272a',[
    ['Interferometer',241,711,44,'#edf0ef'],['nach',241,765,39,'#edf0ef'],['Michelson',241,815,43,'#edf0ef'],
    ['LH   LEYBOLD-HERAEUS',255,955,36,'white'],['471 85',255,1001,29,'white'],
    ['f = 5 mm',120,515,31,'white'],['f = 50 mm',392,520,30,'white'],
    ['↔',950,487,110,'white'],['↕',820,799,93,'white']
  ],g=>{
    g.fillStyle='#484a4b';g.fillRect(60,305,1370,135);g.fillRect(530,380,140,572);
    g.strokeStyle='#f0f3f5';g.lineWidth=4;
    for(const [x,y,a] of [[133,423,0],[404,423,0],[951,420,.75],[742,804,1.57]]){
      g.save();g.translate(x,y);g.rotate(a);g.strokeRect(-42,-9,84,18);
      for(let j=0;j<9;j++)g.fillRect(-39+9*j,-7,4,13);g.restore();
    }
  }),
  michorange:front(150,120,'#eb5619',[['LH',75,60,78,'#f8b25a']]),
  michstahl:{color:'#838482',metalness:.45,roughness:.48}
});
function halter(s,x,z,h=.09){
  s.zyl('labguss',.024,.006,x,.041,z).zyl('lgelox',.018,.03,x,.056,z)
    .zyl('chrom',.006,h-.052,x,(h+.052)/2,z)
    .zyl('labguss',.003,.018,x+.021,.055,z,quer).zyl('schwarz',.006,.014,x+.034,.055,z,quer);
}
export function spiegel(s){
  // Die Rückseite trägt die Justierschrauben und die orange LH-Plakette.
  s.zyl('michstahl',.071,.009,0,0,.005,{...tief,n:72})
    .zyl('labglas',.054,.003,0,0,0,{...tief,n:64})
    .zyl('michstahl',.033,.015,0,0,.014,{...tief,n:48})
    .zyl('messing',.005,.014,0,0,.022,tief)
    .kasten('labguss',.019,.019,.011,0,-.061,.012);
  bild(s,'michorange',.016,.014,0,-.061,.0176);
  for(let i=0;i<3;i++){
    const a=2*PI*i/3,x=.02*sin(a),y=.02*cos(a);
    s.zyl('chrom',.003,.019,x,y,.026,tief).zyl('lgelox',.005,.013,x,y,.034,{...tief,n:10});
  }
}
export function feintrieb(s){
  s.zyl('chrom',.0115,.036,0,0,0,{...tief,n:44})
    .zyl('labalu',.012,.025,0,0,.028,{...tief,n:42}).zyl('chrom',.006,.013,0,0,.046,tief)
    .kasten('labpapier',.008,.023,.006,0,-.01,.052);
  for(let i=0;i<50;i++){
    const a=i*PI/25;
    s.kasten('schwarz',.00045,.0006,i%5?.005:.012,.0115*sin(a),.0115*cos(a),-.013,0,0,-a);
    s.zyl('michstahl',.00055,.024,.012*sin(a),.012*cos(a),.028,tief);
  }
}
export function michlinse(s,r=.045){
  s.zyl('lglinse',r,.005,0,0,0,{...quer,n:56});
  for(const v of seiten)ring(s,'lgelox',r+.006,.007,v*.002,0,0,0,PI/2);
}
export function michteiler(s){
  s.kasten('lglinse',.004,.064,.071,0,0,0);
  for(const v of seiten)s.kasten('michstahl',.009,.006,.076,0,v*.034,0);
}
export function michbasis(s){
  s.kasten('lgelox',.5,.032,.35,0,.021,0);
  bild(s,'michplatte',.5,.35,0,.0372,0,-PI/2);
  for(const v of seiten)for(const w of seiten)s.zyl('schwarz',.015,.009,.222*v,.005,.153*w);
  halter(s,-.206,-.05,.132);halter(s,-.132,-.05,.11);halter(s,-.05,-.05,.115);halter(s,.16,-.05);
  lage(s,[-.206,.146,-.05],[],s=>michlinse(s,.011));
  lage(s,[.16,.146,-.05],[0,PI/2,0],spiegel);
  s.kasten('michstahl',.098,.018,.116,-.05,.048,.108)
    .kasten('labguss',.077,.036,.034,-.05,.066,.143)
    .zyl('michstahl',.013,.051,-.05,.078,.115)
    .zyl('labalu',.009,.049,-.071,.069,.17,tief);
  for(const z of [.085,.145])s.zyl('chrom',.003,.027,-.005,.064,z,quer).zyl('labguss',.007,.014,.011,.064,z,quer);
}
M('michelson6',s=>{
  michbasis(s);lage(s,[-.05,.146,.11],[],spiegel);
  lage(s,[-.132,.146,-.05],[],michlinse);
  lage(s,[-.05,.146,-.05],[0,-PI/4,0],michteiler);
  lage(s,[-.071,.069,.185],[],feintrieb);
});

export function optikschrank(app,s,y){
  const fach=(i,j,modell,x,z,u,n,w=0,h=0)=>{
    const t=j==null?{}:fototeil('120414',j);
    Object.assign(t,{modell,n:n||t.n,u:[u,...(t.u||[]).filter(k=>k!==u)]});
    insFach(app,s,t,[x,(y[i]||0)+h,z],w);
  };
  fach(0,0,'usblende',.142,-.10,'schall4',null,PI/2);
  fach(0,1,'ultraschalldrehteller',.58,-.15,'schall4');
  fach(0,2,'ussteuer',1.032,-.141,'schall4');
  fach(0,null,'usspiegel',.16,-.343,'schall4','Sphärischer Hohlspiegel · Ø 300 mm',PI/2);
  fach(0,null,'uswinkel',.438,-.367,'schall4','Goniometer-Betriebsgerät · PHYWE 13903.99');
  for(const x of [.656,.782])fach(0,null,'uswandler',x,-.36,'schall4','Ultraschallwandler · 40 kHz');
  fach(1,3,'hfnetz',.77,-.33,'dipol');
  fach(1,4,'dipolsender',.34,-.272,'dipol','Dezimeterwellensender · LEYBOLD 587 51');
  fach(1,5,'hfquelle',.962,-.32,'hfgenerator');
  fach(1,6,'dipolempfaenger',.104,-.26,'dipol');
  fach(1,null,'wassertank6',.5,-.36,'wellenbad','LEYBOLD 587 54 · Dipole im Wassertank');
  fach(1,7,'lecherkasten',.513,-.081,'lecher6','Lecher-System · LEYBOLD 587 53');
  // hinten Netzgerät und Messverstärker, davor Stabgitter, Sender und Empfänger, rechts die Styroporkästen (Foto 120422)
  fach(2,9,'mwquelle6',.135,-.37,'mikrowelle');
  fach(2,11,'mvgeraet',.43,-.35,'mikrowelle','Messverstärker PHYWE');
  fach(2,null,'mwstaebe',.13,-.2,'mwgitter6','Metallstäbe auf Steckplatte');
  fach(2,null,'mwkarton',.045,-.1,'mikrowelle','Ersatzklystron im Karton',.12);
  fach(2,null,'phywe03543',.255,-.215,'amton','PHYWE 03543-00 · Messmikrofon mit Verstärker');
  fach(2,null,'mwsender',.38,-.145,'mikrowelle','Mikrowellensender mit Klystron',PI);
  fach(2,null,'mwhorn',.53,-.13,'mikrowelle','Mikrowellen-Richtempfänger',PI);
  fach(2,null,'mwplatte',.655,-.22,'mwreflex','Metallreflektor');
  fach(2,null,'mwkiste',.888,-.325,'mwproben','Styroporkästen mit Proben');
  {const t=fototeil('120414',8);Object.assign(t,{modell:'mwdraht',u:['mwgitter6',...(t.u||[]).filter(k=>k!=='mwgitter6')]});insFach(app,s,t,[.82,y[2]+.1345,-.315],.12,{imFach:'mwdrahtliegt'});}
  fach(2,null,'mwprisma6',1.02,-.1,'mwbrechung','Mikrowellenprisma');
  fach(3,13,'phgeraet',.13,-.31,'phasenlicht');
  const unklar=fototeil('120414',14);if(unklar)unklar.fort=true;
  fach(3,15,'lablinse',.443,-.17,'drehspiegel','Sammellinse zum Drehspiegel',PI/2);
  fach(3,16,'drehspiegel',.907,-.195,'drehspiegel');
  fach(3,null,'lablaser',.666,-.353,'drehspiegel','Laser zur Laufzeitmessung');
  fach(3,null,'labfern',.419,-.348,'drehspiegel','Rücklaufspiegel',PI/2);
  for(const x of [.274,.624])fach(3,null,'lablicht',x,-.116,'phasenlicht','Modulierte Lichtquelle / Empfänger',PI/2);
  fach(3,null,'woelbspiegel',.656,-.253,'woelbspiegel','Konvex-Konkav-Spiegel · LEYBOLD 463 12');
  fach(4,17,'leitzholz',.838,-.195,'mikroskop6');
  fach(4,18,'mikroskop',1.052,-.217,'mikroskop6','Mikroskop');
  fach(4,19,'mikronetz6',.606,-.123,'mikroskop6','Netzgerät der Mikroskopbeleuchtung');
  fach(4,20,'michelson6',.258,-.221,'interferometer');
}
