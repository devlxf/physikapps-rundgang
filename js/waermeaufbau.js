// Geräte und bewegliche Teile auf der Labormatte. Eine Gruppe je Versuch.
import { MODELLE } from './modelle.js';
import { bild,seiten,ring,tief,drehteil,kugel } from './nachbau.js';
import { display } from './messgeraete.js';
import { becher,waage,birne,bauch,dewar } from './waermegeraete.js';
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
  const g=W.gruppe(()=>{}),gruppe=(fn,x,y,z)=>W.gruppe(fn,x,y,z,g);
  const teil=(name,...p)=>gruppe(s=>MODELLE[name].baue(s),...p);
  const screen=(...p)=>display({eben:(...a)=>W.eben(...a,g)},...p);
  return {g,gruppe,teil,screen,detail};
}
// Das Gerät hängt an der Steckdosenleiste. Teilt es sie mit einem anderen, zeichnet die Station beide Kabel selbst (allein=false).
export function instrument(A,x,schild='thThermo',quelle=false,allein=true){
  A.gruppe(s=>{
    for(const a of seiten)for(const b of seiten)s.zyl('schwarz',.009,.008,a*.065,.004,b*.038);
    s.kasten('thGrund',.168,.104,.111,0,.06,0).kasten('thEmail',.161,.098,.005,0,.06,.056);
    s.kasten('anthrazit',.129,.041,.002,0,.067,.059);
    bild(s,schild,.091,.016,0,.098,.059);
    for(const a of seiten){
      const x=a*.047;
      s.zyl('anthrazit',.01,.006,x,.029,.061,tief);
      s.zyl(a>0?'thRot':'schwarz',.007,.012,x,.029,.066,tief);
    }
    s.zyl('thTeal',.012,.013,0,.029,.065,tief);
    s.kasten('thEmail',.001,.006,.001,0,.035,.072);
    for(let j=0;j<10;j++)s.kasten('anthrazit',.003,.001,.056,j*.009-.04,.1121,0);
  },x,0,0);
  if(allein)netz(A,[x,-.055]);
  return A.screen(x,.067,.0602,.122,.034,quelle);
}
function netz(A,...orte){
  A.gruppe(s=>{
    leiste(s,-.075,-.194,.252);
    orte.forEach(([x,z0],i)=>{
      const u=orte.length<2?-.075:-.145+.14*i;
      kabel(s,'schwarz',[[x,.022,z0],[x,.013,z0-.035]],[[x*.88,.005,-.239],[u+.027,.013,-.254]],netzstecker(s,u,-.194),.0033);
    });
  });
}
function mitWaage(A,x){
  A.gruppe(waage,x,0,0);
  return A.screen(x-.04,.035,.081,.104,.029);
}
function leitung(A,x,j,p,m='schwarz'){
  const [a,b,c]=p,u=x+j*.047;
  // Temperaturfühler von hinten, damit die freie Sicht auf Skala und Kolben bleibt.
  const hinten=b>.19||a>-.08;
  const weg=hinten?[[.045,.004,.119],[.025,.004,0],[.021,.008,-.073],[a+.035,b*.56,-.11],[a+.012,b+.027,-.058]]:
    [[(a+u)/2,.004,.16],[a+.046*j,.017,.127],[a+.076*j,b*.65,.084],[a+.021*j,b+.041,c]];
  A.gruppe(s=>{
    kabel(s,m,[[u,.029,.07],[u,.029,.093],[u,.012,.124]],weg,[p,[a,b+.028,c]],.0023);
    s.zyl(m,.004,.019,a,b+.006,c);
  });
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
  const mess=instrument(A,u,heiz?'thQuelle':'thThermo',heiz);
  A.gruppe(s=>s.zyl('thBad',.034,.058,x,.063,0,{n:40}));
  const menge=thermometer(A,x-.018,.14,.0052);
  if(heiz){
    for(const j of seiten)leitung(A,u,j,[x+j*.013,.142,.014],j===1?'thRot':'schwarz');
    A.gruppe(s=>{
      s.rohr('thTeal',[[x-.013,.141,-.014],[x-.013,.161,-.014],[x+.013,.161,-.014],[x+.013,.141,-.014]],.0022);
      for(const j of seiten){
        const p=[[x+j*.013,.128,.014]];
        for(let n=0;n<=100;n++){const a=n*Math.PI/6;p.push([x+j*.013+.006*Math.sin(a),.076+.006*Math.cos(a),.014-n*.00028]);}
        p.push([x+j*.013,.128,-.014]);s.rohr('thMessing',p,.00065,6);
      }
    });
  }else{
    messfuehler(A,x,.172,-.021);leitung(A,u,-1,[x,.172,-.021]);
    const proben=['thMessing','thRand','thEdel'].map(m=>A.gruppe(s=>{
      s.zyl(m,.016,.034,0,.017,0,{n:36});ring(s,'chrom',.005,.001,0,.035,0);
    },x,0,.108));
    A.proben=proben;
  }
  A.zeige=(d,p)=>{
    menge.scale.y=3+d.T*.88;
    mess(heiz?z(p.U,1)+' V':z(d.T,2)+'°C');
    A.proben?.forEach((q,i)=>{q.visible=p.probe===i;q.position.z=p.lauf?0:.108;q.position.y=p.lauf?.036:0;});
  };
  return A;
}
function daemmung(W){
  const A=station(W,[-.096,.092,0,.31,.24,-.12,.52,.09]);
  const mess=instrument(A,.159);
  A.teil('samDewar',-.166,0,0);
  A.gruppe(s=>s.zyl('thBad',.034,.058,-.166,.063,0,{n:40}));
  bad(A,-.024,0,.031,.104);
  for(const [j,x] of [[-1,-.166],[1,-.024]]){
    messfuehler(A,x,.159);leitung(A,.159,j,[x,.159,0],j<0?'schwarz':'thRot');
  }
  A.zeige=d=>mess(z(d.T,1)+' / '+z(d.glas,1));
  return A;
}
function stickstoff(W){
  const A=station(W,[0,.19,0,.36,.44,-.15,.18,.1]);
  const mess=mitWaage(A,0);
  A.gruppe(s=>s.kasten('thEdel',.245,.006,.2,0,.077,0));
  const gefaesse=['dewaralu','dewarkorb'].map(id=>A.teil(id,0,.08,0));
  const dampf=Array.from({length:11},()=>A.gruppe(s=>kugel(s,'thDampf',.01,0,0,0,10)));
  A.zeige=(d,p)=>{
    mess(z(d.m,2));
    gefaesse.forEach((g,j)=>g.visible=j===p.behaelter);
    dampf.forEach((g,j)=>{
      const h=(p.lauf*.045+j*.345)%1;
      g.visible=p.lauf>0;
      g.position.set(.03*Math.sin(j*3+h*4),.08+(p.behaelter?.281:.24)+.083*h,.018*Math.cos(j+3*h));
      g.scale.setScalar((1-h)*1.6);
    });
  };
  return A;
}
function gas(W){
  const x=-.115,A=station(W,[x,.18,0,.256,.269,0,.07,.07]),mess=instrument(A,.118,'thThermo',false,false);
  A.teil('samPlatte',x,0,0);
  bad(A,x,.072,.064,.136);
  messfuehler(A,x+.044,.23);
  leitung(A,.118,-1,[x+.044,.23,0]);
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
  netz(A,[x,-.09],[.118,-.055]);
  A.zeige=d=>{kolben.position.y=y+d.V*.001;mess(z(d.T,1)+' °C');};
  return A;
}
function kocher(W){
  const A=station(W,[-.098,.097,0,.28,.258,.25,.23,.1]),mess=instrument(A,.14,'thEnergie',true);
  A.teil('samKocher',-.11,0,0);
  A.gruppe(s=>s.rohr('schwarz',[[-.044,.009,-.022],[.012,.005,-.042],[.03,.005,-.083],[.1,.017,-.089],[.11,.02,-.054]],.0035));
  const fuellung=A.gruppe(s=>s.kasten('thRand',.006,.001,.001,0,.0005,0),-.116,.044,.0802);
  const dampf=Array.from({length:9},()=>A.gruppe(s=>kugel(s,'thDampf',.015,0,0,0,10)));
  A.zeige=(d,p)=>{
    fuellung.scale.y=.068*p.m;fuellung.rotation.x=-.075;mess(z(d.E/1000,1));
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
  const x=dilat?-.098:0,y=dilat?.003:.074;
  const A=station(W,dilat?[x+.004,.106,0,.139,.141,0,.012,.066]:[0,.119,0,.145,.146,-.14,.19,.07]);
  A.teil(dilat?'samDilatometer':'samPyknometer',x,y,0);
  const inhalt=m=>A.gruppe(s=>drehteil(s,m,(dilat?bauch:birne).map(([r,h])=>[.93*r,h]),0,0,0),x,y,0);
  if(dilat){
    bad(A,x,0,.055,.082);inhalt('thKern');
    const mess=instrument(A,.101);
    messfuehler(A,x+.035,.137);leitung(A,.101,-1,[x+.035,.137,0]);
    const stand=A.gruppe(s=>s.zyl('thRot',.00145,.001,0,.0005,0),x,y+.055,0);
    A.zeige=d=>{stand.scale.y=12+d.h;mess(z(d.T,2)+' °C');};
  }else{
    const mess=mitWaage(A,0),wasser=inhalt('thKern'),probe=inhalt('thProbe');
    A.zeige=(d,p)=>{mess(z(d.m,3));wasser.visible=p.fuellung===1;probe.visible=p.fuellung===2;};
  }
  return A;
}
export function aufbauten(W){
  return [kalorimeter(W,false),kalorimeter(W,true),daemmung(W),stickstoff(W),gas(W),kocher(W),flaschen(W,false),flaschen(W,true)];
}
