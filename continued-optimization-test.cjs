// Continued 7.4.1 rendering optimization checks.
// These are source/logic checks only: no GPU or device FPS is claimed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const settings = read('audio-settings.js');
const settingsStart = settings.indexOf('function targetRenderDpr');
const settingsEnd = settings.indexOf('\nfunction syncDrivePrefs', settingsStart);
assert.ok(settingsStart >= 0 && settingsEnd > settingsStart, 'target render functions are present');
const renderFns = new Function('clamp', 'playfield', 'screen', settings.slice(settingsStart, settingsEnd) + '\nreturn {targetRenderDpr,renderScale};')(clamp, {dataset: {deviceTier: 'mid'}}, {width: 1080, height: 2400});
assert.equal(renderFns.targetRenderDpr('fast', 'mid', 1200), 1.5);
assert.equal(renderFns.targetRenderDpr('balanced', 'mid', 1200), 2);
assert.equal(renderFns.targetRenderDpr('cinematic', 'high', 1440), 3);
assert.equal(renderFns.targetRenderDpr('cinematic', 'mid', 1440), 2);
const fastScale = renderFns.renderScale(844, 390, 3, false, 'fast');
const balancedScale = renderFns.renderScale(844, 390, 3, false, 'balanced');
const cinematicScale = new Function('clamp', 'playfield', 'screen', settings.slice(settingsStart, settingsEnd) + '\nreturn renderScale;')(clamp, {dataset: {deviceTier: 'high'}}, {width: 1600, height: 2560})(844, 390, 3, false, 'cinematic');
assert.ok(fastScale <= 1.5 && fastScale >= .5, `fast target scale ${fastScale}`);
assert.ok(balancedScale <= 2 && balancedScale >= .5, `balanced target scale ${balancedScale}`);
assert.ok(cinematicScale <= 3 && cinematicScale >= 2, `cinematic target scale ${cinematicScale}`);

const stage = read('stage.js');
for (const token of [
  'shadowLastStamp', 'shadowDirty', 'shadowCadence', 'shadowNow-shadowLastStamp',
  'shadowLastSun.copy', 'renderer.render(scene,shadowCam)'
]) assert.ok(stage.includes(token), `stage includes ${token}`);
assert.match(stage, /if\(shadowDirty\|\|shadowNow-shadowLastStamp>=shadowCadence\)/);
const sceneryAt = stage.indexOf('function changeScenery(){');
assert.ok(sceneryAt >= 0 && stage.indexOf('shadowDirty=true', sceneryAt) >= 0, 'scenery changes invalidate shadows');

const weather = read('weather-fx.js');
assert.match(weather, /dirty:false/);
assert.match(weather, /p\.dirty=true/);
assert.match(weather, /if\(!p\.dirty&&p\.alive===0\)/);
assert.match(weather, /p\.alive=alive;p\.dirty=alive>0/);

for (const file of ['stage.js', 'audio-settings.js', 'weather-fx.js']) {
  assert.ok(fs.statSync(path.join(__dirname, file)).size > 1000, `${file} is non-empty`);
}
console.log('PASS continued optimization: explicit DPR targets, shadow cadence/dirty invalidation, weather empty-pool short circuit');
