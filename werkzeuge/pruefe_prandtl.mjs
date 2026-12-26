import assert from 'node:assert/strict';
import { Drehimpuls, Hantelversuch, armhaltung, schulter, oberarm, unterarm, handlaenge } from '../js/drehimpuls.js';

const d = new Drehimpuls();
const nah = (a,b) => assert.ok(Math.abs(a-b) < 1e-10, a+' ≠ '+b);
function kippe(w) {
  d.ziel = w;
  for (let i=0; i<120; ++i) {
    d.schritt(1/60);
    nah(d.rad + d.omega * (d.traegheit + .06 + .05*Math.sin(d.alpha)**2),d.gesamt);
  }
  nah(d.achse,w);
}
kippe(90);
nah(d.phi,0);
d.andrehen(180);
nah(d.omega,0);
const L = d.gesamt;
assert.ok(L>0);
kippe(0);
nah(d.sitz,L);
kippe(-90);
nah(d.sitz,2*L);
kippe(90);
nah(d.touren,0);
d.neu();
d.andrehen(180);
kippe(90);
const n = d.touren;
assert.ok(n<0);
kippe(-90);
nah(d.touren,-n);
const alt = d.phi;
d.pause=true;
d.schritt(.1);
nah(d.phi,alt);
d.neu();
d.andrehen(-180);
kippe(90);
nah(d.touren,-n);
console.log('Prandtl · Drehimpuls, Wenden, Richtungswechsel, Pause und Neustart stimmen.');

const h=new Hantelversuch();
const abstand=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
for(const masse of [1,3,5])for(const start of [-5,0,12]){
  h.neu();
  h.masse=masse;
  h.andrehen(start);
  const L=h.gesamt;
  for(const ziel of [0,.5,1]){
    h.ziel=ziel;
    for(let i=0;i<65;i++){
      const alt=h.traegheit, einwaerts=h.weite>h.ziel;
      h.schritt(1/60);
      const {ellenbogen,griff}=armhaltung(h.weite);
      nah(abstand(schulter,ellenbogen),oberarm);
      nah(abstand(ellenbogen,griff),unterarm+handlaenge);
      nah(h.traegheit*h.omega,L);
      assert.ok(einwaerts?h.traegheit<=alt:h.traegheit>=alt);
    }
    nah(h.weite,ziel);
    if(ziel===0&&start)assert.ok(Math.abs(h.touren)>Math.abs(start));
  }
  nah(h.touren,start);
}
h.pause=true;
h.ziel=0;
const phi=h.phi;
h.schritt(.1);
nah(h.phi,phi);
nah(h.weite,1);
h.neu();
nah(h.touren,0);
console.log('Hanteln · Gelenke, Stillstand, Drehimpuls in beiden Drehrichtungen, Zwischenlagen und Pause stimmen.');
