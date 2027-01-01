// Sitzende Figur. Kopf, Ohren, Haar und Oberkörper sind fertige Netze aus
// prandtlnetze.js: vermessen und texturiert aus eigenen Fotos mit den
// Programmen in werkzeuge/figur. Beine, Ärmel und Schuhe entstehen hier aus
// Querschnitten. Vorne ist +z, Längen im Rundgang in Metern.
import * as THREE from 'three';
import { bild, neueMaterialien } from './material.js';
import { kugel, seiten, tief } from './nachbau.js';
import { netze } from './prandtlnetze.js';

const {sin,cos,PI}=Math, tau=2*PI, ATLAS=2048;
const jeans=[1792,0,256,896], schuh=[1536,1412,512,256], stoff=[1152,900,384,1100];
let atlas,flusen;
const foto=()=>atlas??=bild('assets/bilder/prandtl-figur.webp',{mitwarten:false});
const haar=()=>flusen??=bild('assets/bilder/prandtl-flusen.webp',{mitwarten:false});
neueMaterialien({
  alexKopf:{map:foto,roughness:.72},
  alexTuch:{map:foto,roughness:.92,side:THREE.DoubleSide},
  alexHemd:{color:'#0c0c0f',roughness:.93},
  // Lose Härchen mit weichem Rand. Sie verdecken nichts dahinter.
  alexFlusen:{map:haar,roughness:.9,transparent:true,depthWrite:false,alphaTest:.03,side:THREE.DoubleSide},
  alexGummi:{color:'#4b3d4c',roughness:.9},
  alexHaut:{color:'#c08a73',roughness:.74},
  alexNaht:{color:'#2b3446',roughness:.94},
  
  alexSohle:{color:'#ddd9c9',roughness:.88},
  alexLeder:{color:'#9b998e',roughness:.78},
  alexSenkel:{color:'#525664',roughness:.95}
});

// Erfüllt, sobald beide Fotos da sind. Vorher bliebe die Figur ohne Kopf und Kleidung.
export function fotosBereit(){
  const bis=performance.now()+20000;
  return Promise.all([foto(),haar()].map(t=>new Promise(ok=>{
    const schau=()=>t.image||performance.now()>bis?ok():setTimeout(schau,60);
    schau();
  })));
}

const roh=(b64,Art)=>{
  const b=atob(b64),a=new Uint8Array(b.length);
  for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  return new Art(a.buffer);
};
// Geschlossene Netze bekommen an der Texturnaht gemeinsame Normalen.
function nahtlos(geo,n,m){
  const norm=geo.attributes.normal,v=new THREE.Vector3(),w=new THREE.Vector3();
  for(let j=0;j<m;j++){
    const a=j*n,b=a+n-1;
    v.fromBufferAttribute(norm,a).add(w.fromBufferAttribute(norm,b)).normalize();
    norm.setXYZ(a,v.x,v.y,v.z);norm.setXYZ(b,v.x,v.y,v.z);
  }
}
function fertig(s,{stoff,n,m,aus,zu,feld,uv,p}){
  const punkte=Float32Array.from(roh(p,Int16Array),x=>x/20000),index=[];
  let lage;
  if(uv)lage=Float32Array.from(roh(uv,Uint16Array),x=>x/65535);
  else{
    const [x,y,b,h]=feld;
    lage=new Float32Array(2*n*m);
    for(let j=0,k=0;j<m;j++)for(let i=0;i<n;i++){
      lage[k++]=(x+.5+(b-1)*i/(n-1))/ATLAS;lage[k++]=1-(y+.5+(h-1)*j/(m-1))/ATLAS;
    }
  }
  for(let j=0;j<m-1;j++)for(let i=0;i<n-1;i++){
    const a=i+j*n,c=a+n;
    if(aus)index.push(a,a+1,c,c,a+1,c+1);else index.push(a,c,a+1,c,c+1,a+1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(punkte,3));
  geo.setAttribute('uv',new THREE.BufferAttribute(lage,2));
  geo.setIndex(index);geo.computeVertexNormals();
  if(zu)nahtlos(geo,n,m);
  s.dazu(stoff,geo);
}

// Parametrisches Netz mit eigener UV-Abwicklung je Körperteil.
function netz(s,feld,n,m,punkt,umkehren=false){
  const [x,y,b,h]=feld, p=[],uv=[],index=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m;
    const [X,Y,Z,t=v]=punkt(u,v,j);
    p.push(X,Y,Z);
    uv.push((x+3+(b-6)*u)/ATLAS,1-(y+3+(h-6)*t)/ATLAS);
    if(i<n&&j<m){
      const a=i+j*(n+1),c=a+n+1;
      if(umkehren)index.push(a,a+1,c,c,a+1,c+1);
      else index.push(a,c,a+1,c,c+1,a+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  geo.computeVertexNormals();
  nahtlos(geo,n+1,m+1);
  s.dazu('alexKopf',geo);
}

// Elliptische Schnitte vom Scheitel zum Saum. Optionale Werte versetzen
// das Zentrum in der Tiefe und setzen die Zeile in der Textur fest.
function form(s,feld,zeilen,umkehren=false,n=40){
  netz(s,feld,n,zeilen.length-1,(u,v,i)=>{
    const [y,rx,rz=rx,z=0,t=v]=zeilen[i],a=tau*(u-.5);
    return [rx*sin(a),y,z+rz*cos(a),t];
  },umkehren);
}
// teil: nur 'kopf', nur 'rumpf' (mit Beinen), nur 'brust' (ohne Beine) oder nur 'beine', sonst die ganze Figur
const amKopf=/^(kopf|ohr|zopf|haar)/;
function oberkoerper(s,teil){
  for(const [name,netz] of Object.entries(netze))if(name!=='hand'&&(!teil||amKopf.test(name)===(teil==='kopf')))fertig(s,netz);
  if(teil==='rumpf')return;
  // Haargummi am Ansatz des Zopfs
  for(let i=0;i<3;i++)s.dazu('alexGummi',new THREE.TorusGeometry(.0125,.003,10,24),0,1.4855+i*.0016,-.0135-i*.0042,-.36,0,0);
}

const amStuhl=v=>new THREE.Matrix4().makeRotationY(.09*v).setPosition(.112*v,.202,.234)
  .multiply(new THREE.Matrix4().makeRotationX(.17));
// Ein Schuh, Ursprung unter dem Knöchel, die Sohle liegt .035 darunter
export function einSchuh(s) {
  const schale=(m,x,y,z,b,h,t)=>s.dazu(m,new THREE.SphereGeometry(1,24,16).scale(b,h,t),x,y,z);
  schale('alexSohle',0,-.013,.018,.058,.022,.136);
  schale('alexSenkel',0,-.024,.018,.057,.013,.132);
  form(s,schuh,[[.089,.042,.053,-.037],[.061,.05,.077,-.022],[.044,.053,.101,-.004],
    [.035,.054,.121,.011],[.021,.057,.134,.017],[0,.057,.135,.017],[-.011,.052,.13,.017]]);
  schale('alexLeder',0,.043,-.055,.052,.052,.056);
  schale('alexSenkel',0,.061,.008,.032,.027,.066);
  for(let i=0;i<5;i++){
    const z=-.011+i*.016,y=.09-.002*i-.0012*i*i;
    for(const w of seiten){
      s.rohr('alexSohle',[[w*.051,.023,z],[w*.025,y-.007,z]],.004,6,false);
      s.rohr('alexSohle',[[w*.026,y-.007,z],[0,y+.001,z+.008],[-w*.025,y-.014,z+.016]],.0022,6);
    }
  }
  for(let i=0;i<5;i++)s.rohr('alexLeder',[[-.053,-.023,i*.022],[.053,-.023,i*.022]],.003,5,false);
}
function schuhe(s,lage=amStuhl) {
  const alt=s.basis.clone();
  for(const v of seiten){s.basis.copy(alt).multiply(lage(v));einSchuh(s);}
  s.basis.copy(alt);
}
// Einzelne Teile der Beine für Versuche, in denen sie sich bewegen (fahrrad.js). Oberschenkel: von der Hüfte im Ursprung
// längs +y, Unterseite nach +z. Unterschenkel: vom Knie im Ursprung längs -y, Schienbein nach +z. l: Streckung
export function becken(s,hoch=0,b=1){
  const g=new THREE.SphereGeometry(1,40,24).scale(.187*b,.111,.154),lage=g.attributes.uv;
  for(let i=0;i<lage.count;i++)lage.setXY(i,(jeans[0]+20+216*lage.getX(i))/ATLAS,1-(jeans[1]+120+90*lage.getY(i))/ATLAS);
  s.dazu('alexKopf',g,0,hoch,0);
}
const OBERSCHENKEL=[[0,.087,.089,0,0],[.091,.097,.097,0,.08],[.14,.093,.092,0,.12],[.18,.092,.09,0,.17],[.26,.084,.085,0,.25],[.33,.078,.079,0,.33],[.39,.077,.074,0,.417],[.424,.069,.061,0,.45],[.451,.049,.043,0,.475],[.464,.001,.001,0,.5]],
  UNTERSCHENKEL=[[.039,.061,.052,0,.43],[0,.073,.073,0,.46],[-.056,.075,.078,0,.509],[-.076,.071,.069,0,.53],[-.091,.073,.075,0,.55],[-.14,.072,.077,0,.61],[-.25,.057,.065,0,.73],[-.331,.052,.06,0,.837],[-.368,.055,.06,0,.9],[-.38,.05,.054,0,.93],[-.396,.055,.059,0,.973],[-.412,.053,.056,0,1]];
export const oberschenkel=(s,l=1)=>form(s,jeans,OBERSCHENKEL.map(([y,...r])=>[y*l,...r]),true);
export const unterschenkel=(s,l=1)=>form(s,jeans,UNTERSCHENKEL.map(([y,...r])=>[y*l,...r]));

export function person(s,teil=''){
  if(teil!=='beine')oberkoerper(s,teil==='brust'?'rumpf':teil);
  if(teil==='kopf'||teil==='brust')return;
  const becken=new THREE.SphereGeometry(1,40,24).scale(.187,.111,.154),lage=becken.attributes.uv;
  for(let i=0;i<lage.count;i++)lage.setXY(i,(jeans[0]+20+216*lage.getX(i))/ATLAS,1-(jeans[1]+120+90*lage.getY(i))/ATLAS);
  s.dazu('alexKopf',becken,0,.734,.022);
  const alt=s.basis.clone();
  for(const v of seiten){
    const x=.108*v;
    s.basis.copy(alt).multiply(new THREE.Matrix4().makeTranslation(x,.734,.006))
      .multiply(new THREE.Matrix4().makeRotationX(PI/2+.18));
    oberschenkel(s);
    s.basis.copy(alt).multiply(new THREE.Matrix4().makeTranslation(x,.664,.391))
      .multiply(new THREE.Matrix4().makeRotationX(.449));
    unterschenkel(s);
  }
  s.basis.copy(alt);
  schuhe(s);
}

// Beine im Stehen (winkelschleifer.js): Becken in Höhe hoch, füße: [x, z, Drehung] für links (v=1) und rechts
export function stehbeine(s,hoch,fuesse){
  const becken=new THREE.SphereGeometry(1,40,24).scale(.18,.125,.142),lage=becken.attributes.uv;
  for(let i=0;i<lage.count;i++)lage.setXY(i,(jeans[0]+20+216*lage.getX(i))/ATLAS,1-(jeans[1]+120+90*lage.getY(i))/ATLAS);
  s.dazu('alexKopf',becken,0,hoch,0);
  const alt=s.basis.clone(),fuss=v=>fuesse[v<0?1:0];
  for(const v of seiten){
    const [x,z,w]=fuss(v),von=new THREE.Vector3(.088*v,hoch-.01,0),bis=new THREE.Vector3(x-.03*sin(w),.118,z-.03*cos(w)),d=bis.clone().sub(von),l=d.length()/.86;
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),d.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),w));
    s.basis.copy(alt).multiply(new THREE.Matrix4().compose(von,q,new THREE.Vector3(1,1,1)));
    form(s,jeans,[[.03,.07,.08,0,0],[0,.09,.098,0,.03],[-.09,.097,.103,0,.1],[-.18,.09,.095,0,.19],[-.3,.081,.086,.003,.31],
      [-.4,.073,.077,.008,.42],[-.45,.07,.075,.011,.48],[-.5,.067,.071,.006,.55],[-.58,.066,.073,-.005,.65],[-.68,.058,.066,-.005,.77],
      [-.76,.054,.061,0,.87],[-.81,.056,.062,.002,.93],[-.84,.06,.066,.004,.97],[-.862,.056,.062,.004,1]].map(([y,...r])=>[y*l,...r]));
  }
  s.basis.copy(alt);
  schuhe(s,v=>{const [x,z,w]=fuss(v);return new THREE.Matrix4().makeRotationY(w).setPosition(x,.037,z);});
}

// Greifende Hand um eine Stange entlang x, der Unterarm kommt von -z.
// Das Netz zeigt die linke Hand (v=1), die rechte entsteht durch Spiegeln.
export function hand(s,v,x){
  const {stoff,p,uv,i}=netze.hand,geo=new THREE.BufferGeometry(),index=Array.from(roh(i,Uint16Array));
  const punkte=Float32Array.from(roh(p,Int16Array),(w,k)=>w/20000*(k%3?1:v));
  if(v<0)for(let k=0;k<index.length;k+=3)[index[k],index[k+1]]=[index[k+1],index[k]];
  geo.setAttribute('position',new THREE.BufferAttribute(punkte,3));
  geo.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(roh(uv,Uint16Array),w=>w/65535),2));
  geo.setIndex(index);geo.computeVertexNormals();
  s.dazu(stoff,geo,x);
}

export function aermel(s,l,oben) {
  const profil=oben?[
    [-.059,.001],[-.052,.035],[-.029,.064],[0,.072],[.055,.071],[.14,.064],
    [.205,.059],[.221,.061],[.236,.058],[.248,.06],[.28,.056],[.31,.056],[.34,.039],[.35,.009]
  ]:[
    [-.041,.023],[-.029,.048],[0,.055],[.018,.059],[.032,.053],[.047,.057],
    [.059,.054],[.083,.055],[.104,.052],[.124,.054],[.164,.049],[.21,.046],[l-.027,.045],[l-.013,.044],[l-.011,.038]
  ];
  form(s,stoff,profil.map(([y,r])=>[y,r,r,0,oben?(y+.059)*.51/.409:.51+(y+.041)*.49/(l+.03)]),true,28);
  if(!oben){
    s.zyl('alexHaut',.031,.066,0,l-.012,0,{n:20});
    kugel(s,'alexHaut',.031,0,l,0,16);
    s.zyl('alexNaht',.045,.004,0,l-.013,0,{n:32});
    for(let i=0;i<3;i++)s.zyl('radnabe',.006,.004,0,l-.033-i*.017,.046,tief);
  }
}
