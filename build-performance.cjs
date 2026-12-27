// Reproducible public build for Sunset Rush Nitro 7.4.1-performance.
// Standalone HTML is generated from the source tree; only the three original masters are embedded.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const src = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8');

const assetTags = [];
const maps = [
  ['asphalt', 'assets/asphalt.jpg', 'image/jpeg'],
  ['clouds', 'assets/clouds.webp', 'image/webp'],
  ['detail', 'assets/detail.webp', 'image/webp'],
  ['starport', 'assets/starport.webp', 'image/webp'],
];
for (const [name, source, mime] of maps) {
  const data = `data:${mime};base64,${fs.readFileSync(path.join(__dirname, source)).toString('base64')}`;
  assetTags.push(`<script type="text/plain" id="tex-${name}">${data}</script>`);
}
const songs = ['霓虹点火','潮汐航线','极限追击'];
for (const [i,title] of songs.entries()) {
  const file = fs.readFileSync(path.join(__dirname,'音乐',title+'.mp3'));
  assetTags.push(`<script type="text/plain" id="song-${i}" data-title="${title}">data:audio/mpeg;base64,${file.toString('base64')}</script>`);
}

const modules = [
  'scene', 'scenery', 'road', 'events', 'maneuvers', 'race', 'gt', 'materials', 'drift-fx', 'impact-fx', 'nitro-fx',
  'weather', 'weather-fx', 'ambient', 'post', 'starport', 'stage', 'display', 'menu',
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
    'audio-settings.css', 'settings.css', 'playlist.css', 'career.css', 'minimap.css', 'events.css'
  ].map(src).join('\n'))
  .replace('<!--__ASSETS__-->', () => assetTags.join('\n'))
  .replace('/*__SCRIPT__*/', () => js);
if (!file.includes('id="tex-asphalt"') || !file.includes('data:image/jpeg;base64,') ||
    file.includes('/*__') || file.includes('<!--__ASSETS__-->')) throw Error('Incomplete game');
if ((file.match(/data:audio\/mpeg;base64,/g)||[]).length!==songs.length || Buffer.byteLength(file)>16*1024*1024)
  throw Error('Missing soundtrack or oversized standalone HTML');
const output = path.join(__dirname, 'SunsetRush-Nitro-7.4.1-performance.html');
fs.writeFileSync(output, file);
console.log('Packed', output, Buffer.byteLength(file), 'bytes, original tracks:',songs.length);
