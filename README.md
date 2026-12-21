# Force Agents

A hands-on 3D game for the ICSE Class 7 chapter **Force and Pressure** (pages 134 to 143), for 12 to 13 year olds.
The player is a new agent at the **Force Academy** with a **Force Gauntlet** (push, pull, impulse, stretch, squeeze).
Each mission is mostly *doing*: activities in a 3D arena that earn points while they teach the idea, then puzzle
questions, then a boss fight against that mission's villain. Each finished mission lights one cell of the Academy's Power Core.

**Characters:** Commander Shakti (female voice) or Commander Bal (male voice), chosen in Settings · Nudge, the gauntlet's computer · the villains.

## Mission plan

| # | Mission | Pages | What the player does (planned) | Villain |
|---|---------|-------|------|---------|
| 1 | **Gauntlet Training** (built) | 134, 142 | Launch a ball at rings with a catapult drag (bigger force, bigger speed), swipe rolling balls into a goal (change of direction), hold a push to stop a runaway boulder before it smashes the trophy (stop motion), stretch a spring to a force in newtons and squeeze a bottle into a zone (change of shape), then 8 jobs against a closing Freeze Field: pick the right move and the effect. Units dyne and newton. | Baron Still |
| 2 | **Invisible Hands** (built) | 135 to 136, 139 | Power a frog's leap to exact lily pads (muscular force); scrub a comb to charge it and lift paper bits (static electricity); sort iron from non-iron on a magnet crane; drop coins in the gravity vault and crack kgf-to-newton codes against the clock (1 kgf = 9.8 N); then 8 timed scanner events: contact or at a distance, and which force. | Madam Magneta |
| 3 | **Grip Wars** (built) | 136 | Keep a swing going against air friction with well-timed pushes; push pucks across ice, wood, carpet and sandpaper with the same force, then calculate the force to stop on target rings; pull a block flat, on its end and on sandpaper with a spring balance (area does not matter, roughness does); then 8 timed oil-slick situations: more friction or less, and the fix. | Countess Slick |
| 4 | Roll, Slide, Stick | 137 | Hold a crate still on a ramp (static), slide skis (sliding), shift a heavy load on rollers (rolling); rank rolling < sliding < static. | Countess Slick |
| 5 | Friction Fixers | 138 | Design tyres with treads and spiked shoes, oil a squeaking machine, fit ball bearings, sprinkle talc on a carrom board, race a streamlined submarine, and watch a meteor burn up from friction heat. Wear and tear and wasted fuel. | The Grinder |
| 6 | Weigh Station | 139 | Calibrate a spring balance (Robert Hooke), weigh a stone in air and in water (upthrust), travel from the Equator to the pole and watch weight change, W = mg, and 98 N = 10 kgf. Huygens and the pendulum clock. | Heavy Hector |
| 7 | Pin Point | 141 | Push pointed and blunt pins through cardboard, calculate P = F/A in N/m² to unlock a vault, and see pressure rise as area shrinks. | Spike |
| 8 | Desert Run | 142 to 143 | Get a camel and a horse across sand, choose tyres for a loaded truck on a soft road, build a wide foundation, sharpen a knife, and solve the pressure sums in dynes/cm² and N/m², including the book standing on its edge and lying flat. | Spike |
| 9 | Grand Showdown | 134 to 143 | Puzzles that join ideas from the whole chapter, every villain at once, a second chance at every question missed earlier, and a printable certificate. | All |

### Where each exercise question is covered

**Exercise 1 (page 140):** Q1 in Mission 1 · Q2 in Mission 2 · Q3 in Mission 3 · Q4 in Mission 4 · Q5, Q6, Q7 (i) talc and (ii) spikes, Q8, Q9 in Mission 5 · Q7 (iii) rollers in Mission 4 · Q10 in Mission 6 · Q11 in Mission 2 · Q12 fill-in-the-blanks: (iv) to (vi) in Mission 2, (i), (ii) and (vii) in Mission 3, the rest in Missions 4 and 5.

**Exercise 2 (page 143):** Q1 in Mission 6 · Q2 in Mission 7 · Q3 in Mission 8 · Q4 (i) to (iii) and (vii) in Mission 2, (iv) in Mission 6, (v) in Mission 3, (vi) in Mission 1, (viii) to (x) in Mission 7 · Q5 and Q6 in Mission 8.

## Mission 1 in this build
- **Briefing (4 short beats):** Baron Still arrives; what a force is and the five gauntlet moves; what a force can do; units (dyne and newton, plus 1 newton = 1,00,000 dynes, beyond the book).
- **Training 1, Launch Lane:** drag back from anywhere and let go. Three rings at different distances, with a "predict first" question.
- **Training 2, Deflect:** balls roll across; time slows inside the glowing ring; swipe to send them into the goal. A dotted line shows the new path.
- **Training 3, The runaway:** hold *Push back* (or the space bar) to stop a boulder in the green zone before it smashes the trophy case. Push too long and it rolls back: the force changed its direction.
- **Training 4, Shape Lab:** drag a spring's handle to a force in newtons (2 cm per newton), then hold *Squeeze* to press a bottle into the green zone without crushing it.
- **Training 5, Freeze Field:** a countdown (120 s in Learn, 90 s in Challenge). Eight jobs from page 134: choose the gauntlet move, then what the force does. Each wrong pick costs 8 seconds.
- **Questions:** 14 (typed, multiple choice, true or false, select all, sort, order), including a detective case, a spot-the-mistake and a predict-first, then 2 Think! questions and a hidden bonus for players who get most right first time.
- **Boss:** see the calculated boss below.
- **Challenge mode** adds a timer on each question, one try at each target, shorter countdowns and a 60-second rush round.

Typed answers accept small spelling slips, but the game always shows the correct spelling and lists the words to practise at the end. Fill-in blanks are read aloud as "blank".

## Missions 2 and 3 in this build
Each follows the same shape as Mission 1: a short briefing with the villain, four hands-on training activities (the last one against a closing countdown), 14 questions, 2 Think! questions, a hidden bonus and the boss. Several activities ask for a calculation first, such as "each newton sends the frog 5 cm, how many newtons to reach the pad at 2.5 m?" or "on ice each newton slides the puck 0.8 m, how many newtons for 8.8 m?".

## The calculated boss (all three missions)
- Each right answer charges one shot. The player then **works out the force** from the rule on screen and sets it on a dial. Too little and the shot falls short; too much and it flies past the villain.
  - Mission 1: "each newton sends the bolt half a metre", and on some shots a quarter of a metre or a whole metre, with the villain 6 to 15 m away.
  - Mission 2: the dial is in **kgf**, so the player has to turn kgf into newtons (1 kgf = 9.8 N) before working out the distance.
  - Mission 3: a sliding puck, and the villain moves between ice, wood and carpet, so the distance for each newton changes with the surface.
- A metre ruler along the lane shows where each shot landed, so a miss teaches the player how far off they were.
- **Villain power:** every wrong answer makes the villain bigger and stronger, and so does every miss. Every hit weakens them. If the power bar fills, the villain is too strong: the player chooses **Abort to the Academy** or **Back to training**, which restarts the mission at training so that right answers there and in the questions bring the villain down again.
- A clock runs the whole fight (3.5 minutes in Learn, 2.5 in Challenge). Five hits win. In Learn mode a Hint button shows the working, at a cost of 20 points.

## Put it online
Run your usual publish script from the folder that holds the zip:
```
python publish_game.py force-agents.zip
```
It creates the repository `force-agents` and turns on GitHub Pages. The game is then at `https://<your-account>.github.io/force-agents/`.

Opening `index.html` by double-clicking does not work, because browsers block this kind of game from local files. Use the GitHub Pages link.

## Saving and voices
- Each player taps their own agent card, so each child keeps separate stars and scores on the same device. Progress is saved in that browser.
- The characters have recorded voices (made with the free Kokoro text-to-speech model) in the `audio` folder. If a clip cannot load, the browser's own voice reads the line, and captions always show every word. If you change a line in a `js/missions/m*-script.js` file or a question, that line is read by the browser voice until it is recorded again with `tools/lines.mjs` and `tools/voices.py`.

## Credits
3D engine: three.js (MIT licence, see `js/lib/THREE-LICENSE.txt`). Music and sound effects are generated in code.
