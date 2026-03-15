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

// ===== VISUAL STYLE TOGGLE: Fresh Clinic -> Youth Pop -> Neon Cardio =====
(function () {
  const key = "dashboard-style";
  const html = document.documentElement;
  const body = document.body;
  const MODES = ["fresh", "youth", "neon"];

  function syncButton(mode) {
    const btn = document.getElementById("style-toggle");
    if (!btn) return;
    if (mode === "youth") {
      btn.textContent = "Palette: Youth Pop";
    } else if (mode === "neon") {
      btn.textContent = "Palette: Neon Cardio";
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
  // Danh sách các biểu đồ
  const charts = [
    { id: "chart1", title: "", type: "bar" },
    { id: "chart2", title: "", type: "pie" },
    { id: "chart3", title: "", type: "groupedBar" },
    { id: "chart4", title: "", type: "stackedBar" },
    { id: "chart5", title: "", type: "cholesterolBar" },
    { id: "chart6", title: "", type: "boxPlot" },
    { id: "chart7", title: "", type: "familyHistoryPie" },
    { id: "chart8", title: "", type: "histogram" }
  ];

  const VIZ = {
    diseaseYes: "#E76F51",
    diseaseNo: "#2A9D8F",
    genderMale: "#2A9D8F",
    genderFemale: "#E76F51",
    cohortA: "#4E79A7",
    cohortB: "#9C6ADE"
  };

  // ============ HÀM VẼ – GIỮ NGUYÊN LOGIC, CHỈ CHỈNH TOOLTIP CHUNG ============

  // Hàm vẽ biểu đồ cột theo nhóm tuổi (Domain 1)
  function drawBarChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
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

    const ageBins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
    const ageLabels = ["<16", "16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80", ">80"];

    const getAgeGroup = (age) => {
      if (age < 16) return "<16";
      if (age >= 80) return ">80";
      for (let i = 0; i < ageBins.length - 1; i++) {
        if (age >= ageBins[i] && age < ageBins[i + 1]) {
          return `${ageBins[i]}-${ageBins[i + 1]}`;
        }
      }
      return ">80";
    };

    filteredData.forEach(d => {
      d.Age = +d.Age;
      d.AgeGroup = getAgeGroup(d.Age);
    });

    const groupedData = d3.rollup(
      filteredData,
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
        No: statusMap.get("No") || 0
      });
    });

    const width = 400;
    const height = 340;
    const margin = { top: 30, right: 20, bottom: 80, left: 40 };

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
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Age Group: ${d.ageGroup}<br>Status: Yes<br>Count: ${d.Yes}`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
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
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Age Group: ${d.ageGroup}<br>Status: No<br>Count: ${d.No}`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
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
      .text("Number of Patients");

    svg.append("text")
      .attr("x", width / 2)
      .attr("y", margin.top / 2)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ tròn (Domain 2)
  function drawPieChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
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

    const groupedData = d3.rollup(
      filteredData,
      v => v.length,
      d => d.Gender,
      d => d["Heart Disease Status"]
    );

    const maleData = [
      { status: "Yes", count: groupedData.get("Male")?.get("Yes") || 0 },
      { status: "No", count: groupedData.get("Male")?.get("No") || 0 }
    ];
    const femaleData = [
      { status: "Yes", count: groupedData.get("Female")?.get("Yes") || 0 },
      { status: "No", count: groupedData.get("Female")?.get("No") || 0 }
    ];

    const maleTotal = d3.sum(maleData, d => d.count);
    const femaleTotal = d3.sum(femaleData, d => d.count);
    maleData.forEach(d => d.percent = maleTotal > 0 ? (d.count / maleTotal * 100) : 0);
    femaleData.forEach(d => d.percent = femaleTotal > 0 ? (d.count / femaleTotal * 100) : 0);

    const width = 429, height = 340;
    const radius = Math.min(width / 2, height - 80) / 2;

    container.selectAll("svg").remove();
    const svgContainer = container
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("class", "pie_chart-container");

    svgContainer.append("text")
      .attr("x", width / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);

    d3.select(`.tooltip-${containerId}`).remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", `tooltip tooltip-${containerId}`)
      .style("opacity", 0);

    const maleSvg = svgContainer.append("g")
      .attr("transform", `translate(${width / 4}, ${height / 2})`);

    const femaleSvg = svgContainer.append("g")
      .attr("transform", `translate(${3 * width / 4}, ${height / 2})`);

    const color = d3.scaleOrdinal()
      .domain(["Yes", "No"])
      .range([VIZ.diseaseYes, VIZ.diseaseNo]);

    const pie = d3.pie().value(d => d.count).sort(null);

    const arc = d3.arc().innerRadius(0).outerRadius(radius);

    const maleArcs = maleSvg.selectAll(".arc")
      .data(pie(maleData))
      .enter().append("g").attr("class", "arc");

    maleArcs.append("path")
      .attr("d", arc)
      .attr("fill", d => color(d.data.status))
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Gender: Male<br>Status: ${d.data.status}<br>Count: ${d.data.count}<br>Percent: ${d.data.percent.toFixed(1)}%`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    maleArcs.append("text")
      .attr("transform", d => `translate(${arc.centroid(d)})`)
      .attr("dy", ".35em")
      .attr("text-anchor", "middle")
      .attr("class", "label")
      .style("font-size", "7px")
      .text(d => d.data.percent > 0 ? `${d.data.percent.toFixed(1)}%` : "");

    maleSvg.append("text")
      .attr("x", 0)
      .attr("y", -radius - 10)
      .attr("text-anchor", "middle")
      .style("font-size", "8px")
      .text("Male");

    const femaleArcs = femaleSvg.selectAll(".arc")
      .data(pie(femaleData))
      .enter().append("g").attr("class", "arc");

    femaleArcs.append("path")
      .attr("d", arc)
      .attr("fill", d => color(d.data.status))
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Gender: Female<br>Status: ${d.data.status}<br>Count: ${d.data.count}<br>Percent: ${d.data.percent.toFixed(1)}%`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
        tooltip.transition().duration(300).style("opacity", 0);
      });

    femaleArcs.append("text")
      .attr("transform", d => `translate(${arc.centroid(d)})`)
      .attr("dy", ".35em")
      .attr("text-anchor", "middle")
      .attr("class", "label")
      .style("font-size", "7px")
      .text(d => d.data.percent > 0 ? `${d.data.percent.toFixed(1)}%` : "");

    femaleSvg.append("text")
      .attr("x", 0)
      .attr("y", -radius - 10)
      .attr("text-anchor", "middle")
      .style("font-size", "8px")
      .text("Female");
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
      filteredData.filter(d => d.Smoking === "Yes" || d.Smoking === "No"),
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

    const margin = { top: 30, right: 100, bottom: 80, left: 70 };
    const width = 500 - margin.left - margin.right;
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
      .text("Number of Patients");

    g.selectAll(".bar-group")
      .data(currentData)
      .join("g")
      .attr("class", "bar-group")
      .attr("transform", d => `translate(${x0(d.Smoking)},0)`)
      .selectAll("rect")
      .data(d => keys.map(key => ({ key, value: d[key], total: d.Total, smoking: d.Smoking })))
      .join("rect")
      .attr("x", d => x1(d.key))
      .attr("y", d => y(d.value))
      .attr("width", x1.bandwidth())
      .attr("height", d => height - y(d.value))
      .attr("fill", d => color(d.key))
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        g.selectAll("rect").filter(e => e !== d).attr("opacity", 0.3);
        const percent = ((d.value / d.total) * 100).toFixed(1);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Smoking: ${d.smoking}<br/>Heart Disease: ${d.key}<br/>Count: ${d.value}<br/>Percentage: ${percent}%`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function () {
        g.selectAll("rect").attr("opacity", 0.7);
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
      filteredData.filter(d => ["High", "Medium", "Low"].includes(d["Exercise Habits"])),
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

    const margin = { top: 30, right: 100, bottom: 80, left: 90 };
    const width = 530 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 330)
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
      .text("Number of Patients");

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
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        const key = d3.select(this.parentNode).datum().key;
        const count = d[1] - d[0];
        const percent = d.data.Total ? ((count / d.data.Total) * 100).toFixed(1) : 0;
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Exercise: ${d.data.Exercise}<br/>Heart Disease: ${key}<br/>Count: ${count}<br/>Percentage: ${percent}%`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function () {
        d3.selectAll("rect").attr("opacity", 0.7);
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

    filteredData.forEach(d => d["Cholesterol Level"] = +d["Cholesterol Level"]);

    const avgData = d3.rollups(
      filteredData,
      v => d3.mean(v, d => d["Cholesterol Level"]),
      d => d["Heart Disease Status"]
    ).map(([status, avg]) => ({ status, avg }));

    const margin = { top: 30, right: 20, bottom: 60, left: 60 };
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
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        tooltip.transition().duration(200).style("opacity", 1);
        tooltip.html(`Status: ${d.status}<br>Avg Cholesterol: ${d.avg.toFixed(1)}`)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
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
      .text("Avg Cholesterol Level");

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

    filteredData.forEach(d => {
      d.BMI = +d.BMI;
      d.status = d["Heart Disease Status"];
    });

    const groupedData = d3.group(filteredData, d => d.status);
    const statuses = ["No", "Yes"];
    const boxData = statuses.map(status => {
      const values = groupedData.get(status)?.map(d => d.BMI).sort(d3.ascending) || [];
      const q1 = d3.quantile(values, 0.25);
      const median = d3.quantile(values, 0.5);
      const q3 = d3.quantile(values, 0.75);
      const iqr = q3 - q1;
      const min = Math.max(q1 - 1.5 * iqr, d3.min(values));
      const max = Math.min(q3 + 1.5 * iqr, d3.max(values));
      const outliers = values.filter(v => v < min || v > max);
      return { status, q1, median, q3, min, max, outliers, values };
    });

    const margin = { top: 30, right: 50, bottom: 60, left: 60 };
    const width = 430 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 330)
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
        .attr("opacity", 0.7)
        .on("mouseover", function (event) {
          d3.select(this).attr("opacity", 0.9);
          tooltip.style("opacity", 1)
            .html(`Status: ${d.status}<br>Median: ${d.median.toFixed(1)}<br>Q1: ${d.q1.toFixed(1)}<br>Q3: ${d.q3.toFixed(1)}<br>Min: ${d.min.toFixed(1)}<br>Max: ${d.max.toFixed(1)}`)
            .style("left", (event.pageX + 5) + "px")
            .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function () {
          d3.select(this).attr("opacity", 0.7);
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
              .html(`Status: ${d.status}<br>Exotic BMI: ${v.toFixed(1)}`)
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
      .attr("x", 330 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // Hàm vẽ biểu đồ tròn theo tiền sử gia đình (Domain 7)
  function drawFamilyHistoryPieChart(containerId, data, title, ageFilter = "all", statusFilter = "all") {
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

    const originalData = d3.rollup(
      filteredData.filter(d => d["Family Heart Disease"] === "Yes" || d["Family Heart Disease"] === "No"),
      v => {
        const yesCount = v.filter(d => d["Heart Disease Status"] === "Yes").length;
        const noCount = v.filter(d => d["Heart Disease Status"] === "No").length;
        const total = yesCount + noCount;
        return {
          Yes: total > 0 ? (yesCount / total * 100) : 0,
          No: total > 0 ? (noCount / total * 100) : 0,
          YesCount: yesCount,
          NoCount: noCount,
          Total: total
        };
      },
      d => d["Family Heart Disease"]
    );

    const currentData = Array.from(originalData, ([FamilyHistory, counts]) => ({
      FamilyHistory,
      ...counts
    }));

    const margin = { top: 30, right: -100, bottom: 60, left: 30 };
    const width = 290 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 490)
      .attr("height", 340)
      .attr("class", "pie_chart-container");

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

    const radius = Math.min(width / 2, height) / 2;
    const color = d3.scaleOrdinal().domain(["Yes", "No"]).range([VIZ.diseaseYes, VIZ.diseaseNo]);
    const keys = ["Yes", "No"];

    const pie = d3.pie().sort(null).value(d => d.value);
    const arc = d3.arc().innerRadius(0).outerRadius(radius - 10);
    const labelArc = d3.arc().innerRadius(radius - 40).outerRadius(radius - 40);

    const piePositions = [
      { x: width / 4, y: height / 2, label: "Yes" },
      { x: 3 * width / 4, y: height / 2, label: "No" }
    ];

    piePositions.forEach((pos) => {
      const dataItem = currentData.find(d => d.FamilyHistory === pos.label);
      if (!dataItem || dataItem.Total === 0) return;

      const pieData = pie(keys.map(key => ({
        key: key,
        value: dataItem[key],
        count: dataItem[key === "Yes" ? "YesCount" : "NoCount"]
      })));

      const pieGroup = g.append("g").attr("transform", `translate(${pos.x},${pos.y})`);

      pieGroup.selectAll(".arc")
        .data(pieData)
        .enter().append("path")
        .attr("class", "arc")
        .attr("d", arc)
        .attr("fill", d => color(d.data.key))
        .attr("opacity", 0.7)
        .on("mouseover", function (event, d) {
          d3.select(this).attr("opacity", 0.9);
          tooltip.style("opacity", 1)
            .html(`Status: ${d.data.key === "Yes" ? "Has disease" : "No disease"}<br>Percentage: ${d.data.value.toFixed(1)}%<br>Count: ${d.data.count}`)
            .style("left", (event.pageX + 5) + "px")
            .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function () {
          d3.select(this).attr("opacity", 0.7);
          tooltip.style("opacity", 0);
        });

      pieGroup.selectAll(".label")
        .data(pieData)
        .enter().append("text")
        .attr("transform", d => `translate(${labelArc.centroid(d)})`)
        .attr("dy", ".35em")
        .attr("text-anchor", "middle")
        .attr("fill", d => d.data.key === "No" ? "#fff" : "#000")
        .style("font-size", "10px")
        .style("font-weight", "bold")
        .text(d => d.data.value.toFixed(1) + "%");

      pieGroup.append("text")
        .attr("y", radius + 20)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("font-weight", "bold")
        .text(pos.label);
    });

    svg.append("text")
      .attr("x", 290 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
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

    const margin = { top: 30, right: 50, bottom: 60, left: 40 };
    const width = 500 - margin.left - margin.right;
    const height = 340 - margin.top - margin.bottom;

    container.selectAll("svg").remove();
    const svg = container
      .append("svg")
      .attr("width", 420)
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

    const rawExtent = d3.extent(filteredData, d => d.Cholesterol);
    const cholesterolExtent = [rawExtent[0], 320];
    const binWidth = 10;
    const thresholds = d3.range(Math.floor(cholesterolExtent[0]), cholesterolExtent[1] + binWidth, binWidth);

    const maleData = filteredData.filter(d => d.Gender === "Male");
    const femaleData = filteredData.filter(d => d.Gender === "Female");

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
        .tickValues(thresholds.filter(d => d !== 320 && d !== 310)))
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
      .text("Number of People");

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
      .attr("opacity", 0.7)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.9);
        tooltip.style("opacity", 1)
          .html(`<strong>${d.key}:</strong> ${d.value} people<br><strong>Range:</strong> ${d.x0}–${d.x1} mg/dL`)
          .style("left", (event.pageX + 5) + "px")
          .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 0.7);
        tooltip.style("opacity", 0);
      });

    svg.append("text")
      .attr("x", 330 / 2)
      .attr("y", 15)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text(title);
  }

  // ================== KPI helpers ==================
  const fmtInt = (n) => n.toLocaleString("en-US");
  const fmt1 = (n) => (isFinite(n) ? n.toFixed(1) : "—");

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

  // Wald CI for risk difference between two independent proportions.
  function riskDifferenceCI(successA, totalA, successB, totalB, z = 1.96) {
    if (!totalA || !totalB) {
      return { diff: 0, low: 0, high: 0, valid: false };
    }
    const pA = successA / totalA;
    const pB = successB / totalB;
    const diff = pA - pB;
    const se = Math.sqrt((pA * (1 - pA)) / totalA + (pB * (1 - pB)) / totalB);
    const low = diff - z * se;
    const high = diff + z * se;
    return {
      diff,
      low,
      high,
      valid: Number.isFinite(low) && Number.isFinite(high)
    };
  }

  function matchAgeFilter(age, ageFilter) {
    if (ageFilter === "all") return true;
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
        (filters.status === "all" || d["Heart Disease Status"] === filters.status) &&
        (filters.gender === "all" || d.Gender === filters.gender) &&
        (filters.smoking === "all" || smoking === filters.smoking)
      );
    });
  }

  function updateKpis(filtered) {
    const total = filtered.length;
    const yesCount = filtered.filter(d => d["Heart Disease Status"] === "Yes").length;
    const rate = total ? (yesCount / total) * 100 : 0;
    const cholVals = filtered
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v) && v > 0);
    const avgChol = cholVals.length ? d3.mean(cholVals) : NaN;

    const elTotal = document.getElementById("kpi-total");
    const elRate = document.getElementById("kpi-rate");
    const elChol = document.getElementById("kpi-chol");
    if (elTotal) elTotal.textContent = fmtInt(total);
    if (elRate) elRate.textContent = fmt1(rate) + "%";
    if (elChol) elChol.textContent = fmt1(avgChol) + " mg/dL";
  }

  function updateInsights(filtered) {
    const insight1 = document.getElementById("insight-1");
    const insight2 = document.getElementById("insight-2");
    const insight3 = document.getElementById("insight-3");

    if (!filtered.length) {
      if (insight1) insight1.textContent = "No data for current filters. Try broadening conditions.";
      if (insight2) insight2.textContent = "Tip: Reset filters to view complete population patterns.";
      if (insight3) insight3.textContent = "No risk insight can be computed with an empty cohort.";
      return;
    }

    const byAge = d3.rollup(
      filtered,
      v => {
        const yes = v.filter(d => d["Heart Disease Status"] === "Yes").length;
        return v.length ? (yes / v.length) * 100 : 0;
      },
      d => {
        const a = +d.Age;
        if (a < 16) return "<16";
        if (a >= 80) return ">80";
        const bins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
        for (let i = 0; i < bins.length - 1; i++) {
          if (a >= bins[i] && a < bins[i + 1]) return `${bins[i]}-${bins[i + 1]}`;
        }
        return ">80";
      }
    );

    const bestAge = Array.from(byAge.entries()).sort((a, b) => b[1] - a[1])[0];

    const smoker = filtered.filter(d => normalizeSmoking(d.Smoking) === "Yes");
    const nonsmoker = filtered.filter(d => normalizeSmoking(d.Smoking) === "No");
    const smokerRate = smoker.length
      ? (smoker.filter(d => d["Heart Disease Status"] === "Yes").length / smoker.length) * 100
      : 0;
    const nonSmokerRate = nonsmoker.length
      ? (nonsmoker.filter(d => d["Heart Disease Status"] === "Yes").length / nonsmoker.length) * 100
      : 0;

    const cholYes = filtered
      .filter(d => d["Heart Disease Status"] === "Yes")
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v));
    const cholNo = filtered
      .filter(d => d["Heart Disease Status"] === "No")
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v));

    const meanYes = cholYes.length ? d3.mean(cholYes) : 0;
    const meanNo = cholNo.length ? d3.mean(cholNo) : 0;
    const delta = meanYes - meanNo;

    if (insight1) {
      insight1.textContent = bestAge
        ? `Highest risk age bin: ${bestAge[0]} (${bestAge[1].toFixed(1)}% Heart Disease).`
        : "Age bin insight unavailable for this filter set.";
    }

    if (insight2) {
      insight2.textContent = `Smoking risk contrast: Smoker ${smokerRate.toFixed(1)}% vs Non-smoker ${nonSmokerRate.toFixed(1)}%.`;
    }

    if (insight3) {
      insight3.textContent = `Cholesterol gap (Yes - No): ${delta.toFixed(1)} mg/dL (${meanYes.toFixed(1)} vs ${meanNo.toFixed(1)}).`;
    }
  }

  function updateBenchmarks(filtered) {
    const elSample = document.getElementById("benchmark-sample");
    const elPrev = document.getElementById("benchmark-prevalence");
    const elGap = document.getElementById("benchmark-risk-gap");
    const elConf = document.getElementById("benchmark-confidence");
    const elNote = document.getElementById("benchmark-note");

    if (!elSample || !elPrev || !elGap || !elConf || !elNote) return;

    if (!filtered.length) {
      elSample.textContent = "0 records";
      elPrev.textContent = "-";
      elGap.textContent = "-";
      elConf.textContent = "Low";
      elConf.className = "benchmark-badge low";
      elNote.textContent = "No records match current filters. Reset filters for stronger evidence.";
      return;
    }

    const total = filtered.length;
    const yes = filtered.filter(d => d["Heart Disease Status"] === "Yes").length;
    const prevalence = total ? (yes / total) * 100 : 0;
    const prevalenceCI = proportionCI(yes, total);

    const smokers = filtered.filter(d => normalizeSmoking(d.Smoking) === "Yes");
    const nonsmokers = filtered.filter(d => normalizeSmoking(d.Smoking) === "No");
    const smokerYes = smokers.filter(d => d["Heart Disease Status"] === "Yes").length;
    const nonSmokerYes = nonsmokers.filter(d => d["Heart Disease Status"] === "Yes").length;
    const smokerRate = smokers.length
      ? (smokerYes / smokers.length) * 100
      : 0;
    const nonSmokerRate = nonsmokers.length
      ? (nonSmokerYes / nonsmokers.length) * 100
      : 0;
    const riskGapCI = riskDifferenceCI(smokerYes, smokers.length, nonSmokerYes, nonsmokers.length);
    const gap = smokerRate - nonSmokerRate;

    let confidence = "Low";
    let confClass = "benchmark-badge low";
    const ciWidthPct = prevalenceCI.width * 100;
    if (total >= 3000 && ciWidthPct <= 3) {
      confidence = "High";
      confClass = "benchmark-badge";
    } else if (total >= 1000 && ciWidthPct <= 6) {
      confidence = "Medium";
      confClass = "benchmark-badge medium";
    }

    const direction = gap > 0 ? "higher" : (gap < 0 ? "lower" : "equal");

    elSample.textContent = `${fmtInt(total)} records`;
    elPrev.textContent = `${prevalence.toFixed(1)}% (95% CI ${
      (prevalenceCI.low * 100).toFixed(1)
    }-${(prevalenceCI.high * 100).toFixed(1)})`;
    elGap.textContent = riskGapCI.valid
      ? `${Math.abs(gap).toFixed(1)} pts (${direction}; 95% CI ${
        (riskGapCI.low * 100).toFixed(1)
      } to ${(riskGapCI.high * 100).toFixed(1)})`
      : `${Math.abs(gap).toFixed(1)} pts (${direction})`;
    elConf.textContent = confidence;
    elConf.className = confClass;
    elNote.textContent = `Smoker risk ${smokerRate.toFixed(1)}% vs non-smoker ${nonSmokerRate.toFixed(1)}% in current filtered cohort. Cohort prevalence CI width: ${ciWidthPct.toFixed(1)} pts.`;
  }

  function updateTrustPanel(fullData, filtered) {
    const elSource = document.getElementById("trust-source");
    const elCount = document.getElementById("trust-count");
    const elMissing = document.getElementById("trust-missing");
    const elUpdated = document.getElementById("trust-updated");
    const elNote = document.getElementById("trust-note");
    if (!elSource || !elCount || !elMissing || !elUpdated || !elNote) return;

    const totalFull = fullData.length || 0;
    const totalFiltered = filtered.length || 0;
    const keyFields = ["Age", "Gender", "Heart Disease Status", "Cholesterol Level", "Smoking"];

    let missingCounter = 0;
    keyFields.forEach(field => {
      fullData.forEach(row => {
        const val = row[field];
        if (val === undefined || val === null || `${val}`.trim() === "") {
          missingCounter += 1;
        }
      });
    });

    const denominator = totalFull * keyFields.length;
    const missingRate = denominator ? (missingCounter / denominator) * 100 : 0;

    elSource.textContent = "Preprocessing_project_heart_disease.csv";
    elCount.textContent = `${fmtInt(totalFiltered)} / ${fmtInt(totalFull)}`;
    elMissing.textContent = `${missingRate.toFixed(2)}%`;
    elUpdated.textContent = new Date().toLocaleString("en-GB", { hour12: false });
    elNote.textContent = totalFiltered < 300
      ? "Cohort is narrow; interpret findings carefully and validate against larger samples."
      : "Filter-adjusted cohort is sufficiently broad for directional exploration.";
  }

  function renderAll(data, filters) {
    const filtered = getFilteredData(data, filters);
    currentFilteredData = filtered;
    updateKpis(filtered);
    updateInsights(filtered);
    updateBenchmarks(filtered);
    updateTrustPanel(data, filtered);

    charts.forEach(chart => {
      try {
        if (chart.type === "bar") {
          drawBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "pie") {
          drawPieChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "groupedBar") {
          drawGroupedBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "stackedBar") {
          drawStackedBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "cholesterolBar") {
          drawCholesterolBarChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "boxPlot") {
          drawBoxPlotChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "familyHistoryPie") {
          drawFamilyHistoryPieChart(chart.id, filtered, chart.title, "all", "all");
        } else if (chart.type === "histogram") {
          drawHistogramChart(chart.id, filtered, chart.title, "all", "all");
        }
      } catch (error) {
        console.error(`Error drawing chart for ${chart.id}:`, error);
      }
    });

    // Accessibility baseline: mark each rendered chart SVG as an image with readable label.
    document.querySelectorAll(".chart").forEach(chartEl => {
      const titleEl = chartEl.querySelector("h3");
      const svgEl = chartEl.querySelector("svg");
      if (!svgEl) return;
      const title = titleEl ? titleEl.textContent.trim() : "Heart disease chart";
      svgEl.setAttribute("role", "img");
      svgEl.setAttribute("aria-label", title);
    });

    updateStoryDraft(filtered);
  }

  function buildStorySteps(filtered) {
    if (!filtered.length) {
      return [{ chartId: "chart1", text: "No active cohort. Reset filters to generate story steps." }];
    }

    const total = filtered.length;
    const diseaseYes = filtered.filter(d => d["Heart Disease Status"] === "Yes").length;
    const diseaseRate = total ? (diseaseYes / total) * 100 : 0;

    const byGender = d3.rollup(
      filtered,
      v => ({
        count: v.length,
        yes: v.filter(d => d["Heart Disease Status"] === "Yes").length
      }),
      d => d.Gender
    );
    const topGender = Array.from(byGender.entries())
      .map(([g, v]) => ({
        gender: g,
        rate: v.count ? (v.yes / v.count) * 100 : 0
      }))
      .sort((a, b) => b.rate - a.rate)[0];

    const bySmoking = d3.rollup(
      filtered,
      v => ({
        count: v.length,
        yes: v.filter(d => d["Heart Disease Status"] === "Yes").length
      }),
      d => normalizeSmoking(d.Smoking)
    );
    const smokeYesRate = bySmoking.get("Yes")?.count ? (bySmoking.get("Yes").yes / bySmoking.get("Yes").count) * 100 : 0;
    const smokeNoRate = bySmoking.get("No")?.count ? (bySmoking.get("No").yes / bySmoking.get("No").count) * 100 : 0;

    const byExercise = d3.rollup(
      filtered,
      v => ({
        count: v.length,
        yes: v.filter(d => d["Heart Disease Status"] === "Yes").length
      }),
      d => d["Exercise Habits"]
    );
    const topExerciseRisk = Array.from(byExercise.entries())
      .map(([habit, v]) => ({
        habit,
        rate: v.count ? (v.yes / v.count) * 100 : 0
      }))
      .sort((a, b) => b.rate - a.rate)[0];

    const bmiYes = filtered
      .filter(d => d["Heart Disease Status"] === "Yes")
      .map(d => +d.BMI)
      .filter(v => !Number.isNaN(v));
    const bmiNo = filtered
      .filter(d => d["Heart Disease Status"] === "No")
      .map(d => +d.BMI)
      .filter(v => !Number.isNaN(v));

    const medYes = bmiYes.length ? d3.median(bmiYes) : 0;
    const medNo = bmiNo.length ? d3.median(bmiNo) : 0;

    const cholYes = filtered
      .filter(d => d["Heart Disease Status"] === "Yes")
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v));
    const cholNo = filtered
      .filter(d => d["Heart Disease Status"] === "No")
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v));
    const meanYes = cholYes.length ? d3.mean(cholYes) : 0;
    const meanNo = cholNo.length ? d3.mean(cholNo) : 0;

    const familyYes = filtered.filter(d => d["Family Heart Disease"] === "Yes");
    const familyNo = filtered.filter(d => d["Family Heart Disease"] === "No");
    const familyYesRate = familyYes.length
      ? (familyYes.filter(d => d["Heart Disease Status"] === "Yes").length / familyYes.length) * 100
      : 0;
    const familyNoRate = familyNo.length
      ? (familyNo.filter(d => d["Heart Disease Status"] === "Yes").length / familyNo.length) * 100
      : 0;

    const maleChol = filtered
      .filter(d => d.Gender === "Male")
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v));
    const femaleChol = filtered
      .filter(d => d.Gender === "Female")
      .map(d => +d["Cholesterol Level"])
      .filter(v => !Number.isNaN(v));
    const maleCholMean = maleChol.length ? d3.mean(maleChol) : 0;
    const femaleCholMean = femaleChol.length ? d3.mean(femaleChol) : 0;

    return [
      { chartId: "chart1", text: `Population snapshot: ${total} records in current view, disease prevalence ${diseaseRate.toFixed(1)}%.` },
      { chartId: "chart2", text: topGender ? `Highest gender risk in this cohort: ${topGender.gender} at ${topGender.rate.toFixed(1)}%.` : "Gender split insight unavailable." },
      { chartId: "chart3", text: `Smoking impact: smoker ${smokeYesRate.toFixed(1)}% vs non-smoker ${smokeNoRate.toFixed(1)}% disease rate.` },
      { chartId: "chart4", text: topExerciseRisk ? `Exercise risk peak: ${topExerciseRisk.habit} habit group at ${topExerciseRisk.rate.toFixed(1)}%.` : "Exercise insight unavailable." },
      { chartId: "chart5", text: `Mean cholesterol by status: Yes ${meanYes.toFixed(1)} vs No ${meanNo.toFixed(1)} mg/dL.` },
      { chartId: "chart6", text: `BMI median shift: Yes ${medYes.toFixed(1)} vs No ${medNo.toFixed(1)}.` },
      { chartId: "chart7", text: `Family-history effect: with history ${familyYesRate.toFixed(1)}% vs without history ${familyNoRate.toFixed(1)}% disease rate.` },
      { chartId: "chart8", text: `Cholesterol distribution center: Male ${maleCholMean.toFixed(1)} vs Female ${femaleCholMean.toFixed(1)} mg/dL.` }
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
  }

  function renderStoryList() {
    const storyList = document.getElementById("story-list");
    if (!storyList) return;
    storyList.innerHTML = "";
    currentStorySteps.forEach((step, idx) => {
      const li = document.createElement("li");
      li.textContent = step.text;
      if (idx === storyIndex && storyPlaying) li.classList.add("active");
      storyList.appendChild(li);
    });
  }

  function updateStoryDraft(filtered) {
    currentStorySteps = buildStorySteps(filtered);
    storyIndex = 0;
    if (!storyPlaying) {
      const status = document.getElementById("story-status");
      if (status) status.textContent = "Story ready. Press Play Story.";
      renderStoryList();
    }
  }

  function playStory() {
    if (!currentStorySteps.length) return;
    stopStory(false);
    storyPlaying = true;
    document.body.classList.add("story-playing");
    const status = document.getElementById("story-status");

    const runStep = () => {
      const step = currentStorySteps[storyIndex];
      if (!step) return;
      setStoryFocus(step.chartId);
      if (status) status.textContent = `Step ${storyIndex + 1}/${currentStorySteps.length}: ${step.text}`;
      renderStoryList();
      storyIndex += 1;
      if (storyIndex >= currentStorySteps.length) storyIndex = 0;
    };

    runStep();
    storyTimer = setInterval(runStep, 3500);
  }

  function stopStory(updateStatus = true) {
    storyPlaying = false;
    if (storyTimer) {
      clearInterval(storyTimer);
      storyTimer = null;
    }
    document.body.classList.remove("story-playing");
    clearStoryFocus();
    if (updateStatus) {
      const status = document.getElementById("story-status");
      if (status) status.textContent = "Story stopped.";
    }
    renderStoryList();
  }

  async function svgToPngDataUrl(svgEl) {
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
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
    const yes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
    const rate = total ? (yes / total) * 100 : 0;
    const chol = rows.map(d => +d["Cholesterol Level"]).filter(v => !Number.isNaN(v) && v > 0);
    const avgChol = chol.length ? d3.mean(chol) : 0;
    return { total, yes, rate, avgChol };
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
    const rows = [
      { label: "Disease Rate (%)", max: 100, a: a.rate, b: b.rate },
      { label: "Avg Cholesterol", max: Math.max(a.avgChol, b.avgChol, 1) * 1.1, a: a.avgChol, b: b.avgChol }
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
  let storyIndex = 0;
  let storyTimer = null;
  let storyPlaying = false;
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
  d3.csv("../Preprocessing_project_heart_disease.csv").then((data) => {
    console.log("CSV loaded successfully, data length:", data.length);

    const filters = {
      age: "all",
      status: "all",
      gender: "all",
      smoking: "all"
    };

    const ageSel = document.getElementById("global-age-filter");
    const statusSel = document.getElementById("global-status-filter");
    const genderSel = document.getElementById("global-gender-filter");
    const smokingSel = document.getElementById("global-smoking-filter");
    const resetBtn = document.getElementById("global-reset-filter");
    const exportChartSel = document.getElementById("export-chart-select");
    const exportPngBtn = document.getElementById("export-png-btn");
    const exportPdfBtn = document.getElementById("export-pdf-btn");
    const storyPlayBtn = document.getElementById("story-play-btn");
    const storyStopBtn = document.getElementById("story-stop-btn");
    const compareRunBtn = document.getElementById("compare-run-btn");
    const cohortAGender = document.getElementById("cohort-a-gender");
    const cohortASmoking = document.getElementById("cohort-a-smoking");
    const cohortBGender = document.getElementById("cohort-b-gender");
    const cohortBSmoking = document.getElementById("cohort-b-smoking");
    const compareSummary = document.getElementById("compare-summary");
    const aiQueryInput = document.getElementById("ai-query-input");
    const aiAskBtn = document.getElementById("ai-ask-btn");
    const aiQueryResult = document.getElementById("ai-query-result");
    const whatIfRange = document.getElementById("whatif-smoking-reduction");
    const whatIfValue = document.getElementById("whatif-smoking-value");
    const whatIfRunBtn = document.getElementById("whatif-run-btn");
    const whatIfResult = document.getElementById("whatif-result");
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

    function syncFilterControlsFromState() {
      if (ageSel) ageSel.value = filters.age;
      if (statusSel) statusSel.value = filters.status;
      if (genderSel) genderSel.value = filters.gender;
      if (smokingSel) smokingSel.value = filters.smoking;
    }

    function ageBinForValue(value, direction) {
      const n = Number(value);
      if (!Number.isFinite(n)) return null;
      const bins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
      if (direction === "over") {
        if (n >= 80) return ">80";
        if (n < 16) return "16-24";
        for (let i = 0; i < bins.length - 1; i++) {
          if (n >= bins[i] && n < bins[i + 1]) return `${bins[i]}-${bins[i + 1]}`;
        }
        return ">80";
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
      return ">80";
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
      return `Age=${filters.age}, Disease=${filters.status}, Gender=${filters.gender}, Smoking=${filters.smoking}`;
    }

    function getActiveRows() {
      return currentFilteredData.length ? currentFilteredData : data;
    }

    function getDiseaseRate(rows) {
      if (!rows.length) return 0;
      const yes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
      return (yes / rows.length) * 100;
    }

    function getAgeBinLabelFromValue(age) {
      const n = Number(age);
      if (!Number.isFinite(n)) return null;
      if (n < 16) return "<16";
      if (n >= 80) return ">80";
      const bins = [16, 24, 32, 40, 48, 56, 64, 72, 80];
      for (let i = 0; i < bins.length - 1; i++) {
        if (n >= bins[i] && n < bins[i + 1]) return `${bins[i]}-${bins[i + 1]}`;
      }
      return null;
    }

    function explainChartById(chartId) {
      const rows = getActiveRows();
      const sourceText = normalizeQueryText(aiQueryInput ? aiQueryInput.value : "");
      const useVi = /\b(va|voi|tuoi|benh|hut|khong|nam|nu|nguy|cao|so\s*sanh)\b/.test(sourceText);
      if (!rows.length) {
        return useVi
          ? "Khong co du lieu trong cohort hien tai. Hay mo rong bo loc de tao giai thich."
          : "No records in current cohort. Broaden filters to generate explanation.";
      }

      if (chartId === "chart1") {
        const grouped = d3.rollup(
          rows,
          v => ({
            total: v.length,
            yes: v.filter(d => d["Heart Disease Status"] === "Yes").length
          }),
          d => getAgeBinLabelFromValue(d.Age)
        );
        const ranked = Array.from(grouped.entries())
          .filter(([bin]) => !!bin)
          .map(([bin, v]) => ({ bin, rate: v.total ? (v.yes / v.total) * 100 : 0 }))
          .sort((a, b) => b.rate - a.rate);
        const top = ranked[0];
        if (!top) return useVi ? "Chua du thong tin de phan tich theo nhom tuoi." : "Age insight is unavailable for this cohort.";
        return useVi
          ? `Insight tuoi: nhom nguy co cao nhat la ${top.bin} voi ty le benh tim ${top.rate.toFixed(1)}%. Nen uu tien theo doi nhom nay.`
          : `Age insight: highest disease prevalence appears in ${top.bin} at ${top.rate.toFixed(1)}%. Use this age segment as a priority risk group.`;
      }

      if (chartId === "chart2") {
        const male = rows.filter(d => d.Gender === "Male");
        const female = rows.filter(d => d.Gender === "Female");
        const maleRate = getDiseaseRate(male);
        const femaleRate = getDiseaseRate(female);
        const gap = maleRate - femaleRate;
        const higher = gap >= 0 ? "Male" : "Female";
        return useVi
          ? `Insight gioi tinh: Nam=${maleRate.toFixed(1)}%, Nu=${femaleRate.toFixed(1)}%. Nhom ${higher === "Male" ? "Nam" : "Nu"} cao hon ${Math.abs(gap).toFixed(1)} diem %.`
          : `Gender insight: Male=${maleRate.toFixed(1)}%, Female=${femaleRate.toFixed(1)}%. ${higher} group is higher by ${Math.abs(gap).toFixed(1)} pts.`;
      }

      if (chartId === "chart3") {
        const smokers = rows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
        const nonSmokers = rows.filter(d => normalizeSmoking(d.Smoking) === "No");
        const sr = getDiseaseRate(smokers);
        const nr = getDiseaseRate(nonSmokers);
        return useVi
          ? `Insight hut thuoc: nguoi hut=${sr.toFixed(1)}% so voi khong hut=${nr.toFixed(1)}%, chenhlech ${(sr - nr).toFixed(1)} diem %.`
          : `Smoking insight: smokers=${sr.toFixed(1)}% vs non-smokers=${nr.toFixed(1)}%, gap=${(sr - nr).toFixed(1)} pts. This estimates smoking-associated burden in this cohort.`;
      }

      if (chartId === "chart4") {
        const byExercise = d3.rollup(
          rows,
          v => ({ total: v.length, yes: v.filter(d => d["Heart Disease Status"] === "Yes").length }),
          d => d["Exercise Habits"]
        );
        const ranked = Array.from(byExercise.entries())
          .map(([habit, v]) => ({ habit, rate: v.total ? (v.yes / v.total) * 100 : 0 }))
          .sort((a, b) => b.rate - a.rate);
        if (!ranked.length) return useVi ? "Chua du thong tin ve van dong." : "Exercise insight unavailable.";
        return useVi
          ? `Insight van dong: muc '${ranked[0].habit}' co nguy co cao nhat (${ranked[0].rate.toFixed(1)}%).`
          : `Exercise insight: highest risk appears in '${ranked[0].habit}' (${ranked[0].rate.toFixed(1)}%). Lifestyle segmentation can guide preventive messaging.`;
      }

      if (chartId === "chart5") {
        const yesChol = rows
          .filter(d => d["Heart Disease Status"] === "Yes")
          .map(d => +d["Cholesterol Level"])
          .filter(v => !Number.isNaN(v));
        const noChol = rows
          .filter(d => d["Heart Disease Status"] === "No")
          .map(d => +d["Cholesterol Level"])
          .filter(v => !Number.isNaN(v));
        const y = yesChol.length ? d3.mean(yesChol) : 0;
        const n = noChol.length ? d3.mean(noChol) : 0;
        return useVi
          ? `Insight cholesterol: nhom co benh=${y.toFixed(1)} mg/dL, khong benh=${n.toFixed(1)} mg/dL, chenhlech ${(y - n).toFixed(1)} mg/dL.`
          : `Cholesterol insight: disease Yes mean=${y.toFixed(1)} mg/dL, No mean=${n.toFixed(1)} mg/dL, gap=${(y - n).toFixed(1)} mg/dL.`;
      }

      if (chartId === "chart6") {
        const yesBmi = rows
          .filter(d => d["Heart Disease Status"] === "Yes")
          .map(d => +d.BMI)
          .filter(v => !Number.isNaN(v));
        const noBmi = rows
          .filter(d => d["Heart Disease Status"] === "No")
          .map(d => +d.BMI)
          .filter(v => !Number.isNaN(v));
        const y = yesBmi.length ? d3.median(yesBmi) : 0;
        const n = noBmi.length ? d3.median(noBmi) : 0;
        return useVi
          ? `Insight BMI: trung vi nhom co benh=${y.toFixed(1)} so voi khong benh=${n.toFixed(1)}.`
          : `BMI insight: median BMI for disease Yes=${y.toFixed(1)} vs No=${n.toFixed(1)}. Distribution shift indicates body-composition association in this sample.`;
      }

      if (chartId === "chart7") {
        const fhYes = rows.filter(d => d["Family Heart Disease"] === "Yes");
        const fhNo = rows.filter(d => d["Family Heart Disease"] === "No");
        const y = getDiseaseRate(fhYes);
        const n = getDiseaseRate(fhNo);
        return useVi
          ? `Insight tien su gia dinh: co tien su=${y.toFixed(1)}%, khong co=${n.toFixed(1)}%, chenhlech ${(y - n).toFixed(1)} diem %.`
          : `Family-history insight: with history=${y.toFixed(1)}% vs without history=${n.toFixed(1)}%, gap=${(y - n).toFixed(1)} pts.`;
      }

      if (chartId === "chart8") {
        const male = rows
          .filter(d => d.Gender === "Male")
          .map(d => +d["Cholesterol Level"])
          .filter(v => !Number.isNaN(v));
        const female = rows
          .filter(d => d.Gender === "Female")
          .map(d => +d["Cholesterol Level"])
          .filter(v => !Number.isNaN(v));
        const mMean = male.length ? d3.mean(male) : 0;
        const fMean = female.length ? d3.mean(female) : 0;
        const mStd = male.length ? (d3.deviation(male) || 0) : 0;
        const fStd = female.length ? (d3.deviation(female) || 0) : 0;
        return useVi
          ? `Insight phan bo cholesterol: Nam mean=${mMean.toFixed(1)} (sd ${mStd.toFixed(1)}), Nu mean=${fMean.toFixed(1)} (sd ${fStd.toFixed(1)}).`
          : `Distribution insight: Male mean=${mMean.toFixed(1)} (sd ${mStd.toFixed(1)}), Female mean=${fMean.toFixed(1)} (sd ${fStd.toFixed(1)}).`;
      }

      return "No explanation template for this chart yet.";
    }

    function buildExplainActions(chartId) {
      const rows = getActiveRows();
      const sourceText = normalizeQueryText(aiQueryInput ? aiQueryInput.value : "");
      const useVi = /\b(va|voi|tuoi|benh|hut|khong|nam|nu|nguy|cao|so\s*sanh)\b/.test(sourceText);
      if (!rows.length) {
        return useVi
          ? ["Mo rong bo loc de co du lieu tin cay hon.", "Thu reset all roi chay Explain lai.", "Kiem tra cohort co du mau cho phan tich."]
          : ["Broaden filters for more stable signals.", "Try reset all and run Explain again.", "Check cohort sample size before acting."];
      }

      const diseaseRate = getDiseaseRate(rows);
      const smokers = rows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
      const nonSmokers = rows.filter(d => normalizeSmoking(d.Smoking) === "No");
      const smokeGap = getDiseaseRate(smokers) - getDiseaseRate(nonSmokers);
      const actionsVi = [];
      const actionsEn = [];

      if (diseaseRate >= 30) {
        actionsVi.push("Uu tien canh bao som cho nhom hien tai vi ty le benh dang cao.");
        actionsEn.push("Prioritize early risk alerts for this cohort due to elevated prevalence.");
      } else {
        actionsVi.push("Duy tri theo doi dinh ky, hien tai ty le benh o muc vua-phai.");
        actionsEn.push("Maintain routine monitoring; prevalence is currently moderate.");
      }

      if (smokeGap >= 2) {
        actionsVi.push("Tap trung thong diep giam hut thuoc, tac dong uoc tinh la ro rang.");
        actionsEn.push("Focus on smoking reduction messaging; estimated impact is meaningful.");
      } else {
        actionsVi.push("Ket hop them yeu to BMI/cholesterol de toi uu chien luoc can thiep.");
        actionsEn.push("Combine BMI/cholesterol targeting for stronger intervention design.");
      }

      if (chartId === "chart1" || chartId === "chart7") {
        actionsVi.push("Can nhac chien dich truyen thong theo nhom tuoi/tien su gia dinh co nguy co cao.");
        actionsEn.push("Consider age/family-history targeted communication for high-risk segments.");
      } else if (chartId === "chart5" || chartId === "chart8") {
        actionsVi.push("Uu tien sang loc cholesterol cho nhom co gia tri trung binh cao hon.");
        actionsEn.push("Prioritize cholesterol screening for segments with higher average levels.");
      } else {
        actionsVi.push("Lap dashboard theo doi hieu qua can thiep theo tuan cho nhom dang focus.");
        actionsEn.push("Track intervention outcomes weekly for the focused segment.");
      }

      return useVi ? actionsVi : actionsEn;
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

      const ageBins = ["<16", "16-24", "24-32", "32-40", "40-48", "48-56", "56-64", "64-72", "72-80", ">80"];
      const smokingVals = ["No", "Yes"];
      const matrix = [];

      ageBins.forEach(ageBin => {
        smokingVals.forEach(sm => {
          const seg = rows.filter(d => getAgeBinLabelFromValue(d.Age) === ageBin && normalizeSmoking(d.Smoking) === sm);
          const rate = seg.length ? getDiseaseRate(seg) : null;
          matrix.push({ ageBin, smoking: sm, rate, n: seg.length });
        });
      });

      const maxRate = d3.max(matrix, d => d.rate == null ? 0 : d.rate) || 1;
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
      const maxDomain = Math.max(25, maxRate);
      const color = d3.scaleSequential(d3.interpolateYlOrRd).domain([0, maxDomain]);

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
        .attr("fill", "#f2f7fa")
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
          riskMatrixTooltip.textContent = `${d.ageBin} / ${d.smoking}: ${d.rate == null ? "No data" : `${d.rate.toFixed(1)}%`} (n=${d.n})`;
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
        .attr("fill", d => d.rate == null ? "#e3edf2" : color(d.rate))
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
        bar.style.background = "linear-gradient(90deg, #fff7bc, #fee391, #fec44f, #fe9929, #ec7014, #cc4c02)";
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
        ? `Highest matrix risk: age ${best.ageBin}, smoking ${best.smoking}, disease rate ${best.rate.toFixed(1)}% (n=${best.n}).`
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
      const age = String(filtersObj.age || "all");
      const status = String(filtersObj.status || "all");
      const gender = String(filtersObj.gender || "all");
      const smoking = String(filtersObj.smoking || "all");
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
      filters.status = item.filters.status || "all";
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
      const record = {
        id: String(now.getTime()),
        name,
        filters: {
          age: filters.age,
          status: filters.status,
          gender: filters.gender,
          smoking: filters.smoking
        },
        cohortSize: rows.length,
        diseaseRate: getDiseaseRate(rows),
        createdAt: now.toISOString()
      };
      list.unshift(record);
      writeScenarios(list.slice(0, 30));
      refreshScenarioUi();
      if (scenarioSelect) scenarioSelect.value = record.id;
      scenarioResult.textContent = `Saved '${name}' with n=${record.cohortSize}, disease rate=${record.diseaseRate.toFixed(1)}%.`;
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
      const delta = a.diseaseRate - b.diseaseRate;
      const lead = delta >= 0 ? a.name : b.name;
      scenarioCompareResult.textContent = `A (${a.name}): n=${a.cohortSize}, rate=${a.diseaseRate.toFixed(1)}% | B (${b.name}): n=${b.cohortSize}, rate=${b.diseaseRate.toFixed(1)}%. Higher risk: ${lead} by ${Math.abs(delta).toFixed(1)} pts.`;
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
      const whatIfText = (whatIfResult || {}).textContent || "-";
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

      addSection("Heart Disease Dashboard - Full AI Report", [
        `Timestamp: ${new Date().toLocaleString("en-GB", { hour12: false })}`,
        `Filters: ${formatFilterSnapshot()}`
      ]);

      addSection("Cohort Summary", [
        `Sample size: ${total.toLocaleString("en-US")}`,
        `Disease rate: ${rate.toFixed(1)}% (${yes.toLocaleString("en-US")} cases)`,
        `Average cholesterol: ${Number.isFinite(avgChol) ? avgChol.toFixed(1) : "-"} mg/dL`
      ]);

      addSection("Top Insights", [insight1, insight2, insight3]);
      addSection("A/B Compare", compareText);
      addSection("What-if Simulator", whatIfText);
      addSection("Clinical Brief", briefText);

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
          setFilter("status", "all", "Disease=all");
        }
      }

      if (/\breset\s*(all|filter)?\b|\bclear\s*all\b|dat\s*lai|mac\s*dinh/.test(q)) {
        setFilter("age", "all", "Age=all");
        setFilter("status", "all", "Disease=all");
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

        if (/heart\s*disease\s*no|khong\s*benh\s*tim/.test(q)) {
          setFilter("status", "No", "Disease=No");
        } else if (/heart\s*disease\s*yes|benh\s*tim|high\s*risk|nguy\s*co\s*cao/.test(q)) {
          setFilter("status", "Yes", "Disease=Yes");
        }
        if (/\bdisease\s*all\b|\bheart\s*disease\s*all\b|\bany risk\b/.test(q)) {
          setFilter("status", "all", "Disease=all");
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
        const rows = currentFilteredData.length ? currentFilteredData : data;
        const yes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
        const rate = rows.length ? (yes / rows.length) * 100 : 0;
        aiQueryResult.textContent = `I could not map your query to filters. Current cohort: n=${rows.length}, disease rate=${rate.toFixed(1)}%.`;
        return;
      }

      syncFilterControlsFromState();
      refresh();
      const rows = currentFilteredData;
      const yes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
      const rate = rows.length ? (yes / rows.length) * 100 : 0;
      aiQueryResult.textContent = `AI applied: ${actions.join(", ")}. Cohort n=${rows.length}, disease rate=${rate.toFixed(1)}%. Filters: ${formatFilterSnapshot()}.`;
    }

    function runWhatIfScenario() {
      if (!whatIfResult || !whatIfRange) return;
      const rows = currentFilteredData.length ? currentFilteredData : data;
      if (!rows.length) {
        whatIfResult.textContent = "No records in current cohort. Broaden filters first.";
        return;
      }

      const reduction = Number(whatIfRange.value) / 100;
      const smokers = rows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
      const nonSmokers = rows.filter(d => normalizeSmoking(d.Smoking) === "No");

      if (!smokers.length || !nonSmokers.length) {
        whatIfResult.textContent = "What-if needs both smoker and non-smoker records in the active cohort.";
        return;
      }

      const smokerYes = smokers.filter(d => d["Heart Disease Status"] === "Yes").length;
      const nonSmokerYes = nonSmokers.filter(d => d["Heart Disease Status"] === "Yes").length;
      const smokerRate = smokerYes / smokers.length;
      const nonSmokerRate = nonSmokerYes / nonSmokers.length;
      const currentYes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
      const currentRate = (currentYes / rows.length) * 100;

      const shifted = smokers.length * reduction;
      const expectedYes =
        nonSmokerYes +
        (smokers.length - shifted) * smokerRate +
        shifted * nonSmokerRate;
      const projectedRate = (expectedYes / rows.length) * 100;
      const delta = projectedRate - currentRate;

      whatIfResult.dataset.hasRun = "1";
      whatIfResult.textContent = `Scenario: reduce smoking by ${(reduction * 100).toFixed(0)}%. Current disease rate ${currentRate.toFixed(1)}% -> projected ${projectedRate.toFixed(1)}% (${delta.toFixed(1)} pts). Active cohort n=${rows.length}.`;
    }

    function generateClinicalBriefText() {
      const rows = currentFilteredData.length ? currentFilteredData : data;
      const total = rows.length;
      const yes = rows.filter(d => d["Heart Disease Status"] === "Yes").length;
      const rate = total ? (yes / total) * 100 : 0;
      const chol = rows.map(d => +d["Cholesterol Level"]).filter(v => !Number.isNaN(v) && v > 0);
      const avgChol = chol.length ? d3.mean(chol) : NaN;
      const smoker = rows.filter(d => normalizeSmoking(d.Smoking) === "Yes");
      const nonSmoker = rows.filter(d => normalizeSmoking(d.Smoking) === "No");
      const smokerRate = smoker.length
        ? (smoker.filter(d => d["Heart Disease Status"] === "Yes").length / smoker.length) * 100
        : 0;
      const nonSmokerRate = nonSmoker.length
        ? (nonSmoker.filter(d => d["Heart Disease Status"] === "Yes").length / nonSmoker.length) * 100
        : 0;
      const confidence = total >= 3000 ? "High" : (total >= 1000 ? "Medium" : "Low");
      const timestamp = new Date().toLocaleString("en-GB", { hour12: false });

      return [
        "AI Clinical Brief - Heart Disease Dashboard",
        `Timestamp: ${timestamp}`,
        `Active filters: ${formatFilterSnapshot()}`,
        `Cohort size: ${total.toLocaleString("en-US")}`,
        `Disease rate: ${rate.toFixed(1)}% (${yes.toLocaleString("en-US")} cases)` ,
        `Average cholesterol: ${Number.isFinite(avgChol) ? avgChol.toFixed(1) : "-"} mg/dL`,
        `Smoking contrast: smoker ${smokerRate.toFixed(1)}% vs non-smoker ${nonSmokerRate.toFixed(1)}%`,
        `Evidence confidence: ${confidence}`,
        "Disclaimer: Educational analytics only, not for clinical diagnosis."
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
      pdf.save("clinical-brief.pdf");
      if (briefOutput) briefOutput.textContent = briefText;
    }

    function runCompare() {
      const base = currentFilteredData.length ? currentFilteredData : data;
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
      const ciA = proportionCI(mA.yes, mA.total);
      const ciB = proportionCI(mB.yes, mB.total);
      const rd = riskDifferenceCI(mA.yes, mA.total, mB.yes, mB.total);
      const minSample = Math.min(mA.total, mB.total);
      const confidenceHint = minSample < 120
        ? " Low confidence: one cohort has <120 records."
        : "";

      if (compareSummary) {
        compareSummary.textContent = `A: n=${mA.total}, disease=${mA.rate.toFixed(1)}% (95% CI ${(ciA.low * 100).toFixed(1)}-${(ciA.high * 100).toFixed(1)}), chol=${mA.avgChol.toFixed(1)} mg/dL | B: n=${mB.total}, disease=${mB.rate.toFixed(1)}% (95% CI ${(ciB.low * 100).toFixed(1)}-${(ciB.high * 100).toFixed(1)}), chol=${mB.avgChol.toFixed(1)} mg/dL. Risk diff A-B=${(rd.diff * 100).toFixed(1)} pts.${confidenceHint}`;
      }
      renderCompareChart(mA, mB);
    }

    function refresh() {
      renderAll(data, filters);
      runCompare();
      renderRiskMatrix();
      pulseChartRefresh();
      if (storyPlaying) {
        stopStory(false);
        playStory();
      }
    }

    if (ageSel) {
      ageSel.addEventListener("change", function () {
        filters.age = this.value;
        refresh();
      });
    }
    if (statusSel) {
      statusSel.addEventListener("change", function () {
        filters.status = this.value;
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
        filters.status = "all";
        filters.gender = "all";
        filters.smoking = "all";
        if (ageSel) ageSel.value = "all";
        if (statusSel) statusSel.value = "all";
        if (genderSel) genderSel.value = "all";
        if (smokingSel) smokingSel.value = "all";
        refresh();
      });
    }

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
    if (storyStopBtn) storyStopBtn.addEventListener("click", () => stopStory(true));

    if (compareRunBtn) {
      compareRunBtn.addEventListener("click", runCompare);
    }

    if (aiAskBtn) aiAskBtn.addEventListener("click", runAiQuery);
    if (aiQueryInput) {
      aiQueryInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") runAiQuery();
      });
    }
    if (whatIfRange && whatIfValue) {
      whatIfValue.textContent = `${whatIfRange.value}%`;
      whatIfRange.addEventListener("input", () => {
        whatIfValue.textContent = `${whatIfRange.value}%`;
      });
    }
    if (whatIfRunBtn) whatIfRunBtn.addEventListener("click", runWhatIfScenario);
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

    refreshScenarioUi();
    renderExplainActions(["Run Explain to get recommended actions."]);

    refresh();
    renderStoryList();
  }).catch((error) => {
    console.error("Error loading CSV in dashboard.js:", error);
  });
});
