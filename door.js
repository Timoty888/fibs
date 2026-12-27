// Dvere do hry na vlastnej adrese. V prehliadači ukážu rozsvietené mesto a poradia, ako si hru pridať na plochu.
// Keď je hra spustená z ikony, dvere sa neukážu vôbec.
(() => {
  const nav = navigator, ua = nav.userAgent, $ = id => document.getElementById(id);
  const app = nav.standalone === true || matchMedia('(display-mode: standalone)').matches || /[?&]app\b/.test(location.search); // „fullscreen“ sem nepatrí: hlási ho aj obyčajný prehliadač roztiahnutý na celú obrazovku
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1), android = /Android/.test(ua);
  const inside = /FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|TikTok|musical_ly|Line\//.test(ua) || (ios && !/Safari\//.test(ua)); // prehliadač vnútri inej apky nevie pridať ikonu
  if (app) document.documentElement.classList.add('app');

  // Postup z prehliadača do ikony. iPhone (od iOS 17.2) pri pridaní na plochu skopíruje z prehliadača iba cookies, uloženú hru nie,
  // preto si hra v Safari drží stlačený postup aj v nich. Ikona si ho pri prvom spustení vezme a cookies hneď zmaže.
  const CK = 'fpk', KEEP = ['fp_save2', 'fp_pals', 'fp_mail', 'fp_me'], PART = 3400;
  const jar = () => { const o = {}; for (const q of document.cookie.split('; ')) { const i = q.indexOf('='); if (i > 0) o[q.slice(0, i)] = q.slice(i + 1); } return o; };
  const cook = (k, v) => { document.cookie = `${k}=${v}; path=${location.pathname.replace(/[^/]*$/, '')}; max-age=${v ? 604800 : 0}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`; };
  const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
  const wipe = () => { for (const k in jar()) if (/^fpk\d*$/.test(k)) cook(k, ''); };
  let packed = ''; const os = /iPhone OS (\d+)_(\d+)/.exec(ua), stays = !app && os && +os[1] + os[2] / 100 < 17.02; /* staršie iPhony cookies do ikony nekopírujú: povie sa to vopred */
  async function pack() {
    try {
      const s = localStorage.getItem('fp_save2'); if (!s) { packed = ''; if (/fpk=/.test(document.cookie)) wipe(); return; } if (s === packed || typeof CompressionStream !== 'function') return; packed = s;
      const text = async l => { const o = {}; for (const k of l) { const v = localStorage.getItem(k); if (v) o[k] = v; } const u = await pipe(new TextEncoder().encode(JSON.stringify(o)), CompressionStream); let t = ''; for (const x of u) t += String.fromCharCode(x); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
      let t = await text(KEEP); if (t.length > PART * 2) t = await text(['fp_save2']); wipe(); if (t.length > PART * 2) return; /* cookies idú s každou požiadavkou a servery odmietajú hlavičku nad 8 kB: radšej postup neprenesie, než by sa hra neotvorila */
      const n = Math.ceil(t.length / PART); for (let i = 0; i < n; i++) cook(CK + i, t.slice(i * PART, i * PART + PART)); cook(CK, n + '.' + t.length);
    } catch (e) {}
  }
  async function unpack() {
    const j = jar(), [n, len] = (j[CK] || '').split('.').map(Number); if (!n) return;
    try {
      if (localStorage.getItem('fp_save2') === null) {
        let t = ''; for (let i = 0; i < n; i++) t += j[CK + i] || ''; if (t.length !== len) throw 0;
        const b = atob(t.replace(/-/g, '+').replace(/_/g, '/')), o = JSON.parse(new TextDecoder().decode(await pipe(Uint8Array.from(b, c => c.charCodeAt(0)), DecompressionStream)));
        if (JSON.parse(o.fp_save2).seen && localStorage.getItem('fp_save2') === null) { for (const k of KEEP) if (o[k]) localStorage.setItem(k, o[k]); wipe(); return location.reload(); }
      }
    } catch (e) {} wipe();
  }
  if (ios) { if (app) unpack(); else { setInterval(pack, 8000); document.addEventListener('visibilitychange', pack); addEventListener('load', pack); } }

  // názvy tlačidiel sú v jazyku telefónu, presne ako ich píše Apple
  // kde je Zdieľať: Safari 27 ho schoval do ponuky vľavo od adresy, Safari 26 pod tri bodky, Chrome ho má vpravo v riadku s adresou
  const PM = '<svg class="pm" viewBox="0 0 24 24"><rect x="4" y="3.5" width="16" height="9" rx="2.2"/><path d="M4 16.800h16M4 20.800h11"/></svg>', safari = +(/Version\/(\d+)/.exec(ua) || [])[1] || 0;
  const L = {
    en: { sub: 'Free. Straight on your home screen.', share: ['Tap <b>Share</b>', 'Can’t see it? Tap ••• next to the address first.'], page: `Can’t see it? First tap the icon with lines ${PM} on the left of the address.`, chrome: 'It is on the right of the address bar.', add: ['Choose <b>Add to Home Screen</b>', 'It is a little further down the list.'], ok: ['Tap <b>Add</b>', 'Then open the game from its icon.'], menu: ['Tap <b>⋮</b> at the top', 'That is the menu of your browser.', 'Tap <b>☰</b> at the bottom'], inst: ['Choose <b>Add to Home screen</b>', 'Some phones say Install app.'], out: ['Open this page in <b>Safari</b>', 'This window can’t add icons. Copy the link and paste it there.'], outA: ['Open this page in <b>Chrome</b>', 'This window can’t add icons. Copy the link and paste it there.'], copy: 'Copy the link', copied: 'Copied!', install: 'Install the game', here: 'Play here for now', only: 'Your town will stay in this browser.', scan: ['Play it on your phone', 'Point your phone’s camera at the code.'], play: 'Play on this computer' },
    sk: { sub: 'Zadarmo a rovno na tvojej ploche.', share: ['Ťukni na <b>Zdieľať</b>', 'Nevidíš ho? Najprv ťukni na ••• vedľa adresy.'], page: `Nevidíš ho? Najprv ťukni na ikonku s čiarkami ${PM} vľavo od adresy.`, chrome: 'Je vpravo v riadku s adresou.', add: ['Vyber <b>Pridať na plochu</b>', 'Je o kúsok nižšie v zozname.'], ok: ['Ťukni na <b>Pridať</b>', 'Hru potom spúšťaj z jej ikony.'], menu: ['Ťukni hore na <b>⋮</b>', 'To je ponuka tvojho prehliadača.', 'Ťukni dole na <b>☰</b>'], inst: ['Vyber <b>Pridať na plochu</b>', 'Niekde je tam Inštalovať aplikáciu.'], out: ['Otvor túto stránku v <b>Safari</b>', 'Toto okno nevie pridať ikonu. Skopíruj odkaz a vlož ho tam.'], outA: ['Otvor túto stránku v <b>Chrome</b>', 'Toto okno nevie pridať ikonu. Skopíruj odkaz a vlož ho tam.'], copy: 'Skopírovať odkaz', copied: 'Skopírované!', install: 'Nainštalovať hru', here: 'Zatiaľ hrať tu', only: 'Tvoje mesto potom ostane v tomto prehliadači.', scan: ['Zahraj si ju v mobile', 'Namier na kód fotoaparát telefónu.'], play: 'Hrať v počítači' },
    cs: { sub: 'Zdarma a rovnou na tvé ploše.', share: ['Klepni na <b>Sdílet</b>', 'Nevidíš ho? Nejdřív klepni na ••• vedle adresy.'], page: `Nevidíš ho? Nejdřív klepni na ikonku s čárkami ${PM} vlevo od adresy.`, chrome: 'Je vpravo v řádku s adresou.', add: ['Vyber <b>Přidat na plochu</b>', 'Je o kousek níž v seznamu.'], ok: ['Klepni na <b>Přidat</b>', 'Hru pak spouštěj z její ikony.'], menu: ['Klepni nahoře na <b>⋮</b>', 'To je nabídka tvého prohlížeče.', 'Klepni dole na <b>☰</b>'], inst: ['Vyber <b>Přidat na plochu</b>', 'Někde je tam Instalovat aplikaci.'], out: ['Otevři tuto stránku v <b>Safari</b>', 'Toto okno neumí přidat ikonu. Zkopíruj odkaz a vlož ho tam.'], outA: ['Otevři tuto stránku v <b>Chrome</b>', 'Toto okno neumí přidat ikonu. Zkopíruj odkaz a vlož ho tam.'], copy: 'Zkopírovat odkaz', copied: 'Zkopírováno!', install: 'Nainstalovat hru', here: 'Zatím hrát tady', only: 'Tvé město pak zůstane v tomto prohlížeči.', scan: ['Zahraj si ji v mobilu', 'Namiř na kód fotoaparát telefonu.'], play: 'Hrát v počítači' }
  }, lang = (nav.language || 'en').slice(0, 2), T = L[lang] || L.en;
  const I = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 14.500V3.500M8.300 7 12 3.300 15.700 7M8 10.500H6.500a1.500 1.500 0 0 0-1.500 1.500v7a1.500 1.500 0 0 0 1.500 1.500h11a1.500 1.500 0 0 0 1.500-1.500v-7a1.500 1.500 0 0 0-1.500-1.500H16"/></svg>',
    add: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.200"/><path d="M12 8.300v7.400M8.300 12h7.400"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="m5.500 12.700 4.200 4.200 8.800-9.600"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="3.400"/></svg>',
    bars: '<svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg>', /* prehliadač v Samsungu má ponuku dole a tri čiarky */
    out: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="m15.700 8.300-2.300 5.100-5.100 2.300 2.300-5.100z"/></svg>'
  };
  const step = (ic, t, i) => `<li style="--i:${i}"><i class="b${i}">${I[ic]}</i><span>${t[0]}<small>${t[1]}</small></span></li>`;

  // zdržanlivý klik na ikonu Androidu: prehliadač dovolí inštaláciu jedným tlačidlom
  let offer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; paint(); });
  let paint = () => {};

  // obrázok, ktorý iPhone ukáže hneď po ťuknutí na ikonu, kým sa hra nenačíta
  function splash(im) { try { const d = devicePixelRatio || 1, w = Math.min(screen.width, screen.height) * d, h = Math.max(screen.width, screen.height) * d, c = document.createElement('canvas'), g = c.getContext('2d'), s = w * .34, x = (w - s) / 2, y = (h - s) / 2 - h * .03; c.width = w; c.height = h; g.fillStyle = '#06041a'; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w / 2, y + s / 2, 0, w / 2, y + s / 2, w * .62); q.addColorStop(0, 'rgba(150,70,240,.42)'); q.addColorStop(1, 'rgba(6,4,26,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.beginPath(); g.roundRect(x, y, s, s, s * .225); g.clip(); g.drawImage(im, x, y, s, s); const l = document.createElement('link'); l.rel = 'apple-touch-startup-image'; l.media = '(orientation: portrait)'; l.href = c.toDataURL('image/png'); document.head.append(l); } catch (e) {} }

  window.fpDoor = (G, start, seen) => {
    if (app) { if (!seen) return false; start(); return true; } // z ikony: kto už hral, je hneď v meste
    let been = 0; try { been = sessionStorage.getItem('fp_in'); } catch (e) {} /* Safari so zakázanými cookies hodí chybu */ if ((ios || android) && been) return false; /* na počítači je kód pre mobil po každom otvorení */
    const { sc, SPOTS, town } = G, d = $('door'), phone = ios || android; G.story.stage0(); $('ui').classList.add('atdoor');
    const lit = () => { for (const q of [...SPOTS, ...town.lamps]) { q.on = q.res = 1; q.t = 2; if (q.type === 'w' && !q.who) q.who = Math.random() < .2 ? 2 : Math.random() < .75 ? 1 : 0; } Object.assign(town, { full: 1, wheelTo: 1, clockTo: 1, dirty: 1, step: 6 }); };
    lit(); Object.assign(sc, { dim: 1, al: 1, eyes: 0, near: 0, boat: 1, pz: 1, px: 0, py: 0 }); sc.orb = G.WIDE ? null : { boat: 1, x: 0, y: 0, r: 104, q: 1, ember: 0, dead: 0, a: 1, k: 1, ringT: 0 }; Sound.energy = .6; Sound.quiet(1, 1);
    const im = new Image(); im.onload = () => { if (ios) splash(im); }; im.src = 'icon-512.png';
    paint = () => {
      let h = `<div class="top"><img src="icon-512.png" alt="" width="84" height="84"><p><b>Fibs &amp; Promises</b><span>${T.sub}</span></p></div>`;
      if (!phone) h += `<div class="qr"><img src="qr.svg" alt="${location.host + location.pathname}"><p><b>${T.scan[0]}</b><span>${T.scan[1]}</span></p></div><button class="cta" id="dplay">${T.play}</button>`;
      else if (offer) h += `<button class="cta" id="dinst">${T.install}</button>`;
      else if (inside) h += `<ol>${step('out', ios ? T.out : T.outA, 0)}</ol><button class="cta" id="dcopy">${T.copy}</button>`;
      else if (ios) h += `<ol>${step('share', [T.share[0], /CriOS/.test(ua) ? T.chrome : safari > 26 ? T.page : T.share[1]], 0)}${step('add', T.add, 1)}${step('ok', T.ok, 2)}</ol>`;
      else h += `<ol>${/SamsungBrowser/.test(ua) ? step('bars', [T.menu[2], T.menu[1]], 0) : step('menu', T.menu, 0)}${step('add', T.inst, 1)}</ol>`;
      if (phone) h += `<button class="plain" id="dplay">${T.here}${stays ? `<small>${T.only}</small>` : ''}</button>`; $('dcard').innerHTML = h;
      $('dplay').onclick = () => { Sound.start(); try { sessionStorage.setItem('fp_in', 1); } catch (e) {} open(); };
      if ($('dcopy')) $('dcopy').onclick = async e => { const u = location.origin + location.pathname; try { await nav.clipboard.writeText(u); } catch (x) { const t = document.createElement('textarea'); t.value = u; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } e.target.textContent = T.copied; };
      if ($('dinst')) $('dinst').onclick = async () => { const o = offer; offer = null; o.prompt(); await o.userChoice.catch(() => {}); };
    };
    let on = 1; const title = () => { G.words = []; if (!on || !$('dtitle').offsetWidth) return; if (G.WIDE) G.word('FIBS & PROMISES', 0, 1.12, 6, { hold: 1, free: 1, max: 2200, dom: $('dt1') }); else { G.word('FIBS &', 0, 1.24, 6, { hold: 1, free: 1, dom: $('dt1') }); G.wait(.22).then(() => on && G.word('PROMISES', 0, 1.3, 6, { hold: 1, free: 1, max: 1190, dom: $('dt2') })); } };
    const open = () => { on = 0; const f = $('fade'); f.classList.add('on'); setTimeout(() => { d.classList.remove('on'); $('ui').classList.remove('atdoor'); G.reset(); G.words = []; start(); f.classList.remove('on'); }, 300); };
    let rt = 0, wide = G.WIDE; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (on && wide !== G.WIDE) { wide = G.WIDE; title(); } }, 350); }); /* telefón sa otočil: nápis má iné riadky */ addEventListener('appinstalled', () => { offer = null; });
    d.classList.toggle('desk', !phone); d.classList.add('on'); paint(); title(); (async () => { while (on) { G.firework(); await G.wait(1.1 + Math.random() * 1.6); } })(); return true;
  };

  // súbory hry ostanú v telefóne, takže beží aj bez internetu; nová verzia sa použije pri ďalšom spustení
  if ('serviceWorker' in nav && /^https:|^http:\/\/localhost/.test(location.href)) addEventListener('load', async () => {
    // Stiahnutá nová verzia sa použije hneď, keď hráč stojí na úvodnej obrazovke alebo sa vráti do mesta po prestávke. Uprostred levelu nikdy.
    const sw = nav.serviceWorker, had = !!sw.controller, on = (id, c) => $(id).classList.contains(c), start = () => on('tap', 'on') || on('door', 'on'), town = () => on('ui', 'town') && !on('ui', 'film') && !on('sheet', 'on'); let gone = 0, back = 0, away = 0, asked = Date.now(), r = null;
    const free = () => start() || (Date.now() - back < 4000 && town()), use = w => { if (w && had && free()) w.postMessage('now'); }, see = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') use(w); });
    sw.addEventListener('controllerchange', () => { if (had && !gone && free()) { gone = 1; location.reload(); } });
    /* prvá návšteva: 22 MB pre hranie bez internetu počká, kým je na obrazovke úvod; inak sa delí o rýchlosť s tým, na čo hráč čaká */
    if (!had) for (let i = 0; i < 150 && !start(); i++) await new Promise(q => setTimeout(q, 200));
    try { r = await sw.register('sw.js'); use(r.waiting); see(r.installing); r.addEventListener('updatefound', () => see(r.installing)); { let n = 0; const t = setInterval(() => { use(r.waiting); if (++n > 60 || gone) clearInterval(t); }, 1000); } /* malá zmena sa stiahne skôr, než sa ukáže úvodná obrazovka */ if (had) await r.update(); } catch (e) {}
    document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return; } if (Date.now() - away > 60000) back = Date.now(); use(r?.waiting); if (Date.now() - asked > 300000) { asked = Date.now(); r?.update().catch(() => {}); } });
  });
  // mobil držal hru otvorenú na pozadí celé hodiny: v meste začne nový deň načisto, s privítaním a s tým, čo priniesla noc; rozohraný level ostane, kde bol
  { let t = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { t = Date.now(); return; } const u = $('ui').classList; if (t && Date.now() - t > 3 * 36e5 && u.contains('town') && !u.contains('street') && !u.contains('film') && !$('sheet').classList.contains('on')) location.reload(); }); }

  // hra na ploche: telefón nemá mazať postup ani stiahnuté súbory, keď mu dochádza miesto alebo keď sa dlho nehrá (webkit.org, Updates to Storage Policy)
  if (app) try { nav.storage?.persist?.().catch(() => {}); } catch (e) {}

  // displej nezhasne, kým hráč premýšľa
  let lock = null; const awake = async () => { if (!app || document.hidden || lock) return; try { lock = await nav.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } catch (e) {} };
  addEventListener('pointerup', awake); document.addEventListener('visibilitychange', () => { if (!document.hidden) awake(); });
})();
