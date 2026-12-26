/* The words. Every line exists in Malay and English, so an English copy needs no translator.
   Lines describe the product and never claim that the presenter used it. */
export const KINDS = {
  shoes: { ms: 'Kasut', en: 'Shoes', hooks: [['Kasut lama dah haus?', 'Old shoes worn out?'], ['Cari kasut baru?', 'Looking for new shoes?'], ['Tengok kasut ni dulu!', 'Look at these shoes first!'], ['Kasut baru, gaya baru!', 'New shoes, new look!']],
    good: [['Tapak lembut', 'Soft sole'], ['Ringan dipakai', 'Light to wear'], ['Tapak tak licin', 'Non-slip sole'], ['Banyak pilihan saiz', 'Many sizes'], ['Mudah dibersihkan', 'Easy to clean'], ['Sesuai untuk kerja', 'Good for work']] },
  clothes: { ms: 'Pakaian', en: 'Clothes', hooks: [['Tak tahu nak pakai apa?', 'Nothing to wear?'], ['Cari baju baru?', 'Looking for new clothes?'], ['Tengok baju ni dulu!', 'Look at this one first!']],
    good: [['Kain sejuk', 'Cool fabric'], ['Tak mudah kedut', 'Hard to crease'], ['Banyak pilihan saiz', 'Many sizes'], ['Banyak pilihan warna', 'Many colours'], ['Potongan selesa', 'Comfortable cut'], ['Mudah dibasuh', 'Easy to wash']] },
  bags: { ms: 'Beg', en: 'Bags', hooks: [['Beg lama dah koyak?', 'Old bag falling apart?'], ['Barang banyak, beg kecil?', 'Too many things, small bag?'], ['Tengok beg ni dulu!', 'Look at this bag first!']],
    good: [['Banyak poket', 'Many pockets'], ['Muat banyak barang', 'Holds a lot'], ['Tali boleh laras', 'Adjustable strap'], ['Ringan dibawa', 'Light to carry'], ['Zip kemas', 'Neat zips'], ['Kalis percikan air', 'Splash resistant']] },
  gadgets: { ms: 'Gajet', en: 'Gadgets', hooks: [['Cari gajet berguna?', 'Want a useful gadget?'], ['Benda kecil, guna besar!', 'Small thing, big use!'], ['Tengok gajet ni dulu!', 'Look at this gadget first!']],
    good: [['Mudah digunakan', 'Easy to use'], ['Saiz kecil', 'Small size'], ['Boleh dicas semula', 'Rechargeable'], ['Senang dibawa', 'Easy to carry'], ['Pasang sendiri', 'Set it up yourself'], ['Ada kabel sekali', 'Cable included']] },
  home: { ms: 'Barang rumah', en: 'Home', hooks: [['Rumah nampak bersepah?', 'House looking messy?'], ['Kerja rumah jadi mudah!', 'Make housework easier!'], ['Tengok barang ni dulu!', 'Look at this first!']],
    good: [['Jimat ruang', 'Saves space'], ['Mudah dibersihkan', 'Easy to clean'], ['Mudah dipasang', 'Easy to set up'], ['Tahan lasak', 'Tough'], ['Saiz pelbagai', 'Many sizes'], ['Reka bentuk kemas', 'Neat design']] },
  food: { ms: 'Makanan', en: 'Food', hooks: [['Lapar tengah malam?', 'Hungry at midnight?'], ['Cari snek baru?', 'Looking for a new snack?'], ['Jom tengok yang ni!', 'Come look at this one!']],
    good: [['Rangup', 'Crispy'], ['Rasa pedas', 'Spicy'], ['Rasa manis', 'Sweet'], ['Sedia dimakan', 'Ready to eat'], ['Bungkusan kemas', 'Neatly packed'], ['Sesuai untuk hadiah', 'Good as a gift']] },
  other: { ms: 'Lain-lain', en: 'Other', hooks: [['Dah tengok yang ni?', 'Have you seen this?'], ['Jangan skrol dulu!', 'Stop scrolling!'], ['Ini yang ramai cari?', 'Is this what you need?']],
    good: [['Mudah digunakan', 'Easy to use'], ['Kualiti kemas', 'Neatly made'], ['Banyak pilihan', 'Many choices'], ['Senang dibawa', 'Easy to carry'], ['Sesuai untuk hadiah', 'Good as a gift'], ['Harga berpatutan', 'Fair price']] },
};
const MS = ['kosong', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan', 'sepuluh', 'sebelas'];
export function msNum(n) { if (n < 12) return MS[n]; if (n < 20) return MS[n - 10] + ' belas'; if (n < 100) return MS[n / 10 | 0] + ' puluh' + (n % 10 ? ' ' + MS[n % 10] : ''); if (n < 200) return 'seratus' + (n % 100 ? ' ' + msNum(n % 100) : ''); if (n < 1000) return MS[n / 100 | 0] + ' ratus' + (n % 100 ? ' ' + msNum(n % 100) : ''); if (n < 2000) return 'seribu' + (n % 1000 ? ' ' + msNum(n % 1000) : ''); return msNum(n / 1000 | 0) + ' ribu' + (n % 1000 ? ' ' + msNum(n % 1000) : '') }
const E1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), E10 = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function enNum(n) { if (n < 20) return E1[n]; if (n < 100) return E10[n / 10 | 0] + (n % 10 ? ' ' + E1[n % 10] : ''); if (n < 1000) return E1[n / 100 | 0] + ' hundred' + (n % 100 ? ' ' + enNum(n % 100) : ''); return enNum(n / 1000 | 0) + ' thousand' + (n % 1000 ? ' ' + enNum(n % 1000) : '') }
/* prices and plain numbers as spoken words */
export function spoken(text, lang) {
  const w = lang === 'ms' ? msNum : enNum;
  return text.replace(/RM\s?(\d{1,6})(?:[.,](\d{2}))?(?!\d)/gi, (_, a, b) => `${w(+a)} ringgit${b && +b ? ` ${w(+b)} sen` : ''}`).replace(/(\d{1,3})\s?%/g, (_, a) => w(+a) + (lang === 'ms' ? ' peratus' : ' percent')).replace(/\d{1,6}/g, a => w(+a));
}
export const price = v => { const m = String(v).replace(/[^\d.]/g, ''); if (!m || isNaN(+m)) return ''; return 'RM' + (+m % 1 ? (+m).toFixed(2) : +m) };
export function write(p) {
  const L = p.lang, i = L === 'ms' ? 0 : 1, K = KINDS[p.kind], h = K.hooks[p.idea % K.hooks.length][i], n = p.name.trim(), rm = price(p.price), out = [];
  out.push({ at: 'hook', show: h, say: n ? `${h} ${L === 'ms' ? 'Ini' : 'This is'} ${n}.` : h });
  for (const g of p.good.slice(0, p.secs === 8 ? 2 : 3)) out.push({ at: 'good', show: Array.isArray(g) ? g[i] : g, say: (Array.isArray(g) ? g[i] : g) + '.' });
  const offer = p.offer.trim(); out.push({ at: 'end', show: rm || (L === 'ms' ? 'Dapatkan sekarang' : 'Get yours now'), small: offer, say: `${rm ? (L === 'ms' ? `Hanya ${rm}.` : `Only ${rm}.`) : ''}${offer ? ` ${offer}.` : ''} ${L === 'ms' ? 'Tekan beg kuning sekarang!' : 'Tap the yellow bag now!'}`.trim() });
  return out;
}
export const TAP = { ms: 'Tekan beg kuning', en: 'Tap the yellow bag' }, MADE = { ms: 'Dijana AI', en: 'AI-generated' };
