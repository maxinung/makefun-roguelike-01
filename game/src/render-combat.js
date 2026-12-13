// The combat screen: gardener on the left, glass fauna on the right with
// their intents overhead, the hand fanned along the bottom, and the energy
// orb, draw pile, discard pile and End Turn button where thumbs expect them.

import { CARDS } from './cards.js';
import { intentDamage, incomingDamage } from './combat.js';
import { enemyArt, gardenerArt, glyph } from './art.js';
import { cardHtml, esc } from './render.js';

export function intentBadge(enemy) {
  const move = enemy.intent;
  if (!move) return '';
  const perHit = (move.dmg ?? 0) + enemy.strength + enemy.dmgBonus;
  const badges = {
    attack: `<span class="intent intent-attack">${glyph('sword', 22)} ${perHit}${move.hits > 1 ? `×${move.hits}` : ''}</span>`,
    drain: `<span class="intent intent-drain">${glyph('drop', 22)} ${perHit} drain</span>`,
    guard: `<span class="intent intent-guard">${glyph('shield', 22)} ${move.ward} ward</span>`,
    frenzy: `<span class="intent intent-buff">${glyph('up', 22)} +${move.amount} dmg</span>`,
    silt: `<span class="intent intent-silt">${glyph('silt', 22)} Silt ×${move.count}</span>`,
    summon: `<span class="intent intent-summon">${glyph('bloom', 22)} calls help</span>`,
  };
  return badges[move.kind] ?? '';
}

function statusChips(enemy) {
  const chips = [];
  if (enemy.ward > 0) chips.push(`<span class="chip chip-ward">${glyph('shield', 16)} ${enemy.ward}</span>`);
  if (enemy.soak > 0) chips.push(`<span class="chip chip-soak">${glyph('drop', 16)} Soak ${enemy.soak}</span>`);
  if (enemy.strength > 0) chips.push(`<span class="chip chip-buff">${glyph('up', 16)} +${enemy.strength}</span>`);
  return chips.join('');
}

function enemyHtml(run, enemy, index) {
  const combat = run.combat;
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const aiming = combat.selectedUid !== null;
  const isTarget = aiming && combat.targetIndex === index;
  const cls = [
    'enemy', enemy.alive ? '' : 'enemy-down',
    aiming && enemy.alive ? 'targetable' : '',
    isTarget ? 'aimed' : '',
  ].join(' ');
  return `<div class="${cls}" data-enemy="${index}" ${enemy.alive ? `data-action="target-enemy" data-index="${index}"` : ''}>
    <div class="intent-row">${enemy.alive ? intentBadge(enemy) : '<span class="intent intent-dead">pruned</span>'}</div>
    <div class="enemy-art">${enemyArt(enemy.art, enemy.hue)}</div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="enemy-hpbar"><div class="enemy-hpfill" style="width:${hpPct}%"></div>
      <span class="enemy-hpnum">${enemy.hp}/${enemy.maxHp}</span></div>
    <div class="chip-row">${statusChips(enemy)}</div>
  </div>`;
}

function playerChips(run) {
  const combat = run.combat;
  const chips = [];
  if (combat.ward > 0) chips.push(`<span class="chip chip-ward">${glyph('shield', 16)} Ward ${combat.ward}</span>`);
  if (combat.bloom > 0) chips.push(`<span class="chip chip-bloom">${glyph('bloom', 16)} Bloom ${combat.bloom}</span>`);
  if (combat.thorns > 0) chips.push(`<span class="chip chip-thorns">${glyph('thorn', 16)} Thorns ${combat.thorns}</span>`);
  if (combat.energyPerTurn > 0) chips.push(`<span class="chip chip-bloom">${glyph('spring', 16)} +${combat.energyPerTurn} energy/turn</span>`);
  if (combat.wardPerTurn > 0) chips.push(`<span class="chip chip-ward">${glyph('grove', 16)} +${combat.wardPerTurn} ward/turn</span>`);
  return chips.join('') || '<span class="chip chip-none">no ward — brace yourself</span>';
}

export function combatHtml(run) {
  const combat = run.combat;
  const incoming = incomingDamage(run);
  const hand = combat.hand.map((cardInst, i) => {
    const def = CARDS[cardInst.id];
    const mid = (combat.hand.length - 1) / 2;
    const tilt = (i - mid) * 3.2;
    const lift = Math.abs(i - mid) * 4;
    return cardHtml(cardInst, {
      action: 'play-card',
      key: i + 1,
      selected: combat.selectedUid === cardInst.uid,
      unaffordable: def.cost === null || def.cost > combat.energy,
      style: `transform: rotate(${tilt}deg) translateY(${lift}px); z-index:${10 + i}`,
    });
  }).join('');
  const energyPips = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<span class="pip ${i < combat.energy ? 'pip-on' : ''}"></span>`).join('');

  return `<section class="combat-screen">
    <div class="combat-field">
      <div class="player-side" data-player="1">
        <div class="intent-row"><span class="intent intent-player">${incoming > 0 ? `incoming ${incoming}` : 'safe, for now'}</span></div>
        <div class="enemy-art player-art">${gardenerArt()}</div>
        <div class="enemy-name">The Tide-Gardener</div>
        <div class="enemy-hpbar player-hpbar"><div class="enemy-hpfill player-hpfill" style="width:${Math.max(0, Math.round(run.hp / run.maxHp * 100))}%"></div>
          <span class="enemy-hpnum">${Math.max(0, run.hp)}/${run.maxHp}</span></div>
        <div class="chip-row">${playerChips(run)}</div>
      </div>
      <div class="enemy-side">
        ${combat.enemies.map((enemy, i) => enemyHtml(run, enemy, i)).join('')}
      </div>
    </div>
    <div class="combat-log">${esc(combat.log)}</div>
    <div class="combat-bottom">
      <div class="pile pile-draw" title="Draw pile">
        <div class="pile-cards">${glyph('deck', 30)}</div>
        <span>Deck ${combat.drawPile.length}</span>
      </div>
      <div class="energy-orb" title="Energy: spend it on cards, it refills each turn">
        <span class="energy-num">${combat.energy}/${combat.maxEnergy}</span>
        <span class="energy-label">ENERGY</span>
        <span class="energy-pips">${energyPips}</span>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">Your hand is empty.</div>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${combat.turn}</div>
        <button type="button" class="end-turn" data-action="end-turn" ${combat.busy ? 'disabled' : ''}>
          End Turn ${glyph('wave', 20)}
        </button>
        <div class="pile pile-discard" title="Discard pile">
          <span>Discard ${combat.discardPile.length}</span>
          <span class="exhaust-note">Exhaust ${combat.exhaustPile.length}</span>
        </div>
      </div>
    </div>
  </section>`;
}
