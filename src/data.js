// ─── Static Data ─────────────────────────────────────────────────────────────

export const MEAL_NAMES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
];
export const DOWS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

export const MACRO_COLORS = {
  protein: '#1D9E75',
  carbs:   '#378ADD',
  fat:     '#BA7517',
};

export const ACTIVITY_LEVELS = [
  { key: 'sedentary', label: 'Sedentary',         desc: 'Little or no exercise', mult: 1.2   },
  { key: 'light',     label: 'Lightly active',     desc: '1–3 days/week',         mult: 1.375 },
  { key: 'moderate',  label: 'Moderately active',  desc: '3–5 days/week',         mult: 1.55  },
  { key: 'active',    label: 'Very active',         desc: '6–7 days/week',         mult: 1.725 },
];

export const MACRO_PRESETS = {
  balanced:    { p: 30, c: 40, f: 30, label: 'Balanced'     },
  lowcarb:     { p: 35, c: 25, f: 40, label: 'Low carb'     },
  highprotein: { p: 40, c: 35, f: 25, label: 'High protein' },
  keto:        { p: 25, c:  5, f: 70, label: 'Keto'         },
};

export const EX_DB = [
  // Cardio
  { name: 'Running (5 mph)',           icon: '🏃', cat: 'Cardio',    met: 8.3  },
  { name: 'Running (6 mph)',           icon: '🏃', cat: 'Cardio',    met: 9.8  },
  { name: 'Running (7 mph)',           icon: '🏃', cat: 'Cardio',    met: 11.0 },
  { name: 'Running (8 mph)',           icon: '🏃', cat: 'Cardio',    met: 11.8 },
  { name: 'Running (10 mph)',          icon: '🏃', cat: 'Cardio',    met: 14.5 },
  { name: 'Jogging (light)',           icon: '🏃', cat: 'Cardio',    met: 6.0  },
  { name: 'Walking (2 mph)',           icon: '🚶', cat: 'Cardio',    met: 2.5  },
  { name: 'Walking (3 mph)',           icon: '🚶', cat: 'Cardio',    met: 3.5  },
  { name: 'Walking (3.5 mph)',         icon: '🚶', cat: 'Cardio',    met: 4.3  },
  { name: 'Walking uphill',            icon: '🚶', cat: 'Cardio',    met: 5.3  },
  { name: 'Hiking',                    icon: '🥾', cat: 'Cardio',    met: 5.3  },
  { name: 'Backpacking',               icon: '🎒', cat: 'Cardio',    met: 7.0  },
  { name: 'Cycling (< 10 mph)',        icon: '🚴', cat: 'Cardio',    met: 4.0  },
  { name: 'Cycling (12–14 mph)',       icon: '🚴', cat: 'Cardio',    met: 8.0  },
  { name: 'Cycling (16–19 mph)',       icon: '🚴', cat: 'Cardio',    met: 12.0 },
  { name: 'Stationary bike (light)',   icon: '🚴', cat: 'Cardio',    met: 5.5  },
  { name: 'Spinning class',            icon: '🚴', cat: 'Cardio',    met: 8.5  },
  { name: 'Elliptical (moderate)',     icon: '🔄', cat: 'Cardio',    met: 5.0  },
  { name: 'Elliptical (vigorous)',     icon: '🔄', cat: 'Cardio',    met: 7.5  },
  { name: 'Rowing machine (moderate)', icon: '🚣', cat: 'Cardio',    met: 7.0  },
  { name: 'Rowing machine (vigorous)', icon: '🚣', cat: 'Cardio',    met: 8.5  },
  { name: 'Stair climbing',            icon: '🪜', cat: 'Cardio',    met: 8.8  },
  { name: 'Jump rope (moderate)',      icon: '🪢', cat: 'Cardio',    met: 10.0 },
  { name: 'Jump rope (fast)',          icon: '🪢', cat: 'Cardio',    met: 12.3 },
  { name: 'Aerobics (low impact)',     icon: '💃', cat: 'Cardio',    met: 5.0  },
  { name: 'Aerobics (high impact)',    icon: '💃', cat: 'Cardio',    met: 7.3  },
  { name: 'Zumba',                     icon: '💃', cat: 'Cardio',    met: 6.5  },
  // HIIT
  { name: 'HIIT (general)',            icon: '⚡', cat: 'HIIT',      met: 8.0  },
  { name: 'HIIT (vigorous)',           icon: '⚡', cat: 'HIIT',      met: 10.0 },
  { name: 'CrossFit',                  icon: '⚡', cat: 'HIIT',      met: 8.0  },
  { name: 'Burpees',                   icon: '⚡', cat: 'HIIT',      met: 8.0  },
  { name: 'Box jumps',                 icon: '⚡', cat: 'HIIT',      met: 7.0  },
  { name: 'Battle ropes',              icon: '⚡', cat: 'HIIT',      met: 9.0  },
  { name: 'Kettlebell swings',         icon: '⚡', cat: 'HIIT',      met: 7.0  },
  { name: 'Circuit training',          icon: '⚡', cat: 'HIIT',      met: 7.5  },
  // Strength
  { name: 'Weight training (light)',   icon: '🏋️', cat: 'Strength', met: 3.0  },
  { name: 'Weight training (moderate)',icon: '🏋️', cat: 'Strength', met: 5.0  },
  { name: 'Weight training (vigorous)',icon: '🏋️', cat: 'Strength', met: 6.0  },
  { name: 'Powerlifting',              icon: '🏋️', cat: 'Strength', met: 6.0  },
  { name: 'Bodyweight exercises',      icon: '💪', cat: 'Strength',  met: 3.8  },
  { name: 'Push-ups',                  icon: '💪', cat: 'Strength',  met: 3.8  },
  { name: 'Pull-ups',                  icon: '💪', cat: 'Strength',  met: 4.0  },
  { name: 'Squats (bodyweight)',       icon: '💪', cat: 'Strength',  met: 3.5  },
  { name: 'Deadlifts',                 icon: '🏋️', cat: 'Strength', met: 6.0  },
  { name: 'Bench press',               icon: '🏋️', cat: 'Strength', met: 5.0  },
  // Water
  { name: 'Swimming (leisurely)',      icon: '🏊', cat: 'Water',     met: 5.8  },
  { name: 'Swimming (moderate)',       icon: '🏊', cat: 'Water',     met: 6.0  },
  { name: 'Swimming (vigorous)',       icon: '🏊', cat: 'Water',     met: 9.8  },
  { name: 'Water aerobics',            icon: '🏊', cat: 'Water',     met: 4.0  },
  { name: 'Kayaking',                  icon: '🛶', cat: 'Water',     met: 5.0  },
  { name: 'Surfing',                   icon: '🏄', cat: 'Water',     met: 3.0  },
  // Sports
  { name: 'Basketball (game)',         icon: '🏀', cat: 'Sports',    met: 8.0  },
  { name: 'Soccer',                    icon: '⚽', cat: 'Sports',    met: 7.0  },
  { name: 'Tennis (singles)',          icon: '🎾', cat: 'Sports',    met: 8.0  },
  { name: 'Tennis (doubles)',          icon: '🎾', cat: 'Sports',    met: 5.0  },
  { name: 'Volleyball (beach)',        icon: '🏐', cat: 'Sports',    met: 8.0  },
  { name: 'Badminton',                 icon: '🏸', cat: 'Sports',    met: 5.5  },
  { name: 'Golf (walking)',            icon: '⛳', cat: 'Sports',    met: 4.8  },
  { name: 'Baseball / softball',       icon: '⚾', cat: 'Sports',    met: 5.0  },
  { name: 'Ice skating',               icon: '⛸️', cat: 'Sports',   met: 5.5  },
  { name: 'Rock climbing',             icon: '🧗', cat: 'Sports',    met: 7.5  },
  { name: 'Martial arts / MMA',        icon: '🥋', cat: 'Sports',    met: 10.0 },
  { name: 'Boxing (sparring)',         icon: '🥊', cat: 'Sports',    met: 7.8  },
  // Mind-Body
  { name: 'Yoga (gentle)',             icon: '🧘', cat: 'Mind-Body', met: 2.5  },
  { name: 'Yoga (vinyasa)',            icon: '🧘', cat: 'Mind-Body', met: 4.0  },
  { name: 'Yoga (hot / Bikram)',       icon: '🧘', cat: 'Mind-Body', met: 4.0  },
  { name: 'Pilates (mat)',             icon: '🧘', cat: 'Mind-Body', met: 3.0  },
  { name: 'Pilates (reformer)',        icon: '🧘', cat: 'Mind-Body', met: 3.5  },
  { name: 'Tai chi',                   icon: '🧘', cat: 'Mind-Body', met: 3.0  },
  { name: 'Stretching',                icon: '🧘', cat: 'Mind-Body', met: 2.3  },
  // Everyday
  { name: 'Dancing (general)',         icon: '💃', cat: 'Everyday',  met: 4.8  },
  { name: 'Dancing (vigorous)',        icon: '💃', cat: 'Everyday',  met: 7.0  },
  { name: 'Gardening',                 icon: '🌱', cat: 'Everyday',  met: 3.5  },
  { name: 'Shoveling snow',            icon: '❄️', cat: 'Everyday',  met: 6.0  },
  { name: 'Mowing lawn',              icon: '🌿', cat: 'Everyday',  met: 4.5  },
  { name: 'Moving / carrying boxes',  icon: '📦', cat: 'Everyday',  met: 5.0  },
];

export const EX_CATS = ['All', ...[...new Set(EX_DB.map(e => e.cat))]];
