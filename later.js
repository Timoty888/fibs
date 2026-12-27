'use strict';
// Ľudia, ktorým hráč v noci pomohol, nezmiznú: o pár nocí sa ozvú z rozsvieteného okna vlastným hlasom a povedia, čo z toho bolo ďalej.
// S.wm = [[práca, číslo príbehu, noc, slovo dodržané]] čaká na ozvenie; S.wl = pri koľkej výhre sa ozval posledný; S.wh = koľkí sa už ozvali.
window.makeLater = (G, H) => {
  const S = () => H.S;
  // [čo pre nich hráč urobil, čo z toho bolo ďalej]; poradie musí sedieť s príbehmi v SHIFT (folk.js), nové pridávať len na koniec
  const SINCE = {
    loaf: [
      ['You fed the night ferry', 'I was the one who cried. It was a very good bun.'],
      ['You baked for a tired nurse', 'I sit down first now. Then I eat. In that order.'],
      ['You baked for two brothers', 'We talk again. Mostly about bread. It is a start.'],
      ['You baked for a new teacher', 'They all drew bread again today. I sleep like a stone.'],
      ['You baked for his eightieth', 'I kept the candle. It has one more evening in it.'],
      ['You fed the roof crew', 'No leak yet. We go up and check. We bring our own loaf.'],
      ['You baked for twenty children', 'I baked one at home! It is flat. Mum says it is art.'],
      ['You found his mother’s bread', 'I bake it myself now. Too much honey. She did that too.'],
      ['You baked for number nine', 'We have a table now. We still eat on the floor on Sundays.'],
      ['You fed two dogs', 'Woof. (He says there are three of them now.)']],
    hour: [
      ['You rang the bell before dawn', 'I came back, you know. I only had to see that I could go.'],
      ['You made midnight ring', 'We still call at midnight. Nobody says who hangs up first.'],
      ['You timed a baby', 'Four eleven. She still thinks that is when mornings start.'],
      ['You woke him for the exam', 'I passed! I am down to four alarms.'],
      ['You saved a soup', 'Tell the clock there is more. And you. You are too thin.'],
      ['You let them dance longer', 'We found out who slowed the clock. We owe him a dance.'],
      ['You got him home by ten', 'I can be out until HALF PAST now. Because of nine fifty.'],
      ['You gave the town one time', 'Nobody has an excuse any more. The children blame you.'],
      ['You rang nine at nine', 'I hear it every night. I say goodnight to it.'],
      ['You saved a game of chess', 'We are playing it again. He cheats. No, HE cheats.']],
    fog: [
      ['You showed a late boat the light', 'Nobody asked where I was. I would like to tell somebody.'],
      ['You lit the way back', 'I knocked. They had kept my cup.'],
      ['You got the old man to his door', 'The cat sits at the window now. He is checking on ME.'],
      ['You cleared the stars for two', 'We got to ninety-one! He says a hundred. He cannot count.'],
      ['You cleared the hill for a doctor', 'Mother and boy are well. They named him Hill.'],
      ['You showed forty geese the water', 'The geese stayed. I have stopped sleeping. I like them.'],
      ['You showed a painter the sea', 'I sold the sea. I kept the fog. It grew on me.'],
      ['You helped two boats meet', 'We go out together now. We still shout. It is a habit.'],
      ['You got the guests to the wedding', 'My aunt followed the wrong trumpet. She is having a great time.'],
      ['You showed her the way home', 'Somebody waved back this morning. Was that you?']],
    dig: [
      ['You dug all of it out', 'It was all there. Even the sock. I had thrown that sock away.'],
      ['You found what the child lost', '...It is called Pim. I tell you that because you found it.'],
      ['You dug up a letter', 'He snores. Nobody writes that in a letter.'],
      ['You found the ring', 'She wears it. There is still sand in the box. We keep that too.'],
      ['You found the trumpet', 'It only plays sad songs at low tide. We plan around it.'],
      ['You found Grandpa’s glasses', 'The bear got a sister now. She has a VERY deep voice.'],
      ['You found his treasure', 'I buried the tin frog again. With a map this time.'],
      ['You found the teapot', 'The crab came to visit. I put a saucer out.'],
      ['You found the king', 'He is jealous of the spoon. We are working on it.'],
      ['You dug up a note', 'You found my note. I sat there too. A little further down.']],
    cabin: [
      ['You stopped it at the top', 'Eleven rounds. We have admitted it by now.'],
      ['You gave them one more ride', 'It was four summers late. It was the best one.'],
      ['You took her up at ninety', 'It does not go faster. I asked again. I will keep asking.'],
      ['You got him up there', 'I went again! I opened one eye. There is a SEA up there.'],
      ['You got three cousins down', 'We have a name now. The Stuck. We sing on Fridays.'],
      ['You found them the same cabin', 'He carved a new date under the old one. His hand is worse.'],
      ['You found his house from the top', 'My map has the whole street now. You are on it.'],
      ['You gave the night guard a turn', 'I ride once a week now. Somebody has to test it.'],
      ['You fitted six aunts in', 'I still cannot feel my left foot. When do we go again?'],
      ['You got the last guest down', 'I have never slept so well. I asked if they rent it out.']],
    ship: [
      ['You got every boat in', 'I was number two in his count. And number two again.'],
      ['You brought them home from sea', 'I ran it a THIRD time. He was in the bath by then.'],
      ['You got the post boat in', 'It was only a postcard. I have read it eleven times.'],
      ['You found her first boat a place', 'It steers now! A bit. To the left.'],
      ['You got three boats in at once', 'It was not a draw. We each know that. Privately.'],
      ['You made room for a stranger', 'One night, I said. I have a key now. And a hook for my coat.'],
      ['You got the old captain in', 'I go and look at the cap sometimes. It suits the wheel.'],
      ['You got the lonely boat in', 'I say it now when I am not fine. It is quicker.'],
      ['You got the apples in', 'We are out of apples. We are not out of pie.'],
      ['You got the band in', 'I am never getting on a boat again. So I live here now.']],
    bridge: [
      ['You built them a way over', 'I missed the ferry again today. I hoped you would build one.'],
      ['You built a way home', 'I know where my shoe is. I like that it is still there.'],
      ['You got her mother across', 'I saw the wet coat at the back. I sang the last one for her.'],
      ['You got the key across', 'Dad has his own key now. It is made of chocolate.'],
      ['You got eight guests across', 'We do it every month now. I bring the chairs.'],
      ['You built him a way to say sorry', 'I never needed the letter. I was only scared of the door.'],
      ['You got a whole class across', 'WOOF. I mean ARF. It is different. Seals say ARF.'],
      ['You got the parcel across', 'It ticks in our kitchen now. We thought it was a mouse.'],
      ['You built them a middle', 'We are past the weather now. We are on to the neighbours.'],
      ['You built a bridge for a cat', 'It sleeps at both houses. It has told neither of us.']]
  };
  for (const j in SINCE) SINCE[j].push(...window.NIGHTS2[j].map(a => [a[6], a[7]])); // druhé diely
  // po výhre v obyčajnej nočnej zmene: zapamätať si, komu to bolo
  function did(job, i, kept) { if (!SINCE[job]?.[i]) return; const s = S(), l = (s.wm ||= []); l.push([job, i, s.night, kept ? 1 : 0]); if (l.length > 14) l.splice(0, l.length - 14); }
  // ozve sa ten, na koho už hráč skoro zabudol: aspoň štyri noci potom, a najviac jeden za dve výhry
  const ripe = () => { const s = S(); if (!s) return -1; if (!s.wm && s.wy) s.wm = Object.entries(s.wy).filter(([j, k]) => SINCE[j] && k > 0).map(([j, k]) => [j, (k - 1) % SINCE[j].length, (s.night || 0) - 5, 0]).sort(() => Math.random() - .5); /* staršia hra: posledný príbeh z každej práce */ if (!s.wm?.length || H.kin.total() - (s.wl ?? -9) < 2) return -1; return s.wm.findIndex(o => s.night - o[2] >= 4); };
  // [kto, čo], a done() až keď to hráč naozaj mohol vidieť; kto už medzitým odišiel hrať, tomu sa ozve nabudúce
  function next() {
    const i = ripe(); if (i < 0) return null; const s = S(), o = s.wm[i]; return { q: SINCE[o[0]][o[1]], done() {
      const k = s.wm.indexOf(o); if (k < 0) return; s.wm.splice(k, 1); s.wl = H.kin.total(); s.wh = (s.wh || 0) + 1; const vow = H.F.SHIFT[o[0]][o[1]].vow, e = (s.log || []).filter(x => x.t === vow && x.e === 'kept').pop(); if (e) e.l = [o[0], o[1]]; /* a ostane to aj v knihe pri tom sľube */ H.save();
    } };
  }
  return { SINCE, did, ripe: () => ripe() >= 0, next, of: l => l && SINCE[l[0]]?.[l[1]] };
};
