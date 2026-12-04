(() => {
  const error = document.getElementById("studio-error");
  if (!window.d3) {
    if (error) {
      error.hidden = false;
      error.textContent = "D3.js did not load. The static lesson notes are still available.";
    }
    return;
  }

  const d3 = window.d3;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const phaseData = [
    {
      id: "atrial", time: 0.17, title: "Atrial systole",
      description: "Atrial contraction completes ventricular filling. The mitral valve is open and the aortic valve is closed.",
      mitral: "Open", aortic: "Closed", nodes: ["left-atrium", "left-ventricle"], routes: ["mitral"]
    },
    {
      id: "contraction", time: 0.255, title: "Isovolumetric contraction",
      description: "Left-ventricular pressure rises while both valves are closed; ventricular volume stays nearly constant.",
      mitral: "Closed", aortic: "Closed", nodes: ["left-ventricle"], routes: []
    },
    {
      id: "ejection", time: 0.46, title: "Ejection",
      description: "The aortic valve is open as blood leaves the left ventricle. The mitral valve remains closed.",
      mitral: "Closed", aortic: "Open", nodes: ["left-ventricle", "body-output"], routes: ["aortic"]
    },
    {
      id: "relaxation", time: 0.67, title: "Isovolumetric relaxation",
      description: "Both left-heart valves are closed while ventricular pressure falls at nearly constant volume.",
      mitral: "Closed", aortic: "Closed", nodes: ["left-ventricle"], routes: []
    },
    {
      id: "filling", time: 0.86, title: "Ventricular filling",
      description: "As ventricular pressure falls below atrial pressure, the mitral valve opens and the ventricle fills. The aortic valve remains closed.",
      mitral: "Open", aortic: "Closed", nodes: ["left-atrium", "left-ventricle"], routes: ["mitral"]
    }
  ];
  const bands = [
    { start: 0, end: 0.12, id: "filling" },
    { start: 0.12, end: 0.22, id: "atrial" },
    { start: 0.22, end: 0.30, id: "contraction" },
    { start: 0.30, end: 0.62, id: "ejection" },
    { start: 0.62, end: 0.72, id: "relaxation" },
    { start: 0.72, end: 1, id: "filling" }
  ];
  const ecgTrace = [[0, 0], [0.11, 0], [0.125, 0.10], [0.145, 0.28], [0.165, 0.34], [0.185, 0.17], [0.20, 0], [0.215, 0], [0.228, -0.16], [0.24, 0.92], [0.253, -0.45], [0.267, 0], [0.43, 0], [0.48, 0.03], [0.51, 0.24], [0.55, 0.32], [0.59, 0.20], [0.62, 0], [1, 0]];
  const pressureTraces = {
    aorta: [[0, 0.58], [0.12, 0.56], [0.22, 0.54], [0.30, 0.60], [0.38, 0.76], [0.48, 0.89], [0.56, 0.84], [0.62, 0.70], [0.635, 0.76], [0.66, 0.64], [0.72, 0.58], [0.86, 0.55], [1, 0.58]],
    ventricle: [[0, 0.12], [0.12, 0.13], [0.17, 0.20], [0.22, 0.24], [0.24, 0.30], [0.27, 0.64], [0.30, 0.78], [0.38, 0.90], [0.47, 0.96], [0.54, 0.90], [0.62, 0.70], [0.65, 0.52], [0.68, 0.25], [0.72, 0.14], [0.86, 0.11], [1, 0.12]],
    atrium: [[0, 0.13], [0.10, 0.14], [0.14, 0.22], [0.17, 0.38], [0.20, 0.22], [0.22, 0.14], [0.26, 0.12], [0.40, 0.15], [0.52, 0.23], [0.62, 0.35], [0.68, 0.40], [0.72, 0.13], [0.86, 0.12], [1, 0.13]],
    volume: [[0, 0.43], [0.08, 0.47], [0.12, 0.50], [0.15, 0.61], [0.18, 0.72], [0.22, 0.78], [0.30, 0.78], [0.36, 0.73], [0.44, 0.62], [0.52, 0.43], [0.59, 0.28], [0.62, 0.22], [0.72, 0.22], [0.78, 0.25], [0.87, 0.34], [0.94, 0.41], [1, 0.43]]
  };

  function phaseAt(time) {
    if (time < 0.12 || time >= 0.72) return phaseData[4];
    if (time < 0.22) return phaseData[0];
    if (time < 0.30) return phaseData[1];
    if (time < 0.62) return phaseData[2];
    return phaseData[3];
  }

  function buildCycleChart(selector, height, domain, series) {
    const width = 1000;
    const margin = { top: 16, right: 20, bottom: 28, left: 52 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const svg = d3.select(selector).attr("viewBox", "0 0 " + width + " " + height);
    const x = d3.scaleLinear().domain([0, 1]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain(domain).range([height - margin.bottom, margin.top]);
    const root = svg.append("g");

    root.append("g").selectAll("rect").data(bands).join("rect")
      .attr("class", "case-phase-band")
      .attr("x", d => x(d.start)).attr("y", margin.top)
      .attr("width", d => Math.max(0, x(d.end) - x(d.start))).attr("height", plotHeight);
    root.append("g").attr("class", "case-grid").attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(y).ticks(4).tickSize(-plotWidth).tickFormat(() => ""));
    root.append("g").attr("class", "case-axis").attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(y).ticks(4).tickSize(0).tickPadding(7));
    root.append("g").attr("class", "case-axis").attr("transform", "translate(0," + (height - margin.bottom) + ")")
      .call(d3.axisBottom(x).tickValues([0, 0.25, 0.5, 0.75, 1]).tickFormat(d => Math.round(d * 100) + "%").tickSize(0).tickPadding(7));

    series.forEach(trace => {
      const line = d3.line().x(d => x(d[0])).y(d => y(d[1])).curve(d3.curveCatmullRom.alpha(0.4));
      root.append("path").datum(trace.values).attr("class", "case-line " + trace.className).attr("d", line);
      root.append("circle").attr("class", "case-dot " + trace.dotClass).attr("r", 4);
    });
    root.append("line").attr("class", "case-cursor").attr("y1", margin.top).attr("y2", height - margin.bottom);
    root.append("text").attr("class", "case-axis-label")
      .attr("transform", "translate(13," + (margin.top + plotHeight / 2) + ") rotate(-90)")
      .attr("text-anchor", "middle").text(selector === "#case-ecg" ? "Relative signal" : "Relative scale");
    return { root, x, y, height, margin, series };
  }

  const ecgChart = buildCycleChart("#case-ecg", 190, [-0.55, 1.05], [
    { values: ecgTrace, className: "case-ecg-line", dotClass: "case-dot-ecg" }
  ]);
  const pressureChart = buildCycleChart("#case-pressure", 240, [0, 1], [
    { values: pressureTraces.aorta, className: "case-aorta-line", dotClass: "case-dot-aorta" },
    { values: pressureTraces.ventricle, className: "case-lv-line", dotClass: "case-dot-lv" },
    { values: pressureTraces.atrium, className: "case-la-line", dotClass: "case-dot-la" },
    { values: pressureTraces.volume, className: "case-volume-line", dotClass: "case-dot-volume" }
  ]);

  const slider = document.getElementById("case-time");
  const timeOutput = document.getElementById("case-time-output");
  const phaseTitle = document.getElementById("phase-title");
  const phaseDescription = document.getElementById("phase-description");
  const mitralState = document.getElementById("mitral-state");
  const aorticState = document.getElementById("aortic-state");
  const playButton = document.getElementById("case-play");
  const phaseButtons = [...document.querySelectorAll("[data-case-phase]")];
  let animationFrame = null;
  let lastFrame = null;

  function updateCycle(time) {
    const t = Math.max(0, Math.min(1, time));
    slider.value = String(Math.round(t * 1000));
    timeOutput.textContent = Math.round(t * 100) + "%";
    const phase = phaseAt(t);
    phaseTitle.textContent = phase.title;
    phaseDescription.textContent = phase.description;
    mitralState.textContent = phase.mitral;
    aorticState.textContent = phase.aortic;
    mitralState.classList.toggle("is-closed", phase.mitral === "Closed");
    aorticState.classList.toggle("is-closed", phase.aortic === "Closed");
    phaseButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.casePhase === phase.id)));

    [ecgChart, pressureChart].forEach(chart => {
      const x = chart.x(t);
      chart.root.select(".case-cursor").attr("x1", x).attr("x2", x);
      chart.series.forEach(trace => {
        const value = d3.least(trace.values, d => Math.abs(d[0] - t));
        chart.root.select("." + trace.dotClass).attr("cx", x).attr("cy", chart.y(value ? value[1] : 0));
      });
      chart.root.selectAll(".case-phase-band")
        .classed("is-active", d => d.id === phase.id);
    });

    const activeNodes = new Set(phase.nodes);
    const activeRoutes = new Set(phase.routes);
    document.querySelectorAll("#case-flow-map [data-node]").forEach(node => {
      node.classList.toggle("is-active", activeNodes.has(node.dataset.node));
    });
    document.querySelectorAll("#case-flow-map [data-route]").forEach(route => {
      route.classList.toggle("is-active", activeRoutes.has(route.dataset.route));
    });
  }

  function stopCycle() {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    lastFrame = null;
    playButton.setAttribute("aria-pressed", "false");
    playButton.textContent = reducedMotion.matches ? "Next phase" : "Play cycle";
  }

  function playCycle() {
    if (reducedMotion.matches) {
      const current = Number(slider.value) / 1000;
      const currentPhase = phaseAt(current);
      const index = phaseData.findIndex(phase => phase.id === currentPhase.id);
      const next = phaseData[(index + 1) % phaseData.length];
      updateCycle(next.time);
      return;
    }
    if (animationFrame !== null) {
      stopCycle();
      return;
    }
    let time = Number(slider.value) / 1000;
    if (time >= 1) time = 0;
    playButton.setAttribute("aria-pressed", "true");
    playButton.textContent = "Pause cycle";
    const tick = now => {
      if (lastFrame === null) lastFrame = now;
      const elapsed = now - lastFrame;
      lastFrame = now;
      time += elapsed / 9000;
      if (time >= 1) {
        updateCycle(1);
        stopCycle();
      } else {
        updateCycle(time);
        animationFrame = requestAnimationFrame(tick);
      }
    };
    animationFrame = requestAnimationFrame(tick);
  }

  phaseButtons.forEach(button => button.addEventListener("click", () => {
    stopCycle();
    const phase = phaseData.find(item => item.id === button.dataset.casePhase);
    if (phase) updateCycle(phase.time);
  }));
  slider.addEventListener("input", () => {
    stopCycle();
    updateCycle(Number(slider.value) / 1000);
  });
  playButton.addEventListener("click", playCycle);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopCycle(); });
  reducedMotion.addEventListener("change", stopCycle);
  updateCycle(Number(slider.value) / 1000);

  const signalFile = document.getElementById("signal-file");
  const signalChannel = document.getElementById("signal-channel");
  const signalRate = document.getElementById("signal-rate");
  const signalWindow = document.getElementById("signal-window");
  const signalPosition = document.getElementById("signal-position");
  const signalPositionOutput = document.getElementById("signal-position-output");
  const signalSourceBadge = document.getElementById("signal-source-badge");
  const signalRecordName = document.getElementById("signal-record-name");
  const signalMeta = document.getElementById("signal-meta");
  const signalVisibleRange = document.getElementById("signal-visible-range");
  const signalStatus = document.getElementById("signal-status");
  const signalSamples = document.getElementById("signal-samples");
  const signalRange = document.getElementById("signal-range");
  const signalSpacing = document.getElementById("signal-spacing");
  const signalPlot = d3.select("#signal-plot");
  let activeSignal = null;

  function makeTeachingSignal() {
    const rate = 250;
    const duration = 10;
    const gaussian = (t, center, width, amplitude) => amplitude * Math.exp(-0.5 * ((t - center) / width) ** 2);
    const samples = d3.range(0, duration * rate).map(index => {
      const time = index / rate;
      const beat = (time % 0.82) / 0.82;
      const value = gaussian(beat, 0.18, 0.035, 0.16)
        + gaussian(beat, 0.235, 0.012, -0.12)
        + gaussian(beat, 0.255, 0.009, 0.95)
        + gaussian(beat, 0.275, 0.014, -0.28)
        + gaussian(beat, 0.49, 0.075, 0.29)
        + 0.014 * Math.sin(2 * Math.PI * time * 0.7);
      return { time, value };
    });
    return { samples, rate, label: "Synthetic teaching trace", source: "synthetic" };
  }

  function median(values) {
    if (!values.length) return NaN;
    const sorted = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function decimate(points, maximum) {
    if (points.length <= maximum) return points;
    const bucketSize = Math.ceil(points.length / maximum);
    const output = [];
    for (let start = 0; start < points.length; start += bucketSize) {
      const bucket = points.slice(start, start + bucketSize);
      let min = bucket[0];
      let max = bucket[0];
      bucket.forEach(point => {
        if (point.value < min.value) min = point;
        if (point.value > max.value) max = point;
      });
      if (min.time < max.time) output.push(min, max);
      else output.push(max, min);
    }
    return output;
  }

  function setSignal(signal, details) {
    activeSignal = signal;
    signalRate.value = String(signal.rate || 250);
    signalRate.disabled = false;
    signalChannel.innerHTML = "";
    signalChannel.add(new Option(details.channelName || "Signal", "0"));
    signalChannel.disabled = true;
    signalRecordName.textContent = signal.label;
    signalMeta.textContent = details.meta || "Generated waveform · arbitrary relative scale";
    signalStatus.textContent = details.status || "Teaching trace loaded. Import a source CSV to inspect a supplied waveform.";
    signalSourceBadge.className = "data-badge " + (signal.source === "imported" ? "data-badge-imported" : "data-badge-simulated");
    signalSourceBadge.innerHTML = "<i></i>" + (signal.source === "imported" ? "USER-IMPORTED CSV" : "SYNTHETIC EXAMPLE");
    signalPosition.value = "0";
    renderSignal();
  }

  function renderSignal() {
    if (!activeSignal || !activeSignal.samples.length) return;
    const fallbackRate = Math.max(1, Number(signalRate.value) || activeSignal.rate || 250);
    const all = activeSignal.samples.map((sample, index) => ({
      time: Number.isFinite(sample.time) ? sample.time : (Number.isFinite(sample.sampleIndex) ? sample.sampleIndex / fallbackRate : index / fallbackRate),
      value: sample.value
    })).filter(sample => Number.isFinite(sample.time) && Number.isFinite(sample.value)).sort((a, b) => a.time - b.time);
    if (!all.length) return;
    const spacing = median(all.slice(1).map((sample, index) => sample.time - all[index].time).filter(value => value > 0));
    const firstTime = all[0].time;
    const finalTime = all[all.length - 1].time;
    const visibleSeconds = Number(signalWindow.value) || 5;
    const movableDuration = Math.max(0, finalTime - firstTime - visibleSeconds);
    const start = firstTime + (Number(signalPosition.value) / 1000) * movableDuration;
    const end = Math.min(finalTime + (spacing || 0), start + visibleSeconds);
    const visible = decimate(all.filter(sample => sample.time >= start && sample.time <= end), 1600);
    if (visible.length < 2) visible.push(all[Math.min(all.length - 1, 1)]);

    const width = 1100;
    const height = 360;
    const margin = { top: 16, right: 22, bottom: 38, left: 62 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const xDomainEnd = end > start ? end : start + visibleSeconds;
    const extent = d3.extent(visible, d => d.value);
    const padding = Math.max((extent[1] - extent[0]) * 0.1, 0.02);
    const x = d3.scaleLinear().domain([start, xDomainEnd]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain([extent[0] - padding, extent[1] + padding]).nice().range([height - margin.bottom, margin.top]);
    signalPlot.selectAll("*").remove();
    signalPlot.attr("viewBox", "0 0 " + width + " " + height);
    const root = signalPlot.append("g");
    root.append("g").attr("class", "signal-grid").attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(y).ticks(5).tickSize(-plotWidth).tickFormat(() => ""));
    root.append("g").attr("class", "signal-axis").attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(8));
    root.append("g").attr("class", "signal-axis").attr("transform", "translate(0," + (height - margin.bottom) + ")")
      .call(d3.axisBottom(x).ticks(8).tickFormat(value => Number(value).toFixed(1) + " s").tickSize(0).tickPadding(9));
    const line = d3.line().x(d => x(d.time)).y(d => y(d.value)).curve(d3.curveLinear);
    root.append("path").datum(visible).attr("class", "signal-path").attr("d", line);
    root.append("text").attr("class", "signal-axis-label")
      .attr("transform", "translate(16," + (margin.top + plotHeight / 2) + ") rotate(-90)")
      .attr("text-anchor", "middle").text("Value as recorded");
    root.append("text").attr("class", "signal-axis-label")
      .attr("x", margin.left + plotWidth / 2).attr("y", height - 4).attr("text-anchor", "middle").text("Elapsed time");

    const values = visible.map(d => d.value);
    signalSamples.textContent = values.length.toLocaleString("en-US");
    signalRange.textContent = d3.min(values).toFixed(3) + " to " + d3.max(values).toFixed(3);
    signalSpacing.textContent = Number.isFinite(spacing) ? (spacing * 1000).toFixed(2) + " ms" : (1000 / fallbackRate).toFixed(2) + " ms";
    signalVisibleRange.textContent = start.toFixed(1) + "–" + end.toFixed(1) + " s";
    signalPositionOutput.textContent = start.toFixed(1) + " s";
    signalPosition.setAttribute("max", "1000");
    signalPosition.setAttribute("aria-valuetext", "Start at " + start.toFixed(1) + " seconds");
  }

  function parseDelimited(text) {
    const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith("#"));
    if (!lines.length) throw new Error("The file is empty.");
    const first = lines.find(line => line.includes(",") || line.includes("\t")) || lines[0];
    const delimiter = first.includes("\t") ? "\t" : (first.includes(",") ? "," : null);
    const split = line => delimiter ? line.split(delimiter).map(cell => cell.trim().replace(/^"|"$/g, "")) : line.split(/\s+/);
    const rows = lines.map(split);
    const dataStart = rows.findIndex(row => row.some(cell => Number.isFinite(Number(cell))) && row.filter(cell => Number.isFinite(Number(cell))).length >= 1);
    if (dataStart < 0) throw new Error("No numeric signal rows were found.");
    const dataRows = rows.slice(dataStart).map(row => row.map(cell => cell === "" ? NaN : Number(cell)));
    const columnCount = Math.max(...dataRows.map(row => row.length));
    const headerRow = dataStart > 0
      ? rows.slice(0, dataStart).reverse().find(row => row.length >= columnCount && row.some(cell => /[a-z]/i.test(cell)))
      : null;
    const headers = Array.from({ length: columnCount }, (_, index) => headerRow && headerRow[index] ? headerRow[index] : "Column " + (index + 1));
    const timeIndex = headers.findIndex(name => /(^|\b)(time|elapsed|seconds?)(\b|$)/i.test(name));
    const sampleIndex = headers.findIndex(name => /sample\s*index/i.test(name));
    const channelIndexes = Array.from({ length: columnCount }, (_, index) => index)
      .filter(index => index !== timeIndex && index !== sampleIndex && dataRows.some(row => Number.isFinite(row[index])));
    if (!channelIndexes.length) throw new Error("No numeric signal column was found.");
    return { headers, timeIndex, sampleIndex, channelIndexes, rows: dataRows };
  }

  async function importSignalFile(file) {
    try {
      const parsed = parseDelimited(await file.text());
      signalChannel.innerHTML = "";
      parsed.channelIndexes.forEach((index, optionIndex) => {
        const name = parsed.headers[index] || "Signal " + (optionIndex + 1);
        signalChannel.add(new Option(name, String(index)));
      });
      signalChannel.disabled = parsed.channelIndexes.length < 2;
      const buildSignal = channelIndex => {
        const rate = Math.max(1, Number(signalRate.value) || 360);
        const samples = parsed.rows.map((row, index) => ({
          time: parsed.timeIndex >= 0 && Number.isFinite(row[parsed.timeIndex])
            ? row[parsed.timeIndex]
            : null,
          sampleIndex: parsed.sampleIndex >= 0 && Number.isFinite(row[parsed.sampleIndex]) ? row[parsed.sampleIndex] : index,
          value: row[channelIndex]
        })).filter(sample => Number.isFinite(sample.value) && (sample.time === null || Number.isFinite(sample.time)));
        return { samples, rate, label: file.name, source: "imported" };
      };
      activeSignal = buildSignal(Number(signalChannel.value));
      activeSignal.buildChannel = buildSignal;
      signalRate.disabled = parsed.timeIndex >= 0;
      signalRecordName.textContent = "Imported CSV · " + file.name;
      signalMeta.textContent = parsed.timeIndex >= 0
        ? "Time column detected · values shown as supplied"
        : (parsed.sampleIndex >= 0 ? "Sample index converted using " + signalRate.value + " Hz · values shown as supplied" : "Time derived from " + signalRate.value + " Hz · values shown as supplied");
      signalSourceBadge.className = "data-badge data-badge-imported";
      signalSourceBadge.innerHTML = "<i></i> USER-IMPORTED CSV";
      signalStatus.textContent = "Loaded locally in this browser tab. Confirm the source, lead, units, sampling rate, and annotations in the original record documentation.";
      signalPosition.value = "0";
      renderSignal();
    } catch (errorReading) {
      signalStatus.textContent = "Could not read that CSV: " + errorReading.message + " Use a comma- or tab-delimited file with numeric signal rows.";
    }
  }

  signalFile.addEventListener("change", event => {
    const file = event.target.files && event.target.files[0];
    if (file) importSignalFile(file);
  });
  signalChannel.addEventListener("change", () => {
    if (!activeSignal || activeSignal.source !== "imported") return;
    const fileName = signalRecordName.textContent.replace(/^Imported CSV · /, "");
    const parsedName = signalChannel.options[signalChannel.selectedIndex]?.textContent || "Signal";
    signalRecordName.textContent = "Imported CSV · " + fileName;
    signalMeta.textContent = parsedName + " · values shown as supplied";
    signalStatus.textContent = "Selected " + parsedName + ". Confirm channel identity and units from the original file.";
    if (activeSignal.buildChannel) {
      const buildChannel = activeSignal.buildChannel;
      activeSignal = buildChannel(Number(signalChannel.value));
      activeSignal.buildChannel = buildChannel;
      renderSignal();
    }
  });
  signalRate.addEventListener("input", () => {
    if (activeSignal && activeSignal.source === "imported") {
      signalMeta.textContent = "Time derived from " + signalRate.value + " Hz · values shown as supplied";
      renderSignal();
    }
  });
  signalWindow.addEventListener("change", renderSignal);
  signalPosition.addEventListener("input", renderSignal);
  document.getElementById("signal-reset").addEventListener("click", () => setSignal(makeTeachingSignal(), {
    channelName: "Teaching signal",
    meta: "Generated waveform · arbitrary relative scale",
    status: "Synthetic example loaded. Import a source CSV to inspect a supplied waveform."
  }));
  signalFile.addEventListener("click", () => { signalFile.value = ""; });

  const metricDefinitions = {
    restingHeartRate: { title: "Resting heart rate", unit: "bpm", base: 64, amplitude: 5, precision: 0, missing: [6, 19, 26] },
    hrv: { title: "Heart-rate variability", unit: "ms", base: 42, amplitude: 9, precision: 1, missing: [3, 14, 24] },
    sleep: { title: "Sleep duration", unit: "hours", base: 7.1, amplitude: 0.65, precision: 1, missing: [8, 17, 27] },
    steps: { title: "Daily steps", unit: "steps", base: 6900, amplitude: 1900, precision: 0, missing: [4, 12, 22] }
  };

  function seededRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6D2B79F5) | 0;
      let value = Math.imul(state ^ (state >>> 15), 1 | state);
      value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  const random = seededRandom(20261204);
  const syntheticSeries = Object.fromEntries(Object.keys(metricDefinitions).map((key, metricIndex) => {
    const definition = metricDefinitions[key];
    const values = Array.from({ length: 30 }, (_, index) => {
      const variation = Math.sin((index + metricIndex * 2) / 4.2) * definition.amplitude * 0.48
        + (random() - 0.5) * definition.amplitude * 0.58;
      const value = definition.base + variation + Math.sin(index / 9 + metricIndex) * definition.amplitude * 0.12;
      return { day: index + 1, value: definition.missing.includes(index) ? null : Math.max(0, value) };
    });
    return [key, values];
  }));

  const trendMetric = document.getElementById("trend-metric");
  const trendPlot = d3.select("#trend-plot");
  const trendChartTitle = document.getElementById("trend-chart-title");
  const trendCoverage = document.getElementById("trend-coverage");
  const trendBaseline = document.getElementById("trend-baseline");
  const trendRecent = document.getElementById("trend-recent");

  function mean(values) {
    return values.length ? d3.mean(values) : NaN;
  }

  function renderTrend() {
    const key = trendMetric.value;
    const definition = metricDefinitions[key];
    const data = syntheticSeries[key];
    const valid = data.filter(d => Number.isFinite(d.value));
    const firstWeek = data.slice(0, 7).map(d => d.value).filter(Number.isFinite);
    const lastWeek = data.slice(-7).map(d => d.value).filter(Number.isFinite);
    const formatter = value => Number.isFinite(value) ? value.toFixed(definition.precision) + " " + definition.unit : "—";
    trendChartTitle.textContent = definition.title + " · " + definition.unit;
    trendCoverage.textContent = valid.length + " / 30";
    trendBaseline.textContent = formatter(mean(firstWeek));
    trendRecent.textContent = formatter(mean(lastWeek));

    const width = 1100;
    const height = 340;
    const margin = { top: 18, right: 24, bottom: 42, left: 70 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom - 16;
    const values = valid.map(d => d.value);
    const minValue = d3.min(values);
    const maxValue = d3.max(values);
    const padding = Math.max((maxValue - minValue) * 0.18, definition.precision ? 0.5 : 2);
    const x = d3.scaleLinear().domain([1, 30]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain([minValue - padding, maxValue + padding]).nice().range([height - margin.bottom, margin.top]);
    trendPlot.selectAll("*").remove();
    trendPlot.attr("viewBox", "0 0 " + width + " " + height);
    const root = trendPlot.append("g");
    root.append("g").attr("class", "trend-grid").attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(y).ticks(5).tickSize(-plotWidth).tickFormat(() => ""));
    root.append("g").attr("class", "trend-axis").attr("transform", "translate(" + margin.left + ",0)")
      .call(d3.axisLeft(y).ticks(5).tickSize(0).tickPadding(9));
    root.append("g").attr("class", "trend-axis").attr("transform", "translate(0," + (height - margin.bottom) + ")")
      .call(d3.axisBottom(x).tickValues([1, 5, 10, 15, 20, 25, 30]).tickFormat(day => "Day " + day).tickSize(0).tickPadding(9));
    const line = d3.line().defined(d => Number.isFinite(d.value)).x(d => x(d.day)).y(d => y(d.value)).curve(d3.curveMonotoneX);
    root.append("path").datum(data).attr("class", "trend-path").attr("d", line);
    const lastWeekMean = mean(lastWeek);
    if (Number.isFinite(lastWeekMean)) {
      root.append("line").attr("class", "trend-mean-path").attr("x1", x(24)).attr("x2", x(30))
        .attr("y1", y(lastWeekMean)).attr("y2", y(lastWeekMean));
    }
    root.selectAll(".trend-point").data(data).join("circle")
      .attr("class", d => Number.isFinite(d.value) ? "trend-point" : "trend-missing")
      .attr("cx", d => x(d.day))
      .attr("cy", d => Number.isFinite(d.value) ? y(d.value) : height - 11)
      .attr("r", d => Number.isFinite(d.value) ? 3.6 : 3)
      .append("title").text(d => Number.isFinite(d.value) ? "Day " + d.day + ": " + formatter(d.value) : "Day " + d.day + ": no measurement");
    root.append("text").attr("class", "signal-axis-label")
      .attr("transform", "translate(18," + (margin.top + plotHeight / 2) + ") rotate(-90)")
      .attr("text-anchor", "middle").text(definition.unit + " · synthetic");
  }

  trendMetric.addEventListener("change", renderTrend);
  renderTrend();
  setSignal(makeTeachingSignal(), { channelName: "Teaching signal" });

  document.getElementById("download-provenance").addEventListener("click", () => {
    const selectedChannel = signalChannel.options[signalChannel.selectedIndex]?.textContent || "Teaching signal";
    const signalSource = activeSignal && activeSignal.source === "imported"
      ? "User-imported CSV: " + activeSignal.label + "; channel: " + selectedChannel + "; sampling rate control: " + (signalRate.disabled ? "file time column" : signalRate.value + " Hz") + "; verify source and units against original documentation."
      : "Code-generated synthetic teaching trace.";
    const selectedPhase = phaseAt(Number(slider.value) / 1000);
    const trendDefinition = metricDefinitions[trendMetric.value];
    const trendObserved = syntheticSeries[trendMetric.value].filter(point => Number.isFinite(point.value)).length;
    const text = [
      "Heart Disease Learning Studio — session provenance",
      "Created: " + new Date().toISOString(),
      "Guided case: " + selectedPhase.title + " at " + timeOutput.textContent + " in a synthetic, code-defined cardiac-cycle illustration; no patient measurements.",
      "ECG signal: " + signalSource,
      "Suggested ECG source only: PhysioNet MIT-BIH Arrhythmia Database, version 1.0.0, DOI 10.13026/C2F305. ODC Attribution License v1.0 applies to MIT-BIH extracts; otherwise follow the imported file's terms.",
      "Trend sandbox: " + trendDefinition.title + "; " + trendObserved + "/30 available days; deterministic generated values, not from a person, device, or course CSV.",
      "Course dashboard file: separate cross-sectional course dataset; outcome-label meaning, source population, units, and reuse terms remain unverified.",
      "Scope: educational visualizations only; no rhythm classification, diagnosis, personal risk estimate, or treatment advice."
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "heart-learning-session-provenance.txt";
    link.click();
    URL.revokeObjectURL(url);
  });
})();
