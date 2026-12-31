// Motor, Schiebewiderstand und Vergleichston auf dem hinteren Tisch.
// Der Antrieb hängt mit der Welle nach unten am Stativ.
import { bild, quer, tief, ring, seiten } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { neueMaterialien } from './material.js';
import { front } from './versuchsaufbau.js';
import { dreifuss, kabelbogen } from './schranklabor.js';
import { baueArt } from './moebel.js';
import { bildschirm } from './lichtbank.js';
import { verbindung } from './laborplatz.js';

const {PI,cos,sin}=Math;
neueMaterialien({
  rotormotor:{color:'#194969',metalness:.25,roughness:.48},
  rotorschild:front(480,130,'#e1ddc8',[['LEYBOLD',240,39,41],['476 40     27 000 min⁻¹',240,95,26]]),
  gabelton:front(256,96,'#191919',[['a¹  440',128,48,57,'white']]),
  lochblech:front(960,252,'#989b9b',[],g=>{
    g.fillStyle='#24282c';
    for(let i=0;i<9;i++)for(let j=0;j<35;j++){
      g.beginPath();g.arc(15+j*27+13*(i%2),18+i*27,8.5,0,2*PI);g.fill();
    }
  }),
  massband:front(512,90,'#fffefa',[],g=>{
    for(let i=0;i<100;i++){g.fillRect(6+5*i,0,1.7,i%10?i%5?16:30:45);
      if(!(i%10)){g.font='23px sans-serif';g.fillText(i/10,8+5*i,70);}}
  })
});
function antrieb(s){
  lage(s,[.074,0,-.045],[],s=>dreifuss(s,.535));
  s.kasten('labguss',.09,.025,.036,.038,.29,-.026,0,.545)
    .zyl('schwarz',.012,.03,.105,.29,-.045,quer)
    .zyl('chrom',.006,.032,0,.23,0)
    .zyl('lgelox',.027,.023,0,.25,0)
    .zyl('rotormotor',.038,.193,0,.353,0,{n:48})
    .zyl('labguss',.041,.014,0,.274,0,{n:48})
    .zyl('labpapier',.0385,.026,0,.35,0,{n:48})
    .kasten('schwarz',.03,.035,.01,0,.31,.037)
    .kasten('labguss',.019,.02,.004,0,.31,.043)
    .zyl('schwarz',.007,.042,0,.467,0);
  bild(s,'rotorschild',.055,.024,0,.35,.039);
  for(let i=0;i<25;i++){
    const a=2*PI*i/25;
    s.kasten('schwarz',.004,.021,.002,sin(a)*.0375,.419,cos(a)*.0375,0,a);
  }
  for(let i=-3;i<=3;i++)s.kasten('schwarz',.043,.001,.004,0,.45,i*.007);
}
function stimmgabel(s){
  s.kasten('klotz',.184,.047,.107,0,.024,0).kasten('labkasten',.002,.036,.095,.092,.024,0)
    .zyl('klotz',.015,.026,0,.058,0).zyl('metall',.004,.025,0,.082,0);
  ring(s,'metall',.015,.004,0,.105,0,0,0,PI,PI);
  for(const v of seiten)s.kasten('metall',.007,.117,.009,v*.015,.162,0);
  bild(s,'gabelton',.033,.013,-.064,.0473,.036,-PI/2);
  s.zyl('klotz',.009,.073,.116,.01,.004,tief).zyl('chrom',.002,.083,.116,.01,-.064,tief)
    .zyl('schwarz',.015,.017,.116,.015,-.106,quer);
}
export function motorplatz(W,T,{D}){
  W.gruppe(antrieb,D[0],0,D[2]);
  T.rotor=W.gruppe(s=>{
    s.zyl('schwarz',.006,.017,0,0,0);
    for(const v of seiten)s.kasten('labglas',.01,.01,.002,0,0,v*.006);
  },...D);
  W.gruppe(stimmgabel,-.082,0,-.086);
  W.gruppe(s=>{
    s.kasten('labalu',.345,.101,.092,-.356,.057,.127)
      .kasten('labguss',.357,.009,.1,-.356,.006,.127)
      .kasten('schwarz',.329,.002,.009,-.356,.108,.127)
      .kasten('labpapier',.12,.05,.077,-.403,.026,-.111);
    bild(s,'lochblech',.33,.088,-.356,.057,.1731);
    bild(s,'lochblech',.33,.088,-.356,.057,.0809,0,PI);
    for(const v of seiten){
      s.zyl(v>0?'labrot':'schwarz',.007,.027,-.17,.064,.127+.023*v,quer)
        .zyl(v>0?'blau':'labrot',.007,.022,-.41+.028*v,.06,-.111);
    }
  });
  T.schieber=W.gruppe(s=>s.kasten('labpapier',.033,.02,.103,0,0,0),-.35,.117,.127);
  kabelbogen(W,'#18181a',.0036)([.17,.484,.22],[.21,.544,.165],[.241,.407,.105],[.304,.019,-.129],[.066,.006,-.177],[-.068,.007,.084],[-.186,.01,.015],[-.302,.008,-.118],[-.39,.062,-.11]);
  kabelbogen(W,'#a2271c')([-.157,.064,.15],[-.12,.033,.146],[-.127,.007,.035],[-.288,.005,-.05],[-.418,.007,-.06],[-.438,.07,-.111]);
  kabelbogen(W,'#272728')([-.157,.064,.104],[-.111,.012,.068],[-.322,.008,.003],[-.489,.021,-.085],[-.382,.07,-.111]);
}

function bandmass(s){
  s.zyl('labpapier',.077,.026,0,.014,0,{n:48});
  for(let i=0;i<7;i++)ring(s,'labguss',.039+.005*i,.00045,0,.027,0,PI/2);
  for(const v of seiten){
    s.kasten('labrot',.017,.03,.057,v*.046,.016,.083)
      .kasten('labpapier',.18,.004,.026,.004,.004+(v+1)*.003,-.117);
  }
  s.kasten('labrot',.104,.03,.018,0,.016,.106).kasten('labrot',.17,.01,.026,0,.033,0)
    .kasten('labrot',.037,.01,.158,0,.033,0).zyl('labpapier',.023,.012,0,.042,0)
    .kasten('chrom',.066,.006,.01,.028,.052,0).zyl('chrom',.005,.023,.056,.063,0);
  bild(s,'massband',.18,.027,.004,.0125,-.117,-PI/2);
}
export function laserplatz(W,T,p,tex){
  if(p.gerade)return direkterLaser(W,T,p,tex);
  const {h,L,U,F,E,laser,teiler,schirm,winkel}=p;
  W.gruppe(s=>baueArt(s,{b:1.35,t:.75},'A316',null,'rolltisch'),E[0]-.19,-.75,U[2]+.275);
  W.teil('lablinse',L[0],0,L[2]).rotation.y=PI/2;
  W.teil('labfern',E[0],0,E[2]);
  const quelle=W.teil('lablaser',laser[0]+.124*cos(winkel),0,laser[2]+.124*sin(winkel));
  quelle.rotation.y=PI-winkel;
  W.gruppe(s=>{
    dreifuss(s,h-.043);
    s.kasten('lglinse',.004,.092,.095,0,h,0,0,PI/4-winkel/2);
    for(const v of seiten)s.kasten('lgelox',.007,.005,.096,0,h+v*.046,0,0,PI/4-winkel/2);
  },teiler[0],0,teiler[2]);
  W.gruppe(s=>{
    dreifuss(s,.105);
    s.kasten('labpapier',.255,.239,.008,0,h,.005);
  },schirm[0],0,schirm[2]);
  W.gruppe(bandmass,E[0]-.54,0,E[2]+.394);
  // Ein schmaler Streifen auf dem Schirm deckt die 10-mm-Messskala ab.
  const px=1/27500; // 27,5 Bildpunkte pro mm, Nullpunkt bei x = 29
  bildschirm(W,340*px,115*px,schirm[0]-141*px,h-11.5*px,schirm[2],tex,PI);
  W.gruppe(s=>{
    const H=h+.75;
    dreifuss(s,H-.06);
    s.kasten('lgelox',.43,.144,.012,0,H,-.007).kasten('labglas',.414,.129,.003,0,H,-.001);
  },(U[0]+F[0])/2,-.75,(U[2]+F[2])/2).rotation.y=PI/4;
  kabelbogen(W,'#17171b',.003)([laser[0]+.24,h,laser[2]+.006],[laser[0]+.32,.151,laser[2]+.037],[laser[0]+.404,.014,laser[2]],[laser[0]+.38,.006,E[2]],[laser[0]+.38,-.025,E[2]-.141],[laser[0]+.38,-.739,E[2]-.167]);
  T.laserweg=[[laser[0]+.38,-.7,E[2]-.166],[laser[0]+.38,-.748,E[2]-.18]];
  T.strahlen=[[laser,teiler],[teiler,F],[F,p.D],[p.D,L],[L,U],[U,E]].map(([a,b])=>{
    const strahl=verbindung(W,'#ff3142',.003);
    return an=>strahl(a,b,an);
  });
  T.aus=verbindung(W,'#ff2839',.001);
  T.spot=W.punkt(.004,'#ff2411',...schirm);
}

// Blick von der Tafel zum Rotor. Der Laser läuft seitlich an der Linse
// vorbei. Das vom Rotor zurückgeworfene Licht passiert sie zweimal.
function direkterLaser(W,T,p,tex){
  const {h,L,D,E,laser,teiler,schirm,winkel}=p;
  W.gruppe(s=>baueArt(s,{b:1.28,t:.79},'A316',null,'rolltisch'),-.11,-.75,E[2]+.06);
  W.teil('lablinse',L[0],0,L[2]).rotation.y=PI/2;
  W.teil('labfern',E[0],0,E[2]).rotation.y=PI/2;
  W.teil('lablaser',laser[0]-.124*sin(winkel),0,laser[2]-.124*cos(winkel)).rotation.y=winkel-PI/2;
  W.gruppe(s=>{
    dreifuss(s,h-.043);
    s.kasten('lglinse',.004,.095,.102,0,h,0,0,PI/4+winkel/2);
    for(const a of seiten)s.kasten('lgelox',.008,.005,.102,0,h+a*.047,0,0,PI/4+winkel/2);
  },teiler[0],0,teiler[2]);
  W.gruppe(s=>{
    dreifuss(s,.105);
    s.kasten('labpapier',.008,.26,.243,-.005,h,0);
  },schirm[0],0,schirm[2]);
  W.gruppe(bandmass,.39,0,E[2]+.219);
  const px=1/27500;
  bildschirm(W,340*px,115*px,schirm[0],h-11.5*px,schirm[2]-141*px,tex,PI/2);
  kabelbogen(W,'#18181a',.003)([laser[0]-.012,h,laser[2]-.24],[-.045,.04,laser[2]-.28],[.12,.012,E[2]-.23],[.22,.005,E[2]-.355],[.23,-.06,E[2]-.387],[.23,-.742,E[2]-.392]);
  T.laserweg=[[.23,-.7,E[2]-.391],[.23,-.748,E[2]-.405]];
  T.strahlen=[[laser,teiler],[teiler,D],[D,L],[L,E]].map(([a,b])=>{
    const f=verbindung(W,'#ff3142',.0028);return an=>f(a,b,an);
  });
  T.aus=verbindung(W,'#ff2839',.001);
  T.spot=W.punkt(.004,'#ff2411',...schirm);
}
