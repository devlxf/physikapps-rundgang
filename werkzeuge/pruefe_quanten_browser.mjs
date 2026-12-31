// Im gestarteten freien Rundgang in der Browserkonsole ausführen.
// await import('./werkzeuge/pruefe_quanten_browser.mjs').then(m=>m.pruefe())
// Der Test wechselt die Aufbauten. Anschließend wird die freie Begehung neu eingerichtet.
import { raeumeAlles, stelleVersucheBereit } from '../js/grundzustand.js';

function pruefeWert(ok,fehler){if(!ok)throw new Error(fehler);}
async function warte(test,fehler){
  const ende=performance.now()+24000;
  while(!test()){
    pruefeWert(performance.now()<ende,fehler);
    await new Promise(requestAnimationFrame);
  }
}
export async function pruefe(){
  const a=window.rundgang,{versuchsliste:L,geraeteplatz:P,beamer:B}=a;
  const bereit=()=>a.statik.steht&&a.motor.t.draussen&&a.induktion316.steht&&a.roentgenplatz.steht;
  const vorbereitet=async()=>{
    raeumeAlles(a);
    stelleVersucheBereit(a);
    await warte(bereit,'Aufbau in A314, A315 oder A316 fehlt');
    pruefeWert(a.motor.t.ort.rt===a.motor.stamm&&a.statik.t.ort.rt===a.statik.stamm,'Stammtische in A314');
    pruefeWert(a.roentgenplatz.einzeln.some(t=>t.modell==='cassy'&&t.bogen.bild==='120638'),'Sensor-CASSY aus A315 fehlt');
  };
  async function versuch(id,raum='A316',projektion=false){
    await L.starte(id);
    pruefeWert(P.offen&&P.geraet,'Aufbau '+id);
    await warte(()=>a.tafelfolge.stand[raum]?.id===id,'Tafelbild '+id);
    pruefeWert(B[raum].an===projektion&&B[raum].frei===projektion,'Beamer und Tafel bei '+id);
    return P.geraet;
  }
  pruefeWert(!a.tour?.laeuft&&!a.escape?.laeuft,'Im freien Rundgang starten');
  await vorbereitet();
  try{
    a.induktion316.abbauen();
    await versuch('lichtphase');
    await a.freiaufbau.physiksaal();
    pruefeWert(a.induktion316.steht&&!B.A316.an&&!B.A316.frei,'Die Raumvorbereitung überlagert das Tafelbild');
    const D=await versuch('digitalspektrum','A316',true);
    pruefeWert(!a.induktion316.steht&&B.A316.quelle===D.tex,'Stellplatz am Pult oder Spektrumsanzeige');
    await versuch('paulfalle');
    await versuch('digitalspektrum','A316',true);
    await versuch('induktion','A314',true);
    await versuch('statik','A314');
    await versuch('induktion','A314',true);
    for(const id of ['malteserkreuz','kreuzladung','kreuzdrehung','elektronenlinse','crossskala','gasdruck','muellerroehre']){
      const R=await versuch(id),netz=id!=='muellerroehre';
      pruefeWert(R.einzeln.some(t=>t.modell==='phywe25'&&t.bogen.bild==='122057')===netz,'Herkunft des Netzgeräts bei '+id);
      pruefeWert(R.T.netz.visible===netz&&R.T.pumpe.visible===(id==='gasdruck'),'Zubehör bei '+id);
      pruefeWert(R.T.spulen.visible===['kreuzdrehung','elektronenlinse'].includes(id),'Spulen bei '+id);
    }
    const K=await versuch('kugelschwebe');
    const feld=K.felder.find(f=>f.name==='Kräfteparallelogramm');
    feld.stelle(1);
    pruefeWert(K.kraefte&&K.mit&&K.nah,'Kräfte in der mitrotierenden Ansicht');
    feld.stelle(0);
    pruefeWert(!K.kraefte,'Kräfte ausblenden');
  }finally{await vorbereitet();}
  return 'Raumaufbau, Geräteherkunft, Röhrenzubehör, Projektionswechsel und Kräfteparallelogramm geprüft.';
}
