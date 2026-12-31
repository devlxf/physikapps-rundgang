// Schatten einer Flamme: Natriumlicht fällt durch eine Brennerflamme auf einen weißen Schirm. Mit Kochsalz in der Flamme wird es dort dunkel.
// Lampen aus Schrank 7 und 5 in A316, Schirm aus Schrank 4, Kartuschenbrenner und Laborboys aus der Sammlung. Aufgaben und Rechnungen: schrankauftraege3.js
import * as THREE from 'three';
import { werte, anzeige } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { bild, ring, seiten, reihe } from './nachbau.js';
import { zahl as n, klemm, leitung, leiste, netzstecker, front } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { halogen } from './lichtgeraete.js';
import { laborboy } from './schrankwaagen.js';
import { farbwert } from './optik.js';
import { spektrum as gluehlicht } from './kohlebogen.js';
import { verdunkle, dunkelheit } from './licht.js';
import { GERAEUSCH as Ton } from './ton.js';
import { Sammlungsplatz, regler, wahl, um } from './sammlungsplatz.js';
import { SALZFLAMME, SALZLAMPEN, DLINIEN, TAU, SALZZEIT, durchlass, schattenhelle } from './schrankauftraege3.js';

const { PI, sin, cos, min, max, exp, abs } = Math, flach = PI / 2;
neueMaterialien({
  sfSalz: { color: '#fbfbf9', roughness: .95 }, sfGlas: { color: '#e6f1f3', transparent: true, opacity: .3, roughness: .05, depthWrite: false, side: THREE.DoubleSide }, sfSchlitz: { color: '#4a4238', roughness: .5 },
  sfEtikett: front(400, 150, '#fdfdf8', [['Kochsalz', 200, 58, 58, '#1b1d20'], ['NaCl', 200, 118, 46, '#1f5aa8']]), sfLoeffel: { color: '#c9ced3', roughness: .22, metalness: .85 }
});
// ---------------------------------------------------------------- Maße in m: Lampe links, Flamme, Schirm rechts, Achse in Höhe HL
const LX = -.42, FX = .06, HL = .268, DUESE = .209, FH = .135, FR = .017, BOY = .095, BRENNER = .0;
// Gemeinsam für Flamme und Schatten: Form der Flamme (h von 0 bis 1 über der Düse, u quer in Einheiten von FR) und Flackern
const FORM = `uniform float zeit, salz, gas;
float zuf(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float rau(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(zuf(i), zuf(i + vec2(1., 0.)), f.x), mix(zuf(i + vec2(0., 1.)), zuf(i + vec2(1., 1.)), f.x), f.y); }
float weg(float h) { return ((rau(vec2(h * 3.2 - zeit * 5.5, 1.3)) - .5) * 1.1 + (rau(vec2(h * 8. - zeit * 11., 7.1)) - .5) * .4) * h * h; }
float spitze() { return .86 + .14 * rau(vec2(zeit * 6., 3.7)); }
float weite(float h) { return mix(.62, 1., smoothstep(0., .3, h)) * sqrt(max(0., 1. - pow(h, 2.2))); }
// Weg des Lichts durch die Flamme an dieser Stelle, 1 in der Mitte
float dicke(float u, float h) { h /= spitze(); if (h <= 0. || h >= 1.) return 0.; float w = weite(h) * 1.12, d = (u - weg(h)) / max(w, .02); return sqrt(max(0., 1. - d * d)) * min(1., w) * gas; }
// Natriumdampf: steigt mit dem Salz auf und ist fleckig verteilt
float dampf(float u, float h) { return dicke(u, h) * salz * smoothstep(-.02, .16, h) * (1. - .35 * smoothstep(.6, 1., h)) * (.78 + .44 * rau(vec2(u * 1.3 + 4., h * 5. - zeit * 7.))); }`;
const FLAMME_V = `varying vec2 q; uniform float FR, FH;
void main() { vec3 m = (modelMatrix * vec4(0., position.y * FH, 0., 1.)).xyz, s = normalize(cross(vec3(0., 1., 0.), cameraPosition - m)); s = vec3(s.x, 0., s.z);
  q = vec2(position.x * 3., position.y); gl_Position = projectionMatrix * viewMatrix * vec4(m + s * position.x * 3. * FR, 1.); }`;
const FLAMME_F = `varying vec2 q; ${FORM}
void main() {
  float u = q.x, h = q.y, d = dicke(u, h), hs = h / spitze(), w = max(.02, weite(hs) * 1.12), a = abs((u - weg(hs)) / w), rand = smoothstep(1., .86, a) * smoothstep(.3, .95, a);
  vec3 c = vec3(.16, .26, .95) * (d * .16 + rand * step(0., hs) * step(hs, 1.) * gas * .3);
  // innerer Kegel, hellblau
  float ik = hs / .36, iw = .5 * (1. - ik), ia = abs(u) / max(iw, .01); if (ik > 0. && ik < 1.) c += vec3(.3, .78, 1.) * (smoothstep(1., .9, ia) * (.2 + .75 * smoothstep(.45, .98, ia))) * gas;
  float s = dampf(u, h); c += vec3(1., .6, .05) * s * 1.5 + vec3(1., .8, .3) * s * s * .5;
  // Schein um die Flamme
  c += vec3(1., .55, .1) * salz * gas * .16 * exp(-max(0., abs(u) - .7) * 2.4) * smoothstep(-.05, .3, h) * smoothstep(1.25, .7, h);
  float hell = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c / max(1., hell) + vec3(.2, .3, .16) * min(1., max(0., hell - 1.)), clamp(hell * .8, 0., .92)); }`;
// Licht der Lampe auf dem Schirm: Von sieben Stellen des leuchtenden Schlitzes geht ein Strahl zu jedem Punkt und quert die Ebene der Flamme
const SCHIRM_V = 'varying vec2 q; void main() { q = position.zy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const SCHIRM_F = `varying vec2 q; uniform float FR, FH, ab, hub, an, tau, stark, schein, breit, hoch; uniform vec3 farbe; ${FORM}
void main() {
  float y = q.y + hub, E = 0., k = ${(FX - LX).toFixed(3)} / (${(FX - LX).toFixed(3)} + ab);
  for (int i = -3; i <= 3; i ++) for (int j = -1; j <= 1; j ++) {
    float ly = ${HL.toFixed(3)} + float(i) * hoch / 6., kw = max(.0007, breit * (1. - k) * .3), lz = float(j) * breit / 2., fy = mix(ly, y, k), fz = mix(lz, q.x, k), h = (fy - ${DUESE.toFixed(3)}) / FH;
    float T = exp(-tau * dampf(fz / FR, h)) * (1. + gas * .05 * (rau(vec2(fz * 160., fy * 60. - zeit * 6.)) - .5) * smoothstep(-.1, .1, h));
    float rohr = max(smoothstep(.0165 + kw, .0165 - kw, abs(fz)) * smoothstep(${(DUESE + .003).toFixed(4)}, ${(DUESE - .003).toFixed(4)}, fy), smoothstep(.053 + kw, .053 - kw, abs(fz)) * smoothstep(.12, .114, fy)); // Brennerrohr und Kartusche
    E += T * (1. - rohr); }
  E /= 21.; float r = length(vec2(q.x, y - ${HL.toFixed(3)} - .02) / vec2(.2, .23)), hof = smoothstep(1.25, .1, r);
  gl_FragColor = vec4(farbe * E * an * stark * (.35 + .65 * hof) + vec3(1., .58, .1) * schein * (.4 + .6 * hof), 1.); }`;
const GLUT_F = 'varying vec2 q; uniform vec3 farbe; uniform float an; void main() { float r = 1. - smoothstep(.0, 1., length(q)); gl_FragColor = vec4(farbe * r * r * an, 1.); }';

// ---------------------------------------------------------------- Geräte
const glas = s => { s.zyl('sfGlas', .026, .055, 0, .0285, 0, { n: 40 }).zyl('sfSalz', .0238, .032, 0, .0185, 0, { n: 40 }).zyl('sfSalz', .013, .006, .004, .037, -.002, { n: 30, r2: .003 }); ring(s, 'sfGlas', .026, .0015, 0, .056, 0, flach); s.dazu('sfEtikett', new THREE.CylinderGeometry(.0264, .0264, .02, 24, 1, true, -.72, 1.44), 0, .024, 0); };
const loeffel = s => { s.dazu('sfLoeffel', new THREE.SphereGeometry(.009, 26, 12, 0, 2 * PI, flach, flach).scale(1.35, .55, 1), 0, 0, 0).rohr('sfLoeffel', [[.011, .0, 0], [.03, .006, 0], [.075, .009, 0], [.125, .012, 0]], .0014, 8); }; // Stiel nach +x
const salzhaufen = s => s.dazu('sfSalz', new THREE.SphereGeometry(.0082, 22, 10, 0, 2 * PI, 0, flach).scale(1.3, .5, .95), 0, -.0008, 0);
const schirm = s => MODELLE.schirm4.baue(s, 0);

const hellwert = z => z.an ? 100 * schattenhelle(z.l, z.gas ? z.salz : 0) : 0, menge = z => !z.gas ? 'keins' : z.salz > .55 ? 'viel' : z.salz > .12 ? 'wenig' : z.salz > .02 ? 'Spuren' : 'keins';
const flug = 1.15; // Dauer der Löffelbewegung in s
const versuch = {
  strom: true, blick: [-.09, .2, 0, 1.22, .58, -.55, .24], details: [[.24, HL, 0, .34, .3, -1.18, .16], [FX, .285, 0, .2, .17, -.3, .1]], blicke: ['Aufbau', 'Schirm', 'Flamme'],
  wissen: 'In der heißen Flamme zerfällt Kochsalz in Natrium und Chlor. Trifft Licht der Wellenlänge 589 nm auf ein Natriumatom, hebt es ein Elektron auf das nächste Energieniveau. Kurz darauf fällt es zurück und sendet dasselbe Licht in eine zufällige Richtung aus. Die dunklen Fraunhoferlinien im Sonnenspektrum entstehen genauso. Im Spektrum sind die Linien zur besseren Sicht etwas breiter gezeichnet, und die Stärke der Absorption ist ein Modellwert. Zum Brenner gehören eine feuerfeste Unterlage und eine Schutzbrille.',
  start: { l: 0, an: true, gas: false, salz: 0, d: 16, wurf: 0, lupe: 0, zeit: 0 },
  felder: (p, z) => [
    tasten(knopf(() => p.hell ? 'Raum erhellen' : 'Raum verdunkeln', () => p.hell ? p.erhelle() : p.verdunkle()), um(p, 'an', 'Lampe einschalten', 'Lampe ausschalten')),
    tasten(um(p, 'gas', 'Brenner zünden', 'Brenner löschen', an => { if (an) Ton.zischt?.(.4, .1); else z.salz = 0; }), knopf('Salz einstreuen', () => streue(p, z), true, () => !z.gas || z.wurf > 0)),
    wahl(p, 'Lampe', 'l', SALZLAMPEN.map(l => l.n)), regler(p, 'Abstand von der Flamme zum Schirm', 'd', 10, 24, 1, 'cm'),
    werte(['Helligkeit im Schatten', () => z.an ? n(hellwert(z), z.l === 2 ? 2 : 0) + ' %' : '–'], ['Salz in der Flamme', () => menge(z)]),
    anzeige('Taschenspektroskop · Blick durch die Flamme', 150, g => bandbild(g, z)), wahl(p, 'Ausschnitt', 'lupe', ['ganzes Spektrum', 'nur um 589 nm'])
  ],
  takt(z, dt) { z.zeit += dt; if (z.wurf > 0) { const alt = z.wurf; z.wurf = max(0, z.wurf - dt / flug); if (alt > .45 && z.wurf <= .45 && z.gas) z.neu = 1; } if (z.neu > 0) { const a = min(z.neu, dt * 3.2); z.neu -= a; z.salz = min(1, z.salz + a); } else z.salz = z.gas ? z.salz * exp(-dt / SALZZEIT) : 0; if (z.salz < .004) z.salz = 0; },
  zeile: z => [SALZLAMPEN[z.l].kurz, menge(z), z.an ? n(hellwert(z), z.l === 2 ? 2 : 0) : ''],
  bau(A, p) {
    const boy = (h, x, b = .2) => A.gruppe(s => laborboy(s, b, .2, h, 'gruen'), x, 0, 0);
    // Leuchtröhren: Der Schlitz zeigt zur Flamme. Die Halogenleuchte steht höher, damit alle auf derselben Achse leuchten
    const zuleitung = (s, x, y, z) => leitung(s, 'schwarz', [[x, y, z], [x, y - .004, z - .03]], [[x + .01, .02, -.13], [-.3, .006, -.205], [-.2, .03, -.235]], netzstecker(s, -.146, -.194), .0033);
    A.gruppe(s => leiste(s, -.075, -.194, .252)); boy(HL - .17, LX, .2).visible = true; const boys = A.g.children.at(-1), hochboy = boy(HL - .109, LX, .2);
    const lampen = ['aqNatrium', 'aqStrahler'].map((m, i) => { const g = A.gruppe(s => { MODELLE[m].baue(s, 0); s.kasten('sfSchlitz', .006, .125, .001, 0, .172, (i ? .022 : .03) + .0032); }, LX, HL - .17, 0); g.rotation.y = flach; return g; });
    lampen.push(A.gruppe(s => halogen(s), LX - .06, HL - .109, 0)); const kabel = [HL - .15, HL - .15, HL - .075].map((y, i) => A.gruppe(s => zuleitung(s, i === 2 ? LX - .12 : LX - .02, y, -.05)));
    const licht = SALZLAMPEN.map((l, i) => { const m = new THREE.ShaderMaterial({ uniforms: { farbe: { value: new THREE.Color(...l.farbe) }, an: { value: 0 } }, vertexShader: 'varying vec2 q; void main() { q = position.xy * 2.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: GLUT_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const g = A.eben(new THREE.PlaneGeometry(1, 1), m, i === 2 ? LX + .1005 : LX + (i ? .022 : .03) + .0045, i === 2 ? HL : HL + .002, 0); g.rotation.y = flach; g.scale.set(i === 2 ? .062 : .034, i === 2 ? .062 : .19, 1); g.raycast = () => {}; return [m, g]; });
    const faden = SALZLAMPEN.map((l, i) => { const g = A.eben(i === 2 ? new THREE.CircleGeometry(.0205, 40) : new THREE.PlaneGeometry(.0052, .123), new THREE.MeshBasicMaterial({ color: ['#ffd873', '#ffe2c4', '#fffaf0'][i], toneMapped: false }), i === 2 ? LX + .0998 : LX + (i ? .022 : .03) + .0041, i === 2 ? HL : HL + .002, 0); g.rotation.y = flach; return g; });
    // Brenner auf feuerfester Platte, Flamme
    A.gruppe(s => { s.kasten('hellgrau', .16, .004, .16, 0, .002, 0); }, FX, 0, 0); A.gruppe(s => MODELLE.samBrenner.baue(s, 0), FX, BRENNER, 0).rotation.y = -.5;
    const u = { zeit: { value: 0 }, salz: { value: 0 }, gas: { value: 0 }, FR: { value: FR }, FH: { value: FH } };
    const FG = new THREE.PlaneGeometry(2, 1.35, 1, 20).translate(0, .6, 0), F = A.eben(FG, new THREE.ShaderMaterial({ uniforms: u, vertexShader: FLAMME_V, fragmentShader: FLAMME_F, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }), FX, DUESE, 0); F.renderOrder = 6; F.frustumCulled = false; F.raycast = () => {};
    // Schirm auf dem Laborboy, die weiße Fläche zeigt zur Flamme. Das Lampenlicht kommt als zweite Schicht dazu
    const S = A.gruppe(s => { laborboy(s, .2, .2, BOY, 'gruen'); }), T = A.gruppe(schirm, 0, BOY, 0, S); T.rotation.y = -flach;
    const us = { ...u, farbe: { value: new THREE.Color() }, ab: { value: .16 }, hub: { value: BOY }, an: { value: 1 }, tau: { value: 0 }, stark: { value: 1 }, schein: { value: 0 }, breit: { value: .006 }, hoch: { value: .125 } };
    const L = A.eben(new THREE.PlaneGeometry(.244, .313).rotateY(-flach).translate(-.0028, .163, 0), new THREE.ShaderMaterial({ uniforms: us, vertexShader: SCHIRM_V, fragmentShader: SCHIRM_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, BOY, 0, S); L.renderOrder = 3; L.raycast = () => {};
    // Salz im Glas und Löffel, der zur Flamme und zurück fährt
    A.gruppe(glas, .2, 0, .19); const Q = A.gruppe(loeffel), H = A.gruppe(salzhaufen, 0, 0, 0, Q), korn = reihe(26).map(() => A.punkt(.0011, '#ffffff', 0, 0, 0));
    A.gruppe(s => MODELLE.lgtasche.baue(s, 0), -.12, 0, .2).rotation.y = .25;
    A.klick([.07, .08, .07], [.2, .04, .19], 'Salz in die Flamme streuen', () => streue(p, p.z)); A.klick([.11, .21, .11], [FX, .11, 0], () => p.z.gas ? 'Brenner löschen' : 'Brenner zünden', () => { p.z.gas = !p.z.gas; if (!p.z.gas) p.z.salz = 0; else Ton.zischt?.(.4, .1); });
    A.klick([.18, .32, .12], [LX, .2, 0], () => p.z.an ? 'Lampe ausschalten' : 'Lampe einschalten', () => { p.z.an = !p.z.an; });
    A.zieh([.03, .33, .26], [0, BOY + .16, 0], 'Schirm verschieben', { entlang: [1, 0, 0], beginn: () => p.z.d, zieh: (d, v) => { p.z.d = Math.round(klemm(v + d * 100, 10, 24)); } }, S);
    A.zeige = (z, dt) => {
      const dunkel = dunkelheit('A316'), l = SALZLAMPEN[z.l]; u.zeit.value = z.zeit; u.salz.value = z.salz; u.gas.value += ((z.gas ? 1 : 0) - u.gas.value) * (dt ? min(1, dt * 9) : 1); F.visible = u.gas.value > .02;
      lampen.forEach((g, i) => { g.visible = kabel[i].visible = i === z.l; faden[i].visible = licht[i][1].visible = i === z.l && z.an; licht[i][0].uniforms.an.value = .35 + .5 * dunkel; }); boys.visible = z.l < 2; hochboy.visible = z.l === 2;
      S.position.x = FX + z.d / 100; us.ab.value = z.d / 100; us.farbe.value.setRGB(...l.farbe); us.an.value = z.an ? 1 : 0; us.tau.value = z.l ? 0 : TAU; us.stark.value = .3 + .62 * dunkel; us.schein.value = z.salz * (z.gas ? 1 : 0) * (.02 + .07 * dunkel); us.breit.value = z.l === 2 ? .04 : .006; us.hoch.value = z.l === 2 ? .04 : .125;
      // Löffel: 1 → 0; ruht im Glas, hebt sich, kippt neben der Flamme, kehrt zurück
      const t = 1 - z.wurf, a = z.wurf > 0 ? weich2(min(1, t / .45)) * (1 - weich2(klemm((t - .72) / .28, 0, 1))) : 0; Q.position.set(.2 + (FX + .034 - .2) * a, .05 + (.222 - .05) * a + .05 * sin(PI * a) * (1 - a), .19 + (.004 - .19) * a); Q.rotation.set(0, -.35 * (1 - a), .5 * (1 - a) + (z.wurf > 0 && t > .45 ? .42 * a * sin(t * 60) * .2 + .3 * a : 0)); H.visible = z.wurf > 0 && t < .62;
      korn.forEach((k, i) => { const f = (t - .47 - i * .009) / .3; k.visible = z.wurf > 0 && f > 0 && f < 1; if (k.visible) k.position.set(FX + .026 - .03 * f - .008 * sin(i * 5.1), .221 + .05 * f - .075 * f * f + .012 * sin(i * 2.7) * f, .004 + .009 * sin(i * 3.3) * f); });
    };
  }
};
const weich2 = x => x * x * (3 - 2 * x);
function streue(p, z) { if (!z.gas) { p.melde('Zünde zuerst den Brenner.'); return; } if (z.wurf > 0) return; z.wurf = 1; p.app.unruhe(flug * 1000 + 14000); }
// Bild im Spektroskop: Licht der Lampe hinter der Flamme und das eigene Leuchten der Flamme
function bandbild(g, z) {
  const b = 340, x0 = 14, B = b - 28, [a, e] = z.lupe ? [586, 592] : [400, 720], X = nm => x0 + (nm - a) / (e - a) * B, L = SALZLAMPEN[z.l], s = z.gas ? z.salz : 0, br = z.lupe ? .07 : 1.25, gl = (nm, l) => exp(-(((nm - l) / br) ** 2));
  g.fillStyle = '#05070b'; g.fillRect(0, 0, b, 150);
  for (let i = 0; i < B; i++) {
    const nm = a + (i + .5) / B * (e - a), T = exp(-TAU * s * DLINIEN.reduce((q, [l, f]) => q + f * gl(nm, l), 0)); let I = 0;
    if (z.an) I = L.band ? (.35 + .55 * gluehlicht(nm, 2)) * T : L.linien.reduce((q, [l, f]) => q + f ** .6 * gl(nm, l) * durchlass(l, s), 0);
    I += s * .26 * DLINIEN.reduce((q, [l, f]) => q + f * gl(nm, l), 0); if (z.gas && !z.lupe) I += .05 * exp(-(((nm - 516) / 3) ** 2)) + .04 * exp(-(((nm - 431) / 3) ** 2)); // schwache Banden der blauen Flamme
    if (I < .004) continue; const c = farbwert(nm), m = max(...c, .01), hell = min(1, I) ** .6; g.fillStyle = `rgb(${c.map(v => Math.round(255 * min(1, (v / m) ** .55 * hell * min(1, .35 + m)))).join()})`; g.fillRect(x0 + i, 26, 1.2, 74);
  }
  g.fillStyle = '#ccdae7'; g.font = '12px Arial'; g.textAlign = 'center'; for (let nm = a; nm <= e; nm += z.lupe ? 1 : 50) { g.fillRect(X(nm) - .5, 104, 1, 7); g.fillText(nm, klemm(X(nm), 18, b - 18), 125); }
  g.textAlign = 'left'; g.fillText('λ in nm', x0, 143); g.textAlign = 'right'; g.fillText('Blick durchs Taschenspektroskop', b - x0, 143); g.fillText(z.an ? L.n : 'Lampe aus', b - x0, 16); g.textAlign = 'left'; g.fillText(z.gas ? s > .02 ? 'Flamme mit Salz' : 'Flamme ohne Salz' : 'ohne Flamme', x0, 16);
}
export class Flammenplatz extends Sammlungsplatz {
  constructor(app) { super(app, 'flammenplatz', 'Licht und Flamme', SALZFLAMME, [5.25, 21.35], .5, 'A316'); }
  get versuche() { return { salzflamme: versuch }; }
  verdunkle() { if (this.hell) return; this.hell = verdunkle('A316', 0); Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
  erhelle() { if (!this.hell) return; this.hell(0); this.hell = null; Ton.lampe(); Ton.rollo(2); this.app.unruhe(3000); }
}
