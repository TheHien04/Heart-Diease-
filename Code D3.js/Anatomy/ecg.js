(() => {
  const slider = document.getElementById("ecg-scrub");
  const cursor = document.getElementById("ecg-cursor");
  const playButton = document.getElementById("ecg-play");
  const phaseLabel = document.getElementById("ecg-phase-label");
  const phaseTitle = document.getElementById("ecg-phase-title");
  const phaseDescription = document.getElementById("ecg-phase-description");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const xStart = 42;
  const xEnd = 738;
  let animationFrame = null;
  let previousPhase = null;

  const phases = [
    { id: "baseline", label: "BETWEEN WAVES", title: "A quiet interval", description: "The cursor is between the named waveform segments in this synthetic example; real ECG interpretation uses more than these labels." },
    { id: "p", label: "P WAVE", title: "Atrial activation", description: "The P wave represents electrical activation of the atria in this simplified teaching trace." },
    { id: "qrs", label: "QRS COMPLEX", title: "Ventricular activation", description: "The QRS complex represents electrical activation of the ventricles; atrial recovery occurs at about the same time and is not shown separately here." },
    { id: "t", label: "T WAVE", title: "Ventricular recovery", description: "The T wave represents ventricular electrical recovery in this simplified teaching trace." }
  ];

  function getPhase(value) {
    const progress = value / 1000;
    if (progress >= 0.09 && progress <= 0.23) return phases[1];
    if (progress >= 0.34 && progress <= 0.45) return phases[2];
    if (progress >= 0.55 && progress <= 0.75) return phases[3];
    return phases[0];
  }

  function update() {
    const value = Number(slider.value);
    const x = xStart + (value / 1000) * (xEnd - xStart);
    cursor.setAttribute("x1", String(x));
    cursor.setAttribute("x2", String(x));

    const phase = getPhase(value);
    if (phase.id !== previousPhase) {
      phaseLabel.textContent = phase.label;
      phaseTitle.textContent = phase.title;
      phaseDescription.textContent = phase.description;
      previousPhase = phase.id;
    }
  }

  function stop() {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    playButton.setAttribute("aria-pressed", "false");
    playButton.textContent = reducedMotion.matches ? "Next phase" : "Play trace";
  }

  function play() {
    if (reducedMotion.matches) {
      const value = Number(slider.value);
      const stops = [150, 390, 650, 1000];
      slider.value = String(stops.find((stop) => stop > value) ?? stops[0]);
      update();
      return;
    }
    if (animationFrame !== null) {
      stop();
      return;
    }
    if (Number(slider.value) >= 1000) slider.value = "0";
    playButton.setAttribute("aria-pressed", "true");
    playButton.textContent = "Pause trace";
    let lastTime = 0;
    const tick = (time) => {
      if (lastTime === 0) lastTime = time;
      const elapsed = time - lastTime;
      lastTime = time;
      slider.value = String(Math.min(1000, Number(slider.value) + elapsed * 0.19));
      update();
      if (Number(slider.value) >= 1000) stop();
      else animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
  }

  slider.addEventListener("input", () => {
    stop();
    update();
  });
  playButton.addEventListener("click", play);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  reducedMotion.addEventListener("change", stop);
  stop();
  update();
})();
