/* ============================================================
 * registration.js — Proces rejestracji (kroki 1–14) i nawigacja ekranów autoryzacji
 * ============================================================ */

function openAuthScreen(screenName) {
  const screens = [
    'welcome',
    'register-step1', 'register-step2', 'register-step3', 'register-step4',
    'register-step5', 'register-step6', 'register-step6b', 'register-step7', 'register-step8',
    'register-step9', 'register-step10', 'register-step11', 'register-step12',
    'register-step13',
    'login', 'reset-password'
  ];

  screens.forEach((name) => {
    const el = document.getElementById('auth-screen-' + name);
    if (!el) return;
    if (name === screenName) {
      el.classList.remove('hidden');
      el.classList.remove('screen-enter');
      void el.offsetWidth;
      el.classList.add('screen-enter');
    } else {
      el.classList.add('hidden');
    }
  });

  authState.currentScreen = screenName;

  if (screenName === 'welcome') {
    goToWelcomeSlide(welcomeSlideIndex);
  } else {
    clearInterval(welcomeSlideTimer);
  }

  if (screenName === 'register-step2') {
    startOtpResendCountdown();
  } else {
    clearInterval(authState.otpTimer);
  }

  if (screenName === 'register-step10') {
    const vibeContainer = document.getElementById('vibe-tags-container');
    if (vibeContainer && vibeContainer.children.length === 0) {
      initVibeTags();
    }
  }

  const authLayerEl = document.getElementById('auth-layer');
  if (authLayerEl) authLayerEl.scrollTop = 0;

  if (screenName === 'register-step11') {
    renderRegMediaPreview();
  }

  if (screenName === 'register-step13') {
    populateFinalSummary();
  }

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

/* --- KROK 1: E-MAIL / TELEFON --- */
function switchRegMethod(method) {
  authState.regMethod = method;
  const tabEmail = document.getElementById('tab-method-email');
  const tabPhone = document.getElementById('tab-method-phone');
  const label = document.getElementById('reg-contact-label');
  const prefix = document.getElementById('reg-phone-prefix');
  const input = document.getElementById('reg-contact-input');
  const hint = document.getElementById('reg-validation-hint');
  const validIcon = document.getElementById('reg-valid-icon');

  input.value = '';
  validIcon.classList.add('hidden');

  if (method === 'email') {
    tabEmail.className = 'relative z-30 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold bg-[#a3e635] text-black transition-all flex items-center justify-center gap-2 cursor-pointer select-none';
    tabPhone.className = 'relative z-30 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer select-none';
    label.textContent = 'Twój adres e-mail';
    prefix.classList.add('hidden');
    prefix.classList.remove('flex');
    input.type = 'email';
    input.setAttribute('inputmode', 'email');
    input.placeholder = 'np. alex@twojadomena.pl';
    hint.textContent = 'Wpisz poprawny adres e-mail, aby przejść dalej.';
  } else {
    tabPhone.className = 'relative z-30 py-3 px-3 rounded-xl text-xs sm:text-sm font-bold bg-[#a3e635] text-black transition-all flex items-center justify-center gap-2 cursor-pointer select-none';
    tabEmail.className = 'relative z-30 py-3 px-3 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer select-none';
    label.textContent = 'Twój numer telefonu';
    prefix.classList.remove('hidden');
    prefix.classList.add('flex');
    input.type = 'tel';
    input.setAttribute('inputmode', 'numeric');
    input.placeholder = 'np. 500 600 700';
    hint.textContent = 'Wpisz 9-cyfrowy polski numer komórkowy.';
  }
  updateStep1ButtonVisual(false);
}

function isRegStep1Valid(rawValue) {
  const val = (rawValue || '').trim();
  if (authState.regMethod === 'email') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
  }
  return val.replace(/\D/g, '').length === 9;
}

function handleRegStep1Input() {
  const input = document.getElementById('reg-contact-input');
  const hint = document.getElementById('reg-validation-hint');
  const validIcon = document.getElementById('reg-valid-icon');

  if (authState.regMethod === 'phone') {
    const digits = input.value.replace(/\D/g, '').slice(0, 9);
    if (digits.length > 6) input.value = `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    else if (digits.length > 3) input.value = `${digits.slice(0, 3)} ${digits.slice(3)}`;
    else input.value = digits;
  }

  const valid = isRegStep1Valid(input.value);
  updateStep1ButtonVisual(valid);
  if (valid) {
    validIcon.classList.remove('hidden');
    hint.className = 'text-xs text-[#a3e635] min-h-[20px] flex items-center gap-1.5';
    hint.textContent = 'Dane poprawne — możesz przejść dalej.';
  } else {
    validIcon.classList.add('hidden');
    hint.className = 'text-xs text-slate-400 min-h-[20px] flex items-center gap-1.5';
    hint.textContent = authState.regMethod === 'email' ? 'Wpisz poprawny adres e-mail.' : 'Wpisz 9 cyfr numeru telefonu.';
  }
}

function updateStep1ButtonVisual(isValid) {
  const btn = document.getElementById('btn-reg-step1-next');
  if (!btn) return;
  btn.className = isValid
    ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-black font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer'
    : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function submitRegStep1() {
  const input = document.getElementById('reg-contact-input');
  if (!isRegStep1Valid(input.value)) {
    showAuthToast('Uzupełnij poprawny adres e-mail lub 9-cyfrowy numer telefonu.');
    input.focus();
    return;
  }
  authState.savedContact = authState.regMethod === 'email'
    ? input.value.trim()
    : '+48 ' + input.value.trim();
  document.getElementById('otp-target-display').textContent = authState.savedContact;
  clearOtpInputs();
  openAuthScreen('register-step2');
}

function handleSocialQuickStart(provider) {
  authState.savedContact = 'Konto ' + provider;
  document.getElementById('otp-target-display').textContent = authState.savedContact;
  fillDemoOtpCode();
  openAuthScreen('register-step2');
  showAuthToast('Połączono z ' + provider + ' · Potwierdź kod');
}

/* --- KROK 2: OTP --- */
function initOtpInputs() {
  const inputs = [0, 1, 2, 3].map((idx) => document.getElementById('otp-' + idx));
  inputs.forEach((inp, idx) => {
    if (!inp) return;
    inp.addEventListener('input', (e) => {
      const clean = e.target.value.replace(/\D/g, '');
      e.target.value = clean ? clean[0] : '';
      if (clean && idx < 3) inputs[idx + 1].focus();
      checkOtpCompletion();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !e.target.value && idx > 0) {
        inputs[idx - 1].focus();
        inputs[idx - 1].value = '';
        checkOtpCompletion();
      }
      if (e.key === 'Enter') submitRegStep2();
    });
    inp.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 4);
      for (let i = 0; i < 4; i++) inputs[i].value = pasted[i] || '';
      checkOtpCompletion();
    });
  });
}

function clearOtpInputs() {
  for (let i = 0; i < 4; i++) {
    const el = document.getElementById('otp-' + i);
    if (el) el.value = '';
  }
  checkOtpCompletion();
}

function fillDemoOtpCode() {
  ['2', '0', '2', '6'].forEach((d, i) => {
    const el = document.getElementById('otp-' + i);
    if (el) el.value = d;
  });
  checkOtpCompletion();
}

function checkOtpCompletion() {
  const code = [0, 1, 2, 3].map((i) => document.getElementById('otp-' + i)?.value || '').join('');
  const btn = document.getElementById('btn-reg-step2-next');
  if (!btn) return;
  btn.className = code.length === 4
    ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-black font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer'
    : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function submitRegStep2() {
  const code = [0, 1, 2, 3].map((i) => document.getElementById('otp-' + i)?.value || '').join('');
  if (code.length < 4) {
    showAuthToast('Wpisz 4-cyfrowy kod weryfikacyjny (np. 2026).');
    return;
  }
  authState.otpCode = code;
  openAuthScreen('register-step3');
}

function startOtpResendCountdown() {
  clearInterval(authState.otpTimer);
  authState.otpSecondsLeft = 30;
  const btn = document.getElementById('btn-resend-otp');
  if (!btn) return;
  btn.disabled = true;
  btn.className = 'font-semibold text-slate-500 disabled:cursor-not-allowed';
  btn.innerHTML = 'Wyślij ponownie za <span id="otp-resend-seconds">30</span>s';
  authState.otpTimer = setInterval(() => {
    authState.otpSecondsLeft--;
    const s = document.getElementById('otp-resend-seconds');
    if (s) s.textContent = String(authState.otpSecondsLeft);
    if (authState.otpSecondsLeft <= 0) {
      clearInterval(authState.otpTimer);
      btn.disabled = false;
      btn.className = 'font-semibold text-[#a3e635] hover:underline cursor-pointer';
      btn.textContent = 'Wyślij kod ponownie';
    }
  }, 1000);
}

function resendOtpCode() {
  showAuthToast('Wysłano nowy kod weryfikacyjny: 2026');
  startOtpResendCountdown();
}

/* --- KROK 3: HASŁO --- */
function toggleRegPasswordVisibility() {
  const inp = document.getElementById('reg-password-input');
  const icon = document.getElementById('reg-eye-icon');
  inp.type = inp.type === 'password' ? 'text' : 'password';
  icon.setAttribute('data-lucide', inp.type === 'password' ? 'eye' : 'eye-off');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function evaluateRegPassword() {
  const val = document.getElementById('reg-password-input').value;
  const len = val.length;
  document.getElementById('pwd-length-badge').textContent = `${len} / 8 znaków`;
  const b1 = document.getElementById('pwd-bar-1');
  const b2 = document.getElementById('pwd-bar-2');
  const b3 = document.getElementById('pwd-bar-3');
  const lbl = document.getElementById('pwd-strength-label');
  const btn = document.getElementById('btn-reg-step3-next');

  b1.className = b2.className = b3.className = 'h-1.5 rounded-full transition-colors bg-white/10';
  if (len === 0) {
    lbl.textContent = 'Siła hasła: brak';
    lbl.className = 'text-slate-400';
  } else if (len < 8) {
    b1.className = 'h-1.5 rounded-full transition-colors bg-rose-500';
    lbl.textContent = 'Siła hasła: za krótkie (min. 8 znaków)';
    lbl.className = 'text-rose-400';
  } else {
    b1.className = b2.className = 'h-1.5 rounded-full transition-colors bg-[#a3e635]';
    if (len >= 10 && /[A-Z]/.test(val) && /\d/.test(val)) {
      b3.className = 'h-1.5 rounded-full transition-colors bg-[#a3e635]';
      lbl.textContent = 'Siła hasła: bardzo mocna';
    } else {
      lbl.textContent = 'Siła hasła: mocna';
    }
    lbl.className = 'text-[#a3e635]';
  }

  btn.className = len >= 8
    ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-black font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer'
    : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function submitRegStep3() {
  const inp = document.getElementById('reg-password-input');
  if (inp.value.length < 8) {
    showAuthToast('Hasło musi mieć minimum 8 znaków.');
    inp.focus();
    return;
  }
  authState.password = inp.value;
  openAuthScreen('register-step4');
}

/* --- KROK 4: PŁEĆ / TYP PROFILU --- */
function isCoupleGender(genderVal) {
  return typeof genderVal === 'string' && genderVal.toLowerCase().includes('para');
}

function getCoupleLabelsByGender(genderValue) {
  if (genderValue === 'Para (Kobieta + Mężczyzna)') {
    return {
      isCouple: true,
      name1: 'Imię Pani',
      name2: 'Imię Pana',
      dob1: 'Data urodzenia Pani',
      dob2: 'Data urodzenia Pana',
      dims1: 'Wymiary Pani',
      dims2: 'Wymiary Pana',
      height1: 'Wzrost Pani',
      weight1: 'Waga Pani',
      height2: 'Wzrost Pana',
      weight2: 'Waga Pana'
    };
  }
  if (genderValue === 'Para (Kobieta + Kobieta)') {
    return {
      isCouple: true,
      name1: 'Imię pierwszej Pani',
      name2: 'Imię drugiej Pani',
      dob1: 'Data urodzenia pierwszej Pani',
      dob2: 'Data urodzenia drugiej Pani',
      dims1: 'Wymiary pierwszej Pani',
      dims2: 'Wymiary drugiej Pani',
      height1: 'Wzrost pierwszej Pani',
      weight1: 'Waga pierwszej Pani',
      height2: 'Wzrost drugiej Pani',
      weight2: 'Waga drugiej Pani'
    };
  }
  if (genderValue === 'Para (Mężczyzna + Mężczyzna)') {
    return {
      isCouple: true,
      name1: 'Imię pierwszego Pana',
      name2: 'Imię drugiego Pana',
      dob1: 'Data urodzenia pierwszego Pana',
      dob2: 'Data urodzenia drugiego Pana',
      dims1: 'Wymiary pierwszego Pana',
      dims2: 'Wymiary drugiego Pana',
      height1: 'Wzrost pierwszego Pana',
      weight1: 'Waga pierwszego Pana',
      height2: 'Wzrost drugiego Pana',
      weight2: 'Waga drugiego Pana'
    };
  }
  return {
    isCouple: false,
    name1: 'Imię',
    name2: '',
    dob1: '',
    dob2: '',
    dims1: '',
    dims2: '',
    height1: 'Wzrost',
    weight1: 'Waga',
    height2: '',
    weight2: ''
  };
}

function applyDynamicCoupleLabels(genderValue) {
  const cfg = getCoupleLabelsByGender(genderValue);
  const name1Lbl = document.getElementById('reg-name-label');
  const name2Lbl = document.getElementById('reg-partner-name-label');
  const partnerBox = document.getElementById('reg-partner-name-box');
  if (name1Lbl) name1Lbl.textContent = cfg.name1;
  if (name2Lbl) name2Lbl.textContent = cfg.name2;
  if (partnerBox) partnerBox.classList.toggle('hidden', !cfg.isCouple);

  const dob1 = document.getElementById('dob-person1-label');
  const dob2 = document.getElementById('dob-person2-label');
  const dob2Wrap = document.getElementById('dob-person2-wrap');
  if (dob1) { dob1.textContent = cfg.dob1; dob1.classList.toggle('hidden', !cfg.isCouple); }
  if (dob2) dob2.textContent = cfg.dob2;
  if (dob2Wrap) dob2Wrap.classList.toggle('hidden', !cfg.isCouple);

  const d1 = document.getElementById('details-person1-label');
  const d2 = document.getElementById('details-person2-label');
  const d2Wrap = document.getElementById('details-person2-wrap');
  if (d1) { d1.textContent = cfg.dims1; d1.classList.toggle('hidden', !cfg.isCouple); }
  if (d2) d2.textContent = cfg.dims2;
  if (d2Wrap) d2Wrap.classList.toggle('hidden', !cfg.isCouple);

  const h1Lbl = document.querySelector('label[for="reg-height-input"]');
  const w1Lbl = document.querySelector('label[for="reg-weight-input"]');
  const h2Lbl = document.querySelector('label[for="reg-height2-input"]');
  const w2Lbl = document.querySelector('label[for="reg-weight2-input"]');
  if (h1Lbl) h1Lbl.textContent = cfg.height1;
  if (w1Lbl) w1Lbl.textContent = cfg.weight1;
  if (h2Lbl) h2Lbl.textContent = cfg.height2;
  if (w2Lbl) w2Lbl.textContent = cfg.weight2;
}

function syncRelationshipStatusOptions(isCouple) {
  const sel = document.getElementById('reg-rel-status-select');
  if (!sel) return;
  const options = isCouple
    ? ['W związku', 'To skomplikowane', 'W otwartym związku', 'Małżeństwo']
    : ['Wolny/Wolna', 'W związku', 'To skomplikowane', 'W otwartym związku', 'Małżeństwo'];
  const current = sel.value;
  sel.innerHTML = `<option value="" disabled ${!current ? 'selected' : ''}>Wybierz status...</option>` +
    options.map(opt => `<option value="${opt}" ${current === opt ? 'selected' : ''}>${opt}</option>`).join('');
  validateRegStep11();
}

function syncNameStepForGender() {
  const isCouple = isCoupleGender(regProfile.gender);
  const heading = document.getElementById('reg-name-heading');
  const desc = document.getElementById('reg-name-desc');
  const label = document.getElementById('reg-name-label');
  const input = document.getElementById('reg-name-input');
  const partnerBox = document.getElementById('reg-partner-name-box');
  const partnerInput = document.getElementById('reg-partner-name-input');

  const dobHeading = document.getElementById('reg-dob-heading');
  const dobDesc = document.getElementById('reg-dob-desc');
  const dobP1Label = document.getElementById('dob-person1-label');
  const dobP2Wrap = document.getElementById('dob-person2-wrap');

  if (heading) heading.textContent = isCouple ? 'Jak macie na imię?' : 'Jak masz na imię?';
  if (desc) {
    desc.textContent = isCouple
      ? 'Wpiszcie imiona obu osób widoczne na wspólnym profilu.'
      : 'Tak będziesz widoczny dla innych osób w aplikacji.';
  }
  if (label) label.textContent = isCouple ? 'Imię pierwszej osoby' : 'Imię';
  if (input) input.placeholder = isCouple ? 'np. Maja' : 'np. Alex';

  if (partnerBox) partnerBox.classList.toggle('hidden', !isCouple);
  if (!isCouple && partnerInput) partnerInput.value = '';

  if (dobHeading) dobHeading.textContent = isCouple ? 'Kiedy się urodziliście?' : 'Kiedy się urodziłeś?';
  if (dobDesc) {
    dobDesc.textContent = isCouple
      ? 'W PROJECT SOCIAL wymagamy ukończonych 18 lat przez obie osoby.'
      : 'W PROJECT SOCIAL wymagamy ukończonych 18 lat. Na profilu pokazujemy tylko Twój wiek.';
  }
  if (dobP1Label) dobP1Label.classList.toggle('hidden', !isCouple);
  if (dobP2Wrap) dobP2Wrap.classList.toggle('hidden', !isCouple);

  const detailsHeading = document.getElementById('reg-details-heading');
  const detailsDesc = document.getElementById('reg-details-desc');
  const detailsP1Label = document.getElementById('details-person1-label');
  const detailsP2Wrap = document.getElementById('details-person2-wrap');

  if (detailsHeading) detailsHeading.textContent = isCouple ? 'Kilka szczegółów o Was' : 'Kilka szczegółów o Tobie';
  if (detailsDesc) {
    detailsDesc.textContent = isCouple
      ? 'Podajcie wzrost, wagę oraz orientację. Wagę możecie w każdej chwili ukryć na profilu.'
      : 'Pomagają w lepszym dopasowaniu. Wagę możesz w każdej chwili ukryć na profilu.';
  }
  if (detailsP1Label) detailsP1Label.classList.toggle('hidden', !isCouple);
  if (detailsP2Wrap) detailsP2Wrap.classList.toggle('hidden', !isCouple);
  applyDynamicCoupleLabels(regProfile.gender);
  syncRelationshipStatusOptions(isCouple);

  validateStep5Name();
  validateStep6Dob(null, null, 0);
  validateStep6bDetails();
}

function toggleCoupleSuboptions() {
  const panel = document.getElementById('couple-suboptions-panel');
  const chevron = document.getElementById('gender-couple-chevron');
  if (!panel) return;

  const isHidden = panel.classList.contains('hidden');
  if (isHidden) {
    panel.classList.remove('hidden');
    if (chevron) chevron.style.transform = 'rotate(180deg)';
  } else {
    panel.classList.add('hidden');
    if (chevron) chevron.style.transform = 'rotate(0deg)';
  }
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function selectCoupleSubtype(fullGenderValue, subBtnEl) {
  regProfile.gender = fullGenderValue;
  const list = document.getElementById('gender-options-list');
  list.querySelectorAll('.choice-card').forEach((card) => {
    card.classList.remove('selected');
    const ring = card.querySelector('.check-ring');
    if (ring) {
      ring.innerHTML = '';
      ring.className = 'check-ring w-5 h-5 rounded-full border border-white/25 flex items-center justify-center';
    }
  });

  const parentBtn = document.getElementById('gender-couple-parent-btn');
  const parentSub = document.getElementById('gender-couple-parent-sub');
  if (parentBtn) parentBtn.classList.add('selected');
  if (parentSub) {
    parentSub.textContent = fullGenderValue.replace('Para ', '').replace(/[()]/g, '');
    parentSub.className = 'text-xs text-[#a3e635] font-semibold';
  }

  subBtnEl.classList.add('selected');
  const activeRing = subBtnEl.querySelector('.check-ring');
  if (activeRing) {
    activeRing.className = 'check-ring w-5 h-5 rounded-full bg-[#a3e635] text-black flex items-center justify-center';
    activeRing.innerHTML = '<svg class="w-3 h-3 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  }

  syncNameStepForGender();
  document.getElementById('btn-reg-step4-next').className = 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635]/90 hover:bg-[#a3e635] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function selectSingleOption(field, value, btnEl) {
  regProfile[field] = value;
  const listContainer = field === 'gender'
    ? document.getElementById('gender-options-list')
    : btnEl.parentElement;

  listContainer.querySelectorAll('.choice-card').forEach((card) => {
    card.classList.remove('selected');
    const ring = card.querySelector('.check-ring');
    if (ring) {
      ring.innerHTML = '';
      ring.className = 'check-ring w-5 h-5 rounded-full border border-white/25 flex items-center justify-center';
    }
  });

  if (field === 'gender') {
    const panel = document.getElementById('couple-suboptions-panel');
    const chevron = document.getElementById('gender-couple-chevron');
    const parentSub = document.getElementById('gender-couple-parent-sub');
    if (panel) panel.classList.add('hidden');
    if (chevron) chevron.style.transform = 'rotate(0deg)';
    if (parentSub) {
      parentSub.textContent = 'Wspólny profil dwuosobowy · wybierz skład';
      parentSub.className = 'text-xs text-slate-400';
    }
  }

  btnEl.classList.add('selected');
  const activeRing = btnEl.querySelector('.check-ring');
  if (activeRing) {
    activeRing.className = 'check-ring w-5 h-5 rounded-full bg-[#a3e635] text-black flex items-center justify-center';
    activeRing.innerHTML = '<svg class="w-3 h-3 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  }

  if (field === 'gender') {
    syncNameStepForGender();
    document.getElementById('btn-reg-step4-next').className = 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635]/90 hover:bg-[#a3e635] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
  }
  if (field === 'intent') {
    document.getElementById('btn-reg-step8-next').className = 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635]/90 hover:bg-[#a3e635] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
  }
}

function submitRegStep4() {
  const hasIndividual = Boolean(document.querySelector('#gender-options-list > button.selected'));
  const hasCoupleSubtype = Boolean(document.querySelector('#couple-suboptions-panel .selected'));
  if (!hasIndividual && !hasCoupleSubtype) {
    const panel = document.getElementById('couple-suboptions-panel');
    if (panel && !panel.classList.contains('hidden')) {
      showAuthToast('Wybierz skład pary (K+M, K+K lub M+M).');
    } else {
      showAuthToast('Wybierz typ swojego profilu.');
    }
    return;
  }
  syncNameStepForGender();
  openAuthScreen('register-step5');
}

/* --- KROK 5: IMIĘ / IMIONA --- */
function validateStep5Name() {
  const isCouple = isCoupleGender(regProfile.gender);
  const n1 = (document.getElementById('reg-name-input')?.value || '').trim();
  const n2 = (document.getElementById('reg-partner-name-input')?.value || '').trim();
  const valid = isCouple ? (n1.length >= 2 && n2.length >= 2) : (n1.length >= 2);
  const btn = document.getElementById('btn-reg-step5-next');
  if (!btn) return;
  btn.className = valid
    ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635]/90 hover:bg-[#a3e635] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer'
    : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function submitRegStep5() {
  const isCouple = isCoupleGender(regProfile.gender);
  const n1 = (document.getElementById('reg-name-input')?.value || '').trim();
  const n2 = (document.getElementById('reg-partner-name-input')?.value || '').trim();
  if (n1.length < 2) {
    showAuthToast(isCouple ? 'Wpisz imię pierwszej osoby (minimum 2 znaki).' : 'Wpisz swoje imię (minimum 2 znaki).');
    return;
  }
  if (isCouple && n2.length < 2) {
    showAuthToast('Wpisz imię drugiej osoby (minimum 2 znaki).');
    return;
  }
  regProfile.partnerName = isCouple ? n2 : '';
  regProfile.name = isCouple ? `${n1} & ${n2}` : n1;
  openAuthScreen('register-step6');
}

/* --- KROK 6: DATA URODZENIA (18+) --- */
function calculateAgeFromDob(dayStr, monthStr, yearStr) {
  const d = parseInt(dayStr, 10);
  const m = parseInt(monthStr, 10);
  const y = parseInt(yearStr, 10);
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1940 && y <= 2010)) {
    return null;
  }
  const maxDay = new Date(y, m, 0).getDate();
  if (d > maxDay) return null;
  const today = new Date();
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
  return age;
}

function validateStep6Dob(el, nextId, maxLen) {
  if (el) {
    el.value = el.value.replace(/\D/g, '').slice(0, maxLen);
    if (el.value.length === maxLen && nextId) {
      document.getElementById(nextId)?.focus();
    }
  }
  const isCouple = isCoupleGender(regProfile.gender);
  const age1 = calculateAgeFromDob(
    document.getElementById('dob-day')?.value,
    document.getElementById('dob-month')?.value,
    document.getElementById('dob-year')?.value
  );
  const age2 = isCouple
    ? calculateAgeFromDob(
        document.getElementById('dob2-day')?.value,
        document.getElementById('dob2-month')?.value,
        document.getElementById('dob2-year')?.value
      )
    : 99;
  const ageEl = document.getElementById('dob-age-value');
  const btn = document.getElementById('btn-reg-step6-next');
  const ok1 = typeof age1 === 'number' && age1 >= 18;
  const ok2 = !isCouple || (typeof age2 === 'number' && age2 >= 18);

  if (ok1 && ok2) {
    regProfile.age = age1;
    regProfile.partnerAge = isCouple ? age2 : null;
    if (ageEl) {
      ageEl.textContent = isCouple
        ? `${age1} i ${age2} lat (Zweryfikowano 18+)`
        : `${age1} lat (Zweryfikowano 18+)`;
      ageEl.className = 'text-sm font-extrabold text-[#a3e635]';
    }
    if (btn) {
      btn.className = 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-black font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer';
    }
    return true;
  }

  if (ageEl) {
    if ((typeof age1 === 'number' && age1 < 18) || (isCouple && typeof age2 === 'number' && age2 < 18)) {
      ageEl.textContent = 'Wymagane min. 18 lat';
      ageEl.className = 'text-sm font-extrabold text-rose-400';
    } else {
      ageEl.textContent = '—';
      ageEl.className = 'text-sm font-extrabold text-slate-300';
    }
  }
  if (btn) {
    btn.className = 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
  }
  return false;
}

function submitRegStep6() {
  const ok = validateStep6Dob(null, null, 0);
  if (!ok) {
    showAuthToast(isCoupleGender(regProfile.gender)
      ? 'Podaj poprawne daty urodzenia obu osób (min. 18 lat).'
      : 'Podaj poprawną datę urodzenia (wymagane ukończone 18 lat).');
    return;
  }
  openAuthScreen('register-step6b');
}

/* --- KROK 7 (step6b): WZROST, WAGA I ORIENTACJA --- */
function selectRegOrientation(val, btn) {
  regProfile.orientation = val;
  document.querySelectorAll('#orientation-options-grid .choice-card').forEach((el) => {
    el.classList.remove('selected');
  });
  if (btn) btn.classList.add('selected');
  validateStep6bDetails();
}

function validateStep6bDetails() {
  const isCouple = isCoupleGender(regProfile.gender);
  const h1 = parseInt(document.getElementById('reg-height-input')?.value || '', 10);
  const w1 = parseInt(document.getElementById('reg-weight-input')?.value || '', 10);
  const validP1 = !isNaN(h1) && h1 >= 140 && h1 <= 225 && !isNaN(w1) && w1 >= 40 && w1 <= 180;

  let validP2 = true;
  if (isCouple) {
    const h2 = parseInt(document.getElementById('reg-height2-input')?.value || '', 10);
    const w2 = parseInt(document.getElementById('reg-weight2-input')?.value || '', 10);
    validP2 = !isNaN(h2) && h2 >= 140 && h2 <= 225 && !isNaN(w2) && w2 >= 40 && w2 <= 180;
  }

  const validOrient = Boolean(regProfile.orientation);
  const isValid = validP1 && validP2 && validOrient;

  const nextBtn = document.getElementById('btn-reg-step6b-next');
  if (nextBtn) {
    nextBtn.className = isValid
      ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer'
      : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
  }
  return isValid;
}

function submitRegStep6b() {
  const isCouple = isCoupleGender(regProfile.gender);
  if (!validateStep6bDetails()) {
    showAuthToast(isCouple
      ? 'Podaj poprawny wzrost (140–225 cm) i wagę (40–180 kg) obu osób oraz orientację.'
      : 'Podaj poprawny wzrost (140–225 cm), wagę (40–180 kg) oraz orientację.');
    return;
  }

  const h1 = document.getElementById('reg-height-input').value.trim();
  const w1 = document.getElementById('reg-weight-input').value.trim();
  const showWeight = Boolean(document.getElementById('reg-show-weight')?.checked);

  if (isCouple) {
    const h2 = document.getElementById('reg-height2-input').value.trim();
    const w2 = document.getElementById('reg-weight2-input').value.trim();
    regProfile.height = `${h1} cm / ${h2} cm`;
    regProfile.weightRaw = `${w1} kg / ${w2} kg`;
  } else {
    regProfile.height = `${h1} cm`;
    regProfile.weightRaw = `${w1} kg`;
  }

  regProfile.showWeight = showWeight;
  regProfile.weight = showWeight ? regProfile.weightRaw : '';

  openAuthScreen('register-step7');
}

/* --- KROK 8 (step7): KOGO SZUKASZ --- */
function toggleMultiOption(field, value, btnEl) {
  const idx = regProfile[field].indexOf(value);
  const box = btnEl.querySelector('.check-box');
  if (idx > -1) {
    regProfile[field].splice(idx, 1);
    btnEl.classList.remove('selected');
    box.className = 'check-box w-5 h-5 rounded-md border border-white/25 flex items-center justify-center text-black';
    box.innerHTML = '';
  } else {
    regProfile[field].push(value);
    btnEl.classList.add('selected');
    box.className = 'check-box w-5 h-5 rounded-md bg-[#a3e635] flex items-center justify-center text-black';
    box.innerHTML = '<svg class="w-3.5 h-3.5 stroke-[3]" viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  }

  const btn = document.getElementById('btn-reg-step7-next');
  btn.className = regProfile[field].length > 0
    ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-black font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer'
    : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function submitRegStep7() {
  if (regProfile.lookingFor.length === 0) {
    showAuthToast('Wybierz przynajmniej jedną opcję.');
    return;
  }
  openAuthScreen('register-step8');
}

/* --- KROK 9 (step8): INTENCJA --- */
function submitRegStep8() {
  if (!document.querySelector('#intent-options-list .selected')) {
    showAuthToast('Wybierz cel spotkań.');
    return;
  }
  openAuthScreen('register-step9');
}

/* --- KROK 10 (step9): MIASTO, MAPA I PROMIEŃ --- */
let regMapDebounceTimer = null;
let lastRenderedRegMapQuery = 'warszawa';

function updateRegGoogleMap(queryText, force = false) {
  const cleanQuery = (queryText || 'Warszawa').trim() || 'Warszawa';
  const normalized = cleanQuery.toLowerCase();
  const caption = document.getElementById('reg-map-caption');
  const extLink = document.getElementById('reg-gmap-ext-link');
  const encoded = encodeURIComponent(cleanQuery);

  if (caption) caption.textContent = `Mapa · ${cleanQuery}`;
  if (extLink) extLink.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`;

  if (!force && normalized === lastRenderedRegMapQuery) return;
  lastRenderedRegMapQuery = normalized;

  const frame = document.getElementById('reg-google-map-frame');
  if (frame) {
    const nextUrl = `https://maps.google.com/maps?q=${encoded}&t=&z=12&ie=UTF8&iwloc=&output=embed`;
    if (frame.src !== nextUrl) {
      frame.src = nextUrl;
    }
  }
}

function handleRegCityKeydown(e) {
  if (e.key === 'Enter' || e.keyCode === 13) {
    e.preventDefault();
    clearTimeout(regMapDebounceTimer);
    const inp = e.target;
    const city = (inp.value || '').trim();
    inp.blur();
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    if (city.length >= 2) {
      updateRegGoogleMap(city, true);
    }
  }
}

function setRegCity(city) {
  clearTimeout(regMapDebounceTimer);
  const inp = document.getElementById('reg-city-input');
  if (inp) {
    inp.value = city;
    inp.blur();
  }
  document.querySelectorAll('#auth-screen-register-step9 .reg-city-pill').forEach((btn) => {
    const isMatch = (btn.dataset.regCity || '').toLowerCase() === city.toLowerCase();
    btn.classList.toggle('active-city', isMatch);
  });
  validateStep9City(true);
  updateRegGoogleMap(city);
}

function validateStep9City(skipMapSchedule = false) {
  const inp = document.getElementById('reg-city-input');
  const city = inp ? inp.value.trim() : '';
  const btn = document.getElementById('btn-reg-step9-next');
  if (btn) {
    btn.className = city.length >= 2
      ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635] hover:bg-[#b2ef4a] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 accent-glow cursor-pointer'
      : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
  }

  if (!skipMapSchedule && city.length >= 2) {
    const caption = document.getElementById('reg-map-caption');
    if (caption) caption.textContent = `Mapa · ${city}`;
    clearTimeout(regMapDebounceTimer);
    regMapDebounceTimer = setTimeout(() => updateRegGoogleMap(city), 750);
  }
}

function updateRegRadiusOverlay(kmValue) {
  const km = parseInt(kmValue, 10) || 15;
  const valEl = document.getElementById('reg-radius-val');
  if (valEl) valEl.textContent = km + ' km';
  const circle = document.getElementById('reg-map-radius-circle');
  if (circle) {
    const sizePx = Math.round(96 + ((km - 5) / 95) * 224);
    circle.style.width = sizePx + 'px';
    circle.style.height = sizePx + 'px';
  }
}

function detectRegCityByGps() {
  const labelEl = document.getElementById('reg-gps-label');
  if (!navigator.geolocation) {
    showAuthToast('Przeglądarka nie obsługuje GPS — wpisz miasto ręcznie.');
    return;
  }
  if (labelEl) labelEl.textContent = 'Pobieranie...';
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      let resolvedCity = `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
      try {
        const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`);
        if (resp.ok) {
          const data = await resp.json();
          const addr = data.address || {};
          resolvedCity = addr.city || addr.town || addr.village || addr.municipality || addr.county || resolvedCity;
        }
      } catch (_) {}
      const inp = document.getElementById('reg-city-input');
      if (inp) inp.value = resolvedCity;
      validateStep9City();
      updateRegGoogleMap(resolvedCity);
      if (labelEl) labelEl.textContent = 'Lokalizuj';
      showAuthToast(`Ustawiono lokalizację GPS: ${resolvedCity}`);
    },
    () => {
      if (labelEl) labelEl.textContent = 'Lokalizuj';
      showAuthToast('Nie udało się pobrać pozycji GPS — możesz wybrać miasto z listy.');
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

function submitRegStep9() {
  const city = document.getElementById('reg-city-input').value.trim();
  if (city.length < 2) {
    showAuthToast('Wpisz nazwę miasta.');
    return;
  }
  regProfile.city = city;
  regProfile.radius = parseInt(document.getElementById('reg-radius-slider').value, 10) || 15;
  openAuthScreen('register-step10');
}

/* --- KROK 11 (step10): VIBE TAGS --- */
function initVibeTags() {
  const container = document.getElementById('vibe-tags-container');
  if (!container) return;
  container.innerHTML = categorizedVibeTags.map((group) => `
    <div class="rounded-2xl bg-[#111317] border border-white/10 p-3 space-y-2">
      <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">${escapeHtml(group.category)}</div>
      <div class="flex flex-wrap gap-1.5">
        ${group.items.map((tag) => {
          const isSel = regProfile.tags.includes(tag);
          const cls = isSel
            ? 'px-3 py-2 rounded-xl bg-[#a3e635]/15 border border-[#a3e635] text-xs font-bold text-[#a3e635] transition cursor-pointer'
            : 'px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold text-slate-200 hover:border-white/25 transition cursor-pointer';
          return `<button type="button" onclick="toggleVibeTag('${tag.replace(/'/g, "\'")}', this)" class="${cls}">${escapeHtml(tag)}</button>`;
        }).join('')}
      </div>
    </div>
  `).join('');
}

function toggleVibeTag(tag, btnEl) {
  const idx = regProfile.tags.indexOf(tag);
  if (idx > -1) {
    regProfile.tags.splice(idx, 1);
    btnEl.className = 'px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-semibold text-slate-200 hover:border-white/25 transition cursor-pointer';
  } else {
    if (regProfile.tags.length >= 6) {
      showAuthToast('Możesz wybrać maksymalnie 6 zainteresowań.');
      return;
    }
    regProfile.tags.push(tag);
    btnEl.className = 'px-3 py-2 rounded-xl bg-[#a3e635]/15 border border-[#a3e635] text-xs font-bold text-[#a3e635] transition cursor-pointer';
  }
  document.getElementById('selected-tags-count').textContent = String(regProfile.tags.length);
  const nextBtn = document.getElementById('btn-reg-step10-next');
  nextBtn.className = regProfile.tags.length >= 3
    ? 'w-full py-3.5 px-5 rounded-2xl bg-[#a3e635]/90 hover:bg-[#a3e635] text-[#090a07] font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer'
    : 'w-full py-3.5 px-5 rounded-2xl bg-white/10 text-slate-400 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 cursor-pointer';
}

function submitRegStep10() {
  if (regProfile.tags.length < 3) {
    showAuthToast('Wybierz przynajmniej 3 zainteresowania.');
    return;
  }
  openAuthScreen('register-step11');
}

/* --- KROK 12 (step11): BIO, GŁOSÓWKA, MUZYKA I FILMY --- */
let regVoiceRecInterval = null;
let regVoiceRecSec = 0;
let regVoicePlayTimeout = null;

function syncRegVoiceBioUI() {
  const timerEl = document.getElementById('reg-voice-bio-timer');
  const statusEl = document.getElementById('reg-voice-bio-status');
  const playBtn = document.getElementById('reg-voice-bio-play-btn');
  const delBtn = document.getElementById('reg-voice-bio-del-btn');
  const recLabel = document.getElementById('reg-voice-bio-rec-label');
  const dur = regProfile.voiceBioDuration || 0;

  if (timerEl) timerEl.textContent = `0:${String(regVoiceRecInterval ? regVoiceRecSec : dur).padStart(2, '0')} / 0:30`;
  if (recLabel) recLabel.textContent = regVoiceRecInterval ? 'Zatrzymaj' : 'Nagraj';
  if (playBtn) playBtn.disabled = Boolean(regVoiceRecInterval) || dur <= 0;
  if (delBtn) delBtn.disabled = Boolean(regVoiceRecInterval) || dur <= 0;
  if (statusEl) {
    if (regVoiceRecInterval) {
      statusEl.textContent = 'Trwa nagrywanie głosówki bio...';
    } else if (dur > 0) {
      statusEl.textContent = `Zapisano głosówkę bio (0:${String(dur).padStart(2, '0')}) — widoczna także na profilu.`;
    } else {
      statusEl.textContent = 'Nagraj krótki wstęp głosowy — trafi też na Twój profil.';
    }
  }
}

function toggleRegVoiceBioRec() {
  if (regVoiceRecInterval) {
    clearInterval(regVoiceRecInterval);
    regVoiceRecInterval = null;
    regProfile.voiceBioDuration = Math.max(1, regVoiceRecSec);
    syncRegVoiceBioUI();
    showAuthToast(`Zapisano głosówkę bio (0:${String(regProfile.voiceBioDuration).padStart(2, '0')}).`);
    return;
  }
  regVoiceRecSec = 0;
  regVoiceRecInterval = setInterval(() => {
    regVoiceRecSec += 1;
    syncRegVoiceBioUI();
    if (regVoiceRecSec >= 30) toggleRegVoiceBioRec();
  }, 1000);
  syncRegVoiceBioUI();
}

function toggleRegVoiceBioPlay() {
  if (!regProfile.voiceBioDuration) return;
  if (regVoicePlayTimeout) {
    clearTimeout(regVoicePlayTimeout);
    regVoicePlayTimeout = null;
  }
  showAuthToast(`Odtwarzanie głosówki bio (0:${String(regProfile.voiceBioDuration).padStart(2, '0')})`);
  regVoicePlayTimeout = setTimeout(() => {
    regVoicePlayTimeout = null;
  }, 2800);
}

function deleteRegVoiceBio() {
  if (regVoiceRecInterval) {
    clearInterval(regVoiceRecInterval);
    regVoiceRecInterval = null;
  }
  regProfile.voiceBioDuration = 0;
  regVoiceRecSec = 0;
  syncRegVoiceBioUI();
  showAuthToast('Usunięto głosówkę bio.');
}

function renderRegMediaPreview() {
  const musicList = document.getElementById('reg-music-preview-list');
  const musicBadge = document.getElementById('reg-music-count-badge');
  const moviesList = document.getElementById('reg-movies-preview-list');
  const moviesBadge = document.getElementById('reg-movies-count-badge');

  if (musicBadge) musicBadge.textContent = `${regProfile.music.length} utworów`;
  if (musicList) {
    if (!regProfile.music.length) {
      musicList.innerHTML = `<p class="apple-muted" style="margin-top:8px;">Brak dodanych utworów.</p>`;
    } else {
      const cardsHtml = regProfile.music.map((m, idx) => `
        <div class="music-carousel-card" style="position:relative;">
          <button type="button" class="reg-media-del-btn" aria-label="Usuń utwór" onclick="removeRegProfileMusic(${idx})">×</button>
          <img class="music-carousel-cover" src="${m.cover}" alt="${escapeHtml(m.title)}" loading="lazy" />
          <div class="music-carousel-title">${escapeHtml(m.title)}</div>
          <div class="music-carousel-artist">${escapeHtml(m.artist || '')}</div>
        </div>
      `).join('');
      musicList.innerHTML = `
        <div class="media-carousel-wrap">
          <div id="carousel-reg-music" class="media-carousel-track">${cardsHtml}</div>
          ${regProfile.music.length > 2 ? `
            <div class="carousel-nav-row">
              <button type="button" class="carousel-arrow-btn" aria-label="Przewiń muzykę w lewo" onclick="scrollMediaCarousel('carousel-reg-music', -260)">‹</button>
              <button type="button" class="carousel-arrow-btn" aria-label="Przewiń muzykę w prawo" onclick="scrollMediaCarousel('carousel-reg-music', 260)">›</button>
            </div>
          ` : ''}
        </div>
      `;
    }
  }

  if (moviesBadge) moviesBadge.textContent = `${regProfile.movies.length} filmów`;
  if (moviesList) {
    if (!regProfile.movies.length) {
      moviesList.innerHTML = `<p class="apple-muted" style="margin-top:8px;">Brak dodanych filmów.</p>`;
    } else {
      const movieCardsHtml = regProfile.movies.map((mv, idx) => {
        const fwHref = mv.filmwebUrl || `https://www.filmweb.pl/search?q=${encodeURIComponent(mv.title)}`;
        return `
          <div class="fw-carousel-card" style="position:relative;">
            <button type="button" class="reg-media-del-btn" aria-label="Usuń film" onclick="removeRegProfileMovie(${idx})">×</button>
            <a href="${fwHref}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(mv.title)} — Filmweb" style="text-decoration:none;color:inherit;">
              <div class="fw-poster-frame">
                <img src="${mv.cover}" alt="${escapeHtml(mv.title)}" loading="lazy" />
              </div>
              <div class="fw-movie-title" style="margin-top:6px;">${escapeHtml(mv.title)}</div>
            </a>
          </div>
        `;
      }).join('');
      moviesList.innerHTML = `
        <div class="media-carousel-wrap">
          <div id="carousel-reg-movies" class="media-carousel-track">${movieCardsHtml}</div>
          ${regProfile.movies.length > 2 ? `
            <div class="carousel-nav-row">
              <button type="button" class="carousel-arrow-btn" aria-label="Przewiń filmy w lewo" onclick="scrollMediaCarousel('carousel-reg-movies', -240)">‹</button>
              <button type="button" class="carousel-arrow-btn" aria-label="Przewiń filmy w prawo" onclick="scrollMediaCarousel('carousel-reg-movies', 240)">›</button>
            </div>
          ` : ''}
        </div>
      `;
    }
  }
}

function addRegProfileMusic() {
  const titleEl = document.getElementById('reg-add-music-title');
  const artistEl = document.getElementById('reg-add-music-artist');
  const title = titleEl ? titleEl.value.trim() : '';
  const artist = artistEl ? artistEl.value.trim() : '';
  if (!title || !artist) {
    showAuthToast('Wpisz tytuł piosenki oraz wykonawcę.');
    return;
  }
  const cover = MUSIC_COVERS[regProfile.music.length % MUSIC_COVERS.length];
  regProfile.music.push({ title, artist, cover });
  titleEl.value = '';
  artistEl.value = '';
  renderRegMediaPreview();
}

function removeRegProfileMusic(idx) {
  regProfile.music.splice(idx, 1);
  renderRegMediaPreview();
}

function addRegProfileMovie() {
  const titleEl = document.getElementById('reg-add-movie-title');
  const urlEl = document.getElementById('reg-add-movie-url');
  const title = titleEl ? titleEl.value.trim() : '';
  const customUrl = urlEl ? urlEl.value.trim() : '';
  if (!title) {
    showAuthToast('Wpisz tytuł filmu.');
    return;
  }
  const filmwebUrl = customUrl && /^https?:\/\//i.test(customUrl)
    ? customUrl
    : `https://www.filmweb.pl/search?q=${encodeURIComponent(title)}`;
  regProfile.movies.push({
    title,
    cover: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=85',
    filmwebUrl
  });
  titleEl.value = '';
  if (urlEl) urlEl.value = '';
  renderRegMediaPreview();
}

function removeRegProfileMovie(idx) {
  regProfile.movies.splice(idx, 1);
  renderRegMediaPreview();
}

function validateRegStep11() {
  const roleOk = (document.getElementById('reg-role-input')?.value || '').trim().length >= 2;
  const eduOk = Boolean(document.getElementById('reg-education-select')?.value);
  const relOk = Boolean(document.getElementById('reg-rel-status-select')?.value);
  const isValid = roleOk && eduOk && relOk;

  const btn = document.getElementById('btn-reg-step11-next');
  if (btn) {
    btn.classList.toggle('bg-[#a3e635]', isValid);
    btn.classList.toggle('text-[#090a07]', isValid);
    btn.classList.toggle('accent-glow', isValid);
    btn.classList.toggle('bg-white/10', !isValid);
    btn.classList.toggle('text-slate-400', !isValid);
  }
  return isValid;
}

function submitRegStep11() {
  if (!validateRegStep11()) {
    showAuthToast('Uzupełnij zawód, wykształcenie oraz status związku.');
    return;
  }
  if (regVoiceRecInterval) {
    toggleRegVoiceBioRec();
  }
  regProfile.role = document.getElementById('reg-role-input').value.trim();
  regProfile.education = document.getElementById('reg-education-select').value;
  regProfile.relationshipStatus = document.getElementById('reg-rel-status-select').value;
  regProfile.bio = document.getElementById('reg-bio-input').value.trim();
  openAuthScreen('register-step12');
}

/* --- KROK 13 (step12): ZDJĘCIA --- */
function selectPresetAvatar(url, btnEl) {
  regProfile.avatar = url;
  document.querySelectorAll('.preset-avatar-btn').forEach((b) => {
    b.classList.remove('border-[#a3e635]');
    b.classList.add('border-transparent', 'opacity-75');
  });
  btnEl.classList.remove('border-transparent', 'opacity-75');
  btnEl.classList.add('border-[#a3e635]');
  document.getElementById('custom-photo-preview-box').classList.add('hidden');
}

function handleCustomPhotoUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    regProfile.avatar = ev.target.result;
    document.getElementById('custom-photo-thumb').src = ev.target.result;
    document.getElementById('custom-photo-preview-box').classList.remove('hidden');
    document.querySelectorAll('.preset-avatar-btn').forEach((b) => {
      b.classList.remove('border-[#a3e635]');
      b.classList.add('border-transparent', 'opacity-75');
    });
  };
  reader.readAsDataURL(file);
}

function submitRegStep12() {
  openAuthScreen('register-step13');
}

/* --- KROK 14 (step13): PODSUMOWANIE I FINALIZACJA --- */
function populateFinalSummary() {
  document.getElementById('final-summary-avatar').src = regProfile.avatar;
  document.getElementById('final-summary-name').textContent = `${regProfile.name}, ${regProfile.age}`;
  document.getElementById('final-summary-meta').textContent = `${regProfile.city} (${regProfile.radius} km) · ${regProfile.gender}`;
  document.getElementById('final-summary-intent').textContent = regProfile.intent;
}

function completeFullRegistration() {
  if (regProfile.voiceBioDuration > 0 && typeof bioAudioAcceptedDuration !== 'undefined') {
    bioAudioAcceptedDuration = regProfile.voiceBioDuration;
    bioAudioPendingDuration = 0;
    if (typeof updateBioVoiceControlsUI === 'function') updateBioVoiceControlsUI();
  }
  if (state.myBasics) {
    if (regProfile.role) state.myBasics.role = regProfile.role;
    if (regProfile.height) state.myBasics.height = regProfile.height;
    if (regProfile.weightRaw) {
      state.myBasics.weightRaw = regProfile.weightRaw;
      state.myBasics.weight = regProfile.showWeight ? regProfile.weightRaw : '';
    }
    if (regProfile.orientation) state.myBasics.orientation = regProfile.orientation;
  }
  if (Array.isArray(regProfile.music) && regProfile.music.length) {
    state.myMusic = [...regProfile.music];
  }
  if (Array.isArray(regProfile.movies) && regProfile.movies.length) {
    state.myMovies = [...regProfile.movies];
  }

  launchMainApp({
    name: `${regProfile.name}, ${regProfile.age}`,
    meta: `${regProfile.city} · ${regProfile.gender} · Okres próbny 24h`,
    city: regProfile.city,
    radius: regProfile.radius,
    avatar: regProfile.avatar,
    bio: regProfile.bio || `${regProfile.intent} · Szukam: ${regProfile.lookingFor.join(', ')}`,
    tags: regProfile.tags,
    toast: `Witaj ${regProfile.name}! Konto utworzone — aktywowano 24h Trial.`
  });
}
