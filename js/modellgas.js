// Leybold 376 01. SI-Einheiten, 100 klare, 8 gelbe und 4 blaue Glaskugeln.
// Radien, Rückprallzahlen und das Ansprechverhalten der Antriebe sind Modellwerte.
export const H=.4, R=.0325, dt=1/1200;
export const radien=[.0024,.00335,.00435];
export const kugelsatz=Array.from({length:112},(_,i)=>i%28===0?2:i%14===7?1:0);
const g=9.81, tau=2*Math.PI;
export const gasaufgabe={
  id:'gasmodell376',titel:'Kinetische Gastheorie im Glasrohr',
  frage:'Wie verändert sich die Höhenverteilung, wenn die Bodenplatte stärker schwingt?',
  schritte:['Schalte den Antrieb ein. Vergleiche bei 50 Hz die Verteilung der Kugeln bei 30 % und 80 % Anregung.',
    'Beobachte in Zeitlupe einen Stoß zwischen einer blauen und einer kleinen Kugel. Welche ändert ihre Geschwindigkeit stärker?',
    'Schalte den Antrieb aus. Verfolge, wie die Bewegungsenergie und die mittlere Höhe abnehmen.'],
  formeln:['E = m v² / 2','E = m g h'],merk:'Die Platte liefert Energie. Die Kugeln tauschen sie bei Stößen aus.',
  spalten:['f / Hz','Anregung / %','Höhe / cm','E je Kugel / µJ']
};
export function amplitude(anregung,f,lautsprecher){
  const max=lautsprecher ? .005 : .0052;
  const resonanz=lautsprecher?1/Math.sqrt(1+(f/87)**4):1/Math.hypot(1,(f-50)/6);
  return anregung*.01*max*resonanz;
}
export class Modellgas{
  constructor(){
    this.kugeln=[];this.phase=0;this.hub=0;this.rest=0;this.boden=0;this.zeit=0;
    this.verteilung=new Float64Array(10);
    // Mehrere versetzte Schichten einer Spirale, damit sich die Kugeln anfangs nicht schneiden.
    for(const [i,art] of kugelsatz.entries()){
      const r=radien[art];
      const j=i%24,d=.00535*Math.sqrt(j+.5),w=i*2.39996323;
      this.kugeln.push({r,art,m:2500*4*Math.PI*r**3/3,
        x:d*Math.cos(w),z:d*Math.sin(w),y:.005+Math.floor(i/24)*.009,vx:0,vy:0,vz:0});
    }
    this.schritt(.7,0,50);
    for(const p of this.kugeln)p.vx=p.vy=p.vz=0;
    this.zeit=this.phase=this.rest=0;this.messe(1);
  }
  schritt(sekunden,a,f){
    this.rest+=sekunden;
    while(this.rest>=dt){
      this.rest-=dt;this.zeit+=dt;this.phase=(this.phase+tau*f*dt)%tau;
      const vor=this.boden;
      // Begrenzte Bewegung auch beim plötzlichen Umschalten des Antriebs.
      this.hub+=(a-this.hub)*.06;
      this.boden=this.hub*(1+Math.sin(this.phase));
      const v=(this.boden-vor)/dt;
      for(let i=0;i<this.kugeln.length;i++){
        const p=this.kugeln[i];
        p.vy-=g*dt;
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
        for(let j=0;j<i;j++){
          const q=this.kugeln[j],ry=p.y-q.y,d=p.r+q.r;
          if(ry>=d||ry<=-d)continue;
          const rx=p.x-q.x,rz=p.z-q.z,d2=rx*rx+ry*ry+rz*rz;
          if(d2>=d*d||!d2)continue;
          const l=Math.sqrt(d2),nx=rx/l,ny=ry/l,nz=rz/l;
          const s=(d-l)/(p.m+q.m),b=s*q.m,c=s*p.m;
          p.x+=b*nx;p.y+=b*ny;p.z+=b*nz;
          q.x-=c*nx;q.y-=c*ny;q.z-=c*nz;
          const u=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny+(p.vz-q.vz)*nz;
          if(u>=0)continue;
          const impulse=-1.935*u/(p.m+q.m),ip=impulse*q.m,iq=impulse*p.m;
          p.vx+=ip*nx;p.vy+=ip*ny;p.vz+=ip*nz;
          q.vx-=iq*nx;q.vy-=iq*ny;q.vz-=iq*nz;
        }
      }
      for(const p of this.kugeln){
        const d2=p.x*p.x+p.z*p.z;
        if(d2>(R-p.r)**2){
          const l=Math.sqrt(d2),nx=p.x/l,nz=p.z/l;
          p.x=nx*(R-p.r);p.z=nz*(R-p.r);
          const u=1.88*Math.max(0,p.vx*nx+p.vz*nz);
          p.vx-=u*nx;p.vz-=u*nz;
        }
        if(p.y>H-p.r){p.y=H-p.r;p.vy=-.78*Math.abs(p.vy);}
        if(p.y<this.boden+p.r){
          p.y=this.boden+p.r;
          if(p.vy<v){
            // Die elastische Platte ist leicht gewölbt. Ihr lokaler
            // Normalenvektor streut auch senkrecht fallende Kugeln.
            const kick=1.69*(v-p.vy);
            p.vy+=kick;
            p.vx+=p.x*kick*.82*Math.sin(this.phase);
            p.vz+=p.z*kick*.82*Math.sin(this.phase);
          }
          p.vx*=.94;p.vz*=.94;
        }
      }
    }
    this.messe(1-Math.exp(-sekunden/.24));
  }
  messe(alpha){
    let h=0,E=0;
    const hist=new Float64Array(10);
    for(const p of this.kugeln){
      h+=p.y;E+=.5*p.m*(p.vx**2+p.vy**2+p.vz**2);
      hist[Math.floor(p.y/H*10)]++;
    }
    const n=this.kugeln.length;
    this.hoehe=(1-alpha)*(this.hoehe||0)+alpha*h/n;
    this.energie=(1-alpha)*(this.energie||0)+alpha*E/n;
    for(let i=0;i<10;i++)this.verteilung[i]+=alpha*(hist[i]-this.verteilung[i]);
  }
}
