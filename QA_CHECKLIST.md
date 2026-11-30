# QA Checklist

## Verification evidence — 2026-12-01

The browser, route, and CI results below are historical checks completed before the dashboard switched to load the source CSV directly. The current source-URL and README edits received static review only; rerun the full workflow before treating them as release-verified. The updated group DOCX/PDF are local workspace files and are not included in the current Git change set.

| Check | Result | Evidence |
| --- | --- | --- |
| JavaScript syntax | Previous pass; not rerun | `node --check` was run before the dashboard and domain source URLs were changed. |
| Python syntax | Pass | Python AST parsing for project scripts. |
| Data contract | Pass | `scripts/validate_data_contract.py`: 10,000 rows, 11 required columns, no contract violations. |
| Data preparation and lineage | Pass | Deterministic prep retained all 10,000 rows and missing values; source and both generated CSV copies have matching SHA-256 values; no exact duplicate rows were flagged. |
| Statistical sanity | Pass | 20.00% observed outcome share (95% Wilson interval 19.23–20.80%); smoker minus non-smoker difference +0.20 percentage points (95% Newcombe hybrid-score interval −1.37 to +1.77). Descriptive only; sampling design is undocumented. |
| Notebook hygiene | Pass | Preprocessing and statistical validation notebooks. |
| Research audit | Pass | Reproducible audit reports counts, missingness, data checks, age-band comparison and uncertainty; no causal or population-prevalence claim. |
| Dashboard filters and sharing | Previous pass; not rerun | Browser check covered age, gender, and smoking filters, URL restoration, keyboard copy, Reset cleanup, and empty `<16` cohort before the source-URL change. |
| D3 version pin | Partial | All nine pages request exact D3 `7.9.2` with SRI, and the dashboard rendered in Chrome. The exact `window.d3.version` assertion in `scripts/browser_smoke.py` has not been rerun after the pin. |
| Advanced-tool hierarchy | Partial | Dashboard accessibility tree shows Story, cohort comparisons, scenarios, notes, and exports grouped in a collapsed disclosure beneath the primary charts. The updated Playwright interaction and heatmap rerender checks have not been run. |
| Compare A/B | Pass | Overlapping cohorts show cohort intervals and suppress independent-group difference interval; disjoint gender cohorts show nominal Newcombe difference interval. |
| Accessible chart data | Pass | All eight chart tables were opened and checked; chart tables expose displayed values and denominators, with a clear empty-cohort state. |
| Story Mode | Pass | Browser walkthrough completed all eight steps. |
| Domain pages | Previous pass; not rerun | All eight routes rendered before their shared data URL was changed to the source CSV. |
| Responsive visual QA | Manual spot check | Chrome review covered the default desktop layout, horizontal view, light/dark themes, palette cycling, and a narrow viewport simulated with browser zoom. Chart cards appeared centered; the narrow layout stacked into one column without apparent sideways overflow. This was not the automated 5-width × 2-layout × 2-theme matrix, and is not a WCAG conformance claim. |
| Report synchronization | Pass | DOCX retains the original group cover/template structure (586 paragraphs, 11 tables) and contains the current eight D3 chart visuals plus the bonus chart. PDF visual review confirmed the first chart caption stays with its figure (page 28), the bonus chart is present (page 41), and the final conclusion/references are present (page 42). Final PDF: 42 pages. |
| HTTP endpoints | Previous pass; not rerun | Dashboard and Domain 1–8 routes plus the prepared CSV returned HTTP 200 before the source CSV route was added. |
| Source identity | Partial | Probable Kaggle match shares row count, schema, and missing counts; no pinned raw snapshot was available for row-level verification. |
| Dataset reuse terms | Unverified | No license or redistribution grant was confirmed. Keep use within course scope until terms are checked. |

Python Playwright is unavailable in the local environment, so the updated browser smoke and full automated viewport matrix were not run. Native Chrome visual review was completed manually. The GitHub Actions workflow was not run. Word warned that the preserved group-template margins fall outside its printable area; the original template margins were kept as requested.

## Remaining review items

- Review keyboard focus and screen-reader announcements with assistive technology.
- Confirm third-party script integrity policy and audit dynamic text paths before public deployment.
- Verify the original data snapshot and reuse terms before distributing the dataset or presenting it as population-level evidence.
