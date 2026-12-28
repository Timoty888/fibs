'use strict';
// Izba za oknom: hráč celý čas sedí pri okne svojho domu a nikdy sa neotočil. Za ním je opustená izba, kde štyri roky nikto nebýval (až na niekoho, kto po sebe nechal hniezdo z lístia a oranžové chlpy).
// Ľudia, ktorým pomohol, mu do nej nosia veci. Vždy prídu traja s tou istou vecou, každý so svojou, a hráč si jednu nechá; vymeniť ju môže kedykoľvek a zadarmo. Kúsok izby okolo novej veci sa opraví pred očami.
// Komu hráč porušil sľub, ten príde s prázdnymi rukami, kým to hráč nenapraví. Žiadna vec nemení pravidlá hry.
// Fibs v tej izbe občas spí, najprv v hniezde z lístia, potom v tom, čo jej hráč vybral. Bdelá klame o všetkom, čo nevidno; zo sna povie vždy pravdu. Kto ju nezobudí a odíde potichu, tomu to v meste vráti po svojom.
// Obrázky hm_*.webp: blender/keeper.py a foxsleep.py, balí ich packkeeper.py (zapíše aj BOX). Uložené: S.hm = { c: { miesto: podoba 1 až 3 }, at: výhra posledného daru, t: na čo už ťukol, n: koľkokrát ťukol na hniezdo, z: { at: výhra posledného spánku, b: počuté vety (bity), q: koľkokrát ju nezobudil } }.
window.makeHearth = (G, H) => {
  const { $, sc, spr, A, P, clamp, lerp, E, rnd, any, wait, tween, TAU } = G, { h, btn } = H.B.ui, m = H.m, S = () => H.S;
  const NAME = { mabel: 'Mabel', barn: 'Barnaby', moss: 'Moss', wren: 'Wren', otto: 'Otto', juno: 'Juno', fibs: 'Fibs' }, wins = () => H.kin.total();
  // pin = zavesené zhora (kýve sa), mid = bod, okolo ktorého sa izba opravuje; v = [kto, čo to je, čo k tomu povie pri dverách, čo povie, keď na to hráč ťukne, krátke meno]
  const SLOT = {
    lamp: { at: 8, one: 'lamp', all: 'lamps', pin: 1, mid: [[.5, .06, 1.1], [.5, .24, 1.1], [.62, .54, .9], [.62, .67, .62]], done: 'Light. Now I can see how bad it is.', empty: 'There was a lamp. The hook is still waiting for it.', v: [
      ['wren', 'Paper moon', 'It is the MOON. I made it. You can still see my thumb.', 'I put glow-worms in. They said yes. I asked every single one.', 'paper moon'],
      ['barn', 'Clock lamp', 'It gives light. It also gives the time. Neither is ever late.', 'You looked at it twice. That is what it is for.', 'clock lamp'],
      ['mabel', 'Jam jar lights', 'Six jam jars, love. I washed them. Mostly.', 'If it smells of strawberries, it is the one on the left.', 'jam jars']] },
    rug: { at: 11, one: 'rug', all: 'rugs', mid: [[.5, .76, 1.15]], done: 'A floor with a middle. That is new.', empty: 'Mind the hole. I mean the holes.', v: [
      ['mabel', 'Apron rug', 'Old aprons, all of it. Every ring is somebody I have fed.', 'The yellow ring is the big storm. Forty people. One oven.', 'rug'],
      ['wren', 'Night sky rug', 'If you lie on it, you are in SPACE. I tested it. I fell asleep.', 'Do NOT step on the moon! ...You can step on the moon.', 'sky rug'],
      ['barn', 'Clock rug', 'It is right twice a day. That is twice more than any other rug.', 'Please stand on the four. Thank you. You are now punctual.', 'clock rug']] },
    table: { at: 14, one: 'table', all: 'tables', mid: [[.17, .72, 1]], done: 'You have a table. Now people will come. They always do when there is a table.', empty: 'That was a table. It had enough.', v: [
      ['mabel', 'Breakfast table', 'The cloth hides the leg I mended. Do not look under the cloth.', 'The bread is fresh, love. I let myself in. I hope that is all right.', 'table'],
      ['otto', 'Gramophone', 'It was hers. ...It should play. In a room. With somebody in it.', 'That one. ...She danced to that one.', 'gramophone'],
      ['barn', 'Writing desk', 'Every drawer opens. I have checked every drawer. Twice.', 'The lamp is green because green is calmer. There was a study. I did the study.', 'desk']] },
    chair: { at: 17, one: 'chair', all: 'chairs', mid: [[.87, .69, 1]], done: 'Sit down. No, properly. Nobody is coming to take it back.', empty: 'Three legs of a chair. The fourth one left first.', v: [
      ['barn', 'Green armchair', 'I sat in it for thirty years and never once fell asleep. On purpose.', 'It creaks at nine o\u2019clock. That is not the chair. That is a suggestion.', 'armchair'],
      ['mabel', 'Rocking chair', 'My gran argued in this chair. She won. Every time.', 'I put a quilt on it. One of us had to sit still. It was the quilt.', 'rocking chair'],
      ['moss', 'Hammock', 'Sleeps one. Two, if they like each other.', 'Get in slow. Get out slower.', 'hammock']] },
    stove: { at: 20, one: 'stove', all: 'stoves', mid: [[.10, .42, 1], [.08, .22, 1]], done: 'It is warm in here. I was only passing through. I will pass through slowly.', empty: 'The chimney is still there. The rest went to look for wood.', v: [
      ['mabel', 'Red range', 'My first oven, love. It burns on the left. So do I.', 'Put the kettle on. I will be round in a minute. I am always round in a minute.', 'old oven'],
      ['barn', 'Tiled stove', 'I painted every tile. One is upside down. Please do not look for it.', 'You are looking for the tile. I can tell.', 'tiled stove'],
      ['moss', 'Ship\u2019s stove', 'Came round the cape with me. Never went out once.', 'It knocks when the weather turns. Listen to it.', 'ship\u2019s stove']] },
    pic: { at: 23, one: 'picture', all: 'pictures', pin: 1, mid: [[.40, .43, .9]], done: 'Something on the wall. That means somebody thinks you are staying.', empty: 'Somebody took the picture and left the frame. In a hurry, I think.', v: [
      ['wren', 'Three drawings', 'That is a house, that is a boat and that is Fibs. She MOVED. That is why.', 'I drew you too! You are behind the house. You were being shy.', 'drawings'],
      ['otto', 'Golden record', 'Eleven people bought it. ...One of them. Was me.', 'The sheet is the end. Of the song. ...It is empty. Yes.', 'record'],
      ['juno', 'Lost postcards', 'Nobody ever picked these up! So now they are for you! I decided! While running!', 'Turn one over! No, don\u2019t! They are private! ...One just says hello!', 'postcards']] },
    shelf: { at: 26, one: 'shelf', all: 'shelves', mid: [[.90, .42, 1], [.93, .24, 1]], done: 'Shelves. For all the things you do not have yet. You will. I know the type.', empty: 'A shelf without boards is only two sticks with a plan.', v: [
      ['wren', 'Half a boat', 'It is HALF a boat. The other half is still swimming.', 'The star is from the beach. It is not a prize. I just liked it.', 'half boat'],
      ['juno', 'Post shelf', 'Every hole is a street! Yours is the middle one! It was always the middle one!', 'Anything in the middle one? ...Nothing? Then everybody is fine! Probably!', 'post shelf'],
      ['barn', 'Clock case', 'There is a clock on top. Underneath there is room for a whole life. I measured.', 'The little cog is a spare. For me. If it comes to that.', 'clock case']] },
    den: { at: 29, one: 'bed', all: 'beds', head: 'Three small beds at your door', why: 'They are all one fox long. Nobody has said for whom.', get: 'A place for Fibs', mid: [[.74, .92, 1.1], [.28, .97, 1]], done: 'That is my corner. ...How did you all know it was my corner?', empty: '', v: [
      ['mabel', 'Bread basket', 'There is a bun under the cushion. She will say there was not.', 'What bun?', 'basket', 'fibs'],
      ['barn', 'Fox-size bed', 'It is exactly one fox long. I measured her. She thinks I measured the bench.', 'Somebody built this and got the size wrong. It only fits me. What a shame.', 'little bed', 'fibs'],
      ['fibs', 'A box', 'It says NOT FIBS on it. So it cannot be mine. That settles it.', 'Read the label.', 'box', 'fibs']] }
  };
  const KEYS = Object.keys(SLOT), LAYER = ['shelf', 'pic', 'stove', 'lamp', 'rug', 'chair', 'table', 'den'], N = KEYS.length;
  const BOX = /*BOX*/{"lamp0":[0.31,0.1445,0.6914,0.431,0.3514,0.1465,0.6371,0.3945],"lamp1":[0.2979,0.146,0.6893,0.4105,0.3707,0.148,0.6286,0.349],"lamp2":[0.2964,0.148,0.7043,0.405,0.3886,0.15,0.6121,0.314],"table0":[0.0,0.622,0.3386,0.8545,0.0371,0.624,0.335,0.8095],"table1":[0.0,0.5015,0.3179,0.8525,0.0529,0.5035,0.3114,0.807],"table2":[0.0,0.608,0.3479,0.843,0.0571,0.61,0.3171,0.81],"rug0":[0.26,0.7335,0.8143,0.87,0.2657,0.7355,0.8043,0.842],"nap0":[0.5129,0.682,0.9879,1.0,0.61,0.684,0.8814,0.9185],"nap1":[0.5129,0.675,1.0,1.0,0.605,0.677,0.8764,0.9245],"nap2":[0.5129,0.678,1.0,1.0,0.5636,0.68,0.935,0.921],"napx":[0.5129,0.673,0.9979,0.9815,0.6371,0.735,0.8514,0.904],"rug1":[0.2464,0.7335,0.825,0.87,0.2514,0.7355,0.8193,0.8455],"rug2":[0.2643,0.7365,0.8107,0.87,0.2714,0.7385,0.7986,0.8425],"stove0":[0.0271,0.187,0.3371,0.7405,0.0664,0.1885,0.2879,0.738],"chair0":[0.6621,0.4895,1.0,0.8115,0.7127,0.5335,0.9473,0.7815],"chair1":[0.6621,0.4895,1.0,0.8115,0.7263,0.5255,0.9373,0.7745],"chair2":[0.6621,0.4895,1.0,0.8115,0.6685,0.5805,0.9993,0.783],"stove1":[0.0279,0.181,0.3057,0.7425,0.0743,0.183,0.2836,0.7385],"stove2":[0.0321,0.1805,0.3343,0.743,0.0893,0.1825,0.32,0.7345],"pic0":[0.3115,0.3705,0.5221,0.557,0.3186,0.3725,0.4884,0.4905],"pic1":[0.3208,0.3665,0.5228,0.5575,0.3287,0.3695,0.4863,0.5015],"pic2":[0.3007,0.3675,0.5228,0.557,0.3036,0.3695,0.5078,0.529],"shelf0":[0.7214,0.346,0.9671,0.7315,0.7343,0.3745,0.9386,0.7295],"shelf1":[0.7114,0.338,0.9657,0.732,0.7271,0.376,0.9471,0.7285],"shelf2":[0.7121,0.298,0.9743,0.733,0.7371,0.3135,0.9336,0.729],"den0":[0.52,0.7965,0.975,0.988,0.61,0.7985,0.8814,0.9185],"den1":[0.52,0.6855,1.0,0.987,0.605,0.687,0.8764,0.9245],"den2":[0.515,0.7465,1.0,0.981,0.5636,0.748,0.935,0.921]}/*BOX*/; // podoba: [u0, v0, u1, v1 obrázka, u0, v0, u1, v1 samotnej veci], všetko ako podiel celej izby
  // hniezdo v kúte: kto tu spal, prezradia chlpy; ona to vysvetľuje inak
  const NEST = ['That is not a nest. That is leaves. Leaves do that.', 'Orange? No. Autumn leaves. Very furry autumn leaves.', 'Whoever slept here had good taste in corners. That is all I will say.'];
  // zo sna: samé pravdy, nič nevysvetľujú
  const DREAM = ['...five more minutes... the town is not finished...', '...I counted the windows... one more than yesterday...', '...no, you keep the big half... I already ate...', '...leave one light on... for the late ones...', '...they are nice... do not tell them...', '...I liked it here... before it was nice...', '...I said I would come back... I said it out loud...', '...it was a bit my bun... it was mostly your bun...', '...somebody is at the table... good... somebody is at the table...', '...I know the moon is not a lamp...', '...I only practise lying... on the small things...', '...stay...'];
  const WOKE = ['I was not asleep. I was listening. With my eyes closed. It is a technique.', 'What? Who? I was guarding the floor. The floor is fine.', 'I was on the bench the whole time. Ask the bench.', 'I heard everything. Ask me anything. Do not ask me now.', 'You were asleep. I was watching you sleep. You stand up when you sleep.'];
  const QUIET = ['Somebody left very quietly last night. I did not hear a thing. That is how I know.', 'I slept badly. For nine hours. Nobody woke me. Suspicious.', 'There was somebody in the room last night. They did not steal anything. They did not even step on the loud board.'];
  // čo kto povie neskôr v meste, keď si hráč nechal jeho vec: podľa toho, koľká to je
  const TOLD = {
    mabel: ['You kept my {n}, love! I told everybody. I told the oven.', 'Another one of mine? Then I am coming for supper. In your own kitchen.', 'Three from me. I am not counting. ...I am counting.'],
    barn: ['I hear you kept my {n}. I was not walking up and down. I was measuring the street.', 'Two of my things in one room. I have written it down. Under \u201cgood\u201d.', 'I shall need a bigger notebook for you, Keeper.'],
    moss: ['The {n}. All right? Good. Kept the screws. Just in case.', 'Two of mine. Room must look like a boat by now. Good.'],
    wren: ['You took MY {n}! I ran around the house! TWICE!', 'You have TWO of my things! That is nearly moving in!', 'THREE! Do I get a key now? Is that how it works?'],
    otto: ['You kept the {n}. ...Thank you. ...That was all.', 'Two of mine. ...A duet.'], juno: ['You took mine! My {n}! I nearly stood still!', 'Two of mine! I will bring a third! There is no third! I will find one!'],
    fibs: ['You took the {n}. Interesting. Is it dry? I am asking for the {n}.']
  };
  const hm = () => S().hm ||= { c: {}, at: -9 }, has = k => S().hm?.c[k] || 0, cnt = () => KEYS.reduce((n, k) => n + (has(k) ? 1 : 0), 0), full = () => cnt() === N;
  const met = id => id === 'fibs' || H.F.met(id), brings = id => met(id) && S().word?.[id] !== -1, offers = k => SLOT[k].v.map(q => brings(q[0]));
  // na rade je prvé prázdne miesto, ku ktorému hráč už pozná všetkých troch a aspoň jeden z nich niečo prinesie
  const next = () => KEYS.find(k => !has(k) && SLOT[k].v.every(q => met(q[0])) && offers(k).some(Boolean)), guest = () => H.post?.guest || H.dare?.guest;
  const due = () => { if (guest() || S().lv < 2) return false; const k = next(); return !!k && wins() >= SLOT[KEYS[cnt()]].at && wins() - (S().hm?.at ?? -9) > (wins() - SLOT[KEYS[cnt()]].at > 12 ? 0 : 2); /* kto už je ďalej v hre, tomu veci chodia po každej výhre */ };
  const late = () => !cnt() || wins() - Math.max(SLOT[KEYS[cnt()]].at, S().hm.at) > 3; // prvý raz a potom vtedy, keď ľudia s darom čakajú pridlho
  // spí tam vtedy, keď nikto nič nenesie, najskôr dve výhry po poslednej udalosti v izbe
  const asleep = () => !!S()?.hm && !guest() && cnt() > 0 && !due() && wins() - Math.max(S().hm.at, S().hm.z?.at ?? -9) > 1, napKey = () => has('den') ? 'nap' + (has('den') - 1) : 'napx';
  const list = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0], NUM = ['', 'One', 'Two', 'Three'];
  const head = (k, n) => n === 3 && SLOT[k].head || `${NUM[n]} ${n > 1 ? SLOT[k].all : SLOT[k].one} at your door`;
  function card() {
    const k = next(), q = SLOT[k], w = q.v.map(v => v[0]).filter(brings), base = { u: .5, at: null, face: w[0] }; if (!S().hm) return { ...base, face: 'fibs', title: 'There is a room behind you', why: 'This is your window now. You have not turned around yet.', get: ['A room of your own', 'People bring you things for it'], cta: 'Turn around' };
    return { ...base, title: head(k, w.length), why: w.length === 3 && q.why || (w.length > 1 ? `${list(w.map(i => NAME[i]))} had the same idea.` : `${NAME[w[0]]} is standing there. On one foot.`), get: [q.get || `A ${q.one} for your room`, `${cnt() + 1} of ${N} things in place`], cta: 'Turn around' };
  }

  // ---------- rozmery: obraz izby je 1400 x 2000; pri výbere sa kamera odtiahne, aby bolo vidno celú izbu nad oknom ----------
  let o = null, ui = null, opening = 0;
  function geo() {
    const W = G.W, HH = G.H, wide = G.WIDE, k = o.pk; if (wide) { const Zh = HH * lerp(1.58, 1.42, k), Zw = Zh * .7, s = o.fo ? SLOT[o.fo].mid[0][1] : .55; return { W, H: HH, wide, Zw, Zh, x: -W * .17, y: lerp(clamp(-Zh * .16 + o.py, HH - Zh, 0), clamp(HH * .5 - s * Zh, HH - Zh, 0), k) }; }
    const Zw = W * lerp(1.27, 1.08, k), Zh = Zw / .7, top = o.top || HH * .7, f = o.fo ? Math.min(...SLOT[o.fo].mid.map(q => q[1])) : .2, yb = lerp(HH - 150, top + 46, k); return { W, H: HH, wide, Zw, Zh, x: o.px * (1 - k), y: Math.min(0, Math.max(yb - Zh, lerp(-Zh, G.L.st + 30 - (f - .12) * Zh, k))) };
  }
  const slide = () => (1 - E.io(o.tr)) * G.W * 1.34, pt = (u, v, g = geo()) => [g.x + (u - .5) * g.Zw + slide(), g.y + v * g.Zh], uv = (x, y) => { const g = geo(); return [(x - g.x) / g.Zw + .5, (y - g.y) / g.Zh]; };
  const lim = () => Math.max(0, (G.W * 1.27 - G.W) / 2 - 4), aim = k => { if (G.WIDE || !o) return; const b = BOX[k + (has(k) - 1)], q = o, a = q.px, z = clamp((.5 - (b[4] + b[6]) / 2) * G.W * 1.27, -lim(), lim()); if (Math.abs(z - a) > 40) tween(.7, v => { if (o === q && !q.d) q.px = lerp(a, z, v); }, E.io); }; /* kamera sa natočí za vecou, aby ju kraj obrazovky neorezal */

  // ---------- ktorá časť izby patrí ku ktorej veci: najbližší stred, oprava sa šíri od veci von ----------
  const MW = 56, MH = 80, own = new Uint8Array(MW * MH), far = new Float32Array(MW * MH); let val = null, map = null, cv = null;
  { const c = KEYS.flatMap((k, i) => SLOT[k].mid.map(([u, v, w]) => [u * .7, v, w, i])), mx = new Float32Array(N); for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const u = (x + .5) / MW * .7, v = (y + .5) / MH; let b = 9, w = 0; for (const [cu, cw, r, i] of c) { const d = Math.hypot(u - cu, v - cw) / r; if (d < b) { b = d; w = i; } } const j = y * MW + x; own[j] = w; far[j] = b; mx[w] = Math.max(mx[w], b); } for (let j = 0; j < own.length; j++) far[j] /= mx[own[j]]; }
  function paint() { // mapa opravy: 0 = zničené, 1 = opravené, s mäkkými prechodmi
    if (!cv) { cv = document.createElement('canvas'); cv.width = MW; cv.height = MH; } const a = new Float32Array(MW * MH), b = new Float32Array(MW * MH), g = cv.getContext('2d'), d = g.createImageData(MW, MH); for (let j = 0; j < a.length; j++) a[j] = clamp(o.k[own[j]] * 1.7 - far[j] * .7);
    for (let n = 0; n < 2; n++) { for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const j = y * MW + x; b[j] = (a[j] * 2 + a[y * MW + Math.max(0, x - 1)] + a[y * MW + Math.min(MW - 1, x + 1)] + a[Math.max(0, y - 1) * MW + x] + a[Math.min(MH - 1, y + 1) * MW + x]) / 6; } a.set(b); }
    for (let j = 0; j < a.length; j++) { d.data[j * 4] = a[j] * 255; d.data[j * 4 + 1] = own[j] === o.hr ? 255 : 0; d.data[j * 4 + 3] = 255; } g.putImageData(d, 0, 0); map = G.R.texture(cv, map ? { raw: true, into: map } : { raw: true });
  }

  // ---------- obrázky ----------
  const one = async (f, opt) => { for (let n = 0; ; n++) try { const im = new Image(); im.src = `assets/${f}.webp${n ? '?' + n : ''}`; await im.decode(); return G.R.texture(im, opt); } catch (e) { if (n > 8) throw e; await new Promise(r => setTimeout(r, 300 + n * 200)); } };
  const item = async (k, v) => { const n = k + v; if (o && !o.tex[n] && BOX[n]) { const t = await one('hm_' + n, { mip: true }); if (o && !o.tex[n]) o.tex[n] = t; else G.R.gl.deleteTexture(t); } };
  const drop = t => { for (const k in t) if (t[k]) G.R.gl.deleteTexture(t[k]); if (map) { G.R.gl.deleteTexture(map); map = null; } };

  // ---------- panel ----------
  function panel(...l) { if (!ui) { ui = h('div', ''); ui.id = 'hhui'; $('ui').append(ui); } ui.replaceChildren(...l.filter(Boolean)); ui.className = l.some(e => e?.className === 'hht') ? 'pick' : ''; requestAnimationFrame(() => { if (!ui) return; ui.classList.add('on'); if (o) o.top = ui.getBoundingClientRect().top / G.S; }); }
  const hide = () => ui?.classList.remove('on');
  const talk = (t, id) => H.talk(t, NAME[id]), line = async (t, id) => { talk(t, id); await H.beat(Math.max(2.2, G.readFor(t))); H.talk(); };
  let away = () => {}, tk = 0; const aside = (t, id) => { const my = ++tk; talk(t, id); wait(G.readFor(t) + 1.2).then(() => { if (my === tk && o?.fr) H.talk(); }); }; /* veta pri ťuknutí sama zmizne */
  function free(k) { // voľné obzeranie: čo je to a od koho, vymeniť a späť k oknu
    if (o.nap && !k) { o.fr = 1; return panel(h('p', '', h('b', '', 'Fibs is asleep'), h('span', '', o.nap.s ? 'Leave quietly. Or do not.' : 'She talks in her sleep. She cannot lie in her sleep.')), h('div', 'hhr', btn('cta', () => away(), 'Tiptoe back'))); }
    const v = k && has(k), q = v && SLOT[k].v[v - 1], n = cnt(), can = q && offers(k).filter(Boolean).length > 1; o.fr = 1; o.idle = 0;
    panel(q ? h('p', '', h('b', '', q[1]), h('span', '', q[0] === 'fibs' ? 'Nobody knows from whom' : `From ${NAME[q[0]]}`)) : h('p', '', h('b', '', n === N ? 'Your room' : `${n} of ${N} things`), h('span', '', n === N ? 'Everybody put something in it.' : 'People will bring the rest.')), h('div', 'hhr', can ? btn('txt', () => { Sound.tick(0); choose(k, 1); }, 'Change it') : null, btn('cta', () => away(), 'Back to the window')));
  }

  // ---------- výber jednej z troch: ťuknutá vec hneď stojí v izbe, aby hráč videl, ako tam bude vyzerať ----------
  let picked = null;
  async function choose(k, swap) {
    const q = o, s = SLOT[k], ok = offers(k), was = has(k); let cur = was ? was - 1 : ok.indexOf(true); q.fr = 0; q.fo = k; H.talk(); tween(.6, (a => v => { q.pk = lerp(a, 1, v); })(q.pk), E.io); await Promise.all([0, 1, 2].filter(i => ok[i]).map(i => item(k, i))); if (o !== q) return;
    const show = i => { const same = i === cur && q.it[k]; cur = i; draw_(); if (!same) put(k, i); }, draw_ = () => {
      const v = s.v[cur], tiles = h('div', 'hht', ...s.v.map((v, i) => { const b = btn(i === cur ? 'on' : '', () => { if (ok[i]) { Sound.tick(0); show(i); } else { Sound.tick(0); txt.textContent = `${NAME[v[0]]} came with empty hands. That promise is still broken.`; who.textContent = ''; } }, ok[i] ? h('i', 'hhi') : h('i', 'hhi no')); if (ok[i]) b.firstChild.style.backgroundImage = `url(assets/hm_${k}${i}.webp)`; const f = new Image(); f.src = `assets/face_${v[0]}.webp`; f.alt = NAME[v[0]]; if (!ok[i]) b.classList.add('no'); b.append(f); return b; })), txt = h('span', '', v[2]), who = h('b', '', v[1]);
      panel(h('h3', '', swap ? `Your ${s.one}` : head(k, ok.filter(Boolean).length)), tiles, h('p', 'hhq', who, txt), btn('cta', () => picked?.(cur), 'Keep this one'));
    }; show(cur); const got = await new Promise(r => { picked = r; }); picked = null; if (o !== q) return;
    hide(); hm().c[k] = got + 1; const by = s.v[got][0]; Feel.buzz(18); Sound.star(1); if (!swap) { S().hm.at = wins(); const n = KEYS.reduce((n, j) => n + (has(j) && SLOT[j].v[has(j) - 1][0] === by ? 1 : 0), 0), l = TOLD[by][n - 1]; if (l) H.F.echo(by, l.replace(/\{n\}/g, s.v[got][4]), 8); } H.save(); tween(.8, v => { q.pk = 1 - v; }, E.io); aim(k);
    if (!swap) await mend(k); else sparkle(k, 16); if (o !== q) return; for (let i = 0; i < 3; i++) if (i !== got && q.tex[k + i]) { G.R.gl.deleteTexture(q.tex[k + i]); delete q.tex[k + i]; } if (!swap) await line(s.done, 'fibs'); if (o === q) free(k);
  }
  function put(k, i) { // vec spadne na miesto; visiaca sa rozkýve
    const q = o; if (q.it[k]) q.out = { k, i: q.it[k].i, t: 0 }; q.it[k] = { i, t: 0, w: 0, wv: SLOT[k].pin ? (i % 2 ? 1 : -1) * 1.1 : 0 }; if (k === 'lamp' && q.li < .7) tween(.5, (a => v => { q.li = lerp(a, .75, v); })(q.li)); Sound.noise(0, .12, .10, 900, 300, { wet: .2 }); wait(SLOT[k].pin ? .05 : .24).then(() => { if (o !== q) return; Sound.land(.55, 0); Feel.buzz(10); if (SLOT[k].pin) return; const b = BOX[k + i], [x0, y] = pt(b[4], b[7]), [x1] = pt(b[6], b[7]); for (let j = 0; j < 12; j++) P('dot', rnd(x0, x1), y - 6, rnd(-120, 120), rnd(-70, -5), rnd(.4, .9), rnd(5, 11), [.9, .75, .65], { drag: 3, a: .5 }); });
  }
  function sparkle(k, n) { const b = BOX[k + (has(k) - 1)]; for (let i = 0; i < n; i++) { const [x, y] = pt(rnd(b[4], b[6]), rnd(b[5], b[7])); P(i % 2 ? 'flare' : 'dot', x, y, rnd(-60, 60), rnd(-120, -20), rnd(.6, 1.3), i % 2 ? rnd(14, 28) : rnd(4, 8), [2.4, 1.7, .8], { tw: 1, drag: 1.4 }); } }
  async function mend(k) {
    const q = o, i = KEYS.indexOf(k), [u, v] = SLOT[k].mid[0]; sparkle(k, 26); Sound.wake?.(); [0, 4, 7, 11].forEach((n, j) => Sound.bell(n + 3, j * .13, .07)); for (let j = 0; j < 6; j++) wait(.1 + j * .19).then(() => { Sound.tock?.(); Sound.noise(0, .05, .06, 1300 + j * 190, 420, { wet: .2 }); });
    for (let j = 0; j < 46; j++) wait(rnd(1.5)).then(() => { if (o !== q) return; const a = rnd(TAU), r = Math.sqrt(rnd(1)) * .26, [x, y] = pt(u + Math.cos(a) * r, v + Math.sin(a) * r * .7); P(j % 3 ? 'dot' : 'flare', x, y, rnd(-60, 60), rnd(-130, -10), rnd(.5, 1.2), j % 3 ? rnd(4, 9) : rnd(14, 30), [2.3, 1.7, .8], { tw: 1, g: 40 }); });
    if (k === 'lamp') { for (let j = 0; j < 9; j++) { const [x, y] = pt(rnd(.52, .72), rnd(.45, .66)); P('shard2', x, y, rnd(-260, 260), rnd(-420, -90), rnd(.8, 1.3), rnd(16, 34), [.62, .42, .30], { g: 1500, rot: rnd(TAU), vr: rnd(-9, 9), add: 0 }); } tween(1.2, (a => v => { q.li = lerp(a, 1, v); })(q.li), E.out); } q.hot = 1; q.hr = i; await tween(1.9, v => { q.k[i] = v; q.dirty = 1; }, E.io); q.k[i] = 1; q.dirty = 1; tween(.6, v => { q.hot = 1 - v; });
  }

  // ---------- dnu a von: hráč sa otočí, okno odíde nabok ----------
  async function open(gift) {
    if (H.lane.ln.on || o || opening) return; opening = 1; await H.leave(); H.B.onClose = null; const first = !S().hm, k = first || gift ? next() : undefined, nap = !first && (k ? !S().hm.z : asleep()); o = { tex: {}, it: {}, k: new Float32Array(N), tr: 0, pk: 0, px: 0, py: 0, li: has('lamp') ? 1 : 0, off: 0, hot: 0, t: 0, dirty: 1, fl: 1 }; const q = o;
    try { const l = KEYS.filter(has); l.forEach(j => { q.k[KEYS.indexOf(j)] = 1; q.it[j] = { i: has(j) - 1, t: 9, w: 0, wv: 0 }; }); const [a, b] = await Promise.all([one('hm_old', { mip: true }), one('hm_new', { mip: true }), ...l.map(j => item(j, has(j) - 1)), nap && item(napKey(), '')]); if (nap && q.tex[napKey()]) q.nap = { k: napKey(), t: 0, s: 0 }; q.tex.old = a; q.tex.new = b; G.R.P.hearth ||= G.R.prog(VS, FS); } catch (e) { console.error(e); o = null; opening = 0; return H.enter(); } opening = 0; hm().o = 1; H.save();
    const cu = sc.cu; $('ui').classList.add('film', 'hearthy'); Sound.quiet(.3, 1); Sound.noise(0, .5, .10, 300, 1100, { wet: .4 }); sc.bak = .99; H.to('cu', cu + .10, .9, E.io); await tween(first ? 1.25 : .85, v => { q.tr = v; }); q.tr = 1; sc.bak = 1; Sound.land(.25, 0); const end = new Promise(r => { away = r; });
    if (first) { await wait(.9); await line('Oh. That. Yes. That was always there.', 'fibs'); await line('Somebody used to live here. You can tell by the wallpaper.', 'fibs'); }
    if (q.nap && k) { /* prvý raz ju pri tom hráč prichytí: ľudia zaklopú a ona sa zobudí */ hm().z = { at: wins(), b: 1, q: 0 }; H.save(); await wait(1.5); H.talk(DREAM[0], 'Fibs, asleep'); await H.beat(4.2); H.talk(); await wait(.5); await knock(); rouse(); await line(WOKE[0], 'fibs'); await choose(k); }
    else if (k) { await knock(first); await choose(k); } else free();
    await end; q.fr = 0; hide(); H.talk(); delete hm().o; if (q.nap && !k) { const z = hm().z ||= { b: 0, q: 0 }; z.at = wins(); if (z.q < QUIET.length) H.F.echo('fibs', QUIET[z.q], 6); z.q++; } H.save(); Sound.noise(0, .5, .10, 1100, 300, { wet: .4 }); sc.bak = .99; H.to('cu', cu, .8, E.io); await tween(.8, v => { q.tr = 1 - v; }); sc.bak = 0; $('ui').classList.remove('film', 'hearthy'); o = null; drop(q.tex); ui?.remove(); ui = null; Sound.quiet(1, 1.5); H.enter();
  }
  async function knock(first) {
    const q = o; for (const t of [0, .26, .52]) wait(t).then(() => { if (o !== q) return; Sound.tone(132, 0, .12, .30, { to: 88, wet: .25, type: 'triangle' }); Sound.noise(0, .05, .10, 500, 200); q.kn = 1; Feel.buzz(12); const [x, y] = pt(.62, .52); for (let i = 0; i < 4; i++) P('dot', x + rnd(-90, 90), y + rnd(-130, 60), rnd(-20, 20), rnd(20, 80), rnd(.5, 1), rnd(4, 8), [.8, .7, .7], { g: 160, a: .5 }); });
    await wait(1); if (first) await line('Knocking. At YOUR door. Nobody has knocked on that door in four years.', 'fibs');
  }

  // ---------- Fibs spí ----------
  function rouse() { const q = o, z = q.nap; if (!z) return; const b = BOX[z.k]; q.nap = null; for (let i = 0; i < 26; i++) { const [x, y] = pt(rnd(b[4], b[6]), rnd(lerp(b[5], b[7], .4), b[7])); P(i % 2 ? 'shard2' : 'dot', x, y, rnd(-220, 220), rnd(-360, -60), rnd(.6, 1.3), i % 2 ? rnd(8, 15) : rnd(4, 9), i % 2 ? [.70, .36, .14] : [2.2, 1.1, .4], { g: 520, drag: 1.2, rot: rnd(TAU), vr: rnd(-7, 7), add: i % 2 ? 0 : 1 }); } Sound.noise(0, .22, .16, 500, 2400, { wet: .2 }); Sound.tone(520, .02, .16, .10, { to: 880 }); Feel.buzz(16); const w = q.it.den; if (w) { w.t = 0; w.tap = 1; } }
  function dream() { const q = o, z = hm().z ||= { at: -9, b: 0, q: 0 }, n = DREAM.length; if (q.nap.s++) { z.at = wins(); H.save(); rouse(); free(); return aside(WOKE[1 + (z.q + z.b) % (WOKE.length - 1)], 'fibs'); } let i = DREAM.findIndex((t, j) => !(z.b >> j & 1)); if (i < 0) i = Math.random() * n | 0; z.b |= 1 << i; H.save(); q.nap.t = 0; q.nap.m = 1; Sound.bell(6, 0, .05); Sound.bell(9, .22, .04); tk++; H.talk(DREAM[i], 'Fibs, asleep'); const my = tk; wait(5.5).then(() => { if (my === tk && o === q && q.fr) H.talk(); }); free(); }

  // ---------- ťuknutie na vec ----------
  const hit = (u, v) => { for (const k of [...LAYER].reverse()) { const w = o.it[k]; if (!w) continue; const b = BOX[k + w.i], e = .012; if (u > b[4] - e && u < b[6] + e && v > b[5] - e && v < b[7] + e) return k; } };
  const TUNE = [0, 2, 4, 7, 4, 2, 4, 0];
  function touch(x, y) {
    const [u, v] = uv(x, y), q = o, zb = q.nap && BOX[q.nap.k]; q.idle = 0; if (zb && u > zb[4] - .01 && u < zb[6] + .01 && v > zb[5] - .01 && v < zb[7] + .01) return dream(); const k = hit(u, v); if (!k) { // prázdne miesto, hniezdo, dvere
      if (q.k[7] < .5 && u > .58 && v > .80 && v < .96) { const s = hm(), n = s.n || 0; s.n = n + 1; H.save(); Sound.noise(0, .3, .10, 2400, 900, { wet: .2 }); for (let i = 0; i < 14; i++) { const [a, b] = pt(rnd(.64, .84), rnd(.84, .90)); P('shard2', a, b, rnd(-160, 160), rnd(-300, -80), rnd(.8, 1.5), rnd(9, 16), i % 3 ? [.55, .30, .12] : [1.5, .55, .12], { g: 500, drag: 1.2, rot: rnd(TAU), vr: rnd(-6, 6), add: 0 }); } return aside(NEST[n % NEST.length], 'fibs'); }
      if (u > .50 && u < .74 && v > .40 && v < .74) { knock(); return aside(has('lamp') ? 'Nobody. ...That was you. Knocking from the inside.' : 'Boarded up. From outside. That is just rude.', 'fibs'); }
      const i = own[Math.min(MH - 1, v * MH | 0) * MW + clamp(u * MW | 0, 0, MW - 1)], s = SLOT[KEYS[i]]; Sound.tick(clamp(x / 600, -1, 1)); for (let j = 0; j < 6; j++) P('dot', x, y, rnd(-60, 60), rnd(-80, 20), rnd(.4, .9), rnd(3, 6), [1.2, 1.1, 1.3], { tw: 1, drag: 2 }); if (u > 0 && u < 1 && v > .12 && v < 1 && !has(KEYS[i]) && s?.empty) aside(s.empty, 'fibs'); return;
    }
    const w = q.it[k], s = SLOT[k].v[w.i]; w.t = 0; w.tap = 1; Feel.buzz(12); act(k, w.i, x, y); if (SLOT[k].pin) w.wv += (x > pt((BOX[k + w.i][4] + BOX[k + w.i][6]) / 2, 0)[0] ? -1 : 1) * 1.3; if (k === 'lamp' && q.nap) { if (!o.off || q.nap.th) H.talk(); else { q.nap.th = 1; tk++; H.talk('...thank you...', 'Fibs, asleep'); wait(3).then(() => { if (o?.fr) H.talk(); }); } } else aside(s[3], s[5] || s[0]); hm().t = { ...hm().t, [k + w.i]: 1 }; H.save(); aim(k); free(k);
  }
  function act(k, i, x, y) {
    const n = k + i, puff = (c, m = 12) => { for (let j = 0; j < m; j++) { const a = rnd(TAU), w = rnd(50, 190); P(j % 2 ? 'flare' : 'dot', x, y, Math.cos(a) * w, Math.sin(a) * w - 50, rnd(.5, 1.1), j % 2 ? rnd(12, 24) : rnd(4, 8), c, { tw: 1, drag: 1.7 }); } };
    if (k === 'lamp') { o.off = 1 - o.off; Sound.clink(.6); Sound.tick(0); return tween(.35, (a => v => { o.li = lerp(a, 1 - o.off, v); })(o.li)); }
    if (n === 'table1') { TUNE.forEach((b, j) => { Sound.bell(b + 5, j * .26, .11); Sound.tone(Sound.note(b), j * .26, .3, .05, { type: 'triangle', wet: .4 }); wait(j * .26).then(() => o && P('flare', x + rnd(-40, 70), y - 60, rnd(20, 90), rnd(-190, -110), 1.2, rnd(18, 30), any([[2.4, 1.3, .5], [.7, 1.9, 2.3], [2.2, .8, 1.5]]), { tw: 1 })); }); return; }
    if (k === 'stove') { Sound.noise(0, .9, .13, 220, 900, { wet: .3 }); o.fire = 1; for (let j = 0; j < 16; j++) P('dot', x + rnd(-30, 30), y, rnd(-50, 50), rnd(-260, -90), rnd(.5, 1.2), rnd(4, 8), [2.8, 1.2, .3], { tw: 1, drag: 1 }); if (!i) wait(.8).then(() => Sound.tone(1480, 0, .7, .05, { to: 1720, att: .2, wet: .4 })); return; }
    if (n === 'shelf2' || n === 'rug2') { const b = new Date().getHours() % 12 || 12; for (let j = 0; j < Math.min(b, 4); j++) Sound.bell(1, j * .42, .13); return puff([2.2, 1.7, .8], 8); }
    if (k === 'rug') { Sound.noise(0, .22, .14, 500, 160, { wet: .2 }); return puff(i ? [1.4, 1.3, 2.4] : [2.2, 1.2, .8], 14); }
    if (k === 'chair') { Sound.tone(150, 0, .34, .10, { to: 104, wet: .3, type: 'triangle' }); return; }
    if (k === 'pic') { Sound.bell([9, 4, 11][i], 0, .10); return puff([2, 1.6, .9], 6); }
    if (k === 'den') { Sound.noise(0, .18, .12, i > 1 ? 900 : 1500, 400, { wet: .2 }); if (i === 1) [0, .09, .18].forEach(t => Sound.tone(300, t, .10, .07, { to: 420 })); return puff([2.4, 1.1, .4], 8); }
    Sound.clink(.6); wait(.16).then(() => Sound.clink(.4)); puff([2.1, 1.7, 1], 8);
  }
  const down = p => { if (!o || o.tr < 1 || sc.bak < .999) return; o.d = { x: p.x, y: p.y, x0: p.x, y0: p.y, far: 0 }; }, move = p => { const d = o?.d; if (!d) return; d.far = Math.max(d.far, Math.hypot(p.x - d.x0, p.y - d.y0)); if (o.fr && d.far > 20) { if (G.WIDE) o.py = clamp(o.py + p.y - d.y, -G.H * .42, G.H * .25); else o.px = clamp(o.px + p.x - d.x, -lim(), lim()); } d.x = p.x; d.y = p.y; }, up = () => { const d = o?.d; if (!d) return; o.d = null; if (d.far < 26 && o.fr) touch(d.x0, d.y0); };

  // ---------- pohyb ----------
  function tick(dt) {
    if (!o) return false; const q = o; q.t += dt; if (q.dirty && q.tex.new) { q.dirty = 0; paint(); } if (q.kn) q.kn = Math.max(0, q.kn - dt * 5); if (q.fire) q.fire = Math.max(0, q.fire - dt / 2.4); if (q.out && (q.out.t += dt) > .16) q.out = null; q.fl = .955 + .03 * Math.sin(q.t * 7.3) + .025 * Math.sin(q.t * 11.9); if (q.fr) q.idle += dt;
    for (const k in q.it) { const w = q.it[k]; w.t += dt; if (SLOT[k].pin) { w.wv += (-w.w * 22 - w.wv * .9 + Math.sin(q.t * .8 + 1) * .02) * dt; w.w += w.wv * dt; } }
    if (q.nap) { const z = q.nap; z.t += dt; z.br = ((z.br || 0) + dt / 3.4); if ((z.br | 0) !== (z.lb | 0) && q.tr === 1) Sound.noise(0, .9, .030, 240, 520, { wet: .3 }); if (z.br % 1 > .5 && !(z.lb % 1 > .5) && q.tr === 1) Sound.noise(0, 1.1, .026, 480, 200, { wet: .3 }); z.lb = z.br; }
    if (has('stove') && Math.random() < dt * 2.2 && q.tr === 1) { const b = BOX['stove' + q.it.stove?.i]; if (b) { const [x, y] = pt((b[4] + b[6]) / 2, lerp(b[5], b[7], .82)); P('dot', x + rnd(-40, 40), y, rnd(-14, 14), rnd(-70, -30), rnd(.6, 1.3), rnd(3, 5), [2.6, 1.1, .3], { tw: 1 }); } } return true;
  }

  // ---------- kreslenie ----------
  const FS = HEAD + NOISE + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T,O,M; uniform float hot,li,al,ef,bot,fl,few; uniform vec3 st;
  void main(){ vec2 u=vuv; float z=texture(N,u*vec2(2.1,3.)).g*.6+texture(N,u*vec2(6.3,9.)).b*.4; z=clamp((z-.25)*2.,0.,1.); vec2 j=(texture(N,u*vec2(3.7,5.3)).gb-.5)*.07; vec2 mv=texture(M,clamp(u+j*.8,.004,.996)).rg; float v=mv.x,k=smoothstep(z*.55,z*.55+.38,v);
   vec3 a=pow(texture(O,u).rgb,vec3(2.2)),b=pow(texture(T,u).rgb,vec3(2.2)); float d=length((u-vec2(.5,.30))*vec2(.7,1.)); float w=al*exp(-d*d*2.1)*li; a*=mix(vec3(1.15),vec3(3.0,2.35,1.75),w);
   b*=few; b*=mix(vec3(.20,.21,.40),vec3(1.),li); float s=length((u-st.xy)*vec2(.7,1.)); b+=b*vec3(3.2,1.6,.6)*exp(-s*s*26.)*st.z*fl; vec3 c=mix(a,b,k)+vec3(1.5,.86,.26)*pow(k*(1.-k)*4.,1.5)*hot*mv.y*.66;
   float e=smoothstep(0.,max(ef,1e-4),u.x)*smoothstep(1.,1.-max(ef,1e-4),u.x)*(1.-smoothstep(bot,1.,u.y)); o=vec4(c*vc.rgb*e*vc.a,vc.a*mix(1.,e,step(.001,ef))); }`;
  function draw() {
    if (!o || !o.tex.new) return; const R = G.R, g = geo(), q = o, off = slide(), t = G.time, T = q.tex, few = lerp(.80, 1, cnt() / N), mir = q.kn ? Math.sin(t * 60) * q.kn * 5 : 0; R.oy = 0; R.mode('sprite', G.T.fx); spr(A.white, off, g.H / 2, g.W / 2 + 4, g.H / 2 + 4, 0, [.010, .006, .022], 1);
    if (!map) return; const sb = q.it.stove && BOX['stove' + q.it.stove.i], ks = q.k[KEYS.indexOf('stove')], X = g.x + off + mir, Y = g.y + g.Zh / 2;
    R.mode('hearth', T.new, (gl, u) => { R.tx(1, T.old, u.O); R.tx(2, map, u.M); gl.uniform1f(u.hot, q.hot); gl.uniform1f(u.li, q.li * q.fl / .955); gl.uniform1f(u.al, Math.max(q.k[0], q.it.lamp && q.li ? .6 : 0)); gl.uniform1f(u.ef, g.wide ? .10 : 0); gl.uniform1f(u.bot, g.y + g.Zh < g.H ? .90 : .999); gl.uniform1f(u.fl, q.fl); gl.uniform1f(u.few, few); gl.uniform3f(u.st, sb ? (sb[4] + sb[6]) / 2 : 0, sb ? lerp(sb[5], sb[7], .78) : 0, sb ? ks * (.55 + 1.1 * (q.fire || 0)) : 0); }); R.quad(X, Y, g.Zw / 2, g.Zh / 2, 0, 0, 0, 1, 1, 1, 1, 1, 1); R.flush();
    const dk = lerp(.22, 1, q.li), c0 = [lerp(.20, 1, q.li) * few, lerp(.21, 1, q.li) * few, lerp(.40, 1, q.li) * few];
    for (const k of LAYER) { if (q.out?.k === k) one_(k, q.out.i, null, 1 - q.out.t / .16, c0, g, off); const w = q.it[k]; if (k === 'den' && q.nap) nap_(c0, g, off); else if (w) one_(k, w.i, w, 1, k === 'lamp' ? [Math.max(.28, q.li), Math.max(.28, q.li), Math.max(.34, q.li)] : c0, g, off); }
    R.mode('sprite', G.T.fx); if (q.it.lamp && q.li > .02) { const b = BOX['lamp' + q.it.lamp.i], w = q.it.lamp.w, cy = lerp(b[5], b[7], .62), [x, y] = pt((b[4] + b[6]) / 2, cy, g), L = (cy - b[5]) * g.Zh, z = g.Zw / 1210, f = q.li * q.fl; spr(A.glow, x - Math.sin(w) * L, y, 430 * z, 400 * z, 0, [.42 * f, .27 * f, .11 * f], 1, 0, 0, 1); }
    if (sb && ks > .05) { const [x, y] = pt((sb[4] + sb[6]) / 2, lerp(sb[5], sb[7], .80), g), f = ks * q.fl * (.5 + (q.fire || 0)) * dk ** .1; spr(A.glow, x, y, 210, 190, 0, [.55 * f, .24 * f, .07 * f], 1, 0, 0, 1); }
    /* prach v mesačnom svetle, kým je izba zničená */ const mo = 1 - q.k[1]; if (mo > .02) for (let i = 0; i < 18; i++) { const u = (i * .618 + t * .004 * (1 + i % 3)) % 1, v = .30 + .62 * (((i * .381 + 1 - t * .009 * (1 + i % 4)) % 1 + 1) % 1), [x, y] = pt(.28 + u * .5, v, g), a = mo * (.35 + .35 * Math.sin(t * 1.2 + i * 2.4)); spr(A.dot, x + Math.sin(t * .6 + i) * 12, y, 3.5 + i % 3, 3.5 + i % 3, 0, [.75 * a, .75 * a, 1.2 * a], 1, 0, 0, 1); }
    if (!g.wide && g.y + g.Zh < g.H) for (let i = 0; i < 8; i++) spr(A.white, off, g.y + g.Zh - 150 + i * 22, g.W / 2 + 4, 12, 0, [.010, .006, .022], i / 9);
    if (q.tr < 1) { R.mode('sprite', G.T.fx); const x = off - g.W / 2; for (let i = 0; i < 16; i++) spr(A.white, x - 14 * i - 7, g.H / 2, 8, g.H, 0, [.022 + .0022 * i, .009 + .0010 * i, .024 + .0016 * i], 1); spr(A.white, x - 226, g.H / 2, 5, g.H, 0, [.30, .15, .13], 1); /* ostenie okna, ktoré pri otočení prejde okolo */ for (let i = 0; i < 9; i++) spr(A.white, x - 238 - i * 12, g.H / 2, 7, g.H, 0, [0, 0, .004], .5 * (1 - i / 9)); }
  }
  function one_(k, i, w, al, c, g, off) {
    const t = o.tex[k + i], b = BOX[k + i]; if (!t || !b) return; const R = G.R, x0 = g.x + off + (b[0] - .5) * g.Zw, x1 = g.x + off + (b[2] - .5) * g.Zw, y0 = g.y + b[1] * g.Zh, y1 = g.y + b[3] * g.Zh; let sx = 1, sy = 1, dy = 0, r = 0;
    if (w) { if (SLOT[k].pin) { r = w.w; if (!w.tap && w.t < .5) dy = -(1 - E.out(clamp(w.t / .28))) * 260; } else if (w.tap) { const e = Math.exp(-w.t * 6) * Math.sin(w.t * 24) * .055; sy = 1 + e; sx = 1 - e * .7; if (k === 'chair' && i > 0) r = Math.exp(-w.t * 1.5) * Math.sin(w.t * 5) * .028; } else if (w.t < .9) { const f = clamp(w.t / .24); dy = -(1 - f * f) * 240; if (w.t > .24) { const s = w.t - .24, e = Math.exp(-s * 8) * Math.cos(s * 26) * .11; sy = 1 - e; sx = 1 + e * .7; } } al *= w.tap ? 1 : clamp(w.t / .10); }
    const px = (x0 + x1) / 2, py = SLOT[k].pin ? y0 : g.y + b[7] * g.Zh, cy = (y0 + y1) / 2 - py, C = Math.cos(r), Q = Math.sin(r); R.mode('sprite', t); R.quad(px - cy * sy * Q, py + cy * sy * C + dy, (x1 - x0) / 2 * sx, (y1 - y0) / 2 * sy, r, 0, 0, 1, 1, c[0], c[1], c[2], al, 0, 0, 0, 0);
  }

  function nap_(c, g, off) { // dýcha; nad hlavou jej stúpajú písmenká
    const z = o.nap, b = BOX[z.k], t = o.tex[z.k]; if (!t || !b) return; const R = G.R, x0 = g.x + off + (b[0] - .5) * g.Zw, x1 = g.x + off + (b[2] - .5) * g.Zw, y1 = g.y + b[3] * g.Zh, h0 = (b[3] - b[1]) * g.Zh, sy = 1 + .010 * Math.sin((z.br || 0) * TAU), k = z.k === 'napx' ? lerp(1, 1.25, o.li) : 1; R.mode('sprite', t); R.quad((x0 + x1) / 2, y1 - h0 * sy / 2, (x1 - x0) / 2 * (2 - sy), h0 / 2 * sy, 0, 0, 0, 1, 1, Math.max(c[0], .42) * k, Math.max(c[1], .42) * k, Math.max(c[2], .55) * k, 1, 0, 0, 0, 0);
    R.mode('sprite', G.T.fx); const [x, y] = [g.x + off + (lerp(b[4], b[6], .24) - .5) * g.Zw, g.y + lerp(b[5], b[7], .10) * g.Zh]; for (let i = 0; i < 3; i++) { const f = (o.t * .26 + i / 3) % 1, q = 17 + f * 20; spr(A.zed, x + 26 + f * 74 + Math.sin(f * 7) * 9, y - 6 - f * 150, q, q, .12, [1, .97, 1], Math.sin(f * Math.PI) * .9); }
  }

  // v knihe na strane človeka: čo z jeho vecí má hráč v izbe
  const from = id => KEYS.filter(k => has(k) && SLOT[k].v[has(k) - 1][0] === id).map(k => SLOT[k].v[has(k) - 1][1]);
  return { get on() { return !!o; }, get o() { return o; }, SLOT, KEYS, BOX, LAYER, open, due, late, next, card, cnt, full, has, from, tick, draw, down, move, up, touch, free, choose, pick: i => picked?.(i), back: () => away(), pt, asleep, rouse, DREAM, get known() { return !!S()?.hm && !guest(); },
    strip() { const b = S().hm?.z?.b || 0, l = DREAM.filter((t, i) => b >> i & 1); return l.length ? [H.B.ui.fold('Said in her sleep', l.length < DREAM.length ? `${l.length}` : 'all', h('ul', 'saw notes', ...l.map(t => h('li', '', h('span', '', t))), h('li', 'chg', h('span', '', 'She sleeps in your room, sometimes. She cannot lie in her sleep.'))))] : []; } };
};
