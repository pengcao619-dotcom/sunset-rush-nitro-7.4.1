// Reproducible public build for Sunset Rush Nitro 7.4.1-performance.
// Standalone HTML is generated from the source tree; soundtrack files are never read.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const src = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8');

const assetTags = [];
const maps = [
  ['asphalt', 'assets/asphalt.jpg', 'image/jpeg'],
  ['clouds', 'assets/clouds.webp', 'image/webp'],
  ['detail', 'assets/detail.webp', 'image/webp'],
  ['palm0', 'assets/palm0.webp', 'image/webp'],
  ['palm1', 'assets/palm1.webp', 'image/webp'],
  ['sky0', 'assets/sky0.webp', 'image/webp'],
  ['sky1', 'assets/sky1.webp', 'image/webp'],
  ['sky2', 'assets/sky2.webp', 'image/webp']
];
for (const [name, source, mime] of maps) {
  const data = `data:${mime};base64,${fs.readFileSync(path.join(__dirname, source)).toString('base64')}`;
  assetTags.push(`<script type="text/plain" id="tex-${name}">${data}</script>`);
}
for (let i = 0; i < 13; i++) {
  const card = path.join(__dirname, 'cards', `grid-${i}.webp`);
  if (fs.existsSync(card)) {
    const data = `data:image/webp;base64,${fs.readFileSync(card).toString('base64')}`;
    assetTags.push(`<script type="text/plain" id="tex-grid${i}">${data}</script>`);
  }
}

const modules = [
  'scene', 'scenery', 'road', 'race', 'gt', 'materials', 'facades', 'city',
  'landmarks', 'blossom', 'details', 'sculpt', 'drift-fx', 'nitro-fx',
  'weather', 'weather-fx', 'ambient', 'post', 'stage', 'display', 'menu',
  'input', 'layout', 'music', 'minimap', 'playlist', 'audio-settings',
  'career', 'powertrain', 'control'
];
const code = `import * as T from './node_modules/three/build/three.module.js';\n` +
  modules.map(part => src(`${part}.js`)).join('\n');
const result = esbuild.buildSync({
  stdin: { contents: code, resolveDir: __dirname, loader: 'js' },
  target: 'es2020', format: 'iife', bundle: true, write: false,
  minify: true, legalComments: 'none', charset: 'utf8'
});
const js = `/*\n${src('./node_modules/three/LICENSE')}\n*/\n${result.outputFiles[0].text}`;
new Function(js);
if (/<\/script/i.test(js)) throw Error('Script end in source');
let file = src('game.html')
  .replace('/*__LANDSCAPE__*/', () => [
    'landscape.css', 'arcade.css', 'tap.css', 'layout.css',
    'audio-settings.css', 'settings.css', 'playlist.css', 'career.css', 'minimap.css'
  ].map(src).join('\n'))
  .replace('<!--__ASSETS__-->', () => assetTags.join('\n'))
  .replace('/*__SCRIPT__*/', () => js);
if (!file.includes('id="tex-asphalt"') || !file.includes('data:image/jpeg;base64,') ||
    file.includes('/*__') || file.includes('<!--__ASSETS__-->')) throw Error('Incomplete game');
if (/data:audio\//i.test(file) || /Deja Vu|Dave Rodgers|DJ阿布|YG星月/i.test(file))
  throw Error('Unexpected soundtrack material in public build');
const output = path.join(__dirname, 'SunsetRush-Nitro-7.4.1-performance.html');
fs.writeFileSync(output, file);
console.log('Packed', output, Buffer.byteLength(file), 'bytes (no soundtrack)');
