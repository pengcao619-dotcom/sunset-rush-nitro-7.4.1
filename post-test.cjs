// Quality-tier cinematic post pipeline checks with a stubbed Three renderer.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(__dirname + '/' + file, 'utf8');
class Scene { constructor() { this.children = []; } add(o) { this.children.push(o); } }
class ShaderMaterial { constructor(o) { Object.assign(this, o); } }
class DepthTexture { constructor(w, h) { this.width = w; this.height = h; this.disposed = 0; } dispose() { this.disposed++; } }
class WebGLRenderTarget {
  constructor(w, h, o = {}) { this.width = w; this.height = h; this.samples = o.samples || 0; this.options = o; this.type = o.type; this.texture = { id: w + 'x' + h }; this.depthTexture = null; this.disposed = 0; }
  dispose() { this.disposed++; }
}
class Vector2 { constructor(x = 0, y = 0) { this.x = x; this.y = y; } set(x, y) { this.x = x; this.y = y; return this; } }
const T = {
  OrthographicCamera: class { constructor(...a) { this.args = a; } },
  Scene, PlaneGeometry: class { constructor(w, h) { this.w = w; this.h = h; } },
  Mesh: class { constructor(g, m) { this.geometry = g; this.material = m; } },
  ShaderMaterial, WebGLRenderTarget, DepthTexture, Vector2,
  LinearFilter: 1006, NearestFilter: 1003, HalfFloatType: 1016, UnsignedByteType: 1009, UnsignedIntType: 1014, DepthFormat: 1026
};
const createPost = new Function('T', read('post.js') + '\nreturn createPost;')(T);
const renderer = {
  width: 1600, height: 800, target: 'unset', calls: [],
  capabilities: { isWebGL2: true },
  extensions: { has: name => name === 'EXT_color_buffer_float' },
  getDrawingBufferSize(v) { return v.set(this.width, this.height); },
  setRenderTarget(t) { this.target = t; },
  render(scene, cam) { this.calls.push({ scene, cam, target: this.target, material: scene.children?.[0]?.material }); }
};
const post = createPost(renderer);
const scene3d = { name: 'world' }, cam3d = { name: 'camera', near: .12, far: 1600 };
// Fast: bypass every render target and post pass.
post.configure('fast');
assert.equal(post.enabled, false);
renderer.calls.length = 0; post.render(scene3d, cam3d);
assert.equal(renderer.calls.length, 1);
assert.equal(renderer.calls[0].scene, scene3d);
assert.equal(renderer.calls[0].target, null);
// Balanced: scene + SSAO + prefilter + 4 blur passes + composite + FXAA.
post.configure('balanced');
assert.equal(post.enabled, true);
assert.equal(post.hdr, true); assert.equal(post.depth, true);
renderer.calls.length = 0; post.render(scene3d, cam3d);
assert.equal(renderer.calls.length, 9, 'scene + SSAO + prefilter + 2x(H+V) + composite + FXAA');
assert.equal(renderer.calls[0].scene, scene3d);
const target = renderer.calls[0].target;
assert.ok(target instanceof WebGLRenderTarget);
assert.equal(target.width, 1600); assert.equal(target.height, 800);
assert.equal(target.samples, 0, 'scene target uses FXAA instead of MSAA');
assert.equal(target.type, T.HalfFloatType, 'scene target is half-float HDR');
assert.ok(target.depthTexture instanceof DepthTexture, 'scene target owns a depth texture');
const aoTarget = renderer.calls[1].target;
assert.equal(aoTarget.width, 800); assert.equal(aoTarget.height, 400);
const bloomTargets = renderer.calls.slice(2, 7).map(c => c.target);
assert.ok(bloomTargets.every(t => t.width === 400 && t.height === 200));
const ldrTarget = renderer.calls[7].target;
assert.equal(ldrTarget.width, 1600); assert.equal(ldrTarget.height, 800);
assert.equal(ldrTarget.type, T.UnsignedByteType);
assert.equal(renderer.calls[8].target, null, 'FXAA writes to the canvas');
const comp = renderer.calls[7].material;
assert.equal(comp.uniforms.strength.value, .18);
assert.equal(comp.uniforms.saturation.value, 1.00);
assert.equal(comp.uniforms.tScene.value, target.texture);
assert.equal(comp.uniforms.tAO.value, aoTarget.texture);
assert.equal(comp.uniforms.tDepth.value, target.depthTexture);
assert.ok(comp.uniforms.aoStrength.value > 0 && comp.uniforms.sharpness.value > 0);
assert.ok(comp.uniforms.god.value > 0 && comp.uniforms.motion.value === 0, 'gameplay keeps zero speed blur');
assert.equal(comp.uniforms.dof.value, 0, 'driving presets keep deep focus');
assert.match(read('post.js'), /corridor=/, 'speed blur protects the central road');
// Adaptive resolution trims AO and shafts before disabling them at the floor.
post.configure('balanced', .6);
assert.ok(comp.uniforms.aoStrength.value < .55);
assert.ok(comp.uniforms.god.value < .26);
// Ultra: stronger HDR grade, deep focus and no MSAA. Targets are format-compatible, so
// switching quality reuses them instead of reallocating GPU memory mid-race.
const oldTarget = target;
post.configure('ultra');
renderer.calls.length = 0; post.render(scene3d, cam3d);
assert.equal(oldTarget.disposed, 0, 'quality switch reuses compatible targets');
const ultraTarget = renderer.calls[0].target;
assert.equal(ultraTarget, oldTarget);
assert.equal(ultraTarget.samples, 0);
assert.equal(renderer.calls[7].material.uniforms.strength.value, .26);
assert.equal(renderer.calls[7].material.uniforms.saturation.value, 1.025);
// Resize rebuilds targets at the new drawing-buffer size.
renderer.width = 1280; renderer.height = 720;
renderer.calls.length = 0; post.render(scene3d, cam3d);
assert.ok(ultraTarget.disposed >= 1, 'resize disposes previous targets');
assert.ok(ultraTarget.depthTexture.disposed >= 1, 'resize disposes the old depth texture');
assert.equal(renderer.calls[0].target.width, 1280);
assert.equal(renderer.calls[0].target.height, 720);
assert.equal(renderer.calls[1].target.width, 640);
assert.equal(renderer.calls[1].target.height, 360);
assert.equal(renderer.calls[2].target.width, 320);
assert.equal(renderer.calls[2].target.height, 180);
// Every smoothstep in the post shaders ascends.
for (const m of read('post.js').matchAll(/smoothstep\(([\d.]+),([\d.]+),/g)) assert.ok(+m[1] < +m[2], m[0]);
// Wiring and tier-specific shader detail.
const stage = read('stage.js');
assert.match(stage, /const post=createPost\(renderer\)/);
assert.match(stage, /post\.configure\(quality,adaptive\)/);
assert.match(stage, /post\.render\(scene,camera,\{/);
assert.match(stage, /renderer\.render\(scene,camera\)/, 'high-quality wet planar reflection uses a guarded secondary scene pass');
assert.match(stage, /U\.fine\.value=fine/);
assert.match(stage, /shadowFactor/);
assert.match(stage, /WebGLCubeRenderTarget/);
assert.match(read('materials.js'), /float shadowFactor\(vec3 p\)/);
assert.match(read('materials.js'), /textureLod\(envCube/);
assert.match(stage, /mirrorTick%2===0/);
assert.match(stage, /scene.scale.y=-1/);
assert.match(read('materials.js'), /mirrorMatrix\*vec4/);
assert.match(read('facades.js'), /shadowFactor\(wp/);
for (const file of ['build-performance.cjs']) assert.match(read(file), /['\"]post['\"],\s*['\"]stage['\"]/, file + ' packs post');
const settings = read('audio-settings.js');
assert.match(settings, /泛光/);
console.log('PASS 7.4.0 cinematic post: HDR scene target, SSAO, bloom, zero gameplay motion blur, deep focus, FXAA, shadow/cube wiring, resize disposal');
