#include <particle_noise>

attribute vec4 aSeed;
uniform float uTime, uAngle, uMorph, uScale, uSize, uForce;
uniform int uMode;
uniform vec3 uPointer;
varying float vLight, vAccent;

const float TAU = 6.28318530718;
mat2 turn(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, s, -s, c);
}

vec3 shell(float t) {
  vec3 p = position;
  vec3 drift = vec3(t * 0.24, sin(t * 0.5), t * 0.18);
  float swell = perlin(p * uScale + drift);
  float ripple = perlin(p * uScale * 2.6 + swell * 0.46 - drift);
  float morph = uMorph * (uMode == 5 ? 1.65 : 1.0);
  // Warp the surface tangentially too, concentrating points along its folds.
  p.yz = turn(morph * (0.51 * swell + 0.15 * ripple)) * p.yz;
  p.xz = turn(p.y * 0.52 + morph * 0.43 * ripple) * p.xz;
  float radius = 1.0 + 0.037 * sin(1.8 * t) + morph * (0.25 * swell + 0.075 * ripple);
  float scatter = pow(0.5 - 0.5 * cos(0.92 * t), 3.0) * smoothstep(0.36, 0.68, aSeed.x);
  float halo = pow(aSeed.z, 9.0);
  radius += morph * (scatter * (0.42 + 0.36 * swell) + halo * (aSeed.y - 0.34) * 0.47);
  p.xz = turn(uAngle) * p.xz;
  p.xy = turn(0.36 + 0.17 * sin(t * 0.6)) * p.xy;
  vLight = (0.43 + 0.64 * smoothstep(-0.65, 0.65, p.z))
         * (1.10 + 0.42 * ripple - 0.24 * p.x + 0.20 * p.y)
         * (1.0 - 0.42 * halo) * (1.0 - 0.6 * scatter);
  return p * radius;
}

vec3 stream(float t) {
  // Each sheet folds in depth. Its two ends fade out before the stream wraps.
  float layer = aSeed.x < 0.86 ? 1.0 : -1.0;
  float x = (fract(aSeed.y + 0.059 * t) - 0.5) * 5.6;
  float v = aSeed.z * 2.0 - 1.0;
  float phase = 1.45 * x - 0.65 + 0.42 * sin(t * 0.85);
  float twist = 2.2 * x - 0.8 * t + 2.1 * v;
  vec3 p = vec3(x, 0.43 * sin(phase) + 0.23 * x, layer * cos(phase * 0.72));
  // Compress the centre of the foreground sheet into a luminous curling edge.
  p.y += 0.16 * sin(twist) + v * (0.15 + 0.13 * sin(phase + t));
  p.z += 0.34 * cos(twist) + v * 0.42;
  if (layer < 0.0) p.y += 0.36 * cos(2.0 * x + t) + 0.22 * v;
  if (uMode == 1) {
    p.y += 0.52 * sin(2.2 * x + 4.0 * v + t) - 0.2 * x;
  } else if (uMode == 4) {
    p.yz = turn(x * 1.4 + t) * vec2(v * 0.7, 0.28 * layer);
  }
  p.yz = turn(0.22 * sin(uAngle + x)) * p.yz;
  float fold = perlin(p * uScale + vec3(0.0, -t * 0.35, t * 0.27));
  p.xy += uMorph * (vec2(0.12, 0.22) * fold + position.xy * (0.015 + 0.29 * pow(abs(v), 5.0)));
  vLight = (1.0 - smoothstep(1.62, 2.76, abs(x))) * (1.0 - 0.50 * abs(v))
         * mix(0.61, 1.38, smoothstep(-1.1, 0.8, p.z));
  return p;
}

vec3 spiral(float t) {
  float r = sqrt(aSeed.y);
  float spread = uMode == 2 ? 0.12 : 0.55;
  float phase = floor(aSeed.z * 4.0) * TAU / 4.0 - 5.3 * r + uAngle + position.y * spread;
  vec3 p = vec3(turn(phase) * vec2(r * 1.8, 0.0), (0.6 - r) * 1.5);
  p += spread * uMorph * (position + perlin(p * uScale - vec3(t * 0.28)));
  p.yz = turn(0.77) * p.yz;
  p.xy = turn(0.4) * p.xy;
  vLight = 1.0 - smoothstep(0.4, 1.1, r);
  return p;
}

// The calm, slowly turning core inside the rings.
vec3 core(float t) {
  vec3 p = position;
  p.xz = turn(uAngle) * p.xz;
  p.xy = turn(0.36) * p.xy;
  vLight = 0.35 + 0.7 * smoothstep(-0.65, 0.65, p.z);
  return p * (0.86 + 0.09 * uMorph * perlin(position * uScale + vec3(0.0, t * 0.4, 0.0)));
}

vec3 orbit(float t) {
  // Three tilted rings. Inner rings turn faster and the middle one runs backwards.
  float pick = (aSeed.x - 0.4) / 0.558 * 3.0;
  float ring = min(2.0, floor(pick));
  float way = ring == 1.0 ? -1.0 : 1.0;
  float angle = way * (aSeed.y * TAU + uAngle * (2.6 - 0.6 * ring)) + ring * 2.1;
  float spread = aSeed.z * 2.0 - 1.0;
  float radius = 1.2 + 0.32 * ring + 0.13 * spread * abs(spread);
  vec3 p = vec3(cos(angle) * radius, 0.05 * spread * sin(aSeed.w * 40.0), sin(angle) * radius);
  p.yz = turn(0.34 + 0.13 * ring + 0.05 * sin(t)) * p.yz;
  p.xy = turn(ring == 1.0 ? -0.5 : 0.3 + 0.12 * ring) * p.xy;
  // Each ring has a bright head with a tail that fades behind it.
  float tail = pow(aSeed.y, 5.0) * (1.0 - smoothstep(0.985, 1.0, aSeed.y));
  vLight = (0.5 + 1.5 * tail) * mix(0.5, 1.25, smoothstep(-1.2, 1.2, p.z));
  vAccent = ring == 1.0 ? 0.85 : 0.6 * tail;
  return p;
}

void main() {
  float t = uTime;
  vec3 p;
  vAccent = 0.0;
  if (uMode == 7 && aSeed.x <= 0.958) {
    if (aSeed.x < 0.4) p = core(t);
    else p = orbit(t);
  } else if (uMode == 2 || uMode == 3) {
    p = spiral(t);
  } else if (uMode == 1 || uMode == 4) {
    p = stream(t);
  } else if (uMode == 6 || aSeed.x > 0.958) {
    p = position * vec3(3.3, 1.9, 1.8) * (0.44 + 0.68 * aSeed.y);
    p.xz = turn(uAngle * 0.36) * p.xz;
    p.y += 0.22 * sin(t + aSeed.z * TAU);
    vLight = 0.42;
  } else if (aSeed.x < 0.68 || uMode == 5) {
    p = shell(t);
  } else {
    p = stream(t);
  }

  p.xz = turn(0.115 * uPointer.x) * p.xz;
  p.yz = turn(-0.105 * uPointer.y) * p.yz;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec2 target = uPointer.xy * (-mv.z) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  vec2 delta = target - mv.xy;
  mv.xy += uForce * uPointer.z * delta * exp(-3.2 * dot(delta, delta));
  gl_Position = projectionMatrix * mv;
  float depth = 5.1 / -mv.z;
  float size = uSize * depth * (0.96 + 0.86 * pow(aSeed.w, 2.4));
  gl_PointSize = max(1.65, size);
  vLight *= (0.54 + 0.82 * aSeed.w) * min(1.0, size / 1.46);
}
