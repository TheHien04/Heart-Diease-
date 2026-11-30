#!/usr/bin/env python3
"""Build a deterministic, denominator-aware audit for the course CSV."""

from __future__ import annotations

import argparse
import csv
import hashlib
import math
from collections import Counter
from pathlib import Path
from statistics import NormalDist
from typing import Optional, Sequence


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_CSV = ROOT / "Dataset & Preprocessing" / "project_heart_disease.csv"
DEFAULT_OUTPUT = ROOT / "Report" / "research_audit.md"
OUTCOME = "Heart Disease Status"
NUMERIC_FIELDS = ["Age", "Blood Pressure", "Cholesterol Level", "BMI"]
CATEGORICAL_FIELDS = [
    "Gender",
    "Smoking",
    "Exercise Habits",
    "Family Heart Disease",
    "Alcohol Consumption",
    "Stress Level",
]
AGE_BANDS = [
    ("<16", None, 16),
    ("16-24", 16, 24),
    ("24-32", 24, 32),
    ("32-40", 32, 40),
    ("40-48", 40, 48),
    ("48-56", 48, 56),
    ("56-64", 56, 64),
    ("64-72", 64, 72),
    ("72-80", 72, 80),
    ("80+", 80, None),
]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Build a research audit from the supplied course CSV")
    parser.add_argument("--csv", type=Path, default=DEFAULT_CSV, help="CSV to profile")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT, help="Markdown output path")
    return parser.parse_args()


def to_number(value: Optional[str]) -> Optional[float]:
    if value is None or not value.strip():
        return None
    try:
        number = float(value)
    except ValueError:
        return None
    return number if math.isfinite(number) else None


def quantile(sorted_values: Sequence[float], probability: float) -> Optional[float]:
    if not sorted_values:
        return None
    if len(sorted_values) == 1:
        return sorted_values[0]
    position = (len(sorted_values) - 1) * probability
    lower = math.floor(position)
    upper = math.ceil(position)
    fraction = position - lower
    return sorted_values[lower] * (1 - fraction) + sorted_values[upper] * fraction


def wilson_interval(successes: int, total: int, z: float = 1.959963984540054) -> Optional[tuple[float, float]]:
    if total <= 0:
        return None
    proportion = successes / total
    z2 = z * z
    denominator = 1 + z2 / total
    center = (proportion + z2 / (2 * total)) / denominator
    spread = (z / denominator) * math.sqrt(
        proportion * (1 - proportion) / total + z2 / (4 * total * total)
    )
    return max(0.0, center - spread), min(1.0, center + spread)


def newcombe_difference(
    success_a: int, total_a: int, success_b: int, total_b: int, z: float = 1.959963984540054
) -> Optional[tuple[float, float, float]]:
    if total_a <= 0 or total_b <= 0:
        return None
    rate_a = success_a / total_a
    rate_b = success_b / total_b
    ci_a = wilson_interval(success_a, total_a)
    ci_b = wilson_interval(success_b, total_b)
    if ci_a is None or ci_b is None:
        return None
    difference = rate_a - rate_b
    lower = difference - math.sqrt((rate_a - ci_a[0]) ** 2 + (ci_b[1] - rate_b) ** 2)
    upper = difference + math.sqrt((ci_a[1] - rate_a) ** 2 + (rate_b - ci_b[0]) ** 2)
    return difference, lower, upper


def fmt_int(value: int) -> str:
    return f"{value:,}"


def fmt_num(value: Optional[float], digits: int = 2) -> str:
    return "—" if value is None else f"{value:.{digits}f}"


def fmt_ci(interval: Optional[tuple[float, float]]) -> str:
    if interval is None:
        return "—"
    return f"{interval[0] * 100:.2f}% to {interval[1] * 100:.2f}%"


def bonferroni_critical_value(comparisons: int, alpha: float = 0.05) -> float:
    if comparisons < 1 or not 0 < alpha < 1:
        raise ValueError("comparisons must be positive and alpha must be between 0 and 1")
    return NormalDist().inv_cdf(1 - alpha / (2 * comparisons))


def read_csv(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    with path.open("r", encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        fields = reader.fieldnames or []
        if not fields or len(fields) != len(set(fields)):
            raise ValueError("CSV must have a non-empty header with unique column names")
        rows: list[dict[str, str]] = []
        for line, record in enumerate(reader, start=2):
            if None in record or any(value is None for value in record.values()):
                raise ValueError(f"CSV row {line} is not rectangular")
            rows.append({field: (record.get(field) or "").strip() for field in fields})
    if OUTCOME not in fields:
        raise ValueError(f"Missing required outcome field: {OUTCOME}")
    invalid = sorted({row[OUTCOME] for row in rows if row[OUTCOME] not in {"Yes", "No"}})
    if invalid:
        raise ValueError(f"Unexpected outcome categories: {invalid}")
    return fields, rows


def profile_markdown(path: Path, fields: list[str], rows: list[dict[str, str]]) -> str:
    source_hash = hashlib.sha256(path.read_bytes()).hexdigest()
    total = len(rows)
    outcomes = Counter(row[OUTCOME] for row in rows)
    predictor_fields = [field for field in fields if field != OUTCOME]
    missing = {field: sum(not row[field] for row in rows) for field in fields}
    duplicate_counts = Counter(tuple(row[field] for field in fields) for row in rows)
    repeated_rows = sum(count - 1 for count in duplicate_counts.values() if count > 1)
    missing_predictor_cells = sum(missing[field] for field in predictor_fields)
    predictor_cell_count = total * len(predictor_fields)

    lines = [
        "# Research audit: heart disease course dataset",
        "",
        "This deterministic audit summarizes the supplied file. It does not authenticate the upstream source, establish a target population, or validate the recorded outcome as a clinical diagnosis.",
        "",
        "## File and cohort",
        "",
        f"- Rows: **{fmt_int(total)}**; columns: **{len(fields)}**.",
        f"- Recorded outcome = Yes: **{fmt_int(outcomes['Yes'])}/{fmt_int(total)} ({outcomes['Yes'] / total * 100:.2f}%)**; No: **{fmt_int(outcomes['No'])}/{fmt_int(total)} ({outcomes['No'] / total * 100:.2f}%)**." if total else "- Outcome share: unavailable because the file contains no rows.",
        f"- Predictor cells blank: **{fmt_int(missing_predictor_cells)}/{fmt_int(predictor_cell_count)} ({missing_predictor_cells / predictor_cell_count * 100:.2f}%)**." if predictor_cell_count else "- Predictor missingness: unavailable because the file has no predictor cells.",
        f"- Exact repeated rows after whitespace trimming: **{fmt_int(repeated_rows)} flagged**. Rows are preserved because the file has no documented record identifier or duplicate-resolution rule.",
        f"- SHA-256 of audited CSV: `{source_hash}`.",
        "- Cleaning: surrounding whitespace is trimmed; missing values remain blank; no imputation, row deletion, or category recoding is performed.",
        "",
        "## Missingness by field",
        "",
        "| Field | Missing n | Missing % | Valid n |",
        "|---|---:|---:|---:|",
    ]
    for field in fields:
        count = missing[field]
        lines.append(f"| {field} | {fmt_int(count)} | {count / total * 100:.2f}% | {fmt_int(total - count)} |" if total else f"| {field} | 0 | — | 0 |")

    lines.extend([
        "",
        "## Observed outcome shares by group",
        "",
        "Each share is Yes / valid records in that group. Intervals are nominal pointwise 95% Wilson intervals under independent Bernoulli sampling; they are exploratory and do not account for unknown sampling, repeated records, selection, or multiplicity.",
        "",
        "| Grouping | Category | Yes n | Valid n | Yes share | 95% Wilson interval |",
        "|---|---|---:|---:|---:|---:|",
    ])

    category_order = {
        "Gender": ["Male", "Female"],
        "Smoking": ["Yes", "No"],
        "Exercise Habits": ["High", "Medium", "Low"],
        "Family Heart Disease": ["Yes", "No"],
        "Alcohol Consumption": ["Low", "Medium", "High"],
        "Stress Level": ["Low", "Medium", "High"],
    }

    def emit_group(grouping: str, category: str, subset: list[dict[str, str]]) -> tuple[int, int]:
        n = len(subset)
        yes = sum(row[OUTCOME] == "Yes" for row in subset)
        rate = f"{yes / n * 100:.2f}%" if n else "—"
        interval = fmt_ci(wilson_interval(yes, n))
        lines.append(f"| {grouping} | {category} | {fmt_int(yes)} | {fmt_int(n)} | {rate} | {interval} |")
        return yes, n

    for field, order in category_order.items():
        if field not in fields:
            continue
        groups: dict[str, tuple[int, int]] = {}
        for category in order:
            subset = [row for row in rows if row[field] == category and row[OUTCOME] in {"Yes", "No"}]
            groups[category] = emit_group(field, category, subset)

        if len(order) == 2 and all(groups[category][1] > 0 for category in order):
            yes_a, n_a = groups[order[0]]
            yes_b, n_b = groups[order[1]]
            interval = newcombe_difference(yes_a, n_a, yes_b, n_b)
            if interval:
                difference, low, high = interval
                lines.append(
                    f"| {field} difference ({order[0]} − {order[1]}) | Observed difference | — | {fmt_int(n_a)} vs {fmt_int(n_b)} | {difference * 100:+.2f} pp | {low * 100:+.2f} to {high * 100:+.2f} pp (Newcombe hybrid score) |"
                )

    if "Age" in fields:
        age_groups: dict[str, tuple[int, int]] = {}
        for label, lower, upper in AGE_BANDS:
            subset = []
            for row in rows:
                age = to_number(row["Age"])
                if age is None:
                    continue
                if (lower is None or age >= lower) and (upper is None or age < upper):
                    subset.append(row)
            age_groups[label] = emit_group("Age band", label, subset)
        nonempty = [
            (label, yes / n, yes, n)
            for label, (yes, n) in age_groups.items()
            if n
        ]
        if nonempty:
            ranked = sorted(nonempty, key=lambda item: (-item[1], -item[3], item[0]))
            top = ranked[0]
            runner_up = ranked[1] if len(ranked) > 1 else None
            selection = ""
            if runner_up:
                gap = (top[1] - runner_up[1]) * 100
                selection = f" The top share is {gap:.2f} pp above the next band ({runner_up[0]}: {runner_up[1] * 100:.2f}%)."
            lines.extend([
                "",
                f"The highest observed age-band share is **{top[0]}: {top[1] * 100:.2f}% ({fmt_int(top[2])}/{fmt_int(top[3])})**.{selection}",
                f"This is a descriptive ranking selected after inspecting {len(age_groups)} age bands ({len(nonempty)} populated); it is not a pre-specified confirmatory result.",
            ])
            pair_count = len(nonempty) * (len(nonempty) - 1) // 2
            if pair_count and len(ranked) > 1:
                adjusted_z = bonferroni_critical_value(pair_count)
                adjusted_results = []
                for other in ranked[1:]:
                    interval = newcombe_difference(top[2], top[3], other[2], other[3], z=adjusted_z)
                    if interval is not None:
                        adjusted_results.append((other[0], *interval))
                intervals_cover_zero = sum(low <= 0 <= high for _, _, low, high in adjusted_results)
                lines.extend([
                    "",
                    f"### Selected top band: simultaneous pairwise checks",
                    "Approximate 95% family-wise confidence intervals use Newcombe hybrid-score intervals with a Bonferroni critical value across all "
                    f"{pair_count} pairwise contrasts among the {len(nonempty)} populated bands. The displayed contrasts compare the selected top band with every other band; "
                    f"{intervals_cover_zero} of {len(adjusted_results)} displayed intervals include zero.",
                    "",
                    "| Comparison (observed top − other) | Difference (pp) | Approximate simultaneous 95% CI (pp) |",
                    "|---|---:|---:|",
                ])
                for label, difference, low, high in adjusted_results:
                    lines.append(
                        f"| {top[0]} − {label} | {difference * 100:+.2f} | {low * 100:+.2f} to {high * 100:+.2f} |"
                    )
                lines.extend([
                    "",
                    "These intervals address data-dependent selection within this set under independent-binomial assumptions, but their coverage is approximate. Unknown sampling, record independence, and target-population definitions prevent population-level interpretation.",
                ])

    lines.extend([
        "",
        "## Numeric summaries by recorded outcome",
        "",
        "Summaries use available measurements. Standard deviation is the sample SD; quartiles use linear interpolation at (n−1)p. No mean-difference tests or population intervals are reported because the sampling design and observational unit are undocumented.",
        "",
        "| Field | Recorded outcome | Valid n | Mean | SD | Q1 | Median | Q3 | Min | Max |",
        "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|",
    ])
    for field in NUMERIC_FIELDS:
        if field not in fields:
            continue
        for status in ("Yes", "No"):
            values = sorted(
                number
                for row in rows
                if row[OUTCOME] == status
                for number in [to_number(row[field])]
                if number is not None
            )
            mean = sum(values) / len(values) if values else None
            sd = None
            if len(values) > 1 and mean is not None:
                sd = math.sqrt(sum((value - mean) ** 2 for value in values) / (len(values) - 1))
            lines.append(
                f"| {field} | {status} | {fmt_int(len(values))} | {fmt_num(mean)} | {fmt_num(sd)} | "
                f"{fmt_num(quantile(values, .25))} | {fmt_num(quantile(values, .5))} | "
                f"{fmt_num(quantile(values, .75))} | {fmt_num(values[0] if values else None)} | "
                f"{fmt_num(values[-1] if values else None)} |"
            )

    lines.extend([
        "",
        "## Missingness by outcome group",
        "",
        "A difference in missingness is a diagnostic only; it does not identify the missing-data mechanism.",
        "",
        "| Field | Yes missing / n | No missing / n |",
        "|---|---:|---:|",
    ])
    for field in predictor_fields:
        by_status = []
        for status in ("Yes", "No"):
            subset = [row for row in rows if row[OUTCOME] == status]
            missing_n = sum(not row[field] for row in subset)
            rate = f"{missing_n / len(subset) * 100:.2f}%" if subset else "—"
            by_status.append(f"{fmt_int(missing_n)} / {fmt_int(len(subset))} ({rate})")
        lines.append(f"| {field} | {by_status[0]} | {by_status[1]} |")

    lines.extend([
        "",
        "## Interpretation boundary",
        "",
        "- The source match is probable from schema and missing-count concordance, not row-by-row verified. The upstream population, collection period, sampling frame, row-level observational unit, heart-disease case definition, measurement units, and reuse license remain undocumented in the supplied course file.",
        "- Cholesterol is displayed as mg/dL in the project, but the unit is not encoded in the course CSV header. Verify the upstream data dictionary before external use. Blood Pressure's measurement type and unit are also unspecified.",
        "- Outcome shares describe this file. They are not population prevalence, individual risk estimates, causal effects, or clinical evidence.",
        "- Group-rate charts show nominal pointwise Wilson intervals. The age-band audit additionally reports approximate 95% family-wise Bonferroni-Newcombe intervals across all pairwise contrasts among populated bands; no p-values or omnibus tests are run. The point estimates remain an exploratory ranking.",
        "- Do not fit a predictive or causal model for real-world use from this file without provenance, case-definition, sampling, measurement, authorization, and external-validation evidence.",
        "",
        "## Method references",
        "",
        "- Newcombe RG. Interval estimation for the difference between independent proportions: comparison of eleven methods. *Statistics in Medicine*. 1998;17(8):873–890. [doi:10.1002/(SICI)1097-0258(19980430)17:8<873::AID-SIM779>3.0.CO;2-I](https://doi.org/10.1002/%28SICI%291097-0258%2819980430%2917%3A8%3C873%3A%3AAID-SIM779%3E3.0.CO%3B2-I).",
        "- NIST/SEMATECH. e-Handbook of Statistical Methods, section 7.4.7.3, Bonferroni's method. [NIST](https://www.itl.nist.gov/div898/handbook/prc/section4/prc473.htm).",
        "- Cleveland WS, McGill R. Graphical perception: theory, experimentation, and application to the development of graphical methods. *Journal of the American Statistical Association*. 1984;79(387):531–554. [doi:10.1080/01621459.1984.10478080](https://doi.org/10.1080/01621459.1984.10478080).",
        "- Kassis T, Agarwal V, He Y, Patel D, Brueckner AM. Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065, version 2. 2026. [doi:10.48550/arXiv.2609.00065](https://doi.org/10.48550/arXiv.2609.00065). Cited as a workflow checklist only; not a data or statistical-method source.",
        "",
        "## Reproduction",
        "",
        "Run `python3 scripts/build_research_audit.py`. The audit uses only the Python standard library and writes no row-level values.",
        "",
    ])
    return "\n".join(lines)


def main() -> int:
    args = parse_args()
    fields, rows = read_csv(args.csv)
    markdown = profile_markdown(args.csv, fields, rows)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(markdown, encoding="utf-8")
    print(f"Wrote deterministic research audit for {len(rows):,} rows to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
