'use strict';
// Pravidlá stavania bez obrazu: tvary, ukladanie, plné rady, rozdávanie. Používa ich stavenisko (yard.js) aj skúšobný hráč (testy/ybot.js).
const Rules = (() => {
  const N = 8;
  // tvar = políčka [riadok, stĺpec] a váha, ako často príde
  const S = (w, ...rows) => ({ w, cells: rows.flatMap((s, r) => [...s].flatMap((c, i) => c === '#' ? [[r, i]] : [])), h: rows.length, l: Math.max(...rows.map(s => s.length)) });
  const SHAPES = [
    S(2, '#'), S(4, '##'), S(4, '#', '#'), S(6, '###'), S(6, '#', '#', '#'), S(6, '####'), S(5, '#', '#', '#', '#'), S(4, '#####'), S(3, '#', '#', '#', '#', '#'),
    S(9, '##', '##'), S(5, '###', '###'), S(5, '##', '##', '##'), S(3, '###', '###', '###'),
    S(3, '##', '#.'), S(3, '##', '.#'), S(3, '#.', '##'), S(3, '.#', '##'),
    S(2, '###', '#..'), S(2, '###', '..#'), S(2, '#..', '###'), S(2, '..#', '###'), S(2, '##', '#.', '#.'), S(2, '##', '.#', '.#'), S(2, '#.', '#.', '##'), S(2, '.#', '.#', '##'),
    S(2, '###', '.#.'), S(2, '.#.', '###'), S(1.5, '#.', '##', '#.'), S(1.5, '.#', '##', '.#'), S(1.5, '##.', '.##'), S(1.5, '.##', '##.'), S(1, '#.', '##', '.#'), S(1, '.#', '##', '#.'),
    S(1.2, '###', '#..', '#..'), S(1.2, '###', '..#', '..#'), S(1.2, '#..', '#..', '###'), S(1.2, '..#', '..#', '###')
  ];
  const CROOKED = [S(1, '.#.', '###', '.#.'), S(1, '#..', '##.', '.##'), S(1, '..#', '.##', '##.'), S(1, '#.#', '###'), S(1, '##', '#.', '##'), S(1, '##.', '.#.', '.##')];
  const TOTAL = SHAPES.reduce((a, s) => a + s.w, 0);
  // doska ako jednoduché pole 64 políčok: 0 = voľné
  const fits = (g, s, r, c) => r >= 0 && c >= 0 && r + s.h <= N && c + s.l <= N && s.cells.every(([a, b]) => !g[(r + a) * N + c + b]);
  const spots = (g, s) => { const o = []; for (let r = 0; r + s.h <= N; r++) for (let c = 0; c + s.l <= N; c++) if (fits(g, s, r, c)) o.push([r, c]); return o; };
  const lines = g => { const o = []; for (let r = 0; r < N; r++) { let f = 1; for (let c = 0; c < N; c++) if (!g[r * N + c]) { f = 0; break; } if (f) o.push({ r }); } for (let c = 0; c < N; c++) { let f = 1; for (let r = 0; r < N; r++) if (!g[r * N + c]) { f = 0; break; } if (f) o.push({ c }); } return o; };
  const cellsOf = l => [...Array(N)].map((_, i) => l.r !== undefined ? l.r * N + i : i * N + l.c);
  const put = (g, s, r, c, v = 1) => { const n = g.slice(); for (const [a, b] of s.cells) n[(r + a) * N + c + b] = v; const l = lines(n); for (const q of l) for (const i of cellsOf(q)) n[i] = 0; return [n, l.length]; };
  // dá sa celá trojica uložiť v nejakom poradí? Hľadá najprv ťahy, ktoré niečo vyplnia.
  function solvable(g, list, budget = { n: 1500 }) {
    if (!list.length) return true;
    for (let i = 0; i < list.length; i++) { const rest = list.filter((_, j) => j !== i), t = spots(g, list[i]).map(([r, c]) => put(g, list[i], r, c)).sort((a, b) => b[1] - a[1]); for (const [n] of t) { if (budget.n-- < 0) return false; if (solvable(n, rest, budget)) return true; } } return false;
  }
  const draw = rnd => { let q = rnd() * TOTAL; for (const s of SHAPES) if ((q -= s.w) <= 0) return s; return SHAPES[0]; };
  // Rozdá n kusov. Jediné pravidlo, rovnaké pre všetkých: celá trojica sa vždy dá uložiť, len treba nájsť poradie.
  function deal(g, n, rnd) { let last = null; for (let k = 0; k < 40; k++) { const l = Array.from({ length: n }, () => draw(rnd)); if (l.filter(s => s.cells.length > 5).length > 1) continue; if (n > 1 && l.every(s => s === l[0])) continue; last = l; if (solvable(g, l)) return l; } const one = SHAPES.filter(s => spots(g, s).length); return last && !one.length ? last : Array.from({ length: n }, () => one[rnd() * Math.min(one.length, 4) | 0]); }
  // zlatý kus od Fibs: tvar, ktorý práve teraz dokončí najviac radov
  function best(g, rnd) { let top = []; for (const s of SHAPES) { if (s.cells.length < 2) continue; let m = -1; for (const [r, c] of spots(g, s)) m = Math.max(m, put(g, s, r, c)[1]); if (m >= 0) top.push({ s, v: m * 10 - Math.abs(s.cells.length - 4) + rnd() }); } top.sort((a, b) => b.v - a.v); return top[0]?.s || SHAPES[0]; }
  const crooked = (g, rnd) => { const l = CROOKED.filter(s => spots(g, s).length); return l.length ? l[rnd() * l.length | 0] : CROOKED[rnd() * CROOKED.length | 0]; };
  const courses = (n, gold) => (n < 2 ? n : n * 2 - 1) + gold; // koľko kusov domu pribudne za n radov naraz
  // Zvláštne kocky, na každej stavbe iná. Keď taká kocka zmizne, spustí sa:
  //   pin  = Mabelin valček prevalí celý riadok alebo stĺpec naprieč k smeru, ktorým ho niečo trafilo
  //   bell = Barnabyho zvonček rozozvučí každú kocku z rovnakého materiálu a zobudí aj ostatné zvončeky
  //   wave = vlna spláchne dva najnižšie rady, ďalšia vlna dva nad nimi
  // Nástroj hráča: bun = bochník 3x3, anchor = kotva vezme celý riadok aj stĺpec.
  // g = doska, sp = políčka so zvláštnou kockou, mats = materiál každého políčka. Vráti, kedy ktoré políčko zmizne, a zoznam spustení.
  function chain(g, sp, { lines: ls = [], bun = null, anchor = null, kind = 'pin', mats = [] }) {
    const at = new Map(), rolls = [], done = new Set(), washed = new Set(), dist = (i, j) => Math.hypot((i / N | 0) - (j / N | 0), i % N - j % N);
    const hit = (i, t, d) => { if (!g[i]) return; if (!at.has(i) || at.get(i) > t) at.set(i, t); if (!sp.has(i)) return; if (kind === 'pin') for (const x of d === 'b' ? ['h', 'v'] : [d === 'h' ? 'v' : 'h']) roll(i, x, t + .16); else if (!done.has(i)) { done.add(i); kind === 'bell' ? ring(i, t + .20) : wash(i, t + .16); } };
    const roll = (i, d, t) => { const r = i / N | 0, c = i % N, key = d + (d === 'h' ? r : c); if (done.has(key)) return; done.add(key); rolls.push({ i, d, t }); for (let k = 0; k < N; k++) { const j = d === 'h' ? r * N + k : k * N + c; if (j !== i) hit(j, t + .03 + Math.abs(k - (d === 'h' ? c : r)) * .055, d); } };
    const ring = (i, t) => { const m = mats[i], set = [...Array(N * N).keys()].filter(j => g[j] && j !== i && mats[j] === m); if (!done.has('m' + m)) { done.add('m' + m); rolls.push({ i, d: 'b', t, m, set }); for (const j of set) hit(j, t + .08 + dist(i, j) * .05, 'b'); } for (const j of sp) if (!done.has(j)) hit(j, t + .30 + dist(i, j) * .03, 'b'); };
    const wash = (i, t) => { const rows = []; for (let r = N - 1; r >= 0 && rows.length < 2; r--) if (!washed.has(r) && [...Array(N)].some((_, c) => g[r * N + c])) rows.push(r); if (!rows.length) return; rows.forEach(r => washed.add(r)); rolls.push({ i, d: 'w', t, rows }); for (const r of rows) for (let c = 0; c < N; c++) hit(r * N + c, t + .10 + c * .06, 'w'); };
    for (const l of ls) for (const i of cellsOf(l)) hit(i, 0, l.r !== undefined ? 'h' : 'v');
    if (bun) for (let r = bun.r - 1; r <= bun.r + 1; r++) for (let c = bun.c - 1; c <= bun.c + 1; c++) if (r >= 0 && c >= 0 && r < N && c < N) hit(r * N + c, .02 * (Math.abs(r - bun.r) + Math.abs(c - bun.c)), 'b');
    if (anchor) for (let k = 0; k < N; k++) { hit(anchor.r * N + k, .02 + Math.abs(k - anchor.c) * .035, 'b'); hit(k * N + anchor.c, .02 + Math.abs(k - anchor.r) * .035, 'b'); }
    rolls.sort((a, b) => a.t - b.t); return { at, rolls };
  }
  // otočenie kusu o štvrť kruhu (Barnabyho hodinky); poradie políčok ostáva
  const turn = s => ({ w: s.w, h: s.l, l: s.h, cells: s.cells.map(([r, c]) => [c, s.h - 1 - r]) });
  return { N, SHAPES, chain, turn, fits, spots, lines, cellsOf, put, solvable, deal, best, crooked, courses };
})();
if (typeof module !== 'undefined') module.exports = Rules;
