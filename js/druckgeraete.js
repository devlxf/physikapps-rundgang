// A313, Schrank 2: Geräte zu Luftdruck, Dampf und Quecksilber (Fotos 122542, 122547, Anleitungen im Ordner 017).
// Dieselben Modelle liegen im Schrank und stehen auf dem Versuchstisch.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { front } from './versuchsaufbau.js';
import { kugel,ring,drehteil,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { halbkugel } from './druck.js';
import { kiste,sicht,holzkoffer,glasrohr,rundkolben,stopfen,knaeuel,spritze,flasche,schild } from './kistenbau.js';
import './sammlung.js';

const {PI,sin,cos}=Math,flach=PI/2;
const M=(id,baue,blick=.44)=>MODELLE['dr'+id]={baue,blick,schatten:[.4]};
const teilung=(von,bis,schritt,dick,farbe='#1b2126',grund='#fbfaf3',alle=1)=>front(150,1500,grund,[],g=>{
  g.fillStyle=farbe;g.font='bold 40px Arial';g.textAlign='right';
  const n=Math.round((bis-von)/schritt);
  for(let i=0;i<=n;i++){const y=1470-1440*i/n,l=i%10?i%5?26:40:58;g.fillRect(0,y-dick/2,l,dick);if(i%(10*alle)===0)g.fillText(Math.round(von+i*schritt),142,y+14);}
});
neueMaterialien({
  drWaerme:schild(600,120,'#eab565',[['Wärmelehre',74]],'#241a10',600),
  drMechanik:schild(900,220,'#eab565',[['Mechanik der flüssigen',62],['und luftförmigen Körper',62]],'#241a10',600),
  drOliv:{color:'#a5a552',roughness:.78},drGruenbox:{color:'#8aa05e',roughness:.7},drNacht:{color:'#25233f',roughness:.6},
  drEtikett:front(420,230,'#49a6d8',[],g=>{g.fillStyle='#fdfdf8';g.beginPath();g.roundRect(20,20,380,190,26);g.fill();g.fillStyle='#4b4a45';g.fillRect(60,112,300,7);g.fillRect(90,107,14,17);}),
  drLeybold:schild(520,110,'#8aa05e',[['LEYBOLD · 160 23',52]],'#22301a'),
  drSkala150:teilung(-10,150,1,3),drSkala100:teilung(0,100,1,4),drSkalaTief:teilung(-200,30,2,3),
  drSkalaMm:teilung(0,100,1,3),ofFHskala:teilung(0,220,2,3),drSkala160:teilung(-60,160,2,4,'#1b2126','#fdfcf4',1),
  vkFett:{color:'#d9c98e',transparent:true,opacity:.6,roughness:.3},
  vkTorr:front(204,1155,'#f6f8f6',[],g=>{g.fillStyle='#1b2126';g.font='bold 50px Arial';g.textAlign='center';for(let i=0;i<=35;i++){const y=1102-30*i,l=i%5?30:46;g.fillRect(0,y-2,l,4);g.fillRect(204-l,y-2,l,4);if(!(i%5))g.fillText(i,102,y+17);}}),
  vkFein:front(186,1455,'#f6f8f6',[],g=>{g.fillStyle='#a02a1e';g.font='bold 46px Arial';g.textAlign='right';for(const p of [.05,.1,.2,.5,1,1.5,2,2.5,3]){const y=60+1335*Math.sqrt(p/3);g.fillRect(126,y-2.5,60,5);g.fillText(String(p).replace('.',','),116,y+16);}}),
  drBraun:{color:'#3a2a22',roughness:.35},drSchwamm:{color:'#5e6a70',roughness:1},drWeiss:{color:'#fbfbf8',roughness:.32},
  drAlkohol:{color:'#d23b2c',roughness:.2},drFluessig:{color:'#8fcbe6',transparent:true,opacity:.6,depthWrite:false},
  drHandschuh:{color:'#e8d9a8',roughness:.9},drGefahr:front(200,200,'#fff',[],g=>{g.save();g.translate(100,100);g.rotate(PI/4);g.fillStyle='#d9281e';g.fillRect(-66,-66,132,132);g.fillStyle='#fff';g.fillRect(-52,-52,104,104);g.restore();g.fillStyle='#111';g.beginPath();g.arc(100,86,24,0,7);g.fill();g.fillRect(88,104,24,18);g.fillStyle='#fff';g.beginPath();g.arc(91,84,6,0,7);g.arc(109,84,6,0,7);g.fill();g.fillStyle='#111';g.save();g.translate(100,128);g.rotate(.45);g.fillRect(-32,-4,64,8);g.rotate(-.9);g.fillRect(-32,-4,64,8);g.restore();}),
});

// ---------------------------------------------------------------- Holzkoffer und Kisten
M('Waerme',s=>holzkoffer(s,.546,.137,.38,'drWaerme',.13,.026));
M('Mechanik',s=>holzkoffer(s,.415,.147,.38,'drMechanik',.15,.037,.03));
M('Oliv',s=>{s.kasten('kbKarton',.112,.034,.2,0,.017,0).kasten('drOliv',.116,.03,.204,0,.049,0).kasten('drWeiss',.07,.002,.06,.01,.0652,.03,0,.3,0);});
const thermo=(s,x,y,z,l,skala,m='drAlkohol',w=0)=>lage(s,[x,y,z],[0,w,0],q=>{ // liegendes Thermometer, Kugel bei -x
  q.zyl('thGlas',.0058,l,0,.006,0,{...quer,n:16}).zyl(m,.0011,l*.72,-l*.12,.0075,0,{...quer,n:8}).zyl(m,.0044,.02,-l/2-.004,.006,0,{...quer,n:14});
  bild(q,skala,.0085,l*.74,.03,.0062,.001,-flach,0,-flach);kugel(q,'thRand',.0055,l/2,.006,0,14);
});
M('Fittinge',s=>{sicht(s,.165,.2,.09);thermo(s,.03,.06,-.03,.19,'drSkala150','drAlkohol',.5);thermo(s,-.01,.052,.01,.17,'drSkala100','kbHg',.35);
  s.kasten('schwarz',.11,.018,.03,.035,.075,-.055,0,.4,.1);kugel(s,'drWeiss',.02,.045,.075,-.075,18);
  for(const i of reihe(7))s.zyl(i%2?'messing':'chrom',.007+.002*(i%3),.026,-.055+.018*(i%4),.022+.012*(i%2),.045-.022*(i%3),{rx:i,rz:.8*i,n:12});},.36);
M('Korken',s=>{sicht(s,.18,.2,.09);for(const i of reihe(9))s.zyl('kbKork',.011+.003*(i%3),.026,-.06+.03*(i%5),.018+.014*(i>4),.05-.05*(i%3)*.8,{r2:.009+.003*(i%3),rx:i*1.1,rz:i*.7,n:14});
  glasrohr(s,[[-.07,.05,.03],[.02,.055,-.02],[.06,.062,-.06]],.005);kugel(s,'thGlas',.018,-.02,.05,-.05,18);},.36);
M('Fassungen',s=>{sicht(s,.185,.2,.09);for(const i of reihe(4)){lage(s,[-.055+.036*i,.02+.01*(i%2),.03-.05*(i%2)],[.4*i,.6*i,0],q=>q.kasten('schwarz',.034,.026,.03,0,.013,0).zyl('schwarz',.012,.02,0,.036,0,{n:16}).zyl('chrom',.004,.012,0,.05,0));}
  s.zyl('kbKork',.014,.06,.06,.04,.02,{rz:1.1,r2:.012,n:16}).zyl('kbKork',.014,.05,.04,.05,-.04,{rz:1.3,r2:.012,n:16}).kasten('chrom',.05,.004,.02,.0,.055,.0,.2,.5,0);},.36);
M('Glasteile',s=>{sicht(s,.17,.2,.09);for(const i of reihe(6))glasrohr(s,[[-.06+.022*i,.03+.006*(i%2),.06],[-.055+.022*i,.03+.01*(i%3),-.01],[-.05+.02*i+.014*(i%2),.045,-.07]],.004+.001*(i%2));
  kugel(s,'thGlas',.02,.03,.035,.02,18);kugel(s,'thGlas',.016,-.03,.04,-.02,18);},.36);
M('Schwarzkasten',s=>{const h=.12;s.kasten('drNacht',.19,.004,.2,0,.002,0).kasten('drNacht',.19,h,.004,0,h/2,-.098).kasten('drNacht',.19,h*.8,.004,0,h*.4,.098);for(const a of seiten)s.kasten('drNacht',.004,h*.9,.196,a*.093,h*.45,0);
  bild(s,'drEtikett',.105,.056,0,.052,.1007);for(const i of reihe(5))s.zyl('chrom',.003,.17,-.06+.03*i,.03+.01*(i%2),0,{rx:PI/2-.15,n:10});},.4);
M('Blaukarton',s=>{s.kasten('kbSicht',.1,.165,.22,0,.0825,0).kasten('kbSichtkante',.102,.03,.222,0,.151,0);},.4);

// ---------------------------------------------------------------- Thermometer (Leybold 382 33 bis 382 82)
export function stabthermometer(s,l,m,skala,r=.006){ // steht, Kugel unten bei y = 0
  s.zyl('thGlas',r,l-.03,0,.03+(l-.03)/2,0,{n:20}).zyl('thRand',r*1.02,.004,0,.031,0,{n:18}).zyl(m,r*.72,.026,0,.016,0,{n:16});
  kugel(s,m,r*.72,0,.004,0,14);kugel(s,'thRand',r,0,l,0,14);bild(s,skala,r*1.55,l*.78,.0002,.06+l*.39,-r*.2);
}
M('Thermometer',s=>{kiste(s,.3,.4,.12);const L=[['drSkala160','drAlkohol',.34],['drSkala150','kbHg',.33],['drSkalaTief','drAlkohol',.35],['drSkala100','drAlkohol',.32],['drSkala150','drAlkohol',.34]];
  L.forEach(([k,m,l],i)=>lage(s,[-.02+.014*i,.088+.007*(i%3),-.06+.036*i],[0,.32+.06*(i%3),-.03],q=>{q.zyl('thGlas',.0085,l,0,.009,0,{...quer,n:18}).zyl(m,.0016,l*.74,-l*.1,.0115,.001,{...quer,n:8}).zyl(m,.006,.024,-l/2,.009,0,{...quer,n:14});bild(q,k,.013,l*.76,.03,.0092,0,-flach,0,-flach);kugel(q,'thRand',.0085,l/2,.009,0,14);}));
  s.kasten('kbKarton',.09,.05,.12,.07,.03,.1,0,.3,0).kasten('drHandschuh',.13,.03,.1,.04,.045,.1,.1,-.4,.1).kasten('drWeiss',.19,.024,.03,-.03,.05,.0,0,.5,0);},.62);

// ---------------------------------------------------------------- Luftgewichtsmesser PHYWE 02605.02
export function luftkugel(s,y=0){
  kugel(s,'drWeiss',.062,0,y+.062,0,40);ring(s,'grau',.0622,.0011,0,y+.062,0,flach);
  s.zyl('chrom',.012,.006,0,y+.126,0,{n:6}).zyl('messing',.0075,.016,0,y+.136,0,{n:20});for(const i of reihe(4))s.zyl('messing',.0052-.0004*i,.0036,0,y+.146+.004*i,0,{r2:.0036,n:16});
  s.zyl('chrom',.0035,.02,.012,y+.134,0,{...quer,n:12}).zyl('schwarz',.006,.007,.024,y+.134,0,{...quer,n:16});
}
M('Luftkugel',s=>{ring(s,'kbKork',.034,.008,0,.008,0,flach);luftkugel(s,.006);},.3);

// ---------------------------------------------------------------- Siedekolben mit Steigrohr Leybold 385 10
export const SIEDE={r:.042,hals:.05,steig:.8};
export function siedekolben(s,y){ // stehender Kolben, Boden bei y; Stopfen oben
  rundkolben(s,0,y,0,SIEDE.r,SIEDE.hals,.016);const o=y+SIEDE.r*1.94+SIEDE.hals;stopfen(s,0,o-.013,0,.0185,.026,'samDunkel');return o+.013;
}
M('Siedekolben',s=>{ // zerlegt im Schrank: Steigrohr liegt, Kolben auf dem Korkring
  ring(s,'kbKork',.026,.007,-.4,.007,0,flach);lage(s,[-.4,0,0],[],q=>siedekolben(q,.008));
  glasrohr(s,[[-.33,.012,.03],[-.1,.012,.03],[.2,.012,.03],[.44,.012,.03],[.462,.012,.016],[.465,.012,-.02],[.46,.012,-.06]],.004);
  thermo(s,-.1,.0,-.03,.25,'drSkala150');for(const x of [-.25,.3])s.kasten('kbSchaum',.03,.014,.08,x,.007,.01);},.7);

// ---------------------------------------------------------------- Dampfdruck-Apparat Leybold 385 09
M('Dampfdruck',s=>lage(s,[0,.088,-.02],[flach,0,0],s=>{ // zerlegt: drei Rohre hochkant im Holzhalter, damit man sie hinter den Kästen sieht
  for(const x of [-.4,0,.4]){s.kasten('samHolz',.03,.022,.17,x,.011,0);for(const i of reihe(3))s.kasten('schwarz',.031,.004,.012,x,.022,(i-1)*.045);}
  for(const i of reihe(3)){const z=(i-1)*.045;glasrohr(s,[[-.49,.028,z],[0,.028,z],[.4,.028,z]],.0045);
    s.zyl('thGlas',.011,.05,.425,.028,z,{...quer,n:18}).zyl('thRand',.0045,.03,.462,.028,z,{...quer,n:12});
    for(const x of [.392,.458])s.zyl('thRand',.006,.018,x,.028,z,{...tief,n:12}).kasten('thRand',.004,.018,.004,x,.036,z+.009);}
  s.kasten('metall',.9,.004,.012,0,.024,-.08).kasten('papier',.9,.001,.01,0,.0265,-.08);}),.75);

// ---------------------------------------------------------------- Vakuskop C nach Gaede, Leybold 160 23 (Gerätekarte, Bilder 1 bis 4)
// Stellung II: U-Rohr unten, Körper in der xy-Ebene, Drehachse z durch den Nullpunkt. Der Kernschliff zeigt nach −z.
export const VK={r:.0175,auf:-.006,zu:-.0222,u:-.104,deckel:-.042,null:-.077,fein:-.031,kappe:.026,knick:.0705,topf:.105,eng:.0026,weit:.0056};
const VKGEF=[[.0044,-.0345],[.0052,-.031],[.011,-.0275],[.0162,-.0245],[.0175,-.0205],[.0175,.0215],[.0162,.0252],[.0105,.0278],[.004,.0302],[.003,.0335]];
export function vakuskop(s){
  drehteil(s,'thGlas',VKGEF,0,0,0,0,0,0,44);
  // Hals und Kernschliff NS 14,5 nach hinten, gegenüber die Ausbauchung
  drehteil(s,'thGlas',[[.0056,.013],[.0054,.024],[.0062,.029],[.0072,.03]],0,0,0,-flach,0,0,30);drehteil(s,'thGlas',[[.0073,.0295],[.0074,.031],[.0061,.0655],[.0056,.066]],0,0,0,-flach,0,0,30);s.zyl('vkFett',.0073,.012,0,0,-.0365,{...tief,n:30,offen:true});kugel(s,'thGlas',.0062,0,-.004,.0158,20);
  // abgekürztes Barometer: offener Schenkel am Gefäß, geschlossener daneben
  const {auf,zu,u,deckel,fein,kappe,knick,topf,eng,weit}=VK,m=(auf+zu)/2,R=(auf-zu)/2;
  glasrohr(s,[[auf*.2,-.029,0],[auf*.7,-.038,0],[auf,-.047,0],[auf,-.07,0],[auf,u,0],...reihe(7).map(i=>{const a=-(i+1)*PI/8;return [m+R*Math.cos(a),u+R*Math.sin(a),0];}),[zu,u,0],[zu,-.075,0],[zu,deckel,0]],.0046);kugel(s,'thGlas',.0046,zu,deckel,0,18);
  // Kompressions-Manometer: weites Röhrchen oben geschlossen, daneben das enge mit der Skala
  glasrohr(s,[[0,.03,0],[0,.045,0],[-.0002,.062,0],[-.0035,.0695,0],[-.011,.0712,0],[-.02,.0712,0],[fein,.0712,0]],.0031);
  drehteil(s,'thGlas',[[eng+.0008,.0615],[eng+.0014,.066],[weit,.0705],[weit,topf-.005],[weit*.7,topf-.0014],[.0004,topf]],fein,0,0,0,0,0,26);drehteil(s,'thGlas',[[.0003,kappe-.0026],[eng*.8,kappe-.0014],[eng+.0008,kappe+.0014],[eng+.0008,.0618]],fein,0,0,0,0,0,24);
  bild(s,'vkTorr',.0068,.0385,m,(deckel+VK.null)/2,-.0012);bild(s,'vkFein',.0062,.0485,fein+.0072,(kappe+knick)/2,-.0008,0,0,PI);
}
// Quecksilber im Gefäß als Segment auf der Seite, die gerade unten liegt. x0: Spiegel im gekippten Gerät
export function hgsegment(x0,laenge){const r=VK.r-.0012,a=Math.acos(x0/r),f=new THREE.Shape();f.absarc(0,0,r,-a,a,false);return new THREE.ExtrudeGeometry(f,{depth:laenge,bevelEnabled:false,curveSegments:24}).rotateX(flach).translate(0,laenge/2,0);}
M('Vakuskop',s=>{ // im geöffneten Holzkästchen, der Schliff zeigt zur Seite
  s.kasten('samHolz',.13,.006,.27,0,.003,0);for(const a of seiten)s.kasten('samHolz',.13,.046,.006,0,.023,a*.132).kasten('samHolz',.006,.046,.27,a*.062,.023,0);s.kasten('drGruenbox',.118,.012,.258,0,.012,0);for(const z of [-.064,.05])s.kasten('drGruenbox',.05,.018,.02,-.034,.024,z);
  const B=s.basis.clone();s.basis.multiply(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(-1,0,0).negate()).setPosition(-.034,.0365,0));
  vakuskop(s);s.dazu('kbHg',hgsegment(.0065,.041));s.basis.copy(B);bild(s,'drLeybold',.09,.019,0,.024,.1354);},.36);

// ---------------------------------------------------------------- Quecksilbersammler Leybold 306 82
export function hgsammler(s,offen=0){ // offen: Deckel liegt daneben
  s.zyl('drBraun',.039,.034,0,.017,0,{n:40}).zyl('drBraun',.0365,.01,0,.038,0,{n:40});for(const i of reihe(3))ring(s,'schwarz',.0367,.0007,0,.0355+.003*i,0,flach);
  s.zyl('metall',.0335,.0008,0,.0432,0,{n:36});for(const i of reihe(19)){const a=i*2.4,r=.0064*Math.sqrt(i)*1.02;s.zyl('schwarz',.0016,.0004,r*cos(a),.0438,r*sin(a),{n:8});}
  bild(s,'drGefahr',.024,.024,0,.017,.0395);if(!offen)deckel(s,0,.032,0);
}
export function deckel(s,x,y,z,um=false){lage(s,[x,y,z],[um?PI:0,0,0],q=>{q.zyl('drBraun',.0425,.02,0,.013,0,{n:44}).zyl('drBraun',.04,.004,0,.025,0,{r2:.036,n:44});for(const i of reihe(28)){const a=i*PI/14;q.kasten('schwarz',.0012,.017,.0024,.0425*sin(a),.013,.0425*cos(a),0,a);}
  if(um)q.zyl('drSchwamm',.035,.012,0,-.002,0,{n:36});});}
M('Hgsammler',s=>hgsammler(s),.22);

// ---------------------------------------------------------------- Kisten in den Fächern 2 und 3
M('Scheibenkiste',s=>{kiste(s,.315,.4,.115);for(const [x,z,r] of [[-.07,-.12,.045],[-.075,-.03,.05]])s.zyl('schwarz',r,.006,x,.03,z,{rx:.12,n:36}).zyl('schwarz',.012,.018,x,.04,z,{rx:.12,n:18});
  s.kasten('drWeiss',.11,.003,.16,-.08,.01,-.07,0,.1,0);glasrohr(s,[[-.13,.03,-.16],[-.12,.032,-.06],[-.125,.03,.02]],.004);},.6);
M('Spritzenkiste',s=>{kiste(s,.31,.4,.115);s.kasten('kbSchaum',.13,.05,.17,.01,.03,-.05,0,.15,0).kasten('kbSchaum',.08,.045,.1,-.01,.03,.08,0,-.3,0);
  spritze(s,.07,.075,-.05,.2,.014,1.15);spritze(s,-.02,.07,.02,.15,.012,.95);spritze(s,.075,.07,.07,.17,.013,-.5);
  for(const i of reihe(3))rundkolben(s,-.105+.012*(i%2),.01,-.12+.075*i,.027,.028,.01);s.rohr('kbGummi',[[-.12,.05,.13],[-.08,.095,.08],[-.02,.1,.0],[.05,.098,-.06],[.09,.09,-.13]],.0045,8);},.6);
M('Spritzenkasten',s=>{sicht(s,.17,.32,.12);spritze(s,-.03,.03,-.03,.24,.014,1.35);spritze(s,.005,.045,.0,.22,.013,1.7);spritze(s,-.045,.05,.05,.17,.012,1.5);
  s.rohr('kbGummi',[[.04,.03,.11],[.066,.09,.06],[.058,.12,-.02],[.02,.11,-.08],[.01,.08,-.12]],.0055,8);kugel(s,'kbBall',.022,.05,.04,.1,18);s.zyl('kbKork',.016,.04,-.055,.06,-.1,{rz:.7,r2:.013,n:16});},.5);
M('Gasschlauch',s=>{kiste(s,.31,.4,.1);s.kasten('kbKarton',.22,.03,.3,0,.018,0);knaeuel(s,'kbGummi',.015,.03,-.02,.105,.0062,6,1);knaeuel(s,'kbGummi',-.02,.05,.03,.08,.0062,4,1.2);},.6);
M('Kolbenkiste',s=>{kiste(s,.315,.4,.1);rundkolben(s,.035,.012,-.06,.05,.05,.014);rundkolben(s,-.04,.01,-.12,.038,.045,.012);rundkolben(s,-.105,.01,-.09,.03,.04,.011);
  for(const [x,z,r] of [[-.105,.09,.026],[-.05,.1,.026],[-.06,-.02,.022],[.1,-.12,.024]]){kugel(s,'kbBall',r,x,.012+r,z,20);s.zyl('kbBall',.007,.02,x+.004,.03+r*1.7,z,{n:12});}
  for(const [x,z] of [[.0,.06],[.055,.09],[.105,.02],[.115,.09]])s.zyl('kbKork',.015,.036,x,.032,z,{r2:.012,rx:.5*x*10,rz:.8,n:16});s.zyl('kbGummi',.016,.03,.12,.05,-.04,{r2:.013,n:16});},.6);
M('Schaumkiste',s=>{kiste(s,.31,.4,.1);s.kasten('kbSchaum',.2,.03,.36,-.04,.02,0).kasten('kbSchaum',.05,.06,.2,.03,.055,-.04,0,-.3,0);rundkolben(s,-.09,.035,-.1,.04,.03,.012);rundkolben(s,-.05,.035,-.13,.035,.03,.01);
  kugel(s,'thGlas',.035,.1,.04,.09,20);kugel(s,'thRand',.03,.085,.045,.05,18);glasrohr(s,[[.09,.05,-.12],[.1,.06,-.06],[.12,.055,.0]],.006);},.6);
M('Hahnkasten',s=>{sicht(s,.155,.3,.09);for(const i of reihe(4)){const x=-.05+.033*i;glasrohr(s,[[x,.04,-.12],[x+.005,.045,-.02],[x+.008*(i%2),.04,.1]],.0055);s.zyl(i===1?'blau':'thRand',.008,.03,x+.004,.048,-.02,{...quer,n:14}).kasten(i===1?'blau':'thRand',.022,.012,.005,x+.004,.062,-.02);}},.5);

// ---------------------------------------------------------------- Fach 4
M('Trichterkasten',s=>{sicht(s,.17,.3,.13);for(const i of reihe(3))lage(s,[-.02+.02*i,.02,-.05-.02*i],[-.12+.1*i,0,.14-.09*i],q=>{q.zyl('thGlas',.012,.29,0,.145,0,{r2:.036,n:26,offen:true});ring(q,'thRand',.036,.0011,0,.29,0,flach);});
  s.kasten('alu',.03,.05,.2,.045,.06,-.01,0,.25,0).kasten('kbSchaum',.02,.02,.02,-.01,.03,.08).zyl('rot',.005,.02,.045,.09,.05,{n:12}).zyl('kbKork',.014,.02,-.05,.035,.05,{n:16}).kasten('drWeiss',.05,.05,.004,-.055,.04,.0,.2,.4,0);},.55);
M('Dosenkasten',s=>{sicht(s,.17,.3,.12);s.zyl('kbSicht',.021,.12,-.035,.03,.05,{rx:1.35,rz:.2,n:22}).zyl('schwarz',.018,.14,.01,.05,.0,{rx:1.2,rz:-.3,n:22}).zyl('rot',.012,.03,.0,.085,-.08,{rx:1.2,n:16});
  s.zyl('gruen',.017,.05,.055,.04,-.02,{n:22}).zyl('metall',.0175,.004,.055,.067,-.02,{n:22}).zyl('messing',.022,.028,.02,.018,-.08,{n:24}).zyl('messing',.022,.028,.055,.018,.09,{n:24});ring(s,'schwarz',.022,.008,.02,.03,.1,.7);s.kasten('gelb',.1,.006,.06,-.03,.012,.09,0,.2,0);},.5);
M('Styrokasten',s=>{const h=.075;s.kasten('kbStyro',.17,.02,.22,0,.01,0);for(const a of seiten)s.kasten('kbStyro',.17,h,.02,0,h/2,a*.1).kasten('kbStyro',.02,h,.22,a*.075,h/2,0);
  flasche(s,-.04,.02,.055,.015,.07,'drBraun','schwarz');flasche(s,.02,.02,-.055,.024,.1,'drWeiss','rot',.5);flasche(s,-.03,.02,-.035,.018,.075,'kbGlasweiss','rot',.6);s.zyl('messing',.026,.014,.04,.03,.05,{rx:.1,n:30}).zyl('metall',.012,.02,.0,.03,.02,{n:18});},.4);
M('Metallflasche',s=>{flasche(s,0,0,0,.036,.21,'metall','metall',.35);s.kasten('rot',.034,.03,.002,0,.09,.0357);ring(s,'metall',.013,.0022,.04,.178,0,0,0,0);},.4);
M('Metallflaeschchen',s=>{flasche(s,0,0,0,.025,.115,'metall','metall',.4);},.3);
M('Kanister',s=>{s.dazu('thBad',new THREE.BoxGeometry(.09,.12,.065),0,.06,0);s.kasten('kbSicht',.084,.08,.06,0,.042,0).zyl('thGlas',.02,.02,.0,.13,0,{n:20}).zyl('drWeiss',.024,.022,0,.15,0,{n:24});},.4);
M('Wasserflasche',s=>{flasche(s,0,0,0,.034,.215,'thGlas','blau',.4);s.zyl('thBad',.031,.11,0,.056,0,{n:26});for(const i of reihe(5))ring(s,'thRand',.0342,.0008,0,.02+i*.028,0,flach);},.4);
M('Rohrflasche',s=>{drehteil(s,'thGlas',[[0,0],[.05,0],[.052,.01],[.052,.12],[.035,.14],[.019,.147],[.019,.165]],0,0,0,0,0,0,36);ring(s,'thRand',.052,.001,0,.12,0,flach);s.zyl('metall',.022,.026,0,.176,0,{n:28}).zyl('anthrazit',.0055,.17,0,.21,0,{n:16}).zyl('metall',.021,.055,0,.045,0,{n:26});},.4);
M('Barometer',s=>{s.zyl('messing',.047,.024,0,.0475,0,{...tief,n:44});ring(s,'chrom',.0465,.0022,0,.0475,.012);s.zyl('papier',.043,.0008,0,.0475,.0125,{...tief,n:40});for(const i of reihe(31)){const a=(i-15)*.16;s.kasten('schwarz',.0009,i%5?.005:.009,.0005,.036*sin(a),.0475+.036*cos(a),.0133,0,0,-a);}
  s.kasten('schwarz',.0015,.034,.0006,.007,.062,.0138,0,0,-.42).kasten('messing',.0012,.03,.0006,-.006,.06,.0142,0,0,.4).zyl('messing',.003,.002,0,.0475,.0145,{...tief,n:12});},.24);
M('Neigungsmesser',s=>{s.kasten('anthrazit',.09,.012,.1,0,.006,0).zyl('chrom',.0045,.2,0,.11,0,{n:14}).kasten('messing',.018,.024,.016,0,.17,0).zyl('schwarz',.006,.02,.016,.17,0,{...quer,n:14}).zyl('chrom',.003,.06,.0,.19,.0,{...quer,n:10});
  for(const i of reihe(21)){const a=(i-10)*.075;s.kasten('metall',.0085,.022,.003,.075*sin(a),.128-.075*cos(a),.014,0,0,a).kasten('schwarz',.0007,i%5?.006:.012,.0006,.075*sin(a),.128-.075*cos(a),.0158,0,0,a);}
  s.kasten('metall',.004,.12,.002,.018,.075,.018,0,0,.28);},.36);
M('Skalenblatt',s=>{for(const i of reihe(9)){const a=(i-4)*.13;s.kasten('drWeiss',.0125,.09,.0015,.055*sin(a),.1-.055*cos(a)-.045+.045,.0,0,0,a).zyl('schwarz',.0014,.0006,.095*sin(a),.1-.095*cos(a),.001,{...tief,n:10});}},.26);
M('Schiene',s=>{s.kasten('alu',.34,.02,.03,0,.03,0).kasten('schwarz',.34,.006,.012,0,.043,0).kasten('metall',.02,.05,.04,.16,.04,0).zyl('chrom',.004,.05,.16,.078,0,{n:12}).zyl('schwarz',.008,.012,.16,.1,0,{n:14}).kasten('metall',.02,.03,.04,-.16,.03,0);
  s.rohr('samKreide',[[-.17,.05,0],[-.13,.085,.0],[0,.1,.0],[.1,.095,.0],[.16,.09,-.01]],.005,8);s.rohr('gelb',[[-.17,.052,.008],[-.12,.09,.01],[.0,.108,.008],[.12,.1,.01]],.0045,8);},.5);
// Die beiden Halbkugeln im Schrank sind aus grauem Guss, die am Pumpentisch hell emailliert
const grau=(s,...a)=>{const q=Object.create(s);q.dazu=(m,...r)=>{s.dazu(m==='emaille'?'hammergrau':m,...r);return q;};halbkugel(q,...a);};
M('Halbkugel',s=>grau(s,false),.3);M('HalbkugelVentil',s=>grau(s,true),.3);
M('Beutel',s=>{for(const i of reihe(4))lage(s,[.0,.004+.012*i,0],[.1*i,.7*i,.05],q=>q.kasten('thGlas',.12-.015*i,.012,.09-.01*i,0,.006,0));glasrohr(s,[[-.04,.03,.01],[.0,.036,-.01],[.045,.03,.0]],.005);kugel(s,'thGlas',.016,.02,.035,.01,16);},.3);
M('Glasbecher',s=>{s.zyl('thGlas',.035,.09,0,.045,0,{n:32,offen:true}).zyl('drFluessig',.033,.035,0,.02,0,{n:30});for(const y of [.002,.09])ring(s,'thRand',.035,.0011,0,y,0,flach);},.3);
