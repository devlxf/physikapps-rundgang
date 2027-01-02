// Was die Hände tun: Lage, Zielstrahl, Tasten und Daumenstick der beiden Controller oder, ohne Controller, die bloßen Hände.
import * as THREE from 'three';

const ST = .6, klemm = (x, a, b) => Math.min(b, Math.max(a, x));
const FINGER = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
export const KNOCHEN = [...FINGER.flatMap(f => { const g = f === 'thumb' ? ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'] : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip']; return g.map((n, i) => [`${f}-${n}`, i ? `${f}-${g[i - 1]}` : 'wrist']); })];
export class Hand {
  constructor(seite) { Object.assign(this, { seite, da: false, bloss: false, o: new THREE.Vector3(), d: new THREE.Vector3(0, 0, -1), q: new THREE.Quaternion(), p: new THREE.Vector3(), spitze: new THREE.Vector3(), gelenke: new Map(), druck: false, neu: false, los: false, greift: false, greiftNeu: false, greiftLos: false, stick: { x: 0, y: 0 }, menue: false, zwickt: false, zug: null, quelle: null, frisch: true }); this.strahl = new THREE.Ray(this.o, this.d); }
  stoss(stark = .3, ms = 18) { try { this.quelle?.gamepad?.hapticActuators?.[0]?.pulse?.(stark, ms)?.catch?.(() => {}); } catch { /* ohne Vibration */ } }
  // Nach einem Sprung: gleiche Hand, neuer Ort. Tasten und Glättung bleiben
  setzeUm(frame, raum) { const S = this.quelle; if (!S || !this.da) return; const z = frame.getPose(S.targetRaySpace, raum), g = S.gripSpace && frame.getPose(S.gripSpace, raum); if (z) { const { position: p, orientation: q } = z.transform; this.o.set(p.x, p.y, p.z); this.q.set(q.x, q.y, q.z, q.w); this.d.set(0, 0, -1).applyQuaternion(this.q); } if (g) { const { position: p, orientation: q } = g.transform; this.p.set(p.x, p.y, p.z); this.griffQ.set(q.x, q.y, q.z, q.w); } if (this.bloss) { for (const [n, s] of S.hand) { const j = frame.getJointPose?.(s, raum), e = this.gelenke.get(n); if (j && e) e.p.set(j.transform.position.x, j.transform.position.y, j.transform.position.z); } const a = this.gelenke.get('index-finger-tip'); if (a) this.spitze.copy(a.p); } else this.spitze.copy(this.o).addScaledVector(this.d, .045); }
  lies(frame, raum) {
    const S = this.quelle, war = this.druck, griff = this.greift, menue = this.taste; this.neu = this.los = this.greiftNeu = this.greiftLos = this.menue = false; if (!S) { this.da = this.druck = this.greift = false; this.los = war; this.greiftLos = griff; return; }
    const z = S.targetRaySpace && frame.getPose(S.targetRaySpace, raum), g = S.gripSpace && frame.getPose(S.gripSpace, raum); this.bloss = !!S.hand; this.da = !!z;
    if (z) { const { position: p, orientation: q } = z.transform; ZP.set(p.x, p.y, p.z); ZQ.set(q.x, q.y, q.z, q.w); const weich = this.bloss && !this.frisch ? .35 : 1; this.o.lerp(ZP, weich); this.q.slerp(ZQ, weich); this.d.set(0, 0, -1).applyQuaternion(this.q); this.frisch = false; } else this.frisch = true;
    if (g) { const { position: p, orientation: q } = g.transform; this.p.set(p.x, p.y, p.z); this.griffQ = (this.griffQ || new THREE.Quaternion()).set(q.x, q.y, q.z, q.w); } else if (z) { this.p.copy(this.o); (this.griffQ ||= new THREE.Quaternion()).copy(this.q); }
    if (this.bloss) {
      for (const [n, s] of S.hand) { const j = frame.getJointPose?.(s, raum); let e = this.gelenke.get(n); if (!e) this.gelenke.set(n, e = { p: new THREE.Vector3(), r: .008, da: false }); e.da = !!j; if (j) { e.p.set(j.transform.position.x, j.transform.position.y, j.transform.position.z); e.r = j.radius || .008; } }
      const a = this.gelenke.get('index-finger-tip'), t = this.gelenke.get('thumb-tip'); if (a?.da) this.spitze.copy(a.p); this.druck = this.zwickt; if (a?.da && t?.da) { const w = a.p.distanceTo(t.p); this.weite = w; if (w > .045) this.druck = this.zwickt = false; this.zwickort = (this.zwickort || new THREE.Vector3()).addVectors(a.p, t.p).multiplyScalar(.5); } this.greift = false; this.stick.x = this.stick.y = 0;
    } else {
      const G = S.gamepad, b = G?.buttons || [], A = G?.axes || []; this.gelenke.clear(); this.druck = b[0] ? b[0].pressed || b[0].value > ST : this.zwickt; this.greift = b[1] ? b[1].pressed || b[1].value > ST : false; const i = A.length > 2 ? 2 : 0, tot = w => Math.abs(w) < .18 ? 0 : (w - Math.sign(w) * .18) / .82; this.stick.x = klemm(tot(A[i] || 0), -1, 1); this.stick.y = klemm(tot(A[i + 1] || 0), -1, 1); this.taste = !!(b[4]?.pressed || b[5]?.pressed); this.menue = this.taste && !menue; this.spitze.copy(this.o).addScaledVector(this.d, .045);
    }
    this.neu = this.druck && !war; this.los = !this.druck && war; this.greiftNeu = this.greift && !griff; this.greiftLos = !this.greift && griff;
  }
}
const ZP = new THREE.Vector3(), ZQ = new THREE.Quaternion();

// ---------------------------------------------------------------- So sehen sie aus
const matt = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, ...o });
function schattiert(farbe) { // ohne Lampen: heller, wo die Fläche nach oben oder zum Betrachter zeigt
  return new THREE.ShaderMaterial({ transparent: true, uniforms: { ton: { value: new THREE.Color(farbe) } }, vertexShader: 'varying vec3 n, b; void main() { vec4 p = vec4(position, 1.); vec3 q = normal;\n#ifdef USE_INSTANCING\np = instanceMatrix * p; q = mat3(instanceMatrix) * q;\n#endif\nn = normalize(mat3(modelMatrix) * q); vec4 w = modelMatrix * p; b = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'uniform vec3 ton; varying vec3 n, b; void main() { float h = .58 + .26 * n.y + .3 * max(0., dot(normalize(n), normalize(b))); gl_FragColor = vec4(ton * h, 1.); gl_FragColor = linearToOutputTexel(gl_FragColor); }' });
}
function controller(seite) {
  const g = new THREE.Group(), s = seite === 'left' ? 1 : -1, dunkel = schattiert('#39415c'), hell = schattiert('#cfd6de'), dazu = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz); g.add(n); return n; };
  dazu(new THREE.CapsuleGeometry(.0165, .07, 6, 18), hell, 0, -.028, .045, -.95); dazu(new THREE.SphereGeometry(.0285, 24, 16), hell, 0, 0, 0).scale.set(1, .62, 1.12); dazu(new THREE.CylinderGeometry(.0215, .0235, .006, 28), dunkel, 0, .0155, -.002, .12);
  g.stock = dazu(new THREE.CylinderGeometry(.0075, .006, .011, 18), hell, -.006 * s, .024, -.008); for (const [x, z] of [[.0105 * s, .0005], [.0045 * s, .0115]]) dazu(new THREE.CylinderGeometry(.0042, .0042, .004, 16), matt('#56b7e0'), x, .0195, z); g.ausloeser = dazu(new THREE.BoxGeometry(.016, .014, .02), dunkel, 0, -.011, -.027, .35); g.greifer = dazu(new THREE.BoxGeometry(.008, .024, .016), dunkel, .0145 * -s, -.021, .018, -.95); return g;
}
export class Haende { // Modelle, Zielstrahl und Leuchtpunkt
  constructor() {
    this.g = new THREE.Group(); this.g.name = 'VR-Hände'; this.seiten = {}; const kugel = new THREE.SphereGeometry(1, 12, 8), rohr = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
    for (const s of ['left', 'right']) {
      const c = controller(s), haut = schattiert('#b9c9dc'), k = new THREE.InstancedMesh(kugel, haut, 27), r = new THREE.InstancedMesh(rohr, haut, 30), strahl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ton: { value: new THREE.Color('#56b7e0') }, a: { value: .7 } }, vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform vec3 ton; uniform float a; void main() { float s = 1. - abs(q.x - .5) * 2.; gl_FragColor = vec4(ton, a * s * smoothstep(0., .08, q.y) * (1. - .75 * q.y)); gl_FragColor = linearToOutputTexel(gl_FragColor); }', side: THREE.DoubleSide })), punkt = new THREE.Mesh(new THREE.RingGeometry(0, 1, 28), matt('#ffffff', { transparent: true, depthTest: false, depthWrite: false }));
      for (const m of [k, r]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); } strahl.frustumCulled = punkt.frustumCulled = false; strahl.renderOrder = 1990; punkt.renderOrder = 2000; k.renderOrder = r.renderOrder = 1985; c.traverse(n => { n.renderOrder = 1985; n.frustumCulled = false; }); /* nach den Tafeln */ for (const m of [c, k, r, strahl, punkt]) { m.visible = false; this.g.add(m); } this.seiten[s] = { c, k, r, strahl, punkt };
    }
  }
  zeige(H, auge, ziel, aktiv) { // ziel: { p, n } Punkt, an dem der Strahl endet, oder nichts
    const S = this.seiten[H.seite]; S.c.visible = H.da && !H.bloss; S.k.visible = S.r.visible = H.da && H.bloss; S.strahl.visible = S.punkt.visible = false; if (!H.da) return;
    if (!H.bloss) { S.c.position.copy(H.o); S.c.quaternion.copy(H.q); S.c.stock.rotation.set(H.stick.y * .35, 0, -H.stick.x * .35); S.c.ausloeser.rotation.x = H.druck ? .62 : .35; } else this.finger(H, S);
    if (H.ohneStrahl) return; const l = ziel ? ziel.p.distanceTo(H.o) : .55, a = H.bloss ? .03 : .05, von = A.copy(H.o).addScaledVector(H.d, a), bis = B.copy(H.o).addScaledVector(H.d, Math.max(a + .02, l)); S.strahl.visible = true; S.strahl.material.uniforms.a.value = aktiv ? (ziel ? .95 : .4) : .16; S.strahl.position.copy(von); C.subVectors(bis, von); const L = C.length(); C.normalize(); E.subVectors(auge, von); F.crossVectors(C, E).normalize(); E.crossVectors(F, C); M.makeBasis(F, C, E); S.strahl.quaternion.setFromRotationMatrix(M); S.strahl.scale.set(aktiv ? .007 : .004, L, 1);
    if (ziel && aktiv) { S.punkt.visible = true; S.punkt.position.copy(ziel.p); if (ziel.n) S.punkt.quaternion.copy(ziel.n); else S.punkt.lookAt(auge); const r = .0052 * Math.max(.55, ziel.p.distanceTo(auge)) * (H.druck ? .65 : 1); S.punkt.scale.set(r, r, r); S.punkt.material.color.set(ziel.ton || '#ffffff'); }
  }
  finger(H, S) {
    let i = 0, j = 0; for (const [n, e] of H.gelenke) { if (!e.da || i > 26) continue; const r = Math.max(.0055, e.r) * (n === 'wrist' ? 1.1 : 1); M.makeScale(r, r, r).setPosition(e.p); S.k.setMatrixAt(i++, M); } S.k.count = i; S.k.instanceMatrix.needsUpdate = true;
    const rohr = (a, b, d) => { if (!a?.da || !b?.da || j > 29) return; C.subVectors(b.p, a.p); const l = C.length(); if (l < 1e-4) return; Q.setFromUnitVectors(HOCH, C.multiplyScalar(1 / l)); const r = d ?? Math.max(.005, Math.min(a.r, b.r)); M.compose(A.addVectors(a.p, b.p).multiplyScalar(.5), Q, B.set(r, l, r)); S.r.setMatrixAt(j++, M); }; const G = n => H.gelenke.get(n); for (const [a, b] of KNOCHEN) rohr(G(b), G(a)); for (const [a, b] of [['index', 'middle'], ['middle', 'ring'], ['ring', 'pinky']]) rohr(G(`${a}-finger-phalanx-proximal`), G(`${b}-finger-phalanx-proximal`), .0095); rohr(G('thumb-phalanx-proximal'), G('index-finger-metacarpal'), .011); rohr(G('wrist'), G('middle-finger-phalanx-proximal'), .019); S.r.count = j; S.r.instanceMatrix.needsUpdate = true;
  }
  weg() { this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.g.removeFromParent(); }
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), E = new THREE.Vector3(), F = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), HOCH = new THREE.Vector3(0, 1, 0);
