# STARFALL HARVEST — Arcade

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/IqbalRebel21/musecloe-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/IqbalRebel21/musecloe-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade catcher, built for the
[make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

Embers fall from a meteor storm over a neon valley. Steer your sky-skiff,
catch the embers in your net, and dodge the cinder bombs. Every catch feeds
your combo — miss one ember and the combo is gone. Golden shards fall fast
and zigzag, but pay 10x. How many storms can you harvest?

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network request, no install, no account.

| Key | Action |
| --- | --- |
| Arrows / A,D or mouse | Steer the skiff |
| Enter / click | Start |
| P | Pause |
| M | Mute |
| R | Harvest again after game over |

## The rules

- **Storms.** Each storm spawns a quota of falling things; clear it for a
  bonus of 250 × storm, then the next storm falls faster, denser, and with
  more bombs. From storm 5, ember surges drop in clusters of three.
- **Combo.** Catches without a miss raise the multiplier, up to x8. Missing
  an ember resets it. A shard that slips past the net's edge is a graze:
  +25 and the combo survives.
- **Golden shards.** Rare, fast, zigzagging, worth 100 × combo.
- **Power-ups.** Every 14th catch drops one, cycling wide net, magnet,
  slow storm, and (rarely) an extra skiff.
- **Skiffs.** Three lives. A cinder bomb costs one and clears your combo.
  Game over shows the final score, the storm reached, and the best.

## Tech

- Vanilla JavaScript (ES modules) + Canvas 2D, no libraries, no assets: all
  art is drawn in code and all sound is synthesized with WebAudio.
- Seeded storms (mulberry32), so the same seed always grows the same storm
  — and the screenshots are staged by replaying the real game with an
  autopilot (`?shot=title|action|power|gameover&seed=N`), never hand-placed.
- `main.ts` (Node 22) hands the game in: it copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with the
  vendored make.fun library (`vendor/makefun-game.ts`, unchanged from the kit).

## License

MIT — see [LICENSE](LICENSE).
