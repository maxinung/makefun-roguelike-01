// Deterministic showcase scenes for screenshots (?shot=cover|map|reward|boss).
// Each one builds a real run and plays the actual rules into a representative
// moment — a mid-fight hand with intents overhead, the branching map, a card
// reward, and the Warden — so the screenshots are honest renders of the game.

import { spawnEnemy, startCombat } from './combat.js';
import { gainCharm, makeCardInstance, newRun } from './state.js';

function curatedHand(run, ids) {
  run.combat.hand = ids.map((id) => makeCardInstance(id, id === 'thornlash'));
}

function coverScene(seed) {
  const run = newRun(seed);
  run.hp = 57;
  run.sap = 87;
  gainCharm(run, 'brasslantern');
  gainCharm(run, 'thorncirclet');
  run.deck.push(makeCardInstance('thornlash'), makeCardInstance('kelpwrap'),
    makeCardInstance('pollenpuff'), makeCardInstance('bramblefan'));
  run.position = { row: 3, col: 1 };
  run.map[3][1].visited = true;
  startCombat(run, 'fight', 3);
  run.combat.enemies = [spawnEnemy(run, 'shardback', 3), spawnEnemy(run, 'lanternEel', 3)];
  const [crab, eel] = run.combat.enemies;
  crab.hp = 21; crab.ward = 6; crab.soak = 2;
  crab.intent = { kind: 'attack', dmg: 8 };
  eel.hp = 17; eel.strength = 2;
  eel.intent = { kind: 'attack', dmg: 4, hits: 2 };
  run.combat.ward = 5;
  run.combat.thorns = 2;
  run.combat.energy = 3;
  run.combat.turn = 3;
  run.combat.log = 'The crab shells up. The eel is winding up for two bites.';
  curatedHand(run, ['thornlash', 'kelpwrap', 'pollenpuff', 'bramblefan', 'prune']);
  run.screen = 'combat';
  return run;
}

function mapScene(seed) {
  const run = newRun(seed);
  run.hp = 49;
  run.sap = 112;
  gainCharm(run, 'seedpouch');
  gainCharm(run, 'dewflask');
  run.deck.push(makeCardInstance('tidesurge'), makeCardInstance('shellpolish'),
    makeCardInstance('bloommantle'));
  // Walk a plausible road through the first four rows.
  let col = 1;
  for (let row = 0; row <= 3; row++) {
    const node = run.map[row][Math.min(col, run.map[row].length - 1)];
    node.visited = true;
    run.position = { row, col: node.col };
    col = node.next[0] ?? 0;
  }
  run.screen = 'map';
  return run;
}

function rewardScene(seed) {
  const run = newRun(seed);
  run.hp = 44;
  run.sap = 96;
  gainCharm(run, 'sapmagnet');
  run.position = { row: 5, col: 0 };
  run.map[5][0].visited = true;
  run.reward = {
    sap: 24,
    cards: ['prismrain', 'bloommantle', 'tidesurge'],
    charms: [],
    pickedCard: false,
    pickedCharm: true,
  };
  run.screen = 'reward';
  return run;
}

function bossScene(seed) {
  const run = newRun(seed);
  run.sap = 38;
  gainCharm(run, 'coralheart');
  gainCharm(run, 'brasslantern');
  gainCharm(run, 'pollenlocket');
  gainCharm(run, 'anchorcharm');
  run.hp = 43;
  run.deck.push(makeCardInstance('leviathantooth'), makeCardInstance('verdantaegis'),
    makeCardInstance('bottlednoon'), makeCardInstance('tidesurge'));
  run.position = { row: 9, col: 0 };
  run.map[9][0].visited = true;
  startCombat(run, 'boss', 9);
  const warden = run.combat.enemies[0];
  warden.hp = 94;
  warden.strength = 3;
  warden.soak = 2;
  warden.intent = { kind: 'attack', dmg: 14 };
  const pup = spawnEnemy(run, 'siltpup', 9);
  pup.hp = 13;
  pup.intent = { kind: 'attack', dmg: 7 };
  run.combat.enemies.push(pup);
  run.combat.ward = 10;
  run.combat.bloom = 2;
  run.combat.energy = 3;
  run.combat.turn = 5;
  run.combat.log = 'The Warden raises both arms. That one is going to hurt.';
  curatedHand(run, ['leviathantooth', 'verdantaegis', 'bottlednoon', 'prune', 'barkskin']);
  run.screen = 'combat';
  return run;
}

export function applyShotScene(name, seed) {
  const scenes = { cover: coverScene, map: mapScene, reward: rewardScene, boss: bossScene };
  const build = scenes[name];
  return build ? build(seed) : null;
}
