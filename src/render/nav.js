import { getState } from '../state.js';
import { TODAY_KEY, dayLabel, dayFullLabel, isFutureKey, dateKey } from '../utils.js';
import { MONTHS, DOWS } from '../data.js';
import { dayHasData } from '../state.js';

export function renderDateNav() {
  const state = getState();
  const isToday = state.currentDateKey === TODAY_KEY;

  document.getElementById('date-nav-area').innerHTML = `
    <div class="date-nav">
      <button class="nav-arrow" onclick="FT.navigateDay(-1)" title="Previous day">‹</button>
      <button class="nav-arrow" onclick="FT.navigateDay(1)" ${isToday ? 'disabled' : ''} title="Next day">›</button>
      <button class="date-btn" onclick="toggleCalendar()" title="Open calendar">
        <span class="date-main">${dayLabel(state.currentDateKey)}</span>
        <span class="date-sub">${dayFullLabel(state.currentDateKey)}</span>
      </button>
      <span class="streak-badge">🔥 12 days</span>
    </div>`;
}

export function renderCalendar() {
  const state = getState();
  const area = document.getElementById('calendar-area');
  if (!area) return;

  if (!state.calendarOpen) {
    area.innerHTML = '';
    return;
  }

  const vd = state.calendarViewDate;
  const yr = vd.getFullYear();
  const mo = vd.getMonth();
  const firstDay = new Date(yr, mo, 1).getDay();
  const daysInMonth = new Date(yr, mo + 1, 0).getDate();
  const today = new Date();
  const isMaxMonth = new Date(yr, mo + 1, 1) > today;
  const isThisMonth = yr === today.getFullYear() && mo === today.getMonth();

  let cells = '';
  for (let i = 0; i < firstDay; i++) {
    cells += `<div class="cal-day cal-empty"></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const cellDate = new Date(yr, mo, d);
    const key = dateKey(cellDate);
    const isFuture = cellDate > today;
    const isToday  = key === TODAY_KEY;
    const isSelected = key === state.currentDateKey;
    const hasDot = dayHasData(key);

    let cls = 'cal-day';
    if (isToday)    cls += ' cal-today';
    if (isSelected) cls += ' cal-selected';
    if (isFuture)   cls += ' cal-future';

    cells += `
      <div class="${cls}" onclick="FT.selectDate('${key}')">
        <span class="cal-day-num">${d}</span>
        <div class="cal-dot" style="visibility:${hasDot ? 'visible' : 'hidden'}"></div>
      </div>`;
  }

  const prevYr = mo === 0 ? yr - 1 : yr;
  const prevMo = mo === 0 ? 11 : mo - 1;
  const nextYr = mo === 11 ? yr + 1 : yr;
  const nextMo = mo === 11 ? 0 : mo + 1;

  area.innerHTML = `
    <div class="cal-dropdown">
      <div class="cal-month-header">
        <button class="cal-nav" onclick="calNavMonth(${prevYr}, ${prevMo})">‹</button>
        <span class="cal-month-label">${MONTHS[mo]} ${yr}</span>
        <button class="cal-nav" ${isMaxMonth ? 'disabled' : ''} onclick="calNavMonth(${nextYr}, ${nextMo})">›</button>
      </div>
      <div class="cal-grid">
        ${DOWS.map(d => `<div class="cal-dow">${d}</div>`).join('')}
        ${cells}
      </div>
      ${!isThisMonth ? `<button class="cal-today-btn" onclick="goToToday()">Go to today</button>` : ''}
    </div>`;
}

// ─── Inline handlers (attached to window via exposeNavGlobals) ────────────────

export function exposeNavGlobals() {
  window.toggleCalendar = () => {
    const state = getState();
    state.calendarOpen = !state.calendarOpen;
    renderDateNav();
    renderCalendar();
  };

  window.calNavMonth = (yr, mo) => {
    getState().calendarViewDate = new Date(yr, mo, 1);
    renderCalendar();
  };

  window.goToToday = () => {
    const state = getState();
    state.calendarViewDate = new Date();
    state.calendarOpen = false;
    FT.selectDate(TODAY_KEY);
  };
}
