// Stellplätze: Schrank 2 an der Nordwand von A313 sowie die Oberschränke in A313 und A315 (Fotos vom 12. Dezember).
// x von links, Tiefe von der Vorderkante, beides Mittelpunkte. Fototeile behalten ihre Nummer.
import { einraeumen } from './schrankvorbereitung.js';
import './druckgeraete.js';
import { insFach,fototeil } from './fachkoerper.js';

export function druckschrank(app,s){
  const o=einraeumen(app,s,'122542'),u=einraeumen(app,s,'122547');
  o(0,0,.306,.2,.546,'drWaerme','Holzkoffer „Wärmelehre“');
  o(0,1,.867,.2,.415,'drMechanik','Holzkoffer „Mechanik der flüssigen und luftförmigen Körper“');
  // Hinter den Sichtkästen liegen die beiden langen Glasapparate
  o(1,2,.075,.12,.116,'drOliv','Olivgrüne Schachtel');
  for(const [j,x,id,n] of [[3,.228,'Fittinge','Sichtkasten mit Thermometern und Glasverbindern'],[4,.415,'Korken','Sichtkasten mit Korken und Glasrohr'],[5,.608,'Fassungen','Sichtkasten mit Fassungen'],[6,.79,'Glasteile','Sichtkasten mit Glasteilen']])
    o(1,j,x,.12,.18,'dr'+id,n);
  o(1,8,.9675,.12,.176,'drSchwarzkasten','Schwarzer Kasten mit Metallstäben');
  o(1,7,1.108,.13,.1,'drBlaukarton','Blauer Karton');
  o(1,null,.58,.31,1.06,'drDampfdruck','Dampfdruck-Apparat · Leybold 385 09',['dampfdruck']);
  o(1,null,.58,.428,1.0,'drSiedekolben','Siedekolben mit Steigrohr · Leybold 385 10',['siedekolben']);
  o(2,9,.17,.225,.306,'drThermometer','Kiste mit Thermometern · Leybold 382',['thermometer']);
  o(2,null,.088,.36,.13,'drLuftkugel','Luftgewichtsmesser · PHYWE 02605.02',['luftgewicht'],.17,.007);
  o(2,11,.485,.225,.321,'drScheibenkiste','Blaue Kiste mit Glasteilen');
  o(2,null,.56,.24,.13,'drVakuskop','Vakuskop · Leybold 160 23',['vakuskop'],.12,.007);
  o(2,null,.405,.11,.09,'drHgsammler','Quecksilbersammler · Leybold 306 82',['hgsammler'],.1,.007);
  o(2,12,.804,.225,.316,'drSpritzenkiste','Blaue Kiste mit Glasspritzen und Kolben');
  o(2,10,1.062,.2,.174,'drSpritzenkasten','Sichtkasten mit Glasspritzen und Gummischlauch');
  o(3,13,.17,.225,.316,'drGasschlauch','Blaue Kiste mit rotem Schlauch');
  o(3,15,.493,.225,.321,'drKolbenkiste','Blaue Kiste mit Glaskolben, Stopfen und Gummibällen');
  o(3,16,.812,.225,.316,'drSchaumkiste','Blaue Kiste mit Glasgefäßen in Schaumstoff');
  o(3,14,1.066,.2,.16,'drHahnkasten','Sichtkasten mit Glashähnen');
  u(4,8,.105,.18,.176,'drTrichterkasten','Sichtkasten mit Glastrichtern');
  u(4,7,.288,.18,.176,'drDosenkasten','Sichtkasten mit Dosen und Klebeband');
  u(4,9,.478,.15,.18,'drStyrokasten','Styroporkasten mit Flaschen');
  u(4,1,.235,.41,.09,'drMetallflasche','Metallflasche');
  u(4,null,.32,.4,.06,'drMetallflaeschchen','Kleine Metallflasche');
  u(4,2,.41,.4,.1,'drKanister','Kunststoffkanister');
  u(4,3,.505,.39,.08,'drWasserflasche','Wasserflasche');
  u(4,null,.71,.44,.36,'drSchiene','Schiene mit gelbem Schlauch');
  u(4,5,.655,.12,.15,'drHalbkugel','Magdeburger Halbkugel, Guss');
  u(4,10,.655,.28,.15,'drHalbkugelVentil','Magdeburger Halbkugel mit Hahn, Guss');
  u(4,4,.8,.3,.11,'drRohrflasche','Glasflasche mit Metallrohr');
  u(4,null,.795,.13,.13,'drBeutel','Beutel mit Glasteilen');
  u(4,null,.91,.12,.1,'drSkalenblatt','Winkelskala aus Kunststoff');
  u(4,0,.96,.4,.1,'drBarometer','Barometer');
  u(4,6,1.075,.24,.16,'drNeigungsmesser','Winkelmesser am Stativ');
  u(5,11,.13,.14,.09,'drGlasbecher','Becherglas');
}

// A313-O1: Bücher, Hefte und Ordner
export function buecherschrank(app,s){
  const o=einraeumen(app,s,'122234');
  o(1,1,.135,.2,.236,'ofBuecher','Bücherstapel · Physik für Gymnasien');
  o(1,2,.362,.19,.2,'ofNautilus','Schachtel „Nautilus“ mit Zetteln');
  o(1,0,.59,.2,.24,'ofZweibuecher','Zwei Bücher');
  o(2,3,.19,.27,.3,'ofBeutel','Blauer Beutel mit Büchern');
  o(2,7,.48,.21,.22,'ofMathebuecher','Bücherstapel · Mathematisches Grundgerüst');
  o(2,4,.655,.2,.079,'ofOrdnerrot','Ordner, rot');
  o(2,5,.745,.2,.09,'ofOrdnerrosa','Ordner RAAbits');
  o(2,6,.887,.2,.18,'ofHeftstapel','Heftstapel RAAbits');
  o(2,8,1.022,.2,.085,'ofHeftreihe','RAAbits-Hefte');
}
// A313-O3: Feldmodelle, Flammsonde mit Netzplatten, Elektroskop, Kondensatorplatten
export function feldschrank(app,s){
  const o=einraeumen(app,s,'122349'),u=einraeumen(app,s,'122347');
  for(const [x,unten,oben] of [[.27,3,1],[.5,7,6],[.73,4,5],[.96,0,2]])for(const [i,j] of [unten,oben].entries())
    o(0,j,x,.2,.2,'ofStapelkasten','Blauer Kasten · Magnetfelder von Leiter und Spule',['feldspaene'],.143,i*.1425);
  o(1,9,.115,.16,.2,'ofFoehn','Föhn',['kolbelektroskop']);
  o(1,8,.3,.335,.29,'ofKlemmblock','Klemmblock mit Schläuchen für den Bunsenbrenner');
  o(1,11,.625,.27,.35,'ofNetzplatten','Zwei Netzkondensatorplatten',['flammsonde'],.05);
  o(1,null,.41,.09,.25,'ofFlammsonde','Flammsonde · Leybold 546 30',['flammsonde']);
  o(1,10,.93,.3,.25,'ofGasschlauch','Gasschlauch für den Bunsenbrenner');
  o(1,null,.93,.09,.24,'ofFeuerzeug','Stabfeuerzeug',['flammsonde']);
  o(1,null,.715,.07,.1,'ofKartusche','Gaskartusche für die Flammsonde',['flammsonde'],.13);
  u(2,0,.33,.355,.36,'ofHuelle','Gerät unter Schutzhülle');
  insFach(app,s,Object.assign(fototeil('122347',2),{modell:'ofElektroskop',n:'Elektroskop nach Kolb',u:['kolbelektroskop']}),[.735,0,-.24],Math.PI/2-.25);
  u(2,1,.93,.29,.25,'ofPlattenkondensator','Plattenkondensator, silbern',['plattenabstand']);
  u(2,5,.125,.14,.22,'ofKondplatte','Kondensatorplatte mit Stiel',['plattenabstand']);
  u(2,4,.55,.13,.22,'ofKondplatte','Kondensatorplatte mit Stiel',['plattenabstand']);
  u(2,6,.34,.13,.17,'ofKondplatteklein','Kleine Platte mit Stiel');
  u(2,3,.085,.37,.14,'ofKondplatteklein','Kleine Platte mit Stiel');
}
// A313-O4: Hall-Effekt, Magnetfeldmesser, Demonstrationsröhren, Solarpanel, Spulen und Transformatoren
export function hallschrank(app,s){
  const o=einraeumen(app,s,'122407'),u=einraeumen(app,s,'122405');
  const triode=Object.assign(fototeil('122407',0),{modell:'ofTriode',n:'Demonstrations-Triode · Leybold 555 08',u:['triode555']});
  insFach(app,s,triode,[.15,.5854,-.2],0,{imFach:'ofStyropor'});
  o(0,1,.37,.25,.24,null,null,['beugung']);
  o(0,2,.592,.24,.2,null,null,['lehroszi']);
  o(0,3,.875,.24,.37,'ofSolarpanel','Solarpanel auf Stützen',['solarpanel']);
  o(1,5,.14,.27,.23,'ofNeva7310','Magnetfeldmessgerät mit Hallsonde · NEVA 7310',['magnetfeld']);
  o(1,8,.36,.2,.17,'ofTuerkiskasten','Türkiser Kasten mit Flaschen und Kugel');
  o(1,6,.475,.06,.03,'ofAdapter','Adapter');
  o(1,9,.54,.18,.16,'ofHallwismut','Hall-Effekt an Wismut · PHYWE 06415.00',['hallwismut']);
  o(1,4,.68,.2,.11,'ofDrehspule','Spulen auf Holzbrett');
  o(1,11,.8,.22,.12,'ofHallsilber','Hall-Effekt an Silber · Leybold 586 81',['hallsilber']);
  o(1,7,.965,.25,.2,'ofRelais','Relais unter Glas');
  u(2,7,.16,.25,.28,null,'Experimentierständer mit Helmholtz-Spulen · Leybold 555 05 und 555 06',['helmholtzpaar']);
  u(2,null,.375,.4,.14,'ofDiode','Demonstrations-Diode · Leybold 555 07',['diode555']);
  u(2,2,.47,.27,.25,'ofKupferspulen','Kupferspulen');
  u(2,5,.36,.13,.07,'ofSpulengelb','Zwei kleine Spulen');
  u(2,6,.45,.11,.1,'spuleSchwarz','Spule, schwarz');
  u(2,0,.648,.38,.09,'ofDrahtrolle','Kupferdrahtrolle');
  u(2,1,.565,.12,.08,'spuleSchwarz','Spule mit Anschlussplatte');
  u(2,4,.73,.24,.17,'ofSpulenkern','Transformator mit Spule 23 000 Windungen · Leybold',['spule23000','ukern']);
  u(2,3,.915,.24,.17,'ofSpulen','Transformator mit zwei Spulen, blauer Kern',['spulentrafo','ukern']);
  o(2,10,.985,.09,.14,'ofNetzkabel','Netzkabel');
}
// A313-O5: leerer Koffer, Tischmultimeter, Übungstransformator, Schaltungen auf Plexiglas
export function kleinschrank(app,s){
  const o=einraeumen(app,s,'122433'),koffer=Object.assign(fototeil('122433',0),{modell:'ofAlukoffer',n:'Aluminiumkoffer, leer'});
  insFach(app,s,koffer,[.26,.5809,-.24]); // erst herausnehmen, auf dem Tisch lässt er sich öffnen
  o(1,2,.13,.24,.225,'ofKeithley','Tischmultimeter Keithley 199');
  o(1,1,.15,.24,.17,'ofBeigekasten','Kleines Gerät mit zwei Ausgängen',null,.075,.0955);
  o(2,4,.12,.35,.145,'ofUebungstrafo','Schülerübungs-Transformator · Leybold 562 80',['uebungstrafo']);
  o(2,3,.28,.38,.13,'ofKleinroehre','Kleine Röhre mit Steckerplatte');
  o(2,6,.085,.17,.11,'ofBlaulampe','Lampe auf blauer Platte');
  o(2,5,.285,.24,.17,'ofPlexiroehre','Röhre auf Plexiglas mit gelben Kabeln · NEVA');
  o(2,7,.443,.27,.14,'ofPlexischaltung','Schaltungen auf Plexiglas · NEVA');
  o(2,8,.41,.09,.12,'ofPlexigelb','Kleine Platte mit zwei Buchsen');
}
// A315-O1: Diaprojektor, Kamera, Brillen, Muffen
export function projektorschrank(app,s){
  const o=einraeumen(app,s,'121130');
  o(0,0,.183,.24,.35,'ofStoffe','Stoffe, schwarz und rot');
  o(0,null,.755,.24,.79,'ofPapierrollen','Papierrollen');
  o(1,2,.125,.29,.22,'ofDiaprojektor','Diaprojektor');
  o(1,5,.125,.08,.22,'ofTaschen','Tücher, grau und schwarz');
  o(1,4,.405,.24,.31,'ofKamerakoffer','Koffer mit Panasonic-Digitalkamera',null,.165);
  o(1,1,.405,.24,.28,'ofBrillenkarton','Karton mit Polfilterbrillen und Rot-Grün-Brillen',null,.2,.163);
  o(1,3,.63,.3,.13,'ofCds','CDs');
  o(1,6,.635,.12,.09,'ofHalter','Halterung aus Metall');
  o(1,8,.81,.2,.225,'ofMuffenkiste','Kiste mit Muffen und Klemmen');
  o(1,7,.991,.22,.133,'ofKartongrau','Karton');
  o(1,9,1.112,.2,.1,'ofSchalengrau','Graue Halterungen');
}
// A315-O2: Zähler, Franck-Hertz-Ofen, Stoppuhr, Spiegelgalvanometer
export function zaehlerschrank(app,s){
  const o=einraeumen(app,s,'121203');
  o(0,0,.7,.22,.36,'ofKartonbraun','Karton',null,.3);
  o(0,1,1.035,.22,.18,'ofSchnuere','Schachtel „Schnüre“ mit blauen Metallplatten');
  o(1,3,.225,.345,.375,'ofPhywezaehler','Elektronischer Digitalzähler · PHYWE 09016.93',['digitalzaehler']);
  o(1,6,.165,.11,.23,'ofStoppuhr','Stoppuhr JUNGHANS, groß',['kurzzeit']);
  o(1,4,.51,.23,.155,'ofNevazaehler','Zähler und Kurzzeitmesser · NEVA 7272',['kurzzeit']);
  o(1,5,.675,.21,.155,'ofNevazaehler','Zähler und Kurzzeitmesser · NEVA 7272',['kurzzeit']);
  o(1,2,.9,.29,.19,'ofFranckHertz','Franck-Hertz-Röhre mit Quecksilber im Ofen',['franckhertz']);
  insFach(app,s,Object.assign(fototeil('121203',7),{modell:'ofGalvanometer',n:'Schul-Spiegelgalvanometer · Leybold 532 10',u:['galvanometer']}),[.86,0,-.1],-.1,{imFach:'ofGalvanometerliegt'});
  o(1,8,1.105,.26,.06,'ofBlauplatten','Blaue Kunststoffplatten');
}
// A315-O3: Messstäbe, Schale mit Tastotherm, Stoppuhren und Thermometern
export function messschrank(app,s){
  const o=einraeumen(app,s,'121304');
  o(0,0,.5,.29,.75,'ofMessstaebe','Messstäbe');
  o(1,3,.245,.21,.45,'ofKrimskramsschale','Schale mit Tastotherm, Stoppuhren und Thermometern',['tastotherm']);
  o(1,1,.6,.25,.09,'ofFlaeschchen','Fläschchen mit Ölsäure in Benzin',['oelfleck']);
  o(1,2,.99,.22,.26,'ofOelkiste','Kiste mit Material für den Ölfleckversuch',['oelfleck']);
}
// A315-O4: Aluminiumkoffer und Glasgefäße
export function glasschrank(app,s){
  const o=einraeumen(app,s,'121343');
  const koffer=Object.assign(fototeil('121343',0),{modell:'ofAlukiste',n:'Aluminiumkoffer'});
  insFach(app,s,koffer,[.89,s.daten.boeden[0],-.24]); // erst herausnehmen, auf dem Tisch lässt er sich öffnen
  for(const [j,x,z,b,m,n] of [
    [1,.765,.33,.09,'becher400'],[2,.535,.285,.06,'ofGlasflasche','Glasflasche mit Glasstäben'],[3,.79,.235,.07,'becher150'],[4,.862,.24,.065,'becher100'],[5,.94,.245,.09,'becher400'],
    [6,.505,.2,.075,'ofRundkolben','Rundkolben'],[7,.665,.215,.075,'erlen100'],[8,.605,.33,.075,'dilato'],[9,.94,.145,.1,'becher600'],[10,1.09,.23,.12,'becher1000'],[11,.785,.12,.055,'trichter50'],
    [12,1.05,.105,.12,'becher1000'],[13,.86,.085,.075,'trichter70'],[14,.69,.07,.095,'trichter90'],[null,.59,.135,.13,'ofRetorte','Glaskugel mit Rohr'],[null,.685,.33,.09,'erlen250','Erlenmeyerkolben 250 ml'],
    [null,.865,.35,.1,'becher600','Becherglas 600 ml'],[null,.965,.36,.09,'becher400','Becherglas 400 ml'],[null,1.075,.36,.12,'becher1000','Becherglas 1000 ml']])o(1,j,x,z,b,m,n);
}
