// Q+ führt immer über das linke Amperemeter. V+ und V− sind die beiden
// frei wählbaren Messpunkte für das rechte Multimeter und den Messkopf.
import { ps2403,psAnzeige,psBuchse } from './laborgeraete.js';
import { vc272,vcAnzeige,vcBuchse } from './vc272.js';
import { hm205,hmteile,hmort,BNC,HM } from './hm205.js';
import { display } from './messgeraete.js';
import { leitung,stecker } from './versuchsaufbau.js';
import { teile } from './lehrmittel.js';

export function ausleihe(i,ac){
  const liste=[];
  function hole(s,m,n=1){
    const fach=teile.filter(t=>t.bogen?.schrank?.id===s&&t.modell===m);
    liste.push(...fach.reverse().sort((a,b)=>Number(!!a.fort)-Number(!!b.fort)).slice(0,n));
  }
  hole('A314-5','vc272',2);
  if(!ac)hole('A314-6','ps2403');
  else{
    // Funktionsgeneratoren stehen nur in A315. Das Zweikanal-Oszilloskop steht in A313.
    hole('A315-2','vorFunktion');
    if(i===4)hole('A315-2','hm205');
    else if(i!==3)hole('A313-O2','samScope');
  }
  return liste;
}
const meterZ=.191,port=(k,x)=>vcBuchse(k,x,meterZ);
function senkrecht(s,m,[x,y,z]){
  s.zyl(m,.0048,.027,x,y+.013,z).zyl('schwarz',.003,.009,x,y+.028,z);
  return [[x,y+.032,z],[x,y+.05,z]];
}
const bnc=(s,m,d)=>stecker(s,m,-.345+d*.006,.022,.016);
export function steStart(s,i,ac){
  if(i===1)return ac?bnc(s,'blau',1):stecker(s,'blau',...psBuchse('A','minus',-.398,-.009));
  return senkrecht(s,i===3?'blau':'rot',port(i===2?'V':'COM',i===0?-.39:.39));
}
function unter(W,g){
  return {...W,g,eben:(geo,m,x,y,z,ziel=g)=>W.eben(geo,m,x,y,z,ziel)};
}
export function osziDaten(daten,f){
  const bereich=(liste,w)=>liste.reduce((k,v,j)=>v>=w?j:k,0);
  const volt=bereich(HM.volt,Math.max(0,...daten.map(Math.abs))/3.75),zeit=bereich(HM.zeit,.16/f);
  const y=t=>{
    const i=(t*f%1)*daten.length,j=Math.floor(i);
    return daten[j]+(daten[(j+1)%daten.length]-daten[j])*(i-j);
  };
  return {an:true,volt:[volt,volt],zeit,kurven:daten.length?[{f,y,volt,lage:0}]:[]};
}
export function messtechnik(W,G){
  const ps=W.gruppe(s=>{
    ps2403(s,-.398,-.015);
    leitung(s,'rot',stecker(s,'rot',...psBuchse('A','plus',-.398,-.009)),
      [[-.492,.025,.066],[-.486,.015,.245],[-.438,.066,.288]],senkrecht(s,'rot',port('mA',-.39)));
  });
  const netz=psAnzeige(unter(W,ps),W.raum,-.398,-.015,false);
  const gen=W.teil('vorFunktion',-.435,0,-.134);
  const hz=display(unter(W,gen),-.064,.07,.1252,.074,.022,'#d8f53a');
  W.gruppe(s=>{
    s.zyl('chrom',.009,.022,-.345,.022,.005,{rx:Math.PI/2});
    leitung(s,'rot',bnc(s,'rot',-1),[[-.46,.031,.073],[-.48,.01,.23],[-.434,.069,.29]],senkrecht(s,'rot',port('mA',-.39)));
  },.435,0,.134,gen);
  W.gruppe(s=>{vc272(s,-.39,meterZ,'mA');vc272(s,.39,meterZ,'V');});
  const strom=vcAnzeige(W,-.39,meterZ,{art:'mA'}),spannung=vcAnzeige(W,.39,meterZ,{art:'V'});
  const scope=W.gruppe(s=>{
    hm205(s,false);
    const [x,y,z]=hmort(BNC.I,.001);
    const p=stecker(s,'schwarz',x,y,z);
    leitung(s,'schwarz',p,[[.076,.023,.24],[.084,.018,.351]],[[.036,.025,.395],[.05,.021,.39]]);
    for(const k of ['COM','V']){
      const [u,h,w]=port(k,.39);
      s.zyl(k==='V'?'rot':'blau',.0056,.014,u-.432,h+.007,w+.111)
        .zyl('schwarz',.002,.0008,u-.432,h+.014,w+.111);
      leitung(s,k==='V'?'rot':'blau',[[.036,.025,.395],[.02,.04,.406]],
        [[u-.409,.073,.408]],[[u-.432,h+.013,w+.111],[u-.432,h+.013,w+.13]],.0016);
    }
  },.432,0,-.111);
  const schirm=hmteile(unter(W,scope),0,0);
  G.griff(W.g,[.247,.105,.214],[-.429,.054,-.124],()=>'Quelle ein / aus',()=>G.an=!G.an);
  let zuletzt;
  return (I,V,kurve,kurz=false)=>{
    const ac=G.wechsel,an=G.an&&!kurz,f=G.art===2?50:G.f;
    ps.visible=!ac;gen.visible=ac;scope.visible=ac&&G.art!==3;
    strom(I,an,ac);spannung(V,an&&V!=null,ac&&G.art!==2);
    if(ac)hz(kurz?'STOP':an?f+' Hz':'');
    else netz.zeige(G.an,G.u,I,kurz);
    const daten=an?kurve:null;
    if(scope.visible&&zuletzt!==daten){
      zuletzt=daten;schirm({...osziDaten(daten||[],f),an});
    }
  };
}
