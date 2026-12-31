// Zweig mit den beiden in Reihe geschalteten Wicklungen der Leybold-Spule.
// Nach dem Umschalten liegt statt der Quelle die Glimmlampe im Kreis.
// Idealisiertes Zünden, danach konstante Brennspannung bis I = 0.
export const L=630,R=280,brennspannung=65;
export const energie=I=>.5*L*I*I;
export const dauer=I=>L/R*Math.log1p(I*R/brennspannung);
export function strom(t,I0,U,laden){
  const ziel=(laden?U:-brennspannung)/R;
  return Math.max(0,I0+(I0-ziel)*Math.expm1(-t*R/L));
}
export const magnetaufgabe={
  id:'magnetenergie',titel:'Energie im Magnetfeld',
  frage:'Warum blitzt die Glimmlampe erst beim Umschalten auf?',
  schritte:['Verbinde die Spule mit der Quelle und beobachte den Zeiger. Schalte bei etwa 30 mA auf die Glimmlampe um.',
    'Wiederhole den Versuch bei 60 mA. Vergleiche die gespeicherten Energien und die Dauer der Lichtimpulse.',
    'Wie ändert sich die Energie beim Verdoppeln der Stromstärke?'],
  formeln:['E = L I² / 2','τ = L / R','Uᵢ = −L ΔI / Δt'],
  merk:'Beim Umschalten fließt der Strom zunächst weiter. Das Magnetfeld gibt Energie ab.',
  spalten:['U / V','I₀ / mA','E₀ / mJ','Δt / ms']
};
