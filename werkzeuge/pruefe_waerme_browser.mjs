// Im freien Rundgang mit import('./werkzeuge/pruefe_waerme_browser.mjs').then(m=>m.pruefe())
import { Box3, Vector3 } from 'three';
import { setze } from '../js/beweglich.js';
import { WAERME } from '../js/thermodynamik.js';
import { praep } from '../js/praeparate.js';
import { teile } from '../js/lehrmittel.js';
import { versuchAm } from '../js/versuchsliste.js';
import { raeumeAlles,stelleVersucheBereit } from '../js/grundzustand.js';
const ok=(b,w)=>{if(!b)throw Error(w);};
const bild=()=>new Promise(requestAnimationFrame);
export async function pruefe(){
  const a=window.rundgang,{versuchsliste:L,geraeteplatz:P,franckhertz:F,gasplatz:H,waermeplatz:W}=a;
  const taste=(g,t)=>g.felder.flatMap(f=>f.art==='knoepfe'?f.liste:[]).find(k=>k.text()===t).tun();
  const feld=(g,n)=>g.felder.find(f=>f.name===n);
  P.schliesse();
  try{
    const beginn=performance.now();
    while((!H.steht||!F.steht)&&performance.now()-beginn<30000)await bild();
    ok(H.steht&&H.antrieb===1&&H.T.box.visible&&!H.T.spulen.visible,'Modellgas mit Lautsprecher');
    ok(F.steht&&Math.sin(F.t.ort.g)>.99,'Franck-Hertz vom Gang sichtbar');
    raeumeAlles(a);
    const bahn=teile.find(t=>t.lkbahn&&t.modell==='lkbahn').bogen.s.drin.children[0];
    const y=new Box3().setFromObject(bahn).min.y;
    ok(bahn.visible&&Math.abs(y)<.0001,'Luftkissenbahn auf dem Boden bei '+y);
    for(const t of W.vorrat){
      const v=WAERME.find(v=>v.teile.includes(t.modell));
      ok(t.u.length&&versuchAm({teil:t,geraet:t.geraet})?.id===v.id,'Zuordnung '+t.modell);
    }
    for(const [i,v] of WAERME.entries()){
      await L.starte(v.id);
      ok(P.geraet===W&&W.art===i&&W.T.szenen[i].g.visible&&W.T.szenen.filter(s=>s.g.visible).length===1,v.id+' Aufbau');
      ok(W.einzeln.length===1&&v.teile.includes(W.einzeln[0].modell),v.id+' Material');
      feld(W,'Blick').stelle(1);ok(W.blick().breite<.5,v.id+' Detail');
      if(i===4){
        const t=W.t.ort.rt,{x,z,w}=t;
        const stecker=W.innen.children.find(g=>g.visible&&Math.abs(g.position.z+1.201)<.001);
        const dose=new Vector3(12.131,.81,5.31);
        const sitz=()=>stecker?.getWorldPosition(new Vector3()).distanceTo(dose)<.0001;
        try{
          ok(sitz(),'Stecker an der Medienzelle');
          setze(t,x-.08,z+.04,w);W.zieheKabel();
          ok(sitz(),'Netzkabel nach dem Verschieben');
        }finally{setze(t,x,z,w);W.zieheKabel();}
      }
      if(i===6){
        for(let j=0;j<3;j++){feld(W,'Füllung').stelle(j);taste(W,'Wägen');}
        ok(W.liste.length===3&&Math.abs(W.lese().rho-.918)<.0001,'Messreihe');
        feld(W,'Temperatur').stelle(25);ok(!W.lese().V,'Temperaturwechsel');
      }else{
        if(i===3){
          W.waehleTeil(W.vorrat.find(t=>t.modell==='dewarkorb'));
          ok(W.einzeln[0].modell==='dewarkorb'&&W.P===12,'Gefäß wechseln');
        }
        if(i===7){
          feld(W,'Messbereich').stelle(1);feld(W,'Wasserbad').stelle(100);
          ok(W.lauf===4,'Ausschnitt am Dichtemaximum');taste(W,'Zurücksetzen');
        }
        taste(W,'Start');W.zeigen(W.T,1);taste(W,'Pause');
        const t=W.lauf;W.zeigen(W.T,1);
        ok(W.lauf===t&&t>0,v.id+' Pause');
        taste(W,'Weiter');W.zeigen(W.T,20);P.schritt();
        ok(!W.an&&W.lauf===W.dauer,v.id+' Ende');
        taste(W,'Messwert eintragen');ok(W.liste.length===1&&W.liste[0].length===4,v.id+' Messwert');
        taste(W,'Zurücksetzen');ok(W.lauf===0&&!W.an,v.id+' Rücksetzen');
      }
    }
    await L.starte('mikroskop');
    const g=P.geraet;
    g.blicke();feld(g,'Präparat').stelle('1');g.neu();g.schalter.tun();
    for(let i=0;i<3;i++)for(let j=0;j<praep.length;j++){
      feld(g,'Objektiv').stelle(i);feld(g,'Präparat').stelle(String(j));g.neu();
      ok(g.T.bild===[i,j,0,0].join()&&g.T.praeparat.width===1408,'Präparat '+j+' Objektiv '+i);
    }
  }finally{P.schliesse();raeumeAlles(a);stelleVersucheBereit(a);}
  return 'Freie Aufbauten, Bodenhöhe, Gerätezuordnung, acht Wärmeversuche und 21 Okularansichten geprüft.';
}
