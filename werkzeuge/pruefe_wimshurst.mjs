// node werkzeuge/pruefe_wimshurst.mjs
import assert from 'node:assert/strict';
import { Ladung } from '../js/ladung.js';

function bisZumFunken(optionen={}, dt=.005) {
  const m=Object.assign(new Ladung(),optionen);
  let t=0, maximum=0, laden=false;
  while (!m.funke && t<30) {
    m.schritt(dt); t+=dt;
    maximum=Math.max(maximum,Math.abs(m.spannung));
    if(!m.geschlossen) assert.equal(m.richtung,0);
    if(m.richtung===m.pol) laden=true;
  }
  assert.ok(m.funke>0);
  assert.equal(laden,m.geschlossen);
  assert.equal(m.richtung,m.geschlossen ? -m.pol : 0);
  assert.equal(m.spannung,0);
  assert.ok(maximum<3*m.spalt && maximum>3*m.spalt-12*dt);
  return t;
}
const zeit=bisZumFunken();
assert.ok(bisZumFunken({tempo:2}) < zeit);
assert.ok(bisZumFunken({spalt:2.2}) > zeit);
assert.ok(bisZumFunken({abstand:2}) > zeit);
assert.ok(bisZumFunken({geschlossen:false}) < zeit);
assert.equal(bisZumFunken({pol:-1}),zeit);
for(const dt of [1/120,1/60,1/30,.1]) assert.ok(Math.abs(bisZumFunken({},dt)-zeit)<dt+.005);
const m=new Ladung();
m.schritt(.7);
m.geschlossen=false; m.an=false;
const vorher=m.platte;
m.abstand=10; m.schritt(.1);
assert.ok(Math.abs(m.platte-vorher)<.002*vorher);
assert.equal(m.richtung,0);
m.umpolen();
assert.equal(m.platte,0); assert.equal(m.maschine,0);
console.log('Wimshurst – Ladezeit, Zündung, Polung, Schalter und Bildraten geprüft.');
