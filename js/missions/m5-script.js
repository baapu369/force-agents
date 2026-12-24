// Mission 5: Friction Fixers — every line the characters say (page 138).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const g = (text) => ({ who: 'grinder', text });
export const VILLAIN = 'grinder';

export const L = {
  b1a: g('I am the Grinder. Every turn of my gears rubs, scrapes and grinds. Soon your Academy will be worn to dust, and all its fuel burned away.'),
  b1b: n('Commander, the machines are overheating, and the floors are wearing thin!'),
  b1c: c('Friction again, Agent, but this time it is doing harm. Friction has advantages and disadvantages. A good agent knows when to increase it and when to reduce it.'),
  b2a: c('First, the good side. Friction gives a grip, or hold. It lets you walk without slipping, and write without the pencil slipping away. Vehicles move because their rough tyres grip the road.'),
  b2b: c('If oil, rain water or snow reduce that friction, vehicles skid, and accidents may happen.'),
  b2c: c('Friction also produces heat. Friction with the air heats a meteor entering the Earth\'s atmosphere until it burns up, before it can fall to the ground and cause damage.'),
  b3a: c('Now the bad side. Constant friction causes wear and tear. The greater the friction, the greater the wear and tear. Shoe soles and tyres wear out and must be replaced from time to time.'),
  b3b: c('Machine parts get heated up by friction and wear out. And a large amount of fuel is wasted in overcoming friction in machines.'),
  b3c: n('So we fix it! To increase friction, make surfaces rough: treaded tyres and spiked shoes. To reduce friction, make them smooth and slippery: oil or graphite, ball bearings, and streamlined shapes.'),
  k1: g('Grind, grind, grind. Nothing escapes my friction.'),

  t1a: n('Training one, the Skid Test. A car drives along a wet road at 60 kilometres per hour. Tap Brake the moment it crosses the yellow line.'),
  t1smooth: g('I fitted bald, smooth tyres. My favourite kind.'),
  t1skid: n('It skidded! Smooth tyres have too little friction on a wet road.'),
  t1tread: n('Now with treaded tyres. The treads make the tyre rough, for a good grip. Same speed, same line.'),
  t1stop: n('It stopped in time! The treads gave more friction.'),
  t1calc: c('Calculation. With treaded tyres on this wet road, the car needs 1.5 metres to stop for every 10 kilometres per hour of speed. The wall is 12 metres past the line. Set the highest safe speed.'),
  t1end: c('Rough, treaded tyres grip the road. Oil, rain water or snow reduce friction, and vehicles skid. To increase friction, tyres are treaded, and the shoes of athletes and mountaineers are spiked.'),

  t2a: n('Training two, Overheat. The Grinder has jammed the Academy generator. Its moving parts rub together, heat up and wear out, and the fuel burns away.'),
  t2b: n('Keep every part out of the red. Tap Oil to lubricate the gears and the slider. The axle has a better fix: fit ball bearings. Friction wastes fuel, so the cooler the parts, the more fuel you save.'),
  t2seize: g('Grind! Another part worn out!'),
  t2bb: n('Ball bearings fitted! Now the axle rolls instead of sliding.'),
  t2q: c('Why did the axle stay cool after you fitted ball bearings?'),
  t2end: c('Friction produces heat, wears out machine parts and wastes fuel. We reduce it by lubricating moving parts with oil or graphite, and by using ball bearings.'),

  t3a: n('Training three, the Streamline Lab. Build a submarine to race the Grinder\'s boxy one through the water. Pick a nose and a tail.'),
  t3b: c('Air and water offer the most friction. We call it resistance. The shape of a body decides how much resistance it meets.'),
  t3calc: c('Your engine pushes with 50 newtons. Take away the water resistance on your shape. How many newtons are left to drive it forward?'),
  t3win: n('You won the race!'),
  t3lose: g('My box beat you? Ha! Shape matters, Agent. Build again.'),
  t3end: c('Objects moving in air or water must have streamlined bodies: pear shaped, or tear shaped. Submarines and aeroplanes have this tear-drop shape, and so do fish and birds.'),

  t4a: g('My grinders are loose all over your Academy. Fix friction everywhere, if you can.'),
  t4b: c('For each problem, decide: is friction helping here, or harming? Then pick the fix. Each wrong pick costs eight seconds.'),
  t4hurry: n('Hurry! The grinders are nearly at the power core!'),
  t4win: n('All fixed! The grinders have stopped.'),
  t4late: g('Too slow! My grinders scraped the core!'),
  t4end: c('Increase friction when we need grip. Reduce it when it causes heat, wear and tear, and wasted fuel.'),

  bossA: g('Enough fixing! Fire at me if you dare. But the air fights every shot you take.'),
  bossB: n('Air resistance steals newtons from every shot. Streamlined darts lose the least. Add what the air takes, then the newtons for the distance. Wrong answers and misses make him stronger.'),
  bossWin1: g('My gears! Seized! Rusted! I am worn out!'),
  bossWin2: c('Brilliant, Agent. Friction fixed, and the fifth power cell is lit.'),
  bossLose1: g('Time is up! I grind on.'),
  bossLose2: c('Nearly. Remember: add what the air takes, then the distance. Play again.'),
  bossOver1: g('Every mistake turned my gears faster! You cannot stop me now!'),
  bossOver2: c('Retreat, Agent! Back to training. Every right answer next time will grind him down.'),
  bonus: n('Hidden bonus unlocked! This one is for real experts.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Fixed it!'), c('Exactly right.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), g('Wrong! Grind, grind.')],
  near: [n('So close! Check the spelling.')],
  wrong: [g('Wrong! My gears turn faster.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [g('Clank! My cogs!'), g('Argh! Grit in my gears!'), n('Direct hit!'), g('How did you beat the air resistance?')],
  miss: [g('Missed! The air slowed your shot.'), n('Missed. Did you add what the air takes away?')],
  taunt: [g('Wrong! I grow stronger.'), g('Ha! Every mistake grinds faster.'), g('Wrong again, Agent.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Which of these increases friction?', options: ['Treaded tyres', 'Oil', 'Ball bearings', 'A streamlined body'], correct: 0 },
  { type: 'mcq', q: 'Which of these reduces friction?', options: ['Ball bearings', 'Spiked shoes', 'Treaded tyres', 'Sandpaper'], correct: 0 },
  { type: 'tf', q: 'True or false: friction produces heat.', answer: true },
  { type: 'tf', q: 'True or false: wear and tear is an advantage of friction.', answer: false },
  { type: 'mcq', q: 'Talcum powder is sprinkled on a carrom board to...', options: ['Reduce friction', 'Increase friction', 'Add magnetic force', 'Make the coins heavier'], correct: 0 },
  { type: 'mcq', q: 'The soles of mountaineers\' shoes are spiked to...', options: ['Increase friction for a better grip', 'Reduce friction', 'Make them lighter', 'Make them streamlined'], correct: 0 },
  { type: 'mcq', q: 'A streamlined body is shaped like...', options: ['A tear drop', 'A box', 'A flat plate', 'A cube'], correct: 0 },
  { type: 'mcq', q: 'Moving parts of machines are lubricated with...', options: ['Oil or graphite', 'Sand', 'Glue', 'Water and soap only'], correct: 0 },
  { type: 'tf', q: 'True or false: friction makes a meteor burn up in the atmosphere.', answer: true },
  { type: 'mcq', q: 'Why do vehicles skid on oil spills?', options: ['Oil reduces friction between the tyres and the road', 'Oil increases friction', 'Oil pulls the tyres with magnetic force', 'Oil makes the road rough'], correct: 0 },
];

export const FIXES = [
  { text: 'Carrom coins drag and stop too soon on the board', role: 'Harming', fix: 'Sprinkle talcum powder', wrong: ['Sprinkle sand', 'Wet the board'] },
  { text: 'Machine parts are hot and wearing out', role: 'Harming', fix: 'Lubricate them with oil or graphite', wrong: ['Rub them with sandpaper', 'Glue them together'] },
  { text: 'A bicycle axle grinds and wastes effort', role: 'Harming', fix: 'Fit ball bearings', wrong: ['Wrap it with rough rope', 'Make the axle rough'] },
  { text: 'A submarine wastes fuel pushing through water', role: 'Harming', fix: 'Give it a streamlined, tear-drop body', wrong: ['Give it a flat front', 'Make it box shaped'] },
  { text: 'A mountaineer must grip icy rock', role: 'Helping', fix: 'Spiked soles on the shoes', wrong: ['Smooth, polished soles', 'Oil on the soles'] },
  { text: 'A car must grip a wet road without skidding', role: 'Helping', fix: 'Treaded tyres', wrong: ['Smooth, bald tyres', 'Oil on the tyres'] },
  { text: 'A meteor rushes into the air above the Earth', role: 'Helping', fix: 'Nothing: air friction heats it and burns it up', wrong: ['Oil the meteor', 'Give it ball bearings'] },
  { text: 'A sprinter\'s shoes slip on the track', role: 'Helping', fix: 'Spiked running shoes', wrong: ['Polished leather soles', 'Talcum powder on the soles'] },
];

export const EXTRA = [
  n('Too early!'), n('Too late!'), n('Good braking!'),
  n('Crash!'), n('Safe, but slow!'), n('Right on the limit!'),
  n('Oiled!'), n('Ball bearings fitted!'),
  n('Right on!'), n('Too much!'), n('Too little!'),
];
