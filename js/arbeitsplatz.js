// Fensterarbeitsplatz in der Vorbereitung A315 (Foto 44 und Bilder der Geräte):
// PC mit Bildschirm, weißer Farblaserdrucker, schwarzer Laptop, dazu der blaue
// Thermobecher. Bildschirm und Laptop zeigen beide die Schulseite (schulbild.js).
import * as THREE from 'three';
import { leinwand, neueMaterialien, zufall } from './material.js';
import { bildschirm } from './schulbild.js';
import { MODELLE } from './modelle.js';
import { freistehend } from './freistehend.js';
import { flaeche, schrift, bild, drehteil, quer, tief } from './nachbau.js';
import { rundeck, laptop, stelle, SCHIRM } from './laborgeraete.js';
import { maus, tastatur } from './moebel.js';

const PI=Math.PI;
neueMaterialien({
  druckerweiss:{color:'#f1f1ee',roughness:.42}, druckerfuge:{color:'#b9bab8',roughness:.6}, notebookschwarz:{color:'#17181a',roughness:.5}, notebookglatt:{color:'#222326',roughness:.32},
  druckerfeld:flaeche(420,300,'#17181b',(g,b)=>{
    g.fillStyle='#0c3557';g.fillRect(34,26,352,150);g.fillStyle='#e9f4fb';for(const x of [62,180,298])g.fillRect(x,58,62,56);
    schrift(g,'Bereit',b/2,146,27,'#fff');g.fillStyle='#4a4d52';
    for(let i=0;i<10;i++)for(let j=0;j<3;j++)g.fillRect(36+i*35.5,198+j*31,26,20);
  },{roughness:.3}),
  druckertyp:flaeche(400,44,'#f1f1ee',g=>schrift(g,'Color LaserJet M554',392,23,28,'#6c6f72',500,'right'),{roughness:.42}),
  becherblau:{map:()=>huelle(),color:'#fff',roughness:.62}, becherstahl:{color:'#c4c7ca',roughness:.34,metalness:.75}, becherdeckel:{color:'#18191b',roughness:.55}
});
// Silikonhülle: Kaffeewörter, Ton in Ton geprägt
function huelle() {
  return leinwand(1024,512,(g,b,h)=>{
    g.fillStyle='#1f4a80';g.fillRect(0,0,b,h);
    const r=zufall(5), worte=[['espresso',70,'600'],['Tea','74','italic 600'],['Coffee',120,'italic 700'],['CORTADO',42,'700'],['latte macchiato',74,'500'],['CAFÉ',96,'500'],['cappuccino',80,'italic 600'],['TEA',58,'700'],['café au lait',72,'500'],['MOKKA',62,'700'],['Espresso',98,'italic 700']];
    g.textBaseline='middle';g.textAlign='left';
    let k=0;
    for(let y=48;y<h;y+=84){
      let x=-r()*120;
      while(x<b){
        const [t,px,art]=worte[k++%worte.length], p=Math.min(+px,84);
        g.font=`${art} ${p}px Georgia, "Segoe Script", cursive`;
        const w=g.measureText(t).width;
        g.fillStyle='#143763';g.fillText(t,x+2,y+3);g.fillStyle='#3a689f';g.fillText(t,x-1.5,y-2);g.fillStyle='#24528a';g.fillText(t,x,y);
        x+=w+26;
      }
    }
  },{wiederholen:true});
}
export function becher(s) {                          // 20 cm hoch, blaue Hülle zwischen zwei Stahlringen
  drehteil(s,'becherstahl',[[.0001,.001],[.0305,.001],[.0315,.003],[.0345,.038],[.0378,.147],[.0378,.158],[.034,.159]],0,0,0,0,0,0,56);
  // viele gleich hohe Stücke, damit die Schrift nicht verzerrt
  drehteil(s,'becherblau',Array.from({length:41},(_,i)=>[.0352+.0034*i/40-(i%40?0:.001),.0408+.1058*i/40]),0,0,0,0,0,0,64);
  drehteil(s,'becherdeckel',[[.0376,.158],[.0381,.16],[.0381,.183],[.0374,.1845],[.0376,.186],[.0356,.1975],[.0338,.1985],[.032,.196],[.0318,.192],[.0001,.1915]],0,0,0,0,0,0,56);
  s.zyl('becherdeckel',.013,.0016,0,.1925,0,{n:32}).zyl('schwarz',.003,.0006,.021,.1921,0,{n:14});
}
MODELLE.travelbecher={baue:becher};

function drucker(s,x,y,z) {                          // 46 × 48 × 40 cm
  const B=.458,H=.398,T=.45;
  stelle(s,x,z,0,s=>{
    const block=(h,yy,t=T)=>s.dazu('druckerweiss',new THREE.ExtrudeGeometry(rundeck(B-.004,t-.004,.02),{depth:h-.004,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:8}),0,yy+.002,0,-PI/2);
    s.kasten('schwarz',B-.05,.012,T-.05,0,.006,0);block(.088,.01);s.kasten('druckerfuge',B-.012,.004,T-.012,0,.1,0);block(.214,.102);
    s.kasten('druckerfuge',B-.012,.003,T-.012,0,.3175,0);
    // oben offen: Papierablage, rechts das Bedienfeld
    s.kasten('druckerweiss',.052,.076,T-.012,-B/2+.032,.357,0).kasten('druckerweiss',.15,.076,T-.012,B/2-.081,.357,0).kasten('druckerweiss',B-.02,.076,.05,0,.357,-T/2+.032).kasten('druckerweiss',B-.02,.02,.04,0,.329,T/2-.027);
    s.kasten('anthrazit',.25,.004,T-.08,-.045,.344,.0,.1).kasten('papier',.21,.0025,.25,-.045,.351,.05,.1,.03).kasten('anthrazit',.25,.045,.006,-.045,.36,-T/2+.062);
    s.kasten('anthrazit',.118,.012,.092,B/2-.082,.402,.13,.32);bild(s,'druckerfeld',.108,.08,B/2-.082,.4092,.1322,-PI/2+.32);
    // Vorderseite: Fächer, Einschalter, Schriftzug
    s.kasten('schwarz',.005,.038,.002,B/2-.075,.056,T/2+.0008).zyl('chrom',.009,.002,B/2-.05,.292,T/2+.0005,{...tief,n:26}).zyl('druckerweiss',.0076,.0026,B/2-.05,.292,T/2+.0005,{...tief,n:26});
    s.zyl('metall',.021,.002,0,.225,T/2+.0006,{...tief,n:40}).zyl('hellgrau',.019,.0026,0,.225,T/2+.0006,{...tief,n:40});bild(s,'druckertyp',.12,.0132,B/2-.075,.13,T/2+.0014);
    s.kasten('druckerfuge',.0015,.19,.3,-B/2-.0004,.21,-.02).kasten('druckerfuge',.0015,.06,.002,B/2+.0004,.21,.12);
    s.rohr('schwarz',[[.12,.08,-T/2],[.14,.03,-T/2-.05],[.22,.006,-T/2-.045],[.3,.006,-T/2-.05],[.37,.05,-T/2-.07],[.39,.1,-T/2-.1]],.004,8,8);
  },y);
}
function rechner(s,x,y,z) {                          // schwarzer Turm neben dem Bildschirm
  s.kasten('schwarz',.175,.37,.36,x,y+.19,z).kasten('anthrazit',.17,.36,.004,x,y+.19,z+.182).kasten('schwarz',.146,.042,.004,x,y+.33,z+.184).kasten('schwarz',.146,.02,.004,x,y+.285,z+.184)
    .kasten('papier',.075,.02,.001,x-.005,y+.255,z+.1845).kasten('hellgrau',.03,.012,.001,x+.045,y+.22,z+.1845).zyl('ledgruen',.0025,.002,x+.066,y+.19,z+.184,{...tief,n:12}).zyl('hellgrau',.008,.003,x+.055,y+.2,z+.184,{...tief,n:20});
  for(let i=0;i<9;i++)s.kasten('schwarz',.12,.003,.004,x,y+.05+i*.012,z+.184);
}
// Alles, was auf der Arbeitsplatte steht. Vom Raum aus gesehen liegt +x rechts
export function fensterplatz(s,y) {
  const zettel=zufall(8), zw=(a,b)=>a+zettel()*(b-a);
  const x=-.62,w=.06;
  s.kasten('schwarz',.56,.34,.03,x,y+.33,-.14,-.06,w).kasten('bildschirm',.53,.31,.004,x,y+.332,-.12,-.06,w).kasten('schwarz',.05,.18,.04,x,y+.09,-.17).kasten('schwarz',.25,.012,.19,x,y+.006,-.15);
  bildschirm(s,x,y+.332,-.116,-.06,w);
  tastatur(s,x-.03,y,.13);maus(s,x+.3,y,.15,.08);
  rechner(s,-.12,y,-.06);
  drucker(s,.35,y,-.06);
  // Laptop, leicht zum Platz gedreht; die Schulseite liegt wie beim Coulomb-Versuch im Deckel
  stelle(s,1.42,.02,-.14,s=>{
    laptop(s,1.92,'notebookschwarz','notebookglatt');
    const A=s.basis;s.basis=A.clone().multiply(new THREE.Matrix4().makeRotationX(PI/2-1.92).setPosition(0,.017,-.104));
    bildschirm(s,0,SCHIRM.y,.0022,0,0,SCHIRM.b,SCHIRM.h);s.basis=A;
    s.zyl('rot',.0028,.002,0,.0168,-.038,{n:14}).zyl('ledgruen',.0015,.0006,.145,.0158,.09,{n:10});
  },y);
  s.rohr('schwarz',[[1.27,y+.008,-.04],[1.18,y+.004,-.14],[1.02,y+.004,-.28],[.88,y+.03,-.35],[.823,y+.1,-.355]],.0022,6,8).zyl('schwarz',.017,.024,.817,y+.1,-.376,{...tief,n:24});
  // Doppelsteckdose an der Wand, dort steckt der Drucker
  s.kasten('weiss',.16,.082,.012,.78,y+.1,-.392);for(const v of [-1,1])s.zyl('hellgrau',.021,.002,.78+v*.037,y+.1,-.3855,{...tief,n:28});s.zyl('schwarz',.019,.03,.743,y+.1,-.375,{...tief,n:24});
  // Telefon, Papiere, Schachteln
  s.kasten('schwarz',.16,.05,.2,-1.06,y+.03,-.06,0,.3).kasten('schwarz',.05,.035,.2,-1.1,y+.07,-.06,0,.3).kasten('hellgrau',.06,.003,.08,-1.02,y+.057,-.05,0,.3);
  for(const [px,pz,pw,h] of [[1.78,.03,.2,.004],[2.05,-.02,-.3,.009],[2.09,.0,-.12,.006],[1.12,.16,.1,.003],[-1.45,.1,.4,.004]])s.kasten('papier',.21,h,.297,px,y+h/2,pz,0,pw);
  s.kasten('karton',.34,.075,.24,-2.05,y+.038,.02,0,.08).kasten('papier',.3,.03,.22,-2.04,y+.09,.02,0,.05).kasten('karton',.31,.09,.22,-1.95,y+.046,-.24,0,-.06).kasten('rot',.28,.03,.2,-1.95,y+.107,-.24,0,-.1).kasten('karton',.3,.07,.22,-1.94,y+.157,-.24,0,.05);
  for(let i=0;i<3;i++)s.kasten('papier',.2,.002,.28,zw(-1.7,-1.5),y+.001+i*.002,zw(-.05,.1),0,zw(-.4,.4));
}
export function stelleBecherAuf(app,platz) {
  // rechts neben dem Drucker; vom Raum aus gesehen in Reichweite
  freistehend(app,{modell:'travelbecher',name:'Blauer Thermobecher',raum:'A315',ort:platz,w:.6,reichweite:3});
}
