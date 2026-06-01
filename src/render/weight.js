// src/render/weight.js
import { getState, saveState, recalcExercises } from '../state.js';
import { fmtLbs } from '../utils.js';

export function renderWeight() {
  const state = getState();
  const log = state.weightLog;
  const wf = state.weightForm;
  const latest = log.length ? log[log.length - 1].lbs : null;
  const prev   = log.length > 1 ? log[log.length - 2].lbs : null;
  const diff   = latest && prev ? +(latest - prev).toFixed(1) : null;
  const goal   = state.goals.weightGoalLbs;
  const toGoal = latest ? +(latest - goal).toFixed(1) : null;
  const vals   = log.map(e => e.lbs);
  const minW = Math.min(...vals, goal) - 1;
  const maxW = Math.max(...vals, goal) + 1;
  const range = maxW - minW || 1;

  const spark = vals.slice(-7).map(v => {
    const h = Math.max(4, Math.round(((v - minW) / range) * 52));
    return `<div style="flex:1;height:${h}px;background:${v > goal ? '#E24B4A' : '#1D9E75'};border-radius:3px 3px 0 0;min-height:4px"></div>`;
  }).join('');

  const todayStr = new Date().toDateString();
  const loggedToday = log.find(e => e.date === todayStr);

  document.getElementById('weight-container').innerHTML = `
  <div class="card">
    <div style="padding:16px 14px 0">
      <div style="font-size:12px;font-weight:500;color:var(--text-secondary);text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px">Current weight</div>
      <div style="display:flex;align-items:flex-end;gap:6px;margin-bottom:4px">
        <span style="font-size:44px;font-weight:500;line-height:1">${latest ? fmtLbs(latest) : '—'}</span>
        <span style="font-size:16px;color:var(--text-secondary);margin-bottom:7px">lbs</span>
        ${diff !== null ? `<span style="font-size:13px;color:${diff > 0 ? '#E24B4A' : '#1D9E75'};margin-bottom:7px;margin-left:2px">${diff > 0 ? '+' + diff : diff} lbs</span>` : ''}
      </div>
      ${toGoal !== null ? `<div style="font-size:12px;color:var(--text-secondary);margin-bottom:12px">${Math.abs(toGoal)} lbs ${toGoal > 0 ? 'above' : 'below'} goal of ${fmtLbs(goal)} lbs</div>` : ''}
      <div style="display:flex;align-items:flex-end;gap:3px;height:58px;margin-bottom:4px">${spark}</div>
      <div style="font-size:10px;color:var(--text-tertiary);margin-bottom:14px">Last ${Math.min(7, vals.length)} entries</div>
    </div>
    ${wf.open ? `
    <div class="add-form open">
      <div style="font-size:13px;font-weight:500;margin-bottom:10px">Log today's weight</div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">
        <input style="width:110px;font-size:13px;padding:7px 10px;border:0.5px solid var(--border-md);border-radius:var(--radius-md);background:var(--bg-primary);color:var(--text-primary)"
          type="number" placeholder="e.g. 168.5" step="0.1" min="44" max="660"
          id="weight-input" value="${wf.val}" inputmode="decimal"
          oninput="FT.getState().weightForm.val = this.value" />
        <span style="font-size:13px;color:var(--text-secondary)">lbs</span>
      </div>
      ${wf.val && getState().diary ? `<div style="font-size:11px;padding:6px 10px;background:var(--bg-info);color:var(--text-info);border-radius:var(--radius-md);margin-bottom:10px">Exercise calories will update to use ${parseFloat(wf.val).toFixed(1)} lbs</div>` : ''}
      <div class="form-actions">
        <button class="btn-cancel" onclick="window._cancelWeight()">Cancel</button>
        <button class="btn-primary${wf.val ? ' ready' : ''}" onclick="window._logWeight()">Save weight</button>
      </div>
    </div>` : `
    <div class="card-footer">
      <button class="add-btn" onclick="window._openWeightForm()">${loggedToday ? '+ Update today\'s weight' : '+ Log today\'s weight'}</button>
    </div>`}
  </div>

  <div class="card">
    <div class="card-header">
      <span class="card-title">Weight history</span>
      <span class="card-sub">${log.length} entries</span>
    </div>
    ${[...log].reverse().map((e, i, arr) => {
      const pe = arr[i + 1];
      const d = pe ? +(e.lbs - pe.lbs).toFixed(1) : null;
      const isToday = e.date === todayStr;
      return `<div class="weight-log-row">
        <div style="flex:1"><div style="font-size:13px">${isToday ? 'Today' : new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div></div>
        <div style="text-align:right">
          <div style="font-size:14px;font-weight:500">${fmtLbs(e.lbs)} <span style="font-size:11px;font-weight:400;color:var(--text-secondary)">lbs</span></div>
          ${d !== null ? `<div style="font-size:11px;color:${d > 0 ? '#E24B4A' : '#1D9E75'}">${d > 0 ? '▲ +' + d : '▼ ' + d} lbs</div>` : ''}
        </div>
        <button class="del-btn" onclick="window._deleteWeight(${log.length - 1 - i})">×</button>
      </div>`;
    }).join('')}
  </div>`;
}

export function exposeWeightGlobals() {
  window._openWeightForm = () => { getState().weightForm = { open: true, val: '' }; renderWeight(); setTimeout(() => document.getElementById('weight-input')?.focus(), 50); };
  window._cancelWeight   = () => { getState().weightForm = { open: false, val: '' }; renderWeight(); };
  window._logWeight      = () => {
    const state = getState();
    const val = parseFloat(state.weightForm.val);
    if (!val || val < 44 || val > 660) return;
    const ts = new Date().toDateString();
    const idx = state.weightLog.findIndex(e => e.date === ts);
    if (idx >= 0) state.weightLog[idx].lbs = val;
    else state.weightLog.push({ date: ts, lbs: val });
    recalcExercises();
    state.weightForm = { open: false, val: '' };
    saveState();
    FT.render();
  };
  window._deleteWeight = (idx) => {
    getState().weightLog.splice(idx, 1);
    recalcExercises();
    saveState();
    FT.render();
  };
}
