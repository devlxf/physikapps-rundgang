// Netzkabel der Laborversuche: In A313 führt es zur nächsten Dose der Medienzelle, in A315 zum Brüstungskanal unter den
// Hängeschränken, in A314 und A316 zum Deckenterminal. Ist nichts in Reichweite, liegt der Stecker auf dem Tisch.
import { DOSEN } from './bodenkabel.js';
import * as THREE from 'three';
import { tief } from './nachbau.js';
import { saele } from './terminals.js';
import { Aufbau,leitung as kabel } from './versuchsaufbau.js';

export const ANFANG=[-.2,.018,-.194];                    // linkes Ende der Steckdosenleiste auf der Labormatte
// Die Rückseite eines Aufbaus gehört zur nächsten Dose. Sonst verdeckt die Medienzelle den Blick, und das Kabel reicht nicht hin.
export const kehrseite=(rt,g)=>{
  const d=DOSEN.filter(d=>d.raum===rt.raum).map(d=>[d.x-rt.x,d.z-rt.z]).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))[0];
  return d&&Math.hypot(...d)<1.6&&Math.sin(g)*d[0]+Math.cos(g)*d[1]>0?3:0;
};
const WEIT={A313:[1.36,.21],A315:[1.5,.62]};               // größte Entfernung und größter Höhenunterschied
export function zuleitung(W){
  const stecker=W.gruppe(s=>s.zyl('schwarz',.018,.046,0,0,.023,tief).zyl('schwarz',.009,.019,0,0,.05,tief));
  let alt,leitung;
  const netz=(o,raum,aktiv)=>{
    const key=[o.x,o.y,o.z,o.g,raum,aktiv].join();
    if(alt===key)return false;
    alt=key;
    if(leitung){W.entferne(leitung);leitung=null;}
    stecker.visible=aktiv;
    if(!aktiv)return true;
    const c=Math.cos(o.g),s=Math.sin(o.g),[weit,hoch]=WEIT[raum]||[0,0];
    const best=DOSEN.filter(d=>d.raum===raum).map(d=>{
      const dx=d.x-o.x,dz=d.z-o.z,p=[dx*c-dz*s,d.y-o.y-.006,dx*s+dz*c];
      return {p,n:[d.n[0]*c-d.n[1]*s,d.n[0]*s+d.n[1]*c],weg:Math.hypot(p[0]+.25,p[2]+.21)};
    }).filter(({p,weg})=>p[2]<-.36&&Math.abs(p[1])<hoch&&weg<weit).sort((a,b)=>a.weg-b.weg)[0];
    const [x,y,z]=best?best.p:[-.47,.019,-.245],[nx,nz]=best?best.n:[1,0];
    stecker.position.set(x,y,z);
    stecker.rotation.y=Math.atan2(nx,nz);
    const ende=d=>[x+nx*d,y,z+nz*d];
    // Zur hohen Dose hängt das Kabel in einem Bogen, zur niedrigen läuft es am Tischrand entlang.
    const weg=!best?[[-.321,.004,-.224]]:y>.2?[[-.304,.006,-.29],[.6*x-.1,y*.16,z*.7],[x+nx*.13-.02,y*.6,z+nz*.13]]:[[-.304,.005,-.297],[.76*x-.07,.006,z*.73]];
    leitung=W.gruppe(s=>kabel(s,'schwarz',[ANFANG,[-.237,.006,-.19]],weg,[ende(.057),ende(.085)],.0032));
    netz.steckt=!!best;return true;
  };
  return netz;
}
// Dasselbe für alle übrigen Aufbauten, die sonst nur ans Deckenterminal können (versuchsaufbau.js): Dose, Richtung und Kabelweg
// im Koordinatensystem des Aufbaus, ausgehend vom Ende der Steckdosenleiste. Ohne Dose in Reichweite hängt das Kabel über die Tischkante.
Aufbau.kehrseite=kehrseite;
Aufbau.prototype.wanddose=function(x,y,z){
  const g=this.innen,o=this.t.ort,K=this.t.koerper,L=DOSEN.filter(d=>d.raum===this.t.raum);if(!L.length)return null;
  // Der Aufbau schwebt vielleicht noch zu seinem Platz: Es zählt, wo er stehen wird.
  K.updateWorldMatrix(true,true);
  const M=new THREE.Matrix4().compose(new THREE.Vector3(o.x,o.y,o.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),o.g),new THREE.Vector3(1,1,1)).multiply(K.matrixWorld.clone().invert()).multiply(g.matrixWorld),I=M.clone().invert(),innen=(...p)=>new THREE.Vector3(...p).applyMatrix4(I);
  const P=new THREE.Vector3(x,y,z).applyMatrix4(M),best=L.map(d=>({d,dx:P.x-d.x,dz:P.z-d.z})).filter(({d,dx,dz})=>dx*d.n[0]+dz*d.n[1]>.12&&Math.abs(P.y-d.y)<.7).map(q=>({...q,l:Math.hypot(q.dx,q.dz)})).sort((a,b)=>a.l-b.l)[0];
  if(!best||best.l>1.75){
    // Zu weit weg, zum Beispiel am Fenster von A313: Ein Verlängerungskabel läuft von der äußeren Dose der Medienzelle über den Boden.
    const T=o.rt,k=T?.flaechen?.[0];if(!best||best.l>3.6||!k||best.d.n[1])return null;
    const m=best.d.m,aussen=L.filter(d=>d.m===m&&d.n[0]===best.d.n[0]).sort((a,b)=>b.z-a.z)[m.z<4?0:7],s=Math.sign(aussen.z-m.z),V=(a,b,c)=>new THREE.Vector3(a,b,c),X=u=>aussen.x+aussen.n[0]*u,ende=m.z+s*(m.b/2+.06);
    const lang=Math.max(k.b,k.t)/2,breit=Math.min(k.b,k.t)/2,c=Math.cos(o.g),q=Math.sin(o.g),ecke=(u,h,v)=>V(T.x+c*u-q*v,h,T.z-q*u-c*v); // u längs der Tischkante, v nach hinten
    const seite=[-1,1].sort((a,b)=>ecke(a*lang,0,0).distanceTo(V(aussen.x,0,ende))-ecke(b*lang,0,0).distanceTo(V(aussen.x,0,ende)))[0],y0=o.y,hin=ecke(seite*(lang+.05),.008,breit-.16),ab=V(X(.16),.008,ende+s*.05);
    const welt=[V(X(.034),aussen.y,aussen.z),V(X(.07),aussen.y-.006,aussen.z+s*.03),V(X(.06),aussen.y-.05,ende-s*.03),V(X(.05),.42,ende),V(X(.07),.05,ende+s*.01),ab,ab.clone().lerp(hin,.35).add(V(0,0,s*.1)),ab.clone().lerp(hin,.72).add(V(0,0,s*.06)),hin,ecke(seite*(lang+.045),.1,breit-.12),ecke(seite*(lang+.03),y0-.12,breit-.1),ecke(seite*(lang+.004),y0+.014,breit-.1),ecke(seite*(lang-.07),y0+.006,breit-.09)];
    const weg=welt.map(p=>p.applyMatrix4(I)),z0=weg.at(-1).z;
    if(seite<0)weg.push(V(Math.min(x-.09,-.02),.007,Math.max(z0,z-.05)));else weg.push(V(x+.05,.007,Math.max(z0,z-.07)),V(x-.05,.007,z-.05));
    weg.push(V(x-.03,.008,z-.012),V(x,y-.009,z));
    return {dose:innen(aussen.x,aussen.y,aussen.z),n:innen(aussen.x+aussen.n[0],aussen.y,aussen.z).sub(innen(aussen.x,aussen.y,aussen.z)).normalize(),weg:new THREE.CatmullRomCurve3(weg,false,'centripetal').getPoints(150).map(p=>{p.y=Math.max(p.y,.007-o.y);return p;}),lang:true}; // nirgends unter dem Boden
  }
  const {d}=best,dose=innen(d.x,d.y,d.z),n=innen(d.x+d.n[0],d.y,d.z+d.n[1]).sub(dose).normalize(),ab=u=>dose.clone().addScaledVector(n,u);
  const vorn=dose.z>.1,rand=-this.t.mass.x/2-.03,hoch=dose.y>.25,V=(a,b,c)=>new THREE.Vector3(a,b,c);
  const weg=[ab(.034),ab(.085),hoch?ab(.16).setY(dose.y*.62):ab(.13).setY(.012)];
  if(vorn)weg.push(V(rand,.006,dose.z*.55),V(rand,.006,z*.5));                       // vorn herum, nicht zwischen den Geräten hindurch
  else weg.push(V(x*.55+dose.x*.45,.007,Math.min(z-.03,z*.55+dose.z*.45)));
  weg.push(V(x-.045,.007,z-.012),V(x,y-.009,z));
  return {dose,n,weg};
};
// Für Laborplätze: netz sagt, ob der gewählte Versuch Strom braucht. T.netz ist die Zuleitung aus bauen().
export const amNetz=Basis=>class extends Basis{
  constructor(...a){super(...a);this.t.kehrseite=kehrseite;}
  get netz(){return true;}
  anker=[ANFANG[0]+.012,.03,ANFANG[2]];
  verbinde(eile=0){if(this.netz&&saele[this.raum])Aufbau.prototype.verbinde.call(this,eile);}
  zieheKabel(dt){
    const o=this.t.ort,T=this.T;
    if(!o?.rt||!T?.netz)return false;
    if(!saele[this.raum])return T.netz(o,this.raum,this.netz);
    T.netz(o,this.raum,false);
    if(!this.netz){this.loese();if(this.kabel)for(const n of [this.kabel.netz,this.kabel.st])n.visible=false;return false;}
    if(!this.anschluss)this.verbinde(1.6);
    if(this.kabel)this.kabel.netz.visible=true;
    return Aufbau.prototype.zieheKabel.call(this,dt);
  }
};
