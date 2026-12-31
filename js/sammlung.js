// A313 · Einzelgeräte und gemeinsam entnehmbare Kästen der Sammlung.
// Außenmaße in m, +z zur Tür. Kleine Serien mit gleichem Inhalt teilen die Bauanleitung.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { H,R,radien,kugelsatz } from './modellgas.js';
import { bild,kugel,drehteil,ring,quer,tief,seiten,reihe } from './nachbau.js';
import { neueMaterialien } from './material.js';
import { front,buchse } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import './vorbereitung.js';
import './hm205.js';
import './waermegeraete.js';
import { becher,erlenmeyer,stehkolben,standflasche,fusszylinder,messzylinder,glastrichter,reagenzglas } from './glaswaren.js';

const {PI,sin,cos,min}=Math,flach=-PI/2;
const M=(id,baue,blick=.44)=>MODELLE['sam'+id]={baue,blick,schatten:[.4]};
const etikett=(t,f='#f7f4e3',c='#172234')=>front(400,96,f,[[t,200,49,Math.min(66,615/t.length),c]]);
export const ohm=[11,30,42,110,230,320,1000,4200];
neueMaterialien({
  samHolz:{color:'#bb8044',roughness:.64},samKork:{color:'#d7aa74'},samKarton:{color:'#b88d5a'},
  samKante:{color:'#afc8c8',roughness:.14,transparent:true,opacity:.59,depthWrite:false},
  samBlech:{color:'#d7d4cb',roughness:.43,metalness:.25},samDunkel:{color:'#363744'},
  samFach:{color:'#23203a'},samBlau:{color:'#304f95'},samKreide:{color:'#ebebdd'},
  samSchild:etikett('LEYBOLD','#171921','#f6f0dc'),samPhy:etikett('PHYWE','#c39661','#171516'),
  samGlasbox:front(360,300,'#254789',[['KÖLSCH',116,64,39,'#fff'],['12   GLÄSER',112,110,28,'#edf5ff']],g=>{
    g.fillStyle='#efeef4';g.fillRect(85,184,184,85);g.fillStyle='#1f2231';
    for(let i=0;i<42;i++)g.fillRect(93+4*i,189,i%5?2:3,68);
  }),
  ...Object.fromEntries(ohm.map((v,i)=>['samOhm'+i,etikett(v+' Ω',i===1?'#bd3729':'#264a83','#fff')])),
  ...Object.fromEntries(['10 mV','1 mV','kV','Ω','°C','1 A'].map((u,i)=>['samSkala'+i,front(440,260,'#f8f6e8',[[u,220,162,43]],g=>{
    g.save();g.translate(220,264);
    for(let j=0;j<=50;j++){
      g.save();g.rotate((j-25)*.033);g.fillRect(-1,-198,2,j%5?10:21);
      if(!(j%10)){g.font='19px Arial';g.textAlign='center';g.fillText(j/5,0,-207);}g.restore();
    }
    g.restore();
  })])),
});
MODELLE.samScope=MODELLE.hm205;

function wanne(s,b,t,h,m='samFach',label=true){
  s.kasten(m,b,.005,t,0,.0025,0);
  for(const a of seiten)s.kasten(m,b,h,.005,0,h/2,a*(t-.005)/2)
    .kasten(m,.005,h,t-.01,a*(b-.005)/2,h/2,0)
    .kasten(m,b+.004,.007,.008,0,h-.004,a*t/2);
  if(label){
    const l=Math.min(.088,b*.74);
    s.kasten('samBlau',l,.046,.001,0,h*.54,t/2+.001).kasten('papier',l-.007,.038,.001,0,h*.54,t/2+.002);
    for(let i=0;i<2;i++)s.kasten('alu',l*(.41+i*.24),.0014,.001,0,h*.54-.005+i*.01,t/2+.003);
  }
}
function birne(s,x,y,z,r){
  s.zyl('aqMessing',r*.56,r,x,y+r*.5,z).zyl('schwarz',r*.66,.005,x,y+.0025,z);
  for(let i=0;i<4;i++)s.zyl('metall',r*.59,.0012,x,y+r*(.29+i*.17),z);
  s.zyl('vorGlas',r*.51,r,x,y+1.44*r,z);
  kugel(s,'vorGlas',r,x,y+2.42*r,z,18);
  for(const a of seiten)s.zyl('metall',.0007,r*1.41,x+a*r*.23,y+r*1.64,z);
  s.kasten('kupfer',r*.46,.001,.001,x,y+2.34*r,z);
}
// Schiebewiderstand i, Achse längs z. laeufer(s): der Schieber allein, er gleitet von z = −LAUF bis +LAUF
export const LAUF=.118;
export const laeufer=s=>s.kasten('aqMessing',.02,.04,.026,0,.144,0).kasten('schwarz',.026,.018,.036,0,.17,0).kasten('rot',.019,.003,.025,0,.18,0);
export function schiebewiderstand(s,i){
  const z=.178,m=i===6?'hammergrau':i===1?'vorAlu':'samBlech';
  for(const a of seiten){
    s.kasten(m,.096,.151,.006,0,.0755,a*z).kasten(m,.04,.05,.006,0,.162,a*z);
    for(const k of seiten)s.kasten(m,.051,.035,.006,.02*k,.155,a*z,0,0,k*.81);
    for(const k of seiten)for(let j=0;j<6;j++)
      s.zyl('anthrazit',.0043,.0009,k*.039,.018+.022*j,a*(z+.0033),tief);
    for(const y of [.086,.115])s.kasten('anthrazit',.028,.012,.001,0,y,a*(z+.0033));
    s.zyl('rot',.007,.019,0,.174,a*(z+.01),tief).zyl('schwarz',.003,.021,0,.174,a*(z+.01),tief);
    for(const k of seiten)s.zyl('schwarz',.007,.02,k*.026,.02,a*(z+.01),tief);
  }
  s.zyl('anthrazit',.043,z*2,0,.081,0,{...tief,n:28});
  for(let j=-38;j<=38;j++)s.zyl(i%3?'metall':'vorAlu',.044,.0021,0,.081,j*.0045,{...tief,n:16});
  s.kasten('chrom',.012,.011,2*z,0,.156,0);
  bild(s,'samOhm'+i,.073,.018,0,.14,z+.0039);
}
for(const i of reihe(8))M('R'+i,s=>{schiebewiderstand(s,i);const alt=s.basis.clone();s.basis.multiply(new THREE.Matrix4().makeTranslation(0,0,LAUF-.032*i));laeufer(s);s.basis.copy(alt);});
M('Glimm',s=>{
  s.kasten('samHolz',.164,.011,.115,0,.006,0);
  for(const a of seiten){
    s.zyl('chrom',.007,.003,.061*a,.013,0).zyl('rot',.0048,.023,.061*a,.025,0)
      .zyl('schwarz',.002,.0008,.061*a,.0366,0).zyl('metall',.0006,.012,.0018*a,.03,0);
    s.kasten('schwarz',.019,.001,.014,.06*a,.0005,0);
  }
  s.zyl('schwarz',.018,.006,0,.0145,0).zyl('schwarz',.011,.008,0,.021,0)
    .zyl('chrom',.006,.005,0,.026,0).zyl('vorGlas',.006,.011,0,.033,0);
  kugel(s,'vorGlas',.006,0,.038,0,18);
  bild(s,'samSchild',.042,.011,0,.012,.037,flach);
},.24);
M('Birnen',s=>{
  wanne(s,.287,.114,.032,'hellgrau',false);
  for(let i=0;i<5;i++)birne(s,-.111+i*.052,.005,0,[.01,.012,.014,.02,.031][i]);
  for(let i=0;i<3;i++)ring(s,'gruen',.022,.001,-.08+i*.043,.025,-.03);
});
M('Draht',s=>{
  s.kasten('steCreme',1.012,.014,.092,0,.007,0);
  for(let i=0;i<5;i++){
    const z=(i-2)*.016;
    s.zyl(['kupfer','chrom','aqMessing','metall','kupfer'][i],.00065+i*.0001,.965,0,.02,z,quer);
    for(const a of seiten)s.zyl('metall',.005,.014,a*.482,.021,z).zyl('schwarz',.002,.001,a*.482,.028,z);
  }
});
M('Holz',s=>{
  for(let i=0;i<4;i++)s.kasten(i%2?'samHolz':'samKork',.871-i*.018,.014,.106,0,.0075+i*.015,.005*sin(i));
});
M('Zelle',s=>{
  s.kasten('samKante',.122,.005,.046,0,.0025,0);
  for(const a of seiten)s.kasten('vorGlas',.10,.10,.003,0,.055,a*.0065)
    .kasten('samKante',.003,.10,.01,a*.0485,.055,0).kasten('samKante',.10,.001,.003,0,.105,a*.0065);
},.22);
M('Einsaetze',s=>{
  wanne(s,.322,.32,.125,'samKarton',false);
  for(const a of seiten)s.kasten('samKarton',.115,.004,.31,.16*a,.181,0,0,0,1.52*a);
  bild(s,'samPhy',.117,.031,0,.062,.1607,0,0,PI/2);
  for(const [i,m] of ['chrom','kupfer','vorAlu','metall','alu','hammergrau'].entries()){
    for(const a of seiten){
      const x=-.121+.041*i+.006*a,t=i===5?.073:.113;
      s.kasten(m,.009,.002,t,x,.0065,-.06).kasten(m,.009,.015,.002,x,.014,-.06-t/2);
    }
  }
  for(const a of seiten){
    s.zyl('anthrazit',.003,.106,0,.009,.039+a*.008,quer);
    s.rohr('chrom',[[-.116,.01,.095+.02*a],[.005,.01,.095+.02*a],[.009,.01,.093+.02*a],[.009,.06,.093+.02*a]],.002);
  }
});
M('Koelsch',s=>{s.kasten('samBlau',.166,.153,.242,0,.0765,0);bild(s,'samGlasbox',.163,.15,0,.0765,.1214);});
M('Gas',s=>{
  // Leybold 376 01, waagerecht im offenen Kasten
  wanne(s,.275,.461,.081,'samBlau',false);
  for(const z of [-.141,.138])s.kasten('samKork',.24,.024,.027,0,.017,z);
  s.zyl('vorGlas',R,H,0,.062,0,{...tief,n:32}).zyl('hammergrau',.043,.021,0,.062,.21,tief)
    .zyl('metall',.03,.005,0,.062,.222,tief).zyl('steCreme',.033,.01,0,.062,-.204,tief);
  for(const a of seiten)s.zyl(a<0?'rot':'blau',.005,.012,.034*a,.062,.224,tief);
  for(const [i,art] of kugelsatz.entries()){
    // Dieselben Kugeln wie im Versuch, unten auf der gekrümmten Glaswand.
    const winkel=((i%4)-1.5)*.33+.025*sin(i),r=radien[art];
    kugel(s,['samKante','gelb','blau'][art],r,(R-r)*sin(winkel),.062-(R-r)*cos(winkel),.172-.0127*Math.floor(i/4)+.001*cos(i),8);
  }
  for(const a of seiten)s.zyl('chrom',.008,.356,a*.077,.038,0,tief);
},.62);
M('Bock',s=>{
  s.kasten('samHolz',.194,.036,.257,0,.041,0);
  for(const a of seiten)s.kasten('samHolz',.038,.023,.255,.073*a,.0115,0);
});
M('Loetkolben',s=>{
  s.kasten('papier',.153,.005,.243,0,.0025,0).zyl('vorAlu',.018,.116,0,.024,0,tief)
    .zyl('chrom',.005,.104,0,.024,.11,tief).zyl('metall',.003,.03,0,.024,.174,tief);
  for(let j=0;j<4;j++)ring(s,'hellgrau',.049,.003,0,.048+j*.006,-.022,flach);
});
for(let i=0;i<6;i++)M('Skala'+i,s=>{
  const platte=i===3||i===4,b=i===2?.124:.19,h=b*.64,t=platte?.012:.108;
  s.kasten(platte?'steCreme':i===5?'samHolz':'anthrazit',b,h,t,0,h/2,0);
  bild(s,'samSkala'+i,b-.008,h-.008,0,h/2,t/2+.0005);
  if(!platte){
    s.kasten('schwarz',.002,h*.68,.001,.014,h*.35,t/2+.0015,0,0,-.35);
    for(const a of seiten)buchse(s,a===1?'rot':'schwarz',a*b*.34,h*.09,t/2+.002);
  }else for(const a of seiten)s.kasten('steCreme',.026,.012,.062,a*b*.38,.006,0);
});

// Gläser in den Kästen, siehe glaswaren.js
function glas(s,x,y,z,r,h,typ='Becher'){
  if(typ==='Kolben')stehkolben(s,x,y,z,r,h);
  else if(typ==='Erlenmeyer')erlenmeyer(s,x,y,z,r,min(h,r*2.7)*(1+.12*sin(x*90+z*50)),r>.026?.4:.5);
  else if(typ==='Trichter')glastrichter(s,x,y,z,r,h);
  else if(typ==='Messzylinder')messzylinder(s,x,y,z,r,h,500,24);
  else becher(s,x,y,z,r,h);
}
function schlaeuche(s,x,y,z,r,m){
  for(let i=0;i<4;i++)ring(s,m,r-i*.002,.0049,x,y+.01*i,z,flach+.045*i);
  s.rohr(m,[[x+r,y+.03,z],[x+r,y+.04,z+r*.56],[x+r*.62,y+.056,z+r],[x-r*.72,y+.065,z+r*1.28]],.005);
}
function Inhalt(s,typ,b,h,t){
  const n=Math.max(2,Math.floor(b/.055));
  if(typ==='Kabel'||typ==='Schlauch'){
    for(let i=0;i<2;i++)schlaeuche(s,0,.013,(i-.5)*t*.42,Math.min(b*.39,t*.15),typ==='Kabel'?['steCreme','schwarz'][i]:['hellgrau','rot'][i]);
  }else if(['Becher','Messzylinder','Kolben','Erlenmeyer','Trichter','Glas','Birne'].includes(typ)){
    const r=Math.min((b-.016)/(2*n),t/10)*.94;
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const x=(i-(n-1)/2)*(r*2.08),z=(j-1.5)*t*.219;
      if(typ==='Birne')birne(s,x,.005,z,r*.87);
      else glas(s,x,.005,z,typ==='Messzylinder'?r*.57:r,typ==='Messzylinder'?.168:h*(1.11+.18*sin(i+j))+r,typ);
    }
  }else if(['Stab','Rohr','Bügel','Thermometer','Stifte','Werkzeug','Röhrchen'].includes(typ)){
    const m=typ==='Rohr'||typ==='Röhrchen'?'samKante':typ==='Stifte'?'samKork':'chrom';
    for(let j=0;j<12;j++){
      const x=(j%6-2.5)*b*.14,y=.014+Math.floor(j/6)*.017,z=.008*sin(j);
      if(typ==='Bügel')s.rohr('metall',[[x,y,-.13],[x,y,.08],[x+.009,y,.1],[x+.011,y,.08],[x+.011,y,-.13]],.0019);
      else if(typ==='Röhrchen')reagenzglas(s,.004*sin(j*3),.016+(j%3===1?.019:0),(j-5.5)*.021,.0088,b*.84);
      else if(typ==='Rohr')s.zyl('glKlar',.0058,t*.85,x,y,z,{...tief,offen:true,n:18}).zyl('glRand',.006,.0014,x,y,z+t*.425,{...tief,n:18});
      else{
        s.zyl(m,.0058,t*.85,x,y,z,tief);
        if(typ==='Thermometer')s.zyl('rot',.0012,t*.72,x,y+.006,z,tief);
        if(typ==='Werkzeug')ring(s,'metall',.011,.003,x,y,z+t*.42,flach);
      }
    }
  }else if(typ==='Karten'||typ==='Platten'||typ==='Farben'){
    for(let j=0;j<5;j++)s.kasten(typ==='Platten'?'alu':typ==='Karten'?'samKork':['rot','gelb','gruen','blau','gelb'][j],
      b*.84,.007,t*.55,0,.009+.008*j,(j-2)*.018,0,.02*j,0);
  }else{
    const kork=typ==='Kork',ringform=typ==='Ring',kunst=typ==='Stopfen';
    for(let j=0;j<5;j++)for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*.049,z=(j-2)*t*.17,y=.005;
      if(ringform){
        for(let l=0;l<3;l++)ring(s,'schwarz',.017,.003,x,y+.003+.006*l,z,flach);
      }else if(kork||kunst){
        const r=.017+.003*cos(i+j);
        s.zyl(kork?'samKork':'samDunkel',r,.037,x,y+.0185,z,{r2:.84*r,n:12});
        if(kunst)s.zyl('schwarz',.004,.0005,x,y+.0372,z);
      }else{
        const f=typ==='Muffe'?'hammergrau':typ==='Fassung'?'steCreme':typ==='Klemme'?'vorPetrol':'vorAlu';
        s.kasten(f,.032,.02,.034,x,y+.01,z).zyl('schwarz',.01,.012,x,y+.023,z);
        s.zyl('chrom',.004,.015,x,y+.035,z).zyl('schwarz',.004,.026,x,y+.044,z,quer);
      }
    }
  }
}
const typen=['Kabel','Schlauch','Becher','Messzylinder','Kolben','Erlenmeyer','Trichter','Glas','Birne','Stab','Rohr','Bügel','Thermometer','Stifte','Werkzeug','Röhrchen','Karten','Platten','Farben','Kork','Ring','Stopfen','Muffe','Fassung','Klemme','Teile'];
for(const typ of typen){
  const gross=['Schlauch','Messzylinder','Kolben','Erlenmeyer','Werkzeug'].includes(typ);
  const b=gross?.236:.169,h=gross?.096:.069,t=.31;
  M(typ,s=>{
    const blau=['Kabel','Birne','Fassung','Farben','Karten','Klemme','Muffe'].includes(typ);
    wanne(s,b,t,h,blau?'steWanne':typ==='Werkzeug'||typ==='Platten'?'hellgrau':'samFach',!blau);
    Inhalt(s,typ,b,h,t);
  });
}
M('Stablang',s=>{
  wanne(s,.512,.242,.062);
  for(let i=0;i<11;i++)s.zyl(i%3?'aqMessing':'chrom',.005,.486,0,.013,i*.019-.095,quer);
});
M('Induktion',s=>{
  wanne(s,.184,.314,.087,'hellgrau');
  for(const a of seiten){
    s.zyl('anthrazit',.031,.083,a*.04,.043,.074,tief);
    for(let i=0;i<18;i++)s.zyl('kupfer',.034,.003,a*.04,.043,.044+.0034*i,tief);
    s.kasten(a>0?'rot':'gruen',.067,.024,.021,a*.034,.02,-.058);
  }
  for(let i=0;i<3;i++)ring(s,'schwarz',.057,.002,0,.048+i*.005,-.065,flach);
});
M('Stapel',s=>{
  for(let i=0;i<3;i++)lage(s,[0,i*.084,0],[],q=>wanne(q,.287,.355,.081,'hammergrau',false));
  lage(s,[0,.168,0],[],q=>Inhalt(q,'Platten',.287,.081,.355));
});
for(const [id,m] of [['Dreifuss','anthrazit'],['Gestell','vorAlu']])M(id,s=>{
  ring(s,m,.074,.006,0,.219,0,flach);
  s.zyl('hammergrau',.04,.011,0,.0055,0).zyl('aqMessing',.013,.028,0,.021,0)
    .zyl('chrom',.009,.092,0,.078,0).zyl('schwarz',.007,.001,0,.124,0)
    .zyl('aqMessing',.005,.047,0,.018,.024,tief);
  s.rohr('rot',[[0,.018,.047],[.012,.013,.075],[.061,.014,.077],[.072,.009,.038],[.053,.009,-.062]],.005);
  for(let i=0;i<3;i++){
    const a=PI*i*2/3;
    s.rohr(m,[[.09*sin(a),.004,.09*cos(a)],[.075*sin(a),.2,.075*cos(a)],[.074*sin(a),.22,.074*cos(a)]],.0042);
  }
});
M('Brenner',s=>{
  s.zyl('samBlau',.052,.102,0,.051,0).zyl('chrom',.052,.016,0,.11,0,{r2:.022})
    .zyl('metall',.015,.092,0,.16,0).zyl('schwarz',.012,.002,0,.207,0)
    .zyl('schwarz',.008,.062,.025,.129,0,quer);
  bild(s,'samSchild',.055,.014,0,.065,.0523);
});
M('Netze',s=>{
  for(let i=0;i<7;i++)s.kasten('vorAlu',.265,.004,.26,0,.003+i*.007,0,0,.022*i,0);
  for(let j=-22;j<=22;j++)for(const a of [0,1])s.kasten('metall',.254,.001,.001,j*.0056*a,.047,j*.0056*(1-a),0,PI/2*a,0);
  s.zyl('samKreide',.073,.003,0,.049,0);
});
M('Tuch',s=>{for(let i=0;i<4;i++)s.kasten('samKreide',.152,.008,.204,.004*sin(i),.004+i*.008,0,0,.03*i,0);});
for(const [id,m] of [['Topf','rot'],['Metall','chrom'],['Dose','vorAlu']])M(id,s=>{
  const h=id==='Topf'?.103:id==='Metall'?.178:.119;
  s.zyl(m,.072,h,0,h/2,0,{n:32}).zyl('chrom',.069,.006,0,h,0).zyl('samKreide',.064,.003,0,h+.004,0);
  ring(s,'metall',.071,.003,0,h,0,flach);
  if(id==='Topf'||id==='Metall'){
    s.zyl(m,.074,.008,0,h+.009,0).zyl('schwarz',.014,.018,0,h+.021,0);
    for(const a of seiten)s.kasten('schwarz',.033,.013,.046,a*.083,h*.71,0);
  }else for(const a of seiten)s.zyl(a>0?'rot':'schwarz',.005,.028,a*.021,h+.018,0);
});
M('Tauchsieder',s=>{
  for(let i=0;i<7;i++)ring(s,'chrom',.025,.003,0,.03,i*.007);
  s.zyl('samKreide',.017,.114,0,.034,-.058,tief).zyl('rot',.018,.04,0,.034,-.101,tief);
  schlaeuche(s,.015,.006,0,.074,'steCreme');
});
M('Flasche',s=>{standflasche(s,0,0,0,.069,.27,{m:'glGruen'});s.dazu('glSchild',new THREE.CylinderGeometry(.0694,.0694,.016,14,1,true,.35,.42),0,.05,0);});
M('Klein',s=>standflasche(s,0,0,0,.034,.112,{hals:.42}));
M('Kleinkork',s=>standflasche(s,0,0,0,.032,.122,{hals:.5,stopfen:'kork'}));
M('Rund',s=>{stehkolben(s,0,0,0,.043,.132);s.zyl('glRand',.006,.012,.012,.036,.041,{...tief,n:18}).zyl('rot',.0052,.004,.012,.036,.047,{...tief,n:18});});
M('Zylinder',s=>fusszylinder(s,0,0,0,.043,.31));
M('Zylinderhoch',s=>fusszylinder(s,0,0,0,.032,.385));
M('Messglas',s=>messzylinder(s,0,0,0,.031,.4));
M('Messglasklein',s=>messzylinder(s,0,0,0,.024,.33,500));
M('Barometer',s=>{
  s.zyl('aqMessing',.066,.04,0,.066,0,tief).zyl('papier',.06,.002,0,.066,.021,tief);
  for(let j=0;j<36;j++)s.kasten('schwarz',.001,.008,.001,.053*sin(j*PI/18),.053*cos(j*PI/18)+.066,.0225,0,0,-j*PI/18);
  s.kasten('schwarz',.003,.061,.001,-.012,.088,.024,0,0,.48);
});
M('Zeiger',s=>{
  s.zyl('metall',.048,.009,0,.005,0).zyl('chrom',.004,.192,0,.103,0)
    .kasten('aqMessing',.016,.031,.013,0,.15,0).kasten('metall',.144,.003,.003,0,.15,0);
  ring(s,'aqMessing',.015,.0018,0,.193,0);
});
M('Skalenrinne',s=>{
  s.kasten('vorAlu',.426,.023,.09,0,.0115,0).kasten('samKreide',.416,.034,.008,0,.036,0);
  for(let i=-40;i<=40;i++)s.kasten('schwarz',.001,i%5?.009:.019,.001,i*.005,.035,.0046);
  s.zyl('rot',.004,.414,0,.044,.011,quer);
});
M('Rohrglas',s=>s.zyl('samKreide',.032,.176,0,.088,0).zyl('samKante',.006,.097,0,.217,0)
  .zyl('samKork',.033,.008,0,.174,0));
for(const [id,m] of [['Weiss','samKreide'],['Rot','rot'],['Bunt','samBlau']])M(id,s=>{
  s.kasten(m,.148,.072,.126,0,.036,0).kasten(m,.151,.02,.131,0,.073,0);
  if(id==='Bunt')for(let i=0;i<5;i++)s.kasten(['gelb','rot','blau','gruen','gelb'][i],.02,.04,.001,(i-2)*.025,.03,.064);
});
