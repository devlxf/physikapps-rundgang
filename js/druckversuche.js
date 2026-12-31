// Versuche zu Luftdruck, Dampf und Quecksilber mit den Geräten aus Schrank 2 in A313 (Anleitungen im Ordner 017).
import * as THREE from 'three';
import { werte,anzeige } from './laborplatz.js';
import { knopf,tasten } from './messgeraete.js';
import { kugel,ring,bild,seiten,reihe,tief,quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { zahl as n,klemm,weich,front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { becher,waage,heizplatte } from './waermegeraete.js';
import { luftkugel,stabthermometer,siedekolben,SIEDE,vakuskop,hgsammler,deckel } from './druckgeraete.js';
import { glasrohr } from './kistenbau.js';
import { DRUCK,P0,KUGEL,kugelmasse,BAEDER,THERMO,angleich,ablesung,FLUESSIG,dampf,saeule,vakuanzeige,HG } from './sammlungsauftraege.js';
import { Sammlungsplatz,regler,wahl,um } from './sammlungsplatz.js';

const {PI,sin,cos,sqrt,exp,min,max,abs}=Math,flach=PI/2;
neueMaterialien({
  dvMano:front(300,300,'#fdfdf8',[['bar',150,205,28,'#23272b',500]],g=>{g.strokeStyle='#23272b';for(let i=0;i<=40;i++){const a=PI*.75+i*PI*1.5/40;g.lineWidth=i%10?2:5;g.beginPath();g.moveTo(150+cos(a)*132,150+sin(a)*132);g.lineTo(150+cos(a)*(i%10?120:108),150+sin(a)*(i%10?120:108));g.stroke();if(i%10===0){g.font='bold 30px Arial';g.textAlign='center';g.fillStyle='#23272b';g.fillText(i/10,150+cos(a)*84,160+sin(a)*84);}}}),
  dvMeter:front(110,2400,'#f7e9bd',[],g=>{g.fillStyle='#2b2118';g.font='bold 30px Arial';g.textAlign='right';for(let i=0;i<=160;i++){const y=2385-i*14.8;g.fillRect(0,y,i%2?14:i%10?24:40,2.4);if(i%10===0)g.fillText(i/2*10,104,y+(i?10:0));}}),
  dvHg:{color:'#6b7178',roughness:.22,metalness:.55},dvEis:{color:'#e8f6ff',transparent:true,opacity:.72,roughness:.15},dvSchnee:{color:'#fbfdff',roughness:.9},dvNebel:{color:'#f2f8fb',transparent:true,opacity:.28,depthWrite:false},
  dvSchale:{color:'#eef0ee',roughness:.35},dvGummi:{color:'#8a4a34',roughness:.7}
});
const stange=(s,x,z,h,r=.0065)=>s.zyl('chrom',r,h,x,h/2+.01,z,{n:18});
const klammer=(s,x,y,z,bis)=>{s.kasten('hellgrau',.024,.024,.024,x,y,z).zyl('schwarz',.006,.022,x,y,z+.02,{...tief,n:12}).kasten('chrom',abs(bis-x),.007,.007,(x+bis)/2,y,z);};
// Holzmaßstab, Nullpunkt bei y
const massstab=(s,x,y,z,h=.81)=>{s.kasten('kbKoffer',.034,h,.006,x,y+h/2-.005,z);bild(s,'dvMeter',.034,h,x,y+h/2-.005,z+.0032);};

const luftgewicht={
  strom:true,blick:[.02,.15,.02,1.14,.56,-.14,.42],detail:[-.12,.1,.04,.42,.28,-.14,.3,.09],blicke:['Aufbau','Waage'],
  wissen:'Die Kugel fasst genau einen Liter. Die Waage zeigt die Kugel ohne den Auftrieb der verdrängten Luft an, deshalb zählt nur die zusätzliche oder fehlende Luft. Die Membranpumpe kommt im Modell bis etwa 12 hPa.',
  start:{p:P0,T:20,schlauch:0,pumpe:false,hub:0,offen:true},
  felder:(p,z)=>[
    wahl(p,'Schlauch','schlauch',['abgenommen','Vakuumpumpe','Luftpumpe'],i=>{z.pumpe=false;if(i)z.offen=false;}),
    tasten(knopf(()=>z.pumpe?'Pumpe aus':'Pumpe ein',()=>{z.pumpe=!z.pumpe;},true,()=>z.schlauch!==1),knopf('Ein Hub',()=>{if(z.p>=KUGEL.voll-5)p.melde('Genug. Mehr als 3 bar Überdruck sind für die Kugel nicht erlaubt.');else{z.p=min(KUGEL.voll,z.p+KUGEL.hub);z.hub=1;}},false,()=>z.schlauch!==2),
      knopf('Ventil öffnen',()=>{z.p=P0;z.offen=true;},false,()=>z.schlauch>0)),
    regler(p,'Raumtemperatur','T',10,35,1,'°C',0,T=>{if(!z.offen)z.p*=(273.15+T)/(273.15+z.alt);z.alt=T;}),
    werte(['Manometer',()=>z.schlauch?n(z.p)+' hPa':'nicht angeschlossen'],['Waage',()=>z.schlauch?'Kugel liegt daneben':n(kugelmasse(z.p,z.T),2)+' g'])
  ],
  gesperrt:z=>z.schlauch>0,
  takt(z,dt){z.alt??=z.T;if(z.pumpe)z.p=KUGEL.rest+(z.p-KUGEL.rest)*exp(-dt/2.4);z.hub=max(0,z.hub-dt*2.2);},
  zeile:z=>[n(z.p),z.T,n(kugelmasse(z.p,z.T),2)],
  bau(A,p){
    const wx=-.22,wz=.03,kx=.03,kz=.12,mx=.17;
    A.gruppe(waage,wx,0,wz);const lcd=A.screen(wx-.04,.035,wz+.081,.104,.029);
    const k=A.gruppe(s=>{ring(s,'kbKork',.034,.008,0,.008,0,flach);luftkugel(s,.006);});
    A.teil('membranpumpe',.36,0,-.09);A.leiste([.36,-.15,.05]);
    // Manometer auf Fuß, dahinter gehen die Schläuche zu den Pumpen
    A.gruppe(s=>{s.zyl('schwarz',.03,.008,mx,.004,.1,{n:30}).zyl('chrom',.004,.07,mx,.04,.1,{n:12}).zyl('messing',.036,.022,mx,.105,.1,{...tief,n:40}).zyl('messing',.006,.012,mx-.04,.105,.1,{...quer,n:14}).zyl('messing',.006,.012,mx+.04,.105,.1,{...quer,n:14});bild(s,'dvMano',.064,.064,mx,.105,.1115);});
    const nadel=A.dreh(s=>s.kasten('rot',.0018,.026,.0006,0,.013,0),mx,.105,.1125);
    const zuKugel=A.gruppe(s=>s.rohr('anthrazit',[[kx,.165,kz],[kx+.01,.19,kz],[kx+.06,.17,kz-.01],[mx-.045,.105,.1]],.0055,10));
    const zuVakuum=A.gruppe(s=>s.rohr('anthrazit',[[mx+.045,.105,.1],[mx+.08,.08,.07],[.23,.08,-.04],[.232,.115,-.085]],.0055,10));
    const zuPumpe=A.gruppe(s=>s.rohr('anthrazit',[[mx+.045,.105,.1],[mx+.12,.05,.13],[.38,.012,.17],[.45,.03,.17]],.0045,10));
    A.gruppe(s=>{s.kasten('schwarz',.11,.012,.05,.48,.006,.15).kasten('schwarz',.05,.012,.13,.48,.007,.15).zyl('blau',.017,.3,.48,.16,.15,{n:26}).zyl('chrom',.019,.014,.48,.31,.15,{n:26});});
    const griff=A.gruppe(s=>s.zyl('chrom',.005,.29,0,-.145,0,{n:12}).zyl('schwarz',.011,.17,0,.004,0,{...quer,n:18}),.48,.62,.15);
    A.zieh([.2,.09,.08],[0,0,0],'Kolben nach unten drücken',{entlang:[0,1,0],zieh(){},wenn:()=>p.z.schlauch===2},griff,()=>p.V.felder(p,p.z)[1].liste[1].tun());
    A.zieh([.14,.17,.14],[0,.08,0],'Kugel auf die Waage legen oder an den Schlauch nehmen',{entlang:[1,0,0],zieh(){}},k,()=>{const z=p.z;z.pumpe=false;z.schlauch=z.schlauch?0:1;if(z.schlauch)z.offen=false;});
    let w=1;
    A.zeige=(z,dt)=>{
      const ziel=z.schlauch?0:1;w+=klemm(ziel-w,-dt*2.4,dt*2.4);if(!dt)w=ziel;const e=weich(w);
      k.position.set(kx+(wx-kx)*e,.074*e+.12*sin(PI*e),kz+(wz-kz)*e);const da=z.schlauch>0&&w<.02;
      zuKugel.visible=da;zuVakuum.visible=z.schlauch!==2;zuPumpe.visible=z.schlauch===2;
      nadel(PI*.75-(da?z.p:P0)/1000*PI*1.5/4);lcd(w>.98?n(kugelmasse(z.p,z.T),2):'0,00');griff.position.y=.62-.24*sin(PI*z.hub);
    };
  }
};
const skala=[['drSkala150','dvHg'],['drSkala160','drAlkohol'],['drSkalaTief','drAlkohol']];
// Höhe der Flüssigkeitssäule am Thermometer der Länge l, passend zur gedruckten Skala
const faden=(l,von,bis,T)=>.044+.78*l*(.02+.96*klemm((T-von)/(bis-von),-.03,1.02));
const thermovergleich={
  blick:[0,.25,0,.95,.54,-.12,.16],detail:[0,.24,0,.3,.36,0,.05,.05],blicke:['Aufbau','Skalen'],
  wissen:'Quecksilber leitet Wärme gut, das große Alkoholthermometer ist träge. Angenommen sind Zeitkonstanten von 4, 13 und 8 Sekunden.',
  start:{bad:0,tief:false,T:[20,20,20],t:0},
  felder:(p,z)=>[
    wahl(p,'Bad','bad',BAEDER.map(b=>b[0]),()=>{z.tief=false;z.t=0;}),
    tasten(knopf(()=>z.tief?'Herausnehmen':'Eintauchen',()=>thermovergleich.tauche(z,p),true)),
    werte(['Zeit im Bad',()=>z.tief?n(z.t,0)+' s':'–'],...THERMO.map((t,i)=>[t.n,()=>ablesung(t,z.T[i])||n(z.T[i],0)+' °C']))
  ],
  tauche(z,p){z.tief=!z.tief;z.t=0;if(z.tief&&BAEDER[z.bad][1]>30)p.melde('Das Tieftemperatur-Thermometer reicht nur bis 30 °C. In einem heißen Bad könnte es platzen.');},
  takt(z,dt){z.t+=dt;const b=z.tief?BAEDER[z.bad][1]:20;z.T=z.T.map((T,i)=>angleich(T,b,dt,z.tief?THERMO[i].tau:THERMO[i].tau*1.6));},
  zeile:z=>[BAEDER[z.bad][0],z.tief?n(z.t):'–',...z.T.map((T,i)=>ablesung(THERMO[i],T)?.replace('der Skala','Skala')||n(T))],
  bau(A,p){
    const l=.34;A.gruppe(s=>{s.kasten('hellgrau',.2,.014,.14,-.0,.007,-.05);stange(s,0,-.105,.6);});
    const bad=A.gruppe(s=>becher(s,.082,.15),0,.014,0),wasser=A.gruppe(s=>s.zyl('thBad',.0805,.115,0,.0605,0,{n:48}),0,.014,0);
    const eis=A.gruppe(s=>{for(const i of reihe(11)){const a=i*2.4,r=.066*sqrt((i+.5)/11);s.kasten('dvEis',.024,.022,.024,r*cos(a),.115+.006*sin(i*5),r*sin(a),i,.7*i,.4*i);}},0,.014,0);
    const trocken=A.gruppe(s=>{for(const i of reihe(12)){const a=i*2.4,r=.064*sqrt((i+.5)/12);s.zyl('dvSchnee',.008,.022,r*cos(a),.02+.006*(i%3),r*sin(a),{rx:i,rz:i*.7,n:12});}},0,.014,0);
    const nebel=reihe(9).map(()=>A.gruppe(s=>kugel(s,'dvNebel',.018,0,0,0,12)));
    const halter=A.gruppe(s=>{s.kasten('kbKoffer',.19,.016,.03,0,.29,-.014).kasten('chrom',.008,.01,.09,0,.29,-.06).kasten('hellgrau',.024,.026,.024,0,.29,-.105);});
    const th=skala.map(([k,m],i)=>{const g=A.gruppe(s=>stabthermometer(s,l,m,k,.0075),(i-1)*.052,0,0,halter),q=A.saeule(m,.0019,0,.016,0,g);return T=>q(faden(l,THERMO[i].min,THERMO[i].max,T));});
    A.zieh([.2,.4,.06],[0,.18,.0],'Thermometer eintauchen oder herausnehmen',{entlang:[0,1,0],zieh(){}},halter,()=>thermovergleich.tauche(p.z,p));
    let h=.2;
    A.zeige=(z,dt)=>{
      const b=z.bad,luft=b===1;h+=klemm((z.tief?.035:.2)-h,-dt*.35,dt*.35);if(!dt)h=z.tief?.035:.2;halter.position.y=h;
      bad.visible=!luft;wasser.visible=!luft;eis.visible=b===0||b===4;trocken.visible=b===5;z.T.forEach((T,i)=>th[i](i===0?max(T,-13):T));
      nebel.forEach((q,i)=>{const heiss=b===3,kalt=b===5;q.visible=heiss||kalt;const t=(p.zeit*(heiss?.35:.22)+i/9)%1,a=i*2.4;q.position.set(cos(a)*(.03+(kalt?.11*t:.03*t)),heiss?.15+.2*t:.17+.03*sin(PI*t)-.13*t*t,sin(a)*(.03+(kalt?.11*t:.03*t)));q.scale.setScalar(.5+1.1*t);});
    };
  }
};
const siedeversuch={
  strom:true,blick:[-.06,.5,0,1.1,1.08,-.1,.08,.3],details:[[0,.42,0,.4,.84,0,.03,.04],[-.2,.18,0,.3,.34,0,.1,.09]],blicke:['Aufbau','Steigrohr','Kolben'],
  wissen:'Der Luftdruck ist 1013 hPa, also 760 mm Quecksilbersäule. Bleibt Luft im Kolben zurück, steigt die Säule weniger hoch. Das Abkühlen läuft hier etwa fünfzehnmal so schnell wie in Wirklichkeit. Quecksilber ist giftig: Der echte Versuch gehört über eine Auffangwanne und nur in die Hand der Lehrkraft.',
  start:{T:20,heiz:false,luft:1,tauch:false,h:0},
  felder:(p,z)=>[
    tasten(um(p,'heiz','Heizung ein','Heizung aus',null,true),knopf(()=>z.tauch?'Wanne wegnehmen':'Rohrende eintauchen',()=>siedeversuch.tauche(z,p))),
    werte(['Thermometer',()=>n(z.T,1)+' °C'],['Quecksilbersäule',()=>z.tauch?n(z.h)+' mm':'–'],['Am Rohrende',()=>z.tauch?z.heiz&&z.T>99?'Dampfblasen':'dicht':z.T<99?'offen, Luft':z.luft>.03?'Luft und Dampf':'nur noch Dampf'])
  ],
  tauche(z,p){if(z.tauch&&z.h>5){p.melde('Erst wieder bis zum Sieden heizen. Sonst reißt die Säule ab und Luft schießt in den Kolben.');return;}z.tauch=!z.tauch;},
  takt(z,dt){
    if(z.heiz){z.T=min(100,z.T+dt*7);if(z.T>=100)z.luft*=exp(-dt/3);}else z.T=20+(z.T-20)*exp(-dt/26);
    if(!z.tauch&&z.T<99.6)z.luft=min(1,z.luft+dt*.5);
    const ziel=z.tauch?saeule(z.T,z.luft<.004?0:z.luft):0;z.h+=(ziel-z.h)*min(1,dt*4);
  },
  gesperrt:z=>!z.tauch,
  zeile:z=>[n(z.T,1),n(z.h),n(760-z.h)],
  bau(A,p){
    const kx=-.2,rx=.02,z0=-.02,y0=.055;
    A.gruppe(heizplatte,kx,0,z0);A.leiste([kx+.02,z0-.09]);
    A.gruppe(s=>{siedekolben(s,.076);s.dazu('thBad',new THREE.SphereGeometry(SIEDE.r*.95,30,14,0,2*PI,PI*.47,PI*.53),0,.076+SIEDE.r,0).zyl('thBad',SIEDE.r*.945,.0008,0,.076+SIEDE.r*1.085,0,{n:34});},kx,0,z0);
    A.gruppe(s=>{s.kasten('hellgrau',.24,.018,.1,-.36,.009,z0-.02).zyl('chrom',.007,1,-.36,.51,z0-.02,{n:18});klammer(s,-.36,.2,z0-.02,kx-.018);klammer(s,-.36,.84,z0-.02,kx);});
    A.gruppe(s=>glasrohr(s,[[kx+.01,.2,z0],[kx+.01,.5,z0],[kx+.01,.86,z0],[kx+.03,.905,z0],[-.09,.925,z0],[rx-.03,.905,z0],[rx,.86,z0],[rx,.5,z0],[rx,.043,z0]],.0042,10));
    const T1=A.gruppe(s=>stabthermometer(s,.24,'drAlkohol','drSkala150',.0048),kx-.012,.125,z0+.004),f=A.saeule('drAlkohol',.0014,0,.016,0,T1);
    const wanne=A.gruppe(s=>{s.kasten('kbKoffer',.1,.028,.09,0,.014,0).zyl('thGlas',.04,.04,0,.049,0,{n:40,offen:true,r2:.046}).zyl('thRand',.04,.002,0,.029,0,{n:36}).zyl('dvHg',.0405,.024,0,.043,0,{n:40});});
    const saul=A.saeule('dvHg',.0043,rx,y0,z0),mass=A.gruppe(s=>massstab(s,rx+.046,y0,z0-.012));
    const dampfw=reihe(8).map(()=>A.gruppe(s=>kugel(s,'dvNebel',.012,0,0,0,10))),blasen=reihe(10).map(()=>A.gruppe(s=>kugel(s,'thRand',.0032,0,0,0,8)));
    A.klick([.13,.1,.12],[0,.05,0],()=>p.z.tauch?'Wanne wegnehmen':'Wanne unter das Rohrende schieben',()=>siedeversuch.tauche(p.z,p),null,wanne);
    let w=0;
    A.zeige=(z,dt)=>{
      w+=klemm(+z.tauch-w,-dt*2,dt*2);if(!dt)w=+z.tauch;const e=weich(w);wanne.position.set(rx+.13*(1-e),0,z0+.12*(1-e));
      saul(z.tauch&&w>.99?z.h/1000:0);f(faden(.24,-10,150,z.T));const siedet=z.heiz&&z.T>99.5;
      dampfw.forEach((q,i)=>{q.visible=siedet&&!z.tauch;const t=(p.zeit*.7+i/8)%1;q.position.set(rx+.012*sin(i*3+t*4),.04-.02*sin(PI*min(1,t*2))+.12*t*t,z0+.03*t);q.scale.setScalar(.4+1.5*t);});
      blasen.forEach((q,i)=>{q.visible=z.heiz&&z.T>85;const t=(p.zeit*(1.2+.2*(i%3))+i*.137)%1,a=i*2.4,r=.026*sqrt((i+.5)/10);q.position.set(kx+r*cos(a),.082+.036*t,z0+r*sin(a));});
    };
  }
};
const dampfversuch={
  strom:true,blick:[.09,.62,0,1.15,1.34,-.14,.06,.3],details:[[0,.74,0,.36,.34,0,.02,.04],[0,1.05,0,.4,.3,0,.12,.08]],blicke:['Aufbau','Säulen','Hähne'],
  wissen:'Bei vollständig ausgepumptem Rohr steht das Quecksilber 760 mm hoch. Die Dampfdrücke stammen aus der Antoine-Gleichung. Tetrachlorkohlenstoff ist giftig und steht nur noch in der alten Anleitung. In der Schule ist er verboten.',
  start:{T:20,pumpe:false,vak:0,fl:[0,2],ein:false,d:[0,0]},
  felder:(p,z)=>[
    tasten(knopf(()=>z.pumpe?'Pumpe aus':'Evakuieren',()=>{if(z.ein)p.melde('In den Rohren ist schon Flüssigkeit. Beginne neu.');else z.pumpe=!z.pumpe;},true,()=>z.ein),
      knopf('Flüssigkeit einlassen',()=>{if(z.vak<.998)p.melde('Pumpe die Rohre erst leer, bis das Quecksilber nicht mehr steigt.');else{z.ein=true;z.pumpe=false;}},false,()=>z.ein),knopf('Neu beginnen',()=>{Object.assign(z,{pumpe:false,vak:0,ein:false,d:[0,0]});})),
    ...[0,1].map(j=>({art:'wahl',name:'Rohr '+(j+2),werte:FLUESSIG,lies:()=>z.fl[j],stelle:i=>{if(z.ein)p.melde('Beginne neu, um eine andere Flüssigkeit einzufüllen.');else z.fl[j]=i;}})),
    regler(p,'Raumtemperatur','T',10,35,1,'°C'),
    werte(...[0,1,2].map(i=>['Säule in Rohr '+(i+1),()=>n(dampfversuch.hoehe(z,i))+' mm']))
  ],
  hoehe:(z,i)=>760*z.vak-(i?z.d[i-1]:0),
  takt(z,dt){if(z.pumpe)z.vak=1-(1-z.vak)*exp(-dt/1.3);if(z.vak>.9995)z.vak=1;z.d=z.d.map((d,j)=>d+((z.ein?dampf(z.T,z.fl[j]):0)-d)*min(1,dt*.8));},
  gesperrt:z=>z.vak<.998,
  zeile:z=>[z.T,...[0,1,2].map(i=>n(dampfversuch.hoehe(z,i)))],
  bau(A){
    const y0=.036,X=[-.06,0,.06],zz=-.03;
    A.gruppe(s=>{
      s.kasten('hellgrau',.2,.02,.04,.03,.01,zz-.09).zyl('chrom',.008,1.18,.105,.6,zz-.065,{n:20}).kasten('hellgrau',.05,.02,.12,.105,.01,zz-.06);
      for(const y of [.16,.985])s.kasten('hellgrau',.21,.02,.008,.015,y,zz-.03).kasten('hellgrau',.022,.03,.04,.105,y,zz-.055);
      s.kasten('schwarz',.19,.004,.05,0,.022,zz);for(const a of seiten)s.kasten('schwarz',.19,.03,.003,0,.037,zz+a*.0235).kasten('schwarz',.003,.03,.05,a*.0935,.037,zz);s.kasten('dvHg',.184,.018,.044,0,.029,zz);
      for(const [i,x] of X.entries()){
        glasrohr(s,[[x,.026,zz],[x,.5,zz],[x,1.0,zz]],.0046);
        // Vorratsgefäß seitlich angesetzt, darüber und darunter ein Hahn
        s.zyl('thGlas',.012,.045,x,1.045,zz,{n:22}).zyl('thRand',.0046,.05,x,1.09,zz,{n:14});for(const y of [1.012,1.082])s.zyl('thRand',.0068,.02,x,y,zz+.004,{...tief,n:14}).kasten(i?'blau':'schwarz',.02,.005,.006,x,y,zz+.017);
        s.zyl('dvGummi',.0066,.028,x,1.118,zz,{n:14});
      }
      s.rohr('dvGummi',[[-.06,1.13,zz],[-.05,1.15,zz],[0,1.153,zz],[.06,1.15,zz],[.16,1.12,zz+.02],[.27,.8,.1],[.31,.4,.2],[.344,.21,.24]],.0062,10);for(const x of X)s.zyl('dvGummi',.0062,.026,x,1.14,zz,{n:12});
      massstab(s,-.115,y0,zz-.01);
    });
    A.teil('drehschieber',.34,0,-.03);A.leiste([.3,-.2,.03]);
    const hg=X.map(x=>A.saeule('dvHg',.0047,x,y0,zz)),vorrat=[1,2].map(i=>A.gruppe(s=>s.zyl('drFluessig',.0112,.02,X[i],1.034,zz,{n:22}))),nass=[1,2].map(i=>A.gruppe(s=>s.zyl('drFluessig',.0048,.012,0,.006,0,{n:12}),X[i],0,zz));
    A.zeige=z=>{hg.forEach((q,i)=>q(dampfversuch.hoehe(z,i)/1000));[0,1].forEach(j=>{vorrat[j].visible=!z.ein;nass[j].visible=z.ein;nass[j].position.y=y0+dampfversuch.hoehe(z,j+1)/1000;});};
  }
};
const STELL=['I · liegend','II · U-Rohr','III · Kompression'],WINKEL=[flach,0,-PI];
const zuTorr=p=>-.0217+.004267*p,zuFein=p=>-.0217+.1493*sqrt(min(3,p)/3);
const vakuversuch={
  strom:true,blick:[-.04,.2,.02,1.0,.6,-.1,.34],detail:[.14,.26,.03,.32,.36,0,.03,.04],blicke:['Aufbau','Vakuskop'],
  wissen:'In Stellung I ist das Quecksilber im Vorratsgefäß und das Gerät mit der Pumpe verbunden. Stellung II misst den Gesamtdruck, Stellung III nur die Gase, die beim Zusammenpressen nicht flüssig werden.',
  start:{luft:760,wasser:0,tropfen:0,pumpe:false,stell:0,t:0},
  felder:(p,z)=>[
    tasten(knopf(()=>z.pumpe?'Pumpe aus':'Pumpe ein',()=>{z.pumpe=!z.pumpe;},true),knopf('Wassertropfen',()=>{z.tropfen=1;}),knopf('Belüften',()=>{z.pumpe=false;z.luft=760;z.wasser=z.tropfen=0;z.t=0;})),
    wahl(p,'Stellung','stell',STELL),
    anzeige('Skala im Vakuskop',250,g=>vakuversuch.lupe(g,z)),
    werte(['Pumpzeit',()=>n(z.t)+' s'],['Zustand',()=>z.stell===0?'Quecksilber im Vorratsgefäß':vakuanzeige(z.stell,z.luft,z.wasser)===null?z.stell===1?z.luft+z.wasser>35?'Druck zu hoch für das U-Rohr':'Unterschied zu klein, nimm III':z.luft>3?'Druck zu hoch für III':'am Ende der Skala':'ablesbar'])
  ],
  // Beide Skalen vergrößert, wie man sie durch eine Lupe sieht
  lupe(g,z){
    const Y=y=>228-(y+.0217)/.1493*200;g.fillStyle='#eef1ef';g.fillRect(0,0,340,250);g.font='13px Arial';g.textAlign='center';g.fillStyle='#1b2126';
    if(!z.stell){g.fillText('Stellung I: Das Quecksilber liegt im Vorratsgefäß.',170,120);g.fillText('Drehe das Vakuskop in Stellung II oder III.',170,142);return;}
    const rohr=(x,oben,unten,zu)=>{g.fillStyle='#fff';g.fillRect(x-11,oben,22,unten-oben);g.strokeStyle='#7f9298';g.lineWidth=3;g.beginPath();g.moveTo(x-12,unten);g.lineTo(x-12,oben);if(zu)g.lineTo(x+12,oben);else g.moveTo(x+12,oben);g.lineTo(x+12,unten);g.stroke();},hg=(x,oben,unten)=>{g.fillStyle='#8d949a';g.fillRect(x-10,oben,20,unten-oben);g.beginPath();g.ellipse(x,oben,10,4,0,0,7);g.fill();};
    if(z.stell===1){
      const p=z.luft+z.wasser;rohr(110,16,250,false);rohr(170,22,250,true);hg(110,Y(zuTorr(0)),250);hg(170,max(24,Y(zuTorr(min(36,p)))),250);
      g.fillStyle='#1b2126';g.textAlign='left';for(let i=0;i<=35;i++){const y=Y(zuTorr(i));g.fillRect(190,y,i%5?12:22,i%5?1:2);if(i%5===0)g.fillText(i,218,y+5);}g.fillText('Torr',262,30);g.textAlign='right';g.fillText('offen',90,30);g.textAlign='left';g.fillText('zu',138,30);
    }else{ // auf dem Kopf: Das eingeschlossene Gas sitzt oben, das Quecksilber drückt von unten
      const y=p=>28+200*sqrt(p/3);rohr(150,24,250,true);hg(150,max(27,y(min(3.05,z.luft))),250);g.fillStyle='#a02a1e';g.textAlign='left';for(const p of [.01,.05,.1,.2,.5,1,1.5,2,2.5,3]){g.fillRect(170,y(p),18,2);if(p!==.05)g.fillText(n(p,p<.1?2:1),196,y(p)+5);}g.fillText('Torr',244,30);
    }
  },
  takt(z,dt){
    if(z.pumpe){z.t+=dt;z.luft=.008+(z.luft-.008)*exp(-dt/2.2);}else z.luft=min(760,z.luft+dt*.0015);
    const ziel=z.tropfen>0?z.pumpe?9:17.5:0;z.tropfen=max(0,z.tropfen-dt/(z.pumpe?28:400));z.wasser+=(ziel-z.wasser)*min(1,dt*.9);
  },
  gesperrt:z=>vakuanzeige(z.stell,z.luft,z.wasser)===null,
  zeile:z=>{const v=vakuanzeige(z.stell,z.luft,z.wasser);return [n(z.t),['I','II','III'][z.stell],n(v,z.stell===1?0:v<.1?2:1)];},
  bau(A,p){
    const px=.14,py=.27;
    A.teil('drehschieber',-.33,0,-.03);A.leiste([-.36,-.2,.03]);
    A.gruppe(s=>{s.kasten('hellgrau',.18,.016,.12,px,.008,-.07).zyl('chrom',.0065,.42,px,.22,-.1,{n:16}).kasten('hellgrau',.024,.026,.024,px,py,-.1).zyl('thGlas',.0135,.04,px,py,-.055,{...tief,n:20}).kasten('chrom',.034,.008,.05,px,py-.016,-.07);
      s.zyl('thGlas',.024,.05,-.06,.19,0,{n:26}).zyl('thRand',.007,.03,-.06,.23,0,{n:14}).kasten('hellgrau',.09,.014,.09,-.06,.007,0).zyl('chrom',.005,.17,-.06,.09,0,{n:14}); // Zwischenstück mit Tropfgefäß
      s.rohr('dvGummi',[[-.326,.21,.225],[-.24,.25,.215],[-.17,.225,.09],[-.084,.195,0]],.0075,10);s.rohr('dvGummi',[[-.036,.195,0],[.02,.2,-.02],[.08,.245,-.05],[px-.012,py,-.075]],.0075,10);});
    const kopf=A.gruppe(s=>vakuskop(s,false),px,py,0);
    const hgI=A.gruppe(s=>{s.dazu('dvHg',new THREE.SphereGeometry(.0205,24,16,PI*.5,PI),-.034,.116,0);},0,0,0,kopf);
    const hgII=A.gruppe(s=>{s.rohr('dvHg',[[.03,zuTorr(0),0],[.03,-.03,0],[.021,-.04,0],[.012,-.03,0],[.012,zuTorr(0),0]],.0039,8);},0,0,0,kopf),auf=A.saeule('dvHg',.0039,.03,zuTorr(0),0,kopf);
    const hgIII=A.gruppe(s=>{s.rohr('dvHg',[[-.034,.136,0],[-.02,.152,0],[0,.146,0],[.012,.135,0]],.0027,8);s.dazu('dvHg',new THREE.SphereGeometry(.0205,24,12,0,2*PI,0,PI*.5),-.034,.116,0);},0,0,0,kopf),presse=A.gruppe(s=>s.zyl('dvHg',.0039,1,0,-.5,0,{n:12}),.012,.135,0,kopf);
    const tropfen=A.gruppe(s=>kugel(s,'drFluessig',.007,0,0,0,14),-.06,.172,0);
    A.klick([.2,.24,.06],[0,.05,0],'Vakuskop in die nächste Stellung drehen',()=>{p.z.stell=(p.z.stell+1)%3;},null,kopf);
    let w=WINKEL[0];
    A.zeige=(z,dt)=>{
      const ziel=WINKEL[z.stell];w+=klemm(ziel-w,-dt*4,dt*4);if(!dt)w=ziel;kopf.rotation.z=w;const da=abs(w-ziel)<.02,s=da?z.stell:0;
      hgI.visible=s===0;hgII.visible=s===1;hgIII.visible=s===2;auf(s===1?.004267*min(36,z.luft+z.wasser):0);presse.visible=s===2;presse.scale.y=max(1e-4,.135-zuFein(z.luft));
      tropfen.visible=z.tropfen>0;tropfen.scale.setScalar(.35+.75*z.tropfen);
    };
  }
};
const STELLEN=reihe(HG.stellen).map(i=>{const a=i*2.4+.4,r=sqrt((i+.6)/HG.stellen);return [-.12+.155*r*cos(a),.03+.1*r*sin(a)];});
const hgversuch={
  blick:[.02,.05,.02,.82,.42,-.06,.72],detail:[.24,.05,.05,.24,.18,-.2,.45,.08],blicke:['Aufbau','Sammler'],
  wissen:'Der Schaumstoff im Deckel nimmt die Tröpfchen von vier Stellen auf. Beim Aufschrauben presst ihn das Sieb zusammen. Im echten Notfall: Fenster öffnen, Handschuhe anziehen, nie den Staubsauger nehmen und die Reste als Sondermüll abgeben.',
  start:{rest:reihe(HG.stellen).map(()=>1),voll:0,drin:0,ort:-1,weg:1,von:-1},
  felder:(p,z)=>[
    tasten(knopf('Nächste Stelle',()=>hgversuch.nimm(z,p,z.rest.findIndex(v=>v)),true),knopf('Deckel aufschrauben',()=>hgversuch.schraube(z,p)),knopf('Neu beginnen',()=>{Object.assign(z,structuredClone(hgversuch.start));})),
    werte(['Noch zu finden',()=>z.rest.filter(v=>v).length+' Stellen'],['Schaumstoff',()=>z.voll?z.voll+' von '+HG.fasst+' Teilen voll':'leer'],['Im Behälter',()=>n(z.drin*HG.masse,2)+' g'])
  ],
  nimm(z,p,i){
    if(i<0){p.melde(z.voll?'Alles aufgesammelt. Schraube jetzt den Deckel auf.':'Alles sauber. Kein Tröpfchen ist übrig.');return;}
    if(!z.rest[i])return;if(z.voll>=HG.fasst){p.melde('Der Schaumstoff ist voll. Schraube den Deckel auf den Behälter.');return;}
    Object.assign(z,{von:z.ort,ort:i,weg:0});z.rest[i]=0;z.voll++;z.nr=i+1;
  },
  schraube(z){if(z.ort<0&&!z.voll)return;Object.assign(z,{von:z.ort,ort:-1,weg:0});z.drin+=z.voll;z.voll=0;},
  takt(z,dt){z.weg=min(1,z.weg+dt*1.8);},
  zeile:z=>[z.nr||'–',z.rest.filter(v=>v).length,z.voll+' / '+HG.fasst,n(z.drin*HG.masse,2)],
  bau(A,p){
    A.gruppe(s=>{s.kasten('dvSchale',.42,.005,.3,-.12,.0025,.03);for(const a of seiten)s.kasten('dvSchale',.42,.03,.006,-.12,.015,.03+a*.148).kasten('dvSchale',.006,.03,.3,-.12+a*.208,.015,.03);
      s.zyl('thGlas',.0055,.13,-.2,.011,-.06,{...quer,ry:.3,n:16}).zyl('thGlas',.0055,.07,-.05,.011,-.075,{...quer,ry:-.5,n:16}).kasten('drHandschuh',.11,.012,.08,.3,.006,-.12,0,.4,0).kasten('drHandschuh',.1,.01,.07,.32,.016,-.1,0,-.2,0);for(const i of reihe(6))s.kasten('thRand',.008,.0008,.004,-.11+.014*sin(i*4),.0055,-.07+.01*cos(i*7),0,i,0);});
    A.gruppe(s=>hgsammler(s,1),.24,0,.05);
    const tropfen=STELLEN.map(([x,zz],i)=>{const g=A.gruppe(s=>{for(const k of reihe(3+i%3)){const a=k*2.4+i,r=k?.006+.003*k:0,q=.0044-.0006*k;kugel(s,'dvHg',q,r*cos(a),q*.8,r*sin(a),12);}},x,.005,zz);A.klick([.045,.03,.045],[0,.012,0],'Tröpfchen mit dem Schaumstoff aufnehmen',()=>hgversuch.nimm(p.z,p,i),()=>p.z.rest[i]>0,g);return g;});
    const kappe=A.gruppe(s=>{deckel(s,0,0,0);s.zyl('drSchwamm',.034,.012,0,-.002,0,{n:34});});
    A.klick([.1,.05,.1],[0,.015,0],'Deckel auf den Behälter schrauben',()=>hgversuch.schraube(p.z,p),()=>p.z.ort>=0,kappe);
    const ort=i=>i<0?[.24,.032,.05]:[STELLEN[i][0],.013,STELLEN[i][1]];
    A.zeige=z=>{const e=weich(z.weg),a=ort(z.von),b=ort(z.ort);kappe.position.set(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+.09*sin(PI*e),a[2]+(b[2]-a[2])*e);if(z.ort<0)kappe.rotation.y=(1-e)*4;tropfen.forEach((g,i)=>{g.visible=!!z.rest[i]||i===z.ort&&z.weg<.8;});};
  }
};
export const DRUCKVERSUCHE={luftgewicht,thermovergleich,siedekolben:siedeversuch,dampfdruck:dampfversuch,vakuskop:vakuversuch,hgsammler:hgversuch};
export class Druckplatz extends Sammlungsplatz{
  constructor(app){super(app,'druckplatz','Luftdruck, Dampf und Quecksilber',DRUCK,[11.73,5.6],.4,'A313');}
  get versuche(){return DRUCKVERSUCHE;}
}
