// node werkzeuge/pruefe_quanten.mjs
import assert from 'node:assert/strict';
import { LEDs, kennlinie, neon } from '../js/quantenmodell.js';

for(const [i,[nm,,,schwelle]] of LEDs.entries()){
  assert.equal(kennlinie(i,0).i,0);
  assert.equal(kennlinie(i,schwelle).licht,0);
  const an=kennlinie(i,schwelle+.01);
  assert.ok(an.licht>0 && Math.abs(an.ud-schwelle)<1e-6,nm+' nm');
  let alt=0;
  for(let j=0;j<=600;j++){
    const {u,i:strom,ud}=kennlinie(i,j/100);
    assert.ok(ud>=alt-1e-9 && strom>=0 && strom<=.020001);
    assert.ok(Math.abs(u-ud-100*strom)<1e-8);
    assert.ok(u<=j/100+1e-8);
    alt=ud;
  }
}
for(const [u,n] of [[0,0],[30,1],[48,2],[68,3]])assert.equal(neon(2.06,u,7.94).zonen.length,n);
const strom=u=>neon(2.06,u,7.94).ua;
const maxima=[];
for(let j=1;j<800;j++){
  const u=j/10;
  if(strom(u)>strom(u-.1)&&strom(u)>strom(u+.1))maxima.push(u);
}
assert.equal(maxima.length,4);
for(let i=1;i<maxima.length;i++)assert.ok(Math.abs(maxima[i]-maxima[i-1]-18.5)<1);
assert.equal(neon(0,80,5).ua,0);
assert.equal(neon(1.5,4,8).ua,0);
assert.ok(neon(1.5,39,5).ua<neon(2.06,39,5).ua);
console.log('Sechs LED-Kennlinien, Vorwiderstand, Strombegrenzung, Neon-Leuchtzonen und Maxima geprüft.');
