import assert from 'node:assert/strict';
import { sonnenhoehe,helligkeit } from '../js/tageszeit.js';
import { wechselnetz,beispiele } from '../js/stecknetz.js';
import { strom,energie,dauer,L,R } from '../js/spulenenergie.js';

const nahe=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,x+' ≠ '+y);
const juni=h=>Date.UTC(2026,5,21,h),dez=h=>Date.UTC(2026,11,21,h);
// Am lokalen Sonnenmittag beträgt die Höhe 90° − Breite ± Achsneigung.
const mittag=tag=>Math.max(...Array.from({length:61},(_,m)=>sonnenhoehe(tag(11)+m*60000)));
nahe(mittag(juni),90-48.68+23.44,.05);
nahe(mittag(dez),90-48.68-23.44,.05);
for(const h of [5,18]){
  nahe(helligkeit(juni(h)),1);
  nahe(helligkeit(dez(h)),0);
}
for(const tag of [juni,dez]){
  let alt=0;
  for(let t=tag(0);t<tag(24);t+=10000){
    const neu=helligkeit(t);
    assert(neu>=0&&neu<=1&&Math.abs(neu-alt)<.005);
    assert(t<tag(11)?neu>=alt:neu<=alt);
    alt=neu;
  }
}
nahe(strom(L/R,0,28,true),.1*(1-1/Math.E));
nahe(energie(.06),4*energie(.03));
for(const i of [.01,.03,.06,.1]){
  const t=dauer(i);
  nahe(strom(0,i,24,false),i);
  assert(strom(t*.5,i,24,false)>0);
  nahe(strom(t,i,24,false),0);
  nahe(strom(2*t,i,24,false),0);
}
for(const form of [0,1,2]){
  const r=wechselnetz(beispiele[0],6,50,form);
  nahe(r.V,6,.001);nahe(r.I,.06,.00001);nahe(r.leistung[1],.36,.0001);
  assert.equal(r.ausgang.length,256);
  assert(r.ausgang.some(u=>u<0)&&r.ausgang.some(u=>u>0));
  const aus=wechselnetz(beispiele[0].slice(1),6,50,form);
  assert.equal(aus.I,0);
}
for(const f of [1,50,200,1000]){
  const w=2*Math.PI*f;
  const rc=wechselnetz(beispiele[2],6,f),rl=wechselnetz(beispiele[3],6,f);
  nahe(rc.V,6/Math.hypot(1,w*10000*.00022),.001);
  nahe(rl.V,600/Math.hypot(120,w*.1),.027);
  nahe(rl.V,100*rl.I);
}
const kurz=wechselnetz([...beispiele[0],{art:'rot',a:9,b:33}],6,50);
assert(kurz.kurz&&kurz.I===0&&!kurz.ausgang.length);
const ohneMessung=wechselnetz(beispiele[1].slice(0,-1),6,50);
assert(ohneMessung.V===null&&!ohneMessung.ausgang.length);
const diode=wechselnetz([{art:'D',a:10,b:11},...beispiele[3].slice(1)],6,50);
assert(Math.min(...diode.ausgang)>-.00001&&Math.max(...diode.ausgang)>7);
console.log('Tagesverlauf, Entladung, drei Signalformen, RC- und RL-Filter, Diode und Kurzschluss geprüft.');
