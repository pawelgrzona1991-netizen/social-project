/* ============================================================
 * utils.js — Narzędzia wspólne: escapeHtml, toast, sheets, switchTab, podstawowe informacje
 * ============================================================ */

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2100);
}

let authToastTimer = null;
function showAuthToast(msg) {
  const banner = document.getElementById('toast-banner');
  const text = document.getElementById('toast-text');
  if (!banner || !text) {
    showToast(msg);
    return;
  }
  text.textContent = msg;
  banner.classList.remove('hidden');
  clearTimeout(authToastTimer);
  authToastTimer = setTimeout(() => {
    banner.classList.add('hidden');
  }, 3200);
}

function openSheet(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeSheet(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

function selectSingle(btn) {
  if (!btn || !btn.parentElement) return;
  btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function getNowTime() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function formatRemaining(ms) {
  if (ms <= 0) return 'Wygasła';
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}

function getMeetStatusToneClass(statusText) {
  if (!statusText) return 'status-ready';
  if (statusText.includes('Wolny wieczór')) return 'status-tonight';
  if (statusText.includes('weekend')) return 'status-weekend';
  if (statusText.includes('Tylko rozmowa')) return 'status-calm';
  return 'status-ready';
}

function switchTab(tab) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const targetView = document.getElementById('view-' + tab);
  if (targetView) targetView.classList.add('active');

  const topBar = document.getElementById('main-top-bar');
  if (topBar) topBar.classList.toggle('profile-hidden', tab === 'profile');

  if (typeof closeMeetStatusDropdown === 'function') closeMeetStatusDropdown();
  document.querySelectorAll('.dock-btn').forEach(n => n.classList.toggle('active', n.dataset.tab === tab));

  if (tab === 'people' && typeof renderPeople === 'function') renderPeople();
  if (tab === 'chats' && typeof renderMatches === 'function') renderMatches();
  if (tab === 'map' && typeof renderMapSection === 'function') renderMapSection();
  if (tab === 'profile' && typeof renderInterests === 'function') renderInterests();
}

function renderBasicsPillsHtml(basics) {
  if (!basics) return '';
  const rows = [
    { val: basics.height, icon: '<path d="M12 3v18M9 6h6M9 12h4M9 18h6"/>' },
    { val: basics.weight, icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2 2"/>' },
    { val: basics.orientation, icon: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
    { val: basics.role, icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' },
    { val: basics.smoking, icon: '<path d="M2 16h16v3H2zM20 16h2v3h-2zM18 12c0-2-2-2-2-4"/>' },
    { val: basics.drinking, icon: '<path d="M8 22h8M12 15v7M6 3h12l-1.5 7.5a4.5 4.5 0 0 1-9 0L6 3z"/>' },
    { val: basics.pets, icon: '<circle cx="12" cy="14" r="4"/><circle cx="7" cy="9" r="1.5"/><circle cx="17" cy="9" r="1.5"/><circle cx="10" cy="6.5" r="1.3"/><circle cx="14" cy="6.5" r="1.3"/>' },
    { val: basics.zodiac, icon: '<polygon points="12 2 14.8 8.5 22 9.2 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.2 9.2 8.5 12 2"/>' }
  ].filter(x => Boolean(x.val));

  return `<div class="basics-pills-grid">${rows.map(r => `
    <span class="basic-pill">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${r.icon}</svg>
      <span>${escapeHtml(r.val)}</span>
    </span>
  `).join('')}</div>`;
}
