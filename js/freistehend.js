// Lehrmittel, die offen im Raum stehen statt in einem Schrank: Das Modell ist
// immer zu sehen, lässt sich nehmen, woanders abstellen und wieder zurückstellen.
import * as THREE from 'three';
import { gruppe } from './bau.js';
import * as lehr from './lehrmittel.js';
import { modell } from './modelle.js';

// ort: [x, y, z] im Raum, w: Drehung, u: Unterlagen; weitere Angaben landen am Lehrmittel
// daheim: anderes Modell für den Stammplatz, etwa hochkant an der Wand
export function freistehend(app, { modell: key, daheim = key, name, raum, ort, w = 0, reichweite = 3.5, u = [], ...mehr }) {
  const platz=new THREE.Group(), objekt=modell(daheim,0,raum);
  const box=new THREE.Box3().setFromObject(objekt), amPlatz=box.getSize(new THREE.Vector3());
  const mass=daheim===key?amPlatz:new THREE.Box3().setFromObject(modell(key,0,raum)).getSize(new THREE.Vector3());
  const griff=new THREE.Mesh(new THREE.BoxGeometry(...amPlatz.toArray().map(v=>Math.max(.04,v))));
  platz.position.set(...ort);
  platz.rotation.y=w;
  griff.position.copy(box.getCenter(new THREE.Vector3()));
  griff.visible=false;
  platz.add(objekt,griff);
  gruppe(app.welt,raum).add(platz);
  const t={n:name,form:name,modell:key,mass,u:u.filter(k=>lehr.unterlagen[k]),platz:0,stufe:0,draussen:false,...mehr};
  const hier=[raum], weg=[];
  griff.userData.aktion={
    get raeume(){return objekt.visible||lehr.hand===t?hier:weg;},
    reichweite,
    get teil(){return lehr.hand===t?null:t;},
    get geraet(){return t.draussen?null:t.geraet;},
    text:()=>(lehr.hand===t?'zurückstellen · ':'nehmen · ')+name,
    tun:()=>lehr.hand===t?lehr.legeZurueck():!t.draussen&&!t.fort&&lehr.nimm(t)
  };
  t.bogen={stand:true,s:{drin:platz},teile:[t],laden:async()=>{},zeige:()=>{
    objekt.visible=!t.draussen&&!t.fort;
    app.unruhe(300);
  }};
  lehr.teile.push(t);
  return t;
}
