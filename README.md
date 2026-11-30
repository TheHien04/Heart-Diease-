# Heart Disease Data Visualization

An interactive D3.js dashboard and reproducible analysis assets for exploring recorded heart disease status across demographic, lifestyle, and clinical groups in a course dataset. The project emphasizes valid denominators, uncertainty, data quality, and clear limits on interpretation.

**D3.js 7.9.2**[^1] · **10,000 records** · **8 chart domains** · **Descriptive analysis only**

> The 20.0% outcome share describes this file. The dataset's population and sampling frame are unknown, so it is not an estimate of community prevalence or a clinical measure.

## 📸 Project preview

<p align="center">
  <a href="Report/figures/domain1_age_outcome_counts.png"><img src="Report/figures/domain1_age_outcome_counts.png" width="48%" alt="Grouped bar chart showing recorded heart disease outcome counts across age bands"></a>
  <a href="Report/figures/domain2_gender_outcome_share.png"><img src="Report/figures/domain2_gender_outcome_share.png" width="48%" alt="Gender comparison of observed outcome shares with pointwise confidence intervals"></a>
</p>

The chart previews are exports from the D3 views. The full-page dashboard QA capture shows the light theme, vertical layout, and expanded analysis tools.

<details>
<summary>View full-page dashboard capture</summary>

<p align="center"><img src="Report/figures/dashboard-fullpage-light.png" width="900" alt="Full-page desktop capture of the Heart Disease dashboard in light theme, with all eight charts, chart data table, and expanded analysis tools"></p>

</details>

---

<details>
<summary>View dark-theme and mobile captures</summary>

<p align="center">
  <a href="Report/figures/dashboard-desktop-horizontal-dark.png"><img src="Report/figures/dashboard-desktop-horizontal-dark.png" width="72%" alt="Full-page dashboard capture in horizontal layout and dark theme"></a>
  <a href="Report/figures/dashboard-mobile-vertical-light.png"><img src="Report/figures/dashboard-mobile-vertical-light.png" width="20%" alt="Full-page mobile dashboard capture in vertical layout and light theme"></a>
</p>

</details>

---

## 🚀 Run the dashboard

From the repository root, start a local static server:

```bash
python3 -m http.server 8000
```

Open <http://127.0.0.1:8000/Code%20D3.js/Dashboard/dashboard.html>.

The dashboard loads the prepared CSV locally and D3.js 7.9.2 from a pinned CDN URL with Subresource Integrity (SRI). Internet access is needed for the D3 library. The eight domain pages are linked from their dashboard chart cards.

## 🧭 Dashboard capabilities

| Capability | What it does |
| --- | --- |
| Cohort filters | Filters by age band, gender, and smoking; the recorded outcome remains the comparison variable. |
| Shareable links | Encodes the selected global filters in the URL so the cohort can be restored after reload. |
| Denominator-aware charts | Shows group counts, valid sample sizes, observed shares, and pointwise intervals where appropriate. |
| Accessible chart data | Provides a keyboard-operated table for each of the eight charts. |
| Cohort comparison | Compares descriptive summaries; suppresses the independent-group difference interval when cohorts overlap. |
| Story and chart notes | Produces rule-based descriptions from the displayed values; these are not AI or clinical recommendations. |
| Scenario tools | Explores saved cohorts and clearly labeled assumption-based arithmetic scenarios; it does not forecast causal effects. |
| Export | Exports chart images and cohort summaries for review. |

## 📊 Chart gallery

The dashboard presents eight core chart forms.

<table>
  <tbody>
    <tr>
      <td align="center"><a href="Report/figures/domain1_age_outcome_counts.png"><img src="Report/figures/domain1_age_outcome_counts.png" width="460" alt="Age-band grouped bar chart of Yes and No outcome counts"></a><br><strong>01 · Outcome counts by age</strong></td>
      <td align="center"><a href="Report/figures/domain2_gender_outcome_share.png"><img src="Report/figures/domain2_gender_outcome_share.png" width="460" alt="Observed outcome share by gender with numerator, denominator, and Wilson intervals"></a><br><strong>02 · Outcome share by gender</strong></td>
    </tr>
    <tr>
      <td align="center"><a href="Report/figures/domain3_smoking_outcome_counts.png"><img src="Report/figures/domain3_smoking_outcome_counts.png" width="460" alt="Grouped bar chart of outcome counts by smoking status"></a><br><strong>03 · Smoking status</strong></td>
      <td align="center"><a href="Report/figures/domain4_exercise_outcome_counts.png"><img src="Report/figures/domain4_exercise_outcome_counts.png" width="460" alt="Stacked bar chart of outcome counts by exercise category"></a><br><strong>04 · Exercise habits</strong></td>
    </tr>
    <tr>
      <td align="center"><a href="Report/figures/domain5_cholesterol_means.png"><img src="Report/figures/domain5_cholesterol_means.png" width="460" alt="Mean cholesterol by recorded heart disease outcome"></a><br><strong>05 · Mean cholesterol</strong></td>
      <td align="center"><a href="Report/figures/domain6_bmi_distribution.png"><img src="Report/figures/domain6_bmi_distribution.png" width="460" alt="BMI box plots by recorded heart disease outcome"></a><br><strong>06 · BMI distribution</strong></td>
    </tr>
    <tr>
      <td align="center"><a href="Report/figures/domain7_family_history_outcome_share.png"><img src="Report/figures/domain7_family_history_outcome_share.png" width="460" alt="Observed outcome share by family-history group with numerator, denominator, and Wilson intervals"></a><br><strong>07 · Family history</strong></td>
      <td align="center"><a href="Report/figures/domain8_cholesterol_distribution.png"><img src="Report/figures/domain8_cholesterol_distribution.png" width="460" alt="Cholesterol count histogram by gender using 10 mg/dL bins"></a><br><strong>08 · Cholesterol distribution</strong></td>
    </tr>
  </tbody>
</table>

The image collection also includes a bonus descriptive chart on blood pressure by stress level:

<p align="center"><a href="Report/figures/bonus_stress_blood_pressure.png"><img src="Report/figures/bonus_stress_blood_pressure.png" width="720" alt="Bonus descriptive chart comparing blood pressure and stress level"></a></p>

## 🔎 Findings in this file

| Comparison | Observed result | How to interpret it |
| --- | --- | --- |
| Age bands | 56–64 has the largest observed Yes share: 21.24% (260/1,224; pointwise 95% Wilson CI 19.04–23.62%). The next band, 32–40, is 21.12%. | The 0.12 percentage-point gap is small. The eight approximate simultaneous contrasts between this band and the other populated bands all include zero; treat the rank as exploratory. |
| Gender | Female 20.69% (1,030/4,978); male 19.37% (969/5,003). Difference: +1.32 percentage points (nominal 95% Newcombe CI −0.25 to +2.89). | The interval includes zero; this unadjusted comparison does not establish a gender difference. |
| Smoking | Smokers 20.09% (1,029/5,123); non-smokers 19.89% (965/4,852). Difference: +0.20 percentage points (nominal 95% Newcombe CI −1.37 to +1.77). | The interval includes zero; the file does not establish an association. |
| Family history | Recorded Yes share: 19.70% with family history and 20.24% without. Difference: −0.55 percentage points (nominal 95% Newcombe CI −2.11 to +1.02). | The interval includes zero; this is a descriptive comparison only. |
| Cholesterol | Mean: 225.66 in outcome-Yes records (n=1,995) and 225.37 in outcome-No records (n=7,975). | The source file does not document units; mg/dL is displayed as a working assumption, not a verified unit. |

Group shares use records with a known outcome and known value for the grouping field. The reported Wilson intervals are pointwise and unadjusted; Newcombe intervals are used for differences between disjoint groups. The dashboard does not fit a predictive or causal model.

## 🧹 Data and provenance

The supplied course file contains **10,000 rows and 11 fields**. It has 2,000 records labeled `Heart Disease Status = Yes` and 8,000 labeled `No`. The outcome field is complete. Across the 10 predictor fields, 2,798 of 100,000 cells are missing (2.80%); `Alcohol Consumption` accounts for 2,586 missing values (25.86%). The dashboard preserves missing values, reports valid denominators, and does not impute predictor values.

The course file is a **probable match** to the [Kaggle Heart Disease dataset by Oktay Rdeki][^2]: the shared field names and missing counts align with a published dataset profile[^3]. The source has not been verified row by row against a pinned original download. The source population, collection period, sampling frame, case definition, measurement units, and reuse license are not established by the files available here. Confirm provenance and reuse terms before using or redistributing the data outside the coursework context.

No exact repeated rows were found. The preprocessing pipeline preserves every row and flags repeated rows for review rather than deleting them because the file has no documented record identifier to distinguish duplicate exports from identical observations.

<details>
<summary>Missing records by predictor</summary>

| Field | Missing | Field | Missing |
| --- | ---: | --- | ---: |
| Age | 29 | Gender | 19 |
| Blood Pressure | 19 | Cholesterol Level | 30 |
| Exercise Habits | 25 | Smoking | 25 |
| Family Heart Disease | 21 | BMI | 22 |
| Alcohol Consumption | 2,586 | Stress Level | 22 |

</details>

---

## 🧮 Methods and interpretation

- **Outcome share:** records labeled Yes divided by records with a known group value and known outcome.
- **Confidence intervals:** nominal pointwise 95% Wilson intervals for individual shares; nominal 95% Newcombe hybrid-score intervals for differences between disjoint groups. These intervals assume independent binomial sampling and do not account for unknown sampling design.
- **Means and distributions:** exclude missing measurements. The cholesterol histogram shows counts in 10 mg/dL bins, not percentages.
- **Counts versus shares:** the age, smoking, and exercise charts show record counts. Compare rates using the share summaries rather than the bar heights when group sizes differ.
- **Causality:** all analyses are unadjusted and descriptive. They do not show that a factor causes the recorded outcome or predict an individual's health.

The Newcombe method combines Wilson score limits for two independent proportions.[^4]

## 🔁 Reproduce the analysis

Regenerate the processed CSV copies and data-quality profile:

```bash
python3 scripts/preprocess_heart_disease.py
```

Generate the research audit:

```bash
python3 scripts/build_research_audit.py
```

For the full local QA workflow, install the pinned development dependency and Chromium once, then run:

```bash
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium
./scripts/run_research_checks.sh
```

The workflow validates the data contract and statistical checks, checks notebook and JavaScript hygiene, starts a local server, and runs browser checks across the dashboard and domain pages. The standalone [`browser_visual_qa.py`](scripts/browser_visual_qa.py) utility saves responsive-layout review screenshots.

## 🗺️ Data flow

*The diagram shows the local data path from the supplied course file to the dashboard and generated analysis assets.*

```mermaid
flowchart LR
    accTitle: Heart Disease Project Data Flow
    accDescr: The course CSV is profiled and prepared, then used by the D3 dashboard. The prepared data also feeds a reproducible research audit, while the dashboard supplies the chart exports.

    source_file["Course CSV"] --> prep_script["Preprocessing and validation"]
    prep_script --> prepared_csv["Prepared CSV copies"]
    prepared_csv --> d3_dashboard["D3 dashboard and domain views"]
    prepared_csv --> research_audit["Research audit"]
    d3_dashboard --> chart_exports["Chart and README images"]
```

## 🗂️ Project files

```text
Code D3.js/
  Dashboard/                    Overview dashboard (HTML, CSS, D3)
  Domain 1–8/                   Focused chart views
  shared/                       Reusable chart functions and theme
  Preprocessing_project_heart_disease.csv
Dataset & Preprocessing/
  project_heart_disease.csv     Supplied course file
  Preprocessing.ipynb           Data profiling and preparation
contracts/                      Data contract and quality profile
scripts/                        Preparation, audit, validation, and QA utilities
Report/figures/                  Dashboard screenshots and chart exports
```

## ⚠️ Scope and responsible use

This is a course visualization of one supplied file, not a clinical decision tool or a population study. The dataset's sampling design, target population, outcome ascertainment, and source reuse terms have not been verified. Do not use these summaries to diagnose, estimate individual risk, or guide care. A real-world application would require fit-for-purpose data, independent validation, privacy and safety review, and appropriate clinical governance.

The chart table and visual design take guidance from [WCAG 2.2][^5], but the project has not had a complete accessibility conformance audit.

## 📚 References

[^1]: D3.js. “D3 releases.” https://github.com/d3/d3/releases
[^2]: Oktay Rdeki. “Heart Disease.” Kaggle. https://www.kaggle.com/datasets/oktayrdeki/heart-disease
[^3]: Hassan, M. (2025). Dataset profile used for source comparison. *International Journal of Computer Applications*, 187(64). https://www.ijcaonline.org/archives/volume187/number64/hassan-2025-ijca-926079.pdf
[^4]: Newcombe, R. G. (1998). “Interval estimation for the difference between independent proportions: comparison of eleven methods.” *Statistics in Medicine*, 17(8), 873–890. https://pubmed.ncbi.nlm.nih.gov/9595617/
[^5]: World Wide Web Consortium. “Web Content Accessibility Guidelines (WCAG) 2.2.” https://www.w3.org/TR/WCAG22/

## ✍️ Author

Nguyen The Hien · Data visualization coursework
