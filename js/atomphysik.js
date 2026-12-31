// Eingabeeinheiten der virtuellen Geräte. Wellenlängen im optischen Teil in nm,
// auf der Bragg-Skala in pm. Das Spektrum ist ein Modell, keine Kalibrierung.
export const rad=Math.PI/180, c=299792458, e=1.602176634e-19, h=6.62607015e-34;
export const kristalle=[['LiF',201],['NaCl',282],['KCl',315],['RbCl',329]];
export const bragg=(d,lambda,n=1)=>Math.asin(n*lambda/(2*d))/rad;
export const wellenlaenge=(d,theta,n=1)=>2*d*Math.sin(theta*rad)/n;
export function zaehlrate(theta,d,kv,strom){
  const grenze=1239.841984/kv;
  let rate=3;
  for(let n=1;n<=4;n++){
    const l=wellenlaenge(d,theta,n);
    if(l<grenze)continue;
    const k=grenze/l, linie=(x,b)=>Math.exp(-.5*((l-x)/b)**2);
    rate+=strom/80*(kv/30)**2*(790*k*k*(1-k)+880*linie(154,1.35)+355*linie(138,1.25))/(n*n);
  }
  return rate;
}
export const hg=[404.7,435.8,491.6,546.1,578];
export const farbe=l=>l<420?'#aa76ff':l<470?'#688dff':l<510?'#42dff8':l<560?'#69ef79':l<598?'#ffe250':'#ff5157';
export const frequenz=l=>c/1e3/l; // THz
export const grenzspannung=l=>Math.max(0,h*c*1e9/(e*l)-2.25);
export function fotostrom(l,u,intensitaet){
  const U=grenzspannung(l);
  return U ? intensitaet/100*(72*Math.max(U-u,0)**1.5+1.6*Math.max(0,u-U)):0;
}
export function steigung(punkte){
  const n=punkte.length,x=punkte.reduce((s,p)=>s+p[0],0)/n;
  const v=punkte.reduce((s,p)=>s+(p[0]-x)**2,0);
  return v ? punkte.reduce((s,p)=>s+(p[0]-x)*p[1],0)/v : null;
}
export const balmer=n=>1e9/(10967758.34*(.25-1/n**2));
export const gitterwinkel=(l,g=1e6/600)=>Math.asin(l/g)/rad;
export const abstand=(l,L)=>2*L*Math.tan(gitterwinkel(l)*rad);
export const sinus=(breite,L)=>breite/Math.hypot(breite,2*L);
export const rydberg=(l,n)=>1e9/(l*(.25-1/n**2));
export function impulsrate(art,cm,mm){
  const anteil=[Math.max(0,1-(cm/4)**5)*(mm?0:1),Math.exp(-mm*6),2**(-mm/6)][art];
  return 1.4+1700*anteil/(cm+1)**2;
}
export const scheinfrequenz=(f,blitz,n=32)=>f-blitz*Math.round(n*f/blitz)/n;

// Paul-Falle im idealen Quadrupolfeld. Zeit τ = Ωt/2, Längen in mm.
// y ist die Achse. Aus der Laplace-Gleichung folgt für x und z jeweils
// der Faktor −1/2. Festes Zeitraster, damit Bildrate und Zeitlupe die
// Stabilität nicht beeinflussen. Die Spur speichert 6 Feldperioden.
export function neuesIon(){
  return {x:18,y:12,z:-9,vx:.36,vy:1,vz:1.55,schritte:0,rest:0,verloren:false,spur:[[18,12,-9]]};
}
export function paulSchritt(p,tau,a,q){
  const h=Math.PI/128;
  p.rest+=tau;
  while(p.rest>=h&&!p.verloren){
    const c=a-2*q*Math.cos((2*p.schritte+1)*h);
    for(const k of ['x','y','z']){
      const v='v'+k;
      p[k]+=h*p[v]/2;
      p[v]+=h*c*(k==='y'?-1:.5)*p[k];
      p[k]+=h*p[v]/2;
    }
    p.rest-=h;p.schritte++;
    if(p.schritte%4===0){
      p.spur.push([p.x,p.y,p.z]);if(p.spur.length>193)p.spur.shift();
    }
    p.verloren=Math.abs(p.y)>=42||Math.hypot(p.x,p.z)>=60;
  }
  return p;
}

// Abbildung am Schattenkreuz, normiertes Dünnlinsenmodell. Flugzeit ~ 1/√U.
// Im axialen Feld dreht die Figur um den Larmorwinkel, der Öffnungskegel
// schnürt sich ein. Bei negativer Vorspannung weichen Elektronen dem Kreuz aus.
// Vorspannung uk des Kreuzes gegen die Anode (negativ) und Beschleunigungsspannung ub, beide in kV: Breite des Saums in mm auf dem
// Schirm, um die das Feld des Kreuzes die Elektronen nach außen drängt. Ab uk = ub kommt kein Elektron mehr am Kreuz vorbei
export const saum=(uk,ub)=>uk<=0?0:uk>=.985*ub?Infinity:11*(uk/ub)/(1-.75*uk/ub);
export function schattenbild(kv,ladung,feld){
  const winkel=feld*.65/Math.sqrt(kv);
  const fokus=winkel?Math.abs(Math.sin(winkel)/winkel):1;
  const rand=saum(ladung,kv)*fokus,groesse=1.18*fokus;
  return {winkel,fokus,groesse,saum:rand,arm:32*groesse+2*rand};
}
