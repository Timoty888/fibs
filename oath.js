'use strict';
// „Who is next?“: hráč si sám vyberie, komu sľúbi ďalšiu vec v meste (väčšiu stavbu, poschodie v Tall House). Svetlo z každej výhry potom ide na ten sľub,
// karta aj výhra hovoria, koľko ešte chýba, a keď vec stojí, sľub je v knihe zapísaný ako dodržaný. Kto čaká, ten čaká, nič sa nestráca.
window.makeOath = (G, H) => {
  const { any, clamp, wait, say, pose } = G, S = () => H.S, snd = Sound, ui = () => H.B.ui;
  // [čo povie, keď mu to sľúbiš; keď už raz čakal; keď vec stojí]
  const VOICE = {
    mabel: [['You mean it? Then I will start telling people.', 'Oh! I was only asking. I was hoping. I was asking.'], ['It is not urgent. I keep saying that. To myself, mostly.'], ['You said it and you did it. I told everyone you would.', 'A kept word! I baked something shaped like it.']],
    barn: [['Noted. With the date. I will not mention it daily.', 'A promise. I have cleared the afternoon.'], ['I asked on an earlier occasion. I have the date.'], ['Promised. Kept. I have ticked the box. I drew the box first.', 'On time. I did not say what time. It was that one.']],
    moss: [["Your word's enough. Most boats run on less.", "Aye. I'll keep the spot dry."], ["Still asking. That's twice. It's a lot, for me."], ["Said it. Did it. That's all a person needs to be.", "Knew you would. Didn't say so. Saying so now."]],
    fibs: [['Out LOUD? Everybody heard that. I am not blushing. Foxes are red.', 'I will not hold you to it. I will only mention it every night.'], ['Am I on the list again? I had forgotten. I check it hourly.'], ['You kept it. To ME. ...Do not make it a habit. I would get used to it.', 'I told everybody you would forget. I have some apologising to do.']],
    k0: [['The kite heard that! It went straight up!'], ['I asked before. The kite did not mind. I minded a bit.'], ['You said it. And then it was THERE!']],
    k1: [['A promise. Good. I will iron the tablecloth.'], ['I did ask before, dear. I only mention it.'], ['You said so, and it is so. That is rarer than good tea.']],
    k2: [['Harold heard you. He did a turn. He never does a turn.'], ['Harold says it is fine. He said it facing the wall.'], ['Harold never doubted you. I did. I have told him I am sorry.']],
    k3: [['For me? You did check the name?'], ['Somebody else went first. That is all right. I am used to it.'], ['You remembered. People do not, as a rule.']],
    k4: [['Yes! YES! I mean: thank you. Said one man.'], ['We are not sad. I am not sad. My knees are a bit sad.'], ['It is real! Do not jump. I said do not jump, knees.']],
    k5: [['Then I will leave a lamp on, where it is going to be.'], ['I kept a lamp on up there. Just in case.'], ['I can put that lamp out now. No. I will leave it.']],
    k6: [['My own kitchen! I will burn something. To celebrate.'], ['I am not angry. I am only loud. Ask anybody.'], ['You kept it! Sit. Eat. The black part is flavour.']],
    k7: [['Bear wants to shake on it. Not so hard.'], ['Bear says you forgot. I said you did not.'], ['I told Bear you would. He owes me a raisin.']],
    k8: [['A promise holds better than a screw. Usually.'], ['I fixed three doors while I waited. None of them mine.'], ['I pulled at it. It holds. Your word, I mean.']],
    k9: [['You say it like somebody who does it.'], ['I am good at waiting. Better than I would like.'], ['Said and done. Just like that. I will write to him about you.']],
    k10: [['I will dance on it the first night. Warn the ones below.'], ['I practised falling while I waited. I am very good now.'], ['One, two, three, and it is here!']],
    k11: [['A promise! I must write it down before it changes.'], ['Chapter two. He still waits. The reader cries.'], ['It came true. I cannot use it. I collect the other kind.']],
    k12: [['Splendid. If anyone needs me, I am being patient. Standing up.'], ['I was told soon. I was told cold, too.'], ['Told and kept. I hardly know where to put my flippers.']],
    k13: [['I told the flower. It turned to you. Look.'], ['It asked me about you. I said: any day now.'], ['It opened a bud the day you promised. I did not want to push.']],
    k14: [['I will not touch anything until then. I will sit on my hands.'], ['I can wait. I broke the chair I waited on. Sorry.'], ['I want to hug you. Better not. You know. My hands.']],
    k15: [['I told them all. It took a while.'], ['They vote on it every evening. You are still winning.'], ['Forty thousand thank-yous. Stand very still.']]
  };
  const ELSE = ['Oh. That one first, then. No, no. It is lovely.', 'I saw. It is all right. I am still next? I am still next.', 'It looks good from here. I had time to look.', 'Somebody was faster. It happens. I will hold my place.'];

  const total = () => H.kin.total(), guest = () => H.post.guest || H.dare.guest, light = () => Math.floor(S().light + (S().due || 0)), plot = id => H.B.spots().find(o => o.p.id === id), cur = () => S()?.oa, key = o => o.k + ':' + (o.k === 'f' ? o.id : o.b);
  const name = o => o.k === 'f' ? `${H.kin.short(o.id)}'s floor` : H.sign.the(o.b), cap = t => t[0].toUpperCase() + t.slice(1), price = o => o.k === 'f' ? H.tall.price(o.id) : H.B.COST[o.s - 1];
  // kto všetko niečo chce: stavby, ktoré môžu povyrásť, a susedia, ktorí ešte nemajú poschodie; kto už čakal dlhšie, je v ponuke skôr
  function list() {
    const s = S(), q = s.oq || {}, by = (a, b) => (q[key(b)] || 0) - (q[key(a)] || 0);
    const g = H.B.spots().filter(o => o.a && o.a.s < 3).map(o => ({ k: 'g', id: o.p.id, b: o.a.k, s: o.a.s + 1, w: H.F.ASK[o.a.k].by })).sort((a, b) => by(a, b) || a.s - b.s);
    const f = s.tall?.see || s.tall?.l?.length ? H.tall.queue().map(i => ({ k: 'f', id: i, w: 'k' + i })).sort(by) : [];
    const a = g.slice(0, f.length > 1 ? 1 : 2), l = [...a, ...f.slice(0, 3 - a.length)]; return l.length < 3 && g.length > a.length ? [...l, g[a.length]] : l;
  }
  // sľúbené už stojí? (aj keď to hráč postavil sám, mimo karty) Alebo je na tom mieste medzitým niečo iné?
  function check() {
    const o = cur(); if (!o) return; if (o.k === 'f') { if (H.tall.has(o.id)) return kept(o); if (!H.tall.queue().includes(o.id)) delete S().oa; return; }
    const a = plot(o.id)?.a; if (a?.k === o.b && a.s >= o.s) return kept(o); if (a?.k !== o.b) { delete S().oa; H.save(); }
  }
  let news = null; // [kto, veta], ktorú povie ten, komu si slovo práve dodržal
  function kept(o) { const s = S(); delete s.oa; s.oz = [total(), o.k]; if (o.q) { if (s.oq) delete s.oq[key(o)]; news = null; return H.save(); } /* postavené hneď pri výbere: nebol to sľub na čakanie */ s.ok_ = (s.ok_ || 0) + 1; H.book.log('kept', 'oa' + o.n, { w: o.w, t: o.t }); if (o.k === 'g') H.F.trust?.(o.w, 1); if (s.oq) delete s.oq[key(o)]; H.save(); news = [o.w, any(VOICE[o.w][2])]; }
  const thanks = () => { check(); const n = news; news = null; return n; };
  // hráč minul svetlo na niečo iné: nič sa nedeje, len to ten druhý videl
  function spent() { check(); const o = cur(); if (!o || o.x || news) return null; o.x = 1; H.save(); return [o.w, any(ELSE)]; }

  // Vera odišla so svetlom, ktoré bolo sľúbené niekomu inému: ozve sa aj ten
  function robbed() { const o = cur(); if (o && !o.q) H.F.echo(o.w, o.w === 'fibs' ? 'That was my light, nearly. I am not cross. I am a fox. We plan.' : any(['Some of that light was nearly mine. I am not cross with you.', 'I can wait longer. I am more worried about you, dear heart.', 'So it takes a little longer. You still said it. I still heard it.'].filter(t => o.w === 'mabel' || !/dear heart/.test(t)))); }
  const on = () => !guest() && !!cur(), rest = () => { const x = S().ox; return x ? [3, 6, 12, 24][Math.min(3, x[1] - 1)] : 0; };
  // hlavný krok: sľúbené sa dá postaviť, alebo si treba vybrať, kto je ďalší
  function step() {
    const s = S(); if (guest() || !s.lv || s.part?.tall) return; check(); const o = cur(), n = total();
    if (o) { if (s.light < price(o)) return; if (o.k === 'f') return s.skip?.tall === n ? undefined : { ...H.tall.step(o.id), title: `${H.kin.short(o.id)}'s floor`, word: 1 }; const p = plot(o.id), K = H.B.KIND[o.b], who = o.w === 'fibs' ? 'Fibs' : H.lane.who(o.w).name.replace('Captain ', ''); return { kind: 'build', grow: 1, word: 1, id: o.id, p: p.p, face: o.w, item: `bt_${o.b}${o.s}`, title: `${H.sign.title(o.b)} can grow`, why: o.q ? `${who} asked. You have the light.` : `You promised ${who}. You have the light.`, get: [K.fx[o.s - 1]], cta: 'Grow it', cost: price(o) }; }
  }
  const ask = () => { const s = S(); return !guest() && s.lv && !cur() && !s.part?.tall && list().length > 1 && total() >= (s.ox?.[0] ?? -99) + rest() && total() >= (s.oz ? s.oz[0] + (s.oz[1] === 'f' ? 3 : 2) : -99); }; // po dostavanej veci chvíľa pokoja, aby sa mesto dalo aj pozerať
  function pick() { const l = list(); return { kind: 'oath', id: 'oa' + (S().on_ || 0), oath: 1, face: l[0].w, u: .5, at: null, title: 'Who is next?', why: 'Everybody is hoping. You can promise one.', get: ['A goal of your own', 'Somebody who counts on it'], cta: 'Choose' }; }

  function open() {
    const { h, btn, img, panel, close, lt } = ui(), s = S(), l = list(); if (l.length < 2) return; let sel = 0, done = 0; const have = light(), q = s.oq || {}, info = h('div', 'askd oath');
    const pic = o => { if (o.k === 'g') return img(`bt_${o.b}${o.s}`); const c = document.createElement('canvas'); c.width = 840; c.height = 456; H.tall.flat(o.id).then(f => c.getContext('2d').drawImage(f, 0, 0)).catch(() => {}); return c; };
    const cards = l.map((o, i) => btn('bc', () => { sel = i; snd.tick(0); show(); }, h('i', 'by', img('face_' + o.w)), pic(o), h('b', '', o.k === 'f' ? cap(name(o)) : H.sign.of(o.b) || `Bigger ${H.B.KIND[o.b].name}`)));
    const show = () => { const o = l[sel], n = price(o), w = q[key(o)], K = o.k === 'g' && H.B.KIND[o.b], t = w ? any(VOICE[o.w][1]) : K ? K.by[o.s - 2] : H.tall.WHO[o.id].w, bar = h('div', 'pb', h('i', '')); bar.firstChild.style.width = clamp(have / n) * 100 + '%'; cards.forEach((c, i) => c.classList.toggle('cur', i === sel)); info.replaceChildren(h('div', 'who', img('face_' + o.w), h('div', '', h('span', 'vow', h('q', '', t)), h('small', '', K ? K.fx[o.s - 1] : `Floor ${H.tall.list.length + 1} of the Tall House`))), h('p', 'fx', have >= n ? 'You have enough light already.' : `${have} of ${n} light. Every win helps.`), bar, have >= n ? btn('cta', () => { done = 1; close(); now(o, l); }, 'Build it', lt(n)) : btn('cta', () => { done = 1; close(); give(o, l); }, 'I promise')); };
    show(); const c = h('div', 'cards', ...cards); if (l.length < 3) c.style.gridTemplateColumns = 'repeat(2,1fr)'; panel('Who is next?', l.length > 2 ? 'Pick one. The others will wait.' : 'Pick one. The other one will wait.', c, info);
    H.B.onClose = () => { if (done) return; s.ox = [total(), (s.ox?.[1] || 0) + 1]; H.save(); };
  }
  const queue = (o, l) => { const s = S(); for (const x of l) if (x !== o) (s.oq ||= {})[key(x)] = (s.oq[key(x)] || 0) + 1; delete s.ox; };
  // svetla je dosť už teraz: netreba sľubovať a hneď plniť, ide sa rovno stavať
  async function now(o, l) { const s = S(); queue(o, l); o.q = 1; o.n = s.on_ || 0; s.oa = o; if (s.er) s.er = s.er.filter(k => !/^oath:/.test(k)); H.save(); H.nx.pins(); await wait(.45); if (H.m.on && !H.m.sheet && H.nx.now?.word) H.go(); }
  async function give(o, l) {
    const s = S(); queue(o, l); s.on_ = (s.on_ || 0) + 1; o.n = s.on_; o.at = total(); o.t = o.k === 'f' ? 'I will build you a floor of your own.' : `I will make ${name(o)} bigger.`; s.oa = o; H.book.log('gave', 'oa' + o.n, { w: o.w, t: o.t }); H.save(); pose('kind', 2); H.nx.pins(); H.nx.sync?.();
    await wait(.5); if (!H.m.on || H.m.sheet) return; voice(o.w, any(VOICE[o.w][0]));
  }
  // bublina toho, o koho ide: štyria známi pri svojich domoch, sused na nábreží alebo pri Tall House
  function voice(id, t) { if (id === 'fibs') return say(t, 4.2); if (id[0] !== 'k') { const b = G.L.b.m, u = H.F.at(id)[2]; return H.to('cu', clamp(u, .5 - b, .5 + b), .7).then(() => H.m.on && !H.m.sheet && H.F.bubble(id, t, ...H.F.at(id).slice(0, 2))); } const i = +id.slice(1), g = H.tall.geo(), e = H.kin.list.find(o => o.i === i), at = H.tall.has(i) || !e ? [g.x, g.y - 330 * g.k] : H.kin.at(e), u = H.tall.has(i) || !e ? H.tall.AT.u : at[2], b = G.L.b.m; return H.to('cu', clamp(u, .5 - b, .5 + b), .7).then(() => { if (!H.m.on || H.m.sheet) return; const p = H.tall.has(i) || !e ? [H.tall.geo().x, H.tall.geo().y - 330 * H.tall.geo().k] : H.kin.at(e); H.F.bubble(id, t, p[0], p[1]); }); }

  return {
    robbed, get who() { const o = on() && cur(); return o && !o.q ? o.k === 'f' ? H.kin.short(o.id) : o.w === 'fibs' ? 'Fibs' : H.lane.who(o.w).name.replace('Captain ', '') : ''; },
    on, step, ask, pick, open, check, thanks, spent, voice, list, VOICE, get cur() { return cur(); }, floor: () => cur()?.k === 'f' ? cur().id : undefined,
    aim() { const o = on() && cur(); if (!o) return null; const n = price(o), have = light(); return { t: o.k === 'f' ? name(o) : H.sign.of(o.b) || `a bigger ${H.B.KIND[o.b].name}`, n, have, ok: have >= n, face: o.w }; },
    get goal() { const o = on() && cur(), n = o ? price(o) : 0; return n > S().light ? n : 0; }, get text() { const o = on() && cur(), a = !o && !guest() && H.B.aim(); return o ? `Light for ${name(o)}` : a && !a.ok ? `Light for ${a.t}` : 'Light to build with'; }, get to() { /* na koho to svetlo ide, do vety „15 light for Flip's floor“ */ const t = this.text; return t.startsWith('Light for') ? t.slice(6) : 'for the town'; }, get extra() { return 'Extra l' + this.text.slice(1); }
  };
};
