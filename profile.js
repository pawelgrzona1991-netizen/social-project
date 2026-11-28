/* ============================================================
 * profile.js — Zakładka Profil: status gotowości, weryfikacja/plan, zdjęcia, muzyka, filmy, zainteresowania, podgląd
 * ============================================================ */

function setMyBasicOption(key, val, btn) {
  selectSingle(btn);
  state.myBasics[key] = val;
  saveStateToStorage();
  showToast(`Zaktualizowano: ${val}`);
}

function updateVerificationAndPlanUI() {
  const verifyBtn = document.getElementById('profile-verify-badge-btn');
  const verifyText = document.getElementById('profile-verify-badge-text');
  const heroTick = document.getElementById('profile-hero-verified-tick');
  if (verifyBtn && verifyText) {
    verifyBtn.className = `verify-status-pill ${state.isVerified ? 'verified' : 'unverified'}`;
    verifyText.textContent = state.isVerified ? 'Profil zweryfikowany' : 'Niezweryfikowany';
  }
  if (heroTick) {
    heroTick.style.display = state.isVerified ? 'inline-flex' : 'none';
  }

  const planBtn = document.getElementById('profile-plan-badge-btn');
  const planText = document.getElementById('profile-plan-badge-text');
  const heroMeta = document.getElementById('profile-hero-meta');
  const isPro = state.subscriptionPlan === 'pro';
  if (planBtn && planText) {
    planBtn.className = `plan-badge ${isPro ? 'pro' : 'free'}`;
    planText.textContent = isPro ? 'Plan Płatny · PRO' : 'Plan Darmowy';
  }
  if (heroMeta) {
    const city = (heroMeta.textContent || 'Warszawa').split('·')[0].trim();
    heroMeta.textContent = `${city} · ${isPro ? 'Plan Płatny PRO' : 'Plan Darmowy'}`;
  }
}

function toggleMyVerificationStatus() {
  state.isVerified = !state.isVerified;
  updateVerificationAndPlanUI();
  saveStateToStorage();
  showToast(state.isVerified ? 'Status: Profil zweryfikowany' : 'Status: Profil niezweryfikowany');
}

function toggleMySubscriptionPlan() {
  state.subscriptionPlan = state.subscriptionPlan === 'pro' ? 'free' : 'pro';
  updateVerificationAndPlanUI();
  saveStateToStorage();
  showToast(state.subscriptionPlan === 'pro' ? 'Aktywny: Plan Płatny PRO' : 'Aktywny: Plan Darmowy');
}

function updateMeetStatusUI() {
  const label = state.myMeetStatus || 'Otwarty na spotkanie';
  const shortMap = {
    'Otwarty na spotkanie': 'Otwarty',
    'Wolny wieczór': 'Wolny wieczór',
    'W ten weekend': 'Weekend',
    'Tylko rozmowa': 'Rozmowa'
  };
  const toneClass = getMeetStatusToneClass(label);
  const tone = toneClass.replace('status-', '');

  const dot = document.getElementById('meet-status-trigger-dot');
  const lbl = document.getElementById('meet-status-trigger-label');
  if (dot) dot.className = `ios-status-dot tone-${tone}`;
  if (lbl) lbl.textContent = shortMap[label] || label;

  document.querySelectorAll('#my-meet-status-options .ios-status-opt').forEach(opt => {
    const on = opt.dataset.label === label;
    opt.classList.toggle('active', on);
    opt.setAttribute('aria-checked', on ? 'true' : 'false');
  });

  const heroPill = document.getElementById('profile-hero-status-pill');
  if (heroPill) {
    heroPill.className = `meet-status-pill ${toneClass}`;
    heroPill.innerHTML = `<span class="meet-status-dot"></span>${escapeHtml(label)}`;
  }
}

function closeMeetStatusDropdown() {
  const menu = document.getElementById('my-meet-status-options');
  const trig = document.getElementById('meet-status-trigger');
  if (menu) menu.classList.remove('open');
  if (trig) trig.setAttribute('aria-expanded', 'false');
}

function toggleMeetStatusDropdown(ev) {
  if (ev) ev.stopPropagation();
  const menu = document.getElementById('my-meet-status-options');
  const trig = document.getElementById('meet-status-trigger');
  if (!menu) return;
  const isOpen = menu.classList.toggle('open');
  if (trig) trig.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

function setMyMeetStatus(label) {
  state.myMeetStatus = label;
  updateMeetStatusUI();
  closeMeetStatusDropdown();
  saveStateToStorage();
  showToast(`Status: ${label}`);
}

document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('.ios-status-wrap')) closeMeetStatusDropdown();
});

function renderProfilePhotoSlots() {
  const wrap = document.getElementById('profile-photo-slots');
  if (!wrap) return;
  wrap.innerHTML = state.myPhotos.map((url, idx) => {
    if (url) {
      return `
        <div class="photo-slot filled" title="Kliknij, aby zmienić lub usunąć zdjęcie" onclick="handleProfilePhotoSlotClick(${idx})">
          <img src="${url}" alt="Zdjęcie ${idx + 1}" />
        </div>
      `;
    }
    return `
      <div class="photo-slot" title="Dodaj zdjęcie" onclick="handleProfilePhotoSlotClick(${idx})">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </div>
    `;
  }).join('');
}

function handleProfilePhotoSlotClick(idx) {
  if (idx === 0) {
    showToast('Zdjęcie główne jest aktywne');
    return;
  }
  if (state.myPhotos[idx]) {
    state.myPhotos[idx] = null;
    showToast(`Usunięto zdjęcie #${idx + 1}`);
  } else {
    state.myPhotos[idx] = EXTRA_DEMO_GALLERY_PHOTOS[(idx - 1) % EXTRA_DEMO_GALLERY_PHOTOS.length];
    showToast(`Dodano nowe zdjęcie #${idx + 1}`);
  }
  const heroAv = document.getElementById('profile-hero-avatar');
  if (heroAv && state.myPhotos[0]) heroAv.src = state.myPhotos[0];
  renderProfilePhotoSlots();
  updateProfileCompleteness();
  saveStateToStorage();
}

function renderProfileMediaLists() {
  const musicWrap = document.getElementById('profile-music-list');
  const moviesWrap = document.getElementById('profile-movies-list');
  const musicBadge = document.getElementById('music-count-badge');
  const moviesBadge = document.getElementById('movies-count-badge');

  if (musicBadge) musicBadge.textContent = `${state.myMusic.length} utworów`;
  if (moviesBadge) moviesBadge.textContent = `${state.myMovies.length} filmów`;

  if (musicWrap) {
    musicWrap.innerHTML = renderMediaCardsHtml(state.myMusic, 'music', 'profile-music');
  }
  if (moviesWrap) {
    moviesWrap.innerHTML = renderMediaCardsHtml(state.myMovies, 'movie', 'profile-movies');
  }
}

function addProfileMusic() {
  const titleInput = document.getElementById('add-music-title');
  const artistInput = document.getElementById('add-music-artist');
  const title = titleInput ? titleInput.value.trim() : '';
  const artist = artistInput ? artistInput.value.trim() : '';
  if (!title || !artist) {
    showToast('Wpisz tytuł piosenki oraz wykonawcę');
    return;
  }
  const cover = MUSIC_COVERS[state.myMusic.length % MUSIC_COVERS.length];
  state.myMusic.push({ title, artist, cover });
  titleInput.value = '';
  artistInput.value = '';
  renderProfileMediaLists();
  saveStateToStorage();
  showToast(`Dodano utwór: ${title}`);
}

function addProfileMovie() {
  const titleInput = document.getElementById('add-movie-title');
  const urlInput = document.getElementById('add-movie-year');
  const title = titleInput ? titleInput.value.trim() : '';
  const customUrl = urlInput ? urlInput.value.trim() : '';
  if (!title) {
    showToast('Wpisz tytuł filmu');
    return;
  }
  const filmwebUrl = customUrl && /^https?:\/\//i.test(customUrl)
    ? customUrl
    : `https://www.filmweb.pl/search?q=${encodeURIComponent(title)}`;
  state.myMovies.push({
    title,
    cover: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=85',
    filmwebUrl
  });
  titleInput.value = '';
  if (urlInput) urlInput.value = '';
  renderProfileMediaLists();
  saveStateToStorage();
  showToast(`Dodano film do karuzeli Filmweb: ${title}`);
}

function selectInterestCategory(catId) {
  state.activeInterestCatId = catId;
  renderInterests();
}

function toggleInterestOption(label) {
  if (state.selectedInterests.has(label)) state.selectedInterests.delete(label);
  else state.selectedInterests.add(label);
  saveStateToStorage();
  renderInterests();
}

function renderInterests() {
  const tabsEl = document.getElementById('interest-category-tabs');
  const wrapEl = document.getElementById('interests-expanded-wrap');
  const statsEl = document.getElementById('interests-stats');
  if (!tabsEl || !wrapEl) return;

  if (statsEl) statsEl.textContent = `${state.selectedInterests.size} wybranych`;
  const activeCat = INTEREST_CATEGORIES.find(c => c.id === state.activeInterestCatId) || INTEREST_CATEGORIES[0];

  tabsEl.innerHTML = INTEREST_CATEGORIES.map(cat => {
    const countInCat = cat.subgroups.reduce((acc, sg) => acc + sg.options.filter(o => state.selectedInterests.has(o)).length, 0);
    return `
      <button type="button" class="cat-pill ${cat.id === activeCat.id ? 'active' : ''}" onclick="selectInterestCategory('${cat.id}')">
        ${escapeHtml(cat.name)}${countInCat ? ` (${countInCat})` : ''}
      </button>
    `;
  }).join('');

  wrapEl.innerHTML = activeCat.subgroups.map(sg => `
    <div class="interest-cat-card">
      <div class="interest-cat-heading">
        <span>${escapeHtml(sg.title)}</span>
        <span style="font-size:11px;color:var(--text-muted);font-weight:500;">${sg.options.filter(o => state.selectedInterests.has(o)).length} / ${sg.options.length}</span>
      </div>
      <div class="chip-group" style="margin-top:0;">
        ${sg.options.map(opt => `
          <button type="button" class="interest-tile-btn ${state.selectedInterests.has(opt) ? 'active' : ''}" onclick="toggleInterestOption('${opt.replace(/'/g, "\'")}')">${escapeHtml(opt)}</button>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function togglePrivacyOption(key, btn) {
  state.privacy[key] = !state.privacy[key];
  if (btn) btn.classList.toggle('active', state.privacy[key]);
  syncProfileControlsFromState();
  saveStateToStorage();
  if (key === 'pausedDiscover') {
    renderDiscover();
    showToast(state.privacy.pausedDiscover ? 'Wstrzymano widoczność w Odkrywaj' : 'Wznowiono Odkrywaj');
  } else if (key === 'showOnline') {
    showToast(state.privacy.showOnline ? 'Status Online widoczny dla innych' : 'Status Online ukryty');
  } else if (key === 'strictRadiusOnly') {
    showToast(state.privacy.strictRadiusOnly ? `Widoczność tylko do ${state.radiusKm} km` : 'Standardowy zasięg widoczności');
  }
}

function updateProfileCompleteness() {
  let score = 68;
  const filledPhotos = state.myPhotos.filter(Boolean).length;
  score += filledPhotos * 7;
  if ((document.getElementById('bio-input')?.value || '').trim().length > 15) score += 5;
  if (state.selectedInterests.size >= 5) score += 6;
  score = Math.min(100, score);
  const lbl = document.getElementById('profile-completeness-label');
  const fill = document.getElementById('profile-completeness-fill');
  if (lbl) lbl.textContent = `${score}% gotowy`;
  if (fill) fill.style.width = `${score}%`;
}

function syncProfileControlsFromState() {
  const distVal = document.getElementById('dist-val');
  const radiusInp = document.getElementById('radius-range-input');
  if (distVal) distVal.textContent = `${state.radiusKm} km`;
  if (radiusInp) radiusInp.value = String(state.radiusKm);

  updateMeetStatusUI();
  updateVerificationAndPlanUI();

  document.querySelectorAll('#gender-pref-row .chip-btn').forEach(btn => {
    btn.classList.toggle('active', state.preferredGenders.has(btn.dataset.gender));
  });

  const tc = document.getElementById('trusted-contact-input');
  if (tc) tc.value = state.privacy.trustedContact;

  const pauseBtn = document.getElementById('priv-pause-btn');
  const onlineBtn = document.getElementById('priv-online-btn');
  const radBtn = document.getElementById('priv-radius-btn');
  const privPill = document.getElementById('privacy-status-pill');
  if (pauseBtn) pauseBtn.classList.toggle('active', state.privacy.pausedDiscover);
  if (onlineBtn) onlineBtn.classList.toggle('active', state.privacy.showOnline);
  if (radBtn) radBtn.classList.toggle('active', state.privacy.strictRadiusOnly);
  if (privPill) {
    privPill.textContent = state.privacy.pausedDiscover ? 'Odkrywaj wstrzymane' : 'Profil aktywny';
    privPill.style.color = state.privacy.pausedDiscover ? '#fdba74' : 'var(--accent)';
  }

  renderProfilePhotoSlots();
  updateProfileCompleteness();
}

function saveProfileChanges() {
  updateProfileCompleteness();
  saveStateToStorage();
  renderDiscover();
  renderPeople();
  showToast('Zapisano zmiany w profilu i ustawieniach');
}

/* PODGLĄD WŁASNEGO PROFILU W STYLU DISCOVER */
function openOwnProfilePreview() {
  const modal = document.getElementById('own-discover-preview-modal');
  if (!modal) return;

  const rawName = (document.getElementById('profile-hero-name')?.textContent || 'Alex 27').replace(',', '').trim();
  const nameParts = rawName.split(/\s+/);
  const agePart = nameParts.length > 1 && /^\d+$/.test(nameParts[nameParts.length - 1]) ? nameParts.pop() : '27';
  const firstName = nameParts.join(' ') || 'Alex';

  const cityPart = (document.getElementById('profile-hero-meta')?.textContent || 'Warszawa').split('·')[0].trim();
  const bioText = (document.getElementById('bio-input')?.value || '').trim() || 'Brak opisu bio.';
  const voiceDuration = (document.getElementById('bio-audio-time')?.textContent || '0:18 / 0:30').split('/')[0].trim();

  const photos = (state.myPhotos || []).filter(Boolean);
  const fallbackAvatar = document.getElementById('profile-hero-avatar')?.getAttribute('src') || '';
  const gallery = photos.length ? photos : (fallbackAvatar ? [fallbackAvatar] : []);
  const mainPhoto = gallery[0] || '';

  const interestsList = Array.from(state.selectedInterests || []);
  const activeGoals = Array.from(document.querySelectorAll('#my-goals-chips .chip-btn.active'))
    .map(btn => btn.textContent.trim())
    .filter(Boolean);

  const basicsObj = {
    height: state.myBasics?.height || '181 cm',
    weight: state.myBasics?.weight || '',
    orientation: state.myBasics?.orientation || '',
    role: state.myBasics?.role || 'Product Designer',
    smoking: state.myBasics?.smoking || 'Nie palę',
    drinking: state.myBasics?.drinking || 'Towarzysko',
    pets: state.myBasics?.pets || 'Zwierzęta: Tak'
  };

  const musicList = Array.isArray(state.myMusic) ? state.myMusic : [];
  const moviesList = Array.isArray(state.myMovies) ? state.myMovies : [];
  const isPro = state.subscriptionPlan === 'pro';
  const toneClass = getMeetStatusToneClass(state.myMeetStatus);

  const storyBarsHtml = Array.from({ length: Math.max(1, gallery.length) }, (_, idx) =>
    `<div class="story-bar ${idx === 0 ? 'active' : ''}" data-own-bar="${idx}"></div>`
  ).join('');

  modal.dataset.slideIdx = '0';
  modal.dataset.photos = JSON.stringify(gallery);

  modal.innerHTML = `
    <div class="discover-long-page">
      <article class="profile-card" style="position:relative;">
        <div class="story-bars">${storyBarsHtml}</div>

        <div style="position:absolute;top:24px;left:18px;right:18px;z-index:16;display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="pill-badge" style="background:rgba(14,15,19,0.78);backdrop-filter:blur(16px);">Podgląd karty Discover</span>
            <span class="plan-badge ${isPro ? 'pro' : 'free'}" style="cursor:default;">${isPro ? 'PRO' : 'Darmowy'}</span>
          </div>
          <button type="button" class="glass-btn" aria-label="Zamknij podgląd" onclick="closeOwnProfilePreview()">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        ${gallery.length > 1 ? `
          <div class="card-photo-tap-zone left" onclick="stepOwnPreviewPhoto(-1)"></div>
          <div class="card-photo-tap-zone right" onclick="stepOwnPreviewPhoto(1)"></div>
        ` : ''}

        <img id="own-discover-hero-photo" class="profile-photo" src="${mainPhoto}" alt="${escapeHtml(firstName)}, ${agePart}" style="cursor:default;" />
        <div class="photo-scrim"></div>

        <div class="card-overlay" style="bottom:32px;">
          <div class="identity-block">
            <div class="name-row">
              <h1 class="profile-name">${escapeHtml(firstName)} <span>${agePart}</span></h1>
              ${state.isVerified ? '<span class="verified-badge"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>' : ''}
            </div>
            <div class="location-line">
              <span style="display:inline-flex;align-items:center;gap:4px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${escapeHtml(cityPart)} · 0 km</span>
              </span>
              ${state.myMeetStatus ? `<span class="meet-status-pill ${toneClass}" style="padding:2px 8px;font-size:10px;"><span class="meet-status-dot"></span>${escapeHtml(state.myMeetStatus)}</span>` : ''}
            </div>
            <div class="tags-row">${interestsList.map(t => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}</div>
            <p class="card-bio">${escapeHtml(bioText)}</p>
          </div>
        </div>
      </article>

      <div class="discover-below-fold" style="padding-bottom:48px;">
        <div class="editorial-sheet-grabber"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;">
          <span class="pill-badge">Pełny profil · ${escapeHtml(firstName)}</span>
          <button type="button" class="scroll-top-pill" onclick="closeOwnProfilePreview()">
            <span>Zamknij podgląd</span>
          </button>
        </div>

        <div class="detail-block">
          <div class="detail-block-label">O osobie</div>
          <p style="margin:0;font-size:14.5px;line-height:1.58;color:var(--text);">${escapeHtml(bioText)}</p>
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Podstawowe informacje</div>
          ${renderBasicsPillsHtml(basicsObj)}
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Głosówka powitalna</div>
          <div class="detail-voice-strip">
            <button type="button" class="voice-play-btn" style="width:36px;height:36px;" onclick="togglePlayBioAudio()">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            </button>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:600;">Nagranie głosowe · ${escapeHtml(firstName)}</div>
              <div style="font-size:11.5px;color:var(--text-muted);">Długość: ${escapeHtml(voiceDuration)}</div>
            </div>
            <span class="pill-badge">${escapeHtml(voiceDuration)}</span>
          </div>
        </div>

        ${musicList.length ? `
          <div class="detail-block">
            <div class="detail-block-label">Ulubiona muzyka · Karuzela (${musicList.length})</div>
            ${renderMediaCardsHtml(musicList, 'music')}
          </div>
        ` : ''}

        ${moviesList.length ? `
          <div class="detail-block">
            <div class="detail-block-label">Ulubione filmy · Filmweb</div>
            ${renderMediaCardsHtml(moviesList, 'movie')}
          </div>
        ` : ''}

        ${activeGoals.length ? `
          <div class="detail-block">
            <div class="detail-block-label">Cele znajomości</div>
            <div class="chip-group" style="margin-top:0;">
              ${activeGoals.map(g => `<span class="chip-btn active">${escapeHtml(g)}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${interestsList.length ? `
          <div class="detail-block">
            <div class="detail-block-label">Zainteresowania</div>
            <div class="chip-group" style="margin-top:0;">
              ${interestsList.map(t => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  modal.scrollTop = 0;
  modal.classList.add('open');
}

function stepOwnPreviewPhoto(dir) {
  const modal = document.getElementById('own-discover-preview-modal');
  if (!modal) return;
  const gallery = JSON.parse(modal.dataset.photos || '[]');
  if (gallery.length <= 1) return;
  const idx = (parseInt(modal.dataset.slideIdx || '0', 10) + dir + gallery.length) % gallery.length;
  modal.dataset.slideIdx = String(idx);
  const img = document.getElementById('own-discover-hero-photo');
  if (img) img.src = gallery[idx];
  modal.querySelectorAll('[data-own-bar]').forEach((bar, i) => {
    bar.classList.toggle('active', i === idx);
  });
}

function closeOwnProfilePreview() {
  const modal = document.getElementById('own-discover-preview-modal');
  if (modal) modal.classList.remove('open');
}
