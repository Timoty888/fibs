'use strict';
// Kto si prisadne k stolíku. Každý hrá, blafuje a verí inak a každého prezradí niečo iné: slovo, pohyb, nedohraná nota.
// {n} = koľko naozaj prasklo, {c} = koľko povedal, {d} = rozdiel. tell = [ako často znamenie pri pravde, pri klamstve].
// x: vidí len to, čo by videl človek: up = o koľko vedie, hurt = koľkokrát si mu klamal, rate = podiel klamstiev, s/y = jeho a tvoje body, rd = kolo.
window.SEATS = (() => {
  const mix = (a, b) => a + Math.random() * (b - a), C = v => Math.max(0, Math.min(1, v));
  return {
    mabel: {
      n: 'Mabel', her: 1, ic: 'bun', cloth: '#b3264d', card: 'Mabel brought buns. She says it is not a bribe.', play: .32, tell: [0, 0],
      lie: (x, n) => n > 9 && n < 13, amt: () => 13, judge: (c, x) => [0, .22, .55, .8][Math.min(3, x.hurt)],
      begin: 'You first, love. Have you eaten?', shut: ['My turn. Mind the flour.', 'My go. Hands are washed. Mostly.', 'My turn, love. Shut your eyes, it is a surprise.'], up: 'Am I winning? Oh dear. Sorry.', dn: 'You are good at this! Look at you!',
      say: [['{c}, love. I counted on my fingers.', 'That was {c}. Lovely noise.', '{c}. And there is a bun for you.'], ['Thirteen, love.', 'Thirteen. Same as every morning.', 'That was thirteen.']],
      tt: '{n}. You see? You can just tell people.', tf: 'It was {n}. A baker always adds one. It is manners.', ct: 'But I counted them! Double? Oh, that is too much.', cf: '{n}, then. I always add one. Nobody ever minded.',
      yt: '{c}! Well done, love.', yf: x => x.hurt < 2 ? 'Only {n}? You must have counted the buns.' : x.hurt < 3 ? '{n}. That is twice, love.' : '{n}. ...I baked for {c}. It is fine.', gf: 'I am sorry, love. It did not sound like you.', gt: 'It was true? Oh no. Take double. Take a bun.',
      think: '{c}? Goodness.', yes: 'Of course I believe you.', no: 'No, love. I do not think so.', win: 'She is glad you won. She would have felt awful.', lose: 'She won. She has apologised four times.', sn: ['She counted on her fingers.', 'Bakers count to thirteen.'], note: 'When Mabel says thirteen, it was a dozen. Or nearly.', echo: ['wren', 'Mum says you won at the table. She was SO happy. She lost!']
    },
    barn: {
      n: 'Barnaby', ic: 'clock', sg: 'tilt', cloth: '#1f7a4f', card: 'He has set a timer. It is for himself.', play: .5, tell: [.08, .92], lie: x => Math.random() < C(.4 + x.up * .003), amt: n => Math.max(n + 3, Math.round(n * mix(1.25, 1.55))), judge: (c, x) => c < 13 ? .04 : c < 18 ? .22 + x.rate * .25 : c < 23 ? .55 : .88,
      begin: 'You first. I have set a timer. It is for me.', shut: ['My move. Forty seconds, at most.', 'Kindly face the clock.', 'My turn. One moment. Exactly one.'], up: 'I am ahead by {d}. I was not going to mention it.', dn: 'Behind by {d}. Noted.',
      say: [['Precisely {c}.', '{c}. Precisely.', 'It was precisely {c}.'], ['Roughly {c}.', '{c}. Roughly.', 'Oh, roughly {c}.']],
      tt: '{n}. As stated.', tf: 'It was {n}. I did say roughly.', ct: 'I keep a record, you know. {n}. Double.', cf: '{n}. I said roughly. That was my mistake.',
      yt: 'It adds up.', yf: '{n}? My sum was sound. You were not.', gf: 'I did the sum. {n}, not {c}.', gt: '{n}? Then the board is wrong. ...No. I am.',
      think: '{c}. Let me do the sum.', yes: 'It adds up.', no: 'That does not add up.', win: 'He is winding a clock that is already wound.', lose: 'It took eleven minutes. He enjoyed nine.', sn: ['He said "precisely".', 'He said "roughly".'], note: 'Barnaby says "precisely" when it is true, "roughly" when it is not. And he never believes a big number.', echo: ['mabel', 'Barnaby lost to you. He told me the exact minute it happened.']
    },
    moss: {
      n: 'Captain Moss', s: 'Moss', ic: 'anchor', sg: 'puff', cloth: '#0f6a86', card: 'He says nothing. The chair says: sit.', play: .4, tell: [.07, .93], lie: x => Math.random() < .46, amt: n => Math.round(Math.max(n + 6, n * mix(1.8, 2.5))), judge: (c, x) => c < 6 ? .62 : c < 9 ? .3 : c > 29 ? .12 : .1 + x.rate * .3,
      begin: 'You first. I have got all night.', shut: ['My go.', 'Mind the sail.', 'Eyes on the water.'], up: 'Good wind tonight.', dn: 'Been further behind. Got home.',
      say: [['{c}.', 'Got {c}.', '{c}. That is all.'], ['{c}! Big as barrels, they were!', '{c}. One of them waved at me.', 'There I was. One marble. Then {c}!', '{c}! And that is the small half of it.']],
      tt: 'Aye. {n}.', tf: 'It was {n}. Good story, though.', ct: 'A man says {n}, it is {n}. Double.', cf: '{n}. ...The barrels were true.',
      yt: 'Fair.', yf: '{n}?! I told Juno about your {c}!', gf: 'I know a tall tale. I own most of them.', gt: 'Huh. {n} it was. Nobody says {c} if it is true.',
      think: '{c}. Hm.', yes: 'Aye.', no: x => x.c < 9 ? 'Nobody pops that few. What are you hiding?' : 'Tall tale.', win: 'He says you have sea legs. He is rowing you home.', lose: 'Old dog. New table.', sn: ['He said very little.', 'He told a story.'], note: 'Moss says little when it is true. When he tells a story, it is a story. And he never trusts a small number.', echo: ['juno', 'Moss says you beat him. He says it was the wind.']
    },
    wren: {
      n: 'Wren', her: 1, ic: 'hat', sg: 'shake', cloth: '#c8482c', card: 'She is allowed up late. She says.', play: .3, tell: [.10, .94], lie: x => Math.random() < .55, amt: n => Math.max(n + 3, Math.round(n * mix(1.4, 2.2))), judge: (c, x) => c > 25 ? .5 : .34,
      begin: 'Me! Me! No. You first. Mum says guests first.', shut: ['My turn! No looking! You looked!', 'Close your eyes. I can see you!', 'Mine! Mine!'], up: 'I am WINNING! Did Fibs see?', dn: 'You are bigger. It does not count.',
      say: [['{c}! Real ones!', '{c}! I do not have that many fingers!', '{c}! Promise!'], ['Um. {c}.', 'It was... um... {c}.', '{c}. I am not laughing. Um.']],
      tt: 'Told you! {n}!', tf: 'It was {n}! I fibbed! Fibs taught me!', ct: 'It was TRUE! {n}! Double! Ha!', cf: 'Aww. {n}. How did you KNOW?',
      yt: 'I knew it.', yf: '{n}?! You fibbed to a CHILD!', gf: 'HA! {n}! I got you! I got you!', gt: 'Oh. {n}. Do not tell Mum.',
      think: '{c}... {c}...', yes: 'I believe you! Is it true?', no: 'FIB! Fib fib fib!', win: 'Again! Again! One more! Mum said one more!', lose: 'She beat a grown-up. Everybody will know by breakfast.', sn: ['She sat still.', 'She shook, and she said "um".'], note: 'Wren giggles when she fibs. She thinks nobody can see it.', echo: ['mabel', 'Wren wants a rematch. She has been practising her face. In the spoon.']
    },
    otto: {
      n: 'Otto', ic: 'note', sg: 'hum', cloth: '#8a4416', card: 'He hums while he plays. Listen to the end.', play: .45, tell: [.08, .92], lie: x => Math.random() < .45, amt: n => Math.max(n + 3, Math.round(n * mix(1.3, 1.9))), judge: (c, x) => .08 + x.rate * .3 + (c > 21 ? .3 : 0),
      begin: 'You first. I will hum something quiet.', shut: ['My turn. Listen, if you like.', 'One song. A short one.', 'Mine. In three, two...'], up: 'We are in a good key.', dn: 'Slow start. The good ones have those.',
      say: [['{c}. Hear that?', '{c}, my friend.', 'I make it {c}.'], ['{c}. Hear that?', '{c}, my friend.', 'I make it {c}.']],
      tt: '{n}. The tune was whole. So was I.', tf: '{n}. You did not hear it stop short.', ct: 'I played it to the end! {n}. Double.', cf: '{n}. You heard the missing note. Nobody does.',
      yt: 'In tune.', yf: '{n}? You never missed a beat.', gf: 'A little flat, that one. {n}.', gt: '{n}, true? My ear is getting old.',
      think: '{c}. Let me hear it again.', yes: 'In tune. I believe it.', no: 'No. That was off key.', win: 'He is writing you into the second verse.', lose: 'He bowed. To the marbles.', sn: ['He hummed all four notes.', 'He left out the last note.'], note: 'Otto hums four notes when it is true. When he fibs, the last one is missing.', echo: ['barn', 'Otto lost to you in four-four time. He was rather pleased with the ending.']
    },
    juno: {
      n: 'Juno', her: 1, ic: 'env', sg: 'turn', cloth: '#0c7f7a', card: 'She has six minutes before the next round.', play: .55, tell: [.12, .88], lie: x => Math.random() < .42, amt: n => Math.max(n + 3, Math.round(n * mix(1.3, 1.8))), judge: (c, x) => .06 + x.rate * .72 + (c > 28 ? .2 : 0),
      begin: 'You first. I have six minutes before the next round.', shut: ['My turn. Sealed until I say so.', 'Do not open it. It is addressed to me.', 'Mine. Express.'], up: 'Ahead of schedule.', dn: 'Running late. I will catch up. I always do.',
      say: [['{c}. Signed and sealed.', 'A message for you: {c}.', '{c}. No stamp needed.'], ['{c}. Signed and sealed.', 'A message for you: {c}.', '{c}. No stamp needed.']],
      tt: '{n}. Delivered as promised.', tf: 'It was {n}. Wrong envelope. Sorry.', ct: '{n}. The post does not lie. Double.', cf: '{n}. I looked at my bag, did I not.',
      yt: 'Received.', yf: '{n}? Return to sender!', gf: 'I read envelopes all day. {n}, not {c}.', gt: '{n}? Lost in the post. My fault.',
      think: '{c}. Let me see your record.', yes: 'Your record is clean enough. Accepted.', no: 'Not with your record.', win: 'She is delivering the news herself. Door to door.', lose: 'She won with four minutes to spare.', sn: ['She looked straight at you.', 'She turned to her bag.'], note: 'Juno turns to her bag when she fibs. And she remembers every fib you told tonight.', echo: ['moss', 'Juno says you won. She told every house. Twice.']
    },
    truly: {
      n: 'Truly', her: 1, ic: 'paw', sg: 'hic', cloth: '#5a6bb0', card: 'She cannot lie. She has brought a glass of water for it.', play: .6, tell: [.24, 1], lie: x => Math.random() < (x.up < 0 ? .48 : .3), amt: n => Math.max(n + 3, Math.round(n * mix(1.3, 1.9))), judge: () => .12,
      begin: 'You first. I should tell you I read about this game.', shut: ['My turn. I have nineteen pencils. Sorry. My turn.', 'Do not look. I would tell you if you asked.', 'Mine. I am nervous. I also like your shoes.'], up: 'I am winning. I am not even sorry. That is new.', dn: 'I am losing. It is quite interesting.',
      say: [['{c}. I am a little proud.', '{c}. I also ate your biscuit.', '{c}. I wanted the red ones.'], ['{c}. HIC!', '{c}. Excuse me. HIC!', 'It was HIC! It was {c}.']],
      tt: '{n}. I told you. I tell everybody.', tf: 'It was {n}. I lied! I feel awful. I feel great.', ct: '{n}. It was only a hiccup. Double, please.', cf: '{n}. It hurts when I do that.',
      yt: 'I believed you. It saves time.', yf: '{n}? You did not even hiccup.', gf: '{n}. I guessed. I am as surprised as you.', gt: 'It was {n}. I doubted you. I wrote it down.',
      think: '{c}. I have no idea.', yes: 'I will believe you. I like it better.', no: 'No. Fibs told me what your face does.', win: 'She says you play like her sister. She means it kindly.', lose: 'She told you she would win. She wrote it down first.', sn: ['No hiccup.', 'She had the hiccups.'], note: 'Truly always hiccups when she fibs. But sometimes a hiccup is only a hiccup.', echo: ['fibs', 'You beat my sister. She told me. Then she told me everything else.']
    },
    vera: {
      n: 'Vera', her: 1, ic: 'moon', sg: 'stare', cloth: '#262c66', card: 'A white boat at the quay. She says she is not staying. One game.', play: .48, tell: [0, 1], quiet: 1, amt: (n, x) => Math.max(n + 5, Math.round(n * 1.8), Math.min(n * 3, 100 - x.s)),
      lie: (x, n) => !x.once && x.rd > 1 && (x.s + n < 100 && x.s + Math.round(n * 1.9) >= 100 || x.up < -34 || x.rd > 5), judge: (c, x) => x.true ? .06 : .55,
      begin: 'You first. I never lied to you. I will not start with marbles.', shut: ['My turn. You may keep your eyes open.', 'Mine. It will not take long.', 'My turn. I like the quiet here.'], up: 'I am ahead. You could stop. You never do.', dn: 'You are better at this than you were at lending.',
      say: [['{c}.', 'It was {c}.', '{c}. You may check.'], ['{c}.', 'It was {c}.', '{c}. You may check.']],
      tt: '{n}. As I said.', tf: 'It was {n}. That was the first one. It was easier than I thought.', ct: '{n}. I told you. Double.', cf: '{n}. ...You were looking at my eyes.',
      yt: 'True. I know.', yf: '{n}. I did not see that. Good.', gf: '{n}. You looked at the board before you spoke.', gt: '{n}. I was wrong about you. Again.',
      think: '{c}.', yes: 'I believe you.', no: 'No.', win: 'She puts a small purse on the table. Then she stands up.', lose: 'She leaves the purse where you can see it. "Another night," she says.', sn: ['She blinked.', 'She did not blink once.'], note: 'Vera lies once a game, when it matters most. She does not blink.', echo: ['otto', 'The white boat was here. I heard it leave. It sounded lighter.']
    }
  };
})();
