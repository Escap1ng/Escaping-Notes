export const FLUID_DPR = 1.25
export const FLUID_FRAME_MS = 40
export const FLUID_BUDGET = 1.05e6

export const FLUID_VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

export const FLUID_FRAGMENT = `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_base;
uniform vec3 u_vein;
uniform vec3 u_tide;
uniform vec3 u_bloom;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + vec2(7.2, 3.1);
    a *= 0.5;
  }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = gl_FragCoord.xy / u_resolution.y * 3.0;
  float t = u_time * 0.14;
  vec2 drift = vec2(t * 0.22, -t * 0.15);

  vec2 q = vec2(fbm(p + drift), fbm(p + vec2(5.2, 1.3) - drift));
  vec2 r = vec2(
    fbm(p + q * 2.4 + vec2(1.7, 9.2) + vec2(t * 0.12, -t * 0.08)),
    fbm(p + q * 2.4 + vec2(8.3, 2.8) + vec2(-t * 0.09, t * 0.11))
  );
  float field = fbm(p + r * 2.8);

  float detail = fbm((p + r * 3.2) * 5.8 + q * 2.0 + vec2(-t * 0.35, t * 0.28));
  float contour = exp(-pow((field - 0.5) * 12.0, 2.0));
  float veins = smoothstep(0.37, 0.66, detail) * contour;

  float region = smoothstep(0.38, 0.66, field);
  vec3 tint = mix(u_vein, u_tide, smoothstep(0.40, 0.62, q.x));
  tint = mix(tint, u_bloom, smoothstep(0.55, 0.78, q.y + (r.x - 0.5) * 0.4));
  vec3 color = mix(u_base, tint, region);
  vec3 highlight = max(u_base, max(u_vein, max(u_tide, u_bloom)));
  color = mix(color, highlight, veins * 0.78);

  float depth = 1.0 - smoothstep(0.05, 0.95, uv.y);
  color = mix(u_base, color, mix(0.38, 0.98, depth));
  color += (hash(gl_FragCoord.xy) - 0.5) * 0.018;
  gl_FragColor = vec4(color, 1.0);
}
`

export function hexColor(value) {
  if (!/^#[\da-f]{6}$/i.test(value)) throw new Error(`Invalid fluid color: ${value}`)
  return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
}

export function createFluidRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
  if (!gl) return null
  const shaders = []
  const compile = (type, source) => {
    const shader = gl.createShader(type)
    if (!shader) return null
    shaders.push(shader)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
  }
  const vertex = compile(gl.VERTEX_SHADER, FLUID_VERTEX)
  const fragment = compile(gl.FRAGMENT_SHADER, FLUID_FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) {
    shaders.forEach((s) => gl.deleteShader(s))
    if (program) gl.deleteProgram(program)
    return null
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    shaders.forEach((s) => gl.deleteShader(s))
    gl.deleteProgram(program)
    return null
  }
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.useProgram(program)
  const position = gl.getAttribLocation(program, 'a_position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const uniforms = Object.fromEntries(['resolution', 'time', 'base', 'vein', 'tide', 'bloom'].map((name) =>
    [name, gl.getUniformLocation(program, `u_${name}`)]))
  return {
    resize(width, height, dpr = 1, budget = FLUID_BUDGET) {
      const scale = Math.min(dpr, FLUID_DPR, Math.sqrt(budget / Math.max(1, width * height)))
      canvas.width = Math.max(1, Math.round(width * scale))
      canvas.height = Math.max(1, Math.round(height * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw(seconds, palette) {
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height)
      gl.uniform1f(uniforms.time, seconds)
      gl.uniform3fv(uniforms.base, palette[0])
      gl.uniform3fv(uniforms.vein, palette[1])
      gl.uniform3fv(uniforms.tide, palette[2])
      gl.uniform3fv(uniforms.bloom, palette[3])
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      shaders.forEach((s) => gl.deleteShader(s))
      gl.deleteProgram(program)
    },
  }
}
