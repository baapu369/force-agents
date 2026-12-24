// Mission 6: Weigh Station — every line the characters say (page 139).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const h = (text) => ({ who: 'hector', text });
export const VILLAIN = 'hector';

export const L = {
  b1a: h('I am Heavy Hector. I have jammed every scale in your Academy. Now nobody can measure a force, and nobody knows what anything weighs!'),
  b1b: n('He has bent our spring balances and swapped the labels on every weight. The supply robots cannot load anything.'),
  b1c: c('Then we measure forces the way scientists do, Agent. Starting with the difference between mass and weight.'),
  b2a: c('Mass is the total matter contained in a body. It is a constant, and it is expressed in grams or kilograms.'),
  b2b: c('Weight is the force of gravity acting on a body. Weight equals mass times gravitational acceleration: W equals m times g. On Earth, a mass of 1 kilogram weighs nearly 10 newtons.'),
  b2c: n('Gravity is a little different at different distances from the Equator, so the weight of a body changes slightly from place to place. Its mass never changes.'),
  b3a: c('A spring balance measures force. Springs are elastic: they stretch when pulled, and return to their original shape when the force is removed, as long as they are not stretched beyond a limit.'),
  b3b: c('Robert Hooke invented the spring balance. He discovered that the stretch of an elastic body is in direct proportion to the force acting on it.'),
  b3c: n('And another clever scientist, Christiaan Huygens, invented the pendulum clock. Both of them measured the world very precisely.'),

  t1a: n('Training one, the Spring Lab. Tap Hang a weight to add 1 newton weights to the spring, one at a time. Watch the pointer on the scale.'),
  t1pat: c('Look at the readings. Each extra newton stretched the spring by the same amount. The stretch is in direct proportion to the force.'),
  t1pred: c('Predict first. With 6 newtons hanging, how far will the spring stretch?'),
  t1calc: c('Calculation. This spring stretches 1.5 centimetres for every newton. Hector\'s mystery stone stretches it 12 centimetres. What does the stone weigh?'),
  t1over: h('Let me help! Thirty newtons! Ha ha!'),
  t1bent: n('He stretched it beyond its limit! Now it will not go back to its original shape. That spring is ruined.'),
  t1end: c('A spring balance works because a spring is elastic, and its stretch is proportional to the force. But never stretch it beyond its limit.'),

  t2a: n('Training two, Planet Hopper. Hector\'s cargo crate has a mass of 10 kilograms. We will weigh it on four different worlds.'),
  t2b: c('Weight equals mass times g. Set the weight in newtons before the spring balance reads it. Each world has a different g.'),
  t2mass: c('The crate\'s weight changed on every world. Did its mass change?'),
  t2eq: c('Back on Earth. At the Equator, g is 9.78. At the North Pole, g is 9.83. Where does our 10 kilogram crate weigh more?'),
  t2end: c('Mass stays the same everywhere. Weight is a force, and it depends on gravity: it changes from world to world, and even a little between the Equator and the poles.'),

  t3a: n('Training three, the Upthrust Tank. First we weigh the stone in air. Then hold Lower to dip it into the water, and watch the reading.'),
  t3air: n('In air, the stone weighs 12 newtons.'),
  t3water: n('Under water, it reads only 8 newtons! Something is pushing it up.'),
  t3up: c('Water exerts an upward force called upthrust. It lessens the downward pull of gravity. How big is the upthrust here?'),
  t3calc: c('Now a metal bolt. It weighs 20 newtons in air and 17 newtons in water. Set the upthrust.'),
  t3end: c('An object weighs less when it is submerged in water, because water exerts an upward force called upthrust. Weight is a force, and forces can be measured and compared.'),

  t4a: h('My crates are mixed up! Mass or weight? Sort them before the loading bay jams!'),
  t4b: c('For each clue, decide: is it about mass, or about weight? Each wrong pick costs eight seconds.'),
  t4hurry: n('Hurry! The loading bay is nearly jammed!'),
  t4win: n('All sorted! The supply robots are moving again.'),
  t4late: h('Too slow! Everything is jammed!'),
  t4end: c('Mass is the matter in a body, constant, in grams or kilograms. Weight is the pull of gravity on it, a force, measured in newtons with a spring balance.'),

  bossA: h('So you can weigh things. Then fire weights at me! Your dial is in kilograms. Gravity turns them into newtons, and newtons into distance.'),
  bossB: n('Two steps! The bolt flies half a metre for every newton. First the newtons for the distance, then divide by g to get kilograms. Wrong answers and misses make him heavier.'),
  bossWin1: h('Too light! I am too light! I am floating away!'),
  bossWin2: c('Every scale is working again, Agent, and the sixth power cell is lit.'),
  bossLose1: h('Out of time! I am too heavy to move.'),
  bossLose2: c('Nearly. Newtons first, then divide by g. Play again.'),
  bossOver1: h('Every mistake made me heavier and stronger! You cannot shift me now.'),
  bossOver2: c('Retreat, Agent! Back to training. Every right answer next time will make him lighter.'),
  bonus: n('Hidden bonus unlocked! This one is for real experts.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Perfectly balanced!'), c('Well measured.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), h('Wrong! Heavy, is it not?')],
  near: [n('So close! Check the spelling.')],
  wrong: [h('Wrong! I grow heavier.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [h('Oof! That weighed a ton!'), h('Ouch! Heavy hit!'), n('Direct hit!'), h('Exactly the right weight? Impossible!')],
  miss: [h('Missed! Did you forget gravity?'), n('Missed. Newtons first, then divide by g.')],
  taunt: [h('Wrong! I grow heavier.'), h('Ha! Every mistake adds a kilogram.'), h('Wrong again, little agent.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Which stays the same on the Moon?', options: ['Mass', 'Weight', 'Both change', 'Neither'], correct: 0 },
  { type: 'mcq', q: 'What is weight?', options: ['The force of gravity acting on a body', 'The matter in a body', 'The size of a body', 'The speed of a body'], correct: 0 },
  { type: 'tf', q: 'True or false: a spring balance is used to measure force.', answer: true },
  { type: 'tf', q: 'True or false: an object weighs more when it is under water.', answer: false },
  { type: 'mcq', q: 'Who invented the spring balance?', options: ['Robert Hooke', 'Isaac Newton', 'Christiaan Huygens', 'Galileo'], correct: 0 },
  { type: 'mcq', q: 'Who invented the pendulum clock?', options: ['Christiaan Huygens', 'Robert Hooke', 'Isaac Newton', 'Archimedes'], correct: 0 },
  { type: 'mcq', q: 'On Earth, a mass of 1 kg weighs nearly...', options: ['10 N', '1 N', '100 N', '0.1 N'], correct: 0 },
  { type: 'mcq', q: 'Weight equals...', options: ['Mass times g', 'Mass divided by g', 'Force divided by area', 'Mass plus g'], correct: 0 },
  { type: 'tf', q: 'True or false: mass is expressed in grams or kilograms.', answer: true },
  { type: 'mcq', q: 'Water pushing up on a submerged object is called...', options: ['Upthrust', 'Friction', 'Gravity', 'Magnetism'], correct: 0 },
];

export const MW = [
  { text: 'The total matter contained in a body', ans: 'Mass', why: 'Mass is the total matter in a body.' },
  { text: 'The force of gravity acting on a body', ans: 'Weight', why: 'Weight is the force of gravity.' },
  { text: 'Measured in newtons', ans: 'Weight', why: 'Weight is a force, so it is measured in newtons.' },
  { text: 'Expressed in grams or kilograms', ans: 'Mass', why: 'Mass is expressed in grams or kilograms.' },
  { text: 'Stays the same on the Moon', ans: 'Mass', why: 'The matter in a body does not change when it travels.' },
  { text: 'Changes from the Equator to the poles', ans: 'Weight', why: 'Gravity changes a little with distance from the Equator, so weight changes.' },
  { text: 'Read on a spring balance', ans: 'Weight', why: 'A spring balance measures force, and weight is a force.' },
  { text: 'A constant for a given body', ans: 'Mass', why: 'Mass is a constant.' },
  { text: 'Equal to m times g', ans: 'Weight', why: 'W = m × g.' },
  { text: 'Becomes less when the body is under water', ans: 'Weight', why: 'Upthrust lessens the downward pull, so the weight reading falls. The mass does not change.' },
];

export const EXTRA = [
  n('Right on!'), n('Too much!'), n('Too little!'), h('Ha ha! Thirty newtons!'),
];
