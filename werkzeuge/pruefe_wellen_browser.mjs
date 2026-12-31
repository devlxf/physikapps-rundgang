// Im gestarteten freien Rundgang mit Ton ausführen:
// await import('./werkzeuge/pruefe_wellen_browser.mjs').then(m=>m.pruefe())
// Der Test baut die Versuche anschließend wieder in der freien Anordnung auf.
import { raeumeAlles, stelleVersucheBereit } from '../js/grundzustand.js';
import { saele } from '../js/terminals.js';
import * as lehr from '../js/lehrmittel.js';
import { tonraum } from '../js/ton.js';

function pruefeWert(ok,fehler){if(!ok)throw new Error(fehler);}
const bild=()=>new Promise(requestAnimationFrame);
async function warte(test,fehler){
  const ende=performance.now()+24000;
  while(!test()){
    pruefeWert(performance.now()<ende,fehler);
    await bild();
  }
}

export async function pruefe(){
  const a=window.rundgang,{versuchsliste:L,geraeteplatz:P,induktion316:I}=a;
  const B=a.beamer.A316,monitor=saele.A316.schirm.m.material;
  const frei=async()=>{
    await warte(()=>I.steht&&a.impuls.steht&&a.bandschleifer.steht&&a.roentgenplatz.steht,'Die Raumvorbereitung fehlt.');
    pruefeWert(a.moebel.filter(t=>t.raum==='A316'&&t.stapel).length===36,'Stühle in A316');
    pruefeWert(a.wellenwanne.t.ort.z===20.25&&a.seilwellen.t.ort.x===6.56,'Position der Wellengeräte');
    pruefeWert(a.messmikrofon.t.ort.rt.plan.art==='rolltisch'&&a.messmikrofon.raum==='A315','Messplatz in A315');
  };
  pruefeWert(!lehr.hand&&!P.offen&&!a.aufgeraeumt,'Im freien Rundgang mit leeren Händen starten.');
  await frei();
  // Die Qualitätswahl darf das zuletzt gezeichnete Bild nicht vor dem nächsten Frame löschen.
  const gl=a.renderer.getContext(),pixel=()=>{
    const p=new Uint8Array(4);
    gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
    return p.join();
  };
  a.setzeGuete('spar');await bild();
  for(const stufe of ['hoch','spar']){
    const vorher=pixel();a.setzeGuete(stufe);
    pruefeWert(vorher!=='0,0,0,0'&&vorher===pixel(),'Zeichenpuffer beim Qualitätswechsel geleert');
    await bild();
  }
  a.springe('A315');
  const besen=lehr.teile.find(t=>t.modell==='handfeger');
  await lehr.nimm(besen);pruefeWert(lehr.hand===besen,'Handfeger lässt sich nicht nehmen');
  lehr.legeZurueck(besen,true);
  await L.starte('ultradoppel');
  const U=P.geraet;
  pruefeWert(U===a.schalllabor&&B.quelle===U.lab&&monitor.map===U.lab&&B.frei,'CASSY Lab am Lehrerplatz');
  U.an=U.auto=true;U.x=-60;
  for(let i=0;i<101;i++)U.zeigen(U.T,.12);
  pruefeWert(U.aufnahme.length===481&&U.aufnahme[240][0]===0&&U.aufnahme.at(-1)[0]===60,'Messfahrt am Goniometer');
  U.waehle(1);
  pruefeWert(!U.aufnahme.length&&U.v.id==='ultraeinzel','Alte Messpunkte beim Blendenwechsel');
  P.schliesse();
  pruefeWert(B.quelle===I.schirm&&monitor.map===I.schirm,'Rückkehr zur Induktion');
  const teile=a.lautsprecherpaar.sensoren;
  for(const modell of ['phywe03543','mikrofonetui']){
    const t=teile.find(t=>t.modell===modell),direkt=modell==='phywe03543';
    pruefeWert(t.u.includes('schallpaar'),'Geräteblatt '+modell);
    await L.ausFach('schallpaar',t);
    await bild();
    const V=P.geraet;
    pruefeWert(V===a.lautsprecherpaar&&V.T.volt.visible===direkt&&V.T.oszi.visible!==direkt,'Messweg '+modell);
    pruefeWert(V.einzeln.includes(t)&&V.einzeln.some(q=>q.modell==='tongenerator'),'Gerätebestand '+modell);
  }
  await L.starte('mwabstand');
  const M=P.geraet;
  M.an=true;M.zeigen(M.T,.02);pruefeWert(M.T.klang==='triangle'&&M.ton,'Interne Modulation');
  M.waehle(9);pruefeWert(M.T.generator.visible&&!M.T.am.visible&&M.einzeln.some(t=>t.modell==='s12'),'Sinusgenerator');
  M.waehle(10);M.an=true;
  pruefeWert(M.T.am.visible&&!M.T.generator.visible,'Mikrofon zur Sprachübertragung');
  const kontext=tonraum();
  await warte(()=>{
    const f=M.sprache?.ausschnitt();
    return kontext?.state==='running'&&f&&Array.from({length:600},(_,i)=>f(i*.01)).some(y=>Math.abs(y)>.05);
  },'Kein Sprachsignal. Ist der Browserton freigegeben?');
  P.schliesse();pruefeWert(!M.sprache,'Durchsage läuft weiter');
  await L.starte('michelson');
  const V=P.geraet;
  V.an=true;
  await warte(()=>V.laeuft&&V.steck===1,'Versorgung am Deckenterminal');
  pruefeWert(V.einzeln.some(t=>t.modell==='laserrot'),'Roter Laser fehlt');
  P.schliesse();
  for(const tafel of B.T.blaetter)tafel.schiebe(3);
  I.hole();
  await warte(()=>B.frei&&B.an&&B.quelle===I.schirm,'Tafeln verdecken die Projektion');
  P.schliesse();
  raeumeAlles(a);
  pruefeWert(!a.moebel.some(t=>t.raum==='A316'&&t.stapel)&&!a.impuls.steht&&!I.steht,'Aufräumen fehlgeschlagen');
  stelleVersucheBereit(a);
  await frei();
  return 'Raumaufbau, Bildpuffer, Handfeger, CASSY, beide Messwege, Ton, Laser, Projektion und Wiederaufbau geprüft.';
}
