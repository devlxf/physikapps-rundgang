import { ATOMTAFEL } from './tafelatom.js';
import { SAMMLUNGSTAFEL } from './tafelsammlung.js';
import { SCHRANKTAFEL } from './tafelschrank.js';
import { PROJEKTIONSTAFEL } from './tafelprojektion.js';
import { FACHBILD } from './tafellichtfach.js';
import { reihe } from './kreideskizze.js';

const { PI,cos,sin }=Math;
function spalt(S,zwei){
  const y=zwei?[.21,.41]:[.31];
  S.box(.02,.26,.1,.1).t(.07,.22,'S');
  for(const a of y) S.p(.13,.31,.38,a,'gelb').p(.4,a,1.08,.12,'gruen').b(.4,a,.12,-40,40,'blau');
  for(const [a,b] of zwei?[[.04,.18],[.24,.38],[.44,.58]]:[[.04,.27],[.35,.58]])S.l([[.39,a],[.39,b]],'weiss',{dick:2});
  S.d(.4,.31,1.15,.31).b(.39,.31,.52,0,15,'gelb').t(.96,.25,'α').t(1.12,.11,'E').t(.7,.57,zwei?'Abstand d':'Breite b');
}
const winkel={tab:['α in °','U in V'],ax:['α','U']};
const gang=S=>{S.d(.07,.3,1.17,.3);for(const v of [-1,1])S.s(reihe(100,t=>[.07+t*1.1,.3+v*.148*sin(PI*4*t)]),v>0?'blau':'gruen');
  S.p(.345,.5,.62,.5,'gelb',{doppelt:true}).t(.48,.6,'λ / 2');};
const paar=S=>{S.box(.03,.24,.14,.12).t(.1,.2,'S').box(1.05,.24,.14,.12).t(1.12,.2,'E').p(.17,.3,1.04,.3,'gelb');};
function sinus(S,am){
  for(const v of [0,1]){
    const a=am?1:.6;
    S.s(reihe(300,t=>[.08+1.04*t,.17+.29*v+.107*(v&&am?.62+.34*sin(4*PI*t):1)*sin(PI*t*(am&&v?38:4)-v*a)]),v?'gelb':'blau');
    S.d(.06,.17+.29*v,1.15,.17+.29*v);
  }
  S.t(1.19,.47,'t');
}
export const LABORBILD={
  ...ATOMTAFEL,...SAMMLUNGSTAFEL,...SCHRANKTAFEL,...PROJEKTIONSTAFEL,
  ...FACHBILD,
  doppelpendel:{s:S=>{
    S.l([[.08,.05],[1.13,.05]]).l([[.31,.05],[.18,.52]],'gruen').l([[.86,.05],[.86,.52]],'gelb')
      .k(.18,.52,.039,'gruen').k(.86,.52,.039,'gelb').l([[.27,.19],[.55,.37],[.86,.19]]).k(.55,.37,.025)
      .t(.55,.49,'m').p(.38,.57,.72,.57,'blau',{doppelt:true});},
    f:['f = 1 / T','fS = f2 - f1'],l:['gruen|Pendel 1','gelb|Pendel 2'],m:'Im Gegentakt schwingen die Pendel schneller als im Gleichtakt.',tab:['Start','20 T in s','T in s','f in Hz']},
  newtonringe:{s:S=>{
    S.box(.03,.41,.58,.05).b(.32,-.1,.51,-122,-58,'blau').p(.53,.04,.45,.39,'gelb').p(.45,.4,.58,.05,'gelb');
    for(let i=1;i<=5;i++)S.k(.93,.31,.115*Math.sqrt(i),'gelb');
    S.p(.93,.31,1.13,.31,'gruen').t(.97,.27,'r');},
    f:['r^{2} = k λ R'],l:['blau|Linse auf Planglas','gelb|Reflexion am Luftspalt'],m:'Bei Kontakt ist die Mitte im reflektierten Licht dunkel.',tab:['k','r in mm','r^{2} in mm^{2}'],ax:['k','r^{2}']},
  ultradoppel:{...winkel,s:S=>spalt(S,true),f:['d sin α = k λ','c = λ f'],l:['gelb|40 kHz','gruen|Wege zum Empfänger'],m:'Ein ganzzahliges Vielfaches der Wellenlänge führt zur Verstärkung.'},
  ultraeinzel:{...winkel,s:S=>spalt(S,false),f:['b sin α = k λ'],l:['weiss|Minima ab k = 1','blau|Elementarwellen'],m:'Je enger der Spalt, desto breiter das Hauptmaximum.'},
  schallpaar:{s:S=>{
    for(const y of [.09,.46])S.box(.05,y,.1,.08).p(.15,y+.04,1.04,.2,'gelb');
    S.t(.5,.12,'s1').t(.5,.41,'s2').l([[1.09,.04],[1.09,.58]]).k(1.09,.2,.04,'gruen');},
    f:['Δs = s2 - s1','λ = c / f'],l:['gruen|Mikrofon'],m:'Bei gleichem Weg löschen sich zwei gleich starke gegenphasige Töne aus.',tab:['f in Hz','x in cm','Δs in cm','U in V']},
  dipolpolarisation:{s:S=>{
    S.l([[.17,.08],[.17,.55]],'gelb').p(.29,.48,.29,.12,'gelb').t(.35,.15,'E')
      .d(.18,.32,1.18,.32).l([[.77,.54],[1.1,.08]],'gruen').k(.93,.32,.03,'gelb').d(.93,.32,.93,.055).b(.93,.32,.18,55,90).t(1.01,.12,'φ');},
    f:['P ~ cos^{2} φ'],l:['gelb|Sendefeld','gruen|Empfangsdipol'],m:'Ein quer zum elektrischen Feld stehender Dipol empfängt kein Signal.',tab:['φ in °','d in cm','Licht in %'],ax:['φ','Licht']},
  mediumwelle:{s:S=>{
    S.box(.07,.06,1.05,.5).l([[.07,.31],[1.12,.31]],'blau').l([[.22,.42],[.98,.42]],'gelb')
      .l([[.51,.19],[.69,.19]],'gruen').k(.6,.19,.026).k(.6,.42,.026).t(.34,.19,'L').t(.23,.52,'Wasser');},
    f:['λ = c / (n f)','L = λ / 2'],l:['blau|Grenzfläche','gruen|kurzer Dipol'],m:'Die Frequenz bleibt gleich. Bei kleinerer Geschwindigkeit wird die Wellenlänge kürzer.',tab:['Stoff','n','L in cm','f in MHz']},
  lecherleitung:{s:S=>{gang(S);S.l([[.07,.25],[1.17,.25],[1.17,.35],[.07,.35]]);},f:['λ = 2 Δx'],l:['gelb|Knotenabstand','weiss|Paralleldrähte'],m:'Am Kurzschluss verschwindet die Spannung, der Strom ist maximal.',tab:['x1 in cm','x2 in cm','λ in cm']},
  mwabstand:{s:S=>{paar(S);S.p(.17,.46,1.05,.46,'gruen',{doppelt:true}).t(.61,.55,'d');},f:['U = U(d)'],l:['gruen|Abstand der Antennen'],m:'Der Hohlraum erhöht die Empfindlichkeit des Empfängers.',tab:['d in cm','mit','ohne'],ax:['d','U']},
  mwrichtung:{s:S=>{paar(S);S.l([[.17,.3],[1,.06]],'blau').l([[.17,.3],[1,.54]],'blau').p(1.12,.56,1.12,.38,'gruen');},f:['tan α = x / d'],l:['gruen|Verschiebung x','blau|Sendekeule'],m:'Die Abstrahlung ist gerichtet. Auf der Achse ist der Empfang am stärksten.',tab:['x in cm','U in V'],ax:['x','U']},
  mwdaempfung:{s:S=>{paar(S);S.box(.55,.09,.11,.44,'blau').p(.54,.32,.29,.52,'gruen');},f:['U / U0'],l:['blau|Materialprobe','gruen|Reflexion'],m:'Fehlende Transmission kann auch auf Reflexion beruhen.',tab:['Material','U0 in V','U in V','U / U0']},
  mwreflexion:{...winkel,s:S=>{
    S.l([[.07,.55],[1.18,.55]]).d(.62,.55,.62,.02).p(.15,.08,.62,.55,'gelb').p(.62,.55,1.09,.08,'gruen')
      .b(.62,.55,.25,45,135).t(.49,.26,'α').t(.75,.26,'β');},f:['α = β'],l:['gelb|Einfallswinkel','gruen|Reflexionswinkel'],m:'Beide Winkel werden zwischen Strahl und Lot gemessen.'},
  mwstehend:{s:S=>{gang(S);S.wand(1.17,.06,.55,1);},f:['λ = 2 Δx','c = λ f'],l:['gelb|Abstand zweier Knoten'],m:'Vor dem Spiegel überlagern sich einfallende und zurücklaufende Welle.',tab:['Knoten','x in cm','Δx in cm','λ in cm']},
  mwgitter:{...winkel,s:S=>{paar(S);for(let i=0;i<7;i++)S.l([[.41+i*.067,.08],[.41+i*.067,.55]],'blau');S.p(.28,.49,.28,.11,'gruen').t(.23,.1,'E');},
    f:['P ~ sin^{2} φ'],l:['blau|Drahtgitter','gruen|Feldrichtung'],m:'Drähte parallel zur Feldrichtung reflektieren die Welle.'},
  mwspalt:{...winkel,s:S=>spalt(S,false),f:['b sin α = k λ'],l:['weiss|b = 3 cm','gelb|λ etwa 3,2 cm'],m:'Auch im geometrischen Schatten ist Strahlung messbar.'},
  mwprisma:{...winkel,s:S=>{S.l([[.28,.53],[.61,.045],[.94,.53],[.28,.53]],'blau').d(.06,.24,1.15,.24).l([[.06,.24],[.48,.24],[.8,.33],[1.13,.56]],'gelb');},
    f:['n = c / v'],l:['blau|Prisma','gelb|gebrochener Strahl'],m:'Das Prisma lenkt die Wellen zum dickeren Ende hin ab.'},
  mwdoppel:{...winkel,s:S=>spalt(S,true),f:['Δs = d sin α','Δs = λ / 2'],l:['weiss|erstes Minimum','gruen|d = 8 cm'],m:'Eine halbe Wellenlänge Gangunterschied führt zur Auslöschung.'},
  mwam:{s:S=>sinus(S,true),f:['m = Uton / U0'],l:['blau|Leybold S 12','gelb|modulierter Träger'],m:'Die Hüllkurve folgt dem Sinus. Oberhalb von 100 % Modulation verzerrt der Empfang.',tab:['f in Hz','U in V','m','Empfang']},
  mwsprache:{s:S=>sinus(S,true),f:['m = Uton / U0'],l:['blau|Mikrofon','gelb|modulierter Träger'],m:'Die Hüllkurve überträgt den Ton. Bei Übermodulation verzerrt der Empfang.',tab:['Verstärkung','U in V','m','Empfang']},
  drehspiegellinks:{s:S=>{
    S.l([[.15,.22],[.17,.43]]).p(1.02,.16,.16,.31,'gelb').p(.16,.31,1.08,.31,'rot')
      .p(1.08,.34,.16,.34,'gruen').wand(1.1,.26,.4,1).t(.16,.15,'D').t(.54,.44,'Linse').t(.89,.54,'a = 6,76 m')
      .l([[.51,.25],[.51,.39]],'blau');},
    f:['s = 2 a','c = 4 π f a s / Δx'],m:'Direkter Lichtweg mit einer auf die Raumlänge abgestimmten Sammellinse.',tab:['a in m','f in Hz','Δx in mm','c in m/s']},
  drehspiegel:{s:S=>{S.l([[.19,.22],[.31,.39]]).p(.25,.31,1.12,.31,'gelb').p(1.12,.34,.25,.34,'gruen')
    .p(.25,.34,.05,.55,'gruen').wand(1.13,.16,.51,1).t(.25,.14,'D').t(.67,.26,'a').t(.67,.47,'a');},
    f:['s = 2 a','c = 4 π f a s / Δx'],l:['weiss|D dreht sich mit f'],m:'Der reflektierte Strahl dreht sich um den doppelten Spiegelwinkel.',tab:['a in m','f in Hz','Δx in mm','c in m/s']},
  lichtphase:{s:S=>sinus(S,false),f:['Δt = ΔtO / 600','c = Δs / Δt'],l:['blau|Referenz','gelb|Empfang'],m:'Die Mischung auf 100 kHz erhält den Phasenwinkel.',tab:['Δs in m','ΔtO in µs','Δt in ns','c in m/s']},
  michelson:{s:S=>{S.box(.02,.29,.18,.08).p(.2,.33,1.07,.33,'rot').l([[.44,.21],[.68,.45]],'blau')
    .l([[.56,.33],[.56,.09]],'rot').l([[.47,.085],[.65,.085]]).wand(1.09,.21,.45,1).p(.56,.33,.56,.58,'rot').l([[.44,.59],[.68,.59]]);},
    f:['2 Δs = N λ'],l:['blau|Strahlteiler','weiss|N ganze Perioden'],m:'Eine halbe Wellenlänge Spiegelweg verändert den Lichtweg um eine Wellenlänge.',tab:['Δs in µm','N','λ in nm']},
  mikroskop:{s:S=>{S.k(.35,.31,.265);for(let i=0;i<9;i++)S.l([[.15+.05*i,.31],[.15+.05*i,.31-(i%2?.04:.08)]]);
    S.l([[.15,.31],[.55,.31]]).t(.35,.44,'Skala').k(.91,.31,.26,'gelb').box(.75,.23,.32,.14,'gruen').k(.83,.29,.035,'gruen');},
    f:['V = Vobj Vok'],l:['gruen|Zelle im Gesichtsfeld'],m:'Mit stärkerem Objektiv wird der sichtbare Ausschnitt kleiner.',tab:['Objektiv','Okular','V','Feld in mm']},
  woelbspiegel:{s:S=>{S.d(.03,.31,1.18,.31).b(.59,.31,.5,-32,32,'blau').p(.12,.31,.12,.1,'gruen')
    .l([[.12,.1],[1.04,.1],[.55,.51]],'gelb').t(.77,.37,'F');},
    f:['1 / f = 1 / g + 1 / b'],l:['blau|Hohlspiegel','gruen|Gegenstand'],m:'Der Wölbspiegel liefert ein virtuelles, aufrechtes Bild.',tab:['f in cm','g in cm','b in cm']},
  hfkopplung:{s:S=>{S.box(.07,.09,1.08,.44).s(reihe(112,t=>[.08+1.06*t,.31+.15*sin(t*12*PI)]),'gruen').d(.08,.31,1.14,.31);},
    f:['f = N / Δt'],l:['gruen|Empfangssignal','weiss|N Schwingungen in Δt'],m:'Eine schwächere Kopplung verändert die Amplitude des Empfangssignals.',tab:['N','Δt in µs','f in MHz']}
};
