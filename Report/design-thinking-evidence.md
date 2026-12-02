# Design Thinking Evidence Log

**Status:** Design Thinking-informed course prototype. This log separates repository evidence from design assumptions and work that has not been done. It does not claim completion of a Stanford d.school process, health-consumer co-design, usability validation, ethics approval, or clinical review.

The Stanford d.school Bootleg describes Empathize, Define, Ideate, Prototype, and Test as flexible modes and tools. This log uses those modes to organize the project record; it is not a certification rubric.

## 1. Empathize

**Evidence available**

- The course context identifies students and instructors as likely readers. The README also names analysts reviewing descriptive patterns as an intended audience.
- The dashboard makes counts, valid denominators, missingness, uncertainty, and interpretation limits available for inspection.

**Assumptions and gaps**

- Audience groups are inferred from the course project; no interview, observation, survey, or co-design session is documented.
- The stated needs are design hypotheses, not findings: readers may need help comparing groups, finding denominators, and distinguishing file summaries from clinical risk.
- No patients, health consumers, carers, clinicians, or accessibility participants are documented as having taken part.

**Current status:** Hypotheses only; user needs not validated.

## 2. Define

**Working design question**

> How can a course reader inspect descriptive patterns in this supplied file while seeing the denominator, missingness, uncertainty, and limits needed to avoid interpreting a file-level share as individual or population risk?

**Scope boundary**

- The dashboard describes the supplied file; it does not diagnose, estimate individual risk, establish population prevalence, or recommend care.
- The intended task is exploratory visual analysis and communication for education.

**Repository evidence**

- Research questions and limits: `README.md`.
- Field and data constraints: `contracts/heart_disease_data_contract.json` and `Report/research_audit.md`.
- Metric definitions, denominators, intervals, and tables: `Code D3.js/Dashboard/dashboard.js` and `Code D3.js/Dashboard/dashboard.html`.

**Current status:** Scope is documented. No participant-derived problem statement or pre-registered user-research success threshold is available.

## 3. Ideate

**Evidence available**

- The implemented product contains multi-domain charts, a shared filter bar, cohort comparisons, chart data tables, story controls, and export features.

**Assumptions and gaps**

- The repository does not contain dated sketches, a list of concepts considered before implementation, participant feedback on concepts, or a decision record explaining why one concept was selected over alternatives.
- Implemented features are prototype artifacts; they are not evidence that an ideation workshop or concept test occurred.

**Current status:** Ideation process not traceably documented.

## 4. Prototype

**Evidence available**

- Dashboard source: `Code D3.js/Dashboard/dashboard.html`, `Code D3.js/Dashboard/dashboard.js`, and `Code D3.js/Dashboard/dashboard.css`.
- Eight domain pages: `Code D3.js/Domain 1` through `Code D3.js/Domain 8`.
- Supporting views include outcome-share intervals, a chart-data table, dataset-quality notes, filters, and cohort comparisons.
- The active dashboard and standalone domain pages now name `Heart Disease Status` Yes/No as undocumented source labels, not verified diagnoses.
- Cholesterol and blood-pressure displays omit physical units because the supplied headers do not define them; the Domain 8 static report figure uses record counts.
- The smoking counterfactual simulator has been removed because an unadjusted observed group share cannot identify an intervention effect.

**Current status:** Implemented prototype. This status says nothing about clinical safety, user comprehension, or effectiveness.

## 5. Test

**Verification assets available in the repository**

- Data-contract, statistical-sanity, notebook-hygiene, route, and browser QA scripts are present under `scripts/`.
- CI workflow is present at `.github/workflows/smoke.yml`.

These are verification assets. Their presence does not prove that they were run successfully for this revision, and code checks do not substitute for testing with users or reviewing clinical claims.

**Not documented as completed**

- Task-based usability sessions with intended readers.
- Keyboard and screen-reader audit with findings and remediation record.
- Health-consumer or patient co-design.
- Independent clinical, epidemiological, or statistical expert review.
- A documented ethics review decision for any human-participant study.

**Current status:** No user-validation or clinical-validation claim.

**Monash preparation:** A draft formative-usability package is available at [`monash-formative-usability-protocol-draft.md`](monash-formative-usability-protocol-draft.md). It has not been submitted, approved, or used for recruitment. Dataset source and reuse questions are recorded separately in [`data-provenance-rights-review.md`](data-provenance-rights-review.md).

## Formative user-research plan — future work

This is a plan, not a record of completed research. Confirm course and institutional requirements before recruiting anyone.

1. **Set the purpose:** evaluate chart comprehension and interaction, not health status, disease risk, or care decisions.
2. **Choose participants for the intended use:** start with course readers for classroom usability. If the project is intended for health settings, include relevant health consumers and practitioners as co-design partners; do not treat students as proxies for patients.
3. **Agree tasks and success criteria before sessions:** ask participants to locate a valid denominator, explain an observed outcome share, find the missing-data note, and state what the chart does not establish. Add keyboard-only tasks and screen-reader checks.
4. **Use a minimal, respectful protocol:** explain the study, obtain consent where required, collect only information needed for the stated evaluation, avoid real patient records and personal health details, and store notes securely.
5. **Review governance first:** ask the course supervisor and the responsible institutional ethics/research office whether review, exemption, or another governance pathway is required. If conducted under an Australian institution, check the current NHMRC National Statement and local institutional policy. Do not claim exemption or approval without a written decision.
6. **Keep a traceable record:** record protocol/version, participant role (without unnecessary identifiers), tasks, observed issues, accessibility barriers, changes made, and unresolved items. Report the number and characteristics of participants and the limits of the evaluation.
7. **Separate evaluation types:** usability feedback can support interface decisions; it does not validate statistical methods, heart-disease definitions, clinical risk estimates, or patient outcomes.

Before collecting feedback, the project team should set explicit, task-specific acceptance thresholds. There is no universal participant count or single usability score that certifies a health dashboard.

## Framework references

- Stanford d.school. [Design Thinking Bootleg](https://dschool.stanford.edu/tools/design-thinking-bootleg). Five modes are presented as a flexible set of methods and tools.
- Monash University, Design Health Collab. [About the Collab](https://www.monash.edu/mada/design-health-collab/about). Describes co-design with consumers, healthcare workers, and people with lived experience.
- The University of Sydney. [Consumer Engagement Framework for Research](https://www.sydney.edu.au/medicine-health/our-research/research-centres/consumer-engagement-framework-for-research.html).
- NHMRC. [National Statement on Ethical Conduct in Human Research 2025](https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025). Use the version and institutional pathway applicable to the actual jurisdiction and project.
