'use strict';
// Rozohraný level: telefón appku na pozadí často zavrie. Po každom ťahu sa preto doska uloží a po návrate stojí presne tak, ako si ju nechal.
// Uložené je to isté, čo si pamätá Barnabyho vrátenie ťahu, plus čísla okolo (guľa, hviezdy, pomocníci).
window.makeRun = (G, H) => {
  const KEY = 'fp_run', DAY = 864e5, { N, st, lvl, any, wait } = G; let from = null;
  const NUMS = ['have', 'raw', 'turn', 'bird', 'handTo', 'clock', 'sec', 'go', 'cleared', 'crept', 'slot', 'songX', 'need', 'tok', 'pos', 'quota', 'flipK', 'wet', 'word', 'song'], STS = ['moves', 'free', 'charge', 'cols', 'lit', 'stars', 'played', 'kit', 'again', 'bestCombo', 'promise', 'fav'];
  // z objektov pravidiel len obyčajné údaje: žiadne guľky, obrázky ani rozbehnuté animácie
  const plain = o => o === undefined || o === null ? null : JSON.parse(JSON.stringify(o, (k, v) => v && typeof v === 'object' && (v instanceof Element || v instanceof Set || v instanceof Map || typeof v.then === 'function' || 'tvx' in v) ? undefined : v));
  const pick = (o, l) => Object.fromEntries(l.map(k => [k, o[k]])), whole = d => { let ok = 1; JSON.stringify(d, (k, v) => { if (typeof v === 'function') ok = 0; return v; }); return ok; };
  const clear = () => { try { localStorage.removeItem(KEY); } catch (e) {} };
  function route(c) { if (c.lane) return ['lane', c.id]; const i = H.LEVELS.indexOf(c); return i >= 0 ? ['lv', i] : whole(c) ? ['def', c] : null; }
  function data(end) {
    const c = H.cur; if (!c || lvl.def !== c || st.tut || st.over && !end || st.played < 1 || c.id === 'dare' || c.id === 'table' || H.dare?.guest || H.post?.guest || H.S.lv === undefined) return null; const r = route(c); if (!r) return null; const b = G.bridge;
    return { v: 1, j: c.job, t: Date.now(), n: H.S.night, r, b: G.grid.map(l => l.map(m => m ? [m.k === 10 ? Math.random() * 5 | 0 : m.k, m.hp || 0, m.ice ? 1 : 0] : null)), s: pick(st, STS), l: pick(lvl, NUMS), p: { ...G.perk }, pn: H.panes.live, m: G.goals.M, gv: G.GV, fog: lvl.fog?.map(l => l.map(f => f.on)), gd: plain(lvl.gs), gk: plain(G.guest.keep()), dg: plain(lvl.dig), bd: plain(b.d), bk: plain(b.keep()), bm: plain(G.beam.keep()), sp: plain(G.ship.keep()) };
  }
  function save() { try { const d = data(); if (d) localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { clear(); } }
  // úloha je hotová: kto hru zavrie skôr, než výhra dobehne, tomu sa po návrate dohrá. end = doska už stojí, inak sa len doplní posledná uložená
  function seal(end) { try { const d = end ? data(1) : null, o = d || JSON.parse(localStorage.getItem(KEY) || 'null'); if (!o) return; o.w = 1; o.l.have = lvl.need; if (!d) { o.s.moves = Math.max(0, st.moves); o.s.stars = st.stars.slice(); } localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function take() { // hneď sa aj zmaže: keby s ňou niečo nebolo v poriadku, nabudúce hra začne v meste
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} clear(); if (o?.r?.[0] === 'lane' && (o.j || (/^(b4|b6|c4|c6)$/.test(o.r[1]) ? '-' : '')) && H.lane.def(o.r[1])?.job !== o.j) return null; /* level sa medzitým zmenil: stará doska k novej úlohe nepatrí */ return o && o.v === 1 && Date.now() - o.t < DAY && o.n === H.S.night ? o : null;
  }
  async function resume(o) {
    const [a, b] = o.r, c = a === 'lane' ? H.lane.def(b) : a === 'lv' ? H.LEVELS[b] : b; H.cur = c; if (a === 'lane') await H.lane.prep(b); from = o; await H.play({ promise: o.s.promise ?? undefined, from: o });
  }
  // startLevel najprv všetko nastaví ako na začiatku; before = čísla a pravidlá, put = guľky na dosku
  function before(o) { Object.assign(lvl, pick(o.l, NUMS.filter(k => o.l[k] !== undefined && o.l[k] !== null))); lvl.shown = lvl.have; Object.assign(st, o.s, { stars: o.s.stars.slice(), kit: { ...o.s.kit }, promise: o.s.promise ?? undefined, shown: o.s.lit }); G.GV = o.gv; if (o.fog && lvl.fog) o.fog.forEach((l, r) => l.forEach((v, c) => { lvl.fog[r][c].on = v; })); if (o.gd && lvl.gs) Object.assign(lvl.gs, o.gd); if (o.dg && lvl.dig) { const f = o.dg; lvl.dig.s = f.s; lvl.dig.l = f.l; lvl.dig.tray = lvl.dig.tray?.map(q => f.l.find(z => z.k === q?.k) || q); lvl.dig.tray = f.tray?.map(q => f.l.find(z => z.k === q.k)) || lvl.dig.tray; lvl.dig.a = f.s.map(l => l.slice()); } if (o.bd && G.bridge.d) Object.assign(G.bridge.d, o.bd, { w: null }); Object.assign(G.goals.M, o.m); G.goals.mark(); G.hud(); }
  function put(o) {
    const g = G.grid; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const q = o.b[r][c], m = g[r][c], i = G.marbles.indexOf(m); if (!q || q[0] === 12) { if (i >= 0) G.marbles.splice(i, 1); if (!q) g[r][c] = null; else m.k = 12; continue; } if (i < 0) G.marbles.push(m); m.k = q[0]; m.hp = q[1]; m.ice = q[2]; m.cold = m.coldTo = q[2] ? 1 : 0; }
    G.beam.back(o.bm); G.ship.back(o.sp); G.bridge.back(o.bk); G.guest.back(o.gk); lvl.shown = lvl.have; G.hud();
  }
  const HI = ['You left. I sat on the board. It is still warm.', 'There you are! I touched nothing. Count them.', 'Where were we? Oh. You were winning. Or I was.', 'I kept your place. And one marble. No, I put it back.'];
  function hello() { if (from?.w) { from = null; st.over = st.busy = true; G.word_('WELCOME BACK!', G.L.by - 40, 1.05, 3); return G.wait(1).then(() => G.win()); } const long = from && Date.now() - from.t > 9e5, tip = lvl.def.tip; from = null; if (long && tip && st.moves > 0) G.wait(5.5).then(() => { if (!st.over && lvl.def.tip === tip) G.soon(tip, 6); }); /* po dlhšej prestávke pripomenie, čo sa tu robí */ G.word_('WELCOME BACK!', G.L.by - 40, 1.05, 3); G.pose('happy', 2.6); if (st.moves > 0 || st.free > 0) G.say(any(HI), 6); else G.wait(1.5).then(() => { if (!st.over && !st.busy) G.last.begin(); }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && !st.busy) save(); }); addEventListener('pagehide', () => { if (!st.busy) save(); });
  return { save, seal, take, clear, resume, before, put, hello, data };
};
