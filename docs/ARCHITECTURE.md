# Architecture

Numberglyph is a single-page React app over one pure engine file. There is no backend and
nothing is fetched at runtime.

## Layers

Imports only point downwards:

```
features/   panels and the stage (GameWindow)
hooks/      useGame, gameReducer, keyboard, persistence
engine/     deck.js
constants/  rules, copy, palette, UI config
lib/        seeded RNG, shuffle, class names
```

## Engine (`engine/deck.js`)

Everything is a pure function of `(seed, answers)`, where `answers` holds the symbol
(0–4) tapped in each glance.

1. **Codes.** Select the 100 triples `(a, b, c)` of symbols 0–4 where
   `(a + b + c) % 5 !== 0`, then append `d = (a + 2b + 3c) % 5` to each.
   The resulting four-symbol codes place each symbol on exactly 20 numbers per glance.
2. **Per game.** The seed shuffles the codes onto the numbers 1–100, and each glance
   relabels the five symbols with its own derived seed. Relabelling preserves balance,
   distinct codes, and the number of differing positions between codes.
3. **Decoding.** After four taps, the numbers whose codes differ from the answers in the
   fewest positions are candidates. Honest taps match exactly one code.
4. **Sensed slips.** Two valid codes cannot differ in only one position: changing one
   of the first three symbols also changes the check symbol, while changing only the
   check symbol invalidates it. Therefore any single wrong main-round tap gives an
   unused code. The intended number is among at most four codes one position away.
   If more than one candidate remains, an extra glance assigns them different symbols
   and a correct answer identifies the number. Multiple mistakes or a wrong extra answer
   are not guaranteed to be detected or corrected.
5. **Confidence** for the orb is how far the numbers consistent with the taps so far
   have shrunk, on a log scale.

`nextStep(seed, answers)` returns either the next card
(`{ round, isExtra, symbolOf, symbols }`) or the reveal `{ number, sensedSlip }`. Because
it is recomputed from the seed and the answers, undo is "drop the last tap" and a refresh
resumes the exact same grid.

## State and persistence

`gameReducer` stores only `phase` (INTRO, PLAYING), `seed`, `answers` and the slide
`direction`, in sessionStorage via `usePersistedReducer`. Answers must be symbol indexes;
their seed and round must match the current card, and the symbol must be available.
Restored state is validated and replaced by a new game if malformed. The versioned storage
key prevents games saved under the old three-round rules from being resumed as four-round games.

## UI

`SymbolPanel` shows a sorted 10 × 10 grid; each number is tinted in its symbol's colour
and carries the matching shape (`ShapeMark`), so colour-blind players can play. Five
buttons use the same colour and shape pairs from `constants/palette.js`. In extra glances
the non-candidates are dimmed and unused symbols are disabled.

## Accessibility

- Keys 1–5 pick a symbol, ← undoes, Enter starts and plays again.
- Every grid cell has an accessible name such as "37, teal circle"; buttons are named
  by colour and shape.
- The orb is a `role="meter"`; the question and the reveal use `aria-live`.
- Every animation is `motion-safe`; with reduced motion the reveal suspense is skipped
  and confetti is hidden.

## Testing

- `tests/deck.test.js`:
  - every number gets a distinct code, and each symbol appears exactly 20 times per glance;
  - for 40 seeds, every number is read honestly in exactly four taps;
  - for three seeds, every number and every possible single main-round mis-tap is
    recovered in at most one extra look, answered correctly;
  - grids reshuffle per seed, results are deterministic, and the tested tap patterns end in range.
- `tests/gameReducer.test.js`: the state machine, including stale and invalid answers and undo.
