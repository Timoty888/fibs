'use strict';
// Čo po rozhodnutí ostane v meste: Wrenina loďka Crumb na vode, Ottova pieseň (alebo jeho lampa) na nábreží a Mossove listy pri prístave.
// Každá z troch vecí je tam v podobe, akú si hráč vybral v uličke, iný hráč ju má inak. Nič nepýta, nesvieti ani nečaká; ťuknutím sa ozve niekto, koho sa to týka.
window.makeTrace = (G, H) => {
  const { clamp, lerp, rnd, sc, spr, A, P, spotX, spotY } = G, S = () => H.S;
  const c = k => { const s = S(); return !s || H.post.guest || H.dare.guest || !H.lane.full(k) ? undefined : s.dil?.[k]?.c; };
  // [kto na to prvýkrát upozorní, čo hovoria ďalej]
  const T = {
    bak: [
      [['wren', 'That is Crumb! Down there! Nobody sails her alone. That is the rule now.'], [['wren', 'She only leaks on one side. We sit on the other one.'], ['mabel', 'I know about the boat. Every week I pretend to find out a bit more.'], ['wren', 'I wore the vest. The whole time. Even at dinner.'], ['wren', 'You never told. Crumb knows. I told her.']]],
      [['mabel', 'There we are, out on the water. The one holding on with both hands is me.'], [['wren', 'Mum steers. I hold the map. It is upside down. I have not told her.'], ['mabel', 'I cannot swim. I can hold on. I am very good at holding on.'], ['wren', 'I am nearly not cross any more. It is mostly the wind.'], ['mabel', 'You told me, and it hurt. And now we have a boat, the two of us.']]]
    ],
    clk: [
      [['barn', 'If you hear music from the quay, that is Otto. I have stopped complaining. I hum.'], [['otto', 'Her song. I know... all the words now.'], ['barn', 'I hum along. Badly. He has not asked me to stop.'], ['otto', 'Two chairs. Barnaby takes... the left one.'], ['barn', 'I used to count that minute. Now I miss the end of it.']]],
      [['barn', 'If a lamp blinks three times, that is Otto. It means good night. Without a sound.'], [['otto', 'Three times. That is "good night". She taught me.'], ['barn', 'It is quiet, and still something answers. I had not planned for that.'], ['otto', 'No sound. It is still... a song.'], ['barn', 'Sixty quiet seconds. Three of them blink.']]]
    ],
    sea: [
      [['juno', "See the bag on the quay? That's Moss! Her letters don't fit in his pocket any more!"], [['moss', 'She writes about the weather. I read it for the rest.'], ['juno', 'He answers every one! In ONE sentence! But EVERY one!'], ['moss', "Bag was Juno's idea. I said one hook would do."], ['moss', 'You kept it from me that night. I say thank you every time I open one.']]],
      [['moss', "The envelope stands on the quay. The letter stays under my lamp. That's enough."], [['moss', "It's my letter. It's allowed to wait."], ['juno', "He bought a second stamp! That's TWO stamps!"], ['moss', 'I take a word out now and then. It gets better.'], ['moss', "You gave it back and didn't ask. I remember that."]]]
    ]
  };
  // miesta: loďka pred pekárňou (naležato vpravo, lebo v strede je karta), ostatné dve veci na nábreží
  const U = { clk: .628, sea: .668 }, TEX = { crumb: 'it_sea6', tr_gram: 'it_clk1', tr_note: 'it_clk3', tr_bag: 'it_sea1', tr_env: 'it_sea3', tr_wren: 'face_wren', tr_mabel: 'face_mabel' }, SONG = [4, 6, 7, 6, 9, 8, 7, 6, 4], STEP = .46;
  let cool = 7, on = -1; // on = koľko sekúnd už znie pieseň alebo bliká lampa
  const tex = k => G.T[k] || (G.loadT(k, TEX[k] + '.webp'), null);
  const at = k => { if (k !== 'bak') return [spotX({ u: U[k] }), spotY({ v: .9015 })]; const t = G.time, m = G.WIDE ? .846 : .405, u = c('bak') ? m + (G.WIDE ? .018 : .046) * Math.sin(t * .085) : m - (G.WIDE ? 0 : .012); return [spotX({ u }), G.L.wy + (G.WIDE ? 70 : 88) + Math.sin(t * 1.05 + 1) * 4]; };
  const seen = x => Math.abs(x) < G.W / 2 + 120;

  function draw() {
    if (sc.map < .3 || sc.lane > .5) return; const R = G.R, al = clamp(sc.map * 2 - 1), t = G.time, k0 = G.WIDE ? .86 : 1;
    const put = (tx, x, y, w, l = 1, a = al, flip = 0) => { R.mode('sprite', tx); R.quad(x, y - w, w, w, 0, flip, 0, 1 - flip, 1, l, l, l * 1.02, a, 0, .2, 0, 0); };
    { const v = c('bak'), [x, y] = at('bak'), b = v !== undefined && seen(x) && tex('crumb'); if (b) {
      const w = 74 * k0, back = v && Math.cos(t * .085) < 0 ? 1 : 0; R.mode('sprite', G.T.fx); spr(A.shadow, x, y + 2, w * 1.05, 15 * k0, 0, [1, 1, 1], .5 * al); R.mode('sprite', b); R.quad(x, y + w * .5, w, w * .5, 0, back, 1, 1 - back, 0, .1, .35, .4, .3 * al, 0, 0, 0, 0); put(b, x, y + 8 * k0, w, 1, al, back);
      if (v) { const q = 27 * k0, f = back ? -1 : 1; for (const [n, dx, ph] of [['tr_wren', .46 * f, 0], ['tr_mabel', -.44 * f, 1.4]]) { const h = tex(n); if (h) put(h, x + dx * w, y - 44 * k0 + Math.sin(t * 2.2 + ph) * 1.6, q); } R.mode('sprite', b); R.quad(x, y + 8 * k0 - w + w * .68, w, w * .32, 0, back, .68, 1 - back, 1, 1, 1, 1.02, al, 0, .2, 0, 0); }
    } }
    { const v = c('clk'), [x, y] = at('clk'); if (v !== undefined && seen(x)) {
      R.mode('sprite', G.T.fx); spr(A.shadow, x, y, 34 * k0, 9 * k0, 0, [1, 1, 1], .45 * al);
      if (v) { const p = on < 0 ? 0 : clamp(Math.sin(Math.min(on, 2.99) * Math.PI * 2 - .6) * 3), l = .62 + .7 * p; if (G.T.lantern) { spr(A.glow, x, y - 36 * k0, (80 + 90 * p) * k0, (80 + 90 * p) * k0, 0, [.5 + 1.1 * p, .3 + .7 * p, .12 + .2 * p], .8 * al, 0, 0, 1); put(G.T.lantern, x, y + 8 * k0, 48 * k0, l); } else G.loadT('lantern', 'lantern.webp'); }
      else { const g = tex('tr_gram'), sing = on >= 0 && on < SONG.length * STEP; if (g) put(g, x, y + 3 * k0, (50 + (sing ? 1.5 * Math.sin(t * 13) : 0)) * k0); const n = on >= 0 && tex('tr_note'); if (n) for (let i = 0; i < SONG.length; i++) { const a = on - i * STEP; if (a > 0 && a < 2.4) put(n, x + 14 + Math.sin(a * 2.4 + i * 2) * 20 + a * 12, y - 78 * k0 - a * 58, (15 + 4 * (i % 3)) * k0, 1.7, al * clamp(a * 5) * clamp((2.4 - a) * 1.4)); } }
    } }
    { const v = c('sea'), [x, y] = at('sea'); if (v !== undefined && seen(x)) {
      R.mode('sprite', G.T.fx); spr(A.shadow, x, y, 36 * k0, 9 * k0, 0, [1, 1, 1], .45 * al);
      if (v) { const e = tex('tr_env'), f = .92 + .08 * Math.sin(t * 1.7); spr(A.glow, x, y - 30 * k0, 92 * k0, 80 * k0, 0, [.5 * f, .32 * f, .15 * f], .8 * al, 0, 0, 1); if (e) put(e, x, y + 5 * k0, 36 * k0); }
      else { const b = tex('tr_bag'); if (b) put(b, x, y + 3 * k0, 48 * k0); }
    } }
    R.mode('sprite', G.T.fx);
  }
  // pieseň zaznie, lampa zabliká: občas, len keď ju hráč práve vidí, a nikdy cez otvorené okno
  function tick(dt) {
    if (on >= 0) { on += dt; if (on > SONG.length * STEP + 2.5 || H.m.sheet) on = -1; return; } if (!H.m.on || H.m.sheet || sc.map < .95) return; const v = c('clk'); if (v === undefined || Math.abs(at('clk')[0]) > G.W / 2 - 40) return; cool -= dt; if (cool > 0) return; play();
  }
  function play() { cool = 55 + rnd(0, 35); on = 0; if (!c('clk')) SONG.forEach((n, i) => Sound.bell(n, i * STEP, .05)); }
  // prvý návrat po dokončenej uličke: niekto na to raz upozorní
  function news() { const s = S(); if (!s || H.F.hot()) return; for (const k in T) { const v = c(k); if (v === undefined || s.trc?.[k]) continue; (s.trc ||= {})[k] = 1; H.F.echo(...T[k][v][0], 6); H.save(); if (k === 'clk') cool = 3; return; } }
  function tap(X, Y) {
    for (const k in T) { const v = c(k); if (v === undefined) continue; const [x, y] = at(k), w = k === 'bak' ? 84 : 50, h = k === 'bak' ? 150 : 86; if (Math.abs(X - x) > w || Y > y + 20 || Y < y - h) continue; const s = S(), n = (s.trc ||= {})[k] ||= 1, l = T[k][v][1], q = l[(n - 1) % l.length]; s.trc[k] = n + 1; H.save(); if (k === 'bak') { Sound.wave?.(); for (let i = 0; i < 8; i++) P('dot', x + rnd(-60, 60), y, rnd(-50, 50), rnd(-150, -50), .6, rnd(4, 9), [1.1, 1.3, 2], { g: 420 }); } else if (k === 'clk') { if (on < 0) play(); } else Sound.tick(2); H.F.bubble(q[0], q[1], x, y - h + 6); return true; } return false;
  }
  return { T, draw, tick, tap, news, at, play, c };
};
