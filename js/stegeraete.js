// STE 576 75 / 576 74. Bei liegender Platte liegen die Buchsen in der xz-Ebene.
// Alle fünf Buchsen eines Kreuzes sind leitend verbunden.
import { MODELLE } from './modelle.js';
import { bild,schrift,seiten,kugel,quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { neueMaterialien } from './material.js';
import { front } from './versuchsaufbau.js';
import { fototeil,insFach } from './fachkoerper.js';
import { widerstaende } from './stephysik.js';

const PI=Math.PI,oben=-PI/2;
const M=(id,baue)=>MODELLE[id]={baue,blick:.58,schatten:[.32]};
const tinte='#1c2532';
function raster(nx,nz,art){
  const demo=art==='demo',r=demo?9:12;
  return front(nx*150,nz*150,'#ecebe2',[],g=>{
    g.lineWidth=4;g.strokeStyle=tinte;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const x=75+i*150,y=75+j*150;
      if(demo){
        if(!j)schrift(g,1+i,x,25,32);
        if(!i)schrift(g,'ABCDEFGHJKLM'[j],23,y,30);
      }else if(art==='kreuz'){
        g.beginPath();g.moveTo(x-38,y);g.lineTo(x+38,y);g.moveTo(x,y-38);g.lineTo(x,y+38);g.stroke();
      }else g.strokeRect(x-38,y-38,76,76);
      for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
        if(demo?(u||v):art==='kreuz'&&u*v)continue;
        for(const [d,c] of [[r+2,'#84868a'],[r-2,'#343637'],[r-5,'#0e1114']]){
          g.fillStyle=c;g.beginPath();g.arc(x+38*u,y+38*v,d,0,2*PI);g.fill();
        }
      }
    }
  });
}
export const bauteile=['R','C','D','L','Lampe','Schalter','Leiter','Brücke'];
export function symbol(g,art,b,h,t){
  g.fillStyle='#eeeada';g.fillRect(0,0,b,h);
  const x=b/2,y=h*.48;
  g.strokeStyle=tinte;g.fillStyle=tinte;g.lineWidth=h*.038;
  const linie=(...p)=>{g.beginPath();for(const [a,d] of p)g.lineTo(x+b*a,y+h*d);g.stroke();};
  linie([-.41,0],[-.21,0]);linie([.21,0],[.41,0]);
  if(art==='R')g.strokeRect(.29*b,y-.115*h,.42*b,.23*h);
  if(art==='C')for(const a of seiten){
    linie([.21*a,0],[.045*a,0]);linie([.045*a,-.23],[.045*a,.23]);
  }
  if(art==='D'){
    linie([-.21,0],[-.10,0]);linie([-.10,-.21],[.10,0],[-.10,.21],[-.10,-.21]);g.fill();
    linie([.1,-.21],[.1,.21]);linie([.1,0],[.21,0]);
  }
  if(art==='L')for(let j=0;j<4;j++){g.beginPath();g.arc(x+b*(j-1.5)*.105,y,b*.0525,PI,2*PI);g.stroke();}
  if(art==='Lampe'){
    g.beginPath();g.arc(x,y,h*.22,0,PI*2);g.stroke();
    for(const a of seiten){linie([-.15*h/b,.15*a],[.15*h/b,-.15*a]);linie([a*.21,0],[a*.22*h/b,0]);}
  }
  if(art==='Leiter')linie([-.21,0],[.21,0]);
  if(art==='Schalter')linie([-.21,0],[.18,-.21]);
  if(art==='Brücke'){
    linie([-.21,0],[0,-.28],[.21,0],[0,.28],[-.21,0]);
    schrift(g,'~',x,y,h*.23);
  }
  if(t)schrift(g,t,x,.85*h,.19*h);
}
const ohm=v=>(v>=1000?v/1000+' k':v+' ')+'Ω';
neueMaterialien({
  steA3:raster(8,6,'kreuz'),steA4:raster(6,4,'kreuz'),steTafel:raster(16,12,'demo'),
  steR3:raster(8,6,'quadrat'),steR4:raster(6,4,'quadrat'),
  steKunst:{color:'#393d46',roughness:.27},steWanne:{color:'#254b8b'},steCreme:{color:'#e4dec6'},
  steLeiste:front(540,74,'#153e74',[['LD    ·    STE   /   LEYBOLD',270,37,35,'#fff']]),
  ...Object.fromEntries([...bauteile,...widerstaende].map(a=>['ste'+a,front(300,152,'#eeeada',[],
    (g,b,h)=>symbol(g,typeof a==='number'?'R':a,b,h,typeof a==='number'?ohm(a):''))]))
});
export function stePlatte(s,id){
  const demo=id==='steTafel',a3=id==='steA3',b=demo?.64:a3?.4:.3,t=demo?.48:a3?.3:.2;
  s.kasten(demo?'alu':'steKunst',b,.021,t,0,.012,0).kasten('papier',b-.004,.002,t-.004,0,.023,0);
  bild(s,id,b-.003,t-.003,0,.0242,0,oben);
  if(!demo){
    bild(s,a3?'steR3':'steR4',b-.003,t-.003,0,.001,0,-oben);
    bild(s,'steLeiste',.102,.014,0,.012,t/2+.0002);
  }
  for(const a of seiten)for(const d of seiten)s.zyl('metall',.002,.0008,a*(b/2-.005),.024,d*(t/2-.005));
}
for(const id of ['steA3','steA4','steTafel'])M(id,s=>stePlatte(s,id));
M('steHoch4',s=>lage(s,[0,.1,0],[PI/2],q=>stePlatte(q,'steA4')));
M('steHoch',s=>lage(s,[0,.15,0],[PI/2],q=>stePlatte(q,'steA3')));
export function steBlock(s,art,b=.063,t=.032,h=.03,deckel=true){
  s.kasten('steKunst',b,h-.003,t,0,(h-.003)/2,0).kasten('steCreme',b,.003,t,0,h-.0015,0);
  if(deckel)bild(s,'ste'+art,b-.001,t-.001,0,h+.0003,0,oben);
  for(const a of seiten){
    s.zyl('metall',.0043,.001,a*b*.397,h+.00055,0,{n:14}).zyl('schwarz',.0026,.001,a*b*.397,h+.001,0);
    s.zyl('chrom',.002,.011,a*b*.397,-.0055,0);
  }
}
function kiste(s,b,t,h,m){
  s.kasten(m,b,.005,t,0,.0025,0);
  for(const a of seiten){
    s.kasten(m,.005,h,t,a*(b-.005)/2,h/2,0)
      .kasten(m,b,a===1?h*.66:h,.005,0,a===1?h*.33:h/2,a*(t-.005)/2);
  }
}
M('steMess',s=>{
  kiste(s,.398,.286,.042,'labblech');
  for(let i=0;i<5;i++)for(let j=0;j<7;j++)
    lage(s,[(i-2)*.076,.016,(j-3)*.038],[],q=>steBlock(q,widerstaende[(i+j)%7]));
});
for(const [i,id] of ['steTeile','steLitze','steBirne'].entries())M(id,s=>{
  kiste(s,.219,.299,.083,i===2?'petrol':'steWanne');
  for(let j=0;j<6;j++){
    const x=(j%2-.5)*.1,z=(Math.floor(j/2)-1)*.088;
    if(i===1){
      const f=['rot','blau','schwarz','gelb','gruen','blau'][j];
      const p=Array.from({length:34},(_,k)=>[x+.033*Math.sin(k*.61),.012+k*.0015,z+.03*Math.cos(k*.61)]);
      s.rohr(f,p,.0023);
      for(const [u,v,w] of [p[0],p.at(-1)])s.zyl(f,.005,.028,u,v,w,quer).zyl('chrom',.002,.014,u+.021,v,w,quer);
    }else{
      lage(s,[x,.017,z],[],q=>steBlock(q,i===2?'Lampe':bauteile[j],.09,.078,.031));
      if(i===2){s.zyl('aqMessing',.013,.018,x,.057,z);kugel(s,'aqGlas',.015,x,.074,z);}
      else if(j<4)lage(s,[x,.06,z],[0,.12],q=>steBlock(q,bauteile[j+1],.083,.07));
    }
  }
});
for(const [i,id] of ['steLade','steLade2'].entries())M(id,s=>{
  kiste(s,.54,.438,.098,'papier');
  s.kasten('papier',.54,.063,.014,0,.036,.221).kasten('labblech',.29,.009,.017,0,.059,.236);
  bild(s,'steLeiste',.131,.019,0,.032,.2282);
  for(let j=0;j<20;j++){
    const x=(j%5-2)*.104,z=(Math.floor(j/5)-1.5)*.106,art=bauteile[(j+i*5)%8];
    s.kasten('steCreme',.1,.052,.1,x,.031,z);
    lage(s,[x,.068,z],[],q=>steBlock(q,art,.1,.098,.029));
    if(art==='Schalter')s.zyl('anthrazit',.009,.026,x,.108,z);
    if(art==='L')for(let k=-4;k<=4;k++)s.zyl('aqMessing',.016,.005,x+k*.005,.111,z,quer);
  }
});
export function steFach(app,s,y){
  const alle=['steteiler','stebruecke','stediode','steresonanz','stefrei'];
  const set=(j,modell,n,x,z,u=alle,opt={})=>{
    const teil=j==null?{}:fototeil('122525',j);
    insFach(app,s,Object.assign(teil,{modell,n,u}),[x,y[(j??0)>=16?3:2],z],0,opt);
  };
  set(11,'steA3','Rastersteckplatte DIN A3 · 576 75',.224,-.486,[alle[4],...alle.slice(1,3)],{imFach:'steHoch'});
  set(null,'steA4','Rastersteckplatte DIN A4 · 576 74',.644,-.44,[alle[0]],{imFach:'steHoch4'});
  set(12,'steTeile','STE · Steckbausteine',.535,-.153);
  set(13,'steLitze','Messleitungen und Brückenstecker',.772,-.153);
  set(14,'steBirne','STE · Lampenfassungen',1.004,-.153,[alle[0],alle[4]]);
  set(15,'steMess','Messwiderstände · Leybold 536',.216,-.151,[...alle.slice(0,2),alle[4]]);
  set(16,'steLade','Einschub · Spulen und Kondensatoren',.291,-.251,[alle[3]]);
  set(17,'steLade2','Einschub · Dioden, Schalter und Leiter',.853,-.251,[alle[2]]);
}
