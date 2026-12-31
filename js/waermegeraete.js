// Gleiche Modelle im Schrank und auf dem Versuchstisch. Maße in Metern.
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild,seiten,ring,tief,drehteil } from './nachbau.js';
import { front } from './versuchsaufbau.js';

const {PI,sin,cos}=Math,flach=PI/2;
const schild=text=>front(512,90,'#232a32',[[text,256,47,45,'#f8f6e8']]);
neueMaterialien({
  thEdel:{color:'#bec4c7',metalness:.46,roughness:.3},
  thEmail:{color:'#f8f4e3',roughness:.34},thRand:{color:'#a1d6dc',roughness:.22},
  thGlas:{color:'#b2e0eb',transparent:true,opacity:.23,depthWrite:false,roughness:.11},
  thBad:{color:'#4ba7cf',transparent:true,opacity:.39,depthWrite:false},
  thTeal:{color:'#136372'},thMessing:{color:'#cc783a',metalness:.39},
  thGrund:{color:'#38434b'},thKalk:{color:'#ece8ca'},
  thKern:{color:'#0774d4'},thRot:{color:'#dc3726'},
  thSchild:schild('LEYBOLD   384 16'),thHeiz:schild('LEYBOLD   384 20'),thIso:schild('LEYBOLD   386 48'),
  thPlatte:schild('HEIZPLATTE'),thWaage:schild('TARA     •     g'),thQuelle:schild('0 – 6 V    DC'),
  thThermo:schild('TEMPERATUR'),thEnergie:schild('ENERGIE   •   kJ'),
  thGlastext:front(380,200,'#f4f4eb',[['50 ml',190,68,76],['20 °C',190,152,52]]),
  thSkala:front(202,1800,'#faf9ef',[],g=>{
    g.fillStyle='#192832';g.font='bold 54px sans-serif';g.textAlign='right';
    for(let i=0;i<=100;i++){const y=1700-i*16;g.fillRect(0,y,i%5?32:i%10?58:80,4);if(!(i%10))g.fillText(i,190,y+18);}
  })
});
const modell=(name,baue)=>MODELLE['sam'+name]={baue,blick:.3,schatten:[.4]};
const rond=(s,m,r,h,y,x=0,z=0)=>s.zyl(m,r,h,x,y,z,{n:48});
const saum=(s,m,r,y,d=.0013)=>ring(s,m,r,d,0,y,0,flach);

export function heizplatte(s){
  for(const a of seiten)for(const b of seiten)rond(s,'schwarz',.012,.013,.0065,.085*a,.067*b);
  s.kasten('thEmail',.203,.048,.182,0,.035,0).kasten('thGrund',.2,.006,.178,0,.011,0);
  rond(s,'thEdel',.088,.009,.061);
  rond(s,'anthrazit',.081,.01,.067);
  for(let i=0;i<13;i++)saum(s,'thGrund',.014+i*.005,.072,.00065);
  bild(s,'thPlatte',.076,.014,-.046,.043,.0912);
  s.zyl('anthrazit',.016,.016,.057,.035,.099,tief).zyl('thRot',.004,.003,.015,.035,.092,tief);
  for(let i=-5;i<=5;i++)s.kasten('thGrund',.001,.003,.0007,.057+.021*sin(.32*i),.035+.021*cos(.32*i),.0915,0,0,-.32*i);
  for(let i=0;i<9;i++)s.kasten('thGrund',.005,.014,.001,-.08+i*.01,.023,.0914);
}
modell('Platte',heizplatte);
export function kocher(s){
  rond(s,'thGrund',.077,.018,.009);
  drehteil(s,'thEdel',[[.064,.017],[.075,.026],[.076,.044],[.068,.15],[.061,.177],[.057,.18]],0,0,0);
  saum(s,'anthrazit',.073,.028,.004);
  rond(s,'anthrazit',.062,.009,.18);
  rond(s,'thGrund',.024,.012,.19);
  s.rohr('thGrund',[[.06,.153,0],[.093,.165,0],[.114,.144,0],[.117,.068,0],[.101,.049,0],[.069,.048,0]],.011,12);
  s.rohr('thEdel',[[-.053,.136,0],[-.077,.151,0],[-.099,.175,0]],.018,22);
  s.zyl('anthrazit',.015,.002,-.1,.176,0,{rz:.78,n:28});
  s.kasten('thTeal',.02,.105,.006,0,.092,.073,-.075).kasten('thRot',.025,.008,.016,.081,.033,0);
  for(let i=0;i<9;i++)s.kasten('thEmail',i%2?.007:.014,.001,.001,0,.051+i*.011,.079-i*.00081);
}
modell('Kocher',kocher);
export function dewar(s,art='offen',messung=false){
  const holz=art==='holz',heiz=art==='heiz';
  const m=holz?'holzhell':'thGrund';
  rond(s,m,.054,.009,.005);
  rond(s,m,.047,.07,.043);
  for(let i=0;i<8;i++){
    const a=PI*i/4;
    s.kasten(holz?'samKork':'anthrazit',.009,.063,.004,.046*sin(a),.04,.046*cos(a),0,a);
  }
  rond(s,m,.052,.009,.079);
  drehteil(s,'thEdel',[[.042,.078],[.042,.12],[.041,.123],[.035,.123],[.035,.031],[0,.031]],0,0,0);
  saum(s,'chrom',.039,.123,.0025);
  bild(s,holz?'thSchild':heiz?'thHeiz':'thIso',.051,.01,0,.055,.05);
  if(art==='offen')return;
  rond(s,'thGlas',.047,.005,.127);
  for(const a of seiten){
    rond(s,'chrom',.002,.058,.099,a*.045);
    for(let i=0;i<8;i++)ring(s,'metall',.0032,.0007,a*.045,.098+i*.0022,0,flach);
    if(heiz)for(const b of seiten){
      rond(s,'anthrazit',.005,.008,.133,b*.013,a*.014);
      rond(s,'chrom',.003,.009,.137,b*.013,a*.014);
    }
  }
  rond(s,'schwarz',.006,.013,.132,-.018,.001);
  rond(s,'thKalk',.0037,.103,.188,-.018,.001);
  if(!messung)s.kasten('thRot',.0015,.062,.001,-.018,.169,.0048);
  for(let i=0;i<27;i++)s.kasten('schwarz',i%5?.002:.004,.00045,.001,-.017,.143+i*.0035,.0049);
  rond(s,'chrom',.0016,.136,.105,.022,.005);
  rond(s,'anthrazit',.005,.025,.173,.022,.005);
  ring(s,'chrom',.019,.001,0,.037,0,flach);
}
modell('Dewar',s=>dewar(s));
modell('DewarHeiz',s=>dewar(s,'heiz'));
modell('DewarHolz',s=>dewar(s,'holz'));

// Abgeflachte Kugel mit Millimeterrohr und birnenförmige Dichteflasche mit Kapillarstopfen.
export const birne=[[0,.002],[.016,.002],[.022,.006],[.024,.016],[.022,.03],[.016,.05],[.007,.065],[.006,.079]];
export const bauch=[[0,.002],[.016,.002],[.022,.009],[.025,.019],[.024,.029],[.019,.037],[.006,.044],[.006,.055]];
export function flakon(s,dilat=false){
  const profil=dilat?bauch:birne,y=dilat?.055:.079;
  drehteil(s,'thGlas',profil,0,0,0);
  for(const [r,h] of [[.016,.002],[.006,y]])saum(s,'thRand',r,h,.0008);
  for(const a of seiten)s.rohr('thRand',profil.slice(1).map(([r,h])=>[a*r,h,0]),.00045);
  rond(s,'thKalk',.0056,.011,y+.002);
  const l=dilat?.12:.03;
  rond(s,'thGlas',.004,l,y+l/2);
  rond(s,'thRand',.0008,l,y+l/2,-.0031);
  saum(s,'thRand',.0037,y+l,.0006);
  if(dilat)bild(s,'thSkala',.0126,.1125,.0085,.117,-.002);
  else bild(s,'thGlastext',.019,.01,0,.022,.024);
}
modell('Pyknometer',s=>flakon(s));
modell('Dilatometer',s=>flakon(s,true));
export function becher(s,r=.058,h=.15){
  s.zyl('thGlas',r,h,0,h/2,0,{offen:true,n:56});
  for(const y of [.003,h])saum(s,'thRand',r,y);
  for(let i=0;i<11;i++)s.kasten('thGrund',i%2?.009:.016,.00085,.001,0,.016+i*(h-.034)/10,r);
}
export function waage(s){
  s.kasten('thGrund',.224,.013,.157,0,.007,0).kasten('thEmail',.22,.051,.157,0,.035,0);
  s.kasten('thTeal',.216,.043,.002,0,.035,.079);
  rond(s,'anthrazit',.066,.007,.062);
  rond(s,'thEdel',.071,.009,.0695);
  bild(s,'thWaage',.058,.01,.062,.046,.0805);
  s.zyl('thRot',.008,.003,.057,.028,.082,tief).zyl('anthrazit',.008,.003,.083,.028,.082,tief);
}
