// Turn-based card combat: energy, hand, piles, Ward, Soak, Bloom, Thorns,
// telegraphed enemy intents and the enemy phase. This file owns the rules;
// it reports what happened through an `emit` callback so render.js and fx.js
// can show it without the rules depending on the DOM.

import { CARDS, upgradedOps } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';
import { hasCharm, heal, makeCardInstance } from './state.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function spawnEnemy(run, kindId, row) {
  const def = ENEMIES[kindId];
  const hpBonus = kindId === 'heartwarden' ? 0 : row * 2;
  const enemy = {
    kind: kindId,
    name: def.name,
    blurb: def.blurb,
    art: def.art,
    hue: def.hue,
    hp: def.hp + hpBonus,
    maxHp: def.hp + hpBonus,
    ward: 0,
    soak: hasCharm(run, 'pollenlocket') ? 1 : 0,
    strength: 0,
    dmgBonus: kindId === 'heartwarden' ? 0 : Math.floor(row / 4),
    moveIndex: run.rng.range(0, def.moves.length - 1),
    intent: null,
    alive: true,
  };
  enemy.intent = planIntent(run, enemy, 0);
  return enemy;
}

export function planIntent(run, enemy, livingCount) {
  const def = ENEMIES[enemy.kind];
  for (let tries = 0; tries < def.moves.length; tries++) {
    const move = def.moves[enemy.moveIndex % def.moves.length];
    enemy.moveIndex++;
    if (move.kind === 'summon' && livingCount >= 3) continue;
    if (move.kind === 'guard' && enemy.ward >= 14) continue;
    return { ...move };
  }
  return { kind: 'attack', dmg: 6 };
}

export function intentDamage(enemy) {
  const move = enemy.intent;
  if (!move || (move.kind !== 'attack' && move.kind !== 'drain')) return 0;
  return (move.dmg + enemy.strength + enemy.dmgBonus) * (move.hits ?? 1);
}

export function startCombat(run, nodeType, row) {
  const kinds = encounterFor(run.rng, row, nodeType);
  const combat = {
    nodeType,
    row,
    enemies: kinds.map((kind) => spawnEnemy(run, kind, row)),
    drawPile: run.rng.shuffle(run.deck.map((card) => ({ ...card }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    ward: hasCharm(run, 'anchorcharm') ? 7 : 0,
    bloom: 0,
    thorns: hasCharm(run, 'thorncirclet') ? 2 : 0,
    energyPerTurn: 0,
    wardPerTurn: 0,
    turn: 1,
    selectedUid: null,
    targetIndex: 0,
    busy: false,
    over: false,
    firstAttackSpent: false,
    log: nodeType === 'boss'
      ? 'The Warden turns its lantern eyes on you.'
      : 'Glass fauna stir in the flooded aisle.',
  };
  run.combat = combat;
  const openingEnergy = hasCharm(run, 'brasslantern') ? 1 : 0;
  combat.energy += openingEnergy;
  drawCards(run, 5 + (hasCharm(run, 'seedpouch') ? 1 : 0));
  return combat;
}

export function drawCards(run, count) {
  const combat = run.combat;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function livingEnemies(combat) {
  return combat.enemies.filter((enemy) => enemy.alive);
}

export function canPlay(run, cardInst) {
  const def = CARDS[cardInst.id];
  if (def.cost === null) return false;
  return run.combat.energy >= def.cost && !run.combat.busy && !run.combat.over;
}

// One hit on one enemy. Returns the HP damage that got through Ward.
function hitEnemy(run, enemy, rawAmount, emit) {
  const combat = run.combat;
  let amount = rawAmount + combat.bloom + (enemy.soak > 0 ? 2 : 0);
  if (!combat.firstAttackSpent && hasCharm(run, 'eelskinboots')) {
    amount += 5;
    combat.firstAttackSpent = true;
  }
  const blocked = Math.min(enemy.ward, amount);
  enemy.ward -= blocked;
  const through = amount - blocked;
  enemy.hp -= through;
  const index = combat.enemies.indexOf(enemy);
  emit({ type: 'enemyHit', index, amount: through, blocked });
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.alive = false;
    enemy.hp = 0;
    emit({ type: 'enemyDown', index });
  }
  return through;
}

export async function playCard(run, cardInst, targetIndex, emit) {
  const combat = run.combat;
  const def = CARDS[cardInst.id];
  if (!canPlay(run, cardInst)) return false;
  combat.busy = true;
  combat.energy -= def.cost;
  combat.hand = combat.hand.filter((card) => card.uid !== cardInst.uid);
  combat.selectedUid = null;
  run.stats.cardsPlayed++;
  const target = combat.enemies[targetIndex]?.alive
    ? combat.enemies[targetIndex]
    : livingEnemies(combat)[0];
  emit({ type: 'cardPlayed', name: def.name });
  combat.log = `You play ${def.name}.`;
  emit({ type: 'render' });

  for (const [op, amount, times] of upgradedOps(def, cardInst.upgraded)) {
    const hits = times ?? 1;
    for (let h = 0; h < hits; h++) {
      if (op === 'dmg' && target?.alive) hitEnemy(run, target, amount, emit);
      else if (op === 'dmgAll') {
        for (const enemy of livingEnemies(combat)) hitEnemy(run, enemy, amount, emit);
      } else if (op === 'ward') { combat.ward += amount; emit({ type: 'ward', amount }); }
      else if (op === 'draw') drawCards(run, amount);
      else if (op === 'energy') combat.energy += amount;
      else if (op === 'heal') { heal(run, amount); emit({ type: 'heal', amount }); }
      else if (op === 'soak' && target?.alive) target.soak += amount;
      else if (op === 'soakAll') for (const enemy of livingEnemies(combat)) enemy.soak += amount;
      else if (op === 'bloom') combat.bloom += amount;
      else if (op === 'thorns') combat.thorns += amount;
      else if (op === 'sap') { run.sap += amount; run.stats.sapEarned += amount; }
      else if (op === 'energyPerTurn') combat.energyPerTurn += amount;
      else if (op === 'wardPerTurn') combat.wardPerTurn += amount;
      emit({ type: 'render' });
      if (op === 'dmg' || op === 'dmgAll') await sleep(190);
    }
  }

  if (def.type === 'power' || def.exhaust) combat.exhaustPile.push(cardInst);
  else combat.discardPile.push(cardInst);
  combat.busy = false;
  emit({ type: 'render' });
  return livingEnemies(combat).length === 0;
}

// One enemy strike against the gardener, through Ward, answered by Thorns.
function strikePlayer(run, enemy, rawAmount, emit) {
  const combat = run.combat;
  const blocked = Math.min(combat.ward, rawAmount);
  combat.ward -= blocked;
  const through = rawAmount - blocked;
  run.hp -= through;
  emit({ type: 'playerHit', amount: through, blocked, from: combat.enemies.indexOf(enemy) });
  if (combat.thorns > 0 && enemy.alive) {
    enemy.hp -= combat.thorns;
    emit({ type: 'thorns', index: combat.enemies.indexOf(enemy), amount: combat.thorns });
    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.hp = 0;
      emit({ type: 'enemyDown', index: combat.enemies.indexOf(enemy) });
    }
  }
  return through;
}

export async function endTurn(run, emit) {
  const combat = run.combat;
  if (combat.busy || combat.over) return 'busy';
  combat.busy = true;
  combat.selectedUid = null;
  run.stats.turnsTaken++;

  // The hand goes to discard; Silt washes away for good.
  for (const card of combat.hand) {
    if (card.id === 'silt') combat.exhaustPile.push(card);
    else combat.discardPile.push(card);
  }
  combat.hand = [];
  emit({ type: 'render' });
  await sleep(260);

  for (const enemy of combat.enemies) {
    if (!enemy.alive || run.hp <= 0) continue;
    enemy.ward = 0; // last turn's shell sloughs off before it acts
    const move = enemy.intent;
    emit({ type: 'enemyActs', index: combat.enemies.indexOf(enemy) });
    if (move.kind === 'attack' || move.kind === 'drain') {
      const hits = move.hits ?? 1;
      let dealt = 0;
      for (let h = 0; h < hits && enemy.alive && run.hp > 0; h++) {
        dealt += strikePlayer(run, enemy, move.dmg + enemy.strength + enemy.dmgBonus, emit);
        emit({ type: 'render' });
        await sleep(300);
      }
      if (move.kind === 'drain' && enemy.alive && dealt > 0) {
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + dealt);
        combat.log = `${enemy.name} drinks ${dealt} HP back.`;
      } else {
        combat.log = `${enemy.name} strikes for ${dealt}.`;
      }
    } else if (move.kind === 'guard') {
      enemy.ward += move.ward;
      combat.log = `${enemy.name} shells up (+${move.ward} Ward).`;
    } else if (move.kind === 'frenzy') {
      enemy.strength += move.amount;
      combat.log = `${enemy.name} grows frenzied (+${move.amount} damage).`;
    } else if (move.kind === 'silt') {
      for (let i = 0; i < move.count; i++) combat.discardPile.push(makeCardInstance('silt'));
      combat.log = `${enemy.name} sheds Silt into your deck.`;
    } else if (move.kind === 'summon') {
      const pup = spawnEnemy(run, move.summon, combat.row);
      pup.hp = Math.min(pup.hp, 26);
      pup.maxHp = pup.hp;
      combat.enemies.push(pup);
      combat.log = `${enemy.name} calls a ${pup.name} to its side.`;
    }
    if (enemy.soak > 0) enemy.soak--;
    emit({ type: 'render' });
    await sleep(340);
  }

  if (run.hp <= 0) {
    combat.over = true;
    combat.busy = false;
    return 'defeat';
  }
  if (!livingEnemies(combat).length) {
    combat.over = true;
    combat.busy = false;
    return 'victory';
  }

  // A fresh turn: Ward falls away, energy refills, five new cards.
  combat.turn++;
  combat.ward = combat.wardPerTurn;
  combat.energy = combat.maxEnergy + combat.energyPerTurn;
  for (const enemy of livingEnemies(combat)) {
    enemy.intent = planIntent(run, enemy, livingEnemies(combat).length);
  }
  drawCards(run, 5);
  combat.log = `Turn ${combat.turn}. The water is listening.`;
  combat.busy = false;
  emit({ type: 'newTurn' });
  emit({ type: 'render' });
  return 'continue';
}

export function incomingDamage(run) {
  return livingEnemies(run.combat).reduce((sum, enemy) => sum + intentDamage(enemy), 0);
}
