// Die Fototeile behalten ihre Kennungen, damit Versuche genau diese Geräte
// ausleihen und nach dem Abbau wieder an ihren Stellplatz bringen können.
import './vorbereitung.js';
import './generatorgeraete.js';
import './laborlautsprecher.js';
import { insFach,fototeil } from './fachkoerper.js';
import { Sammler } from './bau.js';
import { MODELLE } from './modelle.js';
import { unterlagen } from './lehrmittel.js';

export function einraeumen(app,s,bild){
  const y=s.daten.boeden;
  // x und Tiefe sind Mittelpunkte. Die begrenzten Fachmaße gelten nur im Schrank.
  return (fach,j,x,tiefe,breite,modell,n,u,hoehe,versatz=0,drehung=0)=>{
    const teil=j==null?{}:fototeil(bild,j);
    if(modell)teil.modell=modell;
    if(n)teil.n=n;
    if(u)teil.u=u.filter(k=>unterlagen[k]);
    const unten=y[fach]||0,oben=fach?y[fach-1]-.02:s.daten.h;
    const fachmass=[breite,hoehe??oben-unten-.008,2*Math.min(tiefe-.012,.48-tiefe)];
    return insFach(app,s,teil,[x,unten+versatz,-tiefe],drehung,{fachmass,schatten:versatz?0:.45});
  };
}
export function netzgeraeteFach(app,s,stapel){
  const stell=einraeumen(app,s,'120616');
  stell(0,4,.08,.159,.124,'vorHV1','Hochspannungsvoltmeter · Leybold 540 38 · 1 kV',['voltmeter']);
  stell(0,5,.217,.159,.124,'vorHV4','Hochspannungsvoltmeter · Leybold 540 39 · 4 kV',['voltmeter']);
  stell(0,3,.44,.209,.293,'vorBMW','Bewegungs-Messwandler 337 63 mit Speichenrad');
  // von links: Aluminium mit Rippen, Netzgitter, graue Kapseln; dahinter die schwarzen Schallwände
  for(const [j,x,z,m,k] of [[2,.691,.18,'Aluminium'],[1,.84,.19,'beige'],[0,1.025,.13,'grau'],[null,.951,.13,'grau','mikrofonGrau'],[null,.985,.3,'schwarz','lautsprecherSchwarz'],[null,.836,.33,'klein','lautsprecherKlein']])
    stell(0,j,x,z,.165,k,'Laborlautsprecher auf Stiel · '+m,j==null?['schallpaar']:null);

  for(let i=0;i<2;i++)stell(1,10+i,.072+i*.126,.149,.112,'vorAdapter','Steckernetzteil 12 V');
  for(let i=0;i<3;i++)fototeil('120616',12+i).extra={art:i};
  for(let i=0;i<3;i++)stell(1,12+i,.329+i*.125,.153,.116,'vorLeuchte','Experimentierleuchte 12 V mit Bananensteckern',['netz671']);
  stell(1,9,.735,.17,.164,'vorDose','Anschlussdose für den Drehspiegelversuch',['drehspiegel']);
  stell(1,7,.988,.213,.252,'vorLan','Kasten mit Netzwerkkabeln');
  stell(1,8,.753,.387,.105,'vorRest','Rote Sortierkästen');
  stell(1,6,.138,.368,.128,'vorAdapter','Steckernetzteil 12 V');

  for(const [x,...ids] of [[.13,15,16],[.363,19,20],[.596,21]])
    stapel(ids.map((j,i)=>stell(2,j,x,.182,.218,null,null,null,.101,i*.101)),.101);
  stell(2,17,.768,.119,.079);
  stell(2,18,.98,.176,.286,'vorJoulemeter');

  stell(3,null,.041,.245,.051,'vorFolie','Rolle Aluminiumfolie');
  stell(3,26,.17,.214,.184,'vorHammer','Schere, Hammer und Tesafilm');
  stell(3,25,.374,.219,.205,'vorBand','Tesafilm und Packband');
  stell(3,22,.563,.234,.149,'vorTrafo','Kubische Spannungsquelle');
  for(let i=0;i<2;i++)stell(3,23+i,.774+.249*i,.183,.233,'netz671');

  stell(4,30,.087,.139,.135,'vorFeinGrau','Feinwerkzeug · grau');
  stell(4,null,.087,.364,.135,'vorFeinBlau','Feinwerkzeug · blau');
  stell(4,34,.245,.178,.147,'vorDreher','Schraubendrehersatz');
  stell(4,32,.375,.148,.085,'vorWasser','Wasserflasche');
  stell(4,29,.518,.175,.163,'vorSchrauben','Sortierkasten mit Schrauben');
  stell(4,27,.662,.134,.089,'vorLot','Spule mit Lötzinn');
  stell(4,33,.806,.176,.161,'vorFluegel','Ersatzteile und Flügelschrauben');
  stell(4,31,.806,.393,.12,'vorRest','Sortierkästen für Kleinteile');
  stell(4,28,1.016,.181,.199,'vorSicherungen','Feinsicherungen im hellblauen Sortierkasten');

  stell(5,36,.106,.236,.174,'vorWerkzeug');
  stell(5,38,.357,.236,.275,'vorWerkzeugkiste','Werkzeugkiste mit Pfeilen, Lötkolben, Feilen und Zangen');
  for(let i=0;i<2;i++)stell(5,35+i*2,.705+i*.276,.229,.25,'vorBox','Lautsprecherbox mit Holzgehäuse');
}
export function cassyFach(app,s,stapel){
  const stell=einraeumen(app,s,'120638');
  // Kästen ohne eigene Funktion bleiben im Fach, ihr Inhalt lässt sich einzeln herausnehmen
  const fest=(fach,x,tiefe,modell)=>{const q=new Sammler(s.plan.raum);q.ort(x,(s.daten.boeden[fach]||0)+.001,-tiefe);MODELLE[modell].baue(q);q.fertig(s.drin);};
  stapel([2,3].map((j,i)=>stell(0,j,.165,.199,.268,'vorFunktion','Funktionsgenerator VOLTCRAFT 7202',['voltcraft7202','stediode','steresonanz','gasmodell376'],.099,i*.099)),.099);
  stell(0,4,.41,.115,.167,null,'Sinus- und Funktionsgenerator S 12 · Leybold');
  stell(0,null,.441,.311,.171,'vorSinusRot','Sinusgenerator · rot');
  stell(0,1,.654,.199,.238,'vorHonor','Tongenerator HONOR TE-22',['honor']);
  stell(0,0,.961,.195,.293);

  fest(1,.119,.205,'ggKastenNetz');fest(1,.345,.205,'ggKastenSensor');fest(1,.52,.205,'ggKastenKarten');
  stell(1,11,.119,.29,.09,'ggNetzteil','Netzteil für CASSY',['cassy'],.11,.05);
  stell(1,10,.2935,.276,.11,'ggKraftlang','Kraftsensor S bis 1 N · Leybold 524 060',['cskraft1','cassysensor'],.1,.045);
  stell(1,null,.4025,.307,.09,'ggKrafthaken','Kraftsensor S bis 50 N mit Haken · Leybold 524 042',['cskraft50','cassysensor'],.1,.045);
  stell(1,null,.3215,.099,.11,'ggDrehsensor','Drehbewegungssensor S · Leybold 524 082',['csdreh','cassysensor'],.1,.045,Math.PI/2);
  stell(1,null,.377,.205,.052,'ggUI','UIP-Sensor S für Spannung und Strom · Leybold 524 0621',['csuip','cassysensor'],.1,.045);
  stell(1,null,.4315,.082,.05,'ggMikrovolt','µV-Sensor S · Leybold 524 0401',['csmikro','cassysensor'],.1,.045);
  stell(1,null,.4285,.206,.05,'ggTimerS','Timer S mit zwei Eingängen · Leybold 524 074',['cstimer','cassysensor'],.1,.045);
  stell(1,9,.52,.095,.06,'ggTimer','Timer-Box · Leybold 524 034',['cstimerbox','cassysensor'],.125,.005);
  stell(1,null,.52,.145,.06,'ggStrom','Stromquellen-Box · Leybold 524 031',['csstrom','cassysensor'],.125,.005);
  stell(1,null,.52,.195,.06,'ggAmpere','30-Ampere-Box · Leybold 524 0431',['csampere','cassysensor'],.125,.005);
  stell(1,7,.643,.205,.115,'vorMagnetsonde','Magnetfeldsonde mit Stativ',['cassysensor']);
  stell(1,12,.762,.165,.099,'vorStecker','Schale mit BNC-Steckern und Adaptern');
  stell(1,8,.882,.12,.099,'mobilcassy','Mobile-CASSY 2',['mobilcassy']);
  stell(1,null,.989,.12,.099,'mobilcassy','Mobile-CASSY 2',['mobilcassy']);
  stell(1,5,.936,.351,.205);
  stell(1,6,1.098,.229,.076,'aktenordner','Leybold · Anleitungen');

  stell(2,17,.175,.202,.232,'ggDisplay','CASSY-Display · Leybold',['cassy']);
  for(let i=0;i<3;i++)stell(2,13+i,.375+i*.133,.21,.122,null,null,['cassy']);
  stell(2,16,.774,.21,.122,'ggPower','Power-CASSY · Leybold 524 011',['cassy']);

  stell(3,19,.238,.243,.423,'vorKraftplatte','Kraftplatte S · Leybold 524 0421',['cskraftplatte']);
  stell(3,18,.629,.186,.244,'vorPico','PicoScope · USB-Oszilloskop im Karton');
  stell(3,20,.954,.231,.328);

  stell(4,23,.09,.17,.14,'ggSichtblau','Sichtkasten mit Kleinteilen');
  stell(4,25,.243,.18,.13,'ggSchachteln','Kasten mit Schachteln');
  for(let i=0;i<2;i++)stell(4,22+i*2,.4+i*.136,.215,.122,'vorKlemme','Schraubzwinge mit rotem Griff');
  stell(4,21,.72,.2,.11,'ggRundstab','Kurze Stativstäbe');
  stell(4,null,.853,.16,.11,'vorMA4S','Altes Zeigermultimeter MA 4S · BBC Goerz Metrawatt',['ma4s'],undefined,0,-.12);
  stell(4,null,1.024,.164,.186,'vorNevaMotor','Experimentiermotor · NEVA 5405',['motor']);

  stell(5,null,.169,.213,.265,'vorSynchronmotor','Synchronmotor · NEVA 5402');
  stell(5,27,.428,.223,.23,'vorRollenfach','Nutrolle nach Hoffmann und Schraubzwingen',['nutrolle']);
  stell(5,26,.64,.2,.18,'ggMotorset','Koffer mit Elektromotor und Netzkabel',['motor']);
  // Die Wanne bleibt im Fach. Beide Motoren können separat herausgenommen werden.
  fest(5,.93,.234,'vorMotorwanne');
  stell(5,null,.852,.232,.157,'vorPhyweMotor','Experimentiermotor · PHYWE 11030.93',null,null,.005);
  stell(5,28,1.017,.226,.103,'getriebemotor','Experimentiermotor mit Getriebe · 3B Scientific 1021806',null,null,.005);
}
