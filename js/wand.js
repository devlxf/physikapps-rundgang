// Die Körper in den Halterungen sind je Leiste und Material zusammengefasst.
// Nur wenn ein Teil geht oder zurückkommt, wird die betreffende Leiste neu gebaut.
import * as THREE from 'three';
import { gruppe, Sammler } from './bau.js';
import { stangen, netzkabel } from './moebel.js';
import { MOEBEL, RAEUME } from './plan.js';
import { MODELLE } from './modelle.js';
import { neueMaterialien, bild as foto } from './material.js';
import { bild, flaeche, schrift, strich, tief, quer, seiten } from './nachbau.js';
import { kabelende, haengekabel, messleitung, kabelring, blechleisten, MESS } from './wandkabel.js';
import * as lehr from './lehrmittel.js';

const FENSTERLEISTE=[1.05,1.86,-.59]; // Mitte der Kabelleiste (x im Raum), Höhe, Abstand der Bügelleiste nach links
const PI=Math.PI, grad=PI/180, farben={grau:'grau',hellgrau:'grau',gelb:'gelb',blau:'blau',rot:'rot',schwarz:'schwarz',gruen:'grün',weiss:'weiß'};
neueMaterialien({
  wandfoto:{map:()=>foto('assets/bilder/kabelwand.webp',{raum:'A315'}),transparent:true,depthWrite:false,roughness:.7},
  fachnummer:flaeche(768,82,'#183760',g=>schrift(g,'HANDYGARAGE',384,41,48,'#ecf6ff',700)),
  griffgelb:{color:'#ffbe18',roughness:.36}, tafelglas:{color:'#daf3f9',transparent:true,opacity:.36,depthWrite:false},
  meterstab:flaeche(2048,156,'#ffe9a8',g=>{
    for(let i=0;i<=100;i++){
      const x=24+i*20;
      g.fillStyle=i%10?'#272421':'#b63424'; g.fillRect(x,0,i%5?2:4,i%10?i%5?20:34:50);
      if(i%5===0) schrift(g,i,x,72,30);
    }
  }),
  winkelmesser:flaeche(1024,512,null,g=>{
    g.translate(512,4); g.lineWidth=3;g.strokeStyle='#27231b';
    for(let i=0;i<=180;i++){
      const a=i*grad, c=Math.cos(a),s=Math.sin(a), r=i%10 ? i%5?370:348 : 324;
      strich(g,c*r,s*r,c*386,s*386);
      if(!(i%10)) schrift(g,i,c*292,s*292+13,26);
    }
    for(let i=-30;i<=30;i++) g.fillRect(i*16,0,2,i%5?18:32);
  },{transparent:true,depthWrite:false,side:THREE.DoubleSide})
});
function werkzeug(s,typ) {
  if(typ==='Lineal'){
    s.kasten('griffgelb',1.024,.078,.008,0,0,0);
    bild(s,'meterstab',1.024,.078,0,0,.0044);
    s.kasten('griffgelb',.15,.023,.047,0,-.015,.026);
  } else if(typ==='Geodreieck'){
    const f=new THREE.Shape(); f.moveTo(-.34,.17);f.lineTo(.34,.17);f.lineTo(0,-.17);f.closePath();
    s.dazu('tafelglas',new THREE.ExtrudeGeometry(f,{depth:.006,bevelEnabled:false}));
    bild(s,'winkelmesser',.68,.34,0,0,.007);
    s.rohr('griffgelb',[[-.34,.17,.004],[0,-.17,.004],[.34,.17,.004],[-.34,.17,.004]],.004,7,false);
    s.kasten('griffgelb',.103,.021,.036,0,.089,.024);
  } else {
    for(const v of seiten){
      s.kasten('alu',.023,.49,.019,v*.054,0,0,0,0,v*.22);
      s.zyl('griffgelb',.024,.085,v*.1,-.211,0,{rz:v*.22});
      s.zyl(v<0?'schwarz':'weiss',.01,.042,v*.112,-.26,0,{rz:v*.22});
    }
    s.zyl('griffgelb',.036,.035,0,.234,0,tief).zyl('schwarz',.012,.042,0,.234,0,tief);
  }
}
function rolle(s,{m,dick,k,y0,y1}) {
  const n=Math.max(1,Math.round(-(y0+y1)/.61)),r=Math.max(.06,-(y0+y1)/(n*PI*2)), h=.024;
  s.rohr(m,Array.from({length:n*26+1},(_,i)=>{
    const a=2*PI*i/26;
    return [r*Math.cos(a),h+i*dick*2/26,r*Math.sin(a)];
  }),dick,7,1);
  const a=k===0||k===1?'netz':k, b=k===0?'geraet':k===1||k==='leiste'?'netz':k;
  for(const v of seiten){
    const y=h+(v===1?n*2*dick:0);
    s.rohr(m,[[r,y,0],[r+.033,y,.076*v],[r*.3,h,(r+.036)*v]],dick);
    const ende=new Sammler(s.raum); kabelende(ende,m,v===1?b:a,0,0,0);
    for(const [name,l] of Object.entries(ende.teile)) for(const geo of l) s.dazu(name,geo,r*.3,h,(r+.036)*v,-PI/2,0,-PI/2);
  }
}
Object.assign(MODELLE,{
  wandkabel:{baue:(s,_,e)=>rolle(s,e)},
  stativstab:{baue:(s,_,e)=>s.zyl(e.m,e.R,e.l,0,e.R,0,{...quer,n:16}),laengs:true},
  tafelgeraet:{baue:(s,_,e)=>{werkzeug(s,e.werkzeug);for(const l of Object.values(s.teile)) for(const g of l) g.rotateX(-PI/2).translate(0,.026,0);},laengs:true}
});

function halter(app,raum,x,z,gradY) {
  const ort=new THREE.Group(), objekte=new THREE.Group(), liste=[];
  gruppe(app.welt,raum).add(ort);ort.position.set(x,0,z);ort.rotation.y=gradY*grad;ort.add(objekte);
  let wartet=false;
  function zeichne(){
    wartet=false;
    for(const n of objekte.children) n.geometry.dispose();
    objekte.clear();
    const s=new Sammler(raum);
    for(const {t,aktion,position,baue} of liste) {
      const weg=t.draussen||t.fort;
      aktion.raeume=weg?[]:[raum];
      if(!weg) baue(s.ort(...position));
    }
    s.fertig(objekte);app.unruhe();
  }
  function haenge(n,modell,extra,position,mass,baue,dy=0) {
    const drin=new THREE.Group(); drin.position.set(...position);ort.add(drin);
    const t={n,modell,extra,form:n,u:[],platz:0,stufe:0,draussen:false,wand:raum};
    t.bogen={stand:true,s:{drin},teile:[t],laden:async()=>{},zeige:()=>{if(!wartet){wartet=true;queueMicrotask(zeichne);}}};
    const griff=new THREE.Mesh(new THREE.BoxGeometry(...mass));griff.visible=false;griff.position.y=dy;drin.add(griff);
    const aktion=griff.userData.aktion={teil:t,reichweite:2.7,text:()=>'nehmen · '+n,tun:()=>lehr.nimm(t)};
    liste.push({t,aktion,position,baue});lehr.teile.push(t);
  }
  function leitung(x,y,b,h,e,baue) {
    const name=({mess:'Messleitung',0:'Netzkabel',1:'Verlängerungskabel',leiste:'Steckdosenleiste',tastkopf:'Tastkopf'})[e.k];
    haenge(name+' · '+(farben[e.m]||e.m),'wandkabel',e,[x,y-h/2,.055],[b,h,.03],baue);
  }
  return {haenge,leitung,zeichne,ort};
}

// Koordinaten im Originalfoto (auf Breite 900, mit 35 px Rand oben).
// Alle Stücke teilen sich eine Textur. Erst beim Abnehmen entsteht der 3D-Körper.
function fotowand(app,m) {
  const klein=m.raum==='A313', a=halter(app,m.raum,m.x,m.z,180+m.dreh);
  const k=2.8/900, X=x=>(x-(klein?450:410))*k, Y=y=>(565-y)*k+(klein?0:.18);
  const fest=new Sammler(m.raum);
  const rechteck=(l,o,r,u)=>[[l,o],[r,o],[r,u],[l,u]];
  function ausschnitt(s,punkte,x=0,y=0) {
    const geo=new THREE.ShapeGeometry(new THREE.Shape(punkte.map(([u,v])=>new THREE.Vector2(X(u)-x,Y(v)-y))));
    const {position:p,uv}=geo.attributes;
    for(let i=0;i<p.count;i++) uv.setXY(i,(p.getX(i)+x-X(0))/2.8,(p.getY(i)+y-Y(565))/1.65);
    s.dazu('wandfoto',geo,0,0,x||y?0:.023);
  }
  fest.kasten('weiss',.714,1.08,.014,X(410),Y(319),.012);
  const teile=[
    ['Lineal',300,150,356,490,rechteck(300,150,356,490)],
    ['Geodreieck',356,156,473,380,[[356,150],[520,150],[520,306],[474,306],[425,381],[425,490],[356,490]]],
    ['Zirkel',438,310,520,490,[[425,381],[474,306],[520,306],[520,490],[425,490]]]
  ];
  for (const [werkzeug,l,o,r,u,p] of teile) {
    const x=X((l+r)/2),y=Y((o+u)/2);
    a.haenge(werkzeug,'tafelgeraet',{werkzeug},[x,y,.023],[(r-l)*k,(u-o)*k,.018],s=>ausschnitt(s,p,x,y));
  }
  if(klein) {
    for(const b of [[0,35,90,565],[90,35,300,79],[300,35,520,150],[300,490,520,565],[520,35,750,63],[750,35,900,565]])
      ausschnitt(fest,rechteck(...b));
    for (const [l,r,n,m,h,hv] of [[90,171,7,'blau',397],[171,226,6,'rot',397],[226,300,7,'gelb',397],
      [520,611,7,'gruen',395],[611,646,3,'weiss',515],[646,706,5,'schwarz',540,true],[706,750,5,'schwarz',510,true]]) {
      const o=l<300?79:63;
      for(let i=0;i<n;i++) {
        const d=(r-l)/n,x=X(l+(i+.5)*d),y=Y((o+h)/2);
        const e={m,dick:hv?.005:.003,k:hv?'hv':'mess',y0:-.6-.09*(i%4),y1:-.7-.12*(i%4)};
        a.haenge((hv?'Hochspannungskabel':'Messleitung')+' · '+farben[m],'wandkabel',e,[x,y,.023],[d*k,(h-o)*k,.018],
          s=>ausschnitt(s,rechteck(l+i*d,o,l+(i+1)*d,565),x,y));
      }
    }
  }
  fest.fertig(a.ort);a.zeichne();
}

function handygaragen(app) {
  let fach=null;
  const telefon=new THREE.Group(), handy=new Sammler('A314');
  handy.kasten('alu',.068,.113,.009,0,.01,0).kasten('petrol',.063,.108,.002,0,.011,.005)
    .zyl('schwarz',.005,.002,-.022,.052,.007,tief).zyl('alu',.002,.002,-.009,.052,.007,tief);
  handy.fertig(telefon);
  for(const m of MOEBEL.filter(m=>m.art==='halter')) {
    const g=new THREE.Group(), s=new Sammler(m.raum);
    gruppe(app.welt,m.raum).add(g);g.position.set(m.x,1.55,m.z);g.rotation.y=m.dreh*grad;
    bild(s,'fachnummer',.55,.059,0,.456,.002);
    for(let i=0;i<30;i++){
      const n=i+1,x=(i%6-2.5)*.09,y=.287-Math.floor(i/6)*.157;
      const griff=new THREE.Mesh(new THREE.BoxGeometry(.089,.154,.03));griff.visible=false;griff.position.set(x,y,.012);g.add(griff);
      const hier=()=>fach===griff;
      griff.userData.aktion={raeume:[m.raum],reichweite:2.5,
        text:()=>'Handygarage · Fach '+n+(hier()?' · Handy mitnehmen':fach?' · Handy umstecken':' · Handy ablegen'),
        tun:()=>{
          fach=hier()?null:griff;
          if(fach){g.add(telefon);telefon.position.set(x,y+.036,.017);}
          else telefon.removeFromParent();
          app.melde(hier()?'Dein Handy bleibt während der Stunde in Fach '+n+'.':'Du hast dein Handy wieder dabei.');app.unruhe();}};
    }
    s.fertig(g);
  }
}
export function baueWandteile(app) {
  for(const m of MOEBEL.filter(m=>m.art==='tafel')) fotowand(app,m);
  handygaragen(app);
  for(const m of MOEBEL.filter(m=>m.art==='kabelstaender')) {
    const a=halter(app,m.raum,m.x,m.z,m.dreh);
    for(const v of seiten) for(let i=0;i<24;i++) {
      const farbe=v<0?'rot':m.farbe==='blaugelb'&&i<4?'gelb':'blau';
      const x=(i-11.5)*.018, l=(i%3===0?.562:1.101)+.044*Math.sin(13*i+v);
      const e={m:farbe,dick:.0026,k:'mess',y0:-l,y1:0};
      a.haenge('Messleitung · '+farben[farbe],'wandkabel',e,[x,1.638,v*.069],[.018,l,.056],s=>{
        const b=.017*Math.cos(i*13.4), d=.014*Math.sin(i+v);
        s.zyl(farbe,.0054,.04,0,0,0,{rz:.09,rx:-v*.42}).zyl('metall',.002,.015,-.002,.024,-v*.01,{rx:-v*.42});
        s.rohr(farbe,[[0,-.013,0],[.001,-.07,v*.005],[b*.55,-l*.42,v*(.01+d)],[b,-l*.83,d],[b*.9,-l,d]],e.dick,7);
        kabelende(s,farbe,'mess',b*.9,-l,d);
        s.zyl(farbe,.006,.006,b*.9,-l-.023,d);
      },-l/2);
    }
    a.zeichne();
  }
  // Netzkabel und Steckdosenleisten neben der Tür zu A314
  const ost=halter(app,'A315',8.5,10.615,-90);
  netzkabel.forEach((e,i)=>{
    const f={...e,y0:e.y0-2.08,y1:e.y1-2.08},h=-Math.min(f.y0,f.y1)+.06;
    ost.leitung(e.x,2.09,e.k==='leiste'?.05:.02,h,f,s=>haengekabel(s,f,h/2,i));
  });
  ost.zeichne();
  // Hinten am Fenster: Messleitungen, grüner Kabelring und Bügel
  const [xk,yk,xb]=FENSTERLEISTE,sued=halter(app,'A315',xk,RAEUME.A315.z1,180);
  MESS.forEach((q,i)=>sued.leitung(q[2],yk,.012,q[1],{m:q[0]==='wkHaut'?'weiss':q[0]==='grau'?'grau':'schwarz',dick:.0026,k:'mess',y0:-q[1],y1:-q[1]*.93},
    s=>messleitung(s,q,q[1]/2,i)));
  sued.haenge('Netzwerkkabel · grün','wandkabel',{m:'gruen',dick:.0026,k:'mess',y0:-1.4,y1:-1.4},[xb+.225,yk-.55,.05],[.2,.46,.03],s=>kabelring(s,.225));
  const fest=new Sammler('A315');blechleisten(fest.ort(0,yk,0),xb);fest.fertig(sued.ort);
  sued.zeichne();
  const st=halter(app,'A315',8.5,13.95,-90);
  for(const e of stangen){
    const {x,z,l,m,R,k,d}=e;
    st.haenge('Stativstange · '+Math.round(100*l)+' cm','stativstab',e,[x+k*l/2,l/2+.022,z+d*l/2],[.021,l,.02],s=>s.zyl(m,R,l,0,0,0,{n:10,rz:-k,rx:d}));
  }
  st.zeichne();
}
