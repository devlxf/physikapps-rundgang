import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WAERME,cw,wasser,mischung,feststoffe,elektrisch,abkuehlen,verdampfen,gasvolumen,kochzeit,kochen,waegung,proben,messdichte,ausdehnung,volumen,gamma,skalenwert } from '../js/thermodynamik.js';
import { versuchFuer } from '../js/zuordnung.js';
import { LABORBILD } from '../js/tafellichtlabor.js';

const nahe=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,x+' ≠ '+y);
const karten=JSON.parse(readFileSync(new URL('../daten/blaetter.json',import.meta.url)));
assert.equal(WAERME.length,8);
for(const v of WAERME){
  assert(v.schrank.length&&LABORBILD[v.id]&&Object.values(karten).some(b=>b[3]===v.id),v.id);
  for(const modell of v.teile)assert.equal(versuchFuer({modell}),v.id);
}
for(const t of [0,5,60,75]){
  for(const [j,[,c]] of feststoffe.entries()){
    const d=mischung(80,j,t);
    nahe(80*c*(90-d.probe),(150*cw+42)*(d.T-20));
    assert(d.probe>=d.T);
  }
  const heiz=elektrisch(6,180,t);
  nahe(heiz.I,3);nahe(heiz.E,t*18);nahe(heiz.E,(heiz.T-20)*(180*cw+100));
}
const k=abkuehlen(19,1800);
assert(k.glas>19&&k.glas<k.T&&k.T<75);
const n=verdampfen(25,600);
assert(n.m>0&&n.T< -195);nahe(n.dm+n.m,120);nahe(n.E/n.dm,200,.2);
for(const T of [20,30,50,80])nahe(gasvolumen(120,T)/(T+273.15),120/293.15);
for(const m of [300,700,1500])for(const P of [1000,2200]){
  const t=kochzeit(m,P),d=kochen(m,P,t+500);
  nahe(d.T,100);nahe(d.E,P*t);nahe(d.Q,80*m*cw);assert(d.eta>0&&d.eta<100);
}
assert.equal(messdichte([],20).rho,null);
for(const T of [10,20,30])for(const [i,[,rho,beta]] of proben.entries()){
  const m=[0,1,2].map(j=>waegung(j,i,T).m),d=messdichte(m,T);
  nahe(d.rho,rho/(1+beta*(T-20)),.00004);nahe(d.V,50*(1+gamma*(T-20)),.001);
  assert(!messdichte(m.slice(0,2),T).rho);
}
nahe(wasser(20),.9982,.0001);
const daten=Array.from({length:2501},(_,n)=>ausdehnung(n/100));
const minimum=k=>daten.reduce((a,b)=>a[k]<b[k]?a:b).T;
nahe(minimum('echt'),3.986,.01);nahe(minimum('schein'),5.78,.04);
for(const {T,echt,h} of daten){assert(h>0&&h<100);nahe((h-22)*skalenwert+T*gamma*volumen,echt);}
console.log('8 Gerätezuordnungen und Tafelbilder, Energiebilanzen, Gasgesetz, Dichtebestimmung und Ausdehnung geprüft.');
