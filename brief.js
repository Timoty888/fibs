'use strict';
// Dve rýchlosti príbehu. Kto sa chce len hrať, preskočí rozhovor rovno k rozhodnutiu (Skip). Po treťom preskočení mu Fibs ponúkne krátke príbehy:
// z každého rozhovoru potom ostane len veta, na ktorej záleží. Nič sa tým nestratí, preskočené rozhovory čakajú v knihe pri ľuďoch.
window.makeBrief = (G, H) => {
  const { $, sc, wait, say, pose } = G, S = () => H.S, me = () => S().br ||= { n: 0, l: [] }, KEEP = 40, READ = 1.9;
  let fast = 0 /* 1 = hráč stlačil Skip, 2 = krátke príbehy */, last = null, n0 = 0 /* kto medzitým povedal niečo iné, tomu sa vynechaná veta už nepripomína */, lines = [], cut = 0, step = null, t0 = -9, idle = 0, chip = 0, many = 1, mute = 0, big = 0, said = '', skips = 0, n1 = 0;
  const on = () => !!S().br?.on, tut = () => $('ui').classList.contains('story');
  const show = v => { v = v ? 1 : 0; if (chip === v) return; chip = v; const e = $('skip'); if (v || !tut()) e.classList.toggle('on', !!v); };

  // koniec rozhovoru: ak v ňom niečo zostalo nevypočuté, celý rozhovor sa uloží do knihy
  function flush() { if (cut > 0 && lines.length) { const q = me(); (q.l ||= []).push({ n: S().n || 0, l: lines.slice(-14) }); if (n1 !== skips) q.z = Math.min(9, (q.z || 0) + 1); n1 = skips; if (q.l.length > KEEP) q.l = q.l.slice(-KEEP); q.u = (q.u || 0) + 1; H.save(); } else if (lines.length > 2 && S().br?.z) { S().br.z = 0; H.save(); } lines = []; cut = 0; last = null; }
  const start = (n = 2) => { flush(); fast = on() && !big ? 2 : 0; many = n > 1 ? 1 : 0; t0 = G.gt; }; // začína sa nový rozhovor; n = koľko viet v ňom čaká
  // každá veta príbehu ide cez toto: vráti 1, keď sa teraz ukázať nemá (show_ ju vie ukázať neskôr, ak na nej stojí rozhodnutie)
  // soft = Fibs hovorí popri hre: v krátkych príbehoch jej vetu vidno, ale nikto na ňu nečaká (2), takže z viacerých ostane posledná
  function line(who, t, show_, soft) { if (tut() || mute) return 0; if (t !== said && lines.at(-1)?.[1] !== t) lines.push([who, t]); t0 = G.gt; if (!fast && !(soft && on() && !big)) return 0; cut++; last = show_; n0 = G.sayN; return fast ? 1 : 2; }
  // rozhovor so sľubom má pre krátke príbehy vlastnú vetu, aby bolo jasné, čo sa sľubuje; celý aj tak čaká v knihe
  const short = (who, all, t) => { if (!t || fast !== 2) return 0; for (const x of all) lines.push([who, x]); cut++; said = t; return 1; };
  // pred rozhodnutím musí hráč vidieť, na čo sa ho pýtajú
  function asked(q) { /* q = otázka má vlastnú vetu nad tlačidlami, posledná veta sa už nevracia */ show(0); const l = last; last = null; if (l && !q && G.gt - t0 < 2 && G.sayN === n0) { cut--; l(); } if (fast === 1) fast = 0; }
  // krátky príbeh: posledná veta rozhovoru sa povie vždy
  async function tail() { if (fast !== 2) return; const l = last; last = null; fast = 0; if (!l || G.sayN !== n0) return; cut--; many = 0; l(); await H.beat(READ); many = 1; }
  // kým dole leží karta s ďalším krokom, je to len reč popri nej a Skip by bol pod ňou
  const card = () => $('lane').classList.contains('on') && !$('lnext').classList.contains('off') || sc.card > .5 && $('map').classList.contains('on') && !$('map').classList.contains('news');
  // rozhovor čaká na ťuknutie (alebo na čas): vtedy je vidno Skip
  const at = go => { step = go; idle = 0; if (many && !mute && !tut() && !H.sit.v && lines.length && G.gt - t0 < 1.6 && !card()) show(1); }, off = go => { if (step === go) step = null; };
  function skip() { if (!chip) return 0; fast = 1; skips++; const q = me(); q.n = (q.n || 0) + 1; H.save(); show(0); Sound.start(); Sound.noise(0, .22, .06, 900, 2600, { wet: .2 }); t0 = G.gt; step?.(); return 1; }
  function tick(dt) { if (chip && card()) show(0); if (step) idle = 0; else if ((idle += dt) > .45) show(0); if (!step && fast && G.gt - t0 > 1.6) { fast = 0; last = null; } if (!step && lines.length && G.gt - t0 > 2.6) flush(); }

  // ---------- ponuka: komu rozhovory prekážajú, tomu to Fibs vybaví ----------
  const due = () => { const q = S().br; return !!q && !q.on && !H.post.guest && ((q.n || 0) >= 3 && !q.q || (q.n || 0) >= 12 && q.q === 1 && H.kin.total() > (q.w ?? H.kin.total() - 20) + 9); /* druhý raz až o desať výhier: inak to znie, akoby prvá odpoveď neplatila */ };
  async function offer() {
    const q = me(), again = q.q; q.q = (q.q || 0) + 1; q.w = H.kin.total(); H.save(); mute = 1; try { pose('advise', 9); say(again ? 'Still skipping. My offer stands. Short stories?' : 'You skip when people talk. Shall I tell them to keep it short?', 30); await wait(.7); const v = await H.ask(['Keep it short', 'one line each'], ['Let them talk', 'I was in a hurry']); set(!v); pose(v ? 'happy' : 'kind', 4); say(v ? 'Good. Some of them have been practising.' : 'Done. One line each. The rest waits in your book.', 3.6); await wait(2.2); } finally { mute = 0; }
  }
  // päť scén, na ktorých stojí celý príbeh, sa neskracuje ani tomu, kto chce krátke príbehy (preskočiť sa dajú aj tie)
  async function whole(f) { big++; many = 1; try { return await f(); } finally { big--; } }
  const set = v => { me().on = v ? 1 : 0; H.save(); };

  // ---------- kniha: čo si preskočil, to si môžeš prečítať ----------
  const id = w => { const l = H.lane.FOLK, n = String(w).toLowerCase().split(',')[0]; if (['fibs', 'truly', 'vera', 'mabel', 'barn', 'moss', 'wren', 'otto', 'juno'].includes(n)) return n; return { barnaby: 'barn', 'captain moss': 'moss' }[n] || Object.keys(l).find(k => H.lane.who(k)?.name?.toLowerCase() === n) || 'fibs'; };
  function strip() {
    const l = S().br?.l || []; if (!l.length) return null; const { h, img, fold } = H.B.ui, talk = o => { let was = ''; return h('div', 'skp', ...o.l.map(([w, t]) => { const k = id(w), same = k === was; was = k; return h('p', same ? 'sm' : '', same ? null : img('face_' + k, H.lane.who(k)?.name || k), h('span', '', t)); })); };
    return fold('What you skipped', l.length, h('div', 'skl', ...[...l].reverse().map(talk)));
  }
  return { start, whole, short, line, asked, tail, at, off, skip, tick, due, offer, set, strip, note: (w, t) => { if (!tut()) { lines.push([w, t]); cut++; t0 = G.gt; } }, get on() { return on(); }, get rush() { return on() || (S().br?.z || 0) > 2; }, /* tri posledné rozhovory preskočené: tento hráč chce hlavne hrať */ get busy() { return !!mute; }, get fast() { return fast; }, get chip() { return chip; }, set mute(v) { mute = v; }, get n() { return S().br?.n || 0; } };
};
