# Design Thinking Evidence Log

This file captures evidence that the dashboard process followed Design Thinking in a traceable way.

## 1. Empathize
- Stakeholder groups:
  - Clinical learners
  - Data analysts
  - Public-health readers
- Key user needs:
  - Fast risk pattern scanning
  - Clear filter-driven cohort comparison
  - Explainable insight text with confidence cues
- Evidence links:
  - Persona-aligned user needs documented in: `README.md` (Objectives + Design Thinking sections)
  - Initial risk-scanning workflow reflected by global filter and KPI interaction in: `Code D3.js/Dashboard/dashboard.js`

## 2. Define
- Problem statement:
  - Build an interactive heart-disease analytics dashboard that supports exploratory risk analysis with transparent limitations.
- Success criteria:
  - Users can isolate cohorts in <= 3 interactions.
  - Users can export a brief/report for communication.
  - Dashboard always displays evidence confidence/disclaimer.
- Evidence links:
  - Scope and success framing documented in: `README.md` (Objectives, Future Work)
  - Data quality constraints formalized in: `contracts/heart_disease_data_contract.json`

## 3. Ideate
- Candidate concepts considered:
  - Multi-domain cards + single global filter bar
  - Story mode for guided walkthrough
  - Scenario manager for reproducible cohort states
- Why selected:
  - Balances novice usability and analyst depth.
- Evidence links:
  - Implemented ideation outcomes visible in:
    - Story mode and scenario controls: `Code D3.js/Dashboard/dashboard.js`
    - Domain-specific narrative pages: `Code D3.js/Domain 1` to `Code D3.js/Domain 8`

## 4. Prototype
- Implemented artifacts:
  - 8 domain visualizations
  - AI-style query/what-if/explain cards
  - Risk matrix and scenario compare
  - PDF exports for brief and full report
- Evidence links:
  - Main dashboard: `Code D3.js/Dashboard/dashboard.html`
  - Logic: `Code D3.js/Dashboard/dashboard.js`

## 5. Test
- Quantitative checks:
  - Smoke route checks: `scripts/smoke-test.sh`
  - CI smoke workflow: `.github/workflows/smoke.yml`
- Qualitative checks:
  - UI pass for spacing balance and card density
  - Clarity pass for confidence/disclaimer language
- Open test items:
  - Task-based usability test with >= 5 users
  - Accessibility audit (keyboard + screen reader)
  - Statistical validation review by domain expert

## Iteration Backlog
- Add confidence intervals to more charts.
- Add cohort-size warning badges near every AI output.
- Add data dictionary and semantic metric definitions.
