import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { FLUID_FRAGMENT, FLUID_BUDGET, hexColor } from '../src/lib/fluid.js'
const src = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
test('双主题静态降级存在且各自小于 200 KB', () => {
  const css = src('src/styles/site.css')
  for (const name of ['light', 'deep']) {
    assert.ok(css.includes(`url('/fluid-${name}.webp')`))
    const file = new URL(`../public/fluid-${name}.webp`, import.meta.url)
    const bytes = readFileSync(file)
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    assert.ok(statSync(file).size > 1000 && statSync(file).size <= 200000)
  }
  assert.notDeepEqual(readFileSync(new URL('../public/fluid-light.webp', import.meta.url)), readFileSync(new URL('../public/fluid-deep.webp', import.meta.url)))
})
test('背景固定在视口，静态与 WebGL 使用同一颜色主题', () => {
  const fluid = src('src/components/FluidVeil.vue')
  assert.match(fluid, /position: fixed/)
  assert.match(fluid, /'--fluid-base', '--fluid-vein', '--fluid-tide', '--fluid-bloom'/)
  assert.match(fluid, /getPropertyValue\(key\)/)
  assert.match(fluid, /webglcontextlost/)
  assert.match(fluid, /webglcontextrestored/)
  assert.match(fluid, /'static'/)
})
test('四种流体色均进入着色器，底部色带保留渐淡', () => {
  const renderer = src('src/lib/fluid.js')
  for (const [i, name] of ['base', 'vein', 'tide', 'bloom'].entries()) {
    assert.ok(FLUID_FRAGMENT.includes(`uniform vec3 u_${name};`))
    assert.ok(renderer.includes(`gl.uniform3fv(uniforms.${name}, palette[${i}])`))
  }
  assert.match(FLUID_FRAGMENT, /smoothstep\(0\.05, 0\.95, uv\.y\)/)
  const broken = renderer.replace('gl.uniform3fv(uniforms.tide, palette[2])', '')
  assert.notEqual(broken, renderer)
  assert.ok(!broken.includes('gl.uniform3fv(uniforms.tide, palette[2])'))
})
test('流体着色器保留双域扭曲与细脉络，画布按像素预算封顶', () => {
  const renderer = src('src/lib/fluid.js')
  assert.equal(FLUID_BUDGET, 1.05e6)
  assert.match(FLUID_FRAGMENT, /for \(int i = 0; i < 5; i\+\+\)/)
  assert.match(FLUID_FRAGMENT, /vec2 r = vec2\(/)
  assert.match(FLUID_FRAGMENT, /\* 5\.8 \+ q \* 2\.0/)
  assert.match(FLUID_FRAGMENT, /contour = exp\(-pow\(\(field - 0\.5\) \* 12\.0, 2\.0\)\)/)
  assert.match(renderer, /Math\.min\(dpr, FLUID_DPR, Math\.sqrt\(budget \/ Math\.max\(1, width \* height\)\)\)/)
  const broken = renderer.replace('Math.min(dpr, FLUID_DPR, Math.sqrt(budget', 'Math.min(dpr, FLUID_DPR, Math.sqrt(0 * budget')
  assert.notEqual(broken, renderer)
  assert.doesNotMatch(broken, /Math\.min\(dpr, FLUID_DPR, Math\.sqrt\(budget/)
})
test('流体颜色解析使用真实通道值并拒绝非法主题令牌', () => {
  assert.deepEqual(hexColor('#afe0de'), [175 / 255, 224 / 255, 222 / 255])
  assert.deepEqual(hexColor('#FFFFFF'), [1, 1, 1])
  for (const value of ['', '#fff', '#gggggg', 'transparent']) {
    assert.throws(() => hexColor(value), /Invalid fluid color/)
  }
})
test('负向对照：降级资源漏挂能被同一判据识别', () => {
  const css = src('src/styles/site.css')
  const broken = css.replace("url('/fluid-light.webp')", 'none')
  assert.notEqual(broken, css)
  assert.equal(broken.includes("url('/fluid-light.webp')"), false)
})
