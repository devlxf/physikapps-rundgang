// Gemeinsames, lokales Startbild für die PCs und beide Beamer.
// Die Schulansicht funktioniert auch ohne Zugriff auf die Website.
import * as THREE from 'three';
import { bild, leinwand } from './material.js';

const logo = bild('assets/bilder/heidtech.webp', { zeichnen: true }), foto = bild('assets/bilder/schule.webp', { zeichnen: true });
export const schulbild = leinwand(1440,840,()=>{});
const monitor = new THREE.MeshBasicMaterial({map:schulbild,toneMapped:false});
export function bildschirm(s,x,y,z,rx,ry=0,b=.53,h=.31) {
  s.dazu('pcbild',new THREE.PlaneGeometry(b,h),x,y,z,rx,ry);
}
export function malSchulseite(g) { // 1440 × 840
  g.fillStyle='#fff'; g.fillRect(0,0,1440,840);
  if(logo.image) g.drawImage(logo.image,54,30,266,72);
  function text(t,x,y,size,farbe='#122840',dicke=650) {
    g.font=dicke+' '+size+'px Arial, Helvetica, sans-serif'; g.fillStyle=farbe; g.fillText(t,x,y);
  }
  text('Schularten       News       Über uns       Schule & Karriere       Kontakt',504,77,26);
  if(foto.image) g.drawImage(foto.image,0,128,1440,808);
  const verlauf=g.createLinearGradient(0,0,1190,0);
  verlauf.addColorStop(0,'rgba(9,33,57,.95)'); verlauf.addColorStop(1,'rgba(9,33,57,.04)');
  g.fillStyle=verlauf;g.fillRect(0,128,1440,712);
  text('HEID TECH   /   TECHNISCHE SCHULE HEIDENHEIM',68,282,27,'#91e0ff');
  text('Deine Zukunft',64,401,94,'white',760); text('beginnt heute.',64,505,94,'white',760);
  g.fillStyle='#67c8ef'; g.fillRect(69,575,302,78);
  text('Bildungsnavi   →',99,626,30); text('www.heid-tech.de',72,786,26,'#fff');
}
export function schalteMonitoreEin(welt) {
  malSchulseite(schulbild.image.getContext('2d')); schulbild.needsUpdate=true;
  welt.traverse(n=>{if(n.isMesh && n.name==='pcbild') n.material=monitor;});
}
