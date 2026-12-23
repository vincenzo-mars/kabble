# Game design

Decisions from the design grilling. Rules belong to the author; values marked _placeholder_ are tuned by playing. Ideas set aside: [`upgrades.md`](upgrades.md).

## Modes

```
Versus     two players on one phone, facing each other (later)
Solo
├─ Classica  against the CPU, by points or by time
├─ Rush      fixed time (30 s / 60 s / 2 min), most points
├─ Infinita  recharging time: start at 5 s, a point adds time
└─ Eroe      your card stays, the target changes (work in progress)
```

Build order: Rush, then Infinita, then Classica, then Versus.

## Cards and symbols (all modes)

- Pixelated circular cards (stepped edge).
- 6, 8, 10 or 12 symbols per card.
- A symbol's identity is its shape: size varies a lot and rotation is free, always, in every level; color is fixed.
- Touch area at least 44 px per symbol, even when the drawing is smaller ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility)).
- One global pool, 32 symbols for now, configurable per match down to the mode's minimum. Mock symbols are emoji (`src/lib/mock/`).

## Modes with an opponent (Versus, Classica)

- Each player has their own pile: on a point, the scorer's card leaves the screen and the next one of their pile appears; the opponent keeps theirs.
- The new card shares exactly 1 symbol with the opponent's card, never the symbol just found.
- At most `k` symbols repeated from the scorer's previous card:

  | Symbols per card `n` | 6   | 8   | 10  | 12  |
  | -------------------- | --- | --- | --- | --- |
  | Max repeats `k`      | 0   | 0   | 1   | 2   |

- Minimum pool: `3n - 2 - k` (16, 22, 27, 32): the global pool must cover 32.
- Near-simultaneous correct taps: the first event wins; the other tap is ignored, no penalty.
- Wrong tap: 2 s freeze with visual feedback; the opponent keeps playing. Match options, off by default: -1 point per error, freeze growing with consecutive errors.
- CPU: one behavior, the same for everyone (no adaptive difficulty); more elaborate later.

## Rush and Infinita (Pila)

- Your card and a target card. On a point, your card goes onto the target and becomes the new target; you get a new card.
- The new card shares exactly 1 symbol with the target, never the symbol just found. No `k` rule.
- Minimum pool: `2n - 1` (11, 15, 19, 23).
- A wrong tap costs only the freeze.

## Eroe (work in progress)

- Your card is fixed; on a point, a new target appears. Its shared symbol is never the one just found; other symbols already found may return.
- End condition and presets: to decide.

## Leaderboards

- Families: Versus, Solo (Classica, Rush, Infinita), each with its own boards.
- One board per official preset, plus **Custom**: every other match, with its details. Mixed on purpose: it keeps the data to design better boards later.
- Preset by points: two boards, time to reach the goal and final margin. Preset by time: points scored.
- Versus: the winner is recorded; loser (optional name) and match info are details of the entry.

## Presets

Rush (_placeholder_ values):

| Level     | Symbols | Pool | Duration | Freeze |
| --------- | ------- | ---- | -------- | ------ |
| Facile    | 6       | 16   | 2 min    | 1.5 s  |
| Normale   | 8       | 24   | 60 s     | 2 s    |
| Difficile | 10      | 28   | 60 s     | 2 s    |
| Kareniano | 12      | 32   | 30 s     | 3 s    |

Infinita (_placeholder_ values):

| Level     | Symbols | Pool | Start | Per point | Freeze |
| --------- | ------- | ---- | ----- | --------- | ------ |
| Facile    | 6       | 16   | 5 s   | +3 s      | 1.5 s  |
| Normale   | 8       | 24   | 5 s   | +2 s      | 2 s    |
| Difficile | 10      | 28   | 5 s   | +1.5 s    | 2 s    |
| Kareniano | 12      | 32   | 5 s   | +1 s      | 3 s    |

Classica: presets defined together with the CPU behavior.

## Open

- Classica presets and CPU behavior.
- Eroe end condition and presets.
- Versus details.
- Bonus and malus (e.g. freeze the opponent after a long losing streak).
- Leaderboard schema (Supabase) and routes per mode and level.
