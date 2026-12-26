// Drehscheibe 331 66 und Schemel 331 69. Die Radachse liegt lokal auf X.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { ring, kugel, quer, seiten } from './nachbau.js';
import { armhaltung, schulter, oberarm, unterarm, handlaenge } from './drehimpuls.js';
import { person, aermel, hand } from './prandtlperson.js';

const { PI, sin, cos } = Math, TAU=2*PI;
const hoehe = 1.177, abstand = .502, griff = .173;
const V = (x,y,z) => new THREE.Vector3(x,y,z), oben = V(0,1,0);

neueMaterialien({
  prandtlLack:{color:'#e4e6df',roughness:.48,metalness:.15},
  laufmantel:{color:'#232529',roughness:.85},
  radnabe:{color:'#343638',roughness:.38,metalness:.23},
  reflektor:{color:'#ff9d27',roughness:.31},
  hantelring:{color:'#48b4e1',metalness:.38,roughness:.4}
});

function basis(s) {
  const alt=s.basis.clone();
  for(let i=0;i<3;i++){
    s.basis.copy(alt).multiply(new THREE.Matrix4().makeRotationY(i*TAU/3));
    s.kasten('prandtlLack',.044,.041,.333,0,.052,.153)
      .kasten('radnabe',.044,.041,.004,0,.052,.321)
      .zyl('chrom',.006,.094,0,.055,.286)
      .zyl('schwarz',.02,.012,0,.006,.286,{r2:.009,n:24})
      .zyl('metall',.014,.009,0,.077,.286)
      .zyl('radnabe',.013,.018,0,.103,.286);
    for(let j=0;j<3;j++)kugel(s,'radnabe',.009,.014*sin(j*TAU/3),.106,.286+.014*cos(j*TAU/3),10);
  }
  s.basis.copy(alt);
  s.zyl('prandtlLack',.084,.044,0,.052,0,{n:40}).zyl('chrom',.063,.014,0,.081,0,{n:40});
}
function schemel(s) {
  s.zyl('prandtlLack',.225,.015,0,.095,0,{n:72});
  ring(s,'alu',.223,.002,0,.1,0,PI/2);
  // Die drei Streben verbinden die Beine, eine liegt vorn als Fußstütze.
  for(let i=0;i<3;i++){
    const a=PI+i*TAU/3,x=sin(a),z=cos(a);
    s.zyl('radnabe',.022,.008,.179*x,.106,.179*z,{n:24})
      .zyl('chrom',.004,.003,.194*x,.111,.194*z)
      .rohr('schwarz',[[.17*x,.11,.17*z],[.119*x,.601,.119*z]],.011,12,false)
      .rohr('radnabe',[[.15*x,.30,.15*z],[.15*sin(a+TAU/3),.30,.15*cos(a+TAU/3)]],.006,10,false);
  }
  s.zyl('radnabe',.143,.016,0,.594,0,{n:48}).zyl('stuhlholz',.2,.026,0,.615,0,{n:72});
  ring(s,'holz',.196,.004,0,.625,0,PI/2);
  ring(s,'holz',.198,.0024,0,.605,0,PI/2);
  s.kasten('rot',.015,.014,.002,0,.095,.225);
}
function laufrad(s){
  const alt=s.basis.clone();
  ring(s,'laufmantel',.23,.021,0,0,0,0,PI/2);
  // Profilblöcke, Reflexstreifen, Felge mit beidseitigen Flanken
  for(let i=0;i<72;i++){
    s.basis.copy(alt).multiply(new THREE.Matrix4().makeRotationX(TAU*i/72));
    for(const v of seiten)s.kasten('laufmantel',.015,.004,.012,v*.007,.25,0,0,v*.36);
  }
  s.basis.copy(alt);
  for(const v of seiten){
    ring(s,'radnabe',.225,.0014,v*.020,0,0,0,PI/2);
    ring(s,'chrom',.208,.005,v*.011,0,0,0,PI/2);
    s.zyl('radnabe',.067,.029,v*.045,0,0,{n:48,...quer})
      .zyl('schwarz',.052,.006,v*.062,0,0,{n:40,...quer})
      .zyl('metall',.024,.012,v*.07,0,0,{n:32,...quer});
    for(let j=0;j<5;j++)s.zyl('messing',.003,.003,v*.066,.041*cos(j*TAU/5),.041*sin(j*TAU/5),quer);
  }
  s.zyl('alu',.205,.024,0,0,0,{offen:true,n:64,...quer})
    .zyl('metall',.034,.096,0,0,0,{n:32,...quer});
  for(let i=0;i<36;i++){
    const a=TAU*i/36, v=i%2?1:-1, b=a+(i%4<2?1:-1)*.52;
    s.rohr('chrom',[[v*.043,.06*cos(b),.06*sin(b)],[v*.005,.208*cos(a),.208*sin(a)]],.00135,6,false)
      .rohr('metall',[[v*.005,.199*cos(a),.199*sin(a)],[v*.005,.208*cos(a),.208*sin(a)]],.0023,6,false);
  }
  s.zyl('messing',.0035,.024,0,-.195,0).zyl('schwarz',.004,.008,0,-.181,0);
  s.kasten('reflektor',.009,.021,.054,0,.166,0);
}
function achse(s) {
  s.zyl('metall',.009,.47,0,0,0,quer).zyl('reflektor',.019,.008,.24,0,0,quer);
  for(const v of seiten){
    s.zyl('schwarz',.016,.138,v*.165,0,0,{n:24,...quer})
      .zyl('radnabe',.019,.009,v*.233,0,0,{n:24,...quer})
      .zyl('radnabe',.021,.009,v*.099,0,0,{n:24,...quer});
    for(let i=0;i<22;i++)s.zyl('laufmantel',.0168,.0026,v*(.109+i*.0055),0,0,{n:16,...quer});
  }
}
MODELLE.prandtlschemel={baue:s=>{basis(s);schemel(s);},schatten:[.25]};
MODELLE.fahrradkreisel={baue:s=>{s.ort(0,.252,0,90);achse(s);laufrad(s);},schatten:[.18]};
MODELLE.prandtlversuch={baue:basis,schatten:[.4]};

function hantel(s,v){
  hand(s,v,0);
  s.zyl('chrom',.013,.228,0,0,0,{...quer,n:24});
  for(const w of seiten){
    s.zyl('metall',.023,.011,w*.06,0,0,{...quer,n:24})
      .zyl('radnabe',.067,.041,w*.087,0,0,{...quer,n:12})
      .zyl('laufmantel',.057,.006,w*.109,0,0,{...quer,n:12})
      .zyl('chrom',.019,.009,w*.113,0,0,{...quer,n:20});
    ring(s,'hantelring',.045,.003,w*.112,0,0,0,PI/2);
    s.zyl('hantelring',.0675,.005,w*.087,0,0,{...quer,n:12});
  }
}

// Der Fahrradkreisel gibt die beiden Griffpositionen vor. Die Ellenbogen
// liegen auf den Schnittkreisen der Kugeln um Schulter und Handgelenk.
// Bei den Hanteln liefert die Mechanik beide Gelenkpositionen direkt.
function arm(W,stuhl,v) {
  const basis=V(v*schulter[0],schulter[1],schulter[2]), aussen=V(v*.68,-1,-.38);
  const obenrum=W.gruppe(s=>aermel(s,oberarm,true),...basis.toArray(),stuhl);
  const untenrum=W.gruppe(s=>aermel(s,unterarm,false),0,0,0,stuhl);
  const gewicht=W.gruppe(s=>hantel(s,v),0,0,0,stuhl);
  const ziel=V(),richtung=V(),quer=V(),ellbogen=V(),seite=V(),matrix=new THREE.Matrix4();
  return {gewicht,folge(a,haltung){
    gewicht.visible=!!haltung;
    if(haltung){
      const spiegel=p=>V(v*p[0],p[1],p[2]);
      ellbogen.copy(spiegel(haltung.ellenbogen));
      gewicht.position.copy(spiegel(haltung.griff));
      richtung.copy(spiegel(haltung.richtung));
      ziel.copy(gewicht.position).addScaledVector(richtung,-handlaenge);
      // Hand und Hantel bleiben gemeinsam senkrecht zum Unterarm.
      quer.copy(oben).addScaledVector(richtung,-richtung.y).normalize().multiplyScalar(-v);
      seite.crossVectors(richtung,quer);
      gewicht.quaternion.setFromRotationMatrix(matrix.makeBasis(quer,seite,richtung));
    }else{
      ziel.set(v*griff*cos(a),hoehe+v*griff*sin(a),abstand-handlaenge);
      richtung.subVectors(ziel,basis);
      const d=richtung.length(), m=(d*d+oberarm**2-unterarm**2)/(2*d);
      richtung.normalize();
      aussen.y=-1+1.6*Math.max(0,v*sin(a));
      quer.copy(aussen).addScaledVector(richtung,-aussen.dot(richtung)).normalize();
      ellbogen.copy(basis).addScaledVector(richtung,m).addScaledVector(quer,Math.sqrt(Math.max(0,oberarm**2-m*m)));
    }
    obenrum.quaternion.setFromUnitVectors(oben,richtung.subVectors(ellbogen,basis).normalize());
    untenrum.position.copy(ellbogen);
    untenrum.quaternion.setFromUnitVectors(oben,richtung.subVectors(ziel,ellbogen).normalize());
  }};
}

export function prandtlModell(W) {
  const stuhl=W.gruppe(schemel),mensch=W.gruppe(person,0,0,0,stuhl);
  const halter=W.gruppe(achse,0,hoehe,abstand,stuhl);
  const haende=W.gruppe(s=>{for(const v of seiten)hand(s,v,v*griff);},0,0,0,halter);
  const rad=W.gruppe(laufrad,0,0,0,halter);
  const arme=seiten.map(v=>arm(W,mensch,v));
  return {halter,zeige(an){mensch.visible=haende.visible=an;},hanteln:arme.map(arm=>arm.gewicht),stelle(d,modus){
    stuhl.rotation.y=d.phi;
    halter.visible=!modus;
    const haltung=modus?armhaltung(d.weite):null;
    if(!modus){
      halter.rotation.z=d.alpha;
      rad.rotation.x=d.psi;
    }
    for(const arm of arme)arm.folge(d.alpha,haltung);
  }};
}
