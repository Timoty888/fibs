'use strict';
// Biele mólo: druhá kapitola. Z tichého bieleho člna vystúpi Vera a požičia si svetlo. Každá jej veta je do slova pravdivá.
// Klamárka Fibs varuje, pravdovravná Vera všetko vracia aj s navyše. Komu veriť, si hráč rozhoduje sám; čím viac sa pýta Very, tým tichšia je Fibs.
window.PIER = {
  who: { id: 'vera', name: 'Vera', tex: 'vera', bg: 'pier' },
  node: [[.2483, .781], [.7357, .6718], [.284, .5755], [.7039, .4901], [.312, .4138], [.5583, .346]], box: [0, 0, 0, 0],
  street: { name: 'The White Pier', gate: 3, by: 'vera', word: 'LIGHT!', pin: { u: .858, v: 1.0 },
    goal: { want: 'A white boat in the harbour', why: 'It came without a sound. Nobody in town owns a white boat.', mid: 'The lighthouse is dark', more: c => `${c} of 6 lamps on the pier ${c > 1 ? 'are' : 'is'} lit. Vera is waiting.`, all: 'the lighthouse', items: ['the gate lamp', 'the lamp oil', 'the fog bell', 'the great lens', "the keeper's log", 'the lighthouse'], last: 'to light the lighthouse', done: 'The lighthouse is lit', ok: 'They can see us from far away.', cta: 'Go and see' },
    hi: [['moss', 'The old lighthouse pier. Nobody has walked it for four years.'], ['moss', 'Never seen that boat. Never seen those ropes.']], bye: [], levels: [
      { id: 'p1', by: 'vera', name: 'The tide gate', shape: 'lamp', line: 'The gate opens to light. Nothing else. I have tried asking.', job: 'beam', need: 36, move: { beam: 1 }, moves: 10, word: 'LET THERE BE LIGHT!', win: 'THE GATE IS OPEN!', goal: 'Pop 36 in the light', tip: 'Only what pops in the light counts. It turns after every move.', ok: 'One lamp. The water looks different already.', mid: { 2: 'She has not blinked. I have been counting.', 5: 'I look better in bad light. Ask anyone.' } },
      { id: 'p2', by: 'moss', name: 'The oil store', shape: 'lamp', line: "Oil's four years old. Still good. Mind the step. There isn't one.", job: 'beam', flash: 12, fib: 2, need: 100, move: { beam: 1 }, moves: 10, word: 'FILL HER UP!', win: 'THE OIL BURNS!', goal: 'Pop 100 in the light', tip: 'Twelve lights fill the lamp. A full lamp flashes.', ok: "Burns clean. Smells of fish. That's how you know it's ours.", mid: { 3: 'Oil. On a wooden pier. Near a fox. Fine.' } },
      { id: 'p3', by: 'otto', name: 'The fog bell', shape: 'lamp', line: 'Ring. Once. Then. Quiet.', job: 'fog', fog: ['1100011', '1111111', '0121210', '0110110', '0121210', '1111111', '1100011'], flash: 10, fib: 2, move: { beam: 1 }, moves: 8, word: 'RING IT!', win: 'THEY HEAR US!', goal: 'Clear the fog', tip: 'Fill the lamp. The flash burns the fog away.', ok: 'Somebody. Out there. Rang. Back.', mid: { 3: 'The fog is only shy.' } },
      { id: 'p4', by: 'vera', name: 'The glass house', soon: 1 }, { id: 'p5', by: 'barn', name: 'The watch hut', soon: 1 }, { id: 'p6', by: 'vera', name: 'The lighthouse', soon: 1 }] }
};
window.makePier = (G, H) => {
  const { $, wait, tween, lerp, clamp, rnd, any, E, P, sc, pose, say, word, spr } = G, S = () => H.S, L = () => H.lane, ve = () => (S().ve ||= {}), v = { du: 0, dv: 0, a: 1, tex: 0, load: 0 }, VERA = window.PIER.who;
  const BOAT = [.8056, .8806, .3765, .104]; // stred a veľkosť obrázka člna na móle (z Blenderu)
  const open = () => S().lv > 3 && !!S().ch, away = () => !!S().ve?.gone, live = () => open() && !away(), moored = () => live() && !H.end.on;
  const chat = l => L().chat(l), nm = t => L().nm(t);

  // ---------- čln pri móle: hojdá sa, má na prove svetlo a vie odplávať ----------
  const image = () => v.load ||= (() => { const i = new Image(); i.src = 'assets/ln_pier_boat.webp'; return i.decode().then(() => { v.tex = G.R.texture(i, { mip: true }); }).catch(() => { v.load = 0; }); })();
  function draw(X, top, w, h, al, cut) { // súradnice obrázka ulice; volá ju ulica hneď po pozadí
    if (away() && !v.sail || al < .02) return; if (!v.tex) return void image(); const t = G.time, [u, y, bw, bh] = BOAT, k = 1 - .10 * clamp(-v.dv * 8), x = X + (u + v.du - .5) * w, Y = top + (y + v.dv) * h + Math.sin(t * .9) * 3, hw = bw * w / 2 * k, hh = bh * h / 2 * k, a = al * v.a * clamp((cut - Y - hh) / 60 + 1); if (a < .02) return; const R = G.R, A = G.A, f = .92 + .08 * Math.sin(t * 7.3) * Math.sin(t * 3.1), lx = x + hw * .90, ly = Y - hh * .86;
    R.mode('sprite', G.T.fx); spr(A.shadow, x - hw * .1, Y + hh * .66, hw * .95, hh * .38, -.10, [1, 1, 1], .6 * a); spr(A.streak, lx, Y + hh * 1.25, 120, 16, Math.PI / 2, [.5 * f * a, .7 * f * a, 1.1 * f * a], .8, 0, 0, 1);
    R.mode('sprite', v.tex); R.quad(x, Y, hw, hh, Math.sin(t * .8) * .012, 0, 0, 1, 1, 1.06, 1.06, 1.12, a, 0, .25, 0, 0); R.mode('sprite', G.T.fx); spr(A.glow, lx, ly, 210, 190, 0, [.26 * f * a, .36 * f * a, .62 * f * a], 1, 0, 0, 1); spr(A.glow, lx, ly, 46, 46, 0, [1.1 * f * a, 1.5 * f * a, 2.2 * f * a], 1, 0, 0, 1); spr(A.flare, lx, ly, 70, 70, t * .1, [.6 * a, .85 * a, 1.3 * a], .8, 0, 0, 1);
  }
  const spot = () => { const g = L().geo(); return [(BOAT[0] - .5) * g.w, g.top + BOAT[1] * g.h - 20]; }, down = d => L().glide(.80, d);
  async function sail() { v.sail = 1; await down(1.0); Sound.noise(0, 1.6, .06, 500, 160); Sound.tone(98, 0, 3, .12, { att: .8, wet: .8 }); await tween(5.2, t => { const k = t * t * (1.6 - .6 * t); v.du = .72 * k; v.dv = -.075 * k; if (Math.random() < .3) { const [x, y] = spot(); P('dot', x + v.du * L().geo().w - 150, y + 40, rnd(-40, -10), rnd(-8, 8), rnd(.8, 1.6), rnd(3, 6), [.6, .9, 1.5], { tw: 1 }); } }); v.sail = 0; v.du = v.dv = 0; }

  // ---------- požičané svetlo je vidno letieť tam aj späť ----------
  const LOG = 'I will bring back more than I take.', note = (e, a) => H.book.log(e, 'loan', { w: 'vera', t: LOG, a });
  async function lend(n) { await down(.8); const [x, y] = spot(); Sound.lift(); await H.B.spendTo(n, x, y + 40); note('lent', n); H.save(); await wait(.3); }
  async function back(n, t) { await down(.8); const [x, y] = spot(); Sound.special(); H.B.gain(n, x, y); note('back', n); await wait(H.F.bubble('vera', t, x, y - 90) + .1); }

  // ---------- čo sa na móle stane medzi levelmi ----------
  async function beats(n) {
    const s = S(), q = ve(), foxy = async (t, d = 3.4, p = 'tense') => { pose(p, d + 1); say(nm(t), d + .6); await H.beat(d); }, echo = (id, t) => H.F.echo(id, t);
    if (q.gone) return;
    if (!q.met) {
      await L().scene(VERA, 0, 'sad', async tell => { await tell('hope', 'Good evening, {n}. My name is Vera.'); await tell('hope', 'I saw your lights from the water. So I came.'); await tell('sad', 'That lighthouse has been dark for four years. Ships do not stop at a harbour they cannot see.', 4.4); await tell('hope', 'There are six lamps on this pier. I know how to light every one.', 3.8); const v = await H.ask(['Who are you?', 'you have no badge'], ['Show me', "let's light one"]); await tell('hope', v ? 'Good. I like people who start.' : 'I light lamps. I have lit lamps in nine harbours.', 3); await tell('joy', 'One thing you should know about me. I do not lie. Ever.', 3.8); });
      q.met = 1; H.save(); await foxy('That part is true. She does not lie.'); await foxy("That's the worst part.", 2.8); await foxy('And how did she know your name?', 3.2, 'l_r'); echo('mabel', 'That new woman said my bread is a bit dry. It was. Nobody ever says it.'); H.save();
    }
    if (n >= 1 && q.a === undefined) {
      const poor = s.light < 20; let c = 1; await L().scene(VERA, 0, 'hope', async tell => { await tell('hope', 'One lamp. You are quick.'); await tell('sad', 'The next one needs more light to start, and my wick is dry.'); await tell('hope', poor ? 'May I borrow twenty light? You do not have twenty. I can see that.' : 'May I borrow twenty light? I will bring back more than I take.', 4); if (!poor) { c = await H.ask(['Lend her 20', 'she will bring back more'], ['Not this time', 'it is my light']); await tell(c ? 'sad' : 'joy', c ? 'A careful answer. I respect that.' : 'Thank you. I always count.', 2.8); } await tell('hope', 'The fox will tell you things while you work. If you are not sure, ask me. I will tell you what is true.', 5); });
      q.a = c ? 0 : 1; H.save(); if (!c) { await lend(20); await foxy('You gave it to her. Just like that. You made ME sign for a bun.', 3.8); } else { await chat([['moss', 'She can have twenty of mine. Somebody has to start.']]); await foxy('Good. ...Good.', 2, 'kind'); }
      echo('barn', 'I asked her the time. She said: you are four seconds slow. ...I am.'); echo('wren', 'I showed her Crumb. She said the back leaks. It DOES leak.'); H.save();
    }
    if (n >= 2 && q.b === undefined) {
      if (q.a) await back(30, 'Twenty you gave me. Here are thirty.'); else await chat([['moss', 'Lent her twenty. Got thirty back. Huh.']]);
      const poor = s.light < 60; let c = 1, w; await L().scene(VERA, 1, 'hope', async tell => { await tell('hope', 'The fog bell is heavy. It has slept for four years.'); await tell('sad', poor ? 'It needs sixty light to wake. I will ask Barnaby. He counts, too.' : 'It needs sixty light to wake. May I borrow it?', 3.6); if (poor) return; c = await H.ask(['Lend her 60', q.a ? 'it came back last time' : 'Moss got his back'], ['Not this time', 'sixty is a lot']); if (c) return tell('sad', 'Then I will ask Barnaby. He counts, too.', 3); w = await H.ask(['Promise?', 'say the word'], ['I believe you', 'no word needed']); await tell(w ? 'hope' : 'sad', w ? 'Not many people say that. So soon.' : 'I do not promise. I say what I will do, and then I do it.', 4); await tell('hope', 'You will have it back before the bell stops ringing.', 3.6); });
      q.b = c ? 0 : 1; if (w === 0) q.p = 1; H.save(); if (!c) { await lend(60); await foxy(w === 0 ? '"I do not promise." In THIS town. Did you hear that?' : "She's very good at bringing things back. So is the tide. Once.", 4); } else await foxy('She asked Barnaby. He asked for a receipt. She HAD one.', 3.8, 'l_r');
      echo('juno', 'I asked her if anybody wrote to me. She said no. Just "no"!'); H.save();
    }
    if (n >= 3) {
      if (q.b) await back(90, 'Ninety. Count it. I always count.'); else await chat([['barn', 'Sixty out. Ninety in. The numbers are correct. I looked for a trick.']]);
      await L().scene(VERA, 2, 'joy', async tell => { await tell('joy', 'Three lamps. Listen to that bell.'); await tell('hope', 'The other three need oil that is not in this town.'); await tell('sad', 'I sail tonight. I will be back.'); const v = await H.ask(['Come back soon', 'we will wait'], ['Thank you, Vera', 'for the light']); await tell('joy', v ? 'You did the work. I held the lamp.' : 'I will. I said so.', 3.2); });
      q.gone = Date.now(); H.save(); await sail(); await foxy('She brought it back. Every time. With extra.', 3.6); await foxy("{n}... that's how I know.", 3.6); pose('idle', 0); echo('mabel', 'She paid for her bread before she left. To the coin. I miss being lied to about it.'); echo('moss', 'White boat went out at night. No light on it. Funny, for a lamp lighter.'); H.save();
    }
  }
  // karta na móle, kým je Vera preč
  const card = () => ({ item: 'it_pier6', face: 'vera', title: 'Three lamps are lit', why: 'Vera sailed for oil. She said she will be back.', head: ' ', get: [], cta: 'Back to town' }), dark = () => any(['No oil. No light. She said she will be back.', 'That one waits for Vera. So do I. For other reasons.', 'Shut. I tried the window. I mean, I looked at the window.']);

  // ---------- „Ask Vera“: na móle povie pravdu o tom, čo Fibs práve tvrdí. Fibs to bolí, a po čase jej to prestane chcieť nosiť ----------
  const near = () => H.cur?.lane === 'pier' && live() && S().ve?.a !== undefined && !G.st.tut, asks = () => S().ve?.n || 0, HURT = ['You asked HER?', 'I was right here.', 'You could have just looked at me.', 'Ask her. She knows everything.'];
  function asked(lie) { const q = ve(), n = q.n = (q.n || 0) + 1; H.save(); Sound.clink(.8); H.F.bubble('vera', lie ? any(['She is lying.', 'No. That is a lie.', 'It is not true.']) : any(['She is telling the truth. This time.', 'That is true.', 'Yes. It is as she says.']), G.WIDE ? 200 : 60, G.L.fy - 610 * G.L.fs); pose('tense', 3); G.fibs.hurt = 1; H.F.trust('fibs', -.5); return n; }
  const hurt = () => HURT[Math.min(HURT.length, asks()) - 1] || HURT[0], mute = () => near() && asks() > 3;
  return { image, open, away, live, moored, draw, beats, card, dark, near, asked, hurt, mute, asks, ve, v, sail, street: () => live() ? 'pier' : undefined };
};
