'use strict';
// Pravdivé veci: kto sa naučí Fibs čítať, tomu raz za čas povie niečo o sebe a vôbec sa pri tom nepohne. Ozve sa v leveli hneď po tom, čo ju hráč uhádol,
// alebo po návrate do mesta, keď tam práve nikto iný nemá čo povedať. Zostanú v zápiskoch o Fibs a niekto z mesta na ne neskôr zareaguje.
// Počíta sa z toho istého čísla, ktoré vidno v zápiskoch (S.fib.ok). Uložené: S.fib.tl = poradové čísla povedaných viet, S.fib.ta = výhra, po ktorej povedala poslednú.
window.makeTruth = (G, H) => {
  const { wait, lvl, st, fibs, pose } = G, S = () => H.S, GAP = 2;
  const NEED = [3, 6, 10, 15, 22, 30, 40, 55]; // koľkokrát ju treba uhádnuť, kým povie prvú, druhú...
  const T = [
    ['The bun on the sill? That is me. Every evening.', s => s.bun?.n > 0, ['mabel', 'She told you about the bun? I never asked. I only bake one more.']],
    ['I cannot whistle. I say I will not. I cannot.', 0, ['moss', "Fox can't whistle. Heard her try. Said nothing."]],
    ['When you go home, I sit on your side. It is warmer there.', 0, ['wren', 'She sits on your side when you are gone. She said I did not see that. I did.']],
    ['I steal your marbles so that you look up.', 0, ['juno', 'She steals them so you look UP? That is the best reason EVER!']],
    ['I practised lying on a pigeon. The pigeon knew.', 0, ['barn', 'That pigeon sits on my window. It does not believe me, either.']],
    ['I counted the lamps the night it went dark. I still count them.', 0, ['otto', 'She counts the lamps. Every night. I hear her... count.']],
    ['The first time you believed me, I did not know what to do with my face.', 0, ['mabel', 'I remember that face. As if somebody had handed her a house.']],
    ['I know you can read me. I could have made it harder. I did not want to.', 0, ['truly', 'She let you? She never let me. I am not sad. ...I am a little sad.'], ['moss', "She let you see. That's a lot, from a fox."]]
  ], HI = ['Fine. One true thing.', 'One more true one.', 'This is true.', 'True. Check my ears.', 'No tricks now.', 'Quietly.', 'This one is hard.', ''];
  const mem = () => S()?.fib, had = () => mem()?.tl || [];
  // ktorá veta je na rade: undefined = ešte nie
  function due() {
    const f = mem(), n = had().length; if (!f || !(f.ok >= NEED[n]) || (S().n || 0) - (f.ta ?? -9) < GAP || H.post.guest || H.dare.guest || H.far?.cast) return;
    const i = T.findIndex(([, ok], i) => !had().includes(i) && (!ok || ok(S()))); return i < 0 ? undefined : i;
  }
  function take(i) { const f = mem(), n = had().length; (f.tl ||= []).push(i); f.ta = S().n || 0; for (const e of T[i].slice(2)) if (H.F.met(e[0])) { H.F.echo(e[0], e[1], 8); break; } H.save(); return (HI[n] ? HI[n] + ' ' : '') + T[i][0]; }
  // v leveli: počká, kým hráč dočíta, čo mu povedala, a dosku pritom nezastaví
  async function soon() {
    const i = due(), d = lvl.def; if (i === undefined) return;
    for (let k = 0; k < 30; k++) { await wait(.5); if (lvl.def !== d || st.over || lvl.have >= lvl.need || st.moves < 2) return; if (k > 1 && !G.saying && !fibs.ask && !st.busy) { const t = take(i); pose('kind', 4.5); G.say(t, 6, 'She never moved. It is in your book.'); return; } }
  }
  const town = () => { const i = due(); return i === undefined ? '' : take(i); };
  // do knihy: čo už povedala a čo treba na ďalšiu
  const list = () => had().map(i => T[i][0]), more = () => { const f = mem(), n = had().length, k = NEED[n] - (f?.ok || 0); return n >= T.length ? 'That was the last one. She says eight is a lot.' : k > 0 ? `Read her right ${k === 1 ? 'once more' : k + ' more times'} and she will tell you ${n ? 'another' : 'one true thing'}.` : 'She owes you a true one.'; };
  return { T, NEED, HI, due, soon, town, list, more, told: i => had().includes(i) };
};
