// Sammlung A313. Die beweglichen Teile des Tischversuchs verwenden dieselben Modelle.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { Sammler } from './bau.js';
import { MODELLE } from './modelle.js';
import { bild, flaeche, schrift, strich, kugel, ring, quer, seiten } from './nachbau.js';
import { kastenfuellung } from './reibzeug.js';
import * as lehr from './lehrmittel.js';

const PI = Math.PI;
// Zeiger des statischen Voltmeters: bis 2 kV drängt sich die Teilung, weil die Kraft mit U² wächst (Fotos 026/140717, Video 030)
export const winkel = kv => kv < 2 ? .75 - .052 * kv * kv : .542 - (kv - 2) * .2476;
neueMaterialien({
  messblau: { color: '#183960', roughness: .36 }, isolatorweiss: { color: '#fff7de', roughness: .27 },
  kvskala: flaeche(960, 512, '#fffcf3', g => {
    g.save(); g.translate(480, 588);
    for (let i = 0; i <= 70; i++) {
      if (i < 10 && i) continue;
      g.save(); g.rotate(-winkel(i / 10)); g.lineWidth = i % 10 ? 2 : 5;
      strich(g, 0, -398, 0, i % 10 ? (i % 5 ? -414 : -425) : -440);
      if (!(i % 10) && i !== 10) schrift(g, i / 10, 0, -484, 74);
      g.restore();
    }
    g.strokeStyle = '#b4b1a6'; g.lineWidth = 19; g.beginPath(); g.arc(0, 0, 373, -PI / 2 - .75, -PI / 2 + .7); g.stroke();
    g.restore(); schrift(g, 'kV', 480, 394, 86); schrift(g, 'PHYWE', 840, 458, 24);
  }),
  abstandskala: flaeche(1024, 82, '#ebe6d3', g => {
    for (let i = 0; i <= 100; i++) {
      g.fillRect(10 + i * 8, 0, 2, i % 10 ? (i % 5 ? 13 : 20) : 26);
      if (!(i % 10)) schrift(g, 100 - i, 19 + i * 8, 48, 24);
    }
    schrift(g, 'PHYWE', 920, 20, 36); schrift(g, '06220.00', 920, 56, 27);
  }),
  mpstempel: flaeche(384, 280, '#c2c2bf', g => {
    ['SIEMENS','MP S Oel','B25352-T2606-A000','60 µF  +10/−5 %','3000 V−  KB','Non PCB   12.84'].forEach((t,i) => schrift(g,t,192,32+i*42,i ? 30 : 49,'#171819',800));
  }, { metalness: .42 })
});

export function voltmeter(s, einzeln = true) {
  s.kasten('messblau', .234,.102,.136, 0,.058,0).kasten('messblau', .262,.16,.135, 0,.184,0)
    .kasten('alu',.254,.149,.006,0,.184,.068).kasten('schwarz',.249,.14,.006,0,.184,.071);
  bild(s,'kvskala',.242,.129,0,.184,.0742);
  for (const v of seiten) {
    for (const w of seiten) s.zyl('schwarz',.009,.008,v*.098,.004,w*.05);
    s.zyl('schwarz',.008,.018,v*.089,.273,0);
  }
  s.zyl('metall',.026,.006,0,.267,0).zyl('isolatorweiss',.016,.055,0,.294,0).zyl('schwarz',.006,.018,0,.327,0);
  for(let i=0;i<6;i++) s.zyl('isolatorweiss',.021,.005,0,.275+.008*i,0,{n:28});
  if (einzeln) zeiger(s,0);
}
// Spitze am Skalenbogen, der Zeiger verschwindet am unteren Rand der Skala.
export function zeiger(s, u) {
  const a = winkel(u), l = .111, start = .022 / Math.cos(a);
  s.kasten('schwarz',.0021,l-start,.001,-Math.sin(a)*(l+start)/2,.100+Math.cos(a)*(l+start)/2,.0755,0,0,a);
}
export function platte(s, x, v) {
  s.zyl('isolatorweiss',.106,.008,x,.137,0,{...quer,n:72}).zyl('alu',.104,.001,x-v*.004,.137,0,{...quer,n:72});
  s.zyl('metall',.011,.033,x+v*.019,.137,0,quer).zyl('schwarz',.006,.017,x+v*.012,.187,0,quer);
}
export function gestell(s) {
  s.kasten('hammer',.236,.014,.122,0,.007,0);
  for(const v of seiten) s.kasten('anthrazit',.032,.121,.052,v*.094,.071,0);
  s.zyl('hammer',.024,.052,-.094,.137,0,quer).zyl('hammer',.024,.156,.061,.137,0,quer)
    .zyl('weiss',.0245,.019,.146,.137,0,quer).zyl('alu',.013,.099,-.025,.137,0,quer);
  bild(s,'abstandskala',.15,.012,.06,.133,.0245);
  platte(s,-.043,-1);
}
function glimmlampe(s) {
  s.kasten('acryl',.106,.009,.057,0,.006,0).zyl('roehre',.011,.048,0,.028,0,{...quer,n:28});
  for (const v of seiten) {
    const x = .036*v;
    s.zyl('messing',.005,.03,x,.016,0).zyl('schwarz',.005,.018,x,.04,0)
      .zyl('metall',.0017,.027,.023*v,.028,0,quer).zyl('metall',.005,.009,.007*v,.028,0,quer);
    ring(s,'glasrand',.009,.001,.023*v,.028,0,0,PI/2);
  }
}
export function bandgenerator(s, aufbau=false) {
  s.kasten('acryl',.29,.016,.195,0,.009,0).kasten('messblau',.116,.114,.12,.064,.076,0);
  for(let i=0;i<6;i++) s.kasten('schwarz',.044,.003,.003,.045,.055+i*.009,.061);
  s.kasten('schwarz',.015,.021,.005,.103,.106,.062).kasten('rot',.01,.012,.005,.103,.108,.065);
  s.kasten('acryl',.075,.38,.085,-.055,.212,0).kasten('beige',.054,.348,.042,-.055,.227,0)
    .zyl('rot',.021,.062,-.055,.054,0,quer).zyl('metall',.005,.138,-.049,.054,0,quer);
  s.dazu('chrom',new THREE.SphereGeometry(.115,56,36,0,PI*2,0,2.1),-.055,.423,0)
    .zyl('chrom',.099,.003,-.055,.3655,0,{n:56}).zyl('schwarz',.009,.009,-.055,.54,0);
  s.rohr('gelb',[[.004,.044,.032],[-.008,.018,.062],[-.105,.023,.056],[-.111,.069,.011]],.0025);
  if(!aufbau) s.rohr('schwarz',[[.1,.053,.062],[.14,.026,.097],[.157,.005,.013],[.118,.004,-.114],[-.067,.004,-.12]],.003);
}
function siemens(s) {
  s.zyl('alublank',.054,.16,0,.08,0,{n:60});
  for(const h of [.003,.158]) ring(s,'chrom',.054,.002,0,h,0,PI/2);
  s.zyl('isolatorweiss',.007,.03,0,.17,0).zyl('metall',.005,.026,0,.192,0).zyl('metall',.004,.021,-.032,.169,0);
  for(const [x,y] of [[0,.184],[-.032,.164]]) s.zyl('metall',.009,.006,x,y,0,{n:6});
  bild(s,'mpstempel',.043,.031,0,.091,.0542);
}
function papier(s, geladen) {
  s.zyl('metall',.037,.007,0,.004,0,{n:32}).zyl('metall',.002,.186,0,.1,0);
  kugel(s,'chrom',.008,0,.197,0);
  for(let i=0;i<23;i++){
    const a=2*PI*i/23;
    let x=0,y=.196;
    for(let j=0;j<12;j++){
      const b=geladen ? .96 + .6*Math.sin(i*7) + .038*j : 2.92 - .3*Math.sin(i*7) - .8*Math.exp(-j);
      const dx=.012*Math.sin(b), dy=.012*Math.cos(b);
      s.dazu('papier',new THREE.BoxGeometry(.006,.0126,.00055).rotateX(b).rotateY(a),(x+dx/2)*Math.sin(a),y+dy/2,(x+dx/2)*Math.cos(a));
      x+=dx; y+=dy;
    }
  }
}
Object.assign(MODELLE,{
  volt7:{baue:s=>voltmeter(s)}, bandgenerator:{baue:bandgenerator}, siemens:{baue:siemens},
  drahtkorb:{baue:(s,_,e)=>{ einlegen(s,e?.inhalt,()=>[0,.002,0,.5,0]); for(let i=0;i<35;i++) ring(s,'metall',.091,.001,0,.002+i*.007,0,PI/2);
    for(let i=0;i<72;i++) s.zyl('metall',.001,.24,.091*Math.cos(i*PI/36),.12,.091*Math.sin(i*PI/36),{n:5}); }},
  glimmlampe:{baue:glimmlampe}, papierbueschel:{baue:papier,stufen:['entladen','aufladen']},
  reibstab:{baue:(s,_,e)=>s.zyl(e?.farbe || 'acryl',.0065,e?.l||.3,0,.0065,0,{...quer,n:24}),laengs:true},
  ladungsschaufel:{baue:(s,_,e)=>s.zyl('acryl',.0048,.085,.066,.006,0,{...quer,n:18}).zyl(e?.farbe||'rot',.0052,.09,-.021,.006,0,{...quer,n:18}).zyl('chrom',.0028,.03,-.072,.006,0,{...quer,n:12})
    .kasten('alublank',.05,.0016,.043,-.1,.006,0).kasten('alublank',.05,.005,.0014,-.1,.0085,.021).kasten('alublank',.05,.005,.0014,-.1,.0085,-.021)},
  probekugel:{baue:(s,_,e)=>{s.zyl('acryl',.005,.18,.018,.02,0,quer); kugel(s,e.farbe,.02,-.082,.02,0);}},
  kippkontakt:{baue:s=>{schalter(s); hebel(s,1);}}
});
export function schalter(s) {
  s.kasten('beige',.11,.023,.061,0,.012,0);
  for(const v of seiten) s.zyl('schwarz',.005,.029,.045*v,.035,0);
  s.zyl('schwarz',.009,.009,0,.028,0);
}
export function hebel(s, an) { s.kasten('schwarz',.033,.007,.012,.006,.034,0,0,an ? -.53 : .53); }
MODELLE.plattenkondensator = {
  baue(s,stufe) { gestell(s); platte(s,stufe ? .019 : -.032,1); },
  laengs:true, stufen:['Platten zusammenschieben','Platten auseinanderziehen']
};

// Kurzblätter zu den Einzelteilen: Titel, Gerät, Versuch und der Versuch in versuchsliste.js
const daten = {
  influenz:['Influenzmaschine · PHYWE 07616.00','Zwei gegenläufige Isolierscheiben mit Metallsektoren, Bürsten, Ladungskämmen, zwei Leidener Flaschen und einer Kugelfunkenstrecke.','Die Kurbel trennt über Influenz Ladungen. Mit T läuft das Einzelgerät. Mit V am Schrank oder am abgestellten Gerät entsteht der Messaufbau.'],
  volt7:['Elektrostatisches Voltmeter · PHYWE','Skala 0 bis 7 kV, abgelesen am Foto des Aufbaus. Der isolierte Anschluss sitzt oben.','Der Ausschlag zeigt den Betrag der Spannung. Vergleiche den Zeiger kurz vor dem Funken mit seiner Stellung unmittelbar danach.'],
  elektroskop:['Zeigerelektroskop','Leitende Kugel, isolierter Kontakt, feststehender Metallstab und drehbarer Zeiger im Schutzring.','Gleichnamige Ladungen stoßen einander ab. Ein Ausschlag allein verrät das Vorzeichen der Ladung noch nicht.'],
  plattenkondensator:['Plattenkondensator · PHYWE 06220.00','Zwei parallele, runde Platten. Eine davon ist entlang der Skala verschiebbar. Zwischen den Platten befindet sich Luft.','Näherung bei kleinem Plattenabstand d und Plattenfläche A   ·   C ≈ ε₀ A / d. Vergleiche im Versuch die Zeit bis zum nächsten Funken bei verschiedenen Abständen.'],
  bandgenerator:['Bandgenerator · PHYWE','Metallhaube mit Anschluss, isolierende Säule, umlaufendes Band, Ladungskämme und Motor.','Das Band transportiert Ladung zur Haube. Auf der leitenden Haube verteilt sich die Ladung außen.'],
  siemens:['Siemens · MP S Oel','Aufdruck am Sammlungsstück   ·   60 µF, Toleranz +10 / −5 %, 3000 V Gleichspannung, KB, 12.84.','Der Metallbecher hat zwei Schraubanschlüsse, davon einen auf einem Keramikisolator. Mit V baust du den Versuch zum Kurzschließen auf. Lebensgefahr: Den echten Versuch zeigt nur die Lehrkraft.'],
  drahtkorb:['Faradaykäfig','Leitender Drahtkorb mit engem Maschengitter. Im Schrank steht darin der Siemens-Kondensator.','Die frei beweglichen Ladungen auf dem Gitter verteilen sich in einem äußeren elektrischen Feld um und schirmen den Innenraum weitgehend ab.'],
  glimmlampe:['Glimmlampe auf Acrylfuß','Zwei getrennte Elektroden im gasgefüllten Glaskolben. Anschlüsse links und rechts.','Das orange Licht erscheint an der negativen Elektrode (Kathode). Die technische Stromrichtung verläuft durch die Lampe von der Anode zur Kathode. Beim Entladen wechselt die leuchtende Seite.'],
  kippkontakt:['Einpoliger Schalter','Zwei Buchsen, isolierender Sockel und Schalthebel.','Im Wimshurst-Versuch trennt der Schalter den Zweig mit den Glimmlampen und dem Plattenkondensator von der Maschine.'],
  reibstab:['Reibungselektrizität','Isolierender Stab mit glatter Oberfläche.','Beim Reiben mit einem zweiten Material kann Ladung übergehen. Die beiden Reibpartner laden sich dabei entgegengesetzt auf.'],
  katzenfell:['Reibzeug aus der Sammlung','Fellstück als Reibpartner für die isolierenden Stäbe.','Nimm es heraus und drücke T: Das Fell reibt am Kunststoffstab und gibt Elektronen ab. Der Stab wird negativ, das Fell positiv, und seine Haare stoßen einander ab. Feuchte Luft erleichtert den Ladungsausgleich.'],
  reibleder:['Reibzeug aus der Sammlung · Fensterleder','Weiches Leder als Reibpartner für Glas und Kunststoff.','Glas gibt beim Reiben mit Leder Elektronen ab und wird positiv. Derselbe Stab kann mit einem anderen Reibpartner auch das andere Vorzeichen bekommen.'],
  papierbueschel:['Papierbüschel · elektrischer Haarbusch','Leichte Papierstreifen sitzen gemeinsam auf einem leitenden Stiel.','Mit T laden und entladen. Gleichnamig geladene Streifen stoßen sich ab, das Büschel spreizt sich wie die Haare des Struwwelpeters.'],
  ladungsschaufel:['Ladungslöffel mit Isoliergriff','Flache Metallfläche an einem durchsichtigen, isolierenden Griff.','Die kleine Kontaktfläche nimmt beim Berühren eines geladenen Leiters Ladung auf. Mit ihr lässt sich eine Ladungsprobe zum Elektroskop transportieren.'],
  probekugel:['Probekugel auf Isoliergriff','Leitende Kugel auf einem transparenten Stab.','Auf einer einzelnen leitenden Kugel verteilt sich die Ladung bei großem Abstand zu anderen Körpern nahezu gleichmäßig.']
};
const VERSUCH = {influenz:'wimshurst',volt7:'wimshurst',elektroskop:'ladung',plattenkondensator:'wimshurst',bandgenerator:'bandgenerator',siemens:'schnellentladung',drahtkorb:'schnellentladung',glimmlampe:'wimshurst',kippkontakt:'wimshurst',papierbueschel:'bandgenerator',ladungsschaufel:'ladung',probekugel:'ladung'};
export function datenblatt(t, eintrag = daten[t.modell]) {
  if (!eintrag) return;
  const id = 'sammlung-' + t.modell;
  lehr.unterlagen[id] ||= [...eintrag,...eintrag[3] || !VERSUCH[t.modell] ? [] : [VERSUCH[t.modell]]];
  t.u = [id,...t.u.filter(k=>k.startsWith('sammlung-'))];
}
// Lage auf der Ebene der Schrankfront aus der Mitte des Ausschnitts
export function fach(t) {
  if (t.bogen.stand) return t.bogen.s.drin.getWorldPosition(new THREE.Vector3()); // steht als Körper im Fach (fachkoerper.js)
  const {P,s} = t.bogen, [x,y,b,h] = t.r, d = P.strahl(x+b/2,y+h/2);
  return s.drin.localToWorld(new THREE.Vector3(...P.C.map((c,i)=>c - P.C[2]*d[i]/d[2])));
}
// Sichtlagerkästen. Die Einlagen sind dieselben Einzelgeräte wie in der Hand.
neueMaterialien({lagerblau:{color:'#13559a',roughness:.35},lagerhell:{color:'#abd4ea',roughness:.42}});
// Was noch da ist, als Teil des Behälters zeichnen; ort liefert [x, y, z, Drehung um y, Neigung um x]
function einlegen(s,inhalt,ort){
  (inhalt||[]).forEach((t,i)=>{
    if(t.fort||t.draussen)return;
    const q=new Sammler(s.raum),[x,y,z,a=0,b=0]=ort(t,i);MODELLE[t.modell].baue(q,0,{...t.extra,imKasten:true});
    for(const [name,l] of Object.entries(q.teile)) for(const geo of l)s.dazu(name,geo,x,y,z,b,a,0);
  });
}
// Kästen nach dem Foto 026/141559: Platz auf dem Schrankfoto → Farbe, Breite, Tiefe, Höhe; offen: vorn niedrig
const KASTEN={12:['esKiste',.318,.346,.13],14:['lagerblau',.15,.32,.1,1],15:['lagerblau',.205,.34,.1,1],16:['lagerblau',.15,.34,.1,1],17:['lagerhell',.19,.346,.112],18:['rzGruen',.115,.2,.085,1]};
const PLATZ={
  12:{glimmlampe:i=>[-.03+i*.004,.09-.014*i,-.03+i*.055,.25-i*.3],papierbueschel:()=>[-.098,.062,-.06,.1,PI/2],katzenfell:()=>[.055,.05,-.018,.12]},
  14:{kippkontakt:()=>[-.008,.036,-.085,.3]},
  15:{reibstab:()=>[.02,.06,.055,1.15,0]},
  16:{reibstab:i=>[-.045+i*.03,.031+(i%2)*.008,.0,PI/2+(i-1.5)*.04]},
  17:{ladungsschaufel:i=>[-.028+i*.022,.034+i*.012,.025-i*.03,-PI/2+.36+i*.12],probekugel:i=>[-.018+(i-2)*.082,.02,-.055,-PI/2+.16]},
  18:{katzenfell:()=>[.002,.05,.0,.6]}
};
MODELLE.elektrokiste={
  baue(s,_,{inhalt,platz}){
    const [m,B,T,H,offen]=KASTEN[platz], voll=!offen, V=H*.42;
    s.kasten(m,B-.01,.006,T-.01,0,.003,0).kasten(m,B,H,.004,0,H/2,-T/2).kasten(m,B-.004,voll?H:V,.004,0,(voll?H:V)/2,T/2).kasten(m,B+.008,.007,.013,0,voll?H:V,T/2+.002).kasten(m,B+.006,.007,.012,0,H,-T/2);
    const f=new THREE.Shape();
    f.moveTo(-T/2,0);f.lineTo(T/2,0);if(voll)f.lineTo(T/2,H);else{f.lineTo(T/2,V);f.lineTo(T/2-.045,H);}f.lineTo(-T/2,H);f.closePath();
    for(const v of seiten){
      const x=v*(B/2-.002);
      s.dazu(m,new THREE.ExtrudeGeometry(f,{depth:.004,bevelEnabled:false}),x+.002,0,0,0,-PI/2);
      s.kasten(m,.012,.007,voll?T+.012:T-.04,x+v*.002,H,voll?0:-.022);
      if(voll)for(const z of [-.3,.3])s.kasten(m,.005,H-.012,.006,x+v*.003,H/2,z*T);
    }
    if(platz===12){for(const v of seiten)s.kasten(m,.05,.012,T+.004,v*(B/2-.03),.006,0);s.kasten(m,.11,.014,.012,0,H-.012,T/2+.005);}
    if(platz===18)bild(s,'rzSchild',.05,.0105,0,V*.42,T/2+.0024);else if(offen)s.kasten(m,.07,.012,.003,0,V*.4,T/2+.0025);
    kastenfuellung(s,platz,B,T);
    const zahl={};einlegen(s,inhalt,t=>(PLATZ[platz][t.modell]||(()=>[0,.02,0]))(platz===17?inhalt.indexOf(t):(zahl[t.modell]=(zahl[t.modell]??-1)+1)));
  }
};
// Ein einzelnes Teil in eine Kiste legen. Es wird wie jedes andere Lehrmittel genommen und zurückgelegt.
const KISTEN = ['drahtkorb','elektrokiste','mechanikkasten','holzkiste','phycon','mec2','setzkasten','oelkiste','tikarton','wekoffer','wespaltkasten','hspkarton'];
export function einlage(app, kiste, n, modell, extra) {
  const drin = new THREE.Group();
  app.welt.add(drin);
  const t = {n,form:n,u:[],modell,extra,stufe:0,platz:0,draussen:false,kiste};
  t.bogen = {stand:true,s:{drin},teile:[t],laden:async()=>{
    drin.position.copy(kiste.draussen && kiste.koerper ? kiste.koerper.position : fach(kiste));
  },zeige:()=>{
    if(KISTEN.includes(kiste.modell) && kiste.koerper && (kiste.ort?.rt||kiste.ort?.x!==undefined||lehr.hand===kiste)) lehr.stelleUm(kiste,kiste.stufe);
    else kiste.bogen.neu?.();
    app.unruhe();
  }};
  lehr.teile.push(t); (kiste.inhalt ||= []).push(t);
  return t;
}
export function bestueckeKisten(app) {
  const fach3 = lehr.teile.filter(t=>t.bogen.bild==='122113');
  const box = i => fach3.find(t=>t.platz===i);
  const inhalt = (i, n, modell, farbe, mehr) => einlage(app, box(i), n, modell, {farbe,...mehr});
  inhalt(0,'Siemens-Becherkondensator · 60 µF','siemens');
  for(const n of [1,2]) inhalt(12,'Glimmlampe '+n,'glimmlampe');
  inhalt(12,'Papierbüschel','papierbueschel');
  inhalt(12,'Katzenfell','katzenfell');
  inhalt(14,'Schalter','kippkontakt');
  inhalt(15,'Reibstab · Hartgummi','reibstab','rzPvc',{l:.2});
  for(const n of [1,2,3]) inhalt(16,'Acrylglasstab '+n,'reibstab');
  inhalt(16,'Reibstab · rot','reibstab','rot');
  for(const n of [1,2]) inhalt(17,'Ladungsschaufel '+n,'ladungsschaufel',n>1?'schwarz':'rot');
  inhalt(17,'Probekugel · silberfarben','probekugel','chrom');
  inhalt(17,'Probekugel · dunkel','probekugel','rzKupfer');
  inhalt(18,'Fensterleder','reibleder');
  inhalt(18,'Kleines Fellstück','katzenfell',null,{klein:1});
  for(const k of fach3) if(k.inhalt){
    if(k.platz) k.modell='elektrokiste';
    k.extra={inhalt:k.inhalt,platz:k.platz};
  }
  for(const t of lehr.teile) datenblatt(t);
  for(const t of fach3) if(t.inhalt) t.u = [...new Set([...t.inhalt.flatMap(q=>q.u),...t.u])];
}
