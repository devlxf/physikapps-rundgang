// AR-Ansicht: Wände, Decke, Fenster und die Aussicht werden blass, dahinter sieht man das eigene Zimmer. Möbel, Geräte und Versuche bleiben, wie sie sind.
// Dafür muss kein Material umgebaut werden: Zuerst wird die Hülle gezeichnet, deckend wie immer. Dann schwächt ein Blatt vor beiden Augen das Bild samt
// Deckkraft ab, in einem Schritt. Erst danach kommt alles andere. So scheinen durch eine blasse Wand auch nicht die Nachbarräume.
import * as THREE from 'three';
import { gruppen } from '../bau.js';
import { RAEUME } from '../plan.js';
import { dunkelheit } from '../licht.js';

const FRUEH = -1000, MERKER = 'rundgang-durchsicht';
const IMMER = /^(heizung|marmor|lampe|leuchte|fensterglas|Rollo|Lamellen)/, NIE = /^(papier|karton|sat|sack|beutel|korb|bildschirm|augenschild|gelb|schwamm|Schatten|stuhl)/;
const lies = () => { try { return JSON.parse(localStorage.getItem(MERKER)) || {}; } catch { return {}; } };

export class Durchsicht {
  constructor(V) {
    this.V = V; const g = lies(); this.wand = g.wand ?? .85; this.boden = !!g.boden; this.merk = []; this.neu = []; this.boeden = [];
    const blatt = (o, vs, fs, uniforms, nr) => { const n = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: `void main(){gl_Position=vec4(position.xy,${vs},1.);}`, fragmentShader: fs, ...o })); n.frustumCulled = false; n.renderOrder = nr; return n; };
    // Wo gar nichts gezeichnet wurde, steht sonst das Zimmer ungedämpft: erst ein heller Grund ganz hinten, dann das Blatt, das abschwächt
    this.grund = blatt({ depthTest: true }, '1.', 'void main(){gl_FragColor=vec4(.8,.82,.84,1.);}', {}, FRUEH / 2 - 1);
    this.blatt = blatt({ blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor }, '0.', 'uniform float bild,deckt;void main(){gl_FragColor=vec4(vec3(bild),deckt);}', { bild: { value: 1 }, deckt: { value: 1 } }, FRUEH / 2);
    this.fern = this.blatt.clone(); this.fern.visible = false; // dasselbe Blatt noch einmal, für den Himmel einer Landschaft (himmel in js/gross….js)
    this.g = new THREE.Group(); this.g.add(this.grund, this.blatt, this.fern); this.teile(); this.setze();
  }
  // ------------------------------------------------------------ Was gehört zur Hülle?
  frueh(o) { this.merk.push([o, o.renderOrder, o.visible]); if (o.material?.transparent) o.visible = false; else o.renderOrder += FRUEH; } // Glas und Ähnliches käme erst nach dem Blatt und bliebe stehen
  teile() {
    const { welt } = this.V.app, K = new THREE.Box3(), flach = (r, b) => b.max.x < r.x0 + .12 || b.min.x > r.x1 - .12 || b.max.z < r.z0 + .12 || b.min.z > r.z1 - .12;
    for (const n in gruppen) {
      const r = RAEUME[n]; if (!r) continue; for (const o of [...gruppen[n].children]) {
        if (o.isGroup && o.children.length) { K.setFromObject(o); const d = Math.max(r.x0 - K.min.x, K.max.x - r.x1, r.z0 - K.min.z, K.max.z - r.z1); if (d > .15 && K.max.x - K.min.x < .4) o.traverse(q => { if (q.isMesh) this.frueh(q); }); continue; } // Fensterflügel
        if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.userData.aktion) continue; const name = o.name; if (name.startsWith(n + '.')) { if (name.endsWith('.boden')) this.boeden.push(o); else this.frueh(o); continue; }
        if (IMMER.test(name)) { this.frueh(o); continue; } if (!o.visible || NIE.test(name) || !o.geometry.attributes.position) continue;
        if (!name) { if (!o.material.map && !o.material.transparent) { K.setFromObject(o); if (flach(r, K) && Math.max(K.max.x - K.min.x, K.max.z - K.min.z) > 1.5) this.frueh(o); } continue; } // die Leiste unten am Rollo
        if (o.position.lengthSq() + o.rotation.x ** 2 + o.rotation.y ** 2 + o.rotation.z ** 2 > 1e-9) continue; this.zerlege(o, r);
      }
    }
    for (const o of welt.children) if (o.name === 'Panorama' || o.name.startsWith('draussen') || o.name === 'immer') o.traverse(n => { if (n.isMesh) this.frueh(n); });
  }
  // Viele Kleinteile eines Raums stecken in einem Netz: Was an Decke und Wand hängt, kommt zur Hülle, der Rest bleibt
  zerlege(o, r) {
    const G = o.geometry, P = G.attributes.position, I = G.index, n = I ? I.count : P.count, ecke = i => I ? I.getX(i) : i, weg = [], da = [];
    for (let i = 0; i + 2 < n; i += 3) { const a = ecke(i), b = ecke(i + 1), c = ecke(i + 2), x = (P.getX(a) + P.getX(b) + P.getX(c)) / 3, y = (P.getY(a) + P.getY(b) + P.getY(c)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, w = Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z); (w < .075 || y > r.h - .1 || y > 2.2 && w > .8 ? weg : da).push(a, b, c); }
    if (!weg.length) return; if (!da.length) { this.frueh(o); return; } for (const [L, frueh] of [[weg, true], [da, false]]) { const g = new THREE.BufferGeometry(); for (const k in G.attributes) { const q = G.attributes[k], s = q.itemSize, a = new q.array.constructor(L.length * s); for (let i = 0; i < L.length; i++) for (let j = 0; j < s; j++) a[i * s + j] = q.array[L[i] * s + j]; g.setAttribute(k, new THREE.BufferAttribute(a, s, q.normalized)); } const m = new THREE.Mesh(g, o.material); m.name = o.name; m.renderOrder = o.renderOrder; o.parent.add(m); this.neu.push(m); if (frueh) this.frueh(m); }
    this.merk.push([o, o.renderOrder, o.visible]); o.visible = false;
  }
  // ------------------------------------------------------------ Einstellen: wand 0 (deckend) bis 1 (weg)
  setze(o = {}) { Object.assign(this, o); for (const b of this.boeden) b.renderOrder = this.boden ? FRUEH : 0; try { localStorage.setItem(MERKER, JSON.stringify({ wand: this.wand, boden: this.boden })); } catch { /* dann gilt es nur dieses Mal */ } }
  vorBild(raum) { // Ist der Raum verdunkelt, wird auch das eigene Zimmer dunkler. Sonst sähe man das Licht der Versuche nicht
    const k = 1 - this.wand, d = .45 * dunkelheit(raum), an = this.wand > .004, u = this.blatt.material.uniforms; this.blatt.visible = an; const G = this.V.app.grossprojektion, h = G?.offen && G.def?.himmel; this.fern.visible = an && !!h; if (h) this.fern.renderOrder = h; u.bild.value = k; u.deckt.value = k + d * (1 - k);
    // Beim Springen blendet die Brille kurz aus: bei blassen Wänden ins eigene Zimmer, sonst wie in VR ins Dunkle
    const m = this.V.gang.vorhang.material, hell = this.wand > .3; if (m.hell !== hell) { m.hell = hell; Object.assign(m, hell ? { blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor } : { blending: THREE.NormalBlending, blendSrcAlpha: null, blendDstAlpha: null }); }
  }
  weg() { for (const [o, nr, da] of this.merk.reverse()) { o.renderOrder = nr; o.visible = da; } for (const b of this.boeden) b.renderOrder = 0; for (const m of this.neu) { m.removeFromParent(); m.geometry.dispose(); } for (const n of this.g.children) { n.geometry.dispose(); n.material.dispose(); } this.g.removeFromParent(); }
}
