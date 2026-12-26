'use strict';
// Druhý breh: tretia kapitola. Za vodou je dedina z prevrátených lodí a v nej štyri roky sama Truly, Fibsino dvojča, ktoré nevie klamať.
// Šesť ľudí odtiaľ uviazlo v Truehavene, keď zhasol maják. Každý vyhratý level odvedie jedného domov po doskách; Truly sedí na Fibsinom mieste.
window.FAR = {
  who: { id: 'truly', name: 'Truly', tex: 'truly', bg: 'far', fr: 'pier' },
  folk: { pip: 'Pip', edgar: 'Edgar', nana: 'Nana Bo', gil: 'Gil', boo: 'Somebody', truly: 'Truly' },
  node: [[.2526, .7836], [.7433, .6713], [.2701, .5681], [.7245, .4728], [.2894, .3846], [.5747, .2868]], box: null,
  street: { name: 'The Far Side', gate: 3, by: 'truly', word: 'EVERYBODY SITS!', pin: { u: .966, v: .46 },
    goal: { want: 'Somebody is blinking', why: 'Out there, across the water. Short, short, long. Every night.', mid: 'The long table is empty', more: c => `${c} of 6 windows on the far side ${c > 1 ? 'are' : 'is'} lit. The next one is still waiting on our side.`, all: 'the long table', items: ['a tablecloth', 'the milk', 'the cake', 'the accordion', 'the lanterns', 'one more chair'], last: 'to set the long table', done: 'The long table is set', ok: 'Nobody eats alone tonight.', cta: 'Answer it' },
    hi: [], bye: [], levels: [
      { id: 'f1', by: 'truly', name: 'The yellow coat', line: 'Pip forgot to say goodbye to her house. Four years ago. She has been practising.', job: 'bridge', need: 3, trip: { who: [0, 0, 0], door: 2, hello: 'Three stretches of water. One bridge for each. Then she is home.', say: [['She says the water is not cold. It is.', 'One done. She looked back. Then she did not.'], ['She is humming. She thinks nobody can hear.', 'I can see her face from here.'], ['That is her door. The yellow one.', 'She knocked. On her own door.']] }, move: {}, moves: 11, word: 'THE WATER IS WIDE!', win: 'PIP IS HOME!', goal: 'Walk Pip home', goalLong: 'Walk Pip home over 3 bridges', tip: 'Every pop leaves a plank. Reach the lantern.', ok: ['pip', 'I said goodbye to it. Then I said hello. That took longer.'], mid: {} },
      { id: 'f2', by: 'truly', name: 'The long errand', line: 'Edgar went out for milk. He said ten minutes. He still has the milk.', job: 'bridge', need: 3, trip: { who: [1, 1, 1], door: 1, hello: 'The tide takes loose planks. It leaves the ones that hold on to something.', say: [['He walks fast for a man with cold milk.', 'He asked me if she is awake. I said: keep walking.'], ['He is practising a sentence. He keeps changing the end.', 'Two done. He stopped humming.'], ['That is his door. He still has the key.', 'He is home. He is not inside yet.']] }, move: { tide: 1 }, moves: 10, word: 'TEN MINUTES!', win: 'BACK WITH THE MILK!', goal: 'Walk Edgar home', goalLong: 'Walk Edgar home over 3 bridges', tip: 'The tide moves loose planks to the right.', ok: ['edgar', 'Mind the step, I always say. Four years. Same step.'], mid: {} },
      { id: 'f3', by: 'truly', name: 'The cake walks', line: 'Nana Bo does not wait. She walks as far as the wood goes. With a cake.', job: 'bridge', need: 3, trip: { who: [2, 2, 2], door: 0, eager: 1, hello: 'She walks out by herself. Build in front of her, not behind.', out: 'She is standing on the sea. With a cake. Keep going.', say: [['The cake is fine. I am watching the cake.', 'She did not spill. She told me to say that.'], ['She says you are slow. I said you are careful. Both are true.', 'Two done. The cherry moved. She put it back.'], ['She can smell her own kitchen. Four years of nothing.', 'The cake is home. So is she.']] }, move: { heat: 1 }, moves: 10, word: 'MIND THE CAKE!', win: 'NOT ONE CRUMB!', goal: 'Walk Nana Bo home', goalLong: 'Walk Nana Bo and the cake home', tip: 'She steps out as soon as a plank touches her.', ok: ['nana', 'It is not the same cake. Do not tell the others.'], mid: {} },
      { id: 'f4', by: 'truly', name: 'The sailor', line: 'Gil is afraid of bridges.', job: 'bridge', need: 3, trip: { who: [3, 3, 3], say: [['', '']] }, move: { clock: 1 }, moves: 12, word: 'EYES SHUT!', win: 'GIL IS HOME!', goal: 'Walk Gil home', tip: 'Every pop leaves a plank.', ok: ['gil', 'I did not look.'], mid: {} },
      { id: 'f5', by: 'truly', name: 'The dog and somebody', line: 'Nobody knows whose dog it is.', job: 'bridge', need: 3, trip: { who: [4, 5, 4], say: [['', '']] }, move: { tide: 1 }, moves: 12, word: 'GOOD DOG!', win: 'WAG!', goal: 'Walk them home', tip: 'Every pop leaves a plank.', ok: ['boo', 'Boo. ...Thank you.'], mid: {} },
      { id: 'f6', by: 'truly', name: 'The window', line: 'This one is mine.', job: 'bridge', need: 3, trip: { who: [0, 1, 2], say: [['', '']] }, move: { clock: 1 }, moves: 12, word: 'HALFWAY!', win: 'HELLO!', goal: 'Meet in the middle', tip: 'Every pop leaves a plank.', ok: ['truly', 'You are late.'], mid: {} }] }
};
window.makeFar = (G, H) => {
  const { $, wait, tween, lerp, clamp, rnd, any, E, P, sc, st, fox, pose, say, word, spr } = G, S = () => H.S, L = () => H.lane, me = () => (S().fa ||= {}), TRULY = window.FAR.who, READY = 3, nm = t => L().nm(t), v = { hide: 0, last: '', n: 0, air: 0 };
  let cast = '', own = 0;
  const open = () => !!S().ch && S().ve?.e !== undefined && L().full('pier'), count = () => L().count('far'), waiting = () => open() && count() >= READY, shut = id => +id[1] > READY, street = () => open() && !waiting() ? 'far' : undefined;

  // ---------- na Fibsinom mieste sedí Truly: iný obrázok, iný hlas ----------
  const load = () => { G.loadT('truly', 'truly.webp'); G.loadT('walk', 'walk.webp'); };
  async function seat(on) { on = !!on; if (on === !!cast) return; if (sc.fox > .01) await H.to('fox', 0, .22, E.in); if (on) await G.loadT('truly', 'truly.webp'); cast = on ? 'truly' : ''; $('say').classList.remove('on'); fox.until = 0; pose('idle', 0); fox.mix = 1; if (!v.hide) await H.to('fox', 1, .35, E.out); }
  const now = () => { cast = 'truly'; load(); }; // rovno, bez prechodu (skúšobné adresy, začiatok levelu)
  const SAID = new Set(); (function walk(o) { for (const x of Object.values(o)) typeof x === 'string' ? SAID.add(x) : x && typeof x === 'object' && walk(x); })(window.FAR);
  const TIP = /^(The grey ones|Two sparkly|Roll |Two friends|Cold\.|Pop |Bring it|Pull it|Hold still where|It's full|Three in the ball|Twelve in|No threes|Only \d|\d+ left|Tap |Drag |One plank is|\d+ planks|A lantern|Somebody left|That is the door|Feed it|Every )/;
  const POOL = {
    good: ['That was good. I would say so if it was not.', 'Better than the last one.', 'I did not expect that. I wrote it down.', 'Oh. That is how you do it.', 'I clapped. Quietly. You did not hear it.'],
    mid: ['It moved closer. Not much. But closer.', 'There was a better one. It is gone now.', 'You hesitated. That is allowed.', 'I usually watch this from very far away.', 'I like the sound they make.', 'You bite your lip when you think. It is fine.'],
    bad: ['That did not help. You know that.', 'We have had better minutes.', 'I could say it is going well. I will not.'],
    tap: ['I am not soft. That is fur.', 'Nobody has poked me in four years. Once more.', 'The pencil is real. Careful.', 'People ask if I am sad. I am mostly punctual.', 'The scarf? There were two in the packet.', 'I can see your town from up there. You leave lamps on.', 'I counted your windows every night. You have more now.']
  };
  function pick(k) { const l = POOL[k].filter(t => t !== v.last), t = any(l); return v.last = t; }
  function voice(t) { if (!cast || own || SAID.has(t) || TIP.test(t)) return t; if (fox.until > G.gt && (fox.cur === 'happy' || fox.cur === 'wow')) return pick('good'); if (Math.random() < .5) return ''; return pick(fox.cur === 'tense' ? 'bad' : 'mid'); }
  const speak = (t, d) => { own = 1; say(nm(t), d); own = 0; }, tapped = () => { pose(any(['happy', 'l_ul', 'kind', 'l_r']), 1.6); fox.sv += 5; Sound.clink(.4); speak(pick('tap'), 3); };
  const me_ = async (t, d = 3.4, p = 'idle') => { pose(p, d + 1); speak(t, d + .6); await H.beat(d); }, foxy = async (t, d = 3.4, p = 'tense') => { pose(p, d + 1); say(nm(t), d + .6); await H.beat(d); }, chat = l => L().chat(l), ctl = on => $('lane').classList.toggle('on', !!on);

  // ---------- v meste: Fibs to blikanie pozná a nechce ísť ----------
  async function depart() {
    const q = me(); load(); if (q.met || q.go) return; await wait(.2); await watch(); await foxy('It is blinking at us. Short, short, long.', 3.2, 'l_ur'); await foxy('That is not Vera. Vera never repeats herself.', 3.4); await foxy('...I know that blinking. I taught it to somebody.', 3.6);
    const a = await H.ask(['Come with me', 'you know the way'], ['Stay here, then', 'I will go and look']); q.go = a ? 2 : 1; H.save(); await foxy(a ? 'Good. I mean, fine. Somebody has to guard the bun.' : 'I get seasick. And I am allergic to grass. And I am busy.', 3.8, 'l_r'); await foxy('If anybody over there asks about me... I am taller now.', 3.8, 'kind'); tween(.6, t => { v.look = 1 - t; });
  }
  // po návrate sa Fibs pýta, či sa na ňu niekto pýtal; čo jej povieš, je na tebe
  async function news() {
    const q = S().fa; if (!q?.met || q.n1 !== undefined || count() < 1 || !H.m.on) return; H.m.on = 0; $('map').classList.remove('on'); H.to('card', 0, .3, E.in); try {
      await foxy('So. You are back. Grass on your shoes.', 2.8, 'l_ul'); await foxy('Did she ask about me? I am not asking. I am making conversation.', 4, 'l_r'); const a = await H.ask(['She asked', 'it is true'], ['Not a word', 'spare her']); q.n1 = a; H.book?.log(a ? 'spared' : 'told2', 'far', { w: 'fibs', t: 'Did she ask about me?' }); H.save();
      if (a) { await foxy('Oh. ...Good. That is easier.', 2.8); await foxy('You looked at your shoes when you said it. I taught you that.', 4, 'l_r'); } else { await foxy('She did?', 2, 'wow'); await foxy('Tell her I am taller. No. Tell her nothing. Tell her... I am eating.', 4.4, 'kind'); H.F.trust('fibs', 1); }
    } finally { H.m.on = 1; H.nx.pins(); $('map').classList.add('on'); H.to('card', 1, .5, E.out); }
  }

  // v meste: na obzore za vodou niekto bliká, krátko, krátko, dlho; koľko okien si rozsvietil, toľko ich tam vidno
  const blink = t => { const c = t % 4.2; return c < .24 || c > .54 && c < .78 || c > 1.08 && c < 1.9 ? 1 : 0; };
  function town() {
    const al = open() ? clamp(sc.map * 1.6 - .6) : 0; if (al < .02) return; const A = G.A, q = { u: .966, v: .46 }, x = G.spotX(q), y = G.spotY(q), t = G.time, n = count(); G.R.mode('sprite', G.T.fx);
    for (let i = 0; i < 5; i++) { const f = al * (.16 + .07 * Math.sin(t * .5 + i * 1.9)); spr(A.glow, x + (i - 2) * 46, y - 74 - 12 * Math.sin(i * 2 + t * .2), 44, 96, .05 * Math.sin(t * .3 + i), [.1 * f, 1.3 * f, .95 * f], 1, 0, 0, 1); }
    spr(A.glow, x, y + 2, 150, 12, 0, [.05 * al, .30 * al, .28 * al], 1, 0, 0, 1); for (let i = 0; i < n; i++) { const X = x - 34 - i * 17, Y = y - 2 + (i % 2) * 6; spr(A.glow, X, Y, 14, 14, 0, [.9 * al, .6 * al, .25 * al], 1, 0, 0, 1); spr(A.dot, X, Y, 3, 3, 0, [2.2 * al, 1.6 * al, .8 * al], 1, 0, 0, 1); }
    const f = al * (L().isDone('f6') ? .8 : blink(t) || .10), z = 1 + .8 * (v.look || 0); spr(A.glow, x, y - 8, 62 * z, 62 * z, 0, [1.2 * f, .92 * f, .5 * f], 1, 0, 0, 1); spr(A.dot, x, y - 8, 6 * z, 6 * z, 0, [3 * f, 2.6 * f, 1.8 * f], 1, 0, 0, 1); if (f > .5) { spr(A.flare, x, y - 8, 74 * z, 74 * z, 0, [1.3 * f, 1.1 * f, .7 * f], .9, 0, 0, 1); spr(A.glow, x, y + 26, 10, 30, 0, [.5 * f, .4 * f, .2 * f], 1, 0, 0, 1); }
  }
  async function watch() { const c0 = sc.cu, a = G.time; await tween(1.1, t => { sc.cu = lerp(c0, 1, t); v.look = t; }, E.io); const w = (4.2 - G.time % 4.2) % 4.2; if (w < 3) await wait(w); for (const d of [0, .54, 1.08]) wait(d).then(() => Sound.bell(d > 1 ? 9 : 12, 0, .10, .7)); await wait(.3); return a; }

  // ---------- príchod a rozhovory v dedine ----------
  const intro = () => !me().met;
  async function arrive() { // od nášho svetla na obzore dolu k prístavisku, a tam niekto sedí
    const q = me(), n = S().cr?.got?.length || 0; ctl(0); $('lnext').classList.add('off'); Sound.quiet(.5, 1); H.to('card', 1, .6, E.out); await wait(.6); word('THE FAR SIDE', G.WIDE ? 250 : G.H * .17, 1.15, 5, { free: 1, hold: 1, max: G.WIDE ? 1500 : 1080 }); [0, 4, 7, 11].forEach((k, i) => Sound.bell(k, i * .22, .10)); await wait(2.2); for (const o of G.words) { o.hold = false; o.d = o.t; } await L().glide(.86, 5.2); await wait(.5);
    v.hide = 0; cast = 'truly'; pose('wow', 2.4); fox.hv = -460; Sound.clink(.8); await H.to('fox', 1, .3, E.out); await me_('Oh.', 1.6, 'wow'); await me_('Somebody came.', 2.2, 'wow'); await me_('I did not plan what to say after that.', 3, 'l_r');
    await L().scene(TRULY, 0, 'hope', async tell => {
      await tell('hope', 'You are {n}. You lit the big lamp. I saw it from my bed.'); await tell('joy', n ? 'I sent you the crates. I signed every note: Yours, Truly.' : 'I wrote to you. I sign everything the same way: Yours, Truly.', 3.6); await tell('hope', 'That is not manners. That is my name.', 3.2);
      await tell('sad', 'Six people from here went over to your town for one evening. Then your lighthouse went out.', 4.6); await tell('sad', 'The ferry does not sail in the dark. That was four years ago.', 3.8); const a = await H.ask(['You stayed alone?', 'all this time'], ['Where is the ferry?', 'let me see it']); q.a = a;
      await tell(a ? 'hope' : 'sad', a ? 'Rotten. I could say it is being repaired. It is not.' : 'Somebody had to water the plants. Two died. I wrote to their owners.', 3.8); await tell('hope', 'They can walk, if somebody lays the planks. You are good at that. I watched.', 4); await tell('joy', 'I do not lie, by the way. I tried once. It gave me hiccups.', 3.8);
    });
    q.met = 1; S().hi.far = 1; H.save(); Sound.quiet(1, 1); ctl(0); await me_('There was a fox with you. In my telescope. Small. Orange.', 3.8, 'l_ur'); await me_('Is she here?', 2, 'tense'); const b = await H.ask(['She gets seasick', 'that is what she said'], ['She did not want to', 'I asked her']); q.b = b;
    await me_(b ? 'No. She would not.' : 'She does not. She swam here once. For a bun.', 3.2, b ? 'tense' : 'kind'); await me_('Is she well? You do not have to say. ...Say it anyway, some time.', 4.2, 'l_r'); H.F.echo('mabel', 'Six people have lived over my shop since that night. "Just until the ferry," they said. I never asked for rent.'); H.save(); ctl(1);
  }
  async function beats(n) {
    const q = me(), echo = (id, t) => H.F.echo(id, t); if (!q.met) await arrive();
    if (n >= 1 && !q.k1) { q.k1 = 1; await me_('One window. I can turn mine down a little.', 3.2, 'kind'); await me_('There is a table by the water. Seven of us, eight seats. We were always bad at counting.', 5, 'l_ul'); echo('mabel', 'The girl in the yellow coat walked into the sea this morning. On planks. She waved the whole way.'); echo('juno', 'I have to deliver ACROSS now? By FOOT? YES!'); H.save(); }
    if (n >= 2 && q.c === undefined) await edgar();
    if (n >= 3 && !q.k3) { q.k3 = 1; H.save(); await me_('It is not the same cake.', 2.6, 'tense'); await chat([['nana', 'TRULY.']]); await me_('She ate the first one in March. There is a third one in her bag.', 3.8, 'l_r'); await chat([['nana', 'Four years over a bakery. What was I supposed to do. Look at it?']]); await me_('I am told I could keep some true things to myself. I am trying. It itches.', 4.4, 'kind'); echo('mabel', 'She left her recipe on my counter. No note. I read it twice. It is better than mine.'); H.save(); }
  }
  // pravda pred dverami, alebo za nimi: obe sú pravda, ale nie sú rovnaké
  async function edgar() {
    const q = me(); await L().scene(TRULY, 1, 'sad', async tell => {
      await tell('sad', 'Edgar is standing at his door. He thinks Ines is asleep.'); await tell('sad', 'Ines waited two years. Then she moved in with her sister. She left the stove clean.', 4.4); await tell('hope', 'He has not asked me yet. If he asks, I will say it. I always do.', 3.8); q.c = await H.ask(['Tell him now', 'before he opens the door'], ['Let him go in', 'he will see it himself']); await tell(q.c ? 'sad' : 'hope', q.c ? 'All right. I will look at the sea. I am very bad at this.' : 'All right. I will say it slowly. I am very bad at slowly.', 3.8);
    });
    H.book?.log(q.c ? 'let' : 'early', 'edgar', { w: 'edgar', t: 'Is she awake?' }); H.save(); ctl(0);
    if (q.c) { await wait(.4); Sound.tick(0); await chat([['edgar', 'Her coat is gone. Her cup is still here.'], ['edgar', 'She left the cup.']]); await me_('I could have told him. Nobody lied. It felt like one anyway.', 4.2, 'tense'); }
    else { await me_('Edgar. She moved. She was angry, then sad, then fine. In that order.', 4.2, 'tense'); await chat([['edgar', 'How long was fine?']]); await me_('The longest.', 2.2, 'kind'); await chat([['edgar', 'Good. ...Good. I will put the milk in the cold.']]); }
    H.F.echo('moss', q.c ? 'Milk man wrote a letter. Asked me where her sister lives. I know where. I said: get in.' : 'Milk man stood on the quay all morning. Then he bought two cups. Two is good.'); H.save(); ctl(1);
  }
  const card = () => ({ item: 'it_far4', face: 'truly', title: 'Three windows are lit', why: 'The tide is too high for the next three. Truly says it will drop soon. She does not say that to be nice.', head: ' ', get: [], cta: 'Back to town' }), dark = () => any(['The tide is over the poles. I measured it. Wet to the elbow.', 'Not yet. I would tell you if it was yet.', 'Gil is not ready. He is sitting on his suitcase with his eyes shut.']), step = () => me().met ? {} : { face: 'who', item: 'it_pier1', get: ['Somebody new', 'Light to build with'] }, mood = () => undefined;

  // ---------- živá dedina: polárna žiara, svetlušky, dym, blikanie v okne a tí, čo sa vrátili ----------
  const WIN = [.5745, .1624], TOWN = [.2915, .1082], AT = [[.405, .800], [.565, .690], [.425, .585]];
  function draw(X, top, w, h, al, cut) {
    if (al < .02) return; const R = G.R, A = G.A, t = G.time, at = (u, y) => [X + (u - .5) * w, top + y * h]; R.mode('sprite', G.T.fx);
    for (let i = 0; i < 26; i++) { const u = i / 25, y = .050 + .022 * Math.sin(u * 7 + t * .16) + .010 * Math.sin(u * 17 - t * .3), [x, Y] = at(u, y); if (Math.abs(u - .575) < .085) continue; const k = al * (.10 + .08 * Math.sin(u * 23 + t * .7) + .06 * Math.sin(u * 9 - t * .45)), H_ = h * (.050 + .016 * Math.sin(u * 13 + t * .5)); if (k > .01) { spr(A.glow, x, Y, w * .05, H_, .06 * Math.sin(u * 5 + t * .2), [.25 * k, 1.5 * k, 1.0 * k], 1, 0, 0, 1); spr(A.glow, x, Y - H_ * .55, w * .045, H_ * .8, 0, [.7 * k, .35 * k, 1.3 * k], .8, 0, 0, 1); } }
    if (H.pier.beams) { const [x, y] = at(...TOWN); if (y < cut) H.pier.beams(x, y, w * .30, al * .55, t * .5, .20); }
    R.mode('sprite', G.T.fx); { const [x, y] = at(...WIN), on = blink(t), f = al * (on ? 1 : .22); if (y < cut && !L().isDone('f6')) { spr(A.glow, x, y, 210, 200, 0, [1.0 * f, .78 * f, .40 * f], 1, 0, 0, 1); spr(A.glow, x, y, 70, 70, 0, [1.8 * f, 1.5 * f, .9 * f], 1, 0, 0, 1); if (on) spr(A.flare, x, y, 150, 150, 0, [1.1 * f, .9 * f, .5 * f], .9, 0, 0, 1); } }
    for (let i = 0; i < 22; i++) { const u = .06 + .88 * ((i * .618) % 1), y = .22 + .62 * ((i * .381) % 1), [x, Y] = at(u + .012 * Math.sin(t * .5 + i * 2.1), y + .006 * Math.sin(t * .7 + i)), f = al * Math.max(0, Math.sin(t * 1.1 + i * 2.7)) ** 2; if (Y < cut - 60 && f > .03) { spr(A.glow, x, Y, 24, 24, 0, [.7 * f, 1.2 * f, .35 * f], 1, 0, 0, 1); spr(A.dot, x, Y, 5, 5, 0, [1.9 * f, 2.4 * f, .9 * f], 1, 0, 0, 1); } }
    if (G.T.walk && sc.lane > .5) window.FAR.street.levels.slice(0, 3).forEach((l, i) => { if (!L().isDone(l.id) || L().ln.extra === i) return; const [x, y] = at(...AT[i]), z = h / 2360 * .92; if (y > cut - 40) return; R.mode('sprite', G.T.fx); spr(A.shadow, x, y + 50 * z, 52 * z, 14 * z, 0, [1, 1, 1], .7 * al); G.bridge.person(i, x, y - Math.abs(Math.sin(t * 1.4 + i * 2)) * 4 * z, z, al, Math.sin(t * 2 + i) * .02, 0); });
  }
  function tapFolk(px, py) { const g = L().geo(); for (const [i, l] of window.FAR.street.levels.slice(0, 3).entries()) { if (!L().isDone(l.id)) continue; const x = (AT[i][0] - .5) * g.w, y = g.top + AT[i][1] * g.h; if (Math.hypot(px - x, py - y) < 64 * g.k + 14) { Sound.bell(4 + i * 2, 0, .12); H.F.bubble(['pip', 'edgar', 'nana'][i], any(CHAT[i]()), x, y - 80 * g.k); return true; } } return false; }
  const CHAT = [() => ['My boots are too small now. I am keeping them.', 'Truly watered my cactus. Every day. It was plastic.', 'Your town smells of bread. Here it smells of outside.'], () => me().c ? ['I wrote to Ines. Four pages. I crossed out three.', 'The cup is on the shelf. I drink from the other one.'] : ['She was fine the longest. I think about that part.', 'I bought two cups. You never know who walks past.'], () => ['Sit. No? Then stand and eat.', 'Your baker is good. Do not tell her I said good.', 'Truly eats like a bird. A large, honest bird.']];
  return { town, open, waiting, shut, street, seat, now, load, voice, speak, tapped, depart, news, intro, beats, card, dark, step, mood, draw, tapFolk, get cast() { return cast; }, get v() { return v; }, grand: async () => {} };
};
