# Release Checklist

Use this short checklist before each release.

## 1) Data Check
- [ ] Run data contract validation:

```bash
python3 scripts/validate_data_contract.py \
  --contract contracts/heart_disease_data_contract.json \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv"
```

- [ ] Run statistical sanity checks:

```bash
python3 scripts/check_statistical_sanity.py \
  --csv "Code D3.js/Preprocessing_project_heart_disease.csv" \
  --min-total 1000 \
  --min-segment 100 \
  --max-ci-width-pts 6
```

## 2) Smoke Check
- [ ] Run route smoke test:

```bash
./scripts/smoke-test.sh
```

## 3) Visual Check
- [ ] Dashboard loads with no obvious layout gaps in key sections (filters, AI cards, support cards).
- [ ] Light and dark themes remain readable.
- [ ] Key interactions work: filters, compare, story mode, matrix click-to-filter, export buttons.
- [ ] Domain 1-8 pages open and render chart areas correctly.
