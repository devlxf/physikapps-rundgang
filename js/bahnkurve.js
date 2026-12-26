// Rechnung zur Brachistochrone: zwei Bahnen gleicher Höhe und Breite, auf denen
// Kugeln rollen, ohne zu gleiten. Dann gilt an jeder Stelle v² = 2·g·h·5/7 mit der
// durchfallenen Höhe h; der Weg entscheidet nur darüber, wie früh die Kugel schnell wird.
export const BREITE=.745, HOEHE=1.345;               // vom Start zum Ziel, in Metern auf der Platte
export const RECHTS=1, STUECKE=480;
const G=9.81*5/7*Math.cos(.09);                      // die Platte lehnt etwas nach hinten

// Zykloide durch Start und Ziel: x = r(φ − sin φ), y = r(1 − cos φ)
function winkel() {
  let a=.01,b=6.2;
  for(let i=0;i<60;i++){
    const m=(a+b)/2;
    if((m-Math.sin(m))/(1-Math.cos(m))<BREITE/HOEHE)a=m;else b=m;
  }
  return (a+b)/2;
}
const PHI=winkel(), R=HOEHE/(1-Math.cos(PHI)), L=Math.hypot(BREITE,HOEHE);
const LAENGS=[-BREITE/L,-HOEHE/L], QUER=[HOEHE/L,-BREITE/L];   // QUER zeigt nach rechts unten
const zykloide=Array.from({length:STUECKE+1},(_,i)=>{
  const f=PHI*i/STUECKE, x=-R*(f-Math.sin(f)), y=-R*(1-Math.cos(f));
  return [x*LAENGS[0]+y*LAENGS[1], x*QUER[0]+y*QUER[1]];
});
export const DURCHHANG=Math.max(...zykloide.map(p=>p[1]));      // der Zykloide, gegen die gerade Bahn

// Bahn mit gegebenem Durchhang in Metern: 0 ist die gerade Bahn, DURCHHANG die Zykloide
export function bahn(durchhang) {
  const k=durchhang/DURCHHANG;
  const punkte=zykloide.map(([a,q])=>[a*LAENGS[0]+k*q*QUER[0], a*LAENGS[1]+k*q*QUER[1]]);
  const weg=[0], zeit=[0];
  for(let i=1;i<punkte.length;i++){
    const [p,q]=[punkte[i-1],punkte[i]], s=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const v=y=>Math.sqrt(2*G*Math.max(0,-y));
    weg.push(weg[i-1]+s);
    zeit.push(zeit[i-1]+2*s/(v(p[1])+v(q[1])));
  }
  const ende=STUECKE, [p,q]=[punkte[ende-1],punkte[ende]];
  return {punkte,weg,zeit,dauer:zeit[ende],laenge:weg[ende],
    tempo:Math.sqrt(2*G*HOEHE),steil:Math.abs(q[1]-p[1])/Math.hypot(q[0]-p[0],q[1]-p[1])};
}
const suche=(liste,w)=>{
  let a=0,b=liste.length-1;
  while(b-a>1){const m=(a+b)>>1;if(liste[m]<=w)a=m;else b=m;}
  return [a,Math.min(1,Math.max(0,(w-liste[a])/(liste[b]-liste[a]||1)))];
};
const zwischen=(B,[i,f])=>[0,1].map(k=>B.punkte[i][k]+(B.punkte[i+1][k]-B.punkte[i][k])*f);
export const beiWeg=(B,s)=>zwischen(B,suche(B.weg,Math.min(B.laenge,Math.max(0,s))));
const PRALL=.2;                                      // so viel Tempo bleibt nach dem Anschlag übrig
// Weg der Kugel zur Zeit t: hinunterrollen, am Winkel anstoßen, etwas zurücklaufen und liegen bleiben
export function wegBei(B,t) {
  if(t>=B.dauer){
    let v=B.tempo*PRALL, rest=t-B.dauer;
    for(let i=0;i<4;i++,v*=PRALL){
      const a=G*B.steil, T=2*v/a;
      if(rest<T)return B.laenge-(v*rest-a*rest*rest/2);
      rest-=T;
    }
    return B.laenge;
  }
  const [i,f]=suche(B.zeit,Math.max(0,t));
  return B.weg[i]+(B.weg[i+1]-B.weg[i])*f;
}
export const ausgerollt=B=>B.dauer+.45;
