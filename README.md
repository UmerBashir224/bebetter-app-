# BeBetter

A calm, glossy daily companion for Muslims who want to grow a little every day.

- **First run**: pick your city and a few habits, or restore a backup
- **Today**: prayer times with a live countdown to the next prayer, progress ring, five daily prayers checklist (marks late prayers), habits on chosen days with streaks, mood check-in and a daily journal prompt, verse of the day
- **Dhikr**: tasbih counter (after-salah 33/33/34 or single phrases) and 20 duas from the Quran
- **Review**: weekly stats and insights, milestone badges with progress to the next ones, 14-day mood chart, journal history, reflection prompts, 5-week heat map
- **Settings**: city for prayer times (search or use location), calculation method and Asr time, eight palettes, any custom colour, light/dark/auto

Prayer times are calculated on the device from the city's coordinates (Muslim World League, ISNA, Egypt, Umm al-Qura, Karachi, Gulf and Singapore methods, Standard or Hanafi Asr, angle-based rule for high latitudes). No prayer-time service is called.

It installs to the home screen ("Add to Home Screen" on iPhone, "Install app" on Android and desktop Chrome) and works offline. All data stays on the device in the browser's local storage, and Settings can export it to a JSON file and import it again.

## Project layout

```
public/
  index.html             markup
  styles.css             all styles (glass cards, palettes, animations)
  app.js                 app logic
  prayer-times.js        prayer time maths
  backup.js              reads and checks backup files
  fonts/                 Manrope and Amiri Quran
  data/verses.js         daily verses
  data/duas.js           duas
  data/cities.js         cities for prayer times
  manifest.webmanifest   install settings
  sw.js                  offline cache
  icons/                 app icons
tests/                   unit tests and reference times
.github/workflows/test.yml    runs the tests
.github/workflows/pages.yml   deploys public/ to GitHub Pages on every push to main
```

No build step: it's plain HTML, CSS and JavaScript.

## Tests

```bash
npm test
```

Needs Node 22 or later and no packages. The prayer times are checked in nine cities against the US Naval Observatory (sunrise, noon, sunset) and Aladhan (Fajr, Asr, Isha). GitHub Actions runs the tests on every push.

## Run locally

```bash
cd public && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Sources

Quranic text and the Sahih International English translation come from the [quran-json](https://github.com/risan/quran-json) package. The wording is unchanged; its open tanween marks (U+0657, U+065E, U+0656) are re-encoded as U+08F0, U+08F1, U+08F2, which the Amiri Quran font expects. Fonts: Manrope and Amiri Quran, both under the SIL Open Font License (licences in `public/fonts/`), served from the app so nothing loads from Google.
