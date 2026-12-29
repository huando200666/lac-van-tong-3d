'use strict';
// Port of Elemental Sandbox 8c377c886ac2c68b26bc65c8f3507905818b974a
// Copyright (c) 2026 mohamedachrefelouafi. MIT, see Assets/Vendor/elemental-sandbox-LICENSE.txt.
// Noise by Ashima Arts / Stefan Gustavson. See Assets/Vendor/webgl-noise-LICENSE.txt.
// Three.js uniforms are specialized here, except the per-cast parameters in wave and paint.
// The game supplies depth testing, camera, exposure, the caster mask and a single render clock.
const ElementalMaterials = {
  noise: `
#ifndef NOISE_LIB_INCLUDED
#define NOISE_LIB_INCLUDED

vec3 mod289v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute289(vec4 x) { return mod289v4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

vec2 hash21(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash31(float p) {
  vec3 p3 = fract(vec3(p) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

/* ---- Ashima / Stefan Gustavson simplex noise ---- */
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289v3(i);
  vec4 p = permute289(permute289(permute289(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

/** snoise remapped to 0..1 */
float snoise01(vec3 p) { return snoise(p) * 0.5 + 0.5; }

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    if (i==2 && quality < 2) break;
    v += a * snoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}



/** Ridged multifractal — sharp filaments, ideal for flames and cracks. */
float ridged(vec3 p, int unusedOctaves) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    if (i>=2 && i>=quality+2) break;
    v += a * (1.0 - abs(snoise(p)));
    p *= 2.06;
    a *= 0.5;
  }
  return v;
}

mat2 rot2(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

#endif
`,

  // WardGroundMaterial.js · GROUND
  magma: `
const float uQuadSize = 11.;
const float uRadius = 5.;
const float uPlates = 1.5;
const float uRadial = 0.6;
const float uWarp = 0.4;
const float uSeam = 0.088;
const float uSeamGlow = 2.35;
const float uCrust = 0.94;
const float uRelief = 0.7;
const float uHeatFalloff = 1.1;
const float uFlow = 0.93;
const float uEmber = 0.7;
const float uEmberScale = 4.5;
const float uBoundary = 0.083;
const float uBoundaryGlow = 0.87;
const float uCore = 0.34;
const float uCoreSize = 0.3;
const float uRings = 2.;
const float uRingSpeed = 0.5;
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uGrown (wave.y*uRadius*1.27)
#define uFront (1.-smoothstep(.7,1.,wave.y))
#define uHeat (.75+wave.z*1.3)
#define uBeat (wave.z*.32)
#define uSeed (wave.w)
#define uColorCrust (vec3(.033,.018,.046))
#define uColorPlate (vec3(.17,.105,.095))
#define uColorMagma (tint)
#define uColorHot (coreTone)
#define uColorEdge (tint)
#define uLightDir (vec3(.34,.89,.31))
#define TAU 6.28318530718
vec2 voronoiCrack(vec2 p) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash21(dot(n + g, vec2(7.13, 113.17)));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        mg = g;
        id = hash11(dot(n + g, vec2(31.7, 57.1)));
      }
    }
  }
  float edge = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = hash21(dot(n + g, vec2(7.13, 113.17)));
      vec2 r = g + o - f;
      vec2 diff = r - mr;
      float dd = dot(diff, diff);
      if (dd > 1e-5) edge = min(edge, dot(0.5 * (mr + r), normalize(diff)));
    }
  }
  return vec2(edge, id);
}
vec4 material() {
  vec2 p = vec2(vUv.x - 0.5, 0.5 - vUv.y) * uQuadSize;
  float rad = length(p);
  float ang = atan(p.y, p.x);
  float aa = fwidth(rad) + 0.02;
  float outer = uRadius + uBoundary * 0.5;
  if (rad > outer + aa * 6.0) discard;
  vec2 warp = vec2(fbm3(vec3(p * 0.55, uSeed)), fbm3(vec3(p * 0.55, uSeed + 19.7))) * uWarp;
  vec2 cellA = voronoiCrack((p + warp) * uPlates);
  float spokes = floor(max(4.0, uPlates * uRadius * 1.7));
  float rings = max(2.0, uPlates * 2.4);
  vec2 cellB = voronoiCrack(vec2(ang / TAU * spokes, log(rad + 0.6) * rings));
  float crackA = 1.0 - smoothstep(0.0, uSeam, cellA.x);
  float crackB = 1.0 - smoothstep(0.0, uSeam * 1.15, cellB.x);
  float crack = max(crackA, crackB * uRadial);
  float lip = max(1.0 - smoothstep(uSeam, uSeam * 3.2, cellA.x),
  (1.0 - smoothstep(uSeam, uSeam * 3.2, cellB.x)) * uRadial);
  float grain = fbm3(vec3(p * 3.1, uSeed * 5.0)) * 0.5 + 0.5;
  float height = smoothstep(0.0, uSeam * 3.0, cellA.x) * 0.75 + grain * 0.25;
  vec2 dpx = dFdx(p);
  vec2 dpy = dFdy(p);
  float det = dpx.x * dpy.y - dpx.y * dpy.x;
  vec2 grad = vec2(0.0);
  if (abs(det) > 1e-9) {
    float hx = dFdx(height);
    float hy = dFdy(height);
    grad = vec2(hx * dpy.y - hy * dpx.y, -hx * dpy.x + hy * dpx.x) / det;
  }
  vec3 N = normalize(vec3(-grad.x * uRelief, 1.0, -grad.y * uRelief));
  float lambert = clamp(dot(N, normalize(uLightDir)), 0.0, 1.0);
  float beat = 1.0 + uBeat;
  float radial = clamp(rad / max(uRadius, 0.05), 0.0, 1.0);
  float heat = uHeat * pow(1.0 - radial, uHeatFalloff);
  float pump = 0.55 + 0.45 * (snoise(vec3(p * 1.5, uTime * uFlow + uSeed * 3.0)) * 0.5 + 0.5);
  heat *= pump * beat;
  float fleck = pow(snoise01(vec3(p * uEmberScale, uSeed * 7.0 + uTime * 0.9)), 7.0) * uEmber;
  fleck *= lip;
  float open = (1.-smoothstep(uGrown-.4,uGrown+.2,rad));
  float front = (1.-smoothstep(0.,.5,abs(rad-uGrown))) * uFront;
  float inner = max(0.01, uRadius - uBoundary * 0.5);
  float band = (1.-smoothstep(outer-aa,outer+aa,rad)) * smoothstep(inner - aa, inner + aa, rad);
  float pool = (1.-smoothstep(0.,uCoreSize*uRadius,rad)) * uCore;
  float ring = pow(0.5 + 0.5 * cos((radial * uRings - uTime * uRingSpeed) * TAU), 8.0);
  ring *= (1.-smoothstep(uRadius*.2,uRadius,rad)) * 0.35;
  vec3 crust = mix(uColorCrust, uColorPlate, cellA.y * 0.85 + grain * 0.15);
  crust *= mix(0.45, 1.25, lambert);
  crust = mix(crust, uColorCrust * 0.5, lip * 0.55);
  float meltMask = clamp(crack * 0.95 + fleck + front * 0.8, 0.0, 1.0);
  vec3 melt = mix(uColorMagma, uColorHot, clamp(heat * 0.55 + front, 0.0, 1.0));
  vec3 color = crust * (1.0 - meltMask);
  color += melt * meltMask * (heat + front * 1.6) * uSeamGlow;
  color += uColorMagma * lip * heat * 0.32;
  color += uColorEdge * (band * uBoundaryGlow + pool * beat + ring) * 0.9;
  float alpha = uCrust * (1.0 - meltMask * 0.4) + meltMask + band * 0.9 + pool * 0.5;
  alpha = clamp(alpha, 0.0, 1.0) * open * uFade * uOpacity;
  if (alpha < 0.004) discard;
  color *= uGlobalGlow;
  color = color/(1.+color*.46);
  return vec4(color, alpha);
}
`,

  // WardBarrierMaterial.js · BARRIER
  ward: `
const float uDensity = 0.39;
const float uFresnel = 1.7;
const float uFresnelGain = 1.13;
const float uRimTop = 0.043;
const float uRimBase = 0.055;
const float uRimGlow = 2.1;
const float uFlowScale = 1.09;
const float uFlowStretch = 0.34;
const float uFlowSpeed = 1.16;
const float uFlowSharp = 0.55;
const float uFlowGain = 1.35;
const float uWarp = 0.45;
const float uBands = 2.6;
const float uBandSpeed = 0.4;
const float uBandWidth = 0.14;
const float uCrest = 2.1;
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uRise (wave.y)
#define uDissolve (wave.z)
#define uBeat (.085*sin(3.*wave.x))
#define uSeed (wave.w)
#define uColorMembrane (tint)
#define uColorFlow (mix(tint,coreTone,.48))
#define uColorRim (coreTone)
#define TAU 6.28318530718
vec4 material() {
  float up = clamp(vUv.y, 0.0, 1.0);
  vec3  N = normalize(vNormalW);
  float ndv = clamp(abs(dot(N, normalize(vViewDir))), 0.0, 1.0);
  float fres = pow(1.0 - ndv, uFresnel) * uFresnelGain;
  vec3 sp = vec3(vWorld.xy * uFlowScale,
  vWorld.z * uFlowScale * uFlowStretch + uTime * uFlowSpeed + uSeed * 5.0);
  float warp = fbm3(sp * 0.55) * uWarp;
  float fil = ridged(sp + warp, 4);
  float flow = smoothstep(mix(0.48, 0.86, uFlowSharp), 1.0, fil) * uFlowGain;
  float cells = 0.;
  float band = 0.5 + 0.5 * cos((up * uBands - uTime * uBandSpeed) * TAU);
  band = pow(band, mix(16.0, 2.0, clamp(uBandWidth, 0.0, 1.0)));
  float rimTop = smoothstep(1.0 - uRimTop, 1.0, up);
  float rimBase = (1.-smoothstep(0.,uRimBase,up));
  float edge = smoothstep(1.0 - uRimTop * 0.22, 1.0, up);
  float rims = (rimTop * rimTop + rimBase * rimBase + edge * 1.4) * uRimGlow;
  rims += rimTop * uCrest * (1.0 - uRise);
  float beat = 1.0 + uBeat;
  float grain = fbm3(vec3(vWorld.xy * 1.1, vWorld.z * 0.7 + uSeed * 3.0)) * 0.5 + 0.5;
  float keep = clamp(1.0 - (up * 0.72 + grain * 0.42) / 1.14, 0.0, 1.0);
  float edgeWidth = .12;
  float kept = smoothstep(uDissolve-.018,uDissolve+.02,keep);
  vec2 dis = vec2(kept, kept*(1.-smoothstep(uDissolve,uDissolve+edgeWidth,keep)));
  float membrane = uDensity * (0.42 + flow * 0.85 + cells * 0.7 + band * 0.35) * beat;
  float light = (fres + rims * 0.55) * beat;
  float alpha = (membrane + light * 0.55) * uFade * uOpacity * dis.x;
  alpha *= smoothstep(0.0, 0.035, up);
  if (alpha < 0.004) discard;
  if (alpha < 0.004) discard;
  vec3 color = mix(uColorMembrane, uColorFlow, clamp(flow * 1.3 + cells * 0.5, 0.0, 1.0));
  color = mix(color, uColorRim, clamp(rims * 0.5 + fres * 0.45, 0.0, 1.0));
  color += uColorRim * dis.y * 1.3;
  color *= uGlow * uGlobalGlow * beat;
  return vec4(color, clamp(alpha, 0.0, 1.0));
}
`,

  // CascadeMarkMaterial.js · MARK
  mark: `
const float uQuadSize = 10.;
const float uRadius = 4.;
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uLineWidth = 0.054;
const float uLineGlow = 1.7;
const float uStarPoints = 4.;
const float uStarOuter = 1.;
const float uStarSharp = 2.25;
const float uStarSpin = 0.04;
const float uStarInnerScale = 0.62;
const float uStarInnerGain = 0.75;
const float uDiamond = 1.;
const float uDiamondSeat = 0.8;
const float uDiamondAspect = 1.;
const float uDiamondSpin = -0.05;
const float uSpear = 1.;
const float uSpearFrom = 0.5;
const float uSpearTo = 1.05;
const float uSpearWidth = 0.075;
const float uHooks = 1.;
const float uHookCount = 4.;
const float uHookSeat = 0.3;
const float uHookSweep = 1.25;
const float uHookWidth = 0.05;
const float uHookSpin = 0.06;
const float uRibs = 0.55;
const float uRibCount = 9.;
const float uRibLength = 0.16;
const float uRibWidth = 0.22;
const float uTicks = 0.6;
const float uTickCount = 32.;
const float uTickSeat = 0.86;
const float uTickLength = 0.07;
const float uHub = 1.;
const float uHubRing = 0.15;
const float uHubDot = 0.05;
const float uWash = 0.3;
const float uWashFalloff = 1.6;
const float uGrain = 0.45;
const float uGrainScale = 2.4;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uGrown (wave.y*uRadius*1.27)
#define uFront (1.-smoothstep(.7,1.,wave.y))
#define uSeed (wave.w)
#define uPulse (wave.z)
#define uFlare (wave.z*.34)
#define uColorLine (tint)
#define uColorCore (coreTone)
#define uColorDeep (deepTone)
#define uColorWash (tint*.8)
#define uColorFront (coreTone)
#define MTAU 6.283185307179586
#define MPI  3.141592653589793
float stroke(float d, float w, float aa) {
  float ww = max(w, aa);
  return (1.0 - smoothstep(0.0, ww, abs(d))) * (w / ww);
}
float solid(float d, float aa) {
  return 1.0 - smoothstep(-aa, aa, d);
}
float taper(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h) - mix(wa, wb, h);
}
float hook(vec2 p, float ra, float sweep, float wa, float wb) {
  float ang = atan(p.y, p.x);
  float k = clamp(ang / max(sweep, 1e-4), -1.0, 1.0);
  if (abs(ang) <= sweep) {
    float w = mix(wa, wb, (k * 0.5 + 0.5));
    return abs(length(p) - ra) - w;
  }
  float e = sign(ang) * sweep;
  vec2 tip = vec2(cos(e), sin(e)) * ra;
  return length(p - tip) - (sign(ang) > 0.0 ? wb : wa);
}
float starSDF(vec2 p, float radius, float points, float sharp) {
  float n = max(points, 2.0);
  float m = clamp(sharp, 2.0, n);
  float an = MPI / n;
  float en = MPI / m;
  vec2 acs = vec2(cos(an), sin(an));
  vec2 ecs = vec2(cos(en), sin(en));
  float bn = mod(atan(p.x, p.y), 2.0 * an) - an;
  vec2 q = length(p) * vec2(cos(bn), abs(sin(bn)));
  q -= radius * acs;
  q += ecs * clamp(-dot(q, ecs), 0.0, radius * acs.y / ecs.y);
  return length(q) * sign(q.x);
}
float ndot(vec2 a, vec2 b) { return a.x * b.x - a.y * b.y; }
float rhombusSDF(vec2 p, vec2 b) {
  vec2 q = abs(p);
  float h = clamp(ndot(b - 2.0 * q, b) / max(dot(b, b), 1e-6), -1.0, 1.0);
  float d = length(q - 0.5 * b * vec2(1.0 - h, 1.0 + h));
  return d * sign(q.x * b.y + q.y * b.x - b.x * b.y);
}
vec4 material() {
  vec2 p = vec2(vUv.x - 0.5, 0.5 - vUv.y) * uQuadSize;
  float r = length(p);
  float aa = fwidth(r) + 1e-4;
  float footprint = max(fwidth(p.x), fwidth(p.y));
  float detail = 1.0 - smoothstep(0.02, 0.15, footprint);
  float reach = uRadius * uStarOuter;
  if (r > reach + 0.6) discard;
  float open = 1.0 - smoothstep(uGrown - 0.28, uGrown + 0.1, r);
  if (open < 0.002) discard;
  float beat = 1.0 + uPulse + uFlare * 1.6;
  float width = uLineWidth * (1.0 + uFlare * 0.35);
  float lines = 0.0;
  float cores = 0.0;
  float spin = uTime * uStarSpin * MTAU;
  vec2 ps = rot2(spin) * p;
  float star = starSDF(ps, uRadius * uStarOuter, uStarPoints, uStarSharp);
  lines += stroke(star, width, aa) * uLineGlow;
  vec2 pi = rot2(-spin * 1.7 + MPI / max(uStarPoints, 2.0)) * p;
  float inner = starSDF(pi, uRadius * uStarOuter * uStarInnerScale, uStarPoints, uStarSharp + 0.5);
  lines += stroke(inner, width * 0.8, aa) * uLineGlow * uStarInnerGain;
  vec2 pd = rot2(uTime * uDiamondSpin * MTAU + MPI * 0.25) * p;
  float seat = uRadius * uDiamondSeat;
  float diamond = rhombusSDF(pd, vec2(seat, seat * uDiamondAspect));
  lines += stroke(diamond, width * 1.25, aa) * uLineGlow * uDiamond;
  if (uRibs > 0.001 && detail > 0.01) {
    float ribs = max(floor(uRibCount), 1.0);
    vec2 q = abs(pd);
    float edge = q.x / max(seat, 1e-4) + q.y / max(seat * uDiamondAspect, 1e-4);
    float along = q.x / max(seat, 1e-4);
    float cell = fract(along * ribs);
    float bar = 1.0 - smoothstep(uRibWidth * 0.5, uRibWidth, abs(cell - 0.5) * 2.0);
    float band = 1.0 - smoothstep(0.0, uRibLength, abs(edge - 1.0));
    lines += bar * band * uRibs * detail;
  }
  if (uSpear > 0.001) {
    float points = max(floor(uStarPoints), 2.0);
    float sector = MTAU / points;
    float ang = atan(ps.x, ps.y);
    float local = mod(ang + sector * 0.5, sector) - sector * 0.5;
    vec2 pf = vec2(sin(local), cos(local)) * length(ps);
    float d = taper(
    pf,
    vec2(0.0, uRadius * uSpearFrom),
    vec2(0.0, uRadius * uSpearTo),
    uRadius * uSpearWidth,
    0.0
    );
    float along = clamp((length(ps) / max(uRadius, 0.05) - uSpearFrom) /
    max(uSpearTo - uSpearFrom, 1e-3), 0.0, 1.0);
    float head = solid(d, aa) * mix(0.35, 1.0, along);
    lines += head * uSpear;
    cores += head * uSpear * along * 0.35;
  }
  if (uHooks > 0.001) {
    float count = max(floor(uHookCount), 1.0);
    float sector = MTAU / count;
    float turn = uTime * uHookSpin * MTAU;
    float ang = atan(p.y, p.x) - turn;
    float local = mod(ang + sector * 0.5, sector) - sector * 0.5;
    vec2 ph = vec2(cos(local), sin(local)) * r;
    float d = hook(
    ph,
    uRadius * uHookSeat,
    uHookSweep,
    uRadius * uHookWidth,
    uRadius * uHookWidth * 0.06
    );
    float curl = solid(d, aa);
    lines += curl * uHooks;
    cores += curl * uHooks * 0.28;
  }
  if (uTicks > 0.001 && detail > 0.01) {
    float count = max(floor(uTickCount), 1.0);
    float sector = MTAU / count;
    float ang = atan(p.x, p.y) + uTime * uStarSpin * MTAU * 0.5;
    float local = mod(ang + sector * 0.5, sector) - sector * 0.5;
    vec2 pt = vec2(cos(local), sin(local)) * r;
    float d = taper(
    pt,
    vec2(uRadius * uTickSeat, 0.0),
    vec2(uRadius * (uTickSeat + uTickLength), 0.0),
    width * 1.1,
    0.0
    );
    lines += solid(d, aa) * uTicks * detail;
  }
  float hub = stroke(r - uRadius * uHubRing, width * 1.1, aa) * uLineGlow;
  hub += solid(r - uRadius * uHubDot, aa) * 1.4;
  lines += hub * uHub;
  cores += solid(r - uRadius * uHubDot, aa) * uHub;
  float body = solid(star, aa * 2.0);
  float wash = body * pow(clamp(1.0 - r / max(reach, 0.05), 0.0, 1.0), max(uWashFalloff, 0.05));
  float grain = (snoise01(vec3(p * uGrainScale, uSeed * 3.0 + uTime * 0.12)) - 0.5) * uGrain;
  wash *= 1.0 + grain * detail;
  wash *= uWash;
  float front = (1.0 - smoothstep(0.0, 0.4, abs(r - uGrown))) * uFront;
  vec3 color = mix(uColorLine, uColorCore, clamp(lines * 0.16 + cores * 0.5, 0.0, 1.0)) * lines * beat;
  color += uColorDeep * body * clamp(1.0 - lines, 0.0, 1.0) * uWash * 0.35;
  color += uColorWash * wash * beat;
  color += uColorFront * front * 2.4;
  float alpha = clamp(lines * 0.9 + wash + front, 0.0, 1.0);
  alpha *= open * uFade * uOpacity;
  if (alpha < 0.004) discard;
  color *= uGlow * uGlobalGlow;
  color /= 1.0 + color * 0.16;
  return vec4(color, alpha);
}
`,

  // NatureSigilMaterial.js · SIGIL
  nature: `
const float uQuadSize = 9.;
const float uRadius = 4.;
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uRailWidth = 0.042;
const float uRailOuter = 1.0;
const float uRailInner = 0.84;
const float uRailHub = 0.2;
const float uRailGlow = 1.6;
const float uRunes = 32.;
const float uRuneBand = 0.49;
const float uRuneSeat = 0.92;
const float uRuneWeight = 0.055;
const float uRuneStrokes = 0.5;
const float uRuneSpin = 0.034;
const float uRuneSweep = 1.4;
const float uRuneSweepSpeed = 0.14;
const float uRuneSweepWidth = 0.08;
const float uRuneFlicker = 0.09;
const float uRuneGlow = 2.2;
const float uTicks = 0.7;
const float uTickCount = 72.;
const float uTickWidth = 0.35;
const float uTickLength = 0.05;
const float uStar = 1.0;
const float uStarRadius = 0.66;
const float uStarWidth = 0.04;
const float uStarSpin = -0.01;
const float uFiligree = 0.9;
const float uFiligreeSeat = 0.5;
const float uFiligreeAmp = 0.07;
const float uFiligreeLobes = 6.;
const float uFiligreeWidth = 0.038;
const float uFiligreeSpin = 0.02;
const float uPool = 0.48;
const float uPoolFalloff = 2.2;
const float uGrain = 0.5;
const float uGrainScale = 2.6;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uGrown (wave.y*uRadius*1.27)
#define uFront (1.-smoothstep(.7,1.,wave.y))
#define uSeed (wave.w)
#define uPulse (wave.z)
#define uColorLine (tint)
#define uColorCore (coreTone)
#define uColorRune (mix(tint,vec3(1.,.86,.47),.53))
#define uColorPool (tint)
#define uColorFront (coreTone)
#define STAU 6.283185307179586
#define SPI  3.141592653589793
float rail(float r, float radius, float width, float aa) {
  float w = max(width, aa);
  return (1.0 - smoothstep(0.0, w, abs(r - radius))) * (width / w);
}
float polygonEdge(float r, float ang, float sides, float apothem, float rot) {
  float sector = STAU / max(sides, 3.0);
  float a = mod(ang - rot + sector * 0.5, sector) - sector * 0.5;
  return abs(r * cos(a) - apothem);
}
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
float glyph(vec2 p, float id, float weight) {
  float keep = clamp(uRuneStrokes, 0.0, 1.0);
  float d = 1e3;
  if (hash11(id * 1.7 + 0.11) < keep + 0.25) d = min(d, segment(p, vec2(0.0, -0.42), vec2(0.0, 0.42)));
  if (hash11(id * 2.3 + 0.27) < keep) d = min(d, segment(p, vec2(-0.3, -0.34), vec2(-0.3, 0.2)));
  if (hash11(id * 3.1 + 0.43) < keep) d = min(d, segment(p, vec2(0.3, -0.2), vec2(0.3, 0.34)));
  if (hash11(id * 4.7 + 0.59) < keep) d = min(d, segment(p, vec2(-0.32, 0.24), vec2(0.32, 0.24)));
  if (hash11(id * 5.3 + 0.71) < keep) d = min(d, segment(p, vec2(-0.32, -0.24), vec2(0.32, -0.24)));
  if (hash11(id * 6.1 + 0.83) < keep) d = min(d, segment(p, vec2(-0.3, -0.3), vec2(0.0, 0.05)));
  if (hash11(id * 7.9 + 0.97) < keep) d = min(d, segment(p, vec2(0.3, 0.3), vec2(0.0, -0.05)));
  if (hash11(id * 8.3 + 1.13) < keep) d = min(d, segment(p, vec2(-0.28, 0.32), vec2(0.06, -0.02)));
  if (hash11(id * 9.7 + 1.31) < keep * 0.7) d = min(d, abs(length(p - vec2(0.0, -0.12)) - 0.17));
  return 1.0 - smoothstep(weight * 0.5, weight, d);
}
vec4 material() {
  vec2 p = vec2(vUv.x - 0.5, 0.5 - vUv.y) * uQuadSize;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float aa = fwidth(r) + 1e-4;
  float footprint = max(fwidth(p.x), fwidth(p.y));
  float detail = 1.0 - smoothstep(0.02, 0.16, footprint);
  float outer = uRadius * uRailOuter;
  if (r > outer + aa * 6.0 + 0.5) discard;
  float open = 1.0 - smoothstep(uGrown - 0.35, uGrown + 0.15, r);
  if (open < 0.002) discard;
  float beat = 1.0 + uPulse;
  float spin = uTime * uRuneSpin * STAU;
  float lines = 0.0;
  lines += rail(r, outer, uRailWidth, aa) * uRailGlow;
  lines += rail(r, uRadius * uRailInner, uRailWidth * 1.6, aa) * uRailGlow;
  lines += rail(r, uRadius * uRailHub, uRailWidth * 0.9, aa) * uRailGlow * 0.8;
  float tickPhase = fract((ang + spin * 0.35) / STAU * max(uTickCount, 1.0));
  float tickMask = 1.0 - smoothstep(uTickWidth * 0.5, uTickWidth, abs(tickPhase - 0.5) * 2.0);
  float tickBand = rail(r, outer - uRadius * uTickLength * 0.5, uRadius * uTickLength * 0.5, aa);
  lines += tickMask * tickBand * uTicks * detail;
  float apothem = uRadius * uStarRadius * 0.5;
  float rot = uTime * uStarSpin * STAU;
  float triA = polygonEdge(r, ang, 3.0, apothem, rot);
  float triB = polygonEdge(r, ang, 3.0, apothem, rot + SPI / 3.0);
  float star = 1.0 - smoothstep(0.0, max(uStarWidth, aa), min(triA, triB));
  star *= 1.0 - smoothstep(uRadius * uStarRadius * 0.96, uRadius * uStarRadius * 1.02, r);
  lines += star * uStar;
  float fa = ang + uTime * uFiligreeSpin * STAU;
  float fb = ang - uTime * uFiligreeSpin * STAU * 0.7;
  float seatA = uRadius * uFiligreeSeat;
  float seatB = uRadius * uFiligreeSeat * 0.78;
  float wobbleA = uFiligreeAmp * uRadius * sin(fa * uFiligreeLobes + uSeed);
  float wobbleB = uFiligreeAmp * uRadius * 0.7 * sin(fb * (uFiligreeLobes + 3.0) + uSeed * 2.3);
  float fil = rail(r, seatA + wobbleA, uFiligreeWidth, aa);
  fil += rail(r, seatB + wobbleB, uFiligreeWidth * 0.8, aa) * 0.8;
  lines += fil * uFiligree;
  float band = uRadius * uRuneSeat;
  float bandHalf = uRuneBand * 0.5;
  float inBand = step(abs(r - band), bandHalf);
  float runes = 0.0;
  if (inBand > 0.5 && detail > 0.01) {
    float cells = max(floor(uRunes), 1.0);
    float around = fract((ang + spin) / STAU) * cells;
    float id = floor(around) + uSeed * 17.0;
    float cellWidth = STAU * band / cells;
    vec2 q = vec2((fract(around) - 0.5) * cellWidth / max(uRuneBand, 1e-3), (r - band) / uRuneBand);
    runes = glyph(q, id, uRuneWeight);
    float head = fract((ang + spin) / STAU - uTime * uRuneSweepSpeed);
    head = 1.0 - smoothstep(0.0, max(uRuneSweepWidth, 1e-3), min(head, 1.0 - head));
    float flicker = 1.0 - uRuneFlicker * hash11(floor(id) + floor(uTime * 6.0) * 0.37);
    runes *= flicker * (1.0 + head * uRuneSweep);
    runes *= detail;
  }
  float pool = pow(clamp(1.0 - r / max(uRadius, 0.05), 0.0, 1.0), max(uPoolFalloff, 0.05)) * uPool;
  float grain = (snoise01(vec3(p * uGrainScale, uSeed * 3.0 + uTime * 0.15)) - 0.5) * uGrain;
  pool *= 1.0 + grain * detail;
  float front = (1.0 - smoothstep(0.0, 0.55, abs(r - uGrown))) * uFront;
  vec3 color = mix(uColorLine, uColorCore, clamp(lines * 0.35, 0.0, 1.0)) * lines * beat;
  color += uColorRune * runes * uRuneGlow * beat;
  color += uColorPool * pool * beat;
  color += uColorFront * front * 2.2;
  float alpha = clamp(lines * 0.85 + runes * 0.9 + pool + front, 0.0, 1.0);
  alpha *= open * uFade * uOpacity;
  if (alpha < 0.004) discard;
  color *= uGlow * uGlobalGlow;
  color /= 1.0 + color * 0.16;
  return vec4(color, alpha);
}
`,

  // RendSigilMaterial.js · SIGIL
  sigil: `
const float uQuadSize = 14.;
const float uRadius = 5.;
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uLineWidth = 0.052;
const float uLineGlow = 1.8;
const float uStar = 1.;
const float uStarOuter = 0.98;
const float uStarSharp = 2.1;
const float uStarSpin = 0.033;
const float uStarFill = 0.22;
const float uStarInner = 0.7;
const float uStarInnerScale = 0.57;
const float uRings = 1.;
const float uRingCount = 5.;
const float uRingInner = 0.35;
const float uRingSpread = 0.71;
const float uRingWobble = 0.012;
const float uRingWobbleLobes = 7.;
const float uGlyphs = 1.;
const float uGlyphCount = 8.;
const float uGlyphSeat = 0.66;
const float uGlyphSize = 0.1;
const float uGlyphSpin = -0.014;
const float uTicks = 0.75;
const float uTickCount = 48.;
const float uTickSeat = 1.02;
const float uTickLength = 0.09;
const float uTickSpin = 0.006;
const float uCracks = 0.75;
const float uCrackCount = 9.;
const float uCrackSeat = 1.21;
const float uCrackWander = 0.35;
const float uCrackWidth = 0.07;
const float uWash = 0.26;
const float uWashFalloff = 1.7;
const float uGrain = 0.33;
const float uGrainScale = 2.2;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uGrown (wave.y*uRadius*1.27)
#define uFront (1.-smoothstep(.7,1.,wave.y))
#define uSeed (wave.w)
#define uPulse (wave.z)
#define uFlare (wave.z*.34)
#define uShatter (wave.z)
#define uStarPoints (wave.w)
#define uColorLine (tint)
#define uColorCore (coreTone)
#define uColorDeep (deepTone)
#define uColorWash (tint*.8)
#define uColorFront (coreTone)
#define STAU 6.283185307179586
#define SPI  3.141592653589793
float lineAA(float f, float metres, float mpp) {
  float g = max(fwidth(f), 1e-7);
  float px = abs(f) / g;
  float want = metres / max(mpp, 1e-7);
  float w = max(want, 1.0);
  return (1.0 - smoothstep(0.0, w, px)) * (want / w);
}
float solidAA(float f) {
  float g = max(fwidth(f), 1e-7);
  return 1.0 - smoothstep(-g, g, f);
}
float sparkleField(vec2 p, float outer, float points, float sharp) {
  float a = atan(p.y, p.x);
  float lobe = pow(abs(cos(a * points * 0.5)), max(sharp, 0.05));
  return length(p) - outer * lobe;
}
float taper(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h) - mix(wa, wb, h);
}
float ndot(vec2 a, vec2 b) { return a.x * b.x - a.y * b.y; }
float rhombusSDF(vec2 p, vec2 b) {
  vec2 q = abs(p);
  float h = clamp(ndot(b - 2.0 * q, b) / max(dot(b, b), 1e-6), -1.0, 1.0);
  float d = length(q - 0.5 * b * vec2(1.0 - h, 1.0 + h));
  return d * sign(q.x * b.y + q.y * b.x - b.x * b.y);
}
vec4 material() {
  vec2 p = vec2(vUv.x - 0.5, 0.5 - vUv.y) * uQuadSize;
  float r = length(p);
  float ang = atan(p.y, p.x);
  float mpp = max(fwidth(p.x), fwidth(p.y)) + 1e-6;
  float detail = 1.0 - smoothstep(0.02, 0.16, mpp);
  float reach = uRadius * max(max(uStarOuter, uRingInner + uRingSpread),
  uCrackSeat * step(0.002, uShatter)) + 1.2;
  if (r > reach) discard;
  float open = 1.0 - smoothstep(uGrown - 0.3, uGrown + 0.12, r);
  if (open < 0.002) discard;
  float beat = 1.0 + uPulse + uFlare * 1.7;
  float width = uLineWidth * (1.0 + uFlare * 0.4 + uShatter * 0.5);
  float lines = 0.0;
  float cores = 0.0;
  float spin = uTime * uStarSpin * STAU;
  vec2 ps = rot2(spin) * p;
  float star = sparkleField(ps, uRadius * uStarOuter, uStarPoints, uStarSharp);
  float starLine = lineAA(star, width * 1.15, mpp);
  lines += starLine * uLineGlow * uStar;
  vec2 pi = rot2(-spin * 1.6 + SPI / max(uStarPoints, 1.0)) * p;
  float inner = sparkleField(pi, uRadius * uStarOuter * uStarInnerScale, uStarPoints, uStarSharp * 1.2);
  lines += lineAA(inner, width * 0.85, mpp) * uLineGlow * uStarInner;
  float body = solidAA(star);
  cores += body * uStarFill * pow(clamp(1.0 - r / max(uRadius * uStarOuter, 0.05), 0.0, 1.0), 1.4);
  if (uRings > 0.001) {
    float count = max(floor(uRingCount), 1.0);
    float wobble = uRingWobble * uRadius * sin(ang * max(floor(uRingWobbleLobes), 1.0) + uTime * 0.6 + uSeed);
    for (float i = 0.0; i < 8.0; i += 1.0) {
      if (i >= count) break;
      float k = count <= 1.0 ? 0.0 : i / (count - 1.0);
      float seat = uRadius * (uRingInner + uRingSpread * k * k) * (1.0 + uShatter * 0.12 * k);
      float thin = width * mix(1.5, 0.6, k) * (1.0 + uShatter * 0.6);
      float ringLine = lineAA(r - seat + wobble, thin, mpp);
      lines += ringLine * uLineGlow * uRings * mix(1.0, 0.42, k);
      cores += ringLine * uRings * mix(0.5, 0.1, k);
    }
  }
  if (uGlyphs > 0.001 && detail > 0.01) {
    float count = max(floor(uGlyphCount), 1.0);
    float sector = STAU / count;
    float turn = uTime * uGlyphSpin * STAU + SPI / count;
    float local = mod(ang - turn + sector * 0.5, sector) - sector * 0.5;
    vec2 pg = vec2(cos(local), sin(local)) * r - vec2(uRadius * uGlyphSeat, 0.0);
    float size = uRadius * uGlyphSize;
    float glyph = rhombusSDF(pg, vec2(size, size * 0.42));
    float shell = lineAA(glyph, width, mpp);
    float fill = solidAA(glyph + size * 0.42);
    lines += shell * uLineGlow * uGlyphs * detail;
    cores += fill * uGlyphs * 0.9 * detail;
  }
  if (uTicks > 0.001 && detail > 0.01) {
    float count = max(floor(uTickCount), 1.0);
    float sector = STAU / count;
    float turn = uTime * uTickSpin * STAU;
    float local = mod(ang - turn + sector * 0.5, sector) - sector * 0.5;
    vec2 pt = vec2(cos(local), sin(local)) * r;
    float which = floor(mod((ang - turn) / sector + 0.5, 4.0));
    float len = uTickLength * (which < 0.5 ? 1.0 : 0.45);
    float d = taper(
    pt,
    vec2(uRadius * uTickSeat, 0.0),
    vec2(uRadius * (uTickSeat + len), 0.0),
    width * 1.2,
    width * 0.35
    );
    lines += solidAA(d) * uTicks * detail;
  }
  if (uCracks > 0.001 && uShatter > 0.002) {
    float count = max(floor(uCrackCount), 1.0);
    float sector = STAU / count;
    float wander = snoise(vec3(cos(ang) * 1.4, sin(ang) * 1.4, uSeed)) * uCrackWander;
    float local = mod(ang + wander + sector * 0.5, sector) - sector * 0.5;
    float across = abs(sin(local)) * r;
    float seat = uRadius * uCrackSeat;
    float rn = r / max(seat, 0.05);
    float along = smoothstep(0.0, 0.3, rn) * (1.0 - smoothstep(0.4, 1.0, rn));
    float open2 = uCrackWidth * uRadius * (0.25 + 0.75 * along);
    float t = clamp(across / max(open2, 1e-4), 0.0, 1.0);
    float profile = (1.0 - t) * (1.0 - t);
    float split = profile * along * clamp(open2 / max(mpp, 1e-6), 0.0, 1.0);
    split *= 0.55 + 0.45 * snoise01(vec3(p * 1.1, uSeed * 3.0));
    lines += split * 1.5 * uCracks * uShatter;
    cores += split * split * uCracks * uShatter * 0.5;
  }
  float wash = pow(clamp(1.0 - r / max(uRadius * 1.05, 0.05), 0.0, 1.0), max(uWashFalloff, 0.05));
  float grain = (snoise01(vec3(p * uGrainScale, uSeed * 3.0 + uTime * 0.14)) - 0.5) * uGrain;
  wash *= 1.0 + grain * detail;
  wash *= uWash * (1.0 + uShatter * 1.6);
  float front = (1.0 - smoothstep(0.0, 0.45, abs(r - uGrown))) * uFront;
  vec3 color = mix(uColorLine, uColorCore, clamp(lines * 0.14 + cores * 0.6, 0.0, 1.0)) * lines * beat;
  color += uColorCore * cores * beat * 1.35;
  color += uColorDeep * body * clamp(1.0 - lines, 0.0, 1.0) * uWash * 0.4;
  color += uColorWash * wash * beat;
  color += uColorFront * front * 2.6;
  float alpha = clamp(lines * 0.9 + cores * 0.8 + wash + front, 0.0, 1.0);
  alpha *= open * uFade * uOpacity;
  if (alpha < 0.004) discard;
  color *= uGlow * uGlobalGlow;
  color /= 1.0 + color * 0.15;
  return vec4(color, alpha);
}
`,

  // CosmicShockMaterial.js · RING
  shock: `
const float uFront = 4.;
const float uWidth = 0.31;
const float uWobble = 0.16;
const float uWobbleScale = 2.6;
const float uSpokes = 36.;
const float uSpokeSharp = 2.4;
const float uSpokeDrift = 0.8;
const float uEdge = 1.3;
const float uTrail = 0.47;
const float uGrain = 0.6;
const float uGrainScale = 1.6;
const float uGlow = 1.37;
const float uFade = 1.;
const float uOpacity = 1.;
const float uShaderIntensity = 1.;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uSeed (wave.w)
#define uColorHot (coreTone)
#define uColorBody (tint)
#define uColorCool (deepTone)
vec4 material() {
  float r = length(localWave);
  if (r < 0.001) discard;
  vec2 dir = localWave / r;
  float ang = atan(dir.y, dir.x);
  float footprint = max(fwidth(localWave.x), fwidth(localWave.y));
  float detail = 1.0 - smoothstep(0.02, 0.16, footprint);
  float wobble = snoise(vec3(dir * uWobbleScale, uSeed)) * uWobble;
  float d = r - (uFront + wobble * detail);
  float want = max(uWidth, 0.05);
  float w = max(want, footprint * 1.5);
  float window = exp(-(d * d) / (w * w));
  window *= want / w;
  if (window < 0.004) discard;
  float drift = uTime * uSpokeDrift + uSeed * 4.0;
  float spokeNoise = snoise(vec3(dir * 3.4, uTime * 0.6 + uSeed)) * 1.8;
  float spokeGain = 0.2 + 1.5 * snoise01(vec3(dir * 6.5, uSeed * 3.0));
  float spokes = pow(0.5 + 0.5 * cos(ang * uSpokes + drift + spokeNoise), uSpokeSharp);
  spokes = mix(1.0, 0.25 + spokes * spokeGain * 1.6, detail);
  float lead = exp(-sq((d - w * 0.4) / (w * 0.32))) * uEdge * detail;
  float behind = d < 0.0 ? uTrail * exp(d / max(uWidth * 2.5, 0.05)) : 0.0;
  float grain = snoise01(vec3(localWave * uGrainScale, uSeed * 7.0));
  behind *= mix(1.0, 0.4 + grain * 1.2, uGrain * detail);
  float body = window * spokes;
  float energy = body + lead + behind;
  if (energy < 0.003) discard;
  vec3 color = mix(uColorCool, uColorBody, clamp(body * 1.6, 0.0, 1.0));
  color = mix(color, uColorHot, clamp(lead + vPacket * 0.12, 0.0, 1.0));
  color *= uGlow * uShaderIntensity * uGlobalGlow * uFade;
  float alpha = clamp(energy * 0.9, 0.0, 1.0) * uFade * uOpacity;
  if (alpha < 0.004) discard;
  return vec4(color * energy, alpha);
}
`,

  // RendPillarMaterial.js · PILLAR
  pillar: `
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uIntensity = 1.37;
const float uBodyPower = 0.85;
const float uCorePower = 13.;
const float uCore = 0.55;
const float uRim = 0.5;
const float uRimPower = 2.2;
const float uFlutes = 17.;
const float uFluteSharp = 0.55;
const float uFluteDepth = 0.95;
const float uFluteDrift = 0.035;
const float uStreamScale = 1.0;
const float uStreamSpeed = 2.75;
const float uHeadFade = 0.31;
const float uFootGlow = 0.82;
const float uFootReach = 0.12;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uGrown (wave.y*1.05)
#define uFront (1.-smoothstep(.7,1.,wave.y))
#define uSeed (wave.w)
#define uCharge (wave.z*.28)
#define uPulse (wave.z)
#define uColorCore (coreTone)
#define uColorBody (tint)
#define uColorEdge (tint)
#define uColorCool (deepTone)
#define PTAU 6.283185307179586
#define PPI  3.141592653589793
vec4 material() {
  float live = 1.0 - smoothstep(uGrown - 0.04, uGrown + 0.02, vClimb);
  if (live < 0.003) discard;
  vec3 V = normalize(cameraPosition - vWorld);
  float ndv = min(abs(dot(normalize(vNormalW), V)),1.);
  float body = pow(ndv, max(uBodyPower, 0.02));
  float core = pow(ndv, max(uCorePower, 0.02)) * uCore;
  float rim = pow(1.0 - ndv, max(uRimPower, 0.05)) * uRim;
  float flute = pow(abs(sin((vAround + uTime * uFluteDrift) * PPI * max(uFlutes, 1.0))),
  max(uFluteSharp, 0.05));
  float stream = fbm3(vec3(vAround * uStreamScale * 6.0,
  vClimb * uStreamScale * 3.0 - uTime * uStreamSpeed,
  uSeed));
  stream = smoothstep(0.25, 0.85, stream);
  float combed = mix(1.0, mix(flute, 1.0, 0.35) * (0.45 + 0.75 * stream), clamp(uFluteDepth, 0.0, 1.0));
  float top = 1.0 - smoothstep(1.0 - uHeadFade, 1.0, vClimb);
  float foot = 1.0 + uFootGlow * exp(-vClimb / max(uFootReach, 0.01));
  float front = exp(-sq((vClimb - uGrown) / 0.055)) * uFront;
  float beat = 1.0 + uPulse * 0.5 + uCharge * 0.7;
  float energy = (body * combed + core) * live * top * foot * beat;
  vec3 color = mix(uColorBody, uColorCore, clamp(core * 1.4 + front, 0.0, 1.0));
  color = mix(color, uColorEdge, smoothstep(0.35, 1.0, vClimb) * 0.45);
  color *= energy;
  color += uColorCool * rim * live * top * beat;
  color += uColorCore * front * 2.2 * live;
  color *= uIntensity * uFade;
  float alpha = clamp(energy * 0.9 + rim * 0.5 + front, 0.0, 1.0) * uFade * uOpacity;
  if (alpha < 0.003) discard;
  color *= uGlow * uGlobalGlow;
  color /= 1.0 + color * 0.25;
  return vec4(color, alpha);
}
`,

  // RendPillarMaterial.js · STAR
  star: `
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uIntensity = 1.78;
const float uVertical = 1.;
const float uVerticalSharp = 12.;
const float uHorizontal = 0.83;
const float uHorizontalSharp = 16.;
const float uDiagonal = 0.38;
const float uDiagonalSharp = 11.;
const float uReach = 0.95;
const float uFalloff = 1.68;
const float uHalo = .39;
const float uCore = 0.067;
const float uCoreGain = 1.6;
const float uNeedles = 0.53;
const float uNeedleCount = 18.;
const float uNeedleSharp = 9.;
const float uNeedleReach = 0.35;
const float uNeedleSpin = 0.015;
const float uRing = .22;
const float uRingSeat = 0.36;
const float uRingWidth = 0.021;
const float uFlicker = 0.06;
const float uFlickerRate = 2.6;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uSeed (wave.w)
#define uCharge (wave.z*.28)
#define uPulse (wave.z)
#define uColorCore (coreTone)
#define uColorBody (tint)
#define uColorEdge (tint)
#define uColorCool (deepTone)
#define STAU 6.283185307179586
vec4 material() {
  vec2 p = vLocal;
  float d = length(p);
  if (d > 1.35) discard;
  float inv = 1.0 / max(d, 1e-4);
  float c = p.x * inv;
  float s = p.y * inv;
  float reach = uVertical   * pow(abs(s), max(uVerticalSharp, 0.05))
  + uHorizontal * pow(abs(c), max(uHorizontalSharp, 0.05))
  + uDiagonal   * pow(abs(2.0 * s * c), max(uDiagonalSharp, 0.05));
  float ang = atan(p.y, p.x) + uTime * uNeedleSpin * STAU;
  float needle = pow(abs(sin(ang * max(uNeedleCount, 1.0) * 0.5)), max(uNeedleSharp, 0.05));
  needle *= 0.35 + 0.65 * snoise01(vec3(cos(ang) * 3.0, sin(ang) * 3.0, uSeed + uTime * 0.25));
  reach += needle * uNeedles * uNeedleReach;
  float flicker = 1.0 + uFlicker * (snoise(vec3(uSeed, uTime * uFlickerRate, 0.0)));
  float beat = (1.0 + uPulse * 0.6 + uCharge * 0.9) * flicker;
  float span = max(reach * uReach, 1e-4);
  float rays = pow(clamp(1.0 - d / span, 0.0, 1.0), max(uFalloff, 0.05));
  float halo = exp(-d / max(span * 0.35, 1e-4)) * uHalo;
  float window = 1.0 - smoothstep(0.85, 1.2, d);
  float core = exp(-(d * d) / max(uCore * uCore, 1e-6)) * uCoreGain;
  float f = d - uRingSeat;
  float g = max(fwidth(f), 1e-7);
  float ring = (1.0 - smoothstep(0.0, max(uRingWidth, g), abs(f))) * uRing;
  float energy = (rays + halo + core + ring) * beat * window;
  if (energy < 0.004) discard;
  vec3 color = mix(uColorBody, uColorCore, clamp(core + rays * 0.35, 0.0, 1.0));
  color = mix(color, uColorEdge, smoothstep(0.12, 0.5, d));
  color = mix(color, uColorCool, smoothstep(0.45, 0.95, d) * 0.7);
  color *= energy * uIntensity * uFade;
  float alpha = clamp(energy, 0.0, 1.0) * uFade * uOpacity;
  color *= uGlow * uGlobalGlow;
  color /= 1.0 + color * 0.22;
  return vec4(color, alpha);
}
`,

  // SingularityMaterial.js · HORIZON
  horizon: `
const float uSize = 2.;
const float uHorizon = 1.;
const float uRingWidth = 0.061;
const float uRingGlow = 3.45;
const float uBeam = 0.6;
const float uHalo = 1.55;
const float uHaloFalloff = 1.9;
const float uWind = 2.6;
const float uSpin = 0.35;
const float uFilament = 0.94;
const float uFilamentScale = 2.6;
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uBeamPhase (wave.x*5.)
#define uChurn (wave.z)
#define uSeed (wave.w)
#define uColorPhoton (coreTone)
#define uColorHalo (tint)
#define uColorCool (deepTone)
#define TAU 6.28318530718
vec4 material() {
  float len = length(vLocal);
  if (len > 1.0) discard;
  float scale = uSize / max(uHorizon, 1e-3);
  float r = len * scale;
  float ang = atan(vLocal.y, vLocal.x);
  float px = max(fwidth(r), 1e-4);
  float shadow = 1.0 - smoothstep(1.0 - px, 1.0 + px, r);
  float toward = cos(ang - uBeamPhase);
  float beam = 1.0 + uBeam * toward;
  float width = max(uRingWidth, px * 1.1);
  float d = (r - 1.0 - width * 0.65) / width;
  float ring = exp(-d * d * 2.2) * (uRingWidth / width);
  float d2 = (r - 1.0 - width * 3.4) / (width * 1.6);
  ring += exp(-d2 * d2 * 2.0) * 0.16 * (uRingWidth / width);
  float turn = uTime * uSpin * TAU + uWind / (0.25 + r * 0.85);
  vec2 wound = rot2(turn) * vLocal;
  float strands = ridged(vec3(wound * uFilamentScale, uTime * 0.25 + uSeed), 4);
  strands = mix(1.0, smoothstep(0.25, 0.95, strands), uFilament);
  float halo = exp(-(r - 1.0) * uHaloFalloff) * smoothstep(1.0 - px, 1.0 + px * 2.0, r);
  halo *= strands;
  float flare = 1.0 + uChurn * 0.55;
  vec3 color = uColorPhoton * ring * uRingGlow * beam * flare;
  vec3 haloTint = mix(uColorHalo, uColorCool, smoothstep(1.0, scale * 0.75, r));
  color += haloTint * halo * uHalo * beam * flare;
  color *= uGlobalGlow * uFade;
  float glow = ring * uRingGlow + halo * uHalo;
  float alpha = clamp(shadow * .46 + glow * 0.55 * uFade, 0.0, 1.0) * uOpacity;
  if (alpha < 0.002) discard;
  return vec4(color * (1.0 - .85*shadow) + vec3(.015,.026,.11)*shadow, alpha);
}
`,

  // NeonTrailMaterial.js · TRAIL
  trail: `
const float uSharp = 1.7;
const float uCore = 10.;
const float uPulse = 0.76;
const float uPulseFreq = 2.4;
const float uPulseSpeed = -1.85;
const float uFlicker = 0.44;
const float uFlickerScale = 7.;
const float uFlickerSpeed = 2.4;
const float uIntensity = 1.57;
const float uOpacity = 1.;
const float uFade = 1.;
const float uShaderIntensity = 1.;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uSeed (wave.w)
#define uColorCore (coreTone)
#define uColorBody (tint)
#define uColorTail (deepTone)
#define TAU 6.283185307179586
vec4 material() {
  float across = 1.0 - abs(vV);
  float body = pow(clamp(across, 0.0, 1.0), max(uSharp, 0.05));
  float core = pow(clamp(across, 0.0, 1.0), max(uCore, 1.0));
  float phase = fract(vT * uPulseFreq + uTime * uPulseSpeed + vStrand * 0.37);
  float pulse = pow(1.0 - abs(phase * 2.0 - 1.0), 6.0) * uPulse;
  float flicker = snoise01(vec3(vT * uFlickerScale, uTime * uFlickerSpeed, vStrand * 5.1 + uSeed));
  flicker = mix(1.0, flicker, uFlicker);
  float energy = (body * (1.0 + pulse) + core * 1.6) * flicker;
  energy *= 1.0 - smoothstep(0.55, 1.0, vT);
  vec3 color = mix(uColorBody, uColorTail, smoothstep(0.15, 0.8, vT));
  color = mix(color, uColorCore, clamp(core + pulse * 0.7, 0.0, 1.0));
  color *= energy * uIntensity * uShaderIntensity;
  float alpha = clamp(energy, 0.0, 1.0) * uOpacity * uFade;
  if (alpha < 0.004) discard;
  color *= uGlobalGlow;
  color /= 1.0 + color * 0.18;
  return vec4(color, alpha);
}
`,

  // RendTendrilMaterial.js · TENDRIL
  wisp: `
const float uFade = 1.;
const float uOpacity = 1.;
const float uGlow = 1.;
const float uIntensity = 1.5;
const float uSoftEdge = 1.87;
const float uErode = .64;
const float uErodeScale = 3.2;
const float uErodeSpeed = 0.6;
const float uHead = .39;
const float uHeadWidth = 0.11;
const float uHeadRate = 0.67;
const float uHeadFade = .34;
const float uTailFade = 0.12;
const float uGlobalGlow = 1.;
#define uTime (wave.x)
#define uPulse (wave.z)
#define uCharge (wave.z*.28)
#define uColorRoot (tint)
#define uColorWarm (tint)
#define uColorCold (mix(tint,coreTone,.18))
#define uColorTip (mix(tint,coreTone,.32))
vec4 material() {
  float live = smoothstep(0.0, uTailFade, vClimb) * (1.0 - smoothstep(1.0 - uHeadFade, 1.0, vClimb));
  if (live < 0.004) discard;
  float a = clamp(1.0 - abs(vAcross), 0.0, 1.0);
  float across = pow(a, max(uSoftEdge, 0.05));
  float spine = pow(a, max(uSoftEdge, 0.05) * 5.0);
  float erode = snoise01(vec3(vAlong * uErodeScale, vClimb * uErodeScale * 0.5 - uTime * uErodeSpeed, vSeed * 23.0));
  erode = mix(1.0, erode, clamp(uErode, 0.0, 1.0));
  float at = fract(uTime * uHeadRate + vSeed * 13.7);
  float head = exp(-sq((vClimb - at) / max(uHeadWidth, 0.01))) * uHead;
  float energy = across * erode * live * (1.0 + uPulse * 0.5 + uCharge * 0.8);
  vec3 tone = mix(uColorWarm, uColorCold, vTone);
  vec3 color = mix(uColorRoot, tone, smoothstep(0.0, 0.35, vClimb));
  color = mix(color, uColorTip, smoothstep(0.45, 1.0, vClimb));
  color *= energy * uIntensity * uFade;
  color += uColorTip * (spine * 0.7 + head * 1.6) * erode * live * uIntensity * uFade;
  float alpha = clamp(energy + head * 0.6, 0.0, 1.0) * uFade * uOpacity;
  if (alpha < 0.003) discard;
  color *= uGlow * uGlobalGlow;
  color /= 1.0 + color * 0.12;
  return vec4(color, alpha);
}
`,
};
