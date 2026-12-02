# Data provenance and reuse-rights review

**Review date:** 2 December 2026  
**Status:** Open; source identity and reuse permission are not verified. This is a repository evidence review, not legal advice or permission to redistribute.

## Determination

The CSV is treated as a **course-supplied file**. `oktayrdeki/heart-disease` on Kaggle is a **probable source candidate only** based on the shared fields and missing-value counts previously documented in the project. No row-level comparison against an authenticated upstream download has been completed. The Kaggle page did not expose readable dataset metadata in this review, so the listing's specific license and terms remain **unverified**.

Do not describe the Kaggle listing as the confirmed source, assign it a license by inference, or claim that the public page alone permits redistribution. Kaggle's dataset documentation explains that license information is selected for each dataset listing; the platform documentation does not establish the license of this particular candidate listing. The [NHMRC National Statement 2025](https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025) also cautions that public availability does not automatically establish consent for research use.

## Evidence and limits

| Item | Evidence available in this repository / review | Status |
|---|---|---|
| File used by dashboard | `Dataset & Preprocessing/project_heart_disease.csv` | Present; described as course-supplied. |
| Candidate listing | [Kaggle: Heart Disease by Oktay Rdeki](https://www.kaggle.com/datasets/oktayrdeki/heart-disease) | Plausible match only; page metadata not readable in this review. |
| Match basis | Shared schema and matching missing counts noted in project documentation | Suggestive, not a file-identity check. |
| Exact version / download date / file hash from publisher | No authenticated record found | Unknown. A local file hash identifies the local file only; it does not authenticate its origin. |
| Listing-specific license / terms | Kaggle's [general dataset documentation](https://www.kaggle.com/docs/datasets) says licensing is a per-listing attribute; exact listing license could not be verified | Unknown. |
| Upstream population, timeframe, sampling frame, record unit, outcome definition, variable definitions and units | Not present in the course file or verified source material | Unknown. |
| Course authorization | Course-supplied file is documented, but no written permission for public redistribution was found | Unknown; ask course coordinator/lecturer. |
| GitHub remote visibility | Remote URL is configured, but visibility was not verified in this review | Unknown. The repository tracks multiple CSV copies; public redistribution status must be checked. |

## Tracked CSV copies

The repository currently tracks these CSV paths (including processed copies):

- `Dataset & Preprocessing/project_heart_disease.csv`
- `Dataset & Preprocessing/Preprocessing_project_heart_disease.csv`
- `Code D3.js/Preprocessing_project_heart_disease.csv`

This note does not delete or rewrite them. Before any further public push or release containing data, confirm the source terms and course permission. Check whether the remote repository is public and whether its history already contains the files. Do not assume that replacing the current files would remove earlier versions from Git history.

## Questions to resolve with the course team / source owner

1. What exact URL, publisher, version, download date, and source file were supplied for the assignment?
2. Is the file copied from the Kaggle candidate, derived from it, synthetic, or assembled from another source? Can the course team provide a checksum or provenance record?
3. What is the exact license displayed on the source listing, and does it permit modification, redistribution, and hosting in a public GitHub repository? Are attribution or share-alike conditions required?
4. Does the course provider authorize retaining and redistributing the supplied and preprocessed CSV copies in this repository, including its history?
5. What are the population, time period, sampling frame, observational unit, outcome definition, data dictionary, and measurement units? Are the rows real, synthetic, or transformed, and is any re-identification risk assessment available?

Request written answers or preserve an authoritative source snapshot (URL, retrieval date, license text, version, and checksum) in the project record. A screenshot or citation can document what was displayed, but it cannot grant rights beyond the license or the provider's authority.

## Release decision

**Current decision:** rights not established. Keep provenance wording conditional. Do not make a new release or add additional copies of the CSV until source and course permissions are checked. If permission cannot be documented, ask the course team whether to keep the data private, replace repository data with a permitted/synthetic fixture, or publish code and aggregate results only. Any cleanup must consider Git history and existing project dependencies; it should be planned before changing tracked files.

## Sources

- Kaggle. [Getting Started on Kaggle — Datasets](https://www.kaggle.com/docs/datasets). Platform-level documentation; not evidence of this listing's license.
- NHMRC. [National Statement on Ethical Conduct in Human Research 2025](https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025), especially guidance on secondary use and publicly available data.
- Project README and `Report/research_audit.md`, reviewed 2 December 2026.
