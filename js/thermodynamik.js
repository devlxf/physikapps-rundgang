// Modellgrößen in g, ml, s, °C und J. Versuche nach den Gerätekarten in 016.
const glas=['A313-N4'],heizen=['A313-N3'];
function aufgabe(id,titel,frage,schritte,formeln,merk,spalten,teile,schrank=glas){
  return {id,titel,frage,schritte,formeln,merk,spalten,teile,schrank};
}
export const WAERME=[
  aufgabe('mischkalorimeter','Dewar · Wärmekapazität von Festkörpern','Welche Probe erwärmt das Wasser am stärksten?',
    ['Wähle die heiße Probe. Im Dewar sind Wasser und Gefäß anfangs 20 °C warm.',
     'Starte den Wärmeaustausch. Warte, bis beide Temperaturen übereinstimmen.',
     'Vergleiche gleich schwere Proben. Welche Rolle spielt die Wärmekapazität des Gefäßes?'],
    ['Q = m c ΔT','Q_{ab} = Q_{auf}'],'Auch das Kalorimeter nimmt Wärme auf.',
    ['Probe','t / s','Wasser / °C','Probe / °C'],['samDewarHolz']),
  aufgabe('elektrowaerme','Dewar · Elektrisches Wärmeäquivalent','Wie viel elektrische Energie erhöht die Temperatur um ein Kelvin?',
    ['Stelle Spannung und Wassermasse ein. Die zwei Heizwendeln sind in Reihe geschaltet.',
     'Starte die Heizung und miss nach 120 s. Vergleiche U I t mit der aufgenommenen Wärme.',
     'Verdopple die Spannung bei gleicher Masse und Zeit. Wie ändert sich die Temperaturzunahme?'],
    ['P = U I','U I t = (m c + C) ΔT'],'Der Temperaturanstieg ist proportional zur zugeführten Energie.',
    ['U / V','t / s','E / J','T / °C'],['samDewarHeiz']),
  aufgabe('dewarisolierung','Dewar · Wärmedämmung im Vergleich','Wie schnell kühlt Wasser in zwei verschiedenen Gefäßen ab?',
    ['Beginne mit derselben Temperatur und Wassermasse für beide Gefäße.',
     'Vergleiche die Temperatur im Glasbecher und im Dewar nach 5, 15 und 30 Minuten.',
     'Verändere die Raumtemperatur und wiederhole die Messung.'],
    ['ΔT = T - T_{Raum}','P = k ΔT'],'Bei großer Temperaturdifferenz fließt mehr Wärme an die Umgebung.',
    ['t / min','Raum / °C','Glas / °C','Dewar / °C'],['samDewar']),
  aufgabe('stickstoffwaerme','Flüssiger Stickstoff · Verdampfungswärme','Warum sinkt die Masse, während die Temperatur fast gleich bleibt?',
    ['Die Simulation zeigt ein offenes, tariertes Gefäß. Wähle den Wärmestrom aus der Umgebung.',
     'Starte die Messung und notiere Zeit, zugeführte Energie und Masseverlust.',
     'Teile die Energie durch die verdampfte Masse. Vergleiche beide Behälter aus A314.'],
    ['Q = P t','L = Q / Δm'],'Beim Sieden wird Energie für den Phasenübergang benötigt.',
    ['t / s','P / W','Q / J','Δm / g'],['dewaralu','dewarkorb'],['A314-7']),
  aufgabe('gasdehnung','Heizplatte · Ausdehnung von Luft','Wie ändert sich das Luftvolumen bei konstantem Druck?',
    ['Erwärme das Wasserbad mit der Heizplatte. Der Kolben kann sich frei bewegen.',
     'Lies bei verschiedenen Temperaturen das gesamte Luftvolumen ab. Rechne in Kelvin um.',
     'Vergleiche V/T für mehrere Messpunkte und ändere das Anfangsvolumen.'],
    ['T / K = t / °C + 273,15','V / T = konstant'],'Bei konstantem Druck wächst das Gasvolumen proportional zur absoluten Temperatur.',
    ['t / s','T / K','V / ml','V/T'],['samPlatte'],heizen),
  aufgabe('wasserkocher','Wasserkocher · Wirkungsgrad','Wie viel der elektrischen Energie erreicht das Wasser?',
    ['Wähle die Füllmenge und starte den Wasserkocher. Beim Sieden schaltet er ab.',
     'Vergleiche die elektrische Energie mit der vom Wasser aufgenommenen Wärme.',
     'Wiederhole den Versuch mit einer anderen Wassermasse. Wohin geht die übrige Energie?'],
    ['Q = m c ΔT','η = Q / (P t)'],'Gefäß und Umgebung nehmen ebenfalls Energie auf.',
    ['m / g','t / s','E / kJ','η / %'],['samKocher'],heizen),
  aufgabe('pyknometer','Pyknometer · Dichte nach Gay-Lussac','Wie lässt sich die Dichte einer unbekannten Flüssigkeit bestimmen?',
    ['Wäge die leere Flasche mit Stopfen und danach die mit Wasser gefüllte Flasche.',
     'Wähle eine Probe und wäge sie im selben Pyknometer bei gleicher Temperatur.',
     'Teile die Masse der Probe ohne Flasche durch das mit Wasser bestimmte Volumen.'],
    ['V = (m_{W} - m_{0}) / ρ_{W}','ρ = (m - m_{0}) / V'],'Die Kapillare im Stopfen legt das Füllvolumen fest.',
    ['Füllung','T / °C','m / g','ρ / g/ml'],['samPyknometer']),
  aufgabe('dilatometer','Dilatometer · Anomalie des Wassers','Warum liegen die beiden Volumenminima bei verschiedenen Temperaturen?',
    ['Lass das Wasserbad von 0 bis 25 °C wärmer werden. Lies den Stand im Steigrohr ab.',
     'Vergleiche die scheinbare Volumenänderung mit dem um die Glasausdehnung korrigierten Wert.',
     'Untersuche den Bereich von 0 bis 8 °C genauer. Wo ist die Dichte des Wassers am größten?'],
    ['ΔV = A Δh + γ_{Glas} V ΔT','ρ = m / V'],'Die Kapillare zeigt die Ausdehnung des Wassers relativ zum Glas.',
    ['T / °C','h / mm','ΔV / µl','korr. / µl'],['samDilatometer'])
];
export const feststoffe=[['Kupfer',.385],['Glas',.84],['Aluminium',.9]];
export const proben=[['Speiseöl',.918,.00072],['Glycerin',1.261,.00051],['Salzlösung',1.073,.00033]];
export const cw=4.18;
// Näherung für reines Wasser bei Atmosphärendruck, hier 0 bis 30 °C, g/ml.
export const wasser=t=>1-((t+288.9414)/(508929.2*(t+68.12963)))*(t-3.9863)**2;
// 382 15, Skalenwert aus dem Kalibrierbeispiel, 22 mm Anfangsstand im Modell.
export const gamma=27.9e-6,skalenwert=.00305,volumen=53.81;
export function ausdehnung(T){
  const echt=volumen*(wasser(0)/wasser(T)-1),schein=echt-gamma*volumen*T;
  return {T,echt,schein,h:22+schein/skalenwert};
}
export function waegung(fuellung,probe,T){
  const [name,rho,beta]=proben[probe];
  const V=50*(1+gamma*(T-20));
  const m=24.38+V*[0,wasser(T),rho/(1+beta*(T-20))][fuellung];
  return {m:Math.round(m*1000)/1000,name:['Leer','Wasser',name][fuellung]};
}
export function messdichte([leer,w,probe],T){
  const V=w>leer?(w-leer)/wasser(T):null;
  return {V,rho:V&&probe>leer?(probe-leer)/V:null};
}
// Gleichgewicht ist die wärmekapazitätsgewichtete Mischung. Die Temperaturdifferenz fällt exponentiell.
export function mischung(m,nr,t){
  const C=150*cw+42,D=m*feststoffe[nr][1],d=70*Math.exp(-t/9);
  return {T:20+D*(70-d)/(C+D),probe:20+D*(70-d)/(C+D)+d};
}
export function elektrisch(U,m,t){
  const I=U/2,E=U*I*t;
  return {I,E,T:20+E/(m*cw+100)};
}
export function abkuehlen(raum,t){
  const T=k=>raum+(75-raum)*Math.exp(-k*t/(200*cw+100));
  return {T:T(.085),glas:T(.65)};
}
// NIST Chemistry WebBook, N2, 5,6 kJ/mol bei 77 K, M = 28,0134 g/mol.
// https://webbook.nist.gov/cgi/cbook.cgi?ID=C7727379&Mask=4
export function verdampfen(P,t){
  const E=P*t,dm=E*28.0134/5600;
  return {T:77.34-273.15,E,dm,m:120-dm};
}
export function gasvolumen(V0,T){return V0*(T+273.15)/293.15;}
export function kochzeit(m,P){return -(m*cw+240)/3*Math.log(1-3*80/P);}
export function kochen(m,P,t){
  const dauer=Math.min(t,kochzeit(m,P)),E=P*dauer;
  const T=20-P/3*Math.expm1(-3*dauer/(m*cw+240)),Q=m*cw*(T-20);
  return {T,E,Q,eta:E?100*Q/E:0};
}
