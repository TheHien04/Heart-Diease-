(() => {
  window.setTimeout(() => {
    const viewer = document.getElementById("heart-viewer");
    const status = document.getElementById("model-status");
    const statusText = document.getElementById("model-status-text");
    if (!viewer || viewer.classList.contains("viewer-ready") || viewer.classList.contains("viewer-unavailable")) return;
    viewer.classList.add("viewer-unavailable");
    status?.classList.add("is-error");
    if (statusText) statusText.textContent = "The 3D viewer did not finish loading. The 2D illustration and anatomy notes remain available.";
    status?.setAttribute("role", "alert");
    const focusStatus = document.getElementById("flow-focus-status");
    if (focusStatus && window.pendingHeartFlowStructure) focusStatus.textContent = "The 3D viewer is unavailable. Use the 2D heart illustration and the structure notes for this stage.";
    document.querySelectorAll(".view-button, #chamber-view, #zoom-in, #zoom-out, #reset-model").forEach((button) => { button.disabled = true; });
  }, 35000);

  window.setTimeout(() => {
    const shell = document.querySelector(".artery-viewer-shell");
    const status = document.getElementById("artery-status");
    const statusText = document.getElementById("artery-status-text");
    if (!shell || shell.classList.contains("is-ready") || shell.classList.contains("has-error")) return;
    shell.classList.add("has-error");
    status?.classList.add("is-error");
    if (statusText) statusText.textContent = "The 3D cross-section did not finish loading. A 2D illustration and the written stage guide remain available.";
    status?.setAttribute("role", "alert");
  }, 35000);

  const stages = [
    {
      title: "Returning from the body",
      description: "Blood with lower oxygen content returns through the superior and inferior venae cavae and enters the right atrium.",
      focusId: "superior-vena-cava",
      focusName: "Superior vena cava",
      focusNote: "The model omits the inferior vena cava; this highlights the included upper-body return vessel."
    },
    {
      title: "Across the right side of the heart",
      description: "Blood passes from the right atrium through the tricuspid valve into the right ventricle. The valve helps prevent backward flow.",
      focusId: "right-ventricle",
      focusName: "Right ventricular cavity",
      focusNote: "Valves are omitted from this reference model; the highlight shows the downstream chamber."
    },
    {
      title: "From the heart to the lungs",
      description: "The right ventricle pumps blood through the pulmonary valve and pulmonary arteries to the lungs, where oxygen enters the blood.",
      focusId: "pulmonary-trunk",
      focusName: "Pulmonary trunk",
      focusNote: "The model includes the pulmonary trunk; the branching left and right pulmonary arteries are omitted."
    },
    {
      title: "Back from the lungs",
      description: "Blood with higher oxygen content returns from the lungs through the pulmonary veins and enters the left atrium.",
      focusId: "left-atrium",
      focusName: "Left atrium wall",
      focusNote: "The pulmonary veins and atrial cavity are omitted; the model highlights the included atrial wall."
    },
    {
      title: "Across the left side of the heart",
      description: "Blood passes from the left atrium through the mitral valve into the left ventricle, the heart’s main pumping chamber for systemic circulation.",
      focusId: "left-ventricle",
      focusName: "Left ventricular cavity",
      focusNote: "The mitral valve is omitted; the highlight shows the chamber receiving blood after the valve."
    },
    {
      title: "Out to the body",
      description: "The left ventricle pumps blood through the aortic valve into the aorta, which carries it to the body. Coronary arteries branch from the aorta to supply the heart muscle.",
      focusId: "ascending-aorta",
      focusName: "Ascending aorta",
      focusNote: "Only the ascending aorta is included; the descending segment and branch vessels are omitted."
    }
  ];

  const previousButton = document.getElementById("flow-prev");
  const nextButton = document.getElementById("flow-next");
  const position = document.getElementById("flow-position");
  const stageLabel = document.getElementById("readout-step");
  const title = document.getElementById("readout-title");
  const description = document.getElementById("readout-description");
  const focusButton = document.getElementById("flow-focus-button");
  const focusNote = document.getElementById("flow-focus-note");
  const focusStatus = document.getElementById("flow-focus-status");
  const stageElements = [...document.querySelectorAll("[data-stage]")];
  let currentStage = 0;

  function updateStage(nextStage) {
    currentStage = Math.max(0, Math.min(stages.length - 1, nextStage));
    const step = currentStage + 1;
    const stage = stages[currentStage];

    position.textContent = `${String(step).padStart(2, "0")} / ${String(stages.length).padStart(2, "0")}`;
    stageLabel.textContent = `STAGE ${String(step).padStart(2, "0")}`;
    title.textContent = stage.title;
    description.textContent = stage.description;
    focusButton.dataset.structureId = stage.focusId;
    focusButton.textContent = `Highlight in 3D: ${stage.focusName}`;
    focusNote.textContent = stage.focusNote;
    focusStatus.textContent = "";
    previousButton.disabled = currentStage === 0;
    nextButton.disabled = currentStage === stages.length - 1;

    stageElements.forEach((element) => {
      const stagesForElement = (element.dataset.stage || "").split(/\s+/);
      const active = stagesForElement.includes(String(step));
      element.classList.toggle("is-active", active);
      element.setAttribute("aria-pressed", String(active));
    });
  }

  stageElements.forEach((element) => {
    const stageNumbers = (element.dataset.stage || "").split(/\s+/).filter(Boolean);
    if (!stageNumbers.length) return;
    element.setAttribute("role", "button");
    element.setAttribute("tabindex", "0");
    element.setAttribute("aria-label", `Show blood-flow stage${stageNumbers.length > 1 ? "s" : ""} ${stageNumbers.map(number => String(number).padStart(2, "0")).join(", ")}`);
    const selectStage = () => updateStage(Number(stageNumbers[0]) - 1);
    element.addEventListener("click", selectStage);
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectStage();
      }
    });
  });

  previousButton.addEventListener("click", () => updateStage(currentStage - 1));
  nextButton.addEventListener("click", () => updateStage(currentStage + 1));
  window.addEventListener("anatomy:show-flow-stage", (event) => {
    const requestedStage = Number(event.detail?.stage);
    if (!Number.isInteger(requestedStage) || requestedStage < 1 || requestedStage > stages.length) return;
    updateStage(requestedStage - 1);
    document.getElementById("blood-flow")?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });
  focusButton.addEventListener("click", () => {
    const structureId = focusButton.dataset.structureId;
    window.pendingHeartFlowStructure = structureId;
    const heartViewer = document.getElementById("heart-viewer");
    if (heartViewer?.classList.contains("viewer-unavailable")) {
      focusStatus.textContent = "The 3D viewer is unavailable. Use the 2D heart illustration and the structure notes for this stage.";
      return;
    }
    window.dispatchEvent(new CustomEvent("anatomy:focus-structure", { detail: { id: structureId } }));
    focusStatus.textContent = "Selecting the matching structure in the 3D model. The model uses selected geometry and omits some structures in this route.";
  });
  document.querySelector(".flow-controls").addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      updateStage(currentStage - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      updateStage(currentStage + 1);
    }
  });

  updateStage(0);

  const sectionLinks = [...document.querySelectorAll(".section-nav-link")];
  const sectionTargets = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sectionLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!visible.length) return;

      const currentId = `#${visible[0].target.id}`;
      sectionLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === currentId;
        link.classList.toggle("is-active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-18% 0px -68% 0px", threshold: 0 });

    sectionTargets.forEach((target) => sectionObserver.observe(target));
  }
})();
