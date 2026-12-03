// ===== THEME TOGGLE: bật/tắt đồng thời trên <html> và <body> =====
(function () {
  const key = "theme";
  const html = document.documentElement;
  const body = document.body;

  function apply(mode) {
    const isDark = mode === "dark";
    html.classList.toggle("dark", isDark);
    body.classList.toggle("dark", isDark); // hỗ trợ các selector cũ
    localStorage.setItem(key, isDark ? "dark" : "light");
  }

  // áp dụng trạng thái đã lưu
  const saved = localStorage.getItem(key);
  if (saved === "dark") apply("dark");

  // gắn event cho nút
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      apply(html.classList.contains("dark") ? "light" : "dark");
    });
  }
})();

// ===== LAYOUT TOGGLE: mặc định dọc, bấm để chuyển ngang =====
(function () {
  const key = "dashboard-layout";
  const body = document.body;

  function syncButton(mode) {
    const btn = document.getElementById("layout-toggle");
    if (!btn) return;
    btn.textContent = mode === "horizontal" ? "↕ Vertical View" : "↔ Horizontal View";
  }

  function apply(mode) {
    const isHorizontal = mode === "horizontal";
    body.classList.toggle("layout-horizontal", isHorizontal);
    localStorage.setItem(key, isHorizontal ? "horizontal" : "vertical");
    syncButton(isHorizontal ? "horizontal" : "vertical");
  }

  const saved = localStorage.getItem(key);
  apply(saved === "horizontal" ? "horizontal" : "vertical");

  const btn = document.getElementById("layout-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = body.classList.contains("layout-horizontal") ? "vertical" : "horizontal";
      apply(next);
    });
  }
})();

// ===== VISUAL STYLE TOGGLE: Fresh Clinic -> Soft Sage -> Ocean Blue =====
(function () {
  const key = "dashboard-style";
  const html = document.documentElement;
  const body = document.body;
  const MODES = ["fresh", "youth", "neon"];

  function syncButton(mode) {
    const btn = document.getElementById("style-toggle");
    if (!btn) return;
    if (mode === "youth") {
      btn.textContent = "Palette: Soft Sage";
    } else if (mode === "neon") {
      btn.textContent = "Palette: Ocean Blue";
    } else {
      btn.textContent = "Palette: Fresh Clinic";
    }
  }

  function apply(mode) {
    const next = MODES.includes(mode) ? mode : "fresh";
    html.classList.remove("style-youth", "style-neon");
    body.classList.remove("style-youth", "style-neon");
    if (next === "youth") {
      html.classList.add("style-youth");
      body.classList.add("style-youth");
    }
    if (next === "neon") {
      html.classList.add("style-neon");
      body.classList.add("style-neon");
    }
    localStorage.setItem(key, next);
    syncButton(next);
  }

  const saved = localStorage.getItem(key);
  apply(MODES.includes(saved) ? saved : "fresh");

  const btn = document.getElementById("style-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = html.classList.contains("style-neon")
        ? "neon"
        : (html.classList.contains("style-youth") ? "youth" : "fresh");
      const currentIdx = MODES.indexOf(current);
      const next = MODES[(currentIdx + 1) % MODES.length];
      apply(next);
    });
  }
})();


document.addEventListener("DOMContentLoaded", () => {
  const requestLinkedFilter = (key, value) => {
    window.dispatchEvent(new CustomEvent("dashboard:linked-filter", { detail: { key, value } }));
  };

  // Danh sách các biểu đồ
  const charts = [
    { id: "chart1", title: "", type: "bar" },
    { id: "chart2", title: "", type: "genderRate" },
    { id: "chart3", title: "", type: "groupedBar" },
    { id: "chart4", title: "", type: "stackedBar" },
    { id: "chart5", title: "", type: "cholesterolBar" },
    { id: "chart6", title: "", type: "boxPlot" },
    { id: "chart7", title: "", type: "familyHistoryRate" },
    { id: "chart8", title: "", type: "histogram" }
  ];

  const VIZ = {
    diseaseYes: "#D65E47",
    diseaseNo: "#218F8B",
    genderMale: "#218F8B",
    genderFemale: "#D65E47",
    cohortA: "#D65E47",
    cohortB: "#218F8B"
  };

  // ============ HÀM VẼ – GIỮ NGUYÊN LOGIC, CHỈ CHỈNH TOOLTIP CHUNG ============

  // Hàm vẽ biểu đồ cột theo nhóm tuổi (Domain 1)
  function drawBarChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
    const container = d3.select(`#${containerId}`);
    if (container.empty() || !data?.length) return;

    let filteredData = data.filter(d => d.Age !== null && d.Age !== undefined && String(d.Age).trim() !== "" && Number.isFinite(Number(d.Age)) && ["Yes", "No"].includes(d["Heart Disease Status"]));
    if (ageFilter !== "all") {
      filteredData = filteredData.filter(d => {
        const age = +d.Age;
        if (ageFilter === "<16") return age < 16;
        if (ageFilter === ">80") return age >= 80;
        const [min, max] = ageFilter.split("-").map(Number);
        return age >= min && age < max;
      });
    }
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(d => d["Heart Disease Status"] === statusFilter);
    }

    const ageBins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
    const ageLabels = ["<16", "16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80", "80+"];

    const getAgeGroup = (age) => {
      if (age < 16) return "<16";
      if (age >= 80) return "80+";
      for (let i = 0; i < ageBins.length - 1; i++) {
        if (age >= ageBins[i] && age < ageBins[i + 1]) {
          return `${ageBins[i]}-${ageBins[i + 1]}`;
        }
      }
      return "80+";
    };

    const chartRows = filteredData.map(d => ({
      ...d,
      Age: Number(d.Age),
      AgeGroup: getAgeGroup(Number(d.Age))
    }));

    const groupedData = d3.rollup(
      chartRows.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"])),
      v => v.length,
      d => d.AgeGroup,
      d => d["Heart Disease Status"]
    );

    const processedData = [];
    ageLabels.forEach(ageGroup => {
      const statusMap = groupedData.get(ageGroup) || new Map();
      processedData.push({
        ageGroup,
        Yes: statusMap.get("Yes") || 0,
        No: statusMap.get("No") || 0,
        Total: (statusMap.get("Yes") || 0) + (statusMap.get("No") || 0)
      });
    });
    processedData.forEach(d => {
      d.yesShare = d.Total ? (d.Yes / d.Total) * 100 : NaN;
    });

    const width = 400;
    const height = 340;
    const margin = { top: 30, right: 40, bottom: 80, left: 40 };

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("class", "bar_chart-container");

    const x = d3.scaleBand()
      .domain(ageLabels)
      .range([margin.left, width - margin.right])
      .paddingInner(0.2)
      .paddingOuter(0.1);

    const yMax = d3.max(processedData, d => Math.max(d.Yes, d.No));
    const y = d3.scaleLinear()
      .domain([0, yMax > 0 ? yMax : 1])
      .nice()
      .range([height - margin.bottom, margin.top]);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    svg.selectAll(`.bar-yes-${containerId}`)
      .data(processedData)
      .enter()
      .append("rect")
      .attr("class", `bar bar-yes-${containerId}`)
      .attr("x", d => x(d.ageGroup))
      .attr("y", d => y(d.Yes))
      .attr("width", x.bandwidth() / 2)
      .attr("height", d => height - margin.bottom - y(d.Yes))
      .attr("fill", VIZ.diseaseYes)
      .attr("opacity", 1)
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", d => `Filter all charts to age group ${d.ageGroup}`)
      .on("click", (_, d) => requestLinkedFilter("age", d.ageGroup === "80+" ? ">80" : d.ageGroup))
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          requestLinkedFilter("age", d.ageGroup === "80+" ? ">80" : d.ageGroup);
        }
      })
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Age group: ${d.ageGroup}<br>Status Yes: ${d.Yes}<br>Valid group n: ${d.Total}<br>Observed Yes share: ${Number.isFinite(d.yesShare) ? `${d.yesShare.toFixed(1)}%` : "—"}`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    svg.selectAll(`.bar-no-${containerId}`)
      .data(processedData)
      .enter()
      .append("rect")
      .attr("class", `bar bar-no-${containerId}`)
      .attr("x", d => x(d.ageGroup) + x.bandwidth() / 2)
      .attr("y", d => y(d.No))
      .attr("width", x.bandwidth() / 2)
      .attr("height", d => height - margin.bottom - y(d.No))
      .attr("fill", VIZ.diseaseNo)
      .attr("opacity", 1)
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", d => `Filter all charts to age group ${d.ageGroup}`)
      .on("click", (_, d) => requestLinkedFilter("age", d.ageGroup === "80+" ? ">80" : d.ageGroup))
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          requestLinkedFilter("age", d.ageGroup === "80+" ? ">80" : d.ageGroup);
        }
      })
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Age group: ${d.ageGroup}<br>Status No: ${d.No}<br>Valid group n: ${d.Total}<br>Observed Yes share: ${Number.isFinite(d.yesShare) ? `${d.yesShare.toFixed(1)}%` : "—"}`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    svg.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("font-size", "7px")
      .attr("transform", "rotate(-45)")
      .style("text-anchor", "end")
      .attr("dx", "-0.8em")
      .attr("dy", "0.15em");

    svg.append("g")
      .attr("class", "y-axis")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y))
      .selectAll("text")
      .style("font-size", "7px");

    svg.append("text")
      .attr("class", "axis-label x-label")
      .attr("x", width / 2)
      .attr("y", height - margin.bottom + 30)
      .style("font-size", "8px")
      .style("text-anchor", "middle")
      .text("Age Group");

    svg.append("text")
      .attr("class", "axis-label y-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", margin.left - 30)
      .style("font-size", "8px")
      .style("text-anchor", "middle")
      .text("Number of Records");

    svg.append("text")
      .attr("x", width / 2)
      .attr("y", margin.top / 2)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ tròn (Domain 2)
  function drawGenderRateChart(containerId, rows) {
    return window.ChartCommon.renderRateChart(`#${containerId}`, rows, {
      groupField: "Gender",
      order: ["Male", "Female"],
      groupLabel: "Recorded gender",
      title: "Observed Status=Yes share by recorded gender",
      subtitle: "Points show recorded Yes share; whiskers show pointwise 95% Wilson intervals",
      axisLabel: "Recorded Status=Yes share (%)",
      note: "Share = records marked Yes / valid gender and outcome records. Intervals are nominal, pointwise and unadjusted; results describe this course file.",
      width: 560,
      height: 400,
      rowHeight: 68,
      margin: { top: 28, right: 132, bottom: 62, left: 104 },
      maxShare: 0.3,
      includeTable: false,
      onGroupSelect: (label) => requestLinkedFilter("gender", label)
    });
  }

  // Hàm vẽ biểu đồ cột nhóm (Domain 3)
  function drawGroupedBarChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
    const container = d3.select(`#${containerId}`);
    if (container.empty() || !data?.length) return;

    let filteredData = data;
    if (ageFilter !== "all") {
      filteredData = filteredData.filter(d => {
        const age = +d.Age;
        if (ageFilter === "<16") return age < 16;
        if (ageFilter === ">80") return age >= 80;
        const [min, max] = ageFilter.split("-").map(Number);
        return age >= min && age < max;
      });
    }
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(d => d["Heart Disease Status"] === statusFilter);
    }

    const originalData = d3.rollup(
      filteredData.filter(d => (d.Smoking === "Yes" || d.Smoking === "No") && ["Yes", "No"].includes(d["Heart Disease Status"])),
      v => ({
        Yes: v.filter(d => d["Heart Disease Status"] === "Yes").length,
        No: v.filter(d => d["Heart Disease Status"] === "No").length
      }),
      d => d.Smoking
    );

    const currentData = Array.from(originalData, ([smoking, counts]) => ({
      Smoking: smoking,
      ...counts,
      Total: counts.Yes + counts.No
    })).sort((a, b) => {
      const order = ["Yes", "No"];
      return order.indexOf(a.Smoking) - order.indexOf(b.Smoking);
    });

    const margin = { top: 30, right: 70, bottom: 80, left: 70 };
    const width = 400 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 400)
      .attr("height", 340)
      .attr("class", "grouped_bar_chart-container");

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    if (currentData.length === 0 || currentData.every(d => d.Total === 0)) {
      g.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("Không có dữ liệu hợp lệ để hiển thị.");
      return;
    }

    const x0 = d3.scaleBand().padding(0.2).range([0, width]);
    const x1 = d3.scaleBand().padding(0.05);
    const y = d3.scaleLinear().range([height, 0]);
    const color = d3.scaleOrdinal().domain(["Yes", "No"]).range([VIZ.diseaseYes, VIZ.diseaseNo]);
    const keys = ["Yes", "No"];

    x0.domain(currentData.map(d => d.Smoking));
    x1.domain(keys).range([0, x0.bandwidth()]);
    y.domain([0, d3.max(currentData, d => Math.max(d.Yes, d.No))]).nice();

    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y).tickSize(-width).tickFormat("").ticks(10))
      .selectAll("line")
      .attr("stroke", "#ccc")
      .attr("stroke-dasharray", "2,2")
      .filter(function (d) { return d > 0; });

    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x0).tickFormat(d => (d === "Yes" ? "Yes" : "No")))
      .append("text")
      .attr("x", width / 2)
      .attr("y", 30)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Smoking Status");

    g.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(y).tickFormat(d3.format(".0f")))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -50)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Number of Records");

    g.selectAll(".bar-group")
      .data(currentData)
      .join("g")
      .attr("class", "bar-group")
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", d => `Filter all charts to smoking group ${d.Smoking === "Yes" ? "Yes" : "No"}`)
      .attr("transform", d => `translate(${x0(d.Smoking)},0)`)
      .on("click", (event, d) => {
        event.stopPropagation();
        requestLinkedFilter("smoking", d.Smoking);
      })
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          requestLinkedFilter("smoking", d.Smoking);
        }
      })
      .selectAll("rect")
      .data(d => keys.map(key => ({ key, value: d[key], total: d.Total, smoking: d.Smoking })))
      .join("rect")
      .attr("x", d => x1(d.key))
      .attr("y", d => y(d.value))
      .attr("width", x1.bandwidth())
      .attr("height", d => height - y(d.value))
      .attr("fill", d => color(d.key))
      .attr("opacity", 1)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        g.selectAll("rect").filter(e => e !== d).attr("opacity", 0.3);
        const withinGroup = d.total ? ((d.value / d.total) * 100).toFixed(1) : "—";
        const yesShare = d.total ? ((d.key === "Yes" ? d.value : d.total - d.value) / d.total * 100).toFixed(1) : "—";
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Smoking group: ${d.smoking}<br/>Outcome: ${d.key}<br/>Count: ${d.value}<br/>Group n: ${d.total}<br/>Within-group share: ${withinGroup}%<br/>Observed Yes share: ${yesShare}%`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function () {
        g.selectAll("rect").attr("opacity", 1);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    svg.append("text")
      .attr("x", 440 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ cột xếp chồng (Domain 4)
  function drawStackedBarChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
    const container = d3.select(`#${containerId}`);
    if (container.empty() || !data?.length) return;

    let filteredData = data;
    if (ageFilter !== "all") {
      filteredData = filteredData.filter(d => {
        const age = +d.Age;
        if (ageFilter === "<16") return age < 16;
        if (ageFilter === ">80") return age >= 80;
        const [min, max] = ageFilter.split("-").map(Number);
        return age >= min && age < max;
      });
    }
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(d => d["Heart Disease Status"] === statusFilter);
    }

    const originalData = d3.rollup(
      filteredData.filter(d => ["High", "Medium", "Low"].includes(d["Exercise Habits"]) && ["Yes", "No"].includes(d["Heart Disease Status"])),
      v => ({
        Yes: v.filter(d => d["Heart Disease Status"] === "Yes").length,
        No: v.filter(d => d["Heart Disease Status"] === "No").length
      }),
      d => d["Exercise Habits"]
    );

    const currentData = Array.from(originalData, ([exercise, counts]) => ({
      Exercise: exercise,
      ...counts,
      Total: counts.Yes + counts.No
    })).sort((a, b) => {
      const order = ["High", "Medium", "Low"];
      return order.indexOf(a.Exercise) - order.indexOf(b.Exercise);
    });

    const margin = { top: 30, right: 70, bottom: 80, left: 70 };
    const width = 430 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 430)
      .attr("height", 340)
      .attr("class", "stacked_bar_chart-container");

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    if (currentData.length === 0 || currentData.every(d => d.Total === 0)) {
      g.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("Không có dữ liệu hợp lệ để hiển thị.");
      return;
    }

    const x = d3.scaleBand().padding(0.2).range([0, width]);
    const y = d3.scaleLinear().range([height, 0]);
    const color = d3.scaleOrdinal().domain(["Yes", "No"]).range([VIZ.diseaseYes, VIZ.diseaseNo]);
    const keys = ["Yes", "No"];

    x.domain(currentData.map(d => d.Exercise));
    y.domain([0, d3.max(currentData, d => d.Total)]).nice();

    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y).tickSize(-width).tickFormat("").ticks(10))
      .selectAll("line")
      .attr("stroke", "#ccc")
      .attr("stroke-dasharray", "2,2")
      .filter(function (d) { return d > 0; });

    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).tickFormat(d => d))
      .append("text")
      .attr("x", width / 2 - 40)
      .attr("y", 40)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Exercise Habits");

    g.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(y).tickFormat(d3.format(".0f")))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -50)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Number of Records");

    const stack = d3.stack().keys(keys)(currentData);
    g.selectAll(".serie")
      .data(stack)
      .join("g")
      .attr("fill", d => color(d.key))
      .selectAll("rect")
      .data(d => d)
      .join("rect")
      .attr("x", d => x(d.data.Exercise) + (x.bandwidth() - x.bandwidth() * 0.5) / 2)
      .attr("y", d => y(d[1]))
      .attr("height", d => y(d[0]) - y(d[1]))
      .attr("width", x.bandwidth() * 0.5)
      .attr("opacity", 1)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        const key = d3.select(this.parentNode).datum().key;
        const count = d[1] - d[0];
        const withinGroup = d.data.Total ? ((count / d.data.Total) * 100).toFixed(1) : "—";
        const yesShare = d.data.Total ? ((key === "Yes" ? count : d.data.Total - count) / d.data.Total * 100).toFixed(1) : "—";
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Exercise group: ${d.data.Exercise}<br/>Outcome: ${key}<br/>Count: ${count}<br/>Group n: ${d.data.Total}<br/>Within-group share: ${withinGroup}%<br/>Observed Yes share: ${yesShare}%`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function () {
        d3.selectAll("rect").attr("opacity", 1);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    svg.append("text")
      .attr("x", 430 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ cột cholesterol (Domain 5)
  function drawCholesterolBarChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
    const container = d3.select(`#${containerId}`);
    if (container.empty() || !data?.length) return;

    let filteredData = data;
    if (ageFilter !== "all") {
      filteredData = filteredData.filter(d => {
        const age = +d.Age;
        if (ageFilter === "<16") return age < 16;
        if (ageFilter === ">80") return age >= 80;
        const [min, max] = ageFilter.split("-").map(Number);
        return age >= min && age < max;
      });
    }
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(d => d["Heart Disease Status"] === statusFilter);
    }

    filteredData = filteredData
      .filter(d => d["Cholesterol Level"] !== null && d["Cholesterol Level"] !== undefined && String(d["Cholesterol Level"]).trim() !== "" && Number.isFinite(Number(d["Cholesterol Level"])) && ["Yes", "No"].includes(d["Heart Disease Status"]))
      .map(d => ({ ...d, "Cholesterol Level": Number(d["Cholesterol Level"]) }));

    const avgData = d3.rollups(
      filteredData,
      v => ({
        avg: d3.mean(v, d => d["Cholesterol Level"]),
        sd: d3.deviation(v, d => d["Cholesterol Level"]),
        n: v.length
      }),
      d => d["Heart Disease Status"]
    ).map(([status, stats]) => ({ status, ...stats }))
      .sort((a, b) => ["Yes", "No"].indexOf(a.status) - ["Yes", "No"].indexOf(b.status));

    const margin = { top: 30, right: 60, bottom: 60, left: 60 };
    const width = 330 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 330)
      .attr("height", 340)
      .attr("class", "cholesterol_bar_chart-container");

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    if (avgData.length === 0 || avgData.every(d => d.avg === 0 || isNaN(d.avg))) {
      g.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("Không có dữ liệu hợp lệ để hiển thị.");
      return;
    }

    const x = d3.scaleBand().domain(avgData.map(d => d.status)).range([0, width]).padding(0.4);
    const y = d3.scaleLinear().domain([0, d3.max(avgData, d => d.avg)]).nice().range([height, 0]);

    g.selectAll("rect")
      .data(avgData)
      .enter().append("rect")
      .attr("x", d => x(d.status))
      .attr("y", d => y(d.avg))
      .attr("width", x.bandwidth())
      .attr("height", d => height - y(d.avg))
      .attr("fill", d => d.status === "Yes" ? VIZ.diseaseYes : VIZ.diseaseNo)
      .attr("opacity", 1)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Recorded status label: ${d.status}<br>Mean recorded cholesterol: ${d.avg.toFixed(1)} (unit undocumented)<br>Sample SD: ${Number.isFinite(d.sd) ? d.sd.toFixed(1) : "—"} (raw values)<br>Valid measurements n: ${d.n}`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .append("text")
      .attr("x", width / 2)
      .attr("y", 40)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Heart Disease Status");

    g.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(y))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -40)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Mean recorded cholesterol");

    svg.append("text")
      .attr("x", 330 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ box plot (Domain 6)
  function drawBoxPlotChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
    const container = d3.select(`#${containerId}`);
    if (container.empty() || !data?.length) return;

    let filteredData = data;
    if (ageFilter !== "all") {
      filteredData = filteredData.filter(d => {
        const age = +d.Age;
        if (ageFilter === "<16") return age < 16;
        if (ageFilter === ">80") return age >= 80;
        const [min, max] = ageFilter.split("-").map(Number);
        return age >= min && age < max;
      });
    }
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(d => d["Heart Disease Status"] === statusFilter);
    }

    filteredData = filteredData
      .filter(d => d.BMI !== null && d.BMI !== undefined && String(d.BMI).trim() !== "" && Number.isFinite(Number(d.BMI)) && ["Yes", "No"].includes(d["Heart Disease Status"]))
      .map(d => ({ ...d, BMI: Number(d.BMI), status: d["Heart Disease Status"] }));

    const groupedData = d3.group(filteredData, d => d.status);
    const statuses = ["No", "Yes"];
    const boxData = statuses.map(status => {
      const values = groupedData.get(status)?.map(d => d.BMI).sort(d3.ascending) || [];
      const q1 = d3.quantile(values, 0.25);
      const median = d3.quantile(values, 0.5);
      const q3 = d3.quantile(values, 0.75);
      const iqr = q3 - q1;
      const lowerFence = q1 - 1.5 * iqr;
      const upperFence = q3 + 1.5 * iqr;
      const inliers = values.filter(v => v >= lowerFence && v <= upperFence);
      const min = d3.min(inliers) ?? d3.min(values);
      const max = d3.max(inliers) ?? d3.max(values);
      const outliers = values.filter(v => v < lowerFence || v > upperFence);
      return { status, q1, median, q3, min, max, outliers, values, n: values.length };
    });

    const margin = { top: 30, right: 60, bottom: 60, left: 60 };
    const width = 430 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 430)
      .attr("height", 340)
      .attr("class", "box_plot_chart-container");

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    if (boxData.every(d => d.values.length === 0)) {
      g.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("Không có dữ liệu hợp lệ để hiển thị.");
      return;
    }

    const x = d3.scaleBand().domain(statuses).range([0, width]).padding(0.4);
    const y = d3.scaleLinear()
      .domain([d3.min(boxData, d => d.min) - 2, d3.max(boxData, d => d.max) + 2])
      .nice().range([height, 0]);

    const boxWidth = x.bandwidth() * 0.8;

    boxData.forEach(d => {
      if (d.values.length === 0) return;

      const xPos = x(d.status);

      g.append("line")
        .attr("x1", xPos + boxWidth / 2).attr("x2", xPos + boxWidth / 2)
        .attr("y1", y(d.min)).attr("y2", y(d.max))
        .attr("stroke", "black").attr("stroke-width", 1);

      g.append("line")
        .attr("x1", xPos + boxWidth * 0.25).attr("x2", xPos + boxWidth * 0.75)
        .attr("y1", y(d.min)).attr("y2", y(d.min))
        .attr("stroke", "black").attr("stroke-width", 1);

      g.append("line")
        .attr("x1", xPos + boxWidth * 0.25).attr("x2", xPos + boxWidth * 0.75)
        .attr("y1", y(d.max)).attr("y2", y(d.max))
        .attr("stroke", "black").attr("stroke-width", 1);

      g.append("rect")
        .attr("x", xPos).attr("y", y(d.q3))
        .attr("width", boxWidth).attr("height", y(d.q1) - y(d.q3))
        .attr("fill", d.status === "Yes" ? VIZ.diseaseYes : VIZ.diseaseNo)
        .attr("opacity", 1)
        .on("mouseover", function (event) {
          d3.select(this).attr("opacity", 1);
          tooltip.style("opacity", 1)
            .html(`Outcome status: ${d.status}<br>Median BMI: ${d.median.toFixed(1)}<br>Q1–Q3: ${d.q1.toFixed(1)}–${d.q3.toFixed(1)}<br>Whiskers: ${d.min.toFixed(1)}–${d.max.toFixed(1)}<br>Potential outliers (1.5×IQR rule): ${d.outliers.length}<br>Valid measurements n: ${d.n}`)
            .style("left", (event.pageX + 5) + "px")
            .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function () {
          d3.select(this).attr("opacity", 1);
          tooltip.style("opacity", 0);
        });

      g.append("line")
        .attr("x1", xPos).attr("x2", xPos + boxWidth)
        .attr("y1", y(d.median)).attr("y2", y(d.median))
        .attr("stroke", "black").attr("stroke-width", 1.5);

      if (d.outliers.length > 0) {
        g.selectAll(`.outlier-${d.status}-${containerId}`)
          .data(d.outliers)
          .enter().append("circle")
          .attr("cx", xPos + boxWidth / 2)
          .attr("cy", v => y(v)).attr("r", 2)
          .attr("fill", d.status === "Yes" ? VIZ.diseaseYes : VIZ.diseaseNo)
          .attr("opacity", 0.6)
          .on("mouseover", function (event, v) {
            d3.select(this).attr("opacity", 1);
            tooltip.style("opacity", 1)
              .html(`Outcome status: ${d.status}<br>Potential outlier under 1.5×IQR rule: BMI ${v.toFixed(1)}<br>Group n: ${d.n}`)
              .style("left", (event.pageX + 5) + "px")
              .style("top", (event.pageY - 10) + "px");
          })
          .on("mouseout", function () {
            d3.select(this).attr("opacity", 0.6);
            tooltip.style("opacity", 0);
          });
      }
    });

    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).tickFormat(d => d))
      .append("text")
      .attr("x", width / 2 - 20)
      .attr("y", 50)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Heart Disease Status");

    g.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(y).ticks(5))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -30)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("BMI");

    svg.append("text")
      .attr("x", 430 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ tròn theo tiền sử gia đình (Domain 7)
  function drawFamilyHistoryRateChart(containerId, rows) {
    return window.ChartCommon.renderRateChart(`#${containerId}`, rows, {
      groupField: "Family Heart Disease",
      order: ["Yes", "No"],
      groupLabel: "Recorded family history",
      title: "Observed Status=Yes share by recorded family history",
      subtitle: "Points show recorded Yes share; whiskers show pointwise 95% Wilson intervals",
      axisLabel: "Recorded Status=Yes share (%)",
      note: "Share = records marked Yes / valid family-history and outcome records. Intervals are nominal, pointwise and unadjusted; results describe this course file.",
      width: 560,
      height: 400,
      rowHeight: 68,
      margin: { top: 28, right: 132, bottom: 62, left: 104 },
      maxShare: 0.3,
      includeTable: false
    });
  }

  // Hàm vẽ biểu đồ histogram (Domain 8)
  function drawHistogramChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
    const container = d3.select(`#${containerId}`);
    if (container.empty() || !data?.length) return;

    let filteredData = data;
    if (ageFilter !== "all") {
      filteredData = filteredData.filter(d => {
        const age = +d.Age;
        if (isNaN(age)) return false;
        if (ageFilter === "<16") return age < 16;
        if (ageFilter === ">80") return age >= 80;
        const [min, max] = ageFilter.split("-").map(Number);
        return age >= min && age < max;
      });
    }
    if (statusFilter !== "all") {
      filteredData = filteredData.filter(d => d["Heart Disease Status"] === statusFilter);
    }

    filteredData = filteredData
      .filter(d => d.Gender === "Male" || d.Gender === "Female")
      .map(d => ({
        Gender: d.Gender,
        Cholesterol: +d["Cholesterol Level"]
      }))
      .filter(d => !isNaN(d.Cholesterol) && d.Cholesterol > 0);

    const margin = { top: 30, right: 50, bottom: 60, left: 50 };
    const width = 490 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 490)
      .attr("height", 340)
      .attr("class", "histogram_chart-container");

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    if (filteredData.length === 0) {
      g.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("Không có dữ liệu hợp lệ để hiển thị.");
      return;
    }

    const aboveRangeCounts = {
      Male: filteredData.filter(d => d.Gender === "Male" && d.Cholesterol > 320).length,
      Female: filteredData.filter(d => d.Gender === "Female" && d.Cholesterol > 320).length
    };
    const chartableData = filteredData.filter(d => d.Cholesterol <= 320);
    if (!chartableData.length) {
      g.append("text").attr("x", width / 2).attr("y", height / 2)
        .attr("text-anchor", "middle").text("No valid measurements fall within the plotted range (≤320).");
      return;
    }

    const rawExtent = d3.extent(chartableData, d => d.Cholesterol);
    const binWidth = 10;
    const domainStart = rawExtent[0] >= 320 ? 310 : Math.floor(rawExtent[0] / binWidth) * binWidth;
    const cholesterolExtent = [domainStart, 320];
    const thresholds = d3.range(domainStart, cholesterolExtent[1] + binWidth, binWidth);

    const maleData = chartableData.filter(d => d.Gender === "Male");
    const femaleData = chartableData.filter(d => d.Gender === "Female");
    const genderTotals = { Male: maleData.length, Female: femaleData.length };

    const maleBins = d3.histogram().value(d => d.Cholesterol).domain(cholesterolExtent).thresholds(thresholds)(maleData);
    const femaleBins = d3.histogram().value(d => d.Cholesterol).domain(cholesterolExtent).thresholds(thresholds)(femaleData);

    const binData = maleBins.map((maleBin, i) => ({
      x0: maleBin.x0,
      x1: maleBin.x1,
      Male: maleBin.length,
      Female: femaleBins[i].length
    }));

    const groups = ["Male", "Female"];
    const color = d3.scaleOrdinal().domain(groups).range([VIZ.genderMale, VIZ.genderFemale]);

    const x0 = d3.scaleBand().domain(binData.map(d => d.x0)).range([0, width]).paddingInner(0.1);
    const x1 = d3.scaleBand().domain(groups).range([0, x0.bandwidth()]).padding(0.05);
    const y = d3.scaleLinear().domain([0, d3.max(binData, d => Math.max(d.Male, d.Female)) + 5]).nice().range([height, 0]);

    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x0)
        .tickFormat(d => `${d}-${d + binWidth}`)
        .tickValues(binData.filter((_, index) => index % Math.max(1, Math.ceil(binData.length / 8)) === 0).map(d => d.x0)))
      .selectAll("text")
      .style("font-size", "7px")
      .attr("transform", "rotate(-30)")
      .style("text-anchor", "end");

    g.append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(y).ticks(5))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -30)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .attr("font-size", "8px")
      .text("Number of Records");

    const barGroups = g.selectAll(".bar-group")
      .data(binData)
      .enter().append("g")
      .attr("class", "bar-group")
      .attr("transform", d => `translate(${x0(d.x0)},0)`);

    barGroups.selectAll("rect")
      .data(d => groups.map(gender => ({ key: gender, value: d[gender], x0: d.x0, x1: d.x1 })))
      .enter().append("rect")
      .attr("x", d => x1(d.key))
      .attr("y", d => y(d.value))
      .attr("width", x1.bandwidth())
      .attr("height", d => height - y(d.value))
      .attr("fill", d => color(d.key))
      .attr("opacity", 1)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 1);
        const groupN = genderTotals[d.key] || 0;
        const withinGenderShare = groupN ? ((d.value / groupN) * 100).toFixed(1) : "—";
        tooltip.style("opacity", 1)
          .html(`<strong>${d.key}</strong><br>Recorded-value bin: ${d.x0}–${d.x1} (physical unit undocumented)<br>Records in bin: ${d.value}<br>Valid ${d.key} measurements in plotted range n: ${groupN}<br>Within-range share: ${withinGenderShare}%<br>Above 320 and omitted from plot: ${aboveRangeCounts[d.key] || 0}`)
          .style("left", (event.pageX + 5) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);
        tooltip.style("opacity", 0);
      });

    svg.append("text")
      .attr("x", 490 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // ================== KPI helpers ==================
  const fmtInt = (n) => n.toLocaleString("en-US");
  const fmt1 = (n) => (isFinite(n) ? n.toFixed(1) : "—");

  function validNumericValues(rows, field) {
    return rows
      .map(row => {
        const raw = row[field];
        if (raw === null || raw === undefined || String(raw).trim() === "") return null;
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
      })
      .filter(value => value !== null);
  }

  // Wilson interval gives a more stable CI for proportions than naive normal approximation.
  function proportionCI(successes, total, z = 1.96) {
    if (!total || total <= 0) return { p: 0, low: 0, high: 0, width: 0 };
    const p = successes / total;
    const z2 = z * z;
    const denom = 1 + (z2 / total);
    const center = (p + (z2 / (2 * total))) / denom;
    const spread = (z / denom) * Math.sqrt((p * (1 - p) / total) + (z2 / (4 * total * total)));
    const low = Math.max(0, center - spread);
    const high = Math.min(1, center + spread);
    return { p, low, high, width: high - low };
  }

  // Newcombe hybrid-score interval combines separate Wilson limits.
  // It assumes independent, non-overlapping binomial cohorts.
  function riskDifferenceCI(successA, totalA, successB, totalB, z = 1.96) {
    if (!totalA || !totalB) {
      return { diff: NaN, low: NaN, high: NaN, valid: false };
    }
    const ciA = proportionCI(successA, totalA, z);
    const ciB = proportionCI(successB, totalB, z);
    const diff = ciA.p - ciB.p;
    const lowerSpread = Math.sqrt((ciA.p - ciA.low) ** 2 + (ciB.high - ciB.p) ** 2);
    const upperSpread = Math.sqrt((ciA.high - ciA.p) ** 2 + (ciB.p - ciB.low) ** 2);
    const low = diff - lowerSpread;
    const high = diff + upperSpread;
    return { diff, low, high, valid: Number.isFinite(low) && Number.isFinite(high) };
  }

  function matchAgeFilter(age, ageFilter) {
    if (ageFilter === "all") return true;
    if (age === null || age === undefined || String(age).trim() === "") return false;
    const value = +age;
    if (Number.isNaN(value)) return false;
    if (ageFilter === "<16") return value < 16;
    if (ageFilter === ">80") return value >= 80;
    const [min, max] = ageFilter.split("-").map(Number);
    return value >= min && value < max;
  }

  function normalizeSmoking(val) {
    if (val === "Smoker") return "Yes";
    if (val === "Non-Smoker") return "No";
    return val;
  }

  function getFilteredData(data, filters) {
    return data.filter(d => {
      const smoking = normalizeSmoking(d.Smoking);
      return (
        matchAgeFilter(d.Age, filters.age) &&
        (filters.gender === "all" || d.Gender === filters.gender) &&
        (filters.smoking === "all" || smoking === filters.smoking)
      );
    });
  }

  function updateKpis(filtered) {
    const total = filtered.length;
    const outcomeRows = filtered.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
    const yesCount = outcomeRows.filter(d => d["Heart Disease Status"] === "Yes").length;
    const rate = outcomeRows.length ? (yesCount / outcomeRows.length) * 100 : NaN;
    const cholVals = validNumericValues(filtered, "Cholesterol Level").filter(v => v > 0);
    const avgChol = cholVals.length ? d3.mean(cholVals) : NaN;

    const elTotal = document.getElementById("kpi-total");
    const elRate = document.getElementById("kpi-rate");
    const elRateN = document.getElementById("kpi-rate-n");
    const elChol = document.getElementById("kpi-chol");
    const elCholN = document.getElementById("kpi-chol-n");
    if (elTotal) elTotal.textContent = fmtInt(total);
    if (elRate) elRate.textContent = Number.isFinite(rate) ? fmt1(rate) + "%" : "—";
    if (elRateN) elRateN.textContent = `Known status n=${fmtInt(outcomeRows.length)}`;
    if (elChol) elChol.textContent = fmt1(avgChol);
    if (elCholN) elCholN.textContent = `Valid n=${fmtInt(cholVals.length)}`;
  }

  function setInsightCard(card, question, finding, evidence, caveat) {
    if (!card) return;
    const content = [
      ["insight-question", question],
      ["insight-finding", finding],
      ["insight-evidence", evidence],
      ["insight-caveat", caveat]
    ];
    card.replaceChildren();
    content.forEach(([className, text]) => {
      const line = document.createElement(className === "insight-finding" ? "strong" : "span");
      line.className = className;
      line.textContent = text;
      card.appendChild(line);
    });
  }

  function updateInsights(filtered) {
    const insight1 = document.getElementById("insight-1");
    const insight2 = document.getElementById("insight-2");
    const insight3 = document.getElementById("insight-3");

    if (!filtered.length) {
      setInsightCard(insight1, "Age pattern", "No records in this cohort.", "No numerator, denominator, or interval can be calculated.", "Broaden the filters to view the file's descriptive summaries.");
      setInsightCard(insight2, "Smoking comparison", "No records in this cohort.", "No group comparison is available.", "Broaden the filters to view the file's descriptive summaries.");
      setInsightCard(insight3, "Cholesterol comparison", "No records in this cohort.", "No valid measurements are available.", "Broaden the filters to view the file's descriptive summaries.");
      return;
    }

    const ageRows = filtered.filter(d =>
      d.Age !== null && d.Age !== undefined && String(d.Age).trim() !== "" && Number.isFinite(Number(d.Age)) && ["Yes", "No"].includes(d["Heart Disease Status"])
    );
    const byAge = d3.rollup(
      ageRows,
      v => {
        const yes = v.filter(d => d["Heart Disease Status"] === "Yes").length;
        return { n: v.length, yes, rate: v.length ? (yes / v.length) * 100 : 0 };
      },
      d => {
        const a = Number(d.Age);
        if (a < 16) return "<16";
        if (a >= 80) return "80+";
        const bins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
        for (let i = 0; i < bins.length - 1; i++) {
          if (a >= bins[i] && a < bins[i + 1]) return `${bins[i]}-${bins[i + 1]}`;
        }
        return "80+";
      }
    );

    const ageRanking = Array.from(byAge.entries()).sort((a, b) => b[1].rate - a[1].rate || b[1].n - a[1].n);
    const bestAge = ageRanking[0];
    const nextAge = ageRanking[1];

    const smokingRows = filtered.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]) && ["Yes", "No"].includes(normalizeSmoking(d.Smoking)));
    const smoker = smokingRows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
    const nonsmoker = smokingRows.filter(d => normalizeSmoking(d.Smoking) === "No");
    const smokerRate = smoker.length
      ? (smoker.filter(d => d["Heart Disease Status"] === "Yes").length / smoker.length) * 100
      : NaN;
    const nonSmokerRate = nonsmoker.length
      ? (nonsmoker.filter(d => d["Heart Disease Status"] === "Yes").length / nonsmoker.length) * 100
      : NaN;
    const smokerYes = smoker.filter(d => d["Heart Disease Status"] === "Yes").length;
    const nonSmokerYes = nonsmoker.filter(d => d["Heart Disease Status"] === "Yes").length;
    const smokingCI = riskDifferenceCI(smokerYes, smoker.length, nonSmokerYes, nonsmoker.length);

    const cholYes = validNumericValues(
      filtered.filter(d => d["Heart Disease Status"] === "Yes"),
      "Cholesterol Level"
    ).filter(value => value > 0);
    const cholNo = validNumericValues(
      filtered.filter(d => d["Heart Disease Status"] === "No"),
      "Cholesterol Level"
    ).filter(value => value > 0);

    const meanYes = cholYes.length ? d3.mean(cholYes) : NaN;
    const meanNo = cholNo.length ? d3.mean(cholNo) : NaN;
    const cholesterolGap = Number.isFinite(meanYes) && Number.isFinite(meanNo) ? meanYes - meanNo : NaN;

    if (bestAge) {
      const ci = proportionCI(bestAge[1].yes, bestAge[1].n);
      setInsightCard(
        insight1,
        "Age pattern · active cohort",
        `${bestAge[0]} has the highest observed Status=Yes share among the populated age bands (${bestAge[1].rate.toFixed(1)}%).`,
        `${bestAge[1].yes}/${bestAge[1].n} records · 95% Wilson CI ${(ci.low * 100).toFixed(1)}–${(ci.high * 100).toFixed(1)}%${nextAge ? ` · next band ${nextAge[0]}: ${nextAge[1].rate.toFixed(1)}% (gap ${(bestAge[1].rate - nextAge[1].rate).toFixed(2)} pp)` : ""}`,
        `Exploratory rank across ${ageRanking.length} populated bands; intervals are pointwise and unadjusted. This does not establish an age trend or causal relationship.`
      );
    } else {
      setInsightCard(insight1, "Age pattern · active cohort", "No valid age records.", "The age denominator is 0.", "Broaden the filters to view this summary.");
    }

    if (smoker.length && nonsmoker.length && smokingCI.valid) {
      const gap = smokerRate - nonSmokerRate;
      const crossesZero = smokingCI.low <= 0 && smokingCI.high >= 0;
      setInsightCard(
        insight2,
        "Smoking comparison · active cohort",
        `Recorded Status=Yes share difference: ${gap >= 0 ? "+" : ""}${gap.toFixed(1)} percentage points.`,
        `Smokers ${smokerYes}/${smoker.length} (${smokerRate.toFixed(1)}%) · non-smokers ${nonSmokerYes}/${nonsmoker.length} (${nonSmokerRate.toFixed(1)}%) · 95% Newcombe CI ${(smokingCI.low * 100).toFixed(1)} to ${(smokingCI.high * 100).toFixed(1)} pp`,
        `${crossesZero ? "Interval includes zero." : "Interval excludes zero."} Unadjusted and descriptive; sampling design is unknown.`
      );
    } else {
      setInsightCard(insight2, "Smoking comparison · active cohort", "Both smoking groups are needed.", `Smokers n=${smoker.length} · non-smokers n=${nonsmoker.length}`, "The difference interval is unavailable for an empty group.");
    }

    if (Number.isFinite(cholesterolGap)) {
      setInsightCard(
        insight3,
        "Cholesterol · active cohort",
        `Mean raw-value gap (Status Yes − No): ${cholesterolGap >= 0 ? "+" : ""}${cholesterolGap.toFixed(1)} (unit undocumented).`,
        `Status Yes ${meanYes.toFixed(1)} (n=${cholYes.length}) · Status No ${meanNo.toFixed(1)} (n=${cholNo.length}); physical unit undocumented`,
        "Uses non-missing measurements; no uncertainty interval is estimated for these means."
      );
    } else {
      setInsightCard(insight3, "Cholesterol · active cohort", "Both outcome groups need valid measurements.", `Status Yes n=${cholYes.length} · Status No n=${cholNo.length}`, "The mean difference is unavailable for an empty group.");
    }
  }

  function updateBenchmarks(filtered) {
    const elSample = document.getElementById("benchmark-sample");
    const elOutcomeShare = document.getElementById("benchmark-outcome-share");
    const elSmokingGap = document.getElementById("benchmark-smoking-gap");
    const elNote = document.getElementById("benchmark-note");

    if (!elSample || !elOutcomeShare || !elSmokingGap || !elNote) return;

    if (!filtered.length) {
      elSample.textContent = "0 records";
      elOutcomeShare.textContent = "-";
      elSmokingGap.textContent = "-";
      const elWidth = document.getElementById("benchmark-ci-width");
      if (elWidth) elWidth.textContent = "-";
      elNote.textContent = "No records match current filters. Widen the filters to view descriptive statistics.";
      return;
    }

    const total = filtered.length;
    const outcomeRows = filtered.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
    const yes = outcomeRows.filter(d => d["Heart Disease Status"] === "Yes").length;
    const observedShare = outcomeRows.length ? (yes / outcomeRows.length) * 100 : NaN;
    const observedShareCI = proportionCI(yes, outcomeRows.length);

    const smokers = outcomeRows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
    const nonsmokers = outcomeRows.filter(d => normalizeSmoking(d.Smoking) === "No");
    const smokerYes = smokers.filter(d => d["Heart Disease Status"] === "Yes").length;
    const nonSmokerYes = nonsmokers.filter(d => d["Heart Disease Status"] === "Yes").length;
    const smokerRate = smokers.length ? (smokerYes / smokers.length) * 100 : NaN;
    const nonSmokerRate = nonsmokers.length ? (nonSmokerYes / nonsmokers.length) * 100 : NaN;
    const smokingDifferenceCI = riskDifferenceCI(smokerYes, smokers.length, nonSmokerYes, nonsmokers.length);
    const smokingGap = Number.isFinite(smokerRate) && Number.isFinite(nonSmokerRate)
      ? smokerRate - nonSmokerRate
      : NaN;
    const ciWidthPct = outcomeRows.length ? observedShareCI.width * 100 : NaN;

    elSample.textContent = `${fmtInt(total)} records (${fmtInt(outcomeRows.length)} with known status label)`;
    elOutcomeShare.textContent = Number.isFinite(observedShare)
      ? `${observedShare.toFixed(1)}% (95% CI ${
        (observedShareCI.low * 100).toFixed(1)
      }–${(observedShareCI.high * 100).toFixed(1)}%)`
      : "Not available";
    elSmokingGap.textContent = smokingDifferenceCI.valid
      ? `${smokingGap.toFixed(1)} pp (smoker − non-smoker; 95% Newcombe-Wilson CI ${(smokingDifferenceCI.low * 100).toFixed(1)} to ${(smokingDifferenceCI.high * 100).toFixed(1)} pp)`
      : "Not available for one or both groups";
    const elWidth = document.getElementById("benchmark-ci-width");
    if (elWidth) elWidth.textContent = Number.isFinite(ciWidthPct) ? `${ciWidthPct.toFixed(1)} percentage points` : "Not available";
    const smokerText = Number.isFinite(smokerRate) ? `${smokerRate.toFixed(1)}% (n=${smokers.length})` : "not available";
    const nonSmokerText = Number.isFinite(nonSmokerRate) ? `${nonSmokerRate.toFixed(1)}% (n=${nonsmokers.length})` : "not available";
    elNote.textContent = `* Wilson/Newcombe-Wilson intervals assume independent binomial sampling. Descriptive, unadjusted comparison: smoker ${smokerText} vs non-smoker ${nonSmokerText}. The dataset sampling design and target population are undocumented.`;
  }

  function updateTrustPanel(fullData, filtered) {
    const elSource = document.getElementById("trust-source");
    const elCount = document.getElementById("trust-count");
    const elMissing = document.getElementById("trust-missing");
    const elUpdated = document.getElementById("trust-updated");
    const elNote = document.getElementById("trust-note");
    const elFieldQuality = document.getElementById("trust-field-quality");
    if (!elSource || !elCount || !elMissing || !elUpdated || !elNote) return;

    const totalFull = fullData.length || 0;
    const totalFiltered = filtered.length || 0;
    const outcomeField = "Heart Disease Status";
    const predictorFields = fullData.length
      ? Object.keys(fullData[0]).filter(field => field !== outcomeField)
      : [];
    const quality = predictorFields.map(field => {
      const missing = fullData.reduce((count, row) => {
        const value = row[field];
        return count + (value === undefined || value === null || String(value).trim() === "" ? 1 : 0);
      }, 0);
      return { field, missing, rate: totalFull ? (missing / totalFull) * 100 : 0 };
    }).sort((a, b) => b.missing - a.missing || a.field.localeCompare(b.field));
    const missingCells = quality.reduce((sum, item) => sum + item.missing, 0);
    const denominator = totalFull * predictorFields.length;
    const missingRate = denominator ? (missingCells / denominator) * 100 : 0;

    elSource.textContent = "project_heart_disease.csv";
    elCount.textContent = `${fmtInt(totalFiltered)} / ${fmtInt(totalFull)}`;
    elMissing.textContent = `${fmtInt(missingCells)} / ${fmtInt(denominator)} cells (${missingRate.toFixed(2)}%)`;
    elUpdated.textContent = new Date().toLocaleString("en-GB", { hour12: false });
    const knownOutcomes = fullData.filter(row => ["Yes", "No"].includes(row[outcomeField]));
    const outcomeYes = knownOutcomes.filter(row => row[outcomeField] === "Yes").length;
    const outcomeShare = knownOutcomes.length ? (outcomeYes / knownOutcomes.length) * 100 : NaN;
    const outcomeShareText = Number.isFinite(outcomeShare) ? `${outcomeShare.toFixed(1)}%` : "unavailable";
    elNote.replaceChildren();
    elNote.textContent =
      `This course file contains ${outcomeShareText} recorded Yes outcomes. Its original population, sampling design, outcome definition, and measurement units are undocumented; the share describes this file only.`;

    if (elFieldQuality) {
      const table = document.createElement("table");
      table.className = "quality-table";
      const caption = document.createElement("caption");
      caption.textContent = `Missing predictor values across ${fmtInt(totalFull)} source records`;
      table.appendChild(caption);
      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      ["Field", "Missing", "% records"].forEach(label => {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = label;
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);
      const tbody = document.createElement("tbody");
      quality.forEach(item => {
        const row = document.createElement("tr");
        [item.field, fmtInt(item.missing), `${item.rate.toFixed(2)}%`].forEach(value => {
          const td = document.createElement("td");
          td.textContent = value;
          row.appendChild(td);
        });
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
      elFieldQuality.replaceChildren(table);
    }
  }

  function buildAccessibleChartTable(chartId, rows) {
    const knownOutcome = rows.filter(row => ["Yes", "No"].includes(row["Heart Disease Status"]));
    if (!rows.length) {
      return { caption: "No valid records are available in the active cohort.", headers: [], rows: [] };
    }
    const getAgeBand = value => {
      if (value === null || value === undefined || String(value).trim() === "") return null;
      const age = Number(value);
      if (!Number.isFinite(age)) return null;
      if (age < 16) return "<16";
      if (age >= 80) return "80+";
      const lower = [16, 24, 32, 40, 48, 56, 64, 72];
      const start = lower.findIndex((min, index) => age >= min && age < (lower[index + 1] ?? 80));
      return start >= 0 ? `${lower[start]}-${lower[start] + 8}` : null;
    };
    const categorySummary = (field, categories, normalize = value => value) => {
      const values = categories.map(category => {
        const group = knownOutcome.filter(row => normalize(row[field]) === category);
        const yes = group.filter(row => row["Heart Disease Status"] === "Yes").length;
        const no = group.length - yes;
        const ci = proportionCI(yes, group.length);
        return [
          category,
          fmtInt(yes),
          fmtInt(no),
          group.length ? `${((yes / group.length) * 100).toFixed(1)}%` : "—",
          group.length ? `${(ci.low * 100).toFixed(1)}–${(ci.high * 100).toFixed(1)}%` : "—",
          fmtInt(group.length)
        ];
      });
      return { headers: ["Group", "Status Yes", "Status No", "Yes share", "Pointwise 95% Wilson CI", "Valid n"], rows: values };
    };
    const numericSummary = (field, byStatus, statistic) => ({
      headers: ["Outcome group", ...statistic.headers, "Valid n"],
      rows: ["Yes", "No"].map(status => {
        const values = validNumericValues(byStatus(status), field).filter(value => value > 0).sort(d3.ascending);
        return [status, ...statistic.values(values), fmtInt(values.length)];
      })
    });

    if (chartId === "chart1") {
      const bands = ["<16", "16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80", "80+"];
      const ageEligible = knownOutcome.filter(row => getAgeBand(row.Age));
      const grouped = d3.rollup(
        ageEligible,
        group => ({
          yes: group.filter(row => row["Heart Disease Status"] === "Yes").length,
          no: group.filter(row => row["Heart Disease Status"] === "No").length
        }),
        row => getAgeBand(row.Age)
      );
      return {
        caption: `Outcome counts by age band · valid age and outcome n=${fmtInt(ageEligible.length)} · Wilson intervals are nominal, pointwise, and unadjusted`,
        headers: ["Age band", "Status Yes", "Status No", "Observed Yes share", "Pointwise 95% Wilson CI", "Valid n"],
        rows: bands.map(band => {
          const values = grouped.get(band) || { yes: 0, no: 0 };
          const n = values.yes + values.no;
          const ci = proportionCI(values.yes, n);
          return [
            band,
            fmtInt(values.yes),
            fmtInt(values.no),
            n ? `${(values.yes / n * 100).toFixed(1)}%` : "—",
            n ? `${(ci.low * 100).toFixed(1)}–${(ci.high * 100).toFixed(1)}%` : "—",
            fmtInt(n)
          ];
        })
      };
    }
    if (chartId === "chart2") return { caption: "Observed Yes share by gender · Wilson intervals are nominal, pointwise, and unadjusted", ...categorySummary("Gender", ["Male", "Female"]) };
    if (chartId === "chart3") return { caption: "Outcome counts by smoking group · Wilson intervals are nominal, pointwise, and unadjusted", ...categorySummary("Smoking", ["Yes", "No"], normalizeSmoking) };
    if (chartId === "chart4") return { caption: "Outcome counts by exercise group · Wilson intervals are nominal, pointwise, and unadjusted", ...categorySummary("Exercise Habits", ["High", "Medium", "Low"]) };
    if (chartId === "chart5") {
      return {
        caption: `Mean recorded cholesterol value; physical unit undocumented · sample SD is descriptive; valid n is shown per outcome group`,
        ...numericSummary("Cholesterol Level", status => knownOutcome.filter(row => row["Heart Disease Status"] === status), {
          headers: ["Mean cholesterol (raw value)", "Sample SD (raw value)"],
          values: values => values.length
            ? [d3.mean(values).toFixed(1), Number.isFinite(d3.deviation(values)) ? d3.deviation(values).toFixed(1) : "—"]
            : ["—", "—"]
        })
      };
    }
    if (chartId === "chart6") {
      return {
        caption: `BMI distribution by outcome · active cohort n=${fmtInt(rows.length)}`,
        ...numericSummary("BMI", status => knownOutcome.filter(row => row["Heart Disease Status"] === status), {
          headers: ["Q1 BMI", "Median BMI", "Q3 BMI"],
          values: values => values.length
            ? [d3.quantile(values, 0.25).toFixed(1), d3.quantile(values, 0.5).toFixed(1), d3.quantile(values, 0.75).toFixed(1)]
            : ["—", "—", "—"]
        })
      };
    }
    if (chartId === "chart7") return { caption: "Observed Yes share by recorded family-history group · Wilson intervals are nominal, pointwise, and unadjusted", ...categorySummary("Family Heart Disease", ["Yes", "No"]) };
    if (chartId === "chart8") {
      const cholesterol = rows
        .filter(row => ["Male", "Female"].includes(row.Gender))
        .map(row => ({ gender: row.Gender, value: Number(row["Cholesterol Level"]) }))
        .filter(row => Number.isFinite(row.value) && row.value > 0);
      if (!cholesterol.length) return { caption: `Cholesterol counts by fixed-width bins of 10 recorded-value units; physical unit undocumented · active cohort n=${fmtInt(rows.length)}`, headers: ["Recorded-value bin", "Male", "Female"], rows: [] };
      const maleN = cholesterol.filter(row => row.gender === "Male").length;
      const femaleN = cholesterol.filter(row => row.gender === "Female").length;
      const chartable = cholesterol.filter(row => row.value <= 320);
      const bins = [];
      if (chartable.length) {
        const minimum = d3.min(chartable, row => row.value);
        const domainStart = minimum >= 320 ? 310 : Math.floor(minimum / 10) * 10;
        const thresholds = d3.range(domainStart, 321, 10);
        const histogram = d3.histogram().value(row => row.value).domain([domainStart, 320]).thresholds(thresholds);
        const maleBins = histogram(chartable.filter(row => row.gender === "Male"));
        const femaleBins = histogram(chartable.filter(row => row.gender === "Female"));
        maleBins.forEach((maleBin, index) => {
          const lower = maleBin.x0;
          const upper = maleBin.x1;
          const labelLower = Number.isInteger(lower) ? lower : lower.toFixed(1);
          const labelUpper = Number.isInteger(upper) ? upper : upper.toFixed(1);
          bins.push([`${labelLower}–${labelUpper}`, fmtInt(maleBin.length), fmtInt(femaleBins[index].length)]);
        });
      }
      const aboveRange = cholesterol.filter(row => row.value > 320);
      if (aboveRange.length) {
        bins.push(["Above 320 · outside plotted range", fmtInt(aboveRange.filter(row => row.gender === "Male").length), fmtInt(aboveRange.filter(row => row.gender === "Female").length)]);
      }
      return { caption: `Cholesterol counts by fixed-width bins of 10 recorded-value units; physical unit undocumented · valid male n=${fmtInt(maleN)}, female n=${fmtInt(femaleN)}; values above 320 are listed outside the plotted range`, headers: ["Recorded-value bin", "Male", "Female"], rows: bins };
    }
    return { caption: "Chart data", headers: ["Value"], rows: [] };
  }

  function renderAccessibleChartTable(rows) {
    const select = document.getElementById("accessible-chart-select");
    const target = document.getElementById("chart-data-table");
    if (!select || !target) return;
    const model = buildAccessibleChartTable(select.value, rows);
    target.replaceChildren();
    if (!model.rows.length) {
      const empty = document.createElement("p");
      empty.className = "chart-data-empty";
      empty.setAttribute("role", "status");
      empty.textContent = "No valid records are available for this chart in the active cohort.";
      target.appendChild(empty);
      return;
    }

    const table = document.createElement("table");
    table.className = "chart-data-table";
    const caption = document.createElement("caption");
    caption.textContent = model.caption;
    table.appendChild(caption);
    const thead = document.createElement("thead");
    const header = document.createElement("tr");
    model.headers.forEach(label => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      header.appendChild(th);
    });
    thead.appendChild(header);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    model.rows.forEach(values => {
      const row = document.createElement("tr");
      values.forEach((value, index) => {
        const cell = document.createElement(index === 0 ? "th" : "td");
        if (index === 0) cell.scope = "row";
        cell.textContent = value;
        row.appendChild(cell);
      });
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    target.appendChild(table);
  }

  function renderChartLegends() {
    const legends = {
      chart1: [
        { label: "Recorded Status: Yes", color: VIZ.diseaseYes },
        { label: "Recorded Status: No", color: VIZ.diseaseNo }
      ],
      chart3: [
        { label: "Recorded Status: Yes", color: VIZ.diseaseYes },
        { label: "Recorded Status: No", color: VIZ.diseaseNo }
      ],
      chart4: [
        { label: "Recorded Status: Yes", color: VIZ.diseaseYes },
        { label: "Recorded Status: No", color: VIZ.diseaseNo }
      ],
      chart5: [
        { label: "Recorded Status: Yes", color: VIZ.diseaseYes },
        { label: "Recorded Status: No", color: VIZ.diseaseNo }
      ],
      chart6: [
        { label: "Recorded Status: Yes", color: VIZ.diseaseYes },
        { label: "Recorded Status: No", color: VIZ.diseaseNo }
      ],
      chart8: [
        { label: "Male", color: VIZ.genderMale },
        { label: "Female", color: VIZ.genderFemale }
      ]
    };

    ["chart2", "chart7"].forEach(chartId => {
      document.querySelector(`#${chartId} .dashboard-legend`)?.remove();
    });

    Object.entries(legends).forEach(([chartId, items]) => {
      const chart = document.getElementById(chartId);
      const svg = chart?.querySelector("svg");
      if (!chart || !svg) return;

      const svgWidth = Number(svg.getAttribute("width"));
      const svgHeight = Number(svg.getAttribute("height"));
      if (svgWidth > 0 && svgHeight > 0) {
        svg.setAttribute("viewBox", `0 0 ${svgWidth} ${svgHeight}`);
        svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      }

      chart.querySelector(".dashboard-legend")?.remove();
      const legend = document.createElement("div");
      legend.className = "dashboard-legend";
      legend.setAttribute("aria-label", "Chart legend");
      items.forEach(item => {
        const entry = document.createElement("span");
        entry.className = "dashboard-legend-item";
        const swatch = document.createElement("span");
        swatch.className = "dashboard-legend-swatch";
        swatch.style.backgroundColor = item.color;
        swatch.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = item.label;
        entry.append(swatch, label);
        legend.appendChild(entry);
      });
      chart.insertBefore(legend, svg);
    });
  }

  function renderAll(data, filters) {
    const filtered = getFilteredData(data, filters);
    currentFilteredData = filtered;
    updateKpis(filtered);
    updateInsights(filtered);
    updateBenchmarks(filtered);
    updateTrustPanel(data, filtered);

    charts.forEach(chart => {
      const chartElement = document.getElementById(chart.id);
      if (!chartElement) return;
      chartElement.querySelector(".chart-empty-state")?.remove();
      if (!filtered.length) {
        chartElement.querySelectorAll("svg, .dashboard-legend, .chart-method-note").forEach(node => node.remove());
        const emptyState = document.createElement("p");
        emptyState.className = "chart-empty-state";
        emptyState.setAttribute("role", "status");
        emptyState.textContent = "No records match the active filters.";
        chartElement.appendChild(emptyState);
        return;
      }
      try {
        if (chart.type === "bar") {
          drawBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "genderRate") {
          drawGenderRateChart(chart.id, filtered);
        } else if (chart.type === "groupedBar") {
          drawGroupedBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "stackedBar") {
          drawStackedBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "cholesterolBar") {
          drawCholesterolBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "boxPlot") {
          drawBoxPlotChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "familyHistoryRate") {
          drawFamilyHistoryRateChart(chart.id, filtered);
        } else if (chart.type === "histogram") {
          drawHistogramChart(chart.id, filtered, chart.title, "all", "all");
        }
      } catch (error) {
        console.error(`Error drawing chart for ${chart.id}:`, error);
      }
    });

    renderChartLegends();
    renderAccessibleChartTable(filtered);

    // Accessibility baseline: mark each rendered chart SVG as an image with readable label.
    document.querySelectorAll(".chart").forEach(chartEl => {
      const titleEl = chartEl.querySelector("h3");
      const svgEl = chartEl.querySelector("svg");
      if (!svgEl) return;
      const title = titleEl ? titleEl.textContent.trim() : "Heart disease chart";
      const descriptions = {
        chart1: "Grouped bars show outcome counts by age band. The accessible chart table also provides within-band Yes shares and nominal pointwise Wilson intervals.",
        chart2: "A dot-and-whisker chart compares observed Yes outcome shares by recorded gender on a common percentage scale. Whiskers show nominal pointwise 95% Wilson intervals; labels show Yes counts and valid denominators.",
        chart3: "Grouped bars show outcome counts by smoking group. Tooltips and the accessible table provide valid denominators and nominal pointwise Wilson intervals.",
        chart4: "Stacked bars show outcome counts by exercise group. Tooltips and the accessible table provide valid denominators and nominal pointwise Wilson intervals.",
        chart5: "Bars compare mean cholesterol by recorded outcome. Tooltips and the accessible table provide valid n and sample standard deviation.",
        chart6: "Box plots show the BMI median, quartiles, 1.5 times interquartile-range whiskers, and potential outliers by recorded outcome. The accessible table provides quartiles and valid n.",
        chart7: "A dot-and-whisker chart compares observed Yes outcome shares by recorded family-history group on a common percentage scale. Whiskers show nominal pointwise 95% Wilson intervals; labels show Yes counts and valid denominators.",
        chart8: "Grouped bars show raw cholesterol record counts in fixed-width bins of 10 recorded-value units by recorded gender; physical unit undocumented. Tooltips show valid denominators and within-gender bin shares."
      };
      svgEl.setAttribute("role", "img");
      svgEl.setAttribute("aria-label", `${title}. ${descriptions[chartEl.id] || "An accessible data table is available from the chart data selector."}`);
    });

    updateStoryDraft(filtered);
  }

  function buildStorySteps(filtered) {
    if (!filtered.length) {
      return [{ chartId: "chart1", text: "No active cohort. Reset filters to generate story steps." }];
    }

    const known = filtered.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
    const summarizeShare = records => {
      const valid = records.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
      const yes = valid.filter(d => d["Heart Disease Status"] === "Yes").length;
      return { n: valid.length, yes, rate: valid.length ? yes / valid.length * 100 : NaN };
    };
    const shareText = summary => summary.n
      ? `${summary.rate.toFixed(1)}% (${summary.yes}/${summary.n})`
      : `not available (n=0)`;
    const numericText = values => values.length
      ? `${d3.mean(values).toFixed(1)} ± ${Number.isFinite(d3.deviation(values)) ? d3.deviation(values).toFixed(1) : "—"} (n=${values.length})`
      : "not available (n=0)";
    const boxText = values => values.length
      ? `median ${d3.median(values).toFixed(1)}, IQR ${d3.quantile(values, 0.25).toFixed(1)}–${d3.quantile(values, 0.75).toFixed(1)} (n=${values.length})`
      : "not available (n=0)";
    const storyAgeBand = value => {
      if (value === null || value === undefined || String(value).trim() === "") return null;
      const age = Number(value);
      if (!Number.isFinite(age)) return null;
      if (age < 16) return "<16";
      if (age >= 80) return "80+";
      const lower = [16, 24, 32, 40, 48, 56, 64, 72];
      const start = lower.findIndex((min, index) => age >= min && age < (lower[index + 1] ?? 80));
      return start >= 0 ? `${lower[start]}-${lower[start] + 8}` : null;
    };

    const overall = summarizeShare(known);
    const ageGroups = d3.rollup(
      known.filter(d => storyAgeBand(d.Age)),
      group => summarizeShare(group),
      d => storyAgeBand(d.Age)
    );
    const ageRanking = Array.from(ageGroups.entries())
      .map(([band, summary]) => ({ band, ...summary }))
      .sort((a, b) => b.rate - a.rate || b.n - a.n);
    const genderGroups = ["Male", "Female"].map(gender => ({ gender, ...summarizeShare(known.filter(d => d.Gender === gender)) }));
    const smokingGroups = ["Yes", "No"].map(smoking => ({ smoking, ...summarizeShare(known.filter(d => normalizeSmoking(d.Smoking) === smoking)) }));
    const exerciseGroups = ["High", "Medium", "Low"].map(exercise => ({ exercise, ...summarizeShare(known.filter(d => d["Exercise Habits"] === exercise)) }));
    const familyGroups = ["Yes", "No"].map(family => ({ family, ...summarizeShare(known.filter(d => d["Family Heart Disease"] === family)) }));

    const bmiYes = validNumericValues(known.filter(d => d["Heart Disease Status"] === "Yes"), "BMI");
    const bmiNo = validNumericValues(known.filter(d => d["Heart Disease Status"] === "No"), "BMI");
    const cholYes = validNumericValues(known.filter(d => d["Heart Disease Status"] === "Yes"), "Cholesterol Level").filter(v => v > 0);
    const cholNo = validNumericValues(known.filter(d => d["Heart Disease Status"] === "No"), "Cholesterol Level").filter(v => v > 0);
    const maleChol = validNumericValues(filtered.filter(d => d.Gender === "Male"), "Cholesterol Level").filter(v => v > 0);
    const femaleChol = validNumericValues(filtered.filter(d => d.Gender === "Female"), "Cholesterol Level").filter(v => v > 0);

    return [
      { chartId: "chart1", text: `Active cohort: ${filtered.length} records; overall recorded Status=Yes share ${shareText(overall)}. Highest age-band share: ${ageRanking.length ? `${ageRanking[0].band} ${shareText(ageRanking[0])}${ageRanking[1] ? `; next ${ageRanking[1].band} ${shareText(ageRanking[1])}` : ""}. Exploratory maximum across ${ageRanking.length} populated bands, not a confirmatory age effect.` : "unavailable because no valid ages are present."}` },
      { chartId: "chart2", text: `Observed Yes share by gender: Male ${shareText(genderGroups[0])}; Female ${shareText(genderGroups[1])}. Descriptive group summaries.` },
      { chartId: "chart3", text: `Observed Yes share by smoking: Yes ${shareText(smokingGroups[0])}; No ${shareText(smokingGroups[1])}. Unadjusted; no causal interpretation.` },
      { chartId: "chart4", text: `Observed Yes share by exercise: High ${shareText(exerciseGroups[0])}; Medium ${shareText(exerciseGroups[1])}; Low ${shareText(exerciseGroups[2])}.` },
      { chartId: "chart5", text: `Cholesterol mean ± sample SD by recorded status label (raw values; unit undocumented): Yes ${numericText(cholYes)}; No ${numericText(cholNo)}.` },
      { chartId: "chart6", text: `BMI distribution by outcome: Yes ${boxText(bmiYes)}; No ${boxText(bmiNo)}.` },
      { chartId: "chart7", text: `Observed Yes share by recorded family history: Yes ${shareText(familyGroups[0])}; No ${shareText(familyGroups[1])}.` },
      { chartId: "chart8", text: `Cholesterol mean ± sample SD by recorded gender (raw values; unit undocumented): Male ${numericText(maleChol)}; Female ${numericText(femaleChol)}.` }
    ];
  }

  function setStoryFocus(chartId) {
    const nodes = document.querySelectorAll(".chart");
    nodes.forEach(el => el.classList.remove("story-focus"));
    const target = document.getElementById(chartId);
    if (target) target.classList.add("story-focus");
  }

  function clearStoryFocus() {
    const nodes = document.querySelectorAll(".chart");
    nodes.forEach(el => el.classList.remove("story-focus"));
    document.body.classList.remove("story-stepping");
  }

  function renderStoryList() {
    const storyList = document.getElementById("story-list");
    if (!storyList) return;
    storyList.innerHTML = "";
    currentStorySteps.forEach((step, idx) => {
      const li = document.createElement("li");
      if (idx === storyIndex) li.classList.add("active");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "story-step-button";
      button.textContent = step.text;
      button.setAttribute("aria-label", `Step ${idx + 1} of ${currentStorySteps.length}: ${step.text}`);
      if (idx === storyIndex) button.setAttribute("aria-current", "step");
      button.addEventListener("click", () => {
        pauseStory(false);
        displayStoryStep(idx);
      });
      li.appendChild(button);
      storyList.appendChild(li);
    });
    syncStoryControls();
  }

  function updateStoryDraft(filtered) {
    currentStorySteps = buildStorySteps(filtered);
    storyIndex = -1;
    storyHasStarted = false;
    storyComplete = false;
    if (!storyPlaying) {
      clearStoryFocus();
      const status = document.getElementById("story-status");
      if (status) status.textContent = "Story ready. Choose Play or Next to begin.";
      renderStoryList();
    }
  }

  function syncStoryControls() {
    const playButton = document.getElementById("story-play-btn");
    const pauseButton = document.getElementById("story-stop-btn");
    const previousButton = document.getElementById("story-previous-btn");
    const nextButton = document.getElementById("story-next-btn");
    const progress = document.getElementById("story-progress");
    const hasSteps = currentStorySteps.length > 0;
    if (playButton) {
      playButton.disabled = !hasSteps || storyPlaying;
      playButton.textContent = storyPlaying ? "Playing…" : storyHasStarted && !storyComplete ? "Resume" : "Play";
    }
    if (pauseButton) {
      pauseButton.disabled = !storyPlaying && !storyHasStarted;
      pauseButton.textContent = storyPlaying ? "Pause" : storyHasStarted ? "Exit focus" : "Pause";
    }
    if (previousButton) previousButton.disabled = !hasSteps || storyIndex <= 0;
    if (nextButton) nextButton.disabled = !hasSteps || storyComplete;
    if (progress) {
      progress.max = Math.max(1, currentStorySteps.length);
      progress.value = storyIndex >= 0 ? storyIndex + 1 : 0;
      progress.setAttribute("aria-valuetext", storyIndex >= 0
        ? `Step ${storyIndex + 1} of ${currentStorySteps.length}`
        : `0 of ${currentStorySteps.length} steps`);
    }
  }

  function displayStoryStep(index) {
    if (!currentStorySteps.length) return;
    storyIndex = Math.max(0, Math.min(index, currentStorySteps.length - 1));
    storyHasStarted = true;
    storyComplete = false;
    const step = currentStorySteps[storyIndex];
    setStoryFocus(step.chartId);
    document.body.classList.add("story-stepping");
    const status = document.getElementById("story-status");
    if (status) status.textContent = `Step ${storyIndex + 1} of ${currentStorySteps.length}. ${step.text}`;
    const chart = document.getElementById(step.chartId);
    if (chart && !document.body.classList.contains("story-auto-playing")) {
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      chart.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
    }
    renderStoryList();
  }

  function completeStory() {
    storyPlaying = false;
    if (storyTimer) {
      clearInterval(storyTimer);
      storyTimer = null;
    }
    document.body.classList.remove("story-playing");
    document.body.classList.remove("story-auto-playing");
    storyComplete = true;
    const status = document.getElementById("story-status");
    if (status) status.textContent = `Story complete · ${currentStorySteps.length} descriptive views reviewed. Choose Play to start again.`;
    renderStoryList();
  }

  function advanceStory() {
    if (storyIndex >= currentStorySteps.length - 1) {
      completeStory();
      return;
    }
    displayStoryStep(storyIndex + 1);
  }

  function playStory() {
    if (!currentStorySteps.length || storyPlaying) return;
    if (storyComplete || storyIndex < 0) displayStoryStep(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const status = document.getElementById("story-status");
      if (status) status.textContent = `Reduced motion is enabled. Use Next to advance through the story. Step ${storyIndex + 1} of ${currentStorySteps.length}: ${currentStorySteps[storyIndex].text}`;
      syncStoryControls();
      return;
    }
    storyPlaying = true;
    document.body.classList.add("story-playing", "story-auto-playing");
    const status = document.getElementById("story-status");
    const announceCurrent = () => {
      const step = currentStorySteps[storyIndex];
      if (step && status) status.textContent = `Playing · Step ${storyIndex + 1} of ${currentStorySteps.length}. ${step.text}`;
    };
    announceCurrent();
    syncStoryControls();
    storyTimer = setInterval(() => {
      if (storyIndex >= currentStorySteps.length - 1) {
        completeStory();
        return;
      }
      displayStoryStep(storyIndex + 1);
      announceCurrent();
    }, 6200);
  }

  function pauseStory(announce = true) {
    if (storyTimer) {
      clearInterval(storyTimer);
      storyTimer = null;
    }
    const wasPlaying = storyPlaying;
    storyPlaying = false;
    document.body.classList.remove("story-playing", "story-auto-playing");
    if (announce && wasPlaying) {
      const status = document.getElementById("story-status");
      if (status) status.textContent = storyIndex >= 0
        ? `Paused at step ${storyIndex + 1} of ${currentStorySteps.length}. Use Previous, Next, or Resume.`
        : "Story paused.";
    }
    syncStoryControls();
  }

  function stopStory(updateStatus = true) {
    pauseStory(false);
    clearStoryFocus();
    if (updateStatus) {
      const status = document.getElementById("story-status");
      if (status) status.textContent = storyIndex >= 0
        ? `Story focus cleared at step ${storyIndex + 1} of ${currentStorySteps.length}. Choose Resume or Next to continue.`
        : "Story stopped. Choose Play or Next to continue.";
    }
    syncStoryControls();
  }

  async function svgToPngDataUrl(svgEl) {
    const serializer = new XMLSerializer();
    // The dashboard charts rely on external CSS classes for their palette,
    // axes, intervals, and labels. Those rules are not available after the SVG
    // is loaded as a standalone image, so preserve each element's computed SVG
    // styling before rasterizing it.
    const exportSvg = svgEl.cloneNode(true);
    const sourceNodes = [svgEl, ...svgEl.querySelectorAll("*")];
    const exportNodes = [exportSvg, ...exportSvg.querySelectorAll("*")];
    const svgStyleProperties = [
      "color", "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width",
      "stroke-opacity", "stroke-linecap", "stroke-linejoin", "stroke-dasharray",
      "stroke-dashoffset", "opacity", "font-family", "font-size", "font-weight",
      "font-style", "text-anchor", "dominant-baseline", "alignment-baseline",
      "shape-rendering", "text-rendering", "display", "visibility", "vector-effect",
      "paint-order"
    ];
    sourceNodes.forEach((element, index) => {
      const computed = window.getComputedStyle(element);
      const target = exportNodes[index];
      svgStyleProperties.forEach(property => {
        const value = computed.getPropertyValue(property);
        if (value) target.style.setProperty(property, value);
      });
    });
    let source = serializer.serializeToString(exportSvg);
    if (!source.includes("xmlns=\"http://www.w3.org/2000/svg\"")) {
      source = source.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const width = Number(svgEl.getAttribute("width")) || svgEl.clientWidth || 800;
        const height = Number(svgEl.getAttribute("height")) || svgEl.clientHeight || 500;
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  function downloadDataUrl(fileName, dataUrl) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function getChartSvgById(chartId) {
    return document.querySelector(`#${chartId} svg`);
  }

  function getCohortData(baseData, cohort) {
    return baseData.filter(d => {
      const smoke = normalizeSmoking(d.Smoking);
      return (
        (cohort.gender === "all" || d.Gender === cohort.gender) &&
        (cohort.smoking === "all" || smoke === cohort.smoking)
      );
    });
  }

  function cohortMetrics(rows) {
    const total = rows.length;
    const outcomeRows = rows.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
    const outcomeN = outcomeRows.length;
    const yes = outcomeRows.filter(d => d["Heart Disease Status"] === "Yes").length;
    const rate = outcomeN ? (yes / outcomeN) * 100 : NaN;
    const chol = validNumericValues(rows, "Cholesterol Level").filter(v => v > 0);
    const avgChol = chol.length ? d3.mean(chol) : NaN;
    return { total, outcomeN, yes, rate, avgChol };
  }

  function renderCompareChart(a, b) {
    const container = d3.select("#compare-chart");
    if (container.empty()) return;
    container.selectAll("*").remove();

    if (!a.total || !b.total) {
      container
        .append("div")
        .style("font-size", "12px")
        .style("color", "#8a90a6")
        .text("One cohort has no records under current filters. Please broaden selection.");
      return;
    }

    const hostWidth = Math.floor(container.node().clientWidth || 480);
    const width = Math.max(300, hostWidth - 4);
    const height = 154;
    const margin = { top: 8, right: 18, bottom: 8, left: 98 };
    const rowHeight = 54;

    const svg = container.append("svg").attr("width", width).attr("height", height);
    const cholesterolMax = Math.max(...[a.avgChol, b.avgChol].filter(Number.isFinite), 1) * 1.1;
    const rows = [
      { label: "Recorded Status=Yes share (%)", max: 100, a: a.rate, b: b.rate },
      { label: "Avg Cholesterol", max: cholesterolMax, a: a.avgChol, b: b.avgChol }
    ];

    rows.forEach((row, idx) => {
      const g = svg.append("g").attr("transform", `translate(${margin.left}, ${margin.top + idx * rowHeight})`);
      const x = d3.scaleLinear().domain([0, row.max]).range([0, width - margin.left - margin.right]);

      g.append("text")
        .attr("x", -10)
        .attr("y", 12)
        .attr("text-anchor", "end")
        .style("font-size", "11px")
        .text(row.label);

      [
        { key: "A", value: row.a, color: VIZ.cohortA, y: 15 },
        { key: "B", value: row.b, color: VIZ.cohortB, y: 32 }
      ].forEach(item => {
        if (!Number.isFinite(item.value)) {
          g.append("text")
            .attr("x", 4)
            .attr("y", item.y + 10)
            .style("font-size", "10px")
            .style("fill", "#8a90a6")
            .text(`${item.key}: not available`);
          return;
        }
        const barWidth = x(item.value);
        const maxPlotX = width - margin.left - margin.right;
        const labelX = Math.min(barWidth + 6, maxPlotX - 56);

        g.append("rect")
          .attr("x", 0)
          .attr("y", item.y)
          .attr("width", barWidth)
          .attr("height", 12)
          .attr("rx", 4)
          .attr("fill", item.color);

        g.append("text")
          .attr("x", labelX)
          .attr("y", item.y + 10)
          .style("font-size", "10px")
          .text(`${item.key}: ${item.value.toFixed(1)}`);
      });
    });
  }

  let currentFilteredData = [];
  let currentStorySteps = [];
  let storyIndex = -1;
  let storyTimer = null;
  let storyPlaying = false;
  let storyHasStarted = false;
  let storyComplete = false;
  let refreshVisualTimer = null;

  function pulseChartRefresh() {
    const cards = document.querySelectorAll(".chart");
    cards.forEach(card => {
      card.classList.remove("chart-refresh");
      // Force reflow so animation retriggers on repeated filter updates.
      void card.offsetWidth;
      card.classList.add("chart-refresh");
    });
    if (refreshVisualTimer) {
      clearTimeout(refreshVisualTimer);
    }
    refreshVisualTimer = setTimeout(() => {
      cards.forEach(card => card.classList.remove("chart-refresh"));
    }, 380);
  }

  // ===== Load CSV & render =====
  d3.csv("../../Dataset%20%26%20Preprocessing/project_heart_disease.csv").then((data) => {

    const filters = { age: "all", gender: "all", smoking: "all" };

    const ageSel = document.getElementById("global-age-filter");
    const genderSel = document.getElementById("global-gender-filter");
    const smokingSel = document.getElementById("global-smoking-filter");
    const resetBtn = document.getElementById("global-reset-filter");
    const copyCohortLinkBtn = document.getElementById("copy-cohort-link");
    const printDashboardBtn = document.getElementById("print-dashboard");
    const printCohortSummary = document.getElementById("print-cohort-summary");
    const cohortLinkStatus = document.getElementById("cohort-link-status");
    const accessibleChartSelect = document.getElementById("accessible-chart-select");
    const exportChartSel = document.getElementById("export-chart-select");
    const exportPngBtn = document.getElementById("export-png-btn");
    const exportPdfBtn = document.getElementById("export-pdf-btn");
    const storyPlayBtn = document.getElementById("story-play-btn");
    const storyStopBtn = document.getElementById("story-stop-btn");
    const storyPreviousBtn = document.getElementById("story-previous-btn");
    const storyNextBtn = document.getElementById("story-next-btn");
    const compareRunBtn = document.getElementById("compare-run-btn");
    const cohortAGender = document.getElementById("cohort-a-gender");
    const cohortASmoking = document.getElementById("cohort-a-smoking");
    const cohortBGender = document.getElementById("cohort-b-gender");
    const cohortBSmoking = document.getElementById("cohort-b-smoking");
    const compareSummary = document.getElementById("compare-summary");
    const aiQueryInput = document.getElementById("ai-query-input");
    const aiAskBtn = document.getElementById("ai-ask-btn");
    const aiQueryResult = document.getElementById("ai-query-result");
    const briefGenerateBtn = document.getElementById("brief-generate-btn");
    const briefExportBtn = document.getElementById("brief-export-btn");
    const briefOutput = document.getElementById("brief-output");
    const aiExplainChartSel = document.getElementById("ai-explain-chart-select");
    const aiExplainBtn = document.getElementById("ai-explain-btn");
    const aiExplainResult = document.getElementById("ai-explain-result");
    const aiExplainActions = document.getElementById("ai-explain-actions");
    const riskMatrixContainer = document.getElementById("risk-matrix");
    const riskMatrixTooltip = document.getElementById("risk-matrix-tooltip");
    const riskMatrixLegend = document.getElementById("risk-matrix-legend");
    const riskMatrixClearBtn = document.getElementById("risk-matrix-clear-btn");
    const riskMatrixSummary = document.getElementById("risk-matrix-summary");
    const scenarioNameInput = document.getElementById("scenario-name-input");
    const scenarioSelect = document.getElementById("scenario-select");
    const scenarioSaveBtn = document.getElementById("scenario-save-btn");
    const scenarioLoadBtn = document.getElementById("scenario-load-btn");
    const scenarioDeleteBtn = document.getElementById("scenario-delete-btn");
    const scenarioRenameBtn = document.getElementById("scenario-rename-btn");
    const scenarioDuplicateBtn = document.getElementById("scenario-duplicate-btn");
    const scenarioExportBtn = document.getElementById("scenario-export-btn");
    const scenarioImportBtn = document.getElementById("scenario-import-btn");
    const scenarioImportFile = document.getElementById("scenario-import-file");
    const scenarioPins = document.getElementById("scenario-pins");
    const scenarioCompareA = document.getElementById("scenario-compare-a");
    const scenarioCompareB = document.getElementById("scenario-compare-b");
    const scenarioCompareBtn = document.getElementById("scenario-compare-btn");
    const scenarioCompareResult = document.getElementById("scenario-compare-result");
    const scenarioResult = document.getElementById("scenario-result");
    const fullReportBtn = document.getElementById("full-report-btn");
    const fullReportResult = document.getElementById("full-report-result");

    const SCENARIO_STORAGE_KEY = "dashboard-scenarios-v1";

    function allowedFilterValue(select, value) {
      return select && Array.from(select.options).some(option => option.value === value) ? value : "all";
    }

    function readFiltersFromUrl() {
      const params = new URLSearchParams(window.location.search);
      filters.age = allowedFilterValue(ageSel, params.get("age"));
      filters.gender = allowedFilterValue(genderSel, params.get("gender"));
      filters.smoking = allowedFilterValue(smokingSel, params.get("smoking"));
    }

    function syncFiltersToUrl() {
      const url = new URL(window.location.href);
      [["age", filters.age], ["gender", filters.gender], ["smoking", filters.smoking]].forEach(([key, value]) => {
        if (value === "all") url.searchParams.delete(key);
        else url.searchParams.set(key, value);
      });
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }

    async function copyCohortLink() {
      syncFiltersToUrl();
      const link = window.location.href;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(link);
        } else {
          const temporary = document.createElement("textarea");
          temporary.value = link;
          temporary.setAttribute("readonly", "");
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          const copied = document.execCommand("copy");
          temporary.remove();
          if (!copied) throw new Error("Clipboard copy was not available.");
        }
        if (cohortLinkStatus) cohortLinkStatus.textContent = "Cohort link copied. It restores the current age, gender, and smoking filters.";
      } catch (error) {
        if (cohortLinkStatus) cohortLinkStatus.textContent = `Could not copy automatically. Copy this link from the address bar: ${link}`;
      }
    }

    function syncFilterControlsFromState() {
      if (ageSel) ageSel.value = filters.age;
      if (genderSel) genderSel.value = filters.gender;
      if (smokingSel) smokingSel.value = filters.smoking;
    }

    function updatePrintCohortSummary() {
      if (!printCohortSummary) return;
      const ageLabel = filters.age === "all" ? "All age bands" : filters.age === "<16" ? "Under 16" : filters.age === ">80" ? "80+" : `${filters.age} years`;
      const genderLabel = filters.gender === "all" ? "All genders" : filters.gender;
      const smokingLabel = filters.smoking === "all" ? "All smoking groups" : filters.smoking === "Yes" ? "Recorded smoker" : "Recorded non-smoker";
      const generated = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date());
      printCohortSummary.textContent = `Active cohort: ${ageLabel} · ${genderLabel} · ${smokingLabel}. Generated ${generated}. Outcome values are undocumented source labels; results describe this course file.`;
    }

    function ageBinForValue(value, direction) {
      const n = Number(value);
      if (!Number.isFinite(n)) return null;
      const bins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
      if (direction === "over") {
        if (n >= 80) return "80+";
        if (n < 16) return "16-24";
        for (let i = 0; i < bins.length - 1; i++) {
          if (n >= bins[i] && n < bins[i + 1]) return `${bins[i]}-${bins[i + 1]}`;
        }
        return "80+";
      }
      if (n <= 16) return "<16";
      if (n <= 24) return "16-24";
      if (n <= 32) return "24-32";
      if (n <= 40) return "32-40";
      if (n <= 48) return "40-48";
      if (n <= 56) return "48-56";
      if (n <= 64) return "56-64";
      if (n <= 72) return "64-72";
      if (n <= 80) return "72-80";
      return "80+";
    }

    function normalizeQueryText(value) {
      return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .toLowerCase()
        .trim();
    }

    function parseExactAgeBinFromQuery(q) {
      const m1 = q.match(/(?:\bage\b|\btuoi\b)?\s*(\d{2})\s*[-/]\s*(\d{2})/);
      if (m1) {
        const low = Number(m1[1]);
        const high = Number(m1[2]);
        const bin = `${Math.min(low, high)}-${Math.max(low, high)}`;
        const validBins = new Set(["16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80"]);
        if (validBins.has(bin)) return bin;
      }

      const m2 = q.match(/(?:tuoi|age)\s*(?:tu|from)?\s*(\d{2})\s*(?:den|to)\s*(\d{2})/);
      if (m2) {
        const low = Number(m2[1]);
        const high = Number(m2[2]);
        const bin = `${Math.min(low, high)}-${Math.max(low, high)}`;
        const validBins = new Set(["16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80"]);
        if (validBins.has(bin)) return bin;
      }

      return null;
    }

    function parseAgeByComparator(q) {
      const ge = q.match(/(?:>=|=>|at\s*least|min(?:imum)?|tu\s*(?:\w+\s*)?tren|tren\s*hoac\s*bang)\s*(\d{2})/);
      if (ge) return ageBinForValue(ge[1], "over");

      const le = q.match(/(?:<=|=<|at\s*most|max(?:imum)?|duoi\s*hoac\s*bang)\s*(\d{2})/);
      if (le) return ageBinForValue(le[1], "under");

      const gt = q.match(/(?:>|over|above|tren)\s*(\d{2})/);
      if (gt) return ageBinForValue(gt[1], "over");

      const lt = q.match(/(?:<|under|below|duoi)\s*(\d{2})/);
      if (lt) return ageBinForValue(lt[1], "under");

      return null;
    }

    function formatFilterSnapshot() {
      return `Age=${filters.age}, Gender=${filters.gender}, Smoking=${filters.smoking}`;
    }

    function getActiveRows() {
      return currentFilteredData;
    }

    function getDiseaseRate(rows) {
      const eligible = rows.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
      if (!eligible.length) return NaN;
      const yes = eligible.filter(d => d["Heart Disease Status"] === "Yes").length;
      return (yes / eligible.length) * 100;
    }

    function getAgeBinLabelFromValue(age) {
      if (age === null || age === undefined || String(age).trim() === "") return null;
      const n = Number(age);
      if (!Number.isFinite(n)) return null;
      if (n < 16) return "<16";
      if (n >= 80) return "80+";
      const bins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
      for (let i = 0; i < bins.length - 1; i++) {
        if (n >= bins[i] && n < bins[i + 1]) return `${bins[i]}-${bins[i + 1]}`;
      }
      return null;
    }

    function explainChartById(chartId) {
      const rows = getActiveRows();
      if (!rows.length) {
        return "No records in the active cohort. Broaden filters to generate a chart note.";
      }

      const step = buildStorySteps(rows).find(item => item.chartId === chartId);
      return step
        ? step.text
        : "No descriptive note is available for this chart.";
    }
    function buildExplainActions() {
      const rows = getActiveRows();
      if (!rows.length) {
        return ["No records match the current filters.", "Broaden filters before interpreting a pattern.", "Rates describe the active cohort."];
      }
      return ["Compare rates with each group denominator.", "These summaries are unadjusted for other factors.", "Do not interpret differences as causal effects."];
    }

    function renderExplainActions(actions) {
      if (!aiExplainActions) return;
      aiExplainActions.innerHTML = "";
      actions.forEach(text => {
        const li = document.createElement("li");
        li.textContent = text;
        aiExplainActions.appendChild(li);
      });
    }

    function renderRiskMatrix() {
      if (!riskMatrixContainer || !riskMatrixSummary) return;
      riskMatrixContainer.innerHTML = "";
      if (riskMatrixTooltip) riskMatrixContainer.appendChild(riskMatrixTooltip);
      if (riskMatrixLegend) riskMatrixLegend.innerHTML = "";
      const rows = getActiveRows();
      if (!rows.length) {
        riskMatrixSummary.textContent = "No records in active cohort for matrix rendering.";
        return;
      }

      const ageBins = ["<16", "16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80", "80+"];
      const smokingVals = ["No", "Yes"];
      const matrix = [];

      ageBins.forEach(ageBin => {
        smokingVals.forEach(sm => {
          const seg = rows.filter(d =>
            getAgeBinLabelFromValue(d.Age) === ageBin &&
            normalizeSmoking(d.Smoking) === sm &&
            ["Yes", "No"].includes(d["Heart Disease Status"])
          );
          const yes = seg.filter(d => d["Heart Disease Status"] === "Yes").length;
          const rate = seg.length ? (yes / seg.length) * 100 : null;
          matrix.push({ ageBin, smoking: sm, rate, yes, n: seg.length });
        });
      });

      const containerWidth = Math.max(340, Math.floor(riskMatrixContainer.clientWidth || 540));
      const width = containerWidth - 10;
      const height = 228;
      const margin = { top: 24, right: 12, bottom: 34, left: 56 };

      const svg = d3
        .select(riskMatrixContainer)
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("preserveAspectRatio", "xMidYMid meet");

      const x = d3.scaleBand().domain(smokingVals).range([margin.left, width - margin.right]).padding(0.16);
      const y = d3.scaleBand().domain(ageBins).range([margin.top, height - margin.bottom]).padding(0.12);
      // Keep one fixed scale so colors remain comparable after global filters change.
      const maxDomain = 100;
      const color = d3.scaleSequential(d3.interpolateRgb("#EAF5F3", "#147D77")).domain([0, maxDomain]);

      svg
        .append("g")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x).tickSize(0))
        .call(g => g.select(".domain").remove());

      svg
        .append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).tickSize(0))
        .call(g => g.select(".domain").remove());

      const cells = svg
        .selectAll(".heat-cell")
        .data(matrix)
        .enter()
        .append("rect")
        .attr("class", "heat-cell")
        .attr("x", d => x(d.smoking))
        .attr("y", d => y(d.ageBin))
        .attr("width", x.bandwidth())
        .attr("height", y.bandwidth())
        .attr("rx", 6)
        .attr("fill", "#EAF5F3")
        .attr("opacity", 0.88)
        .classed("is-active", d => filters.age === d.ageBin && filters.smoking === d.smoking)
        .on("click", (_, d) => {
          filters.age = d.ageBin;
          filters.smoking = d.smoking;
          syncFilterControlsFromState();
          refresh();
          riskMatrixSummary.textContent = `Applied from matrix: Age=${d.ageBin}, Smoking=${d.smoking}. Cohort updates refreshed.`;
        })
        .on("mouseenter", (event, d) => {
          if (!riskMatrixTooltip) return;
          riskMatrixTooltip.style.opacity = "1";
          riskMatrixTooltip.textContent = `${d.ageBin} / Smoking ${d.smoking}: ${d.rate == null ? "No data" : `${d.rate.toFixed(1)}% (${d.yes}/${d.n})`}`;
          const rect = riskMatrixContainer.getBoundingClientRect();
          const xPos = event.clientX - rect.left + 12;
          const yPos = event.clientY - rect.top + 10;
          riskMatrixTooltip.style.left = `${xPos}px`;
          riskMatrixTooltip.style.top = `${yPos}px`;
        })
        .on("mousemove", (event) => {
          if (!riskMatrixTooltip) return;
          const rect = riskMatrixContainer.getBoundingClientRect();
          const xPos = event.clientX - rect.left + 12;
          const yPos = event.clientY - rect.top + 10;
          riskMatrixTooltip.style.left = `${xPos}px`;
          riskMatrixTooltip.style.top = `${yPos}px`;
        })
        .on("mouseleave", () => {
          if (!riskMatrixTooltip) return;
          riskMatrixTooltip.style.opacity = "0";
        });

      cells
        .transition()
        .duration(320)
        .attr("fill", d => d.rate == null ? "#E3EFF1" : color(d.rate))
        .attr("opacity", 0.94);

      svg
        .selectAll(".heat-text")
        .data(matrix)
        .enter()
        .append("text")
        .attr("x", d => (x(d.smoking) || 0) + x.bandwidth() / 2)
        .attr("y", d => (y(d.ageBin) || 0) + y.bandwidth() / 2 + 3)
        .attr("text-anchor", "middle")
        .style("font-size", "10px")
        .style("font-weight", 700)
        .text(d => (d.rate == null ? "-" : d.rate.toFixed(1)));

      if (riskMatrixLegend) {
        const bar = document.createElement("div");
        bar.className = "risk-matrix-legend-bar";
        bar.style.background = "linear-gradient(90deg, #EAF5F3, #249C90, #147D77)";
        const min = document.createElement("span");
        min.textContent = "0%";
        const max = document.createElement("span");
        max.textContent = `${maxDomain.toFixed(1)}%`;
        riskMatrixLegend.appendChild(min);
        riskMatrixLegend.appendChild(bar);
        riskMatrixLegend.appendChild(max);
      }

      const best = matrix
        .filter(d => d.rate != null)
        .sort((a, b) => (b.rate || 0) - (a.rate || 0))[0];
      riskMatrixSummary.textContent = best
        ? `Highest recorded Status=Yes share: age ${best.ageBin}, smoking ${best.smoking}, ${best.rate.toFixed(1)}% (${best.yes}/${best.n}). Exploratory maximum across age × smoking cells; pointwise ranking is not adjusted or causal.`
        : "Matrix rendered but no valid segments found.";
    }

    function runAiExplainChart() {
      if (!aiExplainResult) return;
      const chartId = aiExplainChartSel ? aiExplainChartSel.value : "chart1";
      aiExplainResult.textContent = explainChartById(chartId);
      renderExplainActions(buildExplainActions(chartId));
    }

    function readScenarios() {
      try {
        const parsed = JSON.parse(localStorage.getItem(SCENARIO_STORAGE_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    function writeScenarios(items) {
      localStorage.setItem(SCENARIO_STORAGE_KEY, JSON.stringify(items));
    }

    function normalizeScenarioRecord(record, fallbackId) {
      if (!record || typeof record !== "object") return null;
      const id = String(record.id || fallbackId || Date.now());
      const name = String(record.name || "Imported Scenario").trim() || "Imported Scenario";
      const filtersObj = record.filters && typeof record.filters === "object" ? record.filters : {};
      const age = allowedFilterValue(ageSel, String(filtersObj.age || "all"));
      const status = String(filtersObj.status || "all");
      const gender = allowedFilterValue(genderSel, String(filtersObj.gender || "all"));
      const smoking = allowedFilterValue(smokingSel, String(filtersObj.smoking || "all"));
      return {
        id,
        name,
        filters: { age, status, gender, smoking },
        cohortSize: Number(record.cohortSize) || 0,
        diseaseRate: Number(record.diseaseRate) || 0,
        createdAt: String(record.createdAt || new Date().toISOString())
      };
    }

    function renderScenarioSelect() {
      if (!scenarioSelect) return;
      const list = readScenarios();
      scenarioSelect.innerHTML = "";
      if (!list.length) {
        const opt = document.createElement("option");
        opt.value = "";
        opt.textContent = "No scenario saved";
        scenarioSelect.appendChild(opt);
        return;
      }
      list.forEach(item => {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = `${item.name} (${item.filters.age}/${item.filters.gender}/${item.filters.smoking})`;
        scenarioSelect.appendChild(opt);
      });
    }

    function renderScenarioCompareSelects() {
      const list = readScenarios();
      const targets = [scenarioCompareA, scenarioCompareB].filter(Boolean);
      targets.forEach(selectEl => {
        const prev = selectEl.value;
        selectEl.innerHTML = "";
        const ph = document.createElement("option");
        ph.value = "";
        ph.textContent = selectEl === scenarioCompareA ? "Scenario A" : "Scenario B";
        selectEl.appendChild(ph);
        list.forEach(item => {
          const opt = document.createElement("option");
          opt.value = item.id;
          opt.textContent = item.name;
          selectEl.appendChild(opt);
        });
        if (list.some(x => x.id === prev)) selectEl.value = prev;
      });
    }

    function applyScenarioFilters(item) {
      if (!item) return;
      filters.age = item.filters.age || "all";
      filters.gender = item.filters.gender || "all";
      filters.smoking = item.filters.smoking || "all";
      syncFilterControlsFromState();
      refresh();
    }

    function renderScenarioPins() {
      if (!scenarioPins) return;
      const list = readScenarios().slice(0, 3);
      scenarioPins.innerHTML = "";
      if (!list.length) {
        const hint = document.createElement("span");
        hint.className = "benchmark-note";
        hint.textContent = "No quick pins yet";
        scenarioPins.appendChild(hint);
        return;
      }
      list.forEach(item => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "scenario-pin-btn";
        btn.dataset.id = item.id;
        btn.textContent = item.name;
        scenarioPins.appendChild(btn);
      });
    }

    function refreshScenarioUi() {
      renderScenarioSelect();
      renderScenarioCompareSelects();
      renderScenarioPins();
    }

    function saveCurrentScenario() {
      if (!scenarioResult) return;
      const name = (scenarioNameInput ? scenarioNameInput.value : "").trim() || `Scenario ${new Date().toLocaleTimeString("en-GB", { hour12: false })}`;
      const list = readScenarios();
      const now = new Date();
      const rows = getActiveRows();
      if (!rows.length) {
        scenarioResult.textContent = "No records in the active cohort. Reset or widen filters before saving a scenario.";
        return;
      }
      const knownOutcomeN = rows.filter(row => ["Yes", "No"].includes(row["Heart Disease Status"])).length;
      if (!knownOutcomeN) {
        scenarioResult.textContent = "No records have a known outcome in the active cohort. A scenario share cannot be saved.";
        return;
      }
      const record = {
        id: String(now.getTime()),
        name,
        filters: {
          age: filters.age,
          gender: filters.gender,
          smoking: filters.smoking
        },
        cohortSize: rows.length,
        outcomeN: knownOutcomeN,
        diseaseRate: getDiseaseRate(rows),
        createdAt: now.toISOString()
      };
      list.unshift(record);
      writeScenarios(list.slice(0, 30));
      refreshScenarioUi();
      if (scenarioSelect) scenarioSelect.value = record.id;
      scenarioResult.textContent = `Saved '${name}' with records n=${record.cohortSize}, known status-label n=${record.outcomeN}, recorded Status=Yes share=${record.diseaseRate.toFixed(1)}%.`;
    }

    function loadScenario() {
      if (!scenarioSelect || !scenarioResult) return;
      const id = scenarioSelect.value;
      const list = readScenarios();
      const item = list.find(x => x.id === id);
      if (!item) {
        scenarioResult.textContent = "Select a saved scenario first.";
        return;
      }
      applyScenarioFilters(item);
      scenarioResult.textContent = `Loaded '${item.name}'. Active filters: ${formatFilterSnapshot()}.`;
    }

    function deleteScenario() {
      if (!scenarioSelect || !scenarioResult) return;
      const id = scenarioSelect.value;
      if (!id) {
        scenarioResult.textContent = "Select a scenario to delete.";
        return;
      }
      const list = readScenarios();
      const target = list.find(x => x.id === id);
      const next = list.filter(x => x.id !== id);
      writeScenarios(next);
      refreshScenarioUi();
      scenarioResult.textContent = target ? `Deleted '${target.name}'.` : "Scenario deleted.";
    }

    function renameScenario() {
      if (!scenarioSelect || !scenarioResult) return;
      const id = scenarioSelect.value;
      const newName = (scenarioNameInput ? scenarioNameInput.value : "").trim();
      if (!id) {
        scenarioResult.textContent = "Select a scenario to rename.";
        return;
      }
      if (!newName) {
        scenarioResult.textContent = "Type a new name before renaming.";
        return;
      }
      const list = readScenarios();
      const target = list.find(x => x.id === id);
      if (!target) {
        scenarioResult.textContent = "Scenario not found.";
        return;
      }
      target.name = newName;
      writeScenarios(list);
      refreshScenarioUi();
      if (scenarioSelect) scenarioSelect.value = id;
      scenarioResult.textContent = `Renamed scenario to '${newName}'.`;
    }

    function duplicateScenario() {
      if (!scenarioSelect || !scenarioResult) return;
      const id = scenarioSelect.value;
      const list = readScenarios();
      const target = list.find(x => x.id === id);
      if (!target) {
        scenarioResult.textContent = "Select a scenario to duplicate.";
        return;
      }
      const now = Date.now();
      const copy = {
        ...target,
        id: String(now),
        name: `${target.name} (copy)`,
        createdAt: new Date(now).toISOString()
      };
      list.unshift(copy);
      writeScenarios(list.slice(0, 30));
      refreshScenarioUi();
      if (scenarioSelect) scenarioSelect.value = copy.id;
      scenarioResult.textContent = `Duplicated '${target.name}' as '${copy.name}'.`;
    }

    function exportScenariosJson() {
      if (!scenarioResult) return;
      const list = readScenarios();
      if (!list.length) {
        scenarioResult.textContent = "No scenarios to export.";
        return;
      }
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        scenarios: list
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dashboard-scenarios-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      scenarioResult.textContent = `Exported ${list.length} scenario(s) to JSON.`;
    }

    function importScenariosFromText(text) {
      if (!scenarioResult) return;
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (_) {
        scenarioResult.textContent = "Invalid JSON file.";
        return;
      }
      const raw = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.scenarios) ? parsed.scenarios : null;
      if (!raw) {
        scenarioResult.textContent = "JSON does not contain a valid scenarios array.";
        return;
      }
      const incoming = raw
        .map((item, idx) => normalizeScenarioRecord(item, `import-${Date.now()}-${idx}`))
        .filter(Boolean);
      if (!incoming.length) {
        scenarioResult.textContent = "No valid scenarios found in import file.";
        return;
      }

      const existing = readScenarios();
      const mergedMap = new Map();
      [...incoming, ...existing].forEach(item => {
        if (!mergedMap.has(item.id)) mergedMap.set(item.id, item);
      });
      const merged = Array.from(mergedMap.values())
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .slice(0, 30);

      writeScenarios(merged);
      refreshScenarioUi();
      scenarioResult.textContent = `Imported ${incoming.length} scenario(s). Total saved: ${merged.length}.`;
    }

    function compareSavedScenarios() {
      if (!scenarioCompareResult || !scenarioCompareA || !scenarioCompareB) return;
      const idA = scenarioCompareA.value;
      const idB = scenarioCompareB.value;
      if (!idA || !idB) {
        scenarioCompareResult.textContent = "Select both Scenario A and Scenario B first.";
        return;
      }
      if (idA === idB) {
        scenarioCompareResult.textContent = "Pick two different scenarios to compare.";
        return;
      }
      const list = readScenarios();
      const a = list.find(x => x.id === idA);
      const b = list.find(x => x.id === idB);
      if (!a || !b) {
        scenarioCompareResult.textContent = "Scenario not found. Try refreshing saved list.";
        return;
      }
      const filtersForScenario = item => {
        const savedFilters = item.filters || {};
        return {
          age: allowedFilterValue(ageSel, savedFilters.age),
          gender: allowedFilterValue(genderSel, savedFilters.gender),
          smoking: allowedFilterValue(smokingSel, savedFilters.smoking)
        };
      };
      const knownOutcomeRows = item => getFilteredData(data, filtersForScenario(item))
        .filter(row => ["Yes", "No"].includes(row["Heart Disease Status"]));
      const rowsA = knownOutcomeRows(a);
      const rowsB = knownOutcomeRows(b);
      const summary = rows => {
        const yes = rows.filter(row => row["Heart Disease Status"] === "Yes").length;
        return { yes, n: rows.length, rate: rows.length ? yes / rows.length : NaN };
      };
      const statA = summary(rowsA);
      const statB = summary(rowsB);
      if (!statA.n || !statB.n) {
        scenarioCompareResult.textContent = `A (${a.name}): known status-label n=${statA.n}; B (${b.name}): known status-label n=${statB.n}. A share comparison is unavailable when either cohort has no known labels.`;
        return;
      }
      const rowsBSet = new Set(rowsB);
      const overlap = rowsA.filter(row => rowsBSet.has(row)).length;
      const difference = (statA.rate - statB.rate) * 100;
      const parts = [
        `A (${a.name}): ${statA.yes}/${statA.n} Yes (${(statA.rate * 100).toFixed(1)}%)`,
        `B (${b.name}): ${statB.yes}/${statB.n} Yes (${(statB.rate * 100).toFixed(1)}%)`,
        `A − B: ${difference >= 0 ? "+" : ""}${difference.toFixed(1)} percentage points`,
        `shared records: ${fmtInt(overlap)}`
      ];
      if (overlap === 0) {
        const interval = riskDifferenceCI(statA.yes, statA.n, statB.yes, statB.n);
        if (interval.valid) parts.push(`nominal 95% Newcombe interval: ${(interval.low * 100).toFixed(1)} to ${(interval.high * 100).toFixed(1)} pp (independent-binomial assumption)`);
      } else {
        parts.push("cohorts overlap, so no independent-group interval is shown");
      }
      parts.push("Recalculated from the current file; descriptive and unadjusted.");
      scenarioCompareResult.textContent = parts.join(" | ");
    }

    function handleScenarioImportFile(event) {
      const file = event && event.target && event.target.files ? event.target.files[0] : null;
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        importScenariosFromText(String(reader.result || ""));
      };
      reader.onerror = () => {
        if (scenarioResult) scenarioResult.textContent = "Failed to read import file.";
      };
      reader.readAsText(file);
      if (scenarioImportFile) scenarioImportFile.value = "";
    }

    function exportFullReportPdf() {
      if (!fullReportResult) return;
      if (!window.jspdf) {
        fullReportResult.textContent = "jsPDF is unavailable. Cannot export full report.";
        return;
      }

      const rows = getActiveRows();
      const total = rows.length;
      const yes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
      const rate = total ? (yes / total) * 100 : 0;
      const chol = rows.map(d => +d["Cholesterol Level"]).filter(v => !Number.isNaN(v) && v > 0);
      const avgChol = chol.length ? d3.mean(chol) : NaN;
      const insight1 = (document.getElementById("insight-1") || {}).textContent || "-";
      const insight2 = (document.getElementById("insight-2") || {}).textContent || "-";
      const insight3 = (document.getElementById("insight-3") || {}).textContent || "-";
      const compareText = (compareSummary || {}).textContent || "-";
      if (briefOutput && briefOutput.textContent === "No brief generated yet.") {
        generateClinicalBrief();
      }
      const briefText = (briefOutput || {}).textContent || "-";

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const margin = 32;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const textWidth = pageWidth - margin * 2;
      let y = 40;

      function ensureSpace(nextHeight) {
        if (y + nextHeight <= pageHeight - 30) return;
        pdf.addPage();
        y = 40;
      }

      function addSection(title, contentLines) {
        const titleLines = pdf.splitTextToSize(title, textWidth);
        const body = Array.isArray(contentLines) ? contentLines.join("\n") : String(contentLines || "");
        const bodyLines = pdf.splitTextToSize(body, textWidth);
        ensureSpace((titleLines.length + bodyLines.length + 2) * 14);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(12);
        pdf.text(titleLines, margin, y);
        y += titleLines.length * 14;
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10.5);
        pdf.text(bodyLines, margin, y);
        y += bodyLines.length * 14 + 8;
      }

      addSection("Heart Disease Dashboard - Exploratory Cohort Report", [
        `Timestamp: ${new Date().toLocaleString("en-GB", { hour12: false })}`,
        `Filters: ${formatFilterSnapshot()}`
      ]);

      addSection("Cohort Summary", [
        `Records in active cohort: ${total.toLocaleString("en-US")}`,
        `Recorded Status=Yes share: ${rate.toFixed(1)}% (${yes.toLocaleString("en-US")} records)`,
        `Mean recorded cholesterol value: ${Number.isFinite(avgChol) ? avgChol.toFixed(1) : "-"} (unit undocumented)`,
        "Data note: Yes/No are undocumented source labels, not verified diagnoses. Results describe this course file only."
      ]);

      addSection("Top Insights", [insight1, insight2, insight3]);
      addSection("A/B Compare", compareText);
      addSection("Cohort Brief", briefText);

      pdf.save("heart-disease-full-report.pdf");
      fullReportResult.textContent = "Full report exported: heart-disease-full-report.pdf";
    }

    function runAiQuery() {
      if (!aiQueryResult) return;
      const query = (aiQueryInput ? aiQueryInput.value : "").trim();
      if (!query) {
        aiQueryResult.textContent = "Type a query first. Example: female non-smoker over 64.";
        return;
      }

      const q = normalizeQueryText(query);
      const actions = [];

      function setFilter(key, value, label) {
        if (filters[key] !== value) {
          filters[key] = value;
          actions.push(label);
        }
      }

      function clearFilterByIntent() {
        if (/(clear|bo|xoa|remove|reset)\s*(gender|gioi\s*tinh)|\ball gender\b/.test(q)) {
          setFilter("gender", "all", "Gender=all");
        }
        if (/(clear|bo|xoa|remove|reset)\s*(smoking|hut\s*thuoc)|\bno smoking filter\b/.test(q)) {
          setFilter("smoking", "all", "Smoking=all");
        }
        if (/(clear|bo|xoa|remove|reset)\s*(age|tuoi)|\ball age\b/.test(q)) {
          setFilter("age", "all", "Age=all");
        }
        if (/(clear|bo|xoa|remove|reset)\s*(disease|heart)|\ball disease\b/.test(q)) {
          setFilter("status", "all", "Recorded Status=all");
        }
      }

      if (/\breset\s*(all|filter)?\b|\bclear\s*all\b|dat\s*lai|mac\s*dinh/.test(q)) {
        setFilter("age", "all", "Age=all");
        setFilter("status", "all", "Status=all");
        setFilter("gender", "all", "Gender=all");
        setFilter("smoking", "all", "Smoking=all");
        actions.push("Reset all filters");
      } else {
        clearFilterByIntent();

        if (/(\bmale\b|\bnam\b)/.test(q) && !/(\bfemale\b|\bnu\b)/.test(q)) {
          setFilter("gender", "Male", "Gender=Male");
        }
        if (/(\bfemale\b|\bnu\b)/.test(q) && !/(\bmale\b|\bnam\b)/.test(q)) {
          setFilter("gender", "Female", "Gender=Female");
        }
        if (/\bgender\s*all\b|\bany gender\b/.test(q)) {
          setFilter("gender", "all", "Gender=all");
        }

        if (/non\s*-?smoker|khong\s*hut|smoking\s*no/.test(q)) {
          setFilter("smoking", "No", "Smoking=No");
        } else if (/smoker|hut\s*thuoc|smoking\s*yes/.test(q)) {
          setFilter("smoking", "Yes", "Smoking=Yes");
        }
        if (/\bsmoking\s*all\b|\bany smoking\b/.test(q)) {
          setFilter("smoking", "all", "Smoking=all");
        }

        if (/\b(status|outcome)\s*no\b|heart\s*disease\s*no|\bkhong\s*benh\s*tim\b|benh\s*tim\s*no/.test(q)) {
          setFilter("status", "No", "Recorded Status=No");
        } else if (/\b(status|outcome)\s*yes\b|heart\s*disease\s*yes|\bco\s*benh\s*tim\b|benh\s*tim\s*yes/.test(q)) {
          setFilter("status", "Yes", "Recorded Status=Yes");
        }
        if (/\b(status|outcome)\s*all\b|\bheart\s*disease\s*status\s*all\b/.test(q)) {
          setFilter("status", "all", "Recorded Status=all");
        }

        if (/\bage\s*all\b|\bany age\b/.test(q)) {
          setFilter("age", "all", "Age=all");
        }
        const exactAgeBin = parseExactAgeBinFromQuery(q);
        if (exactAgeBin) {
          setFilter("age", exactAgeBin, `Age=${exactAgeBin}`);
        } else {
          const ageByComp = parseAgeByComparator(q);
          if (ageByComp) setFilter("age", ageByComp, `Age=${ageByComp}`);
        }
      }

      if (!actions.length) {
        const rows = currentFilteredData;
        if (!rows.length) {
          aiQueryResult.textContent = "I could not map that query to filters, and the active cohort has no records. Reset or widen filters and try again.";
          return;
        }
        const outcomeRows = rows.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
        const yes = outcomeRows.filter(d => d["Heart Disease Status"] === "Yes").length;
        const rateText = outcomeRows.length ? `${(yes / outcomeRows.length * 100).toFixed(1)}% (${yes}/${outcomeRows.length})` : "not available (known status-label n=0)";
        aiQueryResult.textContent = `I could not map your query to filters. Current cohort: records n=${rows.length}, recorded Status=Yes share=${rateText}. This is an undocumented source label, not a verified diagnosis.`;
        return;
      }

      syncFilterControlsFromState();
      refresh();
      const rows = currentFilteredData;
      if (!rows.length) {
        aiQueryResult.textContent = `Filters applied: ${actions.join(", ")}. No records match the active filters; outcome share is unavailable. Filters: ${formatFilterSnapshot()}.`;
        return;
      }
      const outcomeRows = rows.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
      const yes = outcomeRows.filter(d => d["Heart Disease Status"] === "Yes").length;
      const rateText = outcomeRows.length ? `${(yes / outcomeRows.length * 100).toFixed(1)}% (${yes}/${outcomeRows.length})` : "not available (known status-label n=0)";
      aiQueryResult.textContent = `Filters applied: ${actions.join(", ")}. Cohort records n=${rows.length}, recorded Status=Yes share=${rateText}. The source label is not a verified diagnosis. Filters: ${formatFilterSnapshot()}.`;
    }
    function generateClinicalBriefText() {
      const rows = currentFilteredData;
      const total = rows.length;
      const outcomeRows = rows.filter(d => ["Yes", "No"].includes(d["Heart Disease Status"]));
      const yes = outcomeRows.filter(d => d["Heart Disease Status"] === "Yes").length;
      const rateText = outcomeRows.length ? `${(yes / outcomeRows.length * 100).toFixed(1)}% (${yes}/${outcomeRows.length})` : "not available (known status-label n=0)";
      if (!total) {
        return [
          "Exploratory Cohort Brief - Heart Disease Dashboard",
          `Timestamp: ${new Date().toLocaleString("en-GB", { hour12: false })}`,
          `Active filters: ${formatFilterSnapshot()}`,
          "Cohort records: 0",
          "Recorded Status=Yes share: not available because no records match the active filters.",
          "The Yes/No labels are undocumented source values, not verified diagnoses.",
          "Reset or widen filters before interpreting cohort metrics.",
          "Disclaimer: educational analytics only; not validated for clinical use."
        ].join("\n");
      }
      const chol = validNumericValues(rows, "Cholesterol Level").filter(v => v > 0);
      const avgChol = chol.length ? d3.mean(chol) : NaN;
      const smoker = outcomeRows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
      const nonSmoker = outcomeRows.filter(d => normalizeSmoking(d.Smoking) === "No");
      const shareFor = group => {
        const groupYes = group.filter(d => d["Heart Disease Status"] === "Yes").length;
        return group.length ? `${(groupYes / group.length * 100).toFixed(1)}% (${groupYes}/${group.length})` : "not available (n=0)";
      };
      const timestamp = new Date().toLocaleString("en-GB", { hour12: false });

      return [
        "Exploratory Cohort Brief - Heart Disease Dashboard",
        `Timestamp: ${timestamp}`,
        `Active filters: ${formatFilterSnapshot()}`,
        `Cohort records: ${total.toLocaleString("en-US")}`,
        `Known outcome records: ${outcomeRows.length.toLocaleString("en-US")}`,
        `Recorded Status=Yes share: ${rateText}`,
        `Mean recorded cholesterol value: ${Number.isFinite(avgChol) ? avgChol.toFixed(1) : "-"} (unit undocumented; valid n=${chol.length})`,
        `Recorded Status=Yes share by smoking label: Smoking Yes ${shareFor(smoker)} vs Smoking No ${shareFor(nonSmoker)}`,
        "The source Yes/No outcome labels are undocumented and are not verified diagnoses.",
        "Interpretation: descriptive within this file only; sampling design and target population are undocumented.",
        "Disclaimer: educational analytics only; not validated for clinical use."
      ].join("\n");
    }

    function generateClinicalBrief() {
      if (!briefOutput) return;
      briefOutput.textContent = generateClinicalBriefText();
    }

    function exportClinicalBriefPdf() {
      if (!window.jspdf) return;
      const briefText = briefOutput && briefOutput.textContent !== "No brief generated yet."
        ? briefOutput.textContent
        : generateClinicalBriefText();
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const margin = 32;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const wrapped = pdf.splitTextToSize(briefText, pageWidth - margin * 2);
      pdf.setFontSize(11);
      pdf.text(wrapped, margin, 42);
      pdf.save("cohort-brief.pdf");
      if (briefOutput) briefOutput.textContent = briefText;
    }

    function runCompare() {
      const base = currentFilteredData;
      const cohortA = getCohortData(base, {
        gender: cohortAGender ? cohortAGender.value : "all",
        smoking: cohortASmoking ? cohortASmoking.value : "all"
      });
      const cohortB = getCohortData(base, {
        gender: cohortBGender ? cohortBGender.value : "all",
        smoking: cohortBSmoking ? cohortBSmoking.value : "all"
      });

      const mA = cohortMetrics(cohortA);
      const mB = cohortMetrics(cohortB);
      if (!mA.total || !mB.total) {
        const empty = [!mA.total ? "A" : null, !mB.total ? "B" : null].filter(Boolean).join(" and ");
        if (compareSummary) {
          compareSummary.textContent = `No records in cohort ${empty} under the active global filters. Reset or widen filters and try again.`;
        }
        d3.select("#compare-chart").selectAll("*").remove();
        return;
      }
      const outcomeRowsA = cohortA.filter(row => ["Yes", "No"].includes(row["Heart Disease Status"]));
      const outcomeRowsB = cohortB.filter(row => ["Yes", "No"].includes(row["Heart Disease Status"]));
      const outcomeSetB = new Set(outcomeRowsB);
      const overlapCount = outcomeRowsA.reduce((count, row) => count + (outcomeSetB.has(row) ? 1 : 0), 0);
      const ciA = mA.outcomeN ? proportionCI(mA.yes, mA.outcomeN) : null;
      const ciB = mB.outcomeN ? proportionCI(mB.yes, mB.outcomeN) : null;
      const rd = overlapCount === 0 && mA.outcomeN && mB.outcomeN
        ? riskDifferenceCI(mA.yes, mA.outcomeN, mB.yes, mB.outcomeN)
        : null;

      if (compareSummary) {
        const cholA = Number.isFinite(mA.avgChol) ? `${mA.avgChol.toFixed(1)} (unit undocumented)` : "not available";
        const cholB = Number.isFinite(mB.avgChol) ? `${mB.avgChol.toFixed(1)} (unit undocumented)` : "not available";
        const rateA = mA.outcomeN && ciA
          ? `${mA.yes}/${mA.outcomeN} (${mA.rate.toFixed(1)}%; nominal 95% Wilson CI ${(ciA.low * 100).toFixed(1)}–${(ciA.high * 100).toFixed(1)}%)`
          : "not available (no known outcomes)";
        const rateB = mB.outcomeN && ciB
          ? `${mB.yes}/${mB.outcomeN} (${mB.rate.toFixed(1)}%; nominal 95% Wilson CI ${(ciB.low * 100).toFixed(1)}–${(ciB.high * 100).toFixed(1)}%)`
          : "not available (no known outcomes)";
        let differenceText = "Observed rate difference is unavailable because at least one cohort has no known outcomes.";
        if (Number.isFinite(mA.rate) && Number.isFinite(mB.rate)) {
          const rateDifference = mA.rate - mB.rate;
          differenceText = rd && rd.valid
            ? `Observed difference A − B=${rateDifference >= 0 ? "+" : ""}${rateDifference.toFixed(1)} pp (nominal 95% Newcombe hybrid-score CI ${(rd.low * 100).toFixed(1)} to ${(rd.high * 100).toFixed(1)}; independent-binomial assumption).`
            : `Observed difference A − B=${rateDifference >= 0 ? "+" : ""}${rateDifference.toFixed(1)} pp; no independent-group difference interval shown because cohorts overlap (${fmtInt(overlapCount)} shared outcome records).`;
        }
        compareSummary.textContent = `A: records n=${mA.total}, known status-label n=${mA.outcomeN}, Status=Yes=${rateA}, mean raw cholesterol=${cholA} | B: records n=${mB.total}, known status-label n=${mB.outcomeN}, Status=Yes=${rateB}, mean raw cholesterol=${cholB}. ${differenceText} Descriptive and unadjusted; source label definition, target population, and sampling design are undocumented.`;
      }
      renderCompareChart(mA, mB);
    }

    function refresh() {
      updatePrintCohortSummary();
      renderAll(data, filters);
      runCompare();
      renderRiskMatrix();
      syncFiltersToUrl();
      pulseChartRefresh();
      if (storyPlaying) {
        stopStory(false);
        playStory();
      }
    }

    window.addEventListener("dashboard:linked-filter", (event) => {
      const { key, value } = event.detail || {};
      if (!["age", "gender", "smoking"].includes(key)) return;
      filters[key] = filters[key] === value ? "all" : value;
      syncFilterControlsFromState();
      refresh();
      const status = document.getElementById("cohort-link-status");
      if (status) status.textContent = filters[key] === "all"
        ? `Cleared ${key} selection. All linked charts show the broader cohort.`
        : `Filtered all charts by ${key}: ${value}. Select the same mark again or use Reset Filters to clear.`;
    });

    if (ageSel) {
      ageSel.addEventListener("change", function () {
        filters.age = this.value;
        refresh();
      });
    }
    if (genderSel) {
      genderSel.addEventListener("change", function () {
        filters.gender = this.value;
        refresh();
      });
    }
    if (smokingSel) {
      smokingSel.addEventListener("change", function () {
        filters.smoking = this.value;
        refresh();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        filters.age = "all";
        filters.gender = "all";
        filters.smoking = "all";
        if (ageSel) ageSel.value = "all";
        if (genderSel) genderSel.value = "all";
        if (smokingSel) smokingSel.value = "all";
        refresh();
      });
    }
    if (printDashboardBtn) printDashboardBtn.addEventListener("click", () => window.print());
    if (copyCohortLinkBtn) copyCohortLinkBtn.addEventListener("click", copyCohortLink);
    if (accessibleChartSelect) {
      accessibleChartSelect.addEventListener("change", () => renderAccessibleChartTable(currentFilteredData));
    }
    window.addEventListener("popstate", () => {
      readFiltersFromUrl();
      syncFilterControlsFromState();
      refresh();
    });

    if (exportPngBtn) {
      exportPngBtn.addEventListener("click", async () => {
        const targetId = exportChartSel ? exportChartSel.value : "chart1";
        const svgEl = getChartSvgById(targetId);
        if (!svgEl) return;
        const pngUrl = await svgToPngDataUrl(svgEl);
        downloadDataUrl(`${targetId}.png`, pngUrl);
      });
    }

    if (exportPdfBtn) {
      exportPdfBtn.addEventListener("click", async () => {
        const targetId = exportChartSel ? exportChartSel.value : "chart1";
        const svgEl = getChartSvgById(targetId);
        if (!svgEl || !window.jspdf) return;

        const pngUrl = await svgToPngDataUrl(svgEl);
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        pdf.setFontSize(13);
        pdf.text(`Heart Disease Dashboard - ${targetId}`, 24, 28);
        pdf.addImage(pngUrl, "PNG", 24, 40, pageWidth - 48, pageHeight - 72);
        pdf.save(`${targetId}.pdf`);
      });
    }

    if (storyPlayBtn) storyPlayBtn.addEventListener("click", playStory);
    if (storyStopBtn) storyStopBtn.addEventListener("click", () => {
      if (storyPlaying) pauseStory(true);
      else stopStory(true);
    });
    if (storyPreviousBtn) storyPreviousBtn.addEventListener("click", () => {
      pauseStory(false);
      displayStoryStep(storyIndex <= 0 ? 0 : storyIndex - 1);
    });
    if (storyNextBtn) storyNextBtn.addEventListener("click", () => {
      pauseStory(false);
      if (storyIndex < 0) displayStoryStep(0);
      else advanceStory();
    });

    if (compareRunBtn) {
      compareRunBtn.addEventListener("click", runCompare);
    }

    if (aiAskBtn) aiAskBtn.addEventListener("click", runAiQuery);
    if (aiQueryInput) {
      aiQueryInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") runAiQuery();
      });
    }
    if (briefGenerateBtn) briefGenerateBtn.addEventListener("click", generateClinicalBrief);
    if (briefExportBtn) briefExportBtn.addEventListener("click", exportClinicalBriefPdf);
    if (aiExplainBtn) aiExplainBtn.addEventListener("click", runAiExplainChart);
    if (aiExplainChartSel) aiExplainChartSel.addEventListener("change", runAiExplainChart);
    if (riskMatrixClearBtn) {
      riskMatrixClearBtn.addEventListener("click", () => {
        filters.age = "all";
        filters.smoking = "all";
        syncFilterControlsFromState();
        refresh();
        if (riskMatrixSummary) {
          riskMatrixSummary.textContent = "Matrix filters cleared: Age=all, Smoking=all.";
        }
      });
    }
    if (scenarioSaveBtn) scenarioSaveBtn.addEventListener("click", saveCurrentScenario);
    if (scenarioLoadBtn) scenarioLoadBtn.addEventListener("click", loadScenario);
    if (scenarioDeleteBtn) scenarioDeleteBtn.addEventListener("click", deleteScenario);
    if (scenarioRenameBtn) scenarioRenameBtn.addEventListener("click", renameScenario);
    if (scenarioDuplicateBtn) scenarioDuplicateBtn.addEventListener("click", duplicateScenario);
    if (scenarioExportBtn) scenarioExportBtn.addEventListener("click", exportScenariosJson);
    if (scenarioImportBtn && scenarioImportFile) {
      scenarioImportBtn.addEventListener("click", () => scenarioImportFile.click());
    }
    if (scenarioImportFile) scenarioImportFile.addEventListener("change", handleScenarioImportFile);
    if (scenarioPins) {
      scenarioPins.addEventListener("click", (event) => {
        const btn = event.target.closest("button[data-id]");
        if (!btn) return;
        const list = readScenarios();
        const item = list.find(x => x.id === btn.dataset.id);
        if (!item) return;
        applyScenarioFilters(item);
        if (scenarioSelect) scenarioSelect.value = item.id;
        if (scenarioResult) scenarioResult.textContent = `Pinned scenario loaded: '${item.name}'.`;
      });
    }
    if (scenarioCompareBtn) scenarioCompareBtn.addEventListener("click", compareSavedScenarios);
    if (fullReportBtn) fullReportBtn.addEventListener("click", exportFullReportPdf);

    const analysisWorkbench = document.getElementById("analysis-workbench");
    if (analysisWorkbench) {
      analysisWorkbench.addEventListener("toggle", () => {
        if (analysisWorkbench.open) requestAnimationFrame(renderRiskMatrix);
      });
    }

    refreshScenarioUi();
    renderExplainActions(["Choose a chart to see descriptive notes."]);

    readFiltersFromUrl();
    syncFilterControlsFromState();
    refresh();
    renderStoryList();
  }).catch((error) => {
    console.error("Error loading CSV in dashboard.js:", error);
  });
});
