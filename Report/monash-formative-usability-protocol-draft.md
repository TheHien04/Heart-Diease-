# Monash formative usability study package — DRAFT

**Version:** 0.1  
**Prepared:** 2 December 2026  
**Status:** Planning draft only. Not submitted to Monash, not reviewed or approved, and not for recruitment or data collection. Replace the participant-facing material with current Monash-approved templates and wording before any use.

## 1. Purpose and boundary

This package proposes a small formative evaluation of the **educational course dashboard**. It asks whether adult course readers can find denominators, read chart summaries, locate missing-data information, and distinguish a file-level observed outcome share from population prevalence or an individual's clinical risk.

The dashboard is not a clinical product. This evaluation would not test diagnosis, treatment, patient outcomes, medical decision-making, prediction, or clinical validity. The current prototype does not justify recruiting patients or health consumers as proxies for course readers. If the intended audience changes to a health service or patients, pause and redesign the evaluation with relevant consumers and practitioners through an appropriate Monash pathway.

No participant has been recruited or evaluated for this project. No feedback or findings are reported here.

## 2. Governance gate — resolve before inviting anyone

Monash states that MUHREC reviews research conducted by Monash staff or students involving human participants. Its description of human research includes surveys, interviews, focus groups, researcher observation, and access to personal information, including non-identifiable information. That makes a think-aloud usability session something to **refer for institutional classification**; this document does not decide whether it is research, exempt, low risk, or approved. See [Monash Human Ethics](https://www.monash.edu/research-ethics-and-integrity/human-ethics).

Before recruitment, observation, consent collection, recording, or keeping session notes:

1. Ask the course supervisor to confirm whether this activity is permitted within the course and identify the responsible Monash staff investigator/sponsor.
2. Send this draft and all proposed participant-facing documents to the supervisor and Monash Human Ethics Office. Obtain a written determination of the applicable review/governance pathway and required documents. Do not label the work “exempt” or “approved” without that written determination.
3. Use the version of the [NHMRC National Statement](https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025) and Monash process applicable on the date of review. The 2025 National Statement took effect on 23 June 2026. NHMRC has a public consultation on proposed changes open from 5 November to 16 December 2026, including issues around the definition of human research and exemptions; the consultation itself is not an ethics decision for this project.
4. Confirm the approved recruitment route, consent procedure, data controller, storage location, access permissions, retention/deletion period, complaint contact, and whether incentives or recording are allowed. Fill these into the approved participant information and consent form (PICF); they are intentionally left unresolved here.
5. Complete any Monash human-research training required for the named research team. Submit through Monash's current ERM route only if the responsible office directs this project to do so.

Monash lists the Human Ethics Office contact as **muhrec@monash.edu**. This is a contact route for the student/supervisor to request guidance; no enquiry has been sent from this project.

**Current governance status:** Not submitted; no institutional determination or approval documented; recruitment and sessions have not started.

## 3. Proposed study questions

1. Can course readers locate the valid denominator and observed Yes share for a selected chart?
2. Can they explain that the share describes records in this supplied file rather than a population or an individual?
3. Can they locate the missingness/source note and identify at least one material data limitation?
4. Can they use the filter and compare views, including with keyboard-only interaction?

These are usability and comprehension questions, not questions about heart-disease causes, risk factors, diagnosis, or treatment.

## 4. Proposed method (subject to governance determination)

| Element | Draft plan |
|---|---|
| Design | One-round, moderated, task-based formative usability session; think-aloud prompts; approximately 25–35 minutes. |
| Participants | Proposed planning range: 6–8 adults (18+) who resemble the dashboard's stated educational audience, such as students or instructors who read data charts. This is a convenience formative sample, not a powered study, representative sample, or validation cohort. Supervisor to set the actual target and eligibility rules. |
| Exclusions / safeguards | Do not recruit anyone whose grade, employment, access, or services the recruiter can influence. Participation must have no effect on grades or services. Do not recruit based on a diagnosis or collect participants' health histories. Any exception requires explicit supervisor and ethics review. |
| Setting | Private, accessible room or approved online meeting. Use the same dashboard build and task script for each session; record the build/version and date. |
| Recording | Default proposal: no audio/video or screen recording. Capture only de-identified task outcomes and brief interface observations if the approved pathway allows. If recording is proposed later, obtain explicit review and separate consent. |
| Data collected | Participant code; broad role category only if necessary; task success (independent / with help / not completed); observed interface issue; participant explanation of what the metric means. No names, student IDs, contact details, diagnoses, or other health information in analysis notes. |
| Analysis | Descriptive counts as `n/N`, task-level issue coding, and a short change log. No inferential statistics, population claims, or claims of clinical validation. Avoid quotes unless the approved consent explicitly permits de-identified quotation. |

### Draft task cards

Use the same neutral wording for each participant. Do not coach toward a “correct” medical interpretation.

1. **Find a value:** “Use the age view to find the observed Yes share for age band 56–64. Tell me which records are in the denominator.”
2. **Interpret the measure:** “In your own words, what does this percentage describe? Who or what does it describe?”
3. **Check the boundary:** “What, if anything, do you think this dashboard can tell us about people outside this file or about a particular person's health?” If needed, follow with: “What information on the page shaped your answer?”
4. **Find a data limitation:** “Find the information about missing values or data source. What limitation would you mention if presenting this result?”
5. **Compare a cohort:** “Filter to a gender or smoking group and compare it with the full view. What changed in the denominator?”
6. **Keyboard task:** “Without using a mouse, move through the filters and reset them. Tell me where focus is and what you expect each control to do.”

If the participant asks for help, use the prompt: “What would you try next?” Note the help given. Do not correct their answer during the task; clarify after the final task.

### Draft, formative decision rules

Before any session, the supervisor and project team should accept or revise these rules. They are iteration triggers only and must never be presented as validation thresholds:

- If fewer than 5 of the first 6 participants can identify the denominator without help, revise the denominator label and retest.
- If any participant interprets the displayed share as their personal risk or a population estimate after reading the dashboard note, treat this as a critical comprehension issue and revise the framing before further presentation.
- Record every keyboard barrier that prevents completing a core task; remediate and re-check it. This small study does not establish WCAG conformance.
- Report counts and examples with the small sample limitation. Do not report a “pass rate” as evidence that the dashboard is safe or clinically validated.

The proposed `5 of 6` threshold is an initial design gate, not a statistical standard. Change it before data collection if the supervisor considers it unsuitable.

For consistent notes, define issue severity before sessions: **low** = cosmetic or wording issue with no task impact; **moderate** = task is delayed or needs a hint; **critical** = a core task cannot be completed, a keyboard barrier blocks access, or the display is interpreted as an individual's clinical risk or a population estimate despite the visible limitation note. This is a prioritization scheme for interface changes, not a medical-harm classification.

## 5. Draft facilitator opening script

> Thanks for considering this session. We are evaluating the dashboard interface, not your knowledge or health. The dashboard describes records in a course file and is not a medical tool. Taking part is voluntary; you may skip a task or stop at any time without penalty. Please do not share personal health information. With your permission, I will take brief notes about how the interface works for you. There is no audio or video recording in this draft plan. The approved information sheet will explain who can access the notes, where they are stored, how long they are retained, and how to raise a concern. Do you have any questions before deciding whether to take part?

Do not use this script until the responsible Monash office has determined the pathway and approved the final participant information/consent process.

### Draft close / debrief

> Thank you. The tasks were about whether the dashboard makes its file-level summaries and limitations clear. The data are not a clinical measure and the session is not a test of your knowledge. Is there anything else about the interface that was confusing or useful? Please do not share personal health details. The approved information sheet explains how to ask questions or raise a concern after the session.

## 6. Draft participant invitation and information/consent content

This is **not** a Monash PICF and is not ready to send. Transfer the reviewed content into the current Monash template and add the required project, investigator, contact, privacy, storage, retention, withdrawal, complaint, and ethics details.

### Invitation text

> We are seeking adult volunteers to give feedback on an educational data-visualisation dashboard for a university course project. The session involves trying a few dashboard tasks and describing what is clear or confusing (about 25–35 minutes). It does not involve medical advice, health tests, or questions about your health. Taking part is voluntary and has no effect on grades, services, or your relationship with the university. The study will proceed only after the university confirms the appropriate review pathway. Contact: **[approved researcher contact]**.

### Information sheet content to complete in the official template

- Project title and version/date: **[complete]**
- Responsible Monash staff member and student researchers: **[complete]**
- Purpose and tasks: interface comprehension only; list the final approved tasks.
- Why invited / eligibility: **[approved population and selection method]**
- Voluntary participation and withdrawal limits: **[ethics-approved wording]**
- Risks/discomforts: possible minor frustration or fatigue; no medical assessment. Participants should not disclose personal health information.
- Benefits: no direct health or personal benefit is expected; feedback may inform an educational prototype.
- Information collected: **[final data fields]**
- Recording: none unless separately reviewed and explicitly consented to.
- Storage, access, retention/deletion, publication, and data sharing: **[must be specified and approved]**
- Compensation/reimbursement: **[none proposed; confirm with supervisor and approval pathway]**
- Contacts for questions, complaints, and ethics concerns: **[insert official Monash contacts and approved wording]**
- Consent method and any witness requirements: **[determined by Monash]**

### Consent checklist (draft only)

- I confirm I am 18 or older and have read the approved information sheet.
- I understand participation is voluntary and I can stop under the terms described in that sheet.
- I agree to the specific data collection described in the approved sheet.
- Separate optional choice if applicable: I agree / do not agree to recording.
- Separate optional choice if applicable: I agree / do not agree to use of de-identified quotations.
- Participant and researcher signatures/date or approved electronic alternative: **[Monash-approved process]**

Do not collect signatures or contact details until the approved consent process and storage arrangements are in place.

## 7. Session note template (no direct identifiers)

| Field | Entry |
|---|---|
| Study/version/date | [protocol version; dashboard commit/version; date] |
| Participant code / broad role | [P01; category only if approved] |
| Task | [1–6] |
| Outcome | [independent / with help / not completed] |
| Observed issue | [brief interface observation, no personal details] |
| Participant interpretation | [paraphrase; no identifying details] |
| Help given | [exact neutral prompt / assistance] |
| Severity | [low / moderate / critical, using pre-agreed definitions] |
| Proposed change | [specific interface change or follow-up] |

Keep the signed consent record separate from de-identified notes if the approved method requires both. Store and delete records only as specified by Monash's written determination and approved plan.

## 8. Consumer / clinical input boundary

For the current educational prototype, course-reader usability is the relevant first evaluation. If the project later targets people using health services, consumers and practitioners should help shape the questions, language, and workflow; students are not substitutes for lived experience. Monash Victorian Heart Institute's Consumer and Community Register requires researcher CCI training and a Request for Engagement reviewed by its Community Pulse Advisory Group. Ask the supervisor whether this VHI pathway is appropriate; it is not automatic approval for this course project. Consumer input also does not replace independent statistical, epidemiological, clinical, or data-governance review.

## 9. Supervisor / ethics-office email draft (not sent)

**Subject:** Request for guidance on formative dashboard usability evaluation and data rights

> Hello [supervisor name],
>
> I am preparing a formative usability evaluation for my course dashboard. The dashboard is an educational D3.js visualization describing a course-supplied heart-disease file; it is not intended for diagnosis, clinical risk estimation, or care decisions. I have drafted a protocol and participant materials, but have not recruited anyone or collected feedback.
>
> Could you please advise who should be the responsible Monash staff investigator and whether this course activity should be referred to the Human Ethics Office/MUHREC for a written determination before any recruitment, observation, or notes are collected? Please also confirm the current approved templates, training, recruitment route, and data-storage/retention requirements.
>
> Separately, the repository names the Kaggle listing `oktayrdeki/heart-disease` as a probable match, but I have not verified row-level identity or the listing's specific license. Could you confirm the exact course source/version and whether the course team has permission to retain and redistribute the CSV in a GitHub repository? The repository currently tracks CSV copies, so I am documenting this rights question before further redistribution.
>
> I have attached the draft protocol and source-rights review for your feedback. I will wait for written guidance before contacting participants or making new public data releases.
>
> Regards,  
> [Name / course / unit / student email]

Send this only after replacing placeholders, checking course instructions, and confirming the recipient. No email has been sent.

## 10. References

- Monash University. [Human Ethics — Research Ethics and Integrity](https://www.monash.edu/research-ethics-and-integrity/human-ethics).
- Monash University. [MUHREC](https://www.monash.edu/research-ethics-and-integrity/human-ethics/muhrec) (Human Ethics Office contact: muhrec@monash.edu).
- Monash University, Victorian Heart Institute. [Information for researchers: Consumer and Community Register](https://www.monash.edu/vic-heart-institute/community/information-for-researchers).
- National Health and Medical Research Council. [National Statement on Ethical Conduct in Human Research 2025](https://www.nhmrc.gov.au/about-us/publications/national-statement-ethical-conduct-human-research-2025).
- NHMRC. [Public consultation on proposed 2025 National Statement changes](https://consultations.nhmrc.gov.au/ethics-integrity/2025-national-statement-update-public-consultation/).
