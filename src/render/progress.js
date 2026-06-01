import { getState, currentDiary } from '../state.js';
import { TODAY_KEY, dateKey, fmtLbs } from '../utils.js';

export function renderProgress() {
  renderCalorieChart();
  renderWeightChart();
  renderMacroChart();
}

function renderCalorieChart() {
  const state = getState();
  const keys = Object.keys(state.diary).sort((a, b) => new Date(a) - new Date(b)).slice(-7);
  const cals = keys.map(k => {
    const d = state.diary[k];
    return d ? Math.round(Object.values(d.meals).flat().reduce((s, f) => s + f.cal, 0)) : 0;
  });
  const maxCal = Math.max(...cals, state.goals.calories, 1);
  const labels = keys.map(k => {
    const d = new Date(k);
    return dateKey(d) === TODAY_KEY ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
  });

  document.getElementById('week-chart').innerHTML = cals.map((v, i) => `
    <div class="week-col">
      <div class="week-num">${v > 0 ? v.toLocaleString() : ''}</div>
      <div class="week-bar-track">
        <div class="week-bar-fill" style="height:${Math.round(v / maxCal * 100)}%;background:${v > state.goals.calories ? '#E24B4A' : '#1D9E75'}"></div>
      </div>
      <div class="week-day">${labels[i]}</div>
    </div>`).join('');
}

function renderWeightChart() {
  const state = getState();
  const wlog = state.weightLog.slice(-8);
  const container = document.getElementById('weight-trend-chart');

  if (wlog.length < 2) {
    container.innerHTML = '<div style="padding:16px;font-size:13px;color:var(--text-secondary);text-align:center">Log at least 2 entries to see your trend</div>';
    return;
  }

  const wvals = wlog.map(e => e.lbs);
  const goal  = state.goals.weightGoalLbs;
  const minW  = Math.min(...wvals, goal) - 1;
  const maxW  = Math.max(...wvals, goal) + 1;
  const range = maxW - minW || 1;
  const W = 580, H = 80, pad = 24;

  const pts = wvals.map((v, i) => ({
    x: pad + (i / (wvals.length - 1)) * (W - pad * 2),
    y: H - pad - ((v - minW) / range) * (H - pad * 2),
    v,
  }));
  const goalY = H - pad - ((goal - minW) / range) * (H - pad * 2);
  const pathD = pts.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="overflow:visible">
      <line x1="${pad}" y1="${goalY}" x2="${W - pad}" y2="${goalY}" stroke="#378ADD" stroke-width="1" stroke-dasharray="4,3" opacity="0.5"/>
      <text x="${W - pad + 4}" y="${goalY + 4}" font-size="10" fill="#378ADD" opacity="0.7">goal</text>
      <path d="${pathD}" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linejoin="round"/>
      ${pts.map((p, i) => `
        <circle cx="${p.x}" cy="${p.y}" r="4" fill="#1D9E75"/>
        <text x="${p.x}" y="${p.y - 8}" font-size="10" fill="var(--text-secondary)" text-anchor="middle">${fmtLbs(p.v)}</text>
        <text x="${p.x}" y="${H - 6}" font-size="9" fill="var(--text-tertiary)" text-anchor="middle">
          ${new Date(wlog[i].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </text>`).join('')}
    </svg>`;
}

function renderMacroChart() {
  const state = getState();
  const diary = currentDiary();
  let protein = 0, carbs = 0, fat = 0;
  Object.values(diary.meals).flat().forEach(f => { protein += f.protein; carbs += f.carbs; fat += f.fat; });

  const bars = [
    { label: 'Protein', val: Math.round(protein), goal: state.goals.protein, color: '#1D9E75' },
    { label: 'Carbs',   val: Math.round(carbs),   goal: state.goals.carbs,   color: '#378ADD' },
    { label: 'Fat',     val: Math.round(fat),      goal: state.goals.fat,     color: '#BA7517' },
  ];

  document.getElementById('macro-bars').innerHTML = bars.map(b => `
    <div class="macro-row">
      <div class="macro-label">${b.label}</div>
      <div class="macro-track">
        <div class="macro-fill" style="width:${Math.min(100, Math.round(b.val / Math.max(b.goal, 1) * 100))}%;background:${b.color}"></div>
      </div>
      <div class="macro-val">${b.val}g / ${b.goal}g</div>
    </div>`).join('');
}
