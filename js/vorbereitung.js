// A315 · Geräte auf den Fotos 120616 und 120638. Gehäusemaße nach den Fachbreiten geschätzt.
// Nullpunkt jeweils unten in der Mitte, +z zur Glastür.
import { MODELLE } from './modelle.js';
import { bild,schrift,seiten,ring,quer,tief,kugel } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { neueMaterialien } from './material.js';
import { front,buchse,drehknopf } from './versuchsaufbau.js';

const {PI,sin,cos}=Math,oben=-PI/2;
const M=(id,baue,blick=.48)=>MODELLE[id]={baue,blick,schatten:[.4]};
const etikett=(t,farbe='#fcf8eb',druck='#171a20')=>front(600,104,farbe,[[t,300,52,Math.min(69,910/t.length),druck]]);
function skala(g,x,y,r,start,ende,n,schritt,wert){
  g.strokeStyle='#20202a';g.lineWidth=2;
  for(let i=0;i<=n;i++){
    const a=start+(ende-start)*i/n,u=sin(a),v=-cos(a),gross=!(i%schritt);
    g.beginPath();g.moveTo(x+r*u,y+r*v);g.lineTo(x+(r-(gross?23:10))*u,y+(r-(gross?23:10))*v);g.stroke();
    if(gross)schrift(g,wert(i),x+(r-46)*u,y+(r-46)*v,24);
  }
}
neueMaterialien({
  vorEis:{color:'#78bada'},vorNacht:{color:'#26293b'},vorGruen:{color:'#275848'},vorTesa:{color:'#e4b864'},
  vorNeva:{color:'#ebe2c6',roughness:.36},vorPetrol:{color:'#295764'},vorAlu:{color:'#a8aeb0',metalness:.45},
  vorGlas:{color:'#d8ebff',transparent:true,opacity:.22,roughness:.16,depthWrite:false},
  vorBmw:front(680,390,'#e6e5dc',[['BEWEGUNGS-MESSWANDLER',345,51,32],['s      v      a',340,158,48],
    ['LEYBOLD   337 63',338,251,22],['0       s       v       a       t',332,306,22]]),
  vorJoule:front(660,404,'#e1e3df',[['LEYBOLD',83,25,22],['W',595,62,26],['Ws',595,110,24],['U                  I                   t',262,193,23],
    ['V                  A                  ×',256,288,18],['JOULE- UND WATTMETER',472,376,20]]),
  ...Object.fromEntries([1,4].map(v=>['vorVolt'+v,front(330,330,'#efece0',[['V',165,135,36],['LEYBOLD',165,270,17]],
    g=>skala(g,165,216,198,-.82,.82,40,10,i=>i*25*v))])),
  vorHV1:etikett('1 kV'),vorHV4:etikett('4 kV'),vorMult:etikett('12 V  ~'),
  vorNetz:etikett('NETZWERK'),vorFilter:etikett('FEINSICHERUNGEN'),
  vorSynchron:front(540,550,'#f1e9d2',[['NEVA',270,230,25],['SYNCHRONMOTOR',270,335,19]],g=>skala(g,270,275,250,0,PI*2,60,5,i=>i||60)),
  vorExperiment:etikett('NEVA   •   5405'),vorPhywe:etikett('PHYWE  11030.93'),
  vorSinus:etikett('SINUS GENERATOR','#ab3024','#fff'),
  vorKraft:etikett('LEYBOLD   •   KRAFTPLATTE'),
  vorGitter:front(380,620,'#323137',[],g=>{
    g.fillStyle='#82766c';
    for(let i=0;i<380;i+=8)g.fillRect(i,0,2,620);
    for(let i=0;i<620;i+=8)g.fillRect(0,i,380,2);
  },{transparent:true,opacity:.46,depthWrite:false})
});
function schale(s,b,t,h,m='steWanne'){
  s.kasten(m,b,.005,t,0,.0025,0);
  for(const a of seiten){
    const H=a>0?h*.67:h;
    s.kasten(m,.005,h,t,a*(b-.005)/2,h/2,0).kasten(m,b,H,.005,0,H/2,a*(t-.005)/2)
      .kasten(m,.009,.006,t,a*(b-.005)/2,h,0).kasten(m,b,.006,.009,0,H,a*(t-.005)/2);
  }
}
function spule(s,m,x,y,z,r,n=4,d=.0025){
  const punkte=[];
  for(let i=0;i<=n*14;i++){
    const w=2*PI*i/14;
    punkte.push([x+r*sin(w),y+d*(i/7+.3*sin(2*w)),z+r*.84*cos(w)]);
  }
  s.rohr(m,punkte,d,6,2);
}
function banane(s,x,z,m){
  s.zyl(m,.0046,.031,x,.006,z,tief).zyl('aqMessing',.002,.016,x,.006,z+.023,tief);
}
function gummifuesse(s,x,z){
  for(const a of seiten)for(const d of seiten)s.zyl('schwarz',.009,.008,x*a,.004,z*d);
}
for(const v of [1,4])M('vorHV'+v,s=>{
  s.kasten('schwarz',.122,.13,.073,0,.065,0).kasten('anthrazit',.115,.118,.004,0,.066,.037);
  bild(s,'vorVolt'+v,.106,.108,0,.067,.0393);
  bild(s,'vorHV'+v,.044,.009,0,.061,.0395);
  s.rohr('schwarz',[[0,.049,.040],[-.046,.094,.040]],.00072,6,false)
    .zyl('bakelit',.008,.006,0,.049,.04,tief).kasten('vorGlas',.108,.109,.002,0,.067,.044);
  drehknopf(s,0,.016,.045,.007);
  for(const a of seiten)s.zyl(a>0?'rot':'schwarz',.007,.012,a*.033,.136,0).zyl('metall',.003,.001,a*.033,.142,0);
},.3);
M('vorBMW',s=>{
  gummifuesse(s,.076,.056);
  s.kasten('rot',.214,.139,.177,0,.0775,0);
  bild(s,'vorBmw',.202,.126,0,.077,.089);
  for(let i=-2;i<=2;i++)buchse(s,i===-2?'schwarz':i===2?'blau':'rot',.026*i,.029,.089);
  s.kasten('schwarz',.014,.028,.008,-.081,.102,.092).kasten('aqKiste',.009,.017,.007,-.081,.105,.097);
  drehknopf(s,.075,.078,.09,.015,'steCreme');
  for(let i=-7;i<=7;i++)s.kasten('anthrazit',.003,.001,.083,i*.009,.147,-.007);
  s.kasten('vorAlu',.068,.022,.082,.151,.011,0).zyl('metall',.005,.148,.151,.086,0);
  s.zyl('anthrazit',.012,.041,.151,.16,.012,tief);
  for(const z of [.031,.038])ring(s,'metall',.046,.002,.151,.16,z);
  for(let i=0;i<6;i++)s.kasten('anthrazit',.002,.09,.002,.151,.16,.034,0,0,i*PI/6);
  s.zyl('schwarz',.006,.013,.151,.16,.038,tief);
  s.rohr('schwarz',[[.151,.16,-.008],[.144,.075,-.033],[.13,.019,-.079],[.086,.027,-.091]],.0024);
});
M('vorAdapter',s=>{
  s.kasten('schwarz',.108,.073,.135,0,.0365,0);bild(s,'vorMult',.078,.016,0,.045,.068);
  for(const a of seiten)buchse(s,a>0?'rot':'schwarz',a*.018,.021,.068);
  for(let j=-4;j<=4;j++)s.kasten('anthrazit',.005,.002,.082,j*.01,.074,0);
  spule(s,'schwarz',0,.08,0,.046);
  s.rohr('schwarz',[[.02,.024,-.067],[.052,.066,-.08],[.045,.085,-.04],[0,.081,.039]],.003);
});
M('vorDose',s=>{
  s.kasten('hammergrau',.097,.04,.205,0,.02,0).kasten('labblech',.09,.009,.197,0,.044,0);
  s.kasten('papier',.071,.009,.071,0,.052,-.051).zyl('hellgrau',.023,.004,0,.057,-.051,{n:28});
  ring(s,'papier',.023,.003,0,.06,-.051,oben);
  for(const a of seiten){
    s.zyl('schwarz',.0029,.001,a*.0095,.06,-.051);
    for(let j=0;j<3;j++)s.zyl(j===1?'blau':'rot',.007,.018,a*.018,.057,.006+j*.027)
      .zyl('schwarz',.003,.002,a*.018,.067,.006+j*.027);
  }
  spule(s,'hellgrau',-.073,.005,-.032,.04,4,.0032);
  s.rohr('hellgrau',[[0,.022,.102],[0,.021,.123],[-.066,.018,.116],[-.103,.006,.04],[-.073,.005,0]],.003);
},.36);
M('vorLan',s=>{
  schale(s,.238,.32,.116,'vorEis');
  for(let j=0;j<5;j++){
    const m=['hellgrau','papier','blau','schwarz','hellgrau'][j],x=j%2?.02:-.02,y=.018+j*.026,z=j%2?.035:-.029;
    spule(s,m,x,y,z,.082,4,.003);
    s.rohr(m,[[x,y,z+.069],[x-.027,y+.02,.11],[x+.014,y+.033,.116]],.003);
    s.kasten('labblech',.023,.011,.013,x+.023,y+.033,.116);
    for(let k=0;k<8;k++)s.kasten('aqMessing',.008,.001,.0006,x+.03,y+.039,.112+.0011*k);
  }
  bild(s,'vorNetz',.09,.016,0,.044,.161);
});
M('vorJoulemeter',s=>{
  gummifuesse(s,.095,.08);
  s.kasten('rot',.282,.184,.236,0,.1,0);
  bild(s,'vorJoule',.264,.166,0,.10,.1185);
  s.kasten('schwarz',.168,.041,.006,.002,.156,.121).kasten('ledrotglas',.16,.031,.003,.002,.156,.125)
    .kasten('schwarz',.014,.03,.008,-.107,.155,.121);
  for(const x of [-.08,-.013,.079])drehknopf(s,x,.095,.12,.011);
  for(const x of [-.107,-.04,.053])for(const a of seiten)buchse(s,a<0?'rot':'blau',x+.014*a,.044,.119);
  for(const y of [.098,.066])s.kasten('anthrazit',.008,.017,.012,.032,y,.124);
});
M('vorTrafo',s=>{
  s.kasten('hammergrau',.152,.147,.21,0,.0735,0).kasten('anthrazit',.145,.077,.004,0,.102,.105);
  bild(s,'vorMult',.052,.011,0,.125,.1072);
  for(let j=-3;j<=3;j++)buchse(s,j===-3?'schwarz':'rot',j*.019,.081,.108);
  spule(s,'hellgrau',0,.153,0,.061);
});
M('vorBox',s=>{
  s.kasten('holz',.243,.398,.246,0,.199,0).kasten('stoff',.232,.384,.005,0,.2,.125);
  for(const [x,y,r] of [[0,.127,.095],[0,.299,.059],[-.077,.243,.023],[.077,.243,.023]]){
    s.zyl('schwarz',r,.005,x,y,.13,{...tief,n:32});
    ring(s,'anthrazit',r*.87,.004,x,y,.135);
    kugel(s,'stoff',r*.24,x,y,.124,16);
  }
  bild(s,'vorGitter',.231,.383,0,.2,.151);
  s.kasten('metall',.052,.018,.003,0,.026,.153)
    .kasten('schwarz',.046,.012,.002,0,.026,.155);
  for(let i=-1;i<=1;i++)s.kasten('alu',.003,.009,.001,.006*i,.026,.156,0,0,-.32);
  for(const a of seiten)s.kasten('stuhlholz',.009,.397,.033,a*.117,.199,.137);
},.75);

// Schrank 1 · Verbrauchsmaterial und Werkzeuge
function band(s,m,x,y,z,r=.037,b=.023,w=0){
  lage(s,[x,y,z],[0,w],q=>{
    // Offener Pappkern und ringförmiges Band
    const innen=r*.69;
    q.zyl(m,r,b,0,0,0,{...tief,n:32,offen:true});
    for(const a of seiten){
      q.zyl('karton',innen,.001,0,0,a*b/2,{...tief,n:32,offen:true});
      ring(q,m,(r+innen)/2,(r-innen)/2,0,0,a*b*.39);
    }
    for(let i=0;i<24;i++)q.kasten('steCreme',innen*.27,.001,b,innen*sin(i*PI/12),innen*cos(i*PI/12),0,0,0,-i*PI/12);
  });
}
M('vorFolie',s=>{
  s.zyl('chrom',.023,.39,0,.023,0,{...tief,n:32});
  for(const a of seiten)s.zyl('karton',.015,.004,0,.023,a*.196,tief).zyl('stoff',.012,.001,0,.023,a*.198,tief);
  for(let i=0;i<8;i++)s.zyl('metall',.0234,.001,0,.023,i*.046-.17,{...tief,n:32});
});
M('vorBand',s=>{
  schale(s,.197,.318,.083);
  for(let j=0;j<4;j++)for(const a of seiten)band(s,j%2?'vorTesa':a<0?'papier':'karton',a*.044,.048,-.113+j*.076,.04,j%2?.046:.022,.25*a);
});
function zange(s,x,y,z,m,schere){
  for(const a of seiten){
    s.rohr('metall',[[x-a*.008,y,z-.063],[x-a*.012,y,z-.042],[x,y,z],[x+a*.016,y,z+.046]],schere?.003:.005,6,false);
    if(schere)ring(s,m,.014,.003,x+a*.016,y,z+.058,oben);
    else s.rohr(m,[[x+a*.012,y,z+.032],[x+a*.017,y,z+.055],[x+a*.02,y,z+.089]],.006);
  }
  s.zyl('chrom',.005,.014,x,y,z);
}
M('vorHammer',s=>{
  schale(s,.184,.324,.078);
  s.zyl('stuhlholz',.012,.266,-.039,.021,0,tief).kasten('anthrazit',.084,.034,.032,-.039,.023,-.122);
  zange(s,.034,.047,.067,'rot',true);
  band(s,'vorTesa',.041,.046,-.06,.036,.023,.34);
  s.zyl('metall',.003,.136,-.004,.032,-.023,tief).zyl('blau',.011,.092,-.004,.032,.091,tief);
});
for(const [id,m] of [['Grau','hammergrau'],['Blau','steWanne']])M('vorFein'+id,s=>{
  s.kasten(m,.132,.029,.198,0,.0145,0).kasten('schwarz',.117,.005,.174,0,.031,0);
  for(let j=0;j<7;j++){
    const x=(j-3)*.015;
    s.zyl('metall',.002,.073,x,.039,-.042,tief).zyl('alu',.005,.078,x,.039,.033,tief)
      .zyl(j%2?'rot':'blau',.006,.009,x,.039,.076,tief);
  }
  s.kasten('vorGlas',.13,.004,.194,0,.047,0).kasten('metall',.028,.013,.005,0,.025,.1);
});
M('vorDreher',s=>{
  schale(s,.143,.27,.043,'anthrazit');
  for(let j=0;j<5;j++){
    const x=(j-2)*.026;
    s.zyl('chrom',.002+j*.00048,.142,x,.028,-.047,tief)
      .zyl(j%2?'rot':'aqKiste',.011,.085,x,.028,.067,tief).zyl('schwarz',.012,.013,x,.028,.033,tief)
      .zyl('schwarz',.009,.008,x,.028,.112,tief);
  }
});
M('vorWasser',s=>{
  s.zyl('vorGlas',.036,.14,0,.07,0,{n:28}).zyl('vorEis',.0345,.084,0,.043,0,{n:28})
    .zyl('vorGlas',.036,.033,0,.156,0,{r2:.016,n:28}).zyl('papier',.017,.02,0,.181,0,{n:24})
    .zyl('blau',.018,.016,0,.198,0,{n:24}).zyl('labblech',.0366,.04,0,.096,0,{n:28});
});
M('vorLot',s=>{
  s.zyl('metall',.031,.057,0,.033,0,{n:32});
  for(const y of [.004,.062])s.zyl('karton',.039,.007,0,y,0,{n:32});
  for(let j=0;j<14;j++)s.zyl('alu',.032,.0015,0,.01+j*.0036,0,{n:24});
  s.zyl('schwarz',.009,.001,0,.066,0);
  s.rohr('metall',[[.031,.045,0],[.041,.037,.023],[.042,.016,.06]],.001);
});
for(const [id,m] of [['Schrauben','steWanne'],['Fluegel','vorNacht'],['Sicherungen','vorEis']])M('vor'+id,s=>{
  const sicher=id==='Sicherungen',fluegel=id==='Fluegel',b=sicher?.185:.16;
  schale(s,b,.231,.05,m);
  for(let i=1;i<4;i++)s.kasten(sicher?m:fluegel?'vorNacht':'vorTesa',b-.007,.034,.004,0,.022,i*.056-.112);
  s.kasten(m,.003,.042,.22,0,.026,0);
  for(let i=0;i<8;i++)for(let j=0;j<(fluegel?2:3);j++){
    const x=(i%2-.5)*b/2+(j-(fluegel?.5:1))*.02,z=(Math.floor(i/2)-1.5)*.056;
    lage(s,[x,.025+j*.004,z],[0,Math.sin(i*3+j)*.34],q=>{
      const c=fluegel?'metall':sicher?'vorGlas':i<4?'aqMessing':'alu';
      q.zyl(c,sicher?.004:.003,.032,0,0,0,tief);
      if(sicher)for(const a of seiten)q.zyl('metall',.0046,.007,0,0,a*.013,tief);
      else q.zyl(c,.006,.005,0,0,.015,{...tief,n:6});
      if(fluegel)for(const a of seiten)q.kasten('hammergrau',.006,.013,.005,.006*a,.005,.014,0,0,-a*.66);
    });
  }
  if(sicher){
    s.kasten('vorGlas',b,.003,.23,0,.056,0);
    bild(s,'vorFilter',.129,.018,0,.02,.121);
  }
});
M('vorWerkzeug',s=>{
  s.kasten('vorGruen',.164,.129,.37,0,.0645,0);
  for(const a of seiten){
    s.kasten('vorGruen',.078,.044,.37,a*.043,.15,0).kasten('anthrazit',.005,.037,.38,a*.022,.154,0)
      .kasten('metall',.024,.029,.007,a*.045,.126,.188);
  }
  s.rohr('anthrazit',[[0,.165,-.078],[0,.203,-.063],[0,.203,.063],[0,.165,.078]],.009,8,false);
});
M('vorWerkzeugkiste',s=>{
  schale(s,.263,.403,.108);
  for(let j=-2;j<=2;j++){
    const x=j*.039;
    s.zyl('stuhlholz',.013,.11,x,.027,.12,tief).zyl('metall',.006,.21,x,.027,-.04,tief)
      .zyl('anthrazit',.007,.035,x,.027,-.162,{...tief,r2:.002});
  }
  zange(s,.073,.064,.073,'blau',false);zange(s,.013,.068,.015,'rot',false);
  s.zyl('schwarz',.016,.12,-.074,.061,.084,tief).zyl('metall',.009,.108,-.074,.061,-.03,tief)
    .zyl('aqMessing',.004,.041,-.074,.061,-.103,tief);
  spule(s,'schwarz',.04,.061,-.102,.065,3);
  for(let i=0;i<2;i++){
    const x=-.104+i*.038;
    s.zyl('stuhlholz',.003,.33,x,.093,0,tief).zyl('anthrazit',.001,.023,x,.093,-.175,{...tief,r2:.008});
    for(const a of seiten)s.kasten('rot',.003,.012,.05,x,.093+a*.005,.14);
  }
});

// Schrank 2 · Generatoren und Messwerterfassung
M('vorSinusRot',s=>{
  // Die Schalter liegen wie beim grauen S 12 oben auf der geneigten Platte.
  s.kasten('rot',.166,.067,.137,0,.034,0);
  lage(s,[0,.068,0],[-Math.PI/2+.11],q=>{
    q.kasten('rot',.166,.138,.016,0,0,0);
    bild(q,'vorSinus',.122,.017,0,.051,.0084);
    for(const x of [-.045,0,.045])drehknopf(q,x,.007,.009,.014,'steCreme');
    for(const a of seiten)buchse(q,a>0?'rot':'schwarz',.042*a,-.042,.009);
  });
});
M('vorKraftplatte',s=>{ // 30 x 30 x 7 cm nach dem Datenblatt 524 0421
  gummifuesse(s,.124,.124);
  s.kasten('cassyweiss',.3,.047,.3,0,.032,0).kasten('cassyweiss',.296,.012,.296,0,.0635,0);
  for(const a of seiten)for(const d of seiten)s.zyl('chrom',.005,.001,a*.122,.0698,d*.122);
  bild(s,'vorKraft',.15,.022,0,.032,.1508);
  s.rohr('schwarz',[[-.148,.025,-.098],[-.166,.011,-.113],[-.162,.009,.131],[-.123,.009,.172]],.003);
  spule(s,'schwarz',-.077,.009,.172,.048,3);
  s.kasten('cassyweiss',.051,.022,.03,-.018,.013,.182);
});
// Antriebe und Spannwerkzeug
M('vorNevaMotor',s=>{
  gummifuesse(s,.068,.054);
  s.kasten('vorNeva',.18,.128,.148,0,.072,0);
  bild(s,'vorExperiment',.099,.02,.026,.097,.0744);
  drehknopf(s,-.052,.085,.075,.014);
  for(const a of seiten){
    buchse(s,a===1?'rot':'schwarz',a*.019,.035,.075);
    for(const z of [-.058,.058])s.zyl('chrom',.004,.003,.075*a,.137,z);
  }
  s.zyl('alu',.032,.009,-.038,.14,0).zyl('schwarz',.02,.035,-.038,.162,0)
    .zyl('chrom',.007,.043,-.038,.2,0).zyl('metall',.003,.045,-.038,.19,0,quer);
  for(let i=0;i<6;i++)s.kasten('anthrazit',.034,.001,.003,.045,.136,-.036+i*.012);
});
M('vorSynchronmotor',(s,_,e)=>{
  s.kasten('vorNeva',.252,.31,.169,0,.155,0).kasten('anthrazit',.254,.009,.18,0,.005,0);
  bild(s,'vorSynchron',.239,.239,0,.184,.085);
  s.zyl('metall',.018,.034,0,.184,.1,tief).zyl('schwarz',.01,.011,0,.184,.121,tief);
  if(!e?.lose)s.kasten('schwarz',.006,.121,.005,.03,.225,.117,0,0,-.63);
  for(const a of seiten){
    drehknopf(s,.075*a,.034,.085,.009);
    buchse(s,a>0?'rot':'schwarz',a*.016,.035,.085);
    for(const y of [.067,.293])s.zyl('chrom',.004,.004,a*.115,y,.086,tief);
  }
},.58);
M('vorPhyweMotor',s=>{
  s.zyl('vorPetrol',.044,.151,0,.044,-.029,{...tief,n:32})
    .zyl('anthrazit',.045,.019,0,.044,.049,{...tief,n:32})
    .zyl('metall',.032,.015,0,.044,.065,tief)
    .zyl('schwarz',.018,.047,0,.044,.096,tief).zyl('chrom',.006,.032,0,.044,.135,tief);
  s.zyl('metall',.006,.109,0,.135,.006);
  for(let i=-4;i<=4;i++)s.kasten('schwarz',.003,.005,.027,i*.007,.044+Math.sqrt(.044**2-(i*.007)**2),-.077);
  s.kasten('labblech',.062,.005,.025,0,.087,-.029);
  bild(s,'vorPhywe',.059,.019,0,.09,-.029,oben);
  s.rohr('schwarz',[[0,.039,-.104],[0,.032,-.147],[.062,.021,-.11],[.065,.01,.001]],.003);
});
M('vorKlemme',s=>{
  s.kasten('metall',.017,.009,.303,-.047,.015,0)
    .kasten('hammergrau',.117,.026,.024,0,.015,-.14)
    .kasten('hammergrau',.112,.024,.021,-.002,.015,.033);
  s.zyl('metall',.005,.112,.041,.016,.004,tief)
    .zyl('rot',.013,.09,.041,.016,.105,tief)
    .zyl('anthrazit',.014,.009,.041,.016,-.053,tief)
    .zyl('schwarz',.014,.008,.041,.016,-.125,tief);
  for(let j=0;j<14;j++)s.zyl('alu',.0058,.0016,.041,.016,-.044+j*.004,tief);
});
M('vorRollenfach',s=>{
  schale(s,.255,.327,.078,'vorNacht');
  lage(s,[-.053,.009,.009],[0,.02],q=>MODELLE.vorKlemme.baue(q));
  // Nutrolle nach Hoffmann, PHYWE 02860.00, mit zwei schwarzen Wangen
  s.zyl('anthrazit',.031,.028,.058,.033,-.074,{n:28});
  for(const y of [.019,.048])s.zyl('schwarz',.049,.005,.058,y,-.074,{n:36});
  s.zyl('hammergrau',.021,.038,.058,.071,-.074)
    .zyl('schwarz',.01,.003,.058,.091,-.074)
    .zyl('metall',.003,.069,.058,.071,-.074,quer)
    .zyl('schwarz',.009,.022,.092,.071,-.074,quer);
  lage(s,[.052,.042,.08],[0,PI/2],q=>MODELLE.schraubzwingen.baue(q));
});
M('vorRest',s=>{
  for(let j=0;j<3;j++)lage(s,[0,j*.042,-j*.012],[],q=>schale(q,.09,.18,.043,'rot'));
});
M('vorMotorwanne',s=>schale(s,.355,.374,.103,'hammergrau'));
