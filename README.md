# 🫀 Heart Disease Data Analytics Dashboard

## Table of Contents

- [1. Introduction](#1-introduction)
- [2. Heart Disease in Clinical Context](#2-heart-disease-in-clinical-context)
- [3. Clinical Interpretation Boundary](#3-clinical-interpretation-boundary)
- [4. Dataset Profile and Attributes](#4-dataset-profile-and-attributes)
- [5. Domain-by-Domain Analysis](#5-domain-by-domain-analysis)
- [6. Design Thinking Process](#6-design-thinking-process)
- [7. Dashboard Experience Overview](#7-dashboard-experience-overview)
- [8. Cross-Domain Summary Insights](#8-cross-domain-summary-insights)
- [9. Data-Driven Recommendations](#9-data-driven-recommendations)
- [10. Conclusion &amp; Recommendations](#10-conclusion-recommendations)
- [11. Data Analytics Pipeline](#11-data-analytics-pipeline)
- [12. Technology Stack](#12-technology-stack)
- [13. QA &amp; Smoke Test](#13-qa-smoke-test)
- [14. Author](#14-author)
- [15. Future Work](#15-future-work)
- [16. References](#16-references)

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
- **Deliverables:** Integrated D3.js dashboard with 8 domains, a separate anatomy companion with an interactive coronary-imaging research explainer, synchronized cardiac-cycle and 4D/5D Flow CMR concept studios, a guided case/ECG/trend learning studio, a source-linked heart-health learning guide, a live Methods & Data profile, QA scripts, and CI smoke workflow.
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

- **Demographics:** Age and Gender.
- **Lifestyle:** Exercise Habits, Smoking, and Alcohol Consumption.
- **Health-related fields:** Cholesterol Level, Blood Pressure, BMI, Family Heart Disease, and Stress Level.
- **Recorded label:** Heart Disease Status (Yes/No); its clinical case definition is undocumented.

The [Health Guide](Code%20D3.js/Health%20Guide/index.html) provides the related educational context and visual explanations. The grouped attributes above describe the fields available in this course file; they do not imply verified clinical measures.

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

Figures 1-5 and 7 are viewport captures of the local project in the `Fresh Clinic` light theme, captured on 4 December 2026. Figure 6 is an original vector overview of the learning guide layout, not a screenshot. A separate 390 × 844 px mobile viewport capture is available as [`dashboard-mobile-vertical-light.png`](Report/figures/dashboard-mobile-vertical-light.png).

### 7.1 Integrated dashboard — current build

<figure>
  <img src="Report/figures/dashboard-overview-current.png" alt="Current Heart Disease Dashboard overview showing filters, cohort KPIs, descriptive insights, the dataset boundary note, age-group record counts, and gender-specific recorded Status=Yes shares with intervals" width="100%" />
  <figcaption><strong>Figure 1.</strong> Integrated overview with all filters set to All. Coral marks recorded Status=Yes and teal marks recorded Status=No. The dataset note states that these are undocumented source labels, not verified diagnoses.</figcaption>
</figure>

### 7.2 Domain 8 chart — current build

<figure>
  <img src="Report/figures/domain8-current-screenshot.png" alt="Current Domain 8 cholesterol-value distribution by recorded gender, with number of records on the y-axis and an explicit note that the physical unit is undocumented" width="100%" />
  <figcaption><strong>Figure 2.</strong> Domain 8 uses 9,951 records with valid gender and cholesterol values. Teal and coral distinguish the recorded gender categories; the x-axis reports cholesterol values without assigning a physical unit, and the y-axis counts records.</figcaption>
</figure>

### 7.3 Dashboard and Website Functions (Purpose + Example)

The table below summarizes the core functions in a reviewer-friendly format: what each feature does and how it is used in practice.

| Function | What It Does | Practical Example |
|---|---|---|
| Global Filter Bar | Filters records by age group, gender, and smoking status across the overview charts. | A reader selects `Age: 56-64` and `Smoking: Yes` to inspect the corresponding record counts and recorded Status=Yes share. |
| Linked Chart Selection | Age, gender, and smoking marks can be selected by pointer or keyboard to update all dashboard views; selecting the same mark again clears that filter. | A reader selects a gender mark, then checks how the active cohort appears in the age, smoking, and numeric distribution charts. |
| Chart Reading Notes | Each overview chart states its visual encoding and the main interpretive limit directly below the plot. | A reader sees that stacked counts show group size, while rate plots show the within-group Yes share and pointwise interval. |
| Print / Save as PDF | Opens a landscape print layout that keeps the active cohort label and chart notes while removing interactive controls. | A presenter prints the filtered dashboard to a clean PDF without the sidebar or filter widgets. |
| KPI Summary Cards | Shows active-cohort record counts, the recorded Status=Yes share, and selected measurements; cholesterol is shown without an assumed unit. | After changing filters, the reader can inspect updated denominators and file-level recorded-label shares. |
| Domain 1-8 Pages | Breaks analysis into focused topics (age, gender, smoking, exercise, BMI, cholesterol, family history, distributions). | An instructor compares the age counts with the smoking-group outcome shares. |
| Heart Anatomy Companion | Opens a separate educational page with a 3D heart reference model, a six-step flow schematic linked to structure highlighting, an ungraded flow knowledge check, an illustrative coronary plaque sequence, a synthetic ECG trace, and a coronary-imaging methods explorer. | A reader selects LAD, LCx, or RCA and switches between anatomy, plaque, and physiology questions. The map highlights a schematic branch and explains the types of outputs a CCTA workflow may produce, without inventing a clinical measurement. |
| Connected Rhythm Care Workflow | Compares a person-started ECG recording with remote follow-up for an implanted heart device through selectable capture, transfer, review, and follow-up steps. | A learner selects a pathway and step to see who records data, how a compatible product may transfer it, and where clinical review occurs. The workflow is illustrative and has no device or patient-data integration. |
| Cardiac Cycle Studio | Opens a separate D3.js lesson with synchronized schematic pressure, ECG, ventricular-volume, synthetic S1/S2 phonocardiogram, valve-state, and pressure–volume-loop views. A phase selector, keyboard-operable scrubber, one-cycle play control, and shareable phase links use one normalized cursor. | A learner selects a phase, copies a link to that point, and follows the same time cursor across the physiology views. All traces are illustrative, synthetic where stated, and uncalibrated; no patient recording is used. |
| 4D/5D Flow CMR Concept Studio | Uses a Three.js scene with separate cardiac-cycle and respiratory-phase controls, a two-axis phase-coordinate plot, orbit controls, route/particle modes, and a research workflow with quality and validation steps. | A learner scrubs the two phase positions and sees their selected coordinate pair, while the lung marker remains an explicitly unmeasured teaching cue. |
| Heart Health Learning Guide | Brings together a sourced overview of heart-disease groups, a rotatable 3D anatomy reference, an illustrated heart-failure explainer, and the exact analytical-field groups used in this project. | A reader explores normal heart anatomy, learns the health context, then sees which fields the course dataset does and does not contain. |
| Descriptive Insight Tools | Uses fixed rules and templates for cohort queries, chart notes, and summary text; it is not a generative AI system. | A reader applies a supported text filter, then reviews the deterministic summary and its sample counts. |
| Compare A/B | Compares two selected cohorts and reports descriptive differences; interval calculations are suppressed or qualified when cohorts overlap. | A reader compares disjoint gender groups and inspects their observed outcome-share difference. |
| Story Mode | Guides readers through the active-cohort summaries with previous/next controls, pause/resume, progress, and clickable steps. | A presenter can move through the eight descriptive charts at their own pace or use timed playback. |
| Theme Variants (Light/Dark) | Supports readability and presentation flexibility in different viewing conditions. | Presenter uses light mode in classroom and dark mode in projector environment to maintain chart legibility. |
| Export and Reporting Workflow | Exports chart images or a PDF summary for course presentation, alongside documented QA instructions. | A student exports a chart for the project presentation and cites the denominator and interpretation limits. |

Website-level navigation and communication support:

| Website Element | Purpose | Practical Example |
|---|---|---|
| Learning Guide + Context Sections | Introduces heart-disease categories, heart failure, and the project’s analytical fields with direct source links and explicit dataset limits. | A reviewer can distinguish established health context from the summaries of this course file. |
| Visual Evidence Gallery | Shows current-build viewport captures of the integrated dashboard, a standalone chart, the anatomy companion, and the heart-health guide. | A reviewer can inspect the data product and its separate educational companions. |
| Methodology and QA Sections | Documents data preparation, metric definitions, validation scripts, and CI smoke checks. | Another contributor can reproduce the descriptive data checks and interface checks. |
| Methods & Data Page | Profiles the dashboard input at load time, reports field-level blanks and an exact file hash, explains processing and uncertainty methods, and states what is missing for longitudinal trend analysis. | A reviewer checks the CSV fingerprint, missingness, and why this cross-sectional file cannot support within-person wearable trends. |

### 7.4 Separate heart anatomy companion

<figure>
  <img src="Report/figures/anatomy-learning-current.png" alt="Heart anatomy learning page with compact section navigation, an interactive 3D heart model, and a structure explorer in the shared coral and teal visual theme" width="100%" />
  <figcaption><strong>Figure 3.</strong> Anatomy learning page showing the section navigation, 3D heart reference, and structure explorer. The surrounding interface shares the dashboard palette; the model uses anatomical tissue colors and remains a separate educational illustration.</figcaption>
</figure>

The dashboard links to [`Code D3.js/Anatomy/index.html`](Code%20D3.js/Anatomy/index.html), a separate anatomy-learning page. It uses a custom Three.js viewer and a pinned 2.5 MB GLB from [OrganUI's heart model](https://github.com/organui/heart-3d), which curates selected BodyParts3D geometry. The model is loaded from jsDelivr at a fixed source revision and is not stored in this repository. The underlying BodyParts3D data is attributed to the Database Center for Life Science (DBCLS) under CC BY 4.0; the upstream model notes that its reference is incomplete and has not received expert anatomical review. This page credits the source and describes omitted anatomy beside the viewer. The Chamber view control hides the source's combined ventricular-wall mesh to expose cavity surfaces; it is a visibility toggle, not a true anatomical cutaway, and the mesh cannot separate the two ventricular walls.

The model contains selected heart walls, ventricular cavity surfaces, major vessel segments, and coronary artery trees. It omits valves, atrial cavities, several veins, and other anatomy; some source meshes combine structures. The adjacent flow schematic is an original simplified teaching diagram, not to scale. It makes the normal route explicit: body → right atrium → right ventricle → lungs → left atrium → left ventricle → body. Each flow stage can request a highlight for the closest matching structure included in the 3D model; an accompanying note identifies omitted structures, and the focus control scrolls the model into view. A five-question, ungraded self-check gives an explanation after each answer and jumps back to the relevant flow stage. The check teaches normal anatomy only, is not a clinical assessment, and does not use course records. The color key represents relative oxygen content; it does not imply that blood is literally blue. Anatomy labels and route descriptions follow the [NHLBI heart anatomy](https://www.nhlbi.nih.gov/health/heart/anatomy) and [blood-flow guide](https://www.nhlbi.nih.gov/health/heart/blood-flow).

Original learning visuals extend the page without using course records: a procedural Three.js artery cross-section lets readers step through an open lumen, plaque development, possible rupture, and possible clot formation; an SVG synthetic ECG trace lets readers scrub or play through P, QRS, and T labels; and the coronary-imaging research lab links a hypothetical diameter change to the area of an idealized concentric circle. Its formula is geometric only: it does not estimate pressure, blood flow, CT-derived fractional flow reserve (CT-FFR), or a patient's condition.

The ECG lesson adds an interactive connected-care workflow comparison. It contrasts a brief, person-started personal ECG with remote follow-up for implanted heart devices, then lets learners inspect capture/monitoring, transmission, clinician review, and follow-up steps. AliveCor describes personal ECG devices and clinician-facing workflows such as KardiaPro; Medtronic describes compatible phone or home-monitor routes for transmitting implanted-device information to a clinic [29–31]. This prototype applies the explanatory flow and patient/care-team distinction only. It does not record, classify, transmit, alert on, or store ECG/device data. Product capabilities and availability are specific to device, indication, and region; the Medtronic Vietnam site provides local audience navigation and product context [32].

The workflow diagram introduces CCTA acquisition, vessel segmentation and 3D reconstruction, a validated physiology-estimation method, and validation/monitoring. The new interactive CCTA Analysis Lens separates anatomy, plaque analysis, and modeled physiology, with a branch selector for LAD, LCx, and RCA. This original teaching view is informed by the CCTA workflows and product descriptions published by [HeartFlow](https://www.heartflow.com/) and [Cleerly](https://cleerly.com/what-is-cleerly), but it does not recreate their software or algorithms. It uses a hand-drawn vessel schematic and qualitative descriptions only: no DICOM images, segmentation, plaque burden, stenosis, FFRCT, or ischemia result is generated. The linked indications pages describe intended use and professional-review limits; the FDA 510(k) summary is regulatory context, not proof that this student prototype is clinically validated [26–28].

The workflow also highlights themes emphasized in the 2026 [SCCT/SCAI expert consensus for FFR derived from CCTA](https://pubmed.ncbi.nlm.nih.gov/42236373/), the [SCCT 2026 CCTA interpretation and reporting update](https://scct.org/page/SCIDOC_InterpretationReporting), and the AHA's 2024 value-chain approach to cardiovascular-imaging AI. The adjacent digital-twin note distinguishes a patient-specific, verified and validated model from a static 3D reference; see [Building Digital Twins for Cardiovascular Health (2024)](https://pubmed.ncbi.nlm.nih.gov/39087582/). The plaque sequence is framed as possible rather than inevitable and is informed by the [AHA educational material on plaque and clot formation](https://cpr.heart.org/en/-/media/Files/Health-Topics/Answers-by-Heart/What-Are-Heart-Disease-and-Stroke.pdf); waveform labels follow [MedlinePlus' ECG overview](https://medlineplus.gov/lab-tests/electrocardiogram/).

The course CSV has no coronary CT images, vessel measurements, pressure data, patient ECG recordings, or longitudinal clinical follow-up. Therefore, the research lab is an educational methods explainer only: this project does not implement CT-FFR, a cardiovascular digital twin, clinical AI, or patient-specific anatomy. A usable clinical system would require appropriate patient data, domain-expert review, method-specific verification and validation, and evaluation in the intended clinical setting. The anatomy page remains separate from descriptive course statistics and makes no clinical claims.

### 7.7.1 Guided case, ECG signal, and trend learning studio

<figure>
  <img src="Report/figures/guided-learning-studio-current.png" alt="Current viewport of the Guided Learning Studio showing synchronized illustrative ECG and pressure-volume traces beside the cardiac-phase teaching guide" width="100%" />
  <figcaption><strong>Figure 7.</strong> Guided Learning Studio viewport. The ECG and physiology traces are code-generated teaching illustrations; they are not patient recordings or calibrated clinical measurements.</figcaption>
</figure>

The new [Guided Learning Studio](Code%20D3.js/Anatomy/case-studio.html) joins three educational views in one page. Its first view links an idealized cardiac-cycle cursor to schematic ECG and left-heart pressure/volume traces, valve states, and a complete body-to-heart-to-lungs circulation map. All synchronized traces are generated for teaching and are not recordings or calibrated measurements. The ECG Signal Lab starts with a labeled synthetic trace and can read a user-selected CSV locally in the browser; users can inspect a signal column, set the sampling rate when the file has no time column, and move through a short visible window. The page points to the [official PhysioBank ATM](https://physionet.org/cgi-bin/atm/ATM) for exporting a short sample from the [MIT-BIH Arrhythmia Database](https://physionet.org/content/mitdb/1.0.0/), which is distributed under the [ODC Attribution License v1.0](https://physionet.org/content/mitdb/view-license/1.0.0/). The source citation and DOI (10.13026/C2F305) are shown beside the import instructions; the repository does not bundle a MIT-BIH recording.

The separate 30-day trend sandbox generates deterministic, artificial daily values for resting heart rate, heart-rate variability, sleep duration, or step count, with explicit missing days and first-week versus last-week summaries. It is not a wearable integration or the longitudinal extension of the course CSV. A downloadable session note identifies generated content, user-imported content, course-file limits, and educational scope. Dashboard chart PNG/PDF exports now include the active cohort size, filters, export time, and data-interpretation limits; the full PDF report and cohort brief state the source and key unknowns. References to [HeartFlow](https://www.heartflow.com/heartflow-one/), [Cleerly](https://cleerly.com/), [AliveCor](https://alivecor.com/data-integration), [Eko](https://www.ekohealth.com/pages/software), [Oura](https://ouraring.com/heart-health), and [Medtronic](https://www.medtronic.com/en-us/l/patients/treatments-therapies/remote-monitoring/mycarelink-heart.html) inform workflow and interface concepts only; none of their devices, algorithms, or clinical services are connected to this student project.

<figure>
  <img src="Report/figures/anatomy-flow-check-current.png" alt="Interactive schematic of blood returning from the body through the right atrium, right ventricle, lungs, left atrium, and left ventricle, with a selected stage, oxygen-content key, and a control to highlight the closest included 3D structure" width="100%" />
  <figcaption><strong>Figure 4.</strong> Blood-flow teaching view with the return-from-body stage active. The diagram is schematic and not to scale; the color key represents relative oxygen content, and the adjacent note identifies anatomy omitted from the 3D reference model.</figcaption>
</figure>

### 7.5 Cardiac Cycle Studio

The anatomy page links to a dedicated [Cardiac Cycle Studio](Code%20D3.js/Anatomy/cardiac-cycle.html). It synchronizes a conceptual ECG, relative left atrial/ventricular/aortic pressure traces, left-ventricular volume, valve-state notes, an S1/S2 phonocardiogram-shaped signal, and a pressure–volume loop. Users can select a phase, move the normalized time cursor with the slider or arrow keys, play one full cycle from the current point, and copy a link that restores the selected phase and position. S1 and S2 timing is placed conceptually near atrioventricular and semilunar valve closure, respectively [21, 33]. The waveform itself is generated solely for visual teaching: it is not audio, not a patient signal, and has no calibrated amplitude or clinical interpretation.

### 7.6 4D/5D Flow CMR concept studio

The anatomy page links to a [4D/5D Flow CMR concept studio](Code%20D3.js/Anatomy/flow-4d.html). 4D Flow CMR resolves three-dimensional flow over the cardiac cycle; respiratory-resolved 5D Flow adds respiratory phase. The studio pairs independent cardiac and breathing scrubbers with a two-axis phase-coordinate plot, so learners can see the current phase pair. A lung marker changes size slightly across the breathing cycle to make the extra dimension visible. The marker's up-to-7% visual size change is invented for teaching and is not calibrated to a lung volume or breathing measurement.

The research framing follows the 4D Flow CMR consensus recommendations for acquisition quality, preprocessing, and validation [22], and a 2024 in-vivo study of respiratory-resolved 5D Flow CMR compared with real-time 2D phase-contrast MRI in a defined sample of healthy volunteers and patients with congenital heart disease [23]. The study motivates the concept only: it does not validate this page or establish performance in other populations. The studio contains no MRI, patient anatomy, measured velocity, or clinical hemodynamic calculations. Its circulation geometry, routes, timing, colors, and particle motion are authored schematics, separate from the dashboard dataset.

### 7.7 Heart-health learning guide

<figure>
  <img src="Report/figures/health-guide-current-screenshot.png" alt="Current heart-health learning guide viewport showing its hero, Types of Heart Disease introduction, rotatable 3D anatomy reference, and interactive 2D condition concept map" width="100%" />
  <figcaption><strong>Figure 5.</strong> Current Health Guide viewport showing the shared coral and teal interface, a cited anatomy reference, and a 2D map of condition groups. This is a learning overview, not a complete clinical taxonomy.</figcaption>
</figure>

<figure>
  <img src="Report/figures/health-guide-overview.svg" alt="Original vector overview showing the heart health guide hero, six-part Types of Heart Disease concept map, heart failure pump illustration, and project attribute summary" width="100%" />
  <figcaption><strong>Figure 6.</strong> Original vector overview of the learning guide layout—not a screenshot. The implemented page uses interactive, source-linked vector illustrations and links each medical overview to an established source.</figcaption>
</figure>

The guide is available at [`Code D3.js/Health Guide/index.html`](Code%20D3.js/Health%20Guide/index.html), linked from the dashboard sidebar, Story Mode, and anatomy companion. It has three sections matching this project’s README: **Types of Heart Disease**, **Spotlight on Heart Failure**, and **The analytical attributes are grouped as follows**. The condition map treats disease groups as overlapping teaching categories. The page also embeds the same selected BodyParts3D/OrganUI reference model as the anatomy companion, with camera controls, visible attribution, and its omissions stated beside the viewer; the model illustrates anatomy and does not show disease. The pump/fill SVG is a schematic, not a physiological simulation. The EF graphic is explicitly dated to the 2022 AHA/ACC/HFSA framework; a source-linked note points to the 2026 AHA/ACC/ESC/WHF consensus without blending definitions across editions. The consensus source emphasizes comprehensive clinical assessment and EF trajectory; EF alone does not diagnose heart failure. The 2026 ESC guideline was reviewed, but its page requires formal licensing for guideline content used in software, so the application does not reproduce or link that content pending rights clearance [24].

The attribute cards reproduce the README’s four groups: demographics (Age, Gender), lifestyle (Exercise Habits, Smoking, Alcohol Consumption), health-related fields (Cholesterol Level, Blood Pressure, BMI, Family Heart Disease, Stress Level), and the recorded `Heart Disease Status` label. Original 2D icons visualize those four categories. The course file contains no documented heart-failure diagnosis, ejection fraction, symptoms, or treatment field. A record marked `Yes` therefore cannot be interpreted as a heart-failure case. The guide surfaces the Australian Heart Foundation’s broad heart-disease context and Harvard Health’s clinical-interpretation boundary from the earlier README sections. It does not reproduce the eight domain findings, which remain in the dashboard and research analysis. The guide is educational and source-linked, not for diagnosis or treatment.

### 7.8 Methods and data profile

The [`Methods & Data` page](Code%20D3.js/Methods/index.html) links from the dashboard, anatomy companion, and learning guide. It reads the same course CSV as the dashboard and calculates the row count, field count, recorded outcome share, predictor-cell missingness, per-field blanks, duplicate row signatures after trimming surrounding whitespace, and a SHA-256 fingerprint in the browser. The page documents preprocessing, chart-specific denominators, Wilson and Newcombe interval assumptions, unresolved provenance and unit questions, and a longitudinal-readiness checklist. Oura's personal-baseline trend presentation and Eko's recording/encounter workflow are cited as product-design references only [34–35]. The course file has no verified dates, participant continuity, or wearable/device recordings, so the project neither reproduces those services nor calculates a health score or time trend.

### 7.9 Chart reading and presentation output

The dashboard now places a short encoding note under each plot so readers can distinguish counts from within-group shares, understand Wilson intervals and boxplot marks, and see when a measurement unit or plotted range is undocumented. The chart panel can expand to use more of its available width. **Print / save as PDF** produces an A4 landscape overview with the active cohort and generation time, chart notes, and the data boundary; interactive controls and the sidebar are omitted from print output.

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
- **D3.js:** Version 7.9.2 pinned from the [upstream package metadata](https://github.com/d3/d3/blob/main/package.json), loaded with a Subresource Integrity hash. Upstream version checked 2026-12-04.
- **3D anatomy and flow companions:** Three.js 0.187.0 (r187, checked against the [upstream release list](https://github.com/mrdoob/three.js/releases)) with OrbitControls and GLTFLoader, a pinned BodyParts3D-derived GLB, an original procedural artery cross-section, an SVG blood-flow schematic, a synthetic SVG ECG, and a separate 4D/5D Flow CMR concept scene. An internet connection is required for Three.js modules and the heart model asset; the flow page keeps a static SVG route fallback. Versions are pinned rather than automatically following unreleased builds.
- **Data Processing:** Python preprocessing and audit scripts; Pandas is used in the analysis notebook.
- **Visualization:** D3.js custom charts and an accessible step-by-step anatomy flow graphic.  
- **Version Control:** GitHub  

### Repository map

```text
Code D3.js/
├── Dashboard/       Integrated eight-domain dashboard
│   └── modules/     Preferences, statistical helpers, and chart renderers
├── Domain 1/ … Domain 8/  Standalone coursework visualizations
├── Anatomy/         Anatomy, guided case/ECG, cardiac-cycle, and flow-learning pages
├── Health Guide/    Source-linked heart-health learning page
├── Methods/         Data profile and analysis-method notes
└── shared/          Shared chart utilities and theme tokens
Dataset & Preprocessing/  Supplied CSV and generated standardized copies
contracts/                Machine-readable data contract and quality profile
scripts/                  Preprocessing, audit, validation, and browser QA
Report/                   Course report, research notes, and figures
Image/                    README and course-project visual assets
```

The `Domain 1–8` pages are retained as standalone course deliverables; the dashboard is the integrated entry point. `scripts/preprocess_heart_disease.py` regenerates the two standardized CSV copies from the supplied source file.

The integrated dashboard keeps its browser-only architecture and loads shared scripts in dependency order: chart utilities, saved display preferences, statistical helpers, chart renderers, then the dashboard controller. Files in `Dashboard/modules/` expose a small `window.HeartDashboard` namespace; no bundler or package install is needed to open the coursework pages.


---

## 13. QA & Smoke Test

### Reproducibility

To view the dashboard locally, start a static server from the repository root:

```bash
python3 -m http.server 5500
```

Then open `http://127.0.0.1:5500/Code%20D3.js/Dashboard/dashboard.html`.
The anatomy companion is available at `http://127.0.0.1:5500/Code%20D3.js/Anatomy/index.html` or from the dashboard sidebar. Its 3D model is remotely hosted and requires an internet connection.
The guided case, ECG signal lab, and 30-day trend sandbox are available at `http://127.0.0.1:5500/Code%20D3.js/Anatomy/case-studio.html` or from the dashboard and anatomy pages. The synchronized case and trend values are generated locally. Imported ECG CSV data is read in the browser; obtaining a source waveform from PhysioBank requires the internet and the cited database license applies to redistributed extracts.
The synchronized cardiac-cycle lesson is available at `http://127.0.0.1:5500/Code%20D3.js/Anatomy/cardiac-cycle.html` or from the anatomy page. It uses D3.js 7.9.2 from jsDelivr; the charts are generated locally from illustrative code-defined values.
The 4D/5D Flow CMR concept lesson is available at `http://127.0.0.1:5500/Code%20D3.js/Anatomy/flow-4d.html` from the anatomy page. It loads Three.js modules from jsDelivr and includes a static SVG fallback for the circulation map.
The heart-health learning guide is available at `http://127.0.0.1:5500/Code%20D3.js/Health%20Guide/index.html` or from the dashboard sidebar and Story Mode. Its Three.js libraries, selected 3D reference model, and source links require an internet connection; the 2D concept art and fallback illustration are local SVG.

The dashboard reads the committed course source CSV directly. To rebuild the standardized copies used by the validation scripts and regenerate the aggregate audit, run:

```bash
python3 scripts/preprocess_heart_disease.py
python3 scripts/build_research_audit.py
```

Run the full local validation workflow from the repository root:

```bash
./scripts/run_research_checks.sh
```

It rebuilds the standardized CSV copies and aggregate audit, then runs the data, statistical, notebook, JavaScript, route, and browser checks across the dashboard, eight domain pages, anatomy and flow lessons, heart-health guide, and Methods page. Install the browser dependency once if needed:

```bash
python3 -m pip install -r requirements-dev.txt
python3 -m playwright install chromium
```

- Manual quality checklist: `QA_CHECKLIST.md`
- Release checklist: `RELEASE_CHECKLIST.md`
- Aggregate data audit: `Report/research_audit.md` (regenerated by `scripts/build_research_audit.py`)
- Statistical validation notebook: `Report/statistical_validation_wilson_newcombe_observed_shares.ipynb`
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
17. Hanneman, K., Playford, D., Dey, D., et al. (2024). Value creation through artificial intelligence and cardiovascular imaging: A scientific statement from the American Heart Association. *Circulation, 149*, e296–e311. https://doi.org/10.1161/CIR.0000000000001202
18. Weir-McCall, J. R., Koweek, L., Suchá, D., et al. (2026). Fractional flow reserve in coronary computed tomography angiography: An expert consensus document of the SCCT and SCAI, endorsed by the ACC. *Journal of Cardiovascular Computed Tomography, 20*(4), 316–332. https://doi.org/10.1016/j.jcct.2026.05.006
19. Sel, K., Osman, D., Zare, F., et al. (2024). Building digital twins for cardiovascular health: From principles to clinical impact. *Journal of the American Heart Association, 13*(19), e031981. https://doi.org/10.1161/JAHA.123.031981
20. Society of Cardiovascular Computed Tomography. (2026). *Interpretation and reporting of coronary computed tomographic angiography (CCTA) (2026 update): An expert consensus document*. https://scct.org/page/SCIDOC_InterpretationReporting
21. Silverthorn, D. U. (2022). Constructing the Wiggers diagram using core concepts: A classroom activity. *Advances in Physiology Education, 46*(4), 714–723. https://doi.org/10.1152/advan.00046.2022
22. Bissell, M. M., Raimondi, F., Ait Ali, L., Allen, B. D., Barker, A. J., et al. (2023). 4D Flow cardiovascular magnetic resonance consensus statement: 2023 update. *Journal of Cardiovascular Magnetic Resonance, 25*, Article 40. https://doi.org/10.1186/s12968-023-00942-z
23. Weiss, E. K., Baraboo, J., Rigsby, C. K., Robinson, J. D., Ma, L., Falcão, M. B. L., Roy, C. W., Stuber, M., & Markl, M. (2024). Respiratory-resolved five-dimensional flow cardiovascular magnetic resonance: In-vivo validation and respiratory-dependent flow changes in healthy volunteers and patients with congenital heart disease. *Journal of Cardiovascular Magnetic Resonance, 26*(2), 101077. https://doi.org/10.1016/j.jocmr.2024.101077
24. Køber, L., Adamo, M., Ruwald, A.-C., Tomasoni, D., Anderson, L. J., Andersson, C., et al. (2026). 2026 ESC Guidelines for the management of heart failure. *European Heart Journal, 47*(38), 5346–5457. https://doi.org/10.1093/eurheartj/ehag100
25. Walsh, M. N., Kober, L., Sliwa, K., Adamo, M., Agarwal, A., Banerjee, A., et al. (2026). AHA/ACC/ESC/WHF Expert Consensus Document: Second Universal Definition of Heart Failure (2026). *European Heart Journal, 47*(32), 4357–4374. https://doi.org/10.1093/eurheartj/ehag500
26. HeartFlow, Inc. (2026). *HeartFlow product overview*. https://www.heartflow.com/
27. Cleerly, Inc. (2026). *What is Cleerly?* https://cleerly.com/what-is-cleerly
28. U.S. Food and Drug Administration. (2026). *510(k) summary: Cleerly LABS, software version 3.0 (K260588)*. https://www.accessdata.fda.gov/cdrh_docs/pdf26/K260588.pdf
29. AliveCor, Inc. (n.d.). *KardiaMobile 6L*. https://alivecor.com/products/kardiamobile6l
30. AliveCor, Inc. (n.d.). *KardiaPro*. https://alivecor.com/kardiapro
31. Medtronic. (n.d.). *Remote monitoring for implanted heart devices*. https://www.medtronic.com/en-us/l/patients/treatments-therapies/remote-monitoring.html
32. Medtronic Vietnam. (n.d.). *Trang chủ*. https://www.medtronic.com/vn-vi/index.html
33. Dornbush, S., & Turnquest, A. E. (2023). *Physiology, heart sounds*. StatPearls Publishing. National Center for Biotechnology Information Bookshelf. https://www.ncbi.nlm.nih.gov/sites/books/NBK541010/
34. Oura. (n.d.). *Heart Health Hub*. Oura Support. https://support.ouraring.com/hc/en-us/articles/52628245043859-Heart-Health-Hub
35. Eko Health. (n.d.). *Overview of the Eko App*. Eko Support. https://support.ekohealth.com/hc/en-us/articles/10303967065883-Overview-of-the-Eko-App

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
[17] K. Hanneman et al., "Value creation through artificial intelligence and cardiovascular imaging: A scientific statement from the American Heart Association," *Circulation*, vol. 149, pp. e296-e311, 2024, doi: 10.1161/CIR.0000000000001202.
[18] J. R. Weir-McCall et al., "Fractional flow reserve in coronary computed tomography angiography: An expert consensus document of the SCCT and SCAI, endorsed by the ACC," *Journal of Cardiovascular Computed Tomography*, vol. 20, no. 4, pp. 316-332, 2026, doi: 10.1016/j.jcct.2026.05.006.
[19] K. Sel et al., "Building digital twins for cardiovascular health: From principles to clinical impact," *Journal of the American Heart Association*, vol. 13, no. 19, e031981, 2024, doi: 10.1161/JAHA.123.031981.
[20] Society of Cardiovascular Computed Tomography, "Interpretation and reporting of coronary computed tomographic angiography (CCTA) (2026 update): An expert consensus document," 2026. [Online]. Available: https://scct.org/page/SCIDOC_InterpretationReporting.
[21] D. U. Silverthorn, "Constructing the Wiggers diagram using core concepts: a classroom activity," *Advances in Physiology Education*, vol. 46, no. 4, pp. 714–723, 2022, doi: 10.1152/advan.00046.2022.
[22] M. M. Bissell et al., "4D Flow cardiovascular magnetic resonance consensus statement: 2023 update," *Journal of Cardiovascular Magnetic Resonance*, vol. 25, art. no. 40, 2023, doi: 10.1186/s12968-023-00942-z.
[23] E. K. Weiss et al., "Respiratory-resolved five-dimensional flow cardiovascular magnetic resonance: In-vivo validation and respiratory-dependent flow changes in healthy volunteers and patients with congenital heart disease," *Journal of Cardiovascular Magnetic Resonance*, vol. 26, no. 2, art. no. 101077, 2024, doi: 10.1016/j.jocmr.2024.101077.

[24] L. Køber et al., "2026 ESC Guidelines for the management of heart failure," *European Heart Journal*, vol. 47, no. 38, pp. 5346–5457, 2026, doi: 10.1093/eurheartj/ehag100.

[25] M. N. Walsh et al., "AHA/ACC/ESC/WHF Expert Consensus Document: Second Universal Definition of Heart Failure (2026)," *European Heart Journal*, vol. 47, no. 32, pp. 4357–4374, 2026, doi: 10.1093/eurheartj/ehag500.

[26] HeartFlow, Inc., "HeartFlow product overview," 2026. [Online]. Available: https://www.heartflow.com/.

[27] Cleerly, Inc., "What is Cleerly?" 2026. [Online]. Available: https://cleerly.com/what-is-cleerly.

[28] U.S. Food and Drug Administration, "510(k) summary: Cleerly LABS, software version 3.0 (K260588)," 2026. [Online]. Available: https://www.accessdata.fda.gov/cdrh_docs/pdf26/K260588.pdf.

[29] AliveCor, Inc., "KardiaMobile 6L." [Online]. Available: https://alivecor.com/products/kardiamobile6l.

[30] AliveCor, Inc., "KardiaPro." [Online]. Available: https://alivecor.com/kardiapro.

[31] Medtronic, "Remote monitoring for implanted heart devices." [Online]. Available: https://www.medtronic.com/en-us/l/patients/treatments-therapies/remote-monitoring.html.

[32] Medtronic Vietnam, "Trang chủ." [Online]. Available: https://www.medtronic.com/vn-vi/index.html.

[33] S. Dornbush and A. E. Turnquest, "Physiology, heart sounds," *StatPearls*. Treasure Island, FL, USA: StatPearls Publishing, updated Jul. 17, 2023. [Online]. Available: https://www.ncbi.nlm.nih.gov/sites/books/NBK541010/.

[34] Oura, "Heart Health Hub," Oura Support. [Online]. Available: https://support.ouraring.com/hc/en-us/articles/52628245043859-Heart-Health-Hub.

[35] Eko Health, "Overview of the Eko App," Eko Support. [Online]. Available: https://support.ekohealth.com/hc/en-us/articles/10303967065883-Overview-of-the-Eko-App.
