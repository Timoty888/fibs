'use strict';
// Stôl, za ktorým hráč sedí. Štyri roky za ním nikto nesedel: mosadz zelená, políčka puknuté, v rohoch pavučiny a štyri prázdne lôžka po kameňoch.
// Kto od hráča niečo dostal, ten mu opraví kúsok stola: štyria hlavní ľudia vsadia do rohov každý svoj kameň, uličky vyčistia políčka a rám, mólo a druhý breh lavicu.
// Komu hráč sľub porušil, ten si kameň nechá a roh ostane prázdny, kým to hráč nenapraví. Pravidlá hry to nemení ani o vlások.
// Obrázky board_old.webp a bench_old.webp: blender/table_ruin.py. Uložené: S.dk = [kamene v rohoch (bity), opravené kúsky 0 až 30, komu už Fibs kameň pripomenula (bity)].
window.makeDesk = (G, H) => {
  const { $, sc, P, rnd, wait, tween, C } = G, S = () => H.S, TOP = 18, ALL = 30, N = 9, WHO = ['mabel', 'barn', 'moss', 'fibs'];
  const KS = ['bak', 'clk', 'sea', 'pier', 'far'], FULL = [15, ALL];
  const goal = () => { const s = S(); if (!s || H.post?.guest) return FULL; let b = 0; WHO.forEach((id, i) => { if ((s.lv || 0) > i && s.word?.[id] !== -1) b |= 1 << i; }); return [b, KS.reduce((n, k) => n + Math.min(6, H.lane.count(k)), 0)]; };
  const STONE = ['Mabel\u2019s stone', 'Barnaby\u2019s stone', 'Moss\u2019s stone', 'My stone. Do not ask where from.'], KEPT = ['Mabel kept her stone', 'Barnaby kept his stone', 'Moss kept his stone'];
  // čo o kameni povie jeho majiteľ potom v meste
  const TELL = ['The red stone in your table was on my gran\u2019s best hat. She wore it to argue.', 'The green stone in your table is from my first clock. It ran backwards. I still miss it.', 'Yellow stone in your table? Came out of a fish. Did not ask the fish.'];
  // kto začína nový kus stola: jeho tvár a tri slová pri mieste, ktoré práve opravil
  const BY = { 1: ['wren', 'Wren scrubbed your table'], 7: ['otto', 'Otto oiled your table'], 13: ['juno', 'Juno polished your table'], 19: ['moss', 'Moss is fixing your bench'], 25: ['truly', 'Truly measured your table twice'] };
  const DONE = { 18: ['juno', 'I did the last bit of your table! While running past! Did you see? Nobody saw!'], 30: ['truly', 'Your bench is straight now. I sat on it to be sure. Then I sat on it because it was nice.'] };

  // ---------- poradie opráv: štyri rohy majú vlastné čísla 1 až 4, ostatné polia idú od roha svojej uličky ďalej ----------
  const CO = [[0, 0], [0, N - 1], [N - 1, N - 1], [N - 1, 0]], order = (() => { // 9 x 9 = sedem políčok a rám okolo
    const o = Array.from({ length: N }, () => Array(N).fill(0)), all = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const k = CO.findIndex(([a, b]) => Math.hypot(r - a, c - b) < 2.3); if (k >= 0) o[r][c] = k + 1; else all.push([r, c]); }
    let n = 5; for (const k of [0, 1, 2]) { const [a, b] = CO[k], l = all.sort((p, q) => Math.hypot(p[0] - a, p[1] - b) - Math.hypot(q[0] - a, q[1] - b)).splice(0, Math.ceil(all.length / (3 - k))); l.forEach(([r, c], i) => { o[r][c] = n + Math.floor(i / l.length * 6); }); n += 6; } return o;
  })();
  let old = null, oldB = null, map = null, val = null, hot = 0, busy = 0; const cr = [0, 0, 0, 0]; // val = opravené kúsky, cr = kamene v rohoch, 0 až 1
  const FS = HEAD + LIGHTS + `in vec2 vq,vuv,vw; in vec4 vc,vp; uniform sampler2D T,O,M,N; uniform vec4 cr; uniform float pr,ho,bx;
  void main(){ float n=texture(N,vuv*(bx>.5?vec2(3.,.5):vec2(1.6))).g*.6+texture(N,vuv*(bx>.5?vec2(9.,1.4):vec2(5.))).b*.4; n=clamp((n-.25)*2.,0.,1.); float k;
   if(bx>.5) k=smoothstep(0.,.10,pr*1.35-vuv.x-n*.2); else { vec2 e=abs(vuv-.5); vec2 j=max(e.x,e.y)>.45?(texture(N,vuv*7.).gb-.5)*.09:vec2(0.); /* na ráme je hranica starého a nového roztrhaná, medzi políčkami rovná */ float id=texelFetch(M,ivec2(clamp(vuv+j,0.,.999)*72.),0).r*255./8.; float q=id<1.5?cr.x:id<2.5?cr.y:id<3.5?cr.z:id<4.5?cr.w:pr+5.-id; k=smoothstep(n*.7,n*.7+.3,q); }
   vec4 t=mix(texture(O,vuv),texture(T,vuv),k); float a=t.a; vec3 b=a>.001?pow(min(t.rgb/a,1.),vec3(2.2)):vec3(0.); vec3 c=b*vc.rgb+vp.x+vec3(2.2,1.4,.5)*k*(1.-k)*4.*ho*a;
   for(int i=0;i<NL;i++){ float d=length(LP[i].xy-vw)/LP[i].z; c+=(b+.02)*LC[i]*vp.y/(1.+d*d*7.); } a*=vc.a; o=vec4(c*a,a*(1.-vp.w)); }`;
  function build() {
    G.R.P.desk ||= G.R.prog(VS, FS); const c = document.createElement('canvas'), z = 72, g = c.getContext('2d'); c.width = c.height = z; const d = g.createImageData(z, z), f = v => Math.max(0, Math.min(N - 1, Math.floor(((v + .5) / z - .5) * 7.74 + 4.5)));
    for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) { const i = (y * z + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = order[f(y)][f(x)] * 8; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); map = G.R.texture(c, { raw: true });
  }
  const one = async f => { const im = new Image(); im.src = `assets/${f}.webp`; await im.decode(); return G.R.texture(im, { mip: true, mirror: true }); };
  const corners = () => cr.every(v => v >= 1), take = b => { for (let i = 0; i < 4; i++) cr[i] = b >> i & 1; };
  async function load() { const [b, n] = goal(), q = S()?.dk; if (val === null) { val = Math.min(n, q ? q[1] : n); take(q ? q[0] & b : b); } try { if (!map && (n < ALL || !corners())) build(); if (!old && (val < TOP || !corners())) old = await one('board_old'); if (!oldB && val < ALL) oldB = await one('bench_old'); } catch (e) { console.error(e); } }
  const drop = () => { const gl = G.R.gl; if (old && val >= TOP && corners()) { gl.deleteTexture(old); old = null; } if (oldB && val >= ALL) { gl.deleteTexture(oldB); oldB = null; } };
  // namiesto R.mode('sprite', doska): kým je čo opravovať, zmieša starú a novú
  function mode(tex, bench) { const R = G.R, o = bench ? oldB : old; if (!o || !map || H.post?.guest) return R.mode('sprite', tex); R.mode('desk', tex, (gl, u) => { R.tx(1, o, u.O); R.tx(2, map, u.M); gl.uniform4f(u.cr, ...cr); gl.uniform1f(u.pr, bench ? Math.max(0, (val - TOP) / (ALL - TOP)) : val); gl.uniform1f(u.ho, hot); gl.uniform1f(u.bx, bench ? 1 : 0); }); }
  const worn = () => old && !H.post?.guest ? 1 - Math.min(1, val / TOP) : 0;

  // ---------- oprava pred očami ----------
  const cells = n => { const l = []; order.forEach((r, i) => r.forEach((v, j) => { if (v === n) l.push([(j - 4) * C * .97, G.L.by + (i - 4) * C * .97]); })); return l; };
  const spot = i => [(CO[i][1] ? 1 : -1) * 3.545 * C * .98, G.L.by + (CO[i][0] ? 1 : -1) * 3.545 * C * .98];
  function label(id, t, x, y) { const e = document.createElement('div'), i = new Image(); e.className = 'dkl'; i.src = `assets/face_${id}.webp`; i.alt = ''; const s = document.createElement('span'); s.textContent = t; e.append(i, s); $('ui').append(e); const w = e.offsetWidth / 2 + 8, W = G.W * G.S; e.style.left = Math.max(w, Math.min(W - w, (G.W / 2 + x) * G.S)) + 'px'; e.style.top = Math.min(y, G.L.by - 3.5 * 136 - 104, !G.WIDE && /^(song|dig|theory|orders|line|tea|bubbles|cards)$/.test(G.lvl.def?.job) ? G.shelfY() - 84 : 1e4) * G.S + 'px'; /* na ráme, nie cez prvý rad guliek ani cez poličku s notami */ requestAnimationFrame(() => e.classList.add('on')); setTimeout(() => e.classList.remove('on'), 3400); setTimeout(() => e.remove(), 3900); }
  const dust = at => { for (let i = 0; i < 26; i++) wait(rnd(1.3)).then(() => { const [x, y] = at[Math.random() * at.length | 0]; P(i % 3 ? 'dot' : 'flare', x + rnd(-60, 60), y + rnd(-60, 60), rnd(-50, 50), rnd(-110, -20), rnd(.5, 1.1), i % 3 ? rnd(3, 7) : rnd(14, 26), [2.3, 1.7, .8], { tw: 1, g: 60 }); }); };
  const chime = () => { [0, 4, 7].forEach((k, i) => Sound.bell(k + 7, .15 + i * .16, .045)); };
  async function begin() {
    const s = S(); if (!s || busy || H.post.guest || H.dare.guest) return; await load(); const [b, n] = goal(); let q = s.dk;
    if (!q) { const late = s.lv && (n < ALL || b !== 15); q = s.dk = late || s.lv ? [b, n, 0] : [0, 0, 0]; val = q[1]; take(q[0]); H.save(); drop(); if (late) wait(7).then(() => { if (!G.st.over) G.soon('Your table needs mending too. Everyone you help fixes a bit.', 6); }); return; } // stará uložená hra: raz to vysvetlí
    const add = b & ~q[0], kept = [0, 1, 2].find(i => (s.lv || 0) > i && s.word?.[WHO[i]] === -1 && !(q[2] >> i & 1)); if (!add && n <= val && kept === undefined) return;
    busy = 1; await wait(1.7); if (!(sc.board > .9)) { busy = 0; return; }
    if (add) for (let i = 0; i < 4; i++) if (add >> i & 1) {
      const [x, y] = spot(i); q[0] |= 1 << i; H.save(); if (TELL[i]) H.F.echo(WHO[i], TELL[i], 8); chime(); dust(cells(i + 1)); tween(.35, v => { hot = v; }); await tween(1.3, v => { cr[i] = v; }); cr[i] = 1; Sound.star(1); P('ring', x, y, 0, 0, .7, 30, [2.4, 1.7, .8], { grow: 2.6 }); P('flare', x, y, 0, 0, .8, 120, [2.6, 2, 1.1], {}); label(WHO[i], STONE[i] + (s.word?.[WHO[i]] === 2 ? ', after all' : ''), x, y - 104); await tween(.5, v => { hot = 1 - v; }); hot = 0;
    }
    if (kept !== undefined && !add) { q[2] |= 1 << kept; H.save(); const [x, y] = spot(kept); P('ring', x, y, 0, 0, .9, 24, [.5, .4, .9], { grow: 1.6 }); Sound.tock?.(); label(WHO[kept], KEPT[kept], x, y - 104); }
    if (n > val) {
      const from = val, top = from < TOP, m = Math.min(n, TOP) + 4, at = top ? cells(m) : [-90, 0, 90].map(d => [((Math.min(n, ALL) - TOP - .5) / (ALL - TOP) - .5) * G.W * .9 + d, G.L.B - 90]), c = at.reduce((a, p) => [a[0] + p[0] / at.length, a[1] + p[1] / at.length], [0, 0]), by = Object.keys(BY).map(Number).reverse().find(k => k > from && k <= n && n - k < 3 && H.F.met(BY[k][0])); if (by) { while (sc.board > .9 && !G.st.over && (G.st.played < 1 || G.saying || G.st.busy)) await wait(.4); /* nápis až po prvom ťahu, keď nikto nehovorí */ if (!(sc.board > .9) || G.st.over) { busy = 0; return; } } q[1] = n; if (DONE[n]) H.F.echo(...DONE[n], 8); H.save();
      chime(); dust(at); if (by) label(...BY[by], c[0], c[1] - 40); tween(.35, v => { hot = v; }); await tween(1.5, v => { val = from + (n - from) * v; }); val = n; await tween(.5, v => { hot = 1 - v; }); hot = 0;
    }
    busy = 0; drop();
  }
  return { get busy() { return busy; }, goal, load, begin, mode, worn, order, cr, get val() { return val; }, set val(v) { val = v; }, get on() { return !!(old || oldB); } };
};
