// Eine VR-Brille zum Testen ohne Brille: ersetzt navigator.xr durch eine Nachbildung mit zwei Augen, zwei Controllern und zwei Händen.
// Wird vor allen anderen Skripten geladen (werkzeuge/pruefe_vr_browser.mjs), im Rundgang selbst kommt sie nicht vor. Danach steuert window.vrProbe:
//   kopf.p = [x, y, z]; kopf.gier, kopf.neig (Bogenmaß)   Lage des Kopfes im Zimmer der Brille, Boden bei y = 0
//   hand.right.p, .gier, .neig, .roll                     Lage der Controller, hand.right.q geht vor
//   taste('right', 0, true)  0 Auslöser, 1 Greiftaste, 3 Stick, 4 A oder X, 5 B oder Y
//   stick('right', x, y)     haende(true) schaltet auf bloße Hände um, zwicke('right', true) führt Daumen und Zeigefinger zusammen
//   bild()                   beide Augen nebeneinander als JPEG (data:-Adresse)
(() => {
  const AUGEN = { b: 840, h: 880, abstand: .063, winkel: { left: [50, 45], right: [45, 50], oben: 43, unten: 48 } }, RAD = Math.PI / 180;
  // ------------------------------------------------------------ Matrizen, spaltenweise wie in WebGL
  const mal = (a, b) => { const r = new Float32Array(16); for (let s = 0; s < 4; s++) for (let z = 0; z < 4; z++) { let w = 0; for (let k = 0; k < 4; k++) w += a[k * 4 + z] * b[s * 4 + k]; r[s * 4 + z] = w; } return r; };
  const aus = (p, q) => { const [x, y, z, w] = q; return new Float32Array([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, p[0], p[1], p[2], 1]); };
  const kehre = m => { const r = new Float32Array([m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1]); for (let i = 0; i < 3; i++) r[12 + i] = -(r[i] * m[12] + r[4 + i] * m[13] + r[8 + i] * m[14]); return r; };
  const quat = m => { const t = m[0] + m[5] + m[10]; let x, y, z, w; if (t > 0) { const s = Math.sqrt(t + 1) * 2; w = s / 4; x = (m[6] - m[9]) / s; y = (m[8] - m[2]) / s; z = (m[1] - m[4]) / s; } else if (m[0] > m[5] && m[0] > m[10]) { const s = Math.sqrt(1 + m[0] - m[5] - m[10]) * 2; w = (m[6] - m[9]) / s; x = s / 4; y = (m[4] + m[1]) / s; z = (m[8] + m[2]) / s; } else if (m[5] > m[10]) { const s = Math.sqrt(1 + m[5] - m[0] - m[10]) * 2; w = (m[8] - m[2]) / s; x = (m[4] + m[1]) / s; y = s / 4; z = (m[9] + m[6]) / s; } else { const s = Math.sqrt(1 + m[10] - m[0] - m[5]) * 2; w = (m[1] - m[4]) / s; x = (m[8] + m[2]) / s; y = (m[9] + m[6]) / s; z = s / 4; } return [x, y, z, w]; };
  const qmal = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const ausWinkel = (g = 0, n = 0, r = 0) => qmal(qmal([0, Math.sin(g / 2), 0, Math.cos(g / 2)], [Math.sin(n / 2), 0, 0, Math.cos(n / 2)]), [0, 0, Math.sin(r / 2), Math.cos(r / 2)]);
  const lage = l => aus(l.p, l.q || ausWinkel(l.gier, l.neig, l.roll));
  class Verschiebung { // wie XRRigidTransform
    constructor(p = {}, o = {}) { if (p instanceof Float32Array) this.matrix = p; else { const l = Math.hypot(o.x || 0, o.y || 0, o.z || 0, o.w ?? 1) || 1; this.matrix = aus([p.x || 0, p.y || 0, p.z || 0], [(o.x || 0) / l, (o.y || 0) / l, (o.z || 0) / l, (o.w ?? 1) / l]); } const m = this.matrix, [x, y, z, w] = quat(m); this.position = { x: m[12], y: m[13], z: m[14], w: 1 }; this.orientation = { x, y, z, w }; }
    get inverse() { return new Verschiebung(kehre(this.matrix)); }
  }
  // ------------------------------------------------------------ Zustand, den die Prüfung stellt
  const neueHand = (p, seite) => ({ p, gier: 0, neig: 0, roll: 0, tasten: Array.from({ length: 7 }, () => ({ pressed: false, touched: false, value: 0 })), achsen: [0, 0, 0, 0], zwickt: false, seite, stoesse: 0 });
  const P = window.vrProbe = { kopf: { p: [0, 1.65, 0], gier: 0, neig: 0, roll: 0 }, hand: { left: neueHand([-.22, 1.1, -.35], 'left'), right: neueHand([.22, 1.1, -.35], 'right') }, augen: AUGEN, sitzung: null, mitHaenden: false, bilder: 0, dauer: [], lage, ausWinkel, kehre, mal, quat };
  class Raum extends EventTarget { constructor(m, art) { super(); this.m = m; this.art = art; } getOffsetReferenceSpace(t) { return new Raum(mal(this.m, t.matrix), this.art); } }
  class Stelle { constructor(f) { this.f = f; } } // Zielstrahl, Griff oder Gelenk
  const inRaum = (m, raum) => new Verschiebung(mal(kehre(raum.m), m));
  // Gelenke einer entspannten Hand im System des Griffs: Handfläche nach innen, Finger nach −z
  const GELENKE = ['wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip', ...['index', 'middle', 'ring', 'pinky'].flatMap(f => ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(t => `${f}-finger-${t}`))];
  const gelenkort = (H, n) => {
    const s = H.seite === 'left' ? 1 : -1, z = H.zwickt; if (n === 'wrist') return [0, 0, .09]; const d = { thumb: z ? [[.02, -.01, .06], [.035, -.02, .02], [.035, -.028, -.02], [.022, -.03, -.052]] : [[.02, -.01, .06], [.04, -.015, .025], [.055, -.018, -.005], [.065, -.02, -.03]] };
    if (n.startsWith('thumb')) { const q = d.thumb[['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'].indexOf(n)]; return [q[0] * s, q[1], q[2]]; }
    const i = ['index', 'middle', 'ring', 'pinky'].findIndex(f => n.startsWith(f)), x = (.024 - i * .018) * s, k = ['metacarpal', 'proximal', 'intermediate', 'distal', 'tip'].findIndex(t => n.endsWith(t)), lang = [1, 1.08, 1, .8][i];
    if (!i && z) return [[x, 0, .05], [x, .005, -.005], [x, -.005, -.04], [x, -.018, -.055], [x * .9, -.03, -.058]][k]; const faust = H.faust ? 1 : .15; return [x, k < 2 ? 0 : -.012 * (k - 1) * (1 + 3 * faust), [.05, -.01, -.045, -.068, -.088][k] * lang * (k < 2 ? 1 : 1 - .7 * (faust - .15))];
  };
  const quelle = seite => { const H = P.hand[seite]; const q = { handedness: seite, targetRayMode: 'tracked-pointer', profiles: P.mitHaenden ? ['generic-hand-select', 'generic-hand'] : ['meta-quest-touch-plus', 'oculus-touch-v3', 'generic-trigger-squeeze-thumbstick'], targetRaySpace: new Stelle(() => lage(H)), gripSpace: new Stelle(() => lage(H)), gamepad: P.mitHaenden ? { mapping: '', buttons: [], axes: [] } : { mapping: 'xr-standard', buttons: H.tasten, axes: H.achsen, hapticActuators: [{ pulse: async () => { H.stoesse++; return true; } }] } }; if (P.mitHaenden) { const M = new Map(GELENKE.map(n => [n, Object.assign(new Stelle(() => mal(lage(H), aus(gelenkort(H, n), [0, 0, 0, 1]))), { jointName: n })])); q.hand = M; } return q; };
  // ------------------------------------------------------------ Sitzung
  class Ereignis extends Event { constructor(art, d = {}) { super(art); Object.assign(this, d); } }
  class Sitzung extends EventTarget {
    constructor(o) { super(); this.renderState = { depthNear: .1, depthFar: 1000, baseLayer: null }; this.visibilityState = 'visible'; this.environmentBlendMode = 'opaque'; this.enabledFeatures = ['viewer', 'local', ...(o.requiredFeatures || []), ...(o.optionalFeatures || [])].filter(f => f !== 'layers'); this.inputSources = []; this.supportedFrameRates = new Float32Array([72, 80, 90, 120]); this.frameRate = P.takt ?? 60; P.teil = 1; this.warte = new Map(); this.nr = 1; this.zu = false; const bild = window.requestAnimationFrame.bind(window), lauf = t => { if (this.zu) return; bild(lauf); this.bild(t); }; bild(lauf); setTimeout(() => this.stelleQuellen(), 50); }
    stelleQuellen() { const alt = this.inputSources, neu = ['left', 'right'].map(quelle); this.inputSources = neu; this.dispatchEvent(new Ereignis('inputsourceschange', { added: neu, removed: alt, session: this })); }
    updateRenderState(s) { Object.assign(this.renderState, s); } async updateTargetFrameRate() { this.frameRate = P.takt ?? 60; /* der Bildschirm gibt den Takt vor */ } requestAnimationFrame(f) { this.warte.set(this.nr, f); return this.nr++; } cancelAnimationFrame(n) { this.warte.delete(n); }
    async requestReferenceSpace(art) { return new Raum(aus([0, 0, 0], [0, 0, 0, 1]), art); }
    async end() { if (this.zu) return; this.zu = true; P.sitzung = null; this.dispatchEvent(new Ereignis('end', { session: this })); }
    bild(t) {
      const L = this.renderState.baseLayer, l = [...this.warte.values()]; this.warte.clear(); if (!l.length) return; const S = this, t0 = performance.now();
      const F = { session: S, predictedDisplayTime: t, getViewerPose(raum) { const k = lage(P.kopf), views = ['left', 'right'].map((eye, i) => { const m = mal(k, aus([(i - .5) * AUGEN.abstand, 0, 0], [0, 0, 0, 1])), n = S.renderState.depthNear, f = S.renderState.depthFar, [a, b] = AUGEN.winkel[eye].map(w => Math.tan(w * RAD) * n), o = Math.tan(AUGEN.winkel.oben * RAD) * n, u = Math.tan(AUGEN.winkel.unten * RAD) * n; return { eye, requestViewportScale: x => { P.teil = Math.max(.3, Math.min(1, x)); }, transform: inRaum(m, raum), projectionMatrix: new Float32Array([2 * n / (a + b), 0, 0, 0, 0, 2 * n / (o + u), 0, 0, (b - a) / (a + b), (o - u) / (o + u), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]) }; }); return { transform: inRaum(k, raum), views, emulatedPosition: false }; }, getPose(s, raum) { return s instanceof Stelle ? { transform: inRaum(s.f(), raum), emulatedPosition: false } : { transform: inRaum(s.m, raum) }; }, getJointPose(s, raum) { return { transform: inRaum(s.f(), raum), radius: s.jointName.endsWith('tip') ? .007 : s.jointName === 'wrist' ? .02 : .009 }; } };
      if (L) { const g = L.gl; g.bindFramebuffer(g.FRAMEBUFFER, L.framebuffer); g.disable(g.SCISSOR_TEST); g.colorMask(true, true, true, true); g.depthMask(true); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); }
      for (const f of l) f(t, F); P.bilder++; P.dauer.push(performance.now() - t0); if (P.dauer.length > 400) P.dauer.shift(); if (P.wunsch) { const w = P.wunsch; P.wunsch = null; w(L.lies()); }
    }
    melde(art, seite) { const q = this.inputSources.find(q => q.handedness === seite); if (q) this.dispatchEvent(new Ereignis(art, { inputSource: q, frame: { session: this, getPose: () => null, getJointPose: () => null }, session: this })); }
  }
  class Ebene { // wie XRWebGLLayer: beide Augen nebeneinander in einem Bildspeicher
    constructor(s, g, o = {}) { const k = P.massstab ?? 1; this.gl = g; this.framebufferWidth = Math.round(2 * AUGEN.b * k); this.framebufferHeight = Math.round(AUGEN.h * k); this.faktor = o.framebufferScaleFactor; const altF = g.getParameter(g.FRAMEBUFFER_BINDING), altT = g.getParameter(g.TEXTURE_BINDING_2D), altR = g.getParameter(g.RENDERBUFFER_BINDING), b = this.framebufferWidth, h = this.framebufferHeight; this.farbe = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.farbe); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, b, h); const d = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH24_STENCIL8, b, h); this.framebuffer = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.framebuffer); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.farbe, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_STENCIL_ATTACHMENT, g.RENDERBUFFER, d); g.bindFramebuffer(g.FRAMEBUFFER, altF); g.bindTexture(g.TEXTURE_2D, altT); g.bindRenderbuffer(g.RENDERBUFFER, altR); this.ignoreDepthValues = false; this.fixedFoveation = 0; this.antialias = false; }
    getViewport(v) { const b = this.framebufferWidth / 2; const t = P.teil ?? 1; return { x: v.eye === 'left' ? 0 : b, y: 0, width: Math.round(b * t), height: Math.round(this.framebufferHeight * t) }; }
    lies() { const g = this.gl, b = this.framebufferWidth, h = this.framebufferHeight, d = new Uint8Array(b * h * 4), alt = g.getParameter(g.FRAMEBUFFER_BINDING); g.bindFramebuffer(g.FRAMEBUFFER, this.framebuffer); g.readPixels(0, 0, b, h, g.RGBA, g.UNSIGNED_BYTE, d); g.bindFramebuffer(g.FRAMEBUFFER, alt); const c = document.createElement('canvas'); c.width = b; c.height = h; const k = c.getContext('2d'), i = k.createImageData(b, h); for (let y = 0; y < h; y++) i.data.set(d.subarray((h - 1 - y) * b * 4, (h - y) * b * 4), y * b * 4); for (let n = 3; n < i.data.length; n += 4) i.data[n] = 255; k.putImageData(i, 0, 0); return c; }
  }
  Object.defineProperty(navigator, 'xr', { configurable: true, value: Object.assign(new EventTarget(), { isSessionSupported: async a => a === 'immersive-vr', requestSession: async (a, o) => P.sitzung = new Sitzung(o || {}) }) });
  window.XRRigidTransform = Verschiebung; window.XRWebGLLayer = Ebene; delete window.XRWebGLBinding; window.XRWebGLBinding = undefined;
  for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (K) K.prototype.makeXRCompatible = async () => {};
  // ------------------------------------------------------------ Bedienen
  Object.assign(P, {
    taste(seite, n, an, wert = +an) { const H = P.hand[seite], t = H.tasten[n], war = t.pressed; Object.assign(t, { pressed: !!an, touched: !!an, value: wert }); if (war !== !!an && n < 2) { const a = n ? 'squeeze' : 'select'; P.sitzung?.melde(a + (an ? 'start' : 'end'), seite); if (!an) P.sitzung?.melde(a, seite); } },
    stick(seite, x, y) { P.hand[seite].achsen[2] = x; P.hand[seite].achsen[3] = y; },
    haende(an) { P.mitHaenden = an; P.sitzung?.stelleQuellen(); }, zwicke(seite, an) { P.hand[seite].zwickt = an; P.sitzung?.melde(an ? 'selectstart' : 'selectend', seite); if (!an) P.sitzung?.melde('select', seite); },
    bild: async (q = .85) => { const c = await new Promise(ok => { P.wunsch = ok; }); return c.toDataURL('image/jpeg', q); },
    naechstes: (n = 1) => new Promise(ok => { const z = P.bilder + n, w = () => P.bilder >= z ? ok() : setTimeout(w, 4); w(); }),
  });
})();
