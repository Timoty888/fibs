'use strict';
// Prvá noc: kto v meste podrží svoju guľku, vidí ho také, aké bolo, keď prišiel: tmavé, bez stavieb a ľudí. Keď ju pustí, všetko sa vráti v poradí, v akom to rozsvietil.
// V hre sa nič nemení ani neukladá, len sa inak kreslí: town.past 0 až 1 a veil(i), kde i je poradie veci (0 = najstaršia, 1 = najnovšia).
window.makeBefore = (G, H) => {
  const { $, clamp, lerp, sc, town, SPOTS, spotX, spotY, any, say, pose, P, rnd, shock, fox, calm } = G, S = () => H.S;
  const HOLD = .34, IN = 1.5, OUT = 3.4, SOFT = .22; let o = null, wait = null, beat = 0, hint_ = 0, step = 0;
  const veil = i => { const v = clamp(((1 - town.past) * (1 + SOFT) - i) / SOFT); return v * v * (3 - 2 * v); };
  const line = t => { const c = $('cap'); if (!t) return c.classList.remove('on'); c.replaceChildren(...t.split(' ').flatMap((w, i) => { const e = document.createElement('span'); e.textContent = w; e.style.animationDelay = i * .08 + 's'; return i ? [' ', e] : [e]; })); c.style.top = (G.WIDE ? 250 : G.H * .2) * G.S + 'px'; c.classList.add('on'); };
  const ago = () => { const d = S().d0 ? H.dare.day() - S().d0 : -1; return d < 0 ? '' : d < 1 ? 'That was tonight. Before you.' : d < 2 ? 'That was last night.' : `That was ${d} nights ago.`; };
  // čo z toho je hráčova práca: len to, čo sa dá v meste aj spočítať
  const sum = () => { const n = (k, one, more) => k ? `${k} ${k > 1 ? more : one}.` : '', w = SPOTS.filter(q => q.type === 'w' && q.on).length, b = H.B.spots().filter(p => p.a).length, k = H.kin.list.length, v = H.book.sum().kept + (S().night || 0); return [n(w, 'window lit', 'windows lit'), k ? n(k, 'person back home', 'people back home') : n(b, 'new building', 'new buildings'), n(v, 'promise kept', 'promises kept')].filter(Boolean).join(' '); };
  const SAY = ['Then I said "Hi." Look what that started.', 'I sat here that night too. Same spot. Worse view.', 'It was very quiet. I told everybody I liked it.', 'They forget how dark it was. Good. That means it worked.', 'I count the years like that now. Before you. After you.'];

  const can = () => H.m.on && !H.m.sheet && !H.m.st && !H.sky.on && sc.lane < .01 && sc.card > .9 && !H.post.guest && !H.dare.guest && sc.twin, at = (x, y) => can() && Math.hypot(x - sc.twin.x, y - sc.twin.y + G.L.lift * sc.card) < 74;
  const off = () => { hint_ = 0; $('ui').classList.remove('mbl'); if (sc.twin) sc.twin.show = 0; };
  function press(x, y) { if (!o && at(x, y)) wait = { t: 0 }; }
  function begin() {
    H.ruin.load(); wait = null; off(); const t = sc.twin, i0 = SPOTS.find(q => q === sc.home) || SPOTS[7]; [...SPOTS].map(q => [q, Math.hypot(q.u - i0.u, (q.v - i0.v) * .5)]).sort((a, b) => a[1] - b[1]).forEach(([q], i, l) => { q.ord = i / l.length * .55; });
    o = { on: 1, t: 0, q: t.q, dead: t.dead, dim: sc.dim, full: 0 }; beat = 0; t.show = 0; H.m.drag = null; H.m.v = 0; document.querySelectorAll('.mini').forEach(e => e.remove()); $('say').classList.remove('on'); $('ui').classList.add('film', 'past'); sc.al = 0; Sound.quiet(.12, 1.2); Sound.whisper(0); Feel.buzz(14); pose('l_r', 60);
  }
  function release() { wait = null; if (!o || !o.on) return; o.on = 0; o.t = 0; step = 0; sc.al = null; line(); Sound.quiet(1, 2.5); Sound.heart(1); fox.hv -= 200; shock(sc.twin.x, sc.twin.y - G.L.lift * sc.card, 14, 900); pose('wow', 3.4); }
  function tick(dt) { // true = mesto sa práve pozerá späť, nič iné sa v ňom nehýbe
    if (wait && (wait.t += dt) > HOLD) { if (H.m.drag && H.m.drag.far < 30 && can()) begin(); else wait = null; }
    if (hint_ > 0 && sc.twin) { hint_ -= dt; sc.twin.show = hint_ > 0 ? (12 - hint_) % 4.4 : 0; if (hint_ <= 0) off(); }
    if (!o) return false; const t = sc.twin; o.t += dt; town.past = clamp(town.past + (o.on ? dt / IN : -dt / OUT)); const p = town.past; sc.dim = lerp(o.dim, .22, p * p * (3 - 2 * p)); sc.eyes = clamp(p * 1.6 - .4); /* v tme z nej vidno len oči, ako v úplne prvú noc */
    if (t) { t.q = lerp(o.q, .62, p); t.dead = lerp(o.dead, .25, p); t.k = (t.k || 0) * Math.exp(-dt * 6); }
    if (o.on) {
      if (document.hidden || o.t > 25) { release(); return true; } /* hovor, zamknutý telefón: mesto nezostane tmavé */
      if ((beat -= dt) < 0) { beat = 1.05; if (t) t.k = 1; Sound.heart(.45); Feel.buzz(9); } if (p > .9 && !o.full) { o.full = 1; line('The first night.'); } if (o.full === 1 && o.t > 4.2) { o.full = 2; const l = ago(); if (l) line(l); } if (o.full && o.t > 8.5 && o.full < 3) { o.full = 3; line('Let go.'); }
    } else {
      const n = Math.floor((1 - p) * 12); if (n > step) { step = n; Sound.bell(n, 0, .11, (n % 3 - 1) * .3); if (!calm) for (let i = 0; i < 5; i++) P('dot', rnd(-G.W * .45, G.W * .45), G.L.wy - rnd(30, 330), rnd(-20, 20), rnd(-90, -30), rnd(.8, 1.6), rnd(5, 11), [2.2, 1.5, .6], { tw: 1 }); }
      if (p <= 0) end();
    }
    return true;
  }
  function end() {
    town.past = 0; if (H.ruin.done()) H.ruin.free(); sc.dim = o.dim; sc.eyes = 0; o = null; H.twin(); Sound.star(0); shock(0, G.L.wy - 160, 18, 1000); const s = S(), b = s.bf ||= [0, 0, 0], n = b[0]++; H.save(); line(sum());
    G.wait(3.6).then(() => { line(); $('ui').classList.remove('film', 'past'); if (!H.m.on || H.m.sheet) return; H.nx.pins(); if (n < 1 || Math.random() < .5) { pose('kind', 3.4); say(n < SAY.length ? SAY[n] : any(SAY.slice(1)), 4.2); } });
  }
  // Fibs na to upozorní najviac dva razy, v tichej chvíli a nie hneď v ten večer, keď hráč guľku dostal
  function hint() {
    const s = S(), n = H.kin.total(); if (s.mine === undefined || !can() || o) return false; const b = s.bf ||= [0, 0, n + 2]; if (b[0] || b[1] > 1 || n < b[2]) return false; b[1]++; b[2] = n + 5; H.save(); hint_ = 12; $('ui').classList.add('mbl'); /* bublina nesmie guľku zakryť */ pose('l_r', 5); say(b[1] < 2 ? 'Your marble. Hold it down. Do not let go right away.' : 'Hold your marble for a bit. It remembers something.', 6); return true;
  }
  return { veil, press, release, tick, hint, get on() { return !!o; }, get fresh() { const b = S().bf; return !!b?.[1] && !b[0] && b[2] === H.kin.total() + 5; } };
};
