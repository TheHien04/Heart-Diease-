(() => {
  const stage = document.getElementById("flow3d-stage");
  const fallback = document.getElementById("flow3d-fallback");
  const loading = document.getElementById("flow3d-loading");
  const playButton = document.getElementById("flow-play");
  const timeSlider = document.getElementById("flow-time");
  const timeOutput = document.getElementById("flow-time-output");
  const breathingSlider = document.getElementById("flow-breathing");
  const breathOutput = document.getElementById("flow-breath-output");
  const breathNote = document.getElementById("flow-breath-note");
  const fallbackLungs = fallback.querySelector(".fallback-lungs ellipse");
  const phasePairChart = document.getElementById("flow-phase-pair");
  const phasePairDescription = document.getElementById("phase-pair-description");
  const phasePairHalo = document.getElementById("flow-phase-pair-halo");
  const phasePairMarker = document.getElementById("flow-phase-pair-marker");
  const phasePairOutput = document.getElementById("flow-phase-pair-output");
  const status = document.getElementById("flow-view-status");
  const modeButtons = [...document.querySelectorAll("[data-flow-mode]")];
  const phaseButtons = [...document.querySelectorAll("[data-flow-phase]")];
  const stageTitle = document.getElementById("flow-phase-title");
  const stageDescription = document.getElementById("flow-phase-description");
  const stageNumber = document.getElementById("flow-phase-number");
  const mitralState = document.getElementById("flow-mitral");
  const aorticState = document.getElementById("flow-aortic");

  const phases = [
    { id: "atrial", index: 1, title: "Atrial systole", time: 0.17, description: "Atrial contraction completes ventricular filling. The mitral valve is open and the aortic valve is closed." },
    { id: "contraction", index: 2, title: "Isovolumetric contraction", time: 0.255, description: "Left-ventricular pressure rises while both left-heart valves are closed; ventricular volume stays nearly constant." },
    { id: "ejection", index: 3, title: "Ejection", time: 0.46, description: "The aortic valve is open as blood leaves the left ventricle. The mitral valve remains closed." },
    { id: "relaxation", index: 4, title: "Isovolumetric relaxation", time: 0.67, description: "Both left-heart valves are closed while ventricular pressure falls at nearly constant volume." },
    { id: "filling", index: 5, title: "Ventricular filling", time: 0.86, description: "The mitral valve is open as blood moves from the left atrium into the left ventricle. The aortic valve remains closed." }
  ];

  const phaseBands = [
    { start: 0, end: 0.12, id: "filling" },
    { start: 0.12, end: 0.22, id: "atrial" },
    { start: 0.22, end: 0.30, id: "contraction" },
    { start: 0.30, end: 0.62, id: "ejection" },
    { start: 0.62, end: 0.72, id: "relaxation" },
    { start: 0.72, end: 1, id: "filling" }
  ];
  const highlightedSegments = {
    atrial: ["pulmonaryToLA", "LAtoLV"],
    contraction: [],
    ejection: ["LVtoBody"],
    relaxation: ["LVtoBody"],
    filling: ["bodyToRA", "RAtoRV", "RVtoLungs", "pulmonaryToLA"]
  };

  let currentTime = 0.86;
  let breathingTime = Number(breathingSlider.value) / 100;
  let currentPhase = phases[4];
  let activeMode = "routes";
  let playing = false;
  let playbackStart = currentTime;
  let playbackElapsed = 0;
  let previousFrame = null;
  let frameHandle = null;
  let renderer = null;
  let controls = null;
  let scene = null;
  let camera = null;
  let pathVisuals = [];
  let particleVisuals = [];
  let chamberMaterials = {};
  let mitralMesh = null;
  let aorticMesh = null;
  let lungsMesh = null;
  const lowOxygen = 0x287a82;
  const highOxygen = 0xd65e47;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function phaseAt(time) {
    if (time < 0.12 || time >= 0.72) return phases[4];
    if (time < 0.22) return phases[0];
    if (time < 0.30) return phases[1];
    if (time < 0.62) return phases[2];
    return phases[3];
  }

  function breathingPhaseAt(time) {
    if (time <= 0.005 || time >= 0.995) return "End-expiration";
    if (time < 0.45) return "Inspiration";
    if (time <= 0.55) return "End-inspiration";
    return "Expiration";
  }

  function updateBreathing(time) {
    breathingTime = Math.max(0, Math.min(1, time));
    const phase = breathingPhaseAt(breathingTime);
    const percent = Math.round(breathingTime * 100);
    const expansion = 1 + 0.07 * ((1 - Math.cos(Math.PI * 2 * breathingTime)) / 2);
    breathOutput.textContent = `${phase} · ${percent}%`;
    breathingSlider.setAttribute("aria-valuetext", `${phase}, ${percent}% through an illustrative respiratory cycle`);
    breathNote.textContent = `${phase} selected. The lung marker expands by up to 7% as a visual cue only; it does not represent measured lung volume or respiratory motion.`;
    if (lungsMesh) lungsMesh.scale.set(0.8 * expansion, 0.54 * expansion, 0.38);
    if (fallbackLungs) {
      fallbackLungs.setAttribute("rx", String(58 * expansion));
      fallbackLungs.setAttribute("ry", String(42 * expansion));
    }
    updatePhasePair();
  }

  function updatePhasePair() {
    const cardiacPercent = Math.round(currentTime * 100);
    const respiratoryPercent = Math.round(breathingTime * 100);
    const x = 42 + 328 * currentTime;
    const y = 92 - 76 * breathingTime;
    phasePairHalo.setAttribute("cx", x.toFixed(1));
    phasePairHalo.setAttribute("cy", y.toFixed(1));
    phasePairMarker.setAttribute("cx", x.toFixed(1));
    phasePairMarker.setAttribute("cy", y.toFixed(1));
    phasePairOutput.textContent = `Cardiac ${cardiacPercent}% · breathing ${respiratoryPercent}%`;
    phasePairDescription.textContent = `The dot marks cardiac cycle ${cardiacPercent} percent and respiratory cycle ${respiratoryPercent} percent. No measured flow data are shown.`;
    phasePairChart.setAttribute("aria-label", `Selected phase pair: cardiac cycle ${cardiacPercent} percent and respiratory cycle ${respiratoryPercent} percent. No measured flow data are shown.`);
  }

  function setValve(element, open) {
    element.textContent = open ? "Open" : "Closed";
    element.classList.toggle("flow-valve-open", open);
    element.classList.toggle("flow-valve-closed", !open);
  }

  function updatePhaseText() {
    currentPhase = phaseAt(currentTime);
    const percent = Math.round(currentTime * 100);
    timeSlider.value = String(Math.round(currentTime * 1000));
    timeOutput.textContent = `${currentPhase.title} · ${percent}%`;
    stageNumber.textContent = String(currentPhase.index).padStart(2, "0");
    stageTitle.textContent = currentPhase.title;
    stageDescription.textContent = currentPhase.description;
    timeSlider.setAttribute("aria-valuetext", `${currentPhase.title}, ${percent}% through a normalized schematic cycle`);

    const mitralOpen = currentPhase.id === "atrial" || currentPhase.id === "filling";
    const aorticOpen = currentPhase.id === "ejection";
    setValve(mitralState, mitralOpen);
    setValve(aorticState, aorticOpen);
    phaseButtons.forEach((button) => {
      const selected = button.dataset.flowPhase === currentPhase.id;
      button.classList.toggle("is-current", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    if (chamberMaterials.lv) {
      const activeLV = currentPhase.id === "contraction" || currentPhase.id === "ejection" || currentPhase.id === "relaxation";
      chamberMaterials.lv.emissiveIntensity = activeLV ? 0.28 : 0.04;
      chamberMaterials.lv.opacity = activeLV ? 0.93 : 0.76;
    }
    if (mitralMesh) mitralMesh.material.color.set(mitralOpen ? 0x218f8b : 0x8d7773);
    if (aorticMesh) aorticMesh.material.color.set(aorticOpen ? 0xd65e47 : 0x8d7773);
    updateParticles();
    updatePathEmphasis();
  }

  function updatePathEmphasis() {
    const active = highlightedSegments[currentPhase.id] || [];
    pathVisuals.forEach((visual) => {
      const isActive = active.includes(visual.id);
      const opacity = active.length ? (isActive ? 0.94 : 0.38) : 0.76;
      visual.tube.material.opacity = activeMode === "particles" ? Math.min(opacity, 0.52) : opacity;
      visual.arrow.material.opacity = activeMode === "particles" ? Math.min(opacity + 0.1, 0.62) : Math.min(opacity + 0.15, 1);
      visual.arrow.material.transparent = true;
    });
  }

  function updateParticles() {
    particleVisuals.forEach((particle) => {
      particle.mesh.visible = activeMode === "particles";
      if (!particle.mesh.visible) return;
      const progress = (currentTime + particle.offset) % 1;
      const point = particle.curve.getPointAt(progress);
      particle.mesh.position.copy(point);
      const pulse = 0.85 + 0.15 * Math.sin((currentTime * Math.PI * 2) + particle.offset * Math.PI * 2);
      particle.mesh.scale.setScalar(pulse);
    });
  }

  function updateTime(time) {
    currentTime = Math.max(0, Math.min(1, time));
    updatePhaseText();
    updatePhasePair();
  }

  function setMode(mode) {
    activeMode = mode;
    modeButtons.forEach((button) => {
      const selected = button.dataset.flowMode === mode;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    updateParticles();
    updatePathEmphasis();
    status.textContent = mode === "particles"
      ? "Moving particles selected. The route and timing are schematic."
      : "Flow routes selected. Arrow markers indicate the teaching route direction.";
  }

  function stopPlayback(message) {
    playing = false;
    previousFrame = null;
    playbackElapsed = 0;
    playButton.setAttribute("aria-pressed", "false");
    playButton.innerHTML = '<span aria-hidden="true">▶</span> Play one cycle';
    if (message) status.textContent = message;
  }

  function jumpToPhase(phaseId) {
    const phase = phases.find((candidate) => candidate.id === phaseId);
    if (!phase) return;
    stopPlayback();
    updateTime(phase.time);
  }

  function makeMaterial(THREE, color, options = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.34,
      metalness: 0.02,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
      emissive: options.emissive ?? color,
      emissiveIntensity: options.emissiveIntensity ?? 0.04,
      side: options.doubleSided ? THREE.DoubleSide : THREE.FrontSide
    });
  }

  function addChamber(THREE, parent, { id, label, position, scale, color }) {
    const material = makeMaterial(THREE, color, { transparent: true, opacity: 0.76, emissiveIntensity: 0.04, doubleSided: true });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 28), material);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.name = label;
    parent.add(mesh);
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.SphereGeometry(1, 16, 12)),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38 })
    );
    outline.position.copy(mesh.position);
    outline.scale.copy(mesh.scale);
    parent.add(outline);
    chamberMaterials[id] = material;
    return mesh;
  }

  function addNode(THREE, parent, { position, radius, color, label }) {
    const material = makeMaterial(THREE, color, { transparent: true, opacity: 0.92, emissiveIntensity: 0.12 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20), material);
    mesh.position.set(...position);
    mesh.name = label;
    parent.add(mesh);
    return mesh;
  }

  function addValve(THREE, parent, position, color) {
    const material = makeMaterial(THREE, color, { emissiveIntensity: 0.2 });
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 28), material);
    valve.position.set(...position);
    valve.rotation.x = Math.PI / 2;
    parent.add(valve);
    return valve;
  }

  function buildScene(THREE, OrbitControls) {
    const canvasHost = document.createElement("div");
    canvasHost.id = "flow3d-canvas";
    stage.appendChild(canvasHost);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(37, stage.clientWidth / stage.clientHeight, 0.1, 60);
    camera.position.set(0, 0.3, 8.4);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xffffff, 0);
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", "Rotatable abstract 3D circulation map with moving route markers. Schematic, not anatomical or measured.");
    renderer.domElement.setAttribute("tabindex", "0");
    canvasHost.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(0xf7ffff, 0x9ab9b8, 2.05);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-3, 5, 7);
    scene.add(keyLight);
    const warmLight = new THREE.PointLight(0xffd2c5, 1.3, 12);
    warmLight.position.set(2, -1, 3);
    scene.add(warmLight);

    const anatomy = new THREE.Group();
    scene.add(anatomy);
    addNode(THREE, anatomy, { position: [-3.02, 0.0, 0], radius: 0.36, color: 0x9bb7ba, label: "Systemic body return" });
    addChamber(THREE, anatomy, { id: "ra", label: "Right atrium", position: [-1.43, 0.66, 0.18], scale: [0.54, 0.42, 0.36], color: 0x9fcbca });
    addChamber(THREE, anatomy, { id: "rv", label: "Right ventricle", position: [-1.43, -0.66, 0.14], scale: [0.52, 0.67, 0.38], color: 0x84b5b8 });
    lungsMesh = addNode(THREE, anatomy, { position: [-0.03, 1.42, -0.22], radius: 0.48, color: 0xe8c9bb, label: "Lungs" });
    updateBreathing(breathingTime);
    addChamber(THREE, anatomy, { id: "la", label: "Left atrium", position: [1.36, 0.66, 0.18], scale: [0.54, 0.42, 0.36], color: 0xf0b8a9 });
    addChamber(THREE, anatomy, { id: "lv", label: "Left ventricle", position: [1.36, -0.66, 0.14], scale: [0.58, 0.7, 0.42], color: 0xe9937e });
    addNode(THREE, anatomy, { position: [3.02, 0.0, 0], radius: 0.36, color: 0xe59a89, label: "Systemic body delivery" });

    mitralMesh = addValve(THREE, anatomy, [1.4, -0.03, 0.34], 0x8d7773);
    aorticMesh = addValve(THREE, anatomy, [1.92, -0.38, 0.35], 0x8d7773);

    const low = new THREE.Color(lowOxygen);
    const high = new THREE.Color(highOxygen);
    const segmentDefs = [
      { id: "bodyToRA", name: "Body to right atrium", color: low, points: [[-3.02, 0, 0], [-2.45, 0.05, 0.05], [-2.08, 0.53, 0.15], [-1.43, 0.66, 0.18]] },
      { id: "RAtoRV", name: "Right atrium to right ventricle", color: low, points: [[-1.43, 0.66, 0.18], [-1.68, 0.12, 0.36], [-1.45, -0.66, 0.14]] },
      { id: "RVtoLungs", name: "Right ventricle to lungs", color: low, points: [[-1.43, -0.66, 0.14], [-0.72, -0.57, -0.15], [-0.43, 0.28, -0.28], [-0.03, 1.42, -0.22]] },
      { id: "pulmonaryToLA", name: "Lungs to left atrium", color: high, points: [[-0.03, 1.42, -0.22], [0.48, 1.08, 0.08], [0.91, 0.7, 0.17], [1.36, 0.66, 0.18]] },
      { id: "LAtoLV", name: "Left atrium to left ventricle", color: high, points: [[1.36, 0.66, 0.18], [1.62, 0.12, 0.36], [1.36, -0.66, 0.14]] },
      { id: "LVtoBody", name: "Left ventricle to body", color: high, points: [[1.36, -0.66, 0.14], [2.1, -0.78, 0.1], [2.38, -0.18, 0.02], [3.02, 0, 0]] }
    ];

    segmentDefs.forEach((segment, segmentIndex) => {
      const points = segment.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.28);
      const material = new THREE.MeshStandardMaterial({ color: segment.color, emissive: segment.color, emissiveIntensity: 0.2, roughness: 0.28, transparent: true, opacity: 0.76 });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.048, 10, false), material);
      anatomy.add(tube);

      const arrowMaterial = new THREE.MeshStandardMaterial({ color: segment.color, emissive: segment.color, emissiveIntensity: 0.26, transparent: true, opacity: 0.9, roughness: 0.24 });
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 14), arrowMaterial);
      const arrowPosition = curve.getPointAt(0.62);
      const tangent = curve.getTangentAt(0.62).normalize();
      arrow.position.copy(arrowPosition);
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      anatomy.add(arrow);
      pathVisuals.push({ id: segment.id, tube, arrow });

      const particleMaterial = makeMaterial(THREE, segment.color, { emissiveIntensity: 0.45 });
      for (let particleIndex = 0; particleIndex < 4; particleIndex += 1) {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), particleMaterial.clone());
        mesh.visible = false;
        anatomy.add(mesh);
        particleVisuals.push({ mesh, curve, offset: (particleIndex / 4 + segmentIndex * 0.137) % 1 });
      }
    });

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 5.3;
    controls.maxDistance = 16;
    controls.target.set(0, 0.1, 0);
    controls.listenToKeyEvents(renderer.domElement);

    function fitCamera() {
      const width = stage.clientWidth || 820;
      const height = stage.clientHeight || 430;
      camera.aspect = width / height;
      const horizontalFov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
      camera.position.z = Math.max(5.3, 6.8 / (2 * Math.tan(horizontalFov / 2)) * 1.12);
      camera.updateProjectionMatrix();
      controls.maxDistance = Math.max(12, camera.position.z + 4);
      controls.update();
    }

    fitCamera();
    fallback.hidden = true;
    loading.hidden = true;
    status.textContent = "3D view ready. Use the mouse, touch, or focused arrow keys to inspect the schematic.";
    updateTime(currentTime);

    const resize = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      fitCamera();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
    };
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener("resize", resize, { passive: true });

    function render(now) {
      frameHandle = requestAnimationFrame(render);
      if (playing) {
        if (previousFrame === null) previousFrame = now;
        playbackElapsed += now - previousFrame;
        previousFrame = now;
        const duration = prefersReducedMotion.matches ? 18000 : 11000;
        if (playbackElapsed >= duration) {
          updateTime(playbackStart);
          stopPlayback("One illustrative circulation cycle complete.");
        } else {
          updateTime((playbackStart + playbackElapsed / duration) % 1);
        }
      }
      controls.update();
      renderer.render(scene, camera);
    }
    frameHandle = requestAnimationFrame(render);
  }

  modeButtons.forEach((button) => button.addEventListener("click", () => setMode(button.dataset.flowMode)));
  phaseButtons.forEach((button) => button.addEventListener("click", () => jumpToPhase(button.dataset.flowPhase)));
  timeSlider.addEventListener("input", () => {
    stopPlayback();
    updateTime(Number(timeSlider.value) / 1000);
  });
  timeSlider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
  });
  breathingSlider.addEventListener("input", () => updateBreathing(Number(breathingSlider.value) / 100));
  breathingSlider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
  });
  playButton.addEventListener("click", () => {
    if (playing) {
      stopPlayback("Playback paused.");
      return;
    }
    playbackStart = currentTime >= 1 ? 0 : currentTime;
    playbackElapsed = 0;
    previousFrame = null;
    playing = true;
    playButton.setAttribute("aria-pressed", "true");
    playButton.innerHTML = '<span aria-hidden="true">Ⅱ</span> Pause cycle';
    status.textContent = "Playing one illustrative circulation cycle.";
  });
  document.getElementById("flow-reset-view").addEventListener("click", () => {
    if (!controls) return;
    controls.reset();
    controls.target.set(0, 0.1, 0);
    const width = stage.clientWidth || 820;
    const height = stage.clientHeight || 430;
    camera.aspect = width / height;
    const horizontalFov = 2 * Math.atan(Math.tan((camera.fov * Math.PI / 180) / 2) * camera.aspect);
    camera.position.set(0, 0.3, Math.max(5.3, 6.8 / (2 * Math.tan(horizontalFov / 2)) * 1.12));
    camera.updateProjectionMatrix();
    controls.update();
    status.textContent = "3D camera returned to its starting view.";
  });
  window.addEventListener("pagehide", () => {
    stopPlayback();
    if (frameHandle !== null) cancelAnimationFrame(frameHandle);
  }, { once: true });

  updateTime(currentTime);
  updateBreathing(breathingTime);
  import("three")
    .then(async (THREE) => {
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      buildScene(THREE, OrbitControls);
    })
    .catch(() => {
      stage.classList.add("is-static");
      loading.textContent = "3D needs an internet connection or WebGL. The schematic circulation map remains available.";
      status.textContent = "Showing the static 2D circulation fallback.";
      playButton.disabled = true;
      document.getElementById("flow-reset-view").disabled = true;
      modeButtons.forEach((button) => { button.disabled = true; });
    });
})();
