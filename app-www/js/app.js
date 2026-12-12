(function () {
  'use strict';

  var LOCKOUT_MS = 10000;
  var PASSWORD = 'MICKEY';

  var STEP_BACK = {
    password: 'welcome',
    q1: 'password',
    q2: 'q1',
    q3: 'q2',
    wait: 'q3',
    video: 'wait',
    countdown: 'wait',
  };

  var DISNEY_FLIGHT_AT = new Date(2027, 6, 22, 0, 0, 0);

  var QUESTIONS = [
    {
      id: 'q1',
      prompt: "What's Joey's favourite sport?",
      options: [
        { id: 'hockey', label: 'Hockey' },
        { id: 'netball', label: 'Netball' },
        { id: 'football', label: 'Football' },
      ],
      correct: 'football',
    },
    {
      id: 'q2',
      prompt: 'Indie-Rose likes putting her hands in the air, and then...',
      options: [
        { id: 'scratch', label: 'Scratch her feet' },
        { id: 'tickles', label: 'Tickles in the middle' },
        { id: 'fart', label: 'Fart' },
      ],
      correct: 'tickles',
    },
    {
      id: 'q3',
      prompt: "Jasmine's piano teacher is called...",
      options: [
        { id: 'bill', label: 'Bill' },
        { id: 'bob', label: 'Bob' },
        { id: 'ed', label: 'Ed' },
      ],
      correct: 'ed',
    },
  ];

  var LETTER_ROWS = [
    ['A', 'B', 'C', 'D', 'E', 'F'],
    ['G', 'H', 'I', 'J', 'K', 'L'],
    ['M', 'N', 'O', 'P', 'Q', 'R'],
    ['S', 'T', 'U', 'V', 'W', 'X'],
    ['Y', 'Z'],
  ];

  var state = {
    step: 'welcome',
    lockoutUntil: 0,
    passwordTiles: '',
    useTiles: false,
    lockoutTimer: null,
    videoAutoLaunched: false,
    countdownTimer: null,
  };

  var mainEl = document.getElementById('main');

  function showBootError(msg) {
    var text = String(msg || '');
    if (text.indexOf('AbortError') !== -1 || text.indexOf('interrupted') !== -1) return;
    var toast = document.getElementById('error-toast');
    if (toast) {
      toast.textContent = 'Error: ' + text;
      toast.hidden = false;
    }
  }

  function isTv() {
    return document.documentElement.getAttribute('data-device') === 'tv';
  }

  function hasNativePlayer() {
    return !!(window.Android && window.Android.playReveal);
  }

  function launchNativeReveal() {
    if (hasNativePlayer()) {
      window.Android.playReveal();
      return true;
    }
    return false;
  }

  function clearCountdownTimer() {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function disneyCountdownParts() {
    var diff = DISNEY_FLIGHT_AT.getTime() - Date.now();
    if (diff <= 0) {
      return { done: true };
    }
    var totalSec = Math.floor(diff / 1000);
    var days = Math.floor(totalSec / 86400);
    totalSec -= days * 86400;
    var hours = Math.floor(totalSec / 3600);
    totalSec -= hours * 3600;
    var minutes = Math.floor(totalSec / 60);
    var seconds = totalSec - minutes * 60;
    return {
      done: false,
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
    };
  }

  function updateCountdownDisplay() {
    var parts = disneyCountdownParts();
    var title = document.getElementById('countdown-title');
    var daysLine = document.getElementById('countdown-days-line');
    var daysNum = document.getElementById('countdown-days-num');
    var h = document.getElementById('countdown-hours');
    var m = document.getElementById('countdown-mins');
    var s = document.getElementById('countdown-secs');
    var grid = document.getElementById('countdown-grid');
    if (!title) return;

    if (parts.done) {
      title.textContent = "It's Disney day!";
      if (daysLine) daysLine.setAttribute('hidden', 'hidden');
      if (grid) grid.setAttribute('hidden', 'hidden');
      return;
    }

    if (daysLine) daysLine.removeAttribute('hidden');
    if (grid) grid.removeAttribute('hidden');
    if (daysNum) daysNum.textContent = String(parts.days);
    if (h) h.textContent = pad2(parts.hours);
    if (m) m.textContent = pad2(parts.minutes);
    if (s) s.textContent = pad2(parts.seconds);
  }

  function showCountdownStep() {
    state.step = 'countdown';
    render();
  }

  window.showCountdown = showCountdownStep;
  window.secretSurpriseAfterReveal = showCountdownStep;

  function shouldOpenCountdownFromUrl() {
    if (location.hash === '#countdown') return true;
    return /(?:\?|&)countdown=1(?:&|$)/.test(location.search);
  }

  function locked() {
    return Date.now() < state.lockoutUntil;
  }

  function startLockout() {
    state.lockoutUntil = Date.now() + LOCKOUT_MS;
    if (state.lockoutTimer) {
      clearInterval(state.lockoutTimer);
    }
    state.lockoutTimer = setInterval(function () {
      if (!locked()) {
        clearInterval(state.lockoutTimer);
        state.lockoutTimer = null;
        render();
      } else {
        render();
      }
    }, 1000);
  }

  function focusFirstButton(root) {
    if (!root) return;
    var btn =
      root.querySelector('[data-autofocus="true"]') ||
      root.querySelector('button:not([disabled]), input:not([disabled])');
    if (btn && btn.focus) {
      setTimeout(function () {
        btn.focus();
      }, 50);
    }
  }

  function setHtml(html) {
    mainEl.innerHTML = html;
    focusFirstButton(mainEl);
  }

  function go(step) {
    state.step = step;
    render();
  }

  function goBackStep() {
    var prev = STEP_BACK[state.step];
    if (!prev) {
      return false;
    }
    state.step = prev;
    render();
    return true;
  }

  window.secretSurpriseGoBack = goBackStep;

  function renderWelcome() {
    setHtml(
      '<article class="card"><div class="card-inner">' +
        '<p class="eyebrow">A very secret surprise</p>' +
        '<h1 class="title">Welcome, brave explorers!</h1>' +
        '<p class="lead">Joey, Indie-Rose and Jasmine — confirm you are FaceTiming each other before you continue.</p>' +
        '<div class="btn-row"><button type="button" class="btn btn-gold" data-autofocus="true" id="btn-welcome">Confirm ✨</button></div>' +
        '</div></article>',
    );
    document.getElementById('btn-welcome').onclick = function () {
      go('password');
    };
  }

  function normalizePassword(raw) {
    return String(raw || '')
      .replace(/^\s+|\s+$/g, '')
      .toUpperCase();
  }

  function renderPassword() {
    var lockMsg = '';
    if (locked()) {
      var secs = Math.ceil((state.lockoutUntil - Date.now()) / 1000);
      lockMsg =
        '<p class="feedback feedback-warn">Not quite! Try again in ' +
        secs +
        's…</p>';
    }

    var toggleHtml = '';
    if (isTv()) {
      toggleHtml =
        '<div class="btn-row">' +
        '<button type="button" class="btn ' +
        (state.useTiles ? 'btn-gold' : 'btn-outline') +
        '" id="mode-tiles">Letter tiles (remote)</button>' +
        '<button type="button" class="btn ' +
        (!state.useTiles ? 'btn-gold' : 'btn-outline') +
        '" id="mode-keyboard">Keyboard</button>' +
        '</div>';
    }

    var inputArea;
    if (state.useTiles && isTv()) {
      var letters = '';
      for (var r = 0; r < LETTER_ROWS.length; r++) {
        for (var c = 0; c < LETTER_ROWS[r].length; c++) {
          letters +=
            '<button type="button" class="btn btn-gold letter-key" data-letter="' +
            LETTER_ROWS[r][c] +
            '">' +
            LETTER_ROWS[r][c] +
            '</button>';
        }
      }
      inputArea =
        '<p class="lead" id="tile-display">' +
        (state.passwordTiles || '—') +
        '</p>' +
        '<div class="letter-grid">' +
        letters +
        '</div>' +
        '<div class="btn-row">' +
        '<button type="button" class="btn btn-outline" id="btn-del">Delete</button>' +
        '<button type="button" class="btn btn-outline" id="btn-clear">Clear</button>' +
        '<button type="button" class="btn btn-gold" data-autofocus="true" id="btn-submit-pw">Submit ✨</button>' +
        '</div>';
    } else {
      inputArea =
        '<input type="text" class="text-input" id="pw-input" autocomplete="off" autocorrect="off" autocapitalize="characters" data-autofocus="true" />' +
        '<div class="btn-row"><button type="button" class="btn btn-gold" id="btn-submit-pw">Submit ✨</button></div>';
    }

    setHtml(
      '<article class="card"><div class="card-inner">' +
        '<p class="eyebrow">The secret word</p>' +
        '<h1 class="title">Enter the password</h1>' +
        '<p class="lead">Combine the letters from your treasure hunt into one magical word.</p>' +
        lockMsg +
        toggleHtml +
        inputArea +
        '</div></article>',
    );

    var modeTiles = document.getElementById('mode-tiles');
    var modeKb = document.getElementById('mode-keyboard');
    if (modeTiles) {
      modeTiles.onclick = function () {
        state.useTiles = true;
        renderPassword();
      };
    }
    if (modeKb) {
      modeKb.onclick = function () {
        state.useTiles = false;
        renderPassword();
      };
    }

    function attempt(val) {
      if (locked()) {
        renderPassword();
        return;
      }
      if (normalizePassword(val) === PASSWORD) {
        go('q1');
        return;
      }
      startLockout();
      state.passwordTiles = '';
      renderPassword();
    }

    var submit = document.getElementById('btn-submit-pw');
    if (submit) {
      submit.disabled = locked();
      submit.onclick = function () {
        if (state.useTiles && isTv()) {
          attempt(state.passwordTiles);
        } else {
          var inp = document.getElementById('pw-input');
          attempt(inp ? inp.value : '');
        }
      };
    }

    var inpEl = document.getElementById('pw-input');
    if (inpEl) {
      inpEl.disabled = locked();
      inpEl.onkeydown = function (ev) {
        if (ev.key === 'Enter') attempt(inpEl.value);
      };
    }

    var keys = mainEl.querySelectorAll('.letter-key');
    for (var i = 0; i < keys.length; i++) {
      keys[i].onclick = (function (el) {
        return function () {
          if (locked()) return;
          var ch = el.getAttribute('data-letter');
          if (state.passwordTiles.length < 12) {
            state.passwordTiles += ch;
            var disp = document.getElementById('tile-display');
            if (disp) disp.textContent = state.passwordTiles;
          }
        };
      })(keys[i]);
    }
    var del = document.getElementById('btn-del');
    if (del) {
      del.onclick = function () {
        state.passwordTiles = state.passwordTiles.slice(0, -1);
        var disp = document.getElementById('tile-display');
        if (disp) disp.textContent = state.passwordTiles || '—';
      };
    }
    var clr = document.getElementById('btn-clear');
    if (clr) {
      clr.onclick = function () {
        state.passwordTiles = '';
        var disp = document.getElementById('tile-display');
        if (disp) disp.textContent = '—';
      };
    }
  }

  function renderQuestion(index) {
    var q = QUESTIONS[index];
    var lockMsg = '';
    if (locked()) {
      var secs = Math.ceil((state.lockoutUntil - Date.now()) / 1000);
      lockMsg =
        '<p class="feedback feedback-warn">Not quite! Try again in ' +
        secs +
        's…</p>';
    }
    var opts = '';
    for (var i = 0; i < q.options.length; i++) {
      opts +=
        '<button type="button" class="btn btn-outline" data-opt="' +
        q.options[i].id +
        '"' +
        (i === 0 ? ' data-autofocus="true"' : '') +
        (locked() ? ' disabled' : '') +
        '>' +
        q.options[i].label +
        '</button>';
    }
    setHtml(
      '<article class="card"><div class="card-inner">' +
        '<p class="eyebrow">Question ' +
        (index + 1) +
        ' of 3</p>' +
        '<h1 class="title">' +
        q.prompt +
        '</h1>' +
        lockMsg +
        '<div class="btn-row">' +
        opts +
        '</div></div></article>',
    );

    var buttons = mainEl.querySelectorAll('button[data-opt]');
    for (var j = 0; j < buttons.length; j++) {
      buttons[j].onclick = (function (btn, qRef, idx) {
        return function () {
          if (locked()) return;
          var id = btn.getAttribute('data-opt');
          if (id === qRef.correct) {
            if (idx === 0) go('q2');
            else if (idx === 1) go('q3');
            else go('wait');
            return;
          }
          startLockout();
          renderQuestion(idx);
        };
      })(buttons[j], q, index);
    }
  }

  function renderWait() {
    setHtml(
      '<article class="card"><div class="card-inner">' +
        '<p class="eyebrow">Almost there…</p>' +
        '<h1 class="title">Have you all made it here?</h1>' +
        '<p class="lead">Wait until you have! Then press confirm together.</p>' +
        '<div class="btn-row"><button type="button" class="btn btn-gold" data-autofocus="true" id="btn-wait">We\'re all here — play the message! ✨</button></div>' +
        '</div></article>',
    );
    document.getElementById('btn-wait').onclick = function () {
      go('video');
    };
  }

  function renderCountdown() {
    clearCountdownTimer();
    setHtml(
      '<article class="card card-countdown"><div class="card-inner">' +
        '<p class="eyebrow">✨ The magic continues ✨</p>' +
        '<h1 class="title" id="countdown-title">Disney World countdown</h1>' +
        '<p class="countdown-days-line" id="countdown-days-line"><span class="countdown-days-num" id="countdown-days-num">0</span> days</p>' +
        '<div class="countdown-grid" id="countdown-grid">' +
        '<div class="countdown-unit"><span class="countdown-unit-val" id="countdown-hours">00</span><span class="countdown-unit-lbl">hours</span></div>' +
        '<div class="countdown-unit"><span class="countdown-unit-val" id="countdown-mins">00</span><span class="countdown-unit-lbl">minutes</span></div>' +
        '<div class="countdown-unit"><span class="countdown-unit-val" id="countdown-secs">00</span><span class="countdown-unit-lbl">seconds</span></div>' +
        '</div>' +
        '<p class="lead countdown-trip">Walt Disney World, Florida • 22 July 2027</p>' +
        '<div class="btn-row">' +
        '<button type="button" class="btn btn-gold" data-autofocus="true" id="btn-watch-again-countdown">Watch the video again</button>' +
        '</div></div></article>',
    );
    updateCountdownDisplay();
    state.countdownTimer = setInterval(updateCountdownDisplay, 1000);
    document.getElementById('btn-watch-again-countdown').onclick = launchNativeReveal;
  }

  function renderVideoStep() {
    var webNote = hasNativePlayer()
      ? ''
      : '<p class="lead">Open the Secret Surprise app on your phone or Fire TV to watch the full reveal video.</p>';
    setHtml(
      '<article class="card"><div class="card-inner">' +
        '<p class="eyebrow">The big reveal</p>' +
        '<h1 class="title">Ready for the surprise?</h1>' +
        '<p class="lead">Press play to open the magical message in full screen.</p>' +
        webNote +
        '<div class="btn-row">' +
        '<button type="button" class="btn btn-gold" data-autofocus="true" id="btn-play-surprise">Play the surprise</button>' +
        '<button type="button" class="btn btn-outline" id="btn-watch-again">Watch again</button>' +
        '</div></div></article>',
    );
    document.getElementById('btn-play-surprise').onclick = launchNativeReveal;
    document.getElementById('btn-watch-again').onclick = launchNativeReveal;

    if (!state.videoAutoLaunched && launchNativeReveal()) {
      state.videoAutoLaunched = true;
    }
  }

  function render() {
    if (state.step !== 'countdown') {
      clearCountdownTimer();
    }
    state.useTiles = isTv();
    if (state.step === 'welcome') renderWelcome();
    else if (state.step === 'password') renderPassword();
    else if (state.step === 'q1') renderQuestion(0);
    else if (state.step === 'q2') renderQuestion(1);
    else if (state.step === 'q3') renderQuestion(2);
    else if (state.step === 'wait') renderWait();
    else if (state.step === 'video') renderVideoStep();
    else if (state.step === 'countdown') renderCountdown();
  }

  document.addEventListener('keydown', function (ev) {
    if (
      (ev.key === 'Enter' || ev.keyCode === 13) &&
      document.activeElement &&
      document.activeElement.tagName === 'BUTTON'
    ) {
      document.activeElement.click();
    }
  });

  function clearSavedProgress() {
    try {
      localStorage.removeItem('secret-surprise-vanilla-v1');
      localStorage.removeItem('secret-surprise-vanilla-v2');
      localStorage.removeItem('secret-surprise-vanilla-v3');
    } catch (e) {}
  }

  function init() {
    if (!mainEl) {
      showBootError('App shell missing');
      return;
    }
    clearSavedProgress();
    state.videoAutoLaunched = false;
    if (shouldOpenCountdownFromUrl()) {
      state.step = 'countdown';
    } else {
      state.step = 'welcome';
    }
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('secretsurprise:device', function () {
    state.useTiles = isTv();
    render();
  });
})();