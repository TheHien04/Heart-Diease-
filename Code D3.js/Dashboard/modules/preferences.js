// ===== THEME TOGGLE: bật/tắt đồng thời trên <html> và <body> =====
(function () {
  const key = "theme";
  const html = document.documentElement;
  const body = document.body;

  function apply(mode) {
    const isDark = mode === "dark";
    html.classList.toggle("dark", isDark);
    body.classList.toggle("dark", isDark); // hỗ trợ các selector cũ
    localStorage.setItem(key, isDark ? "dark" : "light");
  }

  // áp dụng trạng thái đã lưu
  const saved = localStorage.getItem(key);
  if (saved === "dark") apply("dark");

  // gắn event cho nút
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      apply(html.classList.contains("dark") ? "light" : "dark");
    });
  }
})();

// ===== LAYOUT TOGGLE: mặc định dọc, bấm để chuyển ngang =====
(function () {
  const key = "dashboard-layout";
  const body = document.body;

  function syncButton(mode) {
    const btn = document.getElementById("layout-toggle");
    if (!btn) return;
    btn.textContent = mode === "horizontal" ? "↕ Vertical View" : "↔ Horizontal View";
  }

  function apply(mode) {
    const isHorizontal = mode === "horizontal";
    body.classList.toggle("layout-horizontal", isHorizontal);
    localStorage.setItem(key, isHorizontal ? "horizontal" : "vertical");
    syncButton(isHorizontal ? "horizontal" : "vertical");
  }

  const saved = localStorage.getItem(key);
  apply(saved === "horizontal" ? "horizontal" : "vertical");

  const btn = document.getElementById("layout-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = body.classList.contains("layout-horizontal") ? "vertical" : "horizontal";
      apply(next);
    });
  }
})();

// ===== VISUAL STYLE TOGGLE: Fresh Clinic -> Soft Sage -> Ocean Blue =====
(function () {
  const key = "dashboard-style";
  const html = document.documentElement;
  const body = document.body;
  const MODES = ["fresh", "youth", "neon"];

  function syncButton(mode) {
    const btn = document.getElementById("style-toggle");
    if (!btn) return;
    if (mode === "youth") {
      btn.textContent = "Palette: Soft Sage";
    } else if (mode === "neon") {
      btn.textContent = "Palette: Ocean Blue";
    } else {
      btn.textContent = "Palette: Fresh Clinic";
    }
  }

  function apply(mode) {
    const next = MODES.includes(mode) ? mode : "fresh";
    html.classList.remove("style-youth", "style-neon");
    body.classList.remove("style-youth", "style-neon");
    if (next === "youth") {
      html.classList.add("style-youth");
      body.classList.add("style-youth");
    }
    if (next === "neon") {
      html.classList.add("style-neon");
      body.classList.add("style-neon");
    }
    localStorage.setItem(key, next);
    syncButton(next);
  }

  const saved = localStorage.getItem(key);
  apply(MODES.includes(saved) ? saved : "fresh");

  const btn = document.getElementById("style-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = html.classList.contains("style-neon")
        ? "neon"
        : (html.classList.contains("style-youth") ? "youth" : "fresh");
      const currentIdx = MODES.indexOf(current);
      const next = MODES[(currentIdx + 1) % MODES.length];
      apply(next);
    });
  }
})();
