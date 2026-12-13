// Run state: everything that persists between rooms. Combat keeps its own
// short-lived state in combat.js; this file owns the gardener, the deck,
// the charms, the sap purse and the map position.

import { makeRng } from './rng.js';
import { STARTER_DECK } from './cards.js';
import { generateMap } from './mapgen.js';

let uidCounter = 1;
export function makeCardInstance(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    hp: 80,
    maxHp: 80,
    sap: 40,
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    charms: [],
    map: generateMap(rng),
    position: null, // { row, col } of the last room cleared
    screen: 'title',
    combat: null,
    reward: null,
    shop: null,
    event: null,
    overlay: null, // 'deck' | 'map' | null
    message: '',
    stats: { fightsWon: 0, cardsPlayed: 0, turnsTaken: 0, sapEarned: 0 },
  };
}

export function hasCharm(run, id) {
  return run.charms.includes(id);
}

export function gainCharm(run, id) {
  if (hasCharm(run, id)) return;
  run.charms.push(id);
  if (id === 'coralheart') {
    run.maxHp += 10;
    run.hp = Math.min(run.maxHp, run.hp + 10);
  }
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function currentRow(run) {
  return run.position ? run.position.row : -1;
}
