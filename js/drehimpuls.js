// Vertikaler Drehimpuls von Kreisel und Sitz. Winkel in rad, Drehzahlen in U/min.
// Die Anfangsdrehzahl gibt ein Helfer bei festgehaltenem Schemel vor.
// Danach wirken keine äußeren Drehmomente um die Hochachse.
// J umfasst auch den Bahndrehimpuls des Radschwerpunkts vor der Person.
const U = Math.PI / 30;
const JRad = .11, JQuer = .06; // kg m², geschätzte Trägheitsmomente
export class Drehimpuls {
  constructor() {
    this.neu();
  }
  neu() {
    this.achse = this.ziel = this.phi = this.psi = this.drehzahl = this.gesamt = 0;
    this.traegheit = 4;
    this.pause = false;
  }
  get alpha() { return this.achse * Math.PI / 180; }
  get rad() { return JRad * U * this.drehzahl * Math.sin(this.alpha); }
  get sitz() { return this.gesamt - this.rad; }
  get omega() {
    // Rad spinnt relativ zur Achse. Bei der Rotation des Schemels nimmt
    // es auch an dessen Bewegung um die Hochachse teil.
    return this.sitz / (this.traegheit + JQuer + (JRad - JQuer) * Math.sin(this.alpha) ** 2);
  }
  get touren() { return this.omega / U; }
  andrehen(n) {
    this.drehzahl = n;
    this.gesamt = this.rad;
    this.pause = false;
  }
  schritt(dt) {
    if (this.pause) return;
    const alt = this.omega;
    this.achse += Math.max(-118 * dt, Math.min(118 * dt, this.ziel - this.achse));
    this.phi += (alt + this.omega) * .5 * dt;
    this.psi = (this.psi + this.drehzahl * U * dt) % (2 * Math.PI);
  }
}

// Armhaltung für Bild und Rechnung. Die andere Seite entsteht durch Spiegeln
// an der Körpermitte. Der Koordinatenursprung liegt auf der Schemelachse.
export const schulter = [.204, 1.167, .008], oberarm = .302, unterarm = .271, handlaenge = .058;
export function armhaltung(weite) {
  const b = .16 + weite * 1.36, c = .21 - .14*weite;
  const [x,y,z] = schulter;
  const ellenbogen = [x+oberarm*Math.sin(b)*Math.cos(c), y-oberarm*Math.cos(b)*Math.cos(c), z+oberarm*Math.sin(c)];
  // Die Hand folgt dem Unterarm, die Armlängen ändern sich nicht.
  const a = 1.92 - weite*1.80, f = .91 - .40*weite;
  const richtung = [Math.cos(a),Math.sin(a)*Math.sin(f),Math.sin(a)*Math.cos(f)];
  const griff = ellenbogen.map((v,i)=>v+(unterarm+handlaenge)*richtung[i]);
  return {ellenbogen,griff,richtung};
}

// J eines homogenen Stabs um die senkrechte Achse (Integration von r² dm).
function stab(m,[x,,z],[u,,w]) {
  return m*(x*x+x*u+u*u+z*z+z*w+w*w)/3;
}
export function hantelTraegheit(weite,masse) {
  const {ellenbogen,griff}=armhaltung(weite);
  const arm=stab(2.2,schulter,ellenbogen)+stab(1.7,ellenbogen,griff);
  // Grundwert für Rumpf, Beine und Schemel. Je eine Hantel als Punktmasse.
  return 3.2+2*(arm+masse*(griff[0]**2+griff[2]**2));
}

export class Hantelversuch {
  constructor(){this.neu();}
  neu(){
    this.phi=this.gesamt=0;
    this.weite=this.ziel=1;
    this.masse=3;
    this.pause=false;
  }
  get traegheit(){return hantelTraegheit(this.weite,this.masse);}
  get omega(){return this.gesamt/this.traegheit;}
  get touren(){return this.omega/U;}
  andrehen(n){
    this.gesamt=this.traegheit*n*U;
    this.pause=false;
  }
  schritt(dt){
    if(this.pause)return;
    const vorher=this.omega;
    this.weite+=Math.max(-dt,Math.min(dt,this.ziel-this.weite));
    this.phi+=(vorher+this.omega)*dt/2;
  }
}
