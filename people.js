/* ============================================================
 * people.js — Zakładka People: siatka osób i podgląd profilu w bottom sheet
 * ============================================================ */

let activePeopleFilter = 'all';

function filterPeople(filterKey, btn) {
  if (btn) selectSingle(btn);
  activePeopleFilter = filterKey || 'all';
  renderPeople(activePeopleFilter);
}

function renderPeople(filterKey) {
  if (filterKey) activePeopleFilter = filterKey;
  const grid = document.getElementById('people-grid');
  const badgeEl = document.getElementById('people-count-badge');
  if (!grid) return;

  const basePool = getFilteredProfiles();
  let items = basePool;

  if (activePeopleFilter === 'online') {
    items = basePool.filter(p => Boolean(p.online));
  } else if (activePeopleFilter === 'tonight') {
    items = basePool.filter(p => p.meetStatus && p.meetStatus.toLowerCase().includes('wolny wieczór'));
  } else if (activePeopleFilter === 'ready') {
    items = basePool.filter(p => p.meetStatus && !p.meetStatus.toLowerCase().includes('tylko rozmowa'));
  } else if (activePeopleFilter === 'nearby') {
    items = basePool.filter(p => typeof p.distanceKm === 'number' && p.distanceKm <= 3);
  } else if (activePeopleFilter === 'shared') {
    items = basePool.filter(p => Array.isArray(p.tags) && p.tags.some(t => state.selectedInterests.has(t)));
  }

  if (badgeEl) {
    const onlineCount = basePool.filter(p => p.online).length;
    badgeEl.textContent = `${items.length} osób · ${onlineCount} online`;
  }

  if (!items.length) {
    grid.innerHTML = `
      <div style="grid-column:1 / -1;text-align:center;padding:36px 16px;">
        <p class="apple-muted" style="margin-bottom:12px;">Brak osób spełniających wybrany filtr.</p>
        <button type="button" class="chip-btn active" onclick="filterPeople('all', document.querySelector('[data-pfilter=\'all\']'))">Pokaż wszystkich</button>
      </div>
    `;
    return;
  }

  const renderTile = p => {
    const distLabel = typeof p.distanceKm === 'number' ? `${p.distanceKm} km` : p.location.split('·')[0].trim();
    const sharedCount = Array.isArray(p.tags) ? p.tags.filter(t => state.selectedInterests.has(t)).length : 0;
    const subtitle = activePeopleFilter === 'shared' && sharedCount > 0
      ? `${sharedCount} wspólne pasje`
      : (p.meetStatus || p.goals[0]);

    return `
      <article class="people-tile" onclick="openProfileDetails('${p.id}')">
        <img src="${p.photo}" alt="${escapeHtml(p.name)}" />
        ${p.online
          ? `<span class="people-online-pill"><span class="people-filter-dot" style="width:6px;height:6px;"></span>Online</span>`
          : `<span class="people-online-pill recent">${escapeHtml(p.lastActive || 'Niedawno')}</span>`}
        <span class="match-badge">${escapeHtml(distLabel)}</span>
        <div class="people-tile-scrim"></div>
        <div class="people-tile-info">
          <div class="people-tile-name">${escapeHtml(p.name)}, ${p.age}</div>
          <div class="people-tile-goal">${escapeHtml(subtitle)}</div>
        </div>
      </article>
    `;
  };
  const left = items.filter((_, i) => i % 2 === 0).map(renderTile).join('');
  const right = items.filter((_, i) => i % 2 === 1).map(renderTile).join('');
  grid.innerHTML = `<div class="people-col">${left}</div><div class="people-col people-col-right">${right}</div>`;
}

function openProfileDetails(id) {
  const p = DEMO_PROFILES.find(x => x.id === id);
  if (!p) return;
  const contentEl = document.getElementById('pm-content');
  if (!contentEl) return;

  contentEl.innerHTML = `
    <div class="sheet-header">
      <h2 style="margin:0;font-size:22px;font-weight:700;">${escapeHtml(p.name)}, ${p.age}</h2>
      <button class="glass-btn" type="button" aria-label="Zamknij profil" onclick="closeSheet('profile-sheet')">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <img src="${p.photo}" alt="${escapeHtml(p.name)}" style="width:100%;height:220px;object-fit:cover;border-radius:22px;margin-bottom:14px;cursor:zoom-in;" onclick="openProfilePhotoGallery('${p.id}', 0)" />
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
      <p class="apple-muted" style="margin:0;">${escapeHtml(p.location)}</p>
      ${p.meetStatus ? `<button type="button" class="meet-status-pill ${getMeetStatusToneClass(p.meetStatus)}" style="cursor:pointer;" onclick="reactToProfileElement('${p.id}', 'Status gotowości', '${escapeHtml(p.meetStatus)}')"><span class="meet-status-dot"></span>${escapeHtml(p.meetStatus)}</button>` : ''}
    </div>
    <p style="font-size:14px;line-height:1.55;margin:0 0 14px;">${escapeHtml(p.bio)}</p>
    <div style="margin-bottom:14px;">
      <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Podstawowe informacje</div>
      ${renderBasicsPillsHtml(p.basics)}
    </div>
    <div style="margin-bottom:14px;">
      <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Ulubiona muzyka</div>
      ${renderMediaCardsHtml(p.music, 'music', 'pm-music', p.id)}
    </div>
    <div style="margin-bottom:14px;">
      <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Ulubione filmy</div>
      ${renderMediaCardsHtml(p.movies, 'movie', 'pm-movie', p.id)}
    </div>
    <div style="margin-bottom:14px;">
      <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Cele znajomości</div>
      <div class="chip-group" style="margin-top:0;">${p.goals.map(g => `<span class="chip-btn active">${escapeHtml(g)}</span>`).join('')}</div>
    </div>
    <div>
      <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-transform:uppercase;margin-bottom:6px;">Zainteresowania</div>
      <div class="chip-group" style="margin-top:0;">${p.tags.map(t => `<button type="button" class="tag-chip" style="cursor:pointer;" onclick="reactToProfileElement('${p.id}', 'Zainteresowanie', '${escapeHtml(t)}')">${escapeHtml(t)}</button>`).join('')}</div>
    </div>
  `;
  openSheet('profile-sheet');
}
