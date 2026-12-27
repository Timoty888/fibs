'use strict';
// Posledný hod: ťahy došli, ale v guli ešte niečo je. Mesto stíchne, doska zošedne, svieti len to, na čom záleží, bije srdce
// a všetko je na jednom hode. Ťahať guľkami sa už nedá, dá sa len hodiť guľu.
window.makeLast = G => {
  const { st, sc, lvl, fox, any, clamp, wait, word, say, pose, P, light, shock, steps, rnd } = G;
  let on = 0, t = 0, beat = 0, used = 0, thrown = 0 /* už raz letela: ďalší hod len s plnou guľou */, air = 0, shut = 0, was = 1, dark = 0;
  const S = () => G.world.S, L = () => G.L, good = m => G.value(m) > 0 || m.k > 4;
  const HI = n => S().lr?.n && !G.world_.far?.cast ? any(['One ball. No moves. No pressure.', 'I cannot look. Tell me when.', 'This is the good part. Breathe.', 'One ball. The whole town is watching. Relax.', 'If it works, it was my idea.', 'Roll it where it shines. Or do not. Who am I.']) : 'No moves left. But the ball is not empty! Tap it. Roll it.';
  const HA = ['I was not scared. The chair was shaking.', 'I KNEW it. I had my eyes shut and I knew it.', 'Never do that again. Do it again.', 'One ball! ONE! Did anybody else see that?', 'That ball has more luck than sense. Like me.', 'That goes in the newspaper. Page one.', 'I knew you could. I told nobody. Just in case.'];
  const grey = v => { for (const m of G.marbles) if (!m.ice && !m.dead) { m.coldTo = v && !good(m) ? .62 : 0; if (!v) m.glowTo = 0; } };
  // zavolá sa po ťahu, keď už žiadny nezostal; po hode, ktorý guľu zase naplnil, ešte raz
  function begin(time) {
    if (on && !air) return; const again = used; on = 1; air = 0; t = 0; beat = .35; used = 1; Sound.quiet(.10, .9); Sound.exhale?.(.5); if (Sound.energy !== undefined) { was = again ? was : Sound.energy; Sound.energy = 0; } grey(1); pose('tense', 60);
    word(again ? 'ONE MORE!' : time ? "TIME'S UP!" : 'LAST ROLL!', L().by - 40, again ? 1.35 : 1.3, 4, { hold: 0 }); say(HI(steps()), 5); const s = S(); (s.lr ||= { n: 0, w: 0 }); if (!again) s.lr.n++; if (s.lr.n < 3) guide();
  }
  async function guide() { await wait(2.6); if (on && !air && !G.roll && !sc.guide) sc.guide = { roll: G.bestRoll(), t: 0 }; }
  function off(quick) { if (!on && !air) return; on = air = 0; grey(0); sc.guide = null; Sound.quiet(1, quick ? .2 : 1.2); if (Sound.energy !== undefined) Sound.energy = was; }
  function tick(d) {
    shut = Math.max(0, shut - d); dark += ((on && !air ? 1 : 0) - dark) * (1 - Math.exp(-d * (on && !air ? 2.2 : 7))); if (!on) return; if (st.moves > 0 || st.free > 0) used = thrown = 0; if (!used || st.over || st.tut) return off(); const o = G.roll;
    if (o?.on && !air) { air = thrown = 1; grey(0); Sound.quiet(.6, .15); sc.guide = null; } if (air) return; t += d; beat -= d; if (!o && !sc.guide && t > 9 && t - d <= 9) sc.guide = { roll: G.bestRoll(), t: 0 }; /* kto dlho váha, tomu ruka ukáže, čo s guľou */ const q = o ? 1 : clamp(1 - (t - 9) / 8, .4, 1);
    if (!o) { const l = G.marbles.filter(m => !m.dead), n = l.filter(good).length, k = clamp(1.3 - n / (l.length || 1), .2, 1); /* keď záleží skoro na všetkých, žiara by celú dosku len vybielila */ for (const m of l) if (m.coldTo === 0) m.glowTo = good(m) ? (.22 + .30 * Math.exp(-(1 - beat) * 3.2)) * k : 0; }
    if (beat <= 0) { beat = o ? .58 : clamp(1.05 - t * .02, .82, 1.05); Sound.heart(.62 * q); if (t < 12) window.Feel?.buzz(8, 25); const l = L(); st.slosh = 1; light(l.ox, l.oy, 420, [1.5, .8, .3], .5); P('ring', l.ox, l.oy, 0, 0, .7, l.or * 1.1, [1.8, 1.1, .4], { grow: 1.5 }); if (!G.calm) G.cam.zv += .012; }
  }
  // prst na doske: guľky už nejdú, len guľa
  function deny(m) { if (m) { m.ovx += rnd(-1, 1) * 260; m.tvx += rnd(-4, 4); } Sound.clink(.35, m ? m.x / 520 : 0); const l = L(); shock(l.ox, l.oy, 8, 500); P('ring', l.ox, l.oy, 0, 0, .5, l.or, [2.4, 1.6, .6], { grow: 1.8 }); if (shut) return; shut = 1.6; say(any(['No moves left. Only the ball.', 'Not the marbles. The ball.']), 2.6); }
  const won = () => used && lvl.def.id !== 'table';
  function cheer() { const s = S(); s.lr.w++; wait(1.5).then(() => say(any(HA), 3.6)); fox.hv = -900; }
  function reset() { off(1); on = air = used = thrown = dark = 0; }
  return { begin, off, tick, deny, reset, cheer, won, get on() { return on && !air; }, get k() { return dark; }, get used() { return used; }, get thrown() { return thrown; } };
};
