# 🫀 Heart Disease Data Analytics Dashboard

![Background](Image/Background.jpg)

## 1. Introduction
This project is a course exercise in describing a supplied dataset whose clinical outcome definition is undocumented. Its results are not evidence about patient outcomes or healthcare policy.

This project develops an **interactive D3.js dashboard** across 8 domains in a course-provided file with a `Heart Disease Status` field. The charts summarize recorded values and observed outcome-label shares; they do not estimate clinical risk or causal effects.

### Abstract
This project presents an interactive D3.js dashboard for exploratory description of a course-provided file with a `Heart Disease Status` field. It combines data profiling, eight domain-specific views, and interface design intended to make denominators and uncertainty easier to inspect. The repository also includes preprocessing, data-contract and statistical checks, browser/route smoke scripts, and CI automation. The Yes/No field values are undocumented source labels, not verified clinical diagnoses. The dashboard is intended for education and hypothesis generation; it has not been validated for clinical or population-level decision support.

### Research Questions
1. How does the recorded outcome-label share vary across the demographic, lifestyle, and health-related fields available in this file?
2. How large are the observed group differences, and how uncertain are the unadjusted estimates?
3. How can coordinated D3.js views help readers inspect denominators, missingness, and group patterns?
4. Which data-contract, statistical, and interface checks help make the dashboard reproducible?

### Project Snapshot
- **Objective:** Build an interactive visual analytics system for descriptive exploration of a course dataset.
- **Methodology:** Design Thinking-informed interface prototyping + descriptive EDA + interactive D3.js visualization. No formal user research or clinical validation is claimed.
- **Deliverables:** 8 domain dashboards, integrated overview dashboard, QA scripts, and CI smoke workflow.
- **Primary users:** Students, instructors, and analysts reviewing descriptive data patterns.

### Methodology (Research Format)
- **Data:** Course-provided source file (`Dataset & Preprocessing/project_heart_disease.csv`), 10,000 records, 10 predictors, and one recorded Yes/No field. Its clinical meaning is undocumented. The source identity is probable, not verified row by row; population, sampling frame, measurement units, and reuse terms are also undocumented.
- **Procedure:** Preserve source rows and blanks -> profile data quality -> summarize eight domains -> implement interactive D3.js views -> document descriptive results and limits.
- **Validation:** Data-contract checks, Wilson intervals and Newcombe difference intervals under stated assumptions, notebook hygiene checks, route/browser smoke scripts, and a CI workflow. These checks do not establish representativeness or clinical validity.

---

## 2. Heart Disease in Clinical Context

The [Australian Heart Foundation](https://www.heartfoundation.org.au/your-heart/what-is-heart-disease) uses “heart disease” as a broad term covering different conditions, including coronary heart disease, heart failure, valve disease, and arrhythmias. The course file does not provide a codebook or case definition for its `Heart Disease Status` field. Therefore, this project reports **records marked Yes or No** and does not infer which condition, diagnosis, or clinical assessment those labels represent.

## 3. Clinical Interpretation Boundary

[Harvard Health Publishing](https://www.harvardhealth.org/heart-health/diagnosing-coronary-artery-disease) describes coronary disease assessment as a clinical process that considers multiple factors and may include further tests. This course file lacks a verified diagnosis, outcome definition, sampling frame, time horizon, and validated clinical measurements. Its summaries are not an individual risk assessment, diagnosis, screening recommendation, or substitute for care.

---

## 4. Dataset Profile and Attributes

Dataset profile:
- **Dashboard input:** `Dataset & Preprocessing/project_heart_disease.csv`
- **Records:** 10,000
- **Variables:** 10 predictor attributes + 1 outcome variable (`Heart Disease Status`)
- **Missingness:** 2,798 / 100,000 predictor cells are blank (2.80%); 2,586 are in `Alcohol Consumption`. Blanks are preserved and each chart uses its own valid denominator.
- **Recorded label:** 2,000 / 10,000 rows are marked `Yes` (20.00%). This describes this file only; the label is not a verified diagnosis and the share is not population prevalence or individual risk.
- **Provenance:** The [Kaggle Heart Disease listing](https://www.kaggle.com/datasets/oktayrdeki/heart-disease) is a probable match based on shared schema and missing counts, but row-level identity is unverified. The original population, collection period, sampling frame, outcome definition, measurement units, and reuse license are not established. Kaggle documents licensing at the individual dataset level; verify the listing's terms before redistribution or external reuse ([Kaggle dataset documentation](https://www.kaggle.com/docs/datasets)).

The analytical attributes are grouped as follows:

| Category           | Attribute               | Example Image |
|--------------------|-------------------------|---------------|
| **Demographics**   | Age, Gender             | ![Gender](Image/Heart%20Gender.jpg) |
| **Lifestyle**      | Exercise Habits         | ![Exercise](Image/Exercise.jpg) |
|                    | Smoking                 | ![Smoking](Image/Smoking%20World.png) |
|                    | Alcohol Consumption     | ![Alcohol Consumption](Image/Alcohol%20Consumption.png) |
| **Health-related fields** | Cholesterol Level | ![Cholesterol Level](Image/Cholesterrol%20Level.png) |
|                    | Blood Pressure          | ![Blood Pressure](Image/Blood%20Pressure.jpg) |
|                    | BMI                     | ![BMI](Image/Body%20max%20index.png) |
|                    | Family Heart Disease    | ![Family](Image/heart_family.jpg) |
|                    | Stress Level            | ![Stress](Image/Stress.jpg) |
| **Recorded label** | Heart Disease Status    | Source Yes/No label; clinical case definition is undocumented |

---

## 5. Domain-by-Domain Analysis

Analytical note: estimates below describe the supplied file, use available records for each variable, and are unadjusted. Wilson intervals are nominal pointwise 95% intervals; difference intervals use the Newcombe hybrid-score method. The unknown sampling design and record independence limit interpretation. These results are not causal, clinical, or population estimates.

### **Domain 1 – Age vs Heart Disease**
- **Goal:** Describe the recorded outcome share across age bands.
- **Finding:** The largest observed share is **56-64: 21.24%** (`260/1,224`); the next is **32-40: 21.12%** (`275/1,302`). The selected top-versus-next difference is **0.12 percentage points** (approximate family-wise 95% CI: **-3.06 to +3.31** across the age-band comparison family). The top-versus-`80+` gap is 4.99 points, with an approximate family-wise interval of **-1.87 to +10.45**.
- **Interpretation:** This is a post-hoc ranking across age bands, not a monotonic trend or evidence that the age groups differ. All eight displayed family-wise comparisons of the selected top band include zero.
- **Action:** Treat the age pattern as a descriptive lead. A confirmatory age analysis would need a prespecified contrast and documented sampling and outcome definitions.
- **Dashboard:**  
![Domain 1](Report/figures/domain1_age_outcome_counts.png)  

---

### **Domain 2 – Gender vs Heart Disease**
- **Goal:** Describe observed outcome shares by recorded gender.
- **Finding:** Male: **19.37%** (`969/5,003`, 95% Wilson CI: **18.30-20.49%**); female: **20.69%** (`1,030/4,978`, **19.59-21.84%**). Difference (Male - Female): **-1.32 pp** (95% Newcombe CI: **-2.89 to +0.25**).
- **Interpretation:** The unadjusted difference interval includes zero; this file does not establish a gender association.
- **Action:** Report denominators and uncertainty. Do not use this result to set screening or intervention policy.
- **Dashboard:**  
![Domain 2](Report/figures/domain2_gender_outcome_share.png)  


### **Domain 3 – Smoking Status vs Heart Disease**
- **Goal:** Describe observed outcome shares by recorded smoking status.
- **Finding:** Smoking Yes: **20.09%** (`1,029/5,123`, 95% Wilson CI: **19.01-21.21%**); Smoking No: **19.89%** (`965/4,852`, **18.79-21.04%**). Difference (Yes - No): **+0.20 pp** (95% Newcombe CI: **-1.37 to +1.77**).
- **Interpretation:** The unadjusted difference is small and its interval includes zero. This descriptive comparison cannot estimate a smoking effect.
- **Action:** Keep this view as a descriptive comparison; assess confounding and measurement definitions before any inferential claim.
- **Dashboard:**  
![Domain 3](Report/figures/domain3_smoking_outcome_counts.png)  


### **Domain 4 – Exercise Habits**
- **Goal:** Describe observed outcome shares across recorded exercise categories.
- **Finding:** High: **20.02%** (`675/3,372`, 95% Wilson CI: **18.70-21.40%**); Medium: **20.38%** (`679/3,332`, **19.04-21.78%**); Low: **19.72%** (`645/3,271`, **18.39-21.12%**). Difference (Low - High): **-0.30 pp** (95% Newcombe CI: **-2.22 to +1.62**).
- **Interpretation:** The difference interval includes zero; these data do not demonstrate a protective effect.
- **Action:** Present category counts and shares without intervention claims. A stronger analysis requires validated measurements and an appropriate study design.
- **Dashboard:**  
![Domain 4](Report/figures/domain4_exercise_outcome_counts.png)  


### **Domain 5 – Average Cholesterol Level**
- **Goal:** Compare cholesterol values across the recorded outcome groups.
- **Finding:** Mean recorded cholesterol value is **225.66** in Status=Yes records (`n=1,995` valid measurements) and **225.37** in Status=No records (`n=7,975`); the descriptive mean difference is **+0.30 raw value units**.
- **Interpretation:** The mean difference is small and the distributions overlap substantially. The CSV does not document the measurement unit or the clinical meaning of the outcome label.
- **Action:** Verify the data dictionary and measurement unit before assigning clinical meaning. No threshold or treatment recommendation follows from this comparison.
- **Dashboard:**  
![Domain 5](Report/figures/domain5_cholesterol_means.png)  


### **Domain 6 – BMI vs Heart Disease Status**
- **Goal:** Analyze BMI distribution shift (not only mean difference) by disease status.
- **Finding:** BMI median is **29.49** in outcome-Yes records (`n=1,998`, IQR: **23.94-34.83**) and **28.99** in outcome-No records (`n=7,980`, IQR: **23.60-34.44**); descriptive median difference = **+0.49 BMI units**.
- **Interpretation:** The quartile ranges overlap broadly. No inferential interval or adjusted estimate is reported for this descriptive median difference.
- **Action:** Use this chart to teach distribution reading; do not treat it as a validated risk-stratification result.
- **Dashboard:**  
![Domain 6](Report/figures/domain6_bmi_distribution.png)  


### **Domain 7 – Family History vs Heart Disease**
- **Goal:** Describe observed outcome shares by recorded family-history status.
- **Finding:** Yes: **19.70%** (`980/4,975`, 95% Wilson CI: **18.62-20.83%**); No: **20.24%** (`1,013/5,004`, **19.15-21.38%**). Difference (Yes - No): **-0.55 pp** (95% Newcombe CI: **-2.11 to +1.02**).
- **Interpretation:** The unadjusted interval includes zero; this comparison does not establish a family-history association.
- **Action:** Keep the result descriptive. Do not use it to triage or monitor individuals.
- **Dashboard:**  
![Domain 7](Report/figures/domain7_family_history_outcome_share.png)  


### **Domain 8 – Cholesterol Distribution by Gender**
- **Goal:** Examine how cholesterol distribution shape varies by gender.
- **Finding:** Among records with valid cholesterol and gender, male mean/SD is **224.86 / 43.73** (`n=4,987`) and female mean/SD is **225.98 / 43.41** (`n=4,964`). Mean difference (Male - Female) = **-1.11 raw value units**; physical measurement unit is undocumented.
- **Interpretation:** The descriptive means and spreads are similar. Units are not documented in the source header, and no inferential interval is reported.
- **Action:** Verify measurement metadata before clinical interpretation; no gender-specific care recommendation is supported here.
- **Dashboard:**  
![Domain 8](Report/figures/domain8_cholesterol_distribution.png)  

### Domain Evidence Snapshot

| Domain | Descriptive contrast | Estimate | Interval | Interpretation |
|---|---|---:|---|---|
| 1. Age | Selected top band vs `80+` | +4.99 pp | Approx. family-wise 95% CI: -1.87 to +10.45 pp | Post-hoc descriptive ranking; interval includes zero |
| 2. Gender | Male - Female outcome share | -1.32 pp | Newcombe 95% CI: -2.89 to +0.25 pp | Unadjusted; interval includes zero |
| 3. Smoking | Smoking Yes - No outcome share | +0.20 pp | Newcombe 95% CI: -1.37 to +1.77 pp | Unadjusted; interval includes zero |
| 4. Exercise | Low - High outcome share | -0.30 pp | Newcombe 95% CI: -2.22 to +1.62 pp | Unadjusted; interval includes zero |
| 5. Cholesterol (Status) | Mean, Status Yes - No | +0.30 raw value units; physical unit undocumented | Not estimated | Descriptive means only |
| 6. BMI (Status) | Median, outcome Yes - No | +0.49 BMI units | Not estimated | Descriptive quantiles only |
| 7. Family History | Yes - No outcome share | -0.55 pp | Newcombe 95% CI: -2.11 to +1.02 pp | Unadjusted; interval includes zero |
| 8. Cholesterol (Gender) | Mean, Male - Female | -1.11 raw value units; physical unit undocumented | Not estimated | Descriptive means only |

Intervals are exploratory and rely on independent-binomial assumptions; nominal intervals are pointwise, except for the stated age-band family-wise comparisons. They do not address unknown sampling, confounding, repeated records, or measurement validity. No qualitative evidence-strength labels are assigned because the design and target population are undocumented.

---
## 6. Design Thinking Process
![Design Thinking](Image/Design%20Thinking%20Process.png)  

This project is **informed by** the Stanford d.school Design Thinking modes; it is not a completed or externally validated Design Thinking study. The [d.school Bootleg](https://dschool.stanford.edu/tools/design-thinking-bootleg) presents the five modes as an evolving set of tools that can be entered at different points, not as a certification checklist. The image above illustrates the framework; it does not prove that each stage was completed.

- **Empathize — assumption, not participant evidence:** Students, instructors, and analysts are intended readers inferred from the course context. No patient, consumer, clinician, or student interviews are documented, and no persona has been validated with participants.
- **Define — project scope:** Describe patterns in the supplied file and make denominators, missingness, and uncertainty inspectable. The task is not to estimate a person's heart-disease risk.
- **Ideate — not fully documented:** The repository does not contain dated sketches, a comparison of alternative concepts, or decision records from before implementation. Existing features show what was built, not proof of a complete ideation study.
- **Prototype — implemented:** The D3.js dashboard provides eight descriptive views, filters, cohort comparisons, and supporting data tables.
- **Test — technical checks are distinct from user research:** Data/statistical and browser/route QA scripts are included in the repository. Their presence does not establish usability, accessibility conformance, clinical validity, or improved comprehension. No formal participant usability study or clinical expert review is documented.

The evidence log distinguishes observed project artifacts from assumptions and future work: [`Report/design-thinking-evidence.md`](Report/design-thinking-evidence.md). The reporting and research-readiness review is in [`Report/research-readiness.md`](Report/research-readiness.md). Monash-specific evaluation planning is recorded in [`Report/monash-formative-usability-protocol-draft.md`](Report/monash-formative-usability-protocol-draft.md); it is not ethics-approved and must not be used to recruit participants. The open source-rights questions are summarized in [`Report/data-provenance-rights-review.md`](Report/data-provenance-rights-review.md).

**Health-design alignment and limits:** The [Monash Design Health Collab](https://www.monash.edu/mada/design-health-collab/about) describes human-centred work with consumers and health workers; no consumer or clinician co-design has been conducted for this project. The [Australian National Health Literacy Framework](https://www.health.gov.au/resources/publications/national-health-literacy-framework?language=en) emphasizes making health information easier to find, understand, and use. This dashboard applies that as a plain-language design aim, but it has not been evaluated or certified against the framework. The [Monash human-ethics process](https://www.monash.edu/research-ethics-and-integrity/human-ethics) must guide any future participant research; no usability study or ethics determination is claimed here.

---
## 7. Dashboard Experience Overview

The screenshots below were captured from the running local dashboard on 2 December 2026 after the source-label and unit-language updates. They show the current `Fresh Clinic` light theme at a wide desktop viewport; each image is a viewport capture, not a full-page image.

### 7.1 Integrated dashboard — current build

<figure>
  <img src="Report/figures/dashboard-overview-current.png" alt="Current Heart Disease Dashboard overview showing filters, cohort KPIs, descriptive insights, the dataset boundary note, age-group record counts, and gender-specific recorded Status=Yes shares with intervals" width="100%" />
  <figcaption><strong>Figure 1.</strong> Integrated overview with all filters set to All. The KPI and chart labels refer to recorded source values; the dataset note states that Yes/No are undocumented labels, not verified diagnoses.</figcaption>
</figure>

### 7.2 Domain 8 chart — current build

<figure>
  <img src="Report/figures/domain8-current-screenshot.png" alt="Current Domain 8 cholesterol-value distribution by recorded gender, with number of records on the y-axis and an explicit note that the physical unit is undocumented" width="100%" />
  <figcaption><strong>Figure 2.</strong> Domain 8 uses 9,951 records with valid gender and cholesterol values. The x-axis reports recorded cholesterol values without assigning a physical unit; the y-axis counts records.</figcaption>
</figure>

### 7.3 Dashboard and Website Functions (Purpose + Example)

The table below summarizes the core functions in a reviewer-friendly format: what each feature does and how it is used in practice.

| Function | What It Does | Practical Example |
|---|---|---|
| Global Filter Bar | Filters records by age group, gender, and smoking status across the overview charts. | A reader selects `Age: 56-64` and `Smoking: Yes` to inspect the corresponding record counts and recorded Status=Yes share. |
| KPI Summary Cards | Shows active-cohort record counts, the recorded Status=Yes share, and selected measurements; cholesterol is shown without an assumed unit. | After changing filters, the reader can inspect updated denominators and file-level recorded-label shares. |
| Domain 1-8 Pages | Breaks analysis into focused topics (age, gender, smoking, exercise, BMI, cholesterol, family history, distributions). | An instructor compares the age counts with the smoking-group outcome shares. |
| Heart Anatomy Companion | Opens a separate educational page with a 3D heart reference model, six-step blood-flow schematic, illustrative coronary plaque sequence, and synthetic ECG trace. | A reader explores anatomy concepts and waveform labels; the page is separate from the course outcome data and is not a clinical tool. |
| Descriptive Insight Tools | Uses fixed rules and templates for cohort queries, chart notes, and summary text; it is not a generative AI system. | A reader applies a supported text filter, then reviews the deterministic summary and its sample counts. |
| Compare A/B | Compares two selected cohorts and reports descriptive differences; interval calculations are suppressed or qualified when cohorts overlap. | A reader compares disjoint gender groups and inspects their observed outcome-share difference. |
| Story Mode | Walks users through a guided, step-by-step narrative sequence of major findings. | During a presentation, Story Mode is used to standardize flow and avoid skipping key evidence points. |
| Theme Variants (Light/Dark) | Supports readability and presentation flexibility in different viewing conditions. | Presenter uses light mode in classroom and dark mode in projector environment to maintain chart legibility. |
| Export and Reporting Workflow | Exports chart images or a PDF summary for course presentation, alongside documented QA instructions. | A student exports a chart for the project presentation and cites the denominator and interpretation limits. |

Website-level navigation and communication support:

| Website Element | Purpose | Practical Example |
|---|---|---|
| Landing + Context Sections | Introduces disease context, dataset scope, and analytical objective for first-time readers. | A reviewer quickly understands project intent before opening technical files. |
| Visual Evidence Gallery | Shows current-build viewport captures of the integrated overview and a standalone chart. | A reviewer can inspect current-build screenshots of the integrated dashboard and a standalone distribution chart. |
| Methodology and QA Sections | Documents data preparation, metric definitions, validation scripts, and CI smoke checks. | Another contributor can reproduce the descriptive data checks and interface checks. |

### 7.4 Separate heart anatomy companion

The dashboard links to [`Code D3.js/Anatomy/index.html`](Code%20D3.js/Anatomy/index.html), a separate anatomy-learning page. It uses a custom Three.js viewer and a pinned 2.5 MB GLB from [OrganUI's heart model](https://github.com/organui/heart-3d), which curates selected BodyParts3D geometry. The model is loaded from jsDelivr at a fixed source revision and is not stored in this repository. The underlying BodyParts3D data is attributed to the Database Center for Life Science (DBCLS) under CC BY 4.0; the upstream model notes that its reference is incomplete and has not received expert anatomical review. This page credits the source and describes omitted anatomy beside the viewer. The Chamber view control hides the source's combined ventricular-wall mesh to expose cavity surfaces; it is a visibility toggle, not a true anatomical cutaway, and the mesh cannot separate the two ventricular walls.

The model contains selected heart walls, ventricular cavity surfaces, major vessel segments, and coronary artery trees. It omits valves, atrial cavities, several veins, and other anatomy; some source meshes combine structures. The adjacent flow schematic is an original simplified teaching diagram, not to scale. It makes the normal route explicit: body → right atrium → right ventricle → lungs → left atrium → left ventricle → body. The color key represents relative oxygen content; it does not imply that blood is literally blue. Anatomy labels and route descriptions follow the [NHLBI heart anatomy](https://www.nhlbi.nih.gov/health/heart/anatomy) and [blood-flow guide](https://www.nhlbi.nih.gov/health/heart/blood-flow).

Two original learning visuals extend the page without using course records: a procedural Three.js artery cross-section lets readers step through an open lumen, plaque development, possible rupture, and possible clot formation; an SVG synthetic ECG trace lets readers scrub or play through P, QRS, and T labels. These are qualitative teaching illustrations, not to-scale anatomy, hemodynamic simulation, patient recordings, diagnostic aids, or risk estimates. The plaque sequence is framed as possible rather than inevitable and is informed by the [AHA educational material on plaque and clot formation](https://cpr.heart.org/en/-/media/Files/Health-Topics/Answers-by-Heart/What-Are-Heart-Disease-and-Stroke.pdf); waveform labels follow [MedlinePlus' ECG overview](https://medlineplus.gov/lab-tests/electrocardiogram/). The anatomy page remains separate from the descriptive course data and makes no clinical claims.

---
## 8. Cross-Domain Summary Insights

Across the eight views, the file supports a small set of descriptive observations:

1. **Demographic Group Summaries**
   - Recorded outcome shares vary across the displayed age bands, but the post-hoc maximum is not clearly separated from the other populated bands after accounting for the comparisons.
   - The male-female difference is small and its unadjusted interval includes zero. No age trend or gender effect is established.

2. **Lifestyle Group Summaries**
- Smoking and exercise categories have similar observed outcome shares in this file; their displayed unadjusted difference intervals include zero.
- These comparisons do not estimate causal or protective effects.

3. **Measurement Summaries**
- Mean recorded cholesterol value differs by about 0.30 raw value units between recorded Status groups; the physical unit is undocumented. BMI medians differ by about 0.49 units, with broadly overlapping quartiles.
- The file does not document measurement units in its headers, and these unadjusted summaries are not clinical thresholds.

4. **Scope of the Dashboard**
   - The dashboard presents separate descriptive views; it does not estimate joint effects, explain disease, or fit a predictive model.
   - Its appropriate use is exploratory review and hypothesis generation within this file.

In summary:  
- **Group counts show how the supplied records are distributed.**
- **Outcome shares and intervals show the scale and uncertainty of selected unadjusted comparisons.**
- **Missingness and provenance limits define what cannot be concluded.**

Together, these views demonstrate how a **multi-domain dashboard** can make exploratory summaries easier to inspect. They do not support individual care or population policy decisions.

---

## 9. Data-Driven Recommendations

The results support recommendations about analysis and communication, not clinical or public-health interventions:

### For Readers
- **Interpret the charts as file summaries**:
  - Do not read an observed outcome share as an individual's probability or as population prevalence.
  - Check the denominator and missing-data note for every comparison.

### For Analysts and Instructors
- **Strengthen the evidence base**:
  - Verify source identity, outcome definition, measurement units, sampling design, and reuse terms.
  - Prespecify contrasts, account for confounding and multiplicity where appropriate, and seek external validation before making population claims.
- **Improve the presentation**:
  - Keep counts, denominators, missingness, and uncertainty visible alongside percentages.
  - Gather documented feedback from intended users before claiming improved interpretability.

### For Future Research
- **Use suitable data and design**:
  - Build a documented, authorized dataset with a defined population, sampling frame, record unit, outcome definition, and measurement units.
  - Design an appropriate observational or experimental study before evaluating interventions or building a clinical tool.

---

These recommendations keep the claims aligned with the evidence available in this course file.

## 10. Conclusion & Recommendations
- The dataset contains **10,000 records**, with 2,000 outcomes recorded as Yes and 2,798 blank predictor cells.
- Observed group differences are mostly small; the reported unadjusted intervals include zero, and no adjusted or causal analysis was performed.
- The dashboard is an educational descriptive tool. Its provenance, sampling frame, outcome definition, and measurement units remain unresolved.
- Further real-world use requires verified and authorized data, prespecified analyses, appropriate validation, and documented user evaluation.

### Study Limitations
- The source is not verified row by row, and its original population, collection period, sampling frame, row unit, and outcome case definition are undocumented.
- The dataset may not represent any defined target population; confounding and selection cannot be assessed from the supplied documentation.
- Predictor values are missing in 2.80% of cells, concentrated in Alcohol Consumption (25.86% of records); no imputation is performed.
- Measurement units are not encoded in source headers. Dashboard summaries show cholesterol and blood-pressure values without assigning physical units.
- No causal analysis, predictive validation, or formal user study has been completed. Dashboard metrics must not guide diagnosis or care.

---
## 11. Data Analytics Pipeline

The project follows a structured pipeline that reflects a **real-world data analytics workflow**:

1. **Data Collection & Preprocessing**  
   - Use the supplied 10,000-row course CSV; its upstream provenance is not authenticated.
   - Trim surrounding whitespace while preserving all rows and blank predictor values; do not impute or silently remove records.

2. **Exploratory Data Analysis (EDA)**  
   - Summarize counts, observed outcome shares, distributions, missingness, and uncertainty across demographic, lifestyle, and clinical fields.
   - Treat observed group patterns as exploratory; no independent predictor or risk-factor ranking is performed.

3. **Interactive Dashboard (D3.js)**  
   - Built custom visualizations for **8 analytical domains**.  
   - Enabled **light/dark mode** and **filters** for user interactivity.  

4. **Statistical Summaries**
   - Report file-level counts, nominal Wilson intervals, and Newcombe difference intervals with their assumptions.
   - No adjusted association, causal effect, clinical decision, or population estimate is produced.

5. **Predictive Modeling (Future Work)**  
   - Consider modeling only after source rights, target definition, sampling design, and record unit are verified.
   - Require prespecified evaluation, external validation, calibration, and a suitable intended-use review before any real-world claim.

6. **Deployment (Future Work)**  
   - Any future deployment remains an educational visualization unless and until its data and intended use are independently validated.


## 12. Technology Stack
- **Frontend:** HTML, CSS, JavaScript (D3.js for the analytical charts)  
- **D3.js:** Version 7.9.2 pinned from the [upstream package metadata](https://github.com/d3/d3/blob/main/package.json), loaded with a Subresource Integrity hash.
- **3D anatomy companion:** Three.js 0.187.0 with OrbitControls and GLTFLoader, a pinned BodyParts3D-derived GLB served from jsDelivr, an original procedural artery cross-section, an SVG blood-flow schematic, and a synthetic SVG ECG. An internet connection is required for the Three.js modules and heart model asset.
- **Data Processing:** Python preprocessing and audit scripts; Pandas is used in the analysis notebook.
- **Visualization:** D3.js custom charts and an accessible step-by-step anatomy flow graphic.  
- **Version Control:** GitHub  

---

## 13. QA & Smoke Test

### Reproducibility

To view the dashboard locally, start a static server from the repository root:

```bash
python3 -m http.server 5500
```

Then open `http://127.0.0.1:5500/Code%20D3.js/Dashboard/dashboard.html`.
The anatomy companion is available at `http://127.0.0.1:5500/Code%20D3.js/Anatomy/index.html` or from the dashboard sidebar. Its 3D model is remotely hosted and requires an internet connection.

The dashboard reads the committed course source CSV directly. To rebuild the standardized copies used by the validation scripts and regenerate the aggregate audit, run:

```bash
python3 scripts/preprocess_heart_disease.py
python3 scripts/build_research_audit.py
```

Run the full local validation workflow from the repository root:

```bash
./scripts/run_research_checks.sh
```

It rebuilds the standardized CSV copies and aggregate audit, then runs the data, statistical, notebook, JavaScript, route, and browser checks. Install the browser dependency once if needed:

```bash
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium
```

- Manual quality checklist: `QA_CHECKLIST.md`
- Release checklist: `RELEASE_CHECKLIST.md`
- Aggregate data audit: `Report/research_audit.md` (regenerated by `scripts/build_research_audit.py`)
- Statistical validation notebook: `Report/statistical_validation_wilson_risk_diff.ipynb`
- CI workflow: `.github/workflows/smoke.yml`

---

## 14. Author
**Nguyen The Hien** – Data Analyst in training, focused on clear and responsible descriptive health-data visualization.

## 15. Future Work
The next steps are evidence and design work, not clinical prediction from the current file:

1. **Resolve provenance and data rights:** verify the upstream source, permission for reuse, record unit, target population, collection dates, sampling frame, outcome definition, data dictionary, and measurement units. Record unresolved items explicitly.
2. **Complete formative user research:** test whether course readers can find denominators, interpret the charts, and distinguish a file-level outcome share from population prevalence or individual risk. If the product is intended for health settings, involve health consumers and relevant practitioners in co-design only through the appropriate consent and institutional review process.
3. **Pre-specify any next analysis:** define the question, variables, contrasts, missing-data strategy, and statistical assumptions before examining new results. Use a reporting checklist matched to the verified study design; a checklist is not a quality certificate.
4. **Keep clinical prediction out of scope for this dataset:** a future clinical model would need a suitable authorized cohort, a defined prediction target and time horizon, prespecified evaluation, external validation, calibration and subgroup performance assessment, and review of its intended use by qualified professionals.

The current course file has undocumented provenance and outcome ascertainment, so it does not support clinical predictions, care recommendations, or population estimates.

---

## 16. References

### APA Style
1. Centers for Disease Control and Prevention. (2024). *About heart disease*. https://www.cdc.gov/heart-disease/about/index.html
2. Few, S. (2012). *Show me the numbers: Designing tables and graphs to enlighten* (2nd ed.). Analytics Press.
3. Munzner, T. (2014). *Visualization analysis and design*. CRC Press.
4. World Health Organization. (2023). *Cardiovascular diseases (CVDs)*. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)
5. Wilson, E. B. (1927). Probable inference, the law of succession, and statistical inference. *Journal of the American Statistical Association, 22*(158), 209-212. https://doi.org/10.1080/01621459.1927.10502953
6. Newcombe, R. G. (1998). Interval estimation for the difference between independent proportions: Comparison of eleven methods. *Statistics in Medicine, 17*(8), 873-890. https://doi.org/10.1002/(SICI)1097-0258(19980430)17:8%3C873::AID-SIM779%3E3.0.CO;2-I
7. National Heart Foundation of Australia. (n.d.). *What is heart disease?* https://www.heartfoundation.org.au/your-heart/what-is-heart-disease
8. Harvard Health Publishing. (2026, May 12). *Diagnosing coronary artery disease*. https://www.harvardhealth.org/heart-health/diagnosing-coronary-artery-disease
9. Monash University, Design Health Collab. (n.d.). *About the Collab*. https://www.monash.edu/mada/design-health-collab/about
10. Australian Government Department of Health, Disability and Ageing. (2026). *National Health Literacy Framework*. https://www.health.gov.au/resources/publications/national-health-literacy-framework?language=en
11. Monash University. (n.d.). *Human ethics*. https://www.monash.edu/research-ethics-and-integrity/human-ethics
12. Stanford d.school. (n.d.). *Design Thinking Bootleg*. https://dschool.stanford.edu/tools/design-thinking-bootleg
13. OrganUI. (n.d.). *Heart 3D model* [source project and model viewer]. https://github.com/organui/heart-3d. Model geometry curated from BodyParts3D, © Database Center for Life Science (DBCLS), CC BY 4.0. The source project records that the model is incomplete and pending expert anatomical review.
14. National Heart, Lung, and Blood Institute. (n.d.). *How the heart works: What the heart looks like; how blood flows through the heart*. https://www.nhlbi.nih.gov/health/heart/anatomy; https://www.nhlbi.nih.gov/health/heart/blood-flow
15. American Heart Association. (n.d.). *What are heart disease and stroke?* [Answers by Heart educational resource]. https://cpr.heart.org/en/-/media/Files/Health-Topics/Answers-by-Heart/What-Are-Heart-Disease-and-Stroke.pdf
16. National Library of Medicine. (n.d.). *Electrocardiogram*. MedlinePlus. https://medlineplus.gov/lab-tests/electrocardiogram/

### IEEE Style
[1] Centers for Disease Control and Prevention, "About heart disease," 2024. [Online]. Available: https://www.cdc.gov/heart-disease/about/index.html. [Accessed: Mar. 15, 2026].

[2] S. Few, *Show Me the Numbers: Designing Tables and Graphs to Enlighten*, 2nd ed. Burlingame, CA, USA: Analytics Press, 2012.

[3] T. Munzner, *Visualization Analysis and Design*. Boca Raton, FL, USA: CRC Press, 2014.

[4] World Health Organization, "Cardiovascular diseases (CVDs)," 2023. [Online]. Available: https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds). [Accessed: Mar. 15, 2026].

[5] E. B. Wilson, "Probable inference, the law of succession, and statistical inference," *Journal of the American Statistical Association*, vol. 22, no. 158, pp. 209-212, 1927, doi: 10.1080/01621459.1927.10502953.

[6] R. G. Newcombe, "Interval estimation for the difference between independent proportions: Comparison of eleven methods," *Statistics in Medicine*, vol. 17, no. 8, pp. 873-890, 1998, doi: 10.1002/(SICI)1097-0258(19980430)17:8%3C873::AID-SIM779%3E3.0.CO;2-I.

[7] National Heart Foundation of Australia, "What is heart disease?" [Online]. Available: https://www.heartfoundation.org.au/your-heart/what-is-heart-disease.

[8] Harvard Health Publishing, "Diagnosing coronary artery disease," May 12, 2026. [Online]. Available: https://www.harvardhealth.org/heart-health/diagnosing-coronary-artery-disease.

[9] Monash University, Design Health Collab, "About the Collab." [Online]. Available: https://www.monash.edu/mada/design-health-collab/about.

[10] Australian Government Department of Health, Disability and Ageing, "National Health Literacy Framework," 2026. [Online]. Available: https://www.health.gov.au/resources/publications/national-health-literacy-framework?language=en.

[11] Monash University, "Human ethics." [Online]. Available: https://www.monash.edu/research-ethics-and-integrity/human-ethics.

[12] Stanford d.school, "Design Thinking Bootleg." [Online]. Available: https://dschool.stanford.edu/tools/design-thinking-bootleg.

[13] OrganUI, "Heart 3D model," source project and model viewer. [Online]. Available: https://github.com/organui/heart-3d. Model geometry curated from BodyParts3D, © Database Center for Life Science (DBCLS), CC BY 4.0; incomplete, expert review pending.

[14] National Heart, Lung, and Blood Institute, "How the heart works: What the heart looks like; how blood flows through the heart." [Online]. Available: https://www.nhlbi.nih.gov/health/heart/anatomy; https://www.nhlbi.nih.gov/health/heart/blood-flow.

[15] American Heart Association, "What are heart disease and stroke?" Answers by Heart educational resource. [Online]. Available: https://cpr.heart.org/en/-/media/Files/Health-Topics/Answers-by-Heart/What-Are-Heart-Disease-and-Stroke.pdf.

[16] National Library of Medicine, "Electrocardiogram," MedlinePlus. [Online]. Available: https://medlineplus.gov/lab-tests/electrocardiogram/.
