const $ = i => document.getElementById(i), cv = $('c'), g = cv.getContext('2d');
const H = 640, FLOOR = 590, FULL = 20;               // world units; 20 figs start the golden wind
let W = 300, K = 1;
const KEY = 'kenyalang-1', save = Object.assign({ best: 0, figs: 0, bird: 0, mute: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } })());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch {} };
if (!BIRDS[save.bird] || save.figs < BIRDS[save.bird].need) save.bird = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = { state: 'menu', t: 0, d: 0, pick: save.bird };

function fit() { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * r); cv.height = Math.round(h * r); K = cv.height / H; W = cv.width / K; G.x = Math.min(W * .28, 320) }
addEventListener('resize', fit); fit();

function reset() { Object.assign(G, { y: 285, v: 0, d: 0, score: 0, gates: 0, got: 0, meter: 0, wind: 0, safe: 0, used: false, trees: [], figs: [], bits: [], lastC: 285, nextX: Math.max(W + 60, 460), flapT: 9, shake: 0, rot: 0, dead: 0, newBest: false }) }
function show(s) { G.state = s; document.body.className = { menu: 'menu', over: 'over', paused: 'paused' }[s] || '' }
const bump = () => { $('score').textContent = G.score; $('wind').firstElementChild.style.transform = `scaleX(${G.wind > 0 ? G.wind / 5 : G.meter / FULL})` };

function menu() { reset(); show('menu'); Sound.music(true); pick(0) }
function pick(n) {
  G.pick = (G.pick + n + BIRDS.length) % BIRDS.length; const b = BIRDS[G.pick], open = save.figs >= b.need;
  if (open) { save.bird = G.pick; store() }
  $('bname').textContent = b.name; $('binfo').textContent = open ? 'Ready to fly' : `Collect ${b.need - save.figs} more figs to unlock`;
  $('hint').textContent = open ? 'Tap anywhere to fly' : 'Locked'; $('mbest').textContent = save.best; $('mfigs').textContent = save.figs;
}
function start() { if (save.figs < BIRDS[G.pick].need) return; reset(); show('play'); bump(); Sound.music(true); flap() }
function flap() { G.v = -395; G.flapT = 0; Sound.flap() }
function press() {
  Sound.wake();
  if (G.state === 'menu') start(); else if (G.state === 'ready') { show('play'); G.safe = 2; flap() } else if (G.state === 'play') flap();
}
function pause() { if (G.state !== 'play' && G.state !== 'ready') return; show('paused'); Sound.music(false); $('resume').focus({ preventScroll: true }) }
function resume() { show('ready'); Sound.wake(); Sound.music(true) }

function crash() {
  G.state = 'fall'; G.dead = 0; G.v = -260; G.shake = calm ? 0 : 1; Sound.hit(); Sound.music(false); burst(G.x, G.y, 14, ['#17191d', '#fff', '#f0531c']); try { navigator.vibrate && navigator.vibrate(60) } catch {}
}
function over() {
  if (G.score > save.best) { save.best = G.score; G.newBest = true; Sound.best() } store();
  $('ot').textContent = G.newBest ? 'New best!' : 'Good flight'; $('os').textContent = G.score;
  const nx = BIRDS.find(b => b.need > save.figs), un = BIRDS.find(b => b.need && b.need <= save.figs && b.need > save.figs - G.got);
  $('om').textContent = un ? `${un.name} unlocked` : nx ? `${nx.need - save.figs} more figs for the ${nx.name.toLowerCase()}` : `Best ${save.best}`;
  $('cont').hidden = G.used; show('over'); G.shown = performance.now();
}
/* One second chance per game. A reward video can be placed in front of this later. */
function carryOn() { G.used = true; G.y = 285; G.v = G.rot = 0; G.newBest = false; G.trees = G.trees.filter(o => o.x < G.x - 60); G.figs = []; G.nextX = W + 60; G.lastC = 285; show('ready'); bump(); Sound.wake(); Sound.music(true) }

function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = 60 + Math.random() * 190; G.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, l: .5 + Math.random() * .5, c: cols[i % cols.length], r: 2.5 + Math.random() * 3.5, a }) } }
function grow() {                                      // adds the next pair of trees and the figs before it
  const n = G.made = (G.made || 0) + 1, gap = 208 - Math.min(54, G.gates * 1.35), lo = 74 + gap / 2, hi = FLOOR - 84 - gap / 2, reach = 175;
  const c = Math.max(lo, Math.min(hi, G.lastC + (Math.random() * 2 - 1) * reach)), step = 245 + Math.min(45, G.gates);
  G.trees.push({ x: G.nextX, c, gap, seed: n * 7.3, sway: G.gates > 18 && Math.random() < .45 ? 26 : 0, hit: false, past: false });
  for (let i = 1; i <= 3; i++) { const f = i / 4, e = f * f * (3 - 2 * f); G.figs.push({ x: G.nextX - step * (1 - f), y: G.lastC + (c - G.lastC) * e }) }
  G.lastC = c; G.nextX += step;
}
const mid = o => o.c + (o.sway ? Math.sin(G.t * 1.7 + o.seed) * o.sway : 0);
function touches(o) {
  const m = mid(o), top = m - o.gap / 2, bot = m + o.gap / 2, r = 12.5, bx = G.x + 4, by = G.y - 2;
  const box = (l, t, ri, b) => { const dx = bx - Math.max(l, Math.min(bx, ri)), dy = by - Math.max(t, Math.min(by, b)); return dx * dx + dy * dy < r * r };
  return box(o.x - 34, top - 40, o.x + 34, top - 3) || box(o.x - 12, -200, o.x + 12, top) || box(o.x - 34, bot + 3, o.x + 34, bot + 40) || box(o.x - 12, bot, o.x + 12, FLOOR + 60);
}

function tick(dt) {
  G.t += dt; G.flapT += dt; G.shake = Math.max(0, G.shake - dt * 3);
  for (const b of G.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * dt; b.l -= dt; b.a += dt * 6 } if (G.bits.length) G.bits = G.bits.filter(b => b.l > 0);
  if (G.state === 'menu' || G.state === 'ready') { G.y = 285 + Math.sin(G.t * 2.6) * 10; if (G.state === 'menu') G.d += 90 * dt; if (G.flapT > .55) G.flapT = 0; return }
  if (G.state === 'fall') { G.dead += dt; G.v += 1500 * dt; G.y = Math.min(FLOOR, G.y + G.v * dt); G.rot += dt * 7; if (G.dead > .85) over(); return }
  if (G.state !== 'play') return;
  const blow = G.wind > 0, sp = (165 + Math.min(85, G.gates * 2)) * (blow ? 1.9 : 1), mv = sp * dt; G.d += mv;
  if (blow) { G.wind -= dt; if (G.wind <= 0) { G.wind = 0; G.safe = 1.6 } bump(); if (Math.random() < .5) G.bits.push({ x: G.x - 30, y: G.y + Math.random() * 20 - 10, vx: -200, vy: -20, l: .5, c: '#ffd23f', r: 3, a: 0 }) }
  if (G.safe > 0) G.safe -= dt;
  G.v = Math.min(570, G.v + 1330 * dt); G.y += G.v * dt; if (G.y < 18) { G.y = 18; G.v = Math.max(0, G.v) }
  G.rot += ((G.v < 0 ? -.32 : Math.min(.75, G.v / 620)) - G.rot) * Math.min(1, dt * 11);
  G.nextX -= mv; while (G.nextX < W + 330) grow();
  for (const o of G.trees) {
    o.x -= mv; if (!o.past && o.x < G.x - 16) { o.past = true; G.gates++; G.score += blow ? 2 : 1; bump(); Sound.gate() }
    if (!o.hit && touches(o)) { if (blow) { o.hit = true; burst(G.x + 14, G.y, 16, LEAF[0].concat('#ffd23f')) } else if (G.safe <= 0) { crash(); return } }
  }
  if (G.trees.length && G.trees[0].x < -80) G.trees.shift();
  G.figs = G.figs.filter(f => {
    f.x -= mv; const dx = G.x + 12 - f.x, dy = G.y - f.y, q = Math.hypot(dx, dy); if (blow && q < 190) { f.x += dx * dt * 13; f.y += dy * dt * 13 }
    if (q < 31) { G.got++; save.figs++; Sound.fig(G.got); burst(f.x, f.y, 5, ['#e8356b', '#ffb3c8']); if (!blow && ++G.meter >= FULL) { G.meter = 0; G.wind = 5; Sound.wind() } bump(); return false } return f.x > -30 });
  if (G.y > FLOOR - 8) { if (blow || G.safe > 0) { G.y = FLOOR - 8; G.v = -420; G.flapT = 0 } else crash() }
}

function draw() {
  g.setTransform(K, 0, 0, K, 0, 0); const s = skyAt(G.state === 'menu' ? 0 : (G.gates || 0) / 14);
  if (G.shake) g.translate((Math.random() - .5) * 12 * G.shake, (Math.random() - .5) * 12 * G.shake);
  drawLand(g, W, H, FLOOR, s, G.d, G.t);
  for (const o of G.trees) { const m = mid(o); if (o.x < W + 80) { drawVine(g, o.x, m - o.gap / 2, o.seed); drawTree(g, o.x, m + o.gap / 2, FLOOR, o.seed + 3) } }
  drawFloor(g, W, H, FLOOR, s, G.d);
  if (s.dark > .01) { g.fillStyle = `rgba(8,20,60,${s.dark * .85})`; g.fillRect(-20, -20, W + 40, H + 40) }
  for (const f of G.figs) drawFig(g, f.x, f.y, G.t);
  if (G.wind > 0) { g.strokeStyle = '#ffd23f'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = W - ((G.d * 1.6 + rnd(i) * 900) % (W + 200)), y = 60 + rnd(i + 30) * 480; g.globalAlpha = .55; g.lineWidth = 2 + rnd(i + 8) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90, y); g.stroke() } g.globalAlpha = 1 }
  for (const b of G.bits) { g.globalAlpha = Math.min(1, b.l * 3); g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, b.y, b.r * 1.5, b.r * .8, b.a, 0, TAU); g.fill() } g.globalAlpha = 1;
  const m = G.state === 'menu', b = BIRDS[m ? G.pick : save.bird], locked = m && save.figs < b.need;
  g.save(); g.translate(m ? W / 2 : G.x, m ? G.y + (innerHeight < 480 ? 5 : 25) : G.y); g.rotate(m ? -.06 : G.rot); const z = m ? (innerHeight < 480 ? 1.7 : 2.3) : 1; g.scale(z, z); if (m) g.translate(-4, 0);
  if (G.wind > 0) { g.fillStyle = '#ffd23f'; g.globalAlpha = .4; g.beginPath(); g.arc(4, -4, 40, 0, TAU); g.fill(); g.globalAlpha = 1 }
  if (G.safe > 0 && G.state === 'play' && Math.floor(G.t * 12) % 2) g.globalAlpha = .45; if (locked) g.globalAlpha = .4;
  const f = G.flapT, wing = f < .09 ? -1 + f / .09 * 2 : f < .3 ? 1 - (f - .09) / .21 * 1.75 : -.75 + Math.sin(G.t * 7) * .1;
  drawBird(g, b, G.state === 'fall' ? -.8 : wing, G.state === 'fall'); g.restore();
  if (G.state === 'ready') { g.font = '34px Lilita, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#14262b'; g.fillStyle = '#fff'; g.strokeText('Tap to fly', W / 2, 400); g.fillText('Tap to fly', W / 2, 400) }
}

let last = 0, acc = 0;
function frame(n) { const d = Math.min(.1, (n - last) / 1000 || 0); last = n; if (G.state !== 'paused') { acc += d; while (acc >= 1 / 120) { tick(1 / 120); acc -= 1 / 120 } } draw(); requestAnimationFrame(frame) }

const sndIcon = () => { $('snd').setAttribute('aria-label', save.mute ? 'Turn sound on' : 'Turn sound off'); $('snd').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/>${save.mute ? '<path d="m15 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.400"/>' : '<path d="M15 8.500a5 5 0 0 1 0 7M17.500 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.200"/>'}</svg>`; Sound.mute(save.mute) };
cv.addEventListener('pointerdown', e => { e.preventDefault(); press() });
addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') return $('snd').click();
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') return G.state === 'paused' ? resume() : pause();
  if (G.state === 'menu' && /^Arrow(Left|Right)$/.test(e.key)) return pick(e.key === 'ArrowLeft' ? -1 : 1);
  if (![' ', 'ArrowUp', 'Enter'].includes(e.key) || e.repeat) return;
  if (document.activeElement && document.activeElement.tagName === 'BUTTON' && e.key !== 'ArrowUp' && document.activeElement.offsetParent !== null) return;
  e.preventDefault(); if (G.state === 'over') { if (performance.now() - G.shown > 500) { Sound.wake(); start() } } else press();
});
const tap = (i, f) => $(i).addEventListener('click', () => { $(i).blur(); Sound.wake(); f() });
const slow = f => () => { if (performance.now() - G.shown > 350) f() };   // stops a late flap from pressing a button
tap('snd', () => { save.mute = !save.mute; store(); sndIcon() }); tap('pau', pause); tap('resume', resume); tap('quit', () => { G.used = true; over() });
tap('prev', () => pick(-1)); tap('next', () => pick(1)); tap('again', slow(start)); tap('cont', slow(carryOn)); tap('home', slow(menu));
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Sound.sleep() } else if (G.state !== 'paused') Sound.wake() });
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
sndIcon(); menu(); requestAnimationFrame(frame);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
