/* ============================================================
 * voice.js — Nagrania głosowe (czat + "O mnie" w profilu)
 * ============================================================ */

let activeMediaRecorder = null;
let activeAudioChunks = [];
let bioRecordedAudioUrl = null;
let bioAudioPlayerObj = null;
let chatRecordedAudioUrl = null;
let activeVoiceAudioObj = null;

let voiceRecInterval = null;
let voiceRecSeconds = 0;
let chatVoiceDraftSeconds = 0;

let bioAudioRecTimer = null;
let bioAudioPlayTimer = null;
let bioAudioRecSec = 0;
let bioAudioAcceptedDuration = 18;
let bioAudioPendingDuration = 0;

function playRealOrSimulatedVoice(url, label, durationStr, btnEl) {
  if (activeVoiceAudioObj) {
    activeVoiceAudioObj.pause();
    activeVoiceAudioObj = null;
    document.querySelectorAll('.card-quick-voice-btn.playing').forEach(b => b.classList.remove('playing'));
    return;
  }
  if (url) {
    activeVoiceAudioObj = new Audio(url);
    if (btnEl) btnEl.classList.add('playing');
    activeVoiceAudioObj.onended = () => {
      activeVoiceAudioObj = null;
      if (btnEl) btnEl.classList.remove('playing');
    };
    activeVoiceAudioObj.play().catch(() => {
      activeVoiceAudioObj = null;
      showToast(`Odtwarzanie głosówki: ${label} (${durationStr})`);
    });
  } else {
    if (btnEl) {
      btnEl.classList.add('playing');
      setTimeout(() => btnEl.classList.remove('playing'), 2400);
    }
    showToast(`Odtwarzanie głosówki: ${label} (${durationStr})`);
  }
}

async function startMicrophoneCapture(onFinishCallback) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return false;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    activeAudioChunks = [];
    const recorder = new MediaRecorder(stream);
    activeMediaRecorder = recorder;
    recorder.ondataavailable = e => {
      if (e.data && e.data.size > 0) activeAudioChunks.push(e.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(activeAudioChunks, { type: 'audio/webm' });
      const blobUrl = URL.createObjectURL(blob);
      if (onFinishCallback) onFinishCallback(blobUrl);
    };
    recorder.start();
    return true;
  } catch (err) {
    return false;
  }
}

function stopMicrophoneCapture() {
  if (activeMediaRecorder && activeMediaRecorder.state !== 'inactive') {
    activeMediaRecorder.stop();
  }
  activeMediaRecorder = null;
}

/* GŁOSÓWKA W CZACIE */
async function toggleVoiceRecording() {
  const btn = document.getElementById('voice-rec-btn');
  const label = document.getElementById('voice-rec-label');
  if (voiceRecInterval) {
    stopVoiceRecording(false);
    return;
  }
  if (!state.activeChatId) return;
  chatVoiceDraftSeconds = 0;
  chatRecordedAudioUrl = null;
  const draftBox = document.getElementById('chat-voice-draft-box');
  if (draftBox) draftBox.classList.remove('open');

  voiceRecSeconds = 0;
  btn.classList.add('recording');
  label.textContent = 'Nagrywanie 0s / 60s (stop)';

  await startMicrophoneCapture(url => {
    chatRecordedAudioUrl = url;
  });

  voiceRecInterval = setInterval(() => {
    voiceRecSeconds += 1;
    label.textContent = `Nagrywanie ${voiceRecSeconds}s / 60s (stop)`;
    if (voiceRecSeconds >= 60) stopVoiceRecording(true);
  }, 1000);
}

function stopVoiceRecording(autoAccept = false) {
  clearInterval(voiceRecInterval);
  voiceRecInterval = null;
  stopMicrophoneCapture();
  const btn = document.getElementById('voice-rec-btn');
  const label = document.getElementById('voice-rec-label');
  if (btn) btn.classList.remove('recording');
  if (label) label.textContent = 'Głosówka (max 60 s)';
  const sec = Math.max(1, voiceRecSeconds);

  if (autoAccept) {
    chatVoiceDraftSeconds = sec;
    acceptChatVoiceDraft();
    return;
  }

  chatVoiceDraftSeconds = sec;
  const draftBox = document.getElementById('chat-voice-draft-box');
  const draftInfo = document.getElementById('chat-voice-draft-info');
  if (draftInfo) draftInfo.textContent = `Nagrano głosówkę: 0:${String(sec).padStart(2, '0')} — wyślij lub usuń`;
  if (draftBox) draftBox.classList.add('open');
}

function deleteChatVoiceDraft() {
  chatVoiceDraftSeconds = 0;
  chatRecordedAudioUrl = null;
  const draftBox = document.getElementById('chat-voice-draft-box');
  if (draftBox) draftBox.classList.remove('open');
  showToast('Usunięto nagranie głosowe');
}

function acceptChatVoiceDraft() {
  if (!chatVoiceDraftSeconds) return;
  const sec = chatVoiceDraftSeconds;
  const audioUrl = chatRecordedAudioUrl;
  chatVoiceDraftSeconds = 0;
  chatRecordedAudioUrl = null;
  const draftBox = document.getElementById('chat-voice-draft-box');
  if (draftBox) draftBox.classList.remove('open');

  const m = state.matches.find(x => x.id === state.activeChatId);
  if (m) {
    m.expiresAt = Date.now() + HOURS_72_MS;
    m.messages.push({
      sender: state.chatSenderPerspective,
      type: 'voice',
      duration: `0:${String(sec).padStart(2, '0')}`,
      audioUrl,
      time: getNowTime()
    });
    saveStateToStorage();
    renderChatMessages(m);
  }
  toggleMoreMenu(false);
  showToast(`Wysłano głosówkę (0:${String(sec).padStart(2, '0')})`);
}

/* GŁOSÓWKA "O MNIE" W PROFILU */
function initBioWaveform() {
  const wf = document.getElementById('bio-waveform');
  if (!wf) return;
  const heights = [10, 18, 12, 22, 16, 26, 14, 20, 24, 11, 19, 25, 15, 21, 13, 23, 17, 20, 12, 16, 22, 14];
  wf.innerHTML = heights.map(h => `<span style="height:${h}px"></span>`).join('');
}

function updateBioVoiceControlsUI() {
  const statusEl = document.getElementById('bio-voice-status');
  const delBtn = document.getElementById('bio-voice-delete');
  const accBtn = document.getElementById('bio-voice-accept');
  const playBtn = document.getElementById('bio-audio-play');
  const timeEl = document.getElementById('bio-audio-time');
  if (!statusEl || !delBtn || !accBtn || !playBtn || !timeEl) return;

  if (bioAudioPendingDuration > 0) {
    timeEl.textContent = `0:${String(bioAudioPendingDuration).padStart(2, '0')} / 0:30`;
    statusEl.textContent = `Nowe nagranie (0:${String(bioAudioPendingDuration).padStart(2, '0')}) — zaakceptuj lub usuń`;
    statusEl.style.color = 'var(--rec-bright)';
    delBtn.disabled = false;
    accBtn.disabled = false;
    playBtn.disabled = false;
  } else if (bioAudioAcceptedDuration > 0) {
    timeEl.textContent = `0:${String(bioAudioAcceptedDuration).padStart(2, '0')} / 0:30`;
    statusEl.textContent = `Zaakceptowane nagranie (0:${String(bioAudioAcceptedDuration).padStart(2, '0')})`;
    statusEl.style.color = 'var(--text-muted)';
    delBtn.disabled = false;
    accBtn.disabled = true;
    playBtn.disabled = false;
  } else {
    timeEl.textContent = `0:00 / 0:30`;
    statusEl.textContent = 'Brak zapisanego nagrania głosowego';
    statusEl.style.color = 'var(--text-muted)';
    delBtn.disabled = true;
    accBtn.disabled = true;
    playBtn.disabled = true;
  }
}

function togglePlayBioAudio() {
  const capsule = document.getElementById('voice-capsule');
  const icon = document.getElementById('bio-play-icon');
  const activeDur = bioAudioPendingDuration > 0 ? bioAudioPendingDuration : bioAudioAcceptedDuration;
  if (!activeDur) return;

  if (bioAudioPlayerObj) {
    bioAudioPlayerObj.pause();
    bioAudioPlayerObj = null;
    if (capsule) capsule.classList.remove('is-playing');
    if (icon) icon.innerHTML = '<polygon points="6 4 20 12 6 20 6 4"/>';
    return;
  }

  if (bioAudioPlayTimer) {
    clearTimeout(bioAudioPlayTimer);
    bioAudioPlayTimer = null;
    if (capsule) capsule.classList.remove('is-playing');
    if (icon) icon.innerHTML = '<polygon points="6 4 20 12 6 20 6 4"/>';
    return;
  }

  if (capsule) capsule.classList.add('is-playing');
  if (icon) icon.innerHTML = '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>';

  if (bioRecordedAudioUrl) {
    bioAudioPlayerObj = new Audio(bioRecordedAudioUrl);
    bioAudioPlayerObj.onended = () => {
      bioAudioPlayerObj = null;
      if (capsule) capsule.classList.remove('is-playing');
      if (icon) icon.innerHTML = '<polygon points="6 4 20 12 6 20 6 4"/>';
    };
    bioAudioPlayerObj.play().catch(() => {});
  } else {
    showToast(`Odtwarzanie głosówki „O mnie” (0:${String(activeDur).padStart(2, '0')})`);
    bioAudioPlayTimer = setTimeout(() => {
      bioAudioPlayTimer = null;
      if (capsule) capsule.classList.remove('is-playing');
      if (icon) icon.innerHTML = '<polygon points="6 4 20 12 6 20 6 4"/>';
    }, 3000);
  }
}

async function toggleBioAudioRec() {
  const btn = document.getElementById('bio-audio-rec');
  const label = document.getElementById('bio-rec-label');
  const time = document.getElementById('bio-audio-time');
  const capsule = document.getElementById('voice-capsule');

  if (bioAudioRecTimer) {
    clearInterval(bioAudioRecTimer);
    bioAudioRecTimer = null;
    stopMicrophoneCapture();
    btn.classList.remove('recording');
    if (capsule) capsule.classList.remove('is-recording');
    label.textContent = 'Nagraj';
    bioAudioPendingDuration = Math.max(1, bioAudioRecSec);
    updateBioVoiceControlsUI();
    showToast('Nagranie gotowe — odsłuchaj, zaakceptuj lub usuń');
    return;
  }

  bioAudioRecSec = 0;
  btn.classList.add('recording');
  if (capsule) capsule.classList.add('is-recording');
  label.textContent = 'Stop';
  time.textContent = '0:00 / 0:30';

  const micOk = await startMicrophoneCapture(url => {
    bioRecordedAudioUrl = url;
  });
  if (micOk) showToast('Nagrywanie z mikrofonu aktywne...');

  bioAudioRecTimer = setInterval(() => {
    bioAudioRecSec += 1;
    time.textContent = `0:${String(bioAudioRecSec).padStart(2, '0')} / 0:30`;
    if (bioAudioRecSec >= 30) toggleBioAudioRec();
  }, 1000);
}

function acceptBioVoiceNote() {
  if (bioAudioPendingDuration <= 0) return;
  bioAudioAcceptedDuration = bioAudioPendingDuration;
  bioAudioPendingDuration = 0;
  updateBioVoiceControlsUI();
  showToast(`Zaakceptowano nagranie głosowe (0:${String(bioAudioAcceptedDuration).padStart(2, '0')})`);
}

function deleteBioVoiceNote() {
  if (bioAudioRecTimer) {
    clearInterval(bioAudioRecTimer);
    bioAudioRecTimer = null;
  }
  stopMicrophoneCapture();
  bioRecordedAudioUrl = null;
  if (bioAudioPendingDuration > 0) {
    bioAudioPendingDuration = 0;
    updateBioVoiceControlsUI();
    showToast('Odrzucono nowe nagranie');
    return;
  }
  if (bioAudioAcceptedDuration > 0) {
    bioAudioAcceptedDuration = 0;
    updateBioVoiceControlsUI();
    showToast('Usunięto nagranie głosowe „O mnie”');
  }
}
