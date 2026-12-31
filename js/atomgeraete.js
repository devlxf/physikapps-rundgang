// A316-7. Maße in m, Front zum Betrachter (+z). Dieselben Baugruppen kommen
// ins Fach und auf den Tisch, mit getrennt beweglichen Teilen im Versuch.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild, ring, drehteil, seiten, quer, tief, schrift } from './nachbau.js';
import { front, buchse, drehknopf } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { fototeil, insFach } from './fachkoerper.js';
import { teile } from './lehrmittel.js';
import { lampe, quelle } from './hallwachs.js';
import { dreifuss } from './schranklabor.js';
import { muellerroehre } from './roentgenprinzip.js';
const {PI,sin,cos}=Math;
const M=(id,baue)=>MODELLE[id]={baue,blick:.58,schatten:[.34]};
const label=(t,f='#e9e9df',c='#172232')=>front(760,116,f,[[t,380,58,50,c]]);
neueMaterialien({
  aqSchliff:{color:'#e4edf1',transparent:true,opacity:.62,roughness:.7},
  aqGlas:{color:'#bbd8ed',transparent:true,opacity:.18,roughness:.15,depthWrite:false,side:THREE.DoubleSide},
  aqHaube:{color:'#92abc4',transparent:true,opacity:.18,roughness:.23,depthWrite:false,side:THREE.DoubleSide},
  aqSockel:{color:'#154678',metalness:.4},aqBalg:{color:'#cf5624',roughness:.7},aqMoos:{color:'#989754'},
  aqBlei:{color:'#545861',metalness:.64},aqKiste:{color:'#ed5d1c'},aqMessing:{color:'#bc9859',metalness:.65},
  aqKenn:label('LEYBOLD   554 61'),aqPhoto:label('K   ·   LEYBOLD 558 77','#252528','#fff'),
  aqMess:label('NEVA   7140    Kernstrahlung'),
  ...Object.fromEntries(Array.from({length:16},(_,i)=>['aqGrad'+i,front(128,72,'#e1e3dc',[[String(i*10),64,37,48]])])),
  aqRegler:front(400,340,'#929ca4',[['LEYBOLD',63,314,17],['0 … 1 V',200,84,20]],g=>{
    for(let i=-12;i<=12;i++){const a=i*.142;g.fillStyle='white';g.fillRect(200+75*sin(a),184-75*cos(a),3,6);}
  }),
  aqSensor:front(540,250,'#98a3ad',[['SENSOR',270,32,22],['LEYBOLD',71,224,20],['V',465,45,20]],g=>{
    g.fillStyle='#dedfd8';g.fillRect(185,60,170,126);g.fillRect(0,200,540,50);
  }),
  aqLabor:label('TELEROPA     LABORNETZGERÄT     TNG 235','#171819','#f3f5f4'),
  aqKlein:front(230,150,'#ecebe0',[['V',117,91,28]],g=>{
    g.strokeStyle='#28282d';g.lineWidth=3;g.beginPath();g.arc(115,155,121,-2.36,-.78);g.stroke();
    g.beginPath();g.moveTo(115,150);g.lineTo(53,45);g.stroke();
    for(let i=-10;i<=10;i++)g.fillRect(115+132*sin(i*.073),155-132*cos(i*.073),2,i%5?7:13);
  }),
  aqVolt:front(800,1000,'#1b1b31',[['PHYWE',672,50,24],['0',92,370,54],['0,5',400,222,60],['1',708,370,54],['V',183,638,48],['⎓',598,638,52],['PHYWE',104,947,38]],g=>{
    g.fillStyle='#f6f7ec';g.fillRect(12,10,776,576);g.fillRect(13,905,774,83);g.fillRect(123,596,120,67);g.fillRect(539,596,120,67);
    g.strokeStyle='#222429';g.lineWidth=3;g.beginPath();g.arc(400,826,538,-PI/2-.65,-PI/2+.65);g.stroke();
    g.save();g.translate(400,826);g.rotate(-.63);for(let i=0;i<=40;i++){g.fillStyle='#252532';g.fillRect(-2,-572,4,i%4?12:29);g.rotate(.0315);}g.restore();
  }),
  aqGas:label('PHYWE    Vakuumskala nach Cross'),aqRyd:label('PHYWE    Spektralröhren'),
  aq559:label('LEYBOLD   559 22     ·     Ablenkkammer'),
  aqFalle:front(740,470,'#27384a',[['PAUL-FALLE',169,50,37,'#fafbf5'],['RF',372,50,29,'#80e2e4'],['a',283,387,38,'#eee'],['q',518,387,38,'#eee'],['I / O',68,387,24,'#eee']],g=>{
    g.fillStyle='#13242d';g.fillRect(174,100,471,116);
    g.strokeStyle='#77d7e4';g.lineWidth=4;g.beginPath();
    for(let i=0;i<440;i++)g.lineTo(190+i,158+38*sin(i*PI/72));g.stroke();
    g.fillStyle='#ccd2c9';g.fillRect(0,420,740,52);
  }),
  aqKupfer:{color:'#bb5a29',metalness:.5},
  aqSpule:label('Spulenstrom   ·   A'),
  aqHe:label('He  ·  Helium','#9ccbee'),aqNa:label('Na  ·  Natrium','#ffcb50'),
  aqWarn:front(360,300,'#b3b4af',[],g=>{
    g.fillStyle='#101014';g.beginPath();g.arc(180,150,22,0,2*PI);g.fill();
    for(let i=0;i<3;i++){const a=i*PI*2/3;g.beginPath();g.arc(180,150,120,a,a+PI/3);g.arc(180,150,34,a+PI/3,a,true);g.fill();}
  }),
  aqSkala:front(1450,55,'#ebece1',[],g=>{
    for(let i=0;i<=200;i++){const x=25+i*7;g.fillStyle='#282933';g.fillRect(x,0,1.8,i%10?i%5?10:17:23);if(i%10===0)schrift(g,Math.abs(50-i/2),x,39,22);}
  }),
  aqGonio:front(1200,1200,'#e1e1d9',[],g=>{
    g.translate(600,600);
    for(let i=0;i<360;i++){g.fillStyle='#181818';g.fillRect(-1,520,2,i%5?14:35);if(i%10===0)schrift(g,i,0,490,30);g.rotate(-PI/180);}
  })
});
const hand=(s,b,h,t)=>s.rohr('schwarz',[[-b*.26,h,0],[-b*.21,h+.022,0],[0,h+.025,0],[b*.21,h+.022,0],[b*.26,h,0]],.006);
export function instrument7(s,m,b,h,t,text){
  s.kasten(m,b,h-.008,t,0,h/2+.004,0).kasten('labblech',b-.008,h-.016,.005,0,h/2+.004,t/2);
  for(const a of seiten)for(const d of seiten)s.zyl('schwarz',.009,.008,a*b*.4,.004,d*t*.4);
  bild(s,text,b*.87,b*.11,0,h-.024,t/2+.003);
  for(let i=0;i<4;i++)buchse(s,['blau','rot','schwarz','schwarz'][i],(i-1.5)*b*.176,.031,t/2+.003);
  drehknopf(s,0,.071,t/2+.003,.019);hand(s,b,h,t);
}
export function roentgen7(s){
  for(const [m,r,y,h] of [['schwarz',.149,.007,.014],['aqSockel',.182,.035,.05],['alu',.185,.063,.008],['labblech',.18,.091,.05],
    ['aqSockel',.182,.116,.005],['metall',.052,.124,.012],['schwarz',.033,.135,.012]])s.zyl(m,r,h,0,y,0,{n:80});
  for(let i=0;i<=150;i++){
    const a=i*PI/180,b=i%5?.005:.012;
    s.kasten('schwarz',.00072,.0005,b,.159*sin(a),.1164,.159*cos(a),0,a);
  }
  s.zyl('aqGlas',.038,.106,0,.17,-.108,{n:40}).zyl('chrom',.022,.08,0,.16,-.108)
    .zyl('schwarz',.012,.05,0,.16,-.065,tief).zyl('aqMessing',.008,.014,0,.16,-.038,tief);
  for(const a of seiten)buchse(s,a<0?'rot':'schwarz',a*.081,.086,.16);
  drehknopf(s,0,.088,.181,.019,'beige');
  s.kasten('aqKiste',.038,.009,.021,0,.126,.185).kasten('labblech',.082,.074,.016,-.075,.193,.157,0,-.45);
  bild(s,'aqWarn',.078,.066,-.079,.193,.165,0,-.45);
  bild(s,'aqKenn',.082,.013,0,.036,.183);
  // Tel-X-Ometer mit Verriegelung, Blenden und Skalenring
  for(const a of seiten){
    s.kasten('aqKiste',.014,.014,.035,a*.019,.114,.181).zyl('chrom',.004,.018,a*.032,.127,.17);
    for(let i=0;i<5;i++){
      const w=a*(.8+i*.49);
      s.zyl('chrom',.0036,.003,.173*sin(w),.120,.173*cos(w));
    }
  }
  for(const y of [.023,.049,.107])ring(s,'aqSockel',.181,.002,0,y,0,PI/2);
  s.zyl('aqMessing',.028,.018,0,.136,0,{n:44}).zyl('anthrazit',.019,.005,0,.146,0);
  for(const a of seiten)s.kasten('metall',.013,.051,.016,a*.024,.157,-.059);
  for(const z of [-.042,-.067])s.zyl('chrom',.013,.004,0,.16,z,tief);
  for(let i=0;i<=15;i++){
    const a=PI*i/18;
    lage(s,[.143*sin(a),.1201,.143*cos(a)],[0,a],q=>bild(q,'aqGrad'+i,.016,.009,0,0,0,-PI/2));
  }

}
export function haube7(s){
  drehteil(s,'aqHaube',[[.184,.116],[.184,.212],[.18,.226],[.169,.239],[.147,.247],[.001,.247]],0,0,0,0,0,0,72);
  for(const y of [.12,.212])ring(s,'metall',.182,.0014,0,y,0,PI/2);
  ring(s,'aqHaube',.15,.003,0,.246,0,PI/2);
  for(const a of seiten)s.zyl('chrom',.005,.008,.155*a,.12,-.093).zyl('aqHaube',.006,.112,.156*a,.17,-.09);
  s.kasten('labblech',.073,.018,.036,0,.118,-.173).zyl('metall',.005,.086,0,.126,-.176,quer);
}
export function zaehlarm7(s){
  s.kasten('metall',.046,.007,.157,0,.134,.093).kasten('labguss',.046,.037,.054,0,.155,.143)
    .zyl('schwarz',.011,.078,0,.16,.098,tief).zyl('alu',.01,.026,0,.16,.181,tief);
  for(const a of seiten)s.zyl('chrom',.004,.012,a*.017,.179,.146).kasten('alu',.004,.027,.059,a*.021,.147,.079);
  for(const z of [.069,.091,.114])s.zyl('aqMessing',.012,.003,0,.16,z,tief);
  s.kasten('rot',.002,.005,.02,0,.13,.159);
}
M('telx7',s=>{roentgen7(s);haube7(s);lage(s,[],[0,.76],zaehlarm7);s.kasten('labglas',.005,.034,.033,0,.158,0,0,.38);});
M('kalium7',s=>{
  s.zyl('anthrazit',.038,.134,0,.084,0,{n:48}).zyl('metall',.038,.02,0,.025,0,{n:48}).zyl('schwarz',.028,.018,0,.009,0)
    .zyl('schwarz',.016,.009,-.038,.09,0,quer).zyl('lgglas',.012,.003,-.043,.09,0,quer)
    .zyl('schwarz',.041,.012,0,.151,0,{n:48}).zyl('aqMessing',.012,.005,0,.16,0)
    .zyl('rot',.005,.021,0,.171,0);
  bild(s,'aqPhoto',.048,.008,0,.048,.0385);
});
M('aqFilter',s=>{
  s.kasten('beige',.173,.012,.12,0,.006,0);
  for(let i=0;i<5;i++){
    const x=(i%3-1)*.055,z=i>2?.028:-.028;
    s.zyl('schwarz',.023,.01,x,.016,z,{n:32}).zyl(['blau','labblau','labglas','gruen','gelb'][i],.019,.001,x,.0215,z,{n:32});
  }
});
// Blick von vorn wie auf den beiden Fotos aus 009. Die Leitungen liegen im freien
// Streifen zwischen Netzgeräten und Bank, die Anschlüsse am Kopf der Fotozelle.
const hgBankZ=.192;
const achse=.242;
export function bank7(s){
  const z=hgBankZ;
  s.kasten('metall',.68,.04,.05,-.104,.022,z);
  for(const a of seiten)s.kasten('chrom',.68,.005,.012,-.104,.044,z+a*.018);
  s.kasten('anthrazit',.68,.003,.006,-.104,.043,z);
  for(const x of [-.365,-.255,-.148]){
    s.kasten('labguss',.071,.074,.081,x,.039,z).zyl('schwarz',.016,.071,x,.11,z)
      .zyl('chrom',.007,.054,x,.167,z).zyl('schwarz',.012,.021,x,.035,z+.048,tief);
    s.zyl('chrom',.003,.022,x-.019,.125,z,quer).zyl('schwarz',.007,.012,x-.031,.125,z,quer);
  }
  s.kasten('metall',.102,.018,.045,-.485,.047,z).zyl('chrom',.009,.086,-.516,.08,z)
    .zyl('schwarz',.017,.017,-.516,.116,z).zyl('schwarz',.011,.023,-.516,.048,z+.031,tief);
  lampe(s,-.516,achse-.012,z);
  // Kreisblende und einzelner auswechselbarer Interferenzfilter mit Fassungen
  for(const [x,r] of [[-.365,.012],[-.255,.03]]){
    const R=.065;
    for(const a of seiten)s.dazu('schwarz',new THREE.RingGeometry(r,R,64),x+a*.003,achse,z,0,a*PI/2);
    for(const d of [R,r])s.dazu('anthrazit',new THREE.CylinderGeometry(d,d,.006,64,1,true),x,achse,z,0,0,PI/2);
    ring(s,'schwarz',r+.005,.006,x,achse,z,0,PI/2);
  }
  s.zyl('schwarz',.046,.012,-.148,.153,z);
}
function gehaeuse(s,x,y,b,h,t,m='beige'){
  s.kasten(m,b,h-.007,t,x,y+(h+.007)/2,-.038-t/2)
    .kasten('labblech',b-.009,h-.017,.003,x,y+(h+.007)/2,-.037);
  for(const a of seiten)for(const d of seiten)s.zyl('schwarz',.009,.007,x+b*.42*a,y+.0035,-.038-t*(.5+.39*d));
}
M('aqNetz',s=>{
  // Höhenbezug der Vorderseite bei z = 0, im Schrank zentriert
  lage(s,[0,0,.151],[],q=>{
    gehaeuse(q,0,0,.187,.178,.219);
    bild(q,'aqRegler',.174,.149,0,.092,-.035);
    q.zyl('alu',.019,.003,0,.086,-.0325,tief).zyl('schwarz',.017,.014,0,.086,-.025,tief);
    for(const a of seiten){
      buchse(q,a>0?'rot':'schwarz',a*.056,.052,-.034);
      buchse(q,a>0?'blau':'schwarz',a*.056,.03,-.034);
    }
    q.kasten('schwarz',.014,.025,.005,-.07,.15,-.034).kasten('aqKiste',.008,.009,.002,-.07,.154,-.03);
  });
});
export function messplatz7(s){
  quelle(s,-.35,-.163);
  s.zyl('schwarz',.019,.043,-.346,.075,-.016,tief).zyl('metall',.014,.014,-.346,.075,.011,tief);
  const x=-.109;
  gehaeuse(s,x,0,.255,.147,.238,'schwarz');
  s.kasten('schwarz',.253,.144,.006,x,.078,-.034);
  bild(s,'aqLabor',.24,.022,x,.135,-.03);
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.061;
    bild(s,'aqKlein',.055,.037,u,.104,-.03);
    for(const a of seiten)buchse(s,a<0&&i%2===0?'rot':'schwarz',u+a*.013,.03,-.03);
    drehknopf(s,u,.062,-.03,.008);
  }
  for(const a of seiten)for(let i=0;i<18;i++)s.kasten('anthrazit',.003,.001,.174,x+a*(.023+.0053*i),.1476,-.157);
  s.rohr('schwarz',[[x,.148,-.224],[x,.164,-.20],[x,.164,-.118],[x,.148,-.088]],.008);
  const v=.128;
  lage(s,[v,0,-.151],[],q=>MODELLE.aqNetz.baue(q));
  gehaeuse(s,v,.178,.187,.184,.22);
  s.kasten('anthrazit',.169,.05,.006,v,.322,-.034);
  bild(s,'aqSensor',.164,.077,v,.236,-.034);
  for(const a of seiten)buchse(s,a<0?'rot':'blau',v+a*.013,.235,-.031);
  for(let j=0;j<3;j++)s.zyl('schwarz',.004,.003,v-.071+j*.018,.284,-.033,tief);
  s.kasten('schwarz',.021,.008,.112,v,.366,-.155);
  s.kasten('schwarz',.012,.013,.002,v+.069,.243,-.035);
  s.kasten('beige',.048,.033,.026,v,.211,-.019);
  for(const a of seiten)s.zyl(a<0?'rot':'blau',.004,.003,v+a*.01,.229,-.015);
  const u=.377;
  gehaeuse(s,u,0,.278,.344,.165,'anthrazit');
  bild(s,'aqVolt',.264,.326,u,.175,-.034);
  for(const a of seiten){
    drehknopf(s,u+a*.064,.077,-.033,.026);
    buchse(s,a<0?'rot':'blau',u+.011*a,.028,-.033);
  }
  // Schlaufen, Zugentlastungen und Stecker an den jeweiligen Buchsen
  const weg=(m,a,b,p)=>{for(const [x,y,z] of [a,b])s.zyl(m,.005,.034,x,y,z+.014,tief);
    s.rohr(m,[[a[0],a[1],a[2]+.03],...p,[b[0],b[1],b[2]+.03]],.0022);};
  for(const a of seiten){
    const m=a<0?'rot':'blau';
    weg(m,[v+a*.013,.235,-.031],[x-.0915+a*.013,.03,-.03],
      [[v+a*.013,.227,.023],[.065+a*.015,.056,.055],[-.051+a*.014,.007,.084],[-.18+a*.017,.011,.061]]);
    weg(m,[v+.056,.041-a*.011,-.034],[u+a*.011,.028,-.033],
      [[.212,.021,.044+a*.01],[.296,.006,.064+a*.01],[.35+a*.011,.012,.048]]);
  }
  s.rohr('schwarz',[[-.346,.075,.016],[-.366,.018,.06],[-.477,.008,.057],[-.552,.019,.125],[-.535,.07,.17],[-.516,.124,hgBankZ]],.0038);
  s.rohr('rot',[[-.148,.33,hgBankZ],[-.14,.344,.173],[-.106,.278,.149],[-.074,.042,.122],[.068,.011,.092],[.072,.052,.009],[.072,.052,-.032]],.0027);
  s.rohr('schwarz',[[-.148,.158,.217],[-.115,.039,.249],[-.073,.008,.196],[-.099,.009,.105],[-.02,.007,.072],[.072,.014,.045],[.072,.03,-.032]],.0024);
}
M('aqNEVA',s=>{
  instrument7(s,'labblech',.169,.159,.178,'aqMess');
  s.kasten('schwarz',.11,.032,.006,0,.108,.094);
  for(let j=0;j<4;j++)s.kasten('beige',.018,.018,.009,.024*j-.036,.108,.099);
});
M('aqDetektor',s=>{
  s.zyl('labguss',.031,.04,0,.02,0,{r2:.022,n:36}).zyl('chrom',.004,.055,0,.067,0)
    .zyl('schwarz',.005,.028,.02,.031,0,quer).kasten('labblech',.049,.037,.039,0,.099,0)
    .zyl('chrom',.008,.021,-.035,.099,0,quer).zyl('anthrazit',.006,.003,-.046,.099,0,quer)
    .zyl('chrom',.004,.017,0,.125,0).zyl('metall',.009,.005,0,.135,0);
  s.rohr('schwarz',[[.022,.099,0],[.056,.083,.01],[.072,.009,.034],[.009,.004,.064],[-.034,.005,.049]],.002);
});
M('aqFenster',s=>{
  s.zyl('schwarz',.019,.124,0,.023,0,quer).zyl('metall',.02,.024,-.065,.023,0,quer)
    .zyl('labglas',.0145,.002,-.078,.023,0,quer).zyl('chrom',.008,.026,.072,.023,0,quer);
  for(let j=0;j<6;j++)s.zyl('anthrazit',.020,.003,.026+.005*j,.023,0,quer);
});
M('aqMuell',muellerroehre);
M('aqNebel',s=>{
  s.zyl('anthrazit',.084,.034,0,.018,0,{n:56}).zyl('aqGlas',.068,.022,0,.043,0,{n:56});
  for(let j=0;j<8;j++)s.zyl('chrom',.005,.01,.074*sin(j*PI/4),.038,.074*cos(j*PI/4));
  drehteil(s,'aqBalg',[[.014,.045],[.017,.067],[.043,.1],[.044,.12],[.037,.141],[.022,.151],[.001,.156]],0,0,0);
  s.zyl('metall',.011,.048,.095,.019,0,quer);
});
M('aqBlei7',s=>{for(let i=0;i<5;i++)s.kasten('aqBlei',.053,.023,.09,.055*((i%3)-1)+.022*(i>2),.012+.024*(i>2),0);});
M('aqBank',s=>{
  s.kasten('metall',.752,.035,.038,0,.022,0);
  for(const a of seiten)s.kasten('alu',.752,.006,.014,0,.043,a*.015).kasten('schwarz',.061,.008,.047,a*.314,.004,0);
});
M('aqDias',s=>{
  s.kasten('aqKiste',.184,.033,.061,0,.017,0);
  for(let j=0;j<28;j++)s.kasten(j%5?'beige':'labblech',.004,.05,.05,-.08+j*.006,.035,0);
  s.kasten('aqGlas',.186,.042,.062,0,.053,0);
});
M('aqPaul',s=>{
  s.kasten('labkasten',.125,.097,.128,0,.049,0).kasten('beige',.127,.009,.13,0,.101,0).kasten('aqKiste',.023,.032,.007,0,.077,.066);
});
export function roehrenzubehoer(W,T,pumpe){
  const x=-.394,z=-.077;
  T.netz=W.teil('phywe25',x,0,z);
  // Das Exponat hat keinen Versuchsanschluss. Die drei Leitungswege sind
  // an die jeweilige Lage der Glasröhre gebunden.
  const anschluss=(s,a,b)=>{
    for(const [i,p] of [a,b].entries()){
      const y=i?.038:.086,m=i?'schwarz':'rot';
      s.zyl(m,.005,.034,x+.0795,y,.054,tief);
      s.rohr(m,[[x+.0795,y,.07],[x+.09,y*.65,.108],[-.273,.012,.2-i*.032],[-.198,.011,.197-i*.022],...p],.0026);
    }
  };
  const kreuzanschluss=(s,y)=>anschluss(s,[[-.128,.012,-.109],[-.047,.063+y,-.194],[0,.075+y,-.166]],
      [[-.095,.009,.091],[-.038,.021+y,-.085],[0,.075+y,-.102]]);
  T.spulenkabel=W.gruppe(s=>kreuzanschluss(s,.059));
  T.leitungen=[
    W.gruppe(s=>kreuzanschluss(s,0)),
    W.gruppe(s=>anschluss(s,[[-.249,.055,.04],[-.219,.048,0]],
      [[.164,.007,.164],[.251,.039,.037],[.22,.048,0]])),
    W.gruppe(s=>anschluss(s,[[-.17,.102,.127],[-.174,.269,.048],[-.135,.296,0]],
      [[-.076,.016,.102],[.146,.035,.075],[.13,.032,0]]))
  ];
  T.pumpe=W.gruppe(s=>{
    lage(s,[.928,-.752,-.202],[],pumpe);
    // Zwischenstück 554 00 sitzt mit dem Kernschliff auf dem Stutzen der Röhre, gehalten von einer Stativklemme
    const B=s.basis.clone();s.basis.multiply(new THREE.Matrix4().makeRotationZ(PI).setPosition(0,.192,0));zwischenstueck(s);s.basis.copy(B);
    s.zyl('spGrauguss',.034,.03,.105,.015,-.088,{n:32,r2:.028}).zyl('chrom',.0055,.33,.105,.18,-.088).rohr('chrom',[[0,.3,-.012],[.05,.3,-.05],[.105,.3,-.088]],.004)
      .kasten('spGrauguss',.022,.024,.024,.105,.3,-.088).kasten('schwarz',.034,.014,.03,0,.3,0);
    s.zyl('aqMessing',.009,.022,0,.099,0).zyl('aqBalg',.0135,.022,0,.334,0)
      .rohr('aqBalg',[[0,.34,0],[.012,.375,.01],[.06,.36,.05],[.16,.16,.11],[.325,.012,.124],[.49,.018,.072],[.543,.176,-.116],[.532,.196,-.176]],.006);
  });
  T.spulen=W.gruppe(s=>{
    for(const z of [-.059,.059]){
      for(let j=0;j<7;j++)ring(s,'aqKupfer',.113,.0023,0,.134,z+(j-3)*.004);
      for(const d of seiten)ring(s,'anthrazit',.112,.005,0,.134,z+d*.018);
      s.kasten('labguss',.09,.023,.05,0,.012,z);
    }
    s.kasten('labguss',.071,.059,.236,0,.03,0);
    instrument7(s.ort(.33,0,-.055),'beige',.162,.155,.184,'aqSpule');s.ort(0,0,0);
    for(const a of seiten)s.rohr(a>0?'rot':'schwarz',[[.33+(a>0?-.014:.014),.031,.04],[.289,.008,.127],[.184,.011,.156],[.096,.078,a*.059]],.0024);
  });
  T.zweit=W.gruppe(s=>{
    MODELLE.vsHvDigital.baue(s.ort(.33,0,-.065));s.ort(0,0,0); // zweite Quelle, ebenfalls aus A313-2; Kreuz und Anode
    s.rohr('schwarz',[[.345,.049,.056],[.34,.03,.1],[.267,.012,.12],[.152,.008,.107],[.045,.014,.063],[0,.026,.05]],.0024);
    s.rohr('rot',[[.38,.049,.056],[.372,.03,.11],[.27,.006,.1],[.122,.013,-.092],[0,.076,-.11]],.0024);
  });
}
export function fallensteuerung(s){
  s.kasten('beige',.192,.134,.167,0,.074,0).kasten('anthrazit',.189,.127,.006,0,.074,.083);
  bild(s,'aqFalle',.183,.12,0,.074,.0863);
  for(const a of seiten){
    for(const z of [-.064,.064])s.zyl('schwarz',.009,.008,a*.083,.004,z);
    for(let i=0;i<9;i++)s.kasten('labblech',.003,.001,.079,a*(.022+.007*i),.1415,-.016);
  }
  s.kasten('schwarz',.016,.025,.006,-.074,.054,.088).kasten('rot',.012,.019,.004,-.074,.055,.092);
  for(const x of [-.022,.037])drehknopf(s,x,.054,.087,.014,'labblech');
  buchse(s,'rot',.074,.099,.087);buchse(s,'schwarz',.074,.071,.087);
}
export function kreuz7(s){
  for(let i=0;i<4;i++)lage(s,[],[0,0,i*PI/2],q=>{
    for(const a of seiten){
      const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(a*.016,.038);f.lineTo(0,.029);f.closePath();
      q.dazu('aqBlei',new THREE.ExtrudeGeometry(f,{depth:.002,bevelEnabled:false}));
    }
  });
  s.zyl('chrom',.0016,.028,0,-.041,0);
}
export function birne7(s){
  drehteil(s,'aqGlas',[[.001,-.15],[.022,-.145],[.024,-.071],[.06,.04],[.063,.119],[.051,.139],[.001,.145]],0,.075,0,PI/2);
  s.zyl('metall',.014,.042,0,.075,-.132,tief).zyl('schwarz',.009,.024,0,.075,-.165,tief);
  for(const z of [-.09,.076])s.kasten('labguss',.081,.011,.036,0,.006,z).zyl('chrom',.005,z<0?.045:.018,0,z<0?.031:.015,z);
}
M('aqMalta',s=>{birne7(s);lage(s,[0,.075,.05],[],kreuz7);});
M('aqEntladung',s=>{
  s.zyl('aqGlas',.023,.392,0,.048,0,{...quer,n:32}).zyl('aqGlas',.007,.036,0,.081,0);
  for(const a of seiten)s.zyl('metall',.017,.004,.161*a,.048,0,quer).zyl('metall',.003,.06,.19*a,.048,0,quer)
    .zyl('schwarz',.008,.02,.22*a,.048,0,quer).kasten('labguss',.03,.026,.072,.149*a,.013,0);
});
// Zwischenstück 554 00: kreuzförmiges Glasstück mit Absperrhahn (unten), Kernschliff für die Röhre (oben), Belüftungshahn mit
// Schlauchwelle (links) und Hülse für das Vakuskop mit Blindstopfen (rechts). Nullpunkt in der Kreuzung, Kernschliff nach +y
export function zwischenstueck(s){
  const G=(p,w,y=0,x=0)=>drehteil(s,'aqGlas',p.map(([r,h])=>[r/1000,h/1000]),x,y,0,0,0,w,36),K=s.basis.clone(),dreh=PI/2;
  G([[10.2,-14],[9.6,0],[10.2,14],[7.6,24],[7.3,50],[7.6,53],[10.6,54],[8.2,100],[7.4,101]],0);          // nach oben: Kernschliff
  G([[10.2,12],[7.6,24],[7.4,58],[12.2,78],[12.2,86],[9.8,92],[12.8,134],[14.6,136],[14.6,138]],PI);       // nach unten: Hülse NS 19
  G([[9.4,8],[7.2,22],[6.6,44],[11.4,50],[11.6,58],[8.6,62],[11.2,106],[13.6,108],[13.6,110]],-dreh);     // nach rechts: Hülse NS 14,5
  G([[9.4,8],[7,22],[5.4,72],[4.4,84],[5.2,88],[4,92],[5.2,97],[4,101],[4.6,108],[3,110]],dreh);          // nach links: Schlauchwelle
  s.zyl('aqGlas',.0105,.044,-.055,0,0,{n:32}).zyl('aqMessing',.0078,.05,-.055,.002,0,{n:28,r2:.0088});s.basis.copy(K);
  for(const y of [-.022,.022])ring(s,'aqGlas',.0108,.0011,-.055,y,0,PI/2);
  s.zyl('aqGlas',.0125,.03,0,-.047,0,{...tief,n:32}).zyl('aqMessing',.0084,.036,0,-.047,.001,{...tief,n:28});
  s.dazu('aqSchliff',new THREE.CapsuleGeometry(.0042,.036,6,16),-.055,.034,0,0,0,PI/2).zyl('aqSchliff',.0042,.012,-.055,.029,0)
    .dazu('aqSchliff',new THREE.CapsuleGeometry(.0042,.036,6,16),0,-.047,.028,0,0,.25).zyl('aqSchliff',.0042,.012,0,-.047,.022,tief)
    .zyl('aqSchliff',.0098,.04,.084,0,0,{rz:-PI/2,r2:.0086,n:30}).zyl('aqSchliff',.0125,.012,.115,0,0,{...quer,n:30}).zyl('aqSchliff',.0098,.042,0,.077,0,{n:30,r2:.0082});
}
M('aqZwischen',s=>{const B=s.basis.clone();s.basis.multiply(new THREE.Matrix4().makeRotationX(-PI/2).setPosition(0,.0148,0));zwischenstueck(s);s.basis.copy(B);},.42);
M('aqCross',s=>{
  s.kasten('beige',.304,.019,.109,0,.01,0);
  for(const a of seiten)s.kasten('metall',.3,.014,.026,0,.164+a*.132,0);
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.046;
    s.zyl('aqGlas',.0175,.241,x,.164,0,{n:28});
    for(const a of seiten)s.zyl('chrom',.01,.018,x,.164+a*.117,0).zyl('metall',.005,.047,x,.164+a*.121,0);
  }
  bild(s,'aqGas',.206,.031,0,.0201,.036,-PI/2);
});
export function roehrchen(s,x,y,z){
  s.zyl('aqGlas',.004,.096,x,y,z);
  for(const a of seiten)s.zyl('aqGlas',.011,.076,x,y+.08*a,z).zyl('metall',.009,.022,x,y+.117*a,z)
    .zyl('schwarz',.006,.012,x,y+.131*a,z);
}
M('aqRoehren',s=>{
  for(let j=0;j<5;j++){
    const x=.044*(j-2);
    s.kasten('aqMoos',.042,.022,.294,x,.011,0);
    for(const a of seiten)s.kasten('aqMoos',.006,.021,.294,x+.018*a,.031,0);
    lage(s,[x,.032,0],[PI/2],q=>roehrchen(q,0,0,0));
  }
  bild(s,'aqRyd',.147,.019,0,.011,.1473);
});
M('aqGitter',s=>{
  s.zyl('labguss',.045,.019,0,.01,0).zyl('chrom',.005,.113,0,.07,0);
  ring(s,'schwarz',.049,.011,0,.155,0);
  // 600 Striche pro Millimeter sieht man nicht einzeln: Glasplatte in schmaler Fassung
  s.kasten('aqGlas',.066,.066,.002,0,.155,0);
  for(const a of seiten)s.kasten('anthrazit',.002,.068,.004,a*.033,.155,0).kasten('anthrazit',.068,.002,.004,0,.155+a*.033,0);
});
export function gonioBasis(s){
  lage(s,[],[],q=>dreifuss(q,.105));
  s.zyl('anthrazit',.094,.019,0,.086,0,{n:64}).zyl('chrom',.026,.061,0,.106,0)
    .zyl('schwarz',.053,.009,0,.138,0,{n:48}).kasten('aqGlas',.005,.055,.059,0,.17,0);
  for(let j=0;j<120;j++){
    const a=PI*j/60;
    s.kasten('papier',.001,.001,j%5?.005:.013,.083*sin(a),.096,.083*cos(a),0,a);
  }
  lage(s,[],[0,PI],fernrohr7);
}
export function fernrohr7(s){
  s.kasten('labguss',.027,.011,.176,0,.117,.096).zyl('metall',.007,.055,0,.143,.152)
    .zyl('schwarz',.021,.151,0,.172,.143,{...tief,n:32}).zyl('aqMessing',.017,.038,0,.172,.219,tief)
    .zyl('schwarz',.015,.035,0,.172,.249,tief).zyl('labglas',.009,.002,0,.172,.267,tief);
  for(const z of [.074,.189])s.zyl('metall',.022,.006,0,.172,z,tief);
}
M('aqGonio',s=>lage(s,[],[0,PI/2],q=>{gonioBasis(q);fernrohr7(q);}));
for(const [id,etikett,r] of [['aqStrahler','aqHe',.022],['aqNatrium','aqNa',.03]])M(id,s=>{
  s.kasten('labblech',.124,.047,.107,0,.024,0).zyl('schwarz',r,.25,0,.168,0,{n:24});
  s.kasten('beige',.006,.125,.006,0,.172,r).zyl('metall',r,.016,0,.298,0);
  for(const a of seiten)s.zyl('metall',r+.001,.005,0,.172+a*.08,0);
  bild(s,etikett,.106,.017,0,.026,.054);
});
// Leybold 559 22. In der Schale liegen die Kammer mit Kondensator und die
// mit versetztem Spalt, dazu Haltestab, Austrittsfenster und Polschuhe.
export function kammer7(s,kondensator=false){
  const y=.097;
  // Die Stirnringe haben freie Bohrungen. Die Bahn bleibt im Schnitt sichtbar.
  for(const a of seiten){
    const x=-.009+a*.081;
    ring(s,'alu',.048,.005,x,y,0,0,PI/2);
    ring(s,'anthrazit',.042,.002,x-a*.004,y,0,0,PI/2);
    s.dazu('labguss',new THREE.RingGeometry(a>0?.006:.009,.048,48),x+a*.002,y,0,0,a*PI/2);
    for(let i=0;i<8;i++){
      const w=i*PI/4;
      s.zyl('chrom',.002,.007,x+a*.003,y+.04*sin(w),.04*cos(w),{...quer,n:6});
    }
  }
  s.dazu('aqGlas',new THREE.CylinderGeometry(.047,.047,.162,56,1,true),-.009,y,0,0,0,PI/2);
  s.zyl('aqMessing',.006,.102,-.121,y,0,quer).zyl('schwarz',.011,.019,-.172,y,0,quer)
    .zyl('alu',.011,.031,-.072,y,0,quer).zyl('aqMessing',.008,.021,.081,y,0,quer)
    .zyl('schwarz',.004,.003,.092,y,0,quer);
  // Saugstutzen und Isolierdurchführung
  s.zyl('metall',.007,.106,-.054,y,-.089,tief).zyl('schwarz',.01,.021,-.054,y,-.127,tief);
  for(let j=0;j<4;j++)s.zyl('chrom',.008,.003,-.054,y,-.143+j*.005,tief);
  if(kondensator){
    for(const a of seiten)s.kasten('aqMessing',.087,.025,.002,-.008,y,a*.009);
    s.zyl('beige',.009,.05,.028,y,.05,tief).zyl('metall',.004,.021,.028,y,.082,tief);
  }else for(const x of [-.04,-.0075,.025])for(const a of seiten)
    s.kasten('aqMessing',.002,.033,.019,x,y,.0115*a);
}
M('aqKammer',s=>{
  s.kasten('labblech',.385,.009,.29,0,.005,0);
  for(const a of seiten){
    s.kasten('labguss',.385,.019,.005,0,.014,a*.144).kasten('labguss',.005,.019,.29,a*.19,.014,0);
    lage(s,[.018,-.012,a*.079],[0,a>0?0:PI],q=>{
      const basis=q.basis;q.basis=basis.clone().scale(new THREE.Vector3(.58,.58,.58));kammer7(q,a<0);q.basis=basis;
    });
    s.zyl('metall',.028,.036,-.145,.028,a*.067,{r2:.016,n:36});
  }
  for(const x of [.101,.128,.155])s.zyl('aqMessing',.005,.189,x,.022,0,tief);
  bild(s,'aq559',.122,.017,-.103,.015,.147);
});
export function polschuh7(s,oben,farbe){
  const y=oben?.097:-.097;
  if(oben)s.kasten('labguss',.064,.019,.131,.009,.17,-.032);
  s.zyl('metall',.035,.013,.009,.097+y*.60,0,{r2:.035,n:40});
  s.zyl(farbe,.033,.005,.009,.097+y*.51,0,{n:40});
}
export function analyse7(s){
  s.kasten('labblech',.433,.013,.226,0,.007,0);
  s.kasten('anthrazit',.397,.002,.112,0,.014,.028);
  for(const x of [-.142,.081])s.zyl('labguss',.025,.014,x,.021,0).zyl('chrom',.005,.063,x,.057,0)
    .zyl('schwarz',.013,.018,x,.09,0,quer);
  // Unteres Joch und Rückenteil. Das obere Polstück ist in der Draufsicht abnehmbar.
  s.kasten('labguss',.064,.019,.131,.009,.024,-.032)
    .kasten('labguss',.064,.145,.024,.009,.099,-.083);
  for(const a of seiten)s.zyl('metall',.0035,.16,-.009,.097+.031*a,-.036,quer);
  kammer7(s);
  // Schirm mit Millimetermarken für den schematisch verlängerten Strahlengang.
  s.kasten('labguss',.013,.148,.165,.154,.089,0).kasten('anthrazit',.003,.107,.136,.146,.094,0);
  for(let i=-12;i<=12;i++)s.kasten('papier',.001,i%5?.005:.012,.0006,.144,.123,.005*i);
  bild(s,'aq559',.14,.021,0,.0159,.092,-PI/2);
}
M('aqMagnet',s=>{for(const a of seiten)s.kasten(a>0?'rot':'gruen',.022,.024,.094,a*.031,.013,0);
  s.kasten('metall',.086,.024,.022,0,.013,-.051);});
M('aqSet',s=>{s.kasten('aqMoos',.333,.023,.223,0,.012,0);
  for(let j=0;j<6;j++)s.zyl('metall',.015,.115,(j-2.5)*.049,.039,0,tief);
  s.kasten('aqGlas',.333,.05,.22,0,.049,0);});
export function atomschrank(app,s,y){
  const set=(i,j,modell,n,u,x,z,w=0)=>{
    const t=j==null?{}:fototeil('120439',j);
    return insFach(app,s,Object.assign(t,{modell,n,u:[u]}),[x,y[i]||0,z],w);
  };
  set(0,0,'fhnetz','Betriebsgerät Franck-Hertz','fhneon',.155,-.145);
  set(0,1,'fhneon','Franck-Hertz-Röhre · Neon','fhneon',.424,-.138);
  set(0,3,'aqPaul','Paul-Falle im Karton','paulfalle',.612,-.108);
  set(0,2,'ledkasten','h mit LEDs · Schülergeräte','ledh',.887,-.351);
  set(0,4,'kalium7','Kalium-Fotozelle · Leybold 558 77','kaliumh',.774,-.111);
  set(0,null,'aqFilter','Interferenzfilter','kaliumh',.638,-.297);
  set(0,null,'aqNetz','Gegenspannung und Messverstärker','kaliumh',.983,-.135);
  set(1,11,'aqMuell','Röntgenröhre · Müller / Philips','muellerroehre',.106,-.133);
  set(1,8,'aqNEVA','Kernstrahlungsmessgerät NEVA 7140','kernrate',.36,-.18);
  set(1,null,'aqDetektor','NEVA · Halbleiterdetektor auf Stativ','kernrate',.548,-.153);
  set(1,9,'telx7','Schulröntgengerät · Leybold 554 61','kristallanalyse',.93,-.235);
  for(const [j,x] of [[17,.14],[18,.394]])set(2,j,'aqNebel','Nebelkammer NEVA 7121','nebelspur',x,-.15,PI);
  set(2,19,'aqMagnet','Hufeisenmagnet','ablenkkammer',.745,-.05);
  set(2,15,'aqEntladung','Entladungsröhre · Leybold 554 16','gasdruck',.873,-.378);
  set(2,null,'aqZwischen','Zwischenstück mit zwei Hähnen · Leybold 554 00','gasdruck',.632,-.2,.06);
  set(2,null,'aqMalta','Malteserkreuzröhre','malteserkreuz',.894,-.168,PI/2);
  set(3,22,'aqBlei7','Bleiklötze','bleischutz',.144,-.151);
  set(3,21,'aqSet','Zubehör zur Radioaktivität','kernrate',.91,-.165);
  set(4,23,'aqCross','Vakuumskala nach Cross','crossskala',.17,-.146);
  set(4,26,'aqRoehren','Spektralröhren · Rydberg-Konstante','rydberg',.45,-.20);
  set(4,27,'aqGonio','Spektrometer und Goniometer · Leybold 467 20','goniometer',.852,-.14);
  set(4,null,'aqStrahler','Leuchtröhre · Helium','goniometer',.68,-.343);
  set(4,null,'aqNatrium','Leuchtröhre · Natrium','goniometer',.831,-.343);
  set(4,28,'aqFenster','Fensterzählrohr · Leybold 559 05','fensterrohr',1.033,-.348,PI/2);
  set(5,null,'ploemo','Leitz Ploemopak · Auflicht-Illuminator','ploemopak',.27,-.20);
  set(5,30,'aqKammer','Ablenkkammer · Leybold 559 22','ablenkkammer',.854,-.199);
  // Verwaiste Ausschnitte des früheren Fotos haben keine sichtbare Entsprechung mehr.
  for(const t of teile)if(t.bogen?.bild==='120439'&&!t.bogen.stand)t.fort=true;
}
