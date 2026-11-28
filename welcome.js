/* ============================================================
 * welcome.js — Ekran powitalny: karuzela slajdów oraz liczniki społeczności
 * ============================================================ */

let welcomeSlideIndex = 0;
let welcomeSlideTimer = null;
let welcomeCounterTimer = null;

const welcomeStatsState = (() => {
  const hour = new Date().getHours();
  const timeFactor = (hour >= 18 && hour <= 23) ? 1.28
    : (hour >= 12 && hour < 18) ? 1.0
      : (hour >= 0 && hour <= 2) ? 0.85
        : 0.52;
  const baseOnline = Math.round(3120 * timeFactor + (Math.random() * 140 - 70));
  return {
    totalUsers: 214840 + Math.floor(Math.random() * 650),
    onlineUsers: Math.max(1240, baseOnline)
  };
})();

function formatPlNumber(num) {
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function renderWelcomeStats(animateOnline = false) {
  const totalEl = document.getElementById('welcome-total-users');
  const onlineEl = document.getElementById('welcome-online-users');
  if (totalEl) {
    totalEl.textContent = formatPlNumber(welcomeStatsState.totalUsers);
  }
  if (onlineEl) {
    onlineEl.textContent = formatPlNumber(welcomeStatsState.onlineUsers);
    if (animateOnline) {
      onlineEl.classList.remove('counter-tick');
      void onlineEl.offsetWidth;
      onlineEl.classList.add('counter-tick');
    }
  }
}

function startWelcomeCounters() {
  renderWelcomeStats(false);
  clearTimeout(welcomeCounterTimer);
  const scheduleNextTick = () => {
    const delay = 2600 + Math.floor(Math.random() * 3400);
    welcomeCounterTimer = setTimeout(() => {
      if (authState.currentScreen === 'welcome') {
        const delta = Math.floor(Math.random() * 19) - 7;
        welcomeStatsState.onlineUsers = Math.max(1150, welcomeStatsState.onlineUsers + delta);
        if (Math.random() < 0.22) {
          welcomeStatsState.totalUsers += 1;
        }
        renderWelcomeStats(true);
      }
      scheduleNextTick();
    }, delay);
  };
  scheduleNextTick();
}

function goToWelcomeSlide(index) {
  welcomeSlideIndex = (index + welcomeSlidesData.length) % welcomeSlidesData.length;

  for (let i = 0; i < welcomeSlidesData.length; i++) {
    const img = document.getElementById('welcome-slide-' + i);
    if (!img) continue;

    if (i === welcomeSlideIndex) {
      img.classList.remove('is-active');
      void img.offsetWidth;
      img.classList.add('is-active');
    } else {
      img.classList.remove('is-active');
    }
  }

  const captionEl = document.getElementById('welcome-slide-caption');
  if (captionEl) {
    captionEl.style.opacity = '0';
    setTimeout(() => {
      captionEl.textContent = welcomeSlidesData[welcomeSlideIndex].caption;
      captionEl.style.opacity = '1';
    }, 220);
  }

  restartWelcomeSliderTimer();
}

function nextWelcomeSlide() {
  goToWelcomeSlide(welcomeSlideIndex + 1);
}

function prevWelcomeSlide() {
  goToWelcomeSlide(welcomeSlideIndex - 1);
}

function restartWelcomeSliderTimer() {
  clearInterval(welcomeSlideTimer);
  welcomeSlideTimer = setInterval(() => {
    if (authState.currentScreen === 'welcome') {
      goToWelcomeSlide(welcomeSlideIndex + 1);
    }
  }, 4800);
}
