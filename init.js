/* ============================================================
 * init.js — Start aplikacji (zawsze ładowany jako ostatni skrypt)
 * ============================================================ */

window.addEventListener('DOMContentLoaded', () => {
  loadStateFromStorage();
  syncProfileControlsFromState();

  initAgeSelectors();
  initBioWaveform();
  updateBioVoiceControlsUI();
  renderProfileMediaLists();
  renderDiscover();
  renderInterests();
  renderMapSection();

  initOtpInputs();
  initVibeTags();
  startWelcomeCounters();
  openAuthScreen('welcome');
  goToWelcomeSlide(0);

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  setInterval(() => {
    if (document.getElementById('view-chats')?.classList.contains('active')) {
      renderMatches();
    }
  }, 30000);
});
