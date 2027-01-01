// Rechenmodelle und Verweise der Schränke 2, 4, 5 und 6 in A316
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LABOR, FACHLICHT } from '../js/laborauftraege.js';
import { LABORBILD } from '../js/tafellichtlabor.js';
import { GROSSBILD2 } from '../js/tafelgross2.js';
import { RAD, C, DM, MW, antenne, dipollicht, pendelschritt, energie, spalt, lautsprecher,
  winkelspannung, huellkurve, modulation, mikrowelle, ablenkung, newton, spiegelweg, drehstrecke, phase, streifen } from '../js/laborphysik.js';
import { spektrum } from '../js/wellenoptik.js';

const nahe=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,x+' ≠ '+y);
const aufgaben=Object.values(LABOR).flat(), ids=new Set(aufgaben.map(v=>v.id));
assert.equal(ids.size,aufgaben.length);assert(ids.size>=123);
assert.deepEqual(LABOR.schalllabor.map(v=>v.id),['ultradoppel','ultraeinzel']);
assert.deepEqual(LABOR.lautsprecherpaar.map(v=>v.id),['schallpaar']);
assert.deepEqual(LABOR.mikrolabor.slice(9).map(v=>v.id),['mwam','mwsprache']);
for(const w of [-140,-60,0,60,140])nahe((winkelspannung(w)-5)*28,w);
const wasser=['mhdboot','elektrolyse'];assert.ok(wasser.every(id=>GROSSBILD2[id])); // ihre Tafelbilder stehen in tafelgross2.js
assert.deepEqual(ids,new Set([...Object.keys(LABORBILD),...wasser]));
for(const v of aufgaben)assert(v.schritte.length>=2 && v.titel && v.frage);
const katalog=JSON.parse(readFileSync(new URL('../daten/blaetter.json',import.meta.url)));
for(const k of ['dipol','schall4','mikrowelle','newtonglas','interferometer','doppelpendel','amton',
  'mikroskop6','mwreflex','mwgitter6','mwbrechung','drehspiegel','woelbspiegel','hfgenerator','wellenbad','phasenlicht'])
  assert(ids.has(katalog[k][3]),k);
assert.equal(katalog.gasmodell376[3],'gasmodell376');
assert.equal(katalog.amsinus[3],'mwam');
assert.equal(katalog.amton[3],'mwsprache');
assert.equal(katalog.schallpaar[3],'schallpaar');
const p={a:.12,b:0,va:0,vb:0,laenge:75,kopplung:1.6};
const e=()=>energie(p.a,p.va,.75)+energie(p.b,p.vb,.75)+.325*p.kopplung*(.75*(Math.sin(p.a)-Math.sin(p.b)))**2/2;
const start=e();let rechts=0;
for(let i=0;i<2000;i++){
  pendelschritt(p,.01);
  rechts=Math.max(rechts,energie(p.b,p.vb,.75));nahe(e(),start,.00016);
}
assert(rechts>.91*start);
nahe(newton(0,1,0,589),0);nahe(newton(Math.sqrt(.589),1,0,589),0);nahe(newton(0,1,589/4,589),1);
nahe(spalt(0,6,35,8.6),1);nahe(spalt(Math.asin(8.6/70)/RAD,6,35,8.6),0);
nahe(spalt(Math.asin(8.6/12.5)/RAD,12.5,0,8.6),0);
nahe(lautsprecher(0,1000,180,.8).amplitude,0);
nahe(dipollicht(90,55),0);nahe(dipollicht(180,55),.5);assert(dipollicht(0,150)<dipollicht(0,55));
for(const [i,eps] of [81,42.5,25,21,3].entries()){
  const m=antenne(i,30,21,DM/2/Math.sqrt(eps));
  nahe(m.f,434);nahe(m.licht,1);nahe(m.n**2,eps);nahe(antenne(i,0,21,DM/2).licht,1);
}
nahe(mikrowelle(9,0,{spitze:.65}),.65);
nahe(mikrowelle(10,0,{pegel:.5,gain:250}),.75);
nahe(mikrowelle(10,0,{pegel:1,gain:1000}),2);
nahe(huellkurve(-1.5).aus,-.5);
nahe(MW,3.17,.01);nahe(mikrowelle(0,20,{hohl:0}),2.3);nahe(mikrowelle(0,20,{hohl:1}),.82);
nahe(mikrowelle(1,15,{}),.17,.005);assert(mikrowelle(2,5,{})<.03);
nahe(mikrowelle(3,43,{einfall:43}),1.7);nahe(mikrowelle(4,MW/2,{}),0);
nahe(mikrowelle(5,0,{reflex:0}),0);nahe(mikrowelle(5,90,{reflex:0}),1.5);
nahe(mikrowelle(6,Math.asin(MW/5)/RAD,{breite:5}),0);
nahe(mikrowelle(7,ablenkung(2),{prisma:2}),1.5);
for(const i of [1,3])nahe(mikrowelle(8,Math.asin(i*MW/16)/RAD,{}),0);
for(let i=0;i<100;i++){const m=modulation(i/10000,500,.4,250);nahe(m.nf,m.aus);}
const m=modulation(.0015,500,1,1000);nahe(m.huelle,-1);nahe(m.aus,0);
// Der zusätzliche 45°-Spiegel muss beide Strahlen in derselben Ebene falten.
{
  const {a,f,h,D,L,U,E,F,laser,teiler,schirm}=drehstrecke();
  const dist=(A,B)=>Math.hypot(...A.map((v,i)=>v-B[i]));
  nahe(a,12.1);nahe(f,5);nahe(dist(D,L),f);nahe(dist(L,U)+dist(U,E),7.1);
  nahe(dist(laser,F)+dist(F,D),a);nahe(dist(laser,teiler),.15);nahe(dist(teiler,schirm),.15);
  nahe(U[0]+U[2],F[0]+F[2]);
  for(const [u,v,w] of [[D,U,E],[D,F,laser]]){
    nahe((v[0]-u[0])/dist(v,u),(v[2]-w[2])/dist(v,w));
    nahe((v[2]-u[2])/dist(v,u),(v[0]-w[0])/dist(v,w));
  }
  for(const p of [D,L,U,E,F,laser,teiler,schirm])nahe(p[1],h);
  nahe(8*Math.PI*440*a*a/(spiegelweg(440,a)/1000),C,1e-5);
}
nahe(spiegelweg(440,12.1),5.4,.02);nahe(phase(1)/RAD,72,.06);nahe(phase(1)/2/Math.PI*10,2,.002);
nahe(phase(C/60e6),2*Math.PI);nahe(streifen(.3164),1);
for(const [quelle,nm] of [[4,589],[5,656.3],[6,587.6]])assert(spektrum(nm,quelle,.12)>.95);
for(const k of ['wanne4','plan4','rund4','klapp4','fabbild4','fehler4','geradsicht4','hohl4','schmal4','umkehr4','vollprisma4','analysator4','filter4','blitz4'])
  assert(Object.values(FACHLICHT).flat().some(v=>v.id===katalog[k][3]),k);
const {snell, bildlage, schnittweite, index, prisma, geradsicht, scheinfrequenz, mischung}=await import('../js/lichtwege.js');
nahe(snell(0,1.333,1),0);
nahe(snell(snell(40,1.333,1),1,1.333),40);
assert(snell(48.6,1.333,1)>80);
assert.equal(snell(48.7,1.333,1),null);
assert.equal(snell(45,1.516,1),null);
nahe(bildlage(100,50).m,2);
nahe(bildlage(150,300).m,-1);
nahe(schnittweite(0),150);
assert(schnittweite(36)<schnittweite(28)&&schnittweite(28)<schnittweite(10));
nahe(index(486.1,1.55982,.028)-index(656.3,1.55982,.028),.028);
nahe(prisma(589.3,0),0);
assert(prisma(486,2)-prisma(656,2)>prisma(486,1)-prisma(656,1));
nahe(geradsicht(589.3),0);
assert(geradsicht(436)*geradsicht(656)<0);
const {glasweg,schirmtreffer,grad,GLASKANTE}=await import('../js/lichtwege.js');
assert.equal(glasweg(30,405).aus,null);
assert.notEqual(glasweg(30,650).aus,null);
assert(glasweg(32,405).delta>glasweg(32,680).delta);
for(const nm of [405,532,589.3,650,680]){
  const a=Math.asin(index(nm,1.52,.009)/2)/grad;
  const mitte=glasweg(a,nm);
  nahe(mitte.beta,30);nahe(mitte.gamma,30);nahe(mitte.aus,a);
  nahe(mitte.delta,2*a-60);
  for(const d of [-.5,.5])assert(glasweg(a+d,nm).delta>mitte.delta);
  for(let i=140;i<=760;i++){
    const alpha=i/10,s=glasweg(alpha,nm),total=s.aus===null;
    assert.equal(total,s.gamma>s.grenze);
    if(alpha>=31)assert(!total);
    const abstand=([x,z],phi)=>x*Math.cos(phi*grad)+z*Math.sin(phi*grad);
    nahe(abstand(s.weg[1],alpha-60),GLASKANTE*Math.sqrt(3)/4);
    if(total){
      nahe(abstand(s.weg[2],alpha+60),GLASKANTE*Math.sqrt(3)/4);
      nahe(s.delta,60+2*alpha);
    }
    const [phi,r]=total?[87,.26]:[38,.399],{punkt,u}=schirmtreffer(s,phi,r);
    nahe(abstand(punkt,phi),r);
    nahe(abstand(punkt,phi+90),u);
    assert(Math.abs(u)<.12);
  }
}
for(const f of [960,480,320])nahe(scheinfrequenz(960,f),0);
nahe(scheinfrequenz(960,948),.2);
nahe(scheinfrequenz(960,972),-.2);
assert.deepEqual(mischung(4,5),mischung(5,4));
assert(mischung(4,5)[1]>.8);
console.log(ids.size+' Laboraufträge, Geräteblätter, Schwingungen, Wellen, Lichtwege und Spektren geprüft.');
