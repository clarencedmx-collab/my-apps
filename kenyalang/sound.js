/* All sound is made here: a plucked-string tune and small effects. No audio files. */
const Sound = (() => {
  let ac, out, music, pluck = {}, timer = 0, next = 0, step = 0, muted = false, on = false;
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];           // major pentatonic
  const freq = n => 196 * Math.pow(2, n / 12);
  // Two eight-beat phrases and a reply; -1 is a rest
  const TUNE = [4,-1,5,4,3,-1,2,3, 4,-1,3,2,0,-1,2,-1, 5,-1,6,5,4,-1,3,4, 2,3,2,1,0,-1,-1,-1];
  function string(f) {                                  // Karplus-Strong plucked string
    const sr = ac.sampleRate, n = Math.round(sr / f), len = Math.floor(sr * 1.3), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) d[i] = (d[i] + d[i - 1]) / 2;
    for (let i = n; i < len; i++) d[i] = .497 * (d[i - n] + d[Math.max(0, i - n - 1)]);
    for (let i = 0; i < 400; i++) d[len - 1 - i] *= i / 400;
    return b;
  }
  function play(f, t, v) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = pluck[f] || (pluck[f] = string(f)); g.gain.value = v; s.connect(g).connect(music); s.start(t) }
  function tick() {
    if (!ac || !on || muted || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .06;
    while (next < ac.currentTime + .35) {
      const n = TUNE[step % 32], beat = .19;
      if (n >= 0) play(freq(SCALE[n]), next, .5);
      if (step % 4 === 0) play(freq(step % 16 < 8 ? -12 : -5), next, .42);
      if (step % 8 === 6) play(freq(7), next, .2);
      next += step % 2 ? beat * .86 : beat * 1.14; step++;
    }
  }
  function tone(type, a, b, dur, v, delay = 0) {
    if (!ac || muted) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
  }
  let noise;
  function air(from, to, dur, v) {
    if (!ac || muted) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
    s.buffer = noise; f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur);
  }
  return {
    wake() {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = .6; out.connect(ac.destination); music = ac.createGain(); music.gain.value = .3; music.connect(out) }
      if (ac.state !== 'running') ac.resume().catch(() => {});
    },
    sleep() { if (ac) ac.suspend().catch(() => {}) },
    mute(m) { muted = m; if (out) out.gain.value = m ? 0 : .6 },
    music(yes) { on = yes; if (yes && !timer) timer = setInterval(tick, 90); if (!yes) { clearInterval(timer); timer = 0 } },
    flap() { air(900, 260, .13, .5) },
    fig(n) { const f = 520 * Math.pow(2, SCALE[n % 8] / 12); tone('triangle', f, f * 1.01, .16, .3) },
    gate() { tone('sine', 392, 523, .11, .16) },
    hit() { tone('square', 190, 55, .28, .22); air(700, 120, .3, .8) },
    wind() { air(300, 2600, .8, .7); [0, 2, 4, 5].forEach((n, i) => tone('triangle', freq(SCALE[n] + 12), freq(SCALE[n] + 12), .3, .22, i * .07)) },
    best() { [0, 2, 3, 5, 7].forEach((n, i) => tone('triangle', freq(SCALE[n] + 12), freq(SCALE[n] + 12), .35, .25, i * .1)) }
  };
})();
