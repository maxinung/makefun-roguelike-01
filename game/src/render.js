// DOM rendering for every screen except combat (render-combat.js). The whole
// screen is rebuilt from run state on each change; clicks are handled by one
// delegated listener in input.js reading data-action attributes.

import { CARDS, describeCard } from './cards.js';
import { CHARMS } from './charms.js';
import { NODE_META, reachableNodes } from './mapgen.js';
import { glyph } from './art.js';
import { isMuted } from './sound.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function cardHtml(cardInst, opts = {}) {
  const def = CARDS[cardInst.id];
  const name = def.name + (cardInst.upgraded ? ' +' : '');
  const cost = def.cost === null ? '–' : def.cost;
  const classes = [
    'card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.selected ? 'selected' : '',
    opts.unaffordable ? 'unaffordable' : '',
    opts.small ? 'card-small' : '',
  ].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-uid="${cardInst.uid}" data-card="${def.id}"` : '';
  return `<button type="button" class="${classes}"${style}${action} aria-label="${esc(name)}">
    <span class="card-cost">${cost}</span>
    <span class="card-name">${esc(name)}</span>
    <span class="card-art">${glyph(def.icon, opts.small ? 34 : 46)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(describeCard(def, cardInst.upgraded))}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
    ${opts.price !== undefined ? `<span class="card-price">${opts.price} sap</span>` : ''}
  </button>`;
}

export function renderTopbar(run) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const charms = run.charms.map((id) =>
    `<span class="charm-chip" title="${esc(CHARMS[id].name)} — ${esc(CHARMS[id].text)}">${glyph(CHARMS[id].icon, 20)}</span>`,
  ).join('');
  const row = run.position ? run.position.row + 1 : 0;
  document.getElementById('topbar').innerHTML = `
    <div class="brand">TIDEGLASS</div>
    <div class="hp-wrap" title="Health">
      <span class="hp-heart">${glyph('heart', 20)}</span>
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div></div>
      <span class="hp-num">${Math.max(0, run.hp)}/${run.maxHp}</span>
    </div>
    <div class="top-stat" title="Sap, the conservatory's currency">${glyph('coin', 20)} ${run.sap} sap</div>
    <div class="top-stat" title="Rooms cleared">${glyph('map', 20)} Room ${row}/10</div>
    <div class="charm-row">${charms || '<span class="charm-none">no charms yet</span>'}</div>
    <div class="top-actions">
      <button type="button" data-action="toggle-deck" title="View your deck (D)">${glyph('deck', 20)} Deck ${run.deck.length}</button>
      <button type="button" data-action="toggle-map" title="View the map (M)">${glyph('map', 20)} Map</button>
      <button type="button" data-action="toggle-sound" title="Sound on/off">${isMuted() ? 'Sound off' : 'Sound on'}</button>
    </div>`;
}

export function renderHint(run) {
  const hints = {
    title: 'A roguelike deckbuilder in a drowned conservatory. Mouse or keyboard: 1–9 select a card, arrows aim, Enter plays, Space ends the turn.',
    map: 'Choose a glowing room. Every path ends at the Heartbloom — the Warden is waiting.',
    combat: 'Click a card, then a foe. Keys 1–9 select · ←/→ aim · Enter play · Space end turn · D deck · M map.',
    reward: 'Take one card for your deck, or skip and keep it lean.',
    rest: 'Rest once: mend your wounds, or sharpen a card for the road ahead.',
    shop: 'The trader accepts sap and questions nothing.',
    event: 'The conservatory is offering something. It always wants something back.',
    treasure: 'A cache of the old gardeners, sealed against the flood.',
    victory: 'The Heartbloom opens. Somewhere above, the lake lets in the light.',
    defeat: 'The water closes over another gardener. The seeds remain.',
  };
  document.getElementById('hintbar').textContent = hints[run.screen] ?? '';
}

export function titleHtml(run) {
  return `<section class="title-screen">
    <div class="title-kicker">THE DROWNED CONSERVATORY</div>
    <h1 class="title-name">TIDEGLASS</h1>
    <p class="title-sub">You are the last tide-gardener. Prune your way through ten flooded
      rooms of glass fauna with a deck of seeds, shears and bottled weather —
      and take the Heartbloom back from its Warden.</p>
    <button type="button" class="big-button" data-action="start-run">Begin the run</button>
    <div class="title-rules">
      <div><strong>Energy</strong><span>3 per turn. Cards cost 0–3.</span></div>
      <div><strong>Intents</strong><span>The badge over a foe is exactly what it will do.</span></div>
      <div><strong>Ward</strong><span>Blocks damage, then washes away each turn.</span></div>
      <div><strong>Soak</strong><span>Soaked foes take +2 from every hit.</span></div>
      <div><strong>Bloom &amp; Thorns</strong><span>Hit harder; make them regret hitting you.</span></div>
      <div><strong>The map</strong><span>Elites pay charms. Rests heal or upgrade. Choose your road.</span></div>
    </div>
    <div class="title-seed">seed ${run.seed} · every run is a different garden</div>
  </section>`;
}

export function mapHtml(run, interactive = true) {
  const reachable = new Set(reachableNodes(run).map((n) => `${n.row}:${n.col}`));
  const W = 1120, H = 452;
  const px = (node) => 70 + node.x * (W - 150);
  const py = (node) => 44 + node.y * (H - 96);
  let lines = '';
  for (const row of run.map) {
    for (const node of row) {
      for (const col of node.next) {
        const target = run.map[node.row + 1][col];
        const onPath = node.visited && target.visited;
        const live = interactive && reachable.has(`${target.row}:${target.col}`)
          && (!run.position || (node.row === run.position.row && node.col === run.position.col));
        lines += `<line x1="${px(node)}" y1="${py(node)}" x2="${px(target)}" y2="${py(target)}"
          class="map-line ${onPath ? 'map-line-done' : ''} ${live ? 'map-line-live' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of run.map) {
    for (const node of row) {
      const meta = NODE_META[node.type];
      const isHere = run.position && run.position.row === node.row && run.position.col === node.col;
      const canGo = interactive && reachable.has(`${node.row}:${node.col}`);
      const cls = [
        'map-node', `node-${node.type}`,
        node.visited ? 'visited' : '',
        isHere ? 'here' : '',
        canGo ? 'reachable' : '',
      ].join(' ');
      nodes += `<button type="button" class="${cls}" style="left:${px(node)}px;top:${py(node)}px"
        ${canGo ? `data-action="enter-node" data-row="${node.row}" data-col="${node.col}"` : 'disabled'}
        title="${meta.label} — ${meta.hint}">
        <span class="node-icon">${glyph(meta.icon, node.type === 'boss' ? 40 : 28)}</span>
        <span class="node-label">${meta.label}</span>
      </button>`;
    }
  }
  const legend = Object.values(NODE_META).slice(0, 6).map((meta) =>
    `<span class="legend-item">${glyph(meta.icon, 18)} ${meta.label}</span>`).join('');
  return `<section class="map-screen">
    <h2 class="screen-title">The flooded aisles</h2>
    <p class="screen-sub">Ten rooms between you and the Heartbloom. Glowing rooms are within reach.</p>
    <div class="map-panel" style="width:${W}px;height:${H}px">
      <svg class="map-lines" width="${W}" height="${H}">${lines}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${legend}</div>
  </section>`;
}

export function rewardHtml(run) {
  const reward = run.reward;
  const cards = reward.cards.map((id, i) =>
    cardHtml({ uid: 9000 + i, id, upgraded: false }, { action: 'take-card' }),
  ).join('');
  const charms = reward.charms.map((id) => `
    <button type="button" class="charm-offer" data-action="take-charm" data-charm="${id}">
      ${glyph(CHARMS[id].icon, 44)}
      <strong>${esc(CHARMS[id].name)}</strong>
      <span>${esc(CHARMS[id].text)}</span>
    </button>`).join('');
  const done = reward.pickedCard && reward.pickedCharm;
  return `<section class="choice-screen">
    <h2 class="screen-title">The aisle is quiet again</h2>
    <p class="screen-sub">You gather <strong class="sap-gain">+${reward.sap} sap</strong> and dew mends 3 HP.
      ${reward.charms.length && !reward.pickedCharm ? 'The elite dropped a charm — take one.' : 'Choose a card for your deck.'}</p>
    ${charms && !reward.pickedCharm ? `<div class="charm-offers">${charms}</div>` : ''}
    ${!reward.pickedCard ? `<div class="card-offers">${cards}</div>` : '<p class="picked-note">Card added to your deck.</p>'}
    <div class="choice-actions">
      ${!reward.pickedCard ? '<button type="button" class="ghost-button" data-action="skip-card">Skip the card</button>' : ''}
      ${done ? '<button type="button" class="big-button" data-action="back-to-map">Back to the map</button>' : ''}
    </div>
  </section>`;
}

export function restHtml(run) {
  const healAmount = Math.floor(run.maxHp * 0.3);
  if (run.restMode === 'upgrade') {
    const cards = run.deck
      .filter((card) => !card.upgraded && card.id !== 'silt')
      .map((card) => cardHtml(card, { action: 'upgrade-card', small: true }))
      .join('');
    return `<section class="choice-screen">
      <h2 class="screen-title">Sharpen one card</h2>
      <p class="screen-sub">The nook's whetstone is still true. Choose a card to upgrade.</p>
      <div class="deck-grid">${cards || '<p>Nothing left to sharpen.</p>'}</div>
      <div class="choice-actions"><button type="button" class="ghost-button" data-action="rest-back">Back</button></div>
    </section>`;
  }
  return `<section class="choice-screen">
    <h2 class="screen-title">A rest nook</h2>
    <p class="screen-sub">Dry stone, a kettle, ten minutes where nothing has teeth. Rest once.</p>
    <div class="rest-options">
      <button type="button" class="rest-option" data-action="rest-heal">
        ${glyph('heart', 48)}<strong>Mend</strong>
        <span>Heal ${healAmount} HP (30% of max).</span>
      </button>
      <button type="button" class="rest-option" data-action="rest-upgrade">
        ${glyph('shears', 48)}<strong>Sharpen</strong>
        <span>Upgrade one card in your deck, permanently.</span>
      </button>
    </div>
  </section>`;
}

export function shopHtml(run) {
  const shop = run.shop;
  if (shop.pruning) {
    const cards = run.deck.map((card) =>
      cardHtml(card, { action: 'prune-card', small: true })).join('');
    return `<section class="choice-screen">
      <h2 class="screen-title">Prune your deck</h2>
      <p class="screen-sub">The trader will compost one card for ${shop.prunePrice} sap. Choose it.</p>
      <div class="deck-grid">${cards}</div>
      <div class="choice-actions"><button type="button" class="ghost-button" data-action="shop-back">Back</button></div>
    </section>`;
  }
  const cards = shop.cards.map((offer, i) => offer.sold
    ? '<div class="sold-slot">sold</div>'
    : cardHtml({ uid: 8000 + i, id: offer.id, upgraded: false },
      { action: 'buy-card', price: offer.price, unaffordable: run.sap < offer.price }),
  ).join('');
  const charm = shop.charm && !shop.charm.sold ? `
    <button type="button" class="charm-offer ${run.sap < shop.charm.price ? 'unaffordable' : ''}"
      data-action="buy-charm">
      ${glyph(CHARMS[shop.charm.id].icon, 44)}
      <strong>${esc(CHARMS[shop.charm.id].name)}</strong>
      <span>${esc(CHARMS[shop.charm.id].text)}</span>
      <span class="card-price">${shop.charm.price} sap</span>
    </button>` : '<div class="sold-slot">charm sold</div>';
  return `<section class="choice-screen">
    <h2 class="screen-title">The Sap Trader</h2>
    <p class="screen-sub">"Cards, charms, composting. Sap only, gardener. You have <strong>${run.sap} sap</strong>."</p>
    <div class="shop-row">${cards}${charm}</div>
    <div class="choice-actions">
      ${!shop.pruned ? `<button type="button" class="ghost-button" data-action="shop-prune" ${run.sap < shop.prunePrice ? 'disabled' : ''}>Prune a card — ${shop.prunePrice} sap</button>` : ''}
      <button type="button" class="big-button" data-action="back-to-map">Leave the stall</button>
    </div>
  </section>`;
}

export function eventHtml(run) {
  const event = run.event;
  if (run.eventOutcome) {
    return `<section class="choice-screen">
      <h2 class="screen-title">${esc(event.title)}</h2>
      <p class="event-outcome">${esc(run.eventOutcome)}</p>
      <div class="choice-actions">
        <button type="button" class="big-button" data-action="back-to-map">Walk on</button>
      </div>
    </section>`;
  }
  const choices = event.choices.map((choice, i) => `
    <button type="button" class="event-choice" data-action="event-choice" data-index="${i}">
      <strong>${esc(choice.label)}</strong><span>${esc(choice.detail)}</span>
    </button>`).join('');
  return `<section class="choice-screen">
    <div class="event-art">${glyph(event.art, 72)}</div>
    <h2 class="screen-title">${esc(event.title)}</h2>
    <p class="event-body">${esc(event.body)}</p>
    <div class="event-choices">${choices}</div>
  </section>`;
}

export function treasureHtml(run) {
  const offers = run.treasure.charms.map((id) => `
    <button type="button" class="charm-offer" data-action="take-treasure-charm" data-charm="${id}">
      ${glyph(CHARMS[id].icon, 48)}
      <strong>${esc(CHARMS[id].name)}</strong>
      <span>${esc(CHARMS[id].text)}</span>
    </button>`).join('');
  return `<section class="choice-screen">
    <h2 class="screen-title">A sunken cache</h2>
    <p class="screen-sub">Waxed cloth, dry inside after all these years. Take one thing.</p>
    <div class="charm-offers">${offers}
      <button type="button" class="charm-offer" data-action="take-treasure-sap">
        ${glyph('coin', 48)}<strong>Purse of sap</strong><span>Gain 60 sap.</span>
      </button>
    </div>
  </section>`;
}

export function endHtml(run, won) {
  const s = run.stats;
  return `<section class="title-screen end-screen">
    <div class="title-kicker">${won ? 'THE LAKE LETS IN THE LIGHT' : 'THE WATER CLOSES OVER'}</div>
    <h1 class="title-name ${won ? 'won' : 'lost'}">${won ? 'HEARTBLOOM' : 'DROWNED'}</h1>
    <p class="title-sub">${won
      ? 'The Warden kneels. The Heartbloom opens in your hands, warm as a held breath, and every flooded aisle turns toward the sun.'
      : 'Somewhere below, your shears settle into the silt. But seeds are patient, and the conservatory always grows another gardener.'}</p>
    <div class="end-stats">
      <div><strong>${s.fightsWon}</strong><span>fights won</span></div>
      <div><strong>${run.deck.length}</strong><span>cards in deck</span></div>
      <div><strong>${run.charms.length}</strong><span>charms</span></div>
      <div><strong>${s.cardsPlayed}</strong><span>cards played</span></div>
      <div><strong>${s.turnsTaken}</strong><span>turns</span></div>
      <div><strong>${run.sap}</strong><span>sap left</span></div>
    </div>
    <button type="button" class="big-button" data-action="new-run">Grow a new run</button>
    <div class="title-seed">seed ${run.seed}</div>
  </section>`;
}

export function overlayHtml(run) {
  if (!run.overlay) return '';
  if (run.overlay === 'map') {
    return `<div class="overlay-panel overlay-wide">
      <button type="button" class="overlay-close" data-action="close-overlay">✕</button>
      ${mapHtml(run, false)}
    </div>`;
  }
  const sorted = run.deck.slice().sort((a, b) =>
    CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  const cards = sorted.map((card) => cardHtml(card, { small: true })).join('');
  return `<div class="overlay-panel overlay-wide">
    <button type="button" class="overlay-close" data-action="close-overlay">✕</button>
    <h2 class="screen-title">Your deck — ${run.deck.length} cards</h2>
    <div class="deck-grid">${cards}</div>
  </div>`;
}
