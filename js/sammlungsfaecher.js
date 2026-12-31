import { einraeumen } from './schrankvorbereitung.js';
import { steFach } from './stegeraete.js';
import { ohm } from './sammlung.js';

// Zeilen mit unterschiedlich breiten Plätzen. Die Nummer ist diejenige
// des fotografierten Gegenstands, auch wenn dieser ein neues Modell bekommt.
function reihe(stell,fach,liste,tiefe=.211){
  const summe=liste.reduce((a,[,,b=1])=>a+b,0);
  let links=.021;
  for(const [j,id,b=1,n,u] of liste){
    const breite=1.12*b/summe;
    stell(fach,j,links+breite/2,tiefe,breite-.011,id&&'sam'+id,n,u);
    links+=breite;
  }
}
export function elektronik(app,s,y){
  const stell=einraeumen(app,s,'122525');
  // Nur der zweite Wert von links ist im Foto lesbar, übrige nach der Baureihe.
  for(const [i,j] of [1,2,3,4,5,6,0,7].entries())
    stell(0,j,.099+.137*i,.23,.123,'samR'+i,'Schiebewiderstand · '+ohm[i]+' Ω');
  stell(1,10,.218,.088,.177,'samGlimm','Glimmlampe auf Holzplatte',['magnetenergie']);
  stell(1,9,.471,.088,.297,'samBirnen','Kasten mit Glühlampen');
  stell(1,null,.571,.214,1.05,'samDraht','Drahtleiste · spezifischer Widerstand',['drahtleiste']);
  stell(1,8,.575,.328,.96,'samHolz','Holzplatten');
  stell(1,null,.32,.428,.14,'samZelle','Elektrolysezelle · Leybold 552 14',['zelle55214']);
  steFach(app,s,y);
  stell(4,18,.116,.184,.174,'vorLot','Lötzinn');
  for(const [i,j] of [22,21,20,19].entries())stell(4,j,.315+i*.229,.193,.209,'sam'+['Klemme','Teile','Fassung','Farben'][i]);
  reihe(stell,5,[[28,'Birne'],[27,'Karten'],[23,'Teile'],[26,'Induktion'],[24,'Fassung'],[25,'Trichter']]);
  stell(6,31,.167,.246,.285,'samGas','Glasrohr mit Kugeln · kinetische Gastheorie',['gasmodell376']);
  for(const [i,j] of [29,30,null,32].entries())
    stell(6,j,.417+.206*i,.21,.195,'sam'+['Stapel','Kabel','Platten','Glas'][i],
      ['Gestapelte Kästen mit Metallplatten','Kasten mit Kabeln','Kasten mit Platten','Kasten mit Glasgefäßen'][i]);
}
export function hochschrank(app,s){
  const stell=einraeumen(app,s,'122256'),unten=einraeumen(app,s,'122252');
  stell(0,1,.173,.231,.309,'samScope',null,['hm205','stediode']);
  for(const j of [2,3])stell(0,j,.42+.178*(j-2),.158,.171,'samKoelsch','Kölschgläser im blauen Karton');
  stell(0,0,.873,.214,.342,'samEinsaetze','PHYWE-Karton · Elektroden für die Elektrolysezelle',['zelle55214']);
  stell(1,4,.119,.205,.199,'samBock');
  stell(1,5,.302,.129,.143,'samBunt');
  stell(1,7,.755,.207,.178,'samLoetkolben');
  stell(1,6,.952,.158,.17,'samWeiss');
  for(let i=0;i<2;i++){
    unten(2,i,.134+.211*i,.305,.2,'samSkala'+i);
    unten(2,4-i,.134+.211*i,.101,.2,'samSkala'+(4-i));
  }
  unten(2,5,.55,.175,.184,'samSkala5');
  unten(2,2,.729,.19,.132,'samSkala2');
  unten(2,6,.93,.221,.218);
}
export function waerme(app,s){
  const stell=einraeumen(app,s,'122606'),fach=(k,l,t)=>reihe(stell,k,l,t);
  fach(0,[[1,'Gestell'],[2,'Gestell'],[0,'Dreifuss'],[4,'Dreifuss'],[5,'Brenner',.74],[3,'Gestell']],.157);
  stell(0,6,.151,.383,.203,'samSchlauch');
  fach(1,[[8,'Netze',2],[9,'Tuch'],[7,'Rohr',1.25]]);
  for(const [j,id,x,z,b] of [[11,'Metall',.117,.295,.185],[10,'Topf',.314,.196,.188],[13,'Muffe',.718,.205,.152],[12,'Stab',.884,.201,.16],[14,'Klemme',1.06,.201,.155]])
    stell(2,j,x,z,b,'sam'+id);
  stell(2,15,.526,.133,.211,'samPlatte','Elektrische Heizplatte',['heizplatte']);
  stell(2,null,.526,.364,.208,'samKocher','Wasserkocher',['wasserkocher']);
  stell(2,16,.146,.069,.159,'samTauchsieder');
  fach(3,[[17,'Teile'],[18,'Klemme'],[21,'Stifte'],[19,'Teile'],[22,'Platten'],[20,'Werkzeug',1.62]]);
  fach(4,[[29,'Ring'],[24,'Stopfen'],[25,'Stopfen'],[27,'Kork'],[23,'Kork'],[26,'Schlauch'],[28,'Ring']]);
  fach(5,[[30,'Teile'],[31,'Rohr'],[32,'Stab'],[34,'Schlauch',1.7],[33,'Schlauch',1.7]]);
  fach(6,[[36,'Stab'],[37,'Rohr'],[38,'Stab'],[39,'Röhrchen'],[35,'Röhrchen'],[40,'Rohr']]);
  fach(7,[[43,'Stab'],[42,'Bügel'],[41,'Stablang',2.4]]);
}
export function glasgeraete(app,s){
  const oben=einraeumen(app,s,'122622'),mitte=einraeumen(app,s,'122626'),unten=einraeumen(app,s,'122630');
  for(const [i,[j,typ]] of [[2,'Trichter'],[3,'Röhrchen'],[4,'Rohr'],[5,'Stab']].entries())oben(0,j,.082+i*.127,.258,.118,'sam'+typ);
  // Standgefäße wie im Foto: hohe Zylinder hinten, Flaschen und Kolben vorn
  oben(0,1,.684,.272,.15,'samFlasche','Standflasche mit Glasstopfen');
  oben(0,8,.585,.075,.08,'samKlein','Glasflasche mit Schliffstopfen');
  oben(0,null,.568,.205,.076,'samKleinkork','Glasflasche mit Korkstopfen');
  oben(0,6,.69,.075,.09,'samRund','Stehkolben');
  oben(0,0,.8,.13,.13,'samZylinder','Glaszylinder');
  oben(0,null,.812,.29,.1,'samZylinderhoch','Hoher Glaszylinder');
  oben(0,7,.915,.285,.11,'samMessglas','Messzylinder 1000 ml');
  oben(0,null,.965,.18,.086,'samMessglasklein','Messzylinder 500 ml');
  oben(0,9,1.075,.2,.115);
  oben(0,null,.915,.067,.08,'samPyknometer','Pyknometer nach Gay-Lussac · Leybold 316 72',['pyknometer']);
  oben(0,null,1.02,.068,.078,'samDilatometer','Volum-Dilatometer · Leybold 382 15',['dilatometer']);
  reihe(oben,1,[[10,'Erlenmeyer',1.28],[11,'Erlenmeyer'],[12,'Becher'],[13,'Becher'],[14,'Röhrchen']]);
  for(const [i,[j,typ,name,blatt]] of [
    [0,'DewarHolz','Dewargefäß-Kalorimeter · Leybold 384 16','dewar'],
    [2,'DewarHeiz','Dewar mit Heizwendeln · Leybold 384 20','elektrowaerme'],
    [3,'Dewar','Dewargefäß · Leybold 386 48','dewarisolierung'],
    [8,'Dewar','Dewargefäß · Leybold 386 48','dewarisolierung'],
    [1,'Dose','Kalorimeter PHYWE 04401.00','kalorimeterphywe']
  ].entries())mitte(2,j,.093+i%3*.159,.109+.185*Math.floor(i/3),.149,'sam'+typ,name,[blatt]);
  mitte(2,9,.563,.19,.116,'samThermometer');
  mitte(2,10,.409,.328,.146,'samBunt');
  for(const [i,j] of [7,4,6,5].entries())mitte(2,j,.704+i*.125,.206,.119,'sam'+['Messzylinder','Becher','Teile','Trichter'][i]);
  unten(3,2,.144,.171,.227);
  unten(3,4,.505,.374,.436,'samSkalenrinne');
  unten(3,1,.402,.138,.244);
  unten(3,5,.601,.159,.133,'samZeiger');
  unten(3,7,.741,.167,.124,'samBarometer');
  unten(3,3,.857,.161,.081,'samRohrglas');
  unten(3,0,1.016,.175,.188,'samGlas');
  unten(3,6,.937,.409,.159,'samRot');
  reihe(unten,4,[[9,null,1.57],[8,null],[10,null],[11,null],[12,'Kolben',2.4],[13,'Stapel',2.35]],.25);
}
