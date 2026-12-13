// What a won fight pays out, and what the Sap Trader stocks. Sap is the
// run's currency; cards are the real prize, charms the rare one.

import { CARDS, rollRewardCards } from './cards.js';
import { rollCharms } from './charms.js';
import { hasCharm } from './state.js';

export function fightReward(run, nodeType, row) {
  const base = nodeType === 'elite'
    ? run.rng.range(32, 44)
    : run.rng.range(13, 21) + row;
  const sap = Math.round(base * (hasCharm(run, 'sapmagnet') ? 1.4 : 1));
  return {
    sap,
    cards: rollRewardCards(run.rng, 3, nodeType === 'elite'),
    charms: nodeType === 'elite' ? rollCharms(run.rng, run.charms, 2) : [],
    pickedCard: false,
    pickedCharm: nodeType !== 'elite',
  };
}

export const CARD_PRICES = { common: 45, uncommon: 72, rare: 115 };
export const CHARM_PRICE = 130;
export const PRUNE_PRICE = 60;

export function stockShop(run) {
  const cards = rollRewardCards(run.rng, 3, false).map((id) => ({
    id,
    price: CARD_PRICES[CARDS[id].rarity],
    sold: false,
  }));
  const [charm] = rollCharms(run.rng, run.charms, 1);
  return {
    cards,
    charm: charm ? { id: charm, price: CHARM_PRICE, sold: false } : null,
    prunePrice: PRUNE_PRICE,
    pruned: false,
    pruning: false,
  };
}
