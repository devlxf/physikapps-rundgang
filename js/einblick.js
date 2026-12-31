// Blick durch eine Öffnung auf ein Bild, das räumlich dahinter liegt: Okular eines Spektroskops, optisches Gitter.
// Für jeden Bildpunkt der Öffnung läuft der Sehstrahl vom Auge weiter bis zur Bildebene. Wer sich bewegt, sieht deshalb
// einen anderen Ausschnitt, und wer näher herangeht, sieht mehr, so wie am echten Gerät.
import * as THREE from 'three';

const ECKEN = 'varying vec3 P,K;void main(){P=position;K=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const PUNKTE = `uniform sampler2D bild;uniform float tiefe,hell,klar,rund,schleier;uniform vec2 mass,mitte;varying vec3 P,K;
void main(){
  vec3 d=P-K;if(d.z>=-1e-5)discard;
  vec2 u=((P+d*((-tiefe-P.z)/d.z)).xy-mitte)/mass+.5;
  bool drin=all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)));
  vec4 c=drin?texture2D(bild,u):vec4(0.);
  if(klar>.5){float a=max(c.a,schleier);gl_FragColor=vec4(c.a>.001?c.rgb*hell*c.a/a:vec3(0.),a);}
  else gl_FragColor=vec4((drin?c.rgb*hell:vec3(.004,.005,.007))*(rund>0.?smoothstep(rund,rund*.86,length(P.xy)):1.),1.);
  #include <colorspace_fragment>
}`;
// Öffnung: r (rund) oder b × h, Mitte und Drehung im Teil ziel, sichtbar von ihrer +z-Seite. mass, mitte: Größe und Lage des Bildes
// auf der Ebene in der Tiefe tiefe, alles in Metern. klar: Hinter dem Bild bleibt der Raum zu sehen,
// um schleier (0 bis 1) abgedunkelt
export function einblick(W, ziel, { r = 0, b, h, ort, drehung = [0, 0, 0], tiefe, mass, mitte = [0, 0], tex, klar = false, schleier = 0 }) {
  const m = new THREE.ShaderMaterial({ vertexShader: ECKEN, fragmentShader: PUNKTE, transparent: klar, depthWrite: !klar, toneMapped: false,
    uniforms: { bild: { value: tex }, tiefe: { value: tiefe }, hell: { value: 1 }, klar: { value: +klar }, rund: { value: r }, schleier: { value: schleier }, mass: { value: new THREE.Vector2(...mass) }, mitte: { value: new THREE.Vector2(...mitte) } } });
  const n = W.eben(r ? new THREE.CircleGeometry(r, 56) : new THREE.PlaneGeometry(b, h), m, ...ort, ziel);
  n.rotation.set(...drehung); n.renderOrder = 4;
  return Object.assign(n, { tiefe: t => { m.uniforms.tiefe.value = t; }, hell: v => { m.uniforms.hell.value = v; } });
}
