// Physik der Drehscheibe: Ein Gummistopfen bleibt liegen, solange die Haftreibung
// die Zentripetalkraft aufbringt: m·ω²·r ≤ µ·m·g. Darüber rutscht er, die
// Gleitreibung ist kleiner, und er verlässt die Scheibe. Die Masse kürzt sich weg.
// Ohne three.js, damit werkzeuge/pruefe_drehscheibe.mjs dasselbe rechnen kann.
export const DS = {
  radien: [.048, .096, .152], R: .2,  // Stopfen von innen nach außen, Scheibenrand (Foto 120535)
  haft: .6, gleit: .45, g: 9.81,      // Gummi auf lackiertem Holz, angenommen
  uMax: 12, stufe: .5, proVolt: 12.5, // Netzgerät; Umdrehungen je Minute und Volt
  traege: 1.6,                        // Zeitkonstante beim Anlaufen und Auslaufen in s
};
export const umin = w => w * 30 / Math.PI, omega = n => n * Math.PI / 30, omegaBei = U => omega(U * DS.proVolt);
export const grenze = r => Math.sqrt(DS.haft * DS.g / r); // Winkelgeschwindigkeit, bei der ein Stopfen im Abstand r losrutscht
// Ein Zeitschritt auf der Scheibe, von außen gesehen. s: x, z ab der Achse, vx, vz.
// Gibt 'haftet' zurück, wenn der Stopfen wieder fest sitzt, und 'weg', wenn er über den Rand ist
export function gleite(s, w, dt) {
  const ux = s.vx - w * s.z, uz = s.vz + w * s.x, u = Math.hypot(ux, uz), r = Math.hypot(s.x, s.z), dv = DS.gleit * DS.g * dt; // Geschwindigkeit gegen das Holz unter ihm
  if (u <= dv && w * w * r <= DS.haft * DS.g) { s.vx = w * s.z; s.vz = -w * s.x; return 'haftet'; }
  if (u > 1e-6) { const k = Math.min(1, dv / u); s.vx -= ux * k; s.vz -= uz * k; } s.x += s.vx * dt; s.z += s.vz * dt; return Math.hypot(s.x, s.z) > DS.R ? 'weg' : 'gleitet';
}
