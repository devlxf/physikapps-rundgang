// Versuche mit den Geräten aus Schrank 2 und den Oberschränken in A313 und A315: Aufgaben, Startwerte und Rechnungen.
// Reine Daten und Formeln ohne Grafik, damit sie sich ohne Browser prüfen lassen. Aufbauten stehen in sammlungsaufbau.js.
// Kennwerte nach den Geräteanleitungen in den Ordnern 017 bis 022.
const {PI,sqrt,exp,log10,max,min,round,sin,cos,abs,tanh}=Math;
const auf=(id,titel,frage,schritte,formeln,merk,spalten,teile,schrank,mehr={})=>({id,titel,frage,schritte,formeln,merk,spalten,teile,schrank:[].concat(schrank),...mehr});
export const P0=1013;                                     // hPa
const N2=['A313-N2'],O3=['A313-O3'],O4=['A313-O4'],O5=['A313-O5'],Z2=['A315-O2'];

// ---------------------------------------------------------------- Luftdruck, Dampf und Temperatur
export const DRUCK=[
  auf('luftgewicht','Luftgewichtsmesser · Dichte der Luft','Wie viel wiegt ein Liter Luft?',
    ['Lege die Hohlkugel mit geöffnetem Ventil auf die Waage und notiere die Masse.','Pumpe die Kugel leer, schließe das Ventil und wäge noch einmal. In die Kugel passt genau ein Liter.','Presse mit der Fahrradpumpe Luft hinein, höchstens bis 3 bar Überdruck. Wie hängen Druck und Masse zusammen?'],
    ['ρ = Δm / V','ρ = p / (R_{S} T)'],'Luft hat eine Masse. Je mehr Luft in der Kugel ist, desto schwerer wird sie.',['p / hPa','T / °C','m / g'],['drLuftkugel','membranpumpe'],N2),
  auf('thermovergleich','Drei Thermometer im Vergleich','Welches Thermometer passt zu welcher Messung?',
    ['Tauche alle drei Thermometer in dasselbe Bad. Welches zeigt zuerst den Endwert an?','Vergleiche die Messbereiche. Welches Thermometer darf nicht in das heiße Wasser?','Wähle ein Kältebad. Quecksilber erstarrt bei −39 °C. Was bleibt dann noch übrig?'],
    ['ϑ(t) = ϑ_{Bad} + Δϑ e^{-t/τ}'],'Zu jeder Messung gehört ein Thermometer mit passendem Bereich. Warte immer, bis es sich angeglichen hat.',['Bad','t / s','Hg','Alkohol','Tief'],['drThermometer'],N2),
  auf('siedekolben','Siedekolben mit Steigrohr · Dampfdruck','Wie stark drückt der Wasserdampf bei verschiedenen Temperaturen?',
    ['Bringe das Wasser zum Sieden. Warte, bis kräftig Dampf aus dem Rohr strömt und die Luft verdrängt ist.','Tauche das offene Rohrende in die Quecksilberwanne und schalte die Heizung aus.','Lies beim Abkühlen Temperatur und Höhe der Quecksilbersäule ab. Der Luftdruck beträgt 760 mm Quecksilbersäule.'],
    ['p_{Dampf} = p_{0} - ρ g h'],'Beim Abkühlen sinkt der Dampfdruck. Der äußere Luftdruck schiebt das Quecksilber ins Rohr.',['ϑ / °C','h / mm','p0 − h / mm'],['drSiedekolben','samPlatte'],[...N2,'A313-N3']),
  auf('dampfdruck','Dampfdruck verschiedener Flüssigkeiten','Welche Flüssigkeit hat bei gleicher Temperatur den größten Dampfdruck?',
    ['Evakuiere die drei Rohre. Wie hoch steigt das Quecksilber?','Lass in das zweite und dritte Rohr etwas Flüssigkeit ein. Das erste bleibt als Vergleich leer.','Miss, um wie viel die Säulen gesunken sind. Erhöhe danach die Raumtemperatur.'],
    ['p_{D} = ρ g Δh'],'Der Dampfdruck hängt nur von der Flüssigkeit und der Temperatur ab, nicht von der Menge.',['ϑ / °C','Rohr 1','Rohr 2','Rohr 3'],['drDampfdruck','drehschieber'],N2),
  auf('vakuskop','Vakuskop · Kleine Drücke messen','Bei welchem Druck beginnt verdünnte Luft zu leuchten?',
    ['Schalte Pumpe und Hochspannung ein und beobachte das Entladungsrohr. Das Vakuskop bleibt dabei in Stellung I.','Schließe den Absperrhahn, sobald ein dünner Faden leuchtet. Drehe das Vakuskop in Stellung II und ziehe die Höhen der beiden Quecksilberkuppen voneinander ab.','Drehe zurück in Stellung I, öffne den Hahn und pumpe weiter. Unter 2 Torr hilft Stellung III. Miss den Druck zu jeder neuen Leuchterscheinung.','Gib danach einen Wassertropfen dazu und vergleiche II mit III.'],
    ['p_{1} V_{1} = p_{2} V_{2}','1 Torr = 1,333 hPa'],'In Stellung III wird Gas zusammengepresst, bis sein Druck messbar ist. Dampf, der dabei flüssig wird, fehlt in der Anzeige.',['Stellung','p / Torr','p / hPa','Leuchterscheinung'],['drVakuskop','drehschieber','aqZwischen','aqEntladung','phywe25'],[...N2,'A316-7']),
  auf('hgsammler','Quecksilber sicher aufsammeln','Warum darf kein einziges Tröpfchen liegen bleiben?',
    ['In der Schale liegen Tröpfchen aus einem zerbrochenen Thermometer. Klicke eine Stelle an: Der Deckel mit dem Schaumstoff drückt sich auf.','Der Schaumstoff fasst nur wenig. Schraube den Deckel auf, dann fließt das Quecksilber durch das Sieb in den Boden.','Arbeite weiter, bis nichts mehr übrig ist. Wie viel Quecksilber war es?'],
    ['m = ρ V','ρ_{Hg} = 13,5 g/cm^3'],'Quecksilber verdunstet schon bei Zimmertemperatur. Sein Dampf ist giftig, deshalb sammelt man jedes Tröpfchen ein.',['Stelle','Rest','Schaumstoff','Behälter / g'],['drHgsammler'],N2),
  auf('boyle','Boyle-Mariotte im Wasserbecken','Wie hängen Druck und Volumen einer eingeschlossenen Luftmenge zusammen?',
    ['Öffne den Hahn, stelle den Kolben auf 100 ml und schließe den Hahn wieder. Jetzt ist die Luft eingeschlossen.','Schiebe den Kolben langsam hinein. Lies bei mindestens sechs Stellungen das Volumen am Glas und den Druck am Manometer ab.','Trage den Druck über dem Volumen auf, danach über 1/V. Welche Auftragung ergibt eine Gerade?','Lass das Wasser ab und drücke schnell. Beobachte den Zeiger nach dem Loslassen. Wozu steht der Kolbenprober im Wasser?'],
    ['p · V = konst.','p_{1} · V_{1} = p_{2} · V_{2}','p = p_{0} + \\frac{m · g}{A}'],'Bei gleicher Temperatur sind Druck und Volumen antiproportional: halbes Volumen, doppelter Druck.',['V / ml','p / hPa','m / kg'],['drSpritzenkasten'],['A313-O2'])
];
// Kolbenprober im Wasserbecken: Querschnitt in m², Skalenlänge für 100 ml in m, größter Druck am Manometer, Zeitkonstanten des Temperaturausgleichs in s (Wasser, Luft, angenommen)
export const BOYLE={A:6.67e-4,hub:.15,voll:100,leer:30,pmax:2500,tau:[1.1,9],kappa:1.4,bad:[20,20,50]};
export const boylemenge=(V,T=20)=>P0*V/(273.15+T);                       // eingeschlossene Luft p · V / T in hPa · ml / K
export const boyledruck=(menge,V,T=20)=>menge*(273.15+T)/V;
export const gewichtsdruck=m=>P0+m*9.81/BOYLE.A/100;                      // hPa unter dem Kolben, wenn Gewichtsstücke der Masse m darauf liegen
// Ein Zeitschritt für die Temperatur der Luft: Zusammendrücken erwärmt sie, die Umgebung gleicht sie wieder an
export const boylewaerme=(T,V,dV,dt,bad,tau)=>{const K=(T+273.15)*(V/(V+dV))**(BOYLE.kappa-1)-273.15;return bad+(K-bad)*exp(-dt/tau);};
// Masse der offenen Kugel bei p0 und 20 °C enthält die Luft in ihr nicht als Gewicht: Auftrieb und Inhalt heben sich dann auf.
export const KUGEL={V:1,m0:142.38,rest:12,hub:203,voll:P0+3000};
export const luftdichte=(p,T)=>1.2929*(p/1013.25)*273.15/(273.15+T);              // g/l
export const kugelmasse=(p,T)=>KUGEL.m0+KUGEL.V*(luftdichte(p,T)-luftdichte(P0,T));
export const BAEDER=[['Eiswasser',0],['Raumluft',20],['warmes Wasser',45],['siedendes Wasser',100],['Eis mit Salz',-18],['Trockeneis in Alkohol',-78]];
export const THERMO=[{n:'Quecksilber',min:-10,max:150,tau:4,fest:-38.8},{n:'Alkohol, groß',min:-60,max:160,tau:13},{n:'Tieftemperatur',min:-200,max:30,tau:8}];
export const angleich=(a,b,t,tau)=>b+(a-b)*exp(-t/tau);
export const ablesung=(th,T)=>th.fest!=null&&T<=th.fest?'erstarrt':T<th.min-.5?'unter der Skala':T>th.max+.5?'über der Skala':null;
// Dampfdruck in Torr nach Antoine: Wasser, Ethanol, Tetrachlorkohlenstoff
const ANTOINE=[[8.07131,1730.63,233.426],[8.20417,1642.89,230.3],[6.87926,1212.021,226.41]];
export const FLUESSIG=['Wasser','Alkohol','Tetrachlorkohlenstoff'];
export const dampf=(T,i=0)=>10**(ANTOINE[i][0]-ANTOINE[i][1]/(ANTOINE[i][2]+T));
// Höhe der Quecksilbersäule in mm. luft: Anteil der Luft, die beim Eintauchen noch im Kolben war; ihr Druck sinkt mit T
export const saeule=(T,luft=0)=>max(0,760-dampf(min(T,100))-luft*(760-dampf(min(T,100)))*(273.15+T)/373.15);
// Vakuskop: Anzeige in Torr oder null, wenn die Stellung den Druck nicht zeigen kann. dampfanteil kondensiert in Stellung III
export function vakuanzeige(stellung,luft,wasser){
  const p=luft+wasser;
  if(stellung===1)return p<2?null:p>35?null:p;
  if(stellung===2)return luft<.05?null:luft>3?null:luft;
  return null;
}
export const HG={stellen:14,fasst:4,masse:.21};             // Gramm je Stelle

// ---------------------------------------------------------------- Elektrische und magnetische Felder (Oberschrank 3)
export const FELD=[
  auf('feldspaene','Eisenspäne in Öl · Magnetfeld sichtbar machen','Welche Form hat das Magnetfeld um einen Leiter, eine Schleife und eine Spule?',
    ['Wähle das Modell mit dem geraden Leiter. Schalte den Strom kurz ein, höchstens 3 Sekunden bei 5 A.','Führe den Kompass um den Leiter. Die Späne zeigen den Verlauf, der Kompass zeigt die Richtung.','Vergleiche Schleife und Spule. Wo liegen die Späne dicht und gerade nebeneinander? Pole danach um.'],
    ['B = μ_{0} I / (2π r)','B_{Spule} = μ_{0} N I / l'],'Feldlinien haben keinen Anfang und kein Ende. In einer langen Spule laufen sie parallel.',['Modell','I / A','Kompass bei','Richtung'],['ofStapelkasten'],O3),
  auf('flammsonde','Flammsonde · Potenzial im Plattenkondensator','Wie ändert sich das Potenzial zwischen zwei geladenen Netzen?',
    ['Lege die Spannung an die beiden Netze und zünde die Flamme der Sonde. Sie wird aus der kleinen Kartusche gespeist.','Schiebe die Sonde Schritt für Schritt von einem Netz zum anderen. Lies jedes Mal das Voltmeter ab.','Verschiebe die Sonde seitlich, also parallel zu den Netzen. Lösche zum Vergleich die Flamme.'],
    ['φ(x) = E x','E = U / d'],'Im homogenen Feld wächst das Potenzial gleichmäßig mit dem Abstand. Parallel zu den Platten bleibt es gleich.',['U / kV','d / cm','x / cm','φ / kV'],['ofNetzplatten','ofFlammsonde','ofKartusche','ofFeuerzeug'],O3),
  auf('kolbelektroskop','Elektroskop nach Kolb · Ladung und feuchte Luft','Warum verliert ein Elektroskop an manchen Tagen so schnell seine Ladung?',
    ['Reibe den Stab und streife ihn an der Kugel ab. Der Zeiger schlägt aus.','Beobachte eine halbe Minute lang den Zeiger. Erhöhe dann die Luftfeuchtigkeit und wiederhole den Versuch.','Trockne den Isolator mit dem Föhn. Wie lange hält sich die Ladung jetzt?'],
    ['U = Q / C','Q(t) = Q_{0} e^{-t/(RC)}'],'Auf dem Isolator bildet sich bei feuchter Luft ein dünner Wasserfilm. Darüber fließt die Ladung ab.',['Feuchte / %','t / s','U / kV'],['ofElektroskop','ofFoehn'],O3),
  auf('plattenabstand','Plattenkondensator · Platten auseinanderziehen','Was macht die Spannung, wenn man geladene Platten auseinanderzieht?',
    ['Lade den Kondensator bei kleinem Abstand auf 1 kV und trenne danach die Quelle ab.','Ziehe die Platten langsam auseinander und beobachte das Elektroskop. Woher kommt die Energie?','Wiederhole den Versuch mit angeschlossener Quelle. Schiebe zum Schluss die Kunststoffplatte dazwischen.'],
    ['C = ε_{0} ε_{r} A / d','U = Q / C'],'Ohne Quelle bleibt die Ladung gleich. Die Arbeit beim Auseinanderziehen steckt dann im elektrischen Feld.',['Quelle','d / mm','U / kV'],['ofPlattenkondensator','ofKondplatte','ofElektroskop'],O3)
];
// Magnetfeldmodelle. Der Leiter durchstößt die Platte bei [x,y] in m, Vorzeichen: Stromrichtung. Viele Windungen: wirksam sind N·I
export const SPAENE=[
  {n:'Gerader Leiter',N:60,w:[[0,0,1]]},
  {n:'Einzelne Schleife',N:60,r:.026,x:[0]},
  {n:'Spule',N:12,r:.02,x:[-.036,-.018,0,.018,.036]}
];
// Feld in der Plattenebene (Schnitt durch die Schleifenmitte). Gerader Leiter: Kreise; Schleifen: Biot-Savart über 40 Stücke
export function feld(art,x,y,I=1){
  const m=SPAENE[art],k=m.N*I*2e-7;let bx=0,by=0;
  if(m.w)for(const [a,b,q] of m.w){const dx=x-a,dy=y-b,r2=max(dx*dx+dy*dy,2e-5);bx-=k*q*dy/r2;by+=k*q*dx/r2;}
  else for(const a of m.x)for(let i=0;i<40;i++){
    const w=(i+.5)*PI/20,R=m.r,py=R*cos(w),pz=R*sin(w),ly=-R*sin(w)*PI/20,lz=R*cos(w)*PI/20;
    const dx=x-a,dy=y-py,dz=-pz,d3=max(dx*dx+dy*dy+dz*dz,1.2e-5)**1.5;
    bx+=k/2*(ly*dz-lz*dy)/d3;by+=k/2*(lz*dx)/d3;
  }
  return [bx,by];
}
export const flammziel=(U,d,x,flamme)=>flamme?U*min(1,max(0,x/d)):.31*U*min(1,max(0,x/d));
export const isolierzeit=(feuchte,trocken)=>{const f=trocken?min(feuchte,28):feuchte;return 900*exp(-(f-20)/11);}; // s
export const ELEKTROSKOP={C:14e-12,platte:46e-12,Q:2.8e-8,max:8};                                            // F, F, C je Abstreifen, kV
export const PLATTEN={A:PI*.13*.13,Cel:14e-12};
export const kapazitaet=(d,eps=1)=>8.854e-12*eps*PLATTEN.A/(d/1000);

// ---------------------------------------------------------------- Halleffekt, Röhren, Transformatoren (Schrank 3, Oberschränke 4 und 5)
export const HALL=[
  auf('hallgermanium','Halleffekt in Germanium · Leybold 586 850','Warum misst man Magnetfelder mit einem Halbleiter und nicht mit einem Stück Metall?',
    ['Stelle den Querstrom auf 30 mA. Der Magnet ist noch aus. Drehe am Knopf COMP., bis das linke Multimeter null zeigt.','Erhöhe den Magnetstrom schrittweise und trage die Hallspannung bei verschiedenen Feldstärken ein. Pole den Magneten um.','Drücke den Taster HEATER und beobachte die Hallspannung, während der Kristall bis 165 °C warm wird. Das rechte Multimeter zeigt 1 V bei 100 °C.'],
    ['U_{H} = R_{H} I B / d','R_{H} = 1 / (n e)'],'In Germanium gibt es viel weniger freie Elektronen als in Metall. Deshalb ist die Hallspannung schon bei wenigen Milliampere groß.',['I / mA','B / mT','T / °C','U_H / mV'],['hgGrundgeraet','hgPlatine'],'A313-3'),
  auf('hallsilber','Halleffekt in Silber · Leybold 586 81','Wer trägt den Strom im Metall, und wie schnell sind diese Teilchen?',
    ['Stelle den Querstrom auf 20 A. Schalte den Magneten noch nicht ein und drehe das Potentiometer, bis das Mikrovoltmeter null zeigt.','Erhöhe den Magnetstrom und trage die Hallspannung bei verschiedenen Feldstärken ein.','Pole den Magneten um. Berechne aus einem Messwert die Hallkonstante und die Geschwindigkeit der Elektronen.'],
    ['U_{H} = R_{H} I B / d','R_{H} = 1 / (n e)'],'Das Vorzeichen der Hallspannung zeigt, dass sich in Silber negative Teilchen bewegen.',['I / A','B / mT','U / µV'],['ofHallsilber'],O4),
  auf('hallwismut','Halleffekt in Wismut · PHYWE 06415','Warum ist der Halleffekt in Wismut viel größer als in Silber?',
    ['Stelle den Querstrom auf 4 A und gleiche die Anzeige ohne Magnetfeld auf null ab.','Schalte den Magneten ein. 1 A Spulenstrom ergibt ungefähr 35 mT.','Miss bei festem Magnetfeld für mehrere Querströme, danach bei festem Querstrom für mehrere Magnetfelder.'],
    ['U_{H} = R_{H} I B / d'],'Wismut hat nur wenige bewegliche Ladungsträger. Sie müssen schneller sein, deshalb ist die Hallspannung größer.',['I / A','B / mT','U / µV'],['ofHallwismut'],O4),
  auf('magnetfeld7310','Magnetfeldmessgerät NEVA 7310','Wie schnell wird das Feld eines Magneten schwächer?',
    ['Halte die Sonde weit weg vom Magneten und stelle den Nullpunkt ein.','Nähere die Sonde dem Pol. Schalte rechtzeitig auf einen größeren Messbereich um.','Drehe die Sonde vor dem Pol. Bei welchem Winkel ist die Anzeige am größten, wann ist sie null?'],
    ['U_{Hall} ~ B cos(α)'],'Die Hallsonde misst nur den Anteil des Magnetfelds, der senkrecht durch ihr Plättchen geht.',['r / cm','Winkel / °','Bereich','B / mT'],['ofNeva7310'],O4),
  auf('diode555','Vakuumdiode · Leybold 555 07','Wann fließt in einer luftleeren Röhre ein Strom?',
    ['Lege eine Spannung an, ohne den Draht zu heizen. Schalte danach die Heizung ein und warte, bis der Draht glüht.','Nimm die Kennlinie auf: Erhöhe die Anodenspannung in Schritten von 25 V.','Pole die Anodenspannung um. Verringere danach die Heizspannung und vergleiche die Kennlinien.'],
    ['I_{A} ~ U_{A}^{3/2}','e U_{A} = 1/2 m v^2'],'Der glühende Draht gibt Elektronen ab. Nur eine positive Anode zieht sie an, deshalb leitet die Diode in eine Richtung.',['U_H / V','U_A / V','I_A / mA'],['ofDiode'],O4),
  auf('triode555','Triode · Leybold 555 08','Wie steuert eine kleine Spannung einen viel größeren Kreis?',
    ['Stelle die Anodenspannung auf 200 V. Verändere die Gitterspannung von −10 V bis 0 V.','Nimm zwei Kennlinien mit verschiedenen Anodenspannungen auf.','Lege eine kleine Wechselspannung ans Gitter und miss am Arbeitswiderstand, wievielmal größer sie dort ist.'],
    ['I_{A} ~ (U_{G} + U_{A}/μ)^{3/2}','V = ΔU_{A} / ΔU_{G}'],'Ein negatives Gitter hält die Elektronen zurück. So steuert man einen Strom fast ohne Leistung.',['U_A / V','U_G / V','I_A / mA'],['ofTriode'],O4),
  auf('lehroszi','Lehroszilloskop NEVA 6720 · Zwei Arten der Ablenkung','Wie lenken elektrische und magnetische Felder Elektronen ab?',
    ['Lege eine Spannung an die Platten. In welche Richtung und wie weit wandert der Leuchtpunkt?','Schicke stattdessen Strom durch die beiden Spulen. Vergleiche die Richtungen.','Erhöhe die Anodenspannung. Welche der beiden Ablenkungen ändert sich stärker?'],
    ['y = U_{P} l L / (2 d U_{A})','x ~ B / √U_{A}'],'Zwischen den Platten wirkt die Kraft längs des elektrischen Feldes, im Magnetfeld quer dazu.',['U_A / V','U_P / V','I / A','x / mm','y / mm'],['lehroszi'],O4),
  auf('solarpanel','Solarpanel · Der beste Arbeitspunkt','Bei welchem Widerstand liefert das Panel die größte Leistung?',
    ['Miss Spannung und Strom bei verschiedenen Widerständen. Beginne mit offenem Stromkreis.','Berechne jedes Mal die Leistung. Bei welchem Widerstand ist sie am größten?','Verändere Abstand und Neigung. Wie ändern sich Kurzschlussstrom und Leerlaufspannung?'],
    ['P = U I','R = U / I'],'Am meisten Leistung gibt es am Knick der Kennlinie. Dort sind Spannung und Strom zugleich groß.',['R / Ω','U / V','I / mA'],['ofSolarpanel'],O4),
  auf('spulentrafo','Transformator aus Einzelspulen','Wie macht man aus wenigen Volt eine hohe Spannung?',
    ['Setze zwei Spulen auf den Eisenkern und miss beide Spannungen. Vergleiche mit den Windungszahlen.','Tausche die Spulen. Wann wird die Spannung größer, wann kleiner?','Nimm das Joch ab. Ab welcher Spannung leuchtet die Glimmlampe an der großen Spule?'],
    ['U_{2} / U_{1} = N_{2} / N_{1}'],'Die Spannungen verhalten sich wie die Windungszahlen, wenn der Eisenkern geschlossen ist.',['N1','N2','U1 / V','U2 / V'],['ofSpulenkern','ofSpulen'],O4),
  auf('uebungstrafo','Schülerübungstransformator · Leybold 562 80','Welche Spannungen lassen sich mit vier gleichen Wicklungen herstellen?',
    ['Alle vier Wicklungen haben 150 Windungen. Sage für jede der vier Schaltungen die Ausgangsspannung voraus.','Stecke die Brücken und prüfe deine Vorhersage.','Schließe einen Widerstand von 7 Ω an. Warum sinkt die Ausgangsspannung?'],
    ['U_{2} / U_{1} = N_{2} / N_{1}'],'In Reihe geschaltete Wicklungen wirken wie eine lange, parallele wie eine einzige mit dickerem Draht.',['Schaltung','Last','U1 / V','U2 / V'],['ofUebungstrafo'],O5)
];
const E=1.602e-19,ME=9.109e-31;
// Magnet mit durchbohrten Polschuhen: Sättigung ab etwa 8 A. Angabe in T
export const hallfeld=(I,art)=>art?.035*I:1.12*tanh(I/7.6);
export const HALLPROBE=[{R:-8.9e-11,d:5e-5,Imax:20,mag:11,off:4.2e-6},{R:-5e-7,d:2e-3,Imax:5,mag:5,off:21e-6}];
// n-Germanium 586 853: Ladungsträger aus Dotierung und Eigenleitung (Bandabstand 0,67 eV), Beweglichkeiten im Verhältnis 2,1
export const spulenfeld=I=>.45*tanh(I/6.2);                                       // T, zwei Spulen mit 250 Windungen, enger Spalt
export const GERMANIUM={d:1e-3,N:1.2e21,Eg:.67,b:2.1,off:.35,komp:35};
export const hallkonstante=T=>{const K=T+273.15,ni=2.4e19*(K/300)**1.5*Math.exp(GERMANIUM.Eg/2/8.617e-5*(1/300-1/K)),N=GERMANIUM.N,n=N/2+Math.sqrt(N*N/4+ni*ni),q=ni*ni/n,b=GERMANIUM.b;return (q-n*b*b)/(1.602e-19*(q+n*b)**2);};
export const hallgermanium=(I,B,T,c)=>hallkonstante(T)*I*B/GERMANIUM.d+GERMANIUM.off*I+c*GERMANIUM.komp;      // mV bei I in mA
export const hallspannung=(art,I,B,poti)=>{const h=HALLPROBE[art];return h.R*I*B/h.d+h.off*I*(1-poti);};     // V
// Feld auf der Achse eines Zylindermagneten (Br, Länge, Radius in m) im Abstand x vom Pol, in T
export const MAGNETE=[{n:'Blockmagnet',Br:.39,L:.03,R:.02},{n:'Stabmagnet',Br:.62,L:.12,R:.008}];
export const polfeld=(m,x)=>m.Br/2*((m.L+x)/sqrt((m.L+x)**2+m.R**2)-x/sqrt(x*x+m.R**2));
export const BEREICHE=[1,10,100,1000];                       // mT bei Vollausschlag
export const glut=U=>U<=0?0:293+2150*(U/6.3)**.62;           // Drahttemperatur in K
export const saettigung=U=>{const T=glut(U);return T<900?0:1.6*(T/2443)**2*exp(-26000*(1/T-1/2443));};          // mA
export function diodenstrom(UA,UH){const s=saettigung(UH);if(UA<=-1.2||s<1e-6)return 0;const r=2.4e-4*(UA+1.2)**1.5;return r*s/(r**3+s**3)**(1/3);}
export const TRIODE={mu:24,k:.0085,Ra:.3};                   // Ra in MΩ, I in mA
export const triodenstrom=(UA,UG,UH=6)=>{const s=saettigung(UH),u=UG+UA/TRIODE.mu;if(u<=0||s<1e-6)return 0;const r=TRIODE.k*u**1.5;return r*s/(r**3+s**3)**(1/3);};
// Anodenspannung mit Arbeitswiderstand an der Betriebsspannung Ub: Schnitt der Widerstandsgeraden mit der Kennlinie
export function arbeitspunkt(Ub,UG,UH=6){let a=0,b=Ub;for(let i=0;i<40;i++){const m=(a+b)/2;if(Ub-m-TRIODE.Ra*1000*triodenstrom(m,UG,UH)>0)a=m;else b=m;}return a;}
export const OSZI={l:.02,d:.014,L:.115,b:.034,k:4.6e-4};      // Platten, Weg zum Schirm, Spulenbreite in m, T je A
export const ablenkung=(UA,UP,I)=>({y:1000*UP*OSZI.l*OSZI.L/(2*OSZI.d*UA),x:1000*OSZI.k*I*OSZI.b*OSZI.L*sqrt(E/(2*ME*UA))}); // mm
// Solarpanel mit 36 Zellen: S in Anteilen von 1000 W/m²
export const panelstrom=(U,S)=>{const n=36*.0259*1.35,I0=3.1e-9;return S<=0?0:S*.31-I0*(exp(U/n)-1);};          // A
export function panel(R,S){if(R===0)return {U:0,I:panelstrom(0,S)};let a=0,b=24;for(let i=0;i<50;i++){const m=(a+b)/2;if(panelstrom(m,S)-m/R>0)a=m;else b=m;}return {U:a,I:a/R};}
export const licht=(r,w)=>max(0,cos(w*PI/180))*(.3/r)**2*.62; // Lampe im Abstand r (m)
export const WINDUNGEN=[250,500,1000,23000];
export const KERN=[['geschlossen',.985],['ohne Joch',.56],['ohne Eisenkern',.09]];
export const trafo=(U1,N1,N2,kern)=>U1*N2/N1*KERN[kern][1];
// 562 80, vier Schaltungen nach der Anleitung: Brücken, Windungen, U2/U1 ohne Last und mit 7 Ω
export const SCHALTUNG=[
  {n:'A',eingang:'1/2',ausgang:'3/4',bruecken:[[1,6],[2,5],[7,8]],N:[150,300],leer:2,last:1.46},
  {n:'B',eingang:'1/2',ausgang:'3/4',bruecken:[[5,6],[7,8]],N:[300,300],leer:1,last:.73},
  {n:'C',eingang:'1/2',ausgang:'3/4',bruecken:[[5,6],[3,8],[4,7]],N:[300,150],leer:.5,last:.46},
  {n:'D',eingang:'1/3',ausgang:'2/4',bruecken:[[5,7],[6,8]],N:[300,300],leer:1,last:.65}
];
export const uebung=(U1,i,last)=>U1*SCHALTUNG[i][last?'last':'leer'];

// ---------------------------------------------------------------- Zähler, Galvanometer, Franck-Hertz (A315, Oberschrank 2)
export const ZAEHL=[
  auf('franckhertzhg','Franck-Hertz-Versuch mit Quecksilber · NEVA 6750','Warum bricht der Strom in regelmäßigen Abständen ein?',
    ['Heize den Ofen auf 180 °C und warte, bis die Temperatur steht. Erst dann ist genug Quecksilberdampf in der Röhre.','Erhöhe die Beschleunigungsspannung langsam und verfolge den Strom. Notiere die Spannung an jedem Minimum.','Bestimme den Abstand der Minima. Vergleiche danach die Kurven bei 150 °C und bei 180 °C.'],
    ['ΔE = e ΔU','λ = h c / ΔE'],'Ein Elektron gibt seine Energie nur in ganzen Portionen an ein Quecksilberatom ab.',['ϑ / °C','Minimum','U / V'],['ofFranckHertz'],Z2),
  auf('spiegelgalvanometer','Spiegelgalvanometer · Leybold 532 10','Wie macht man einen Strom von wenigen Milliardstel Ampere sichtbar?',
    ['Löse die Arretierung und warte, bis der Lichtzeiger ruhig auf null steht.','Schicke einen winzigen Strom durch das Instrument. Verdopple den Abstand der Skala: Was macht der Ausschlag?','Verändere den Widerstand im Messkreis. Bei welchem Wert stellt sich der Lichtzeiger am schnellsten ein?'],
    ['s = I L / C_{I}','C_{I} = 10^{-8} A/(mm/m)'],'Der Lichtstrahl ist ein langer Zeiger ohne Gewicht. Dreht sich der Spiegel um α, dreht sich das Licht um 2α.',['L / m','I / nA','R / Ω','s / mm'],['ofGalvanometer'],Z2),
  auf('kurzzeitmesser','Digitalzähler · Frequenz oder Zeit messen?','Wann zählt man Impulse, und wann stoppt man besser die Zeit?',
    ['Stelle am Generator 440 Hz ein und zähle eine Sekunde lang die Impulse.','Stelle 3 Hz ein und zähle mehrmals. Miss danach die Dauer einer Schwingung und berechne daraus die Frequenz.','Lass die Kugel fallen und stoppe von Hand mit der großen Stoppuhr. Wie genau ist die Lichtschranke dagegen?'],
    ['f = N / t','f = 1 / T','h = 1/2 g t^2'],'Bei hohen Frequenzen zählt man Impulse. Bei niedrigen misst man genauer die Dauer einer Schwingung.',['Messung','Einstellung','Anzeige'],['ofNevazaehler','ofPhywezaehler','ofStoppuhr'],Z2)
];
// Anodenstrom in willkürlichen Einheiten (Skala 0 bis 10). Minima alle 4,9 V ab 6,9 V (Kontaktspannung 2 V)
export function hgstrom(U,T,UG=1.5){
  if(T<110||U<=1)return 0;
  const dicht=exp((T-180)/22),u=max(0,U-1.4),grund=.013*u**1.55*(150/T)**2.2*(1-.045*max(0,UG-1.5))*exp(-.22*dicht+.22);
  const tiefe=min(.93,.28+.52*dicht**.5),w=(U-6.9)/4.9,an=min(1,max(0,(U-3)/4));
  const f=w-round(w),tal=exp(-((f*4.9/1.15)**2));
  return max(0,grund*(1-an*tiefe*tal));
}
export const minima=n=>6.9+4.9*(n-1);
export const GALVA={C:1e-8,T0:10,Rgrenz:300,Ri:30};            // A je mm Ausschlag bei 1 m Skalenabstand; s; Ω
export const ausschlag=(I,L)=>I*1e-9*L/GALVA.C;                 // I in nA, L in m → mm
export const daempfung=R=>(GALVA.Rgrenz+GALVA.Ri)/(R+GALVA.Ri);  // 1: aperiodischer Grenzfall
export const fallzeit=h=>sqrt(2*h/9.81);
