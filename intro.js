(() => {
  "use strict";
  // Pengaman: cegah intro dijalankan dua kali jika script termuat ganda.
  if (window.__ABSENSI_CINEMATIC_INTRO_STARTED__) return;
  window.__ABSENSI_CINEMATIC_INTRO_STARTED__ = true;
  const DASHBOARD_URL = "https://manalumlu51-bit.github.io/Absensi-Geografi-XIIG-Tahun-2026-2027/";
  const scenes = [
    document.getElementById("solarScene"),
    document.getElementById("philosopherScene"),
    document.getElementById("welcomeScene")
  ];
  const video = document.getElementById("philosopherVideo");
  const skip = document.getElementById("skip");
  const progress = document.getElementById("progress");
  const sound = document.getElementById("soundToggle");
  const playButton = document.getElementById("playVideo");
  const enter = document.getElementById("enter");
  const SOLAR_DURATION = 14000;
  let scene = 0, solarStarted = 0, raf = 0, videoFallbackTimer = 0;

  if (!scenes.every(Boolean) || !video || !skip || !progress || !sound || !playButton || !enter) return;
  enter.href = DASHBOARD_URL;

  function showScene(index) {
    scene = index;
    scenes.forEach((element, i) => {
      element.classList.toggle("active", i === index);
      element.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    skip.hidden = index === 2;
    if (index === 0) progress.style.width = "0%";
    if (index === 1) progress.style.width = "50%";
    if (index === 2) progress.style.width = "100%";
  }

  function finishFilm() {
    clearTimeout(videoFallbackTimer);
    video.pause();
    showScene(2);
  }

  function startPhilosopherScene() {
    document.getElementById("solarScene").classList.add("leaving");
    showScene(1);
    video.currentTime = 0;
    video.muted = true;
    sound.textContent = "♫ Suara mati";
    sound.setAttribute("aria-pressed", "false");
    playButton.hidden = true;
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => { playButton.hidden = false; });
    }
    // Fallback if the browser cannot autoplay local video.
    videoFallbackTimer = setTimeout(() => {
      if (video.paused && !video.ended) playButton.hidden = false;
    }, 1200);
  }

  function updateSolar(now) {
    if (scene !== 0) return;
    const elapsed = now - solarStarted;
    progress.style.width = (Math.min(elapsed / SOLAR_DURATION, 1) * 48) + "%";
    if (elapsed >= SOLAR_DURATION) {
      cancelAnimationFrame(raf);
      startPhilosopherScene();
      return;
    }
    raf = requestAnimationFrame(updateSolar);
  }

  enter.addEventListener("click", (event) => {
    event.preventDefault();
    clearTimeout(videoFallbackTimer);
    video.pause();
    const overlay = document.getElementById("cinematicIntro");
    if (overlay) {
      overlay.classList.add("dismissed");
      window.setTimeout(() => overlay.remove(), 800);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });

  video.addEventListener("ended", finishFilm);
  video.addEventListener("error", () => { playButton.hidden = false; });
  video.addEventListener("playing", () => {
    clearTimeout(videoFallbackTimer);
    playButton.hidden = true;
  });

  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? "♫ Suara mati" : "♫ Suara hidup";
    sound.setAttribute("aria-pressed", String(!video.muted));
  });

  playButton.addEventListener("click", () => {
    video.play().then(() => { playButton.hidden = true; }).catch(() => {
      playButton.textContent = "Video tidak dapat diputar";
    });
  });

  skip.addEventListener("click", () => {
    cancelAnimationFrame(raf);
    finishFilm();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (scene === 0) cancelAnimationFrame(raf);
      if (scene === 1) video.pause();
    } else if (scene === 0) {
      solarStarted = performance.now();
      raf = requestAnimationFrame(updateSolar);
    } else if (scene === 1 && !video.ended) {
      video.play().catch(() => { playButton.hidden = false; });
    }
  });

  showScene(0);
  solarStarted = performance.now();
  raf = requestAnimationFrame(updateSolar);
})();