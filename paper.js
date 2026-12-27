'use strict';
// The Daily Fib: Fibs vydáva noviny. Raz za deň tri správy z hráčovho vlastného mesta, dve pravdivé a jedna jej. Ťukni na tú jej.
// Správy vznikajú z toho, čo hráč zažil, postavil a sľúbil, takže noviny nenápadne opakujú príbeh a nikto nemá rovnaké.
// Každá správa má pravdivú podobu (t), vymyslenú (x) a opravu (c), ktorá povie, ako to bolo naozaj. Vymyslená nesmie byť pravdivá v žiadnom uložení hry.
window.makePaper = (G, H) => {
  const { $, any, clamp, lerp, wait, tween, sc, spr, A, P, pose, say, E } = G, { h, btn, img, panel, close } = H.B.ui, S = () => H.S, day = () => H.dare.day(), me = () => (S().np ||= { d: 0, n: 0, s: 0, b: 0, ok: 0, r: [] });
  const WHO = { mabel: 'Mabel', barn: 'Barnaby', moss: 'Captain Moss' }, HOST = { mabel: "at Mabel's", barn: "at Barnaby's", moss: "on Moss's boat", fibs: "in Fibs' attic" }, PL = { square: 'on the square', hill: 'on the hill', harbour: 'in the harbour' }, ROOF = ['Red', 'Teal', 'Plum'], VANE = ['fox', 'rooster', 'star'];
  const other = (l, not) => any(l.filter(x => x !== not)), NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'];

  // ---------- správy: [id, tvár, podmienka, pravda, výmysel, oprava] ----------
  const LORE = [
    ['bread', 'mabel', 1, 'Mabel had no bread. For one night. She still counts it.', 'Mabel had no bread for a whole winter.', 'One night. She still counts it.'],
    ['buns', 'mabel', 'w:mabel', 'Fibs bought two buns that night. One was for somebody else.', 'Fibs bought one bun that night. She ate it alone.', 'Two buns. One was for somebody else.'],
    ['stop', 'barn', 2, 'Barnaby stopped the town clock himself. On purpose.', 'It was the storm that stopped the town clock.', 'Barnaby stopped it himself. To keep her hour.'],
    ['ten', 'barn', 2, 'For four years it was ten to two. All day. All night.', 'For four years it was midnight in Truehaven.', 'It was ten to two. That is when she left.'],
    ['early', 'barn', 'w:barn', 'The fox was early that night. She asked for the time twice.', 'The fox was late that night. That is why it all went wrong.', 'She was early. She asked for the time twice.'],
    ['tick', 'moss', 'w:moss', 'Captain Moss saw it: the fox had two tickets.', 'Captain Moss saw it: the fox had one ticket. One way.', 'Two tickets. One was for somebody.'],
    ['quay', 'moss', 'w:moss', 'The fox sat on the quay till sunrise. Nobody came.', 'The fox sat on the quay for ten minutes. Then she went home.', 'She sat there till sunrise. Nobody came.'],
    ['fog', 'moss', 3, 'The boats were lost in the fog. Now they come home.', 'Captain Moss has sold his boat.', 'Never. It leaks, but it is his.'],
    ['wheel', 'fibs', 4, 'The big wheel turns again. A fox dared somebody.', 'The big wheel is still stuck. Eight cabins up there.', 'It turns. I dared you. You did it.'],
    ['b1', 'wren', 'b1', 'Wren copies every move of the keeper. Mirrored.', 'Wren never copies anybody. She told us so.', 'She does what you do. Everything.'],
    ['b2', 'mabel', 'b2', 'Mr. Quince opened one shutter. One is a lot.', 'Mr. Quince has closed the jam shop for ever.', 'He opened one shutter. One is a lot.'],
    ['b3', 'wren', 'b3', 'The ghost in the attic was a coat. A recipe was in the pocket.', 'The ghost in the attic was a cat with a recipe.', 'It was only a coat. The old recipe was in the pocket.'],
    ['b4', 'mabel', 'b4', "Mabel's sourdough is alive. And angry.", "Mabel's sourdough froze in the cellar. Nothing left.", 'She is alive. She is angry. Good.'],
    ['b5', 'fibs', 'b5', 'Somebody baked all night. In secret. It was Wren.', 'Somebody baked all night. In secret. It was Barnaby.', 'It was Wren. Her mum was asleep.'],
    ['bak', 'mabel', 'bak', "The big oven on Baker's Row is lit.", "The big oven on Baker's Row is still cold.", 'It is lit. Six doors helped.'],
    ['c1', 'otto', 'c1', 'Otto had one word at a time. Then he sang six.', 'Otto has not said a word since that night.', 'He sang. "Good evening, little town. I remember."'],
    ['c2', 'barn', 'c2', "Barnaby's cuckoo is awake. She calls out colours.", "Barnaby's cuckoo has flown away.", 'She got new springs. She calls out colours.'],
    ['c3', 'otto', 'c3', "Twelve words in a row! Otto's new record.", "Otto fell down the long stairs. Twelve steps.", 'He sang twelve words up there. Not one step missed.'],
    ['c5', 'fibs', 'c5', 'The bell rang eleven times. At four in the morning.', 'The bell rang once. At noon. As it should.', 'Eleven times. At four in the morning. I waved.'],
    ['clk', 'otto', 'clk', 'The curtain is up. Otto plays every evening.', 'The little theatre was turned into a shoe shop.', 'The curtain is up. Otto plays every evening.'],
    ['h1', 'juno', 'h1', 'First post in four years! One letter was a bill.', 'First post in four years! It was all postcards.', 'One was a bill. Juno said sorry twice.'],
    ['h2', 'moss', 'h2', 'Found under the sand: a teapot, an umbrella, a key, a duck.', 'Found under the sand: a piano, two boots, a crown.', 'A teapot, an umbrella, a key and a duck.'],
    ['h3', 'juno', 'h3', 'The sea took a whole mail bag. Every letter was saved.', 'The sea took a whole mail bag. It kept it.', 'All damp. All read. Somebody wrote back already.'],
    ['h4', 'moss', 'h4', 'Six boats came in at once. Not one scratch.', 'Six boats came in at once. Now there are five.', 'Six in. Not one scratch.'],
    ['h5', 'juno', 'h5', 'Post by balloon! One letter went down a chimney.', 'Post by balloon failed. Not one letter flew.', 'They flew! One went down a chimney. Still counts.'],
    ['sea', 'juno', 'sea', 'The first boat in four years has sailed.', 'The first boat in four years sank at the quay.', 'She sailed. With everything in it.'],
    ['p2', 'moss', 'p2', 'The lamp oil was four years old. It still burns.', 'The lamp oil was four years old. It turned to soup.', 'It burns clean. It smells of fish.'],
    ['p3', 'otto', 'p3', 'Otto rang the fog bell. Somebody out there rang back.', 'Otto rang the fog bell. Nobody answered.', 'Somebody rang back.'],
    ['p5', 'barn', 'p5', "The old keeper's log lay under the sand. In four pieces.", "The old keeper's log was in the library all along.", 'It lay under the sand. In four pieces.'],
    ['p6', 'moss', 'p6', 'The lighthouse is lit. Everybody gave a bit of light.', 'The lighthouse is lit. Vera did it alone.', 'Everybody gave a bit. Even me.'],
    ['vera', 'vera', s => s.ve?.t, 'Vera told no lie on the pier. She took the light anyway.', 'Vera told eleven lies on the pier. Fibs counted.', 'Not one lie. Every word was true. That was the trick.'],
    ['warn', 'fibs', s => s.ve?.t, 'A liar warned the town about Vera. The liar was right.', 'Nobody warned the town about Vera.', 'I did. I lie a lot. Not that time.'],
    ['twin', 'truly', 'f1', 'Fibs has a twin. The twin cannot lie.', 'Fibs has a twin. The twin lies even more.', 'Truly cannot lie. She gets the hiccups.'],
    ['pip', 'pip', 'f1', 'Pip is home. She knocked on her own door.', 'Pip got halfway home. Then she turned back.', 'She is home. She knocked on her own door.'],
    ['milk', 'edgar', 'f2', 'Edgar went out for milk. It took him four years.', 'Edgar went out for milk. He was back in ten minutes.', 'He said ten minutes. It was four years. He still had the milk.'],
    ['cake', 'nana', 'f3', 'Nana Bo carried a cake over the sea. Not one crumb lost.', 'Nana Bo dropped a cake into the sea. The fish are happy.', 'Not one crumb lost. The cherry moved. She put it back.'],
    ['gil', 'gil', 'f4', 'Eleven years at sea, and Gil is afraid of bridges.', 'Eleven years at sea, and Gil is afraid of fish.', 'Of bridges. He walked home with his eyes shut.'],
    ['dog', 'dog', 'f5', 'Nobody knows whose dog it is. The dog knows.', "The dog on the far side is Barnaby's.", 'Nobody knows whose it is. The dog knows.'],
    ['mid', 'truly', 'f6', 'The twins met in the middle of the water.', 'The twins missed each other. Again.', 'They met in the middle. Truly measured it.']
  ];
  const DIL = [
    ['bak', 0, 'mabel', 'Mabel leaves the back door open now. She says no more.', 'Mabel has locked the back door. For good.', 'She leaves it open. She knows more than she says.'],
    ['bak', 0, 'wren', "Wren's boat is called Crumb. Nobody sails her alone.", "Wren's boat is called Storm. She sails her alone.", 'Her name is Crumb. Nobody sails her alone. That is the rule.'],
    ['bak', 1, 'mabel', 'Mabel cannot swim. On Sunday she sails anyway.', 'Mabel has sold a small boat. No questions, please.', 'She sails on Sunday. With Wren. She cannot swim.'],
    ['bak', 1, 'wren', 'Wren is still cross. But she holds the map.', 'Wren has forgotten all about the boat.', 'She is cross. She holds the map. Mum rows.'],
    ['clk', 0, 'barn', 'Ten to two: Otto plays. Two cups are on the table.', 'Ten to two: Barnaby shuts the window. Too loud.', 'He went down to complain. There were two cups. He stayed.'],
    ['clk', 1, 'barn', 'Ten to two: one quiet minute. A lamp blinks.', 'Ten to two: the loudest minute of the night.', 'It is quiet. One lamp blinks. Somebody remembers.'],
    ['sea', 0, 'moss', 'Moss has a letter from his daughter. "Still angry. Come Sunday."', 'Moss has a letter from his daughter. It is empty.', '"Still angry. Come Sunday." He owns one shirt.'],
    ['sea', 1, 'moss', 'There is a letter under the lamp of Captain Moss. It is not posted.', 'Captain Moss has posted the letter to his daughter.', 'It is still under his lamp. He bought a stamp, though.']
  ];
  const KIN = [ // o susedoch, ktorí už bývajú v meste
    ['Pim sleeps where the wind is. The kite insists.', 'Pim is afraid of wind. So is his kite.', 'The kite likes wind. So he does, too.'],
    ["Tea at Mrs. Plum's is at five. Not at four minutes past.", "Tea at Mrs. Plum's is whenever you like.", 'At five. Sharp. She cried once.'],
    ['Harold is family. Harold is also a fish.', 'Harold is a cat who lives in a bowl.', 'Harold is a fish. Tomas says he is family.'],
    ['Mr. Noone asks for one thing. Please do not ask.', 'Mr. Noone has told everybody where he was.', 'He tells nobody. I know. I am not saying.'],
    ['Mr. Tall says he is one man. He drinks a lot of milk.', 'Mr. Tall is two metres of army general.', 'One man, he says. His knees giggle.'],
    ['Ida lights the lamps until four in the morning.', 'Ida is asleep by nine. Every night.', 'She works until four. Somebody leaves a light on for her.'],
    ['The best chef in the world burns everything. He says so.', 'Bruno has never burned a thing in his life.', 'He burns everything. He says so himself.'],
    ['Bear is scared when it is quiet. Nell is not. It is Bear.', 'Nell has lost interest in Bear.', 'Never. And it is Bear who is scared.'],
    ['Nothing is broken? Then Greta fixes what works.', 'Greta has thrown away her tools.', 'She fixes everything. Also things that work.'],
    ['Sam carried one letter for years. It was for his brother.', 'Sam has no family. He told us.', 'He has a brother. He wrote to him. It took him years to post it.'],
    ['Lulu dances in her sleep. She needs a beat, or a wall.', 'Lulu broke a leg. She never dances now.', 'She dances even in her sleep.'],
    ['Professor Quill collects stories. Not the true ones.', 'Professor Quill collects only true stories.', 'True ones are all alike, he says.'],
    ['A penguin came here for the cold. Somebody lied to him.', 'A penguin came here for the sun and the beach.', 'For the cold. I said cool. Not cold.'],
    ['Rosa brought one flower. The last of her garden.', "Rosa's flower is made of paper.", 'It is real. I licked it.'],
    ['Big Vik can lift a horse. He cried at a sparrow.', 'Big Vik cannot lift a teapot.', 'He can lift a horse. Cups are harder.'],
    ['Bea has forty thousand friends. They love sugar.', 'Bea is afraid of bees.', 'She has forty thousand of them. One is called Mabel.']
  ];
  const ok = (s, c) => typeof c === 'function' ? !!c(s) : typeof c === 'number' ? s.lv >= c : c[0] === 'w' ? s.lv > ['mabel', 'barn', 'moss'].indexOf(c.slice(2)) && s.word[c.slice(2)] !== -1 : ['bak', 'clk', 'sea'].includes(c) ? H.lane.full(c) : !!s.done?.[c];
  function facts() {
    const s = S(), l = [], add = (id, f, t, x, c, g) => l.push({ id, f, t, x, c, g: g || f }); // f = tvár pri pravde, g = tvár pri výmysle (nesmie ho prezradiť)
    for (const [id, f, c, t, x, q] of LORE) if (ok(s, c)) add(id, f, t, x, q);
    for (const [k, c, f, t, x, q] of DIL) if (H.lane.full(k) && s.dil?.[k]?.c === c) add('d' + k + f, f, t, x, q);
    // čo si hráč postavil, vybral a pomenoval
    for (const o of H.B.spots()) if (o.a) { const K = H.B.KIND, n = K[o.a.k].name, a = H.F.ASK[o.a.k], w = o.p.kinds.filter(k => k !== o.a.k), z = K[any(w)].name, by = a.by, q = other(['mabel', 'barn', 'moss', 'fibs'], by), nm = i => WHO[i] || 'Fibs'; add('p' + o.p.id, by, `${cap(PL[o.p.id])} stands the ${n}.`, `${cap(PL[o.p.id])} stands the ${z}.`, `It is the ${n}. You built it.`, H.F.ASK[w.find(k => K[k].name === z)].by); add('a' + o.p.id, by, `Who wanted the ${n}? ${nm(by)} did.`, `Who wanted the ${n}? ${nm(q)} did.`, `${nm(by)} asked for it. You said yes.`, q); }
    for (const o of H.sign.here()) { const k = o.a.k, n = H.sign.of(k), z = other(H.sign.IDEA[k].map(q => q[1]), n); add('nm' + k, H.F.ASK[k].by, `The ${H.B.KIND[k].name} has a name now: ${n}.`, `The ${H.B.KIND[k].name} has a name now: ${z}.`, `It is ${n}. You hung the sign.`); }
    { const b = s.site?.bak?.pick, c = s.site?.clk?.pick, n = s.site?.sea?.label; if (b) add('roof', 'mabel', `The roof of the bakery is ${ROOF[b - 1].toLowerCase()}.`, `The roof of the bakery is ${other(ROOF, ROOF[b - 1]).toLowerCase()}.`, `It is ${ROOF[b - 1].toLowerCase()}. You chose it.`); if (c) add('vane', 'barn', `On top of the clock house turns a ${VANE[c - 1]}.`, `On top of the clock house turns a ${other(VANE, VANE[c - 1])}.`, `A ${VANE[c - 1]}. You chose it.`); if (n) add('ship', 'moss', `The mail ship is called ${n}.`, `The mail ship is called ${other(['Soggy Biscuit', 'Old Regret', 'Second Ticket', 'Warm Bread'], n)}.`, `Her name is ${n}. You named her.`); if (s.cat?.name) add('cat', 'cat', `The cat answers to ${s.cat.name}. When she wants to.`, `The cat answers to ${other(['Admiral', 'Biscuit', 'Gerald'], s.cat.name)}. When she wants to.`, `You called her ${s.cat.name}. She allows it.`); }
    // slovo, ktoré hráč dal
    for (const id of ['mabel', 'barn', 'moss']) { const w = s.word[id], n = WHO[id]; if (w === undefined || s.lv <= ['mabel', 'barn', 'moss'].indexOf(id)) continue; if (w === 1) add('w' + id, id, `The keeper gave ${n} a promise. And kept it.`, `The keeper gave ${n} a promise. And broke it.`, 'You kept it. People talk about it.'); else if (w === 2) add('w' + id, id, `A promise to ${n} broke. Then it was mended.`, `A promise to ${n} never even cracked.`, 'It broke. You mended it. It holds better now.'); else if (w === -1) add('w' + id, id, `A promise to ${n} is broken. It can still be mended.`, `A promise to ${n} was kept. Lovely.`, 'It broke. You can still mend it.'); else add('w' + id, id, `The keeper told ${n}: "I will try." And did it.`, `The keeper promised ${n} the moon.`, 'You said you would try. That was honest.'); }
    if (s.name) add('name', 'fibs', `The keeper of Truehaven is called ${s.name}.`, `The keeper of Truehaven is called ${other(['Gerald', `${s.name}ington`, `Saint ${s.name}`], s.name)}.`, `It says ${s.name} in the book. I looked.`);
    // susedia
    for (const o of H.kin.list) { const n = H.kin.WHO[o.i].n; if (o.i === 7 || KIN[o.i]) add('k' + o.i, 'k' + o.i, ...KIN[o.i]); const fl = (s.tall?.l || []).findIndex(q => q.i === o.i) + 1; if (fl) add('bed' + o.i, 'k' + o.i, `${n} lives on floor ${fl} of the Tall House.`, `${n} lives on floor ${fl + 2} of the Tall House.`, `It is floor ${fl}. You built it.`); else if (o.ok) { const z = other(Object.keys(HOST), o.h); add('bed' + o.i, 'k' + o.i, `${n} sleeps ${HOST[o.h]}.`, `${n} sleeps ${HOST[z]}.`, `${n} sleeps ${HOST[o.h]}. You found that bed.`); } }
    for (const c of H.sky.list) if (c.f) { const l = H.kin.list.map(o => 'k' + o.i).filter(id => id !== c.f && H.kin.short(+id.slice(1)) !== H.stars.short(c.f)), z = other(l, c.f); if (z) add('st' + c.f, c.f, `There are stars for ${H.stars.short(c.f)} now. They are called “${c.n}”.`, `There are stars for ${H.stars.short(z)} now. They are called “${c.n}”.`, `They are for ${H.stars.short(c.f)}. You drew them.`); }
    for (const p of H.pair.list) { const W = H.kin.WHO, z = other(H.kin.list.map(o => o.i).filter(i => i !== p.a), p.b); if (z !== undefined) add('fr' + p.a, 'k' + p.a, `${W[p.a].n} and ${W[p.b].n} are best friends now.`, `${W[p.a].n} and ${W[z].n} are best friends now.`, `It is ${W[p.b].n}. You brought them together.`); }
    { const c = H.kin.list.length; if (c > 1) add('kn', 'k' + H.kin.list[c - 1].i, `${cap(NUM[c])} neighbours have come home.`, `${cap(NUM[c > 13 ? c - 3 : c + 3])} neighbours have come home.`, `It is ${NUM[c]}. I counted the suitcases.`); }
    if (s.cat?.sd) { const n = s.cat.name || 'The cat'; add('cw', 'fibs', `${n} sleeps in the window of the keeper.`, `${n} sleeps in the window of the post office.`, 'It is your window. She picked it. I was there.'); }
    // stolík pre dvoch
    for (const id in s.tb?.b || {}) { const o = window.SEATS[id]; if (o && s.tb.b[id]) add('t' + id, id, `${o.s || o.n} lost at the table for two. To the keeper.`, `Nobody has ever beaten ${o.s || o.n} at the table.`, 'You did. I saw it. I was under the table.'); }
    if (s.lr?.w) add('roll', 'wren', `Won with the very last roll. ${s.lr.w > 1 ? `The keeper did it ${s.lr.w} times now.` : 'The whole town held its breath.'}`, 'The keeper always wins with ten moves left. Never a last roll.', 'It was the very last roll. I had my eyes shut.');
    if (s.pn?.own?.length) { const o = H.panes.ALL[s.pn.own[0]]; add('lamp', 'barn', 'The Keeper\u2019s lamp is older than the lights of this town.', 'The Keeper\u2019s lamp was bought in a shop. On sale.', 'It is older than all the lights. I only dusted it.'); add('glass', 'fibs', `The first glass in the Keeper\u2019s lamp was ${o.t}.`, 'The Keeper\u2019s lamp has no glass. It never had any.', `It was ${o.t}. I held it first. Briefly.`); }
    const tl = s.tall?.l || []; if (tl.length) { add('tlroof', 'fibs', 'The roof of the Tall House hangs on a balloon.', 'The roof of the Tall House hangs on a very long nail.', 'It is a balloon. There never was a nail that long.'); add('tldoor', 'mabel', 'The door on the hill never went dark. Somebody promised to keep it open.', 'The door on the hill was locked for four years. Nobody had the key.', 'It was never locked. Somebody had promised.'); }
    if (s.wk?.got?.length) { const n = s.wk.got.length; add('wk', 'barn', `You have worked ${n} odd ${n > 1 ? 'nights' : 'night'} of the seven.`, `You have worked ${n > 4 ? n - 2 : n + 2} odd nights of the seven.`, `It is ${n}. Barnaby counts them.`); }
    return l;
  }
  const cap = t => t[0].toUpperCase() + t.slice(1), MINF = 7;

  // ---------- číslo na dnes: zloží sa raz a ostane, kým ho hráč neprečíta ----------
  function print() {
    const m = me(), all = facts(), old = new Set(m.r || []); let l = all.filter(f => !old.has(f.id)); if (l.length < 6) l = all; const pick = []; let g = 0;
    while (pick.length < 3 && g++ < 200) { const f = any(l); if (pick.some(q => q.id === f.id || q.f === f.f)) continue; pick.push(f); } while (pick.length < 3) { const f = any(all); if (!pick.includes(f)) pick.push(f); }
    m.d = day(); m.n++; m.a = Math.random() * 3 | 0; m.q = pick.map((f, i) => [i === m.a ? f.g : f.f, i === m.a ? f.x : f.t, f.c, f.id]); m.ad = ad(); m.r = [...(m.r || []), ...pick.map(f => f.id)].slice(-Math.min(30, all.length - 6)); m.e = 0; H.save(); return m;
  }
  const ready = () => H.pace.ok('paper') && facts().length >= MINF, due = () => ready() && (me().d !== day() || !me().e), cur = () => { const m = me(); return m.d === day() && m.q ? m : print(); };
  // drobný inzerát dole: najprv to, čo je v meste nové a hráč to ešte neskúsil, inak žart
  const NEW = [['tall', s => s.lv > 1 && H.tall.next() !== undefined && !(s.tall?.l || []).length, 'To let: one floor, not built yet. Has a door and a roof. Ask on the hill.'], ['ml', s => s.lv > 3 && s.tb?.g && !H.mail.used, 'New: play a friend BY LETTER. Three numbers in an envelope. Ask at the table.'], ['tb', s => H.table.ready() && !s.tb?.g, 'New on the quay: a table for two. Bring a straight face.'], ['sky', s => H.sky.ok && !H.sky.list.length, 'The sky has gaps. Stars wanted. Look up.'], ['dn', s => !(s.dn || []).length && H.dare.ready(), 'One board a night, same for everybody. See the paper boat.'], ['cr', s => H.crate.ok() && !s.cr?.n, 'A small boat comes at night. The crate on it has your name.']];
  const AD = ['LOST: one Tuesday. Reward.', 'FOUND: a left sock. The right one denies everything.', 'FOR RENT: half an attic. The cold half.', 'WANTED: somebody to blame. Ask for Fibs.', 'LESSONS IN HONESTY. Cheap. Hardly used.', 'FOR SALE: one alibi. Worn once.', 'WEATHER: night. Tomorrow: night, with bread.', 'SORRY: yesterday we wrote "sorry". That was a mistake.', 'FREE: advice. You get what you pay for.', 'MISSING: the last page. It was the best one.', 'THANK YOU to whoever feeds the fox. It is not a fox.', 'SWAP: one secret for two smaller ones.', 'TIDE: in. Then out. Then in. We asked it.', 'FOR SALE: parking for boats. Slightly wet.', 'LOST: my temper. If found, keep it.', 'APOLOGY: the crossword had no answers. Neither do we.'];
  const ad = () => { const s = S(), m = me(), n = NEW.find(([k, f]) => !(m.ads || []).includes(k) && f(s)); if (n) { (m.ads ||= []).push(n[0]); return n[2]; } const l = AD.filter((_, i) => i !== m.la), t = any(l); m.la = AD.indexOf(t); return t; };

  // ---------- noviny ----------
  const HIT = ['Caught. I stand by every comma.', 'How? I even spelled it right!', 'That one was my favourite. Keep it.', 'You read the whole thing? Nobody reads the whole thing.', 'Fine. The other two were harder to believe anyway.'], MISS = ['Ha! That one happened. Look it up.', 'True! I know. I was surprised, too.', 'That one is real. Mine is much better written.', 'You believed mine. I will frame this issue.', 'Real. This town is stranger than I am.', 'That happened. I was there. I had a hat.'];
  let open_ = 0;
  function open() {
    if (open_) return; const m = cur(), fresh = !m.seen; m.seen = 1; H.save(); open_ = 1; let done = 0; Sound.noise(0, .22, .10, 2600, 900, { wet: .1 }); Sound.noise(.10, .16, .07, 3400, 1500, { wet: .1 });
    const tip = h('p', 'dly-t', img('face_fibs'), h('span', '', fresh ? 'My first newspaper! Two of these happened. One is mine. Tap mine.' : 'Two are true. One is mine. Tap mine.')), foot = h('div', 'dly-f', h('small', '', 'Small ads'), h('span', '', m.ad)), list = h('div', 'dly-l');
    const cards = m.q.map(([f, t, c], i) => { const b = btn('dly-c', () => tap(i), h('span', 'ph', img('face_' + f)), h('span', 'hd', h('b', '', t))); list.append(b); return b; });
    H.B.onClose = null; panel('', '', h('div', 'dly', h('div', 'dly-e', h('i', '', `No. ${m.n}`), h('i', '', m.s > 1 ? `${m.s} fibs caught in a row` : 'Late edition'), h('i', '', 'Price: one fib')), h('div', 'dly-m', 'The Daily Fib'), tip, list, foot)); H.B.onClose = () => { open_ = 0; if (done) wait(.3).then(() => { if (H.m.on && !H.m.sheet) { pose('l_ul', 2.6); say(any(['I need it back. For the window.', 'Thank you for reading. Nobody ever says that.', 'Next issue tomorrow. I have to invent it first.', 'Fold it nicely. It is going around a fish.', 'Careful. The ink comes off. On everything.', 'I have a headline for tomorrow. It is not true yet.', 'Two true ones today. I am losing my touch.', 'I spelled Barnaby right. Twice. Tell him.']), 3.6); } }); };
    async function tap(i) {
      if (done) return; done = 1; const right = i === m.a, L = cards[m.a]; m.e = 1; m.s = right ? m.s + 1 : 0; m.b = Math.max(m.b || 0, m.s); if (right) m.ok++; H.save(); list.classList.add('done'); cards.forEach(c => { c.disabled = true; });
      if (!right) { cards[i].classList.add('oops'); Sound.no(); await wait(.45); cards[i].classList.add('true'); Sound.tick(2); await wait(.5); }
      L.append(h('em', 'dly-s', 'FIB')); L.classList.add('fib'); Sound.boom?.(.3); Sound.tone(110, 0, .16, .30, { to: 60 }); Sound.noise(0, .07, .22, 900, 300); await wait(.42);
      cards.forEach((c, j) => { if (j !== m.a) wait(j * .13).then(() => { c.classList.add('true'); Sound.bell(5 + j * 2, 0, .06); }); }); L.querySelector('.hd').append(h('span', 'cor', h('u', '', 'Correction: '), m.q[m.a][2])); right ? Sound.star(1) : 0; const ex = right && m.s % 5 === 0 ? 20 : 0, pay = (right ? 8 : 3) + ex;
      tip.lastChild.textContent = right ? HIT[m.n % HIT.length] : MISS[m.n % MISS.length]; tip.classList.add('on'); pose(right ? 'wow' : 'happy', 3); foot.replaceWith(h('div', 'dly-g', h('span', '', m.s > 1 ? `${m.s} in a row` : right ? 'You caught one' : 'She got you'), btn('cta', () => { close(); H.B.gain(pay, 0, G.H * .6); }, h('span', '', 'Fold it up'), h('em', 'lt', h('i'), '+' + pay)))); $('sheet').scrollTo?.({ top: 9999, behavior: 'smooth' }); $('sheet').querySelector('.shx')?.remove(); H.m.sheet = 2;
    }
  }

  // ---------- Fibs si ich na parapete číta sama: vykúka ponad okraj, kým sa k nej nepridáš ----------
  const pp = { y: 0, up: 0, t: 0, lo: 0 }, shown = () => H.m.on && !H.m.sheet && !H.post.guest && !H.dare.guest && !H.far.cast && !H.end.on && sc.lane < .5 && sc.fox > .5 && due();
  function tick(dt) { const want = sc.map > .6 && shown() ? 1 : 0; if (want && pp.y < .02) { Sound.noise(0, .18, .06, 2600, 1200, { wet: .1 }); } pp.y = clamp(pp.y + (want ? dt * 2.6 : -dt * 4)); pp.t += dt; pp.lo = lerp(pp.lo, $('say').classList.contains('on') ? 1 : 0, 1 - Math.exp(-dt * 9)); const c = pp.t % 9; pp.up = c > 7.2 && c < 8.6 ? clamp((c - 7.2) * 5) * clamp((8.6 - c) * 3) : 0; } // občas sa za ne celá schová a zase vykukne
  const box = () => { const L = G.L, k = L.fs, w = 194 * k, hh = w * 250 / 420; return [L.fx + 6 * k, L.B - 104 + L.bench - hh * .86, w, hh]; };
  function draw() { if (pp.y < .01 || sc.map < .5) return; if (!G.T.ds_paper) return void G.loadT('ds_paper', 'ds_paper.webp'); const [x, y, w, hh] = box(), e = E.out(pp.y), a = clamp(sc.map * 2 - 1), dy = (1 - e) * (hh * 2.2) - pp.up * (1 - pp.lo) * 74 * G.L.fs + pp.lo * 46 * G.L.fs, t = G.time, turn = Math.sin(t * .8) * .012; G.R.mode('sprite', G.T.ds_paper); const cut = clamp((hh * 1.86 - dy) / (hh * 2)); G.R.quad(x, y + dy - hh * (1 - cut), w, hh * cut, turn, 0, 0, 1, cut, .94, .92, .96, a, 0, .35, 0, 0); }
  const at = (x, y) => { if (pp.y < .8) return false; const [X, Y, w, hh] = box(); return !(Math.abs(x - X) > w * .95 || Math.abs(y - Y + G.L.lift * sc.card) > hh * 1.05 + 40); }, hit = (x, y) => { if (!at(x, y)) return false; open(); return true; };
  return { open, due, ready, facts, print, cur, tick, draw, hit, at, box, get on() { return pp.y; } };
};
