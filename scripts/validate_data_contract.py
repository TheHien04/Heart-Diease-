#!/usr/bin/env python3
"""Validate CSV file against the project data contract."""

from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path
from typing import Any


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Validate CSV against data contract")
    parser.add_argument(
        "--contract",
        default="contracts/heart_disease_data_contract.json",
        help="Path to data contract JSON file",
    )
    parser.add_argument(
        "--csv",
        default=None,
        help="Path to CSV file (overrides dataset.path in contract)",
    )
    parser.add_argument(
        "--max-errors",
        type=int,
        default=40,
        help="Maximum number of row-level errors to print",
    )
    return parser.parse_args()


def load_contract(path: Path) -> dict[str, Any]:
    if not path.exists():
        raise FileNotFoundError(f"Contract not found: {path}")
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def is_blank(value: Any) -> bool:
    return value is None or str(value).strip() == ""


def validate_row(
    row: dict[str, str],
    row_num: int,
    col_specs: dict[str, dict[str, Any]],
) -> list[str]:
    errors: list[str] = []
    for col_name, spec in col_specs.items():
        value = row.get(col_name, "")
        nullable = bool(spec.get("nullable", True))

        if is_blank(value):
            if not nullable:
                errors.append(f"row {row_num}: column '{col_name}' is blank but not nullable")
            continue

        col_type = spec.get("type")
        if col_type == "number":
            try:
                num = float(value)
            except ValueError:
                errors.append(f"row {row_num}: column '{col_name}' expected number, got '{value}'")
                continue

            min_val = spec.get("min")
            max_val = spec.get("max")
            if min_val is not None and num < min_val:
                errors.append(
                    f"row {row_num}: column '{col_name}' value {num} below min {min_val}"
                )
            if max_val is not None and num > max_val:
                errors.append(
                    f"row {row_num}: column '{col_name}' value {num} above max {max_val}"
                )

        elif col_type == "category":
            allowed = spec.get("allowed", [])
            if value not in allowed:
                errors.append(
                    f"row {row_num}: column '{col_name}' value '{value}' not in allowed set {allowed}"
                )

    return errors


def main() -> int:
    args = parse_args()
    contract_path = Path(args.contract)
    contract = load_contract(contract_path)

    csv_path = Path(args.csv) if args.csv else Path(contract["dataset"]["path"])
    if not csv_path.exists():
        print(f"FAIL: CSV not found: {csv_path}")
        return 1

    constraints = contract["constraints"]
    required_columns = constraints["required_columns"]
    col_specs = constraints["columns"]

    violations: list[str] = []
    total_rows = 0

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        actual_columns = reader.fieldnames or []

        missing = [col for col in required_columns if col not in actual_columns]
        if missing:
            print(f"FAIL: missing required columns: {missing}")
            return 1

        unknown = [col for col in actual_columns if col not in required_columns]
        if unknown:
            print(f"WARN: extra columns not defined in contract: {unknown}")

        for i, row in enumerate(reader, start=2):
            total_rows += 1
            row_errors = validate_row(row, i, col_specs)
            if row_errors:
                violations.extend(row_errors)
            if len(violations) >= args.max_errors:
                break

    if violations:
        print(f"FAIL: data contract violations found ({len(violations)} shown)")
        for msg in violations[: args.max_errors]:
            print(f" - {msg}")
        return 1

    print(
        "PASS: data contract validation succeeded "
        f"for {total_rows} row(s) and {len(required_columns)} required columns."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
