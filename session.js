/* ============================================================
 * session.js — Logowanie, tryb demo, reset hasła, uruchomienie i wylogowanie z aplikacji
 * ============================================================ */

function toggleLoginPasswordVisibility() {
  const inp = document.getElementById('login-password');
  const icon = document.getElementById('login-eye-icon');
  inp.type = inp.type === 'password' ? 'text' : 'password';
  icon.setAttribute('data-lucide', inp.type === 'password' ? 'eye' : 'eye-off');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function handleLoginSubmit(e) {
  e.preventDefault();
  const idVal = document.getElementById('login-identifier').value.trim();
  if (!idVal) return;

  const displayName = idVal.includes('@') ? idVal.split('@')[0] : 'Alex';
  const capitalized = displayName.charAt(0).toUpperCase() + displayName.slice(1);

  launchMainApp({
    name: `${capitalized}, 27`,
    meta: `${idVal} · Warszawa · Konto zweryfikowane`,
    city: 'Warszawa',
    radius: 15,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Otwarty na spontaniczne spotkania i nowe znajomości w mieście.',
    tags: ['Kawa & Wino', 'Muzyka live', 'Podróże'],
    toast: `Zalogowano pomyślnie jako ${idVal}`
  });
}

function enterDemoMode() {
  launchMainApp({
    name: 'Alex, 27',
    meta: 'Warszawa · Mężczyzna · Konto w okresie próbnym 24h',
    city: 'Warszawa',
    radius: 15,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    bio: 'Kawa specialty, wieczorne wyjścia i ciekawe rozmowy na żywo.',
    tags: ['Kawa & Wino', 'Sztuka', 'Jazz & Vinyl'],
    toast: 'Tryb Demo aktywny — przeglądaj wszystkie funkcje PROJECT SOCIAL.'
  });
}

function handleResetPasswordSubmit(e) {
  e.preventDefault();
  const target = document.getElementById('reset-identifier').value.trim();
  showAuthToast('Wysłano link i kod resetujący na: ' + target);
  setTimeout(() => openAuthScreen('login'), 900);
}

function launchMainApp(config) {
  if (typeof welcomeSlideTimer !== 'undefined') clearInterval(welcomeSlideTimer);
  if (typeof authState !== 'undefined' && authState.otpTimer) clearInterval(authState.otpTimer);

  const authLayer = document.getElementById('auth-layer');
  const mainShell = document.getElementById('main-app-shell');
  if (authLayer) authLayer.classList.add('hidden');
  if (mainShell) mainShell.classList.remove('hidden');

  if (config) {
    const heroName = document.getElementById('profile-hero-name');
    const heroMeta = document.getElementById('profile-hero-meta');
    const heroAvatar = document.getElementById('profile-hero-avatar');
    const bioInput = document.getElementById('bio-input');

    if (config.name && heroName) heroName.textContent = config.name;
    if (config.meta && heroMeta) heroMeta.textContent = config.meta;
    if (config.avatar) {
      if (heroAvatar) heroAvatar.src = config.avatar;
      if (Array.isArray(state.myPhotos)) {
        state.myPhotos[0] = config.avatar;
      }
    }
    if (config.bio && bioInput) {
      bioInput.value = config.bio;
    }
    if (typeof config.radius === 'number') {
      state.radiusKm = config.radius;
    }
    if (Array.isArray(config.tags) && config.tags.length && state.selectedInterests) {
      config.tags.forEach(t => state.selectedInterests.add(t));
    }
    if (typeof regProfile !== 'undefined' && Array.isArray(regProfile.lookingFor) && regProfile.lookingFor.length) {
      const mapped = new Set();
      regProfile.lookingFor.forEach(item => {
        if (item.includes('Kobiet')) mapped.add('Kobiety');
        if (item.includes('Mężczyzn')) mapped.add('Mężczyźni');
        if (item.includes('Par')) mapped.add('Pary');
        if (item.includes('TV')) mapped.add('TV/TS');
      });
      if (mapped.size > 0) state.preferredGenders = mapped;
    }

    if (config.city) {
      state.myBasics = { ...(state.myBasics || {}), city: config.city };
    }
    saveStateToStorage();
    syncProfileControlsFromState();
    renderProfilePhotoSlots();
    renderProfileMediaLists();
    updateProfileCompleteness();
    renderDiscover();
    renderPeople();
    renderMatches();
    renderInterests();
    renderMapSection();

    if (config.toast) {
      setTimeout(() => showToast(config.toast), 220);
    }
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function logoutToWelcome() {
  const mainShell = document.getElementById('main-app-shell');
  const authLayer = document.getElementById('auth-layer');
  if (mainShell) mainShell.classList.add('hidden');
  if (authLayer) authLayer.classList.remove('hidden');
  openAuthScreen('welcome');
  goToWelcomeSlide(0);
  if (typeof lucide !== 'undefined') lucide.createIcons();
  showAuthToast('Wylogowano z konta PROJECT SOCIAL.');
}
