// Strange Blooms: the choice rooms. Each event is a short scene with two or
// three ways through it; applyEventChoice mutates the run and returns the
// outcome line the player reads before walking on.

import { CARDS, rollRewardCards } from './cards.js';
import { CHARMS, rollCharms } from './charms.js';
import { gainCharm, heal, makeCardInstance } from './state.js';

export const EVENTS = [
  {
    id: 'wishingwell',
    title: 'The Wishing Well',
    art: 'spring',
    body: 'A marble well stands dry in a flooded room, which feels like a joke the conservatory is telling. Something glints at the bottom. The rope is frayed, but so are you.',
    choices: [
      { label: 'Climb down for the glint', detail: 'Lose 6 HP. Gain a random charm.' },
      { label: 'Toss in a handful of sap', detail: 'Pay 25 sap. Heal 14 HP.' },
      { label: 'Walk away', detail: 'Nothing happens. The well approves.' },
    ],
  },
  {
    id: 'sleepinggardener',
    title: 'The Sleeping Gardener',
    art: 'leaf',
    body: 'An old gardener sleeps on a bench of roots, shears folded on her chest like a prayer. Her satchel is open. A card peeks out, gilded at the edges.',
    choices: [
      { label: 'Take the gilded card', detail: 'Gain a rare card. Add a Silt to your deck.' },
      { label: 'Wake her gently', detail: 'She upgrades a random card in your deck.' },
      { label: 'Leave her to her dreams', detail: 'Heal 6 HP in the quiet.' },
    ],
  },
  {
    id: 'glassbeehive',
    title: 'The Glass Beehive',
    art: 'bee',
    body: 'Bees made of green bottle-glass hum around a hive of fused panes. Inside, honey the colour of late afternoon. The hum rises when you step closer.',
    choices: [
      { label: 'Reach in for the honey', detail: 'Lose 8 HP. Heal 18 HP.' },
      { label: 'Smoke them calm with pollen', detail: 'Pay 30 sap. Gain 2 random cards.' },
      { label: 'Back away slowly', detail: 'Gain 15 sap from a dropped comb.' },
    ],
  },
  {
    id: 'mirrorpond',
    title: 'The Mirror Pond',
    art: 'mist',
    body: 'The pond is perfectly still and shows you a gardener who is not quite you: same coat, braver eyes. It holds out a card you almost recognise.',
    choices: [
      { label: 'Trade reflections', detail: 'Remove a random starter card. Gain an uncommon card.' },
      { label: 'Drink from the pond', detail: 'Heal 10 HP. Add a Silt to your deck.' },
      { label: 'Break the surface', detail: 'Gain 35 sap. Lose 4 HP to the shards.' },
    ],
  },
];

export function pickEvent(rng) {
  return rng.pick(EVENTS);
}

export function applyEventChoice(run, event, choiceIndex) {
  const rng = run.rng;
  const key = `${event.id}:${choiceIndex}`;
  switch (key) {
    case 'wishingwell:0': {
      run.hp -= 6;
      const [charm] = rollCharms(rng, run.charms, 1);
      if (charm) {
        gainCharm(run, charm);
        return `You climb down bleeding and climb up holding the ${CHARMS[charm].name}.`;
      }
      run.sap += 50;
      return 'No charm, just a purse of 50 sap and scraped knees.';
    }
    case 'wishingwell:1': {
      if (run.sap < 25) return 'Your purse is too light. The well keeps its secret.';
      run.sap -= 25;
      heal(run, 14);
      return 'The sap sinks. Warmth climbs your arms. Heal 14 HP.';
    }
    case 'sleepinggardener:0': {
      const [card] = rollRewardCards(rng, 1, true);
      run.deck.push(makeCardInstance(card));
      run.deck.push(makeCardInstance('silt'));
      return `You take ${CARDS[card].name}. Grey dust settles in your satchel: a Silt joins your deck.`;
    }
    case 'sleepinggardener:1': {
      const candidates = run.deck.filter((card) => !card.upgraded && card.id !== 'silt');
      if (!candidates.length) return 'She opens one eye. "Nothing left to teach you." Heal 6 HP.';
      const card = rng.pick(candidates);
      card.upgraded = true;
      return `She sharpens your ${CARDS[card.id].name} without fully waking. It is upgraded.`;
    }
    case 'sleepinggardener:2':
      heal(run, 6);
      return 'You rest beside the bench a while. Heal 6 HP.';
    case 'glassbeehive:0':
      run.hp -= 8;
      heal(run, 18);
      return 'Stings, then honey like sunlight. Net: you feel wonderful.';
    case 'glassbeehive:1': {
      if (run.sap < 30) return 'Not enough sap for the pollen smoke. The bees keep their honey.';
      run.sap -= 30;
      const cards = rollRewardCards(rng, 2, false);
      for (const card of cards) run.deck.push(makeCardInstance(card));
      return `Calm bees, open hive: ${cards.map((id) => CARDS[id].name).join(' and ')} join your deck.`;
    }
    case 'glassbeehive:2':
      run.sap += 15;
      run.stats.sapEarned += 15;
      return 'A dropped comb, still warm. Gain 15 sap.';
    case 'mirrorpond:0': {
      const starterIdx = run.deck.findIndex((card) => CARDS[card.id].rarity === 'starter');
      if (starterIdx >= 0) run.deck.splice(starterIdx, 1);
      const [card] = rollRewardCards(rng, 1, false);
      run.deck.push(makeCardInstance(card));
      return `The other gardener nods. ${CARDS[card].name} is yours now.`;
    }
    case 'mirrorpond:1':
      heal(run, 10);
      run.deck.push(makeCardInstance('silt'));
      return 'Sweet water, gritty finish. Heal 10 HP; a Silt joins your deck.';
    case 'mirrorpond:2':
      run.sap += 35;
      run.stats.sapEarned += 35;
      run.hp -= 4;
      return 'Shards and sap. Gain 35 sap, lose 4 HP.';
    default:
      return 'The conservatory holds its breath, then lets you pass.';
  }
}
