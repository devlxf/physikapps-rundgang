// Rechenwege der Stationen aus A316, Schrank 7, und der beiden optischen Zusatzversuche.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ATOM } from '../js/atomauftraege.js';
import { schattenbild,neuesIon,paulSchritt,kristalle,bragg,wellenlaenge,zaehlrate,hg,frequenz,grenzspannung,fotostrom,
  steigung,h,e,abstand,sinus,balmer,rydberg,impulsrate,scheinfrequenz } from '../js/atomphysik.js';
import { geradeStrecke } from '../js/laborphysik.js';

const nah=(ist,soll,d=1e-8)=>assert.ok(Math.abs(ist-soll)<d,ist+' statt '+soll);
for(const [,d] of kristalle){
  for(const lambda of [138,154]){
    const theta=bragg(d,lambda);
    const rate=t=>zaehlrate(t,d,30,80);
    assert.ok(rate(theta)>rate(theta-.5)&&rate(theta)>rate(theta+.5));
    nah(zaehlrate(theta,d,30,0),3);
    for(const n of [1,2])nah(wellenlaenge(d,bragg(d,lambda,n),n),lambda);
  }
}
nah(bragg(201,154),22.53,.02);
const punkte=hg.filter(l=>grenzspannung(l)>0).map(l=>{
  const u=grenzspannung(l);
  for(const hell of [10,100]){
    nah(fotostrom(l,u,hell),0);
    assert.ok(fotostrom(l,u-.01,hell)>0&&fotostrom(l,u+.01,hell)>0);
  }
  return [frequenz(l),u];
});
assert.equal(punkte.length,4);
nah(fotostrom(578,0,100),0);
nah(steigung(punkte)*e*1e-12/h,1);
assert.equal(steigung([punkte[0],punkte[0]]),null);
for(const L of [350,500]){
  const g=546.1/sinus(abstand(546.1,L),L);
  nah(g,1e6/600);
  for(const n of [3,4,5,6]){
    const breite=abstand(balmer(n),L);
    assert.ok(breite>=100&&breite<=530);
    nah(rydberg(g*sinus(breite,L),n),10967758.34,1e-6);
  }
}
nah((impulsrate(2,5,6)-1.4)/(impulsrate(2,5,0)-1.4),.5);
nah(impulsrate(0,5,0),1.4);
for(const blitz of [30,32,34])nah(scheinfrequenz(1,blitz)*60,(32-blitz)*1.875);
const {a,f,D,E,L,laser}=geradeStrecke();
const dist=(u,v)=>Math.hypot(...u.map((x,i)=>x-v[i]));
nah(dist(laser,D),a);
nah(dist(D,E),a);
nah(dist(D,L),f);
nah(dist(D,L)+dist(L,E),a);
nah(1/(a-f)+1/(a+f),1/f);
// Dieselbe Bahn bei unterschiedlicher Schrittweite der Animation.
const ion=paulSchritt(neuesIon(),120,0,.48),klein=neuesIon();
for(let i=0;i<1200;i++)paulSchritt(klein,.1,0,.48);
assert(!ion.verloren);nah(ion.x,klein.x);nah(ion.y,klein.y);
for(const q of [0,1.15])assert(paulSchritt(neuesIon(),40,0,q).verloren);
assert.equal(ion.spur.length,193);
const normal=schattenbild(3,0,0),links=schattenbild(3,0,2),rechts=schattenbild(3,0,-2);
nah(links.winkel,-rechts.winkel);nah(links.fokus,rechts.fokus);
assert(links.fokus<normal.fokus&&links.fokus<schattenbild(5,0,2).fokus);
assert(schattenbild(3,.5,0).arm>normal.arm&&schattenbild(5,.5,0).arm<schattenbild(3,.5,0).arm);
assert(schattenbild(3,3,0).saum===Infinity&&schattenbild(3,0,0).saum===0);
nah(normal.groesse,schattenbild(5,0,0).groesse);
const blaetter=JSON.parse(readFileSync(new URL('../daten/blaetter.json',import.meta.url)));
const ids=Object.values(ATOM).flat().map(v=>v.id);
assert.equal(new Set(ids).size,18);
for(const id of [...ids,'speichenblitz','drehspiegellinks'])assert.equal(blaetter[id]?.[3],id,id);
console.log('Schrank 7, Stroboskop, direkter Drehspiegel und Geräteblätter geprüft.');
