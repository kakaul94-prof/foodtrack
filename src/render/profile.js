import { getState, saveState, recalcExercises, currentDiary } from '../state.js';
import { calcBMR, calcBMI, bmiCategory, fmtLbs, fmtHeight, totalInches, lbsToKg, inchesToCm, macroGrams } from '../utils.js';
import { ACTIVITY_LEVELS, MACRO_PRESETS, MACRO_COLORS } from '../data.js';

export function renderProfile() {
  const state = getState();
  const p = state.profile;
  const wLbs = state.weightLog.length ? state.weightLog[state.weightLog.length - 1].lbs : 170;

  const bmr  = calcBMR(wLbs, p.hFt, p.hIn, p.age, p.sex);
  const act  = ACTIVITY_LEVELS.find(a => a.key === p.act) || ACTIVITY_LEVELS[2];
  const tdee = Math.round(bmr * act.mult);
  const calTarget = p.calMode === 'tdee' ? tdee : state.goals.calories;
  const grams = macroGrams(calTarget, p.pPct, p.cPct, p.fPct);
  const total = p.pPct + p.cPct + p.fPct;
  const bmi   = calcBMI(wLbs, p.hFt, p.hIn);
  const bc    = bmiCategory(bmi);

  // Donut chart
  const cx = 56, cy = 56, r = 44, sw = 14, circ = 2 * Math.PI * r;
  const arc = (pct, off, col) => {
    const len = (pct / 100) * circ;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${cx} ${cy})" opacity="0.9"/>`;
  };
  const pOff = 0, cOff = (p.pPct / 100) * circ, fOff = cOff + (p.cPct / 100) * circ;
  const donut = `
    <svg width="112" height="112" style="flex-shrink:0">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border)" stroke-width="${sw}"/>
      ${arc(p.pPct, pOff, MACRO_COLORS.protein)}
      ${arc(p.cPct, cOff, MACRO_COLORS.carbs)}
      ${arc(p.fPct, fOff, MACRO_COLORS.fat)}
      <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="18" font-weight="500" fill="var(--text-primary)">${calTarget.toLocaleString()}</text>
      <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="10" fill="var(--text-secondary)">kcal/day</text>
    </svg>`;

  const activePreset = Object.entries(MACRO_PRESETS).find(([, v]) => v.p === p.pPct && v.c === p.cPct && v.f === p.fPct);

  document.getElementById('profile-container').innerHTML = `

  <!-- Body stats -->
  <div class="profile-section">
    <div class="section-label">Body stats</div>
    <div class="card">
      <div class="prow">
        <div><div class="prow-label">Age</div><div class="prow-hint">Years</div></div>
        <div class="prow-right">
          <input class="pfield" type="number" value="${p.age}" min="10" max="100" step="1" inputmode="decimal"
            onchange="window._profField('age', parseInt(this.value)||30)" />
          <span class="punit">yrs</span>
        </div>
      </div>
      <div class="prow">
        <div><div class="prow-label">Sex</div><div class="prow-hint">Used for BMR calculation</div></div>
        <div class="prow-right">
          <select style="font-size:14px;font-weight:500;border:none;border-bottom:1.5px solid var(--border-md);background:none;color:var(--text-primary);padding:3px 4px;cursor:pointer"
            onchange="window._profField('sex', this.value)">
            <option value="male"   ${p.sex === 'male'   ? 'selected' : ''}>Male</option>
            <option value="female" ${p.sex === 'female' ? 'selected' : ''}>Female</option>
          </select>
        </div>
      </div>
      <div class="prow">
        <div><div class="prow-label">Height</div><div class="prow-hint">Used for BMI and calorie calculations</div></div>
        <div class="prow-right" style="gap:4px">
          <input class="pfield-sm" type="number" value="${p.hFt}" min="3" max="8" step="1" inputmode="decimal"
            onchange="window._profField('hFt', parseInt(this.value)||5)" />
          <span class="punit">ft</span>
          <input class="pfield-sm" type="number" value="${p.hIn}" min="0" max="11" step="1" inputmode="decimal"
            onchange="window._profField('hIn', parseInt(this.value)||0)" />
          <span class="punit">in</span>
        </div>
      </div>
      <div class="prow">
        <div><div class="prow-label">Current weight</div><div class="prow-hint">Or log from the Weight tab</div></div>
        <div class="prow-right">
          <input class="pfield" type="number" value="${fmtLbs(wLbs)}" min="44" max="660" step="0.1" inputmode="decimal"
            onchange="window._setCurrentWeight(parseFloat(this.value)||170)" />
          <span class="punit">lbs</span>
        </div>
      </div>
      <div class="prow" style="border-bottom:none">
        <div><div class="prow-label">Weight goal</div><div class="prow-hint">Your target weight</div></div>
        <div class="prow-right">
          <input class="pfield" type="number" value="${fmtLbs(state.goals.weightGoalLbs)}" min="44" max="660" step="0.1" inputmode="decimal"
            onchange="FT.getState().goals.weightGoalLbs = parseFloat(this.value)||165; renderProfile()" />
          <span class="punit">lbs</span>
        </div>
      </div>
      <div style="padding:10px 16px;border-top:0.5px solid var(--border)">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <div>
            <div style="font-size:12px;color:var(--text-secondary)">BMI</div>
            <div style="font-size:11px;color:var(--text-tertiary)">${fmtLbs(wLbs)} lbs · ${fmtHeight(p.hFt, p.hIn)} · lbs × 703 ÷ in²</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:22px;font-weight:500">${bmi}</span>
            <span class="bmi-badge" style="background:${bc.color}22;color:${bc.color}">${bc.label}</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Activity level -->
  <div class="profile-section">
    <div class="section-label">Activity level</div>
    <div class="card">
      <div class="activity-grid">
        ${ACTIVITY_LEVELS.map(a => `
          <div class="act-opt${p.act === a.key ? ' active' : ''}" onclick="window._profField('act','${a.key}')">
            <div class="act-name">${a.label}</div>
            <div class="act-desc">${a.desc}</div>
          </div>`).join('')}
      </div>
      <div class="tdee-box">
        <div>
          <div style="font-size:12px;color:var(--text-secondary)">Estimated TDEE</div>
          <div style="font-size:11px;color:var(--text-tertiary)">BMR ${bmr.toLocaleString()} kcal × ${act.mult}</div>
        </div>
        <div style="font-size:22px;font-weight:500">${tdee.toLocaleString()} <span style="font-size:12px;font-weight:400;color:var(--text-secondary)">kcal/day</span></div>
      </div>
    </div>
  </div>

  <!-- Calorie goal -->
  <div class="profile-section">
    <div class="section-label">Daily calorie goal</div>
    <div class="card">
      <div style="display:flex;border-bottom:0.5px solid var(--border)">
        ${[['manual','Set manually'],['tdee','Use TDEE']].map(([k, l]) => `
          <div style="flex:1;padding:10px 14px;cursor:pointer;${k==='manual'?'border-right:0.5px solid var(--border)':''}"
            onclick="window._profField('calMode','${k}')">
            <div style="display:flex;align-items:center;gap:6px">
              <div style="width:14px;height:14px;border-radius:50%;border:1.5px solid ${p.calMode===k?'var(--text-primary)':'var(--border-md)'};display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${p.calMode === k ? `<div style="width:7px;height:7px;border-radius:50%;background:var(--text-primary)"></div>` : ''}
              </div>
              <span style="font-size:13px;font-weight:${p.calMode===k?'500':'400'};color:${p.calMode===k?'var(--text-primary)':'var(--text-secondary)'}">${l}</span>
            </div>
          </div>`).join('')}
      </div>
      <div class="prow" style="border-bottom:none">
        <div>
          <div class="prow-label">Calorie target</div>
          <div class="prow-hint">${p.calMode === 'tdee' ? 'Auto-set from your TDEE' : 'Enter your daily target'}</div>
        </div>
        <div class="prow-right">
          <input class="pfield" type="number" value="${calTarget}"
            ${p.calMode === 'tdee' ? 'disabled style="opacity:.5;cursor:not-allowed"' : ''}
            min="500" max="10000" step="50" inputmode="decimal"
            onchange="FT.getState().goals.calories = parseInt(this.value)||2000; renderProfile()" />
          <span class="punit">kcal</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Macro breakdown -->
  <div class="profile-section">
    <div class="section-label">Macro breakdown</div>
    <div class="card">
      <div class="macro-visual">
        <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">Quick presets</div>
        <div class="preset-row">
          ${Object.entries(MACRO_PRESETS).map(([k, v]) => `
            <span class="preset-pill${activePreset && activePreset[0] === k ? ' active' : ''}" onclick="window._applyPreset('${k}')">
              ${v.label}<br><span style="font-size:10px;opacity:.7">P${v.p}% C${v.c}% F${v.f}%</span>
            </span>`).join('')}
        </div>

        <div class="donut-wrap">
          ${donut}
          <div class="donut-legend">
            ${[['pPct','protein','Protein',grams.protein],['cPct','carbs','Carbs',grams.carbs],['fPct','fat','Fat',grams.fat]].map(([pk, ck, l, gr]) => `
              <div class="legend-item">
                <div class="legend-dot" style="background:${MACRO_COLORS[ck]}"></div>
                <span style="font-size:13px;color:var(--text-secondary);flex:1">${l}</span>
                <span style="font-size:13px;font-weight:500;color:${MACRO_COLORS[ck]}">${p[pk]}%</span>
                <span style="font-size:11px;color:var(--text-secondary);margin-left:4px">· ${gr}g</span>
              </div>`).join('')}
          </div>
        </div>

        ${[
          { key: 'pPct', label: 'Protein',       color: '#1D9E75', kcalPer: 4 },
          { key: 'cPct', label: 'Carbohydrates', color: '#378ADD', kcalPer: 4 },
          { key: 'fPct', label: 'Fat',            color: '#BA7517', kcalPer: 9 },
        ].map(m => `
          <div class="slider-block">
            <div class="slider-header">
              <span class="slider-name">${m.label}</span>
              <span class="slider-vals">${p[m.key]}% · ${Math.round(calTarget * (p[m.key]/100) / m.kcalPer)}g · ${Math.round(calTarget * (p[m.key]/100))} kcal</span>
            </div>
            <input type="range" class="macro-slider" min="5" max="75" step="1" value="${p[m.key]}"
              style="background:linear-gradient(to right,${m.color} ${p[m.key]}%,var(--border) ${p[m.key]}%)"
              oninput="window._onMacroSlider('${m.key}', parseInt(this.value), this)" />
          </div>`).join('')}

        <div class="pct-warning ${total === 100 ? 'ok' : 'bad'}">
          ${total === 100 ? 'Macros add up to 100% ✓' : `Total: ${total}% — needs to equal 100% (${total > 100 ? total - 100 + ' over' : 100 - total + ' under'})`}
        </div>
      </div>
    </div>
  </div>

  <button class="save-btn" onclick="window._saveProfile()">Save &amp; apply goals</button>`;
}

export function exposeProfileGlobals() {
  window._profField = (key, val) => {
    getState().profile[key] = val;
    renderProfile();
  };

  window._setCurrentWeight = (val) => {
    const state = getState();
    const ts = new Date().toDateString();
    const idx = state.weightLog.findIndex(e => e.date === ts);
    if (idx >= 0) state.weightLog[idx].lbs = val;
    else state.weightLog.push({ date: ts, lbs: val });
    recalcExercises();
    renderProfile();
  };

  window._applyPreset = (key) => {
    const v = MACRO_PRESETS[key];
    const p = getState().profile;
    p.pPct = v.p; p.cPct = v.c; p.fPct = v.f;
    renderProfile();
  };

  window._onMacroSlider = (key, val, el) => {
    const p = getState().profile;
    const diff = val - p[key];
    p[key] = val;
    const others = key === 'pPct' ? ['cPct','fPct'] : key === 'cPct' ? ['pPct','fPct'] : ['pPct','cPct'];
    const big = p[others[0]] >= p[others[1]] ? others[0] : others[1];
    p[big] = Math.max(5, p[big] - diff);
    const tot = p.pPct + p.cPct + p.fPct;
    if (tot !== 100) p[big] += 100 - tot;
    const col = el.style.background.match(/#[0-9A-Fa-f]+/)[0];
    el.style.background = `linear-gradient(to right,${col} ${val}%,var(--border) ${val}%)`;
    renderProfile();
  };

  window._saveProfile = () => {
    const state = getState();
    const p = state.profile;
    const wLbs = state.weightLog.length ? state.weightLog[state.weightLog.length - 1].lbs : 170;
    const wKg = wLbs * 0.453592;
    const hCm = (p.hFt * 12 + p.hIn) * 2.54;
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
    recalcExercises();
    saveState();
    FT.render();
    FT.showToast('Goals saved and applied');
  };
}
