/* The 2027 strength routine as data: exercise library + guide text, phases,
   and the session templates for each phase. Everything the app shows about
   the programme comes from here, so changing the routine means editing this file.

   Exercise fields:
     unit      'reps' | 'sec' | 'm'
     sided     true when sets are "each side"; sidedVariants makes it depend on the variant
     load      'kg' (always loaded) | 'opt' (optional added load) | null (no load)
     loadVariants  only these variants take a load in kg (e.g. the dumbbell pullover)
     step      kg added per progression step
     group     'lower' | 'calf' | 'upper' | 'trunk' | 'plyo'  (lower + calf get the fatigue-check cut)
     pattern   'push' | 'pull' for the pull-at-least-as-much-as-you-push check
     without   the routine's alternative when there's no band to hand
     holdBtn / switchText   timer wording for timed carries
     extra     the phase an exercise is named for, when the routine doesn't describe it */

const KIT = 'Everything is done at home with dumbbells (ideally adjustable, roughly 8 to 24kg), a resistance band or two, a step or the bottom stair, and a sturdy chair or bench. No pull-up bar is needed. Where an exercise uses a band, there\'s an alternative in case a band isn\'t to hand.';

const EXERCISES = {
  goblet: {
    name: 'Goblet squat', group: 'lower', unit: 'reps', load: 'kg', step: 2,
    why: 'Builds quads, glutes and trunk strength through a full range. The quads absorb load on every landing and every descent.',
    how: ['Hold a dumbbell or kettlebell vertically against your chest, elbows pointing down.',
      'Feet about shoulder-width, toes turned slightly out.',
      'Sit down between your heels, knees tracking over your toes, chest tall, until your thighs are at least parallel to the floor.',
      'Drive up through the whole foot.'],
    mistakes: 'Heels lifting, knees caving inwards, chest dropping forward, cutting depth short.',
    easier: 'Bodyweight squat to a chair.',
    harder: 'Heavier load or a 3-second pause at the bottom. Once your heaviest dumbbell feels easy for 10 reps, the rear-foot-elevated split squat becomes the main way to add load, because a single leg needs much less weight.',
  },
  splitsquat: {
    name: 'Split squat', group: 'lower', unit: 'reps', sided: true, load: 'opt', step: 2,
    variants: ['Split squat', 'Bulgarian'],
    why: 'Single-leg strength and hip stability. Running is a series of single-leg landings, and this exposes and fixes side-to-side differences.',
    how: ['Stand in a long staggered stance, about a stride length apart, back heel raised.',
      'Hold dumbbells at your sides, torso upright.',
      'Lower straight down until the back knee is just above the floor and the front shin is roughly vertical.',
      'Push through the front foot to rise. Finish all reps on one side before switching.'],
    mistakes: 'Stance too short (knee shoots forward and the heel lifts), leaning forward heavily, pushing off the back leg.',
    easier: 'Bodyweight, or holding a support.',
    harder: 'Heavier dumbbells, or raise the back foot on a bench (Bulgarian split squat).',
  },
  slrdl: {
    name: 'Single-leg Romanian deadlift', short: 'Single-leg RDL', group: 'lower', unit: 'reps', sided: true, load: 'kg', step: 2,
    variants: ['Kickstand', 'Single-leg'], defaultVariant: 'Single-leg',
    why: 'Hamstrings and glutes, plus balance and foot and ankle control. It strengthens the hip hinge that drives you uphill and protects the hamstrings at speed.',
    how: ['Stand on one leg with a soft knee, holding a dumbbell in the opposite hand.',
      'Hinge at the hip, pushing the hips back and letting the free leg extend behind you, until your torso is close to parallel with the floor or you feel a strong hamstring stretch.',
      'Keep the back flat and the hips level, not rotating open.',
      'Drive the hips forward to stand tall.'],
    mistakes: 'Rounding the back, bending the standing knee into a squat, the hips twisting open.',
    easier: 'Lightly touch a wall or rest the back toes on the floor (a "kickstand" stance).',
    harder: 'Heavier dumbbell, or one dumbbell in each hand.',
  },
  bridge: {
    name: 'Glute bridge', group: 'lower', unit: 'reps', load: 'opt', step: 2,
    variants: ['Two-leg', 'Single-leg', 'Hip thrust'], sidedVariants: ['Single-leg'],
    why: 'Glute strength for hip extension and pelvic stability, which helps hold form on long and hilly runs.',
    how: ['Lie on your back, knees bent, feet flat and hip-width apart, heels about a foot from your bottom.',
      'Push through your heels to lift your hips until knees, hips and shoulders form a straight line.',
      'Squeeze the glutes and hold for 1 to 2 seconds at the top. Lower slowly.'],
    mistakes: 'Arching the lower back instead of using the glutes, feet too far away (this shifts the work to the hamstrings).',
    easier: 'Fewer reps or a shorter hold.',
    harder: 'Single-leg bridge, a dumbbell across the hips, or shoulders raised on a sofa edge or bench (hip thrust).',
  },
  calfstraight: {
    name: 'Straight-knee calf raise', short: 'Calf raise (straight)', group: 'calf', unit: 'reps', load: 'opt', step: 2,
    variants: ['Two-leg', 'Single-leg'], sidedVariants: ['Single-leg'],
    why: 'Strengthens the gastrocnemius and the Achilles tendon. The calf complex does much of the work of propulsion and absorbs a large share of the load on every stride, so it is one of the most useful areas for a runner to strengthen.',
    how: ['Stand on the edge of a step on the balls of your feet, holding a support for balance.',
      'Keep the knees straight. Lower the heels below the step over 2 to 3 seconds.',
      'Rise as high as you can onto the big toe, pause, and repeat.'],
    mistakes: 'Bouncing, rushing the lowering, rolling onto the outside of the foot.',
    easier: 'Both legs, flat floor.',
    harder: 'Single-leg, then single-leg holding a dumbbell.',
  },
  calfbent: {
    name: 'Bent-knee calf raise', short: 'Calf raise (bent)', group: 'calf', unit: 'reps', load: 'opt', step: 2,
    variants: ['Standing', 'Seated', 'Single-leg'], sidedVariants: ['Single-leg'],
    why: 'With the knee bent, the soleus does most of the work. The soleus is the main muscle for propulsion when running and is often undertrained.',
    how: ['Either sit with a heavy dumbbell resting on your knees, or stand with knees bent at about 30 to 45 degrees.',
      'Keep that knee bend fixed. Lower the heels, then rise onto the balls of the feet.',
      'Same slow tempo as the straight-knee version.'],
    mistakes: 'Straightening the knees as you rise.',
    easier: 'Standing, bodyweight, both legs.',
    harder: 'Single-leg, then heavier load (rest the dumbbells on your knees if seated).',
  },
  sideplank: {
    name: 'Side plank', group: 'trunk', unit: 'sec', sided: true, load: null,
    variants: ['Knees', 'Full', 'Top leg raised'], defaultVariant: 'Full',
    why: 'Lateral trunk and hip stability. It stops the pelvis dropping on each stride and helps with uneven ground.',
    how: ['Lie on your side, elbow under your shoulder, legs straight and stacked.',
      'Lift your hips so your body forms a straight line from head to feet.',
      'Hold, breathing normally.'],
    mistakes: 'Hips sagging or piking, rolling forward.',
    easier: 'Bend the knees and support from the knee.',
    harder: 'Longer holds (up to 45 to 60s), top leg raised, or a slow hip dip and lift.',
  },
  deadbug: {
    name: 'Dead bug', group: 'trunk', unit: 'reps', sided: true, load: 'opt', step: 1,
    variants: ['Legs only', 'Full', 'Slow 4–5s'], defaultVariant: 'Full',
    why: 'Trains the trunk to stop the lower back arching while the arms and legs move, which is what holds posture when you\'re tired, climbing or carrying a pack.',
    how: ['Lie on your back with arms pointing straight up at the ceiling, hips and knees bent at 90 degrees (shins parallel to the floor).',
      'Press your lower back gently into the floor and keep it there throughout.',
      'Breathe out as you slowly lower one arm behind your head and straighten the opposite leg towards the floor, stopping just before your back starts to lift.',
      'Return and switch sides. Each side is one rep.'],
    mistakes: 'The lower back arching off the floor, rushing, holding your breath.',
    easier: 'Move only the legs, or only lower the leg partway.',
    harder: 'Hold a light dumbbell in both hands above your chest while the legs move, or slow each rep to 4 to 5 seconds.',
  },
  pallof: {
    name: 'Pallof press', group: 'trunk', unit: 'reps', sided: true, load: null,
    variants: ['Standing', 'Half-kneeling', 'Bird dog'],
    variantReps: { 'Bird dog': [8, 8] },
    why: 'Trains the trunk to resist twisting. That control matters for transferring force through the body when running fast or on uneven ground, and it balances the rotation from padel.',
    how: ['Anchor a band at chest height (closed in a door hinge, or looped around a heavy piece of furniture). Stand side-on to it, feet hip-width, knees soft.',
      'Hold the band with both hands at the centre of your chest, far enough from the anchor that it pulls you sideways.',
      'Press your hands straight out in front of your chest, hold for 2 seconds without letting your body rotate towards the anchor, then bring them back.',
      'Complete the reps, then turn round and do the other side.'],
    mistakes: 'Twisting towards the anchor, leaning away, shrugging.',
    easier: 'Stand closer to the anchor.',
    harder: 'Step further away, use a stronger band, or do it half-kneeling.',
    without: 'A bird dog: on hands and knees, extend the opposite arm and leg, hold 3 seconds, without the hips rotating. 2 × 8 each side.',
  },
  pushup: {
    name: 'Push-up', group: 'upper', pattern: 'push', unit: 'reps', load: 'opt', step: 2,
    variants: ['Incline', 'Floor', 'Feet raised'], defaultVariant: 'Floor',
    why: 'Chest, shoulders and triceps, plus trunk stability. Balances out all the pulling and needs no kit.',
    how: ['Hands slightly wider than the shoulders, body in a straight line from head to heels, glutes and abs braced.',
      'Lower your chest to just above the floor, elbows at about 45 degrees from your body (not flared straight out).',
      'Push back up to straight arms.'],
    mistakes: 'Hips sagging, head poking forward, elbows flaring wide, partial range.',
    easier: 'Hands raised on a bench or kitchen worktop (the higher, the easier).',
    harder: 'Feet raised, a 3-second lowering, or a weighted vest or backpack.',
  },
  row: {
    name: 'One-arm dumbbell row', short: 'One-arm row', group: 'upper', pattern: 'pull', unit: 'reps', sided: true, load: 'kg', step: 2,
    why: 'Upper back and lats. Counters forward-rounded posture and supports carrying a pack.',
    how: ['One knee and the same-side hand on a bench, or a staggered stance with one hand on a support. Back flat, roughly parallel to the floor.',
      'Hold the dumbbell with the free arm hanging straight.',
      'Pull the elbow back towards your hip, keeping it close to your body, until the dumbbell reaches your lower ribs.',
      'Lower under control to a full stretch.'],
    mistakes: 'Twisting the torso to swing the weight up, shrugging towards the ear, pulling towards the armpit rather than the hip.',
    easier: 'Lighter dumbbell.',
    harder: 'Heavier dumbbell, or a 1-second pause at the top.',
  },
  ohpress: {
    name: 'Half-kneeling single-arm overhead press', short: 'Half-kneeling press', group: 'upper', pattern: 'push', unit: 'reps', sided: true, load: 'kg', step: 2,
    variants: ['Half-kneeling', 'Standing'],
    why: 'Shoulder strength overhead, and the half-kneeling position forces the trunk and hips to resist leaning and twisting. That anti-rotation demand suits padel and running alike.',
    how: ['Kneel on one knee, the other foot flat in front, both knees at 90 degrees. Squeeze the glute of the kneeling leg.',
      'Hold a dumbbell at shoulder height on the same side as the kneeling leg.',
      'Press straight up until the arm is fully extended beside your ear, without leaning away or arching your back.',
      'Lower under control.'],
    mistakes: 'Leaning sideways, arching the lower back, the elbow flaring well out to the side.',
    easier: 'Lighter dumbbell.',
    harder: 'Heavier load, or standing.',
    caution: 'Avoid heavy overhead pressing just before padel or a swim technique session.',
  },
  pulldown: {
    name: 'Band lat pulldown', short: 'Lat pulldown', group: 'upper', pattern: 'pull', unit: 'reps', load: null, step: 2,
    variants: ['Band', 'Single-arm', 'Pullover'], sidedVariants: ['Single-arm'],
    loadVariants: ['Pullover'], variantReps: { 'Pullover': [10, 12] },
    why: 'Trains the lats, the big back muscles that pull the arm down from overhead. This is the home substitute for a pull-up, and it complements the row, which pulls from in front.',
    how: ['Anchor a band high: closed in the top of a door on the hinge side (a door anchor makes this easier and safer), or looped over something sturdy above head height.',
      'Kneel facing the door, far enough back that the band is taut with your arms reaching up and slightly forward.',
      'Pull your elbows down and back towards your ribs, as if putting them in your back pockets, until your hands reach shoulder height.',
      'Pause for a second, then let your arms return slowly to overhead.'],
    mistakes: 'Leaning right back to use body weight, shrugging, letting the band snap back.',
    easier: 'A lighter band, or move closer to the door.',
    harder: 'A stronger band, double the band, or do one arm at a time with a 2-second pause.',
    without: 'A dumbbell pullover: lie with your upper back across a bench or the edge of a sturdy sofa, hips low, holding one dumbbell in both hands above your chest. With a slight bend in the elbows, lower it slowly behind your head until you feel a stretch through the lats and chest, then pull it back over your chest. 3 × 10 to 12.',
  },
  carry: {
    name: 'Suitcase carry', group: 'upper', unit: 'sec', sided: true, load: 'kg', step: 2,
    holdBtn: 'Walk', switchText: 'Swap hands',
    why: 'One heavy weight in one hand forces the trunk to resist leaning sideways while you walk. It trains grip, shoulders and trunk together, and is the closest strength exercise to carrying a race pack over rough ground.',
    how: ['Pick up a heavy dumbbell or kettlebell in one hand, as if lifting a suitcase.',
      'Stand tall, shoulders level, and walk for 30 to 40 seconds at a normal pace without leaning towards or away from the weight. At home, walk laps of a room or hallway, turning slowly.',
      'Swap hands and repeat.'],
    mistakes: 'Leaning, the weighted shoulder dropping, shuffling steps.',
    easier: 'Lighter weight or a shorter time.',
    harder: 'Heavier weight, longer time, or carry it up and down the stairs.',
  },
  extrot: {
    name: 'Band external rotation', short: 'Band ext. rotation', group: 'trunk', unit: 'reps', sided: true, load: null, step: 1,
    variants: ['Band', 'Side-lying'], loadVariants: ['Side-lying'],
    why: 'Strengthens the rotator cuff muscles at the back of the shoulder. It balances the internal rotation from padel strokes and swimming, and is cheap insurance against shoulder niggles.',
    how: ['Anchor a light band at elbow height. Stand side-on to the anchor.',
      'Hold the band in the hand furthest from the anchor, elbow bent at 90 degrees and tucked against your side (a rolled towel under the elbow helps).',
      'Rotate the forearm outwards, away from your body, keeping the elbow pinned. Return slowly.'],
    mistakes: 'The elbow drifting off your side, using a band that\'s too heavy, twisting the torso.',
    easier: 'Lighter band.',
    harder: 'Slower tempo or slightly heavier band. Keep the load light: this is a precision exercise.',
    without: 'Side-lying external rotation: lie on your side with a light dumbbell (1 to 3kg) in the top hand, elbow bent at 90 degrees and pinned to your side, forearm across your stomach. Rotate the forearm up towards the ceiling, then lower slowly.',
  },

  /* ---- 5k speed and ultra phase exercises: named in the routine, not described there ---- */
  pogo: {
    name: 'Pogo hops', group: 'plyo', unit: 'reps', load: null, extra: '5k speed',
    why: 'Springy, stiff ankles: trains the calf and Achilles to store and return energy, which is what makes faster running cheaper.',
    how: ['Stand tall, feet hip-width, knees almost straight.',
      'Bounce off the balls of your feet with quick, low hops.',
      'Spend as little time on the ground as you can and land quietly.'],
    mistakes: 'Sinking into the heels or bending the knees between hops, hopping too high, getting sloppy as you tire.',
    easier: 'Smaller hops, or fewer per set.',
    harder: 'Hop forwards and back or side to side, then single-leg.',
  },
  skipping: {
    name: 'Skipping', group: 'plyo', unit: 'm', load: null, extra: '5k speed',
    why: 'Rhythm, coordination and elastic stiffness in a running-like pattern, at low cost.',
    how: ['Skip forwards with a quick step-hop on each foot.',
      'Drive the knee up and the opposite arm forward, landing on the ball of the foot under your hips.',
      'Stay tall and relaxed for 20m, then walk back.'],
    mistakes: 'Reaching out in front, slapping the foot down, leaning back.',
    easier: 'Smaller, lower skips.',
    harder: 'Power skips for height, or quicker ground contacts.',
  },
  bounds: {
    name: 'Short bounds', group: 'plyo', unit: 'reps', load: null, extra: '5k speed',
    why: 'Single-leg power and stiffness in the running pattern.',
    how: ['From a jog, take exaggerated running strides, pushing off hard and driving the opposite knee forward.',
      'Land on the ball of the foot under your hips and spring straight into the next bound.',
      'Six contacts, then walk back and recover fully.'],
    mistakes: 'Overstriding into a heel landing, the knee or hip collapsing on landing.',
    easier: 'Shorter bounds, or skip instead.',
    harder: 'Longer bounds, or slightly uphill.',
  },
  rfess: {
    name: 'Rear-foot-elevated split squat', short: 'RFE split squat', group: 'lower', unit: 'reps', sided: true, load: 'kg', step: 2, extra: '5k speed',
    why: 'The heavier main lift for the 5k phase. Working one leg at a time is what makes dumbbells heavy enough for low-rep strength work, and high-load strength training is one of the methods linked with better running economy (Llanos-Lagos et al. 2024).',
    how: ['Stand a long stride in front of a chair or bench and rest the top of your back foot on it. Hold your heaviest dumbbells at your sides.',
      'Lower straight down until the back knee is just above the floor, front shin roughly vertical, torso upright or leaning slightly forward.',
      'Drive through the whole front foot to stand. Do all the reps on your weaker side first, then match them on the other.'],
    mistakes: 'Front foot too close (the heel lifts), pushing off the back foot, the front knee caving inwards. Keep 2 to 3 reps in reserve: never grind.',
    easier: 'Lighter dumbbells, or a lower step under the back foot.',
    harder: 'Heavier dumbbells, or a 4th set.',
  },
  stepup: {
    name: 'Step-up', group: 'lower', unit: 'reps', sided: true, load: 'opt', step: 2, extra: '5k speed',
    why: 'Single-leg strength in the climbing pattern, so it carries straight over to hills.',
    how: ['Face a sturdy chair or the second stair, dumbbells at your sides.',
      'Put the whole foot on it and drive through that foot to stand tall, without pushing off the back leg.',
      'Lower back down under control. Finish one side, then switch.'],
    mistakes: 'Pushing off the trailing foot, the knee caving in, leaning far forward.',
    easier: 'The bottom stair, bodyweight.',
    harder: 'Heavier dumbbells, or a higher step.',
  },
  stepdown: {
    name: 'Step-down', group: 'lower', unit: 'reps', sided: true, load: 'opt', step: 2, extra: 'ultra',
    why: 'Slow lowering on one leg builds the quad and tendon resilience that saves your legs on long descents.',
    how: ['Stand on one leg on a box, a sturdy step or the second stair.',
      'Lower the other heel towards the floor over 3 to 4 seconds, bending the standing knee with the hips slightly back.',
      'Touch the heel down lightly, then push back up through the standing leg.'],
    mistakes: 'Dropping through the last part, the knee caving inwards, the hips tilting.',
    easier: 'Lower step, or hold a support.',
    harder: 'Higher step, or hold dumbbells.',
  },
  bandwalk: {
    name: 'Lateral band walk', short: 'Band walk', group: 'lower', unit: 'reps', sided: true, load: null, extra: 'ultra',
    why: 'Glute strength at the side of the hip, for pelvic control on uneven ground and late in long days.',
    how: ['Band around the legs just above the knees, or at the ankles.',
      'Sit into a quarter squat and step sideways, keeping tension on the band.',
      '10 to 15 steps one way, then come back. Count steps each way.'],
    mistakes: 'Standing up tall, letting the knees collapse inwards, rocking side to side.',
    easier: 'Lighter band, placed above the knees.',
    harder: 'Heavier band, placed at the ankles or feet.',
  },
  slbalance: {
    name: 'Single-leg balance', short: 'SL balance', group: 'trunk', unit: 'sec', sided: true, load: null, extra: 'ultra',
    variants: ['Eyes open', 'Eyes closed', 'Cushion'],
    why: 'Foot, ankle and hip control for rough, rocky ground.',
    how: ['Stand on one leg with a soft knee and level hips.', 'Hold, keeping the foot relaxed and the pelvis still.'],
    mistakes: 'The hip dropping, clawing with the toes, a locked knee.',
    easier: 'A fingertip on a wall.',
    harder: 'Eyes closed, standing on a cushion, or reaching the free foot to points around you.',
  },
  farmer: {
    name: 'Farmer carry', group: 'upper', unit: 'sec', load: 'kg', step: 2, extra: 'ultra',
    variants: ['Farmer carry', 'Race pack'], holdBtn: 'Walk',
    why: 'Grip, shoulder and trunk endurance for carrying a loaded pack over 110km.',
    how: ['A heavy dumbbell or kettlebell in each hand, heavier than your suitcase carry, or wear your loaded race pack.',
      'Stand tall, shoulders back and down, and walk for 30 to 40 seconds at a normal pace. At home, walk laps of a room or hallway.',
      'With the race pack, use the stairs or a hill if you can.'],
    mistakes: 'Shrugging, leaning, short shuffling steps.',
    easier: 'Lighter, or shorter.',
    harder: 'Heavier, longer, or on the stairs.',
  },
};

const GROUP_LABEL = { lower: 'Lower body', calf: 'Calves', upper: 'Upper body', trunk: 'Trunk and shoulder', plyo: 'Plyometrics' };

/* ---------- session templates ----------
   A block is a pair (or a single exercise, or the plyo series).
   Item: [exerciseId, sets, lo, hi, opts]  —  lo/hi are reps, seconds or metres */

function it(ex, sets, lo, hi, opts) { return Object.assign({ ex, sets, lo, hi: hi == null ? lo : hi }, opts || {}); }

const BASE_A = [
  { id: 'A', rest: '60–90s', restSec: 75, items: [it('goblet', 3, 8, 10), it('pushup', 3, 6, 12)] },
  { id: 'B', rest: '60s', restSec: 60, items: [it('slrdl', 3, 8), it('row', 3, 8, 10)] },
  { id: 'C', rest: '45s', restSec: 45, items: [it('calfstraight', 3, 10, 15, { note: 'Single-leg once able' }), it('sideplank', 2, 20, 40)] },
  { id: 'D', rest: '30s', restSec: 30, items: [it('deadbug', 2, 6, 8)] },
];

const BASE_B = [
  { id: 'A', rest: '60–90s', restSec: 75, items: [it('splitsquat', 3, 8), it('ohpress', 3, 8)] },
  { id: 'B', rest: '60–90s', restSec: 75, items: [it('bridge', 3, 10, 12, { note: 'Two-leg, progressing to single-leg' }), it('pulldown', 3, 10, 15)] },
  { id: 'C', rest: '45s', restSec: 45, items: [it('calfbent', 3, 12, 15), it('carry', 3, 30, 40)] },
  { id: 'D', rest: '30s', restSec: 30, items: [it('pallof', 2, 8, 10), it('extrot', 2, 12, 15)] },
];

const SPEED_A = [
  { id: 'P', kind: 'plyo', title: 'Plyometrics, while fresh', rest: 'full recovery', restSec: 0,
    items: [it('pogo', 2, 15), it('skipping', 2, 20), it('bounds', 2, 6)] },
  { id: 'A', rest: '60–90s', restSec: 90, items: [it('rfess', 3, 5, 6, { note: 'Heaviest dumbbells. 3 to 4 sets: add a 4th when it feels good' }), it('pushup', 2, 6, 10)] },
  { id: 'B', rest: '60–90s', restSec: 75, items: [it('stepup', 3, 6), it('row', 2, 6, 10)] },
  { id: 'C', rest: '45s', restSec: 45, items: [it('calfstraight', 3, 10, 15), it('sideplank', 2, 20, 40)] },
  { id: 'D', rest: '30s', restSec: 30, items: [it('deadbug', 2, 6, 8)] },
];

const SPEED_B = [
  { id: 'A', rest: '60–90s', restSec: 75, items: [it('splitsquat', 3, 8, 8, { note: 'Same or slightly lower load than in base' }), it('ohpress', 2, 6, 10)] },
  { id: 'B', rest: '60–90s', restSec: 75, items: [it('bridge', 3, 10, 12), it('pulldown', 2, 6, 10)] },
  { id: 'C', rest: '45s', restSec: 45, items: [it('calfbent', 3, 12, 15), it('carry', 2, 30, 40)] },
  { id: 'D', rest: '30s', restSec: 30, items: [it('pallof', 2, 8, 10), it('extrot', 2, 12, 15)] },
];

const ULTRA_A = [
  { id: 'A', rest: '60–90s', restSec: 75, items: [it('stepup', 3, 8, 8, { note: 'Loaded' }), it('pushup', 2, 6, 12)] },
  { id: 'B', rest: '60s', restSec: 60, items: [it('stepdown', 3, 8, 8, { note: 'Lower over 3 to 4 seconds' }), it('row', 2, 8, 10)] },
  { id: 'C', rest: '45s', restSec: 45, items: [it('calfstraight', 3, 10, 15, { variant: 'Single-leg' }), it('sideplank', 2, 45, 60, { note: 'Building towards endurance' })] },
  { id: 'D', rest: '30s', restSec: 30, items: [it('deadbug', 2, 6, 8, { variant: 'Slow 4–5s' }), it('slbalance', 2, 30, 45)] },
];

const ULTRA_B = [
  { id: 'A', rest: '60–90s', restSec: 75, items: [it('stepdown', 3, 8, 8, { note: 'Lower over 3 to 4 seconds' }), it('ohpress', 2, 8)] },
  { id: 'B', rest: '60s', restSec: 60, items: [it('bandwalk', 2, 10, 15, { note: 'Steps each way' }), it('pulldown', 2, 10, 15)] },
  { id: 'C', rest: '45s', restSec: 45, items: [it('calfbent', 3, 12, 15, { variant: 'Single-leg' }), it('farmer', 3, 30, 40, { note: 'Heavier than the suitcase carry, or in your race pack' })] },
  { id: 'D', rest: '30s', restSec: 30, items: [it('pallof', 2, 8, 10), it('extrot', 2, 12, 15)] },
];

const QUICK = [
  { id: 'A', rest: 'little', restSec: 30, items: [it('goblet', 2, 10), it('pushup', 2, 6, 12, { note: '2 reps short of your max' })] },
  { id: 'B', rest: 'little', restSec: 30, items: [it('calfstraight', 2, 12, 12, { variant: 'Single-leg' }), it('row', 2, 10)] },
];

/* Optional 5-minute core top-up for a swim or padel day: one set each.
   Doesn't count towards the weekly target */
const CORE = [
  { id: 'A', rest: null, restSec: 0, items: [it('deadbug', 1, 6, 8), it('sideplank', 1, 20, 40), it('pallof', 1, 8, 10)] },
];
const CORE_ULTRA = [
  { id: 'A', rest: null, restSec: 0, items: [it('deadbug', 1, 6, 8, { variant: 'Slow 4–5s' }), it('sideplank', 1, 45, 60), it('pallof', 1, 8, 10)] },
];

/* Taper session: half the usual sets (rounding up, at least 1), but upper body
   keeps "2 light sets" */
function halved(blocks) {
  return blocks.map(b => Object.assign({}, b, { items: b.items.map(i => Object.assign({}, i, {
    sets: EXERCISES[i.ex].group === 'upper' ? Math.min(i.sets, 2) : Math.max(1, Math.ceil(i.sets / 2)),
  })) }));
}

const SESSION_META = {
  A: { name: 'Session A', when: 'Straight after the quality run' },
  B: { name: 'Session B', when: 'Straight after an easy run' },
  T: { name: 'Taper session', when: 'One session this week, half the usual sets' },
  Q: { name: '15-minute version', when: 'For a squeezed or fallback week. Two rounds of each pair, little rest' },
  C: { name: 'Core top-up', when: 'Optional, on a swim or padel day. One set each. Doesn\'t count towards the weekly target and is the first thing to drop' },
};

/* ---------- phases ---------- */

const RACE_5K = '2027-06-05';

const PHASES = [
  { id: 'base', name: 'Base', from: '2026-12-07', to: '2027-02-28', target: 2, length: '35 to 40 min',
    lower: 'General strength and tendon resilience, 2 to 3 sets of 8 to 12.',
    upper: 'Learn the movements and build steadily, 2 to 3 sets of 6 to 12.',
    sessions: { A: BASE_A, B: BASE_B }, core: CORE },
  { id: 'speed', name: '5k speed', from: '2027-03-01', to: '2027-05-26', target: 2, length: '35 to 40 min',
    lower: 'Session A gets heavier and more explosive: plyometrics while fresh, then a heavier main lift with your heaviest dumbbells (rear-foot-elevated split squat, 3 to 4 sets of 5 to 6) and step-ups. Working one leg at a time is what makes dumbbells heavy enough. Session B stays as in the base phase, at the same or slightly lower load.',
    upper: 'Drop to 2 sets of 6 to 10 in both sessions, same exercises. Hold strength rather than chase it, so the lower-body work gets the energy.',
    sessions: { A: SPEED_A, B: SPEED_B }, core: CORE },
  { id: 'taper5k', name: '5k taper', from: '2027-05-27', to: '2027-06-06', target: 1, length: '20 min',
    lower: 'One session only, half the usual sets. No plyometrics or heavy lifts in the last 4 days.',
    upper: 'One session, 2 light sets.',
    sessions: { T: halved(SPEED_A) }, core: CORE },
  { id: 'ultra', name: 'Ultra', from: '2027-06-07', to: '2027-09-11', target: 2, length: '35 to 40 min',
    lower: 'Durability for long days and descents: step-downs with a slow 3 to 4 second lowering, loaded step-ups, single-leg calf raises, and hip stability (lateral band walks, single-leg balance work).',
    upper: 'Keep 2 sets of the push and pull pairs. Heavier farmer carries or carries wearing your race pack replace the suitcase carry, and the core holds build towards endurance (side planks of 45 to 60s, slower dead bugs). Practise with poles on hikes if you plan to use them.',
    sessions: { A: ULTRA_A, B: ULTRA_B }, core: CORE_ULTRA },
  { id: 'taperUltra', name: 'Ultra taper', from: '2027-09-12', to: '2027-09-25', target: 1, length: '20 min',
    lower: 'One light session a week.', upper: 'One light session a week.',
    sessions: { T: halved(ULTRA_A) }, core: CORE_ULTRA },
  { id: 'post', name: 'After the race', from: '2027-09-26', to: '2027-11-30', target: 2, length: '30 to 35 min',
    lower: 'Return to the base-phase sessions after 1 to 2 easy weeks.', upper: 'Same.',
    sessions: { A: BASE_A, B: BASE_B }, core: CORE },
];

const PHASE_NOTE_POST = 'Volume has usually collapsed between July and December in past years. Two short strength sessions a week are a low-effort way to keep the training habit alive through that stretch, even when running drops.';

const WARMUP = [
  '1 to 2 min easy movement (skipping, marching, stairs)',
  '10 bodyweight squats',
  '5 reverse lunges each side',
  '10 glute bridges',
  '10 band pull-aparts',
  'One light set of the first exercise',
];

const PRIORITY = [
  'The main lower-body exercise and calves',
  'The second lower-body exercise',
  'Upper-body pairs',
  'Trunk and shoulder accessories',
];

/* Core work: one exercise for each direction the trunk has to resist */
const CORE_DIRECTIONS = [
  ['Side bending', 'Stops the pelvis dropping on each stride', 'Side plank, suitcase carry', 'A, B'],
  ['Arching the back', 'Holds posture when tired and on climbs', 'Dead bug', 'A'],
  ['Twisting', 'Controls rotation from arm swing, and from padel strokes', 'Pallof press', 'B'],
];

const SOURCES = [
  ['Blagrove, Howatson and Hayes (2018), Sports Medicine', 'Strength training generally improved running economy, by about 2 to 8% against controls, though not in every study.', 'https://repository.lboro.ac.uk/articles/journal_contribution/Effects_of_strength_training_on_the_physiological_determinants_of_middle-_and_long-distance_running_performance_a_systematic_review/9619553/1'],
  ['Llanos-Lagos et al. (2024), Sports Medicine', 'High-load strength training, plyometrics, and a combination of methods may all improve running economy; submaximal and isometric training alone showed no clear improvement.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11052887'],
  ['Huiberts et al. (2024), Sports Medicine', 'Combining endurance and strength training produced a small interference effect on lower-body strength in men, not in women, with no sex difference for upper-body strength.', 'https://pubmed.ncbi.nlm.nih.gov/37847373/'],
  ['Bohm et al. (2019), Proceedings of the Royal Society B', 'Describes the soleus as the muscle that provides most of the propulsion in running.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6939913/'],
  ['Hamner and Delp (2013), Journal of Biomechanics', 'The soleus provides the greatest upward acceleration of the body at all running speeds tested, and arm swing counterbalances leg rotation, increasingly so at faster speeds.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3979434'],
];

/* Bodyweight progressions, easiest first: when the top of the range is hit on
   every set, the app suggests the next rung ("one step harder") */
const LADDER = {
  pushup: ['Incline', 'Floor', 'Feet raised'],
  bridge: ['Two-leg', 'Single-leg', 'Hip thrust'],
  calfstraight: ['Two-leg', 'Single-leg'],
  sideplank: ['Knees', 'Full', 'Top leg raised'],
  slrdl: ['Kickstand', 'Single-leg'],
  splitsquat: ['Split squat', 'Bulgarian'],
  deadbug: ['Legs only', 'Full', 'Slow 4–5s'],
};
