# FoodTrack — Claude Code Instructions

## Project Overview
A full-featured food & fitness tracking web app (similar to MyFitnessPal) built with vanilla HTML, CSS, and JavaScript. No build step required.

## Tech Stack
- **Frontend**: Vanilla JS, HTML5, CSS3 (no frameworks, no build tools)
- **Data**: In-memory state with localStorage persistence
- **Food search**: Open Food Facts public API (no key needed)
- **Exercise calories**: MET formula (Compendium of Physical Activities)
- **Dev server**: Node.js `http-server` or Python's built-in server

## File Structure
```
foodtrack/
├── CLAUDE.md          ← you are here
├── README.md          ← setup instructions
├── package.json       ← dev dependencies
├── index.html         ← app entry point (single-page)
├── src/
│   ├── style.css      ← all styles
│   ├── data.js        ← static data (exercise DB, presets, constants)
│   ├── state.js       ← app state + localStorage persistence
│   ├── utils.js       ← unit conversions, date helpers, formatters
│   ├── api.js         ← Open Food Facts API calls
│   ├── render/
│   │   ├── diary.js   ← diary tab rendering (meals, exercises, summary)
│   │   ├── weight.js  ← weight tab rendering
│   │   ├── progress.js← progress tab (charts)
│   │   ├── profile.js ← goals/profile tab
│   │   └── nav.js     ← date navigation + calendar
│   └── main.js        ← app init, tab switching, swipe/drag
└── public/
    └── favicon.svg    ← app icon
```

## Key Features
1. **Diary tab** — Log meals (Breakfast/Lunch/Dinner/Snacks) and exercises per day
2. **Weight tab** — Log daily weight in lbs, view history with trend chart
3. **Progress tab** — 7-day calorie bar chart, weight trend line, macro bars
4. **Goals tab** — BMR/TDEE calculator, macro breakdown sliders, calorie target

## Units
All user-facing units are **imperial**: lbs, ft/in. Internal calculations convert to metric (kg, cm) using standard formulas.

## State Shape
```js
state = {
  currentDateKey: String,      // e.g. "Mon Apr 21 2026"
  diary: {                     // keyed by dateKey
    [dateKey]: {
      meals: { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] },
      exercises: []
    }
  },
  goals: { calories, protein, carbs, fat, weightGoalLbs },
  profile: { age, sex, hFt, hIn, act, pPct, cPct, fPct, calMode },
  weightLog: [{ date, lbs }],
  // ephemeral UI state
  calendarOpen: Boolean,
  calendarViewDate: Date,
  exForm: { open, query, cat, selected, mins },
  weightForm: { open, val },
}
```

## Common Tasks for Claude Code

### Add a new feature
- UI changes go in the relevant `src/render/*.js` file
- New data/constants go in `src/data.js`
- State changes go in `src/state.js`
- Always call `saveState()` after mutating state if you want persistence

### Add a new meal category
In `src/data.js`, add to the `MEAL_NAMES` array.

### Add exercises to the database
In `src/data.js`, add objects to `EX_DB` with shape `{ name, icon, cat, met }`.

### Change units (metric/imperial toggle)
Unit conversion functions are in `src/utils.js`. A unit preference could be stored in `state.profile.units`.

### Add a new chart
Use the SVG pattern already in `src/render/progress.js` — generate SVG strings and inject with `innerHTML`.

### API rate limits
Open Food Facts is free and has no auth. Don't add API keys to this file. If adding a paid API (e.g. Nutritionix), store keys in a `.env` file and add `.env` to `.gitignore`.

## Running Locally
```bash
npm install
npm start
# → http://localhost:8080
```
Or with Python:
```bash
python3 -m http.server 8080
```

## Notes
- No build step — edit files and refresh the browser
- State persists in `localStorage` under key `foodtrack_v1`
- The app is fully offline-capable except for food search (requires internet for Open Food Facts)
- For the Android Capacitor build, see the README
