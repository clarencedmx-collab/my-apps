/* Original music made in the browser, so there is nothing to license. Mixed with the voice and small sound effects. */
export const RATE = 48000;
export const TUNES = { ceria: ['Bright', 118], santai: ['Relaxed', 84], padu: ['Hype', 140], borneo: ['Borneo', 100], mewah: ['Smooth', 112] };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const PLAN = {
  ceria: { ch: [[60, 64, 67], [67, 71, 74], [57, 60, 64], [65, 69, 72]], lead: [76, 0, 79, 76, 0, 74, 72, 0, 74, 0, 76, 0, 79, 0, 81, 79], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x..x..x.x..x..x.', wave: 'triangle', arp: 'x.x.x.x.x.x.x.x.' },
  santai: { ch: [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]], lead: [0, 0, 76, 0, 0, 74, 0, 0, 72, 0, 0, 69, 0, 0, 0, 0], kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', bass: 'x.....x...x.....', wave: 'sine', arp: 'x...x...x...x...' },
  padu: { ch: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]], lead: [69, 0, 0, 72, 0, 0, 69, 0, 67, 0, 0, 64, 0, 0, 0, 0], kick: 'x......x..x.....', snare: '........x.......', hat: 'x.x.x.xxx.x.xxxx', bass: 'x......x..x.....', wave: 'sawtooth', arp: '................' },
  borneo: { ch: [[62, 69], [62, 69], [60, 67], [62, 69]], lead: [74, 0, 76, 79, 0, 76, 74, 0, 71, 0, 74, 76, 0, 74, 71, 69], kick: 'x.....x.x.......', snare: '....x.....x...x.', hat: 'x.xx..x.x.xx..x.', bass: 'x.......x.......', wave: 'pluck', arp: '..x...x...x...x.' },
  mewah: { ch: [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 60, 64, 67]], lead: [0, 0, 0, 81, 0, 0, 79, 0, 0, 0, 76, 0, 0, 74, 0, 0], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...xx', bass: '..x...x...x...x.', wave: 'triangle', arp: '..x..x....x..x..' },
};
function noise(ac) { if (ac._n) return ac._n; const b = ac.createBuffer(1, RATE, RATE), d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1 } return ac._n = b }
function tone(ac, out, f, t, len, vol, type, cut) {
  const g = ac.createGain(), o = ac.createOscillator(); let node = o; const pluck = type === 'pluck'; o.type = pluck ? 'triangle' : type; o.frequency.value = f;
  if (cut) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut * 2, t); q.frequency.exponentialRampToValueAtTime(cut, t + .15); o.connect(q); node = q }
  if (pluck) { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.type = 'sawtooth'; o2.frequency.value = f * 2.003; g2.gain.setValueAtTime(.35, t); g2.gain.exponentialRampToValueAtTime(.001, t + .09); o2.connect(g2).connect(g); o2.start(t); o2.stop(t + .1) }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); node.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function hit(ac, out, t, vol, len, freq, type = 'highpass') { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(ac); f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f).connect(g).connect(out); s.start(t, (t * 7) % .5, len + .02) }
function kick(ac, out, t, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g).connect(out); o.start(t); o.stop(t + .3) }
function band(ac, out, id, len) {
  const p = PLAN[id], step = 60 / TUNES[id][1] / 4;
  for (let i = 0, t = 0; t < len - .15; i++, t = i * step) {
    const s = i % 16, bar = (i / 16 | 0) % 4, c = p.ch[bar], h = (i / 16 | 0) % 2, on = k => p[k][s] === 'x';
    if (on('kick')) kick(ac, out, t, id === 'borneo' ? .55 : .8);
    if (on('snare')) { hit(ac, out, t, id === 'santai' ? .16 : .3, .16, 1500, 'bandpass'); if (id === 'borneo') tone(ac, out, 190, t, .14, .35, 'sine') }
    if (on('hat')) hit(ac, out, t, s % 4 === 2 ? .09 : .06, .05, 7500);
    if (on('bass')) tone(ac, out, hz(c[0] - 24), t, id === 'padu' ? .5 : .28, id === 'padu' ? .6 : .42, id === 'padu' ? 'sine' : 'triangle', 500);
    if (on('arp')) tone(ac, out, hz(c[(i >> 1) % c.length] + 12), t, .3, .1, p.wave === 'sine' ? 'sine' : p.wave, 2600);
    if (s === 0 && id !== 'borneo') for (const n of c) tone(ac, out, hz(n), t, step * 15, .055, id === 'padu' ? 'sawtooth' : 'triangle', 1100);
    if (s === 0 && id === 'borneo') for (const [m, v] of [[1, .3], [2.76, .1], [5.4, .04]]) tone(ac, out, 98 * m, t, 1.8, v, 'sine');
    const n = p.lead[(s + (h ? 4 : 0)) % 16]; if (n && (bar > 0 || s > 7 || id === 'borneo')) tone(ac, out, hz(n - (id === 'padu' ? 12 : 0)), t, id === 'borneo' ? .55 : .26, id === 'padu' ? .1 : .17, p.wave === 'triangle' ? 'square' : p.wave, 2200);
  }
}
/* voices: [{at, pcm(Float32Array), rate}]  cuts: scene start times */
export async function mix({ len, tune, own, volume, voices, cuts, effects }) {
  const ac = new OfflineAudioContext(2, Math.ceil(len * RATE), RATE), lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12; lim.connect(ac.destination);
  const m = ac.createGain(), v = volume * (voices.length ? .8 : 1); m.gain.setValueAtTime(v, 0); m.connect(lim);
  for (const x of voices) { const d = x.pcm.length / x.rate; m.gain.setTargetAtTime(v * .38, Math.max(0, x.at - .08), .05); m.gain.setTargetAtTime(v, x.at + d, .12); const b = ac.createBuffer(1, x.pcm.length, x.rate); b.copyToChannel(x.pcm, 0); const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = 1.15; s.connect(g).connect(lim); s.start(x.at) }
  const end = ac.createGain(); end.gain.setValueAtTime(1, 0); end.gain.setValueAtTime(1, Math.max(0, len - .7)); end.gain.linearRampToValueAtTime(0, len); end.connect(m);
  if (own) { const s = ac.createBufferSource(); s.buffer = own; s.loop = true; s.connect(end); s.start(0) } else if (tune !== 'none') { const q = ac.createGain(); q.gain.value = .62; q.connect(end); band(ac, q, tune, len) }
  if (effects) cuts.forEach((t, i) => { if (i) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = Math.max(0, t - .16); s.buffer = noise(ac); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(400, a); f.frequency.exponentialRampToValueAtTime(5200, a + .28); g.gain.setValueAtTime(.001, a); g.gain.exponentialRampToValueAtTime(.32, a + .16); g.gain.exponentialRampToValueAtTime(.001, a + .32); s.connect(f).connect(g).connect(lim); s.start(a, 0, .4) } tone(ac, lim, 520, t + .12, .09, .2, 'sine'); tone(ac, lim, 880, t + .17, .12, .16, 'sine') });
  return ac.startRendering();
}
/* how open the mouth is, 30 times a second */
export function mouth(voices, len) { const o = new Float32Array(Math.ceil(len * 30) + 2); for (const x of voices) { const n = x.rate / 30 | 0; for (let i = 0; i * n < x.pcm.length; i++) { let s = 0; for (let k = i * n; k < Math.min(x.pcm.length, (i + 1) * n); k += 4) s += x.pcm[k] ** 2; const f = Math.round(x.at * 30) + i; if (f < o.length) o[f] = Math.min(1, Math.sqrt(s / (n / 4)) * 6) } } return o }
export function trim(pcm, rate) { let a = 0, b = pcm.length - 1; while (a < b && Math.abs(pcm[a]) < .012) a++; while (b > a && Math.abs(pcm[b]) < .012) b--; a = Math.max(0, a - rate * .03 | 0); b = Math.min(pcm.length, b + rate * .08 | 0); let m = 0; const o = pcm.slice(a, b); for (const x of o) m = Math.max(m, Math.abs(x)); if (m > .02) for (let i = 0; i < o.length; i++) o[i] *= .85 / m; return o }
