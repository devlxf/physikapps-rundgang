// Beide Werkzeuge bilden ein tragbares Paar. Erst am Papier werden sie getrennt.
import * as THREE from 'three';
import { Sammler, gruppe } from './bau.js';
import { MOEBEL } from './plan.js';
import { kehrblech, handfeger } from './kehrblech.js';
import { lage } from './mechanikteile.js';
import { MODELLE } from './modelle.js';
import { freistehend } from './freistehend.js';
import { hand, schattenbild } from './lehrmittel.js';
import { GERAEUSCH } from './ton.js';

MODELLE.handfeger = {baue(s) {
  kehrblech(s);
  lage(s,[.052,.008,.044],[0,-.52,0],handfeger);
},schatten:[.4],blick:.75};

function knuell(s) {
  for (let i=0;i<2;i++) {
    const g=new THREE.IcosahedronGeometry(.056-i*.006,2), p=g.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const k=.95+.2*Math.sin(230*x-250*z+332*y+i)+.11*Math.cos(345*z+90*y);
      p.setXYZ(j,x*k,y*k*.83,z*k);
    }
    g.computeVertexNormals();
    s.dazu('korbzettel',g,0,0,0,i,.7*i,0);
  }
}
function fund(app,raum,x,z){
  const ziel=MOEBEL.find(m=>m.art==='tuerkorb'&&m.raum===raum);
  const baue=fn=>{
    const g=new THREE.Group(),s=new Sammler(raum);
    fn(s); s.fertig(g); gruppe(app.welt,raum).add(g);g.visible=false;
    return g;
  };
  const papier=baue(knuell),blech=baue(kehrblech),besen=baue(handfeger);
  const schatten=new THREE.Mesh(new THREE.PlaneGeometry(.21,.17),
    new THREE.MeshBasicMaterial({map:schattenbild(),transparent:true,opacity:.65,depthWrite:false}));
  schatten.rotation.x=-Math.PI/2;schatten.position.set(x,.002,z);
  gruppe(app.welt,raum).add(schatten);schatten.visible=false;
  const griff=new THREE.Mesh(new THREE.BoxGeometry(.24,.17,.24));
  griff.visible=false;griff.position.set(x,.085,z);gruppe(app.welt,raum).add(griff);
  papier.position.set(x,.052,z);
  return {raum,x,z,griff,schatten,papier,blech,besen,ziel};
}
export function kehrdienst(app){
  const paar=freistehend(app,{modell:'handfeger',name:'Handfeger aus Holz mit grüner Schaufel',
    raum:'A315',ort:[8.36,.006,11.31],w:-Math.PI/2});
  const funde=[fund(app,'A314',7.05,7.53),fund(app,'A316',7.62,21.98)];
  let aktiv=null,zeit=0,bereit=false;
  for(const f of funde)f.griff.userData.aktion={
    raeume:[],reichweite:3.3,papier:true,text:()=>'Papier zusammenfegen und wegwerfen',
    tun(){
      if(aktiv||hand!==paar||f.weg)return;
      aktiv=f;zeit=0;paar.koerper.visible=false;
      f.blech.visible=f.besen.visible=true;
      for(const q of funde)q.griff.userData.aktion.raeume=[];
      GERAEUSCH.fegen();app.unruhe(3800);
    }
  };
  const zeige=(f,an)=>{
    f.schatten.visible=f.papier.visible=an;
    f.griff.userData.aktion.raeume=an&&!aktiv?[f.raum]:[];
  };
  return {get aktiv(){return !!aktiv;},funde,paar,schritt(dt){
    const an=hand===paar&&!app.escape?.laeuft&&!app.tour?.laeuft;
    if(!an && aktiv){
      const f=aktiv;aktiv=null;
      f.blech.visible=f.besen.visible=false;
      f.papier.position.set(f.x,.052,f.z);
      if(paar.koerper)paar.koerper.visible=true;
    }
    if(an!==bereit){
      bereit=an;
      if(an)app.melde('In A314 und A316 liegt Papier auf dem Boden. Klicke es an, um es wegzufegen.',5500);
      for(const f of funde){
        if(!an){
          f.weg=false;
          f.papier.rotation.z=0;
          f.papier.position.set(f.x,.052,f.z);
          f.schatten.position.set(f.x,.002,f.z);
        }
        zeige(f,an&&!f.weg);
      }
    }
    if(!aktiv)return false;
    const f=aktiv,{papier,schatten,blech,besen,x,z,ziel}=f;
    zeit+=Math.min(.1,dt);
    const phase=(a,b)=>Math.max(0,Math.min(1,(zeit-a)/(b-a)));
    const kehr=phase(0,.84),hub=phase(.85,1.3),flug=phase(1.3,2.1);
    const schwung=1-Math.cos(4*Math.PI*kehr);
    blech.position.set(x+.135,.005+.34*hub,z-.045);
    blech.rotation.z=.33*hub-.66*phase(1.25,1.48);
    besen.position.set(x-.18+.32*kehr+.056*schwung,.003+.024*schwung+.19*hub,z);
    besen.rotation.y=-Math.PI/2;
    besen.visible=blech.visible=zeit<1.53;
    const px=x+.166*kehr+.043*hub;
    papier.position.set(px+(ziel.x-px)*flug,.052+.012*kehr+.34*hub+2.7*flug*(1-flug)-.132*flug,z+(ziel.z-z)*flug);
    papier.rotation.z=-3*kehr-8*flug;
    schatten.position.set(papier.position.x,.002,papier.position.z);
    schatten.visible=hub<.4;
    if(flug===1){
      f.weg=true;aktiv=null;paar.koerper.visible=true;
      for(const q of funde)zeige(q,!q.weg);
      app.melde('Wir halten unseren Arbeitsplatz sauber.',2700);
    }
    return true;
  }};
}
