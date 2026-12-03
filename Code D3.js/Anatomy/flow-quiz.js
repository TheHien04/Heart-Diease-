(() => {
  const questions = [
    {
      prompt: "Which chamber first receives blood returning from the body?",
      options: ["Left atrium", "Right atrium", "Left ventricle", "Right ventricle"],
      answer: 1,
      explanation: "Blood returning from the body enters the right atrium through the venae cavae.",
      flowStage: 1
    },
    {
      prompt: "Which valve does blood pass through from the right atrium into the right ventricle?",
      options: ["Mitral valve", "Aortic valve", "Tricuspid valve", "Pulmonary valve"],
      answer: 2,
      explanation: "The tricuspid valve lies between the right atrium and right ventricle. It is described in the flow diagram, but is omitted from the 3D reference model.",
      flowStage: 2
    },
    {
      prompt: "Which chamber pumps blood toward the lungs?",
      options: ["Right ventricle", "Left ventricle", "Right atrium", "Left atrium"],
      answer: 0,
      explanation: "The right ventricle pumps blood through the pulmonary valve and pulmonary arteries toward the lungs.",
      flowStage: 3
    },
    {
      prompt: "Which vessels return blood from the lungs to the heart?",
      options: ["Pulmonary arteries", "Venae cavae", "Coronary arteries", "Pulmonary veins"],
      answer: 3,
      explanation: "Pulmonary veins carry blood from the lungs into the left atrium. Vessel names describe direction relative to the heart, not oxygen content.",
      flowStage: 4
    },
    {
      prompt: "Which chamber pumps blood through the aorta to the body?",
      options: ["Right atrium", "Right ventricle", "Left atrium", "Left ventricle"],
      answer: 3,
      explanation: "The left ventricle pumps blood through the aortic valve into the aorta for systemic circulation.",
      flowStage: 6
    }
  ];

  const root = document.getElementById("flow-quiz");
  const questionLabel = document.getElementById("quiz-question");
  const optionsContainer = document.getElementById("quiz-options");
  const feedback = document.getElementById("quiz-feedback");
  const progressLabel = document.getElementById("quiz-progress-label");
  const scoreLabel = document.getElementById("quiz-score-label");
  const progress = document.querySelector(".quiz-progress-track");
  const progressBar = document.getElementById("quiz-progress-bar");
  const previousButton = document.getElementById("quiz-previous");
  const reviewButton = document.getElementById("quiz-review-stage");
  const nextButton = document.getElementById("quiz-next");
  if (!root || !questionLabel || !optionsContainer || !feedback || !progress) return;

  const answers = Array(questions.length).fill(null);
  let currentIndex = 0;

  function updateProgress(completed = false) {
    const value = completed ? questions.length : answers.filter((answer) => answer !== null).length;
    progressBar.style.width = `${(value / questions.length) * 100}%`;
    progress.setAttribute("aria-valuenow", String(value));
    progress.setAttribute("aria-valuetext", `${value} of ${questions.length} answered`);
    progressLabel.textContent = completed
      ? "Learning check complete"
      : `Question ${currentIndex + 1} of ${questions.length}`;
    scoreLabel.textContent = completed ? "Practice summary" : "Ungraded";
  }

  function showAnswerFeedback() {
    const question = questions[currentIndex];
    const answer = answers[currentIndex];
    if (answer === null) {
      feedback.hidden = true;
      feedback.replaceChildren();
      reviewButton.hidden = true;
      nextButton.disabled = true;
      return;
    }

    const isCorrect = answer === question.answer;
    feedback.hidden = false;
    feedback.className = `quiz-feedback ${isCorrect ? "is-correct" : "is-review"}`;
    const heading = document.createElement("strong");
    heading.textContent = isCorrect ? "That’s right." : "Review this step.";
    const explanation = document.createElement("span");
    explanation.textContent = question.explanation;
    feedback.replaceChildren(heading, explanation);
    reviewButton.hidden = false;
    nextButton.disabled = false;
  }

  function selectAnswer(answerIndex) {
    answers[currentIndex] = answerIndex;
    optionsContainer.querySelectorAll('input[type="radio"]').forEach((input) => {
      input.checked = Number(input.value) === answerIndex;
    });
    showAnswerFeedback();
  }

  function renderQuestion() {
    const question = questions[currentIndex];
    questionLabel.textContent = question.prompt;
    optionsContainer.replaceChildren();
    question.options.forEach((option, index) => {
      const optionId = `flow-answer-${currentIndex}-${index}`;
      const label = document.createElement("label");
      label.className = "quiz-option";
      label.htmlFor = optionId;
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "flow-quiz-answer";
      input.id = optionId;
      input.value = String(index);
      input.checked = answers[currentIndex] === index;
      const text = document.createElement("span");
      text.textContent = option;
      input.addEventListener("change", () => selectAnswer(index));
      label.append(input, text);
      optionsContainer.append(label);
    });

    previousButton.disabled = currentIndex === 0;
    nextButton.disabled = answers[currentIndex] === null;
    nextButton.textContent = currentIndex === questions.length - 1 ? "See my summary" : "Next question";
    updateProgress();
    showAnswerFeedback();
  }

  function showSummary() {
    const score = answers.reduce((total, answer, index) => total + Number(answer === questions[index].answer), 0);
    const summary = document.createElement("div");
    summary.className = "quiz-summary";
    const announcement = document.createElement("div");
    announcement.setAttribute("role", "status");
    announcement.setAttribute("aria-live", "polite");
    const scoreNumber = document.createElement("p");
    scoreNumber.className = "quiz-summary-score";
    scoreNumber.textContent = `${score} / ${questions.length}`;
    const message = document.createElement("h3");
    message.textContent = score === questions.length
      ? "You traced every step."
      : "You completed the route review.";
    const note = document.createElement("p");
    note.textContent = "This is practice feedback, not a pass/fail result or a clinical assessment. Revisit any diagram stage, then try again if you like.";
    const actions = document.createElement("div");
    actions.className = "quiz-summary-actions";
    const reviewRoute = document.createElement("button");
    reviewRoute.type = "button";
    reviewRoute.className = "quiz-secondary-button";
    reviewRoute.textContent = "Review the flow diagram";
    reviewRoute.addEventListener("click", () => showFlowStage(1));
    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "quiz-primary-button";
    restart.textContent = "Try again";
    restart.addEventListener("click", () => {
      answers.fill(null);
      currentIndex = 0;
      root.querySelector(".quiz-summary")?.remove();
      questionLabel.closest("fieldset").hidden = false;
      progress.closest(".quiz-progress-row").hidden = false;
      progress.closest(".quiz-progress-track").hidden = false;
      feedback.hidden = true;
      feedback.replaceChildren();
      previousButton.hidden = false;
      reviewButton.hidden = true;
      nextButton.hidden = false;
      document.querySelector(".quiz-scope-note").hidden = false;
      renderQuestion();
    });
    actions.append(reviewRoute, restart);
    announcement.append(scoreNumber, message, note);
    summary.append(announcement, actions);

    questionLabel.closest("fieldset").hidden = true;
    progress.closest(".quiz-progress-row").hidden = true;
    progress.closest(".quiz-progress-track").hidden = true;
    feedback.hidden = true;
    previousButton.hidden = true;
    reviewButton.hidden = true;
    nextButton.hidden = true;
    document.querySelector(".quiz-scope-note").hidden = true;
    root.append(summary);
    updateProgress(true);
  }

  function showFlowStage(stage) {
    window.dispatchEvent(new CustomEvent("anatomy:show-flow-stage", { detail: { stage } }));
  }

  previousButton.addEventListener("click", () => {
    if (currentIndex === 0) return;
    currentIndex -= 1;
    renderQuestion();
  });

  nextButton.addEventListener("click", () => {
    if (answers[currentIndex] === null) return;
    if (currentIndex === questions.length - 1) {
      showSummary();
      return;
    }
    currentIndex += 1;
    renderQuestion();
  });

  reviewButton.addEventListener("click", () => showFlowStage(questions[currentIndex].flowStage));
  renderQuestion();
})();
