// Gemeinsames Zeigerinstrument der Versuche in A313 und A316.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { bild, schrift, strich, seiten } from './nachbau.js';
import { Aufbau, buchse, front, klemm, zahl, leuchten } from './versuchsaufbau.js';

const winkel=v=>.72-.144*klemm(v,0,10);
const skala = bipolar=>front(960,544,'#fffdf3',[['PHYWE',115,491,26],['1,5   ⊥',827,492,20]],g=>{
    g.save();g.translate(480,792);
    g.strokeStyle='#c2bfb5';g.lineWidth=20;g.beginPath();g.arc(0,0,481,-Math.PI/2-.72,-Math.PI/2+.72);g.stroke();
    g.strokeStyle='#1b1b20';
    for(let i=0;i<=100;i++){
      g.save();g.rotate(-winkel(i/10));g.lineWidth=i%10?2:6;
      strich(g,0,-505,0,i%5?-536:i%10?-552:-574);
      if(!(i%20)) schrift(g,bipolar?i/5-10:i/10,0,-634,bipolar?60:81);
      g.restore();
    }
    g.restore();
  });
neueMaterialien({
  voltfront:skala(false),nullfront:skala(true),
  nullbereich:front(640,92,'#fffae7',[['−    0    +',123,45,38],['10 V',535,45,55]]),
  voltbereich:front(640,92,'#fffae7',[['−',80,45,73],['10 V',535,45,55]]),
  voltdruck:front(320,64,'#152c49',[['PHYWE',160,30,39,'#eee']]),
  laborblau:{color:'#152c49',roughness:.36}
});
// andere Messbereiche: front = Skala (voltfront 0–10, dreifront 0–3, dreissigfront 0–30), bereich = Fensterchen darunter
const skala3 = f=>front(960,544,'#fffdf3',[['PHYWE',115,491,26],['1,5   ⊥',827,492,20]],g=>{
    g.save();g.translate(480,792);g.strokeStyle='#c2bfb5';g.lineWidth=20;g.beginPath();g.arc(0,0,481,-Math.PI/2-.72,-Math.PI/2+.72);g.stroke();g.strokeStyle='#1b1b20';
    for(let i=0;i<=60;i++){g.save();g.rotate(-winkel(i/6));g.lineWidth=i%10?2:6;strich(g,0,-505,0,i%2?-536:i%10?-552:-574);if(!(i%20))schrift(g,i/20*f,0,-634,81);g.restore();}
    g.restore();
  }), bereich=t=>front(640,92,'#fffae7',[['−',80,45,73],[t,535,45,55]]);
neueMaterialien({dreifront:skala3(1),dreissigfront:skala3(10),bereich10a:bereich('10 A'),bereich1a:bereich('1 A'),bereich30v:bereich('30 V'),bereich30mv:bereich('30 mV')});
export function zehner(s,einzeln=false,bipolar=false,o={}) {
  s.kasten('laborblau',.218,.117,.127,0,.061,0).kasten('laborblau',.254,.158,.14,0,.195,0)
    .kasten('alu',.249,.149,.004,0,.195,.072).kasten('schwarz',.246,.145,.002,0,.195,.075);
  bild(s,o.front||(bipolar?'nullfront':'voltfront'),.242,.137,0,.195,.0761);
  bild(s,o.bereich||(bipolar?'nullbereich':'voltbereich'),.186,.027,0,.08,.0637);
  bild(s,'voltdruck',.064,.013,.067,.025,.0637);
  for(const v of seiten){
    s.zyl('hellgrau',.021,.02,v*.119,.097,0,{rz:Math.PI/2,n:26});
    for(const z of seiten)s.zyl('schwarz',.008,.006,v*.094,.003,z*.05);
  }
  buchse(s,'blau',-.084,.02,.064);buchse(s,'rot',-.051,.02,.064);
  if(einzeln)nadel(s,0);
}
function nadel(s,v) {
  // Drehpunkt liegt versteckt unter der Skala. Unteres Ende auf den Schlitz kürzen.
  const a=winkel(v),start=.063/Math.cos(a),end=.133;
  s.kasten('schwarz',.00135,end-start,.001,-Math.sin(a)*(start+end)/2,.059+Math.cos(a)*(start+end)/2,.077,0,0,a);
}
export function instrument(W,x,y,z) {
  const pos=W.gruppe(s=>s.kasten('schwarz',.00145,1,.001,0,.5,0),x,y,z+.077);
  return v=>{
    const a=winkel(v),d=.063/Math.cos(a);
    pos.position.set(x-d*Math.sin(a),y+.122,z+.077);pos.rotation.z=a;pos.scale.y=.133-d;
  };
}
export function display(W,x,y,z,b,h,rot=false,rx=0) {
  const tex=leinwand(512,144,()=>{}),g=tex.image.getContext('2d');
  const fl=W.eben(new THREE.PlaneGeometry(b,h),leuchten({map:tex}),x,y,z);
  fl.rotation.x=rx;
  let alt;
  return wert=>{
    if(alt===wert)return;alt=wert;
    g.fillStyle=rot?'#241820':'#b6bca5';g.fillRect(0,0,512,144);
    g.textBaseline='middle';g.font='bold 119px monospace';g.textAlign='right';
    g.fillStyle=typeof rot==='string'?rot:rot?'#ff5257':'#14201e';g.fillText(wert,482,78,456);tex.needsUpdate=true;
    fl.visible=wert!=='';
  };
}
export function knopf(text,tun,haupt=false,fest) {
  return {text:typeof text==='function'?text:()=>text,tun,haupt,fest};
}
export const tasten=(...liste)=>({art:'knoepfe',liste});
export class Messplatz extends Aufbau {
  extra=knopf('Abbauen',()=>this.abbauen());
  regler(name,key,min,max,stufe,einheit,n=0,stelle) {
    return {art:'regler',name,min,max,stufe,lies:()=>this[key],stelle:stelle||((v)=>{this[key]=v;}),text:v=>zahl(v,n)+' '+einheit};
  }
  wahl(name,key,werte,stelle) {
    return {art:'wahl',name,werte,lies:()=>this[key],stelle:stelle||((i)=>{this[key]=i;})};
  }
  schalter=knopf(()=>this.an?'Ausschalten':'Einschalten',()=>{this.an=!this.an;});
  get laeuft(){return this.an && (!this.anschluss || (this.steck===1 && this.anschluss.S.ein));}
  schritt(dt) {
    const neu=this.pflege(dt);
    if(neu===null)return false;
    const aktiv=this.app.steuerung.raum===this.raum;
    if(aktiv || neu || this.letzterStrom!==this.laeuft){
      this.letzterStrom=this.laeuft;
      return this.aktualisiere(Math.min(.12,dt)) || neu || this.app.geraeteplatz.geraet===this;
    }
    return false;
  }
}
