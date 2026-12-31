// Das Kubische Magnetmodell als Gerät: zwei Acrylplatten, vier Eckschrauben, 117 Magnetnadeln. Benutzt vom Schrank (magnetteile.js)
// und vom Versuch (magnetmodell.js)
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { seiten } from './nachbau.js';
import { NADELN } from './schrankauftraege3.js';

const { PI, abs } = Math;
export const PB = .15, PD = .003, SPALT = .0085, NY = PD + .0052;                                       // Platte, Dicke, Spalt, Höhe der Nadeln
neueMaterialien({ mmAcryl: { color: '#e9f3f5', roughness: .06, transparent: true, opacity: .26, depthWrite: false }, mmRand: { color: '#cfe3e6', roughness: .1, transparent: true, opacity: .6 }, mmNord: { color: '#d8342b', roughness: .4, metalness: .2 }, mmSued: { color: '#43484d', roughness: .35, metalness: .5 }, mmBrett: { color: '#f2f1ea', roughness: .7 }, mmHolz: { color: '#c49a63', roughness: .7 } });
// Gehäuse ohne Nadeln: Unterkante bei y = 0
export function gehaeuse(s) {
  for (const y of [PD / 2, PD * 1.5 + SPALT]) s.kasten('mmAcryl', PB, PD, PB, 0, y, 0); for (const v of seiten) for (const y of [PD / 2, PD * 1.5 + SPALT]) s.kasten('mmRand', PB, PD * .9, .0008, 0, y, v * PB / 2).kasten('mmRand', .0008, PD * .9, PB, v * PB / 2, y, 0);
  for (const x of seiten) for (const z of seiten) s.zyl('chrom', .0035, SPALT + 2 * PD + .001, x * .065, (SPALT + 2 * PD) / 2, z * .065, { n: 18 }).zyl('chrom', .0052, .0022, x * .065, SPALT + 2 * PD + .0011, z * .065, { n: 22 }).kasten('schwarz', .0074, .0004, .001, x * .065, SPALT + 2 * PD + .0024, z * .065, 0, .6); for (const [x, z] of NADELN) s.zyl('chrom', .00055, NY - PD, x, (NY + PD) / 2, z, { n: 6 });
}
// Halbe Nadel: flache Raute von der Mitte bis zur Spitze, 5,5 mm lang
export const spitze = v => { const f = new THREE.Shape(); f.moveTo(0, -.0013); f.lineTo(v * .0022, -.0013); f.lineTo(v * .0055, 0); f.lineTo(v * .0022, .0013); f.lineTo(0, .0013); f.closePath(); return new THREE.ExtrudeGeometry(f, { depth: .0007, bevelEnabled: false }).rotateX(-PI / 2); };
// Ruhelage für das Gerät im Schrank: vier Bezirke rund um die Mitte
const muster = NADELN.map(([x, z]) => abs(x) > abs(z) ? (x > 0 ? PI / 2 : -PI / 2) : (z > 0 ? PI : 0));
MODELLE.mfMagnetmodell = { baue: s => { gehaeuse(s); NADELN.forEach(([x, z], i) => { for (const [v, m] of [[1, 'mmNord'], [-1, 'mmSued']]) s.dazu(m, spitze(v), x, NY, z, 0, -muster[i]); }); }, blick: 1.2, schatten: [.35] };
