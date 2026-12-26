// Kennlinienmodelle für die beiden Schülerexperimente. Die Spannungen in der
// letzten Spalte orientieren sich am ersten sichtbaren Licht in 3B 8482460.
export const LEDs = [
  [465,'Blau','#377bff',2.26],[560,'Grün','#57f838',1.72],[585,'Gelb','#ffd91e',1.67],
  [635,'Hellrot','#ff5527',1.51],[660,'Dunkelrot','#fc182a',1.44],[950,'Infrarot','#e2c6ff',1.00]
];
export function kennlinie(index,u) {
  // Exponentielle Näherung um den Leuchtbeginn bei 0,1 mA, in Reihe mit 100 Ω.
  // U = U_D(I) + R I. Begrenzung am Labornetzgerät auf 20 mA.
  const R=100, a=.057, i0=.0001/Math.expm1(LEDs[index][3]/a);
  const diode=i=>a*Math.log1p(i/i0);
  let lo=0,hi=Math.min(u,diode(.02));
  for(let n=0;n<40;n++){
    const v=(hi+lo)/2;
    if(v+R*i0*Math.expm1(v/a)>u)hi=v;else lo=v;
  }
  const ud=lo,i=i0*Math.expm1(ud/a);
  return {i,ud,u:ud+R*i,licht:i<.0000999?0:Math.min(1,.17+.16*Math.log(i/.0001))};
}

// Neon, P6.2.4.3. Normierte Verstärkerausgabe in V, keine absolute Stromkalibrierung.
// Anregungsabstand 18,5 V. U1 bestimmt den Elektronenstrom, U3 hält langsame
// Elektronen zurück. Endliche Energiebreite glättet die Maxima und Minima.
export function neon(u1,u2,u3) {
  const periode=18.5, energie=u2+u1-2, rest=Math.max(0,energie-u3);
  const phase=2*Math.PI*(energie-16-.36*u3)/periode;
  const kontrast=.87*(1-Math.exp(-u3/4.5));
  const ua= Math.min(10, .055*rest*(u1/1.6)**1.65*(1+kontrast*Math.cos(phase)));
  const zonen=[];
  for(let n=1;n*periode<energie && u1>0;n++){
    const x=n*periode/energie;
    zonen.push({x,licht:Math.min(1,(1-x)*12)*Math.min(1,u1/1.8)});
  }
  return {ua,zonen};
}
