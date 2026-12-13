// The Tideglass card catalogue. Every card is data: a cost, a kind, a target
// and a list of small effects ("ops") that combat.js interprets. Rules text is
// generated from the ops, so an upgraded card always reads its true numbers.

const C = (id, name, cost, type, rarity, target, icon, ops, extra = {}) => ({
  id, name, cost, type, rarity, target, icon, ops, ...extra,
});

export const CARDS = {
  // ---- the starting deck -------------------------------------------------
  prune: C('prune', 'Pruning Shears', 1, 'attack', 'starter', 'enemy', 'shears',
    [['dmg', 7]]),
  barkskin: C('barkskin', 'Barkskin Wrap', 1, 'skill', 'starter', 'self', 'bark',
    [['ward', 6]]),
  sprout: C('sprout', 'First Sprout', 1, 'skill', 'starter', 'self', 'sprout',
    [['ward', 4], ['draw', 1]]),

  // ---- common ------------------------------------------------------------
  thornlash: C('thornlash', 'Thorn Lash', 1, 'attack', 'common', 'enemy', 'thorn',
    [['dmg', 8]]),
  brinejab: C('brinejab', 'Brine Jab', 0, 'attack', 'common', 'enemy', 'drop',
    [['dmg', 3]]),
  seedscatter: C('seedscatter', 'Seed Scatter', 1, 'attack', 'common', 'all', 'seeds',
    [['dmgAll', 5]]),
  kelpwrap: C('kelpwrap', 'Kelp Wrap', 1, 'skill', 'common', 'self', 'kelp',
    [['ward', 10]]),
  pollenpuff: C('pollenpuff', 'Pollen Puff', 1, 'skill', 'common', 'enemy', 'pollen',
    [['soak', 2]]),
  rootsnare: C('rootsnare', 'Root Snare', 1, 'attack', 'common', 'enemy', 'root',
    [['dmg', 5], ['soak', 1]]),
  dewcups: C('dewcups', 'Dew Cups', 1, 'skill', 'common', 'self', 'cup',
    [['heal', 4]], { exhaust: true }),
  saptap: C('saptap', 'Sap Tap', 1, 'attack', 'common', 'enemy', 'tap',
    [['dmg', 5], ['sap', 4]]),
  shellpolish: C('shellpolish', 'Shell Polish', 1, 'skill', 'common', 'self', 'shell',
    [['ward', 6], ['draw', 1]]),

  // ---- uncommon ----------------------------------------------------------
  bramblefan: C('bramblefan', 'Bramble Fan', 2, 'attack', 'uncommon', 'enemy', 'fan',
    [['dmg', 4, 3]]),
  tidesurge: C('tidesurge', 'Tide Surge', 2, 'attack', 'uncommon', 'all', 'wave',
    [['dmgAll', 9]]),
  glassbees: C('glassbees', 'Glass Bees', 2, 'attack', 'uncommon', 'all', 'bee',
    [['dmgAll', 3, 2]]),
  photosynth: C('photosynth', 'Photosynthesis', 1, 'skill', 'uncommon', 'self', 'sun',
    [['energy', 2]], { exhaust: true }),
  deepdrink: C('deepdrink', 'Deep Drink', 0, 'skill', 'uncommon', 'self', 'flask',
    [['draw', 2]], { exhaust: true }),
  mistveil: C('mistveil', 'Mist Veil', 1, 'skill', 'uncommon', 'self', 'mist',
    [['ward', 11]], { exhaust: true }),
  bloommantle: C('bloommantle', 'Bloom Mantle', 1, 'power', 'uncommon', 'self', 'bloom',
    [['bloom', 2]]),
  thornmail: C('thornmail', 'Thornmail Vine', 1, 'power', 'uncommon', 'self', 'vine',
    [['thorns', 3]]),
  sporecloud: C('sporecloud', 'Spore Cloud', 2, 'skill', 'uncommon', 'all', 'spore',
    [['dmgAll', 4], ['soakAll', 2]]),
  harvesthook: C('harvesthook', 'Harvest Hook', 1, 'attack', 'uncommon', 'enemy', 'hook',
    [['dmg', 8], ['heal', 2]]),
  anchorroot: C('anchorroot', 'Anchor Root', 2, 'skill', 'uncommon', 'self', 'anchor',
    [['ward', 16]]),
  sunbeam: C('sunbeam', 'Sunbeam, Bottled', 2, 'attack', 'uncommon', 'enemy', 'beam',
    [['dmg', 14]]),
  regrowth: C('regrowth', 'Regrowth', 1, 'skill', 'uncommon', 'self', 'leaf',
    [['heal', 7]], { exhaust: true }),

  // ---- rare --------------------------------------------------------------
  heartnova: C('heartnova', 'Heartbloom Nova', 3, 'attack', 'rare', 'all', 'nova',
    [['dmgAll', 16], ['heal', 6]]),
  prismrain: C('prismrain', 'Prism Rain', 2, 'attack', 'rare', 'all', 'prism',
    [['dmgAll', 5, 3]]),
  eternalspring: C('eternalspring', 'Eternal Spring', 2, 'power', 'rare', 'self', 'spring',
    [['energyPerTurn', 1]]),
  leviathantooth: C('leviathantooth', 'Leviathan Tooth', 2, 'attack', 'rare', 'enemy', 'tooth',
    [['dmg', 19], ['soak', 2]]),
  verdantaegis: C('verdantaegis', 'Verdant Aegis', 2, 'skill', 'rare', 'self', 'aegis',
    [['ward', 10], ['thorns', 3], ['draw', 1]]),
  bottlednoon: C('bottlednoon', 'Bottled Noon', 0, 'skill', 'rare', 'self', 'noon',
    [['energy', 2], ['draw', 2]], { exhaust: true }),
  ancientgrove: C('ancientgrove', 'Ancient Grove', 2, 'power', 'rare', 'self', 'grove',
    [['wardPerTurn', 4], ['bloom', 1]]),

  // ---- curses the conservatory slips into your deck ----------------------
  silt: C('silt', 'Silt', null, 'status', 'status', 'none', 'silt', []),
};

export const STARTER_DECK = [
  'prune', 'prune', 'prune', 'prune',
  'barkskin', 'barkskin', 'barkskin', 'barkskin',
  'sprout', 'sprout',
];

export const REWARD_POOL = Object.values(CARDS)
  .filter((card) => ['common', 'uncommon', 'rare'].includes(card.rarity))
  .map((card) => card.id);

// How much each effect grows when a card is upgraded at a rest nook.
const UPGRADE_BONUS = {
  dmg: 3, dmgAll: 2, ward: 3, heal: 3, soak: 1, soakAll: 1,
  bloom: 1, thorns: 1, wardPerTurn: 2, sap: 3, draw: 0, energy: 0, energyPerTurn: 0,
};

export function upgradedOps(def, upgraded) {
  if (!upgraded) return def.ops;
  return def.ops.map(([op, amount, times]) => {
    const bonus = UPGRADE_BONUS[op] ?? 0;
    // A multi-hit card grows by 1 per hit instead of the flat bonus.
    const grown = times && times > 1 ? amount + 1 : amount + bonus;
    return times ? [op, grown, times] : [op, grown];
  });
}

const OP_TEXT = {
  dmg: (n, t) => `Deal ${n} damage${t > 1 ? ` ${t} times` : ''}.`,
  dmgAll: (n, t) => `Deal ${n} damage to ALL foes${t > 1 ? `, ${t} times` : ''}.`,
  ward: (n) => `Gain ${n} Ward.`,
  draw: (n) => `Draw ${n} card${n > 1 ? 's' : ''}.`,
  energy: (n) => `Gain ${n} energy.`,
  heal: (n) => `Heal ${n} HP.`,
  soak: (n) => `Apply ${n} Soak.`,
  soakAll: (n) => `Apply ${n} Soak to ALL foes.`,
  bloom: (n) => `Gain ${n} Bloom.`,
  thorns: (n) => `Gain ${n} Thorns.`,
  sap: (n) => `Gain ${n} sap.`,
  energyPerTurn: (n) => `Gain ${n} extra energy every turn.`,
  wardPerTurn: (n) => `Gain ${n} Ward at the start of every turn.`,
};

export function describeCard(def, upgraded) {
  if (def.id === 'silt') return 'Unplayable. Washes away at end of turn.';
  const lines = upgradedOps(def, upgraded).map(([op, n, t]) => OP_TEXT[op](n, t ?? 1));
  if (def.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}

export function rollRewardCards(rng, count, elite) {
  const picked = [];
  const seen = new Set();
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const rarity = elite
      ? rng.weighted([['common', 30], ['uncommon', 45], ['rare', 25]])
      : rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    seen.add(id);
    picked.push(id);
  }
  return picked;
}
