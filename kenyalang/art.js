/* Everything on screen is drawn here with canvas shapes. */
const BIRDS = [
  { name: 'Rhinoceros hornbill', need: 0, body: '#17191d', belly: '#fff', head: '#17191d', bill: '#ffe9a8', casque: '#f0531c', tip: '#ffb21f', eye: '#e23b22', tail: 'band', shape: 'horn' },
  { name: 'Pied hornbill', need: 60, body: '#1b2a33', belly: '#fff', head: '#1b2a33', bill: '#fff0c4', casque: '#f7e2a0', tip: '#2b2b2b', eye: '#8b3a22', skin: '#dcecff', tail: 'edge', shape: 'low' },
  { name: 'Wreathed hornbill', need: 180, body: '#1a1c26', belly: '#1a1c26', head: '#f1dcb2', bill: '#f6e3a6', casque: '#d9a854', tip: '#8a4a22', eye: '#d8431c', skin: '#ffd21f', tail: 'white', shape: 'ridge' },
  { name: 'Helmeted hornbill', need: 400, body: '#46302a', belly: '#fff', head: '#46302a', bill: '#ffd34d', casque: '#d9281f', tip: '#ffd34d', eye: '#e23b22', skin: '#c9372c', tail: 'long', shape: 'helmet' }
];
const TAU = Math.PI * 2;
const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') };
const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };

/* ---- bird: faces right, about 74 wide, centred on its body ---- */
function drawBird(g, b, wing, blink) {
  g.save(); g.lineJoin = g.lineCap = 'round';
  // tail
  const long = b.tail === 'long';
  g.fillStyle = b.tail === 'edge' ? b.body : '#fff';
  g.beginPath(); g.moveTo(-12, -5); g.lineTo(-42, -4); g.quadraticCurveTo(-47, 2, -42, 9); g.lineTo(-10, 8); g.closePath(); g.fill();
  if (b.tail === 'band') { g.fillStyle = b.body; g.fillRect(-37, -4.3, 8, 12.8) }
  if (b.tail === 'edge') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-12, 5); g.lineTo(-42, 5); g.lineTo(-42, 9); g.lineTo(-10, 9); g.fill() }
  if (long) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(-34, 2); g.quadraticCurveTo(-54, 2, -66, 9); g.stroke(); g.strokeStyle = b.body; g.beginPath(); g.moveTo(-58, 5); g.lineTo(-56, 4); g.stroke(); g.fillStyle = b.body; g.fillRect(-37, -4.3, 6, 12.8) }
  // body
  g.fillStyle = b.body; g.beginPath(); g.ellipse(-1, 0, 20, 13.5, -.1, 0, TAU); g.fill();
  g.fillStyle = b.belly; g.beginPath(); g.ellipse(-7, 7, 12, 6, .12, 0, TAU); g.fill();
  // neck and head
  g.strokeStyle = b.head; g.lineWidth = 15; g.beginPath(); g.moveTo(12, -4); g.lineTo(20, -9); g.stroke();
  if (b.skin) { g.fillStyle = b.skin; g.beginPath(); g.ellipse(19, 0, 7, 5, -.5, 0, TAU); g.fill() }
  g.fillStyle = b.head; g.beginPath(); g.arc(22, -10, 10, 0, TAU); g.fill();
  // bill
  g.fillStyle = b.bill; g.beginPath(); g.moveTo(27, -16); g.quadraticCurveTo(48, -17, 55, 2); g.quadraticCurveTo(42, -5, 27, -3); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(70,35,10,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(28, -8.500); g.quadraticCurveTo(43, -9, 54, 1); g.stroke();
  // casque
  g.fillStyle = b.casque; g.beginPath();
  if (b.shape === 'horn') { g.moveTo(19, -17); g.quadraticCurveTo(30, -20, 40, -14); g.quadraticCurveTo(43, -22, 52, -27); g.quadraticCurveTo(39, -34, 26, -27); g.quadraticCurveTo(20, -23, 19, -17) }
  else if (b.shape === 'low') { g.moveTo(20, -17); g.quadraticCurveTo(24, -26, 38, -23); g.quadraticCurveTo(45, -21, 44, -12); g.quadraticCurveTo(34, -17, 20, -17) }
  else if (b.shape === 'ridge') { g.moveTo(21, -17); g.quadraticCurveTo(28, -23, 40, -14); g.quadraticCurveTo(30, -17, 21, -17) }
  else { g.moveTo(17, -15); g.quadraticCurveTo(18, -28, 32, -27); g.quadraticCurveTo(42, -26, 42, -12); g.quadraticCurveTo(32, -16, 17, -15) }
  g.fill(); g.fillStyle = b.tip;
  if (b.shape === 'horn') { g.beginPath(); g.moveTo(43, -21); g.quadraticCurveTo(46, -25, 52, -27); g.quadraticCurveTo(46, -31, 39, -31); g.quadraticCurveTo(39, -25, 43, -21); g.fill() }
  else if (b.shape === 'low') { g.beginPath(); g.ellipse(40, -18, 4, 3, .8, 0, TAU); g.fill() }
  else if (b.shape === 'helmet') { g.beginPath(); g.moveTo(37, -25); g.quadraticCurveTo(43, -22, 42, -12); g.lineTo(37, -14); g.fill() }
  // eye
  g.fillStyle = '#fff'; g.beginPath(); g.arc(24, -11, 4.600, 0, TAU); g.fill();
  if (blink) { g.strokeStyle = '#14262b'; g.lineWidth = 2; for (const s of [1, -1]) { g.beginPath(); g.moveTo(21.500, -11 - 2.500 * s); g.lineTo(26.500, -11 + 2.500 * s); g.stroke() } }
  else { g.fillStyle = b.eye; g.beginPath(); g.arc(24.800, -11, 3, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(25.300, -11, 1.600, 0, TAU); g.fill() }
  // wing: wing runs from -1 (up) to 1 (down)
  g.translate(2, -4); g.scale(1, wing || .01);
  g.fillStyle = mix(b.body, '#6f8791', .28);
  g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(6, 22, -8, 34);
  for (let i = 0; i < 4; i++) { const x = -8 - i * 6, y = 34 - i * 7; g.quadraticCurveTo(x - 6, y + 1, x - 5, y - 5) }
  g.quadraticCurveTo(-22, 2, -12, -2); g.closePath(); g.fill();
  g.fillStyle = b.body; g.beginPath(); g.ellipse(-3, 6, 11, 9, .2, 0, TAU); g.fill();
  g.restore();
}

/* A small kingfisher facing left, about 34 wide */
function drawSmall(g, x, y, t) {
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  const body = () => { g.beginPath(); g.ellipse(1, 1, 12, 8.500, .12, 0, TAU); g.moveTo(-1, -5); g.arc(-8, -5, 8, 0, TAU) };
  g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 5; body(); g.stroke();
  g.fillStyle = '#123a8c'; g.beginPath(); g.moveTo(9, -3); g.lineTo(21, -1); g.lineTo(20, 4); g.lineTo(9, 5); g.fill();
  g.fillStyle = '#2b2b33'; g.beginPath(); g.moveTo(-14, -8); g.lineTo(-29, -3); g.lineTo(-14, -1); g.fill(); g.fillStyle = '#e4572e'; g.beginPath(); g.moveTo(-14, -4); g.lineTo(-29, -3); g.lineTo(-14, -1); g.fill();
  g.fillStyle = '#1e6fe0'; body(); g.fill(); g.fillStyle = '#ff8a1f'; g.beginPath(); g.ellipse(-1, 5, 10, 5, .1, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3, -2, 3.500, 2, .3, 0, TAU); g.arc(-10, -7, 3, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(-10.700, -7, 1.700, 0, TAU); g.fill();
  g.translate(3, -3); g.scale(1, Math.sin(t * 22)); g.fillStyle = '#123a8c'; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(2, 16, 15, 19); g.quadraticCurveTo(13, 6, 8, 0); g.fill(); g.restore();
}
function drawFig(g, x, y, t) {
  g.save(); g.translate(x, y + Math.sin(t * 4 + x * .02) * 2.500);
  g.fillStyle = '#5b1230'; g.beginPath(); g.arc(0, 1, 10.500, 0, TAU); g.fill();
  g.fillStyle = '#e8356b'; g.beginPath(); g.arc(0, 1, 8, 0, TAU); g.fill();
  g.fillStyle = '#ffb3c8'; g.beginPath(); g.ellipse(-3, -2, 2.600, 1.700, -.7, 0, TAU); g.fill();
  g.strokeStyle = '#2c5b22'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -7); g.lineTo(2, -13); g.stroke();
  g.fillStyle = '#7ccf3d'; g.beginPath(); g.ellipse(6, -12, 5, 2.600, -.4, 0, TAU); g.fill(); g.restore();
}

/* ---- trees. The leafy head is 80 wide and 44 tall, the trunk 26 wide: the same as the crash boxes ---- */
const LEAF = [['#0d3b34', '#1f7a4d', '#4fae4f'], ['#153a2a', '#3a7f2f', '#8abf3a'], ['#0c3542', '#1a6f69', '#46ab86']];
function crown(g, seed, dir) {                         // dir 1: head at the top of a tree, -1: hanging down
  const L = LEAF[Math.floor(rnd(seed) * 3)];
  const blobs = [[-29, 21, 14], [29, 21, 14], [-15, 13, 15], [15, 14, 16], [0, 17, 18], [-20, 29, 14], [20, 29, 14], [0, 32, 13]];
  [[3, 0, 0], [0, 1, 0], [-6, 2, -5]].forEach(([grow, c, up]) => { g.fillStyle = L[c]; g.beginPath(); for (const [x, y, r] of c === 2 ? blobs.slice(0, 5) : blobs) { const q = r + grow, yy = dir > 0 ? y + up * .6 : -y + up * .6; g.moveTo(x + q, yy); g.arc(x, yy, q, 0, TAU) } g.fill() });
}
function drawTree(g, x, top, floor, seed) {
  g.save(); g.translate(x, top);
  const h = floor - top + 10;
  g.fillStyle = '#3b3a35'; g.fillRect(-15, 28, 30, h); 
  // buttress roots
  g.fillStyle = '#3b3a35'; g.beginPath(); g.moveTo(-14, h - 74); g.quadraticCurveTo(-17, h - 20, -42, h); g.lineTo(42, h); g.quadraticCurveTo(17, h - 20, 14, h - 74); g.fill();
  g.fillStyle = '#b9b19b'; g.beginPath(); g.moveTo(-11, h - 72); g.quadraticCurveTo(-13, h - 18, -35, h); g.lineTo(35, h); g.quadraticCurveTo(13, h - 18, 11, h - 72); g.fill();
  g.fillStyle = '#e4dcc4'; g.beginPath(); g.moveTo(-11, h - 72); g.quadraticCurveTo(-13, h - 18, -35, h); g.lineTo(-18, h); g.quadraticCurveTo(-5, h - 24, -4, h - 72); g.fill();
  g.fillStyle = '#b9b19b'; g.fillRect(-12, 28, 24, h - 98); g.fillStyle = '#e4dcc4'; g.fillRect(-12, 28, 8, h - 98);
  g.fillStyle = '#8d8571'; for (let i = 0; i < (h - 110) / 46; i++) g.fillRect(-2 + rnd(seed + i) * 9, 52 + i * 46, 6, 3);
  crown(g, seed, 1); g.restore();
}
function drawVine(g, x, end, seed) {
  g.save(); g.translate(x, end);
  g.lineCap = 'round';
  for (const [w, c] of [[9, '#2a2417'], [5, '#8a7443']]) { g.strokeStyle = c; g.lineWidth = w; for (const [o, p] of [[-7, 0], [7, 2], [0, 4]]) { g.beginPath(); for (let y = -20; y > -end - 20; y -= 14) { const q = o + Math.sin(y * .045 + p + seed) * 5; y === -20 ? g.moveTo(q, y) : g.lineTo(q, y) } g.stroke() } }
  const L = LEAF[Math.floor(rnd(seed) * 3)];
  for (let y = -66, i = 0; y > -end; y -= 34, i++) { const s = i % 2 ? 1 : -1; g.fillStyle = L[0]; g.beginPath(); g.ellipse(s * 11, y, 11, 6.500, s * .5, 0, TAU); g.fill(); g.fillStyle = L[2]; g.beginPath(); g.ellipse(s * 11, y, 8, 4, s * .5, 0, TAU); g.fill() }
  crown(g, seed, -1);
  if (rnd(seed + 9) > .45) for (const [a, b] of [[-17, -22], [14, -15], [2, -32]]) { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 5; i++) { const q = i * TAU / 5; g.moveTo(a, b); g.arc(a + Math.cos(q) * 4, b + Math.sin(q) * 4, 3.200, 0, TAU) } g.fill(); g.fillStyle = '#c13fa0'; g.beginPath(); g.arc(a, b, 2.500, 0, TAU); g.fill() }
  g.restore();
}

/* ---- sky and land, four times of day ---- */
const TIMES = [
  { a: '#2fa7c9', b: '#c9f0dc', far: '#6fb5b8', mid: '#2f8478', near: '#175a4f', floor: '#0d3630', sun: '#fff6c9', y: .24, dark: 0 },
  { a: '#ef6a3a', b: '#ffd77a', far: '#c9705a', mid: '#7a3f4c', near: '#45283c', floor: '#25182b', sun: '#fff0b0', y: .5, dark: .08 },
  { a: '#0c1f4a', b: '#2f6f96', far: '#25507a', mid: '#163a5a', near: '#0d2740', floor: '#071726', sun: '#f4f1dc', y: .2, dark: .3 },
  { a: '#6b6fc4', b: '#ffc3b0', far: '#a08abf', mid: '#53648f', near: '#2c4668', floor: '#152a3f', sun: '#ffe7c7', y: .56, dark: .1 }
];
function skyAt(p) {                                    // p: 0..4, blends near each change
  const i = Math.floor(p) % 4, f = p % 1, t = f < .75 ? 0 : (f - .75) / .25, A = TIMES[i], B = TIMES[(i + 1) % 4]; if (!t) return A;
  const o = {}; for (const k in A) o[k] = typeof A[k] === 'number' ? A[k] + (B[k] - A[k]) * t : mix(A[k], B[k], t); return o;
}
const MOUNT = [[0, 0], [60, 22], [150, 34], [235, 78], [300, 116], [352, 176], [392, 214], [420, 206], [462, 226], [505, 190], [560, 150], [640, 118], [700, 124], [770, 82], [860, 44], [980, 24], [1100, 0]]; // a ridge like Mount Santubong
function drawLand(g, W, H, floor, s, d, t) {
  const sk = g.createLinearGradient(0, 0, 0, floor); sk.addColorStop(0, s.a); sk.addColorStop(1, s.b); g.fillStyle = sk; g.fillRect(0, 0, W, H);
  if (s.dark > .15) { g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { g.globalAlpha = (s.dark - .15) * 6 * (.45 + .55 * Math.abs(Math.sin(t * .8 + i))); const r = 1 + rnd(i + 5); g.fillRect(rnd(i) * W, rnd(i + 99) * floor * .6, r, r) } g.globalAlpha = 1 }
  g.fillStyle = s.sun; g.globalAlpha = .22; g.beginPath(); g.arc(W * .72, floor * s.y, 66, 0, TAU); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(W * .72, floor * s.y, 44, 0, TAU); g.fill();
  // clouds
  g.fillStyle = '#fff'; g.globalAlpha = .34 - s.dark * .7; for (let i = 0; i < 5; i++) { const span = W + 360, x = ((i * 330 - d * .05) % span + span) % span - 180, y = 90 + rnd(i + 40) * 200; g.beginPath(); for (const [a, b, w, h] of [[0, 0, 78, 11], [26, -10, 42, 13], [-22, -6, 34, 10]]) { g.moveTo(x + a + w, y + b); g.ellipse(x + a, y + b, w, h, 0, 0, TAU) } g.fill() } g.globalAlpha = 1;
  // mountain
  g.fillStyle = s.far; const mw = 1500; for (let x = -((d * .08 + 260) % mw); x < W; x += mw) { g.beginPath(); g.moveTo(x, floor); MOUNT.forEach(([a, b]) => g.lineTo(x + a, floor - 60 - b)); g.lineTo(x + 1100, floor); g.fill() }
  g.fillRect(0, floor - 64, W, 70);
  g.fillStyle = s.b; g.globalAlpha = .4; g.fillRect(0, floor - 92, W, 16); g.fillRect(0, floor - 70, W, 8); g.globalAlpha = 1;
  canopy(g, W, floor, s.mid, d * .22, 74, 64, 3);
  // longhouse, one every few screens
  const hw = 1350; for (let x = 620 - (d * .42 % hw); x < W + 200; x += hw) if (x > -260) house(g, x, floor - 112, s);
  canopy(g, W, floor, s.near, d * .42, 34, 84, 11);
}
function canopy(g, W, floor, col, d, h, gap, seed) {
  g.fillStyle = col; g.fillRect(0, floor - h, W, h + 6); g.beginPath(); const a = Math.floor(d / gap) - 1;
  for (let i = a; i < a + W / gap + 4; i++) { const x = i * gap - d, r = rnd(i + seed), q = gap * (.42 + r * .28), y = floor - h - r * 22; g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); if (r > .72) { g.rect(x - 2.500, y - 58, 5, 60); g.moveTo(x + 24, y - 60); g.ellipse(x, y - 60, 24, 11, 0, 0, TAU) } } g.fill();
}
function house(g, x, y, s) {
  g.fillStyle = mix(s.near, '#000000', .3); for (let i = 0; i < 9; i++) g.fillRect(x + 6 + i * 25, y, 5, 90);
  g.fillRect(x, y - 24, 212, 28); g.fillStyle = mix(s.mid, '#a8562c', .55); g.beginPath(); g.moveTo(x - 12, y - 20); g.lineTo(x + 8, y - 54); g.lineTo(x + 204, y - 54); g.lineTo(x + 224, y - 20); g.fill();
  g.fillStyle = s.dark > .05 ? '#ffd873' : mix(s.near, '#ffffff', .25); for (let i = 0; i < 7; i++) g.fillRect(x + 14 + i * 28, y - 16, 12, 11);
}
function drawFloor(g, W, H, floor, s, d) {
  g.fillStyle = s.floor; g.fillRect(0, floor + 6, W, H - floor); g.beginPath(); const gap = 34, a = Math.floor(d / gap) - 1;
  for (let i = a; i < a + W / gap + 4; i++) { const x = i * gap - d, k = .8 + rnd(i) * .7; for (let j = -2; j <= 2; j++) { g.moveTo(x - 4, floor + 14); g.quadraticCurveTo(x + j * 9 * k, floor - 14 * k, x + j * 17 * k, floor + (Math.abs(j) * 5 - 9) * k); g.quadraticCurveTo(x + j * 9 * k + 5, floor, x + 6, floor + 14) } } g.fill();
}
