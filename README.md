<div align="center">

# Numberglyph

### four glances · no maths · nothing leaves your browser

<img src="docs/images/intro.png" alt="Numberglyph intro: Think of a number. I’ll see it. A glowing orb beside the I have my number button" width="920" />

[![PRs welcome](https://img.shields.io/badge/PRs-welcome-D4FF3A?style=flat-square&labelColor=12151A)](#drop-yours)
[![Drop yours](https://img.shields.io/badge/Drop%20yours-contribute-9B82FF?style=flat-square&labelColor=12151A)](#drop-yours)
[![No account](https://img.shields.io/badge/no%20account%20·%20no%20server-0F9E8A?style=flat-square&labelColor=12151A)](#spin-it-up)
[![Tests](https://img.shields.io/badge/every%20number%20tested-E85D4C?style=flat-square&labelColor=12151A)](#the-maths)

**Your number can’t hide.**  
Think of a number from 1 to 100. Tap the symbol it wears, four times. Numberglyph names it.

### [Play it now](https://threeindex-solutions.github.io/numberglyph/)

A free, open-source mind-reading number game that runs in your browser. No sign-up, no tracking, no server.

[The vibe](#the-vibe) ·
[How it plays](#how-it-plays) ·
[Flow](#flow) ·
[The maths](#the-maths) ·
[Spin it up](#spin-it-up) ·
[Under the hood](#under-the-hood) ·
[FAQ](#faq) ·
[Drop yours](#drop-yours) ·
[Architecture](docs/ARCHITECTURE.md) ·
[License](#license)

</div>

## The vibe

Mind-reading tricks usually make you add, double, or subtract seven. Not this one. You never do a sum, never type your number, and never search a page of scattered digits.

The numbers 1 to 100 sit in a tidy grid, each wearing a coloured symbol. You find yours, tap what it’s wearing, and do that four times. The orb focuses, then reveals your number.

|              |                                                           |
| ------------ | --------------------------------------------------------- |
| **Range**    | Any whole number from 1 to 100                            |
| **Taps**     | Exactly four for an honest player, every time             |
| **Privacy**  | No account, no server, no AI. It all runs in your browser |
| **The rule** | It feels like magic, but it is a code you can read        |

> [!TIP]
> New here? [Spin it up](#spin-it-up) and play a round before reading [the maths](#the-maths). The trick is better the first time.

## How it plays

<div align="center">
<img src="docs/images/glance.png" alt="A glance: the 1 to 100 grid with every number wearing a coloured symbol, and five symbol buttons on the right" width="920" />
</div>

**Glance I, II, III, IV**: the numbers stay in order, but their symbols can change each round. Find your number, tap the symbol it wears, or press keys 1 to 5. Got one wrong? Undo the last tap.

**The orb** gets warmer with every glance, so you can feel it closing in.

**The reveal** pauses to focus, then names your number. Undo remains available during and after the reveal. One wrong tap in the four main glances is detected; the game may ask for one more look before it answers.

<div align="center">
<img src="docs/images/reveal.png" alt="Reveal: You are thinking of 37, in large glowing letters" width="920" />
</div>

## Flow

```mermaid
flowchart LR
  A[Think of a number] --> B[Glance I: tap its symbol]
  B --> C[Glance II]
  C --> D[Glance III]
  D --> G[Glance IV]
  G -->|code matches| E[Reveal]
  G -.->|one closest candidate| E
  G -.->|multiple candidates| F[One more look]
  F -.-> E
```

The solid path is every honest game: four taps, then the reveal. One wrong main-round tap produces an unused code. The game finds the closest candidates and, if needed, asks for one extra look to distinguish them.

## The maths

<div align="center">
<img src="docs/images/secret.png" alt="The explainer section: No magic. Just a clever code, with three numbered steps" width="920" />
</div>

The whole trick is simple on purpose:

> **four taps → one code of symbols → one number**

- Each number secretly owns a four-symbol code, one symbol per glance.
- Five symbols give 125 possible triples `(a, b, c)`. Numberglyph keeps the 100 where `(a + b + c) % 5 !== 0`, then adds a check symbol `d = (a + 2b + 3c) % 5`.
- Each symbol appears on exactly 20 numbers in every glance. Codes are shuffled between numbers and symbol labels are shuffled per round for each game.
- No two valid codes differ in only one position. One wrong main-round tap therefore produces an unused code. At most four valid codes are one tap away, so one extra look can distinguish their numbers.
- `tests/deck.test.js` checks every number over 40 seeds for honest play, and every possible single main-round mis-tap over three seeds.

> [!IMPORTANT]
> One wrong main-round tap is detected and can be corrected if any extra look is answered correctly. Multiple wrong taps, including a wrong answer on an extra look, are not guaranteed to be detected or corrected.

All of it lives in one pure file: [`src/engine/deck.js`](src/engine/deck.js).

## Spin it up

Node 20+.

```bash
npm install
npm run dev
```

Opens `http://localhost:5173/`.

| Script            | What it does                               |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Vite dev server                            |
| `npm run build`   | Production build with an offline PWA shell |
| `npm run preview` | Serve the production build                 |
| `npm run lint`    | ESLint, zero warnings allowed              |
| `npm run format`  | Prettier, including Tailwind class order   |
| `npm test`        | Vitest                                     |

## Under the hood

React 19 · Vite 7 · Tailwind CSS v4 (utility classes only; design tokens in `src/styles/theme.css`) · vite-plugin-pwa · Vitest · ESLint 9 · Prettier.

```
src/
  engine/      deck.js: the secret symbol codes and decoding (pure)
  constants/   game rules, copy, palette, UI config
  lib/         seeded RNG, shuffle, class names
  hooks/       game reducer, persistence, keyboard
  components/  reusable UI primitives
  features/    game stage and panels, info section, footer
tests/         deck (every number, balance, mis-tap recovery) and reducer
docs/          architecture notes and README images
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## FAQ

**Is it really reading my mind?**  
No. It reads your four taps and matches their symbol code to a number.

**Is there an AI in here?**  
No. No model, no download, no server. One small file of plain maths.

**Does my number go anywhere?**  
Nowhere. You never type it, and the game only remembers your taps in this browser tab.

**What if I tap the wrong symbol?**  
Undo it with the button or the ← key. If exactly one main-round tap is wrong, Numberglyph detects it and may ask for one extra look. Answer that look correctly to recover your number.

**Why not a bigger range?**  
The current four-symbol code assigns 100 balanced, error-detecting codes. A bigger range needs a code design with enough distinct codes while preserving the desired balance and error handling. That’s an open [lane](#drop-yours).

**Can I play with a keyboard?**  
Yes. Enter starts, keys 1 to 5 pick a symbol, and ← undoes.

**How do I contribute?**  
[Drop yours](#drop-yours).

## Drop yours

A magic trick gets better when more people try to break it. Sharper grids, bigger ranges, and recovering from more mistakes are all open, and better done as a crew.

**If you like puzzles, tiny algorithms, or polished UI, drop yours.** You don’t need to be a mathematician. Bring a PR, an issue, or a clear “it guessed wrong for me” note.

| Drop this                                   | Land it here                                  |
| ------------------------------------------- | --------------------------------------------- |
| Recovering from more than one mis-tap       | `src/engine/deck.js` and `tests/deck.test.js` |
| Bigger ranges or more symbols               | `src/constants/game.js` and the engine        |
| Sound, haptics, accessibility, translations | `src/features/` and `src/constants/copy.js`   |
| UI, tests, or docs improvements             | Open a focused pull request                   |
| A game where it guessed wrong               | Open an issue with the number and your taps   |

`npm run format`, `npm run lint` and `npm test` must pass, and the engine stays pure.

Star it, read a mind, ship a fix. That’s the move.

## License

[MIT](LICENSE) © 2026 ThreeIndex Solutions. Fonts (Outfit and Syne) are bundled under the SIL Open Font License.
