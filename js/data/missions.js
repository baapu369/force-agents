// Mission list. "built" missions are playable in this version; the rest come in later builds.
// Each mission has a villain who is defeated in its boss round; their defeat lights a power cell in the Academy core.
export const MISSIONS = [
  { id: 1, title: 'Gauntlet Training', cell: 'Push and Pull', pages: '134, 142', built: true, villain: 'Baron Still',
    blurb: 'What a force is, push, pull, impulse, stretch and squeeze, what a force can do, and the units dyne and newton.' },
  { id: 2, title: 'Invisible Hands', cell: 'Action at a Distance', pages: '135 to 136', built: false, villain: 'Madam Magneta',
    blurb: 'Contact forces and forces at a distance: muscular, gravitational, electrostatic and magnetic force. 1 kgf = 9.8 N.' },
  { id: 3, title: 'Grip Wars', cell: 'Grip', pages: '136', built: false, villain: 'Countess Slick',
    blurb: 'Friction: why a rolling ball and a swing stop, smooth and rough surfaces, and why area does not matter.' },
  { id: 4, title: 'Roll, Slide, Stick', cell: 'Three Frictions', pages: '137', built: false, villain: 'Countess Slick',
    blurb: 'Static, sliding and rolling friction, which is biggest, and why rollers move heavy loads.' },
  { id: 5, title: 'Friction Fixers', cell: 'Friction Control', pages: '138', built: false, villain: 'The Grinder',
    blurb: 'Good and bad friction, wear and tear, treads and spikes, oil, ball bearings and streamlined shapes.' },
  { id: 6, title: 'Weigh Station', cell: 'Measure', pages: '139', built: false, villain: 'Heavy Hector',
    blurb: 'Mass and weight, the spring balance and Robert Hooke, upthrust in water, W = mg and kgf.' },
  { id: 7, title: 'Pin Point', cell: 'Pressure', pages: '141', built: false, villain: 'Spike',
    blurb: 'Pressure is force per unit area. Pointed and blunt pins, P = F/A and the unit N/m².' },
  { id: 8, title: 'Desert Run', cell: 'Spread and Focus', pages: '142 to 143', built: false, villain: 'Spike',
    blurb: 'Camel feet, broad tyres, wide foundations and sharp knives, and pressure sums in dynes/cm² and N/m².' },
  { id: 9, title: 'Grand Showdown', cell: 'Master Agent', pages: '134 to 143', built: false, certificate: true, villain: 'All villains',
    blurb: 'Thinking questions that join the whole chapter, every villain at once, a second chance at missed questions, and a certificate.' },
];
