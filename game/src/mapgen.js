// The conservatory map: ten rows of rooms between the flooded gate and the
// Heartbloom. Rows run left to right on screen; every room links forward to
// one or two rooms in the next row, so a run is a path the player chooses.

export const ROWS = 10;

const ROW_RECIPES = [
  ['fight', 'fight', 'fight'],
  ['fight', 'event', 'fight'],
  ['fight', 'fight', 'shop', 'event'],
  ['elite', 'fight', 'fight'],
  ['fight', 'rest', 'fight', 'event'],
  ['fight', 'elite', 'shop'],
  ['treasure', 'fight', 'fight'],
  ['elite', 'fight', 'event', 'fight'],
  ['rest', 'rest', 'event'],
  ['boss'],
];

export const NODE_META = {
  fight: { label: 'Fight', icon: 'swords', hint: 'Glass fauna. Win sap and a card.' },
  elite: { label: 'Elite', icon: 'skull', hint: 'A named beast. Win a charm.' },
  rest: { label: 'Rest Nook', icon: 'camp', hint: 'Heal, or upgrade a card.' },
  shop: { label: 'Sap Trader', icon: 'coin', hint: 'Buy cards, a charm, or prune your deck.' },
  event: { label: 'Strange Bloom', icon: 'bloom', hint: 'Something is growing here. Choose.' },
  treasure: { label: 'Sunken Cache', icon: 'chest', hint: 'Take a charm, or a purse of sap.' },
  boss: { label: 'Heartbloom', icon: 'nova', hint: 'The Warden waits. End the run, one way or the other.' },
};

export function generateMap(rng) {
  const rows = ROW_RECIPES.map((recipe, row) => {
    const types = rng.shuffle(recipe);
    return types.map((type, col) => ({
      row, col, type,
      // Screen position as fractions; render.js scales them to the panel.
      x: ROWS === 1 ? 0.5 : row / (ROWS - 1),
      y: types.length === 1 ? 0.5 : 0.14 + (col / (types.length - 1)) * 0.72,
      next: [],
      visited: false,
    }));
  });

  // Link each room to the nearest one or two rooms ahead of it.
  for (let row = 0; row < ROWS - 1; row++) {
    const here = rows[row];
    const ahead = rows[row + 1];
    for (const node of here) {
      const sorted = ahead
        .map((target, idx) => ({ idx, dist: Math.abs(target.y - node.y) }))
        .sort((a, b) => a.dist - b.dist);
      node.next.push(sorted[0].idx);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].idx);
      node.next = [...new Set(node.next)].sort((a, b) => a - b);
    }
    // No orphan rooms: anything nobody points at adopts its nearest neighbour.
    ahead.forEach((target, idx) => {
      if (here.some((node) => node.next.includes(idx))) return;
      const nearest = here
        .slice()
        .sort((a, b) => Math.abs(a.y - target.y) - Math.abs(b.y - target.y))[0];
      nearest.next.push(idx);
      nearest.next.sort((a, b) => a - b);
    });
  }
  return rows;
}

export function reachableNodes(run) {
  if (!run.position) return run.map[0].map((node) => ({ row: 0, col: node.col }));
  const current = run.map[run.position.row][run.position.col];
  return current.next.map((col) => ({ row: run.position.row + 1, col }));
}
