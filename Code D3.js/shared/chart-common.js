(function () {
  function applyPageEntrance() {
    const run = function () {
      document.documentElement.classList.add("domain-page");
      requestAnimationFrame(function () {
        document.body.classList.add("domain-enter");
      });
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", run, { once: true });
    } else {
      run();
    }
  }

  function applySavedTheme() {
    const saved = localStorage.getItem("theme");
    const isDark = saved === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    if (document.body) {
      document.body.classList.toggle("dark", isDark);
    } else {
      document.addEventListener("DOMContentLoaded", function () {
        document.body.classList.toggle("dark", isDark);
      }, { once: true });
    }
  }

  function applySavedStyleMode() {
    const saved = localStorage.getItem("dashboard-style");
    const isYouth = saved === "youth";
    const isNeon = saved === "neon";
    document.documentElement.classList.remove("style-youth", "style-neon");
    if (isYouth) document.documentElement.classList.add("style-youth");
    if (isNeon) document.documentElement.classList.add("style-neon");
    if (document.body) {
      document.body.classList.remove("style-youth", "style-neon");
      if (isYouth) document.body.classList.add("style-youth");
      if (isNeon) document.body.classList.add("style-neon");
    } else {
      document.addEventListener("DOMContentLoaded", function () {
        document.body.classList.remove("style-youth", "style-neon");
        if (isYouth) document.body.classList.add("style-youth");
        if (isNeon) document.body.classList.add("style-neon");
      }, { once: true });
    }
  }

  const COMMON = {
    DATA_URL: "../Preprocessing_project_heart_disease.csv",
    COLORS: {
      // Color-blind-friendly healthcare palette: warm for risk, cool for non-risk.
      yes: "#E76F51",
      no: "#2A9D8F"
    },
    GENDER_COLORS: {
      male: "#4E79A7",
      female: "#F28E2B"
    },
    setDomainStatus: function setDomainStatus(el, message, isError) {
      if (!el) return;
      el.textContent = message;
      el.style.color = isError ? "#c62828" : "#667";
    },
    positionTooltip: function positionTooltip(tooltip, event, offsetX, offsetY) {
      if (!tooltip) return;
      const ox = Number.isFinite(offsetX) ? offsetX : 10;
      const oy = Number.isFinite(offsetY) ? offsetY : -10;
      const left = event.pageX + ox;
      const top = event.pageY + oy;
      tooltip.style("left", left + "px").style("top", top + "px");
    }
  };

  applySavedTheme();
  applySavedStyleMode();
  applyPageEntrance();
  window.ChartCommon = COMMON;
})();
