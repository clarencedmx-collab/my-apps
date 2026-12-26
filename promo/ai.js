/* Runs in the background: removes photo backgrounds and makes the voice. Everything happens on this device.
   Voice: Supertonic 3 by Supertone (OpenRAIL-M). Code adapted from its MIT-licensed web example. Cut-out: U2-Net small (Apache 2.0). */
import * as ort from './vendor/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
let cutter, voice; const styles = {};
async function cut({ bitmap }) {
  cutter ||= await ort.InferenceSession.create(new URL('./vendor/u2netp.onnx', import.meta.url).href, opt);
  const S = 320, c = new OffscreenCanvas(S, S), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.drawImage(bitmap, 0, 0, S, S); const d = g.getImageData(0, 0, S, S).data, x = new Float32Array(3 * S * S); let mx = 1; for (let i = 0; i < d.length; i += 4) mx = Math.max(mx, d[i], d[i + 1], d[i + 2]);
  const M = [.485, .456, .406], D = [.229, .224, .225]; for (let i = 0; i < S * S; i++) for (let k = 0; k < 3; k++) x[k * S * S + i] = (d[i * 4 + k] / mx - M[k]) / D[k];
  const r = await cutter.run({ [cutter.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, S, S]) }), o = r[cutter.outputNames[0]].data; let lo = 1, hi = 0; for (let i = 0; i < S * S; i++) { lo = Math.min(lo, o[i]); hi = Math.max(hi, o[i]) }
  const m = new ImageData(S, S); let sum = 0; for (let i = 0; i < S * S; i++) { let a = (o[i] - lo) / (hi - lo || 1); a = Math.max(0, Math.min(1, (a - .18) / .64)); sum += a; m.data[i * 4 + 3] = a * 255 } g.clearRect(0, 0, S, S); g.putImageData(m, 0, 0);
  const W = bitmap.width, H = bitmap.height, out = new OffscreenCanvas(W, H), q = out.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, W, H); q.globalCompositeOperation = 'source-in'; q.drawImage(bitmap, 0, 0);
  const a = q.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y += 2) for (let X = 0; X < W; X += 2) if (a[(y * W + X) * 4 + 3] > 40) { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  if (x1 <= x0 || sum / (S * S) < .01) throw new Error('nothing'); const w = Math.min(W - x0, x1 - x0 + 2), h = Math.min(H - y0, y1 - y0 + 2), f = new OffscreenCanvas(w, h); f.getContext('2d').drawImage(out, -x0, -y0); return { blob: await f.convertToBlob({ type: 'image/png' }) };
}
const HUB = 'https://huggingface.co/Supertone/supertonic-3/resolve/724fb5abbf5502583fb520898d45929e62f02c0b/', BOX = 'alanx-promo-voice-1', FILES = [['duration_predictor', 3.7], ['text_encoder', 36.4], ['vector_estimator', 257], ['vocoder', 101]], TOTAL = 398;
async function get(path, say) {
  let c; try { c = await caches.open(BOX); const h = await c.match(HUB + path); if (h) return new Uint8Array(await h.arrayBuffer()) } catch {}
  const r = await fetch(HUB + path); if (!r.ok) throw new Error('download'); const size = +r.headers.get('content-length') || 0, rd = r.body.getReader(), L = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; L.push(value); n += value.length; say(n) } if (size && n < size) throw new Error('download');
  const b = new Blob(L); L.length = 0; try { await c.put(HUB + path, new Response(b)) } catch {} return new Uint8Array(await b.arrayBuffer());
}
async function loadVoice(say) {
  if (voice) return; const J = async p => JSON.parse(new TextDecoder().decode(await get(p, () => {}))); const cfg = await J('onnx/tts.json'), idx = await J('onnx/unicode_indexer.json'), s = {}; let base = 0;
  for (const [n, mb] of FILES) { const b = await get(`onnx/${n}.onnx`, k => say({ got: Math.round(base + k / 1e6), of: TOTAL })); say({ got: Math.round(base + mb), of: TOTAL }); s[n] = await ort.InferenceSession.create(b, opt); base += mb } voice = { cfg, idx, s };
}
async function style(id) { if (styles[id]) return styles[id]; const j = JSON.parse(new TextDecoder().decode(await get(`voice_styles/${id}.json`, () => {}))), T = k => new ort.Tensor('float32', Float32Array.from(j[k].data.flat(Infinity)), j[k].dims); return styles[id] = { ttl: T('style_ttl'), dp: T('style_dp') } }
async function speak({ text, lang, who, speed = 1.08, steps = 8 }, say) {
  await loadVoice(say); say({ making: true }); const { cfg, idx, s } = voice, st = await style(who), L = lang === 'ms' ? 'id' : 'en';
  let t = text.normalize('NFKD').replace(/[\u{2600}-\u{27BF}\u{1F000}-\u{1FAFF}]/gu, '').replace(/[–—‑]/g, '-').replace(/[“”]/g, '"').replace(/[‘’´`]/g, "'").replace(/[_\[\]|\/#\\]/g, ' ').replace(/\s+/g, ' ').trim(); if (!/[.!?]$/.test(t)) t += '.'; t = `<${L}>${t}</${L}>`;
  const ids = BigInt64Array.from([...t].map(c => BigInt(idx[c.codePointAt(0)] ?? -1))), F = (d, k) => new ort.Tensor('float32', d, k), ti = new ort.Tensor('int64', ids, [1, ids.length]), tm = F(new Float32Array(ids.length).fill(1), [1, 1, ids.length]);
  const du = (await s.duration_predictor.run({ text_ids: ti, style_dp: st.dp, text_mask: tm })).duration.data[0] / speed, em = (await s.text_encoder.run({ text_ids: ti, style_ttl: st.ttl, text_mask: tm })).text_emb, rate = cfg.ae.sample_rate, ch = cfg.ae.base_chunk_size * cfg.ttl.chunk_compress_factor, n = Math.ceil(Math.floor(du * rate) / ch), D = cfg.ttl.latent_dim * cfg.ttl.chunk_compress_factor;
  let z = Float32Array.from({ length: D * n }, () => Math.sqrt(-2 * Math.log(Math.max(1e-4, Math.random()))) * Math.cos(2 * Math.PI * Math.random())); const lm = F(new Float32Array(n).fill(1), [1, 1, n]);
  for (let i = 0; i < steps; i++) z = (await s.vector_estimator.run({ noisy_latent: F(z, [1, D, n]), text_emb: em, style_ttl: st.ttl, latent_mask: lm, text_mask: tm, current_step: F(Float32Array.of(i), [1]), total_step: F(Float32Array.of(steps), [1]) })).denoised_latent.data;
  const w = (await s.vocoder.run({ latent: F(z, [1, D, n]) })).wav_tts.data; return { pcm: Float32Array.from(w.subarray(0, Math.floor(du * rate))), rate };
}
let line = Promise.resolve();
onmessage = ({ data: { id, job, ...a } }) => { line = line.then(async () => { try { const r = await (job === 'cut' ? cut(a) : speak(a, x => postMessage({ id, say: x }))); postMessage({ id, ok: r }, r.pcm ? [r.pcm.buffer] : []) } catch (e) { postMessage({ id, bad: String(e && e.message || e) }) } }) };
