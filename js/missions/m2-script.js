// Mission 2: Invisible Hands — every line the characters say (pages 135 to 136).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const m = (text) => ({ who: 'magneta', text });
export const VILLAIN = 'magneta';

export const L = {
  b1a: m('Baron Still was clumsy. He needed a freeze field. I am Madam Magneta, and I do not even need to touch you. I pull from afar.'),
  b1b: c('Agent, she is right about one thing. Some forces need touch, and some act across empty space. Today you learn both kinds.'),
  b2a: c('There are two basic types of force. Contact forces act when the objects touch each other: a push, a pull, a stretch, a squeeze, or your foot on a ball.'),
  b2b: c('Forces at a distance act through the space between objects, with no contact at all. Gravity, magnetism and electricity work like this.'),
  b3a: c('Muscular force: animals and people use their muscles to push and pull. A frog\'s leg muscles push it into the air. Muscles can also change the speed or the shape of things.'),
  b3b: c('Gravitational force is the pull of one body on another. The pull of the Sun keeps the planets in orbit. The Earth pulls a thrown ball back down. Its unit is the kilogram force: one k g f equals 9.8 newtons.'),
  b3c: n('Watch the planet. If the Sun\'s pull switched off, it would fly away in a straight line!'),
  b4a: c('Rub a plastic comb through your hair and it can lift bits of paper. That pull, made by rubbing, is the electrostatic force. A magnet pulls iron balls and steel pins: that is the magnetic force.'),
  b4b: m('Invisible pulls. My favourite kind. Let us see if you can handle them.'),

  t1a: n('Training one, Frog Leap. Muscular force is a contact force: the frog\'s legs push on the rock. Hold the button to power up the leg muscles, then let go.'),
  t1rule: n('Rule of this pond: each newton of leg push sends the frog 5 centimetres, that is 0.05 metres. So work out the newtons before you jump!'),
  t1calc: c('Last pad, Agent. No holding this time. Work out the exact force and set it on the dial.'),
  t1end: c('Muscles push, the frog moves. Muscular force is a contact force, and a bigger push gives a longer leap.'),

  t2a: n('Training two, the Comb Charger. First, bring the comb to the paper without rubbing it.'),
  t2none: n('Nothing. An ordinary comb does not pull paper.'),
  t2b: n('Now rub it! Drag back and forth across the arena, fast, to rub the comb through the hair. Watch the charge meter, then bring it close.'),
  t2end: c('Rubbing charged the comb, and it pulled the paper without touching it. That force of attraction, made by rubbing, is the electrostatic force. It acts at a distance.'),

  t3a: m('My favourite toy, the magnet crane. Let us see what it can grab.'),
  t3b: n('Training three, Magnet Crane. Hold Magnet on while an iron or steel object passes under it. The magnet\'s power runs down while it is on, so do not waste it on things it cannot pull.'),
  t3end: c('The magnet pulled iron and steel without touching them. That invisible force set up between a magnet and iron is the magnetic force. Plastic, wood, glass and rubber were not pulled at all.'),

  t4a: n('Training four, the Gravity Vault. First, let go of the coin.'),
  t4coin: c('Nothing touched the coin, yet it fell. The Earth pulled it down by gravitational force, a force at a distance.'),
  t4b: m('My vault locks only open to the right force. And the scale speaks kilogram force, while the lock speaks newtons. Good luck with the maths.'),
  t4c: n('Remember: one kilogram force is 9.8 newtons. Multiply to go from k g f to newtons. Divide to go back.'),
  t4end: c('Vault open. One kilogram force is 9.8 newtons, so 98 newtons is 10 kilogram force.'),

  t5a: m('Enough training! My scanners will flash forces at you. Name them before my field locks your gauntlet.'),
  t5b: c('For each one, say whether it is a contact force or a force at a distance, then name it. Each wrong pick costs eight seconds.'),
  t5hurry: n('Hurry, Agent! The lock is almost shut!'),
  t5win: n('Scanner jammed! Her lock is broken!'),
  t5late: m('Too slow, darling. Locked! But do carry on. I love watching you struggle.'),
  t5end: c('Contact forces: muscular and friction. Forces at a distance: gravitational, electrostatic and magnetic.'),

  bossA: m('So you can name my forces. Can you calculate them? Answer me, and then aim, if you dare.'),
  bossB: n('Her armour is tricky: our dial is set in kilogram force, but the rule is in newtons. One k g f is 9.8 newtons. Each wrong answer or miss makes her stronger!'),
  bossWin1: m('No! My beautiful magnets! You have not seen the last of me!'),
  bossWin2: c('Brilliant calculating, Agent. The second power cell is lit.'),
  bossLose1: m('Out of time! Come back when your maths is faster.'),
  bossLose2: c('So close. Play again and you will beat her.'),
  bossOver1: m('Every mistake pulled more power to me. I am too strong for you now. Run, little agent!'),
  bossOver2: c('Retreat, Agent! Go back to training. Every right answer next time will drain her power.'),
  bonus: n('Hidden bonus unlocked! Only sharp agents get this one.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Yes! Nailed it.'), c('Well reasoned, Agent.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), m('Wrong! How attractive.')],
  near: [n('So close! Check the spelling or the hint.')],
  wrong: [m('Wrong! Another point for me.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [m('Ouch! My armour!'), m('How dare you!'), n('Direct hit!'), m('Argh! That was exactly right!')],
  miss: [m('Missed! Your maths is wobbly.'), n('Missed. Check the working on the screen.')],
  taunt: [m('Wrong! I grow stronger.'), m('Ha! Every mistake feeds me.'), m('Wrong again. Delicious.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Which of these is a force at a distance?', options: ['Magnetic force', 'Muscular force', 'A squeeze', 'Friction'], correct: 0 },
  { type: 'mcq', q: 'One kilogram force equals how many newtons?', options: ['9.8 newtons', '98 newtons', '1 newton', '0.98 newtons'], correct: 0 },
  { type: 'tf', q: 'True or false: gravitational force needs the two bodies to touch.', answer: false },
  { type: 'mcq', q: 'What keeps the planets in orbit around the Sun?', options: ['The Sun\'s gravitational pull', 'Magnetic force from the planets', 'Friction with space', 'Muscular force'], correct: 0 },
  { type: 'mcq', q: 'A comb rubbed in hair lifts paper. Which force is this?', options: ['Electrostatic force', 'Magnetic force', 'Muscular force', 'Frictional force'], correct: 0 },
  { type: 'tf', q: 'True or false: a magnet pulls a plastic spoon.', answer: false },
  { type: 'mcq', q: 'A frog leaps from a lily pad. Which force pushes it up?', options: ['Muscular force', 'Electrostatic force', 'Magnetic force', 'Gravitational force'], correct: 0 },
  { type: 'mcq', q: 'Convert 98 newtons into kilogram force.', options: ['10 kgf', '9.8 kgf', '980 kgf', '1 kgf'], correct: 0 },
  { type: 'tf', q: 'True or false: kicking a ball is a contact force.', answer: true },
  { type: 'mcq', q: 'An apple falls to the ground because of...', options: ['Gravitational force', 'Electrostatic force', 'Muscular force', 'Magnetic force'], correct: 0 },
  { type: 'mcq', q: 'What is the gravitational unit of force?', options: ['Kilogram force', 'Dyne', 'Metre', 'Gram'], correct: 0 },
  { type: 'tf', q: 'True or false: electrostatic force develops when certain objects are rubbed against each other.', answer: true },
];

// Force Scanner: each event, its type, and the force
export const TYPES = ['Contact force', 'Force at a distance'];
export const FORCES = ['Muscular', 'Gravitational', 'Electrostatic', 'Magnetic', 'Frictional'];
export const EVENTS = [
  { text: 'A frog leaps off a lily pad', type: 'Contact force', force: 'Muscular', why: 'The leg muscles push on the pad.' },
  { text: 'An apple falls from a tree', type: 'Force at a distance', force: 'Gravitational', why: 'The Earth pulls the apple without touching it.' },
  { text: 'A rubbed comb lifts bits of paper', type: 'Force at a distance', force: 'Electrostatic', why: 'Rubbing charges the comb, and it pulls the paper from a distance.' },
  { text: 'A magnet picks up steel pins', type: 'Force at a distance', force: 'Magnetic', why: 'A magnet pulls iron and steel without touching them.' },
  { text: 'The Moon keeps going round the Earth', type: 'Force at a distance', force: 'Gravitational', why: 'The Earth\'s gravitational pull keeps the Moon in orbit, like the Sun and the planets.' },
  { text: 'A ball rolling on the ground slows down and stops', type: 'Contact force', force: 'Frictional', why: 'The ground rubs against the ball: friction between two surfaces in contact.' },
  { text: 'A weightlifter raises a barbell', type: 'Contact force', force: 'Muscular', why: 'Arm muscles push the bar up.' },
  { text: 'A balloon rubbed on a sweater sticks to the wall', type: 'Force at a distance', force: 'Electrostatic', why: 'Rubbing charges the balloon, just like the comb.' },
];
export const ITEMS = ['iron ball', 'plastic spoon', 'steel pin', 'wooden block', 'iron nail', 'rubber eraser', 'steel paper clip', 'glass marble', 'steel key', 'copper wire', 'iron ball', 'plastic spoon'];
export const MAGNETIC = ['iron ball', 'steel pin', 'iron nail', 'steel paper clip', 'steel key'];

export const EXTRA = [
  n('Splash! Too far.'), n('Splash! Too short.'), n('Perfect landing!'),
  n('Nice charge!'), n('More rubbing needed!'),
  n('Got it!'), n('That one is not magnetic.'),
  n('Vault code accepted!'), n('Wrong code! The alarm clock jumps ahead.'),
];
