# Upgrades

Ideas set aside for later versions. Current rules: [`game-design.md`](game-design.md).

## Card change on a point (modes with an opponent)

- **Both cards change**: every point starts a fresh round for both players; whoever was close to the match loses their search.
- **Central card (Dobble-like)**: each player compares their card with a shared central one; the scorer takes the central card. Needs a third card on screen, costly in portrait on a phone.

## Symbol pool

- Grow the global pool from 32 (minimum for 12 symbols per card) to **40**, so new cards are less forced in the largest mode.

## Modes

- **Plus mode, tinted symbols**: a CSS color overlay changes a symbol's color between cards, so the same shape is harder to spot. Identity stays the shape.

## Art

- Free rotation is fine with emoji; when the pixel art lands, check it: rotations other than multiples of 90° resample pixels and blur them. Fallback: 90° steps.
