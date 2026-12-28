// hviezdy: prvá je za prácu, druhá a tretia za spôsob, akým level zahráš. V každom leveli iné dve, aby sa oplatilo hrať inak a vrátiť sa.
window.makeGoals = G => {
  const { st, lvl, sc } = G, $ = id => document.getElementById(id), COLS = ['hearts', 'stars', 'clovers', 'drops', 'moons'];
  // druhá hviezda ľahšia, tretia ťažšia; čísla sú podľa toho, čo dosiahli skúšobní hráči, ktorí o cieľoch nevedeli (asi polovica a štvrtina hier); premerané znova vo Version 125: testy/starstat.js + starsum.py
  const OF = {
    oven: 'comet 1,chain 4', clock: 'sun 1,left 3', tide: 'spark 1,chain 5', wheel: 'left 3,big 28',
    b1: 'step 2,chain 5', b2: 'spark 1,chain 5', b3: 'ball 20,left 3', b4: 'solo,step 22', b5: 'left 4,comet 2', b6: 'last,sun 3',
    c1: 'left 4,chain 4', c2: 'big 44,spark 3', c3: 'chain 4,step 6', c4: 'ball 18,cat 3', c5: 'last,comet 5', c6: 'chain 5,step 8', 'c6:barn': 'chain 5,big 44',
    h1: 'step 3,big 40', h2: 'ball 21,step 2', h3: 'left 4,spark 3', h4: 'last,big 48', h5: 'last,left 4', h6: 'solo,comet 5',
    p1: 'step 10,big 36', p2: 'chain 5,step 36', p3: 'left 4,ball 21', p4: 'step 6,chain 5', p5: 'step 2,big 60', p6: 'left 2,step 3',
    f1: 'spark 2,left 4', f2: 'chain 5,comet 4', f3: 'sun 1,ball 22', f4: 'comet 2,chain 5', f5: 'left 3,big 42', f6: 'solo,last'
  };
  const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], num = n => NUM[n] || n;
  const STEP = { loaf: n => `Bake ${num(n)} loaves in one move`, letter: n => `Post ${num(n)} letters in one move`, song: n => `Sing ${num(n)} notes in one move`, hour: n => `Wind ${n} hours in one move`, wake: n => `Wake ${num(n)} in one move`, fog: n => `Clear ${n} fog in one move`, ship: n => `Bring in ${num(n)} boats in one move`, dig: n => `Find ${num(n)} things in one move`, cabin: n => `Land ${num(n)} cabins in one move`, beam: n => `Pop ${n} in the light in one move`, lant: n => `Light ${num(n)} lanterns in one move`, pick: (n, d) => `Pop ${n} ${COLS[d.col]} in one move`, bridge: n => `Walk ${num(n)} home in one move` };
  const T = { // keep = hviezda svieti od začiatku a dá sa stratiť; f = koľko z cieľa je hotové
    chain: { t: n => `Reach a chain of ${n}` }, spark: { t: n => n > 1 ? `Mix sparkly ones ${n > 2 ? num(n) + ' times' : 'twice'}` : 'Mix two sparkly marbles' }, comet: { t: n => n > 1 ? `Make ${num(n)} comets` : 'Make a comet: four in a row' }, sun: { t: n => n > 1 ? `Make ${num(n)} suns` : 'Make a sun: five together' }, ball: { t: n => `Pop ${n} with one big ball` }, big: { t: n => `Pop ${n} in one move` }, step: { t: (n, d) => STEP[d.job](n, d) }, cat: { t: n => n > 1 ? `Make the cat run ${n > 2 ? num(n) + ' times' : 'twice'}` : 'Make the cat run' }, pop: { t: (n, d, c) => `Pop ${n} ${COLS[c]}` },
    last: { t: () => 'Finish it with the big ball', end: 1 }, left: { t: (n, d) => `Finish with ${num(n)} ${d.rush ? 'seconds' : n > 1 ? 'moves' : 'move'} left`, keep: 1 }, solo: { t: () => 'Finish without any help', keep: 1 }
  };
  const parse = s => s.split(',').map(q => { const [a, n] = q.split(' '), k = a.replace(/\d$/, ''); return { k, c: +a.slice(k.length), n: +n || 1 }; });
  // dvojice úloh na noci: na rade je vždy to, čo tu nebolo najdlhšie, a nič z posledných dvoch nocí
  function plan(n) {
    const e = ['chain 4', 'spark 1', 'pop 20', 'sun 1', 'step', 'last', 'comet 2', 'ball 18', 'left 3', 'solo'], f = ['big 35', 'comet 3', 'left 5', 'chain 5', 'pop 28', 'spark 2', 'ball 22', 'sun 2'], kind = q => q.split(' ')[0], END = ['left', 'solo', 'last']; let was = [], a, b;
    const take = (l, ok) => { const i = Math.max(0, l.findIndex(ok)), q = l.splice(i, 1)[0]; l.push(q); return q; };
    for (let k = 0; k <= n; k++) { a = take(e, q => !was.flat().includes(kind(q))); b = take(f, q => !was.flat().includes(kind(q)) && kind(q) !== kind(a) && !(END.includes(kind(q)) && END.includes(kind(a)))); was = [...was, [kind(a), kind(b)]].slice(-2); } return [a, b];
  }
  // nočné zmeny: každá noc iná dvojica, z toho, čo sa v tej práci naozaj dá
  function pick(d) {
    if (OF[d.id]) return parse(OF[d.id + ':' + d.by] || OF[d.id]); if (d.id === 'dare' || d.id === 'table') return []; /* tu sa meria číslo proti číslu, hviezdy by nič nedávali */ const n = G.world_?.S?.night || 0, [a, b] = plan(n), step = { loaf: 'step 3', cabin: 'step 2', letter: 'step 2', song: 'step 4', beam: 'step 12', dig: 'step 2' }[d.job];
    return parse([d.cat && n % 4 < 2 ? 'cat 2' : a === 'step' ? step || `pop${n % 5} 20` : a.replace('pop', `pop${n % 5}`), b.replace('pop', `pop${(n * 2 + 1) % 5}`)].join());
  }

  let list = [], M = {}, have0 = 0, pops = 0, rolled = 0, box, tapB, hideT = 0, mode = '', key = '';
  const zero = () => ({ chain: 0, spark: 0, comet: 0, sun: 0, ball: 0, big: 0, step: 0, cat: 0, pop: [0, 0, 0, 0, 0], help: 0 });
  const val = g => g.k === 'pop' ? M.pop[g.c] : g.k === 'last' ? 0 : g.k === 'left' ? Math.max(0, st.moves) : M[g.k] || 0;
  const lost = g => g.k === 'left' ? st.moves < g.n : g.k === 'solo' ? M.help > 0 : false;
  const text = (g, d = lvl.def) => T[g.k].t(g.n, d, g.c);
  function check() { if (st.tut || !lvl.def) return; list.forEach((g, i) => { const t = T[g.k]; if (st.stars[i + 1] || t.keep || t.end) return; if (val(g) >= g.n) won(i); }); }
  function won(i) { G.star(i + 1); if (st.over) return; toast(i); if (!G.world_.told('stars')) G.wait(1.2).then(async () => { for (let i = 0; i < 40 && (G.tricks.active || G.sly?.on); i++) await G.wait(.3); /* Fibs práve niečo robí: rada počká */ if (st.over) return; G.pose('happy', 3); G.soon('A star for showing off! Every level wants something else.', 5); }); }
  // rows: hotové, drží (ešte sa dá stratiť), stratené, podiel
  const rows = () => [{ t: lvl.def.goalLong || lvl.def.goal, on: st.stars[0], f: 0 }, ...list.map((g, i) => { const t = T[g.k], on = st.stars[i + 1], no = !on && !!t.keep && lost(g), v = Math.min(g.n, val(g)); return { t: text(g), on, no, held: !on && !!t.keep && !no, f: on ? 1 : t.keep || t.end || v * 2 < g.n ? 0 : v / g.n /* menej ako polovica by bol len žltý črep, čo vyzerá ako chyba */, v: !t.keep && !t.end && g.n > 1 ? `${v}/${g.n}` : '' }; })];
  const row = r => { const e = document.createElement('div'), s = document.createElement('i'), t = document.createElement('span'); e.className = 'sgr' + (r.on ? ' y' : r.no ? ' n' : r.held ? ' h' : ''); s.style.setProperty('--f', Math.round((r.f || 0) * 100) + '%'); t.textContent = r.t; e.append(s, t); if (r.v && !r.on) { const v = document.createElement('em'); v.textContent = r.v; e.append(v); } return e; };

  function dom() {
    if (box) return; box = document.createElement('div'); box.id = 'sg'; box.setAttribute('role', 'status'); tapB = document.createElement('button'); tapB.id = 'sgb'; tapB.setAttribute('aria-label', 'What are the stars for?'); tapB.onclick = () => { if (mode === 'all') return hide(); Sound.start(); Sound.tick(0); open('all', 5); }; $('ui').prepend(tapB, box);
  }
  function place() { const h = G.L.hud, S = G.S, X = G.W / 2 + h.x; tapB.style.cssText = `left:${(X + h.w * .125) * S}px;top:${h.y * S}px;width:${h.w * .37 * S}px;height:${h.h * .98 * S}px`; box.style.left = X * S + 'px'; box.style.top = (h.y + h.h) * S + 4 + 'px'; }
  function open(m, t, l = rows()) { dom(); place(); mode = m; hideT = G.time + t; key = ''; box.replaceChildren(...l.map(row)); box.className = ''; void box.offsetWidth; box.className = 'on' + (m === 'one' ? ' one' : m === 'end' ? ' end' : ''); }
  function hide() { mode = ''; hideT = 0; if (box) box.className = ''; }
  const toast = i => { if (mode === 'all' || mode === 'end') return; open('one', 2.2, [rows()[i + 1]]); };

  function reset(d, o = {}) { list = pick(d); M = zero(); have0 = 0; pops = 0; rolled = 0; held = list.map(() => 1); hide(); if (!o.quiet && list.length) intro = 1; }
  let intro = 0, held = [];
  // po rozdaní dosky sa na chvíľu ukáže, za čo sú ďalšie dve hviezdy
  function hello() { if (!intro || st.tut || G.saying && !M.mv || G.world_?.desk?.busy) return; intro = 0; const n = G.world_?.S.n ?? 9; if (n > 3 && n < 13 && !M.mv) open('hi', 4.5, rows().slice(1)); } // najprv to, čo robiť, až potom hviezdy: naraz nikdy oboje; po prvom ťahu ani po trinástich výhrach sa už samy neotvoria, ťuknutie na hviezdy ich ukáže vždy
  function mark() { have0 = lvl.have; pops = 0; rolled = 0; M.mv = (M.mv || 0) + 1; if (mode === 'hi') hide(); /* kto už hrá, tomu nič nezavadzia; ťuknutím na hviezdy sa dajú prečítať kedykoľvek */ }
  function ev(k, n = 1) { if (G.lvl.bis) return; /* oslava po výhre sa už nepočíta */
    if (st.tut || !lvl.def) return; if (/^k\d$/.test(k)) { M.pop[+k[1]] += n; pops += n; M.big = Math.max(M.big, pops); } else if (k === 'chain') M.chain = Math.max(M.chain, n); else if (k === 'ball') { M.ball = Math.max(M.ball, n); rolled = 1; } else if (k === 'merge' || k === 'spark') M.spark += n; else if (k === 'make') M.comet += n; else if (k === 'sun' || k === 'cat' || k === 'help') M[k] += n; else return; check();
  }
  function end() { list.forEach((g, i) => { const t = T[g.k]; if (st.stars[i + 1]) return; if (t.keep ? !lost(g) : t.end && rolled) G.star(i + 1); }); }
  function recap() { // rekapitulácia po výhre; za všetky tri zazvoní a karta sa pozlátí
    if (!list.length) return; open('end', 9); if (st.stars.reduce((a, b) => a + b, 0) < 3) return; G.wait(.95).then(() => { if (mode !== 'end') return; box.classList.add('full'); [4, 6, 8, 11].forEach((k, i) => Sound.bell(k, i * .09, .10)); const h = G.L.hud, y = h.y + h.h + 80; for (let i = 0; i < 46; i++) { const a = G.rnd(G.TAU), v = G.rnd(120, 620); G.P(i % 3 ? 'flare' : 'dot', h.x + G.rnd(-300, 300), y + G.rnd(-60, 60), Math.cos(a) * v, Math.sin(a) * v, G.rnd(.7, 1.6), i % 3 ? G.rnd(14, 34) : G.rnd(5, 10), [2.6, 1.9, .7], { tw: 1, drag: 2, g: 160 }); } });
  }
  function tick() {
    if (!lvl.def) return; const live = !st.tut && sc.board > .95 && sc.map < .05 && sc.hud > .9; if (tapB) tapB.hidden = !live || st.over || !list.length; if (!live) { if (mode) hide(); return; } if (!tapB) dom(); if (intro && !st.busy && !G.world_?.m?.sheet) hello(); if (tapB && !tapB.hidden) place();
    const s = lvl.have - have0; if (s > M.step && !st.over) { M.step = s; check(); }
    if (!st.over) list.forEach((g, i) => { if (!T[g.k].keep || !held[i] || st.stars[i + 1]) return; if (lost(g) && !lvl.done()) { held[i] = 0; if (st.played > 0) { Sound.clink(.5, .3); toast(i); } } });
    const k = rows().map(r => [+!!r.on, +!!r.no, +!!r.held, r.v]).join('|'); if (k !== key) { key = k; if (mode === 'all') box.replaceChildren(...rows().map(row)); } if (mode && hideT < G.time) hide();
  }
  // HUD: stav troch hviezd (pozlátená, od polovice sa plní zľava, drží, stratená)
  const hud = () => rows(), hudKey = () => st.tut || !lvl.def ? st.stars.join() : !list.length ? 'x' + (lvl.have > (G.world_?.dare?.riv?.c ?? 1e9)) + G.world_?.dare?.riv?.c : rows().map(r => r.on ? 1 : r.no ? 'n' : r.held ? 'h' : Math.round(r.f * 20)).join();
  // uložené: ktoré z troch hviezd už má (S.sg), staré uloženia poznajú len počet
  const mask = id => { const S = G.world_.S; return S.sg?.[id] ?? (1 << (S.done?.[id] || 0)) - 1; }, bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
  function save(id) { const S = G.world_.S, was = mask(id), now = was | st.stars.reduce((a, v, i) => a | (v ? 1 << i : 0), 0); (S.sg ||= {})[id] = now; return { n: bits(now), fresh: bits(now) - bits(was) }; }
  const listOf = d => { const m = mask(d.id), e = document.createElement('div'); e.className = 'sgl'; e.append(...[d.goalLong || d.goal, ...pick(d).map(g => text(g, d))].map((t, i) => row({ t, on: m >> i & 1 }))); return e; };
  return { OF, T, pick, reset, ev, mark, end, recap, tick, rows, hud, hudKey, mask, save, listOf, hide, open: () => open('all', 5), get M() { return M; }, get list() { return list; }, set list(v) { list = v; } };
};
