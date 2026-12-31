// Kleine Eintrittspupille mit abgedunkeltem Rand. Die Zeichnung liegt im 1200er Gesichtsfeld.
export function augenfeld(platz, malen) {
  const c = platz.feld ??= document.createElement('canvas');
  c.width = c.height = 1280;
  const g = c.getContext('2d');
  g.translate(640,640);
  for(const [r,f] of [[628,'#202328'],[622,'#42464a'],[618,'#131517'],[604,'#06080b']]){
    g.fillStyle=f;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill();
  }
  g.clip();
  g.save();
  if (platz.zoom > 1) {
    g.translate(platz.panX,platz.panY);
    g.scale(platz.zoom,platz.zoom);
  }
  malen(g);g.restore();
  const rand=g.createRadialGradient(0,0,500,0,0,604);
  rand.addColorStop(0,'#0000');rand.addColorStop(1,'#000b');
  g.fillStyle=rand;g.fillRect(-604,-604,1208,1208);
}

// Koordinaten im runden Gesichtsfeld, unabhängig von Hoch- oder Querformat.
// Beim Zoomen bleibt die gewählte Spektrallinie unter dem Finger bzw. Mauszeiger.
export function bedieneOkular(c, p, absetzen) {
  const finger = new Map();
  let bewegt = false, start;
  c.style.touchAction = 'none';
  c.style.cursor = 'grab';
  c.title = 'Ziehen zum Zielen oder Verschieben · Mausrad oder zwei Finger zum Zoomen · Klick zum Absetzen';
  const punkt = e => {
    const r = c.getBoundingClientRect(), k = 1280 / Math.min(r.width,r.height);
    return [(e.clientX-r.left-r.width/2)*k,(e.clientY-r.top-r.height/2)*k];
  };
  function mitte() {
    const [a,b] = finger.values();
    return b ? [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])] : a;
  }
  c.onwheel = e => {
    e.preventDefault();
    p.vergroessere(p.zoom*Math.exp(-Math.max(-240,Math.min(240,e.deltaY*(e.deltaMode?16:1)))*.002),punkt(e));
  };
  c.onpointerdown = e => {
    c.setPointerCapture?.(e.pointerId);
    if (!finger.size) { bewegt=false; start=punkt(e); } else bewegt=true;
    finger.set(e.pointerId,punkt(e));
  };
  c.onpointermove = e => {
    if (!finger.has(e.pointerId)) return;
    const a=mitte(), q=punkt(e);
    if (!bewegt && Math.hypot(start[0]-q[0],start[1]-q[1])<7) return;
    bewegt=true; finger.set(e.pointerId,q);
    const b=mitte();
    if (finger.size===1 && p.zoom===1) p.ziel=Math.max(-8,Math.min(8,p.ziel+(b[0]-a[0])/90));
    else p.vergroessere(p.zoom*(a[2]>5?b[2]/a[2]:1),a,b);
  };
  c.onpointerup = c.onpointercancel = c.onlostpointercapture = e => finger.delete(e.pointerId);
  c.onclick = e => { if (!bewegt || !e.detail) absetzen(); };
}
