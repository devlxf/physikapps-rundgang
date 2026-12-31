// Schrank 5 in A316. Die Modelle werden im Fach, in der Hand und auf der Bank verwendet.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild, schrift, reihe, seiten, ring, quer, tief, drehteil } from './nachbau.js';
import { front } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { einlage } from './elektrostatik.js';
import { rundkasten } from './moebel.js';
import { lampe } from './hallwachs.js';

const { PI, sin, cos } = Math, hell = '#f6f7f3';
const M = (id, baue, blick = .65) => MODELLE[id] = { baue, blick, schatten: [.4] };
const etikett = (text, farbe = '#214b80') => front(600,110,farbe,[[text,300,55,50,hell,700]]);
neueMaterialien({
  lgred: { color:'#b82c33' }, lggruen: { color:'#049260' }, lgelox: { color:'#23242c',roughness:.43 },
  lgkarton: { color:'#c3a078',roughness:1 }, lgfolie: { color:'#edbf77',transparent:true,opacity:.46,side:THREE.DoubleSide },
  lglinse: { color:'#addef7',transparent:true,opacity:.53,roughness:.13,side:THREE.DoubleSide },
  lghsp: { color:'#222b4e' }, lggelb: { color:'#f3ce46' },
  lgwarn: front(420,220,'#fde231',[['LASER',210,48,54],['532 nm',210,119,40],['KLASSE 2',210,181,31]]),
  lgrot: front(420,220,'#fde231',[['LASER',210,58,56],['ROT',210,149,47]]),
  lglineal: front(3800,100,'#e1e2d7',[],g=>{
    for(let i=0;i<950;i++){
      g.fillStyle='#182842';g.fillRect(i*4,0,1.8,i%10?i%5?18:32:45);
      if(i && !(i%50))schrift(g,i,i*4,72,35);
    }
  }),
  loptbank: front(3750,98,'#e6e2d4',[],g=>{ for(let i=0;i<=750;i++){g.fillStyle='#202025';g.fillRect(i*5,0,1.7,i%10?i%5?18:32:45); if(i%50===0 && i && i<750) schrift(g,i,i*5,72,37);}}),
  lgzubehoer:etikett('ZUB. LASER','#175731'), lgspektro:etikett('3B SCIENTIFIC'), lgphywe:etikett('PHYWE'),
  lgbau:etikett('Handspektroskop','#252f55'), lgglimmer:etikett('Glimmer 471 07'),
  loptbogen: front(500,700,'#fbf8ed',[['AstroMedia',250,58,44],['Handspektroskop',248,159,36,'#ffdc65'],['400    500    600    700',250,623,24]],g=>{
    g.fillStyle='#1f2c51';g.beginPath();g.moveTo(52,113);g.lineTo(446,113);g.lineTo(320,530);g.lineTo(179,530);g.fill();
    g.fillStyle='#f9cf5b'; for (const v of seiten) { g.save();g.translate(250+v*173,200);g.rotate(.287*v);g.fillRect(-21,0,42,333);g.restore(); }
    for (let i=0;i<=100;i++) g.fillRect(92+i*3.1,560,2,i%5?12:26);
  })
});

export function bank(s) {
  s.kasten('metall',.75,.034,.045,0,.026,0).kasten('anthrazit',.75,.007,.046,0,.027,0);
  for(const v of seiten) s.kasten('metall',.75,.007,.01,0,.046,v*.018).kasten('hammer',.058,.01,.126,v*.335,.005,0);
  bild(s,'loptbank',.75,.019,0,.021,.0234);
}
function fussreiter(s,rohr,marke,seite=1){
  s.dazu('hammer',rundkasten(.052,.055,.086,.002),0,.028,0)
    .kasten('lgdeckel',.05,.053,.001,0,.028,.043)
    .zyl('metall',.004,.016,0,.026,.051,tief)
    .zyl('schwarz',.01,.012,0,.026,.062,{...tief,n:8})
    .zyl('lgelox',.011,rohr,0,.055+rohr/2,0,{n:28})
    .zyl('schwarz',.007,.001,0,.055+rohr,0)
    .zyl('metall',.002,.013,.016*seite,.042+rohr,0,quer)
    .zyl('schwarz',.007,.005,.023*seite,.042+rohr,0,{...quer,n:12});
  if(marke)s.kasten('lgred',.015,.004,.001,0,.041,.044);
}
export function laeufer(s,h=.142){
  const rohr=Math.min(.09,h-.097);
  lage(s,[0,.019],[],q=>fussreiter(q,rohr,h>.16));
  s.zyl('metall',.005,h-.074-rohr,0,(h+.074+rohr)/2,0);
}
M('loptbank',bank);
M('lgreiter',(s,_,o)=>fussreiter(s,o?.rohr||.065,o?.marke,o?.seite));
export function laser(s,rot) {
  const m=rot?'lgred':'lggruen';
  s.dazu(m,rundkasten(.154,.028,.026,.003),0,0,0);
  for(const a of seiten)for(const y of seiten){
    s.zyl('schwarz',.0014,.004,a*.079,y*.01,.01,quer);
    s.kasten('anthrazit',.094,.001,.001,-.021,y*.009,a*.013);
  }
  s.zyl('lgelox',.003,.009,-.052,.014,0).zyl(m,.004,.003,-.052,.019,0);
  for(let i=0;i<4;i++)ring(s,'lgelox',.008,.00075,.083+.002*i,0,0,0,PI/2);
  for(const v of seiten) s.kasten('alu',.007,.029,.027,.077*v,0,0);
  s.zyl('chrom',.008,.012,.086,0,0,quer).zyl('schwarz',.004,.001,.092,0,0,quer)
    .zyl('schwarz',.005,.014,-.086,0,0,quer);
  bild(s,rot?'lgrot':'lgwarn',.044,.023,.049,.0142,0,-PI/2);
  bild(s,rot?'lgrot':'lgwarn',.044,.023,.049,0,.0132);
}
for (const i of [0,1]) M(i?'laserrot':'lasergruen',s=>{
  schale(s,.223,.142,'lgkarton');
  for(const v of seiten)s.kasten('lgkarton',.223,.031,.003,0,.016,.069*v);
  lage(s,[0,.033],[],q=>laser(q,i));
  s.rohr('schwarz',[[-.092,.033,0],[-.107,.023,-.005],[-.11,.005,-.058],[.015,.004,-.055],[.08,.009,-.058],[.07,.03,-.039],[.025,.027,-.042]],.002)
    .kasten('schwarz',.048,.033,.036,.004,.025,-.04);
  for(const v of seiten)s.zyl('chrom',.002,.02,-.029,.025,-.04+v*.009,quer);
});
// Zur Ansicht sind die Öffnungen vergrößert. Die Beugungsrechnung verwendet die aufgedruckten Maße.
export function einsatz(s,typ='Linse',i=0) {
  drehteil(s,'lgelox',[[.009,-.005],[.014,-.005],[.014,.005],[.009,.005],[.009,-.005]],0,0,0,0,0,PI/2,24);
  for(const v of seiten)ring(s,'metall',.0128,.00065,.005*v,0,0,0,PI/2);
  if(typ==='Linse') { s.dazu('lglinse',new THREE.SphereGeometry(.01,22,12).scale(.35,1,1)); return; }
  if(typ==='Lochblende'){
    drehteil(s,'lgelox',[[.0006*(i-10),0],[.009,0],[.009,.001],[.0006*(i-10),.001]],0,0,0,0,0,PI/2,24);
    return;
  }
  if(typ==='Draht'||typ==='Kante'){
    const b=typ==='Draht'? .00036*(i-14) : .009;
    s.kasten('lgelox',.001,.018,b,0,0,typ==='Draht'?0:b/2);return;
  }
  const n=typ==='Gitter'?24:typ==='Einzelspalt'?1:typ==='Dreifachspalt'?3:typ==='Vierfachspalt'?4:2;
  const d=n>4?.00064:i===4?.0054:.0036, b=n>4?.000224:n===1?.00072*(i+2):.0018;
  let von=-.009;
  for(let j=0;j<=n;j++){
    const bis=j<n?(j-(n-1)/2)*d-b/2:.009;
    s.kasten('hammer',.001,.018,bis-von,0,0,(von+bis)/2);von=bis+b;
  }
}
M('lgeinsatz',(s,_,o)=>lage(s,[0,.014],[],q=>einsatz(q,o.typ,o.i)));
export function rahmen(s) {
  for(const v of seiten)for(const y of seiten)s.zyl('alu',.0017,.011,0,y*.018,v*.018,quer);
  for(const v of seiten)s.kasten('lgelox',.007,.012,.007,0,0,.014*v);
  for(const v of seiten)s.kasten('lgelox',.008,.042,.007,0,0,.018*v).kasten('lgelox',.008,.007,.03,0,.018*v,0);
}
M('lgrahmen',s=>lage(s,[0,.022],[],rahmen));
export function bestueckeLaser(app,k) {
  k.n='Holzeinsatz · Laseroptik'; k.modell='wespaltkasten'; k.u=['laserbank'];
  const teile = [
    ['Einzelspalt','0,2 mm'],['Einzelspalt','0,3 mm'],['Einzelspalt','0,4 mm'],
    ['Doppelspalt','0,25/0,5 mm'],['Doppelspalt','0,25/0,75 mm'],['Dreifachspalt','0,25/0,5 mm'],['Vierfachspalt','0,25/0,5 mm'],
    ['Gitter','100 Striche/cm'], ['Linse','f = 20 mm'],['Linse','f = 100 mm'],['Linse','f = 150 mm'],
    ['Lochblende','0,2 mm'],['Lochblende','0,3 mm'],['Lochblende','1 mm'],['Kante',''],['Draht','0,1 mm'],['Draht','0,2 mm'],['Draht','0,3 mm']
  ];
  teile.forEach(([typ,mass],i)=>{
    const t=einlage(app,k,(typ+' '+mass).trim(),'lgeinsatz',{typ,i});
    t.u=[typ==='Linse'?'abbildung':typ==='Gitter'?'gitterlicht':typ==='Einzelspalt'?'einzellicht':'laserbank'];
  });
  for(let i=0;i<3;i++)einlage(app,k,'Blendenhalter '+(i+1),'lgrahmen',{i}).u=['laserbank'];
  k.extra={inhalt:k.inhalt};return k;
}
M('wespaltkasten',(s,_,o)=>{
  s.kasten('klotz',.36,.009,.16,0,.0045,0);
  for(const i of reihe(10))s.kasten('klotz',.005,.023,.156,(i-4.5)*.039,.02,0);
  for(const z of [-.013,.028,.074])s.kasten('klotz',.357,.015,.008,0,.016,z);
  bild(s,'lgzubehoer',.105,.019,0,.014,.0802);
  for(const t of o.inhalt) if(!t.fort&&!t.draussen){
    const i=t.extra.i, h=t.modell==='lgrahmen';
    lage(s,[h?(i*3-3)*.039:(i%9-4)*.039,.009,h?-.047:i<9?.051:.008],[0,h?PI/2:0],q=>MODELLE[t.modell].baue(q,0,t.extra));
  }
},1.26);
export function halogen(s) { // Austritt in +x, optische Achse 109 mm über der Gehäuseunterkante
  s.kasten('lgelox',.22,.16,.098,0,.08,0).kasten('alu',.214,.099,.1,-.002,.107,0);
  for(const v of seiten) for(const i of reihe(13))s.kasten('lgelox',.202,.0038,.001,0,.065+.0068*i,v*.0505);
  for(const x of [-.04,.04])s.kasten('alu',.004,.096,.103,x,.107,0);
  s.zyl('alu',.026,.046,.128,.109,0,{...quer,n:32}).zyl('lgelox',.027,.01,.153,.109,0,{...quer,n:32}).zyl('lglinse',.022,.003,.158,.109,0,{...quer,n:32});
  s.kasten('hellgrau',.068,.015,.018,.02,.036,.054);bild(s,'lgphywe',.04,.007,-.073,.025,.0495);
}
M('lghalogen',s=>lage(s,[],[0,-PI/2],halogen));
// PHYWE 08143.00, Lichtaustritt +x. Vom Dreifuß bis zur optischen Achse 180 mm.
// CS 150 W hinter dem Abblendrohr, abklappbare Seitenwand mit Verschluss und Scharnieren.
neueMaterialien({
  lgdeckel:{color:'#a9b0ba',roughness:.39,metalness:.31},
  lgfenster:front(360,360,'#161c20',[],g=>{
    const f=g.createRadialGradient(112,84,12,168,181,173);
    for(const [a,c] of [[0,'#96acbd'],[.47,'#465767'],[.75,'#34414e'],[.93,'#728598'],[1,'#0e1114']])f.addColorStop(a,c);
    g.fillStyle=f;g.fillRect(0,0,360,360);
    g.strokeStyle='#e3f7ff94';g.lineWidth=7;g.beginPath();g.arc(175,175,134,3.8,4.73);g.stroke();
    g.fillStyle='#eeeedd85';g.beginPath();g.ellipse(231,244,27,73,-.84,0,Math.PI*2);g.fill();
  }),
  lgfachlaser:front(650,108,'#eae6d9',[['L a s e r',325,54,67]]),
  lguss:{color:'#707c76',roughness:.65,metalness:.22},
  lgglas:{color:'#d2e8fa',transparent:true,opacity:.49,roughness:.04},
  lgschild:front(310,540,'#f4f2e9',[['PHYWE',155,64,50],['CS 150 W',155,129,36],['Hg',155,456,60]],g=>{
    g.fillStyle='#414648';for(let i=0;i<8;i++)g.fillRect(40,185+i*26,i%3?186:224,5);
  }),
  lgputz:front(490,540,'#a5e5f6',[['Brillen-',196,197,67,'#fff'],['Putztücher',196,269,64,'#fff']],g=>{
    g.fillStyle='#1c4484';g.fillRect(14,101,371,216);g.fillStyle='#ecba35';g.fillRect(385,101,90,305);
  })
});
export function phyweHg(s,achse=.18,offen=false) {
  const y=achse;
  for(let i=0;i<3;i++)lage(s,[],[0,2*PI*i/3+.21],q=>{
    q.kasten('lguss',.105,.019,.027,.049,.021,0).zyl('lguss',.016,.031,.096,.016,0)
      .zyl('schwarz',.012,.003,.096,.002,0).zyl('metall',.006,.013,.096,.037,0);
  });
  s.zyl('lguss',.024,.048,0,.028,0).zyl('chrom',.007,y-.104,0,(y-.104)/2,0)
    .zyl('metall',.004,.047,0,.035,.038,tief).zyl('schwarz',.009,.008,0,.035,.065,tief);
  for(const a of seiten){
    s.kasten('lgelox',.214,.013,.083,0,y+.105*a,0)
      .kasten('lgelox',.012,.21,.08,a*.102,y,0);
    for(let i=0;i<16;i++)s.kasten('schwarz',.006,.005,.076,(i-7.5)*.012,y+.114*a,0);
    for(const z of seiten)s.kasten('schwarz',.002,.007,.021,.109,y+.085*a,z*.014);
  }
  s.dazu('lgdeckel',rundkasten(.23,.23,.026,.008),0,y,-.052)
    .kasten('schwarz',.068,.183,.068,0,y,0).zyl('alu',.026,.018,0,y-.095,0)
    .zyl('metall',.017,.086,.055,y,0,quer);
  // Führungsschienen des Lampenschlittens und Knopf zum Justieren.
  for(const z of seiten){
    s.kasten('alu',.182,.004,.007,0,y-.09,z*.033);
    for(const i of [-1,1])s.kasten('lgelox',.004,.003,.024,.111,y+i*.088,z*.015);
    s.kasten('lgelox',.004,.14,.006,.119,y,z*.036);
  }
  s.kasten('metall',.114,.012,.074,0,y-.084,0)
    .zyl('chrom',.006,.014,.026,y-.079,.039,tief)
    .zyl('lgelox',.009,.008,.026,y-.079,.048,{...tief,n:14})
    .kasten('anthrazit',.034,.137,.003,0,y,.034)
    .zyl('schwarz',.012,.003,0,y+.016,.036,tief)
    .zyl('schwarz',.012,.003,0,y-.016,.036,tief)
    .kasten('schwarz',.024,.033,.004,0,y,.036)
    .zyl('lgglas',.008,.052,0,y,.038)
    .zyl('papier',.0018,.024,0,y,.038);
  for(const v of seiten){
    s.kasten('alu',.184,.004,.004,0,y+.063*v,-.065);
    s.zyl('chrom',.004,.006,.078*v,y-.09,-.066,tief);
  }
  for(const v of seiten)s.kasten('anthrazit',.013,.003,.074,.112,y+.062*v,0);
  for(let i=-3;i<=3;i++)s.kasten('schwarz',.013,.129,.003,.116,y,.01*i);
  s.zyl('lgelox',.031,.02,.122,y,0,{...quer,n:48})
    .zyl('alu',.027,.007,.132,y,0,{...quer,n:48})
    .dazu('lgfenster',new THREE.CircleGeometry(.024,48),.137,y,0,0,PI/2)
    .dazu('lgglas',new THREE.SphereGeometry(.023,36,22).scale(.32,1,1),.137,y,0);
  ring(s,'lgelox',.025,.002,.138,y,0,0,PI/2);
  s.zyl('lgelox',.004,.009,.126,y-.051,.028,quer);
  s.zyl('chrom',.003,.009,.126,y+.053,-.028,quer);
  for(const v of seiten)s.zyl('chrom',.004,.031,v*.066,y-.111,.046,quer);
  lage(s,[0,y-.112,.05],[offen?PI/2:0],q=>{
    q.dazu('lgdeckel',rundkasten(.23,.23,.026,.008),0,.112,.002);
    for(const v of seiten)q.kasten('alu',.184,.004,.004,0,.112+v*.063,.016);
    q.zyl('chrom',.008,.007,0,.208,.018,tief);
    for(const v of seiten){
      q.kasten('alu',.188,.005,.006,0,.112+v*.083,-.011);
      for(const k of seiten)q.zyl('metall',.004,.004,.087*k,.112+.069*v,-.013,tief);
    }
    bild(q,'lgphywe',.056,.011,0,.184,.016);
  });
}
export function vorschalt(s){
  s.dazu('hammer',rundkasten(.126,.106,.174,.004),0,.058,0).kasten('anthrazit',.119,.097,.003,0,.059,.088)
    .zyl('schwarz',.023,.005,.033,.039,.092,tief).zyl('papier',.021,.014,.033,.039,.1,tief)
    .zyl('schwarz',.012,.005,.033,.081,.092,tief).zyl('rot',.0095,.009,.033,.081,.096,tief)
    .kasten('papier',.023,.035,.009,-.043,.038,.095).kasten('spsweiss',.019,.03,.008,-.043,.038,.101,-.12);
  for(const a of seiten)s.kasten('schwarz',.018,.006,.15,a*.047,.003,0);
  bild(s,'lgschild',.033,.061,-.012,.066,.09);
  s.rohr('papier',[[.033,.039,.102],[.039,.02,.125],[.056,.004,.135],[.08,.004,.09],[.079,.07,-.009],[.025,.123,-.047],[-.044,.116,-.07],[-.064,.042,-.067]],.0026);
}
M('lgphywe3',(s,stufe)=>lage(s,[],[0,-PI/2],q=>phyweHg(q,.18,!!stufe)));
MODELLE.lgphywe3.blick=.33;MODELLE.lgphywe3.blickY=.89;
MODELLE.lgphywe3.stufen=['Seitenwand schließen','Seitenwand öffnen'];
M('lgvorschalt',vorschalt);
export function hg(s) {
  s.zyl('hammer',.062,.018,0,.009,0,{n:28}).zyl('metall',.01,.125,0,.073,0);
  lampe(s,0,.247,0);
}
export function spektrometer(s) {
  s.dazu('lgelox',rundkasten(.162,.091,.178,.009),0,.046,0).dazu('lgred',rundkasten(.16,.089,.014,.004),0,.046,.084);
  for(let i=0;i<3;i++)s.kasten('schwarz',.094,.005,.002,-.02,.054+.011*i,.091);
  s.zyl('lgelox',.015,.008,.055,.06,.094,tief).zyl('chrom',.006,.013,.055,.06,.101,tief)
    .kasten('alu',.002,.014,.013,.081,.026,.008).kasten('schwarz',.003,.009,.01,.081,.026,.008);
  bild(s,'lgspektro',.07,.013,.02,.021,.092);
}
M('lg3b',spektrometer);
M('lglichtleiter',s=>{
  for(let i=0;i<3;i++)ring(s,'lgelox',.078+.005*i,.0024,0,.003,0,PI/2);
  for(const v of seiten)s.zyl('chrom',.005,.045,v*.078,.009,.047,tief);
});
export function glimmer(s) {
  s.kasten('lgfolie',.00024,.103,.148,0,0,0);
  for(const v of seiten)s.kasten('lgelox',.005,.008,.16,0,.054*v,0).kasten('lgelox',.005,.1,.006,0,0,v*.077);
}
M('lgglimmer',s=>{
  lage(s,[0,.004,0],[0,0,PI/2],glimmer);
  s.kasten('lgkarton',.117,.002,.025,0,.002,.095);bild(s,'lgglimmer',.11,.02,0,.0032,.095,-PI/2);
},1.2);
M('loptbogen',s=>{ s.kasten('papier',.21,.002,.297,0,.001,0);bild(s,'loptbogen',.21,.297,0,.0022,0,-PI/2); },1.3);
export function karton(app,k) {
  k.n='Karton · Handspektroskope zum Selberbauen';k.modell='hspkarton'; k.u=['handspektrum'];
  for(const i of reihe(20)){const t=einlage(app,k,'AstroMedia · Kartonbausatz '+(i+1),'loptbogen',{});t.u=k.u;t.gruppe='Kartonbausatz mit Linse und Gitterfilm';}
  k.extra={inhalt:k.inhalt};return k;
}
M('hspkarton',(s,_,o)=>{
  s.kasten('lgkarton',.242,.01,.32,0,.005,0);
  for(const v of seiten)s.kasten('lgkarton',.005,.058,.32,v*.119,.029,0).kasten('lgkarton',.233,.058,.005,0,.029,v*.158);
  bild(s,'lgbau',.19,.035,0,.031,.161);
  o.inhalt.filter(t=>!t.draussen&&!t.fort).forEach((t,i)=>lage(s,[0,.011+i*.0022,0],[0,.015*(i%2)],MODELLE.loptbogen.baue));
},1.15);
export function taschenrohr(s,auszug=0) {
  s.zyl('alu',.0125,.079,0,0,0,{...quer,n:28}).zyl('chrom',.011,.036+auszug,-.04-auszug/2,0,0,quer);
  for(const v of seiten) s.zyl('lgelox',.014,.01,v<0?-.057-auszug:.04,0,0,{...quer,n:24});
}
M('lgtasche',s=>lage(s,[0,.014],[],taschenrohr));
export function kaleido(s) {
  s.zyl('lggruen',.033,.207,0,0,0,{...quer,n:40});
  for(const v of seiten) s.zyl('lggelb',.034,.006,v*.096,0,0,{...quer,n:36});
  for(const i of reihe(12)) {const a=i*PI/6;s.kasten('lggelb',.013,.013,.001,0,.033*sin(a),.033*cos(a),-a,0,PI/4);}
  s.zyl('lghsp',.033,.003,-.104,0,0,quer).zyl('schwarz',.009,.005,-.106,0,0,quer);
}
M('lgkaleido',s=>lage(s,[0,.035],[],kaleido));
M('lgdia',s=>{
  s.kasten('anthrazit',.212,.1,.245,0,.05,0).kasten('schwarz',.095,.035,.23,-.04,.105,0);
  for(const i of reihe(12))s.kasten('metall',.003,.056,.002,-.098+.006*i,.062,.123);
  s.zyl('alu',.029,.07,.032,.052,.144,tief).zyl('lgelox',.03,.024,.032,.052,.174,tief).zyl('lglinse',.025,.004,.032,.052,.186,tief);
});

// Weiteres eindeutig benanntes Zubehör aus dem vorhandenen Fotokatalog 120353.
neueMaterialien({
  lgschale:{color:'#31548c'},
  lgwasch:etikett('Waschmittel'), lgblatt:etikett('Voith-Schneider-Propeller')
});
function schale(s,b,t,m='lgschale'){
  s.kasten(m,b,.004,t,0,.002,0);
  for(const v of seiten)s.kasten(m,.003,.022,t,v*(b-.003)/2,.012,0).kasten(m,b,.022,.003,0,.012,v*(t-.003)/2);
}
M('lgproben',s=>{
  schale(s,.16,.23,'papier');
  s.kasten('papier',.094,.105,.043,0,.057,-.072);
  bild(s,'lgwasch',.088,.017,0,.071,-.05);
  for(const v of seiten){
    ring(s,'lgelox',.028,.002,v*.032,.035,.043);
    s.zyl('lgelox',.026,.002,v*.032,.035,.043,tief).kasten('schwarz',.003,.003,.076,v*.059,.044,.006);
  }
  s.kasten('schwarz',.013,.003,.003,0,.041,.043);
});
export function taschenlampe(s){
  s.zyl('anthrazit',.019,.15,0,0,0,quer).zyl('metall',.026,.027,.077,0,0,quer)
    .zyl('lglinse',.022,.003,.092,0,0,quer).zyl('lgelox',.021,.012,-.075,0,0,quer)
    .kasten('lgred',.014,.004,.009,.038,.019,0);
  for(const i of reihe(8))ring(s,'lgelox',.019,.001,-.059+.008*i,0,0,0,PI/2);
}
M('lgstablicht',s=>lage(s,[0,.027],[],taschenlampe));
M('lgmuffen',s=>{
  for(const v of seiten){
    s.zyl('metall',.005,.265,v*.024,.006,0,tief).kasten('lgelox',.028,.023,.04,v*.024,.016,.018*v)
      .zyl('metall',.003,.021,v*.024,.032,.018*v).zyl('schwarz',.009,.008,v*.024,.044,.018*v);
  }
});
M('lgmessleitung',s=>{
  for(const v of seiten){
    const m=v>0?'rot':'schwarz';
    for(const i of reihe(3))ring(s,m,.053+.005*i,.002,v*.04,.003+(v+1)*.003,0,PI/2);
    s.zyl(m,.005,.037,.062*v,.006,.071,quer).zyl('metall',.002,.021,.033*v,.006,.071,quer);
  }
});
M('lgmotor',s=>{
  s.zyl('metall',.024,.071,0,.025,0,quer).zyl('lgelox',.024,.011,-.038,.025,0,quer)
    .zyl('chrom',.003,.035,.05,.025,0,quer).zyl('lgelox',.009,.01,.056,.025,0,quer);
  for(const v of seiten)s.zyl('messing',.002,.016,-.05,.025,v*.012,quer);
});
M('lgprospekt',s=>{
  s.kasten('papier',.106,.004,.21,0,.002,0).kasten('lgschale',.106,.001,.198,0,.0045,0);
  bild(s,'lgblatt',.104,.022,0,.0055,-.05,-PI/2);
  ring(s,'papier',.036,.001,0,.006,.031,PI/2);
  for(const i of reihe(5))s.kasten('papier',.015,.001,.003,.026*sin(i*.4*PI),.006,.031+.026*cos(i*.4*PI),0,i*.4*PI);
});
M('lgantrieb',s=>{
  for(const v of seiten){
    s.rohr('braun',[[-.122,.008,0],[-.098,.009,.071*v],[-.051,.009,.087*v],[.014,.009,.051*v],[.064,.009,.053*v],[.088,.009,0]],.005);
  }
  s.kasten('lgelox',.046,.028,.067,.095,.014,0).zyl('lgelox',.009,.095,.095,.06,0);
  ring(s,'schwarz',.026,.002,.107,.005,.066,PI/2);
});
M('lgmagnete',s=>{
  schale(s,.187,.134);
  for(const i of reihe(4))for(const v of seiten)s.kasten(v>0?'rot':'lgschale',.063,.014,.021,.0315*v,.012,(i-1.5)*.03);
});
M('lgschlauch',s=>{
  const punkte=[[.132,.014,-.138],[.185,.014,.071],[.116,.014,.158],[-.042,.014,.147],[-.175,.014,.011],[-.159,.014,-.138],[-.082,.014,-.155],[.001,.014,-.054],[.104,.014,-.045],[.132,.014,.042]];
  s.rohr('schwarz',punkte,.011);
  for(const [x,y,z] of [punkte[0],punkte.at(-1)])s.zyl('chrom',.013,.032,x,y,z,tief).zyl('schwarz',.009,.067,x,y,z,tief);
});
M('lgmappe',s=>s.kasten('lgschale',.224,.013,.308,0,.007,0).kasten('papier',.22,.008,.303,.003,.007,0));

// Anordnung des Zubehörs nach den neueren Aufnahmen von A316-5.
M('lgputztuch',s=>{s.kasten('papier',.098,.091,.088,0,.046,0);bild(s,'lgputz',.097,.09,0,.046,.0443);});
M('lgschiene',s=>{
  s.kasten('metall',1.015,.035,.046,0,.021,0).kasten('hammer',1.015,.006,.003,0,.019,.023);
  for(const a of seiten)s.kasten('alu',1.015,.006,.012,0,.04,a*.018);
});
M('lgoptikschale',s=>{
  schale(s,.141,.217,'lggelb');
  for(const a of seiten)for(let i=0;i<3;i++){
    s.zyl('lgelox',.025,.02,.031*a,.017,.066*(i-1));
    s.zyl('lglinse',.021,.009,.031*a,.027,.066*(i-1));
  }
});
M('lgfassung',s=>{
  for(const a of seiten)s.zyl('lgelox',.024,.027,a*.026,.014,0).zyl('lglinse',.02,.005,a*.026,.029,0);
  s.kasten('lgred',.052,.024,.121,-.086,.013,0).kasten('beige',.048,.035,.083,-.086,.028,-.013);
  s.kasten('lgelox',.041,.039,.037,.026,.021,-.078).zyl('chrom',.004,.095,.073,.02,-.078,quer);
});
M('lgersatz',(s,stufe,o)=>{
  schale(s,o.b,.267);s.kasten('lgschale',o.b,.011,.014,0,.012,.135);
  for(const a of seiten)s.kasten('lgschale',.004,.047,.256,a*(o.b/2-.002),.027,-.004);
  if(o.glas){
    s.rohr('papier',[[-.097,.029,-.094],[-.053,.066,-.114],[-.035,.068,.025],[.056,.073,.028],[.089,.042,-.056]],.003);
    s.rohr('lgelox',[[-.092,.033,.08],[.023,.085,-.031],[.091,.066,.087]],.0025);
  }
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.058;
    if(!o.glas && i!==1){
      s.kasten(i===0?'lgkarton':'beige',.069,.043,.045,0,.031,z,0,.15);
      s.kasten('lgred',.055,.002,.006,0,.053,z,0,.15);
    }else{
      s.dazu('lgglas',new THREE.SphereGeometry(.023,22,14).scale(1.78,1,1),-.012,.03,z)
        .zyl('metall',.014,.026,.037,.031,z,quer).zyl('chrom',.002,.058,-.002,.03,z,quer);
    }
  }
});
M('lgkoffer',s=>{
  s.dazu('lgelox',rundkasten(.075,.231,.244,.011),0,.116,0).kasten('schwarz',.004,.226,.244,0,.116,0);
  s.rohr('schwarz',[[0,.211,-.061],[0,.249,-.056],[0,.249,.056],[0,.211,.061]],.009);
});
M('lgablage',s=>{
  schale(s,.229,.264);
  for(const a of seiten)s.kasten('lgschale',.006,.061,.259,a*.111,.032,0);
  s.kasten('lgschale',.223,.059,.006,0,.031,-.129).kasten('lgschale',.222,.01,.01,0,.012,.135);
  for(const a of seiten){
    s.zyl('lgelox',.048,.013,a*.051,.011,.04).zyl('lgglas',.042,.005,a*.051,.02,.04);
    ring(s,'chrom',.043,.0015,a*.051,.022,.04,PI/2);
  }
  s.kasten('anthrazit',.175,.024,.094,0,.017,-.068)
    .kasten('papier',.116,.003,.195,-.031,.057,-.007,.18,-.07,-.43);
});
M('lgglasblock',s=>{
  s.dazu('lglinse',rundkasten(.11,.062,.025,.001),0,.031,0);
  for(const a of seiten)for(const v of seiten){
    s.kasten('lgglas',.0016,.062,.0016,.054*a,.031,.012*v)
      .kasten('lgglas',.109,.0016,.0016,0,.031+a*.03,.012*v);
  }
});
M('lgnewton',s=>{
  s.dazu('labkasten',rundkasten(.242,.084,.193,.003),0,.042,0).kasten('schwarz',.243,.002,.194,0,.058,0)
    .kasten('messing',.022,.025,.004,0,.054,.099);
  ring(s,'messing',.01,.002,0,.047,.104);
  bild(s,'lgringe',.16,.031,0,.0843,.033,-PI/2);
  bild(s,'lgringe',.139,.027,0,.024,.0967);
});
neueMaterialien({lgringe:front(600,110,'#f4eedc',[['Newtonsche Ringe',300,54,55]])});
M('reflektor5',s=>{
  s.dazu('hammer',rundkasten(.118,.133,.188,.007),0,.067,0);
  s.zyl('alu',.051,.012,0,.072,.097,tief).zyl('mvreflektor',.044,.009,0,.072,.103,tief)
    .zyl('spsweiss',.005,.074,0,.072,.111,quer);
  ring(s,'chrom',.048,.003,0,.072,.11);
  s.rohr('schwarz',[[0,.123,-.053],[0,.151,-.049],[0,.151,.052],[0,.123,.052]],.006);
});
