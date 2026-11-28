[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/n1uz1/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/n1uz1/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Escape

Wake up in the farmyard, slip through the barn at dusk, and race past the kitchen ovens to the forest gate. The farmer closes in when the dinner bell rings. Clear hazards cleanly to pull away, grab corn for points, and catch blue feathers to recover a life.

Built for [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01).

## Play locally

Run `node serve.ts` with Node.js 22.18 or later and open `http://localhost:8080`. The game uses Canvas and Web Audio. All artwork and sound are generated locally.

| Action | Keyboard | Mouse and touch |
| --- | --- | --- |
| Start | Space | Tap the field or select **Start the escape** |
| Move | ← / → or A / D | The turkey runs automatically |
| Jump | Space, ↑, or W | Tap the left half or **Jump** |
| Duck | Hold ↓ or S | Hold the right half or **Duck** |
| Pause / resume | P or Esc | Select **Pause** or **Resume** |
| Restart | R | Select **Run again** on the result screen |
| Toggle sound | M | Select **Sound on / off** |

A short tap on the right ducks briefly. Hold to stay low through a scarecrow. Jump over obstacles, then duck on the way down to land sooner. A feather collected at full health is worth 25 points. Best scores are saved in the current browser.

## Capture and package

Use `?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=night&seed=1`, and `?shot=end&seed=1` for deterministic browser captures. The play and end scenes advance the same simulation used during live play.

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to assemble the static game, screenshots, and dossier. The default output directory is `/output`.

Licensed under the [MIT License](LICENSE).
