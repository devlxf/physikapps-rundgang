import assert from 'node:assert/strict';
import { RAEUME,SCHRAENKE,DREH,schrankAnschlag } from '../js/plan.js';
import { netz,beispiele,pruefeStecker } from '../js/stecknetz.js';

const begrenzt=[];
for(const p of SCHRAENKE){
  const r=RAEUME[p.raum],w=DREH[p.blick],b=(p.b<.7?p.b:p.b/2)-.004;
  for(const a of p.b<.7?[1]:[-1,1]){
    const max=schrankAnschlag(p,a),name=p.id+(a<0?' links':' rechts');
    assert(max>1.5&&max<=1.95,name);
    if(max<1.95)begrenzt.push(name);
    // Eckpunkte des Blatts und Vorderkante des Griffs unabhängig vom Anschlag transformieren.
    for(let i=0;i<=100;i++)for(const [x,z] of [[.002,0],[.002,.022],[b+.002,0],[b+.002,.022],[b-.045,.05]]){
      const theta=w+a*max*i/100;
      const X=p.x+(a>0?p.b:0)*Math.cos(w)+.002*Math.sin(w)-a*x*Math.cos(theta)+z*Math.sin(theta);
      const Z=p.z-(a>0?p.b:0)*Math.sin(w)+.002*Math.cos(w)+a*x*Math.sin(theta)+z*Math.cos(theta);
      assert(Math.min(X-r.x0,r.x1-X,Z-r.z0,r.z1-Z)>.005,name+' bei '+i+' %');
    }
  }
}
for(const t of ['A316-1 links','A316-7 rechts','A314-1 links','A314-7 rechts','A313-N4 rechts'])assert(begrenzt.includes(t),t);

const nahe=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,x+' ≠ '+y);
const draht=(a,b)=>({art:'blau',a,b});
const messung=(a,b,c=a,d=b)=>[{art:'Q+',a},{art:'Q−',a:b},{art:'V+',a:c},{art:'V−',a:d}];
for(const teile of beispiele)teile.forEach((t,i)=>assert.equal(pruefeStecker(teile.slice(0,i),t),''));
assert(pruefeStecker([],{art:100,a:7,b:8}));
assert(pruefeStecker(beispiele[0],draht(13,1)));
assert(pruefeStecker(beispiele[1],{art:'C',a:11,b:12}));
assert.equal(pruefeStecker([],{art:100,a:7,b:15}),'');
assert.equal(pruefeStecker(messung(0,1),{art:'Lampe',a:0,b:1}),'');
assert(pruefeStecker([...messung(0,1),draht(0,2)],{art:'Lampe',a:0,b:1}));
const lampe=netz(beispiele[0],6);
nahe(lampe.V,6);nahe(lampe.I,.06);nahe(lampe.leistung[1],.36);
nahe(netz(beispiele[0].slice(1),6).I,0);
nahe(netz(beispiele[1],6).V,3);
assert.equal(netz(messung(0,1,3,4),6).V,null);
assert.equal(netz([],6).fehlt,true);
const kurz=netz([...messung(0,1),draht(0,4),{a:4,b:5,art:'Schalter',zu:true},draht(5,1)],6);
assert(kurz.kurz&&kurz.I===0);
const reihe=[{art:100,a:0,b:1},draht(1,2),{art:100,a:2,b:3}];
nahe(netz([...reihe,...messung(0,3,3,1)],6).V,-3);
const parallel=[...reihe,...messung(0,3),{art:100,a:8,b:9},draht(0,8),draht(3,9)];
nahe(netz(parallel,6).I,.09);
const diode=[...messung(0,3),{art:'D',a:2,b:3},...reihe.slice(0,2)];
nahe(netz(diode,6).I,(6-.7)/105);
nahe(netz([...diode.slice(0,4),{art:'D',a:3,b:2},...reihe.slice(0,2)],6).I,0);
const speicher=new Map();
let r;
for(let i=0;i<2200;i++)r=netz(beispiele[2],6,.001,speicher);
nahe(r.V,6*(1-Math.exp(-1)),.001);
const spule=[...messung(0,1),{art:'L',a:0,b:1}];
nahe(netz(spule,6).I,.3);
nahe(netz(spule,6,.005).I,.15);
console.log('Türwege samt Griff, Anschläge, freie STE-Schaltungen und Zeitverhalten geprüft.');
