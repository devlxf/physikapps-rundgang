// Im gestarteten freien Rundgang ausführen. Räumt für den Tourstart die Tische ab.
// await import('./werkzeuge/pruefe_tour_browser.mjs').then(m=>m.pruefe())
import { raeumeAlles } from '../js/grundzustand.js';
import { tour, tourSchritt } from '../js/tour.js';
import { sprecher } from '../js/sprecher.js';
import { teile, stelleHin } from '../js/lehrmittel.js';

function pruefeWert(ok,fehler){if(!ok)throw new Error(fehler);}
export async function pruefe(){
  const a=window.rundgang;
  pruefeWert(!tour.laeuft&&!a.escape.laeuft,'Im freien Rundgang starten');
  raeumeAlles(a);
  const t=teile.find(t=>t.modell==='fahrbahn'&&!t.draussen&&!t.fort);
  await t.bogen.laden();
  // Den ersten Ladeschritt laufen lassen. Die Bilddekodierung ist noch ausstehend.
  const aufbau=stelleHin(t,{raum:'A314',x:2.86,z:3.1,y:.752,g:0});
  await Promise.resolve();
  pruefeWert(tour.starte(false),'Tourstart während des Aufbaus');
  try {
    const lauf=tour.stand;
    lauf.pause=true;
    pruefeWert(!await aufbau&&!t.draussen&&!t.raum,'Rollenfahrbahn nach dem Aufräumen wieder erschienen');
    lauf.pause=false;
    const text=document.querySelector('#fuehrung p');
    // Simulierte Zeit, ohne die Audiodateien in Echtzeit abzuwarten.
    let anfang,ende;
    for(let i=0;i<6000&&!lauf.fertig;i++){
      sprecher.schweige();
      tourSchritt(.05);
      if(text.dataset.t==='bahn'&&lauf.halt>0)anfang=a.steuerung.gier;
      if(text.dataset.t==='pult'&&ende===undefined)ende=a.steuerung.gier;
    }
    const winkel=(ende-anfang)*180/Math.PI;
    pruefeWert(winkel>45&&winkel<140,'Schwenk zum Lehrerplatz '+winkel+'°');
    for(let i=0;i<600;i++)tourSchritt(.05);
    pruefeWert(tour.stand===lauf&&lauf.fertig&&!document.querySelector('#endlich').hidden,'Die Tour wartet am Ende nicht');
    document.querySelector('#nochmal').click();
    pruefeWert(tour.stand&&tour.stand!==lauf&&!tour.stand.fertig,'Neustart über Noch einmal');
    return 'Tourstart beim Laden, Schwenk um '+Math.round(winkel)+'°, Endauswahl und manueller Neustart geprüft.';
  } finally {tour.uebernimm();}
}
