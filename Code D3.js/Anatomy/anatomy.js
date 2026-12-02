(() => {
  const stages = [
    {
      title: "Returning from the body",
      description: "Blood with lower oxygen content returns through the superior and inferior venae cavae and enters the right atrium."
    },
    {
      title: "Across the right side of the heart",
      description: "Blood passes from the right atrium through the tricuspid valve into the right ventricle. The valve helps prevent backward flow."
    },
    {
      title: "From the heart to the lungs",
      description: "The right ventricle pumps blood through the pulmonary valve and pulmonary arteries to the lungs, where oxygen enters the blood."
    },
    {
      title: "Back from the lungs",
      description: "Blood with higher oxygen content returns from the lungs through the pulmonary veins and enters the left atrium."
    },
    {
      title: "Across the left side of the heart",
      description: "Blood passes from the left atrium through the mitral valve into the left ventricle, the heart’s main pumping chamber for systemic circulation."
    },
    {
      title: "Out to the body",
      description: "The left ventricle pumps blood through the aortic valve into the aorta, which carries it to the body. Coronary arteries branch from the aorta to supply the heart muscle."
    }
  ];

  const previousButton = document.getElementById("flow-prev");
  const nextButton = document.getElementById("flow-next");
  const position = document.getElementById("flow-position");
  const stageLabel = document.getElementById("readout-step");
  const title = document.getElementById("readout-title");
  const description = document.getElementById("readout-description");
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
    previousButton.disabled = currentStage === 0;
    nextButton.disabled = currentStage === stages.length - 1;

    stageElements.forEach((element) => {
      const stagesForElement = (element.dataset.stage || "").split(/\s+/);
      element.classList.toggle("is-active", stagesForElement.includes(String(step)));
    });
  }

  previousButton.addEventListener("click", () => updateStage(currentStage - 1));
  nextButton.addEventListener("click", () => updateStage(currentStage + 1));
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
})();
