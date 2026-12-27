'use strict';
// Visačky: Fibs každému pri prvom stretnutí zavesí vlastnoručne napísaný lístok. Pravopis je jej.
window.makeTags = (G, H) => {
  const { $, wait, sc } = G, ID = { Mabel: 'mabel', Wren: 'wren', Barnaby: 'barn', Otto: 'otto', 'Captain Moss': 'moss', Juno: 'juno', Vera: 'vera', Truly: 'truly' }, S = () => H.S;
  let e, on = 0, tok = 0;
  const file = id => id === 'vera' && S().ve?.j !== undefined ? 'vera2' : id, has = id => id === 'fibs' || Object.values(ID).includes(id), seen = f => (S().tg || {})[f];
  const swing = () => { if (!e) return; e.classList.remove('tgs'); void e.offsetWidth; e.classList.add('tgs'); };
  // volá sa pri každej vete rozhovoru; prázdne meno = rozhovor skončil
  async function line(name) {
    const id = ID[name], my = ++tok; if (!id) { await wait(.35); if (my === tok) off(); return; } if (on || sc.bak < .5) return; const f = file(id); if (seen(f)) return; on = 1;
    if (!e) { e = document.createElement('div'); e.id = 'tag'; e.setAttribute('aria-hidden', 'true'); e.append(new Image()); $('ui').prepend(e); } const im = e.firstChild; im.src = `assets/tag_${f}.webp`; const ok = await Promise.race([im.decode().then(() => 1, () => 0), new Promise(r => setTimeout(() => r(0), 2500))]); await wait(1.0); if (!ok || !on || sc.bak < .5) { on = 0; return; }
    (S().tg ||= {})[f] = 1; H.save(); const s = G.S, w = G.WIDE ? Math.min(250, G.W * s * .3) : Math.min(196, G.W * s * .5); e.style.cssText = `width:${w}px;left:${G.WIDE ? Math.max(4, (G.W / 2 - 300) * s - w) : G.W * s - w - 6}px;top:-10px`; e.className = 'on tgs'; Sound.noise(0, .10, .08, 700, 1900); await wait(.34); Sound.tone(140, 0, .09, .14, { to: 90 }); Sound.clink(.5, .5);
  }
  function off() { if (!on) return; on = 0; if (e) e.className = 'off'; }
  return { line, off, swing, has, el(id) { if (!has(id)) return null; const i = new Image(); i.src = `assets/tag_${file(id)}.webp`; i.alt = ''; i.className = 'ptag'; return i; }, get on() { return on; } };
};
