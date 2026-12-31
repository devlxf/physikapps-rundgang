// Rechenmodelle für A316, Schrank 5. Alle Längen in mm, außer den Lichtwellenlängen (nm).
const { PI, sin, cos, asin, abs, exp, hypot, sqrt } = Math;
const rad = PI / 180, sinc = x => abs(x) < 1e-8 ? 1 : sin(x) / x;
const glocke = x => exp(-x * x / 2);
export const US = { f: 41000, c: 344, lambda: 344 / 41 };

// Am Analogausgang misst man eine Spannung, keine Schallintensität.
// Empirische Richtwirkungen mit ungleichen Nebenkeulen, Größenordnung nach Lehrerheft.
export function ultraschall({ nr, winkel, alpha, pos, sender, horn, schaum, waerme, zeit, stufe }) {
  if (!stufe) return 0;
  const a = winkel * rad, l = US.lambda, k = 2 * PI / l;
  const summe = (weg, r = 1) => hypot(1 + r * cos(k * weg), r * sin(k * weg)) / (1 + r);
  let u;
  switch (nr) {
    case 1:
    case 2: {
      const breit = .3 * glocke(winkel / 56) * (.89 + .11 * cos(9 * a) + .06 * sin(4 * a));
      u = [breit, 1.02 * glocke((winkel - 1) / 8) + .12 * glocke((winkel - 22) / 12),
        1.45 * glocke((winkel - 5) / 24), 1.6 * glocke(winkel / 9)] [horn];
      if (horn) u += .045 * sin(5.2 * a) ** 2;
      break;
    }
    case 3: u = 1.16 * glocke((alpha + winkel) / 4.7) * cos(alpha * rad / 2) + .004; break;
    case 4: u = [1.57, .29, .004, .006][schaum]; break;
    case 5: {
      // Wärmekeil mit 60° Spitzenwinkel. Die offene Flamme erzeugt Schlieren.
      const ablenkung = 60 - 2 * asin(.5 * US.c / (US.c + 23 * waerme)) / rad;
      const flackern = waerme * (sin(13 * zeit) + sin(19 * zeit)) * (schaum ? .12 : 2.4);
      u = 1.48 * glocke((winkel - ablenkung - flackern) / 3.4); break;
    }
    case 6: u = .038 * summe(pos + 300 - hypot(400, 30), .86); break;
    case 7: u = .31 * summe(hypot(250 * cos(a), 250 * sin(a) + 20) - hypot(250 * cos(a), 250 * sin(a) - 20)) * glocke(winkel / 55); break;
    case 8: { // Spiegelquelle 30 mm hinter der Platte
      const x = 250 * cos(a) + 30, y = 250 * sin(a);
      u = .65 * summe(hypot(x, y + 30) - hypot(x, y - 30), .88) * glocke(winkel / 48); break;
    }
    case 9: { // Fresnel-Beugung an einer Halbebene. Integration mit der Simpson-Regel.
      const v = sin(a) * sqrt(2 * 250 * 200 / (450 * l));
      let c = 0, s = 0;
      for (let i = 0; i <= 96; i++) {
        const p = PI / 2 * (v * i / 96) ** 2, w = i === 0 || i === 96 ? 1 : i % 2 ? 4 : 2;
        c += w * cos(p); s += w * sin(p);
      }
      u = .18 * hypot(.5 - v * c / 288, .5 - v * s / 288) / sqrt(2); break;
    }
    case 10: u = .46 * summe(50 * sin(a), .96) * glocke(winkel / 44); break;
    case 11: u = .72 * abs(sinc(PI * 25 * sin(a) / l)); break;
    case 12: u = .14 * summe(2 * pos - (sender - 200), .84); break;
    case 13: u = .135 * summe(2 * (200 + pos), .46) * 250 / sender; break;
    default: throw new Error('Unbekannter WE-Versuch');
  }
  return stufe === 2 ? u / 3 : u;
}

// Breite, Mittenabstand, Anzahl. 100 Striche/cm entsprechen 0,1 mm Gitterkonstante.
export const BLENDEN = [
  [[.25, .5, 2], [.25, .75, 2], [.25, .5, 3], [.25, .5, 4]],
  [[.035, .1, 24]],
  [[.2, 0, 1], [.3, 0, 1], [.4, 0, 1]]
];
export const LASER = [532, 650];
export function beugung(x, L, nm, [b, d, N]) {
  const q = PI * x / hypot(L, x) * 1e6 / nm, p = q * d;
  const faktor = abs(sin(p)) < 1e-9 ? 1 : sin(N * p) / (N * sin(p));
  return (sinc(b * q) * faktor) ** 2;
}
// Der vergrößerte Schirmausschnitt und der 3D-Fächer verwenden dieselben Stützstellen.
// Die Maxima werden im Intensitätsprofil gesucht: Die Einzelspalthülle verschiebt
// die hellen Streifen und kann ganze Ordnungen unterdrücken.
export function beugungsprofil(span,L,nm,blende,pixel=2048){
  const I=new Float32Array(pixel+1), spitzen=[];
  for(let i=0;i<=pixel;i++)I[i]=beugung((i/pixel-.5)*span,L,nm,blende);
  for(let i=1;i<pixel;i++){
    if(I[i]<(blende[2]>4?.0001:.003) || I[i]<=I[i-1] || I[i]<I[i+1])continue;
    const u=i/pixel-.5,x=u*span;
    if(blende[2]>4){
      // Am Gitter nur die Hauptordnungen mit einem Leitstrahl kennzeichnen.
      const k=blende[1]*x/hypot(L,x)*1e6/nm;
      if(abs(k-Math.round(k))>1/blende[2])continue;
    }
    spitzen.push({u,hell:I[i]});
  }
  return {I,spitzen};
}
export function bildweite(g, f) { return g === f ? Infinity : g * f / (g - f); }
export const HG = [[404.7, .45], [435.8, .91], [491.6, .08], [546.1, 1], [577, .61], [579.1, .53]];
const LINIEN = {
  0: HG, 4: [[589,1],[589.6,.65]],
  5: [[410.2,.23],[434.05,.42],[486.1,.68],[656.3,1]],
  6: [[402.6,.18],[447.1,.57],[471.3,.3],[492.2,.27],[501.6,.56],[587.6,1],[667.8,.67]]
};
export function spektrum(nm, quelle, breite = 1) {
  if (LINIEN[quelle]) return LINIEN[quelle].reduce((s, [w, a]) => s + a * glocke((nm - w) / breite), 0);
  if (quelle === 1) { // relativer Planck-Verlauf einer 3000-K-Wendel
    const a = 1.43878e7 / 3000;
    return (700 / nm) ** 5 * Math.expm1(a / 700) / Math.expm1(a / nm);
  }
  // Modell einer weißen LED und eines fluoreszierenden Aufhellers, keine kalibrierten Stoffdaten.
  if (quelle === 2) return .86*glocke((nm-453)/10) + .58*glocke((nm-565)/52);
  if (quelle === 3) return .12*spektrum(nm,0,breite) + .67*glocke((nm-438)/22);
  throw new Error('Unbekannte Lichtquelle');
}
export function ringlicht(r, L, nm, dicke = .07, n = 1.58) {
  // 2 n d cos β und ein Phasensprung bei der äußeren Reflexion
  const weg = 2 * dicke * sqrt(n * n - (r / hypot(r, L)) ** 2);
  return sin(PI * weg * 1e6 / nm) ** 2;
}
