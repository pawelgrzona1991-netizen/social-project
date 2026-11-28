/* ============================================================
 * discover.js — Zakładka Odkrywaj: karty, swipe, szczegóły profilu, blokowanie/zgłaszanie
 * ============================================================ */

function scrollDiscoverToTop() {
  const stage = document.getElementById('discover-stage');
  if (stage) stage.scrollTo({ top: 0, behavior: 'smooth' });
}

function stepDiscoverCardPhoto(delta) {
  const list = getFilteredProfiles();
  const p = list[state.index];
  if (!p) return;
  const slides = (Array.isArray(p.gallery) && p.gallery.length)
    ? p.gallery
    : [{ url: p.photo, caption: p.name }];
  const next = (state.discoverSlideIdx + delta + slides.length) % slides.length;
  state.discoverSlideIdx = next;

  const photoEl = document.getElementById('discover-hero-photo');
  if (photoEl) photoEl.src = slides[next].url;

  const counterEl = document.getElementById('discover-gallery-counter');
  if (counterEl) counterEl.textContent = `${next + 1}/${slides.length}`;

  document.querySelectorAll('#card .story-bar').forEach((bar, i) => {
    bar.classList.toggle('active', i === next);
  });
}

function blockDiscoverProfile(profileId) {
  if (!profileId) return;
  if (!Array.isArray(state.blockedProfileIds)) state.blockedProfileIds = [];
  if (!state.blockedProfileIds.includes(profileId)) {
    state.blockedProfileIds.push(profileId);
  }
  const target = DEMO_PROFILES.find(x => x.id === profileId);
  const name = target ? target.name : 'użytkownika';
  saveStateToStorage();
  showToast(`Zablokowano profil: ${name}`);
  state.index = 0;
  state.discoverSlideIdx = 0;
  renderDiscover();
  if (document.getElementById('view-people')?.classList.contains('active') && typeof renderPeople === 'function') {
    renderPeople();
  }
}

function reportDiscoverProfile(profileId) {
  if (!profileId) return;
  if (!Array.isArray(state.reportedProfileIds)) state.reportedProfileIds = [];
  if (!state.reportedProfileIds.includes(profileId)) {
    state.reportedProfileIds.push(profileId);
  }
  const target = DEMO_PROFILES.find(x => x.id === profileId);
  const name = target ? target.name : 'profil';
  saveStateToStorage();
  showToast(`Zgłoszono profil (${name}) do moderacji`);
}

function reactToProfileElement(profileId, contextLabel, promptQuote) {
  const p = DEMO_PROFILES.find(x => x.id === profileId);
  if (!p) return;
  closeSheet('profile-sheet');

  let matchObj = state.matches.find(m => m.id === p.id);
  if (!matchObj) {
    matchObj = {
      id: p.id,
      name: p.name,
      age: p.age,
      location: p.location,
      photo: p.photo,
      expiresAt: Date.now() + HOURS_72_MS,
      messages: [
        { sender: 'them', type: 'text', text: `Hej! Dzięki za zaczepkę przy moim profilu.`, time: getNowTime() }
      ]
    };
    state.matches.unshift(matchObj);
  }

  matchObj.expiresAt = Date.now() + HOURS_72_MS;
  matchObj.messages.push({
    sender: 'me',
    type: 'context-react',
    contextLabel,
    promptQuote,
    text: `Reakcja na: ${contextLabel} — „${promptQuote}”`,
    time: getNowTime()
  });

  saveStateToStorage();
  switchTab('chats');
  openChatRoom(matchObj.id);
  showToast(`Wysłano reakcję do: ${p.name}`);

  setTimeout(() => {
    matchObj.messages.push({
      sender: 'them',
      type: 'text',
      text: `Ale super, że zwróciłeś uwagę na „${promptQuote}”! Masz świetne oko.`,
      time: getNowTime()
    });
    saveStateToStorage();
    if (state.activeChatId === matchObj.id) renderChatMessages(matchObj);
  }, 950);
}

function bindDiscoverScrollTransition() {
  const stage = document.getElementById('discover-stage');
  if (!stage) return;
  stage.onscroll = () => {
    const photo = document.getElementById('discover-hero-photo');
    const overlay = document.getElementById('discover-card-overlay');
    const topBar = document.getElementById('main-top-bar');
    if (!photo || !overlay) return;

    const maxDist = 280;
    const t = Math.max(0, Math.min(1, stage.scrollTop / maxDist));
    photo.style.transform = `translateY(${t * 36}px) scale(${1 + t * 0.06})`;
    photo.style.filter = `brightness(${1 - t * 0.42}) blur(${t * 6}px)`;
    overlay.style.opacity = String(Math.max(0, 1 - t * 1.45));
    overlay.style.transform = `translateY(${-t * 22}px)`;

    if (topBar && document.getElementById('view-discover')?.classList.contains('active')) {
      topBar.style.opacity = String(Math.max(0, 1 - t * 1.6));
      topBar.style.pointerEvents = t > 0.55 ? 'none' : 'auto';
    }
  };
}

function updateSwipeDecisionPreview(dx) {
  const likeBadge = document.getElementById('swipe-badge-like');
  const passBadge = document.getElementById('swipe-badge-pass');
  if (!likeBadge || !passBadge) return;
  const showLike = dx > 28;
  const showPass = dx < -28;
  likeBadge.classList.toggle('visible', showLike);
  passBadge.classList.toggle('visible', showPass);
  const ratio = Math.min(1, Math.max(0, (Math.abs(dx) - 28) / 72));
  if (showLike) {
    likeBadge.style.opacity = String(0.35 + ratio * 0.65);
    passBadge.style.opacity = '0';
  } else if (showPass) {
    passBadge.style.opacity = String(0.35 + ratio * 0.65);
    likeBadge.style.opacity = '0';
  } else {
    likeBadge.style.opacity = '0';
    passBadge.style.opacity = '0';
  }
}

function showCommittedSwipeDecision(type) {
  const likeBadge = document.getElementById('swipe-badge-like');
  const passBadge = document.getElementById('swipe-badge-pass');
  if (!likeBadge || !passBadge) return;
  likeBadge.classList.toggle('visible', type === 'like');
  passBadge.classList.toggle('visible', type === 'pass');
  likeBadge.style.opacity = type === 'like' ? '1' : '0';
  passBadge.style.opacity = type === 'pass' ? '1' : '0';
}

function bindGestures(currentProfile) {
  const card = document.getElementById('card');
  const stage = document.getElementById('discover-stage');
  if (!card || !stage || !currentProfile) return;
  let startX = 0, startY = 0, dx = 0, dy = 0, active = false, moved = false;

  if (window._discoverMoveHandler) window.removeEventListener('pointermove', window._discoverMoveHandler);
  if (window._discoverUpHandler) window.removeEventListener('pointerup', window._discoverUpHandler);

  card.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a, .tags-row, .card-photo-tap-zone')) return;
    if (stage.scrollTop > 24) return;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    dy = 0;
    active = true;
    moved = false;
    card.classList.add('dragging');
  });

  window._discoverMoveHandler = e => {
    if (!active) return;
    dx = e.clientX - startX;
    dy = e.clientY - startY;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
    if (Math.abs(dx) > Math.abs(dy) * 1.2) {
      card.style.transform = `translateX(${dx}px) rotate(${dx * 0.04}deg)`;
      updateSwipeDecisionPreview(dx);
    } else {
      updateSwipeDecisionPreview(0);
    }
  };

  window._discoverUpHandler = () => {
    if (!active) return;
    active = false;
    card.classList.remove('dragging');
    card.style.transform = '';

    if (!moved && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      openProfilePhotoGallery(currentProfile.id, state.discoverSlideIdx);
      return;
    }

    if (Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx > 90) {
        act('like', 1);
        return;
      }
      if (dx < -90) {
        act('pass', -1);
        return;
      }
    }
    updateSwipeDecisionPreview(0);
  };

  window.addEventListener('pointermove', window._discoverMoveHandler);
  window.addEventListener('pointerup', window._discoverUpHandler);
}

function act(type, dirOverride) {
  const list = getFilteredProfiles();
  const p = list[state.index];
  if (!p) return;
  const card = document.getElementById('card');
  const dir = dirOverride || (type === 'pass' ? -1 : 1);

  state.discoverSlideIdx = 0;
  showCommittedSwipeDecision(type);

  if (type === 'like') {
    if (p.likesBack && !state.matches.some(m => m.id === p.id)) {
      state.matches.unshift({
        id: p.id, name: p.name, age: p.age, location: p.location, photo: p.photo,
        expiresAt: Date.now() + HOURS_72_MS,
        messages: [{ sender: 'them', type: 'text', text: `Hej, ${p.name} tu! Super, że mamy dopasowanie.`, time: getNowTime() }]
      });
      setTimeout(() => {
        document.getElementById('match-photo').src = p.photo;
        document.getElementById('match-title').textContent = `Dopasowanie z: ${p.name}!`;
        document.getElementById('match-overlay').classList.add('open');
      }, 240);
    } else {
      showToast('Decyzja: POLUB · ' + p.name);
    }
  } else {
    showToast('Decyzja: POMIŃ · ' + p.name);
  }

  if (card) {
    card.style.transform = `translateX(${dir * 420}px) rotate(${dir * 16}deg)`;
    card.style.opacity = '0';
  }
  setTimeout(() => {
    state.index += 1;
    renderDiscover();
    saveStateToStorage();
  }, 240);
}

function closeMatchAndChat() {
  document.getElementById('match-overlay').classList.remove('open');
  switchTab('chats');
  if (state.matches[0]) openChatRoom(state.matches[0].id);
}

function renderDiscover() {
  const stage = document.getElementById('discover-stage');
  if (!stage) return;
  stage.scrollTop = 0;

  const topBar = document.getElementById('main-top-bar');
  if (topBar) {
    topBar.style.opacity = '1';
    topBar.style.pointerEvents = 'auto';
  }

  if (state.privacy.pausedDiscover) {
    stage.innerHTML = `
      <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;gap:12px;">
        <span class="pill-badge">Tryb prywatny</span>
        <h2 style="margin:0;font-size:22px;font-weight:700;">Odkrywaj jest wstrzymane</h2>
        <p class="apple-muted">Twój profil jest teraz ukryty w puli przeglądania. Wznów w dowolnej chwili.</p>
        <button class="btn-primary" style="width:auto;" type="button" onclick="togglePrivacyOption('pausedDiscover')">Wznów Odkrywaj</button>
      </div>
    `;
    return;
  }

  const list = getFilteredProfiles();
  if (state.index >= list.length) state.index = 0;
  const p = list[state.index];

  if (!p) {
    stage.innerHTML = `
      <div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;gap:12px;">
        <h2 style="margin:0;font-size:22px;font-weight:700;">Brak kolejnych profili</h2>
        <p class="apple-muted">Zmień filtr Smart Swipe lub odśwież pulę.</p>
        <button class="btn-primary" style="width:auto;" type="button" onclick="state.index=0;state.discoverSlideIdx=0;renderDiscover();">Pokaż ponownie</button>
      </div>
    `;
    return;
  }

  const slides = (Array.isArray(p.gallery) && p.gallery.length)
    ? p.gallery
    : [{ url: p.photo, caption: p.name }];
  if (state.discoverSlideIdx >= slides.length || state.discoverSlideIdx < 0) {
    state.discoverSlideIdx = 0;
  }
  const galleryCount = slides.length;
  const storyBarsHtml = Array.from({ length: galleryCount }, (_, idx) =>
    `<div class="story-bar ${idx === state.discoverSlideIdx ? 'active' : ''}"></div>`
  ).join('');

  const rawCity = (p.location || '').split('·')[0].trim() || 'Nieznane miasto';
  const distText = typeof p.distanceKm === 'number'
    ? `${p.distanceKm} km stąd`
    : ((p.location || '').split('·')[1]?.trim() || '');

  const myGoalsArr = Array.isArray(state.myGoals)
    ? state.myGoals
    : Array.from(document.querySelectorAll('#my-goals-chips .chip-btn.active')).map(b => b.textContent.trim());

  const sharedTraits = [
    ...(Array.isArray(p.tags) ? p.tags.filter(t => state.selectedInterests && state.selectedInterests.has(t)) : []),
    ...(Array.isArray(p.goals) ? p.goals.filter(g => myGoalsArr.includes(g)) : []),
    ...(p.basics && state.myBasics
      ? Object.keys(p.basics)
          .filter(k => k !== 'role' && k !== 'height' && p.basics[k] && state.myBasics[k] && String(p.basics[k]).toLowerCase() === String(state.myBasics[k]).toLowerCase())
          .map(k => p.basics[k])
      : [])
  ];
  const uniqueShared = Array.from(new Set(sharedTraits));
  const sharedLineText = uniqueShared.length
    ? `Wspólne cechy (${uniqueShared.length}): ${uniqueShared.join(' · ')}`
    : 'Wspólne cechy: brak wspólnych zaznaczonych cech';

  const safeName = escapeHtml(p.name);
  const safeCity = escapeHtml(rawCity);
  const safeDist = escapeHtml(distText);
  const safeShared = escapeHtml(sharedLineText);
  const safeBio = escapeHtml(p.bio || '');
  const safeStatus = p.meetStatus ? escapeHtml(p.meetStatus) : '';

  stage.innerHTML = `
    <div class="discover-long-page">
      <article id="card" class="profile-card">
        <div class="story-bars">${storyBarsHtml}</div>

        <div class="discover-top-status-bar">
          <div>
            ${safeStatus ? `<span class="meet-status-pill ${getMeetStatusToneClass(p.meetStatus)}" style="padding:4px 10px;font-size:11px;backdrop-filter:blur(14px);"><span class="meet-status-dot"></span>${safeStatus}</span>` : ''}
          </div>
          <button type="button" class="photo-gallery-pill" onclick="openProfilePhotoGallery('${p.id}', state.discoverSlideIdx)">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            <span id="discover-gallery-counter">${state.discoverSlideIdx + 1}/${galleryCount}</span>
          </button>
        </div>

        <div class="card-photo-tap-zone left" title="Poprzednie zdjęcie" onclick="stepDiscoverCardPhoto(-1)"></div>
        <div class="card-photo-tap-zone right" title="Następne zdjęcie" onclick="stepDiscoverCardPhoto(1)"></div>
        <div id="swipe-badge-pass" class="swipe-decision-badge pass" aria-hidden="true">POMIŃ</div>
        <div id="swipe-badge-like" class="swipe-decision-badge like" aria-hidden="true">POLUB</div>
        <img id="discover-hero-photo" class="profile-photo" src="${slides[state.discoverSlideIdx].url}" alt="${safeName}, ${p.age}" />
        <div class="photo-scrim"></div>

        <div id="discover-card-overlay" class="card-overlay">
          <div class="identity-block">
            <div class="name-row">
              <h1 class="profile-name">${safeName} <span>${p.age}</span></h1>
              ${p.verified ? '<span class="verified-badge"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>' : ''}
              <button type="button" class="card-quick-voice-btn" onclick="playRealOrSimulatedVoice(null, '${safeName}', '${p.voiceDuration}', this)">
                <span>▶</span>
                <span>${p.voiceDuration}</span>
              </button>
            </div>

            <div class="discover-location-stack">
              <div class="location-line" style="margin:0;">
                <span style="display:inline-flex;align-items:center;gap:4px;font-weight:600;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>${safeCity}</span>
                </span>
              </div>
              ${safeDist ? `<div class="discover-distance-line">${safeDist}</div>` : ''}
            </div>

            <div class="shared-traits-single-line" title="${safeShared}">${safeShared}</div>

            <div class="tags-row">${p.tags.map(t => `<span class="tag-chip" style="${state.selectedInterests && state.selectedInterests.has(t) ? 'border-color:rgba(163,230,53,0.45);' : ''}">${escapeHtml(t)}</span>`).join('')}</div>
            <p class="card-bio">${safeBio}</p>
          </div>

          <div class="swipe-actions">
            <button class="action-btn action-pass" type="button" aria-label="Odrzuć" onclick="act('pass')">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            <button class="action-btn action-like" type="button" aria-label="Polub" onclick="act('like')">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            </button>
          </div>
        </div>
      </article>

      <div id="discover-below-fold" class="discover-below-fold">
        <div class="editorial-sheet-grabber"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <span class="pill-badge">Pełny profil · ${safeName}</span>
          <button type="button" class="scroll-top-pill" onclick="scrollDiscoverToTop()">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><polyline points="18 15 12 9 6 15"/></svg>
            <span>Wróć na górę</span>
          </button>
        </div>

        <div class="detail-block">
          <div class="detail-block-label">O osobie</div>
          <p style="margin:0;font-size:14.5px;line-height:1.62;color:var(--text);">${safeBio}</p>
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Podstawowe informacje</div>
          ${renderBasicsPillsHtml(p.basics)}
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Głosówka powitalna</div>
          <div class="detail-voice-strip">
            <button type="button" class="voice-play-btn" style="width:36px;height:36px;" onclick="playRealOrSimulatedVoice(null, '${safeName}', '${p.voiceDuration}', this)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            </button>
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:600;">Nagranie głosowe · ${safeName}</div>
              <div style="font-size:11.5px;color:var(--text-muted);">Długość: ${p.voiceDuration}</div>
            </div>
            <span class="pill-badge">${p.voiceDuration}</span>
          </div>
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Ulubiona muzyka · Karuzela (${p.music.length})</div>
          ${renderMediaCardsHtml(p.music, 'music', 'disc-music', p.id)}
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Ulubione filmy · Filmweb</div>
          ${renderMediaCardsHtml(p.movies, 'movie', 'disc-movie', p.id)}
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Cele znajomości</div>
          <div class="chip-group" style="margin-top:0;">
            ${p.goals.map(g => `<span class="chip-btn active">${escapeHtml(g)}</span>`).join('')}
          </div>
        </div>

        <div class="detail-block">
          <div class="detail-block-label">Zainteresowania (kliknij, aby zagadać)</div>
          <div class="chip-group" style="margin-top:0;">
            ${p.tags.map(t => `<button type="button" class="tag-chip" style="cursor:pointer;" onclick="reactToProfileElement('${p.id}', 'Wspólne zainteresowanie', '${escapeHtml(t)}')">${escapeHtml(t)}</button>`).join('')}
          </div>
        </div>

        <div class="discover-profile-safety-footer">
          <button type="button" class="safety-icon-btn block-btn" onclick="blockDiscoverProfile('${p.id}')" aria-label="Zablokuj profil ${safeName}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
            <span>Zablokuj</span>
          </button>
          <button type="button" class="safety-icon-btn report-btn" onclick="reportDiscoverProfile('${p.id}')" aria-label="Zgłoś profil ${safeName}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
            <span>Zgłoś</span>
          </button>
        </div>
      </div>
    </div>
  `;

  bindGestures(p);
  bindDiscoverScrollTransition();
}
