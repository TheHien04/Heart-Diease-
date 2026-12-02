# Research audit: heart disease course dataset

This deterministic audit summarizes the supplied file. It does not authenticate the upstream source, establish a target population, or validate the recorded outcome as a clinical diagnosis.

## File and cohort

- Rows: **10,000**; columns: **11**.
- Recorded outcome = Yes: **2,000/10,000 (20.00%)**; No: **8,000/10,000 (80.00%)**.
- Predictor cells blank: **2,798/100,000 (2.80%)**.
- Exact repeated rows after whitespace trimming: **0 flagged**. Rows are preserved because the file has no documented record identifier or duplicate-resolution rule.
- SHA-256 of audited CSV: `269d1575b8850548fde85b01b4e30b44cde76558630df219f52b4abe35c1e8ae`.
- Cleaning: surrounding whitespace is trimmed; missing values remain blank; no imputation, row deletion, or category recoding is performed.

## Missingness by field

| Field | Missing n | Missing % | Valid n |
|---|---:|---:|---:|
| Age | 29 | 0.29% | 9,971 |
| Gender | 19 | 0.19% | 9,981 |
| Blood Pressure | 19 | 0.19% | 9,981 |
| Cholesterol Level | 30 | 0.30% | 9,970 |
| Exercise Habits | 25 | 0.25% | 9,975 |
| Smoking | 25 | 0.25% | 9,975 |
| Family Heart Disease | 21 | 0.21% | 9,979 |
| BMI | 22 | 0.22% | 9,978 |
| Alcohol Consumption | 2,586 | 25.86% | 7,414 |
| Stress Level | 22 | 0.22% | 9,978 |
| Heart Disease Status | 0 | 0.00% | 10,000 |

## Observed outcome shares by group

Each share is Yes / valid records in that group. Intervals are nominal pointwise 95% Wilson intervals under independent Bernoulli sampling; they are exploratory and do not account for unknown sampling, repeated records, selection, or multiplicity.

| Grouping | Category | Yes n | Valid n | Yes share | 95% Wilson interval |
|---|---|---:|---:|---:|---:|
| Gender | Male | 969 | 5,003 | 19.37% | 18.30% to 20.49% |
| Gender | Female | 1,030 | 4,978 | 20.69% | 19.59% to 21.84% |
| Gender difference (Male − Female) | Observed difference | — | 5,003 vs 4,978 | -1.32 pp | -2.89 to +0.25 pp (Newcombe hybrid score) |
| Smoking | Yes | 1,029 | 5,123 | 20.09% | 19.01% to 21.21% |
| Smoking | No | 965 | 4,852 | 19.89% | 18.79% to 21.04% |
| Smoking difference (Yes − No) | Observed difference | — | 5,123 vs 4,852 | +0.20 pp | -1.37 to +1.77 pp (Newcombe hybrid score) |
| Exercise Habits | High | 675 | 3,372 | 20.02% | 18.70% to 21.40% |
| Exercise Habits | Medium | 679 | 3,332 | 20.38% | 19.04% to 21.78% |
| Exercise Habits | Low | 645 | 3,271 | 19.72% | 18.39% to 21.12% |
| Family Heart Disease | Yes | 980 | 4,975 | 19.70% | 18.62% to 20.83% |
| Family Heart Disease | No | 1,013 | 5,004 | 20.24% | 19.15% to 21.38% |
| Family Heart Disease difference (Yes − No) | Observed difference | — | 4,975 vs 5,004 | -0.55 pp | -2.11 to +1.02 pp (Newcombe hybrid score) |
| Alcohol Consumption | Low | 508 | 2,488 | 20.42% | 18.88% to 22.05% |
| Alcohol Consumption | Medium | 486 | 2,500 | 19.44% | 17.94% to 21.04% |
| Alcohol Consumption | High | 509 | 2,426 | 20.98% | 19.41% to 22.65% |
| Stress Level | Low | 622 | 3,320 | 18.73% | 17.44% to 20.10% |
| Stress Level | Medium | 726 | 3,387 | 21.43% | 20.09% to 22.85% |
| Stress Level | High | 649 | 3,271 | 19.84% | 18.51% to 21.24% |
| Age band | <16 | 0 | 0 | — | — |
| Age band | 16-24 | 179 | 922 | 19.41% | 16.99% to 22.09% |
| Age band | 24-32 | 249 | 1,215 | 20.49% | 18.32% to 22.85% |
| Age band | 32-40 | 275 | 1,302 | 21.12% | 18.99% to 23.42% |
| Age band | 40-48 | 272 | 1,294 | 21.02% | 18.89% to 23.32% |
| Age band | 48-56 | 225 | 1,240 | 18.15% | 16.10% to 20.39% |
| Age band | 56-64 | 260 | 1,224 | 21.24% | 19.04% to 23.62% |
| Age band | 64-72 | 254 | 1,288 | 19.72% | 17.64% to 21.98% |
| Age band | 72-80 | 256 | 1,326 | 19.31% | 17.27% to 21.52% |
| Age band | 80+ | 26 | 160 | 16.25% | 11.34% to 22.75% |

The highest observed age-band share is **56-64: 21.24% (260/1,224)**. The top share is 0.12 pp above the next band (32-40: 21.12%).
This is a descriptive ranking selected after inspecting 10 age bands (9 populated); it is not a pre-specified confirmatory result.

### Selected top band: simultaneous pairwise checks
Approximate 95% family-wise confidence intervals use Newcombe hybrid-score intervals with a Bonferroni critical value across all 36 pairwise contrasts among the 9 populated bands. The displayed contrasts compare the selected top band with every other band; 8 of 8 displayed intervals include zero.

| Comparison (observed top − other) | Difference (pp) | Approximate simultaneous 95% CI (pp) |
|---|---:|---:|
| 56-64 − 32-40 | +0.12 | -3.06 to +3.31 |
| 56-64 − 40-48 | +0.22 | -2.96 to +3.42 |
| 56-64 − 24-32 | +0.75 | -2.48 to +3.97 |
| 56-64 − 64-72 | +1.52 | -1.63 to +4.68 |
| 56-64 − 16-24 | +1.83 | -1.64 to +5.22 |
| 56-64 − 72-80 | +1.94 | -1.18 to +5.07 |
| 56-64 − 48-56 | +3.10 | -0.04 to +6.23 |
| 56-64 − 80+ | +4.99 | -1.87 to +10.45 |

These intervals address data-dependent selection within this set under independent-binomial assumptions, but their coverage is approximate. Unknown sampling, record independence, and target-population definitions prevent population-level interpretation.

## Numeric summaries by recorded outcome

Summaries use available measurements. Standard deviation is the sample SD; quartiles use linear interpolation at (n−1)p. No mean-difference tests or population intervals are reported because the sampling design and observational unit are undocumented.

| Field | Recorded outcome | Valid n | Mean | SD | Q1 | Median | Q3 | Min | Max |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Age | Yes | 1,996 | 48.96 | 18.09 | 33.00 | 49.00 | 65.00 | 18.00 | 80.00 |
| Age | No | 7,975 | 49.38 | 18.22 | 34.00 | 49.00 | 65.00 | 18.00 | 80.00 |
| Blood Pressure | Yes | 1,996 | 149.27 | 17.48 | 134.00 | 149.00 | 165.00 | 120.00 | 180.00 |
| Blood Pressure | No | 7,985 | 149.88 | 17.60 | 135.00 | 150.00 | 165.00 | 120.00 | 180.00 |
| Cholesterol Level | Yes | 1,995 | 225.66 | 43.22 | 188.00 | 226.00 | 263.00 | 150.00 | 300.00 |
| Cholesterol Level | No | 7,975 | 225.37 | 43.67 | 187.00 | 226.00 | 263.00 | 150.00 | 300.00 |
| BMI | Yes | 1,998 | 29.33 | 6.28 | 23.94 | 29.49 | 34.82 | 18.01 | 39.99 |
| BMI | No | 7,980 | 29.02 | 6.31 | 23.60 | 28.99 | 34.44 | 18.00 | 40.00 |

## Missingness by outcome group

A difference in missingness is a diagnostic only; it does not identify the missing-data mechanism.

| Field | Yes missing / n | No missing / n |
|---|---:|---:|
| Age | 4 / 2,000 (0.20%) | 25 / 8,000 (0.31%) |
| Gender | 1 / 2,000 (0.05%) | 18 / 8,000 (0.22%) |
| Blood Pressure | 4 / 2,000 (0.20%) | 15 / 8,000 (0.19%) |
| Cholesterol Level | 5 / 2,000 (0.25%) | 25 / 8,000 (0.31%) |
| Exercise Habits | 1 / 2,000 (0.05%) | 24 / 8,000 (0.30%) |
| Smoking | 6 / 2,000 (0.30%) | 19 / 8,000 (0.24%) |
| Family Heart Disease | 7 / 2,000 (0.35%) | 14 / 8,000 (0.18%) |
| BMI | 2 / 2,000 (0.10%) | 20 / 8,000 (0.25%) |
| Alcohol Consumption | 497 / 2,000 (24.85%) | 2,089 / 8,000 (26.11%) |
| Stress Level | 3 / 2,000 (0.15%) | 19 / 8,000 (0.24%) |

## Interpretation boundary

- The source match is probable from schema and missing-count concordance, not row-by-row verified. The upstream population, collection period, sampling frame, row-level observational unit, heart-disease case definition, measurement units, and reuse license remain undocumented in the supplied course file.
- Cholesterol and Blood Pressure units are not encoded in the course CSV header. Dashboard and report values are shown as recorded numeric values without assigning physical units; verify the upstream data dictionary before clinical interpretation or external reuse.
- Outcome shares describe this file. They are not population prevalence, individual risk estimates, causal effects, or clinical evidence.
- Group-rate charts show nominal pointwise Wilson intervals. The age-band audit additionally reports approximate 95% family-wise Bonferroni-Newcombe intervals across all pairwise contrasts among populated bands; no p-values or omnibus tests are run. The point estimates remain an exploratory ranking.
- Do not fit a predictive or causal model for real-world use from this file without provenance, case-definition, sampling, measurement, authorization, and external-validation evidence.

## Method references

- Wilson EB. Probable inference, the law of succession, and statistical inference. *Journal of the American Statistical Association*. 1927;22(158):209–212. [doi:10.1080/01621459.1927.10502953](https://doi.org/10.1080/01621459.1927.10502953).
- Newcombe RG. Interval estimation for the difference between independent proportions: comparison of eleven methods. *Statistics in Medicine*. 1998;17(8):873–890. [doi:10.1002/(SICI)1097-0258(19980430)17:8<873::AID-SIM779>3.0.CO;2-I](https://doi.org/10.1002/%28SICI%291097-0258%2819980430%2917%3A8%3C873%3A%3AAID-SIM779%3E3.0.CO%3B2-I).
- NIST/SEMATECH. e-Handbook of Statistical Methods, section 7.4.7.3, Bonferroni's method. [NIST](https://www.itl.nist.gov/div898/handbook/prc/section4/prc473.htm).
- Cleveland WS, McGill R. Graphical perception: theory, experimentation, and application to the development of graphical methods. *Journal of the American Statistical Association*. 1984;79(387):531–554. [doi:10.1080/01621459.1984.10478080](https://doi.org/10.1080/01621459.1984.10478080).

## Reproduction

Run `python3 scripts/build_research_audit.py`. The audit uses only the Python standard library and writes no row-level values.
