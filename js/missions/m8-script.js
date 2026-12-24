// Mission 8: Desert Run — every line the characters say (pages 142 and 143).
const c = (text) => ({ who: 'cmdr', text });
const n = (text) => ({ who: 'nudge', text });
const s = (text) => ({ who: 'spike', text });
export const VILLAIN = 'spike';

export const L = {
  b1a: s('You blunted my needles, little agent. So I took your Pressure Core into the Desert Valley. Five sealed gates stand between us. Good luck!'),
  b1b: n('Commander, the gates are pressure locks, and the valley is full of traps. Soft sand, a mud road, sinking ground, a roped-off lesson.'),
  b1c: c('Then we act, Agent. Every zone hides a lesson button. Find it, learn from it, then make the right move: the right ride, the right truck, the right tower. Right moves earn points. Wrong moves cost points and make Spike stronger.'),
  b2a: c('Move with the arrow keys or W A S D, or tap the sand where you want to go. When something glows nearby, press the action button, or the E key.'),
  b2b: n('Some gates show their question on the door. Walk onto the pad with the right answer. If you are stuck, tap Hint.'),

  // zone 1
  z1: n('Zone one, Camel Sands. Soft sand blocks the way, and two animals wait to carry you. Find the lesson button first. Try looking behind you.'),
  sink: n('You are sinking! Your small feet press hard on soft sand. Too much pressure.'),
  needLessonRide: n('Find this zone\'s lesson button first. It will tell you which animal to ride.'),
  rideCamel: n('The camel\'s big flat feet spread its weight. It walks right over the soft sand!'),
  rideHorse: s('Ha! Small hooves, big pressure. Your horse is sinking! You lose points, and I get stronger.'),
  shoesGot: n('Sand shoes! Wide, flat boards, like camel feet. Tap the shoes button to wear them or take them off.'),
  shoesOn: n('Sand shoes on. Your weight is spread over a much bigger area.'),
  shoesOff: n('Sand shoes off. All your weight is on your small feet again.'),
  needLesson: n('This gate is locked. Find this zone\'s lesson button first. The answer is in the lesson.'),
  needAct: n('Not yet. Finish this zone\'s job first.'),
  l1a: c('Lesson: camels have large, flat feet. The weight of a camel\'s body is spread over a large area, so the pressure is reduced, and the camel does not sink into the sand.'),
  l1b: n('Watch the horse. The same sort of weight on small hooves makes a large pressure, so the horse sinks.'),
  g1: c('Gate one. Read the question on the door, then walk onto the pad with the right answer.'),

  // zone 2
  z2: n('Zone two, Truck Stop. A mud road cuts the valley, too deep to walk. Two trucks wait. And the lesson button is stuck high on a lift that answers only to pressure.'),
  plateShoes: n('The plate does not click. Your wide sand shoes spread your weight over too much area. Not enough pressure.'),
  plateOn: n('Click! You pressed with your small feet: more pressure. The lift is coming down.'),
  needLessonDrive: n('Find this zone\'s lesson first. It will tell you which truck can cross the road.'),
  driveGood: n('Broad double wheels spread the load. Low pressure on the tyres, and the truck rolls safely across!'),
  driveBad: s('Bang! Thin tyres, small area, huge pressure. They burst! You lose points, and I get stronger.'),
  road: n('That mud road is too deep to walk. You need a truck.'),
  l2a: c('Lesson: buses and trucks have broad, double wheels. The weight of a heavy truck is spread over a large area, so the pressure on each tyre is reduced, and the tyres do not burst.'),
  l2b: n('This truck had only four thin tyres. Look what happened to them.'),
  g2: c('Gate two. The question is on the door. Walk onto the pad with the right answer.'),

  // zone 3
  z3: n('Zone three, Tower Flats. The key to the next gate is in an office on the top floor. Buy an office in the right tower. The lesson is on an island in soft sand.'),
  needLessonBuy: n('Find this zone\'s lesson first. It will tell you which tower is safe.'),
  buyGood: n('Smart buy! The wide foundation spreads the weight, so the tower stands firm. The key was in your office!'),
  buyBad: s('That tower stands on thin legs. Small area, big pressure, and it sinks into the clay! You lose points, and I get stronger.'),
  l3a: c('Lesson: buildings have a wide foundation. The weight of the building is spread over a large area, which reduces the pressure on the ground beneath it.'),
  l3b: n('Thin legs on soft ground: high pressure, so it sinks and leans. A wide base: low pressure, so it stands.'),
  g3: c('Gate three. A tower weighs 600,000 newtons. The ground can hold 50,000 newtons per square metre. What is the smallest foundation area, in square metres?'),

  // zone 4
  z4: n('Zone four, Rope Gorge. Spike has roped off the lesson button. Only a sharp edge can cut that rope.'),
  knifeGot: n('A knife! But it is blunt. Its edge is wide and rounded. Find the grindstone.'),
  sharpenHow: n('Hold to sharpen. Watch the edge area shrink and the pressure grow. Stop when the pressure reaches 3000 newtons per square centimetre. Too thin, and the edge chips.'),
  sharpBlunt: n('Still too blunt. The pressure is not enough to cut the rope. Sharpen a little more.'),
  sharpChip: s('Too thin! The edge chipped off. Start again, and lose some points!'),
  bluntFail: n('The blunt edge just squashes the rope. Big area, small pressure. It will not cut.'),
  sharpened: n('Perfect edge! Same push, tiny area, huge pressure.'),
  ropeCut: n('Cut! A sharp edge puts the force on a tiny area, so the pressure is huge.'),
  l4a: c('Lesson: knives and other cutting tools have a sharp edge. The sharp edge reduces the surface area, so these tools exert a great pressure with a minimum force. Pins have pointed ends for the same reason.'),
  g4: c('Gate four. The question is on the door. Walk onto the pad with the right answer.'),

  // zone 5
  z5: n('Last zone! The vault. Its lock works in a different unit, dynes. The lesson button is on top of the dune.'),
  l5a: c('Lesson: force can be measured in dynes as well as newtons. One newton is one lakh dynes. Area can be in square centimetres. Then pressure is in dynes per square centimetre.'),
  l5b: c('To find pressure in dynes per square centimetre, divide the force in dynes by the area in square centimetres. A book lying flat touches more area than a book standing on its edge, so it presses less.'),
  g5: c('The vault has three dials. Work out each pressure in dynes per square centimetre.'),
  vault: n('The vault is open! The Pressure Core is right there!'),
  escape: s('My alarm! You opened every gate? Then catch me if you can, agent!'),
  padWrong: s('Wrong pad! My alarm rings. I grow stronger!'),
  padRight: n('Right pad! The gate opens.'),

  wrong: s('Wrong! My alarm rings. I grow stronger!'),
  right: n('The lock clicks open!'),
  hint: n('Here is a hint.'),
  timeBonus: n('Great speed, Agent! Time bonus!'),

  bossA: s('You crossed my desert. Now face my desert darts. Your dial is in dynes this time!'),
  bossB: n('Pressure sends the dart. Each 10 dynes per square centimetre is 1 metre. Force in dynes equals pressure times the tip area. Wrong answers and misses make him stronger.'),
  bossWin1: s('No! My desert, my darts, my Core! All gone!'),
  bossWin2: c('Outstanding, Agent. The Pressure Core is home, and the eighth power cell is lit.'),
  bossLose1: s('Time is up! I vanish into the dunes.'),
  bossLose2: c('Nearly. Pressure times area gives the force. Play again.'),
  bossOver1: s('Every mistake sharpened me again! You cannot touch me now.'),
  bossOver2: c('Retreat, Agent! Back to the valley. Every right answer next time will weaken him.'),
  bonus: n('Hidden bonus unlocked! This one is for real experts.'),
};

export const REACT = {
  correct: [n('Correct!'), n('Sharp thinking!'), c('Exactly right.')],
  second: [n('Second try, still counts!')],
  streak: [n('Three in a row! Double points next!')],
  retry: [n('Not quite. Read the hint and try again.'), s('Wrong! Prick!')],
  near: [n('So close! Check the spelling.')],
  wrong: [s('Wrong! My needles get sharper.'), n('Not this time. Read the answer, it comes back later.')],
  hit: [s('Ow! Desert dart!'), s('Ouch! Not fair!'), n('Direct hit!'), s('Exactly enough dynes? How?')],
  miss: [s('Missed! Too many dynes, or too few?'), n('Missed. Force equals pressure times area.')],
  taunt: [s('Wrong! I grow sharper.'), s('Ha! Every mistake helps me.'), s('Wrong again, Agent.')],
};

export const BOSS = [
  { type: 'mcq', q: 'Why do camels not sink into the sand?', options: ['Large, flat feet spread their weight, so the pressure is less', 'They are very light', 'Sand pushes them up with magnetic force', 'They walk very fast'], correct: 0 },
  { type: 'mcq', q: 'Why do trucks have broad double wheels?', options: ['To spread the weight and reduce the pressure on the tyres', 'To look strong', 'To increase the pressure on the road', 'To go faster'], correct: 0 },
  { type: 'mcq', q: 'Why do buildings have a wide foundation?', options: ['To spread the weight over a large area and reduce the pressure', 'To increase the pressure on the ground', 'To make the building lighter', 'To stop the wind'], correct: 0 },
  { type: 'mcq', q: 'Why do knives have a sharp edge?', options: ['A small area gives a great pressure with little force', 'A sharp edge is lighter', 'It reduces the pressure', 'It increases friction'], correct: 0 },
  { type: 'tf', q: 'True or false: 1 newton equals 1 lakh dynes.', answer: true },
  { type: 'tf', q: 'True or false: pressure is increased by increasing the area in contact.', answer: false },
  { type: 'mcq', q: '80 dynes act on 10 square centimetres. The pressure is...', options: ['8 dynes/cm²', '800 dynes/cm²', '90 dynes/cm²', '0.8 dynes/cm²'], correct: 0 },
  { type: 'mcq', q: 'A book presses more on the table when it...', options: ['Stands on its edge', 'Lies flat', 'Both the same', 'Is upside down'], correct: 0 },
  { type: 'tf', q: 'True or false: pressure can be measured in dynes per square centimetre.', answer: true },
  { type: 'mcq', q: 'Which has a pointed end to increase pressure?', options: ['A pin', 'A camel\'s foot', 'A truck tyre', 'A foundation'], correct: 0 },
];

export const EXTRA = [
  n('Right on!'), n('Too much!'), n('Too little!'), n('Nothing to do here yet.'),
];
