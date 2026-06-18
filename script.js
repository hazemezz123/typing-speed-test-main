(function () {
  var passages = {};
  var currentPassage = '';
  var lastPassageId = '';
  var currentIndex = 0;
  var typedChars = [];
  var correctCount = 0;
  var errorCount = 0;
  var totalErrors = 0;
  var difficulty = 'easy';
  var mode = 'timed';
  var timeRemaining = 60;
  var timeElapsed = 0;
  var startTime = null;
  var timerInterval = null;
  var testStarted = false;
  var testFinished = false;
  var personalBest = null;

  var wpmEl = document.getElementById('wpm');
  var accuracyEl = document.getElementById('accuracy');
  var timeEl = document.getElementById('time');
  var passageTextEl = document.getElementById('passage-text');
  var passageContainer = document.getElementById('passage-container');
  var startOverlay = document.getElementById('start-overlay');
  var startBtn = document.getElementById('start-btn');
  var restartBtn = document.getElementById('restart-btn');
  var difficultyToggle = document.getElementById('difficulty-toggle');
  var difficultyMenu = document.getElementById('difficulty-menu');
  var difficultyValue = document.getElementById('difficulty-value');
  var resultsOverlay = document.getElementById('results-overlay');
  var resultsTitle = document.getElementById('results-title');
  var resultsSubtitle = document.getElementById('results-subtitle');
  var resultsIcon = document.getElementById('results-icon');
  var resultWpm = document.getElementById('result-wpm');
  var resultAccuracy = document.getElementById('result-accuracy');
  var resultCharacters = document.getElementById('result-characters');
  var goAgainBtn = document.getElementById('go-again-btn');
  var confettiContainer = document.getElementById('confetti-container');
  var pbWpm = document.querySelector('.pb-wpm');
  var modeBtns = document.querySelectorAll('.mode-btn');

  fetch('data.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      passages = data;
      loadPersonalBest();
      updatePbDisplay();
      selectPassage();
    });

  function loadPersonalBest() {
    var stored = localStorage.getItem('typingTestPersonalBest');
    if (stored !== null) {
      personalBest = parseInt(stored, 10);
    }
  }

  function savePersonalBest(wpm) {
    personalBest = wpm;
    localStorage.setItem('typingTestPersonalBest', String(wpm));
    updatePbDisplay();
  }

  function updatePbDisplay() {
    pbWpm.textContent = personalBest !== null ? personalBest : 0;
  }

  function selectPassage() {
    var list = passages[difficulty];
    if (!list || list.length === 0) return;

    var candidates = list.filter(function (p) {
      return p.id !== lastPassageId || list.length === 1;
    });
    var idx = Math.floor(Math.random() * candidates.length);
    var chosen = candidates[idx];
    lastPassageId = chosen.id;
    currentPassage = chosen.text;

    currentIndex = 0;
    typedChars = [];
    correctCount = 0;
    errorCount = 0;
    totalErrors = 0;
    timeRemaining = 60;
    timeElapsed = 0;
    startTime = null;
    testStarted = false;
    testFinished = false;

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    renderPassage();
    updateStats();
    showStartOverlay();
    passageContainer.classList.remove('active');
  }

  function escapeHtml(ch) {
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '&') return '&amp;';
    if (ch === '"') return '&quot;';
    if (ch === "'") return '&#39;';
    if (ch === ' ') return '&nbsp;';
    return ch;
  }

  function renderPassage() {
    var html = '';
    for (var i = 0; i < currentPassage.length; i++) {
      var ch = currentPassage[i];
      var display = escapeHtml(ch);
      if (i < currentIndex) {
        var typed = typedChars[i];
        if (typed === ch) {
          html += '<span class="char correct">' + display + '</span>';
        } else {
          html += '<span class="char error">' + display + '</span>';
        }
      } else if (i === currentIndex) {
        html += '<span class="char current">' + display + '</span>';
      } else {
        html += '<span class="char">' + display + '</span>';
      }
    }
    passageTextEl.innerHTML = html;
  }

  function scrollPassage() {
    var currentEl = passageTextEl.querySelector('.char.current');
    if (!currentEl) return;
    var cRect = passageContainer.getBoundingClientRect();
    var eRect = currentEl.getBoundingClientRect();
    if (eRect.bottom > cRect.bottom - 20 || eRect.top < cRect.top + 20) {
      passageContainer.scrollTop += eRect.top - cRect.top - 40;
    }
  }

  function getElapsedSeconds() {
    if (!startTime) return 0;
    return (Date.now() - startTime) / 1000;
  }

  function calcWpm() {
    if (!startTime) return 0;
    var seconds = getElapsedSeconds();
    if (seconds < 1) return 0;
    var minutes = seconds / 60;
    if (correctCount === 0) return 0;
    return Math.round((correctCount / 5) / minutes);
  }

  function calcAccuracy() {
    var total = correctCount + totalErrors;
    if (total === 0) return 100;
    return Math.round((correctCount / total) * 100);
  }

  function updateStats() {
    wpmEl.textContent = testStarted ? calcWpm() : 0;
    accuracyEl.textContent = calcAccuracy() + '%';

    if (mode === 'timed') {
      var secs = testStarted ? timeRemaining : 60;
      timeEl.textContent = '0:' + String(secs).padStart(2, '0');
    } else {
      var elapsed = testStarted ? Math.round(getElapsedSeconds()) : 0;
      var m = Math.floor(elapsed / 60);
      var s = elapsed % 60;
      if (m > 0) {
        timeEl.textContent = m + ':' + String(s).padStart(2, '0');
      } else {
        timeEl.textContent = elapsed + 's';
      }
    }
  }

  function showStartOverlay() {
    startOverlay.classList.remove('hidden');
  }

  function hideStartOverlay() {
    startOverlay.classList.add('hidden');
    passageContainer.classList.add('active');
  }

  function startTest() {
    if (testStarted) return;
    testStarted = true;
    startTime = Date.now();
    hideStartOverlay();

    if (mode === 'timed') {
      timeRemaining = 60;
      timerInterval = setInterval(function () {
        timeRemaining--;
        updateStats();
        if (timeRemaining <= 0) {
          finishTest();
        }
      }, 1000);
    } else {
      timerInterval = setInterval(function () {
        updateStats();
      }, 200);
    }

    updateStats();
  }

  function finishTest() {
    if (testFinished) return;
    testFinished = true;

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    var seconds = getElapsedSeconds();
    var minutes = seconds / 60;
    var wpm = correctCount > 0 ? Math.round((correctCount / 5) / minutes) : 0;
    var acc = calcAccuracy();

    resultWpm.textContent = wpm;
    resultAccuracy.textContent = acc + '%';
    resultCharacters.textContent = correctCount + '/' + totalErrors;

    var isNewPb = false;
    var isFirstTest = personalBest === null;

    if (isFirstTest) {
      savePersonalBest(wpm);
      resultsTitle.textContent = 'Baseline Established!';
      resultsTitle.className = 'results-title first-test';
      resultsSubtitle.textContent = 'You\'ve set your first personal best. Keep practicing to improve!';
      resultsIcon.src = './assets/images/icon-new-pb.svg';
    } else if (wpm > personalBest) {
      isNewPb = true;
      var improvement = wpm - personalBest;
      savePersonalBest(wpm);
      resultsTitle.textContent = 'High Score Smashed!';
      resultsTitle.className = 'results-title new-pb';
      resultsSubtitle.textContent = 'Incredible! You beat your personal best by ' + improvement + ' WPM!';
      resultsIcon.src = './assets/images/icon-new-pb.svg';
    } else {
      resultsTitle.textContent = 'Test Complete!';
      resultsTitle.className = 'results-title';
      resultsSubtitle.textContent = 'Solid run. Keep pushing to beat your high score.';
      resultsIcon.src = './assets/images/icon-completed.svg';
    }

    resultsOverlay.hidden = false;

    if (isNewPb || isFirstTest) {
      showConfetti();
    }
  }

  function showConfetti() {
    confettiContainer.innerHTML = '';
    var colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3', '#A8D8EA'];
    for (var i = 0; i < 80; i++) {
      var piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.width = (Math.random() * 8 + 6) + 'px';
      piece.style.height = (Math.random() * 8 + 6) + 'px';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
      piece.style.animationDelay = (Math.random() * 1) + 's';
      confettiContainer.appendChild(piece);
    }
    setTimeout(function () {
      confettiContainer.innerHTML = '';
    }, 5000);
  }

  function handleKeyInput(e) {
    if (testFinished) {
      if (e.key === 'Escape') {
        resultsOverlay.hidden = true;
        selectPassage();
      }
      return;
    }

    if (e.isComposing || e.keyCode === 229) return;

    if (e.key === 'Backspace') {
      if (!testStarted) {
        e.preventDefault();
        return;
      }
      if (currentIndex > 0) {
        var prev = typedChars[currentIndex - 1];
        var expected = currentPassage[currentIndex - 1];
        if (prev === expected) {
          correctCount--;
        } else {
          errorCount--;
        }
        currentIndex--;
        typedChars.pop();
        renderPassage();
        scrollPassage();
        updateStats();
      }
      e.preventDefault();
      return;
    }

    if (e.key.length !== 1) return;

    if (!testStarted) {
      startTest();
    }

    if (currentIndex >= currentPassage.length) {
      e.preventDefault();
      return;
    }

    var expected = currentPassage[currentIndex];
    typedChars.push(e.key);

    if (e.key === expected) {
      correctCount++;
    } else {
      errorCount++;
      totalErrors++;
    }

    currentIndex++;
    renderPassage();
    scrollPassage();
    updateStats();

    if (currentIndex >= currentPassage.length) {
      finishTest();
    }

    e.preventDefault();
  }

  document.addEventListener('keydown', handleKeyInput);

  startBtn.addEventListener('click', function () {
    startTest();
    startBtn.blur();
  });

  passageContainer.addEventListener('click', function () {
    if (!testStarted && !testFinished) {
      startTest();
    }
    passageContainer.focus();
  });

  restartBtn.addEventListener('click', function () {
    selectPassage();
    restartBtn.blur();
  });

  goAgainBtn.addEventListener('click', function () {
    resultsOverlay.hidden = true;
    selectPassage();
    goAgainBtn.blur();
  });

  difficultyToggle.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = difficultyMenu.classList.contains('open');
    difficultyMenu.classList.toggle('open');
    difficultyToggle.classList.toggle('open');
    difficultyToggle.setAttribute('aria-expanded', String(!isOpen));
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('#difficulty-dropdown')) {
      difficultyMenu.classList.remove('open');
      difficultyToggle.classList.remove('open');
      difficultyToggle.setAttribute('aria-expanded', 'false');
    }
  });

  difficultyMenu.addEventListener('click', function (e) {
    var item = e.target.closest('.dropdown-item');
    if (!item) return;
    difficulty = item.dataset.value;
    difficultyValue.textContent = item.textContent;
    difficultyMenu.querySelectorAll('.dropdown-item').forEach(function (el) {
      el.classList.remove('active');
    });
    item.classList.add('active');
    difficultyMenu.classList.remove('open');
    difficultyToggle.classList.remove('open');
    difficultyToggle.setAttribute('aria-expanded', 'false');
    difficultyToggle.blur();
    selectPassage();
  });

  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      modeBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      mode = btn.dataset.mode;
      btn.blur();
      selectPassage();
    });
  });
})();
