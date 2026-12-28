'use strict';
// Tri stavby v prvej kapitole. Každá má svojho človeka, vlastnú zvláštnu kocku (special), vlastný nástroj (tool), voľbu, ktorá ostane, a vlastné vystúpenie Fibs.
// START: b tehla, w drevo, s kameň, t škridla, o okno; veľké písmeno = zvláštna kocka. guide = kam ukáže prvá rada.
const SITES = {
  bak: {
    id: 'bak', pre: 'bk', who: 'mabel', tex: 'mabel', name: 'Mabel', title: "MABEL'S BAKERY", unit: 'rows', win: 'OPEN AGAIN!', from: 5,
    rows: 16, at: [3, 7, 11], special: 'pin', tool: 'bun', heat: 7, col: [1, .20, .52], fire: [0, -146], top: b => b ? [168, -750] : [179, -746], far: 0,
    tools: ['loaf0', 'loaf1', 'loaf2'], asp: 360 / 420, over: { step: 12, tex: c => c > 1 ? 'r' + c : 'p12', box: () => 'p12' }, ev: [['chase'], ['gift'], ['chase', 'warn']],
    start: ['........', '........', '........', '........', 'b.......', 'Bss.bs..', 's....ssb', 'Bbs...bb'], hand: [[['###'], 'wood'], [['#####'], 'stone'], [['##', '##'], 'win']], guide: [7, 3],
    sad: 'I bake in my kitchen now. This was my bakery.', fill: 'Fill the row. It builds my bakery.', back: 'You came back! The dough waited.',
    lines: { 1: 'Stone first. Good stone.', 2: 'Columns count too, dear.', 3: 'My oven! Hello, old friend.', 5: 'A door. Now it can be opened.', 7: 'That beam held four storms.', 9: 'Wren slept behind that window.', 13: 'I sewed those stripes myself.' },
    first: 'My rolling pins! They flatten everything.', many: 'STEAMROLLER!', hit: 'HOT BUN!', clean: 'Not a crumb left!',
    ripe: ['Fresh bun! Drag it onto the wall.', 'Bun is ready!', 'Hot one! Careful!'], cold: 'Still baking. Clear more rows!', stuck: 'No room? Throw the bun!', rescue: 'Hold on! I have a bun!',
    fall: ['Walls fall. The bakery stays. Again!', 'Again. The bakery is still standing.'], poke: ['My mother baked here too.', 'Slowly. Walls remember.', 'I kept the first brick.'],
    fox: ['I am supervising.', 'I would help. But, paws.', 'Lovely ruin. Very airy.', 'Bricks are just slow sheep.'], crook: ['Beautiful. It leans. I love it.', 'That is going in the chimney.'], bent: 'Perfect. I drew the plans.',
    pick: { q: 'What roof shall it have?', ask: 'It was red once. You choose.', opts: ['Red', 'Teal', 'Plum'], img: ['roof1', 'roof2', 'roof3'], tip: () => Math.random() < .5 ? 2 : 3, hint: o => `${o}. Trust me.`, yes: 'Ha! Excellent taste.', no: ['Just like before. Thank you.', 'New roof, new luck!', 'New roof, new luck!'] },
    end: (c, bent, threw) => (bent ? 'The chimney leans a little. So do I.' : c === 3 ? 'Plum! My mother would have laughed for a week.' : c === 2 ? 'You can see that roof from the harbour.' : threw ? 'You threw it at her? Ha!' : 'Every brick where it belongs.') + ' Come in, the first loaf is yours.',
    see: ['Six dozen buns before noon. Because of you.', 'The bun on the sill? For nobody. Hush.', 'Somebody left paw prints in the flour.'], redo: 'Rebuild it with another roof'
  },
  clk: {
    id: 'clk', pre: 'tw', who: 'barn', tex: 'barn', name: 'Barnaby', title: 'THE CLOCK HOUSE', win: 'RIGHT ON TIME!', from: 12,
    rows: 20, at: [4, 9, 14], special: 'bell', tool: 'watch', heat: 6, col: [1, .62, .10], fire: [120.6, -458.4], face: [120.6, -458.4, 68.4], top: () => null, far: 0,
    tools: ['watch0', 'watch1', 'watch2'], asp: 400 / 360, over: { step: 13, tex: c => 'v' + c, box: c => 'v' + c, turn: 1 }, same: { 13: 12 }, ev: [['cups'], ['warn'], ['gift', 'cups']],
    start: ['........', '........', '........', '......t.', 'b...b...', 'ss.tb..s', 'bt.s..bb', 'Bts...sb'], hand: [[['###'], 'wood'], [['##', '##'], 'brick'], [['####'], 'tile']], guide: [7, 3],
    sad: 'I stopped the clocks. Then the walls stopped too.', fill: 'One full row, one more course. I count.', back: 'You are back. I kept your place.',
    lines: { 1: 'Level. I checked twice.', 3: 'She painted that door green.', 5: 'All three show the same time. Finally.', 7: 'It no longer rains on the gears.', 9: 'She sat there. With her tea.', 11: 'Hello, old face.', 12: 'Higher than I remember.' },
    first: 'One bell rings. All of its kind answer.', many: 'ALL THE BELLS!', hit: '', clean: 'Nothing left. Very tidy.',
    ripe: ['My watch is wound. Tap it. Your pieces turn.', 'Wound. Tap to turn them.', 'The watch is ready.'], cold: 'Not wound yet. Clear more rows.', stuck: 'No room? Tap my watch. Turn them.', rescue: 'Stop. I can turn it back.',
    fall: ['It fell at ten to two. Of course. Again.', 'Two falls. I counted. Again.'], poke: ['Seven bricks a minute. A good pace.', 'Every wall has a rhythm. Listen.', 'I counted the stones. Then again.'],
    fox: ['He counts my lies, you know. Four hundred and twelve.', 'I liked it stopped. Nobody is late then.', 'Tick tock. Paws off the clock.', 'Is that my good side? The clock should face it.'], crook: ['Beautiful. It hangs all wrong.', 'That one is for the sign.'], bent: 'Ten past crooked. My favourite time.',
    pick: { q: 'What shall turn in the wind?', ask: 'Something must watch the wind. You choose.', opts: ['Fox', 'Rooster', 'Star'], img: ['pick1', 'pick2', 'pick3'], tip: () => 1, hint: () => 'The fox. No reason.', yes: 'Me! On a roof! With permission!', no: ['', 'He is never late either. I like him.', 'A star. She would have liked that.'] },
    end: (c, bent) => (bent ? 'The sign hangs crooked. People look up now. I counted nine.' : c === 1 ? 'A fox on my roof. She will never let me forget it.' : c === 3 ? 'She always said the roof needed a star.' : 'The rooster looks out to sea. So do I, sometimes.') + ' Come in. You are exactly on time.',
    see: ['It shows your time now. Look.', 'Two cups of tea. A habit.', 'Four hundred and thirteen, by the way. Her lies.'], redo: 'Rebuild it with something else on top'
  },
  sea: {
    id: 'sea', pre: 'sh', who: 'moss', tex: 'moss', name: 'Captain Moss', title: 'THE MAIL SHIP', win: 'SHE FLOATS!', from: 18,
    special: 'wave', tool: 'anchor', heat: 8, col: [.10, .62, 1], fire: [-173, -402], top: b => b ? [40, -372] : [22, -368], float: 1, board: [-12.9, -77.5, 108, 17], far: 0,
    tools: ['anch0', 'anch1', 'anch1'], asp: 400 / 360, over: { step: 13, tex: () => 'p13', box: () => 'p13' }, ev: [['tug'], ['gift'], ['chase', 'tug']],
    start: ['........', '........', '........', '........', 's.......', 'Bbs...tw', 'b.tt.sb.', 'sb.ww.sb'], hand: [[['###'], 'wood'], [['#', '#', '#'], 'stone'], [['##', '##'], 'win']], guide: [5, 3],
    sad: 'The Hush took her. Down to the ribs.', fill: 'Fill a row. She grows a plank.', back: 'Aye. She waited. So did I.',
    lines: { 1: 'Good ribs. She will hold.', 2: 'Dry feet. A fine start.', 4: 'Eyes. Now she sees the sea.', 6: 'Crates for the letters.', 8: 'That door always stuck. Leave it.', 10: 'A mast. Stand back.', 11: 'Letters travel under that sail.', 12: 'The wind already knows her.' },
    first: 'A wave! It takes the two lowest rows.', many: 'HIGH WATER!', hit: 'ANCHOR DROP!', clean: 'Deck is clear. Not a splinter.',
    ripe: ['Anchor is ready. Drag it onto the wall.', 'Anchor up!', 'Heavy one. Aim well.'], cold: 'Anchor is still down. Clear more rows.', stuck: 'Deck is full? Drop the anchor!', rescue: 'Hold fast! Anchor coming!',
    fall: ['Crates fall. She still floats. Again.', 'I have seen worse storms. Again.'], poke: ['Aye.', 'She floated once. She will again.', 'Wood remembers water.'],
    fox: ['Foxes do not do water.', 'I am guarding the crates. From myself.', 'Where does the mail go? Asking for nobody.', 'He never says what he saw. Did he say something?'], crook: ['Beautiful. It lists to one side.', 'That one is for the funnel.'], bent: 'It puffs sideways. Perfect.',
    pick: { q: 'What is her name?', ask: 'A ship needs a name. You choose.', opts: ['Second Ticket', 'Warm Bread', ''], tip: () => 0, hint: () => 'Anything but the first one.', yes: '', fox: 'Who told you about the... Nobody. Nice name.', no: ['Aye. One seat stays free.', 'Mabel will cry. The good kind.', 'Aye, captain. Aye.'] },
    end: (c, bent) => (bent ? 'Her funnel leans. So does every sailor I trust.' : c === 1 ? 'Second Ticket. One seat always stays free.' : c === 2 ? 'Warm Bread. She smells of Mabel already.' : 'Your name on my bow. Do not sink.') + ' The first mail leaves at dawn.',
    see: ['She sails at dawn. Every dawn.', 'One letter keeps coming back. Same hand.', 'Aye. She is a good ship.'], redo: 'Rebuild her under another name'
  }
};
if (typeof module !== 'undefined') module.exports = SITES;
