import { getState, currentDiary, saveState } from '../state.js';
import { searchFoods } from '../api.js';
import { EX_DB, EX_CATS, MEAL_NAMES } from '../data.js';
import { metCalories, fmtLbs } from '../utils.js';

// ─── Summary cards ────────────────────────────────────────────────────────────

export function renderSummary() {
  const state = getState();
  const diary = currentDiary();
  const g = state.goals;

  let cal = 0, protein = 0, carbs = 0, fat = 0;
  Object.values(diary.meals).forEach(foods =>
    foods.forEach(f => { cal += f.cal; protein += f.protein; carbs += f.carbs; fat += f.fat; })
  );
  const burned = diary.exercises.reduce((s, e) => s + e.cal, 0);
  const net    = cal - burned;
  const rem    = Math.max(0, g.calories - net);
  const pct    = Math.min(100, Math.round(net / g.calories * 100));

  const cards = [
    { label: 'goal',      value: g.calories.toLocaleString(), sub: 'kcal target',  color: '#888780', pct: null },
    { label: 'eaten',     value: cal.toLocaleString(),         sub: 'food logged',  color: '#1D9E75', pct },
    { label: 'burned',    value: burned.toLocaleString(),      sub: 'from exercise',color: '#BA7517', pct: null },
    { label: 'remaining', value: rem.toLocaleString(),         sub: 'net kcal left',color: rem > 0 ? '#378ADD' : '#E24B4A', pct: null },
  ];

  document.getElementById('summary-cards').innerHTML = cards.map(c => `
    <div class="metric-card">
      <div class="metric-label">${c.label}</div>
      <div class="metric-value">${c.value}</div>
      <div class="metric-sub">${c.sub}</div>
      ${c.pct !== null ? `<div class="progress-bar"><div class="progress-fill" style="width:${c.pct}%;background:${c.color}"></div></div>` : ''}
    </div>`).join('');
}

// ─── Meals ────────────────────────────────────────────────────────────────────

export function renderMeals() {
  const state = getState();
  const diary = currentDiary();
  const ff = state.foodForms;

  document.getElementById('meals-container').innerHTML = MEAL_NAMES.map(meal => {
    const foods = diary.meals[meal] || [];
    const mealCal = Math.round(foods.reduce((s, f) => s + f.cal, 0));
    const fs = ff[meal] || {};

    return `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${meal}</span>
        <span class="card-sub">${mealCal} kcal</span>
      </div>
      ${foods.map((f, i) => `
        <div class="food-row">
          <div class="food-info">
            <div class="food-name">${f.name}</div>
            <div class="food-meta">${f.amount}g · P:${f.protein}g C:${f.carbs}g F:${f.fat}g</div>
          </div>
          <div class="food-kcal">${Math.round(f.cal)}</div>
          <button class="del-btn" onclick="window._removeFood('${meal}', ${i})">×</button>
        </div>`).join('')}
      ${buildFoodForm(meal, fs)}
      <div class="card-footer">
        <button class="add-btn" onclick="window._openFoodForm('${meal}')">+ Add food</button>
      </div>
    </div>`;
  }).join('');
}

function buildFoodForm(meal, fs) {
  const sel = fs.selected;
  const amt = fs.amount || 100;
  const cCal = sel ? Math.round(sel.kcal100 * amt / 100) : 0;
  const isReady = sel || (fs.manualOpen && fs.manualName);

  return `
  <div class="add-form${fs.open ? ' open' : ''}">
    <div class="search-wrap">
      <span class="search-icon">🔍</span>
      <input class="search-input" type="text" placeholder="Search food database…"
        value="${(fs.query || '').replace(/"/g, '&quot;')}"
        oninput="window._onFoodSearch('${meal}', this.value)" autocomplete="off" />
    </div>
    <div class="search-results${fs.resultsHtml ? ' visible' : ''}">${fs.resultsHtml || ''}</div>

    ${sel ? `
    <div class="sel-box">
      <div class="sel-top">
        <div style="flex:1">
          <div style="font-size:13px;font-weight:500">${sel.name}</div>
          <div style="font-size:11px;color:var(--text-secondary)">per 100g</div>
        </div>
        <button style="background:none;border:none;cursor:pointer;font-size:13px;color:var(--text-secondary)"
          onclick="window._clearFoodSelection('${meal}')">Change</button>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
        ${[['kcal', Math.round(sel.kcal100)], ['P', Math.round(sel.p100)+'g'], ['C', Math.round(sel.c100)+'g'], ['F', Math.round(sel.f100)+'g']]
          .map(([l,v]) => `<span class="macro-pill">${l}: ${v}</span>`).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:12px;color:var(--text-secondary)">Serving</span>
        <input style="width:80px;font-size:13px;padding:6px 8px;border:0.5px solid var(--border-md);border-radius:var(--radius-md);background:var(--bg-primary);color:var(--text-primary);text-align:center"
          type="number" min="1" value="${amt}" inputmode="decimal"
          oninput="window._onAmountChange('${meal}', this.value)" />
        <span style="font-size:12px;color:var(--text-secondary)">g</span>
        <span style="font-size:13px;font-weight:500;margin-left:auto">${cCal} kcal</span>
      </div>
    </div>` : ''}

    <span class="manual-toggle" onclick="window._toggleManual('${meal}')">
      ${fs.manualOpen ? '▾ hide manual entry' : '▸ enter macros manually'}
    </span>
    <div class="manual-fields${fs.manualOpen ? ' open' : ''}">
      <div style="margin-bottom:6px">
        <input style="width:100%;font-size:12px;padding:6px 8px;border:0.5px solid var(--border-md);border-radius:var(--radius-md);background:var(--bg-primary);color:var(--text-primary)"
          type="text" placeholder="Food name" id="mname-${meal}"
          value="${(fs.manualName || '').replace(/"/g, '&quot;')}"
          oninput="window._onManualChange('${meal}')" />
      </div>
      <div class="manual-grid">
        ${['kcal','protein g','carbs g','fat g'].map((ph, i) => {
          const keys = ['manualCal','manualProt','manualCarb','manualFat'];
          const ids  = ['mcal','mprot','mcarb','mfat'];
          return `<input type="number" placeholder="${ph}" id="${ids[i]}-${meal}"
            value="${fs[keys[i]] || ''}" inputmode="decimal"
            style="font-size:12px;padding:6px 8px;border:0.5px solid var(--border-md);border-radius:var(--radius-md);background:var(--bg-primary);color:var(--text-primary)"
            oninput="window._onManualChange('${meal}')" />`;
        }).join('')}
      </div>
    </div>

    <div class="form-actions">
      <button class="btn-cancel" onclick="window._closeFoodForm('${meal}')">Cancel</button>
      <button class="btn-primary${isReady ? ' ready' : ''}" onclick="window._addFood('${meal}')">Add to ${meal}</button>
    </div>
  </div>`;
}

// ─── Exercise ─────────────────────────────────────────────────────────────────

export function renderExercise() {
  const state = getState();
  const diary = currentDiary();
  const ef = state.exerciseForm;
  const burned = diary.exercises.reduce((s, e) => s + e.cal, 0);
  const wLbs = state.weightLog.length ? state.weightLog[state.weightLog.length - 1].lbs : 170;
  const mins = ef.mins || 30;
  const sel = ef.selected;

  const results = EX_DB.filter(e => {
    const matchCat = ef.category === 'All' || e.cat === ef.category;
    const q = ef.query.toLowerCase().trim();
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q);
    return matchCat && matchQ;
  }).slice(0, 12);

  document.getElementById('exercise-container').innerHTML = `
  <div class="card">
    <div class="card-header">
      <span class="card-title">Exercise</span>
      <span style="font-size:12px;color:var(--amber)">${burned > 0 ? '−' + burned.toLocaleString() + ' kcal' : ''}</span>
    </div>
    ${diary.exercises.map((e, i) => `
      <div class="food-row">
        <div style="width:32px;height:32px;border-radius:50%;background:var(--bg-secondary);display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0">${e.icon}</div>
        <div class="food-info">
          <div class="food-name">${e.name}</div>
          <div class="food-meta">${e.duration} min · ${e.cal} kcal (${fmtLbs(wLbs)} lbs)</div>
        </div>
        <div class="food-kcal" style="color:var(--amber)">−${e.cal}</div>
        <button class="del-btn" onclick="window._removeExercise(${i})">×</button>
      </div>`).join('')}

    ${ef.open ? `
    <div class="add-form open">
      <div class="search-wrap">
        <span class="search-icon">🔍</span>
        <input class="search-input" type="text" placeholder="Search exercises…" id="ex-search-input"
          value="${ef.query.replace(/"/g, '&quot;')}"
          oninput="window._onExSearch(this.value)" autocomplete="off" />
      </div>
      <div class="cat-filters">
        ${EX_CATS.map(c => `<span class="cat-chip${ef.category === c ? ' active' : ''}" onclick="window._setExCat('${c}')">${c}</span>`).join('')}
      </div>

      ${!sel ? `
      <div class="search-results${results.length ? ' visible' : ''}">
        ${results.map(e => `
          <div class="result-item" onclick="window._selectExercise('${e.name}')">
            <span style="font-size:16px;width:24px;text-align:center">${e.icon}</span>
            <div style="flex:1">
              <div class="result-name">${e.name}</div>
              <div class="result-meta">${e.cat}</div>
            </div>
            <div class="result-badge">MET ${e.met} · ~${metCalories(e.met, wLbs, 30)} kcal/30min</div>
          </div>`).join('')}
      </div>` : ''}

      ${sel ? `
      <div class="sel-box">
        <div class="sel-top">
          <span style="font-size:18px">${sel.icon}</span>
          <div>
            <div style="font-size:14px;font-weight:500">${sel.name}</div>
            <div style="font-size:11px;color:var(--text-secondary)">${sel.cat} · MET ${sel.met}</div>
          </div>
          <button style="margin-left:auto;background:none;border:none;cursor:pointer;font-size:13px;color:var(--text-secondary)"
            onclick="window._clearExSelection()">Change</button>
        </div>
        <div class="sel-fields">
          <input type="number" placeholder="Duration (min)" value="${mins}" min="1" max="600" inputmode="decimal"
            oninput="window._setExMins(this.value)" />
          <div style="display:flex;align-items:center;gap:6px;padding:7px 10px;border:0.5px solid var(--border);border-radius:var(--radius-md);background:var(--bg-secondary)">
            <span style="font-size:12px;color:var(--text-secondary)">Body weight</span>
            <span style="font-size:13px;font-weight:500;margin-left:auto">${fmtLbs(wLbs)} lbs</span>
          </div>
        </div>
        <div class="cal-preview">
          <span style="font-size:12px;color:var(--text-secondary)">${mins} min · MET ${sel.met} · ${fmtLbs(wLbs)} lbs</span>
          <span style="font-size:16px;font-weight:500;color:var(--amber)">−${metCalories(sel.met, wLbs, mins)} kcal</span>
        </div>
        <div class="cal-note">${sel.met} × ${(wLbs * 0.453592).toFixed(1)} kg × ${(mins/60).toFixed(2)} h = ${metCalories(sel.met, wLbs, mins)} kcal</div>
      </div>` : ''}

      <div class="form-actions">
        <button class="btn-cancel" onclick="window._closeExForm()">Cancel</button>
        <button class="btn-primary${sel ? ' ready' : ''}" onclick="window._addExercise()">Log exercise</button>
      </div>
    </div>` : ''}

    <div class="card-footer">
      <button class="add-btn" onclick="window._openExForm()">+ Add exercise</button>
    </div>
  </div>`;
}

// ─── Wire up window handlers ──────────────────────────────────────────────────

const searchTimers = {};

export function exposeDiaryGlobals() {
  // Food form handlers
  window._openFoodForm = (meal) => {
    const state = getState();
    if (!state.foodForms[meal]) state.foodForms[meal] = {};
    state.foodForms[meal].open = true;
    renderMeals();
    setTimeout(() => document.querySelector(`#meals-container input[placeholder="Search food database…"]`)?.focus(), 50);
  };

  window._closeFoodForm = (meal) => {
    getState().foodForms[meal] = {};
    renderMeals();
  };

  window._clearFoodSelection = (meal) => {
    const fs = getState().foodForms[meal] || {};
    fs.selected = null; fs.query = '';
    renderMeals();
  };

  window._toggleManual = (meal) => {
    const state = getState();
    if (!state.foodForms[meal]) state.foodForms[meal] = {};
    state.foodForms[meal].manualOpen = !state.foodForms[meal].manualOpen;
    renderMeals();
  };

  window._onFoodSearch = (meal, val) => {
    const state = getState();
    if (!state.foodForms[meal]) state.foodForms[meal] = {};
    state.foodForms[meal].query = val;
    state.foodForms[meal].selected = null;
    clearTimeout(searchTimers[meal]);
    if (val.trim().length < 2) { state.foodForms[meal].resultsHtml = ''; renderMeals(); return; }
    searchTimers[meal] = setTimeout(async () => {
      try {
        const foods = await searchFoods(val);
        if (!state.foodForms[meal]) return;
        state.foodForms[meal].resultsHtml = foods.length === 0
          ? `<div class="result-empty">No results. Try manual entry below.</div>`
          : foods.map(f => {
              const enc = encodeURIComponent(JSON.stringify(f));
              return `<div class="result-item" onclick="window._selectFood('${meal}','${enc}')">
                <div style="flex:1">
                  <div class="result-name">${f.name}${f.brand ? `<span style="font-size:11px;color:var(--text-secondary);margin-left:4px">· ${f.brand}</span>` : ''}</div>
                  <div class="result-meta">${Math.round(f.kcal100)} kcal · P:${Math.round(f.p100)}g C:${Math.round(f.c100)}g F:${Math.round(f.f100)}g per 100g</div>
                </div>
              </div>`;
            }).join('');
        renderMeals();
      } catch (e) {
        if (!state.foodForms[meal]) return;
        state.foodForms[meal].resultsHtml = `<div class="result-empty">Search failed. Use manual entry below.</div>`;
        renderMeals();
      }
    }, 450);
  };

  window._selectFood = (meal, enc) => {
    try {
      const food = JSON.parse(decodeURIComponent(enc));
      const state = getState();
      if (!state.foodForms[meal]) state.foodForms[meal] = {};
      state.foodForms[meal].selected = food;
      state.foodForms[meal].amount = 100;
      state.foodForms[meal].query = food.name;
      state.foodForms[meal].resultsHtml = '';
      renderMeals();
    } catch (e) {}
  };

  window._onAmountChange = (meal, val) => {
    const state = getState();
    if (!state.foodForms[meal]) return;
    state.foodForms[meal].amount = parseFloat(val) || 100;
    renderMeals();
  };

  window._onManualChange = (meal) => {
    const state = getState();
    if (!state.foodForms[meal]) state.foodForms[meal] = {};
    const fs = state.foodForms[meal];
    fs.manualName = document.getElementById(`mname-${meal}`)?.value || '';
    fs.manualCal  = document.getElementById(`mcal-${meal}`)?.value  || '';
    fs.manualProt = document.getElementById(`mprot-${meal}`)?.value || '';
    fs.manualCarb = document.getElementById(`mcarb-${meal}`)?.value || '';
    fs.manualFat  = document.getElementById(`mfat-${meal}`)?.value  || '';
    renderMeals();
  };

  window._addFood = (meal) => {
    const state = getState();
    const fs = state.foodForms[meal] || {};
    let entry;
    if (fs.selected) {
      const s = fs.selected, amt = fs.amount || 100;
      entry = {
        name: s.name, amount: amt,
        cal:     Math.round(s.kcal100 * amt / 100),
        protein: Math.round(s.p100    * amt / 100),
        carbs:   Math.round(s.c100    * amt / 100),
        fat:     Math.round(s.f100    * amt / 100),
      };
    } else if (fs.manualOpen && fs.manualName) {
      entry = {
        name:    fs.manualName, amount: 1,
        cal:     parseFloat(fs.manualCal)  || 0,
        protein: parseFloat(fs.manualProt) || 0,
        carbs:   parseFloat(fs.manualCarb) || 0,
        fat:     parseFloat(fs.manualFat)  || 0,
      };
    } else return;

    currentDiary().meals[meal].push(entry);
    state.foodForms[meal] = {};
    saveState();
    // Re-render diary (imported lazily to avoid circular)
    import('../main.js').then(m => m.renderDiaryFull());
  };

  window._removeFood = (meal, idx) => {
    currentDiary().meals[meal].splice(idx, 1);
    saveState();
    import('../main.js').then(m => m.renderDiaryFull());
  };

  // Exercise handlers
  window._openExForm = () => {
    getState().exerciseForm.open = true;
    renderExercise();
    setTimeout(() => document.getElementById('ex-search-input')?.focus(), 50);
  };

  window._closeExForm = () => {
    getState().exerciseForm = { open: false, query: '', category: 'All', selected: null, mins: 30 };
    renderExercise();
  };

  window._onExSearch = (val) => {
    const ef = getState().exerciseForm;
    ef.query = val; ef.selected = null;
    renderExercise();
  };

  window._setExCat = (cat) => {
    getState().exerciseForm.category = cat;
    renderExercise();
  };

  window._selectExercise = (name) => {
    const ef = getState().exerciseForm;
    ef.selected = EX_DB.find(e => e.name === name);
    ef.query = name;
    renderExercise();
  };

  window._clearExSelection = () => {
    getState().exerciseForm.selected = null;
    renderExercise();
  };

  window._setExMins = (val) => {
    getState().exerciseForm.mins = parseInt(val) || 30;
    renderExercise();
  };

  window._addExercise = () => {
    const state = getState();
    const ef = state.exerciseForm;
    if (!ef.selected) return;
    const wLbs = state.weightLog.length ? state.weightLog[state.weightLog.length - 1].lbs : 170;
    const mins = ef.mins || 30;
    currentDiary().exercises.push({
      name: ef.selected.name, icon: ef.selected.icon,
      cat: ef.selected.cat, met: ef.selected.met,
      duration: mins, cal: metCalories(ef.selected.met, wLbs, mins),
    });
    state.exerciseForm = { open: false, query: '', category: 'All', selected: null, mins: 30 };
    saveState();
    import('../main.js').then(m => m.renderDiaryFull());
  };

  window._removeExercise = (idx) => {
    currentDiary().exercises.splice(idx, 1);
    saveState();
    import('../main.js').then(m => m.renderDiaryFull());
  };
}

// ─── Combined diary render ────────────────────────────────────────────────────

export function renderDiary() {
  renderSummary();
  renderMeals();
  renderExercise();
}
