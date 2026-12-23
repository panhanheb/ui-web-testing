// 3D gradient noise. Hash lattice corners without a lookup texture.
vec3 gradientAt(vec3 p) {
  p = fract(p * vec3(0.1031, 0.11369, 0.13787));
  p += dot(p, p.yzx + 19.19);
  vec3 g = fract((p.xxy + p.yzz) * p.zyx) * 2.0 - 1.0;
  return g * inversesqrt(max(0.001, dot(g, g)));
}

float perlin(vec3 p) {
  vec3 base = floor(p);
  vec3 f = fract(p);
  vec3 w = f*f*f * (f * (6.0*f - 15.0) + 10.0);
  const vec3 X = vec3(1,0,0), Y = vec3(0,1,0), Z = vec3(0,0,1);
  float a = mix(dot(gradientAt(base), f), dot(gradientAt(base+X), f-X), w.x);
  float b = mix(dot(gradientAt(base+Y), f-Y), dot(gradientAt(base+Y+X), f-Y-X), w.x);
  float c = mix(dot(gradientAt(base+Z), f-Z), dot(gradientAt(base+Z+X), f-Z-X), w.x);
  float d = mix(dot(gradientAt(base+Y+Z), f-Y-Z), dot(gradientAt(base+X+Y+Z), f-X-Y-Z), w.x);
  return 1.75 * mix(mix(a, b, w.y), mix(c, d, w.y), w.z);
}
