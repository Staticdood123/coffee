// All of the guide's words live here. Shared steps are written once and
// reused by every recipe, so they can't drift apart.
// Markup: [[KEY]] = a button, {{SETTING}} = something you pick on a dial or read on the panel,
// **bold**, [text](#id) = link, (habit) = "Good habit" tag.
import { fig } from './drawings.mjs';

const PF = 'portafilter (the handle that holds the coffee)';
const HOPPER = 'hopper (the bean container on top)';
const s = (t, x = {}) => ({ t, ...x });
export const PRESSURE = 'Never remove the portafilter while it is brewing. It is under pressure.';

/* Seen on this machine in everyday use. Written once, shown in the recipes and on the tips page. */
const COLD_HALF = 'Cold brew makes about **half** the size shown on the screen. Pick 12 oz and you get about 6 oz.';
const SHOT_SIZE = 'A stronger espresso setting gives you less liquid. A milder one gives you more.';

const SOUR = 'Grind finer (a lower number on the grind dial).';
const BITTER = 'Grind coarser (a higher number on the grind dial).';

/* ---------- shared recipe steps ---------- */

const ready = (basket) => ({
  title: 'Get ready',
  steps: [
    basket === 'luxe'
      ? s('Check the water tank has at least **18 oz** in it.')
      : s('Check the water in the tank is above the **MIN** line.'),
    s(`Check there are whole beans in the ${HOPPER}.`, { warn: 'Need to add beans? Unplug the machine first.' }),
    s({
      double: `Put the **Double** basket in the ${PF}.`,
      luxe: `Put the **Luxe** basket, the biggest one, in the ${PF}.`,
      either: `Put the **Single** or **Double** basket in the ${PF}.`,
    }[basket], basket === 'either' ? { note: 'Single makes 0.8 oz. Double makes 1.5 oz.' } : {}),
  ],
});

const grind = (dial, after = []) => ({
  title: 'Grind',
  steps: [
    s('Set the portafilter level in the grinding cradle (the holder where the ground coffee drops in).'),
    s('**Let go of it.**', { note: 'The machine is weighing it.' }),
    dial, ...after,
    s('Turn the grind dial until {{CURRENT}} matches {{RECOMMENDED}}.', { note: '1 is the finest grind, 25 is the coarsest.' }),
    s('Press [[START GRIND]].', { note: 'It beeps at the start and again at the end. Wait for the end beep.' }),
  ],
});

const TAMP_WHY = 'This is tamping: pressing the coffee flat.';
const tampTwice = {
  title: 'Tamp',
  steps: [
    s('Push the tamp lever down firmly until it stops, then release.', { note: TAMP_WHY }),
    s('Push it down and release **once more**.', { note: 'The bar turns green after two good tamps.' }),
  ],
};
const tampBySize = {
  title: 'Tamp or shake',
  steps: [
    s('Do the one that matches the size you picked on the screen:', {
      either: [
        ['6 to 14 oz', '**Don’t tamp.** Just shake the portafilter gently to level the coffee.'],
        ['16 or 18 oz', `Push the tamp lever down firmly until it stops, release, and **do it again**. ${TAMP_WHY} The bar turns green after two good tamps.`],
      ],
    }),
  ],
};

const lockIn = [
  s('Line up the orange dot on the portafilter with the orange dot on the machine.', { fig: 'dots' }),
  s('Turn the portafilter until it reaches the lock arrow.'),
];
const CUP_NOTE = 'Small cup? Use the flip-down tray to raise it. Tall mug, up to 8 inches? Take out the center drip tray.';
const brew = ({ cup, before = [], good }) => ({
  title: 'Brew',
  steps: [
    ...lockIn, ...before,
    s(cup, { note: CUP_NOTE }),
    s('Press [[START BREW]].', { note: `It beeps when it’s done.${good ? ` A good shot pours slowly and steadily, with a caramel-colored layer (crema) on top. ${SHOT_SIZE}` : ''}`, warn: PRESSURE }),
  ],
});

const DBL = s('Turn the center dial to {{Double espresso}} (1.5 oz).', { note: 'If the size is different, press [[SIZE]] to change it.' });

const milk = ({ title = 'Milk', fill, froth, whisk = true, pour, tip }) => ({
  title,
  steps: [
    whisk ? s('Make sure the whisk is in the milk jug.') : s('Take the whisk out of the milk jug.', { note: 'Steamed Milk is made without it.' }),
    s(fill, { note: tip }),
    s('Dry the bottom of the jug.'),
    s('Set the jug on its platform with the steam wand inside.', { fig: whisk ? 'jug' : 'jugNoWhisk' }),
    s('Press [[MILK TYPE]] to choose {{DAIRY}} or {{PLANT-BASED}}.'),
    s(froth),
    s('Press [[START FROTH]].', { note: 'It beeps when it’s done.' }),
    s('Take the jug off.', { warn: 'The wand and jug can burn.' }),
    s('**Wipe the wand right away** with a damp cloth.', { warn: 'Careful, it’s hot.' }),
    s('Push the wand down with no jug there.', { note: 'It cleans itself with a burst of steam. If the [[PURGE]] light comes on, press [[PURGE]].' }),
    s('Tap and swirl the jug to pop any big bubbles.'),
    s(pour, { note: 'Never froth milk inside the coffee cup.' }),
  ],
});
const RANGE = 'Stay between MIN and MAX. Whole milk froths best. For plant milk, choose a barista-style one.';

/* The same clean-up words feed the recipes and the "After each drink" checklist. */
const C = {
  knock: 'Remove the portafilter carefully and knock out the grounds.',
  rinse: 'Rinse the portafilter and basket.',
  wand: 'Wipe the wand, then push it down to purge (clean itself with steam).',
  jug: 'Hand-wash the milk jug.',
  whisk: 'Rinse the whisk.',
  tray: 'Empty the drip tray if the orange marker is showing.',
};
const cleanup = (m) => [
  C.knock, C.rinse,
  ...(m === true ? [C.jug, C.whisk] : m === 'steam' ? ['If you made milk: hand-wash the milk jug.'] : m === 'opt' ? ['If you made foam: hand-wash the milk jug and rinse the whisk.'] : []),
  C.tray,
];

const RINSE_STEPS = ['Remove the portafilter.', 'Put a cup of 12 oz or more underneath.', 'Press [[START BREW]].', 'Throw the water away. It’s about 8 oz. Careful, it can burn.'];
const COLD_FIRST = 'Making hot drinks too? Make the cold ones first.';
const sized = (names, note) => [
  s(names),
  s('Press [[SIZE]] to choose from 6 to 18 oz.', { note }),
];
const iceStep = s('Fill your cup with ice.', { note: 'The ice goes in **before** you brew.' });

/* ---------- recipes ---------- */

export const recipes = [
  {
    id: 'latte', name: 'Latte', group: 'Hot', line: 'Espresso with silky milk', icon: 'latte',
    basket: 'Double', cup: 'Bigger than 9.5 oz', tamp: 'Yes, twice', makes: 'Makes about 9.5 oz: 1.5 oz of espresso and 8 oz of milk.',
    phases: [ready('double'), grind(DBL), tampTwice, brew({ cup: 'Put your cup under the portafilter.', good: true }),
      milk({ fill: 'Pour 8 oz of milk into the jug, up to the {{LATTE}} line.', tip: RANGE, froth: 'Turn the froth dial to {{Thin}}.', pour: 'Pour the milk over the coffee.' })],
    clean: cleanup(true),
  },
  {
    id: 'cappuccino', name: 'Cappuccino', group: 'Hot', line: 'Espresso with thick foam', icon: 'cappuccino',
    basket: 'Double', cup: 'Room for 1.5 oz of coffee plus foamy milk', tamp: 'Yes, twice',
    phases: [ready('double'), grind(DBL), tampTwice, brew({ cup: 'Put your cup under the portafilter.', good: true }),
      milk({ fill: 'Pour milk into the jug, up to the {{CAPPUCCINO}} line.', tip: RANGE, froth: 'Turn the froth dial to {{Thick}}.', pour: 'Pour the milk over the coffee.' })],
    clean: cleanup(true),
  },
  {
    id: 'espresso', name: 'Espresso', group: 'Hot', line: 'One shot or two', icon: 'espresso',
    basket: 'Single or Double', cup: 'Small: holds 0.8 oz or 1.5 oz', tamp: 'Yes, twice',
    phases: [ready('either'),
      grind(s('Turn the center dial to espresso: {{Single}} (0.8 oz) or {{Double}} (1.5 oz).', { note: 'Match it to the basket you put in. If the size is different, press [[SIZE]] to change it.' })),
      tampTwice, brew({ cup: 'Put your cup under the portafilter.', good: true })],
    clean: cleanup(false),
  },
  {
    id: 'americano', name: 'Americano', group: 'Hot', line: 'Longer espresso, 4.5 oz', icon: 'americano',
    basket: 'Double', cup: 'Bigger than 4.5 oz', tamp: 'Yes, twice',
    phases: [ready('double'),
      grind(s('Turn the center dial to {{Americano}} (4.5 oz).', { note: 'If the size is different, press [[SIZE]] to change it.' })),
      tampTwice, brew({ cup: 'Put your cup under the portafilter.' })],
    clean: cleanup(false),
  },
  {
    id: 'coffee', name: 'Regular coffee', group: 'Hot', line: 'An everyday mug, 6 to 18 oz', icon: 'mug',
    basket: 'Luxe (the biggest)', cup: 'Bigger than the size you pick, 6 to 18 oz', tamp: 'Only for 16 or 18 oz',
    phases: [ready('luxe'), grind(...((a) => [a[0], a.slice(1)])(sized('Turn the center dial to {{CLASSIC}} or {{RICH}}.'))), tampBySize,
      brew({ cup: 'Put your mug under the portafilter.' }),
      milk({ title: 'Steamed milk, if you like', whisk: false, fill: 'Pour milk into the jug.', tip: RANGE, froth: 'Turn the froth dial to {{Steamed Milk}}.', pour: 'Pour the milk over the coffee.' })],
    clean: cleanup('steam'),
  },
  {
    id: 'iced-coffee', name: 'Iced coffee', group: 'Cold', line: 'Brewed over ice, 6 to 18 oz', icon: 'iced',
    basket: 'Luxe (the biggest)', cup: 'Room for a cup full of ice plus 6 to 18 oz', tamp: 'Only for 16 or 18 oz', tip: COLD_FIRST,
    phases: [ready('luxe'), grind(...((a) => [a[0], a.slice(1)])(sized('Turn the center dial to {{OVER ICE}}.'))), tampBySize,
      brew({ before: [iceStep], cup: 'Put the cup of ice under the portafilter.' })],
    clean: cleanup(false),
  },
  {
    id: 'cold-brew', name: 'Cold brew', group: 'Cold', line: 'Makes half the size you pick', icon: 'coldbrew',
    basket: 'Luxe (the biggest)', cup: 'Room for a cup full of ice plus the coffee', tamp: 'Only for 16 or 18 oz', tip: COLD_FIRST,
    phases: [ready('luxe'), grind(...((a) => [a[0], a.slice(1)])(sized('Turn the center dial to {{COLD BREW}}.', COLD_HALF))), tampBySize,
      brew({ before: [iceStep], cup: 'Put the cup of ice under the portafilter.' })],
    clean: cleanup(false),
  },
  {
    id: 'iced-latte', name: 'Iced latte', group: 'Cold', line: 'Espresso over ice and cold milk', icon: 'icedlatte',
    basket: 'Double', cup: 'A small cup to brew in, and a tall glass', tamp: 'Yes, twice', makes: 'This is a home recipe, not one from Ninja.', tip: COLD_FIRST,
    phases: [ready('double'), grind(DBL), tampTwice, brew({ cup: 'Put a small cup under the portafilter.', good: true }),
      { title: 'Put it together', steps: [
        s('Fill a tall glass with ice.'),
        s('Pour in cold milk.', { note: 'Leave room for the 1.5 oz of espresso, and for foam if you want it.' }),
        s('Pour the espresso over the ice and milk.'),
      ] },
      milk({ title: 'Cold foam, if you like', fill: 'Pour milk into the jug.', tip: RANGE, froth: 'Turn the froth dial to {{Cold Foam}} (the snowflake).', pour: 'Pour the foam on top of your drink.' })],
    clean: cleanup('opt'),
  },
  {
    id: 'hot-water', name: 'Hot water for tea', group: 'No coffee', line: '8 oz, at three heat levels', icon: 'tea',
    basket: 'None', cup: 'Bigger than 8 oz', tamp: 'No',
    phases: [
      { title: 'Get ready', steps: [ready('double').steps[0], s('Set your cup in the center of the highest shelf.')] },
      { title: 'Pour', steps: [
        s('Press [[HOT WATER]].'),
        s('Turn the center dial to {{Low}}, {{Medium}} or {{High}}.'),
        s('Press [[START BREW]].', { note: 'It gives 8 oz. To stop early, press [[START BREW]] again.', warn: 'The water can burn.' }),
      ] },
    ],
    clean: [C.tray], noCoffee: true,
  },
];

/* ---------- clean ---------- */

const SCREEN = ['Turn the machine off, unplug it and let it cool.', 'Remove the center screw above where the portafilter goes, with a Phillips screwdriver.', 'Wash the metal screen with soap and water.', 'Put it back.'];

export const groups = [
  { id: 'after', name: 'After each drink', line: 'Takes a minute', fresh: true, items: [
    ['knock', `Remove the ${PF} carefully and knock out the grounds.`], ['rinse', C.rinse],
    ['wand', `**After milk:** ${C.wand[0].toLowerCase()}${C.wand.slice(1)}`, { warn: 'The wand is hot.' }],
    ['jug', `**After milk:** hand-wash the milk jug.`], ['whisk', '**After milk:** rinse the whisk.'],
    ['tray', C.tray]] },
  { id: 'daily', name: 'Daily', line: 'A quick tidy', fresh: true, items: [
    ['tray', 'Empty and rinse the drip tray. (habit)'], ['wipe', 'Wipe the center tray and the outside of the machine. (habit)'],
    ['water', 'Put fresh water in the tank. (habit)'], ['cradle', 'Brush loose grounds out of the grinding cradle (the holder where the ground coffee drops in). (habit)', { warn: 'Unplug the machine first.' }]] },
  { id: 'weekly', name: 'Weekly', line: 'Every 7 days', items: [
    ['group', 'Rinse the group head (the part the portafilter locks into).', { note: 'Run a double espresso with water only and no coffee. Every one to two weeks is fine for this one.', warn: `${PRESSURE} The group head and water can burn.` }],
    ['grinder', 'Clean the grinder.', { note: 'At least weekly if you use it every day. Do it more often with dark, oily or decaf beans.', link: ['#grinder', 'Grinder steps'] }],
    ['tray', 'Wash the drip tray and orange marker with warm soapy water.'],
    ['tank', 'Wash the water tank and dry it fully. (habit)']] },
  { id: 'monthly', name: 'Monthly', line: 'Every 30 days', intro: 'Once a month is a good habit. The jobs themselves come from Ninja.', items: [
    ['wand', 'Clear the tip of the steam wand with the needle hidden in the brush cap, then press [[PURGE]].', { note: 'For a deeper clean, the wrench on the brush removes the tip.', warn: 'The wand can burn. Let it cool first.' }],
    ['hopper', 'Wipe out the hopper (the bean container on top).', { note: 'If you wash it, it must be completely dry before it goes back.', warn: 'Unplug first. Never put water in the hopper while it is on the machine.' }],
    ['chute', 'Remove the cover from the chute (the opening the ground coffee comes out of) and brush the tamper face (the flat part that presses the coffee).', { warn: 'Unplug the machine first.' }],
    ['screen', '**Only if coffee is slow or tastes off:** clean the metal screen.', { list: SCREEN }]] },
  { id: 'light', name: 'When a light comes on', line: 'CLEAN or DESCALE' },
  { id: 'filter', name: 'Every 2 months', line: 'Only if a water filter is fitted', intro: 'Skip this if your water tank has no filter in it.', items: [
    ['soak', 'Soak the new filter for 5 minutes.'], ['rinse', 'Rinse it for 60 seconds.'], ['fit', 'Fit it in the machine.'], ['date', 'Set the date dial 2 months ahead.']] },
];

const STAY = 'Stay nearby. Don’t leave the machine running unattended.';
export const jobs = [
  { id: 'cycle', name: 'Clean cycle', line: 'For the CLEAN light, about 6 minutes', done: 'cycle',
    need: ['1 cleaning tablet', 'The cleaning disc', 'The Double basket'], tip: STAY,
    phases: [
      { title: 'Set it up', steps: [
        s('Empty the drip tray and put it back.'),
        s('Fill the water tank to **MAX**.'),
        s(`Put the **Double** basket in the ${PF}.`),
        s('Put the cleaning disc on the basket, **handle up**.', { fig: 'disc' }),
        s('Put **1** cleaning tablet in the center of the disc.'),
        s('Lock in the portafilter.', { note: 'Line up the orange dots, then turn until it reaches the lock arrow.' }),
      ] },
      { title: 'Run it', steps: [
        s('Press [[CLEAN]], then press the center dial.', { warn: 'Never remove the portafilter while it is running. It is under pressure.' }),
        s('Wait for the beep.', { note: 'Water draining into the tray is normal.' }),
      ] },
      { title: 'Wash up', steps: [
        s('Carefully remove the portafilter and drip tray. Wash them with warm soapy water and rinse well.', { warn: 'They may hold hot water.' }),
      ] },
    ] },
  { id: 'descale', name: 'Descale', line: 'For the DESCALE light, about 90 minutes', done: 'descale',
    intro: 'Descaling clears out the minerals that water leaves behind.',
    need: ['1 packet of Ninja descale powder **or** 16 oz of white vinegar', 'A container to mix in', 'The Double basket', 'The milk jug', 'An empty cup of 18 oz or more'], tip: STAY,
    phases: [
      { title: 'Set it up', steps: [
        s('Remove the water filter if one is fitted. Empty the drip tray and put it back.'),
        s('Fill the tank with **one** of these:', { either: [
          ['Descale powder', 'Mix 1 packet of Ninja descale powder into **37 fl oz** of water in a separate container. Then pour it into the tank.'],
          ['White vinegar', 'Pour **16 oz** of white vinegar into the tank. Then add water up to the **DESCALE** line.'],
        ], warn: 'Use one or the other, never both.' }),
        s(`Put the **Double** basket in the ${PF} and lock it in. **No cleaning disc.**`),
        s('Put the milk jug **on** its platform with the wand inside.', { fig: 'jugEmpty' }),
        s('Put an empty cup of **18 oz or more** under the portafilter.', { note: 'If it doesn’t fit, remove the center tray.' }),
      ] },
      { title: 'Run it', steps: [
        s('Press [[DESCALE]], then press the center dial.', { note: 'The screen counts down.', warn: 'Never remove the portafilter while it is running. It is under pressure.' }),
        s('After the beep, carefully empty and wash the portafilter, tray and jug.', { warn: 'The drained water can burn.' }),
      ] },
      { title: 'Rinse it out', steps: [
        s('Rinse the tank. (habit) Then fill it to **MAX** with fresh water.'),
        s('Put the tray and portafilter back. **Leave the jug off.**'),
        s('With a large cup underneath and **no coffee**, brew a 12 oz {{CLASSIC}}. Throw it away.', { note: 'Turn the center dial to {{CLASSIC}}, press [[SIZE]] to get to 12 oz, then press [[START BREW]].', warn: `${PRESSURE} The water can burn.` }),
        s('With the jug **still off**, press [[PURGE]].'),
        s('If you took out a water filter, put it back in now. (habit)', { note: 'Keep it out until this last step, so no descaler gets into it.' }),
      ] },
    ] },
  { id: 'grinder', name: 'Clean the grinder', line: 'Weekly, with a dry brush',
    need: ['The brush from the side storage'],
    phases: [
      { title: 'Empty it', steps: [
        s(`Empty the ${HOPPER}.`),
        s('Set the grind to **25**. With the portafilter in the cradle, hold [[START GRIND]] for about 10 seconds.'),
        s('Turn the machine off and **unplug it**.', { warn: 'Don’t skip this. It must be unplugged for the next steps.' }),
      ] },
      { title: 'Take it apart', steps: [
        s('Lift the hopper handle, turn it counterclockwise, and remove the hopper.'),
        s('Turn the upper burr (the metal grinding ring) counterclockwise until the orange arrow meets {{ALIGN}}. Lift it out.'),
      ] },
      { title: 'Brush and rebuild', steps: [
        s('Brush that burr, the burr in the machine, and the cradle.', { warn: 'Dry brush only, never water. If water gets in, call Ninja: [1-877-646-5288](tel:+18776465288).' }),
        s('Put everything back. Turn the hopper clockwise to lock it. Set the grind back to {{RECOMMENDED}}.'),
      ] },
    ] },
];

export const wash = [
  ['Dishwasher is fine', ['Whisk', 'Cleaning disc', 'Water tank', 'Bean hopper', 'Drip tray parts']],
  ['Hand-wash only', ['Milk jug', 'Portafilter', 'All baskets', 'Brush', 'Flip-down cup tray']],
  ['Never get these wet', ['Grinder burrs (the metal grinding rings)', 'Machine body', 'Cord', 'Plug']],
];

/* ---------- fix ---------- */

const CALL = '[1-877-646-5288](tel:+18776465288)';
const DESC = '[Descale](#descale)';
export const problems = [
  ['It won’t turn on', ['Check the outlet.', 'Press [[POWER]]. It turns itself off after 20 minutes, so it may just be asleep.']],
  ['No water comes out', ['Fill the tank and seat it firmly again.', 'Let the machine warm up.', 'Use a coarser grind (a higher number).', `${DESC} if the [[DESCALE]] light is on.`]],
  ['Espresso drips out slowly', ['The grind is too fine or the basket is clogged. Match {{CURRENT}} to {{RECOMMENDED}}.', 'Clean the basket.', `${DESC} if it’s due.`]],
  ['Espresso gushes out fast', ['The grind is too coarse or the tamp too light. Match {{CURRENT}} to {{RECOMMENDED}}.', 'Tamp twice, firmly.']],
  ['Little or no crema (the caramel layer on top)', ['Use fresher beans.', 'Tamp more firmly.', 'Clean the basket.']],
  [`It leaks around the ${PF}`, ['Clean the rim of the basket.', 'Line up the orange dots and turn it all the way.', 'Still leaking? The rubber seal may be worn.']],
  ['There’s water under the machine', ['Empty the drip tray.', 'Take the water tank off and seat it again.']],
  ['No coffee grounds come out', [`Check there are beans in the ${HOPPER}.`, `Reseat the hopper and the ${PF}.`, 'Unplug, then brush out the grinding cradle (the holder where the ground coffee drops in).']],
  ['The grinder is jammed', [`Empty the ${HOPPER}.`, 'Set the grind to 25.', 'Hold [[START GRIND]].', 'Unplug, then brush the chute (the opening the ground coffee comes out of).']],
  ['{{ADD BEANS}} stays on with beans in', ['Unplug the machine.', 'Push the beans down.']],
  ['Weak foam or cool milk', ['Check the froth setting. Cold Foam is never hot.', 'Clear the wand tip with the needle in the brush cap. Let the wand cool first.', 'Raise the froth temperature: it’s `h06` in [Settings](#settings).']],
  ['{{TAMP}} keeps flashing', ['Move the tamp lever all the way up.']],
  ['The used coffee (the puck) is wet', ['This is often normal on quad shots.', 'Otherwise, match {{CURRENT}} to {{RECOMMENDED}} and tamp twice.']],
  ['The drink won’t change after grinding', ['Empty the grounds.', 'Turn the machine off and on.', 'Choose your drink again.']],
  ['The screen shows `Er` and a number', [`Call Ninja: ${CALL}.`]],
];

export const messages = [
  ['ADD BEANS', 'The hopper needs beans. Unplug the machine, then add whole beans.'],
  ['INSTALL PORTAFILTER', 'The portafilter (the coffee handle) isn’t in place. Seat it in the grinding cradle to grind, or lock it in to brew.'],
  ['INSTALL HOPPER', 'The bean hopper isn’t locked on. Turn it clockwise to lock.'],
  ['ADD WATER', 'The tank is low. Fill it and seat it firmly.'],
  ['INSTALL JUG', 'The milk jug is missing. Set it on its platform with the wand inside.'],
  ['RINSE', 'It wants a quick rinse with water. Here’s how:', RINSE_STEPS],
  ['PURGE', 'The steam wand needs clearing. With the jug off, press [[PURGE]].'],
  ['DESCALE', 'Time to clear out mineral build-up. [Descale steps](#descale), about 90 minutes.'],
  ['CLEAN', 'Time for a tablet clean. [Clean cycle steps](#cycle), about 6 minutes.'],
];
export { RINSE_STEPS };

/* ---------- learn ---------- */

export const daily = [
  ['Before you brew', [
    'Check the water. Stay above the MIN line, or have at least 18 oz in the tank for the Luxe basket.',
    'Check the beans. Unplug the machine before you add more.',
    'Pick the basket. Use the Double for espresso drinks, iced lattes too. Use the Luxe for regular coffee, iced coffee and cold brew.',
    'Making hot and cold drinks? Make the cold ones first.',
  ]],
  ['How much you’ll get', [
    COLD_HALF, SHOT_SIZE,
    'Other brew sizes can vary by about 10%, so leave a little room in the cup.',
  ]],
  ['For a better cup', [
    'Let go of the portafilter (the handle that holds the coffee) while it sits in the grinding cradle. The machine is weighing it.',
    'Start with {{CURRENT}} matched to {{RECOMMENDED}} on the grind dial.',
    'Tamp (press the coffee flat) twice for all espresso, and for 16 or 18 oz coffee. For 6 to 14 oz, just shake it level.',
    'New bag of a different bean? Brew one double shot and throw it away. Keep the second one.',
    `**Espresso tastes sour?** ${SOUR}`,
    `**Espresso tastes bitter?** ${BITTER}`,
    'More ways to [fix the taste](#taste).',
  ]],
  ['For a lighter, golden crema', [
    'Crema is the foam on top of espresso. If it’s dark brown or looks burnt, the water was too hot or took too long to get through the coffee.',
    '**Grind a little coarser.** Turn the grind dial 1 to 2 numbers higher than {{RECOMMENDED}}. The coffee pours a bit faster and the crema stays lighter.',
    '**Lower the brew temperature.** Hold [[TEMP/STRENGTH]] for 3 seconds to switch to temperature, then pick a lower level. This helps most with medium-dark and dark roasts.',
    '**Check the strength.** Set it to 2 or 3 dots. 1 dot is the mildest and pushes more water through, which can darken the crema.',
    '**Use medium-roast beans.** Freshly roasted medium or medium-dark beans give a lighter, hazelnut-colored crema. Very dark or oily beans make it darker and thinner.',
  ]],
  ['Save a little time', [
    'You can line up the milk froth while the coffee is brewing. It starts when the coffee is done.',
    'Cold foam can run while the coffee brews.',
    'Machine gone dark? It turns itself off after 20 minutes. Press [[POWER]].',
  ]],
  ['When you’re done', [
    'Wipe the steam wand right after milk, then push it down so it cleans itself. Careful, it’s hot.',
    'Knock out the grounds and rinse the portafilter and basket.',
    'Tick things off in [After each drink](#after) and [Daily](#daily).',
  ]],
];

export const setup = [
  { title: 'Unpack', steps: [
    s('Remove all the packaging and tape.'),
    s('Hand-wash the parts and dry them fully.', { note: 'A little water or coffee dust in a new machine is normal. It comes from factory testing.' }),
  ] },
  { title: 'Test your water', steps: [
    s('Dip the water test strip for 5 to 10 seconds.'),
    s('Shake it lightly and wait 1 minute.'),
    s('Count the purple squares, from 0 to 5.'),
    s('Plug in the machine.', { note: 'The left panel shows `hd 5`.' }),
    s('Turn the center dial to match your number of purple squares, then press the dial.'),
  ] },
  { title: 'Add water and beans', steps: [
    s('Fill the tank with cool water to **MAX**.'),
    s('Unplug the machine.'),
    s(`Fill the ${HOPPER} with whole beans only.`),
    s('Plug it back in.'),
  ] },
  { title: 'Flush it once, with no coffee', steps: [
    s(`Put the **Double** basket in the ${PF} and lock it in.`, { fig: 'dots', note: 'Line up the orange dots, then turn until it reaches the lock arrow.' }),
    s('Turn the center dial to {{CLASSIC}}.'),
    s('Press [[SIZE]] to get to 12 oz.'),
    s('Put a cup of **14 oz or more** underneath.'),
    s('Press [[START BREW]].', { warn: PRESSURE }),
    s('Throw the water away.', { warn: 'The water can burn.' }),
  ] },
  { title: 'Get the espresso right', steps: [
    s('Brew one double shot and throw it away.', { note: 'Follow the [Espresso recipe](#espresso) with the Double basket.' }),
    s('Brew a second one. This one is for you.', { note: 'The recommended grind may change over the first 2 to 3 brews. That’s normal.' }),
    s('Do the same two shots with every new type of bean.'),
  ] },
];

export const baskets = [
  ['single', 'Single', 'One small espresso.', '9 g of coffee'],
  ['double', 'Double', 'Most espresso drinks, lattes and cappuccinos. Also the clean cycle and descale. This one comes installed.', '18 g of coffee'],
  ['luxe', 'Luxe', 'The biggest. Regular coffee, over ice, cold brew and quad shots (four at once).', '40 g of coffee for a quad'],
];

export const buttons = [
  ['[[POWER]]', 'Turns it on and off. It also turns itself off after 20 minutes.'],
  ['[[START GRIND]]', 'Grinds the coffee. It beeps at the start and end.'],
  ['[[SIZE]]', 'Changes the drink size. Hold it for 3 seconds to open [Settings](#settings).'],
  ['[[TEMP/STRENGTH]]', 'Changes how hot or how strong. Hold it for 3 seconds to switch between the two.'],
  ['Center dial [[START BREW]]', 'Turn it to choose a drink. Press it to start brewing.'],
  ['Grind dial', 'Sets how fine the grind is. 1 is the finest, 25 the coarsest.'],
  ['[[HOT WATER]]', 'Hot water for tea.'],
  ['[[MILK TYPE]]', 'Switches between {{DAIRY}} and {{PLANT-BASED}}.'],
  ['Froth dial [[START FROTH]]', 'Turn it to choose the foam. Press it to start.'],
  ['[[PURGE]]', 'Clears the steam wand.'],
  ['[[CLEAN]]', 'Starts the [clean cycle](#cycle).'],
  ['[[DESCALE]]', 'Starts the [descale](#descale).'],
];
export const goodToKnow = [
  'The machine senses which basket is in and only offers drinks that fit it.',
  'It does one thing at a time. It can’t grind and brew, brew and froth, or grind and froth together.',
  'You can line up the froth while coffee is brewing. It waits its turn. Cold foam can run while it brews.',
  'Brew sizes can vary by about 10%, so leave a little room in the cup.', COLD_HALF, SHOT_SIZE,
  'The side storage holds the baskets, cleaning disc and brush.',
  'The water tank holds 70 oz.',
];

export const froths = [
  ['Steamed Milk', 'Adding to regular coffee. Take the whisk out.'],
  ['Thin', 'Latte.'], ['Thick', 'Cappuccino.'], ['Extra-Thick', 'Small, extra-foamy drinks.'],
  ['Cold Foam', 'Iced drinks. It’s the snowflake, and it’s never heated.'],
];
export const milks = ['Whole milk froths best.', 'Choose barista-style plant milk.', 'Coconut milk heats up but doesn’t froth well.'];
export const milkSteps = [milk({ title: 'Froth milk, step by step', fill: 'Fill the jug to the line for your drink: {{LATTE}} or {{CAPPUCCINO}}.', tip: 'Stay between MIN and MAX.', froth: 'Turn the froth dial to the foam you want.', pour: 'Pour the milk over the coffee.' })];

export const taste = [
  ['Espresso too sour?', `${SOUR} You can also raise the temperature.`],
  ['Espresso too bitter?', `${BITTER} You can also lower the temperature.`],
  ['Other coffee', 'Too sour? Raise the temperature. Too bitter? Lower it.'],
  ['Dark roast', 'Suits low or medium temperature.'], ['Light roast', 'Suits medium or high temperature.'],
];
export const tasteSteps = [{ title: 'Change temperature or strength', steps: [
  s('Hold [[TEMP/STRENGTH]] for 3 seconds to switch between temperature and strength.'),
  s('Pick the level you want.', { note: 'Temperature can’t be changed on cold drinks.' }),
] }];
export const strengths = [
  ['4:1', 'Milder, with more liquid.'], ['2.5:1', 'The default.'], ['2:1', 'Stronger, with less liquid.'],
];

export const beans = [
  ['Do', ['Use whole beans only.', 'Use them within 20 days of the roast date for the best taste.', 'Unplug the machine before adding beans.']],
  ['Don’t', ['Never use pre-ground, frozen or flavored beans.', 'Don’t store beans in the fridge or freezer.']],
];

export const settingsSteps = [{ title: 'Open the settings menu', steps: [
  s('Hold [[SIZE]] for 3 seconds.'), s('Turn the center dial to scroll.'), s('Press [[START BREW]] to select.'), s('Press [[SIZE]] to exit.'),
] }];
export const settings = [
  ['h01', 'Beeps'], ['h02', 'Eco mode'], ['h03', 'Show the recommended grind'], ['h04', 'Reset Barista Assist'],
  ['h05', 'Factory reset', 'This erases all your settings.'], ['h06', 'Froth temperature'], ['h07', 'Water hardness'],
];

export const safety = [
  ['Burns and pressure', ['Never remove the portafilter during a brew. It is under pressure.', 'The steam wand, milk jug, group head (the part the portafilter locks into) and drained water can burn.']],
  ['Power and water', ['Unplug before adding beans or cleaning the grinder.', `Never put water in the hopper or grinder while it is on the machine. If water gets in, call Ninja: ${CALL}.`, 'Never put the machine, cord or plug in water.', 'Never run it without water or without the drip tray.']],
  ['Where it sits', ['Don’t use it under a wall cabinet.', 'Don’t use an extension cord.', 'Don’t leave it running unattended.', 'Keep children away.']],
];
