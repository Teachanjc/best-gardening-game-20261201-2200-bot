# best-gardening-game-20261201-2200-bot

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Teachanjc/best-gardening-game-20261201-2200-bot/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Teachanjc/best-gardening-game-20261201-2200-bot/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Bramblewick Garden is an original desktop browser gardening game: plant five crops across twelve beds, keep the soil wet with a refillable watering can, harvest into a basket, and sell in each crop's favourite season for a bonus across a 28-day, four-season year.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome. Play with mouse and keyboard: click a bed to plant, water, or harvest; keys 1–5 pick seeds, W water, X shovel, R refill the can at the pond, S sell the basket, Space ends the day.

To hand the game in, run `MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3f08479y&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
