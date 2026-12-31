// Glimmlicht in Gasentladungsröhren als weiches Leuchten: eine Fläche, die sich um die Röhrenachse immer zur Kamera dreht. Ihr Schattierer
// rechnet aus Druckstufe, Ort und Zeit Glimmfaden, positive Säule, Schichten, negatives Glimmlicht und das grüne Leuchten der Glaswand.
import * as THREE from 'three';

const VERTEX = `varying vec2 q; uniform float R, L;
void main() { vec3 m = (modelMatrix * vec4(0., position.y * L, 0., 1.)).xyz, a = normalize((modelMatrix * vec4(0., 1., 0., 0.)).xyz), s = normalize(cross(a, cameraPosition - m));
  q = vec2(position.x * 2.6, position.y + .5); gl_Position = projectionMatrix * viewMatrix * vec4(m + s * position.x * 2.6 * R, 1.); }`;
// q.x: Abstand von der Achse in Röhrenradien, q.y: 0 an der Kathode, 1 an der Anode
const FRAGMENT = `varying vec2 q; uniform float R, L, art, zeit, an;
float glocke(float x, float b) { return exp(-x * x / (b * b)); }
float sehne(float u, float r) { return smoothstep(0., .75, 1. - u * u / (r * r)); }
float zufall(float x) { return fract(sin(x * 91.7) * 43758.5); }
float rauschen(float x) { float i = floor(x), f = fract(x); return mix(zufall(i), zufall(i + 1.), f * f * (3. - 2. * f)); }
// Schichten: zur Kathode hin scharf begrenzt, zur Anode hin auslaufend und schalenförmig gewölbt
float schichten(float y, float u, float weite, float ab, float r) { float w = (y - ab) / weite - u * u * .22 + zeit * .035, p = fract(w); return smoothstep(0., .16, p) * exp(-2.9 * p) * 1.35 * smoothstep(ab - .01, ab + .03, y) * sehne(u, r); }
void main() {
  float u = q.x, y = q.y, w = abs(u); vec3 rosa = vec3(1., .33, .56), lila = vec3(.86, .34, 1.), blau = vec3(.42, .38, 1.), gruen = vec3(.42, 1., .42), c = vec3(0.);
  float flacker = .93 + .07 * rauschen(zeit * 9. + art * 7.), innen = smoothstep(0., .02, y) * smoothstep(1., .985, y);
  if (art < .5) { // Faden, der langsam wandert
    float x = (.30 * (rauschen(y * 4.5 + zeit * .55) - .5) + .12 * (rauschen(y * 15. - zeit * 1.3) - .5)) * sin(3.1416 * y) * 1.6, d = u - x;
    c += mix(rosa, lila, .55) * (glocke(d, .13) * .95 + glocke(d, .42) * .30) * innen + vec3(1., .86, .95) * glocke(d, .055) * .8 * innen + blau * glocke(u, .5) * glocke(y - .02, .03) * 1.1;
  } else if (art < 1.5) { // ruhige Säule
    float s = smoothstep(.13, .21, y) * smoothstep(1., .97, y); c += rosa * sehne(u, .74) * s * (.80 + .06 * sin(y * 40. - zeit * 1.2)) + vec3(1., .75, .8) * glocke(u, .32) * s * .28 + blau * sehne(u, .85) * glocke(y - .052, .032) * 1.05 + vec3(1., .55, .45) * glocke(u, .7) * glocke(y - .008, .009) * .7;
  } else if (art < 2.5) {
    c += rosa * schichten(y, u, .052, .25, .9) * smoothstep(1., .975, y) * 1.08 + rosa * sehne(u, .9) * smoothstep(.25, .3, y) * .10 + blau * sehne(u, .92) * smoothstep(.035, .06, y) * exp(-max(0., y - .06) * 21.) * 1.0 + vec3(1., .5, .42) * glocke(u, .75) * glocke(y - .01, .009) * .6;
  } else if (art < 3.5) {
    c += mix(rosa, lila, .25) * schichten(y, u, .118, .44, .97) * smoothstep(1., .97, y) * .82 + blau * sehne(u, .97) * smoothstep(.085, .135, y) * exp(-max(0., y - .135) * 9.5) * .82 + vec3(1., .5, .42) * glocke(u, .8) * glocke(y - .014, .012) * .5;
  } else { // kaum noch Gas: Elektronen treffen auf das Glas und lassen es grün leuchten
    float viel = art < 4.5 ? 1. : .13, rand = smoothstep(1.03, .97, w) * (.22 + .78 * pow(w, 5.)); c += gruen * rand * mix(.10, 1., smoothstep(.12, .95, y)) * viel * .85 + gruen * smoothstep(1., .9, w) * smoothstep(.85, 1., y) * viel * .5;
    if (art < 4.5) c += blau * sehne(u, .55) * .13 * smoothstep(.3, .5, y);
  }
  vec3 hof = art < 3.5 ? (art < .5 ? lila * .35 : rosa) * smoothstep(.16, .4, y) + blau * smoothstep(.22, .05, y) * .8 : gruen * smoothstep(.2, 1., y) * (art < 4.5 ? .7 : .05); // Schein um das Rohr
  c += hof * .085 * glocke(max(0., w - .55), .75) * smoothstep(0., .05, y) * smoothstep(1., .95, y) * smoothstep(2.6, 1.7, w); c *= flacker * an;
  float hell = max(c.r, max(c.g, c.b)); vec3 f = c / max(1., hell) + vec3(max(0., hell - 1.)) * .45; gl_FragColor = vec4(f, clamp(hell * .82, 0., .93)); }`;
const FLAECHE = new THREE.PlaneGeometry(2, 1, 1, 24);
// Leuchten in einer Röhre: Mitte (x, y, z), innerer Radius r, Abstand l der Elektroden, quer: Achse waagerecht mit der Kathode rechts. Rückgabe setze(an, Druckstufe, dt)
export function glimmrohr(W, x, y, z, r, l, quer = false, ziel) {
  const u = { R: { value: r }, L: { value: l }, art: { value: 0 }, zeit: { value: x * 97 % 13 }, an: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const n = W.eben(FLAECHE, m, x, y, z, ziel); if (quer) n.rotation.z = Math.PI / 2; n.renderOrder = 6; n.frustumCulled = false; n.raycast = () => {}; n.visible = false;
  return (an, stufe, dt = 0) => { u.art.value = stufe; u.zeit.value += dt; const a = u.an.value, b = an ? 1 : 0; u.an.value = dt ? a + (b - a) * Math.min(1, dt * (an ? 7 : 12)) : b; n.visible = u.an.value > .01; };
}
