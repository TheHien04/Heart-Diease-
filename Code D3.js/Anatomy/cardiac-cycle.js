(() => {
  const errorNote = document.getElementById("cycle-error");
  if (!window.d3) {
    errorNote.hidden = false;
    return;
  }

  const phases = [
    {
      id: "atrial",
      index: 1,
      title: "Atrial systole",
      time: 0.17,
      description: "Atrial contraction completes ventricular filling. The mitral valve is open and the aortic valve is closed; the P wave precedes this mechanical event."
    },
    {
      id: "contraction",
      index: 2,
      title: "Isovolumetric contraction",
      time: 0.255,
      description: "After ventricular activation, pressure rises while both valves are closed. Ventricular volume stays approximately constant until ventricular pressure exceeds aortic pressure."
    },
    {
      id: "ejection",
      index: 3,
      title: "Ejection",
      time: 0.46,
      description: "The aortic valve opens and blood leaves the left ventricle. The mitral valve remains closed; ventricular volume falls during this phase."
    },
    {
      id: "relaxation",
      index: 4,
      title: "Isovolumetric relaxation",
      time: 0.67,
      description: "After the aortic valve closes, both valves are closed while ventricular pressure falls at nearly constant volume. The mitral valve opens when atrial pressure becomes higher."
    },
    {
      id: "filling",
      index: 5,
      title: "Ventricular filling",
      time: 0.86,
      description: "As ventricular pressure falls below atrial pressure, the mitral valve opens and the ventricle fills. The aortic valve remains closed."
    }
  ];

  const phaseBands = [
    { start: 0, end: 0.12, id: "filling" },
    { start: 0.12, end: 0.22, id: "atrial" },
    { start: 0.22, end: 0.30, id: "contraction" },
    { start: 0.30, end: 0.62, id: "ejection" },
    { start: 0.62, end: 0.72, id: "relaxation" },
    { start: 0.72, end: 1, id: "filling" }
  ];

  const traces = {
    aorta: [[0, 0.58], [0.12, 0.56], [0.22, 0.54], [0.30, 0.60], [0.38, 0.76], [0.48, 0.89], [0.56, 0.84], [0.62, 0.70], [0.635, 0.76], [0.66, 0.64], [0.72, 0.58], [0.86, 0.55], [1, 0.58]],
    ventricle: [[0, 0.12], [0.12, 0.13], [0.17, 0.20], [0.22, 0.24], [0.24, 0.30], [0.27, 0.64], [0.30, 0.78], [0.38, 0.90], [0.47, 0.96], [0.54, 0.90], [0.62, 0.70], [0.65, 0.52], [0.68, 0.25], [0.72, 0.14], [0.86, 0.11], [1, 0.12]],
    atrium: [[0, 0.13], [0.10, 0.14], [0.14, 0.22], [0.17, 0.38], [0.20, 0.22], [0.22, 0.14], [0.26, 0.12], [0.40, 0.15], [0.52, 0.23], [0.62, 0.35], [0.68, 0.40], [0.72, 0.13], [0.86, 0.12], [1, 0.13]],
    ecg: [[0, 0], [0.11, 0], [0.125, 0.10], [0.145, 0.28], [0.165, 0.34], [0.185, 0.17], [0.20, 0], [0.215, 0], [0.228, -0.16], [0.24, 0.92], [0.253, -0.45], [0.267, 0], [0.43, 0], [0.48, 0.03], [0.51, 0.24], [0.55, 0.32], [0.59, 0.20], [0.62, 0], [1, 0]],
    volume: [[0, 0.43], [0.08, 0.47], [0.12, 0.50], [0.15, 0.61], [0.18, 0.72], [0.22, 0.78], [0.30, 0.78], [0.36, 0.73], [0.44, 0.62], [0.52, 0.43], [0.59, 0.28], [0.62, 0.22], [0.72, 0.22], [0.78, 0.25], [0.87, 0.34], [0.94, 0.41], [1, 0.43]]
  };

  const phonocardiogram = Array.from({ length: 1001 }, (_, index) => {
    const time = index / 1000;
    const burst = (center, amplitude, spread, frequency) => {
      const distance = (time - center) / spread;
      return amplitude * Math.exp(-0.5 * distance * distance) * Math.sin(2 * Math.PI * frequency * (time - center));
    };
    return [time, burst(0.22, 0.82, 0.012, 72) + burst(0.62, 0.66, 0.014, 64)];
  });

  const scrub = document.getElementById("cycle-scrub");
  const scrubOutput = document.getElementById("cycle-scrub-output");
  const playButton = document.getElementById("cycle-play");
  const shareButton = document.getElementById("cycle-share");
  const shareStatus = document.getElementById("cycle-share-status");
  const resetButton = document.getElementById("cycle-reset");
  const stageTitle = document.getElementById("cycle-stage-title");
  const stageDescription = document.getElementById("cycle-stage-description");
  const stageKicker = document.getElementById("cycle-stage-kicker");
  const mitralState = document.getElementById("mitral-state");
  const aorticState = document.getElementById("aortic-state");
  const heartSoundNote = document.getElementById("heart-sound-note");
  const phaseButtons = [...document.querySelectorAll("[data-phase]")];

  const chartRefs = [];
  let currentTime = 0;
  let currentPhase = null;
  let animationFrame = null;
  let previousFrame = null;
  let playbackStart = 0;
  let playbackElapsed = 0;

  function phaseAt(time) {
    if (time < 0.12 || time >= 0.72) return phases[4];
    if (time < 0.22) return phases[0];
    if (time < 0.30) return phases[1];
    if (time < 0.62) return phases[2];
    return phases[3];
  }

  function linkedTimeFromAddress() {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const linkedPhase = phases.find((phase) => phase.id === params.get("phase"));
    const linkedTime = Number(params.get("t"));
    if (!linkedPhase || !Number.isFinite(linkedTime) || linkedTime < 0 || linkedTime > 1) return 0;
    return phaseAt(linkedTime).id === linkedPhase.id ? linkedTime : linkedPhase.time;
  }

  function addressForCurrentView() {
    const url = new URL(window.location.href);
    url.hash = new URLSearchParams({ phase: currentPhase.id, t: currentTime.toFixed(3) }).toString();
    return url;
  }

  function valueAt(series, time) {
    const upper = d3.bisector((point) => point[0]).right(series, time);
    if (upper <= 0) return series[0][1];
    if (upper >= series.length) return series[series.length - 1][1];
    const leftPoint = series[upper - 1];
    const rightPoint = series[upper];
    const ratio = (time - leftPoint[0]) / (rightPoint[0] - leftPoint[0]);
    return leftPoint[1] + (rightPoint[1] - leftPoint[1]) * ratio;
  }

  function setupTimeChart(selector, height, yDomain, yTicks, yFormatter) {
    const width = 900;
    const margin = { top: 18, right: 22, bottom: 27, left: 48 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const svg = d3.select(selector).attr("viewBox", `0 0 ${width} ${height}`);
    const x = d3.scaleLinear().domain([0, 1]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain(yDomain).range([height - margin.bottom, margin.top]);
    const root = svg.append("g");

    root.append("g")
      .attr("class", "phase-bands")
      .selectAll("rect")
      .data(phaseBands)
      .join("rect")
      .attr("class", "phase-band")
      .attr("data-phase-band", (band) => band.id)
      .attr("x", (band) => x(band.start))
      .attr("y", margin.top)
      .attr("width", (band) => Math.max(0, x(band.end) - x(band.start)))
      .attr("height", plotHeight);

    root.append("g")
      .attr("class", "chart-grid")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickValues(yTicks).tickSize(-plotWidth).tickFormat(() => ""));

    root.append("g")
      .attr("class", "chart-axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickValues(yTicks).tickFormat(yFormatter).tickSize(0).tickPadding(7));

    root.append("g")
      .attr("class", "chart-axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickValues([0, 0.25, 0.5, 0.75, 1]).tickFormat((value) => `${Math.round(value * 100)}%`).tickSize(0).tickPadding(6));

    root.append("line")
      .attr("class", "cycle-cursor")
      .attr("y1", margin.top)
      .attr("y2", height - margin.bottom);

    root.append("text")
      .attr("class", "chart-y-label")
      .attr("transform", `translate(13,${margin.top + plotHeight / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .text("Relative scale");

    return { root, x, y, margin, width, height, plotWidth, plotHeight };
  }

  function drawPressureChart() {
    const ref = setupTimeChart("#pressure-chart", 228, [0, 1], [0, 0.5, 1], (value) => value === 0 ? "Low" : value === 1 ? "High" : "Mid");
    chartRefs.push(ref);
    const line = d3.line().x((point) => ref.x(point[0])).y((point) => ref.y(point[1])).curve(d3.curveCatmullRom.alpha(0.45));
    [
      { id: "aorta", data: traces.aorta, className: "pressure-aorta" },
      { id: "ventricle", data: traces.ventricle, className: "pressure-ventricle" },
      { id: "atrium", data: traces.atrium, className: "pressure-atrium" }
    ].forEach((series) => {
      ref.root.append("path").datum(series.data).attr("class", `pressure-path ${series.className}`).attr("d", line);
      ref.root.append("circle").attr("class", `cycle-cursor-dot cursor-${series.id}`).attr("r", 4.4);
    });

    [
      { t: 0.145, label: "P" },
      { t: 0.24, label: "QRS" },
      { t: 0.55, label: "T" },
      { t: 0.22, label: "S1", y: ref.margin.top + 21 },
      { t: 0.62, label: "S2", y: ref.margin.top + 21 }
    ].forEach((event) => {
      ref.root.append("line").attr("class", "event-marker").attr("x1", ref.x(event.t)).attr("x2", ref.x(event.t)).attr("y1", ref.margin.top + 17).attr("y2", ref.height - ref.margin.bottom);
      ref.root.append("text").attr("class", "event-label").attr("x", ref.x(event.t) + 3).attr("y", event.y || ref.margin.top + 9).text(event.label);
    });
  }

  function drawEcgChart() {
    const ref = setupTimeChart("#cycle-ecg-chart", 132, [-0.5, 1], [-0.5, 0, 1], (value) => value === 1 ? "+" : value === 0 ? "0" : "−");
    chartRefs.push(ref);
    const line = d3.line().x((point) => ref.x(point[0])).y((point) => ref.y(point[1])).curve(d3.curveCatmullRom.alpha(0.5));
    ref.root.append("path").datum(traces.ecg).attr("class", "ecg-path").attr("d", line);
    ref.root.append("circle").attr("class", "cycle-cursor-dot cursor-ecg").attr("r", 4.4);
    [
      { t: 0.15, label: "P" },
      { t: 0.24, label: "QRS" },
      { t: 0.55, label: "T" }
    ].forEach((event) => {
      const y = event.label === "QRS" ? ref.y(0.84) : ref.y(0.42);
      ref.root.append("text").attr("class", "event-label").attr("x", ref.x(event.t)).attr("y", y).attr("text-anchor", "middle").text(event.label);
    });
  }

  function drawVolumeChart() {
    const ref = setupTimeChart("#volume-chart", 150, [0, 1], [0.2, 0.5, 0.8], (value) => value === 0.2 ? "Low" : value === 0.8 ? "High" : "Mid");
    chartRefs.push(ref);
    const line = d3.line().x((point) => ref.x(point[0])).y((point) => ref.y(point[1])).curve(d3.curveCatmullRom.alpha(0.45));
    ref.root.append("path").datum(traces.volume).attr("class", "volume-path").attr("d", line);
    ref.root.append("circle").attr("class", "cycle-cursor-dot cursor-volume").attr("r", 4.4);
  }

  function drawPhonocardiogram() {
    const ref = setupTimeChart("#phonocardiogram-chart", 150, [-1, 1], [-1, 0, 1], (value) => value === 1 ? "+1" : value === -1 ? "−1" : "0");
    chartRefs.push(ref);
    const line = d3.line().x((point) => ref.x(point[0])).y((point) => ref.y(point[1])).curve(d3.curveBasis);
    ref.root.append("path").datum(phonocardiogram).attr("class", "phonocardiogram-path").attr("d", line);
    ref.root.append("circle").attr("class", "cycle-cursor-dot cursor-heart-sound").attr("r", 4.4);
    [
      { time: 0.22, label: "S1" },
      { time: 0.62, label: "S2" }
    ].forEach((event) => {
      ref.root.append("line").attr("class", "sound-event-marker").attr("x1", ref.x(event.time)).attr("x2", ref.x(event.time)).attr("y1", ref.margin.top + 8).attr("y2", ref.height - ref.margin.bottom);
      ref.root.append("text").attr("class", "sound-event-label").attr("x", ref.x(event.time) + 5).attr("y", ref.margin.top + 12).text(event.label);
    });
  }

  function drawPressureVolumeLoop() {
    const width = 430;
    const height = 390;
    const margin = { top: 28, right: 22, bottom: 52, left: 56 };
    const svg = d3.select("#pv-chart").attr("viewBox", `0 0 ${width} ${height}`);
    const x = d3.scaleLinear().domain([0, 1]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain([0, 1]).range([height - margin.bottom, margin.top]);
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const root = svg.append("g");

    root.append("g").attr("class", "pv-grid").attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickValues([0, 0.25, 0.5, 0.75, 1]).tickSize(-plotWidth).tickFormat(() => ""));
    root.append("g").attr("class", "pv-axis").attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickValues([0, 0.5, 1]).tickFormat((value) => value === 0 ? "Low" : value === 1 ? "High" : "Mid").tickSize(0).tickPadding(7));
    root.append("g").attr("class", "pv-axis").attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickValues([0, 0.5, 1]).tickFormat((value) => value === 0 ? "Low" : value === 1 ? "High" : "Mid").tickSize(0).tickPadding(7));
    root.append("text").attr("class", "pv-axis-label").attr("x", margin.left + plotWidth / 2).attr("y", height - 9).attr("text-anchor", "middle").text("Relative LV volume");
    root.append("text").attr("class", "pv-axis-label").attr("transform", `translate(14,${margin.top + plotHeight / 2}) rotate(-90)`).attr("text-anchor", "middle").text("Relative LV pressure");

    const loopData = traces.volume.map(([time, volume]) => [volume, valueAt(traces.ventricle, time)]);
    const loopLine = d3.line().x((point) => x(point[0])).y((point) => y(point[1])).curve(d3.curveCatmullRomClosed.alpha(0.35));
    root.append("path").datum(loopData).attr("class", "pv-loop-area").attr("d", loopLine);
    root.append("path").datum(loopData).attr("class", "pv-loop-path").attr("d", loopLine);

    [
      { x: 0.61, y: 0.13, label: "Filling" },
      { x: 0.83, y: 0.54, label: "Pressure rise" },
      { x: 0.46, y: 0.91, label: "Ejection" },
      { x: 0.24, y: 0.44, label: "Relaxation" }
    ].forEach((label) => root.append("text").attr("class", "pv-stage-label").attr("x", x(label.x)).attr("y", y(label.y)).attr("text-anchor", "middle").text(label.label));

    root.append("circle").attr("class", "pv-point-halo").attr("r", 11);
    root.append("circle").attr("class", "pv-current-point").attr("r", 5.5);
    return { root, x, y };
  }

  drawPressureChart();
  drawEcgChart();
  drawVolumeChart();
  drawPhonocardiogram();
  const pvRef = drawPressureVolumeLoop();

  function setValveState(element, isOpen) {
    element.textContent = isOpen ? "Open" : "Closed";
    element.classList.toggle("valve-open", isOpen);
    element.classList.toggle("valve-closed", !isOpen);
  }

  function stopPlayback() {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    previousFrame = null;
    playbackElapsed = 0;
    playButton.setAttribute("aria-pressed", "false");
    playButton.innerHTML = '<span class="control-symbol" aria-hidden="true">▶</span><span>Play one cycle</span>';
  }

  function updateTime(nextTime) {
    currentTime = Math.max(0, Math.min(1, nextTime));
    const nextPhase = phaseAt(currentTime);
    const changedPhase = !currentPhase || currentPhase.id !== nextPhase.id;
    currentPhase = nextPhase;
    const timeLabel = `${Math.round(currentTime * 100)}%`;
    scrub.value = String(Math.round(currentTime * 1000));
    scrubOutput.value = timeLabel;
    scrubOutput.textContent = timeLabel;
    scrub.setAttribute("aria-valuetext", `${timeLabel} through the normalized schematic cardiac cycle; ${nextPhase.title}`);

    chartRefs.forEach((ref) => {
      ref.root.selectAll(".cycle-cursor").attr("x1", ref.x(currentTime)).attr("x2", ref.x(currentTime));
      ref.root.selectAll(".phase-band").classed("is-active", (band) => band.id === nextPhase.id);
    });

    const pressurePositions = [
      { id: "aorta", value: valueAt(traces.aorta, currentTime) },
      { id: "ventricle", value: valueAt(traces.ventricle, currentTime) },
      { id: "atrium", value: valueAt(traces.atrium, currentTime) }
    ];
    const pressureRef = chartRefs[0];
    pressurePositions.forEach((point) => {
      pressureRef.root.select(`.cursor-${point.id}`).attr("cx", pressureRef.x(currentTime)).attr("cy", pressureRef.y(point.value));
    });
    const ecgRef = chartRefs[1];
    ecgRef.root.select(".cursor-ecg").attr("cx", ecgRef.x(currentTime)).attr("cy", ecgRef.y(valueAt(traces.ecg, currentTime)));
    const volumeRef = chartRefs[2];
    volumeRef.root.select(".cursor-volume").attr("cx", volumeRef.x(currentTime)).attr("cy", volumeRef.y(valueAt(traces.volume, currentTime)));
    const soundRef = chartRefs[3];
    soundRef.root.select(".cursor-heart-sound").attr("cx", soundRef.x(currentTime)).attr("cy", soundRef.y(valueAt(phonocardiogram, currentTime)));

    const currentVolume = valueAt(traces.volume, currentTime);
    const currentPressure = valueAt(traces.ventricle, currentTime);
    pvRef.root.select(".pv-point-halo").attr("cx", pvRef.x(currentVolume)).attr("cy", pvRef.y(currentPressure));
    pvRef.root.select(".pv-current-point").attr("cx", pvRef.x(currentVolume)).attr("cy", pvRef.y(currentPressure));

    if (changedPhase) {
      stageKicker.textContent = `PHASE ${String(nextPhase.index).padStart(2, "0")} / 05`;
      stageTitle.textContent = nextPhase.title;
      stageDescription.textContent = nextPhase.description;
      phaseButtons.forEach((button) => {
        const active = button.dataset.phase === nextPhase.id;
        button.classList.toggle("is-current", active);
        button.setAttribute("aria-pressed", String(active));
      });
    }

    const mitralOpen = nextPhase.id === "atrial" || nextPhase.id === "filling";
    const aorticOpen = nextPhase.id === "ejection";
    setValveState(mitralState, mitralOpen);
    setValveState(aorticState, aorticOpen);
    if (Math.abs(currentTime - 0.22) <= 0.018) heartSoundNote.textContent = "S1 marker · atrioventricular valves (mitral + tricuspid) close near the start of ventricular systole";
    else if (Math.abs(currentTime - 0.62) <= 0.018) heartSoundNote.textContent = "S2 marker · semilunar valves (aortic + pulmonic) close near the end of systole";
    else if (nextPhase.id === "contraction") heartSoundNote.textContent = "S1 is near the start of ventricular systole, as the atrioventricular valves close";
    else if (nextPhase.id === "relaxation") heartSoundNote.textContent = "S2 is near semilunar valve closure at the end of systole";
    else if (nextPhase.id === "ejection") heartSoundNote.textContent = "The aortic valve is open during ventricular ejection";
    else heartSoundNote.textContent = "No S1/S2 event marker at this selected point · schematic only";
  }

  function choosePhase(phaseId) {
    const chosen = phases.find((phase) => phase.id === phaseId);
    if (!chosen) return;
    stopPlayback();
    updateTime(chosen.time);
  }

  function animateFrame(now) {
    if (previousFrame === null) previousFrame = now;
    const elapsed = now - previousFrame;
    previousFrame = now;
    playbackElapsed += elapsed;
    if (playbackElapsed >= 9000) {
      updateTime(playbackStart);
      stopPlayback();
      return;
    }
    updateTime((playbackStart + playbackElapsed / 9000) % 1);
    animationFrame = requestAnimationFrame(animateFrame);
  }

  phaseButtons.forEach((button) => button.addEventListener("click", () => choosePhase(button.dataset.phase)));
  scrub.addEventListener("input", () => {
    stopPlayback();
    updateTime(Number(scrub.value) / 1000);
  });
  scrub.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.stopPropagation();
    }
  });
  playButton.addEventListener("click", () => {
    if (animationFrame !== null) {
      stopPlayback();
      return;
    }
    playbackStart = currentTime >= 1 ? 0 : currentTime;
    playbackElapsed = 0;
    playButton.setAttribute("aria-pressed", "true");
    playButton.innerHTML = '<span class="control-symbol" aria-hidden="true">Ⅱ</span><span>Pause cycle</span>';
    previousFrame = null;
    animationFrame = requestAnimationFrame(animateFrame);
  });
  shareButton.addEventListener("click", async () => {
    const shareUrl = addressForCurrentView();
    history.replaceState(null, "", shareUrl);
    shareStatus.hidden = false;
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      shareStatus.textContent = `Link copied at ${Math.round(currentTime * 100)}% · ${currentPhase.title}.`;
    } catch {
      shareStatus.textContent = "View link is in the address bar. Copy it to share this phase and position.";
    }
  });
  resetButton.addEventListener("click", () => {
    stopPlayback();
    updateTime(0);
    shareStatus.hidden = true;
    history.replaceState(null, "", `${location.pathname}${location.search}`);
    scrub.focus();
  });
  document.querySelector(".cycle-studio").addEventListener("keydown", (event) => {
    if (event.target === scrub || event.target.matches("button, input, a")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      stopPlayback();
      updateTime(currentTime + (event.key === "ArrowRight" ? 0.02 : -0.02));
    }
  });
  window.addEventListener("pagehide", stopPlayback, { once: true });

  updateTime(linkedTimeFromAddress());
})();
