// Im freien Rundgang mit import('./werkzeuge/pruefe_vorbereitung_browser.mjs').then(m=>m.pruefe()).
// Alle vorbereiteten Versuche werden für den Inventartest kurz abgebaut.
import * as THREE from 'three';
import { schraenke,schalte } from '../js/schrank.js';
import { raeumeAlles,stelleVersucheBereit } from '../js/grundzustand.js';
import * as L from '../js/lehrmittel.js';
import { fachSchritt } from '../js/fachkoerper.js';
const ok=(b,w)=>{if(!b)throw Error(w);};
const warte=()=>new Promise(requestAnimationFrame);
function grenzen(g){
  const b=new THREE.Box3().setFromObject(g.parent.children.find(n=>n.isGroup));
  return b.applyMatrix4(g.parent.parent.matrixWorld.clone().invert());
}
async function pruefeSchrank(s){
  const id=s.id;
  schalte(s,1);
  for(let n=0;n<100;n++)if(!fachSchritt())break;
  await warte();
  ok(!s.fotos.length,id+' hat noch ein Foto im Fach');
  s.drin.updateWorldMatrix(true,true);
  const boxen=[],namen=[];
  for(const griff of s.stehend){
    const t=griff.userData.aktion.teil;
    ok(t?.bogen.stand&&!t.fort&&!t.draussen&&griff.parent.children.find(n=>n.isGroup)?.visible,'Fehlender Körper '+t?.n);
    const b=grenzen(griff);
    ok(b.min.x>=0&&b.max.x<=s.daten.b&&b.min.z>=-s.daten.t&&b.max.z<0&&b.min.y>=0&&b.max.y<s.daten.h,t.n+' außerhalb');
    for(const y of s.daten.boeden)ok(b.min.y>=y||b.max.y<=y-.019,t.n+' im Brett');
    for(const [alt,n] of boxen)ok(!b.intersectsBox(alt),t.n+' schneidet '+n);
    boxen.push([b.expandByScalar(-.0002),t.n]);namen.push(t.modell);
  }
  const zaehle=k=>namen.filter(n=>n===k).length;
  if(id==='A315-1')ok(zaehle('sps1540')===5&&zaehle('netz671')===2&&zaehle('vorLeuchte')===3,'Netzgeräte');
  else if(id==='A315-2')ok(zaehle('vorFunktion')===2&&zaehle('hm205')===1&&zaehle('cassy')===3&&zaehle('ggPower')===1&&zaehle('ggDisplay')===1&&zaehle('mobilcassy')===2,'CASSY');
  const stapel=s.stehend.filter(g=>g.userData.aktion.teil.modell===(id==='A315-1'?'sps1540':'vorFunktion'));
  if(id==='A313-N1')ok(namen.filter(n=>/^samR[0-7]$/.test(n)).length===8&&zaehle('samGlimm')&&zaehle('samGas')&&zaehle('samZelle'),'A313 Elektronik');
  if(id==='A313-O2')ok(zaehle('samKoelsch')===2&&zaehle('samEinsaetze')&&zaehle('samScope'),'A313 Elektroden');
  const unten=stapel[0]?.parent.position.y,oben=stapel[1]?.parent.position.y;
  for(const griff of s.stehend){
    const t=griff.userData.aktion.teil;
    await L.nimm(t);
    ok(L.hand===t&&t.draussen&&!griff.parent.children.find(n=>n.isGroup).visible,'Entnahme '+t.n);
    if(griff===stapel[0])ok(oben>unten&&stapel[1].parent.position.y===unten,'Stapel rückt nicht nach');
    L.legeZurueck(t,true);
    await Promise.resolve();
    ok(!L.hand&&!t.draussen&&griff.parent.children.find(n=>n.isGroup).visible,'Rückgabe '+t.n);
    ok(stapel[1]?.parent.position.y===oben,'Stapel zurück');
  }
  schalte(s,0);
  return namen.length;
}
async function pruefePlatte(a){
  const v=a.versuchsliste;
  a.springe('A313');
  const teil=a.steplatz.vorrat.find(t=>t.modell==='steA3');
  await v.starteAm({teil,geraet:teil.geraet});
  const G=a.geraeteplatz.geraet;
  ok(G===a.steplatz&&G.v.id==='stefrei'&&G.steckfeld,'Freie Steckplatte direkt am Schrank');
  const f=G.steckfeld;
  const wahl=(name,k)=>G.felder.find(f=>f.name===name).stelle(k);
  const taste=t=>G.felder.flatMap(f=>f.art==='knoepfe'?f.liste:[]).find(k=>k.text()===t).tun();
  const feld=G.felder.find(f=>f.art==='bild'&&f.klick);
  const druck=n=>feld.klick(30+40*(n%8),47+40*(n>>3));
  taste('Leeren');wahl('Bauteil',3);druck(10);druck(13);
  ok(!f.teile.length&&f.info,'Ungültige Steckposition');
  druck(11);
  wahl('Anschluss',0);druck(10);druck(11);
  wahl('Anschluss',2);druck(10);druck(11);
  G.an=true;G.neu();
  ok(f.teile.length===5&&Math.abs(G.messungSTE().I-.06)<1e-8&&G.messungSTE().V===6,'Lampenstrom');
  wahl('Kabel',3);druck(11);
  ok(G.messungSTE().V==null,'Leitung abziehen');
  taste('Rückgängig');ok(G.messungSTE().V===6,'Rückgängig');
  taste('Beispiel Lampe');G.neu();druck(9);G.neu();ok(G.messungSTE().I===0,'Schalter');
  taste('Beispiel Teiler');G.neu();ok(G.messungSTE().V===3,'Spannungsteiler');
  const teiler=f.teile;
  wahl('Quelle',1);G.neu();
  for(const name of ['vorFunktion','hm205'])ok(G.einzeln.some(t=>t.modell===name&&t.bogen.schrank.id==='A315-2'&&t.fort),'A315 '+name);
  for(const form of [0,1,2]){
    wahl('Signal',form);G.neu();
    const r=G.messungSTE();ok(Math.abs(r.V-3)<.001&&r.ausgang.length===256,'Effektivwert '+form);
  }
  wahl('Quelle',0);G.neu();
  ok(teiler===f.teile&&G.messungSTE().V===3,'Zurück zu Gleichspannung');
  const k=G.t.koerper,anzahl=k.userData.netze.length;
  for(let i=0;i<5;i++){
    taste('Leeren');G.neu();
    for(let j=0;j<4;j++){wahl('Weitere Bauteile',j);druck(2*j);druck(2*j+1);}
    G.neu();taste('Beispiel Teiler');G.neu();
  }
  ok(k.userData.netze.length===anzahl,'Alte Leitungen nicht freigegeben');
  const gespeichert=G.steckfeld.teile;G.waehle(0);G.waehle(4);
  ok(G.steckfeld.teile===gespeichert&&G.T.modelle[4].platte.visible,'Variante wechseln');
  taste('Leeren');G.neu();
}
export async function pruefe(){
  const a=window.rundgang;
  ok(!a.tour?.laeuft&&!a.escape?.laeuft&&!L.hand,'Im freien Rundgang mit freien Händen starten');
  const bereit=!a.aufgeraeumt;
  raeumeAlles(a);
  try{
    let anzahl=0;
    for(const id of ['A313-N1','A313-O2','A313-N3','A313-N4','A315-1','A315-2'])anzahl+=await pruefeSchrank(schraenke.find(s=>s.id===id));
    await pruefePlatte(a);
    return anzahl+' Geräte und Gruppen, Fachgrenzen, Stapel, Entnahme, Rückgabe und freie Steckplatte geprüft.';
  }finally{
    for(const s of schraenke)if(s.soll)schalte(s,0);
    raeumeAlles(a);
    if(bereit)stelleVersucheBereit(a);
  }
}
