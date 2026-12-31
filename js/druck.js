// Geräte des Pumpentischs. Bezugsebene der Halbkugeln ist der Dichtring.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { ring, drehteil, schrift, flaeche, bild, quer, tief, seiten } from './nachbau.js';

const PI=Math.PI;
neueMaterialien({
  emaille:{color:'#e4e0cb',roughness:.31,metalness:.18},
  diptronbraun:{color:'#504d47',roughness:.46,metalness:.26},
  diptronfront:flaeche(1080,384,'#423932',(g,b,h)=>{
    const gold='#ebdbad',text=(t,x,y,n)=>schrift(g,t,x,y,n,gold,700);
    g.strokeStyle=gold;g.lineWidth=7;g.strokeRect(29,30,b-58,h-60);
    g.fillStyle='#423932';g.fillRect(73,1,365,58);
    text('WALLACE & TIERNAN',254,33,32);
    g.lineWidth=5;g.strokeRect(98,116,590,129);g.strokeRect(747,94,229,68);
    text('DIPTRON  3',862,129,35);text('ZERO',180,286,23);
    text('UNIT      RANGE     ON/OFF',863,220,20);
    text('−1 … 0 bar      /      0 … 1,1 bar',498,290,21);
  }),
});
export function halbkugel(s,ventil){
  const bogen=(r,richtung)=>Array.from({length:25},(_,i)=>{
    const a=PI/2*(richtung?i:24-i)/24;
    return [Math.max(.0001,r*Math.cos(a)),.007+r*Math.sin(a)*.87];
  });
  drehteil(s,'emaille',[[.05,.001],[.062,.001],[.063,.004],[.062,.009],[.055,.011],...bogen(.054,true)],0,0,0,0,0,0,56);
  drehteil(s,'pumpenfuge',[...bogen(.05,false),[.05,.001]],0,0,0,0,0,0,56);
  ring(s,'schwarz',.055,.002,0,.002,0,PI/2);
  ring(s,'chrom',.062,.0014,0,.004,0,PI/2);
  s.zyl('emaille',.012,.025,0,.058,0,{n:28,r2:.016})
    .kasten('emaille',.012,.042,.022,0,.085,0)
    .zyl('emaille',.006,.095,0,.102,0,{...quer,n:24});
  if(ventil){
    s.zyl('messing',.007,.043,0,.03,-.061,{...tief,n:20})
      .zyl('messing',.011,.019,0,.03,-.054,{...tief,n:6})
      .zyl('messing',.005,.014,0,.04,-.055)
      .kasten('schwarz',.029,.006,.008,0,.049,-.055);
    for(let i=0;i<4;i++)s.zyl('messing',.008,.005,0,.03,-.073-.005*i,{...tief,n:18,r2:.006});
  }
}

// Tischkoordinaten relativ zur Platte.
export const D=.427;
export function diptron(s,y){
  s.kasten('diptronbraun',.312,.117,.273,D,y+.07,-.147)
    .kasten('alu',.32,.124,.009,D,y+.07,-.012);
  bild(s,'diptronfront',.30,.107,D,y+.07,-.007);
  for(const v of seiten){
    const x=D+v*.162;
    s.kasten('alu',.021,.132,.013,x,y+.07,-.011)
      .kasten('schwarz',.014,.092,.016,x,y+.07,.035)
      .kasten('alu',.0145,.063,.017,x,y+.07,.035);
    for(const w of seiten){
      s.zyl('schwarz',.011,.012,D+v*.127,y+.006,-.149+w*.105)
        .kasten('schwarz',.014,.013,.047,x,y+.07+w*.041,.015)
        .zyl('chrom',.0036,.003,x,y+.07+w*.056,-.004,tief)
        .zyl('chrom',.002,.003,D+v*.142,y+.07+w*.045,-.006,tief);
    }
    for(let i=0;i<11;i++)s.kasten('schwarz',.096,.001,.004,D+v*.075,y+.1285,-.233+i*.008);
  }
  for(let i=0;i<3;i++)s.kasten('schwarz',.021,.013,.015,D+.066+i*.024,y+.048,.001);
  s.zyl('schwarz',.0028,.003,D-.118,y+.045,-.006,tief);
  // Druckstutzen und Gerätekabel
  s.zyl('messing',.007,.024,D-.1,y+.041,-.292,tief)
    .rohr('schwarz',[[D+.11,y+.04,-.28],[.525,y+.019,-.325],[.413,y+.008,-.36],[.35,y-.01,-.384],[.3,.6,-.383],[.21,.43,-.375],[.04,.36,-.30],[-.209,.383,-.209]],.0036,8,7)
    .zyl('schwarz',.018,.034,-.209,.38,-.209);
}
export function messleitung(s,y,an){
  if(an){
    s.zyl('messing',.008,.02,-.358,y+.204,.062,quer)
      .rohr('schwarz',[[-.35,y+.204,.062],[-.301,y+.2,.057],[-.243,y+.082,-.022],[-.235,y+.018,-.133],[-.14,y+.006,-.228],[.054,y+.006,-.255],[.18,y+.007,-.311],[.3,y+.024,-.334],[D-.1,y+.041,-.299]],.0041,10,7);
  }else{
    const punkte=Array.from({length:65},(_,i)=>{
      const w=i*PI/10;
      return [.674+.062*Math.cos(w),y+.005+i*.00042,-.124+.097*Math.sin(w)];
    });
    s.rohr('schwarz',punkte,.004,8,3);
    for(const [x,h,z] of [punkte[0],punkte.at(-1)])s.zyl('messing',.007,.022,x,h+.002,z,tief);
  }
}

export function anzeige(g,y){
  const map=leinwand(620,130,()=>{}),c=map.image.getContext('2d');
  const feld=new THREE.Mesh(new THREE.PlaneGeometry(.159,.033),new THREE.MeshBasicMaterial({map,toneMapped:false}));
  feld.position.set(D-.041,y+.073,-.0065);g.add(feld);
  let alt;
  return wert=>{
    if(alt===wert)return;
    alt=wert;
    c.fillStyle='#1f1012';c.fillRect(0,0,620,130);
    c.fillStyle='#ff5942';c.font='bold 92px monospace';c.textBaseline='middle';c.textAlign='right';
    c.shadowBlur=10;c.shadowColor='#ff2e17';c.fillText(wert,594,70,565);
    map.needsUpdate=true;
  };
}
