// Mission 1: Gauntlet Training — every line the characters say (recorded by tools/voices.py).
// who: cmdr = the Commander (female or male voice by setting), nudge = the gauntlet's computer, still = Baron Still.
// Facts come from page 134 (force, push, pull, impulse, stretch, squeeze, effects, units) and the summary on page 142.
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const s = (text) => ({ who: 'still', text });

export const L = {
  // ---- briefing ----
  b1a: c('Agent, welcome to the Force Academy. Today you receive your Force Gauntlet. And today, of all days, we have an intruder.'),
  b1b: s('Motion. Noise. Things flying about. I hate it! I am Baron Still. My Freeze Field is spreading over this Academy, and soon nothing will ever move again.'),
  b1c: n('Hi, Agent! I am Nudge, the computer inside your gauntlet. That guy is rude. Let us ruin his plan.'),
  b2a: c('Watch. The ball flies because a foot kicks it. The crate moves because someone pushes it. Something outside the object makes it happen. That outside agency is called force.'),
  b2b: c('A force is a push or a pull. Your gauntlet has five moves: push, pull, impulse, stretch and squeeze.'),
  b2c: n('Push, pull and impulse make things move. Stretch and squeeze change their shape. An impulse is a sudden, quick force, like a kick.'),
  b3a: c('A force can start or stop the motion of a body. It can change the direction or the speed of a moving body. And it can change the shape of a body.'),
  b3b: n('Start, stop, turn, speed up or slow down, and squish. You will try every one of these in training. With points!'),
  b4a: c('Forces can be measured. In the CGS system, the unit of force is the dyne. In the SI system, it is the newton, written with a capital N.'),
  b4b: n('Fun fact: one newton is about the weight of a small apple sitting on your hand. And one newton equals one lakh dynes. A dyne is tiny!'),

  // ---- training 1: launch lane ----
  t1a: n('Training one, the Launch Lane. Drag back from the ball, like a catapult, then let go. The further you pull, the bigger the force.'),
  t1b: n('Stop the ball inside a ring. The gold centre is worth the most.'),
  t1pred: c('Quick prediction, Agent. The next ring is much further away. What kind of force do you need?'),
  t1predOk: n('Yes! A bigger force makes the ball start faster, so it goes further.'),
  t1predNo: n('Think again. A small push gives a slow start, and the ball stops early.'),
  t1end: c('Well done. Your kick started the motion of a ball at rest. A bigger force gave it a bigger speed. And notice that it slowed down and stopped by itself.'),
  t1end2: n('That is friction from the floor, a force that acts against motion. It is a whole mission of its own, later.'),

  // ---- training 2: deflect ----
  t2a: n('Training two, Deflect. Balls will roll across the arena. When one enters the glowing ring, time slows down. Swipe to hit it into the goal.'),
  t2b: n('Swipe the way you want the ball to go. A swipe is a quick force, an impulse.'),
  t2end: c('Excellent. Every ball was already moving. Your force changed its direction, and often its speed too.'),

  // ---- training 3: stop the runaway ----
  t3a: s('Ha! A runaway boulder, heading straight for your precious trophy. Try stopping that.'),
  t3pred: c('Agent, which way should the gauntlet push to stop the boulder?'),
  t3predOk: n('Right! Push against the motion, and the boulder slows down.'),
  t3predNo: n('No, pushing the same way would make it faster. Push against the motion.'),
  t3b: n('Hold the Push back button to push against the boulder. Let go when it is about to stop. Make it stop inside the green zone.'),
  t3too: n('Too much push! It stopped, then started rolling back. Your force changed its direction too.'),
  t3crash: s('Crash! Bye bye, trophy. Ha ha ha.'),
  t3end: c('Good work. A force can slow a moving body down and bring it to rest. A force can stop motion.'),

  // ---- training 4: shape lab ----
  t4a: n('Training four, the Shape Lab. Forces do not only move things. Drag the handle to stretch the spring. Let go when it reaches the target line.'),
  t4b: n('Look at the gauntlet reading. A bigger force gives a bigger stretch. When you let go, the spring goes back to its old shape.'),
  t4c: n('Now the bottle. Hold Squeeze to press it, and let go in the green zone. Squeeze too hard and it is crushed for good.'),
  t4crush: n('Crunch! That bottle will never be the same. A big force can change a shape for good.'),
  t4end: c('Stretching and squeezing change the shape and size of a body. That is the third thing a force can do.'),

  // ---- training 5: freeze field escape ----
  t5a: s('Enough games! My Freeze Field is closing in. When it reaches the centre, everything here stops forever.'),
  t5b: c('Agent, eight jobs before the field closes. For each one, pick the right gauntlet move, then say what your force did. Every wrong pick costs eight seconds.'),
  t5hurry: n('The field is almost here! Faster, Agent!'),
  t5win: n('We did it! The Freeze Field is cracking!'),
  t5late: s('Too slow! The field closed. But you may keep trying, little agent. It is so much fun to watch.'),
  t5end: c('You used every move and saw every effect of force: starting motion, stopping it, changing speed and direction, and changing shape.'),

  // ---- boss ----
  bossA: s('You think a glove can beat me? I am Baron Still. Answer my questions, if you can.'),
  bossB: n('Every right answer charges one force bolt. Then do the maths: set exactly the right number of newtons on the dial. Too much and the bolt flies over him. Too little and it falls short.'),
  bossOver1: s('Ha ha ha! Every wrong answer made me stronger. Now I am unstoppable! Run along, little agent.'),
  bossOver2: c('Agent, retreat! He is too strong right now. Go back to training, sharpen up, and every right answer will weaken him.'),
  bossWin1: s('No! My Freeze Field! Everything is moving again! I will be back, Agent!'),
  bossWin2: c('Outstanding, Agent. The first power cell in the Academy core is lit.'),
  bossLose1: s('Ha! Still standing. Come back when you know your forces.'),
  bossLose2: c('Not this time. Play the mission again and you will beat him.'),
  bonus: n('Wow, you got almost everything right! Hidden bonus question unlocked!'),
};

export const REACT = {
  correct: [n('Nice one!'), n('Boom! Correct!'), n('That is the Agent I know!'), c('Correct. Well thought.')],
  second: [n('Got it on the second try. That counts!'), n('There you go!')],
  streak: [n('Three in a row! Next one is worth double!'), n('You are on fire! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), n('Close. Have another go.'), s('Wrong! I love wrong answers.')],
  near: [n('So close! Check the hint.'), n('Almost! One more try.')],
  wrong: [s('Ha! Wrong. Everything stays still.'), n('Not this one. Read the answer, it will come back.'), s('Another mistake. Lovely.')],
  hit: [s('Ouch! That was a force!'), s('Stop that! Stop moving things!'), s('Argh! My armour!'), n('Direct hit!')],
  miss: [s('Missed me! Ha!'), n('Missed. Aim a little ahead of him.')],
  taunt: [s('Wrong! No bolt for you.'), s('Ha ha ha. Wrong again.'), s('Is that the best the Academy has?')],
};

// Boss quick-fire questions (true or false, or one of four)
export const BOSS = [
  { type: 'tf', q: 'True or false: a force can change the shape of a body.', answer: true },
  { type: 'tf', q: 'True or false: a force can only start motion. It can never stop it.', answer: false },
  { type: 'mcq', q: 'What is the SI unit of force?', options: ['Newton', 'Dyne', 'Kilogram', 'Metre'], correct: 0 },
  { type: 'mcq', q: 'What is the unit of force in the CGS system?', options: ['Dyne', 'Newton', 'Gram', 'Centimetre'], correct: 0 },
  { type: 'mcq', q: 'Squeezing a plastic bottle changes its...', options: ['Shape', 'Colour', 'Mass', 'Temperature'], correct: 0 },
  { type: 'mcq', q: 'Two men pull a rope over a pulley. What happens to the load?', options: ['It is raised', 'It changes colour', 'It is squeezed', 'Nothing at all'], correct: 0 },
  { type: 'tf', q: 'True or false: a force is a push or a pull.', answer: true },
  { type: 'mcq', q: 'A goalkeeper catches a ball. What does the force of the hands do?', options: ['Stops the motion of the ball', 'Starts the motion of the ball', 'Changes the colour of the ball', 'Makes the ball heavier'], correct: 0 },
  { type: 'mcq', q: 'A sudden, quick force like a kick is called...', options: ['An impulse', 'A squeeze', 'A stretch', 'A pressure'], correct: 0 },
  { type: 'tf', q: 'True or false: one newton is smaller than one dyne.', answer: false },
  { type: 'mcq', q: 'Stretching and squeezing change the...', options: ['Shape of a body', 'Direction of a body', 'Speed of a body', 'Mass of a body'], correct: 0 },
  { type: 'mcq', q: 'Push, pull and impulse cause a body to...', options: ['Move', 'Melt', 'Shrink', 'Glow'], correct: 0 },
];

// Freeze Field jobs: pick the gauntlet move, then the effect of the force
export const MOVES = ['Push', 'Pull', 'Impulse', 'Stretch', 'Squeeze'];
export const EFFECTS = ['Starts motion', 'Stops motion', 'Changes direction', 'Changes speed', 'Changes shape'];
export const JOBS = [
  { key: 'truck', title: 'Load the truck', text: 'A heavy container sits on the ramp. Get it into the truck.', move: 'Push', effect: 'Starts motion',
    why: { move: 'The man on page 134 pushes the container into the truck. A push moves it away from you.', effect: 'The container was at rest. Your push started its motion.' } },
  { key: 'pulley', title: 'Raise the load', text: 'A heavy engine hangs from a rope over a pulley. Lift it up.', move: 'Pull', effect: 'Starts motion',
    why: { move: 'Two men pull the rope, and the load is raised. Pulling the rope down lifts the load up.', effect: 'The load was at rest. The pull started its motion upwards.' } },
  { key: 'kick', title: 'Kick-off', text: 'The ball is lying still. Send it flying into the air.', move: 'Impulse', effect: 'Starts motion',
    why: { move: 'A kick is a sudden, quick force: an impulse.', effect: 'The ball was at rest. The kick started its motion.' } },
  { key: 'bottle', title: 'Bottle squash', text: 'The freeze bot needs a squashed bottle to jam its gears. Squash it.', move: 'Squeeze', effect: 'Changes shape',
    why: { move: 'Pressing a bottle from two sides is a squeeze.', effect: 'The bottle did not move away. Its shape changed.' } },
  { key: 'band', title: 'Catapult', text: 'Load the catapult. Pull its rubber band back until it is long and tight.', move: 'Stretch', effect: 'Changes shape',
    why: { move: 'Pulling the band longer is a stretch.', effect: 'The band got longer. Stretching changes shape and size.' } },
  { key: 'catch', title: 'Save the window', text: 'A ball is flying at the window. Catch it with the gauntlet.', move: null, effect: 'Stops motion',
    why: { effect: 'The force of the hand stops the moving ball, just like the player on page 134.' } },
  { key: 'goal', title: 'Wrong way!', text: 'A rolling ball is heading away from the goal. Hit it from the side, into the goal.', move: 'Impulse', effect: 'Changes direction',
    why: { move: 'A quick hit from the side is an impulse.', effect: 'The ball was already moving. Your hit turned it towards the goal.' } },
  { key: 'cart', title: 'Slow cart', text: 'A robot cart is crawling along. Speed it up from behind.', move: 'Push', effect: 'Changes speed',
    why: { move: 'A push from behind acts along the motion.', effect: 'The cart was already moving the same way. Your push made it faster.' } },
];
