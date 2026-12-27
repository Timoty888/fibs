'use strict';
// Hviezdy pre niekoho: keď už v meste takmer nie je čo stavať, ľudia si v okne „Who is next?“ prajú vlastné súhvezdie. Hráč ho nakreslí, ako chce, a patrí tomu, komu ho sľúbil.
// Kto ho dostal, nájde sa v zápise súhvezdia: S.sky.c[].f = 'k7' (sused) alebo 'mabel' (jeden zo známych).
window.makeStars = (G, H) => {
  const S = () => H.S, FRIENDS = ['mabel', 'barn', 'moss', 'fibs'];
  // n = čo by tam rád videl, q = prianie, y = keď mu to sľúbiš, d = keď tie hviezdy svietia
  const T = {
    k0: { n: 'A kite', q: 'A kite up there! One that never has to come down.', y: 'The kite heard that! It is jumping!', d: 'It has a star at the end of its string. Mine waved at it!' },
    k1: { n: 'A teapot', q: 'A teapot, dear. So I know where to look at five.', y: 'With a spout, if you can. I am not fussy about the lid.', d: 'Five o\'clock, and there it is. I could swear it pours.' },
    k2: { n: 'Harold', q: 'Harold looks up at night. Nobody up there looks like him.', y: 'He heard you. He is swimming in squares.', d: 'He found himself. He has not looked away since.' },
    k3: { n: 'Somebody', q: 'Any shape will do. Only, could it have a name on it?', y: 'Mine? You are sure you mean mine?', d: 'That one is me. I told a stranger. Out loud.' },
    k4: { n: 'One tall man', q: 'A very tall man. Just one. No line in the middle, please.', y: 'We will hold still for it. I! I will hold still.', d: 'It has only one hat. So it is true. We are one man.' },
    k5: { n: 'A lamp', q: 'I light the whole quay. I never reach that far up.', y: 'One lamp I do not have to climb to. Imagine.', d: 'I came home at four, and it was still on.' },
    k6: { n: 'A frying pan', q: 'A pan! A big one! So hot that the stars jump!', y: 'I will cook under it. Nothing will burn. One thing will burn.', d: 'Look at it! NOT burned! It is the only one!' },
    k7: { n: 'Bear', q: 'A bear. It is for Bear. He never saw one his size.', y: 'Bear is not excited. He is holding my hand very hard.', d: 'Bear says good night to it. I only help with the words.' },
    k8: { n: 'A spanner', q: 'There is a hole in the sky. I cannot reach it. It bothers me.', y: 'I will hold the ladder. I brought three.', d: 'Fixed. I listened for a rattle. There is none.' },
    k9: { n: 'An envelope', q: 'My brother sees the same sky. I would like something in it.', y: 'Then I will write to him where to look.', d: 'I posted it tonight. "Look up." That is the whole letter.' },
    k10: { n: 'The tenth turn', q: 'Something that spins. I always fall at the tenth turn.', y: 'Draw it dizzy! It has to be dizzy!', d: 'I did ten turns under it. TEN. I am still standing.' },
    k11: { n: 'The next chapter', q: 'My book needs a night sky. It still says "to be added".', y: 'Splendid. I shall pretend that I made it up.', d: 'It is in the book now. Nobody will believe a word.' },
    k12: { n: 'A fish', q: 'At home the stars are lower. One could nearly order from them.', y: 'The fish, if they have it. I will wait to be seated.', d: 'And the right way up. At home they all swim on their backs.' },
    k13: { n: 'A rose', q: 'My flower opens at night. It has nobody to look at.', y: 'It started to lean. Towards the window.', d: 'They nod at each other. I was very quiet. I saw it.' },
    k14: { n: 'A sparrow', q: 'Something small, please. I will only look. I will not touch.', y: 'I am going to sit down now. Carefully.', d: 'It is so high up. I cannot break it. I cried twice.' },
    k15: { n: 'A beehive', q: 'Forty thousand of us, and all want a star. One lot will do. We share.', y: 'They are dancing the way to it already.', d: 'They fly home by it now. Nobody got lost tonight.' },
    mabel: { n: 'A loaf', q: 'I start at four, love. It is only me and the dark, then.', y: 'Oh. I will leave the back door open, so I can see it.', d: 'I had my tea outside this morning. Under it. I let it go cold.' },
    barn: { n: 'A quiet minute', q: 'Ninety-one stars missing. The gap over my chimney is the one I mind.', y: 'I will adjust the telescope. And my bow tie.', d: 'I counted them. Then I stopped counting, and looked.' },
    moss: { n: 'An anchor', q: "A boat needs one thing up there that doesn't move.", y: "Needn't be pretty. Need it there.", d: "Steered home by it. Didn't have to. Wanted to." },
    fibs: { n: 'Not a fox', q: 'Do not draw me up there. I mean it. Not with big ears.', y: 'Fine. But not from the left. I mean: I do not care.', d: 'That is not me. The ears are far too beautiful. ...Do not move it.' }
  };
  const list = () => S()?.sky?.c || [], of = id => list().find(c => c.f === id), short = id => id[0] === 'k' ? H.kin.short(+id.slice(1)) : id === 'fibs' ? 'Fibs' : H.lane.who(id).name.replace('Captain ', '');
  // kto ešte hviezdy nemá: najprv susedia v poradí, v akom prišli, potom štyria známi
  const queue = () => H.sky.ok && S().told?.sky ? [...H.kin.list.filter(o => o.ok).map(o => 'k' + o.i), ...FRIENDS.filter(id => id === 'fibs' || H.F.met(id))].filter(id => T[id] && !of(id)) : [];
  const now = () => { const o = H.oath.cur; return o?.k === 's' ? o.id : undefined; };
  // malý obrázok: skutočné súhvezdie, alebo zatiaľ len jeho náznak
  function pic(id) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), q = of(id); c.width = 480; c.height = 260; c.className = 'stp'; let l, z = 0; if (q) { l = q.p.map(i => H.sky.field(q.s)[i]); z = q.z; } else { const r = G.lcg(77 + Object.keys(T).indexOf(id) * 131); for (let i = 0; i < 5; i++) r(); l = [0, 1, 2, 3, 4].map(i => [i / 4 + (r() - .5) * .14, .15 + r() * .7]); }
    const xs = l.map(p => p[0]), ys = l.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || .01, h = Math.max(...ys) - y0 || .01, k = Math.min((q ? 360 : 290) / w, (q ? 170 : 110) / h), P = l.map(p => [(q ? 240 : 262) + (p[0] - x0 - w / 2) * k, (q ? 130 : 158) + (p[1] - y0 - h / 2) * k]);
    g.lineCap = g.lineJoin = 'round'; for (const [lw, s] of [[14, 'rgba(120,150,255,.16)'], [4, q ? 'rgba(190,205,255,.85)' : 'rgba(170,180,255,.4)']]) { g.lineWidth = lw; g.strokeStyle = s; if (!q) g.setLineDash([3, 15]); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (z) g.closePath(); g.stroke(); }
    g.setLineDash([]); for (const [x, y] of P) { const b = g.createRadialGradient(x, y, 0, x, y, 34); b.addColorStop(0, 'rgba(255,236,170,.9)'); b.addColorStop(.3, 'rgba(255,206,110,.35)'); b.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = b; g.fillRect(x - 34, y - 34, 68, 68); g.fillStyle = '#fffbe6'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 4.5 : 15; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
    return c;
  }
  // riadok na stránku človeka: čo mu hráč nakreslil a ako sa to volá; vety do rozhovoru, keď hviezdy má
  const strip = id => { const c = of(id); return c ? H.B.ui.h('div', 'hlp sts', pic(id), H.B.ui.h('b', '', `“${c.n}”`), H.B.ui.h('small', '', `Stars for ${short(id)}. You drew them.`)) : null; };
  const lines = id => { const c = of(id); return c ? [T[id].d, `“${c.n}” is out tonight. I checked.`] : []; };
  return { T, of, queue, pic, strip, lines, short, get now() { return now(); }, get price() { return 5 * H.sky.cost; } };
};
