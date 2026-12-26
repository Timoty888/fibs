'use strict';
// Obrázky jarmočnej tabule: ťahy (farba, zatvorený, hladký, body), z ktorých sa rozložia žiarovky. Súradnice: x -460..460, y 0..1000 (hore je 0).
// Farby: 0 srdce červená, 1 hviezda oranžová, 2 štvorlístok zelená, 3 kvapka modrá, 4 mesiac fialová. mv = ako sa obrázok hýbe.
// v = čo o ňom tvrdí Fibs hneď na začiatku; say = kto sa ozve, keď sa rozsvieti; g = tri možnosti pri hádaní (prvá je pravda)
window.FAIR_PICS = (() => {
  const TAU = Math.PI * 2, arc = (x, y, r, a = 0, b = 1, n = 24, ry = r) => [...Array(n + 1)].map((_, i) => { const q = (a + (b - a) * i / n) * TAU; return [x + Math.sin(q) * r, y - Math.cos(q) * ry]; }), ring = (x, y, r, n = 30, ry = r) => arc(x, y, r, 0, 1 - 1 / n, n - 1, ry);
  const flip = l => l.map(([x, y]) => [-x, y]), star = (x, y, R, r, n = 5, a0 = 0) => [...Array(n * 2)].map((_, i) => { const a = a0 + i / n * Math.PI, q = i % 2 ? r : R; return [x + Math.sin(a) * q, y - Math.cos(a) * q]; });
  const heart = (x, y, k) => [...Array(40)].map((_, i) => { const t = i / 40 * TAU, s = Math.sin(t); return [x + 16 * s * s * s * k, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k]; });
  const L = [
    { id: 'heart', n: 'A heart', mv: 'beat', s: [[0, 1, 0, heart(0, 455, 25)], [1, 1, 0, heart(0, 440, 11)]] },
    { id: 'moon', n: 'The moon', mv: 'sway', s: [[4, 1, 0, [...arc(0, 470, 385, .08, -.58, 30), ...arc(150, 470, 340, .5, 1, 24)]], [1, 'p', 0, star(210, 470, 150, 68)]] },
    { id: 'boat', n: 'A boat', mv: 'boat', s: [[3, 1, 0, [[-400, 690], [400, 690], [270, 900], [-270, 900]]], [1, 1, 0, [[-30, 90], [-30, 610], [-330, 610]]], [0, 1, 0, [[50, 220], [50, 610], [300, 610]]]] },
    { id: 'key', n: 'A key', mv: 'sway', s: [[1, 1, 0, ring(0, 240, 200)], [0, 1, 0, heart(0, 235, 6)], [1, 0, 0, [[0, 505], [0, 930]]], [1, 0, 0, [[66, 760], [190, 760]]], [1, 0, 0, [[66, 890], [250, 890]]]] },
    { id: 'wheel', n: 'The big wheel', mv: 'spin', s: [[4, 1, 0, ring(0, 470, 385, 36)], [1, 1, 0, ring(0, 470, 92, 9)], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * TAU + .26; return [[0, 1, 2, 3, 0, 1][i], 0, 0, [[Math.sin(a) * 165, 470 - Math.cos(a) * 165], [Math.sin(a) * 312, 470 - Math.cos(a) * 312]]]; })] },
    { id: 'fish', n: 'A fish', mv: 'swim', s: [[3, 1, 1, [[-410, 460], [-280, 280], [-60, 215], [150, 330], [250, 450], [400, 260], [400, 660], [250, 480], [150, 610], [-60, 725], [-280, 640]]], [1, 'p', 0, ring(-245, 420, 34, 4)], [2, 0, 1, [[-90, 330], [-20, 465], [-90, 600]]], [4, 0, 1, [[60, 360], [115, 465], [60, 575]]]] },
    { id: 'hat', n: 'A top hat', mv: 'tip', s: [[4, 1, 0, [[-230, 130], [230, 130], [215, 700], [420, 700], [420, 800], [-420, 800], [-420, 700], [-215, 700]]], [0, 0, 0, [[-150, 530], [150, 530]]], [0, 0, 0, [[-150, 610], [150, 610]]], [1, 'p', 0, star(0, 320, 105, 52)]] },
    { id: 'hare', n: 'A hare', mv: 'ears', s: [[4, 1, 1, [[-100, 480], [-190, 260], [-170, 60], [-60, 60], [-20, 250], [0, 440], [20, 250], [60, 60], [170, 60], [190, 260], [100, 480], [240, 640], [180, 850], [0, 930], [-180, 850], [-240, 640]]], [3, 'p', 0, ring(-90, 660, 32, 4)], [3, 'p', 0, ring(90, 660, 32, 4)], [0, 1, 0, [[-36, 770], [36, 770], [0, 822]]]] },
    { id: 'fox', n: 'A fox', mv: 'ears', s: [[1, 1, 0, [[-390, 90], [-170, 250], [170, 250], [390, 90], [420, 480], [250, 720], [0, 900], [-250, 720], [-420, 480]]], [2, 'p', 0, ring(-165, 490, 46, 5)], [2, 'p', 0, ring(165, 490, 46, 5)], [4, 1, 0, [[-52, 700], [52, 700], [0, 775]]], [0, 0, 0, [[-320, 215], [-300, 340]]], [0, 0, 0, [[320, 215], [300, 340]]]] },
    { id: 'trick', n: 'A fox in a hat', mv: 'peek', s: [[4, 1, 0, [[-420, 560], [420, 560], [420, 650], [260, 650], [230, 960], [-230, 960], [-260, 650], [-420, 650]]], [0, 0, 0, [[-165, 740], [165, 740]]], [1, 0, 0, [[-265, 495], [-290, 90], [-110, 215], [110, 215], [290, 90], [265, 495]]], [2, 'p', 0, ring(-120, 385, 42, 4)], [2, 'p', 0, ring(120, 385, 42, 4)], [0, 0, 0, [[-32, 480], [32, 480]]]] },
  ];
  // x = čo je v tomto obrázku iné: sp zvláštne žiarovky, wind vietor, hats klobúky (jeden dnu, druhým von), dark tma, dodge Fibs uhýba
  // hi = čo tvrdí Fibs na začiatku, f = čo hovorí cestou, bye = keď sa rozsvieti, say = kto si naň spomenie, m = guľky, t = nápis
  const T = {
    heart: { x: { sp: ['sun'] }, m: 7, hi: 'First one is easy. It is a potato.', f: ['A potato with feelings.', 'See? Potato.'], bye: 'Fine. A heart. I was testing you.', say: ['mabel', 'They lit that one first. Every evening. I used to stop the oven to look.'] },
    moon: { x: { sp: ['sun', 'twin'] }, m: 7, hi: 'Cheese. It is cheese.', f: ['Old cheese. Somebody took a bite.'], bye: 'It is still a bit cheese.', say: ['barn', 'At ten to two it went dark with the rest. I wrote it down.'] },
    key: { x: { sp: ['bun', 'twin'] }, m: 6, hi: 'Nobody knows what it opened. I know. I will not say.', f: ['It is a spoon. Big spoon.'], bye: 'It opened nothing. Ask anybody but me.', say: ['barn', 'It opened the little door under the stage. We were not allowed.'] },
    boat: { x: { wind: 620, sp: ['sun', 'bun'] }, m: 8, hi: 'A shoe. A big shoe.', f: ['Left shoe. Definitely left.'], bye: 'A shoe that floats. I was close.', say: ['moss', 'She had red sails. I was small. I ran along the quay after her.'] },
    fish: { x: { sp: ['bub', 'bub', 'twin'] }, m: 7, hi: 'My aunt.', f: ['She has her good side to us.'], bye: 'She will be so pleased.', say: ['mabel', 'You threw a ring and won a fish. Mine is still alive. He is enormous.'] },
    hat: { x: { hats: [[-392, 300], [392, 862]], sp: ['bun'] }, m: 7, t: 'THE HAT!', hi: 'That is nothing. Skip that one.', f: ['Can we do the potato again?', 'I do not like this one.'], bye: 'It is only a hat. It is empty. I looked.', say: ['barn', 'He never said yes. He never said no. The children loved him for it.'] },
    wheel: { x: { sp: ['twin', 'sun', 'bub'] }, m: 9, t: 'ROUND WE GO!', hi: 'A pizza.', f: ['Six slices. I am having two.'], bye: 'I could see our roof from the top.', say: ['juno', 'Highest place in town. You could see who was coming home.'] },
    hare: { x: { dark: 1, sp: ['sun', 'bub'] }, m: 6, t: 'A HARE!', hi: 'Wrong picture. Somebody mixed them up. Next.', f: ['He looks better in the dark.'], bye: 'Do not tell him we lit it.', say: ['maybe', 'Maybe that is me. Maybe it was a better-looking fellow.'] },
    fox: { x: { dodge: 1, sp: ['sun', 'fib', 'bun'] }, m: 10, t: 'A FOX!', hi: 'No idea what that is. None.', f: ['Some kind of cat?', 'Pointy. Very pointy. Lovely ears, though.'], bye: 'They made my ears too small. HER ears. Whoever she is.', say: ['mabel', 'She was this small. She ate eleven buns. I counted twelve.'] },
    trick: { x: { hats: [[-392, 250], [392, 250]], sp: ['sun', 'twin', 'fib'] }, m: 9, t: 'A FOX IN A HAT!', hi: '...', f: ['You can stop here. If you like.', 'It is warm in there. In a hat. I imagine.'], bye: 'He pulled me out of a hat. Everybody clapped. Nobody asked who put me in.', say: null }
  };
  return ['heart', 'moon', 'key', 'boat', 'fish', 'hat', 'wheel', 'hare', 'fox', 'trick'].map(id => Object.assign(L.find(p => p.id === id), T[id]));
})();
