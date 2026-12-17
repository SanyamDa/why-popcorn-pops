# Why popcorn pops

An interactive explainer, built as an original 8-bit arcade game. Every kernel is a sealed can of water. Run the burner under a pan of 40 kernels, watch the steam pressure build inside each one, and try to pop the whole bag without burning it. Then find out what actually makes the "pop" sound.

**Play it:** https://sanyamda.github.io/why-popcorn-pops/

## What's inside

- **Stage 1: The pan** (the main interactive).
  - Each kernel has its own moisture, hull and burst pressure.
  - Its steam pressure follows the measured vapour-pressure curve of water (IAPWS-IF97), and the burst pressures are fitted to a published oven test.
  - A HUD shows temperature, pressure, the popped / unpopped / burnt counts and your score.
  - Try the fresh, stale and leaky bags. It works with buttons or the keyboard.
- **The steam gauge:** guess how much hotter a kernel must get if its hull were twice as strong.
- **A frame-by-frame slow-motion pop,** including the starch "leg" that launches the kernel.
- **"Where's the pop?":** a predict-then-reveal question about the sound.
- **Moisture chart** of measured data.
- **Optional pop sound,** made in code with the Web Audio API. It's off by default.

All the pixel art is original and drawn in code. There are no image or audio files.

## Built with

- Plain HTML, CSS and JavaScript. No frameworks, libraries or build step.
- Fonts: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) and [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk), from Google Fonts (SIL Open Font License).
- Written with help from Claude, Anthropic's AI assistant.

## How to run it

Open `index.html` in a browser. Or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Files

| File | What it does |
|---|---|
| `index.html` | The page and all its text |
| `styles.css` | The arcade look |
| `model.js` | The physics: kernel heating, vapour pressure, bursting |
| `stage.js` | The pan game |
| `sprites.js` | Pixel art and the pixel font, drawn in code |
| `extras.js` | The smaller interactives |
| `FACTS.md` | Every claim on the page and its source |

## Credits and sources

Every claim on the page is sourced in [`FACTS.md`](FACTS.md), and the sources are also listed at the bottom of the page. The main ones:

- Virot & Ponomarenko (2015), "Popcorn: critical temperature, jump and sound", *Journal of the Royal Society Interface*
- Byrd & Perona (2005), "Kinetics of popping of popcorn", *Cereal Chemistry*
- Wu & Schwartzberg (1994), on vapour pressure in puffing
- Hong & Both (2001) and Quinn, Hong & Both (2005), on popcorn size
- IAPWS-IF97: the vapour-pressure curve of water
- The Popcorn Board

## License

[MIT](LICENSE)
