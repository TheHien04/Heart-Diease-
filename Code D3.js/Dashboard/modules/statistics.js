// Dashboard statistics module. Helpers are pure functions shared by dashboard views.
// Loaded before dashboard.js; exported through window.HeartDashboard.stats.
(function () {
  // ================== KPI helpers ==================
  const fmtInt = (n) => n.toLocaleString("en-US");
  const fmt1 = (n) => (isFinite(n) ? n.toFixed(1) : "—");

  function validNumericValues(rows, field) {
    return rows
      .map(row => {
        const raw = row[field];
        if (raw === null || raw === undefined || String(raw).trim() === "") return null;
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
      })
      .filter(value => value !== null);
  }

  // Wilson interval gives a more stable CI for proportions than naive normal approximation.
  function proportionCI(successes, total, z = 1.96) {
    if (!total || total <= 0) return { p: 0, low: 0, high: 0, width: 0 };
    const p = successes / total;
    const z2 = z * z;
    const denom = 1 + (z2 / total);
    const center = (p + (z2 / (2 * total))) / denom;
    const spread = (z / denom) * Math.sqrt((p * (1 - p) / total) + (z2 / (4 * total * total)));
    const low = Math.max(0, center - spread);
    const high = Math.min(1, center + spread);
    return { p, low, high, width: high - low };
  }

  // Newcombe hybrid-score interval combines separate Wilson limits.
  // It assumes independent, non-overlapping binomial cohorts.
  function observedShareDifferenceCI(successA, totalA, successB, totalB, z = 1.96) {
    if (!totalA || !totalB) {
      return { diff: NaN, low: NaN, high: NaN, valid: false };
    }
    const ciA = proportionCI(successA, totalA, z);
    const ciB = proportionCI(successB, totalB, z);
    const diff = ciA.p - ciB.p;
    const lowerSpread = Math.sqrt((ciA.p - ciA.low) ** 2 + (ciB.high - ciB.p) ** 2);
    const upperSpread = Math.sqrt((ciA.high - ciA.p) ** 2 + (ciB.p - ciB.low) ** 2);
    const low = diff - lowerSpread;
    const high = diff + upperSpread;
    return { diff, low, high, valid: Number.isFinite(low) && Number.isFinite(high) };
  }

  function matchAgeFilter(age, ageFilter) {
    if (ageFilter === "all") return true;
    if (age === null || age === undefined || String(age).trim() === "") return false;
    const value = +age;
    if (Number.isNaN(value)) return false;
    if (ageFilter === "<16") return value < 16;
    if (ageFilter === ">80") return value >= 80;
    const [min, max] = ageFilter.split("-").map(Number);
    return value >= min && value < max;
  }

  function normalizeSmoking(val) {
    if (val === "Smoker") return "Yes";
    if (val === "Non-Smoker") return "No";
    return val;
  }

  window.HeartDashboard = window.HeartDashboard || {};
  window.HeartDashboard.stats = Object.freeze({
    fmtInt,
    fmt1,
    validNumericValues,
    proportionCI,
    observedShareDifferenceCI,
    matchAgeFilter,
    normalizeSmoking
  });
})();
