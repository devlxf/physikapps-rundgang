// Gasanschlüsse an den Medienzellen in A313: Säulen auf der Deckplatte und Hähne an den Stirnseiten. Sie sind stillgelegt,
// ein Klick sagt das. Der Bunsenbrenner im Versuch hat deshalb eine eigene Kartusche.
import * as THREE from 'three';
import { gruppe } from './bau.js';
import { MOEBEL } from './plan.js';

export const MELDUNG='Die Gasanschlüsse sind momentan nicht in Betrieb.';
export function richteGashaehneEin(app){
  const griffe=[];
  for(const m of MOEBEL.filter(m=>m.art==='medienzelle')){
    const G=new THREE.Group();G.position.set(m.x,0,m.z);G.rotation.y=m.dreh*Math.PI/180;gruppe(app.welt,m.raum).add(G);
    const griff=(b,h,t,x,y,z)=>{
      const n=new THREE.Mesh(new THREE.BoxGeometry(b,h,t));n.visible=false;n.position.set(x,y,z);
      n.userData.aktion={raeume:[m.raum],reichweite:3,text:()=>'Gasanschluss',tun:()=>app.melde(MELDUNG,3200)};G.add(n);griffe.push(n);
    };
    for(const v of [-1,1]){griff(.08,.25,.33,v*.45,1.07,0);griff(.09,.17,.27,v*(m.b/2+.04),.8,-.015);}
  }
  return griffe;
}
