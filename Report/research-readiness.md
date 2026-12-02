# Research Design and Health-Design Readiness

**Document status:** Project-level self-review, not an ethics determination, clinical validation, institutional endorsement, or certification. Reviewed 2026-12-02.

## Overall determination

This repository is a descriptive analysis of a course-supplied file with an interactive visualization prototype. The upstream population, record unit, sampling process, time period, outcome definition, and measurement units are not authenticated. The appropriate description is therefore **descriptive exploration of the supplied file**. The available documentation is insufficient to label the source study design or infer that rows represent unique patients.

The project uses some practices that improve transparency—field-level missingness, valid denominators, descriptive intervals, data-contract checks, and explicit interpretation limits—but it does not meet a clinical research or decision-support standard. The repository does not document external university or medical-organization review, approval, or certification.

## Frameworks: what they mean for this project

| Reference | What it provides | Project status |
|---|---|---|
| Stanford d.school Design Thinking Bootleg | A flexible collection of methods grouped into five modes; not a clinical or research certification. | The dashboard is informed by the modes. The evidence log identifies which stages are assumptions, artifacts, or future work. No completed participant study is claimed. |
| Monash Design Health Collab and Sydney Consumer Engagement Framework | Examples of health-sector human-centred design and consumer engagement/co-design. | No consumer, patient, carer, or clinician co-design is documented. Do not claim alignment as completed practice. |
| Australian National Health Literacy Framework (2026) | A national framework for making health information easier to find, understand, and use. | Plain-language scope notes and explicit source-label definitions are now used in the dashboard and README. This is a design aim, not a framework assessment or compliance claim. |
| Group of Eight (Go8) | A network/peak body for research-intensive Australian universities. | No common Go8 design-thinking or heart-dashboard certification was identified. Institution-specific research governance still matters. |
| Harvard Health Publishing | Public-facing health information, not a standard for approving student dashboards. | Its explanation of coronary risk assessment supports a boundary: this dashboard's group summaries are not an individual risk estimate or diagnosis. |
| STROBE | A reporting checklist for observational studies. It helps identify missing report information; it is not a study-quality score or certification. | Used below only as a provisional completeness map. Since the source design is undocumented, this project must not claim STROBE compliance. |
| RECORD | Reporting guidance for observational studies using routinely collected health data. | Not applied: the origin and collection purpose of this course file are unverified, so routine health-data status is unknown. |

## Data and analysis record

The current aggregate audit reports 10,000 rows, 2,000 rows marked `Heart Disease Status = Yes` (20.00%), and 2,798 blank predictor cells out of 100,000 (2.80%). Missing predictor values are preserved; no imputation or row deletion is reported. Chart-specific valid denominators are used. These are **file-level descriptions**, not population prevalence.

The audit reports nominal pointwise Wilson intervals for proportions and Newcombe hybrid-score intervals for selected differences. These are unadjusted and rely on independent-binomial assumptions. They do not address undocumented sampling, repeated observations, confounding, or the validity of the outcome label. The age-band maximum is selected after inspecting groups and is exploratory. Cholesterol's physical unit is undocumented; project displays now report the raw numeric value without assigning a unit.

## Evidence-aligned changes in the current prototype

- The dashboard and report describe `Heart Disease Status` Yes/No as undocumented source labels, not verified diagnoses.
- Cholesterol and blood-pressure values are shown without unsupported physical units.
- The smoking counterfactual simulator has been removed; observed smoker and non-smoker shares are not valid intervention estimates.
- Domain pages now repeat the file-level and measurement-definition boundary near the chart.
- The Domain 8 report figure uses “Number of Records” and states that cholesterol units are undocumented.

These changes improve claim discipline and communication. They do not establish clinical validity, institutional approval, accessibility conformance, or usability with readers.

See [`research_audit.md`](research_audit.md) for computed summaries and [`README.md`](../README.md) for the domain analyses and dashboard screenshots.

## Provisional STROBE-topic completeness map

This map is a project planning aid, not a completed official checklist. Status describes documentation in this repository, not the quality or validity of the data.

| STROBE topic | Status | Current evidence or gap |
|---|---|---|
| Title and abstract | Partial | The README abstract describes a course-file dashboard, but the title does not identify a verified observational design. |
| Background and rationale | Addressed | The project context and descriptive motivation are stated. |
| Objectives | Addressed | Research questions focus on file-level group summaries and visualization. |
| Study design | Not established | Upstream design and record unit are unknown; do not infer a cohort or cross-sectional study. |
| Setting and dates | Not documented | Collection setting and dates are unavailable. |
| Participants / record selection | Not documented | The file has 10,000 rows, but eligibility rules, recruitment, selection, and whether rows are unique people are unknown. |
| Variables | Partial | Column names are available; operational definitions, outcome ascertainment, and several measurement units are not. |
| Data sources and measurement | Partial | A Kaggle source is a probable match only; row-level identity and source documentation are unverified. |
| Bias | Partial | Selection, measurement, and confounding limitations are disclosed; their direction or magnitude cannot be assessed. |
| Study size | Partial | The supplied file contains 10,000 rows; the source study's sample-size rationale is unknown. |
| Quantitative variables | Partial | Some fields are grouped for display; definitions and rationale for original category boundaries are incomplete. |
| Statistical methods | Partial | Descriptive counts, proportions, intervals, missingness handling, and assumptions are documented. No adjusted model or validated sampling design is available. |
| Participants / data flow | Partial | Total rows and valid denominators are shown; no source-level recruitment or exclusion flow can be reconstructed. |
| Descriptive data | Addressed | File and field-level missingness and group counts are reported. |
| Outcome data | Addressed | Counts marked Yes/No are reported for the supplied file. Clinical case definition remains unknown. |
| Main results | Addressed | Estimates are paired with denominators and, for selected proportions, intervals. |
| Other analyses | Partial | Selected group and age-band comparisons are documented; analyses remain exploratory and unadjusted. |
| Key results | Addressed | Main descriptive observations and limits are summarized. |
| Limitations | Addressed | Provenance, sampling, missingness, units, confounding, and external-validity limits are stated. |
| Interpretation | Addressed | The README avoids causal, clinical, and population claims. |
| Generalisability | Addressed | Results are explicitly bounded to this file; no target population is established. |
| Funding | Not documented | Add a verified funding statement or state the actual status before a formal research submission. |

## Health-design and ethics status

- **Completed in the repository:** design hypotheses and interface artifacts are distinguished from participant evidence. A Monash-specific formative usability study package has been drafted in [`monash-formative-usability-protocol-draft.md`](monash-formative-usability-protocol-draft.md). It is explicitly not submitted, approved, or ready for recruitment; its participant materials must be reviewed and transferred to current Monash templates.
- **Not completed:** interviews, usability sessions, accessibility testing with users, health-consumer co-design, or clinical, epidemiological, and statistical expert review. No participant feedback or findings are claimed.
- **Ethics status:** no ethics approval, exemption, or institutional determination is documented. Monash states that MUHREC reviews research conducted by Monash staff/students involving human participants and includes surveys, interviews, and researcher observation in its description of human research. The project must ask its supervisor and the Monash Human Ethics Office to determine the applicable pathway in writing before recruitment, observation, or note-taking. Do not self-declare exemption. The NHMRC National Statement 2025 is effective from 23 June 2026; NHMRC's consultation on proposed changes is open from 5 November to 16 December 2026, so check the current institutional instructions at the time of review.
- **Consumer input:** the current intended audience is course readers, so the first proposed evaluation is educational usability. If intended use changes to a health setting, redesign the engagement with relevant consumers and practitioners. Monash Victorian Heart Institute's Consumer and Community Register requires CCI training and an engagement request reviewed by its advisory group; ask the supervisor whether this is an appropriate pathway. It is not automatic approval for this course project.
- **Data-use status:** source identity remains a probable match only; the Kaggle listing's specific license and written course permission for reuse/redistribution have not been verified. See [`data-provenance-rights-review.md`](data-provenance-rights-review.md). Public availability alone does not establish consent or research-use permission.

## Documentation and AI assistance

AI assistance was used to edit and organize this readiness note and the Design Thinking evidence log. It did not generate or verify the dataset, statistical results, ethics status, or clinical claims. The project author remains responsible for checking the content and following the course or institution's AI-use disclosure policy. The workflow reference below describes the agent-skill resource used; it is not evidence for any health-science claim in this project.

## Claims the project can and cannot make

**Supported wording**

> This project is a Design Thinking-informed prototype for descriptive exploration of a course-supplied heart-disease file. It reports file-level counts and selected unadjusted group summaries. Formal user research, health-consumer co-design, and clinical validation have not been completed.

**Unsupported wording**

- “Stanford-certified” or “completed the Stanford d.school process.”
- “Co-designed with patients/consumers” or “validated with clinicians.”
- “Go8 standard,” “Harvard-approved,” or “clinically validated.”
- “Prevalence,” “risk prediction,” or “diagnosis” when referring to the dashboard's recorded outcome shares.
- Any claim that a null or small unadjusted difference proves equivalence or absence of association.

## Next work, in order

1. Ask the course team to confirm the exact source/version and permission to retain and redistribute each CSV copy; resolve population, record unit, timeframe, sampling, outcome definition, and measurement units where possible. Keep unresolved states explicit.
2. Obtain written supervisor and Monash ethics-office guidance on the usability-study pathway; only then finalize approved materials and determine whether formative sessions may proceed. Do not begin recruitment or data collection based on this draft.
3. If health use becomes the intended use, involve consumers and relevant practitioners through an approved, consent-based co-design process and seek qualified clinical, epidemiological, statistical, and data-governance review.
4. If approved sessions occur, set task-specific comprehension criteria before data collection, preserve an anonymized decision log, and report participant roles, procedure, findings, and limitations. Do not treat a small participant count as proof of validation.
5. For a later observational analysis, confirm the actual design first, then complete the appropriate STROBE checklist. Use RECORD only if routinely collected health-data status is established.
6. Do not develop or deploy a patient-facing risk model from this dataset. Any future prediction work would require a suitable authorized dataset, a defined target and time horizon, prespecified evaluation, external validation, calibration and subgroup assessment, and independent review of intended use.

## References

- Group of Eight Australia. [About the Group of Eight](https://go8.edu.au/about).
- Harvard Health Publishing. [Diagnosing coronary artery disease](https://www.health.harvard.edu/heart-health/diagnosing-coronary-artery-disease).
- Monash University, Design Health Collab. [About the Collab](https://www.monash.edu/mada/design-health-collab/about).
- National Health and Medical Research Council. [National Statement on Ethical Conduct in Human Research 2025](https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025). Effective 23 June 2026.
- NHMRC. [Public consultation on proposed changes to the 2025 National Statement](https://consultations.nhmrc.gov.au/ethics-integrity/2025-national-statement-update-public-consultation/), 5 November–16 December 2026.
- Monash University. [Human Ethics — Research Ethics and Integrity](https://www.monash.edu/research-ethics-and-integrity/human-ethics).
- Monash University, Victorian Heart Institute. [Information for researchers: Consumer and Community Register](https://www.monash.edu/vic-heart-institute/community/information-for-researchers).
- Kaggle. [Getting Started on Kaggle — Datasets](https://www.kaggle.com/docs/datasets). Platform-level licensing information; the specific candidate listing's license remains unverified.
- Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). *Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents*. arXiv:2609.00065. https://doi.org/10.48550/arXiv.2609.00065. Workflow reference only; not evidence for project results.
- The University of Sydney. [Consumer Engagement Framework for Research](https://www.sydney.edu.au/medicine-health/our-research/research-centres/consumer-engagement-framework-for-research.html).
- EQUATOR Network. [STROBE checklist](https://equator-network.org/reporting-guidelines/strobe/strobe-checklist.html) and [RECORD guideline](https://equator-network.org/reporting-guidelines/record/index.html).
- Stanford d.school. [Design Thinking Bootleg](https://dschool.stanford.edu/tools/design-thinking-bootleg).
