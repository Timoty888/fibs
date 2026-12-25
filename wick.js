'use strict';
// Päť sviečok: prehratý nový level jednu sfúkne, každú polhodinu sa jedna sama zapáli. Príbeh sa nikdy nezasekne: Mabel raz za deň požičia zápalky na všetkých päť
// a vyhratá nočná zmena zapáli jednu. Úvodný level, nočné zmeny, opravy sľubov, stavby z kociek a opakovanie hotových levelov sviečku nestoja.
window.makeWick = (G, H) => {
  const { $, wait, sc, say, pose } = G, { h, btn, img, panel } = H.B.ui, S = () => H.S, MAX = 5, PER = 30 * 60e3;
  function n() { const s = S(), t = Date.now(); if (s.cn === undefined) return MAX; if (t < s.ct) s.ct = t; const k = Math.floor((t - s.ct) / PER); if (k > 0) { s.cn += k; s.ct += k * PER; } if (s.cn >= MAX) { delete s.cn; delete s.ct; H.save(); return MAX; } return s.cn; }
  const left = () => Math.max(0, PER - (Date.now() - (S().ct || 0))), clock = () => { const t = Math.ceil(left() / 1000); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; };
  const costs = d => !!d && !d.mend && (d.lane ? !(S().done || {})[d.id] : d.who > 0);
  const burn = () => { const s = S(); if (n() === MAX) { s.cn = MAX; s.ct = Date.now(); } s.cn = Math.max(0, s.cn - 1); H.save(); }, give = (k = 1) => { const s = S(); if (n() === MAX) return; s.cn += k; if (s.cn >= MAX) { delete s.cn; delete s.ct; } H.save(); };
  // rad sviečok; o = číslo tej, ktorá práve zhasína (-) alebo sa zapaľuje (+)
  const row = (k, o = 0) => h('div', 'cnds', ...[0, 1, 2, 3, 4].map(i => { const on = i < k, e = h('i', (on ? 'y' : '') + (o < 0 && i === k ? ' out' : o > 0 && i < k && i >= k - o ? ' in' : ''), img('cnd0'), img('cnd1')); e.style.setProperty('--d', i * .37 + 's'); if (o > 0) e.style.setProperty('--w', (i - k + o) * .16 + .25 + 's'); return e; }));
  const pill = () => { const k = n(); return k < MAX ? `<em class="cn"><img src="assets/cnd${k ? 1 : 0}.webp" alt="Candles">${k}</em>` : ''; }, matches = () => S().match !== H.book.day() && S().lv > 0;
  // čo sa dá robiť, keď sviečky dohoreli: vráti 'go' (dá sa hrať), 'night', kľúč stavby, alebo nič
  function sheet() {
    return new Promise(r => {
      const k = n(), s = S(), due = !k && (H.homes.KS.find(q => s.part?.[q]) || H.homes.due(1)), out = v => { H.B.onClose = null; H.B.ui.close(); r(v); }, t = h('b', 'tk', clock()), e = row(k), one = MAX - k === 1;
      const m = matches() ? h('div', 'who', img('face_mabel'), h('span', 'vow', h('q', '', s.word?.mabel === -1 ? 'Matches. I am still cross. Take them anyway.' : 'Matches. I keep them next to the yeast.'))) : null;
      panel(k ? `${k} of 5 candles lit` : 'The candles are out', h('span', '', 'A lost level blows one out. The next one lights itself in ', t, '.'), e, m,
        m ? btn('cta', async () => { s.match = H.book.day(); s.cn = MAX; const q = row(MAX, MAX - k); e.replaceWith(q); $('sheet').querySelector('h3').textContent = 'All five are lit'; $('sheet').querySelector('.sub').textContent = 'She will want the box back.'; give(0); H.F.trust('mabel', .5); n(); for (let i = 0; i < MAX - k; i++) wait(.25 + i * .16).then(() => { Sound.bell(4 + i * 2, 0, .12); Sound.noise(0, .10, .10, 1600, 3200); }); $('sheet').querySelectorAll('.cta,.txt,.shx,.read').forEach(b => b.remove()); await wait(1.7); out('go'); }, one ? 'Light the last one' : k ? 'Light the rest' : 'Light all five') : h('p', 'fx', 'Mabel brings new matches tomorrow.'),
        h('div', 'read', btn('', () => out('night'), 'Win a night shift: it lights one candle'), due ? btn('', () => out(due), 'Build something: it needs no candle') : null), k ? btn('txt', () => out(''), 'Close') : null);
      H.B.onClose = () => r(''); const tick = async () => { while (H.m.sheet && t.isConnected) { t.textContent = clock(); if (n() > k) return out(k ? '' : 'go'); await new Promise(q => setTimeout(q, 500)); } }; tick();
    });
  }
  // odchod z rozohraného levelu je prehra; hráč to vie skôr, než odíde
  const quit = () => new Promise(r => { const k = n(); panel('Leave this one?', 'You have started. If you go now, a candle goes out.', row(k), btn('cta', () => { H.B.onClose = null; H.B.ui.close(); r(false); }, 'Keep playing'), btn('txt', () => { H.B.onClose = null; H.B.ui.close(); r(true); }, 'Leave anyway')); H.B.onClose = () => r(false); });
  // pred novým levelom: je čo zapáliť? Ak nie, ponúkne cestu ďalej
  async function pass(d) { if (!costs(d) || n()) return true; const q = await sheet(); if (q === 'go') return true; if (q) H.detour(q); return false; }
  return { n, left, clock, costs, burn, give, row, pill, sheet, pass, quit, MAX };
};
