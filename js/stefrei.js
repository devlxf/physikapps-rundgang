// Freies Experimentieren am Leybold-Stecksystem. Raster und 3D-Platte bedienen dieselben Kontakte.
import { anzeige,werte } from './laborplatz.js';
import { stePlatte,steBlock } from './stegeraete.js';
import { knopf,tasten } from './messgeraete.js';
import { steStart,osziDaten } from './stemessplatz.js';
import { HM,maleSchirm,text } from './hm205.js';
import { leitung,zahl } from './versuchsaufbau.js';
import { ring,kugel } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { pole,kabel,block,xy,ort,beruehrt,nachbar,beispiele,pruefeStecker,netz,wechselnetz } from './stecknetz.js';

const position=n=>[(n%8-3.5)*.05,((n>>3)-2.5)*.05];
const farbe=t=>t==='blau'||t.endsWith('−')?'blau':'rot';
const messwert=r=>r.kurz?'Kurzschluss':r.V==null?'—':zahl(r.V,2)+' V';
const schalter='Schalten',weg='Entfernen';
const auswahl=[[100,1000,10000,'Lampe','Schalter'],['rot','blau',schalter,weg],pole,['D','C','L','Leiter']];

function bestuecke(s,teile,ac){
  const belegt=new Set(),frei=new Map(),lampen=[];
  for(const {a,b,art,zu} of teile){
    if(!block(art))continue;
    belegt.add(a);belegt.add(b);
    const [x,z]=position(a),[u,w]=position(b);
    lage(s,[(x+u)/2,.024,(z+w)/2],[0,Math.atan2(z-w,u-x)],q=>{
      steBlock(q,art);
      if(art==='Lampe'){
        q.zyl('aqMessing',.008,.012,0,.037,0);
        kugel(q,'aqGlas',.011,0,.051,0);
        q.rohr('metall',[[-.003,.042,0],[-.002,.051,0],[.002,.051,0],[.003,.042,0]],.00065);
        lampen.push([(x+u)/2,.075,(z+w)/2]);
      }else if(art==='Schalter'){
        for(const v of [-1,1])q.zyl('aqMessing',.003,.007,v*.012,.034,0);
        q.kasten('aqMessing',.028,.002,.006,0,zu?.038:.045,0,0,0,zu?0:.54)
          .zyl(zu?'gruen':'rot',.003,.006,.011,zu?.041:.055,0);
      }
    });
  }
  function stecke(n,m){
    const i=frei.get(n)||0;frei.set(n,i+1);
    const oben=belegt.has(n);
    const [dx,dz]=[[0,0],[-1,0],[1,0],[0,-1],[0,1]][oben?0:i];
    const [x,z]=position(n),X=x+.0125*dx,Z=z+.0125*dz,Y=oben?.055+i*.024:.024;
    s.zyl(m,.0046,.023,X,Y+.0115,Z);
    if(!oben||i)s.zyl('schwarz',.0029,.008,X,Y+.025,Z);
    if(oben&&i===0){
      const d=m==='rot'?-1:1;
      s.zyl(m,.004,.014,X+.006*d,Y+.014,Z,{rz:Math.PI/2});
      return [[X+.012*d,Y+.014,Z],[X+.018*d,Y+.034,Z]];
    }
    return [[X,Y+.028,Z],[X,Y+.046,Z]];
  }
  for(const {a,b,art} of teile){
    if(block(art))continue;
    const m=farbe(art),start=stecke(a,m),[x,y,z]=start[1];
    if(kabel(art)){
      const ende=stecke(b,m),[u,h,w]=ende[1];
      leitung(s,m,start,[[(x+u)/2,Math.max(h,y)+.016+Math.hypot(x-u,z-w)*.24,(z+w)/2]],ende);
    }else{
      const k=pole.indexOf(art),d=k<2?-1:1,xx=d*(.263+.038*(k%2));
      leitung(s,m,steStart(s,k,ac),[[xx,.015,.21+.027*(k%2)],[.285*d,.017,.19],
        [.221*d,.093,z+.04],[(x+.19*d)/2,.139+.024*(k%2),z]],start);
    }
  }
  return lampen;
}

export function freiBauen(W,G){
  const platte=W.gruppe(s=>stePlatte(s,'steA3'));
  const marke=W.gruppe(s=>ring(s,'gelb',.021,.002,0,0,0,Math.PI/2),0,.027,0,platte);
  for(let n=0;n<48;n++){
    const [x,z]=position(n);
    const griff=G.griff(platte,[.05,.001,.05],[x,.025,z],()=>ort(n)+' · '+G.steckfeld.werk,()=>G.steckfeld.klick(n));
    let orte=[];
    Object.defineProperty(griff.userData.aktion,'raeume',{get:()=>G.art===4?orte:[],set:o=>orte=o});
  }
  const licht=[];let alt,gruppe,ac;
  return {platte,zeige(f,r){
    marke.visible=f.start!=null;
    if(marke.visible){const [x,z]=position(f.start);marke.position.set(x,f.teile.some(t=>block(t.art)&&beruehrt(t,f.start))?.058:.027,z);}
    if(alt!==f.teile||G.ac!==ac){
      ac=G.ac;
      alt=f.teile;
      if(gruppe)W.entferne(gruppe);
      let punkte;
      gruppe=W.gruppe(s=>{punkte=bestuecke(s,alt,ac);},0,0,0,platte);
      for(const l of licht)l.visible=false;
      punkte.forEach((p,i)=>{
        const l=licht[i]??=W.punkt(.084,'#ffde72',0,0,0,platte);
        l.position.set(...p);l.visible=true;
      });
    }
    let i=0;
    f.teile.forEach((t,j)=>{if(t.art==='Lampe')licht[i++].material.opacity=Math.min(1.7,Math.sqrt((r.leistung[j]||0)/.12));});
  }};
}

function plan(g,f){
  const punkt=n=>xy(n).map((u,i)=>u*40+(i?47:30)),linie=(a,b,c,w)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
  };
  const text=(x,y,t,c,s=13)=>{g.font='600 '+s+'px system-ui';g.fillStyle=c;g.fillText(t,x,y,332);};
  g.fillStyle='#182331';g.fillRect(0,0,340,268);g.textAlign='center';g.textBaseline='middle';
  const {start,werk}=f;
  text(170,14,f.info||(start!=null?ort(start)+' → '+(kabel(werk)?'Ziel wählen':'Nachbarkreuz wählen'):
    werk===weg?'Kreuz antippen · zuletzt Gestecktes lösen':werk===schalter?'Schalter antippen':pole.includes(werk)?werk+' → Kreuz wählen':'Erstes Kreuz antippen'),f.info?'#ffcd72':'#e0ebf3');
  for(let n=0;n<48;n++){
    const [x,y]=punkt(n);
    g.fillStyle=n===start?'#ffcf6a':start!=null&&(!block(werk)||nachbar(start,n))?'#3c7b76':'#2c4056';
    g.beginPath();g.roundRect(x-18,y-18,36,36,6);g.fill();
    const c=n===start?'#553c1d':'#acc4d9';
    linie([x-9,y],[x+9,y],c,2);linie([x,y-9],[x,y+9],c,2);
  }
  const r=f.messung();
  for(const [j,{a,b,art,zu}] of f.teile.entries()){
    if(b==null)continue;
    const A=punkt(a),B=punkt(b),x=(A[0]+B[0])/2,y=(A[1]+B[1])/2;
    if(kabel(art)){
      g.strokeStyle=art==='rot'?'#ff7474':'#63bdff';g.lineWidth=3;g.beginPath();g.moveTo(...A);
      g.quadraticCurveTo(x+(B[1]-A[1])*.16,y-(B[0]-A[0])*.16,...B);g.stroke();
    }else{
      linie(A,B,'#f3efe3',3);
      g.fillStyle=art==='Lampe'&&r.leistung[j]>1e-8?'#ffd463':'#f3efe3';
      g.beginPath();g.roundRect(x-15,y-10,30,20,4);g.fill();
      const code={Lampe:'⊗',Schalter:zu?'EIN':'AUS',Leiter:'—',D:b>a?'►│':'│◄'};
      g.save();g.translate(x,y);
      if(A[0]===B[0]&&(art==='D'||art==='Leiter'))g.rotate(Math.PI/2);
      text(0,0,code[art]??(art>=1000?art/1000+'k':art),'#182331',art==='Lampe'?18:11);
      g.restore();
    }
  }
  for(const {a,art} of f.teile)if(pole.includes(art)){
    const [x,y]=punkt(a),Y=y+(art[0]==='Q'?-10:10);
    g.fillStyle=farbe(art)==='rot'?'#aa263a':'#125a9d';g.fillRect(x-12,Y-8,24,16);
    text(x,Y,art,'#fff',12);
  }
}

export function freiFelder(G){
  let alt,u,r,signal,dynamisch,zeit=0;
  const speicher=new Map();
  const f=G.steckfeld??={teile:[],verlauf:[],werk:'Lampe',start:null,info:''};
  f.start=null;f.info='';
  f.messung=()=>{
    const jetzt=G.an?G.u:0;
    const neu=alt!==f.teile;
    if(neu){
      alt=f.teile;dynamisch=alt.some(t=>t.art==='C'||t.art==='L');
      for(const t of speicher.keys())if(!alt.includes(t))speicher.delete(t);
    }
    if(G.ac){
      const neuSignal=[jetzt,G.f,G.form].join();
      if(neu||signal!==neuSignal){
        signal=neuSignal;
        r=jetzt?wechselnetz(alt,jetzt,G.f,G.form):netz(alt,0);
      }
      return r;
    }
    if(neu||jetzt!==u||dynamisch&&G.an&&zeit!==G.zeit){
      // Abfragen für die Anzeige und für die 3D-Geräte dürfen die Zeit nicht doppelt zählen.
      // Nach einem Umbau beginnt der neue Stromkreis erst jetzt.
      const dt=u&&!neu?Math.max(.0001,G.zeit-zeit):.0001;
      zeit=G.zeit;u=jetzt;
      if(!u||!dynamisch){
        speicher.clear();r=netz(alt,u);
      }else{
        const n=Math.ceil(dt/.005);
        for(let i=0;i<n;i++)r=netz(alt,u,dt/n,speicher);
      }
    }
    return r;
  };
  const wechsel=werk=>{f.werk=werk;f.start=null;f.info='';};
  const setze=teile=>{
    f.verlauf.push(f.teile);if(f.verlauf.length>100)f.verlauf.shift();
    f.teile=teile;wechsel(f.werk);
  };
  f.klick=n=>{
    const {werk:art,start,teile}=f;
    f.info='';
    if(art===schalter||art===weg){
      const i=teile.findLastIndex(t=>beruehrt(t,n)&&(art===weg||t.art==='Schalter'));
      if(i<0){f.info=art===weg?'Hier ist nichts gesteckt.':'Hier ist kein Schalter.';return;}
      const neu=teile.slice();
      if(art===weg)neu.splice(i,1);else neu[i]={...neu[i],zu:!neu[i].zu};
      setze(neu);return;
    }
    const pol=pole.includes(art);
    if(!pol&&start==null){
      if(block(art)&&teile.some(t=>block(t.art)&&beruehrt(t,n))){f.info='Kreuz belegt · freien Platz wählen';return;}
      f.start=n;return;
    }
    if(start===n){wechsel(art);return;}
    const rest=pol?teile.filter(t=>t.art!==art):teile;
    const neu=pol?{art,a:n}:{art,a:start,b:n};
    f.info=pruefeStecker(rest,neu);
    if(f.info)return;
    setze([...rest,neu]);
    if(art==='Q+'||art==='V+')wechsel(art[0]+'−');
    if(art==='Schalter')wechsel(schalter);
  };
  G.wissen='<li>Stecke Bausteine zwischen benachbarte Kreuze. Kabel dürfen beliebige Kreuze verbinden. Ein zweiter Klick auf den Startpunkt bricht ab.</li><li>Q ist die Quelle, V das Voltmeter. Setze jede Leitung mit einem Klick. Auf jeden Bausteinanschluss passen zwei stapelbare Stecker. Für Abzweigungen nutze ein freies Kreuz mit fünf Buchsen.</li><li>Die Lampe hat im Modell 100 Ω. Der Kurzschlussschutz sperrt den Strom, bis du die Verbindung löst. Ohne Bezug zur Quelle bleibt der Messwert offen.</li>';
  G.wissen+='<li>Stecke die Diode von der Anode zur Kathode. Im Modell hat sie 0,7 V Schwellspannung und 5 Ω Durchlasswiderstand. Die Spule hat 20 Ω Wicklungswiderstand. Ausschalten entlädt den Kondensator und setzt den Spulenstrom zurück.</li>';
  G.wissen+='<li>Links misst das VC272 in Reihe den Quellenstrom, rechts die Spannung zwischen V+ und V−. Bei Wechselspannung zeigen beide den Effektivwert einschließlich Gleichanteil. Das HAMEG zeigt den zeitlichen Verlauf zwischen V+ und V−. Generator und Oszilloskop kommen aus A315.</li>';
  const quelle=G.wahl('Quelle','ac',['Gleichspannung','Wechselspannung'],i=>{
    if(G.ac===i)return;
    G.ac=i;G.nah=Math.min(2,G.nah);G.liste=[];G.reserviere();
    G.felder=[G.felder[0],...freiFelder(G)];
    G.neu();G.app.geraeteplatz.neu(true);
  });
  const aus=(i,texte)=>({art:'wahl',name:['Bauteil','Kabel','Anschluss','Weitere Bauteile'][i],werte:texte,
    lies:()=>auswahl[i].indexOf(f.werk),stelle:j=>wechsel(auswahl[i][j])});
  const status=()=>{const r=f.messung();return r.kurz?'Kurzschluss · gesperrt':r.instabil?'Schaltung prüfen':r.fehlt?'Quelle anschließen':!G.an?'Quelle aus':zahl(1000*r.I,2)+' mA';};
  return [G.sicht(['Aufbau','Steckplatte','Multimeter',...G.ac?['Oszilloskop']:[]]),quelle,tasten(G.schalter,knopf('Rückgängig',()=>{
    if(f.start==null&&f.verlauf.length)f.teile=f.verlauf.pop();wechsel(f.werk);
  },false,()=>f.start==null&&!f.verlauf.length),knopf('Leeren',()=>setze([]))),
  aus(0,['100 Ω','1 kΩ','10 kΩ','Lampe','Schalter']),aus(3,['Diode','220 µF','100 mH','Leiter']),
  aus(1,['Rot','Blau',schalter,weg]),aus(2,['Q +','Q −','V +','V −']),
  werte(['Quelle',status],['Voltmeter',()=>messwert(f.messung())]),
  anzeige('Steckplatte · Kreuz wählen',268,g=>plan(g,f),(x,y)=>{
    const a=Math.floor((x-10)/40),b=Math.floor((y-27)/40);
    if(a>=0&&a<8&&b>=0&&b<6)f.klick(b*8+a);
  }),G.regler(G.ac?'Effektivspannung':'Gleichspannung','u',1,6,.5,'V',1),
  ...G.ac?[G.wahl('Signal','form',['Sinus','Dreieck','Rechteck']),G.regler('Frequenz','f',1,1000,1,'Hz'),
    anzeige('HAMEG · Spannung zwischen V+ und V−',268,g=>{
      const r=f.messung(),daten=osziDaten(r.ausgang||[],G.f);
      maleSchirm(g,340,268,{...daten,an:G.an&&!r.kurz});
      g.fillStyle='#15314f';g.fillRect(0,0,340,20);
      g.fillStyle='#e7fcff';g.font='12px system-ui';g.textAlign='center';g.textBaseline='middle';
      g.fillText(!G.an?'Quelle aus':r.kurz?'Kurzschluss':!r.ausgang?.length?'Q und V anschließen':
        text.zeit(HM.zeit[daten.zeit])+'/Div · '+text.volt(HM.volt[daten.volt[0]])+'/Div',170,10);
    })]:[],
  tasten(...['Lampe','Teiler','RC-Ladung'].map((name,i)=>knopf('Beispiel '+name,()=>{
    speicher.clear();setze(beispiele[i].slice());wechsel(i?1000:schalter);
  }))),
  ...G.ac?[tasten(knopf('Beispiel RL-Tiefpass',()=>{setze(beispiele[3].slice());wechsel(100);} ))]:[],
  ...G.notizen(G.ac?['f / Hz',...G.v.spalten]:G.v.spalten,()=>[...G.ac?[G.f]:[],zahl(G.u,1),zahl(1000*f.messung().I,2),zahl(f.messung().V,2)],()=>!G.an||f.messung().V==null)];
}
export function freiZeigen(G,T){
  const r=G.steckfeld.messung();
  T.modelle[4].zeige(G.steckfeld,r);
  T.messen(r.I,r.V,r.ausgang,r.kurz);
}
