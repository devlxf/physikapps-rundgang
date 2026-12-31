// Im Flur steht der Lehrer als freigestellte Videoaufnahme. Durch den
// gemeinsamen Bildtakt passen Geste, Umriss und Originalton zusammen.
import * as THREE from 'three';
import { schatten } from './beweglich.js';
import { ton } from './ton.js';
import { tueren } from './bau.js';

const ABSTAND = 2.15, MASS = 1.82 / 562; // Meter pro Bildpunkt vom Scheitel bis zur Sohle
// Nach „Schau dich ruhig um“ gehen die Türen zu den vier Räumen auf, eine nach der anderen, und bleiben offen
export const RAUMTUEREN = ['A313-Flur', 'A314-Flur', 'A315-Flur', 'A316-Flur'];
// Beim freien Rundgang stehen auch die Türen zwischen den Räumen offen, dann kommt man ohne Umweg überall hin
export const ZWISCHENTUEREN = ['A313-A314', 'A314-A315', 'A315-A316'];
const LEISE = .5; // Der Gruß soll nicht lauter wirken als die Führung danach
const AB = 3.5, TAKT = .22; // Sekunden im Film: Beginn und Abstand
const satz = ['Herzlich willkommen in der Physik.', 'Schau dich ruhig um.'];
const weich = THREE.MathUtils.smoothstep;

function baueLehrer(video) {
  const gruppe = new THREE.Group();
  gruppe.name = 'Begrüßung';
  gruppe.visible = false;
  // Links im Film steht die Farbe, rechts die Deckkraft. So funktioniert
  // die Freistellung auch in Browsern ohne transparenten Videocodec.
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { film: { value: new THREE.VideoTexture(video) }, staerke: { value: 0 } },
    vertexShader: `
      varying vec2 ort;
      void main() {
        ort = vec2(uv.x * 0.5, uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 ort;
      uniform sampler2D film;
      uniform float staerke;
      void main() {
        float a = texture2D(film, ort + vec2(0.5, 0.0)).g;
        if (a < 0.02) discard;
        gl_FragColor = sRGBTransferEOTF(vec4(texture2D(film, ort).rgb, a * staerke));
        #include <colorspace_fragment>
      }`
  });
  const figur = new THREE.Mesh(new THREE.PlaneGeometry(320 * MASS, 592 * MASS), material);
  figur.position.y = (296 - 14) * MASS;
  figur.renderOrder = 3;
  const boden = schatten({ b: .96, t: .75, flaechen: [
    { u: -.23, v: -.06, b: .12, t: .21, h0: 0, h1: .08 },
    { u: .095, v: -.09, b: .11, t: .21, h0: 0, h1: .08 },
    { u: -.245, v: -.005, b: .105, t: .065, h0: 0, h1: .028 },
    { u: .095, v: -.035, b: .09, t: .065, h0: 0, h1: .028 },
    { u: -.05, v: -.12, b: .53, t: .35, h0: .52 }
  ] });
  gruppe.add(figur, boden);
  return { gruppe, material, boden };
}

export function richteBegruessungEin(app) {
  const video = document.createElement('video'), text = document.getElementById('gruss');
  video.playsInline = true;
  video.preload = 'auto';
  video.src = 'assets/video/begruessung.mp4';
  const { gruppe, material, boden } = baueLehrer(video);
  app.gruppen.FLUR.add(gruppe);
  const st = app.steuerung, kamera = app.kamera;
  let aktiv = false, pause = false, stumm = false, seit = 0, letzterStand = 0, weg = 0, x, z;

  // Die nächste Tür zuerst. Was der Escape-Room gesperrt hat, bleibt zu
  function oeffne(n = 4) {
    const weit = t => { const m = t.blatt.position; return Math.hypot(m.x - x, m.z - z); };
    for (const t of tueren.filter(t => RAUMTUEREN.includes(t.id)).sort((a, b) => weit(a) - weit(b)).slice(0, n)) if (!t.sperre) t.soll = 1;
  }

  function beende() {
    if (!aktiv) return;
    aktiv = gruppe.visible = false;
    oeffne();
    document.removeEventListener('visibilitychange', pruefePause);
    video.pause();
    gruppe.removeFromParent();
    for (const teil of gruppe.children) {
      teil.geometry.dispose();
      teil.material.map?.dispose();
      teil.material.dispose();
    }
    material.uniforms.film.value.dispose();
    kamera.clearViewOffset();
    document.body.classList.remove('begruesst');
    text.textContent = '';
    app.unruhe();
  }

  const stelleTon = () => { video.volume = ton.laut * LEISE; video.muted = stumm || !ton.sprache; };
  ton.beiWechsel.push(() => { if (ton.sprache && video.muted) stumm = false; stelleTon(); });

  async function spiele() {
    try {
      stelleTon();
      await video.play();
    } catch (fehler) {
      if (!aktiv || fehler.name === 'AbortError') return;
      // Beim Direktlink #/tour fehlt der Klick für die Tonfreigabe.
      if (fehler.name === 'NotAllowedError' && !video.muted) {
        stumm = true;
        return spiele();
      }
      beende();
      app.melde(satz.join(' '), 4200);
    }
  }

  function starte() {
    if (aktiv || !gruppe.parent || st.raum !== 'FLUR') return;
    x = st.x; z = st.z;
    gruppe.position.set(x - ABSTAND * Math.sin(st.gier), 0, z - ABSTAND * Math.cos(st.gier));
    gruppe.rotation.y = st.gier;
    aktiv = true;
    pause = stumm = false;
    seit = performance.now();
    document.body.classList.add('begruesst');
    document.addEventListener('visibilitychange', pruefePause);
    spiele();
  }

  function pruefePause() {
    const halt = document.hidden || (app.tour.laeuft ? app.tour.stand.pause : !st.aktiv || st.pause && st.jeGefangen);
    if (Boolean(halt) === pause) return;
    pause = Boolean(halt);
    if (pause) video.pause();
    else { seit = performance.now(); spiele(); }
  }

  function schritt() {
    if (!aktiv) return false;
    if (video.ended || st.raum !== 'FLUR') { beende(); return true; }
    pruefePause();
    if (pause) return false;
    const t = video.currentTime;
    if (t !== letzterStand) { letzterStand = t; seit = performance.now(); }
    else if (performance.now() - seit > 3000) { beende(); app.melde(satz.join(' '), 4200); return true; }
    if (video.readyState < 2) return true;
    if (t > AB) oeffne(Math.ceil((t - AB) / TAKT));
    // Bildausschnitt bis zu den Füßen verschieben, ohne die Blickrichtung
    // der Steuerung zu verändern. Beim Losgehen Platz machen, den Satz
    // im Flur aber noch zu Ende sprechen lassen.
    weg = Math.max(weg, Math.hypot(st.x - x, st.z - z));
    const rest = video.duration - t;
    const blick = (1 - weich(weg, .05, .95)) * weich(rest, 0, .62);
    const versatz = .78 / (2 * ABSTAND * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
    if (blick > 0) kamera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * versatz * blick, innerWidth, innerHeight);
    else if (kamera.view?.enabled) {
      kamera.clearViewOffset();
      document.body.classList.remove('begruesst');
    }
    const a = weich(t, .04, .46) * weich(rest, .46, .84) * (1 - weich(weg, .05, .66));
    gruppe.visible = a > 0;
    material.uniforms.staerke.value = boden.material.opacity = a;
    const untertitel = t < .72 || rest < .56 ? '' : satz[t < 2.65 ? 0 : 1];
    if (text.textContent !== untertitel) text.textContent = untertitel;
    return true;
  }

  app.begruessung = { starte, schritt, beende, get aktiv() { return aktiv; } };
}
