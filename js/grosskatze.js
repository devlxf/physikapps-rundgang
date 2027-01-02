// Die Katze für Schrödingers Gedankenexperiment, sitzend oder eingerollt. Der Körper ist eine einzige glatte Haut: Kugeln und Kegel für Rumpf, Schenkel,
// Beine, Pfoten und Zehen fließen weich ineinander, daraus wird einmal ein Netz gerechnet. Fellfarbe je Ecke, feine Haare im Shader.
import * as THREE from 'three';
import { bogen } from './buehne.js';

const { PI, sin, cos, sqrt, abs, min, max, floor, ceil, hypot, atan2 } = Math, V3 = THREE.Vector3;
const stufe = (a, b, x) => { const u = max(0, min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// ---------------------------------------------------------------- Form
// Kegel mit runden Enden: [x, y, z, r, x, y, z, r, k], Ellipsoid: [x, y, z, rx, ry, rz, k]. k: wie weich der Übergang ist
const kegel = (p, x, y, z) => { const bx = p[4] - p[0], by = p[5] - p[1], bz = p[6] - p[2], ax = x - p[0], ay = y - p[1], az = z - p[2], t = max(0, min(1, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz || 1))); return sqrt((ax - bx * t) ** 2 + (ay - by * t) ** 2 + (az - bz * t) ** 2) - p[3] - (p[7] - p[3]) * t; };
const ei = (p, x, y, z) => (sqrt(((x - p[0]) / p[3]) ** 2 + ((y - p[1]) / p[4]) ** 2 + ((z - p[2]) / p[5]) ** 2) - 1) * min(p[3], p[4], p[5]);
const weichmin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const summe = (L, x, y, z, d = 9) => { for (const p of L) d = weichmin(d, p.length > 8 ? kegel(p, x, y, z) : ei(p, x, y, z), p.at(-1)); return d; };
const paar = L => L.flatMap(p => p.length > 8 ? [p, [-p[0], p[1], p[2], p[3], -p[4], p[5], p[6], p[7], p[8]]] : [p, [-p[0], ...p.slice(1)]]);
const kette = (P, k) => P.slice(1).map((q, i) => [...P[i], ...q, k]);
const KOPF = [[0, 0, 0, .096, .085, .088, .02], ...paar([[.046, -.026, .04, .046, .04, .042, .03], [.019, -.032, .083, .026, .021, .024, .012], [.05, .05, -.002, .036, .03, .026, .03]]), [0, -.053, .072, .022, .017, .02, .014], [0, .022, .066, .03, 0, -.012, .094, .015, .02]];
const zehen = (x, z, r = .0125, b = .0155, g = 0) => [-1, 0, 1].map(i => { const a = i * b; return [x + a * cos(g), .0145, z - abs(i) * .005 + a * sin(g), r, r * 1.05, r * 1.35, .008]; });
const SITZ = { kopf: [0, .5, .075], dreh: [0, 0, 0], leib: [[0, .125, -.085, .135, .118, .135, .03], [0, .15, -.075, .122, 0, .33, .012, .09, .06], [0, .3, .045, .08, .105, .066, .05], [0, .35, .02, .078, 0, .455, .05, .066, .05],
  ...paar([[.1, .125, -.065, .088, .122, .062, .035, .05, .045], [.122, .03, .005, .029, .128, .026, .085, .0285, .03], [.058, .285, .05, .05, .055, .14, .088, .0315, .04], [.055, .14, .088, .0315, .052, .042, .1, .0255, .02], [.052, .03, .1, .027, .053, .025, .125, .0285, .018]])], fein: paar([...zehen(.053, .147), ...zehen(.128, .107)]),
  schwanz: [[0, .055, -.19, .034], [.1, .038, -.222, .033], [.19, .034, -.15, .032], [.222, .032, -.03, .031], [.2, .031, .07, .029], [.14, .029, .15, .027], [.085, .027, .188, .021]] };
const LIEG = { kopf: [.07, .124, .15], dreh: [.26, -.12, -.24], leib: [[-.155, .088, .01, .084, -.095, .1, -.085, .094, .05], [-.095, .1, -.085, .094, .035, .108, -.112, .1, .05], [.035, .108, -.112, .1, .15, .1, -.05, .094, .05], [.15, .1, -.05, .094, .165, .092, .05, .082, .05], [.165, .092, .05, .082, .11, .1, .11, .062, .05], [.0, .07, 0, .13, .06, .1, .05], [-.03, .05, .085, .09, .05, .07, .05],
  [-.15, .078, .04, .09, .074, .085, .04], [-.13, .05, .1, .04, -.075, .03, .15, .027, .03], [-.075, .03, .15, .027, -.01, .026, .166, .027, .02], [.17, .05, .09, .042, .145, .032, .165, .028, .03], [.145, .032, .165, .028, .055, .027, .2, .028, .02]], fein: [...zehen(.008, .17, .0125, .0145, PI / 2), ...zehen(.035, .2, .0125, .0145, PI / 2)],
  schwanz: [[-.22, .07, -.03, .035], [-.262, .042, .05, .033], [-.25, .034, .15, .032], [-.18, .032, .24, .031], [-.08, .031, .285, .029], [.03, .029, .3, .026], [.11, .027, .285, .02]] };

// Netz aus einem Dichtefeld (surface nets): In jede Zelle mit Vorzeichenwechsel kommt eine Ecke, Nachbarzellen werden zu Vierecken verbunden
function haut(f, lo, hi, h) {
  const n = lo.map((a, i) => ceil((hi[i] - a) / h) + 1), [nx, ny, nz] = n, W = new Float32Array(nx * ny * nz), B = 4, id = (i, j, k) => (k * ny + j) * nx + i;
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) { const m = (B - 1) / 2 * h, d = f(lo[0] + I * h + m, lo[1] + J * h + m, lo[2] + K * h + m), weg = abs(d) > h * B * .95; for (let k = K; k < min(nz, K + B); k++) for (let j = J; j < min(ny, J + B); j++) for (let i = I; i < min(nx, I + B); i++) W[id(i, j, k)] = weg ? d : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  const ecke = new Int32Array(W.length).fill(-1), P = [], X = [], E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let x = 0, y = 0, z = 0, m = 0; for (const [a, b, c, d, e, g] of E) { const u = W[id(i + a, j + b, k + c)], v = W[id(i + d, j + e, k + g)]; if (u < 0 === v < 0) continue; const t = u / (u - v); x += a + (d - a) * t; y += b + (e - b) * t; z += c + (g - c) * t; m++; } if (m) { ecke[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / m) * h, lo[1] + (j + y / m) * h, lo[2] + (k + z / m) * h); } }
  const vier = (a, b, c, d, um) => { if (min(a, b, c, d) < 0) return; um ? X.push(a, c, b, a, d, c) : X.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = W[id(i, j, k)] < 0; if (a !== W[id(i + 1, j, k)] < 0) vier(ecke[id(i, j - 1, k - 1)], ecke[id(i, j, k - 1)], ecke[id(i, j, k)], ecke[id(i, j - 1, k)], !a); if (a !== W[id(i, j + 1, k)] < 0) vier(ecke[id(i - 1, j, k - 1)], ecke[id(i - 1, j, k)], ecke[id(i, j, k)], ecke[id(i, j, k - 1)], !a); if (a !== W[id(i, j, k + 1)] < 0) vier(ecke[id(i - 1, j - 1, k)], ecke[id(i, j - 1, k)], ecke[id(i, j, k)], ecke[id(i - 1, j, k)], !a); }
  const N = new Float32Array(P.length), e = h * .6; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(X); return g;
}

// ---------------------------------------------------------------- Fell
const ton = f => new THREE.Color(f), GRAU = ton('#a09c98'), HELL = ton('#cfc8bd'), DUNKEL = ton('#45434a'), WEISS = ton('#f6f2ea'), ROSA = ton('#dd9a9c');
const rauschen = (x, y, z) => sin(x * 41 + 3 * sin(z * 23)) * sin(y * 37 + 2 * sin(x * 31)) * .5 + .5 * sin(z * 47 + 2 * sin(y * 29));
// Farbe an einer Stelle. q: Ort im Kopf, k: Anteil Kopf, s: Lage auf dem Schwanz oder -1
function fellfarbe(c, auf, x, y, z, ny, q, k, s) {
  const r = rauschen(x, y, z); let d = 0, w = 0, h = 0;
  if (s >= 0) { d = s > .9 ? 1 : stufe(-.1, .55, sin(s * 34 + .6 * r)); h = .15; }
  else if (k > .5) { const [X, Y, Z] = q, a = abs(X); w = stufe(.0, .03, .062 - hypot(X * 1.05, (Y + .042) * 1.15, max(0, .075 - Z) * .8)) ; w = max(w, stufe(.016, .006, a + .25 * max(0, Y)) * stufe(.05, .075, Z) * stufe(.045, .02, Y)); const stirn = stufe(.03, .055, Y), rest = 1 - w; d = rest * max(stirn * stufe(.15, .7, sin(a * 190 + 1.1 - 14 * max(0, Y - .05))) * stufe(.07, .03, a), stufe(.045, .065, a) * stufe(.3, .8, sin((Y + .35 * (.1 - Z)) * 150 + .8)) * stufe(.03, .0, Y) * .8); h = stufe(.05, .02, a) * .25 + stufe(.0, -.05, Y) * .4; }
  else if (auf) { const a = abs(x), vorn = stufe(.02, .075, z); w = max(stufe(.062, .03, a + .9 * max(0, .2 - y)) * vorn * stufe(.17, .22, y), stufe(.062, .045, y + .006 * r) * (z > .05 || a > .09 ? 1 : 0)); const bein = vorn * stufe(.25, .2, y); d = (1 - w) * max((1 - vorn) * stufe(.05, .7, sin(y * 74 + 15 * a + 10 * z + 1.3 * r)) * stufe(.03, .07, y), stufe(.0, .018, .03 - a) * stufe(.0, -.05, z), bein * .7 * stufe(.3, .85, sin(y * 125 + .6 * r))); h = stufe(.12, .03, y) * .3; }
  else { const w0 = atan2(z + .01, x), R = hypot(x, z + .01); w = stufe(.045, .033, y + .004 * r) * stufe(.1, .14, z) * (x > -.1 ? 1 : 0); d = (1 - w) * max(stufe(.0, .7, sin(w0 * 15 + 1.5 * sin(R * 30) + .9 * r)) * stufe(.03, .08, y), stufe(.022, .006, abs(R - .12)) * stufe(.14, .175, y)); h = stufe(.1, .03, y) * .35; }
  c.copy(GRAU).lerp(HELL, h).lerp(DUNKEL, .86 * d).multiplyScalar(1 + .07 * r).lerp(WEISS, w); void ny;
}
// Gemeinsamer Stoff. u gehört einer Katze: deckt (Sichtbarkeit), nah (rückt in der Überlagerung vor die andere Katze), kopf (Drehung), t
function fellstoff(u, { haar = 0, glanz = .1, auge = 0, tiefe = false } = {}) {
  return new THREE.ShaderMaterial({ transparent: !tiefe, colorWrite: !tiefe, depthWrite: true, side: THREE.DoubleSide, uniforms: { ...u, haar: { value: haar }, glanz: { value: glanz } }, defines: auge ? { AUGE: 1 } : {},
    vertexShader: `attribute vec3 farbe;attribute vec3 glied;uniform mat4 kopf;uniform float t,nah,atem;varying vec3 vN,vP,vO,vC;void main(){vec3 p=position,n=normal;vO=position;vC=farbe;
      if(glied.x>0.){vec3 a=(kopf*vec4(p,1.)).xyz,b=mat3(kopf)*n;p=mix(p,a,glied.x);n=normalize(mix(n,b,glied.x));}p+=n*atem*glied.y;p+=vec3(.045*sin(t*1.3),.02*(1.+sin(t*1.9)),.02*sin(t*.9))*glied.z;
      vN=normalize(mat3(modelMatrix)*n);vec4 o=modelMatrix*vec4(p,1.);vP=o.xyz;vec4 v=viewMatrix*o;gl_Position=projectionMatrix*v;vec4 w=projectionMatrix*vec4(v.xy,v.z+min(nah,-v.z*.5),1.);gl_Position.z=w.z/w.w*gl_Position.w;}`,
    fragmentShader: tiefe ? 'uniform float deckt;void main(){if(deckt<.02)discard;gl_FragColor=vec4(1.);}' : `varying vec3 vN,vP,vO,vC;uniform float deckt,haar,glanz;
      float zz(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float rs(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(zz(i),zz(i+vec3(1,0,0)),f.x),mix(zz(i+vec3(0,1,0)),zz(i+vec3(1,1,0)),f.x),f.y),mix(mix(zz(i+vec3(0,0,1)),zz(i+vec3(1,0,1)),f.x),mix(zz(i+vec3(0,1,1)),zz(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){vec3 s=normalize(cameraPosition-vP),n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC;
      #ifdef AUGE
      vec2 q=vO.xy/.0225;float r=length(q);c=mix(vec3(.62,.72,.16),vec3(.2,.42,.1),smoothstep(.15,.85,r))*(.85+.3*rs(vec3(atan(q.y,q.x)*9.,r*3.,1.)));c*=1.-.85*smoothstep(.78,.92,r);c*=smoothstep(.0,.05,abs(q.x)-.2*(1.-q.y*q.y/.62))*step(0.,.62-q.y*q.y)+step(.62,q.y*q.y);
      #endif
      float weg=clamp(1.-fwidth(vO.y)*420.,0.,1.)*haar;if(haar>0.){vec3 k=vO*vec3(420.,95.,420.)+3.*rs(vO*40.);float a=rs(k),b=rs(k*1.9+7.);c*=1.+weg*(.5*(a-.5)+.3*(b-.5));n=normalize(n+weg*.55*(vec3(a,b,rs(k+19.))-.5));}
      vec3 l=normalize(vec3(-.35,.85,.55)+s*.35),l2=normalize(s+vec3(.5,.1,0.));float nv=max(dot(n,s),0.),d=max(0.,(dot(n,l)+.3)/1.3),d2=max(0.,dot(n,l2)),hi=n.y*.5+.5;
      vec3 o=c*(mix(vec3(.2,.19,.2),vec3(.42,.45,.5),hi)+d*vec3(.66,.63,.58)+d2*vec3(.13,.13,.15));o+=(c*.55+.1)*pow(1.-nv,2.6)*(haar>0.?.55:.15);float g=pow(max(dot(n,normalize(l+s)),0.),90.);o+=g*glanz;
      gl_FragColor=vec4(o,deckt);
      #include <colorspace_fragment>
      }` });
}
const faerbe = (g, f, glied = [0, 0, 0]) => { const n = g.attributes.position.count, c = new Float32Array(n * 3), w = new Float32Array(n * 3), C = new THREE.Color(); for (let i = 0; i < n; i++) { typeof f === 'function' ? f(C, i, g.attributes) : C.set(f); c.set([C.r, C.g, C.b], i * 3); w.set(glied, i * 3); } g.setAttribute('farbe', new THREE.BufferAttribute(c, 3)); g.setAttribute('glied', new THREE.BufferAttribute(w, 3)); return g; };
const fertig = {};                                                             // Das Netz wird nur einmal gerechnet und dann wieder benutzt
function koerper(auf) {
  const name = auf ? 'sitz' : 'lieg'; if (fertig[name]) return fertig[name].clone(); const D = auf ? SITZ : LIEG, [kx, ky, kz] = D.kopf, M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...D.dreh)).transpose().elements, SW = kette(D.schwanz, .03), lokal = (x, y, z) => { x -= kx; y -= ky; z -= kz; return [M[0] * x + M[4] * y + M[8] * z, M[1] * x + M[5] * y + M[9] * z, M[2] * x + M[6] * y + M[10] * z]; };
  const kopf = (x, y, z) => { const q = lokal(x, y, z), r = hypot(...q); return r > .2 ? r - .12 : summe(KOPF, ...q); }, leib = (x, y, z) => summe(D.fein, x, y, z, summe(D.leib, x, y, z)), schwanz = (x, y, z) => { let d = 9; for (const p of SW) d = weichmin(d, kegel(p, x, y, z), .008); return d; };
  const f = (x, y, z) => max(weichmin(weichmin(leib(x, y, z), kopf(x, y, z), auf ? .04 : .022), schwanz(x, y, z), .018), .002 - y), g = auf ? haut(f, [-.24, -.012, -.27], [.27, .61, .225], .0078) : haut(f, [-.31, -.012, -.235], [.285, .26, .345], .0078), P = g.attributes.position, c = new THREE.Color();
  faerbe(g, '#fff'); const F = g.attributes.farbe.array, G = g.attributes.glied.array; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), dk = kopf(x, y, z), dl = leib(x, y, z), ds = schwanz(x, y, z); let s = -1; if (ds < dl - .004 && ds < dk) { let b = 9; SW.forEach((p, j) => { const d = kegel(p, x, y, z); if (d < b) { b = d; const u = max(0, min(1, ((x - p[0]) * (p[4] - p[0]) + (y - p[1]) * (p[5] - p[1]) + (z - p[2]) * (p[6] - p[2])) / ((p[4] - p[0]) ** 2 + (p[5] - p[1]) ** 2 + (p[6] - p[2]) ** 2))); s = (j + u) / SW.length; } }); }
    fellfarbe(c, auf, x, y, z, 0, lokal(x, y, z), dk < dl ? 1 : 0, s); F.set([c.r, c.g, c.b], i * 3); G[i * 3] = auf ? stufe(.4, .485, y) : 0; G[i * 3 + 1] = s < 0 && dl < dk ? stufe(.05, .14, y) * (auf ? stufe(.45, .3, y) : 1) : 0; G[i * 3 + 2] = s > .55 ? ((s - .55) / .45) ** 2 : 0; }
  fertig[name] = g; return g.clone();
}
// Ohr als gewölbte Fläche, innen rosa
function ohr(s, innen) { const n = 12, m = 12, p = [], ix = [], c = innen ? .8 : 1; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / m, b = .046 * c * (1 - v ** 1.5) ** .85, x = u * b, y = v * .088 * c + (innen ? .003 : 0), z = -.024 * (1 - u * u) * (1 - v) ** .6 - .012 * v + (innen ? .0035 : 0); p.push(x, y, z); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.rotateX(-.08).rotateY(s * .35).rotateZ(-s * .3).translate(s * .056, .05, .002); g.computeVertexNormals(); return faerbe(g, (C, i) => { const v = floor(i / (n + 1)) / m, u = abs(i % (n + 1) / n * 2 - 1); innen ? C.copy(ROSA).lerp(WEISS, .5 * stufe(.5, 1, u) + .25 * v) : C.copy(GRAU).lerp(DUNKEL, .75 * stufe(.55, 1, v)); }); }
const vorn = (x, y) => { let z = .14; while (z > 0 && summe(KOPF, x, y, z) > 0) z -= .0008; return z; };                  // Gesichtsfläche im Kopf bei x, y
const faden = (P, r, n = 12) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => new V3(...q))), n, r, 5);

// Katze auf die Bühne stellen. zeige(z, t, vor): z Sichtbarkeit 0 … 1, t Zeit, vor: liegt in der Überlagerung vor der anderen
export function katze(A, ziel, auf) {
  const g = A.gruppe(0, 0, 0, ziel), D = auf ? SITZ : LIEG, u = { deckt: { value: 1 }, nah: { value: 0 }, atem: { value: 0 }, t: { value: 0 }, kopf: { value: new THREE.Matrix4() } }, reihe = auf ? 2 : 2.4, K = A.gruppe(0, 0, 0, g), H = A.gruppe(...D.kopf, K); H.rotation.set(...D.dreh);
  const tiefe = fellstoff(u, { tiefe: true }), fell = fellstoff(u, { haar: 1, glanz: .04 }), glatt = fellstoff(u, { glanz: .35 }), nass = fellstoff(u, { glanz: .9, auge: 1 }), teil = (geo, m, wo = H) => { const a = A.netz(geo, tiefe, 0, 0, 0, wo), b = A.netz(geo, m, 0, 0, 0, wo); a.renderOrder = reihe; b.renderOrder = reihe + .1; return b; };
  teil(koerper(auf), fell, g); for (const s of [-1, 1]) { teil(ohr(s, false), fell); teil(ohr(s, true), glatt); }
  teil(faerbe(new THREE.SphereGeometry(.0095, 20, 14).scale(1.25, .8, .7).translate(0, -.0135, .1085), '#c9797c'), glatt); const mund = (P, r = .0012) => teil(faerbe(faden(P, r), '#3a3036'), glatt); mund([[0, -.02, .1085], [0, -.0285, .1075]]); for (const s of [-1, 1]) mund([[0, -.0285, .1075], [s * .011, -.0365, .1055], [s * .024, -.033, .1015], [s * .031, -.026, .096]]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) teil(faerbe(faden([[s * .026, -.027 - .005 * (i % 2), .1], [s * .075, -.02 + .012 * (i - 1.5), .1 - .006 * i], [s * (.135 - .008 * abs(i - 1.5)), -.035 + .024 * (i - 1.2), .075 - .01 * i]], .0008), '#f4f2ec'), glatt);
  const lider = []; if (auf) for (const s of [-1, 1]) { const E = A.gruppe(s * .0385, .013, .0655, H); E.rotation.set(-.06, s * .28, s * .2); teil(faerbe(new THREE.SphereGeometry(.0225, 36, 28), '#fff'), nass, E); const rand = faerbe(new THREE.TorusGeometry(.0205, .0022, 8, 40).scale(1.06, .84, 1).translate(0, 0, .0125), '#2b2a30'); teil(rand, glatt, E); const o = A.gruppe(0, 0, 0, E), un = A.gruppe(0, 0, 0, E); teil(faerbe(new THREE.SphereGeometry(.0242, 30, 14, 0, 2 * PI, 0, PI / 2), '#77747a'), fell, o); teil(faerbe(new THREE.SphereGeometry(.0241, 30, 14, 0, 2 * PI, PI / 2, PI / 2), '#b5aea6'), fell, un); un.rotation.x = .78; lider.push(o); }
  else for (const s of [-1, 1]) { teil(faerbe(faden(bogen(8, v => { const x = s * (.018 + .04 * v), y = .012 - .011 * sin(PI * v) + .006 * v; return [x, y, vorn(x, y) + .001]; }), .0023, 20), '#2b2a30'), glatt); }
  const dreh = new THREE.Quaternion(), e = new THREE.Euler(), W = new V3(0, .43, .045), T1 = new THREE.Matrix4(), T2 = new THREE.Matrix4();
  return { g, K, zeige(z, t, vor = false) {
    g.visible = z > .015; if (!g.visible) return; u.deckt.value = z > .985 ? 1 : z; u.nah.value = vor ? .5 : 0; u.t.value = t; u.atem.value = .0035 * sin(t * (auf ? 2 : 1.5)) + (auf ? 0 : .002);
    if (auf) { const b = t % 4.7, zu = b < .22 ? sin(b / .22 * PI) : 0; for (const o of lider) o.rotation.x = -.86 + 1.5 * zu; const ruhe = stufe(.1, .7, abs(sin(t * .21))); e.set(.05 * sin(t * .33), .38 * sin(t * .5) * ruhe, .09 * sin(t * .37)); dreh.setFromEuler(e); u.kopf.value.makeTranslation(W.x, W.y, W.z).multiply(T1.makeRotationFromQuaternion(dreh)).multiply(T2.makeTranslation(-W.x, -W.y, -W.z)); u.kopf.value.decompose(K.position, K.quaternion, K.scale); }
  } };
}
