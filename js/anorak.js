// Jacken am fahrbaren Ständer und an der Hakenleiste in A315. Ursprung am Haken, +z zur Vorderseite.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { tief } from './nachbau.js';

const { PI, sin, cos, max } = Math;
neueMaterialien({
  anoraksaum:{color:'#20242d',roughness:.75},anorakorange:{color:'#f36f13',roughness:.57},anorakrotHell:{color:'#db2432',roughness:.59},
  anorakblau: { color: '#1f3a5f', roughness: .72 }, anorakdunkel: { color: '#16283f', roughness: .8 }, anorakgrau: { color: '#6d7479', roughness: .78 }, anorakrot: { color: '#8e2a26', roughness: .72 }, anorakgruen: { color: '#46543a', roughness: .8 }, anorakgelb: { color: '#d2a12b', roughness: .7 }, anorakschwarz: { color: '#222428', roughness: .7 }, anoraktuerkis: { color: '#2c7f86', roughness: .72 }, reissverschluss: { color: '#aeb4b8', roughness: .35, metalness: .7 },
});
// stetiger Verlauf durch Stützstellen [[t, Wert], …]
const verlauf = l => t => { let i = 1; while (i < l.length - 1 && l[i][0] < t) i++; const [a, p] = l[i - 1], [b, q] = l[i], k = Math.min(1, max(0, (t - a) / (b - a))), e = k * k * (3 - 2 * k); return p + (q - p) * e; };
// Fläche aus Ringen: punkt(t, w) mit t von oben nach unten und w einmal herum
function huelle(punkt, n = 34, m = 44) {
  const p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { p.push(...punkt(i / n, j / m * 2 * PI)); uv.push(j / m, i / n); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Hängende Steppjacke. Zwischen den Nähten wölbt sich die Füllung.
// Alle Besätze folgen derselben Oberfläche, auch entlang der vertikalen Falten.
export function anorak(s,x,y,stoff,futter,k=1,lang=.69,aermel=stoff,kapuze=true,breite=1){
  const kante='anoraksaum';
  const form=(m,fn,n,b)=>s.dazu(m,huelle(fn,n,b).scale(breite,1,1),x,y,0);
  const naht=(m,R,fn,n=28)=>s.dazu(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>{
    const [u,v,w]=fn(i/n);return new THREE.Vector3(x+breite*u,y+v,w);
  })),n,R,6),x,y,0);
  const deckel=(m,fn)=>form(m,(t,w)=>{
    const [u,v,z]=fn(w),[a,,b]=fn(w+PI);
    return [u+(a-u)*t/2,v,z+(b-z)*t/2];
  },1,24);
  const oben=kapuze ? .104 : .052,l=lang-oben;
  const weit=verlauf([[0,.054],[.08,.099],[.16,.104],[.48,.096],[.76,.102],[.96,.104],[1,.098]]);
  const dick=verlauf([[0,.03],[.1,.044],[.21,.046],[.5,.041],[.85,.044],[1,.039]]);
  const polster=a=>Math.pow(Math.abs(sin(PI*a)),.55);
  const koerper=(t,w)=>{
    const f=sin(w),c=cos(w),b=polster(12*t);
    const falte=.0027*sin(6*w+3*t+k)+.0023*sin(11*w-2*t+k)+.0016*sin(3*w+21*t-k);
    const u=f*(weit(t)+falte+.003*b)+.005*sin(k+t*3);
    const v=-oben-l*t-(.025+.021*(1-t))*f*f*(1-t)**4+.004*sin(w*3+k+t*6)+.003*sin(4*w+k)*t;
    const z=.052+c*(dick(t)+falte+.007*b)-.004*t;
    return [u,v,z];
  };
  form(stoff,koerper,72,36);
  deckel(futter,w=>koerper(1,w));
  naht(kante,.0032,t=>koerper(1,t*PI*2),38);
  // Unter dem Kragen bis zur taillierten Schulterpartie geschlossen.
  form(futter,(t,w)=>{
    const [u,v,z]=koerper(0,w);return [u*(1-t),v+.009*t,z+(.044-z)*t];
  },4,32);
  for(const a of [-1,1]){
    const radius=verlauf([[0,.012],[.07,.035],[.15,.039],[.42,.035],[.61,.0315],[.86,.029],[1,.024]]);
    const arm=(t,w)=>{
      const r=radius(t)+.0033*polster(13*t)+.0013*sin(31*t+w*2+a*k);
      const u=a*(.068+.047*(1-Math.exp(-11*t))-.012*t+.004*sin(4*t+k*a));
      const v=-oben-.031-t*(l-.044+.008*sin(a*k))+.007*cos(w+.5*k)+.0025*sin(19*t+w);
      const z=.048+.023*t+.008*sin(3*t+k*a);
      return [u+r*sin(w),v,z+r*.93*cos(w)];
    };
    form(aermel,arm,78,22);
    form(kante,(t,w)=>arm(.992+.014*t,w),2,22);
    deckel(futter,w=>arm(1.006,w));
    // Taschen mit einliegenden Reißverschlüssen und kleinen Zügen.
    const tasche=t=>koerper(.605+t*.23,a*(.551+.184*t));
    naht(kante,.0042,tasche,22);
    const [u,v,z]=tasche(.04);
    s.kasten('reissverschluss',.005,.009,.006,x+breite*u,y+v,z+.004)
      .kasten(kante,.003,.026,.004,x+breite*u,y+v-.014,z+.006);
  }
  // Ein hoher Stehkragen, bei den Kapuzenjacken mit seitlichen Ösen.
  const kragen=(t,w)=>[.056*sin(w)*(1+.035*sin(4*w+k)),.006-oben-(1-t)*(.053-.013*cos(w)),.05+.042*cos(w)];
  form(stoff,kragen,9,36);
  form(futter,(t,w)=>{
    const [u,v,z]=kragen(0,-w);return [(1-t)*u,v-t*.062,.048+(1-t)*(z-.048)];
  },6,32);
  naht(stoff,.004,t=>kragen(0,t*2*PI),32);
  if(kapuze){
    // Der dunkle Hohlraum bleibt zur Vorderseite hin offen.
    const kappe=(t,w)=>{
      const f=sin(w),c=cos(w),r=sin(.5*PI*(.03+.97*t))*(1+.04*sin(w*5+k+t*2));
      return [.068*f*r,-.074-.061*c*r-.015*t+.006*f,.003+.063*t+.012*c];
    };
    form(stoff,(t,w)=>kappe(t,-w),15,34);
    form(futter,(t,w)=>{
      const [u,v,z]=kappe(1,-w);
      return [u*(1-t),v-(.086+v)*t,z*(1-t)+.014*t];
    },6,34);
    naht(stoff,.007,t=>kappe(1,2*PI*t),36);
    for(const a of [-1,1]){
      const [u,v,z]=kragen(.19,.46*a);
      s.zyl('reissverschluss',.0045,.004,x+u*breite,y+v,z+.001,{...tief,n:12});
      s.zyl(kante,.0027,.006,x+u*breite,y+v,z+.002,tief);
      s.rohr(futter,[[x+u*breite,y+v,z+.004],[x+u*breite,y+v-.019,.101],[x+u*breite+.006*a,y+v-.053,.105]],.0015,6);
      s.kasten(kante,.005,.01,.005,x+u*breite+.006*a,y+v-.055,.105);
    }
  }
  const reiss=t=>{const [u,v,z]=koerper(t,0);return [u,v,z+.002];};
  naht(kante,.0053,reiss,72);
  naht('reissverschluss',.00135,t=>{const [u,v,z]=reiss(t);return [u,v,z+.0048];},72);
  const [u,v,z]=reiss(0),[a,b,c]=kragen(0,0);
  s.rohr(kante,[[x+u*breite,y+v,z],[x+a,y+v+.01,c],[x+a,y+b,c]],.005,8)
    .kasten('reissverschluss',.007,.014,.006,x+a,y+b-.014,c+.005)
    .kasten(aermel,.004,.026,.005,x+a,y+b-.029,c+.007);
  s.rohr(kante,[[x-.022,y-oben,.021],[x-.01,y+.003,.004],[x,y+.01,.004],[x+.01,y+.003,.004],[x+.022,y-oben,.021]],.003,6);
}
export function hakenleiste(s) {
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .08; s.zyl('chrom', .013, .004, x, 0, .002, { ...tief, n: 24 }).zyl('chrom', .0048, .045, x, .001, .024, { ...tief, n: 16 }).dazu('chrom', new THREE.SphereGeometry(.0105, 20, 14), x, .0015, .048); }
  anorak(s, -.12, .004, 'anorakblau', 'anorakdunkel', 1, .7, 'anorakblau', true, .81); anorak(s, .12, .004, 'anorakgrau', 'anorakrot', -1.4, .72, 'anorakgrau', false, .81);
}
