// Zusatzlicht der Physiksäle, das nicht vorberechnet sein kann: das Bild des
// Beamers und zwei Laborleuchten. Es wirkt auf alles, was es trifft – Wand,
// Tafel, Möbel, Geräte. Steht eine Tafel im Weg, liegt das Bild auf ihr und
// dahinter ist Schatten. Die Werte setzen beamer.js und escape.js.
import * as THREE from 'three';
import { RAEUME, SPIEGEL } from './plan.js';

const V3 = (...a) => new THREE.Vector3(...a), V4 = (...a) => new THREE.Vector4(...a);
// Objektiv, Wand, auf die der Beamer zeigt, Bildmitte und Blickrichtung des Betrachters (s = 1: x wächst nach rechts)
const ORT = { A314: { l: [3.66, 2.35, 8.085], wand: 9.7, s: -1 }, A316: { l: [3.66, 2.35, SPIEGEL - 8.085], wand: RAEUME.A316.z0, s: 1 }, ...Object.fromEntries(['A313', 'A315'].map(n => [n, { l: [RAEUME[n].x0, 0, RAEUME[n].z0], wand: RAEUME[n].z1, s: 1, ohneBeamer: true }])) }; // A313 und A315 haben nur die Laborleuchten des Escape-Rooms
export const MITBEAMER = Object.keys(ORT).filter(n => !ORT[n].ohneBeamer);
export const BILD = { x: 3.72, y: 1.57, b: 2.2, h: 1.375 };
const leer = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); leer.needsUpdate = true;
export const strahler = Object.fromEntries(Object.entries(ORT).map(([n, o]) => [n, {
  bmBild: { value: leer }, bmOrt: { value: V4(...o.l, 0) }, bmWand: { value: o.wand }, bmFeld: { value: V4(BILD.x, BILD.y, BILD.b * o.s, BILD.h) }, bmSchein: { value: V3() },
  bmBlatt: { value: [V4(), V4()] }, bmBlattX: { value: new THREE.Vector2() },
  spOrt: { value: [V4(), V4()] }, spRichtung: { value: [V4(0, -1, 0, .9), V4(0, -1, 0, .9)] }, spPlatte: { value: V4() }, spPlatteY: { value: -1 },
}]));
export const STRAHLER = `uniform sampler2D bmBild; uniform vec4 bmOrt, bmFeld, bmBlatt[2]; uniform vec3 bmSchein; uniform vec2 bmBlattX; uniform float bmWand; uniform vec4 spOrt[2], spRichtung[2], spPlatte; uniform float spPlatteY;
float gStreifen( float a, float b, float x, float w ) { return smoothstep( a - w, a + w, x ) * ( 1. - smoothstep( b - w, b + w, x ) ); }
vec3 gStrahler( vec3 p, vec3 n ) {
  vec3 e = vec3( 0. );
  if ( bmOrt.w > 0. ) {
    vec3 d = p - bmOrt.xyz; float t = ( bmWand - bmOrt.z ) / ( abs( d.z ) < 1e-3 ? 1e-3 : d.z ); vec3 q = bmOrt.xyz + d * t; vec2 u = vec2( ( q.x - bmFeld.x ) / bmFeld.z + .5, ( q.y - bmFeld.y ) / bmFeld.w ), ux = dFdx( u ), uy = dFdy( u );
    if ( t > .9 && u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1. ) {
      float s = 1.; vec3 l = normalize( d );
      for ( int i = 0; i < 2; i ++ ) { float k = ( bmBlatt[ i ].z - bmOrt.z ) / d.z; if ( k > 0. && k < .985 ) { vec3 b = bmOrt.xyz + d * k; s *= 1. - gStreifen( bmBlattX.x, bmBlattX.y, b.x, .003 ) * gStreifen( bmBlatt[ i ].x, bmBlatt[ i ].y, b.y, .003 ); } }
      e += textureGrad( bmBild, u, ux, uy ).rgb * bmOrt.w * s * min( t * t, 9. ) * max( 0., - dot( n, l ) ) / max( abs( l.z ), .3 );
    }
    vec3 a = vec3( bmFeld.x, bmFeld.y + bmFeld.w * .5, bmWand ) - p; float r = dot( a, a ); a /= sqrt( r );
    e += bmSchein * max( 0., .25 + .75 * dot( n, a ) ) * max( 0., a.z * sign( bmWand - bmOrt.z ) ) / ( r + .8 );
  }
  for ( int i = 0; i < 2; i ++ ) if ( spOrt[ i ].w > 0. ) {
    vec3 l = spOrt[ i ].xyz - p; float r = dot( l, l ), s = 1.; l /= sqrt( r ); float c = - dot( l, spRichtung[ i ].xyz );
    if ( p.y < spPlatteY - .012 ) { vec3 b = p + l * ( spPlatteY - p.y ) / max( l.y, .05 ); s = 1. - gStreifen( spPlatte.x, spPlatte.y, b.x, .02 ) * gStreifen( spPlatte.z, spPlatte.w, b.z, .02 ); }
    e += vec3( 1., .93, .8 ) * spOrt[ i ].w * s * ( .02 + .98 * smoothstep( spRichtung[ i ].w, spRichtung[ i ].w + .09, c ) ) * max( 0., dot( n, l ) ) / ( r + .06 );
  }
  return e;
}`;
