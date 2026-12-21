// Force Agents — question bank
// -------------------------------------------------------------------------
// Plain data that a parent or teacher can edit. Facts come from the ICSE
// Class 7 chapter "Force and Pressure" (pages 134 to 143); a page number is
// given for each question so it can be checked against the book. A few
// questions go a little beyond the book and say so in their explanation.
//
// Question types:
//   typed  : the child types the answer.
//            answers: words or phrases that count as right (small spelling slips are fine,
//                     and the game still shows the correct spelling)
//            keywords: groups of words that must ALL appear, e.g. [["shape"]]
//            num: a number that must appear (unit optional)
//            clue: the answer used for letter clues
//   mcq    : options (the first one listed is NOT always right; they are shuffled), correct = index
//   tf     : answer true or false
//   multi  : select all that apply; correct = list of indexes
//   order  : items listed in the right order; they are shuffled in the game
//   sort   : bins and items, each item names its bin
// think: true marks a Think! question (200 points). bonus: true is the hidden bonus (300 points).
// rush: true lets a question appear in a Challenge-mode rush round.
// kind: a label shown on puzzle questions (Detective case, Spot the mistake, Predict first).
// exercise: the textbook exercise question it covers.
// -------------------------------------------------------------------------

export const QUESTIONS = {
  1: [
    { id: 'm1q1', type: 'typed', page: 134, exercise: '1 Q1 (i)',
      q: 'Fill in the blank: a force is a push or a ______ which can start or stop the motion of a body.',
      answers: ['pull'], clue: 'pull',
      explain: 'Force is a push or pull which can start or stop the motion of a body, change its direction or speed, and change its shape.' },
    { id: 'm1q2', type: 'typed', page: 134, exercise: '1 Q1 (i)',
      q: 'What is the SI unit of force?',
      answers: ['newton', 'newtons', 'n'], clue: 'newton',
      explain: 'In the SI (MKS) system, force is measured in newtons, written N.' },
    { id: 'm1q3', type: 'typed', page: 134, rush: false,
      q: 'In the CGS system, the unit of force is the ______.',
      answers: ['dyne', 'dynes'], clue: 'dyne',
      explain: 'The CGS unit of force is the dyne. It is tiny: one newton equals 1,00,000 dynes.' },
    { id: 'm1q4', type: 'typed', page: 142, exercise: '2 Q4 (vi)',
      q: 'Exercise 2, Q4 part six: Newton is the unit of ______.',
      answers: ['force'], clue: 'force',
      explain: 'Newton is the SI unit of force.' },
    { id: 'm1q5', type: 'multi', page: 134, exercise: '1 Q1 (ii)',
      q: 'Select ALL the things a force can do to a body.',
      options: ['Start or stop its motion', 'Change its direction of motion', 'Change its speed', 'Change its shape', 'Change its colour', 'Change its mass'],
      correct: [0, 1, 2, 3],
      explain: 'A force can start or stop motion, change the direction or speed of a moving body, and change the shape of a body. It does not change colour or mass.' },
    { id: 'm1q6', type: 'sort', page: 134,
      q: 'Sort each example from page 134 by what the force did.',
      bins: ['Starts motion', 'Stops motion', 'Changes direction', 'Changes shape'],
      items: [
        { t: 'A ball is kicked into motion', bin: 'Starts motion' },
        { t: 'The other player\'s hand catches the thrown ball', bin: 'Stops motion' },
        { t: 'Gravity makes the ball that was thrown up come back down', bin: 'Changes direction' },
        { t: 'A plastic bottle is squeezed', bin: 'Changes shape' },
      ],
      explain: 'Kick: starts motion. Catch: stops motion. Gravity turns the rising ball back towards the ground: changes direction. Squeeze: changes shape.' },
    { id: 'm1q7', type: 'mcq', page: 134, kind: 'Detective case',
      q: 'Detective case! At night a football lay still in the middle of the field. In the morning it was inside the goal net. The caretaker says it moved by itself. Why is the detective sure that is wrong?',
      options: ['A body at rest starts moving only when a force acts on it, so something pushed or kicked it', 'Footballs can roll on their own when it is dark', 'The ball became lighter at night, so it floated away', 'Cold night air always makes balls roll'], correct: 0,
      explain: 'Things do not start moving by themselves. An external agency, a force, must start the motion: a kick, a push, a gust of wind or a dog playing.' },
    { id: 'm1q8', type: 'mcq', page: 134, kind: 'Spot the mistake',
      q: 'Spot the mistake in Aryan\'s notes. Line A: force is a push or a pull. Line B: stretching and squeezing make a body move. Line C: newton is the SI unit of force. Which line is wrong?',
      options: ['Line B', 'Line A', 'Line C', 'None of them'], correct: 0,
      explain: 'Line B is wrong. Push, pull and impulse cause a body to move. Stretching and squeezing change the shape of a body.' },
    { id: 'm1q9', type: 'mcq', page: 134, kind: 'Predict first', rush: true,
      q: 'Predict first: two identical balls are at rest. Ball A gets a gentle tap and ball B gets a strong kick. Which one starts moving faster?',
      options: ['Ball B, because a bigger force gives a bigger change in motion', 'Ball A, because gentle taps last longer', 'Both start at the same speed', 'Neither moves'], correct: 0,
      explain: 'You saw it in the Launch Lane: a bigger force gives the ball a bigger speed, so it goes further.' },
    { id: 'm1q10', type: 'tf', page: 134, rush: true,
      q: 'True or false: a force can change the speed of a moving body.',
      answer: true,
      explain: 'True. A push from behind speeds a body up, and a push against its motion slows it down.' },
    { id: 'm1q11', type: 'tf', page: 134, rush: true,
      q: 'True or false: a man pushing a heavy container into a truck is using a pull.',
      answer: false,
      explain: 'False. He pushes the container, and the push makes the load move forward.' },
    { id: 'm1q12', type: 'mcq', page: 134, rush: true,
      q: 'Two men pull a rope over a pulley and the heavy load rises. Which kind of force are they using?',
      options: ['A pull', 'A push', 'A squeeze', 'A stretch'], correct: 0,
      explain: 'They pull the rope, and the pull lifts the load up.' },
    { id: 'm1q13', type: 'typed', page: 134,
      q: 'A sudden, quick force, like a kick or a hit with a bat, is called an ______.',
      answers: ['impulse', 'impulses'], clue: 'impulse',
      explain: 'Page 134 lists force as a push, pull, impulse, stretch and squeeze. An impulse is a sudden, quick force.' },
    { id: 'm1q14', type: 'order', page: 134,
      q: 'Beyond the book: put these forces in order from the SMALLEST to the LARGEST.',
      items: ['1 dyne', '1,000 dynes', '1 newton', '10 newtons'],
      explain: 'One newton equals 1,00,000 dynes, so 1 dyne and 1,000 dynes are both smaller than 1 newton, and 10 newtons is the largest.' },

    // ---- Think! ----
    { id: 'm1t1', type: 'order', page: 134, think: true,
      q: 'Think! A bowler bowls, the batter hits the ball high, and a fielder catches it. Put the forces on the ball in order.',
      items: ['The bowler\'s hand starts its motion', 'The bat changes its direction', 'Gravity pulls it back down towards the ground', 'The fielder\'s hands stop its motion'],
      explain: 'Start, change of direction by the bat, change of direction by gravity, and finally a stop. One ball, four forces.' },
    { id: 'm1t2', type: 'typed', page: 134, think: true,
      q: 'Think! You press a rubber ball and you stretch a rubber band. Which ONE effect of force do both of these show?',
      keywords: [['shape', 'size']], clue: 'change of shape',
      explain: 'Both show that a force can change the shape (and size) of a body. Squeezing and stretching change shape.' },

    // ---- hidden bonus ----
    { id: 'm1b1', type: 'mcq', page: 134, bonus: true,
      q: 'Bonus, beyond the book: one newton equals 1,00,000 dynes. How many dynes is a force of 3 newtons?',
      options: ['3,00,000 dynes', '30,000 dynes', '3,000 dynes', '30,00,000 dynes'], correct: 0,
      explain: '3 times 1,00,000 is 3,00,000 dynes. A dyne is a very small unit.' },
  ],
};
