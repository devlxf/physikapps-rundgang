// Kisten, Sichtkästen und Glasrohre, aus denen viele Schrankfächer in A313 und A315 bestehen.
// Maße in Metern, +z zur Tür, Unterkante y = 0.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { front } from './versuchsaufbau.js';
import { kugel,ring,drehteil,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import './waermegeraete.js';

const {PI,sin,cos}=Math,flach=PI/2;
neueMaterialien({
  kbKiste:{color:'#6a72e2',roughness:.46},kbKante:{color:'#828af0',roughness:.42},
  kbSicht:{color:'#2f62b4',roughness:.42},kbSichtkante:{color:'#4378cc',roughness:.4},
  kbKoffer:{color:'#eab565',roughness:.5},kbZinken:{color:'#b87c2f',roughness:.58},
  kbGummi:{color:'#d8492f',roughness:.62},kbBall:{color:'#e2512f',roughness:.5},
  kbSchaum:{color:'#e9b53a',roughness:.95},kbKork:{color:'#c59a63',roughness:.9},
  kbRohr:{color:'#8db9c6',roughness:.1,transparent:true,opacity:.5,depthWrite:false},
  kbHg:{color:'#d3d8dc',metalness:.42,roughness:.1},kbGlasweiss:{color:'#f7f7f2',roughness:.22},
  kbStyro:{color:'#f4f3ec',roughness:.96},kbKarton:{color:'#c0a077',roughness:.88},
});
// Schild in Schreibmaschinen- oder Druckschrift. zeilen: [Text, Größe] untereinander
export const schild=(b,h,grund,zeilen,farbe='#1c2024',dicke=700)=>front(b,h,grund,zeilen.map(([t,g],i)=>[t,b/2,h*(i+.5)/zeilen.length+g*.02,g,farbe,dicke]));

// Stapelkiste mit umlaufendem Rand und Griffleisten
export function kiste(s,b,t,h,m='kbKiste',k='kbKante'){
  const w=.0035,u=.012;
  s.kasten(m,b-2*u,.004,t-2*u,0,.002,0);
  for(const a of seiten){
    s.kasten(m,b-u,h,w,0,h/2,a*(t/2-u*.55),-a*u/h*.5).kasten(m,w,h,t-u,a*(b/2-u*.55),h/2,0,0,0,a*u/h*.5*-1);
    s.kasten(k,b+.006,.007,.012,0,h-.0035,a*(t/2-.001)).kasten(k,.012,.007,t+.006,a*(b/2-.001),h-.0035,0);
    s.kasten(k,b*.36,.012,.006,0,h-.012,a*(t/2+.004)).kasten(k,.03,.01,.004,-b*.36,.005,a*(t/2-u)).kasten(k,.03,.01,.004,b*.36,.005,a*(t/2-u));
  }
}
// Sichtkasten: vorn niedrig, Seiten laufen schräg nach unten
export function sicht(s,b,t,h,m='kbSicht',k='kbSichtkante'){
  const vorn=h*.5,f=new THREE.Shape([[-t/2,0],[t/2,0],[t/2,vorn],[t/2-t*.28,h],[-t/2,h]].map(p=>new THREE.Vector2(...p)));
  for(const a of seiten)s.dazu(m,new THREE.ExtrudeGeometry(f,{depth:.003,bevelEnabled:false}).rotateY(-PI/2),a*(b/2-.0015)+.0015,0,0);
  s.kasten(m,b,.004,t,0,.002,0).kasten(m,b,h,.003,0,h/2,-t/2+.0015).kasten(m,b,vorn,.003,0,vorn/2,t/2-.0015);
  s.kasten(k,b+.004,.005,.007,0,vorn,t/2).kasten(k,b+.004,.005,.006,0,h-.002,-t/2).kasten(k,b*.6,.004,.006,0,vorn*.35,t/2+.002);
  for(const a of seiten)s.kasten(k,.006,.005,t*.72,a*b/2,h-.002,-t*.14);
}
// Holzkoffer mit Fingerzinken und zwei Hebelverschlüssen; bilder: Material der Aufschrift
export function holzkoffer(s,b,h,t,schrift,sb,sh,sx=0){
  s.kasten('kbKoffer',b,h,t,0,h/2,0).kasten('kbZinken',b+.001,.0022,t+.001,0,h*.69,0);
  for(const a of seiten)for(let i=0;i<7;i++)if(i%2===0)s.kasten('kbZinken',.011,h/7.4,.0012,a*(b/2-.0054),h*(i+.5)/7,t/2+.0002).kasten('kbZinken',.0012,h/7.4,.011,a*(b/2+.0002),h*(i+.5)/7,t/2-.0054);
  for(const a of seiten){
    const x=a*b*.36,y=h*.62,z=t/2;
    s.kasten('chrom',.03,.05,.0016,x,y,z+.001).kasten('metall',.017,.032,.008,x,y-.005,z+.005).kasten('chrom',.012,.012,.012,x,y+.013,z+.006);
    ring(s,'chrom',.0075,.0017,x,y+.02,z+.009);
    for(const q of seiten)s.zyl('metall',.0021,.002,x+q*.0115,y+.02,z+.002,tief).zyl('metall',.0021,.002,x+q*.0115,y-.02,z+.002,tief);
  }
  bild(s,schrift,sb,sh,sx,h*.42,t/2+.0014);
}
// Glasrohr zwischen Punkten: durchsichtige Wand und zwei helle Randlinien, damit es im Fach auffällt
export function glasrohr(s,punkte,r=.004,n=10){
  s.rohr('kbRohr',punkte,r,n);
  s.rohr('thRand',punkte.map(([x,y,z])=>[x,y+r*.72,z+r*.6]),r*.2,4);
}
export function rundkolben(s,x,y,z,r,hals=.05,rh=r*.32){
  kugel(s,'thGlas',r,x,y+r,z,26);
  s.zyl('thGlas',rh,hals,x,y+r*1.94+hals/2,z,{n:22,offen:true});
  ring(s,'thRand',rh+.0006,.0011,x,y+r*1.94+hals,z,flach);ring(s,'thRand',r,.0005,x,y+r,z,0,.4);
}
export function stopfen(s,x,y,z,r,h=.02,m='kbGummi'){s.zyl(m,r*.84,h,x,y+h/2,z,{r2:r,n:18}).zyl('schwarz',r*.2,.0006,x,y+h+.0001,z,{n:10});}
export function knaeuel(s,m,x,y,z,R,r,n=5,b=1){
  for(const i of reihe(n))ring(s,m,R*(1-.05*(i%3)),r,x+.006*sin(i*2.1),y+r+i*r*1.55,z+.006*cos(i*1.7),flach+.05*sin(i*3),0,i*.4);
  s.rohr(m,[[x+R*.9,y+n*r*1.5,z],[x+R*.6,y+n*r*1.7,z+R*.7*b],[x-R*.2,y+n*r*1.9,z+R*.95*b],[x-R*.8,y+n*r*1.4,z+R*.5*b]],r,8);
}
// Glasspritze (Kolbenprober) längs x
export const spritze=(s,x,y,z,l=.13,r=.011,w=0)=>lage(s,[x,y,z],[0,w,0],q=>{
  q.zyl('thGlas',r,l*.62,0,r,0,{...quer,n:20,offen:true}).zyl('kbGlasweiss',r*.86,l*.4,l*.18,r,0,{...quer,n:18}).zyl('thRand',r*1.5,.003,l*.31,r,0,{...quer,n:20})
    .zyl('kbGlasweiss',r*1.25,.004,l*.44,r,0,{...quer,n:18}).zyl('thRand',r*.3,l*.12,-l*.36,r,0,{...quer,n:10});
  for(const i of reihe(9))q.kasten('schwarz',.0006,.0005,i%3?.005:.009,-l*.28+i*l*.055,r*2,0);
});
export function flasche(s,x,y,z,r,h,m,deckel,hals=.45){
  drehteil(s,m,[[0,0],[r*.96,0],[r,h*.03],[r,h*.68],[r*.9,h*.75],[r*hals,h*.83],[r*hals,h*.9],[0,h*.9]],x,y,z,0,0,0,26);
  s.zyl(deckel,r*hals*1.18,h*.12,x,y+h*.94,z,{n:20});
}
