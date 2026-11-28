# Turkey Run: Thanksgiving Escape

[![Turkey Run](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/norv33/turkey-escape-game/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/norv33/turkey-escape-game/reward.svg)](https://make.fun/c/turkey-run-game-01)

Tom the turkey wakes up on Thanksgiving morning and realises he is the main
course. Run 900 metres from the farmyard, past the house and through the
kitchen to the forest gate — while the farmer chases, searches and corners
you, carving knives fall from the sky and swing from the kitchen ceiling,
and the ovens burn hot.

## How to play

- **Run** with ← → or A / D. **Jump** with ↑, W or Space.
- **Dash** with Shift or a mouse click — a burst of speed and a blink of
  safety, on a short cooldown.
- **Hide**: press ↓ inside a bush and the farmer loses your trail. He will
  search where he last saw you, then give up and go back to his patrol.
- **Grab corn** for points. Each metre run is worth points too.
- **Three hits** — the farmer's grab, a knife, or an oven floor — and you
  are dinner. Reach the forest gate and you escape, with a bonus for every
  life you have left.

The farmer patrols his beat, sprints after you the moment he spots you, and
searches the spot where he last saw you when you slip away. The run grows
harder in three stages: the open **farmyard**, the **barnyard** by the house,
and the **kitchen** itself, where the ovens burn and the knives swing.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files, and every sound is
synthesised in the browser with the Web Audio API.

## Layout

- `game/index.html` — the page and its canvas
- `game/src/config.js` — tuning, palette, stages
- `game/src/rng.js` — seeded random generator
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — synthesised sounds and music
- `game/src/turkey.js` — the player: run, jump, dash, hide
- `game/src/farmer.js` — the farmer AI: patrol, chase, search
- `game/src/hazards.js` — ovens, falling and swinging knives, corn
- `game/src/world.js` — the level: bushes, props, camera, escape gate
- `game/src/render.js` — all art, drawn from canvas primitives
- `game/src/main.js` — title, play, caught and escaped, wired together
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

`?scene=title|play|caught|escaped` jumps the game straight to that screen
for a deterministic render (used to take the screenshots in `screenshots/`).
