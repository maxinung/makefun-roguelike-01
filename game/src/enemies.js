// The glass fauna of the sunken conservatory. Each kind carries a small move
// list; combat.js picks the next intent from it and telegraphs it honestly,
// so the player can always plan around the number over a foe's head.
//
// Move shapes:
//   { kind: 'attack', dmg, hits }  strike the gardener
//   { kind: 'guard', ward }        shell up
//   { kind: 'frenzy', amount }     grow stronger (+damage on every hit)
//   { kind: 'silt', count }        slip Silt cards into the discard pile
//   { kind: 'drain', dmg }         strike and drink the damage back as HP
//   { kind: 'summon', summon }     call a smaller beast into the fight

const E = (id, name, hp, art, hue, moves, blurb) => ({ id, name, hp, art, hue, moves, blurb });

export const ENEMIES = {
  siltpup: E('siltpup', 'Silt Pup', 20, 'pup', '#8a6f4d', [
    { kind: 'attack', dmg: 5 },
    { kind: 'attack', dmg: 6 },
    { kind: 'guard', ward: 6 },
  ], 'A mud dog that never learned to shake off.'),
  shardback: E('shardback', 'Shardback Crab', 30, 'crab', '#c96f4a', [
    { kind: 'guard', ward: 9 },
    { kind: 'attack', dmg: 7 },
    { kind: 'attack', dmg: 4, hits: 2 },
  ], 'Its shell is broken greenhouse glass, worn proudly.'),
  lanternEel: E('lanternEel', 'Lantern Eel', 25, 'eel', '#e0b34c', [
    { kind: 'attack', dmg: 6 },
    { kind: 'frenzy', amount: 2 },
    { kind: 'attack', dmg: 4, hits: 2 },
  ], 'It lights the flooded aisles, then bites the hand that follows.'),
  kelphound: E('kelphound', 'Kelp Hound', 33, 'hound', '#4d8a5f', [
    { kind: 'attack', dmg: 8 },
    { kind: 'attack', dmg: 6 },
    { kind: 'guard', ward: 7 },
    { kind: 'attack', dmg: 10 },
  ], 'Half dog, half seaweed, entirely territorial.'),
  drownedmoth: E('drownedmoth', 'Drowned Moth', 23, 'moth', '#9a7fc9', [
    { kind: 'silt', count: 1 },
    { kind: 'attack', dmg: 6 },
    { kind: 'attack', dmg: 4, hits: 2 },
  ], 'Its wings shed grey dust that clogs a deck.'),
  urchincantor: E('urchincantor', 'Urchin Cantor', 38, 'urchin', '#5f6fc9', [
    { kind: 'guard', ward: 10 },
    { kind: 'attack', dmg: 9 },
    { kind: 'frenzy', amount: 2 },
    { kind: 'attack', dmg: 6, hits: 2 },
  ], 'It sings the old watering hymns, sharp side out.'),
  brinerevenant: E('brinerevenant', 'Brine Revenant', 44, 'revenant', '#4aa3a2', [
    { kind: 'drain', dmg: 8 },
    { kind: 'attack', dmg: 11 },
    { kind: 'silt', count: 2 },
    { kind: 'guard', ward: 12 },
  ], 'A drowned gardener who still keeps the rows.'),
  cathedraljelly: E('cathedraljelly', 'Cathedral Jelly', 48, 'jelly', '#d98ab5', [
    { kind: 'attack', dmg: 5, hits: 3 },
    { kind: 'guard', ward: 14 },
    { kind: 'frenzy', amount: 3 },
    { kind: 'attack', dmg: 13 },
  ], 'Stained glass that learned to sting.'),
  pruningrevenant: E('pruningrevenant', 'The Pruning Revenant', 79, 'pruner', '#b5443c', [
    { kind: 'attack', dmg: 13 },
    { kind: 'attack', dmg: 7, hits: 2 },
    { kind: 'guard', ward: 14 },
    { kind: 'frenzy', amount: 3 },
    { kind: 'attack', dmg: 17 },
  ], 'Elite. It prunes whatever grows too bold, gardeners included.'),
  glassleviathan: E('glassleviathan', 'Glass Leviathan', 87, 'leviathan', '#3c7ab5', [
    { kind: 'attack', dmg: 15 },
    { kind: 'guard', ward: 16 },
    { kind: 'attack', dmg: 8, hits: 2 },
    { kind: 'drain', dmg: 11 },
  ], 'Elite. A whale made of windowpanes, dreaming of the surface.'),
  heartwarden: E('heartwarden', 'Warden of the Heartbloom', 132, 'warden', '#b52a4e', [
    { kind: 'attack', dmg: 14 },
    { kind: 'summon', summon: 'siltpup' },
    { kind: 'attack', dmg: 8, hits: 2 },
    { kind: 'guard', ward: 18 },
    { kind: 'frenzy', amount: 3 },
    { kind: 'attack', dmg: 18 },
  ], 'It guards the last warm flower under the lake.'),
};

// Which beasts haunt which stretch of the run. Row is the map depth (0..9).
export function encounterFor(rng, row, nodeType) {
  if (nodeType === 'boss') return ['heartwarden'];
  if (nodeType === 'elite') {
    const elite = rng.pick(['pruningrevenant', 'glassleviathan']);
    return row >= 6 && rng.chance(0.5) ? [elite, 'drownedmoth'] : [elite];
  }
  if (row <= 1) return rng.pick([['siltpup'], ['shardback'], ['siltpup', 'siltpup'], ['lanternEel']]);
  if (row <= 3) {
    return rng.pick([
      ['kelphound'], ['shardback', 'drownedmoth'], ['lanternEel', 'lanternEel'],
      ['siltpup', 'kelphound'], ['drownedmoth', 'drownedmoth'],
    ]);
  }
  if (row <= 6) {
    return rng.pick([
      ['urchincantor'], ['brinerevenant'], ['kelphound', 'lanternEel'],
      ['shardback', 'shardback'], ['cathedraljelly'], ['drownedmoth', 'urchincantor'],
    ]);
  }
  return rng.pick([
    ['cathedraljelly', 'drownedmoth'], ['brinerevenant', 'kelphound'],
    ['urchincantor', 'lanternEel'], ['cathedraljelly'], ['brinerevenant', 'brinerevenant'],
  ]);
}
