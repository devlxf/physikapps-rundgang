// Weniger Aufträge für die Grafikkarte der Brille: Jeder Raum besteht aus Tausenden kleiner Netze, und die Brille muss jedes
// zweimal zeichnen, 72-mal in der Sekunde. Was eine Weile ruhig steht, wird deshalb zu wenigen großen Netzen zusammengefasst.
// Die Originale bleiben, wo sie sind, sie fehlen nur beim Zeichnen. Bewegt sich etwas, leuchtet es auf oder wird es
// genommen, verschwindet es im selben Moment aus dem Bündel und wird wieder einzeln gezeichnet. Gebündelt wird in kleinen Schritten.
import * as THREE from 'three';
import { gruppen } from '../bau.js';
import { mat } from '../material.js';
import { schraenke } from '../schrank.js';
import { sichtfeld } from '../sichtfeld.js';
import { waerme } from '../leerlauf.js';
import { Bogen, geladen } from './bogen.js';
import { sparsam, nurGrafik } from '../sparsam.js';

const RASTER = 3.6, GROESSEN = [.008, .02, .055, 1e9], WEITE = [1.9, 4, 9, 1e9]; // Hüllradius der Teile, und wie nah man sein muss, um sie zu sehen
const GROB = [[3.4, .010], [8.5, .026]]; // ab dieser Entfernung genügt eine Form, deren Ecken auf so viele Meter zusammengefasst sind
const SCHARF = 700; // Bildpunkte der Brille je Meter in einem Meter Abstand, danach richtet sich, ab wann der Bilderbogen reicht
const LEER = [], V3 = new THREE.Vector3(), K = new THREE.Sphere(), N3 = new THREE.Matrix3(), NICHTS = THREE.Object3D.prototype.onBeforeRender, BOX = new THREE.Box3(), BOX2 = new THREE.Box3(), OHNE = THREE.Material.prototype.onBeforeCompile;
const BILDER = ['map', 'alphaMap', 'aoMap', 'bumpMap', 'normalMap', 'displacementMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'lightMap'];

// ---------------------------------------------------------------- Materialien der Bündel
const sammel = new Map();
// Alles Einfarbige eines Raums und alles auf seinem Bilderbogen. Farbe als Wurzel gespeichert, Rauheit und Metallglanz mit je 16 Stufen im vierten Wert
function sammelmaterial(raum, bogen) {
  let m = sammel.get(raum); if (m) return m; const q = mat('weiss', raum); m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 1, map: bogen.ziel.texture }); m.envMap = q.envMap; m.quelle = q;
  m.onBeforeCompile = (s, r) => {
    q.onBeforeCompile(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 farbe; varying vec3 vFarbe; varying vec2 vGlanz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFarbe = farbe.rgb * farbe.rgb; { float q = floor( farbe.a * 255. + .5 ); vGlanz = vec2( floor( q / 16. ), mod( q, 16. ) ) / 15.; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFarbe; varying vec2 vGlanz;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vFarbe;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGlanz.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vGlanz.y;');
  }; m.customProgramCacheKey = () => q.customProgramCacheKey() + 'buendel'; sammel.set(raum, m); return m;
}
// Materialien, die sich nur in Farbe und Deckkraft unterscheiden, teilen sich eines. Beides wandert in die Ecken
function gleichmaterial(m, key) {
  let c = sammel.get(key); if (c) return c; const u = m.userData; m.userData = {}; c = new m.constructor().copy(m); m.userData = u; if (!m.vertexColors) { c.vertexColors = true; if (c.color) c.color.set('#ffffff'); c.opacity = 1; } if (m.onBeforeCompile !== OHNE) { c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; } c.quelle = m; sammel.set(key, c); return c;
}
const ganz = m => m.opacity > .99 && m.depthWrite, deckt = m => !m.transparent || ganz(m);
const schlicht = m => m.type === 'MeshStandardMaterial' && m.userData.raum && m.raumart === 'raum' && !m.vertexColors && !(m.emissiveIntensity > 0 && (m.emissive.r || m.emissive.g || m.emissive.b)) && !m.polygonOffset && !m.alphaTest && m.depthTest && m.colorWrite && !m.wireframe && !m.flatShading && m.side !== THREE.BackSide;
const einfarbig = m => schlicht(m) && deckt(m) && m.envMapIntensity === 1 && !BILDER.some(b => m[b]);
const bebildert = m => schlicht(m) && m.map && (!m.transparent || m.userData.hand && ganz(m)) && m.envMapIntensity > .6 && m.envMapIntensity < 1.5 && !BILDER.some(b => b !== 'map' && m[b]);
const zug = m => (m.color ? m.color.r + m.color.g * 3.1 + m.color.b * 9.7 : 0) + (m.roughness || 0) * 31 + (m.metalness || 0) * 101 + (m.emissive ? (m.emissive.r + m.emissive.g * 2 + m.emissive.b * 3) * m.emissiveIntensity * 307 : 0) + m.opacity * 997 + (m.map ? m.map.id * 3001 : 0) + (m.emissiveMap ? m.emissiveMap.id * 1709 : 0) + m.side * 5003 + (m.visible ? 0 : 7001) + (m.transparent ? 11003 : 0) + (m.envMapIntensity || 0) * 13;
function artVon(m) { if (m.raumart) return; m.raumart = m.onBeforeCompile === OHNE ? 'ohne' : /^raumspiegelfalsefalse(true|false)$/.test(m.customProgramCacheKey()) ? 'raum' : /^raumspiegel(true|false)*[\d.]*(glanz)?$/.test(m.customProgramCacheKey()) ? 'raum+' + m.customProgramCacheKey() : 'eigen' + m.id; }
const signatur = m => [m.type, m.raumart, m.userData.raum || '', ...BILDER.map(b => m[b]?.id ?? ''), m.side, m.transparent, m.depthWrite, m.depthTest, m.depthFunc, m.blending, m.alphaTest, m.roughness, m.metalness, m.envMapIntensity, m.emissive ? [m.emissive.r * m.emissiveIntensity, m.emissive.g * m.emissiveIntensity, m.emissive.b * m.emissiveIntensity] : '', m.specular?.getHex() ?? '', m.shininess ?? '', m.toneMapped, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.vertexColors ? 'v' + m.id : '', m.wireframe, m.flatShading, m.colorWrite, m.forceSinglePass].join();

// ---------------------------------------------------------------- Einheit: ein Gerät, ein Möbel, ein Wandteil
const fassung = g => g.id * 4096 + (g.attributes.position ? (g.attributes.position.version ?? 0) % 64 * 64 : 0) + (g.drawRange.count === Infinity ? 0 : g.drawRange.count % 61 + 1), stand = n => fassung(n.geometry) + (n.isInstancedMesh ? n.instanceMatrix.version / 1024 + n.count / 1e6 : 0);
// Wie viele Teile hängen daran, und welches zuletzt? Die Zahl allein genügt nicht: Beim nächsten Großversuch geht ein Aufbau und ein anderer kommt
const kinder = n => { const c = n.children, z = c.length; return z ? c[z - 1].id * 4096 + z : 0; };
class Einheit {
  constructor(o, tor) { this.o = o; this.tor = tor; this.seit = 0; this.braucht = 250; this.stand = 'neu'; this.stuecke = []; this.rest = []; this.nr = 0; this.nimmAuf(); }
  nimmAuf() { const k = this.k = []; this.o.traverse(n => k.push(n)); this.z = new Float64Array(k.length * 10); this.w = new Array(k.length * 4); this.nie = k.length > 1500 || k.some(n => n.isLight || n.isGroup && n.renderOrder || n.isCamera); this.merke(); }
  // true: Es sind Teile dazugekommen oder verschwunden. Dann reicht es nicht, die neue Lage zu merken, auch die Liste der Teile ist neu aufzunehmen
  merke() { const { k, z, w } = this; let umbau = false; for (let i = 0, j = 0, l = 0; i < k.length; i++, j += 10, l += 4) { const n = k[i], p = n.position, q = n.quaternion, s = n.scale; z[j] = p.x; z[j + 1] = p.y; z[j + 2] = p.z; z[j + 3] = q._x; z[j + 4] = q._y; z[j + 5] = q._z; z[j + 6] = q._w; z[j + 7] = s.x; z[j + 8] = s.y; z[j + 9] = s.z; w[l] = n.visible; const c = kinder(n); if (w[l + 1] !== c) { umbau ||= w[l + 1] !== undefined; w[l + 1] = c; } w[l + 2] = n.material; w[l + 3] = n.geometry ? stand(n) : 0; } return umbau; }
  gleich() { // steht alles noch genau so da? Was in einem ausgeblendeten Teil geschieht, zählt nicht
    const { k, z, w } = this; for (let i = 0, j = 0, l = 0; i < k.length; i++, j += 10, l += 4) { const n = k[i]; if (w[l] !== n.visible) return -1; if (!n.visible && !n.children.length) continue; const p = n.position, q = n.quaternion, s = n.scale; if (z[j] !== p.x || z[j + 1] !== p.y || z[j + 2] !== p.z || z[j + 3] !== q._x || z[j + 4] !== q._y || z[j + 5] !== q._z || z[j + 6] !== q._w || z[j + 7] !== s.x || z[j + 8] !== s.y || z[j + 9] !== s.z || w[l + 2] !== n.material || n.geometry && w[l + 3] !== stand(n)) return -1; if (w[l + 1] !== kinder(n)) return 0; } return 1;
  }
}

// ---------------------------------------------------------------- Zelle: ein gemeinsames Netz, für die Ferne mit gröberen Fassungen
class Zelle { // teile und formen: was gerade gezeichnet wird. fertig: die neue Fassung, sie wartet auf den Tausch (Buendel.tausche)
  constructor(key, tor, material, stufe, art) { Object.assign(this, { key, tor, stufe, art, teile: [], neu: [], netz: null, lauf: null, fertig: null, kugel: new THREE.Sphere(), kasten: new THREE.Box3(), formen: [] }); this.material = material; }
  *baue() { // liest die Netze aller Einheiten, schreibt ein neues gemeinsames
    const alle = [...this.teile, ...this.neu].filter(t => t.u.nr === t.nr && t.u.stand !== 'bewegt'); this.neu = []; let nV = 0, nI = 0; for (const t of alle) { const g = t.netz.geometry, n = g.attributes.position.count, k = t.doppelt ? 2 : 1; nV += n * k; nI += (g.index ? g.index.count : n) * k; }
    const A = this.art === 'farbe', pos = new Float32Array(nV * 3), nor = new Int8Array(nV * 4), ix = nV > 65535 ? new Uint32Array(nI) : new Uint16Array(nI), far = A ? new Uint8Array(nV * 4) : null, m0 = this.material, mitUv = A || BILDER.some(b => m0[b]), UV = A ? Uint16Array : Float32Array, uk = A ? 65535 : 1, uv = mitUv ? new UV(nV * 2) : null, uv1 = !A && mitUv && m0.lightMap ? new Float32Array(nV * 2) : null, vf = !A && m0.vertexColors ? new Float32Array(nV * 4) : null; let v = 0, i = 0; const box = new THREE.Box3(), wx = A ? Math.round(this.bogen.weiss[0] * uk) : 0, wy = A ? Math.round(this.bogen.weiss[1] * uk) : 0; let rest = 0;
    for (const t of alle) {
      const o = t.netz, g = o.geometry, P = g.attributes.position, N = g.attributes.normal, F = t.feld, U = uv && (!A || F) && g.attributes.uv, U1 = uv1 && (g.attributes.uv1 || g.attributes.uv), m = o.material, C = vf && m.vertexColors && g.attributes.color, W = t.lage || o.matrixWorld, e = W.elements, n = P.count, I = g.index?.array, roh = !P.isInterleavedBufferAttribute && !P.normalized && P.array, M = N3.getNormalMatrix(W).elements.slice(), te = F && t.dreh ? m.map.matrix.elements : null, Q = t.n = { v0: v, v1: 0, ab: i, zahl: 0, ferne: [] }; let r = 255, gr = 255, b = 255, al = 0, f0 = 1, f1 = 1, f2 = 1, f3 = 1;
      if (A) { r = Math.round(Math.sqrt(Math.min(1, m.color.r)) * 255); gr = Math.round(Math.sqrt(Math.min(1, m.color.g)) * 255); b = Math.round(Math.sqrt(Math.min(1, m.color.b)) * 255); al = Math.round(Math.min(1, m.roughness) * 15) * 16 + Math.round(Math.min(1, m.metalness) * 15); } else if (!m.vertexColors && m.color) { f0 = m.color.r; f1 = m.color.g; f2 = m.color.b; f3 = m.opacity; }
      for (let seite = 1; seite >= (t.doppelt ? -1 : 1); seite -= 2) { // beidseitige Flächen kommen zweimal, damit alles ein einziges Material bekommt
        const v0 = v, dreh = W.determinant() < 0 !== seite < 0, wo = I ? null : new Uint32Array(n); let a7 = 0; for (let q = 0; q < n; q++) {
          const x = roh ? roh[q * 3] : P.getX(q), y = roh ? roh[q * 3 + 1] : P.getY(q), z = roh ? roh[q * 3 + 2] : P.getZ(q), X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; let nx = 0, ny = 1, nz = 0; if (N) { const a = N.getX(q), c = N.getY(q), d = N.getZ(q); nx = M[0] * a + M[3] * c + M[6] * d; ny = M[1] * a + M[4] * c + M[7] * d; nz = M[2] * a + M[5] * c + M[8] * d; const l = seite * 127 / (Math.hypot(nx, ny, nz) || 1); nx = Math.round(nx * l); ny = Math.round(ny * l); nz = Math.round(nz * l); }
          let ux = wx, uy = wy; if (U) { ux = U.getX(q); uy = U.getY(q); if (F) { if (te) { const a = ux; ux = te[0] * a + te[3] * uy + te[6]; uy = te[1] * a + te[4] * uy + te[7]; } ux = Math.round((F.u0 + ux * F.du) * uk); uy = Math.round((F.v0 + uy * F.dv) * uk); } else { ux = Math.fround(ux); uy = Math.fround(uy); } }
          const fx = Math.fround(X), fy = Math.fround(Y), fz = Math.fround(Z); let gefunden = -1; if (wo && !C && !uv1) for (let h = v - 1, bis = Math.max(v0, v - 9); h >= bis; h--) if (pos[h * 3] === fx && pos[h * 3 + 1] === fy && pos[h * 3 + 2] === fz && nor[h * 4] === nx && nor[h * 4 + 1] === ny && nor[h * 4 + 2] === nz && (!uv || uv[h * 2] === ux && uv[h * 2 + 1] === uy)) { gefunden = h; break; }
          if (gefunden >= 0) { wo[q] = gefunden; continue; } if (wo) wo[q] = v; pos[v * 3] = X; pos[v * 3 + 1] = Y; pos[v * 3 + 2] = Z; nor[v * 4] = nx; nor[v * 4 + 1] = ny; nor[v * 4 + 2] = nz; if (far) { far[v * 4] = r; far[v * 4 + 1] = gr; far[v * 4 + 2] = b; far[v * 4 + 3] = al; } if (uv) { uv[v * 2] = ux; uv[v * 2 + 1] = uy; } if (uv1 && U1) { uv1[v * 2] = U1.getX(q); uv1[v * 2 + 1] = U1.getY(q); } if (vf) { vf[v * 4] = C ? C.getX(q) : f0; vf[v * 4 + 1] = C ? C.getY(q) : f1; vf[v * 4 + 2] = C ? C.getZ(q) : f2; vf[v * 4 + 3] = C ? C.itemSize > 3 ? C.getW(q) : 1 : f3; }
          if (X < box.min.x) box.min.x = X; if (Y < box.min.y) box.min.y = Y; if (Z < box.min.z) box.min.z = Z; if (X > box.max.x) box.max.x = X; if (Y > box.max.y) box.max.y = Y; if (Z > box.max.z) box.max.z = Z; v++; if (++a7 > 900) { a7 = 0; yield; }
        }
        const D = g.drawRange, von = D.start, zahl = Math.min(D.count, (I ? I.length : n) - von); for (let q = 0; q + 2 < zahl; q += 3) { const a = von + q, x = I ? v0 + I[a] : wo[a], y = I ? v0 + I[a + 1] : wo[a + 1], z = I ? v0 + I[a + 2] : wo[a + 2]; if (x === y || y === z || x === z) continue; ix[i++] = x; ix[i++] = dreh ? z : y; ix[i++] = dreh ? y : z; } if ((rest += n) > 2500) { rest = 0; yield; }
      }
      Q.v1 = v; Q.zahl = i - Q.ab;
    }
    yield; const att = {}, setz = (name, a, k, norm) => { att[name] = new THREE.BufferAttribute(v * k < a.length ? a.slice(0, v * k) : a, k, norm); if (sparsam.an) nurGrafik(att[name]); }; setz('position', pos, 3); setz('normal', nor, 4, true); if (far) setz('farbe', far, 4, true); if (uv) setz('uv', uv, 2, A); if (uv1) setz('uv1', uv1, 2); if (vf) setz('color', vf, 4);
    const kugel = box.isEmpty() ? new THREE.Sphere() : box.getBoundingSphere(new THREE.Sphere()), form = (x, n) => { const g = new THREE.BufferGeometry(); for (const k in att) g.setAttribute(k, att[k]); g.setIndex(new THREE.BufferAttribute(n < x.length ? x.slice(0, n) : x, 1)); g.boundingBox = box; g.boundingSphere = kugel; return g; }, formen = [form(ix, i)], grenzen = [0];
    if (this.art === 'farbe' && this.stufe > 1 && i > 3000) { // gröbere Fassungen: Ecken, die im selben Würfelchen liegen und gleich ausgerichtet sind, fallen zusammen
      let gr = 1; while (gr < v * 1.6) gr *= 2; const tab = new Int32Array(gr), ab = new Int32Array(v); let quelle = ix, letzte = i;
      for (let s = 0; s < GROB.length; s++) {
        const g = GROB[s][1], y = quelle.constructor === Uint32Array ? new Uint32Array(letzte) : new Uint16Array(letzte); let j = 0, a7 = 0; tab.fill(-1);
        for (const { n: t, feld } of alle) {
          if (!feld) for (let q = t.v0; q < t.v1; q++) { const X = Math.round(pos[q * 3] / g), Y = Math.round(pos[q * 3 + 1] / g), Z = Math.round(pos[q * 3 + 2] / g), a = nor[q * 4], b = nor[q * 4 + 1], c = nor[q * 4 + 2], A = Math.abs(a), B = Math.abs(b), D = Math.abs(c), w = A >= B && A >= D ? a < 0 ? 0 : 1 : B >= D ? b < 0 ? 2 : 3 : c < 0 ? 4 : 5; let h = (Math.imul(X, 73856093) ^ Math.imul(Y, 19349663) ^ Math.imul(Z, 83492791) ^ w * 2654435) & gr - 1; for (;;) { const e = tab[h]; if (e < 0) { tab[h] = q; ab[q] = q; break; } if (e >= t.v0) { const f = nor[e * 4], k = nor[e * 4 + 1], l = nor[e * 4 + 2], F = Math.abs(f), G = Math.abs(k), H = Math.abs(l), u = F >= G && F >= H ? f < 0 ? 0 : 1 : G >= H ? k < 0 ? 2 : 3 : l < 0 ? 4 : 5; if (u === w && Math.round(pos[e * 3] / g) === X && Math.round(pos[e * 3 + 1] / g) === Y && Math.round(pos[e * 3 + 2] / g) === Z) { ab[q] = e; break; } } h = h + 1 & gr - 1; } if (++a7 > 2500) { a7 = 0; yield; } }
          if (feld) for (let q = t.v0; q < t.v1; q++) ab[q] = q; // Bilder bleiben, wie sie sind
          const von = s ? t.ferne[s - 1][0] : t.ab, bis = von + (s ? t.ferne[s - 1][1] : t.zahl), a = j; for (let q = von; q < bis; q += 3) { const x = ab[quelle[q]], z = ab[quelle[q + 1]], w = ab[quelle[q + 2]]; if (x === z || z === w || x === w) continue; y[j++] = x; y[j++] = z; y[j++] = w; } t.ferne.push([a, j - a]); if ((rest += bis - von) > 9000) { rest = 0; yield; }
        }
        formen.push(form(y, j)); grenzen.push(GROB[s][0]); quelle = y; letzte = j; yield;
      }
    }
    this.fertig = { formen, grenzen, teile: alle, kasten: box, kugel, leer: !i };
  }
  *waerme(renderer) { for (const g of this.fertig.formen) { const N = new THREE.Mesh(g, this.material); N.matrixAutoUpdate = false; waerme(renderer, [N], true); yield; } } // schon einmal auf die Grafikkarte
  tausche() {
    const F = this.fertig; this.fertig = null; for (const g of this.formen) g.dispose(); this.formen = F.formen; this.grenzen = F.grenzen; this.kugel = F.kugel; this.kasten = F.kasten; if (!this.netz) { const N = this.netz = new THREE.Mesh(F.formen[0], this.material); N.matrixAutoUpdate = N.matrixWorldAutoUpdate = false; N.name = 'Bündel'; N.renderOrder = this.ordnung || 0; } this.netz.geometry = F.formen[0]; this.teile = F.teile; this.leer = F.leer; this.bilder = F.teile.some(t => t.feld); this.rmax = Math.max(0, ...F.teile.map(t => t.r));
    for (const t of F.teile) { Object.assign(t, t.n, { n: null, fertig: true, aus: false }); if (t.u.nr !== t.nr || t.u.stand === 'bewegt') this.lass(t); }
  }
  leere(s, ab, zahl) { const x = this.formen[s].index; x.array.fill(0, ab, ab + zahl); x.addUpdateRange(ab, zahl); x.needsUpdate = true; }
  lass(t) { if (!this.netz || !t.fertig || !t.zahl) return; if (!t.aus) this.leere(0, t.ab, t.zahl); t.ferne.forEach(([a, n], s) => n && this.leere(s + 1, a, n)); t.zahl = 0; }
  schalte(t, aus) { // Bilderbogen: nah davor zeigt sich das Original
    if (t.aus === aus || !t.fertig || !t.zahl) return; const x = this.formen[0].index; if (aus) { t.merk = x.array.slice(t.ab, t.ab + t.zahl); this.leere(0, t.ab, t.zahl); } else { x.array.set(t.merk, t.ab); x.addUpdateRange(t.ab, t.zahl); x.needsUpdate = true; } t.aus = aus;
  }
  form(d) { let s = 0; while (s + 1 < this.formen.length && d > this.grenzen[s + 1]) s++; this.netz.geometry = this.formen[s]; }
  weg() { for (const g of [...this.formen, ...this.fertig?.formen || []]) g.dispose(); this.formen = []; this.netz = null; }
}

// ---------------------------------------------------------------- Verwaltung
export class Buendel {
  constructor(V) {
    this.V = V; this.welt = V.app.welt; this.tore = new Map(); this.zellen = new Map(); this.stoffe = new Map(); this.boegen = new Map(); this.reihe = []; this.nr = 0; this.an = true; this.naehe = 1; this.g = new THREE.Group(); this.g.name = 'Bündel'; this.g.updateMatrixWorld = () => {}; this.liste = []; this.warten = new Set(); this.zahl = new Set(); sichtfeld.merken = true; sichtfeld.geduld = 6; sichtfeld.rest = .8;
    for (const n in gruppen) this.tor(gruppen[n], n, null); for (const s of schraenke) { const t = this.tor(s.gruppe, s.plan.raum, this.tore.get(gruppen[s.plan.raum])); t.schrank = s; this.tor(s.drin, s.plan.raum, t).schrank = s; } this.tor(this.welt, null, null);
  }
  tor(o, raum, eltern) { const t = { o, raum, eltern, kinder: [], einheiten: new Map(), zellen: [], i: this.tore.size }; this.tore.set(o, t); return t; }
  // Neue und verschwundene Gegenstände
  gleiche(t) {
    const c = t.o.children, k = t.kinder; let gleich = c.length === k.length; if (gleich) for (let i = 0; i < c.length; i++) if (c[i] !== k[i]) { gleich = false; break; } if (gleich) return; t.kinder = c.slice(); const da = new Set(c);
    for (const [o, u] of t.einheiten) if (!da.has(o)) { this.loese(u); u.stand = 'fort'; t.einheiten.delete(o); } for (const o of c) if (!t.einheiten.has(o) && !this.tore.has(o) && !this.fremd(o)) { const u = new Einheit(o, t); u.seit = performance.now(); t.einheiten.set(o, u); }
  }
  fremd(o) { return o === this.g || o === this.V.g || o.isLight || o.name === 'Panorama' || o.isCamera; }
  loese(u) { if (u.stand === 'drin' || u.stand === 'wartet') { for (const s of u.stuecke) s.zelle.lass(s); u.stuecke = []; u.rest = []; for (const m of u.mats || []) this.stoffe.get(m)?.nutzer.delete(u); } u.nr = ++this.nr; u.verteilt = false; u.stand = 'bewegt'; }
  // Diese Netze haben eine andere Reihenfolge beim Zeichnen bekommen (durchsicht.js): aus dem Bündel nehmen und später neu einsortieren
  loeseTeile(netze) { const t = performance.now(), fertig = new Set(); for (const n of netze) for (let o = n; o; o = o.parent) { const u = this.tore.get(o.parent)?.einheiten.get(o); if (!u) continue; if (!fertig.has(u)) { fertig.add(u); this.loese(u); u.seit = t; u.braucht = 250; } break; } }
  bewegt(u, t) { u.seit = t; if (u.stand === 'drin') u.braucht = Math.min(30000, Math.max(2500, u.braucht * 2)); else u.braucht = Math.max(u.braucht, 1500); this.loese(u); }
  // Vor jedem Bild: Was hat sich geändert? Der eigene Raum alle vier Bilder, alles andere seltener
  pruefe(raum) {
    if (!this.an) return; const t = performance.now(), b = this.takt = (this.takt || 0) + 1; for (const T of this.tore.values()) {
      const hier = T.raum === raum || !T.raum, sichtbar = this.offen(T), je = sichtbar ? hier ? 4 : 20 : 90; if ((b + T.i) % je) continue; this.gleiche(T); // ein Raum oder Schrank kommt immer ganz dran
      for (const u of T.einheiten.values()) {
        const g = u.gleich(); if (g !== 1) { this.bewegt(u, t); if (!g || u.merke()) u.nimmAuf(); } else if (u.halb && u.stand === 'drin' && t - u.seit > 8000) { u.halb = false; this.loese(u); u.seit = t; } else if (!u.nie && u.stand !== 'drin' && u.stand !== 'ruht' && u.stand !== 'wartet' && sichtbar && t - u.seit > u.braucht) { u.wert = hier ? 0 : 1; u.stand = 'wartet'; this.reihe.push(u); }
      }
    }
    if (b % 4 === 0) for (const [m, s] of this.stoffe) { const z = zug(m); if (z !== s.zug) { s.zug = z; for (const u of [...s.nutzer]) this.bewegt(u, t); } }
    for (const B of this.boegen.values()) for (const t of B.male(this.V.anfang ? 24 : 6) || []) for (const z of this.zellen.values()) if (z.bogen === B) for (const s of z.teile) if (s.feld && s.u.nr === s.nr && s.netz.material.map === t) this.bewegt(s.u, performance.now());
  }
  offen(T) { for (let q = T; q; q = q.eltern) if (!q.o.visible) return false; return true; }
  // Eine ruhige Einheit auf ihre Zellen verteilen
  verteile(u) {
    u.stuecke = []; u.rest = []; u.mats = new Set(); u.nr = ++this.nr; u.o.updateWorldMatrix(true, true); const T = u.tor; BOX.makeEmpty(); const sicht = o => { if (!o.visible) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite) this.ordne(u, o, T); for (const c of o.children) sicht(c); }; sicht(u.o); u.kugel = BOX.isEmpty() ? null : BOX.getBoundingSphere(new THREE.Sphere()); if (!u.stuecke.length) u.stand = u.rest.length ? 'drin' : 'ruht'; // ruht: nichts zu sehen
    if (u.halb) u.seit = performance.now();
  }
  ordne(u, o, T) {
    const g = o.geometry, m = o.material; let r = 1e9, c = null; if (g && g.attributes?.position && !o.isSprite) { if (!g.boundingSphere) g.computeBoundingSphere(); if (o.isInstancedMesh) o.computeBoundingSphere(); /* über alle Exemplare */ K.copy(o.isInstancedMesh ? o.boundingSphere : g.boundingSphere).applyMatrix4(o.matrixWorld); r = K.radius; c = K.center; if (r > 0) { V3.copy(c).addScalar(r); BOX.expandByPoint(V3); BOX.expandByPoint(V3.copy(c).addScalar(-r)); } } else { o.getWorldPosition(V3); BOX.expandByPoint(V3); if (o.isSprite && o.material.sizeAttenuation) r = Math.max(o.scale.x, o.scale.y) * (o.parent?.matrixWorld.getMaxScaleOnAxis() || 1) * .71; }
    const merk = m => { let s = this.stoffe.get(m); if (!s) this.stoffe.set(m, s = { zug: zug(m), nutzer: new Set() }); s.nutzer.add(u); u.mats.add(m); }, x = c ? c.x : V3.x, y = c ? c.y : V3.y, z = c ? c.z : V3.z, rest = () => { u.rest.push({ o, r: o.frustumCulled ? r : 1e9, x, y, z, kinder: o.children.length > 0 }); };
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || Array.isArray(m) || !g.attributes.position || !(r > 0) || !o.frustumCulled && !o.isInstancedMesh || Object.keys(g.morphAttributes).length || o.onBeforeRender !== NICHTS && !this.handgeraet(u, o)) return rest(); if (!m.visible) return; artVon(m);
    const B = T.schrank && T.o === T.schrank.gruppe ? T.eltern : T, n = g.index ? g.index.count : g.attributes.position.count; if (o.isInstancedMesh && (o.instanceColor || !einfarbig(m) || n * o.count > 240000)) return rest(); let art = 'farbe', stoff, ort, feld = null, key;
    if (m.userData.hand && r > .08 && this.flach(o)) return rest(); // Unterlagen verdecken die weichen Schatten darunter, das geht nur einzeln
    if (einfarbig(m) || bebildert(m) && n < 3000 && (feld = this.aufBogen(o, m, r, u))) { stoff = sammelmaterial(m.userData.raum, this.bogen(m.userData.raum)); key = m.userData.raum; }
    else if (/^Mesh(Standard|Basic|Lambert|Phong)Material$/.test(m.type) && !/^eigen/.test(m.raumart) && n < 30000) { // gleiche Art mehrmals im Raum, etwa die weichen Schatten unter den Geräten
      key = signatur(m); const k = B.i + '|' + o.renderOrder + '|' + key; if (!this.zahl.has(k)) { this.zahl.add(k); return rest(); } art = 'gleich'; stoff = gleichmaterial(m, key); key = stoff.id; ort = 'r' + o.renderOrder;
    } else return rest();
    merk(m); for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      const s = { u, nr: u.nr, netz: o, feld: feld?.f || null, dreh: feld?.dreh, nah: feld?.nah || 0, x, y, z, r, doppelt: art === 'farbe' && m.side === THREE.DoubleSide, lage: null }; if (o.isInstancedMesh) { const W = s.lage = new THREE.Matrix4(); o.getMatrixAt(i, W); W.premultiply(o.matrixWorld); K.copy(g.boundingSphere).applyMatrix4(W); if (!(K.radius > 0)) continue; s.x = K.center.x; s.y = K.center.y; s.z = K.center.z; s.r = K.radius; }
      let stufe = 3; if (art === 'farbe') { stufe = 0; while (s.r > GROESSEN[stufe]) stufe++; if (feld) stufe = Math.max(1, stufe); ort = T.schrank && T === B ? '' : T.schrank ? 'S' + Math.floor(T.schrank.mitte.x / RASTER) + '_' + Math.floor(T.schrank.mitte.z / RASTER) : Math.floor(s.x / RASTER) + '_' + Math.floor(s.z / RASTER); }
      const name = [B.i, key, ort, stufe, o.renderOrder < 0 ? 'früh' : ''].join('|'); let Z = this.zellen.get(name); if (!Z) { Z = new Zelle(name, B, stoff, stufe, art); Z.ordnung = o.renderOrder || (art === 'gleich' && m.type === 'MeshBasicMaterial' && m.transparent && !m.depthWrite ? -.5 : 0); if (art === 'farbe') Z.bogen = this.bogen(key); this.zellen.set(name, Z); B.zellen.push(Z); } s.zelle = Z; Z.neu.push(s); u.stuecke.push(s);
    }
  }
  bogen(raum) { let B = this.boegen.get(raum); if (!B) this.boegen.set(raum, B = new Bogen(this.V.renderer, /^A31/.test(raum) ? 1536 : 512)); return B; }
  flach(o) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); return BOX2.copy(g.boundingBox).applyMatrix4(o.matrixWorld).getSize(V3).y < .013; }
  handgeraet(u, o) { return !!o.parent?.userData.netze || !!u.o.userData.netze || u.k.some(n => n.userData.netze?.includes?.(o)); } // ihr Zeichenhaken gilt nur auf dem Bildschirm
  // Passt das Bild dieses Netzes auf den Bogen? Gemusterte Flächen, die es wiederholen, nicht
  aufBogen(o, m, r, u) {
    const t = m.map, U = o.geometry.attributes.uv, P = o.geometry.attributes.position; if (!U || t.channel || r > 1.6) return null; if (!geladen(t)) { u.halb = true; return null; } if (t.matrixAutoUpdate) t.updateMatrix(); const e = t.matrix.elements, dreh = e[0] !== 1 || e[4] !== 1 || e[1] || e[3] || e[6] || e[7]; let a = 9, b = -9, c = 9, d = -9; for (let i = 0; i < U.count; i++) { let x = U.getX(i), y = U.getY(i); if (dreh) { const q = x; x = e[0] * q + e[3] * y + e[6]; y = e[1] * q + e[4] * y + e[7]; } if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; } if (a < -.004 || b > 1.004 || c < -.004 || d > 1.004 || b - a < 1e-5) return null;
    const f = this.bogen(m.userData.raum).feld(t, r > .3 ? 256 : r > .06 ? 128 : 96); if (!f) return null;
    // wie viele Bildpunkte des Bogens kommen auf einen Meter?
    const I = o.geometry.index?.array, zahl = Math.min(600, I ? I.length : P.count), w = o.matrixWorld.getMaxScaleOnAxis(); let F = 0, G = 0; for (let q = 0; q + 2 < zahl; q += 3) { const i = I ? I[q] : q, j = I ? I[q + 1] : q + 1, k = I ? I[q + 2] : q + 2, x1 = P.getX(j) - P.getX(i), y1 = P.getY(j) - P.getY(i), z1 = P.getZ(j) - P.getZ(i), x2 = P.getX(k) - P.getX(i), y2 = P.getY(k) - P.getY(i), z2 = P.getZ(k) - P.getZ(i), u1 = (U.getX(j) - U.getX(i)) * e[0] * f.w, v1 = (U.getY(j) - U.getY(i)) * e[4] * f.v, u2 = (U.getX(k) - U.getX(i)) * e[0] * f.w, v2 = (U.getY(k) - U.getY(i)) * e[4] * f.v; const fl = Math.abs(u1 * v2 - u2 * v1); if (fl < 1e-3) continue; G += fl; F += Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2) * w * w; } const dichte = F > 0 ? Math.sqrt(G / F) : 1e4; return { f, dreh, nah: SCHARF / dichte + Math.min(r, .25) };
  }
  // In kleinen Schritten bauen. ms: so lange darf es in diesem Bild dauern. Reihenfolge: Einheiten verteilen, Zellen bauen, Programme
  // übersetzen lassen und alles auf die Grafikkarte bringen, dann die ganze Ladung auf einmal gegen die Originale tauschen
  baue(ms) { if (!this.an) return; const ende = performance.now() + ms; this.lauf ||= this.ladung(); do { if (this.lauf.next().value === 'warte') return; } while (performance.now() < ende); }
  *ladung() {
    for (;;) {
      if (!this.reihe.length) { yield 'warte'; continue; } const wert = Math.min(...this.reihe.map(u => u.wert)), da = this.reihe.filter(u => u.wert === wert), zellen = this.warten; this.reihe = this.reihe.filter(u => u.wert !== wert);
      for (const u of da) { if (u.stand !== 'wartet') continue; this.verteile(u); u.verteilt = true; for (const s of u.stuecke) zellen.add(s.zelle); yield; }
      for (const z of zellen) { yield* z.baue(); yield; }
      for (const z of zellen) { const m = z.material; if (m.bereit === undefined) { m.bereit = false; const N = new THREE.Mesh(z.fertig.formen[0], m); this.V.renderer.compileAsync(N, this.V.app.kamera, this.welt).catch(() => {}).then(() => { m.bereit = true; }); yield; } }
      for (const z of zellen) { const t0 = performance.now(); while (!z.material.bereit && performance.now() - t0 < 4000) yield 'warte'; yield* z.waerme(this.V.renderer); }
      for (const B of this.boegen.values()) while (!B.fertig) yield 'warte';
      for (const z of zellen) z.tausche(); for (const u of da) if (u.stand === 'wartet' && u.verteilt) { if (u.stuecke.every(q => q.fertig)) { u.stand = 'drin'; if (sparsam.an) for (const s of u.stuecke) s.netz.geometry.dispose(); /* die Originale braucht die Grafikkarte nicht mehr */ } else { this.loese(u); u.seit = performance.now(); } } zellen.clear(); yield;
    }
  }
  get fertig() { return !this.reihe.length && !this.warten.size; }
  // ---------------------------------------------------------------- Beim Zeichnen: Gebündeltes aus den Listen nehmen, die Bündel dazu
  vor(raum, kopf) {
    this.alt = []; if (!this.an) return; const L = this.liste; L.length = 0; const ganz = this.V.sehfeld, felder = Object.values(sichtfeld.sicht), mitKindern = this.mk = [];
    for (const m of sammel.values()) if (m.envMap !== m.quelle.envMap && m.quelle.envMap !== undefined) { if (!m.envMap) m.needsUpdate = true; m.envMap = m.quelle.envMap; }
    for (const T of this.tore.values()) {
      this.alt.push([T.o, T.o.children]); if (!this.offen(T)) { T.o.children = LEER; continue; } const F = T.raum ? sichtfeld.sicht[T.raum] || (T.raum === raum ? ganz : null) : ganz, nah = T.raum === raum || !T.raum, f = (nah ? 1 : .6) * this.naehe, schwelle = (nah ? .005 : .011) / this.naehe; T.o.children = T.o.children.filter(c => { const u = T.einheiten.get(c); return !u || u.stand !== 'drin' && u.stand !== 'ruht'; }); if (!F) continue; const sieht = T.raum ? k => F.intersectsSphere(k) : k => felder.some(q => q.intersectsSphere(k)); // Türen und Ähnliches gehören zu keinem Raum
      if (T.schrank && !F.intersectsSphere(this.huelle(T.schrank))) continue;
      for (const z of T.zellen) {
        if (!z.netz || z.leer || !sieht(z.kugel)) continue; const d = z.kasten.distanceToPoint(kopf); if (z.stufe < 3 && d > WEITE[z.stufe] * f) continue;
        if (z.art === 'farbe') { if (z.bilder && d < 9) for (const s of z.teile) { if (!s.feld || !s.zahl) continue; const q = Math.hypot(s.x - kopf.x, s.y - kopf.y, s.z - kopf.z); if (q < s.nah * (s.aus ? 1.12 : 1)) { if (!s.aus) z.schalte(s, true); L.push(s.netz); if (s.netz.children.length) mitKindern.push([s.netz, s.netz.children]); } else if (s.aus) z.schalte(s, false); } if (z.formen.length > 1) z.form(d / this.naehe); } else if (d * schwelle > z.rmax) continue; L.push(z.netz);
      }
      for (const u of T.einheiten.values()) { if (u.stand !== 'drin' || !u.rest.length || u.kugel && !sieht(u.kugel)) continue; for (const q of u.rest) { if (q.r < 1e8) { const x = q.x - kopf.x, y = q.y - kopf.y, z = q.z - kopf.z; if (q.r * q.r < schwelle * schwelle * (x * x + y * y + z * z)) continue; } L.push(q.o); if (q.kinder) mitKindern.push([q.o, q.o.children]); } }
    }
    for (const [o] of mitKindern) o.children = LEER; this.g.children = L; this.welt.children.push(this.g);
  }
  huelle(s) { return s.vrhuelle ||= new THREE.Sphere(s.mitte.clone(), Math.hypot(s.plan.b, s.daten.h + .2, .6) / 2 + s.plan.b / 2 + .1); }
  nach() { for (const [o, c] of this.mk || []) o.children = c; this.mk = null; for (const [o, c] of this.alt.reverse()) o.children = c; this.alt = []; this.g.children = LEER; }
  get stand() { const o = {}; for (const T of this.tore.values()) for (const u of T.einheiten.values()) o[u.stand] = (o[u.stand] || 0) + 1; return { ...o, reihe: this.reihe.length, zellen: this.zellen.size, gezeichnet: this.liste.length, kdreiecke: Math.round([...this.zellen.values()].reduce((a, z) => a + (z.formen[0]?.index.count || 0) / 3, 0) / 1000), boegen: [...this.boegen].map(([r, b]) => r + ':' + b.felder.size + '/' + b.hoch).join(' ') }; }
  weg() { this.an = false; for (const z of this.zellen.values()) z.weg(); this.zellen.clear(); this.tore.clear(); this.stoffe.clear(); for (const b of this.boegen.values()) b.weg(); for (const m of sammel.values()) m.dispose(); sammel.clear(); sichtfeld.merken = false; sichtfeld.geduld = 1; sichtfeld.rest = 2; }
}
