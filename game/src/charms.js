// Charms: the small brass-and-glass trinkets a run collects. Each is a
// passive rule; combat.js and the reward screens check for them by id.

const H = (id, name, icon, text) => ({ id, name, icon, text });

export const CHARMS = {
  brasslantern: H('brasslantern', 'Brass Lantern', 'lantern',
    'Start each fight with 1 extra energy.'),
  seedpouch: H('seedpouch', 'Seed Pouch', 'pouch',
    'Draw 1 extra card on the first turn of each fight.'),
  coralheart: H('coralheart', 'Coral Heart', 'heart',
    '+10 max HP, and heal 10 when you take it.'),
  thorncirclet: H('thorncirclet', 'Thorn Circlet', 'circlet',
    'Start each fight with 2 Thorns.'),
  dewflask: H('dewflask', 'Dew Flask', 'flask',
    'Heal 3 HP after every fight you win.'),
  sapmagnet: H('sapmagnet', 'Sap Magnet', 'magnet',
    'Earn 40% more sap from fights.'),
  eelskinboots: H('eelskinboots', 'Eelskin Boots', 'boot',
    'Your first attack each fight deals 5 extra damage.'),
  anchorcharm: H('anchorcharm', 'Anchor Charm', 'anchor',
    'Start each fight with 7 Ward.'),
  pollenlocket: H('pollenlocket', 'Pollen Locket', 'locket',
    'Every foe starts each fight with 1 Soak.'),
};

export function rollCharms(rng, owned, count) {
  const pool = Object.keys(CHARMS).filter((id) => !owned.includes(id));
  return rng.shuffle(pool).slice(0, count);
}
