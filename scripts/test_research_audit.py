#!/usr/bin/env python3
"""Unit checks for the standard-library research audit calculations."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from build_research_audit import (
    bonferroni_critical_value,
    newcombe_difference,
    profile_markdown,
    quantile,
    read_csv,
    wilson_interval,
)


class ResearchAuditTests(unittest.TestCase):
    def test_quantile_uses_linear_n_minus_one_interpolation(self) -> None:
        self.assertEqual(quantile([0.0, 10.0], 0.25), 2.5)
        self.assertEqual(quantile([], 0.5), None)

    def test_wilson_interval_contains_the_observed_share(self) -> None:
        interval = wilson_interval(200, 1000)
        self.assertIsNotNone(interval)
        assert interval is not None
        self.assertLess(interval[0], 0.2)
        self.assertGreater(interval[1], 0.2)
        self.assertIsNone(wilson_interval(0, 0))

    def test_newcombe_difference_is_zero_centered_for_equal_shares(self) -> None:
        result = newcombe_difference(20, 100, 40, 200)
        self.assertIsNotNone(result)
        assert result is not None
        difference, lower, upper = result
        self.assertAlmostEqual(difference, 0.0)
        self.assertLessEqual(lower, difference)
        self.assertGreaterEqual(upper, difference)
        self.assertIsNone(newcombe_difference(1, 0, 1, 2))

    def test_bonferroni_critical_value_grows_with_comparison_family(self) -> None:
        self.assertGreater(bonferroni_critical_value(36), 1.96)
        self.assertGreater(bonferroni_critical_value(36), bonferroni_critical_value(8))

    def test_audit_flags_repeated_rows_without_removing_them(self) -> None:
        csv_text = (
            "Age,Gender,Smoking,Exercise Habits,Family Heart Disease,"
            "Alcohol Consumption,Stress Level,Blood Pressure,Cholesterol Level,BMI,Heart Disease Status\n"
            "40,Male,Yes,High,No,Low,Low,140,200,25,No\n"
            "40,Male,Yes,High,No,Low,Low,140,200,25,No\n"
            "52,Female,No,Medium,Yes,Medium,Medium,150,220,30,Yes\n"
        )
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "sample.csv"
            path.write_text(csv_text, encoding="utf-8")
            fields, rows = read_csv(path)
            report = profile_markdown(path, fields, rows)
        self.assertIn("Rows: **3**", report)
        self.assertIn("**1 flagged**", report)
        self.assertIn("preserved because the file has no documented record identifier", report)

    def test_age_band_ranking_has_a_familywise_pairwise_section(self) -> None:
        fields = ["Age", "Heart Disease Status"]
        rows = [
            {"Age": "20", "Heart Disease Status": "Yes"},
            {"Age": "21", "Heart Disease Status": "No"},
            {"Age": "30", "Heart Disease Status": "Yes"},
            {"Age": "31", "Heart Disease Status": "No"},
        ]
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "sample.csv"
            path.write_text(
                "Age,Heart Disease Status\n20,Yes\n21,No\n30,Yes\n31,No\n",
                encoding="utf-8",
            )
            report = profile_markdown(path, fields, rows)
        self.assertIn("simultaneous pairwise checks", report)
        self.assertIn("Bonferroni critical value", report)


if __name__ == "__main__":
    unittest.main()
