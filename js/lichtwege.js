// Winkel zur Normalen in Grad, Wege in mm.
const {PI, sin, cos, asin, tan, sqrt, abs}=Math;
export const grad=PI/180;
export function snell(alpha,n1,n2){
  const s=n1*sin(alpha*grad)/n2;
  return abs(s)>1+1e-12?null:asin(Math.max(-1,Math.min(1,s)))/grad;
}
export function bildlage(f,g){
  const b=g===f?Infinity:f*g/(g-f);
  return {b,m:-b/g};
}
// Plankonvexe Modelllinse, ebene Seite zum parallelen Lichtbündel.
// Austritt am Kugelmantel, Fokusabstand bezogen auf dessen Scheitel.
export function schnittweite(h,f=150,n=1.516){
  if(abs(h)<1e-7)return f;
  const r=f*(n-1),a=asin(h/r),b=asin(n*h/r);
  return h/tan(b-a)+sqrt(r*r-h*h)-r;
}
// Zweiterm-Näherung nach Cauchy. nD und die Differenz nF − nC bestimmen die Kurve.
export function index(nm,nD,d){
  return nD+d*(nm**-2-589.3**-2)/(486.1**-2-656.3**-2);
}
export function prisma(nm,fuellung){
  if(!fuellung)return 0;
  const n=fuellung===1?index(nm,1.333,.006):index(nm,1.55982,.028);
  return 2*asin(n/2)/grad-60;
}
// Modell für ein verkittetes Geradsichtprisma, auf die D-Linie justiert.
export function geradsicht(nm){
  const kron=index(nm,1.516,.008),flint=index(nm,1.72,.032);
  return 65*((flint-1)-(kron-1)*.72/.516);
}
// Großes Vollprisma aus A316-4. Abmessungen nach Foto, beispielhaftes Kronglas.
// In der Draufsicht fällt der Strahl von links auf die Mitte der ersten Fläche.
// x und z in Metern relativ zu diesem festen Eintrittspunkt, +z zur Grundseite.
export const GLASKANTE=.144, GLASHOEHE=.18;
export function glasweg(alpha,nm){
  const n=index(nm,1.52,.009), beta=snell(alpha,1,n), gamma=60-beta;
  const aus=snell(gamma,n,1), grenze=snell(90,1,n);
  const weg=[[0,0]];
  const weiter=(l,a)=>{
    const [x,z]=weg.at(-1);
    weg.push([x+l*cos(a*grad),z+l*sin(a*grad)]);
  };
  // Von der Mitte der Eintrittsfläche ist der senkrechte Abstand zu beiden
  // übrigen Flächen gleich der halben Dreieckshöhe.
  const h=GLASKANTE*sqrt(3)/4, l=h/cos(gamma*grad);
  weiter(l,alpha-beta);
  if(aus===null){
    // Nach der Reflexion fällt das Bündel unter beta auf die Grundseite.
    weiter((h-l*cos((60+beta)*grad))/cos(beta*grad),alpha+60+beta);
  }
  const delta=aus===null?60+2*alpha:alpha+aus-60;
  return {n,beta,gamma,grenze,aus,delta,weg};
}
// Schnitt mit dem ebenen Schirm, dessen Mitte bei Radius r und Winkel phi liegt.
export function schirmtreffer({weg,delta},phi,r){
  const [x,z]=weg.at(-1),a=phi*grad;
  const l=(r-x*cos(a)-z*sin(a))/cos((delta-phi)*grad);
  return {u:z*cos(a)-x*sin(a)+l*sin((delta-phi)*grad),punkt:[x+l*cos(delta*grad),z+l*sin(delta*grad)]};
}
export function scheinfrequenz(umdrehungen,blitze){
  return (umdrehungen-Math.round(umdrehungen/blitze)*blitze)/60;
}
export const durchlass=[[1,1,1],[1,.04,.02],[.025,1,.04],[.02,.08,1],[1,.94,.02],[.03,.96,1],[1,.025,.94]];
export const mischung=(a,b)=>durchlass[a].map((t,i)=>t*durchlass[b][i]);
