/* ============================================================
 * chat-games.js — Centrum mini-gier w czacie (Milionerzy PS, 2 Prawdy 1 Kłamstwo, To czy To, Dokończ zdanie)
 * ============================================================ */

let activeGameHubMode = 'millionaire';

function toggleGameHubPopover(forceState) {
  const pop = document.getElementById('game-hub-popover');
  if (!pop) return;
  const nextOpen = typeof forceState === 'boolean' ? forceState : !pop.classList.contains('open');
  if (nextOpen) {
    toggleMoreMenu(false);
    togglePlanMeetPicker(false);
    renderGameHubConfig();
    pop.classList.add('open');
  } else {
    pop.classList.remove('open');
  }
}

function selectGameHubMode(mode) {
  activeGameHubMode = mode;
  document.querySelectorAll('.game-mode-tile').forEach(b => b.classList.toggle('active', b.dataset.gmode === mode));
  renderGameHubConfig();
}

function renderGameHubConfig() {
  const box = document.getElementById('game-hub-config-box');
  if (!box) return;

  if (activeGameHubMode === 'millionaire') {
    box.innerHTML = `
      <div style="font-size:12px;font-weight:700;color:var(--selected-gold);margin-bottom:4px;">Milionerzy PS — 3 pytania do 1 000 000 pkt</div>
      <div style="font-size:11.5px;color:var(--text-muted);line-height:1.45;">Masz dwa koła ratunkowe: <strong style="color:var(--text);">50:50</strong> (odrzuca dwie błędne odpowiedzi) oraz <strong style="color:var(--text);">Podpowiedź partnera</strong> z rozmowy.</div>
    `;
  } else if (activeGameHubMode === 'twotruths') {
    box.innerHTML = `
      <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:6px;">Wpisz 3 zdania lub użyj gotowej zagadki</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <input id="tt-s0" class="media-mini-input" type="text" value="${escapeHtml(TWO_TRUTHS_PRESETS[0].statements[0])}" />
        <input id="tt-s1" class="media-mini-input" type="text" value="${escapeHtml(TWO_TRUTHS_PRESETS[0].statements[1])}" />
        <input id="tt-s2" class="media-mini-input" type="text" value="${escapeHtml(TWO_TRUTHS_PRESETS[0].statements[2])}" />
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;">
          <span style="font-size:11px;color:var(--text-muted);">Które zdanie jest kłamstwem?</span>
          <select id="tt-lie-idx" class="ios-select" style="width:auto;padding:5px 10px;font-size:12px;">
            <option value="0">Zdanie 1</option>
            <option value="1" selected>Zdanie 2</option>
            <option value="2">Zdanie 3</option>
          </select>
        </div>
      </div>
    `;
  } else if (activeGameHubMode === 'thisorthat') {
    box.innerHTML = `
      <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:4px;">To czy To? — Szybki test stylu (3 rundy)</div>
      <div style="font-size:11.5px;color:var(--text-muted);line-height:1.45;">Wybierasz swoją opcję w każdej z 3 rund, a po zakończeniu widzisz procent zgodności z rozmówcą.</div>
    `;
  } else if (activeGameHubMode === 'finishsentence') {
    box.innerHTML = `
      <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:6px;">Wybierz początek zdania do dokończenia</div>
      <select id="fs-prompt-select" class="ios-select" style="font-size:12px;padding:7px 10px;">
        ${FINISH_SENTENCE_PROMPTS.map((item, idx) => `<option value="${idx}">${escapeHtml(item.prompt)}</option>`).join('')}
      </select>
    `;
  }
}

function launchSelectedChatGame() {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m) return;
  m.expiresAt = Date.now() + HOURS_72_MS;

  if (activeGameHubMode === 'millionaire') {
    m.messages.push({
      sender: state.chatSenderPerspective,
      type: 'game-millionaire',
      levelIdx: 0,
      used5050: false,
      usedPartner: false,
      eliminatedIndices: [],
      partnerHintText: '',
      selectedIdx: null,
      finished: false,
      wonAll: false,
      time: getNowTime()
    });
  } else if (activeGameHubMode === 'twotruths') {
    const s0 = (document.getElementById('tt-s0')?.value || '').trim() || TWO_TRUTHS_PRESETS[0].statements[0];
    const s1 = (document.getElementById('tt-s1')?.value || '').trim() || TWO_TRUTHS_PRESETS[0].statements[1];
    const s2 = (document.getElementById('tt-s2')?.value || '').trim() || TWO_TRUTHS_PRESETS[0].statements[2];
    const lieIdx = parseInt(document.getElementById('tt-lie-idx')?.value || '1', 10);

    m.messages.push({
      sender: state.chatSenderPerspective,
      type: 'game-twotruths',
      statements: [s0, s1, s2],
      lieIndex: lieIdx,
      partnerGuess: null,
      revealed: false,
      time: getNowTime()
    });
  } else if (activeGameHubMode === 'thisorthat') {
    m.messages.push({
      sender: state.chatSenderPerspective,
      type: 'game-thisorthat',
      roundIdx: 0,
      myPicks: [],
      partnerPicks: [],
      partnerRoundIdx: 0,
      completed: false,
      time: getNowTime()
    });
  } else if (activeGameHubMode === 'finishsentence') {
    const idx = parseInt(document.getElementById('fs-prompt-select')?.value || '0', 10);
    const preset = FINISH_SENTENCE_PROMPTS[idx] || FINISH_SENTENCE_PROMPTS[0];
    m.messages.push({
      sender: state.chatSenderPerspective,
      type: 'game-finishsentence',
      prompt: preset.prompt,
      bg: preset.bg,
      myEnding: '',
      partnerEnding: '',
      time: getNowTime()
    });
  }

  toggleGameHubPopover(false);
  saveStateToStorage();
  renderChatMessages(m);
  showToast('Wysłano grę turową — przełącz „Tura: Partner” w nagłówku, aby odpowiedzieć jako druga osoba');
}

function useMillionaireLifeline(msgIdx, kind) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const g = m.messages[msgIdx];
  const lvl = MILLIONAIRE_LEVELS[g.levelIdx];
  if (!lvl || g.finished || g.selectedIdx !== null) return;

  if (kind === '5050' && !g.used5050) {
    g.used5050 = true;
    const wrong = [0, 1, 2, 3].filter(i => i !== lvl.correct);
    g.eliminatedIndices = wrong.slice(0, 2);
    showToast('Koło 50:50 odrzuciło dwie błędne odpowiedzi');
  } else if (kind === 'partner' && !g.usedPartner) {
    g.usedPartner = true;
    g.partnerHintText = `${m.name}: „${lvl.partnerHint}”`;
    showToast(`Podpowiedź od: ${m.name}`);
  }
  saveStateToStorage();
  renderChatMessages(m);
}

function answerMillionaireQuestion(msgIdx, optIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const g = m.messages[msgIdx];
  const lvl = MILLIONAIRE_LEVELS[g.levelIdx];
  if (!lvl || g.finished || g.selectedIdx !== null || g.eliminatedIndices.includes(optIdx)) return;

  g.selectedIdx = optIdx;
  renderChatMessages(m);

  setTimeout(() => {
    if (optIdx === lvl.correct) {
      if (g.levelIdx + 1 < MILLIONAIRE_LEVELS.length) {
        g.levelIdx += 1;
        g.selectedIdx = null;
        g.eliminatedIndices = [];
        g.partnerHintText = '';
        showToast(`Awans! Kolejny próg: ${MILLIONAIRE_LEVELS[g.levelIdx].prize}`);
      } else {
        g.finished = true;
        g.wonAll = true;
        m.messages.push({
          sender: 'them',
          type: 'text',
          text: 'Brawo, główna wygrana w Milionerach PS! Kiedy odbieramy nagrodę na kawie?',
          time: getNowTime()
        });
      }
    } else {
      g.finished = true;
      g.wonAll = false;
    }
    saveStateToStorage();
    if (state.activeChatId === m.id) renderChatMessages(m);
  }, 850);
}

function guessTwoTruthsStatement(msgIdx, guessIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const g = m.messages[msgIdx];
  g.partnerGuess = guessIdx;
  g.revealed = true;
  saveStateToStorage();
  renderChatMessages(m);
  showToast(guessIdx === g.lieIndex ? 'Trafiony blef!' : `Kłamstwem było zdanie #${g.lieIndex + 1}`);
}

function revealTwoTruthsCard(msgIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  m.messages[msgIdx].revealed = true;
  saveStateToStorage();
  renderChatMessages(m);
}

function pickThisOrThatOption(msgIdx, choice) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const g = m.messages[msgIdx];
  if (!Array.isArray(g.partnerPicks)) g.partnerPicks = [];

  if (state.chatSenderPerspective === 'me') {
    if (g.myPicks.length < THIS_OR_THAT_ROUNDS.length) {
      g.myPicks.push(choice);
    }
  } else {
    if (g.partnerPicks.length < THIS_OR_THAT_ROUNDS.length) {
      g.partnerPicks.push(choice);
    }
  }

  if (g.myPicks.length >= THIS_OR_THAT_ROUNDS.length && g.partnerPicks.length >= THIS_OR_THAT_ROUNDS.length) {
    g.completed = true;
  }
  saveStateToStorage();
  renderChatMessages(m);
}

function submitFinishSentenceReply(msgIdx) {
  const m = state.matches.find(x => x.id === state.activeChatId);
  if (!m || !m.messages[msgIdx]) return;
  const g = m.messages[msgIdx];
  const inp = document.getElementById(`fs-reply-input-${msgIdx}`);
  const val = (inp?.value || '').trim();
  if (!val) {
    showToast('Wpisz swoje dokończenie zdania');
    return;
  }
  if (state.chatSenderPerspective === 'me') {
    g.myEnding = val;
  } else {
    g.partnerEnding = val;
  }
  saveStateToStorage();
  renderChatMessages(m);
}

function renderChatGameCard(msg, idx, matchObj) {
  if (msg.type === 'game-millionaire') {
    const lvl = MILLIONAIRE_LEVELS[msg.levelIdx] || MILLIONAIRE_LEVELS[0];
    const letters = ['A', 'B', 'C', 'D'];
    const ladderHtml = MILLIONAIRE_LEVELS.map((step, i) => {
      let cls = 'ladder-step';
      if (msg.wonAll || i < msg.levelIdx) cls += ' won';
      else if (i === msg.levelIdx && !msg.finished) cls += ' current';
      return `<span class="${cls}">${step.prize}</span>`;
    }).join('');

    return `
      <div class="chat-game-card">
        <div class="game-hero-banner tall">
          <img class="game-hero-img" src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80" alt="Milionerzy PS" />
          <div class="game-hero-scrim"></div>
          <div class="game-hero-top">
            <span class="game-glass-tag gold">Milionerzy PS · Quiz</span>
            <div class="millionaire-ladder">${ladderHtml}</div>
          </div>
          <div class="game-hero-bottom">
            <div class="game-hero-headline">${escapeHtml(lvl.question)}</div>
          </div>
        </div>
        <div class="game-card-body">
          ${!msg.finished ? `
            <div class="lifeline-row">
              <button type="button" class="lifeline-btn" ${msg.used5050 ? 'disabled' : ''} onclick="useMillionaireLifeline(${idx}, '5050')">50:50</button>
              <button type="button" class="lifeline-btn" ${msg.usedPartner ? 'disabled' : ''} onclick="useMillionaireLifeline(${idx}, 'partner')">
                <img class="lifeline-avatar" src="${matchObj.photo}" alt="${escapeHtml(matchObj.name)}" />
                <span>Zapytaj: ${escapeHtml(matchObj.name)}</span>
              </button>
            </div>
          ` : ''}
          ${msg.partnerHintText ? `
            <div class="partner-hint-banner">
              <img src="${matchObj.photo}" alt="${escapeHtml(matchObj.name)}" />
              <div><strong style="color:var(--selected-gold);display:block;font-size:10.5px;">Koło ratunkowe · Podpowiedź</strong><span>${escapeHtml(msg.partnerHintText)}</span></div>
            </div>
          ` : ''}
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${lvl.options.map((opt, oIdx) => {
              const isElim = msg.eliminatedIndices.includes(oIdx);
              let cls = 'game-opt-btn';
              if (isElim) cls += ' eliminated';
              if (msg.selectedIdx !== null) {
                if (oIdx === lvl.correct) cls += ' correct';
                else if (oIdx === msg.selectedIdx) cls += ' wrong';
              }
              return `
                <button type="button" class="${cls}" ${isElim || msg.finished ? 'disabled' : ''} onclick="answerMillionaireQuestion(${idx}, ${oIdx})">
                  <span style="display:flex;align-items:center;gap:9px;">
                    <span class="opt-letter-pill">${letters[oIdx]}</span>
                    <span>${escapeHtml(opt)}</span>
                  </span>
                  ${msg.selectedIdx !== null && oIdx === lvl.correct ? '<span style="font-size:12px;">✓</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
          ${msg.finished ? `
            <div style="font-size:12px;font-weight:700;padding-top:2px;color:${msg.wonAll ? 'var(--accent)' : '#fdba74'};">
              ${msg.wonAll ? 'Wygrana: 1 000 000 pkt! Pełna pula zdobyta.' : 'Koniec rundy — spróbuj ponownie z menu gier.'}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  if (msg.type === 'game-twotruths') {
    const isPartnerTurn = state.chatSenderPerspective === 'them';
    return `
      <div class="chat-game-card">
        <div class="game-hero-banner">
          <img class="game-hero-img" src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80" alt="2 Prawdy, 1 Kłamstwo" />
          <div class="game-hero-scrim"></div>
          <div class="game-hero-top">
            <span class="game-glass-tag accent">2 Prawdy, 1 Kłamstwo</span>
            <span class="game-glass-tag">${msg.revealed ? 'Odkryto' : (isPartnerTurn ? 'Wybierz kłamstwo' : `Czeka na ruch: ${escapeHtml(matchObj.name)}`)}</span>
          </div>
          <div class="game-hero-bottom">
            <div class="game-hero-headline">Które z tych trzech zdań jest blefem?</div>
          </div>
        </div>
        <div class="game-card-body">
          ${msg.statements.map((st, sIdx) => {
            let cls = 'dossier-statement';
            let badge = `<span class="dossier-num">0${sIdx + 1}</span>`;
            if (msg.revealed) {
              if (sIdx === msg.lieIndex) {
                cls += ' lie';
                badge = `<span class="dossier-num" style="background:rgba(245,194,66,0.28);color:var(--selected-gold);">KŁAMSTWO</span>`;
              } else {
                cls += ' truth';
                badge = `<span class="dossier-num" style="background:rgba(163,230,53,0.24);color:var(--accent-bright);">PRAWDA</span>`;
              }
            }
            const clickable = !msg.revealed && isPartnerTurn;
            return `<div class="${cls}" style="${clickable ? 'cursor:pointer;' : ''}" ${clickable ? `onclick="guessTwoTruthsStatement(${idx}, ${sIdx})"` : ''}>${badge}<span>${escapeHtml(st)}</span></div>`;
          }).join('')}
          ${!msg.revealed ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:11px;color:var(--text-muted);">${isPartnerTurn ? 'Kliknij zdanie, które jest kłamstwem' : 'Przełącz na „Tura: Partner”, aby zgadnąć'}</span>
              <button type="button" class="voice-btn-accept" onclick="revealTwoTruthsCard(${idx})">Odkryj</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  if (msg.type === 'game-thisorthat') {
    const myCount = Array.isArray(msg.myPicks) ? msg.myPicks.length : 0;
    const thCount = Array.isArray(msg.partnerPicks) ? msg.partnerPicks.length : 0;

    if (msg.completed || (myCount >= THIS_OR_THAT_ROUNDS.length && thCount >= THIS_OR_THAT_ROUNDS.length)) {
      const same = msg.myPicks.filter((c, i) => c === msg.partnerPicks[i]).length;
      const pct = Math.round((same / THIS_OR_THAT_ROUNDS.length) * 100);
      return `
        <div class="chat-game-card">
          <div class="game-hero-banner">
            <img class="game-hero-img" src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80" alt="To czy To?" />
            <div class="game-hero-scrim"></div>
            <div class="game-hero-top">
              <span class="game-glass-tag accent">To czy To? · Wynik</span>
              <span class="game-glass-tag gold">${pct}% Vibe Match</span>
            </div>
            <div class="game-hero-bottom">
              <div class="game-hero-headline">Porównanie Waszych wyborów</div>
            </div>
          </div>
          <div class="game-card-body">
            ${THIS_OR_THAT_ROUNDS.map((r, rIdx) => {
              const myC = msg.myPicks[rIdx];
              const thC = msg.partnerPicks[rIdx];
              const isMatch = myC === thC;
              return `
                <div class="vibe-result-row">
                  <div class="vibe-result-mini ${myC === 'a' && isMatch ? 'matched' : ''}">
                    <img class="mini-bg" src="${r.imgA}" alt="${escapeHtml(r.a)}" />
                    <div class="vibe-avatar-stack">
                      ${myC === 'a' ? '<span style="padding:2px 6px;border-radius:999px;background:var(--accent);color:#000;font-size:9px;font-weight:800;">Ty</span>' : ''}
                      ${thC === 'a' ? `<img class="vibe-mini-avatar" src="${matchObj.photo}" alt="${escapeHtml(matchObj.name)}" />` : ''}
                    </div>
                    <span style="position:relative;z-index:2;font-size:11px;font-weight:700;color:#fff;">${escapeHtml(r.a)}</span>
                  </div>
                  <div class="vibe-result-mini ${myC === 'b' && isMatch ? 'matched' : ''}">
                    <img class="mini-bg" src="${r.imgB}" alt="${escapeHtml(r.b)}" />
                    <div class="vibe-avatar-stack">
                      ${myC === 'b' ? '<span style="padding:2px 6px;border-radius:999px;background:var(--accent);color:#000;font-size:9px;font-weight:800;">Ty</span>' : ''}
                      ${thC === 'b' ? `<img class="vibe-mini-avatar" src="${matchObj.photo}" alt="${escapeHtml(matchObj.name)}" />` : ''}
                    </div>
                    <span style="position:relative;z-index:2;font-size:11px;font-weight:700;color:#fff;">${escapeHtml(r.b)}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    const activeRound = state.chatSenderPerspective === 'me' ? myCount : thCount;
    if (activeRound >= THIS_OR_THAT_ROUNDS.length) {
      return `
        <div class="chat-game-card">
          <div class="game-card-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="game-glass-tag accent">To czy To? · Tura</span>
              <span style="font-size:11px;color:var(--accent);font-weight:600;">Twój komplet (3/3) gotowy</span>
            </div>
            <p class="apple-muted" style="font-size:12px;">Czekamy na 3 wybory drugiej strony (${thCount}/3). Przełącz „Tura: Partner” w nagłówku czatu, aby zagrać jako ${escapeHtml(matchObj.name)}.</p>
          </div>
        </div>
      `;
    }

    const r = THIS_OR_THAT_ROUNDS[activeRound];
    return `
      <div class="chat-game-card">
        <div class="game-card-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="game-glass-tag accent">To czy To? · ${state.chatSenderPerspective === 'me' ? 'Ty' : escapeHtml(matchObj.name)}</span>
            <span style="font-size:11px;color:var(--text-muted);font-weight:600;">${escapeHtml(r.question)}</span>
          </div>
          <div class="vibe-photo-split">
            <span class="vibe-vs-badge">VS</span>
            <button type="button" class="vibe-photo-card" onclick="pickThisOrThatOption(${idx}, 'a')">
              <img class="vibe-bg" src="${r.imgA}" alt="${escapeHtml(r.a)}" />
              <div class="vibe-photo-scrim"></div>
              <span class="game-glass-tag" style="padding:2px 7px;font-size:9.5px;">A</span>
              <span class="vibe-photo-label">${escapeHtml(r.a)}</span>
            </button>
            <button type="button" class="vibe-photo-card" onclick="pickThisOrThatOption(${idx}, 'b')">
              <img class="vibe-bg" src="${r.imgB}" alt="${escapeHtml(r.b)}" />
              <div class="vibe-photo-scrim"></div>
              <span class="game-glass-tag" style="padding:2px 7px;font-size:9.5px;">B</span>
              <span class="vibe-photo-label">${escapeHtml(r.b)}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (msg.type === 'game-finishsentence') {
    const bgUrl = msg.bg || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80';
    const isPartnerTurn = state.chatSenderPerspective === 'them';
    const needsInput = isPartnerTurn ? !msg.partnerEnding : !msg.myEnding;

    return `
      <div class="chat-game-card">
        <div class="lyrics-quote-card">
          <img class="lyrics-bg-blur" src="${bgUrl}" alt="" />
          <div class="lyrics-content">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span class="game-glass-tag accent">Dokończ zdanie · Karta</span>
            </div>
            <div class="lyrics-prompt-text">„${escapeHtml(msg.prompt)}”</div>
            ${msg.myEnding ? `
              <div class="lyrics-bubble mine">
                <div><strong style="color:var(--accent-bright);display:block;font-size:10.5px;">Twoje zakończenie</strong><span>${escapeHtml(msg.myEnding)}</span></div>
              </div>
            ` : ''}
            ${msg.partnerEnding ? `
              <div class="lyrics-bubble">
                <img src="${matchObj.photo}" alt="${escapeHtml(matchObj.name)}" />
                <div><strong style="color:var(--selected-gold);display:block;font-size:10.5px;">${escapeHtml(matchObj.name)}</strong><span>${escapeHtml(msg.partnerEnding)}</span></div>
              </div>
            ` : ''}
            ${needsInput ? `
              <div style="display:flex;gap:7px;">
                <input id="fs-reply-input-${idx}" class="media-mini-input" style="background:rgba(12,13,17,0.78);" type="text" placeholder="${isPartnerTurn ? `Odpowiedź jako ${escapeHtml(matchObj.name)}...` : 'Wpisz swoje zakończenie...'}" />
                <button type="button" class="voice-btn-accept" onclick="submitFinishSentenceReply(${idx})">Wyślij</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  return '';
}
