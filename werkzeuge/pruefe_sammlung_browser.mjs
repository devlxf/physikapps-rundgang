// Im gestarteten freien Rundgang mit import('./werkzeuge/pruefe_sammlung_browser.mjs').then(m=>m.pruefe())
import { helligkeit } from '../js/tageszeit.js';
import { VERSUCHE } from '../js/versuchsliste.js';
import { raeumeAlles,stelleVersucheBereit } from '../js/grundzustand.js';
import { Vector3 } from 'three';
const ok=(b,w)=>{if(!b)throw Error(w);};
const bild=()=>new Promise(requestAnimationFrame);
export async function pruefe(){
  const a=window.rundgang,{versuchsliste:L,geraeteplatz:P}=a,modus=a.tageszeit;
  const bereit=!a.aufgeraeumt;
  const feld=name=>P.geraet.felder.find(f=>f.name===name);
  const taste=t=>P.geraet.felder.flatMap(f=>f.art==='knoepfe'?f.liste:[]).find(k=>k.text()===t).tun();
  P.schliesse();raeumeAlles(a);
  try{
    for(const mode of ['nacht','tag','auto']){
      a.setzeZeit(mode);
      ok(Math.abs(a.hell-(mode==='auto'?helligkeit(Date.now()):Number(mode==='tag')))<.001,mode);
    }
    for(const [raum,S] of Object.entries(a.saele)){
      a.springe(raum);
      const q=S.terminals.find(q=>q.antrieb&&!q.antrieb.versuche?.size),antrieb=q.antrieb;
      const andere=S.antriebe.filter(b=>b!==antrieb),alt=andere.map(b=>b.soll);
      ok(a.griffe.includes(q.hub)&&q.hub.userData.aktion.reichweite===2.25,'Terminalgriff');
      antrieb.ist=antrieb.soll=1;antrieb.stelle();
      a.steuerung.setze(q.t.x+1.18,q.t.z,Math.PI/2,0);
      a.unruhe(900);await bild();await bild();
      const p=q.hub.getWorldPosition(new Vector3()).project(a.kamera);
      const griff=a.zielAt(innerWidth*(p.x+1)/2,innerHeight*(1-p.y)/2);
      ok(griff===q.hub.userData.aktion,'Treffer am Kopf '+raum+' '+griff?.text?.());
      griff.tun();antrieb.schritt(2);
      ok(antrieb.ist<1&&antrieb.soll===0,'Hochfahren');
      griff.tun();ok(antrieb.ist===antrieb.soll,'Stopp');
      griff.tun();antrieb.schritt(6);
      ok(antrieb.ist===1&&andere.every((b,i)=>b.soll===alt[i]),'Einzelfahrt '+raum);
      griff.tun();antrieb.schritt(6);
    }
    await L.starte('mikroskop');
    taste('Durchs Okular schauen');feld('Präparat').stelle(1);taste('Einschalten');
    const F=P.geraet;
    F.neu();await bild();
    ok(F.nah&&F.an&&F.T.praeparat?.width===1408,'Zwiebelhaut');
    for(let i=0;i<3;i++){
      feld('Objektiv').stelle(i);feld('Feintrieb').stelle(51+i*2);F.neu();await bild();
      ok(F.T.bild.startsWith(i+',1,'),'Objektiv '+i);
    }
    taste('Zurück zum Tisch');
    await L.starte('kristallanalyse');
    const G=P.geraet;
    taste('Einschalten');G.zeigen(G.T,3);
    ok(G.kurve.size===121,'Startspektrum');
    const probe=feld('Kristall');
    for(let i=1;i<probe.werte.length;i++){
      probe.stelle(i);ok(G.auto&&G.kurve.size===1,'Kristallwechsel');
      G.zeigen(G.T,5);G.start();
      ok(!G.auto&&G.kurve.size===201,'Messfahrt angehalten');
      G.start();G.zeigen(G.T,10);
      ok(G.kurve.size===521&&!G.auto,'Spektrum vollständig');
      for(const [j,y] of G.kurve)ok(y===G.rate(j/10),'Fremder Messpunkt');
    }
    taste('Neu messen');feld('Glanzwinkel θ').stelle(31);
    ok(G.kurve.size===271&&!G.auto,'Manuelle Messung');
    await L.starte('magnetenergie');
    const E=P.geraet;E.umschalten();E.zeigen(E.T,4);const I=E.I;
    ok(I>.07&&I<.08,'Spule laden');
    E.umschalten();E.zeigen(E.T,.2);
    ok(E.I<I&&E.I>0&&E.T.licht.material.opacity>0,'Aufleuchten');
    E.zeigen(E.T,6);
    ok(E.I===0&&!E.T.licht.material.opacity,'Impulsende');
    return VERSUCHE.length+' Versuche. Tageszeit, beide Terminalsäle, Zwiebelhaut, Kristallwechsel und Magnetenergie geprüft.';
  }finally{
    P.schliesse();a.setzeZeit(modus);raeumeAlles(a);
    if(bereit)stelleVersucheBereit(a);
  }
}
