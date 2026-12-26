// SI-Einheiten. Aufladen am 10-kΩ-Widerstand und freie gedämpfte Schwingung.
export function laden(u0,uNetz,c,dt){
  return uNetz+(u0-uNetz)*Math.exp(-dt/(1e4*c));
}
export function lc(t,u0,l,c,r){
  const a=r/(2*l),w2=1/(l*c)-a*a;
  // Die vorgegebenen Kombinationen liegen alle im Schwingfall.
  if(w2<=0)throw new RangeError('Dämpfung außerhalb des Schwingfalls');
  const w=Math.sqrt(w2),f=u0*Math.exp(-a*t),s=Math.sin(w*t)/w;
  return {u:f*(Math.cos(w*t)+a*s),i:f*s/l};
}
// Modell der vereinzelten sichtbaren Entladungen, keine HF-Zeitauflösung.
export function induktion(leistung,spalt,abstand){
  const antrieb=leistung/100, aktiv=spalt>0 && spalt<8*antrieb;
  const rate=aktiv?Math.min(4,1.08*(8*antrieb/spalt-1)**.55):0;
  const feld=aktiv?antrieb*Math.sqrt(spalt/3)/(1+(abstand/18)**2):0;
  return {rate,licht:Math.min(1,Math.max(0,(feld-.16)*2.2))};
}
export function haltekraft(druck,luft=1013,d=.1){
  return Math.max(0,luft-druck)*100*Math.PI*(d/2)**2;
}
