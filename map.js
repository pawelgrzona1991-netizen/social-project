/* ============================================================
 * map.js — Natywna interaktywna mapa wektorowa OLED Dark Glass (zakładka Mapa)
 * ============================================================ */

const nativeMapState = {
  initialized: false,
  centerLat: 52.2272,
  centerLng: 21.0145,
  zoom: 1,
  dragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragStartLat: 52.2272,
  dragStartLng: 21.0145,
  filteredPlaces: []
};

function latLngToScreen(lat, lng, width, height) {
  const scale = 32000 * nativeMapState.zoom;
  const x = width * 0.5 + (lng - nativeMapState.centerLng) * scale * 0.62;
  const y = height * 0.48 - (lat - nativeMapState.centerLat) * scale;
  return { x, y };
}

function drawOledCityMap(canvas, centerLat, centerLng, zoom, highlightPlace) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(100, Math.round(rect.width || canvas.width || 390));
  const h = Math.max(100, Math.round(rect.height || canvas.height || 640));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  ctx.fillStyle = '#07090c';
  ctx.fillRect(0, 0, w, h);

  const scale = 32000 * zoom;
  const toPt = (lat, lng) => ({
    x: w * 0.5 + (lng - centerLng) * scale * 0.62,
    y: h * 0.48 - (lat - centerLat) * scale
  });

  /* WISŁA */
  const riverPts = [
    [52.212, 21.045], [52.222, 21.041], [52.231, 21.036], [52.241, 21.028]
  ].map(([la, ln]) => toPt(la, ln));
  ctx.strokeStyle = 'rgba(28, 52, 68, 0.55)';
  ctx.lineWidth = Math.max(18, 28 * zoom);
  ctx.lineCap = 'round';
  ctx.beginPath();
  riverPts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
  ctx.stroke();

  /* PARKI */
  const parks = [
    { lat: 52.2155, lng: 21.032, r: 46 },
    { lat: 52.2215, lng: 21.024, r: 24 },
    { lat: 52.214, lng: 21.001, r: 44 }
  ];
  parks.forEach(pk => {
    const pt = toPt(pk.lat, pk.lng);
    ctx.fillStyle = 'rgba(163, 230, 53, 0.045)';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pk.r * zoom, 0, Math.PI * 2);
    ctx.fill();
  });

  /* SIATKA ULIC ŚRÓDMIEŚCIA */
  const streets = [
    [[52.220, 21.019], [52.236, 21.012], 'ul. Marszałkowska', true],
    [[52.221, 21.022], [52.235, 21.016], 'ul. Krucza', false],
    [[52.221, 21.024], [52.232, 21.019], 'ul. Mokotowska', false],
    [[52.228, 21.002], [52.232, 21.034], 'Al. Jerozolimskie', true],
    [[52.224, 21.005], [52.226, 21.025], 'ul. Wspólna', false],
    [[52.226, 21.008], [52.230, 21.016], 'ul. Poznańska', false],
    [[52.222, 21.004], [52.224, 21.028], 'ul. Koszykowa', false],
    [[52.218, 21.007], [52.235, 21.001], 'Al. Jana Pawła II', true]
  ];

  streets.forEach(([p1, p2, label, major]) => {
    const a = toPt(p1[0], p1[1]);
    const b = toPt(p2[0], p2[1]);
    ctx.strokeStyle = major ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.085)';
    ctx.lineWidth = major ? Math.max(2.5, 4 * zoom) : Math.max(1.4, 2.2 * zoom);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    if (label) {
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      ctx.fillStyle = 'rgba(150, 151, 160, 0.42)';
      ctx.font = '600 9px Inter, -apple-system, sans-serif';
      ctx.fillText(label, mx + 4, my - 4);
    }
  });

  /* ETYKIETY DZIELNIC */
  const districts = [
    [52.2305, 21.011, 'ŚRÓDMIEŚCIE'],
    [52.2235, 21.029, 'POWIŚLE'],
    [52.2185, 21.015, 'MOKOTÓW PŁN.']
  ];
  districts.forEach(([la, ln, name]) => {
    const pt = toPt(la, ln);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.font = '700 10px Inter, -apple-system, sans-serif';
    ctx.fillText(name, pt.x, pt.y);
  });

  if (highlightPlace) {
    const hp = toPt(highlightPlace.lat, highlightPlace.lng);
    ctx.fillStyle = 'rgba(163, 230, 53, 0.22)';
    ctx.beginPath();
    ctx.arc(hp.x, hp.y, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.arc(hp.x, hp.y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5f5f7';
    ctx.font = '700 11px Inter, -apple-system, sans-serif';
    ctx.fillText(highlightPlace.name, hp.x + 11, hp.y + 4);
  }

  ctx.restore();
}

function syncNativeMapCanvasSize() {
  const wrap = document.getElementById('native-map-wrap');
  const canvas = document.getElementById('native-map-canvas');
  if (!wrap || !canvas) return { w: 390, h: 640 };
  const rect = wrap.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width || wrap.clientWidth || 390));
  const h = Math.max(1, Math.round(rect.height || wrap.clientHeight || 640));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  return { w, h };
}

function renderNativeMapFrame() {
  const wrap = document.getElementById('native-map-wrap');
  const canvas = document.getElementById('native-map-canvas');
  const pinsLayer = document.getElementById('native-map-pins');
  if (!wrap || !canvas || !pinsLayer) return;

  const { w, h } = syncNativeMapCanvasSize();
  const activePlace = (nativeMapState.filteredPlaces || []).find(x => x.id === state.selectedMapPlaceId) || null;
  drawOledCityMap(canvas, nativeMapState.centerLat, nativeMapState.centerLng, nativeMapState.zoom, activePlace);

  pinsLayer.innerHTML = (nativeMapState.filteredPlaces || []).map(pl => {
    const pt = latLngToScreen(pl.lat, pl.lng, w, h);
    const isActive = pl.id === state.selectedMapPlaceId;
    const distLabel = typeof pl.distanceKm === 'number' ? ` · ${pl.distanceKm.toFixed(1)} km` : '';
    return `
      <div class="leaflet-ps-pin ${isActive ? 'active' : ''}" style="left:${pt.x}px;top:${pt.y}px;" onclick="selectNativeMapPlace('${pl.id}')">
        <span class="leaflet-ps-pin-label">${escapeHtml(pl.name)}${distLabel}</span>
        <span class="leaflet-ps-pin-dot"></span>
      </div>
    `;
  }).join('');
}

function ensureNativeMap() {
  const wrap = document.getElementById('native-map-wrap');
  if (!wrap) return;
  if (!nativeMapState.initialized) {
    nativeMapState.initialized = true;
    wrap.addEventListener('pointerdown', e => {
      if (e.target.closest('.leaflet-ps-pin')) return;
      nativeMapState.dragging = true;
      nativeMapState.dragStartX = e.clientX;
      nativeMapState.dragStartY = e.clientY;
      nativeMapState.dragStartLat = nativeMapState.centerLat;
      nativeMapState.dragStartLng = nativeMapState.centerLng;
    });
    window.addEventListener('pointermove', e => {
      if (!nativeMapState.dragging) return;
      const dx = e.clientX - nativeMapState.dragStartX;
      const dy = e.clientY - nativeMapState.dragStartY;
      const scale = 32000 * nativeMapState.zoom;
      nativeMapState.centerLng = nativeMapState.dragStartLng - dx / (scale * 0.62);
      nativeMapState.centerLat = nativeMapState.dragStartLat + dy / scale;
      renderNativeMapFrame();
    });
    window.addEventListener('pointerup', () => {
      nativeMapState.dragging = false;
    });
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      adjustNativeMapZoom(e.deltaY < 0 ? 0.16 : -0.16);
    }, { passive: false });
  }
  renderNativeMapFrame();
}

function adjustNativeMapZoom(delta) {
  nativeMapState.zoom = Math.max(0.65, Math.min(2.6, nativeMapState.zoom + delta));
  renderNativeMapFrame();
}

function flyNativeMapTo(lat, lng) {
  const startLat = nativeMapState.centerLat;
  const startLng = nativeMapState.centerLng;
  const startTime = performance.now();
  const duration = 360;
  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    nativeMapState.centerLat = startLat + (lat - startLat) * ease;
    nativeMapState.centerLng = startLng + (lng - startLng) * ease;
    renderNativeMapFrame();
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function selectNativeMapPlace(placeId) {
  state.selectedMapPlaceId = placeId;
  const pl = MAP_PLACES.find(x => x.id === placeId);
  if (pl) flyNativeMapTo(pl.lat, pl.lng);
  renderMapSection();
  const stripEl = document.getElementById('gmap-photo-event-strip');
  if (stripEl) {
    const activeTile = stripEl.querySelector('.gmap-thumb-tile.active');
    if (activeTile && typeof activeTile.scrollIntoView === 'function') {
      activeTile.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }
}

function filterMapPlaces(category, btn) {
  if (btn) selectSingle(btn);
  state.mapFilter = category;
  renderMapSection();
}

function toggleTonightRadar() {
  state.tonightActive = !state.tonightActive;
  saveStateToStorage();
  renderMapSection();
  showToast(state.tonightActive ? 'Radar „Dziś wieczorem” aktywny' : 'Wyłączono Twój status na dziś wieczór');
}

function renderMapSection() {
  const stripEl = document.getElementById('gmap-photo-event-strip');
  const cardEl = document.getElementById('gmap-bottom-card');
  const mapPill = document.getElementById('map-radius-pill');
  const radarBox = document.getElementById('tonight-radar-box');
  if (!stripEl || !cardEl) return;
  if (mapPill) mapPill.textContent = `≤ ${state.radiusKm} km`;

  if (radarBox) {
    if (state.mapFilter === 'Dziś wieczorem') {
      const activeRadar = TONIGHT_PEOPLE_RADAR[0];
      const prof = DEMO_PROFILES.find(x => x.id === activeRadar.profileId);
      radarBox.innerHTML = `
        <div class="tonight-radar-banner">
          <div style="min-width:0;">
            <div style="font-weight:700;color:var(--accent-bright);">Twój status dziś: ${state.tonightActive ? escapeHtml(state.tonightActivity) : 'Wyłączony'}</div>
            <div style="color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${prof ? escapeHtml(prof.name) : 'Julia'} · ${escapeHtml(activeRadar.plan)}</div>
          </div>
          <button type="button" class="place-action-chip ${state.tonightActive ? 'accent' : ''}" onclick="toggleTonightRadar()">
            ${state.tonightActive ? 'Aktywny' : 'Włącz'}
          </button>
        </div>
      `;
    } else {
      radarBox.innerHTML = '';
    }
  }

  let items = MAP_PLACES.filter(pl => (typeof pl.distanceKm !== 'number' || pl.distanceKm <= state.radiusKm));
  if (state.mapFilter === 'Oferta PS') {
    items = items.filter(pl => Boolean(pl.psOffer));
  } else if (state.mapFilter === 'Dziś wieczorem') {
    items = items.filter(pl => pl.time.toLowerCase().includes('dziś') || pl.time.toLowerCase().includes('piątek') || pl.canReserve);
  } else if (state.mapFilter !== 'Wszystkie') {
    items = items.filter(pl => pl.type === state.mapFilter);
  }

  nativeMapState.filteredPlaces = items;

  if (!items.length) {
    stripEl.innerHTML = '';
    cardEl.innerHTML = `<p class="apple-muted" style="margin:0;">Brak miejsc w promieniu ${state.radiusKm} km. Zwiększ odległość w Filtrach.</p>`;
    ensureNativeMap();
    return;
  }

  if (!items.some(x => x.id === state.selectedMapPlaceId)) {
    state.selectedMapPlaceId = items[0].id;
  }

  const activePlace = items.find(x => x.id === state.selectedMapPlaceId) || items[0];

  stripEl.innerHTML = items.map(pl => {
    const isActive = pl.id === activePlace.id;
    return `
      <div class="gmap-thumb-tile ${isActive ? 'active' : ''}" onclick="selectNativeMapPlace('${pl.id}')">
        <img src="${pl.photo}" alt="${escapeHtml(pl.name)}" />
        <div class="gmap-thumb-scrim"></div>
        <div class="gmap-thumb-label">
          <div class="gmap-thumb-title">${escapeHtml(pl.name)}</div>
          <div class="gmap-thumb-meta">${pl.psOffer ? 'Oferta PS' : escapeHtml(pl.time)}</div>
        </div>
      </div>
    `;
  }).join('');

  ensureNativeMap();

  const isSaved = state.savedPlaces.includes(activePlace.id);
  const isReserved = state.reservedPlaces.includes(activePlace.id);
  const hasTicket = state.ticketedPlaces.includes(activePlace.id);

  const actionButtons = [];
  if (activePlace.canReserve) {
    actionButtons.push(`
      <button type="button" class="place-action-chip ${isReserved ? 'saved' : 'accent'}" onclick="reserveMapPlace('${activePlace.id}')">
        ${isReserved ? '✓ Stolik zarezerwowany' : 'Zarezerwuj stolik'}
      </button>
    `);
  }
  if (activePlace.hasTicket) {
    actionButtons.push(`
      <button type="button" class="place-action-chip ${hasTicket ? 'saved' : 'accent'}" onclick="buyTicketForPlace('${activePlace.id}')">
        ${hasTicket ? '✓ Bilet dodany' : `Kup bilet (${activePlace.ticketPrice || '59 zł'})`}
      </button>
    `);
  }
  actionButtons.push(`
    <button type="button" class="place-action-chip" onclick="proposePlaceInChat('${activePlace.id}')">Zaproponuj w czacie</button>
  `);
  actionButtons.push(`
    <button type="button" class="place-action-chip ${isSaved ? 'saved' : ''}" onclick="toggleSaveMapPlace('${activePlace.id}')">
      ${isSaved ? '✓ W ulubionych' : 'Dodaj do ulubionych'}
    </button>
  `);

  cardEl.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span class="pill-badge" style="padding:3px 9px;font-size:10px;">${escapeHtml(activePlace.type)}</span>
        ${activePlace.psOffer ? `<span class="place-ps-offer-pill">Oferta PS: ${escapeHtml(activePlace.psOffer)}</span>` : ''}
      </div>
      <span style="font-size:11px;color:var(--accent);font-weight:700;">${escapeHtml(activePlace.time)}</span>
    </div>
    <div style="font-size:16px;font-weight:700;letter-spacing:-0.02em;cursor:pointer;" onclick="openPlaceDetails('${activePlace.id}')">${escapeHtml(activePlace.name)}</div>
    <div style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(activePlace.address)} · ${escapeHtml(activePlace.spots)}</div>
    <div class="place-card-actions-grid">${actionButtons.join('')}</div>
  `;
}

function openPlaceDetails(placeId) {
  const pl = MAP_PLACES.find(x => x.id === placeId);
  if (!pl) return;
  const isSaved = state.savedPlaces.includes(pl.id);
  const isReserved = state.reservedPlaces.includes(pl.id);
  const hasTicket = state.ticketedPlaces.includes(pl.id);
  const sheetActions = [];
  if (pl.canReserve) {
    sheetActions.push(`<button class="btn-primary" style="margin-top:0;padding:12px 16px;" type="button" onclick="reserveMapPlace('${pl.id}'); openPlaceDetails('${pl.id}')">${isReserved ? '✓ Stolik zarezerwowany' : 'Zarezerwuj stolik'}</button>`);
  }
  if (pl.hasTicket) {
    sheetActions.push(`<button class="btn-primary" style="margin-top:0;padding:12px 16px;" type="button" onclick="buyTicketForPlace('${pl.id}'); openPlaceDetails('${pl.id}')">${hasTicket ? '✓ Bilet PS dodany' : `Kup bilet (${pl.ticketPrice || '59 zł'})`}</button>`);
  }
  document.getElementById('place-sheet-content').innerHTML = `
    <div class="sheet-header">
      <h2 style="margin:0;font-size:20px;font-weight:700;">${escapeHtml(pl.name)}</h2>
      <button class="glass-btn" type="button" aria-label="Zamknij szczegóły miejsca" onclick="closeSheet('place-sheet')">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <img src="${pl.photo}" alt="${escapeHtml(pl.name)}" style="width:100%;height:190px;object-fit:cover;border-radius:20px;margin-bottom:12px;" />
    ${pl.psOffer ? `<div style="margin-bottom:10px;"><span class="place-ps-offer-pill">Oferta PS: ${escapeHtml(pl.psOffer)}</span></div>` : ''}
    <p class="apple-muted" style="margin-bottom:8px;">${escapeHtml(pl.address)} · ${escapeHtml(pl.time)}</p>
    <p style="font-size:14px;line-height:1.5;margin:0 0 12px;">${escapeHtml(pl.desc)}</p>
    <div style="display:flex;flex-direction:column;gap:8px;">
      ${sheetActions.join('')}
      <button class="chip-btn" style="padding:11px 16px;font-weight:600;" type="button" onclick="closeSheet('place-sheet'); proposePlaceInChat('${pl.id}')">Zaproponuj spotkanie tutaj</button>
      <button class="chip-btn" style="padding:11px 16px;" type="button" onclick="toggleSaveMapPlace('${pl.id}'); openPlaceDetails('${pl.id}')">${isSaved ? '✓ Zapisano w ulubionych' : 'Dodaj do ulubionych'}</button>
    </div>
  `;
  openSheet('place-sheet');
}

function reserveMapPlace(placeId) {
  const pl = MAP_PLACES.find(x => x.id === placeId);
  if (!pl) return;
  if (!state.reservedPlaces.includes(placeId)) {
    state.reservedPlaces.push(placeId);
  }
  saveStateToStorage();
  renderMapSection();
  showToast(`Zarezerwowano stolik: ${pl.name}`);
}

function buyTicketForPlace(placeId) {
  const pl = MAP_PLACES.find(x => x.id === placeId);
  if (!pl) return;
  if (!state.ticketedPlaces.includes(placeId)) {
    state.ticketedPlaces.push(placeId);
  }
  saveStateToStorage();
  renderMapSection();
  showToast(`Dodano bilet PS: ${pl.name}`);
}

function toggleSaveMapPlace(placeId) {
  const pl = MAP_PLACES.find(x => x.id === placeId);
  if (!pl) return;
  const idx = state.savedPlaces.indexOf(placeId);
  if (idx === -1) {
    state.savedPlaces.push(placeId);
    showToast(`Dodano do ulubionych: ${pl.name}`);
  } else {
    state.savedPlaces.splice(idx, 1);
    showToast(`Usunięto z ulubionych: ${pl.name}`);
  }
  saveStateToStorage();
  renderMapSection();
}

window.addEventListener('resize', () => {
  const mapView = document.getElementById('view-map');
  if (mapView && mapView.classList.contains('active')) {
    renderNativeMapFrame();
  }
});
