const narrowingSlider = document.getElementById("lumen-narrowing");
const lumenShape = document.getElementById("research-lumen");
const diameterValue = document.getElementById("lumen-diameter-value");
const areaValue = document.getElementById("lumen-area-value");
const sliderOutput = document.getElementById("lumen-slider-output");
const svgPercent = document.getElementById("lumen-svg-percent");

if (narrowingSlider && lumenShape && diameterValue && areaValue && sliderOutput && svgPercent) {
  const baselineRadius = 62;
  const percent = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });

  const updateIllustration = () => {
    const narrowing = Number(narrowingSlider.value);
    const remainingDiameter = 1 - narrowing / 100;
    const areaRemaining = remainingDiameter ** 2 * 100;
    const label = `${percent.format(narrowing)}%`;

    lumenShape.setAttribute("r", String(baselineRadius * remainingDiameter));
    diameterValue.textContent = label;
    areaValue.textContent = `${percent.format(areaRemaining)}%`;
    sliderOutput.value = label;
    sliderOutput.textContent = label;
    svgPercent.textContent = label;
    narrowingSlider.setAttribute("aria-valuetext", `${label} hypothetical diameter narrowing; ${percent.format(areaRemaining)}% cross-sectional area remains in the idealized circular model`);
  };

  narrowingSlider.addEventListener("input", updateIllustration);
  updateIllustration();
}

const coronaryLens = document.getElementById("coronary-analysis-lens");

if (coronaryLens) {
  const tree = document.getElementById("coronary-tree");
  const branchCaption = document.getElementById("coronary-branch-caption");
  const modeKicker = document.getElementById("coronary-mode-kicker");
  const questionTitle = document.getElementById("coronary-question-title");
  const modeDescription = document.getElementById("coronary-mode-description");
  const resultText = document.getElementById("coronary-result-text");
  const techNote = document.getElementById("coronary-tech-note");
  const branchButtons = [...coronaryLens.querySelectorAll("[data-coronary-branch]")];
  const modeButtons = [...coronaryLens.querySelectorAll("[data-coronary-mode]")];
  const vesselNames = {
    LAD: "left anterior descending",
    LCx: "left circumflex",
    RCA: "right coronary artery"
  };
  const modes = {
    anatomy: {
      kicker: "ROADMAP / VESSEL MAPPING",
      title: "Where is the vessel or finding?",
      describe: branch => `A CCTA-derived vessel map helps a trained reader orient the ${branch} branch and localize findings. This selected route is illustrative only.`,
      result: "Vessel route · branch · location",
      technology: "Technology lens: image-quality review, vessel segmentation, and an interactive 3D anatomy view. This page uses a simplified SVG map."
    },
    plaque: {
      kicker: "QUANTITATIVE PLAQUE ANALYSIS",
      title: "What plaque is present, where, and how extensive?",
      describe: branch => `CCTA plaque tools can summarize plaque and stenosis along vessels such as the ${branch}. The coral marker only points to a hypothetical location; it does not detect plaque.`,
      result: "Location · composition · extent/volume (software-specific)",
      technology: "Technology lens: image-based segmentation and measurements with trained-professional review. No lesion is identified in this demo."
    },
    physiology: {
      kicker: "MODELED CORONARY PHYSIOLOGY",
      title: "What is the modeled functional effect?",
      describe: branch => `HeartFlow describes FFRCT using CCTA-derived 3D anatomy and simulated pressure, velocity, and flow. Cleerly ISCHEMIA is a clinician-facing decision aid. This moving route is only a visual cue for the ${branch}; no physiology is calculated here.`,
      result: "Image-derived anatomy + method-specific model + clinician review",
      technology: "Technology lens: validated methods may combine image segmentation, AI, and computational modeling. This project has no CT input and does not implement those algorithms."
    }
  };

  let activeBranch = "LAD";
  let activeMode = "anatomy";

  const render = () => {
    if (!tree || !branchCaption || !modeKicker || !questionTitle || !modeDescription || !resultText || !techNote) return;
    const branchName = vesselNames[activeBranch];
    const content = modes[activeMode];
    tree.dataset.vessel = activeBranch;
    tree.dataset.mode = activeMode;
    coronaryLens.dataset.mode = activeMode;

    branchButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.coronaryBranch === activeBranch));
    });
    modeButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.coronaryMode === activeMode));
    });
    tree.querySelectorAll(".artery-route").forEach(mark => {
      mark.classList.toggle("is-selected", mark.dataset.vessel === activeBranch);
    });
    tree.querySelectorAll(".flow-overlay").forEach(mark => {
      mark.classList.toggle("is-selected", mark.dataset.vessel === activeBranch && activeMode === "physiology");
    });
    tree.querySelectorAll(".plaque-marker").forEach(mark => {
      mark.classList.toggle("is-selected", mark.dataset.vessel === activeBranch && activeMode === "plaque");
    });

    branchCaption.textContent = `Selected branch: ${activeBranch} · ${branchName}. This route is schematic; no CT measurement is attached.`;
    modeKicker.textContent = content.kicker;
    questionTitle.textContent = content.title;
    modeDescription.textContent = content.describe(branchName);
    resultText.textContent = content.result;
    techNote.textContent = content.technology;
  };

  branchButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeBranch = button.dataset.coronaryBranch;
      render();
    });
  });
  modeButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeMode = button.dataset.coronaryMode;
      render();
    });
  });
  render();
}
