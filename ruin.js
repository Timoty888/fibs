'use strict';
// Schátrané mesto: na začiatku sú domy zabité doskami, s dierami v strechách a v burine. Každá výhra opraví jeden kúsok:
// počas levelu sa dom nad doskou skladá podľa toho, koľko z úlohy je hotové, a výhra ho dokončí. Kto na zrúcaninu ťukne, dozvie sa o nej niečo od Fibs
// a vyberie ju ako ďalšiu. Obrázok: blender/town_ruin.py; mapa opráv (ktorý bod patrí ku ktorému kúsku): town_fix.webp, blender/ruinpack.py.
window.makeRuin = (G, H) => {
  const { $, any, clamp, lerp, rnd, sc, st, town, SPOTS, spotX, spotY, wait, say, pose, P, shock, tween, E } = G, S = () => H.S;
  const N = 31, WHEEL = 22, TOWER = 21, MW = 1440, MH = 600;
  // stred kúska (u, v), jeho vrch, meno, čo o ruine povie Fibs (môže klamať, je to o tom, čo nevidno) a kto sa ozve, keď je opravená
  const L = [null,
    [.012, .66, .47, 'the quiet house', 'Nobody lives there. The curtain moved? Wind.', 'We were in here the whole time. We are shy.'],
    [.072, .66, .48, "Aunt Dot's house", 'She left her kettle behind. I never touched it.', 'My kettle is still warm. Who has been making tea?'],
    [.172, .66, .49, "the Finches' house", 'Big hole. Good view. I would keep it.', 'A wall! The baby kept waving at boats through that hole.'],
    [.262, .63, .43, "the tailor's house", 'The tailor measured me once. There were tears.', 'Fox! Hold still. I have your tail on paper and nothing else.'],
    [.357, .67, .50, 'the sweet shop', 'The jar was empty when I got here. Write that down.', 'Somebody paid for all the toffee. In buttons.'],
    [.458, .65, .46, 'the house with the red shutters', 'Third step creaks. I would not know.', 'The third step does not creak any more! How will we hear the fox?'],
    [.631, .66, .50, 'the toy shop', 'Something in there winds itself up at night.', 'It was the tin frog. It only wanted somebody to look.'],
    [.735, .63, .43, 'the school', 'I never went to school. I went IN. Once. At night.', 'Somebody did the sums on the board. All wrong. Very neat.'],
    [.820, .66, .50, "the piano teacher's house", 'There is a piano in there with no middle.', 'It has a middle again! Listen! ...It needs tuning.'],
    [.919, .64, .45, 'the lodging house', 'Do not count the beds. One of them snores.', 'Is it morning? I only lay down for a minute.'],
    [.985, .66, .50, 'the last house', 'Do not ask me about that one.', 'Somebody left fish at our door all winter. With tooth marks.'],
    [.112, .46, .36, "the twins' house", 'Two front doors. They had a fight. I helped.', 'We only need one door now. We talked.'],
    [.225, .48, .35, "the map maker's house", 'There was a map of where I hide things. It was delicious.', 'I drew the map again. It has little paws on it.'],
    [.405, .48, .34, "the night nurse's house", 'She left a light on every night. For nobody.', 'It was not for nobody. I saw two eyes, dear.'],
    [.632, .46, .32, "the barber's house", 'I was asked who does my fur. I said the wind.', 'The wind! Come in, sit down. Let me fix what the wind did.'],
    [.757, .46, .35, "the singers' house", 'Five of them. One cannot sing. Nobody says which.', 'La la LA! ...Why is everybody smiling like that?'],
    [.855, .46, .36, "the umbrella maker's house", 'It rains inside. An umbrella maker. Think about it.', 'Dry! Now what do I do with four hundred umbrellas?'],
    [.200, .36, .26, 'the house on the hill', 'Best view in town from that window. Somebody told me.', 'There is orange hair on my best window seat.'],
    [.598, .38, .30, 'the garden behind the tower', 'Nothing grows there. I buried nothing there. Nothing.', 'The trees are back! And somebody buried a spoon.'],
    [.775, .36, .24, 'the house with two plates', 'That table was set for two. Every evening. Even in the dark.', 'Still two plates. It is not sad. It is Tuesday.'],
    [.545, .30, .06, 'the clock tower', 'Both hands fell off. It is always whenever now.', ''],
    [.347, .31, .12, 'the big wheel', 'It leans. It used to lean the other way.', ''],
    [.086, .92, .80, 'the old landing', 'That boat has been sinking for four years. No hurry.', 'She floats! Who do I owe?'],
    [.202, .92, .80, 'the fishing steps', 'Best place to sit. So I heard.', 'There is a dent in this step. One fox wide.'],
    [.296, .92, .80, 'the yellow boat', 'Somebody left in a hurry. And came back. And left.', 'My boat! There are crumbs in it. Bun crumbs.'],
    [.396, .92, .80, 'the lamps by the sweet shop', 'I unscrewed nothing.', 'They shine! Two screws are missing, but they shine.'],
    [.485, .92, .80, 'the middle of the quay', 'People danced here. I do not dance.', 'Come on, fox. Everybody saw you.'],
    [.602, .92, .80, 'the tower steps', 'Mind the hole. I made it bigger. By accident.', 'No hole! I walked over it four times.'],
    [.694, .92, .80, 'the harbour lamps', 'That boat is not a wreck. It is resting.', ''],
    [.796, .92, .80, 'the red boat', 'I gave it a name. It is a secret name.', 'Somebody carved FIBZ into my boat. With a Z.'],
    [.905, .92, .80, 'the far landing', 'Nobody waits there. I check. Every evening.', 'There are candle ends all over this step. Hundreds.']
  ];
  // ku ktorému kúsku patrí ktoré svetlo mesta (poradie ako SPOTS); počíta ruinpack.py
  [3,3,3,4,4,4,4,4,5,5,5,5,5,6,6,6,21,21,21,7,7,7,7,7,8,8,8,8,8,9,9,9,2,2,2,10,10,10,4,14,14,15,16,12,18,18,20,20,20,22,2,14,3,14,15,8,9,9,11,14,19,20,12,17,4,8,6,7,5,8,10,23,24,25,26,27,28,29,30,31,24,24,25,25,26,26,26,27,27,27,28,28,28,29,29,29,30,30,21,21,21,21,21,21,24,25,29,30].forEach((g, i) => { SPOTS[i].g = g; });
  const START = [26, 27, 28], SEA = 29, ALL = [...Array(N)].map((_, i) => i + 1), KS = ['bak', 'clk', 'sea', 'pier', 'far'];
  const guest = () => H.post?.guest || H.dare?.guest, own = i => [H.home()?.g || 6, TOWER, SEA, WHEEL][i], kept = () => [0, 1, 2, 3].map(own); // kúsky, ktoré patria k prosbám hlavných ľudí
  const val = new Float32Array(N + 1), to = new Float32Array(N + 1), hot = new Float32Array(N + 1), lag = new Float32Array(N + 1); let hid = 0, tex = 0, loading = null, map = null, aim = 0, fresh = [], fade = 0, beat = 0; const dirty = new Set();

  // ---------- čo je opravené ----------
  const wins = s => (s.lv || 0) + (s.night || 0) + KS.reduce((n, k) => n + H.lane.count(k), 0);
  function mine() { // staršie uloženia: opravené je toľko, koľko hráč vyhral; kto má celé mesto za sebou, má ho celé
    const s = S(); if (s.ru) return s.ru; if (s.lv > 3 || s.ch || s.end) return s.ru = ALL.slice(); const l = START.slice(), k = kept(); for (let i = 0; i < (s.lv || 0); i++) l.push(k[i]); const n = START.length + wins(s); s.ru = l; if (l.length > START.length) s.ro = 1; /* hral už pred schátraným mestom: Fibs to raz vysvetlí po svojom */ while (l.length < n) { const g = pick(.5); if (!g) break; l.push(g); }
    if (s.lit?.length) s.lit = s.lit.filter((i, j) => l.includes(SPOTS[i]?.g) || j % 5 === 0); return l;
  }
  const has = g => mine().includes(g), done = () => mine().length >= N;
  const row = g => g < 12 ? 0 : g < 18 ? .16 : g < 21 ? .26 : .12;
  function pick(u = .5) { const l = S().ru, k = kept(), f = ALL.filter(g => !l.includes(g) && !k.includes(g)); if (f.includes(S().rn)) return S().rn; const z = g => Math.abs(L[g][0] - u) + row(g) + (H.rooms.can(g) && !H.rooms.full(g) ? .12 : 0); return f.sort((a, b) => z(a) - z(b))[0] || 0; } // najprv domy vpredu a blízko toho, komu sa pomáha
  function next(def) { // ktorý kúsok opraví tento level
    if (!def || guest() || done() || ['dare', 'table', 'mend'].includes(def.id) || def.lane && H.lane.isDone(def.id)) return 0; const w = def.who; if (w !== undefined && w < 4) return has(own(w)) ? 0 : own(w); mine(); return pick(def.lane ? H.lane.STREET[def.lane].pin.u : .5);
  }
  const SHORT = { 6: 'Red shutters', 9: 'Piano house', 17: 'Umbrella house', 18: 'Hill house', 19: 'Tower garden', 20: 'Two plates house', 26: 'Sweet shop lamps', 27: 'Middle quay' }; // na karte je málo miesta
  const title = g => L[g]?.[3] || '', gets = def => { const g = next(def); return g && !kept().includes(g) ? (SHORT[g] || (t => t[0].toUpperCase() + t.slice(1))(title(g).replace(/^the /, ''))) + ', mended' : ''; };

  // ---------- obrázky ----------
  const need = () => S().seen && !done() || hid < 0;
  function load() { // obraz schátraného mesta a mapa opráv sa načítajú, len keď je čo opravovať
    return loading ||= (async () => { const img = async f => { for (let n = 0; ; n++) try { const im = new Image(); im.src = `assets/${f}.webp${n ? '?' + n : ''}`; await im.decode(); return im; } catch (e) { if (n > 20) throw e; await new Promise(r => setTimeout(r, 400 + n * 300)); } }, [a, b] = await Promise.all([img('town_ruin'), map ? null : img('town_fix')]);
      if (b) { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; g.drawImage(b, 0, 0, MW, MH); const d = g.getImageData(0, 0, MW, MH).data, n = MW * MH, A = new Uint8Array(n), B = new Uint8Array(n), F = new Uint8Array(n), T = new Uint8Array(n), box = L.map(() => [MH, 0]); for (let i = 0; i < n; i++) { A[i] = Math.min(N, Math.round(d[i * 4] / 8)); B[i] = Math.min(N, Math.round(d[i * 4 + 1] / 8)); F[i] = d[i * 4 + 2]; if (F[i] < 1 && A[i] === B[i]) { const y = i / MW | 0, q = box[A[i]]; if (y < q[0]) q[0] = y; if (y > q[1]) q[1] = y; } } c.width = 1;
        // poradie, v akom sa kúsok skladá: odspodu hore, okraj je nerovný
        const hash = new Float32Array(97 * 61).map(() => Math.random()), noise = (x, y) => { const i = x | 0, j = y | 0, u = x - i, v = y - j, h = (a, b) => hash[(b % 61) * 97 + a % 97]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }; const list = L.map(() => []); for (let i = 0; i < n; i++) { const y = i / MW | 0, x = i - y * MW, q = box[A[i]], h = F[i] || A[i] !== B[i] ? .5 : clamp((q[1] - y) / Math.max(1, q[1] - q[0])); T[i] = 255 * clamp(h * .80 + .20 * noise(x / 15, y / 11)); if (A[i]) list[A[i]].push(i); if (B[i] !== A[i]) list[B[i]].push(i); }
        map = { A, B, F, T, box, list: list.map(l => Uint32Array.from(l)), px: new Uint8Array(n * 2) }; }
      const { R, T } = G, gl = R.gl; T.ruin = R.texture(a, { mirror: true, mip: true }); const t = T.fixm ||= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); tex = 1; paint(ALL, 1); })().catch(e => { console.error(e); loading = null; });
  }
  const spot = () => { const g = aim; if (!g || !vis(g)) return 0; const w = (g === TOWER ? .02 : g > 22 ? .04 : g === WHEEL ? .05 : .026) * G.L.R[2]; return [X(g) + rnd(-w, w), Y(lerp(g > 22 ? .95 : g === WHEEL ? .45 : .80, L[g][2] + .05, clamp(val[g] + rnd(-.1, .25))))]; }; // kam v leveli letí svetlo, keď už v okne je: rovno na miesto, kde sa stavia
  // pohľad na mesto za staveniskom (yard.js): ruiny, v nich už opravené domy tak, ako ich hráč naozaj má
  async function far() {
    if (done() || !need()) return null; const pic = async f => { const im = new Image(); im.src = `assets/${f}.webp`; await im.decode(); return im; }, [a, b] = await Promise.all([pic('y_farx'), pic('y_far'), load()]); if (!map) return null;
    const cv = () => Object.assign(document.createElement('canvas'), { width: MW, height: MH }), c = cv(), m = cv(), g = c.getContext('2d'), k = m.getContext('2d'), d = k.createImageData(MW, MH), l = mine(), ok = L.map((_, i) => l.includes(i) ? 255 : 0); for (let i = 0; i < map.A.length; i++) d.data[i * 4 + 3] = ok[map.A[i]] || 0;
    k.putImageData(d, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(b, 0, 0, MW, MH); g.drawImage(a, 0, 0, MW, MH); g.drawImage(m, 0, 0); m.width = 1; return c;
  }
  function free() { if (!tex) return; tex = 0; loading = null; const { R, T } = G; R.gl.deleteTexture(T.ruin); delete T.ruin; }
  function paint(l, all) { // prepočíta len kúsky, ktoré sa práve menia, a pošle do telefónu len ich riadky
    if (!tex) return; const { A, B, F, T, list, px } = map, K = L.map((_, g) => val[g] * 1.22); let y0 = MH, y1 = 0; const one = (g, i) => { const v = (K[g] - T[i] / 255) * 5; return v < 0 ? 0 : v > 1 ? 1 : v; };
    for (const g of l) { const q = list[g], h = hot[g]; if (!q.length) continue; for (let n = 0; n < q.length; n++) { const i = q[n], a = A[i], b = B[i], f = F[i] / 255; let v = one(a, i); if (b !== a) v += (one(b, i) - v) * f; px[i * 2] = 255 * v; const e = K[g] - T[i] / 255 - .06; px[i * 2 + 1] = h > .01 ? 255 * h * .62 * Math.exp(-e * e * 260) : 0; } y0 = Math.min(y0, q[0] / MW | 0); y1 = Math.max(y1, q[q.length - 1] / MW | 0); }
    if (all) { y0 = 0; y1 = MH - 1; } if (y1 < y0) return; const gl = G.R.gl; gl.bindTexture(gl.TEXTURE_2D, G.T.fixm); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (all) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, MW, MH, 0, gl.RG, gl.UNSIGNED_BYTE, px); else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, MW, y1 - y0 + 1, gl.RG, gl.UNSIGNED_BYTE, px, y0 * MW * 2); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }
  function sync() { // stav podľa uloženej hry, naraz a bez animácie
    const l = mine(); for (const g of ALL) { val[g] = to[g] = l.includes(g) ? 1 : 0; hot[g] = 0; } hid = 0; aim = 0; fresh = []; if (done()) return free(); load().then(() => tex && paint(ALL, 1));
  }

  // ---------- oprava ----------
  const X = g => spotX({ u: L[g][0] }), Y = v => spotY({ v }), vis = g => Math.abs(X(g)) < G.W / 2 + 60;
  function dust(g, k) { // prach a triesky na mieste, kde sa práve pracuje
    if (!vis(g)) return; const top = L[g][2], h = val[g], y = Y(lerp(g > 22 ? .97 : g === WHEEL ? .5 : .82, top, clamp(h))), w = (g === TOWER ? .035 : g > 22 ? .05 : g === WHEEL ? .07 : .036) * G.L.R[2]; for (let i = 0; i < k; i++) { const x = X(g) + rnd(-w, w); P(i % 3 ? 'dot' : 'shard2', x, y + rnd(-8, 8), rnd(-70, 70), rnd(-150, -30), rnd(.4, .9), i % 3 ? rnd(3, 7) : rnd(7, 13), i % 3 ? [1.7, 1.2, .7] : [.42, .30, .24], { g: 420, rot: rnd(6.28), vr: rnd(-8, 8), add: i % 3 ? 1 : 0 }); }
  }
  let knock = 0; const hammer = g => { const p = clamp(X(g) / (G.W * .6), -1, 1); Sound.tock?.(); Sound.noise(0, .05, .05, 1500 + rnd(900), 500, { wet: .15, pan: p }); };
  function wake(g) { let i = 0; for (const q of SPOTS) if (q.g === g && !q.on && !H.dark(q)) { const j = i++; wait(.09 * j).then(() => { if (!q.on) { H.wake(q); Sound.bell(2 + j * 2 % 12, 0, .025, clamp(spotX(q) / 600, -1, 1)); } }); } }
  function burst(g) { // kúsok je hotový
    hot[g] = 1; wake(g); if (!vis(g)) return; const x = X(g), y = Y((L[g][1] + L[g][2]) / 2); shock(x, y, 8, 620); Sound.land(.6, clamp(x / 600, -1, 1)); Sound.star(0); for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(60, 260); P(i % 2 ? 'flare' : 'dot', x + Math.cos(a) * 40, y + Math.sin(a) * 60, Math.cos(a) * v, Math.sin(a) * v - 60, rnd(.5, 1.2), i % 2 ? rnd(12, 24) : rnd(4, 8), [2.3, 1.5, .6], { tw: 1, drag: 1.5, g: 40 }); }
  }
  function tick(dt) {
    fade = clamp(fade + (tex ? dt : -dt) * 1.7);
    const g = aim; if (g && sc.map < .5 && !st.tut && st.win <= 0) to[g] = Math.max(to[g], .86 * clamp(G.prog())); // v leveli rastie s tým, čo je z úlohy hotové
    const l = []; for (const q of ALL) { const d = to[q] - val[q]; if (Math.abs(d) < .002 && hot[q] < .01) { if (d) val[q] = to[q]; continue; } if (lag[q] > 0) { lag[q] -= dt; continue; } const was = val[q]; val[q] = d > 0 ? Math.min(to[q], was + dt * Math.max(.55, d * 1.9)) : Math.max(to[q], was - dt * .75); hot[q] = hid !== -2 && Math.abs(to[q] - val[q]) > .002 ? Math.min(1, hot[q] + dt * 6) : Math.max(0, hot[q] - dt * 2.2); l.push(q); if (d > .004 && !hid) { if (Math.random() < dt * 26) dust(q, 2); if ((knock -= dt) < 0) { knock = rnd(.10, .2); if (vis(q) && sc.lane < .5) hammer(q); } } if (was < 1 && val[q] >= 1 && !hid) burst(q); }
    for (const g of l) dirty.add(g); if (dirty.size && tex && (l.length < 8 || (beat ^= 1))) { paint([...dirty]); dirty.clear(); } // keď sa mení celé mesto, prekresľuje sa každý druhý obrázok
  }

  // ---------- level ----------
  function begin(def) { for (const g of mine()) to[g] = 1; fresh = []; aim = next(def); S().rg = aim || undefined; if (aim) { to[aim] = Math.max(to[aim], 0); if (!tex) load(); } }
  const view = def => { const g = next(def); if (!g || def.who < 4 && def.who !== 2 && (!G.WIDE || def.who)) return def.cl; const u = L[g][0], T = G.L.a.tw, sd = (G.W - 1052) / 2; if (!G.WIDE) { const m = .5 - G.W * .5 / T; return clamp(u, .5 - m, .5 + m); } return clamp(u < .5 ? u + (134 + sd / 2) / T : u - (sd / 2 - 14) / T, .30, .70); }; // v leveli je opravovaný dom v obraze: na výšku nad doskou, naležato vedľa nej
  function won(def) { // výhra ho dokončí; v meste sa k nemu ešte pohľad vráti
    const g = next(def) || (S().rg && !has(S().rg) && aim === S().rg ? aim : 0); S().rg = undefined; aim = 0; if (!g) return; S().ru.push(g); if (S().rn === g) S().rn = undefined; to[g] = 1; if (val[g] >= 1) burst(g); (S().rw ||= []).push(g);
  }
  function drop() { const g = aim; aim = 0; if (g && !has(g)) { to[g] = 0; if (val[g] > .1 && vis(g)) { Sound.noise(.2, .6, .05, 900, 160, { wet: .3 }); } } } // odišiel bez výhry: dosky sú späť
  function all(x, y) { // koniec kapitoly: opraví sa všetko, čo ešte ostalo, vlnou od kolesa
    const l = mine(), f = ALL.filter(g => !l.includes(g)); for (const g of f) { l.push(g); to[g] = 1; lag[g] = Math.hypot(X(g) - x, Y(L[g][1]) - y) / 620 + rnd(.3); } S().rn = S().rw = undefined; H.save(); wait(14).then(() => { if (done() && !(town.past > 0)) free(); });
  }

  // ---------- návrat do mesta: pohľad prejde po tom, čo pribudlo ----------
  function arrive() { hinted = 0; drop(); // volá sa, ešte kým je mesto malé: čo sa opravilo, kým bol hráč v ulici, opraví sa pred ním znova
    fresh = guest() ? [] : (S().rw || []).filter(has); if (guest()) return; S().rw = undefined; if (!tex && !done()) load(); const at0 = () => fresh.length ? Math.min(...fresh.map(g => L[g][0])) : undefined; if (fresh.length < 2 && !H.wasLane) return at0(); for (const g of fresh.slice(0, -1).concat(H.wasLane ? fresh.slice(-1) : [])) { val[g] = 0; to[g] = 0; hot[g] = 0; } if (tex) paint(fresh); return at0(); }
  const line = g => (S().rl || []).includes(g) ? '' : H.rooms.thanks(g) || L[g][5];
  async function show(quick, mute) { // vráti 1, keď pri tom niekto prehovoril; quick = naraz, hráč už ide ďalej; mute = slovo má dnes niekto dôležitejší
    if (quick) { fresh.forEach((g, i) => { to[g] = 1; lag[g] = i * .3; }); fresh = []; return 0; } if (!fresh.length || !H.m.on) return 0; const l = fresh.slice().sort((a, b) => L[a][0] - L[b][0]); fresh = []; let skip = 0; const old = sc.tap, tap = () => { skip = 1; }; if (l.length > 1) sc.tap = tap; const cu = sc.cu;
    for (const g of l) { if (!H.m.on || H.m.sheet) skip = 1; if (skip) { to[g] = 1; continue; } H.to('cu', clamp(L[g][0]), l.length > 1 ? .55 : .8, E.io); await wait(l.length > 1 ? .4 : .75); to[g] = 1; if (val[g] >= 1) burst(g); await wait(l.length > 1 ? .55 : .5); }
    if (sc.tap === tap) sc.tap = old || null; if (!H.m.on || H.m.sheet) return 1; const g = mute ? 0 : l.filter(line).sort((a, b) => Math.abs(X(a)) - Math.abs(X(b)))[0]; if (!g || Math.abs(X(g)) > G.W * .5) return 0; speak(g, X(g), Y(L[g][2] + .10)); await wait(Math.min(4.4, 1.6 + (H.rooms.thanks(g) || L[g][5]).length * .05)); return 1;
  }
  const Title = g => { const t = title(g); return t[0].toUpperCase() + t.slice(1); }, speak = (g, x, y) => { const t = line(g); if (!t) return; if (g === kept()[0] && S().lv < 2 && !S().rl?.includes(-7)) { (S().rl ||= []).push(-7); H.save(); return H.F.bubble('win', ['Mabel', 'I bake in this kitchen now. My real bakery fell down.'], x, y); } /* prvý opravený dom nie je pekáreň: najprv to vysvetlí Mabel, na sľúbený príbeh domu príde pri ďalšom ťuknutí */ (S().rl ||= []).push(g); H.save(); H.F.bubble('win', [Title(g), t], x, y); if (H.rooms.thanks(g)) { wait(1.1).then(() => H.m.on && H.B.gain(10, x, y + 40)); wait(2.2).then(() => H.m.on && !H.m.sheet && H.rooms.show(g, 11)); } /* kto sa bol dnu pozrieť, tomu sa obyvateľ poďakuje aj svetlom */ }; // každý obyvateľ sa ozve raz

  // ---------- ťuknutie na zrúcaninu ----------
  function at(x, y) { if (!map) return 0; const T = G.L.R, u = (x - T[0]) / T[2] + G.L.cu, v = (y - T[1]) / T[3]; if (u < 0 || u > 1 || v < .05 || v > .985) return 0; const i = (v * MH | 0) * MW + (u * MW | 0); return map.A[i]; }
  function tap(x, y) {
    if (guest() || done()) return 0; const g = at(x, y); if (!g || H.eye?.map && !H.eye.hit(x, y, g)) return 0; /* mapa ruín siaha aj do oblohy a kopcov, tie však majú vlastnú odpoveď */ if (has(g)) { H.rooms.show(g); const t = line(g); if (!t) return 0; speak(g, x, y - 40); return 1; }
    const i = kept().indexOf(g); for (let k = 0; k < 14; k++) P(k % 3 ? 'dot' : 'shard2', x + rnd(-30, 30), y + rnd(-20, 20), rnd(-60, 60), rnd(-90, 20), rnd(.5, 1.1), k % 3 ? rnd(4, 9) : rnd(7, 12), k % 3 ? [.55, .48, .42] : [.42, .30, .24], { g: 300, rot: rnd(6.28), vr: rnd(-6, 6), add: k % 3 ? .3 : 0 }); Sound.noise(0, .16, .07, 700, 220, { wet: .2 }); Sound.tock?.(); hot[g] = .5;
    pose(any(['l_u', 'l_r', 'kind']), 3); if (i >= 0) say(i === 1 && S().lv < 2 ? 'That one waits for Barnaby. Everything waits for Barnaby.' : i === 3 ? L[g][4] : i === 2 && S().lv < 3 ? 'That one waits for Moss. He will shout when he is ready.' : L[g][4], 4); else if (H.rooms.can(g) && !H.rooms.full(g)) say(L[g][4], 4); /* najprv sa pozrieť dnu, vybrať sa dá tam */ else { const was = S().rn; S().rn = g; H.save(); say(H.rooms.full(g) ? any(['You have been in there. You know what it needs.', 'You saw it. I saw you see it.']) : L[g][4], 4); if (was !== g) mark(g); H.nx.pins(); } H.rooms.show(g);
    return 1;
  }
  // malá drevená značka s kladivom stojí pri dome, ktorý si hráč vybral
  let el = null; function mark(g) { if (!el) { el = document.createElement('div'); el.id = 'fixm'; el.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 7l4-4 7 7-3 3-3-3-2 0-2-2zM12 11l-8 8"/></svg><b></b>'; $('ui').insertBefore(el, $('sheet')); } el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  function place() { const g = !guest() && !done() && H.m.on && !H.m.sheet && sc.map > .95 && sc.lane < .02 && !(town.past > 0) && S().rn; if (!g || has(g)) { el?.classList.remove('on'); return; } if (!el) mark(g); const t = ['street', 'night'].includes(H.nx.now?.kind) ? 'Next' : 'Soon'; /* ľudia s vlastnou prosbou majú prednosť */ if (el.children[1].textContent !== t) el.children[1].textContent = t; el.classList.add('on'); el.style.transform = `translate(${((G.W / 2 + X(g)) * G.S).toFixed(1)}px,${(Y(L[g][2] + (g > 22 ? .10 : .16)) * G.S).toFixed(1)}px)`; }
  let hinted = 0; const hint = () => { const s = S(); if (hinted) return 1; /* jedna rada za návštevu stačí */ if (s.ro && !guest()) { s.ro = undefined; hinted = 1; H.save(); if (!done()) { pose('l_u', 4); say('Some roofs fell in while you were away. I was NOWHERE near them.', 5); return 1; } } if (guest() || done() || (s.lv || 0) < 1 || s.rn || (s.rh || 0) > 1 || wins(s) < 9) return 0; hinted = 1; s.rh = 2; H.save(); pose('advise', 4); say('You can choose which house is next. Tap a broken one.', 5); return 1; }; /* že sa na ruiny dá ťukať, ukáže dovtedy pozvánka dnu (inside.js) */

  // ---------- úvod: mesto najprv žiari, potom schátra pred očami ----------
  function whole() { for (const g of ALL) { val[g] = to[g] = 1; hot[g] = 0; } hid = -1; aim = 0; load().then(() => tex && paint(ALL, 1)); }
  async function fall(secs = 4) { // roky bez opatery: kúsky padajú jeden po druhom, nie naraz (úvod)
    await Promise.race([load(), wait(2)]); if (!tex) return; paint(ALL, 1); hid = -2; const l = [...ALL].map(g => [Math.random(), g]).sort((a, b) => a[0] - b[0]).map(q => q[1]); l.forEach((g, i) => { const at = secs * .86 * i / l.length; lag[g] = at; to[g] = 0; if (i % 2 && vis(g)) wait(at + .1).then(() => { const p = clamp(X(g) / (G.W * .6), -1, 1), y = Y(L[g][2] + .05); Sound.noise(0, .12, .09, rnd(300, 900), 120, { wet: .3, pan: p }); Sound.tock?.(); for (let k = 0; k < 7; k++) P(k % 3 ? 'dot' : 'shard2', X(g) + rnd(-30, 30), y + rnd(-10, 20), rnd(-50, 50), rnd(-60, 10), rnd(.5, 1.0), k % 3 ? rnd(5, 10) : rnd(7, 12), k % 3 ? [.42, .42, .48] : [.36, .28, .24], { g: 320, rot: rnd(6.28), vr: rnd(-6, 6), add: k % 3 ? .2 : 0 }); }); });
  }
  const settle = () => { hid = 0; S().ru = START.slice(); }, first = x => { hid = 0; for (const g of START) { to[g] = 1; lag[g] = .15 + Math.abs(X(g) - x) / 900; } }; // veľká guľa v úvode opraví stred nábrežia
  return { START, far, mark, get wins() { return wins(S()); }, begin, won, drop, all, view, gets, next, title, Title, sync, arrive, show, tap, tick, place, hint, whole, fall, first, settle, load, free, need, wake, done, has, own, L, val, to, get mine() { return mine(); }, mend_: () => { mine(); }, spot, get past() { return town.past * fade; }, get fresh() { return fresh.length; }, get on() { return tex && (hid < 0 || !done() || town.past > 0 || ALL.some(g => val[g] < 1)) ? 1 : 0; }, get tex() { return tex; }, get aim() { return aim; }, get map() { return map; }, at, full: q => !q.g || val[q.g] > .95, may: q => !aim || q.g === aim || has(q.g) };
};
