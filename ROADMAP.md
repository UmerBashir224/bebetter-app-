# Portfolio roadmap

From a review on 31 Dec 2026, using Vercel's Web Interface Guidelines skill and Lighthouse
(performance 91, accessibility 92, best practices 100).

## Step 1: make it public and focused
- [ ] Public link: make the GitHub repo public (turns on the Pages workflow) or deploy the zip to Netlify
- [ ] Remove the calorie counter (or switch it off by default)
- [ ] Remove or shrink the focus timer
- [ ] Park the widget draft (`widget/`): it only runs inside the Claude app
- [ ] Replace sample data with a short first-run setup: pick your city, pick 2 or 3 habits
- [x] Export and import a JSON backup in Settings
- [x] Accessibility: give the bottom nav buttons names screen readers can read on phones, add a `<main>` landmark
- [x] Food sheet: `overscroll-behavior: contain`
- [x] Serve fonts from the app instead of Google Fonts (blocks first paint by about 0.85 s)
- [ ] Quran text: 47 words in the verses and duas show the wrong tanween mark (or an empty box), because the source encodes open tanween as U+0657, U+065E, U+0656 and Amiri Quran expects U+08F0, U+08F1, U+08F2

## Step 2: code a reviewer can read
- [ ] Split `public/app.js` into readable files: prayer maths, storage and sync, one file per screen
- [ ] Format and comment the code
- [ ] Unit tests: prayer times against known timetables (London, Makkah, New York, Sydney)
- [ ] One Playwright smoke test, run in GitHub Actions on every push

## Step 3: presentation
- [ ] README with screenshots and a GIF
- [ ] Short case study: the problem, offline-first, on-device prayer maths, why no framework, how Quran text was sourced
- [ ] TikTok script and demo recording

## Skills
- Recommended: `npx skills add vercel-labs/agent-skills@web-design-guidelines`
- For step 2: anthropics/skills `webapp-testing`
- For polish: anthropics/skills `frontend-design`
