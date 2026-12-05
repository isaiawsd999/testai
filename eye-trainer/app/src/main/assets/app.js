(() => {
  const duration = 314;
  const eye = document.getElementById("eye");
  const cue = document.getElementById("cue");
  const cuePath = document.getElementById("cue-path");
  const pauseGlyph = document.getElementById("pause-glyph");
  const rail = document.getElementById("session-progress");
  const ring = document.getElementById("ring-progress");
  const clock = document.getElementById("clock");
  const panelProgress = document.getElementById("panel-progress");
  const pauseButton = document.getElementById("pause-button");
  const panelToggle = document.getElementById("panel-toggle");
  const panel = document.getElementById("control-panel");
  const panelPause = document.getElementById("panel-pause");
  const restartButton = document.getElementById("restart-button");
  const modes = Array.from(document.querySelectorAll(".tool"));
  const circumference = 116.24;

  let startedAt = performance.now();
  let pausedAt = null;
  let pausedTotal = 0;
  let selectedMode = "track";
  let panelOpen = false;
  let lastMotionTick = -1;

  const arrows = {
    up: "M32 49V15M16 31l16-16 16 16",
    down: "M32 15v34M16 33l16 16 16-16",
    left: "M49 32H15M31 16 15 32l16 16",
    right: "M15 32h34M33 16l16 16-16 16",
    downLeft: "M47 17 17 47M17 27v20h20",
    upRight: "M17 47 47 17M27 17h20v20",
    circle: "M47 26a16 16 0 1 0 2 12M43 15l7 11-12 2"
  };

  function elapsedSeconds(now) {
    const end = pausedAt === null ? now : pausedAt;
    return Math.max(0, Math.min(duration, (end - startedAt - pausedTotal) / 1000));
  }

  function setEye(x, y, scale) {
    eye.style.left = x + "%";
    eye.style.top = y + "%";
    eye.style.width = "clamp(" + Math.round(82 * scale) + "px, " + Math.round(29 * scale) + "vw, " + Math.round(108 * scale) + "px)";
  }

  function setCue(direction, x, y) {
    cuePath.setAttribute("d", arrows[direction] || arrows.up);
    cue.classList.toggle("circular", direction === "circle");
    cue.classList.add("visible");
    cue.style.left = x + "%";
    cue.style.top = y + "%";
  }

  function clearCue() {
    cue.classList.remove("visible", "circular");
  }

  function applyMode(seconds) {
    if (selectedMode === "orbit") {
      const angle = seconds * 0.7;
      setEye(50 + Math.cos(angle) * 20, 50 + Math.sin(angle) * 25, 0.92);
      setCue("circle", 50, 60);
      return;
    }
    if (selectedMode === "focus") {
      clearCue();
      const scale = 0.78 + (Math.sin(seconds * 1.15) + 1) * 0.17;
      setEye(50, 51, scale);
      return;
    }

    const phase = seconds < 120 ? 0 : seconds < 185 ? 1 : seconds < 250 ? 2 : 3;
    if (phase === 0) {
      setEye(50, 51, 1);
      clearCue();
    } else if (phase === 1) {
      const step = Math.floor((seconds - 120) / 16) % 4;
      const sequence = [
        { direction: "up", eyeX: 50, eyeY: 14, cueX: 50, cueY: 59 },
        { direction: "left", eyeX: 17, eyeY: 49, cueX: 50, cueY: 59 },
        { direction: "down", eyeX: 50, eyeY: 83, cueX: 50, cueY: 45 },
        { direction: "right", eyeX: 83, eyeY: 49, cueX: 50, cueY: 59 }
      ];
      const move = sequence[step];
      setEye(move.eyeX, move.eyeY, 0.9);
      setCue(move.direction, move.cueX, move.cueY);
    } else if (phase === 2) {
      const angle = (seconds - 185) * 0.42;
      setEye(68 + Math.cos(angle) * 5, 43 + Math.sin(angle) * 8, 0.92);
      setCue("circle", 50, 59);
    } else {
      const step = Math.floor((seconds - 250) / 16) % 4;
      const sequence = [
        { direction: "downLeft", eyeX: 64, eyeY: 35 },
        { direction: "upRight", eyeX: 35, eyeY: 65 },
        { direction: "down", eyeX: 50, eyeY: 35 },
        { direction: "left", eyeX: 67, eyeY: 57 }
      ];
      const move = sequence[step];
      setEye(move.eyeX, move.eyeY, 0.9);
      setCue(move.direction, 50, 59);
    }
  }

  function update(now) {
    const seconds = elapsedSeconds(now);
    const fraction = seconds / duration;
    const remaining = Math.max(0, Math.ceil(duration - seconds));
    const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
    const ss = String(remaining % 60).padStart(2, "0");

    rail.style.height = (fraction * 100).toFixed(2) + "%";
    panelProgress.style.width = (fraction * 100).toFixed(2) + "%";
    ring.style.strokeDashoffset = String(circumference * (1 - (seconds % 24) / 24));
    clock.textContent = mm + ":" + ss;

    const motionTick = Math.floor(seconds * 2);
    if (motionTick !== lastMotionTick) {
      lastMotionTick = motionTick;
      applyMode(seconds);
    }

    if (seconds >= duration && pausedAt === null) {
      pausedAt = now;
      pauseButton.classList.add("paused");
      pauseButton.setAttribute("aria-pressed", "true");
      pauseButton.setAttribute("aria-label", "Продолжить тренировку");
      panelPause.textContent = "Продолжить";
      pauseGlyph.setAttribute("d", "M20 16L31 24L20 32Z");
    }
    requestAnimationFrame(update);
  }

  function togglePause() {
    if (pausedAt === null) {
      pausedAt = performance.now();
      pauseButton.classList.add("paused");
      pauseButton.setAttribute("aria-pressed", "true");
      pauseButton.setAttribute("aria-label", "Продолжить тренировку");
      panelPause.textContent = "Продолжить";
      pauseGlyph.setAttribute("d", "M20 16L31 24L20 32Z");
    } else {
      pausedTotal += performance.now() - pausedAt;
      pausedAt = null;
      pauseButton.classList.remove("paused");
      pauseButton.setAttribute("aria-pressed", "false");
      pauseButton.setAttribute("aria-label", "Приостановить тренировку");
      panelPause.textContent = "Пауза";
      pauseGlyph.setAttribute("d", "M20 17v14M28 17v14");
    }
  }

  pauseButton.addEventListener("click", togglePause);
  panelPause.addEventListener("click", togglePause);

  panelToggle.addEventListener("click", () => {
    panelOpen = !panelOpen;
    panel.classList.toggle("open", panelOpen);
    panel.setAttribute("aria-hidden", String(!panelOpen));
    panelToggle.setAttribute("aria-expanded", String(panelOpen));
    panelToggle.setAttribute("aria-label", panelOpen ? "Скрыть настройки" : "Показать настройки");
  });

  restartButton.addEventListener("click", () => {
    startedAt = performance.now();
    pausedAt = null;
    pausedTotal = 0;
    lastMotionTick = -1;
    pauseButton.classList.remove("paused");
    pauseButton.setAttribute("aria-pressed", "false");
    pauseButton.setAttribute("aria-label", "Приостановить тренировку");
    panelPause.textContent = "Пауза";
    pauseGlyph.setAttribute("d", "M20 17v14M28 17v14");
  });

  modes.forEach((button) => {
    button.addEventListener("click", () => {
      selectedMode = button.dataset.mode;
      modes.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      applyMode(elapsedSeconds(performance.now()));
    });
  });

  window.eyeTrainerBack = () => {
    if (panelOpen) {
      panelOpen = false;
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
      panelToggle.setAttribute("aria-expanded", "false");
      return true;
    }
    return false;
  };

  requestAnimationFrame(update);
})();
