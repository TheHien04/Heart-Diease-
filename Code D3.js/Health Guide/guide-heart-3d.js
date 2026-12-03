import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const MODEL_URL = "https://cdn.jsdelivr.net/gh/organui/heart-3d@c72ce6654ff8e282942f97750d3104f55ef4fc3d/public/models/heart.glb";
const structureColors = {
  "right-atrium": "#a96d70",
  "left-atrium": "#b77c76",
  "ventricular-wall": "#ab6159",
  "right-ventricle": "#b86661",
  "left-ventricle": "#d28b72",
  "ascending-aorta": "#c37f6a",
  "aortic-arch": "#ca8d78",
  "pulmonary-trunk": "#789aab",
  "superior-vena-cava": "#8c9fab",
  "left-coronary": "#dfb58a",
  "right-coronary": "#d4a777"
};

const viewer = document.getElementById("guide-3d-viewer");
const canvas = document.getElementById("guide-heart-canvas");
const statusText = document.getElementById("guide-3d-status-text");
const statusBox = document.getElementById("guide-3d-status");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const controlButtons = document.querySelectorAll("[data-guide-view], [data-guide-zoom], [data-guide-reset]");

let renderer;
let scene;
let camera;
let controls;
let modelRadius = 1;
let visibleInViewport = true;
let modelReady = false;
let resizeObserver;
let visibilityObserver;

function setStatus(message, state = "loading") {
  statusText.textContent = message;
  statusBox.classList.toggle("is-error", state === "error");
  statusBox.classList.toggle("is-ready", state === "ready");
  viewer.classList.toggle("has-error", state === "error");
  viewer.classList.toggle("is-ready", state === "ready");
  if (state === "error") statusBox.setAttribute("role", "alert");
  else statusBox.setAttribute("role", "status");
}

function setView(viewName) {
  if (!camera || !controls) return;
  const direction = viewName === "posterior"
    ? new THREE.Vector3(0, 0, -1)
    : viewName === "left"
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(0, 0, 1);
  const fitDistance = modelRadius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.05;
  camera.position.copy(direction.multiplyScalar(fitDistance));
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  controls.target.set(0, 0, 0);
  controls.update();

  document.querySelectorAll("[data-guide-view]").forEach((button) => {
    const active = button.dataset.guideView === viewName;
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

function toggleAnimation() {
  if (!renderer || !modelReady) return;
  if (!visibleInViewport || document.hidden) {
    renderer.setAnimationLoop(null);
    return;
  }
  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });
}

function showError(error) {
  const detail = error instanceof Error ? error.message : "The 3D model could not be loaded.";
  setStatus(`The 3D viewer is unavailable (${detail}). A 2D illustration is shown here, and the concept map remains available in this guide.`, "error");
  controlButtons.forEach((button) => { button.disabled = true; });
  if (renderer) renderer.setAnimationLoop(null);
}

async function loadModel(scene) {
  try {
    const response = await fetch(MODEL_URL, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`model request returned HTTP ${response.status}`);
    const data = await response.arrayBuffer();
    if (data.byteLength < 12 || new DataView(data).getUint32(0, true) !== 0x46546c67) {
      throw new Error("downloaded file is not a valid GLB model");
    }
    setStatus("Preparing the 3D reference model…");
    const basePath = MODEL_URL.slice(0, MODEL_URL.lastIndexOf("/") + 1);
    const gltf = await new GLTFLoader().parseAsync(data, basePath);
    const model = gltf.scene;

    model.traverse((object) => {
      if (!object.isMesh) return;
      const id = object.userData.structureId || object.name;
      const color = structureColors[id];
      if (!color) return;
      object.material = new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.02 });
      object.castShadow = false;
      object.receiveShadow = false;
    });

    const bounds = new THREE.Box3().setFromObject(model);
    const originalSize = bounds.getSize(new THREE.Vector3());
    model.scale.setScalar(2.45 / Math.max(originalSize.x, originalSize.y, originalSize.z));
    model.updateMatrixWorld(true);
    bounds.setFromObject(model);
    model.position.sub(bounds.getCenter(new THREE.Vector3()));
    model.updateMatrixWorld(true);
    modelRadius = bounds.getSize(new THREE.Vector3()).length() * 0.5;
    scene.add(model);

    controls.minDistance = modelRadius * 1.08;
    controls.maxDistance = modelRadius * 5.5;
    modelReady = true;
    controlButtons.forEach((button) => { button.disabled = false; });
    setView("anterior");
    setStatus("3D reference ready. Drag to rotate or select a camera view.", "ready");
    toggleAnimation();
  } catch (error) {
    showError(error);
  }
}

function initialize() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    const mobileViewport = window.matchMedia("(max-width: 680px)");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.15 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor("#edf5f4", 1);

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#edf5f4");
    camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
    camera.position.set(0, 0, 3.2);
    scene.add(new THREE.HemisphereLight("#ffffff", "#80979a", 2.1));
    const key = new THREE.DirectionalLight("#fff9f2", 3.1);
    key.position.set(3.2, 4.5, 5);
    scene.add(key);
    const fill = new THREE.DirectionalLight("#b7e1de", 1.5);
    fill.position.set(-4, 1.2, 3.2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight("#f3b7a7", 1.15);
    rim.position.set(0, 3.2, -4.5);
    scene.add(rim);

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !reducedMotion.matches;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 1.4;
    controls.maxDistance = 8;
    controls.target.set(0, 0, 0);

    const resize = () => {
      const { width, height } = viewer.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.15 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (modelReady && visibleInViewport && !document.hidden) renderer.render(scene, camera);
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
      showError(new Error("The 3D graphics context was lost. The 2D illustration remains available."));
    });

    document.querySelectorAll("[data-guide-view]").forEach((button) => {
      button.disabled = true;
      button.addEventListener("click", () => setView(button.dataset.guideView));
    });
    document.querySelectorAll("[data-guide-zoom]").forEach((button) => {
      button.disabled = true;
      button.addEventListener("click", () => zoomBy(button.dataset.guideZoom === "in" ? 0.88 : 1.14));
    });
    document.querySelectorAll("[data-guide-reset]").forEach((button) => {
      button.disabled = true;
      button.addEventListener("click", () => setView("anterior"));
    });

    loadModel(scene);
  } catch (error) {
    showError(error);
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

initialize();
