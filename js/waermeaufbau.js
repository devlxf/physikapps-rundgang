// Geräte und bewegliche Teile auf der Labormatte. Eine Gruppe je Versuch.
import { MODELLE } from './modelle.js';
import { bild,seiten,ring,tief,drehteil,kugel } from './nachbau.js';
import { becher,birne,bauch,dewar } from './waermegeraete.js';
import { sps,multimeter,cassyanzeige,energiezaehler,digitalwaage } from './echtgeraete.js';
import { zahl as z,front,leitung as kabel,leiste,netzstecker } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';

const quer=Math.PI/2;
neueMaterialien({
  thProbe:{color:'#efad27',roughness:.27},thDampf:{color:'#e4faff',transparent:true,opacity:.22,depthWrite:false},
  thLuft:front(245,1650,'#faf9ef',[],g=>{
    g.fillStyle='#192832';g.font='bold 54px sans-serif';g.textAlign='right';
    for(let i=0;i<=80;i++){const y=1625-i*20;g.fillRect(0,y,i%5?32:78,4);if(!(i%5))g.fillText(i*2,229,y+17);}
  })
});

export { zuleitung } from './netzanschluss.js';
function station(W,detail){
  const g=W.gruppe(()=>{}),gruppe=(fn,x=0,y=0,z=0,ziel=g)=>W.gruppe(fn,x,y,z,ziel),eben=(geo,m,x=0,y=0,z=0,ziel=g)=>W.eben(geo,m,x,y,z,ziel);
  const teil=(name,...p)=>gruppe(s=>MODELLE[name].baue(s),...p);
  return {W,g,gruppe,eben,teil,detail};
}
// Geräte an der Steckdosenleiste: Liste von [x, z] an der Rückwand
function netz(A,...orte){
  A.gruppe(s=>{
    leiste(s,-.075,-.194,.252);
    orte.forEach(([x,z0],i)=>{
      const u=orte.length<2?-.075:-.145+.14*i;
      kabel(s,'schwarz',[[x,.022,z0],[x,.013,z0-.035]],[[x*.88,.005,-.239],[u+.027,.013,-.254]],netzstecker(s,u,-.194),.0033);
    });
  });
}
// Leitung vom Messgerät zum Thermoelement NiCr-Ni, hinter dem Aufbau entlang
function fuehlerleitung(A,von,p,farbe='schwarz',tief=-.13){
  const [a,b,c]=p;
  A.gruppe(s=>kabel(s,farbe,[von,[von[0],von[1]+.012,von[2]-.022]],[[von[0]*.9+a*.1,.02,tief+.02],[(von[0]+a)/2,.004,tief],[a+.05,b*.5,tief+.04]],[[a+.006,b+.034,c-.012],[a,b,c]],.0016));
}
function thermometer(A,x,y,z0){
  return A.gruppe(s=>s.zyl('thRot',.001,.001,0,.0005,0),x,y,z0);
}
function bad(A,x,y=0,r=.058,h=.15){
  A.gruppe(s=>{becher(s,r,h);s.zyl('thBad',r-.001,h*.72,0,h*.36+.003,0,{n:48});},x,y,0);
}
function messfuehler(A,x,y,z0=0){
  A.gruppe(s=>s.zyl('chrom',.0021,.102,0,-.071,0).zyl('thGrund',.0045,.035,0,-.016,0),x,y,z0);
}
function kalorimeter(W,heiz){
  const x=-.105,u=.11,A=station(W,[x,.129,0,.303,.3,-.24,.32,.1]);
  A.gruppe(s=>dewar(s,heiz?'heiz':'holz',true),x,0,0);
  const mess=heiz?sps(A,.13,-.02,-.12):cassyanzeige(A,'Temperatur ϑ','°C',u,.05,-.25);
  A.gruppe(s=>s.zyl('thBad',.034,.058,x,.063,0,{n:40}));
  const menge=thermometer(A,x-.018,.14,.0052);
  if(heiz){
    netz(A,mess.hinten);
    A.gruppe(s=>{for(const j of seiten){const m=j>0?'rot':'blau',p=[x+j*.013,.142,.014],b=mess.buchse(j);kabel(s,m,b.steck(s,m),[[b[0]-.02,.008,b[2]+.09],[(b[0]+x)/2+.02,.006,.15-j*.012],[x+.075,.03,.1-j*.01],[x+.045+j*.006,.17,.03]],[[p[0]+.003,p[1]+.04,p[2]+.002],[p[0],p[1]+.022,p[2]]],.0021);s.zyl(m,.0045,.024,p[0],p[1]+.01,p[2],{n:18});}});
    A.gruppe(s=>{
      s.rohr('thTeal',[[x-.013,.141,-.014],[x-.013,.161,-.014],[x+.013,.161,-.014],[x+.013,.141,-.014]],.0022);
      for(const j of seiten){
        const p=[[x+j*.013,.128,.014]];
        for(let n=0;n<=100;n++){const a=n*Math.PI/6;p.push([x+j*.013+.006*Math.sin(a),.076+.006*Math.cos(a),.014-n*.00028]);}
        p.push([x+j*.013,.128,-.014]);s.rohr('thMessing',p,.00065,6);
      }
    });
  }else{
    messfuehler(A,x,.172,-.021);fuehlerleitung(A,mess.fuehler,[x,.172,-.021]);
    const proben=['thMessing','thRand','thEdel'].map(m=>A.gruppe(s=>{
      s.zyl(m,.016,.034,0,.017,0,{n:36});ring(s,'chrom',.005,.001,0,.035,0);
    },x,0,.108));
    A.proben=proben;
  }
  A.zeige=(d,p)=>{
    menge.scale.y=3+d.T*.88;
    heiz?mess(p.U,p.an?p.U/2:0):mess(z(d.T,1));
    A.proben?.forEach((q,i)=>{q.visible=p.probe===i;q.position.z=p.lauf?0:.108;q.position.y=p.lauf?.036:0;});
  };
  return A;
}
function daemmung(W){
  const A=station(W,[-.096,.092,0,.31,.24,-.12,.52,.09]);
  const mess=cassyanzeige(A,'Temperatur ϑ','°C',.055,.05,-.05),glas=multimeter(A,'grad',.168,.05,-.12,false,.4);
  A.teil('samDewar',-.19,0,0);
  A.gruppe(s=>s.zyl('thBad',.034,.058,-.19,.063,0,{n:40}));
  bad(A,-.06,0,.031,.104);
  for(const [j,x] of [[-1,-.19],[1,-.06]]){
    messfuehler(A,x,.159);if(j<0)fuehlerleitung(A,mess.fuehler,[x,.159,0],'schwarz',-.15);
  }
  A.gruppe(s=>{const p=[-.06,.159,0];for(const j of seiten){const m=j>0?'rot':'schwarz',b=glas.buchse(j);kabel(s,m,b.steck(s,m),[[b[0]-.01+j*.004,.01,b[2]+.05],[.09,.004,.17+j*.004],[-.01,.03,.12+j*.003],[-.03,.14,.05]],[[p[0]+.004,p[1]+.032,p[2]+.01],[p[0],p[1],p[2]]],.0014);}});
  A.zeige=d=>{mess(z(d.T,1));glas(z(d.glas,1));};
  return A;
}
function stickstoff(W){
  const A=station(W,[0,.19,0,.36,.44,-.15,.18,.1]);
  const mess=digitalwaage(A,0,.04);
  A.gruppe(s=>s.kasten('thEdel',.2,.004,.17,0,.049,0));
  const gefaesse=['dewaralu','dewarkorb'].map(id=>A.teil(id,0,.051,0));
  const dampf=Array.from({length:11},()=>A.gruppe(s=>kugel(s,'thDampf',.01,0,0,0,10)));
  A.zeige=(d,p)=>{
    mess(z(d.m,2));
    gefaesse.forEach((g,j)=>g.visible=j===p.behaelter);
    dampf.forEach((g,j)=>{
      const h=(p.lauf*.045+j*.345)%1;
      g.visible=p.lauf>0;
      g.position.set(.03*Math.sin(j*3+h*4),.051+(p.behaelter?.281:.24)+.083*h,.018*Math.cos(j+3*h));
      g.scale.setScalar((1-h)*1.6);
    });
  };
  return A;
}
function gas(W){
  const x=-.115,A=station(W,[x,.18,0,.256,.269,0,.07,.07]),mess=cassyanzeige(A,'Temperatur ϑ','°C',.12,.05,-.25);
  A.teil('samPlatte',x,0,0);
  bad(A,x,.072,.064,.136);
  messfuehler(A,x+.044,.23);
  fuehlerleitung(A,mess.fuehler,[x+.044,.23,0]);
  const y=.091,r=Math.sqrt(.001/Math.PI);
  A.gruppe(s=>{
    s.zyl('thGlas',r+.002,.161,0,.0805,0,{n:36,offen:true});
    for(const a of seiten)s.zyl('thRand',.001,.16,a*(r+.002),.08,0);
    for(const h of [0,.16])ring(s,'thGrund',r+.002,.0017,0,h,0,quer);
    s.zyl('thGrund',r+.003,.005,0,-.0025,0).zyl('thGrund',r+.008,.01,0,-.01,0);
    bild(s,'thLuft',.0245,.165,.033,.08,.005);
  },x,y,0);
  const kolben=A.gruppe(s=>s.zyl('thRot',r,.004,0,.002,0,{n:36})
    .zyl('thGrund',r,.003,0,.0055,0).zyl('thEdel',.004,.1,0,.057,0)
    .zyl('thTeal',.017,.005,0,.11,0),x,y,0);
  netz(A,[x,-.09]);
  A.zeige=d=>{kolben.position.y=y+d.V*.001;mess(z(d.T,1));};
  return A;
}
function kocher(W){
  const A=station(W,[-.098,.097,0,.28,.258,.25,.23,.1]),mess=energiezaehler(A,.14,-.03,-.2);netz(A,[mess.hinten[0],mess.hinten[2]]);
  A.teil('samKocher',-.11,0,0);
  A.gruppe(s=>{const [a,b,c]=mess.dose;s.zyl('schwarz',.0185,.03,a,b,c-.001,{...tief,n:28,r2:.012});kabel(s,'schwarz',[[-.05,.012,-.02],[-.03,.006,-.01]],[[.01,.0045,.05],[.07,.0045,.09]],[[a-.004,b-.01,c+.05],[a,b,c+.012]],.0034);});
  const fuellung=A.gruppe(s=>s.kasten('thRand',.006,.001,.001,0,.0005,0),-.116,.044,.0802);
  const dampf=Array.from({length:9},()=>A.gruppe(s=>kugel(s,'thDampf',.015,0,0,0,10)));
  A.zeige=(d,p)=>{
    fuellung.scale.y=.068*p.m;fuellung.rotation.x=-.075;mess(z(p.an?p.P/230:0,2),p.an?p.P:0);
    dampf.forEach((g,j)=>{
      const h=(p.lauf*.16+j*.374)%1;
      g.visible=d.T>78;
      g.position.set(-.21-.026*h+.009*Math.sin(j+h*3),.181+.114*h,.015*Math.cos(j+2*h));
      g.scale.setScalar((1-h)*(d.T-78)/13);
    });
  };
  return A;
}
function flaschen(W,dilat){
  const x=dilat?-.098:0,y=dilat?.003:.047;
  const A=station(W,dilat?[x+.004,.106,0,.139,.141,0,.012,.066]:[0,.1,.02,.17,.15,-.14,.35,.07]);
  A.teil(dilat?'samDilatometer':'samPyknometer',x,y,0);
  const inhalt=m=>A.gruppe(s=>drehteil(s,m,(dilat?bauch:birne).map(([r,h])=>[.93*r,h]),0,0,0),x,y,0);
  if(dilat){
    bad(A,x,0,.055,.082);inhalt('thKern');
    const mess=cassyanzeige(A,'Temperatur ϑ','°C',.11,.05,-.25);
    messfuehler(A,x+.035,.137);fuehlerleitung(A,mess.fuehler,[x+.035,.137,0]);
    const stand=A.gruppe(s=>s.zyl('thRot',.00145,.001,0,.0005,0),x,y+.055,0);
    A.zeige=d=>{stand.scale.y=12+d.h;mess(z(d.T,1));};
  }else{
    const mess=digitalwaage(A,0,.04),wasser=inhalt('thKern'),probe=inhalt('thProbe');
    A.zeige=(d,p)=>{mess(z(d.m,2));wasser.visible=p.fuellung===1;probe.visible=p.fuellung===2;};
  }
  return A;
}
export function aufbauten(W){
  return [kalorimeter(W,false),kalorimeter(W,true),daemmung(W),stickstoff(W),gas(W),kocher(W),flaschen(W,false),flaschen(W,true)];
}
