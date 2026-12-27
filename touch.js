'use strict';
// Dotyk: Fibs má uši, okuliare, oči, nos, líca, šál, labky, bruško aj chvost. Každé miesto sa pohne po svojom a ona na to niečo povie.
// Dá sa hladkať, šteklíť, ťahať za chvost, držať za labku aj za nos. Kto ju ťuká príliš, tomu to vráti. Truly na jej mieste reaguje inak: nevie klamať.
window.makeTouch = (G, H) => {
  const { rnd, any, clamp, lerp, E, TAU, A, P, st, sc, fox, fibs, wait, tween, shock, shake, word, pose, say, spr } = G, L = () => G.L;
  const S = () => H.S, me = () => (S().poke ||= {}), cast = () => !!H.far?.cast, level = () => sc.map < .5, lane = () => sc.lane > .5, town = () => sc.map > .5 && sc.lane < .5, today = () => { const d = new Date(); return d.getFullYear() * 1e4 + d.getMonth() * 100 + d.getDate(); };
  const talk = (t, d = 2.4, note = '') => { if (!t) return; said = G.gt; return cast() ? H.far.speak(t, d) : say(t, d, note); }, long = t => 1.6 + String(t).length * .045, buzz = p => Feel.buzz(p), quiet = () => st.tut || (level() ? st.busy || st.over || G.saying || fibs.ask : lane() && H.lane.ln.busy); /* kým niekto dohovára, Fibs sa len pohne */

  // ---------- kde je čo: stred a polomery v jej obrázku (0 až 1) ----------
  const Z = [['earL', .31, .185, .085, .085], ['earR', .63, .185, .085, .085], ['gog', .465, .262, .125, .046], ['brow', .465, .335, .15, .030], ['eyeL', .372, .415, .075, .058], ['eyeR', .560, .415, .075, .058], ['nose', .467, .460, .050, .036], ['chin', .467, .518, .085, .034], ['cheekL', .272, .480, .065, .070], ['cheekR', .660, .480, .065, .070], ['scarf', .470, .612, .185, .050], ['scarf', .365, .705, .050, .060], ['pawL', .350, .795, .070, .060], ['pawR', .590, .795, .070, .060], ['belly', .475, .760, .105, .130], ['tail', .800, .620, .125, .240]];
  const ZT = Z.map(q => q[0] === 'gog' ? ['gog', .665, .262, .095, .045] : q[0] === 'brow' ? ['brow', .455, .305, .13, .050] : q); // Truly má namiesto okuliarov ceruzku za uchom
  const KIND = { earL: 'ear', earR: 'ear', eyeL: 'eye', eyeR: 'eye', cheekL: 'cheek', cheekR: 'cheek', pawL: 'paw', pawR: 'paw' }, kind = z => KIND[z] || z, HEAD = { ear: 1, gog: 1, brow: 1, eye: 1, nose: 1, chin: 1, cheek: 1 }, PAW = [.745, .56];
  const NEAR = .46, an = { u: .34, v: .82, x: 0, y: 0, k: NEAR, wall: null }, lean = d => { if (d > 0) { an.x += (.5 - an.u) * 2 * 191 * an.k * d; an.y += (1.64 - 2 * an.v) * 226 * an.k * d; near += d; } else if (near > 0) { const n = Math.max(0, near + d), k = n / near; an.x *= k; an.y *= k; near = n; } }; // nakloní sa k prstu tak, aby miesto, ktorého sa hráč dotkol, ostalo pod ním
  const aside = () => an.wall === null ? 0 : near * Math.min(0, an.wall - .72 * 191 * L().fs * (1 + an.k * near) - L().fx - (26 + an.x) * L().fs); // naležato stojí vedľa nej karta: líška sa posunie tak, aby bolo vidno aj labku
  function room() { if (near > .05) return; an.k = NEAR; an.wall = null; if (!G.WIDE || level() || sc.card < .5) return; const b = document.getElementById(lane() ? 'lnext' : 'next')?.getBoundingClientRect(); if (!(b?.width > 60) || b.left < 60) return; an.wall = (b.left - 7) / G.S - G.W / 2; an.k = clamp((an.wall + G.W / 2 - 14) / (1.32 * 191 * L().fs) - 1, 0, NEAR); }
  const geo = () => { const l = L(), hh = 226 * l.fs * (1 + an.k * near), hw = hh * 620 / 734; return { hh, hw, x: l.fx + (26 + an.x) * l.fs + aside() + (fox.px || 0), y: l.fy + an.y * l.fs + hh * .36 - hh * (1 + fox.sq * .09) + fox.hop + (fox.duck || 0) * 470 * l.fs - (sc.map > .5 ? l.lift * sc.card : 0) }; };
  const uv = p => { const g = geo(); return [(p.x - g.x) / (2 * g.hw) + .5, (p.y - g.y) / (2 * g.hh) + .5]; }, xy = (u, v) => { const g = geo(); return [g.x + (u - .5) * 2 * g.hw, g.y + (v - .5) * 2 * g.hh]; }, shout = (t, n) => { const g = geo(), k = G.WIDE ? .72 : .62; word(t, g.y - g.hh * (G.WIDE && !level() ? 1.2 : .26), k, n, { free: 1 }); const w = G.words.at(-1); if (w) w.x = G.WIDE ? g.x + (level() ? 520 : 780) : 170; };
  function zone(p) {
    const [u, v] = uv(p); if (out) return Math.abs(u - .47) < .32 && v > .02 && v < .34 ? 'out' : ''; if (five && Math.hypot((u - PAW[0]) / .13, (v - PAW[1]) / .11) < 1.3) return 'five';
    let z = '', d = 2.3; for (const [n, a, b, r, s] of cast() ? ZT : Z) { const q = Math.hypot((u - a) / r, (v - b) / s); if (q < d) { d = q; z = n; } } return z;
  }
  const board = p => level() && Math.abs(p.x) < G.C * 3.5 + 24 && p.y < L().by + G.C * 3.5 + 24;
  const can = () => sc.fox > .5 && !(sc.near > .05) && !(sc.eyes > .01) && !(sc.bak > .01) && !G.world_?.table?.seat && !(G.tells?.lean > .05) && !(cast() && H.far.v.gone) && !H.post.guest && !H.dare.guest && (level() ? sc.board > .99 && !fibs.ask : lane() ? H.lane.on && !H.m.sheet : H.m.on && !H.m.sheet);

  // ---------- zvuky ----------
  const T_ = (...a) => Sound.tone(...a), N_ = (...a) => Sound.noise(...a), snd = {
    flick() { N_(0, .05, .16, 2600, 900, { q: 1.2, pan: -.3 }); T_(620, 0, .06, .09, { to: 340, pan: -.3 }); },
    squeak() { T_(880, 0, .06, .16, { to: 1380, type: 'triangle', wet: .2, pan: -.3 }); T_(1380, .06, .10, .12, { to: 760, type: 'triangle', wet: .2, pan: -.3 }); },
    boing() { T_(330, 0, .10, .18, { to: 660, type: 'triangle', pan: -.3 }); T_(660, .09, .26, .10, { to: 350, type: 'triangle', pan: -.3 }); },
    ah() { N_(0, .34, .12, 500, 1900, { q: 1.6, att: .22, pan: -.3 }); T_(380, 0, .32, .06, { to: 580, att: .2, type: 'triangle', pan: -.3 }); },
    choo() { N_(0, .17, .60, 3800, 700, { q: .7, wet: .4, pan: -.2 }); T_(620, 0, .17, .20, { to: 320, type: 'triangle', wet: .3 }); T_(1900, .02, .06, .05, { to: 900 }); },
    clap() { N_(0, .06, .70, 2400, 900, { q: .6, wet: .5 }); T_(640, 0, .07, .20, { to: 330, wet: .3 }); },
    laugh() { [0, .11, .22, .33].forEach((t, i) => T_(760 - i * 50, t, .08, .10, { to: 980 - i * 60, type: 'triangle', wet: .25, pan: -.3 })); },
    purr(k) { N_(0, .075, .10 * k, 560, 320, { q: 1.6, pan: -.3 }); T_(330, 0, .06, .030 * k, { to: 300, type: 'triangle', lp: 900, pan: -.3 }); },
    tock() { T_(460, 0, .10, .42, { to: 330, type: 'triangle', wet: .3 }); N_(0, .05, .45, 1500, 600, { q: .8 }); Sound.clink(.6, 0); },
    beep() { T_(980, 0, .42, .16, { wet: .1, pan: -.3 }); }, wipe() { T_(1500 + rnd(300), 0, .08, .04, { to: 1900 + rnd(300) }); }
  };

  // ---------- čo na to povie: prvý raz po poradí, potom na preskáčku; 0 = kýchne ----------
  const met = () => S().fa?.met || S().fa?.e, wears = () => H.look?.scarf > 0;
  const FIB = {
    ear: ['That ear is for listening. Not for that.', 'It folds. It unfolds. I am very well made.', 'One of them hears lies. I am not telling you which.', 'It is not a handle.', 'I heard that. Obviously.', 'Do the other one. No. I did not say that.'],
    gog: ['Who turned everything blue?', 'My grandmother flew in these.', 'I won them at cards.', 'They came with the head.', 'Fingerprint. Right in the middle. Now you are everywhere.', 'I can see tomorrow with these. It is blurry. There is bread.'],
    nose: ['Boop yourself.', 'Do not do that. It is loaded.', 0, 'It is wet because it is healthy. Or because of you.', 'This nose found nine buns today. Nobody is missing them yet.'],
    eye: ['Ow. I was using that one.', 'Eyes are for looking. Fingers are for buns.', 'The other one saw that.', 'Now there are two of you. That is one too many.'],
    cheek: ['Do I have jam on it? That is not jam.', 'Fluffy. I know. There is a waiting list.', 'Squish it and I tell Mabel. She does it too.', 'You missed a crumb. I keep it there for later.'],
    chin: ['A bit to the left. I mean, how dare you.', 'This mouth has said things. Some of them were true.', 'Careful. It talks.'],
    brow: ['There is a thought in there. You scared it.', 'Knock knock. Nobody. They are all at lunch.', 'That is where I keep the plans.'],
    scarf: ['Hands off the scarf.', 'It is mine. I found it. On my neck.', 'I am not cold. I just like it up here.', () => met() ? 'There were two in the packet. You know where the other one is.' : 'Do not ask where the other one is. There is no other one.', () => wears() ? 'This is the new one. The old one is resting.' : 'It smells of the ferry. I like the ferry.'],
    belly: ['Not the belly! NOT the...', 'Stop. Do not stop. Stop.', 'I am not ticklish. That was a cough.', 'You will pay for this. In buns.'], mercy: ['MERCY! I will tell you everything! I will tell you nothing!', 'Enough! I have ribs in there!'],
    tail: ['That is not a toy. That is a colleague.', 'It wags by itself. I had nothing to do with it.', 'It tells the truth. I have asked it to stop.', 'You pull it, it pulls back.'], pull: ['Let go. Let go. Let go.', 'It is attached! To ME!', 'That is as long as I get!'], choke: ['You are strangling the fox.', 'It is attached to me. I am attached to it.'],
    five: ['Up high!', 'Again! Higher!', 'Paw. Now. Before I change my mind.'], clap: ['We are so good at this.', 'My paw is tingling. That is how you know.', 'They heard that one in the harbour.'], miss: ['Too slow!', 'Oh, you wanted THAT paw?'], hung: ['You left me hanging. In front of the whole town.', 'My arm is asleep now. The rest of me is hurt.'],
    pet: ['What are you doing. Keep doing it.', 'I am allowing this.', 'Nobody needs to know about this.', 'It is a medical thing. My head needs it.', 'Behind the ear. No. Yes. There.'], purr: ['I am not purring. That is the harbour.', 'That sound? The bench. It is an old bench.', 'Foxes do not purr. Write that down.'],
    sleep: ['Stay a bit. Zzz.', 'I counted the lamps. One is you. Zzz.', 'I did keep your seat warm. Zzz.', 'Nobody pets a liar. Zzz. You do.'], short: ['That was all?', 'Did your hand run out?'], long: ['Who said stop?', 'I was done anyway. I was not.', 'Fine. Go. My head and I will manage.'], woke: ['I was resting my eyes. Both of them. And the rest.', 'I was not asleep. I was thinking downwards.'], ruff: ['My HAIR! That took all morning.', 'Now I look like Moss.'],
    hand: ['You are holding my paw.', 'Is this a thing now? Fine. It is a thing.'], hand2: ['I am not letting go first. Those are the rules.'], hand3: ['You let go first. I win. ...Give it back.', 'It is cold now. The paw. Only the paw.'], breath: ['Mmf.'], breath2: ['An HOUR. That was a whole hour.', 'New record. Tell somebody.'],
    huff: ['Do I poke YOU?', 'I am a fox. Not a doorbell.', 'One more. Go on. See what happens.'], mine: ['My turn.', 'Hold still. I want to try something.'], took: ['Now you know what it is like.', 'You are softer than you look.', 'Fair is fair.'], wiped: ['That was my signature.', 'Good. No evidence.', 'You wiped it off. It was art.'],
    out: ['Fibs is out. Leave a message after the beep.', 'Nobody lives here. Nobody at all. Beep.'], box: ['BEEP.', 'The message box is full. Of buns.', 'Nobody is here. The ears are for decoration.'], back: ['I am back. What did I miss? You. Again.', 'Oh good, you waited. I was in the harbour. It is wet there.']
  };
  const TRU = {
    ear: ['That is my ear. It is cold. You are warm.', 'It hears forty metres. I measured.', 'Nobody has touched that one since the ferry stopped.', 'You may do the other one as well. They talk.'],
    gog: ['I can do this for eleven minutes.', 'It was longer once. I write a lot.', 'It stays there when I sleep. I checked. By sleeping.'], nose: ['I did not like that. Hic. ...I liked it.', 'It is wet. That is normal.', 0, 'It works. It smells you, and soup.'],
    eye: ['That hurt a little. It is fine now.', 'I have two. Please do not use them both up.'], cheek: ['That is fur. Under it there is a face.', 'I am blushing. You cannot see it. So I am telling you.'],
    chin: ['I would like you to go on. I will say when to stop.', 'There is soup on it. It was good soup.'], brow: ['I was thinking about boats. Now I am thinking about you.', 'That is my head. I use it every day.'],
    scarf: ['There were two in the packet. She has the other one.', 'It keeps the neck warm. That is all it does. It is enough.'], belly: ['I am ticklish. I am telling you so that you can decide.', 'Yes. That is exactly what I meant.'], mercy: ['I would like to breathe now. Please.'],
    tail: ['It moves when I am happy. I cannot help it.', 'It is moving now. You can draw your own conclusions.'], pull: ['That is as far as it goes. It goes back now.'], choke: ['I need the neck. For the head.'],
    five: ['Up high. Is that right? She never told me how it ends.', 'Up high. I know how it ends now.'], clap: ['Oh. That is how it ends.', 'That was a good one. I would say so if it was not.'], hung: ['It is still up. I can wait. I am good at it.'],
    pet: ['Four years. Please go on.', 'I am happy. This is what it looks like.', 'This is better than the bench. The bench was also good.'], purr: ['That sound is me. I am not ashamed of it.'], sleep: ['I am going to fall asleep now. Zzz.'], ruff: ['That is untidy now. I do not mind.'],
    hand: ['You are holding my paw. I noticed.', 'It fits. I did not know that it would.'], hand2: ['I am not going to let go first. I have never done this.'], hand3: ['That was a good minute.', 'It is still warm. I will tell you when it stops.'], breath: ['Mmf.'], breath2: ['I needed that nose. For the air.'],
    huff: ['I would like you to stop now. Please.', 'I am not angry. Hic. ...I am a little angry.'], sorry: ['Thank you. That was kind.']
  };
  const book = () => cast() ? TRU : FIB, last = {}, seen = () => cast() ? (me().tz ||= {}) : (me().z ||= {});
  function pick(k) { const l = book()[k]; if (!l) return ''; const s = seen(), n = s[k] || 0; s[k] = n + 1; let i = n; if (n >= l.length) { const c = l.map((_, j) => j).filter(j => (l[j] || Math.random() < .3) && j !== last[k]); i = any(c.length ? c : [0]); } last[k] = i; const t = l[i]; return typeof t === 'function' ? t() : t; }

  // ---------- čo o nej hráč na dotyk zistil: jedenásť miest a osem vecí, ktoré sa nedajú vyťukať naslepo ----------
  const SPOT = { ear: ['Ears', .655, .185], gog: ['Goggles', .385, .245], brow: ['Head', .47, .335], eye: ['Eyes', .595, .405], nose: ['Nose', .485, .455], cheek: ['Cheeks', .262, .475], chin: ['Chin', .43, .545], scarf: ['Scarf', .335, .655], paw: ['Paws', .345, .805], belly: ['Belly', .485, .775], tail: ['Tail', .80, .60] };
  const TRICK = { pet: 'Stroke her head and she purrs. She says it is the harbour.', sleep: 'Do not stop, and she falls asleep.', sneeze: 'The third boop is the dangerous one.', five: 'She knows how a high five ends.', hand: 'Hold her paw. She will not let go first.', breath: 'Hold her nose. An hour is about three seconds.', back: 'Poke her too much and she pokes you.', out: 'Sometimes she is out. Her ears are not.' };
  const count = o => Object.keys(o).filter(k => me().k?.[k]).length, known = k => { if (cast()) return 0; const s = me().k ||= {}; s[k] = (s[k] || 0) + 1; return s[k] === 1 ? SPOT[k] ? `${SPOT[k][0]}. ${count(SPOT)} of ${Object.keys(SPOT).length} ticklish spots.` : 'That goes in the book.' : 0; };

  // ---------- stav ----------
  let g = null, near = 0, idle = 99, heat = 0, huff = 0, five = 0, hum = 0, ha = 0, zz = 0, out = 0, lock = 0, adv = -9, run_ = 0, tale = 0, palm = null, said = -9, at0 = 0, cross = 0; const prints = [], busy = () => G.time < lock;
  const warm = () => { G.loadT('fox2', 'fox2.webp'); if (cast()) G.loadT('truly2', 'truly2.webp'); };
  const glitter = (z, n = 14) => { const q = Z.find(q => q[0] === z) || Z[6], [x, y] = xy(q[1], q[2]); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(80, 330); P(i % 4 ? 'dot' : 'flare', x, y, Math.cos(a) * v, Math.sin(a) * v - 40, rnd(.4, .9), i % 4 ? rnd(4, 8) : rnd(14, 26), [2.5, 1.7, .6], { drag: 2.6, g: 200, tw: 1 }); } [7, 9].forEach((k, i) => Sound.bell(k, i * .07, .07, -.3)); };

  // ---------- prst dole: telo sa pohne hneď, slová prídu až po pustení ----------
  function down(p) {
    if (!level() && prints.length) { const q = prints.find(q => q.a > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 150); if (q) { g = { k: 'print', z: 'print', t: 0, lx: p.x, ly: p.y }; return true; } }
    if (!can() || board(p) || town() && H.paper.at(p.x, p.y)) return false; const z = zone(p); if (!z) return false; idle = 0; if (busy()) return true; warm(); room(); { const [u, v] = uv(p); an.u = clamp(u, .2, .85); an.v = clamp(v, .1, .82); } g = { z, k: kind(z), x: p.x, y: p.y, lx: p.x, ly: p.y, t: 0, len: 0, v: 0, step: 0, pt: 0, busy: st.busy }; press(z); return true;
  }
  function press(z) {
    const k = kind(z), q = (cast() ? ZT : Z).find(q => q[0] === z); fox.sv += 2.6; if (q) { fox.hvx += (.47 - q[1]) * .35; fox.hvy += (.46 - q[2]) * .20; G.light(...xy(q[1], q[2]), 130, [.9, .7, .5], .25); }
    if (k === 'ear') { snd.flick(); fox.gL = z === 'earL' ? .085 : 0; fox.gR = z === 'earR' ? -.085 : 0; } else if (k === 'nose') { snd.squeak(); fox.sv += 4; } else if (k === 'gog') Sound.clink(.8, -.3); else if (k === 'tail') { N_(0, .09, .09, 900, 1700, { q: 1, pan: -.3 }); fox.tv += .5; } else { if (k !== 'out' && k !== 'five') N_(0, .05, .09, 900, 500, { q: 1, pan: -.3 }); Sound.tick(-.3); } buzz(6);
  }
  function move(p) {
    const o = g; if (!o) return; const d = Math.hypot(p.x - o.lx, p.y - o.ly); idle = 0; o.lx = p.x; o.ly = p.y; if (o.k === 'print') return; const w = geo(), dx = p.x - o.x, dy = p.y - o.y, k = L().fs; o.len += d; o.v = lerp(o.v, d, .5);
    if (o.k === 'tail') { fox.gT = clamp(dx / (2 * w.hw) * .5, -.04, .045); fox.gS = clamp(dx * .6, -70 * k, 120 * k); fox.gA = clamp(dx * .0012, -.10, .12); if (Math.abs(dx) > 40 * k) pose('l_r', .4); if (!o.tug && Math.abs(dx) > 60 * k) { o.tug = 1; snd.flick(); if (!quiet()) talk(pick('pull'), 2.2); } return; } /* za chvost sa dá odtiahnuť celá líška; po pustení odskočí späť */
    if (o.k === 'scarf') { fox.gX = clamp(dx / (2 * w.hw) * .5, -.032, .032); fox.gY = clamp(dy / (2 * w.hh) * .5, -.02, .04); if (!o.tug && Math.hypot(dx, dy) > 95 * k) { o.tug = 1; snd.flick(); if (!quiet()) talk(pick('choke'), 2.2); } return; }
    if (o.k === 'belly' || o.k === 'paw' && !o.held) { if (o.len > 150 * k && !o.tick) { o.tick = 1; o.held = 'belly'; o.t0 = o.t; tickle(); } return; }
    if (o.k === 'ear' && !o.pet) { const q = clamp(dx / (2 * w.hw) * 1.3, -.11, .11); if (o.z === 'earL') fox.gL = q || .085; else fox.gR = q || -.085; }
    if (HEAD[o.k] && o.len > 95 * k && o.held !== 'nose') o.pet = 1;
  }
  const loose = () => { const far = Math.abs(fox.gS || 0) > 24 || Math.hypot(fox.gX || 0, fox.gY || 0) > .024; fox.gL = fox.gR = fox.gT = fox.gX = fox.gY = fox.gA = fox.gS = 0; return far; };
  function up(own, cancel) {
    const o = g; if (!o) return; g = null; idle = 0; if (o.k === 'print') return; if (loose()) { snd.boing(); fox.wag = 1; } if (cancel) return; if (o.pet || o.held === 'pet') return stop(o); if (o.held) return free(o); if (o.tug) { react(o.k, o.z); known(o.k); return void H.save(); }
    if (level()) return inLevel(o); poke(o.z);
  }

  // ---------- v leveli je prvé ťuknutie vždy rada; kto ťuká ďalej, sa s ňou hrá ----------
  function inLevel(o) {
    if (st.tut) { if (!st.busy) { react(o.k, o.z); talk(any(['Hands off the scarf.', 'Later. Busy being charming.', 'That tickles. Stop. Or don\'t.']), 2); } return; }
    if (o.busy || st.busy || st.over) { fox.tw = Math.max(fox.tw, .5); return; } if (o.z === 'five') return poke(o.z); G.rest(); if (G.gt - adv > 5 || run_ > 2) { adv = G.gt; run_ = 0; return G.advise(); } run_++; adv = G.gt; poke(o.z);
  }

  // ---------- pohyb a výraz podľa miesta ----------
  function react(k, z) {
    if (k === 'ear') { pose(z === 'earL' ? 'l_ul' : 'l_ur', 1.6); fox[z === 'earL' ? 'evL' : 'evR'] += z === 'earL' ? 3.2 : -3.2; fox.hvr += z === 'earL' ? .5 : -.5; }
    else if (k === 'gog') { pose('gog', 2.6); fox.hvy += .35; fox.evL += 1; fox.evR -= 1; }
    else if (k === 'nose') { pose('boop', 1.7); fox.hvy -= .3; }
    else if (k === 'eye') { pose('wink', 1.6); fox.hvx += z === 'eyeL' ? .3 : -.3; fox.tw = Math.max(fox.tw, .5); }
    else if (k === 'cheek' || k === 'chin' || k === 'brow') { pose(k === 'chin' ? 'bliss' : k === 'brow' ? 'stare' : 'kind', 1.7); fox.hvr += z === 'cheekL' ? .7 : z === 'cheekR' ? -.7 : 0; fox.wag = 1; }
    else if (k === 'scarf') { pose('scarf', 2.4); N_(0, .16, .12, 1400, 700, { q: .8, pan: -.3 }); }
    else if (k === 'belly') { pose('laugh', 1.6); fox.tw = .9; fox.hv = Math.min(fox.hv, -240); snd.laugh(); }
    else if (k === 'tail') { pose('tail', 2.4); fox.tv += 1; }
  }
  function poke(z) {
    const k = kind(z), s = me(); if (z === 'five') return clap(); if (z === 'out') return message(); s.n = (s.n || 0) + 1; if (s.n === 60 && !cast()) H.F.echo('barn', 'You have poked the fox sixty times. I keep a second slate for that.', 8); if (!level() && quiet()) return react(k, z); heat += .17; if (heat > 1.05) { if (!level()) return enough(); heat = .5; }
    if (k === 'paw') { const note = known('paw'); if (note) glitter(z); H.save(); return offer('', note); } five = 0; const note = known(k); if (note) glitter(z); react(k, z); if (G.gt - said < 1.2 && !note) return; /* kto ťuká rýchlo, vidí pohyb; vetu nechá doznieť */
    if (k === 'ear' && !cast()) { const w = guess(z); if (w) { talk(w, 2); return H.save(); } } const n = seen()[k] || 0; if (!note && !level() && !tale && Math.random() < (n < 2 ? .15 : n < book()[k].length ? .34 : .6)) { tale = 1; said = G.gt; H.save(); return void (cast() ? H.far.tapped() : H.tapFox(1)); } tale = 0;
    const t = pick(k); if (t === 0) return sneeze(); talk(t, long(t), note || ''); H.save();
  }
  // chváli sa, že jedno ucho má väčšie: kto po tej vete ťukne na ucho, vždy háda zle
  let ears = ''; const guess = z => { if (G.gt - (H.F.toldAt?.(8) ?? -99) > 14) return ears = ''; const t = !ears ? 'Wrong.' : ears === z ? 'Still wrong.' : 'Also wrong.'; ears = z; return t; };
  function tickle() { const note = known('belly'); if (note) glitter('belly'); react('belly'); ha = .5; if (!quiet()) talk(pick('belly'), 2.2, note || ''); H.save(); }

  // ---------- kýchnutie ----------
  async function sneeze() {
    const t = cast(); lock = G.time + 5; try { if (t) { talk('I will sneeze in three seconds.', 2.6); pose('stare', 1.7); await wait(1.7); } pose('ah', 1.6); snd.ah(); if (!t) talk('Ah... ah...', 1.6); await wait(.55); snd.ah(); fox.sv += 5; await wait(.75); pose('achoo', 1.1); snd.choo(); fox.sv -= 14; fox.hvy += .9; fox.evL += 4; fox.evR -= 4; fox.tw = 1; shake(9); buzz(30); shout('ACHOO!', 3); G.clearHint();
      const [x, y] = xy(.47, .47); shock(x + 90, y - 40, 13, 1100); for (let i = 0; i < 26; i++) { const a = -.55 + rnd(-.55, .55), v = rnd(260, 1050); P(i % 4 ? 'dot' : 'glow', x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.4, 1), i % 4 ? rnd(4, 9) : rnd(20, 40), [1.2, 1.8, 2.2], { drag: 2.6, g: 180 }); } if (level()) for (const m of G.marbles) if (!m.dead) { m.ovx += rnd(120, 380); m.ovy -= rnd(40, 200); m.tvx += rnd(2, 6); }
      const note = known('sneeze'); await wait(.95); pose(t ? 'kind' : 'pout', 2); talk(t ? 'Three. I said three.' : any(['Bless me. Nobody else will.', 'I told you it was loaded.']), 2.6, note || ''); } finally { lock = 0; } H.save();
  }

  // ---------- pľasni si ----------
  function offer(t, note) { room(); an.u = .34; an.v = .82; five = { t: 0 }; warm(); pose('paw', 4.4); fox.sv += 5; Sound.lift(); talk(t || pick('five'), 3.4, note || ''); }
  function hung() { five = 0; if (!can() || quiet()) return; pose(cast() ? 'kind' : 'pout', 2.2); talk(pick('hung'), 2.8); const s = me(); s.hu = (s.hu || 0) + 1; H.save(); }
  async function clap() {
    const s = me(), slow = !cast() && (s.f || 0) > 0 && Math.random() < .28; five = 0; s.f = (s.f || 0) + 1; s.hu = 0; if (slow) { pose('wink', 2.2); Sound.swap(); fox.hvx += .6; talk(pick('miss'), 2.2); return H.save(); }
    const [x, y] = xy(...PAW); snd.clap(); buzz(30); shake(6); shock(x, y, 15, 900); fox.sv -= 9; fox.hv = -420; pose('happy', 1.9); P('ring', x, y, 0, 0, .45, 60, [2.6, 1.9, .8], { grow: 2.2 }); P('flare', x, y, 0, 0, .5, 210, [2.8, 2.0, .8], { grow: .5 }); for (let i = 0; i < 22; i++) { const a = rnd(TAU), v = rnd(140, 620); P(i % 3 ? 'dot' : 'flare', x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.4, 1), i % 3 ? rnd(4, 9) : rnd(16, 30), any([[2.6, 1.7, .5], [2.2, .7, 1], [.6, 1.7, 2.4]]), { drag: 2.4, g: 260, tw: 1 }); }
    Sound.star(1); shout('HIGH FIVE!', 5); const note = known('five'); if (note) H.F.echo('barn', 'I heard a clap at the quay. I wrote down the time.', 6); H.save(); heat = Math.max(0, heat - .4); await wait(.9); if (!g && !H.m.sheet) talk(pick('clap'), 2.6, note || '');
  }

  // ---------- hladkanie: privrie oči, nakláňa sa za prstom, vrní, a kto vydrží, tomu pri tom zaspí ----------
  function stroke(dt) {
    const o = g; if (!o || !(o.pet || o.held === 'pet')) return; if (o.v > 1.2) o.mv = o.t; o.v *= Math.exp(-dt * 6); const [u, v] = uv({ x: o.lx, y: o.ly }); if (u < .12 || u > .84 || v < .02 || v > .60 || o.held !== 'pet' && o.t - (o.mv || 0) > 2.5) { fox.gL = fox.gR = 0; return; }
    o.pt += dt; heat = Math.max(0, heat - dt * .5); pose('bliss', .35); fox.gA = clamp((u - .47) * .9, -.17, .17); fox.gX = clamp((u - .47) * .10, -.022, .022); fox.gY = clamp((v - .36) * .05, -.008, .02); fox.gL = v < .27 && u < .42 ? .08 : 0; fox.gR = v < .27 && u > .52 ? -.08 : 0; fox.wag = Math.max(fox.wag, .45); G.idle = 0;
    if ((hum -= dt) < 0) { hum = .088; snd.purr(clamp(o.pt)); } if (Math.random() < dt * 9) P('dot', o.lx + rnd(-46, 46), o.ly + rnd(-20, 20), rnd(-14, 14), rnd(-70, -30), rnd(.8, 1.5), rnd(4, 7), [2.2, 1.5, .7], { tw: 1 });
    const t = o.pt, n = o.step; if (st.tut) return; if (n < 1 && t > .9) { o.step = 1; const note = known('pet'); if (!quiet()) talk(pick('pet'), 2.6, note || ''); } else if (n === 1 && t > 4.6) { o.step = 2; if (!quiet()) talk(pick('purr'), 2.8); H.save(); } else if (n === 2 && t > 9.5) { o.step = 3; zz = 1; const note = known('sleep'); if (!quiet()) talk(pick('sleep'), 3, note || ''); H.save(); }
  }
  function stop(o) {
    const s = me(), d = o.pt; if (zz) { zz = 0; Sound.inhale(.3); pose('wow', 1.2); fox.sv += 6; } if (d < .45) { fox.tw = Math.max(fox.tw, .6); fox.evL += 2; fox.evR -= 2; pose('boop', 1.5); if (!quiet()) talk(pick('ruff'), 2.4); return H.save(); }
    s.p = (s.p || 0) + 1; s.s = Math.round((s.s || 0) + d); s.sulk = 0; if (d > 1.2 && s.d !== today()) { s.d = today(); if (!cast()) s.gift = 1; } if (!cast() && d > 1.2) { if (s.p < 3 && !s.e1) { s.e1 = 1; H.F.echo('mabel', 'She let you do the ears? She bit my uncle for less.', 6); } else if (s.p > 3 && !s.e2) { s.e2 = 1; H.F.echo('wren', 'Fibs says NOBODY may touch her head. Then she looked at you.', 8); } }
    H.save(); if (quiet()) return; const sec = Math.max(1, Math.round(d)), t = cast() ? `Thank you. That was ${sec} second${sec === 1 ? '' : 's'}.` : pick(o.step > 2 ? 'woke' : d > 3 ? 'long' : 'short'), k = o.step; wait(.5).then(() => { if (!g && can() && !quiet()) { pose(k > 2 ? 'wink' : 'kind', 2); talk(t, 2.6); } });
  }

  // ---------- podržaný prst: nos, labka, bruško, chvost; kdekoľvek inde na hlave je to hladkanie ----------
  function hold(o) {
    const k = o.k; o.held = k; o.t0 = o.t; if (k === 'nose') { pose('boop', 9); if (!quiet()) talk(pick('breath'), 3); } else if (k === 'paw') { warm(); pose('kind', 9); const note = known('hand'); if (!quiet()) talk(pick('hand'), 3, note || ''); } else if (HEAD[k]) o.held = 'pet'; else if (k === 'belly') { o.tick = 1; tickle(); } else if (k === 'tail') { if (!quiet()) talk(pick('pull'), 2.4); }
  }
  function holding(o, dt) {
    const t = o.t - o.t0; if (o.held === 'nose') { pose('boop', .5); fox.tw = Math.max(fox.tw, Math.min(.85, t * .28)); if (t > 3) { g = null; loose(); puff(); } }
    else if (o.held === 'paw') { fox.wag = Math.max(fox.wag, .5); pose('kind', .5); if (o.step < 1 && t > 2.9) { o.step = 1; if (!quiet()) talk(pick('hand2'), 3); Sound.heart(.5); } }
    else if (o.held === 'belly') { pose('laugh', .4); fox.tw = Math.max(fox.tw, .5); if ((ha -= dt) < 0) { ha = .55; snd.laugh(); fox.hv = Math.min(fox.hv, -160); buzz(6); } if (t > 3.2) { g = null; loose(); pose('wow', 1.4); fox.hv = -420; snd.boing(); if (!quiet()) talk(pick('mercy'), 3); H.save(); } }
  }
  function puff() { pose('wow', 2.2); snd.choo(); fox.sv -= 9; fox.hv = -260; const [x, y] = xy(.47, .5); for (let i = 0; i < 12; i++) P('glow', x, y, rnd(20, 260), rnd(-120, 60), rnd(.4, .8), rnd(20, 44), [.9, .9, 1.1], { drag: 2, a: .5 }); const note = known('breath'); if (!quiet()) talk(pick('breath2'), 2.6, note || ''); H.save(); }
  function free(o) { const t = o.t - o.t0; if (o.held === 'nose') return puff(); if (o.held === 'paw') { const s = me(); s.h = Math.max(s.h || 0, Math.round(o.t)); if (!quiet()) { pose(t > 2.9 ? 'wink' : 'kind', 2.2); if (t > 1.2) talk(pick('hand3'), 3); } } else if (o.held === 'tail') { react('tail'); const note = known('tail'); if (note) glitter('tail'); if (!quiet()) talk(pick('tail'), 2.4, note || ''); } H.save(); }

  // ---------- priveľa ťukania: najprv sa ohradí, potom ťukne ona teba, a nabudúce je „preč“ ----------
  function enough() {
    const s = me(); if (cast()) { heat = .35; pose('pout', 3); talk(pick('huff'), 3); return H.save(); } if (!huff) { huff = 1; heat = .9; pose('pout', 2.6); fox.hvx += .5; talk(pick('huff'), 2.4); s.sulk = 1; return H.save(); }
    huff = 0; heat = 0; return (s.b || 0) <= (s.o || 0) ? back() : leave();
  }
  async function back() { // ťukne na sklo zvnútra: labka narastie až na sklo a ostane po nej odtlačok
    const s = me(); lock = G.time + 6; try { await Promise.all([G.loadT('fxpalm', 'ft_palm.webp'), G.loadT('fxprint', 'ft_print.webp')]); pose('paw', 2.6); fox.sv += 5; talk(pick('mine'), 2); await wait(1.15); if (!G.T.fxpalm || !can()) return; const [x0, y0] = xy(...PAW), y1 = G.H * (G.WIDE ? .42 : .40), x1 = G.WIDE ? rnd(-260, 60) : rnd(-130, 130); palm = { x: x0, y: y0, s: .16, a: 1, r: -.1, end: G.time + 2 }; Sound.throwIt();
      await tween(.30, t => { if (!palm) return; palm.x = lerp(x0, x1, t); palm.y = lerp(y0, y1, t) - Math.sin(t * Math.PI) * 120; palm.s = lerp(.16, 1, t * t); palm.r = lerp(-.3, .06, t); }, t => t); snd.tock(); buzz(45); shake(16); G.cam.zv += .05; if (palm) palm.flat = 1; shock(x1, y1, 14, 1300); await wait(.36); prints.push({ x: x1, y: y1, r: .06, a: 1, t: 0 }); if (prints.length > 3) prints.shift();
      await tween(.26, t => { if (!palm) return; palm.x = lerp(x1, x0, t); palm.y = lerp(y1, y0, t); palm.s = lerp(1, .16, t); palm.a = 1 - t * t; }, E.in); palm = null; pose('wink', 2.8); fox.wag = 1; const note = known('back'); talk(pick('took'), 3, note || ''); if (!s.b) H.F.echo('moss', 'There is a paw print on your window. On the inside. Hm.', 6); s.b = (s.b || 0) + 1; s.sulk = 0; H.save(); } finally { palm = null; lock = 0; }
  }
  function leave() { const s = me(); s.o = (s.o || 0) + 1; s.sulk = 0; Sound.throwIt(); fox.hv = -200; out = { t: 0, n: 0, max: 7 }; const note = known('out'); H.save(); talk(pick('out'), 3.6, note || ''); } // schová sa pod lavicu, trčia len uši a tie robia odkazovač
  function message() { if (!out) return; out.max = Math.min(9, out.t + 3.6); fox.evL += 3; fox.evR -= 3; if (out.n === 0) snd.beep(); else Sound.tick(-.3); talk(FIB.box[Math.min(out.n, 2)], 2.4); if (++out.n > 3) out.max = out.t; }

  // ---------- sama od seba: po výhre nastaví labku, raz za deň hlavu, a kto na ňu ešte nesiahol, toho navnadí ----------
  function hint() { const s = me(); if (!town() || cast() || s.n || s.p || (S().n || 0) < 2 || (s.hint || 0) > 1) return false; s.hint = (s.hint || 0) + 1; H.save(); pose('l_r', 3); say(s.hint > 1 ? 'You still did not touch my ears. Good. Very disappointing.' : 'Whatever you do, do not touch my ears.', 4); return true; }
  function greet() {
    const s = me(), n = S().n || 0, won = s.w !== undefined && n > s.w; s.w = n; if (!town() || cast()) return false; if (hint()) return true;
    if (s.p && s.d !== today() && s.hi !== today()) { s.hi = today(); H.save(); warm(); pose('kind', 5); fox.gA = .10; wait(4).then(() => { if (!g) fox.gA = 0; }); say(any(['New day. The head is open for business.', 'You forgot something. It is between my ears.', 'The left ear asked about you.']), 4.4); return true; }
    if (won && (s.hu || 0) < 2 && n % 3 === 1) { offer(any(['You won! Up high!', 'That was us. Up high!', 'Paw! Before they see us!'])); return true; } return false;
  }
  // v ďalšom leveli vráti, čo dostala: kto ju v ten deň pohladkal, tomu „vypadne z chvosta“ kométa; urazená chvíľu mlčí a povie prečo
  function begin() {
    const s = me(); reset(); prints.length = 0; adv = -9; at0 = G.gt; if (cast() || st.tut) return; wait(2).then(warm); if (s.sulk) { s.sulk = 0; H.save(); fibs.sulk = cross = 1; fibs.cool = Math.max(fibs.cool, 2); }
  }
  const pout = () => { cross = 0; pose('pout', 3); fox.sv += 3; say('I am not talking to you. You know why. The finger.', 3.4); };
  const due = () => me().gift && level() && !cast() && !st.tut && !st.busy && !st.over && st.played > 1 && G.gt - at0 > 4 && !fibs.ask && !G.dragging() && !G.tricks.active && !G.saying && !G.roll && G.lvl.def?.id !== 'dare' && !G.lvl.def?.calm && !G.lvl.def?.rush;
  async function gift() { const s = me(), l = G.marbles.filter(m => !m.dead && m.k < 5 && !m.ice && !(m.cold > .5) && m.r > 0 && m.r < G.N - 1); s.gift = 0; H.save(); if (!l.length) return; st.busy = true; pose('tail', 2.6); say(any(['This fell out of my tail. It is not a thank you.', 'I found this between my ears. After you were there.']), 3.6); await wait(.8); await G.flyComet(any(l), L().fx + 90, L().fy - 40); st.busy = false; G.rest(); G.world_?.run?.save(); }

  // ---------- každý obraz ----------
  function tick(dt) {
    idle += dt; heat = Math.max(0, heat - dt * .11); if (heat < .3) huff = 0; if (cross && G.gt - at0 > 60) cross = 0; if (cross && level() && G.gt - at0 > 3 && !st.busy && !quiet() && !G.tricks.active && !G.dragging()) pout(); else if (due()) gift(); const want = !level() && !cast() && !out && (g && g.k !== 'print' || idle < 3.2 || five) && can() ? 1 : 0; lean((want - near) * (1 - Math.exp(-dt * (want ? 9 : 3.4)))); if (near < .002) near = an.x = an.y = 0;
    if (out) { out.t += dt; const off = out.t > out.max || !can(); fox.duck = clamp((fox.duck || 0) + dt * (off ? -2.2 : 2.2), 0, .47); if (off && fox.duck <= 0) { out = 0; fox.hv = -420; pose('wow', 1.6); if (can()) { Sound.lift(); talk(pick('back'), 3); } } } if (five && (five.t += dt) > 4.2) hung(); if (palm && G.time > palm.end) palm = null;
    if (g && g.k !== 'print') { if (!can()) { g = null; zz = 0; loose(); } else { g.t += dt; if (!g.held && !g.pet && !g.tug && g.len < 34 * L().fs && g.t > .5 && g.z !== 'out' && g.z !== 'five') hold(g); if (g?.held && g.held !== 'pet') holding(g, dt); } } stroke(dt);
    for (let i = prints.length - 1; i >= 0; i--) { const p = prints[i]; p.t += dt; const hot = g?.k === 'print' && Math.hypot(g.lx - p.x, g.ly - p.y) < 170; if (hot) { p.a -= dt * 1.2; p.by = 1; if ((p.s = (p.s || 0) - dt) < 0) { p.s = .16; snd.wipe(); } } if (p.t > 26) p.a -= dt * .35; if (p.a <= 0) { prints.splice(i, 1); if (hot && can()) talk(pick('wiped'), 2.6); } }
  }
  function draw() {
    const R = G.R; if (zz && g) { R.mode('sprite', G.T.fx); const [x, y] = xy(.62, .12); for (let i = 0; i < 3; i++) { const f = (G.time * .30 + i / 3) % 1, q = 15 + f * 22; spr(A.zed, x + f * 90 + Math.sin(f * 7) * 9, y - f * 130, q, q, .15, [1, .96, 1], Math.sin(f * Math.PI) * .95); } }
    if (prints.length && G.T.fxprint && !level()) { R.mode('sprite', G.T.fxprint); for (const p of prints) if (p.a > 0) R.quad(p.x - 5, p.y - 38, 153, 153, p.r, 0, 0, 1, 1, .86, .90, 1, clamp(p.a) * .55, 0, 0, 0, 0); }
    if (palm && G.T.fxpalm) { const o = palm, k = 262 * o.s, w = o.flat ? 1.06 : 1; R.mode('sprite', G.T.fx); spr(A.shadow, o.x + 20 * o.s, o.y + 34 * o.s, k * 1.25, k * 1.25, 0, [1, 1, 1], .55 * o.a * o.s); R.mode('sprite', G.T.fxpalm); R.quad(o.x, o.y + k * .18, k * w, k * 1.2 * w, o.r, 0, 0, 1, 1, 1.02, 1.02, 1.02, o.a, 0, .3, 0, 0); }
  }
  function strip() { // do Notes on Fibs: kde všade je šteklivá, a čo sa pri tom o nej dá zistiť
    const { h, fold } = H.B.ui, k = me().k; if (!k) return []; const n = count(SPOT), N = Object.keys(SPOT).length, t = Object.keys(TRICK), m = t.filter(q => k[q]), cap = h('p', 'tkc', n < N ? 'The grey ones you have not tried yet.' : 'Every single one. She will deny it.'), z = me().z || {};
    const dots = Object.entries(SPOT).map(([q, [name, u, v]]) => { const b = h('button', k[q] ? 'on' : ''); b.style.left = u * 100 + '%'; b.style.top = v * 100 + '%'; b.setAttribute('aria-label', k[q] ? name : 'Not tried yet'); b.onclick = () => { Sound.start(); Sound.tick(0); for (const e of b.parentNode.children) e.classList.toggle('at', e === b); const l = FIB[q].filter(x => typeof x === 'string'), i = Math.max(0, Math.min(l.length, z[q] || 1) - 1); cap.textContent = k[q] ? `${name}. "${q === 'paw' ? 'Up high!' : l[i]}"` : 'Not tried yet. She is right there, you know.'; }; return b; });
    return [fold('Where she is ticklish', `${n} of ${N}`, h('div', 'tkb', h('div', 'tkl', ...dots), cap, h('ul', 'saw notes', ...m.map(q => h('li', '', h('span', '', TRICK[q]))), m.length < t.length ? h('li', 'chg', h('span', '', `${t.length - m.length} more thing${t.length - m.length > 1 ? 's' : ''} to find out. Not all of them with one tap.`)) : null)))];
  }
  function reset() { if (out) fox.duck = 0; g = null; out = five = zz = 0; lock = heat = huff = run_ = cross = 0; palm = null; loose(); }
  return { down, move, up, tick, draw, warm, greet, hint, begin, strip, zone, xy, poke, offer, back, leave, sneeze, reset, FIB, TRU, Z, SPOT, TRICK, prints, get grab() { return g; }, get near() { return near; }, get dx() { return an.x * L().fs + aside(); }, get zoom() { return an.k; }, get dy() { return an.y * L().fs; }, get idle() { return idle; }, get out() { return out; }, get heat() { return heat; }, set heat(v) { heat = v; }, get five() { return five; }, get busy() { return busy(); }, get palm() { return palm; } };
};
