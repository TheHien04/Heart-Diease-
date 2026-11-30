const COMMON = window.ChartCommon || {};
const DATA_URL = COMMON.DATA_URL || "../../Dataset%20%26%20Preprocessing/project_heart_disease.csv";

const domainStatusEl = document.getElementById("domain-status");
function setDomainStatus(message, isError = false) {
  if (COMMON.setDomainStatus) {
    COMMON.setDomainStatus(domainStatusEl, message, isError);
    return;
  }
  if (!domainStatusEl) return;
  domainStatusEl.textContent = message;
  domainStatusEl.style.color = isError ? "#c62828" : "#667";
}

setDomainStatus("Loading data...");

d3.csv(DATA_URL).then(data => {
  const validN = data.filter(row =>
    ["Male", "Female"].includes(String(row.Gender || "").trim()) &&
    ["Yes", "No"].includes(String(row["Heart Disease Status"] || "").trim())
  ).length;
  setDomainStatus(`Using ${validN.toLocaleString("en-US")} records with valid gender and outcome values; missing values are excluded.`);

  if (!COMMON.renderRateChart) throw new Error("Shared rate-chart renderer is unavailable.");
  COMMON.renderRateChart("#gender-rate-chart", data, {
    groupField: "Gender",
    order: ["Male", "Female"],
    groupLabel: "Recorded gender",
    title: "Observed heart disease outcome share by gender",
    subtitle: "Each dot is the recorded Yes share; whiskers are nominal, pointwise 95% Wilson intervals",
    axisLabel: "Observed outcome = Yes (%)",
    note: "Share = records marked Yes / valid gender and outcome records. Intervals are unadjusted and describe this course file; the sampling frame is unknown.",
    width: 760,
    height: 520,
    rowHeight: 76,
    margin: { top: 75, right: 206, bottom: 84, left: 148 },
    maxShare: 0.3,
    showTitle: true
  });
}).catch(error => {
  setDomainStatus("Error loading data. Please refresh and try again.", true);
  console.error("Error loading gender outcome-share data:", error);
});
