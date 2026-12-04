// Dashboard chart-rendering module. Loaded after chart-common.js and before dashboard.js.
// Exposes a factory so chart dependencies stay explicit and the renderers remain reusable.
(function () {
  window.HeartDashboard = window.HeartDashboard || {};
  window.HeartDashboard.createChartRenderers = function ({ d3, chartCommon, colors, requestLinkedFilter, normalizeSmoking }) {
    const VIZ = colors;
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
      return chartCommon.renderRateChart(`#${containerId}`, rows, {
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
      return chartCommon.renderRateChart(`#${containerId}`, rows, {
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

    return {
      drawBarChart,
      drawGenderRateChart,
      drawGroupedBarChart,
      drawStackedBarChart,
      drawCholesterolBarChart,
      drawBoxPlotChart,
      drawFamilyHistoryRateChart,
      drawHistogramChart
    };
  };
})();
