#!/usr/bin/env python3
"""Statistical sanity checks for dashboard cohort metrics used in CI."""

from __future__ import annotations

import argparse
import csv
import math
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run statistical sanity checks for the CSV")
    parser.add_argument(
        "--csv",
        default="Code D3.js/Preprocessing_project_heart_disease.csv",
        help="Path to CSV file",
    )
    parser.add_argument(
        "--min-total",
        type=int,
        default=1000,
        help="Minimum total row count expected for robust metrics",
    )
    parser.add_argument(
        "--min-segment",
        type=int,
        default=100,
        help="Minimum sample for smoker and non-smoker segments",
    )
    parser.add_argument(
        "--max-ci-width-pts",
        type=float,
        default=6.0,
        help="Maximum allowed width of observed outcome-share 95%% CI in percentage points",
    )
    return parser.parse_args()


def wilson_ci(successes: int, total: int, z: float = 1.96) -> tuple[float, float, float]:
    if total <= 0:
        return 0.0, 0.0, 0.0
    p = successes / total
    z2 = z * z
    denom = 1 + z2 / total
    center = (p + z2 / (2 * total)) / denom
    spread = (z / denom) * math.sqrt((p * (1 - p) / total) + (z2 / (4 * total * total)))
    low = max(0.0, center - spread)
    high = min(1.0, center + spread)
    return p, low, high


def observed_share_difference_ci(success_a: int, total_a: int, success_b: int, total_b: int) -> tuple[float, float, float]:
    if total_a <= 0 or total_b <= 0:
        return 0.0, 0.0, 0.0
    p_a, low_a, high_a = wilson_ci(success_a, total_a)
    p_b, low_b, high_b = wilson_ci(success_b, total_b)
    diff = p_a - p_b
    # Newcombe hybrid-score interval combines separate Wilson limits.
    # This assumes independent, non-overlapping binomial groups.
    low = diff - math.sqrt((p_a - low_a) ** 2 + (high_b - p_b) ** 2)
    high = diff + math.sqrt((high_a - p_a) ** 2 + (p_b - low_b) ** 2)
    return diff, low, high


def normalize_smoking(value: str) -> str:
    if value == "Smoker":
        return "Yes"
    if value == "Non-Smoker":
        return "No"
    return value


def main() -> int:
    args = parse_args()
    csv_path = Path(args.csv)
    if not csv_path.exists():
        print(f"FAIL: CSV not found: {csv_path}")
        return 1

    total = 0
    outcome_valid = 0
    disease_yes = 0
    smokers_total = 0
    smokers_yes = 0
    non_total = 0
    non_yes = 0

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            total += 1
            status = (row.get("Heart Disease Status") or "").strip()
            smoke = normalize_smoking((row.get("Smoking") or "").strip())

            if status not in {"Yes", "No"}:
                continue
            outcome_valid += 1
            if status == "Yes":
                disease_yes += 1
            if smoke == "Yes":
                smokers_total += 1
                if status == "Yes":
                    smokers_yes += 1
            elif smoke == "No":
                non_total += 1
                if status == "Yes":
                    non_yes += 1

    failures: list[str] = []

    if total < args.min_total:
        failures.append(f"total rows {total} < min_total {args.min_total}")

    p, low, high = wilson_ci(disease_yes, outcome_valid)
    ci_width_pts = (high - low) * 100

    if not (0 <= p <= 1 and 0 <= low <= high <= 1):
        failures.append("invalid outcome-share CI bounds")
    if not (low <= p <= high):
        failures.append("outcome share not inside its own CI")
    if ci_width_pts > args.max_ci_width_pts:
        failures.append(
            f"outcome-share CI width {ci_width_pts:.2f} pts > max {args.max_ci_width_pts:.2f} pts"
        )

    if smokers_total < args.min_segment:
        failures.append(
            f"smoker segment size {smokers_total} < min_segment {args.min_segment}"
        )
    if non_total < args.min_segment:
        failures.append(
            f"non-smoker segment size {non_total} < min_segment {args.min_segment}"
        )

    diff, diff_low, diff_high = observed_share_difference_ci(smokers_yes, smokers_total, non_yes, non_total)
    if not all(math.isfinite(x) for x in (diff, diff_low, diff_high)):
        failures.append("outcome-share difference CI produced non-finite value")
    if diff_low > diff_high:
        failures.append("outcome-share difference CI lower bound > upper bound")
    if diff < -1 or diff > 1:
        failures.append("outcome-share difference out of probability bounds [-1, 1]")

    print("Statistical sanity summary")
    print(f" - Total rows: {total}")
    print(f" - Observed Yes share: {p * 100:.2f}% ({disease_yes}/{outcome_valid}; 95% Wilson CI {low * 100:.2f}–{high * 100:.2f}%)")
    print(f" - CI width: {ci_width_pts:.2f} percentage points")
    print(
        " - Observed smoker minus non-smoker outcome-share difference: "
        f"{diff * 100:.2f} percentage points (95% Newcombe hybrid-score CI {diff_low * 100:.2f} to {diff_high * 100:.2f} pp)"
    )
    print(" - Interpretation: descriptive only; sampling design and target population are undocumented.")

    if failures:
        print("FAIL: statistical sanity checks")
        for failure in failures:
            print(f" - {failure}")
        return 1

    print("PASS: statistical sanity checks")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
