(function () {
  'use strict';

  var STORAGE_KEY = 'secret-surprise-vanilla-v3';
  var LOCKOUT_MS = 10000;
  var PASSWORD = 'MICKEY';

  var STEPS = ['welcome', 'password', 'q1', 'q2', 'q3', 'wait', 'video'];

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
  };

  var mainEl = document.getElementById('main');
  var videoLayer = document.getElementById('video-layer');
  var videoFrame = document.getElementById('video-frame');
  var revealVideo = document.getElementById('reveal-video');
  var btnPlayVideo = document.getElementById('btn-play-video');
  var btnReplayVideo = document.getElementById('btn-replay-video');

  var videoPlayGeneration = 0;

  function showBootError(msg) {
    var toast = document.getElementById('error-toast');
    if (toast) {
      toast.textContent = 'Error: ' + msg;
      toast.hidden = false;
    }
  }

  function isPlayAbortError(err) {
    if (!err) return false;
    if (err.name === 'AbortError') return true;
    var text = String(err.message || err);
    return text.indexOf('interrupted') !== -1 || text.indexOf('AbortError') !== -1;
  }

  function setVideoControlsVisible(show) {
    if (!videoLayer) return;
    if (show) {
      videoLayer.classList.add('show-video-controls');
    } else {
      videoLayer.classList.remove('show-video-controls');
    }
  }

  function onVideoPlaying() {
    btnPlayVideo.setAttribute('hidden', 'hidden');
    btnReplayVideo.setAttribute('hidden', 'hidden');
    videoLayer.classList.add('is-playing');
    setVideoControlsVisible(false);
  }

  function onVideoIdleControls() {
    videoLayer.classList.remove('is-playing');
    setVideoControlsVisible(true);
  }

  function invokeVideoPlay(generation) {
    var playPromise;
    try {
      playPromise = revealVideo.play();
    } catch (err) {
      if (!isPlayAbortError(err)) {
        showBootError('Video play failed: ' + (err.message || String(err)));
      }
      return;
    }

    function handleRejected(err) {
      if (generation !== videoPlayGeneration) return;
      if (isPlayAbortError(err)) return;
      showBootError('Video play failed: ' + (err.message || String(err)));
    }

    if (playPromise && playPromise.then) {
      playPromise
        .then(function () {
          if (generation !== videoPlayGeneration) return;
          onVideoPlaying();
        })
        .catch(handleRejected);
    } else {
      onVideoPlaying();
    }
  }

  function startRevealPlayback(restart) {
    var generation = ++videoPlayGeneration;

    if (restart) {
      function afterSeek() {
        if (generation !== videoPlayGeneration) return;
        invokeVideoPlay(generation);
      }
      function onSeeked() {
        revealVideo.removeEventListener('seeked', onSeeked);
        afterSeek();
      }
      revealVideo.addEventListener('seeked', onSeeked);
      try {
        revealVideo.currentTime = 0;
      } catch (e) {
        revealVideo.removeEventListener('seeked', onSeeked);
        afterSeek();
        return;
      }
      if (revealVideo.currentTime === 0 && !revealVideo.seeking) {
        revealVideo.removeEventListener('seeked', onSeeked);
        afterSeek();
      }
      return;
    }

    invokeVideoPlay(generation);
  }

  function isTv() {
    return document.documentElement.getAttribute('data-device') === 'tv';
  }

  function loadStep() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && STEPS.indexOf(saved) !== -1) {
        state.step = saved;
      }
    } catch (e) {}
  }

  function saveStep() {
    try {
      localStorage.setItem(STORAGE_KEY, state.step);
    } catch (e) {}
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
    saveStep();
    if (step === 'video') {
      document.getElementById('app').setAttribute('hidden', 'hidden');
      videoLayer.removeAttribute('hidden');
      videoPlayGeneration += 1;
      onVideoIdleControls();
      btnPlayVideo.removeAttribute('hidden');
      btnReplayVideo.setAttribute('hidden', 'hidden');
      try {
        revealVideo.pause();
      } catch (e) {}
      return;
    }
    document.getElementById('app').removeAttribute('hidden');
    videoLayer.setAttribute('hidden', 'hidden');
    render();
  }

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
      btnPlayVideo.focus();
    };
  }

  function render() {
    state.useTiles = isTv();
    if (state.step === 'welcome') renderWelcome();
    else if (state.step === 'password') renderPassword();
    else if (state.step === 'q1') renderQuestion(0);
    else if (state.step === 'q2') renderQuestion(1);
    else if (state.step === 'q3') renderQuestion(2);
    else if (state.step === 'wait') renderWait();
    else if (state.step === 'video') go('video');
  }

  btnPlayVideo.onclick = function () {
    startRevealPlayback(false);
  };
  btnReplayVideo.onclick = function () {
    onVideoIdleControls();
    btnReplayVideo.setAttribute('hidden', 'hidden');
    startRevealPlayback(true);
  };
  revealVideo.onended = function () {
    onVideoIdleControls();
    btnPlayVideo.setAttribute('hidden', 'hidden');
    btnReplayVideo.removeAttribute('hidden');
    btnReplayVideo.focus();
  };

  function onVideoSurfaceActivate() {
    if (!videoLayer || videoLayer.hasAttribute('hidden')) return;
    if (revealVideo.ended) {
      onVideoIdleControls();
      btnPlayVideo.setAttribute('hidden', 'hidden');
      btnReplayVideo.removeAttribute('hidden');
      btnReplayVideo.focus();
      return;
    }
    if (videoLayer.classList.contains('is-playing') && !revealVideo.paused) {
      setVideoControlsVisible(!videoLayer.classList.contains('show-video-controls'));
    }
  }

  if (videoFrame) {
    videoFrame.addEventListener('click', onVideoSurfaceActivate);
  }
  revealVideo.addEventListener('click', onVideoSurfaceActivate);

  document.addEventListener('keydown', function (ev) {
    if (
      (ev.key === 'Enter' || ev.keyCode === 13) &&
      document.activeElement &&
      document.activeElement.tagName === 'BUTTON'
    ) {
      document.activeElement.click();
    }
  });

  function init() {
    if (!mainEl) {
      showBootError('App shell missing');
      return;
    }
    loadStep();
    render();
    if (state.step === 'video') {
      document.getElementById('app').setAttribute('hidden', 'hidden');
      videoLayer.removeAttribute('hidden');
      onVideoIdleControls();
      btnPlayVideo.removeAttribute('hidden');
      btnReplayVideo.setAttribute('hidden', 'hidden');
      if (revealVideo.ended) {
        btnPlayVideo.setAttribute('hidden', 'hidden');
        btnReplayVideo.removeAttribute('hidden');
      }
    }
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