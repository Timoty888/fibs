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
  // prehra: ten istý človek povie, ako sa zatiaľ čaká; príbeh neskončil, iba ešte nie je hotový. Povie to pri prvej prehre v noci, potom sa vrátia vety z folk.js
  const STILL = {
    loaf: ['The ferry is still here. I hid the rope.', 'She put her coat on. I took it off again.', 'They left. By two different doors. They will be back.', 'Her light is still on. So is my oven.', 'He has not noticed a thing. We still have tonight.', 'They still say they are not hungry. I can hear their stomachs.', 'Twenty children are singing now. It is about bread. Hurry.', 'He says it does not matter. It does.', 'They have found one chair. They are taking turns.', 'Both dogs are still sitting. Very politely.'],
    hour: ['It is not dawn yet. I checked. There is time.', 'It is nearly midnight. I can make nearly last a while.', 'The baby is late. For once, I approve.', 'He has set a seventh alarm. Please.', 'She is still stirring. She can stir for a while.', 'They have sat down. Their feet have not.', 'He is still on the corner. He is looking up at me.', 'Now it is four different times. Somebody bought a clock.', 'She is still listening. It is not nine yet.', 'Same rook, same square. Neither of them looks up.'],
    fog: ["She's still out. I've put the kettle on. For two.", "They're still there. I can hear the oars.", "He's singing to the cat now. Wrong direction.", "They won't go to bed. I've lent them my coat.", 'Her lamp has stopped on the hill. She is waiting for us.', 'Still circling. Getting louder about it.', "Day ten. He's bought more grey.", "They've run out of shouting. They're banging pots.", 'The trumpet is tired. The cake is not. Once more.', "She's sitting on the steps. Not leaving."],
    dig: ["It's still down there. Sand keeps things.", "It sat DOWN! It's WAITING! It has a BISCUIT!", 'It waited for years. It can wait for one more go.', 'She asked him what is wrong! He said NOTHING! Hurry!', 'The band. Is humming. The trumpet part.', "He's telling it by HEART! The bear is a DUCK now!", "He's drawing the map NOW! Sixty years LATE!", 'We had tea from a jug. Nobody said a word about it.', 'The spoon forgot its WORDS!', "Stick's still there. Somebody wants it read."],
    cabin: ['They are both reading the same poster. For ten minutes.', 'They are still in the queue. He bought more candy floss.', 'She has brought a cushion. She is not going home.', 'He has tied his shoes four times. He is still here.', 'Still up there. They have started the song again.', 'They are holding the door for each other. Since eight.', 'He is drawing the map bigger. He has time, he says.', 'He let somebody go first. Again. Make him take it.', 'The sixth aunt has gone to fetch a shoehorn.', 'Still asleep. Somebody threw him a pillow. It missed.'],
    ship: ["Still boats out there. I'm not going in.", 'The little one is still WAVING! With BOTH arms!', 'Nobody went home! They all say they like the AIR!', "She's going round the buoy. Again. On purpose, she says.", "They've stopped. They're arguing about who was first.", "Still out there. Hasn't asked twice. I noticed.", 'He went round again. Wants it straight. Fair.', "He's still rowing. Says he likes it. He doesn't.", 'The baskets are still empty. So are my pie dishes.', 'They missed. The pier. They are. Taking it from the top.'],
    bridge: ["They're sitting on their bags. Nobody's cross. Yet.", 'They are still waiting for that ferry. I have written to it.', 'The choir. Is singing. Very slowly.', 'They are still on the step. Somebody has found cards.', 'All the plates are back in the oven. They can wait.', "He's written it a sixth time. He's still here, though.", "The seals are SINGING to them! It's NOT helping!", 'It is ticking faster. No. That is me.', 'Both on their own side. Both looking over.', 'The cat went back to the old house. He is calling it.']
  };
  for (const j in HALF) { HALF[j].push(...window.NIGHTS2[j].map(a => a[4])); STILL[j].push(...window.NIGHTS2[j].map(a => a[5])); } // druhé diely
  // susedia, keď robíš ich vlastnú noc (číslo z kin.js); striedajú sa
  const KIN = {
    0: ['It looked at you! It never looks at ME!', 'Slowly now. It can hear us.'], 1: ['Half the cups are full, dear. The other half is looking at me.', 'Nobody starts before five. I am watching the spoons.'], 2: ['Harold is clapping. He does not have hands.', 'He stopped blowing. He is watching you now.'], 3: ['Yes. Those. Quietly.', 'I saw nothing. Keep going.'],
    4: ['The upper half is happy. The lower half is asking.', 'We heard that. I. I heard that.'], 5: ['I can see the next corner now. That is new.', 'The wind is getting tired. I can tell.'], 6: ['They are golden! Like the SUN! Do not stop!', 'I looked away for ONE second! They are beautiful!'], 7: ['Bear says that was luck.', 'He is giggling. I can hear him giggling.'],
    8: ['That one holds. I jumped on it.', 'Now THAT is a floor. Keep going.'], 9: ['I can read the middle now. The middle is good.', 'That is his writing. He still cannot do an S.'], 10: ['My feet started without me!', 'The lamp posts are doing it too! Look!'], 11: ['Wrong again! Marvellous! I am running out of paper!', 'I did not see that coming. I saw NONE of it coming!'],
    12: ['A little colder, please. It is nearly bearable.', 'I can see my breath. How lovely.'], 13: ['Half the queue is smiling. The other half is sneezing.', 'Look at them! Nobody is in a hurry any more.'], 14: ['My shoulders are coming down.', 'One more. Then one more. Then I am nice again.'], 15: ['Half are home. The others are window shopping.', 'I can hear them. That is the happy buzz.']
  };
  // Dvere na ulici: prvé dve prehry pri tých istých dverách. Čo sa za nimi deje, kým hráč skúša znova; potom už zostanú len krátke poznámky toho človeka (LOST v folk.js).
  // Posledné dvere ulice majú dve podoby (vary), preto kľúč s menom. Nič z toho nesmie prezradiť, čo príde po výhre, ani tvrdiť, že sa niečo stratilo.
  const DOOR = {
    b1: ['The dough is still here. I told it to wait.', 'I already told everybody we did it. So we have to.'],
    b2: ['He is behind the shutter. I can see his shoes.', 'He asked what the noise was. I said: breakfast.'],
    b3: ['It is still up there. I said good evening. It did not.', 'I am on the ladder. Not going up. Not going down.'],
    b4: ['I put my coat around the jar. She is still in there.', 'I talk to her through the ice. Do not tell anybody.'],
    b5: ['Mum turned over. She is still asleep. Keep going!', 'I put a blanket along the door. For the smell.'],
    b6wren: ['There is still a hole. I put my hand on it.', 'I told her about the sea. Now she cannot wait.'],
    b6mabel: ['I am not worried. I only checked the rope four times.', 'She asked if boats get cold. I gave her my good blanket.'],
    c1: ['It is. On my tongue. Once more.', 'Do not go. The door. Is open.'],
    c2: ['She looked out. She went back in. She is not satisfied.', 'The child says it will work. The child is usually right.'],
    c3: ['Somebody. Opened a door. To listen.', 'I sat down. Step nine. Nice. Step.'],
    c4: ['They are still in there. They do not know we tried.', 'I brought them tea. Nobody heard me knock.'],
    c5: ['I pulled the rope. The rope pulled back.', 'The bell said no. We are not speaking at the moment.'],
    c6otto: ['Nobody. Coughed. They are. Waiting.', 'I know. How it ends. I want. To hear it.'],
    c6barn: ['Otto is in the front row. He is not looking at his watch.', 'It stood still for years. It will not mind one more go.'],
    h1: ['I sat ON the bag! So it does not get any fuller!', 'One of them has PERFUME on it! We have to go AGAIN!'],
    h2: ['She looked out. Shut the window again. Saw us, though.', 'She put a lamp out for us. Did not say why.'],
    h3: ['The bag is WAVING at me! Or that was a fish!', 'My feet are wet! BOTH of them! I am not even sorry!'],
    h4: ["They're still out there. One of them wants a refund.", 'The horn coughed. I coughed back. We are close now.'],
    h5: ['I blew them ALL up myself! I am VERY dizzy! Again!', 'A seagull is looking at them! Hurry! HURRY!'],
    h6juno: ['He is walking up and down out there! He KNOWS!', 'I am SITTING on his letter! He asked! I whistled!'],
    h6moss: ['Got as far as the first line. Then the fog.', 'Still standing here. Still holding it. One more time.'],
    p1: ['It heard us. Old gates like to be asked twice.', 'The water is dark. It has been dark for longer than this.'],
    p2: ['Kicked a bucket in the dark. Twice. Same bucket.', 'Smells like it used to in here. That was only the oil. My eyes.'],
    p3: ['Out there. Somebody. Is holding. Their breath.', 'The rope. Is cold. My hands. Are not.'],
    p4: ['I polished one while you played. It helps to do something.', 'Glass is patient. It was sand for a very long time.'],
    p5: ['One page is sticking out. I can read one word. It is "the".', 'I have kept a chair free for you. For the reading.'],
    p6: ["Somebody is holding my paw. I'm not saying who. Again.", 'Moss stopped blinking. He thinks that helps.'],
    f1: ['She is still at the edge. She has not turned around.', 'She asked if her house is still there. I looked. It is.'],
    f2: ['He moved the milk to the other hand. He is still here.', 'He says ten more minutes. He has said that before.'],
    f3: ['She came back for dry shoes. The cake is fine.', 'She says she will start without us. She will.'],
    f4: ['His eyes are still shut. He asked if we are there. We are not.', 'He asked if it is a long bridge. I said yes. It is.'],
    f5: ['The dog sat down. Somebody sat down next to it.', 'The dog found a stick. It is one of our planks.'],
    f6: ['She is still there. The ticket is wet now.', 'She took one step. Then three back. I counted the one.']
  };
  let last = '', lost = '';
  // [kto, čo] pre rozohratú noc; undefined = táto noc stred nemá
  function line(c) {
    if (!c || c.id !== 'night' || c.mg !== undefined || c.odd !== undefined || H.post.guest || H.dare.guest) return; const s = H.S;
    if (c.kin !== undefined) return KIN[c.kin] && ['k' + c.kin, KIN[c.kin][s.night % 2]]; return story(c, HALF);
  }
  const story = (c, L) => { const l = H.F.SHIFT[c.job], i = l && c.why ? l.findIndex(q => q === c.why || q.vow === c.why.vow) : -1; return i < 0 || !L[c.job]?.[i] ? undefined : [l[i].say[0], L[c.job][i]]; };
  const door = c => { const l = DOOR[c.id] || DOOR[c.id + c.by], f = H.S.fail, t = l && !(H.S.done || {})[c.id] /* hotové dvere sa dajú hrať znova pre hviezdy: tam už za nimi nikto nečaká */ && f?.id === c.id && l[f.n - 1]; return t ? [c.by, t] : undefined; };
  const still = c => { const w = door(c); if (w) return w; if (c.id !== 'night' || c.kin !== undefined || c.mg !== undefined || c.odd !== undefined) return; const q = story(c, STILL), key = q && H.S.night + q[1]; if (!q || lost === key) return; lost = key; return q; };
  async function show() {
    const c = H.cur, q = line(c), key = q && H.S.night + q[1]; if (!q || last === key) return; const d = lvl.def, over = () => lvl.def !== d || st.tut || lvl.have >= lvl.need || st.moves < 1;
    for (let i = 0; i < 14 && (G.saying || G.fibs.ask || document.querySelector('.mini, #sg.on')); i++) { await wait(.5); if (over()) return; } if (over() || G.fibs.ask) return; last = key; /* kým hovorí Fibs, počká */
    const e0 = G.L.by - G.C * G.N / 2 - (G.WIDE ? 4 : 62); H.F.bubble(q[0], q[1], 0, e0); document.querySelector('.mini.f')?.classList.add('hf'); Sound.tick(2);
  }
  return { HALF, STILL, KIN, DOOR, line, still, show };
};
