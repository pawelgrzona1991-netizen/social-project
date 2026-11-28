/* ============================================================
 * chat.js — Lista rozmów, stories, pokój czatu, plan spotkania i Check-in
 * ============================================================ */

let selectedPlanPlaceIds = new Set();
let photoSendCounter = 0;

function renderChatsStories() {
  const rail = document.getElementById('chats-stories-rail');
  const countEl = document.getElementById('chats-stories-count');
  if (!rail) return;
  const storyProfiles = DEMO_PROFILES.filter(p => Array.isArray(p.stories) && p.stories.length > 0);
  if (countEl) countEl.textContent = `${storyProfiles.length} aktywnych`;
  rail.innerHTML = storyProfiles.map(p => {
    const isSeen = state.seenStories.has(p.id);
    return `
      <button type="button" class="story-bubble-item" onclick="openStoryViewer('${p.id}', 0)">
        <div class="story-bubble-ring ${isSeen ? 'seen' : ''}">
          <img src="${p.photo}" alt="${escapeHtml(p.name)}" />
        </div>
        <span class="story-bubble-name">${escapeHtml(p.name)}</span>
      </button>
    `;
  }).join('');
}

function pruneExpiredMatches() {
  const now = Date.now();
  const before = state.matches.length;
  state.matches = state.matches.filter(m => m.expiresAt > now);
  if (before !== state.matches.length && state.activeChatId && !state.matches.some(m => m.id === state.activeChatId)) {
    closeChatRoom();
    showToast('Rozmowa wygasła po 72h bez aktywności');
  }
}

function renderMatches() {
  renderChatsStories();
  pruneExpiredMatches();
  const container = document.getElementById('matches-list');
  if (!container) return;
  if (!state.matches.length) {
    container.innerHTML = `<p class="apple-muted" style="text-align:center;padding:30px 0;">Brak aktywnych rozmów. Odkrywaj profile, aby stworzyć parę.</p>`;
    return;
  }
  container.innerHTML = state.matches.map(m => {
    const last = m.messages[m.messages.length - 1];
    const preview = !last
      ? 'Rozpocznij rozmowę'
      : last.type === 'photo'
        ? (last.sensitive ? 'Zdjęcie (18+ · Auto-Blur)' : 'Zdjęcie')
        : last.type === 'voice'
          ? `Głosówka (${last.duration})`
          : last.type === 'place'
            ? `Propozycja miejsca: ${last.placeName}`
            : last.type === 'proposal-poll'
              ? `Propozycje spotkania (${last.options.length})`
              : last.type === 'safety-checkin'
                ? `Check-in: ${last.placeName}`
                : last.type === 'context-react'
                  ? `Reakcja: ${last.contextLabel}`
                  : last.type === 'game-millionaire'
                    ? 'Gra: Milionerzy PS'
                    : last.type === 'game-twotruths'
                      ? 'Gra: 2 Prawdy, 1 Kłamstwo'
                      : last.type === 'game-thisorthat'
                        ? 'Gra: To czy To?'
                        : last.type === 'game-finishsentence'
                          ? 'Gra: Dokończ zdanie'
                          : last.text;
    return `
      <div class="chat-row" onclick="openChatRoom('${m.id}')">
        <div class="chat-avatar-wrap">
          <img src="${m.photo}" alt="${escapeHtml(m.name)}" />
          <span class="online-dot"></span>
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:15px;font-weight:600;">${escapeHtml(m.name)}, ${m.age}</span>
            <span style="font-size:11px;color:var(--accent);font-weight:600;">${formatRemaining(m.expiresAt - Date.now())}</span>
          </div>
          <div style="font-size:13px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${escapeHtml(preview)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function renderChatHeaderExtras(m) {
  const expBar = document.getElementById('cr-expiry-bar');
  const chkBar = document.getElementById('cr-checkin-bar');
  const statusEl = document.getElementById('cr-status');
  if (statusEl) {
    statusEl.textContent = `${m.location} · ${formatRemaining(m.expiresAt - Date.now())}`;
  }

  if (expBar) {
    const rem = m.expiresAt - Date.now();
    const sixHoursMs = 6 * 60 * 60 * 1000;
    if (rem > 0 && rem <= sixHoursMs) {
      expBar.innerHTML = `
        <div class="expiry-alert-bar">
          <span>Pozostało mniej niż 6h (${formatRemaining(rem)}) do wygaśnięcia rozmowy</span>
          <button type="button" class="place-action-chip accent" style="padding:3px 9px;font-size:10px;" onclick="extendMatchTimer72h('${m.id}')">Podtrzymaj +72h</button>
        </div>
      `;
    } else {
      expBar.innerHTML = '';
    }
  }

  if (chkBar) {
    const ci = state.activeCheckIns[m.id];
    if (ci) {
      chkBar.innerHTML = `
        <div class="expiry-alert-bar" style="background:rgba(163,230,53,0.09);border-bottom-color:rgba(163,230,53,0.28);color:var(--text);">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Spotkanie: <strong>${escapeHtml(ci.placeName)}</strong> (${escapeHtml(ci.timeLabel)})</span>
          <span class="pill-badge" style="padding:2px 8px;font-size:10px;flex-shrink:0;">${escapeHtml(ci.status)}</span>
        </div>
      `;
    } else {
      chkBar.innerHTML = '';
    }
  }
}

function openChatRoom(id) {
  pruneExpiredMatches();
  const m = state.matches.find(x => x.id === id);
  if (!m) return;
  state.activeChatId = id;
  const prof = DEMO_PROFILES.find(x => x.id === id);
  document.getElementById('cr-avatar').src = m.photo;
  document.getElementById('cr-name').textContent = `${m.name}, ${m.age}`;
  renderChatHeaderExtras(m);

  const pBadge = document.getElementById('cr-presence-badge');
  if (pBadge) {
    const isOn = prof ? Boolean(prof.online) : true;
    pBadge.className = isOn ? 'presence-badge-online' : 'presence-badge-recent';
    pBadge.textContent = isOn ? '● Online' : `● ${prof && prof.lastActive ? prof.lastActive : 'Niedawno'}`;
  }
  renderChatMessages(m);
  document.getElementById('chat-sheet').classList.add('open');
}

function closeChatRoom() {
  state.activeChatId = null;
  toggleMoreMenu(false);
  togglePlanMeetPicker(false);
  toggleGameHubPopover(false);
  const sheet = document.getElementById('chat-sheet');
  if (sheet) sheet.classList.remove('open');
  renderMatches();
}

function toggleChatSenderPerspective() {
  state.chatSenderPerspective = state.chatSenderPerspective === 'me' ? 'them' : 'me';
  const btn = document.getElementById('cr-role-switch');
  if (btn) {
    const isPartner = state.chatSenderPerspective === 'them';
    btn.classList.toggle('partner-mode', isPartner);
    btn.textContent = isPartner ? 'Tura: Partner' : 'Tura: Ty';
  }
  showToast(state.chatSenderPerspective === 'them'
    ? 'Tryb tury partnera: możesz odpowiadać jako rozmówca'
    : 'Tryb tury: odpowiadasz jako Ty');
}

function extendMatchTimer72h(matchId) {
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;
  m.expiresAt = Date.now() + HOURS_72_MS;
  m.messages.push({
    sender: 'me',
    type: 'text',
    text: 'Przedłużam nasz czas rozmowy o kolejne 72h — jak mija dzień?',
    time: getNowTime()
  });
  saveStateToStorage();
  renderChatHeaderExtras(m);
  renderChatMessages(m);
  showToast('Czas rozmowy przedłużony o 72h');
}

function renderChatMessages(m) {
  const box = document.getElementById('cr-messages');
  if (!box) return;

  box.innerHTML = m.messages.map((msg, idx) => {
    if (msg.type && msg.type.startsWith('game-')) {
      return renderChatGameCard(msg, idx, m);
    }
    const cls = msg.sender === 'me' ? 'msg-me' : 'msg-them';

    if (msg.type === 'safety-checkin') {
      return `
        <div class="safety-checkin-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent);">Check-in bezpieczeństwa</span>
            <span class="pill-badge" style="padding:2px 8px;font-size:10px;">${escapeHtml(msg.status)}</span>
          </div>
          <div style="font-size:14px;font-weight:700;">${escapeHtml(msg.placeName)}</div>
          <div style="font-size:11.5px;color:var(--text-muted);">Termin: ${escapeHtml(msg.timeLabel)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;">
            <button type="button" class="place-action-chip ${msg.status === 'Jestem na miejscu' ? 'accent' : ''}" onclick="updateSafetyCheckInStatus(${idx}, 'Jestem na miejscu')">Jestem na miejscu</button>
            <button type="button" class="place-action-chip ${msg.status === 'Spóźnię się 10 min' ? 'accent' : ''}" onclick="updateSafetyCheckInStatus(${idx}, 'Spóźnię się 10 min')">Spóźnię się 10 min</button>
            <button type="button" class="place-action-chip ${msg.sharedWithTrusted ? 'saved' : ''}" onclick="shareCheckInWithTrustedContact(${idx})">
              ${msg.sharedWithTrusted ? '✓ Wysłano zaufanej osobie' : 'Udostępnij zaufanej osobie'}
            </button>
          </div>
        </div>
      `;
    }

    if (msg.type === 'context-react') {
      return `
        <div class="msg-bubble ${cls}">
          <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;opacity:0.75;margin-bottom:2px;">Reakcja · ${escapeHtml(msg.contextLabel)}</span>
          <span>„${escapeHtml(msg.promptQuote)}”</span>
          <span class="msg-time">${msg.time}</span>
        </div>
      `;
    }

    if (msg.type === 'proposal-poll') {
      const cardSide = msg.sender === 'me' ? 'mine' : 'theirs';
      return `
        <div class="proposal-msg-card ${cardSide}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent);">Propozycje spotkania (${msg.options.length})</span>
            <span style="font-size:10px;opacity:0.65;">${msg.time}</span>
          </div>
          ${msg.note ? `<div style="font-size:12.5px;color:var(--text);">Termin / uwaga: <strong>${escapeHtml(msg.note)}</strong></div>` : ''}
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${msg.options.map(opt => {
              const isChosen = msg.chosenPlaceId === opt.id;
              return `
                <div class="proposal-option-row ${isChosen ? 'chosen' : ''}">
                  <div style="min-width:0;">
                    <div style="font-size:12.5px;font-weight:700;">${escapeHtml(opt.name)}</div>
                    <div style="font-size:10.5px;color:var(--text-muted);">${escapeHtml(opt.meta)}</div>
                    ${opt.offer ? `<div style="font-size:10px;color:var(--accent);font-weight:600;margin-top:2px;">${escapeHtml(opt.offer)}</div>` : ''}
                  </div>
                  <button type="button" class="proposal-choose-btn ${isChosen ? 'chosen' : ''}" onclick="pickProposalOption(${idx}, '${opt.id}')">
                    ${isChosen ? '✓ Potwierdzone' : 'Wybierz'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (msg.type === 'place') {
      const cardSide = msg.sender === 'me' ? 'mine' : 'theirs';
      const statusLbl = msg.statusLabel || (msg.accepted ? 'Potwierdzone' : 'Oczekuje');
      return `
        <div class="place-msg-card ${cardSide}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
            <span style="font-size:10.5px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:var(--accent);">Propozycja spotkania</span>
            <span style="font-size:10px;color:var(--text-muted);font-weight:600;">${escapeHtml(statusLbl)}</span>
          </div>
          <div style="font-size:14.5px;font-weight:700;">${escapeHtml(msg.placeName)}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">${escapeHtml(msg.placeMeta)}</div>
          ${msg.placeOffer ? `<div style="margin-top:6px;"><span class="place-ps-offer-pill">Oferta PS: ${escapeHtml(msg.placeOffer)}</span></div>` : ''}
          <div class="place-msg-actions" style="flex-wrap:wrap;">
            <button type="button" class="place-action-pill" onclick="switchTab('map'); closeChatRoom(); selectNativeMapPlace('${msg.placeId}');">Mapa</button>
            <button type="button" class="place-action-pill" onclick="declineOrReschedulePlaceInvite(${idx})">Inny termin</button>
            <button type="button" class="place-action-pill primary" onclick="acceptPlaceInvite(${idx})">${msg.accepted ? '✓ Potwierdzone' : 'Pasuje mi'}</button>
          </div>
          <span class="msg-time">${msg.time}</span>
        </div>
      `;
    }

    if (msg.type === 'photo') {
      const senderLabel = msg.sender === 'me' ? 'Ty' : m.name;
      return `
        <div class="msg-bubble msg-photo-clean ${cls}">
          <div class="photo-msg-wrap ${msg.blurred ? 'blurred' : ''}" id="photo-wrap-${idx}">
            <img src="${msg.url}" alt="${escapeHtml(msg.caption)}" onclick="openFullscreenChatPhoto('${msg.url}', '${escapeHtml(senderLabel)}', '${msg.time}')" />
            ${msg.blurred ? `
              <div class="blur-overlay">
                <span class="blur-badge">18+ · Auto-Blur</span>
                <button class="reveal-btn" type="button" onclick="revealBlurredPhoto(${idx})">Odkryj zdjęcie</button>
              </div>
            ` : ''}
          </div>
          <div class="msg-photo-clean-footer">
            <span>${msg.sensitive ? '18+ · Chronione' : 'Zdjęcie'}</span>
            <span>${msg.time}</span>
          </div>
        </div>
      `;
    }

    if (msg.type === 'voice') {
      const bars = Array.from({ length: 14 }, (_, i) => `<span style="height:${6 + ((i * 7) % 12)}px"></span>`).join('');
      return `
        <div class="msg-bubble ${cls}">
          <div class="voice-box">
            <button type="button" style="width:28px;height:28px;border-radius:50%;border:none;background:rgba(0,0,0,0.22);color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;" onclick="playRealOrSimulatedVoice(${msg.audioUrl ? `'${msg.audioUrl}'` : 'null'}, '${msg.sender === 'me' ? 'Ty' : escapeHtml(m.name)}', '${msg.duration}', this)">▶</button>
            <div class="voice-bars">${bars}</div>
            <span style="font-size:11px;font-weight:700;">${msg.duration}</span>
          </div>
          <span class="msg-time">${msg.time}</span>
        </div>
      `;
    }

    return `<div class="msg-bubble ${cls}">${escapeHtml(msg.text)}<span class="msg-time">${msg.time}</span></div>`;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

function sendChatMessage(e) {
  e.preventDefault();
  const input = document.getElementById('cr-input');
  const text = input ? input.value.trim() : '';
  if (!text || !state.activeChatId) return;
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m) return;
  m.expiresAt = Date.now() + HOURS_72_MS;
  m.messages.push({
    sender: state.chatSenderPerspective,
    type: 'text',
    text,
    time: getNowTime()
  });
  input.value = '';
  saveStateToStorage();
  renderChatHeaderExtras(m);
  renderChatMessages(m);
}

function toggleMoreMenu(forceState) {
  const menu = document.getElementById('more-menu');
  const btn = document.getElementById('dots-btn');
  if (!menu || !btn) return;
  const next = typeof forceState === 'boolean' ? forceState : !menu.classList.contains('open');
  menu.classList.toggle('open', next);
  btn.classList.toggle('active', next);
}

function sendAutoDetectedPhoto() {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m) return;
  photoSendCounter += 1;
  const isSensitive = photoSendCounter % 2 === 0;
  m.expiresAt = Date.now() + HOURS_72_MS;
  m.messages.push({
    sender: state.chatSenderPerspective,
    type: 'photo',
    sensitive: isSensitive,
    blurred: isSensitive,
    caption: isSensitive ? 'Zdjęcie prywatne' : 'Zdjęcie ze spotkania',
    url: isSensitive
      ? 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80'
      : 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80',
    time: getNowTime()
  });
  saveStateToStorage();
  renderChatMessages(m);
  showToast(isSensitive ? 'System wykrył treść 18+ · Auto-Blur' : 'Wysłano zdjęcie');
}

function revealBlurredPhoto(index) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[index]) return;
  m.messages[index].blurred = false;
  saveStateToStorage();
  renderChatMessages(m);
}

/* PROPOZYCJE MIEJSCA I PLANOWANIE SPOTKANIA */
function proposePlaceInChat(placeId) {
  const pl = MAP_PLACES.find(x => x.id === placeId);
  if (!pl) return;
  const targetMatch = state.matches.find(x => x.id === state.activeChatId) || state.matches[0];
  if (!targetMatch) {
    showToast('Najpierw dopasuj osobę w Odkrywaj');
    return;
  }
  targetMatch.expiresAt = Date.now() + HOURS_72_MS;
  targetMatch.messages.push({
    sender: state.chatSenderPerspective,
    type: 'place',
    placeId: pl.id,
    placeName: pl.name,
    placeMeta: `${pl.address} · ${pl.time}`,
    placeOffer: pl.psOffer || '',
    accepted: false,
    statusLabel: 'Oczekuje na potwierdzenie',
    time: getNowTime()
  });
  saveStateToStorage();
  switchTab('chats');
  openChatRoom(targetMatch.id);
  showToast(`Wysłano propozycję spotkania: ${pl.name}`);
}

function acceptPlaceInvite(msgIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const msg = m.messages[msgIdx];
  msg.accepted = true;
  msg.statusLabel = 'Potwierdzone';
  state.activeCheckIns[m.id] = {
    placeName: msg.placeName,
    timeLabel: msg.placeMeta.split('·').pop().trim(),
    status: 'Potwierdzone',
    sharedWithTrusted: false
  };
  saveStateToStorage();
  renderChatHeaderExtras(m);
  renderChatMessages(m);
  showToast('Potwierdzono spotkanie i dodano Check-in');
}

function declineOrReschedulePlaceInvite(msgIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  m.messages[msgIdx].statusLabel = 'Wolę inny termin';
  saveStateToStorage();
  renderChatMessages(m);
  togglePlanMeetPicker(true);
  showToast('Wybierz inny termin lub miejsce');
}

function getAvailablePlanPlaces() {
  const inRadius = MAP_PLACES.filter(pl => typeof pl.distanceKm !== 'number' || pl.distanceKm <= state.radiusKm);
  return inRadius.length ? inRadius : MAP_PLACES;
}

function selectPlanMeetTime(label, btn) {
  selectSingle(btn);
  const inp = document.getElementById('plan-meet-note-input');
  if (inp) inp.value = label;
}

function togglePlanMeetPicker(forceState) {
  const picker = document.getElementById('plan-meet-picker');
  if (!picker) return;
  const nextOpen = typeof forceState === 'boolean' ? forceState : !picker.classList.contains('open');
  if (nextOpen) {
    toggleMoreMenu(false);
    const gamePopover = document.getElementById('game-hub-popover');
    if (gamePopover) gamePopover.classList.remove('open');
    const places = getAvailablePlanPlaces();
    if (selectedPlanPlaceIds.size === 0 && places[0]) {
      selectedPlanPlaceIds.add(places[0].id);
    }
    renderPlanMeetPicker();
    picker.classList.add('open');
  } else {
    picker.classList.remove('open');
  }
}

function togglePlanPlaceChoice(placeId) {
  if (selectedPlanPlaceIds.has(placeId)) {
    selectedPlanPlaceIds.delete(placeId);
  } else {
    if (selectedPlanPlaceIds.size >= 3) {
      showToast('Możesz wybrać maksymalnie 3 miejsca');
      return;
    }
    selectedPlanPlaceIds.add(placeId);
  }
  renderPlanMeetPicker();
}

function renderPlanMeetPicker() {
  const listEl = document.getElementById('plan-meet-list');
  const counterEl = document.getElementById('plan-meet-counter');
  const miniCanvas = document.getElementById('plan-meet-map-canvas');
  if (!listEl || !counterEl) return;

  const places = getAvailablePlanPlaces();
  counterEl.textContent = `${selectedPlanPlaceIds.size} / 3`;

  const lastId = Array.from(selectedPlanPlaceIds).pop() || (places[0] && places[0].id);
  const focusPlace = places.find(p => p.id === lastId) || places[0];
  if (miniCanvas && focusPlace) {
    drawOledCityMap(miniCanvas, focusPlace.lat, focusPlace.lng, 1.35, focusPlace);
  }

  listEl.innerHTML = places.map(pl => {
    const isSel = selectedPlanPlaceIds.has(pl.id);
    return `
      <div class="plan-pick-item ${isSel ? 'selected' : ''}" onclick="togglePlanPlaceChoice('${pl.id}')">
        <div style="min-width:0;">
          <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(pl.name)}</div>
          <div style="font-size:10.5px;color:var(--text-muted);">${escapeHtml(pl.type)} · ${escapeHtml(pl.address)}${pl.psOffer ? ' · Oferta PS' : ''}</div>
        </div>
        <span style="width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0;${isSel ? 'background:var(--accent);color:#000;' : 'border:1px solid var(--hairline-strong);color:var(--text-muted);'}">
          ${isSel ? '✓' : '+'}
        </span>
      </div>
    `;
  }).join('');
}

function submitMeetingProposals() {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m) return;
  const chosen = MAP_PLACES.filter(pl => selectedPlanPlaceIds.has(pl.id)).slice(0, 3);
  if (!chosen.length) {
    showToast('Wybierz od 1 do 3 miejsc z listy');
    return;
  }
  const noteInput = document.getElementById('plan-meet-note-input');
  const note = noteInput ? noteInput.value.trim() : '';

  m.expiresAt = Date.now() + HOURS_72_MS;
  const proposalMsg = {
    sender: state.chatSenderPerspective,
    type: 'proposal-poll',
    note,
    chosenPlaceId: null,
    options: chosen.map(pl => ({
      id: pl.id,
      name: pl.name,
      meta: `${pl.type} · ${pl.address}`,
      offer: pl.psOffer || ''
    })),
    time: getNowTime()
  };
  m.messages.push(proposalMsg);

  selectedPlanPlaceIds.clear();
  togglePlanMeetPicker(false);
  saveStateToStorage();
  renderChatMessages(m);
  showToast('Wysłano propozycje spotkania');
}

function pickProposalOption(msgIdx, placeId) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx] || m.messages[msgIdx].type !== 'proposal-poll') return;
  const poll = m.messages[msgIdx];
  poll.chosenPlaceId = placeId;
  const opt = poll.options.find(o => o.id === placeId);
  if (opt) {
    state.activeCheckIns[m.id] = {
      placeName: opt.name,
      timeLabel: poll.note || 'Ustalony termin',
      status: 'Potwierdzone',
      sharedWithTrusted: false
    };
    renderChatHeaderExtras(m);
    showToast(`Potwierdzono miejsce: ${opt.name}`);
  }
  saveStateToStorage();
  renderChatMessages(m);
}

/* CHECK-IN BEZPIECZEŃSTWA */
function sendSafetyCheckInCard(customPlaceName, customTimeLabel) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m) return;
  const placeName = customPlaceName || 'Roast & Velvet Lab · ul. Mokotowska 42';
  const timeLabel = customTimeLabel || 'Dziś · 19:30';
  state.activeCheckIns[m.id] = {
    placeName,
    timeLabel,
    status: 'Zaplanowane',
    sharedWithTrusted: false
  };
  m.messages.push({
    sender: 'me',
    type: 'safety-checkin',
    placeName,
    timeLabel,
    status: 'Zaplanowane',
    sharedWithTrusted: false,
    time: getNowTime()
  });
  saveStateToStorage();
  renderChatHeaderExtras(m);
  renderChatMessages(m);
  showToast('Dodano kartę Check-in spotkania');
}

function updateSafetyCheckInStatus(msgIdx, newStatus) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const msg = m.messages[msgIdx];
  msg.status = newStatus;
  if (state.activeCheckIns[m.id]) {
    state.activeCheckIns[m.id].status = newStatus;
  }
  saveStateToStorage();
  renderChatHeaderExtras(m);
  renderChatMessages(m);
  showToast(`Status Check-in: ${newStatus}`);
}

function shareCheckInWithTrustedContact(msgIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  m.messages[msgIdx].sharedWithTrusted = true;
  if (state.activeCheckIns[m.id]) {
    state.activeCheckIns[m.id].sharedWithTrusted = true;
  }
  saveStateToStorage();
  renderChatMessages(m);
  showToast(`Wysłano plan spotkania do: ${state.privacy.trustedContact}`);
}
