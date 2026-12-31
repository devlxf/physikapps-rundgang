import assert from 'node:assert/strict';
import { teiler,bruecke,gleichrichter,schwingkreis,STE } from '../js/stephysik.js';
import { filter,proben,signal } from '../js/fluoreszenz.js';
import { LABORBILD } from '../js/tafellichtlabor.js';
import { readFileSync } from 'node:fs';

const nahe=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' ≠ '+y);
const leer=teiler(6,1000,1000),mit=teiler(6,1000,1000,1000);
nahe(leer.U2,3);
nahe(mit.U2,2);
nahe(mit.P1+mit.P2+mit.U2**2/1000,6*mit.I);
nahe(teiler(3,1000,1000).P1*4,leer.P1);
for(const u of [1,3,6])nahe(bruecke(u,1000,2000,300,600).differenz,0);
assert(bruecke(6,1000,1000,1300,680).differenz>0);
for(const b of [false,true]){
  const roh=gleichrichter(6,b,0);
  nahe(roh.kurve[100],6*Math.SQRT2-(b?1.4:.7));
  nahe(roh.kurve[300],b?roh.kurve[100]:0);
  nahe(gleichrichter(0,b,220).mittel,0);
  let vorher=roh;
  for(const c of [10,47,220]){
    const aktuell=gleichrichter(6,b,c);
    assert(aktuell.mittel>vorher.mittel&&aktuell.welligkeit<vorher.welligkeit);
    vorher=aktuell;
  }
}
assert(gleichrichter(6,true,47).welligkeit<gleichrichter(6,false,47).welligkeit);
const resonanz=f=>schwingkreis(f,.1,4e-6,270,6);
const f0=resonanz(150).f0;
nahe(resonanz(f0).phase,0);
nahe(resonanz(f0).UR,6);
assert(resonanz(f0).I>resonanz(f0+100).I&&resonanz(f0-100).phase<0);
nahe(schwingkreis(f0,.1,8e-6,270,6).f0,f0/Math.SQRT2);
for(const [j,p] of proben.entries()){
  assert(p[2]>p[1]);
  for(const [i,[,a,b,d,k]] of filter.entries()){
    assert(a<b&&b<d&&d<=k);
    const q=signal(i,j);
    assert(q>=0&&q<=1&&(i===j?q>.5:q<.05));
  }
}
const data=JSON.parse(readFileSync(new URL('../daten/blaetter.json',import.meta.url)));
for(const id of ['ploemopak',...STE.map(v=>v.id)]){
  assert.equal(data[id][3],id);
  assert(LABORBILD[id]);
}
console.log('STE-Schaltungen, Filter, Modellproben und Geräteblätter geprüft.');
