/* ============================================================
 * filters.js — Filtry Smart Swipe (Odkrywaj i People) oraz wybór wieku
 * ============================================================ */

let pendingFilterGoal = 'Wszystkie';
let pendingFilterStatus = 'Wszystkie';
let activeAgePopover = null;

function selectFilterGoal(goal, btn) {
  selectSingle(btn);
  pendingFilterGoal = goal;
}

function selectFilterStatus(status, btn) {
  selectSingle(btn);
  pendingFilterStatus = status;
}

function applySmartFilter() {
  state.filterGoal = pendingFilterGoal;
  state.filterStatus = pendingFilterStatus;
  state.index = 0;
  state.discoverSlideIdx = 0;
  closeSheet('filter-sheet');
  renderDiscover();
  renderPeople();
  saveStateToStorage();
  const statusLabel = state.filterStatus !== 'Wszystkie' ? ` · ${state.filterStatus}` : '';
  showToast(`Filtr: ${state.filterGoal}${statusLabel}`);
}

function getFilteredProfiles() {
  const blockedSet = new Set(Array.isArray(state.blockedProfileIds) ? state.blockedProfileIds : []);
  return DEMO_PROFILES.filter(p => {
    if (blockedSet.has(p.id)) return false;
    if (state.preferredGenders.size > 0 && !state.preferredGenders.has(p.category)) return false;
    if (p.age < state.ageFrom || p.age > state.ageTo) return false;
    if (typeof p.distanceKm === 'number' && p.distanceKm > state.radiusKm) return false;
    if (state.filterGoal !== 'Wszystkie' && !p.goals.includes(state.filterGoal)) return false;
    if (state.filterStatus !== 'Wszystkie' && p.meetStatus !== state.filterStatus) return false;
    return true;
  });
}

function toggleGenderPref(gender, btn) {
  if (state.preferredGenders.has(gender)) {
    if (state.preferredGenders.size === 1) {
      showToast('Zostaw przynajmniej jedną kategorię osób');
      return;
    }
    state.preferredGenders.delete(gender);
    if (btn) btn.classList.remove('active');
  } else {
    state.preferredGenders.add(gender);
    if (btn) btn.classList.add('active');
  }
  state.index = 0;
  saveStateToStorage();
  renderDiscover();
  if (document.getElementById('view-people')?.classList.contains('active')) renderPeople();
}

function updateSearchRadius(val) {
  state.radiusKm = parseInt(val, 10) || 25;
  const distVal = document.getElementById('dist-val');
  if (distVal) distVal.textContent = `${state.radiusKm} km`;
  const mapPill = document.getElementById('map-radius-pill');
  if (mapPill) mapPill.textContent = `≤ ${state.radiusKm} km`;
  state.index = 0;
  saveStateToStorage();
  renderDiscover();
  renderMapSection();
  if (document.getElementById('view-people')?.classList.contains('active')) renderPeople();
}

function formatAgeLabel(age) {
  const mod10 = age % 10;
  const mod100 = age % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${age} lata`;
  return `${age} lat`;
}

function renderCustomAgeGrids() {
  const fromDisplay = document.getElementById('age-from-display');
  const toDisplay = document.getElementById('age-to-display');
  const fromGrid = document.getElementById('age-from-grid');
  const toGrid = document.getElementById('age-to-grid');
  if (!fromDisplay || !toDisplay || !fromGrid || !toGrid) return;

  fromDisplay.textContent = formatAgeLabel(state.ageFrom);
  toDisplay.textContent = formatAgeLabel(state.ageTo);

  let fromHtml = '';
  let toHtml = '';
  for (let age = 18; age <= 80; age += 1) {
    fromHtml += `<button type="button" class="age-grid-cell ${age === state.ageFrom ? 'active' : ''}" onclick="setCustomAge('from', ${age})">${age}</button>`;
    toHtml += `<button type="button" class="age-grid-cell ${age === state.ageTo ? 'active' : ''}" onclick="setCustomAge('to', ${age})">${age}</button>`;
  }
  fromGrid.innerHTML = fromHtml;
  toGrid.innerHTML = toHtml;
}

function toggleCustomAgeGrid(which) {
  const fromPanel = document.getElementById('age-from-panel');
  const toPanel = document.getElementById('age-to-panel');
  const fromTrig = document.getElementById('age-from-trigger');
  const toTrig = document.getElementById('age-to-trigger');
  if (!fromPanel || !toPanel) return;

  if (activeAgePopover === which) {
    activeAgePopover = null;
    fromPanel.classList.remove('open');
    toPanel.classList.remove('open');
    fromTrig.classList.remove('open');
    toTrig.classList.remove('open');
    return;
  }

  activeAgePopover = which;
  fromPanel.classList.toggle('open', which === 'from');
  toPanel.classList.toggle('open', which === 'to');
  fromTrig.classList.toggle('open', which === 'from');
  toTrig.classList.toggle('open', which === 'to');
  renderCustomAgeGrids();
}

function setCustomAge(which, val) {
  const num = parseInt(val, 10) || 18;
  if (which === 'from') {
    state.ageFrom = num;
    if (state.ageFrom > state.ageTo) state.ageTo = state.ageFrom;
  } else {
    state.ageTo = num;
    if (state.ageTo < state.ageFrom) state.ageFrom = state.ageTo;
  }
  activeAgePopover = null;
  const fromPanel = document.getElementById('age-from-panel');
  const toPanel = document.getElementById('age-to-panel');
  const fromTrig = document.getElementById('age-from-trigger');
  const toTrig = document.getElementById('age-to-trigger');
  if (fromPanel) fromPanel.classList.remove('open');
  if (toPanel) toPanel.classList.remove('open');
  if (fromTrig) fromTrig.classList.remove('open');
  if (toTrig) toTrig.classList.remove('open');

  renderCustomAgeGrids();
  state.index = 0;
  saveStateToStorage();
  renderDiscover();
  if (document.getElementById('view-people')?.classList.contains('active')) renderPeople();
  showToast(`Zakres wieku: ${state.ageFrom} – ${state.ageTo} lat`);
}

function initAgeSelectors() {
  renderCustomAgeGrids();
}
