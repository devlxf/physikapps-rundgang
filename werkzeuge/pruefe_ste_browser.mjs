// Im freien Rundgang mit Ton über import('./werkzeuge/pruefe_ste_browser.mjs').then(m=>m.pruefe()).
// Stellt danach die vorgegebene Belegung der Tische wieder her.
import { raeumeAlles,stelleVersucheBereit } from '../js/grundzustand.js';
import * as lehr from '../js/lehrmittel.js';
import { tour } from '../js/sprecher.js';
import { tonraum } from '../js/ton.js';
import { STE } from '../js/stephysik.js';

const ok=(b,grund)=>{if(!b)throw Error(grund);};
const bild=()=>new Promise(requestAnimationFrame);
export async function pruefe(){
  const a=window.rundgang,{versuchsliste:L,geraeteplatz:P,kehrdienst:K,statik:S}=a;
  ok(!a.tour?.laeuft&&!a.escape?.laeuft&&!lehr.hand,'Mit freien Händen starten');
  const kontext=tonraum();
  const audio=Object.values(tour.ton).map(n=>'tour/'+n).concat('mikrowelle.wav','sauber.mp3');
  ok(audio.length===21,'Tondateien fehlen');
  await Promise.all(audio.map(async n=>{
    const r=await fetch('./assets/ton/'+n);
    ok(r.ok&&(await kontext.decodeAudioData(await r.arrayBuffer())).duration>2,n);
  }));
  P.schliesse();
  L.zeige();
  const d=document.querySelector('#versuche'),suche=d.querySelector('input');
  suche.focus();
  suche.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL',key:'l',bubbles:true}));
  suche.value='Leitz';suche.dispatchEvent(new Event('input'));
  ok(d.open&&d.querySelector('.liste').textContent.includes('Ploemopak'),'Texteingabe in der Versuchssuche');
  d.close();await bild();
  raeumeAlles(a);
  try{
    a.springe('A315');
    await lehr.nimm(K.paar);K.schritt(.02);
    ok(lehr.hand===K.paar&&K.funde.length===2,'Kehrset');
    for(const f of K.funde){
      a.springe(f.raum);
      ok(f.papier.visible&&f.griff.userData.aktion.raeume.includes(f.raum),'Papier '+f.raum);
      f.griff.userData.aktion.tun();
      for(let j=0;j<24;j++)K.schritt(.1);
      ok(!K.aktiv&&f.weg&&!f.papier.visible&&!f.blech.visible&&K.paar.koerper.visible,'Ablauf '+f.raum);
    }
    lehr.legeZurueck(K.paar,true);K.schritt(.02);
    for(const f of a.loescher){
      a.springe(f.raum);f.hole();ok(P.geraet===f,'Löscher '+f.raum);
      f.felder[1].liste[2].tun();ok(f.tipp().includes('nur im Brandfall'),'Hinweis');
      P.schliesse();
    }
    await L.starte('statik');ok(!S.mitTafel&&!S.brett.fort,'Standardaufbau mit Klemmen');
    await L.starteAm({teil:S.brett,geraet:S.brett.geraet});ok(S.mitTafel,'Tafelgerät direkt');
    await L.starteAm({teil:S.koffer,geraet:S.koffer.geraet});ok(!S.mitTafel,'Wechsel zum Koffer');
    await L.starte('ohpfolie');ok(P.geraet.seite===1&&P.geraet.t.ort.x>6,'OHP neben Tafel');
    for(const id of ['hoerweg','schallpaar']){
      await L.starte(id);ok(P.geraet.t.ort.z<=20.4,id+' steht am Schrank');
    }
    await L.starte('ploemopak');
    const F=P.geraet;
    F.an=true;const alt=F.hell();
    F.drehe();F.neu();
    ok(alt>.5&&F.hell()<.05,'Filterwechsel');
    const liste=L.ausSchrank('A313-N1').map(v=>v.id);
    for(const [i,v] of STE.entries()){
      ok(liste.includes(v.id),'Schrankzuordnung '+v.id);
      await L.starte(v.id);
      const G=P.geraet;
      G.an=true;G.neu();
      ok(G.raum==='A313'&&G.v.id===v.id&&G.T.modelle.every((m,j)=>m.platte.visible===(i===j)),v.id);
      const hat=(id,m)=>G.einzeln.filter(t=>t.bogen.schrank.id===id&&(!m||m===t.modell)&&t.fort).length;
      ok(hat('A313-N1')>=3&&hat('A314-5','vc272')===2,'Entnahme '+v.id);
      ok(i===2||i===3?hat('A315-2','vorFunktion')===1:hat('A314-6','ps2403')===1,'Quelle '+v.id);
      ok(hat('A313-O2','samScope')===(i===2?1:0),'Oszilloskop '+v.id);
      if(!i){
        G.last=4;G.neu();
        ok(G.T.modelle[0].a[2].lampe.visible&&G.messungSTE().U2<1,'Lampenzweig');
      }
    }
    P.schliesse();a.steplatz.abbauen();
    const t=a.steplatz.vorrat.find(t=>t.modell==='steLade2');
    await L.starteAm({teil:t,geraet:t.geraet});
    ok(P.geraet.v.id==='stediode','Direktwahl am Einschub');
  }finally{
    P.schliesse();if(lehr.hand)lehr.legeZurueck(lehr.hand,true);
    raeumeAlles(a);stelleVersucheBereit(a);
  }
  return '21 Tondateien, Suche, Kehrdienst, Löscher, Tischklemmen, Projektor, Schallplätze, Ploemopak und STE geprüft.';
}
