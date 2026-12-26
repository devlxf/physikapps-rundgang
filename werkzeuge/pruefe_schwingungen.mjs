import assert from 'node:assert/strict';
import { lc, laden, induktion, haltekraft } from '../js/schwingung.js';

const nah=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
const L=630,C=40e-6,U=8,T=2*Math.PI*Math.sqrt(L*C);
nah(T,.9974,.0002);
nah(laden(0,U,C,.4),U*(1-Math.exp(-1)));
nah(lc(T,U,L,C,0).u,U);
nah(lc(T/4,U,L,C,0).i,U*Math.sqrt(C/L));
nah(lc(T,U,L,4*C,0).u,-U);
for(const l of [315,630,1260])for(const c of [20e-6,40e-6,80e-6,160e-6]){
  for(const r of [0,300,900,2000]){
    let alt=.5*c*U**2;
    for(let n=0;n<=600;n++){
      const {u,i}=lc(n/100,U,l,c,r);
      const energie=.5*c*u*u+.5*l*i*i;
      if(r===0)nah(energie,alt);
      assert.ok(energie<=alt+1e-12 && energie>=0);
      alt=energie;
    }
  }
}
assert.deepEqual(induktion(0,3,7),{rate:0,licht:0});
assert.equal(induktion(85,0,10).rate,0);
assert.equal(induktion(85,8,10).rate,0);
assert.ok(induktion(85,3,10).rate>0);
assert.ok(induktion(85,3,10).licht>induktion(85,3,30).licht);
assert.equal(induktion(85,3,42).licht,0);
nah(haltekraft(1013),0);
nah(haltekraft(13),250*Math.PI);
nah(haltekraft(13,1013,.2),4*haltekraft(13));
console.log('LC-Kreis, Tesla und Magdeburger Halbkugeln geprüft.');
