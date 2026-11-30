#!/usr/bin/env python3
"""Prepare the course heart-disease CSV without inventing observed values.

Missing predictor values remain blank. Each analysis uses available cases for
the variables it needs and reports the corresponding denominator.
"""

from __future__ import annotations

import csv
import hashlib
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Dataset & Preprocessing" / "project_heart_disease.csv"
OUTPUTS = [
    ROOT / "Code D3.js" / "Preprocessing_project_heart_disease.csv",
    ROOT / "Dataset & Preprocessing" / "Preprocessing_project_heart_disease.csv",
]
QUALITY = ROOT / "contracts" / "heart_disease_data_quality.json"
TARGET = "Heart Disease Status"
OUTPUT_LINE_TERMINATOR = "\r\n"
UPSTREAM_CANDIDATE = {
    "title": "Heart Disease",
    "author": "Oktay Ördekçi (Kaggle handle: oktayrdeki)",
    "url": "https://www.kaggle.com/datasets/oktayrdeki/heart-disease",
    "match_status": "Probable upstream match; not verified row-by-row against a downloaded Kaggle snapshot.",
    "match_basis": [
        "The course file has 10,000 rows and 11 fields that are also present in the reported 21-field Kaggle dataset.",
        "Missing counts match exactly for all 11 shared fields, including 2,586 missing Alcohol Consumption values.",
        "A published dataset profile reports the same 10,000 rows, 21 fields, and shared-field missing counts.",
    ],
    "cross_check_reference": "https://www.ijcaonline.org/archives/volume187/number64/hassan-2025-ijca-926079.pdf",
    "unresolved_original_provenance": [
        "Underlying population, sites, recruitment and collection dates are not documented in the course files or identified from the upstream listing.",
        "The case definition and ascertainment method for Heart Disease Status are not documented.",
        "The source sampling frame and whether rows are independent individuals are not documented.",
        "The dataset license and redistribution terms have not been verified; check the source terms before external reuse.",
    ],
}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> int:
    with SOURCE.open("r", encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        columns = reader.fieldnames or []
        rows = [{key: (value or "").strip() for key, value in row.items()} for row in reader]

    if not columns or TARGET not in columns:
        raise ValueError(f"Source must contain the {TARGET!r} column")
    invalid_outcomes = sorted({row[TARGET] for row in rows if row[TARGET] not in {"Yes", "No"}})
    if invalid_outcomes:
        raise ValueError(f"Unexpected target labels: {invalid_outcomes}")

    # Without a documented record identifier, an exact row match does not prove
    # that two observations are duplicates. Preserve every source row and flag
    # repeated normalized rows for review. No value is imputed or deleted.
    row_keys = [tuple(row.get(column, "") for column in columns) for row in rows]
    duplicate_rows_flagged = sum(count - 1 for count in Counter(row_keys).values() if count > 1)
    clean_rows = rows

    for destination in OUTPUTS:
        with destination.open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=columns, lineterminator=OUTPUT_LINE_TERMINATOR)
            writer.writeheader()
            writer.writerows(clean_rows)

    missing_by_column = {
        column: sum(not row.get(column, "").strip() for row in clean_rows)
        for column in columns
    }
    quality = {
        "dataset": "course-provided heart disease extract; probable Kaggle upstream match",
        "source_file": "Dataset & Preprocessing/project_heart_disease.csv",
        "processed_files": [str(path.relative_to(ROOT)) for path in OUTPUTS],
        "provenance_status": "A probable upstream Kaggle source has been identified from schema and missing-count matches. Exact row-level identity is not verified; original population, collection period, sampling frame, outcome case definition, and license/reuse terms remain undocumented.",
        "license_status": "Not verified. Confirm the source dataset license and redistribution terms before external reuse.",
        "upstream_candidate": UPSTREAM_CANDIDATE,
        "source_sha256": sha256(SOURCE),
        "processed_sha256": {str(path.relative_to(ROOT)): sha256(path) for path in OUTPUTS},
        "rows_source": len(rows),
        "rows_processed": len(clean_rows),
        "exact_duplicate_rows_flagged": duplicate_rows_flagged,
        "duplicate_policy": "Preserve all rows. Exact matches are flagged for review because no record identifier or duplicate-resolution rule is documented.",
        "imputation": "None. Blank predictor values are preserved and omitted only from analyses that require those fields.",
        "missing_cells_by_column": missing_by_column,
        "missing_predictor_cells": sum(count for column, count in missing_by_column.items() if column != TARGET),
        "outcome_counts": dict(Counter(row[TARGET] for row in clean_rows)),
    }
    QUALITY.write_text(json.dumps(quality, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(
        f"Prepared {len(clean_rows):,} records; preserved all missing values and rows; "
        f"flagged {duplicate_rows_flagged:,} exact repeated row(s) for review."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
