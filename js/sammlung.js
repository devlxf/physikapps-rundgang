// Aus dem Fotoregal in die Hand. Alle Längen in m.
import * as THREE from 'three';
import { halbkugel } from './druck.js';
import { MODELLE } from './modelle.js';
import { neueMaterialien, zufall } from './material.js';
import { flaeche, ring, bild, drehteil, schrift, strich, quer, tief, seiten, kugel } from './nachbau.js';

const PI=Math.PI;
// Zwei Münzprägungen mit Perlrand, Windrose und Krone
function muenzbild(krone) {
  return flaeche(256,256,'#d39228',g=>{
    const gold=g.createLinearGradient(36,15,211,243);
    for(const [p,c] of [[0,'#95500e'],[.28,'#ffec9b'],[.53,'#e1a843'],[.88,'#fff2b0'],[1,'#ae6f12']])gold.addColorStop(p,c);
    g.strokeStyle='#905013';g.lineWidth=5;g.fillStyle=gold;
    g.beginPath();g.arc(128,128,121,0,2*PI);g.fill();g.stroke();
    g.setLineDash([6,7]);g.lineWidth=7;g.beginPath();g.arc(128,128,110,0,2*PI);g.stroke();g.setLineDash([]);
    g.lineWidth=3;g.beginPath();g.arc(128,128,96,0,2*PI);g.stroke();
    g.beginPath();
    if(krone){
      g.moveTo(74,164);for(const q of [[55,88],[98,119],[128,66],[158,119],[201,88],[182,164]])g.lineTo(...q);
      g.fillRect(77,172,102,13);g.strokeRect(77,172,102,13);
    }else{
      for(let i=0;i<16;i++){
        const a=i*PI/8,r=i%2?34:i%4?68:90;
        g.lineTo(128+Math.sin(a)*r,128+Math.cos(a)*r);
      }
    }
    g.closePath();g.strokeStyle='#884f13';g.lineWidth=6;g.stroke();g.fill();
    g.fillStyle='#986020';g.beginPath();g.arc(128,128,13,0,2*PI);g.fill();
  },{metalness:.78,roughness:.26,spiegelstaerke:.91});
}

neueMaterialien({
  laborglas:{color:'#d7f0f3',transparent:true,opacity:.18,roughness:.065,depthWrite:false,side:THREE.DoubleSide,spiegelstaerke:2.5,glasrand:.86},
  schliff:{color:'#cbdddc',transparent:true,opacity:.57,roughness:.17,depthWrite:false,side:THREE.DoubleSide},
  stahlkoffer:{color:'#bec4c8',roughness:.32,metalness:.63},
  koffersamt:{color:'#5a1724',roughness:.97},
  polster:flaeche(960,600,'#420e18',g=>{
    // Gesteppter Samt im Deckel, mit Licht auf den Polsterkanten.
    const rnd=zufall(799);
    for(let i=0;i<7;i++)for(let j=0;j<13;j++){
      const x=192*i+96*(j%2)-96,y=j*54-24;
      const licht=g.createRadialGradient(x+8,y-10,3,x,y,83);
      licht.addColorStop(0,'#7f2939');licht.addColorStop(.58,'#67182a');licht.addColorStop(1,'#340916');
      g.beginPath();g.moveTo(x-96,y);g.lineTo(x,y-54);g.lineTo(x+96,y);g.lineTo(x,y+54);g.closePath();
      g.fillStyle=licht;g.fill();g.strokeStyle='#4b0d1b';g.lineWidth=3;g.stroke();
    }
    for(let i=0;i<60000;i++){g.fillStyle=i%2?'#ffffff0d':'#14061133';g.fillRect(rnd()*960,rnd()*600,2,1);}
    g.strokeStyle='#330b17';g.lineWidth=17;g.strokeRect(0,0,960,600);
  },{roughness:.94}),
  altgold:{color:'#91531d',roughness:.36,metalness:.74},
  feingold:{color:'#edb446',roughness:.18,metalness:.93,spiegelstaerke:1.18},
  glanzgold:{color:'#ffdb78',roughness:.135,metalness:.96,spiegelstaerke:1.21},
  perlmutt:{color:'#fff4dc',roughness:.16,metalness:.21,spiegelstaerke:1.5},
  smaragd:{color:'#07876a',roughness:.085,metalness:.46,spiegelstaerke:1.45,flatShading:true},
  granat:{color:'#a2112c',roughness:.1,metalness:.39,spiegelstaerke:1.6,flatShading:true},
  dukat:muenzbild(false),
  dublone:muenzbild(true),
  praegung:flaeche(480,240,'#e7aa38',g=>{
    g.strokeStyle='#8c5c13';g.lineWidth=4;g.strokeRect(14,14,452,212);
    schrift(g,'FINE GOLD',240,71,44,'#725018',800);schrift(g,'999.9   •   1 kg',240,153,37,'#725018');
  }),
  bitcoinmarke:flaeche(256,256,null,g=>{
    g.fillStyle='#ffbf38';g.strokeStyle='#935609';g.lineWidth=6;
    g.beginPath();g.arc(128,128,124,0,2*PI);g.fill();g.stroke();
    g.setLineDash([6,5]);g.beginPath();g.arc(128,128,100,0,2*PI);g.stroke();
    g.translate(128,128);g.rotate(.21);schrift(g,'₿',0,0,146,'#734009',800);
  },{alphaTest:.5}),
  scheine:flaeche(510,230,'#b3d5a2',g=>{
    g.lineWidth=2;g.strokeStyle='#458760';g.strokeRect(9,9,492,212);
    for(let i=0;i<37;i++){g.beginPath();g.ellipse(359,118,92,28,.085*i,0,2*PI);g.stroke();}
    schrift(g,'100',105,84,86,'#286347');schrift(g,'PHYSIKBANK',109,168,22,'#24573d');
    schrift(g,'100',456,192,32,'#214933');
  }),
  kistenetikett:flaeche(640,128,'#eee9d9',g=>{schrift(g,'MILLIKAN',320,40,44);schrift(g,'Öl   ·   Zerstäuber   ·   Leitungen',320,93,26);}),
  glasSkala:flaeche(128,1024,null,g=>{
    g.fillStyle='#212530';for(let i=0;i<=120;i++)g.fillRect(10,18+8.2*i,i%10?i%5?24:42:60,3);
    for(let i=0;i<=12;i++)schrift(g,120-i*10,92,18+82*i,25);
  },{alphaTest:.37})
});

function millikan(s){
  s.kasten('lagerblau',.266,.007,.19,0,.005,0);
  for(const v of seiten){
    s.kasten('lagerblau',.006,.095,.193,v*.13,.051,0).kasten('lagerblau',.262,.095,.006,0,.051,v*.094);
    s.kasten('lagerblau',.013,.009,.202,v*.13,.097,0).kasten('lagerblau',.272,.009,.013,0,.097,v*.094);
  }
  bild(s,'kistenetikett',.18,.036,0,.046,.0976);
  s.kasten('karton',.003,.075,.18,-.045,.047,0);
  s.zyl('schoko',.025,.07,-.086,.045,-.039,{n:32}).zyl('schwarz',.018,.017,-.086,.088,-.039,{n:22});
  s.zyl('papier',.0252,.04,-.086,.047,-.039,{n:32});kugel(s,'rot',.032,-.088,.042,.04);
  s.rohr('schwarz',[[-.074,.042,.04],[-.046,.088,.055],[.073,.063,.029],[.087,.06,.008]],.004);
  for(const [j,m] of ['rot','schwarz','blau'].entries()){
    for(let i=0;i<3;i++)ring(s,m,.057,.0031,.041,.016+j*.022+i*.006,0,PI/2);
    s.zyl(m,.005,.032,.038,.019+j*.021,.07,quer).zyl('metall',.002,.021,.063,.019+j*.021,.07,quer);
  }
}
// Gedrehter Goldkrug mit ausladendem Fuß, getriebenem Bauch und Henkel.
function goldkrug(s) {
  const x=-.135, y=.158, z=-.051;
  drehteil(s,'feingold',[
    [0,0],[.045,0],[.046,.005],[.041,.009],[.025,.016],[.028,.024],
    [.046,.039],[.055,.052],[.058,.067],[.056,.079],[.05,.092],
    [.033,.107],[.022,.119],[.021,.137],[.024,.15],[.036,.163],
    [.037,.168],[.033,.168],[.018,.143],[.018,.12],[0,.112]
  ],x,y,z,0,0,0,64);
  for(const [r,h] of [[.043,.008],[.027,.023],[.055,.051],[.057,.077],[.053,.086],[.023,.12],[.022,.135],[.036,.168]])
    ring(s,'glanzgold',r,.0026,x,y+h,z,PI/2);
  s.rohr('glanzgold',[[x-.021,y+.14,z],[x-.048,y+.144,z],[x-.072,y+.132,z],
    [x-.081,y+.112,z],[x-.075,y+.092,z],[x-.055,y+.069,z]],.006,12,7);
  for(let i=0;i<16;i++){
    const a=PI*i/8, X=x+.057*Math.sin(a),Z=z+.057*Math.cos(a);
    ring(s,'glanzgold',.008,.0018,X,y+.065,Z,0,a);
    s.dazu(i%2?'granat':'smaragd',new THREE.OctahedronGeometry(.008),X,y+.065,Z,0,a);
  }
  // Kleine Ausgusstülle gegenüber dem Henkel
  drehteil(s,'feingold',[[.018,0],[.011,.032],[.009,.063],[.014,.078],[.011,.078],[.007,.056],[.004,.012]],x+.043,y+.083,z,0,0,-.68);
  ring(s,'glanzgold',.013,.002,x+.092,y+.144,z,PI/2,-.68);
}

function dukat(s,x,y,z,r,neigung,dreh,kipp,motiv,rand) {
  const M=s.basis.clone();
  s.basis.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(neigung,dreh,kipp,'YXZ')).setPosition(x,y,z));
  s.zyl(rand,r,.003,0,0,0,{n:22});
  if(motiv){
    // Geprägte Seite und aufgehellte, abgerundete Kante.
    s.dazu(motiv,new THREE.CircleGeometry(r*.945,22),0,.00161,0,-PI/2);
    s.zyl('glanzgold',r,.0008,0,.00113,0,{n:22,r2:r*.971,offen:true});
  }
  s.basis.copy(M);
}

function perlenschnur(s,punkte) {
  const pfad=new THREE.CatmullRomCurve3(punkte.map(q=>new THREE.Vector3(...q)));
  const n=Math.round(pfad.getLength()/.0112);
  s.dazu('glanzgold',new THREE.TubeGeometry(pfad,n,.0013,5));
  pfad.getSpacedPoints(n).forEach((p,i)=>{
    kugel(s,i%13?'perlmutt':'glanzgold',.00542,p.x,p.y,p.z,12);
  });
}

function schatz(s){
  const rnd=zufall(1654);
  // Unterste Lage im Schatten der losen Münzen. Keine zwei benachbarten
  // Münzen bekommen dieselbe Ausrichtung oder dieselbe Höhe.
  s.kasten('altgold',.492,.033,.305,0,.135,0);
  for(let j=0;j<3;j++)for(let i=0;i<14;i++)for(let k=0;k<9;k++){
    const x=(i-6.5)*.034+(rnd()-.5)*.010,z=(k-4)*.033+(rnd()-.5)*.009;
    const r=Math.min(.248-Math.abs(x),.154-Math.abs(z),.016+rnd()*.006);
    const berg=.019*Math.exp(-((x-.015)**2/.011+(z+.014)**2/.013));
    const y=.15+.009*j+berg+(.007*rnd()-.003);
    const rand=['altgold','feingold','glanzgold'][Math.floor(rnd()*3)];
    dukat(s,x,y,z,r,(rnd()-.47)*.98,rnd()*2*PI,(rnd()-.5)*.62,j?i%3?'dublone':'dukat':null,rand);
  }
  // Ein paar Stapel ragen aus dem Haufen heraus.
  for(const [x,z,n,b] of [[-.204,.067,6],[-.062,.083,7,1],[.134,.066,9],[.202,-.025,7,1],[.08,-.022,8],[-.03,-.112,9]]){
    for(let i=0;i<n;i++)dukat(s,x+.002*rnd(),.172+i*.0032,z,.020,.07,.2,0,i===n-1?b?'bitcoinmarke':'dublone':null,i%2?'glanzgold':'feingold');
  }
  // Geld und Goldbarren des ursprünglichen Koffers unter dem Schmuck.
  for(let i=0;i<2;i++){
    const x=.136+i*.011,z=-.103+i*.013,y=.173+i*.012,w=.08-i*.18;
    s.kasten('papier',.142,.011,.066,x,y,z,0,w);
    bild(s,'scheine',.142,.066,x,y+.0057,z,-PI/2,0,w);
    s.kasten('beige',.017,.012,.067,x,y,z,0,w);
  }
  s.kasten('feingold',.1,.022,.053,-.143,.177,.058,0,-.23);
  bild(s,'praegung',.096,.049,-.143,.1882,.058,-PI/2,0,-.23);
  goldkrug(s);
  // Der Kelch rechts steckt leicht schräg im Gold.
  const alt=s.basis.clone();
  s.basis.multiply(new THREE.Matrix4().makeRotationZ(-.32).setPosition(.139,.17,-.017));
  drehteil(s,'feingold',[[0,0],[.034,0],[.033,.005],[.009,.013],[.005,.028],[.006,.052],[.02,.058],[.031,.071],[.039,.091],[.042,.125],[.039,.125],[.035,.092],[.023,.07],[0,.062]],0,0,0);
  for(const [r,h] of [[.033,.004],[.009,.042],[.037,.088],[.039,.1],[.042,.125]])ring(s,'glanzgold',r,.002,0,h,0,PI/2);
  kugel(s,'granat',.01,0,.037,0,16);
  s.basis.copy(alt);
  for(const [x,y,z,w] of [[.038,.194,.082,.64],[.119,.193,-.065,.51],[-.207,.182,-.049,.77],[.18,.185,.102,.41],[-.019,.201,-.033,.93]]){
    dukat(s,x,y,z,.023,w,-.16,.22,x>.15?'bitcoinmarke':'dukat','feingold');
  }
  // Die lange Kette fällt zwischen den beiden Schlössern über die Kofferkante.
  perlenschnur(s,[[.064,.19,-.12],[.03,.197,-.072],[-.041,.196,-.057],[-.06,.202,.009],
    [.002,.2,.06],[.024,.191,.11],[.012,.181,.159],[.011,.154,.18],[.024,.08,.185],
    [.054,.059,.186],[.08,.078,.185],[.089,.153,.18],[.096,.181,.158],[.114,.186,.111],
    [.098,.201,.06],[.155,.187,.032],[.209,.181,.055],[.209,.186,.114],[.152,.184,.131],[.118,.182,.111]]);
  perlenschnur(s,[[-.215,.174,-.005],[-.187,.187,.033],[-.121,.196,.044],
    [-.084,.189,.078],[-.122,.185,.118],[-.187,.179,.103],[-.206,.18,.07]]);
  // Kleine goldene Ankerkette mit gefasstem Schmuckstein.
  const kurve=new THREE.CatmullRomCurve3([[-.168,.183,.095],[-.121,.179,.156],[-.11,.141,.182],
    [-.093,.103,.182],[-.064,.093,.18],[-.039,.132,.178],[-.03,.177,.163],[.015,.187,.109],[.032,.201,.033]].map(q=>new THREE.Vector3(...q)));
  kurve.getSpacedPoints(69).forEach((p,i)=>{
    const g=new THREE.TorusGeometry(.0042,.00115,5,12).scale(1,1.42,1);
    g.rotateY(i%2?.1:1.24).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),kurve.getTangentAt(i/69)));
    s.dazu('glanzgold',g,p.x,p.y,p.z);
  });
  ring(s,'glanzgold',.014,.003,-.072,.076,.181);
  s.dazu('smaragd',new THREE.IcosahedronGeometry(.014),-.072,.076,.182);
}
function koffer(s,offen) {
  const B=.506,T=.32,H=.167,m='stahlkoffer';
  s.kasten(m,B,.013,T,0,.007,0);
  for(const v of seiten) {
    s.kasten(m,B,H,.009,0,H/2,v*T/2).kasten(m,.009,H,T,v*B/2,H/2,0);
    for(const j of [0,1]) {
      const y=j?H:.011;
      s.kasten('alu',B,.011,.014,0,y,v*T/2).kasten('alu',.014,.011,T,v*B/2,y,0);
    }
    for(let i=0;i<23;i++)s.kasten('alu',B,.001,.002,0,.017+.006*i,v*.165);
    for(const z of seiten){
      s.zyl('alu',.012,H,v*B/2,H/2,z*T/2,{n:18});
      for(const y of [.014,.151])kugel(s,'chrom',.003,v*.232,y,z*.168,12);
      s.kasten('chrom',.012,.045,.033,v*.26,.098,z*.067);
      s.zyl('metall',.006,.025,v*.273,.098,z*.067,quer);
    }
    s.rohr('schwarz',[[v*.274,.098,-.067],[v*.286,.053,-.067],[v*.286,.04,-.054],[v*.286,.04,.05],[v*.286,.053,.067],[v*.274,.098,.067]],.009,10);
    s.kasten('chrom',.041,.06,.01,v*.152,.142,.17).kasten('anthrazit',.026,.03,.004,v*.152,.137,.177);
    s.kasten('alu',.022,.032,.005,v*.152,.142,.18,offen?-.54:0);
    s.zyl('schwarz',.004,.003,v*.152,.142,.185,tief);
  }
  if(offen){s.kasten('koffersamt',.496,.104,.31,0,.067,0);schatz(s);}
  const deckel=s.basis.clone();
  s.basis.multiply(new THREE.Matrix4().makeTranslation(0,H,-T/2));
  if(offen)s.basis.multiply(new THREE.Matrix4().makeRotationX(-1.68));
  s.kasten(m,B,.047,T,0,.026,T/2).kasten('koffersamt',.477,.007,.293,0,.003,T/2);
  if(offen){
    bild(s,'polster',.477,.293,0,-.00075,T/2,PI/2);
    for(const v of seiten){
      s.zyl('chrom',.006,.062,.157*v,-.004,.006,quer);
      s.kasten('stahlkoffer',.062,.003,.022,.157*v,-.002,.016);
      for(const j of seiten)kugel(s,'chrom',.002,.157*v+.021*j,-.004,.018,10);
    }
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const x=(i-2)*.0954+((j+1)%2)*.0477;
      if(x<.23)kugel(s,'koffersamt',.004,x,-.001,.16+(j-2)*.0527,10);
    }
  }
  for(const v of seiten){
    s.kasten('alu',.016,.054,T,v*B/2,.026,T/2);
    for(const z of [0,T]){
      s.zyl('alu',.012,.05,v*B/2,.027,z);
      kugel(s,'chrom',.012,v*B/2,.044,z,16);
      s.kasten('chrom',.04,.025,.01,v*.152,.016,z+(z?.007:-.007));
    }
  }
  for(const z of [0,T])s.kasten('alu',B,.015,.013,0,.046,z);
  for(let i=0;i<6;i++)s.kasten('alu',B,.0015,.002,0,.006+i*.006,T+.001);
  s.basis.copy(deckel);
}
function kolben(s,R,H,form) {
  const klein=form==='erlen',r=klein?R*.36:R, h=klein?H*.23:H*.94;
  const profil=[[.0001,.001],[R*.87,.001],[R,.005],[R,h],[r,H*.75+(klein?0:.205*H)],[r,H],[r-.0016,H],[r-.0016,H*.75+(klein?0:.205*H)],[R-.0016,h],[R-.0016,.006],[.0001,.004]];
  const geo=new THREE.LatheGeometry(profil.map(p=>new THREE.Vector2(...p)),64);
  if(!klein){
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const b=Math.max(0,1-Math.abs(p.getZ(i))/(R*.35))*Math.max(0,(p.getY(i)/H-.95)/.05);
      if(p.getX(i)<0)p.setX(i,p.getX(i)-b*.008);
    }
    geo.computeVertexNormals();
    const lippe=Array.from({length:65},(_,i)=>{const a=2*PI*i/64;return [R*Math.cos(a)-(Math.cos(a)<0?.008*Math.max(0,1-Math.abs(Math.sin(a))/.35):0),H,R*Math.sin(a)]});
    s.rohr('schliff',lippe,.0013,6,1);
  } else ring(s,'schliff',r,.002,0,H,0,PI/2);
  s.dazu('laborglas',geo);ring(s,'schliff',R*.95,.0014,0,.004,0,PI/2);
}
function gefaess(ml,R,H,form='becher') {
  const key=form+ml,klein=form==='erlen';
  // Zwei Münzprägungen mit Perlrand, Windrose und Krone
function muenzbild(krone) {
  return flaeche(256,256,'#d39228',g=>{
    const gold=g.createLinearGradient(36,15,211,243);
    for(const [p,c] of [[0,'#95500e'],[.28,'#ffec9b'],[.53,'#e1a843'],[.88,'#fff2b0'],[1,'#ae6f12']])gold.addColorStop(p,c);
    g.strokeStyle='#905013';g.lineWidth=5;g.fillStyle=gold;
    g.beginPath();g.arc(128,128,121,0,2*PI);g.fill();g.stroke();
    g.setLineDash([6,7]);g.lineWidth=7;g.beginPath();g.arc(128,128,110,0,2*PI);g.stroke();g.setLineDash([]);
    g.lineWidth=3;g.beginPath();g.arc(128,128,96,0,2*PI);g.stroke();
    g.beginPath();
    if(krone){
      g.moveTo(74,164);for(const q of [[55,88],[98,119],[128,66],[158,119],[201,88],[182,164]])g.lineTo(...q);
      g.fillRect(77,172,102,13);g.strokeRect(77,172,102,13);
    }else{
      for(let i=0;i<16;i++){
        const a=i*PI/8,r=i%2?34:i%4?68:90;
        g.lineTo(128+Math.sin(a)*r,128+Math.cos(a)*r);
      }
    }
    g.closePath();g.strokeStyle='#884f13';g.lineWidth=6;g.stroke();g.fill();
    g.fillStyle='#986020';g.beginPath();g.arc(128,128,13,0,2*PI);g.fill();
  },{metalness:.78,roughness:.26,spiegelstaerke:.91});
}

neueMaterialien({[key]:flaeche(320,480,null,g=>{
    schrift(g,ml+' ml',160,35,39,'#f9ffff',800);
    g.strokeStyle='#f9ffff';g.lineWidth=5;
    for(let i=1;i<=10;i++){
      const y=462-36*i;
      strich(g,72,y,i%2?145:190,y);if(!(i%2))schrift(g,Math.round(ml*i/10),241,y,31,'#f9ffff');
    }
  },{transparent:true,depthWrite:false,side:THREE.DoubleSide})});
  MODELLE[key]={baue:s=>{
    kolben(s,R,H,form);
    const y0=.008,y1=H*(klein?.68:.92),rad=y=>R*(klein?1-.64*Math.max(0,y/H-.23)/.52:1)+.00045;
    const geo=new THREE.CylinderGeometry(rad(y1),rad(y0),y1-y0,30,30,true,-.73,1.46);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const f=rad(p.getY(i)+(y1+y0)/2)/Math.hypot(p.getX(i),p.getZ(i));p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}
    s.dazu(key,geo,0,(y1+y0)/2,0);
  },schatten:[.16]};
}
for(const [ml,r,h] of [[100,.025,.07],[150,.03,.082],[400,.04,.11],[600,.045,.124],[1000,.052,.147]])gefaess(ml,r,h);
gefaess(100,.032,.105,'erlen');gefaess(250,.043,.144,'erlen');
for(const mm of [50,70,90]) MODELLE['trichter'+mm]={baue:s=>{
  const r=mm/2000;
  drehteil(s,'laborglas',[[r,.001],[.005,r*1.35],[.004,r*3.1],[.0029,r*3.1],[.0035,r*1.35],[r-.0015,.001]],0,0,0);
  ring(s,'schliff',r,.0013,0,.0013,0,PI/2);ring(s,'schliff',.0035,.0007,0,r*3.1,0,PI/2);
},schatten:[.16]};
MODELLE.dilato={baue:s=>{
  drehteil(s,'laborglas',[[.0001,0],[.016,0],[.022,.006],[.024,.017],[.024,.024],[.021,.031],[.014,.037],[.007,.04],[.007,.05]],0,0,0);
  s.zyl('anthrazit',.0065,.014,0,.049,0,{r2:.005}).zyl('laborglas',.0038,.12,0,.116,0,{n:24}).zyl('schliff',.001,.12,0,.116,0);
  bild(s,'glasSkala',.009,.12,0,.116,.0039);ring(s,'schliff',.016,.001,0,.001,0,PI/2);
},schatten:[.15]};
MODELLE.aluschatz={baue:koffer,blick:.58,stufen:['schließen','öffnen']};
MODELLE.millikankiste={baue:millikan};
MODELLE.magdeventil={baue:s=>halbkugel(s,true),schatten:[.1]};
MODELLE.magdegriff={baue:s=>halbkugel(s,false),schatten:[.1]};
