# THE PAPER ZOO

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jianyunyi/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/jianyunyi/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Two paper enclosures look almost alike, but a mischievous fold has changed the animals, plants, and tiny props. Become their keeper: compare both pictures, pin each discovery with a gold ring, and find every difference before the closing bell. THE PAPER ZOO brings an original Canvas paper world to twelve enclosures with 105 differences, three increasingly intricate chapters, saved stars and personal bests, and an endless menagerie unlocked after the final enclosure. All artwork and sound are generated locally; play needs no network connection after loading.

## Chapters

| Chapter | Enclosures | Paper world | Difficulty |
| --- | --- | --- | --- |
| Paper Savanna | 1–4 | Warm cream skies, acacias, giraffes, elephants, and flamingos | NORMAL |
| Ink Aquarium | 5–8 | Teal water, folded whales, turtles, jellyfish, and coral | HARD |
| Starlit Aviary | 9–12 | Violet night, owls, peacocks, lanterns, and a paper moon | EXPERT |

## Keeper's tools

Click a difference in either picture; its matching position is marked in both. Each find earns 150 points times the current combo. Find another within eight seconds to grow the multiplier, up to ×5; finds within three seconds also earn 75 bonus points. A wrong guess costs five seconds and breaks the combo. Finishing an enclosure adds ten points for every second left.

Each enclosure offers three hints. A hint costs up to 75 points and draws a shrinking search circle for five seconds. The twin lens enlarges corresponding parts of both pictures by 1.8× without using a hint. In the aquarium and aviary, finding the changed golden crane adds five seconds to the clock. Earn up to three stars through accuracy, restrained hint use, and time remaining; unlocked enclosures and best results are saved in this browser.

## Controls

| Input | Action |
| --- | --- |
| Click or tap either picture | Mark a difference |
| Move the pointer with the lens on | Move both magnified views together |
| Arrow keys | Move the aiming cursor; select an unlocked enclosure on the map |
| Shift + arrow keys | Move the aiming cursor faster |
| Enter or Space | Mark at the cursor, activate a focused button, or continue |
| H or the hint button | Use a hint |
| Tap Z or click the lens button | Toggle the twin lens |
| Hold Z | Magnify while held; release to close the lens |
| Escape | Pause or resume a hunt; return other screens to the map |
| M or the sound button | Mute or restore sound |
| Tab / Shift + Tab | Focus the next / previous screen button |

## Run locally

Use Node.js 22.18 or later. From this directory:

```sh
node serve.ts
```

Open [localhost:8080](http://localhost:8080) in a browser. For a different port, run `node serve.ts --port 8081`.

To build the local dossier and its playable files:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
