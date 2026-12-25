'use strict';
/* Jom Karaoke: songs play in YouTube's own embedded player; titles come from YouTube's oEmbed service. */
const $ = i => document.getElementById(i), KEY = 'jom-karaoke-2', TKEY = 'jom-karaoke-titles-2', DAY = 864e5;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const icon = n => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), u = document.createElementNS(N, 'use'); s.setAttribute('viewBox', '0 0 24 24'); u.setAttribute('href', '#i-' + n); s.append(u); return s };
const S = { queue: [], saved: [], mine: [], lists: {}, bad: {} }; let T = {};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); T = JSON.parse(localStorage.getItem(TKEY)) || {} } catch {}
S.miss ||= {}; for (const k in S.bad) if (Date.now() - S.bad[k] > 14 * DAY) delete S.bad[k];
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
let tk; const keepT = () => { clearTimeout(tk); tk = setTimeout(() => { try { localStorage.setItem(TKEY, JSON.stringify(T)) } catch {} }, 600) };
const themes = () => THEMES.concat(S.mine);

/* ---------- tidy song names ---------- */
const JUNK = /karao?ke?|karok|no[n ]*[- ]?vo[ck]al|tanpa vo[ck]al|minus ?one|instrumental|backing track|official|music video|lyrics?|lirik|versi\b|\bHD\b|\bHQ\b|\b4K\b|high quality|伴奏|卡拉|KTV|純音樂|纯音乐|去人聲|去人声/i;
const strip = t => t.replace(/#\S+/g, ' ').replace(/\b(karaoke|karaok|tanpa vo[ck]al|no vo[ck]al|non vo[ck]al|minus one|versi asal|full hd|hd|hq|4k|video lirik|lirik video|lagu melayu|ktv)\b/gi, ' ').replace(/卡拉\s?ok|伴奏版?|純音樂|纯音乐|去人聲|去人声|伴唱/gi, ' ').replace(/\.(mp4|avi|hd|wmv|flv)\b/gi, ' ').replace(/\s*[:\-–_~]+\s*(?=[:\-–_~]|$)/g, ' ').replace(/^[\s\-–:_|.,]+|[\s\-–:_|,.]+$/g, '').replace(/\s+/g, ' ').trim();
function tidy(raw) {
  let t = raw.replace(/[《》]/g, ' ').replace(/\s*[(\[【「][^)\]】」]*[)\]】」]/g, m => JUNK.test(m) || !/\p{L}/u.test(m) ? ' ' : m);
  const p = t.split(/\s*(?:\|+|\/\/|\s[lI](?=\s+(?:4K|Karaoke|lagu)))\s*/i).map(x => [strip(x), JUNK.test(x)]).filter(x => x[0].length > 1), good = p.filter((x, i) => !i || !x[1]);
  t = good.map(x => x[0]).join(' - '); if (t.length < 2) t = raw; if (/[A-Z]/.test(t) && t === t.toUpperCase()) t = t.toLowerCase().replace(/(^|[\s(\-.\/])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()); return t;
}
const name = id => T[id] ? T[id][0] : 'Loading song name', chan = id => T[id] ? T[id][1] : '';

/* ---------- YouTube ---------- */
let ytReady; const yt = new Promise((ok, no) => { ytReady = ok; setTimeout(() => window.YT && YT.Player || no(new Error('yt')), 20000) }); yt.catch(() => {});
window.onYouTubeIframeAPIReady = () => ytReady();
{ const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s) }
/* Reads which songs are in a playlist. Each playlist gets its own small player that never plays, so lists cannot mix. */
let busyN = 0; const waiting = [], reading = {};
const slot = () => new Promise(ok => { if (busyN < 3) { busyN++; ok() } else waiting.push(ok) }), free = () => { const w = waiting.shift(); if (w) w(); else busyN-- };
function readList(list) {
  const c = S.lists[list]; if (c && Date.now() - c.t < 5 * DAY) return Promise.resolve(c.v);
  return reading[list] ||= (async () => {
    await slot(); let p; const box = el('div'); $('helper-box').append(box);
    try {
      await Promise.race([yt, new Promise((_, no) => setTimeout(no, 15000))]); let v = null;
      for (const index of [1, 4, 9]) { /* a blocked first video hides the whole list, so start from a later one */
        const inner = el('div'); box.replaceChildren(inner); let last = '', same = 0;
        p = new YT.Player(inner, { width: 200, height: 200, playerVars: { listType: 'playlist', list, index, origin: location.origin }, events: {} });
        for (let n = 0; n < 16 && !v; n++) { await new Promise(r => setTimeout(r, 400)); let g; try { g = p.getPlaylist && p.getPlaylist() } catch {} const k = g ? g.join() : ''; if (k && k === last) { if (++same > 1) v = g.slice() } else same = 0; last = k }
        try { p.destroy() } catch {} p = null; if (v) break;
      }
      if (v) { S.lists[list] = { t: Date.now(), v }; keep(); return v } return c ? c.v : [];
    } catch { return c ? c.v : [] } finally { try { p && p.destroy() } catch {} box.remove(); delete reading[list]; free() }
  })();
}
/* fetch that gives up after 8 seconds, so one stuck request cannot hold up a theme */
const get = u => { const c = new AbortController, t = setTimeout(() => c.abort(), 8000); return fetch(u, { signal: c.signal }).then(async r => ({ ok: r.ok, status: r.status, d: await r.json().catch(() => ({})) })).finally(() => clearTimeout(t)) };
/* 1 = karaoke, 0 = other video, -1 = karaoke copy that still has the singer's voice on it */
const karaokeish = d => /(?<!no |without |tanpa )\b(with lead vocals?|guide vocals?|lead vocals? version)\b/i.test(d.title) ? -1 : JUNK.test(d.title + ' ' + d.author_name) ? 1 : 0;
async function title(id) {
  if (T[id] || S.bad[id]) return; const w = 'https://www.youtube.com/watch?v=' + id;
  try { const r = await get('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(w)); if (r.ok) { const d = r.d; T[id] = [tidy(d.title), d.author_name || '', karaokeish(d)]; return keepT() } if ([400, 401, 403, 404].includes(r.status)) S.bad[id] = Date.now(); return }
  catch { try { const { d } = await get('https://noembed.com/embed?url=' + encodeURIComponent(w)); if (d.title) { T[id] = [tidy(d.title), d.author_name || '', karaokeish(d)]; keepT() } else if (d.error) S.bad[id] = Date.now() } catch {} }
}
async function pool(ids, n, f, each) { let i = 0, d = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < ids.length) { await f(ids[i++]); each && each(++d) } })) }
const ready = {}; /* theme id -> song ids */
async function open(th, say) {
  if (ready[th.id]) return ready[th.id]; let ids = [...(th.videos || [])], miss = 0;
  for (const v of await Promise.all((th.lists || []).map(readList))) { if (!v.length) miss++; ids.push(...v) }
  ids = [...new Set(ids)].filter(x => !S.bad[x]); if (!ids.length) throw new Error('empty');
  await pool(ids, 10, title, n => say && say(n, ids.length)); keep();
  const ok = ids.filter(x => !S.bad[x]), sing = ok.filter(x => !T[x] || T[x][2] === 1), all = ok.filter(x => !T[x] || T[x][2] >= 0); let out = th.any || sing.length < 5 ? all : sing;
  out.sort((a, b) => name(a).localeCompare(name(b))); if (!miss || out.length > 4) ready[th.id] = out; return out;
}

/* ---------- screens ---------- */
let tab = 'songs', theme = null, list = [], run = 0, cur = null, line = [];
const info = t => $('info').textContent = t || '', q = () => $('q').value.trim().toLowerCase();
const hit = (id, w) => { const t = (name(id) + ' ' + chan(id)).toLowerCase(); return w.split(/\s+/).every(x => t.includes(x)) };
async function show(top = true) {
  const me = ++run, w = q(); document.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('top').replaceChildren(); $('list').replaceChildren(); $('list').className = ''; info(''); if (top) scrollTo(0, 0); count();
  if (tab === 'queue') return queueView(); if (tab === 'saved') { head('Saved songs'); const l = S.saved.filter(id => !w || hit(id, w)); if (l.some(id => !T[id])) await pool(l, 8, title); if (me !== run) return; list = l; return songs(l, 'Tap the heart on a song to keep it here.') }
  if (w && !theme) return search(me, w);
  if (!theme) return home();
  head(theme.name, true); info('Opening the songbook');
  try { const l = await open(theme, (n, m) => { if (me === run && n % 5 === 0) info(`Reading song names, ${n} of ${m}`) }); if (me !== run) return; list = l.filter(id => !w || hit(id, w)); info(`${list.length} song${list.length === 1 ? '' : 's'}`); if (list.length > 1) { const b = el('button', 'hot', 'Surprise me'); b.onclick = () => sing(list[Math.random() * list.length | 0], '', list); $('top').querySelector('.row').append(b) } songs(list, w ? 'No song matches that here. Go back to Themes to search all of them.' : 'No songs are available in this theme now.') }
  catch { if (me !== run) return; info(''); const d = el('div', 'empty'); d.append(el('p', '', navigator.onLine ? 'This songbook could not be opened. YouTube may be busy, or the playlist was removed.' : 'You are offline. Connect to the internet, then try again.')); const b = el('button', 'hot', 'Try again'); b.onclick = () => show(); d.append(b); $('list').append(d) }
}
function head(t, back) { const h = el('h2', '', t), r = el('div', 'row'); if (back) { const b = el('button', '', 'All themes'); b.onclick = () => { theme = null; $('q').value = ''; show() }; r.append(b); if (theme.own) { const x = el('button', '', 'Remove theme'); x.onclick = () => { S.mine = S.mine.filter(m => m.id !== theme.id); keep(); theme = null; show(); toast('Theme removed') }; r.append(x) } } $('top').append(h, r) }
function home() {
  const g = $('list'); g.className = 'tiles'; $('top').append(el('h2', '', 'Pick a theme and sing'));
  for (const t of themes()) { const b = el('button', 'tile'); b.style.background = t.color; b.append(el('b', '', t.name), el('span', '', ready[t.id] ? `${ready[t.id].length} songs` : t.note)); b.onclick = () => { theme = t; show() }; g.append(b) }
  const a = el('button', 'tile new'); a.append(el('b', '', 'Add your own'), el('span', '', 'Paste a YouTube link')); a.onclick = () => { $('a-url').value = $('a-name').value = $('a-err').textContent = ''; $('add').showModal() }; g.append(a);
}
async function search(me, w) {
  head('Search all themes'); const draw = done => { if (me !== run) return; const l = [...new Set(themes().flatMap(t => ready[t.id] || []))].filter(id => hit(id, w)).sort((a, b) => name(a).localeCompare(name(b))); list = l; songs(l, done ? 'No song matches. Try fewer words, or add a YouTube link of your own from Themes.' : ''); info(done ? `${l.length} song${l.length === 1 ? '' : 's'} found` : info.last) };
  let n = 0; const all = themes(); for (const t of all) { if (me !== run) return; info(info.last = `Searching theme ${++n} of ${all.length}`); try { await open(t) } catch {} draw(false) } draw(true);
}
function songs(l, none) { const f = document.createDocumentFragment(); l.forEach(id => f.append(row(id))); if (!l.length && none) f.append(el('p', 'empty', none)); $('list').replaceChildren(f) }
function row(id) {
  const r = el('div', 'song'), p = el('button', 'pic'), im = new Image, b = el('button', 'go'), a = el('button', 'i'), h = el('button', 'i'); r.dataset.id = id; im.loading = 'lazy'; im.alt = ''; im.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`; p.append(im); p.tabIndex = -1; p.setAttribute('aria-hidden', 'true');
  b.append(el('b', '', name(id)), el('span', '', chan(id))); p.onclick = b.onclick = () => sing(id, '', list); a.append(icon('plus')); a.setAttribute('aria-label', 'Add to queue: ' + name(id)); a.onclick = () => { S.queue.push({ id, who: '' }); keep(); count(); toast('Added to the queue') }; h.append(icon('heart')); h.onclick = () => fav(id); heart(h, id); r.append(p, b, a, h); if (cur && cur.id === id) r.classList.add('now'); return r;
}
function queueView() {
  head('Queue'); list = []; if (!S.queue.length) return $('list').append(el('p', 'empty', 'The queue is empty. Tap the plus sign beside a song to line it up, then add the singer’s name here.'));
  const c = el('button', '', 'Clear queue'); c.onclick = () => { S.queue = []; keep(); show() }; if (!cur) { const s = el('button', 'hot', 'Start singing'); s.onclick = next; $('top').querySelector('.row').append(s) } $('top').querySelector('.row').append(c); info(`${S.queue.length} song${S.queue.length === 1 ? '' : 's'} waiting`);
  S.queue.forEach((x, i) => { const r = el('div', 'song q'), b = el('button', 'go'), u = el('button', 'i'), d = el('button', 'i'), n = el('input'); b.append(el('b', '', `${i + 1}. ${name(x.id)}`), el('span', '', 'Tap to sing now')); b.onclick = () => { S.queue.splice(i, 1); keep(); sing(x.id, x.who); show(false) }; u.append(icon('up')); u.setAttribute('aria-label', 'Move up ' + name(x.id)); u.disabled = !i; if (!i) u.style.opacity = .3; u.onclick = () => { S.queue.splice(i - 1, 0, ...S.queue.splice(i, 1)); keep(); show(false); bar() }; d.append(icon('x')); d.setAttribute('aria-label', 'Remove ' + name(x.id)); d.onclick = () => { S.queue.splice(i, 1); keep(); show(false); bar() }; n.type = 'text'; n.maxLength = 30; n.placeholder = 'Singer name'; n.setAttribute('aria-label', 'Singer for ' + name(x.id)); n.value = x.who; n.oninput = () => { x.who = n.value; keep(); bar() }; r.append(b, u, d, n); $('list').append(r) });
}
const count = () => { $('count').textContent = S.queue.length; $('count').hidden = !S.queue.length };
function heart(b, id) { const on = S.saved.includes(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove from saved: ' : 'Save: ') + name(id)) }
function fav(id) { S.saved = S.saved.includes(id) ? S.saved.filter(x => x !== id) : [id, ...S.saved]; keep(); document.querySelectorAll('.song').forEach(r => r.dataset.id === id && r.children[3] && heart(r.children[3], id)); if (cur) heart($('b-fav'), cur.id); if (tab === 'saved') show(false) }
let tt; function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 2600) }

/* ---------- singing ---------- */
let P = null, wait = 0, fails = 0, missed = [];
async function sing(id, who, from) {
  clearInterval(wait); cur = { id, who: who || '' }; if (from && from.length) line = from.slice(); $('stage').hidden = false; document.body.classList.add('singing'); heart($('b-fav'), id); bar(); mark(); title(id).then(bar);
  try { await yt } catch { toast('YouTube did not load. Check your connection.'); return }
  if (P && P.loadVideoById) return P.loadVideoById(id); if (P) return;
  P = new YT.Player('player', { width: '100%', height: '100%', videoId: id, playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin }, events: {
    onReady: e => { if (cur && cur.id !== id) e.target.loadVideoById(cur.id); else e.target.playVideo() },
    onStateChange: e => { if (e.data === 1) { fails = 0; missed = []; if (cur && S.miss[cur.id]) { delete S.miss[cur.id]; keep() } clearInterval(wait); bar() } if (e.data === 0) soon() },
    onError: () => { if (!cur) return; missed.push(cur.id); S.miss[cur.id] = (S.miss[cur.id] || 0) + 1; if (S.miss[cur.id] > 1) S.bad[cur.id] = Date.now(); keep(); for (const k in ready) ready[k] = ready[k].filter(x => x !== cur.id); const at = line.indexOf(cur.id); if (at >= 0) { line = line.filter(x => x !== cur.id); line.at0 = at } if (++fails > 6) { for (const x of missed) { delete S.bad[x]; delete S.miss[x] } missed = []; for (const k in ready) delete ready[k]; keep(); return toast('Several songs in a row did not play. YouTube may be busy. Try again in a few minutes.') } toast('That video is not available here. Trying the next song.'); next(true) } } });
}
const upNext = () => { if (S.queue.length) return S.queue[0]; if (!line.length || !cur) return null; const i = line.indexOf(cur.id); return { id: line[i < 0 ? (line.at0 || 0) % line.length : (i + 1) % line.length], who: '' } };
function next() { clearInterval(wait); const n = upNext(); if (!n || (cur && n.id === cur.id && !S.queue.length)) return toast('No more songs lined up. Pick one from a theme.'); if (S.queue.length) { S.queue.shift(); keep(); count(); if (tab === 'queue') { sing(n.id, n.who); return show(false) } } sing(n.id, n.who) }
function soon() { const n = upNext(); if (!n) return; let s = 6; const tick = () => { $('next').textContent = `${n.who ? n.who + ', get ready. ' : ''}${name(n.id)} starts in ${s}`; if (s-- <= 0) next() }; clearInterval(wait); tick(); wait = setInterval(tick, 1000) }
function bar() { if (!cur) return; $('now').textContent = (cur.who ? cur.who + ': ' : '') + name(cur.id); const n = upNext(); $('next').textContent = n ? 'Next: ' + name(n.id) + (n.who ? ', ' + n.who : '') : 'Add songs to the queue for the next singer' }
const mark = () => document.querySelectorAll('.song').forEach(r => r.classList.toggle('now', !!cur && r.dataset.id === cur.id));
function stop() { clearInterval(wait); leave(); if (P && P.stopVideo) P.stopVideo(); cur = null; $('stage').hidden = true; document.body.classList.remove('singing'); mark(); if (tab === 'queue') show(false) }
const root = document.documentElement;
function leave() { root.classList.remove('full'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); label() }
const label = () => $('b-full').textContent = root.classList.contains('full') || document.fullscreenElement ? 'Exit party screen' : 'Party screen';
$('b-full').onclick = async () => { if (root.classList.contains('full') || document.fullscreenElement) return leave(); if ($('stage').requestFullscreen && !/iPhone/.test(navigator.userAgent)) try { await $('stage').requestFullscreen(); return label() } catch {} root.classList.add('full'); label() };
document.addEventListener('fullscreenchange', label);
$('b-next').onclick = next; $('b-stop').onclick = stop; $('b-fav').onclick = () => cur && fav(cur.id); $('b-again').onclick = () => { clearInterval(wait); if (P && P.seekTo) { P.seekTo(0, true); P.playVideo() } bar() };

/* ---------- controls ---------- */
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (tab === b.dataset.tab && tab === 'songs') theme = null; tab = b.dataset.tab; $('q').value = ''; show() });
$('home').onclick = () => { tab = 'songs'; theme = null; $('q').value = ''; show() };
let ty; $('q').oninput = () => { clearTimeout(ty); ty = setTimeout(() => { if (tab === 'queue') tab = 'songs'; show() }, 500) }; $('find').onsubmit = e => { e.preventDefault(); clearTimeout(ty); $('q').blur(); if (tab === 'queue') tab = 'songs'; show() };
$('a-ok').onclick = e => { const u = $('a-url').value.trim(), l = (u.match(/[?&]list=([\w-]{10,})/) || [])[1], v = (u.match(/(?:[?&]v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1], n = $('a-name').value.trim() || 'My songs';
  if (!l && !v) { e.preventDefault(); $('a-err').textContent = 'That is not a YouTube playlist or video link.'; return }
  let t = S.mine.find(m => m.name.toLowerCase() === n.toLowerCase()); if (!t) S.mine.push(t = { id: 'm' + Date.now(), name: n, note: 'Your own songs', color: '#2b1036', lists: [], videos: [], any: true, own: true });
  if (l && !/^RD/.test(l)) t.lists.includes(l) || t.lists.push(l); else if (v) t.videos.includes(v) || t.videos.push(v); else { e.preventDefault(); $('a-err').textContent = 'YouTube mixes cannot be added. Use a normal playlist link.'; return } delete ready[t.id]; keep(); tab = 'songs'; theme = t; setTimeout(show) };
show();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
