# Glasswater Ledger

![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/GGOY123/glasswater-ledger/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/GGOY123/glasswater-ledger/reward.svg)

An entry in the make.fun bounty [Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

A complete fishing game in the browser: cast into a cross-section lake where
you can see every fish, read the bite, fight the tension, and keep the day's
ledger — every catch logged, priced, and counted toward what the day was worth.

## How to play

- **Hold SPACE / mouse** to charge the cast, release in the green sweet zone.
- Fish circle the lure; on **"!"** press SPACE fast — a PERFECT hook pays 25% more.
- **Fight by reading, not mashing:** hold to reel, ease off when the fish
  surges, keep tension in the green to drain its stamina. Past the red line
  it snaps; too slack and it escapes.
- **Spots (1–3):** Reed Shallows, Sunken Arch, Deep Drop — and the time of
  day (dawn → night) changes which of the 6 species bite.
- Every catch is sold and written into the **day log**; spend coins in the
  **tackle shop (B)** on rods, lures and lines that change cast distance,
  bite rate, rare-species odds and the tension window.
- Goal: make the day worth **300c** before dark. Gear and collection carry
  to the next dawn.

Keys: SPACE cast/hook/reel · 1–3 spot · B shop · H help · P pause · M mute.
Mouse aims and clicks spots/shop. Original art, names and synth audio;
no network, no assets, canvas only.

## Run

```sh
node serve.ts          # serves game/ on http://localhost:8080
node sim-test.mjs      # balance/logic sim (fight policies, economy)
```

## Links

- Repository: https://github.com/GGOY123/glasswater-ledger
- Bounty: https://make.fun/c/best-fishing-game-20261213-1200

