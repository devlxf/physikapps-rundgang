// Werkzeuge für die Großsimulationen in der Saalmitte (grossprojektion.js): selbst leuchtende Körper, Linien mit fester Dicke, Teilchen,
// Pfeile, Schriften und Schirme. Sie hängen nicht vom Licht im Raum ab und sind auch im abgedunkelten Saal gut zu sehen.
// Maße in Metern. Ursprung ist die Mitte der Projektion, 1,5 m über dem Boden.
import * as THREE from 'three';
import { bild as lade } from './material.js';

const { PI, hypot, max, min, sqrt, sin, cos, random } = Math, V3 = THREE.Vector3;
export const F = { gelb: '#FDC300', cyan: '#56B7E0', gruen: '#48AE83', blau: '#3E57A3', rot: '#E94362', grau: '#AEB5AF', hell: '#E3E3E3', weiss: '#ffffff', dunkel: '#24345c', orange: '#f08a24', violett: '#9a7be0', kupfer: '#c9753a', wasser: '#4aa3d8' };
export const SKIZZE = 'Arial, Helvetica, sans-serif';
// ---------------------------------------------------------------- Oberflächen
// scharf: harte Grenze zwischen Licht und Schatten statt des weichen Übergangs, etwa für Tag und Nacht
// licht: { value: Vector4 }, w = 1: Lichtquelle an diesem Ort der Welt (Sonne), sonst kommt es schräg von vorn
const SCHNITT = `
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
#ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
#endif`;
export function stoff(farbe = F.hell, { deckt = 1, grund = .34, glanz = .22, rand = .22, glut = 0, bild = null, licht = null, beid = false, additiv = false, schnitt = null, fenster = null, scharf = false, dicht = deckt >= 1 } = {}) {
  const tex = typeof bild === 'string' ? lade(bild, { mitwarten: false }) : bild;
  const m = new THREE.ShaderMaterial({
    transparent: !dicht, depthWrite: dicht, side: beid ? THREE.DoubleSide : THREE.FrontSide, blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending, defines: { ...(dicht && { DICHT: 1 }), ...(tex && { BILD: 1 }), ...(schnitt && { SCHNITT: 1 }), ...(fenster && { FENSTER: 1 }), ...(scharf && { SCHARF: 1 }) },
    uniforms: { farbe: { value: new THREE.Color(farbe) }, deckt: { value: deckt }, w: { value: new THREE.Vector4(grund, glanz, rand, glut) }, licht: licht || { value: new THREE.Vector4() }, bild: { value: tex }, ebene: schnitt || { value: new THREE.Vector4() }, ...(fenster && { platte: fenster.lage, rand4: fenster.rand }) },
    vertexShader: `varying vec3 vN,vP,vC;varying vec2 vU;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vC=vec3(1.);${SCHNITT}\nvN=mat3(modelMatrix)*n;vec4 o=modelMatrix*p;vP=o.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*o;}`,
    fragmentShader: `varying vec3 vN,vP,vC;varying vec2 vU;uniform vec3 farbe;uniform float deckt;uniform vec4 w,licht,ebene;uniform sampler2D bild;
      #ifdef FENSTER
      uniform mat4 platte;uniform vec4 rand4;
      #endif
      void main(){
      #ifdef SCHNITT
      if(dot(vP,ebene.xyz)>ebene.w)discard;
      #endif
      #ifdef FENSTER
      vec3 fa=(platte*vec4(cameraPosition,1.)).xyz,fb=(platte*vec4(vP,1.)).xyz;if(fa.z*fb.z>0.)discard;vec2 fq=mix(fa.xy,fb.xy,fa.z/(fa.z-fb.z));if(fq.x<rand4.x||fq.x>rand4.y||fq.y<rand4.z||fq.y>rand4.w)discard;
      #endif
      vec3 s=normalize(cameraPosition-vP),n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 l=licht.w>.5?normalize(licht.xyz-vP):normalize(s+vec3(.35,.9,-.25));
      vec3 c=farbe*vC;float a=deckt;
      #ifdef BILD
      vec4 t=texture2D(bild,vU);c*=t.rgb;a*=t.a;
      #endif
      float d=max(dot(n,l),0.),h=pow(max(dot(n,normalize(l+s)),0.),42.),r=pow(1.-max(dot(n,s),0.),3.);
      vec3 q=c*(w.x+(1.-w.x)*d)*(1.-w.w)+c*w.w+vec3(h*w.y)*step(.001,d)+vec3(.34,.72,.88)*r*w.z;
      #ifdef SCHARF
      float e=dot(n,l),f=fwidth(e)+.003,t1=smoothstep(-f,f,e);q=mix(c*vec3(.13,.17,.29)+vec3(.0,.006,.02),c*(.74+.5*max(e,0.)),t1)+vec3(.34,.72,.88)*r*w.z*(.25+.75*t1);
      #endif
      gl_FragColor=vec4(q,min(1.,a+(deckt<1.?r*.35*deckt:0.)));
      #ifdef DICHT
      gl_FragColor.a=1.; // sonst schiene in der Brille an solchen Stellen das eigene Zimmer durch
      #endif
      #include <colorspace_fragment>
      }`
  });
  m.setze = f => m.uniforms.farbe.value.set(f); m.decke = a => { m.uniforms.deckt.value = a; }; m.glut = g => { m.uniforms.w.value.w = g; }; return m;
}
// ---------------------------------------------------------------- Schrift: _ und ^ stellen das nächste Zeichen oder {…} tief und hoch
function teile(t) { const l = []; for (let i = 0; i < t.length; i++) { const c = t[i]; if ((c === '_' || c === '^') && i + 1 < t.length) { let w = t[i + 1]; if (w === '{') { const e = t.indexOf('}', i); w = t.slice(i + 2, e); i = e; } else i++; l.push([w, c]); } else if (l.length && !l.at(-1)[1]) l.at(-1)[0] += c; else l.push([c, '']); } return l; }
export function schreibe(g, t, x, y, px, farbe = '#fff', dick = 600, lage = 'left') {
  const l = teile(String(t)), f = k => `${dick} ${px * k}px ${SKIZZE}`; let b = 0; for (const q of l) { g.font = f(q[1] ? .68 : 1); q[2] = g.measureText(q[0]).width; b += q[2]; } let X = lage === 'center' ? x - b / 2 : lage === 'right' ? x - b : x;
  g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = farbe; for (const [w, a, n] of l) { g.font = f(a ? .68 : 1); g.fillText(w, X, y + (a === '_' ? px * .26 : a === '^' ? -px * .32 : 0)); X += n; } return b;
}
const leinen = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return [t, c.getContext('2d'), c]; };
let fleck = null; const lichtfleck = () => { if (!fleck) { const [t, g] = leinen(128, 128), v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.18, 'rgba(255,255,255,.62)'); v.addColorStop(.45, 'rgba(255,255,255,.17)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); fleck = t; } return fleck; };

// ---------------------------------------------------------------- Die Bühne
// Schrift liegt für die Tiefenprüfung bis zu 60 cm näher am Auge: Sie verschwindet nicht in Kugeln und Flächen daneben, aber hinter Wänden schon
const vorn = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vec4 nah = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + min(.6, -mvPosition.z * .5), 1.); gl_Position.z = nah.z / nah.w * gl_Position.w;'); }; m.customProgramCacheKey = () => 'vorn'; return m; };
export function buehne(wurzel, app) {
  const A = { g: new THREE.Group(), app, folgt: [], laufend: [] }, still = n => { n.raycast = () => {}; n.frustumCulled = false; return n; }; wurzel.add(A.g);
  const hin = (n, x = 0, y = 0, z = 0, ziel) => { n.position.set(x, y, z); (ziel || A.g).add(n); return n; };
  A.gruppe = (x, y, z, ziel) => hin(new THREE.Group(), x, y, z, ziel);
  A.netz = (geo, m, x, y, z, ziel) => { const n = hin(still(new THREE.Mesh(geo, typeof m === 'string' ? stoff(m) : m)), x, y, z, ziel); n.renderOrder = n.material.transparent ? 2 : 0; return n; };
  A.kugel = (r, m, x, y, z, ziel, n = 40) => A.netz(new THREE.SphereGeometry(r, n, n / 2 + 4 | 0), m, x, y, z, ziel);
  A.kasten = (b, h, t, m, x, y, z, ziel) => A.netz(new THREE.BoxGeometry(b, h, t), m, x, y, z, ziel);
  // Zylinder oder Kegel: r unten, r oben. achse: 'x', 'y' oder 'z'; von, weit: Ausschnitt des Umfangs für aufgeschnittene Körper
  A.zyl = (r1, r2, h, m, x, y, z, ziel, { achse = 'y', n = 40, offen = false, von = 0, weit = 2 * PI } = {}) => { const g = new THREE.CylinderGeometry(r2, r1, h, n, 1, offen, von, weit); if (achse === 'x') g.rotateZ(-PI / 2); if (achse === 'z') g.rotateX(PI / 2); return A.netz(g, m, x, y, z, ziel); };
  A.ring = (r, d, m, x, y, z, ziel, { weit = 2 * PI, n = 72 } = {}) => A.netz(new THREE.TorusGeometry(r, d, 12, n, weit), m, x, y, z, ziel); // liegt in der x-y-Ebene
  A.scheibe = (r0, r1, m, x, y, z, ziel, n = 72) => A.netz(new THREE.RingGeometry(r0, r1, n), m, x, y, z, ziel);
  A.rohr = (p, r, m, ziel, { zu = false, n = 0, eck = false } = {}) => { const P = p.map(q => new V3(...q)); let K; if (eck) { K = new THREE.CurvePath(); for (let i = 1; i < P.length; i++) { const a = i > 1 ? P[i - 1].clone().lerp(P[i], min(.45, r * 2.2 / P[i - 1].distanceTo(P[i]))) : P[0], b = i < P.length - 1 ? P[i].clone().lerp(P[i - 1], min(.45, r * 2.2 / P[i].distanceTo(P[i - 1]))) : P[i]; K.add(new THREE.LineCurve3(a, b)); if (i < P.length - 1) K.add(new THREE.QuadraticBezierCurve3(b, P[i], P[i].clone().lerp(P[i + 1], min(.45, r * 2.2 / P[i].distanceTo(P[i + 1]))))); } } else K = new THREE.CatmullRomCurve3(P, zu, 'catmullrom', .5); return A.netz(new THREE.TubeGeometry(K, n || p.length * (eck ? 16 : 10), r, 12, zu), m, 0, 0, 0, ziel); };
  A.dreh = (profil, m, x, y, z, ziel, { n = 48, von = 0, weit = 2 * PI } = {}) => A.netz(new THREE.LatheGeometry(profil.map(p => new THREE.Vector2(...p)), n, von, weit), m, x, y, z, ziel);
  // Umriss in der x-y-Ebene, um dicke nach hinten gezogen und mittig gelegt
  A.form = (punkte, dicke, m, x, y, z, ziel, { loecher = [], rund = 0 } = {}) => { const S = new THREE.Shape(punkte.map(p => new THREE.Vector2(...p))); for (const l of loecher) S.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(...p)))); const g = new THREE.ExtrudeGeometry(S, { depth: dicke, bevelEnabled: rund > 0, bevelSize: rund, bevelThickness: rund, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -dicke / 2); return A.netz(g, m, x, y, z, ziel); };
  // Viele gleiche Körper: setze(i, x, y, z, { s, rx, ry, rz, farbe })
  A.viele = (geo, m, n, ziel) => {
    const N = still(new THREE.InstancedMesh(geo, typeof m === 'string' ? stoff(m) : m, n)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new V3(), S = new V3(), C = new THREE.Color(); N.count = n; hin(N, 0, 0, 0, ziel);
    return { m: N, setze(i, x, y, z, { s = 1, sy = s, sz = s, rx = 0, ry = 0, rz = 0, farbe = null } = {}) { N.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(s, sy, sz))); if (farbe) N.setColorAt(i, C.set(farbe)); }, fertig(zahl = n) { N.count = zahl; N.instanceMatrix.needsUpdate = true; if (N.instanceColor) N.instanceColor.needsUpdate = true; } };
  };
  // Linie durch bis zu n Punkte, Dicke in Metern. strich: Länge eines Strichs (0 durchgezogen), lauf(s) schiebt das Muster weiter
  // bis: zweite Farbe, der vierte Wert eines Punktes (0 … 1) mischt beide
  A.linie = (n, farbe = F.cyan, dick = .006, { deckt = 1, strich = 0, anteil = .55, ziel, additiv = false, grell = 1, bis = null } = {}) => {
    const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 6), q = new Float32Array(n * 6), u = new Float32Array(n * 4), ton = bis && new Float32Array(n * 2), nr = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; nr.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    for (const [k, l, w] of [['position', p, 3], ['weiter', q, 3], ['weg', u, 2], ...(bis ? [['ton', ton, 1]] : [])]) geo.setAttribute(k, new THREE.BufferAttribute(l, w).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(nr);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending, defines: bis ? { BUNT: 1 } : {}, uniforms: { farbe: { value: new THREE.Color(farbe).multiplyScalar(grell) }, farbe2: { value: new THREE.Color(bis || farbe).multiplyScalar(grell) }, deckt: { value: deckt }, d: { value: dick }, strich: { value: strich }, anteil: { value: anteil }, lauf: { value: 0 } },
      vertexShader: 'attribute vec3 weiter;attribute vec2 weg;varying vec2 vW;uniform float d;\n#ifdef BUNT\nattribute float ton;varying float vT;\n#endif\nvoid main(){\n#ifdef BUNT\nvT=ton;\n#endif\nvec3 o=(modelMatrix*vec4(position,1.)).xyz,t=mat3(modelMatrix)*weiter,s=cameraPosition-o,c=cross(t,s);float l=length(c),w=max(d,length(s)*.0011);o+=(l>1e-9?c/l:vec3(0.))*weg.y*w*.5;vW=weg;gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}',
      fragmentShader: 'varying vec2 vW;uniform vec3 farbe,farbe2;uniform float deckt,strich,anteil,lauf;\n#ifdef BUNT\nvarying float vT;\n#endif\nvoid main(){if(strich>0.&&fract((vW.x-lauf)/strich)>anteil)discard;float k=1.-.35*vW.y*vW.y;vec3 f=farbe;\n#ifdef BUNT\nf=mix(farbe,farbe2,clamp(vT,0.,1.));\n#endif\ngl_FragColor=vec4(f*k,deckt*smoothstep(1.,.72,abs(vW.y)));\n#include <colorspace_fragment>\n}' });
    const N = hin(still(new THREE.Mesh(geo, m)), 0, 0, 0, ziel); N.renderOrder = 3; geo.setDrawRange(0, 0);
    const L = { m: N, lang: 0, an: w => { N.visible = !!w; }, farbe: f => m.uniforms.farbe.value.set(f).multiplyScalar(grell), decke: a => { m.uniforms.deckt.value = a; }, dick: a => { m.uniforms.d.value = a; }, lauf: a => { m.uniforms.lauf.value = a; }, strich: a => { m.uniforms.strich.value = a; },
      setze(P, zahl = P.length) { const k = min(n, zahl); let s = 0; for (let i = 0; i < k; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[min(k - 1, i + 1)]; if (i) s += hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)); for (const v of [0, 1]) { const j = i * 6 + v * 3; p[j] = b[0]; p[j + 1] = b[1]; p[j + 2] = b[2] || 0; q[j] = c[0] - a[0]; q[j + 1] = c[1] - a[1]; q[j + 2] = (c[2] || 0) - (a[2] || 0); u[i * 4 + v * 2] = s; u[i * 4 + v * 2 + 1] = v * 2 - 1; if (ton) ton[i * 2 + v] = b[3] || 0; } } L.lang = s; geo.setDrawRange(0, max(0, k - 1) * 6); for (const a of ['position', 'weiter', 'weg']) geo.attributes[a].needsUpdate = true; if (ton) geo.attributes.ton.needsUpdate = true; return L; } };
    return L;
  };
  A.strecke = (a, b, farbe, dick, o) => A.linie(2, farbe, dick, o).setze([a, b]);
  A.kreis = (r, farbe, dick, { x = 0, y = 0, z = 0, lage = 'xz', n = 97, ...o } = {}) => { const L = A.linie(n, farbe, dick, o); L.r = R => L.setze(Array.from({ length: n }, (_, i) => { const w = 2 * PI * i / (n - 1), a = R * cos(w), b = R * sin(w); return lage === 'xz' ? [x + a, y, z + b] : lage === 'xy' ? [x + a, y + b, z] : [x, y + a, z + b]; })); return L.r(r); };
  // Teilchen: runde Punkte, Durchmesser in Metern
  A.wolke = (n, r = .012, { farbe = F.hell, additiv = false, ziel, deckt = 1, weich = additiv, stern = false } = {}) => {
    const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3).fill(1), s = new Float32Array(n).fill(1), C = new THREE.Color(), G = new THREE.Color(farbe); for (let i = 0; i < n; i++) c.set([G.r, G.g, G.b], i * 3); for (const [k, l, w] of [['position', p, 3], ['color', c, 3], ['mal', s, 1]]) geo.setAttribute(k, new THREE.BufferAttribute(l, w).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: !additiv && !weich, blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending, defines: { ...(weich && { WEICH: 1 }), ...(stern && { STERN: 1 }) }, uniforms: { r: { value: r }, hoch: { value: 900 }, deckt: { value: deckt } },
      vertexShader: 'attribute vec3 color;attribute float mal;varying vec3 vC;uniform float r,hoch;void main(){vC=color;vec4 o=viewMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*o;gl_PointSize=mal<=0.?0.:max(1.5,r*mal*hoch*projectionMatrix[1][1]/-o.z*.5);\n#ifdef STERN\ngl_PointSize=min(gl_PointSize,hoch*.011);vC*=smoothstep(.4,1.8,-o.z);\n#endif\n}',
      fragmentShader: 'varying vec3 vC;uniform float deckt;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;\n#ifdef WEICH\ngl_FragColor=vec4(vC,deckt*(1.-d)*(1.-d));\n#else\nfloat h=sqrt(1.-d);vec3 n=vec3(q.x,-q.y,h);float l=max(dot(n,normalize(vec3(-.4,.7,.7))),0.);gl_FragColor=vec4(vC*(.42+.58*l)+vec3(.35)*pow(l,24.),deckt);\n#endif\n#include <colorspace_fragment>\n}' });
    const N = hin(still(new THREE.Points(geo, m)), 0, 0, 0, ziel), masse = new THREE.Vector4(); N.renderOrder = 4; N.onBeforeRender = r => { m.uniforms.hoch.value = r.getCurrentViewport(masse).w; };
    return { m: N, p, n, an: w => { N.visible = !!w; }, decke: a => { m.uniforms.deckt.value = a; }, setze(i, x, y, z, f = null, g = null) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; if (f) { C.set(f); c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; } if (g !== null) s[i] = g; }, fertig(zahl = n) { geo.setDrawRange(0, zahl); for (const a of ['position', 'color', 'mal']) geo.attributes[a].needsUpdate = true; } };
  };
  A.pfeil = (farbe = F.rot, r = .008, ziel) => { const g = A.gruppe(0, 0, 0, ziel), m = stoff(farbe, { grund: .6 }), s = A.netz(new THREE.CylinderGeometry(r, r, 1, 12).translate(0, .5, 0), m, 0, 0, 0, g), k = A.netz(new THREE.ConeGeometry(r * 2.7, r * 7, 18).translate(0, -r * 3.5, 0), m, 0, 0, 0, g), O = new V3(0, 1, 0), d = new V3(); const P = (an, a = [0, 0, 0], b = a) => { d.set(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)); const l = d.length(); g.visible = !!an && l > r * 1.5; if (!g.visible) return; g.position.set(a[0], a[1], a[2] || 0); g.quaternion.setFromUnitVectors(O, d.normalize()); const q = min(1, l / (r * 9)); k.scale.setScalar(q); k.position.y = l; s.scale.set(1, max(.0001, l - r * 6 * q), 1); }; P.m = g; P.farbe = f => m.setze(f); P(false); return P; };
  A.schein = (r, farbe, x, y, z, ziel, kraft = 1) => { if (typeof r === 'string') [r, farbe] = [farbe, r]; /* beide Reihenfolgen kommen vor */ const m = still(new THREE.Sprite(new THREE.SpriteMaterial({ map: lichtfleck(), color: farbe, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: kraft, toneMapped: false }))); m.scale.set(r * 2, r * 2, 1); m.renderOrder = 5; hin(m, x, y, z, ziel); m.hell = w => { m.visible = w > .003; m.material.opacity = min(1, w); }; return m; };
  // Beschriftung, immer zum Betrachter gedreht. h: Höhe der Großbuchstaben ungefähr
  A.text = (t, x, y, z, h = .04, farbe = '#ffffff', ziel, { grund = null, dick = 700, lage = 'center' } = {}) => {
    const [tex, g, c] = leinen(16, 16), m = still(new THREE.Sprite(vorn(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })))); m.renderOrder = 8; hin(m, x, y, z, ziel); let alt = null, tx = tex;
    const T = { m, an: w => { m.visible = !!w; }, ort: (a, b, d) => m.position.set(a, b, d), setze(t, f = farbe) { const k = t + '|' + f; if (k === alt) return T; alt = k; const zeilen = String(t).split('\n'), px = 52; let b = 0; for (const q of zeilen) b = max(b, schreibe(g, q, 0, -999, px, f, dick)); c.width = Math.ceil(b + 36); c.height = px * 1.36 * zeilen.length + 16; if (grund) { g.fillStyle = grund; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 14); g.fill(); } else { g.shadowColor = 'rgba(8,14,32,.95)'; g.shadowBlur = 9; } zeilen.forEach((q, i) => { schreibe(g, q, c.width / 2, 8 + px * 1.36 * (i + .5), px, f, dick, 'center'); if (!grund) schreibe(g, q, c.width / 2, 8 + px * 1.36 * (i + .5), px, f, dick, 'center'); }); tx.dispose(); tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; m.material.map = tx; m.material.needsUpdate = true; const s = h / px * 1.38; m.scale.set(c.width * s, c.height * s, 1); m.center.set(lage === 'left' ? 0 : lage === 'right' ? 1 : .5, .5); return T; } }; return T.setze(t);
  };
  // Schwebender Schirm für Diagramme, dreht sich um die Hochachse zum Betrachter. male(fn) zeichnet neu
  A.schirm = (b, h, px, x, y, z, { ziel, fest = false, deckt = .94 } = {}) => { const ph = Math.round(px * h / b), [t, g] = leinen(px, ph), m = A.netz(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: deckt, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }), x, y, z, ziel); m.renderOrder = 6; if (!fest) A.folgt.push(m); let alt = -1; return { m, an: w => { m.visible = !!w; }, male(fn, dt = 1) { alt += dt; if (dt !== 1 && alt >= 0 && alt < .07) return; alt = 0; g.clearRect(0, 0, px, ph); fn(g, px, ph); t.needsUpdate = true; } }; };
  // Sterne im ganzen Saal, außer dort, wo die Simulation schwebt
  A.sterne = (n = 900, frei = 1.5) => { const W = A.wolke(n, .011, { additiv: true, stern: true }); for (let i = 0; i < n; i++) { let x, y, z; do { x = (random() - .5) * 8; y = -1.1 + 2.7 * random(); z = (random() - .5) * 9; } while (hypot(x, y, z) < frei); const h = .35 + .65 * random() ** 3, f = random(); W.setze(i, x, y, z, new THREE.Color(f < .2 ? '#ffd9b0' : f < .5 ? '#cfe0ff' : '#ffffff').multiplyScalar(h), .5 + 1.3 * random() ** 4); } W.fertig(); return W; };
  // Schnittebene für aufgeschnittene Körper: alles auf der Seite, zu der n zeigt, bleibt weg. Ergebnis in stoff(…, { schnitt })
  A.ebene = (n, ort = [0, 0, 0]) => { A.g.updateWorldMatrix(true, false); const a = A.g.localToWorld(new V3(...ort)), b = new V3(...n).transformDirection(A.g.matrixWorld); return { value: new THREE.Vector4(b.x, b.y, b.z, a.dot(b)) }; };
  // Nur durch eine rechteckige Öffnung zu sehen (Hologramm): n liegt in der x-y-Ebene der Öffnung, rand: links, rechts, unten, oben
  A.fenster = (n, rand) => { n.updateWorldMatrix(true, false); return { lage: { value: n.matrixWorld.clone().invert() }, rand: { value: new THREE.Vector4(...rand) } }; };
  // Lichtquelle an einem festen Ort der Bühne, für stoff(…, { licht })
  A.lampe = ort => { A.g.updateWorldMatrix(true, false); const a = A.g.localToWorld(new V3(...ort)); return { value: new THREE.Vector4(a.x, a.y, a.z, 1) }; };
  // Gefüllte Fläche aus Dreiecken um einen Mittelpunkt
  A.faecher = (n, farbe = F.cyan, deckt = .4, ziel) => { const geo = new THREE.BufferGeometry(), p = new Float32Array((n + 1) * 3), nr = []; for (let i = 1; i < n; i++) nr.push(0, i, i + 1); geo.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(nr); geo.setDrawRange(0, 0); const m = A.netz(geo, new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: deckt, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), 0, 0, 0, ziel); return { m, an: w => { m.visible = !!w; }, setze(M, P) { const k = min(n, P.length); p.set([M[0], M[1], M[2] || 0], 0); for (let i = 0; i < k; i++) p.set([P[i][0], P[i][1], P[i][2] || 0], i * 3 + 3); geo.setDrawRange(0, max(0, k - 1) * 3); geo.attributes.position.needsUpdate = true; } }; };
  const auge = new V3();
  A.schritt = () => { for (const m of A.folgt) { if (!m.visible) continue; m.parent.updateWorldMatrix(true, false); m.parent.worldToLocal(auge.copy(app.kamera.position)); m.rotation.y = Math.atan2(auge.x - m.position.x, auge.z - m.position.z); } };
  A.weg = () => { A.g.removeFromParent(); A.g.traverse(n => { n.geometry?.dispose(); const m = n.material; if (m) { if (m.map && m.map !== fleck) m.map.dispose(); if (m.uniforms?.bild?.value?.isCanvasTexture) m.uniforms.bild.value.dispose(); m.dispose(); } n.dispose?.(); }); };
  return A;
}
// Weg durch mehrere Punkte: ort(s) gibt den Ort nach der Strecke s, am Ende geht es von vorn los
export function weg(P) { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); const lang = l.at(-1); return { lang, ort(s) { s = ((s % lang) + lang) % lang; let i = 1; while (i < l.length - 1 && s > l[i]) i++; const u = (s - l[i - 1]) / (l[i] - l[i - 1] || 1); return P[i - 1].map((v, k) => v + (P[i][k] - v) * u); } }; }
// Rohrleitung oder Draht mit laufenden Teilchen. zeige(t, an): t ist der zurückgelegte Weg in Metern
export function leitung(A, P, farbe, r = .018, { dicht = .045, koerner = farbe, deckt = .26, rohr = true, streu = 0 } = {}) { const w = weg(P), n = max(2, Math.round(w.lang / dicht)), K = A.wolke(n, r * 1.35), S = bogen(n, () => [(random() - .5) * streu, (random() - .5) * streu, (random() - .5) * streu]); if (rohr) A.rohr(P, r, stoff(farbe, { deckt, beid: true, rand: .9 }), null, { eck: true }); return { zeige(t, an = 1) { for (let i = 0; i < n; i++) { const o = w.ort(t + i * w.lang / n); K.setze(i, o[0] + S[i][0], o[1] + S[i][1], o[2] + S[i][2], koerner, 1); } K.fertig(an ? n : 0); } }; }
// Zackiger Weg eines Blitzes von a nach b, dazu Verästelungen: [Hauptweg, Ast, Ast, …]
export function blitzweg(a, b, { n = 5, rau = .16, aeste = 5 } = {}) { const teil = (a, b, n, rau) => { let P = [a, b]; for (let i = 0; i < n; i++) { const Q = [P[0]]; for (let j = 1; j < P.length; j++) { const u = P[j - 1], v = P[j], l = hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]) * rau; Q.push(u.map((w, k) => (w + v[k]) / 2 + (random() - .5) * 2 * l * (k === 1 ? .5 : 1)), v); } P = Q; } return P; }, H = teil(a, b, n, rau), L = [H]; for (let i = 0; i < aeste; i++) { const o = H[Math.floor((.12 + .6 * random()) * H.length)], l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * (.16 + .2 * random()); L.push(teil(o, [o[0] + (random() - .5) * 1.6 * l, o[1] + Math.sign(b[1] - a[1]) * l * .8, o[2] + (random() - .5) * 1.2 * l], n - 1, rau)); } return L; }
// ---------------------------------------------------------------- Diagramm im Bedienfeld oder auf einem Schirm
// x, y: [von, bis, Teile, Beschriftung, Nachkommastellen]; gibt { X, Y, zug(punkte, farbe, dick, gestrichelt), punkt(x, y, farbe), fuelle(punkte, farbe), text(t, x, y, farbe) }
export function diagramm(g, b, h, x, y, { k = b / 340, grund = '#101e30' } = {}) {
  const L = 44 * k, R = b - 12 * k, O = 24 * k, U = h - 30 * k, X = v => L + (R - L) * (v - x[0]) / (x[1] - x[0]), Y = v => U - (U - O) * (v - y[0]) / (y[1] - y[0]), zahl = (v, n = 0) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(n).replace('.', ',').replace('-', '−');
  if (grund) { g.fillStyle = grund; g.fillRect(0, 0, b, h); } for (let i = 0; i <= x[2]; i++) { const v = x[0] + (x[1] - x[0]) * i / x[2]; g.fillStyle = '#2c3f58'; g.fillRect(X(v), O, k, U - O); schreibe(g, zahl(v, x[4]), X(v), U + 10 * k, 10.5 * k, '#c3d2e2', 500, 'center'); } for (let i = 0; i <= y[2]; i++) { const v = y[0] + (y[1] - y[0]) * i / y[2]; g.fillStyle = '#2c3f58'; g.fillRect(L, Y(v), R - L, k); schreibe(g, zahl(v, y[4]), L - 5 * k, Y(v), 10.5 * k, '#c3d2e2', 500, 'right'); }
  schreibe(g, x[3] || '', R, h - 8 * k, 11.5 * k, '#f2f6f8', 600, 'right'); schreibe(g, y[3] || '', 6 * k, 11 * k, 11.5 * k, '#f2f6f8', 600);
  const weg = P => { g.beginPath(); P.forEach(([a, c], i) => i ? g.lineTo(X(a), Y(c)) : g.moveTo(X(a), Y(c))); };
  return { X, Y, k, zug(P, farbe = F.cyan, dick = 2, strich = 0) { if (P.length < 2) return; g.save(); g.beginPath(); g.rect(L, O - 4 * k, R - L + 2, U - O + 8 * k); g.clip(); g.strokeStyle = farbe; g.lineWidth = dick * k; g.lineJoin = 'round'; if (strich) g.setLineDash([strich * k, strich * k]); weg(P); g.stroke(); g.restore(); }, fuelle(P, farbe) { g.fillStyle = farbe; weg(P); g.closePath(); g.fill(); }, punkt(a, c, farbe = F.gelb, r = 4) { g.fillStyle = farbe; g.beginPath(); g.arc(X(a), Y(c), r * k, 0, 7); g.fill(); }, text(t, a, c, farbe = '#fff', px = 11, lage = 'left') { schreibe(g, t, X(a), Y(c), px * k, farbe, 600, lage); } };
}
export const mische = (a, b, u) => a + (b - a) * u, bogen = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), weich = u => { const k = max(0, min(1, u)); return k * k * (3 - 2 * k); };
