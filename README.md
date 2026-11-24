# Random Decision Maker

A small, dependency-free JavaScript web app for settling decisions: flip a coin, roll dice, or spin a wheel of your own options. Everything runs in your browser.

## Features

- **Coin flip** with a running Heads/Tails tally.
- **Dice roller:** 1 to 6 dice, with d4, d6, d8, d10, d12, d20, or d100, and a running total.
- **Spin the wheel:** type your options (one per line), spin, and get a winner. Optionally remove each winner so you can build an order or split tasks.
- **Recent results** list of your last 10 outcomes.
- Fair randomness from the browser's secure generator (`crypto.getRandomValues`), mobile friendly, dark mode, and reduced-motion support.

## Usage

No install or build step. Keep the three files together and either:

1. Open `index.html` in any browser, or
2. Host it free with **GitHub Pages**: *Settings → Pages → Deploy from branch → `main` / root*.

## Project structure

```
random-decision-maker/
├── index.html   # page structure
├── style.css    # styling (light and dark mode)
├── script.js    # all the logic: coin, dice, wheel, history
├── README.md
└── LICENSE
```

## How the wheel works

The winner is chosen first with an unbiased random number. The wheel then animates and lands on that option, so the result is always fair no matter how the spin looks.

## Ideas for improvement

- Add sound effects.
- Save your option lists in `localStorage`.
- Add weighted options, such as "Pizza x2".

## License

MIT, see [LICENSE](LICENSE).
