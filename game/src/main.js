// Tideglass entry point: boots a run, routes between screens (title, map,
// combat, reward, rest, shop, event, treasure, victory, defeat), and wires
// combat events to the floating numbers, shakes and synthesized sounds.

import { CARDS } from './cards.js';
import { rollCharms } from './charms.js';
import { endTurn as combatEndTurn, playCard, startCombat } from './combat.js';
import { applyEventChoice, pickEvent } from './events.js';
import { burstMotes, flashEl, floatText, seedBackdropMotes, shakeStage } from './fx.js';
import { bindInput } from './input.js';
import {
  endHtml, eventHtml, mapHtml, overlayHtml, renderHint, renderTopbar,
  restHtml, rewardHtml, shopHtml, titleHtml, treasureHtml,
} from './render.js';
import { combatHtml } from './render-combat.js';
import { fightReward, stockShop } from './rewards.js';
import { isMuted, setMuted, sfx } from './sound.js';
import { gainCharm, heal, makeCardInstance, newRun } from './state.js';
import { applyShotScene } from './shots.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
let run = newRun(seedParam ? Number(seedParam) >>> 0 : Math.floor(Math.random() * 1e9));

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function render() {
  renderTopbar(run);
  renderHint(run);
  const screen = document.getElementById('screen');
  const views = {
    title: () => titleHtml(run),
    map: () => mapHtml(run),
    combat: () => combatHtml(run),
    reward: () => rewardHtml(run),
    rest: () => restHtml(run),
    shop: () => shopHtml(run),
    event: () => eventHtml(run),
    treasure: () => treasureHtml(run),
    victory: () => endHtml(run, true),
    defeat: () => endHtml(run, false),
  };
  screen.innerHTML = (views[run.screen] ?? views.title)();
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = overlayHtml(run);
  overlay.hidden = !run.overlay;
}

function enemyEl(index) {
  return document.querySelector(`[data-enemy="${index}"] .enemy-art`);
}
function playerEl() {
  return document.querySelector('[data-player] .player-art');
}

// Combat reports events; this is where they become numbers, shakes and sound.
function emit(event) {
  if (event.type === 'render') { render(); return; }
  if (event.type === 'cardPlayed') { sfx.card(); return; }
  if (event.type === 'newTurn') { sfx.turn(); return; }
  render();
  if (event.type === 'enemyHit') {
    const el = enemyEl(event.index);
    if (event.amount > 0) floatText(el, `-${event.amount}`, event.amount >= 12 ? 'dmg dmg-big' : 'dmg');
    else floatText(el, 'warded', 'blocked');
    flashEl(el?.closest('.enemy'));
    if (event.amount >= 12) { sfx.bigHit(); shakeStage(); } else sfx.hit();
  } else if (event.type === 'enemyDown') {
    burstMotes(enemyEl(event.index), 14);
    sfx.bigHit();
  } else if (event.type === 'playerHit') {
    if (event.amount > 0) floatText(playerEl(), `-${event.amount}`, 'dmg dmg-player');
    else floatText(playerEl(), 'warded', 'blocked');
    flashEl(playerEl()?.closest('.player-side'));
    if (event.amount >= 8) shakeStage(true);
    sfx.hurt();
  } else if (event.type === 'thorns') {
    floatText(enemyEl(event.index), `-${event.amount} thorns`, 'thorns-num');
  } else if (event.type === 'ward') {
    floatText(playerEl(), `+${event.amount} ward`, 'ward-num');
    sfx.ward();
  } else if (event.type === 'heal') {
    floatText(playerEl(), `+${event.amount} HP`, 'heal-num');
    sfx.heal();
  } else if (event.type === 'enemyActs') {
    flashEl(enemyEl(event.index)?.closest('.enemy'), 'acting');
  }
}

function enterNode(row, col) {
  const node = run.map[row][col];
  node.visited = true;
  run.position = { row, col };
  run.overlay = null;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type, row);
    run.screen = 'combat';
  } else if (node.type === 'rest') {
    run.restMode = null;
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    run.shop = stockShop(run);
    run.screen = 'shop';
  } else if (node.type === 'event') {
    run.event = pickEvent(run.rng);
    run.eventOutcome = null;
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    run.treasure = { charms: rollCharms(run.rng, run.charms, 2) };
    run.screen = 'treasure';
  }
  sfx.pick();
  render();
}

function combatWon() {
  const { nodeType, row } = run.combat;
  run.stats.fightsWon++;
  if (nodeType === 'boss') {
    run.screen = 'victory';
    sfx.win();
    render();
    return;
  }
  run.reward = fightReward(run, nodeType, row);
  run.sap += run.reward.sap;
  run.stats.sapEarned += run.reward.sap;
  heal(run, 3); // dew gathers on the leaves; a won fight mends a little
  if (run.charms.includes('dewflask')) heal(run, 3);
  run.screen = 'reward';
  sfx.coin();
  render();
}

function combatLost() {
  run.hp = Math.max(0, run.hp);
  run.screen = 'defeat';
  sfx.lose();
  render();
}

async function playFromHand(cardInst, targetIndex) {
  const cleared = await playCard(run, cardInst, targetIndex, emit);
  if (cleared && run.screen === 'combat') {
    run.combat.over = true;
    render();
    setTimeout(combatWon, 650);
  }
}

function chooseCard(cardInst) {
  const combat = run.combat;
  if (!combat || combat.busy || combat.over) return;
  const def = CARDS[cardInst.id];
  if (def.cost === null || def.cost > combat.energy) {
    floatText(document.querySelector(`[data-uid="${cardInst.uid}"]`), 'no energy', 'blocked');
    return;
  }
  const living = combat.enemies.filter((enemy) => enemy.alive);
  if (def.target === 'enemy' && living.length > 1) {
    if (combat.selectedUid === cardInst.uid) {
      combat.selectedUid = null; // clicking again puts it back
    } else {
      combat.selectedUid = cardInst.uid;
      combat.targetIndex = combat.enemies.indexOf(living[0]);
      sfx.pick();
    }
    render();
    return;
  }
  const target = def.target === 'enemy' ? combat.enemies.indexOf(living[0]) : 0;
  playFromHand(cardInst, target);
}

async function doEndTurn() {
  if (run.screen !== 'combat' || !run.combat || run.combat.busy) return;
  const result = await combatEndTurn(run, emit);
  if (result === 'victory') setTimeout(combatWon, 500);
  else if (result === 'defeat') setTimeout(combatLost, 500);
  else render();
}

// ---- player verbs ----------------------------------------------------------

function backToMap() {
  run.overlay = null;
  run.screen = 'map';
  render();
}

function handleAction(action, data) {
  switch (action) {
    case 'start-run':
      run.screen = 'map';
      sfx.turn();
      render();
      break;
    case 'new-run':
      run = newRun(Math.floor(Math.random() * 1e9));
      run.screen = 'map';
      render();
      break;
    case 'enter-node':
      enterNode(Number(data.row), Number(data.col));
      break;
    case 'play-card': {
      const card = run.combat?.hand.find((c) => c.uid === Number(data.uid));
      if (card) chooseCard(card);
      break;
    }
    case 'target-enemy': {
      const combat = run.combat;
      const index = Number(data.index);
      if (!combat || combat.busy) break;
      if (combat.selectedUid !== null && combat.enemies[index]?.alive) {
        const card = combat.hand.find((c) => c.uid === combat.selectedUid);
        if (card) playFromHand(card, index);
      } else {
        combat.targetIndex = index;
        render();
      }
      break;
    }
    case 'end-turn':
      doEndTurn();
      break;
    case 'take-card': {
      run.deck.push(makeCardInstance(data.card));
      run.reward.pickedCard = true;
      sfx.pick();
      render();
      break;
    }
    case 'skip-card':
      run.reward.pickedCard = true;
      render();
      break;
    case 'take-charm':
      gainCharm(run, data.charm);
      run.reward.pickedCharm = true;
      sfx.coin();
      render();
      break;
    case 'back-to-map':
      backToMap();
      break;
    case 'rest-heal':
      heal(run, Math.floor(run.maxHp * 0.3));
      sfx.heal();
      backToMap();
      break;
    case 'rest-upgrade':
      run.restMode = 'upgrade';
      render();
      break;
    case 'rest-back':
      run.restMode = null;
      render();
      break;
    case 'upgrade-card': {
      const card = run.deck.find((c) => c.uid === Number(data.uid));
      if (card) card.upgraded = true;
      sfx.pick();
      backToMap();
      break;
    }
    case 'buy-card': {
      const offer = run.shop.cards.find((o) => o.id === data.card && !o.sold);
      if (offer && run.sap >= offer.price) {
        run.sap -= offer.price;
        offer.sold = true;
        run.deck.push(makeCardInstance(offer.id));
        sfx.coin();
      }
      render();
      break;
    }
    case 'buy-charm':
      if (run.shop.charm && !run.shop.charm.sold && run.sap >= run.shop.charm.price) {
        run.sap -= run.shop.charm.price;
        run.shop.charm.sold = true;
        gainCharm(run, run.shop.charm.id);
        sfx.coin();
      }
      render();
      break;
    case 'shop-prune':
      run.shop.pruning = true;
      render();
      break;
    case 'shop-back':
      run.shop.pruning = false;
      render();
      break;
    case 'prune-card': {
      const idx = run.deck.findIndex((c) => c.uid === Number(data.uid));
      if (idx >= 0 && run.sap >= run.shop.prunePrice) {
        run.sap -= run.shop.prunePrice;
        run.deck.splice(idx, 1);
        run.shop.pruned = true;
        run.shop.pruning = false;
        sfx.pick();
      }
      render();
      break;
    }
    case 'event-choice': {
      run.eventOutcome = applyEventChoice(run, run.event, Number(data.index));
      sfx.pick();
      if (run.hp <= 0) { combatLost(); break; }
      render();
      break;
    }
    case 'take-treasure-charm':
      gainCharm(run, data.charm);
      sfx.coin();
      backToMap();
      break;
    case 'take-treasure-sap':
      run.sap += 60;
      run.stats.sapEarned += 60;
      sfx.coin();
      backToMap();
      break;
    case 'toggle-deck':
      run.overlay = run.overlay === 'deck' ? null : 'deck';
      render();
      break;
    case 'toggle-map':
      if (run.screen !== 'map') run.overlay = run.overlay === 'map' ? null : 'map';
      render();
      break;
    case 'close-overlay':
      run.overlay = null;
      render();
      break;
    case 'toggle-sound':
      setMuted(!isMuted());
      render();
      break;
    default:
      break;
  }
}

function pickCardByIndex(index) {
  if (run.screen !== 'combat' || run.overlay) return;
  const card = run.combat?.hand[index];
  if (card) chooseCard(card);
}

function aimTarget(dir) {
  const combat = run.combat;
  if (run.screen !== 'combat' || !combat || combat.selectedUid === null) return;
  const living = combat.enemies
    .map((enemy, i) => (enemy.alive ? i : -1))
    .filter((i) => i >= 0);
  if (!living.length) return;
  const at = living.indexOf(combat.targetIndex);
  combat.targetIndex = living[(at + dir + living.length) % living.length];
  render();
}

function confirmCard() {
  const combat = run.combat;
  if (run.screen !== 'combat' || !combat || combat.selectedUid === null) return;
  const card = combat.hand.find((c) => c.uid === combat.selectedUid);
  if (card) playFromHand(card, combat.targetIndex);
}

// ---- boot ------------------------------------------------------------------

const shotName = params.get('shot');
if (shotName) {
  const scene = applyShotScene(shotName, seedParam ? Number(seedParam) >>> 0 : 20261212);
  if (scene) run = scene;
}

seedBackdropMotes();
fitStage();
addEventListener('resize', fitStage);
bindInput({
  action: handleAction,
  pickCard: pickCardByIndex,
  aim: aimTarget,
  confirmCard,
  endTurn: doEndTurn,
  escape: () => {
    if (run.overlay) { run.overlay = null; render(); }
    else if (run.combat?.selectedUid !== null && run.combat) {
      run.combat.selectedUid = null;
      render();
    }
  },
});
render();

// A read-only window for automated play-testing; the game never reads it back.
window.__tideglass = {
  snapshot() {
    const combat = run.combat;
    return {
      screen: run.screen,
      hp: run.hp,
      maxHp: run.maxHp,
      sap: run.sap,
      deckSize: run.deck.length,
      charms: run.charms.slice(),
      position: run.position,
      energy: combat?.energy ?? null,
      ward: combat?.ward ?? 0,
      busy: combat?.busy ?? false,
      hand: combat ? combat.hand.map((card) => ({
        uid: card.uid, id: card.id, cost: CARDS[card.id].cost,
        type: CARDS[card.id].type, target: CARDS[card.id].target,
      })) : [],
      enemies: combat ? combat.enemies.map((enemy) => ({
        name: enemy.name, hp: enemy.hp, alive: enemy.alive, intent: enemy.intent,
      })) : [],
      reward: run.reward ? { ...run.reward } : null,
      stats: { ...run.stats },
    };
  },
};
