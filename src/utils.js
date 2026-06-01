// ─── Unit conversions ────────────────────────────────────────────────────────

export const lbsToKg = (lbs) => lbs * 0.453592;
export const inchesToCm = (inches) => inches * 2.54;
export const kgToLbs = (kg) => kg / 0.453592;
export const cmToInches = (cm) => cm / 2.54;

export const fmtLbs = (lbs) => parseFloat(lbs).toFixed(1);
export const totalInches = (ft, inch) => ft * 12 + inch;
export const fmtHeight = (ft, inch) => `${ft}' ${inch}"`;

// BMI (imperial): lbs × 703 ÷ inches²
export const calcBMI = (weightLbs, heightFt, heightIn) => {
  const h = totalInches(heightFt, heightIn);
  return h > 0 ? +((weightLbs * 703) / (h * h)).toFixed(1) : 0;
};

export const bmiCategory = (bmi) => {
  if (bmi < 18.5) return { label: 'Underweight',  color: '#378ADD' };
  if (bmi < 25)   return { label: 'Normal weight', color: '#1D9E75' };
  if (bmi < 30)   return { label: 'Overweight',    color: '#BA7517' };
  return             { label: 'Obese',            color: '#E24B4A' };
};

// Mifflin-St Jeor BMR (converts imperial inputs → metric internally)
export const calcBMR = (weightLbs, heightFt, heightIn, age, sex) => {
  const wKg = lbsToKg(weightLbs);
  const hCm = inchesToCm(totalInches(heightFt, heightIn));
  const base = 10 * wKg + 6.25 * hCm - 5 * age;
  return Math.round(sex === 'female' ? base - 161 : base + 5);
};

// MET formula: kcal = MET × weight(kg) × time(h)
export const metCalories = (met, weightLbs, durationMins) => {
  return Math.round(met * lbsToKg(weightLbs) * (durationMins / 60));
};

// Macro grams from calories and percentage split
export const macroGrams = (calories, pPct, cPct, fPct) => ({
  protein: Math.round(calories * (pPct / 100) / 4),
  carbs:   Math.round(calories * (cPct / 100) / 4),
  fat:     Math.round(calories * (fPct / 100) / 9),
});

// ─── Date helpers ─────────────────────────────────────────────────────────────

const _today = new Date();
_today.setHours(0, 0, 0, 0);

export const TODAY = _today;

export const dateKey = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toDateString();
};

export const TODAY_KEY = dateKey(TODAY);

export const parseKey = (k) => new Date(k);

export const isFutureKey = (k) => new Date(k) > TODAY;

export const dayLabel = (k) => {
  const d = new Date(k);
  const diff = Math.round((d - TODAY) / 864e5);
  if (diff === 0)  return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff >= -6 && diff < 0) return d.toLocaleDateString('en-US', { weekday: 'long' });
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

export const dayFullLabel = (k) =>
  new Date(k).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

export const fmtShortDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export const shiftDay = (k, n) => {
  const d = new Date(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
};

// ─── Number helpers ───────────────────────────────────────────────────────────

export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
