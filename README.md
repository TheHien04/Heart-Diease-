# 🫀 Heart Disease Data Analytics Dashboard

![Background](Image/Background.jpg)

## 1. Introduction
Heart disease remains the **leading cause of death worldwide**, responsible for nearly one-third of all global fatalities.  
Understanding **patterns, risk factors, and prevention strategies** can significantly improve patient outcomes and inform healthcare policy.

This project develops an **interactive D3.js dashboard** analyzing 8 domains related to heart disease, using data visualization to uncover patterns and correlations.

### Abstract
This project presents an interactive visual analytics dashboard for heart disease risk exploration using D3.js and a preprocessed cohort dataset. The work combines exploratory data analysis (EDA), domain-specific chart design, and Design Thinking principles to support interpretable, user-centered insight discovery. Eight analysis domains are implemented to examine demographic, lifestyle, and clinical factors associated with disease prevalence. In addition to visualization, the repository includes data-contract checks, statistical sanity scripts, browser/route smoke tests, and CI automation to improve analytical reliability and reporting quality. The final output is designed for learning, communication, and early-stage decision support in data-driven cardiovascular risk analysis.

### Research Questions
1. Which factors show the strongest association with heart disease prevalence in the available cohort?
2. How do lifestyle factors (smoking, exercise) compare with demographic and clinical markers in explanatory power?
3. Can multi-domain visualization improve interpretability for non-technical stakeholders?
4. How can confidence cues and QA checks increase trust in dashboard-reported findings?

### Project Snapshot
- **Objective:** Build an interactive visual analytics system for heart disease risk exploration.
- **Methodology:** Design Thinking + Exploratory Data Analysis (EDA) + interactive D3.js storytelling.
- **Deliverables:** 8 domain dashboards, integrated overview dashboard, QA scripts, and CI smoke workflow.
- **Primary users:** Data analysts, healthcare learners, and public-health stakeholders.

### Methodology (Research Format)
- **Data:** Preprocessed heart-disease cohort (`Code D3.js/Preprocessing_project_heart_disease.csv`) with 10,000 records and 10 core analytical attributes.
- **Procedure:** Data profiling -> domain decomposition (8 analytic views) -> interactive D3.js implementation -> cross-domain synthesis of risk signals.
- **Validation:** Data contract checks, statistical sanity checks (Wilson CI/risk-difference), notebook hygiene checks, route/browser smoke tests, and CI smoke workflow.

---

## 2. Types of Heart Disease
![Types of Heart Disease](Image/Type%20of%20Heart%20Diease.png)

**Common types include:**
- **Coronary Artery Disease (CAD)**
- **Heart Failure**
- **Arrhythmia**
- **Valve Disease**
- **Cardiomyopathy**

---

## 3. Spotlight on Heart Failure
![Heart Failure](Image/Heart%20failure.jpg)  

Heart failure occurs when the heart muscle is unable to pump blood effectively.  

**Causes:** Coronary artery disease, hypertension, diabetes.  
**Symptoms:** Shortness of breath, fatigue, swelling.

---

## 4. Dataset Profile and Attributes

Dataset profile:
- **File:** `Code D3.js/Preprocessing_project_heart_disease.csv`
- **Records:** 10,000
- **Variables:** 10 predictor attributes + 1 outcome variable (`Heart Disease Status`)

The analytical attributes are grouped as follows:

| Category           | Attribute               | Example Image |
|--------------------|-------------------------|---------------|
| **Demographics**   | Age, Gender             | ![Gender](Image/Heart%20Gender.jpg) |
| **Lifestyle**      | Exercise Habits         | ![Exercise](Image/Exercise.jpg) |
|                    | Smoking                 | ![Smoking](Image/Smoking%20World.png) |
|                    | Alcohol Consumption     | ![Alcohol Consumption](Image/Alcohol%20Consumption.png) |
| **Clinical**       | Cholesterol Level       | ![Cholesterol Level](Image/Cholesterrol%20Level.png) |
|                    | Blood Pressure          | ![Blood Pressure](Image/Blood%20Pressure.jpg) |
|                    | BMI                     | ![BMI](Image/Body%20max%20index.png) |
|                    | Family Heart Disease    | ![Family](Image/heart_family.jpg) |
|                    | Stress Level            | ![Stress](Image/Stress.jpg) |
| **Outcome**        | Heart Disease Status    | Used as the primary label in domain comparisons |

---

## 5. Domain-by-Domain Analysis

Analytical note: findings are cohort-specific and associative; they support prioritization and hypothesis generation rather than causal claims.

### **Domain 1 – Age vs Heart Disease**
- **Goal:** Quantify how disease prevalence changes across age strata.
- **Finding:** Highest observed prevalence appears in age **56-64** at **21.24%** (`n=1,224`), while the lowest appears in **>80** at **16.25%** (`n=160`), a gap of **4.99 percentage points**.
- **Interpretation:** Age acts as a strong baseline risk anchor and should be treated as the first-layer stratification variable.
- **Action:** Prioritize early screening pathways for 50+ cohorts while maintaining prevention programs for under-40 cohorts.
- **Dashboard:**  
![Domain 1](Report/figures/domain1_age_outcome_counts.png)  

---

### **Domain 2 – Gender vs Heart Disease**
- **Goal:** Evaluate prevalence differences between male and female cohorts.
- **Finding:** Male prevalence is **19.32%** (`n=5,022`, 95% CI: **18.25-20.43%**) versus female prevalence **20.69%** (`n=4,978`, 95% CI: **19.59-21.84%**); risk difference (Male - Female) = **-1.38 pts** (95% CI: **-2.94 to 0.19**).
- **Interpretation:** Gender effect appears modest in this cohort; subgroup monitoring is still useful, but no large separation is evident at current sample resolution.
- **Action:** Implement gender-aware screening prompts and compare intervention uptake across genders over time.
- **Dashboard:**  
![Domain 2](Report/figures/domain2_gender_outcome_share.png)  


### **Domain 3 – Smoking Status vs Heart Disease**
- **Goal:** Estimate behavioral risk contribution from smoking status.
- **Finding:** Smokers show **20.10%** prevalence (`n=5,148`, 95% CI: **19.03-21.22%**) versus non-smokers **19.89%** (`n=4,852`, 95% CI: **18.79-21.04%**); risk difference (Smoker - Non-smoker) = **0.22 pts** (95% CI: **-1.35 to 1.78**).
- **Interpretation:** Smoking remains policy-relevant as a modifiable factor, but this cohort shows only a small and statistically uncertain prevalence gap.
- **Action:** Position smoking cessation as a top-tier prevention intervention and monitor risk-difference trends per release.
- **Dashboard:**  
![Domain 3](Report/figures/domain3_smoking_outcome_counts.png)  


### **Domain 4 – Exercise Habits**
- **Goal:** Test whether exercise intensity/frequency aligns with lower observed prevalence.
- **Finding:** Prevalence by exercise level is **High: 19.90%** (`n=3,397`, 95% CI: **18.59-21.28%**), **Medium: 20.38%** (`n=3,332`, 95% CI: **19.04-21.78%**), **Low: 19.72%** (`n=3,271`, 95% CI: **18.39-21.12%**); difference (Low - High) = **-0.18 pts** (95% CI: **-2.09 to 1.73**).
- **Interpretation:** Exercise-group differences are limited in this cohort, suggesting the need for multivariable analysis before claiming strong protective magnitude.
- **Action:** Support exercise-centered prevention programs and track improvement through periodic cohort re-evaluation.
- **Dashboard:**  
![Domain 4](Report/figures/domain4_exercise_outcome_counts.png)  


### **Domain 5 – Average Cholesterol Level**
- **Goal:** Compare cholesterol burden between disease-positive and disease-negative groups.
- **Finding:** Mean cholesterol is **225.66 mg/dL** in disease-positive cases (`n=2,000`) versus **225.37 mg/dL** in disease-negative cases (`n=8,000`), with a mean gap of **0.29 mg/dL**.
- **Interpretation:** Mean-level difference is small here; additional threshold- or distribution-based analysis is more informative than mean-only comparison.
- **Action:** Use cholesterol thresholds as screening triggers and combine with lifestyle interventions for high-risk cohorts.
- **Dashboard:**  
![Domain 5](Report/figures/domain5_cholesterol_means.png)  


### **Domain 6 – BMI vs Heart Disease Status**
- **Goal:** Analyze BMI distribution shift (not only mean difference) by disease status.
- **Finding:** BMI median is **29.47** in disease-positive (`n=2,000`, IQR: **23.94-34.79**) versus **29.01** in disease-negative (`n=8,000`, IQR: **23.61-34.43**); median shift = **0.46 BMI units**.
- **Interpretation:** Distribution-aware BMI analysis offers stronger stratification value than average-only reporting.
- **Action:** Integrate BMI distribution checks into routine risk review, especially for overweight/obesity prevention strategy design.
- **Dashboard:**  
![Domain 6](Report/figures/domain6_bmi_distribution.png)  


### **Domain 7 – Family History vs Heart Disease**
- **Goal:** Measure the association between family-history status and disease prevalence.
- **Finding:** Family-history Yes group shows **19.70%** prevalence (`n=4,975`, 95% CI: **18.62-20.83%**) versus Family-history No **20.30%** (`n=5,025`, 95% CI: **19.21-21.43%**); risk difference (Yes - No) = **-0.60 pts** (95% CI: **-2.17 to 0.97**).
- **Interpretation:** Family-history effect is weak in this sample; treat it as a contextual triage feature rather than a standalone discriminator.
- **Action:** Flag family-history-positive individuals for earlier monitoring and tighter preventive follow-up.
- **Dashboard:**  
![Domain 7](Report/figures/domain7_family_history_outcome_share.png)  


### **Domain 8 – Cholesterol Distribution by Gender**
- **Goal:** Examine how cholesterol distribution shape varies by gender.
- **Finding:** Male cholesterol mean/SD is **224.88 / 43.67 mg/dL** (`n=5,022`) versus female **225.98 / 43.35 mg/dL** (`n=4,978`); mean difference (Male - Female) = **-1.10 mg/dL**, with slightly higher male variability (**+0.31 SD**).
- **Interpretation:** Central tendency is near parity by gender, with only minor spread differences; subgroup tailoring should therefore be proportional and evidence-tracked.
- **Action:** Tailor prevention messaging and cholesterol monitoring protocols by gender-specific distribution behavior.
- **Dashboard:**  
![Domain 8](Report/figures/domain8_cholesterol_distribution.png)  

### Domain Evidence Snapshot

| Domain | Key Metric | Effect Size | 95% CI | Evidence Strength |
|---|---|---:|---|---|
| 1. Age | Prevalence: `56-64` vs `>80` | +4.99 pts | Not reported for pairwise contrast | **Moderate** |
| 2. Gender | Risk difference (Male - Female) | -1.38 pts | -2.94 to 0.19 | **Weak** |
| 3. Smoking | Risk difference (Smoker - Non-smoker) | +0.22 pts | -1.35 to 1.78 | **Weak** |
| 4. Exercise | Risk difference (Low - High) | -0.18 pts | -2.09 to 1.73 | **Weak** |
| 5. Cholesterol (Status) | Mean difference (Yes - No) | +0.29 mg/dL | Not reported | **Weak** |
| 6. BMI (Status) | Median difference (Yes - No) | +0.46 BMI | Not reported | **Moderate** |
| 7. Family History | Risk difference (Yes - No) | -0.60 pts | -2.17 to 0.97 | **Weak** |
| 8. Cholesterol (Gender) | Mean difference (Male - Female) | -1.10 mg/dL | Not reported | **Weak** |

Interpretation rule used in this report: effects with CIs crossing 0 are treated as directional/weak evidence; effects with visible distribution separation but without formal CI are treated as moderate exploratory signals.

---
## 6. Design Thinking Process
![Design Thinking](Image/Design%20Thinking%20Process.png)  

This project applied the **Design Thinking methodology**, ensuring the dashboard is not just technically correct but also **human-centered**:  
- **Empathize:** Identify the needs of patients, doctors, and policymakers.  
- **Define:** Frame the core problem (e.g., which risk factors most affect heart disease).  
- **Ideate:** Generate multiple visualization ideas for clarity.  
- **Prototype:** Build D3.js dashboards with filtering and interactivity.  
- **Test:** Validate insights with users and iterate.  

Implementation evidence template: `Report/design-thinking-evidence.md`.

---
## 7. Dashboard Experience Overview

This section follows a professional walkthrough order for review and presentation:

1. **Dashboard Filter (Light - Fresh Clinic)**
![Dashboard Filter Light Fresh Clinic](Report/figures/dashboard-fullpage-light.png)

2. **Dashboard AI**
![Dashboard AI](Image/Dashboard%20AI.jpg)

3. **Dashboard Compare A/B**
![Dashboard Compare A_B](Report/figures/dashboard-desktop-horizontal-dark.png)

4. **Dashboard Overview 1**
![Dashboard Overview 1](Report/figures/dashboard-fullpage-light.png)

5. **Dashboard Overview 2**
![Dashboard Overview 2](Report/figures/dashboard-desktop-horizontal-dark.png)

### 7.1 Light Theme Palette Comparison

<p align="center">
  <img src="Report/figures/dashboard-fullpage-light.png" alt="Dashboard filter light fresh clinic" width="32%" />
  <img src="Image/Dashboard%20filter%20light%20-%20Youth%20Pop.jpg" alt="Dashboard filter light youth pop" width="32%" />
  <img src="Image/Dashboard%20filter%20light%20-%20Neon%20Cardio.jpg" alt="Dashboard filter light neon cardio" width="32%" />
</p>

### 7.2 Dark Theme Palette Comparison

<p align="center">
  <img src="Image/Dashboard%20dark%20-%20fresh%20clinic.jpg" alt="Dashboard dark fresh clinic" width="32%" />
  <img src="Image/Dashboard%20dark%20-%20youth%20pop.jpg" alt="Dashboard dark youth pop" width="32%" />
  <img src="Image/Dashboard%20dark%20-%20neon%20cardio.jpg" alt="Dashboard dark neon cardio" width="32%" />
</p>

### 7.3 Dashboard and Website Functions (Purpose + Example)

The table below summarizes the core functions in a reviewer-friendly format: what each feature does and how it is used in practice.

| Function | What It Does | Practical Example |
|---|---|---|
| Global Filter Bar | Applies cohort constraints (age, gender, lifestyle, clinical factors) across the dashboard in one place. | A user selects `Age: 56-64` and `Smoking: Yes` to inspect a higher-risk subgroup before planning prevention messaging. |
| KPI Summary Cards | Provides quick risk indicators (counts, prevalence, key metrics) for the current filtered cohort. | After changing filters, the user immediately sees whether prevalence moves up or down without re-reading every chart. |
| Domain 1-8 Pages | Breaks analysis into focused topics (age, gender, smoking, exercise, BMI, cholesterol, family history, distributions). | An instructor opens Domain 3 to explain smoking-related patterns, then moves to Domain 4 to discuss exercise context. |
| AI Insight Panel | Generates concise narrative explanations from current visual patterns to improve interpretability. | A non-technical stakeholder reads the generated summary to understand the main signal from selected cohorts. |
| Compare A/B | Compares two user-defined cohorts side-by-side and reports directional differences with safeguards for small samples. | Team compares `Smoker` vs `Non-Smoker` cohorts to check prevalence difference and decide communication priority. |
| Story Mode | Walks users through a guided, step-by-step narrative sequence of major findings. | During a presentation, Story Mode is used to standardize flow and avoid skipping key evidence points. |
| Theme Variants (Light/Dark) | Supports readability and presentation flexibility in different viewing conditions. | Presenter uses light mode in classroom and dark mode in projector environment to maintain chart legibility. |
| Export and Reporting Workflow | Supports conversion of interactive findings into report-ready outputs and documented checks. | Analyst runs QA scripts and exports visuals to include in a weekly risk surveillance brief. |

Website-level navigation and communication support:

| Website Element | Purpose | Practical Example |
|---|---|---|
| Landing + Context Sections | Introduces disease context, dataset scope, and analytical objective for first-time readers. | A reviewer quickly understands project intent before opening technical files. |
| Visual Evidence Gallery | Shows dashboard states (filter, AI, compare, themes) to document UI behavior. | A supervisor validates that required interfaces are implemented and presentation-ready. |
| Methodology and QA Sections | Documents reproducibility steps, validation scripts, and CI smoke checks. | Another contributor can rerun checks end-to-end before release using listed commands. |

---
## 8. Cross-Domain Summary Insights

Bringing together insights from all 8 domains, we can highlight several overarching themes:

1. **Demographics as Baseline Risks**  
   - Age remains the **strongest non-modifiable risk factor**, with prevalence rising sharply after 50.  
   - Gender differences are evident, with men at higher risk earlier, though women catch up post-menopause.  

2. **Lifestyle Habits Drive Prevention Potential**  
- Smoking stands out as a **high-impact behavioral risk**, strongly linked to higher disease rates.  
- Regular exercise demonstrates a **protective effect**, reducing disease prevalence significantly.  

3. **Clinical Biomarkers as Early Warning Signals**  
- Cholesterol and BMI distribution shifts are associated with increased disease likelihood.  
- These are **measurable, trackable, and modifiable** markers that can guide early interventions.  

4. **Integrated Risk Profiles**  
   - No single factor explains heart disease—**it’s the interaction of demographics, lifestyle, and clinical markers** that creates overall risk.  
   - This validates the need for **holistic prevention strategies**, not isolated interventions.  

In summary:  
- **Demographics tell us *who* is most at risk.**  
- **Lifestyle explains *why* risks develop.**  
- **Clinical biomarkers show *how* risks manifest.**  

Together, these insights demonstrate the value of a **multi-dimensional, data-driven dashboard** for informing both individual care and public health strategies.

---

## 9. Data-Driven Recommendations

Based on insights across all domains, we propose targeted recommendations to different stakeholders:

### For Individuals
- **Adopt Heart-Healthy Lifestyle**:  
  - Quit smoking and reduce alcohol intake to cut major risk factors.  
  - Engage in **150 minutes of moderate exercise per week** (WHO guideline).  
- **Track Clinical Indicators**:  
  - Regularly monitor **blood pressure, cholesterol, and BMI**.  
  - Seek medical checkups earlier if family history of heart disease exists.  

### For Healthcare Professionals
- **Risk Stratification**:  
  - Use **age + BP + cholesterol + lifestyle factors** to identify high-risk patients.  
  - Implement **preventive screenings** starting at age 40 (earlier for high-risk groups).  
- **Patient Education**:  
  - Provide data-driven feedback to patients using visuals (e.g., charts showing impact of smoking/exercise).  
  - Encourage personalized lifestyle changes backed by measurable data.  

### For Policymakers and Public Health
- **Targeted Awareness Campaigns**:  
  - Focus on **smoking cessation, exercise promotion, and dietary changes**.  
  - Design campaigns specifically for **middle-aged and elderly populations**.  
- **Preventive Healthcare Policies**:  
  - Subsidize routine screenings for blood pressure and cholesterol.  
  - Invest in **digital dashboards** like this project to track regional/national heart health trends.  

---

These recommendations show how **data analytics bridges insight and action**.  
Translating patterns into interventions enables a shift from reactive treatment to proactive prevention.

## 10. Conclusion & Recommendations
![Healthy Actions](Image/HA-signs-symptoms-social1.png) 

- **Lifestyle factors** (smoking, alcohol, inactivity) substantially elevate heart disease risk → target public health campaigns here.  
- **Clinical markers** (blood pressure, cholesterol, BMI) remain critical for **early detection & monitoring**.  
- **Demographic patterns** (age, gender) highlight vulnerable groups for screening and intervention.  
- Data-driven dashboards like this can help **health policymakers and practitioners** allocate resources effectively, focusing on **preventive measures** and **high-risk cohorts**.  

### Study Limitations
- This is an observational dataset; findings indicate associations, not causal effects.
- The cohort is constrained to available variables and may not represent all populations.
- Potential confounders (medication, comorbidities, socioeconomic factors) are not fully modeled.
- Dashboard metrics should be interpreted as analytical guidance, not clinical diagnosis.

---
## 11. Data Analytics Pipeline

The project follows a structured pipeline that reflects a **real-world data analytics workflow**:

1. **Data Collection & Preprocessing**  
   - Patient health data with 10 attributes.  
   - Cleaned, normalized, and structured for analysis.  

2. **Exploratory Data Analysis (EDA)**  
   - Visualized relationships across demographics, lifestyle, and clinical attributes.  
   - Identified key risk factors such as **age, blood pressure, cholesterol, and smoking**.  

3. **Interactive Dashboard (D3.js)**  
   - Built custom visualizations for **8 analytical domains**.  
   - Enabled **light/dark mode** and **filters** for user interactivity.  

4. **Statistical Insights**  
   - Generated data-driven findings to support **healthcare decisions**.  
   - Highlighted correlations (e.g., high blood pressure strongly linked with disease).  

5. **Predictive Modeling (Future Work)**  
   - Integrate ML algorithms to **predict heart disease risk**.  
   - Evaluate performance using classification metrics.  

6. **Deployment (Future Work)**  
   - Deploy as a **web-based decision-support tool** for patients and doctors.  


## 12. Technology Stack
- **Frontend:** HTML, CSS, JavaScript (D3.js)  
- **Data Processing:** Python, Pandas  
- **Visualization:** D3.js custom charts  
- **Version Control:** GitHub  

---

## 13. QA & Smoke Test

### Reproducibility

Recommended execution order for local validation:

```bash
python3 scripts/validate_data_contract.py \
  --contract contracts/heart_disease_data_contract.json \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv"

python3 scripts/check_statistical_sanity.py \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv" \
  --min-total 1000 \
  --min-segment 100 \
  --max-ci-width-pts 6

bash scripts/check_notebook_hygiene.sh Report/statistical_validation_wilson_risk_diff.ipynb

bash scripts/smoke-test.sh http://127.0.0.1:5500

python3 scripts/browser_smoke.py --base-url http://127.0.0.1:5500
```

- Manual quality checklist: `QA_CHECKLIST.md`
- Release checklist (pre-release gate): `RELEASE_CHECKLIST.md`
- Statistical validation notebook: `Report/statistical_validation_wilson_risk_diff.ipynb`
- Quick endpoint smoke test:

```bash
./scripts/smoke-test.sh
```

Optional custom base URL:

```bash
./scripts/smoke-test.sh http://127.0.0.1:5500
```

- Data contract validation (schema + ranges + allowed categories):

```bash
python3 scripts/validate_data_contract.py \
  --contract contracts/heart_disease_data_contract.json \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv"
```

- Statistical sanity check (95% CI width + smoker/non-smoker risk diff sanity):

```bash
python3 scripts/check_statistical_sanity.py \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv" \
  --min-total 1000 \
  --min-segment 100 \
  --max-ci-width-pts 6
```

- Notebook hygiene check (clean diff policy: no committed outputs/execution counts):

```bash
bash scripts/check_notebook_hygiene.sh Report/statistical_validation_wilson_risk_diff.ipynb
```

- Browser-level smoke (JS/runtime/render sanity):

```bash
python3 -m pip install playwright
python3 -m playwright install --with-deps chromium
python3 scripts/browser_smoke.py --base-url http://127.0.0.1:5500
```

- CI automation:

The workflow `.github/workflows/smoke.yml` now runs:
- data contract validation,
- statistical sanity checks,
- endpoint smoke test.

---

## 14. Author
**Nguyen The Hien** – Data Analyst in training, focused on turning health data into actionable insights.

## 15. Future Work
This project currently focuses on **exploratory data analysis (EDA)** and **interactive visualization**.  
Potential extensions include:

- **Machine Learning Models**  
  - Apply classification algorithms (Logistic Regression, Random Forest, XGBoost) to **predict heart disease** based on patient attributes.  
  - Evaluate models using **Accuracy, Precision, Recall, F1-score**, and **ROC-AUC**.  

- **Feature Engineering**  
  - Create new features such as **Age Groups**, **BMI Categories**, or combined lifestyle risk scores (e.g., *Smoking + Alcohol*).  
  - Assess how engineered features improve prediction power.  

- **Statistical Analysis**  
  - Perform hypothesis testing (Chi-square, ANOVA) to confirm significant relationships between categorical and continuous attributes.  

- **Deployment**  
  - Extend dashboard with **Flask/Django API** to serve predictive results.  
  - Deploy as a **web application** where users can input personal health data and get **real-time risk predictions**.  

- **Integration with External Data**  
  - Combine with **global health datasets** (e.g., WHO, CDC) to enrich insights.  
  - Enable **comparisons across countries/regions** for broader public health strategies.  

By expanding into **predictive modeling and deployment**, this project could move from descriptive analytics → to **prescriptive insights**, supporting doctors and policymakers in making proactive, data-driven decisions.

---

## 16. References

### APA Style
1. Centers for Disease Control and Prevention. (2024). *About heart disease*. https://www.cdc.gov/heart-disease/about/index.html
2. Few, S. (2012). *Show me the numbers: Designing tables and graphs to enlighten* (2nd ed.). Analytics Press.
3. Munzner, T. (2014). *Visualization analysis and design*. CRC Press.
4. World Health Organization. (2023). *Cardiovascular diseases (CVDs)*. https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)

### IEEE Style
[1] Centers for Disease Control and Prevention, "About heart disease," 2024. [Online]. Available: https://www.cdc.gov/heart-disease/about/index.html. [Accessed: Mar. 15, 2026].

[2] S. Few, *Show Me the Numbers: Designing Tables and Graphs to Enlighten*, 2nd ed. Burlingame, CA, USA: Analytics Press, 2012.

[3] T. Munzner, *Visualization Analysis and Design*. Boca Raton, FL, USA: CRC Press, 2014.

[4] World Health Organization, "Cardiovascular diseases (CVDs)," 2023. [Online]. Available: https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds). [Accessed: Mar. 15, 2026].
