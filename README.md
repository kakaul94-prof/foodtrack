# FoodTrack

A full-featured food & fitness tracker built with vanilla HTML/CSS/JS — no framework, no build step.

## Features
- 🍽️ Log meals across Breakfast, Lunch, Dinner, and Snacks
- 🔍 Search 5M+ foods via the **Open Food Facts** database (no API key needed)
- 🏋️ Log exercises with calorie burn calculated via the MET formula
- ⚖️ Track daily weight in lbs with trend charts
- 📊 Progress charts: 7-day calories, weight trend, macros vs. goal
- 🎯 Goals page: BMR/TDEE calculator, macro sliders, calorie target
- 📅 Swipe left/right to change days, tap the date to open a calendar picker
- 💾 All data persists in `localStorage`

## Quick Start

### Option 1: npm (recommended)
```bash
npm install
npm start
# → opens http://localhost:8080
```

### Option 2: Python
```bash
python3 -m http.server 8080
# → http://localhost:8080
```

### Option 3: Any static file server
Serve the project root as a static site. No backend required.

## Working with Claude Code

This project is structured for easy modification with Claude Code:

```bash
# Start Claude Code in the project directory
claude

# Example prompts:
# "Add a water intake tracker to the diary tab"
# "Add a barcode scanner for food lookup"
# "Add a dark mode toggle"
# "Export diary data as CSV"
# "Add a notes field to each day"
```

See `CLAUDE.md` for the full architecture guide and common task patterns.

## Project Structure

```
foodtrack/
├── index.html              ← single HTML shell + all CSS vars
├── src/
│   ├── data.js             ← exercise DB, macro presets, constants
│   ├── state.js            ← app state + localStorage
│   ├── utils.js            ← unit conversions, date helpers
│   ├── api.js              ← Open Food Facts search
│   ├── main.js             ← init, tab switching, swipe
│   └── render/
│       ├── diary.js        ← meals + exercise logging UI
│       ├── weight.js       ← weight log UI
│       ├── progress.js     ← charts
│       ├── profile.js      ← goals/profile form
│       └── nav.js          ← date nav bar + calendar
├── CLAUDE.md               ← Claude Code architecture guide
└── package.json
```

## Android (Capacitor)

To build an Android APK:

```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
# then: Build → Build APK(s) in Android Studio
```

## Data

All data is stored in your browser's `localStorage` under the key `foodtrack_v1`. To reset:
```js
localStorage.removeItem('foodtrack_v1');
location.reload();
```

## Tech

- **No framework** — vanilla JS with ES modules
- **No build step** — edit and refresh
- **Food data** — [Open Food Facts](https://world.openfoodfacts.org/) (CC BY-SA)
- **Exercise data** — [Compendium of Physical Activities](https://sites.google.com/site/compendiumofphysicalactivities/)
- **Calorie formula** — Mifflin-St Jeor BMR + activity multiplier for TDEE; MET × kg × hours for exercise
