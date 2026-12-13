# TIDEGLASS — The Drowned Conservatory

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/maxinung/makefun-roguelike-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/maxinung/makefun-roguelike-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a drowned conservatory. You are the last
tide-gardener, pruning through ten flooded rooms of glass fauna with a deck of
seeds, shears and bottled weather, on your way to take the Heartbloom back
from its Warden.

## Play

Open `game/index.html` in a desktop browser. The game is plain static
files under `game/` — no build step, no network requests, nothing to install.
It also works from any static file server pointed at `game/`.

Add `?seed=12345` to the address to replay the same garden; every seed grows
a different map, deck draft and set of beastly intentions.

## How a run works

- **The map** is ten rooms deep and branches as it goes. Fights pay sap and a
  choice of cards; elites pay charms; rest nooks heal or upgrade a card; the
  Sap Trader sells cards and composts the ones you regret; Strange Blooms
  offer bargains; every road ends at the Heartbloom and its Warden.
- **Combat** is turn-based. You have 3 energy a turn and draw five cards.
  The badge over each foe is its exact intent — plan your Ward around it.
- **Ward** blocks damage and washes away each turn. **Soak** makes a foe take
  +2 from every hit. **Bloom** makes your attacks hit harder, **Thorns**
  punish anything that bites you, and **Silt** is the junk the fauna slip
  into your deck.
- **Deckbuilding** is the run: take cards or skip them, upgrade at rests,
  prune at the trader, and collect charms that bend the rules in your favour.

Mouse: click a card, then click a foe. Keyboard: `1`–`9` select a card,
arrow keys aim, `Enter` plays it, `Space` ends the turn, `D` shows your
deck, `M` peeks at the map.

## Layout

- `game/index.html` — the page shell
- `game/style.css` — the conservatory's look
- `game/src/cards.js` — the card catalogue (data; rules text is generated)
- `game/src/enemies.js` — the glass fauna and their move lists
- `game/src/charms.js` — passive trinkets
- `game/src/mapgen.js` — the branching ten-room map
- `game/src/combat.js` — combat rules: energy, piles, intents, enemy phase
- `game/src/events.js` — Strange Bloom choice rooms
- `game/src/rewards.js` — fight payouts and trader stock
- `game/src/art.js` — all artwork, drawn as vector shapes in code
- `game/src/render.js` / `render-combat.js` — screens and the combat view
- `game/src/input.js` — mouse and keyboard
- `game/src/fx.js` / `sound.js` — floating numbers and synthesized sound
- `game/src/shots.js` — deterministic showcase scenes for screenshots
- `main.ts` — hands the game in: copies `game/` + `screenshots/` out and
  writes `dossier.json` with the vendored library in `vendor/`

MIT licensed; see `LICENSE`.

---

Built for the make.fun best-roguelike-deckbuilder-game bounty. Join
make.fun with referral code **d14sycdw**.
