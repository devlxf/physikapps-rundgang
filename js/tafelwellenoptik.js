// Skizzen zu den Versuchen in A316, Schrank 5. Alle Winkel vom Lot aus gemessen.
import { reihe } from './kreideskizze.js';

const winkel = { tab: ['α in °', 'U in mV'], ax: ['α', 'U'] };
const strecke = { tab: ['x in mm', 'U in mV'], ax: ['x', 'U'] };
function sender(S, eng) {
  S.box(.06,.27,.12,.1).d(.18,.32,1.15,.32).t(.12,.23,'S').t(1.09,.29,'0°');
  for (const r of [.22,.38,.54,.7,.86]) {
    const a = eng ? 11 : Math.min(60,16/r);
    S.b(.18,.32,r,-a,a,'gelb');
  }
  if (eng) S.l([[.18,.27],[.31,.21]]).l([[.18,.37],[.31,.43]]);
  S.b(.18,.32,.78,-21,21,'blau').p(.18,.32,.91,.05,'gruen').t(.96,.06,'E').b(.18,.32,.45,0,20,'gruen').t(.69,.26,'α',.045,'gruen');
}
function spalte(n, laser = false) {
  return S => {
    const b = .32/n;
    for(let i=0;i<=n;i++) S.l([[.36,i ? .16+(i-.36)*b : .025],[.36,i<n ? .16+(i+.36)*b : .61]],'weiss',{dick:2});
    for(let i=0;i<n;i++) {
      const y = .16+(i+.5)*b;
      S.p(.035,y,.33,y,'gelb').l([[.36,y],[1.09,.105]],i%2 ? 'blau' : 'gruen');
      if(!laser) for(const r of [.09,.18,.27]) S.b(.36,y,r,-30,30,'gelb');
    }
    S.d(.37,.32,1.09,.32).b(.36,.32,.47,0,16,'rot').t(.89,.27,'α',.04,'rot').p(.36,.32,1.09,.105,'rot');
    if(laser) S.wand(1.1,.04,.57,1).p(1.16,.32,1.16,.105,'gelb',{doppelt:true}).t(1.22,.23,'x').t(.75,.55,'L');
    else S.t(1.14,.11,'E').t(.73,.55,n===1 ? '25 mm breit' : 'd = 50 mm');
  };
}
function stehend(S, wand) {
  S.box(.02,.26,.1,.1).t(.07,.22,'S');
  if(wand) S.wand(1.12,.06,.56,1);
  else S.box(1.12,.26,.1,.1).t(1.17,.22,'S');
  S.d(.12,.31,1.12,.31);
  for(const z of [-1,1]) S.s(reihe(96,t=>[.12+t,.31+z*.16*Math.cos(4*Math.PI*t)]),z>0 ? 'blau' : 'gelb');
  S.p(.37,.54,.62,.54,'gruen',{doppelt:true}).t(.495,.62,'λ / 2',.045,'gruen').t(.75,.1,'Knoten').p(.75,.12,.745,.29);
}
function linien(S, detail) {
  S.box(.04,.08,1.13,.19);
  for (const [x,f] of [[.13,'blau'],[.29,'blau'],[.78,'gruen'],[.936,'gelb'],[.955,'gelb']]) S.l([[x,.09],[x,.26]],f);
  if(detail) {
    S.d(.935,.27,.45,.4).d(.96,.27,.81,.4).box(.45,.4,.36,.15);
    for(const x of [.55,.71]) S.l([[x,.41],[x,.54]],'gelb');
    S.t(.49,.62,'577 nm',.04).t(.79,.62,'579 nm',.04);
  } else S.p(.04,.51,1.17,.51).t(1.19,.58,'λ').t(.29,.39,'436',.042,'blau').t(.78,.39,'546',.042,'gruen').t(.99,.39,'nm',.042);
}
const laser = { tab: ['Farbe','L in mm','x in mm','λ in nm'] };
export const WELLENOPTIKBILD = {
  we1: { ...winkel, s:S=>sender(S,false), f:['U = U(α)'], l:['gelb|S sendet Ultraschall','gruen|E im Abstand 250 mm','blau|Empfänger auf Kreisbogen'], m:'Die Empfangsspannung hängt auch von der Richtung ab.' },
  we2: { ...winkel, s:S=>sender(S,true), f:['U bei gleichem Abstand'], l:['gelb|Parabolaufsatz am Sender','gruen|Empfänger schwenken','blau|Breite bei halber Spannung messen'], m:'Ein engeres Bündel verlangt eine genauere Ausrichtung.' },
  we3: { s:S=>S.boden(.12,1.12,.53).d(.62,.53,.62,.01).p(.2,.07,.62,.53,'gelb').p(.62,.53,1.04,.07,'gruen').b(.62,.53,.26,90,132,'gelb').b(.62,.53,.18,48,90,'gruen').t(.5,.23,'α').t(.71,.32,'β').t(.68,.045,'Lot',.04),
    f:['α = β'], l:['gelb|α Einfallswinkel','gruen|β Ausfallswinkel'], m:'Beim stärksten Echo sind die Beträge der beiden Winkel gleich.',tab:['α in °','β in °','U in mV'],ax:['α','β'] },
  we4: { s:S=>{ S.box(.55,.06,.22,.46).p(.05,.29,.54,.29,'gelb').p(.55,.34,.45,.42,'blau').p(.77,.29,.89,.29,'gruen').t(.66,.61,'Schaumstoff'); for (let i=0;i<5;i++) S.k(.66,.12+i*.085,.027); },
    f:['E = E_R + E_T + E_A'], l:['blau|R Reflexion','gruen|T Durchgang','gelb|A Absorption'], m:'Wenig Durchgang und ein schwaches Echo sprechen für starke Absorption.',tab:['Aufbau','Winkel','U in mV'] },
  we5: { ...winkel,s:S=>S.l([[.32,.08],[.92,.08],[.62,.6],[.32,.08]]).d(.04,.35,1.16,.35).l([[.06,.35],[.476,.35],[.738,.395]],'gelb').p(.738,.395,1.15,.53,'gelb').t(.62,.22,'warm',.05,'rot').t(.19,.28,'kalt').t(.98,.27,'kalt'),
    f:['c = λ · f','c_w > c_k'],l:['rot|w warme Luft','weiss|k kalte Luft','gelb|f bleibt gleich'],m:'Im warmen Luftprisma läuft der Schall schneller. Der Strahl knickt zur Spitze hin ab.' },
  we6: { ...strecke,s:S=>S.box(.09,.15,.1,.09).box(.34,.38,.1,.09).p(.19,.19,1.07,.42,'gelb').p(.44,.42,1.07,.42,'gruen').t(1.13,.44,'E').t(.14,.11,'S_2').t(.39,.55,'S_1').p(.12,.3,.3,.3,'weiss',{doppelt:true}),
    f:['Δs = k · λ','Δs = (k + 1/2) · λ'],l:['gelb|oben Verstärkung','gruen|unten Abschwächung','weiss|k ganze Zahl'],m:'Verschiebt man einen Sender um eine Wellenlänge, wiederholt sich das Muster.' },
  we7: { ...winkel,s:S=>S.box(.14,.18,.1,.08).box(.14,.4,.1,.08).p(.24,.22,1.09,.08,'gelb').p(.24,.44,1.09,.08,'gruen').d(.24,.33,1.1,.33).p(.08,.22,.08,.44,'weiss',{doppelt:true}).t(.035,.34,'d').t(1.15,.09,'E').t(.68,.57,'d = 40 mm'),
    f:['d · sin α ≈ k · λ'],l:['gelb|d Abstand der Sender','gruen|k Ordnung des Maximums','weiss|Näherung für große Entfernung'],m:'Beide Sender schwingen im gleichen Takt. Der Wegunterschied bestimmt die Verstärkung.' },
  we8: { ...winkel,s:S=>S.boden(.08,.87,.34).punkt(.16,.14).t(.1,.14,'S').punkt(.16,.54).t(.1,.55,'S_2').d(.16,.54,.64,.34).l([[.16,.14],[.64,.34],[1.12,.14]],'gruen').p(.16,.14,1.12,.14,'gelb').t(1.17,.15,'E'),
    f:['Δs = s_2 - s_1'],l:['gelb|direkter Weg von S','gruen|Umweg über den Spiegel','weiss|Spiegelquelle hinter der Wand'],m:'Ein Sender und seine Spiegelquelle erzeugen gemeinsam das Interferenzmuster.' },
  we9: { ...winkel,s:S=>{ S.wand(.46,.29,.6).d(.46,.29,1.18,.29).t(.9,.55,'Schatten'); for(const x of [.1,.2,.3,.4]) S.l([[x,.03],[x,.57]],'gelb'); for(const r of [.12,.22,.32,.42]) S.b(.46,.29,r,-40,0,'gruen').l([[.46+r,.29],[.46+r,.03]],'gruen'); },
    f:['U im Schatten > 0'],l:['gelb|einfallende Welle','gruen|gebeugte Welle'],m:'An der Kante breitet sich Schall in den geometrischen Schatten aus.' },
  we10: { ...winkel,s:spalte(2),f:['d · sin α = k · λ'],l:['gelb|d Abstand der Spaltmitten','rot|α Richtung zum Maximum','weiss|k Ordnung'],m:'Beide Öffnungen wirken wie zwei gleichphasige Sender.' },
  we11: { ...winkel,s:spalte(1),f:['b · sin α = λ'],l:['rot|α zum ersten Minimum','weiss|b Breite des Spalts','gelb|Die Halbspalten löschen sich aus'],m:'Am ersten Minimum unterscheiden sich entsprechende Wege beider Spalthälften um λ / 2.' },
  we12: { ...strecke,s:S=>stehend(S,false),f:['λ = 2 · Δx / n'],l:['gruen|n Abstände zwischen Bäuchen','weiss|Δx gesamte Messstrecke'],m:'Zwei gegenläufige Wellen gleicher Frequenz bilden ein ortsfestes Muster.' },
  we13: { ...strecke,s:S=>stehend(S,true),f:['c = λ · f','f = 41 kHz'],l:['gruen|λ doppelter Bauchabstand','gelb|einfallende und reflektierte Welle'],m:'An einer festen Wand liegt ein Druckbauch. Benachbarte Druckbäuche sind λ / 2 voneinander entfernt.' },
  laserdoppelspalt: { ...laser,s:spalte(2,true),f:['d · sin α = k · λ','tan α = x / L'],l:['gelb|d Abstand der Spaltmitten','rot|α Richtung zum Maximum'],m:'Bei gleicher Schirmweite liegen die roten Streifen weiter auseinander als die grünen.' },
  lasergitter: { ...laser,s:spalte(5,true),f:['λ = d · sin α / k','d = 0,1 mm'],l:['gelb|100 Striche je cm','rot|tan α = x / L','weiss|k = 1 für den ersten Seitenfleck'],m:'Viele beleuchtete Spalte machen die Hauptmaxima schmal.' },
  lasereinzelspalt: { ...laser,s:spalte(1,true),f:['b · sin α = λ','tan α = x / L'],l:['rot|α Richtung zum ersten Minimum','gelb|2 x Breite der Mitte','weiss|b Spaltbreite'],m:'Je enger der Spalt, desto breiter das zentrale Maximum.' },
  digitalspektrum: { s:S=>linien(S,false), f:['E = h · f = h · c / λ'],l:['gruen|Hg emittiert einzelne Linien','gelb|Die heiße Wendel strahlt breitbandig','weiss|Belichtungszeit anpassen'],m:'Die Wellenlängen der Emissionslinien sind für ein Element charakteristisch.',tab:['Quelle','Farbe','λ in nm','Signal in %'],ax:['λ','I'] },
  handspektroskop: { s:S=>{ S.box(.09,.08,.04,.16).box(.09,.28,.04,.25).p(.13,.26,.88,.26).box(.88,.16,.03,.26,'gelb').linse(1,.26,.17,true);
    for(const [x,f] of [[.25,'blau'],[.47,'gruen'],[.69,'rot']]) S.d(x,.51,.88,.26,f); S.l([[.19,.51],[.72,.51]]).t(.44,.6,'Skala').t(.09,.055,'Spalt',.042).t(.88,.1,'Gitter',.045,'gelb'); },
    f:['d · sin α = λ'],l:['gelb|Gitter vor dem Okular','weiss|Skala für die erste Ordnung','gruen|Folie bis zur Deckung drehen'],m:'Die Skala zeigt die Wellenlänge an, wenn Spalt und Gitter richtig ausgerichtet sind.',tab:['Farbe','λ in nm','Papierlagen'] },
  taschenspektroskop: { s:S=>linien(S,true),f:['Δλ ≈ 2 nm'],l:['gelb|gelbes Linienpaar des Quecksilbers','weiss|Spalt verkleinern und scharf stellen'],m:'Ein enger Spalt trennt nahe Linien besser, lässt aber weniger Licht durch.',tab:['Spalt','Helligkeit','Linienzahl'] },
  pohllicht: { s:S=>{ S.box(.1,.34,.65,.1).p(.13,.07,.37,.34,'gelb').p(.37,.34,.61,.07,'gruen').l([[.37,.34],[.42,.44],[.47,.34]],'blau').p(.47,.34,.71,.07,'blau').t(.425,.54,'Glimmer');
    for(const r of [.06,.12,.17]) S.k(1,.3,r,'gruen'); },
    f:['Δs = 2 n d · cos β'],l:['blau|β Winkel im Glimmer','weiss|d = 0,07 mm','gruen|Phasensprung an der Vorderseite'],m:'Die beiden Reflexe überlagern sich. Gleiche Einfallswinkel ergeben Ringe.',tab:['Farbe','Abstand','Radius'] },
  linsenbank: { s:S=>S.l([[.04,.3],[1.18,.3]]).linse(.6,.3,.24,true).p(.1,.3,.1,.15,'gelb').p(1.1,.3,1.1,.45,'gelb').l([[.1,.15],[.6,.15],[1.1,.45]],'rot').l([[.1,.15],[1.1,.45]],'gruen').punkt(.85,.3).t(.85,.36,'F').t(.35,.52,'g').t(.85,.52,'b'),
    f:['1 / f = 1 / g + 1 / b','B / G = b / g'],l:['rot|Parallelstrahl','gruen|Mittelpunktstrahl','gelb|Gegenstand und reelles Bild'],m:'Steht der Gegenstand bei der doppelten Brennweite, ist das scharfe Bild gleich groß.',tab:['g in mm','b in mm','B in mm','f in mm'] },
  gruenkaleidoskop: { s:S=>{ for(let i=0;i<6;i++) {
    const a=i*Math.PI/3, b=a+(i%2 ? .72 : Math.PI/3-.72);
    S.l([[.61,.31],[.61+.31*Math.cos(a),.31+.31*Math.sin(a)]],i<2?'weiss':'blau').punkt(.61+.23*Math.cos(b),.31+.23*Math.sin(b),'gruen',.022);
  } S.b(.61,.31,.12,-60,0,'gelb').t(.78,.42,'α',.042,'gelb'); },
    f:['N = 360° / α'],l:['gelb|α Winkel der Spiegel','gruen|N Teilbilder mit Original','weiss|hier N gerade'],m:'Bei jeder Spiegelung kehrt sich die Orientierung um.',tab:['α in °','N','N · α'] }
};
