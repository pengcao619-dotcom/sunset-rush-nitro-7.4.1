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
  if (host.RushMinimap && host.RushMinimap.version === '2.0.0') return;

  const doc = host.document;
  const TAU = Math.PI * 2;
  const DEFAULT_TURN_SCALE = 0.00362;
  // Border and padding plus the footer. The track name takes another 15px.
  const FOOTER_HEIGHT = 27;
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
  function mapMode() { return game?.dataset.navigation || 'ring'; }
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
      mo.observe(game, {attributes: true, attributeFilter: ['hidden', 'class', 'style', 'data-state', 'data-graphics','data-navigation']});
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
    // Reserve the same strip for turn and bridge guidance throughout a run.
    // The map must not move when a sign appears and disappears.
    const reserve = game.classList.contains('tall') ? clamp(w*.14,64,84) : 0;
    const topEdge = Math.max((top?.bottom || Math.max(48, h * 0.15)) + reserve, sprint?.bottom || 0) + 8;
    const obstacles = [];
    for (const el of game.querySelectorAll('#joystick, #controls .pedal, #dashboard, #driftMeter')) {
      const box = localRect(el); if (box) obstacles.push(box);
    }
    const desired = Math.round(clamp(finite(options.width, Math.min(w * 0.185, h * 0.44)), 106, 184));
    const compact = h <= 380;
    const chrome = FOOTER_HEIGHT + (compact ? 0 : 15);
    let best = null, score = Infinity;
    for (let size = desired; size >= 92; size -= 2) {
      const ratio = mapMode()==='ring' && !compact ? .94 : .82;
      const mapH = Math.round((size - 14) * ratio), totalH = mapH + chrome;
      const maxX = Math.min(w - size - 10, Math.max(left, w * 0.43 - size));
      const maxY = Math.min(h - totalH - 10, h * 0.69 - totalH);
      const xs = [left], ys = [topEdge];
      for (const b of obstacles) { xs.push(b.right + 8, b.left - size - 8); ys.push(b.bottom + 8); }
      for (const x of xs) for (const y of ys) {
        if (x < left || x > maxX || y < topEdge || y > maxY) continue;
        const box = {left: x, top: y, right: x + size, bottom: y + totalH};
        if (obstacles.some(b => intersects(box, b))) continue;
        const cost = (desired - size) * 2.1 + (x - left) + (y - topEdge) * 1.5;
        if (cost < score) { best = {...box, compact, width: size, canvasWidth: size - 14, canvasHeight: mapH}; score = cost; }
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
    panel.classList.toggle('rush-minimap--compact',place.compact);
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
  function checkFlag(c,x,y){
    c.save();c.translate(x,y);
    c.fillStyle='#061127';c.fillRect(-1,-9,12,9);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      c.fillStyle=(i+j)%2?'#12182b':'white';c.fillRect(i*2.5,-8+j*2.5,2.6,2.6);
    }
    c.fillStyle='white';c.fillRect(-1,-9,1.3,13);c.restore();
  }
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
      for (let i = 1; i < geometry.s.length; i++) {
        if(route.rounds&&geometry.s[i]>=route.lapLength)break;
        target.lineTo(mapX(geometry.x[i]), mapY(geometry.y[i]));
      }
      if(route.rounds)target.closePath();
    };
    if (path) trace(path);
    c.lineJoin = c.lineCap = 'round';
    const layers=route.rounds?[['#02091b',9,0],['#a7c3dd',6.8,0],['#405471',4.5,0]]:
      [['#02091bbf', 7, 0], ['#59c8ec69', 4.4, 4], ['#e0f3ff', 2.1, 0]];
    for (const [stroke, lineWidth, glow] of layers) {
      c.strokeStyle = stroke; c.lineWidth = lineWidth; c.shadowColor = '#72d9ff'; c.shadowBlur = glow;
      if (path) c.stroke(path); else { c.beginPath(); trace(c); c.stroke(); }
    }
    c.shadowBlur = 0;
    for(const b of route.shortcuts||[]){
      if(route.rounds&&b.start>=route.lapLength)break;
      c.beginPath();
      for(let i=0;i<=32;i++){
       const p=onPath(b.start+(b.end-b.start)*i/32,0,0,{},b);
       if(!i)c.moveTo(mapX(p.x),mapY(p.y));else c.lineTo(mapX(p.x),mapY(p.y));
      }
      c.lineWidth=4.5;c.strokeStyle='#061633';c.stroke();
      c.lineWidth=2.3;c.strokeStyle='#5dffc2';c.stroke();
    }
    const start = locate(geometry, 0), finish = locate(geometry, geometry.length);
    const ax = mapX(start.x), ay = mapY(start.y), bx = mapX(finish.x), by = mapY(finish.y);
    if(route.rounds){
      for(let j=1;j<4;j++){
        const at=locate(geometry,route.lapLength*j/4);
        c.save();c.translate(mapX(at.x),mapY(at.y));c.rotate(at.roadHeading);
        c.fillStyle='#ebf1ff';c.fillRect(-4,-.8,8,1.6);c.restore();
      }
      checkFlag(c,ax,ay);staticBuilds++;return;
    }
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
  // tangent of the road so that sideways movement and yaw do not shake it.
  const nav = {centre:{}, point:{}, points:new Float32Array(360), count:0, end:0, start:0};
  // Rotate the curved deck into the mouth's local frame, just as the
  // world mesh does. Race distance still refers to the main road.
  function onPath(z,lateral,yaw,out={},branch=null){
    if(!branch)return locate(geometry,z,lateral,yaw,out);
    const p=locate(geometry,branch.start,0,0,out),h=p.roadHeading;
    const v=forkPose(branch,deckDistance(branch,z));
    p.roadHeading+=v.h;p.heading=p.roadHeading+finite(yaw);
    p.x+=Math.sin(h)*v.u+Math.cos(h)*v.x+Math.cos(p.roadHeading)*finite(lateral);
    p.y+=-Math.cos(h)*v.u+Math.sin(h)*v.x+Math.sin(p.roadHeading)*finite(lateral);
    p.z=z;p.progress=z/geometry.length;
    return p;
  }
  function followPoint(z, lateral=0,branch=null) {
    const p=onPath(z,0,0,nav.point,branch);
    const x=p.x-nav.centre.x,y=p.y-nav.centre.y;
    const angle=p.roadHeading-nav.centre.roadHeading;
    // Exaggerate lane spacing only for the tiny markers, not for the road path.
    p.px=(nav.cos*x+nav.sin*y)*nav.scale+nav.cx+Math.cos(angle)*lateral*.84;
    p.py=(nav.cos*y-nav.sin*x)*nav.scale+nav.cy+Math.sin(angle)*lateral*.84;
    return p;
  }
  function prepareFollow(r){
    const z=clamp(finite(r.z),0,geometry.length),speed=clamp(finite(r.speed),0,292);
    const here=onPath(z,0,0,nav.centre,r.shortcut);
    const range=220+speed*.45;
    nav.cos=Math.cos(here.roadHeading);nav.sin=Math.sin(here.roadHeading);
    nav.start=Math.max(0,z-60);nav.end=Math.min(geometry.length,z+range);
    nav.count=0;
    // Fit both sides of a switchback. Reserve space for the car, and avoid
    // zooming to an extreme when only the finish straight remains.
    let minX=-range*.27,maxX=range*.27,minY=-range*.54,maxY=60;
    const addPoint=(s,branch=null)=>{
      const p=onPath(s,0,0,nav.point,branch),dx=p.x-here.x,dy=p.y-here.y;
      const x=nav.cos*dx+nav.sin*dy,y=nav.cos*dy-nav.sin*dx;
      if(!branch){nav.points[nav.count++]=x;nav.points[nav.count++]=y}
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    };
    for(let s=nav.start;s<nav.end;s+=5)addPoint(s);
    addPoint(nav.end);
    // Include the outside of the fork in the fit on the approach. The
    // main-line polyline keeps its original 5 m sample indices.
    for(const b of route.shortcuts||[]){
      if(b.start>nav.end||b.end<nav.start)continue;
      const end=Math.min(nav.end,b.end);
      for(let s=Math.max(nav.start,b.start);s<end;s+=10)addPoint(s,b);
      addPoint(end,b);
    }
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
    for(const b of route.shortcuts||[]){
      if(b.end<nav.start||b.start>nav.end)continue;
      const a=followPoint(Math.max(nav.start,b.start),0,b);
      ctx.beginPath();ctx.moveTo(a.px,a.py);
      for(let z=Math.max(nav.start,b.start)+10;z<Math.min(nav.end,b.end);z+=10){
       const p=followPoint(z,0,b);ctx.lineTo(p.px,p.py);
      }
      const e=followPoint(Math.min(nav.end,b.end),0,b);
      ctx.lineTo(e.px,e.py);ctx.lineWidth=6;ctx.strokeStyle='#073541';ctx.stroke();
      ctx.lineWidth=3.5;ctx.strokeStyle='#5dffc2';ctx.stroke();
    }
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
        let z=car.z;
        if(route.rounds)z-=Math.round((z-r.z)/route.lapLength)*route.lapLength;
        if(z<nav.start || z>nav.end || car.done)continue;
        const p=followPoint(z,finite(car.x),car.shortcut&&route.shortcuts.find(b=>z>=b.start&&z<=b.end));x=p.px;y=p.py;
      }else{
        onPath(car.z, car.x, 0, rivalPose,car.shortcut);
        x=mapX(rivalPose.x);y=mapY(rivalPose.y);
      }
      ctx.fillStyle = ROAD_COLORS[car.color] || '#ffb866'; ctx.strokeStyle = '#070c20'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x, y - 2.9); ctx.lineTo(x + 2.9, y); ctx.lineTo(x, y + 2.9); ctx.lineTo(x - 2.9, y); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  // Closed courses use the actual centreline. Point-to-point roads use a
  // distance dial around the turn preview, with a gap between start and flag.
  const dialPoint={},stackX=new Float32Array(8),stackY=new Float32Array(8);
  function ringPoint(z,out=dialPoint,branch=null){
    if(route.rounds){
      onPath(z,0,0,out,branch);
      out.px=mapX(out.x);out.py=mapY(out.y);
    }else{
      const angle=-Math.PI/2+.17+(TAU-.34)*clamp(z/geometry.length,0,1);
      const radius=Math.min(width,height)*.5-9;
      out.px=width*.5+Math.cos(angle)*radius;
      out.py=height*.5+Math.sin(angle)*radius;
      out.heading=angle+Math.PI;
    }
    return out;
  }
  function drawBridgeGaps(r,follow){
    const lap=route.lapLength||geometry.length;
    const start=Math.floor(r.z/lap)*lap;
    ctx.save();ctx.fillStyle='#ff9143';ctx.strokeStyle='#30132f';ctx.lineWidth=1.4;
    for(const b of route.shortcuts||[]){
      const g=b.gap,z=deckProgress(b,g.lip+g.span*.5);
      if(follow?(z<nav.start||z>nav.end):(z<start||z>=start+lap))continue;
      if(r.z>deckProgress(b,g.far)||r.z>b.start&&r.shortcut!==b)continue;
      const {px,py}=follow?followPoint(z,0,b):ringPoint(z,dialPoint,b);
      ctx.beginPath();ctx.moveTo(px,py-4.8);ctx.lineTo(px+4.2,py+3.2);
      ctx.lineTo(px-4.2,py+3.2);ctx.closePath();ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
  function drawRing(r){
    const lap=route.lapLength||geometry.length;
    const stop=r.z>=geometry.length?lap:Math.max(0,r.z)%lap;
    if(route.rounds){
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(backing,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.lineJoin=ctx.lineCap='round';
      const base=r.z>=geometry.length?geometry.length-lap:r.z-stop;
      const from=r.practice?r.practice.from:base;
      const begin=ringPoint(from,dialPoint,null);
      ctx.beginPath();ctx.moveTo(begin.px,begin.py);
      const step=r.practice?6:lap/180;
      for(let s=from-base+step;s<stop;s+=step){
        const z=base+s;
        const branch=r.shortcut&&z>=r.shortcut.start?r.shortcut:r.shortcutsTaken?.find(b=>z>=b.start&&z<=b.end);
        const p=ringPoint(z,dialPoint,branch);ctx.lineTo(p.px,p.py);
      }
      const end=ringPoint(r.z,dialPoint,r.shortcut);ctx.lineTo(end.px,end.py);
      ctx.lineWidth=4.3;ctx.strokeStyle='#47f7dc';ctx.stroke();
      checkFlag(ctx,mapX(0),mapY(0));
    }else{
      const x=width/2,y=height/2,rad=Math.min(width,height)*.5-9,start=.17-Math.PI/2;
      ctx.save();circle(ctx,x,y,rad-6);ctx.clip();ctx.translate(x,y);
      ctx.scale(.69,.69);ctx.translate(-x,-y);
      drawFollow(r);
      ctx.translate(nav.cx,nav.cy);
      ctx.fillStyle='#5ffff1';ctx.strokeStyle='#07172e';ctx.lineWidth=2.2;ctx.beginPath();
      ctx.moveTo(0,-8);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      ctx.lineCap='round';ctx.lineWidth=5;
      ctx.beginPath();ctx.arc(x,y,rad,start,start+TAU-.34);ctx.strokeStyle='#627892';ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,rad,start,start+(TAU-.34)*stop/lap);ctx.strokeStyle='#47f7dc';ctx.stroke();
      checkFlag(ctx,x-5,y-rad+3);
    }
    let leader=null,count=0;
    drawBridgeGaps(r,false);
    for(const car of r.cars)if(car.rival&&!car.done&&(!leader||leader.z<car.z))leader=car;
    function marker(z,gold,behind,branch){
      const p=ringPoint(z,dialPoint,branch);
      let x=p.px,y=p.py;
      // Offset tightly packed markers across the road at the starting grid.
      for(let i=0;i<count;i++){
        if(Math.hypot(stackX[i]-x,stackY[i]-y)>5)continue;
        const offset=(i%2?-1:1)*Math.ceil((i+1)/2)*3;
        x=p.px+Math.cos(p.heading)*offset;y=p.py+Math.sin(p.heading)*offset;
      }
      x=clamp(x,5,width-5);y=clamp(y,5,height-5);
      stackX[count]=x;stackY[count++]=y;
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
      const size=gold?7:5;
      ctx.fillStyle=gold?'#ffcc45':behind?'#8795be':'#ff8b9e';
      ctx.strokeStyle='#091325';ctx.lineWidth=1.2;
      ctx.fillRect(-size/2,-size/2,size,size);ctx.strokeRect(-size/2,-size/2,size,size);ctx.restore();
    }
    if(r.timeTrial){
      if(!r.practice&&(!r.target||r.time<=r.target[0]))marker(finite(r.paceZ),true,false);
    }
    else{
      for(const car of r.cars)if(car.rival&&car!==leader&&!car.done)marker(car.z,false,car.z<r.z,car.shortcut);
      if(leader)marker(leader.z,true,false,leader.shortcut);
    }
    const me=ringPoint(r.z,dialPoint,r.shortcut);
    ctx.save();ctx.translate(me.px,me.py);ctx.rotate(me.heading);
    ctx.fillStyle='#5effeb';ctx.strokeStyle='#091021';ctx.lineWidth=2.2;ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5.7,5.7);ctx.lineTo(0,3.5);ctx.lineTo(-5.7,5.7);ctx.closePath();
    ctx.stroke();ctx.fill();ctx.restore();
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
    const follow=mapMode()==='follow',ring=mapMode()==='ring';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    onPath(frameRace.z, frameRace.x, frameRace.heading, playerPose,frameRace.shortcut);
    if(ring)drawRing(frameRace);
    else{
    if(follow)drawFollow(frameRace);
    else {ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(backing,0,0);ctx.setTransform(dpr,0,0,dpr,0,0)}
    drawBridgeGaps(frameRace,follow);
    drawRivals(frameRace,follow);
    const x=follow?nav.cx+finite(frameRace.x)*.84:mapX(playerPose.x), y=follow?nav.cy:mapY(playerPose.y);
    ctx.save();ctx.translate(x,y);ctx.rotate(follow?finite(frameRace.heading):playerPose.heading);
    ctx.shadowColor = '#4ffff3'; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4.5, 4.2); ctx.lineTo(0, 2.1); ctx.lineTo(-4.5, 4.2); ctx.closePath();
    ctx.fillStyle = '#62fff1'; ctx.strokeStyle = '#f0ffff'; ctx.lineWidth = 1.05; ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const drill=frameRace.practice;
    const pct=drill?clamp((frameRace.z-drill.from)/(drill.end-drill.from),0,1):playerPose.progress;
    const percent = Math.floor(pct * 100 + 1e-7);
    if(route.districts){
      const z=playerPose.z%(route.km*1000/(route.rounds||1));
      let i=0;
      while(i+1<route.districts.length&&route.districts[i+1][0]<=z)i++;
      text(nameNode,frameRace.shortcut?.name||route.districts[i][1]);
      const f=frameRace.bridge;
      const grade=f?(f.fall?-1:f.up-frameRace.shortcut.gap.gravity*f.age):driverSlope(frameRace);
      text(lengthNode,(grade>.022?'↗ ':grade<-.022?'↘ ':'↔ ')+Math.round(driverHeight(frameRace)+(frameRace.jumpHeight||0))+' m');
    }
    text(progressNode, percent + '%');
    const lap=route.rounds?Math.min(route.rounds,1+Math.floor(playerPose.z/route.lapLength)):0;
    text(modeNode, drill?'路段练习':frameRace.speed < -0.5 ? 'R · 倒车' : lap?'第 '+lap+' / '+route.rounds+' 圈':frameRace.timeTrial?'单人计时':'全程进度');
    if (lastPercent !== percent) {
      lastPercent = percent;
      panel.setAttribute('aria-label', String(route.name || '赛道') + (drill?'，路段练习':lap?'，第 '+lap+' 圈':'')+'，已完成 ' + percent + '%，青色箭头为自己');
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
    const player = geometry && frameRace ? onPath(frameRace.z,frameRace.x,frameRace.heading,{},frameRace.shortcut) : null;
    const rivals = geometry && frameRace && frameRace.timeTrial !== true && Array.isArray(frameRace.cars) ?
      frameRace.cars.filter(v => v && v.rival && Number.isFinite(v.z)).map(v => ({...onPath(v.z,v.x,0,{},v.shortcut), color: v.color, done: !!v.done})) : [];
    return {mounted: !!panel, visible: !!panel && !panel.hidden && isVisible(), suppressed: blocked,
      trackIndex, trackName: route ? String(route.name || '') : '', length: geometry?.length || 0,
      samples: geometry?.s.length || 0, geometryBuilds, staticBuilds, paints, lastPaint: paintAt,
      width, height, dpr, mode:mapMode(),lapLength:route?.lapLength||0,layout: position ? {...position} : null, player, rivals, error: lastError};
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

  host.RushMinimap = Object.freeze({version: '2.0.0', init, setTrack, update, draw, resize, destroy,
    buildTrack, locate, sampleAt: (z, lateral, headingOffset) => locate(geometry, z, lateral, headingOffset), getSnapshot});
})(typeof window !== 'undefined' ? window : globalThis);
