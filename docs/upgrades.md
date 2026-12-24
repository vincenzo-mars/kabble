# Upgrades

Ideas set aside for later versions. Current rules: [`game-design.md`](game-design.md).

## Card change on a point (modes with an opponent)

- **Both cards change**: every point starts a fresh round for both players; whoever was close to the match loses their search.
- **Central card (Dobble-like)**: each player compares their card with a shared central one; the scorer takes the central card. Needs a third card on screen, costly in portrait on a phone.

## Symbol pool

- Grow the global pool from 35 drawings (Kareniano draws 32) to **40**, so new cards are less forced in the largest mode.

## Modes

- **Plus mode, tinted symbols**: a CSS color overlay changes a symbol's color between cards, so the same shape is harder to spot. Identity stays the shape.

## Pages

- **Privacy**: write the text and bring back its menu entry before the first public release (the route `/privacy/` exists, unlinked).

## Look

- **Dark theme ("paper at night")**: anthracite paper with muted pastels, following `prefers-color-scheme`. Needs its own palette and contrast check.
