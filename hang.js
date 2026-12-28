'use strict';
// Prázdna visačka: od piatej Fibsinej visačky napíše hráč vlastnú, dva riadky po 13 znakov, a zavesí ju na niečo v meste. Potom za každú piatu ďalšiu.
// Je to hračka: nič za ňu nie je, nikam sa neposiela, hra nečíta, čo na nej stojí, a Fibs ju nikdy neopraví. Ľudia hovoria len o tom, že im niekto niečo označil.
// Uložené v S.kt: bl = [{ p: miesto, a, b: riadky, c: voskovka }], bd = [a, b] rozpísaná, ešte nezavesená, bs = { miesto: 1 } kde už niekto niečo povedal, bh = 1 Fibs o prázdnej povedala
window.makeHang = (G, H) => {
  const { $, clamp, wait, say, pose, sc, spotX, spotY, R, P } = G, S = () => H.S, D = () => S().kt, { h, btn, panel, close } = H.B.ui, MAX = 13, W0 = 104;
  // u, v = kde je uzol šnúrky; if = kedy tam je na čo vešať
  const PLACE = {
    mabel: { u: .3005, v: .748, who: 'mabel', t: 'A label, on my shop! I shall read it to the dough.' },
    barn: { u: .652, v: .742, who: 'barn', if: () => S().lv > 1, t: () => `Hung at ${clock()}. Two lines. I have made a copy.` },
    otto: { u: .5795, v: .752, who: 'otto', if: () => H.F.met('otto'), t: 'Good. Words.' },
    square: { p: 'square', who: 'wren', if: () => H.F.met('wren'), t: 'Is it about ME? Read it again! Slower!' },
    hill: { p: 'hill', who: 'fibs', t: 'You spelt it right. Amateur.' },
    harbour: { p: 'harbour', who: 'moss', if: () => S().lv > 2, t: 'Tag on the harbour. Fine. It is tied better than the boats.' },
    lamp: { u: .898, v: .745, who: 'juno', if: () => H.F.met('juno'), t: 'No stamp, no address. Lovely. Cannot stop.' },
    post: { u: .0925, v: .745, who: 'fibs', t: 'My lamp. My favourite lamp. Since just now.' },
    roof: { u: .474, v: .742, who: 'mabel', if: () => H.kin.total() > 20, t: 'On an empty house! Now it looks as if somebody is expected.' },
    quay: { u: .9475, v: .752, who: 'truly', if: () => H.F.met('truly'), t: 'It says what you wrote. I checked. I did not like doing it.' }
  }, KEYS = Object.keys(PLACE), clock = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const list = () => D()?.bl || [], most = () => Math.min(KEYS.length, Math.floor((D()?.n || 0) / 5)), left = () => Math.max(0, most() - list().length), can = k => { const p = PLACE[k]; return (!p.p || !!plot(k)) && (!p.if || p.if()); }, free = () => KEYS.filter(k => can(k) && !list().some(t => t.p === k)), plot = k => H.B.spots().find(o => o.p.id === k && o.a), show = () => !!D()?.bl?.length && !H.post.guest && !H.dare.guest;
  const OFFX = { square: -.42, hill: .40, harbour: -.36 }, OFFY = { square: .30, hill: .34, harbour: .30 };
  function pos(k) { const p = PLACE[k]; if (!p.p) return [spotX(p), spotY(p), G.L.R[2] / 3400]; const o = plot(k); return o ? [o.g.x + o.g.w * OFFX[k], o.g.y - o.g.hu * OFFY[k], o.g.k] : [1e5, 0, 1]; }

  // ---------- kreslenie ----------
  const tex = {}, key = t => `${t.c || 0}|${t.a}|${t.b}`, sw = {}; let pick = null;
  function skin(t) { const k = key(t); if (tex[k] !== undefined) return tex[k]; tex[k] = null; H.badge.plain(t.a, t.b, t.c, 230).then(c => { tex[k] = R.texture(c, { mip: true }); }); return null; }
  function draw() {
    if (read && (Math.abs(read.cu - sc.cu) > .012 || H.m.sheet || !H.m.on)) unread();
    const al = clamp(sc.map * 1.8 - .8); if (al < .01 || H.post.guest || H.dare.guest || !D()) return; const t = G.time;
    for (const q of list()) { if (!can(q.p)) continue; const [x, y, z] = pos(q.p); if (Math.abs(x) > G.W / 2 + 120) continue; const T = skin(q); if (!T) continue; const o = sw[q.p], e = o ? clamp((t - (o.t ||= t)) / 2.2) : 1, k = z * (o?.n && e < .2 ? 1 + (1 - e / .2) * 1.2 : 1), w = W0 * k, hh = w * T.h / T.w, r = Math.sin(t * 1.1 + x * .002) * .035 + (o ? Math.sin(e * 20) * .34 * (1 - e) * (1 - e) : 0); if (o && e >= 1) delete sw[q.p]; R.mode('sprite', T); R.quad(x - Math.sin(r) * hh * .5, y + Math.cos(r) * hh * .5, w / 2, hh / 2, r, 0, 0, 1, 1, .93, .88, .96, al * (read?.p === q.p ? .25 : 1), .05, .06, 0, 0); }
    if (pick) { const T = skin(pick); if (T) for (const k of free()) { /* na každom voľnom mieste sa hojdá budúca visačka, väčšia a svetlejšia než zavesená */ const [x, y, z] = pos(k); if (Math.abs(x) > G.W / 2 + 80) continue; const u = .5 + .5 * Math.sin(t * 3.4 - x * .004), w = W0 * z * (1.3 + .12 * u), hh = w * T.h / T.w, r = Math.sin(t * 2.2 + x * .01) * .12; R.mode('sprite', T); R.quad(x - Math.sin(r) * hh * .5, y + Math.cos(r) * hh * .5, w / 2, hh / 2, r, 0, 0, 1, 1, 1.35 + .5 * u, 1.3 + .4 * u, 1.2 + .3 * u, al * (.8 + .2 * u), .05, .1, 0, 0); if (Math.random() < .07) P('flare', x + (Math.random() - .5) * 90 * z, y + 20 + 80 * z * Math.random(), 0, -30, .8, 26, [2.4, 1.9, .9], { tw: 1 }); } }
  }

  // ---------- písanie ----------
  const clean = t => t.replace(/[^\p{L}\p{N} '.,!?&:-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX).toUpperCase();
  function write(i = -1) { // i = ktorá zavesená sa prepisuje, -1 nová
    unread(); const d = D(), was = list()[i], v = was ? [was.a, was.b] : d.bd || ['', ''], pic = h('div', 'ktf hgf'), c = d.c || 0; let my = 0;
    const paint = async () => { const n = ++my, q = await H.badge.plain(clean(l[0].value), clean(l[1].value), c, 460, 1); if (n === my) { q.className = 'ktc'; pic.querySelector('canvas')?.remove(); pic.prepend(q); } }, shy = () => { Sound.no(); pic.animate?.([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), 320); } /* viac sa na ňu nezmestí, alebo je ešte prázdna */, l = v.map((t, j) => { const e = document.createElement('input'); e.className = 'hgn'; e.maxLength = MAX; e.placeholder = j ? 'and here' : 'Write here'; e.value = t; e.autocomplete = 'off'; e.enterKeyHint = j ? 'done' : 'next'; e.setAttribute('aria-label', j ? 'Second line' : 'First line'); e.addEventListener('beforeinput', q => { if (q.data && e.value.length >= MAX && e.selectionStart === e.selectionEnd) shy(); }); e.addEventListener('input', () => { paint(); Sound.tick(0); }); e.addEventListener('keydown', q => { if (q.key === 'Enter') j ? ok() : l[1].focus(); }); return e; });
    const ok = () => { let a = clean(l[0].value), b = clean(l[1].value); if (!a) [a, b] = [b, '']; if (!a) return shy(); for (const e of l) e.blur(); if (was) { Object.assign(was, { a, b, c }); H.save(); close(); return tied(was, 1); } d.bd = [a, b]; H.save(); close(); choose({ a, b, c }); };
    pic.style.setProperty('--ink', H.badge.CRAY[c] || H.badge.CRAY[0]); pic.append(...l); paint(); panel(was ? 'Write it again' : 'A blank tag', was ? 'Same string. New words.' : 'Write on it. Then hang it on something in town.', pic, btn('cta', ok, was ? 'Hang it back' : 'Pick a place'));
  }

  // ---------- vešanie ----------
  let bar = null; function choose(t) {
    const l = free(); if (!l.length) return; pick = t; document.querySelectorAll('.mini').forEach(e => e.remove()); $('map').classList.add('fest', 'hgm'); if (H.B.hide) H.B.endHide(); H.B.hideT = 0; pose('advise', 3); const near = l.map(k => [k, Math.abs(pos(k)[0])]).sort((a, b) => a[1] - b[1])[0]; if (near[1] > G.W * .3) H.to('cu', clamp(sc.cu + pos(near[0])[0] / G.L.tw, .5 - G.L.b.m, .5 + G.L.b.m), .8);
    bar = h('div', 'hgb', h('b', '', 'Where shall it hang?'), h('span', '', l.length > 1 ? 'Tap a place. Drag the town to see more.' : 'Tap the place.'), btn('ktk', () => { done(); Sound.swap(); }, 'Not now')); $('ui').append(bar); void bar.offsetWidth; bar.classList.add('on');
  }
  function done() { pick = null; $('map').classList.remove('fest', 'hgm'); const b = bar; bar = null; if (b) { b.classList.remove('on'); wait(.4).then(() => b.remove()); } if (H.m.on && !H.m.sheet) H.nx.pins(); }
  async function tied(q, again) { // uzol, zhupnutie a jedna veta toho, komu to patrí
    sw[q.p] = { t: 0, n: 1 }; const [x, y] = pos(q.p); H.to('cu', clamp(sc.cu + x / G.L.tw, .5 - G.L.b.m, .5 + G.L.b.m), .6); await wait(.25); Sound.tock(); Sound.clink(.6, 0); Feel.buzz([10]); G.shock(...pos(q.p).slice(0, 2), 6, 420); await wait(.8); const d = D(), p = PLACE[q.p], [X, Y] = pos(q.p); if (again || d.bs?.[q.p] || !H.m.on || H.m.sheet) return; (d.bs ||= {})[q.p] = 1; H.save(); const t = typeof p.t === 'function' ? p.t() : p.t; if (p.who === 'fibs') { if (H.B.hide) { H.B.endHide(); await wait(.4); } pose('happy', 2.4); say(t, 4.2); } else H.F.bubble(p.who, t, X, Y - 24);
  }
  function put(k) { const q = { p: k, ...pick }, d = D(); (d.bl ||= []).push(q); d.bd = null; H.save(); done(); void tied(q); }

  // ---------- čítanie: visačka sa vykloní dopredu, pod ňou dve slová ----------
  let read = null; function unread() { const r = read; read = null; $('map').classList.remove('hgo'); if (r) { r.e.classList.remove('on'); wait(.3).then(() => r.e.remove()); } }
  async function look(q) {
    unread(); const c = await H.badge.plain(q.a, q.b, q.c, 460), [x, y] = pos(q.p), X = (x + G.W / 2) * G.S, Y = y * G.S, w = G.WIDE ? 150 : Math.min(210, G.W * G.S * .56), e = h('div', 'hgr', c, h('div', '', btn('ktk', () => { Sound.swap(); write(list().indexOf(q)); }, 'Rewrite'), btn('ktk', () => { const d = D(); d.bl = list().filter(t => t !== q); if (!d.bd) d.bd = [q.a, q.b]; /* slová ostanú na visačke v ruke */ H.save(); H.nx.pins(); unread(); Sound.lift(); for (let i = 0; i < 10; i++) P('dot', x, y + 40, (Math.random() - .5) * 200, -Math.random() * 160, .6, 10, [.9, .7, .4], { g: 500 }); }, 'Take down'))), L = clamp(X - w / 2, 10, G.W * G.S - w - 10), T = G.WIDE ? clamp(Y - 40, 6, 20) : clamp(Y - 40, 90, G.H * G.S * .62 - w); document.querySelectorAll('.mini').forEach(e => e.remove()); $('say').classList.remove('on'); e.style.cssText = `width:${w}px;left:${L}px;top:${T}px;transform-origin:${X - L}px ${Y - T}px`; const r = read = { e, p: q.p, cu: sc.cu }; $('ui').append(e); void e.offsetWidth; e.classList.add('on'); $('map').classList.add('hgo'); sw[q.p] = { t: 0 }; Sound.noise(0, .08, .07, 1500, 2900, { q: 1.4 }); Sound.clink(.4, 0); await wait(4.5); if (read === r) unread();
  }
  function tap(x, y) { // najprv čo je otvorené, potom voľné miesta, potom visačky
    if (read) { unread(); return true; } const hit = l => l.map(k => { const [a, b, z] = pos(k); return [k, Math.hypot(a - x, (b + 46 * z - y) * .9)]; }).sort((a, b) => a[1] - b[1])[0];
    if (pick) { const q = hit(free()); if (q && q[1] < 96) put(q[0]); else Sound.tick(0); return true; } if (!show()) return false; const q = hit(list().filter(t => can(t.p)).map(t => t.p)); if (!q || q[1] > 62) return false; void look(list().find(t => t.p === q[0])); return true;
  }
  // riadok na zadnej strane Fibsinej visačky
  function strip() { const m = most(); if (!m || H.post.guest) return null; const l = left() && free().length; return h('div', 'kto', h('b', '', 'Blank tags'), h('p', 'hgp', `${list().length} of ${m} hung.${list().length ? ' Tap one in town to change it.' : ' Yours to write. Hang it anywhere.'}`), l ? btn('hgw', () => { Sound.swap(); write(); }, D().bd ? 'Finish the one you started' : 'Write one') : null); }
  const greet = () => { const d = D(); if (!d || d.bh || !left() || !free().length) return ''; d.bh = 1; H.save(); return 'There is a blank one behind your tag. You write it. I will not look.'; };
  return { draw, tap, strip, write, greet, left, most, list, free, pos, PLACE, get busy() { return !!pick; }, stop() { if (pick) done(); unread(); } };
};
