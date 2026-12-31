// Sonnenhöhe für den Standort der Schule in Heidenheim. UTC vermeidet
// Sprünge bei der Zeitumstellung und funktioniert auch in anderen Zeitzonen.
const rad=Math.PI/180,breite=48.68*rad,laenge=10.15;
export function sonnenhoehe(ms){
  const tage=(ms-Date.UTC(2000,0,1,12))/86400000;
  const M=(357.529+.98560028*tage)*rad;
  const l=(280.459+.98564736*tage+1.915*Math.sin(M)+.020*Math.sin(2*M))*rad;
  const e=(23.439-.00000036*tage)*rad;
  const deklination=Math.asin(Math.sin(e)*Math.sin(l));
  const alpha=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l));
  const h=(280.46061837+360.98564736629*tage+laenge)*rad-alpha;
  return Math.asin(Math.sin(breite)*Math.sin(deklination)+Math.cos(breite)*Math.cos(deklination)*Math.cos(h))/rad;
}
export function helligkeit(ms){
  // Bürgerliche Dämmerung bis zur tief stehenden Sonne.
  const t=Math.max(0,Math.min(1,(sonnenhoehe(ms)+6)/13));
  return t*t*(3-2*t);
}
