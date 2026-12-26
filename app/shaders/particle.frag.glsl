uniform vec3 uColor, uAccent;
uniform float uOpacity;
varying float vLight, vAccent;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float coverage = 1.0 - smoothstep(0.018, 0.25, dot(d, d));
  gl_FragColor = vec4(mix(uColor, uAccent, vAccent), clamp(coverage * uOpacity * vLight, 0.0, 1.0));
  #include <colorspace_fragment>
}
