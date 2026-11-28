/* ============================================================
 * media-viewer.js — Karuzele muzyki/filmów oraz pełnoekranowa galeria i stories
 * ============================================================ */

let activeGalleryContext = null;

function scrollMediaCarousel(trackId, delta) {
  const el = document.getElementById(trackId);
  if (el) el.scrollBy({ left: delta, behavior: 'smooth' });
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

function openProfilePhotoGallery(profileId, startIdx = 0) {
  const p = DEMO_PROFILES.find(x => x.id === profileId);
  if (!p) return;
  const slides = (Array.isArray(p.gallery) && p.gallery.length)
    ? p.gallery
    : [{ url: p.photo, caption: `${p.name}, ${p.age}` }];

  activeGalleryContext = {
    mode: 'gallery',
    authorName: `${p.name}, ${p.age}`,
    authorAvatar: p.photo,
    slides,
    index: Math.max(0, Math.min(slides.length - 1, startIdx))
  };
  renderActiveFullscreenGallery();
}

function openStoryViewer(profileId, slideIdx = 0) {
  const p = DEMO_PROFILES.find(x => x.id === profileId);
  if (!p || !p.stories || !p.stories.length) return;
  state.seenStories.add(profileId);
  saveStateToStorage();
  if (typeof renderChatsStories === 'function') renderChatsStories();

  activeGalleryContext = {
    mode: 'story',
    authorName: `${p.name}, ${p.age}`,
    authorAvatar: p.photo,
    slides: p.stories,
    index: Math.max(0, Math.min(p.stories.length - 1, slideIdx))
  };
  renderActiveFullscreenGallery();
}

function renderActiveFullscreenGallery() {
  if (!activeGalleryContext) return;
  const { mode, authorName, authorAvatar, slides, index } = activeGalleryContext;
  const slide = slides[index];
  const viewer = document.getElementById('fullscreen-media-viewer');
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
  viewer.classList.add('open');
}

function closeFullscreenViewer() {
  activeGalleryContext = null;
  const viewer = document.getElementById('fullscreen-media-viewer');
  if (viewer) viewer.classList.remove('open');
}
