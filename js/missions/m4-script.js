// Mission 4: Roll, Slide, Stick — every line the characters say (page 137).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const k = (text) => ({ who: 'slick', text });
export const VILLAIN = 'slick';

export const L = {
  b1a: k('Did you miss me, darlings? I slipped away, just as I promised. Now I want your Power Core crates, and I know exactly how to move them.'),
  b1b: n('She is shoving the crates towards the door! But some of them will not budge at all, and others roll away easily.'),
  b1c: c('That is because friction comes in three kinds, Agent: static, sliding and rolling. Learn all three, and we can move those crates faster than she can.'),
  b2a: c('Static friction. A body at rest on a slope holds on because of friction. Without it, the body would slide down. Since this force prevents bodies from moving, it is called static friction.'),
  b2b: c('Static friction arises when we try to disturb the state of rest of a body. Push a heavy almirah: at first it does not move. Static friction is holding it.'),
  b3a: c('Sliding friction acts when a body slides over a surface, like skis moving over snow. Rolling friction acts when a body rolls, like the wheels of a car, or logs and barrels rolled along the ground.'),
  b3b: n('And here is the rule to remember. For two given surfaces, rolling friction is less than sliding friction, and sliding friction is less than static friction.'),
  k1: k('Static, sliding, rolling. Whichever you choose, I will still get my crates.'),

  t1a: n('Training one, the Ramp. Hold Tilt to raise the ramp. Static friction holds the crate still. Let go before the grip meter fills, or the crate slides away.'),
  t1b: n('The steeper you stop without the crate sliding, the more points. The grip meter shows how much of the static friction is already being used.'),
  t1slip: k('Whee! There it goes!'),
  t1pred: c('Now the same crate with a rough rubber pad underneath. Predict first. Will it hold on a steeper ramp, or a gentler one?'),
  t1predOk: n('Let us test it. Same rules: stop before it slips.'),
  t1end: c('While the crate was at rest, static friction held it on the slope. Once it slipped, sliding friction took over. Sliding friction is weaker than static friction, so it could not stop the crate again. A rougher pad gave more friction, so it held on a steeper slope.'),

  t2a: n('Training two, Three Pulls. The same block, pulled with a spring balance. Drag to the right, slowly, and watch the reading.'),
  t2pred: c('Predict first. Which needs the most force: starting the block moving, keeping it sliding, or rolling it along on rollers?'),
  t2predOk: n('Let us measure it!'),
  t2start: n('Pull one. Pull slowly until the block breaks free, then keep it sliding.'),
  t2slide: n('It broke free at 8 newtons, but it keeps sliding with only 6 newtons. Starting it was harder than keeping it going.'),
  t2roll: n('Pull two. Now the block sits on rollers. Pull again.'),
  t2rollRes: n('Only one and a half newtons on rollers. That is a quarter of the sliding force!'),
  t2rank: c('Put the three frictions in order, from the smallest to the biggest.'),
  t2calc: c('Calculation time. A heavy crate needs 240 newtons to keep it sliding. On rollers, it needs only a quarter of that. Set the force for rollers.'),
  t2end: c('For two given surfaces: rolling friction is less than sliding friction, which is less than static friction. That is why we use rollers and wheels to shift heavy loads.'),

  t3a: n('Training three, the Load Shifter. Push the Core crate twelve metres into the vault. It sits on three log rollers.'),
  t3b: n('Hold Push to move it. Logs come out at the back. Tap Move a log to carry one to the front. If the front runs out of logs, the crate drags on the floor, and sliding friction burns your energy four times faster.'),
  t3half: n('Did you notice? The logs move only half as fast as the crate on top of them.'),
  t3win: c('In the vault! Rolling made a heavy load easy to move. That is why people use rollers to shift loads.'),
  t3lose: k('Out of energy? Dragging is such hard work, darling.'),
  t3end: c('Rolling friction is always less than sliding friction. Rollers, wheels and barrels all use this.'),

  t4a: k('I have set crates rolling, sliding and sticking all over your Academy. Name the friction in each, or the door opens for me!'),
  t4b: c('For each scene, name the friction: static, sliding or rolling. Each wrong pick costs eight seconds.'),
  t4hurry: n('Hurry! She has nearly reached the door!'),
  t4win: n('Door sealed! She cannot get a single crate out.'),
  t4late: k('Too slow! One crate is mine!'),
  t4end: c('Static friction holds things at rest. Sliding friction acts when things slide. Rolling friction, the smallest, acts when things roll.'),

  bossA: k('Clever. But can you push my crates back at me? Every push must first beat my static friction. Answer me, then push, if you can calculate.'),
  bossB: n('Two steps every time! First the newtons to beat static friction, then the newtons for the distance. Rollers make the first step tiny. Wrong answers and misses make her stronger.'),
  bossWin1: k('My crates! Rolled right back at me! This is not over, Agent.'),
  bossWin2: c('Excellent work. Three kinds of friction, mastered, and the fourth power cell is lit.'),
  bossLose1: k('Out of time! I rolled away with a crate.'),
  bossLose2: c('Nearly. Remember: beat static friction first, then the distance. Play again.'),
  bossOver1: k('Every mistake made my crates heavier and me stronger! You cannot push me now.'),
  bossOver2: c('Retreat, Agent! Back to training. Every right answer next time will drain her power.'),
  bonus: n('Hidden bonus unlocked! This one is for real experts.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Rolled it in!'), c('Well reasoned.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), k('Wrong! Stuck, are we?')],
  near: [n('So close! Check the spelling.')],
  wrong: [k('Wrong! Slipped again.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [k('Oof! My own crate!'), k('How rude!'), n('Direct hit!'), k('Exactly enough force? Impossible!')],
  miss: [k('Missed! Did you forget static friction?'), n('Missed. Check both steps of the working.')],
  taunt: [k('Wrong! I grow stronger.'), k('Ha! Every mistake makes my crates heavier.'), k('Wrong again, darling.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Which friction is the smallest?', options: ['Rolling friction', 'Sliding friction', 'Static friction', 'They are all equal'], correct: 0 },
  { type: 'mcq', q: 'Skis moving over snow show which friction?', options: ['Sliding friction', 'Rolling friction', 'Static friction', 'Magnetic force'], correct: 0 },
  { type: 'tf', q: 'True or false: static friction holds a body at rest on a slope.', answer: true },
  { type: 'tf', q: 'True or false: rolling friction is bigger than sliding friction.', answer: false },
  { type: 'mcq', q: 'The wheels of a coach turning on the road show which friction?', options: ['Rolling friction', 'Sliding friction', 'Static friction', 'Electrostatic force'], correct: 0 },
  { type: 'mcq', q: 'Which friction arises when we try to disturb the state of rest of a body?', options: ['Static friction', 'Rolling friction', 'Sliding friction', 'Air friction'], correct: 0 },
  { type: 'mcq', q: 'Why do people use rollers to shift heavy loads?', options: ['Rolling friction is less than sliding friction', 'Rollers add magnetic force', 'Rollers make the load lighter', 'Rollers increase friction'], correct: 0 },
  { type: 'tf', q: 'True or false: it takes more force to start a crate moving than to keep it sliding.', answer: true },
  { type: 'mcq', q: 'Put in order, smallest first:', options: ['Rolling, sliding, static', 'Static, sliding, rolling', 'Sliding, rolling, static', 'Rolling, static, sliding'], correct: 0 },
  { type: 'mcq', q: 'Logs rolled along the ground show which friction?', options: ['Rolling friction', 'Static friction', 'Sliding friction', 'No friction at all'], correct: 0 },
];

export const SPOT = [
  { text: 'Skis gliding over the snow', ans: 'Sliding friction', why: 'The skis slide over the snow.' },
  { text: 'A heavy almirah that will not budge at first', ans: 'Static friction', why: 'It is at rest and friction stops it moving: static friction.' },
  { text: 'The wheels of a coach on the road', ans: 'Rolling friction', why: 'Wheels roll on the road.' },
  { text: 'Logs rolled to the river bank', ans: 'Rolling friction', why: 'The logs roll along the ground.' },
  { text: 'A book resting on a tilted desk, not moving', ans: 'Static friction', why: 'It is at rest on a slope, held by static friction.' },
  { text: 'A child going down a playground slide', ans: 'Sliding friction', why: 'The child slides over the surface.' },
  { text: 'A parked car standing still on a hill', ans: 'Static friction', why: 'The car is at rest and friction keeps it there.' },
  { text: 'A suitcase with no wheels dragged across the floor', ans: 'Sliding friction', why: 'It slides over the floor.' },
  { text: 'Barrels rolled down a ramp off a truck', ans: 'Rolling friction', why: 'Barrels roll.' },
  { text: 'A box pushed so it scrapes along the floor', ans: 'Sliding friction', why: 'It scrapes, so it slides.' },
];

export const EXTRA = [
  n('Locked in!'), k('Whee! There it goes!'),
  n('It broke free!'), n('Rolling!'), n('The front is dragging!'), n('Log moved!'),
  n('Right on!'), n('Too much!'), n('Too little!'),
];
