'use strict';
// Keď je noc v polovici, ozve sa ten, pre koho ju hráč robí: čo sa práve teraz deje v príbehu z karty. Začiatok je na karte, stred na doske, koniec na výhre.
// Jedna krátka veta raz za noc (nie pri každom pokuse), nič nezastaví a na nič nečaká.
window.makeHalf = (G, H) => {
  const { st, lvl, wait } = G;
  // poradie musí sedieť s príbehmi v SHIFT (folk.js), nové pridávať len na koniec; hovorí ten istý človek, ktorý sa ozve potom v meste
  const HALF = {
    loaf: ['Half of them are eating. The other half is staring.', 'She says she is not hungry. She is looking at the oven.', 'They are both at the counter. Still not talking.', 'Her light is on. Good. Ours is, too.', 'Now the icing. He thinks I am doing the accounts.', 'Two hammers have stopped. They can smell it.', 'Twenty noses on my window. I counted.', 'The first one, no. The second one, nearly. He sat down.', 'They have a blanket and no table. It will do.', 'Two tails at the door. Do not tell anybody.'],
    hour: ['The bag is packed. It is standing by the door.', 'Somebody has put a chair next to the telephone.', 'Not yet. My pencil is sharp.', 'He is asleep. Finally. Nobody drop anything.', 'The soup is halfway. So is the clock. Good.', 'They are still dancing. I am not looking at the time.', 'The bell is moving. He has started to run.', 'The ferry agrees now. The baker is still arguing.', 'She is at the window. She is listening.', 'One of them has lost a horse. Both look pleased.'],
    fog: ['Saw something. Small light. Might be her.', "They've stopped rowing. They're looking at us.", 'He is near. I can hear him calling the cat.', "One star so far. They've named it already.", 'I can see her lamp on the hill. It is moving.', 'One goose down. Thirty-nine to go.', "He's put the grey away. He's opened the blue.", 'Still shouting, both of them. Closer, though.', 'Half the guests are here. The cake is still whole.', "She's on the steps. Feet in already."],
    dig: ["That's half. Tide's still out. Keep going.", "It's NODDING! That means KEEP DIGGING!", 'Something made of glass. Easy now.', "He's practising! On a LAMP POST!", 'I heard. One note. From under the sand.', "He's holding the book UPSIDE DOWN! Hurry!", 'He says it is HERE! He also said it was THERE!', 'That is the lid! Where there is a lid...', "The spoon is VERY good! But it's a SPOON!", 'Another stick. This one says: nearly.'],
    cabin: ['They are in the same queue. Both look surprised.', 'They got in. Somebody small is holding his sleeve.', 'She is above her own roof now. She says it needs paint.', 'His eyes are closed. His hand is waving. Good.', 'One cousin is down. The song got better.', 'Same cabin. I checked the number twice.', 'He has found the church. He is turning the map.', 'He got on! He is sitting very straight.', 'Four are in. Two are still negotiating.', 'He is snoring up there. The whole wheel hums.'],
    ship: ["Half are in. Wind's getting up. Keep them coming.", 'I can see their FACES! They can see US!', 'I can see the BAGS! There are so MANY bags!', "She's steering left. Boat's going right.", "Level. All three. I'm not looking.", 'Two boats moved over. Nobody asked them to.', "He's got his best cap on. Coming in slow.", "He saw the rope. He's pretending he didn't.", 'I can smell them from here. I have washed the big bowl.', 'I hear them. They are. Still arguing.'],
    bridge: ['Half are over. The rest are queuing. Politely.', 'Half are over. One stopped to look at the moon.', 'Two songs. Left. Hurry.', 'I can see him. He is holding the key up.', 'Ten at the table. Nobody has started. Good manners.', "He's stopped halfway. ...No. He's walking again.", 'TEN are over! Two of them are still being seals!', 'It is still ticking. I know that tick.', "One's at the rail. The other just put a coat on.", 'The cat is sitting in the middle. It is thinking.']
  };
  // susedia, keď robíš ich vlastnú noc (číslo z kin.js); striedajú sa
  const KIN = {
    0: ['It looked at you! It never looks at ME!', 'Slowly now. It can hear us.'], 1: ['Half the cups are full, dear. The other half is looking at me.', 'Nobody starts before five. I am watching the spoons.'], 2: ['Harold is clapping. He does not have hands.', 'He stopped blowing. He is watching you now.'], 3: ['Yes. Those. Quietly.', 'I saw nothing. Keep going.'],
    4: ['The upper half is happy. The lower half is asking.', 'We heard that. I. I heard that.'], 5: ['I can see the next corner now. That is new.', 'The wind is getting tired. I can tell.'], 6: ['They are golden! Like the SUN! Do not stop!', 'I looked away for ONE second! They are beautiful!'], 7: ['Bear says that was luck.', 'He is giggling. I can hear him giggling.'],
    8: ['That one holds. I jumped on it.', 'Now THAT is a floor. Keep going.'], 9: ['I can read the middle now. The middle is good.', 'That is his writing. He still cannot do an S.'], 10: ['My feet started without me!', 'The lamp posts are doing it too! Look!'], 11: ['Wrong again! Marvellous! I am running out of paper!', 'I did not see that coming. I saw NONE of it coming!'],
    12: ['A little colder, please. It is nearly bearable.', 'I can see my breath. How lovely.'], 13: ['Half the queue is smiling. The other half is sneezing.', 'Look at them! Nobody is in a hurry any more.'], 14: ['My shoulders are coming down.', 'One more. Then one more. Then I am nice again.'], 15: ['Half are home. The others are window shopping.', 'I can hear them. That is the happy buzz.']
  };
  let last = '';
  // [kto, čo] pre rozohratú noc; undefined = táto noc stred nemá
  function line(c) {
    if (!c || c.id !== 'night' || c.mg !== undefined || c.odd !== undefined || H.post.guest || H.dare.guest) return; const s = H.S;
    if (c.kin !== undefined) return KIN[c.kin] && ['k' + c.kin, KIN[c.kin][s.night % 2]]; const l = H.F.SHIFT[c.job], i = l && c.why ? l.findIndex(q => q === c.why || q.vow === c.why.vow) : -1; return i < 0 || !HALF[c.job]?.[i] ? undefined : [l[i].say[0], HALF[c.job][i]];
  }
  async function show() {
    const c = H.cur, q = line(c), key = q && H.S.night + q[1]; if (!q || last === key) return; const d = lvl.def, over = () => lvl.def !== d || st.tut || lvl.have >= lvl.need || st.moves < 1;
    for (let i = 0; i < 14 && (G.saying || G.fibs.ask || document.querySelector('.mini, #sg.on')); i++) { await wait(.5); if (over()) return; } if (over() || G.fibs.ask) return; last = key; /* kým hovorí Fibs, počká */
    const e0 = G.L.by - G.C * G.N / 2 - (G.WIDE ? 4 : 62); H.F.bubble(q[0], q[1], 0, e0); document.querySelector('.mini.f')?.classList.add('hf'); Sound.tick(2);
  }
  return { HALF, KIN, line, show };
};
