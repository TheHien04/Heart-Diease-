(function () {
  "use strict";

  const conditionData = [
    { id: "coronary", number: "01", title: "Coronary vessels", subtitle: "blood supply", x: 100, y: 78, side: "left" },
    { id: "arrhythmia", number: "02", title: "Electrical rhythm", subtitle: "rate & timing", x: 660, y: 78, side: "right" },
    { id: "failure", number: "03", title: "Pump & filling", subtitle: "heart failure", x: 100, y: 210, side: "left" },
    { id: "valve", number: "04", title: "Heart valves", subtitle: "open & close", x: 660, y: 210, side: "right" },
    { id: "muscle", number: "05", title: "Heart muscle", subtitle: "cardiomyopathy", x: 100, y: 342, side: "left" },
    { id: "congenital", number: "06", title: "Heart structure", subtitle: "present at birth", x: 660, y: 342, side: "right" }
  ];

  function buildConditionMap() {
    const svgElement = document.getElementById("condition-map");
    if (!svgElement || !window.d3) return;

    const svg = d3.select(svgElement);
    svg.select(".map-fallback").remove();

    const center = { x: 380, y: 210 };
    const links = svg.append("g").attr("aria-hidden", "true").attr("class", "map-links")
      .selectAll("path")
      .data(conditionData, d => d.id)
      .join("path")
      .attr("class", "map-link")
      .attr("data-node", d => d.id)
      .attr("d", d => {
        const endX = d.side === "left" ? d.x + 30 : d.x - 30;
        const bend = d.side === "left" ? -44 : 44;
        return `M${center.x},${center.y} C${center.x + bend},${center.y + (d.y - center.y) * .25} ${endX - bend},${d.y} ${endX},${d.y}`;
      });

    const core = svg.append("g").attr("class", "map-core").attr("aria-hidden", "true");
    core.append("circle").attr("class", "map-center").attr("cx", center.x).attr("cy", center.y).attr("r", 66);
    core.append("path").attr("class", "map-heart")
      .attr("d", "M380 235 C368 220 345 203 345 185 C345 166 363 158 378 174 C392 158 411 166 411 185 C411 203 391 220 380 235Z");
    core.append("text").attr("class", "map-center-label").attr("x", center.x).attr("y", 270)
      .attr("text-anchor", "middle").text("Heart & circulation");

    const nodes = svg.append("g").attr("class", "map-nodes")
      .selectAll("g")
      .data(conditionData, d => d.id)
      .join("g")
      .attr("class", "map-node")
      .attr("data-node", d => d.id)
      .attr("transform", d => `translate(${d.x},${d.y})`)
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", d => `${d.title}: ${d.subtitle}`)
      .attr("aria-pressed", "false")
      .on("click", (event, d) => selectCondition(d.id))
      .on("keydown", (event, d) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectCondition(d.id);
          document.querySelector(`[data-condition="${d.id}"]`)?.focus();
        }
      });

    nodes.append("circle").attr("r", 27);
    nodes.append("text").attr("class", "map-number").attr("text-anchor", "middle").attr("y", 4).text(d => d.number);
    nodes.append("text")
      .attr("class", "map-label")
      .attr("x", d => d.side === "left" ? 42 : -42)
      .attr("y", -4)
      .attr("text-anchor", d => d.side === "left" ? "start" : "end")
      .text(d => d.title);
    nodes.append("text")
      .attr("class", "map-sub-label")
      .attr("x", d => d.side === "left" ? 42 : -42)
      .attr("y", 15)
      .attr("text-anchor", d => d.side === "left" ? "start" : "end")
      .text(d => d.subtitle);

    // Keep the selected link and node coordinated with the explanatory cards.
    svgElement._guideMap = { nodes, links };
    document.querySelectorAll("[data-condition]").forEach(button => {
      button.addEventListener("click", () => selectCondition(button.dataset.condition));
    });
    selectCondition("coronary");
  }

  function selectCondition(id) {
    document.querySelectorAll("[data-condition]").forEach(button => {
      const selected = button.dataset.condition === id;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    const map = document.getElementById("condition-map")?._guideMap;
    if (map) {
      map.nodes
        .classed("is-selected", d => d.id === id)
        .classed("is-muted", d => d.id !== id)
        .attr("aria-pressed", d => String(d.id === id));
      map.links
        .classed("is-selected", d => d.id === id)
        .classed("is-muted", d => d.id !== id);
    }
  }

  function setupMechanismToggle() {
    const visual = document.getElementById("mechanism-visual");
    const copy = document.getElementById("mechanism-copy");
    const desc = document.getElementById("mechanism-desc");
    const text = {
      pump: {
        copy: "During contraction, the left ventricle pushes blood toward the aorta. Reduced ejection fraction is one classification used after heart failure is clinically established.",
        desc: "A conceptual illustration of blood leaving the left ventricle during a pump phase. The drawing is schematic and does not represent an individual heart."
      },
      fill: {
        copy: "During relaxation, the left ventricle receives blood from the left atrium. Filling and pressure are part of the broader heart-failure assessment; this illustration does not measure either.",
        desc: "A conceptual illustration of blood entering the left ventricle from the left atrium during a filling phase. The drawing is schematic and does not represent an individual heart."
      }
    };

    document.querySelectorAll("[data-mechanism]").forEach(button => {
      button.addEventListener("click", () => {
        const mode = button.dataset.mechanism;
        if (!text[mode] || !visual) return;
        visual.dataset.mode = mode;
        document.querySelectorAll("[data-mechanism]").forEach(option => {
          const selected = option === button;
          option.classList.toggle("is-selected", selected);
          option.setAttribute("aria-pressed", String(selected));
        });
        if (copy) copy.textContent = text[mode].copy;
        if (desc) desc.textContent = text[mode].desc;
      });
    });
  }

  function setupSectionNavigation() {
    const links = Array.from(document.querySelectorAll(".section-nav-link"));
    const sections = links.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
    if (!("IntersectionObserver" in window) || !links.length) return;

    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach(link => {
        const active = link.hash === `#${visible.target.id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-20% 0px -62% 0px", threshold: [0, .15, .35, .6] });

    sections.forEach(section => observer.observe(section));
    links.forEach(link => link.addEventListener("click", () => {
      links.forEach(item => {
        const active = item === link;
        item.classList.toggle("is-active", active);
        if (active) item.setAttribute("aria-current", "location");
        else item.removeAttribute("aria-current");
      });
    }));
  }

  function setupModelLoadFallback() {
    window.setTimeout(() => {
      const viewer = document.getElementById("guide-3d-viewer");
      const status = document.getElementById("guide-3d-status");
      const text = document.getElementById("guide-3d-status-text");
      if (!viewer || viewer.classList.contains("is-ready") || viewer.classList.contains("has-error")) return;
      viewer.classList.add("has-error");
      if (status) {
        status.classList.add("is-error");
        status.setAttribute("role", "alert");
      }
      if (text) text.textContent = "The 3D libraries are taking too long to load. The fallback illustration and 2D concept map are still available; try the full anatomy lesson if needed.";
    }, 32000);
  }

  document.addEventListener("DOMContentLoaded", () => {
    buildConditionMap();
    setupMechanismToggle();
    setupSectionNavigation();
    setupModelLoadFallback();
  });
})();
