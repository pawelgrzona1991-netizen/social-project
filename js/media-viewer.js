/* ============================================================
 * media-viewer.js — Pełnoekranowa galeria/stories, komentarze i karuzele
 * ============================================================ */

/* DOMYŚLNE KOMENTARZE DO ZDJĘĆ I STORIES (DEMO + LOCALSTORAGE) */
const PHOTO_COMMENTS_STORAGE_KEY = 'project_social_photo_comments_v1';

const DEFAULT_PHOTO_COMMENTS = {
  default_gallery: [
    {
      author: 'Karolina, 25',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&q=80',
      text: 'Świetne światło na tym ujęciu!'
    },
    {
      author: 'Michał, 28',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
      text: 'Gdzie było robione to zdjęcie?'
    },
    {
      author: 'Natalia, 24',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
      text: 'Mega klimat, pasuje idealnie 🔥'
    }
  ],
  default_story: [
    {
      author: 'Aleksandra, 26',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',
      text: 'Też tam dzisiaj jestem!'
    },
    {
      author: 'Kuba, 29',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
      text: 'Ale dobry wieczór się zapowiada ✨'
    }
  ]
};

function loadPhotoCommentsStore() {
  try {
    const raw = localStorage.getItem(PHOTO_COMMENTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function savePhotoCommentsStore(store) {
  try {
    localStorage.setItem(PHOTO_COMMENTS_STORAGE_KEY, JSON.stringify(store));
  } catch (e) {}
}

function getCommentsForMediaKey(mediaKey, mode = 'gallery') {
  const store = loadPhotoCommentsStore();
  if (Array.isArray(store[mediaKey])) return store[mediaKey];
  const fallback = mode === 'story' ? DEFAULT_PHOTO_COMMENTS.default_story : DEFAULT_PHOTO_COMMENTS.default_gallery;
  return fallback.map(item => ({ ...item }));
}

function appendCommentToMediaKey(mediaKey, mode, commentObj) {
  const store = loadPhotoCommentsStore();
  const current = getCommentsForMediaKey(mediaKey, mode);
  current.push(commentObj);
  store[mediaKey] = current;
  savePhotoCommentsStore(store);
  return current;
}

/* RENDEROWANIE KOMENTARZY W PEŁNOEKRANOWYM PODGLĄDZIE */
function renderFullscreenComments(mediaKey, mode) {
  const streamEl = document.getElementById('fs-comments-stream');
  const overlayEl = document.getElementById('fs-comments-overlay');
  const scrimEl = document.getElementById('fs-comments-scrim');
  if (!streamEl || !overlayEl) return;

  if (!mediaKey || mode === 'chat') {
    overlayEl.style.display = 'none';
    if (scrimEl) scrimEl.style.display = 'none';
    return;
  }

  overlayEl.style.display = 'flex';
  if (scrimEl) scrimEl.style.display = 'block';

  const comments = getCommentsForMediaKey(mediaKey, mode);
  streamEl.innerHTML = comments.map(c => `
    <div class="fs-comment-row">
      <img class="fs-comment-avatar" src="${escapeHtml(c.avatar)}" alt="" loading="lazy" />
      <div class="fs-comment-body">
        <div class="fs-comment-author">${escapeHtml(c.author)}</div>
        <div class="fs-comment-text">${escapeHtml(c.text)}</div>
      </div>
    </div>
  `).join('');

  streamEl.scrollTop = streamEl.scrollHeight;
}

function submitFullscreenPhotoComment(event) {
  if (event) event.preventDefault();
  if (!activeGalleryContext || !activeGalleryContext.mediaKey) return;

  const input = document.getElementById('fs-comment-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const currentUserName = (typeof state !== 'undefined' && state.userProfile && state.userProfile.name)
    ? state.userProfile.name
    : 'Ty';
  const currentUserAvatar = (typeof state !== 'undefined' && state.userProfile && Array.isArray(state.userProfile.photos) && state.userProfile.photos[0])
    ? state.userProfile.photos[0]
    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80';

  appendCommentToMediaKey(activeGalleryContext.mediaKey, activeGalleryContext.mode, {
    author: currentUserName,
    avatar: currentUserAvatar,
    text
  });

  input.value = '';
  renderFullscreenComments(activeGalleryContext.mediaKey, activeGalleryContext.mode);

  if (typeof showToast === 'function') {
    showToast('Dodano komentarz do zdjęcia');
  }
}

/* PRZEMIJAJĄCE, POJEDYNCZE KOMENTARZE W SEKCJI DISCOVER */
let discoverCommentTimer = null;
let discoverCommentHideTimer = null;
let discoverCommentCycleIdx = 0;

function stopDiscoverEphemeralComments() {
  if (discoverCommentTimer) {
    clearInterval(discoverCommentTimer);
    discoverCommentTimer = null;
  }
  if (discoverCommentHideTimer) {
    clearTimeout(discoverCommentHideTimer);
    discoverCommentHideTimer = null;
  }
  const el = document.getElementById('discover-ephemeral-comment');
  if (el) el.classList.remove('visible');
}

function startDiscoverEphemeralComments(profileId) {
  stopDiscoverEphemeralComments();
  const card = document.querySelector('.profile-card');
  if (!card || !profileId) return;

  let badge = document.getElementById('discover-ephemeral-comment');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'discover-ephemeral-comment';
    badge.className = 'discover-ephemeral-comment';
    badge.innerHTML = `
      <img id="discover-ephemeral-avatar" src="" alt="" />
      <div class="discover-ephemeral-copy">
        <span id="discover-ephemeral-name" class="discover-ephemeral-name"></span>
        <span id="discover-ephemeral-text" class="discover-ephemeral-text"></span>
      </div>
    `;
    card.appendChild(badge);
  }

  const mediaKey = `gallery_${profileId}_0`;
  const comments = getCommentsForMediaKey(mediaKey, 'gallery');
  if (!comments.length) return;

  discoverCommentCycleIdx = 0;

  const showSingleComment = () => {
    const item = comments[discoverCommentCycleIdx % comments.length];
    discoverCommentCycleIdx += 1;

    const avatarEl = document.getElementById('discover-ephemeral-avatar');
    const nameEl = document.getElementById('discover-ephemeral-name');
    const textEl = document.getElementById('discover-ephemeral-text');
    if (!avatarEl || !nameEl || !textEl) return;

    avatarEl.src = item.avatar;
    nameEl.textContent = item.author;
    textEl.textContent = item.text;

    badge.classList.add('visible');

    if (discoverCommentHideTimer) clearTimeout(discoverCommentHideTimer);
    discoverCommentHideTimer = setTimeout(() => {
      badge.classList.remove('visible');
    }, 3400);
  };

  setTimeout(showSingleComment, 900);
  discoverCommentTimer = setInterval(showSingleComment, 6200);
}

/* RENDEROWANIE PODSTAWOWYCH INFORMACJI */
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
      <span>${r.val}</span>
    </span>
  `).join('')}</div>`;
}

function renderMediaCardsHtml(items, kind, uniqueSuffix = '', reactProfileId = '') {
  if (!items || !items.length) return `<p class="apple-muted">Brak dodanych pozycji.</p>`;
  const trackId = `carousel-${kind}-${uniqueSuffix || Math.random().toString(36).slice(2, 7)}`;

  if (kind === 'music') {
    const cardsHtml = items.map(it => `
      <div class="music-carousel-card">
        <img class="music-carousel-cover" src="${it.cover}" alt="${escapeHtml(it.title)}" loading="lazy" />
        <div class="music-carousel-title">${escapeHtml(it.title)}</div>
        <div class="music-carousel-artist">${escapeHtml(it.artist || '')}</div>
        ${reactProfileId ? `<button type="button" class="media-react-mini-btn" onclick="reactToProfileElement('${reactProfileId}', 'Ulubiony utwór', '${escapeHtml(it.title)} — ${escapeHtml(it.artist || '')}')">Zagadaj o utwór</button>` : ''}
      </div>
    `).join('');

    return `
      <div class="media-carousel-wrap">
        <div id="${trackId}" class="media-carousel-track">${cardsHtml}</div>
        <div class="carousel-nav-row">
          <button type="button" class="carousel-arrow-btn" aria-label="Przewiń muzykę w lewo" onclick="scrollMediaCarousel('${trackId}', -260)">‹</button>
          <button type="button" class="carousel-arrow-btn" aria-label="Przewiń muzykę w prawo" onclick="scrollMediaCarousel('${trackId}', 260)">›</button>
        </div>
      </div>
    `;
  }

  const movieCardsHtml = items.map(it => {
    const fwHref = it.filmwebUrl || it.extUrl || `https://www.filmweb.pl/search?q=${encodeURIComponent(it.title)}`;
    return `
      <div class="fw-carousel-card">
        <a href="${fwHref}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(it.title)} — Filmweb" style="text-decoration:none;color:inherit;">
          <div class="fw-poster-frame">
            <img src="${it.cover}" alt="${escapeHtml(it.title)}" loading="lazy" />
          </div>
          <div class="fw-movie-title" style="margin-top:6px;">${escapeHtml(it.title)}</div>
        </a>
        ${reactProfileId ? `<button type="button" class="media-react-mini-btn" onclick="reactToProfileElement('${reactProfileId}', 'Ulubiony film', '${escapeHtml(it.title)}')">Zagadaj o film</button>` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="media-carousel-wrap">
      <div id="${trackId}" class="media-carousel-track">${movieCardsHtml}</div>
      <div class="carousel-nav-row">
        <button type="button" class="carousel-arrow-btn" aria-label="Przewiń filmy w lewo" onclick="scrollMediaCarousel('${trackId}', -240)">‹</button>
        <button type="button" class="carousel-arrow-btn" aria-label="Przewiń filmy w prawo" onclick="scrollMediaCarousel('${trackId}', 240)">›</button>
      </div>
    </div>
  `;
}

/* OBSŁUGA GESTÓW I DOTKNIĘĆ W GALERII */
let galleryPointerStart = null;

function handleGalleryPointerDown(event) {
  if (!activeGalleryContext || event.button > 0) return;
  if (event.target.closest('button, input, form, a, .fs-comments-overlay')) return;
  galleryPointerStart = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    target: event.target
  };
}

function handleGalleryPointerUp(event) {
  if (!galleryPointerStart || galleryPointerStart.id !== event.pointerId) return;
  const start = galleryPointerStart;
  galleryPointerStart = null;

  if (!activeGalleryContext || start.target.closest('button, input, form, a, .fs-comments-overlay')) return;

  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);

  if (absX > 42 && absX > absY * 1.25) {
    event.preventDefault();
    event.stopPropagation();
    stepGallerySlide(dx < 0 ? 1 : -1);
    return;
  }

  if (absX < 12 && absY < 12) {
    const stage = document.querySelector('.fs-media-stage');
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const relativeX = event.clientX - rect.left;
    if (relativeX < rect.width * 0.38) stepGallerySlide(-1);
    else if (relativeX > rect.width * 0.62) stepGallerySlide(1);
  }
}

function ensureGalleryPointerHandlers() {
  const stage = document.querySelector('.fs-media-stage');
  if (!stage || stage.dataset.galleryGestures === 'ready') return;
  stage.dataset.galleryGestures = 'ready';
  stage.addEventListener('pointerdown', handleGalleryPointerDown, { passive: true });
  stage.addEventListener('pointerup', handleGalleryPointerUp);
  stage.addEventListener('pointercancel', () => { galleryPointerStart = null; });
}

/* PEŁNOEKRANOWA GALERIA ZDJĘĆ (ODKRYWAJ + STORIES + ZDJĘCIA W CZACIE) */
let activeGalleryContext = null;

function openProfilePhotoGallery(profileId, startIdx = 0) {
  const p = DEMO_PROFILES.find(x => x.id === profileId);
  if (!p) return;
  const slides = (Array.isArray(p.gallery) && p.gallery.length)
    ? p.gallery
    : [{ url: p.photo, caption: `${p.name}, ${p.age}` }];

  const safeIdx = Math.max(0, Math.min(slides.length - 1, startIdx));
  activeGalleryContext = {
    mode: 'gallery',
    profileId,
    authorName: `${p.name}, ${p.age}`,
    authorAvatar: p.photo,
    slides,
    index: safeIdx,
    mediaKey: `gallery_${profileId}_${safeIdx}`
  };
  renderActiveFullscreenGallery();
}

function openStoryViewer(profileId, slideIdx = 0) {
  const p = DEMO_PROFILES.find(x => x.id === profileId);
  if (!p || !p.stories || !p.stories.length) return;
  state.seenStories.add(profileId);
  renderChatsStories();

  const safeIdx = Math.max(0, Math.min(p.stories.length - 1, slideIdx));
  activeGalleryContext = {
    mode: 'story',
    profileId,
    authorName: `${p.name}, ${p.age}`,
    authorAvatar: p.photo,
    slides: p.stories,
    index: safeIdx,
    mediaKey: `story_${profileId}_${safeIdx}`
  };
  renderActiveFullscreenGallery();
}

function renderActiveFullscreenGallery() {
  if (!activeGalleryContext) return;
  const { mode, profileId, authorName, authorAvatar, slides, index } = activeGalleryContext;
  activeGalleryContext.mediaKey = `${mode}_${profileId}_${index}`;

  const slide = slides[index];
  const viewer = document.getElementById('fullscreen-media-viewer');
  ensureGalleryPointerHandlers();
  const progRow = document.getElementById('fs-progress-row');
  const tapL = document.getElementById('fs-tap-left');
  const tapR = document.getElementById('fs-tap-right');
  const counterPill = document.getElementById('fs-counter-pill');

  progRow.style.display = 'flex';
  tapL.style.display = 'block';
  tapR.style.display = 'block';
  counterPill.style.display = 'inline-block';
  counterPill.textContent = `${index + 1} / ${slides.length}`;

  progRow.innerHTML = slides.map((_, i) => `
    <div class="fs-progress-seg ${i < index ? 'done' : (i === index ? 'active' : '')}"></div>
  `).join('');

  document.getElementById('fs-author-avatar').src = authorAvatar;
  document.getElementById('fs-author-name').textContent = authorName;
  document.getElementById('fs-author-meta').textContent = mode === 'story'
    ? `Story · ${slide.time || 'Teraz'}`
    : `Galeria zdjęć · ${index + 1} z ${slides.length}`;
  document.getElementById('fs-main-image').src = slide.url;
  document.getElementById('fs-caption').textContent = slide.caption || '';

  renderFullscreenComments(activeGalleryContext.mediaKey, mode);
  viewer.classList.add('open');
}

function stepGallerySlide(delta) {
  if (!activeGalleryContext) return;
  const nextIdx = activeGalleryContext.index + delta;
  if (nextIdx < 0) {
    activeGalleryContext.index = 0;
    renderActiveFullscreenGallery();
  } else if (nextIdx >= activeGalleryContext.slides.length) {
    closeFullscreenViewer();
  } else {
    activeGalleryContext.index = nextIdx;
    renderActiveFullscreenGallery();
  }
}

function openFullscreenChatPhoto(url, senderLabel, timeLabel) {
  activeGalleryContext = null;
  const viewer = document.getElementById('fullscreen-media-viewer');
  document.getElementById('fs-progress-row').style.display = 'none';
  document.getElementById('fs-tap-left').style.display = 'none';
  document.getElementById('fs-tap-right').style.display = 'none';
  document.getElementById('fs-counter-pill').style.display = 'none';

  const m = state.matches.find(x => x.id === state.activeChatId);
  document.getElementById('fs-author-avatar').src = m ? m.photo : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80';
  document.getElementById('fs-author-name').textContent = senderLabel;
  document.getElementById('fs-author-meta').textContent = `Zdjęcie z rozmowy · ${timeLabel}`;
  document.getElementById('fs-main-image').src = url;
  document.getElementById('fs-caption').textContent = '';

  renderFullscreenComments(null, 'chat');
  viewer.classList.add('open');
}

function closeFullscreenViewer() {
  activeGalleryContext = null;
  const viewer = document.getElementById('fullscreen-media-viewer');
  if (viewer) viewer.classList.remove('open');
}
