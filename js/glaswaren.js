// Laborglas für die Sammlung: dünne Wände, Bördelrand, Ausguss, Teilung. Vorlage sind die Fotos von Schrank 4 in A313.
import * as THREE from 'three';
import { drehteil,ring,reihe } from './nachbau.js';
import { neueMaterialien } from './material.js';
import { front } from './versuchsaufbau.js';

const {PI,sin,cos}=Math,flach=PI/2;
const druck=(ml,teile)=>({...front(300,1500,'#0000',[['ml',170,40,44,'#23302f',600],['20 °C',170,92,34,'#23302f',500]],g=>{
  g.fillStyle='#23302f';g.font='600 44px Arial';g.textAlign='left';g.textBaseline='middle';
  for(let i=0;i<=teile*10;i++){const y=1480-i*1330/(teile*10),z=i%10===0;g.fillRect(40,y-(z?2.5:1.6),z?110:i%5?46:74,z?5:3.2);if(z&&i)g.fillText(ml/teile*i/10,166,y);}
}),transparent:false,alphaTest:.35,side:THREE.DoubleSide});
neueMaterialien({
  glKlar:{color:'#d3e4df',roughness:.03,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide,spiegelstaerke:2.6,glasrand:.86},
  glGruen:{color:'#b9d3c4',roughness:.04,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,spiegelstaerke:2.4,glasrand:.9},
  glRand:{color:'#c4dbd4',roughness:.06,transparent:true,opacity:.72,depthWrite:false,spiegelstaerke:2},
  glSchliff:{color:'#e6ecea',roughness:.6,transparent:true,opacity:.66,depthWrite:false},
  glDruckweiss:{color:'#f4f6f4',roughness:.6},glSchild:{color:'#3f8a4c',roughness:.6},
  glKork:{color:'#a88458',roughness:.92},glSkala1000:druck(1000,10),glSkala500:druck(500,5)
});
const dreh=(s,m,P,x,y,z,n)=>drehteil(s,m,P,x,y,z,0,0,0,n);
const bogen=(s,m,r,h,x,y,z,von,weite)=>s.dazu(m,new THREE.CylinderGeometry(r,r,h,Math.max(6,Math.round(weite*14)),1,true,von,weite),x,y,z);
function ausguss(s,x,y,z,r,w=-2.2){const g=Math.max(.0022,r*.14);s.dazu('glRand',new THREE.SphereGeometry(g,10,8).scale(1.3,.5,1),x+sin(w)*(r+g*.5),y,z+cos(w)*(r+g*.5));}
// Becherglas: runder Bodenrand, Bördelrand mit Ausguss, aufgedruckte Teilung
export function becher(s,x,y,z,r,h,n=28,teilung=true){
  dreh(s,'glKlar',[[0,.0012],[r*.86,.0012],[r*.97,.004],[r,.01],[r,h-.004],[r+.0026,h]],x,y,z,n);
  ring(s,'glRand',r+.0022,.0011,x,y+h,z,flach);ring(s,'glRand',r*.88,.0012,x,y+.0018,z,flach);ausguss(s,x,y+h-.0004,z,r+.002);
  if(teilung){for(const i of reihe(4))bogen(s,'glDruckweiss',r+.0003,.0007,x,y+h*(.22+.15*i),z,-.28,i%2?.34:.5);bogen(s,'glDruckweiss',r+.0003,h*.09,x,y+h*.62,z,.42,.3);}
}
// Erlenmeyerkolben, weit- oder enghalsig, ohne Stopfen
export function erlenmeyer(s,x,y,z,r,h,hals=.42,n=28){
  const k=r*hals;dreh(s,'glKlar',[[0,.0012],[r*.88,.0012],[r*.98,.004],[r,.009],[r*.97,.017],[k*1.12,h*.68],[k,h*.76],[k,h-.004],[k+.0028,h]],x,y,z,n);
  ring(s,'glRand',k+.0024,.0013,x,y+h,z,flach);ring(s,'glRand',r*.9,.0012,x,y+.0018,z,flach);
  for(const i of reihe(3)){const u=(.2+.12*i),q=r*.97+(k*1.12-r*.97)*(u*h-.017)/(h*.68-.017);bogen(s,'glDruckweiss',q+.0006,.0007,x,y+h*u,z,-.25,.42);}
}
// Stehkolben mit kugeligem Bauch, auf Wunsch mit Korkstopfen
export function stehkolben(s,x,y,z,r,h,kork=true,n=34){
  const k=r*.3,P=[[0,.0012],[r*.5,.0012]];for(let i=1;i<15;i++){const a=-1.05+i*(1.05+1.24)/14;P.push([r*cos(a),r*.88+r*sin(a)]);}
  dreh(s,'glKlar',[...P,[k*1.05,r*1.9],[k,r*2],[k,h-.004],[k+.003,h]],x,y,z,n);ring(s,'glRand',k+.0025,.0013,x,y+h,z,flach);ring(s,'glRand',r*.5,.0012,x,y+.0016,z,flach);
  if(kork)s.zyl('glKork',k*1.18,.024,x,y+h+.006,z,{r2:k*.92,n:26});
}
// Standflasche mit gewölbter Schulter und eingeschliffenem Glasstopfen
export function standflasche(s,x,y,z,r,h,{m='glKlar',stopfen='glas',hals=.32,n=44}={}){
  const k=r*hals,b=h*.74,P=[[0,.006],[r*.8,.0015],[r*.95,.002],[r,.012],[r,b]];for(let i=1;i<9;i++){const a=i*flach/8;P.push([k+(r-k)*cos(a),b+h*.12*sin(a)]);}
  dreh(s,m,[...P,[k,h*.9],[k,h-.008],[k+.004,h-.006],[k+.004,h]],x,y,z,n);ring(s,'glRand',r*.93,.0018,x,y+.0022,z,flach);ring(s,'glRand',k+.0036,.0018,x,y+h,z,flach);
  if(stopfen==='glas'){s.zyl('glSchliff',k*.97,h*.09,x,y+h-h*.03,z,{r2:k*.86,n:28});dreh(s,'glRand',[[0,0],[k*.6,0],[k*1.15,.006],[k*1.2,.012],[k*.9,.018],[0,.02]],x,y+h+h*.02,z,26);}
  else if(stopfen)s.zyl('glKork',k*1.08,.028,x,y+h+.006,z,{r2:k*.9,n:28});
}
// Fußzylinder ohne Teilung
export function fusszylinder(s,x,y,z,r,h,m='glKlar',n=44){
  dreh(s,m,[[0,.012],[r-.002,.012],[r,.016],[r,h-.005],[r+.005,h]],x,y,z,n);s.zyl(m,r*1.5,.007,x,y+.0035,z,{n,r2:r*1.42});ring(s,'glRand',r*1.47,.0022,x,y+.0035,z,flach);
  ring(s,'glRand',r+.0045,.002,x,y+h,z,flach);ring(s,'glRand',r-.001,.0018,x,y+.013,z,flach);
}
// Messzylinder mit Sechskantfuß, Ausguss und schwarzer Teilung
export function messzylinder(s,x,y,z,r,h,ml=1000,n=36){
  dreh(s,'glKlar',[[0,.013],[r-.002,.013],[r,.017],[r,h-.005],[r+.003,h]],x,y,z,n);s.zyl('glGruen',r*1.75,.007,x,y+.0045,z,{n:6}).zyl('glRand',r*1.05,.006,x,y+.01,z,{n:30,r2:r*.98});
  ring(s,'glRand',r+.0026,.0014,x,y+h,z,flach);ausguss(s,x,y+h-.0006,z,r+.002,2.2);bogen(s,'glSkala'+ml,r+.0004,h*.86,x,y+h*.5,z,-.5,1.05);
}
export function glastrichter(s,x,y,z,r,h,n=28){
  const k=r*.12;dreh(s,'glKlar',[[k*.8,0],[k,h*.45],[k*1.2,h*.5],[r*.98,h-.002],[r,h]],x,y,z,n);ring(s,'glRand',r,.0012,x,y+h,z,flach);ring(s,'glRand',k*.9,.0009,x,y+.0006,z,flach);
}
// Reagenzglas, liegend längs der x-Achse
export function reagenzglas(s,x,y,z,r,l,n=16){
  drehteil(s,'glKlar',[[0,0],[r*.6,r*.2],[r*.95,r*.7],[r,r*1.2],[r,l-.002],[r+.0015,l]],x-l/2,y,z,0,0,-flach,n);ring(s,'glRand',r+.0013,.0009,x+l/2,y,z,0,flach);
}

