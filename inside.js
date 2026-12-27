'use strict';
// Dnu: do opustených domov sa dá vojsť skôr, než sa opravia. Vnútri je tma a hráčova guľka je lampáš: svetlo ide za prstom a odhaľuje, čo tam po ľuďoch zostalo.
// V každom dome sú tri veci. Dve hovoria o tom, kto tam býval, tretia je stopa po niekom, kto tam v noci chodil. Kto dom najprv prezrie, vie, čo opravuje.
// Obrázky: blender/room.py a rooms.py, balí ich roompack.py (in_<dom>_w = pri svetle, in_<dom>_m = pri mesiaci). Uložené: S.ri = { číslo domu: nájdené veci ako bity }, S.rj = koľkokrát Fibs na dvere upozornila.
window.makeInside = (G, H) => {
  const { $, sc, spr, A, P, clamp, lerp, E, rnd, any, wait, say, pose, shock, spotX, spotY } = G, { h, btn } = H.B.ui, m = H.m, S = () => H.S, N = 3;
  // číslo domu v ruin.js: [obrázok, veta pri vstupe, čo sa hráč dozvedel, [miesto x, y, polomer, čo to je, čo k tomu povie Fibs]…]; posledná vec je vždy stopa
  const ROOM = {
    1: ['quiet', 'Hello? ...See. Nobody.', 'Somebody still lives here. They are waiting for the light.', [.262, .585, .053, 'Somebody behind the curtain', 'That is wind. Wind with eyes.'], [.505, .859, .076, 'Two pairs of slippers', 'Still warm. The wind has small feet.'], [.421, .527, .048, 'Bun crumbs on the sill', 'Somebody brought them buns. In the dark. A stranger.']],
    2: ['dot', 'Do not touch the kettle. I never did.', 'Aunt Dot left in a hurry. The kettle and her glasses stayed.', [.739, .599, .050, 'A warm kettle', 'Warm? Kettles do that. They remember.'], [.651, .736, .044, 'Reading glasses', 'She looked for these for a year. I said nothing.'], [.455, .739, .066, 'Half a scarf', 'Nice colour. Who would wear that? ...Stop looking at me.']],
    3: ['finch', 'Watch the wall. There is less of it.', 'The Finches and a very small Finch. They could see the boats from bed.', [.561, .735, .081, 'A cradle with orange hair in it', 'Cats have orange hair too. Some cats.'], [.216, .848, .082, 'Three paper boats', 'They never sailed. I would have noticed.'], [.809, .692, .046, 'A burnt-down candle', 'Somebody sat here at night. In front of a hole. Being a wall.']],
    4: ['tailor', 'Hold still in here. Everybody gets measured.', 'A coat nobody came back for. And one tail, on paper.', [.539, .584, .068, 'A coat nobody collected', 'It fits nobody. I tried. I mean, I imagine.'], [.259, .861, .071, 'A measuring tape', 'It says forty. Forty what? I did not ask.'], [.672, .383, .082, 'A paper pattern of a tail', 'That could be any tail. Any magnificent tail.']],
    5: ['sweet', 'It smells of nothing. That is the sad part.', 'Somebody ate all the toffee. Somebody paid for it, too.', [.349, .617, .070, 'An empty toffee jar', 'Terrible. Who would do that? And was it good? Yes.'], [.636, .876, .113, 'A trail of sweets', 'They fell. One by one. Towards the door.'], [.646, .667, .061, 'A pile of buttons', 'Buttons are money. Where I come from.']],
    7: ['toys', 'Do not say "boo". The frog falls over.', 'The toys still work. Somebody winds them up at night.', [.359, .824, .065, 'The tin frog', 'Do not look at it. It likes that.'], [.679, .836, .101, 'A train to nowhere', 'It goes round once and stops here. I like this train.'], [.500, .682, .049, 'A key with tooth marks', 'A shop full of toys should not be so quiet. Somebody thought.']],
    8: ['school', 'Sit anywhere. Not there. Anywhere but there.', 'Every sum is one too many. As if somebody is always missing.', [.422, .400, .095, 'Sums on the board', 'Two and two is five. I checked. I checked all of them.'], [.756, .686, .050, 'The school bell', 'I rang it once, in the dark. Nobody came. So I rang it twice.'], [.579, .771, .056, 'A chalk paw on a desk', 'That was somebody\'s seat. Front row. Every night.']],
    9: ['piano', 'It plays two songs. The left half and the right half.', 'The middle of the piano is gone. Somebody slept there.', [.590, .532, .104, 'A piano with no middle', 'It used to be loud. Then it was warm.'], [.254, .683, .047, 'A metronome', 'It was the only other thing awake.'], [.588, .622, .051, 'A cushion with orange hair', 'A piano hums when it is cold. You can feel it in your ears.']],
    10: ['lodge', 'Walk softly. Room seven.', 'One guest is still asleep. One guest signed with a paw.', [.491, .669, .065, 'Somebody asleep', 'Slept through the whole Hush. My hero.'], [.309, .843, .079, 'A suitcase, half packed', 'They left in a hurry. Then they left the suitcase too.'], [.693, .732, .066, 'A guest book, signed with a paw', 'One night, it says. And one night. And one night.']],
    11: ['last', 'I said do not ask. You did not ask. Fine.', 'They lit a lantern every evening. Then the days stop.', [.346, .497, .044, 'A lantern in the window', 'It was for somebody. So that they could find the way back.'], [.564, .460, .060, 'A calendar', 'They crossed out the days. Then they stopped. I would have gone on.'], [.775, .761, .077, 'Three fish at the door', 'A present. For people who wait. I know about waiting.']]
  };
  // čo povie obyvateľ, keď sa dom opraví a hráč v ňom predtým všetko našiel
  const THANK = {
    1: 'It was you with the marble! We saw you through the curtain. This is for the light.', 2: 'You found my glasses! A whole year I looked. Take this, dear.', 3: 'You looked in on the cradle. The baby wants you to have a boat. And this.', 4: 'You found the pattern? Good. Now she will have to come for the tail.', 5: 'You saw the buttons too? Every one of them is still in the jar.',
    7: 'You looked at the frog! It has not stopped jumping since.', 8: 'You saw the chalk paw? I will not wipe it off. A very good pupil.', 9: 'You found the cushion. I left it in there. It could be a cold winter.', 10: 'Somebody with a light walked past my bed. I dreamt it was morning. And it is.', 11: 'You saw our lantern? Then it worked. Somebody did come.'
  }, thanks = g => full(g) && THANK[g] || '';
  const FS = HEAD + NOISE + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T,M; uniform vec4 LI; uniform vec4 FD[3]; uniform vec3 TN; uniform float time,all,ef;
  void main(){ vec2 u=clamp(vuv,.002,.998); vec3 m=pow(texture(M,u).rgb,vec3(2.2)),w=pow(texture(T,u).rgb,vec3(2.2)); float wob=texture(N,u*1.3+vec2(time*.03,time*.02)).r-.5;
    float d=length((u-LI.xy)*vec2(1.,1.04))/LI.z*(1.+wob*.22),k=exp(-d*d*1.5)*LI.w,far=exp(-d*d*.22)*LI.w; vec3 c=m*(1.-.45*k)*vec3(.92,.95,1.12); c+=w*TN*(k*1.75+far*.16); c+=w*all*.85;
    for(int i=0;i<3;i++){ float q=length(u-FD[i].xy)/FD[i].z,g=exp(-q*q*1.7)*FD[i].w; c+=w*vec3(1.1,.95,.75)*g*(1.-all*.5)+vec3(.20,.12,.03)*g*(1.-min(1.,q)); }
    float e=smoothstep(0.,ef,vuv.x)*smoothstep(1.,1.-ef,vuv.x)*smoothstep(-.02,ef*.7,vuv.y); e=pow(e,1.8); o=vec4(c*vc.rgb*e*vc.a,e*vc.a); }`;
  let o = null, ui = null, busy = 0, pill = null, offer = 0;

  const bits = g => S().ri?.[g] || 0, cnt = g => [0, 1, 2].reduce((n, i) => n + (bits(g) >> i & 1), 0), full = g => bits(g) === 7, can = g => !!ROOM[g] && !H.ruin.has(g) && !H.post.guest && !H.dare.guest, traces = () => Object.keys(ROOM).filter(g => bits(g) & 4);
  // výrez obrazu, v ktorom izba stojí: spodok sa opiera o parapetu
  const area = () => { const y1 = G.L.B - 128 + G.L.bench - G.L.lift * sc.card, Z = G.WIDE ? y1 * 1.24 : Math.max(y1 * 1.02, G.W * 1.42); return { Z, y1 }; };
  const px = (u, v) => { const { Z, y1 } = area(); return [(u - o.cu) * Z, y1 - (1 - v) * Z]; }, uv = (x, y) => { const { Z, y1 } = area(); return [x / Z + o.cu, 1 - (y1 - y) / Z]; };

  // ---------- obrázky ----------
  async function pics(k) {
    const one = async (f, opt) => { for (let n = 0; ; n++) try { const im = new Image(); im.src = `assets/${f}.webp${n ? '?' + n : ''}`; await im.decode(); return G.R.texture(im, opt); } catch (e) { if (n > 12) throw e; await new Promise(r => setTimeout(r, 300 + n * 200)); } };
    const [w, d] = await Promise.all([one(`in_${k}_w`, { mip: true }), one(`in_${k}_m`)]); return { w, d };
  }
  const drop = t => { if (t) for (const q of [t.w, t.d]) G.R.gl.deleteTexture(q); };

  // ---------- panel: tri miesta na nájdené veci, potom čo sa hráč dozvedel ----------
  function build() {
    if (ui) return; ui = h('div', ''); ui.id = 'inui'; const b = btn('sback', () => leave(), ''); b.setAttribute('aria-label', 'Back to town'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14.500 5.500 8 12l6.500 6.500"/></svg>'; ui.append(b, h('div', 'inp')); $('map').append(ui);
  }
  function crop(k, f, D) { const e = h('i', 'ins'), w = f[2] * 2.5, z = D / w; Object.assign(e.style, { backgroundImage: `url(assets/in_${k}_w.webp)`, backgroundSize: z + 'px', backgroundPosition: `${-(f[0] * z - D / 2)}px ${-(f[1] * z - D / 2)}px` }); return e; }
  function card(cap, fin) {
    const p = ui.children[1], r = ROOM[o.g], n = cnt(o.g), T = H.ruin.title(o.g); p.className = fin ? 'inp fin' : 'inp'; const D = 54, row = h('div', 'inr', ...[0, 1, 2].map(i => { const on = bits(o.g) >> i & 1, e = on ? crop(r[0], r[3 + i], D) : h('i', 'ins q', '?'); if (i === cap && on) e.classList.add('new'); return e; }));
    if (!fin) return p.replaceChildren(h('b', '', T[0].toUpperCase() + T.slice(1)), row, h('span', '', cap >= 0 ? r[3 + cap][3] : n ? `${N - n} more to find` : 'Your marble is the light. Move it.'));
    const nxt = S().rn === o.g; p.replaceChildren(h('b', '', T[0].toUpperCase() + T.slice(1)), row, h('span', '', r[2]), nxt ? btn('cta', () => leave(), 'Back to town') : btn('cta', () => { S().rn = o.g; H.save(); Sound.tock?.(); leave(1); }, 'Mend it next'));
  }

  // ---------- dnu a von ----------
  async function enter(g) {
    if (o || busy || !can(g) || !m.on || m.sheet) return; busy = 1; hide(); m.sheet = 3; m.v = 0; m.drag = null; document.querySelectorAll('.mini').forEach(e => e.remove()); $('say').classList.remove('on'); build(); const r = ROOM[g], x = spotX({ u: H.ruin.L[g][0] }), y = spotY({ v: .80 });
    Sound.noise(0, .7, .09, 260, 900, { q: 6, wet: .4 }); Sound.tone(92, .05, .5, .05, { to: 138 }); Sound.quiet(.25, 1); G.R.P.room ||= G.R.prog(VS, FS); const t = sc.twin;
    o = { g, x, y, on: 0, k: 0, t: 0, cu: .5, tx: 0, all: 0, li: [.5, .5], to: null, st: 0, hot: [0, 0, 0], fx: [0, 1, 2].map(i => bits(g) >> i & 1), last: 0, dim: sc.dim, r: t?.r || 50, from: t ? [t.x, t.y - G.L.lift * sc.card] : [G.L.fx, G.L.fy], fly: 0 }; card(); $('map').classList.add('in');
    let tx; try { tx = await pics(r[0]); } catch (e) { console.error(e); busy = 0; return leave(); } if (!o) return drop(tx); o.tex = tx; o.on = 1; if (sc.twin) sc.twin.a = 0; Sound.clink(.6); pose('l_r', 3); await wait(.9); busy = 0; if (o) { say(full(g) ? 'You have seen it all. So have I.' : r[1], 4); if (full(g)) card(0, 1); }
  }
  async function leave(mend) {
    if (!o || busy === 2) return; busy = 2; const q = o, g = o.g; q.on = 0; q.to = null; $('map').classList.remove('in'); $('say').classList.remove('on'); Sound.quiet(1, 1.5); Sound.noise(0, .4, .08, 700, 200, { wet: .3 }); Sound.land(.3, 0); await wait(.6); if (sc.twin) sc.twin.a = 1; drop(q.tex); o = null; busy = 0; m.sheet = 0; sc.dim = q.dim; if (!m.on) return; H.nx.pins();
    if (mend) { H.ruin.mark(g); shock(spotX({ u: H.ruin.L[g][0] }), spotY({ v: .8 }), 8, 500); } remark(mend, g);
  }
  // stopy sa sčítajú: po druhej si niečo všimne Mabel, po štvrtej Barnaby, po šiestej to Fibs prizná
  function remark(mend, g) {
    const n = traces().length, s = S(), k = s.rk || 0, w = [[2, 'mabel', 'Crumbs in one house. Orange hair in another. Somebody looked in on them, Keeper. All that time.'], [4, 'barn', 'I have a list of what was stolen from the empty houses. It is a short list. It says "toffee". It also says "paid".'], [6, 'fibs', 'Fine. Every house. Every night. I was checking if anybody was still there. That is all.']][k];
    if (w && n >= w[0] && (w[1] === 'fibs' || H.F.met(w[1]))) { s.rk = k + 1; H.save(); if (w[1] === 'fibs') { pose('kind', 7); say(w[2], 7); } else H.F.echo(w[1], w[2], 9); return; }
    if (mend) { pose('kind', 4); say(any(['Good. That one has waited politely.', 'Next, then. It has been very brave about it.', 'I knew you would pick it.']), 4); }
  }

  // ---------- svetlo ide za prstom ----------
  const down = p => { if (!o || !o.on || busy) return; o.to = [p.x, p.y]; Sound.tick(clamp(p.x / 600, -1, 1)); }, move = p => { if (o?.to) o.to = [p.x, p.y]; }, up = () => { if (o) o.to = null; };
  async function got(i) {
    const g = o.g, r = ROOM[g], f = r[3 + i], [x, y] = px(f[0], f[1]), r_ = f[2] * area().Z; (S().ri ||= {})[g] = bits(g) | 1 << i; H.save(); o.fx[i] = 1; o.last = 0; o.st = 0; Sound.star(cnt(g) - 1); Feel.buzz(18); shock(x, y, 8, 480); for (let j = 0; j < 22; j++) { const a = rnd(6.28), v = rnd(60, 240); P(j % 2 ? 'flare' : 'dot', x + Math.cos(a) * r_ * .7, y + Math.sin(a) * r_ * .7, Math.cos(a) * v, Math.sin(a) * v - 40, rnd(.5, 1.3), j % 2 ? rnd(12, 26) : rnd(4, 8), [2.3, 1.6, .7], { tw: 1, drag: 1.6, g: 30 }); }
    card(i); pose(i === 2 ? any(['l_r', 'l_u']) : any(['kind', 'l_u', 'advise']), 4); say(f[4], 5); if (!full(g)) return; const q = o; q.done = 1; await wait(2.2); if (o !== q || !q.on) return; q.to = null; q.lit = 1; Sound.wake?.(); await wait(Math.max(1.4, f[4].length * .062 - 1)); /* kým je izba celá osvetlená, dá sa veta dočítať */ if (o === q && q.on) $('say').classList.remove('on'); if (o === q && q.on) card(-1, 1);
  }
  function tick(dt) {
    if (pill) place(); if (!o) return false; o.t += dt; o.k = clamp(o.k + (o.on ? dt / .9 : -dt / .5)); o.fly = clamp(o.fly + (o.on ? dt / 1.1 : 0)); o.all = lerp(o.all, o.lit ? 1 : 0, 1 - Math.exp(-dt * 1.6)); sc.dim = lerp(o.dim, .55, E.io(o.k)); if (!o.on || o.fly < 1) return true; const { Z } = area();
    // naležato je izba celá v obraze, na výšku sa obraz posúva za svetlom
    if (o.to) { const [x, y] = o.to; const dead = G.W * .15, half = G.WIDE ? 0 : Math.max(0, .5 - G.W * .5 / Z + .04); if (!G.WIDE) { const ov = Math.abs(x) > dead ? (Math.abs(x) - dead) / (G.W * .5 - dead) * Math.sign(x) : 0; o.v = lerp(o.v || 0, ov * .95, 1 - Math.exp(-dt * 8)); o.cu = clamp(o.cu + o.v * dt, .5 - half, .5 + half); } const [u, v] = uv(x, y - 100); /* vec je nad prstom a guľka nad vecou, nič nezakrýva */ o.goal = [clamp(u, .03, .97), clamp(v, .08, .95)]; } else { o.v = 0; }
    const gl = o.goal || o.li, f = 1 - Math.exp(-dt * 11); o.li[0] += (gl[0] - o.li[0]) * f; o.li[1] += (gl[1] - o.li[1]) * f; if (o.done) return true; if (o.goal) o.last += dt;
    // čo je chvíľu vo svetle, to sa ukáže
    let best = -1, bd = 9; ROOM[o.g].slice(3).forEach((q, i) => { if (o.fx[i]) return; const d = Math.hypot(q[0] - o.li[0], q[1] - o.li[1]) / Math.max(.055, q[2] * 1.05); if (d < 1 && d < bd) { bd = d; best = i; } }); for (let i = 0; i < 3; i++) { const on = i === best && o.goal; const was = o.hot[i]; o.hot[i] = clamp(was + (on ? dt / .55 : -dt / .4)); if (on && (was * 5 | 0) < (o.hot[i] * 5 | 0)) Sound.bell(3 + (o.hot[i] * 5 | 0) * 2, 0, .04); if (o.hot[i] >= 1 && !o.fx[i]) got(i); }
    return true;
  }

  // ---------- kreslenie ----------
  function draw() {
    if (!o || o.k < .002) return; const R = G.R, e = E.io(o.k), t = G.time, UP = 104; R.oy = 0; R.mode('sprite', G.T.fx); spr(A.white, 0, G.H / 2, G.W, G.H, 0, [.0012, .0010, .004], e); if (!o.tex) return; const { Z, y1 } = area(), z = lerp(.72, 1, E.out(o.k)), cx = -(o.cu - .5) * Z, cy = y1 - Z / 2, fl = .95 + .03 * Math.sin(t * 7.1) + .03 * Math.sin(t * 11.7), r = ROOM[o.g];
    const X = lerp(o.x, cx, e), Y = lerp(o.y, cy, e), a = e, [lx, ly] = px(...o.li), fk = E.io(o.fly), mx = lerp(o.from[0], lx, fk), my = lerp(o.from[1], ly - UP, fk) - Math.sin(fk * Math.PI) * 120 + Math.sin(t * 2) * 5;
    R.mode('room', o.tex.w, (gl, u) => { R.tx(1, o.tex.d, u.M); gl.uniform1f(u.time, t); gl.uniform1f(u.all, o.all * (.95 + .05 * fl)); gl.uniform1f(u.ef, G.WIDE ? .17 : .045); gl.uniform3f(u.TN, 1.12, 1.0, .86); gl.uniform4f(u.LI, (mx - X) / Z + .5, (my + UP * fk - Y) / Z + .5, G.WIDE ? .185 : .165, fl * fk * (1 - o.all * .4)); const fd = new Float32Array(12); r.slice(3).forEach((q, i) => fd.set([q[0], q[1], q[2] * 1.5, Math.max(o.fx[i] ? .85 : 0, o.hot[i] * .9)], i * 4)); gl.uniform4fv(u.FD, fd); }); R.quad(X, Y, Z / 2 * z, Z / 2 * z, 0, 0, 0, 1, 1, 1, 1, 1, a); R.flush();
    if (e > .9) { R.mode('sprite', G.T.fx); // prach vo svetle a slabý záblesk tam, kde niečo leží
      for (let i = 0; i < 26; i++) { const f = i * 2.399, u = ((i * .618 + t * .006 * (1 + i % 3)) % 1), v = ((i * .381 + 1 - t * .010 * (1 + i % 4) % 1) % 1 + 1) % 1, [x, y] = px(u, .08 + .84 * v), d = Math.hypot(x - mx, y - my - UP) / (Z * .19), k = Math.exp(-d * d * 1.3) * (.5 + .5 * Math.sin(t * 1.3 + f)); if (k > .03) spr(A.dot, x + Math.sin(t * .7 + f) * 12, y, 4 + i % 3 * 1.6, 4 + i % 3 * 1.6, 0, [1.5 * k, 1.1 * k, .6 * k], 1, 0, 0, 1); }
      if (!o.done) r.slice(3).forEach((q, i) => { if (o.fx[i]) return; const w = (t * .42 + i * .37) % 1, k = w < .16 ? Math.sin(w / .16 * Math.PI) * clamp(.35 + o.last * .05) : 0; if (k < .02) return; const [x, y] = px(q[0] + q[2] * .3, q[1] - q[2] * .3); spr(A.flare, x, y, 54 * k, 54 * k, t, [1.5 * k, 1.4 * k, 1.1 * k], 1, 0, 0, 1); }); }
    if (o.on || o.k > .5) { const tw = sc.twin || {}; R.mode('sprite', G.T.fx); spr(A.glow, mx, my, 210, 210, 0, [.75 * fl * fk, .50 * fl * fk, .24 * fl * fk], 1, 0, 0, 1); G.orb2({ ...tw, x: mx, y: my, r: o.r, a: 1, q: Math.max(.35 * fk, tw.q || 0), dead: (tw.dead ?? 1) * (1 - .8 * fk), show: 0, ground: 0, rot: t * .3 }); }
  }

  // ---------- pozvánka pri dome ----------
  function show(g, sec = 7) { if (!can(g)) return hide(); if (!pill) { pill = btn('', () => { const g = +pill.dataset.g; Sound.clink(.5); enter(g); }, ''); pill.id = 'inbtn'; pill.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 4h6M12 2v2M7.500 9.500 9 6h6l1.500 3.500v8L15 20H9l-1.500-2.500zM12 10.500c1.500 1.600 1.500 3.500 0 4.500-1.500-1-1.500-2.900 0-4.500z"/></svg><b></b>'; $('map').append(pill); } pill.dataset.g = g; pill.children[1].textContent = full(g) ? 'Go in again' : 'Look inside'; offer = sec; place(); pill.classList.remove('on'); void pill.offsetWidth; pill.classList.add('on'); }
  function hide() { offer = 0; pill?.classList.remove('on'); }
  function place() { if (!pill.classList.contains('on')) return; const g = +pill.dataset.g; if (!can(g) || !m.on || m.sheet || sc.lane > .02 || town.past > 0) return hide(); const w = pill.offsetWidth / 2 + 10, x = (G.W / 2 + spotX({ u: H.ruin.L[g][0] })) * G.S; if (x < -20 || x > G.W * G.S + 20) return hide(); pill.style.transform = `translate(${clamp(x, w, G.W * G.S - w).toFixed(1)}px,${(spotY({ v: G.WIDE ? .60 : .845 }) * G.S).toFixed(1)}px)`; }
  // raz za čas, keď je v meste ticho, Fibs ukáže na dvere najbližšieho domu
  function hint() { const s = S(); if ((s.rj || 0) > 1 || Object.keys(s.ri || {}).length || (s.lv || 0) < 1 || H.ruin.wins < 2 + 3 * (s.rj || 0)) return 0; const g = Object.keys(ROOM).map(Number).filter(can).sort((a, b) => Math.abs(spotX({ u: H.ruin.L[a][0] })) - Math.abs(spotX({ u: H.ruin.L[b][0] })))[0]; if (!g) return 0; const far = Math.abs(spotX({ u: H.ruin.L[g][0] })) > G.W * .36; if (far) H.to('cu', H.ruin.L[g][0], 1.4, E.io); /* dvere, o ktorých hovorí, musí byť vidno */ s.rj = (s.rj || 0) + 1; H.save(); pose('l_u', 4); say(s.rj > 1 ? 'Nobody locked these houses. I checked every door. For other reasons.' : 'That door is open. It is dark in there. You have a marble that glows.', 6); if (far) wait(1.45).then(() => { if (m.on && !m.sheet && !o) show(g, 14); }); else show(g, 14); return 1; }
  const town = G.town;
  return { ROOM, enter, leave, tick, draw, down, move, up, show, hide, hint, can, full, cnt, traces, get on() { return !!o; }, get o() { return o; }, thanks,
    strip() { const l = traces(), k = Object.keys(ROOM).filter(g => bits(g)).length; if (!k) return []; const left = Object.keys(ROOM).filter(g => !full(g) && !H.ruin.has(+g)).length; return [H.B.ui.fold('In the empty houses', `${l.length} ${l.length === 1 ? 'trace' : 'traces'}`, h('ul', 'saw notes', ...l.map(g => h('li', 'tru', h('b', '', ROOM[g][5][3]), h('span', '', ROOM[g][5][4]))), h('li', 'chg', h('span', '', (s => s.rk > 2 ? '"Every house. Every night. I was checking if anybody was still there."' : l.length ? 'Somebody was in there before you. With paws.' : 'Nothing with paws yet.')(S()) + (left ? ` ${left} more ${left === 1 ? 'house' : 'houses'} to look into.` : '')))))]; } };
};
