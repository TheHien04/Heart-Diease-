import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.getElementById("artery-canvas");
const shell = document.querySelector(".artery-viewer-shell");
const status = document.getElementById("artery-status");
const statusText = document.getElementById("artery-status-text");
const stageTitle = document.getElementById("artery-stage-title");
const stageDescription = document.getElementById("artery-stage-description");
const stageLabel = document.getElementById("artery-step-label");
const stageButtons = [...document.querySelectorAll("[data-artery-stage]")];
let renderer;
let resizeObserver;
let controls;

const stages = [
  {
    title: "Open lumen",
    label: "STAGE 01 / 04",
    description: "The lumen is the central passage through an artery. This simplified cross-section is a teaching baseline, not a scan of a real vessel."
  },
  {
    title: "Plaque develops",
    label: "STAGE 02 / 04",
    description: "Atherosclerotic plaque can build in an artery wall and narrow the lumen. This drawing does not show a measured amount of narrowing."
  },
  {
    title: "Plaque surface ruptures",
    label: "STAGE 03 / 04",
    description: "If a plaque surface ruptures, material inside it can contact blood and trigger clot formation. Rupture and clot formation do not occur in every plaque."
  },
  {
    title: "A clot can reduce flow",
    label: "STAGE 04 / 04",
    description: "A clot may further narrow or block the artery. The illustrated clot is conceptual and cannot estimate blood flow or a person’s risk."
  }
];

function ringShape(outerRadius, innerRadius) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function makeRing(outerRadius, innerRadius, depth, color, z) {
  const geometry = new THREE.ExtrudeGeometry(ringShape(outerRadius, innerRadius), {
    depth,
    bevelEnabled: false,
    curveSegments: 72
  });
  geometry.translate(0, 0, z);
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.01, side: THREE.DoubleSide });
  return new THREE.Mesh(geometry, material);
}

function makePlaque() {
  const radius = 0.565;
  const start = 0.3;
  const end = Math.PI - 0.3;
  const startPoint = new THREE.Vector2(radius * Math.cos(start), radius * Math.sin(start));
  const shape = new THREE.Shape();
  shape.moveTo(startPoint.x, startPoint.y);
  shape.absarc(0, 0, radius, start, end, false);
  shape.quadraticCurveTo(-0.42, 0.28, 0.02, 0.13);
  shape.quadraticCurveTo(0.42, 0.28, startPoint.x, startPoint.y);

  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.025, bevelThickness: 0.025, curveSegments: 48 });
  geometry.translate(0, 0, 0.12);
  const plaque = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: "#d7a365", roughness: 0.52, metalness: 0.02, side: THREE.DoubleSide }));
  plaque.visible = false;
  return plaque;
}

function makeRuptureMark() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.03, 0.48, 0.275),
    new THREE.Vector3(-0.005, 0.4, 0.28),
    new THREE.Vector3(0.045, 0.34, 0.285),
    new THREE.Vector3(0.015, 0.27, 0.29)
  ]);
  const line = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 18, 0.012, 8, false),
    new THREE.MeshStandardMaterial({ color: "#fff2d8", roughness: 0.4, emissive: "#9f6235", emissiveIntensity: 0.12 })
  );
  line.visible = false;
  return line;
}

function makeClot() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: "#a53e45", roughness: 0.48, metalness: 0.01 });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 20), material);
  core.scale.set(1.16, 0.78, 0.45);
  core.position.set(0.02, -0.15, 0.22);
  group.add(core);

  [[-0.13, -0.01, 0.2, 0.08], [0.15, -0.04, 0.21, 0.075], [0.02, -0.31, 0.21, 0.09], [-0.2, -0.22, 0.2, 0.06]].forEach(([x, y, z, size]) => {
    const platelet = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), material);
    platelet.position.set(x, y, z);
    group.add(platelet);
  });
  group.visible = false;
  return group;
}

function setStage(index) {
  const stage = stages[index];
  stageTitle.textContent = stage.title;
  stageDescription.textContent = stage.description;
  stageLabel.textContent = stage.label;
  stageButtons.forEach((button) => {
    const active = Number(button.dataset.arteryStage) === index;
    button.classList.toggle("is-current", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (plaque) plaque.visible = index >= 1;
  if (ruptureMark) ruptureMark.visible = index >= 2;
  if (clot) clot.visible = index >= 3;
  const plaqueFallback = document.getElementById("artery-fallback-plaque");
  const ruptureFallback = document.getElementById("artery-fallback-rupture");
  const clotFallback = document.getElementById("artery-fallback-clot");
  if (plaqueFallback) plaqueFallback.style.display = index >= 1 ? "block" : "none";
  if (ruptureFallback) ruptureFallback.style.display = index >= 2 ? "block" : "none";
  if (clotFallback) clotFallback.style.display = index >= 3 ? "block" : "none";
  renderScene();
}

let plaque;
let ruptureMark;
let clot;
let renderScene = () => {};

function initialize() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    const mobileViewport = window.matchMedia("(max-width: 680px)");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.1 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0.2, 0.34, 3.75);
    renderScene = () => renderer.render(scene, camera);
    scene.add(new THREE.HemisphereLight("#fffaf6", "#7a6563", 2.3));
    const key = new THREE.DirectionalLight("#fff1e4", 3.2);
    key.position.set(2.8, 3.2, 4.2);
    scene.add(key);
    const fill = new THREE.DirectionalLight("#e5b9aa", 1.5);
    fill.position.set(-3, -0.5, 2.5);
    scene.add(fill);

    const artery = new THREE.Group();
    artery.add(makeRing(1.02, 0.82, 0.42, "#a95754", -0.21));
    artery.add(makeRing(0.82, 0.565, 0.42, "#d78674", -0.21));
    const lumen = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 72),
      new THREE.MeshStandardMaterial({ color: "#743b45", roughness: 0.72, side: THREE.DoubleSide })
    );
    lumen.position.z = -0.225;
    artery.add(lumen);

    const cells = new THREE.Group();
    const cellMaterial = new THREE.MeshStandardMaterial({ color: "#ed8574", roughness: 0.48, metalness: 0.01 });
    [[-0.22, -0.1], [0.16, 0.02], [-0.04, 0.28], [0.25, -0.29], [-0.3, 0.12]].forEach(([x, y]) => {
      if (Math.hypot(x, y) > 0.43) return;
      const cell = new THREE.Mesh(new THREE.SphereGeometry(0.047, 14, 10), cellMaterial);
      cell.scale.set(1.25, 0.82, 0.48);
      cell.position.set(x, y, -0.13);
      cells.add(cell);
    });
    artery.add(cells);

    plaque = makePlaque();
    ruptureMark = makeRuptureMark();
    clot = makeClot();
    artery.add(plaque, ruptureMark, clot);
    scene.add(artery);

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 6.5;
    controls.target.set(0, 0, 0);
    canvas.addEventListener("keydown", (event) => {
      const offset = camera.position.clone().sub(controls.target);
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), event.key === "ArrowLeft" ? -0.12 : 0.12);
      } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const right = new THREE.Vector3().crossVectors(camera.up, offset).normalize();
        offset.applyAxisAngle(right, event.key === "ArrowUp" ? -0.1 : 0.1);
      } else if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        offset.multiplyScalar(0.9);
      } else if (event.key === "-") {
        event.preventDefault();
        offset.multiplyScalar(1.1);
      } else {
        return;
      }
      offset.setLength(THREE.MathUtils.clamp(offset.length(), controls.minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(offset);
      camera.lookAt(controls.target);
      controls.update();
    });

    const resize = () => {
      const { width, height } = shell.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileViewport.matches ? 1.1 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderScene();
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(shell);
    controls.addEventListener("change", renderScene);
    resize();

    stageButtons.forEach((button) => button.addEventListener("click", () => setStage(Number(button.dataset.arteryStage))));
    setStage(0);
    shell.classList.remove("has-error");
    shell.classList.add("is-ready");
    status.classList.add("is-ready");
    status.setAttribute("aria-hidden", "true");
    renderScene();
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      showError("The 3D graphics context was lost. The 2D cross-section and stage notes remain available.");
    });
  } catch (error) {
    showError(error instanceof Error ? error.message : "The illustrative 3D model could not start.");
  }
}

function showError(message) {
  shell.classList.add("has-error");
  shell.classList.remove("is-ready");
  status.classList.remove("is-ready");
  status.classList.add("is-error");
  statusText.textContent = `${message} A 2D cross-section is shown; use the stage buttons and notes below.`;
  status.setAttribute("role", "alert");
  status.removeAttribute("aria-hidden");
  stageButtons.forEach((button) => { button.disabled = false; });
  renderScene = () => {};
  if (renderer) renderer.setAnimationLoop(null);
}

window.addEventListener("pagehide", () => {
  if (renderer) {
    renderer.setAnimationLoop(null);
    renderer.dispose();
  }
  if (controls) controls.dispose();
  if (resizeObserver) resizeObserver.disconnect();
}, { once: true });

initialize();
