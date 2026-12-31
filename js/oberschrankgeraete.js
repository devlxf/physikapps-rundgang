// A313, Oberschränke 1 und 3 bis 5: Bücher, Feldmodelle, Kondensatorplatten, Hall-Geräte, Röhren, Übungstransformator
// (Fotos 122234, 122347, 122349, 122405, 122407, 122433 und die Ordner 018 bis 020). Maße in m, +z zur Tür.
import { hallmagnet } from './hallgeraet.js';
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { front } from './versuchsaufbau.js';
import { kugel,ring,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { schild,knaeuel,flasche } from './kistenbau.js';
import './sammlung.js';

const {PI,sin,cos}=Math,flach=PI/2;
export const M=(id,baue,blick=.44)=>MODELLE['of'+id]={baue,blick,schatten:[.4]};
neueMaterialien({
  obBlatt:{color:'#f3f0e6',roughness:.85},obGrau:{color:'#8d8f8c',roughness:.7},obBlauband:{color:'#1f4f9c',roughness:.5},obGelb:{color:'#f2d21f',roughness:.5},obOcker:{color:'#d79c2c',roughness:.6},
  obRot:{color:'#a4232c',roughness:.45},obRosa:{color:'#b7697f',roughness:.45},obLachs:{color:'#f09f80',roughness:.6},obBeutel:{color:'#1d2355',roughness:.35},
  obNautilus:front(520,170,'#3f9ad4',[['NAUTILUS',290,72,52,'#ffffff'],['Fahrzeug',300,128,24,'#eaf6ff',500]],g=>{g.globalAlpha=.25;g.fillStyle='#ffffff';for(let i=0;i<60;i++)g.fillRect((i*97)%520,(i*53)%170,30+i%40,3);g.globalAlpha=1;}),
  obRaabits:front(170,620,'#b7697f',[['RAAbits',85,40,34,'#f6dfe6']],g=>{g.fillStyle='#c98aa0';g.fillRect(28,250,114,120);}),
  obOrdner:front(150,620,'#a4232c',[['PHYSIK',75,350,30,'#f4d9da']],g=>{g.fillStyle='#c4545c';for(const x of [45,75,105]){g.beginPath();g.arc(x,250,16,0,7);g.fill();g.fillRect(x-16,262,32,50);}}),
  obHeft:front(420,560,'#f4f3ee',[['www.RAAbits.de',210,60,34,'#3a3f45']],g=>{g.fillStyle='#d8d9d6';g.fillRect(40,120,340,240);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(120,420,180,90);}),
  obMathe:front(420,560,'#f09f80',[['Mathematisches',210,60,38,'#2c3e7a'],['Grundgerüst',210,108,38,'#2c3e7a']],g=>{g.fillStyle='#3b62a8';g.fillRect(40,170,340,300);g.fillStyle='#8fb0dc';for(let i=0;i<7;i++)g.fillRect(60+i*44,200+20*(i%3),22,240-30*(i%3));}),
  obAnalysis:front(420,560,'#8a8a80',[['Analysis',210,90,56,'#e8df3a']],g=>{g.fillStyle='#c9c040';g.beginPath();g.moveTo(80,200);g.quadraticCurveTo(200,120,340,260);g.quadraticCurveTo(250,420,120,330);g.fill();}),
  // Feldmodelle
  obAcryl:{color:'#e4f1f2',transparent:true,opacity:.26,roughness:.06,depthWrite:false},obAcrylrand:{color:'#cfe6e8',transparent:true,opacity:.7,roughness:.1},obGruen:{color:'#4fd07e',roughness:.45},
  obLack:{color:'#8d3a22',roughness:.28,metalness:.35},obMess4:{color:'#b89a4e',roughness:.3,metalness:.6},obOel:{color:'#eef0e4',transparent:true,opacity:.42,depthWrite:false},obSpan:{color:'#1a1a1c',roughness:.6},
  obAufdruck:schild(420,70,'#eef0e4',[['max. 5 A / 3 sec',40]],'#26292c',500),
  obNetz:front(512,512,'#8c8a83',[],g=>{g.clearRect(0,0,512,512);g.strokeStyle='#8c8a83';g.lineWidth=3.2;for(let i=0;i<=52;i++){const a=i*512/52;g.beginPath();g.moveTo(a,0);g.lineTo(a,512);g.moveTo(0,a);g.lineTo(512,a);g.stroke();}g.globalCompositeOperation='destination-in';g.beginPath();g.arc(256,256,254,0,7);g.fill();},{transparent:true,alphaTest:.35,roughness:.5}),
  obDraht:{color:'#8f8d86',roughness:.4,metalness:.5},obSilber:{color:'#b4b8ba',roughness:.42,metalness:.38},obGuss:{color:'#9ea3a4',roughness:.5,metalness:.3},obMarmor:{color:'#e9e9e4',roughness:.35},
  obSchlauchrot:{color:'#8f2a20',roughness:.6},obOrange:{color:'#f0792a',roughness:.5},obKabelblau:{color:'#2f7fd0',roughness:.45},obGriffrot:{color:'#b51c2a',roughness:.35},
  obFolie:{color:'#5e6361',roughness:.34,metalness:.12},obKartusche:{color:'#2668b8',roughness:.35},obFlamme:{color:'#ffb23a',emissive:'#ff9a1f',transparent:true,opacity:.75,depthWrite:false},obFlammkern:{color:'#7fb4ff',emissive:'#5a94ff',transparent:true,opacity:.8,depthWrite:false},
  obKolb:front(300,380,'#f6f5ee',[['kV',150,330,34,'#1d2226']],g=>{g.strokeStyle='#1d2226';g.lineWidth=3;for(let i=0;i<=8;i++){const a=-PI/2+.12+i*.152;g.beginPath();g.moveTo(150+cos(a)*190,290+sin(a)*190);g.lineTo(150+cos(a)*(i%2?205:215),290+sin(a)*(i%2?205:215));g.stroke();if(!(i%2)){g.font='bold 26px Arial';g.textAlign='center';g.fillStyle='#1d2226';g.fillText(i,150+cos(a)*240,298+sin(a)*240);}}}),
  // Oberschrank 4 und 5
  obStyropor:{color:'#f4f4ef',roughness:.95},obHolz:{color:'#c98b46',roughness:.6},obHelbraun:{color:'#dcb27a',roughness:.62},obSchwarzglas:{color:'#14171c',roughness:.12},
  obPanel:front(720,480,'#15181f',[],g=>{for(let i=0;i<9;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#1a2438':'#182136';g.fillRect(8+i*79,8+j*117,74,112);g.fillStyle='#8f9aa8';g.fillRect(30+i*79,8+j*117,2,112);g.fillRect(58+i*79,8+j*117,2,112);}}),
  obNeva:front(620,420,'#dfe3e4',[['NEVA',90,44,26,'#17191c'],['Magnetfeldmeßgerät',290,46,30,'#17191c',600],['7310',540,46,30,'#c1272d'],['Meßbereich',190,330,22,'#17191c',500],['Nullpunkt',380,330,22,'#17191c',500],['Hallsonde',100,392,22,'#17191c',500],['Ausgang',520,170,22,'#17191c',500]],g=>{g.strokeStyle='#17191c';g.lineWidth=3;g.beginPath();g.arc(520,110,24,0,7);g.stroke();g.beginPath();g.moveTo(506,124);g.lineTo(534,96);g.stroke();g.font='bold 19px Arial';g.textAlign='center';g.fillStyle='#17191c';['10⁻³ T','10⁻² T','10⁻¹ T','1 T'].forEach((t,i)=>g.fillText(t,[92,132,248,288][i],[232,158,158,232][i]));}),
  obTuerkis:{color:'#2b6b73',roughness:.5},obBall:{color:'#f05a28',roughness:.5},obMilch:{color:'#e6e8e2',transparent:true,opacity:.85,roughness:.4},
  obHallgrau:front(360,260,'#e8e9e4',[['Hall-Effekt',180,40,32,'#17191c'],['06415.00',180,232,22,'#17191c',500],['PHYWE',300,232,22,'#17191c'],['I max 5 A',70,232,20,'#17191c',500]]),
  obBiSilber:{color:'#d9dde0',roughness:.16,metalness:.55},obAluplatte:{color:'#c9ced1',roughness:.35,metalness:.4},obSpulgrau:{color:'#8c9396',roughness:.5},
  obSpulbild:front(300,260,'#8c9396',[['250',240,60,44,'#17191c']],g=>{g.fillStyle='#5b6164';for(let i=0;i<9;i++)g.fillRect(24,30+i*23,150,10);}),
  obBlau555:{color:'#cdd0cc',roughness:.45},obKathode:{color:'#c9cdd0',roughness:.3,metalness:.5},obGlut:{color:'#ff9a3c',emissive:'#ff7a1a'},
  obDiodenschild:schild(400,70,'#e9e6da',[['555 07 · U_A max. 500 V',34]],'#17191c',600),obTriodenschild:schild(400,70,'#e9e6da',[['555 08 · U_A max. 500 V',34]],'#17191c',600),
  obAluriffel:front(512,160,'#c3c7c9',[],g=>{g.fillStyle='#aeb3b6';for(let i=0;i<20;i++)g.fillRect(0,i*8,512,3);}),obEinlage:{color:'#5a5d62',roughness:1},
  obBeige:{color:'#d8d2b4',roughness:.55},obBeigefront:front(300,160,'#8b8d84',[['Ausgang',80,110,20,'#eee',500],['Ausgang',220,110,20,'#eee',500]],g=>{g.fillStyle='#f2f2ee';g.beginPath();g.arc(150,45,24,0,7);g.fill();g.fillStyle='#c1272d';g.beginPath();g.arc(150,45,16,0,7);g.fill();}),
  obKeithley:front(900,340,'#4a3b32',[['KEITHLEY',100,30,24,'#e2574a'],['199 SYSTEM DMM / SCANNER',360,30,20,'#e8ded0',600]],g=>{g.fillStyle='#1a1026';g.fillRect(40,52,620,78);g.fillStyle='#cbb79a';for(let j=0;j<2;j++)for(let i=0;i<5;i++)g.fillRect(130+i*78,176+j*70,52,24);g.fillRect(540,176,46,24);g.fillRect(540,246,46,24);g.fillStyle='#c1272d';g.fillRect(40,230,44,26);for(const [x,y,f] of [[730,80,'#d23a34'],[820,80,'#d23a34'],[730,170,'#17191c'],[820,170,'#17191c'],[730,258,'#8b8b85'],[820,258,'#e9e6da']]){g.fillStyle=f;g.beginPath();g.arc(x,y,28,0,7);g.fill();g.fillStyle='#0b0b0b';g.beginPath();g.arc(x,y,11,0,7);g.fill();}}),
  obUebung:front(520,420,'#e5e2d2',[],g=>{g.strokeStyle='#8b8c86';g.lineWidth=16;g.strokeRect(120,50,280,320);g.lineWidth=10;g.beginPath();g.moveTo(248,50);g.lineTo(248,370);g.moveTo(272,50);g.lineTo(272,370);g.stroke();g.strokeStyle='#17191c';g.lineWidth=4;for(const [x,y] of [[185,74],[335,74],[185,346],[335,346]]){g.beginPath();g.moveTo(x-46,y);for(let i=0;i<6;i++)g.lineTo(x-34+i*13,y+(i%2?11:-11));g.lineTo(x+46,y);g.stroke();}
    g.fillStyle='#17191c';g.font='bold 24px Arial';g.textAlign='center';for(const [t,x,y] of [['1',50,110],['2',50,330],['3',470,110],['4',470,330],['a',185,112],['c',335,112],['b',185,318],['d',335,318],['6',196,176],['5',196,250],['8',324,176],['7',324,250]])g.fillText(t,x,y);g.font='20px Arial';g.fillText('U max 20 V',88,395);g.fillText('I max 1,5 A',430,395);}),
  obGelbstecker:{color:'#f3e02c',roughness:.45},obPlexi:{color:'#dfeceb',transparent:true,opacity:.42,roughness:.1},obPlexigelb:{color:'#d8cf95',transparent:true,opacity:.75,roughness:.3},
  obPlexischild:schild(300,60,'#dfe7e5',[['NEVA',30]],'#33393c'),
});

// ---------------------------------------------------------------- Bücher, Hefte und Ordner (Oberschrank 1)
// Liegendes Buch, Rücken nach vorn: Blätter zwischen zwei Deckeln
function band(s,b,h,t,x,y,z,m,ruecken=m,w=0,oben=null){lage(s,[x,y,z],[0,w,0],q=>{q.kasten(m,b,.0016,t,0,.0008,0).kasten(m,b,.0016,t,0,h-.0008,0).kasten(ruecken,b,h,.002,0,h/2,t/2-.001).kasten('obBlatt',b-.005,h-.003,t-.006,-.001,h/2,-.002);if(oben)bild(q,oben,b-.002,t-.002,0,h+.0003,0,-flach);});}
function stapel(s,liste,x=0,z=0){let y=0;for(const [b,h,t,m,r=m,w=0,o] of liste){band(s,b,h,t,x+.004*sin(y*90),y,z,m,r,w,o);y+=h+.0004;}return y;}
export function ordner(s,m,schildname,x=0,z=0,b=.075,h=.315,t=.285){
  s.kasten(m,.003,h,t,x-b/2+.0015,h/2,z).kasten(m,.003,h,t,x+b/2-.0015,h/2,z).kasten(m,b,h,.003,x,h/2,z+t/2).kasten('obBlatt',b*.62,h*.93,t*.76,x-.004,h*.5,z-.02);
  bild(s,schildname,b-.006,h-.012,x,h/2,z+t/2+.0018);ring(s,'metall',.011,.0022,x,h*.16,z+t/2+.003);
}
M('Buecher',s=>{const L=[[.24,.016,.2,'obGrau','obBlauband',.03]];for(const i of reihe(8))L.push([.225,.0175,.165,'obBlatt',i===5?'obOcker':'obBlauband',.02*sin(i*2)]);L.push([.2,.014,.16,'obOcker','obOcker',-.03]);const h=stapel(s,L);
  for(const i of reihe(8))for(const k of reihe(3))s.kasten('obGelb',.004,.0165,.0008,.02+k*.007,.0165+.0179*i+.009,.0835);return h;});
M('Nautilus',s=>{const h=.085;s.kasten('weiss',.19,.003,.27,0,.0015,0);for(const a of seiten)s.kasten('weiss',.19,h,.003,0,h/2,a*.1335).kasten('weiss',.003,h,.267,a*.0935,h/2,0);bild(s,'obNautilus',.184,h-.006,0,h/2,.1354);
  for(const i of reihe(5))lage(s,[-.03+.012*i,.07+.012*i,-.02+.02*i],[.3-.2*i,.4*i,.16*i],q=>q.kasten('obBlatt',.12,.0008,.16,0,0,0));s.kasten('obBlatt',.13,.05,.2,.0,.03,-.02);});
M('Zweibuecher',s=>stapel(s,[[.21,.01,.27,'weiss','weiss',.08],[.17,.022,.24,'obGrau','obGrau',-.02,'obAnalysis']]));
M('Beutel',s=>{for(const [x,y,z,r,k] of [[-.05,.075,-.03,.085,1],[.03,.08,-.04,.08,1],[-.01,.06,.03,.07,1.1],[-.085,.05,.02,.055,1]])s.dazu('obBeutel',new THREE.IcosahedronGeometry(r,2).scale(1.05*k,.86,1.15),x,y,z,.4*x*10,.6,.2);s.zyl('obBeutel',.03,.05,-.04,.17,-.04,{r2:.012,n:9});
  for(const i of reihe(9))lage(s,[.085+.006*i,.045+.0055*i,.045],[.05,-.5,.32],q=>q.kasten('obBlatt',.13,.005,.17,0,0,0).kasten('obGelb',.02,.0052,.171,.02,0,0));});
M('Mathebuecher',s=>{const y=stapel(s,[[.2,.007,.28,'obBlauband','obBlauband',.02],[.2,.007,.28,'weiss','obBlauband',-.02],[.2,.007,.28,'obBlauband','obBlauband',.0],[.205,.02,.285,'weiss','obBlauband',.03],[.2,.018,.27,'obGrau','weiss',-.03],[.205,.012,.28,'obRot','obRot',.02],[.17,.024,.24,'obLachs','obLachs',.06],[.21,.004,.29,'obBlatt','obBlatt',-.05]]);band(s,.155,.03,.215,.01,y,.01,'obLachs','obLachs',-.08,'obMathe');});
M('Ordnerrot',s=>ordner(s,'obRot','obOrdner'));
M('Ordnerrosa',s=>ordner(s,'obRosa','obRaabits',0,0,.086));
M('Heftstapel',s=>{const L=[];for(const i of reihe(18))L.push([.165+.006*sin(i*3),.0118,.26,'obBlatt',i%4===1?'obGelb':'obBlatt',.05*sin(i*5.3)]);stapel(s,L);});
M('Heftreihe',s=>{for(const i of reihe(4))lage(s,[-.024+.016*i,0,0],[0,0,-.03],q=>q.kasten('obBlatt',.013,.295,.21,0,.1475,0).kasten(i%2?'obGelb':'weiss',.0132,.02,.211,0,.27,0));lage(s,[-.033,0,0],[0,0,-.03],q=>bild(q,'obHeft',.205,.29,0,.1475,0,0,-flach));});

// ---------------------------------------------------------------- Feldmodelle: Späne in Öl zwischen Plexiglas (Ordner 018)
export const FELDMASS={b:.115,t:.1,h:.03,y:.015};
export function spaenekasten(s){ // flach liegend, Öl in der Mitte
  const {b,t,h}=FELDMASS;s.kasten('obAcryl',b,h,t,0,h/2,0).kasten('obOel',b-.008,.004,t-.008,0,h/2,0);
  for(const a of seiten)for(const c of seiten)s.kasten('obAcrylrand',b,.0016,.0016,0,a>0?h:.0008,c*t/2).kasten('obAcrylrand',.0016,.0016,t,c*b/2,a>0?h:.0008,0).kasten('obAcrylrand',.0016,h,.0016,a*b/2,h/2,c*t/2);
  s.zyl('weiss',.004,.003,-b*.42,h+.001,-t*.4,{n:16});ring(s,'obAcrylrand',.0062,.0012,-b*.42,h+.0012,-t*.4,flach);bild(s,'obAufdruck',.036,.006,-b*.27,h+.0005,t*.44,-flach);
  for(const a of seiten)s.zyl('obMess4',.004,.02,a*.036,h*.5,t/2+.01,{...tief,n:16});
}
const wicklung=(s,R,x,z)=>lage(s,[x,FELDMASS.y,z],[0,flach,0],q=>{for(const a of seiten)ring(q,'obGruen',R,.0016,0,0,a*.0032);for(const i of reihe(5))ring(q,'obLack',R-.0008,.0011,0,0,(i-2)*.0013);ring(q,'obGruen',R-.0028,.0014,0,0,0);});
export const FELDBAU=[
  s=>{spaenekasten(s);const y=FELDMASS.y;for(const [m,r,d] of [['obLack',.0024,0],['obGruen',.0016,.0042],['obGruen',.0016,-.0042]])s.rohr(m,[[d,y-.045,0],[d,y+.055,0],[d,y+.055,.09],[d,y-.045+.045,.09],[d,.004,.09]],r,8,false);},
  s=>{spaenekasten(s);wicklung(s,.026,0,0);for(const a of seiten)s.rohr('obLack',[[0,.031,a*.01],[a*.02,.0312,.03],[a*.036,.0305,.047]],.0007,5);},
  s=>{spaenekasten(s);for(const x of [-.036,-.018,0,.018,.036])wicklung(s,.02,x,0);for(const a of seiten)s.rohr('obLack',[[a*.036,.031,.018],[a*.04,.0312,.034],[a*.036,.0305,.047]],.0007,5);}
];
M('FeldLeiter',s=>lage(s,[0,.03,0],[],FELDBAU[0]),.24);M('FeldSchleife',s=>lage(s,[0,.013,0],[],FELDBAU[1]),.24);M('FeldSpule',s=>lage(s,[0,.008,0],[],FELDBAU[2]),.24);
function stapelkasten(s,deckel){
  const b=.168,t=.27,h=.128;s.kasten('kbKiste',b-.016,.004,t-.016,0,.002,0);for(const a of seiten){s.kasten('kbKiste',b-.012,h,.004,0,h/2,a*(t/2-.007)).kasten('kbKiste',.004,h,t-.012,a*(b/2-.007),h/2,0);
    for(const y of [.006,h*.66])s.kasten('kbKante',b+.004,.005,.01,0,y,a*(t/2-.003)).kasten('kbKante',.01,.005,t+.004,a*(b/2-.003),y,0);for(const x of [-.042,.042])s.kasten('kbKante',.004,h*.64,.007,x,h*.33,a*(t/2-.004));}
  if(deckel){s.kasten('kbKiste',b-.004,.012,t-.004,0,h+.004,0).kasten('kbKante',b+.004,.004,t+.004,0,h-.002,0).kasten('kbKante',.05,.006,.012,.01,h+.004,t/2);}
}
function feldkasten(s,stufe){if(!stufe){stapelkasten(s,true);return;}stapelkasten(s,false);s.kasten('kbSchaum',.145,.02,.24,0,.014,0);lage(s,[0,.055,-.075],[0,0,0],q=>FELDBAU[0](q));lage(s,[0,.038,.045],[0,flach,0],q=>FELDBAU[2](q));lage(s,[.0,.075,.05],[.12,flach+.1,0],q=>FELDBAU[1](q));}
MODELLE.ofStapelkasten={baue:feldkasten,blick:.5,stufen:['Deckel auflegen','Deckel abnehmen'],schatten:[.4,.4]};

// ---------------------------------------------------------------- Flammsonde, Netzplatten, Schläuche, Feuerzeug
export function netzplatte(s,r=.15){s.dazu('obNetz',new THREE.CircleGeometry(r,48),0,0,0);s.dazu('obNetz',new THREE.CircleGeometry(r,48),0,0,-.0006,0,PI,0);for(const d of [0,.006])ring(s,'obDraht',r-d,.0019,0,0,0);}
export function netzstiel(s,r=.15,l=.07){s.zyl('chrom',.005,l,0,-r-l/2,0,{n:14}).kasten('rot',.012,.02,.007,0,-r-.004,0);}
M('Netzplatten',s=>{for(const i of reihe(2))lage(s,[.0,.006+i*.009,-.004*i],[-flach,0,.3*i-1.2],q=>{netzplatte(q);netzstiel(q);});},.5);
export function flammsonde(s,liegt=false){ // Isolierstab senkrecht, waagerechtes Rohr mit Düse nach vorn (+x)
  s.zyl('obAcrylrand',.006,.1,0,.05,0,{n:18}).zyl('chrom',.0075,.022,0,.108,0,{n:18}).zyl('chrom',.003,.06,0,.146,0,{n:14}).zyl('chrom',.003,.12,-.03,.176,0,{...quer,n:14}).zyl('chrom',.0048,.02,-.086,.176,0,{...quer,n:14});
  for(const i of reihe(3))ring(s,'chrom',.0044,.0009,-.08-.006*i,.176,0,0,flach);s.zyl('chrom',.0045,.012,.03,.18,0,{n:14}).zyl('chrom',.0022,.05,.03,.205,0,{n:12}).zyl('messing',.003,.006,.03,.231,0,{n:12}).zyl('schwarz',.005,.014,0,.176,.01,{...tief,n:14});
}
M('Flammsonde',s=>lage(s,[.1,.01,0],[0,.2,flach],q=>flammsonde(q)),.3);
export function kartusche(s){s.zyl('obKartusche',.045,.075,0,.0375,0,{n:36}).zyl('obKartusche',.045,.018,0,.084,0,{n:36,r2:.018}).zyl('chrom',.0125,.02,0,.102,0,{n:20}).zyl('schwarz',.016,.012,0,.118,0,{n:18}).zyl('messing',.0045,.03,.016,.104,0,{...quer,n:14});for(const y of [.004,.073])ring(s,'chrom',.0452,.0012,0,y,0,flach);s.kasten('weiss',.052,.03,.001,0,.04,.0445);s.kasten('obOrange',.03,.012,.001,0,.04,.0452);}
M('Kartusche',s=>kartusche(s),.26);
M('Gasschlauch',s=>{knaeuel(s,'obOrange',0,.0,0,.125,.0078,2,.5);s.rohr('obOrange',[[.1,.012,.07],[.16,.01,.08],[.215,.01,.06]],.0078,10);s.zyl('messing',.009,.025,.222,.01,.057,{...quer,n:6});s.rohr('thGlas',[[-.05,.03,-.02],[.0,.045,.0],[.05,.04,.03],[.07,.03,.06]],.003,8);},.4);
M('Feuerzeug',s=>{s.zyl('chrom',.0045,.13,-.1,.016,0,{...quer,n:16}).zyl('schwarz',.0055,.012,-.165,.016,0,{...quer,n:16});s.dazu('obGriffrot',new THREE.CapsuleGeometry(.0155,.1,8,20),.02,.017,0,0,0,flach-.06);s.kasten('obGriffrot',.05,.02,.02,-.04,.018,0).kasten('schwarz',.02,.007,.012,-.02,.034,0,0,0,.2);},.3);
M('Klemmblock',s=>{s.kasten('obMarmor',.06,.05,.05,0,.025,0).zyl('chrom',.004,.1,.005,.1,0,{n:14}).zyl('schwarz',.007,.02,.005,.13,0,{...quer,n:12});s.rohr('chrom',[[.005,.13,0],[.06,.13,0],[.062,.135,0],[.063,.165,0]],.003,10);s.kasten('obKabelblau',.012,.05,.012,-.012,.095,.008);
  s.rohr('obKabelblau',[[-.012,.12,.008],[-.03,.165,.01],[-.075,.16,.0],[-.08,.12,-.02]],.0022,8);s.rohr('obSchlauchrot',[[-.02,.13,-.02],[-.045,.155,-.02],[-.05,.11,-.02],[-.06,.05,.0],[-.1,.012,.03],[-.02,.012,-.09],[.09,.012,-.08],[.14,.012,-.05]],.0068,10);s.zyl('obOrange',.0075,.05,.15,.012,-.047,{...quer,ry:-.2,n:12});},.36);
// ---------------------------------------------------------------- Elektroskop nach Kolb, Kondensatorplatten
export const KOLB={y:.095,l:.062,max:1.2};                    // Drehachse des Zeigers
export function kolbrahmen(s,skala=true){ // flacher Metallrahmen mit Glasfenstern, Isolierstopfen und Stab
  const b=.15,h=.17,t=.05;s.kasten('obGuss',.19,.008,.1,0,.004,0).kasten('obGuss',b,.006,t,0,.011,0).kasten('obGuss',b,.006,t,0,h+.008,0);for(const a of seiten)s.kasten('obGuss',.006,h,t,a*(b/2-.003),h/2+.01,0);
  s.kasten('thGlas',b-.012,h-.006,.0015,0,h/2+.01,t/2-.003).kasten('thGlas',b-.012,h-.006,.0015,0,h/2+.01,-t/2+.003);if(skala)s.kasten('obKolbgrund',b-.014,h-.01,.001,0,h/2+.01,-t/2+.006);
  s.zyl('obGelbisolator',.013,.022,0,h+.012,0,{n:24}).zyl('chrom',.003,.13,0,h-.045,0,{n:14}).zyl('chrom',.0055,.014,0,h+.03,0,{n:18});s.kasten('chrom',.012,.02,.004,0,KOLB.y,-.004).zyl('obMess4',.004,.018,-.082,.03,0,{...quer,n:14}).zyl('schwarz',.007,.01,-.092,.03,0,{...quer,n:14});
}
neueMaterialien({obKolbgrund:{color:'#f6f5ee',roughness:.8},obGelbisolator:{color:'#e8d9a0',roughness:.3},obZeiger:{color:'#c1272d',roughness:.4}});
export function kolbskala(s){for(const i of reihe(17)){const a=i*KOLB.max/16;s.kasten('schwarz',.001,i%4?.006:.011,.0006,sin(a)*.0705,KOLB.y-cos(a)*.0705,-.0175,0,0,a);}}
export const kolbzeiger=s=>s.kasten('obZeiger',.0022,KOLB.l,.0012,0,-KOLB.l/2,0).kasten('obZeiger',.0022,.016,.0012,0,.008,0);
M('Elektroskop',s=>{kolbrahmen(s);kolbskala(s);lage(s,[0,KOLB.y,.002],[],kolbzeiger);kugel(s,'chrom',.0135,0,.222,0,24);},.34);
export function kondplatte(s,r=.13,m='obSilber'){ // senkrecht, Vorderseite +x, Rippen hinten
  s.zyl(m,r,.004,0,0,0,{...quer,n:64});ring(s,m,r-.001,.003,0,0,0,0,flach);for(const i of reihe(6)){const a=i*PI/3+.3;s.kasten(m,.006,r*.8,.005,-.005,cos(a)*r*.5,sin(a)*r*.5,a,0,0);}s.zyl(m,.022,.02,-.011,0,0,{...quer,n:28}).zyl(m,.012,.03,-.03,0,0,{...quer,n:24});
}
export function plattenfuss(s,h=.17,rechts=1){s.kasten('obGuss',.09,.016,.13,0,.008,0).zyl('obGuss',.016,h-.03,0,h/2,0,{r2:.012,n:24}).zyl('obGelbisolator',.01,.03,0,h-.02,0,{n:22}).kasten('obGuss',.03,.026,.026,0,h,0).zyl('schwarz',.006,.018,0,h+.004,.02,{...tief,n:14});}
M('Plattenkondensator',s=>{s.kasten('obGuss',.34,.014,.05,.05,.007,0);for(const a of seiten)lage(s,[.055+a*.045,.012,0],[],q=>{plattenfuss(q,.155);lage(q,[a*-.036,.155,0],[0,a>0?PI:0,0],p=>kondplatte(p,.115));});s.zyl('chrom',.006,.09,.16,.167,0,{...quer,n:18}).zyl('chrom',.006,.03,.215,.167,0,{rz:-flach,r2:.001,n:18});},.45);
export const loseplatte=(s,r,m='obSilber')=>{s.zyl(m,r,.004,0,.002,0,{n:60});ring(s,m,r-.001,.003,0,.003,0,flach);for(const i of reihe(3)){const a=i*PI*2/3;s.kasten(m,.008,.012,r*.72,sin(a)*r*.42,.009,cos(a)*r*.42,0,a,0);}s.zyl(m,.016,.04,0,.022,0,{n:26,r2:.013}).zyl('obGelbisolator',.009,.018,0,.05,0,{n:20}).zyl('chrom',.004,.075,0,.09,0,{n:14}).kasten('rot',.012,.0004,.012,r*.6,.0045,r*.2);};
M('Kondplatte',s=>loseplatte(s,.12),.34);M('Kondplatteklein',s=>loseplatte(s,.075),.3);
M('Huelle',s=>{s.kasten('obGuss',.3,.022,.2,.02,.011,0).kasten('obGuss',.05,.17,.05,.13,.1,-.01).zyl('chrom',.016,.006,.13,.12,.018,{...tief,n:26});for(const i of reihe(4)){const a=i*PI/2+.4;s.zyl('schwarz',.006,.03,.13+.012*cos(a),.06+.012*sin(a),.024,{...tief,n:10});}s.zyl('schwarz',.015,.02,.17,.16,-.01,{...quer,n:22}).kasten('papier',.06,.013,.001,.09,.013,.1005);
  for(const [x,y,z,r,sx] of [[-.1,.1,0,.085,1],[-.02,.115,0,.075,1.1],[.055,.115,-.005,.066,1],[-.05,.075,.03,.07,1.4]])s.dazu('obFolie',new THREE.IcosahedronGeometry(r,1).scale(sx,.86,1.1),x,y,z,.3,x*7,.2);},.45);

// ---------------------------------------------------------------- Oberschrank 4: Hall-Geräte, Magnetfeldmesser, Röhren, Solarpanel
M('Styropor',s=>{for(const a of seiten)s.kasten('obStyropor',.2,.075,.05,0,.037,a*.075).kasten('obStyropor',.05,.075,.2,a*.075,.037,0);s.kasten('obStyropor',.2,.02,.2,0,.01,0);for(const a of seiten)s.kasten('obStyropor',.05,.022,.05,a*.075,.085,.075).kasten('obStyropor',.05,.022,.05,a*.075,.085,-.075);kugel(s,'thGlas',.058,.0,.07,-.01,30);ring(s,'thRand',.058,.0007,0,.07,-.01,0,.5);s.zyl('obKathode',.026,.002,.0,.075,-.01,{rx:1.2,n:30}).zyl('schwarz',.02,.03,0,.05,.055,{...tief,n:24});},.36);
export function panelbild(s,b=.34,h=.225){s.kasten('obHelbraun',b+.02,.016,.016,0,0,h/2).kasten('obHelbraun',b+.02,.016,.016,0,0,-h/2);for(const a of seiten)s.kasten('obHelbraun',.016,.016,h,a*(b/2+.002),0,0);s.kasten('obSchwarzglas',b+.03,.004,h+.03,0,.01,0);bild(s,'obPanel',b,h,0,.0125,0,-flach);}
export function panelfuss(s,x,z=0,h=.075){s.kasten('hellgrau',.004,h,.05,x,h/2,z).kasten('hellgrau',.02,.004,.08,x,.002,z);}
M('Solarpanel',s=>{lage(s,[0,.083,0],[.06,0,0],q=>panelbild(q));for(const a of seiten)panelfuss(s,a*.165);s.rohr('rot',[[.1,.07,-.1],[.12,.03,-.12],[.05,.004,-.13]],.002,6);s.rohr('schwarz',[[.12,.07,-.1],[.14,.03,-.12],[.09,.004,-.14]],.002,6);},.5);
export function nevakasten(s,frontbild,b=.17,h=.13,t=.2){s.kasten('hellgrau',b,h,t,0,h/2+.006,0);bild(s,frontbild,b-.004,h-.004,0,h/2+.006,t/2+.0006);for(const a of seiten)for(const c of seiten)s.zyl('schwarz',.007,.007,a*(b/2-.02),.0035,c*(t/2-.02),{n:14});s.rohr('metall',[[-.04,h+.006,0],[-.038,h+.026,0],[.038,h+.026,0],[.04,h+.006,0]],.004,8);}
export function neva7310(s){nevakasten(s,'obNeva');const z=.101;s.zyl('obBeige',.013,.014,-.033,.072,z+.006,{...tief,n:24}).zyl('obBeige',.009,.012,.02,.072,z+.006,{...tief,n:22}).zyl('schwarz',.008,.01,-.058,.036,z+.004,{...tief,n:20}).zyl('blau',.0055,.012,.046,.108,z+.004,{...tief,n:16}).zyl('rot',.0055,.012,.066,.108,z+.004,{...tief,n:16});for(const y of [.04,.058])s.zyl('chrom',.0026,.012,.045,y,z+.005,{...tief,n:10});}
export function hallsonde(s){ // Spitze zeigt nach -z, Griff bei +z
  s.dazu('schwarz',new THREE.CapsuleGeometry(.0135,.075,8,20).scale(1,1,.62),0,.0095,.05,flach,0,0);s.kasten('gruen',.009,.0024,.09,0,.0095,-.035).kasten('schwarz',.004,.0008,.004,0,.0112,-.076).kasten('weiss',.004,.0006,.035,.004,.0182,.05);s.zyl('schwarz',.005,.02,0,.0095,.104,{...tief,n:14});}
M('Neva7310',s=>{neva7310(s);lage(s,[.03,0,.16],[0,-.6,0],hallsonde);s.rohr('hellgrau',[[.09,.008,.245],[.13,.005,.2],[.12,.006,.13],[.02,.006,.135],[-.05,.012,.13],[-.058,.036,.11]],.0032,8);s.zyl('metall',.0075,.03,-.058,.036,.12,{...tief,n:16});},.4);
M('Tuerkiskasten',s=>{const b=.15,t=.2,h=.1;s.kasten('obTuerkis',b,.004,t,0,.002,0).kasten('obTuerkis',b,h,.004,0,h/2,-t/2).kasten('obTuerkis',b,h*.62,.004,0,h*.31,t/2);for(const a of seiten)s.kasten('obTuerkis',.004,h,t,a*b/2,h/2,0);s.kasten('obTuerkis',b+.01,.008,.01,0,h*.62,t/2+.002).zyl('rot',.006,.0008,0,h*.4,t/2+.0025,{...tief,n:16});flasche(s,-.035,.004,.04,.028,.12,'obMilch','schwarz',.62);flasche(s,.0,.004,-.05,.024,.15,'obMilch','schwarz',.62);kugel(s,'obBall',.03,.036,.07,.045,22);},.4);
M('Adapter',s=>{s.zyl('metall',.011,.045,0,.0225,0,{n:6}).zyl('metall',.008,.02,0,.052,0,{n:20}).zyl('metall',.0035,.022,0,.073,0,{n:14});for(const y of [.012,.034])ring(s,'chrom',.0112,.001,0,y,0,flach);},.2);
export function hallwismut(s){ // Kästchen 120 x 90 x 30 mm auf Fuß, Wismutstab ragt links heraus
  s.kasten('obHallgrau2',.12,.09,.03,0,.045,0);bild(s,'obHallgrau',.116,.086,0,.045,.0156);s.kasten('kupfer',.028,.012,.004,-.073,.06,0).kasten('obBiSilber',.026,.005,.002,-.098,.06,0);for(const a of seiten)s.kasten('kupfer',.0012,.016,.0012,-.098+a*.004,.06,.002);
  for(const [x,y,m] of [[-.035,.028,'schwarz'],[.0,.028,'rot'],[.035,.028,'gruen'],[.05,.062,'schwarz']])s.zyl(m,.0055,.012,x,y,.02,{...tief,n:16});for(const [x,r] of [[-.02,.009],[.015,.0065]])s.zyl('anthrazit',r,.012,x,.062,.021,{...tief,n:22});}
neueMaterialien({obHallgrau2:{color:'#d9dad3',roughness:.5}});
M('Hallwismut',s=>{hallwismut(s);s.rohr('schwarz',[[-.035,.028,.026],[-.03,.04,.06],[.03,.02,.075],[.08,.006,.05]],.0022,7);s.rohr('rot',[[0,.028,.026],[.01,.045,.055],[.06,.02,.06],[.1,.006,.02]],.0022,7);},.28);
export function hallsilber(s){ // Aluplatte 150 x 130 mm hochkant, Silberband quer, Ausschnitt für die Polschuhe
  s.kasten('obAluplatte',.15,.13,.002,0,.065,0).kasten('obBiSilber',.065,.02,.0006,0,.05,.0016).kasten('schwarz',.026,.026,.0008,0,.05,-.0014);for(const a of seiten)s.kasten('kupfer',.012,.03,.004,a*.037,.05,.002).zyl(a>0?'rot':'blau',.0065,.018,a*.055,.05,.009,{...tief,n:18});
  for(const [x,m] of [[-.03,'schwarz'],[0,'gruen'],[.03,'rot']]){s.zyl(m,.0048,.014,x,.112,.008,{...tief,n:16});s.rohr('kupfer',[[x*.2,.06,.0022],[x*.5,.085,.003],[x,.108,.003]],.0006,5);}s.zyl('anthrazit',.01,.012,.056,.095,.008,{...tief,n:22}).kasten('papier',.034,.01,.0006,-.05,.122,.0014);}
M('Hallsilber',s=>{hallsilber(s);s.kasten('metall',.06,.012,.05,0,.006,0).kasten('metall',.02,.03,.012,0,.02,-.01);s.rohr('schwarz',[[-.055,.05,.018],[-.07,.03,.05],[-.02,.008,.07],[.03,.006,.05]],.0026,7);},.3);
M('Drehspule',s=>{s.kasten('obHolz',.11,.014,.07,0,.007,0).kasten('obHelbraun',.016,.06,.012,.02,.044,.01);ring(s,'schwarz',.03,.003,-.02,.048,0,0,.7);for(const i of reihe(4))ring(s,'kupfer',.014,.0016,.006,.034,-.006+.003*i,.2);for(const a of seiten)s.zyl('kupfer',.003,.014,-.035+.03*a,.02,.024,{n:10});},.24);
M('Relais',s=>{s.kasten('obSchwarzglas',.27,.004,.12,.02,.002,0).kasten('schwarz',.15,.04,.11,-.03,.024,0).kasten('obAcryl',.14,.055,.1,-.03,.071,0);for(const c of seiten)s.kasten('obAcrylrand',.14,.0014,.0014,-.03,.0985,c*.05).kasten('obAcrylrand',.0014,.0014,.1,-.03+c*.07,.0985,0);s.kasten('kupfer',.035,.03,.03,-.045,.062,0).kasten('hellgrau',.02,.036,.02,-.005,.064,.01).kasten('metall',.006,.03,.03,.022,.062,0);},.36);
M('Drahtrolle',s=>{s.zyl('kupfer',.034,.085,0,.05,0,{n:36});for(const y of [.004,.05,.096])s.zyl('hellgrau',.038,.005,0,y,0,{n:36});s.zyl('schwarz',.012,.0006,0,.0988,0,{n:20});for(const i of reihe(26))ring(s,'thMessing',.0345,.0006,0,.011+i*.0031,0,flach);s.rohr('kupfer',[[.034,.02,0],[.06,.004,.04],[.03,.002,.1],[-.03,.002,.12]],.0008,5);},.28);
M('Kupferspulen',s=>{for(const [x,z,w] of [[-.06,-.05,0],[-.02,-.05,0],[.02,-.05,0]])s.kasten('kupfer',.03,.05,.03,x,.03,z).kasten('hellgrau',.034,.004,.034,x,.004,z).kasten('hellgrau',.034,.004,.034,x,.057,z);for(const a of seiten)s.zyl('kupfer',.024,.07,a*.037,.026,.04,{...quer,n:30}).zyl('schwarz',.026,.004,a*.037-.036,.026,.04,{...quer,n:30}).zyl('schwarz',.026,.004,a*.037+.036,.026,.04,{...quer,n:30});
  s.kasten('obHelbraun',.13,.006,.07,.07,.003,-.05).zyl('kupfer',.014,.06,.05,.022,-.06,{rx:flach,rz:.4,n:22}).zyl('kbBall',.017,.06,.1,.024,-.045,{rx:flach,rz:-.3,n:22,offen:true}).kasten('schwarz',.06,.09,.03,-.12,.045,.03).zyl('thRot',.012,.006,-.12,.05,.047,{...tief,n:18});},.4);
M('Spulengelb',s=>{for(const a of seiten)s.kasten('obOcker',.05,.04,.045,0,.025+(a+1)*.024,0).kasten('schwarz',.056,.006,.05,0,.004+(a+1)*.024,0).kasten('schwarz',.056,.006,.05,0,.047+(a+1)*.024,0);s.kasten('obBeige',.02,.085,.05,.02,.045,.02).kasten('chrom',.014,.008,.02,.02,.09,.02);},.24);
M('Netzkabel',s=>{knaeuel(s,'hellgrau',0,0,0,.075,.0036,5,.8);s.zyl('schwarz',.018,.04,-.09,.018,.05,{...quer,n:20});for(const a of seiten)s.zyl('chrom',.0024,.018,-.118,.018,.05+a*.0095,{...quer,n:10});},.32);
// Demonstrationsröhren 555 07 und 555 08: Glaskugel auf Hals, Heizwendel unten, Anodenplatte oben
export const ROEHRE={r:.065,y:.17};
export function demoroehre(s,gitter,schildbild){
  const {r,y}=ROEHRE;kugel(s,'thGlas',r,0,y,0,36);ring(s,'thRand',r,.0007,0,y,0,0,.5);s.zyl('thGlas',.019,.05,0,y-r-.012,0,{n:26,offen:true}).zyl('thGlas',.014,.035,0,y+r+.006,0,{n:24,offen:true}).zyl('chrom',.009,.014,0,y+r+.026,0,{n:20}).zyl('chrom',.004,.016,0,y+r+.04,0,{n:14});
  s.zyl('obKathode',.028,.0022,0,y+.022,0,{n:40}).zyl('chrom',.0022,.05,0,y+.046,0,{n:12});for(const a of seiten)s.zyl('chrom',.0015,.075,a*.014,y-.05,0,{n:10});
  if(gitter){ring(s,'chrom',.024,.0013,0,y+.001,0,flach);for(const i of reihe(9))s.zyl('chrom',.0005,.046*Math.sqrt(1-((i-4)/4.6)**2),0,y+.001,(i-4)*.0052,{...quer,n:6});s.rohr('chrom',[[.024,y+.001,0],[.03,y-.02,.0],[.01,y-.06,.006],[.008,y-.09,.008]],.0012,6);}
  s.zyl('schwarz',.024,.03,0,y-r-.042,0,{n:30}).kasten('obBlau555',.13,.045,.1,0,.0225,0).kasten('obBlau555',.05,.014,.05,0,.05,0);bild(s,schildbild,.074,.013,0,.036,.0503);
  for(const [i,m] of (gitter?['schwarz','schwarz','blau','rot']:['schwarz','schwarz','rot']).entries())s.zyl(m,.0055,.012,-.045+i*(gitter?.03:.045),.017,.052,{...tief,n:16});
}
export const gluehdraht=(s,m='chrom')=>s.rohr(m,[[-.014,-.012,0],[-.012,0,0],[-.006,-.008,0],[-.002,0,0],[.002,-.008,0],[.006,0,0],[.012,-.008,0],[.014,0,0],[.014,-.012,0]].map(([x,y,z])=>[x,y,z]),.0009,6);
M('Diode',s=>{demoroehre(s,false,'obDiodenschild');lage(s,[0,ROEHRE.y-.012,0],[],q=>gluehdraht(q));},.38);M('Triode',s=>{demoroehre(s,true,'obTriodenschild');lage(s,[0,ROEHRE.y-.012,0],[],q=>gluehdraht(q));},.38);
// U-Kern mit zwei grauen Spulen und durchbohrten Polschuhen (Foto 20200122_131008). Spalt um x = 0, Feld längs x
export { hallmagnet };
M('Hallmagnet',s=>hallmagnet(s),.4);

// ---------------------------------------------------------------- Oberschrank 5
export const KOFFER={b:.43,h:.12,t:.32};
export function kofferteil(s,oben){ // Schale mit dem Boden bei y = 0, offen nach oben
  const {b,t}=KOFFER,h=KOFFER.h/2;s.kasten('obAluriffelglatt',b,.004,t,0,.002,0);for(const a of seiten){s.kasten('obAluriffelglatt',b,h,.005,0,h/2,a*(t/2-.0025)).kasten('obAluriffelglatt',.005,h,t,a*(b/2-.0025),h/2,0).kasten('alu',b,.012,.007,0,h-.006,a*(t/2-.002)).kasten('alu',.007,.012,t,a*(b/2-.002),h-.006,0).kasten('alu',b,.01,.0065,0,.005,a*(t/2-.002));
    for(const c of seiten){s.kasten('schwarz',.034,.038,.03,a*(b/2-.013),.019,c*(t/2-.011)).kasten('schwarz',.028,.014,.012,a*(b/2-.014),h-.008,c*(t/2-.004));}}
  s.kasten('obEinlage',b-.012,.003,t-.012,0,.0055,0);for(const a of seiten)s.kasten('obEinlage',b-.012,h-.012,.002,0,h/2,a*(t/2-.0062)).kasten('obEinlage',.002,h-.012,t-.012,a*(b/2-.0062),h/2,0);
  bild(s,'obAluriffel',b-.07,h-.022,0,h/2,oben?-t/2-.0004:t/2+.0004,0,oben?PI:0);
}
export function kofferbeschlag(s){const {t}=KOFFER,z=t/2+.004;for(const a of seiten)s.kasten('schwarz',.046,.07,.01,a*.135,.058,z+.002).kasten('anthrazit',.024,.046,.008,a*.135,.05,z+.009);s.rohr('grau',[[-.07,.075,z],[-.072,.06,z+.022],[-.06,.032,z+.03],[.06,.032,z+.03],[.072,.06,z+.022],[.07,.075,z]],.0085,10);}
neueMaterialien({obAluriffelglatt:{color:'#b9bdbf',roughness:.45,metalness:.25}});
M('Kofferunten',s=>{kofferteil(s,false);kofferbeschlag(s);},.55);
// Drehachse des Deckels: hintere Kante in halber Höhe, geschlossen bei Winkel 0
M('Kofferdeckel',s=>lage(s,[0,KOFFER.h/2,KOFFER.t/2],[PI,0,0],q=>kofferteil(q,true)),.55);
MODELLE.ofAlukoffer={baue:(s,stufe)=>{kofferteil(s,false);kofferbeschlag(s);lage(s,[0,KOFFER.h/2,-KOFFER.t/2],[-1.75*(stufe||0),0,0],q=>lage(q,[0,KOFFER.h/2,KOFFER.t/2],[PI,0,0],r=>kofferteil(r,true)));},blick:.55,stufen:['schließen','öffnen'],gleitend:true,schatten:[.4,.4]};
M('Beigekasten',s=>{s.kasten('obBeige',.12,.062,.17,0,.034,0);bild(s,'obBeigefront',.114,.056,0,.034,.0854);for(const a of seiten)s.zyl('metall',.0055,.012,a*.028,.03,.09,{...tief,n:16});s.rohr('hellgrau',[[.0,.012,.088],[.03,.006,.1],[.075,.005,.07],[.075,.005,-.05]],.003,8);},.3);
M('Keithley',s=>{s.kasten('schwarz',.215,.09,.3,0,.05,0);bild(s,'obKeithley',.211,.08,0,.05,.1505);for(const a of seiten)for(const c of seiten)s.zyl('schwarz',.009,.008,a*.085,.004,c*.12,{n:16});for(const a of seiten)s.kasten('anthrazit',.004,.07,.24,a*.1095,.05,-.01);for(const [x,y,m] of [[.066,.071,'rot'],[.087,.071,'rot'],[.066,.05,'schwarz'],[.087,.05,'schwarz']])s.zyl(m,.0058,.006,x,y,.153,{...tief,n:18});},.4);
// Schülerübungstransformator: schräges Pult 13 x 11 cm; Buchsen 1 bis 8 in Plattenkoordinaten (u nach rechts, v nach oben)
export const UTR={b:.14,l:.12,w:.62,y:.066,z:.004,buchsen:{E1:[-.056,.04],E2:[-.056,-.04],A3:[.056,.04],A4:[.056,-.04],1:[-.034,.032],2:[-.034,-.032],3:[.034,.032],4:[.034,-.032],6:[-.012,.012],5:[-.012,-.012],8:[.012,.012],7:[.012,-.012]}};
export const pultpunkt=(u,v,h=0)=>[u,UTR.y+v*sin(UTR.w)+h*cos(UTR.w),UTR.z-v*cos(UTR.w)+h*sin(UTR.w)];
export function uebungstrafo(s){
  const {b,l,w,y,z}=UTR;lage(s,[0,y,z],[w,0,0],q=>{q.kasten('obBeige',b,.004,l,0,-.002,0);bild(q,'obUebung',b-.004,l-.004,0,.0003,0,-flach);
    for(const k in UTR.buchsen){const [u,v]=UTR.buchsen[k],gross=isNaN(k);q.zyl('schwarz',gross?.0072:.0044,gross?.012:.004,u,gross?.006:.002,-v,{n:18}).zyl('chrom',gross?.003:.0022,.0006,u,gross?.0123:.0043,-v,{n:12});}});
  const o=y+l/2*sin(w),u=y-l/2*sin(w),h=z-l/2*cos(w),v=z+l/2*cos(w);s.kasten('obBeige',b,o,.003,0,o/2,h).kasten('obBeige',b,u,.003,0,u/2,v);s.kasten('metall',.07,.045,.03,0,.028,-.012).kasten('kupfer',.022,.034,.034,-.024,.028,-.012).kasten('kupfer',.022,.034,.034,.024,.028,-.012);}
M('Uebungstrafo',s=>uebungstrafo(s),.26);
M('Kleinroehre',s=>{s.zyl('metall',.012,.05,0,.026,0,{...quer,n:22}).zyl('anthrazit',.017,.018,.03,.026,0,{...quer,n:22}).zyl('schwarz',.01,.02,.048,.026,0,{...quer,n:18}).zyl('messing',.014,.014,.012,.012,.012,{n:20}).zyl('chrom',.0045,.03,-.035,.026,0,{...quer,n:14}).kasten('papier',.055,.001,.024,-.05,.001,.02);for(const i of reihe(8))s.kasten('schwarz',.003,.0004,.004,-.072+i*.0063,.0018,.013).kasten('schwarz',.003,.0004,.004,-.072+i*.0063,.0018,.027);},.22);
M('Blaulampe',s=>{s.kasten('obKabelblau',.1,.003,.09,0,.032,0);for(const a of seiten)s.kasten('obKabelblau',.003,.032,.09,a*.049,.016,0);s.kasten('weiss',.004,.0006,.085,0,.0338,0).zyl('metall',.006,.012,0,.039,-.005,{n:16});kugel(s,'thGlas',.0065,0,.05,-.005,18);s.zyl('obGlut',.001,.004,0,.05,-.005,{n:8});for(const c of seiten)s.zyl('schwarz',.0035,.005,0,.036,c*.036,{n:14});},.22);
const plexi=(s,b,t,m='obPlexi')=>{s.kasten(m,b,.006,t,0,.009,0);for(const a of seiten)for(const c of seiten)s.zyl('chrom',.0045,.013,a*(b/2-.012),.0125,c*(t/2-.012),{n:16}).zyl('schwarz',.0022,.0006,a*(b/2-.012),.0192,c*(t/2-.012),{n:10}).zyl('schwarz',.005,.006,a*(b/2-.012),.003,c*(t/2-.012),{n:12});};
M('Plexiroehre',s=>{plexi(s,.1,.09);s.zyl('weiss',.0125,.012,.0,.018,0,{n:22}).zyl('thGlas',.0095,.042,0,.045,0,{n:22}).zyl('thRand',.0095,.005,0,.067,0,{r2:.003,n:20}).zyl('metall',.006,.022,0,.042,0,{n:16}).zyl('rot',.006,.0008,-.038,.0125,-.034,{n:16});bild(s,'obPlexischild',.022,.0045,.02,.0123,.034,-flach);s.kasten('schwarz',.001,.0004,.05,-.02,.0123,0).kasten('schwarz',.04,.0004,.001,0,.0123,-.026);
  s.rohr('weiss',[[-.03,.014,-.03],[-.06,.02,-.05],[-.09,.006,-.01],[-.075,.006,.04]],.0016,7);for(const i of reihe(2))s.zyl('obGelbstecker',.006,.024,-.08+.02*i,.0065,.052,{rx:flach,rz:.35,n:14}).zyl('chrom',.002,.014,-.087+.02*i,.0065,.07,{rx:flach,rz:.35,n:10});},.26);
M('Plexischaltung',s=>{for(const [z,x] of [[-.047,0],[.047,.012]])lage(s,[x,0,z],[],q=>{plexi(q,.12,.085);q.kasten('schwarz',.075,.0004,.001,0,.0123,-.01).kasten('hellgrau',.014,.005,.006,-.012,.015,-.01).zyl('schwarz',.004,.009,.014,.0165,-.01,{n:14}).kasten('schwarz',.001,.0004,.03,.0,.0123,.01).zyl('rot',.006,.0008,-.048,.0125,.03,{n:16});bild(q,'obPlexischild',.022,.0045,.01,.0123,.03,-flach);});s.zyl('schwarz',.007,.012,.0,.0185,-.06,{n:18});},.3);
M('Plexigelb',s=>{s.kasten('obPlexigelb',.11,.006,.045,0,.007,0);for(const a of seiten)s.zyl('chrom',.005,.016,a*.034,.018,0,{n:16}).zyl('schwarz',.003,.0006,a*.034,.0262,0,{n:12}).zyl('schwarz',.005,.004,a*.034,.002,0,{n:12});s.zyl('rot',.006,.0008,-.046,.0104,.012,{n:16}).zyl('chrom',.004,.001,.0,.0106,.0,{n:12});},.22);
