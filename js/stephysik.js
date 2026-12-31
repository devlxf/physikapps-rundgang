// Effektivwerte im stationären Sinusbetrieb. Die Messgeräte belasten die Schaltung nicht.
export const widerstaende=[1,5,10,100,1000,10000,100000];
export function teiler(U,R1,R2,last=Infinity){
  const R=1/(1/R2+1/last),I=U/(R1+R);
  return {U2:R*I,I,P1:R1*I*I,P2:(R*I)**2/R2};
}
export function bruecke(U,R1,R2,R3,Rx){
  const links=teiler(U,R1,R2).U2,rechts=teiler(U,R3,Rx).U2;
  return {links,rechts,differenz:links-rechts};
}
// Siliziumdiode mit konstanter Durchlassspannung. Entladung über den Lastwiderstand.
// Die letzte Netzperiode nach dem Einschwingen auswerten.
export function gleichrichter(Ueff,bruecke,C,R=1000){
  const n=400,dt=.02/n,k=C?Math.exp(-dt/(R*C*1e-6)):0,kurve=[];
  let u=0,quadratsumme=0;
  for(let i=0;i<3*n;i++){
    const eingang=Ueff*Math.SQRT2*Math.sin(2*Math.PI*i/n);
    const rest=k*u;
    u=Math.max(rest,bruecke?Math.abs(eingang)-1.4:eingang-.7);
    if(i>=2*n){
      kurve.push(u);
      const strom=C?(u-rest)*C*1e-6/dt:u/R;
      quadratsumme+=strom**2;
    }
  }
  return {kurve,I:Math.sqrt(quadratsumme/n),mittel:kurve.reduce((a,b)=>a+b,0)/n,welligkeit:Math.max(...kurve)-Math.min(...kurve)};
}
export function schwingkreis(f,L,C,R,U){
  const w=2*Math.PI*f,X=w*L-1/(w*C),I=U/Math.hypot(X,R);
  return {I,UR:I*R,f0:1/(2*Math.PI*Math.sqrt(L*C)),phase:Math.atan2(X,R)*180/Math.PI};
}
export const STE=[
  {id:'steteiler',titel:'Belasteter Spannungsteiler',frage:'Wie ändert ein Verbraucher die Ausgangsspannung?',
   schritte:['Schalte die Quelle ein und wähle zwei gleiche Messwiderstände.','Miss die Spannung an R₂. Stecke dann Rₗ parallel zu R₂ und vergleiche.','Verdopple die Eingangsspannung. Was passiert mit der Leistung an R₁?'],
   formeln:['U₂ = U · R₂ / (R₁ + R₂)','P₁ = I² R₁'],merk:'Bei Belastung ersetzt der Parallelwiderstand von R₂ und Last den Wert R₂.',spalten:['U / V','R₁ / Ω','R₂ / Ω','Last / Ω','U₂ / V']},
  {id:'stebruecke',titel:'Wheatstone-Brücke',frage:'Wie findet man einen unbekannten Widerstand ohne Strommessung?',
   schritte:['Vergleiche die Potenziale in beiden Zweigen.','Gleiche die Brücke mit R₃ auf 0 V ab. Bestimme Rₓ und decke den Wert auf.','Ändere die Quellspannung. Bleibt die Brücke abgeglichen?'],
   formeln:['Uₘ = Uₗ − Uᵣ','Rₓ = R₂ · R₃ / R₁'],merk:'Bei gleicher Spannung an beiden Abgriffen fließt kein Strom durch das Messgerät.',spalten:['R₁ / Ω','R₂ / Ω','R₃ / Ω','Uₘ / V']},
  {id:'stediode',titel:'Gleichrichtung und Glättung',frage:'Was geschieht mit der negativen Halbwelle?',
   schritte:['Vergleiche Einweggleichrichter und Brückengleichrichter bei 50 Hz.','Stecke den Kondensator parallel zum Lastwiderstand. Miss die Restwelligkeit.','Erkläre, weshalb die Spannung zwischen den Maxima sinkt.'],
   formeln:['Û = √2 · Ueff','τ = R · C'],merk:'Der Kondensator gibt zwischen den Scheiteln Ladung an den Verbraucher ab.',spalten:['Dioden','C / µF','U₋ / V','ΔU / V']},
  {id:'steresonanz',titel:'Resonanz im Reihenschwingkreis',frage:'Bei welcher Frequenz ist der Strom am größten?',
   schritte:['Verändere die Frequenz am Generator. Suche das Maximum des Stroms.','Verdopple die Kapazität und suche erneut.','Tausche den Widerstand und vergleiche die Breite der Resonanzkurven.'],
   formeln:['f₀ = 1 / (2π √(L C))','Uᵣ = I · R'],merk:'Bei Resonanz heben sich die Blindwiderstände auf. Der Wirkwiderstand begrenzt den Strom.',spalten:['f / Hz','C / µF','R / Ω','I / mA']},
  {id:'stefrei',titel:'Freies Experimentieren auf der Rastersteckplatte',frage:'Wie lassen sich Bauteile in Reihe oder parallel schalten?',
   schritte:['Wähle ein Bauteil und tippe zwei benachbarte Kreuze an. Verbinde weitere Kreuze mit Kabeln.','Setze Q+ und Q− für die Quelle und V+ und V− für die Spannungsmessung. Schalte die Quelle ein.','Probiere das Lampenbeispiel aus. Öffne den Schalter und vergleiche die Messwerte.'],
   formeln:['U = R · I','P = U · I'],merk:'Die fünf Buchsen eines Kreuzes sind verbunden. Über ein Kabel verbundene Kreuze haben dasselbe Potenzial.',spalten:['U / V','I / mA','Uₘ / V']}
];
