# Game design

Decisions from the design grilling. Rules belong to the author; values marked _placeholder_ are tuned by playing. Ideas set aside: [`upgrades.md`](upgrades.md).

## Modes

```
Versus     two players on one phone, facing each other (split screen)
├─ Corsa     first to 10 points
└─ A tempo   60 s, most points; a tie goes to a golden point
Solo
├─ Classica  against the CPU, by points or by time
├─ Rush      fixed time (30 s / 60 s / 2 min), most points
├─ Infinita  recharging time: start at 5 s, a point adds 2 s (Kareniano 3 s), never more than 10 s
└─ Eroe      your card stays, the target changes (work in progress)
```

Build order: Rush, then Infinita, then Versus, then Classica.

## Cards and symbols (all modes)

- Round cards of cardstock, slightly tilted. Symbols are hand-painted watercolor cut-outs with a sticker edge (`assets/symbols/`).
- 4, 6, 8 or 10 symbols per card (12 do not fit on a phone screen).
- A symbol's identity is its shape: size varies a lot and rotation is free, always, in every level; color is fixed.
- Touch area at least 44 px per symbol, even when the drawing is smaller ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility)).
- One global pool of 35 symbols, configurable per match down to the mode's minimum; each match draws its pool from them.

## Modes with an opponent (Versus, Classica)

- Each player has their own pile: on a point, the scorer's card leaves the screen and the next one of their pile appears; the opponent keeps theirs.
- The new card shares exactly 1 symbol with the opponent's card, never the symbol just found.
- At most `k` symbols repeated from the scorer's previous card:

  | Symbols per card `n` | 6   | 8   | 10  |
  | -------------------- | --- | --- | --- |
  | Max repeats `k`      | 0   | 0   | 1   |

- Minimum pool: `3n - 2 - k` (16, 22, 27): the global pool must cover 27.
- Near-simultaneous correct taps: the first event wins; the other tap is ignored, no penalty.
- Wrong tap: 2 s freeze with visual feedback; the opponent keeps playing. Match options, off by default: -1 point per error, freeze growing with consecutive errors.
- CPU: one behavior, the same for everyone (no adaptive difficulty); more elaborate later.

## Versus

- Split screen: each player holds one half, the top half turned 180°. Each half shows only its player's card; the opponent's card is read upside down (rotation is free anyway).
- Corsa: each pile has 10 cards; the first to score 10 points wins.
- A tempo: 60 s, most points wins. On a tie at time out the match goes on: the next point wins (golden point).
- Levels: Facile, Originale, Kareniano (6, 8, 10 symbols; pools 16, 24, 32). Passeggiata is out: the `k` rule has no value for 4 symbols.
- Players: bottom is the saved name, top is "Ospite". Nothing is saved: the result shows only on the end screen.
- The countdown starts as soon as the level is picked, as in Solo.
- No effect for streaks of points or errors: every wrong tap is a 2 s freeze.
- Near-simultaneous: a tap on the symbol the opponent took less than 300 ms before (_placeholder_) is ignored, not a wrong tap.

## Rush and Infinita (Pila)

- Your card and a target card. On a point, your card goes onto the target and becomes the new target; you get a new card.
- The new card shares exactly 1 symbol with the target, never the symbol just found. No `k` rule.
- Minimum pool: `2n - 1` (7, 11, 15, 19).
- A wrong tap costs only the freeze.
- Rush and Versus A tempo tick in the last 5 seconds, the last tick different; Infinita does not tick.
- A score of 0 is never a record.
- Leaving during the countdown or the match discards it: no result, the record does not change, back to the level choice.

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

| Level       | Symbols | Pool | Duration | Freeze |
| ----------- | ------- | ---- | -------- | ------ |
| Passeggiata | 4       | 12   | 90 s     | 1.5 s  |
| Facile      | 6       | 16   | 2 min    | 1.5 s  |
| Originale   | 8       | 24   | 60 s     | 2 s    |
| Kareniano   | 10      | 32   | 30 s     | 3 s    |

Infinita (_placeholder_ values; time left capped at 10 s):

| Level       | Symbols | Pool | Start | Per point | Freeze |
| ----------- | ------- | ---- | ----- | --------- | ------ |
| Passeggiata | 4       | 12   | 5 s   | +2 s      | 1 s    |
| Facile      | 6       | 16   | 5 s   | +2 s      | 1 s    |
| Originale   | 8       | 24   | 5 s   | +2 s      | 1 s    |
| Kareniano   | 10      | 32   | 5 s   | +3 s      | 1 s    |

Versus (_placeholder_ values; same for Corsa and A tempo, freeze 2 s):

| Level     | Symbols | Pool | Corsa     | A tempo |
| --------- | ------- | ---- | --------- | ------- |
| Facile    | 6       | 16   | 10 points | 60 s    |
| Originale | 8       | 24   | 10 points | 60 s    |
| Kareniano | 10      | 32   | 10 points | 60 s    |

Classica: presets defined together with the CPU behavior.

## Open

- Classica presets and CPU behavior.
- Eroe end condition and presets.
- Bonus and malus in Solo and Classica (e.g. freeze the opponent after a long losing streak); Versus has none.
- Leaderboard schema (Supabase) and routes per mode and level.
