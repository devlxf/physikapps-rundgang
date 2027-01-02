// Oberflächen und Bauteile für Maschinen in den Großsimulationen: Metall, Lack und Gummi spiegeln eine gedachte Halle mit zwei Lampenbändern
// und einem Fenster. Dazu Prismen, Schnittflächen, halbe Rohre, Federn, Schrauben und Ketten. Wird erst mit der ersten solchen Simulation geladen.
import * as THREE from 'three';
import { bild as lade } from './material.js';


const { PI, sin, cos, sqrt, atan2, hypot } = Math, V3 = THREE.Vector3;
// rau: 0 poliert … 1 stumpf. metall: 1 blankes Metall, 0 Lack, Gummi, Kunststoff. korn: Guss oder Putz. hell: Anteil Grundlicht
export function blech(farbe = '#aeb9c6', { rau = .35, metall = 1, korn = 0, fein = 420, hell = 1, deckt = 1, beid = false, bild = null, schnitt = null, glut = 0 } = {}) {
  const tex = typeof bild === 'string' ? lade(bild, { mitwarten: false }) : bild;
  const m = new THREE.ShaderMaterial({
    transparent: deckt < 1, depthWrite: deckt >= 1, side: beid ? THREE.DoubleSide : THREE.FrontSide, defines: { ...(tex && { BILD: 1 }), ...(korn && { KORN: 1 }), ...(schnitt && { SCHNITT: 1 }) },
    uniforms: { farbe: { value: new THREE.Color(farbe) }, deckt: { value: deckt }, w: { value: new THREE.Vector4(rau, metall, korn, fein) }, hell: { value: hell }, gl: { value: new THREE.Color(0, 0, 0) }, bild: { value: tex }, ebene: schnitt || { value: new THREE.Vector4() } },
    vertexShader: `varying vec3 vN,vP,vO,vC;varying vec2 vU;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=vec3(1.);vO=position;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
vC=instanceColor;
#endif
vN=mat3(modelMatrix)*n;vec4 o=modelMatrix*p;vP=o.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*o;}`,
    fragmentShader: `varying vec3 vN,vP,vO,vC;varying vec2 vU;uniform vec3 farbe,gl;uniform float deckt,hell;uniform vec4 w,ebene;uniform sampler2D bild;
      float zz(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
      float rausch(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(zz(i),zz(i+vec3(1,0,0)),f.x),mix(zz(i+vec3(0,1,0)),zz(i+vec3(1,1,0)),f.x),f.y),mix(mix(zz(i+vec3(0,0,1)),zz(i+vec3(1,0,1)),f.x),mix(zz(i+vec3(0,1,1)),zz(i+vec3(1,1,1)),f.x),f.y),f.z);}
      vec3 halle(vec3 r,float q){float h=r.y,b=.07+q*1.3;vec3 c=mix(vec3(.56,.60,.66),vec3(.84,.89,.95),smoothstep(0.,1.,h));c=mix(c,vec3(.26,.23,.21),smoothstep(.06+q*.3,-.35-q*.5,h));
        vec2 p=r.xz/max(h,.06);float oben=smoothstep(.04,.3,h);c+=oben*(smoothstep(.34+b,.34-b,abs(p.x-.85))+smoothstep(.34+b,.34-b,abs(p.x+1.)))*smoothstep(3.4,2.,abs(p.y))*1.25*(1.-q*.72);
        c+=smoothstep(.5-q*.4,.72+q*.3,-r.x)*smoothstep(-.12-q*.4,.03+q*.2,h)*smoothstep(.62+q*.4,.42-q*.2,h)*vec3(.5,.62,.76)*(1.-q*.5);return c;}
      void main(){
      #ifdef SCHNITT
      if(dot(vP,ebene.xyz)>ebene.w)discard;
      #endif
      vec3 s=normalize(cameraPosition-vP),n=normalize(vN);if(!gl_FrontFacing)n=-n;
      vec3 c=farbe*vC;float a=deckt;
      #ifdef BILD
      vec4 t=texture2D(bild,vU);c*=t.rgb;a*=t.a;
      #endif
      #ifdef KORN
      vec3 k=vO*w.w;float weg=clamp(1.-fwidth(k.x+k.y+k.z)*.3,0.,1.);n=normalize(n+w.z*weg*.8*(vec3(rausch(k),rausch(k+17.3),rausch(k+41.7))-.5));c*=1.-.2*w.z*rausch(k*.37);
      #endif
      vec3 l=normalize(s+vec3(.45,1.1,.1));float nv=max(dot(n,s),0.),nl=max(dot(n,l),0.),q=w.x;
      float haelfte=n.y*.5+.5;vec3 grund=mix(vec3(.30,.28,.28),vec3(.86,.90,.96),haelfte);
      vec3 f0=mix(vec3(.04),c,w.y),f=f0+(max(vec3(1.-q),f0)-f0)*pow(1.-nv,5.);
      vec3 spiegel=mix(halle(reflect(-s,n),q),grund*.92,smoothstep(.35,1.,q)*.75);
      float g=pow(max(dot(n,normalize(l+s)),0.),mix(420.,9.,sqrt(q)))*mix(1.1,.28,q);
      vec3 o=c*(1.-w.y)*(grund*.62+nl*.5)+f*(spiegel*1.05+g)+c*w.y*q*(grund*.22+nl*.25);
      gl_FragColor=vec4(o*hell+gl,min(1.,a+(deckt<1.?pow(1.-nv,3.)*.5:0.)));
      #include <colorspace_fragment>
      }`
  });
  m.setze = f => m.uniforms.farbe.value.set(f); m.decke = a => { m.uniforms.deckt.value = a; }; m.glueh = (f, k) => m.uniforms.gl.value.set(f).multiplyScalar(k); if (glut) m.glueh(farbe, glut); return m;
}
export const WERK = {
  stahl: (o) => blech('#c9d1d9', { rau: .22, ...o }), alu: (o) => blech('#d8dde2', { rau: .42, ...o }), guss: (o) => blech('#9aa3ab', { rau: .62, metall: .85, korn: .5, ...o }), eisen: (o) => blech('#6e757d', { rau: .5, metall: .9, korn: .25, ...o }),
  messing: (o) => blech('#d8b25a', { rau: .25, ...o }), kupfer: (o) => blech('#c9794a', { rau: .28, ...o }), chrom: (o) => blech('#eef2f6', { rau: .06, ...o }), gummi: (o) => blech('#1c1e21', { rau: .85, metall: 0, korn: .2, ...o }),
  lack: (f, o) => blech(f, { rau: .16, metall: 0, ...o }), matt: (f, o) => blech(f, { rau: .7, metall: 0, ...o })
};
const form2 = (P, L = []) => { const S = new THREE.Shape(P.map(p => new THREE.Vector2(...p))); for (const l of L) S.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(...p)))); return S; };
// Kreisbogen als Punkte, Winkel in Grad gegen den Uhrzeigersinn
export const kreisbogen = (x, y, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const w = (a + (b - a) * i / n) * PI / 180; return [x + r * cos(w), y + r * sin(w)]; });
// Grundriss [x, nach hinten] zwischen den Höhen y0 und y1
export const prisma = (A, P, y0, y1, m, ziel, { loecher = [] } = {}) => A.netz(new THREE.ExtrudeGeometry(form2(P, loecher), { depth: y1 - y0, bevelEnabled: false, curveSegments: 8 }).rotateX(-PI / 2), m, 0, y0, 0, ziel);
// Querschnitt in der x-y-Ebene, von z = vorn um tief nach hinten gezogen. rot: Farbe der Schnittfläche vorn
export function schnittteil(A, P, tief, m, ziel, { loecher = [], vorn = 0, schnitt = null, rund = 0 } = {}) {
  const g = new THREE.ExtrudeGeometry(form2(P, loecher), { depth: tief - 2 * rund, bevelEnabled: rund > 0, bevelSize: rund, bevelThickness: rund, bevelOffset: -rund, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, vorn - tief + rund); const n = A.netz(g, m, 0, 0, 0, ziel);
  if (schnitt) A.netz(new THREE.ShapeGeometry(form2(P, loecher)), schnitt, 0, 0, vorn + .0012, ziel); return n;
}
export const flaeche = (A, P, m, z, ziel, L = []) => A.netz(new THREE.ShapeGeometry(form2(P, L)), m, 0, 0, z, ziel);
// Rohr, dessen Hälfte vor der Ebene z = 0 fehlt. Die Punkte liegen in dieser Ebene
export function halbrohr(A, P, r, m, ziel, { n = 60, dick = .012, schnitt = null } = {}) {
  const K = new THREE.CatmullRomCurve3(P.map(p => new V3(p[0], p[1], 0)), false, 'catmullrom', .5); for (const R of dick ? [r, r + dick] : [r]) { const g = new THREE.TubeGeometry(K, n, R, 32), p = g.attributes.position, ix = []; for (let i = 0; i < g.index.count; i += 3) { const a = [0, 1, 2].map(k => g.index.getX(i + k)); if ((p.getZ(a[0]) + p.getZ(a[1]) + p.getZ(a[2])) / 3 < 1e-4) ix.push(...a); } g.setIndex(ix); A.netz(g, m, 0, 0, 0, ziel); }
  if (schnitt && dick) for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= n; i++) { const q = K.getPointAt(i / n), t = K.getTangentAt(i / n); L.push([q.x - t.y * s * r, q.y + t.x * s * r, q.x - t.y * s * (r + dick), q.y + t.x * s * (r + dick)]); } flaeche(A, [...L.map(q => [q[0], q[1]]), ...L.reverse().map(q => [q[2], q[3]])], schnitt, .0006, ziel); } return K;
}
// Schraubenfeder um die y-Achse, Höhe 1: über scale.y wird sie länger und kürzer, der Draht bleibt fast rund
export const feder = (A, r, d, gaenge, h, m, x, y, z, ziel) => { const P = [], n = gaenge * 14; for (let i = 0; i <= n; i++) { const u = i / n, w = u * gaenge * 2 * PI, e = u < 1 / gaenge ? u * gaenge * .35 / gaenge : u > 1 - 1 / gaenge ? 1 - (1 - u) * gaenge * .35 / gaenge : .35 / gaenge + (u - 1 / gaenge) / (1 - 2 / gaenge) * (1 - .7 / gaenge); P.push(new V3(r * cos(w), e * h, r * sin(w))); } return A.netz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n * 2, d, 8), m, x, y, z, ziel); };
// Sechskantschraube, Kopf nach +y
export function schraube(A, r, m, x, y, z, ziel, { achse = 'y', schaft = 0 } = {}) { const g = A.gruppe(x, y, z, ziel); A.zyl(r * 1.35, r * 1.35, r * .25, m, 0, r * .12, 0, g, { n: 24 }); A.zyl(r, r, r * .8, m, 0, r * .6, 0, g, { n: 6 }); if (schaft) A.zyl(r * .5, r * .5, schaft, m, 0, -schaft / 2, 0, g, { n: 14 }); if (achse === 'z') g.rotation.x = PI / 2; if (achse === 'x') g.rotation.z = -PI / 2; return g; }
// Zahnrad in der x-y-Ebene, Dicke mittig. loch: Halbmesser der Bohrung, fenster: Zahl der Aussparungen
export function zahnrad(A, r, z, dick, m, ziel, { loch = .02, fenster = 0, tief = r * .16 } = {}) {
  const P = []; for (let i = 0; i < z; i++) for (const [u, q] of [[-.3, 0], [-.14, 1], [.14, 1], [.3, 0]]) { const w = (i + u) / z * 2 * PI; P.push([(r - tief / 2 + q * tief) * sin(w), (r - tief / 2 + q * tief) * cos(w)]); }
  const L = [kreisbogen(0, 0, loch, 360, 0, 28)]; if (fenster) for (let i = 0; i < fenster; i++) { const w = 360 * i / fenster, h = 360 / fenster * .33, a = r * .84, b = loch + r * .2; L.push([...kreisbogen(0, 0, a, w - h, w + h, 10), ...kreisbogen(0, 0, b, w + h * .8, w - h * .8, 8)]); }
  const g = new THREE.ExtrudeGeometry(form2(P, L), { depth: dick, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -dick / 2); return A.netz(g, m, 0, 0, 0, ziel);
}
// Kette oder Riemen außen um mehrere Kreise [x, y, r], gegen den Uhrzeigersinn aufgezählt. ort(s) → [x, y, Winkel]
export function kettenweg(K) {
  const n = K.length, T = K.map((a, i) => { const b = K[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy), w = atan2(dy, dx) - Math.acos((a[2] - b[2]) / d); return { w, a: [a[0] + a[2] * cos(w), a[1] + a[2] * sin(w)], b: [b[0] + b[2] * cos(w), b[1] + b[2] * sin(w)] }; }), S = []; let L = 0;
  for (let i = 0; i < n; i++) { const t = T[i], v = T[(i + n - 1) % n].w, k = K[i]; let u = t.w - v; while (u < 0) u += 2 * PI; S.push({ s: L, l: u * k[2], k, von: v }); L += u * k[2]; const l = hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]); S.push({ s: L, l, t }); L += l; }
  return { lang: L, ort(s) { s = ((s % L) + L) % L; const q = S.findLast(q => q.s <= s), u = s - q.s; if (q.k) { const w = q.von + u / q.k[2]; return [q.k[0] + q.k[2] * cos(w), q.k[1] + q.k[2] * sin(w), w + PI / 2]; } const { a, b } = q.t, f = u / q.l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, atan2(b[1] - a[1], b[0] - a[0])]; } };
}

