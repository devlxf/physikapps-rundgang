// Bilderbogen für die Brille: Schilder, Skalen und Plakate eines Raums, verkleinert auf ein gemeinsames Bild. So lassen sie sich zusammen
// zeichnen. Wer nah herangeht, sieht wieder das scharfe Original (js/vr/buendel.js). Gemalt wird der Bogen von der Grafikkarte selbst.
// Die Ecke oben links bleibt weiß: Dorthin zeigen alle Teile ohne Bild.
import * as THREE from 'three';

const BREIT = 2048, RAND = 3, WEISS = 8, szene = new THREE.Scene(), kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), farbe = new THREE.Color();
const blatt = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, uniforms: { bild: { value: null }, rand: { value: new THREE.Vector2() }, stufe: { value: 0 } },
  vertexShader: 'varying vec2 q; uniform vec2 rand; void main() { q = uv * ( 1. + 2. * rand ) - rand; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader: 'varying vec2 q; uniform sampler2D bild; uniform float stufe; void main() { gl_FragColor = vec4( textureLod( bild, clamp( q, .002, .998 ), stufe ).rgb, 1. ); }' })); blatt.frustumCulled = false; szene.add(blatt);
const masse = t => { const b = t.image; return b && (b.videoWidth || b.width) ? [b.videoWidth || b.width, b.videoHeight || b.height] : null; };
export const geladen = t => !!masse(t) && t.version > 0 && t.image.complete !== false;
const taugt = t => geladen(t) && !t.image.videoWidth && !t.isRenderTargetTexture && !t.isCompressedTexture && !t.isDataTexture;
const STUFIG = [THREE.NearestMipmapNearestFilter, THREE.LinearMipmapNearestFilter, THREE.NearestMipmapLinearFilter, THREE.LinearMipmapLinearFilter];

export class Bogen {
  constructor(renderer, hoehe) {
    this.r = renderer; this.felder = new Map(); this.regale = [{ y: 0, h: 40, x: 2 * WEISS }]; this.hoch = 40; this.hoehe = hoehe; this.offen = new Set(); this.weiss = [WEISS / 2 / BREIT, WEISS / 2 / hoehe]; const ziel = this.ziel = new THREE.WebGLRenderTarget(BREIT, hoehe, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });
    const alt = renderer.getRenderTarget(), a = renderer.getClearAlpha(); renderer.getClearColor(farbe); renderer.setRenderTarget(ziel); renderer.setClearColor('#ffffff', 1); renderer.clear(true, false, false); renderer.setClearColor(farbe, a); renderer.setRenderTarget(alt);
  }
  // Platz für ein Bild. gross: längere Seite in Bildpunkten. Nichts, wenn das Bild nicht taugt oder kein Platz mehr ist
  feld(t, gross) {
    let f = this.felder.get(t); if (f) return f.wild ? null : f; if (!taugt(t)) return null; const [b, h] = masse(t), k = Math.min(1, gross / Math.max(b, h)), w = Math.max(4, Math.round(b * k)), v = Math.max(4, Math.round(h * k)), W = w + 2 * RAND, H = v + 2 * RAND;
    let r = null; for (const q of this.regale) if (q.h >= H && q.h <= H * 1.45 + 4 && q.x + W <= BREIT && (!r || q.h < r.h)) r = q; if (!r) { if (this.hoch + H > this.hoehe) return null; r = { y: this.hoch, h: H, x: 0 }; this.hoch += H; this.regale.push(r); }
    f = { t, x: r.x, y: r.y, W, H, w, v, stufe: Math.max(0, Math.log2(1 / k) - .4), version: -1, oft: 0, u0: (r.x + RAND) / BREIT, v0: (r.y + RAND) / this.hoehe, du: w / BREIT, dv: v / this.hoehe }; r.x += W; this.felder.set(t, f); this.offen.add(f); return f;
  }
  // Was sich geändert hat, neu malen. Ergebnis: Bilder, die sich ständig ändern und hier nicht hingehören
  male(zahl) {
    if (this.takt = ((this.takt || 0) + 1) % 4) { if (!this.offen.size) return null; } else for (const f of this.felder.values()) if (!f.wild && f.t.version !== f.version) this.offen.add(f); if (!this.offen.size) return null;
    const { r, ziel } = this, alt = r.getRenderTarget(), auto = r.autoClear, wild = []; r.autoClear = false; const u = blatt.material.uniforms, l = [...this.offen].slice(0, zahl); ziel.scissorTest = true;
    for (const f of l) { this.offen.delete(f); if (f.version >= 0 && ++f.oft > 12) { f.wild = true; wild.push(f.t); continue; } f.version = f.t.version; ziel.viewport.set(f.x, f.y, f.W, f.H); ziel.scissor.set(f.x, f.y, f.W, f.H); ziel.texture.generateMipmaps = f === l[l.length - 1]; r.setRenderTarget(ziel); u.bild.value = f.t; u.stufe.value = f.t.generateMipmaps && STUFIG.includes(f.t.minFilter) ? f.stufe : 0; u.rand.value.set(RAND / f.w, RAND / f.v); r.render(szene, kamera); }
    ziel.texture.generateMipmaps = true; u.bild.value = null; r.setRenderTarget(alt); r.autoClear = auto; return wild.length ? wild : null;
  }
  get fertig() { return !this.offen.size; }
  weg() { this.ziel.dispose(); this.felder.clear(); this.offen.clear(); }
}
