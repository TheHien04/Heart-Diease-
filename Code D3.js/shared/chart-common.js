(function () {
  const PALETTE = {
    ink: "#183247",
    muted: "#5d768d",
    grid: "#d9e3ec",
    accent: "#147d77",
    accentSoft: "#d9efec",
    disease: "#D65E47",
    no: "#218F8B",
    male: "#218F8B",
    female: "#D65E47",
    cohortA: "#D65E47",
    cohortB: "#218F8B"
  };

  function applyPageEntrance() {
    const run = function () {
      document.documentElement.classList.add("domain-page");
      requestAnimationFrame(function () {
        document.body.classList.add("domain-enter");
      });
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", run, { once: true });
    } else {
      run();
    }
  }

  function applySavedTheme() {
    let saved = "light";
    try { saved = localStorage.getItem("theme") || "light"; } catch (_) { /* private browsing */ }
    const dark = saved === "dark";
    document.documentElement.classList.toggle("dark", dark);
    if (document.body) document.body.classList.toggle("dark", dark);
  }

  function applySavedStyleMode() {
    let saved = "fresh";
    try { saved = localStorage.getItem("dashboard-style") || "fresh"; } catch (_) { /* private browsing */ }
    const mode = ["youth", "neon"].includes(saved) ? saved : "fresh";
    document.documentElement.classList.toggle("style-youth", mode === "youth");
    document.documentElement.classList.toggle("style-neon", mode === "neon");
    if (document.body) {
      document.body.classList.toggle("style-youth", mode === "youth");
      document.body.classList.toggle("style-neon", mode === "neon");
    }
  }

  function nodeFor(container) {
    if (typeof container === "string") return document.querySelector(container);
    if (container && typeof container.node === "function") return container.node();
    return container || null;
  }

  function setDomainStatus(el, message, isError) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    el.setAttribute("role", isError ? "alert" : "status");

    let boundary = document.getElementById("domain-data-boundary");
    if (!boundary) {
      boundary = document.createElement("p");
      boundary.id = "domain-data-boundary";
      boundary.className = "domain-data-boundary";
      boundary.setAttribute("role", "note");
      el.insertAdjacentElement("afterend", boundary);
    }
    boundary.textContent = "Dataset boundary: Heart Disease Status Yes/No are undocumented source labels, not verified diagnoses. Counts describe records in this course file only; measurement units are unverified.";
  }

  function positionTooltip(tooltip, event, offsetX, offsetY) {
    if (!tooltip || !event) return;
    const ox = Number.isFinite(offsetX) ? offsetX : 12;
    const oy = Number.isFinite(offsetY) ? offsetY : -12;
    tooltip.style("left", `${event.pageX + ox}px`).style("top", `${event.pageY + oy}px`);
  }

  function toNumber(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function wilson(successes, total, z = 1.96) {
    if (!total) return { low: null, high: null };
    const p = successes / total;
    const z2 = z * z;
    const denominator = 1 + z2 / total;
    const center = (p + z2 / (2 * total)) / denominator;
    const spread = (z / denominator) * Math.sqrt((p * (1 - p) / total) + (z2 / (4 * total * total)));
    return { low: Math.max(0, center - spread), high: Math.min(1, center + spread) };
  }

  function rateGroups(rows, groupField, order) {
    const grouped = new Map();
    (rows || []).forEach(row => {
      const label = String(row[groupField] || "").trim();
      const outcome = String(row["Heart Disease Status"] || "").trim();
      if (!label || !["Yes", "No"].includes(outcome)) return;
      if (!grouped.has(label)) grouped.set(label, { label, n: 0, cases: 0 });
      const summary = grouped.get(label);
      summary.n += 1;
      if (outcome === "Yes") summary.cases += 1;
    });
    const labels = order || Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));
    return labels.filter(label => grouped.has(label)).map(label => {
      const item = grouped.get(label);
      const interval = wilson(item.cases, item.n);
      return {
        ...item,
        rate: item.n ? item.cases / item.n : null,
        low: interval.low,
        high: interval.high
      };
    });
  }

  function addDataTable(container, rows, columns, title) {
    const details = document.createElement("details");
    details.className = "chart-data-details";
    const summary = document.createElement("summary");
    summary.textContent = title || "View exact values";
    details.appendChild(summary);
    const table = document.createElement("table");
    table.className = "chart-data-table";
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    columns.forEach(column => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = column.label;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    rows.forEach(row => {
      const tr = document.createElement("tr");
      columns.forEach(column => {
        const td = document.createElement("td");
        td.textContent = column.format ? column.format(row[column.key], row) : String(row[column.key] ?? "-");
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    details.appendChild(table);
    container.appendChild(details);
  }

  function renderRateChart(container, rows, options = {}) {
    const node = nodeFor(container);
    if (!node || !window.d3) return [];
    const summaries = options.summaries || rateGroups(rows, options.groupField, options.order);
    node.innerHTML = "";
    const width = options.width || 760;
    const rowHeight = options.rowHeight || 64;
    const margin = options.margin || { top: 28, right: 190, bottom: 62, left: 142 };
    const height = options.height || Math.max(260, margin.top + margin.bottom + summaries.length * rowHeight);
    const requestedMax = options.maxShare || 0.4;
    const observedMax = summaries.length ? d3.max(summaries, item => item.high || item.rate || 0) : 0;
    const maxShare = Math.max(requestedMax, Math.ceil(observedMax * 10) / 10);
    const title = options.title || "Observed outcome share by group";
    const subtitle = options.subtitle || "Dots show Yes share; whiskers show nominal, pointwise 95% Wilson intervals";
    const svg = d3.select(node).append("svg")
      .attr("class", "chart-svg rate-chart")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("role", "img")
      .attr("aria-label", `${title}. ${subtitle}. Labels show the number marked Yes divided by the valid group denominator.`)
      .attr("preserveAspectRatio", "xMidYMid meet");
    svg.append("title").text(title);
    svg.append("desc").text(`${subtitle}. Missing group or outcome values are excluded. The source sampling design and target population are undocumented.`);
    if (options.showTitle) {
      svg.append("text").attr("class", "chart-figure-title")
        .attr("x", width / 2).attr("y", 25).attr("text-anchor", "middle").text(title);
      svg.append("text").attr("class", "chart-figure-subtitle")
        .attr("x", width / 2).attr("y", 46).attr("text-anchor", "middle").text(subtitle);
    }

    if (!summaries.length) {
      svg.append("text").attr("class", "empty-chart-label")
        .attr("x", width / 2).attr("y", height / 2).attr("text-anchor", "middle")
        .text("No records match the current filters.");
      return [];
    }

    const plotBottom = height - margin.bottom;
    const x = d3.scaleLinear().domain([0, maxShare]).range([margin.left, width - margin.right]);
    const y = d3.scaleBand().domain(summaries.map(d => d.label))
      .range([margin.top, plotBottom]).padding(0.4);
    const tickCount = options.tickCount || Math.round(maxShare * 10);
    const ticks = d3.range(0, tickCount + 1).map(index => index / 10);
    svg.append("g").attr("class", "chart-grid")
      .attr("transform", `translate(0,${plotBottom})`)
      .call(d3.axisBottom(x).tickValues(ticks).tickFormat(value => `${Math.round(value * 100)}%`)
        .tickSize(-(plotBottom - margin.top)));
    svg.selectAll(".chart-grid .domain").remove();
    svg.append("g").attr("class", "chart-y-axis").attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickSize(0));
    svg.append("text").attr("class", "chart-axis-title")
      .attr("x", (margin.left + width - margin.right) / 2).attr("y", height - 12)
      .attr("text-anchor", "middle").text(options.axisLabel || "Recorded Status = Yes (%)");

    const group = svg.selectAll(".rate-row").data(summaries).join("g")
      .attr("class", "rate-row")
      .attr("role", options.onGroupSelect ? "button" : null)
      .attr("tabindex", options.onGroupSelect ? 0 : null)
      .attr("aria-label", options.onGroupSelect ? item => `Filter linked dashboard charts to ${item.label}` : null)
      .attr("transform", item => `translate(0,${y(item.label) + y.bandwidth() / 2})`);
    if (options.onGroupSelect) {
      group
        .on("click", (event, item) => {
          event.stopPropagation();
          options.onGroupSelect(item.label, item);
        })
        .on("keydown", (event, item) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            options.onGroupSelect(item.label, item);
          }
        });
    }
    group.append("line").attr("class", "rate-interval")
      .attr("x1", item => x(item.low)).attr("x2", item => x(item.high)).attr("y1", 0).attr("y2", 0);
    group.append("line").attr("class", "rate-cap")
      .attr("x1", item => x(item.low)).attr("x2", item => x(item.low)).attr("y1", -6).attr("y2", 6);
    group.append("line").attr("class", "rate-cap")
      .attr("x1", item => x(item.high)).attr("x2", item => x(item.high)).attr("y1", -6).attr("y2", 6);
    group.append("circle").attr("class", "rate-dot")
      .attr("cx", item => x(item.rate)).attr("cy", 0).attr("r", 6);
    group.append("text").attr("class", "rate-value")
      .attr("x", width - margin.right + 12).attr("y", -3)
      .text(item => `${(item.rate * 100).toFixed(1)}%`);
    group.append("text").attr("class", "rate-denominator")
      .attr("x", width - margin.right + 12).attr("y", 12)
      .text(item => `${item.cases.toLocaleString("en-US")} / ${item.n.toLocaleString("en-US")}`);

    const note = document.createElement("p");
    note.className = "chart-method-note";
    note.textContent = options.note || "Share = records marked Yes / records with a valid group and known outcome. Intervals are nominal, pointwise, unadjusted Wilson summaries; descriptive for this file.";
    node.appendChild(note);
    if (options.includeTable !== false) {
      addDataTable(node, summaries, [
        { key: "label", label: options.groupLabel || "Group" },
        { key: "cases", label: "Outcome Yes", format: value => value.toLocaleString("en-US") },
        { key: "n", label: "Valid n", format: value => value.toLocaleString("en-US") },
        { key: "rate", label: "Observed Yes share", format: value => `${(value * 100).toFixed(2)}%` },
        { key: "low", label: "Pointwise 95% Wilson CI", format: (value, item) => `${(value * 100).toFixed(2)}–${(item.high * 100).toFixed(2)}%` }
      ], "View counts and confidence intervals");
    }
    return summaries;
  }

  function meanGroups(rows, valueField, groupField, order) {
    const grouped = new Map();
    (rows || []).forEach(row => {
      const label = String(row[groupField] || "").trim();
      const value = toNumber(row[valueField]);
      if (!label || value === null) return;
      if (!grouped.has(label)) grouped.set(label, []);
      grouped.get(label).push(value);
    });
    const labels = order || Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));
    return labels.filter(label => grouped.has(label)).map(label => {
      const values = grouped.get(label);
      const n = values.length;
      const mean = d3.mean(values);
      const sd = n > 1 ? d3.deviation(values) : 0;
      const half = n ? 1.96 * sd / Math.sqrt(n) : 0;
      return { label, n, mean, low: mean - half, high: mean + half };
    });
  }

  function renderMeanChart(container, rows, options = {}) {
    const node = nodeFor(container);
    if (!node || !window.d3) return [];
    const summaries = options.summaries || meanGroups(rows, options.valueField, options.groupField, options.order);
    node.innerHTML = "";
    const width = 760, height = 340;
    const margin = { top: 26, right: 170, bottom: 62, left: 64 };
    const title = options.title || "Mean by group";
    const svg = d3.select(node).append("svg").attr("class", "chart-svg mean-chart")
      .attr("viewBox", `0 0 ${width} ${height}`).attr("role", "img")
      .attr("aria-label", `${title}. Points show means and whiskers show approximate 95 percent confidence intervals.`)
      .attr("preserveAspectRatio", "xMidYMid meet");
    svg.append("title").text(title);
    svg.append("desc").text("Mean values with approximate normal 95 percent confidence intervals; sample sizes vary by group because missing measurements are excluded.");
    if (!summaries.length) {
      svg.append("text").attr("class", "empty-chart-label").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("No valid measurements for the current cohort.");
      return [];
    }
    const low = d3.min(summaries, d => d.low), high = d3.max(summaries, d => d.high);
    const padding = Math.max((high - low) * 0.18, 4);
    const x = d3.scaleLinear().domain([Math.max(0, low - padding), high + padding]).nice().range([margin.left, width - margin.right]);
    const y = d3.scaleBand().domain(summaries.map(d => d.label)).range([margin.top, height - margin.bottom]).padding(0.45);
    svg.append("g").attr("class", "chart-grid").attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(6).tickSize(-(height - margin.top - margin.bottom)));
    svg.selectAll(".chart-grid .tick line").attr("stroke", PALETTE.grid);
    svg.append("g").attr("class", "chart-y-axis").attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickSize(0));
    svg.append("text").attr("class", "chart-axis-title").attr("x", (margin.left + width - margin.right) / 2)
      .attr("y", height - 12).attr("text-anchor", "middle").text(options.axisLabel || options.valueField || "Mean");
    const g = svg.selectAll(".mean-row").data(summaries).join("g").attr("class", "mean-row")
      .attr("transform", d => `translate(0,${y(d.label) + y.bandwidth() / 2})`);
    g.append("line").attr("class", "rate-interval").attr("x1", d => x(d.low)).attr("x2", d => x(d.high)).attr("y1", 0).attr("y2", 0);
    g.append("circle").attr("class", "rate-dot").attr("cx", d => x(d.mean)).attr("cy", 0).attr("r", 6);
    g.append("text").attr("class", "rate-value").attr("x", width - margin.right + 16).attr("y", 4)
      .text(d => `${d.mean.toFixed(1)}  ·  n=${d.n.toLocaleString("en-US")}`);
    const note = document.createElement("p");
    note.className = "chart-method-note";
    note.textContent = "Points show means; whiskers show approximate 95% normal CIs. Missing measurements are excluded from each group.";
    node.appendChild(note);
    addDataTable(node, summaries, [
      { key: "label", label: options.groupLabel || "Group" },
      { key: "mean", label: "Mean", format: value => value.toFixed(2) },
      { key: "n", label: "n", format: value => value.toLocaleString("en-US") },
      { key: "low", label: "95% CI", format: (value, rowData) => `${value.toFixed(2)}-${rowData.high.toFixed(2)}` }
    ], "View means and confidence intervals");
    return summaries;
  }

  const COMMON = {
    DATA_URL: "../../Dataset%20%26%20Preprocessing/project_heart_disease.csv",
    COLORS: { yes: PALETTE.disease, no: PALETTE.no },
    GENDER_COLORS: { male: PALETTE.male, female: PALETTE.female },
    PALETTE,
    setDomainStatus,
    positionTooltip,
    toNumber,
    wilson,
    rateGroups,
    renderRateChart,
    meanGroups,
    renderMeanChart,
    addDataTable
  };

  const applyDomainBehavior = () => {
    if (!document.querySelector(".domain-back")) return;
    applySavedTheme();
    applySavedStyleMode();
    applyPageEntrance();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyDomainBehavior, { once: true });
  } else {
    applyDomainBehavior();
  }
  window.ChartCommon = COMMON;
})();
