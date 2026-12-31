// Auf der Wand und im Lesefenster denselben Ausschnitt der Originalkarte zeigen.
// Nur den äußeren Papierrand ausblenden, Druck, Quellen und Legende bleiben erhalten.
import { haengen } from './bau.js';
import { bildmat } from './material.js';

// Der scharfe Scan ist geschützt und liegt nur in unterlagen/ auf dem eigenen Rechner. Online gibt es eine grobe Fassung, auf der man die Felder nicht lesen kann.
const eigener=/^(localhost|127\.|192\.168\.|10\.|\[::1\]$)/.test(location.hostname);
const pfad='assets/bilder/nuklidkarte.avif',scharf='unterlagen/nuklidkarte.avif',x0=48,y0=54,B=4096-2*x0,H=2819-2*y0;
const ziele=[
  [2048,1410,4000,'<b>So liest du die Karte</b> · Jedes Feld steht für eine Kernsorte. Innerhalb eines Kartenabschnitts nimmt die Protonenzahl Z nach oben zu, die Neutronenzahl N nach rechts. In einer Zeile stehen die Isotope desselben Elements.'],
  [454,710,440,'<b>Kohlenstoff-14</b> hat 6 Protonen und 8 Neutronen. Die Massenzahl ist A = Z + N = 14. Links davon liegen die stabilen Isotope C-13 und C-12. Für C-14 gibt die Karte eine Halbwertszeit von 5730 Jahren an.'],
  [413,670,440,'<b>Von C-14 zu N-14</b> · Beim β⁻-Zerfall wird im Kern ein Neutron zu einem Proton. Ein Elektron und ein Elektron-Antineutrino werden frei. Gehe ein Feld nach links und eines nach oben. Der Stickstoffkern hat 7 Protonen und 7 Neutronen.'],
  [244,1835,392,'<b>Farben der Felder</b> · Schwarz kennzeichnet stabile Kerne, Türkis den β⁻-Zerfall, Rot den Elektroneneinfang oder β⁺-Zerfall und Gelb den α-Zerfall. Mehrfarbige Felder zeigen verschiedene Zerfallswege.']
];
export function nuklidkarte(app){
  const papier=bildmat(pfad,'A314',{color:'#e4e0d9',roughness:.96});
  papier.map.offset.set(x0/4096,y0/2819);
  papier.map.repeat.set(B/4096,H/2819);
  const shader=papier.onBeforeCompile, key=papier.customProgramCacheKey();
  papier.customProgramCacheKey=()=>key+'-wandkarte';
  papier.onBeforeCompile=(s,r)=>{
    shader(s,r);
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec3 grau=vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
      diffuseColor.rgb=mix(diffuseColor.rgb,grau,.46)*.91+.042;`);
  };
  const n=haengen(app.welt,'A314',papier,7.35,1.65,'O',8.5,1,H/B,.02);
  const d=document.getElementById('nuklide'),f=d.querySelector('figure'),box=f.firstElementChild;
  const img=box.querySelector('img'),marke=box.querySelector('span'),info=d.querySelector('p'),hinweis=d.querySelector('.grob');
  let x,y,zoom,wahl,griff;
  const minZoom=()=>Math.min(f.clientWidth/B,f.clientHeight/H);
  const grenze=(a,l)=>Math.min(Math.max(a,-Math.abs(l)/2),Math.abs(l)/2);
  function zeige(){
    const w=f.clientWidth,h=f.clientHeight;
    zoom=Math.max(minZoom(),Math.min(zoom,3));
    x=B*zoom<=w?B/2:B/2+grenze(x-B/2,B-w/zoom);
    y=H*zoom<=h?H/2:H/2+grenze(y-H/2,H-h/zoom);
    box.style.transform='translate('+(w/2-x*zoom)+'px,'+(h/2-y*zoom)+'px) scale('+zoom+')';
  }
  function springe(i){
    const [u,v,b,text]=ziele[i];wahl=i;x=u-x0;y=v-y0;
    // Auf einem Telefon reichen für den Zerfallsweg fünf benachbarte Spalten.
    const breite=i===3?b:Math.min(b,Math.max(207,f.clientWidth/1.75));
    zoom=i?Math.min(f.clientWidth/breite,f.clientHeight/(i===3?265:210),2.6):minZoom();
    marke.hidden=i===0||i===3;
    marke.style.left=(x-20)+'px';marke.style.top=(y-20)+'px';
    for(const k of d.querySelectorAll('[data-ziel]'))k.setAttribute('aria-pressed',+k.dataset.ziel===i);
    info.innerHTML=text;zeige();
  }
  function skaliere(faktor,px=0,py=0){
    const neu=Math.max(minZoom(),Math.min(3,zoom*faktor));
    x+=px*(1/zoom-1/neu);y+=py*(1/zoom-1/neu);zoom=neu;zeige();
  }
  for(const k of d.querySelectorAll('[data-ziel]'))k.onclick=()=>springe(+k.dataset.ziel);
  for(const k of d.querySelectorAll('[data-zoom]'))k.onclick=()=>skaliere(+k.dataset.zoom);
  function amPunkt(e,faktor){
    const r=f.getBoundingClientRect();
    skaliere(faktor,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
  }
  f.onwheel=e=>{e.preventDefault();amPunkt(e,e.deltaY<0?1.26:1/1.26);};
  f.onpointerdown=e=>{
    if(!e.isPrimary)return;
    f.setPointerCapture(e.pointerId);griff={x,y,u:e.clientX,v:e.clientY,id:e.pointerId};
  };
  f.onpointermove=e=>{
    if(griff?.id!==e.pointerId)return;
    const dx=e.clientX-griff.u,dy=e.clientY-griff.v;
    if(Math.hypot(dx,dy)>4)griff.zieht=true;
    if(griff.zieht){x=griff.x-dx/zoom;y=griff.y-dy/zoom;zeige();}
  };
  f.onpointerup=e=>{if(griff?.id===e.pointerId&&!griff.zieht)amPunkt(e,2);griff=null;};
  f.onlostpointercapture=()=>griff=null;
  f.onkeydown=e=>{
    const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(v){x+=v[0]*80/zoom;y+=v[1]*80/zoom;zeige();}
    else if(e.key==='+'||e.key==='-')skaliere(e.key==='+'?1.6:.625);
    else return;
    e.preventDefault();
  };
  window.addEventListener('resize',()=>{if(d.open)springe(wahl);});
  n.userData.aktion={raeume:['A314'],reichweite:2.8,text:()=>'Karlsruher Nuklidkarte ansehen',tun:()=>{
    const grob=()=>{img.onerror=null;img.src=pfad;hinweis.hidden=false;};
    if(eigener){img.onerror=grob;img.src=scharf;hinweis.hidden=true;}else grob();
    img.style.width='4096px';img.style.height='2819px';box.style.width=B+'px';box.style.height=H+'px';
    img.style.left=-x0+'px';img.style.top=-y0+'px';
    app.zeige(d);springe(0);
  }};
  app.griffe.push(n);
}
