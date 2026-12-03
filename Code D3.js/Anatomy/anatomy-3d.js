import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const MODEL_URL = "https://cdn.jsdelivr.net/gh/organui/heart-3d@c72ce6654ff8e282942f97750d3104f55ef4fc3d/public/models/heart.glb";

const structures = [
  { id: "right-atrium", name: "Right atrium wall", group: "Heart walls", color: "#a96d70", description: "Receives blood returning from the body and passes it toward the right ventricle.", note: "The wall surface is included; the atrial cavity is omitted." },
  { id: "left-atrium", name: "Left atrium wall", group: "Heart walls", color: "#b77c76", description: "Receives blood returning from the lungs and passes it toward the left ventricle.", note: "Best viewed from the back. The pulmonary veins and atrial cavity are omitted." },
  { id: "ventricular-wall", name: "Ventricular wall", group: "Heart walls", color: "#ab6159", description: "Muscular wall around the two lower pumping chambers.", note: "The source combines both ventricular walls in one mesh; they cannot be selected separately." },
  { id: "right-ventricle", name: "Right ventricular cavity", group: "Ventricular cavities", color: "#b86661", description: "The space inside the right ventricle, which pumps blood toward the lungs.", note: "Shown as a surface representing chamber space, not as ventricular muscle." },
  { id: "left-ventricle", name: "Left ventricular cavity", group: "Ventricular cavities", color: "#d28b72", description: "The space inside the left ventricle, which pumps blood into the aorta.", note: "Shown as a surface representing chamber space, not as ventricular muscle." },
  { id: "ascending-aorta", name: "Ascending aorta", group: "Great vessels", color: "#c37f6a", description: "Carries blood away from the heart toward the body.", note: "Only the ascending segment is included." },
  { id: "aortic-arch", name: "Aortic arch", group: "Great vessels", color: "#ca8d78", description: "Curved part of the aorta, the main artery carrying blood from the heart.", note: "Branch vessels and the descending aorta are omitted." },
  { id: "pulmonary-trunk", name: "Pulmonary trunk", group: "Great vessels", color: "#789aab", description: "Carries blood from the right ventricle toward the lungs.", note: "The left and right pulmonary artery trees are omitted." },
  { id: "superior-vena-cava", name: "Superior vena cava", group: "Great vessels", color: "#8c9fab", description: "A large vein returning blood from the upper body to the right atrium.", note: "The inferior vena cava and pulmonary veins are not included." },
  { id: "left-coronary", name: "Left coronary artery", group: "Coronary arteries", color: "#dfb58a", description: "Supplies oxygen and nutrients to the heart muscle, including much of the left heart.", note: "Source-mapped branches are grouped as one tree; small vessels are simplified." },
  { id: "right-coronary", name: "Right coronary artery", group: "Coronary arteries", color: "#d4a777", description: "Supplies the right atrium and parts of both ventricles.", note: "Source-mapped branches are grouped as one tree; small vessels are simplified." }
];

const groupNames = ["Heart walls", "Ventricular cavities", "Great vessels", "Coronary arteries"];
const canvas = document.getElementById("heart-canvas");
const viewer = document.getElementById("heart-viewer");
const statusBox = document.getElementById("model-status");
const statusText = document.getElementById("model-status-text");
const structureList = document.getElementById("structure-list");
const selectedName = document.getElementById("selected-name");
const selectedDescription = document.getElementById("selected-description");
const selectedLimit = document.getElementById("selected-limit");
const chamberViewButton = document.getElementById("chamber-view");

let renderer;
let camera;
let controls;
let model;
let modelRadius = 1;
let scene;
let resizeObserver;
let visibilityObserver;
let visibleInViewport = true;
let selectedId = null;
const hiddenIds = new Set();
const meshesById = new Map();
const materialsById = new Map();
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function renderStructureList() {
  structureList.replaceChildren();

  groupNames.forEach((groupName) => {
    const group = document.createElement("details");
    group.className = "structure-group";
    group.open = groupName === "Heart walls";

    const heading = document.createElement("summary");
    heading.textContent = groupName;
    group.append(heading);

    const rows = document.createElement("div");
    rows.className = "structure-rows";

    structures.filter((structure) => structure.group === groupName).forEach((structure) => {
      const row = document.createElement("div");
      row.className = "structure-row";

      const select = document.createElement("button");
      select.className = "structure-select";
      select.type = "button";
      select.dataset.structureId = structure.id;
      select.setAttribute("aria-pressed", "false");
      select.innerHTML = `<span class="structure-color" style="background:${structure.color}"></span><span>${structure.name}</span>`;
      select.addEventListener("click", () => selectStructure(structure.id));

      const visibility = document.createElement("button");
      visibility.className = "structure-visibility";
      visibility.type = "button";
      visibility.dataset.visibilityId = structure.id;
      visibility.textContent = "◉";
      visibility.setAttribute("aria-label", `Hide ${structure.name}`);
      visibility.setAttribute("aria-pressed", "true");
      visibility.addEventListener("click", () => toggleStructureVisibility(structure.id));

      row.append(select, visibility);
      rows.append(row);
    });

    group.append(rows);
    structureList.append(group);
  });
}

function updateSelectionUI() {
  const chamberViewActive = hiddenIds.has("ventricular-wall");
  chamberViewButton.setAttribute("aria-pressed", String(chamberViewActive));
  chamberViewButton.classList.toggle("is-current", chamberViewActive);
  chamberViewButton.textContent = chamberViewActive ? "Show heart wall" : "Chamber view";
  chamberViewButton.title = chamberViewActive ? "Show the combined ventricular wall layer" : "Hide the combined ventricular wall layer";
  document.querySelectorAll(".structure-select").forEach((button) => {
    const active = button.dataset.structureId === selectedId;
    button.classList.toggle("is-selected", active);
    button.classList.toggle("is-hidden", hiddenIds.has(button.dataset.structureId));
    button.setAttribute("aria-pressed", String(active));
  });

  document.querySelectorAll(".structure-visibility").forEach((button) => {
    const id = button.dataset.visibilityId;
    const visible = !hiddenIds.has(id);
    const structure = structures.find((item) => item.id === id);
    button.textContent = visible ? "◉" : "○";
    button.setAttribute("aria-label", `${visible ? "Hide" : "Show"} ${structure.name}`);
    button.setAttribute("aria-pressed", String(visible));
  });

  const structure = structures.find((item) => item.id === selectedId);
  selectedName.textContent = structure ? structure.name : "Choose a structure to begin";
  selectedDescription.textContent = structure ? structure.description : "This educational model is a simplified anatomical reference. It does not show every part of a complete heart.";
  selectedLimit.textContent = structure ? structure.note : "Anatomical expert review of this model is pending.";

  materialsById.forEach((materials, id) => {
    const info = structures.find((item) => item.id === id);
    const isSelected = id === selectedId;
    const isGhosted = selectedId !== null && !isSelected;
    materials.forEach((material) => {
      material.color.set(isGhosted ? new THREE.Color(info.color).lerp(new THREE.Color("#eef4f3"), 0.68) : info.color);
      material.emissive.set(isSelected ? info.color : "#000000");
      material.emissiveIntensity = isSelected ? 0.24 : 0;
      material.transparent = isGhosted;
      material.opacity = isGhosted ? 0.32 : 1;
      material.depthWrite = !isGhosted;
      material.needsUpdate = true;
    });
  });
}

function selectStructure(id) {
  if (hiddenIds.has(id)) toggleStructureVisibility(id);
  selectedId = selectedId === id ? null : id;
  updateSelectionUI();
}

function focusStructureFromFlow(id) {
  const structure = structures.find((item) => item.id === id);
  if (!structure) return;
  if (hiddenIds.has(id)) {
    hiddenIds.delete(id);
    (meshesById.get(id) || []).forEach((mesh) => { mesh.visible = true; });
  }
  selectedId = id;
  updateSelectionUI();
  const focusStatus = document.getElementById("flow-focus-status");
  if (focusStatus) {
    focusStatus.textContent = viewer.classList.contains("viewer-ready")
      ? `${structure.name} highlighted in the 3D model.`
      : `${structure.name} selected. The highlight will appear if the 3D model finishes loading.`;
  }
  const selectButton = document.querySelector(`.structure-select[data-structure-id="${id}"]`);
  selectButton?.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
}

window.addEventListener("anatomy:focus-structure", (event) => focusStructureFromFlow(event.detail?.id));

function toggleStructureVisibility(id) {
  if (hiddenIds.has(id)) hiddenIds.delete(id);
  else hiddenIds.add(id);
  (meshesById.get(id) || []).forEach((mesh) => { mesh.visible = !hiddenIds.has(id); });
  if (hiddenIds.has(id) && selectedId === id) selectedId = null;
  updateSelectionUI();
}

function setView(viewName) {
  if (!camera || !controls) return;
  const direction = viewName === "posterior"
    ? new THREE.Vector3(0, 0, -1)
    : viewName === "left"
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 0, 1);
  const fitDistance = modelRadius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.08;
  camera.position.copy(direction.multiplyScalar(fitDistance));
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  controls.target.set(0, 0, 0);
  controls.update();

  document.querySelectorAll(".view-button").forEach((button) => {
    const active = button.dataset.view === viewName;
    button.classList.toggle("is-current", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function zoomBy(factor) {
  if (!camera || !controls) return;
  const offset = camera.position.clone().sub(controls.target).multiplyScalar(factor);
  const distance = THREE.MathUtils.clamp(offset.length(), controls.minDistance, controls.maxDistance);
  offset.setLength(distance);
  camera.position.copy(controls.target).add(offset);
  controls.update();
}

function resetModel() {
  selectedId = null;
  hiddenIds.clear();
  meshesById.forEach((meshes) => meshes.forEach((mesh) => { mesh.visible = true; }));
  updateSelectionUI();
  setView("anterior");
}

function toggleChamberView() {
  toggleStructureVisibility("ventricular-wall");
}

function showError(message) {
  if (renderer) renderer.setAnimationLoop(null);
  statusBox.classList.remove("is-ready");
  statusBox.classList.add("is-error");
  statusText.textContent = `${message} Use the structure list and blood-flow guide below while the 3D viewer is unavailable.`;
  statusBox.setAttribute("role", "alert");
  statusBox.removeAttribute("aria-hidden");
  viewer.classList.add("viewer-unavailable");
  document.querySelectorAll(".view-button, #chamber-view, #zoom-in, #zoom-out, #reset-model").forEach((button) => {
    button.disabled = true;
  });
}

function toggleAnimation() {
  if (!renderer) return;
  if (!visibleInViewport || document.hidden || viewer.classList.contains("viewer-unavailable")) {
    renderer.setAnimationLoop(null);
    return;
  }
  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });
}

function onCanvasPointerDown(event) {
  canvas.dataset.pointerX = String(event.clientX);
  canvas.dataset.pointerY = String(event.clientY);
}

function onCanvasPointerUp(event) {
  const startX = Number(canvas.dataset.pointerX || event.clientX);
  const startY = Number(canvas.dataset.pointerY || event.clientY);
  if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6 || !model) return;

  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(model.children, true).find((intersection) => {
    const id = intersection.object.userData.structureId || intersection.object.name;
    return structures.some((item) => item.id === id) && !hiddenIds.has(id);
  });
  if (hit) selectStructure(hit.object.userData.structureId || hit.object.name);
}

function enableKeyboardControls() {
  canvas.tabIndex = 0;
  canvas.addEventListener("keydown", (event) => {
    const rotate = (horizontal, vertical) => {
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), horizontal);
      offset.applyAxisAngle(new THREE.Vector3(1, 0, 0), vertical);
      camera.position.copy(controls.target).add(offset);
      camera.lookAt(controls.target);
      controls.update();
    };
    if (event.key === "ArrowLeft") { event.preventDefault(); rotate(-0.12, 0); }
    else if (event.key === "ArrowRight") { event.preventDefault(); rotate(0.12, 0); }
    else if (event.key === "ArrowUp") { event.preventDefault(); rotate(0, -0.1); }
    else if (event.key === "ArrowDown") { event.preventDefault(); rotate(0, 0.1); }
    else if (event.key === "+" || event.key === "=") { event.preventDefault(); zoomBy(0.88); }
    else if (event.key === "-") { event.preventDefault(); zoomBy(1.14); }
  });
}

function initialize3D() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    const mobileViewport = window.matchMedia("(max-width: 760px)");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.15 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor("#edf4f3", 1);

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#edf4f3");
    camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
    camera.position.set(0, 0, 3.2);
    scene.add(new THREE.HemisphereLight("#ffffff", "#80979a", 2.1));

    const keyLight = new THREE.DirectionalLight("#fff9f2", 3.1);
    keyLight.position.set(3.2, 4.5, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight("#b7e1de", 1.5);
    fillLight.position.set(-4, 1.2, 3.2);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight("#f3b7a7", 1.15);
    rimLight.position.set(0, 3.2, -4.5);
    scene.add(rimLight);

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !reducedMotion.matches;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 1.4;
    controls.maxDistance = 8;
    controls.target.set(0, 0, 0);
    enableKeyboardControls();

    const resize = () => {
      const { width, height } = viewer.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.15 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (model && visibleInViewport && !document.hidden) renderer.render(scene, camera);
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(viewer);
    resize();
    visibilityObserver = new IntersectionObserver(([entry]) => {
      visibleInViewport = entry.isIntersecting;
      toggleAnimation();
    }, { threshold: 0.02 });
    visibilityObserver.observe(viewer);
    document.addEventListener("visibilitychange", toggleAnimation);
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      showError("The 3D graphics context was lost. The 2D illustration and anatomy notes remain available.");
    });

    async function loadModel() {
      try {
        const response = await fetch(MODEL_URL, { signal: AbortSignal.timeout(30_000) });
        if (!response.ok) throw new Error(`The model request returned HTTP ${response.status}.`);
        const data = await response.arrayBuffer();
        if (data.byteLength < 12 || new DataView(data).getUint32(0, true) !== 0x46546c67) {
          throw new Error("The downloaded file is not a valid GLB model.");
        }
        statusText.textContent = "Preparing the 3D anatomy…";
        const basePath = MODEL_URL.slice(0, MODEL_URL.lastIndexOf("/") + 1);
        const gltf = await new GLTFLoader().parseAsync(data, basePath);

        model = gltf.scene;
        model.traverse((object) => {
          if (!object.isMesh) return;
          const id = object.userData.structureId || object.name;
          const structure = structures.find((item) => item.id === id);
          if (!structure) return;

          const material = new THREE.MeshStandardMaterial({ color: structure.color, roughness: 0.62, metalness: 0.02 });
          object.material = material;
          object.castShadow = false;
          object.receiveShadow = false;
          if (!meshesById.has(id)) meshesById.set(id, []);
          if (!materialsById.has(id)) materialsById.set(id, []);
          meshesById.get(id).push(object);
          materialsById.get(id).push(material);
          object.visible = !hiddenIds.has(id);
        });

        const bounds = new THREE.Box3().setFromObject(model);
        const originalSize = bounds.getSize(new THREE.Vector3());
        model.scale.setScalar(2.45 / Math.max(originalSize.x, originalSize.y, originalSize.z));
        model.updateMatrixWorld(true);
        bounds.setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.sub(center);
        model.updateMatrixWorld(true);
        const scaledSize = bounds.getSize(new THREE.Vector3());
        modelRadius = scaledSize.length() * 0.5;
        controls.minDistance = modelRadius * 1.08;
        controls.maxDistance = modelRadius * 5.5;
        scene.add(model);
        renderStructureList();
        updateSelectionUI();
        setView("anterior");
        statusText.textContent = "3D model ready. Drag to rotate or choose a structure.";
        statusBox.classList.add("is-ready");
        statusBox.setAttribute("aria-hidden", "true");
        viewer.classList.remove("viewer-unavailable");
        viewer.classList.add("viewer-ready");
        document.querySelectorAll(".view-button, #chamber-view, #zoom-in, #zoom-out, #reset-model").forEach((button) => {
          button.disabled = false;
        });
        toggleAnimation();
      } catch (error) {
        const reason = error instanceof Error ? error.message : "The 3D model could not be loaded.";
        showError(reason);
      }
    }
    loadModel();

    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    canvas.addEventListener("pointerup", onCanvasPointerUp);
    document.querySelectorAll(".view-button").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
    document.getElementById("zoom-in").addEventListener("click", () => zoomBy(0.88));
    document.getElementById("zoom-out").addEventListener("click", () => zoomBy(1.14));
    document.getElementById("reset-model").addEventListener("click", resetModel);
    chamberViewButton.addEventListener("click", toggleChamberView);
    reducedMotion.addEventListener("change", () => { controls.enableDamping = !reducedMotion.matches; });

    toggleAnimation();
  } catch (error) {
    showError(error instanceof Error ? error.message : "WebGL could not start.");
  }
}

window.addEventListener("pagehide", () => {
  if (renderer) {
    renderer.setAnimationLoop(null);
    renderer.dispose();
  }
  if (controls) controls.dispose();
  if (resizeObserver) resizeObserver.disconnect();
  if (visibilityObserver) visibilityObserver.disconnect();
  document.removeEventListener("visibilitychange", toggleAnimation);
}, { once: true });

renderStructureList();
if (window.pendingHeartFlowStructure) focusStructureFromFlow(window.pendingHeartFlowStructure);
initialize3D();
