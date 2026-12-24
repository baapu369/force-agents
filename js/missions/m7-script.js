// Mission 7: Pin Point — every line the characters say (page 141).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const s = (text) => ({ who: 'spike', text });
export const VILLAIN = 'spike';

export const L = {
  b1a: s('I am Spike. Small point, big pressure. I can push through every shield in your Academy, with hardly any force at all.'),
  b1b: n('He is right, Commander. His needles go straight through our armour, but our big fists just bounce off his shields.'),
  b1c: c('Because it is not only the force that matters, Agent. It is the area the force acts on. That is called pressure.'),
  b2a: c('Pressure is the force acting per unit area. Pressure equals force divided by area. P equals F over A.'),
  b2b: c('The S I unit of pressure is newtons per square metre. A force of 1 newton on an area of 1 square metre makes a pressure of 1 newton per square metre.'),
  b3a: c('Push a pin with a pointed end into cardboard. A very small area is in contact, so the force of your thumb is concentrated, and even a slight push pierces it. The pressure is increased.'),
  b3b: c('Push a pin with a blunt, rounded end. A larger area is in contact, so the force is spread out. You must push very hard. The pressure is reduced.'),
  b3c: n('So, with the force kept the same: a small area means large pressure, and a large area means small pressure. Pressure varies inversely as the area in contact.'),

  t1a: n('Training one, the Pin Press. The cardboard tears when the pressure reaches 40 newtons per square centimetre. Hold Press to push the pin with your thumb.'),
  t1b: n('First a pointed pin. Its tip touches only 0.05 square centimetres. Watch the force and the pressure.'),
  t1blunt: n('Now a blunt pin. Its rounded end touches 0.5 square centimetres, ten times the area.'),
  t1cmp: c('Same cardboard, same pressure needed. The blunt pin needed ten times the force, because it spread the force over ten times the area.'),
  t1calc: c('Calculation. A drawing pin has a tip area of 0.1 square centimetres. How much force gives the 40 newtons per square centimetre needed to pierce the board?'),
  t1end: c('A pointed end concentrates the force on a small area, so the pressure is large. A blunt end spreads it over a large area, so the pressure is small.'),

  t2a: n('Training two, the Sand Pit. Spike dropped a 60 newton brick into the sand. It can lie on three different faces.'),
  t2pred: c('Predict first. On which face will the brick sink deepest into the sand?'),
  t2calc: c('For each face, work out the pressure on the sand: the force, 60 newtons, divided by the area in contact.'),
  t2end: c('The same brick, the same 60 newtons. The smallest face gave the largest pressure and sank deepest. Pressure equals force divided by area.'),

  t3a: n('Training three, the Press Plate. A 120 newton weight sits on a plate, and you control the area of the plate. The gel glows brighter under more pressure.'),
  t3b: c('Set the plate area to give exactly the pressure Spike demands. Remember, P equals F over A, so A equals F over P.'),
  t3q: c('You doubled the area. What happened to the pressure?'),
  t3end: c('Force remaining constant, the pressure acting on a body varies inversely as the area in contact. Double the area, half the pressure.'),

  t4a: s('My needles are everywhere! Some things need more pressure, some need less. Can you tell which?'),
  t4b: c('For each problem, decide: do we need more pressure, or less? Then pick the fix. Each wrong pick costs eight seconds.'),
  t4hurry: n('Hurry! His needles are nearly at the core!'),
  t4win: n('All fixed! His needles cannot get through.'),
  t4late: s('Too slow! Pop!'),
  t4end: c('To increase pressure, reduce the area: sharp edges and pointed ends. To reduce pressure, increase the area: wide straps, broad wheels and big feet.'),

  bossA: s('Clever little agent. Now fire my own darts back at me, if you can. Every dart has a different tip.'),
  bossB: n('Pressure sends the dart. Work out the force: pressure times the tip area. Tiny tips need tiny forces! Wrong answers and misses make him sharper.'),
  bossWin1: s('My points! All blunt! I am pointless!'),
  bossWin2: c('Wonderful work, Agent. Pressure mastered, and the seventh power cell is lit.'),
  bossLose1: s('Time is up! I slip away through the smallest gap.'),
  bossLose2: c('Nearly. Force equals pressure times area. Play again.'),
  bossOver1: s('Every mistake sharpened my needles! You cannot touch me now.'),
  bossOver2: c('Retreat, Agent! Back to training. Every right answer next time will blunt him.'),
  bonus: n('Hidden bonus unlocked! This one is for real experts.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Sharp thinking!'), c('Exactly right.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), s('Wrong! Prick!')],
  near: [n('So close! Check the spelling.')],
  wrong: [s('Wrong! My needles get sharper.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [s('Ow! Right on the point!'), s('Ouch! Not fair!'), n('Direct hit!'), s('Exactly the right force? How?')],
  miss: [s('Missed! Too much force, or too little?'), n('Missed. Force equals pressure times area.')],
  taunt: [s('Wrong! I grow sharper.'), s('Ha! Every mistake makes my points finer.'), s('Wrong again, Agent.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Pressure is...', options: ['Force per unit area', 'Force times area', 'Mass per unit area', 'Weight times speed'], correct: 0 },
  { type: 'mcq', q: 'The S I unit of pressure is...', options: ['Newtons per square metre', 'Newtons', 'Kilograms', 'Metres per second'], correct: 0 },
  { type: 'tf', q: 'True or false: a pointed pin pierces cardboard easily because its small area gives a large pressure.', answer: true },
  { type: 'tf', q: 'True or false: increasing the area increases the pressure.', answer: false },
  { type: 'mcq', q: 'When the area in contact is small, the pressure is...', options: ['Large', 'Small', 'Zero', 'Unchanged'], correct: 0 },
  { type: 'mcq', q: 'When the area in contact is large, the pressure is...', options: ['Small', 'Large', 'Infinite', 'Unchanged'], correct: 0 },
  { type: 'mcq', q: '100 N acts on 2 square metres. The pressure is...', options: ['50 N/m²', '200 N/m²', '100 N/m²', '2 N/m²'], correct: 0 },
  { type: 'mcq', q: 'How can the pressure on a body be increased?', options: ['Reduce the area in contact', 'Increase the area in contact', 'Paint it', 'Make it smoother'], correct: 0 },
  { type: 'mcq', q: 'How can the pressure on a body be reduced?', options: ['Increase the area in contact', 'Reduce the area in contact', 'Sharpen it', 'Use a pointed end'], correct: 0 },
  { type: 'tf', q: 'True or false: force remaining constant, pressure varies inversely as the area.', answer: true },
];

export const NEEDS = [
  { text: 'A nail must go into hard wood easily', need: 'More pressure', fix: 'Give it a sharp, pointed tip', wrong: ['Give it a wide, flat tip', 'Wrap it in cloth'] },
  { text: 'A heavy truck sinks into a muddy road', need: 'Less pressure', fix: 'Fit broad, double wheels', wrong: ['Fit thin wheels', 'Remove some wheels'] },
  { text: 'A blunt knife will not cut the tomatoes', need: 'More pressure', fix: 'Sharpen the edge', wrong: ['Make the edge thicker', 'Wrap the blade in tape'] },
  { text: 'School bag straps dig into your shoulders', need: 'Less pressure', fix: 'Use wide, padded straps', wrong: ['Use thin string straps', 'Carry it by one thin strap'] },
  { text: 'A drawing pin will not go into the notice board', need: 'More pressure', fix: 'Use a pin with a pointed end', wrong: ['Use a pin with a blunt end', 'Press with a big flat block'] },
  { text: 'Walkers sink into deep snow', need: 'Less pressure', fix: 'Wear wide snowshoes', wrong: ['Wear high heels', 'Walk on tiptoe'] },
  { text: 'A heavy building presses into soft ground', need: 'Less pressure', fix: 'Build a wide foundation', wrong: ['Build on thin poles', 'Make the base smaller'] },
  { text: 'A doctor\'s injection must pass through skin', need: 'More pressure', fix: 'Use a needle with a very fine point', wrong: ['Use a thick, blunt tube', 'Use a flat disc'] },
];

export const EXTRA = [
  n('Pierced!'), n('Keep pressing!'), n('Right on!'), n('Too much!'), n('Too little!'),
];
