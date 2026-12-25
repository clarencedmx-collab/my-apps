'use strict';
/* Siar: live TV (iptv-org), radio (Radio Browser), films (Internet Archive), own videos. */
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e };
const icon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('viewBox', '0 0 24 24'); u.setAttribute('href', '#i-' + n); s.append(u); return s };
const setIcon = (b, n, label) => { b.querySelector('use').setAttribute('href', '#i-' + n); if (label) b.setAttribute('aria-label', label) };

/* ---------- remembered settings ---------- */
const KEY = 'siar-1';
const S = { tab: 'tv', tvPlace: 'cat/news', tvCat: '', rPlace: 'MY', rTag: '', fit: 'fit', data: false, all: false, saved: [], recent: [], dead: {}, pos: {} };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}) } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
for (const k in S.dead) if (Date.now() - S.dead[k] > 2 * 864e5) delete S.dead[k];

/* ---------- countries ---------- */
const CODES = 'AF AL DZ AD AO AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI KH CM CA CV KY CF TD CL CN CO KM CG CD CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MQ MR MU MX MD MC MN ME MA MZ MM NA NP NL NC NZ NI NE NG MK NO OM PK PS PA PG PY PE PH PL PT PR QA RE RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TC UG UA AE GB US UY UZ VU VA VE VN VI YE ZM ZW XK'.split(' ');
const names = (() => { try { const d = new Intl.DisplayNames(['en'], { type: 'region' }); return c => d.of(c) } catch { return c => c } })();
const PLACES = CODES.map(c => [c, names(c) || c]).sort((a, b) => a[1].localeCompare(b[1]));
const TV_CATS = ['General', 'News', 'Movies', 'Sports', 'Kids', 'Entertainment', 'Music', 'Series', 'Documentary', 'Religious', 'Education', 'Culture', 'Comedy', 'Animation', 'Lifestyle', 'Business', 'Travel', 'Cooking', 'Science', 'Weather'];
const TAGS = [['', 'All'], ['pop', 'Pop'], ['news', 'News'], ['talk', 'Talk'], ['rock', 'Rock'], ['80s', '80s'], ['90s', '90s'], ['jazz', 'Jazz'], ['classical', 'Classical'], ['dance', 'Dance'], ['hip hop', 'Hip hop'], ['country', 'Country'], ['k-pop', 'K-pop'], ['quran', 'Quran'], ['christian', 'Christian'], ['sports', 'Sports'], ['chillout', 'Chill'], ['kids', 'Kids']];

/* ---------- films: each id was checked on the Internet Archive as marked public domain ---------- */
const FILMS = [
 ['Comedy and music', ['his_girl_friday|His Girl Friday|1940', 'charlie_chaplin_film_fest|Charlie Chaplin Festival|1938', 'TheFlyingDeuces|The Flying Deuces|1939', 'AfricaScreams|Africa Screams|1949', 'disorder_in_the_court|Disorder in the Court|1936', 'my_favorite_brunette|My Favorite Brunette|1947', 'royal_wedding|Royal Wedding|1951', 'AtWarWithTheArmy|At War with the Army|1950', 'CC_1916_12_04_TheRink|The Rink|1916', 'CC_1916_10_02_ThePawnshop|The Pawnshop|1916']],
 ['Family', ['gullivers_travels1939|Gulliver\u2019s Travels|1939', 'JungleBook|Jungle Book|1942', 'little_princess|The Little Princess|1939', 'The_Pied_Piper_of_Hamelin|The Pied Piper of Hamelin|1957']],
 ['Mystery and crime', ['TheStranger_0|The Stranger|1946', 'dressed_to_kill|Dressed to Kill|1946', 'secret_weapon|Sherlock Holmes and the Secret Weapon|1943', 'doa_1949|D.O.A.|1949', 'Detour|Detour|1945', 'ScarletStreet|Scarlet Street|1945', 'suddenly|Suddenly|1954', 'Quicksand_clear|Quicksand|1950', 'impact|Impact|1949', 'Hitch_Hiker|The Hitch-Hiker|1953']],
 ['Adventure and western', ['mclintok_widescreen|McLintock!|1963', 'angel_and_the_badman|Angel and the Badman|1947', 'Santa_Fe_Trail_movie|Santa Fe Trail|1940', 'CaptainKidd_|Captain Kidd|1945', 'Kilimanjaro|The Snows of Kilimanjaro|1952', 'Cyrano_DeBergerac|Cyrano de Bergerac|1950', 'mr_robinson_crusoe|Mr. Robinson Crusoe|1932', 'iron_mask|The Iron Mask|1929']],
 ['Horror and science fiction', ['Night.Of.The.Living.Dead_1080p|Night of the Living Dead|1968', 'house_on_haunted_hill_ipod|House on Haunted Hill|1959', 'CarnivalofSouls|Carnival of Souls|1962', 'Horror_Hotel|Horror Hotel|1960', 'white_zombie|White Zombie|1932', 'TheMostDangerousGame|The Most Dangerous Game|1932', 'last_woman_on_earth1960|Last Woman on Earth|1960', 'teenagers_from_outerspace|Teenagers from Outer Space|1959', 'Killers_from_space|Killers from Space|1954']],
 ['Silent classics', ['ThePhantomoftheOpera|The Phantom of the Opera|1925', 'lost_world|The Lost World|1925', '20000LeaguesUndertheSea|20,000 Leagues Under the Sea|1916', 'DasKabinettdesDoktorCaligariTheCabinetofDrCaligari|The Cabinet of Dr. Caligari|1919', 'BattleshipPotemkin|Battleship Potemkin|1925', 'Intolerance|Intolerance|1916']]
].map(([h, l]) => [h, l.map(s => { const [id, n, y] = s.split('|'); return film(id, n, y) })]);
function film(id, n, y) { return { k: 'film', id: 'f:' + id, a: id, n, sub: String(y || ''), img: 'https://archive.org/services/img/' + encodeURIComponent(id) } }
const OFFICIAL = { my: ['Malaysian stations mostly play only in their own free services.', ['RTMKlik (TV1, TV2, Okey)', 'https://rtmklik.rtm.gov.my/'], ['Tonton (Media Prima)', 'https://www.tonton.com.my/']] };

/* ---------- network ---------- */
async function get(url, ms = 20000) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal: c.signal, referrerPolicy: 'no-referrer' }); if (!r.ok) throw Object.assign(new Error('http'), { status: r.status }); return r } finally { clearTimeout(t) } }
function jsonp(url) { return new Promise((ok, no) => { const n = 'siar' + Math.random().toString(36).slice(2), s = document.createElement('script'), t = setTimeout(() => end(no), 20000); const end = (f, v) => { clearTimeout(t); s.remove(); window[n] = () => {}; f(v || new Error('timeout')) }; window[n] = d => end(ok, d); s.onerror = () => end(no); s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + n; document.head.append(s) }) }
const archive = u => get(u).then(r => r.json()).catch(e => { if (e.status) throw e; return jsonp(u) });

/* TV: one small playlist per country, category, or the whole world */
const lists = new Map();
async function tvList(path) {
  if (lists.has(path)) return lists.get(path);
  let text;
  try { text = await (await get('https://iptv-org.github.io/iptv/' + path, 60000)).text() }
  catch (e) { if (e.status === 404) return []; text = await (await get('https://raw.githubusercontent.com/iptv-org/iptv/gh-pages/' + path, 60000)).text() }
  const out = parse(text); lists.set(path, out); return out;
}
function parse(text) {
  const out = [], seen = new Set(); let c = null;
  for (const raw of text.split('\n')) {
    const l = raw.trim(); if (!l) continue;
    if (l.startsWith('#EXTINF')) {
      const at = k => (l.match(new RegExp(k + '="([^"]*)"')) || [])[1] || '';
      let n = l.replace(/"[^"]*"/g, '').split(',').slice(1).join(',').trim(), tags = (n.match(/\[[^\]]+\]/g) || []).join(' '), res = (n.match(/\((\d{3,4})[pi]\)/) || [])[1];
      n = n.replace(/\s*\[[^\]]+\]/g, '').replace(/\s*\(\d{3,4}[pi]\)/, '').trim();
      c = { n, img: at('tvg-logo'), cat: at('group-title').split(';').filter(x => x && x !== 'Undefined'), res, geo: /geo-blocked/i.test(tags), part: /not 24/i.test(tags), needs: /http-(referrer|user-agent)="/.test(l) };
    } else if (l.startsWith('#EXTVLCOPT') && c) { if (/http-(referrer|user-agent)/.test(l)) c.needs = true }
    else if (l[0] !== '#' && c) {
      if (!seen.has(l) && !c.cat.includes('XXX')) { seen.add(l);
        out.push({ k: 'tv', id: 't:' + l, url: l, n: c.n, img: c.img, cat: c.cat, hard: c.needs || !l.startsWith('https:') || /\.mpd(\?|$)/.test(l) || /youtu/.test(l),
          sub: [c.cat[0], c.res && (c.res >= 720 ? 'HD' : ''), c.geo && 'Local viewers only', c.part && 'Part-time'].filter(Boolean).join(', ') }) }
      c = null }
  }
  return out;
}

/* Radio Browser */
let servers;
async function radio(path) {
  if (!servers) { try { servers = [...new Set((await (await get('https://all.api.radio-browser.info/json/servers', 6000)).json()).map(s => 'https://' + s.name))] } catch {} if (!servers || !servers.length) servers = ['https://de1.api.radio-browser.info', 'https://fi1.api.radio-browser.info']; servers.sort(() => Math.random() - .5) }
  let err; for (const s of [...servers]) try { return await (await get(s + path, 12000)).json() } catch (e) { err = e; servers.push(servers.shift()) } throw err;
}
const station = s => ({ k: 'radio', id: 'r:' + s.stationuuid, u: s.stationuuid, url: s.url_resolved || s.url, hls: !!s.hls, n: s.name.trim() || 'Unnamed station', img: s.favicon, sub: [names(s.countrycode || '') || s.country, (s.tags || '').split(',').filter(t => t && t.length > 2 && t.toLowerCase() !== (s.country || '').toLowerCase()).slice(0, 2).join(', '), s.bitrate ? s.bitrate + ' kbps' : ''].filter(Boolean).join(', ') });

/* ---------- browse ---------- */
let queue = [], shown = 0, run = 0, own = [], radioOff = 0, radioMore = false;
const list = $('list'), info = t => { $('info').textContent = t; $('info').hidden = !t };
const q = () => $('q').value.trim();
function picker(id, label, opts, val, on) { const s = el('select'); s.id = id; s.setAttribute('aria-label', label); for (const [v, t] of opts) s.append(new Option(t, v)); s.value = val; if (s.selectedIndex < 0) s.selectedIndex = 0; s.onchange = () => on(s.value); return s }
function chips(items, val, on) { $('chips').replaceChildren(...items.map(([v, t]) => { const b = el('button', '', t); b.setAttribute('aria-pressed', v === val); b.onclick = () => on(v); return b })) }
const flags = c => c.toLowerCase() === 'gb' ? 'uk' : c.toLowerCase();

async function show(keepScroll) {
  const me = ++run, tab = S.tab; keep();
  document.querySelectorAll('[data-tab]').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('q').placeholder = { tv: 'Search channels', radio: 'Search stations', film: 'Search films', saved: 'Search saved' }[tab];
  $('filters').replaceChildren(); $('chips').replaceChildren(); $('more').replaceChildren(); list.replaceChildren(); list.classList.toggle('radios', tab === 'radio'); queue = []; shown = 0;
  if (!keepScroll) scrollTo(0, 0);
  try { await ({ tv: showTV, radio: showRadio, film: showFilms, saved: showSaved })[tab](() => me === run) }
  catch (e) { if (me !== run) return; info(''); const d = el('div', 'empty'); d.append(el('p', '', navigator.onLine ? 'The list could not be loaded. The source may be busy.' : 'You are offline. Connect to the internet, then try again.')); const b = el('button', 'hot', 'Try again'); b.onclick = () => show(); d.append(b); list.replaceChildren(d) }
}
async function showTV(live) {
  const opts = [['cat/news', 'World news'], ['cat/movies', 'World movie channels'], ['cat/sports', 'World sports'], ['cat/kids', 'World kids'], ['cat/music', 'World music'], ['cat/documentary', 'World documentaries'], ['world', 'Whole world']].concat(PLACES.map(([c, n]) => [flags(c), n]));
  $('filters').append(picker('f-place', 'Country or type', opts, S.tvPlace, v => { S.tvPlace = v; S.tvCat = ''; show() }));
  info(S.tvPlace === 'world' ? 'Loading channels from the whole world' : 'Loading channels');
  const cat = S.tvCat, world = S.tvPlace === 'world';
  const all = await tvList(world ? 'index.m3u' : S.tvPlace.startsWith('cat/') ? `categories/${S.tvPlace.slice(4)}.m3u` : `countries/${S.tvPlace}.m3u`); if (!live()) return;
  const have = new Set(all.flatMap(c => c.cat)), cats = [['', 'All'], ...TV_CATS.filter(c => have.has(c)).map(c => [c, c])];
  if (cats.length > 2) chips(cats, cat, v => { S.tvCat = v; show() });
  const find = q().toLowerCase(), hit = all.filter(c => (!cat || c.cat.includes(cat)) && (!find || c.n.toLowerCase().includes(find)));
  const good = hit.filter(c => !c.hard && !S.dead[c.id]), rest = hit.filter(c => c.hard || S.dead[c.id]);
  queue = S.all ? good.concat(rest) : good;
  const off = OFFICIAL[S.tvPlace]; if (off) list.append(official(off));
  info(`${queue.length.toLocaleString()} channel${queue.length === 1 ? '' : 's'}${!S.all && rest.length ? `, ${rest.length.toLocaleString()} hidden that may not play` : ''}`);
  if (!queue.length) list.append(el('p', 'empty', find ? 'No channel matches that name here. Choose Whole world to search every country.' : 'No playable channels are listed here right now. Try another country, or Whole world.'));
  page();
}
function official([text, ...links]) { const d = el('div', 'official'); d.append(el('p', '', text)); for (const [t, u] of links) { const a = el('a', 'btn', t); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; d.append(a) } return d }
async function showRadio(live) {
  $('filters').append(picker('f-place', 'Country', [['', 'Whole world']].concat(PLACES), S.rPlace, v => { S.rPlace = v; show() }));
  chips(TAGS, S.rTag, v => { S.rTag = v; show() });
  info('Loading stations'); radioOff = 0; await moreRadio(live);
  if (live() && !queue.length) list.append(el('p', 'empty', q() ? 'No station matches that name here. Choose Whole world to search every country.' : 'No stations found. Try another country or style.'));
}
async function moreRadio(live) {
  const p = new URLSearchParams({ hidebroken: 'true', is_https: 'true', order: 'clickcount', reverse: 'true', limit: '100', offset: radioOff });
  if (S.rPlace) p.set('countrycode', S.rPlace); if (S.rTag) p.set('tag', S.rTag); if (q()) p.set('name', q());
  const d = await radio('/json/stations/search?' + p); if (!live()) return;
  radioOff += 100; radioMore = d.length === 100; const have = new Set(queue.map(x => x.url));
  queue = queue.concat(d.map(station).filter(s => !have.has(s.url) && have.add(s.url) && (S.all || !S.dead[s.id])));
  info(queue.length ? `${queue.length}${radioMore ? '+' : ''} station${queue.length === 1 ? '' : 's'}, most played first` : ''); page();
}
async function showFilms(live) {
  const lab = el('label', 'file', 'Play my own video'), inp = el('input'); inp.type = 'file'; inp.id = 'own'; inp.accept = 'video/*,.mkv,.mp4,.m4v,.mov,.webm'; inp.multiple = true; lab.append(inp); $('filters').append(lab);
  inp.onchange = () => { own.forEach(o => { if (!cur || cur.id !== o.id) URL.revokeObjectURL(o.url) }); own = [...inp.files].map((f, i) => ({ k: 'film', id: `o:${f.name}:${f.size}`, n: f.name.replace(/\.[^.]+$/, ''), sub: 'From this device', url: URL.createObjectURL(f), mine: true })); if (own.length) { show(true); play(own[0], own) } };
  const find = q();
  if (!find) {
    info('Free films marked public domain on the Internet Archive.');
    if (own.length) group('My videos', own);
    FILMS.forEach(([h, l]) => group(h, l)); queue = own.concat(FILMS.flatMap(f => f[1])); shown = queue.length; return }
  info('Searching films');
  const words = find.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean); if (!words.length) return info('Type part of a film title.');
  const query = `mediatype:movies AND collection:(feature_films OR silent_films) AND licenseurl:*publicdomain* AND year:[1890 TO 1968] AND title:(${words.join(' AND ')}) AND NOT title:(sex OR nudist OR nude OR teaserama)`;
  const d = await archive('https://archive.org/advancedsearch.php?' + new URLSearchParams([['q', query], ['fl[]', 'identifier'], ['fl[]', 'title'], ['fl[]', 'year'], ['sort[]', 'downloads desc'], ['rows', '60'], ['page', '1'], ['output', 'json']]));
  if (!live()) return;
  queue = d.response.docs.map(x => film(x.identifier, [].concat(x.title)[0], x.year));
  info(queue.length ? `${queue.length} film${queue.length === 1 ? '' : 's'} up to 1968` : ''); if (!queue.length) list.append(el('p', 'empty', 'No public-domain film matches that title. New films are not included.')); page();
}
async function showSaved() {
  const f = q().toLowerCase(), ok = x => !f || x.n.toLowerCase().includes(f), a = S.saved.filter(ok), b = S.recent.filter(x => ok(x) && !S.saved.some(s => s.id === x.id)); info('');
  for (const [k, h] of [['tv', 'TV channels'], ['radio', 'Radio stations'], ['film', 'Films']]) group(h, a.filter(x => x.k === k));
  group('Played recently', b); queue = a.concat(b); shown = queue.length;
  if (!queue.length) list.append(el('p', 'empty', f ? 'Nothing saved matches that name.' : 'Tap the heart on a channel, station or film to keep it here.'));
}
function group(h, l) { if (l.length) list.append(el('h2', '', h), ...l.map(card)) }
function page() {
  const n = queue.slice(shown, shown + 80); shown += n.length; list.append(...n.map(card)); $('more').replaceChildren();
  if (shown < queue.length || (S.tab === 'radio' && radioMore)) { const s = el('div'); s.style.height = '1px'; $('more').append(s); eye.disconnect(); eye.observe(s) }
}
const eye = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; eye.disconnect(); if (shown < queue.length) page(); else if (S.tab === 'radio' && radioMore) { const me = run; radioMore = false; moreRadio(() => me === run).catch(() => {}) } }, { rootMargin: '600px' });
function logo(box, it) {
  const init = it.n.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => [...w][0]).join('').toUpperCase() || '?'; box.textContent = init;
  if (/^https:/.test(it.img || '')) { const i = new Image; i.loading = 'lazy'; i.decoding = 'async'; i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onload = () => { if (i.naturalWidth > 1) i.style.position = '' }; i.onerror = () => { box.textContent = init }; i.src = it.img; box.replaceChildren(i) }
}
function card(it) {
  const c = el('div', 'card ' + it.k), b = el('button', 'go'), l = el('span', 'logo'), t = el('span', 'txt'); logo(l, it);
  t.append(el('b', '', it.n), el('span', '', it.sub + (S.dead[it.id] ? ' Failed last time' : ''))); b.append(l, t); c.dataset.id = it.id; b.onclick = () => play(it, queue);
  c.append(b); if (!it.mine) { const h = el('button', 'icon'); h.append(icon('heart')); h.onclick = () => fav(it); c.append(h); heart(h, it) } if (cur && cur.id === it.id) c.classList.add('now'); return c;
}
const isFav = it => S.saved.some(x => x.id === it.id);
function heart(b, it) { const on = isFav(it); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + it.n) }
const slim = ({ k, id, a, u, url, hls, n, sub, img }) => JSON.parse(JSON.stringify({ k, id, a, u, url: k === 'film' ? undefined : url, hls, n, sub, img }));
function fav(it) { if (it.mine) return; if (isFav(it)) S.saved = S.saved.filter(x => x.id !== it.id); else S.saved.unshift(slim(it)); keep(); paint(); if (S.tab === 'saved') show(true) }
function paint() { document.querySelectorAll('.card').forEach(c => { c.classList.toggle('now', !!cur && c.dataset.id === cur.id); const h = c.querySelector('.icon'), it = h && (queue.find(x => x.id === c.dataset.id)); if (it) heart(h, it) }); if (cur) for (const b of [$('v-fav'), $('m-fav')]) { heart(b, cur); b.hidden = !!cur.mine } }

/* ---------- playing ---------- */
const V = $('video'), A = $('audio'); let cur = null, line = [], hls = null, turn = 0, timer = 0, media = null;
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) || (/Safari/.test(navigator.userAgent) && !/Chrom|Android/.test(navigator.userAgent));
function drop() { turn++; clearTimeout(timer); if (hls) { hls.destroy(); hls = null } for (const m of [V, A]) { m.pause(); m.removeAttribute('src'); m.load() } $('wait').hidden = $('notice').hidden = $('tap').hidden = true }
function stop() { rememberPos(); drop(); cur = null; media = null; leaveFull(); $('stage').hidden = $('mini').hidden = true; document.body.classList.remove('watching', 'radio'); if ('mediaSession' in navigator) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none' } document.title = 'Siar'; paint() }
async function play(it, from) {
  rememberPos(); drop(); const me = turn; cur = it; if (from) line = from.slice();
  const r = it.k === 'radio'; media = r ? A : V; $('stage').hidden = r; $('mini').hidden = !r; document.body.classList.toggle('watching', !r); document.body.classList.toggle('radio', r); if (r) leaveFull();
  $(r ? 'm-name' : 'v-name').textContent = it.n; $(r ? 'm-sub' : 'v-sub').textContent = r ? 'Connecting' : it.sub; if (r) logo($('m-logo'), it);
  $('seek').hidden = it.k !== 'film'; $('n-next').textContent = it.k === 'film' ? 'Next film' : 'Next channel'; document.title = it.n + ' on Siar'; paint(); busy(true); wake(); session(it);
  if (!it.mine) { S.recent = [slim(it), ...S.recent.filter(x => x.id !== it.id)].slice(0, 24); keep() }
  let url = it.url;
  if (it.k === 'film' && !it.mine) { try { url = await filmFile(it.a) } catch { if (me === turn) fail('This film could not be opened.', false); return } if (me !== turn) return }
  if (r && it.u && servers) fetch(servers[0] + '/json/url/' + it.u).catch(() => {}); // Radio Browser asks apps to count plays
  timer = setTimeout(() => { if (me === turn) fail('No picture or sound arrived. The source may be offline or limited to its own country.') }, it.k === 'film' ? 45000 : 22000);
  const native = () => { media.src = url; go() }, stream = it.k === 'tv' ? !/\.(mp4|webm|mp3|aac)(\?|$)/i.test(url) : it.hls || /\.m3u8(\?|$)/i.test(url), can = media.canPlayType('application/vnd.apple.mpegurl');
  const go = () => { const p = media.play(); if (p) p.catch(e => { if (me === turn && e.name === 'NotAllowedError') { clearTimeout(timer); busy(false); if (!r) $('tap').hidden = false; else $('m-sub').textContent = 'Tap play to start' } }) };
  if (stream && !(APPLE && can) && window.Hls && Hls.isSupported()) {
    const h = hls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 20, backBufferLength: 30 }); let fixed = 0;
    h.on(Hls.Events.MANIFEST_PARSED, () => { if (S.data) { const i = h.levels.findIndex(l => l.height && l.height > 480); h.autoLevelCapping = i > 0 ? i - 1 : i === 0 ? 0 : -1 } go() });
    h.on(Hls.Events.ERROR, (_, d) => { if (!d.fatal || me !== turn) return; if (d.type === Hls.ErrorTypes.MEDIA_ERROR && fixed++ < 2) return h.recoverMediaError(); h.destroy(); hls = null; if (can) native(); else fail('This one did not open. It may be offline or limited to its own country or app.') });
    h.loadSource(url); h.attachMedia(media);
  } else native();
}
async function filmFile(id) {
  const d = await archive(`https://archive.org/metadata/${encodeURIComponent(id)}/files`), m = (d.result || []).filter(f => /\.mp4$/i.test(f.name)).map(f => ({ n: f.name, s: +f.size || 9e12, h: +f.height || 0, low: /512kb/i.test(f.format + f.name) }));
  if (!m.length) throw 0; m.sort((a, b) => a.s - b.s); const good = m.filter(f => !f.low);
  const f = S.data ? m[0] : good.find(f => f.h >= 400) || good[good.length - 1] || m[0];
  return `https://archive.org/download/${encodeURIComponent(id)}/${f.n.split('/').map(encodeURIComponent).join('/')}`;
}
function fail(text, mark = true) {
  clearTimeout(timer); const it = cur; if (!it) return; if (hls) { hls.destroy(); hls = null } turn++; busy(false);
  if (!navigator.onLine) { text = 'You are offline.'; mark = false } if (mark && it.k !== 'film') { S.dead[it.id] = Date.now(); keep() }
  if (it.mine) text = 'This browser cannot play that video type. MP4 works best.';
  if (it.k === 'radio') $('m-sub').textContent = 'Did not play. Try the next station.'; else { $('n-text').textContent = text; $('notice').hidden = false; $('n-next').hidden = line.length < 2 } state();
}
function step(d) { if (!cur || !line.length) return; let i = line.findIndex(x => x.id === cur.id); for (let n = 0; n < line.length; n++) { i = (i + d + line.length) % line.length; if (!S.dead[line[i].id] || line[i].k === 'film') break } play(line[i]) }
const busy = b => { $('wait').hidden = !b || !cur || cur.k === 'radio' };
function toggle() { if (!media || !cur) return; if (!media.getAttribute('src') && !hls) return play(cur); if (media.paused) { $('tap').hidden = true; if (hls && cur.k !== 'film' && hls.liveSyncPosition) media.currentTime = hls.liveSyncPosition; if (cur.k === 'radio' && !hls) { media.load() } media.play().catch(() => {}) } else media.pause() }
function state() { const on = media && !media.paused; for (const id of ['v-play', 'm-play']) setIcon($(id), on ? 'pause' : 'play', on ? 'Pause' : 'Play'); if ('mediaSession' in navigator && cur) navigator.mediaSession.playbackState = on ? 'playing' : 'paused' }
for (const m of [V, A]) {
  m.addEventListener('playing', () => { if (m !== media) return; clearTimeout(timer); busy(false); $('notice').hidden = $('tap').hidden = true; if (cur && S.dead[cur.id]) { delete S.dead[cur.id]; keep() } if (cur && cur.k === 'radio') $('m-sub').textContent = cur.sub || 'Live'; state(); wake() });
  m.addEventListener('waiting', () => { if (m === media && !m.paused) busy(true) }); m.addEventListener('pause', state); m.addEventListener('play', state);
  m.addEventListener('error', () => { if (m === media && m.getAttribute('src') && !hls) fail('This one did not open. It may be offline or limited to its own country or app.') });
}
V.addEventListener('ended', () => { if (cur && cur.k === 'film') { delete S.pos[cur.id]; keep(); if (cur.mine && line.length > 1 && line.findIndex(x => x.id === cur.id) < line.length - 1) step(1) } });

/* film position */
const clock = s => { s = Math.max(0, s | 0); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0') };
let drag = false, last = 0;
function rememberPos() { if (cur && cur.k === 'film' && V.currentTime > 30 && V.duration > 0) { if (V.duration - V.currentTime > 60) S.pos[cur.id] = V.currentTime | 0; else delete S.pos[cur.id]; keep() } }
V.addEventListener('loadedmetadata', () => { if (cur && cur.k === 'film' && S.pos[cur.id] && isFinite(V.duration)) V.currentTime = S.pos[cur.id] });
V.addEventListener('timeupdate', () => { if (!cur || cur.k !== 'film' || !isFinite(V.duration)) return; if (!drag) $('t-bar').value = V.currentTime / V.duration * 1000; $('t-now').textContent = clock(V.currentTime); $('t-all').textContent = clock(V.duration); if (Date.now() - last > 10000) { last = Date.now(); rememberPos() } });
$('t-bar').oninput = () => { drag = true; $('t-now').textContent = clock($('t-bar').value / 1000 * V.duration) }; $('t-bar').onchange = () => { drag = false; if (isFinite(V.duration)) V.currentTime = $('t-bar').value / 1000 * V.duration };
addEventListener('pagehide', rememberPos); document.addEventListener('visibilitychange', () => { if (document.hidden) rememberPos() });

/* lock screen buttons */
function session(it) { if (!('mediaSession' in navigator)) return; const m = navigator.mediaSession; try { m.metadata = new MediaMetadata({ title: it.n, artist: it.sub || 'Siar', artwork: [{ src: new URL('icons/icon-512.png', location).href, sizes: '512x512', type: 'image/png' }] }) } catch {} for (const [a, f] of [['play', () => media && media.paused && toggle()], ['pause', () => media && media.pause()], ['nexttrack', () => step(1)], ['previoustrack', () => step(-1)], ['stop', stop]]) try { m.setActionHandler(a, f) } catch {} }

/* screen fit, full screen, small window */
const FIT = [['fit', 'Fit'], ['fill', 'Fill'], ['stretch', 'Stretch'], ['wide', '16:9'], ['classic', '4:3']], stage = $('stage');
function setFit() { const f = FIT.find(x => x[0] === S.fit) || FIT[0]; stage.dataset.fit = f[0]; $('v-fit').textContent = f[1]; $('v-fit').setAttribute('aria-label', 'Screen fit: ' + f[1] + '. Tap to change') }
$('v-fit').onclick = () => { S.fit = FIT[(FIT.findIndex(x => x[0] === S.fit) + 1) % FIT.length][0]; keep(); setFit(); wake() };
const root = document.documentElement;
async function full() {
  if (document.fullscreenElement || root.classList.contains('full')) return leaveFull();
  if (stage.requestFullscreen && !/iPhone/.test(navigator.userAgent)) try { await stage.requestFullscreen(); if (navigator.maxTouchPoints && V.videoWidth >= V.videoHeight) screen.orientation?.lock?.('landscape').catch(() => {}); return } catch {}
  root.classList.add('full'); // iPhone: the app fills the screen itself, so every fit option keeps working
}
function leaveFull() { root.classList.remove('full'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); try { screen.orientation?.unlock?.() } catch {} }
$('v-full').onclick = full; if (document.pictureInPictureEnabled && V.requestPictureInPicture) { $('v-pip').hidden = false; $('v-pip').onclick = () => (document.pictureInPictureElement ? document.exitPictureInPicture() : V.requestPictureInPicture()).catch(() => {}) }
if (window.WebKitPlaybackTargetAvailabilityEvent) { V.addEventListener('webkitplaybacktargetavailabilitychanged', e => $('v-air').hidden = e.availability !== 'available'); $('v-air').onclick = () => V.webkitShowPlaybackTargetPicker() }
let quiet; function wake() { stage.classList.remove('quiet'); clearTimeout(quiet); quiet = setTimeout(() => { if (cur && !V.paused && $('notice').hidden && !drag) stage.classList.add('quiet') }, 3500) }
let wasQuiet = false; stage.addEventListener('pointerdown', () => { wasQuiet = stage.classList.contains('quiet') }, true);
stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') wake() });
stage.addEventListener('click', e => { if (e.target.closest('button,input,#notice')) return wake(); if (wasQuiet) wake(); else { clearTimeout(quiet); if (!V.paused) stage.classList.add('quiet') } });
stage.addEventListener('focusin', wake);

/* buttons */
$('v-play').onclick = $('m-play').onclick = $('tap').onclick = () => { toggle(); wake() };
$('v-next').onclick = $('m-next').onclick = $('n-next').onclick = () => step(1); $('v-prev').onclick = () => step(-1); $('n-retry').onclick = () => cur && play(cur);
$('v-close').onclick = $('m-close').onclick = stop; $('v-fav').onclick = $('m-fav').onclick = () => cur && fav(cur);
$('v-mute').onclick = () => { V.muted = !V.muted; setIcon($('v-mute'), V.muted ? 'mute' : 'vol', V.muted ? 'Sound on' : 'Mute'); wake() };
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (S.tab !== b.dataset.tab) $('q').value = ''; S.tab = b.dataset.tab; show() });
let typing; $('q').oninput = () => { clearTimeout(typing); typing = setTimeout(() => show(), 450) }; $('find').onsubmit = e => { e.preventDefault(); clearTimeout(typing); $('q').blur(); show() };
addEventListener('keydown', e => { if (!cur || /INPUT|SELECT/.test(e.target.tagName) || $('sheet').open) return; const k = e.key; if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); wake() } if (k === 'f') full(); if (k === 'm') $('v-mute').click(); if (k === 'Escape') leaveFull(); if (k === 'n') step(1); if (cur.k === 'film' && /^Arrow(Left|Right)$/.test(k) && isFinite(V.duration)) { V.currentTime += k === 'ArrowRight' ? 10 : -10; wake() } });

/* settings */
let sleep; $('b-more').onclick = () => { $('s-data').checked = S.data; $('s-all').checked = S.all; $('sheet').showModal() }; $('s-close').onclick = () => $('sheet').close();
$('s-data').onchange = e => { S.data = e.target.checked; keep() }; $('s-all').onchange = e => { S.all = e.target.checked; show(true) };
$('s-sleep').onchange = e => { clearTimeout(sleep); if (+e.target.value) sleep = setTimeout(() => { stop(); $('s-sleep').value = '0' }, e.target.value * 60000) };

setFit(); show();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
