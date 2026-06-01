import { TODAY_KEY, dateKey } from './utils.js';
import { MEAL_NAMES } from './data.js';

const STORAGE_KEY = 'foodtrack_v1';

// ─── Default state ────────────────────────────────────────────────────────────

function makeEmptyDay() {
  return {
    meals: Object.fromEntries(MEAL_NAMES.map(m => [m, []])),
    exercises: [],
  };
}

function buildDefault() {
  const today = new Date();
  const diary = {};

  // Seed today with sample data
  diary[TODAY_KEY] = {
    meals: {
      Breakfast: [{ name: 'Oatmeal with banana', amount: 300, cal: 310, protein: 9, carbs: 58, fat: 5 }],
      Lunch: [
        { name: 'Grilled chicken breast', amount: 180, cal: 280, protein: 52, carbs: 0, fat: 6 },
        { name: 'Brown rice',             amount: 150, cal: 215, protein: 5,  carbs: 44, fat: 1 },
      ],
      Dinner: [],
      Snacks: [],
    },
    exercises: [],
  };

  // Seed a couple past days for the progress charts
  const d2 = dateKey(new Date(today - 2 * 864e5));
  diary[d2] = {
    meals: {
      Breakfast: [{ name: 'Eggs & toast',     amount: 200, cal: 320, protein: 18, carbs: 30, fat: 14 }],
      Lunch:     [{ name: 'Grilled salmon',   amount: 200, cal: 412, protein: 46, carbs: 0,  fat: 24 }],
      Dinner:    [{ name: 'Pasta primavera',  amount: 350, cal: 580, protein: 24, carbs: 78, fat: 16 }],
      Snacks:    [{ name: 'Greek yogurt',     amount: 150, cal: 130, protein: 15, carbs: 9,  fat: 2  }],
    },
    exercises: [{ name: 'Running (6 mph)', icon: '🏃', cat: 'Cardio', met: 9.8, duration: 30, cal: 317 }],
  };

  const d4 = dateKey(new Date(today - 4 * 864e5));
  diary[d4] = {
    meals: {
      Breakfast: [{ name: 'Protein shake',    amount: 400, cal: 280, protein: 35, carbs: 18, fat: 6  }],
      Lunch:     [{ name: 'Turkey wrap',      amount: 300, cal: 420, protein: 28, carbs: 44, fat: 14 }],
      Dinner:    [{ name: 'Chicken stir fry', amount: 400, cal: 510, protein: 38, carbs: 42, fat: 16 }],
      Snacks:    [],
    },
    exercises: [{ name: 'Weight training (moderate)', icon: '🏋️', cat: 'Strength', met: 5.0, duration: 45, cal: 290 }],
  };

  return {
    // Current diary date
    currentDateKey: TODAY_KEY,

    // Per-day food & exercise logs
    diary,

    // Daily nutrition goals
    goals: {
      calories:      2000,
      protein:       150,
      carbs:         220,
      fat:           65,
      weightGoalLbs: 165,
    },

    // User profile (used for TDEE / BMR)
    profile: {
      age:     30,
      sex:     'male',
      hFt:     5,
      hIn:     9,
      act:     'moderate',  // activity level key
      pPct:    30,          // protein %
      cPct:    40,          // carbs %
      fPct:    30,          // fat %
      calMode: 'manual',    // 'manual' | 'tdee'
    },

    // Weight log (most recent = current body weight for calorie calc)
    weightLog: [
      { date: new Date(today - 6 * 864e5).toDateString(), lbs: 172.8 },
      { date: new Date(today - 5 * 864e5).toDateString(), lbs: 172.1 },
      { date: new Date(today - 4 * 864e5).toDateString(), lbs: 171.5 },
      { date: new Date(today - 3 * 864e5).toDateString(), lbs: 170.9 },
      { date: new Date(today - 2 * 864e5).toDateString(), lbs: 170.1 },
      { date: new Date(today - 1 * 864e5).toDateString(), lbs: 169.7 },
    ],

    // ── Ephemeral UI state (not persisted) ──
    calendarOpen:    false,
    calendarViewDate: new Date(),

    exerciseForm: {
      open:     false,
      query:    '',
      category: 'All',
      selected: null,
      mins:     30,
    },

    weightForm: {
      open: false,
      val:  '',
    },

    // Food add forms — keyed by meal name, ephemeral
    foodForms: {},
  };
}

// ─── State singleton ──────────────────────────────────────────────────────────

let state = null;

export function getState() {
  return state;
}

export function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Merge saved persistent fields with fresh default (preserves UI state shape)
      const defaults = buildDefault();
      state = {
        ...defaults,
        goals:      { ...defaults.goals,   ...parsed.goals   },
        profile:    { ...defaults.profile, ...parsed.profile },
        diary:      { ...defaults.diary,   ...parsed.diary   },
        weightLog:  parsed.weightLog  ?? defaults.weightLog,
        currentDateKey: TODAY_KEY, // always start on today
      };
    } else {
      state = buildDefault();
    }
  } catch (e) {
    console.warn('Failed to load state from localStorage:', e);
    state = buildDefault();
  }
  return state;
}

export function saveState() {
  try {
    const toSave = {
      goals:     state.goals,
      profile:   state.profile,
      diary:     state.diary,
      weightLog: state.weightLog,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
  state = buildDefault();
}

// ─── Diary helpers ────────────────────────────────────────────────────────────

export function getDayDiary(key) {
  if (!state.diary[key]) {
    state.diary[key] = makeEmptyDay();
  }
  return state.diary[key];
}

export function currentDiary() {
  return getDayDiary(state.currentDateKey);
}

export function dayHasData(key) {
  if (!state.diary[key]) return false;
  const d = state.diary[key];
  const mealCal = Object.values(d.meals).flat().reduce((s, f) => s + f.cal, 0);
  return mealCal > 0 || d.exercises.length > 0;
}

// ─── Weight helpers ───────────────────────────────────────────────────────────

export function currentWeightLbs() {
  return state.weightLog.length ? state.weightLog[state.weightLog.length - 1].lbs : 170;
}

export function recalcAllExerciseCalories() {
  const { lbsToKg } = await import('./utils.js').catch(() => ({ lbsToKg: l => l * 0.453592 }));
  const kg = currentWeightLbs() * 0.453592;
  Object.values(state.diary).forEach(day => {
    day.exercises = day.exercises.map(e => ({
      ...e,
      cal: Math.round(e.met * kg * (e.duration / 60)),
    }));
  });
}

export function recalcExercises() {
  const kg = currentWeightLbs() * 0.453592;
  Object.values(state.diary).forEach(day => {
    day.exercises = day.exercises.map(e => ({
      ...e,
      cal: Math.round(e.met * kg * (e.duration / 60)),
    }));
  });
}

// ─── Goal helpers ─────────────────────────────────────────────────────────────

export function applyProfileToGoals() {
  const { calcBMR, lbsToKg, totalInches, inchesToCm, macroGrams } =
    await import('./utils.js').catch(() => null) ?? {};

  const p = state.profile;
  const wLbs = currentWeightLbs();
  const wKg = wLbs * 0.453592;
  const hIn = p.hFt * 12 + p.hIn;
  const hCm = hIn * 2.54;
  const bmr = p.sex === 'female'
    ? Math.round(10 * wKg + 6.25 * hCm - 5 * p.age - 161)
    : Math.round(10 * wKg + 6.25 * hCm - 5 * p.age + 5);
  const mults = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
  const tdee = Math.round(bmr * (mults[p.act] || 1.55));

  const cal = p.calMode === 'tdee' ? tdee : state.goals.calories;
  if (p.calMode === 'tdee') state.goals.calories = cal;

  state.goals.protein = Math.round(cal * (p.pPct / 100) / 4);
  state.goals.carbs   = Math.round(cal * (p.cPct / 100) / 4);
  state.goals.fat     = Math.round(cal * (p.fPct / 100) / 9);
}
