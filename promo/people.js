/* Original cartoon presenters, drawn in code. Origin = chin; the head is about 300 tall. */
export const PEOPLE = {
  maya: { name: 'Maya', skin: '#d9a074', shade: '#bf8259', top: '#8e1f3a', scarf: '#f1c9b8', scarf2: '#dba692', hair: null },
  adam: { name: 'Adam', skin: '#c68a5c', shade: '#a86f45', top: '#1f5f8b', hair: '#1d1412', cut: 'short' },
  lina: { name: 'Lina', skin: '#eebf96', shade: '#d59f74', top: '#f0a92b', hair: '#2a1712', cut: 'long' },
  jo: { name: 'Jo', skin: '#8f5a38', shade: '#744527', top: '#3c7a4f', hair: '#120c0a', cut: 'curly' },
};
const el = (g, x, y, rx, ry, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill() };
const path = (g, c, f) => { g.fillStyle = c; g.beginPath(); f(g); g.closePath(); g.fill() };
export function person(g, id, t, open, point) {
  const p = PEOPLE[id], bob = Math.sin(t * 3.1) * 5 + open * -7, tilt = Math.sin(t * 1.7) * .035 + open * .012, blink = (t + .6) % 3.1 < .13;
  g.save();
  /* arm behind the body */
  path(g, p.top, g => { g.moveTo(-235, 700); g.bezierCurveTo(-245, 260, -215, 130, -80, 95); g.lineTo(80, 95); g.bezierCurveTo(215, 130, 245, 260, 235, 700) });
  path(g, 'rgba(0,0,0,.14)', g => { g.moveTo(-150, 700); g.quadraticCurveTo(-140, 380, -165, 260); g.quadraticCurveTo(-120, 400, -128, 700) });
  if (p.cut === 'long') path(g, p.hair, g => { g.moveTo(-150, -160); g.bezierCurveTo(-215, 0, -190, 160, -165, 215); g.bezierCurveTo(-60, 250, 60, 250, 165, 215); g.bezierCurveTo(190, 160, 215, 0, 150, -160) });
  /* neck */
  if (!p.scarf) { path(g, p.shade, g => { g.moveTo(-52, -40); g.lineTo(52, -40); g.lineTo(62, 105); g.quadraticCurveTo(0, 165, -62, 105) }) }
  g.translate(0, bob); g.rotate(tilt);
  if (p.scarf) { path(g, p.scarf2, g => { g.moveTo(-150, -110); g.bezierCurveTo(-190, 60, -235, 150, -190, 235); g.quadraticCurveTo(0, 380, 190, 235); g.bezierCurveTo(235, 150, 190, 60, 150, -110) }); path(g, p.scarf, g => { g.moveTo(0, -335); g.bezierCurveTo(-185, -335, -185, -120, -160, 0); g.bezierCurveTo(-150, 110, -205, 150, -150, 205); g.quadraticCurveTo(10, 290, 120, 160); g.bezierCurveTo(190, 80, 165, 20, 163, -20); g.bezierCurveTo(185, -130, 185, -335, 0, -335) }) }
  else if (p.cut !== 'long') { el(g, -138, -125, 24, 34, p.shade); el(g, 138, -125, 24, 34, p.shade) }
  if (p.cut === 'curly') for (let i = 0; i < 11; i++) { const a = Math.PI * (1.02 + i * .096); el(g, Math.cos(a) * 135, -165 + Math.sin(a) * 125, 58, 58, p.hair) }
  /* face */
  path(g, p.skin, g => { g.moveTo(0, 8); g.bezierCurveTo(95, 4, 138, -80, 136, -160); g.bezierCurveTo(134, -300, -134, -300, -136, -160); g.bezierCurveTo(-138, -80, -95, 4, 0, 8) });
  el(g, -84, -78, 27, 17, 'rgba(226,70,60,.2)'); el(g, 84, -78, 27, 17, 'rgba(226,70,60,.2)');
  if (p.cut === 'short') path(g, p.hair, g => { g.moveTo(-143, -140); g.bezierCurveTo(-165, -330, -30, -345, 20, -325); g.bezierCurveTo(130, -330, 160, -230, 142, -140); g.bezierCurveTo(130, -205, 100, -225, 60, -228); g.bezierCurveTo(0, -222, -70, -215, -100, -232); g.bezierCurveTo(-125, -205, -136, -180, -143, -140) });
  if (p.cut === 'long') path(g, p.hair, g => { g.moveTo(-152, -70); g.bezierCurveTo(-190, -345, 190, -345, 152, -70); g.bezierCurveTo(140, -160, 95, -215, 25, -240); g.bezierCurveTo(-30, -190, -120, -180, -152, -70) });
  if (p.cut === 'curly') for (const [x, y] of [[-95, -245], [-45, -268], [10, -272], [62, -262], [104, -235]]) el(g, x, y, 42, 36, p.hair);
  if (p.scarf) { g.strokeStyle = p.scarf2; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-126, -190); g.bezierCurveTo(-90, -285, 90, -285, 126, -190); g.stroke() }
  /* eyes, brows, nose */
  const lift = open * 7; for (const s of [-1, 1]) {
    if (blink) { g.strokeStyle = '#2b1812'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 58 - 20, -134); g.quadraticCurveTo(s * 58, -124, s * 58 + 20, -134); g.stroke() }
    else { el(g, s * 58, -136, 23, 26, '#fff'); el(g, s * 58 + (point ? 6 : 0), -134, 14, 17, '#2b1812'); el(g, s * 58 + (point ? 11 : 5), -141, 5, 5, '#fff') }
    g.strokeStyle = p.hair || '#3a211a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 34, -182 - lift); g.quadraticCurveTo(s * 60, -198 - lift, s * 86, -178 - lift); g.stroke();
  }
  g.strokeStyle = p.shade; g.lineWidth = 7; g.beginPath(); g.moveTo(-3, -112); g.quadraticCurveTo(12, -88, -6, -84); g.stroke();
  /* mouth */
  const o = Math.max(.12, open), w = 40 - o * 6; g.save(); g.beginPath(); g.moveTo(-w, -58); g.quadraticCurveTo(0, -52, w, -58); g.bezierCurveTo(w - 4, -58 + 48 * o + 8, -w + 4, -58 + 48 * o + 8, -w, -58); g.fillStyle = '#7a1d22'; g.fill(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-w, -62, w * 2, 14); el(g, 0, -20 + 26 * o, 24, 16, '#e2707a'); g.restore();
  g.restore();
  /* pointing arm */
  const a = point ? Math.sin(t * 5) * .05 : 0; g.save(); g.translate(165, 330); g.rotate(a); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 92; const hx = point ? 175 : 40, hy = point ? -140 : 210; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(point ? 95 : 70, point ? 50 : 120, hx, hy); g.stroke(); g.strokeStyle = p.top; g.lineWidth = 82; g.stroke();
  if (point) { g.translate(hx, hy); g.rotate(.62); el(g, 0, -38, 42, 46, p.skin); g.strokeStyle = p.skin; g.lineWidth = 25; g.beginPath(); g.moveTo(12, -60); g.lineTo(14, -135); g.stroke(); g.lineWidth = 23; g.beginPath(); g.moveTo(-28, -40); g.lineTo(-50, -72); g.stroke(); g.strokeStyle = p.shade; g.lineWidth = 5; g.beginPath(); g.moveTo(-8, -52); g.lineTo(-10, -22); g.moveTo(12, -46); g.lineTo(11, -20); g.stroke() }
  g.restore();
}
