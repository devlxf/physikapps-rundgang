// Pulsierende Kugelfronten und Flächen gleichen Gangunterschieds. Alle Maße
// beziehen sich auf die Quellen. Beim Tischmodell sind die Achsen verkürzt.
import * as THREE from 'three';
import { RAEUME } from './plan.js';
import { knopf, tasten } from './messgeraete.js';

export function feldschalter(p) {
  return tasten(...[['wellen','Wellen'],['maxima','Maxima'],['minima','Minima']].map(([key,name])=>
    knopf(()=>name+(p[key]?' ✓':' ＋'),()=>{p[key]=!p[key]; p.feldstatus?.();})));
}

export function schallfeld(W,parent,x,y,z,tisch=false) {
  const R=RAEUME[W.raum], g=new THREE.Group();
  parent.add(g);g.position.set(x,y,z);
  if(tisch)g.scale.set(.425,.425,.25/1.2);
  const u={grenze:{value:new THREE.Vector4(R.x0,R.z0,R.x1,R.z1)},kurz:{value:tisch},
    lambda:{value:1},abstand:{value:1},gegen:{value:0},phase:{value:0},ohr:{value:0}};
  // Pro Quelle reichen 14 Wellen im Raum und 12 auf dem Tisch.
  function schicht(art,n,farbe){
    const material=new THREE.ShaderMaterial({
      side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
      uniforms:{...u,art:{value:art},farbe:{value:new THREE.Color(farbe)}},
      vertexShader:`
        uniform int art;
        uniform bool kurz;
        uniform float lambda,abstand,gegen,phase;
        varying vec3 ort,p;
        varying float alpha;
        void main(){
          float i=float(gl_InstanceID);
          float seite=mod(i,2.)*2.-1.;
          float k=floor(i*.5);
          alpha=1.;
          if(art<2){
            float radius=lambda*(i+fract(phase+float(art)*gegen*.5));
            float a=(uv.x-.5)*3.14159, b=(uv.y-.5)*3.14159;
            p=radius*vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));
            p.x+=(float(art)-.5)*abstand;
            alpha=1.-smoothstep(kurz?1.35:3.4,kurz?1.65:4.7,radius);
          }else{
            // x²/a² − (y²+z²)/(c²−a²) = 1, 2a = |Δs|, 2c = d.
            float a=.5*lambda*(k+.5*mod(float(art-2)+gegen,2.));
            float b2=.25*abstand*abstand-a*a;
            float h=kurz?.39:2.22;
            float z=uv.x*(kurz?1.35:4.4);
            float y=uv.y*h-(kurz?.17:.78);
            p=vec3(seite*a*sqrt(1.+(y*y+z*z)/max(.00001,b2)),y,z);
            if(b2<=0. || (a==0. && seite<0.))alpha=0.;
          }
          vec4 welt=modelMatrix*vec4(p,1.);
          ort=welt.xyz;
          gl_Position=projectionMatrix*viewMatrix*welt;
        }`,
      fragmentShader:`
        uniform vec3 farbe;
        uniform vec4 grenze;
        uniform float ohr;
        uniform bool kurz;
        uniform int art;
        varying vec3 ort,p;
        varying float alpha;
        void main(){
          if(alpha<=0. || ort.x<grenze.x || ort.z<grenze.y || ort.x>grenze.z || ort.z>grenze.w ||
             ort.y<.03 || ort.y>3.1 || (kurz && (abs(p.x)>1.3 || p.z>1.35 || p.y<-.17 || p.y>.22))) discard;
          float d=abs(p.y);
          float zweite=kurz?0.:1.-smoothstep(.006,.009+fwidth(p.y),abs(ort.y-ohr));
          float breite=kurz?.008:.009;
          float linie=1.-smoothstep(breite,breite+max(fwidth(p.y),.004),d);
          linie=max(linie,.32*zweite);
          float staerke=art<2 ? .013+.58*linie : .08+.77*linie;
          if(!kurz)staerke*=smoothstep(.16,.68,length(cameraPosition-ort));
          gl_FragColor=vec4(farbe,staerke*alpha);
          #include <colorspace_fragment>
        }`
    });
    const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1,48,30),material,n);
    m.frustumCulled=false;m.raycast=()=>{};m.renderOrder=art+4;g.add(m);
    return m;
  }
  let netze;
  return (p,dt,d,f,gegen,an=true)=>{
    g.visible=!!(an&&(p.wellen||p.maxima||p.minima));
    if(!g.visible)return false;
    netze??=[schicht(0,14,'#218bff'),schicht(1,14,'#09cde9'),schicht(2,16,'#00d380'),schicht(3,16,'#ff4967')];
    u.lambda.value=(tisch?344:343.4)/f;
    u.abstand.value=d;u.gegen.value=+gegen;u.ohr.value=p.gang?.05:p.app.steuerung.auge;
    u.phase.value=(u.phase.value+dt*f/1200)%1;
    netze.forEach((m,i)=>{
      m.visible=!![p.wellen,p.wellen,p.maxima,p.minima][i];
      m.count=i<2?Math.ceil((tisch?1.65:4.7)/u.lambda.value):2*Math.ceil(d/u.lambda.value);
    });
    return p.wellen;
  };
}
