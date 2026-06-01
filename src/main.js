import { loadState, saveState, getState } from './state.js';
import { TODAY_KEY, isFutureKey, shiftDay } from './utils.js';
import { renderDiary, exposeDiaryGlobals } from './render/diary.js';
import { renderWeight, exposeWeightGlobals } from './render/weight.js';
import { renderProgress } from './render/progress.js';
import { renderProfile, exposeProfileGlobals } from './render/profile.js';
import { renderDateNav, renderCalendar, exposeNavGlobals } from './render/nav.js';

export function render() {
  renderDateNav();
  renderCalendar();
  renderDiary();
  renderWeight();
  renderProgress();
  renderProfile();
}

export function renderDiaryFull(slideDir = 0) {
  renderDateNav();
  renderCalendar();
  renderDiary();
  if (slideDir !== 0) {
    const dir = slideDir > 0 ? '40px' : '-40px';
    ['summary-cards', 'meals-container', 'exercise-container'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.setProperty('--slide-dir', dir);
      el.classList.remove('diary-slide');
      void el.offsetWidth;
      el.classList.add('diary-slide');
    });
  }
}

export function navigateDay(offset) {
  const state = getState();
  const newKey = shiftDay(state.currentDateKey, offset);
  if (isFutureKey(newKey)) return;
  state.currentDateKey = newKey;
  state.calendarOpen = false;
  renderDiaryFull(offset);
}

export function selectDate(key) {
  if (isFutureKey(key)) return;
  const state = getState();
  state.currentDateKey = key;
  state.calendarOpen = false;
  renderDiaryFull(0);
}

export function switchTab(tabName, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(`tab-${tabName}`)?.classList.add('active');
  const state = getState();
  if (tabName !== 'diary') { state.calendarOpen = false; renderCalendar(); }
}

let toastTimer = null;
export function showToast(message = 'Saved') {
  const el = document.getElementById('save-toast');
  if (!el) return;
  const msg = el.querySelector('.toast-message');
  if (msg) msg.textContent = message;
  clearTimeout(toastTimer);
  el.classList.add('show');
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function initSwipe() {
  const diary = document.getElementById('tab-diary');
  if (!diary) return;
  let tsx = 0, tsy = 0, tst = 0;
  diary.addEventListener('touchstart', e => { tsx = e.touches[0].clientX; tsy = e.touches[0].clientY; tst = Date.now(); }, { passive: true });
  diary.addEventListener('touchend', e => {
    const dx = tsx - e.changedTouches[0].clientX;
    const dy = Math.abs(tsy - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 50 && dy < 80 && Date.now() - tst < 400) navigateDay(dx > 0 ? 1 : -1);
  }, { passive: true });
  let mdx = 0, md = false;
  diary.addEventListener('mousedown', e => { mdx = e.clientX; md = true; });
  diary.addEventListener('mouseup',   e => { if (!md) return; md = false; const dx = mdx - e.clientX; if (Math.abs(dx) > 80) navigateDay(dx > 0 ? 1 : -1); });
  diary.addEventListener('mouseleave', () => { md = false; });
}

function initCalendarDismiss() {
  document.addEventListener('click', e => {
    const state = getState();
    if (state.calendarOpen && !e.target.closest('#calendar-area') && !e.target.closest('.date-btn')) {
      state.calendarOpen = false;
      renderCalendar();
      renderDateNav();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();

  window.FT = { navigateDay, selectDate, switchTab, showToast, getState, saveState, render, renderDiaryFull };
  window.renderProfile = renderProfile;

  exposeDiaryGlobals();
  exposeWeightGlobals();
  exposeProfileGlobals();
  exposeNavGlobals();
  initSwipe();
  initCalendarDismiss();
  render();
});
