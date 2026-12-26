/* Sunset Rush minimap — standalone, offline, and explicitly driven by the game.
 * Integration inside the game's shared scope (after display/menu/input/layout):
 *   RushMinimap.init({ parent: $('hud'), game: playfield });
 *   RushMinimap.setTrack(route, { index: track, turnScale });
 *   RushMinimap.update(race, { state, menu });
 * Call setTrack after selectCourse assigns route; update once after showHUD in
 * frame/startRace and after setState; resize after fitControlLayout. No own loop.
 * Include minimap.css after the game's other CSS. No network or engine patches.
 */
(function (host) {
  'use strict';
  if (host.RushMinimap && host.RushMinimap.version === '1.0.0') return;

  const doc = host.document;
  const TAU = Math.PI * 2;
  const DEFAULT_TURN_SCALE = 0.00362;
  const CHROME = 42;
  const ROAD_COLORS = ['#77ecff', '#ffc65d', '#7bafff', '#fff2d3', '#fc8edb', '#b8a0ff', '#a6b7cf'];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const finite = (n, fallback = 0) => Number.isFinite(Number(n)) ? Number(n) : fallback;
  const clock = () => host.performance ? host.performance.now() : Date.now();
  const cache = new WeakMap();
  let options = {}, panel = null, canvas = null, ctx = null, backing = null;
  let game = null, parent = null, ownPanel = false, route = null, geometry = null, trackIndex = -1;
  let frameRace = null, frameState = 'home', frameMenu = true;
  let active = false, blocked = false, needsLayout = true, pendingResize = 0;
  let ro = null, mo = null, width = 0, height = 0, dpr = 1, fit = null;
  let position = null, paintAt = -Infinity, paints = 0, staticBuilds = 0, geometryBuilds = 0;
  let nameNode = null, lengthNode = null, modeNode = null, progressNode = null;
  let lastError = '', lastPercent = -1;
  const playerPose = {}, rivalPose = {};

  // This is scene.js curve(), including each bend's optional ramp in metres.
  // The generated quarter turns in scene.js have integral PI/2 / turnScale.
  function curvature(bends, s) {
    for (const b of bends) {
      if (s < b[0]) return 0;
      if (s < b[1]) return b[2] * Math.min(1, (s - b[0]) / b[3], (b[1] - s) / b[3]);
    }
    return 0;
  }

  function routeSpec(source, config = {}) {
    if (!source || !Array.isArray(source.bends)) throw new TypeError('Minimap track needs a bends array');
    const length = finite(source.km, NaN) * 1000;
    if (!(length > 0 && length <= 100000)) throw new RangeError('Minimap track needs a positive length in km');
    const turnScale = finite(config.turnScale, DEFAULT_TURN_SCALE);
    if (!(turnScale > 0 && turnScale < 1)) throw new RangeError('Invalid minimap turnScale');
    const step = clamp(finite(config.sampleStep, 2), 1, 4);
    let previousEnd = 0;
    const bends = source.bends.map(b => {
      if (!Array.isArray(b) || b.length < 3) throw new TypeError('Invalid minimap bend');
      const start = Number(b[0]), end = Number(b[1]), value = Number(b[2]);
      const ramp = b[3] ? Number(b[3]) : 63;
      if (![start, end, value, ramp].every(Number.isFinite) || start < previousEnd ||
          start < 0 || end <= start || end > length || ramp <= 0) throw new RangeError('Invalid minimap bend bounds');
      previousEnd = end;
      return [start, end, value, ramp];
    });
    return { length, turnScale, step, bends };
  }

  // Persistent plan view: positive curve turns right, initial forward points up.
  // Integrate heading, not the renderer's camera-relative lateral displacement.
  // Simpson integration at <=2 m by default is accurate through tight S bends.
  function makeGeometry(spec) {
    const {length, turnScale, step, bends} = spec;
    const knots = [0, length];
    for (let z = step; z < length; z += step) knots.push(z);
    for (const [a, b, , ramp] of bends) {
      const shoulder = Math.min(ramp, (b - a) / 2);
      knots.push(a, a + shoulder, b - shoulder, b);
    }
    knots.sort((a, b) => a - b);
    const distances = knots.filter((z, i) => !i || z - knots[i - 1] > 1e-8);
    const count = distances.length;
    const s = Float64Array.from(distances), x = new Float64Array(count), y = new Float64Array(count);
    const heading = new Float64Array(count);
    let minX = 0, maxX = 0, minY = 0, maxY = 0;
    for (let i = 1; i < count; i++) {
      const ds = s[i] - s[i - 1];
      const k0 = curvature(bends, s[i - 1]), k1 = curvature(bends, s[i]);
      const h0 = heading[i - 1], hm = h0 + turnScale * ds * (3 * k0 + k1) / 8;
      const h1 = h0 + turnScale * ds * (k0 + k1) / 2;
      heading[i] = h1;
      x[i] = x[i - 1] + ds * (Math.sin(h0) + 4 * Math.sin(hm) + Math.sin(h1)) / 6;
      y[i] = y[i - 1] - ds * (Math.cos(h0) + 4 * Math.cos(hm) + Math.cos(h1)) / 6;
      minX = Math.min(minX, x[i]); maxX = Math.max(maxX, x[i]);
      minY = Math.min(minY, y[i]); maxY = Math.max(maxY, y[i]);
    }
    return {length, turnScale, step, s, x, y, heading, bounds: {minX, maxX, minY, maxY}};
  }

  function buildTrack(source, config) { return makeGeometry(routeSpec(source, config)); }

  // Shared interpolation for player, rivals, and tests. Positive lateral metres
  // follow the route's right normal; headingOffset is the car's nose yaw in rad.
  function locate(g, distance, lateral = 0, headingOffset = 0, out = {}) {
    if (!g) return null;
    const z = clamp(finite(distance), 0, g.length);
    let lo = 0, hi = g.s.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >>> 1;
      if (g.s[mid] <= z) lo = mid; else hi = mid;
    }
    const f = (z - g.s[lo]) / (g.s[hi] - g.s[lo]);
    const angle = g.heading[lo] + (g.heading[hi] - g.heading[lo]) * f;
    const dx = finite(lateral);
    out.x = g.x[lo] + (g.x[hi] - g.x[lo]) * f + dx * Math.cos(angle);
    out.y = g.y[lo] + (g.y[hi] - g.y[lo]) * f + dx * Math.sin(angle);
    out.heading = angle + finite(headingOffset);
    out.roadHeading = angle; out.z = z; out.progress = z / g.length;
    return out;
  }

  function text(node, value) { if (node && node.textContent !== value) node.textContent = value; }
  function element(value, fallback) { return typeof value === 'string' ? doc.querySelector(value) : value || fallback; }
  function part(className, tag = 'span') {
    let node = panel.querySelector('.' + className);
    if (!node) { node = doc.createElement(tag); node.className = className; panel.appendChild(node); }
    return node;
  }
  function getDpr() { return clamp(finite(host.devicePixelRatio, 1), 1, clamp(finite(options.maxDpr, 2), 1, 3)); }
  function mapMode() { return game?.dataset.navigation || 'follow'; }
  function isVisible() {
    return !!(active && geometry && panel && game && !game.hidden && !parent.hidden && mapMode() !== 'off' &&
      !doc.hidden && game.dataset.graphics !== 'lost');
  }

  function init(config = {}) {
    if (!doc) return false;
    if (panel) return true;
    options = {...config};
    parent = element(config.parent, doc.getElementById('hud'));
    game = element(config.game, doc.getElementById('game'));
    if (!parent || !game || typeof parent.appendChild !== 'function') return false;
    panel = doc.getElementById('rushMinimap');
    if (panel && !panel.classList.contains('rush-minimap')) { panel = null; return false; }
    ownPanel = !panel;
    if (!panel) {
      panel = doc.createElement('aside'); panel.id = 'rushMinimap'; panel.className = 'rush-minimap';
      parent.appendChild(panel);
    }
    panel.hidden = true; panel.setAttribute('role', 'img');
    panel.setAttribute('aria-label', '实时赛道小地图');
    let header = panel.querySelector('.rush-minimap__header');
    if (!header) { header = doc.createElement('div'); header.className = 'rush-minimap__header'; panel.appendChild(header); }
    nameNode = part('rush-minimap__name'); lengthNode = part('rush-minimap__length');
    header.appendChild(nameNode); header.appendChild(lengthNode);
    canvas = part('rush-minimap__canvas', 'canvas'); canvas.setAttribute('aria-hidden', 'true');
    let footer = panel.querySelector('.rush-minimap__footer');
    if (!footer) { footer = doc.createElement('div'); footer.className = 'rush-minimap__footer'; panel.appendChild(footer); }
    modeNode = part('rush-minimap__mode'); progressNode = part('rush-minimap__progress');
    footer.appendChild(modeNode); footer.appendChild(progressNode);
    ctx = canvas.getContext('2d', {alpha: true});
    if (!ctx) { destroy(); return false; }
    backing = doc.createElement('canvas');
    if (host.ResizeObserver) {
      ro = new host.ResizeObserver(requestResize);
      ro.observe(game);
      const top = parent.querySelector('.top'); if (top) ro.observe(top);
      for (const el of game.querySelectorAll('#joystick, #controls .pedal, #sprintStat')) ro.observe(el);
    }
    if (host.MutationObserver) {
      mo = new host.MutationObserver(requestResize);
      mo.observe(game, {attributes: true, attributeFilter: ['hidden', 'class', 'style', 'data-state', 'data-graphics']});
      // Position changes in the user's key editor do not resize the game.
      for (const el of game.querySelectorAll('#joystick, #controls .pedal')) {
        mo.observe(el, {attributes: true, attributeFilter: ['style']});
      }
    }
    host.addEventListener('resize', requestResize, {passive: true});
    host.visualViewport?.addEventListener('resize', requestResize, {passive: true});
    doc.addEventListener('visibilitychange', visibilityChange);
    if (route && geometry) setTrack(route, {index: trackIndex, turnScale: geometry.turnScale, sampleStep: geometry.step});
    return true;
  }

  function setTrack(source, config = {}) {
    try {
      const spec = routeSpec(source, config);
      const key = JSON.stringify([spec.length, spec.turnScale, spec.step, spec.bends]);
      const prior = cache.get(source);
      const next = prior && prior.key === key ? prior.geometry : makeGeometry(spec);
      if (next !== prior?.geometry) { cache.set(source, {key, geometry: next}); geometryBuilds++; }
      const changed = next !== geometry;
      route = source; geometry = next; trackIndex = Number.isInteger(config.index) ? config.index : -1;
      lastError = ''; lastPercent = -1;
      text(nameNode, String(source.name || '赛道'));
      text(lengthNode, (geometry.length / 1000).toFixed(1) + ' km');
      if (panel) panel.dataset.mapTrack = String(trackIndex);
      if (changed) { fit = null; needsLayout = true; paintAt = -Infinity; }
      return true;
    } catch (error) {
      lastError = error.message; geometry = null; active = false;
      if (panel) panel.hidden = true;
      return false;
    }
  }

  function visibilityChange() {
    if (doc.hidden) { if (panel) panel.hidden = true; }
    else requestResize();
  }
  function requestResize() {
    needsLayout = true;
    if (!panel || pendingResize || !isVisible()) return;
    // A single resize task, never a second animation loop or background poll.
    if (!host.requestAnimationFrame) return;
    pendingResize = host.requestAnimationFrame(() => {
      pendingResize = 0;
      if (isVisible()) { resize(); draw(clock(), true); }
    });
  }

  function localRect(el) {
    if (!el || el.hidden || !el.getClientRects().length) return null;
    const a = el.getBoundingClientRect(), g = game.getBoundingClientRect();
    const sx = g.width / game.clientWidth || 1, sy = g.height / game.clientHeight || 1;
    if (!a.width || !a.height) return null;
    return {left: (a.left - g.left) / sx, top: (a.top - g.top) / sy,
      right: (a.right - g.left) / sx, bottom: (a.bottom - g.top) / sy};
  }
  function intersects(a, b, gap = 7) {
    return a.left < b.right + gap && a.right > b.left - gap &&
      a.top < b.bottom + gap && a.bottom > b.top - gap;
  }

  function choosePlacement() {
    const w = game.clientWidth, h = game.clientHeight;
    if (w < 200 || h < 150) return null;
    const top = localRect(parent.querySelector('.top'));
    const sprint = localRect(game.querySelector('#sprintStat'));
    const left = top ? Math.max(10, top.left) : Math.max(12, w * 0.04);
    const topEdge = Math.max(top?.bottom || Math.max(48, h * 0.15), sprint?.bottom || 0) + 8;
    const obstacles = [];
    for (const el of game.querySelectorAll('#joystick, #controls .pedal, #dashboard, #driftMeter')) {
      const box = localRect(el); if (box) obstacles.push(box);
    }
    const desired = Math.round(clamp(finite(options.width, Math.min(w * 0.185, h * 0.44)), 106, 184));
    let best = null, score = Infinity;
    for (let size = desired; size >= 92; size -= 2) {
      const mapH = Math.round((size - 14) * 0.82), totalH = mapH + CHROME;
      const maxX = Math.min(w - size - 10, Math.max(left, w * 0.43 - size));
      const maxY = Math.min(h - totalH - 10, h * 0.69 - totalH);
      const xs = [left], ys = [topEdge];
      for (const b of obstacles) { xs.push(b.right + 8, b.left - size - 8); ys.push(b.bottom + 8); }
      for (const x of xs) for (const y of ys) {
        if (x < left || x > maxX || y < topEdge || y > maxY) continue;
        const box = {left: x, top: y, right: x + size, bottom: y + totalH};
        if (obstacles.some(b => intersects(box, b))) continue;
        const cost = (desired - size) * 2.1 + (x - left) + (y - topEdge) * 1.5;
        if (cost < score) { best = {...box, width: size, canvasWidth: size - 14, canvasHeight: mapH}; score = cost; }
      }
    }
    return best;
  }

  function resize() {
    needsLayout = false;
    if (!panel || !game || game.hidden || !geometry) return false;
    const place = choosePlacement();
    blocked = !place;
    panel.dataset.suppressed = blocked ? 'true' : 'false';
    if (!place) { panel.hidden = true; position = null; return false; }
    position = place;
    panel.style.left = Math.round(place.left) + 'px'; panel.style.top = Math.round(place.top) + 'px';
    panel.style.width = place.width + 'px';
    const nextDpr = getDpr();
    const changed = width !== place.canvasWidth || height !== place.canvasHeight || nextDpr !== dpr || !fit;
    width = place.canvasWidth; height = place.canvasHeight; dpr = nextDpr;
    if (changed) {
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      canvas.width = backing.width = Math.ceil(width * dpr);
      canvas.height = backing.height = Math.ceil(height * dpr);
      buildBacking(); paintAt = -Infinity;
    }
    panel.hidden = !isVisible();
    return changed;
  }

  function mapX(x) { return fit.tx + x * fit.scale; }
  function mapY(y) { return fit.ty + y * fit.scale; }
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
  function buildBacking() {
    if (!geometry || !backing) return;
    const b = geometry.bounds, spanX = Math.max(1, b.maxX - b.minX), spanY = Math.max(1, b.maxY - b.minY);
    const scale = Math.min((width - 25) / spanX, (height - 25) / spanY);
    fit = {scale, tx: width / 2 - (b.minX + b.maxX) * scale / 2,
      ty: height / 2 - (b.minY + b.maxY) * scale / 2};
    const c = backing.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, width, height);
    c.strokeStyle = '#b1d3ed0b'; c.lineWidth = 0.65;
    c.beginPath();
    for (let x = 12; x < width; x += 18) { c.moveTo(x, 0); c.lineTo(x, height); }
    for (let y = 12; y < height; y += 18) { c.moveTo(0, y); c.lineTo(width, y); }
    c.stroke();
    // Path construction and glow happen only on track/size/DPR changes.
    const path = typeof host.Path2D === 'function' ? new host.Path2D() : null;
    const trace = target => {
      target.moveTo(mapX(geometry.x[0]), mapY(geometry.y[0]));
      for (let i = 1; i < geometry.s.length; i++) target.lineTo(mapX(geometry.x[i]), mapY(geometry.y[i]));
    };
    if (path) trace(path);
    c.lineJoin = c.lineCap = 'round';
    for (const [stroke, lineWidth, glow] of [['#02091bbf', 7, 0], ['#59c8ec69', 4.4, 4], ['#e0f3ff', 2.1, 0]]) {
      c.strokeStyle = stroke; c.lineWidth = lineWidth; c.shadowColor = '#72d9ff'; c.shadowBlur = glow;
      if (path) c.stroke(path); else { c.beginPath(); trace(c); c.stroke(); }
    }
    c.shadowBlur = 0;
    const start = locate(geometry, 0), finish = locate(geometry, geometry.length);
    const ax = mapX(start.x), ay = mapY(start.y), bx = mapX(finish.x), by = mapY(finish.y);
    circle(c, ax, ay, 4.3); c.fillStyle = '#151f30'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#ffda72'; c.stroke();
    c.font = '700 7px Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffda72'; c.fillText('S', ax, ay + 0.4);
    c.strokeStyle = '#f1f9ff'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx, by + 4); c.lineTo(bx, by - 6); c.stroke();
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      c.fillStyle = (row + col) % 2 ? '#11172b' : '#f4fbff'; c.fillRect(bx + col * 1.9, by - 6 + row * 1.9, 1.9, 1.9);
    }
    staticBuilds++;
  }

  // Use the same metre-indexed centreline as the overview. Lock rotation to the
  // tangent of the road so that sideways movement and countersteer do not shake it.
  const nav = {centre:{}, point:{}, points:new Float32Array(360), count:0, end:0, start:0};
  function followPoint(z, lateral=0) {
    const p=locate(geometry,z,0,0,nav.point);
    const x=p.x-nav.centre.x,y=p.y-nav.centre.y;
    const angle=p.roadHeading-nav.centre.roadHeading;
    // Exaggerate lane spacing only for the tiny markers, not for the road path.
    p.px=(nav.cos*x+nav.sin*y)*nav.scale+nav.cx+Math.cos(angle)*lateral*.84;
    p.py=(nav.cos*y-nav.sin*x)*nav.scale+nav.cy+Math.sin(angle)*lateral*.84;
    return p;
  }
  function prepareFollow(r){
    const z=clamp(finite(r.z),0,geometry.length),speed=clamp(finite(r.speed),0,292);
    const here=locate(geometry,z,0,0,nav.centre);
    const range=220+speed*.45;
    nav.cos=Math.cos(here.roadHeading);nav.sin=Math.sin(here.roadHeading);
    nav.start=Math.max(0,z-60);nav.end=Math.min(geometry.length,z+range);
    nav.count=0;
    // Fit both sides of a switchback. Reserve space for the car, and avoid
    // zooming to an extreme when only the finish straight remains.
    let minX=-range*.27,maxX=range*.27,minY=-range*.54,maxY=60;
    const addPoint=s=>{
      const p=locate(geometry,s,0,0,nav.point),dx=p.x-here.x,dy=p.y-here.y;
      const x=nav.cos*dx+nav.sin*dy,y=nav.cos*dy-nav.sin*dx;
      nav.points[nav.count++]=x;nav.points[nav.count++]=y;
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    };
    for(let s=nav.start;s<nav.end;s+=5)addPoint(s);
    addPoint(nav.end);
    nav.scale=Math.min((width-19)/(maxX-minX),(height-17)/(maxY-minY));
    nav.cx=clamp(width*.5,9-minX*nav.scale,width-9-maxX*nav.scale);
    nav.cy=clamp(height*.77,9-minY*nav.scale,height-8-maxY*nav.scale);
  }
  function followLine(a,b){
    const from=followPoint(a);ctx.moveTo(from.px,from.py);
    for(let i=Math.floor((a-nav.start)/5)+1;2*i<nav.count&&nav.start+5*i<b;i++){
      ctx.lineTo(nav.cx+nav.points[2*i]*nav.scale,nav.cy+nav.points[2*i+1]*nav.scale);
    }
    const to=followPoint(b);ctx.lineTo(to.px,to.py);
  }
  function drawFollow(r){
    prepareFollow(r);
    const z=nav.centre.z;
    ctx.lineJoin=ctx.lineCap='round';
    ctx.beginPath();followLine(nav.start,nav.end);
    ctx.lineWidth=9;ctx.strokeStyle='#040e22';ctx.stroke();
    ctx.lineWidth=6;ctx.strokeStyle='#456381';ctx.stroke();
    ctx.beginPath();followLine(z,nav.end);
    ctx.lineWidth=6;ctx.strokeStyle='#61d7f6';ctx.stroke();
    ctx.lineWidth=3.1;ctx.strokeStyle='#e8faff';ctx.stroke();
    ctx.beginPath();
    for(const [a,b,v] of route.bends){
      if(a>=nav.end)break;
      if(b<=z||Math.abs(v)<1.1)continue;
      followLine(Math.max(z,a),Math.min(nav.end,b));
    }
    ctx.strokeStyle='#ffc756';ctx.lineWidth=4.7;ctx.stroke();
    if(nav.end===geometry.length){
      const finish=followPoint(geometry.length);
      ctx.save();ctx.translate(finish.px,finish.py);ctx.rotate(finish.roadHeading-nav.centre.roadHeading);
      for(let i=0;i<6;i++)for(let j=0;j<2;j++){
        ctx.fillStyle=(i+j)%2?'#111a2b':'#fff';ctx.fillRect((i-3)*2.5,(j-1)*2.5,2.6,2.6);
      }
      ctx.restore();
    }
  }

  function drawRivals(r,follow) {
    if (r.timeTrial === true || !Array.isArray(r.cars)) return;
    // Civilian traffic deliberately has no minimap marker. Finished rivals clamp
    // to FINISH rather than wrapping to START or escaping the panel.
    for (const car of r.cars) {
      if (!car || !car.rival || !Number.isFinite(car.z)) continue;
      let x,y;
      if(follow){
        if(car.z<nav.start || car.z>nav.end || car.done)continue;
        const p=followPoint(car.z,finite(car.x));x=p.px;y=p.py;
      }else{
        locate(geometry, car.z, car.x, 0, rivalPose);
        x=mapX(rivalPose.x);y=mapY(rivalPose.y);
      }
      ctx.fillStyle = ROAD_COLORS[car.color] || '#ffb866'; ctx.strokeStyle = '#070c20'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x, y - 2.9); ctx.lineTo(x + 2.9, y); ctx.lineTo(x, y + 2.9); ctx.lineTo(x - 2.9, y); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  function draw(now = clock(), force = false) {
    if (!isVisible()) { if (panel) panel.hidden = true; return false; }
    if (needsLayout || getDpr() !== dpr) resize();
    if (blocked || !fit || !ctx || !frameRace) return false;
    panel.hidden = false;
    const stamp = finite(now, clock()), interval = 1000 / clamp(finite(options.maxFps, 20), 5, 30);
    if (!force && stamp >= paintAt && stamp - paintAt < interval) return false;
    paintAt = stamp;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    const follow=mapMode()==='follow';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(follow)drawFollow(frameRace);
    else {ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(backing,0,0);ctx.setTransform(dpr,0,0,dpr,0,0)}
    drawRivals(frameRace,follow);
    locate(geometry, frameRace.z, frameRace.x, frameRace.heading, playerPose);
    const x=follow?nav.cx+finite(frameRace.x)*.84:mapX(playerPose.x), y=follow?nav.cy:mapY(playerPose.y);
    ctx.save();ctx.translate(x,y);ctx.rotate(follow?finite(frameRace.heading):playerPose.heading);
    ctx.shadowColor = '#4ffff3'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 4.2); ctx.lineTo(0, 2.1); ctx.lineTo(-4.5, 4.2); ctx.closePath();
    ctx.fillStyle = '#62fff1'; ctx.strokeStyle = '#f0ffff'; ctx.lineWidth = 1.05; ctx.fill(); ctx.stroke(); ctx.restore();
    const percent = Math.floor(playerPose.progress * 100 + 1e-7);
    text(progressNode, percent + '%');
    text(modeNode, frameRace.speed < -0.5 ? 'R · 倒车' : frameRace.timeTrial === true ? '单人计时' : '8 车竞速');
    if (lastPercent !== percent) {
      lastPercent = percent;
      panel.setAttribute('aria-label', String(route.name || '赛道') + '，实时小地图，已完成 ' + percent + '%，青色箭头为自己');
    }
    paints++;
    return true;
  }

  function update(race, config = {}) {
    const nextState = config.state || (game && game.dataset.state) || 'run';
    const nextMenu = config.menu === undefined ? nextState === 'home' : !!config.menu;
    const changed = frameRace !== race || nextState !== frameState || nextMenu !== frameMenu;
    frameRace = race || null; frameState = nextState; frameMenu = nextMenu;
    active = !!(race && !frameMenu && (nextState === 'ready' || nextState === 'run'));
    if (changed) needsLayout = true;
    return draw(config.now === undefined ? clock() : config.now, !!config.force || changed);
  }

  function getSnapshot() {
    const player = geometry && frameRace ? locate(geometry, frameRace.z, frameRace.x, frameRace.heading) : null;
    const rivals = geometry && frameRace && frameRace.timeTrial !== true && Array.isArray(frameRace.cars) ?
      frameRace.cars.filter(v => v && v.rival && Number.isFinite(v.z)).map(v => ({...locate(geometry, v.z, v.x), color: v.color, done: !!v.done})) : [];
    return {mounted: !!panel, visible: !!panel && !panel.hidden && isVisible(), suppressed: blocked,
      trackIndex, trackName: route ? String(route.name || '') : '', length: geometry?.length || 0,
      samples: geometry?.s.length || 0, geometryBuilds, staticBuilds, paints, lastPaint: paintAt,
      width, height, dpr, layout: position ? {...position} : null, player, rivals, error: lastError};
  }

  function destroy() {
    if (pendingResize && host.cancelAnimationFrame) host.cancelAnimationFrame(pendingResize);
    pendingResize = 0; ro?.disconnect(); mo?.disconnect(); ro = mo = null;
    host.removeEventListener?.('resize', requestResize);
    host.visualViewport?.removeEventListener('resize', requestResize);
    doc?.removeEventListener('visibilitychange', visibilityChange);
    if (panel) { if (ownPanel) panel.remove(); else panel.hidden = true; }
    panel = canvas = ctx = backing = parent = game = null;
    nameNode = lengthNode = modeNode = progressNode = null;
    ownPanel = active = blocked = false; needsLayout = true; fit = position = null;
    frameRace = null; width = height = 0; paintAt = -Infinity;
  }

  host.RushMinimap = Object.freeze({version: '1.0.0', init, setTrack, update, draw, resize, destroy,
    buildTrack, locate, sampleAt: (z, lateral, headingOffset) => locate(geometry, z, lateral, headingOffset), getSnapshot});
})(typeof window !== 'undefined' ? window : globalThis);
