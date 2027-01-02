// Oberflächen: Fototexturen, erzeugte Muster und die Beleuchtung der Räume.
//
// Zwei Sorten Material:
//  flaeche(…) – Wände, Böden, Decken: Helligkeit kommt aus der vorberechneten
//               Lichtkarte, dazu eine Spiegelung des eigenen Raums.
//  mat(…)     – Möbel: Ihre Helligkeit kommt aus dem Raumgitter (gitter.bin), das
//               für jeden Ort im Raum weiß, wie viel Licht aus welcher Richtung
//               ankommt. Spiegelungen kommen von der Raumsonde (ein Rundumbild
//               des Raums, das beim Start und nach dem Umschalten des Lichts
//               aufgenommen wird).
//
// Lampengruppen und Fenster sind einzeln vorberechnet (KANAELE in plan.js).
// setzeLicht(raum, werte) mischt sie neu: 1 = volles Licht, 0 = aus.
import * as THREE from 'three';
import { RAEUME, KANAELE, KANALZAHL, NOTLICHT } from './plan.js';
import { bodenspiegel } from './spiegel.js';
import { strahler, STRAHLER } from './strahler.js';
import { sparsam, knapp, entlasse, faktor } from './sparsam.js';

const lader = new THREE.ImageLoader();
export const warten = [];                 // Versprechen, auf die der Start wartet
let anisotropie = 4, zuerst = null;
export const setzeAnisotropie = a => { anisotropie = a; };
// Der Start wartet nur auf Bilder aus diesen Räumen. Alle anderen kommen nach, während man noch im Flur steht
export const zuerstLaden = raeume => { zuerst = new Set(raeume); };
let los; const gestartet = new Promise(ok => { los = ok; }); // so lange machen die übrigen Bilder die Leitung frei
export const nachzuegler = { neu: null, los: () => los() };  // neu: meldet Bilder, die erst nach dem Start fertig werden (leerlauf.js)

// Kann der Browser Bilder neben dem Hauptfaden entpacken und dabei auf den Kopf stellen? Sonst stockt das Bild bei jedem neuen Foto kurz
let kann = null; const nebenher = () => kann ??= (async () => {
  try {
    const b = await createImageBitmap(new ImageData(new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255]), 1, 2), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = document.createElement('canvas');
    c.width = 1; c.height = 2; const g = c.getContext('2d'); g.drawImage(b, 0, 0); return g.getImageData(0, 0, 1, 1).data[2] > 200;
  } catch { return false; }
})();
async function hole(t, pfad, eilig, zeichnen) {
  if (!eilig && zuerst) await gestartet;
  if (zeichnen || !await nebenher()) t.image = await lader.loadAsync(pfad);
  else {
    const a = await fetch(pfad, { priority: eilig ? 'high' : 'low' }); if (!a.ok) throw Error(a.status);
    const art = { imageOrientation: t.flipY ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, roh = await a.blob(); let b = await createImageBitmap(roh, art); const k = t.colorSpace ? faktor(b.width, b.height) : 1;
    if (k < .97) { const [w, h] = [b.width, b.height]; b.close(); b = await createImageBitmap(roh, { ...art, resizeWidth: Math.round(w * k), resizeHeight: Math.round(h * k), resizeQuality: 'high' }); } t.image = b; t.flipY = false; entlasse(t);
  }
  t.needsUpdate = true;
}
// zeichnen: Das Bild wird auch auf eine Leinwand gemalt (t.image), dafür muss es ein gewöhnliches Bild bleiben
export function bild(pfad, { mitwarten = true, spiegeln = false, farbe = true, raum = null, zeichnen = false } = {}) {
  const t = new THREE.Texture(), eilig = mitwarten && (!raum || !zuerst || zuerst.has(raum));
  if (farbe) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropie;
  if (spiegeln) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.fertig = hole(t, pfad, eilig, zeichnen).then(() => { nachzuegler.neu?.(t); }, () => console.warn('Bild fehlt:', pfad));
  if (eilig) warten.push(t.fertig); return t;
}
export function leinwand(b, h, zeichne, { wiederholen = false } = {}) {
  const c = document.createElement('canvas'); c.width = b; c.height = h; zeichne(c.getContext('2d'), b, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropie;
  if (wiederholen) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// immer gleicher Zufall, damit der Raum bei jedem Start gleich aussieht
export function zufall(s = 1) { return () => { s = (s * 16807) % 2147483647; return (s & 0xfffffff) / 0x10000000; }; }

function linoleum(grund, dunkel, hell) {
  return leinwand(512, 512, (g, b, h) => {
    const r = zufall(7); g.fillStyle = grund; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = r() < .5 ? dunkel : hell; g.globalAlpha = .05 + r() * .09;
      const x = r() * b, y = r() * h, l = 3 + r() * 16, w = 1 + r() * 2.5;
      for (const dx of [0, -b]) for (const dy of [0, -h]) g.fillRect(x + dx, y + dy, w, l);
    }
  }, { wiederholen: true });
}
function putz(grund, streu, alpha) {
  return leinwand(512, 512, (g, b, h) => {
    const r = zufall(23); g.fillStyle = grund; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 420; i++) {
      const x = r() * b, y = r() * h, R = 20 + r() * 70, v = r() < .5 ? '0,0,0' : '255,255,255';
      for (const dx of [0, b, -b]) for (const dy of [0, h, -h]) { const k = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R); k.addColorStop(0, `rgba(${v},${alpha})`); k.addColorStop(1, `rgba(${v},0)`); g.fillStyle = k; g.fillRect(x + dx - R, y + dy - R, 2 * R, 2 * R); }
    }
    for (let i = 0; i < streu; i++) { g.fillStyle = `rgba(0,0,0,${r() * .016})`; g.fillRect(r() * b, r() * h, 1.5, 1.5); }
  }, { wiederholen: true });
}
// glatter Sichtbeton der Flurwand in den Sälen (Fotos 115937, 121438): wolkig, Poren, Fugen der Schalung, Ankerlöcher
function sichtbeton() {
  return leinwand(1536, 1024, (g, b, h) => {
    const r = zufall(31), rund = (x, y, R, v, a) => { for (const dx of [0, b, -b]) for (const dy of [0, h, -h]) { if (x + dx + R < 0 || x + dx - R > b || y + dy + R < 0 || y + dy - R > h) continue; g.save(); g.translate(x + dx, y + dy); g.scale(1, .62); const k = g.createRadialGradient(0, 0, 0, 0, 0, R); k.addColorStop(0, `rgba(${v},${a})`); k.addColorStop(1, `rgba(${v},0)`); g.fillStyle = k; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); } };
    g.fillStyle = '#c4c5c7'; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 260; i++) rund(r() * b, r() * h, 40 + r() * 190, r() < .5 ? '88,92,100' : '236,236,232', .05);
    for (let i = 0; i < 700; i++) rund(r() * b, r() * h, 6 + r() * 34, r() < .5 ? '90,92,98' : '240,240,238', .045);
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < .5 ? '60,62,68' : '250,250,250'},${r() * .07})`; g.fillRect(r() * b, r() * h, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 230; i++) { g.fillStyle = `rgba(48,50,56,${.2 + r() * .45})`; g.beginPath(); g.ellipse(r() * b, r() * h, .5 + r() * r() * 1.9, .5 + r() * r() * 1.6, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(70,72,78,.2)'; g.lineWidth = 1.4; for (const x of [b * .25, b * .75]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h * .2); g.lineTo(b, h * .2); g.stroke();
    for (const x of [.125, .375, .625, .875]) for (const y of [.36, .82]) { g.fillStyle = 'rgba(226,226,224,.5)'; g.beginPath(); g.arc(x * b, y * h, 7, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,92,98,.4)'; g.lineWidth = 1.2; g.stroke(); }
  }, { wiederholen: true });
}
// Textur, Größe der Kachel in Metern (Breite, Höhe), Rauheit, Spiegelstärke
const FLAECHEN = {
  gelb: () => [linoleum('#c1904e', '#9c6a2c', '#d8ae70'), 1.2, 1.2, .26, 1.2],
  rot: () => [linoleum('#7c4f3d', '#5c3425', '#986652'), 1.2, 1.2, .17, 1.35],
  putz: () => [putz('#ebe9e4', 900, .008), 2.5, 2.5, .95, .3],
  putzgrau: () => [putz('#d6d5d1', 900, .008), 2.5, 2.5, .95, .3],
  sichtbeton: () => [sichtbeton(), 4.8, 3.2, .8, .35],
  rotw: () => [putz('#74433d', 900, .015), 2.5, 2.5, .9, .3],
  beton: () => { const t = bild('assets/bilder/beton.webp', { spiegeln: true }); t.wrapS = THREE.RepeatWrapping; return [t, 3.6, 3.05, .8, .4]; },
  glatt: () => [putz('#f1efe9', 500, .01), 2.5, 2.5, .95, .2],
  platten: () => [leinwand(512, 512, (g, b, h) => { const r = zufall(3); g.fillStyle = '#cfcdc6'; g.fillRect(0, 0, b, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,85,75,${r() * .12})`; g.fillRect(r() * b, r() * h, 2, 2); } g.strokeStyle = 'rgba(60,60,55,.45)'; g.lineWidth = 2; g.strokeRect(0, 0, b, h); }, { wiederholen: true }), 2.4, 1.2, .9, .2],
  loch: () => [leinwand(256, 256, (g, b, h) => { g.fillStyle = '#efede7'; g.fillRect(0, 0, b, h); g.fillStyle = '#77736b'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 5.4, 0, 7); g.fill(); } }, { wiederholen: true }), .26, .26, .95, .2],
};
const fl = {}, sonden = {}, verzeichnis = {};
export let lichtkarte = null, lichtlage = null;
const gitter = {};
// gitter.bin enthält je Farbe nur die Unterschiede zum Nachbarpunkt (werkzeuge/licht.mjs). So kommt über die Leitung ein Drittel weniger an
function entpacke(q, N) { const z = new Uint8Array(N * 4); for (let f = 0; f < 4; f++) { let w = 0; for (let i = 0; i < N; i++) z[i * 4 + f] = w = w + q[f * N + i] & 255; } return z; }
export async function ladeLicht() {
  const [lage, roh] = await Promise.all([fetch('assets/licht/licht.json').then(r => r.json()), fetch('assets/licht/gitter.bin').then(r => r.arrayBuffer())]); lichtlage = lage;
  for (const n in lage.gitter.raeume) {
    const [ab, a, b, c, k] = lage.gitter.raeume[n], N = a * b * c, t = new THREE.Data3DTexture(new Uint8Array(N * 4), a, b, c); t.minFilter = t.magFilter = THREE.LinearFilter;
    gitter[n] = { bild: t, anz: new THREE.Vector3(a, b, c), N, roh: Array.from({ length: k }, (_, i) => entpacke(new Uint8Array(roh, (ab + i * N) * 4, N * 4), N)), werte: null, auge: 1, augeSoll: 1,
      a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() }, max: { value: 4 }, max0: 4, mitte: { value: 1 }, dunkel: { value: 1 }, glimm: { value: GLIMM }, not: { value: new THREE.Vector4(...(NOTLICHT[n]?.slice(0, 3) || [0, -9, 0]), 0) }, notRichtung: { value: new THREE.Vector3(NOTLICHT[n]?.[3] || 0, 0, NOTLICHT[n]?.[4] || 0) }, blitz: { value: new THREE.Vector4() }, blitzRichtung: { value: new THREE.Vector3() }, blitzGrund: { value: 0 }, ton: { value: new THREE.Color(1, 1, 1) }, // ton: Farbe des Raumlichts, nur beim Glimmen der Großprojektionen nicht weiß
      i0: Math.round((a - 1) / 2) + a * (Math.round((b - 1) / 2) + b * Math.round((c - 1) / 2)) }; // i0: Raummitte, Bezug für die Spiegelungen
    gitter[n].voll = helligkeit(gitter[n], gitter[n].i0, null); setzeLicht(n, new Array(KANALZAHL).fill(1)); merkeSondenlicht(n);
  }
  lichtkarte = bild('assets/licht/licht.png'); lichtkarte.channel = 1; lichtkarte.flipY = false; lichtkarte.generateMipmaps = false; lichtkarte.minFilter = THREE.LinearFilter;
  for (const q of ['a', 'b']) { const t = anteil[q] = { value: bild(`assets/licht/anteil_${q}.png`, { farbe: false }) }; t.value.flipY = false; t.value.generateMipmaps = false; t.value.minFilter = THREE.LinearFilter; }
}

// ---------------------------------------------------------------- Licht mischen
const GLIMM = .0022; // Restlicht: ganz im Dunkeln ahnt man nach einer Weile noch Umrisse
const NOTLICHT_STAERKE = .05; // Fluchtwegschild über der Tür, siehe gNotlicht
const QUADRAT = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2 * 4), anteil = {};
const helligkeit = (g, i, werte) => { let h = GLIMM; for (let k = 0; k < g.roh.length; k++) h += QUADRAT[g.roh[k][i * 4]] * (werte ? werte[k] : 1); return h; };
export function setzeLicht(raum, werte) {
  const g = gitter[raum], K = g.roh.length, d = g.bild.image.data, N = g.N, H = new Float32Array(N); g.werte = [...werte]; let max = 0;
  for (let k = 0; k < K; k++) { const w = werte[k], q = g.roh[k]; if (w > 0) for (let i = 0; i < N; i++) H[i] += QUADRAT[q[i * 4]] * w; } for (let i = 0; i < N; i++) { H[i] += GLIMM; if (H[i] > max) max = H[i]; }
  const an = g.roh.map((q, k) => [q, werte[k]]).filter(e => e[1] > 0), M = an.length; // Richtung: Mittel der Kanäle, nach Helligkeit gewichtet
  for (let i = 0, j = 0; i < N; i++, j += 4) {
    let x = 0, y = 0, z = 0; for (let m = 0; m < M; m++) { const q = an[m][0], h = QUADRAT[q[j]] * an[m][1]; x += h * q[j + 1]; y += h * q[j + 2]; z += h * q[j + 3]; }
    const h = H[i], r = GLIMM * 127.5; d[j] = 255 * Math.sqrt(h / max) + .5; d[j + 1] = (x + r) / h + .5; d[j + 2] = (y + r) / h + .5; d[j + 3] = (z + r) / h + .5;
  }
  g.bild.needsUpdate = true; g.max0 = max; g.augeSoll = Math.min(2.6, (helligkeit(g, g.i0, werte) / g.voll) ** -.32); mische(g);
}
function mische(g) { const w = g.werte, a = g.auge; g.a.value.set(w[0], w[1], w[2]).multiplyScalar(a); g.b.value.set(w[3], w[4], w[5]).multiplyScalar(a); g.max.value = g.max0 * a; g.glimm.value = GLIMM * a; g.not.value.w = NOTLICHT_STAERKE * a; g.dunkel.value = Math.min(1, helligkeit(g, g.i0, w) * a / g.mitte.value); }
export const faerbe = (raum, farbe, k) => gitter[raum]?.ton.value.setRGB(1 + (farbe[0] - 1) * k, 1 + (farbe[1] - 1) * k, 1 + (farbe[2] - 1) * k);
// Auge und Kamera gewöhnen sich langsam an Hell und Dunkel; true, solange sich etwas ändert
export const starr = new Set(); // Räume, in denen sich das Auge gerade nicht ans Dunkel gewöhnt (Escape-Room)
export function gewoehne(dt) {
  let bewegt = false; for (const n in KANAELE) { const g = gitter[n], d = g.augeSoll - g.auge; if (!d || (d > 0 && starr.has(n))) continue; g.auge = Math.abs(d) < .004 ? g.augeSoll : g.auge + d * Math.min(1, dt * (d > 0 ? 1.1 : 4)); mische(g); bewegt = true; } return bewegt;
}
export const auge = raum => gitter[raum].auge;
// Licht einer Blitzlampe am Ort p (Vector3) in Richtung r: grund ist der Nachklang im Auge, pegel der einzelne Blitz, beide 0 bis 1; ohne p ist sie aus.
// Ein Blitz hebt auch eine weiße Fläche um weniger als ein Zehntel der größten Helligkeit an, siehe blitzlicht.js
export function blitzlicht(raum, p = null, r, grund = 1, pegel = 0) { const g = gitter[raum]; if (!g) return; g.blitzGrund.value = p ? grund : 0; if (p) { g.blitz.value.set(p.x, p.y, p.z, pegel); g.blitzRichtung.value.copy(r); } }
// Die Sonde zeigt den Raum so hell, wie er bei der Aufnahme war
export function merkeSondenlicht(raum) { const g = gitter[raum]; g.mitte.value = helligkeit(g, g.i0, g.werte) * g.auge; mische(g); }
// Wie hell ist es an dieser Stelle, verglichen mit vollem Licht? (für Fotos, die schon belichtet sind)
export function lichtBei(raum, x, y, z) {
  const g = gitter[raum], r = RAEUME[raum]; if (!g) return 1; const q = (v, a, b, n) => Math.round(Math.min(1, Math.max(0, (v - a) / (b - a))) * (n - 1)), i = q(x, r.x0, r.x1, g.anz.x) + g.anz.x * (q(y, 0, r.h, g.anz.y) + g.anz.y * q(z, r.z0, r.z1, g.anz.z));
  return Math.min(1.25, helligkeit(g, i, g.werte) / helligkeit(g, i, null) * g.auge);
}
const merke = (raum, m) => { m.userData.raum = raum; (verzeichnis[raum] ||= []).push(m); if (sonden[raum]) m.envMap = sonden[raum]; return m; };
export function setzeSonde(raum, tex) { sonden[raum] = tex; for (const m of verzeichnis[raum] || []) { if (!m.envMap) m.needsUpdate = true; m.envMap = tex; } } // hatte es schon einen Platzhalter, bleibt das Programm dasselbe

// Spiegelung auf die Raumwände beziehen (Quaderkorrektur): ohne sie würden
// sich die Fenster im Boden mitbewegen, statt am Platz zu bleiben.
// Dazu kommt das Licht aus dem Raumgitter.
function raumspiegel(m, raum, wand, boden = false) {
  const r = RAEUME[raum], g = gitter[raum], extra = strahler[raum], dazu = extra ? ' + gStrahler( vOrt, N )' : ''; // Säle: Beamer und Laborleuchten
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, extra, {
      rMin: { value: new THREE.Vector3(r.x0, 0, r.z0) }, rMax: { value: new THREE.Vector3(r.x1, r.h, r.z1) }, rMitte: { value: sondenOrt(raum) },
      gBild: { value: g.bild }, gAnz: { value: g.anz }, gMitte: g.mitte, gMax: g.max, gDunkel: g.dunkel, gHell: { value: HELL[raum] || 1 }, gNot: g.not, gNotRichtung: g.notRichtung, gBlitz: g.blitz, gBlitzRichtung: g.blitzRichtung, gBlitzGrund: g.blitzGrund, gTon: g.ton,
    });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt;').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvOrt = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;\n#else\nvOrt = (modelMatrix * vec4(transformed, 1.)).xyz;\n#endif');
    let k = THREE.ShaderChunk.envmap_physical_pars_fragment;
    const a = 'vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );', c = 'return PI * envMapColor.rgb * envMapIntensity;';
    if (!k.includes(a) || !k.includes(c)) console.warn('Raumspiegel: three.js hat sich geändert');
    // Wo wenig Licht hinkommt, spiegelt sich auch weniger
    k = k.replace(a, `float nah = clamp( gHelligkeit( gLies( vOrt + reflectVec * .15 ) ) / gMitte, .06 * gDunkel, 1.25 );
      vec3 q = max( ( rMax - vOrt ) / reflectVec, ( rMin - vOrt ) / reflectVec ); reflectVec = normalize( vOrt + reflectVec * max( min( q.x, min( q.y, q.z ) ), .01 ) - rMitte );\n${a}\nenvMapColor.rgb *= nah;`);
    k = k.replace(c, 'return vec3( 0. );');
    if (boden) {
      Object.assign(s.uniforms, { bsBild: bodenspiegel.bild, bsMatrix: bodenspiegel.matrix, bsAn: bodenspiegel.an });
      k = 'uniform sampler2D bsBild; uniform mat4 bsMatrix; uniform float bsAn;\n' + k.replace('float nah', `vec3 bsFarbe = vec3( 0. ); if ( bsAn > 0. ) {
        vec4 bp = bsMatrix * vec4( vOrt.x, 0., vOrt.z, 1. ); vec2 bu = bp.xy / bp.w; float w = 1. / bp.w; vec4 sum = vec4( 0. );
        for ( int i = -2; i <= 2; i ++ ) for ( int j = -1; j <= 1; j ++ ) sum += textureLod( bsBild, bu + vec2( float( j ) * .0022, float( i ) * .006 ), 1.6 );
        bsFarbe = min( sum.rgb / max( sum.a, .01 ), vec3( 4. ) ) * envMapIntensity; if ( bsAn > .99 ) return bsFarbe; }\nfloat nah`).replace('return envMapColor.rgb * envMapIntensity;', 'return mix( envMapColor.rgb * envMapIntensity, bsFarbe, bsAn );'); // bsAn: blendet den Spiegel weich ein und aus
    }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GITTER + (extra ? STRAHLER : '')).replace('#include <envmap_physical_pars_fragment>', k);
    if (wand) {
      Object.assign(s.uniforms, { anteilA: anteil.a, anteilB: anteil.b, mischA: g.a, mischB: g.b, gGlimm: g.glimm }); const l = THREE.ShaderChunk.lights_fragment_maps, c = 'lightMapTexel.rgb * lightMapIntensity;'; if (!l.includes(c)) console.warn('Lichtkarte: three.js hat sich geändert');
      s.fragmentShader = 'uniform sampler2D anteilA, anteilB; uniform vec3 mischA, mischB; uniform float gGlimm;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', l.replace(c, `lightMapTexel.rgb * lightMapIntensity;
        vec3 kA = texture2D( anteilA, vLightMapUv ).rgb, kB = texture2D( anteilB, vLightMapUv ).rgb; kA *= kA; kB *= kB; // Anteile der Lichtkanäle
        lightMapIrradiance = lightMapIrradiance * gTon * ( dot( kA, mischA ) + dot( kB, mischB ) ) / max( dot( kA + kB, vec3( 1. ) ), .01 ) + PI * gGlimm; { vec3 N = transformNormalByInverseViewMatrix( normal, viewMatrix ); lightMapIrradiance += PI * ( gNotlicht( vOrt, N ) + gBlitzlicht( vOrt, N )${dazu} ); }`));
    }
    if (m.userData.haar) haarig(s);
    if (m.userData.glasrand) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `diffuseColor.a = mix( diffuseColor.a, ${m.userData.glasrand.toFixed(2)}, pow( 1. - abs( dot( normalize( vViewPosition ), normal ) ), 3. ) ); // Glas ist am streifend gesehenen Rand dichter\n${m.userData.glanz ? GLANZ : ''}#include <opaque_fragment>`);
    if (!wand) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n{ vec3 N = transformNormalByInverseViewMatrix( normal, viewMatrix ); irradiance += PI * ( gHell * gTon * gLicht( vOrt, N ) + gNotlicht( vOrt, N ) + gBlitzlicht( vOrt, N )${dazu} ); }`);
  };
  m.customProgramCacheKey = () => 'raumspiegel' + wand + boden + !!extra + (m.userData.glasrand || '') + (m.userData.glanz ? 'glanz' : '') + (m.userData.haar ? 'haar' : '');
  return m;
}
// Raumgitter lesen: r = Wurzel der mittleren Helligkeit, gba = Richtung (R1 / R0).
// Auswertung nach Geomerics: aus vier Zahlen eine glatte, nie negative Verteilung.
const GITTER = `varying vec3 vOrt; uniform vec3 rMin, rMax, rMitte, gAnz; uniform highp sampler3D gBild; uniform float gMitte, gMax, gDunkel, gHell; uniform vec4 gNot, gBlitz; uniform vec3 gNotRichtung, gBlitzRichtung, gTon; uniform float gBlitzGrund;
vec4 gLies( vec3 p ) { return texture( gBild, ( clamp( ( p - rMin ) / ( rMax - rMin ), 0., 1. ) * ( gAnz - 1. ) + .5 ) / gAnz ); }
float gHelligkeit( vec4 v ) { return v.r * v.r * gMax; }
vec3 gLicht( vec3 p, vec3 n ) {
  vec4 v = gLies( p + n * .11 ); vec3 r = v.gba * 2. - 1.; float k = clamp( length( r ), 1e-3, .9 ), q = clamp( .5 + .5 * dot( r / max( length( r ), 1e-3 ), n ), 0., 1. );
  float h = 1. + 2. * k, a = ( 1. - k ) / ( 1. + k );
  return gHelligkeit( v ) * ( a + ( 1. - a ) * ( h + 1. ) * pow( q, h ) ) * mix( vec3( 1.06, .99, .88 ), vec3( 1., .995, .975 ), smoothstep( -1., .2, n.y ) ); // von unten kommt das Licht vom Fußboden
}
// Grüner Schein des Fluchtwegschilds: Es strahlt in den Raum und streift die Wand,
// an der es hängt. Im Hellen geht er unter, im Dunkeln weist er den Weg zum Schalter.
vec3 gNotlicht( vec3 p, vec3 n ) {
  vec3 l = gNot.xyz + gNotRichtung * .16 - p; float d = length( l ); l /= d;
  float vorn = .45 + .55 * max( 0., - dot( l, gNotRichtung ) );
  return vec3( .3, 1., .5 ) * gNot.w * vorn * ( .36 + .64 * max( 0., dot( n, l ) ) ) / ( d * d + .3 );
}
// Blitzlampe: kaltes Licht vor allem nach vorn; in der Nähe begrenzt, damit das Bild nie grell flackert
vec3 gBlitzlicht( vec3 p, vec3 n ) {
  if ( gBlitzGrund <= 0. ) return vec3( 0. );
  vec3 l = gBlitz.xyz - p; float d = length( l ); l /= d;
  float x = .17 * ( .05 + .95 * pow( max( 0., - dot( l, gBlitzRichtung ) ), .7 ) ) * ( .12 + .88 * max( 0., dot( n, l ) ) ) / ( d * d + .012 );
  return vec3( .86, .94, 1. ) * ( 1. - exp( - x / .12 ) ) * ( .035 * gBlitzGrund + .15 * gBlitz.w );
}`;
export const sondenOrt = raum => { const r = RAEUME[raum]; return new THREE.Vector3((r.x0 + r.x1) / 2, 1.6, (r.z0 + r.z1) / 2); };

// Helligkeitsanpassung je Raum, wie sie Auge und Kamera vornehmen
const HELL = { A315: 1.4, A313: 1.12, FLUR: 1.5, GANGS: 1.5, GANGO: 1.5, TREPPE: 1.5, WC: 1.1 };
export function flaeche(art, raum) {
  const [map, , , rauh, spiegel] = fl[art] ||= FLAECHEN[art]();
  const m = new THREE.MeshStandardMaterial({ map, roughness: rauh, metalness: 0, lightMap: lichtkarte, lightMapIntensity: Math.PI * lichtlage.max * (HELL[raum] || 1), envMapIntensity: spiegel });
  return raumspiegel(merke(raum, m), raum, true, art === 'gelb' || art === 'rot');
}
export const kachel = art => (fl[art] ||= FLAECHEN[art]()).slice(1, 3);

// ---------------------------------------------------------------- Möbelmaterial
const HOLZ = () => bild('assets/bilder/holz.webp', { spiegeln: true });
let holz; const holzT = () => holz ||= HOLZ();
const MATERIAL = {
  weiss: { color: '#eceae3', roughness: .55 }, schrank: { color: '#e9e7df', roughness: .5 }, innen: { color: '#efeeea', roughness: .8 },
  platte: { color: '#dddfd6', roughness: .3 }, kante: { color: '#26272b', roughness: .5 },
  schwarz: { color: '#1c1d20', roughness: .5 }, anthrazit: { color: '#2e343c', roughness: .45 }, zarge: { color: '#46474a', roughness: .5 }, rahmen: { color: '#43464c', roughness: .5 },
  grau: { color: '#8a8c8e', roughness: .5 }, hellgrau: { color: '#c3c5c6', roughness: .45 }, taupe: { color: '#6d6863', roughness: .45 }, geraet: { color: '#8d8e8c', roughness: .38, metalness: .25 }, sack: { color: '#2b323b', roughness: .45 },
  metall: { color: '#c9ccd0', roughness: .25, metalness: .9 }, edelstahl: { color: '#b9bdc2', roughness: .32, metalness: .95 }, chrom: { color: '#e6e8ea', roughness: .12, metalness: 1 }, messing: { color: '#c69a45', roughness: .3, metalness: .9 },
  alu: { color: '#d2d4d6', roughness: .4, metalness: .5 }, heizung: { color: '#dcd8c8', roughness: .5 }, marmor: { color: '#c9c7bd', roughness: .18 },
  holz: { map: holzT, color: '#ffffff', roughness: .5 }, stuhlholz: { map: holzT, color: '#e4c79d', roughness: .35, side: THREE.DoubleSide }, leiste: { map: holzT, color: '#fbf0dc', roughness: .5 }, dunkelholz: { map: holzT, color: '#a5703c', roughness: .6 },
  schale: { map: holzT, color: '#f3dcae', roughness: .32, side: THREE.DoubleSide }, schaleGruen: { map: holzT, color: '#b9bd72', roughness: .35, side: THREE.DoubleSide }, schaleBraun: { map: holzT, color: '#b98350', roughness: .35, side: THREE.DoubleSide }, lifttuer: { map: () => gebuerstet(), color: '#ffffff', roughness: .3, metalness: .15 },
  schwelle: { color: '#6c4434', roughness: .4 }, pumpe: { color: '#1f3a78', roughness: .35 }, lampe: { color: '#66686b', roughness: .45, metalness: .2 }, folie: { color: '#5fb9e6', roughness: .3, side: THREE.DoubleSide }, pcbild: {}, bildschirm: { color: '#0c0e12', roughness: .12 },
  rot: { color: '#c0261f', roughness: .4 }, blau: { color: '#2257b8', roughness: .5 }, gelb: { color: '#e5c02a', roughness: .5 }, gruen: { color: '#1d7a4c', roughness: .5 }, schwarzrot: { color: '#701a1a', roughness: .5 }, orange: { color: '#e0702c', roughness: .5 }, petrol: { color: '#275f8a', roughness: .5 },
  stoff: { color: '#312f2d', roughness: .95 }, karton: { color: '#b38a58', roughness: .9 }, papier: { color: '#f4f3ee', roughness: .9 }, betonM: { color: '#9a9c97', roughness: .85 }, rotwand: { color: '#74433d', roughness: .85 },
  glocke: { color: '#dfe9ea', roughness: .05, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2.2 },
  glas: { color: '#dfe9ea', roughness: .05, transparent: true, opacity: .13, depthWrite: false, spiegelstaerke: 1.6 }, fensterglas: { color: '#cfdfe4', roughness: .04, transparent: true, opacity: .07, depthWrite: false, spiegelstaerke: 1.2 },
  schlauch: { color: '#d3cdd8', roughness: .12, transparent: true, opacity: .55, depthWrite: false, spiegelstaerke: 1.8 }, ballon: { color: '#c9d8d2', roughness: .03, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2.6 },
  span: { map: () => spanplatte(), color: '#ffffff', roughness: .85 }, rotlack: { color: '#d0402c', roughness: .35 }, ledschale: { color: '#5fd24a', roughness: .3 },
  rollo: { color: '#8f918f', roughness: .92 }, glimm: { color: '#3a1c08', emissive: '#ff9a45', emissiveIntensity: 1.3 },
  ledaus: { color: '#1f3327', roughness: .3 }, ledrot: { color: '#a01810', emissive: '#ff3a22', emissiveIntensity: 1.2 },
  leuchte: { color: '#fffaf0', emissive: '#fff3df', emissiveIntensity: 2, roughness: .6 }, ledgruen: { color: '#0b5', emissive: '#18e070', emissiveIntensity: 1.2 }, notlicht: { color: '#0a7a3c', emissive: '#0c9a4c', emissiveIntensity: .5 },
};
function spanplatte() {
  return leinwand(512, 512, (g, b, h) => { const r = zufall(17); g.fillStyle = '#b99a74'; g.fillRect(0, 0, b, h); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < .5 ? `rgba(96,70,40,${r() * .16})` : `rgba(232,212,180,${r() * .2})`; g.fillRect(r() * b, r() * h, 1 + r() * 5, 1 + r() * 2); } }, { wiederholen: true });
}
const tafelbilder = {};
export const tafelgrund = alt => tafelbilder[!!alt] ||= tafelbild(alt ? '#2f6651' : '#1d5038');
function tafelbild(grund) {
  return leinwand(1024, 440, (g, b, h) => { // gewischte Kreide
    const r = zufall(11); g.fillStyle = grund; g.fillRect(0, 0, b, h); g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(220,235,225,${.008 + r() * .022})`; g.lineWidth = 14 + r() * 46; const x = r() * b, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 260, y + (r() - .5) * 160, x + (r() - .5) * 420, y + (r() - .5) * 200); g.stroke(); }
  });
}
function gebuerstet() { // Edelstahl, senkrecht gebürstet, mit weichen hellen Streifen
  return leinwand(512, 512, (g, b, h) => {
    const r = zufall(5), v = g.createLinearGradient(0, 0, b, 0); for (const [t, f] of [[0, '#a2a9b0'], [.3, '#bcc3ca'], [.52, '#e4eaf0'], [.7, '#c4cbd2'], [1, '#a0a7ae']]) v.addColorStop(t, f); g.fillStyle = v; g.fillRect(0, 0, b, h);
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '40,45,50'},${r() * .035})`; g.fillRect(r() * b, 0, 1, h); }
  });
}
// Spiegelungen auf klarem Glas bleiben hell, auch wo das Glas selbst kaum zu sehen ist
const GLANZ = `{ float a0 = diffuseColor.a, hell = clamp( max( totalSpecular.r, max( totalSpecular.g, totalSpecular.b ) ), 0., 1. ), a1 = a0 + ( 1. - a0 ) * hell; outgoingLight = ( totalDiffuse * a0 + totalSpecular ) / max( a1, .01 ); diffuseColor.a = a1; }\n`;
// Fell (js/reibzeug.js): Die ganze Zahl in uv.x nennt die Haarlage. Haare, die nicht so hoch reichen, fehlen dort. Ab uv.y = 2 folgt das Fell dem Reiben
export const fellbewegung = { fellWind: { value: new THREE.Vector3() }, fellZeit: { value: 0 }, fellSchub: { value: 0 }, fellStraeub: { value: 0 } };
function haarig(s) {
  Object.assign(s.uniforms, fellbewegung);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 fellWind; uniform float fellZeit, fellSchub, fellStraeub; varying float vHaar;').replace('#include <begin_vertex>', `#include <begin_vertex>
    vHaar = floor( uv.x + .0002 ) / 14.; { float frisch = step( 1.5, uv.y );
    transformed += fellWind * ( .75 + .25 * sin( position.x * 80. + position.z * 95. + fellZeit * 6. ) ) * vHaar * vHaar * .011;
    transformed += frisch * ( objectNormal * vHaar * vHaar * fellStraeub * .009 + vec3( fellSchub, 0., 0. ) ); }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHaar;').replace('#include <alphamap_fragment>', 'if ( vHaar > .01 && texture2D( alphaMap, vAlphaMapUv ).g < vHaar ) discard;\ndiffuseColor.rgb *= mix( .5, 1.12, vHaar );');
}
const cache = {}, gemalt = new Map();
// Dieselbe gemalte Oberfläche in mehreren Räumen ist ein einziges Bild
const einmal = f => { let t = gemalt.get(f); if (!t) gemalt.set(f, t = f()); return t; };
export const neueMaterialien = m => Object.assign(MATERIAL, m);
export function mat(name, raum) {
  return cache[name + '|' + raum] ||= (() => {
    // Name mit :Nummer: eigenes Exemplar, z. B. je Lampengruppe. Name mit ~: für Dinge in der Hand. Sie werden nach allem anderen gezeichnet, also bei den durchsichtigen
    const { spiegelstaerke, glasrand, glanz, map, haar, ...p } = MATERIAL[name.replace(/[~:].*$/, '')] || (console.warn('Material?', name), {}); if (name.endsWith('~')) p.transparent = true;
    if (map) p.map = knapp(map === 'holz' ? holzT() : einmal(map)); if (haar) p.alphaMap = haar();
    const m = new THREE.MeshStandardMaterial(p); if (name.endsWith('~')) m.userData.hand = true; if (spiegelstaerke) m.envMapIntensity = spiegelstaerke; if (glasrand) Object.assign(m.userData, { glasrand, glanz }); if (haar) m.userData.haar = true;
    return raumspiegel(merke(raum, m), raum, false);
  })();
}
// Bild auf Papier o. Ä.: beleuchtet wie ein Möbel
export function bildmat(pfad, raum, o = {}) {
  return cache[pfad + '|' + raum] ||= texturMat(bild(pfad, { raum }), raum, o);
}
export const texturMat = (tex, raum, o = {}) => raumspiegel(merke(raum, new THREE.MeshStandardMaterial({ map: tex, roughness: .8, ...o })), raum, false);
