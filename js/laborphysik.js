// Einheiten an den Bedienelementen. Rechnungen für die beiden Lichtwege in SI.
const { PI, sin, cos, sqrt, hypot, exp, asin, min, max } = Math;
export const RAD=PI/180, C=299792458, DM=C/434e6*100, MW=C/9.45e9*100;
export const MEDIEN=['Wasser','Glycerin','Ethanol','Aceton','Speiseöl'];
export function antenne(medium,pegel,h,l) {
  const eps=[81,42.5,25,21,3][medium];
  const n=1+(sqrt(eps)-1)*min(1,max(0,(pegel-h)/1.6+.5));
  const halb=DM/(2*n), r=l/halb;
  return {halb,n,f:434/r,licht:1/(1+16*(r-1/r)**2)};
}
export function dipollicht(w,d) {
  const p=(55*cos(w*RAD)/d)**2;
  return p/(1+p);
}
// Gleichstrom der Hochfrequenzdiode im Empfangsdipol in mA. Schwache Signale wachsen mit der Leistung, starke langsamer
export function diodenstrom(w,d) {
  const p=(32*cos(w*RAD)/d)**2;
  return 3*p/(1+p);
}
export function pendelschritt(p,dt) {
  // Gekoppelte Stabpendel mit konzentrierten Massen und horizontaler Feder als Ersatz für den Koppelfaden.
  const l=.75,m=p.laenge/100;
  for(let t=0;t<dt;){
    const h=min(.002,dt-t),k=p.kopplung*(m*sin(p.b)-l*sin(p.a));
    p.va+=h*(k*cos(p.a)-9.81*sin(p.a))/l;
    p.vb+=h*(-k*cos(p.b)-9.81*sin(p.b))/m;
    p.a+=h*p.va;p.b+=h*p.vb;t+=h;
  }
}
export const energie=(w,v,l)=>.325*((v*l)**2/2+9.81*l*(1-cos(w)));
export function spalt(w,b,d,lambda) {
  const q=PI*sin(w*RAD)/lambda;
  return (q?sin(q*b)/(q*b):1)*cos(q*d);
}
export function lautsprecher(x,f,phase,d) {
  const weg=hypot(1.2,x+d/2)-hypot(1.2,x-d/2);
  return {weg,amplitude:Math.abs(cos(PI*f*weg/344+phase*RAD/2))};
}
export const winkelspannung=w=>5+w/28; // PHYWE 13903.99, Bereich −140° bis +140°
export function modulation(t,f,pegel,gain) {
  return huellkurve(sin(2*PI*f*t)*pegel*.006*gain);
}
export function huellkurve(nf) {
  const huelle=1+max(-2,min(2,nf));
  return {nf,huelle,aus:Math.abs(huelle)-1};
}
export const PRISMEN=['ohne Prisma','leer','Kunststoff','Sand'];
export const ablenkung=i=>2*asin([1,1.04,1.42,1.58][i]*.5)/RAD-60;
export const PLATTEN=['Luft','Papier','Holz','Glas','Styropor','Metall'];
export function mikrowelle(i,x,p) {
  // Näherungen an die gemessenen Spannungen. Demodulation der AM wird getrennt berechnet.
  switch(i){
    case 0:return (p.hohl?.82:2.3)*(20/x)**2.32;
    case 1:return .3*exp(-((x/20)**2));
    case 2:return [1,.93,.65,.76,.98,.014][x];
    case 3:return 1.7*exp(-(((x-p.einfall)/8)**2));
    case 4:return 1.7*sin(2*PI*x/MW)**2;
    case 5:return 1.5*(p.reflex?cos(x*RAD):sin(x*RAD))**2;
    case 6:return p.kante?1.6/(1+exp(-x/9)):1.6*spalt(x,p.breite,0,MW)**2;
    case 7:return 1.5*exp(-(((x-ablenkung(p.prisma))/10)**2));
    case 8:return 1.7*spalt(x,1,8,MW)**2;
    case 9:return p.spitze;
    case 10:return min(2,p.pegel*.006*p.gain);
  }
}
// r in mm, R in m, Spalt und Wellenlänge in nm
export const newton=(r,R,d,nm)=>sin(2*PI*(d+500*r*r/R)/nm)**2;
export const spiegelweg=(f,a)=>4*PI*f*a*2*a/C*1000;
export const phase=s=>2*PI*60e6*s/C;
export const streifen=(x,nm=632.8)=>2000*x/nm;

// Drehspiegel: Koordinaten relativ zum hinteren Tisch in A316, alles in m.
// Der Planspiegel x + z = D.x + U.z faltet BEIDE Strahlen. Spiegelt man
// den Laseraustritt an dieser Geraden, entsteht die gerade Schulstrecke.
// Ungefalteter Aufbau. Für die Abbildung vom Endspiegel auf die Skala
// gelten g = a-f und b = a+f, also 1/f = 1/g + 1/b.
export function geradeStrecke(){
  const f=2.8,a=f*(1+Math.SQRT2),h=.21,x=.17,z=.22,d=.34,winkel=Math.asin(d/a);
  const D=[x,h,z],L=[x,h,z-f],E=[x,h,z-a],laser=[x-d,h,z-a*Math.cos(winkel)];
  const teiler=[x-d+.15*Math.sin(winkel),h,laser[2]+.15*Math.cos(winkel)];
  return {a,f,h,D,L,E,laser,teiler,schirm:[teiler[0]-.21,h,teiler[2]],winkel,gerade:true};
}
export function drehstrecke(){
  const a=12.1, f=5, h=.21, x=.17, z=.22, l=6.52, d=.34;
  const D=[x,h,z], L=[x,h,z-f], U=[x,h,z-l], E=[x+a-l,h,z-l];
  const b=Math.sqrt(a*a-d*d), v=l*d/(b+d);
  const F=[x-v,h,U[2]+v], laser=[x+b-l,h,U[2]+d];
  const teiler=[laser[0]-.15*b/a,h,laser[2]-.15*d/a];
  return {a,f,h,D,L,U,E,F,laser,teiler,schirm:[teiler[0],h,teiler[2]+.15],winkel:Math.atan2(d,b)};
}
