// 4.0.0 map micro-details: all 13 themes place geometry, stay under instance
// budgets, react to quality, animate the bamboo wheel, and stay wired in stage.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(__dirname + '/' + file, 'utf8');
class Geo { constructor(...a) { this.args = a; } }
const T = { TorusGeometry: Geo, CylinderGeometry: Geo, SphereGeometry: Geo };
class Bodywork {
  box() {} rod() {} ell() {} facet() {} part() {}
  finish() { return {}; }
}
const surface = () => []; const shade = () => ({}); const unif = v => ({ value: v }); const V = (...a) => a;
const rand = () => { let i = 0; return () => ((i++ * 37 + 11) % 100) / 100; };
const batches = [];
const batch = (g, m, max) => {
  const place = (...args) => { if (place.calls.length < max) place.calls.push(args); };
  place.calls = []; place.max = max; batches.push(place); return place;
};
const route = { theme: 'coast', seed: 123, pyramids: null };
const createDetails = new Function('T', 'shade', 'shellV', 'shellF', 'unif', 'V', 'surface', 'Bodywork', 'rand', 'PI', 'TAU', 'batch', 'route', read('details.js') + '\nreturn createDetails;')(
  T, shade, '', '', unif, V, surface, Bodywork, rand, Math.PI, Math.PI * 2, batch, route
);
const details = createDetails({}, {}, batch);
const sceneSource = read('scene.js');
const expected = [...sceneSource.matchAll(/addCircuit\('[^']+','([a-z]+)'/g)].map(m => m[1]).concat(['coast', 'bay', 'desert']);
assert.equal(expected.length, 13);
assert.deepEqual([...details.themes].sort(), [...expected].sort(), 'all 13 themes have detail fixtures');
const at = u => Math.sin(u * .04) * 6, orient = u => Math.sin(u * .03) * .2;
const run = (theme, quality, time = 4, pos = 250) => {
  for (const b of batches) b.calls.length = 0;
  route.theme = theme; route.pyramids = theme === 'pyramid' ? [{ start: 600, launch: 900 }] : null;
  details.update(pos, at, orient, time, quality);
  return batches.reduce((n, b) => n + b.calls.length, 0);
};
for (const theme of expected) {
  const count = run(theme, 'ultra');
  assert.ok(count > 0, theme + ' places roadside details');
  for (const b of batches) {
    assert.ok(b.calls.length <= b.max, theme + ' respects instance budget');
    for (const call of b.calls) {
      assert.ok(call.length >= 3 && call.length <= 9, 'placement has position and optional rotation/scale');
      for (const v of call) assert.ok(Number.isFinite(v), theme + ' finite placement');
    }
  }
}
// Balanced trims one row in four; fast halves the rows but still leaves landmarks.
for (const theme of ['coast', 'snow', 'lava']) {
  const high = run(theme, 'ultra'), balanced = run(theme, 'balanced'), fast = run(theme, 'fast');
  assert.ok(balanced > 0 && balanced < high, theme + ' balanced detail density: ' + balanced + ' < ' + high);
  assert.ok(fast > 0 && fast < balanced, theme + ' fast detail density: ' + fast + ' < ' + balanced);
}
// The bamboo water wheel spins with time while its frame stays upright.
run('bamboo', 'ultra', 2); const a = batches.map(b => b.calls.map(c => c[7] || 0));
run('bamboo', 'ultra', 4); const b = batches.map(b => b.calls.map(c => c[7] || 0));
assert.ok(a.flat().some(v => v !== 0) && JSON.stringify(a) !== JSON.stringify(b), 'bamboo wheel animates');
// Pyramid ruins avoid the stunt pyramid footprint.
route.theme = 'pyramid'; route.pyramids = [{ start: 0, launch: 99999 }];
for (const b of batches) b.calls.length = 0;
details.update(250, at, orient, 4, 'ultra');
assert.equal(batches.reduce((n, b) => n + b.calls.length, 0), 0, 'pyramid footprint keeps ruins clear');
// Wiring in stage and both builds.
assert.match(read('stage.js'), /createDetails\(scene,U,batch\)/);
assert.match(read('stage.js'), /details\.update\(pos,at,orient,time,quality\)/);
for (const file of ['build-performance.cjs']) assert.match(read(file), /'details'/, file + ' packs details');
console.log('PASS 4.0.0 map details: 13 theme fixtures, budgets, fast density, wheel animation, pyramid clearance, wiring');
