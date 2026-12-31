import assert from 'node:assert/strict';
import { H, R, Modellgas, amplitude, dt } from '../js/modellgas.js';

function pruefeRohr(g){
  assert.ok(Math.abs(g.verteilung.reduce((n,x)=>n+x,0)-112)<1e-8);
  assert.ok(Number.isFinite(g.energie)&&g.energie>=0);
  for(const p of g.kugeln){
    assert.ok(p.y>=g.boden+p.r&&p.y<=H-p.r);
    assert.ok(Math.hypot(p.x,p.z)+p.r<=R+1e-10);
  }
}
const a=new Modellgas(),b=new Modellgas();
assert.deepEqual([0,1,2].map(art=>a.kugeln.filter(p=>p.art===art).length),[100,8,4]);
assert.ok(a.hoehe<.01);
for(const f of [20,40,60,90])assert.ok(amplitude(75,f,false)<amplitude(75,50,false));
const hub=amplitude(60,50,true);
// Gleiche Bahn bei unterschiedlich aufgeteilten Bildschirm-Zeitschritten.
a.schritt(dt*120.5,hub,50);
for(let i=0;i<10;i++)b.schritt(dt*12.05,hub,50);
assert.deepEqual(a.kugeln,b.kugeln);
for(const box of [false,true]){
  const g=new Modellgas();
  function messung(prozent,f=50){
    let h=0,E=0;
    for(let i=0;i<28;i++){
      g.schritt(.12,amplitude(prozent,f,box),f);
      pruefeRohr(g);
      if(i>=16){h+=g.hoehe/12;E+=g.energie/12;}
    }
    return {h,E};
  }
  const wenig=messung(30),viel=messung(80);
  assert.ok(wenig.h>.01&&viel.h>wenig.h&&viel.E>wenig.E);
  messung(100,90);
  messung(0);
  assert.ok(g.hoehe<.01&&g.energie<1e-7);
}
console.log('Modellgas geprüft, beide Antriebe, Kugelbahnen, Höhenverteilung und Energie');
