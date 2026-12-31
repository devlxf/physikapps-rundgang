// Wandsteckdosen in A313 und A315 und das Verlängerungskabel für Geräte, die zu weit weg stehen: vom Tisch hinunter,
// über den Boden und an der Wand hinauf zur nächsten Dose. Unten: dasselbe für die Säle, dort führt es zum Deckenterminal.
import * as THREE from 'three';
import { MOEBEL,KANAL315 as K } from './plan.js';
import { Sammler,gruppe } from './bau.js';
import { mat } from './material.js';
import { Aufbau,dosenplatz } from './versuchsaufbau.js';
import { freierBoden } from './lehrmittel.js';
import { beiFahrt } from './beweglich.js';
import { GERAEUSCH as Ton } from './ton.js';

export const DOSEN=[ // je Seite der Medienzelle zweimal vier Dosen, am Brüstungskanal zwei Doppeldosen
  ...MOEBEL.filter(m=>m.art==='medienzelle'&&m.raum==='A313').flatMap(m=>[-1,1].flatMap(v=>[-1,1].flatMap(q=>[0,1,2,3].map(i=>
    ({raum:'A313',m,x:m.x+v*(m.t/2+.019),y:.81,z:m.z-q*m.b/4+.16-i*.085,n:[v,0]}))))),
  ...[-1,1].flatMap(a=>[-1,1].map(b=>({raum:'A315',x:K.x+a*K.abstand+b*K.paar,y:K.y,z:K.z-K.front,n:[0,-1]})))
];

const WEIT=5;
// lege(raum, punkte): Weg vom Gerät bis zum Boden in Weltkoordinaten, null nimmt das Kabel weg
// direkt: Dose, zu der die Punkte schon hinführen
export function bodenkabel(app){
  let netz=null,stand='';
  return (raum,punkte,direkt=null)=>{
    const key=punkte?raum+!!direkt+punkte.flat().map(v=>v.toFixed(3)):'';if(key===stand)return !!netz;
    stand=key;
    if(netz){netz.removeFromParent();netz.traverse(m=>m.geometry?.dispose());netz=null;}
    if(!punkte)return false;
    const [x,,z]=punkte.at(-1),d=direkt||DOSEN.filter(d=>d.raum===raum).map(d=>({...d,l:Math.hypot(d.x-x,d.z-z)})).sort((a,b)=>a.l-b.l)[0];
    if(!d||!direkt&&d.l>WEIT)return false;
    const an=(u,y)=>[d.x+d.n[0]*u,y,d.z+d.n[1]*u],F=an(.09,.009),mitte=v=>[x+(F[0]-x)*v+(F[2]-z)*.05*Math.sin(Math.PI*v),.008,z+(F[2]-z)*v-(F[0]-x)*.05*Math.sin(Math.PI*v)];
    const weg=direkt?[...punkte,an(.06,d.y)]:[...punkte,mitte(.25),mitte(.5),mitte(.75),F,an(.035,.05),an(.03,d.y*.5),an(.05,d.y-.1),an(.085,d.y-.02),an(.06,d.y)],s=new Sammler(raum);
    const kurve=new THREE.CatmullRomCurve3(weg.map(p=>new THREE.Vector3(...p)),false,'centripetal'),roh=kurve.getPoint.bind(kurve);
    kurve.getPoint=(t,o)=>{const q=roh(t,o);q.y=Math.max(q.y,.0045);return q;};
    s.dazu('schwarz',new THREE.TubeGeometry(kurve,180,.004,7)).zyl('schwarz',.0185,.05,...an(.026,d.y),{rx:d.n[1]?Math.PI/2:0,rz:d.n[0]?Math.PI/2:0,n:20});
    netz=new THREE.Group();s.fertig(netz);gruppe(app.welt,raum).add(netz);netz.traverse(m=>{m.raycast=()=>{};});return true;
  };
}

// Zuleitung der Steckdosenleiste auf der unteren Platte eines Rolltischs (A313): Steht er an der Medienzelle, führt sie hinter dem
// Tisch hinauf zu deren Dosen, sonst über den Boden. x, z: Ende der Leiste, u: Stelle der gewünschten Dose, alles in Tischmaßen.
// Gibt eine Funktion zurück, die das Kabel neu legt. Beim Rollen geschieht das von selbst.
export function tischkabel(app,T,[x,z],u,gilt=()=>true){
  const lege=bodenkabel(app),neu=()=>{
    if(!gilt()){lege(null,null);return;}
    const c=Math.cos(T.w),s=Math.sin(T.w),W=(a,y,b)=>[T.x+c*a+s*b,y,T.z-s*a+c*b];
    const nah=DOSEN.filter(d=>d.raum===T.raum).map(d=>({d,a:c*(d.x-T.x)-s*(d.z-T.z),b:s*(d.x-T.x)+c*(d.z-T.z),n:s*d.n[0]+c*d.n[1]}))
      .filter(q=>q.n>.95&&q.b<-.37&&q.b>-.46&&Math.abs(q.a)<.72).sort((p,q)=>Math.abs(p.a-u)-Math.abs(q.a-u))[0];
    if(nah){const a=nah.a,y=nah.d.y;lege(T.raum,[W(x,.345,z),W(x-.05,.335,z-.03),W(a+.08,.334,z-.06),W(a+.03,.345,-.3),W(a+.02,.45,-.385),W(a+.02,.7,-.386),W(a+.016,.768,-.358),W(a+.006,y-.02,-.3)],nah.d);}
    else lege(T.raum,[W(x,.345,z),W(x-.05,.335,z-.04),W(x-.06,.334,-.32),W(x-.06,.2,-.36),W(x-.06,.008,-.4)]);
  };
  beiFahrt.push(t=>{if(t===T)neu();});neu();return neu;
}

// Aufbauten auf dem Fußboden von A314 und A316: Das nächste Terminal fährt herunter, das Kabel läuft über den Boden bis
// neben das Terminal und dort hinauf. netzweg(): Punkte vom Gerät bis auf den Boden, in Metern vom Mittelpunkt des Aufbaus
export const amTerminal=Basis=>class extends Basis{
  reichweite=3.2;
  get anker(){return this.netzweg().at(-1);} set anker(v){}
  verbinde(eile=0){Aufbau.prototype.verbinde.call(this,eile);}
  zieheKabel(dt){
    const o=this.t.ort,g=this.innen;if(!o||o==='heim'||!g)return false;
    if(!this.anschluss)this.verbinde(1.6);
    const V=this.anschluss,an=!!V&&V.A.ist>.98;
    if(this.steck>0&&!an)this.steck=0;else if(an&&this.steck<1){this.steck=Math.min(1,this.steck+dt/.55);if(this.steck===1)Ton.riegel();}
    const weg=this.netzweg(),steckt=this.steck===1,key=[weg.flat().map(v=>v.toFixed(3)),steckt,o.x,o.z,o.g,this.t.licht].join();
    if(this.kabel?.key===key)return false;
    this.kabel?.netz.geometry.dispose();
    if(!this.kabel){
      const m=()=>new THREE.Mesh(new THREE.BufferGeometry(),mat('schwarz~',this.t.licht)),netz=m(),st=m();
      st.geometry=new THREE.CylinderGeometry(.013,.0185,.034,20).translate(0,.017,0);g.add(netz,st);netz.raycast=st.raycast=()=>{};this.kabel={netz,st};
    }
    const K=this.kabel,hoch=new THREE.Vector3(0,1,0),P=weg.map(p=>new THREE.Vector3(...p)),A=P.at(-1);K.key=key;
    K.netz.material=K.st.material=mat('schwarz~',this.t.licht);
    if(steckt){
      this.t.koerper.updateWorldMatrix(true,true);V.q.kopf.updateWorldMatrix(true,false);
      const dose=z=>V.q.kopf.localToWorld(dosenplatz(V.dose,z)),D=dose(.06),N=dose(1.06).sub(D).normalize(),W=this.welt(...A.toArray());
      // Stelle neben dem Terminal, an der das Kabel frei bis zum Boden hängt
      const frei=[];
      for(const r of [.14,.25,.4,.55,.7,.85])for(let i=0;i<16;i++){
        const x=D.x+Math.sin(i*Math.PI/8)*r,z=D.z+Math.cos(i*Math.PI/8)*r;
        if(freierBoden(this.t.raum,[[x,z]],.05,[this.t,...this.einzeln]))frei.push([x,z,r+Math.hypot(x-W.x,z-W.z)*.35]);
      }
      const [fx,fz]=frei.sort((a,b)=>a[2]-b[2])[0]||[D.x+N.x*.3,D.z+N.z*.3],L=(x,y,z)=>g.worldToLocal(new THREE.Vector3(x,y,z)),lx=fx-W.x,lz=fz-W.z;
      const F=L(fx,.009,fz),S=g.worldToLocal(D.clone()),R=g.worldToLocal(D.clone().add(N)).sub(S).normalize(),q=(u,h)=>L(D.x+(fx-D.x)*u+N.x*.1*(1-u),h,D.z+(fz-D.z)*u+N.z*.1*(1-u));
      P.push(...[.3,.6,.88].map(v=>L(W.x+lx*v+lz*.06*Math.sin(Math.PI*v),.007,W.z+lz*v-lx*.06*Math.sin(Math.PI*v))),F,q(1,.1),q(1,.45),q(1,.84),q(.55,D.y*.72+.14),q(.2,D.y*.86),S.clone().addScaledVector(R,.09).add(new THREE.Vector3(0,-.02,0)),S.clone().addScaledVector(R,.034));
      K.st.position.copy(S);K.st.quaternion.setFromUnitVectors(hoch,R);
    }else{ // Das Terminal ist noch unterwegs: Das Kabel liegt in einem Bogen bereit.
      const v=(x,z)=>new THREE.Vector3(A.x+x,A.y-.002,A.z+z);P.push(v(.05,-.1),v(.16,-.13),v(.22,-.05));
      K.st.position.copy(P.at(-1));K.st.quaternion.setFromUnitVectors(hoch,new THREE.Vector3(.4,0,.9).normalize());
    }
    this.amNetz=steckt;K.st.visible=true;
    const c=new THREE.CatmullRomCurve3(P,false,'centripetal'),roh=c.getPoint.bind(c);
    c.getPoint=(t,z)=>{const q=roh(t,z);q.y=Math.max(q.y,A.y-.003);return q;};
    K.netz.geometry=new THREE.TubeGeometry(c,steckt?150:40,.0036,8);return true;
  }
};
// Dasselbe als zweites Kabel eines Aufbaus, wenn ein Teil davon weit entfernt steht (Laser zum Drehspiegel in laboroptik.js)
const Zweitkabel=amTerminal(Aufbau);
export const zweitkabel=(v,weg)=>Object.assign(Object.create(Zweitkabel.prototype),{reichweite:3.2,app:v.app,t:v.t,einzeln:v.einzeln,innen:v.innen,netzweg:()=>weg,steck:0,anschluss:null,kabel:null});
