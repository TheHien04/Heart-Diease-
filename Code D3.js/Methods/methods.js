(() => {
  const inputUrl = "../../Dataset%20%26%20Preprocessing/project_heart_disease.csv";
  const formatInt = new Intl.NumberFormat("en-US");
  const fields = [
    "Age", "Gender", "Blood Pressure", "Cholesterol Level", "Exercise Habits", "Smoking",
    "Family Heart Disease", "BMI", "Alcohol Consumption", "Stress Level", "Heart Disease Status"
  ];
  const $ = (id) => document.getElementById(id);

  function setText(id, value) {
    const node = $(id);
    if (node) node.textContent = value;
  }

  function buildMissingTable(rows) {
    const wrapper = $("missing-table-wrap");
    if (!wrapper) return;
    wrapper.replaceChildren();
    const table = document.createElement("table");
    table.className = "quality-table";
    const caption = document.createElement("caption");
    caption.className = "sr-only";
    caption.textContent = "Blank values by field across all records";
    table.append(caption);
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Field", "Blank", "% records"].forEach((label) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      headRow.append(th);
    });
    thead.append(headRow);
    const tbody = document.createElement("tbody");
    fields.forEach((field) => {
      const count = rows.reduce((sum, row) => sum + (!String(row[field] ?? "").trim() ? 1 : 0), 0);
      const tr = document.createElement("tr");
      [field, formatInt.format(count), `${rows.length ? (100 * count / rows.length).toFixed(2) : "0.00"}%`].forEach((value, index) => {
        const cell = index === 0 ? document.createElement("th") : document.createElement("td");
        cell.textContent = value;
        if (index === 0) cell.scope = "row";
        tr.append(cell);
      });
      tbody.append(tr);
    });
    table.append(thead, tbody);
    wrapper.append(table);
  }

  async function sha256(buffer) {
    if (!globalThis.crypto?.subtle) return "Unavailable in this browser context";
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  async function loadProfile() {
    const status = $("profile-status");
    try {
      const response = await fetch(inputUrl, { cache: "no-store" });
      if (!response.ok) throw new Error(`CSV request returned HTTP ${response.status}`);
      const bytes = await response.arrayBuffer();
      const csvText = new TextDecoder("utf-8").decode(bytes).replace(/^\uFEFF/, "");
      const rows = d3.csvParse(csvText);
      if (!rows.length || !rows.columns?.length) throw new Error("The CSV file contains no readable records.");

      const outcomes = rows.filter((row) => ["Yes", "No"].includes(String(row["Heart Disease Status"] || "").trim()));
      const yes = outcomes.filter((row) => String(row["Heart Disease Status"]).trim() === "Yes").length;
      const missingPredictors = fields.filter((field) => field !== "Heart Disease Status")
        .reduce((sum, field) => sum + rows.reduce((count, row) => count + (!String(row[field] ?? "").trim() ? 1 : 0), 0), 0);
      const predictorCellCount = rows.length * (fields.length - 1);
      const rowKeys = new Set();
      let duplicateRows = 0;
      rows.forEach((row) => {
        const key = fields.map((field) => String(row[field] ?? "").trim()).join("\u001f");
        if (rowKeys.has(key)) duplicateRows += 1;
        rowKeys.add(key);
      });

      setText("profile-records", formatInt.format(rows.length));
      setText("profile-fields", `${rows.columns.length} fields`);
      setText("profile-outcome", outcomes.length ? `${(100 * yes / outcomes.length).toFixed(1)}%` : "Unavailable");
      setText("profile-missing", `${formatInt.format(missingPredictors)} / ${formatInt.format(predictorCellCount)} (${(100 * missingPredictors / Math.max(1, predictorCellCount)).toFixed(2)}%)`);
      setText("profile-duplicates", `${formatInt.format(duplicateRows)} duplicate row signatures after whitespace trimming; none removed`);
      setText("profile-sha", await sha256(bytes));
      buildMissingTable(rows);
      if (status) {
        status.textContent = "Input loaded";
        status.classList.remove("is-error");
      }
      const copyButton = $("copy-hash");
      if (copyButton) copyButton.disabled = false;
    } catch (error) {
      const message = error instanceof Error ? error.message : "The profile could not be calculated.";
      setText("profile-records", "Unavailable");
      setText("profile-fields", "Unavailable");
      setText("profile-outcome", "Unavailable");
      setText("profile-missing", "Unavailable");
      setText("profile-duplicates", "Unavailable");
      setText("profile-sha", "Unavailable");
      const table = $("missing-table-wrap");
      if (table) table.textContent = `Could not load the dashboard input file: ${message}`;
      if (status) {
        status.textContent = "Could not load file";
        status.classList.add("is-error");
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const copyButton = $("copy-hash");
    copyButton?.addEventListener("click", async () => {
      const hash = $("profile-sha")?.textContent || "";
      const status = $("copy-hash-status");
      try {
        await navigator.clipboard.writeText(hash);
        if (status) status.textContent = "SHA-256 copied.";
      } catch (_) {
        if (status) status.textContent = "Clipboard is unavailable. Select and copy the hash above.";
      }
    });
    loadProfile();
  });
})();
