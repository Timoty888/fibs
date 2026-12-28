'use strict';
// Koniec prvej kapitoly: mesto svieti, traja ľudia povedia, ako si s nimi naložil, ostane ti pohľadnica, a potom ticho: po vode príde niekto, koho nikto nečakal.
window.makeEnd = (G, H) => {
  const { $, wait, sc, to, say, pose, word, P, rnd, spr, A, clamp, lerp, tween, E, spotX, spotY } = G, S = () => H.S, v = { a: 0, u: 1.06, run: 0 };
  const SAYS = {
    mabel: { 1: 'You said you would. Then you did. Do you know how rare that is?', 0: 'You only said "try". Look at it now. Some try.', '-1': 'You broke it. And then you stayed anyway. I saw that too.', 2: 'I show the gold seam to everyone. My best window.' },
    barn: { 1: () => H.S.dil?.clk?.v === -1 ? 'You kept your word on the clock. Not on the quiet. I am glad of both.' : 'You kept your word to the minute. I checked.', 0: 'You promised nothing and arrived on time. Remarkable.', '-1': 'My clock is still cross with you. I am less so.', 2: 'It broke, and you came back. So it runs. So do people.' },
    moss: { 1: 'Harbour is full. Your doing. That is all I have.', 0: 'No promise. Still, here you are. Aye.', '-1': 'Dark boats, still. But you wave. I wave back.', 2: 'You mended my light. I leave it on for you now.' }
  };
  const img = async n => { if (G.T[n]) return; const i = new Image(); i.src = `assets/${n}.webp`; await i.decode(); G.T[n] = G.R.texture(i, { mip: true }); v.tl = G.time; };
  function draw() {
    const T = G.T, R = G.R; const pm = !v.a && H.pier.moored(); if (pm && !T.vera && !v.ld) { v.ld = 1; img('vera').catch(() => { v.ld = 0; }); } const al = pm ? clamp(sc.map * 1.4 - .4) * clamp((G.time - v.tl) / .7) : v.a; if (!al || !T.vera) return; const q = { u: pm ? .858 : v.u, v: 1.155 }, x = spotX(q), y = spotY(q), k = G.L.R[2] / 3400, w = 215 * k * (G.WIDE ? .85 : 1), h = w * 226 / 460, t = G.time, bob = Math.sin(t * .9) * 3, lx = x + w * .055, ly = y - h * .98 + bob, f = .92 + .08 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
    R.mode('sprite', T.vera); R.quad(x, y + h * .72 - bob, w, h * .72, 0, 0, 1, 1, 0, .5, .6, 1, .34 * al, 0, 0, 0, 0); R.mode('sprite', T.fx); spr(A.streak, lx, y + 118 * k, 150 * k, 20 * k, Math.PI / 2, [.55 * f * al, .75 * f * al, 1.15 * f * al], .8, 0, 0, 1); spr(A.glow, lx, ly, 330 * k, 300 * k, 0, [.30 * f * al, .44 * f * al, .80 * f * al], 1, 0, 0, 1);
    R.mode('sprite', T.vera); R.quad(x, y - h + bob, w, h, Math.sin(t * .8) * .008, 0, 0, 1, 1, .92, .96, 1.1, al, 0, .2, 0, 0); R.mode('sprite', T.fx); spr(A.glow, lx, ly, 64 * k, 64 * k, 0, [1.1 * f * al, 1.5 * f * al, 2.2 * f * al], 1, 0, 0, 1); spr(A.flare, lx, ly, 90 * k, 90 * k, t * .1, [.6 * al, .85 * al, 1.3 * al], .8, 0, 0, 1); if (Math.random() < .12) P('dot', x - w * .8, y - 4, rnd(10, 40), rnd(-6, 4), rnd(.8, 1.6), rnd(3, 6), [.6, .9, 1.5], { tw: 1 });
  }
  async function run() { // volá sa na mape mesta, v režime filmu (bez značiek a karty)
    const s = S(), n = H.lane.name(), hold = async (t, d) => { say(t, d + .4); await wait(d); }; v.run = 1; Sound.energy = 1; img('vera').catch(() => {});
    word('CHAPTER ONE', G.WIDE ? 200 : G.H * .15, 1.2, 6, { free: 1, hold: 1 }); Sound.win(); pose('happy', 3); for (let i = 0; i < 5; i++) { G.firework(); await wait(.34); } await wait(1.4); for (const x of G.words) { x.hold = false; x.d = x.t; }
    for (const id of ['mabel', 'barn', 'moss']) { const w = s.word[id]; if (w === undefined) continue; const [x, y, u] = H.F.at(id), b = G.L.b.m; await to('cu', clamp(u, .5 - b, .5 + b), 1.1); const p = H.F.at(id); await wait(H.F.bubble(id, (t => typeof t === 'function' ? t() : t)(SAYS[id][w]), p[0], p[1]) + .5); } document.querySelectorAll('.mini.f').forEach(e => e.remove());
    await to('cu', .5, 1.2); pose('kind', 4); await hold(`You did all this, ${n}. I only lied about some of it.`, 3.6); $('say').classList.remove('on'); await wait(.4); await H.book.card(1); await wait(.5);
    // a potom ticho
    try { await img('vera'); } catch (e) { console.error(e); return fin(); } Sound.energy = 0; Sound.quiet(.12, 1.2); pose('idle', 1); to('dim', .40, 2.2, E.io); H.town.full = .5; const b = G.L.b.m, cu = clamp(.80, .5 - b, .5 + b); await to('cu', cu, 2.2); Sound.whisper(.4); v.u = Math.min(1.08, cu + G.W / 2 / G.L.tw + .09); v.a = 1; const u0 = v.u, u1 = cu + (G.WIDE ? .04 : .035);
    const glide = tween(9.5, t => { v.u = lerp(u0, u1, 1 - (1 - t) ** 1.8); }); await wait(2.4); pose('tense', 12); Sound.tone(98, 0, 3.2, .16, { att: .8, wet: .8 }); await hold('That is not one of our boats.', 3); H.town.full = .1; Sound.noise(0, .5, .10, 700, 200); await wait(.35); H.town.full = .7; await wait(.3); H.town.full = .15; await wait(.4); H.town.full = .5; await wait(.8);
    await hold(s.vera ? '"When the lights are worth coming for." It said that. In the letter.' : 'White light. Clean. Straight. I know that light.', 3.8); await hold(`${n}. I lie about most things. Not about this one.`, 3.6); await glide; Sound.tone(73, 0, 4, .20, { att: 1, wet: .9 }); await hold("Don't trust her.", 2.8); $('say').classList.remove('on');
    word('CHAPTER TWO', G.WIDE ? 210 : G.H * .16, 1.15, 5, { free: 1, hold: 1 }); await wait(1.1); word('VERA', G.WIDE ? 370 : G.H * .255, 1.0, 5, { free: 1, hold: 1, col: [.62, .84, 1.25] }); await wait(3.6); for (const x of G.words) { x.hold = false; x.d = x.t; } return fin();
  }
  async function fin() { const f = sc.black || 0; await tween(.7, t => { sc.black = lerp(f, 1, t); }); v.a = 0; v.run = 0; sc.dim = 1; H.town.full = 1; sc.cu = .5; Sound.quiet(1, 1.4); await wait(.3); tween(1.1, t => { sc.black = 1 - t; }); }
  return { run, draw, v, get on() { return v.run; } };
};
