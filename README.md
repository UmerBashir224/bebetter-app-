# BeBetter

A calm, glossy daily companion for Muslims who want to grow a little every day.

- **Today**: progress ring, verse of the day, five daily prayers checklist, habit tracker with streaks
- **Dhikr**: tasbih counter (after-salah 33/33/34 or single phrases) and 20 duas from the Quran
- **Focus**: focus timer with presets, breaks, a chime and a log of sessions
- **Review**: weekly stats, best day, habit that needs attention, reflection prompts, 5-week heat map
- **Theme**: eight palettes, any custom colour, light/dark/auto

It installs to the home screen ("Add to Home Screen" on iPhone, "Install app" on Android and desktop Chrome) and works offline. All data stays on the device in the browser's local storage.

## Project layout

```
public/
  index.html             markup
  styles.css             all styles (glass cards, palettes, animations)
  app.js                 app logic
  data/verses.js         daily verses
  data/duas.js           duas
  manifest.webmanifest   install settings
  sw.js                  offline cache
  icons/                 app icons
.github/workflows/pages.yml   deploys public/ to GitHub Pages on every push to main
```

No build step: it's plain HTML, CSS and JavaScript.

## Run locally

```bash
cd public && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Sources

Quranic text and the Sahih International English translation come from the [quran-json](https://github.com/risan/quran-json) package. Fonts: Manrope and Amiri Quran from Google Fonts.
