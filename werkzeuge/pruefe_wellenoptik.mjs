// Nur Rechenmodelle und Aufgaben aus A316-5. Aufruf mit node werkzeuge/pruefe_wellenoptik.mjs
import assert from 'node:assert/strict';
import { WE, LASERVERSUCHE, LICHTVERSUCHE } from '../js/schrankoptikversuche.js';
import { US, ultraschall, LASER, BLENDEN, beugung, beugungsprofil, spektrum, HG, bildweite, ringlicht } from '../js/wellenoptik.js';

const versuche = [...WE, ...LASERVERSUCHE, ...LICHTVERSUCHE];
assert.equal(new Set(versuche.map(v => v.id)).size, 22);
assert.ok(versuche.every(v => v.frage && v.titel && v.schritte.length >= 3));
const nahe = (ist, soll, e = 1e-8) => assert.ok(Math.abs(ist-soll) < e, ist+' ≠ '+soll);
const u = (nr, winkel=0, q={}) => ultraschall({nr,winkel,stufe:1,alpha:30,pos:210,sender:200,horn:0,schaum:0,waerme:0,zeit:0,...q});
const l = US.lambda;
nahe(l*US.f/1000, 344);
for (let i=1;i<=13;i++) {
  assert.equal(WE[i-1].id,'we'+i);
  assert.equal(u(i,0,{stufe:0}),0);
  for (let a=-80;a<=80;a+=.5) {
    const v=u(i,a);assert.ok(v>=0 && Number.isFinite(v));
    nahe(v/3,u(i,a,{stufe:2}));
  }
}
assert.ok(u(1)>u(1,70));
assert.ok(u(2,0,{horn:3})>u(2,0,{horn:1}) && u(2,30,{horn:3})<u(1,30));
for(let a=10;a<=70;a+=10)assert.ok(u(3,-a,{alpha:a})>u(3,-a+5,{alpha:a}));
assert.ok(u(4)>u(4,0,{schaum:1}) && u(4,0,{schaum:1})>u(4,0,{schaum:2}));
assert.ok(u(5,4,{waerme:1})>u(5,0,{waerme:1}));
for(const nr of [6,12,13]) {
  const d=nr===6?l:l/2, pos=nr===6?210:25;
  nahe(u(nr,0,{pos}),u(nr,0,{pos:pos+d}));
  assert.ok(Math.abs(u(nr,0,{pos})-u(nr,0,{pos:pos+d/2}))>.005);
}
assert.ok(u(7,6)<.01 && u(7,12)>.25);
assert.ok(u(8,5)<u(8,0)/3);
assert.ok(u(9,-20)>u(9,0) && u(9,0)>u(9,20) && u(9,20)>0);
const grad=s=>Math.asin(s)*180/Math.PI;
assert.ok(u(10,grad(l/100))<.01 && u(10,grad(l/50))>.4);
nahe(u(11,grad(l/25)),0);
console.log('WE 1 bis 13, Richtwirkung, Reflexion, Absorption, Brechung und Interferenz geprüft.');

for(const nm of LASER) for(const L of [550,800,890]) for(const glass of BLENDEN.flat()) {
  const [b,d,n]=glass, I=x=>beugung(x,L,nm,glass);
  const x=s=>L*Math.tan(Math.asin(s));
  for(const span of [8,16,40]){
    const {I:profil,spitzen}=beugungsprofil(span,L,nm,glass);
    assert(spitzen.some(p=>p.u===0&&p.hell===1));
    for(const {u,hell} of spitzen){
      const i=(u+.5)*2048;
      nahe(hell,I(u*span),1e-6);
      assert(hell>=profil[i-1]&&hell>=profil[i+1]);
      assert(spitzen.some(p=>p.u===-u));
    }
    if(n===24)assert.equal(spitzen.length,1+2*Math.floor(d*Math.sin(Math.atan(span/(2*L)))*1e6/nm));
  }
  nahe(I(0),1);nahe(I(.48),I(-.48));nahe(I(x(nm*1e-6/b)),0);
  if(n>1) {
    nahe(I(x(nm*1e-6/(n*d))),0);
    assert.ok(I(x(nm*1e-6/d))>.38);
  }
}
// Die erste Interferenz-Nullstelle wandert auf dem vergrößerten Schirm mit d.
const ziel=(l,nm,d)=>l*Math.tan(Math.asin(nm*1e-6/(2*d)));
for(const nm of LASER)for(const l of [550,800,890]){
  const innen=ziel(l,nm,.75),aussen=ziel(l,nm,.5);
  assert(innen<aussen);
  nahe(beugung(innen,l,nm,BLENDEN[0][1]),0);
  assert(beugung(innen,l,nm,BLENDEN[0][0])>.2);
  nahe(beugung(aussen,l,nm,BLENDEN[0][0]),0);
  assert(beugung(aussen,l,nm,BLENDEN[0][1])>.35);
}
nahe(bildweite(200,100),200);nahe(bildweite(300,100),150);
assert.equal(bildweite(150,150),Infinity);
assert.ok(bildweite(80,100)<0);
for(const [w,a] of HG)nahe(spektrum(w,0,.2),a);
assert.ok(spektrum(700,1)>spektrum(480,1));
assert.ok(spektrum(578,0,.3)<spektrum(578,0,2));
assert.ok(spektrum(453,2)>spektrum(500,2));
assert.ok(spektrum(450,3)>spektrum(450,0));
nahe(ringlicht(120,2500,546.1),ringlicht(240,5000,546.1));
assert.ok(Math.abs(ringlicht(180,2500,546.1)-ringlicht(180,2500,435.8))>.05);
console.log('Laser, Linsengleichung, Spektren und Glimmer geprüft. Alle 22 Aufgaben vorhanden.');
