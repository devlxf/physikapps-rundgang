// Vereinfachtes Modell für die Beobachtung im Rundgang. Einheiten pF, nC, kV, s.
// Stromquelle mit Eigenkapazität (Leidener Flaschen), Leckstrom und Funkenstrecke.
// Beide Glimmlampen liegen im selben Zweig mit dem Plattenkondensator.
export class Ladung {
  spalt = 1.6; abstand = 4; tempo = 1; an = true; geschlossen = true; pol = 1;
  maschine = 0; platte = 0; winkel = 0; funke = 0; nachglut = 0; richtung = 0; anzeige = 0;
  get kapazitaet() { return 8.854 * Math.PI * .104 ** 2 * 1000 / this.abstand; }
  get spannung() { return this.maschine / 90; }
  umpolen() { this.pol *= -1; this.maschine = this.platte = this.nachglut = this.funke = this.richtung = 0; }
  schritt(dt) {
    // Betrieb in Zeitlupe. Kleine Zeitschritte halten die Entladung unabhängig von der Bildrate.
    const C = this.kapazitaet;
    for (let rest=dt; rest>0; rest-=.005) {
      const h=Math.min(rest,.005);
      this.funke=Math.max(0,this.funke-h); this.nachglut=Math.max(0,this.nachglut-h);
      if (this.an) {
        this.winkel+=h*this.tempo*3.1;
        this.maschine+=h*470*this.tempo*this.pol;
      }
      this.maschine*=Math.exp(-h/40); this.platte*=Math.exp(-h/80);
      // Ladungsausgleich bei Überschreiten der vereinfachten Zündspannung beider Lampen.
      if (this.geschlossen) {
        const dU=this.spannung-this.platte/C;
        if (Math.abs(dU)>.16) {
          const dq=(dU-Math.sign(dU)*.105)/(1/90+1/C);
          this.maschine-=dq; this.platte+=dq;
          if (!this.funke || dq*this.pol<0) {
            this.richtung=Math.sign(dq);
            this.nachglut=Math.abs(dq)>6 ? .24 : .095;
          }
        }
      }
      // Näherung für die Modell-Funkenstrecke. Die Glühdauer ist optisch verlängert.
      if (!this.funke && Math.abs(this.spannung)>=3*this.spalt) this.funke=.135;
      if (this.funke) {
        this.maschine=0;
        if (this.geschlossen && Math.abs(this.platte/C)>.16) {
          this.richtung=-Math.sign(this.platte); this.nachglut=.28; this.platte=0;
        }
      }
      if (!this.nachglut) this.richtung=0;
      this.anzeige+=(Math.abs(this.spannung)-this.anzeige)*(1-Math.exp(-h*17));
    }
  }
}
