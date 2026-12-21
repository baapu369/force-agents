// Mission 3: Grip Wars — every line the characters say (page 136).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const k = (text) => ({ who: 'slick', text });
export const VILLAIN = 'slick';

export const L = {
  b1a: k('Darlings, I am Countess Slick. I have oiled every floor in your little Academy. Soon nothing will grip, and everything will slide!'),
  b1b: n('She means it. My boots are already skating. Commander, what do we do?'),
  b1c: c('We learn the force she is stealing. It is called friction.'),
  b2a: c('Roll a ball on open ground. Nothing blocks it, yet it soon stops. Push a swing: it slows down and stops, even though you do not touch it.'),
  b2b: c('In both cases a force opposed the motion. The ground stopped the ball, and the air stopped the swing. That force is friction.'),
  b3a: c('When two surfaces slide over each other, the force which opposes the motion is called the force of friction.'),
  b3b: c('Friction depends on the nature of the surfaces in contact. Smooth surfaces have less friction: they are slippery and do not give a firm grip. Rough surfaces have more.'),
  b3c: n('And friction is useful! It lets you walk without slipping, write with a firm grip, climb a ladder and ride safely on roads.'),
  k1: k('Without my oil, you would never slide. Without friction, you would never stop. Ha!'),

  t1a: n('Training one, the Swing. Air friction slows the swing down. Tap Push to keep it swinging higher than the green line for 20 seconds.'),
  t1b: n('Timing matters! Push when the swing is moving away from you, along its motion. Push while it comes towards you and you push against its motion, which slows it down.'),
  t1stop: c('Now we stop pushing and just watch.'),
  t1end: c('Nobody touched it, yet it slowed down and stopped. Friction from the air opposed its motion. To keep anything moving, you must keep supplying force.'),

  t2a: n('Training two, the Surface Lab. Four lanes: ice, wood, carpet and sandpaper. Each puck gets exactly the same push.'),
  t2pred: c('Predict first, Agent. Which puck will slide the furthest?'),
  t2predOk: n('Let us see if you are right!'),
  t2res: c('Same push, very different distances. Smooth ice has the least friction, so its puck slid furthest. Rough sandpaper has the most, so its puck stopped soonest.'),
  t2calc: n('Now the maths. The table shows how far each newton slides the puck on each surface. Work out the force to stop on the gold ring.'),
  t2end: c('Friction depends on the nature of the surfaces. Smooth surfaces: less friction. Rough surfaces: more friction.'),

  t3a: n('Training three, the Block Test. A spring balance measures how hard you pull. Drag to the right to pull the block, slowly, until it just starts to move.'),
  t3pred: c('Prediction time. The same block, first lying flat, then standing on its end. Which needs more force to start it moving?'),
  t3predOk: n('Let us test it!'),
  t3flat: n('Lying flat first. Pull slowly and watch the spring balance.'),
  t3end1: n('Now stand it on its end. Much less area touches the table.'),
  t3sand: k('Let me make it harder. A strip of sandpaper under your block!'),
  t3end: c('Flat or on its end, the same force. Friction is independent of the area in contact. But a rougher surface needed far more force. Friction depends on the nature of the surfaces.'),

  t4a: k('My oil is spreading! Soon nobody in this Academy will be able to stand up.'),
  t4b: c('Agent, for each problem decide: do we need more friction or less? Then pick the fix. Each wrong pick costs eight seconds.'),
  t4hurry: n('The oil is nearly at the door!'),
  t4win: n('Grip restored! Her oil is useless now.'),
  t4late: k('Too slow! Everybody slides! Whee!'),
  t4end: c('Sometimes we need more friction, for grip. Sometimes less, so things slide or roll easily. Making a surface rough or smooth controls it.'),

  bossA: k('So you understand friction. Then let us play on my floors: ice, wood and carpet. Answer me, then slide your pucks at me, if you can calculate.'),
  bossB: n('Watch the surface under her! Each one changes how far a newton slides the puck. Wrong answers and misses make her stronger.'),
  bossWin1: k('No, no, no! My beautiful slippery floors! I shall slip away, Agent. For now.'),
  bossWin2: c('Excellent, Agent. Grip is back, and the third power cell is lit.'),
  bossLose1: k('Out of time! I simply slid away.'),
  bossLose2: c('Nearly. Play again and you will beat her.'),
  bossOver1: k('Every mistake made my floors more slippery and me more powerful! You cannot stand against me now.'),
  bossOver2: c('Retreat, Agent! Back to training. Every right answer next time will drain her power.'),
  bonus: n('Hidden bonus unlocked! This one is for real experts.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Grip and win!'), c('Good thinking.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), k('Wrong! Slippery, are we?')],
  near: [n('So close! Check the spelling.')],
  wrong: [k('Wrong! You slipped.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [k('Eek! My gown!'), k('Ouch! How unpleasant!'), n('Direct hit!'), k('That was exactly enough force!')],
  miss: [k('Missed! Too slippery for you?'), n('Missed. Check the surface and the working.')],
  taunt: [k('Wrong! I grow stronger.'), k('Ha! Every mistake makes me slicker.'), k('Wrong again, darling.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Which surface has the least friction?', options: ['Ice', 'Carpet', 'Sandpaper', 'A gravel road'], correct: 0 },
  { type: 'tf', q: 'True or false: friction opposes motion.', answer: true },
  { type: 'tf', q: 'True or false: a block needs more force to start moving when it lies flat than when it stands on its end.', answer: false },
  { type: 'mcq', q: 'What stops a ball rolling on open ground?', options: ['Friction with the ground', 'Magnetic force', 'Electrostatic force', 'Nothing'], correct: 0 },
  { type: 'mcq', q: 'Smooth surfaces are...', options: ['Slippery, with less friction', 'Rough, with more friction', 'Sticky, with more friction', 'Magnetic'], correct: 0 },
  { type: 'tf', q: 'True or false: friction makes it possible to walk without slipping.', answer: true },
  { type: 'mcq', q: 'Force of friction depends on...', options: ['The nature of the surfaces', 'The area of the surfaces', 'The colour of the surfaces', 'The time of day'], correct: 0 },
  { type: 'mcq', q: 'A swing slows down and stops because of friction with...', options: ['The air', 'The Sun', 'A magnet', 'The ropes only'], correct: 0 },
  { type: 'tf', q: 'True or false: there is more friction between smooth surfaces than rough ones.', answer: false },
  { type: 'mcq', q: 'Which helps you climb a ladder safely?', options: ['Friction between your shoes and the rungs', 'Gravity pulling you up', 'Electrostatic force', 'Oil on the rungs'], correct: 0 },
];

export const GRIP = [
  { text: 'Agents are slipping on the oily corridor floor', need: 'More friction', fix: 'Shoes with rough rubber soles', wrong: ['Polished leather soles', 'More oil on the floor'] },
  { text: 'The pencil skids on the glass and will not write', need: 'More friction', fix: 'Write on rough paper instead', wrong: ['Polish the glass', 'Wet the pencil tip'] },
  { text: 'A heavy crate must slide easily across the storeroom', need: 'Less friction', fix: 'A smooth, polished floor', wrong: ['Sandpaper on the floor', 'A thick carpet'] },
  { text: 'Bicycles keep skidding on the smooth wet road', need: 'More friction', fix: 'Rough, gripping tyres', wrong: ['Smooth, polished tyres', 'A layer of oil'] },
  { text: 'A climber is sliding off the ladder', need: 'More friction', fix: 'Rough grips on the rungs and gloves', wrong: ['Shiny smooth rungs', 'Soap on the gloves'] },
  { text: 'Children want the playground slide to be fast', need: 'Less friction', fix: 'A smooth, shiny slide', wrong: ['A sandpaper slide', 'A carpet on the slide'] },
  { text: 'The ice hockey puck must glide far', need: 'Less friction', fix: 'Smooth ice', wrong: ['Rough concrete', 'A grass field'] },
  { text: 'A runner needs a firm grip on the track', need: 'More friction', fix: 'A rough track surface', wrong: ['A smooth, oiled track', 'A track made of ice'] },
];

export const EXTRA = [
  n('Good push!'), n('Oops, that push was against the motion.'),
  n('Right on the ring!'), n('Too far!'), n('Too short!'),
  n('It moved!'),
];
